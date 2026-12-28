/**
 * @file tests/primordial-biome-titans-and-beasts-pack.test.js
 * Contract, geometry, 6-connected topology, grounding, bounds drift (<= 2%),
 * material table conformance, drawCalls (<= 14), animation, variant, symmetric
 * LOD0/LOD1 glowing eye survival, discoveryMeta, and static hygiene tests for
 * `pack_primordial_biome_titans_and_beasts`.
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
  PRIMORDIAL_BIOME_LINKS,
  VARIANT_MATRICES,
  validatePack,
} from '../src/content/packs/fauna/primordial_biome_titans_and_beasts/index.js';
import { countSixConnectedComponents } from '../src/content/packs/fauna/primordial_biome_titans_and_beasts/primordialsRigKit.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import { CONTRACT_VERSION, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { ATTACK_STYLES, locomotors } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/primordial_biome_titans_and_beasts');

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
  'crt_emerald_antler_forest_warden',
  'crt_canyon_sunsteel_scarab_colossus',
  'crt_coastal_pearlback_reef_behemoth',
  'crt_alpine_borealis_dire_wolf_alpha',
]);

const EXPECTED_BIOMES = Object.freeze([
  'alpine_frost_ridge',
  'amber_canyon_badlands',
  'coastal_saltmarsh_harbor',
  'whispering_forest',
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

test('pack metadata passes validateAssetPackDescriptor and exports PRIMORDIAL_BIOME_LINKS', async () => {
  assert.equal(PACK_ID, 'pack_primordial_biome_titans_and_beasts');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(PRIMORDIAL_BIOME_LINKS).sort(), [...EXPECTED_BIOMES]);

  for (const id of EXPECTED_IDS) {
    assert.ok(Array.isArray(VARIANT_MATRICES[id]) && VARIANT_MATRICES[id].length >= 2, `Missing variants for ${id}`);
  }
  for (const entry of ENTRIES) {
    assert.ok(entry.discoveryMeta, `${entry.id} missing discoveryMeta`);
    assert.ok(
      Number.isInteger(entry.discoveryMeta.rarityTier)
        && entry.discoveryMeta.rarityTier >= 0
        && entry.discoveryMeta.rarityTier <= 4,
      `${entry.id} rarityTier must be integer 0..4`,
    );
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

  const scope = new ResourceScope('primordial_titans_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 primordial biome apex beasts pass grounding, rawPruned=0, <=2% drift, drawCalls<=14, budget, materials, symmetric LOD1 glowing eyes & motion', () => {
  const expectedVs = {
    crt_emerald_antler_forest_warden: 0.034,
    crt_canyon_sunsteel_scarab_colossus: 0.034,
    crt_coastal_pearlback_reef_behemoth: 0.034,
    crt_alpine_borealis_dire_wolf_alpha: 0.033,
  };

  for (const entry of ENTRIES) {
    assert.equal(entry.creatureMeta.voxelSizeMeters, expectedVs[entry.id], `${entry.id} voxelSizeMeters mismatch`);
    assert.equal(entry.budget.maxPrimitives, 120);
    assert.equal(entry.budget.maxVertices, 6000);
    assert.equal(entry.budget.maxDrawCalls, 3);
    assert.ok(entry.budget.declaredDrawCalls <= 3, `${entry.id} declaredDrawCalls=${entry.budget.declaredDrawCalls} > 3`);
    assert.ok(entry.budget.declaredVertices <= 6000, `${entry.id} declaredVertices=${entry.budget.declaredVertices} > 6000`);
    assert.equal(entry.motionProfile.idle, 'guard', `${entry.id} idle pose must be guard`);
    assert.ok(
      Object.prototype.hasOwnProperty.call(locomotors, entry.motionProfile.archetype),
      `${entry.id} invalid motionProfile.archetype: ${entry.motionProfile.archetype}`,
    );
    assert.ok(
      Object.prototype.hasOwnProperty.call(ATTACK_STYLES, entry.motionProfile.attackStyle),
      `${entry.id} invalid attackStyle: ${entry.motionProfile.attackStyle}`,
    );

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
      const liveSpan = h0.bounds.max[axis] - h0.bounds.min[axis];
      const driftPct = Math.abs((liveSpan - declSpan) / liveSpan) * 100;
      assert.ok(
        driftPct <= 2.0,
        `${entry.id} ${axis}-axis LOD0 drift ${driftPct.toFixed(2)}% > 2% (decl=${declSpan.toFixed(4)}, live=${liveSpan.toFixed(4)})`,
      );
      const lod1Span = h1.bounds.max[axis] - h1.bounds.min[axis];
      const lodDriftPct = Math.abs((lod1Span - liveSpan) / liveSpan) * 100;
      assert.ok(
        lodDriftPct <= 2.0,
        `${entry.id} ${axis}-axis LOD0->LOD1 drift ${lodDriftPct.toFixed(2)}% > 2% (lod0=${liveSpan.toFixed(4)}, lod1=${lod1Span.toFixed(4)})`,
      );
    }

    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 14, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls} > 14`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 14, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} > 14`);
    assert.equal(h0.stats.drawCalls, entry.creatureMeta.liveRigDrawCalls, `${entry.id} liveRigDrawCalls mismatch`);
    assert.ok(h0.stats.vertexCount > 12000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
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

    // Verify symmetric bilateral glowing eyes (`eye_luminous` or `emissive_rune`) survive both LOD0 and LOD1 on `head`
    const isGlowEyeMat = (mk) => mk === 'eye_luminous' || mk === 'emissive_rune';
    if (entry.id === 'crt_alpine_borealis_dire_wolf_alpha') {
      assert.ok(matKeys.has('eye_luminous'), `${entry.id} must emit Style-B blinking eye_luminous (ID 33)`);
      assert.ok(matKeys.has('emissive_rune'), `${entry.id} must keep torso aurora veins on emissive_rune (ID 18)`);
    }
    let eye0L = 0;
    let eye0R = 0;
    for (const b of ab.buffers) {
      if (b.boneName === 'head' && isGlowEyeMat(b.materialKey)) {
        for (let i = 0; i < b.positions.length; i += 3) {
          if (b.positions[i] < 0) eye0L += 1;
          else eye0R += 1;
        }
      }
    }
    let eye1L = 0;
    let eye1R = 0;
    const head1 = h1.joints.head;
    const head1Px = (head1.object3D?.position?.x ?? head1.pivotLocal.x) + (h1.joints.torso?.pivotLocal.x ?? 0);
    for (const b of head1.buffers) {
      if (isGlowEyeMat(b.materialKey)) {
        for (let i = 0; i < b.positions.length; i += 3) {
          if (b.positions[i] + head1Px < 0) eye1L += 1;
          else eye1R += 1;
        }
      }
    }
    assert.ok(eye0L >= 12 && eye0R >= 12, `${entry.id} LOD0 eyes must exist bilaterally (L=${eye0L}, R=${eye0R})`);
    assert.ok(eye1L >= 12 && eye1R >= 12, `${entry.id} LOD1 eyes must survive bilaterally (L=${eye1L}, R=${eye1R})`);
    assert.equal(eye1L, eye1R, `${entry.id} LOD1 glowing eye vertex count must be symmetric (L=${eye1L}, R=${eye1R})`);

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
    'crt_alpine_borealis_dire_wolf_alpha.js',
    'crt_canyon_sunsteel_scarab_colossus.js',
    'crt_coastal_pearlback_reef_behemoth.js',
    'crt_emerald_antler_forest_warden.js',
    'index.js',
    'primordialsRigKit.js',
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

  const kitSrc = fs.readFileSync(path.join(PACK_DIR, 'primordialsRigKit.js'), 'utf8');
  assert.equal(kitSrc.includes('new VoxelCraftGrid('), true, 'primordialsRigKit must instantiate VoxelCraftGrid directly');
  assert.equal(kitSrc.includes('materialKeys:'), true, 'primordialsRigKit must pass explicit materialKeys');

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/primordial-biome-titans-and-beasts-pack.test.js'), 'utf8');
  assert.equal(selfSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
  assert.equal(FORBIDDEN_LEGACY_RE.test(selfSrc), false, 'test file must not contain disallowed legacy symbol');
  assert.equal(selfSrc.includes(FORBIDDEN_MAT), false, 'test file must not contain forbidden material literal');
});
