/**
 * @file tests/wildland-raider-specialists-pack.test.js
 * Contract, geometry, connectivity, grounding, material, bone-rig, animation,
 * and static hygiene verification suite for `pack_wildland_raider_specialists`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import pack, {
  ENTRIES,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  SPECIALIST_ROLE_LINKS,
  VARIANT_MATRICES,
} from '../src/content/packs/fauna/wildland_raider_specialists/index.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import {
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/wildland_raider_specialists');

const EXPECTED_IDS = Object.freeze([
  'cfam_goblin_bombardier_sapper',
  'cfam_orc_war_drummer_herald',
  'cfam_boarfolk_mud_shaman_elder',
  'cfam_bandit_frost_highwayman_captain',
]);

const EXPECTED_ROLES = Object.freeze({
  cfam_goblin_bombardier_sapper: { campRole: 'FireBomber', roleId: 'fire_bomber', camp: 'goblin_watchtower_camp' },
  cfam_orc_war_drummer_herald: { campRole: 'Drummer', roleId: 'drummer', camp: 'orc_rib_palisade_warcamp' },
  cfam_boarfolk_mud_shaman_elder: { campRole: 'Shaman', roleId: 'shaman', camp: 'boarfolk_mud_stockade' },
  cfam_bandit_frost_highwayman_captain: { campRole: 'Chief', roleId: 'chief', camp: 'bandit_ruined_watchpost' },
});

const HUMANOID_BONES_12 = Object.freeze([
  'pelvis',
  'torso',
  'neck',
  'head',
  'arm_L_upper',
  'arm_R_upper',
  'arm_L_lower',
  'arm_R_lower',
  'leg_L_upper',
  'leg_R_upper',
  'leg_L_lower',
  'leg_R_lower',
]);

const EMISSIVE_REQUIRED_IDS = new Set([
  'cfam_goblin_bombardier_sapper',
  'cfam_boarfolk_mud_shaman_elder',
]);

const EMOJI_RE = /\p{Extended_Pictographic}/u;
const SPACED_MIDDOT = ' \u00b7 ';
const THREE_IMPORT_RE = /(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"]three(?:\/[^'"]*)?['"]|\brequire\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)/;
const LEGACY_OVERRIDE_RE = new RegExp(`_apply[A-Za-z0-9_]*Botw${'Clip'}|\\bHIGH_TIER_${'VARIANTS'}\\b`);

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

test('pack metadata passes validateAssetPackDescriptor and exports SPECIALIST_ROLE_LINKS', async () => {
  assert.equal(PACK_ID, 'pack_wildland_raider_specialists');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(VARIANT_MATRICES).sort(), [...EXPECTED_IDS].sort());
  assert.deepEqual(Object.keys(SPECIALIST_ROLE_LINKS).sort(), [...EXPECTED_IDS].sort());

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `validateAssetPackDescriptor failed: ${JSON.stringify(validation.errors, null, 2)}`
  );

  for (const id of EXPECTED_IDS) {
    const link = SPECIALIST_ROLE_LINKS[id];
    const exp = EXPECTED_ROLES[id];
    assert.equal(link.assetId, id);
    assert.equal(link.campRole, exp.campRole);
    assert.equal(link.roleId, exp.roleId);
    assert.equal(link.campTemplates.includes(exp.camp), true);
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
  loaded.dispose();
});

test('all 4 camp specialists pass grounding, bounds drift <= 8%, 0 floating components, drawCalls <= 18, 12-bone rig & finite animation', () => {
  const semanticTable = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'docs/architecture_research/semantic_material_table.json'), 'utf8')
  );
  const canonicalKeys = new Set(semanticTable.materials.map((m) => m.key));
  canonicalKeys.delete('unknown_solid');
  canonicalKeys.delete('magma');
  canonicalKeys.delete('water');
  const matteKey = 'matte_' + 'voxel';
  canonicalKeys.delete(matteKey);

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

    // Exact grounding minY === 0 at both LOD0 & LOD1
    assert.equal(Math.abs(h0.bounds.min.y) < 1e-6, true, `${entry.id} LOD0 yMin=${h0.bounds.min.y} must be 0`);
    assert.equal(Math.abs(h1.bounds.min.y) < 1e-6, true, `${entry.id} LOD1 yMin=${h1.bounds.min.y} must be 0`);

    // Declared vs actual LOD0 bounds drift <= 8% on every axis
    for (const axis of ['x', 'y', 'z']) {
      const dSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const aSpan = h0.bounds.max[axis] - h0.bounds.min[axis];
      const driftPct = Math.abs((aSpan - dSpan) / dSpan) * 100;
      assert.ok(
        driftPct <= 8.0,
        `${entry.id} bounds ${axis}-axis drift ${driftPct.toFixed(2)}% > 8% (declared ${dSpan.toFixed(3)}, actual ${aSpan.toFixed(3)})`
      );
    }

    // Draw-call & vertex budgets
    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 18, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls} > 18`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 18, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} > 18`);
    assert.ok(h0.stats.vertexCount > 4000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 must reduce vertices`);

    // 12-bone humanoid rig compatibility with creature_animator.gd
    const boneNames = Object.keys(h0.joints).filter((b) => b !== 'root');
    assert.equal(boneNames.length, 12, `${entry.id} expected 12 articulated bones, got ${boneNames.length}`);
    for (const b of HUMANOID_BONES_12) {
      assert.ok(h0.joints[b], `${entry.id} missing humanoid bone ${b}`);
    }

    // Buffer finiteness & canonical non-matte material audit
    let bufCount = 0;
    const matsUsed = new Set();
    for (const boneName of HUMANOID_BONES_12) {
      const joint = h0.joints[boneName];
      assert.ok(Array.isArray(joint.buffers) && joint.buffers.length > 0, `${entry.id}.${boneName} missing buffers`);
      for (const buf of joint.buffers) {
        bufCount += 1;
        assert.ok(canonicalKeys.has(buf.materialKey), `${entry.id}.${boneName} non-canonical material "${buf.materialKey}"`);
        matsUsed.add(buf.materialKey);
        assertFiniteTypedArray(buf.positions, `${entry.id}.${boneName}.${buf.materialKey}.positions`);
        assertFiniteTypedArray(buf.normals, `${entry.id}.${boneName}.${buf.materialKey}.normals`);
        assertFiniteTypedArray(buf.colors, `${entry.id}.${boneName}.${buf.materialKey}.colors`);
        assertFiniteTypedArray(buf.indices, `${entry.id}.${boneName}.${buf.materialKey}.indices`);
      }
    }
    assert.equal(bufCount, h0.stats.drawCalls, `${entry.id} buffer count mismatch`);
    assert.ok(matsUsed.size >= 5, `${entry.id} must use at least 5 distinct canonical materials (got ${[...matsUsed].join(', ')})`);
    if (EMISSIVE_REQUIRED_IDS.has(entry.id)) {
      assert.ok(matsUsed.has('emissive_rune'), `${entry.id} must use emissive_rune for signature glow`);
    }

    const exprRes = validateExpressionSpec(entry.expressionSpec);
    assert.equal(exprRes.ok, true, `${entry.id} invalid expressionSpec: ${JSON.stringify(exprRes)}`);

    // Exercise every declared animation action & confirm finite transforms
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

test('static hygiene: zero three imports, zero disallowed legacy symbols, zero matte/magma/water mats, zero middots or emoji', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));
  assert.equal(files.length, 5);

  const matteKey = 'matte_' + 'voxel';
  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    const rel = path.relative(REPO_ROOT, file);
    assert.equal(THREE_IMPORT_RE.test(src), false, `${rel} must not import three`);
    assert.equal(LEGACY_OVERRIDE_RE.test(src), false, `${rel} contains disallowed legacy override symbol`);
    assert.equal(src.includes(matteKey), false, `${rel} must not reference ${matteKey}`);
    assert.equal(src.includes("'magma'"), false, `${rel} must not reference magma`);
    assert.equal(src.includes("'water'"), false, `${rel} must not reference water`);
    assert.equal(src.includes(SPACED_MIDDOT), false, `${rel} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${rel} must not contain Unicode emoji`);
  }

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/wildland-raider-specialists-pack.test.js'), 'utf8');
  assert.equal(selfSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
});
