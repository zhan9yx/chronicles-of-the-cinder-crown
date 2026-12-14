/**
 * @file tests/wp/WP-03-01/surface-registry.test.js
 * Comprehensive unit & geometric ground-truth suite for WP-03-01 (terrain-surface-registry):
 * 1. Spatial.d.ts contract schema, enum bitmasks, & revision lifecycle.
 * 2. Starter Gorge & settlement core >= 145 categorized benchmark points vs THREE.BufferGeometry
 *    downward raycast (100% <= 0.01m error) + NavGrid3D parity + anti-0.25m-hack proof.
 * 3. Wedge / chamfered slope triangle mesh 2D XZ barycentric interpolation vs THREE.Raycaster
 *    (100% <= 0.01m height error, <= 1e-4 unit normal error, >42 deg steep slope rejection).
 * 4. 20 distinct seeds totaling >= 10,000 sample points verified against rendered voxel
 *    BufferGeometry top surfaces (100% <= 0.01m error).
 * 5. Same-(x, z) bridge-over vs bridge-under multi-layer SurfaceSpan coexistence & zero false snap.
 * 6. Low-cave headroom < 1.75m stand rejection, Worker/pure mount parity, & chunk unload cleanup.
 * 7. Full text & geometry hygiene gate across WP-03-01 owned files.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  CONTRACT_VERSION,
  SURFACE_CELL_SIZE_M,
  DEFAULT_MIN_GROUND_NORMAL_Y,
  SpatialDomainId,
  SurfaceFlags,
  SurfaceKind,
  SurfaceRegistry,
  evaluateTriangleBarycentricXZ,
  extractWalkableTrianglesFromBuffers,
  formatSurfaceChunkKey,
} from '../../../src/physics/SurfaceRegistry.js';
import {
  ChunkStreamer3D,
  NavGrid3D,
  getSurfaceRegistryForMacroGraph,
} from '../../../src/world/MicroVoxelDioramaBuilder.js';
import { MacroWorldGraph } from '../../../src/world/MacroWorldGraph.js';
import {
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';
import { CAMPAIGN_SEEDS_10 } from '../../fixtures/world-fixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

/**
 * Collects opaque rendered terrain/structure meshes from a built chunk group,
 * excluding non-solid water sheets and instanced foliage.
 */
function collectOpaqueChunkMeshes(chunkGroup) {
  chunkGroup.updateMatrixWorld(true);
  const meshes = [];
  chunkGroup.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry) return;
    if (
      obj.name === 'chunk_solid' ||
      obj.name === 'chunk_emissive' ||
      obj.name === 'chunk_subsea_solid'
    ) {
      meshes.push(obj);
    }
  });
  return meshes;
}

/**
 * Indexes upward-facing triangles directly from actual built THREE.BufferGeometry
 * attributes (`position` and `index`) of opaque chunk meshes into 64x64 0.25m bins
 * for exact O(1) geometric top-surface verification across 10,000+ multi-seed points.
 */
function buildChunkMeshTopTriangleIndex(cx, cz, opaqueMeshes) {
  const baseWx = cx * 16.0;
  const baseWz = cz * 16.0;
  const bins = new Array(4096);

  for (let m = 0; m < opaqueMeshes.length; m++) {
    const mesh = opaqueMeshes[m];
    const geom = mesh.geometry;
    const posAttr = geom.getAttribute('position');
    if (!posAttr) continue;
    const indexAttr = geom.getIndex();
    const m4 = mesh.matrixWorld.elements;
    const tx = m4[12];
    const ty = m4[13];
    const tz = m4[14];

    const posArr = posAttr.array;
    const idxArr = indexAttr ? indexAttr.array : null;
    const triCount = idxArr ? Math.floor(idxArr.length / 3) : Math.floor(posAttr.count / 3);

    for (let t = 0; t < triCount; t++) {
      const i0 = idxArr ? idxArr[t * 3] * 3 : t * 9;
      const i1 = idxArr ? idxArr[t * 3 + 1] * 3 : t * 9 + 3;
      const i2 = idxArr ? idxArr[t * 3 + 2] * 3 : t * 9 + 6;

      const ax = posArr[i0] + tx;
      const ay = posArr[i0 + 1] + ty;
      const az = posArr[i0 + 2] + tz;
      const bx = posArr[i1] + tx;
      const by = posArr[i1 + 1] + ty;
      const bz = posArr[i1 + 2] + tz;
      const cxp = posArr[i2] + tx;
      const cyp = posArr[i2 + 1] + ty;
      const czp = posArr[i2 + 2] + tz;

      const abx = bx - ax;
      const aby = by - ay;
      const abz = bz - az;
      const acx = cxp - ax;
      const acy = cyp - ay;
      const acz = czp - az;
      const ny = abz * acx - abx * acz;
      if (ny <= 1e-7) continue; // Only upward (+Y) rendered mesh top faces

      const minX = Math.min(ax, bx, cxp);
      const maxX = Math.max(ax, bx, cxp);
      const minZ = Math.min(az, bz, czp);
      const maxZ = Math.max(az, bz, czp);

      const lx0 = Math.max(0, Math.min(63, Math.floor((minX - baseWx) * 4.0)));
      const lx1 = Math.max(0, Math.min(63, Math.floor((maxX - 1e-6 - baseWx) * 4.0)));
      const lz0 = Math.max(0, Math.min(63, Math.floor((minZ - baseWz) * 4.0)));
      const lz1 = Math.max(0, Math.min(63, Math.floor((maxZ - 1e-6 - baseWz) * 4.0)));

      const tri = [ax, ay, az, bx, by, bz, cxp, cyp, czp];
      for (let lz = lz0; lz <= lz1; lz++) {
        const row = lz << 6;
        for (let lx = lx0; lx <= lx1; lx++) {
          const cell = row + lx;
          let list = bins[cell];
          if (!list) {
            list = [tri];
            bins[cell] = list;
          } else {
            list.push(tri);
          }
        }
      }
    }
  }

  return {
    raycastMeshTopNear(wx, wz, probeTopY, maxRange = 0.45) {
      const lx = Math.max(0, Math.min(63, Math.floor((wx - baseWx) * 4.0)));
      const lz = Math.max(0, Math.min(63, Math.floor((wz - baseWz) * 4.0)));
      const list = bins[(lz << 6) + lx];
      if (!list) return null;

      let bestY = null;
      let bestErr = Infinity;
      for (let i = 0; i < list.length; i++) {
        const tri = list[i];
        const bary = evaluateTriangleBarycentricXZ(
          wx, wz,
          tri[0], tri[1], tri[2],
          tri[3], tri[4], tri[5],
          tri[6], tri[7], tri[8],
          1e-4
        );
        if (!bary) continue;
        const err = Math.abs(bary.surfaceY - probeTopY);
        if (err <= maxRange && err < bestErr) {
          bestErr = err;
          bestY = bary.surfaceY;
        }
      }
      return bestY;
    },
  };
}

test('WP-03-01.1: Spatial.d.ts contract schema, enum bitmasks & revision lifecycle', () => {
  assert.equal(CONTRACT_VERSION, 1);
  assert.equal(SURFACE_CELL_SIZE_M, 0.25);

  assert.equal(SpatialDomainId.OVERWORLD, 0);
  assert.equal(SpatialDomainId.SUBTERRANEAN, 1);
  assert.equal(SpatialDomainId.FLOATING_ISLAND, 2);
  assert.equal(SpatialDomainId.VESSEL_DECK, 3);
  assert.equal(SpatialDomainId.INTERIOR_INSTANCE, 4);

  assert.equal(SurfaceFlags.NONE, 0);
  assert.equal(SurfaceFlags.WALKABLE, 1);
  assert.equal(SurfaceFlags.WATER, 2);
  assert.equal(SurfaceFlags.BRIDGE, 4);
  assert.equal(SurfaceFlags.STAIRS, 8);
  assert.equal(SurfaceFlags.INDOOR, 16);
  assert.equal(SurfaceFlags.MOVING, 32);
  assert.equal(SurfaceFlags.LAVA, 64);
  assert.equal(SurfaceFlags.DIFFICULT_TERRAIN, 128);

  const reg = new SurfaceRegistry();
  const rev0 = reg.revision;

  reg.registerChunkSurfaces(
    '0,0',
    [
      {
        lx: 10,
        lz: 12,
        bottomY: 4.0,
        topY: 5.25,
        floorId: 0,
        ownerId: 42,
        kind: SurfaceKind.TERRAIN,
      },
      {
        lx: 10,
        lz: 12,
        bottomY: 8.0,
        topY: 8.5,
        floorId: 1,
        ownerId: 77,
        kind: SurfaceKind.BRIDGE_DECK,
      },
    ],
    { domainId: 'overworld', cx: 0, cz: 0 }
  );

  assert.equal(reg.revision, rev0 + 1);
  const wx = 10 * 0.25 + 0.125;
  const wz = 12 * 0.25 + 0.125;

  const spans = reg.getSpansAt(wx, wz, 'overworld');
  assert.equal(spans.length, 2);
  for (const sp of spans) {
    assert.equal(typeof sp.id, 'number');
    assert.equal(sp.domainId, SpatialDomainId.OVERWORLD);
    assert.equal(typeof sp.floorId, 'number');
    assert.equal(typeof sp.ownerId, 'number');
    assert.equal(typeof sp.bottomY, 'number');
    assert.equal(typeof sp.topY, 'number');
    assert.equal(sp.normalX, 0);
    assert.equal(sp.normalY, 1);
    assert.equal(sp.normalZ, 0);
    assert.equal(typeof sp.flags, 'number');
    assert.equal(sp.revision, reg.revision);
  }

  const hit = reg.querySupport({
    x: wx,
    z: wz,
    refY: 8.45,
    currentFloorId: 1,
    domainId: SpatialDomainId.OVERWORLD,
  });
  assert.ok(hit);
  assert.equal(typeof hit.spanId, 'number');
  assert.equal(hit.domainId, SpatialDomainId.OVERWORLD);
  assert.equal(hit.floorId, 1);
  assert.equal(hit.ownerId, 77);
  assert.equal(hit.surfaceY, 8.5);
  assert.deepEqual(hit.normal, { x: 0, y: 1, z: 0 });
  assert.equal(hit.flags, SurfaceFlags.WALKABLE | SurfaceFlags.BRIDGE);
  assert.ok(Math.abs(hit.deltaY - 0.05) <= 1e-6);
  assert.equal(hit.revision, reg.revision);
  assert.equal(hit.isCurrentFloor, true);

  const rayHit = reg.raycastDown(wx, 12.0, wz, 20.0, 'overworld');
  assert.ok(rayHit);
  assert.equal(rayHit.hit, true);
  assert.equal(rayHit.point.y, 8.5);
  assert.equal(rayHit.distance, 3.5);
  assert.equal(rayHit.surfaceFlags, SurfaceFlags.WALKABLE | SurfaceFlags.BRIDGE);
  assert.equal(typeof rayHit.colliderId, 'string');

  const stats1 = reg.getStats();
  assert.equal(stats1.registeredChunks, 1);
  assert.equal(stats1.totalSpans, 2);

  const prevRev = reg.revision;
  assert.equal(reg.unregisterChunkSurfaces('0,0'), true);
  assert.equal(reg.revision, prevRev + 1);
  assert.equal(reg.getSpansAt(wx, wz).length, 0);
  assert.equal(reg.getStats().totalSpans, 0);
});

test('WP-03-01.2: Starter Gorge & settlement core >= 145 categorized benchmark points vs BufferGeometry raycast (100% <= 0.01m)', () => {
  const graph = new MacroWorldGraph('CINDER-7042-GORGE');
  const scene = new THREE.Group();
  const streamer = new ChunkStreamer3D(scene, graph, { useWorkers: false });
  const registry = streamer.surfaceRegistry;
  const nav = new NavGrid3D(graph, { surfaceRegistry: registry });

  assert.equal(getSurfaceRegistryForMacroGraph(graph), registry);

  // Build 5x5 chunks covering starter Mill Gorge, twin bridges, roads, riverbanks, stairs, and Guild Forecourt
  const chunkMeshMap = new Map();
  for (let cz = -2; cz <= 2; cz++) {
    for (let cx = -2; cx <= 2; cx++) {
      const rec = streamer.buildChunkNow(cx, cz);
      chunkMeshMap.set(formatSurfaceChunkKey(cx, cz), collectOpaqueChunkMeshes(rec.group));
    }
  }

  // Categorized benchmark points across all 7 required terrain & architectural landforms (>= 145 total)
  const benchmarks = [];
  const seenKeys = new Set();

  const tryPushPoint = (category, wx, wz, preferredRefY = null) => {
    const key = `${wx.toFixed(3)},${wz.toFixed(3)},${preferredRefY !== null ? preferredRefY.toFixed(2) : 'auto'}`;
    if (seenKeys.has(key)) return false;
    const spans = registry.getSpansAt(wx, wz);
    if (spans.length === 0) return false;

    const hit =
      preferredRefY !== null
        ? registry.querySupport({
            x: wx,
            z: wz,
            refY: preferredRefY,
            maxStepUp: 0.45,
            maxSnapDown: 0.45,
            headroom: 1.75,
          })
        : registry.querySupport({
            x: wx,
            z: wz,
            refY: null,
            headroom: 1.75,
            preferBridgeWhenUnreferenced: category === 'bridge',
          });
    if (!hit) return false;
    if ((hit.flags & SurfaceFlags.WALKABLE) === 0 || (hit.flags & SurfaceFlags.WATER) !== 0) {
      return false;
    }

    seenKeys.add(key);
    benchmarks.push({
      category,
      wx,
      wz,
      refY: hit.surfaceY,
      expectedKind: hit.kind,
    });
    return true;
  };

  // 1) Bridges: Stone Arch Bridge around (0, 5) & Wood Suspension Bridge around (0, -14)
  for (const bx of [-1.625, -1.125, -0.625, -0.125, 0.125, 0.625, 1.125, 1.625]) {
    for (const bz of [2.625, 3.875, 5.125, 6.375, 7.375]) {
      tryPushPoint('bridge', bx, bz, 5.5);
    }
  }
  for (const bx of [-0.875, -0.375, 0.125, 0.625, 0.875]) {
    for (const bz of [-15.375, -14.625, -13.875, -13.125]) {
      const spans = registry.getSpansAt(bx, bz);
      const bridgeSp = spans.find((sp) => (sp.flags & SurfaceFlags.BRIDGE) !== 0);
      if (bridgeSp) {
        tryPushPoint('bridge', bx, bz, bridgeSp.topY);
      }
    }
  }

  // 2) Scan starter chunks deterministically to collect >= 24 points for each remaining landform category:
  //    flat, road, road_shoulder, slope, riverbank, stair
  const categoryQuotas = {
    flat: 28,
    road: 28,
    road_shoulder: 22,
    slope: 28,
    riverbank: 26,
    stair: 24,
  };
  const categoryCounts = {
    bridge: benchmarks.length,
    flat: 0,
    road: 0,
    road_shoulder: 0,
    slope: 0,
    riverbank: 0,
    stair: 0,
  };

  for (let iz = -124; iz <= 124; iz += 3) {
    for (let ix = -124; ix <= 124; ix += 3) {
      const wx = (ix + 0.5) * 0.25;
      const wz = (iz + 0.5) * 0.25;
      const s = graph.sampleMacro(wx, wz);
      if (!s || s.isWater || s.isWaterfall || s.bridgeY !== null) continue;
      if (graph.isBlockedByWall(wx, wz, s.height + 0.25)) continue;

      const spans = registry.getSpansAt(wx, wz);
      const groundSpan = spans.find(
        (sp) => sp.floorId === 0 && (sp.flags & SurfaceFlags.WALKABLE) !== 0 && sp.headroomM >= 1.75
      );
      if (!groundSpan) continue;

      // Measure local cardinal terrain gradient
      const hN = graph.sampleMacro(wx, wz - 0.5).height;
      const hS = graph.sampleMacro(wx, wz + 0.5).height;
      const hW = graph.sampleMacro(wx - 0.5, wz).height;
      const hE = graph.sampleMacro(wx + 0.5, wz).height;
      const grad = Math.max(Math.abs(hN - hS), Math.abs(hW - hE));

      if (
        (groundSpan.flags & SurfaceFlags.STAIRS) !== 0 &&
        categoryCounts.stair < categoryQuotas.stair
      ) {
        if (tryPushPoint('stair', wx, wz, groundSpan.topY)) categoryCounts.stair++;
      } else if (s.roadFactor >= 0.65 && categoryCounts.road < categoryQuotas.road) {
        if (tryPushPoint('road', wx, wz, groundSpan.topY)) categoryCounts.road++;
      } else if (
        s.roadFactor >= 0.08 &&
        s.roadFactor < 0.55 &&
        categoryCounts.road_shoulder < categoryQuotas.road_shoulder
      ) {
        if (tryPushPoint('road_shoulder', wx, wz, groundSpan.topY)) categoryCounts.road_shoulder++;
      } else if (
        s.riverFactor >= 0.12 &&
        !s.isWater &&
        categoryCounts.riverbank < categoryQuotas.riverbank
      ) {
        if (tryPushPoint('riverbank', wx, wz, groundSpan.topY)) categoryCounts.riverbank++;
      } else if (grad >= 0.28 && s.roadFactor < 0.05 && categoryCounts.slope < categoryQuotas.slope) {
        if (tryPushPoint('slope', wx, wz, groundSpan.topY)) categoryCounts.slope++;
      } else if (
        grad <= 0.06 &&
        s.roadFactor < 0.03 &&
        s.riverFactor < 0.05 &&
        categoryCounts.flat < categoryQuotas.flat
      ) {
        if (tryPushPoint('flat', wx, wz, groundSpan.topY)) categoryCounts.flat++;
      }
    }
  }

  assert.ok(
    benchmarks.length >= 145,
    `Expected >= 145 categorized Gorge benchmark points, collected ${benchmarks.length}`
  );
  for (const [cat, count] of Object.entries(categoryCounts)) {
    assert.ok(count >= 12, `Expected >= 12 benchmark points for category "${cat}", got ${count}`);
  }

  // Point-by-point downward THREE.Raycaster comparison against actual built Chunk BufferGeometry
  const raycaster = new THREE.Raycaster();
  const downDir = new THREE.Vector3(0, -1, 0);
  let maxSupportErrorM = 0;
  let maxNavErrorM = 0;
  const failures = [];

  for (let i = 0; i < benchmarks.length; i++) {
    const bp = benchmarks[i];
    const cx = Math.floor(bp.wx / 16.0);
    const cz = Math.floor(bp.wz / 16.0);
    const meshes = chunkMeshMap.get(formatSurfaceChunkKey(cx, cz));
    assert.ok(meshes && meshes.length > 0, `Missing opaque meshes for chunk ${cx},${cz}`);

    const hit = registry.querySupport({
      x: bp.wx,
      z: bp.wz,
      refY: bp.refY,
      maxStepUp: 0.30,
      maxSnapDown: 0.35,
      headroom: 1.75,
    });
    assert.ok(hit, `Benchmark #${i} (${bp.category} at ${bp.wx}, ${bp.wz}) returned null support`);

    const navY = nav.getWalkableY(bp.wx, bp.wz, bp.refY);

    // Downward raycast onto actual rendered BufferGeometry within local vertical envelope
    raycaster.set(new THREE.Vector3(bp.wx, hit.surfaceY + 0.45, bp.wz), downDir);
    raycaster.far = 0.90;
    const rHits = raycaster.intersectObjects(meshes, false);

    let bestMeshY = null;
    let bestErr = Infinity;
    for (const rh of rHits) {
      const err = Math.abs(rh.point.y - hit.surfaceY);
      if (err < bestErr) {
        bestErr = err;
        bestMeshY = rh.point.y;
      }
    }

    if (bestMeshY === null || bestErr > 0.01) {
      failures.push({ bp, supportY: hit.surfaceY, bestMeshY, bestErr });
    } else {
      if (bestErr > maxSupportErrorM) maxSupportErrorM = bestErr;
      const navErr = Math.abs(navY - bestMeshY);
      if (navErr > maxNavErrorM) maxNavErrorM = navErr;
      if (navErr > 0.01) {
        failures.push({ bp, supportY: hit.surfaceY, navY, bestMeshY, navErr });
      }
    }
  }

  assert.equal(
    failures.length,
    0,
    `Expected 100% of ${benchmarks.length} Gorge benchmark points within <= 0.01m, got failures: ${JSON.stringify(failures.slice(0, 5))}`
  );
  assert.ok(maxSupportErrorM <= 0.01, `maxSupportErrorM=${maxSupportErrorM} exceeded 0.01m`);
  assert.ok(maxNavErrorM <= 0.01, `maxNavErrorM=${maxNavErrorM} exceeded 0.01m`);

  // Anti-cheat proof: terrain topY = (floor(h*4)+1)*0.25 vs Stone Arch Bridge boxM deckY = 5.50 -> 5.50m (zero global +0.25m offset!)
  const flatMacro = graph.sampleMacro(-13.875, -11.875);
  const flatSupport = registry.querySupport({ x: -13.875, z: -11.875, refY: 6.25 });
  assert.ok(flatSupport);
  assert.equal(flatMacro.height, 6.0);
  assert.equal(flatSupport.surfaceY, 6.25);

  const bridgeSupport = registry.querySupport({ x: 0.125, z: 5.125, refY: 5.5 });
  assert.ok(bridgeSupport);
  assert.equal(bridgeSupport.surfaceY, 5.5); // Exact 5.50m, NOT 5.75m!

  streamer.dispose();
});

test('WP-03-01.3: Wedge / chamfered slope triangle mesh 2D XZ barycentric interpolation vs THREE.Raycaster (<= 0.01m)', () => {
  const reg = new SurfaceRegistry();

  // Build a multi-ramp BufferGeometry in chunk (0, 0):
  // Ramp A (1:2 gentle ramp, slope ~26.565 deg <= 42 deg): x in [1, 5], z in [1, 5], y rises from 2.0 to 4.0 along +X
  // Ramp B (diagonal wedge, slope ~35.26 deg <= 42 deg): x in [6, 10], z in [1, 5], y = 3.0 + 0.5*(x-6) + 0.5*(z-1)
  // Cliff C (58 deg > 42 deg unwalkable face): x in [11, 13], z in [1, 5], y rises from 2.0 to 5.2 along +X (dz=0, dy/dx=1.6 -> 58 deg)
  const positions = new Float32Array([
    // Ramp A (2 triangles)
    1, 2.0, 1,  1, 2.0, 5,  5, 4.0, 5,
    1, 2.0, 1,  5, 4.0, 5,  5, 4.0, 1,
    // Ramp B (2 diagonal chamfered triangles with kink along diagonal)
    6, 3.0, 1,  6, 4.6, 5,  10, 6.6, 5,
    6, 3.0, 1,  10, 6.6, 5,  10, 4.8, 1,
    // Steep Cliff C (slope ~58 deg > 42 deg max walkable limit)
    11, 2.0, 1,  11, 2.0, 5,  13, 5.2, 5,
    11, 2.0, 1,  13, 5.2, 5,  13, 5.2, 1,
  ]);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  const rampMesh = new THREE.Mesh(geom, new THREE.MeshBasicMaterial());
  rampMesh.updateMatrixWorld(true);

  const extractedTris = extractWalkableTrianglesFromBuffers(positions, null, {
    minNormalY: 0.25, // Extract all upward faces including the 58-deg cliff so querySupport tests minGroundNormalY rejection
  });
  assert.equal(extractedTris.length, 6 * 9);

  reg.registerChunkSurfaces('0,0', [], {
    cx: 0,
    cz: 0,
    domainId: SpatialDomainId.OVERWORLD,
    slopeTriangles: extractedTris,
  });

  const raycaster = new THREE.Raycaster();
  const downDir = new THREE.Vector3(0, -1, 0);
  let checkedWalkablePoints = 0;

  // Test 220 sample points across Ramp A and Ramp B (including diagonal shared seam)
  for (let ix = 0; ix < 11; ix++) {
    for (let iz = 0; iz < 10; iz++) {
      const u = (ix + 0.5) / 11;
      const v = (iz + 0.5) / 10;

      for (const [x0, x1] of [[1.05, 4.95], [6.05, 9.95]]) {
        const px = x0 + (x1 - x0) * u;
        const pz = 1.05 + (4.95 - 1.05) * v;

        raycaster.set(new THREE.Vector3(px, 20.0, pz), downDir);
        const rHits = raycaster.intersectObject(rampMesh, false);
        assert.equal(rHits.length, 1);
        const expectedY = rHits[0].point.y;
        const expectedN = rHits[0].face.normal.clone().normalize();
        if (expectedN.y < 0) expectedN.negate();

        const supportHit = reg.querySupport({
          x: px,
          z: pz,
          refY: expectedY + 0.12,
          maxStepUp: 0.30,
          maxSnapDown: 0.35,
          headroom: 1.75,
        });
        assert.ok(supportHit, `Expected valid slope support at (${px}, ${pz})`);
        assert.equal(supportHit.kind, SurfaceKind.SLOPE);
        assert.ok(
          Math.abs(supportHit.surfaceY - expectedY) <= 0.01,
          `Slope barycentric Y drift ${Math.abs(supportHit.surfaceY - expectedY)} > 0.01m`
        );
        assert.ok(Math.abs(supportHit.surfaceY - expectedY) <= 1e-4);
        assert.ok(Math.abs(supportHit.normal.x - expectedN.x) <= 1e-4);
        assert.ok(Math.abs(supportHit.normal.y - expectedN.y) <= 1e-4);
        assert.ok(Math.abs(supportHit.normal.z - expectedN.z) <= 1e-4);
        assert.ok(supportHit.normal.y >= DEFAULT_MIN_GROUND_NORMAL_Y);
        checkedWalkablePoints++;
      }
    }
  }
  assert.equal(checkedWalkablePoints, 220);

  // Verify 58-degree steep face (normal.y ~= 0.5299 < cos(42 deg) ~= 0.7431) is rejected as unwalkable
  const cliffSpans = reg.getSpansAt(12.0, 3.0);
  assert.equal(cliffSpans.length, 1);
  assert.ok(cliffSpans[0].normalY < DEFAULT_MIN_GROUND_NORMAL_Y);
  const cliffSupport = reg.querySupport({
    x: 12.0,
    z: 3.0,
    refY: cliffSpans[0].topY,
    maxStepUp: 0.30,
    maxSnapDown: 0.35,
  });
  assert.equal(cliffSupport, null);

  geom.dispose();
  rampMesh.material.dispose();
});

test('WP-03-01.4: 20 distinct seeds >= 10,000 sample points consistency against rendered voxel BufferGeometry (100% <= 0.01m)', () => {
  const seeds20 = [
    ...CAMPAIGN_SEEDS_10,
    'WP0301-VERIFICATION-SEED-11',
    'WP0301-VERIFICATION-SEED-12',
    'WP0301-VERIFICATION-SEED-13',
    'WP0301-VERIFICATION-SEED-14',
    'WP0301-VERIFICATION-SEED-15',
    'WP0301-VERIFICATION-SEED-16',
    'WP0301-VERIFICATION-SEED-17',
    'WP0301-VERIFICATION-SEED-18',
    'WP0301-VERIFICATION-SEED-19',
    'WP0301-VERIFICATION-SEED-20',
  ];
  assert.equal(new Set(seeds20).size, 20);

  const raycaster = new THREE.Raycaster();
  const downDir = new THREE.Vector3(0, -1, 0);

  let totalEvaluatedPoints = 0;
  let totalCrossCheckedRaycaster = 0;
  let driftOver1cm = 0;
  let maxErrorM = 0;

  for (let sIdx = 0; sIdx < seeds20.length; sIdx++) {
    const seed = seeds20[sIdx];
    const graph = new MacroWorldGraph(seed);
    const scene = new THREE.Group();
    const streamer = new ChunkStreamer3D(scene, graph, { useWorkers: false });
    const registry = streamer.surfaceRegistry;

    // Sample starter valley chunk [0, 0] + a seed-varied outer landform chunk
    const outerCx = ((sIdx % 3) + 2) * (sIdx % 2 === 0 ? 1 : -1);
    const outerCz = ((sIdx % 2) + 2) * (sIdx % 4 < 2 ? -1 : 1);
    const chunkCoords = [
      [0, 0],
      [outerCx, outerCz],
    ];

    let seedPoints = 0;
    for (let cIdx = 0; cIdx < chunkCoords.length; cIdx++) {
      const [cx, cz] = chunkCoords[cIdx];
      const rec = streamer.buildChunkNow(cx, cz);
      const opaqueMeshes = collectOpaqueChunkMeshes(rec.group);
      const triIndex = buildChunkMeshTopTriangleIndex(cx, cz, opaqueMeshes);

      // Deterministic quasi-uniform stride across 64x64 columns (>= 270 points per chunk -> >= 540 per seed -> >= 10,800 total)
      let cursor = 0;
      let chunkEvaluated = 0;
      while (chunkEvaluated < 275 && cursor < 4096) {
        const cell = (cursor * 13 + sIdx * 31 + cIdx * 17) & 4095;
        cursor++;
        const lx = cell & 63;
        const lz = cell >>> 6;
        // Deterministic sub-voxel jitter inside the 0.25m x 0.25m cell (avoiding exact vertical face boundaries)
        const jx = 0.18 + (((cell * 7 + sIdx * 3) & 15) / 15.0) * 0.64;
        const jz = 0.18 + (((cell * 11 + sIdx * 5) & 15) / 15.0) * 0.64;
        const wx = cx * 16.0 + (lx + jx) * 0.25;
        const wz = cz * 16.0 + (lz + jz) * 0.25;

        const spans = registry.getSpansAt(wx, wz);
        for (let k = 0; k < spans.length; k++) {
          const sp = spans[k];
          if ((sp.flags & SurfaceFlags.WALKABLE) === 0 || (sp.flags & SurfaceFlags.WATER) !== 0) {
            continue;
          }
          const hit = registry.querySupport({
            x: wx,
            z: wz,
            refY: sp.topY,
            maxStepUp: 0.30,
            maxSnapDown: 0.35,
            headroom: 1.75,
          });
          if (!hit) continue;

          const meshY = triIndex.raycastMeshTopNear(wx, wz, hit.surfaceY, 0.45);
          if (meshY === null) {
            driftOver1cm++;
            continue;
          }
          const err = Math.abs(hit.surfaceY - meshY);
          if (err > maxErrorM) maxErrorM = err;
          if (err > 0.01) driftOver1cm++;

          // Cross-verify first 12 samples per chunk directly with THREE.Raycaster
          if (chunkEvaluated < 12) {
            raycaster.set(new THREE.Vector3(wx, hit.surfaceY + 0.4, wz), downDir);
            raycaster.far = 0.8;
            const rHits = raycaster.intersectObjects(opaqueMeshes, false);
            const rErr = rHits.length
              ? Math.min(...rHits.map((h) => Math.abs(h.point.y - hit.surfaceY)))
              : 999;
            assert.ok(rErr <= 0.01, `THREE.Raycaster cross-check failed at seed=${seed} (${wx}, ${wz}): err=${rErr}`);
            totalCrossCheckedRaycaster++;
          }

          totalEvaluatedPoints++;
          seedPoints++;
          chunkEvaluated++;
        }
      }
    }

    assert.ok(seedPoints >= 500, `Expected >= 500 points for seed ${seed}, evaluated ${seedPoints}`);
    streamer.dispose();
  }

  assert.ok(
    totalEvaluatedPoints >= 10000,
    `Expected >= 10,000 multi-seed sample points across 20 seeds, got ${totalEvaluatedPoints}`
  );
  assert.ok(totalCrossCheckedRaycaster >= 450);
  assert.equal(driftOver1cm, 0, `Expected 0 points with > 1cm error across ${totalEvaluatedPoints} samples`);
  assert.ok(maxErrorM <= 0.01, `Expected maxErrorM <= 0.01m, got ${maxErrorM}`);
});

test('WP-03-01.5: Multi-layer bridge-over vs bridge-under coexistence & zero false upward snap', () => {
  const graph = new MacroWorldGraph('CINDER-7042-GORGE');
  const scene = new THREE.Group();
  const streamer = new ChunkStreamer3D(scene, graph, { useWorkers: false });
  const registry = streamer.surfaceRegistry;
  const nav = new NavGrid3D(graph, { surfaceRegistry: registry });

  streamer.buildChunkNow(0, 0);
  streamer.buildChunkNow(0, -1);

  // 1) Stone Arch Bridge center over Mill Gorge river: (0.125, 5.125)
  const bridgeSpans = registry.getSpansAt(0.125, 5.125);
  assert.ok(bridgeSpans.length >= 3, `Expected >= 3 coexisting layers at (0.125, 5.125), got ${bridgeSpans.length}`);

  const bedSpan = bridgeSpans.find((sp) => sp.kind === SurfaceKind.SUBMERGED_BED);
  const waterSpan = bridgeSpans.find((sp) => sp.kind === SurfaceKind.WATER_SURFACE);
  const deckSpan = bridgeSpans.find((sp) => sp.kind === SurfaceKind.BRIDGE_DECK);
  assert.ok(bedSpan, 'Riverbed span must not be overwritten by bridge deck');
  assert.ok(waterSpan, 'Water surface span must coexist under bridge arch');
  assert.ok(deckSpan, 'Bridge deck span must exist above river');
  assert.ok(bedSpan.topY < waterSpan.topY && waterSpan.topY < deckSpan.topY);
  assert.equal(deckSpan.topY, 5.5);

  // Actor walking across the bridge (refY near 5.50m) stays strictly on bridge deck
  const onBridgeHit = registry.querySupport({
    x: 0.125,
    z: 5.125,
    refY: 5.42,
    maxStepUp: 0.30,
    maxSnapDown: 0.35,
    headroom: 1.75,
  });
  assert.ok(onBridgeHit);
  assert.equal(onBridgeHit.surfaceY, 5.5);
  assert.ok((onBridgeHit.flags & SurfaceFlags.BRIDGE) !== 0);
  assert.equal(nav.getWalkableY(0.125, 5.125, 5.42), 5.5);

  // Actor wading/swimming beneath the bridge arch (refY near waterY = 2.00m) NEVER snaps +3.5m up onto bridge deck!
  const underBridgeWalkOnly = registry.querySupport({
    x: 0.125,
    z: 5.125,
    refY: 2.05,
    maxStepUp: 0.30,
    maxSnapDown: 0.35,
    headroom: 1.75,
    includeWater: false,
  });
  assert.equal(underBridgeWalkOnly, null, 'Walking actor under bridge over deep river must NOT snap onto bridge top');

  const underBridgeSwim = registry.querySupport({
    x: 0.125,
    z: 5.125,
    refY: 2.05,
    maxStepUp: 0.30,
    maxSnapDown: 0.35,
    headroom: 1.75,
    includeWater: true,
  });
  assert.ok(underBridgeSwim);
  assert.equal(underBridgeSwim.surfaceY, waterSpan.topY);
  assert.ok((underBridgeSwim.flags & SurfaceFlags.WATER) !== 0);
  assert.equal(nav.getWalkableY(0.125, 5.125, 2.05), waterSpan.topY);

  // 2) Find a dry under-arch bank column where both walkable ground (floorId 0) and bridge deck (floorId >= 1) have >= 1.75m headroom
  let dualWalkableCol = null;
  for (let lz = 0; lz < 64 && !dualWalkableCol; lz++) {
    for (let lx = 0; lx < 64 && !dualWalkableCol; lx++) {
      const wx = (lx + 0.5) * 0.25;
      const wz = (lz + 0.5) * 0.25;
      const sps = registry.getSpansAt(wx, wz);
      const walkableSps = sps.filter(
        (sp) => (sp.flags & SurfaceFlags.WALKABLE) !== 0 && sp.headroomM >= 1.75
      );
      if (walkableSps.length >= 2 && walkableSps[1].topY - walkableSps[0].topY >= 1.8) {
        dualWalkableCol = { wx, wz, lower: walkableSps[0], upper: walkableSps[1] };
      }
    }
  }
  assert.ok(dualWalkableCol, 'Expected dry riverbank under-arch column with coexisting lower ground & upper bridge');

  const lowerHit = registry.querySupport({
    x: dualWalkableCol.wx,
    z: dualWalkableCol.wz,
    refY: dualWalkableCol.lower.topY + 0.05,
    maxStepUp: 0.30,
    maxSnapDown: 0.35,
    headroom: 1.75,
  });
  assert.ok(lowerHit);
  assert.equal(lowerHit.surfaceY, dualWalkableCol.lower.topY);

  const upperHit = registry.querySupport({
    x: dualWalkableCol.wx,
    z: dualWalkableCol.wz,
    refY: dualWalkableCol.upper.topY - 0.05,
    maxStepUp: 0.30,
    maxSnapDown: 0.35,
    headroom: 1.75,
  });
  assert.ok(upperHit);
  assert.equal(upperHit.surfaceY, dualWalkableCol.upper.topY);

  // Mid-air actor halfway between lower bank and upper deck must return null (airborne/falling), never snapping up!
  const midAirY = (dualWalkableCol.lower.topY + dualWalkableCol.upper.topY) * 0.5;
  const midAirHit = registry.querySupport({
    x: dualWalkableCol.wx,
    z: dualWalkableCol.wz,
    refY: midAirY,
    maxStepUp: 0.30,
    maxSnapDown: 0.35,
    headroom: 1.75,
  });
  assert.equal(midAirHit, null);

  streamer.dispose();
});

test('WP-03-01.6: Headroom < 1.75m low-cave stand rejection, Worker/pure mount parity & chunk unload cleanup', () => {
  const graph = new MacroWorldGraph('CINDER-7042-GORGE');
  const reg = new SurfaceRegistry();
  const nav = new NavGrid3D(graph, { surfaceRegistry: reg });

  // Register synthetic cave & multi-story test chunk at (10, 10) -> world [160..176, 160..176]
  reg.registerChunkSurfaces(
    '10,10',
    [
      // Cell (4, 4): Low cave tunnel with 1.25m clearance (< 1.75m actor height) and 6.00m roof above
      { lx: 4, lz: 4, bottomY: 0.0, topY: 4.0, floorId: 0, kind: SurfaceKind.TERRAIN },
      { lx: 4, lz: 4, bottomY: 5.25, topY: 6.0, floorId: 1, kind: SurfaceKind.TERRAIN },
      // Cell (8, 8): Tall cavern chamber with 2.50m clearance (>= 1.75m actor height) and 7.50m roof above
      { lx: 8, lz: 8, bottomY: 0.0, topY: 4.0, floorId: 0, kind: SurfaceKind.TERRAIN },
      { lx: 8, lz: 8, bottomY: 6.5, topY: 7.5, floorId: 1, kind: SurfaceKind.TERRAIN },
    ],
    { cx: 10, cz: 10, domainId: SpatialDomainId.OVERWORLD }
  );

  const lowCaveX = 160.0 + 4 * 0.25 + 0.125;
  const lowCaveZ = 160.0 + 4 * 0.25 + 0.125;
  const tallCaveX = 160.0 + 8 * 0.25 + 0.125;
  const tallCaveZ = 160.0 + 8 * 0.25 + 0.125;

  const lowSpans = reg.getSpansAt(lowCaveX, lowCaveZ);
  assert.equal(lowSpans.length, 2);
  assert.equal(lowSpans[0].headroomM, 1.25);

  // Standard 1.75m tall character MUST be rejected inside 1.25m low cave and MUST NOT teleport to 6.0m roof
  const rejectedLowCave = reg.querySupport({
    x: lowCaveX,
    z: lowCaveZ,
    refY: 4.0,
    maxStepUp: 0.30,
    maxSnapDown: 0.35,
    headroom: 1.75,
  });
  assert.equal(rejectedLowCave, null);
  assert.equal(nav.isWalkable(lowCaveX, lowCaveZ, 4.0), false);

  // Small 1.10m creature CAN fit inside 1.25m low cave
  const smallCreatureHit = reg.querySupport({
    x: lowCaveX,
    z: lowCaveZ,
    refY: 4.0,
    maxStepUp: 0.30,
    maxSnapDown: 0.35,
    headroom: 1.10,
  });
  assert.ok(smallCreatureHit);
  assert.equal(smallCreatureHit.surfaceY, 4.0);

  // Standard 1.75m tall character succeeds inside 2.50m tall cavern
  const tallCaveHit = reg.querySupport({
    x: tallCaveX,
    z: tallCaveZ,
    refY: 4.0,
    maxStepUp: 0.30,
    maxSnapDown: 0.35,
    headroom: 1.75,
  });
  assert.ok(tallCaveHit);
  assert.equal(tallCaveHit.surfaceY, 4.0);

  // Verify Worker/pure-data path (`buildChunkDataPure` -> `mountChunkFromWorkerResult`) parity & unload cleanup
  const headlessBuilder = new ChunkStreamer3D(null, graph, { headlessDataOnly: true });
  const pureChunk00 = headlessBuilder.buildChunkDataPure({
    epoch: 0,
    seed: 'CINDER-7042-GORGE',
    cx: 0,
    cz: 0,
    lod: 0,
  });
  assert.ok(pureChunk00.surfaceSpans && pureChunk00.surfaceSpans.offsets instanceof Uint32Array);

  const scene = new THREE.Group();
  const asyncStreamer = new ChunkStreamer3D(scene, graph, { useWorkers: false });
  const mounted = asyncStreamer.mountChunkFromWorkerResult(pureChunk00);
  assert.ok(mounted);
  assert.equal(asyncStreamer.surfaceRegistry.hasChunk('0,0'), true);
  assert.ok(asyncStreamer.surfaceRegistry.getSpansAt(0.125, 5.125).length >= 3);

  // Unload chunk '0,0' and verify complete SurfaceRegistry cleanup
  asyncStreamer.unloadChunk('0,0');
  assert.equal(asyncStreamer.surfaceRegistry.hasChunk('0,0'), false);
  assert.equal(asyncStreamer.surfaceRegistry.getSpansAt(0.125, 5.125).length, 0);
  assert.equal(asyncStreamer.surfaceRegistry.getStats().registeredChunks, 0);
  assert.equal(asyncStreamer.surfaceRegistry.getStats().totalSpans, 0);

  headlessBuilder.dispose();
  asyncStreamer.dispose();
});

test('WP-03-01.7: Source & handoff hygiene gate (0 Emoji, 0 spaced middle-dot, 0 smooth geometry primitives)', () => {
  const relFiles = [
    'src/physics/SurfaceRegistry.js',
    'src/world/MicroVoxelDioramaBuilder.js',
    'tests/wp/WP-03-01/surface-registry.test.js',
  ];
  const handoffAbs = path.join(REPO_ROOT, 'docs/engineering/handoffs/WP-03-01.md');
  if (fs.existsSync(handoffAbs)) {
    relFiles.push('docs/engineering/handoffs/WP-03-01.md');
  }

  for (const rel of relFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');
    const textCheck = validateTextHygiene(content, rel);
    assert.equal(
      textCheck.ok,
      true,
      `Text hygiene violation in ${rel}: ${JSON.stringify(textCheck.errors)}`
    );
    const geomCheck = validateNoSmoothPrimitives(content, rel);
    assert.equal(
      geomCheck.ok,
      true,
      `Smooth primitive violation in ${rel}: ${JSON.stringify(geomCheck.errors)}`
    );
  }
});
