/**
 * @file tests/faction-drow-and-sunken-bell-pack.test.js
 * Contract, geometry, bone-hierarchy, material, grounding, anti-duplication,
 * and text-hygiene test suite for `pack_faction_drow_and_sunken_bell`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import pack, {
  ENTRIES,
  FACTION_ROSTER_LINKS,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  VARIANT_MATRICES,
} from '../src/content/packs/fauna/faction_drow_and_sunken_bell/index.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import { CONTRACT_VERSION } from '../src/contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../src/registry/PolymorphicBaseClasses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/faction_drow_and_sunken_bell');

const EXPECTED_IDS = Object.freeze([
  'cfam_drow_underdark_scout',
  'cfam_drow_house_blademaster',
  'cfam_drow_matron_weaver',
  'cfam_sunken_bell_penitent',
  'cfam_sunken_bell_censer_monk',
  'cfam_sunken_bell_drowned_warden',
]);

const REQUIRED_BONES = Object.freeze([
  'root',
  'pelvis',
  'spine',
  'chest',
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

const EMOJI_RE = /\p{Extended_Pictographic}/u;
const SPACED_MIDDOT = ' \u00b7 ';
const THREE_IMPORT_RE = /(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"]three(?:\/[^'"]*)?['"]|\brequire\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)/;
const FORBIDDEN_ANTI_DUP_RE = /_apply[A-Za-z0-9_]*BotwClip|\bHIGH_TIER_VARIANTS\b/;

function collectPackNodes(rootNode) {
  const out = [];
  const walk = (node) => {
    if (!node) return;
    out.push(node);
    for (const child of node.children || []) walk(child);
  };
  walk(rootNode);
  return out;
}

function assertFiniteTypedArray(arr, label) {
  assert.ok(arr && typeof arr.length === 'number' && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] must be finite (got ${arr[i]})`);
  }
}

function countSixConnectedComponents(grid) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = grid;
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
        queue[tail] = idx - 1;
        tail += 1;
      }
      if (x + 1 < dimX && cells[idx + 1] && !visited[idx + 1]) {
        visited[idx + 1] = 1;
        queue[tail] = idx + 1;
        tail += 1;
      }
      if (z > 0 && cells[idx - _strideZ] && !visited[idx - _strideZ]) {
        visited[idx - _strideZ] = 1;
        queue[tail] = idx - _strideZ;
        tail += 1;
      }
      if (z + 1 < dimZ && cells[idx + _strideZ] && !visited[idx + _strideZ]) {
        visited[idx + _strideZ] = 1;
        queue[tail] = idx + _strideZ;
        tail += 1;
      }
      if (y > 0 && cells[idx - _strideY] && !visited[idx - _strideY]) {
        visited[idx - _strideY] = 1;
        queue[tail] = idx - _strideY;
        tail += 1;
      }
      if (y + 1 < dimY && cells[idx + _strideY] && !visited[idx + _strideY]) {
        visited[idx + _strideY] = 1;
        queue[tail] = idx + _strideY;
        tail += 1;
      }
    }
  }
  return components;
}

test('pack metadata, exports, and FACTION_ROSTER_LINKS contract', async () => {
  assert.equal(PACK_ID, 'pack_faction_drow_and_sunken_bell');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual([...PACK_BASE_CLASSES_USED], ['ArticulatedCreatureSculptBase']);
  assert.deepEqual(ENTRIES.map((e) => e.id), [...EXPECTED_IDS]);
  assert.deepEqual(Object.keys(VARIANT_MATRICES).sort(), [...EXPECTED_IDS].sort());
  assert.deepEqual(Object.keys(FACTION_ROSTER_LINKS).sort(), [...EXPECTED_IDS].sort());

  for (const id of EXPECTED_IDS) {
    const link = FACTION_ROSTER_LINKS[id];
    assert.ok(link.faction === 'drow_underdark_raiders' || link.faction === 'sunken_bell_scourge');
    assert.ok([1, 2, 3].includes(link.tier));
    assert.ok(Array.isArray(link.subBiomes) && link.subBiomes.length >= 2);
    assert.ok(Array.isArray(link.recommendedWeapons) && link.recommendedWeapons.length >= 1);
    assert.equal(typeof link.aiSpecies, 'string');
    assert.ok(link.aiSpecies.length > 0);
  }

  // Test load() & registerInto() lifecycle cleanly without touching any shared global registry
  const registered = [];
  const fakeRegistry = {
    registerCreatureSculpt(inst) {
      assert.ok(inst instanceof ArticulatedCreatureSculptBase);
      registered.push(inst.id);
    },
  };
  assert.equal(pack.registerInto(fakeRegistry), 6);
  assert.deepEqual(registered, [...EXPECTED_IDS]);

  const loaded = await pack.load();
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 6);
  loaded.dispose();
});

test('all 6 archetypes build cleanly with valid bones, grounding, finite buffers, drawCalls <= 16, zero matte_voxel, and zero floating components', () => {
  const semanticTable = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'docs/architecture_research/semantic_material_table.json'), 'utf8')
  );
  const canonicalKeys = new Set(semanticTable.materials.map((m) => m.key));
  canonicalKeys.delete('matte_voxel');
  canonicalKeys.delete('unknown_solid');

  for (const entry of ENTRIES) {
    const floatingBones = [];
    const h0 = entry.build({
      lodLevel: 0,
      inspectGrid: (g, boneName) => {
        const comps = countSixConnectedComponents(g);
        if (comps > 1) floatingBones.push(`${boneName}:${comps}`);
      },
    });
    const h1 = entry.build({ lodLevel: 1 });

    // Zero floating voxel components per bone
    assert.deepEqual(floatingBones, [], `${entry.id} has disconnected voxel components: ${floatingBones.join(', ')}`);

    // Height & exact grounding across LOD0 and LOD1
    const height0 = h0.bounds.max.y - h0.bounds.min.y;
    assert.ok(Math.abs(h0.bounds.min.y) <= 0.005, `${entry.id} LOD0 yMin=${h0.bounds.min.y} must be near 0`);
    assert.ok(Math.abs(h1.bounds.min.y) <= 0.005, `${entry.id} LOD1 yMin=${h1.bounds.min.y} must be near 0`);
    assert.ok(height0 >= 1.72 && height0 <= 1.95, `${entry.id} height ${height0}m must be within 1.72..1.95m`);

    // Declared vs measured bounds drift <= 8%
    for (const axis of ['x', 'y', 'z']) {
      const dSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const aSpan = h0.bounds.max[axis] - h0.bounds.min[axis];
      const driftPct = Math.abs((aSpan - dSpan) / dSpan) * 100;
      assert.ok(driftPct <= 8.0, `${entry.id} bounds ${axis}-axis drift ${driftPct.toFixed(2)}% exceeds 8%`);
    }

    // Draw call & vertex budgets
    assert.ok(h0.stats.drawCalls <= 16, `${entry.id} drawCalls=${h0.stats.drawCalls} exceeds 16`);
    assert.ok(h1.stats.drawCalls <= 16, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} exceeds 16`);
    assert.ok(h0.stats.vertexCount > 0 && h0.stats.vertexCount <= 80000, `${entry.id} LOD0 verts=${h0.stats.vertexCount}`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 must reduce vertices`);

    // Bone hierarchy check
    const nodes = collectPackNodes(h0.object3D || h0.root || h0);
    const boneNames = new Set(nodes.map((n) => n.name));
    for (const reqBone of REQUIRED_BONES) {
      assert.ok(boneNames.has(reqBone), `${entry.id} missing required bone "${reqBone}"`);
    }

    // Buffer finiteness & strict canonical semantic material enforcement
    let bufferCount = 0;
    for (const node of nodes) {
      for (const buf of node.buffers || []) {
        bufferCount += 1;
        assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} bone ${node.name} emitted matte_voxel`);
        assert.ok(
          canonicalKeys.has(buf.materialKey),
          `${entry.id} bone ${node.name} uses non-canonical material "${buf.materialKey}"`
        );
        assertFiniteTypedArray(buf.positions, `${entry.id}.${node.name}.${buf.materialKey}.positions`);
        assertFiniteTypedArray(buf.normals, `${entry.id}.${node.name}.${buf.materialKey}.normals`);
        assertFiniteTypedArray(buf.colors, `${entry.id}.${node.name}.${buf.materialKey}.colors`);
      }
    }
    assert.equal(bufferCount, h0.stats.drawCalls, `${entry.id} buffer count must equal stats.drawCalls`);

    // FacialExpressionContract validation
    const exprRes = validateExpressionSpec(entry.expressionSpec);
    assert.equal(exprRes.ok, true, `${entry.id} invalid expressionSpec: ${JSON.stringify(exprRes)}`);

    // Exercise animation clips without throwing or producing NaN bone transforms
    for (const action of entry.availableActions) {
      h0.animate(0.25, action);
      h0.animate(0.65, action);
      for (const node of nodes) {
        for (const k of ['x', 'y', 'z']) {
          assert.ok(Number.isFinite(node.rotation[k]), `${entry.id} ${action} ${node.name}.rotation.${k} non-finite`);
          assert.ok(Number.isFinite(node.position[k]), `${entry.id} ${action} ${node.name}.position.${k} non-finite`);
        }
      }
    }

    // Clean disposal
    if (typeof h0.dispose === 'function') h0.dispose();
    if (typeof h1.dispose === 'function') h1.dispose();
  }
});

test('static hygiene: zero three imports, zero matte_voxel, zero _apply*BotwClip/HIGH_TIER_VARIANTS, zero middots/emoji', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));
  const selfFile = path.join(REPO_ROOT, 'tests/faction-drow-and-sunken-bell-pack.test.js');
  assert.ok(files.length >= 4);

  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    const rel = path.relative(REPO_ROOT, file);
    assert.equal(THREE_IMPORT_RE.test(src), false, `${rel} must not import three`);
    assert.equal(FORBIDDEN_ANTI_DUP_RE.test(src), false, `${rel} contains forbidden _apply*BotwClip or HIGH_TIER_VARIANTS`);
    assert.equal(src.includes('matte_voxel'), false, `${rel} must not reference matte_voxel`);
    assert.equal(src.includes(SPACED_MIDDOT), false, `${rel} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${rel} must not contain Unicode emoji`);
  }

  const testSrc = fs.readFileSync(selfFile, 'utf8');
  assert.equal(testSrc.includes(SPACED_MIDDOT), false, 'test file must not contain spaced middot');
  assert.equal(EMOJI_RE.test(testSrc), false, 'test file must not contain Unicode emoji');
});
