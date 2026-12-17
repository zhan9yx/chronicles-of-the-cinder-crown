/**
 * @file tests/turn22-cx-v.test.js
 * Turn 22 WP-22V (A8): verifies the 5 existing palace_precinct circulation and portal
 * prototypes (stair, gate, court, gatehouse, arcade) across native 0.10 / 0.20 / 0.25 m
 * LODs, single root inspectGrid callbacks, single opaque_voxel batch channel, lean
 * decreasing vertex budgets, capsule-climbable stair geometry, inter-module seams,
 * idempotent release, and intact rejection paths.
 *
 * Only loads and builds the 5 WP-22V modules (never all 22 prototypes).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import studies from '../docs/voxel_v3/complex_studies.json' with { type: 'json' };
import { readComplexPlan } from '../src/world/architecture/ComplexPlan.js';
import { walkSurface } from '../src/world/architecture/WalkSurface.js';
import { createComplexSite } from '../src/world/complex/ComplexSite.js';
import { PrototypeLibrary, reviewComplexCompatibility } from '../src/world/complex/PrototypeLibrary.js';
import { verifyPortal, walkProfile } from '../src/world/complex/PortalProof.js';
import { DEFAULT_CAPSULE_CONFIG } from '../src/physics/KinematicCapsule.js';
import { SpatialWorld } from '../src/physics/SpatialWorld.js';
import { createSpatialEvidence } from '../src/app/SpatialEvidence.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../src/core/VoxelCraftKernel.js';

import * as stairMod from '../src/content/packs/complex_prototypes/cx_palace_precinct_stair.js';
import * as gateMod from '../src/content/packs/complex_prototypes/cx_palace_precinct_gate.js';
import * as courtMod from '../src/content/packs/complex_prototypes/cx_palace_precinct_court.js';
import * as gatehouseMod from '../src/content/packs/complex_prototypes/cx_palace_precinct_gatehouse.js';
import * as arcadeMod from '../src/content/packs/complex_prototypes/cx_palace_precinct_arcade.js';

const CLI = resolve('scripts/engineering/check-complex-plans.mjs');
const PALACE_PLAN = readComplexPlan(studies[1]);
const FLAT_SAMPLE = () => ({ heightM: 0, waterY: null, material: 'cobble' });
const PROFILE = walkProfile();
const sha = (value) => createHash('sha256').update(value).digest('hex');

const MODULES = Object.freeze([
  {
    id: 'stair',
    file: 'src/content/packs/complex_prototypes/cx_palace_precinct_stair.js',
    ns: stairMod,
    exports: ['default'],
    expectedPairs: [],
    maxLod2Verts: 2600,
  },
  {
    id: 'gate',
    file: 'src/content/packs/complex_prototypes/cx_palace_precinct_gate.js',
    ns: gateMod,
    exports: ['default'],
    expectedPairs: [['+Z:street', '-Z:precinct_approach']],
    maxLod2Verts: 1200,
  },
  {
    id: 'court',
    file: 'src/content/packs/complex_prototypes/cx_palace_precinct_court.js',
    ns: courtMod,
    exports: ['default'],
    expectedPairs: [['+Z:processional_axis', '-Z:processional_axis']],
    maxLod2Verts: 2000,
  },
  {
    id: 'gatehouse',
    file: 'src/content/packs/complex_prototypes/cx_palace_precinct_gatehouse.js',
    ns: gatehouseMod,
    exports: ['complexMeta', 'default'],
    expectedPairs: [['+X:rampart_link', '-X:rampart_link']],
    maxLod2Verts: 3200,
  },
  {
    id: 'arcade',
    file: 'src/content/packs/complex_prototypes/cx_palace_precinct_arcade.js',
    ns: arcadeMod,
    exports: ['complexMeta', 'default'],
    expectedPairs: [
      ['+X:courtyard_open', '+Z:arcade_walk'],
      ['+X:courtyard_open', '-Z:arcade_walk'],
      ['+Z:arcade_walk', '-Z:arcade_walk'],
    ],
    maxLod2Verts: 2000,
  },
]);

const ENTRIES = Object.freeze(MODULES.map((m) => m.ns.default));
const EXPECTED_VS = Object.freeze([0.1, 0.2, 0.25]);
const EXPECTED_DIMS = Object.freeze([
  [80, 40, 80],
  [40, 20, 40],
  [32, 16, 32],
]);

function makeLibrary(options = {}) {
  return new PrototypeLibrary({ entries: ENTRIES, ...options });
}

function captureGridSnapshot(entry, lod, key = 'lod') {
  const calls = [];
  const handle = entry.build({
    [key]: lod,
    inspectGrid(g, tag) {
      const solid = new Uint8Array(g.dimX * g.dimY * g.dimZ);
      for (let y = 0; y < g.dimY; y += 1) {
        for (let z = 0; z < g.dimZ; z += 1) {
          for (let x = 0; x < g.dimX; x += 1) {
            solid[y * g.dimX * g.dimZ + z * g.dimX + x] = g.isSolid(x, y, z) ? 1 : 0;
          }
        }
      }
      calls.push({ grid: g, tag, cellsCopy: new Uint32Array(g.cells), solid, vs: g.voxelSizeMeters });
    },
  });
  return { handle, calls };
}

function bfsReachable(surface, startNode) {
  const visited = new Uint8Array(surface.size);
  const queue = [];
  let maxY = -Infinity;
  if (startNode >= 0) {
    visited[startNode] = 1;
    queue.push(startNode);
  }
  for (let i = 0; i < queue.length; i += 1) {
    const u = queue[i];
    const y = surface.at(u)[1];
    if (y > maxY) maxY = y;
    for (let d = 0; d < 4; d += 1) {
      const v = surface.neighbor(u, d);
      if (v >= 0 && !visited[v]) {
        visited[v] = 1;
        queue.push(v);
      }
    }
  }
  return { visited, count: queue.length, maxY };
}

test('source hygiene, preserved exports, and zero voxelSizeMeters override across all 5 modules', () => {
  assert.equal(new VoxelCraftGrid(2, 2, 2, { voxelSizeMeters: 0.4 }).voxelSizeMeters, 0.25);
  assert.equal(DEFAULT_CAPSULE_CONFIG.maxStepUp, 0.30);
  const spacedDot = String.fromCharCode(0x20, 0x00b7, 0x20);
  const emojiRe = /\p{Extended_Pictographic}/u;

  for (const mod of MODULES) {
    assert.deepEqual(Object.keys(mod.ns).sort(), mod.exports, `${mod.id} exports unchanged`);
    const entry = mod.ns.default;
    assert.equal(Object.isFrozen(entry), true, `${mod.id} descriptor frozen`);
    assert.equal(entry.id, `cx_palace_precinct_${mod.id}`);
    assert.equal(entry.complexMeta.planId, 'palace_precinct');
    assert.equal(entry.complexMeta.revision, 1);
    assert.equal(entry.complexMeta.moduleId, mod.id);
    assert.equal(entry.complexMeta.interfaceId, mod.id);
    assert.deepEqual(entry.complexMeta.sizeM, [8, 4, 8]);

    const src = readFileSync(resolve(mod.file), 'utf8');
    assert.equal(/\.voxelSizeMeters\s*=/.test(src), false, `${mod.id} must not overwrite voxelSizeMeters`);
    assert.equal(src.includes(spacedDot), false, `${mod.id} must not contain spaced middle dot`);
    assert.equal(emojiRe.test(src), false, `${mod.id} must not contain emoji`);
  }
});

test('all 5 palace circulation modules pass 3-LOD PrototypeLibrary build, budget, and idempotent release', (t) => {
  const lib = makeLibrary();
  t.after(() => lib.dispose());
  assert.equal(lib.builtCount, 0);
  assert.equal(lib.activeGeometryCount, 0);
  assert.equal(lib.activeGridCount, 0);

  for (const mod of MODULES) {
    const rep = lib.buildModule(PALACE_PLAN, mod.id);
    assert.equal(rep.ok, true, `${mod.id} failed: ${JSON.stringify(rep.findings)}`);
    assert.equal(rep.status, 'passed', `${mod.id} status`);
    assert.equal(rep.geometryStatus, 'passed', `${mod.id} geometryStatus`);
    assert.equal(rep.gridStatus, 'passed', `${mod.id} gridStatus`);
    assert.equal(rep.channel, 'opaque_voxel', `${mod.id} single batch channel`);
    assert.deepEqual(rep.findings, [], `${mod.id} zero findings`);

    const verts = [];
    for (const lod of [0, 1, 2]) {
      const lr = rep.lods[lod];
      assert.equal(lr.status, 'passed', `${mod.id} LOD${lod}`);
      assert.equal(lr.built, true);
      assert.equal(lr.hasGrid, true);
      assert.equal(lr.inspectGridCalls, 1, `${mod.id} LOD${lod} single inspectGrid call`);
      assert.deepEqual(lr.inspectGridTags, ['root'], `${mod.id} LOD${lod} root tag`);
      assert.equal(lr.voxelSizeMeters, EXPECTED_VS[lod], `${mod.id} LOD${lod} voxelSize`);
      assert.deepEqual(lr.gridDims, EXPECTED_DIMS[lod], `${mod.id} LOD${lod} gridDims`);
      assert.deepEqual(lr.gridSpanM, [8, 4, 8], `${mod.id} LOD${lod} gridSpanM`);
      assert.deepEqual(lr.bounds.min, [-4, 0, -4], `${mod.id} LOD${lod} bounds.min`);
      assert.deepEqual(lr.bounds.max, [4, 4, 4], `${mod.id} LOD${lod} bounds.max`);
      assert.deepEqual(lr.bounds.extent, [8, 4, 8], `${mod.id} LOD${lod} bounds.extent`);
      assert.equal(lr.channel, 'opaque_voxel');
      assert.deepEqual(lr.channels, ['opaque_voxel']);
      assert.equal(lr.handleDisposed, true);
      assert.equal(lr.walkability.walkable, true);
      assert.deepEqual(lr.walkability.semantic.connectedPairs, mod.expectedPairs, `${mod.id} LOD${lod} pairs`);

      const expectedFloor = lod === 2 ? 0.25 : 0.2;
      for (const p of lr.portals) {
        assert.equal(p.offFace, false, `${mod.id} LOD${lod} ${p.key} on face`);
        if (p.vertical) {
          assert.equal(p.open, true, `${mod.id} LOD${lod} vertical ${p.key} open`);
        } else if (!p.extendsAboveCellY) {
          assert.equal(p.open, true, `${mod.id} LOD${lod} ${p.key} open`);
          assert.equal(p.hasStance, true, `${mod.id} LOD${lod} ${p.key} hasStance`);
          assert.deepEqual(p.floorYs, [expectedFloor], `${mod.id} LOD${lod} ${p.key} flush floor`);
        }
      }
      verts.push(lr.vertexCount);
    }

    assert.ok(verts[0] > verts[1] && verts[1] > verts[2] && verts[2] > 0, `${mod.id} decreasing verts: ${verts}`);
    assert.ok(verts[2] <= mod.maxLod2Verts, `${mod.id} LOD2 verts ${verts[2]} <= ${mod.maxLod2Verts}`);
    assert.equal(rep.lods[2].meshCount, 1, `${mod.id} LOD2 single mesh bucket`);

    const disposeCounts = [0, 0, 0];
    for (const lod of [0, 1, 2]) {
      const geo = lib.getGeometry('palace_precinct', 1, mod.id, lod);
      assert.ok(geo?.isBufferGeometry, `${mod.id} LOD${lod} BufferGeometry`);
      geo.addEventListener('dispose', () => { disposeCounts[lod] += 1; });
    }
    assert.equal(lib.builtCount, 1);
    assert.equal(lib.activeGeometryCount, 3);
    assert.equal(lib.activeGridCount, 3);
    assert.equal(lib.releaseModule('palace_precinct', 1, mod.id), true);
    assert.equal(lib.releaseModule('palace_precinct', 1, mod.id), false);
    assert.deepEqual(disposeCounts, [1, 1, 1], `${mod.id} disposed once per LOD`);
    assert.equal(lib.builtCount, 0);
    assert.equal(lib.activeGeometryCount, 0);
    assert.equal(lib.activeGridCount, 0);
  }
});

test('direct build() keeps grid immutable after root callback and tolerates omitted options', () => {
  for (const mod of MODULES) {
    const entry = mod.ns.default;
    for (const lod of [0, 1, 2]) {
      const optKey = lod === 1 ? 'lodLevel' : 'lod';
      const { handle, calls } = captureGridSnapshot(entry, lod, optKey);
      assert.equal(calls.length, 1, `${mod.id} LOD${lod} single callback`);
      assert.equal(calls[0].tag, 'root', `${mod.id} LOD${lod} root tag`);
      assert.equal(calls[0].vs, EXPECTED_VS[lod]);
      assert.equal(calls[0].grid.voxelSizeMeters, EXPECTED_VS[lod]);
      assert.deepEqual(calls[0].grid.cells, calls[0].cellsCopy, `${mod.id} LOD${lod} grid immutable after callback`);
      assert.equal(handle.stats.voxelSizeMeters, EXPECTED_VS[lod]);
      assert.equal(handle.isDisposed(), false);
      handle.dispose();
      assert.equal(handle.isDisposed(), true);
      handle.dispose();
      assert.equal(handle.isDisposed(), true);
    }
    const bare = entry.build();
    assert.equal(bare.stats.voxelSizeMeters, 0.1);
    bare.dispose();
  }
});

test('stair flights climb continuously within capsule maxStepUp on all 3 LODs including LOD2', () => {
  const entry = stairMod.default;
  for (const lod of [0, 1, 2]) {
    const { handle, calls } = captureGridSnapshot(entry, lod);
    const { grid: g, solid } = calls[0];
    const { dimX, dimY, dimZ } = g;
    const vs = EXPECTED_VS[lod];
    handle.dispose();

    // Verify monotonic flight risers never exceed maxStepUp across both West and East flights
    const flightXCenters = [Math.round((-2.15 + 4) / vs), Math.round((2.15 + 4) / vs)];
    for (const fx of flightXCenters) {
      let prevTop = -1;
      for (let vz = dimZ - 1; vz >= 0; vz -= 1) {
        let top = 0;
        for (let vy = dimY - 1; vy >= 0; vy -= 1) {
          if (solid[vy * dimX * dimZ + vz * dimX + fx]) {
            top = (vy + 1) * vs;
            break;
          }
        }
        if (prevTop >= 0) {
          const rise = Math.round((top - prevTop) * 1000) / 1000;
          assert.ok(rise >= 0, `stair LOD${lod} x=${fx} z=${vz} drop ${rise}`);
          assert.ok(rise <= PROFILE.maxStepM + 1e-6, `stair LOD${lod} x=${fx} z=${vz} rise ${rise} > ${PROFILE.maxStepM}`);
        }
        prevTop = top;
      }
      assert.equal(Math.round(prevTop * 1000) / 1000, 4.0, `stair LOD${lod} reaches 4.0m terrace`);
    }

    const margin = Math.ceil(PROFILE.radiusM / vs);
    const startY = lod === 0 ? 2 : 1;

    // Single-cell reach hits exact theoretical headroom ceiling
    const wsSingle = walkSurface({
      origin: [-4, 0, -4],
      dimX,
      dimY,
      dimZ,
      cellM: vs,
      solid: (x, y, z) => solid[y * dimX * dimZ + z * dimX + x],
    }, PROFILE);
    const startSingle = wsSingle.locate([Math.floor(dimX / 2), startY, dimZ - 1 - margin]);
    assert.ok(startSingle >= 0, `stair LOD${lod} apron stance`);
    const singleReach = bfsReachable(wsSingle, startSingle);
    const expectedCeiling = Math.round((4.0 - Math.ceil(PROFILE.heightM / vs) * vs) * 1000) / 1000;
    assert.equal(Math.round(singleReach.maxY * 1000) / 1000, expectedCeiling, `stair LOD${lod} single-cell ceiling`);

    // Open-sky reach climbs continuously from apron to 4.0m terrace on both flights
    const padY = Math.ceil(2.0 / vs);
    const wsOpen = walkSurface({
      origin: [-4, 0, -4],
      dimX,
      dimY: dimY + padY,
      dimZ,
      cellM: vs,
      solid: (x, y, z) => (y < dimY ? solid[y * dimX * dimZ + z * dimX + x] : 0),
    }, PROFILE);
    const startOpen = wsOpen.locate([Math.floor(dimX / 2), startY, dimZ - 1 - margin]);
    const openReach = bfsReachable(wsOpen, startOpen);
    assert.equal(Math.round(openReach.maxY * 1000) / 1000, 4.0, `stair LOD${lod} full 4.0m reach`);
    for (const fx of flightXCenters) {
      const topNode = wsOpen.locate([fx, dimY, margin]);
      assert.ok(topNode >= 0 && openReach.visited[topNode] === 1, `stair LOD${lod} flight x=${fx} reaches terrace`);
    }
  }
});

test('real address probes prove gate street entry and flush seams across gate, court, stair, arcade, gatehouse', (t) => {
  const lib = makeLibrary();
  t.after(() => lib.dispose());

  // Gate without terrain sample fails closed
  const noTerrain = lib.measureAddress({
    plan: PALACE_PLAN,
    siteId: 'palace_v',
    seed: 1,
    group: 'south_gate',
    index: [0, 0, 0],
  });
  assert.equal(noTerrain.ok, false);
  assert.ok(noTerrain.findings.some((f) => f.code === 'missing_street_terrain'));

  // Standalone south_gate and rotated north_gate pass with real street door crossings
  for (const group of ['south_gate', 'north_gate']) {
    const res = lib.measureAddress({
      plan: PALACE_PLAN,
      siteId: 'palace_v',
      seed: 1,
      group,
      index: [0, 0, 0],
      sample: FLAT_SAMPLE,
    });
    assert.equal(res.status, 'passed', `${group} failed: ${JSON.stringify(res.findings)}`);
    assert.deepEqual(res.findings, []);
    assert.ok(res.travel.access[0].routes[0].threshold !== null, `${group} crossed real gate threshold`);
  }

  // Gate + court seam proof passes with clear SpatialEvidence sweep and zero missing_grid/clamp findings
  const spatialWorld = new SpatialWorld();
  const spatialEvidence = createSpatialEvidence({ spatialWorld });
  t.after(() => spatialEvidence.dispose());
  const { site } = createComplexSite({ plan: PALACE_PLAN, siteId: 'palace_v', seed: 1, sample: FLAT_SAMPLE });
  const beforeSnap = site.snapshot();

  const gateCourt = lib.measureAddress({
    site,
    group: 'south_gate',
    index: [0, 0, 0],
    neighbors: [{ group: 'approach', index: [0, 0, 9] }],
    sample: FLAT_SAMPLE,
    spatialEvidence,
  });
  assert.deepEqual(site.snapshot(), beforeSnap, 'measureAddress must not mutate caller site');
  assert.equal(gateCourt.spatial.status, 'passed', JSON.stringify(gateCourt.spatial));
  assert.equal(gateCourt.travel.proofs.length, 1);
  assert.equal(gateCourt.travel.proofs[0].status, 'passed', JSON.stringify(gateCourt.travel.proofs[0]));
  assert.equal(gateCourt.findings.some((f) => f.code === 'missing_grid'), false);
  assert.equal(gateCourt.findings.some((f) => f.code === 'voxel_size_exceeds_kernel_clamp'), false);
  assert.equal(gateCourt.findings.some((f) => f.code === 'lod_walkability_mismatch'), false);
  assert.equal(gateCourt.findings.some((f) => f.code === 'no_door_crossing'), false);

  // Adjacent pairs within the 5 WP-22V modules all produce passed verifyPortal seam proofs
  const pairs = [
    ['approach', [0, 0, 0], 'approach', [0, 0, 1]],
    ['approach', [0, 0, 0], 'stairs', [0, 0, 0]],
    ['west_arcade', [0, 0, 7], 'west_court', [0, 0, 0]],
    ['west_arcade', [0, 0, 0], 'west_arcade', [0, 0, 1]],
    ['north_gate_upper', [0, 0, 0], 'north_gate_upper', [1, 0, 0]],
  ];
  for (const [gA, iA, gB, iB] of pairs) {
    const res = lib.measureAddress({
      site,
      group: gA,
      index: iA,
      neighbors: [{ group: gB, index: iB }],
      sample: FLAT_SAMPLE,
    });
    assert.equal(res.travel.proofs.length, 1, `${gA}->${gB} proof count`);
    assert.equal(res.travel.proofs[0].status, 'passed', `${gA}->${gB} proof: ${JSON.stringify(res.travel.proofs[0])}`);
  }
});

test('LOD2 (0.25m) flush portal seams pass verifyPortal directly across gate->court->stair and arcade->court', () => {
  const vs = 0.25;
  const dim = 32;
  const snapOf = (entry) => {
    const { handle, calls } = captureGridSnapshot(entry, 2);
    handle.dispose();
    return calls[0].solid;
  };
  const sGate = snapOf(gateMod.default);
  const sCourt = snapOf(courtMod.default);
  const sStair = snapOf(stairMod.default);
  const sArcade = snapOf(arcadeMod.default);
  const at = (solid, x, y, z) => (
    x >= 0 && x < dim && y >= 0 && y < 16 && z >= 0 && z < dim
      ? solid[y * dim * dim + z * dim + x]
      : 0
  );

  // Check consecutive Z pairs at y = 0: A occupies z = [0, 8], B occupies z = [8, 16]
  const zPairs = [
    ['stair', sStair, 'court', sCourt, 5.6, 3.0],
    ['court', sCourt, 'gate', sGate, 4.0, 3.2],
    ['arcade', sArcade, 'court', sCourt, 4.4, 3.0],
  ];
  for (const [nameA, solidA, nameB, solidB, widthM, clearHeightM] of zPairs) {
    const ws = walkSurface({
      origin: [-4, 0, 0],
      dimX: dim,
      dimY: 16,
      dimZ: dim * 2,
      cellM: vs,
      solid: (x, y, z) => (z < dim ? at(solidA, x, y, z) : at(solidB, x, y, z - dim)),
    }, PROFILE);
    const nA = ws.locate([16, 1, dim - 1]);
    const nB = ws.locate([16, 1, dim]);
    assert.ok(nA >= 0 && nB >= 0, `LOD2 ${nameA}->${nameB} stances`);
    assert.ok([0, 1, 2, 3].some((d) => ws.neighbor(nA, d) === nB), `LOD2 ${nameA}->${nameB} connected`);
    const proof = verifyPortal({
      pair: { a: nameA, b: nameB, axis: 2, atM: 8, spanM: [[-4, 4], [0, 4]] },
      left: { cellId: nameA, port: 'pz', at: [0, 0.25, 8], normal: [0, 0, 1], widthM, clearHeightM, open: true, walkCells: [ws.at(nA)] },
      right: { cellId: nameB, port: 'nz', at: [0, 0.25, 8], normal: [0, 0, -1], widthM, clearHeightM, open: true, walkCells: [ws.at(nB)] },
      profile: PROFILE,
    });
    assert.equal(proof.status, 'passed', `LOD2 ${nameA}->${nameB}: ${JSON.stringify(proof.findings)}`);
  }
});

test('rejection paths stay intact for bad inspectGrid, overrides, foreign plan, unreviewed site, and CLI scope', (t) => {
  const baseStair = stairMod.default;
  const subPlan = readComplexPlan({
    version: 1,
    id: 'palace_precinct',
    revision: 1,
    modules: [{ id: 'stair', interfaceId: 'stair', sizeM: [8, 4, 8] }],
    groups: [{ id: 's', atM: [0, 0, 0], repeat: [1, 1, 1], choices: ['stair'], turn: 0 }],
    streets: [{ group: 's', index: [0, 0, 0], port: 'street' }],
  });

  const makeWrapped = (wrapBuild) => Object.freeze({
    ...baseStair,
    build(options = {}) {
      return wrapBuild(options);
    },
  });

  const badCases = [
    [
      'missing_grid',
      makeWrapped((opts) => baseStair.build({ ...opts, inspectGrid: undefined })),
    ],
    [
      'unexpected_grid_tag',
      makeWrapped((opts) => baseStair.build({
        ...opts,
        inspectGrid: (g) => opts.inspectGrid?.(g, 'lod0'),
      })),
    ],
    [
      'duplicate_grid_inspection',
      makeWrapped((opts) => baseStair.build({
        ...opts,
        inspectGrid: (g, tag) => {
          opts.inspectGrid?.(g, tag);
          opts.inspectGrid?.(g, tag);
        },
      })),
    ],
    [
      'grid_mutated_after_inspect',
      makeWrapped((opts) => baseStair.build({
        ...opts,
        inspectGrid: (g, tag) => {
          opts.inspectGrid?.(g, tag);
          if (g.isSolid(g.dimX >> 1, g.dimY - 1, g.dimZ - 1)) g.clear(g.dimX >> 1, g.dimY - 1, g.dimZ - 1);
          else g.set(g.dimX >> 1, g.dimY - 1, g.dimZ - 1, 0xff00ff, 1);
        },
      })),
    ],
    [
      'voxel_size_exceeds_kernel_clamp',
      makeWrapped((opts) => {
        const lod = opts.lod ?? opts.lodLevel ?? 0;
        if (lod !== 2) return baseStair.build(opts);
        const g = new VoxelCraftGrid(20, 10, 20, { voxelSizeMeters: 0.4 });
        g.voxelSizeMeters = 0.4;
        g.box(0, 0, 0, 19, 9, 19, 0x808080, 1);
        opts.inspectGrid?.(g, 'root');
        const h = buildCraftAssetHandle(baseStair.id, g, { lodLevel: 0 });
        h.complexMeta = baseStair.complexMeta;
        return h;
      }),
    ],
  ];

  for (const [expectedCode, entry] of badCases) {
    const badLib = new PrototypeLibrary({ entries: [entry] });
    const rep = badLib.buildModule(subPlan, 'stair', { cacheFailed: false });
    assert.equal(rep.ok, false, `${expectedCode} must fail`);
    assert.ok(rep.findings.some((f) => f.code === expectedCode), `expected ${expectedCode} in ${JSON.stringify(rep.findings)}`);
    assert.equal(badLib.builtCount, 0, `${expectedCode} cacheFailed:false leaks 0 cache`);
    assert.equal(badLib.activeGeometryCount, 0, `${expectedCode} leaks 0 geometries`);
    assert.equal(badLib.activeGridCount, 0, `${expectedCode} leaks 0 grids`);
    badLib.dispose();
  }

  // Foreign plan lookup isolation and unreviewed site block
  const lib = makeLibrary();
  t.after(() => lib.dispose());
  const foreign = lib.getEntry('courtyard_hotel', 1, 'stair');
  assert.equal(foreign.ok, false);
  assert.equal(foreign.reason, 'missing_prototype');
  assert.equal(foreign.findings[0].detail, 'foreign_plan_or_revision_only');

  const partialPlan = reviewComplexCompatibility({
    mode: 'create',
    plan: PALACE_PLAN,
    world: { generatorVersion: 1 },
    prototypeLibrary: lib,
  });
  assert.equal(partialPlan.ok, false);
  assert.equal(partialPlan.reason, 'missing_dependency');

  const unreviewedSub = reviewComplexCompatibility({
    mode: 'create',
    plan: subPlan,
    world: { generatorVersion: 1 },
    prototypeLibrary: lib,
  });
  assert.equal(unreviewedSub.ok, false);
  assert.equal(unreviewedSub.reason, 'untested');

  // toRenderLibrary rejects missing digests, accepts matching hex64 digest
  lib.buildModule(subPlan, 'stair');
  const noDigest = lib.toRenderLibrary(subPlan, { requireDigest: true, requireVerified: true });
  assert.equal(noDigest.ok, false);
  assert.ok(noDigest.findings.some((f) => f.code === 'missing_source_digest'));

  const digest = sha('palace-stair-v22');
  const dLib = makeLibrary({ digests: { cx_palace_precinct_stair: digest } });
  t.after(() => dLib.dispose());
  assert.equal(dLib.buildModule(subPlan, 'stair').ok, true);
  const withDigest = dLib.toRenderLibrary(subPlan, { requireDigest: true, requireVerified: true });
  assert.equal(withDigest.ok, true);
  assert.equal(withDigest.library.get('stair').length, 3);

  // CLI single-module build passes probe and exits 0; --strict rejects single-module admission
  const okCli = spawnSync(process.execPath, [CLI, '--prototypes', '--build', '--plan', 'palace_precinct', '--module', 'stair'], {
    encoding: 'utf8',
  });
  assert.equal(okCli.status, 0, okCli.stderr || okCli.stdout);
  const okPayload = JSON.parse(okCli.stdout);
  assert.equal(okPayload.probeStatus, 'passed');
  assert.equal(okPayload.wholeSite.status, 'unverified');
  assert.equal(okPayload.admission.ok, false);
  assert.equal(okPayload.release.builtCountAfter, 0);
  assert.equal(okPayload.release.activeGeometriesAfter, 0);

  const strictCli = spawnSync(process.execPath, [CLI, '--prototypes', '--build', '--plan', 'palace_precinct', '--module', 'stair', '--strict'], {
    encoding: 'utf8',
  });
  assert.notEqual(strictCli.status, 0, 'single-module scope must fail --strict admission');
});
