import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CVOX_HEADER_BYTES,
  CVOX_PALETTE_ENTRY_BYTES,
  CVOX_RLE_RUN_BYTES,
  canonicalJsonStringify,
  computeCrc32,
  computeSha256Hex,
  decodeCvox,
  decodeCvoxV2Sidecar,
  encodeCvox,
  encodeCvoxV2Sidecar,
} from '../scripts/export/lib/voxel-pack-format.mjs';
import {
  decodePngHeader,
  decodePngRgba,
  encodePngRgba,
  preflightPngBatch,
} from '../scripts/export/lib/png-encoder.mjs';
import {
  captureParts,
  computePartWorldTransform,
} from '../scripts/export/lib/part-capture.mjs';
import {
  buildAtlasGreedyMesh,
  decodeMaterialU16Rgba,
  encodeMaterialU16Rgba,
  pageFaces,
  reconstructFaceVectors,
} from '../scripts/export/lib/atlas-greedy-mesher.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/202a.json');
const BASELINE_SHA = '2e846ab1bcd066e41c79bf5fa11d552bdb4d6d75';

function makePackedVoxel(matIdx, rgb) {
  return (((matIdx & 0xff) << 24) | (rgb & 0xffffff)) >>> 0;
}

function setCell(cells, dimX, dimZ, x, y, z, val) {
  cells[y * (dimX * dimZ) + z * dimX + x] = val >>> 0;
}

function verifySurfaceOutwardWinding(surface) {
  const { positions, normals, indices } = surface;
  for (let i = 0; i < indices.length; i += 3) {
    const i0 = indices[i] * 3;
    const i1 = indices[i + 1] * 3;
    const i2 = indices[i + 2] * 3;

    const e1x = positions[i1] - positions[i0];
    const e1y = positions[i1 + 1] - positions[i0 + 1];
    const e1z = positions[i1 + 2] - positions[i0 + 2];

    const e2x = positions[i2] - positions[i0];
    const e2y = positions[i2 + 1] - positions[i0 + 1];
    const e2z = positions[i2 + 2] - positions[i0 + 2];

    const cx = e1y * e2z - e1z * e2y;
    const cy = e1z * e2x - e1x * e2z;
    const cz = e1x * e2y - e1y * e2x;

    const nx = normals[i0];
    const ny = normals[i0 + 1];
    const nz = normals[i0 + 2];

    const dot = cx * nx + cy * ny + cz * nz;
    if (!(dot > 0)) {
      return {
        ok: false,
        triIndex: i / 3,
        dot,
        normal: [nx, ny, nz],
        cross: [cx, cy, cz],
      };
    }
  }
  return { ok: true };
}

function buildSixOrientationCase() {
  const cells = new Uint32Array([makePackedVoxel(1, 0xc8743a)]);
  const grid = {
    dimX: 1,
    dimY: 1,
    dimZ: 1,
    voxelSizeMeters: 0.25,
    materialKeys: ['stone'],
    cells,
  };
  const pg = captureParts({ parts: [{ id: 'unit_cube', parent: null }] }, [{ partName: 'unit_cube', grid }]);
  const batch = pageFaces(pg, { gutterPx: 1 });
  const recon = reconstructFaceVectors(batch);
  return { pg, batch, recon };
}

function buildCheckerboard16x16Case() {
  const dim = 16;
  const cells = new Uint32Array(dim * 1 * dim);
  const lightRgb = 0xe8c468;
  const darkRgb = 0x2a4d69;
  for (let z = 0; z < dim; z += 1) {
    for (let x = 0; x < dim; x += 1) {
      const isLight = ((x + z) & 1) === 0;
      setCell(cells, dim, dim, x, 0, z, makePackedVoxel(isLight ? 1 : 2, isLight ? lightRgb : darkRgb));
    }
  }
  const grid = {
    dimX: dim,
    dimY: 1,
    dimZ: dim,
    voxelSizeMeters: 0.0625,
    materialKeys: ['stone', 'timber'],
    cells,
  };
  const pg = captureParts({ parts: [{ id: 'checker_slab', parent: null }] }, [{ partName: 'checker_slab', grid }]);
  const batch = pageFaces(pg, { gutterPx: 1 });
  const recon = reconstructFaceVectors(batch);
  return { pg, batch, recon, lightRgb, darkRgb };
}

function buildCornerAo4Case() {
  // 3x3x3 grid with a floor at y=0 and two walls forming an inner corner at (x=1, y=0, z=1) +Y face
  const dim = 3;
  const cells = new Uint32Array(dim * dim * dim);
  const stone = makePackedVoxel(1, 0x9098a0);
  // Base slab y=0
  for (let z = 0; z < dim; z += 1) {
    for (let x = 0; x < dim; x += 1) {
      setCell(cells, dim, dim, x, 0, z, stone);
    }
  }
  // Wall blocks on y=1 at (0,1,0) and (0,1,1) -> occludes (-u, -v) and (-u, 0) corners of (1,0,1) +Y face
  setCell(cells, dim, dim, 0, 1, 0, stone);
  setCell(cells, dim, dim, 0, 1, 1, stone);
  setCell(cells, dim, dim, 1, 1, 0, stone);

  const grid = {
    dimX: dim,
    dimY: dim,
    dimZ: dim,
    voxelSizeMeters: 0.125,
    materialKeys: ['stone'],
    cells,
  };
  const pg = captureParts({ parts: [{ id: 'ao_corner', parent: null }] }, [{ partName: 'ao_corner', grid }]);
  const batch = pageFaces(pg, { gutterPx: 1 });
  const recon = reconstructFaceVectors(batch);
  return { pg, batch, recon };
}

function buildNarrowGlassCase() {
  // 3x2x3 grid: opaque stone frame at x=0 and narrow 1-voxel glass pane at x=1
  const dimX = 3;
  const dimY = 2;
  const dimZ = 2;
  const cells = new Uint32Array(dimX * dimY * dimZ);
  const stone = makePackedVoxel(1, 0x7a7672);
  const glass = makePackedVoxel(2, 0x88ccee);
  for (let y = 0; y < dimY; y += 1) {
    for (let z = 0; z < dimZ; z += 1) {
      setCell(cells, dimX, dimZ, 0, y, z, stone);
      setCell(cells, dimX, dimZ, 1, y, z, glass);
    }
  }
  const grid = {
    dimX,
    dimY,
    dimZ,
    voxelSizeMeters: 0.1,
    materialKeys: ['stone', 'glass'],
    cells,
  };
  const pg = captureParts({ parts: [{ id: 'glass_window', parent: null }] }, [{ partName: 'glass_window', grid }]);
  const batch = pageFaces(pg, { gutterPx: 1 });
  const recon = reconstructFaceVectors(batch);
  return { pg, batch, recon };
}

function buildBoneChainCase() {
  const rootGrid = {
    dimX: 2,
    dimY: 2,
    dimZ: 2,
    voxelSizeMeters: 0.0625,
    materialKeys: ['stone'],
    cells: new Uint32Array(8).fill(makePackedVoxel(1, 0x887766)),
  };
  const armLGrid = {
    dimX: 2,
    dimY: 1,
    dimZ: 1,
    voxelSizeMeters: 0.03125,
    materialKeys: ['brass'],
    cells: new Uint32Array(2).fill(makePackedVoxel(1, 0xd4a448)),
  };
  const armRGrid = {
    dimX: 2,
    dimY: 1,
    dimZ: 1,
    voxelSizeMeters: 0.03125,
    materialKeys: ['brass'],
    cells: new Uint32Array(2).fill(makePackedVoxel(1, 0xd4a448)),
  };

  const handle = {
    parts: [
      {
        id: 'torso',
        parent: null,
        localTRS: { translation: [0, 0.5, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] },
        pivot: [0, 0, 0],
        origin: [0.5, 0, 0.5],
        collisionRole: 'solid',
        sockets: [{ id: 'socket_chest', position: [0, 0.1, 0.06] }],
      },
      {
        id: 'arm_l',
        parent: 'torso',
        localTRS: { translation: [-0.2, 0.1, 0], rotation: [0, 0, 0, 1], scale: [1.5, 1, 1] },
        pivot: [0, 0, 0],
        origin: [0, 0.25, 0],
        skinRef: 'skin_rig_0',
        collisionRole: 'dynamic',
      },
      {
        id: 'arm_r',
        parent: 'torso',
        localTRS: { translation: [0.2, 0.1, 0], rotation: [0, 0, 0, 1], scale: [-1, 1, 1] },
        pivot: [0, 0, 0],
        origin: [0, 0.25, 0],
        skinRef: 'skin_rig_0',
        collisionRole: 'dynamic',
      },
    ],
  };

  const pg = captureParts(handle, [
    { partName: 'torso', grid: rootGrid },
    { partName: 'arm_l', grid: armLGrid },
    { partName: 'arm_r', grid: armRGrid },
  ]);
  const batch = pageFaces(pg, { gutterPx: 1, bakePartTransform: true });
  const recon = reconstructFaceVectors(batch);
  return { pg, batch, recon };
}

function buildMultiPageCase() {
  // Strip of 40x1x12 voxels with maxPageSize=32, gutterPx=1 -> maxContentDim=30
  // Forces integer-voxel splitting of 40->(30+10) AND spills across >= 2 pages!
  const dimX = 40;
  const dimY = 1;
  const dimZ = 12;
  const cells = new Uint32Array(dimX * dimY * dimZ);
  for (let z = 0; z < dimZ; z += 1) {
    for (let x = 0; x < dimX; x += 1) {
      const rgb = (((x * 6) & 0xff) << 16) | (((z * 20) & 0xff) << 8) | 0x55;
      setCell(cells, dimX, dimZ, x, 0, z, makePackedVoxel(1, rgb));
    }
  }
  const grid = {
    dimX,
    dimY,
    dimZ,
    voxelSizeMeters: 0.0625,
    materialKeys: ['stone'],
    cells,
  };
  const pg = captureParts({ parts: [{ id: 'long_panel', parent: null }] }, [{ partName: 'long_panel', grid }]);
  const batch = pageFaces(pg, { maxPageSize: 32, minPageSize: 16, gutterPx: 1 });
  const recon = reconstructFaceVectors(batch);
  return { pg, batch, recon };
}

function buildU16MaterialCase() {
  const matIds = [1, 255, 256, 65535];
  const palette = [
    { r: 0x11, g: 0x22, b: 0x33, flags: 0, semanticMaterialId: 1 },
    { r: 0x44, g: 0x55, b: 0x66, flags: 0, semanticMaterialId: 255 },
    { r: 0x77, g: 0x88, b: 0x99, flags: 0, semanticMaterialId: 256 },
    { r: 0xaa, g: 0xbb, b: 0xcc, flags: 0, semanticMaterialId: 65535 },
  ];
  const cells = new Uint32Array([1, 2, 3, 4]);
  const cvoxBytes = encodeCvox({
    dimX: 4,
    dimY: 1,
    dimZ: 1,
    voxelSizeMeters: 0.125,
    palette,
    cells,
  });
  const decoded = decodeCvox(cvoxBytes);
  const pg = captureParts({ parts: [{ id: 'u16_strip', parent: null }] }, [
    {
      partName: 'u16_strip',
      grid: {
        dimX: decoded.dimX,
        dimY: decoded.dimY,
        dimZ: decoded.dimZ,
        voxelSizeMeters: decoded.voxelSizeMeters,
        palette: decoded.palette,
        cells: decoded.cells,
      },
    },
  ]);
  const batch = pageFaces(pg, { gutterPx: 1 });
  const recon = reconstructFaceVectors(batch);
  return { matIds, palette, cvoxBytes, decoded, pg, batch, recon };
}

function recordFixturePayload() {
  const six = buildSixOrientationCase();
  const checker = buildCheckerboard16x16Case();
  const ao4 = buildCornerAo4Case();
  const glass = buildNarrowGlassCase();
  const bone = buildBoneChainCase();
  const multi = buildMultiPageCase();
  const u16 = buildU16MaterialCase();

  const checkerTopFaces = checker.recon.faces.filter((f) => f.face === 'py');
  const checkerTopHash = computeSha256Hex(canonicalJsonStringify(checkerTopFaces));

  const aoTargetFace = ao4.recon.faces.find(
    (f) => f.face === 'py' && f.cell[0] === 1 && f.cell[1] === 0 && f.cell[2] === 1
  );

  const u16TopFaces = u16.recon.faces.filter((f) => f.face === 'py');
  const multiFacesHash = computeSha256Hex(canonicalJsonStringify(multi.recon.faces));

  const cases = [
    {
      caseId: 'six_orientations_single_voxel',
      input: {
        part: 'unit_cube',
        dims: [1, 1, 1],
        unitM: 0.25,
        voxelRgbHex: 'c8743a',
        materialKey: 'stone',
      },
      expected: {
        pageCount: six.batch.pages.length,
        surfaceCount: six.batch.surfaces.length,
        quadCount: six.batch.stats.quadCount,
        vertexCount: six.batch.stats.vertexCount,
        triangleCount: six.batch.stats.triangleCount,
        gutterMismatchCount: six.recon.gutterMismatchCount,
        faces: six.recon.faces,
      },
      observation: 'Single voxel exposes 6 faces with outward CCW winding, 1px gutter, and zero UV inset',
    },
    {
      caseId: 'checkerboard_16x16_plane',
      input: {
        part: 'checker_slab',
        dims: [16, 1, 16],
        unitM: 0.0625,
        lightRgbHex: 'e8c468',
        darkRgbHex: '2a4d69',
        materialKeys: ['stone', 'timber'],
      },
      expected: {
        totalQuads: checker.batch.stats.quadCount,
        totalVertices: checker.batch.stats.vertexCount,
        totalTriangles: checker.batch.stats.triangleCount,
        topFaceVertices: 4,
        topFaceIndices: 6,
        topFaceTexels: 256,
        topFaceVectorsSha256: checkerTopHash,
        sampleTopFaces: [
          checkerTopFaces[0],
          checkerTopFaces[1],
          checkerTopFaces[16],
          checkerTopFaces[255],
        ],
      },
      observation: '16x16 checkerboard top plane compresses to strictly 4 vertices, 6 indices, 256 lossless texels',
    },
    {
      caseId: 'corner_ao4_l_bracket',
      input: {
        part: 'ao_corner',
        dims: [3, 3, 3],
        unitM: 0.125,
        targetCell: [1, 0, 1],
        targetFace: 'py',
      },
      expected: {
        targetFace: aoTargetFace,
        distinctCornerValues: new Set(aoTargetFace.ao4).size,
      },
      observation: '4-corner AO stored losslessly in ao4 channel without collapsing corners to a single average',
    },
    {
      caseId: 'narrow_glass_translucent_bucket',
      input: {
        part: 'glass_window',
        dims: [3, 2, 2],
        unitM: 0.1,
        materialKeys: ['stone', 'glass'],
      },
      expected: {
        buckets: [...new Set(glass.batch.pages.map((p) => p.bucket))],
        opaqueFaceCount: glass.recon.faces.filter((f) => f.bucket === 'opaque').length,
        translucentFaceCount: glass.recon.faces.filter((f) => f.bucket === 'translucent').length,
        faces: glass.recon.faces,
      },
      observation: 'Narrow glass isolated in translucent bucket; albedo.a stores AO only, coverage stores opacity',
    },
    {
      caseId: 'bone_chain_part_capture',
      input: {
        parts: ['torso', 'arm_l', 'arm_r'],
        unitsM: [0.0625, 0.03125],
      },
      expected: {
        partCount: bone.pg.parts.length,
        sourceHash: bone.pg.sourceHash,
        diagnostics: bone.pg.diagnostics,
        armLFlags: bone.pg.parts.find((p) => p.id === 'arm_l').bakedFlags,
        armRFlags: bone.pg.parts.find((p) => p.id === 'arm_r').bakedFlags,
        totalFaces: bone.recon.faces.length,
        facesSha256: computeSha256Hex(canonicalJsonStringify(bone.recon.faces)),
      },
      observation: 'Multi-part bone chain tracks non-uniform scale, negativeDet reflection, mixed units, and fractional origin',
    },
    {
      caseId: 'multi_page_packing_and_oversized_split',
      input: {
        part: 'long_panel',
        dims: [40, 1, 12],
        maxPageSize: 32,
        gutterPx: 1,
      },
      expected: {
        pageCount: multi.batch.pages.length,
        pageDimensions: multi.batch.pages.map((p) => [p.width, p.height]),
        surfaceCount: multi.batch.surfaces.length,
        pageSwitches: multi.batch.stats.pageSwitches,
        rawExposedFaceCount: multi.batch.stats.rawExposedFaceCount,
        reconstructedFaceCount: multi.recon.faces.length,
        gutterMismatchCount: multi.recon.gutterMismatchCount,
        facesSha256: multiFacesHash,
      },
      observation: '40x12 panel splits on integer voxel boundaries and packs deterministically across 2+ pages',
    },
    {
      caseId: 'u16_material_ids_and_cvox_v1_bytes',
      input: {
        dims: [4, 1, 1],
        unitM: 0.125,
        semanticIds: u16.matIds,
      },
      expected: {
        cvoxByteLength: u16.cvoxBytes.byteLength,
        cvoxHex: Buffer.from(u16.cvoxBytes).toString('hex'),
        cvoxCrc32: u16.decoded.crc32,
        topFaces: u16TopFaces,
      },
      observation: 'Exact .cvox v1 known bytes and u16 semantic material IDs 1/255/256/65535 via RG8 mat_id',
    },
  ];

  return {
    baselineSha: BASELINE_SHA,
    module: '202a_part_capture_cvox_paged_atlas',
    source: 'scripts/export/lib/atlas-greedy-mesher.mjs',
    version: 1,
    status: 'verified',
    cases,
  };
}

if (process.env.RECORD_202A_FIXTURE === '1') {
  const payload = recordFixturePayload();
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
}

test('202A: 6 face orientations have outward CCW winding, 1px gutter replication, and zero 0.001 UV inset', () => {
  const { batch, recon } = buildSixOrientationCase();
  assert.equal(batch.pages.length, 1);
  assert.equal(batch.surfaces.length, 1);
  assert.equal(batch.stats.quadCount, 6);
  assert.equal(batch.stats.vertexCount, 24);
  assert.equal(batch.stats.triangleCount, 12);
  assert.equal(recon.faces.length, 6);
  assert.equal(recon.gutterMismatchCount, 0);
  assert.ok(recon.gutterCheckedPixels > 0);

  const dirs = recon.faces.map((f) => f.face).sort();
  assert.deepEqual(dirs, ['nx', 'ny', 'nz', 'px', 'py', 'pz']);

  // Verify outward CCW winding on all 6 faces
  const surf = batch.surfaces[0];
  const wind = verifySurfaceOutwardWinding(surf);
  assert.equal(wind.ok, true, `Winding failed: ${JSON.stringify(wind)}`);

  // Verify exact content-boundary UVs (no 0.001 inset) and rect metadata
  const page = batch.pages[0];
  for (let vi = 0; vi < surf.vertexCount; vi += 4) {
    const rx = surf.rects[vi * 4];
    const ry = surf.rects[vi * 4 + 1];
    const rw = surf.rects[vi * 4 + 2];
    const rh = surf.rects[vi * 4 + 3];
    assert.equal(rw, 1);
    assert.equal(rh, 1);
    assert.equal(surf.uvs[vi * 2], rx / page.width);
    assert.equal(surf.uvs[vi * 2 + 1], ry / page.height);
    assert.equal(surf.uvs[(vi + 2) * 2], (rx + rw) / page.width);
    assert.equal(surf.uvs[(vi + 2) * 2 + 1], (ry + rh) / page.height);
  }
});

test('202A: 16x16 checkerboard plane compresses to 4 vertices, 6 indices, 256 exact color/mat texels', () => {
  const { batch, recon, lightRgb, darkRgb } = buildCheckerboard16x16Case();
  assert.equal(batch.stats.quadCount, 6);
  assert.equal(batch.stats.vertexCount, 24);
  assert.equal(batch.stats.triangleCount, 12);
  assert.equal(recon.gutterMismatchCount, 0);

  // Verify strictly 4 vertices & 6 indices on +Y top face
  const surf = batch.surfaces[0];
  let topVerts = 0;
  for (let i = 0; i < surf.normals.length; i += 3) {
    if (surf.normals[i] === 0 && surf.normals[i + 1] === 1 && surf.normals[i + 2] === 0) {
      topVerts += 1;
    }
  }
  assert.equal(topVerts, 4);

  const topFaces = recon.faces.filter((f) => f.face === 'py');
  assert.equal(topFaces.length, 256);
  for (const f of topFaces) {
    const isLight = ((f.cell[0] + f.cell[2]) & 1) === 0;
    const expectedRgb = isLight ? lightRgb : darkRgb;
    const gotRgb = (f.rgba[0] << 16) | (f.rgba[1] << 8) | f.rgba[2];
    assert.equal(gotRgb, expectedRgb);
    assert.deepEqual(f.ao4, [255, 255, 255, 255]);
  }

  // Verify compatibility alias buildAtlasGreedyMesh still works
  const compat = buildAtlasGreedyMesh({
    dimX: 2,
    dimY: 1,
    dimZ: 2,
    voxelSizeMeters: 0.1,
    materialKeys: ['stone'],
    cells: new Uint32Array(4).fill(makePackedVoxel(1, 0xaabbcc)),
  });
  assert.equal(compat.stats.quadCount, 6);
});

test('202A: 4-corner AO preserves independent corner values in ao4 channel', () => {
  const { batch, recon } = buildCornerAo4Case();
  assert.equal(recon.gutterMismatchCount, 0);
  const target = recon.faces.find(
    (f) => f.face === 'py' && f.cell[0] === 1 && f.cell[1] === 0 && f.cell[2] === 1
  );
  assert.ok(target, 'Target inner corner face must exist');
  // Corner (0,0) has both side neighbors (-u,0) and (0,-v) occluded -> darkest (0.44 * 255 = 112)
  // Corner (1,1) is completely open -> brightest (255)
  assert.equal(target.ao4[0], 112);
  assert.equal(target.ao4[2], 255);
  assert.ok(new Set(target.ao4).size >= 3, `Expected distinct 4-corner AO values, got ${target.ao4}`);
  // albedo.a is the summary AO byte, while ao4 holds exact per-corner bytes
  const expectedAvg = Math.round((target.ao4[0] + target.ao4[1] + target.ao4[2] + target.ao4[3]) / 4);
  assert.equal(target.rgba[3], expectedAvg);
  assert.ok(batch.pages[0].ao4Png.byteLength > 0);
});

test('202A: narrow glass isolates into translucent bucket with AO in albedo.a and opacity in coverage', () => {
  const { batch, recon } = buildNarrowGlassCase();
  const buckets = new Set(batch.pages.map((p) => p.bucket));
  assert.equal(buckets.has('opaque'), true);
  assert.equal(buckets.has('translucent'), true);

  const glassFaces = recon.faces.filter((f) => f.bucket === 'translucent');
  const opaqueFaces = recon.faces.filter((f) => f.bucket === 'opaque');
  assert.ok(glassFaces.length > 0);
  assert.ok(opaqueFaces.length > 0);

  for (const gf of glassFaces) {
    // Glass albedo.a is AO (never opacity!), while coverage < 255 holds glass opacity
    assert.ok(gf.coverage > 0 && gf.coverage < 255, `Expected translucent coverage in (0,255), got ${gf.coverage}`);
    const avgAo = Math.round((gf.ao4[0] + gf.ao4[1] + gf.ao4[2] + gf.ao4[3]) / 4);
    assert.equal(gf.rgba[3], avgAo, 'albedo.a must strictly hold AO, not glass opacity');
  }
  for (const oface of opaqueFaces) {
    assert.equal(oface.coverage, 255);
  }
});

test('202A: captureParts detects non-uniform scale, negativeDet reflection, mixed units, fractional origin, and flips winding when baked', () => {
  const { pg, batch, recon } = buildBoneChainCase();
  assert.equal(pg.version, 2);
  assert.equal(pg.parts.length, 3);
  assert.equal(pg.diagnostics.hasNonUniformScale, true);
  assert.equal(pg.diagnostics.hasNegativeDet, true);
  assert.equal(pg.diagnostics.hasMixedUnits, true);
  assert.deepEqual(pg.diagnostics.uniqueUnitsM, [0.03125, 0.0625]);

  const torso = pg.parts.find((p) => p.id === 'torso');
  const armL = pg.parts.find((p) => p.id === 'arm_l');
  const armR = pg.parts.find((p) => p.id === 'arm_r');

  assert.deepEqual(torso.origin, [0.5, 0, 0.5]);
  assert.equal(torso.bakedFlags.fractionalOrigin, true);
  assert.equal(armL.nonUniformScale, true);
  assert.equal(armL.negativeDet, false);
  assert.equal(armR.negativeDet, true);
  assert.equal(armR.mirrored, true);
  assert.equal(armR.windingFlipped, true);
  assert.equal(armR.unitM, 0.03125);
  assert.equal(torso.unitM, 0.0625);

  const worldR = computePartWorldTransform(pg, 'arm_r');
  assert.equal(worldR.negativeDet, true);
  assert.ok(worldR.det < 0);

  // Every surface (including mirrored arm_r!) must have outward CCW winding
  for (const surf of batch.surfaces) {
    const wind = verifySurfaceOutwardWinding(surf);
    assert.equal(wind.ok, true, `Part ${surf.part} winding invalid: ${JSON.stringify(wind)}`);
  }
  assert.equal(recon.gutterMismatchCount, 0);
});

test('202A: multi-page packing splits oversized rects on integer boundaries and preserves page 2+', () => {
  const { batch, recon } = buildMultiPageCase();
  assert.ok(batch.pages.length >= 2, `Expected >= 2 pages, got ${batch.pages.length}`);
  assert.ok(batch.stats.pageSwitches >= 1);
  assert.equal(recon.faces.length, batch.stats.rawExposedFaceCount);
  assert.equal(recon.gutterMismatchCount, 0);

  // Ensure every page has valid PNGs and rects within page bounds
  const allPngs = [];
  for (const p of batch.pages) {
    assert.ok(p.width <= 32 && p.height <= 32);
    allPngs.push(p.albedoAoPng, p.matIdPng, p.ao4Png, p.coverageEmissivePng);
    for (const r of p.rects) {
      const [rx, ry, rw, rh] = r.rect;
      assert.ok(rx >= 1 && ry >= 1);
      assert.ok(rx + rw + 1 <= p.width);
      assert.ok(ry + rh + 1 <= p.height);
    }
  }
  const preflight = preflightPngBatch(allPngs);
  assert.equal(preflight.fileCount, batch.pages.length * 4);
});

test('202A: u16 semantic material IDs 1, 255, 256, 65535 round-trip losslessly through RG8 mat_id and .cvox v1', () => {
  for (const id of [0, 1, 255, 256, 65535]) {
    const [r, g, b, a] = encodeMaterialU16Rgba(id, 180, 40);
    const dec = decodeMaterialU16Rgba(r, g, b, a);
    assert.equal(dec.semanticId, id);
    assert.equal(dec.roughnessByte, 180);
    assert.equal(dec.metallicByte, 40);
  }

  const { matIds, cvoxBytes, decoded, batch, recon } = buildU16MaterialCase();
  assert.equal(decoded.paletteCount, 4);
  assert.deepEqual(
    decoded.palette.map((e) => e.semanticMaterialId),
    matIds
  );

  // Verify exact 40-byte header + 4*6 palette + 4*8 RLE runs
  assert.equal(
    cvoxBytes.byteLength,
    CVOX_HEADER_BYTES + 4 * CVOX_PALETTE_ENTRY_BYTES + 4 * CVOX_RLE_RUN_BYTES
  );
  const view = new DataView(cvoxBytes.buffer, cvoxBytes.byteOffset, cvoxBytes.byteLength);
  assert.equal(view.getUint32(36, true), computeCrc32(cvoxBytes.subarray(CVOX_HEADER_BYTES)));

  const topFaces = recon.faces.filter((f) => f.face === 'py');
  assert.equal(topFaces.length, 4);
  assert.deepEqual(
    topFaces.map((f) => f.mat),
    matIds
  );
  assert.equal(batch.pages.length, 1);
});

test('202A: .cvox v1 rejects bad CRC, truncation, zero-run, overflow, abnormal scale, and over-budget allocation; v2 sidecar verifies package SHA-256', () => {
  const valid = encodeCvox({
    dimX: 2,
    dimY: 2,
    dimZ: 2,
    voxelSizeMeters: 0.125,
    palette: [{ r: 10, g: 20, b: 30, flags: 0, semanticMaterialId: 256 }],
    cells: new Uint32Array([1, 0, 1, 0, 0, 1, 0, 1]),
  });

  // 1) Bad CRC32
  const badCrc = new Uint8Array(valid);
  badCrc[badCrc.length - 1] ^= 0x01;
  assert.throws(() => decodeCvox(badCrc), /CRC32 mismatch/);

  // 2) Truncated buffer
  assert.throws(() => decodeCvox(valid.subarray(0, valid.length - 4)), /byte length/);
  assert.throws(() => decodeCvox(valid.subarray(0, 12)), /length 12 < 40/);

  // 3) Zero-length RLE run (recompute valid CRC so zero-run guard itself triggers)
  const zeroRun = new Uint8Array(valid);
  const zrView = new DataView(zeroRun.buffer);
  const rleOff = CVOX_HEADER_BYTES + CVOX_PALETTE_ENTRY_BYTES;
  zrView.setUint32(rleOff, 0, true);
  zrView.setUint32(36, computeCrc32(zeroRun.subarray(CVOX_HEADER_BYTES)), true);
  assert.throws(() => decodeCvox(zeroRun), /Zero-length RLE run/);

  // 4) RLE overflow (recompute valid CRC)
  const overflowRun = new Uint8Array(valid);
  const ovView = new DataView(overflowRun.buffer);
  ovView.setUint32(rleOff, 999, true);
  ovView.setUint32(36, computeCrc32(overflowRun.subarray(CVOX_HEADER_BYTES)), true);
  assert.throws(() => decodeCvox(overflowRun), /RLE overflow/);

  // 5) Over-budget dimension product (rejected before allocating cells!)
  const hugeDim = new Uint8Array(valid);
  const hdView = new DataView(hugeDim.buffer);
  hdView.setUint32(8, 2000, true);
  hdView.setUint32(12, 2000, true);
  hdView.setUint32(16, 2000, true);
  assert.throws(() => decodeCvox(hugeDim), /exceeds budget|overflow/i);

  // 6) Abnormal voxelSizeMeters (0, NaN, huge)
  const badScale = new Uint8Array(valid);
  new DataView(badScale.buffer).setFloat32(20, 0, true);
  assert.throws(() => decodeCvox(badScale), /Invalid voxelSizeMeters/);

  const nanScale = new Uint8Array(valid);
  new DataView(nanScale.buffer).setFloat32(20, Number.NaN, true);
  assert.throws(() => decodeCvox(nanScale), /Invalid voxelSizeMeters/);

  // 7) PNG decompression budget guard
  const png4x4 = encodePngRgba(4, 4, new Uint8Array(4 * 4 * 4));
  assert.equal(decodePngHeader(png4x4).valid, true);
  assert.throws(() => decodePngRgba(png4x4, { maxDecompressedBytes: 16 }), /exceeds limit/);
  assert.throws(() => preflightPngBatch([png4x4, png4x4], { maxBatchFiles: 1 }), /exceeds limit/);

  // 8) .cvox v2 sidecar round-trip and whole-package SHA-256 tamper rejection
  const { pg } = buildBoneChainCase();
  const encodedV2 = encodeCvoxV2Sidecar(pg);
  assert.equal(encodedV2.sidecar.version, 2);
  assert.equal(encodedV2.packageSha256.length, 64);

  const decodedV2 = decodeCvoxV2Sidecar(encodedV2.sidecarJson, encodedV2.binaries);
  assert.equal(decodedV2.packageSha256, encodedV2.packageSha256);
  assert.equal(decodedV2.decodedGrids.size, 3);

  // Tamper sidecar JSON
  const tamperedSidecar = { ...encodedV2.sidecar, sourceHash: '0'.repeat(64) };
  assert.throws(
    () => decodeCvoxV2Sidecar(tamperedSidecar, encodedV2.binaries),
    /Package SHA-256 mismatch/
  );

  // Tamper v1 header inside binaries
  const tamperedBins = new Map(encodedV2.binaries);
  const firstRef = [...tamperedBins.keys()][0];
  const mutated = new Uint8Array(tamperedBins.get(firstRef));
  mutated[20] ^= 0x01;
  tamperedBins.set(firstRef, mutated);
  assert.throws(
    () => decodeCvoxV2Sidecar(encodedV2.sidecarJson, tamperedBins),
    /Package SHA-256 mismatch/
  );
});

test('202A: double-record deterministic SHA-256 matches rust/seed_core/fixtures/native/202a.json and detects expected mutation', () => {
  const run1 = recordFixturePayload();
  const run2 = recordFixturePayload();
  const hash1 = computeSha256Hex(canonicalJsonStringify(run1));
  const hash2 = computeSha256Hex(canonicalJsonStringify(run2));
  assert.equal(hash1, hash2, 'Double-recording must yield identical SHA-256');

  assert.equal(fs.existsSync(FIXTURE_PATH), true, `Missing fixture file: ${FIXTURE_PATH}`);
  const onDisk = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  const diskHash = computeSha256Hex(canonicalJsonStringify(onDisk));
  assert.equal(diskHash, hash1, 'On-disk 202a.json must match freshly recorded deterministic SHA-256');

  // Negative assertion check: mutating one expected value MUST fail comparison
  const mutated = structuredClone(onDisk);
  mutated.cases[1].expected.topFaceVertices = 5;
  const mutatedHash = computeSha256Hex(canonicalJsonStringify(mutated));
  assert.notEqual(mutatedHash, hash1);
  assert.throws(() => assert.deepEqual(mutated, run1));
});
