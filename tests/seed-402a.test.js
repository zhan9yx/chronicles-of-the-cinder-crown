import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  measureBuiltHandle,
  evaluateAssetQualityDualReport,
  DETAIL_METRICS_VERSION,
} from '../scripts/engineering/check-asset-quality-regression.mjs';
import {
  computeBufferIdentity,
  composeWorldMatrix,
  measureBuiltHandleDetailed,
} from '../scripts/export/lib/detail-metrics.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/402a.json');
const FIXTURE = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));

function makeTriPositions(dx = 0, dy = 0, dz = 0) {
  return new Float32Array([
    0 + dx, 0 + dy, 0 + dz,
    1 + dx, 0 + dy, 0 + dz,
    0 + dx, 1 + dy, 0 + dz,
  ]);
}

function makeRichColors(vertCount, step = 1) {
  const arr = new Float32Array(vertCount * 3);
  for (let i = 0; i < vertCount; i += 1) {
    const k = i * step;
    arr[i * 3] = ((k * 37) % 256) / 255;
    arr[i * 3 + 1] = ((k * 73) % 256) / 255;
    arr[i * 3 + 2] = ((k * 131) % 256) / 255;
  }
  return arr;
}

test('402A: shared array parent/child and duplicate wrapper deduplication', () => {
  const sharedArr = makeTriPositions();
  const sharedColors = makeRichColors(3);

  // Two distinct wrapper attribute objects wrapping the exact same backing TypedArray
  const wrapA = { array: sharedArr, itemSize: 3, count: 3, normalized: false };
  const wrapB = { array: sharedArr, itemSize: 3, count: 3, normalized: false };

  const parentChildHandle = {
    object3D: {
      name: 'parent_mesh',
      position: { x: 1, y: 0, z: 0 },
      geometry: {
        attributes: {
          position: wrapA,
          color: { array: sharedColors, itemSize: 3, count: 3 },
        },
      },
      children: [
        {
          name: 'child_mesh',
          position: { x: 3, y: 0, z: 0 },
          geometry: {
            attributes: {
              position: wrapB,
              color: { array: sharedColors, itemSize: 3, count: 3 },
            },
          },
        },
      ],
    },
    stats: { voxelSizeMeters: 0.0625 },
  };

  const m = measureBuiltHandle(parentChildHandle);
  assert.equal(m.measureVersion, FIXTURE.measureVersion);
  assert.equal(m.uniqueStorage.uniqueBuffers, FIXTURE.cases.sharedArrayParentChild.uniqueBuffers);
  assert.equal(m.uniqueStorage.uniqueVertices, FIXTURE.cases.sharedArrayParentChild.uniqueVertices);
  assert.equal(m.actualInstances.instanceCount, FIXTURE.cases.sharedArrayParentChild.instanceCount);
  assert.equal(m.actualInstances.instancedVertices, FIXTURE.cases.sharedArrayParentChild.instancedVertices);
  // Child world X = 1 + 3 = 4, triangle max X = 4 + 1 = 5
  assert.equal(m.transformedBounds.max.x, FIXTURE.cases.sharedArrayParentChild.transformedBoundsMaxX);

  // Duplicate wrapper on the SAME node must NOT double-count either unique storage or instances
  const dupSameNode = {
    object3D: {
      name: 'dup_wrapper_node',
      buffers: [
        { positions: sharedArr, colors: sharedColors },
        { positions: new Float32Array(sharedArr.buffer, sharedArr.byteOffset, sharedArr.length), colors: sharedColors },
      ],
    },
  };
  const mDup = measureBuiltHandle(dupSameNode);
  assert.equal(mDup.uniqueStorage.uniqueBuffers, FIXTURE.cases.duplicateWrapperSameNode.uniqueBuffers);
  assert.equal(mDup.uniqueStorage.uniqueVertices, FIXTURE.cases.duplicateWrapperSameNode.uniqueVertices);
  assert.equal(mDup.actualInstances.instanceCount, FIXTURE.cases.duplicateWrapperSameNode.instanceCount);
});

test('402A: two real instances via InstancedMesh and distinct child nodes', () => {
  const sharedArr = makeTriPositions();
  const mat0 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const mat1 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 0, 0, 1];

  const instancedHandle = {
    object3D: {
      name: 'pillar_instanced',
      isInstancedMesh: true,
      count: 2,
      instanceMatrix: { array: new Float32Array([...mat0, ...mat1]) },
      geometry: {
        attributes: {
          position: { array: sharedArr, itemSize: 3, count: 3 },
          color: { array: makeRichColors(3), itemSize: 3, count: 3 },
        },
      },
    },
  };

  const m = measureBuiltHandle(instancedHandle);
  assert.equal(m.uniqueStorage.uniqueBuffers, FIXTURE.cases.twoRealInstances.uniqueBuffers);
  assert.equal(m.uniqueStorage.uniqueVertices, FIXTURE.cases.twoRealInstances.uniqueVertices);
  assert.equal(m.actualInstances.instanceCount, FIXTURE.cases.twoRealInstances.instanceCount);
  assert.equal(m.actualInstances.instancedVertices, FIXTURE.cases.twoRealInstances.instancedVertices);
  assert.equal(m.transformedBounds.size.x, FIXTURE.cases.twoRealInstances.transformedBoundsSizeX);
});

test('402A: buffer slices over shared ArrayBuffer have distinct identities', () => {
  const backing = new ArrayBuffer(18 * 4); // 18 floats = 2 triangles of 9 floats each
  const sliceA = new Float32Array(backing, 0, 9);
  const sliceB = new Float32Array(backing, 36, 9);
  sliceA.set([0, 0, 0, 1, 0, 0, 0, 1, 0]);
  sliceB.set([2, 0, 0, 3, 0, 0, 2, 1, 0]);

  const handle = {
    object3D: {
      name: 'sliced_root',
      buffers: [
        { positions: sliceA, colors: makeRichColors(3, 1) },
        { positions: sliceB, colors: makeRichColors(3, 2) },
      ],
    },
  };

  const m = measureBuiltHandle(handle);
  assert.equal(m.uniqueStorage.uniqueBuffers, FIXTURE.cases.bufferSlices.uniqueBuffers);
  assert.equal(m.uniqueStorage.uniqueVertices, FIXTURE.cases.bufferSlices.uniqueVertices);
  const offsets = m.uniqueStorage.bufferIdentities.map((b) => b.byteOffset).sort((a, b) => a - b);
  assert.deepEqual(offsets, FIXTURE.cases.bufferSlices.distinctByteOffsets);

  // Interleaved vs packed layout distinction
  const reg = new Map();
  const idPacked = computeBufferIdentity({ array: sliceA, itemSize: 3, count: 3 }, reg);
  const idInterleaved = computeBufferIdentity(
    { isInterleavedBufferAttribute: true, data: { array: sliceA, stride: 6 }, offset: 0, itemSize: 3, count: 1 },
    reg
  );
  assert.notEqual(idPacked.key, idInterleaved.key);
});

test('402A: indexed geometry reuse counts unique vertices once and triangles from indices', () => {
  const cubeVerts = new Float32Array([
    0, 0, 0,  1, 0, 0,  1, 1, 0,  0, 1, 0,
    0, 0, 1,  1, 0, 1,  1, 1, 1,  0, 1, 1,
  ]);
  const cubeIndices = new Uint16Array([
    0, 1, 2, 0, 2, 3,
    4, 6, 5, 4, 7, 6,
    0, 4, 5, 0, 5, 1,
    2, 6, 7, 2, 7, 3,
    0, 3, 7, 0, 7, 4,
    1, 5, 6, 1, 6, 2,
  ]);

  const handle = {
    object3D: {
      name: 'indexed_cube',
      geometry: {
        attributes: {
          position: { array: cubeVerts, itemSize: 3, count: 8 },
          color: { array: makeRichColors(8), itemSize: 3, count: 8 },
        },
        index: { array: cubeIndices, itemSize: 1, count: 36 },
      },
    },
  };

  const m = measureBuiltHandle(handle);
  assert.equal(m.uniqueStorage.uniqueBuffers, FIXTURE.cases.indexedReuseCube.uniqueBuffers);
  assert.equal(m.uniqueStorage.uniqueVertices, FIXTURE.cases.indexedReuseCube.uniqueVertices);
  assert.equal(m.uniqueStorage.uniqueIndices, FIXTURE.cases.indexedReuseCube.uniqueIndices);
  assert.equal(m.uniqueStorage.uniqueTriangles, FIXTURE.cases.indexedReuseCube.uniqueTriangles);
  assert.equal(m.uniqueStorage.indexReuseRatio, FIXTURE.cases.indexedReuseCube.indexReuseRatio);
});

test('402A: hanging door local negative Y is not falsely flagged, while true ground penetration is caught', () => {
  // Hanging door mounted on a frame grounded at y=0, pivot at y=2.0, local door vertices go down to y=-1.8 (world y=0.2)
  const framePos = new Float32Array([
    0, 0, 0,  2, 0, 0,  0, 2.5, 0,
    2, 0, 0,  2, 2.5, 0,  0, 2.5, 0,
  ]);
  const doorLocalPos = new Float32Array([
    0, -1.8, 0,  0.9, -1.8, 0,  0, 0, 0,
  ]);

  const hangingDoorHandle = {
    kineticParts: [{ node: 'front_door_hinge' }],
    object3D: {
      name: 'gatehouse',
      children: [
        {
          name: 'stone_frame',
          geometry: { attributes: { position: { array: framePos, itemSize: 3, count: 6 } } },
        },
        {
          name: 'front_door_hinge',
          position: { x: 0.5, y: 2.0, z: 0 },
          userData: { kinetic: true, partRole: 'door' },
          geometry: { attributes: { position: { array: doorLocalPos, itemSize: 3, count: 3 } } },
        },
      ],
    },
  };

  const mDoor = measureBuiltHandle(hangingDoorHandle);
  assert.equal(mDoor.supportSurface.floating, FIXTURE.cases.hangingDoor.floating);
  assert.equal(mDoor.supportSurface.groundPenetration, FIXTURE.cases.hangingDoor.groundPenetration);
  assert.equal(mDoor.supportSurface.movableNegativeLocalYCount, FIXTURE.cases.hangingDoor.movableNegativeLocalYCount);
  assert.equal(mDoor.supportSurface.movableNegativeLocalYIgnored, FIXTURE.cases.hangingDoor.movableNegativeLocalYIgnored);
  assert.equal(mDoor.supportSurface.staticMinY, FIXTURE.cases.hangingDoor.staticMinY);

  // True ground penetration: static column sunk to world y = -0.35
  const sunkHandle = {
    object3D: {
      name: 'sunk_wall',
      position: { x: 0, y: -0.35, z: 0 },
      geometry: {
        attributes: {
          position: { array: makeTriPositions(), itemSize: 3, count: 3 },
        },
      },
    },
  };
  const mSunk = measureBuiltHandle(sunkHandle);
  assert.equal(mSunk.supportSurface.groundPenetration, FIXTURE.cases.trueGroundPenetration.groundPenetration);
  assert.equal(mSunk.supportSurface.penetrationDepth, FIXTURE.cases.trueGroundPenetration.penetrationDepth);
});

test('402A: separates legacy vertex-color vs atlas UV/palette metrics', () => {
  const pos = makeTriPositions();

  const legacyHandle = {
    object3D: {
      name: 'legacy_mesh',
      geometry: {
        attributes: {
          position: { array: pos, itemSize: 3, count: 3 },
          color: { array: makeRichColors(3), itemSize: 3, count: 3 },
        },
      },
    },
  };
  const mLegacy = measureBuiltHandle(legacyHandle);
  assert.equal(mLegacy.pipelineMode, FIXTURE.cases.legacyVsAtlas.legacyMode);
  assert.equal(mLegacy.legacy.hasVertexColors, true);
  assert.equal(mLegacy.atlas.hasAtlasUv, false);

  const atlasHandle = {
    object3D: {
      name: 'atlas_mesh',
      geometry: {
        attributes: {
          position: { array: pos, itemSize: 3, count: 3 },
          uv: { array: new Float32Array([0, 0, 1, 0, 0, 1]), itemSize: 2, count: 3 },
        },
      },
      material: {
        userData: {
          atlasPalette: [0x887766, 0x998877, 0x665544, 0xaa9988],
          atlasRegions: ['stone_base', 'trim_edge'],
        },
      },
    },
  };
  const mAtlas = measureBuiltHandle(atlasHandle);
  assert.equal(mAtlas.pipelineMode, FIXTURE.cases.legacyVsAtlas.atlasMode);
  assert.equal(mAtlas.atlas.hasAtlasUv, true);
  assert.equal(mAtlas.atlas.hasPalette, true);
  assert.equal(mAtlas.atlas.uniqueColors, FIXTURE.cases.legacyVsAtlas.atlasUniqueColors);
  assert.equal(mAtlas.legacy.hasVertexColors, false);

  // Hybrid handle combining legacy and atlas children
  const hybridHandle = {
    object3D: {
      name: 'hybrid_root',
      children: [legacyHandle.object3D, atlasHandle.object3D],
    },
  };
  const mHybrid = measureBuiltHandleDetailed(hybridHandle);
  assert.equal(mHybrid.pipelineMode, FIXTURE.cases.legacyVsAtlas.hybridMode);
});

test('402A: dual report catches color banding loss and blocks coarsening masked by vertex reduction', () => {
  const baseline = {
    entryId: 'la01_watchtower',
    voxelSizeMeters: 0.0625,
    vertices: 120000,
    uniqueColors: 3600,
    bounds: {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 8, y: 10, z: 8 },
      size: { x: 8, y: 10, z: 8 },
    },
    transformedBounds: {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 8, y: 10, z: 8 },
      size: { x: 8, y: 10, z: 8 },
    },
    uniqueStorage: { uniqueVertices: 120000 },
    supportSurface: { floating: false, groundPenetration: false, penetrationDepth: 0 },
  };

  // Passing candidate (identical fineness & palette)
  const goodDual = evaluateAssetQualityDualReport(baseline, baseline, { entryId: 'la01_watchtower' });
  assert.equal(goodDual.ok, true);
  assert.equal(goodDual.legacyReport.ok, true);
  assert.equal(goodDual.detailRegressionReport.ok, true);
  assert.equal(goodDual.detailRegressionReport.verdict, 'pass');

  // Color banding loss (色阶丢失: 3600 -> 180 colors)
  const bandedCandidate = {
    ...baseline,
    uniqueColors: 180,
  };
  const bandDual = evaluateAssetQualityDualReport(bandedCandidate, baseline, { entryId: 'la01_watchtower' });
  assert.equal(bandDual.ok, false);
  assert.ok(
    bandDual.legacyReport.errors.some((e) => e.code === FIXTURE.cases.colorBandingLoss.expectedLegacyError),
    'must flag color_banding_loss'
  );
  assert.equal(bandDual.detailRegressionReport.verdict, FIXTURE.cases.colorBandingLoss.expectedDetailVerdict);

  // Coarsening masked by vertex reduction (0.0625m -> 0.125m AND 120000 -> 60000 vertices)
  const maskedCoarseCandidate = {
    ...baseline,
    voxelSizeMeters: 0.125,
    vertices: 60000,
    uniqueStorage: { uniqueVertices: 60000 },
  };
  const coarseDual = evaluateAssetQualityDualReport(maskedCoarseCandidate, baseline, {
    entryId: 'la01_watchtower',
  });
  assert.equal(coarseDual.ok, false);
  const legacyCodes = new Set(coarseDual.legacyReport.errors.map((e) => e.code));
  for (const expectedCode of FIXTURE.cases.coarseningMaskedByVertexReduction.expectedLegacyErrors) {
    assert.ok(legacyCodes.has(expectedCode), `missing expected error ${expectedCode}`);
  }
  assert.equal(
    coarseDual.detailRegressionReport.verdict,
    FIXTURE.cases.coarseningMaskedByVertexReduction.expectedDetailVerdict
  );

  // Verify nested transform composition helper directly
  const m1 = composeWorldMatrix(null, { position: { x: 2, y: 1, z: 0 }, scale: { x: 2, y: 2, z: 2 } });
  const m2 = composeWorldMatrix(m1, { position: { x: 1, y: 0, z: 0 } });
  assert.equal(m2[12], 4);
  assert.equal(m2[13], 1);
  assert.equal(DETAIL_METRICS_VERSION, '402a.v1');
});
