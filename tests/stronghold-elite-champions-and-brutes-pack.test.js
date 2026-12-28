/**
 * @file tests/stronghold-elite-champions-and-brutes-pack.test.js
 * Contract, geometry, 6-connected topology, grounding, declared & LOD0-to-LOD1
 * bounds drift (<= 2%), canonical material table conformance, drawCalls (<= 14),
 * budget, ATTACK_STYLES, idle='guard', animation, variants, symmetric LOD1
 * emissive eye/visor survival, and static hygiene tests for
 * `pack_stronghold_elite_champions_and_brutes`.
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
  STRONGHOLD_ELITE_LINKS,
  STRONGHOLD_FACTION_POLITY_IDS,
  VARIANT_MATRICES,
  validatePack,
} from '../src/content/packs/fauna/stronghold_elite_champions_and_brutes/index.js';
import { countSixConnectedComponents } from '../src/content/packs/fauna/stronghold_elite_champions_and_brutes/eliteRigKit.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import { CONTRACT_VERSION, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ATTACK_STYLES } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/stronghold_elite_champions_and_brutes');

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
  'crt_elite_orc_ironclad_siegebreaker',
  'crt_elite_goblin_clockwork_bombardier',
  'crt_elite_cinder_obsidian_juggernaut',
  'crt_elite_sunken_bell_plague_executioner',
]);

const EXPECTED_VS = Object.freeze({
  crt_elite_orc_ironclad_siegebreaker: 0.032,
  crt_elite_goblin_clockwork_bombardier: 0.024,
  crt_elite_cinder_obsidian_juggernaut: 0.033,
  crt_elite_sunken_bell_plague_executioner: 0.031,
});

const EXPECTED_BIOME = Object.freeze({
  crt_elite_orc_ironclad_siegebreaker: 'terracotta_canyon',
  crt_elite_goblin_clockwork_bombardier: 'wildflower_meadow',
  crt_elite_cinder_obsidian_juggernaut: 'cinder_charred_thicket',
  crt_elite_sunken_bell_plague_executioner: 'mistfen_willow_mire',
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
  const key = (x, y, z) => `${x},${y},${z}`;
  const cb = (grid, boneName, offset, step = 1) => {
    assert.equal(grid.materialKeys.includes(FORBIDDEN_MAT), false, `${entry.id}.${boneName} includes forbidden fallback key`);
    for (const mk of grid.materialKeys) {
      assert.ok(CANONICAL_MAT_KEYS.has(mk), `${entry.id}.${boneName} grid has non-canonical material "${mk}"`);
    }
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
    floatingCount: Math.max(0, components.length - 1),
    components,
  };
}

function measureEyeGlowSymmetry(headJoint, vs) {
  const buf = headJoint?.buffers?.find((b) => b.materialKey === 'emissive_rune');
  if (!buf) return null;
  let countL = 0;
  let countR = 0;
  let minL = Infinity;
  let maxL = -Infinity;
  let minR = Infinity;
  let maxR = -Infinity;
  const splitX = vs;
  for (let i = 0; i < buf.positions.length; i += 3) {
    const x = buf.positions[i];
    if (x < splitX) {
      countL += 1;
      if (x < minL) minL = x;
      if (x > maxL) maxL = x;
    } else {
      countR += 1;
      if (x < minR) minR = x;
      if (x > maxR) maxR = x;
    }
  }
  return {
    verts: buf.vertexCount,
    countL,
    countR,
    distL: splitX - maxL,
    distR: minR - splitX,
    widthL: maxL - minL,
    widthR: maxR - minR,
  };
}

test('pack metadata passes validateAssetPackDescriptor and exports STRONGHOLD_ELITE_LINKS', async () => {
  assert.equal(PACK_ID, 'pack_stronghold_elite_champions_and_brutes');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(STRONGHOLD_FACTION_POLITY_IDS.length, 4);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(VARIANT_MATRICES).sort(), [...EXPECTED_IDS].sort());
  assert.deepEqual(
    Object.keys(STRONGHOLD_ELITE_LINKS).sort(),
    Object.values(EXPECTED_BIOME).sort(),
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

  const scope = new ResourceScope('stronghold_elites_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 stronghold elites pass grounding, rawPruned=0, <=2% drift, drawCalls<=14, budget, materials, LOD1 eye symmetry & motion', () => {
  for (const entry of ENTRIES) {
    const vs = entry.creatureMeta.voxelSizeMeters;
    assert.equal(vs, EXPECTED_VS[entry.id], `${entry.id} voxelSizeMeters mismatch`);
    assert.equal(entry.biomeId, EXPECTED_BIOME[entry.id], `${entry.id} biomeId mismatch`);
    assert.equal(entry.tier, 3, `${entry.id} tier must be 3`);
    assert.equal(entry.motionProfile.idle, 'guard', `${entry.id} idle must be guard`);
    assert.equal(Object.hasOwn(ATTACK_STYLES, entry.motionProfile.attackStyle), true, `${entry.id} invalid attackStyle`);
    assert.equal(entry.budget.maxPrimitives, 120);
    assert.equal(entry.budget.maxVertices, 6000);
    assert.equal(entry.budget.maxDrawCalls, 3);
    assert.ok(entry.budget.declaredDrawCalls <= 3, `${entry.id} declaredDrawCalls > 3`);
    assert.ok(entry.budget.declaredVertices <= 6000, `${entry.id} declaredVertices > 6000`);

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
      const live0Span = h0.bounds.max[axis] - h0.bounds.min[axis];
      const live1Span = h1.bounds.max[axis] - h1.bounds.min[axis];
      const declDriftPct = Math.abs((live0Span - declSpan) / live0Span) * 100;
      const lodDriftPct = Math.abs((live1Span - live0Span) / live0Span) * 100;
      assert.ok(
        declDriftPct <= 2.0,
        `${entry.id} ${axis}-axis declared drift ${declDriftPct.toFixed(2)}% > 2%`,
      );
      assert.ok(
        lodDriftPct <= 2.0,
        `${entry.id} ${axis}-axis LOD0->LOD1 drift ${lodDriftPct.toFixed(2)}% > 2% (l0=${live0Span.toFixed(4)}, l1=${live1Span.toFixed(4)})`,
      );
    }

    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 14, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls} > 14`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 14, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} > 14`);
    assert.equal(h0.stats.drawCalls, entry.creatureMeta.liveRigDrawCalls, `${entry.id} liveRigDrawCalls mismatch`);
    assert.ok(h0.stats.vertexCount > 15000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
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
    assert.ok(matKeys.size >= 4, `${entry.id} must use >= 4 canonical materials (got ${[...matKeys].join(', ')})`);
    assert.ok(matKeys.has('emissive_rune'), `${entry.id} must emit emissive_rune`);

    const sym0 = measureEyeGlowSymmetry(h0.joints.head, vs);
    const sym1 = measureEyeGlowSymmetry(h1.joints.head, vs);
    assert.ok(sym0 && sym0.verts >= 64 && sym0.countL === sym0.countR, `${entry.id} LOD0 eye asymmetry: ${JSON.stringify(sym0)}`);
    assert.ok(sym1 && sym1.verts >= 8 && sym1.countL === sym1.countR, `${entry.id} LOD1 eye survival/asymmetry: ${JSON.stringify(sym1)}`);
    assert.ok(Math.abs(sym1.distL - sym1.distR) <= 1e-4, `${entry.id} LOD1 eye gap asymmetry: ${JSON.stringify(sym1)}`);
    assert.ok(Math.abs(sym1.widthL - sym1.widthR) <= 1e-4, `${entry.id} LOD1 eye width asymmetry: ${JSON.stringify(sym1)}`);

    // Check iconic secondary emissive details survive LOD0 & LOD1
    if (entry.id !== 'crt_elite_orc_ironclad_siegebreaker') {
      const tEm0 = h0.joints.torso.buffers.find((b) => b.materialKey === 'emissive_rune')?.vertexCount ?? 0;
      const tEm1 = h1.joints.torso.buffers.find((b) => b.materialKey === 'emissive_rune')?.vertexCount ?? 0;
      assert.ok(tEm0 >= 40 && tEm1 >= 12, `${entry.id} torso emissive_rune too low (lod0=${tEm0}, lod1=${tEm1})`);
    }
    if (entry.id === 'crt_elite_cinder_obsidian_juggernaut') {
      const wEm0 = h0.joints.arm_R.buffers.find((b) => b.materialKey === 'emissive_rune')?.vertexCount ?? 0;
      const wEm1 = h1.joints.arm_R.buffers.find((b) => b.materialKey === 'emissive_rune')?.vertexCount ?? 0;
      assert.ok(wEm0 >= 24 && wEm1 >= 8, `${entry.id} weapon emissive_rune too low (lod0=${wEm0}, lod1=${wEm1})`);
    }

    const exprRes = validateExpressionSpec(entry.expressionSpec);
    assert.equal(exprRes.ok, true, `${entry.id} invalid expressionSpec: ${JSON.stringify(exprRes)}`);

    for (const action of [...entry.availableActions, 'guard']) {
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
    'crt_elite_cinder_obsidian_juggernaut.js',
    'crt_elite_goblin_clockwork_bombardier.js',
    'crt_elite_orc_ironclad_siegebreaker.js',
    'crt_elite_sunken_bell_plague_executioner.js',
    'eliteRigKit.js',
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

  const kitSrc = fs.readFileSync(path.join(PACK_DIR, 'eliteRigKit.js'), 'utf8');
  assert.equal(kitSrc.includes('new VoxelCraftGrid('), true, 'eliteRigKit must instantiate VoxelCraftGrid directly');
  assert.equal(kitSrc.includes('materialKeys:'), true, 'eliteRigKit must pass explicit materialKeys');

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/stronghold-elite-champions-and-brutes-pack.test.js'), 'utf8');
  assert.equal(selfSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
  assert.equal(FORBIDDEN_LEGACY_RE.test(selfSrc), false, 'test file must not contain disallowed legacy symbol');
});
