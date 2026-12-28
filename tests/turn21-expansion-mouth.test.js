import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { ResourceScope } from '../src/core/ResourceScope.js';
import { axialProfile } from '../src/core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../src/core/creature_motion/OralSculpt.js';
import { voxelSurfaceChannel } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { ENTRIES as EXPANSION_ENTRIES } from '../src/content/packs/fauna/creature_families_expansion/index.js';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';
import { measure } from '../scripts/engineering/lib/v3-measure.mjs';
import { oralCavityIntegrityAudit } from '../scripts/engineering/lib/v3-anatomy.mjs';
import { occupancy } from '../scripts/engineering/lib/v3-posed.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const EXPANSION_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_expansion');

const SEVEN_MODELS = Object.freeze([
  {
    name: 'boarfolk',
    file: 'fam_boarfolk_base.js',
    assetId: 'cfam_boarfolk_base',
    voxelSize: 0.019,
    sections: [
      [-4, 75.5, 5.2, 5.4],
      [1, 76.4, 7.6, 7.2],
      [6, 76.2, 7.8, 7.0],
      [11, 74.8, 6.2, 5.8],
      [16, 73.2, 4.6, 4.4],
      [20, 72.4, 3.6, 3.6],
    ],
    headZ: [-4, 20],
    hinge: [0, 71, 10],
    headOrigin: [0, 73, 7],
    lip: (z) => 72.0 - (z - 10) * 0.08,
    tip: 20,
    matKeyArg: null,
    expectedThroat: 224,
    expectedJawLod0: 417,
    expectedJawLod1: 102,
    expectedJawAtHinge: 9,
    expectedJawGum: 10,
    expectedJawTongue: 50,
    expectedOpenRays: 15,
    expectedSize: [0.855, 1.634, 0.779],
  },
  {
    name: 'ghost',
    file: 'fam_ghost_base.js',
    assetId: 'cfam_ghost_base',
    voxelSize: 0.019,
    sections: [
      [-5, 70.5, 4.4, 5.2],
      [-1, 71.0, 5.6, 6.0],
      [3, 70.8, 5.4, 5.8],
      [7, 70.2, 4.6, 5.0],
      [11, 69.8, 3.4, 3.8],
    ],
    headZ: [-5, 11],
    hinge: [0, 65, 1],
    headOrigin: [0, 67, 2],
    lip: (z) => 66.8 - (z - 1) * 0.08,
    tip: 11,
    matKeyArg: 'translucent_crystal',
    expectedThroat: 224,
    // Wave 5 (485c65af, merged in 387c843f) recessed the tongue and
    // resurfaced the two gum rails in ectoplasm to stop exterior colour bleed.
    expectedJawLod0: 172,
    expectedJawLod1: 51,
    expectedJawAtHinge: 7,
    expectedJawGum: 0,
    expectedJawTongue: 1,
    expectedOpenRays: 15,
    expectedSize: [0.741, 1.634, 0.418],
  },
  {
    name: 'goatman',
    file: 'fam_goatman_base.js',
    assetId: 'cfam_goatman_base',
    voxelSize: 0.018,
    sections: [
      [-4, 80.5, 4.4, 4.6],
      [1, 81.2, 6.2, 6.0],
      [6, 80.6, 5.8, 5.6],
      [11, 79.0, 4.4, 4.6],
      [16, 77.6, 3.2, 3.4],
      [20, 77.0, 2.4, 2.6],
    ],
    headZ: [-4, 20],
    hinge: [0, 76, 8],
    headOrigin: [0, 78, 5],
    lip: (z) => 77.2 - (z - 8) * 0.08,
    tip: 20,
    matKeyArg: null,
    expectedThroat: 338,
    expectedJawLod0: 324,
    expectedJawLod1: 66,
    expectedJawAtHinge: 9,
    expectedJawGum: 22,
    expectedJawTongue: 29,
    expectedOpenRays: 21,
    expectedSize: [0.702, 1.71, 0.666],
  },
  {
    name: 'harpy',
    file: 'fam_harpy_base.js',
    assetId: 'cfam_harpy_base',
    voxelSize: 0.012,
    sections: [
      [-6, 115.5, 4.2, 5.2],
      [-2, 115.5, 6.8, 8.8],
      [2, 115.5, 7.4, 9.6],
      [6, 115.2, 6.4, 8.8],
      [10, 114.6, 4.2, 6.4],
    ],
    headZ: [-6, 10],
    hinge: [0, 108, -2],
    headOrigin: [0, 106, 2],
    lip: (z) => 110.2 - (z + 2) * 0.04,
    tip: 10,
    matKeyArg: null,
    expectedThroat: 294,
    expectedJawLod0: 247,
    expectedJawLod1: 59,
    expectedJawAtHinge: 13,
    expectedJawGum: 27,
    expectedJawTongue: 36,
    expectedOpenRays: 20,
    expectedSize: [0.54, 1.584, 0.636],
  },
  {
    name: 'treant',
    file: 'fam_treant_base.js',
    assetId: 'cfam_treant_base',
    voxelSize: 0.026,
    sections: [
      [-6, 73.5, 4.8, 5.4],
      [-2, 74.2, 6.8, 6.8],
      [2, 74.0, 7.0, 6.6],
      [6, 73.4, 6.2, 6.0],
      [10, 72.6, 4.6, 4.8],
      [12, 72.2, 3.2, 3.6],
    ],
    headZ: [-6, 12],
    hinge: [0, 69, 5],
    headOrigin: [0, 71, 2],
    lip: (z) => 70.4 - (z - 5) * 0.08,
    tip: 12,
    matKeyArg: null,
    expectedThroat: 189,
    expectedJawLod0: 235,
    expectedJawLod1: 61,
    expectedJawAtHinge: 21,
    expectedJawGum: 33,
    expectedJawTongue: 17,
    expectedOpenRays: 17,
    expectedSize: [1.118, 2.366, 0.728],
  },
  {
    name: 'troll',
    file: 'fam_troll_base.js',
    assetId: 'cfam_troll_base',
    voxelSize: 0.025,
    sections: [
      [3, 73.0, 4.8, 5.0],
      [8, 74.2, 6.8, 6.6],
      [13, 73.6, 6.6, 6.2],
      [17, 72.0, 5.2, 5.0],
      [21, 71.0, 3.8, 4.0],
    ],
    headZ: [3, 21],
    hinge: [0, 68, 13],
    headOrigin: [0, 71, 11],
    lip: (z) => 69.8 - (z - 13) * 0.06,
    tip: 22,
    matKeyArg: null,
    expectedThroat: 112,
    expectedJawLod0: 655,
    expectedJawLod1: 107,
    expectedJawAtHinge: 63,
    expectedJawGum: 14,
    expectedJawTongue: 21,
    expectedOpenRays: 21,
    expectedSize: [1.225, 2.05, 1.05],
  },
  {
    name: 'werewolf',
    file: 'fam_werewolf_base.js',
    assetId: 'cfam_werewolf_base',
    voxelSize: 0.020,
    sections: [
      [-2, 79.0, 4.8, 4.8],
      [3, 80.2, 6.8, 6.4],
      [8, 79.6, 6.2, 5.8],
      [13, 77.8, 4.5, 4.4],
      [18, 76.8, 3.2, 3.2],
      [22, 76.4, 2.3, 2.4],
    ],
    headZ: [-2, 22],
    hinge: [0, 76, 5],
    headOrigin: [0, 77, 7],
    lip: (z) => 76.2 - (z - 5) * 0.08,
    tip: 22.5,
    matKeyArg: null,
    expectedThroat: 178,
    expectedJawLod0: 293,
    expectedJawLod1: 70,
    expectedJawAtHinge: 9,
    expectedJawGum: 71,
    expectedJawTongue: 32,
    expectedOpenRays: 10,
    expectedSize: [0.9, 1.88, 1.06],
  },
]);

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

function countSolid(part) {
  let count = 0;
  for (const cell of part.g.cells) {
    if (cell) count += 1;
  }
  return count;
}

function countColor(part, hex) {
  let count = 0;
  for (const cell of part.g.cells) {
    if (cell && (cell & 0xffffff) === hex) count += 1;
  }
  return count;
}

function countAtZ(part, worldZ) {
  const { g, origin } = part;
  const lz = worldZ - origin[2];
  if (lz < 0 || lz >= g.dimZ) return 0;
  let count = 0;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let x = 0; x < g.dimX; x += 1) {
      if (g.get(x, y, lz)) count += 1;
    }
  }
  return count;
}

function assertGhostMouth(head0, jaw0, head1, jaw1, oral) {
  const jaw = occupancy(jaw0);
  // All ten former gum sites are still solid, with two more layers above
  // each site. Check the actual side walls and the recessed channel between.
  for (let z = 5; z <= 9; z += 1) {
    for (const x of [-2, 2]) {
      for (let y = 62; y <= 64; y += 1) {
        const cell = jaw(x, y, z);
        assert.ok(cell, `ghost missing jaw rim at ${x},${y},${z}`);
        assert.equal(jaw0.g.materialKeys[(cell >>> 24) - 1], 'translucent_crystal');
        assert.ok(![oral.tongue, oral.palate, oral.gum, oral.throat].includes(cell & 0xffffff));
      }
    }
    for (let x = -1; x <= 1; x += 1) {
      assert.ok(jaw(x, 62, z), 'ghost missing tongue bed');
      for (let y = 63; y <= 65; y += 1) assert.equal(jaw(x, y, z), 0, 'ghost tongue trough filled');
    }
  }
  assert.equal(countColor(head0, oral.palate), 1, 'ghost interior-only palate');
  assert.equal(countColor(head0, oral.gum), 0, 'ghost gum colour must not bleed onto the skull');
  for (const [headPart, jawPart] of [[head0, jaw0], [head1, jaw1]]) {
    const upper = occupancy(headPart);
    const lower = occupancy(jawPart);
    assert.equal(upper(0, 68, 8) & 0xffffff, oral.palate, 'ghost recessed palate');
    assert.equal(lower(0, 62, 8) & 0xffffff, oral.tongue, 'ghost recessed tongue');
    for (let y = 64; y <= 67; y += 1) {
      assert.equal(upper(0, y, 8), 0, 'ghost upper cavity blocked');
      assert.equal(lower(0, y, 8), 0, 'ghost lower cavity blocked');
    }
  }
}

function partsTouch(partA, partB) {
  const cellB = occupancy(partB);
  const { g, origin } = partA;
  const step = partA.step ?? 1;
  const neighborStep = Math.max(step, partB.step ?? 1);
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        const wx = origin[0] + x * step;
        const wy = origin[1] + y * step;
        const wz = origin[2] + z * step;
        if (
          cellB(wx, wy, wz) ||
          cellB(wx + neighborStep, wy, wz) ||
          cellB(wx - neighborStep, wy, wz) ||
          cellB(wx, wy + neighborStep, wz) ||
          cellB(wx, wy - neighborStep, wz) ||
          cellB(wx, wy, wz + neighborStep) ||
          cellB(wx, wy, wz - neighborStep)
        ) {
          return true;
        }
      }
    }
  }
  return false;
}

test('all 7 base files keep zero reversed mouth loft calls, retain oralSculpt wiring, and pass pack source hygiene', () => {
  const allExpansionFiles = fs.readdirSync(EXPANSION_DIR).filter((f) => f.endsWith('.js')).sort();
  for (const file of allExpansionFiles) {
    const code = stripComments(fs.readFileSync(path.join(EXPANSION_DIR, file), 'utf8'));
    assert.equal(
      /\bmouth\.(upper|lower)\s*\(\s*loft\s*\)/.test(code),
      false,
      `${file} must not retain reversed mouth.upper(loft) / mouth.lower(loft) calls`,
    );
  }

  for (const spec of SEVEN_MODELS) {
    const relFromPacks = `fauna/creature_families_expansion/${spec.file}`;
    const repoRel = `src/content/packs/${relFromPacks}`;
    const raw = fs.readFileSync(path.join(EXPANSION_DIR, spec.file), 'utf8');
    const code = stripComments(raw);

    assert.ok(/\boralSculpt\b/.test(code), `${spec.file} must import and wire oralSculpt`);
    assert.ok(/\bloft\s*\(\s*headProfile\b/.test(code), `${spec.file} must loft headProfile`);

    const packIssues = auditPackJsSource(raw, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath: repoRel });
    assert.deepEqual(packIssues, [], `auditPackJsSource issues in ${spec.file}: ${JSON.stringify(packIssues)}`);
  }
});

test('negative protocol check: reversed oralSculpt calls never invoke loft and out-of-range profile lookup throws', () => {
  const boar = SEVEN_MODELS[0];
  const profile = axialProfile(boar.sections);
  const mouth = oralSculpt(profile, {
    hinge: boar.hinge,
    lip: boar.lip,
    tip: boar.tip,
    baleen: false,
    skin: () => 0x6e4a34,
    gum: 0x8c3a44,
    palate: 0x682732,
    tongue: 0xcf5d68,
  });

  let loftInvocations = 0;
  const fakeLoft = () => {
    loftInvocations += 1;
  };
  mouth.upper(fakeLoft);
  mouth.lower(fakeLoft);
  assert.equal(loftInvocations, 0, 'reversed mouth.upper(loft)/lower(loft) must never execute loft');

  assert.throws(() => profile(boar.headZ[0] - 1), RangeError);
  assert.throws(() => profile(boar.headZ[1] + 1), RangeError);
});

test('all 7 models build via expansion pack entry at LOD0 and LOD1 with real oral carving, hinge contact, separation, and disposal', async () => {
  for (const spec of SEVEN_MODELS) {
    const mod = await import(pathToFileURL(path.join(EXPANSION_DIR, spec.file)).href);
    const packEntry = EXPANSION_ENTRIES.find((e) => e.id === spec.assetId);
    assert.ok(packEntry, `Missing ${spec.assetId} in expansion pack index`);
    assert.equal(mod.VOXEL_SIZE, spec.voxelSize);

    const profile = axialProfile(spec.sections);
    const skinSentinel = 0x112233;
    const referenceMouth = oralSculpt(profile, {
      hinge: spec.hinge,
      lip: spec.lip,
      tip: spec.tip,
      baleen: false,
      skin: () => skinSentinel,
      gum: 0x445566,
      palate: 0x778899,
      tongue: 0xaabbcc,
    });

    const grids0 = new Map();
    const h0 = packEntry.buildVisual({
      lodLevel: 0,
      inspectGrid: (g, name, origin) => grids0.set(name, { g, origin, step: 1 }),
    });
    const mesh1 = new Map();
    const h1 = packEntry.buildVisual({
      lodLevel: 1,
      inspectMeshGrid: (g, name, origin, step) => mesh1.set(name, { g, origin, step }),
    });

    try {
      assert.ok(h0.stats.vertexCount > 0, `${spec.name} LOD0 vertexCount`);
      assert.ok(h1.stats.vertexCount > 0, `${spec.name} LOD1 vertexCount`);
      assert.ok(h1.stats.vertexCount < h0.stats.vertexCount, `${spec.name} LOD1 must reduce vertices`);
      assert.equal(h0.bounds.min.y, 0, `${spec.name} LOD0 min.y`);
      assert.equal(h1.bounds.min.y, 0, `${spec.name} LOD1 min.y`);

      const head0 = grids0.get('head');
      const jaw0 = grids0.get('jaw');
      const head1 = mesh1.get('head');
      const jaw1 = mesh1.get('jaw');
      assert.ok(head0 && jaw0 && head1 && jaw1, `${spec.name} missing head or jaw grid`);

      // Distinct articulated upper/lower bones and hinge coordinates
      for (const [label, handle] of [['LOD0', h0], ['LOD1', h1]]) {
        const headNode = handle.joints.head;
        const jawNode = handle.joints.jaw;
        assert.ok(headNode && jawNode && headNode !== jawNode, `${spec.name} ${label} distinct head/jaw`);
        assert.equal(jawNode.parentId, 'head', `${spec.name} ${label} jaw parent`);
        assert.notEqual(jawNode.buffers, headNode.buffers, `${spec.name} ${label} separate buffers`);
        assert.ok(headNode.buffers.length > 0 && jawNode.buffers.length > 0, `${spec.name} ${label} non-empty buffers`);
        assert.deepEqual(jawNode.origin, spec.hinge, `${spec.name} ${label} jaw hinge origin`);
        assert.ok(Math.abs(jawNode.pivotLocal.x - (spec.hinge[0] - spec.headOrigin[0]) * spec.voxelSize) < 1e-6);
        assert.ok(Math.abs(jawNode.pivotLocal.y - (spec.hinge[1] - spec.headOrigin[1]) * spec.voxelSize) < 1e-6);
        assert.ok(Math.abs(jawNode.pivotLocal.z - (spec.hinge[2] - spec.headOrigin[2]) * spec.voxelSize) < 1e-6);
        assert.ok(jawNode.limits.rx[0] <= 0 && jawNode.limits.rx[1] > 0.5, `${spec.name} ${label} jaw rx limits`);

        assert.equal(handle.animate(0.35, 'roar', { actionElapsed: 0.35 }), true);
        assert.ok(jawNode.rotation.x > 0.1, `${spec.name} ${label} roar opens jaw`);
        assert.ok(jawNode.rotation.x <= jawNode.limits.rx[1] + 1e-7, `${spec.name} ${label} jaw within limit`);
        assert.ok(Math.abs(jawNode.position.x - jawNode.pivotLocal.x) < 1e-6);
        assert.ok(Math.abs(jawNode.position.y - jawNode.pivotLocal.y) < 1e-6);
        assert.ok(Math.abs(jawNode.position.z - jawNode.pivotLocal.z) < 1e-6);

        assert.equal(handle.animate(0.1, 'idle'), true);
        assert.ok(jawNode.rotation.x >= jawNode.limits.rx[0] - 1e-7);
        assert.ok(jawNode.rotation.x <= jawNode.limits.rx[1] + 1e-7);
      }

      // Upper and lower jaws stay connected at both LOD0 and LOD1
      assert.equal(partsTouch(jaw0, head0), true, `${spec.name} LOD0 jaw touches head`);
      assert.equal(partsTouch(jaw1, head1), true, `${spec.name} LOD1 jaw touches head`);
      assert.equal(countAtZ(jaw0, spec.hinge[2]), spec.expectedJawAtHinge, `${spec.name} jaw voxels at hinge z`);
      assert.equal(countSolid(jaw0), spec.expectedJawLod0, `${spec.name} jaw LOD0 solid count`);
      assert.equal(countSolid(jaw1), spec.expectedJawLod1, `${spec.name} jaw LOD1 solid count`);

      // Verify sealed throat wall plus sculpted jaw gum and tongue voxels
      assert.equal(countColor(head0, h0.oral.throat), spec.expectedThroat, `${spec.name} head throat count`);
      assert.equal(countColor(jaw0, h0.oral.gum), spec.expectedJawGum, `${spec.name} jaw gum count`);
      assert.equal(countColor(jaw0, h0.oral.tongue), spec.expectedJawTongue, `${spec.name} jaw tongue count`);
      assert.ok(spec.expectedThroat > 0 && spec.expectedJawTongue > 0);
      if (spec.name === 'ghost') {
        assertGhostMouth(head0, jaw0, head1, jaw1, h0.oral);
      } else {
        assert.ok(spec.expectedJawGum > 0);
      }

      // Verify oralSculpt contract still cleanly separates upper/lower forward of back on the reference profile
      const referenceUpperEnd = Math.min(spec.tip, spec.headZ[1]);
      let frontUpperLowerOverlap = 0;
      let lowerAboveLip = 0;
      for (let z = spec.hinge[2]; z <= referenceUpperEnd; z += 1) {
        if (z < spec.headZ[0]) continue;
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x += 1) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
            const v = (y - cy) / ry;
            const u = x / rx;
            const depth = y - (cy - dy);
            const upperVal = referenceMouth.upper(x, y, z, v, u, depth);
            const lowerVal = referenceMouth.lower(x, y, z, v, u, depth);
            if (lowerVal !== null && y >= spec.lip(z)) lowerAboveLip += 1;
            if (z > referenceMouth.meta.back && upperVal !== null && lowerVal !== null) {
              frontUpperLowerOverlap += 1;
            }
          }
        }
      }
      assert.equal(frontUpperLowerOverlap, 0, `${spec.name} zero mouth.upper/lower overlap forward of back`);
      assert.equal(lowerAboveLip, 0, `${spec.name} mouth.lower never emits at or above lip`);

      // Boarfolk exemplar: confirm LOD1 keeps carved palate cavity separated from solid lower jaw
      if (spec.name === 'boarfolk') {
        const hOcc1 = occupancy(head1);
        const jOcc1 = occupancy(jaw1);
        for (const z of [16, 17]) {
          assert.equal(hOcc1(0, 70, z), 0, `boarfolk LOD1 head must be carved at (0,70,${z})`);
          assert.ok(jOcc1(0, 70, z) !== 0, `boarfolk LOD1 jaw must be solid at (0,70,${z})`);
          assert.ok(hOcc1(0, 76, z) !== 0, `boarfolk LOD1 upper palate roof must remain solid at (0,76,${z})`);
          assert.equal(jOcc1(0, 76, z), 0, `boarfolk LOD1 jaw must stay clear at (0,76,${z})`);
        }
      }

      // Ghost: confirm translucent_crystal on head/jaw and emissive_rune on torso soul core at both LODs
      if (spec.name === 'ghost') {
        for (const [label, handle] of [['LOD0', h0], ['LOD1', h1]]) {
          const headMats = new Set(handle.joints.head.buffers.map((b) => voxelSurfaceChannel(b.materialKey) ?? 'opaque_voxel'));
          const jawMats = new Set(handle.joints.jaw.buffers.map((b) => voxelSurfaceChannel(b.materialKey) ?? 'opaque_voxel'));
          const torsoMats = new Set(handle.joints.torso.buffers.map((b) => voxelSurfaceChannel(b.materialKey) ?? 'opaque_voxel'));
          assert.ok(headMats.has('opaque_voxel') && headMats.has('translucent_crystal'), `ghost ${label} head channels`);
          assert.ok(jawMats.has('translucent_crystal'), `ghost ${label} jaw channels`);
          assert.ok(torsoMats.has('translucent_crystal') && torsoMats.has('emissive_rune'), `ghost ${label} torso channels`);
        }
      }

      // Check real oralCavityIntegrityAudit passes cleanly with zero leaks, zero exposed condyles, and open oral cavity
      const audit = oralCavityIntegrityAudit(h0, grids0);
      assert.equal(audit.leaks, 0, `${spec.name} oral audit leaks`);
      assert.equal(audit.exposed, 0, `${spec.name} oral audit exposed`);
      assert.deepEqual(audit.issues, [], `${spec.name} oral audit issues`);
      assert.equal(audit.openRays, spec.expectedOpenRays, `${spec.name} oral audit openRays`);
      assert.equal(h0.oral.tip > h0.oral.back, true, `${spec.name} tip > back`);
      assert.equal(h0.oral.tip - 3 >= h0.oral.back + 2, true, `${spec.name} oralSurface window`);
    } finally {
      h0.dispose();
      h1.dispose();
    }

    // Disposal clears state, stops animation, and is idempotent
    assert.equal(h0.disposed, true);
    assert.equal(h0.isDisposed(), true);
    assert.equal(h0.animate(0.2, 'idle'), false);
    assert.equal(h0.joints.head.buffers.length, 0);
    assert.equal(h0.joints.jaw.buffers.length, 0);
    assert.equal(h0.joints.jaw.object3D, null);
    h0.dispose();

    assert.equal(h1.disposed, true);
    assert.equal(h1.animate(0.2, 'idle'), false);
    assert.equal(h1.joints.jaw.buffers.length, 0);
    h1.dispose();

    // ResourceScope ownership disposal
    const scope = new ResourceScope(`turn21_mouth_${spec.name}`);
    const scoped = packEntry.buildVisual({ lodLevel: 1, scope });
    assert.equal(scoped.disposed, false);
    scope.dispose();
    assert.equal(scoped.disposed, true);

    // Explicit dispose cancels scope callback without error
    const scopeCancel = new ResourceScope(`turn21_mouth_cancel_${spec.name}`);
    const manual = packEntry.buildVisual({ lodLevel: 0, scope: scopeCancel });
    manual.dispose();
    assert.equal(manual.disposed, true);
    scopeCancel.dispose();

    // build() and createInstance() compatibility
    const viaBuild = mod.build(spec.assetId, { lodLevel: 1 });
    assert.ok(viaBuild.joints.jaw.buffers.length > 0);
    viaBuild.dispose();
    const inst = packEntry.createInstance();
    const viaInst = inst.buildRigFn(null, spec.voxelSize, 1);
    assert.ok(viaInst.joints.jaw.buffers.length > 0);
    viaInst.dispose();

    // All 4 variant looks build and dispose cleanly at both LODs
    for (const lookRow of mod.VARIANT_MATRIX.looks) {
      for (const lodLevel of [0, 1]) {
        const vh = packEntry.buildVisual({ lodLevel, look: lookRow.look });
        try {
          assert.ok(vh.joints.head.buffers.length > 0 && vh.joints.jaw.buffers.length > 0);
        } finally {
          vh.dispose();
        }
      }
    }
  }
});

test('measure() confirms zero posed/distant joint regressions and zero oral integrity issues across all 7 models', async () => {
  for (const spec of SEVEN_MODELS) {
    const mod = await import(pathToFileURL(path.join(EXPANSION_DIR, spec.file)).href);
    const row = measure(mod.ASSET_ENTRY, mod.PACK_ID, false);
    assert.equal(row.error, undefined, `${spec.name} measure error: ${row.error}`);
    assert.equal(row.minY, 0, `${spec.name} measure minY`);
    assert.deepEqual(row.size, spec.expectedSize, `${spec.name} size unchanged`);
    assert.deepEqual(row.rig?.posed?.issues ?? [], [], `${spec.name} LOD0 posed joint issues`);
    assert.deepEqual(row.rig?.distant?.issues ?? [], [], `${spec.name} LOD1 distant joint issues`);
    assert.deepEqual(row.rig?.oral?.issues ?? [], [], `${spec.name} oral integrity issues`);
    assert.equal(row.rig.oral.leaks, 0, `${spec.name} measure leaks`);
    assert.equal(row.rig.oral.exposed, 0, `${spec.name} measure exposed`);
    assert.equal(row.rig.oral.openRays, spec.expectedOpenRays, `${spec.name} measure openRays`);
  }
});
