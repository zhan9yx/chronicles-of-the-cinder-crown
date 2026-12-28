/**
 * @file tests/deepwell-and-frontier-exotic-mounts-pack.test.js
 * Contract, geometry, 6-connected topology, grounding, declared-to-LOD0 and
 * LOD0-to-LOD1 bounds drift (<= 2%), material table conformance, saddleSocket,
 * drawCalls (<= 14), budget, discoveryMeta.rarityTier (3..4), idle/attackStyle,
 * LOD0 & LOD1 eye symmetry survival, emissive_rune LOD1 survival, animation,
 * variant, and static hygiene tests for `pack_deepwell_and_frontier_exotic_mounts`.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import pack, {
  ENTRIES,
  FRONTIER_MOUNT_LINKS,
  FRONTIER_MOUNT_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  VARIANT_MATRICES,
  validatePack,
} from '../src/content/packs/fauna/deepwell_and_frontier_exotic_mounts/index.js';
import { countSixConnectedComponents } from '../src/content/packs/fauna/deepwell_and_frontier_exotic_mounts/frontierMountsRigKit.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import { ATTACK_STYLES } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { CONTRACT_VERSION, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/deepwell_and_frontier_exotic_mounts');

const SEMANTIC_TABLE = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'docs/architecture_research/semantic_material_table.json'), 'utf8'),
);
const CANONICAL_MAT_KEYS = new Set(SEMANTIC_TABLE.materials.map((m) => m.key));
const FORBIDDEN_MAT = ['matte', 'voxel'].join('_');
const STATIC_FLUID_KEYS = new Set([['wat', 'er'].join(''), ['o', 'il'].join(''), ['mag', 'ma'].join('')]);
CANONICAL_MAT_KEYS.delete('unknown_solid');
CANONICAL_MAT_KEYS.delete(FORBIDDEN_MAT);
for (const fluid of STATIC_FLUID_KEYS) CANONICAL_MAT_KEYS.delete(fluid);

const EXPECTED_IDS = Object.freeze([
  'mnt_drow_cavern_silkloper_strider',
  'mnt_copperanvil_armored_battle_ram',
  'mnt_mistfen_giant_toad_hopper_mount',
  'mnt_cinder_obsidian_salamander_charger',
]);

const EXPECTED_LINKS = Object.freeze({
  mnt_drow_cavern_silkloper_strider: {
    subBiome: 'deepwell_underdark',
    polity: 'drow_underdark_clans',
    belt: 'subterranean_underdark',
    rarityTier: 4,
    traversalSpecialty: 'chasm_silk_striding',
  },
  mnt_copperanvil_armored_battle_ram: {
    subBiome: 'terracotta_canyon',
    polity: 'commonwealth_copperanvil',
    belt: 'arid_canyon',
    rarityTier: 4,
    traversalSpecialty: 'cliff_charge_battering',
  },
  mnt_mistfen_giant_toad_hopper_mount: {
    subBiome: 'mistfen_willow_mire',
    polity: 'rivervale_confederacy',
    belt: 'mistfen_wetland',
    rarityTier: 3,
    traversalSpecialty: 'mire_leap_amphibious',
  },
  mnt_cinder_obsidian_salamander_charger: {
    subBiome: 'volcanic_ashfall',
    polity: 'cinder_abyss',
    belt: 'volcanic_ashfall',
    rarityTier: 4,
    traversalSpecialty: 'ashfield_heat_traversal',
  },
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

function measureGlobalConnectivity(entry, lodLevel = 0, look = undefined) {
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
      ? { lodLevel: 0, ...(look ? { look } : {}), inspectGrid: (g, b, o) => cb(g, b, o, 1) }
      : { lodLevel: 1, ...(look ? { look } : {}), inspectMeshGrid: (g, b, o, s) => cb(g, b, o, s || 2) },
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

test('pack metadata passes validateAssetPackDescriptor and exports FRONTIER_MOUNT_LINKS', async () => {
  assert.equal(PACK_ID, 'pack_deepwell_and_frontier_exotic_mounts');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.equal(FRONTIER_MOUNT_POLITY_IDS.length, 4);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(FRONTIER_MOUNT_LINKS).sort(), [...EXPECTED_IDS].sort());

  for (const id of EXPECTED_IDS) {
    const link = FRONTIER_MOUNT_LINKS[id];
    const exp = EXPECTED_LINKS[id];
    assert.equal(link.assetId, id);
    assert.equal(link.subBiome, exp.subBiome);
    assert.equal(link.polity, exp.polity);
    assert.equal(link.belt, exp.belt);
    assert.equal(link.rarityTier, exp.rarityTier);
    assert.equal(link.traversalSpecialty, exp.traversalSpecialty);
    assert.ok(link.saddleSocket && typeof link.saddleSocket.bone === 'string');
    assert.ok(Array.isArray(link.saddleSocket.offsetM) && link.saddleSocket.offsetM.length === 3);
    assert.ok(Number.isFinite(link.saddleSocket.seatHeightM) && link.saddleSocket.seatHeightM > 0.8);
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

  const scope = new ResourceScope('frontier_mounts_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 frontier mounts pass grounding, rawPruned=0, <=2% drift, drawCalls<=14, saddleSocket bounds, eye symmetry, emissive survival & motion', () => {
  for (const entry of ENTRIES) {
    assert.equal(entry.budget.maxPrimitives, 120, `${entry.id} maxPrimitives must be 120`);
    assert.equal(entry.budget.maxVertices, 6000, `${entry.id} maxVertices must be 6000`);
    assert.equal(entry.budget.maxDrawCalls, 3, `${entry.id} maxDrawCalls must be 3`);
    assert.ok(entry.budget.declaredDrawCalls <= 3, `${entry.id} declaredDrawCalls=${entry.budget.declaredDrawCalls} > 3`);
    assert.ok(entry.budget.declaredVertices <= 6000, `${entry.id} declaredVertices=${entry.budget.declaredVertices} > 6000`);

    assert.ok(
      Number.isInteger(entry.discoveryMeta?.rarityTier)
      && entry.discoveryMeta.rarityTier >= 3
      && entry.discoveryMeta.rarityTier <= 4,
      `${entry.id} discoveryMeta.rarityTier must be integer in [3, 4]`,
    );
    assert.equal(entry.motionProfile.archetype, 'quadruped', `${entry.id} archetype must be quadruped`);
    assert.equal(entry.motionProfile.idle, 'guard', `${entry.id} idle must be 'guard'`);
    assert.ok(Object.hasOwn(ATTACK_STYLES, entry.motionProfile.attackStyle), `${entry.id} invalid attackStyle`);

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
        `${entry.id} ${axis}-axis declared-to-LOD0 drift ${declDriftPct.toFixed(2)}% > 2% (decl=${declSpan.toFixed(4)}, lod0=${live0Span.toFixed(4)})`,
      );
      assert.ok(
        lodDriftPct <= 2.0,
        `${entry.id} ${axis}-axis LOD0-to-LOD1 drift ${lodDriftPct.toFixed(2)}% > 2% (lod0=${live0Span.toFixed(4)}, lod1=${live1Span.toFixed(4)})`,
      );
    }

    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 14, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls} > 14`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 14, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} > 14`);
    assert.equal(h0.stats.drawCalls, entry.creatureMeta.liveRigDrawCalls, `${entry.id} liveRigDrawCalls mismatch`);
    assert.ok(h0.stats.vertexCount > 4000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 must reduce vertices`);

    // saddleSocket structure & world-space torso bounds validity
    const ss = entry.saddleSocket;
    assert.ok(
      ss && entry.creatureMeta.saddleSocket && h0.saddleSocket && h0.object3D.userData.saddleSocket,
      `${entry.id} missing saddleSocket`,
    );
    assert.equal(ss.socketId, 'saddle', `${entry.id} saddleSocket.socketId must be saddle`);
    assert.equal(ss.bone, ss.parentBoneId, `${entry.id} saddleSocket.bone must match parentBoneId`);
    const seatJoint = h0.joints[ss.bone];
    assert.ok(seatJoint, `${entry.id} saddleSocket bone "${ss.bone}" missing`);
    for (let i = 0; i < 3; i += 1) {
      assert.ok(Number.isFinite(ss.offsetM[i]), `${entry.id} saddleSocket.offsetM[${i}] must be finite`);
    }
    const worldSeatX = (seatJoint.pivotWorld?.x ?? seatJoint.position?.x ?? 0) + ss.offsetM[0];
    const worldSeatY = (seatJoint.pivotWorld?.y ?? seatJoint.position?.y ?? 0) + ss.offsetM[1];
    const worldSeatZ = (seatJoint.pivotWorld?.z ?? seatJoint.position?.z ?? 0) + ss.offsetM[2];
    assert.ok(
      worldSeatX >= h0.bounds.min.x && worldSeatX <= h0.bounds.max.x
      && worldSeatY > 0.8 && worldSeatY < h0.bounds.max.y
      && worldSeatZ >= h0.bounds.min.z && worldSeatZ <= h0.bounds.max.z,
      `${entry.id} saddleSocket world pos (${worldSeatX.toFixed(3)}, ${worldSeatY.toFixed(3)}, ${worldSeatZ.toFixed(3)}) outside bounds`,
    );
    assert.ok(
      Number.isFinite(ss.seatHeightM) && Math.abs(ss.seatHeightM - worldSeatY) <= 0.08,
      `${entry.id} seatHeightM=${ss.seatHeightM} misaligned with worldSeatY=${worldSeatY.toFixed(4)}`,
    );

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
    assert.ok(matKeys.size >= 5, `${entry.id} must use >= 5 canonical materials (got ${[...matKeys].join(', ')})`);

    // Validate exact mirror symmetry of head eye_cornea voxels around x = 0.0 at LOD0 AND LOD1
    for (const [label, h] of [['LOD0', h0], ['LOD1', h1]]) {
      const head = h.joints.head;
      assert.ok(head, `${entry.id} missing head bone at ${label}`);
      const eyeBufs = head.buffers.filter((b) => b.materialKey === 'eye_cornea');
      assert.ok(eyeBufs.length > 0, `${entry.id} head lost eye_cornea eyes at ${label}`);
      let minEyeX = Infinity;
      let maxEyeX = -Infinity;
      for (const b of eyeBufs) {
        for (let i = 0; i < b.positions.length; i += 3) {
          minEyeX = Math.min(minEyeX, b.positions[i]);
          maxEyeX = Math.max(maxEyeX, b.positions[i]);
        }
      }
      assert.ok(Math.abs(minEyeX + maxEyeX) < 1e-4, `${entry.id} ${label} eyes asymmetric (minX=${minEyeX}, maxX=${maxEyeX})`);
    }

    // Verify emissive_rune survival at BOTH LOD0 and LOD1 on all 4 mounts
    const em0 = ab.buffers.filter((b) => b.materialKey === 'emissive_rune').reduce((s, b) => s + b.vertexCount, 0);
    let em1 = 0;
    for (const joint of Object.values(h1.joints)) {
      for (const b of joint.buffers) if (b.materialKey === 'emissive_rune') em1 += b.vertexCount;
    }
    assert.ok(em0 >= 250 && em1 >= 80, `${entry.id} emissive_rune survival too low (lod0=${em0}, lod1=${em1})`);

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
    const cAlt = measureGlobalConnectivity(entry, 0, alt.look);
    const hAlt = cAlt.handle;
    assert.deepEqual(cAlt.perBone, [], `${entry.id} alt split bones: ${cAlt.perBone.join(', ')}`);
    assert.equal(cAlt.floatingCount, 0, `${entry.id} alt global floating: ${JSON.stringify(cAlt.components)}`);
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
    'frontierMountsRigKit.js',
    'index.js',
    'mnt_cinder_obsidian_salamander_charger.js',
    'mnt_copperanvil_armored_battle_ram.js',
    'mnt_drow_cavern_silkloper_strider.js',
    'mnt_mistfen_giant_toad_hopper_mount.js',
  ]);

  const bannedFluidTokens = [['wat', 'er'].join(''), ['o', 'il'].join(''), ['mag', 'ma'].join('')];
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    const lower = src.toLowerCase();
    assert.equal(THREE_IMPORT_RE.test(src), false, `${file} must not import three`);
    assert.equal(FORBIDDEN_LEGACY_RE.test(src), false, `${file} contains disallowed legacy symbol`);
    assert.equal(src.includes(FORBIDDEN_MAT), false, `${file} must not reference fallback material`);
    for (const token of bannedFluidTokens) {
      assert.equal(src.includes(`'${token}'`), false, `${file} must not reference static fluid key ${token}`);
    }
    assert.equal(lower.includes(bannedFluidTokens[2]), false, `${file} must not contain fluid token`);
    assert.equal(new RegExp(`\\b${bannedFluidTokens[0]}\\b`, 'i').test(src), false, `${file} must not contain fluid word`);
    assert.equal(new RegExp(`\\b${bannedFluidTokens[1]}\\b`, 'i').test(src), false, `${file} must not contain fluid word`);
    assert.equal(src.includes(SPACED_MIDDOT), false, `${file} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${file} must not contain Unicode emoji`);
  }

  const kitSrc = fs.readFileSync(path.join(PACK_DIR, 'frontierMountsRigKit.js'), 'utf8');
  assert.equal(kitSrc.includes('new VoxelCraftGrid('), true, 'frontierMountsRigKit must instantiate VoxelCraftGrid directly');
  assert.equal(kitSrc.includes('materialKeys:'), true, 'frontierMountsRigKit must pass explicit materialKeys');

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/deepwell-and-frontier-exotic-mounts-pack.test.js'), 'utf8');
  assert.equal(selfSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
  assert.equal(FORBIDDEN_LEGACY_RE.test(selfSrc), false, 'test file must not contain disallowed legacy symbol');
});
