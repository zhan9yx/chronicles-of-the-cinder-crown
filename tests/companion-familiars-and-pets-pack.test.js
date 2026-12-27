/**
 * @file tests/companion-familiars-and-pets-pack.test.js
 * Verification suite for `pack_companion_familiars_and_pets`:
 * - Contract validation (`validateAssetPackDescriptor`, `validateAssetDiscoveryMeta`, plain Hanzi names)
 * - `COMPANION_PET_LINKS` mapping each companion to its faction/school origin & companion perk
 * - Zero `three` imports, zero `matte_voxel`, zero spaced middots, zero Unicode emoji
 * - Finite mesh/atomic buffers, valid bone rig hierarchy, `drawCalls <= 12`, LOD0 & LOD1 grounded `minY === 0`
 * - Bounds accuracy within 8% drift, integer `rarityTier` in `[0, 4]`
 * - Zero floating components per bone (6-connectedness) and clean live animation across all non-root bones
 * - `WorldContentRegistry` registration and `ResourceScope` disposal lifecycle
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  COMPANION_PET_LINKS,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  entries,
  pack,
} from '../src/content/packs/pets/companion_familiars_and_pets/index.js';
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
  '../src/content/packs/pets/companion_familiars_and_pets',
);

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;

const EXPECTED_PETS = Object.freeze([
  {
    id: 'pet_cinder_hearth_fox_kit',
    requiredBones: ['root', 'body', 'head', 'ear_l', 'ear_r', 'tail_0', 'tail_1', 'leg_fl', 'leg_fr', 'leg_bl', 'leg_br'],
    requiredMaterials: ['fur', 'emissive_rune', 'eye_cornea'],
  },
  {
    id: 'pet_astral_star_owl_familiar',
    requiredBones: ['root', 'body', 'head', 'wing_l', 'wing_r', 'tail', 'leg_l', 'leg_r'],
    requiredMaterials: ['feather', 'brass', 'scale', 'eye_cornea'],
  },
  {
    id: 'pet_copperanvil_clockwork_pup',
    requiredBones: ['root', 'body', 'head', 'ear_l', 'ear_r', 'tail_key', 'leg_fl', 'leg_fr', 'leg_bl', 'leg_br'],
    requiredMaterials: ['brass', 'timber', 'emissive_rune', 'eye_cornea'],
  },
  {
    id: 'pet_emerald_moss_shell_turtle',
    requiredBones: ['root', 'body', 'head', 'tail', 'leg_fl', 'leg_fr', 'leg_bl', 'leg_br'],
    requiredMaterials: ['stone', 'foliage', 'scale', 'skin_living', 'eye_cornea'],
  },
]);

function countSixConnectedComponents(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const strideY = grid._strideY;
  const visited = new Uint8Array(cells.length);
  const dirs = [
    [1, 0, 0], [-1, 0, 0],
    [0, 1, 0], [0, -1, 0],
    [0, 0, 1], [0, 0, -1],
  ];
  let components = 0;
  for (let y = 0; y < dimY; y += 1) {
    for (let z = 0; z < dimZ; z += 1) {
      for (let x = 0; x < dimX; x += 1) {
        const idx = y * strideY + z * dimX + x;
        if (!cells[idx] || visited[idx]) continue;
        components += 1;
        const queue = [x, y, z];
        visited[idx] = 1;
        while (queue.length > 0) {
          const cz = queue.pop();
          const cy = queue.pop();
          const cx = queue.pop();
          for (const [dx, dy, dz] of dirs) {
            const nx = cx + dx;
            const ny = cy + dy;
            const nz = cz + dz;
            if (nx < 0 || ny < 0 || nz < 0 || nx >= dimX || ny >= dimY || nz >= dimZ) continue;
            const nIdx = ny * strideY + nz * dimX + nx;
            if (cells[nIdx] && !visited[nIdx]) {
              visited[nIdx] = 1;
              queue.push(nx, ny, nz);
            }
          }
        }
      }
    }
  }
  return components;
}

test('pack metadata, COMPANION_PET_LINKS, and AssetPackDescriptor validation pass', () => {
  assert.equal(PACK_ID, 'pack_companion_familiars_and_pets');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'pets');
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual(PACK_BASE_CLASSES_USED, ['NaturalFaunaSizeTierArchetypeBase']);
  assert.equal(entries.length, 4);

  assert.deepEqual(Object.keys(COMPANION_PET_LINKS).sort(), EXPECTED_PETS.map((p) => p.id).sort());
  for (const expected of EXPECTED_PETS) {
    const link = COMPANION_PET_LINKS[expected.id];
    assert.ok(link, `Missing COMPANION_PET_LINKS entry for ${expected.id}`);
    assert.equal(link.assetId, expected.id);
    assert.ok(NINE_CANONICAL_POLITY_IDS.includes(link.polityId));
    assert.ok(typeof link.factionOrigin === 'string' && link.factionOrigin.length > 0);
    assert.ok(typeof link.schoolOrigin === 'string' && link.schoolOrigin.length > 0);
    assert.ok(link.companionPerk && typeof link.companionPerk.id === 'string');
    assert.equal(validateTextHygiene(link).ok, true);
  }

  const res = validateAssetPackDescriptor(pack);
  assert.equal(res.ok, true, `Pack validation failed: ${JSON.stringify(res.errors)}`);
  assert.equal(res.errors.length, 0);

  for (const entry of entries) {
    assert.equal(validatePlainNaturalFaunaName(entry.name).valid, true);
    assert.equal(validateAssetDiscoveryMeta(entry.discoveryMeta).ok, true);
    assert.equal(entry.discoveryMeta.companionEligible, true);
    assert.equal(Number.isInteger(entry.discoveryMeta.rarityTier), true);
    assert.ok(entry.discoveryMeta.rarityTier >= 0 && entry.discoveryMeta.rarityTier <= 4);
    assert.equal(validateTextHygiene(entry.name).ok, true);
    assert.equal(validateTextHygiene(entry.lore).ok, true);
  }
});

test('all pack source files satisfy zero three imports, zero spaced middots, zero emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'index.js',
    'pet_astral_star_owl_familiar.js',
    'pet_cinder_hearth_fox_kit.js',
    'pet_copperanvil_clockwork_pup.js',
    'pet_emerald_moss_shell_turtle.js',
  ]);

  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `${file} must not import 'three'`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${file} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${file} must not contain Unicode emoji`);
  }
});

test('all 4 companions build finite buffers, valid rigs, drawCalls <= 12, zero matte_voxel, zero floating parts, grounded LOD0/LOD1, accurate bounds, and live motion', () => {
  for (const expected of EXPECTED_PETS) {
    const entry = entries.find((e) => e.id === expected.id);
    assert.ok(entry, `Missing entry ${expected.id}`);

    const boneGrids0 = {};
    const h0 = entry.buildVisual({
      lodLevel: 0,
      inspectGrid: (g, name) => { boneGrids0[name] = g; },
    });
    const boneGrids1 = {};
    const h1 = entry.buildVisual({
      lodLevel: 1,
      inspectMeshGrid: (g, name) => { boneGrids1[name] = g; },
    });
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
        assert.equal(countSixConnectedComponents(boneGrids0[bone]), 1, `${expected.id}.${bone} LOD0 has floating components`);
        assert.equal(countSixConnectedComponents(boneGrids1[bone]), 1, `${expected.id}.${bone} LOD1 has floating components`);
      }
    }

    assert.equal(h0.bounds.min.y, 0, `${expected.id} LOD0 must be grounded at y=0`);
    assert.equal(h1.bounds.min.y, 0, `${expected.id} LOD1 must stay grounded at y=0`);
    assert.ok(h0.stats.vertexCount > 4000, `${expected.id} too few LOD0 verts: ${h0.stats.vertexCount}`);
    assert.ok(h1.stats.vertexCount < h0.stats.vertexCount, `${expected.id} LOD1 should reduce verts`);

    // Symmetric LOD1 eye survival check
    const head1 = boneGrids1.head;
    const eyeMatId = head1.materialKeys.indexOf('eye_cornea') + 1;
    assert.ok(eyeMatId > 0, `${expected.id} missing eye_cornea on LOD1 head`);
    let eyeCountL = 0;
    let eyeCountR = 0;
    const midX = head1.dimX / 2;
    for (let y = 0; y < head1.dimY; y += 1) {
      for (let z = 0; z < head1.dimZ; z += 1) {
        for (let x = 0; x < head1.dimX; x += 1) {
          const v = head1.get(x, y, z);
          if (v && (v >>> 24) === eyeMatId) {
            if (x < midX) eyeCountL += 1;
            else eyeCountR += 1;
          }
        }
      }
    }
    assert.ok(eyeCountL > 0 && eyeCountL === eyeCountR, `${expected.id} asymmetric LOD1 eyes L=${eyeCountL} R=${eyeCountR}`);

    // Verify declared entry bounds stay within 8% drift of live LOD0 rig bounds
    for (const axis of ['x', 'y', 'z']) {
      const liveSpan = h0.bounds.max[axis] - h0.bounds.min[axis];
      const declSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const drift = Math.abs(liveSpan - declSpan) / Math.max(1e-6, liveSpan);
      assert.ok(drift <= 0.08, `${expected.id} ${axis}-span drift ${(drift * 100).toFixed(2)}% > 8%`);
    }

    const usedMaterials = new Set();
    const uniqueColors = new Set();
    for (const buf of ab.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${expected.id}.${buf.boneName} emitted matte_voxel`);
      assert.notEqual(buf.materialKey, 'unknown_solid', `${expected.id}.${buf.boneName} emitted unknown_solid`);
      const resolved = resolveDeclaredMaterial(buf.materialKey);
      assert.ok(resolved && resolved.key !== 'matte_voxel', `${expected.id} non-canonical mat ${buf.materialKey}`);
      usedMaterials.add(resolved.key);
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
    for (const mat of expected.requiredMaterials) {
      assert.ok(usedMaterials.has(mat), `${expected.id} missing expected material ${mat}`);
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

    for (const act of ['idle', 'attack', 'sleep']) {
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
  const scope = new ResourceScope('companion_familiars_and_pets_test');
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
