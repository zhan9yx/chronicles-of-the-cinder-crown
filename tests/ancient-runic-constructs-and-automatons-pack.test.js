/**
 * @file tests/ancient-runic-constructs-and-automatons-pack.test.js
 * Contract, geometry, 6-connected topology, grounding, declared & LOD0-to-LOD1
 * bounds drift (<= 2%), canonical material table conformance, drawCalls (<= 14),
 * budget, discoveryMeta.rarityTier (0..4), ATTACK_STYLES, idle='guard',
 * animation, variants, symmetric LOD1 emissive eye/oculus survival, and static
 * hygiene tests for `pack_ancient_runic_constructs_and_automatons`.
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
  RUIN_CONSTRUCT_LINKS,
  VARIANT_MATRICES,
  validatePack,
} from '../src/content/packs/fauna/ancient_runic_constructs_and_automatons/index.js';
import { countSixConnectedComponents } from '../src/content/packs/fauna/ancient_runic_constructs_and_automatons/automatonRigKit.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import { CONTRACT_VERSION, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ATTACK_STYLES } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/ancient_runic_constructs_and_automatons');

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
  'crt_auto_skyruin_starlight_sentinel',
  'crt_auto_sunspire_bronze_walker_turret',
  'crt_auto_copperanvil_clockwork_forge_golem',
  'crt_auto_silverwoods_mossstone_warden',
]);

const EXPECTED_VS = Object.freeze({
  crt_auto_skyruin_starlight_sentinel: 0.032,
  crt_auto_sunspire_bronze_walker_turret: 0.033,
  crt_auto_copperanvil_clockwork_forge_golem: 0.033,
  crt_auto_silverwoods_mossstone_warden: 0.034,
});

const EXPECTED_BIOME = Object.freeze({
  crt_auto_skyruin_starlight_sentinel: 'wildflower_meadow',
  crt_auto_sunspire_bronze_walker_turret: 'amber_canyon_badlands',
  crt_auto_copperanvil_clockwork_forge_golem: 'terracotta_canyon',
  crt_auto_silverwoods_mossstone_warden: 'whispering_forest',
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

function measureEyeGlowSymmetry(headJoint, vs, minZ = -Infinity) {
  const buf = headJoint?.buffers?.find((b) => b.materialKey === 'eye_luminous' || b.materialKey === 'emissive_rune');
  if (!buf) return null;
  let countL = 0;
  let countR = 0;
  let minL = Infinity;
  let maxL = -Infinity;
  let minR = Infinity;
  let maxR = -Infinity;
  const splitX = vs;
  for (let i = 0; i < buf.positions.length; i += 3) {
    const z = buf.positions[i + 2];
    if (z < minZ) continue;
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
    verts: countL + countR,
    countL,
    countR,
    distL: splitX - maxL,
    distR: minR - splitX,
    widthL: maxL - minL,
    widthR: maxR - minR,
  };
}

test('pack metadata passes validateAssetPackDescriptor and exports RUIN_CONSTRUCT_LINKS', async () => {
  assert.equal(PACK_ID, 'pack_ancient_runic_constructs_and_automatons');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(VARIANT_MATRICES).sort(), [...EXPECTED_IDS].sort());
  assert.deepEqual(
    Object.keys(RUIN_CONSTRUCT_LINKS).sort(),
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

  const scope = new ResourceScope('ancient_automatons_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 ancient constructs pass grounding, rawPruned=0, <=2% drift, drawCalls<=14, budget, materials, LOD1 eye/oculus symmetry & motion', () => {
  for (const entry of ENTRIES) {
    const vs = entry.creatureMeta.voxelSizeMeters;
    assert.equal(vs, EXPECTED_VS[entry.id], `${entry.id} voxelSizeMeters mismatch`);
    assert.equal(entry.biomeId, EXPECTED_BIOME[entry.id], `${entry.id} biomeId mismatch`);
    assert.ok(Number.isInteger(entry.discoveryMeta.rarityTier) && entry.discoveryMeta.rarityTier >= 0 && entry.discoveryMeta.rarityTier <= 4);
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
        `${entry.id} ${axis}-axis declared drift ${declDriftPct.toFixed(2)}% > 2% (decl=${declSpan.toFixed(4)}, live0=${live0Span.toFixed(4)})`,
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
    if (entry.id === 'crt_auto_copperanvil_clockwork_forge_golem') {
      assert.ok(matKeys.has('eye_luminous'), `${entry.id} must emit Style-B blinking eye_luminous (ID 33)`);
      assert.ok(
        h0.joints.head.buffers.some((b) => b.materialKey === 'eye_luminous'),
        `${entry.id} head optics must use eye_luminous`,
      );
    }

    if (entry.id === 'crt_auto_sunspire_bronze_walker_turret') {
      const sym0 = measureEyeGlowSymmetry(h0.joints.head, vs);
      const sym1 = measureEyeGlowSymmetry(h1.joints.head, vs);
      assert.ok(sym0 && sym0.verts >= 200, `${entry.id} LOD0 dome emissive too low: ${JSON.stringify(sym0)}`);
      assert.ok(sym1 && sym1.verts >= 64, `${entry.id} LOD1 dome emissive too low: ${JSON.stringify(sym1)}`);
      assert.ok(Math.abs(sym1.distL - sym1.distR) <= 1e-4, `${entry.id} LOD1 dome emissive gap asymmetry: ${JSON.stringify(sym1)}`);
      assert.ok(Math.abs(sym1.widthL - sym1.widthR) <= 1e-4, `${entry.id} LOD1 dome emissive width asymmetry: ${JSON.stringify(sym1)}`);
      const oc0 = measureEyeGlowSymmetry(h0.joints.head, vs, 14 * vs);
      const oc1 = measureEyeGlowSymmetry(h1.joints.head, vs, 14 * vs);
      assert.ok(oc0 && oc0.verts >= 32 && oc0.countL === oc0.countR, `${entry.id} LOD0 central oculus asymmetry: ${JSON.stringify(oc0)}`);
      assert.ok(oc1 && oc1.verts >= 16 && oc1.countL === oc1.countR, `${entry.id} LOD1 central oculus asymmetry: ${JSON.stringify(oc1)}`);
    } else {
      const sym0 = measureEyeGlowSymmetry(h0.joints.head, vs);
      const sym1 = measureEyeGlowSymmetry(h1.joints.head, vs);
      assert.ok(sym0 && sym0.verts >= 64 && sym0.countL === sym0.countR, `${entry.id} LOD0 eye asymmetry: ${JSON.stringify(sym0)}`);
      assert.ok(sym1 && sym1.verts >= 8 && sym1.countL === sym1.countR, `${entry.id} LOD1 eye survival/asymmetry: ${JSON.stringify(sym1)}`);
      assert.ok(Math.abs(sym1.distL - sym1.distR) <= 1e-4, `${entry.id} LOD1 eye gap asymmetry: ${JSON.stringify(sym1)}`);
      assert.ok(Math.abs(sym1.widthL - sym1.widthR) <= 1e-4, `${entry.id} LOD1 eye width asymmetry: ${JSON.stringify(sym1)}`);
    }

    const tEm0 = h0.joints.torso.buffers.find((b) => b.materialKey === 'emissive_rune')?.vertexCount ?? 0;
    const tEm1 = h1.joints.torso.buffers.find((b) => b.materialKey === 'emissive_rune')?.vertexCount ?? 0;
    assert.ok(tEm0 >= 40 && tEm1 >= 12, `${entry.id} torso emissive_rune too low (lod0=${tEm0}, lod1=${tEm1})`);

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
    'automatonRigKit.js',
    'crt_auto_copperanvil_clockwork_forge_golem.js',
    'crt_auto_silverwoods_mossstone_warden.js',
    'crt_auto_skyruin_starlight_sentinel.js',
    'crt_auto_sunspire_bronze_walker_turret.js',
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

  const kitSrc = fs.readFileSync(path.join(PACK_DIR, 'automatonRigKit.js'), 'utf8');
  assert.equal(kitSrc.includes('new VoxelCraftGrid('), true, 'automatonRigKit must instantiate VoxelCraftGrid directly');
  assert.equal(kitSrc.includes('materialKeys:'), true, 'automatonRigKit must pass explicit materialKeys');

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/ancient-runic-constructs-and-automatons-pack.test.js'), 'utf8');
  assert.equal(selfSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
  assert.equal(FORBIDDEN_LEGACY_RE.test(selfSrc), false, 'test file must not contain disallowed legacy symbol');
});
