/**
 * @file tests/legendary-world-bosses-and-titans-pack.test.js
 * Contract, geometry, 6-connected topology, grounding, bounds drift (<= 2%),
 * material table conformance, drawCalls (<= 14), animation, variant, symmetric
 * LOD0/LOD1 eye survival, emissive_rune survival, and static hygiene tests for
 * `pack_legendary_world_bosses_and_titans`.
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
  VARIANT_MATRICES,
  WORLD_BOSS_BIOME_LINKS,
  entries,
  validatePack,
} from '../src/content/packs/fauna/legendary_world_bosses_and_titans/index.js';
import { countSixConnectedComponents } from '../src/content/packs/fauna/legendary_world_bosses_and_titans/worldBossRigKit.js';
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
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/legendary_world_bosses_and_titans');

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
  'crt_boss_cinder_ashphoenix_sovereign',
  'crt_boss_frostpeak_aurora_wyrm',
  'crt_boss_silverwoods_worldroot_titan',
  'crt_boss_sunspire_solarprism_sphinx',
]);

const EXPECTED_VS = Object.freeze({
  crt_boss_cinder_ashphoenix_sovereign: 0.036,
  crt_boss_frostpeak_aurora_wyrm: 0.036,
  crt_boss_silverwoods_worldroot_titan: 0.036,
  crt_boss_sunspire_solarprism_sphinx: 0.035,
});

const EXPECTED_BIOMES = Object.freeze({
  crt_boss_cinder_ashphoenix_sovereign: 'cinder_charred_thicket',
  crt_boss_frostpeak_aurora_wyrm: 'alpine_frost_ridge',
  crt_boss_silverwoods_worldroot_titan: 'whispering_forest',
  crt_boss_sunspire_solarprism_sphinx: 'amber_canyon_badlands',
});

const EXPECTED_RIGS = Object.freeze({
  crt_boss_cinder_ashphoenix_sovereign: ['winged_drake', 'avian_winged', 'raptor_talon_dive'],
  crt_boss_frostpeak_aurora_wyrm: ['winged_drake', 'avian_winged', 'raptor_talon_dive'],
  crt_boss_silverwoods_worldroot_titan: ['biped', 'biped', 'club_overhead'],
  crt_boss_sunspire_solarprism_sphinx: ['winged_drake', 'avian_winged', 'feline_pounce_rake'],
});

const EXPECTED_MATERIALS = Object.freeze({
  crt_boss_cinder_ashphoenix_sovereign: ['scale', 'feather', 'glaze', 'emissive_rune'],
  crt_boss_frostpeak_aurora_wyrm: ['scale', 'ice', 'snow', 'emissive_rune'],
  crt_boss_silverwoods_worldroot_titan: ['timber', 'stone', 'foliage', 'emissive_rune'],
  crt_boss_sunspire_solarprism_sphinx: ['ashlar', 'brass', 'glaze', 'feather', 'emissive_rune'],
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
  let headGrid = null;
  const key = (x, y, z) => `${x},${y},${z}`;
  const cb = (grid, boneName, offset, step = 1) => {
    assert.equal(grid.materialKeys.includes(FORBIDDEN_MAT), false, `${entry.id}.${boneName} includes forbidden fallback key`);
    for (const mk of grid.materialKeys) {
      assert.ok(CANONICAL_MAT_KEYS.has(mk), `${entry.id}.${boneName} grid has non-canonical material "${mk}"`);
    }
    if (boneName === 'head') headGrid = grid;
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
    headGrid,
    floatingCount: Math.max(0, components.length - 1),
    components,
  };
}

function assertSymmetricHeadEyes(headGrid, eyeMatKey, label, minPerSide) {
  assert.ok(headGrid, `${label} missing head grid`);
  const eyeMatId = headGrid.materialKeys.indexOf(eyeMatKey) + 1;
  assert.ok(eyeMatId > 0, `${label} missing ${eyeMatKey} key in head grid`);
  const midX = headGrid.dimX / 2;
  let eyeCountL = 0;
  let eyeCountR = 0;
  const eyeColsL = [];
  const eyeColsR = [];
  for (let y = 0; y < headGrid.dimY; y += 1) {
    for (let z = 0; z < headGrid.dimZ; z += 1) {
      for (let x = 0; x < headGrid.dimX; x += 1) {
        const v = headGrid.get(x, y, z);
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
  assert.ok(
    eyeCountL >= minPerSide && eyeCountL === eyeCountR,
    `${label} asymmetric eye/head-emissive voxels L=${eyeCountL} R=${eyeCountR}`,
  );
  assert.deepEqual(eyeColsL, eyeColsR, `${label} head emissive color distribution L/R mismatch`);
}

test('pack metadata passes validateAssetPackDescriptor and exports WORLD_BOSS_BIOME_LINKS', async () => {
  assert.equal(PACK_ID, 'pack_legendary_world_bosses_and_titans');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(ENTRIES, entries);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);

  for (const id of EXPECTED_IDS) {
    const biomeId = EXPECTED_BIOMES[id];
    const links = WORLD_BOSS_BIOME_LINKS[biomeId];
    assert.ok(Array.isArray(links) && links.some((l) => l.assetId === id), `Missing biome link for ${id} in ${biomeId}`);
    for (const link of links) {
      assert.ok(NINE_CANONICAL_POLITY_IDS.includes(link.polityId));
      assert.equal(validateTextHygiene(link).ok, true);
    }
    assert.ok(Array.isArray(VARIANT_MATRICES[id]) && VARIANT_MATRICES[id].length >= 2, `Missing variants for ${id}`);
  }

  const val = validateAssetPackDescriptor(pack);
  assert.equal(val.ok, true, `validateAssetPackDescriptor failed: ${JSON.stringify(val.errors, null, 2)}`);
  assert.equal(validatePack().ok, true);

  for (const entry of ENTRIES) {
    assert.equal(validateAssetDiscoveryMeta(entry.discoveryMeta).ok, true);
    assert.equal(entry.discoveryMeta.rarityTier, 4);
    assert.equal(validateTextHygiene(entry.name).ok, true);
    assert.equal(validateTextHygiene(entry.lore).ok, true);
    assert.equal(entry.biomeId, EXPECTED_BIOMES[entry.id]);
    assert.equal(entry.domain, 'fauna');
    assert.equal(entry.category, 'fauna');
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

  const scope = new ResourceScope('legendary_world_bosses_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 world-boss titans pass grounding, rawPruned=0, <=2% drift, drawCalls<=14, budget, materials, symmetric LOD0/LOD1 eyes & motion', () => {
  for (const entry of ENTRIES) {
    const [expRig, expArch, expAttack] = EXPECTED_RIGS[entry.id];
    assert.equal(entry.creatureMeta.voxelSizeMeters, EXPECTED_VS[entry.id], `${entry.id} voxelSizeMeters mismatch`);
    assert.equal(entry.creatureMeta.rigCategory, expRig);
    assert.equal(entry.motionProfile.archetype, expArch);
    assert.equal(entry.motionProfile.idle, 'guard');
    assert.equal(entry.motionProfile.attackStyle, expAttack);
    assert.ok(Object.hasOwn(ATTACK_STYLES, entry.motionProfile.attackStyle), `${entry.id} invalid attackStyle`);
    assert.equal(entry.budget.maxPrimitives, 120);
    assert.equal(entry.budget.maxVertices, 6000);
    assert.equal(entry.budget.maxDrawCalls, 3);
    assert.ok(entry.budget.declaredDrawCalls <= 3);
    assert.ok(entry.budget.declaredVertices <= 6000);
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
      const span0 = h0.bounds.max[axis] - h0.bounds.min[axis];
      const span1 = h1.bounds.max[axis] - h1.bounds.min[axis];
      const spanDecl = entry.bounds.max[axis] - entry.bounds.min[axis];
      const lodDriftPct = Math.abs((span1 - span0) / span0) * 100;
      const declDriftPct = Math.abs((spanDecl - span0) / span0) * 100;
      assert.ok(lodDriftPct <= 2.0, `${entry.id} ${axis} LOD0->LOD1 drift ${lodDriftPct.toFixed(2)}% > 2%`);
      assert.ok(declDriftPct <= 2.0, `${entry.id} ${axis} declared->LOD0 drift ${declDriftPct.toFixed(2)}% > 2%`);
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

    assertSymmetricHeadEyes(c0.headGrid, 'emissive_rune', `${entry.id} LOD0`, 32);
    assertSymmetricHeadEyes(c1.headGrid, 'emissive_rune', `${entry.id} LOD1`, 4);

    const em0 = ab.buffers.filter((b) => b.materialKey === 'emissive_rune').reduce((s, b) => s + b.vertexCount, 0);
    let em1 = 0;
    for (const joint of Object.values(h1.joints)) {
      for (const b of joint.buffers) if (b.materialKey === 'emissive_rune') em1 += b.vertexCount;
    }
    assert.ok(em0 >= 120 && em1 >= 40, `${entry.id} emissive_rune survival too low (lod0=${em0}, lod1=${em1})`);

    const exprRes = validateExpressionSpec(entry.expressionSpec);
    assert.equal(exprRes.ok, true, `${entry.id} invalid expressionSpec: ${JSON.stringify(exprRes)}`);

    for (const sock of entry.eyeSockets) {
      const f = sock.facing;
      const absSum = Math.abs(f[0]) + Math.abs(f[1]) + Math.abs(f[2]);
      assert.equal(absSum, 1, `${entry.id} eyeSocket ${sock.side} facing must be strictly cardinal`);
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
    'crt_boss_cinder_ashphoenix_sovereign.js',
    'crt_boss_frostpeak_aurora_wyrm.js',
    'crt_boss_silverwoods_worldroot_titan.js',
    'crt_boss_sunspire_solarprism_sphinx.js',
    'index.js',
    'worldBossRigKit.js',
  ]);

  const fluidWater = `'${'wat' + 'er'}'`;
  const fluidOil = `'${'o' + 'il'}'`;
  const fluidMagma = `'${'mag' + 'ma'}'`;
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `${file} must not import three`);
    assert.equal(FORBIDDEN_LEGACY_RE.test(src), false, `${file} contains disallowed legacy symbol`);
    assert.equal(src.includes(FORBIDDEN_MAT), false, `${file} must not reference fallback material`);
    assert.equal(src.includes(fluidWater), false, `${file} must not reference static fluid`);
    assert.equal(src.includes(fluidOil), false, `${file} must not reference static fluid`);
    assert.equal(src.includes(fluidMagma), false, `${file} must not reference static fluid`);
    assert.equal(src.includes(SPACED_MIDDOT), false, `${file} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${file} must not contain Unicode emoji`);
  }

  const kitSrc = fs.readFileSync(path.join(PACK_DIR, 'worldBossRigKit.js'), 'utf8');
  assert.equal(kitSrc.includes('new VoxelCraftGrid('), true, 'worldBossRigKit must instantiate VoxelCraftGrid directly');
  assert.equal(kitSrc.includes('materialKeys:'), true, 'worldBossRigKit must pass explicit materialKeys');

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/legendary-world-bosses-and-titans-pack.test.js'), 'utf8');
  assert.equal(selfSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
  assert.equal(FORBIDDEN_LEGACY_RE.test(selfSrc), false, 'test file must not contain disallowed legacy symbol');
});
