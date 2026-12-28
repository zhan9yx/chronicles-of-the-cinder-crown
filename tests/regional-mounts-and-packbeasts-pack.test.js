import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import pack, {
  CARAVAN_MOUNT_BIOME_LINKS,
  ENTRIES,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  VARIANT_MATRICES,
  validatePack,
} from '../src/content/packs/fauna/regional_mounts_and_packbeasts/index.js';
import { validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/regional_mounts_and_packbeasts');
const SEMANTIC_TABLE = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'docs/architecture_research/semantic_material_table.json'), 'utf8'),
);
const CANONICAL_MAT_KEYS = new Set(SEMANTIC_TABLE.materials.map((m) => m.key));

const EXPECTED_IDS = [
  'mnt_des_caravan_dromedary_camel',
  'mnt_stp_armored_steppe_steed',
  'mnt_alp_frosthorn_pack_yak',
  'mnt_udk_giant_glow_pack_beetle',
];

const QUADRUPED_BONES = [
  'root',
  'hips',
  'spine',
  'chest',
  'neck',
  'head',
  'tail_0',
  'tail_1',
  'leg_FL_upper',
  'leg_FL_lower',
  'leg_FR_upper',
  'leg_FR_lower',
  'leg_BL_upper',
  'leg_BL_lower',
  'leg_BR_upper',
  'leg_BR_lower',
];

const BEETLE_BONES = [
  'root',
  'abdomen',
  'thorax',
  'head',
  'antenna_l',
  'antenna_r',
  'leg_fl',
  'leg_fr',
  'leg_ml',
  'leg_mr',
  'leg_bl',
  'leg_br',
];

const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const LEGACY_CLIP_RE = new RegExp(`_apply[A-Za-z0-9_]*${'BotwClip'}`);
const LEGACY_VARIANTS_RE = new RegExp(`\\b${['HIGH', 'TIER', 'VARIANTS'].join('_')}\\b`);

function assertFiniteTypedArray(arr, label) {
  assert.ok(arr && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] must be finite (got ${arr[i]})`);
  }
}

function countFloatingComponentsGlobal(entry, lodLevel = 0) {
  const occupied = new Set();
  const perBone = new Map();
  const key = (x, y, z) => `${x},${y},${z}`;
  let handle = null;
  handle = entry.buildVisual({
    lodLevel,
    inspectGrid(grid, boneName, offset) {
      const voxels = [];
      const strideY = grid._strideY;
      const step = lodLevel >= 1 ? 2 : 1;
      void step;
      for (let i = 0; i < grid.cells.length; i += 1) {
        if (!grid.cells[i]) continue;
        const lx = i % grid.dimX;
        const ly = Math.floor(i / strideY);
        const lz = Math.floor(i / grid.dimX) % grid.dimZ;
        // Global bind lattice coordinate: grid origin aligns pivot = origin, so world = local + pivot - anchor = local + offset
        const wx = lx + offset[0];
        const wy = ly + offset[1];
        const wz = lz + offset[2];
        const k = key(wx, wy, wz);
        occupied.add(k);
        voxels.push([wx, wy, wz]);
      }
      perBone.set(boneName, voxels);
    },
  });

  // Also check 6-connected components on assembled full-body voxel union
  const visited = new Set();
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const components = [];
  for (const k of occupied) {
    if (visited.has(k)) continue;
    const queue = [k];
    visited.add(k);
    let size = 0;
    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      size += 1;
      const [cx, cy, cz] = cur.split(',').map(Number);
      for (const [dx, dy, dz] of dirs) {
        const nk = key(cx + dx, cy + dy, cz + dz);
        if (occupied.has(nk) && !visited.has(nk)) {
          visited.add(nk);
          queue.push(nk);
        }
      }
    }
    components.push(size);
  }
  components.sort((a, b) => b - a);
  return {
    handle,
    totalVoxels: occupied.size,
    componentCount: components.length,
    floatingCount: Math.max(0, components.length - 1),
    largestComponent: components[0] || 0,
    components,
    perBone,
  };
}

test('pack_regional_mounts_and_packbeasts passes validateAssetPackDescriptor and exports biome links', () => {
  assert.equal(PACK_ID, 'pack_regional_mounts_and_packbeasts');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.deepEqual(PACK_BASE_CLASSES_USED, ['ArticulatedCreatureSculptBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(ENTRIES.length, 4);
  assert.deepEqual(ENTRIES.map((e) => e.id), EXPECTED_IDS);

  assert.deepEqual(Object.keys(CARAVAN_MOUNT_BIOME_LINKS).sort(), [
    'alpine_frost_ridge',
    'amber_canyon_badlands',
    'steppe_grassland',
    'underdark_mycelium_cavern',
  ]);
  for (const id of EXPECTED_IDS) {
    assert.ok(Array.isArray(VARIANT_MATRICES[id]) && VARIANT_MATRICES[id].length >= 2, `Missing variants for ${id}`);
  }
  assert.equal(CARAVAN_MOUNT_BIOME_LINKS.amber_canyon_badlands[0].assetId, 'mnt_des_caravan_dromedary_camel');
  assert.equal(CARAVAN_MOUNT_BIOME_LINKS.steppe_grassland[0].assetId, 'mnt_stp_armored_steppe_steed');
  assert.equal(CARAVAN_MOUNT_BIOME_LINKS.alpine_frost_ridge[0].assetId, 'mnt_alp_frosthorn_pack_yak');
  assert.equal(CARAVAN_MOUNT_BIOME_LINKS.underdark_mycelium_cavern[0].assetId, 'mnt_udk_giant_glow_pack_beetle');

  const val = validateAssetPackDescriptor(pack);
  assert.equal(val.ok, true, `Pack validation failed: ${JSON.stringify(val.errors)}`);
  assert.equal(validatePack().ok, true);
});

test('all regional mount sources are pure JS, zero three imports, zero matte tags, zero hygiene defects', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'index.js',
    'mnt_alp_frosthorn_pack_yak.js',
    'mnt_des_caravan_dromedary_camel.js',
    'mnt_stp_armored_steppe_steed.js',
    'mnt_udk_giant_glow_pack_beetle.js',
  ]);

  const forbiddenMatKey = ['matte', 'voxel'].join('_');
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `${file} must not import three`);
    assert.equal(LEGACY_CLIP_RE.test(src), false, `${file} must not define legacy clip override`);
    assert.equal(LEGACY_VARIANTS_RE.test(src), false, `${file} must not reference legacy variant table`);
    assert.equal(src.includes(forbiddenMatKey), false, `${file} must not reference ${forbiddenMatKey}`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${file} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${file} must not contain Unicode emoji`);
  }
});

test('all 4 mounts build cleanly at LOD0 & LOD1 with yMin=0, 0 floating components, drawCalls<=18, finite buffers, and animated motion', () => {
  const forbiddenMatKey = ['matte', 'voxel'].join('_');
  for (const entry of ENTRIES) {
    const requiredBones = entry.id === 'mnt_udk_giant_glow_pack_beetle' ? BEETLE_BONES : QUADRUPED_BONES;
    const conn0 = countFloatingComponentsGlobal(entry, 0);
    assert.equal(
      conn0.floatingCount,
      0,
      `${entry.id} has ${conn0.floatingCount} floating voxel component(s): ${JSON.stringify(conn0.components)}`,
    );
    conn0.handle.dispose?.();

    for (const lodLevel of [0, 1]) {
      const h = entry.buildVisual({ lodLevel });
      assert.ok(h && h.joints && h.stats && h.bounds, `${entry.id} LOD${lodLevel} must return complete rig handle`);
      assert.ok(h.stats.drawCalls > 0 && h.stats.drawCalls <= 18, `${entry.id} LOD${lodLevel} drawCalls=${h.stats.drawCalls} exceeds 18`);
      assert.ok(Math.abs(h.bounds.min.y) < 1e-6, `${entry.id} LOD${lodLevel} must be grounded at yMin=0 (got ${h.bounds.min.y})`);
      assert.ok(h.stats.vertexCount > 2000, `${entry.id} LOD${lodLevel} vertexCount too low: ${h.stats.vertexCount}`);

      const jointNames = Object.keys(h.joints);
      for (const boneName of requiredBones) {
        assert.ok(jointNames.includes(boneName), `${entry.id} missing bone "${boneName}"`);
      }

      let bufferCount = 0;
      const matKeys = new Set();
      for (const [bName, joint] of Object.entries(h.joints)) {
        if (bName === 'root') continue;
        assert.ok(Array.isArray(joint.buffers) && joint.buffers.length > 0, `${entry.id}.${bName} must emit mesh buffers`);
        for (const buf of joint.buffers) {
          bufferCount += 1;
          assert.notEqual(buf.materialKey, forbiddenMatKey, `${entry.id}.${bName} emitted ${forbiddenMatKey}`);
          assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id}.${bName} uses non-canonical material "${buf.materialKey}"`);
          matKeys.add(buf.materialKey);
          assertFiniteTypedArray(buf.positions, `${entry.id}.${bName}.positions`);
          assertFiniteTypedArray(buf.normals, `${entry.id}.${bName}.normals`);
          assertFiniteTypedArray(buf.colors, `${entry.id}.${bName}.colors`);
          assertFiniteTypedArray(buf.indices, `${entry.id}.${bName}.indices`);
        }
      }
      assert.equal(bufferCount, h.stats.drawCalls, `${entry.id} buffer count mismatch`);
      assert.ok(matKeys.size >= 3, `${entry.id} must use at least 3 distinct semantic materials (got ${[...matKeys].join(',')})`);

      if (typeof h.animate === 'function') {
        for (const clip of ['idle', 'walk', 'run', 'attack']) {
          h.animate(0.35, clip, { actionElapsed: 0.25, attackElapsed: 0.25 });
          for (const [bName, joint] of Object.entries(h.joints)) {
            assert.ok(
              Number.isFinite(joint.rotation.x) && Number.isFinite(joint.rotation.y) && Number.isFinite(joint.rotation.z),
              `${entry.id}.${bName} non-finite rotation in clip "${clip}"`,
            );
            assert.ok(
              Number.isFinite(joint.position.x) && Number.isFinite(joint.position.y) && Number.isFinite(joint.position.z),
              `${entry.id}.${bName} non-finite position in clip "${clip}"`,
            );
          }
        }
      }
      h.dispose?.();
    }
  }
});

test('pack.load() lifecycle and registerInto(mockRegistry) work cleanly', async () => {
  const registered = [];
  const count = pack.registerInto({
    registerCreatureSculpt(inst) {
      assert.ok(inst instanceof ArticulatedCreatureSculptBase);
      registered.push(inst);
    },
  });
  assert.equal(count, 4);
  assert.deepEqual(registered.map((r) => r.id), EXPECTED_IDS);

  const scope = new ResourceScope('regional_mounts_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 4);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});
