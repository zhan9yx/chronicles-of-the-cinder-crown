/**
 * @file tests/elemental-and-construct-guardians-pack.test.js
 * Contract, geometry, 6-connected topology, grounding, bounds drift, material,
 * animation, LOD1 survival, and static hygiene verification suite for
 * `pack_elemental_and_construct_guardians`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import pack, {
  ENTRIES,
  GUARDIAN_BIOME_LINKS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  VARIANT_MATRICES,
  validatePack,
} from '../src/content/packs/fauna/elemental_and_construct_guardians/index.js';
import { countSixConnectedComponents } from '../src/content/packs/fauna/elemental_and_construct_guardians/guardianRigHelper.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import {
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/elemental_and_construct_guardians');

const EXPECTED_IDS = Object.freeze([
  'crt_copperanvil_brass_clockwork_automaton',
  'crt_silverwoods_living_amber_treant_sentinel',
  'crt_frostgate_glacial_ice_golem',
  'crt_cinder_obsidian_magma_colossus',
]);

const EXPECTED_BIOMES = Object.freeze([
  'alpine_snowpeak',
  'terracotta_canyon',
  'volcanic_cinder_badlands',
  'whispering_forest',
]);

const EXPECTED_POLITIES = Object.freeze({
  crt_copperanvil_brass_clockwork_automaton: 'commonwealth_copperanvil',
  crt_silverwoods_living_amber_treant_sentinel: 'concord_emerald_bough',
  crt_frostgate_glacial_ice_golem: 'marches_ironthorn',
  crt_cinder_obsidian_magma_colossus: 'cinder_abyss_cult',
});

const EMOJI_RE = /\p{Extended_Pictographic}/u;
const SPACED_MIDDOT = ' \u00b7 ';
const THREE_IMPORT_RE = /(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"]three(?:\/[^'"]*)?['"]|\brequire\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)/;
const FORBIDDEN_PATTERN_RE = new RegExp(`_apply[A-Za-z0-9_]*Botw${'Clip'}|\\bHIGH_TIER_${'VARIANTS'}\\b`);

function assertFiniteTypedArray(arr, label) {
  assert.ok(arr && typeof arr.length === 'number' && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] must be finite (got ${arr[i]})`);
  }
}

test('pack metadata passes validateAssetPackDescriptor and exports GUARDIAN_BIOME_LINKS', async () => {
  assert.equal(PACK_ID, 'pack_elemental_and_construct_guardians');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(VARIANT_MATRICES).sort(), [...EXPECTED_IDS].sort());
  assert.deepEqual(Object.keys(GUARDIAN_BIOME_LINKS).sort(), [...EXPECTED_BIOMES]);

  const v1 = validateAssetPackDescriptor(pack);
  assert.equal(v1.ok, true, `validateAssetPackDescriptor failed: ${JSON.stringify(v1.errors, null, 2)}`);
  assert.equal(validatePack().ok, true);

  for (const [biome, links] of Object.entries(GUARDIAN_BIOME_LINKS)) {
    assert.equal(links.length, 1);
    const link = links[0];
    assert.equal(link.polityId, EXPECTED_POLITIES[link.assetId], `${biome} polity mismatch`);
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

  const loaded = await pack.load();
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 guardians pass grounding, <= 2% bounds drift, rawPruned === 0, drawCalls <= 12, explicit canonical materialKeys, LOD1 survival, and animations', () => {
  const semanticTable = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'docs/architecture_research/semantic_material_table.json'), 'utf8')
  );
  const canonicalKeys = new Set(semanticTable.materials.map((m) => m.key));
  const disallowedKey = 'matte_' + 'voxel';
  canonicalKeys.delete('unknown_solid');
  canonicalKeys.delete(disallowedKey);
  canonicalKeys.delete('water');
  canonicalKeys.delete('oil');
  canonicalKeys.delete('magma');

  for (const entry of ENTRIES) {
    assert.equal(entry.polityId, EXPECTED_POLITIES[entry.id]);

    const floatingBones0 = [];
    const floatingBones1 = [];
    const checkedMatGrids = [];
    const h0 = entry.buildVisual({
      lodLevel: 0,
      inspectGrid: (g, boneName) => {
        checkedMatGrids.push({ boneName, materialKeys: [...g.materialKeys] });
        assert.equal(g.materialKeys.includes(disallowedKey), false, `${entry.id}.${boneName} grid must not contain ${disallowedKey}`);
        for (const mk of g.materialKeys) {
          assert.ok(canonicalKeys.has(mk), `${entry.id}.${boneName} grid has non-canonical/forbidden material "${mk}"`);
        }
        const comps = countSixConnectedComponents(g);
        if (comps !== 1) floatingBones0.push(`${boneName}:${comps}`);
      },
    });
    const h1 = entry.buildVisual({
      lodLevel: 1,
      inspectMeshGrid: (g, boneName) => {
        const comps = countSixConnectedComponents(g);
        if (comps !== 1) floatingBones1.push(`${boneName}:${comps}`);
      },
    });

    assert.equal(checkedMatGrids.length, 10, `${entry.id} must have 10 articulated solid bones`);
    assert.deepEqual(floatingBones0, [], `${entry.id} LOD0 floating bones: ${floatingBones0.join(', ')}`);
    assert.deepEqual(floatingBones1, [], `${entry.id} LOD1 floating bones: ${floatingBones1.join(', ')}`);
    assert.equal(h0.stats.rawPruned, 0, `${entry.id} LOD0 rawPruned must be 0`);
    assert.equal(h1.stats.rawPruned, 0, `${entry.id} LOD1 rawPruned must be 0`);

    // Exact grounded minY === 0 within 0.005m at LOD0 and LOD1
    assert.ok(Math.abs(h0.bounds.min.y) <= 0.005, `${entry.id} LOD0 minY=${h0.bounds.min.y} > 0.005m`);
    assert.ok(Math.abs(h1.bounds.min.y) <= 0.005, `${entry.id} LOD1 minY=${h1.bounds.min.y} > 0.005m`);

    // Declared vs actual LOD0 bounds drift <= 2% on every axis
    for (const axis of ['x', 'y', 'z']) {
      const dSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const aSpan = h0.bounds.max[axis] - h0.bounds.min[axis];
      const driftPct = Math.abs((aSpan - dSpan) / dSpan) * 100;
      assert.ok(
        driftPct <= 2.0,
        `${entry.id} bounds ${axis}-axis drift ${driftPct.toFixed(2)}% > 2% (declared ${dSpan}, actual ${aSpan})`
      );
    }

    // Strict drawCalls <= 12 & crisp LOD1 reduction
    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 12, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls} > 12`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 12, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} > 12`);
    assert.ok(h0.stats.vertexCount > 10000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 must reduce vertices`);

    // Finite buffers + canonical materials + emissive_rune survival on BOTH torso and head at LOD0 & LOD1
    let bufCount = 0;
    const matsUsed = new Set();
    for (const [boneName, joint] of Object.entries(h0.joints)) {
      if (boneName === 'root') continue;
      assert.ok(Array.isArray(joint.buffers) && joint.buffers.length > 0, `${entry.id}.${boneName} missing buffers`);
      for (const buf of joint.buffers) {
        bufCount += 1;
        assert.ok(canonicalKeys.has(buf.materialKey), `${entry.id}.${boneName} disallowed material "${buf.materialKey}"`);
        matsUsed.add(buf.materialKey);
        assertFiniteTypedArray(buf.positions, `${entry.id}.${boneName}.${buf.materialKey}.positions`);
        assertFiniteTypedArray(buf.normals, `${entry.id}.${boneName}.${buf.materialKey}.normals`);
        assertFiniteTypedArray(buf.colors, `${entry.id}.${boneName}.${buf.materialKey}.colors`);
        assertFiniteTypedArray(buf.indices, `${entry.id}.${boneName}.${buf.materialKey}.indices`);
      }
    }
    for (const [boneName, joint] of Object.entries(h1.joints)) {
      if (boneName === 'root') continue;
      for (const buf of joint.buffers) {
        assertFiniteTypedArray(buf.positions, `${entry.id}.lod1.${boneName}.${buf.materialKey}.positions`);
      }
    }
    assert.equal(bufCount, h0.stats.drawCalls, `${entry.id} buffer count mismatch`);
    assert.ok(matsUsed.has('emissive_rune'), `${entry.id} must use emissive_rune`);
    for (const glowBone of ['torso', 'head']) {
      const e0 = h0.joints[glowBone].buffers.find((b) => b.materialKey === 'emissive_rune')?.vertexCount ?? 0;
      const e1 = h1.joints[glowBone].buffers.find((b) => b.materialKey === 'emissive_rune')?.vertexCount ?? 0;
      assert.ok(e0 >= 48 && e1 >= 12, `${entry.id}.${glowBone} emissive_rune LOD survival too low (lod0=${e0}, lod1=${e1})`);
    }
    assert.ok(matsUsed.size >= 3, `${entry.id} must use >= 3 canonical materials`);

    // FacialExpressionContract validation
    const exprRes = validateExpressionSpec(entry.expressionSpec);
    assert.equal(exprRes.ok, true, `${entry.id} invalid expressionSpec: ${JSON.stringify(exprRes)}`);

    // Exercise every animation action and verify finite joint transforms
    for (const action of entry.availableActions) {
      assert.equal(h0.animate(0.25, action, { actionElapsed: 0.25, attackElapsed: 0.25 }), true);
      assert.equal(h0.animate(0.75, action, { actionElapsed: 0.75, attackElapsed: 0.75 }), true);
      for (const [boneName, joint] of Object.entries(h0.joints)) {
        for (const k of ['x', 'y', 'z']) {
          assert.ok(Number.isFinite(joint.rotation[k]), `${entry.id}.${boneName}.${action} rotation.${k} non-finite`);
          assert.ok(Number.isFinite(joint.position[k]), `${entry.id}.${boneName}.${action} position.${k} non-finite`);
        }
      }
    }

    h0.dispose();
    h1.dispose();
    assert.equal(h0.isDisposed(), true);
  }
});

test('static hygiene: zero three imports, zero matte fallback, zero static fluids, zero disallowed legacy symbols, zero middots or emoji', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));
  assert.equal(files.length, 4);

  const disallowedMat = 'matte_' + 'voxel';
  const fluidWater = `'${'water'}'`;
  const fluidOil = `'${'oil'}'`;
  const fluidMagma = `'${'magma'}'`;
  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    const rel = path.relative(REPO_ROOT, file);
    assert.equal(THREE_IMPORT_RE.test(src), false, `${rel} must not import three`);
    assert.equal(FORBIDDEN_PATTERN_RE.test(src), false, `${rel} contains disallowed legacy override symbol`);
    assert.equal(src.includes(disallowedMat), false, `${rel} must not reference ${disallowedMat}`);
    assert.equal(src.includes(fluidWater), false, `${rel} must not reference static fluid water`);
    assert.equal(src.includes(fluidOil), false, `${rel} must not reference static fluid oil`);
    assert.equal(src.includes(fluidMagma), false, `${rel} must not reference static fluid magma`);
    assert.equal(src.includes(SPACED_MIDDOT), false, `${rel} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${rel} must not contain Unicode emoji`);
  }

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/elemental-and-construct-guardians-pack.test.js'), 'utf8');
  assert.equal(selfSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
  assert.equal(FORBIDDEN_PATTERN_RE.test(selfSrc), false, 'test file must not contain disallowed legacy override symbol');
});
