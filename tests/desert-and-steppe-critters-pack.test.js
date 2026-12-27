/**
 * @file tests/desert-and-steppe-critters-pack.test.js
 * Verification suite for `pack_desert_and_steppe_critters`:
 * - Contract validation (`validateAssetPackDescriptor`, `validateAssetDiscoveryMeta`, plain Hanzi names)
 * - `CRITTER_BIOME_LINKS` targeting `amber_canyon_badlands`, `red_mesa`, `steppe_grassland`, `windscar_prairie`
 * - Zero `three` imports, zero `matte_voxel`, zero spaced middots, zero Unicode emoji
 * - Finite mesh/atomic buffers, valid bone rig hierarchy, `drawCalls <= 12`, LOD0 & LOD1 grounded `minY === 0`
 * - Live articulation check confirming every non-root bone animates cleanly across `walk` / `special`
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
} from '../src/content/packs/fauna/desert_and_steppe_critters/index.js';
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
  '../src/content/packs/fauna/desert_and_steppe_critters',
);

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;

const EXPECTED_CRITTERS = Object.freeze([
  {
    id: 'crit_des_sand_fennec_fox',
    biomeId: 'amber_canyon_badlands',
    requiredBones: ['root', 'body', 'head', 'ear_l', 'ear_r', 'tail_0', 'tail_1', 'leg_fl', 'leg_fr', 'leg_bl', 'leg_br'],
  },
  {
    id: 'crit_des_horned_mesa_viper',
    biomeId: 'red_mesa',
    requiredBones: ['root', 'body_0', 'neck', 'head', 'body_1', 'body_2', 'tail_rattle'],
  },
  {
    id: 'crit_stp_golden_steppe_eagle',
    biomeId: 'steppe_grassland',
    requiredBones: ['root', 'body', 'head', 'wing_l', 'wing_r', 'tail', 'leg_l', 'leg_r'],
  },
  {
    id: 'crit_des_oasis_scarab_roller',
    biomeId: 'amber_canyon_badlands',
    requiredBones: ['root', 'thorax', 'elytra_l', 'elytra_r', 'head', 'leg_fl', 'leg_fr', 'leg_ml', 'leg_mr', 'leg_bl', 'leg_br'],
  },
]);

test('pack metadata, CRITTER_BIOME_LINKS, and AssetPackDescriptor validation pass', () => {
  assert.equal(PACK_ID, 'pack_desert_and_steppe_critters');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual(PACK_BASE_CLASSES_USED, ['NaturalFaunaSizeTierArchetypeBase']);
  assert.equal(entries.length, 4);

  assert.deepEqual(Object.keys(CRITTER_BIOME_LINKS).sort(), [
    'amber_canyon_badlands',
    'red_mesa',
    'steppe_grassland',
    'windscar_prairie',
  ]);
  assert.deepEqual(
    CRITTER_BIOME_LINKS.amber_canyon_badlands.map((r) => r.assetId),
    ['crit_des_sand_fennec_fox', 'crit_des_oasis_scarab_roller'],
  );
  assert.deepEqual(
    CRITTER_BIOME_LINKS.red_mesa.map((r) => r.assetId),
    ['crit_des_horned_mesa_viper', 'crit_des_oasis_scarab_roller'],
  );
  assert.deepEqual(
    CRITTER_BIOME_LINKS.steppe_grassland.map((r) => r.assetId),
    ['crit_stp_golden_steppe_eagle'],
  );
  assert.deepEqual(
    CRITTER_BIOME_LINKS.windscar_prairie.map((r) => r.assetId),
    ['crit_stp_golden_steppe_eagle', 'crit_des_sand_fennec_fox'],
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
    'crit_des_horned_mesa_viper.js',
    'crit_des_oasis_scarab_roller.js',
    'crit_des_sand_fennec_fox.js',
    'crit_stp_golden_steppe_eagle.js',
    'index.js',
  ]);

  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `${file} must not import 'three'`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${file} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${file} must not contain Unicode emoji`);
  }
});

test('all 4 critters build finite buffers, valid rig hierarchy, drawCalls <= 12, zero matte_voxel, grounded LOD0/LOD1, and live motion', () => {
  for (const expected of EXPECTED_CRITTERS) {
    const entry = entries.find((e) => e.id === expected.id);
    assert.ok(entry, `Missing entry ${expected.id}`);
    assert.equal(entry.biomeId, expected.biomeId);

    const h0 = entry.buildVisual({ lodLevel: 0 });
    const h1 = entry.buildVisual({ lodLevel: 1 });
    const ab = entry.buildAtomicBuffers({ lodLevel: 0 });

    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 12, `${expected.id} LOD0 drawCalls=${h0.stats.drawCalls}`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 12, `${expected.id} LOD1 drawCalls=${h1.stats.drawCalls}`);
    assert.equal(ab.buffers.length, h0.stats.drawCalls, `${expected.id} buffer count matches drawCalls`);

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

    h0.dispose();
    h1.dispose();
  }
});

test('pack.load() lifecycle and registerInto(WorldContentRegistry) work cleanly', async () => {
  const scope = new ResourceScope('desert_and_steppe_critters_test');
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
