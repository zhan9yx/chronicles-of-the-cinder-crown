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
  VARIANT_MATRICES,
  WAR_BEAST_LAIR_LINKS,
} from '../src/content/packs/fauna/faction_war_beasts/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/faction_war_beasts');
const SEMANTIC_TABLE = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'docs/architecture_research/semantic_material_table.json'), 'utf8')
);
const CANONICAL_MAT_KEYS = new Set(SEMANTIC_TABLE.materials.map((m) => m.key));
const EXPECTED_IDS = [
  'cfam_orc_war_direboar',
  'cfam_goblin_armored_cave_wolf',
  'cfam_drow_chitin_riding_lizard',
  'cfam_cinder_obsidian_hound',
];
const REQUIRED_QUADRUPED_BONES = [
  'root',
  'hips',
  'spine',
  'chest',
  'neck',
  'head',
  'tail_0',
  'tail_1',
  'leg_FL_upper',
  'leg_FL_lower',
  'leg_FR_upper',
  'leg_FR_lower',
  'leg_BL_upper',
  'leg_BL_lower',
  'leg_BR_upper',
  'leg_BR_lower',
];
const SPACED_MIDDOT_RE = new RegExp(' \\u00b7 ');
const EMOJI_RE = /\p{Extended_Pictographic}/u;

function assertFiniteTypedArray(arr, label) {
  assert.ok(arr && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] must be finite (got ${arr[i]})`);
  }
}

function stripJsComments(source) {
  return String(source || '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

function countFloatingIslands6(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const strideY = dimX * dimZ;
  const visited = new Uint8Array(cells.length);
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  let components = 0;
  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || visited[i]) continue;
    components += 1;
    const queue = [i];
    visited[i] = 1;
    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      const cy = Math.floor(cur / strideY);
      const rem = cur - cy * strideY;
      const cz = Math.floor(rem / dimX);
      const cx = rem - cz * dimX;
      for (const [dx, dy, dz] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        const nz = cz + dz;
        if (nx < 0 || nx >= dimX || ny < 0 || ny >= dimY || nz < 0 || nz >= dimZ) continue;
        const ni = ny * strideY + nz * dimX + nx;
        if (cells[ni] && !visited[ni]) {
          visited[ni] = 1;
          queue.push(ni);
        }
      }
    }
  }
  return Math.max(0, components - 1);
}

test('pack_faction_war_beasts exports canonical pack metadata and lair links', () => {
  assert.equal(PACK_ID, 'pack_faction_war_beasts');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.deepEqual(PACK_BASE_CLASSES_USED, ['ArticulatedCreatureSculptBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(pack.packId, PACK_ID);
  assert.equal(ENTRIES.length, 4);
  assert.deepEqual(ENTRIES.map((e) => e.id), EXPECTED_IDS);

  for (const id of EXPECTED_IDS) {
    const link = WAR_BEAST_LAIR_LINKS[id];
    assert.ok(link, `Missing WAR_BEAST_LAIR_LINKS entry for ${id}`);
    assert.ok(link.faction, `Missing faction in link for ${id}`);
    assert.ok(Array.isArray(link.campTemplates) && link.campTemplates.length > 0, `Missing campTemplates for ${id}`);
    assert.ok(Array.isArray(link.subBiomes) && link.subBiomes.length > 0, `Missing subBiomes for ${id}`);
    assert.ok(Array.isArray(VARIANT_MATRICES[id]) && VARIANT_MATRICES[id].length >= 1, `Missing variants for ${id}`);
  }
  assert.equal(WAR_BEAST_LAIR_LINKS.cfam_orc_war_direboar.faction, 'orc_redfang');
  assert.ok(WAR_BEAST_LAIR_LINKS.cfam_drow_chitin_riding_lizard.campTemplates.includes('drow_underdark_watch_camp'));
  assert.ok(WAR_BEAST_LAIR_LINKS.cfam_cinder_obsidian_hound.subBiomes.includes('cinder_charred_thicket'));
});

test('all war-beast pack sources are pure JS, zero three imports, zero deprecated clips, zero hygiene defects', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.equal(files.length, 5);
  for (const file of files) {
    const raw = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    const code = stripJsComments(raw);
    assert.doesNotMatch(code, /from\s+['"]three['"]/, `${file} must not import three`);
    assert.doesNotMatch(code, /_apply[A-Za-z0-9_]*BotwClip/, `${file} must not contain _apply*BotwClip`);
    assert.doesNotMatch(code, /\bHIGH_TIER_VARIANTS\b/, `${file} must not contain HIGH_TIER_VARIANTS`);
    assert.doesNotMatch(code, /\bmatte_voxel\b/, `${file} must not reference matte_voxel`);
    assert.equal(SPACED_MIDDOT_RE.test(raw), false, `${file} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(raw), false, `${file} must not contain Unicode emoji`);
  }
});

test('all 4 war-beasts build cleanly at LOD0 & LOD1 with grounded yMin=0, 0 floating voxels, drawCalls<=18, finite buffers, and valid quadruped hierarchy', () => {
  for (const entry of ENTRIES) {
    for (const lodLevel of [0, 1]) {
      const floatingReport = [];
      const h = entry.buildVisual({
        lodLevel,
        inspectGrid(grid, boneName) {
          if (lodLevel === 0) {
            const islands = countFloatingIslands6(grid);
            if (islands > 0) floatingReport.push(`${boneName}:${islands}`);
          }
        },
      });
      assert.ok(h && h.joints && h.stats && h.bounds, `${entry.id} LOD${lodLevel} must return a complete rig handle`);
      assert.deepEqual(floatingReport, [], `${entry.id} LOD0 has floating 6-connected islands: ${floatingReport.join(', ')}`);
      assert.ok(h.stats.drawCalls > 0 && h.stats.drawCalls <= 18, `${entry.id} LOD${lodLevel} drawCalls=${h.stats.drawCalls} exceeds 18`);
      assert.ok(Math.abs(h.bounds.min.y) < 1e-6, `${entry.id} LOD${lodLevel} must be grounded at yMin=0 (got ${h.bounds.min.y})`);
      assert.ok(h.stats.vertexCount > 2000 && h.stats.vertexCount <= entry.budget.maxVertices, `${entry.id} LOD${lodLevel} vertexCount=${h.stats.vertexCount} out of budget [2000, ${entry.budget.maxVertices}]`);
      for (const axis of ['x', 'y', 'z']) {
        const refSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
        const actSpan = h.bounds.max[axis] - h.bounds.min[axis];
        assert.ok(Math.abs(actSpan - refSpan) <= refSpan * 0.08, `${entry.id} LOD${lodLevel} ${axis}-span drift > 8% (${actSpan.toFixed(3)} vs ${refSpan.toFixed(3)})`);
      }

      // Verify exact quadruped bone hierarchy
      const jointNames = Object.keys(h.joints);
      for (const boneName of REQUIRED_QUADRUPED_BONES) {
        assert.ok(jointNames.includes(boneName), `${entry.id} missing required quadruped bone "${boneName}"`);
      }

      // Check every buffer: finite arrays, canonical non-matte materials
      let bufferCount = 0;
      const matKeysSeen = new Set();
      for (const [bName, joint] of Object.entries(h.joints)) {
        if (bName === 'root') continue;
        assert.ok(Array.isArray(joint.buffers) && joint.buffers.length > 0, `${entry.id}.${bName} must emit mesh buffers`);
        const vertSum = joint.buffers.reduce((s, b) => s + (b.positions?.length || 0) / 3, 0);
        assert.ok(vertSum > 0, `${entry.id}.${bName} must have positive vertices`);
        for (const buf of joint.buffers) {
          bufferCount += 1;
          assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id}.${bName} must not emit matte_voxel`);
          assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id}.${bName} uses non-canonical materialKey "${buf.materialKey}"`);
          matKeysSeen.add(buf.materialKey);
          assertFiniteTypedArray(buf.positions, `${entry.id}.${bName}.positions`);
          assertFiniteTypedArray(buf.normals, `${entry.id}.${bName}.normals`);
          assertFiniteTypedArray(buf.colors, `${entry.id}.${bName}.colors`);
          assertFiniteTypedArray(buf.indices, `${entry.id}.${bName}.indices`);
        }
      }
      assert.equal(bufferCount, h.stats.drawCalls, `${entry.id} buffer count must match stats.drawCalls`);
      assert.ok(matKeysSeen.size >= 2, `${entry.id} must use at least 2 distinct semantic materials`);

      // Verify animation runtime executes cleanly across core clips with finite transforms
      if (typeof h.animate === 'function') {
        for (const clip of ['idle', 'walk', 'run', 'attack']) {
          h.animate(0.35, clip, { actionElapsed: 0.25, attackElapsed: 0.25 });
          for (const [bName, joint] of Object.entries(h.joints)) {
            assert.ok(
              Number.isFinite(joint.rotation.x) && Number.isFinite(joint.rotation.y) && Number.isFinite(joint.rotation.z),
              `${entry.id}.${bName} produced non-finite rotation in clip "${clip}"`
            );
            assert.ok(
              Number.isFinite(joint.position.x) && Number.isFinite(joint.position.y) && Number.isFinite(joint.position.z),
              `${entry.id}.${bName} produced non-finite position in clip "${clip}"`
            );
          }
        }
      }
    }
  }
});

test('all 4 war-beasts register cleanly into a mock WorldContentRegistry and load/dispose', async () => {
  const registered = [];
  const count = pack.registerInto({
    registerCreatureSculpt(inst) {
      registered.push(inst);
    },
  });
  assert.equal(count, 4);
  assert.deepEqual(registered.map((r) => r.id), EXPECTED_IDS);

  const loaded = await pack.load();
  assert.equal(loaded.instances.length, 4);
  loaded.dispose();
});
