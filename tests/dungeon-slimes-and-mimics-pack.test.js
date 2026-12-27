/**
 * @file tests/dungeon-slimes-and-mimics-pack.test.js
 * Contract, geometry, connectivity, grounding, material, animation, and static
 * hygiene verification suite for `pack_dungeon_slimes_and_mimics`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import pack, {
  DUNGEON_MONSTER_LINKS,
  ENTRIES,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  VARIANT_MATRICES,
} from '../src/content/packs/fauna/dungeon_slimes_and_mimics/index.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import {
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/dungeon_slimes_and_mimics');

const EXPECTED_IDS = Object.freeze([
  'cfam_dng_treasure_chest_mimic',
  'cfam_dng_amber_gel_cube_slime',
  'cfam_dng_stone_gargoyle_percher',
  'cfam_dng_floating_eye_observer',
]);

const EXPECTED_BIOMES = Object.freeze([
  'cinder_charred_thicket',
  'deepwell_salt_karst_darkriver',
  'mistfen_willow_mire',
  'underdark_mycelium_cavern',
]);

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

function countSixConnectedComponents(grid) {
  const { dimX, dimZ, cells, _strideY, _strideZ } = grid;
  const visited = new Uint8Array(cells.length);
  const queue = new Int32Array(cells.length);
  let components = 0;
  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || visited[i]) continue;
    components += 1;
    let head = 0;
    let tail = 0;
    queue[tail] = i;
    tail += 1;
    visited[i] = 1;
    while (head < tail) {
      const idx = queue[head];
      head += 1;
      const y = Math.floor(idx / _strideY);
      const rem = idx - y * _strideY;
      const z = Math.floor(rem / _strideZ);
      const x = rem - z * _strideZ;
      if (x > 0 && cells[idx - 1] && !visited[idx - 1]) {
        visited[idx - 1] = 1;
        queue[tail++] = idx - 1;
      }
      if (x + 1 < dimX && cells[idx + 1] && !visited[idx + 1]) {
        visited[idx + 1] = 1;
        queue[tail++] = idx + 1;
      }
      if (z > 0 && cells[idx - _strideZ] && !visited[idx - _strideZ]) {
        visited[idx - _strideZ] = 1;
        queue[tail++] = idx - _strideZ;
      }
      if (z + 1 < dimZ && cells[idx + _strideZ] && !visited[idx + _strideZ]) {
        visited[idx + _strideZ] = 1;
        queue[tail++] = idx + _strideZ;
      }
      if (y > 0 && cells[idx - _strideY] && !visited[idx - _strideY]) {
        visited[idx - _strideY] = 1;
        queue[tail++] = idx - _strideY;
      }
      if (idx + _strideY < cells.length && cells[idx + _strideY] && !visited[idx + _strideY]) {
        visited[idx + _strideY] = 1;
        queue[tail++] = idx + _strideY;
      }
    }
  }
  return components;
}

test('pack metadata passes validateAssetPackDescriptor and exports DUNGEON_MONSTER_LINKS', async () => {
  assert.equal(PACK_ID, 'pack_dungeon_slimes_and_mimics');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(VARIANT_MATRICES).sort(), [...EXPECTED_IDS].sort());
  assert.deepEqual(Object.keys(DUNGEON_MONSTER_LINKS).sort(), [...EXPECTED_BIOMES]);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `validateAssetPackDescriptor failed: ${JSON.stringify(validation.errors, null, 2)}`
  );

  assert.deepEqual(DUNGEON_MONSTER_LINKS.underdark_mycelium_cavern.map((l) => l.assetId), [
    'cfam_dng_floating_eye_observer',
  ]);
  assert.deepEqual(DUNGEON_MONSTER_LINKS.deepwell_salt_karst_darkriver.map((l) => l.assetId), [
    'cfam_dng_treasure_chest_mimic',
  ]);
  assert.deepEqual(DUNGEON_MONSTER_LINKS.mistfen_willow_mire.map((l) => l.assetId), [
    'cfam_dng_amber_gel_cube_slime',
  ]);
  assert.deepEqual(DUNGEON_MONSTER_LINKS.cinder_charred_thicket.map((l) => l.assetId), [
    'cfam_dng_stone_gargoyle_percher',
  ]);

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
  loaded.dispose();
});

test('all 4 dungeon monsters satisfy grounding, bounds drift <= 8%, 0 floating components, drawCalls <= 18, finite buffers & animations', () => {
  const semanticTable = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'docs/architecture_research/semantic_material_table.json'), 'utf8')
  );
  const canonicalKeys = new Set(semanticTable.materials.map((m) => m.key));
  canonicalKeys.delete('unknown_solid');
  canonicalKeys.delete('magma');
  canonicalKeys.delete('water');
  const disallowedKey = 'matte_' + 'voxel';
  canonicalKeys.delete(disallowedKey);

  for (const entry of ENTRIES) {
    const floatingBones0 = [];
    const floatingBones1 = [];
    const h0 = entry.buildVisual({
      lodLevel: 0,
      inspectGrid: (g, boneName) => {
        const comps = countSixConnectedComponents(g);
        if (comps > 1) floatingBones0.push(`${boneName}:${comps}`);
      },
    });
    const h1 = entry.buildVisual({
      lodLevel: 1,
      inspectMeshGrid: (g, boneName) => {
        const comps = countSixConnectedComponents(g);
        if (comps > 1) floatingBones1.push(`${boneName}:${comps}`);
      },
    });

    assert.deepEqual(floatingBones0, [], `${entry.id} LOD0 has floating components: ${floatingBones0.join(', ')}`);
    assert.deepEqual(floatingBones1, [], `${entry.id} LOD1 has floating components: ${floatingBones1.join(', ')}`);

    // Grounded exact yMin === 0 at both LOD0 & LOD1
    assert.equal(Math.abs(h0.bounds.min.y) < 1e-6, true, `${entry.id} LOD0 yMin=${h0.bounds.min.y} must be 0`);
    assert.equal(Math.abs(h1.bounds.min.y) < 1e-6, true, `${entry.id} LOD1 yMin=${h1.bounds.min.y} must be 0`);

    // Declared vs actual LOD0 bounds drift <= 8% on every axis
    for (const axis of ['x', 'y', 'z']) {
      const dSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const aSpan = h0.bounds.max[axis] - h0.bounds.min[axis];
      const driftPct = Math.abs((aSpan - dSpan) / dSpan) * 100;
      assert.ok(driftPct <= 8.0, `${entry.id} bounds ${axis}-axis drift ${driftPct.toFixed(2)}% > 8% (declared ${dSpan}, actual ${aSpan})`);
    }

    // Draw call & vertex checks across LOD0 & LOD1
    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 18, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls} > 18`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 18, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} > 18`);
    assert.ok(h0.stats.vertexCount > 4000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 must reduce vertices`);

    // Verify every buffer across all joints
    let bufCount = 0;
    const matsUsed = new Set();
    for (const [boneName, joint] of Object.entries(h0.joints)) {
      if (boneName === 'root') continue;
      assert.ok(Array.isArray(joint.buffers) && joint.buffers.length > 0, `${entry.id}.${boneName} missing buffers`);
      for (const buf of joint.buffers) {
        bufCount += 1;
        assert.notEqual(buf.materialKey, disallowedKey, `${entry.id}.${boneName} must not use ${disallowedKey}`);
        assert.ok(canonicalKeys.has(buf.materialKey), `${entry.id}.${boneName} non-canonical/forbidden material "${buf.materialKey}"`);
        matsUsed.add(buf.materialKey);
        assertFiniteTypedArray(buf.positions, `${entry.id}.${boneName}.${buf.materialKey}.positions`);
        assertFiniteTypedArray(buf.normals, `${entry.id}.${boneName}.${buf.materialKey}.normals`);
        assertFiniteTypedArray(buf.colors, `${entry.id}.${boneName}.${buf.materialKey}.colors`);
        assertFiniteTypedArray(buf.indices, `${entry.id}.${boneName}.${buf.materialKey}.indices`);
      }
    }
    assert.equal(bufCount, h0.stats.drawCalls, `${entry.id} buffer count mismatch`);
    assert.ok(matsUsed.size >= 3, `${entry.id} must use at least 3 distinct canonical materials (got ${[...matsUsed].join(', ')})`);

    // Validate FacialExpressionContract
    const exprRes = validateExpressionSpec(entry.expressionSpec);
    assert.equal(exprRes.ok, true, `${entry.id} invalid expressionSpec: ${JSON.stringify(exprRes)}`);

    // Exercise every declared animation action & check finite bone transforms
    for (const action of entry.availableActions) {
      h0.animate(0.25, action, { actionElapsed: 0.25, attackElapsed: 0.25 });
      h0.animate(0.65, action, { actionElapsed: 0.65, attackElapsed: 0.65 });
      for (const [boneName, joint] of Object.entries(h0.joints)) {
        for (const k of ['x', 'y', 'z']) {
          assert.ok(Number.isFinite(joint.rotation[k]), `${entry.id}.${boneName} ${action} rotation.${k} non-finite`);
          assert.ok(Number.isFinite(joint.position[k]), `${entry.id}.${boneName} ${action} position.${k} non-finite`);
        }
      }
    }

    h0.dispose?.();
    h1.dispose?.();
  }
});

test('static hygiene: zero three imports, zero disallowed legacy symbols, zero magma/water mat, zero middots or emoji', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));
  assert.equal(files.length, 5);

  const disallowedMat = 'matte_' + 'voxel';
  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    const rel = path.relative(REPO_ROOT, file);
    assert.equal(THREE_IMPORT_RE.test(src), false, `${rel} must not import three`);
    assert.equal(FORBIDDEN_PATTERN_RE.test(src), false, `${rel} contains disallowed legacy override symbol`);
    assert.equal(src.includes(disallowedMat), false, `${rel} must not reference ${disallowedMat}`);
    assert.equal(src.includes("'magma'"), false, `${rel} must use emissive_rune instead of magma`);
    assert.equal(src.includes("'water'"), false, `${rel} must not use water material`);
    assert.equal(src.includes(SPACED_MIDDOT), false, `${rel} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${rel} must not contain Unicode emoji`);
  }

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/dungeon-slimes-and-mimics-pack.test.js'), 'utf8');
  assert.equal(selfSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
});
