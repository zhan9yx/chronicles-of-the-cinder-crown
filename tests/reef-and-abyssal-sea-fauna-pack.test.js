/**
 * @file tests/reef-and-abyssal-sea-fauna-pack.test.js
 * Contract, geometry, 6-connected topology, grounding, post-driver pinning,
 * declared-to-live and LOD0-to-LOD1 bounds drift (<= 2%), material table
 * conformance, drawCalls (<= 14), animation, variant, symmetric L/R eye
 * survival at LOD0 & LOD1, and static hygiene tests for
 * `pack_reef_and_abyssal_sea_fauna`.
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
  REEF_AND_ABYSSAL_SEA_FAUNA_LINKS,
  VARIANT_MATRICES,
  validatePack,
} from '../src/content/packs/fauna/reef_and_abyssal_sea_fauna/index.js';
import { countSixConnectedComponents } from '../src/content/packs/fauna/reef_and_abyssal_sea_fauna/seaFaunaRigKit.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import { CONTRACT_VERSION, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/reef_and_abyssal_sea_fauna');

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
  'crt_sea_azure_mantaray_glider',
  'crt_sea_reef_plated_crocodilian',
  'crt_sea_abyssal_lantern_drake',
  'crt_sea_tidal_spiral_nautilus',
]);

const EXPECTED_VS = Object.freeze({
  crt_sea_azure_mantaray_glider: 0.030,
  crt_sea_reef_plated_crocodilian: 0.032,
  crt_sea_abyssal_lantern_drake: 0.032,
  crt_sea_tidal_spiral_nautilus: 0.028,
});

const EXPECTED_BIOME = Object.freeze({
  crt_sea_azure_mantaray_glider: 'coastal_saltmarsh_harbor',
  crt_sea_reef_plated_crocodilian: 'mistfen_willow_mire',
  crt_sea_abyssal_lantern_drake: 'deepwell_salt_karst_darkriver',
  crt_sea_tidal_spiral_nautilus: 'coastal_saltmarsh_harbor',
});

const EXPECTED_ATTACK_STYLES = Object.freeze({
  crt_sea_azure_mantaray_glider: 'raptor_talon_dive',
  crt_sea_reef_plated_crocodilian: 'tail_whip',
  crt_sea_abyssal_lantern_drake: 'canid_lunge_bite',
  crt_sea_tidal_spiral_nautilus: 'spider_fang_stab',
});

const EXPECTED_ARCHETYPES = Object.freeze({
  crt_sea_azure_mantaray_glider: 'avian_winged',
  crt_sea_reef_plated_crocodilian: 'quadruped',
  crt_sea_abyssal_lantern_drake: 'quadruped',
  crt_sea_tidal_spiral_nautilus: 'crustacean_arachnid',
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

function countEyeBandVerts(handle, eyeSockets, lodPad = 0.04) {
  const counts = { L: 0, R: 0 };
  for (const sock of eyeSockets || []) {
    const joint = handle.joints?.[sock.bone];
    if (!joint) continue;
    const buf = (joint.buffers || []).find((b) => b.materialKey === 'emissive_rune');
    if (!buf) continue;
    const [x0, y0, z0] = sock.bounds.min;
    const [x1, y1, z1] = sock.bounds.max;
    for (let i = 0; i < buf.positions.length; i += 3) {
      const px = buf.positions[i];
      const py = buf.positions[i + 1];
      const pz = buf.positions[i + 2];
      if (
        px >= x0 - lodPad && px <= x1 + lodPad
        && py >= y0 - lodPad && py <= y1 + lodPad
        && pz >= z0 - lodPad && pz <= z1 + lodPad
      ) {
        counts[sock.side] = (counts[sock.side] || 0) + 1;
      }
    }
  }
  return counts;
}

test('pack metadata passes validateAssetPackDescriptor and exports REEF_AND_ABYSSAL_SEA_FAUNA_LINKS', async () => {
  assert.equal(PACK_ID, 'pack_reef_and_abyssal_sea_fauna');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(
    Object.keys(REEF_AND_ABYSSAL_SEA_FAUNA_LINKS).sort(),
    ['coastal_saltmarsh_harbor', 'deepwell_salt_karst_darkriver', 'mistfen_willow_mire'],
  );
  assert.equal(REEF_AND_ABYSSAL_SEA_FAUNA_LINKS.coastal_saltmarsh_harbor.length, 2);
  assert.equal(REEF_AND_ABYSSAL_SEA_FAUNA_LINKS.mistfen_willow_mire.length, 1);
  assert.equal(REEF_AND_ABYSSAL_SEA_FAUNA_LINKS.deepwell_salt_karst_darkriver.length, 1);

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

  const scope = new ResourceScope('reef_sea_fauna_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 aquatic fauna pass grounding, rawPruned=0, <=2% drift, drawCalls<=14, budget, materials, symmetric eye survival & motion', () => {
  for (const entry of ENTRIES) {
    assert.equal(entry.creatureMeta.voxelSizeMeters, EXPECTED_VS[entry.id], `${entry.id} voxelSizeMeters mismatch`);
    assert.equal(entry.biomeId, EXPECTED_BIOME[entry.id], `${entry.id} biomeId mismatch`);
    assert.equal(entry.motionProfile.archetype, EXPECTED_ARCHETYPES[entry.id], `${entry.id} archetype mismatch`);
    assert.equal(entry.motionProfile.attackStyle, EXPECTED_ATTACK_STYLES[entry.id], `${entry.id} attackStyle mismatch`);
    assert.equal(entry.motionProfile.idle, 'guard', `${entry.id} idle must be guard`);
    assert.ok(
      Number.isInteger(entry.discoveryMeta?.rarityTier)
      && entry.discoveryMeta.rarityTier >= 0
      && entry.discoveryMeta.rarityTier <= 4,
      `${entry.id} rarityTier must be integer in 0..4`,
    );
    assert.equal(entry.budget.maxPrimitives, 120);
    assert.equal(entry.budget.maxVertices, 6000);
    assert.equal(entry.budget.maxDrawCalls, 3);
    assert.ok(entry.budget.declaredDrawCalls <= 3, `${entry.id} declaredDrawCalls=${entry.budget.declaredDrawCalls} > 3`);
    assert.ok(entry.budget.declaredVertices <= 6000, `${entry.id} declaredVertices=${entry.budget.declaredVertices} > 6000`);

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
        `${entry.id} ${axis}-axis declared drift ${declDriftPct.toFixed(2)}% > 2% (decl=${declSpan.toFixed(4)}, live=${live0Span.toFixed(4)})`,
      );
      assert.ok(
        lodDriftPct <= 2.0,
        `${entry.id} ${axis}-axis LOD0->LOD1 drift ${lodDriftPct.toFixed(2)}% > 2% (lod0=${live0Span.toFixed(4)}, lod1=${live1Span.toFixed(4)})`,
      );
    }

    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 14, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls} > 14`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 14, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} > 14`);
    assert.equal(h0.stats.drawCalls, entry.creatureMeta.liveRigDrawCalls, `${entry.id} liveRigDrawCalls mismatch`);
    assert.ok(h0.stats.vertexCount > 4000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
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
    assert.ok(matKeys.size >= 3, `${entry.id} must use >= 3 canonical materials (got ${[...matKeys].join(', ')})`);
    assert.ok(matKeys.has('emissive_rune'), `${entry.id} must emit emissive_rune`);

    const em0 = ab.buffers.filter((b) => b.materialKey === 'emissive_rune').reduce((s, b) => s + b.vertexCount, 0);
    let em1 = 0;
    for (const joint of Object.values(h1.joints)) {
      for (const b of joint.buffers) if (b.materialKey === 'emissive_rune') em1 += b.vertexCount;
    }
    assert.ok(em0 >= 80 && em1 >= 24, `${entry.id} emissive_rune survival too low (lod0=${em0}, lod1=${em1})`);

    // Symmetric L/R eye survival at LOD0 and LOD1
    const eye0 = countEyeBandVerts(h0, entry.eyeSockets, entry.creatureMeta.voxelSizeMeters * 1.5);
    const eye1 = countEyeBandVerts(h1, entry.eyeSockets, entry.creatureMeta.voxelSizeMeters * 2.5);
    assert.ok(eye0.L >= 8 && eye0.R >= 8, `${entry.id} LOD0 eye survival asymmetric/missing: ${JSON.stringify(eye0)}`);
    assert.ok(eye1.L >= 4 && eye1.R >= 4, `${entry.id} LOD1 eye survival asymmetric/missing: ${JSON.stringify(eye1)}`);
    const ratio0 = Math.min(eye0.L, eye0.R) / Math.max(eye0.L, eye0.R);
    const ratio1 = Math.min(eye1.L, eye1.R) / Math.max(eye1.L, eye1.R);
    assert.ok(ratio0 >= 0.75, `${entry.id} LOD0 eye symmetry ratio ${ratio0.toFixed(2)} too low: ${JSON.stringify(eye0)}`);
    assert.ok(ratio1 >= 0.65, `${entry.id} LOD1 eye symmetry ratio ${ratio1.toFixed(2)} too low: ${JSON.stringify(eye1)}`);

    const exprRes = validateExpressionSpec(entry.expressionSpec);
    assert.equal(exprRes.ok, true, `${entry.id} invalid expressionSpec: ${JSON.stringify(exprRes)}`);

    for (const action of entry.availableActions) {
      for (const t of [0.15, 0.45, 0.85]) {
        assert.equal(h0.animate(t, action, { actionElapsed: t, attackElapsed: t }), true);
        for (const [bName, joint] of Object.entries(h0.joints)) {
          for (const k of ['x', 'y', 'z']) {
            assert.ok(Number.isFinite(joint.rotation[k]), `${entry.id}.${bName}.${action} rot.${k} non-finite`);
            assert.ok(Number.isFinite(joint.position[k]), `${entry.id}.${bName}.${action} pos.${k} non-finite`);
          }
        }
        // Verify manta-ray coral-sand base stays strictly pinned at minY === 0 post-driver
        if (entry.id === 'crt_sea_azure_mantaray_glider') {
          const torso = h0.joints.torso;
          let minTorsoLocalY = Infinity;
          for (const b of torso.buffers) {
            for (let i = 1; i < b.positions.length; i += 3) {
              if (b.positions[i] < minTorsoLocalY) minTorsoLocalY = b.positions[i];
            }
          }
          const worldBaseY = h0.joints.root.position.y + torso.position.y + minTorsoLocalY;
          assert.ok(Math.abs(worldBaseY) < 1e-5, `${entry.id}.${action}@${t} torso worldBaseY=${worldBaseY} drifted from 0`);
        }
      }
    }

    const alt = VARIANT_MATRICES[entry.id][1];
    const hAlt = entry.buildVisual({ lodLevel: 0, look: alt.look });
    const hAlt1 = entry.buildVisual({ lodLevel: 1, look: alt.look });
    assert.equal(hAlt.bounds.min.y, 0, `${entry.id} alt variant LOD0 minY must be 0`);
    assert.equal(hAlt1.bounds.min.y, 0, `${entry.id} alt variant LOD1 minY must be 0`);
    assert.equal(hAlt.rawPruned, 0, `${entry.id} alt variant LOD0 rawPruned must be 0`);
    assert.equal(hAlt1.rawPruned, 0, `${entry.id} alt variant LOD1 rawPruned must be 0`);
    assert.ok(hAlt.stats.drawCalls <= 14, `${entry.id} alt variant LOD0 drawCalls > 14`);
    assert.ok(hAlt1.stats.drawCalls <= 14, `${entry.id} alt variant LOD1 drawCalls > 14`);
    hAlt.dispose?.();
    hAlt1.dispose?.();

    h0.dispose?.();
    h1.dispose?.();
  }
});

test('static hygiene: zero three imports, zero fallback token, zero static fluids, zero legacy overrides, zero middots or emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'crt_sea_abyssal_lantern_drake.js',
    'crt_sea_azure_mantaray_glider.js',
    'crt_sea_reef_plated_crocodilian.js',
    'crt_sea_tidal_spiral_nautilus.js',
    'index.js',
    'seaFaunaRigKit.js',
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

  const kitSrc = fs.readFileSync(path.join(PACK_DIR, 'seaFaunaRigKit.js'), 'utf8');
  assert.equal(kitSrc.includes('new VoxelCraftGrid('), true, 'seaFaunaRigKit must instantiate VoxelCraftGrid directly');
  assert.equal(kitSrc.includes('materialKeys:'), true, 'seaFaunaRigKit must pass explicit materialKeys');

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/reef-and-abyssal-sea-fauna-pack.test.js'), 'utf8');
  assert.equal(selfSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
  assert.equal(FORBIDDEN_LEGACY_RE.test(selfSrc), false, 'test file must not contain disallowed legacy symbol');
});
