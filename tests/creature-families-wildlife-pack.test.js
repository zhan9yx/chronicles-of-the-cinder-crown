/**
 * @file tests/creature-families-wildlife-pack.test.js
 * Comprehensive Voxel V3 admission, coverage, rigging, animation, and hygiene
 * test suite for pack_fauna_creature_families_wildlife (14 families, 44 looks).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { pack, entries, PACK_ID } from '../src/content/packs/fauna/creature_families_wildlife/index.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { checkFamilyModel } from '../src/ai/ecology/FamilyProfile.js';
import { familyCoverage } from '../src/core/creature_motion/FamilyCoverage.js';
import { profiles } from '../src/core/VoxelV3RigKernel.js';
import { anatomy, posedJointGapAudit } from '../scripts/engineering/lib/v3-anatomy.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_wildlife');

const EXPECTED_FAMILIES = Object.freeze([
  'deer',
  'hare',
  'red_fox',
  'sparrow',
  'frog',
  'brook_fish',
  'sand_crab',
  'donkey',
  'cattle',
  'sheep',
  'goat',
  'pig',
  'chicken',
  'duck',
]);

const EXPECTED_LOOK_COUNTS = Object.freeze({
  deer: 4,
  hare: 4,
  red_fox: 4,
  sparrow: 4,
  frog: 4,
  brook_fish: 4,
  sand_crab: 4,
  donkey: 2,
  cattle: 2,
  sheep: 4,
  goat: 2,
  pig: 2,
  chicken: 2,
  duck: 2,
});

function connected6(part, parent) {
  const { g, origin } = part;
  const p = parent.g;
  const [dx, dy, dz] = origin.map((v, i) => v - parent.origin[i]);
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = (i % g.dimX) + dx;
    const y = Math.floor(i / g._strideY) + dy;
    const z = (Math.floor(i / g.dimX) % g.dimZ) + dz;
    if (
      p.get(x, y, z) ||
      p.get(x - 1, y, z) ||
      p.get(x + 1, y, z) ||
      p.get(x, y + 1, z) ||
      p.get(x, y - 1, z) ||
      p.get(x, y, z + 1) ||
      p.get(x, y, z - 1)
    ) {
      return true;
    }
  }
  return false;
}

test('pack metadata and 14 target families match exact P3+P4 scope', () => {
  assert.equal(pack.packId, 'pack_fauna_creature_families_wildlife');
  assert.equal(PACK_ID, 'pack_fauna_creature_families_wildlife');
  assert.equal(pack.domain, 'fauna');
  assert.equal(entries.length, 14);

  const ids = entries.map((e) => e.creatureFamily?.id);
  assert.deepEqual(ids, EXPECTED_FAMILIES);
});

test('14/14 families and 44/44 ecological looks have zero missing coverage', () => {
  let totalLooks = 0;

  for (const famId of EXPECTED_FAMILIES) {
    const spec = families.byCard[famId];
    assert.ok(spec, `FamilyCatalog missing spec for ${famId}`);
    const cov = familyCoverage(spec, entries);
    assert.deepEqual(cov.missing, [], `${famId} has missing looks: ${JSON.stringify(cov.missing)}`);
    assert.equal(cov.covered.length, EXPECTED_LOOK_COUNTS[famId], `${famId} look count mismatch`);
    totalLooks += cov.covered.length;
  }

  assert.equal(totalLooks, 44);
});

test('all 44 looks pass checkFamilyModel, V3 strict probes, oral cavity, footGap===0, and LOD0+LOD1 posed audits', () => {
  let verifiedLooks = 0;

  for (const entry of entries) {
    const famId = entry.creatureFamily.id;
    const spec = families.byCard[famId];
    const cov = familyCoverage(spec, [entry]);
    assert.deepEqual(cov.missing, [], `${famId} single-entry coverage missing looks`);

    for (const look of cov.covered) {
      verifiedLooks += 1;
      const tag = `${famId}/${look.rank}/${look.form}/${look.regional ?? 'std'}`;

      for (const lodLevel of [0, 1]) {
        const grids = new Map();
        const meshGrids = new Map();
        const handle = entry.buildVisual({
          look,
          lodLevel,
          inspectGrid: (g, name, origin) => grids.set(name, { g, origin }),
          inspectMeshGrid: (g, name, origin, step) => meshGrids.set(name, { g, origin, step }),
        });

        checkFamilyModel(spec, entry, handle);

        const prof = profiles[handle.archetype];
        const nodes = Object.values(handle.joints || {});
        assert.ok(prof, `${tag} LOD${lodLevel}: unknown rig profile ${handle.archetype}`);
        assert.ok(
          nodes.length >= prof.bones,
          `${tag} LOD${lodLevel}: bone count ${nodes.length} < min ${prof.bones}`
        );

        const base = [];
        const feet = [];
        for (const node of nodes) {
          const part = grids.get(node.name);
          const parent = grids.get(node.parentId);
          if (parent && part) {
            assert.equal(
              connected6(part, parent),
              true,
              `${tag} LOD${lodLevel}: disconnected bone gap:${node.name}`
            );
          }
          if (part) {
            const { g, origin } = part;
            const firstIdx = g.cells.findIndex((v) => v !== 0);
            const y = (origin[1] + Math.floor(firstIdx / g._strideY)) * g.voxelSizeMeters;
            base.push(y);
            const sole = /^(?:hoof|foot|paw|claw)(?:_|$)/;
            const leg =
              /^leg_/.test(node.name) &&
              !node.children.some((c) => sole.test(c.name) || /^leg_/.test(c.name));
            const distal = sole.test(node.name) && !/^arm_/.test(node.parentId);
            if (distal || leg) feet.push(y);
          }
        }

        const footGap = feet.length ? +(Math.max(...feet) - Math.min(...base)).toFixed(4) : 0;
        const minY = handle.bounds?.min?.y ?? 0;
        if (spec.family.archetype !== 'aquatic') {
          assert.ok(
            Math.abs(minY) <= 0.001 && footGap <= 0.001,
            `${tag} LOD${lodLevel}: grounding failed minY=${minY} footGap=${footGap}`
          );
        }

        const samplePose = (t, clip) => {
          handle.animate(t, clip);
          return nodes.flatMap((n) => [
            n.rotation.x,
            n.rotation.y,
            n.rotation.z,
            n.position.x,
            n.position.y,
            n.position.z,
          ]);
        };
        const diff = (a, b) => a.some((v, i) => Math.abs(v - b[i]) > 1e-5);
        for (const clip of ['idle', 'walk', 'run', 'attack', prof.special]) {
          const a = samplePose(0.13, clip);
          const b = samplePose(0.74, clip);
          assert.ok(handle.clips?.includes(clip), `${tag} LOD${lodLevel}: missing clip ${clip}`);
          assert.ok(a.every(Number.isFinite) && b.every(Number.isFinite), `${tag} LOD${lodLevel}: non-finite pose in ${clip}`);
          assert.ok(diff(a, b), `${tag} LOD${lodLevel}: static clip ${clip}`);
          if (clip !== 'idle') {
            assert.ok(diff(b, samplePose(0.74, 'idle')), `${tag} LOD${lodLevel}: clip ${clip} identical to idle`);
          }
        }

        if (lodLevel === 0) {
          const ana = anatomy(handle, grids);
          assert.deepEqual(ana.posed.issues, [], `${tag} LOD0 posed issues: ${JSON.stringify(ana.posed.issues)}`);
          assert.deepEqual(ana.oral.issues, [], `${tag} LOD0 oral issues: ${JSON.stringify(ana.oral.issues)}`);
          assert.ok(ana.pinches.length < 2, `${tag} LOD0 sausage pinches: ${JSON.stringify(ana.pinches)}`);
          if (spec.family.archetype === 'avian_winged') {
            assert.ok(
              Math.min(...ana.wings) >= 3,
              `${tag} LOD0 avian wings must have >= 3 segments/side, got ${JSON.stringify(ana.wings)}`
            );
          }
        } else {
          const distPosed = posedJointGapAudit(handle, meshGrids);
          assert.deepEqual(
            distPosed.issues,
            [],
            `${tag} LOD1 posed issues: ${JSON.stringify(distPosed.issues)}`
          );
        }
      }
    }
  }

  assert.equal(verifiedLooks, 44);
});

test('zero spaced middle-dot occurrences in all new pack, test, and QA files', () => {
  const forbidden = ' \u00b7 ';
  const filesToScan = fs
    .readdirSync(PACK_DIR)
    .filter((name) => name.endsWith('.js'))
    .map((name) => path.join(PACK_DIR, name));
  filesToScan.push(path.join(REPO_ROOT, 'tests/creature-families-wildlife-pack.test.js'));

  const qaPath = path.join(REPO_ROOT, 'docs/voxel_v3/SESSION4_CREATURES_P34_WILDLIFE_QA_REPORT.md');
  if (fs.existsSync(qaPath)) {
    filesToScan.push(qaPath);
  }

  for (const filePath of filesToScan) {
    const content = fs.readFileSync(filePath, 'utf8');
    assert.equal(
      content.includes(forbidden),
      false,
      `Forbidden spaced middle-dot found in ${path.relative(REPO_ROOT, filePath)}`
    );
  }
});
