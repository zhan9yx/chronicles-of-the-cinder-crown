/**
 * @file tests/voxel-winding-and-sweep.test.js
 * WP-AC04 Verification Suite:
 *  1. VoxelCraftKernel 6-direction outward CCW winding (including fixed +Y / -Y faces),
 *     AO dual-diagonal triangulation, greedy-merged quads, non-cubic grids/offsets,
 *     FrontSide visibility projection, VisualBuffers parity, and GLB binary round-trip.
 *  2. SpineProfileSweep explicit cross-section sweeping (parallel_transport, frenet, world_y),
 *     superellipse & asymmetric sections, loftY / loftYM, perpendicular capsules,
 *     near-vertical neck preservation (zero swallowed neck), strict explicit-radii checks,
 *     and 100% backward compatibility of legacy sculptTaperedSpine.
 *  3. Zero NaN/degenerate vertices, zero three imports, zero spaced middle-dot or emoji.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as kernelModule from '../src/core/VoxelCraftKernel.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../src/core/VoxelCraftKernel.js';
import {
  SWEEP_FRAME_MODES,
  SWEEP_SECTION_MODES,
  computeSweepFrames,
  evaluateSectionDistance,
  validateExplicitSample,
  validateExplicitThreeAxisRadii,
  sweepProfile,
  loftY,
  loftYM,
  sweepCapsule,
  capsuleM,
  sweepPolyCapsule,
  polyCapsuleM,
} from '../src/core/SpineProfileSweep.js';
import { visualBuffers } from '../src/core/geometry/VisualBuffers.js';
import { writeGlb, validateGlbHeader, inspectGlb } from '../scripts/export/lib/glb-writer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function dirIdFromNormal(nx, ny, nz) {
  if (nx > 0.5) return 'px';
  if (nx < -0.5) return 'nx';
  if (ny > 0.5) return 'py';
  if (ny < -0.5) return 'ny';
  if (nz > 0.5) return 'pz';
  if (nz < -0.5) return 'nz';
  return 'other';
}

function assertAllBuffersOutwardAndValid(buffers, label) {
  assert.ok(Array.isArray(buffers) && buffers.length > 0, `${label}: expected non-empty buffers`);
  const triCountsByDir = { px: 0, nx: 0, py: 0, ny: 0, pz: 0, nz: 0 };
  let totalTris = 0;
  let signedVolume6 = 0;

  for (const buf of buffers) {
    const { positions, normals, colors, indices } = buf;
    assert.ok(positions.length > 0 && positions.length % 3 === 0, `${label}: invalid positions length`);
    assert.equal(normals.length, positions.length, `${label}: normals/positions length mismatch`);
    if (colors) {
      assert.equal(colors.length, positions.length, `${label}: colors/positions length mismatch`);
      for (let i = 0; i < colors.length; i += 1) {
        assert.ok(Number.isFinite(colors[i]) && colors[i] >= 0 && colors[i] <= 1, `${label}: invalid color[${i}]=${colors[i]}`);
      }
    }
    assert.ok(indices.length > 0 && indices.length % 3 === 0, `${label}: invalid indices length`);

    const vCount = positions.length / 3;
    for (let i = 0; i < positions.length; i += 1) {
      assert.ok(Number.isFinite(positions[i]), `${label}: non-finite position[${i}]`);
      assert.ok(Number.isFinite(normals[i]), `${label}: non-finite normal[${i}]`);
    }

    for (let i = 0; i < indices.length; i += 3) {
      const i0 = indices[i];
      const i1 = indices[i + 1];
      const i2 = indices[i + 2];
      assert.ok(i0 >= 0 && i0 < vCount && i1 >= 0 && i1 < vCount && i2 >= 0 && i2 < vCount, `${label}: index OOB`);
      assert.ok(i0 !== i1 && i1 !== i2 && i0 !== i2, `${label}: degenerate repeated index`);

      const a = i0 * 3;
      const b = i1 * 3;
      const c = i2 * 3;

      const e1x = positions[b] - positions[a];
      const e1y = positions[b + 1] - positions[a + 1];
      const e1z = positions[b + 2] - positions[a + 2];

      const e2x = positions[c] - positions[a];
      const e2y = positions[c + 1] - positions[a + 1];
      const e2z = positions[c + 2] - positions[a + 2];

      const cx = e1y * e2z - e1z * e2y;
      const cy = e1z * e2x - e1x * e2z;
      const cz = e1x * e2y - e1y * e2x;
      const area2 = Math.hypot(cx, cy, cz);
      assert.ok(area2 > 1e-10, `${label}: zero-area degenerate triangle at ${i}`);

      const nx = normals[a];
      const ny = normals[a + 1];
      const nz = normals[a + 2];
      const dot = cx * nx + cy * ny + cz * nz;
      assert.ok(
        dot > 0,
        `${label}: triangle ${i / 3} (${dirIdFromNormal(nx, ny, nz)}) has inverted winding dot=${dot}, n=[${nx},${ny},${nz}], cross=[${cx},${cy},${cz}]`
      );

      // Normalized geometric normal must align with authored vertex normal on all 3 vertices.
      const gnx = cx / area2;
      const gny = cy / area2;
      const gnz = cz / area2;
      for (const k of [a, b, c]) {
        const align = gnx * normals[k] + gny * normals[k + 1] + gnz * normals[k + 2];
        assert.ok(align > 0.99999, `${label}: normal alignment ${align} at tri ${i / 3}`);
      }

      const dirId = dirIdFromNormal(nx, ny, nz);
      if (dirId in triCountsByDir) triCountsByDir[dirId] += 1;

      // Signed volume contribution: dot(v0, cross(v1, v2))
      const v0x = positions[a], v0y = positions[a + 1], v0z = positions[a + 2];
      const v1x = positions[b], v1y = positions[b + 1], v1z = positions[b + 2];
      const v2x = positions[c], v2y = positions[c + 1], v2z = positions[c + 2];
      signedVolume6 +=
        v0x * (v1y * v2z - v1z * v2y) +
        v0y * (v1z * v2x - v1x * v2z) +
        v0z * (v1x * v2y - v1y * v2x);
      totalTris += 1;
    }
  }

  return { totalTris, triCountsByDir, signedVolume: signedVolume6 / 6 };
}

function readGlbAccessor(glbBytes, gltf, accessorIdx) {
  const jsonChunkLength = new DataView(glbBytes.buffer, glbBytes.byteOffset + 12, 4).getUint32(0, true);
  const binChunkStart = 12 + 8 + jsonChunkLength + 8;
  const acc = gltf.accessors[accessorIdx];
  const bv = gltf.bufferViews[acc.bufferView];
  const byteOffset = binChunkStart + (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const comps = acc.type === 'VEC3' ? 3 : acc.type === 'VEC2' ? 2 : acc.type === 'VEC4' ? 4 : 1;
  const len = acc.count * comps;

  if (acc.componentType === 5126) {
    return new Float32Array(glbBytes.buffer.slice(glbBytes.byteOffset + byteOffset, glbBytes.byteOffset + byteOffset + len * 4));
  }
  if (acc.componentType === 5123) {
    return new Uint16Array(glbBytes.buffer.slice(glbBytes.byteOffset + byteOffset, glbBytes.byteOffset + byteOffset + len * 2));
  }
  if (acc.componentType === 5125) {
    return new Uint32Array(glbBytes.buffer.slice(glbBytes.byteOffset + byteOffset, glbBytes.byteOffset + byteOffset + len * 4));
  }
  throw new Error(`Unsupported componentType ${acc.componentType}`);
}

function measureSliceBoundsAtY(grid, y) {
  let minX = grid.dimX, maxX = -1, minZ = grid.dimZ, maxZ = -1, count = 0;
  for (let z = 0; z < grid.dimZ; z += 1) {
    for (let x = 0; x < grid.dimX; x += 1) {
      if (grid.isSolid(x, y, z)) {
        count += 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    count,
    minX,
    maxX,
    minZ,
    maxZ,
    spanX: count > 0 ? maxX - minX + 1 : 0,
    spanZ: count > 0 ? maxZ - minZ + 1 : 0,
  };
}

test('WP-AC04-1: single voxel has strictly outward CCW winding on all 6 faces (+X,-X,+Y,-Y,+Z,-Z) and positive closed volume', () => {
  const vs = 0.05;
  const grid = new VoxelCraftGrid(4, 4, 4, { voxelSizeMeters: vs, materialKeys: ['stone'] });
  grid.set(2, 1, 2, 0xc8b498, 'stone');

  const meshed = grid.meshWithBakedAO();
  assert.equal(meshed.stats.quadCount, 6);
  assert.equal(meshed.stats.triangleCount, 12);
  assert.equal(meshed.stats.vertexCount, 24);

  const report = assertAllBuffersOutwardAndValid(meshed.buffers, 'single_voxel');
  assert.deepEqual(report.triCountsByDir, { px: 2, nx: 2, py: 2, ny: 2, pz: 2, nz: 2 });
  assert.ok(Math.abs(report.signedVolume - vs ** 3) < 1e-8, `Expected signed volume ${vs ** 3}, got ${report.signedVolume}`);

  // Confirm raw indices match VisualBuffers output with ZERO reversals needed.
  const rawBuf = meshed.buffers[0];
  const [checked] = visualBuffers({ buffers: [rawBuf] }, { colorSpace: 'srgb' });
  assert.deepEqual(checked.indices, rawBuf.indices, 'VisualBuffers must not need to reverse any VoxelCraftKernel face');
});

test('WP-AC04-2: both AO quad diagonals (0--2 and 1--3) maintain outward CCW winding on all 6 face directions', () => {
  // Build an asymmetric 3D concave sculpture with overhangs and recesses on all 6 sides so
  // every face direction hits both ao0+ao2 > ao1+ao3 (diag 0-2) and ao0+ao2 <= ao1+ao3 (diag 1-3).
  const grid = new VoxelCraftGrid(12, 12, 12, { voxelSizeMeters: 0.04, materialKeys: ['stone'] });
  // Central solid 4x4x4 core at 4..7
  grid.box(4, 4, 4, 7, 7, 7, 0xb8a890, 'stone');
  // Asymmetric protruding ledges on all 6 faces to create opposite-corner AO shadows
  grid.box(3, 4, 4, 3, 5, 5, 0xb8a890, 'stone'); // -X ledge
  grid.box(3, 6, 6, 3, 7, 7, 0xb8a890, 'stone'); // -X opposite corner ledge
  grid.box(8, 4, 6, 8, 5, 7, 0xb8a890, 'stone'); // +X ledge
  grid.box(8, 6, 4, 8, 7, 5, 0xb8a890, 'stone'); // +X opposite corner ledge
  grid.box(4, 8, 4, 5, 8, 5, 0xb8a890, 'stone'); // +Y ledge
  grid.box(6, 8, 6, 7, 8, 7, 0xb8a890, 'stone'); // +Y opposite corner ledge
  grid.box(4, 3, 6, 5, 3, 7, 0xb8a890, 'stone'); // -Y ledge
  grid.box(6, 3, 4, 7, 3, 5, 0xb8a890, 'stone'); // -Y opposite corner ledge
  grid.box(4, 4, 8, 5, 5, 8, 0xb8a890, 'stone'); // +Z ledge
  grid.box(6, 6, 8, 7, 7, 8, 0xb8a890, 'stone'); // +Z opposite corner ledge
  grid.box(4, 6, 3, 5, 7, 3, 0xb8a890, 'stone'); // -Z ledge
  grid.box(6, 4, 3, 7, 5, 3, 0xb8a890, 'stone'); // -Z opposite corner ledge

  const meshed = grid.meshWithBakedAO();
  assertAllBuffersOutwardAndValid(meshed.buffers, 'ao_dual_diagonals');

  // Inspect each quad's shared diagonal edge (0-2 vs 1-3) per face direction.
  const diagsByDir = {
    px: new Set(), nx: new Set(),
    py: new Set(), ny: new Set(),
    pz: new Set(), nz: new Set(),
  };
  const buf = meshed.buffers[0];
  for (let qi = 0; qi < buf.quadCount; qi += 1) {
    const base = qi * 4;
    const t0 = [buf.indices[qi * 6], buf.indices[qi * 6 + 1], buf.indices[qi * 6 + 2]];
    const rel = t0.map((idx) => idx - base);
    const has02 = rel.includes(0) && rel.includes(2);
    const has13 = rel.includes(1) && rel.includes(3);
    assert.ok(has02 !== has13, `Quad ${qi} must use exactly one diagonal`);
    const nOff = base * 3;
    const dirId = dirIdFromNormal(buf.normals[nOff], buf.normals[nOff + 1], buf.normals[nOff + 2]);
    diagsByDir[dirId].add(has02 ? 'diag_0_2' : 'diag_1_3');
  }

  for (const dirId of ['px', 'nx', 'py', 'ny', 'pz', 'nz']) {
    assert.equal(
      diagsByDir[dirId].size,
      2,
      `Expected both AO diagonals exercised on ${dirId}, got ${[...diagsByDir[dirId]].join(',')}`
    );
  }
});

test('WP-AC04-3: greedy-merged quads, non-cubic grids, off-center offsets, pivot origins, and LOD0/1/2 maintain outward winding', () => {
  const grid = new VoxelCraftGrid(17, 11, 23, {
    voxelSizeMeters: 0.0625,
    materialKeys: ['ashlar', 'timber', 'glass_window'],
  });
  // Off-center non-cubic slab + recessed opening + translucent skylight
  grid.box(3, 2, 5, 14, 8, 19, 0x8b8378, 'ashlar');
  grid.clearBox(6, 4, 9, 11, 8, 15);
  grid.box(5, 8, 8, 12, 8, 8, 0x6b472b, 'timber');
  grid.box(7, 8, 10, 10, 8, 14, 0x9cd6ea, 'glass_window');

  for (const pivotOrigin of ['feet_bottom_center', 'center']) {
    for (const lodStep of [1, 2, 4]) {
      const meshed = grid.meshWithBakedAO({ pivotOrigin, lodStep });
      const report = assertAllBuffersOutwardAndValid(meshed.buffers, `noncubic_${pivotOrigin}_lod${lodStep}`);
      assert.ok(meshed.stats.greedyCompressionRatio < 0.5, `Expected greedy merging compression, got ${meshed.stats.greedyCompressionRatio}`);
      for (const dirId of ['px', 'nx', 'py', 'ny', 'pz', 'nz']) {
        assert.ok(report.triCountsByDir[dirId] >= 2, `Missing ${dirId} faces at ${pivotOrigin} lodStep=${lodStep}`);
      }
      // Verify at least one merged multi-voxel quad exists on +Y and -Y at LOD0.
      if (lodStep === 1) {
        let maxPyArea = 0;
        let maxNyArea = 0;
        const unitArea = grid.voxelSizeMeters ** 2;
        for (const buf of meshed.buffers) {
          for (let i = 0; i < buf.indices.length; i += 3) {
            const a = buf.indices[i] * 3;
            const b = buf.indices[i + 1] * 3;
            const c = buf.indices[i + 2] * 3;
            const e1x = buf.positions[b] - buf.positions[a];
            const e1y = buf.positions[b + 1] - buf.positions[a + 1];
            const e1z = buf.positions[b + 2] - buf.positions[a + 2];
            const e2x = buf.positions[c] - buf.positions[a];
            const e2y = buf.positions[c + 1] - buf.positions[a + 1];
            const e2z = buf.positions[c + 2] - buf.positions[a + 2];
            const area = 0.5 * Math.hypot(
              e1y * e2z - e1z * e2y,
              e1z * e2x - e1x * e2z,
              e1x * e2y - e1y * e2x
            );
            const ny = buf.normals[a + 1];
            if (ny > 0.5 && area > maxPyArea) maxPyArea = area;
            if (ny < -0.5 && area > maxNyArea) maxNyArea = area;
          }
        }
        assert.ok(maxPyArea > unitArea * 2, `Expected greedy-merged +Y quad, max tri area=${maxPyArea}`);
        assert.ok(maxNyArea > unitArea * 2, `Expected greedy-merged -Y quad, max tri area=${maxNyArea}`);
      }
    }
  }
});

test('WP-AC04-4: FrontSide visibility on +Y/-Y and GLB binary export + coordinate transform preserve outward normals and winding', () => {
  const grid = new VoxelCraftGrid(8, 6, 10, { voxelSizeMeters: 0.05, materialKeys: ['stone'] });
  grid.box(1, 1, 2, 6, 4, 7, 0x9c9284, 'stone');
  grid.clearBox(3, 3, 4, 4, 4, 5);
  const meshed = grid.meshWithBakedAO();

  // FrontSide 2D screen-space CCW visibility check for +Y (top camera) and -Y (bottom camera)
  const checkFrontSideProjection = (targetNy, camPos, camForward, camUp) => {
    // Right-handed camera right axis R = F x U
    const rx = camForward[1] * camUp[2] - camForward[2] * camUp[1];
    const ry = camForward[2] * camUp[0] - camForward[0] * camUp[2];
    const rz = camForward[0] * camUp[1] - camForward[1] * camUp[0];
    let checkedTris = 0;

    for (const buf of meshed.buffers) {
      for (let i = 0; i < buf.indices.length; i += 3) {
        const a = buf.indices[i] * 3;
        if (Math.abs(buf.normals[a + 1] - targetNy) > 0.5) continue;
        const pts = [a, buf.indices[i + 1] * 3, buf.indices[i + 2] * 3].map((k) => {
          const dx = buf.positions[k] - camPos[0];
          const dy = buf.positions[k + 1] - camPos[1];
          const dz = buf.positions[k + 2] - camPos[2];
          const depth = dx * camForward[0] + dy * camForward[1] + dz * camForward[2];
          assert.ok(depth > 0, 'Face must lie in front of camera');
          return [
            (dx * rx + dy * ry + dz * rz) / depth,
            (dx * camUp[0] + dy * camUp[1] + dz * camUp[2]) / depth,
          ];
        });
        const signedArea2D =
          (pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1]) -
          (pts[1][1] - pts[0][1]) * (pts[2][0] - pts[0][0]);
        assert.ok(signedArea2D > 0, `Expected FrontSide-visible CCW projection for ny=${targetNy}, got ${signedArea2D}`);
        checkedTris += 1;
      }
    }
    assert.ok(checkedTris >= 2, `Expected >=2 triangles for ny=${targetNy}`);
  };

  checkFrontSideProjection(1, [0, 3, 0], [0, -1, 0], [0, 0, -1]);
  checkFrontSideProjection(-1, [0, -3, 0], [0, 1, 0], [0, 0, 1]);

  // Round-trip directly through glb-writer (vertex mode, opaque doubleSided === false)
  const glb = writeGlb({ name: 'wp_ac04_winding_check', buffers: meshed.buffers });
  const hdr = validateGlbHeader(glb);
  assert.equal(hdr.valid, true, hdr.errors.join('; '));
  const inspected = inspectGlb(glb);
  assert.equal(inspected.valid, true, inspected.errors.join('; '));
  assert.equal(hdr.gltf.materials[0].doubleSided, false, 'Opaque GLB material must NEVER rely on doubleSided');

  const prim = hdr.gltf.meshes[0].primitives[0];
  const glbPos = readGlbAccessor(glb, hdr.gltf, prim.attributes.POSITION);
  const glbNrm = readGlbAccessor(glb, hdr.gltf, prim.attributes.NORMAL);
  const glbIdx = readGlbAccessor(glb, hdr.gltf, prim.indices);
  assertAllBuffersOutwardAndValid([{ positions: glbPos, normals: glbNrm, indices: glbIdx }], 'glb_raw');

  // Verify rigid coordinate transform (90 deg X rotation + 35 deg Y rotation + translation)
  const yaw = 35 * Math.PI / 180;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const tPos = new Float32Array(glbPos.length);
  const tNrm = new Float32Array(glbNrm.length);
  for (let i = 0; i < glbPos.length; i += 3) {
    // Rotate +90 deg around X: (x, y, z) -> (x, -z, y), then yaw around Y, then translate
    const rx = glbPos[i], ry = -glbPos[i + 2], rz = glbPos[i + 1];
    tPos[i] = rx * cy + rz * sy + 1.25;
    tPos[i + 1] = ry - 0.5;
    tPos[i + 2] = -rx * sy + rz * cy + 2.75;

    const nrx = glbNrm[i], nry = -glbNrm[i + 2], nrz = glbNrm[i + 1];
    tNrm[i] = nrx * cy + nrz * sy;
    tNrm[i + 1] = nry;
    tNrm[i + 2] = -nrx * sy + nrz * cy;
  }
  assertAllBuffersOutwardAndValid([{ positions: tPos, normals: tNrm, indices: glbIdx }], 'glb_transformed');
});

test('WP-AC04-5: computeSweepFrames produces orthonormal right-handed frames with zero inflection flip under parallel_transport', () => {
  assert.deepEqual([...SWEEP_FRAME_MODES], ['parallel_transport', 'frenet', 'world_y']);
  assert.deepEqual([...SWEEP_SECTION_MODES], ['ellipse', 'superellipse', 'asymmetric']);

  // Planar S-curve with inflection point where curvature reverses sign
  const sCurve = [];
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    sCurve.push({ x: 16 + Math.sin(t * Math.PI * 2) * 5, y: 4 + t * 36, z: 16 });
  }

  const ptFrames = computeSweepFrames(sCurve, { frame: 'parallel_transport' });
  const frFrames = computeSweepFrames(sCurve, { frame: 'frenet' });
  assert.equal(ptFrames.length, sCurve.length);
  assert.equal(frFrames.length, sCurve.length);

  let minPtVStepDot = 1;
  let minFrVStepDot = 1;
  for (let i = 0; i < ptFrames.length; i += 1) {
    for (const [label, fr] of [['pt', ptFrames[i]], ['frenet', frFrames[i]]]) {
      const { tangent: T, uAxis: U, vAxis: V } = fr;
      for (const v of [T, U, V]) {
        assert.ok(v.every(Number.isFinite), `${label}[${i}] contains non-finite component`);
        assert.ok(Math.abs(Math.hypot(v[0], v[1], v[2]) - 1) < 1e-6, `${label}[${i}] not unit length`);
      }
      assert.ok(Math.abs(T[0] * U[0] + T[1] * U[1] + T[2] * U[2]) < 1e-6);
      assert.ok(Math.abs(T[0] * V[0] + T[1] * V[1] + T[2] * V[2]) < 1e-6);
      assert.ok(Math.abs(U[0] * V[0] + U[1] * V[1] + U[2] * V[2]) < 1e-6);
      const det =
        (U[1] * V[2] - U[2] * V[1]) * T[0] +
        (U[2] * V[0] - U[0] * V[2]) * T[1] +
        (U[0] * V[1] - U[1] * V[0]) * T[2];
      assert.ok(det > 0.999999, `${label}[${i}] must be right-handed, det=${det}`);
    }
    if (i > 0) {
      const ptDot =
        ptFrames[i].vAxis[0] * ptFrames[i - 1].vAxis[0] +
        ptFrames[i].vAxis[1] * ptFrames[i - 1].vAxis[1] +
        ptFrames[i].vAxis[2] * ptFrames[i - 1].vAxis[2];
      const frDot =
        frFrames[i].vAxis[0] * frFrames[i - 1].vAxis[0] +
        frFrames[i].vAxis[1] * frFrames[i - 1].vAxis[1] +
        frFrames[i].vAxis[2] * frFrames[i - 1].vAxis[2];
      if (ptDot < minPtVStepDot) minPtVStepDot = ptDot;
      if (frDot < minFrVStepDot) minFrVStepDot = frDot;
    }
  }
  assert.ok(minPtVStepDot > 0.92, `parallel_transport must not flip at inflection, min step dot=${minPtVStepDot}`);
  assert.ok(minFrVStepDot < -0.5, `classical frenet expected to flip principal normal at inflection, got ${minFrVStepDot}`);

  // Horizontal (+Z) spine curving smoothly up to strictly vertical (+Y) neck: U stays (+1, 0, 0)
  const risingNeck = [];
  for (let i = 0; i <= 12; i += 1) {
    const a = (i / 12) * (Math.PI / 2);
    risingNeck.push({ x: 16, y: 10 + (1 - Math.cos(a)) * 12, z: 10 + Math.sin(a) * 12 });
  }
  const neckFrames = computeSweepFrames(risingNeck, { frame: 'parallel_transport' });
  for (const fr of neckFrames) {
    assert.ok(Math.abs(fr.uAxis[0] - 1) < 1e-6, `Rising neck lateral axis U must remain +X, got ${fr.uAxis}`);
  }
  assert.ok(neckFrames.at(-1).tangent[1] > 0.98, 'Top of rising neck must point nearly +Y');
  assert.ok(neckFrames.at(-1).vAxis[2] < -0.98, 'Top of rising neck dorsal axis V must rotate smoothly to -Z');

  // Degenerate zero-length path must throw RangeError
  assert.throws(() => computeSweepFrames([{ x: 1, y: 2, z: 3 }, { x: 1, y: 2, z: 3 }]), RangeError);
});

test('WP-AC04-6: near-vertical torso-neck-head sweep prevents legacy swallowed neck and meshes cleanly', () => {
  // 1. Demonstrate legacy sculptTaperedSpine implicit ry = rx bloat swallowing the neck band y=23..31
  const legacyGrid = new VoxelCraftGrid(36, 52, 36, { voxelSizeMeters: 0.015 });
  legacyGrid.sculptTaperedSpine([
    { x: 18, y: 8, z: 18, rx: 10, rz: 7 },
    { x: 18, y: 21, z: 18, rx: 11, rz: 7 },
    { x: 18, y: 23, z: 18.2, rx: 3.2, rz: 3.2 },
    { x: 18, y: 31, z: 19.0, rx: 3.0, rz: 3.0 },
  ], { color: 0xdca57c });
  const legacyMidNeck = measureSliceBoundsAtY(legacyGrid, 27);
  assert.ok(
    legacyMidNeck.spanX >= 15,
    `Legacy baseline expected bloated swallowed neck (>=15v wide), got ${legacyMidNeck.spanX}v`
  );

  // 2. Sweep the exact same near-vertical torso -> slender neck -> head via parallel_transport sweepProfile
  const sweepGrid = new VoxelCraftGrid(36, 52, 36, { voxelSizeMeters: 0.015 });
  // Chest ends cleanly at y=21; neck starts cleanly at y=22..31; head at y=32..44
  sweepGrid.sweepProfile([
    { x: 18, y: 8, z: 18, ru: 10, rv: 7 },
    { x: 18, y: 21, z: 18, ru: 11, rv: 7 },
  ], { frame: 'parallel_transport', section: 'ellipse', requireExplicitRadii: true, color: 0xb8a088 });
  sweepGrid.sweepProfile([
    { x: 18, y: 21, z: 18.0, ru: 3.2, rv: 3.2 },
    { x: 18, y: 32, z: 19.2, ru: 3.0, rv: 3.0 },
  ], { frame: 'parallel_transport', section: 'ellipse', requireExplicitRadii: true, color: 0xdca57c });
  sweepGrid.sweepProfile([
    { x: 18, y: 32, z: 19.2, ru: 5.5, rv: 6.5 },
    { x: 18, y: 44, z: 19.2, ru: 5.0, rv: 6.0 },
  ], { frame: 'parallel_transport', section: 'ellipse', requireExplicitRadii: true, color: 0xdca57c });

  for (let y = 23; y <= 30; y += 1) {
    const slice = measureSliceBoundsAtY(sweepGrid, y);
    assert.ok(slice.count > 0, `Neck slice y=${y} must remain solid (no neck collapse)`);
    assert.ok(slice.spanX >= 6 && slice.spanX <= 8, `Neck slice y=${y} spanX=${slice.spanX} must stay slender (~7v)`);
    assert.ok(slice.spanZ >= 6 && slice.spanZ <= 8, `Neck slice y=${y} spanZ=${slice.spanZ} must stay slender (~7v)`);
  }
  const prune = sweepGrid.pruneFloatingVoxels({ policy: 'largest_component' });
  assert.equal(prune.pruned, 0, 'Swept torso-neck-head must form one connected component');

  const meshed = sweepGrid.meshWithBakedAO();
  assertAllBuffersOutwardAndValid(meshed.buffers, 'swept_near_vertical_neck');

  // 3. Same guarantee with frame: 'world_y' and loftYM
  const wyGrid = new VoxelCraftGrid(36, 52, 36, { voxelSizeMeters: 0.015 });
  wyGrid.sweepProfile([
    { x: 18, y: 8, z: 18, rx: 10, rz: 7 },
    { x: 18, y: 21, z: 18, rx: 11, rz: 7 },
  ], { frame: 'world_y', section: 'ellipse', requireExplicitRadii: true, color: 0xb8a088 });
  wyGrid.sweepProfile([
    { x: 18, y: 22, z: 18.2, rx: 3.2, rz: 3.2 },
    { x: 18, y: 31, z: 19.0, rx: 3.0, rz: 3.0 },
  ], { frame: 'world_y', section: 'ellipse', requireExplicitRadii: true, color: 0xdca57c });
  const wyMidNeck = measureSliceBoundsAtY(wyGrid, 27);
  assert.ok(wyMidNeck.spanX >= 6 && wyMidNeck.spanX <= 8, `world_y neck spanX=${wyMidNeck.spanX}`);
  assert.equal(measureSliceBoundsAtY(wyGrid, 32).count, 0, 'world_y must not overshoot past y=31');
});

test('WP-AC04-7: superellipse, asymmetric sections, explicit 3-axis sweep, loftY/loftYM, and perpendicular capsules work accurately', () => {
  // Superellipse (exp=4) fills diagonal corner (u=0.8*r, v=0.8*r) where ellipse (exp=2) is outside.
  const dEll = evaluateSectionDistance(4, 4, { ruPos: 5, rvPos: 5, expUPos: 2, expVPos: 2 }, 'ellipse');
  const dSup = evaluateSectionDistance(4, 4, { ruPos: 5, rvPos: 5, expUPos: 4, expVPos: 4 }, 'superellipse');
  assert.ok(dEll > 1.0 && dSup < 1.0, `Expected ellipse=${dEll} > 1 and superellipse=${dSup} < 1`);

  // Asymmetric cross-section on world_y: front (+Z) extends 8v, back (-Z) extends 3v
  const asymGrid = new VoxelCraftGrid(30, 16, 30, { voxelSizeMeters: 0.02 });
  sweepProfile(asymGrid, [
    { x: 15, y: 2, z: 15, rx: 6, rzF: 8, rzB: 3, expF: 2.6, expB: 2.0 },
    { x: 15, y: 12, z: 15, rx: 6, rzF: 8, rzB: 3, expF: 2.6, expB: 2.0 },
  ], { frame: 'world_y', section: 'asymmetric', requireExplicitRadii: true, color: 0x7799aa });
  const asymSlice = measureSliceBoundsAtY(asymGrid, 7);
  assert.equal(asymSlice.maxZ - 15, 8, 'Asymmetric +Z front extent must be 8v');
  assert.equal(15 - asymSlice.minZ, 3, 'Asymmetric -Z back extent must be 3v');

  // Meter-space loftYM matching reusable_humanoid_anatomy_core array profile signature
  const loftGrid = new VoxelCraftGrid(40, 60, 40, { voxelSizeMeters: 0.01 });
  const loftRes = loftYM(
    loftGrid,
    0.10,
    0.30,
    (_yM, t) => [0, 0, 0.06 - t * 0.01, 0.09, 0.05, 2.4, 2.05],
    { origin: [20, 0, 20], color: 0xc8b99e, matKey: 'woven_cloth' }
  );
  assert.ok(loftRes.voxelsWritten > 200);
  assert.equal(measureSliceBoundsAtY(loftGrid, 9).count, 0, 'loftYM must have zero bleed below y0M');
  assert.equal(measureSliceBoundsAtY(loftGrid, 31).count, 0, 'loftYM must have zero bleed above y1M');
  const midLoft = measureSliceBoundsAtY(loftGrid, 20);
  assert.equal(midLoft.maxZ - 20, 9, 'loftYM +Z front radius 0.09m = 9v');
  assert.equal(20 - midLoft.minZ, 5, 'loftYM -Z back radius 0.05m = 5v');

  // Explicit 3-axis { rx, ry, rz } sweep in parallel_transport + Frenet frames
  const axisGrid = new VoxelCraftGrid(32, 32, 32, { voxelSizeMeters: 0.02 });
  axisGrid.sweepProfile([
    { x: 16, y: 6, z: 8, rx: 4, ry: 3, rz: 5 },
    { x: 16, y: 14, z: 16, rx: 4, ry: 3, rz: 5 },
    { x: 16, y: 24, z: 18, rx: 3, ry: 2.5, rz: 4 },
  ], { frame: 'parallel_transport', section: 'ellipse', requireExplicitRadii: true, color: 0x809070 });
  assertAllBuffersOutwardAndValid(axisGrid.meshWithBakedAO().buffers, 'explicit_3axis_pt');

  const frenetGrid = new VoxelCraftGrid(32, 32, 32, { voxelSizeMeters: 0.02 });
  frenetGrid.sweepProfile([
    { x: 8, y: 16, z: 8, ru: 3, rv: 2.5 },
    { x: 16, y: 20, z: 16, ru: 3, rv: 2.5 },
    { x: 24, y: 16, z: 24, ru: 2.5, rv: 2.0 },
  ], { frame: 'frenet', section: 'superellipse', requireExplicitRadii: true, color: 0x907060 });
  assertAllBuffersOutwardAndValid(frenetGrid.meshWithBakedAO().buffers, 'frenet_sweep');

  // Perpendicular-disk tapered capsule (flush capEnds: false vs rounded capEnds: true) + polyCapsuleM
  const capGrid = new VoxelCraftGrid(36, 36, 36, { voxelSizeMeters: 0.01 });
  const flushRes = capGrid.sculptCapsule([18, 8, 18], [18, 22, 18], 5, 3, { capEnds: false, color: 0xaa8866 });
  assert.ok(flushRes.voxelsWritten > 100);
  assert.equal(measureSliceBoundsAtY(capGrid, 7).count, 0, 'Flush capsule must not overshoot below y=8');
  assert.equal(measureSliceBoundsAtY(capGrid, 23).count, 0, 'Flush capsule must not overshoot above y=22');

  const limbGrid = new VoxelCraftGrid(44, 44, 44, { voxelSizeMeters: 0.01 });
  const polyRes = polyCapsuleM(
    limbGrid,
    [
      { x: 0.0, y: 0.08, z: 0.0, r: 0.045 },
      { x: 0.06, y: 0.20, z: 0.03, r: 0.038 },
      { x: 0.09, y: 0.34, z: 0.08, r: 0.028 },
    ],
    { origin: [18, 0, 18], scaleU: 0.85, scaleV: 1.1, color: 0xdca57c, matKey: 'skin_living' }
  );
  assert.equal(polyRes.segmentCount, 2);
  assert.ok(polyRes.voxelsWritten > 300);
  assertAllBuffersOutwardAndValid(limbGrid.meshWithBakedAO().buffers, 'poly_capsule_m');

  // Also test direct capsuleM & loftY standalone calls
  const standGrid = new VoxelCraftGrid(24, 24, 24, { voxelSizeMeters: 0.02 });
  assert.ok(capsuleM(standGrid, [0.12, 0.10, 0.12], [0.28, 0.26, 0.24], 0.05, 0.03, { color: 0x557799 }).voxelsWritten > 20);
  assert.ok(loftY(standGrid, 2, 6, () => ({ cx: 12, cz: 12, rx: 3, rz: 4 }), { color: 0x668844 }).voxelsWritten > 30);
  assert.ok(sweepPolyCapsule(standGrid, [
    { x: 6, y: 6, z: 6, ru: 2, rv: 2.5 },
    { x: 10, y: 12, z: 10, ru: 1.8, rv: 2.0 },
  ], { color: 0x886644 }).voxelsWritten > 20);
  assertAllBuffersOutwardAndValid(standGrid.meshWithBakedAO().buffers, 'standalone_helpers');
});

test('WP-AC04-8: strict requireExplicitRadii rejects implicit shortcuts while legacy sculptTaperedSpine remains 100% backward compatible', () => {
  const grid = new VoxelCraftGrid(24, 24, 24, { voxelSizeMeters: 0.04 });

  // 1. sweepProfile rejects missing/implicit radii, bare r shortcuts, and non-finite/non-positive values
  assert.throws(() => grid.sweepProfile([{ x: 4, y: 4, z: 4 }, { x: 4, y: 12, z: 4 }]), RangeError);
  assert.throws(() => grid.sweepProfile([{ x: 4, y: 4, z: 4, r: 3 }, { x: 4, y: 12, z: 4, r: 2 }]), RangeError);
  assert.throws(() => grid.sweepProfile([{ x: 4, y: 4, z: 4, rx: 3 }, { x: 4, y: 12, z: 4, rx: 2 }]), RangeError);
  assert.throws(
    () => grid.sweepProfile([{ x: 4, y: 4, z: 4, rx: 3, rz: 3 }, { x: 4, y: 12, z: 4, rx: 2, rz: 2 }], { frame: 'parallel_transport' }),
    RangeError
  );
  assert.throws(
    () => grid.sweepProfile([{ x: 4, y: 4, z: 4, rx: 3 }, { x: 4, y: 12, z: 4, rx: 2 }], { frame: 'world_y' }),
    RangeError
  );
  assert.throws(() => validateExplicitSample({ x: Number.NaN, y: 4, z: 4, ru: 2, rv: 2 }, 0), RangeError);
  assert.throws(() => validateExplicitSample({ x: 4, y: 4, z: 4, ru: 0, rv: 2 }, 0), RangeError);
  assert.throws(() => validateExplicitSample({ x: 4, y: 4, z: 4, ru: -1, rv: 2 }, 0), RangeError);
  assert.throws(() => validateExplicitSample({ x: 4, y: 4, z: 4, ru: Number.POSITIVE_INFINITY, rv: 2 }, 0), RangeError);

  // 2. Opt-in requireExplicitRadii on sculptTaperedSpine rejects omitted ry and accepts explicit { rx, ry, rz }
  assert.throws(
    () => grid.sculptTaperedSpine([{ x: 4, y: 4, z: 4, r: 2 }, { x: 4, y: 12, z: 4, r: 2 }], { requireExplicitRadii: true }),
    RangeError
  );
  assert.throws(
    () => grid.sculptTaperedSpine([{ x: 4, y: 4, z: 4, rx: 3, rz: 2 }, { x: 4, y: 12, z: 4, rx: 3, rz: 2 }], { requireExplicitRadii: true }),
    RangeError
  );
  assert.throws(() => validateExplicitThreeAxisRadii([{ x: 0, y: 0, z: 0, rx: 1, ry: 1, rz: 1 }]), RangeError);

  // Valid explicit 3-axis sculptTaperedSpine succeeds
  grid.sculptTaperedSpine(
    [
      { x: 10, y: 4, z: 10, rx: 2.5, ry: 1.0, rz: 2.0 },
      { x: 10, y: 10, z: 10, rx: 2.0, ry: 1.0, rz: 1.5 },
    ],
    { requireExplicitRadii: true, color: 0x998877 }
  );
  assert.ok(grid.isSolid(10, 7, 10) === 1);

  // Opt-in profile_sweep mode on sculptTaperedSpine delegates cleanly to sweepProfile
  const optInGrid = new VoxelCraftGrid(20, 24, 20, { voxelSizeMeters: 0.02 });
  const optRes = optInGrid.sculptTaperedSpine(
    [
      { x: 10, y: 4, z: 10, ru: 3, rv: 2.5 },
      { x: 10, y: 18, z: 10, ru: 2, rv: 2 },
    ],
    { frame: 'parallel_transport', section: 'ellipse', color: 0x667788 }
  );
  assert.ok(optRes && optRes.voxelsWritten > 100);
  assert.equal(measureSliceBoundsAtY(optInGrid, 3).count, 0);
  assert.equal(measureSliceBoundsAtY(optInGrid, 19).count, 0);

  // 3. Legacy sculptTaperedSpine default behavior (bare r, omitted ry, 7-arg colorFn) stays 100% compatible
  const legacyGrid = new VoxelCraftGrid(16, 16, 16, { voxelSizeMeters: 0.04 });
  const seenArgCounts = new Set();
  legacyGrid.sculptTaperedSpine(
    [
      { x: 8, y: 6, z: 8, r: 2.2 },
      { x: 8, y: 10, z: 8, rx: 1.8 },
    ],
    {
      stepsPerSeg: 8,
      colorFn: (...args) => {
        seenArgCounts.add(args.length);
        return 0x5588aa;
      },
    }
  );
  assert.deepEqual([...seenArgCounts], [7]);
  assert.equal(legacyGrid.isSolid(8, 8, 8), 1);
  // Implicit ry = r = 2.2 at y=6 still reaches y=4 (confirming untouched legacy compat).
  assert.equal(legacyGrid.isSolid(8, 4, 8), 1);

  const handle = buildCraftAssetHandle('wp_ac04_legacy_compat', legacyGrid);
  try {
    assertAllBuffersOutwardAndValid(handle.object3D.buffers, 'legacy_compat');
  } finally {
    handle.dispose();
  }
});

test('WP-AC04-10: continuous curved quadruped back-to-steep-neck sweep, rounded caps, paint callback, duplicates, and 180-deg foldback', () => {
  // Single continuous polyline curving from horizontal +Z torso up an 85-deg rising neck to head
  const quadGrid = new VoxelCraftGrid(36, 48, 44, { voxelSizeMeters: 0.02, materialKeys: ['coat'] });
  const paintLike = (x, y, z) => ((x + y + z) & 1 ? 0x8d6e52 : 0x7c5f46);
  const quadRes = quadGrid.sweepProfile(
    [
      { x: 18, y: 16, z: 8, ru: 4.5, rvPos: 4.8, rvNeg: 4.2, expVPos: 2.3, expVNeg: 2.0 },
      { x: 18, y: 16, z: 16, ru: 5.2, rvPos: 5.5, rvNeg: 4.8, expVPos: 2.3, expVNeg: 2.0 },
      { x: 18, y: 17, z: 23, ru: 4.8, rvPos: 5.4, rvNeg: 4.6, expVPos: 2.2, expVNeg: 2.0 },
      { x: 18, y: 20, z: 26, ru: 3.0, rvPos: 3.6, rvNeg: 3.2, expVPos: 2.1, expVNeg: 2.0 },
      { x: 18, y: 28, z: 28, ru: 2.5, rvPos: 3.1, rvNeg: 2.8, expVPos: 2.1, expVNeg: 2.0 },
      { x: 18, y: 36, z: 29, ru: 2.2, rvPos: 2.7, rvNeg: 2.5, expVPos: 2.1, expVNeg: 2.0 },
    ],
    {
      frame: 'parallel_transport',
      section: 'asymmetric',
      requireExplicitRadii: true,
      capStart: true,
      capEnd: true,
      color: paintLike,
      matKey: 'coat',
    }
  );
  assert.ok(quadRes.voxelsWritten > 1500);
  const prune = quadGrid.pruneFloatingVoxels({ policy: 'largest_component' });
  assert.equal(prune.pruned, 0, 'Continuous curved back-to-steep-neck must be 1 connected component');

  // Neck slices y=28..35 must stay slender (~5-7v wide) with zero collapse or bloat
  for (let y = 28; y <= 35; y += 1) {
    const sl = measureSliceBoundsAtY(quadGrid, y);
    assert.ok(sl.count > 0, `Curved neck slice y=${y} must not collapse`);
    assert.ok(sl.spanX >= 5 && sl.spanX <= 7, `Curved neck y=${y} spanX=${sl.spanX}`);
  }
  assertAllBuffersOutwardAndValid(quadGrid.meshWithBakedAO().buffers, 'quadruped_continuous_neck');

  // Duplicate consecutive control points & 180-degree foldback must stay NaN-free and right-handed
  const dupFrames = computeSweepFrames([
    { x: 8, y: 4, z: 8 },
    { x: 8, y: 4, z: 8 },
    { x: 8, y: 14, z: 8 },
  ]);
  assert.equal(dupFrames.length, 3);
  for (const fr of dupFrames) {
    assert.ok(fr.tangent.every(Number.isFinite) && fr.uAxis.every(Number.isFinite) && fr.vAxis.every(Number.isFinite));
  }

  const foldFrames = computeSweepFrames([
    { x: 8, y: 4, z: 8 },
    { x: 8, y: 14, z: 8 },
    { x: 8, y: 4, z: 8 },
  ]);
  for (const fr of foldFrames) {
    const det =
      (fr.uAxis[1] * fr.vAxis[2] - fr.uAxis[2] * fr.vAxis[1]) * fr.tangent[0] +
      (fr.uAxis[2] * fr.vAxis[0] - fr.uAxis[0] * fr.vAxis[2]) * fr.tangent[1] +
      (fr.uAxis[0] * fr.vAxis[1] - fr.uAxis[1] * fr.vAxis[0]) * fr.tangent[2];
    assert.ok(det > 0.999999, `Foldback frame must stay right-handed, det=${det}`);
  }

  const dupGrid = new VoxelCraftGrid(20, 20, 20, { voxelSizeMeters: 0.03 });
  const optOutRes = dupGrid.sweepProfile(
    [
      { x: 10, y: 4, z: 10, r: 3 },
      { x: 10, y: 4, z: 10, r: 3 },
      { x: 10, y: 14, z: 10, r: 2 },
    ],
    { frame: 'parallel_transport', requireExplicitRadii: false, color: 0x668899 }
  );
  assert.ok(optOutRes.voxelsWritten > 100);
  assert.equal(measureSliceBoundsAtY(dupGrid, 3).count, 0, 'Even with requireExplicitRadii=false, sweepProfile has zero axial bloat');
  assert.equal(measureSliceBoundsAtY(dupGrid, 15).count, 0);
  assertAllBuffersOutwardAndValid(dupGrid.meshWithBakedAO().buffers, 'dup_optout_sweep');
});

test('WP-AC04-9: zero three imports, zero spaced middle-dot or emoji, and VoxelCraftKernel exports remain frozen', () => {
  assert.deepEqual(Object.keys(kernelModule).sort(), [
    'VoxelCraftGrid',
    'buildCraftAssetHandle',
    'computeCornerAOIndex',
    'default',
    'lerpColorHex',
    'packColorHex',
    'shadeColorHex',
    'translucentMask',
  ]);

  const files = [
    'src/core/VoxelCraftKernel.js',
    'src/core/SpineProfileSweep.js',
    'tests/voxel-winding-and-sweep.test.js',
  ];
  const threeImportRe = /\b(?:import|export)\b[^;\n]*['"]three(?:\/[^'"]*)?['"]|\brequire\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)/;
  const spacedMidDotRe = /\s\u00b7|\u00b7\s/;
  const emojiRe = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;

  for (const rel of files) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(threeImportRe.test(src), false, `${rel} must not import three`);
    assert.equal(spacedMidDotRe.test(src), false, `${rel} must not contain spaced middle-dot`);
    assert.equal(emojiRe.test(src), false, `${rel} must not contain Unicode emoji`);
  }
});
