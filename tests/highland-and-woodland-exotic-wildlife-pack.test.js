/**
 * @file tests/highland-and-woodland-exotic-wildlife-pack.test.js
 * Contract, geometry, 6-connected topology, grounding, bounds drift (<= 2%),
 * material table conformance, drawCalls (<= 14), animation, variant, symmetric
 * LOD0/LOD1 eye_cornea survival, EXOTIC_WILDLIFE_LINKS validation, and strict
 * static hygiene tests for `pack_highland_and_woodland_exotic_wildlife`.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import pack, {
  ENTRIES,
  EXOTIC_WILDLIFE_LINKS,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  VARIANT_MATRICES,
  entries,
  validatePack,
} from '../src/content/packs/fauna/highland_and_woodland_exotic_wildlife/index.js';
import { countSixConnectedComponents } from '../src/content/packs/fauna/highland_and_woodland_exotic_wildlife/exoticWildlifeRigKit.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import {
  CONTRACT_VERSION,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateTextHygiene,
} from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ATTACK_STYLES } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/highland_and_woodland_exotic_wildlife');

const SEMANTIC_TABLE = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'docs/architecture_research/semantic_material_table.json'), 'utf8'),
);
const CANONICAL_MAT_KEYS = new Set(SEMANTIC_TABLE.materials.map((m) => m.key));
const FORBIDDEN_MAT = ['matte', 'voxel'].join('_');
const STATIC_FLUID_KEYS = new Set(['wat' + 'er', 'o' + 'il', 'mag' + 'ma']);
CANONICAL_MAT_KEYS.delete('unknown_solid');
CANONICAL_MAT_KEYS.delete(FORBIDDEN_MAT);
for (const fluid of STATIC_FLUID_KEYS) CANONICAL_MAT_KEYS.delete(fluid);

const EXPECTED_IDS = Object.freeze([
  'crt_wld_alpine_golden_lammergeier',
  'crt_wld_meadow_spotted_fallow_buck',
  'crt_wld_canyon_armored_armadillo_roller',
  'crt_wld_mire_crested_heron_stalker',
]);

const EXPECTED_LINKS = Object.freeze({
  crt_wld_alpine_golden_lammergeier: Object.freeze({
    subBiome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    belt: 'alpine_highland',
    rarityTier: 2,
    trophicRole: 'scavenger',
    activityCycle: 'diurnal',
    archetype: 'avian_winged',
  }),
  crt_wld_meadow_spotted_fallow_buck: Object.freeze({
    subBiome: 'wildflower_meadow',
    polity: 'kingdom_morningstar',
    belt: 'temperate_heartland',
    rarityTier: 1,
    trophicRole: 'herbivore',
    activityCycle: 'crepuscular',
    archetype: 'quadruped',
  }),
  crt_wld_canyon_armored_armadillo_roller: Object.freeze({
    subBiome: 'terracotta_canyon',
    polity: 'commonwealth_copperanvil',
    belt: 'arid_canyon',
    rarityTier: 2,
    trophicRole: 'insectivore',
    activityCycle: 'nocturnal',
    archetype: 'quadruped',
  }),
  crt_wld_mire_crested_heron_stalker: Object.freeze({
    subBiome: 'mistfen_willow_mire',
    polity: 'rivervale_confederacy',
    belt: 'mistfen_wetland',
    rarityTier: 2,
    trophicRole: 'wader',
    activityCycle: 'diurnal',
    archetype: 'avian_winged',
  }),
});

const EXPECTED_VS = Object.freeze({
  crt_wld_alpine_golden_lammergeier: 0.02,
  crt_wld_meadow_spotted_fallow_buck: 0.025,
  crt_wld_canyon_armored_armadillo_roller: 0.021,
  crt_wld_mire_crested_heron_stalker: 0.022,
});

const EXPECTED_MATERIALS = Object.freeze({
  crt_wld_alpine_golden_lammergeier: ['feather', 'fur', 'glaze', 'ashlar', 'eyelid_skin', 'eye_cornea'],
  crt_wld_meadow_spotted_fallow_buck: ['fur', 'ashlar', 'eyelid_skin', 'eye_cornea'],
  crt_wld_canyon_armored_armadillo_roller: ['scale', 'brass', 'fur', 'ashlar', 'eye_cornea'],
  crt_wld_mire_crested_heron_stalker: ['feather', 'glaze', 'ashlar', 'eye_cornea'],
});

const VALID_TROPHIC_ROLES = new Set(['scavenger', 'herbivore', 'insectivore', 'wader']);
const VALID_MOTION_ARCHETYPES = new Set([
  'biped',
  'quadruped',
  'avian_winged',
  'serpentine',
  'crustacean_arachnid',
  'aquatic',
  'floating_ethereal',
  'colossal_boss',
]);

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

function measureGlobalConnectivity(entry, lodLevel = 0, look = undefined) {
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

  const ctx = lodLevel === 0
    ? { lodLevel: 0, ...(look ? { look } : {}), inspectGrid: (g, b, o) => cb(g, b, o, 1) }
    : { lodLevel: 1, ...(look ? { look } : {}), inspectMeshGrid: (g, b, o, s) => cb(g, b, o, s || 2) };
  const handle = entry.buildVisual(ctx);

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

function measureEyeGridSymmetry(grid) {
  assert.ok(grid, 'Missing head grid for eye_cornea symmetry check');
  const eyeMatId = grid.materialKeys.indexOf('eye_cornea') + 1;
  assert.ok(eyeMatId > 0, 'Missing eye_cornea material key in head grid');
  const midX = grid.dimX / 2;
  let left = 0;
  let right = 0;
  const colsL = [];
  const colsR = [];
  for (let y = 0; y < grid.dimY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        const v = grid.get(x, y, z);
        if (v && (v >>> 24) === eyeMatId) {
          const rgb = v & 0x00ffffff;
          if (x < midX) {
            left += 1;
            colsL.push(rgb);
          } else {
            right += 1;
            colsR.push(rgb);
          }
        }
      }
    }
  }
  colsL.sort((a, b) => a - b);
  colsR.sort((a, b) => a - b);
  return { left, right, colsL, colsR };
}

test('pack metadata passes validateAssetPackDescriptor and exports EXOTIC_WILDLIFE_LINKS', async () => {
  assert.equal(PACK_ID, 'pack_highland_and_woodland_exotic_wildlife');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(ENTRIES, entries);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(EXOTIC_WILDLIFE_LINKS).sort(), [...EXPECTED_IDS].sort());

  for (const id of EXPECTED_IDS) {
    const link = EXOTIC_WILDLIFE_LINKS[id];
    const exp = EXPECTED_LINKS[id];
    assert.ok(link, `Missing EXOTIC_WILDLIFE_LINKS entry for ${id}`);
    assert.equal(link.assetId, id);
    assert.equal(link.subBiome, exp.subBiome);
    assert.equal(link.polity, exp.polity);
    assert.equal(link.belt, exp.belt);
    assert.equal(link.rarityTier, exp.rarityTier);
    assert.equal(link.trophicRole, exp.trophicRole);
    assert.ok(VALID_TROPHIC_ROLES.has(link.trophicRole));
    assert.equal(link.activityCycle, exp.activityCycle);
    assert.ok(typeof link.belt === 'string' && link.belt.length > 0);
    assert.equal(validateTextHygiene(link).ok, true);
    assert.ok(Array.isArray(VARIANT_MATRICES[id]) && VARIANT_MATRICES[id].length >= 2, `Missing variants for ${id}`);
  }

  const val = validateAssetPackDescriptor(pack);
  assert.equal(val.ok, true, `validateAssetPackDescriptor failed: ${JSON.stringify(val.errors, null, 2)}`);
  assert.equal(validatePack().ok, true);

  for (const entry of ENTRIES) {
    const exp = EXPECTED_LINKS[entry.id];
    assert.equal(validateAssetDiscoveryMeta(entry.discoveryMeta).ok, true);
    assert.ok(
      Number.isInteger(entry.discoveryMeta.rarityTier)
        && entry.discoveryMeta.rarityTier >= 1
        && entry.discoveryMeta.rarityTier <= 3,
      `${entry.id} rarityTier must be integer in [1, 3]`,
    );
    assert.equal(entry.discoveryMeta.rarityTier, exp.rarityTier);
    assert.equal(entry.motionProfile.idle, 'guard');
    assert.equal(entry.motionProfile.archetype, exp.archetype);
    assert.ok(VALID_MOTION_ARCHETYPES.has(entry.motionProfile.archetype));
    assert.ok(Object.hasOwn(ATTACK_STYLES, entry.motionProfile.attackStyle), `${entry.id} invalid attackStyle`);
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

  const scope = new ResourceScope('exotic_wildlife_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 wildlife species pass grounding, rawPruned=0, <=2% drift, drawCalls<=14, budget, materials, symmetric LOD0/LOD1 eye_cornea, motion & alt', () => {
  for (const entry of ENTRIES) {
    assert.equal(entry.creatureMeta.voxelSizeMeters, EXPECTED_VS[entry.id], `${entry.id} voxelSizeMeters mismatch`);
    assert.equal(entry.budget.maxPrimitives, 120);
    assert.equal(entry.budget.maxVertices, 6000);
    assert.equal(entry.budget.maxDrawCalls, 3);
    assert.ok(entry.budget.declaredDrawCalls <= 3, `${entry.id} declaredDrawCalls=${entry.budget.declaredDrawCalls} > 3`);
    assert.ok(entry.budget.declaredVertices <= 6000, `${entry.id} declaredVertices=${entry.budget.declaredVertices} > 6000`);
    assert.equal(entry.eyeSockets.length, 2, `${entry.id} must declare 2 eyeSockets`);

    const c0 = measureGlobalConnectivity(entry, 0);
    const c1 = measureGlobalConnectivity(entry, 1);
    const alt = VARIANT_MATRICES[entry.id][1];
    const cAlt = measureGlobalConnectivity(entry, 0, alt.look);
    const h0 = c0.handle;
    const h1 = c1.handle;
    const hAlt = cAlt.handle;

    assert.deepEqual(c0.perBone, [], `${entry.id} LOD0 split bones: ${c0.perBone.join(', ')}`);
    assert.deepEqual(c1.perBone, [], `${entry.id} LOD1 split bones: ${c1.perBone.join(', ')}`);
    assert.deepEqual(cAlt.perBone, [], `${entry.id} ALT split bones: ${cAlt.perBone.join(', ')}`);
    assert.equal(c0.floatingCount, 0, `${entry.id} LOD0 global floating: ${JSON.stringify(c0.components)}`);
    assert.equal(c1.floatingCount, 0, `${entry.id} LOD1 global floating: ${JSON.stringify(c1.components)}`);
    assert.equal(cAlt.floatingCount, 0, `${entry.id} ALT global floating: ${JSON.stringify(cAlt.components)}`);
    assert.equal(h0.rawPruned, 0, `${entry.id} LOD0 rawPruned must be 0`);
    assert.equal(h1.rawPruned, 0, `${entry.id} LOD1 rawPruned must be 0`);
    assert.equal(hAlt.rawPruned, 0, `${entry.id} ALT rawPruned must be 0`);

    assert.equal(h0.bounds.min.y, 0, `${entry.id} LOD0 minY=${h0.bounds.min.y} must be 0`);
    assert.equal(h1.bounds.min.y, 0, `${entry.id} LOD1 minY=${h1.bounds.min.y} must be 0`);
    assert.equal(hAlt.bounds.min.y, 0, `${entry.id} ALT minY=${hAlt.bounds.min.y} must be 0`);

    for (const axis of ['x', 'y', 'z']) {
      const declSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const liveSpan = h0.bounds.max[axis] - h0.bounds.min[axis];
      const driftPct = Math.abs((liveSpan - declSpan) / liveSpan) * 100;
      assert.ok(
        driftPct <= 2.0,
        `${entry.id} ${axis}-axis drift ${driftPct.toFixed(2)}% > 2% (decl=${declSpan.toFixed(4)}, live=${liveSpan.toFixed(4)})`,
      );
    }

    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 14, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls} > 14`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 14, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} > 14`);
    assert.ok(hAlt.stats.drawCalls > 0 && hAlt.stats.drawCalls <= 14, `${entry.id} ALT drawCalls=${hAlt.stats.drawCalls} > 14`);
    assert.equal(h0.stats.drawCalls, entry.creatureMeta.liveRigDrawCalls, `${entry.id} liveRigDrawCalls mismatch`);
    assert.ok(h0.stats.vertexCount > 10000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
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

    // Symmetric LOD0 & LOD1 eye_cornea voxel survival & color parity check
    const eyes0 = measureEyeGridSymmetry(c0.headDownGrid);
    assert.ok(eyes0.left >= 8 && eyes0.left === eyes0.right, `${entry.id} asymmetric LOD0 eye voxels L=${eyes0.left} R=${eyes0.right}`);
    assert.deepEqual(eyes0.colsL, eyes0.colsR, `${entry.id} LOD0 eye color distribution L/R mismatch`);

    const eyes1 = measureEyeGridSymmetry(c1.headDownGrid);
    assert.ok(eyes1.left >= 2 && eyes1.left === eyes1.right, `${entry.id} asymmetric LOD1 eye voxels L=${eyes1.left} R=${eyes1.right}`);
    assert.deepEqual(eyes1.colsL, eyes1.colsR, `${entry.id} LOD1 eye color distribution L/R mismatch`);

    const eyeVerts1 = Object.values(h1.joints)
      .flatMap((j) => j.buffers)
      .filter((b) => b.materialKey === 'eye_cornea')
      .reduce((s, b) => s + b.vertexCount, 0);
    assert.ok(eyeVerts1 >= 16, `${entry.id} LOD1 eye_cornea visible vertices too low (${eyeVerts1})`);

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

    hAlt.dispose?.();
    h0.dispose?.();
    h1.dispose?.();
  }
});

test('static hygiene: zero three imports, zero fallback token, zero static fluids, zero legacy overrides, zero middots or emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'crt_wld_alpine_golden_lammergeier.js',
    'crt_wld_canyon_armored_armadillo_roller.js',
    'crt_wld_meadow_spotted_fallow_buck.js',
    'crt_wld_mire_crested_heron_stalker.js',
    'exoticWildlifeRigKit.js',
    'index.js',
  ]);

  const fluidTokens = [`'${'wat' + 'er'}'`, `'${'o' + 'il'}'`, `'${'mag' + 'ma'}'`];
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `${file} must not import three`);
    assert.equal(FORBIDDEN_LEGACY_RE.test(src), false, `${file} contains disallowed legacy symbol`);
    assert.equal(src.includes(FORBIDDEN_MAT), false, `${file} must not reference fallback material`);
    for (const ft of fluidTokens) {
      assert.equal(src.includes(ft), false, `${file} must not reference static fluid token`);
    }
    assert.equal(src.includes(SPACED_MIDDOT), false, `${file} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${file} must not contain Unicode emoji`);
  }

  const kitSrc = fs.readFileSync(path.join(PACK_DIR, 'exoticWildlifeRigKit.js'), 'utf8');
  assert.equal(kitSrc.includes('new VoxelCraftGrid('), true, 'exoticWildlifeRigKit must instantiate VoxelCraftGrid directly');
  assert.equal(kitSrc.includes('materialKeys:'), true, 'exoticWildlifeRigKit must pass explicit materialKeys');

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/highland-and-woodland-exotic-wildlife-pack.test.js'), 'utf8');
  assert.equal(selfSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
  assert.equal(FORBIDDEN_LEGACY_RE.test(selfSrc), false, 'test file must not contain disallowed legacy symbol');
  assert.equal(selfSrc.includes(FORBIDDEN_MAT), false, 'test file must not contain forbidden material literal');
});
