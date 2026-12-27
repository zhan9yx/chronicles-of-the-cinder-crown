/**
 * @file tests/pastoral-livestock-and-farm-animals-pack.test.js
 * Contract, geometry, connectivity, grounding, bounds drift (<= 2%),
 * semantic material table conformance, drawCalls (<= 16), animation,
 * variant, and static hygiene verification for `pack_pastoral_livestock_and_farm_animals`.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import pack, {
  ENTRIES,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  PASTORAL_FAUNA_LINKS,
  VARIANT_MATRICES,
  validatePack,
} from '../src/content/packs/fauna/pastoral_livestock_and_farm_animals/index.js';
import { CONTRACT_VERSION, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/pastoral_livestock_and_farm_animals');
const SEMANTIC_TABLE = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'docs/architecture_research/semantic_material_table.json'), 'utf8'),
);
const CANONICAL_MAT_KEYS = new Set(SEMANTIC_TABLE.materials.map((m) => m.key));
const FORBIDDEN_MAT = ['matte', 'voxel'].join('_');
const STATIC_FLUID_KEYS = new Set(['water', 'oil', 'magma']);
CANONICAL_MAT_KEYS.delete('unknown_solid');
CANONICAL_MAT_KEYS.delete(FORBIDDEN_MAT);
for (const fluid of STATIC_FLUID_KEYS) CANONICAL_MAT_KEYS.delete(fluid);

const EXPECTED_IDS = Object.freeze([
  'crt_meadow_wooly_bell_sheep',
  'crt_rivervale_dappled_dairy_cow',
  'crt_farmstead_copper_crest_rooster',
  'crt_village_shepherd_hearth_hound',
]);

const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const LEGACY_CLIP_RE = new RegExp(`_apply[A-Za-z0-9_]*${'BotwClip'}`);
const LEGACY_VARIANTS_RE = new RegExp(`\\b${['HIGH', 'TIER', 'VARIANTS'].join('_')}\\b`);

function assertFiniteTypedArray(arr, label) {
  assert.ok(arr && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] must be finite (got ${arr[i]})`);
  }
}

function measureConnectivity(entry, lodLevel = 0) {
  const occupied = new Set();
  const perBoneFloating = [];
  const key = (x, y, z) => `${x},${y},${z}`;
  const countGridComps = (grid) => {
    const { dimX, dimZ, cells, _strideY, _strideZ } = grid;
    const visited = new Uint8Array(cells.length);
    const queue = new Int32Array(cells.length);
    let comps = 0;
    for (let i = 0; i < cells.length; i += 1) {
      if (!cells[i] || visited[i]) continue;
      comps += 1;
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
        if (x > 0 && cells[idx - 1] && !visited[idx - 1]) { visited[idx - 1] = 1; queue[tail++] = idx - 1; }
        if (x + 1 < dimX && cells[idx + 1] && !visited[idx + 1]) { visited[idx + 1] = 1; queue[tail++] = idx + 1; }
        if (z > 0 && cells[idx - _strideZ] && !visited[idx - _strideZ]) { visited[idx - _strideZ] = 1; queue[tail++] = idx - _strideZ; }
        if (z + 1 < dimZ && cells[idx + _strideZ] && !visited[idx + _strideZ]) { visited[idx + _strideZ] = 1; queue[tail++] = idx + _strideZ; }
        if (y > 0 && cells[idx - _strideY] && !visited[idx - _strideY]) { visited[idx - _strideY] = 1; queue[tail++] = idx - _strideY; }
        if (idx + _strideY < cells.length && cells[idx + _strideY] && !visited[idx + _strideY]) { visited[idx + _strideY] = 1; queue[tail++] = idx + _strideY; }
      }
    }
    return comps;
  };

  const cb = (grid, boneName, offset, step = 1) => {
    assert.equal(grid.materialKeys.includes(FORBIDDEN_MAT), false, `${entry.id}.${boneName} grid materialKeys must exclude fallback token`);
    for (const k of grid.materialKeys) {
      assert.equal(STATIC_FLUID_KEYS.has(k), false, `${entry.id}.${boneName} must not include fluid ${k}`);
      assert.ok(CANONICAL_MAT_KEYS.has(k), `${entry.id}.${boneName} non-canonical material "${k}"`);
    }
    const bc = countGridComps(grid);
    if (bc > 1) perBoneFloating.push(`${boneName}:${bc}`);
    const strideY = grid._strideY;
    for (let i = 0; i < grid.cells.length; i += 1) {
      if (!grid.cells[i]) continue;
      const lx = i % grid.dimX;
      const ly = Math.floor(i / strideY);
      const lz = Math.floor(i / grid.dimX) % grid.dimZ;
      occupied.add(key(lx * step + offset[0], ly * step + offset[1], lz * step + offset[2]));
    }
  };

  const handle = entry.buildVisual(
    lodLevel === 0
      ? { lodLevel: 0, inspectGrid: (g, b, o) => cb(g, b, o, 1) }
      : { lodLevel: 1, inspectMeshGrid: (g, b, o, s) => cb(g, b, o, s || 2) },
  );

  const step = lodLevel >= 1 ? 2 : 1;
  const dirs = [[step, 0, 0], [-step, 0, 0], [0, step, 0], [0, -step, 0], [0, 0, step], [0, 0, -step]];
  const visited = new Set();
  const components = [];
  for (const k of occupied) {
    if (visited.has(k)) continue;
    const queue = [k];
    visited.add(k);
    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      const [cx, cy, cz] = cur.split(',').map(Number);
      for (const [dx, dy, dz] of dirs) {
        const nk = key(cx + dx, cy + dy, cz + dz);
        if (occupied.has(nk) && !visited.has(nk)) {
          visited.add(nk);
          queue.push(nk);
        }
      }
    }
    components.push(queue.length);
  }
  components.sort((a, b) => b - a);
  return {
    handle,
    perBoneFloating,
    componentCount: components.length,
    floatingCount: Math.max(0, components.length - 1),
    components,
  };
}

test('pack_pastoral_livestock_and_farm_animals passes validateAssetPackDescriptor and exports links', async () => {
  assert.equal(PACK_ID, 'pack_pastoral_livestock_and_farm_animals');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(PASTORAL_FAUNA_LINKS), ['wildflower_meadow']);
  assert.deepEqual(
    PASTORAL_FAUNA_LINKS.wildflower_meadow.map((l) => l.assetId),
    [...EXPECTED_IDS],
  );
  for (const link of PASTORAL_FAUNA_LINKS.wildflower_meadow) {
    assert.equal(link.polityId, 'kingdom_morningstar');
    assert.equal(link.domesticated, true);
  }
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

  const scope = new ResourceScope('pastoral_livestock_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 pastoral farm animals pass LOD0/LOD1 grounding, 0 floating components, <=2% drift, drawCalls<=16, materials & motion', () => {
  for (const entry of ENTRIES) {
    assert.ok(
      entry.creatureMeta.voxelSizeMeters >= 0.022 && entry.creatureMeta.voxelSizeMeters <= 0.028,
      `${entry.id} voxelSizeMeters=${entry.creatureMeta.voxelSizeMeters} must be in [0.022, 0.028]`,
    );
    assert.ok(entry.budget.declaredDrawCalls <= 4, `${entry.id} budget.declaredDrawCalls > 4`);
    assert.ok(entry.budget.declaredVertices <= 8000, `${entry.id} budget.declaredVertices > 8000`);

    const conn0 = measureConnectivity(entry, 0);
    const conn1 = measureConnectivity(entry, 1);
    const h0 = conn0.handle;
    const h1 = conn1.handle;

    assert.deepEqual(conn0.perBoneFloating, [], `${entry.id} LOD0 per-bone floating: ${conn0.perBoneFloating.join(', ')}`);
    assert.deepEqual(conn1.perBoneFloating, [], `${entry.id} LOD1 per-bone floating: ${conn1.perBoneFloating.join(', ')}`);
    assert.equal(conn0.floatingCount, 0, `${entry.id} LOD0 global floating: ${JSON.stringify(conn0.components)}`);
    assert.equal(conn1.floatingCount, 0, `${entry.id} LOD1 global floating: ${JSON.stringify(conn1.components)}`);
    assert.equal(h0.rawPruned, 0, `${entry.id} LOD0 rawPruned must be 0 (got ${h0.rawPruned})`);
    assert.equal(h1.rawPruned, 0, `${entry.id} LOD1 rawPruned must be 0 (got ${h1.rawPruned})`);

    assert.equal(h0.bounds.min.y, 0, `${entry.id} LOD0 minY must be 0 (got ${h0.bounds.min.y})`);
    assert.equal(h1.bounds.min.y, 0, `${entry.id} LOD1 minY must be 0 (got ${h1.bounds.min.y})`);

    for (const axis of ['x', 'y', 'z']) {
      const declSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const liveSpan = h0.bounds.max[axis] - h0.bounds.min[axis];
      const driftPct = Math.abs((liveSpan - declSpan) / liveSpan) * 100;
      assert.ok(
        driftPct <= 2.0,
        `${entry.id} ${axis}-span drift ${driftPct.toFixed(2)}% > 2% (decl=${declSpan.toFixed(4)}, live=${liveSpan.toFixed(4)})`,
      );
    }

    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 16, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls} > 16`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 16, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} > 16`);
    assert.equal(h0.stats.drawCalls, entry.creatureMeta.liveRigDrawCalls, `${entry.id} liveRigDrawCalls mismatch`);
    assert.ok(h0.stats.vertexCount > 2500, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 must reduce vertices`);

    const ab = entry.buildAtomicBuffers({ lodLevel: 0 });
    assert.equal(ab.buffers.length, h0.stats.drawCalls, `${entry.id} atomic buffer count mismatch`);
    const matKeys = new Set();
    for (const buf of ab.buffers) {
      assert.notEqual(buf.materialKey, FORBIDDEN_MAT, `${entry.id}.${buf.boneName} emitted forbidden material`);
      assert.equal(STATIC_FLUID_KEYS.has(buf.materialKey), false, `${entry.id}.${buf.boneName} emitted static fluid`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id}.${buf.boneName} non-canonical mat "${buf.materialKey}"`);
      matKeys.add(buf.materialKey);
      assertFiniteTypedArray(buf.positions, `${entry.id}.${buf.boneName}.positions`);
      assertFiniteTypedArray(buf.normals, `${entry.id}.${buf.boneName}.normals`);
      assertFiniteTypedArray(buf.colors, `${entry.id}.${buf.boneName}.colors`);
      assertFiniteTypedArray(buf.indices, `${entry.id}.${buf.boneName}.indices`);
    }
    assert.ok(matKeys.size >= 4, `${entry.id} must use >= 4 canonical materials (got ${[...matKeys].join(', ')})`);

    assert.ok(entry.expressionSpec && entry.expressionSpec.channels, `${entry.id} missing expressionSpec.channels`);
    assert.ok(['head', 'jaw'].includes(entry.expressionSpec.channels.mouth.bone), `${entry.id} mouth.bone must be head or jaw`);
    assert.equal(entry.expressionSpec.voxelSizeMeters, entry.creatureMeta.voxelSizeMeters, `${entry.id} expressionSpec vs mismatch`);
    assert.equal(entry.eyeSockets.length, 2, `${entry.id} must have 2 symmetric eyeSockets`);
    assert.equal(entry.eyeSockets[0].center[0], -entry.eyeSockets[1].center[0], `${entry.id} eyeSockets must mirror in X`);
    assert.equal(entry.eyeSockets[0].center[1], entry.eyeSockets[1].center[1], `${entry.id} eyeSockets must match in Y`);
    assert.equal(entry.eyeSockets[0].center[2], entry.eyeSockets[1].center[2], `${entry.id} eyeSockets must match in Z`);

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

    const altVariant = VARIANT_MATRICES[entry.id][1];
    const hAlt = entry.buildVisual({ lodLevel: 0, look: altVariant.look });
    assert.equal(hAlt.bounds.min.y, 0, `${entry.id} alt variant minY must be 0`);
    assert.ok(hAlt.stats.drawCalls <= 16, `${entry.id} alt variant drawCalls=${hAlt.stats.drawCalls} > 16`);
    assert.equal(hAlt.rawPruned, 0, `${entry.id} alt variant rawPruned must be 0`);
    hAlt.dispose?.();

    h0.dispose?.();
    h1.dispose?.();
  }
});

test('static hygiene: zero three imports, zero disallowed legacy symbols, zero fallback or fluid tokens, zero middots or emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'crt_farmstead_copper_crest_rooster.js',
    'crt_meadow_wooly_bell_sheep.js',
    'crt_rivervale_dappled_dairy_cow.js',
    'crt_village_shepherd_hearth_hound.js',
    'index.js',
    'pastoralFarmKit.js',
  ]);

  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `${file} must not import three`);
    assert.equal(LEGACY_CLIP_RE.test(src), false, `${file} contains disallowed legacy clip symbol`);
    assert.equal(LEGACY_VARIANTS_RE.test(src), false, `${file} contains disallowed legacy variant table`);
    assert.equal(src.includes(FORBIDDEN_MAT), false, `${file} must not reference ${FORBIDDEN_MAT}`);
    assert.equal(src.includes("'water'"), false, `${file} must not reference static fluid`);
    assert.equal(src.includes("'oil'"), false, `${file} must not reference static fluid`);
    assert.equal(src.includes("'magma'"), false, `${file} must not reference static fluid`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${file} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${file} must not contain Unicode emoji`);
  }

  const kitSrc = fs.readFileSync(path.join(PACK_DIR, 'pastoralFarmKit.js'), 'utf8');
  assert.equal(kitSrc.includes('new VoxelCraftGrid('), true, 'pastoralFarmKit must allocate VoxelCraftGrid directly');
  assert.equal(kitSrc.includes('materialKeys:'), true, 'pastoralFarmKit must pass explicit materialKeys to VoxelCraftGrid');

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/pastoral-livestock-and-farm-animals-pack.test.js'), 'utf8');
  assert.equal(SPACED_MIDDOT_RE.test(selfSrc), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
});
