/**
 * @file tests/wilderness-megafauna-expansion-pack.test.js
 * Contract, geometry, connectivity, grounding, bounds drift, material,
 * animation, variant, and static hygiene tests for
 * `pack_wilderness_megafauna_expansion`.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import pack, {
  ENTRIES,
  MEGAFAUNA_BIOME_LINKS,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  VARIANT_MATRICES,
  validatePack,
} from '../src/content/packs/fauna/wilderness_megafauna_expansion/index.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import { CONTRACT_VERSION, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/wilderness_megafauna_expansion');
const SEMANTIC_TABLE = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'docs/architecture_research/semantic_material_table.json'), 'utf8'),
);
const CANONICAL_MAT_KEYS = new Set(SEMANTIC_TABLE.materials.map((m) => m.key));
CANONICAL_MAT_KEYS.delete('unknown_solid');
CANONICAL_MAT_KEYS.delete('magma');

const EXPECTED_IDS = Object.freeze([
  'cfam_for_crowned_elder_stag',
  'cfam_stp_wild_aurochs_bull',
  'cfam_alp_white_horned_griffin_cub',
  'cfam_des_sand_wyvern_hatchling',
]);

const EXPECTED_BIOMES = Object.freeze([
  'amber_canyon_badlands',
  'ancient_dense_pinewood',
  'highland_windswept_larch',
  'silverwoods',
  'steppe_grassland',
]);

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

function countSixConnectedComponents(grid) {
  const { dimX, dimZ, cells, _strideY, _strideZ } = grid;
  const visited = new Uint8Array(cells.length);
  const queue = new Int32Array(cells.length);
  let components = 0;
  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || visited[i]) continue;
    components += 1;
    let head = 0;
    let tail = 0;
    queue[tail++] = i;
    visited[i] = 1;
    while (head < tail) {
      const idx = queue[head++];
      const y = Math.floor(idx / _strideY);
      const rem = idx - y * _strideY;
      const z = Math.floor(rem / _strideZ);
      const x = rem - z * _strideZ;
      if (x > 0 && cells[idx - 1] && !visited[idx - 1]) {
        visited[idx - 1] = 1;
        queue[tail++] = idx - 1;
      }
      if (x + 1 < dimX && cells[idx + 1] && !visited[idx + 1]) {
        visited[idx + 1] = 1;
        queue[tail++] = idx + 1;
      }
      if (z > 0 && cells[idx - _strideZ] && !visited[idx - _strideZ]) {
        visited[idx - _strideZ] = 1;
        queue[tail++] = idx - _strideZ;
      }
      if (z + 1 < dimZ && cells[idx + _strideZ] && !visited[idx + _strideZ]) {
        visited[idx + _strideZ] = 1;
        queue[tail++] = idx + _strideZ;
      }
      if (y > 0 && cells[idx - _strideY] && !visited[idx - _strideY]) {
        visited[idx - _strideY] = 1;
        queue[tail++] = idx - _strideY;
      }
      if (idx + _strideY < cells.length && cells[idx + _strideY] && !visited[idx + _strideY]) {
        visited[idx + _strideY] = 1;
        queue[tail++] = idx + _strideY;
      }
    }
  }
  return components;
}

function measureGlobalConnectivity(entry, lodLevel = 0) {
  const occupied = new Set();
  const floatingBones = [];
  const key = (x, y, z) => `${x},${y},${z}`;
  const cb = (grid, boneName, offset, step = 1) => {
    const comps = countSixConnectedComponents(grid);
    if (comps > 1) floatingBones.push(`${boneName}:${comps}`);
    const strideY = grid._strideY;
    for (let i = 0; i < grid.cells.length; i += 1) {
      if (!grid.cells[i]) continue;
      const lx = i % grid.dimX;
      const ly = Math.floor(i / strideY);
      const lz = Math.floor(i / grid.dimX) % grid.dimZ;
      const wx = lx * step + offset[0];
      const wy = ly * step + offset[1];
      const wz = lz * step + offset[2];
      occupied.add(key(wx, wy, wz));
    }
  };

  const handle = entry.buildVisual(
    lodLevel === 0
      ? { lodLevel: 0, inspectGrid: (g, b, o) => cb(g, b, o, 1) }
      : { lodLevel: 1, inspectMeshGrid: (g, b, o, s) => cb(g, b, o, s || 2) },
  );

  // For LOD1 (step=2), global connectivity steps by 2 voxels.
  const step = lodLevel >= 1 ? 2 : 1;
  const dirs = [[step, 0, 0], [-step, 0, 0], [0, step, 0], [0, -step, 0], [0, 0, step], [0, 0, -step]];
  const visited = new Set();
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
    floatingBones,
    floatingCount: Math.max(0, components.length - 1),
    components,
  };
}

test('pack_wilderness_megafauna_expansion passes validateAssetPackDescriptor and exports biome links', async () => {
  assert.equal(PACK_ID, 'pack_wilderness_megafauna_expansion');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(MEGAFAUNA_BIOME_LINKS).sort(), [...EXPECTED_BIOMES]);

  assert.equal(MEGAFAUNA_BIOME_LINKS.ancient_dense_pinewood[0].assetId, 'cfam_for_crowned_elder_stag');
  assert.equal(MEGAFAUNA_BIOME_LINKS.silverwoods[0].assetId, 'cfam_for_crowned_elder_stag');
  assert.equal(MEGAFAUNA_BIOME_LINKS.steppe_grassland[0].assetId, 'cfam_stp_wild_aurochs_bull');
  assert.equal(MEGAFAUNA_BIOME_LINKS.highland_windswept_larch[0].assetId, 'cfam_alp_white_horned_griffin_cub');
  assert.equal(MEGAFAUNA_BIOME_LINKS.amber_canyon_badlands[0].assetId, 'cfam_des_sand_wyvern_hatchling');

  for (const id of EXPECTED_IDS) {
    assert.ok(Array.isArray(VARIANT_MATRICES[id]) && VARIANT_MATRICES[id].length >= 2, `Missing variants for ${id}`);
  }

  const val = validateAssetPackDescriptor(pack);
  assert.equal(val.ok, true, `validateAssetPackDescriptor failed: ${JSON.stringify(val.errors, null, 2)}`);
  assert.equal(validatePack().ok, true);

  const registered = [];
  const count = pack.registerInto({
    registerCreatureSculpt(inst) {
      assert.ok(inst instanceof ArticulatedCreatureSculptBase);
      registered.push(inst.id);
    },
  });
  assert.equal(count, 4);
  assert.deepEqual(registered, [...EXPECTED_IDS]);

  const scope = new ResourceScope('wilderness_megafauna_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 megafauna roamers satisfy grounding, bounds drift <= 8%, 0 floating components, drawCalls <= 18, finite buffers & animation', () => {
  const forbiddenMatKey = ['matte', 'voxel'].join('_');
  for (const entry of ENTRIES) {
    const conn0 = measureGlobalConnectivity(entry, 0);
    const conn1 = measureGlobalConnectivity(entry, 1);

    assert.deepEqual(conn0.floatingBones, [], `${entry.id} LOD0 per-bone floating: ${conn0.floatingBones.join(', ')}`);
    assert.deepEqual(conn1.floatingBones, [], `${entry.id} LOD1 per-bone floating: ${conn1.floatingBones.join(', ')}`);
    assert.equal(
      conn0.floatingCount,
      0,
      `${entry.id} LOD0 global floating components=${conn0.floatingCount}: ${JSON.stringify(conn0.components)}`,
    );

    const h0 = conn0.handle;
    const h1 = conn1.handle;

    assert.ok(Math.abs(h0.bounds.min.y) < 1e-6, `${entry.id} LOD0 yMin=${h0.bounds.min.y} must be 0`);
    assert.ok(Math.abs(h1.bounds.min.y) < 1e-6, `${entry.id} LOD1 yMin=${h1.bounds.min.y} must be 0`);

    for (const axis of ['x', 'y', 'z']) {
      const dSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const aSpan = h0.bounds.max[axis] - h0.bounds.min[axis];
      const driftPct = Math.abs((aSpan - dSpan) / dSpan) * 100;
      assert.ok(
        driftPct <= 8.0,
        `${entry.id} bounds ${axis}-axis drift ${driftPct.toFixed(2)}% > 8% (declared ${dSpan.toFixed(3)}, actual ${aSpan.toFixed(3)})`,
      );
    }

    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 18, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls} > 18`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 18, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} > 18`);
    assert.ok(h0.stats.vertexCount > 4000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 must reduce vertices`);

    let bufCount = 0;
    const matKeys = new Set();
    for (const [bName, joint] of Object.entries(h0.joints)) {
      if (bName === 'root') continue;
      assert.ok(Array.isArray(joint.buffers) && joint.buffers.length > 0, `${entry.id}.${bName} missing buffers`);
      for (const buf of joint.buffers) {
        bufCount += 1;
        assert.notEqual(buf.materialKey, forbiddenMatKey, `${entry.id}.${bName} emitted ${forbiddenMatKey}`);
        assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id}.${bName} non-canonical mat "${buf.materialKey}"`);
        matKeys.add(buf.materialKey);
        assertFiniteTypedArray(buf.positions, `${entry.id}.${bName}.${buf.materialKey}.positions`);
        assertFiniteTypedArray(buf.normals, `${entry.id}.${bName}.${buf.materialKey}.normals`);
        assertFiniteTypedArray(buf.colors, `${entry.id}.${bName}.${buf.materialKey}.colors`);
        assertFiniteTypedArray(buf.indices, `${entry.id}.${bName}.${buf.materialKey}.indices`);
      }
    }
    assert.equal(bufCount, h0.stats.drawCalls, `${entry.id} buffer count mismatch`);
    assert.ok(matKeys.size >= 3, `${entry.id} must use >= 3 canonical materials (got ${[...matKeys].join(', ')})`);

    const exprRes = validateExpressionSpec(entry.expressionSpec);
    assert.equal(exprRes.ok, true, `${entry.id} invalid expressionSpec: ${JSON.stringify(exprRes)}`);

    for (const action of entry.availableActions) {
      for (const t of [0.15, 0.45, 0.85]) {
        h0.animate(t, action, { actionElapsed: t, attackElapsed: t });
        for (const [bName, joint] of Object.entries(h0.joints)) {
          for (const k of ['x', 'y', 'z']) {
            assert.ok(Number.isFinite(joint.rotation[k]), `${entry.id}.${bName} ${action} rotation.${k} non-finite`);
            assert.ok(Number.isFinite(joint.position[k]), `${entry.id}.${bName} ${action} position.${k} non-finite`);
          }
        }
      }
    }

    // Check secondary variant builds cleanly with grounded yMin === 0 and drawCalls <= 18
    const altVariant = VARIANT_MATRICES[entry.id][1];
    const hAlt = entry.buildVisual({ lodLevel: 0, look: altVariant.look });
    assert.ok(Math.abs(hAlt.bounds.min.y) < 1e-6, `${entry.id} variant ${altVariant.id} must ground at yMin=0`);
    assert.ok(hAlt.stats.drawCalls <= 18, `${entry.id} variant ${altVariant.id} drawCalls=${hAlt.stats.drawCalls} > 18`);
    hAlt.dispose?.();

    h0.dispose?.();
    h1.dispose?.();
  }
});

test('static hygiene: zero three imports, zero disallowed legacy symbols, zero matte tag, zero spaced middots or emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'cfam_alp_white_horned_griffin_cub.js',
    'cfam_des_sand_wyvern_hatchling.js',
    'cfam_for_crowned_elder_stag.js',
    'cfam_stp_wild_aurochs_bull.js',
    'index.js',
  ]);

  const forbiddenMatKey = ['matte', 'voxel'].join('_');
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `${file} must not import three`);
    assert.equal(LEGACY_CLIP_RE.test(src), false, `${file} contains disallowed legacy clip override`);
    assert.equal(LEGACY_VARIANTS_RE.test(src), false, `${file} contains disallowed legacy variant table`);
    assert.equal(src.includes(forbiddenMatKey), false, `${file} must not reference ${forbiddenMatKey}`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${file} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${file} must not contain Unicode emoji`);
  }

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/wilderness-megafauna-expansion-pack.test.js'), 'utf8');
  assert.equal(SPACED_MIDDOT_RE.test(selfSrc), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
});
