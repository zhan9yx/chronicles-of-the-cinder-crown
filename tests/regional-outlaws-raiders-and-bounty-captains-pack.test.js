/**
 * @file tests/regional-outlaws-raiders-and-bounty-captains-pack.test.js
 * Contract, geometry, 6-connected topology, grounding, declared & LOD0-to-LOD1
 * bounds drift (<= 2%), canonical material table conformance, drawCalls (<= 14),
 * budget, discoveryMeta.rarityTier ([2, 4]), animation, variant, LOD1 symmetric
 * eye survival, emissive_rune LOD1 survival, expressionSpec, and static hygiene
 * tests for `pack_regional_outlaws_raiders_and_bounty_captains`.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { countSixConnectedComponents } from '../src/content/packs/fauna/regional_outlaws_raiders_and_bounty_captains/outlawRigKit.js';
import pack, {
  ENTRIES,
  OUTLAW_BOUNTY_CAPTAIN_LINKS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_POLITY_IDS,
  PACK_SUB_BIOME_IDS,
  PACK_VERSION,
  VARIANT_MATRICES,
  validatePack,
} from '../src/content/packs/fauna/regional_outlaws_raiders_and_bounty_captains/index.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import {
  CONTRACT_VERSION,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ATTACK_STYLES } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/regional_outlaws_raiders_and_bounty_captains');

const SEMANTIC_TABLE = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'docs/architecture_research/semantic_material_table.json'), 'utf8'),
);
const CANONICAL_MAT_KEYS = new Set(SEMANTIC_TABLE.materials.map((m) => m.key));
const FORBIDDEN_MAT = ['matte', 'voxel'].join('_');
const STATIC_FLUID_KEYS = new Set(['water', 'oil', 'magma']);
CANONICAL_MAT_KEYS.delete('unknown_solid');
CANONICAL_MAT_KEYS.delete(FORBIDDEN_MAT);
for (const fluid of STATIC_FLUID_KEYS) CANONICAL_MAT_KEYS.delete(fluid);

const EXPECTED_SPECS = Object.freeze({
  npc_out_meadow_highwayman_captain: Object.freeze({
    subBiome: 'wildflower_meadow',
    polity: 'kingdom_morningstar',
    belt: 'temperate_heartland',
    rarityTier: 3,
    bountyArchetype: 'duelist_brigand_captain',
    campRole: 'roadside_toll_commander',
    emissiveBone: 'torso',
    minEm0: 60,
    minEm1: 12,
  }),
  npc_out_alpine_frost_reaver_raider: Object.freeze({
    subBiome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    belt: 'alpine_highland',
    rarityTier: 3,
    bountyArchetype: 'mountain_reaver_raider',
    campRole: 'pass_barricade_enforcer',
    emissiveBone: 'torso',
    minEm0: 40,
    minEm1: 12,
  }),
  npc_out_sunspire_dune_corsair_scourge: Object.freeze({
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'arid_frontier',
    rarityTier: 3,
    bountyArchetype: 'desert_corsair_prince',
    campRole: 'canyon_ambush_chieftain',
    emissiveBone: 'torso',
    minEm0: 100,
    minEm1: 40,
  }),
  npc_out_greyharbor_blacksail_quartermaster: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'coastal_frontier',
    rarityTier: 3,
    bountyArchetype: 'corsair_quartermaster',
    campRole: 'smuggler_dock_enforcer',
    emissiveBone: 'torso',
    minEm0: 100,
    minEm1: 40,
  }),
  npc_out_silverwoods_poacher_stalker: Object.freeze({
    subBiome: 'whispering_forest',
    polity: 'concord_emerald_bough',
    belt: 'temperate_frontier',
    rarityTier: 2,
    bountyArchetype: 'woodland_poacher_tracker',
    campRole: 'forest_snare_lookout',
    emissiveBone: 'torso',
    minEm0: 32,
    minEm1: 12,
  }),
  npc_out_cinder_ash_marauder_pyro: Object.freeze({
    subBiome: 'volcanic_ashfall',
    polity: 'cinder_abyss',
    belt: 'volcanic_frontier',
    rarityTier: 4,
    bountyArchetype: 'volcanic_marauder_champion',
    campRole: 'cinder_raid_warlord',
    emissiveBone: 'torso',
    minEm0: 60,
    minEm1: 20,
  }),
});

const EXPECTED_IDS = Object.freeze(Object.keys(EXPECTED_SPECS));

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

function measureEyeSymmetry(headJoint, vs) {
  const eyeBuf = headJoint?.buffers?.find((b) => b.materialKey === 'eye_cornea');
  if (!eyeBuf) return null;
  let countL = 0;
  let countR = 0;
  let minL = Infinity;
  let maxL = -Infinity;
  let minR = Infinity;
  let maxR = -Infinity;
  const splitX = vs;
  for (let i = 0; i < eyeBuf.positions.length; i += 3) {
    const x = eyeBuf.positions[i];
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
    verts: eyeBuf.vertexCount,
    countL,
    countR,
    distL: splitX - maxL,
    distR: minR - splitX,
    widthL: maxL - minL,
    widthR: maxR - minR,
  };
}

test('pack metadata passes validateAssetPackDescriptor and exports OUTLAW_BOUNTY_CAPTAIN_LINKS', async () => {
  assert.equal(PACK_ID, 'pack_regional_outlaws_raiders_and_bounty_captains');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.equal(PACK_POLITY_IDS.length, 6);
  assert.equal(PACK_SUB_BIOME_IDS.length, 6);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(VARIANT_MATRICES).sort(), [...EXPECTED_IDS].sort());
  assert.deepEqual(Object.keys(OUTLAW_BOUNTY_CAPTAIN_LINKS).sort(), [...EXPECTED_IDS].sort());

  for (const [assetId, expected] of Object.entries(EXPECTED_SPECS)) {
    const link = OUTLAW_BOUNTY_CAPTAIN_LINKS[assetId];
    assert.ok(link, `Missing link for ${assetId}`);
    assert.equal(link.assetId, assetId);
    assert.equal(link.subBiome, expected.subBiome);
    assert.equal(link.polity, expected.polity);
    assert.equal(link.belt, expected.belt);
    assert.equal(link.rarityTier, expected.rarityTier);
    assert.equal(link.bountyArchetype, expected.bountyArchetype);
    assert.equal(link.campRole, expected.campRole);
    assert.equal(link.friendlyFaction, false);
    assert.ok(PACK_POLITY_IDS.includes(link.polity));
    assert.ok(PACK_SUB_BIOME_IDS.includes(link.subBiome));
    assert.ok(Number.isInteger(link.rarityTier) && link.rarityTier >= 2 && link.rarityTier <= 4);
    assert.ok(Array.isArray(link.subBiomes) && link.subBiomes.includes(expected.subBiome));
    assert.ok(Array.isArray(VARIANT_MATRICES[assetId]) && VARIANT_MATRICES[assetId].length >= 2);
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
  assert.equal(count, 6);
  assert.deepEqual(registered, [...EXPECTED_IDS]);

  const scope = new ResourceScope('regional_outlaws_bounty_captains_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 6);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 6 outlaws pass grounding, rawPruned=0, <=2% drift, drawCalls<=14, budget, canonical materials, symmetric LOD1 eyes & emissive survival', () => {
  for (const entry of ENTRIES) {
    const spec = EXPECTED_SPECS[entry.id];
    const vs = entry.creatureMeta.voxelSizeMeters;
    assert.equal(entry.polityId, spec.polity);
    assert.equal(entry.subBiomeId, spec.subBiome);
    assert.equal(entry.belt, spec.belt);
    assert.equal(entry.bountyArchetype, spec.bountyArchetype);
    assert.equal(entry.campRole, spec.campRole);
    assert.equal(entry.creatureMeta.bountyArchetype, spec.bountyArchetype);
    assert.equal(entry.creatureMeta.friendlyFaction, false);
    assert.equal(entry.rarityTier, spec.rarityTier);
    assert.equal(entry.creatureMeta.rarityTier, spec.rarityTier);
    assert.equal(entry.discoveryMeta.rarityTier, spec.rarityTier);
    assert.ok(Number.isInteger(entry.discoveryMeta.rarityTier) && entry.discoveryMeta.rarityTier >= 2 && entry.discoveryMeta.rarityTier <= 4);

    const discVal = validateAssetDiscoveryMeta(entry.discoveryMeta);
    assert.equal(discVal.ok, true, `${entry.id} invalid discoveryMeta: ${JSON.stringify(discVal.errors)}`);

    assert.ok(vs >= 0.024 && vs <= 0.026, `${entry.id} voxelSizeMeters=${vs} outside [0.024, 0.026]`);
    assert.equal(entry.budget.maxPrimitives, 120);
    assert.equal(entry.budget.maxVertices, 6000);
    assert.equal(entry.budget.maxDrawCalls, 3);
    assert.ok(entry.budget.declaredPrimitives <= 120, `${entry.id} declaredPrimitives=${entry.budget.declaredPrimitives} > 120`);
    assert.ok(entry.budget.declaredDrawCalls <= 3, `${entry.id} declaredDrawCalls=${entry.budget.declaredDrawCalls} > 3`);
    assert.ok(entry.budget.declaredVertices <= 6000, `${entry.id} declaredVertices=${entry.budget.declaredVertices} > 6000`);
    assert.equal(entry.motionProfile.idle, 'guard', `${entry.id} idle must be guard`);
    assert.ok(Object.hasOwn(ATTACK_STYLES, entry.motionProfile.attackStyle), `${entry.id} invalid attackStyle ${entry.motionProfile.attackStyle}`);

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
    assert.equal(h0.stats.drawCalls, entry.creatureMeta.liveRigDrawCalls, `${entry.id} liveRigDrawCalls mismatch (live=${h0.stats.drawCalls})`);
    assert.ok(h0.stats.vertexCount >= 10000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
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
    assert.ok(matKeys.size >= 5, `${entry.id} must use >= 5 canonical materials (got ${[...matKeys].join(', ')})`);

    // Symmetric even-aligned eye survival at both LOD0 & LOD1
    const sym0 = measureEyeSymmetry(h0.joints.head, vs);
    const sym1 = measureEyeSymmetry(h1.joints.head, vs);
    assert.ok(sym0 && sym0.verts >= 24 && sym0.countL === sym0.countR, `${entry.id} LOD0 eye asymmetry: ${JSON.stringify(sym0)}`);
    assert.ok(sym1 && sym1.verts >= 8 && sym1.countL === sym1.countR, `${entry.id} LOD1 eye survival/asymmetry: ${JSON.stringify(sym1)}`);
    assert.ok(Math.abs(sym1.distL - sym1.distR) <= 1e-4, `${entry.id} LOD1 eye gap asymmetry: ${JSON.stringify(sym1)}`);
    assert.ok(Math.abs(sym1.widthL - sym1.widthR) <= 1e-4, `${entry.id} LOD1 eye width asymmetry: ${JSON.stringify(sym1)}`);

    // Signature emissive_rune survival on every outlaw at both LOD0 & LOD1
    const em0 = h0.joints[spec.emissiveBone]?.buffers?.find((b) => b.materialKey === 'emissive_rune')?.vertexCount ?? 0;
    const em1 = h1.joints[spec.emissiveBone]?.buffers?.find((b) => b.materialKey === 'emissive_rune')?.vertexCount ?? 0;
    assert.ok(em0 >= spec.minEm0 && em1 >= spec.minEm1, `${entry.id} emissive_rune too low on ${spec.emissiveBone} (lod0=${em0}, lod1=${em1})`);

    if (entry.id === 'npc_out_cinder_ash_marauder_pyro') {
      const armLEm1 = h1.joints.arm_L?.buffers?.find((b) => b.materialKey === 'emissive_rune')?.vertexCount ?? 0;
      const armREm1 = h1.joints.arm_R?.buffers?.find((b) => b.materialKey === 'emissive_rune')?.vertexCount ?? 0;
      assert.ok(armLEm1 >= 16 && armREm1 >= 16, `Cinder Marauder pauldron ember vents missing at LOD1 (L=${armLEm1}, R=${armREm1})`);
    }

    const exprRes = validateExpressionSpec(entry.expressionSpec);
    assert.equal(exprRes.ok, true, `${entry.id} invalid expressionSpec: ${JSON.stringify(exprRes)}`);

    for (const action of [...entry.availableActions, 'talk', 'greet', 'nod', 'scan', 'taunt']) {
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

    const hAlt1 = entry.buildVisual({ lodLevel: 1, look: alt.look });
    assert.equal(hAlt1.bounds.min.y, 0, `${entry.id} alt LOD1 variant minY must be 0`);
    assert.equal(hAlt1.rawPruned, 0, `${entry.id} alt LOD1 variant rawPruned must be 0`);
    assert.ok(hAlt1.stats.drawCalls <= 14, `${entry.id} alt LOD1 variant drawCalls > 14`);
    hAlt1.dispose?.();

    h0.dispose?.();
    h1.dispose?.();
  }
});

test('static hygiene: zero three imports, zero fallback token, zero static fluids, zero legacy overrides, zero middots or emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'index.js',
    'outlawRigKit.js',
    'outlawsA.js',
    'outlawsB.js',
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

  const kitSrc = fs.readFileSync(path.join(PACK_DIR, 'outlawRigKit.js'), 'utf8');
  assert.equal(kitSrc.includes('new VoxelCraftGrid('), true, 'outlawRigKit must instantiate VoxelCraftGrid directly');
  assert.equal(kitSrc.includes('materialKeys:'), true, 'outlawRigKit must pass explicit materialKeys');

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/regional-outlaws-raiders-and-bounty-captains-pack.test.js'), 'utf8');
  assert.equal(selfSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
  assert.equal(FORBIDDEN_LEGACY_RE.test(selfSrc), false, 'test file must not contain disallowed legacy symbol');
});
