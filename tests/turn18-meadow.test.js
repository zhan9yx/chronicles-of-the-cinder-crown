/**
 * @file tests/turn18-meadow.test.js
 * Turn 18 WP-18P focused verification suite:
 *   1. Pure deterministic planMeadow({ seed, plants, clearance }) + rejections
 *   2. Reference exemplar: stepped-slope tree pushes outward for wide exhibits,
 *      returns to exact original coordinates for small exhibits, terrain stays 1:1
 *   3. GDR1 (legacy) and GDR2 (compact) dual-read decoding, AO-flipped quad
 *      winding preservation, quantization error bounds, and corrupt-buffer rejection
 *   4. ResourceScope / BufferOwnership release & idempotent disposal
 *   5. Offline baker import purity, explicit flora read caps, geometry reuse,
 *      submerged-root contactY, provenance/cost manifest, and sync determinism
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  MEADOW_LAYOUT_DEFAULTS,
  measurePlantBounds,
  computePlantGroundY,
  quantizeStepHeight,
  planMeadow,
} from '../scripts/showcase/meadow-layout.mjs';
import {
  GALLERY_DIORAMA_MAGIC,
  GALLERY_DIORAMA_VERSION,
  GALLERY_DIORAMA_MAGIC_V1,
  GALLERY_DIORAMA_VERSION_V1,
  DEFAULT_CLEARING_FLOOR_Y,
  computeDioramaAutoClearanceScale,
  decodeGalleryDioramaBinary,
  resolveExhibitClearancePlacements,
  buildDioramaMeshesFromDecoded,
  GalleryBackdropDiorama,
} from '../src/dev/showcase/GalleryBackdropDiorama.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { packSources } from '../src/core/asset_runtime/PackSources.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function makeQuadBoxProto(name, kind, { minX, maxX, minY, maxY, minZ, maxZ, flipDiag = false, color = [120, 170, 90] }) {
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];

  const faces = [
    { n: [1, 0, 0], pts: [[maxX, minY, maxZ], [maxX, minY, minZ], [maxX, maxY, minZ], [maxX, maxY, maxZ]] },
    { n: [-1, 0, 0], pts: [[minX, minY, minZ], [minX, minY, maxZ], [minX, maxY, maxZ], [minX, maxY, minZ]] },
    { n: [0, 1, 0], pts: [[minX, maxY, minZ], [minX, maxY, maxZ], [maxX, maxY, maxZ], [maxX, maxY, minZ]] },
    { n: [0, -1, 0], pts: [[minX, minY, maxZ], [minX, minY, minZ], [maxX, minY, minZ], [maxX, minY, maxZ]] },
    { n: [0, 0, 1], pts: [[minX, minY, maxZ], [maxX, minY, maxZ], [maxX, maxY, maxZ], [minX, maxY, maxZ]] },
    { n: [0, 0, -1], pts: [[maxX, minY, minZ], [minX, minY, minZ], [minX, maxY, minZ], [maxX, maxY, minZ]] },
  ];

  for (let f = 0; f < faces.length; f += 1) {
    const base = positions.length / 3;
    const { n, pts } = faces[f];
    for (let c = 0; c < 4; c += 1) {
      positions.push(pts[c][0], pts[c][1], pts[c][2]);
      normals.push(n[0], n[1], n[2]);
      colors.push(color[0], color[1], color[2]);
    }
    if (flipDiag && f % 2 === 1) {
      // AO-anisotropy flipped diagonal preserving CCW outward winding.
      indices.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
    } else {
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }

  const posArr = new Float32Array(positions);
  const measured = measurePlantBounds(posArr);
  return {
    name,
    kind,
    isTerrain: false,
    positions: posArr,
    normals: new Float32Array(normals),
    colorsSrgb: new Uint8Array(colors),
    indices: new Uint32Array(indices),
    rootRadiusM: measured.rootRadiusM,
    canopyRadiusM: measured.canopyRadiusM,
    contactY: measured.contactY,
  };
}

function makeSteppedSyntheticTreeProto() {
  // Narrow root trunk (half 0.25m, y 0..2) + wide canopy (half 1.0m, y 2..5)
  const trunk = makeQuadBoxProto('trunk', 1, { minX: -0.25, maxX: 0.25, minY: 0, maxY: 2.0, minZ: -0.25, maxZ: 0.25, color: [110, 82, 56] });
  const canopy = makeQuadBoxProto('canopy', 1, { minX: -1.0, maxX: 1.0, minY: 2.0, maxY: 5.0, minZ: -1.0, maxZ: 1.0, color: [96, 164, 72] });
  const vT = trunk.positions.length / 3;
  const positions = new Float32Array(trunk.positions.length + canopy.positions.length);
  positions.set(trunk.positions, 0);
  positions.set(canopy.positions, trunk.positions.length);
  const normals = new Float32Array(trunk.normals.length + canopy.normals.length);
  normals.set(trunk.normals, 0);
  normals.set(canopy.normals, trunk.normals.length);
  const colorsSrgb = new Uint8Array(trunk.colorsSrgb.length + canopy.colorsSrgb.length);
  colorsSrgb.set(trunk.colorsSrgb, 0);
  colorsSrgb.set(canopy.colorsSrgb, trunk.colorsSrgb.length);
  const indices = new Uint32Array(trunk.indices.length + canopy.indices.length);
  indices.set(trunk.indices, 0);
  for (let i = 0; i < canopy.indices.length; i += 1) {
    indices[trunk.indices.length + i] = vT + canopy.indices[i];
  }
  const m = measurePlantBounds(positions);
  return {
    name: 'synthetic_hero_tree',
    kind: 1,
    isTerrain: false,
    positions,
    normals,
    colorsSrgb,
    indices,
    rootRadiusM: m.rootRadiusM,
    canopyRadiusM: m.canopyRadiusM,
    contactY: m.contactY,
  };
}

function makeSteppedTerrainProto({ outerR = 36, flatR = 6, floorY = DEFAULT_CLEARING_FLOOR_Y } = {}) {
  // Concentric stepped horizontal quads:
  //   r in [0, 6]: y = floorY (-0.025)
  //   r in [6, 14]: y = 0.5
  //   r in [14, 22]: y = 1.25
  //   r in [22, 36]: y = 2.0
  const bands = [
    { r0: 0, r1: flatR + 0.5, y: floorY, col: [215, 208, 188] },
    { r0: flatR + 0.5, r1: 14, y: 0.5, col: [118, 166, 78] },
    { r0: 14, r1: 22, y: 1.25, col: [108, 156, 72] },
    { r0: 22, r1: outerR, y: 2.0, col: [98, 144, 68] },
  ];
  const segs = 16;
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];

  for (const b of bands) {
    for (let s = 0; s < segs; s += 1) {
      const a0 = (s / segs) * Math.PI * 2;
      const a1 = ((s + 1) / segs) * Math.PI * 2;
      const s0 = Math.sin(a0), c0 = Math.cos(a0);
      const s1 = Math.sin(a1), c1 = Math.cos(a1);
      const base = positions.length / 3;
      if (b.r0 === 0) {
        positions.push(0, b.y, 0, s0 * b.r1, b.y, c0 * b.r1, s1 * b.r1, b.y, c1 * b.r1);
        normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
        colors.push(...b.col, ...b.col, ...b.col);
        indices.push(base, base + 1, base + 2);
      } else {
        positions.push(
          s0 * b.r0, b.y, c0 * b.r0,
          s0 * b.r1, b.y, c0 * b.r1,
          s1 * b.r1, b.y, c1 * b.r1,
          s1 * b.r0, b.y, c1 * b.r0
        );
        normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
        colors.push(...b.col, ...b.col, ...b.col, ...b.col);
        indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
  }

  return {
    name: 'synthetic_stepped_terrain',
    kind: 0,
    isTerrain: true,
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    colorsSrgb: new Uint8Array(colors),
    indices: new Uint32Array(indices),
    rootRadiusM: 0,
    canopyRadiusM: 0,
    contactY: floorY,
  };
}

function makeSyntheticFloraEntry(entryId, boxProto, { pivotOrigin = 'feet_bottom_center', minYOverride = null } = {}) {
  let buildCount = 0;
  let disposeCount = 0;
  const m = measurePlantBounds(boxProto.positions);
  const minY = minYOverride !== null ? minYOverride : m.minY;
  const srgbFloats = new Float32Array(boxProto.colorsSrgb.length);
  for (let i = 0; i < boxProto.colorsSrgb.length; i += 1) {
    srgbFloats[i] = boxProto.colorsSrgb[i] / 255;
  }
  const entry = {
    id: entryId,
    craftTier: 'v3_mastercraft',
    pivotOrigin,
    bounds: {
      min: { x: m.minX, y: minY, z: m.minZ },
      max: { x: m.maxX, y: m.maxY, z: m.maxZ },
    },
    buildVisual() {
      buildCount += 1;
      let disposed = false;
      return {
        assetId: entryId,
        object3D: {
          buffers: [{
            positions: new Float32Array(boxProto.positions),
            normals: new Float32Array(boxProto.normals),
            colors: srgbFloats,
            indices: new Uint32Array(boxProto.indices),
          }],
        },
        get disposed() {
          return disposed;
        },
        dispose() {
          if (disposed) return;
          disposed = true;
          disposeCount += 1;
        },
      };
    },
  };
  return {
    entry,
    getBuildCount: () => buildCount,
    getDisposeCount: () => disposeCount,
  };
}

function makeMockCache(binaryBuf) {
  const arr = binaryBuf.buffer.slice(binaryBuf.byteOffset, binaryBuf.byteOffset + binaryBuf.byteLength);
  return {
    async fetchCachedArrayBuffer() {
      return arr.slice(0);
    },
  };
}

test('Import purity: importing bake-gallery-diorama does not write host-generated files', async () => {
  const binPath = path.join(REPO_ROOT, 'public/art/gallery-diorama.bin');
  const jsonPath = path.join(REPO_ROOT, 'public/art/gallery-diorama.json');
  const binBefore = fs.existsSync(binPath) ? fs.statSync(binPath).mtimeMs : null;
  const jsonBefore = fs.existsSync(jsonPath) ? fs.statSync(jsonPath).mtimeMs : null;

  const baker = await import('../scripts/showcase/bake-gallery-diorama.mjs');
  assert.equal(typeof baker.bakeGalleryDiorama, 'function');
  assert.equal(typeof baker.loadFloraCatalogEntries, 'function');
  assert.equal(typeof baker.serializeDioramaBinary, 'function');

  const binAfter = fs.existsSync(binPath) ? fs.statSync(binPath).mtimeMs : null;
  const jsonAfter = fs.existsSync(jsonPath) ? fs.statSync(jsonPath).mtimeMs : null;
  assert.equal(binAfter, binBefore, 'Importing baker must not touch gallery-diorama.bin');
  assert.equal(jsonAfter, jsonBefore, 'Importing baker must not touch gallery-diorama.json');
});

test('planMeadow: deterministic order-invariant sampling, root/canopy bounds & stepped ground contact', () => {
  const tree = makeSteppedSyntheticTreeProto();
  assert.ok(tree.rootRadiusM < 0.4, `Expected narrow trunk root radius, got ${tree.rootRadiusM}`);
  assert.ok(tree.canopyRadiusM > 1.3, `Expected wider canopy radius, got ${tree.canopyRadiusM}`);

  // Stepped terrace heightfield: 0 inside r <= 12, 0.5 for r > 12
  const sampleHeight = (x, z) => (Math.hypot(x, z) <= 12 ? 0 : 0.5);

  const plantsA = [
    {
      id: 'oak',
      protoIdx: 1,
      kind: 'tree',
      count: 4,
      minScale: 1,
      maxScale: 1.2,
      rootRadiusM: tree.rootRadiusM,
      canopyRadiusM: tree.canopyRadiusM,
      contactY: 0,
      sinkM: 0.05,
      canopyOverlapFactor: 0.9,
      minRadiusM: 12,
      maxRadiusM: 28,
    },
    {
      id: 'clover',
      protoIdx: 2,
      kind: 'tuft',
      count: 10,
      rootRadiusM: 0.1,
      canopyRadiusM: 0.18,
      allowOverlap: true,
      minRadiusM: 10,
      maxRadiusM: 26,
    },
  ];
  const plantsB = [plantsA[1], plantsA[0]];
  const clearance = {
    flatRadiusM: 8,
    obstacleRadiusM: 9,
    marginM: 0.5,
    floorY: 0,
    outerRadiusM: 32,
    maxPlaceRadiusM: 30,
    sightlineHalfAngleRad: 0,
  };

  const r1 = planMeadow({ seed: 'meadow_seed_alpha', plants: plantsA, clearance }, { sampleHeight });
  const r2 = planMeadow({ seed: 'meadow_seed_alpha', plants: plantsB, clearance }, { sampleHeight });
  const r3 = planMeadow({ seed: 'meadow_seed_beta', plants: plantsA, clearance }, { sampleHeight });

  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  assert.equal(r3.ok, true);
  assert.deepEqual(r1.placements, r2.placements, 'Shuffling plants input must not change output');
  assert.notDeepEqual(r1.placements, r3.placements, 'Different seeds must produce different layouts');
  assert.ok(r1.placements.length >= 10);

  const trees = r1.placements.filter((p) => p.kind === 1);
  for (const pl of trees) {
    const r = Math.hypot(pl.x, pl.z);
    assert.ok(r - pl.canopyRadiusM >= 9.5 - 1e-6, `Canopy intruded into clearing: ${r - pl.canopyRadiusM}`);
    const g = computePlantGroundY(pl.x, pl.z, pl.rootRadiusM, sampleHeight);
    assert.equal(g.ok, true);
    assert.ok(Math.abs(pl.y - (g.groundY - 0.05)) < 0.002, 'Tree must rest on lowest root perimeter sample minus sink');
  }

  for (let i = 0; i < trees.length; i += 1) {
    for (let j = i + 1; j < trees.length; j += 1) {
      const a = trees[i];
      const b = trees[j];
      const dist = Math.hypot(a.x - b.x, a.z - b.z);
      assert.ok(dist >= a.rootRadiusM + b.rootRadiusM + 0.8 - 0.002, 'Root collars must not intersect');
      assert.ok(dist >= (a.canopyRadiusM + b.canopyRadiusM) * 0.9 - 0.002, 'Canopies must respect overlap factor');
    }
  }

  // Root-straddling a step: anchor right at r = 12.0 must drop to the lower tread (0), not float on 0.5.
  const straddle = planMeadow(
    {
      seed: 'straddle_seed',
      plants: [{
        id: 'edge_tree',
        kind: 'tree',
        count: 1,
        rootRadiusM: 0.6,
        canopyRadiusM: 1.2,
        contactY: 0,
        sinkM: 0,
        anchors: [{ angleRad: -2.0, radiusM: 12.0 }],
      }],
      clearance: { obstacleRadiusM: 8, marginM: 0, outerRadiusM: 30, maxPlaceRadiusM: 28, sightlineHalfAngleRad: 0 },
    },
    { sampleHeight }
  );
  assert.equal(straddle.ok, true);
  assert.equal(straddle.placements.length, 1);
  assert.equal(straddle.placements[0].groundY, 0);
  assert.equal(straddle.placements[0].groundSpanY, 0.5);

  // maxRootSlopeDeltaM rejects steep step and NaN ground rejects cleanly.
  const steepReject = planMeadow(
    {
      seed: 'steep_seed',
      plants: [{
        id: 'strict_tree',
        kind: 'tree',
        count: 1,
        rootRadiusM: 0.6,
        canopyRadiusM: 1.2,
        maxRootSlopeDeltaM: 0.2,
        anchors: [{ angleRad: -2.0, radiusM: 12.0 }],
      }],
      clearance: { obstacleRadiusM: 8, marginM: 0, outerRadiusM: 30, maxPlaceRadiusM: 28, sightlineHalfAngleRad: 0 },
    },
    { sampleHeight, maxAttemptsPerPlant: 1 }
  );
  assert.equal(steepReject.ok, true);
  assert.ok(steepReject.stats.rejections.slope >= 1);

  const nanGround = planMeadow(
    {
      seed: 'nan_seed',
      plants: [{ id: 't', count: 1, canopyRadiusM: 1, maxAttempts: 2, anchors: [{ angleRad: 0, radiusM: 12 }] }],
      clearance: { obstacleRadiusM: 8, marginM: 0, outerRadiusM: 30, maxPlaceRadiusM: 28, sightlineHalfAngleRad: 0 },
    },
    { sampleHeight: () => NaN }
  );
  assert.equal(nanGround.ok, true);
  assert.equal(nanGround.placements.length, 0);
  assert.ok(nanGround.stats.rejections.invalidGround >= 1);

  assert.equal(quantizeStepHeight(0.38, MEADOW_LAYOUT_DEFAULTS.stepHeightM, 0), 0.5);
  assert.equal(quantizeStepHeight(-2.0, 0.25, -0.025, true), -0.025);
});

test('planMeadow: rejects malformed, dangerous, duplicate, and impure inputs without throwing', () => {
  assert.equal(planMeadow(null).reason, 'invalid_input');
  assert.equal(planMeadow({ seed: '  ', plants: [], clearance: 10 }).reason, 'invalid_seed');
  assert.equal(planMeadow({ seed: ' ok ', plants: [], clearance: 10 }).reason, 'invalid_seed');
  assert.equal(planMeadow({ seed: 'ok', plants: 'nope', clearance: 10 }).reason, 'invalid_plants');
  assert.equal(planMeadow({ seed: 'ok', plants: [], clearance: -1 }).reason, 'invalid_clearance');
  assert.equal(planMeadow({ seed: 'ok', plants: [], clearance: 10 }, { sampleHeight: 42 }).reason, 'invalid_sample_height');

  const withProto = { seed: 'ok', plants: [], clearance: 10 };
  Object.defineProperty(withProto, '__proto__', { value: {}, enumerable: true, configurable: true });
  assert.equal(planMeadow(withProto).reason, 'dangerous_key');

  const withGetter = { plants: [], clearance: 10 };
  Object.defineProperty(withGetter, 'seed', { get: () => 'ok', enumerable: true });
  assert.equal(planMeadow(withGetter).reason, 'invalid_accessor');

  const withFn = { seed: 'ok', plants: [{ id: 'a', canopyRadiusM: 1, bad: () => 1 }], clearance: 10 };
  assert.equal(planMeadow(withFn).reason, 'non_pure_value');

  const dup = planMeadow({
    seed: 'ok',
    plants: [
      { id: 'dup', canopyRadiusM: 1 },
      { id: 'dup', canopyRadiusM: 1 },
    ],
    clearance: 10,
  });
  assert.equal(dup.ok, false);
  assert.equal(dup.reason, 'duplicate_plant_id');

  const badRoot = planMeadow({
    seed: 'ok',
    plants: [{ id: 'x', canopyRadiusM: 1, rootRadiusM: 2 }],
    clearance: 10,
  });
  assert.equal(badRoot.ok, false);
  assert.equal(badRoot.reason, 'invalid_plant_bounds');
});

test('Reference exemplar: stepped-slope tree yields outward for wide exhibit, restores exactly, terrain scale stays 1:1', async () => {
  const { serializeDioramaBinary } = await import('../scripts/showcase/bake-gallery-diorama.mjs');
  const terrain = makeSteppedTerrainProto({ outerR: 36, flatR: 6, floorY: DEFAULT_CLEARING_FLOOR_Y });
  const tree = makeSteppedSyntheticTreeProto();

  const placements = [
    // Inner tree on step 1 (r = 9.5, y = 0.5)
    { protoIdx: 1, x: -9.5, y: 0.5, z: 0, rotY: 0.4, scale: 1.0, tint: [255, 255, 255], flags: 2 },
    // Outer tree on step 3 (r = 28.0, y = 2.0) — untouched by moderate wide exhibit
    { protoIdx: 1, x: 0, y: 2.0, z: -28.0, rotY: 1.2, scale: 1.25, tint: [240, 250, 240], flags: 2 },
  ];

  const bin = serializeDioramaBinary([terrain, tree], placements, {
    version: 2,
    clearingFlatRadiusM: 6,
    obstacleClearRadiusM: 7.5,
    clearingFloorY: DEFAULT_CLEARING_FLOOR_Y,
    outerRadiusM: 36,
    terraceStepM: 0.25,
  });

  const scene = new THREE.Scene();
  const diorama = new GalleryBackdropDiorama(scene);
  try {
    const stats = await diorama.load('https://local.test/turn18-exemplar.bin', {
      cache: makeMockCache(bin),
      versionHash: 'exemplar1',
      yieldWork: false,
    });
    assert.ok(stats);
    assert.equal(stats.drawCalls, 2);

    const initial = diorama.getPlacements();
    assert.equal(initial.length, 2);
    assert.equal(initial[0].status, 'preserved');

    // Wide exhibit pushes inner tree outward onto higher terrace step, leaves outer tree & terrain scale intact.
    const wide = diorama.applyExhibitClearance(new THREE.Vector3(18, 6, 18));
    assert.equal(wide.ok, true);
    assert.equal(wide.pushedCount, 1);
    assert.equal(wide.culledCount, 0);
    assert.equal(wide.preservedCount, 1);
    assert.deepEqual(diorama.rootGroup.scale.toArray(), [1, 1, 1], 'rootGroup scale must remain 1:1');
    assert.deepEqual(diorama.rootGroup.position.toArray(), [0, 0, 0], 'rootGroup position must remain (0,0,0)');
    assert.deepEqual(diorama.dioramaBuilt.terrainMesh.scale.toArray(), [1, 1, 1], 'terrainMesh scale must remain 1:1');

    const afterWide = diorama.getPlacements();
    assert.equal(afterWide[0].status, 'pushed');
    assert.ok(Math.hypot(afterWide[0].x, afterWide[0].z) >= wide.requiredClearRadiusM + tree.canopyRadiusM - 1e-4);
    assert.ok(afterWide[0].y > initial[0].y + 0.5, `Pushed tree must climb onto higher terrace step (was ${initial[0].y}, now ${afterWide[0].y})`);
    assert.equal(afterWide[0].scale, initial[0].scale, 'Pushed tree must keep original scale');
    assert.deepEqual(
      [afterWide[1].x, afterWide[1].y, afterWide[1].z, afterWide[1].scale],
      [initial[1].x, initial[1].y, initial[1].z, initial[1].scale],
      'Non-intruding outer tree must not move'
    );

    // Every actual merged vertex in propsMesh stays outside requiredClearRadiusM.
    const pPos = diorama.dioramaBuilt.propsMesh.geometry.getAttribute('position');
    for (let i = 0; i < pPos.count; i += 1) {
      const vr = Math.hypot(pPos.getX(i), pPos.getZ(i));
      assert.ok(vr >= wide.requiredClearRadiusM - 1e-4, `Merged prop vertex intruded: ${vr} < ${wide.requiredClearRadiusM}`);
    }

    // Invalid size rejects and preserves current state.
    const bad = diorama.applyExhibitClearance({ x: -10, y: 2, z: 4 });
    assert.equal(bad.ok, false);
    assert.equal(diorama.getPlacements()[0].x, afterWide[0].x);

    // Repeated cycling across sizes produces ZERO cumulative drift.
    for (let cycle = 0; cycle < 25; cycle += 1) {
      diorama.applyExhibitClearance({ x: 2, y: 2, z: 2 });
      diorama.applyExhibitClearance({ x: 24, y: 8, z: 24 });
      diorama.applyExhibitClearance({ x: 14, y: 4, z: 14 });
    }
    const restored = diorama.applyExhibitClearance({ x: 2, y: 2, z: 2 });
    assert.equal(restored.pushedCount, 0);
    assert.equal(restored.culledCount, 0);
    const afterRestore = diorama.getPlacements();
    assert.deepEqual(
      [afterRestore[0].x, afterRestore[0].y, afterRestore[0].z, afterRestore[0].rotY, afterRestore[0].scale],
      [initial[0].x, initial[0].y, initial[0].z, initial[0].rotY, initial[0].scale],
      'Inner tree must restore with zero drift'
    );

    // Gigantic exhibit culls all trees exceeding outerRadiusM, restores cleanly afterward.
    const huge = diorama.applyExhibitClearance({ x: 80, y: 20, z: 80 });
    assert.equal(huge.ok, true);
    assert.equal(huge.culledCount, 2);
    assert.equal(huge.activeCount, 0);
    assert.equal(diorama.dioramaBuilt.propsMesh.visible, false);
    assert.equal(diorama.dioramaBuilt.propsMesh.geometry.getAttribute('position').count, 0);
    assert.equal(diorama.dioramaBuilt.stats.drawCalls, 1);

    const restoredAfterCull = diorama.applyExhibitClearance({ x: 1, y: 1, z: 1 });
    assert.equal(restoredAfterCull.activeCount, 2);
    assert.equal(diorama.dioramaBuilt.propsMesh.visible, true);
    assert.equal(diorama.dioramaBuilt.stats.drawCalls, 2);
  } finally {
    diorama.dispose();
  }

  // Applying clearance BEFORE load() is honored immediately when load completes.
  const dioramaPre = new GalleryBackdropDiorama(scene);
  try {
    dioramaPre.applyExhibitClearance({ x: 18, y: 6, z: 18 });
    await dioramaPre.load('https://local.test/turn18-preload.bin', {
      cache: makeMockCache(bin),
      versionHash: 'preload1',
      yieldWork: false,
    });
    assert.equal(dioramaPre.clearance.pushedCount, 1);
    assert.equal(dioramaPre.getPlacements()[0].status, 'pushed');
  } finally {
    dioramaPre.dispose();
  }

  // Legacy helper contract remains intact.
  assert.deepEqual(computeDioramaAutoClearanceScale(10), { scaleXZ: 1, scaleY: 1, offsetY: 0 });
  assert.equal(computeDioramaAutoClearanceScale(18).scaleXZ, 1.5);
});

test('GDR1 legacy & GDR2 compact encoding: quantization error, AO-flipped quad winding & corrupt rejection', async () => {
  const { serializeDioramaBinary } = await import('../scripts/showcase/bake-gallery-diorama.mjs');
  const terrain = makeSteppedTerrainProto({ outerR: 20, flatR: 5 });
  const flippedBox = makeQuadBoxProto('flipped_voxel', 3, {
    minX: -0.5, maxX: 0.5, minY: 0, maxY: 1.0, minZ: -0.5, maxZ: 0.5, flipDiag: true, color: [140, 150, 130],
  });
  // Non-grid slanted triangle prototype (triggers u16planar + i8n + idx).
  const slanted = {
    name: 'slanted_tuft',
    kind: 4,
    isTerrain: false,
    positions: new Float32Array([0.0, 0.0, 0.0, 0.313, 0.777, 0.141, -0.271, 0.618, 0.223]),
    normals: new Float32Array([0.3, 0.9, 0.316, 0.3, 0.9, 0.316, 0.3, 0.9, 0.316]),
    colorsSrgb: new Uint8Array([100, 180, 70, 110, 190, 80, 105, 185, 75]),
    indices: new Uint32Array([0, 1, 2]),
    rootRadiusM: 0.2,
    canopyRadiusM: 0.35,
    contactY: 0,
  };
  const placements = [
    { protoIdx: 1, x: 10, y: 0.5, z: 0, rotY: 0, scale: 1, tint: [255, 255, 255], flags: 0 },
    { protoIdx: 2, x: -10, y: 0.5, z: 0, rotY: 0.5, scale: 1, tint: [245, 255, 235], flags: 1 },
  ];

  // GDR2 round-trip
  const encV2 = serializeDioramaBinary([terrain, flippedBox, slanted], placements, {
    version: 2,
    clearingFlatRadiusM: 5,
    obstacleClearRadiusM: 6,
    outerRadiusM: 20,
    terraceStepM: 0.25,
    withStats: true,
  });
  assert.equal(encV2.protoMeta[1].encoding, 'u8grid+axisn+quad');
  assert.equal(encV2.protoMeta[2].encoding, 'u16planar+i8n+idx');

  const decV2 = decodeGalleryDioramaBinary(encV2.buffer);
  assert.equal(decV2.header.magic, GALLERY_DIORAMA_MAGIC);
  assert.equal(decV2.header.version, GALLERY_DIORAMA_VERSION);
  assert.equal(decV2.header.terraceStepM, 0.25);

  // Verify AO-flipped quad face winding matches original signed face normals.
  const boxDec = decV2.prototypes[1];
  const triSet = (proto) => {
    const out = [];
    for (let i = 0; i < proto.indices.length; i += 3) {
      const pts = [0, 1, 2].map((k) => {
        const o = proto.indices[i + k] * 3;
        return [proto.positions[o], proto.positions[o + 1], proto.positions[o + 2]].map((v) => v.toFixed(4)).join(',');
      });
      // Normalize cyclic rotation only (preserving winding order!).
      const rots = [
        `${pts[0]}|${pts[1]}|${pts[2]}`,
        `${pts[1]}|${pts[2]}|${pts[0]}`,
        `${pts[2]}|${pts[0]}|${pts[1]}`,
      ].sort();
      out.push(rots[0]);
    }
    return out.sort();
  };
  assert.deepEqual(triSet(boxDec), triSet(flippedBox), 'GDR2 quad canonicalization must preserve exact winding and diagonals');
  assert.ok(encV2.protoMeta[1].maxPosErr < 1e-5, `Expected exact u8grid voxel precision, got ${encV2.protoMeta[1].maxPosErr}`);
  assert.ok(encV2.protoMeta[2].maxPosErr < 0.0001, `Expected tight u16planar precision, got ${encV2.protoMeta[2].maxPosErr}`);

  // GDR1 legacy round-trip + clearance compatibility
  const bufV1 = serializeDioramaBinary([terrain, flippedBox], [placements[0]], {
    version: 1,
    clearingFlatRadiusM: 5,
    obstacleClearRadiusM: 6,
    outerRadiusM: 20,
  });
  const decV1 = decodeGalleryDioramaBinary(bufV1);
  assert.equal(decV1.header.magic, GALLERY_DIORAMA_MAGIC_V1);
  assert.equal(decV1.header.version, GALLERY_DIORAMA_VERSION_V1);
  assert.ok(decV1.prototypes[1].canopyRadiusM > 0.7);
  const resV1 = resolveExhibitClearancePlacements(decV1, { x: 20, y: 4, z: 20 });
  assert.equal(resV1.ok, true);
  assert.equal(resV1.culledCount + resV1.pushedCount, 1);

  // Corrupt buffer rejections
  assert.throws(() => decodeGalleryDioramaBinary('not-a-buffer'), TypeError);
  assert.throws(() => decodeGalleryDioramaBinary(new Uint8Array(12)), RangeError);
  assert.throws(() => decodeGalleryDioramaBinary(encV2.buffer.subarray(0, 60)), RangeError);

  const badMagic = Uint8Array.from(encV2.buffer);
  badMagic[0] = 0x58;
  assert.throws(() => decodeGalleryDioramaBinary(badMagic), /magic/i);

  const badVer = Uint8Array.from(encV2.buffer);
  badVer[4] = 99;
  assert.throws(() => decodeGalleryDioramaBinary(badVer), /version/i);

  const badProtoIdx = Uint8Array.from(bufV1);
  new DataView(badProtoIdx.buffer).setUint32(badProtoIdx.byteLength - 28, 77, true);
  assert.throws(() => decodeGalleryDioramaBinary(badProtoIdx), RangeError);
});

test('Resource ownership: superseded props buffers dispose on cull/restore and dispose() is idempotent', async () => {
  const { serializeDioramaBinary } = await import('../scripts/showcase/bake-gallery-diorama.mjs');
  const terrain = makeSteppedTerrainProto({ outerR: 28, flatR: 5 });
  const tree = makeSteppedSyntheticTreeProto();
  const bin = serializeDioramaBinary(
    [terrain, tree],
    [{ protoIdx: 1, x: 9, y: 0.5, z: 0, rotY: 0, scale: 1, tint: [255, 255, 255], flags: 2 }],
    { version: 2, clearingFlatRadiusM: 5, obstacleClearRadiusM: 6, outerRadiusM: 28 }
  );
  const decoded = decodeGalleryDioramaBinary(bin);

  const scope = new ResourceScope('test_turn18_meadow');
  const disposedCounts = new WeakMap();
  const origRetain = scope.retain.bind(scope);
  scope.retain = (resource, meta) => {
    const origDispose = resource.dispose?.bind(resource);
    if (origDispose) {
      resource.dispose = () => {
        disposedCounts.set(resource, (disposedCounts.get(resource) || 0) + 1);
        return origDispose();
      };
    }
    return origRetain(resource, meta);
  };

  const built = buildDioramaMeshesFromDecoded(decoded, { scope });
  const terrainGeo = built.terrainMesh.geometry;
  const firstPropsGeo = built.propsMesh.geometry;
  const terrainMat = built.terrainMesh.material;
  const propsMat = built.propsMesh.material;

  // Trigger cull -> swaps geometry and disposes firstPropsGeo immediately.
  built.applyClearance({ x: 80, y: 10, z: 80 });
  assert.equal(disposedCounts.get(firstPropsGeo), 1, 'Superseded props geometry must dispose on cull');
  const emptyPropsGeo = built.propsMesh.geometry;
  assert.notEqual(emptyPropsGeo, firstPropsGeo);

  // Restore -> swaps geometry and disposes emptyPropsGeo.
  built.applyClearance({ x: 1, y: 1, z: 1 });
  assert.equal(disposedCounts.get(emptyPropsGeo), 1, 'Empty props geometry must dispose on restore');
  const restoredPropsGeo = built.propsMesh.geometry;

  // Push-only (same vertex count) updates in place without allocating a new geometry.
  built.applyClearance({ x: 16, y: 4, z: 16 });
  assert.equal(built.propsMesh.geometry, restoredPropsGeo);

  // Double dispose is strictly idempotent and does not dispose caller-owned external scope.
  built.dispose();
  built.dispose();
  assert.equal(disposedCounts.get(terrainGeo), 1);
  assert.equal(disposedCounts.get(restoredPropsGeo), 1);
  assert.equal(disposedCounts.get(terrainMat), 1);
  assert.equal(disposedCounts.get(propsMat), 1);
  assert.equal(scope.disposed, false);
  scope.dispose();
});

test('Offline baker: explicit flora limits, geometry reuse, submerged roots, provenance & sync determinism', async () => {
  const {
    bakeGalleryDiorama,
    loadFloraCatalogEntries,
    CURATED_FLORA_SPECS,
    FLORA_READ_LIMITS,
    DIORAMA_BUDGETS,
  } = await import('../scripts/showcase/bake-gallery-diorama.mjs');

  // Verify curated specs fit explicit limits and reference real enabled flora packs.
  const enabledFloraIds = new Set(packSources().filter((r) => r.domain === 'flora').map((r) => r.packId));
  const curatedPacks = new Set(CURATED_FLORA_SPECS.map((s) => s.packId));
  assert.ok(curatedPacks.size <= FLORA_READ_LIMITS.maxPacks);
  assert.ok(CURATED_FLORA_SPECS.length <= FLORA_READ_LIMITS.maxEntries);
  for (const pid of curatedPacks) {
    assert.equal(enabledFloraIds.has(pid), true, `Curated pack ${pid} must exist in enabled flora manifest`);
  }

  // Explicit cap rejections.
  await assert.rejects(
    () => loadFloraCatalogEntries(
      [
        { packId: 'p1', entryId: 'e1' },
        { packId: 'p2', entryId: 'e2' },
      ],
      { limits: { maxPacks: 1, maxEntries: 6 } }
    ),
    /pack read limit/i
  );
  await assert.rejects(
    () => loadFloraCatalogEntries(
      [
        { packId: 'p1', entryId: 'e1' },
        { packId: 'p1', entryId: 'e2' },
      ],
      { limits: { maxPacks: 3, maxEntries: 1 } }
    ),
    /entry read limit/i
  );
  await assert.rejects(
    () => loadFloraCatalogEntries(
      [{ packId: 'non_flora_pack', entryId: 'e1' }],
      {
        getSources: () => [{ packId: 'non_flora_pack', domain: 'fauna', enabled: true, modulePath: './fauna/x.js' }],
        readDescriptor: async () => ({ packId: 'non_flora_pack', domain: 'fauna', entries: [] }),
      }
    ),
    /not in flora domain/i
  );

  // Synthetic sync bake with duplicate entry reuse and submerged roots (minY = -0.3).
  const rootBox = makeQuadBoxProto('syn_oak', 1, { minX: -0.4, maxX: 0.4, minY: -0.3, maxY: 2.2, minZ: -0.4, maxZ: 0.4 });
  const syn = makeSyntheticFloraEntry('syn_oak', rootBox, { pivotOrigin: 'feet_bottom_center', minYOverride: -0.3 });
  const terrain = makeSteppedTerrainProto({ outerR: 28, flatR: 6 });
  const specs = [
    { id: 'oak_role_a', packId: 'pack_syn', entryId: 'syn_oak', kind: 1, lodStep: 4 },
    { id: 'oak_role_b', packId: 'pack_syn', entryId: 'syn_oak', kind: 1, lodStep: 4 },
  ];
  const injected = { 'pack_syn::syn_oak': { packId: 'pack_syn', packVersion: '1.2.0', entry: syn.entry } };
  const plantList = [
    { id: 'p_a', protoIdx: 1, kind: 1, count: 1, rootRadiusM: 0.56, canopyRadiusM: 0.6, contactY: 0, anchors: [{ angleRad: -2.0, radiusM: 10 }] },
    { id: 'p_b', protoIdx: 1, kind: 1, count: 1, rootRadiusM: 0.56, canopyRadiusM: 0.6, contactY: 0, anchors: [{ angleRad: 2.0, radiusM: 12 }] },
  ];

  const out1 = bakeGalleryDiorama({
    writeFiles: false,
    seed: 'syn_seed_1',
    floraSpecs: specs,
    floraEntries: injected,
    includeProceduralExtras: false,
    terrainProto: terrain,
    heightfield: { sampleHeight: () => 0.5 },
    plants: plantList,
    clearance: { flatRadiusM: 6, obstacleRadiusM: 7.5, marginM: 0, floorY: DEFAULT_CLEARING_FLOOR_Y, outerRadiusM: 28, maxPlaceRadiusM: 26, sightlineHalfAngleRad: 0 },
  });
  assert.equal(out1 instanceof Promise, false, 'bakeGalleryDiorama must remain synchronous');
  assert.equal(syn.getBuildCount(), 1, 'Duplicate flora entry spec must reuse built geometry');
  assert.equal(syn.getDisposeCount(), 1, 'Source flora handle must be disposed after extraction');
  assert.equal(out1.manifest.floraSources.length, 1);
  assert.equal(out1.manifest.floraSources[0].reused, true);
  assert.equal(out1.manifest.floraSources[0].placementCount, 2);
  assert.equal(out1.manifest.floraSources[0].contactY, 0, 'Submerged roots must keep ground contactY at 0');
  assert.equal(out1.manifest.floraSources[0].packVersion, '1.2.0');
  assert.ok(out1.manifest.rawBytes <= DIORAMA_BUDGETS.maxRawBytes);
  assert.ok(out1.manifest.gzipBytes <= DIORAMA_BUDGETS.maxGzipBytes);
  assert.equal(out1.manifest.runtimeDrawCalls, 2);
  assert.ok(out1.manifest.costSummary.expandedGpuBytes > 0);
  assert.ok(out1.manifest.costSummary.lowTierMaxGpuBytes > 0);

  const out2 = bakeGalleryDiorama({
    writeFiles: false,
    seed: 'syn_seed_1',
    floraSpecs: specs,
    floraEntries: injected,
    includeProceduralExtras: false,
    terrainProto: terrain,
    heightfield: { sampleHeight: () => 0.5 },
    plants: plantList,
    clearance: { flatRadiusM: 6, obstacleRadiusM: 7.5, marginM: 0, floorY: DEFAULT_CLEARING_FLOOR_Y, outerRadiusM: 28, maxPlaceRadiusM: 26, sightlineHalfAngleRad: 0 },
  });
  assert.equal(Buffer.compare(out1.binary, out2.binary), 0, 'Repeated sync bake must be byte-identical');
  assert.deepEqual(out1.manifest, out2.manifest, 'Manifest must be fully deterministic');
});
