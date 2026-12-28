/**
 * @file tests/ambient-songbirds-and-biome-critters-pack.test.js
 * Contract, geometry, 6-connected topology, grounding, LOD0->LOD1 and declared
 * bounds drift (<= 2%), material table conformance, drawCalls (<= 14), budget,
 * animation, seasonal variant, symmetric LOD1 eye survival, emissive_rune
 * survival, and static hygiene tests for `pack_ambient_songbirds_and_biome_critters`.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import pack, {
  AMBIENT_CRITTER_BIOME_LINKS,
  ENTRIES,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  VARIANT_MATRICES,
  entries,
  validatePack,
} from '../src/content/packs/fauna/ambient_songbirds_and_biome_critters/index.js';
import { countSixConnectedComponents } from '../src/content/packs/fauna/ambient_songbirds_and_biome_critters/ambientCrittersRigKit.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import {
  CONTRACT_VERSION,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateTextHygiene,
} from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/ambient_songbirds_and_biome_critters');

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
  'crt_amb_meadow_golden_pheasant',
  'crt_amb_alpine_frost_snowhare',
  'crt_amb_mistfen_jade_lantern_frog',
  'crt_amb_canyon_crested_roadrunner',
]);

const EXPECTED_VS = Object.freeze({
  crt_amb_meadow_golden_pheasant: 0.017,
  crt_amb_alpine_frost_snowhare: 0.017,
  crt_amb_mistfen_jade_lantern_frog: 0.016,
  crt_amb_canyon_crested_roadrunner: 0.018,
});

const EXPECTED_MATERIALS = Object.freeze({
  crt_amb_meadow_golden_pheasant: ['feather', 'brass', 'scale', 'eye_cornea'],
  crt_amb_alpine_frost_snowhare: ['fur', 'skin_living', 'eye_cornea'],
  crt_amb_mistfen_jade_lantern_frog: ['glaze', 'skin_living', 'emissive_rune', 'eye_cornea'],
  crt_amb_canyon_crested_roadrunner: ['feather', 'brass', 'scale', 'skin_living', 'eye_cornea'],
});

const SPACED_MIDDOT = ' \u00b7 ';
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const THREE_IMPORT_RE = /(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"]three(?:\/[^'"]*)?['"]|\brequire\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)/;
const FORBIDDEN_LEGACY_RE = new RegExp(`_apply[A-Za-z0-9_]*Botw${'Clip'}|\\bHIGH_TIER_${'VARIANTS'}\\b`);

function assertFiniteTypedArray(arr, label) {
  assert.ok(arr && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] must be finite (got ${arr[i]})`);
  }
}

function measureGlobalConnectivity(entry, lodLevel = 0) {
  const occupied = new Set();
  const perBone = [];
  let headDownGrid = null;
  const key = (x, y, z) => `${x},${y},${z}`;
  const cb = (grid, boneName, offset, step = 1) => {
    assert.equal(grid.materialKeys.includes(FORBIDDEN_MAT), false, `${entry.id}.${boneName} includes forbidden fallback key`);
    for (const mk of grid.materialKeys) {
      assert.ok(CANONICAL_MAT_KEYS.has(mk), `${entry.id}.${boneName} grid has non-canonical material "${mk}"`);
    }
    if (boneName === 'head') headDownGrid = grid;
    const comps = countSixConnectedComponents(grid);
    if (comps !== 1) perBone.push(`${boneName}:${comps}`);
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
    perBone,
    headDownGrid,
    floatingCount: Math.max(0, components.length - 1),
    components,
  };
}

test('pack metadata passes validateAssetPackDescriptor and exports AMBIENT_CRITTER_BIOME_LINKS', async () => {
  assert.equal(PACK_ID, 'pack_ambient_songbirds_and_biome_critters');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(ENTRIES, entries);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);

  const linkedIds = Object.values(AMBIENT_CRITTER_BIOME_LINKS)
    .flat()
    .map((l) => l.assetId)
    .sort();
  assert.deepEqual(linkedIds, [...EXPECTED_IDS].sort());

  for (const id of EXPECTED_IDS) {
    assert.ok(Array.isArray(VARIANT_MATRICES[id]) && VARIANT_MATRICES[id].length >= 2, `Missing 2+ variants for ${id}`);
  }

  const val = validateAssetPackDescriptor(pack);
  assert.equal(val.ok, true, `validateAssetPackDescriptor failed: ${JSON.stringify(val.errors, null, 2)}`);
  assert.equal(validatePack().ok, true);

  for (const entry of ENTRIES) {
    assert.equal(validateAssetDiscoveryMeta(entry.discoveryMeta).ok, true);
    assert.ok(Number.isInteger(entry.discoveryMeta.rarityTier) && entry.discoveryMeta.rarityTier >= 0 && entry.discoveryMeta.rarityTier <= 4);
    assert.equal(validateTextHygiene(entry.name).ok, true);
    assert.equal(validateTextHygiene(entry.lore).ok, true);
  }

  const registered = [];
  const count = pack.registerInto({
    registerCreatureSculpt(inst) {
      assert.ok(inst instanceof ArticulatedCreatureSculptBase);
      registered.push(inst.id);
    },
  });
  assert.equal(count, 4);
  assert.deepEqual(registered, [...EXPECTED_IDS]);

  const scope = new ResourceScope('ambient_critters_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 ambient biome critters pass grounding, rawPruned=0, <=2% LOD0->LOD1 & declared drift, drawCalls<=14, budget, materials, symmetric LOD1 eyes & motion', () => {
  for (const entry of ENTRIES) {
    assert.equal(entry.creatureMeta.voxelSizeMeters, EXPECTED_VS[entry.id], `${entry.id} voxelSizeMeters mismatch`);
    assert.equal(entry.budget.maxPrimitives, 120);
    assert.equal(entry.budget.maxVertices, 6000);
    assert.equal(entry.budget.maxDrawCalls, 3);
    assert.ok(entry.budget.declaredDrawCalls <= 3, `${entry.id} declaredDrawCalls=${entry.budget.declaredDrawCalls} > 3`);
    assert.ok(entry.budget.declaredVertices <= 6000, `${entry.id} declaredVertices=${entry.budget.declaredVertices} > 6000`);
    assert.equal(entry.motionProfile.idle, 'guard', `${entry.id} idle must be guard`);
    assert.equal(entry.eyeSockets.length, 2, `${entry.id} must declare 2 eyeSockets`);

    const c0 = measureGlobalConnectivity(entry, 0);
    const c1 = measureGlobalConnectivity(entry, 1);
    const h0 = c0.handle;
    const h1 = c1.handle;

    assert.deepEqual(c0.perBone, [], `${entry.id} LOD0 split bones: ${c0.perBone.join(', ')}`);
    assert.deepEqual(c1.perBone, [], `${entry.id} LOD1 split bones: ${c1.perBone.join(', ')}`);
    assert.equal(c0.floatingCount, 0, `${entry.id} LOD0 global floating: ${JSON.stringify(c0.components)}`);
    assert.equal(c1.floatingCount, 0, `${entry.id} LOD1 global floating: ${JSON.stringify(c1.components)}`);
    assert.equal(h0.rawPruned, 0, `${entry.id} LOD0 rawPruned must be 0`);
    assert.equal(h1.rawPruned, 0, `${entry.id} LOD1 rawPruned must be 0`);

    assert.equal(h0.bounds.min.y, 0, `${entry.id} LOD0 minY=${h0.bounds.min.y} must be 0`);
    assert.equal(h1.bounds.min.y, 0, `${entry.id} LOD1 minY=${h1.bounds.min.y} must be 0`);

    for (const axis of ['x', 'y', 'z']) {
      const declSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const liveSpan0 = h0.bounds.max[axis] - h0.bounds.min[axis];
      const liveSpan1 = h1.bounds.max[axis] - h1.bounds.min[axis];
      const declDriftPct = Math.abs((liveSpan0 - declSpan) / liveSpan0) * 100;
      const lodDriftPct = Math.abs((liveSpan1 - liveSpan0) / liveSpan0) * 100;
      assert.ok(
        declDriftPct <= 2.0,
        `${entry.id} ${axis}-axis declared drift ${declDriftPct.toFixed(2)}% > 2% (decl=${declSpan.toFixed(4)}, live=${liveSpan0.toFixed(4)})`,
      );
      assert.ok(
        lodDriftPct <= 2.0,
        `${entry.id} ${axis}-axis LOD0->LOD1 drift ${lodDriftPct.toFixed(2)}% > 2% (lod0=${liveSpan0.toFixed(4)}, lod1=${liveSpan1.toFixed(4)})`,
      );
    }

    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 14, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls} > 14`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 14, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} > 14`);
    assert.equal(h0.stats.drawCalls, entry.creatureMeta.liveRigDrawCalls, `${entry.id} liveRigDrawCalls mismatch`);
    assert.ok(h0.stats.vertexCount > 6000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 must reduce vertices`);

    const ab = entry.buildAtomicBuffers({ lodLevel: 0 });
    assert.equal(ab.buffers.length, h0.stats.drawCalls, `${entry.id} atomic buffer count mismatch`);
    const matKeys = new Set();
    for (const buf of ab.buffers) {
      assert.notEqual(buf.materialKey, FORBIDDEN_MAT, `${entry.id}.${buf.boneName} emitted forbidden material`);
      assert.equal(STATIC_FLUID_KEYS.has(buf.materialKey), false, `${entry.id}.${buf.boneName} emitted static fluid`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id}.${buf.boneName} non-canonical material "${buf.materialKey}"`);
      matKeys.add(buf.materialKey);
      assertFiniteTypedArray(buf.positions, `${entry.id}.${buf.boneName}.positions`);
      assertFiniteTypedArray(buf.normals, `${entry.id}.${buf.boneName}.normals`);
      assertFiniteTypedArray(buf.colors, `${entry.id}.${buf.boneName}.colors`);
      assertFiniteTypedArray(buf.indices, `${entry.id}.${buf.boneName}.indices`);
    }
    for (const joint of Object.values(h1.joints)) {
      for (const buf of joint.buffers) {
        assertFiniteTypedArray(buf.positions, `${entry.id}.lod1.${buf.materialKey}.positions`);
      }
    }
    for (const reqMat of EXPECTED_MATERIALS[entry.id]) {
      assert.ok(matKeys.has(reqMat), `${entry.id} missing expected canonical material "${reqMat}"`);
    }

    // Symmetric even-aligned LOD1 eye_cornea voxel survival & color parity check
    const head1 = c1.headDownGrid;
    assert.ok(head1, `${entry.id} missing LOD1 head grid`);
    const eyeMatId = head1.materialKeys.indexOf('eye_cornea') + 1;
    assert.ok(eyeMatId > 0, `${entry.id} missing eye_cornea key in LOD1 head`);
    const midX = head1.dimX / 2;
    let eyeCountL = 0;
    let eyeCountR = 0;
    const eyeColsL = [];
    const eyeColsR = [];
    for (let y = 0; y < head1.dimY; y += 1) {
      for (let z = 0; z < head1.dimZ; z += 1) {
        for (let x = 0; x < head1.dimX; x += 1) {
          const v = head1.get(x, y, z);
          if (v && (v >>> 24) === eyeMatId) {
            const rgb = v & 0x00ffffff;
            if (x < midX) {
              eyeCountL += 1;
              eyeColsL.push(rgb);
            } else {
              eyeCountR += 1;
              eyeColsR.push(rgb);
            }
          }
        }
      }
    }
    eyeColsL.sort((a, b) => a - b);
    eyeColsR.sort((a, b) => a - b);
    assert.ok(eyeCountL >= 4 && eyeCountL === eyeCountR, `${entry.id} asymmetric LOD1 eye voxels L=${eyeCountL} R=${eyeCountR}`);
    assert.deepEqual(eyeColsL, eyeColsR, `${entry.id} LOD1 eye color distribution L/R mismatch`);

    if (entry.id === 'crt_amb_mistfen_jade_lantern_frog') {
      const em0 = ab.buffers.filter((b) => b.materialKey === 'emissive_rune').reduce((s, b) => s + b.vertexCount, 0);
      let em1 = 0;
      for (const joint of Object.values(h1.joints)) {
        for (const b of joint.buffers) if (b.materialKey === 'emissive_rune') em1 += b.vertexCount;
      }
      assert.ok(em0 >= 80 && em1 >= 24, `frog emissive_rune vocal sac survival too low (lod0=${em0}, lod1=${em1})`);
    }

    if (entry.id === 'crt_amb_alpine_frost_snowhare') {
      let nose1 = 0;
      for (const b of h1.joints.head.buffers) {
        if (b.materialKey === 'skin_living') nose1 += b.vertexCount;
      }
      assert.ok(nose1 >= 8, `snowhare LOD1 rosy nose skin_living survival too low (${nose1})`);
    }

    const exprRes = validateExpressionSpec(entry.expressionSpec);
    assert.equal(exprRes.ok, true, `${entry.id} invalid expressionSpec: ${JSON.stringify(exprRes)}`);

    for (const sock of entry.eyeSockets) {
      const f = sock.facing;
      const absSum = Math.abs(f[0]) + Math.abs(f[1]) + Math.abs(f[2]);
      assert.equal(absSum, 1, `${entry.id} eyeSocket ${sock.side} facing must be strictly cardinal: ${JSON.stringify(f)}`);
    }

    for (const action of entry.availableActions) {
      for (const t of [0.15, 0.45, 0.85]) {
        assert.equal(h0.animate(t, action, { actionElapsed: t, attackElapsed: t }), true);
        for (const [bName, joint] of Object.entries(h0.joints)) {
          for (const k of ['x', 'y', 'z']) {
            assert.ok(Number.isFinite(joint.rotation[k]), `${entry.id}.${bName}.${action} rot.${k} non-finite`);
            assert.ok(Number.isFinite(joint.position[k]), `${entry.id}.${bName}.${action} pos.${k} non-finite`);
          }
        }
      }
    }

    const alt = VARIANT_MATRICES[entry.id][1];
    const hAlt = entry.buildVisual({ lodLevel: 0, look: alt.look });
    assert.equal(hAlt.bounds.min.y, 0, `${entry.id} alt variant minY must be 0`);
    assert.equal(hAlt.rawPruned, 0, `${entry.id} alt variant rawPruned must be 0`);
    assert.ok(hAlt.stats.drawCalls <= 14, `${entry.id} alt variant drawCalls > 14`);
    hAlt.dispose?.();

    h0.dispose?.();
    h1.dispose?.();
  }
});

test('static hygiene: zero three imports, zero fallback token, zero static fluids, zero legacy overrides, zero middots or emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'ambientCrittersRigKit.js',
    'crt_amb_alpine_frost_snowhare.js',
    'crt_amb_canyon_crested_roadrunner.js',
    'crt_amb_meadow_golden_pheasant.js',
    'crt_amb_mistfen_jade_lantern_frog.js',
    'index.js',
  ]);

  const fluidWater = `'${'water'}'`;
  const fluidOil = `'${'oil'}'`;
  const fluidMagma = `'${'magma'}'`;
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `${file} must not import three`);
    assert.equal(FORBIDDEN_LEGACY_RE.test(src), false, `${file} contains disallowed legacy symbol`);
    assert.equal(src.includes(FORBIDDEN_MAT), false, `${file} must not reference fallback material`);
    assert.equal(src.includes(fluidWater), false, `${file} must not reference static fluid water`);
    assert.equal(src.includes(fluidOil), false, `${file} must not reference static fluid oil`);
    assert.equal(src.includes(fluidMagma), false, `${file} must not reference static fluid magma`);
    assert.equal(src.includes(SPACED_MIDDOT), false, `${file} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${file} must not contain Unicode emoji`);
  }

  const kitSrc = fs.readFileSync(path.join(PACK_DIR, 'ambientCrittersRigKit.js'), 'utf8');
  assert.equal(kitSrc.includes('new VoxelCraftGrid('), true, 'ambientCrittersRigKit must instantiate VoxelCraftGrid directly');
  assert.equal(kitSrc.includes('materialKeys:'), true, 'ambientCrittersRigKit must pass explicit materialKeys');

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/ambient-songbirds-and-biome-critters-pack.test.js'), 'utf8');
  assert.equal(selfSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
  assert.equal(FORBIDDEN_LEGACY_RE.test(selfSrc), false, 'test file must not contain disallowed legacy symbol');
});
