import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  Box3,
  Color,
  Euler,
  MathUtils,
  Matrix4,
  Quaternion,
  Vector3,
} from '../scripts/export/lib/math-shim.mjs';
import { registerThreeShim, scanThreeImports } from '../scripts/export/lib/three-shim-loader.mjs';
import {
  classifyFluidPlaceholder,
  loadSemanticMaterialTable,
  resolveSemanticMaterial,
} from '../scripts/export/lib/semantic-materials.mjs';
import {
  CVOX_HEADER_BYTES,
  computeCrc32,
  decodeCvox,
  encodeCvox,
} from '../scripts/export/lib/voxel-pack-format.mjs';
import {
  GLTF_FILTER_NEAREST,
  GLTF_WRAP_CLAMP_TO_EDGE,
  validateGlbHeader,
  writeGlb,
} from '../scripts/export/lib/glb-writer.mjs';
import { decodePngHeader, decodePngRgba, encodePngRgba } from '../scripts/export/lib/png-encoder.mjs';
import { meshVoxelGridAtlas } from '../scripts/export/lib/atlas-greedy-mesher.mjs';
import { auditContainerWatertightness } from '../scripts/export/export-assets.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('math-shim provides accurate Vector3, Euler, Quaternion, Matrix4, Box3, Color, MathUtils', () => {
  const a = new Vector3(1, 0, 0);
  const q = new Quaternion().setFromEuler(new Euler(0, Math.PI / 2, 0, 'XYZ'));
  a.applyQuaternion(q);
  assert.ok(Math.abs(a.x) < 1e-6);
  assert.ok(Math.abs(a.y) < 1e-6);
  assert.ok(Math.abs(a.z + 1) < 1e-6);

  const m = new Matrix4().compose(new Vector3(2, 3, 4), q, new Vector3(1, 2, 3));
  const pos = new Vector3();
  const quat = new Quaternion();
  const scl = new Vector3();
  m.decompose(pos, quat, scl);
  assert.ok(Math.abs(pos.x - 2) < 1e-5 && Math.abs(pos.y - 3) < 1e-5 && Math.abs(pos.z - 4) < 1e-5);
  assert.ok(Math.abs(scl.x - 1) < 1e-5 && Math.abs(scl.y - 2) < 1e-5 && Math.abs(scl.z - 3) < 1e-5);

  const box = new Box3().setFromPoints([new Vector3(-1, 0, 2), new Vector3(3, 4, 6)]);
  const size = box.getSize(new Vector3());
  assert.deepEqual([size.x, size.y, size.z], [4, 4, 4]);

  const col = new Color(0x336699);
  assert.equal(col.getHex(), 0x336699);
  assert.equal(MathUtils.clamp(12, 0, 10), 10);
});

test('three-shim-loader intercepts three import and matches pack_three_allowlist counts', async () => {
  registerThreeShim();
  const threeMod = await import('three');
  const v = new threeMod.Vector3(3, 4, 0);
  assert.equal(v.length(), 5);

  const allowlist = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'docs', 'architecture_research', 'pack_three_allowlist.json'), 'utf8'),
  );
  const scan = scanThreeImports(REPO_ROOT);
  assert.equal(scan.mathImportCount, allowlist.mathOnlyCount);
  assert.equal(scan.namespaceImportCount, allowlist.namespaceCount);
  assert.equal(scan.otherImportCount, 0);
});

test('semantic-materials resolves canonical materials, fluid placeholders, and explicit unknown_solid diagnostics', () => {
  const table = loadSemanticMaterialTable();
  assert.equal(table.schemaVersion, 1);
  assert.equal(table.unknownSolid.id, 1);
  assert.equal(table.unknownSolid.key, 'unknown_solid');

  const forged = resolveSemanticMaterial('forged_metal');
  assert.equal(forged.key, 'forged_metal');
  assert.equal(forged.unknown, false);

  const waterCls = classifyFluidPlaceholder('water_surface');
  assert.equal(waterCls.isFluidPlaceholder, true);
  assert.equal(waterCls.fluidKind, 'water');

  const oilCls = classifyFluidPlaceholder('quenching_oil');
  assert.equal(oilCls.isFluidPlaceholder, true);
  assert.equal(oilCls.fluidKind, 'oil');

  const magmaCls = classifyFluidPlaceholder('magma');
  assert.equal(magmaCls.isFluidPlaceholder, true);
  assert.equal(magmaCls.fluidKind, 'magma');

  const mystery = resolveSemanticMaterial('unrecognized_alien_alloy_xyz', 0x123456);
  assert.equal(mystery.id, 1);
  assert.equal(mystery.key, 'unknown_solid');
  assert.equal(mystery.unknown, true);
  assert.notEqual(mystery.key, 'stone');
});

test('voxel-pack-format (.cvox v1) round-trips losslessly, supports >256 dims, and verifies CRC32', () => {
  const dimX = 300;
  const dimY = 3;
  const dimZ = 2;
  const cells = new Uint32Array(dimX * dimY * dimZ);
  cells[0] = 1;
  cells[299] = 2;
  cells[dimX * dimZ + 150] = 1;
  const palette = [
    { r: 120, g: 130, b: 140, flags: 0, semanticMaterialId: 2 },
    { r: 210, g: 160, b: 60, flags: 1, semanticMaterialId: 10 },
  ];

  const encoded = encodeCvox({
    dimX,
    dimY,
    dimZ,
    voxelSizeMeters: 0.0625,
    palette,
    cells,
  });

  assert.equal(String.fromCharCode(encoded[0], encoded[1], encoded[2], encoded[3]), 'CVOX');
  const view = new DataView(encoded.buffer, encoded.byteOffset, encoded.byteLength);
  assert.equal(view.getUint16(4, true), 1);
  assert.equal(view.getUint16(6, true), 1);
  assert.equal(view.getUint32(8, true), 300);
  assert.equal(view.getUint32(24, true), 2);
  assert.equal(view.getUint32(28, true), 2);
  assert.equal(view.getUint32(36, true), computeCrc32(encoded.subarray(CVOX_HEADER_BYTES)));

  const decoded = decodeCvox(encoded);
  assert.equal(decoded.dimX, dimX);
  assert.equal(decoded.dimY, dimY);
  assert.equal(decoded.dimZ, dimZ);
  assert.equal(decoded.paletteCount, 2);
  assert.equal(decoded.semanticCount, 2);
  assert.deepEqual(decoded.palette, palette);
  assert.deepEqual(decoded.cells, cells);

  const corrupted = new Uint8Array(encoded);
  corrupted[corrupted.length - 1] ^= 0xff;
  assert.throws(() => decodeCvox(corrupted), /CRC32 mismatch/);
});

test('png-encoder encodes valid RGBA8 PNG with CRC32 and lossless pixel round-trip', () => {
  const rgba = new Uint8Array([
    255, 0, 0, 255, 0, 255, 0, 200,
    0, 0, 255, 128, 255, 255, 0, 64,
  ]);
  const png = encodePngRgba(2, 2, rgba);
  const hdr = decodePngHeader(png);
  assert.equal(hdr.valid, true, hdr.errors.join('; '));
  assert.equal(hdr.width, 2);
  assert.equal(hdr.height, 2);
  assert.equal(hdr.bitDepth, 8);
  assert.equal(hdr.colorType, 6);
  assert.deepEqual(hdr.chunkTypes, ['IHDR', 'IDAT', 'IEND']);

  const decoded = decodePngRgba(png);
  assert.deepEqual(decoded.rgba, rgba);
});

test('atlas-greedy-mesher compresses 16x16 checkerboard plane to strictly 4 vertices and restores exact PNG pixels', () => {
  const dim = 16;
  const cells = new Uint32Array(dim * 1 * dim);
  const lightRgb = 0xe8c468;
  const darkRgb = 0x2a4d69;
  for (let z = 0; z < dim; z += 1) {
    for (let x = 0; x < dim; x += 1) {
      const isLight = ((x + z) & 1) === 0;
      const matId = isLight ? 1 : 2;
      const rgb = isLight ? lightRgb : darkRgb;
      cells[z * dim + x] = ((matId << 24) | rgb) >>> 0;
    }
  }

  const res = meshVoxelGridAtlas({
    dimX: dim,
    dimY: 1,
    dimZ: dim,
    voxelSizeMeters: 0.0625,
    materialKeys: ['stone', 'timber'],
    cells,
  });

  // 16x1x16 slab has 6 faces -> 6 quads = 24 vertices total
  assert.equal(res.stats.quadCount, 6);
  assert.equal(res.stats.vertexCount, 24);
  assert.equal(res.atlases.length, 1);

  // Specifically count vertices on the +Y top 16x16 checkerboard plane: MUST be strictly 4 (down from 1024)
  const buf = res.buffers[0];
  let topFaceVertices = 0;
  let topU0 = 0;
  let topV0 = 0;
  for (let i = 0; i < buf.normals.length; i += 3) {
    if (buf.normals[i] === 0 && buf.normals[i + 1] === 1 && buf.normals[i + 2] === 0) {
      if (topFaceVertices === 0) {
        const vi = i / 3;
        topU0 = buf.uvs[vi * 2];
        topV0 = buf.uvs[vi * 2 + 1];
      }
      topFaceVertices += 1;
    }
  }
  assert.equal(topFaceVertices, 4, '16x16 checkerboard top plane must compress from 1024 vertices to strictly 4');

  // Verify PNG header & pixel-by-pixel restoration on the packed 16x16 top plane
  const atlas = res.atlases[0];
  const albedoHdr = decodePngHeader(atlas.albedoAoPng);
  const matHdr = decodePngHeader(atlas.matIdPng);
  assert.equal(albedoHdr.valid, true, albedoHdr.errors.join('; '));
  assert.equal(matHdr.valid, true, matHdr.errors.join('; '));
  assert.equal(albedoHdr.width, matHdr.width);
  assert.equal(albedoHdr.height, matHdr.height);

  const albedoImg = decodePngRgba(atlas.albedoAoPng);
  const matImg = decodePngRgba(atlas.matIdPng);
  const rx = Math.floor(topU0 * albedoImg.width);
  const ry = Math.floor(topV0 * albedoImg.height);

  const semTable = loadSemanticMaterialTable();
  const stoneId = resolveSemanticMaterial('stone', null, semTable).id;
  const timberId = resolveSemanticMaterial('timber', null, semTable).id;

  for (let z = 0; z < dim; z += 1) {
    for (let x = 0; x < dim; x += 1) {
      const isLight = ((x + z) & 1) === 0;
      const expectedRgb = isLight ? lightRgb : darkRgb;
      const pix = ((ry + z) * albedoImg.width + (rx + x)) * 4;
      const gotRgb = (albedoImg.rgba[pix] << 16) | (albedoImg.rgba[pix + 1] << 8) | albedoImg.rgba[pix + 2];
      assert.equal(gotRgb, expectedRgb, `Mismatch at checkerboard texel (${x},${z})`);
      assert.equal(albedoImg.rgba[pix + 3], 255, `Expected full AO on open top plane (${x},${z})`);
      assert.equal(matImg.rgba[pix], isLight ? stoneId : timberId, `Mismatch semanticMaterialId at (${x},${z})`);
    }
  }

  // Verify GLB output in atlas mode has FILTER_NEAREST (9728), CLAMP_TO_EDGE (33071), and 4-byte alignment
  const glb = writeGlb({
    name: 'checkerboard_16x16',
    atlases: res.atlases,
    buffers: res.buffers,
  });
  const check = validateGlbHeader(glb);
  assert.equal(check.valid, true, check.errors.join('; '));
  assert.equal(check.byteLength % 4, 0);
  assert.equal(check.jsonChunkLength % 4, 0);
  assert.equal(check.binChunkLength % 4, 0);
  assert.equal(check.gltf.samplers.length, 1);
  assert.equal(check.gltf.samplers[0].magFilter, GLTF_FILTER_NEAREST);
  assert.equal(check.gltf.samplers[0].minFilter, GLTF_FILTER_NEAREST);
  assert.equal(check.gltf.samplers[0].wrapS, GLTF_WRAP_CLAMP_TO_EDGE);
  assert.equal(check.gltf.samplers[0].wrapT, GLTF_WRAP_CLAMP_TO_EDGE);
  assert.equal(check.gltf.materials[0].pbrMetallicRoughness.baseColorTexture.index, 0);
  assert.equal(check.gltf.materials[0].extras.matIdTextureIndex, 1);
  assert.notEqual(check.gltf.meshes[0].primitives[0].attributes.TEXCOORD_0, undefined);
});

test('glb-writer creates valid glTF 2.0 binary with bones and socket_* nodes (vertex mode backward compatibility)', () => {
  const triBuf = {
    materialKey: 'forged_metal',
    positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
    normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]),
    colors: new Float32Array([1, 0.5, 0.2, 1, 0.5, 0.2, 1, 0.5, 0.2]),
    indices: new Uint16Array([0, 1, 2]),
  };
  const glb = writeGlb({
    name: 'test_rig',
    nodes: [
      {
        name: 'root',
        translation: [0, 0, 0],
        children: [
          {
            name: 'head',
            translation: [0, 0.5, 0],
            buffers: [triBuf],
            children: [],
          },
        ],
      },
    ],
    sockets: [
      {
        socketId: 'head',
        parentBoneId: 'head',
        position: [0, 0.1, 0.2],
      },
    ],
  });

  const check = validateGlbHeader(glb);
  assert.equal(check.valid, true, check.errors.join('; '));
  assert.equal(check.version, 2);
  const nodeNames = check.gltf.nodes.map((n) => n.name);
  assert.ok(nodeNames.includes('root'));
  assert.ok(nodeNames.includes('head'));
  assert.ok(nodeNames.includes('socket_head'));
  assert.equal(check.gltf.meshes[0].primitives[0].attributes.COLOR_0 !== undefined, true);
});

test('auditContainerWatertightness distinguishes watertight basin from leaky basin', () => {
  const dimX = 9;
  const dimY = 6;
  const dimZ = 9;
  const strideY = dimX * dimZ;
  const packedCells = new Uint32Array(dimX * dimY * dimZ);
  const setSolid = (x, y, z) => {
    packedCells[y * strideY + z * dimX + x] = (1 << 24) | 0x808080;
  };
  for (let y = 1; y <= 4; y += 1) {
    for (let z = 2; z <= 6; z += 1) {
      for (let x = 2; x <= 6; x += 1) {
        if (y === 1 || x === 2 || x === 6 || z === 2 || z === 6) {
          setSolid(x, y, z);
        }
      }
    }
  }
  const container = {
    boundsVoxels: { x0: 3, x1: 5, y0: 2, y1: 5, z0: 3, z1: 5 },
  };
  const tight = auditContainerWatertightness(
    { dimX, dimY, dimZ, voxelSizeMeters: 0.05, packedCells },
    container,
    null
  );
  assert.equal(tight.watertight, true);
  assert.equal(tight.firstLeakVoxel, null);

  packedCells[2 * strideY + 4 * dimX + 2] = 0;
  const leaky = auditContainerWatertightness(
    { dimX, dimY, dimZ, voxelSizeMeters: 0.05, packedCells },
    container,
    null
  );
  assert.equal(leaky.watertight, false);
  assert.ok(Array.isArray(leaky.firstLeakVoxel) && leaky.firstLeakVoxel.length === 3);
});

test('CLI --spike exports all 3 Spike assets in atlas mode with >=50% building vertex reduction, NEAREST samplers, bones, and fluidContainers', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-neutral-export-'));
  try {
    const cliPath = path.join(REPO_ROOT, 'scripts/export/export-assets.mjs');
    const stdout = execFileSync(process.execPath, [cliPath, '--spike', '--out', tmpDir], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    assert.ok(stdout.includes('c9_blp_fountain_atrium_courtyard'));

    const expectedIds = [
      'c9_blp_fountain_atrium_courtyard',
      'cfam_wolf_grey_pack',
      'c4_ca_furn_basalt_quenching_oil_trough',
    ];

    for (const id of expectedIds) {
      const cvoxBuf = fs.readFileSync(path.join(tmpDir, `${id}.cvox`));
      const glbBuf = fs.readFileSync(path.join(tmpDir, `${id}.glb`));
      const meta = JSON.parse(fs.readFileSync(path.join(tmpDir, `${id}.meta.json`), 'utf8'));

      assert.equal(meta.schemaVersion, 1);
      assert.equal(meta.entryId, id);
      assert.equal(meta.meshMode, 'atlas');
      assert.ok(meta.stats.solidVoxels > 0);
      assert.ok(meta.vertexCountVertexMode > 0);
      assert.ok(meta.vertexCountAtlasMode > 0);
      assert.ok(meta.vertexCountAtlasMode < meta.vertexCountVertexMode);
      assert.ok(meta.atlasStats && meta.atlasStats.pageCount >= 1);
      assert.equal(meta.lods.length, 3);
      assert.ok(glbBuf.byteLength <= 5 * 1024 * 1024, `${id}.glb exceeded 5MB limit`);

      const cvox = decodeCvox(cvoxBuf);
      assert.equal(cvox.version, 1);
      assert.ok(cvox.paletteCount > 0);

      const glbCheck = validateGlbHeader(glbBuf);
      assert.equal(glbCheck.valid, true, `${id}.glb invalid: ${glbCheck.errors.join('; ')}`);
      assert.equal(glbCheck.gltf.samplers[0].magFilter, GLTF_FILTER_NEAREST);
      assert.equal(glbCheck.gltf.samplers[0].minFilter, GLTF_FILTER_NEAREST);
      assert.equal(glbCheck.gltf.samplers[0].wrapS, GLTF_WRAP_CLAMP_TO_EDGE);
      assert.equal(glbCheck.gltf.samplers[0].wrapT, GLTF_WRAP_CLAMP_TO_EDGE);
    }

    // Real building atlas mode must reduce vertex count by >= 50% vs vertex mode
    const fountainMeta = JSON.parse(
      fs.readFileSync(path.join(tmpDir, 'c9_blp_fountain_atrium_courtyard.meta.json'), 'utf8')
    );
    assert.ok(
      fountainMeta.vertexReductionRatio >= 0.5,
      `Expected >=50% vertex reduction on building, got ${(fountainMeta.vertexReductionRatio * 100).toFixed(1)}%`
    );
    assert.ok(fountainMeta.fluidContainers.length >= 2);
    for (const fc of fountainMeta.fluidContainers) {
      assert.equal(fc.initialVolumeLiters, 0);
      assert.equal(fc.watertight, true);
      assert.equal(fc.firstLeakVoxel, null);
    }

    // Verify wolf skeleton nodes and sockets in GLB + meta
    const wolfMeta = JSON.parse(fs.readFileSync(path.join(tmpDir, 'cfam_wolf_grey_pack.meta.json'), 'utf8'));
    const wolfGlb = validateGlbHeader(fs.readFileSync(path.join(tmpDir, 'cfam_wolf_grey_pack.glb')));
    assert.ok(wolfMeta.skeleton && wolfMeta.skeleton.boneCount >= 16);
    const wolfNodes = wolfGlb.gltf.nodes.map((n) => n.name);
    assert.ok(wolfNodes.includes('LOD0'));
    assert.ok(wolfNodes.includes('LOD1'));
    assert.ok(wolfNodes.includes('LOD2'));
    assert.ok(wolfNodes.includes('root'));
    assert.ok(wolfNodes.includes('head'));
    assert.ok(wolfNodes.includes('socket_head'));

    const troughMeta = JSON.parse(
      fs.readFileSync(path.join(tmpDir, 'c4_ca_furn_basalt_quenching_oil_trough.meta.json'), 'utf8')
    );
    assert.equal(troughMeta.fluidContainers.length, 1);
    assert.equal(troughMeta.fluidContainers[0].fluidKind, 'oil');
    assert.equal(troughMeta.fluidContainers[0].initialVolumeLiters, 0);
    assert.equal(troughMeta.fluidContainers[0].watertight, true);
    assert.equal(troughMeta.fluidContainers[0].firstLeakVoxel, null);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('CLI --batch --resume writes manifest.json and skips unchanged assets on incremental re-run', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-batch-resume-'));
  try {
    const cliPath = path.join(REPO_ROOT, 'scripts/export/export-assets.mjs');
    const ids = 'c4_ca_furn_basalt_quenching_oil_trough,c9_wpn_dawn_giltridge_longsword';

    const firstOut = JSON.parse(
      execFileSync(
        process.execPath,
        [cliPath, '--batch', '--ids', ids, '--out', tmpDir, '--skip-cvox'],
        { cwd: REPO_ROOT, encoding: 'utf8' }
      )
    );
    assert.equal(firstOut.totalAssets, 2);
    assert.equal(firstOut.exportedCount, 2);
    assert.equal(firstOut.skippedCount, 0);
    assert.equal(fs.existsSync(path.join(tmpDir, 'manifest.json')), true);

    const secondOut = JSON.parse(
      execFileSync(
        process.execPath,
        [cliPath, '--batch', '--ids', ids, '--out', tmpDir, '--skip-cvox', '--resume'],
        { cwd: REPO_ROOT, encoding: 'utf8' }
      )
    );
    assert.equal(secondOut.totalAssets, 2);
    assert.equal(secondOut.exportedCount, 0);
    assert.equal(secondOut.skippedCount, 2);
    assert.equal(secondOut.entries.every((e) => e.skipped === true), true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
