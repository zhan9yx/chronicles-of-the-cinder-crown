/**
 * @file tests/abyssal-horrors-and-underdark-bosses-pack.test.js
 * Contract, geometry, 6-connected topology, grounding, declared & LOD0-to-LOD1
 * bounds drift (<= 2%), material table conformance, drawCalls (<= 14),
 * discoveryMeta (rarityTier in 0..4), animation, variant, symmetric LOD0/LOD1
 * glowing eye survival, and static hygiene tests for
 * `pack_abyssal_horrors_and_underdark_bosses`.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import pack, {
  ABYSSAL_BOSS_BIOME_LINKS,
  ENTRIES,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  VARIANT_MATRICES,
  validatePack,
} from '../src/content/packs/fauna/abyssal_horrors_and_underdark_bosses/index.js';
import { countSixConnectedComponents } from '../src/content/packs/fauna/abyssal_horrors_and_underdark_bosses/abyssalBossRigKit.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import { CONTRACT_VERSION, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { ATTACK_STYLES } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/abyssal_horrors_and_underdark_bosses');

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
  'crt_underdark_myconid_spore_sovereign',
  'crt_deepwell_amethyst_crystal_sentinel',
  'crt_cinder_ember_salamander_tyrant',
  'crt_alpine_glacial_rune_colossus',
]);

const EXPECTED_BIOMES = Object.freeze([
  'alpine_frost_ridge',
  'cinder_charred_thicket',
  'underdark_mycelium_cavern',
]);

const VALID_ARCHETYPES = new Set(['biped', 'quadruped', 'avian', 'serpent', 'arachnid', 'slime', 'construct', 'aquatic']);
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

function countEyeSocketVerts(buffers, eyeSockets, offset = [0, 0, 0], pad = 0.005) {
  const counts = { L: 0, R: 0 };
  for (const buf of buffers) {
    if (buf.materialKey !== 'emissive_rune') continue;
    for (let i = 0; i < buf.positions.length; i += 3) {
      const x = buf.positions[i] - offset[0];
      const y = buf.positions[i + 1] - offset[1];
      const z = buf.positions[i + 2] - offset[2];
      for (const sock of eyeSockets) {
        if (
          x >= sock.bounds.min[0] - pad && x <= sock.bounds.max[0] + pad
          && y >= sock.bounds.min[1] - pad && y <= sock.bounds.max[1] + pad
          && z >= sock.bounds.min[2] - pad && z <= sock.bounds.max[2] + pad
        ) {
          counts[sock.side] += 1;
        }
      }
    }
  }
  return counts;
}

test('pack metadata passes validateAssetPackDescriptor and exports ABYSSAL_BOSS_BIOME_LINKS', async () => {
  assert.equal(PACK_ID, 'pack_abyssal_horrors_and_underdark_bosses');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(ABYSSAL_BOSS_BIOME_LINKS).sort(), [...EXPECTED_BIOMES]);
  assert.deepEqual(
    ABYSSAL_BOSS_BIOME_LINKS.underdark_mycelium_cavern.map((l) => l.assetId),
    ['crt_underdark_myconid_spore_sovereign', 'crt_deepwell_amethyst_crystal_sentinel'],
  );
  assert.deepEqual(
    ABYSSAL_BOSS_BIOME_LINKS.cinder_charred_thicket.map((l) => l.assetId),
    ['crt_cinder_ember_salamander_tyrant'],
  );
  assert.deepEqual(
    ABYSSAL_BOSS_BIOME_LINKS.alpine_frost_ridge.map((l) => l.assetId),
    ['crt_alpine_glacial_rune_colossus'],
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

  const scope = new ResourceScope('abyssal_bosses_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 delve bosses pass grounding, rawPruned=0, <=2% drift, drawCalls<=14, budget, rarityTier, symmetric LOD1 glowing eyes & motion', () => {
  const expectedVs = {
    crt_underdark_myconid_spore_sovereign: 0.034,
    crt_deepwell_amethyst_crystal_sentinel: 0.034,
    crt_cinder_ember_salamander_tyrant: 0.034,
    crt_alpine_glacial_rune_colossus: 0.035,
  };

  for (const entry of ENTRIES) {
    assert.equal(entry.creatureMeta.voxelSizeMeters, expectedVs[entry.id], `${entry.id} voxelSizeMeters mismatch`);
    assert.equal(entry.budget.maxPrimitives, 120);
    assert.equal(entry.budget.maxVertices, 6000);
    assert.equal(entry.budget.maxDrawCalls, 3);
    assert.ok(entry.budget.declaredDrawCalls <= 3, `${entry.id} declaredDrawCalls=${entry.budget.declaredDrawCalls} > 3`);
    assert.ok(entry.budget.declaredVertices <= 6000, `${entry.id} declaredVertices=${entry.budget.declaredVertices} > 6000`);
    assert.ok(Number.isInteger(entry.discoveryMeta.rarityTier) && entry.discoveryMeta.rarityTier >= 0 && entry.discoveryMeta.rarityTier <= 4);
    assert.equal(entry.motionProfile.idle, 'guard', `${entry.id} idle pose must be guard`);
    assert.ok(VALID_ARCHETYPES.has(entry.motionProfile.archetype), `${entry.id} invalid archetype: ${entry.motionProfile.archetype}`);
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
      const live0Span = h0.bounds.max[axis] - h0.bounds.min[axis];
      const live1Span = h1.bounds.max[axis] - h1.bounds.min[axis];
      const declDriftPct = Math.abs((live0Span - declSpan) / live0Span) * 100;
      const lodDriftPct = Math.abs((live1Span - live0Span) / live0Span) * 100;
      assert.ok(
        declDriftPct <= 2.0,
        `${entry.id} declared-vs-LOD0 ${axis} drift ${declDriftPct.toFixed(2)}% > 2% (decl=${declSpan.toFixed(4)}, live=${live0Span.toFixed(4)})`,
      );
      assert.ok(
        lodDriftPct <= 2.0,
        `${entry.id} LOD0-vs-LOD1 ${axis} drift ${lodDriftPct.toFixed(2)}% > 2% (lod0=${live0Span.toFixed(4)}, lod1=${live1Span.toFixed(4)})`,
      );
    }

    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 14, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls} > 14`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 14, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} > 14`);
    assert.equal(h0.stats.drawCalls, entry.creatureMeta.liveRigDrawCalls, `${entry.id} liveRigDrawCalls mismatch`);
    assert.ok(h0.stats.vertexCount > 20000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low for boss`);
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

    // Verify symmetric bilateral glowing eyes (`emissive_rune`) inside eyeSockets on `head` survive LOD0 and LOD1
    const head0Buffers = h0.joints.head.buffers;
    const head1Buffers = h1.joints.head.buffers;
    const eye0 = countEyeSocketVerts(head0Buffers, entry.eyeSockets, [0, 0, 0], entry.creatureMeta.voxelSizeMeters * 0.25);
    const eye1 = countEyeSocketVerts(head1Buffers, entry.eyeSockets, [0, 0, 0], entry.creatureMeta.voxelSizeMeters * 0.5);
    assert.ok(eye0.L >= 12 && eye0.R >= 12, `${entry.id} LOD0 eyes must exist bilaterally in sockets (L=${eye0.L}, R=${eye0.R})`);
    assert.ok(eye1.L >= 8 && eye1.R >= 8, `${entry.id} LOD1 eyes must survive bilaterally in sockets (L=${eye1.L}, R=${eye1.R})`);
    assert.equal(eye1.L, eye1.R, `${entry.id} LOD1 glowing eye vertex count must be symmetric (L=${eye1.L}, R=${eye1.R})`);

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
    'abyssalBossRigKit.js',
    'crt_alpine_glacial_rune_colossus.js',
    'crt_cinder_ember_salamander_tyrant.js',
    'crt_deepwell_amethyst_crystal_sentinel.js',
    'crt_underdark_myconid_spore_sovereign.js',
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

  const kitSrc = fs.readFileSync(path.join(PACK_DIR, 'abyssalBossRigKit.js'), 'utf8');
  assert.equal(kitSrc.includes('new VoxelCraftGrid('), true, 'abyssalBossRigKit must instantiate VoxelCraftGrid directly');
  assert.equal(kitSrc.includes('materialKeys:'), true, 'abyssalBossRigKit must pass explicit materialKeys');

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/abyssal-horrors-and-underdark-bosses-pack.test.js'), 'utf8');
  assert.equal(selfSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
  assert.equal(FORBIDDEN_LEGACY_RE.test(selfSrc), false, 'test file must not contain disallowed legacy symbol');
  assert.equal(selfSrc.includes(FORBIDDEN_MAT), false, 'test file must not contain forbidden material literal');
});
