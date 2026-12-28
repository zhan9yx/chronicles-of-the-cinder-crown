/**
 * @file tests/coastal-coral-and-tidepool-fauna-pack.test.js
 * Contract, geometry, connectivity, grounding, bounds drift (<= 2%),
 * semantic material conformance, LOD1 eye survival, drawCalls (<= 16),
 * expressionSpec, animation, variant, and static hygiene tests for
 * `pack_coastal_coral_and_tidepool_fauna`.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import pack, {
  COASTAL_FAUNA_BIOME_LINKS,
  ENTRIES,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  VARIANT_MATRICES,
  validatePack,
} from '../src/content/packs/fauna/coastal_coral_and_tidepool_fauna/index.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import { CONTRACT_VERSION, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/coastal_coral_and_tidepool_fauna');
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
  'crt_coastal_crested_sea_albatross',
  'crt_coastal_armored_hermit_spire_crab',
  'crt_marsh_emerald_crested_heron',
  'crt_coastal_spotted_harbor_otter_pup',
]);

const EXPECTED_BIOMES = Object.freeze([
  'coastal_saltmarsh_harbor',
  'mistfen_willow_mire',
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

function measureGlobalConnectivity(entry, lodLevel = 0) {
  const occupied = new Set();
  const key = (x, y, z) => `${x},${y},${z}`;
  const cb = (grid, _boneName, offset, step = 1) => {
    for (const mk of grid.materialKeys) {
      assert.notEqual(mk, FORBIDDEN_MAT, `${entry.id} grid materialKeys must exclude fallback tag`);
      assert.equal(STATIC_FLUID_KEYS.has(mk), false, `${entry.id} grid materialKeys must exclude static fluid ${mk}`);
      assert.ok(CANONICAL_MAT_KEYS.has(mk), `${entry.id} non-canonical grid materialKey "${mk}"`);
    }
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
  const dirs = [
    [step, 0, 0],
    [-step, 0, 0],
    [0, step, 0],
    [0, -step, 0],
    [0, 0, step],
    [0, 0, -step],
  ];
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
    componentCount: components.length,
    floatingCount: Math.max(0, components.length - 1),
    components,
  };
}

test('pack_coastal_coral_and_tidepool_fauna passes validateAssetPackDescriptor and exports biome links', async () => {
  assert.equal(PACK_ID, 'pack_coastal_coral_and_tidepool_fauna');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(VARIANT_MATRICES).sort(), [...EXPECTED_IDS].sort());
  assert.deepEqual(Object.keys(COASTAL_FAUNA_BIOME_LINKS).sort(), [...EXPECTED_BIOMES]);

  assert.deepEqual(
    COASTAL_FAUNA_BIOME_LINKS.coastal_saltmarsh_harbor.map((l) => l.assetId),
    [
      'crt_coastal_crested_sea_albatross',
      'crt_coastal_armored_hermit_spire_crab',
      'crt_coastal_spotted_harbor_otter_pup',
    ],
  );
  assert.deepEqual(
    COASTAL_FAUNA_BIOME_LINKS.mistfen_willow_mire.map((l) => l.assetId),
    ['crt_marsh_emerald_crested_heron'],
  );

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

  const scope = new ResourceScope('coastal_fauna_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 coastal & marsh creatures pass LOD0/LOD1 grounding, zero floating components, <=2% drift, drawCalls<=16, LOD1 eyes, materials & motion', () => {
  for (const entry of ENTRIES) {
    assert.ok(
      entry.creatureMeta.voxelSizeMeters >= 0.025 && entry.creatureMeta.voxelSizeMeters <= 0.03,
      `${entry.id} voxelSizeMeters=${entry.creatureMeta.voxelSizeMeters} must be in [0.025, 0.03]`,
    );
    assert.ok(entry.budget.declaredDrawCalls <= 4, `${entry.id} budget.declaredDrawCalls > 4`);
    assert.ok(entry.budget.declaredVertices <= 8000, `${entry.id} budget.declaredVertices > 8000`);

    const conn0 = measureGlobalConnectivity(entry, 0);
    const conn1 = measureGlobalConnectivity(entry, 1);
    const h0 = conn0.handle;
    const h1 = conn1.handle;

    assert.equal(conn0.floatingCount, 0, `${entry.id} LOD0 floating components: ${JSON.stringify(conn0.components)}`);
    assert.equal(conn1.floatingCount, 0, `${entry.id} LOD1 floating components: ${JSON.stringify(conn1.components)}`);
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
    assert.equal(h1.stats.drawCalls, h0.stats.drawCalls, `${entry.id} LOD1 lost a bone material draw call (${h1.stats.drawCalls} vs ${h0.stats.drawCalls})`);
    assert.ok(h0.stats.vertexCount > 4000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 must reduce vertices`);

    const ab0 = entry.buildAtomicBuffers({ lodLevel: 0 });
    assert.equal(ab0.buffers.length, h0.stats.drawCalls, `${entry.id} atomic buffer count mismatch`);
    const matKeys = new Set();
    for (const buf of ab0.buffers) {
      assert.notEqual(buf.materialKey, FORBIDDEN_MAT, `${entry.id}.${buf.boneName} emitted forbidden material`);
      assert.equal(STATIC_FLUID_KEYS.has(buf.materialKey), false, `${entry.id}.${buf.boneName} emitted static fluid ${buf.materialKey}`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id}.${buf.boneName} non-canonical mat "${buf.materialKey}"`);
      matKeys.add(buf.materialKey);
      assertFiniteTypedArray(buf.positions, `${entry.id}.${buf.boneName}.positions`);
      assertFiniteTypedArray(buf.normals, `${entry.id}.${buf.boneName}.normals`);
      assertFiniteTypedArray(buf.colors, `${entry.id}.${buf.boneName}.colors`);
      assertFiniteTypedArray(buf.indices, `${entry.id}.${buf.boneName}.indices`);
    }
    assert.ok(matKeys.size >= 3, `${entry.id} must use >= 3 canonical materials (got ${[...matKeys].join(', ')})`);
    assert.equal(matKeys.has('eye_cornea'), true, `${entry.id} must emit eye_cornea at LOD0`);

    const ab1 = entry.buildAtomicBuffers({ lodLevel: 1 });
    assert.equal(
      ab1.buffers.some((b) => b.materialKey === 'eye_cornea'),
      true,
      `${entry.id} must preserve eye_cornea at LOD1`,
    );

    const exprRes = validateExpressionSpec(entry.expressionSpec);
    assert.equal(exprRes.ok, true, `${entry.id} invalid expressionSpec: ${JSON.stringify(exprRes)}`);
    assert.equal(exprRes.warnings.length, 0, `${entry.id} expressionSpec warnings: ${JSON.stringify(exprRes.warnings)}`);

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

test('static hygiene: zero three imports, zero legacy symbols, zero fallback tag, zero static fluids, zero spaced middots or emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'coastalFaunaKit.js',
    'crt_coastal_armored_hermit_spire_crab.js',
    'crt_coastal_crested_sea_albatross.js',
    'crt_coastal_spotted_harbor_otter_pup.js',
    'crt_marsh_emerald_crested_heron.js',
    'index.js',
  ]);

  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `${file} must not import three`);
    assert.equal(LEGACY_CLIP_RE.test(src), false, `${file} contains disallowed legacy clip symbol`);
    assert.equal(LEGACY_VARIANTS_RE.test(src), false, `${file} contains disallowed legacy variant table`);
    assert.equal(src.includes(FORBIDDEN_MAT), false, `${file} must not reference ${FORBIDDEN_MAT}`);
    assert.equal(src.includes("'water'"), false, `${file} must not reference static fluid key`);
    assert.equal(src.includes("'oil'"), false, `${file} must not reference static fluid key`);
    assert.equal(src.includes("'magma'"), false, `${file} must not reference static fluid key`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${file} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${file} must not contain Unicode emoji`);
  }

  const kitSrc = fs.readFileSync(path.join(PACK_DIR, 'coastalFaunaKit.js'), 'utf8');
  assert.equal(kitSrc.includes('new VoxelCraftGrid('), true, 'coastalFaunaKit must allocate VoxelCraftGrid directly');
  assert.equal(kitSrc.includes('materialKeys:'), true, 'coastalFaunaKit must pass explicit materialKeys to VoxelCraftGrid');

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/coastal-coral-and-tidepool-fauna-pack.test.js'), 'utf8');
  assert.equal(SPACED_MIDDOT_RE.test(selfSrc), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
});
