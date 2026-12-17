/**
 * @file tests/turn22-cx-w.test.js
 * Turn 22 WP-22W (A8): verifies the 6 palace_precinct shell & portal modules
 * (wall, corner, hall, roof, sanctum, spire) across native 0.10 / 0.20 / 0.25 m
 * LOD grids, exact 32x16x16 far LOD on the 4 m deep wall, single inspectGrid
 * 'root' callback before meshing, single opaque_voxel channel, vertex budgets,
 * upper/roof portal semantics, corner-wall seam proofs across all 3 LODs,
 * resource release, and strict failure/rejection paths.
 *
 * Only builds the 6 WP-22W modules (never all 22).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import studies from '../docs/voxel_v3/complex_studies.json' with { type: 'json' };
import { readComplexPlan } from '../src/world/architecture/ComplexPlan.js';
import { walkSurface } from '../src/world/architecture/WalkSurface.js';
import { createComplexSite } from '../src/world/complex/ComplexSite.js';
import { sitePoint } from '../src/world/complex/SiteFit.js';
import { verifyPortal, walkProfile } from '../src/world/complex/PortalProof.js';
import { PrototypeLibrary, reviewComplexCompatibility } from '../src/world/complex/PrototypeLibrary.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../src/core/VoxelCraftKernel.js';

const CLI = resolve('scripts/engineering/check-complex-plans.mjs');
const PALACE_PLAN = readComplexPlan(studies.find((s) => s.id === 'palace_precinct'));
const EXPECTED_VS = [0.1, 0.2, 0.25];
const MAX_LOD2_VERTS = 1600;
const BASELINE_LOD2_VERTS_TOTAL = 580 + 1432 + 1276 + 3716 + 544 + 1492;

const TARGET_MODULES = Object.freeze([
  {
    id: 'wall',
    entryId: 'cx_palace_precinct_wall',
    sizeM: [8, 4, 4],
    dims: [[80, 40, 40], [40, 20, 20], [32, 16, 16]],
    min: [-4, 0, -2],
    max: [4, 4, 2],
    expectedExports: ['default'],
  },
  {
    id: 'corner',
    entryId: 'cx_palace_precinct_corner',
    sizeM: [8, 4, 8],
    dims: [[80, 40, 80], [40, 20, 40], [32, 16, 32]],
    min: [-4, 0, -4],
    max: [4, 4, 4],
    expectedExports: ['default'],
  },
  {
    id: 'hall',
    entryId: 'cx_palace_precinct_hall',
    sizeM: [8, 4, 8],
    dims: [[80, 40, 80], [40, 20, 40], [32, 16, 32]],
    min: [-4, 0, -4],
    max: [4, 4, 4],
    expectedExports: ['complexMeta', 'default'],
  },
  {
    id: 'roof',
    entryId: 'cx_palace_precinct_roof',
    sizeM: [8, 4, 8],
    dims: [[80, 40, 80], [40, 20, 40], [32, 16, 32]],
    min: [-4, 0, -4],
    max: [4, 4, 4],
    expectedExports: ['default'],
  },
  {
    id: 'sanctum',
    entryId: 'cx_palace_precinct_sanctum',
    sizeM: [8, 4, 8],
    dims: [[80, 40, 80], [40, 20, 40], [32, 16, 32]],
    min: [-4, 0, -4],
    max: [4, 4, 4],
    expectedExports: ['default'],
  },
  {
    id: 'spire',
    entryId: 'cx_palace_precinct_spire',
    sizeM: [8, 4, 8],
    dims: [[80, 40, 80], [40, 20, 40], [32, 16, 32]],
    min: [-4, 0, -4],
    max: [4, 4, 4],
    expectedExports: ['default'],
  },
]);

const TARGET_IDS = TARGET_MODULES.map((m) => m.id);
const EMOJI_RE = /\p{Extended_Pictographic}/u;

function moduleFilePath(entryId) {
  return resolve(`src/content/packs/complex_prototypes/${entryId}.js`);
}

function captureRawGrid(entry, lod) {
  const tags = [];
  let gridRef = null;
  const handle = entry.build({
    lod,
    lodLevel: lod,
    inspectGrid(g, tag) {
      tags.push(tag);
      gridRef = g;
    },
  });
  const solidVoxels = handle.stats?.solidVoxels ?? null;
  const statsVs = handle.stats?.voxelSizeMeters ?? null;
  handle.dispose();
  assert.equal(handle.isDisposed?.() ?? handle.disposed, true);
  handle.dispose();
  return { grid: gridRef, tags, solidVoxels, statsVs };
}

function countSolid(g) {
  let n = 0;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.isSolid(x, y, z)) n += 1;
      }
    }
  }
  return n;
}

function makeSyntheticEntry(id, moduleId, sizeM, buildFn, portals) {
  return Object.freeze({
    id,
    name: id,
    pack: 'pack_test_wp22w',
    category: 'complex_prototype',
    groundOffsetY: 0,
    complexMeta: Object.freeze({
      planId: 'palace_precinct',
      revision: 1,
      moduleId,
      interfaceId: moduleId,
      sizeM: Object.freeze([...sizeM]),
      portals: Object.freeze(portals),
      walkSurfaces: Object.freeze(['test_surface']),
    }),
    build: buildFn,
  });
}

test('WP-22W modules keep exact export surface, drop voxelSizeMeters overrides, and stay lazy/clean', async () => {
  let eagerMeshCalls = 0;
  const origMesh = VoxelCraftGrid.prototype.meshWithBakedAO;
  VoxelCraftGrid.prototype.meshWithBakedAO = function patched(...args) {
    eagerMeshCalls += 1;
    return origMesh.apply(this, args);
  };
  try {
    for (const spec of TARGET_MODULES) {
      const src = readFileSync(moduleFilePath(spec.entryId), 'utf8');
      assert.equal(/\.voxelSizeMeters\s*=/.test(src), false, `${spec.entryId} must not override voxelSizeMeters`);
      assert.equal(src.includes(' \u00b7 '), false, `${spec.entryId} must not contain spaced middle dot`);
      assert.equal(EMOJI_RE.test(src), false, `${spec.entryId} must not contain emoji`);
      const inspectMatches = src.match(/inspectGrid\s*\?\.\s*\(\s*g\s*,\s*'root'\s*\)/g) ?? [];
      assert.equal(inspectMatches.length, 1, `${spec.entryId} must contain a single inspectGrid(g, 'root') call`);
      if (spec.id === 'hall') {
        assert.equal(
          /,\s*'metal'\s*\)|mat\s*=\s*'metal'|ceilingMat\s*=\s*'metal'/.test(src),
          false,
          'hall must not assign metallic_forged material key alongside opaque_voxel',
        );
      }
      const mod = await import(`../src/content/packs/complex_prototypes/${spec.entryId}.js`);
      assert.deepEqual(Object.keys(mod).sort(), spec.expectedExports, `${spec.entryId} exports changed`);
      assert.equal(mod.default.id, spec.entryId);
      assert.deepEqual(mod.default.complexMeta.sizeM, spec.sizeM);
    }
    const lib = new PrototypeLibrary();
    await lib.load();
    assert.equal(lib.builtCount, 0);
    assert.equal(eagerMeshCalls, 0, 'loading descriptors must not invoke meshWithBakedAO');
    lib.dispose();
  } finally {
    VoxelCraftGrid.prototype.meshWithBakedAO = origMesh;
  }
});

test('all 6 WP-22W modules pass 3-LOD build with 0.10/0.20/0.25m grids, single root inspectGrid, budgets, and release', async (t) => {
  const lib = new PrototypeLibrary();
  t.after(() => lib.dispose());
  await lib.load();

  let lod2VertsTotal = 0;
  let builtSoFar = 0;
  for (const spec of TARGET_MODULES) {
    const rep = lib.buildModule(PALACE_PLAN, spec.id);
    builtSoFar += 1;
    assert.equal(lib.builtCount, builtSoFar, 'only targeted modules may be built');
    assert.equal(rep.ok, true, `${spec.id} failed: ${JSON.stringify(rep.findings)}`);
    assert.equal(rep.status, 'passed');
    assert.equal(rep.geometryStatus, 'passed');
    assert.equal(rep.gridStatus, 'passed');
    assert.equal(rep.reason, null);
    assert.equal(rep.channel, 'opaque_voxel');
    assert.deepEqual(rep.findings, []);

    const verts = [];
    const tris = [];
    for (const lod of [0, 1, 2]) {
      const lr = rep.lods[lod];
      assert.equal(lr.built, true);
      assert.equal(lr.status, 'passed');
      assert.equal(lr.hasGrid, true);
      assert.equal(lr.inspectGridCalls, 1, `${spec.id} LOD${lod} inspectGridCalls`);
      assert.deepEqual(lr.inspectGridTags, ['root'], `${spec.id} LOD${lod} inspectGridTags`);
      assert.equal(lr.voxelSizeMeters, EXPECTED_VS[lod], `${spec.id} LOD${lod} voxelSizeMeters`);
      assert.deepEqual(lr.gridDims, spec.dims[lod], `${spec.id} LOD${lod} gridDims`);
      assert.deepEqual(lr.gridSpanM, spec.sizeM, `${spec.id} LOD${lod} gridSpanM`);
      assert.deepEqual(lr.bounds.min, spec.min, `${spec.id} LOD${lod} bounds.min`);
      assert.deepEqual(lr.bounds.max, spec.max, `${spec.id} LOD${lod} bounds.max`);
      assert.deepEqual(lr.bounds.extent, spec.sizeM, `${spec.id} LOD${lod} bounds.extent`);
      assert.deepEqual(lr.channels, ['opaque_voxel'], `${spec.id} LOD${lod} channels`);
      assert.equal(lr.channel, 'opaque_voxel');
      assert.equal(lr.handleDisposed, true);
      assert.ok(lr.solidVoxels > 0);
      assert.ok(lr.vertexCount > 0);
      assert.ok(lr.triangleCount > 0);
      if (spec.id === 'hall') {
        assert.equal(lr.meshCount, 1, `hall LOD${lod} should stay single mesh on matte_voxel`);
        assert.deepEqual(lr.materialKeys, ['matte_voxel']);
      }
      verts.push(lr.vertexCount);
      tris.push(lr.triangleCount);
    }

    assert.ok(verts[2] < verts[1] && verts[1] < verts[0], `${spec.id} non-monotonic verts: ${verts}`);
    assert.ok(tris[2] < tris[1] && tris[1] < tris[0], `${spec.id} non-monotonic tris: ${tris}`);
    assert.ok(verts[2] <= MAX_LOD2_VERTS, `${spec.id} LOD2 verts ${verts[2]} exceeds ${MAX_LOD2_VERTS}`);
    lod2VertsTotal += verts[2];

    // Confirm raw grid matches VoxelCraftGrid native clamp & stats without post-override
    const entry = lib.getEntry('palace_precinct', 1, spec.id).entry;
    for (const lod of [0, 1, 2]) {
      const snap = captureRawGrid(entry, lod);
      assert.deepEqual(snap.tags, ['root']);
      assert.equal(snap.grid instanceof VoxelCraftGrid, true);
      assert.equal(snap.grid.voxelSizeMeters, EXPECTED_VS[lod]);
      assert.equal(snap.statsVs, EXPECTED_VS[lod]);
      assert.equal(snap.solidVoxels, countSolid(snap.grid));
    }
    // Null/undefined/NaN options default safely to LOD0 and dispose cleanly
    for (const edgeOpt of [undefined, null, {}, { lod: Number.NaN }]) {
      const h = entry.build(edgeOpt);
      assert.equal(h.stats.voxelSizeMeters, 0.1, `${spec.id} edge option ${String(edgeOpt)}`);
      h.dispose();
      assert.equal(h.isDisposed?.() ?? h.disposed, true);
    }
  }

  assert.ok(
    lod2VertsTotal <= BASELINE_LOD2_VERTS_TOTAL,
    `combined LOD2 verts ${lod2VertsTotal} exceeded baseline ${BASELINE_LOD2_VERTS_TOTAL}`,
  );

  // Even with all 6 WP-22W modules built cleanly, whole-plan compatibility stays blocked without review/other 5
  const compat = reviewComplexCompatibility({
    mode: 'create',
    plan: PALACE_PLAN,
    world: { generatorVersion: 1 },
    prototypeLibrary: lib,
  });
  assert.equal(compat.ok, false);
  assert.equal(compat.reason, 'untested');

  // Verify owned BufferGeometry disposal tracking and idempotent release per module
  assert.equal(lib.activeGeometryCount, TARGET_MODULES.length * 3);
  assert.equal(lib.activeGridCount, TARGET_MODULES.length * 3);
  for (const spec of TARGET_MODULES) {
    const counts = [0, 0, 0];
    for (const lod of [0, 1, 2]) {
      const geo = lib.getGeometry('palace_precinct', 1, spec.id, lod);
      assert.ok(geo?.isBufferGeometry, `${spec.id} LOD${lod} owned geometry`);
      geo.addEventListener('dispose', () => { counts[lod] += 1; });
    }
    assert.equal(lib.releaseModule('palace_precinct', 1, spec.id), true);
    assert.equal(lib.releaseModule('palace_precinct', 1, spec.id), false);
    assert.deepEqual(counts, [1, 1, 1]);
  }
  assert.equal(lib.builtCount, 0);
  assert.equal(lib.activeGeometryCount, 0);
  assert.equal(lib.activeGridCount, 0);
});

test('portal semantics, cross-LOD walkway elevation, and roof/upper accessibility hold across all 3 LODs', async (t) => {
  const lib = new PrototypeLibrary();
  t.after(() => lib.dispose());
  await lib.load();
  const profile = walkProfile();

  const reports = new Map(TARGET_IDS.map((id) => [id, lib.buildModule(PALACE_PLAN, id)]));

  // 1. Wall: 4m depth, +/-X rampart_walk open & connected, walkway Y aligned within 0.10m (<= maxStepUp 0.30m)
  const wall = reports.get('wall');
  const wallFloors = wall.lods.map((l) => l.portals.find((p) => p.key === '+X:rampart_walk').floorYs[0]);
  assert.deepEqual(wallFloors, [0.3, 0.2, 0.25]);
  assert.ok(Math.abs(wallFloors[2] - wallFloors[0]) <= 0.05 + 1e-9);
  assert.ok(Math.abs(wallFloors[2] - wallFloors[1]) <= 0.05 + 1e-9);
  for (const lod of [0, 1, 2]) {
    const l = wall.lods[lod];
    assert.deepEqual(l.walkability.semantic.connectedPairs, [['+X:rampart_walk', '-X:rampart_walk']]);
    for (const p of l.portals) {
      assert.equal(p.open, true);
      assert.equal(p.hasStance, true);
      assert.ok(p.openWidthM >= 2.2 - 1e-6);
      assert.ok(p.clearHeightM >= 3.6 - 1e-6);
    }
  }

  // 2. Corner: +X/+Z connected, floor aligned (flush with wall LOD2), +Y tower_stair hatch open, LOD2 stair stepped
  const corner = reports.get('corner');
  const cornerFloors = corner.lods.map((l) => l.portals.find((p) => p.key === '+X:rampart_link').floorYs[0]);
  assert.deepEqual(cornerFloors, [0.2, 0.2, 0.25]);
  assert.equal(cornerFloors[2], wallFloors[2], 'corner and wall LOD2 walkways must sit flush at 0.25m');
  assert.ok(Math.abs(cornerFloors[0] - wallFloors[0]) <= profile.maxStepM + 1e-9);
  for (const lod of [0, 1, 2]) {
    const l = corner.lods[lod];
    assert.deepEqual(l.walkability.semantic.connectedPairs, [['+X:rampart_link', '+Z:rampart_link']]);
    const hatch = l.portals.find((p) => p.key === '+Y:tower_stair');
    assert.equal(hatch.vertical, true);
    assert.equal(hatch.open, true, `corner LOD${lod} +Y stair hatch must remain open`);
    assert.ok(hatch.openAreaM2 >= 4.0);
  }
  const cornerEntry = lib.getEntry('palace_precinct', 1, 'corner').entry;
  const cornerLod2Grid = captureRawGrid(cornerEntry, 2).grid;
  const cornerWs2 = walkSurface({
    origin: [-4, 0, -4],
    dimX: cornerLod2Grid.dimX,
    dimY: cornerLod2Grid.dimY,
    dimZ: cornerLod2Grid.dimZ,
    cellM: cornerLod2Grid.voxelSizeMeters,
    solid: (x, y, z) => cornerLod2Grid.isSolid(x, y, z),
  }, profile);
  const startNode = cornerWs2.locate([28, 1, 16]);
  assert.ok(startNode >= 0, 'corner LOD2 must have walkable stance near +X rampart portal');
  const seen = new Uint8Array(cornerWs2.size);
  const queue = [startNode];
  seen[startNode] = 1;
  let maxReachY = 0;
  for (let i = 0; i < queue.length; i += 1) {
    const u = queue[i];
    const y = cornerWs2.at(u)[1];
    if (y > maxReachY) maxReachY = y;
    for (let d = 0; d < 4; d += 1) {
      const v = cornerWs2.neighbor(u, d);
      if (v >= 0 && !seen[v]) {
        seen[v] = 1;
        queue.push(v);
      }
    }
  }
  assert.ok(maxReachY >= 1.5 - 1e-6, `corner LOD2 stair should climb >= 1.50m, got ${maxReachY}`);

  // 3. Hall & sanctum: 4-way open, all 6 portal pairs connected across all 3 LODs
  for (const modId of ['hall', 'sanctum']) {
    const rep = reports.get(modId);
    for (const lod of [0, 1, 2]) {
      const l = rep.lods[lod];
      assert.equal(l.walkability.componentCount, 1, `${modId} LOD${lod} single walkable component`);
      assert.equal(l.walkability.semantic.connectedPairs.length, 6, `${modId} LOD${lod} 6 connected pairs`);
      for (const p of l.portals) {
        assert.equal(p.open, true);
        assert.equal(p.hasStance, true);
        assert.ok(p.openWidthM >= 5.0 - 1e-6);
        assert.ok(p.clearHeightM >= 3.2 - 1e-6);
        assert.equal(Math.round(p.anchorAt[1] * 100) / 100, lod === 2 ? 0.25 : 0.2);
      }
    }
  }

  // 4. Roof: -Y sanctum_roof_cap genuinely open and roof surface walkable across all 3 LODs
  const roof = reports.get('roof');
  for (const lod of [0, 1, 2]) {
    const l = roof.lods[lod];
    assert.equal(l.walkability.walkable, true, `roof LOD${lod} must remain walkable`);
    assert.ok(l.walkability.surfaceNodes > 0);
    const cap = l.portals.find((p) => p.key === '-Y:sanctum_roof_cap');
    assert.equal(cap.vertical, true);
    assert.equal(cap.open, true, `roof LOD${lod} -Y sanctum_roof_cap must remain open`);
    assert.ok(cap.openAreaM2 >= 25.0);
  }

  // 5. Spire: -Y tower_cap_seal remains solid/sealed, parapet walk preserved in all 4 quadrants
  const spire = reports.get('spire');
  const spireEntry = lib.getEntry('palace_precinct', 1, 'spire').entry;
  for (const lod of [0, 1, 2]) {
    const l = spire.lods[lod];
    assert.equal(l.walkability.walkable, true);
    const seal = l.portals.find((p) => p.key === '-Y:tower_cap_seal');
    assert.equal(seal.vertical, true);
    assert.equal(seal.open, false, `spire LOD${lod} -Y tower_cap_seal must stay sealed`);
    assert.equal(seal.openAreaM2, 0);
    const g = captureRawGrid(spireEntry, lod).grid;
    const ws = walkSurface({
      origin: [-4, 0, -4],
      dimX: g.dimX,
      dimY: g.dimY,
      dimZ: g.dimZ,
      cellM: g.voxelSizeMeters,
      solid: (x, y, z) => g.isSolid(x, y, z),
    }, profile);
    const expectedParapetY = lod === 1 ? 0.6 : 0.5;
    let north = 0;
    let south = 0;
    let east = 0;
    let west = 0;
    for (let i = 0; i < ws.size; i += 1) {
      const [x, y, z] = ws.at(i);
      if (Math.abs(y - expectedParapetY) > 1e-3) continue;
      if (z < -2.5) north += 1;
      if (z > 2.5) south += 1;
      if (x > 2.5) east += 1;
      if (x < -2.5) west += 1;
    }
    assert.ok(north > 0 && south > 0 && east > 0 && west > 0, `spire LOD${lod} parapet walk missing quadrant`);
  }
});

test('corner-wall, wall-wall, hall-hall, and sanctum-sanctum seams pass verifyPortal across all 3 LODs', async (t) => {
  const lib = new PrototypeLibrary();
  t.after(() => lib.dispose());
  await lib.load();
  const profile = walkProfile();

  // Exercise PrototypeLibrary.measureAddress directly on real palace_precinct pairs
  const directPairs = [
    { group: 'nw', index: [0, 0, 0], neighbors: [{ group: 'north_a', index: [0, 0, 0] }] },
    { group: 'nw', index: [0, 0, 0], neighbors: [{ group: 'west', index: [0, 0, 0] }] },
    { group: 'ne', index: [0, 2, 0], neighbors: [{ group: 'east', index: [0, 2, 0] }] },
    { group: 'se', index: [0, 2, 0], neighbors: [{ group: 'east', index: [0, 2, 17] }] },
    { group: 'sw', index: [0, 2, 0], neighbors: [{ group: 'west', index: [0, 2, 17] }] },
    { group: 'audience', index: [0, 0, 0], neighbors: [{ group: 'audience', index: [0, 0, 1] }] },
    { group: 'central', index: [0, 0, 0], neighbors: [{ group: 'central', index: [0, 0, 1] }] },
  ];
  for (const opts of directPairs) {
    const res = lib.measureAddress({ plan: PALACE_PLAN, siteId: 'wp22w_probe', seed: 1, ...opts });
    const nonSiteFindings = res.findings.filter(
      (f) => f.code !== 'missing_streets' && f.code !== 'site_survey_unverified',
    );
    assert.deepEqual(nonSiteFindings, [], `unexpected findings for ${opts.group}: ${JSON.stringify(nonSiteFindings)}`);
    assert.equal(res.travel.proofs.length, 1, `expected 1 seam proof for ${opts.group}`);
    assert.equal(res.travel.proofs[0].status, 'passed');
  }

  // Verify all 15 X- and Z-normal seam pairs across all 3 LODs directly via walkSurface + verifyPortal
  // (PrototypeLibrary.measureAddress probes LOD0 only and indexes pair.spanM[0] for axis===0 seams).
  const { site } = createComplexSite({ plan: PALACE_PLAN, siteId: 'wp22w_seams', seed: 1 });
  const seamPairs = [
    ['nw', [0, 0, 0], 'north_a', [0, 0, 0]],
    ['nw', [0, 2, 0], 'north_a', [0, 2, 0]],
    ['nw', [0, 2, 0], 'west', [0, 2, 0]],
    ['ne', [0, 2, 0], 'north_b', [9, 2, 0]],
    ['ne', [0, 2, 0], 'east', [0, 2, 0]],
    ['se', [0, 2, 0], 'south_b', [9, 2, 0]],
    ['se', [0, 2, 0], 'east', [0, 2, 17]],
    ['sw', [0, 2, 0], 'south_a', [0, 2, 0]],
    ['sw', [0, 2, 0], 'west', [0, 2, 17]],
    ['south_a', [0, 2, 0], 'south_a', [1, 2, 0]],
    ['west', [0, 2, 0], 'west', [0, 2, 1]],
    ['audience', [0, 0, 0], 'audience', [1, 0, 0]],
    ['audience', [0, 0, 0], 'audience', [0, 0, 1]],
    ['central', [0, 0, 0], 'central', [1, 0, 0]],
    ['central', [0, 0, 0], 'central', [0, 0, 1]],
  ];

  const entries = new Map(TARGET_IDS.map((id) => [id, lib.getEntry('palace_precinct', 1, id).entry]));
  const gridCache = new Map();
  const getGrid = (modId, lod) => {
    const k = `${modId}:${lod}`;
    if (!gridCache.has(k)) gridCache.set(k, captureRawGrid(entries.get(modId), lod).grid);
    return gridCache.get(k);
  };
  const invTurnOf = (yaw) => (4 - (((Math.round(yaw / (Math.PI / 2)) % 4) + 4) % 4)) % 4;
  const sampleLocal = (wp, wc, g, invTurn, vs) => {
    const local = sitePoint({ at: [0, 0, 0], turn: invTurn }, [
      wp[0] - wc.position[0],
      wp[1] - wc.position[1],
      wp[2] - wc.position[2],
    ]);
    const lx = Math.floor((local[0] + g.dimX * vs * 0.5) / vs);
    const ly = Math.floor(local[1] / vs);
    const lz = Math.floor((local[2] + g.dimZ * vs * 0.5) / vs);
    if (lx < 0 || lx >= g.dimX || ly < 0 || ly >= g.dimY || lz < 0 || lz >= g.dimZ) return undefined;
    return g.isSolid(lx, ly, lz);
  };

  for (const [gA, iA, gB, iB] of seamPairs) {
    const cA = site.get(gA, iA);
    const cB = site.get(gB, iB);
    const wA = site.worldCell(cA);
    const wB = site.worldCell(cB);
    const [pair] = site.boundaries([cA, cB]);
    assert.ok(pair && pair.axis !== 1, `expected horizontal shared face for ${gA}<->${gB}`);
    const invA = invTurnOf(wA.yaw);
    const invB = invTurnOf(wB.yaw);
    const leftC = pair.a === cA.id ? cA : cB;
    const rightC = pair.a === cA.id ? cB : cA;
    const minM = [
      Math.min(wA.position[0] - wA.sizeM[0] * 0.5, wB.position[0] - wB.sizeM[0] * 0.5),
      Math.min(wA.position[1], wB.position[1]),
      Math.min(wA.position[2] - wA.sizeM[2] * 0.5, wB.position[2] - wB.sizeM[2] * 0.5),
    ];
    const maxM = [
      Math.max(wA.position[0] + wA.sizeM[0] * 0.5, wB.position[0] + wB.sizeM[0] * 0.5),
      Math.max(wA.position[1] + wA.sizeM[1], wB.position[1] + wB.sizeM[1]),
      Math.max(wA.position[2] + wA.sizeM[2] * 0.5, wB.position[2] + wB.sizeM[2] * 0.5),
    ];
    const tanAxis = pair.axis === 0 ? 2 : 0;
    const spanU = pair.spanM[pair.axis === 0 ? 1 : 0];
    const midU = (spanU[0] + spanU[1]) * 0.5;
    const wMin = Math.min(
      entries.get(leftC.module).complexMeta.portals[0].widthM,
      entries.get(rightC.module).complexMeta.portals[0].widthM,
    );
    const hMin = Math.min(
      entries.get(leftC.module).complexMeta.portals[0].heightM,
      entries.get(rightC.module).complexMeta.portals[0].heightM,
    );

    const floorYByLod = [];
    for (const lod of [0, 1, 2]) {
      const grA = getGrid(cA.module, lod);
      const grB = getGrid(cB.module, lod);
      const vs = EXPECTED_VS[lod];
      const ws = walkSurface({
        origin: minM,
        dimX: Math.round((maxM[0] - minM[0]) / vs),
        dimY: Math.round((maxM[1] - minM[1]) / vs),
        dimZ: Math.round((maxM[2] - minM[2]) / vs),
        cellM: vs,
        solid(x, y, z) {
          const wp = [minM[0] + (x + 0.5) * vs, minM[1] + (y + 0.5) * vs, minM[2] + (z + 0.5) * vs];
          const a = sampleLocal(wp, wA, grA, invA, vs);
          if (a !== undefined) return a;
          return sampleLocal(wp, wB, grB, invB, vs) ?? 0;
        },
      }, profile);
      const findStance = (sign) => {
        const probe = [0, 0, 0];
        probe[pair.axis] = pair.atM - sign * 0.5 * vs;
        probe[tanAxis] = midU;
        for (let y = 1; y < Math.round(4 / vs); y += 1) {
          probe[1] = minM[1] + y * vs;
          const node = ws.locate(ws.toCell(probe));
          if (node >= 0) return ws.at(node);
        }
        return null;
      };
      const stL = findStance(1);
      const stR = findStance(-1);
      assert.ok(stL && stR, `missing seam stance for ${gA}<->${gB} LOD${lod}`);
      const proof = verifyPortal({
        pair,
        profile,
        left: {
          cellId: leftC.id,
          port: 'left',
          at: pair.axis === 0 ? [pair.atM, stL[1], midU] : [midU, stL[1], pair.atM],
          normal: pair.axis === 0 ? [1, 0, 0] : [0, 0, 1],
          widthM: wMin,
          clearHeightM: hMin,
          open: true,
          walkCells: [stL],
        },
        right: {
          cellId: rightC.id,
          port: 'right',
          at: pair.axis === 0 ? [pair.atM, stR[1], midU] : [midU, stR[1], pair.atM],
          normal: pair.axis === 0 ? [-1, 0, 0] : [0, 0, -1],
          widthM: wMin,
          clearHeightM: hMin,
          open: true,
          walkCells: [stR],
        },
      });
      assert.equal(proof.status, 'passed', `${gA}<->${gB} LOD${lod}: ${JSON.stringify(proof.findings)}`);
      floorYByLod.push(stR[1]);
    }
    assert.ok(Math.abs(floorYByLod[2] - floorYByLod[0]) <= 0.1 + 1e-6, `${gA}<->${gB} LOD2 floor drift`);
  }
});

test('independent negative fixtures verify rejection of overrides, bad inspectGrid, multi-channel, and blocked portals', async (t) => {
  const realLib = new PrototypeLibrary();
  t.after(() => realLib.dispose());
  await realLib.load();
  const realWall = realLib.getEntry('palace_precinct', 1, 'wall').entry;

  const cases = [
    {
      name: 'omit_inspect_grid',
      expectedCode: 'missing_grid',
      expectedStatus: 'unverified',
      entry: { ...realWall, id: 'cx_bad_omit', build: (opts) => realWall.build({ lod: opts.lod, lodLevel: opts.lodLevel }) },
    },
    {
      name: 'wrong_inspect_tag',
      expectedCode: 'unexpected_grid_tag',
      expectedStatus: 'failed',
      entry: {
        ...realWall,
        id: 'cx_bad_tag',
        build: (opts) => realWall.build({ ...opts, inspectGrid: (g) => opts.inspectGrid?.(g, `lod${opts.lod}`) }),
      },
    },
    {
      name: 'duplicate_inspect_grid',
      expectedCode: 'duplicate_grid_inspection',
      expectedStatus: 'failed',
      entry: {
        ...realWall,
        id: 'cx_bad_dup',
        build: (opts) => realWall.build({
          ...opts,
          inspectGrid: (g, tag) => {
            opts.inspectGrid?.(g, tag);
            opts.inspectGrid?.(g, tag);
          },
        }),
      },
    },
    {
      name: 'mutate_after_inspect',
      expectedCode: 'grid_mutated_after_inspect',
      expectedStatus: 'failed',
      entry: {
        ...realWall,
        id: 'cx_bad_mutate',
        build: (opts) => realWall.build({
          ...opts,
          inspectGrid: (g, tag) => {
            opts.inspectGrid?.(g, tag);
            g.set(1, g.dimY - 2, Math.floor(g.dimZ / 2), 0x808080, 1);
          },
        }),
      },
    },
    {
      name: 'override_0_4m',
      expectedCode: 'voxel_size_exceeds_kernel_clamp',
      expectedStatus: 'failed',
      entry: makeSyntheticEntry(
        'cx_bad_override',
        'wall',
        [8, 4, 4],
        (opts) => {
          const lod = opts.lod ?? 0;
          if (lod < 2) return realWall.build(opts);
          const g = new VoxelCraftGrid(20, 10, 10, { voxelSizeMeters: 0.4 });
          g.voxelSizeMeters = 0.4;
          g.box(0, 0, 0, 19, 0, 9, 0x676f75, 1);
          g.box(0, 1, 8, 19, 9, 9, 0xc2aa88, 1);
          g.box(0, 1, 0, 19, 3, 1, 0x6b6863, 1);
          opts.inspectGrid?.(g, 'root');
          return buildCraftAssetHandle('cx_bad_override', g, { lodLevel: 0 });
        },
        [...realWall.complexMeta.portals],
      ),
    },
    {
      name: 'multi_channel_metal',
      expectedCode: 'multi_channel_lod',
      expectedStatus: 'unverified',
      entry: {
        ...realWall,
        id: 'cx_bad_channel',
        build: (opts) => realWall.build({
          ...opts,
          inspectGrid: (g, tag) => {
            if (opts.lod === 0) g.set(0, 0, 0, 0xd4a437, 'metal');
            opts.inspectGrid?.(g, tag);
          },
        }),
      },
    },
    {
      name: 'blocked_rampart_portal',
      expectedCode: 'portal_blocked',
      expectedStatus: 'failed',
      entry: {
        ...realWall,
        id: 'cx_bad_blocked',
        build: (opts) => realWall.build({
          ...opts,
          inspectGrid: (g, tag) => {
            if (opts.lod === 2) g.box(g.dimX - 1, 1, 0, g.dimX - 1, g.dimY - 1, g.dimZ - 1, 0xc2aa88, 1);
            opts.inspectGrid?.(g, tag);
          },
        }),
      },
    },
  ];

  for (const tc of cases) {
    const lib = new PrototypeLibrary({ entries: [tc.entry] });
    t.after(() => lib.dispose());
    const rep = lib.buildModule(PALACE_PLAN, 'wall', { cacheFailed: false });
    assert.equal(rep.ok, false, `${tc.name} must be rejected`);
    assert.equal(rep.status, tc.expectedStatus, `${tc.name} status`);
    assert.ok(
      rep.findings.some((f) => f.code === tc.expectedCode),
      `${tc.name} expected ${tc.expectedCode}, got ${JSON.stringify(rep.findings.map((f) => f.code))}`,
    );
    assert.equal(lib.builtCount, 0, `${tc.name} must not leak cache when cacheFailed=false`);
    assert.equal(lib.activeGeometryCount, 0, `${tc.name} must dispose owned geometries on failure`);
    assert.equal(lib.activeGridCount, 0, `${tc.name} must drop grids on failure`);
    lib.dispose();
  }
});

test('CLI single-module build probe passes wall 3-LOD 32x16x16 while keeping strict admission blocked', () => {
  const run = spawnSync(
    process.execPath,
    [CLI, '--prototypes', '--build', '--plan', 'palace_precinct', '--module', 'wall'],
    { encoding: 'utf8' },
  );
  assert.equal(run.status, 0, run.stderr);
  const report = JSON.parse(run.stdout);
  assert.equal(report.ok, true);
  assert.equal(report.probeStatus, 'passed');
  assert.equal(report.scope, 'module');
  assert.equal(report.wholeSite.status, 'unverified');
  assert.equal(report.admission.ok, false);
  assert.equal(report.release.status, 'passed');
  assert.equal(report.release.builtCountAfter, 0);
  assert.equal(report.release.activeGeometriesAfter, 0);
  assert.equal(report.release.activeGridsAfter, 0);
  const wallEntry = report.plans[0].entries[0];
  assert.deepEqual(wallEntry.lods[2].dimensions.gridDims, [32, 16, 16]);
  assert.equal(wallEntry.lods[2].dimensions.voxelSizeMeters, 0.25);

  const strictRun = spawnSync(
    process.execPath,
    [CLI, '--prototypes', '--build', '--strict', '--plan', 'palace_precinct', '--module', 'wall'],
    { encoding: 'utf8' },
  );
  assert.equal(strictRun.status, 1, 'strict single-module probe must remain non-zero without whole-site admission');
});
