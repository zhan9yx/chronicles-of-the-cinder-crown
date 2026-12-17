/**
 * @file tests/turn22-cx-t.test.js
 * Turn 22 WP-22T verification suite for the 5 Courtyard Hotel circulation
 * complex prototypes: lobby, stair, turn, landing, and gallery.
 *
 * Covers:
 * - Static source integrity (no post-hoc voxelSizeMeters override, no 0.4m LOD2,
 *   no new named exports, no space-middot or emoji).
 * - Exact single `options.inspectGrid(g, 'root')` callback per LOD with zero
 *   post-callback grid mutation and exact 0.10 / 0.20 / 0.25 m resolutions.
 * - Full 3-LOD `PrototypeLibrary.buildModule` verification, single `opaque_voxel`
 *   channel, monotonic vertex reduction, flush floor elevations, and idempotent
 *   geometry/cache disposal.
 * - `PrototypeLibrary.measureAddress` street-to-lobby crossing and Z-axis seams.
 * - Direct `walkSurface` + `verifyPortal` + `pairBoundaries` checks across ALL 3
 *   LODs for both X-axis and Z-axis facing seams, L-corner turns, and multi-story
 *   continuous circulation (gallery -> turn -> landing -> stacked stair).
 * - Real rejection paths via `PrototypeLibrary` wrappers and strict CLI admission.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

import { readComplexPlan } from '../src/world/architecture/ComplexPlan.js';
import { walkSurface } from '../src/world/architecture/WalkSurface.js';
import { pairBoundaries } from '../src/world/complex/BoundaryPairs.js';
import { createComplexSite } from '../src/world/complex/ComplexSite.js';
import { verifyPortal, walkProfile } from '../src/world/complex/PortalProof.js';
import { PrototypeLibrary } from '../src/world/complex/PrototypeLibrary.js';
import { sitePoint } from '../src/world/complex/SiteFit.js';

import * as lobbyMod from '../src/content/packs/complex_prototypes/cx_courtyard_hotel_lobby.js';
import * as stairMod from '../src/content/packs/complex_prototypes/cx_courtyard_hotel_stair.js';
import * as turnMod from '../src/content/packs/complex_prototypes/cx_courtyard_hotel_turn.js';
import * as landingMod from '../src/content/packs/complex_prototypes/cx_courtyard_hotel_landing.js';
import * as galleryMod from '../src/content/packs/complex_prototypes/cx_courtyard_hotel_gallery.js';

const ROOT = process.cwd();
const CLI = resolve(ROOT, 'scripts/engineering/check-complex-plans.mjs');
const PLANS = JSON.parse(readFileSync(resolve(ROOT, 'docs/voxel_v3/complex_studies.json'), 'utf8'));
const HOTEL_PLAN = readComplexPlan(PLANS.find((p) => p.id === 'courtyard_hotel'));

const EXPECTED_VS = Object.freeze([0.1, 0.2, 0.25]);
const EXPECTED_DIMS = Object.freeze([
  Object.freeze([80, 40, 80]),
  Object.freeze([40, 20, 40]),
  Object.freeze([32, 16, 32]),
]);
const EXPECTED_FLOOR_Y = Object.freeze([0.2, 0.2, 0.25]);
const FLAT_SAMPLE = () => ({ heightM: 0, waterY: null, material: 'stone' });

const MODULES = Object.freeze([
  {
    id: 'lobby',
    entryId: 'cx_courtyard_hotel_lobby',
    file: 'src/content/packs/complex_prototypes/cx_courtyard_hotel_lobby.js',
    ns: lobbyMod,
    expectedExports: ['default'],
    expectedPortalCount: 2,
    expectedWalkSurfaces: ['lobby_marble_floor'],
  },
  {
    id: 'stair',
    entryId: 'cx_courtyard_hotel_stair',
    file: 'src/content/packs/complex_prototypes/cx_courtyard_hotel_stair.js',
    ns: stairMod,
    expectedExports: ['default'],
    expectedPortalCount: 3,
    expectedWalkSurfaces: ['lower_landing', 'mid_landing', 'stair_flights'],
  },
  {
    id: 'turn',
    entryId: 'cx_courtyard_hotel_turn',
    file: 'src/content/packs/complex_prototypes/cx_courtyard_hotel_turn.js',
    ns: turnMod,
    expectedExports: ['complexMeta', 'default'],
    expectedPortalCount: 4,
    expectedWalkSurfaces: ['corner_gallery_floor'],
  },
  {
    id: 'landing',
    entryId: 'cx_courtyard_hotel_landing',
    file: 'src/content/packs/complex_prototypes/cx_courtyard_hotel_landing.js',
    ns: landingMod,
    expectedExports: ['default'],
    expectedPortalCount: 3,
    expectedWalkSurfaces: ['landing_stone_floor'],
  },
  {
    id: 'gallery',
    entryId: 'cx_courtyard_hotel_gallery',
    file: 'src/content/packs/complex_prototypes/cx_courtyard_hotel_gallery.js',
    ns: galleryMod,
    expectedExports: ['default'],
    expectedPortalCount: 3,
    expectedWalkSurfaces: ['gallery_corridor_floor'],
  },
]);

const ENTRY_BY_ID = Object.freeze(Object.fromEntries(MODULES.map((m) => [m.id, m.ns.default])));

const FACE_NORMALS = Object.freeze({
  '+X': [1, 0, 0],
  '-X': [-1, 0, 0],
  '+Y': [0, 1, 0],
  '-Y': [0, -1, 0],
  '+Z': [0, 0, 1],
  '-Z': [0, 0, -1],
});

function faceFromVec(v) {
  if (v[0] > 0.5) return '+X';
  if (v[0] < -0.5) return '-X';
  if (v[1] > 0.5) return '+Y';
  if (v[1] < -0.5) return '-Y';
  if (v[2] > 0.5) return '+Z';
  return '-Z';
}

function rotateFace(face, turn) {
  const n = FACE_NORMALS[face];
  if (n[1] !== 0) return face;
  return faceFromVec(sitePoint({ at: [0, 0, 0], turn }, n));
}

function normalizeTurn(yawRad) {
  return ((Math.round(yawRad / (Math.PI / 2)) % 4) + 4) % 4;
}

function snapshotGridSolid(g) {
  const total = g.dimX * g.dimY * g.dimZ;
  const bits = new Uint8Array(total);
  const strideY = g.dimX * g.dimZ;
  let count = 0;
  for (let y = 0; y < g.dimY; y += 1) {
    const by = y * strideY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const bz = by + z * g.dimX;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.isSolid(x, y, z)) {
          bits[bz + x] = 1;
          count += 1;
        }
      }
    }
  }
  return { bits, count, dimX: g.dimX, dimY: g.dimY, dimZ: g.dimZ, vs: g.voxelSizeMeters };
}

function buildGridCache(lod) {
  const cache = new Map();
  for (const mod of MODULES) {
    let captured = null;
    const handle = mod.ns.default.build({
      lod,
      inspectGrid(g) {
        captured = snapshotGridSolid(g);
      },
    });
    handle.dispose();
    assert.ok(captured, `${mod.id} lod${lod} must supply grid`);
    cache.set(mod.id, captured);
  }
  return cache;
}

function buildStitchedWalkSurface(site, placements, gridCache, lod, extra = {}) {
  const vs = EXPECTED_VS[lod];
  const profile = walkProfile();
  const infos = placements.map(({ group, index }) => {
    const cell = site.get(group, index);
    const wCell = site.worldCell(cell);
    const turn = normalizeTurn(wCell.yaw);
    const invTurn = (4 - turn) % 4;
    const snap = gridCache.get(cell.module);
    assert.ok(snap, `Missing cached grid for ${cell.module}`);
    return {
      cell,
      wCell,
      turn,
      invTurn,
      snap,
      minX: wCell.position[0] - 4,
      maxX: wCell.position[0] + 4,
      minY: wCell.position[1],
      maxY: wCell.position[1] + 4,
      minZ: wCell.position[2] - 4,
      maxZ: wCell.position[2] + 4,
    };
  });

  const padMinY = extra.streetPadZ ? vs : 0;
  const padMaxZ = extra.streetPadZ ?? 0;
  const minX = Math.min(...infos.map((i) => i.minX));
  const maxX = Math.max(...infos.map((i) => i.maxX));
  const minY = Math.min(...infos.map((i) => i.minY)) - padMinY;
  const maxY = Math.max(...infos.map((i) => i.maxY));
  const minZ = Math.min(...infos.map((i) => i.minZ));
  const maxZ = Math.max(...infos.map((i) => i.maxZ)) + padMaxZ;

  const dimX = Math.round((maxX - minX) / vs);
  const dimY = Math.round((maxY - minY) / vs);
  const dimZ = Math.round((maxZ - minZ) / vs);

  const surface = walkSurface({
    origin: [minX, minY, minZ],
    dimX,
    dimY,
    dimZ,
    cellM: vs,
    solid(wx, wy, wz) {
      const px = minX + (wx + 0.5) * vs;
      const py = minY + (wy + 0.5) * vs;
      const pz = minZ + (wz + 0.5) * vs;
      for (let i = 0; i < infos.length; i += 1) {
        const info = infos[i];
        if (px < info.minX || px >= info.maxX || py < info.minY || py >= info.maxY || pz < info.minZ || pz >= info.maxZ) {
          continue;
        }
        const local = sitePoint({ at: [0, 0, 0], turn: info.invTurn }, [
          px - info.wCell.position[0],
          py - info.wCell.position[1],
          pz - info.wCell.position[2],
        ]);
        const lx = Math.floor((local[0] + 4) / vs);
        const ly = Math.floor(local[1] / vs);
        const lz = Math.floor((local[2] + 4) / vs);
        if (lx < 0 || lx >= info.snap.dimX || ly < 0 || ly >= info.snap.dimY || lz < 0 || lz >= info.snap.dimZ) {
          return 0;
        }
        return info.snap.bits[ly * info.snap.dimX * info.snap.dimZ + lz * info.snap.dimX + lx];
      }
      if (padMinY > 0 && py < 0) return 1;
      return 0;
    },
  }, profile);

  assert.notEqual(surface.status, 'unverified', 'stitched walkSurface must be verified');
  return { surface, infos, vs };
}

function isReachable(surface, startPt, goalPt) {
  const start = surface.locate(surface.toCell(startPt));
  const goal = surface.locate(surface.toCell(goalPt));
  if (start < 0 || goal < 0) return { ok: false, start, goal };
  const visited = new Uint8Array(surface.size);
  const queue = [start];
  visited[start] = 1;
  for (let i = 0; i < queue.length; i += 1) {
    const u = queue[i];
    if (u === goal) return { ok: true, start, goal };
    for (let d = 0; d < 4; d += 1) {
      const v = surface.neighbor(u, d);
      if (v >= 0 && !visited[v]) {
        visited[v] = 1;
        queue.push(v);
      }
    }
  }
  return { ok: false, start, goal };
}

function cloneEntryWithBuild(baseEntry, buildFn) {
  return Object.freeze({
    ...baseEntry,
    build: buildFn,
  });
}

test('source integrity, zero voxelSizeMeters override, export budget, and frozen metadata', () => {
  const emojiPattern = /\p{Extended_Pictographic}/u;
  const planById = new Map(HOTEL_PLAN.modules.map((m) => [m.id, m]));

  for (const mod of MODULES) {
    const src = readFileSync(resolve(ROOT, mod.file), 'utf8');
    assert.equal(/\.voxelSizeMeters\s*=/.test(src), false, `${mod.id} must not overwrite voxelSizeMeters`);
    assert.equal(/Math\.min\(\s*0\.25\s*,\s*vs\s*\)/.test(src), false, `${mod.id} must not clamp 0.4m via Math.min`);
    assert.equal(/\b(?:vs|voxelSizeMeters)\b[^\n;]*\b0\.4\b/.test(src), false, `${mod.id} must not select 0.4m LOD2 voxel size`);
    assert.equal(src.includes(' \u00b7 '), false, `${mod.id} must not contain space-middot`);
    assert.equal(emojiPattern.test(src), false, `${mod.id} must not contain emoji`);

    const exportsSorted = Object.keys(mod.ns).sort();
    assert.deepEqual(exportsSorted, mod.expectedExports, `${mod.id} named export surface changed`);

    const entry = mod.ns.default;
    assert.equal(Object.isFrozen(entry), true, `${mod.id} default export must be frozen`);
    assert.equal(Object.isFrozen(entry.complexMeta), true, `${mod.id} complexMeta must be frozen`);
    assert.equal(entry.id, mod.entryId);
    assert.equal(entry.pack, 'pack_cx_complex_prototypes');
    assert.equal(entry.category, 'complex_prototype');
    assert.equal(entry.groundOffsetY, 0);

    const planMod = planById.get(mod.id);
    assert.ok(planMod, `${mod.id} must exist in courtyard_hotel plan`);
    assert.equal(entry.complexMeta.planId, 'courtyard_hotel');
    assert.equal(entry.complexMeta.revision, 1);
    assert.equal(entry.complexMeta.moduleId, mod.id);
    assert.equal(entry.complexMeta.interfaceId, planMod.interfaceId);
    assert.deepEqual([...entry.complexMeta.sizeM], [...planMod.sizeM]);
    assert.equal(entry.complexMeta.portals.length, mod.expectedPortalCount);
    assert.deepEqual([...entry.complexMeta.walkSurfaces], mod.expectedWalkSurfaces);
  }
});

test('direct build calls inspectGrid(g, root) once per LOD with zero post-callback mutation and idempotent dispose', () => {
  for (const mod of MODULES) {
    const entry = mod.ns.default;
    for (const lod of [0, 1, 2]) {
      const calls = [];
      let rawGrid = null;
      let snap = null;
      const handle = entry.build({
        lod,
        inspectGrid(g, tag) {
          calls.push(tag);
          rawGrid = g;
          snap = snapshotGridSolid(g);
        },
      });
      assert.deepEqual(calls, ['root'], `${mod.id} lod${lod} must call inspectGrid once with tag root`);
      assert.equal(rawGrid.voxelSizeMeters, EXPECTED_VS[lod], `${mod.id} lod${lod} voxelSizeMeters`);
      assert.deepEqual([rawGrid.dimX, rawGrid.dimY, rawGrid.dimZ], [...EXPECTED_DIMS[lod]], `${mod.id} lod${lod} dims`);
      assert.ok(snap.count > 0, `${mod.id} lod${lod} must have solid voxels`);

      const afterSnap = snapshotGridSolid(rawGrid);
      assert.equal(afterSnap.vs, snap.vs, `${mod.id} lod${lod} voxelSizeMeters changed after inspectGrid`);
      assert.equal(afterSnap.count, snap.count, `${mod.id} lod${lod} solid count changed after inspectGrid`);
      assert.deepEqual(afterSnap.bits, snap.bits, `${mod.id} lod${lod} voxels mutated after inspectGrid`);

      assert.equal(handle.stats.voxelSizeMeters, EXPECTED_VS[lod]);
      assert.equal(handle.stats.solidVoxels, snap.count);
      assert.deepEqual(
        [handle.bounds.min.x, handle.bounds.min.y, handle.bounds.min.z],
        [-4, 0, -4],
        `${mod.id} lod${lod} bounds min`
      );
      assert.deepEqual(
        [handle.bounds.max.x, handle.bounds.max.y, handle.bounds.max.z],
        [4, 4, 4],
        `${mod.id} lod${lod} bounds max`
      );
      assert.equal(handle.groundOffsetY, 0);
      assert.deepEqual(handle.kineticParts, []);

      handle.dispose();
      assert.equal(handle.disposed, true);
      assert.equal(handle.isDisposed(), true);
      handle.dispose();
      assert.equal(handle.disposed, true);
    }

    // Clamped / omitted LOD options
    for (const [opts, expectedLod] of [
      [undefined, 0],
      [{}, 0],
      [{ lod: -3 }, 0],
      [{ lodLevel: Number.NaN }, 0],
      [{ lod: 9 }, 2],
      [{ lodLevel: 2, lod: 0 }, 2],
    ]) {
      let seenVs = null;
      const h = opts === undefined
        ? entry.build()
        : entry.build({ ...opts, inspectGrid(g) { seenVs = g.voxelSizeMeters; } });
      if (opts !== undefined) {
        assert.equal(seenVs, EXPECTED_VS[expectedLod], `${mod.id} option ${JSON.stringify(opts)}`);
      }
      assert.equal(h.stats.voxelSizeMeters, EXPECTED_VS[expectedLod]);
      h.dispose();
    }
  }
});

test('PrototypeLibrary builds all 5 modules cleanly across 3 LODs with flush floors, monotonic budgets, and clean release', async (t) => {
  const lib = new PrototypeLibrary();
  t.after(() => lib.dispose());
  await lib.load();
  assert.equal(lib.builtCount, 0);

  for (const mod of MODULES) {
    const rep = lib.buildModule(HOTEL_PLAN, mod.id, { keepGeometries: true, keepGrids: true });
    assert.equal(rep.ok, true, `${mod.id} failed: ${JSON.stringify(rep.findings)}`);
    assert.equal(rep.status, 'passed');
    assert.equal(rep.geometryStatus, 'passed');
    assert.equal(rep.gridStatus, 'passed');
    assert.equal(rep.channel, 'opaque_voxel');
    assert.deepEqual(rep.findings, []);

    for (const lod of [0, 1, 2]) {
      const lr = rep.lods[lod];
      assert.equal(lr.status, 'passed', `${mod.id} lod${lod} status`);
      assert.equal(lr.built, true);
      assert.equal(lr.hasGrid, true);
      assert.equal(lr.inspectGridCalls, 1);
      assert.deepEqual([...lr.inspectGridTags], ['root']);
      assert.equal(lr.voxelSizeMeters, EXPECTED_VS[lod]);
      assert.deepEqual([...lr.gridDims], [...EXPECTED_DIMS[lod]]);
      assert.deepEqual([...lr.gridSpanM], [8, 4, 8]);
      assert.deepEqual([...lr.bounds.min], [-4, 0, -4]);
      assert.deepEqual([...lr.bounds.max], [4, 4, 4]);
      assert.deepEqual([...lr.bounds.extent], [8, 4, 8]);
      assert.deepEqual([...lr.channels], ['opaque_voxel']);
      assert.equal(lr.handleDisposed, true);
      assert.equal(lr.ownedGeometryCreated, true);
      assert.ok(lr.vertexCount > 0 && lr.triangleCount > 0);

      for (const p of lr.portals) {
        if (p.vertical) {
          assert.equal(p.open, true, `${mod.id} lod${lod} ${p.key} must be open`);
        } else {
          assert.equal(p.offFace, false, `${mod.id} lod${lod} ${p.key} offFace`);
          assert.equal(p.open, true, `${mod.id} lod${lod} ${p.key} blocked`);
          assert.equal(p.hasStance, true, `${mod.id} lod${lod} ${p.key} no stance`);
          assert.deepEqual(
            [...p.floorYs],
            [EXPECTED_FLOOR_Y[lod]],
            `${mod.id} lod${lod} ${p.key} floor elevation must be flush ${EXPECTED_FLOOR_Y[lod]}m`
          );
        }
      }
    }

    assert.ok(
      rep.lods[0].vertexCount > rep.lods[1].vertexCount &&
        rep.lods[1].vertexCount > rep.lods[2].vertexCount,
      `${mod.id} vertices must be strictly decreasing across LOD0/1/2: ${rep.lods.map((l) => l.vertexCount).join(' > ')}`
    );

    const disposeCounts = [0, 0, 0];
    for (const lod of [0, 1, 2]) {
      const geo = lib.getGeometry('courtyard_hotel', 1, mod.id, lod);
      assert.ok(geo?.isBufferGeometry, `${mod.id} lod${lod} owned geometry`);
      geo.addEventListener('dispose', () => { disposeCounts[lod] += 1; });
    }
    assert.equal(lib.releaseModule('courtyard_hotel', 1, mod.id), true);
    assert.equal(lib.releaseModule('courtyard_hotel', 1, mod.id), false);
    assert.deepEqual(disposeCounts, [1, 1, 1], `${mod.id} geometries disposed once`);
  }

  assert.equal(lib.builtCount, 0);
  assert.equal(lib.activeGeometryCount, 0);
  assert.equal(lib.activeGridCount, 0);
});

test('PrototypeLibrary.measureAddress verifies lobby street entry and all Z-axis hotel circulation seams', async (t) => {
  const lib = new PrototypeLibrary();
  t.after(() => lib.dispose());
  await lib.load();

  const lobbyEntry = lib.measureAddress({
    plan: HOTEL_PLAN,
    siteId: 'hotel_t',
    seed: 1,
    group: 'south_entry',
    index: [0, 0, 0],
    sample: FLAT_SAMPLE,
  });
  assert.equal(lobbyEntry.ok, true, `lobby entry failed: ${JSON.stringify(lobbyEntry.findings)}`);
  assert.equal(lobbyEntry.travel.status, 'passed');
  assert.deepEqual(lobbyEntry.travel.findings, []);

  const lobbyToGallery = lib.measureAddress({
    plan: HOTEL_PLAN,
    siteId: 'hotel_t',
    seed: 1,
    group: 'south_entry',
    index: [0, 0, 0],
    neighbors: [{ group: 'south_hall', index: [9, 0, 0] }],
    sample: FLAT_SAMPLE,
  });
  assert.equal(lobbyToGallery.ok, true, `lobby+south_hall failed: ${JSON.stringify(lobbyToGallery.findings)}`);
  assert.equal(lobbyToGallery.travel.status, 'passed');
  assert.equal(lobbyToGallery.travel.proofs.length, 1);
  assert.equal(lobbyToGallery.travel.proofs[0].status, 'passed');

  const zAxisPairs = [
    ['west_core', [0, 0, 0], 'nw_landing', [0, 0, 0]],
    ['se_landing', [0, 0, 0], 'back_core', [0, 0, 0]],
    ['nw_junction', [0, 0, 0], 'west_hall', [0, 0, 0]],
    ['ne_junction', [0, 0, 0], 'east_hall', [0, 0, 0]],
    ['east_hall', [0, 0, 15], 'se_junction', [0, 0, 0]],
    ['west_hall', [0, 0, 15], 'sw_junction', [0, 0, 0]],
  ];
  for (const [gA, iA, gB, iB] of zAxisPairs) {
    const res = lib.measureAddress({
      plan: HOTEL_PLAN,
      siteId: 'hotel_t',
      seed: 1,
      group: gA,
      index: iA,
      neighbors: [{ group: gB, index: iB }],
      sample: FLAT_SAMPLE,
    });
    assert.equal(res.travel.proofs.length, 1, `${gA} <-> ${gB} expected 1 seam proof`);
    assert.equal(res.travel.proofs[0].status, 'passed', `${gA} <-> ${gB}: ${JSON.stringify(res.travel.proofs[0])}`);
  }
});

test('all 3 LODs pass continuous walkability and verifyPortal across X and Z seams, corners, and stacked stairs', () => {
  const created = createComplexSite({ plan: HOTEL_PLAN, siteId: 'hotel_walk', seed: 1, sample: FLAT_SAMPLE });
  assert.equal(created.ok, true);
  const { site } = created;
  const profile = walkProfile();

  const facingSeams = [
    ['south_hall', [9, 0, 0], 'south_entry', [0, 0, 0]],
    ['south_hall', [0, 0, 0], 'sw_junction', [0, 0, 0]],
    ['south_hall', [19, 0, 0], 'se_junction', [0, 0, 0]],
    ['north_hall', [0, 0, 0], 'north_hall', [1, 0, 0]],
    ['north_hall', [0, 0, 0], 'nw_junction', [0, 0, 0]],
    ['north_hall', [19, 0, 0], 'ne_junction', [0, 0, 0]],
    ['nw_junction', [0, 0, 0], 'west_hall', [0, 0, 0]],
    ['west_hall', [0, 0, 0], 'west_hall', [0, 0, 1]],
    ['west_hall', [0, 0, 15], 'sw_junction', [0, 0, 0]],
    ['ne_junction', [0, 0, 0], 'east_hall', [0, 0, 0]],
    ['east_hall', [0, 0, 15], 'se_junction', [0, 0, 0]],
    ['nw_landing', [0, 0, 0], 'nw_junction', [0, 0, 0]],
    ['ne_junction', [0, 0, 0], 'ne_landing', [0, 0, 0]],
    ['se_junction', [0, 0, 0], 'se_landing', [0, 0, 0]],
    ['sw_landing', [0, 0, 0], 'sw_junction', [0, 0, 0]],
    ['west_core', [0, 0, 0], 'nw_landing', [0, 0, 0]],
    ['se_landing', [0, 0, 0], 'back_core', [0, 0, 0]],
  ];

  for (const lod of [0, 1, 2]) {
    const fy = EXPECTED_FLOOR_Y[lod];
    const vs = EXPECTED_VS[lod];
    const cache = buildGridCache(lod);

    // 1. Every X-axis and Z-axis facing seam passes verifyPortal with 0 rise and walkable crossing
    for (const [gA, iA, gB, iB] of facingSeams) {
      const { surface, infos } = buildStitchedWalkSurface(site, [
        { group: gA, index: iA },
        { group: gB, index: iB },
      ], cache, lod);
      const [infoA, infoB] = infos;
      const pairs = pairBoundaries([infoA.wCell, infoB.wCell]);
      assert.equal(pairs.length, 1, `LOD${lod} ${gA} <-> ${gB} boundary pair`);
      const pair = pairs[0];
      const leftInfo = pair.a === infoA.cell.id ? infoA : infoB;
      const rightInfo = pair.b === infoA.cell.id ? infoA : infoB;
      const faceL = pair.axis === 0 ? '+X' : '+Z';
      const faceR = pair.axis === 0 ? '-X' : '-Z';
      const pL = ENTRY_BY_ID[leftInfo.cell.module].complexMeta.portals.find(
        (p) => rotateFace(p.face, leftInfo.turn) === faceL
      );
      const pR = ENTRY_BY_ID[rightInfo.cell.module].complexMeta.portals.find(
        (p) => rotateFace(p.face, rightInfo.turn) === faceR
      );
      assert.ok(pL && pR, `LOD${lod} ${gA} <-> ${gB} facing portals`);

      const cL = sitePoint({ at: leftInfo.wCell.position, turn: leftInfo.turn }, pL.centerM);
      const cR = sitePoint({ at: rightInfo.wCell.position, turn: rightInfo.turn }, pR.centerM);
      const tanAxis = pair.axis === 0 ? 2 : 0;
      const midU = (cL[tanAxis] + cR[tanAxis]) * 0.5;
      const stL = [0, fy, 0];
      stL[pair.axis] = pair.atM - 0.5 * vs;
      stL[tanAxis] = midU;
      const stR = [0, fy, 0];
      stR[pair.axis] = pair.atM + 0.5 * vs;
      stR[tanAxis] = midU;

      const nodeL = surface.locate(surface.toCell(stL));
      const nodeR = surface.locate(surface.toCell(stR));
      assert.ok(nodeL >= 0 && nodeR >= 0, `LOD${lod} ${gA} <-> ${gB} seam stances missing`);
      const atL = surface.at(nodeL);
      const atR = surface.at(nodeR);
      assert.equal(Math.abs(atL[1] - atR[1]), 0, `LOD${lod} ${gA} <-> ${gB} seam step mismatch`);

      const footL = [0, atL[1], 0];
      footL[pair.axis] = pair.atM;
      footL[tanAxis] = cL[tanAxis];
      const footR = [0, atR[1], 0];
      footR[pair.axis] = pair.atM;
      footR[tanAxis] = cR[tanAxis];

      const proof = verifyPortal({
        pair,
        profile,
        left: {
          cellId: pair.a,
          port: pL.role,
          at: footL,
          normal: FACE_NORMALS[faceL],
          widthM: pL.widthM,
          clearHeightM: pL.heightM,
          open: true,
          walkCells: [[...atL]],
        },
        right: {
          cellId: pair.b,
          port: pR.role,
          at: footR,
          normal: FACE_NORMALS[faceR],
          widthM: pR.widthM,
          clearHeightM: pR.heightM,
          open: true,
          walkCells: [[...atR]],
        },
      });
      assert.equal(proof.status, 'passed', `LOD${lod} ${gA} <-> ${gB} verifyPortal: ${JSON.stringify(proof)}`);
      assert.equal(isReachable(surface, atL, atR).ok, true, `LOD${lod} ${gA} <-> ${gB} not connected across seam`);
    }

    // 2. Street -> south_entry (lobby) -> south_hall (gallery)
    const entryChain = buildStitchedWalkSurface(site, [
      { group: 'south_entry', index: [0, 0, 0] },
      { group: 'south_hall', index: [9, 0, 0] },
    ], cache, lod, { streetPadZ: 1.5 });
    const lobbyPos = site.worldCell(site.get('south_entry', [0, 0, 0])).position;
    const hallPos = site.worldCell(site.get('south_hall', [9, 0, 0])).position;
    assert.equal(
      isReachable(entryChain.surface, [lobbyPos[0], 0, lobbyPos[2] + 4.75], [hallPos[0], fy, hallPos[2]]).ok,
      true,
      `LOD${lod} street -> lobby -> south_hall must be reachable`
    );

    // 3. NW & SE full vertical route: gallery -> turn -> landing -> stair floor 0 -> stair floor 1
    for (const [label, hall, sideHall, junc, land, core0, core1] of [
      ['NW', ['north_hall', [0, 0, 0]], ['west_hall', [0, 0, 0]], ['nw_junction', [0, 0, 0]], ['nw_landing', [0, 0, 0]], ['west_core', [0, 0, 0]], ['west_core', [0, 1, 0]]],
      ['SE', ['south_hall', [19, 0, 0]], ['east_hall', [0, 0, 15]], ['se_junction', [0, 0, 0]], ['se_landing', [0, 0, 0]], ['back_core', [0, 0, 0]], ['back_core', [0, 1, 0]]],
    ]) {
      const chain = buildStitchedWalkSurface(site, [hall, sideHall, junc, land, core0, core1].map(([group, index]) => ({ group, index })), cache, lod);
      const pHall = site.worldCell(site.get(hall[0], hall[1])).position;
      const pSide = site.worldCell(site.get(sideHall[0], sideHall[1])).position;
      const pCore1 = site.worldCell(site.get(core1[0], core1[1])).position;
      const coreTurn = normalizeTurn(site.worldCell(site.get(core1[0], core1[1])).yaw);
      const upperLanding = sitePoint({ at: pCore1, turn: coreTurn }, [0, fy, 2.75]);

      assert.equal(
        isReachable(chain.surface, [pHall[0], fy, pHall[2]], [pSide[0], fy, pSide[2]]).ok,
        true,
        `LOD${lod} ${label} gallery-turn-gallery L-corner must be reachable`
      );
      assert.equal(
        isReachable(chain.surface, [pHall[0], fy, pHall[2]], upperLanding).ok,
        true,
        `LOD${lod} ${label} gallery -> turn -> landing -> stair 2F must be reachable`
      );
    }
  }
});

test('rejection paths catch missing/wrong/duplicate/mutated inspectGrid, 0.4m override, multi-channel, blocked portal, and missing terrain', async (t) => {
  const cases = [
    {
      name: 'missing_grid',
      base: ENTRY_BY_ID.lobby,
      wrap: (base) => (opts = {}) => base.build({ lod: opts.lod, lodLevel: opts.lodLevel }),
      expectedCode: 'missing_grid',
    },
    {
      name: 'unexpected_grid_tag',
      base: ENTRY_BY_ID.lobby,
      wrap: (base) => (opts = {}) => base.build({
        ...opts,
        inspectGrid: opts.inspectGrid ? (g) => opts.inspectGrid(g, `lod${opts.lod ?? 0}`) : undefined,
      }),
      expectedCode: 'unexpected_grid_tag',
    },
    {
      name: 'duplicate_grid_inspection',
      base: ENTRY_BY_ID.lobby,
      wrap: (base) => (opts = {}) => base.build({
        ...opts,
        inspectGrid: opts.inspectGrid
          ? (g, tag) => { opts.inspectGrid(g, tag); opts.inspectGrid(g, tag); }
          : undefined,
      }),
      expectedCode: 'duplicate_grid_inspection',
    },
    {
      name: 'grid_mutated_after_inspect',
      base: ENTRY_BY_ID.lobby,
      wrap: (base) => (opts = {}) => {
        let leaked = null;
        const h = base.build({
          ...opts,
          inspectGrid(g, tag) {
            leaked = g;
            opts.inspectGrid?.(g, tag);
          },
        });
        if (leaked && (opts.lod ?? 0) === 2) {
          leaked.set(16, 8, 16, 0xff00ff, 1);
        }
        return h;
      },
      expectedCode: 'grid_mutated_after_inspect',
    },
    {
      name: 'voxel_size_exceeds_kernel_clamp',
      base: ENTRY_BY_ID.stair,
      wrap: (base) => (opts = {}) => base.build({
        ...opts,
        inspectGrid(g, tag) {
          if ((opts.lod ?? 0) === 2) g.voxelSizeMeters = 0.4;
          opts.inspectGrid?.(g, tag);
        },
      }),
      expectedCode: 'voxel_size_exceeds_kernel_clamp',
    },
    {
      name: 'multi_channel_lod',
      base: ENTRY_BY_ID.turn,
      wrap: (base) => (opts = {}) => base.build({
        ...opts,
        inspectGrid(g, tag) {
          if ((opts.lod ?? 0) === 2) {
            g.set(0, g.dimY - 1, 0, 0x808080, 'metal');
          }
          opts.inspectGrid?.(g, tag);
        },
      }),
      expectedCode: 'multi_channel_lod',
    },
    {
      name: 'portal_blocked',
      base: ENTRY_BY_ID.landing,
      wrap: (base) => (opts = {}) => base.build({
        ...opts,
        inspectGrid(g, tag) {
          if ((opts.lod ?? 0) === 2) {
            g.box(0, 0, 0, g.dimX - 1, g.dimY - 1, 2, 0x808080, 1);
          }
          opts.inspectGrid?.(g, tag);
        },
      }),
      expectedCode: 'portal_blocked',
    },
  ];

  for (const tc of cases) {
    const lib = new PrototypeLibrary({ entries: [cloneEntryWithBuild(tc.base, tc.wrap(tc.base))] });
    t.after(() => lib.dispose());
    const rep = lib.buildModule(HOTEL_PLAN, tc.base.complexMeta.moduleId);
    assert.equal(rep.ok, false, `${tc.name} must be rejected`);
    assert.ok(
      rep.findings.some((f) => f.code === tc.expectedCode),
      `${tc.name} expected ${tc.expectedCode}, got ${JSON.stringify(rep.findings.map((f) => f.code))}`
    );
    lib.dispose();
    assert.equal(lib.builtCount, 0);
    assert.equal(lib.activeGeometryCount, 0);
  }

  // Missing terrain sample on lobby street address must fail closed
  const realLib = new PrototypeLibrary();
  t.after(() => realLib.dispose());
  await realLib.load();
  const noTerrain = realLib.measureAddress({
    plan: HOTEL_PLAN,
    siteId: 'hotel_no_terrain',
    seed: 1,
    group: 'south_entry',
    index: [0, 0, 0],
  });
  assert.equal(noTerrain.ok, false);
  assert.ok(noTerrain.findings.some((f) => f.code === 'missing_street_terrain'));
});

test('check-complex-plans CLI passes single-module probes and rejects strict whole-site admission', () => {
  for (const mod of MODULES) {
    const run = spawnSync(
      process.execPath,
      [CLI, '--prototypes', '--build', '--plan', 'courtyard_hotel', '--module', mod.id],
      { encoding: 'utf8' }
    );
    assert.equal(run.status, 0, `${mod.id} CLI failed: ${run.stderr || run.stdout}`);
    const payload = JSON.parse(run.stdout);
    assert.equal(payload.ok, true);
    assert.equal(payload.probeStatus, 'passed');
    assert.equal(payload.release.status, 'passed');
    assert.equal(payload.release.builtCountAfter, 0);
    assert.equal(payload.release.activeGeometriesAfter, 0);
    assert.equal(payload.release.activeGridsAfter, 0);
    assert.equal(payload.wholeSite.status, 'unverified');
    assert.equal(payload.admission.ok, false);
  }

  const strictRun = spawnSync(
    process.execPath,
    [CLI, '--prototypes', '--build', '--plan', 'courtyard_hotel', '--module', 'lobby', '--strict'],
    { encoding: 'utf8' }
  );
  assert.notEqual(strictRun.status, 0, 'strict single-module admission must fail without whole-site evidence');
  const strictPayload = JSON.parse(strictRun.stdout);
  assert.equal(strictPayload.admission.ok, false);
});
