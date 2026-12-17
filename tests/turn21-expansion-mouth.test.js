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
    expectedThroat: 99,
    expectedCarvedOpen: 73,
    expectedJawLod0: 465,
    expectedJawLod1: 83,
    expectedJawAtHinge: 9,
    expectedJawGum: 0,
    expectedJawTongue: 0,
    expectedLeaks: 2,
    expectedExposed: 0,
    expectedSize: [0.855, 1.634, 0.779],
    hasCavitySlice: true,
    hasOralSurfaceWindow: true,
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
      [10, 69.8, 3.4, 3.8],
    ],
    headZ: [-5, 10],
    hinge: [0, 65, 6],
    headOrigin: [0, 67, 2],
    lip: (z) => 66.8 - (z - 6) * 0.08,
    tip: 10,
    matKeyArg: 'translucent_crystal',
    expectedThroat: 1,
    expectedCarvedOpen: 0,
    expectedJawLod0: 140,
    expectedJawLod1: 24,
    expectedJawAtHinge: 28,
    expectedJawGum: 0,
    expectedJawTongue: 0,
    expectedLeaks: 24,
    expectedExposed: 7,
    expectedSize: [0.665, 1.634, 0.418],
    hasCavitySlice: false,
    hasOralSurfaceWindow: false,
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
    expectedThroat: 55,
    expectedCarvedOpen: 63,
    expectedJawLod0: 379,
    expectedJawLod1: 63,
    expectedJawAtHinge: 9,
    expectedJawGum: 0,
    expectedJawTongue: 0,
    expectedLeaks: 13,
    expectedExposed: 0,
    expectedSize: [0.702, 1.71, 0.666],
    hasCavitySlice: true,
    hasOralSurfaceWindow: true,
  },
  {
    name: 'harpy',
    file: 'fam_harpy_base.js',
    assetId: 'cfam_harpy_base',
    voxelSize: 0.017,
    sections: [
      [-4, 78.0, 4.4, 4.8],
      [0, 78.6, 5.4, 5.8],
      [4, 78.4, 5.0, 5.4],
      [8, 77.6, 3.8, 4.4],
      [10, 77.2, 2.6, 3.2],
    ],
    headZ: [-4, 10],
    hinge: [0, 73, 5],
    headOrigin: [0, 75, 2],
    lip: (z) => 74.6 - (z - 5) * 0.08,
    tip: 10,
    matKeyArg: null,
    expectedThroat: 3,
    expectedCarvedOpen: 0,
    expectedJawLod0: 106,
    expectedJawLod1: 23,
    expectedJawAtHinge: 21,
    expectedJawGum: 0,
    expectedJawTongue: 0,
    expectedLeaks: 23,
    expectedExposed: 0,
    expectedSize: [0.561, 1.547, 0.544],
    hasCavitySlice: false,
    hasOralSurfaceWindow: false,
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
    hinge: [0, 69, 6],
    headOrigin: [0, 71, 2],
    lip: (z) => 70.4 - (z - 6) * 0.08,
    tip: 12,
    matKeyArg: null,
    expectedThroat: 54,
    expectedCarvedOpen: 3,
    expectedJawLod0: 305,
    expectedJawLod1: 47,
    expectedJawAtHinge: 38,
    expectedJawGum: 2,
    expectedJawTongue: 0,
    expectedLeaks: 5,
    expectedExposed: 0,
    expectedSize: [1.118, 2.366, 0.728],
    hasCavitySlice: true,
    hasOralSurfaceWindow: false,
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
    tip: 21,
    matKeyArg: null,
    expectedThroat: 77,
    expectedCarvedOpen: 42,
    expectedJawLod0: 728,
    expectedJawLod1: 119,
    expectedJawAtHinge: 59,
    expectedJawGum: 0,
    expectedJawTongue: 0,
    expectedLeaks: 9,
    expectedExposed: 28,
    expectedSize: [1.225, 2.05, 1.05],
    hasCavitySlice: true,
    hasOralSurfaceWindow: false,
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
    hinge: [0, 75, 10],
    headOrigin: [0, 77, 7],
    lip: (z) => 76.2 - (z - 10) * 0.08,
    tip: 22,
    matKeyArg: null,
    expectedThroat: 63,
    expectedCarvedOpen: 61,
    expectedJawLod0: 309,
    expectedJawLod1: 49,
    expectedJawAtHinge: 9,
    expectedJawGum: 0,
    expectedJawTongue: 2,
    expectedLeaks: 13,
    expectedExposed: 0,
    expectedSize: [0.9, 1.88, 1.06],
    hasCavitySlice: true,
    hasOralSurfaceWindow: true,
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

test('all 7 base files fix all 14 reversed mouth loft calls without stacking a solid upper skin loft', () => {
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

    const matSuffix = spec.matKeyArg ? `, '${spec.matKeyArg}'` : '';
    const expectedUpper = `loft(headProfile, ${spec.headZ[0]}, ${spec.headZ[1]}, mouth.upper${matSuffix});`;
    const expectedLower = `loft(headProfile, ${spec.hinge[2]}, ${spec.tip}, mouth.lower${matSuffix});`;

    assert.ok(code.includes(expectedUpper), `${spec.file} missing expected upper loft: ${expectedUpper}`);
    assert.ok(code.includes(expectedLower), `${spec.file} missing expected lower loft: ${expectedLower}`);

    const headProfileLofts = code.match(/\bloft\s*\(\s*headProfile\b/g) ?? [];
    assert.equal(
      headProfileLofts.length,
      2,
      `${spec.file} must have exactly 2 loft(headProfile, ...) calls (upper + lower), got ${headProfileLofts.length}`,
    );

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

      // Verify mouth.upper actually wrote throat voxels and carved open z > back cavity (no stacked solid skin loft)
      assert.equal(countColor(head0, h0.oral.throat), spec.expectedThroat, `${spec.name} head throat count`);
      assert.equal(countColor(jaw0, h0.oral.gum), spec.expectedJawGum, `${spec.name} jaw gum count`);
      assert.equal(countColor(jaw0, h0.oral.tongue), spec.expectedJawTongue, `${spec.name} jaw tongue count`);

      const headOcc = occupancy(head0);
      let carvedOpen = 0;
      let frontUpperLowerOverlap = 0;
      let lowerAboveLip = 0;
      for (let z = spec.headZ[0]; z <= spec.headZ[1]; z += 1) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x += 1) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
            const v = (y - cy) / ry;
            const u = x / rx;
            const depth = y - (cy - dy);
            const upperVal = referenceMouth.upper(x, y, z, v, u, depth);
            if (upperVal === null && !headOcc(x, y, z)) carvedOpen += 1;
            if (z >= spec.hinge[2] && z <= spec.tip) {
              const lowerVal = referenceMouth.lower(x, y, z, v, u, depth);
              if (lowerVal !== null && y >= spec.lip(z)) lowerAboveLip += 1;
              if (z > referenceMouth.meta.back && upperVal !== null && lowerVal !== null) {
                frontUpperLowerOverlap += 1;
              }
            }
          }
        }
      }
      assert.equal(carvedOpen, spec.expectedCarvedOpen, `${spec.name} carved upper cavity voxels`);
      assert.equal(frontUpperLowerOverlap, 0, `${spec.name} zero mouth.upper/lower overlap forward of back`);
      assert.equal(lowerAboveLip, 0, `${spec.name} mouth.lower never emits at or above lip`);

      // Boarfolk exemplar: confirm LOD1 keeps carved cavity separated from solid jaw
      if (spec.name === 'boarfolk') {
        const hOcc1 = occupancy(head1);
        const jOcc1 = occupancy(jaw1);
        for (const z of [16, 17]) {
          assert.equal(hOcc1(0, 70, z), 0, `boarfolk LOD1 head must be carved at (0,70,${z})`);
          assert.ok(jOcc1(0, 70, z) !== 0, `boarfolk LOD1 jaw must be solid at (0,70,${z})`);
          assert.ok(hOcc1(0, 73, z) !== 0, `boarfolk LOD1 head must remain solid at (0,73,${z})`);
          assert.equal(jOcc1(0, 73, z), 0, `boarfolk LOD1 jaw must stay clear at (0,73,${z})`);
        }
      }

      // Ghost: confirm translucent_crystal and emissive_rune channels survive on head & jaw at both LODs
      // and mouth.lower shading (ectoDeep, darker than primaryEcto) lands at y = 66
      if (spec.name === 'ghost') {
        for (const [label, handle] of [['LOD0', h0], ['LOD1', h1]]) {
          const headMats = new Set(handle.joints.head.buffers.map((b) => voxelSurfaceChannel(b.materialKey) ?? 'opaque_voxel'));
          const jawMats = new Set(handle.joints.jaw.buffers.map((b) => voxelSurfaceChannel(b.materialKey) ?? 'opaque_voxel'));
          assert.ok(headMats.has('opaque_voxel') && headMats.has('translucent_crystal') && headMats.has('emissive_rune'), `ghost ${label} head channels`);
          assert.ok(jawMats.has('translucent_crystal') && jawMats.has('emissive_rune'), `ghost ${label} jaw channels`);
        }
        const jawOcc = occupancy(jaw0);
        const col64 = jawOcc(0, 64, 8) & 0xffffff;
        const col66 = jawOcc(0, 66, 8) & 0xffffff;
        const luma = (c) => ((c >> 16) & 255) * 0.299 + ((c >> 8) & 255) * 0.587 + (c & 255) * 0.114;
        assert.ok(luma(col66) < luma(col64) - 40, 'ghost jaw y=66 must reflect mouth.lower ectoDeep shading');
      }

      // Check real oralCavityIntegrityAudit against authored-profile expectations (no fake green)
      const audit = oralCavityIntegrityAudit(h0, grids0);
      assert.equal(audit.leaks, spec.expectedLeaks, `${spec.name} oral audit leaks`);
      assert.equal(audit.exposed, spec.expectedExposed, `${spec.name} oral audit exposed`);
      assert.equal(h0.oral.tip > h0.oral.back, spec.hasCavitySlice, `${spec.name} tip > back`);
      assert.equal(h0.oral.tip - 3 >= h0.oral.back + 2, spec.hasOralSurfaceWindow, `${spec.name} oralSurface window`);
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

test('measure() confirms zero posed/distant joint regressions and records exact remaining oral audit gaps for asset handoff', async () => {
  for (const spec of SEVEN_MODELS) {
    const mod = await import(pathToFileURL(path.join(EXPANSION_DIR, spec.file)).href);
    const row = measure(mod.ASSET_ENTRY, mod.PACK_ID, false);
    assert.equal(row.error, undefined, `${spec.name} measure error: ${row.error}`);
    assert.equal(row.minY, 0, `${spec.name} measure minY`);
    assert.deepEqual(row.size, spec.expectedSize, `${spec.name} size unchanged`);
    assert.deepEqual(row.rig?.posed?.issues ?? [], [], `${spec.name} LOD0 posed joint issues`);
    assert.deepEqual(row.rig?.distant?.issues ?? [], [], `${spec.name} LOD1 distant joint issues`);

    const oralCodes = new Set((row.rig?.oral?.issues ?? []).map((i) => i.code));
    // All 7 still have non-integer lip(z) (palate = 0) and leaks > 0 from authored profiles
    assert.ok(oralCodes.has('flat_unsculpted_mouth_interior'), `${spec.name} records flat_unsculpted_mouth_interior honestly`);
    assert.ok(oralCodes.has('hollow_mouth_see_through'), `${spec.name} records hollow_mouth_see_through honestly`);
    assert.equal(row.rig.oral.leaks, spec.expectedLeaks, `${spec.name} measure leaks`);
    assert.equal(row.rig.oral.exposed, spec.expectedExposed, `${spec.name} measure exposed`);
    if (spec.expectedExposed > 0) {
      assert.ok(oralCodes.has('jaw_hinge_throat_tear'), `${spec.name} records baseline jaw_hinge_throat_tear`);
    } else {
      assert.equal(oralCodes.has('jaw_hinge_throat_tear'), false, `${spec.name} has no jaw_hinge_throat_tear`);
    }
  }
});
