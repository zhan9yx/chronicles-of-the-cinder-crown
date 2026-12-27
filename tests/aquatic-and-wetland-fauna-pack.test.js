/**
 * @file tests/aquatic-and-wetland-fauna-pack.test.js
 * Verification suite for `pack_aquatic_and_wetland_fauna`:
 * - Contract validation (`validateAssetPackDescriptor`, `validateAssetDiscoveryMeta`, plain Hanzi names)
 * - `CRITTER_BIOME_LINKS` targeting `coastal_saltmarsh_harbor`, `mistfen_willow_mire`,
 *   `alluvial`, `windward_meadows`, `deepwell_salt_karst_darkriver`
 * - Zero `three` imports, zero `matte_voxel`, zero spaced middots, zero Unicode emoji
 * - Finite mesh/atomic buffers, valid bone rig hierarchy, `drawCalls <= 12`, LOD0 & LOD1 grounded `minY === 0`
 * - Bounds accuracy within 8% drift, integer `rarityTier` in `[0, 4]`
 * - Clean `rig` motion across `idle` / `walk` / `swim` / `special` / `attack` / `sleep`
 * - `WorldContentRegistry` registration and `ResourceScope` disposal lifecycle
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CRITTER_BIOME_LINKS,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  entries,
  pack,
} from '../src/content/packs/fauna/aquatic_and_wetland_fauna/index.js';
import {
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateTextHygiene,
} from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import {
  NaturalFaunaSizeTierArchetypeBase,
  WorldContentRegistry,
  validatePlainNaturalFaunaName,
} from '../src/registry/PolymorphicBaseClasses.js';
import { resolveDeclaredMaterial } from '../scripts/export/lib/semantic-materials.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/fauna/aquatic_and_wetland_fauna',
);

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;

const EXPECTED_FAUNA = Object.freeze([
  {
    id: 'crit_mar_coral_mantaray_glider',
    biomeId: 'coastal_saltmarsh_harbor',
    requiredBones: ['root', 'body', 'wing_l', 'wing_r', 'tail_0', 'tail_1'],
  },
  {
    id: 'crit_mir_jade_reed_heron',
    biomeId: 'mistfen_willow_mire',
    requiredBones: ['root', 'body', 'neck', 'head', 'wing_l', 'wing_r', 'leg_l', 'leg_r'],
  },
  {
    id: 'crit_all_golden_river_sturgeon',
    biomeId: 'alluvial',
    requiredBones: ['root', 'body', 'head', 'tail_0', 'tail_1', 'fin_l', 'fin_r'],
  },
  {
    id: 'crit_udk_luminous_karst_jelly',
    biomeId: 'deepwell_salt_karst_darkriver',
    requiredBones: ['root', 'bell', 'tentacle_fl', 'tentacle_fr', 'tentacle_bl', 'tentacle_br'],
  },
]);

test('pack metadata, CRITTER_BIOME_LINKS, and AssetPackDescriptor validation pass', () => {
  assert.equal(PACK_ID, 'pack_aquatic_and_wetland_fauna');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual(PACK_BASE_CLASSES_USED, ['NaturalFaunaSizeTierArchetypeBase']);
  assert.equal(entries.length, 4);

  assert.deepEqual(Object.keys(CRITTER_BIOME_LINKS).sort(), [
    'alluvial',
    'coastal_saltmarsh_harbor',
    'deepwell_salt_karst_darkriver',
    'mistfen_willow_mire',
    'windward_meadows',
  ]);
  assert.deepEqual(
    CRITTER_BIOME_LINKS.coastal_saltmarsh_harbor.map((r) => r.assetId),
    ['crit_mar_coral_mantaray_glider'],
  );
  assert.deepEqual(
    CRITTER_BIOME_LINKS.mistfen_willow_mire.map((r) => r.assetId),
    ['crit_mir_jade_reed_heron'],
  );
  assert.deepEqual(
    CRITTER_BIOME_LINKS.alluvial.map((r) => r.assetId),
    ['crit_all_golden_river_sturgeon'],
  );
  assert.deepEqual(
    CRITTER_BIOME_LINKS.windward_meadows.map((r) => r.assetId),
    ['crit_all_golden_river_sturgeon'],
  );
  assert.deepEqual(
    CRITTER_BIOME_LINKS.deepwell_salt_karst_darkriver.map((r) => r.assetId),
    ['crit_udk_luminous_karst_jelly'],
  );

  const res = validateAssetPackDescriptor(pack);
  assert.equal(res.ok, true, `Pack validation failed: ${JSON.stringify(res.errors)}`);
  assert.equal(res.errors.length, 0);

  for (const entry of entries) {
    assert.equal(validatePlainNaturalFaunaName(entry.name).valid, true);
    assert.equal(validateAssetDiscoveryMeta(entry.discoveryMeta).ok, true);
    assert.equal(Number.isInteger(entry.discoveryMeta.rarityTier), true);
    assert.ok(entry.discoveryMeta.rarityTier >= 0 && entry.discoveryMeta.rarityTier <= 4);
    assert.equal(validateTextHygiene(entry.name).ok, true);
    assert.equal(validateTextHygiene(entry.lore).ok, true);
  }
});

test('all pack source files satisfy zero three imports, zero spaced middots, zero emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'crit_all_golden_river_sturgeon.js',
    'crit_mar_coral_mantaray_glider.js',
    'crit_mir_jade_reed_heron.js',
    'crit_udk_luminous_karst_jelly.js',
    'index.js',
  ]);

  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `${file} must not import 'three'`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${file} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${file} must not contain Unicode emoji`);
  }
});

test('all 4 fauna build finite buffers, valid rig hierarchy, drawCalls <= 12, zero matte_voxel, grounded LOD0/LOD1, accurate bounds, and live motion', () => {
  for (const expected of EXPECTED_FAUNA) {
    const entry = entries.find((e) => e.id === expected.id);
    assert.ok(entry, `Missing entry ${expected.id}`);
    assert.equal(entry.biomeId, expected.biomeId);

    const h0 = entry.buildVisual({ lodLevel: 0 });
    const h1 = entry.buildVisual({ lodLevel: 1 });
    const ab = entry.buildAtomicBuffers({ lodLevel: 0 });

    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 12, `${expected.id} LOD0 drawCalls=${h0.stats.drawCalls}`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 12, `${expected.id} LOD1 drawCalls=${h1.stats.drawCalls}`);
    assert.equal(ab.buffers.length, h0.stats.drawCalls, `${expected.id} buffer count matches drawCalls`);
    assert.equal(h0.stats.drawCalls, entry.creatureMeta.liveRigDrawCalls, `${expected.id} liveRigDrawCalls mismatch`);

    const jointNames = Object.keys(h0.joints);
    for (const bone of expected.requiredBones) {
      assert.ok(jointNames.includes(bone), `${expected.id} missing bone ${bone}`);
      if (bone !== 'root') {
        assert.ok(h0.joints[bone].parentId && h0.joints[h0.joints[bone].parentId], `${expected.id}.${bone} invalid parent`);
        assert.ok(Array.isArray(h0.joints[bone].buffers) && h0.joints[bone].buffers.length > 0, `${expected.id}.${bone} empty buffers`);
      }
    }

    assert.equal(h0.bounds.min.y, 0, `${expected.id} LOD0 must be grounded at y=0`);
    assert.equal(h1.bounds.min.y, 0, `${expected.id} LOD1 must stay grounded at y=0`);
    assert.ok(h0.stats.vertexCount > 4000, `${expected.id} too few LOD0 verts: ${h0.stats.vertexCount}`);
    assert.ok(h1.stats.vertexCount < h0.stats.vertexCount, `${expected.id} LOD1 should reduce verts`);

    // Verify declared entry bounds stay within 8% drift of live LOD0 rig bounds
    for (const axis of ['x', 'y', 'z']) {
      const liveSpan = h0.bounds.max[axis] - h0.bounds.min[axis];
      const declSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const drift = Math.abs(liveSpan - declSpan) / Math.max(1e-6, liveSpan);
      assert.ok(drift <= 0.08, `${expected.id} ${axis}-span drift ${(drift * 100).toFixed(2)}% > 8% (live=${liveSpan}, decl=${declSpan})`);
    }

    const uniqueColors = new Set();
    for (const buf of ab.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${expected.id}.${buf.boneName} emitted matte_voxel`);
      assert.notEqual(buf.materialKey, 'unknown_solid', `${expected.id}.${buf.boneName} emitted unknown_solid`);
      const resolved = resolveDeclaredMaterial(buf.materialKey);
      assert.ok(resolved && resolved.key !== 'matte_voxel', `${expected.id} non-canonical mat ${buf.materialKey}`);
      assert.ok(buf.positions.length > 0 && buf.positions.length % 3 === 0);
      assert.equal(buf.normals.length, buf.positions.length);
      assert.equal(buf.colors.length, buf.positions.length);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);

      for (let i = 0; i < buf.positions.length; i += 1) {
        assert.ok(Number.isFinite(buf.positions[i]), `${expected.id} non-finite position`);
        assert.ok(Number.isFinite(buf.normals[i]), `${expected.id} non-finite normal`);
        assert.ok(Number.isFinite(buf.colors[i]), `${expected.id} non-finite color`);
      }
      for (let i = 0; i < buf.colors.length; i += 3) {
        const rgb = (Math.round(buf.colors[i] * 255) << 16)
          | (Math.round(buf.colors[i + 1] * 255) << 8)
          | Math.round(buf.colors[i + 2] * 255);
        uniqueColors.add(rgb);
      }
    }
    assert.ok(uniqueColors.size >= 16, `${expected.id} unique colors too low: ${uniqueColors.size}`);

    // Motion articulation check across all non-root bones
    h0.animate(0.25, 'walk');
    const snapA = expected.requiredBones.map((k) => [
      h0.joints[k].rotation.x,
      h0.joints[k].rotation.y,
      h0.joints[k].rotation.z,
    ]);
    h0.animate(0.85, 'special');
    let moved = 0;
    for (let i = 0; i < expected.requiredBones.length; i += 1) {
      const k = expected.requiredBones[i];
      if (k === 'root') continue;
      const j = h0.joints[k];
      if (
        Math.abs(j.rotation.x - snapA[i][0]) > 1e-4
        || Math.abs(j.rotation.y - snapA[i][1]) > 1e-4
        || Math.abs(j.rotation.z - snapA[i][2]) > 1e-4
      ) {
        moved += 1;
      }
    }
    assert.equal(moved, expected.requiredBones.length - 1, `${expected.id} expected all solid bones to animate`);

    // Ensure idle / swim / attack / sleep stay finite
    for (const act of ['idle', 'swim', 'attack', 'sleep']) {
      h0.animate(0.4, act);
      for (const k of expected.requiredBones) {
        const j = h0.joints[k];
        assert.ok(Number.isFinite(j.rotation.x) && Number.isFinite(j.rotation.y) && Number.isFinite(j.rotation.z));
      }
    }

    h0.dispose();
    h1.dispose();
  }
});

test('pack.load() lifecycle and registerInto(WorldContentRegistry) work cleanly', async () => {
  const scope = new ResourceScope('aquatic_wetland_fauna_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  for (const inst of loaded.instances) {
    assert.ok(inst instanceof NaturalFaunaSizeTierArchetypeBase);
  }
  const reg = new WorldContentRegistry();
  const count = pack.registerInto(reg);
  assert.equal(count, 4);

  scope.dispose();
  assert.equal(loaded.disposed, true);
});
