/**
 * @file tests/faction-cult-and-pirates-pack.test.js
 * Verification suite for `pack_faction_cult_and_pirates`:
 *   - 3 Cinder Abyss Cultists (`cinder_crown_cult`)
 *   - 3 Black Sail Pirates (`blacksail_corsair_syndicate`)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { readMotionFit } from '../src/core/creature_motion/MotionFit.js';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import {
  loadSemanticMaterialTable,
  resolveDeclaredMaterial,
} from '../scripts/export/lib/semantic-materials.mjs';
import {
  ENTRIES,
  FACTION_ROSTER_LINKS,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  VARIANT_MATRICES,
  pack,
} from '../src/content/packs/fauna/faction_cult_and_pirates/index.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/faction_cult_and_pirates');
const TABLE = loadSemanticMaterialTable();

const EXPECTED_IDS = Object.freeze([
  'cfam_cinder_cult_acolyte',
  'cfam_cinder_cult_pyromancer',
  'cfam_cinder_cult_ash_zealot',
  'cfam_blacksail_pirate_deckhand',
  'cfam_blacksail_pirate_gunner',
  'cfam_blacksail_pirate_captain',
]);

const EXPECTED_BONES = Object.freeze([
  'hips',
  'spine',
  'chest',
  'head',
  'arm_l',
  'forearm_l',
  'arm_r',
  'forearm_r',
  'leg_l',
  'shin_l',
  'leg_r',
  'shin_r',
]);

const EXPECTED_HEIGHT_RANGES = Object.freeze({
  cfam_cinder_cult_acolyte: [1.70, 1.80],
  cfam_cinder_cult_pyromancer: [1.78, 1.88],
  cfam_cinder_cult_ash_zealot: [1.88, 1.98],
  cfam_blacksail_pirate_deckhand: [1.69, 1.79],
  cfam_blacksail_pirate_gunner: [1.77, 1.87],
  cfam_blacksail_pirate_captain: [1.86, 1.96],
});

const SPACED_MIDDOT_RE = new RegExp(' \\u00b7 ');
const PLAIN_MIDDOT_RE = new RegExp('\\u00b7');
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const THREE_IMPORT_RE = /^\s*(?:import|export)\s[\s\S]*?from\s+['"]three['"]|require\s*\(\s*['"]three['"]\s*\)/m;
const FORBIDDEN_PATTERN_RE = /_apply[A-Za-z0-9_]*BotwClip|\bHIGH_TIER_VARIANTS\b/;
const MATTE_VOXEL_RE = /['"`]matte_voxel['"`]/;

function checkBuffersFinite(handle, label) {
  let totalVerts = 0;
  let bufferCount = 0;
  for (const [boneName, joint] of Object.entries(handle.joints ?? {})) {
    for (const buf of joint.buffers ?? []) {
      bufferCount += 1;
      assert.ok(buf.positions && buf.positions.length > 0, `${label} ${boneName} empty positions`);
      assert.ok(buf.positions.length % 3 === 0, `${label} ${boneName} positions mod 3`);
      for (let i = 0; i < buf.positions.length; i += 1) {
        assert.ok(Number.isFinite(buf.positions[i]), `${label} ${boneName} non-finite position at ${i}`);
      }
      if (buf.normals) {
        for (let i = 0; i < buf.normals.length; i += 1) {
          assert.ok(Number.isFinite(buf.normals[i]), `${label} ${boneName} non-finite normal at ${i}`);
        }
      }
      if (buf.colors) {
        for (let i = 0; i < buf.colors.length; i += 1) {
          assert.ok(Number.isFinite(buf.colors[i]), `${label} ${boneName} non-finite color at ${i}`);
        }
      }
      if (buf.indices) {
        for (let i = 0; i < buf.indices.length; i += 1) {
          assert.ok(Number.isInteger(buf.indices[i]) && buf.indices[i] >= 0, `${label} ${boneName} invalid index`);
        }
      }
      totalVerts += buf.positions.length / 3;
    }
  }
  assert.ok(totalVerts > 0, `${label} produced 0 vertices`);
  return { totalVerts, bufferCount };
}

test('pack metadata, FACTION_ROSTER_LINKS, and validateAssetPackDescriptor pass cleanly', () => {
  assert.equal(PACK_ID, 'pack_faction_cult_and_pirates');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'fauna');
  assert.ok(Array.isArray(PACK_BASE_CLASSES_USED) && PACK_BASE_CLASSES_USED.length >= 1);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(ENTRIES.length, 6);
  assert.deepEqual(ENTRIES.map((e) => e.id), EXPECTED_IDS);

  for (const id of EXPECTED_IDS) {
    const link = FACTION_ROSTER_LINKS[id];
    assert.ok(link, `Missing FACTION_ROSTER_LINKS entry for ${id}`);
    assert.equal(typeof link.faction, 'string');
    assert.ok([1, 2, 3].includes(link.tier), `Invalid tier on ${id}`);
    assert.ok(Array.isArray(link.subBiomes) && link.subBiomes.length >= 1, `Missing subBiomes on ${id}`);
    assert.ok(Array.isArray(link.recommendedWeapons) && link.recommendedWeapons.length >= 1, `Missing recommendedWeapons on ${id}`);
    assert.equal(typeof link.aiSpecies, 'string');
    assert.ok(VARIANT_MATRICES[id], `Missing VARIANT_MATRICES entry for ${id}`);
  }

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
});

test('all pack source files obey zero-three, zero-matte_voxel, anti-duplication, and text hygiene rules', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, ['blackSailPirates.js', 'cinderCultists.js', 'factionBuilders.js', 'index.js']);

  for (const file of files) {
    const abs = path.join(PACK_DIR, file);
    const src = fs.readFileSync(abs, 'utf8');
    const relFromPacks = `fauna/faction_cult_and_pirates/${file}`;
    const repoRel = `src/content/packs/${relFromPacks}`;

    assert.equal(THREE_IMPORT_RE.test(src), false, `Forbidden three import in ${file}`);
    assert.equal(FORBIDDEN_PATTERN_RE.test(src), false, `Forbidden deprecated clip/variant token in ${file}`);
    assert.equal(MATTE_VOXEL_RE.test(src), false, `Forbidden matte_voxel literal in ${file}`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `Spaced middot forbidden in ${file}`);
    assert.equal(PLAIN_MIDDOT_RE.test(src), false, `Middle dot forbidden in ${file}`);
    assert.equal(EMOJI_RE.test(src), false, `Unicode emoji forbidden in ${file}`);

    const packIssues = auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath: repoRel });
    assert.deepEqual(packIssues, [], `auditPackJsSource failed on ${file}: ${JSON.stringify(packIssues)}`);

    const copyIssues = scanSourceForCopyAndIp(src, repoRel);
    assert.deepEqual(copyIssues, [], `scanSourceForCopyAndIp failed on ${file}: ${JSON.stringify(copyIssues)}`);
  }

  const selfSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests/faction-cult-and-pirates-pack.test.js'), 'utf8');
  assert.equal(SPACED_MIDDOT_RE.test(selfSrc), false, 'Spaced middot forbidden in test file');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'Unicode emoji forbidden in test file');
});

test('all 6 archetypes build cleanly at LOD0 & LOD1 with canonical materials, grounding, bones, drawCalls <= 16, and animation continuity', () => {
  for (const entry of ENTRIES) {
    const badMats = [];
    const seenMatKeys = new Set();

    const disconnected = [];
    const h0 = entry.buildVisual({
      lodLevel: 0,
      inspectGrid(g, boneName) {
        const cells = g.packedCells ?? g.cells;
        const usedIds = new Set();
        for (let i = 0; i < cells.length; i += 1) {
          if (cells[i]) usedIds.add((cells[i] >>> 24) & 0xff);
        }
        for (const id of usedIds) {
          const key = g.materialKeys?.[id - 1];
          if (key) seenMatKeys.add(key);
          const resolved = key ? resolveDeclaredMaterial(key, TABLE) : null;
          if (!key || key === 'matte_voxel' || key === 'unknown_solid' || !resolved || resolved.id === TABLE.unknownSolid.id) {
            badMats.push(`${boneName}:${String(key)}`);
          }
        }
        // Check 6-connectivity inside each bone grid so zero floating voxels slip through
        const dx = g.dimX;
        const dy = g.dimY;
        const dz = g.dimZ;
        const sy = g._strideY;
        const sz = g._strideZ;
        const vis = new Uint8Array(cells.length);
        let islands = 0;
        const q = [];
        for (let i = 0; i < cells.length; i += 1) {
          if (!cells[i] || vis[i]) continue;
          islands += 1;
          vis[i] = 1;
          q.length = 0;
          q.push(i);
          while (q.length) {
            const cur = q.pop();
            const x = cur % dx;
            const z = Math.floor(cur / dx) % dz;
            const y = Math.floor(cur / sy);
            if (x > 0 && cells[cur - 1] && !vis[cur - 1]) { vis[cur - 1] = 1; q.push(cur - 1); }
            if (x + 1 < dx && cells[cur + 1] && !vis[cur + 1]) { vis[cur + 1] = 1; q.push(cur + 1); }
            if (z > 0 && cells[cur - sz] && !vis[cur - sz]) { vis[cur - sz] = 1; q.push(cur - sz); }
            if (z + 1 < dz && cells[cur + sz] && !vis[cur + sz]) { vis[cur + sz] = 1; q.push(cur + sz); }
            if (y > 0 && cells[cur - sy] && !vis[cur - sy]) { vis[cur - sy] = 1; q.push(cur - sy); }
            if (y + 1 < dy && cells[cur + sy] && !vis[cur + sy]) { vis[cur + sy] = 1; q.push(cur + sy); }
          }
        }
        if (islands > 1) disconnected.push(`${boneName}:${islands}`);
      },
    });

    const m0 = checkBuffersFinite(h0, `${entry.id}[LOD0]`);
    assert.deepEqual(badMats, [], `Bad/matte materials on ${entry.id}: ${badMats.join(', ')}`);
    assert.deepEqual(disconnected, [], `Floating disconnected voxels on ${entry.id}: ${disconnected.join(', ')}`);
    assert.ok(seenMatKeys.size >= 3, `${entry.id} should use >= 3 semantic materials, got ${seenMatKeys.size}`);

    const jointNames = Object.keys(h0.joints ?? {});
    for (const bone of EXPECTED_BONES) {
      assert.ok(jointNames.includes(bone), `${entry.id} missing required bone "${bone}" (has: ${jointNames.join(', ')})`);
      assert.ok((h0.joints[bone].buffers ?? []).length >= 1, `${entry.id} bone "${bone}" has no geometry buffers`);
    }

    assert.ok(
      h0.stats.drawCalls <= 16 && m0.bufferCount <= 16,
      `${entry.id} exceeded drawCalls <= 16 (stats=${h0.stats.drawCalls}, buffers=${m0.bufferCount})`,
    );
    assert.ok(m0.totalVerts <= 80000, `${entry.id} exceeded 80k LOD0 vertex cap (${m0.totalVerts})`);
    assert.ok(Math.abs(h0.bounds.min.y) <= 0.005, `${entry.id} LOD0 not grounded at y=0 (min.y=${h0.bounds.min.y})`);

    const height0 = h0.bounds.max.y - h0.bounds.min.y;
    const [hLo, hHi] = EXPECTED_HEIGHT_RANGES[entry.id];
    assert.ok(height0 >= hLo && height0 <= hHi, `${entry.id} height ${height0.toFixed(3)}m outside [${hLo}, ${hHi}]`);

    // Validate motionFit against live joints
    const parsedFit = readMotionFit(entry.motionFit, h0.joints, { id: entry.id, archetype: 'biped' });
    assert.equal(parsedFit.preset, 'humanoid');
    assert.equal(parsedFit.contacts.length, 2);

    // Exercise animation clips for finite transforms
    for (const clip of ['idle', 'walk', 'run', 'attack', 'roar', 'stagger']) {
      for (const t of [0, 0.25, 0.5]) {
        h0.animate(t, clip);
        for (const [bName, joint] of Object.entries(h0.joints)) {
          for (const axis of ['x', 'y', 'z']) {
            assert.ok(Number.isFinite(joint.rotation[axis]), `${entry.id} ${clip}@${t} ${bName}.rot.${axis} non-finite`);
            assert.ok(Number.isFinite(joint.position[axis]), `${entry.id} ${clip}@${t} ${bName}.pos.${axis} non-finite`);
          }
        }
      }
    }
    h0.dispose?.();

    // Verify LOD1 grounding & finite buffers
    const h1 = entry.buildVisual({ lodLevel: 1 });
    const m1 = checkBuffersFinite(h1, `${entry.id}[LOD1]`);
    assert.ok(m1.totalVerts < m0.totalVerts, `${entry.id} LOD1 (${m1.totalVerts}) should reduce below LOD0 (${m0.totalVerts})`);
    assert.ok(h1.stats.drawCalls <= 16, `${entry.id} LOD1 drawCalls ${h1.stats.drawCalls} > 16`);
    assert.ok(Math.abs(h1.bounds.min.y) <= 0.005, `${entry.id} LOD1 not grounded at y=0 (min.y=${h1.bounds.min.y})`);
    h1.dispose?.();
  }
});

test('pack.load and pack.registerInto register all 6 archetype instances cleanly', async () => {
  const registered = [];
  const fakeRegistry = {
    registerCreatureSculpt(inst) {
      registered.push(inst);
    },
  };
  const count = pack.registerInto(fakeRegistry);
  assert.equal(count, 6);
  assert.deepEqual(registered.map((r) => r.id), EXPECTED_IDS);

  const loaded = await pack.load();
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 6);
  loaded.dispose();
});
