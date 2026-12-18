import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  GLTF_FILTER_NEAREST,
  GLTF_WRAP_CLAMP_TO_EDGE,
  inspectGlb,
  writeGlb,
} from '../scripts/export/lib/glb-writer.mjs';
import {
  ASSET_REF_FIELDS,
  BUNDLE_INDEX_REQUIRED_FIELDS,
  BUNDLE_SCHEMA,
  buildAssetRef,
  validateBundleIndex,
  writeBundle,
} from '../scripts/export/lib/asset-manifest.mjs';
import { captureParts } from '../scripts/export/lib/part-capture.mjs';
import { pageFaces } from '../scripts/export/lib/atlas-greedy-mesher.mjs';
import { canonicalJsonStringify, computeSha256Hex } from '../scripts/export/lib/voxel-pack-format.mjs';
import { decodePngRgba } from '../scripts/export/lib/png-encoder.mjs';
import {
  classifyFluidPlaceholder,
  loadSemanticMaterialTable,
  resolveSemanticMaterial,
} from '../scripts/export/lib/semantic-materials.mjs';
import {
  SPIKE_ASSETS,
  assertLodStepsIncludeLod0,
  exportSingleAsset,
} from '../scripts/export/export-assets.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/203a.json');
const M1_SAMPLES_DIR = path.join(REPO_ROOT, 'godot/assets/m1_samples');
const BASELINE_SHA = '2e846ab1bcd066e41c79bf5fa11d552bdb4d6d75';

function makePackedVoxel(matIdx, rgb) {
  return (((matIdx & 0xff) << 24) | (rgb & 0xffffff)) >>> 0;
}

function setCell(cells, dimX, dimZ, x, y, z, val) {
  cells[y * (dimX * dimZ) + z * dimX + x] = val >>> 0;
}

function buildMultiPageRiggedFixture() {
  // Two-part rigged structure with opaque + translucent + emissive materials -> 3 buckets / multiple pages
  const baseCells = new Uint32Array(4 * 2 * 4);
  for (let z = 0; z < 4; z += 1) {
    for (let x = 0; x < 4; x += 1) {
      setCell(baseCells, 4, 4, x, 0, z, makePackedVoxel(1, 0x808890)); // stone (opaque)
      if (x === 0 || x === 3) {
        setCell(baseCells, 4, 4, x, 1, z, makePackedVoxel(2, 0x77bbee)); // stained_glass -> glass (translucent)
      }
    }
  }
  const lampCells = new Uint32Array(2 * 2 * 2);
  for (let i = 0; i < 8; i += 1) {
    lampCells[i] = makePackedVoxel(1, 0xffcc44); // emissive_lamp -> emissive_rune (emissive)
  }

  const baseGrid = {
    dimX: 4,
    dimY: 2,
    dimZ: 4,
    voxelSizeMeters: 0.0625,
    materialKeys: ['basalt', 'stained_glass'],
    cells: baseCells,
  };
  const lampGrid = {
    dimX: 2,
    dimY: 2,
    dimZ: 2,
    voxelSizeMeters: 0.0625,
    materialKeys: ['emissive_lamp'],
    cells: lampCells,
  };

  const handle = {
    parts: [
      {
        id: 'body',
        parent: null,
        localTRS: { translation: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] },
        pivot: [0, 0, 0],
        origin: [2, 0, 2],
        collisionRole: 'solid',
        sockets: [{ id: 'socket_top', position: [0, 0.125, 0] }],
      },
      {
        id: 'lantern_head',
        parent: 'body',
        localTRS: { translation: [0, 0.125, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] },
        pivot: [0, 0, 0],
        origin: [1, 0, 1],
        collisionRole: 'dynamic',
      },
    ],
  };

  const pg = captureParts(handle, [
    { partName: 'body', grid: baseGrid },
    { partName: 'lantern_head', grid: lampGrid },
  ]);

  // Force small maxPageSize so opaque/translucent/emissive span multiple pages deterministically
  const batchLod0 = pageFaces(pg, { gutterPx: 1, maxPageSize: 16, minPageSize: 16, keyPrefix: 'lod0_page' });
  const batchLod1 = pageFaces(pg, { gutterPx: 1, maxPageSize: 16, minPageSize: 16, keyPrefix: 'lod1_page' });

  const buffersByPart = (batch) => {
    const map = new Map();
    for (const s of batch.surfaces) {
      if (!map.has(s.part)) map.set(s.part, []);
      map.get(s.part).push({
        materialKey: s.pageKey,
        bucket: s.bucket,
        positions: s.positions,
        normals: s.normals,
        uvs: s.uvs,
        indices: s.indices,
      });
    }
    return map;
  };

  const lod0Map = buffersByPart(batchLod0);
  const lod1Map = buffersByPart(batchLod1);
  const partToBone = { body: 'body', lantern_head: 'lantern_head' };

  const glbBytes = writeGlb({
    name: 'fixture_lantern_rig',
    atlases: [...batchLod0.pages, ...batchLod1.pages],
    lods: [
      {
        lodIndex: 0,
        name: 'LOD0',
        layerTag: 'LOD0',
        nodes: [
          {
            name: 'body',
            partId: 'body',
            attachedBone: 'body',
            buffers: lod0Map.get('body') || [],
            children: [
              {
                name: 'lantern_head',
                partId: 'lantern_head',
                attachedBone: 'lantern_head',
                translation: [0, 0.125, 0],
                buffers: lod0Map.get('lantern_head') || [],
              },
            ],
          },
        ],
      },
      {
        lodIndex: 1,
        name: 'LOD1',
        layerTag: 'LOD1',
        nodes: [
          {
            name: 'body_lod1',
            partId: 'body',
            attachedBone: 'body',
            buffers: lod1Map.get('body') || [],
          },
        ],
      },
    ],
    partToBone,
    sockets: [{ socketId: 'top', parentBoneId: 'body', position: [0, 0.125, 0] }],
  });

  const bundleIndex = writeBundle(
    pg,
    [
      {
        lod: 0,
        name: 'LOD0',
        lodMode: 'layer_tag',
        file: 'fixture_lantern_rig.glb',
        layerTag: 'LOD0',
        batch: batchLod0,
        glbBytes,
        partToBone,
      },
      {
        lod: 1,
        name: 'LOD1',
        lodMode: 'layer_tag',
        file: 'fixture_lantern_rig.glb',
        layerTag: 'LOD1',
        batch: batchLod1,
        partToBone,
      },
    ],
    {
      pack: 'pack_fixture_203a',
      entry: 'fixture_lantern_rig',
      variant: 'default',
      meshMode: 'atlas',
      gutterPx: 1,
    }
  );

  return { pg, batchLod0, batchLod1, glbBytes, bundleIndex, partToBone };
}

function buildSkinnedGlbFixture() {
  const glbBytes = writeGlb({
    name: 'skinned_rod',
    nodes: [
      {
        name: 'bone_root',
        translation: [0, 0, 0],
        children: [
          {
            name: 'bone_tip',
            translation: [0, 1, 0],
          },
        ],
      },
      {
        name: 'rod_mesh_node',
        skinName: 'rod_skin',
        buffers: [
          {
            materialKey: 'brass',
            positions: new Float32Array([0, 0, 0, 0.2, 0, 0, 0.1, 1, 0]),
            normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]),
            joints: new Uint16Array([0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]),
            weights: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]),
            indices: new Uint16Array([0, 1, 2]),
          },
        ],
      },
    ],
    skins: [
      {
        name: 'rod_skin',
        joints: ['bone_root', 'bone_tip'],
        skeleton: 'bone_root',
      },
    ],
  });
  return { glbBytes, inspected: inspectGlb(glbBytes) };
}

export function record203aFixturePayload() {
  const rig = buildMultiPageRiggedFixture();
  const rigInspected = inspectGlb(rig.glbBytes);
  const skin = buildSkinnedGlbFixture();

  const decodedPageRgbaHashes = rig.batchLod0.pages.map((p) => ({
    key: p.key,
    albedo_ao: computeSha256Hex(decodePngRgba(p.albedoAoPng).rgba),
    mat_rg8_ba: computeSha256Hex(decodePngRgba(p.matIdPng).rgba),
    ao4: computeSha256Hex(decodePngRgba(p.ao4Png).rgba),
    coverage_emissive: computeSha256Hex(decodePngRgba(p.coverageEmissivePng).rgba),
  }));
  const gltfStructureSha256 = computeSha256Hex(
    canonicalJsonStringify({
      asset: rigInspected.gltf.asset,
      scene: rigInspected.gltf.scene,
      scenes: rigInspected.gltf.scenes,
      nodes: rigInspected.gltf.nodes,
      meshes: rigInspected.gltf.meshes,
      materials: rigInspected.gltf.materials,
      textures: rigInspected.gltf.textures,
      samplers: rigInspected.gltf.samplers,
      accessors: rigInspected.gltf.accessors,
      imagesCount: rigInspected.gltf.images?.length ?? 0,
    })
  );

  const semTable = loadSemanticMaterialTable();
  const materialAliasChecks = [
    'basalt',
    'copper',
    'steel',
    'stained_glass',
    'ice_crystal',
    'quenching_oil',
    'unrecognized_synthetic_alloy_203a',
  ].map((rawKey) => {
    const resolved = resolveSemanticMaterial(rawKey, null, semTable);
    const fluid = classifyFluidPlaceholder(rawKey, null, semTable);
    return {
      rawKey,
      semanticId: resolved.id,
      semanticKey: resolved.key,
      unknown: resolved.unknown,
      matchedVia: resolved.matchedVia,
      isFluidPlaceholder: fluid.isFluidPlaceholder,
      fluidKind: fluid.fluidKind,
    };
  });

  return {
    baselineSha: BASELINE_SHA,
    module: '203a_glb_writer_asset_manifest_exporter',
    source: 'scripts/export/lib/glb-writer.mjs',
    version: 1,
    status: 'verified',
    cases: [
      {
        caseId: 'multi_page_rigged_glb_and_bundle',
        input: {
          pack: 'pack_fixture_203a',
          entry: 'fixture_lantern_rig',
          parts: ['body', 'lantern_head'],
          maxPageSize: 16,
          lods: [0, 1],
        },
        expected: {
          glbValid: rigInspected.valid,
          decodedPageRgbaSha256: computeSha256Hex(canonicalJsonStringify(decodedPageRgbaHashes)),
          gltfStructureSha256,
          jsonChunkOffset: rigInspected.jsonChunkOffset,
          jsonChunkLength: rigInspected.jsonChunkLength,
          summary: rigInspected.summary,
          bundleSchema: rig.bundleIndex.schema,
          sourceSha: rig.bundleIndex.sourceSha,
          entryCount: rig.bundleIndex.entries.length,
          lod0Pages: rig.batchLod0.pages.length,
          lod0ChannelTexturesPerPage: 4,
        },
      },
      {
        caseId: 'skinned_glb_with_joints_weights_ibm',
        input: {
          name: 'skinned_rod',
          joints: ['bone_root', 'bone_tip'],
          materialKey: 'brass',
        },
        expected: {
          glbValid: skin.inspected.valid,
          glbByteLength: skin.inspected.byteLength,
          glbSha256: computeSha256Hex(skin.glbBytes),
          skinCount: skin.inspected.summary.skinCount,
          jointCount: skin.inspected.gltf.skins[0].joints.length,
          hasJoints0: skin.inspected.gltf.meshes[0].primitives[0].attributes.JOINTS_0 !== undefined,
          hasWeights0: skin.inspected.gltf.meshes[0].primitives[0].attributes.WEIGHTS_0 !== undefined,
          materialSemanticKey: skin.inspected.gltf.materials[0].extras.semanticMaterialKey,
          materialSemanticId: skin.inspected.gltf.materials[0].extras.semanticMaterialId,
        },
      },
      {
        caseId: 'zero_material_alias_misconversion',
        input: {
          keys: materialAliasChecks.map((m) => m.rawKey),
        },
        expected: {
          checks: materialAliasChecks,
        },
      },
    ],
  };
}

test('203A: writeGlb + inspectGlb verify multi-page 4-channel textures, 4-byte alignment, NEAREST sampler, partToBone, and zero dangling images', () => {
  const { batchLod0, glbBytes, partToBone } = buildMultiPageRiggedFixture();
  const report = inspectGlb(glbBytes);

  assert.equal(report.valid, true, report.errors.join('; '));
  assert.equal(report.version, 2);
  assert.equal(report.byteLength % 4, 0);
  assert.equal(report.jsonChunkOffset, 12);
  assert.equal(report.jsonChunkLength % 4, 0);
  assert.equal(report.binChunkOffset, 20 + report.jsonChunkLength);
  assert.equal(report.binChunkLength % 4, 0);

  // Must span multiple pages (opaque + translucent + emissive)
  assert.ok(batchLod0.pages.length >= 3, `Expected >=3 pages, got ${batchLod0.pages.length}`);
  assert.equal(report.summary.allSamplersNearestClamp, true);
  assert.equal(report.gltf.samplers[0].magFilter, GLTF_FILTER_NEAREST);
  assert.equal(report.gltf.samplers[0].minFilter, GLTF_FILTER_NEAREST);
  assert.equal(report.gltf.samplers[0].wrapS, GLTF_WRAP_CLAMP_TO_EDGE);
  assert.equal(report.gltf.samplers[0].wrapT, GLTF_WRAP_CLAMP_TO_EDGE);

  // Zero dangling images or textures
  assert.deepEqual(report.summary.unreferencedImages, []);
  assert.deepEqual(report.summary.unreferencedTextures, []);

  // Every material binds standard PBR baseColorTexture + all 4 page channels
  for (const mat of report.gltf.materials) {
    assert.equal(typeof mat.pbrMetallicRoughness.baseColorTexture?.index, 'number');
    assert.equal(typeof mat.extras.matIdTextureIndex, 'number');
    assert.equal(typeof mat.extras.matRg8BaTextureIndex, 'number');
    assert.equal(typeof mat.extras.ao4TextureIndex, 'number');
    assert.equal(typeof mat.extras.coverageEmissiveTextureIndex, 'number');
    assert.deepEqual(
      Object.keys(mat.extras.pageTextures).sort(),
      ['albedo_ao', 'ao4', 'coverage_emissive', 'mat_rg8_ba']
    );
  }

  // Rigid partToBone mapping and LOD layers
  assert.deepEqual(report.summary.partToBone, partToBone);
  assert.equal(report.summary.lodLayers.length, 2);
  assert.equal(report.summary.lodLayers[0].activeByDefault, true);
  assert.equal(report.summary.lodLayers[1].activeByDefault, false);

  // Negative check: partToBone referencing a nonexistent bone MUST fail inspectGlb
  const badBoneGlb = writeGlb({
    name: 'bad_bone_test',
    buffers: [
      {
        materialKey: 'stone',
        positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
        normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]),
        indices: new Uint16Array([0, 1, 2]),
      },
    ],
    partToBone: { ghost_part: 'nonexistent_bone_xyz' },
  });
  const badBoneReport = inspectGlb(badBoneGlb);
  assert.equal(badBoneReport.valid, false);
  assert.ok(badBoneReport.errors.some((e) => e.includes('nonexistent_bone_xyz')));
});

test('203A: writeGlb supports glTF skins (joints, skeleton, inverseBindMatrices, JOINTS_0, WEIGHTS_0) and inspects cleanly', () => {
  const { inspected } = buildSkinnedGlbFixture();
  assert.equal(inspected.valid, true, inspected.errors.join('; '));
  assert.equal(inspected.summary.skinCount, 1);
  assert.equal(inspected.gltf.skins[0].joints.length, 2);
  assert.equal(inspected.gltf.nodes[2].skin, 0);
  assert.notEqual(inspected.gltf.meshes[0].primitives[0].attributes.JOINTS_0, undefined);
  assert.notEqual(inspected.gltf.meshes[0].primitives[0].attributes.WEIGHTS_0, undefined);
});

test('203A: writeBundle + validateBundleIndex enforce Blueprint 3.1 schema, AssetRef, LOD0 requirement, and tamper detection', () => {
  const { pg, batchLod0, batchLod1, glbBytes, bundleIndex } = buildMultiPageRiggedFixture();

  for (const field of BUNDLE_INDEX_REQUIRED_FIELDS) {
    assert.ok(field in bundleIndex, `Missing BundleIndex field "${field}"`);
  }
  assert.equal(bundleIndex.schema, BUNDLE_SCHEMA);
  assert.equal(bundleIndex.entries.length, 2);

  for (const entry of bundleIndex.entries) {
    for (const rf of ASSET_REF_FIELDS) {
      assert.ok(rf in entry.ref, `Missing AssetRef field "${rf}"`);
    }
    assert.equal(entry.ref.bundleHash, bundleIndex.hashes.bundleHash);
  }

  const validRes = validateBundleIndex(bundleIndex);
  assert.equal(validRes.valid, true, validRes.errors.join('; '));

  // Separate-file LOD mode also validates cleanly
  const separateBundle = writeBundle(
    pg,
    [
      { lod: 0, lodMode: 'separate_file', file: 'asset_lod0.glb', batch: batchLod0, glbBytes },
      { lod: 1, lodMode: 'separate_file', file: 'asset_lod1.glb', batch: batchLod1 },
    ],
    { pack: 'pack_sep', entry: 'asset_sep', variant: 'v1' }
  );
  assert.equal(validateBundleIndex(separateBundle).valid, true);
  assert.equal(separateBundle.entries[0].lodMode, 'separate_file');
  assert.equal(separateBundle.entries[0].file, 'asset_lod0.glb');

  // Missing LOD0 MUST throw in writeBundle
  assert.throws(
    () =>
      writeBundle(
        pg,
        [{ lod: 1, lodMode: 'layer_tag', layerTag: 'LOD1', batch: batchLod1 }],
        { pack: 'pack_err', entry: 'missing_lod0_asset' }
      ),
    /Missing required LOD0/
  );

  // Missing LOD0 MUST fail validateBundleIndex
  const withoutLod0 = structuredClone(bundleIndex);
  withoutLod0.entries = withoutLod0.entries.filter((e) => e.ref.lod !== 0);
  const missingLod0Check = validateBundleIndex(withoutLod0, { verifyHash: false });
  assert.equal(missingLod0Check.valid, false);
  assert.ok(missingLod0Check.errors.some((e) => e.includes('Missing required LOD0')));

  // Tampering bundleHash MUST fail validateBundleIndex
  const tampered = structuredClone(bundleIndex);
  tampered.entries[0].stats.vertexCount += 1;
  const tamperCheck = validateBundleIndex(tampered);
  assert.equal(tamperCheck.valid, false);
  assert.ok(tamperCheck.errors.some((e) => e.includes('bundleHash mismatch')));

  // buildAssetRef rejects bad lod or bad hash
  assert.throws(
    () => buildAssetRef({ pack: 'p', entry: 'e', variant: 'v', part: 'root', lod: -1, sourceHash: 'a'.repeat(64), bundleHash: 'b'.repeat(64) }),
    /non-negative integer/
  );
});

test('203A: zero material alias misconversion (aliases canonical, unknown stays unknown_solid, glass/ice never stripped as water)', () => {
  const semTable = loadSemanticMaterialTable();
  assert.equal(resolveSemanticMaterial('basalt', null, semTable).key, 'stone');
  assert.equal(resolveSemanticMaterial('copper', null, semTable).key, 'brass');
  assert.equal(resolveSemanticMaterial('steel', null, semTable).key, 'iron');
  assert.equal(resolveSemanticMaterial('stained_glass', null, semTable).key, 'glass');

  // Glass and ice must NEVER be classified as fluid placeholders
  assert.equal(classifyFluidPlaceholder('stained_glass', null, semTable).isFluidPlaceholder, false);
  assert.equal(classifyFluidPlaceholder('translucent_glass', null, semTable).isFluidPlaceholder, false);
  assert.equal(classifyFluidPlaceholder('ice_crystal', null, semTable).isFluidPlaceholder, false);

  // Unrecognized keys must remain unknown_solid (id 1), never silently turned into stone
  const unk = resolveSemanticMaterial('unrecognized_synthetic_alloy_203a', null, semTable);
  assert.equal(unk.id, 1);
  assert.equal(unk.key, 'unknown_solid');
  assert.equal(unk.unknown, true);

  // GLB writer preserves unknownMaterial flag without misconverting
  const glb = writeGlb({
    name: 'mat_alias_check',
    buffers: [
      {
        materialKey: 'unrecognized_synthetic_alloy_203a',
        positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
        normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]),
        indices: new Uint16Array([0, 1, 2]),
      },
      {
        materialKey: 'stained_glass',
        positions: new Float32Array([0, 0, 1, 1, 0, 1, 0, 1, 1]),
        normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]),
        indices: new Uint16Array([0, 1, 2]),
      },
    ],
  });
  const rep = inspectGlb(glb);
  assert.equal(rep.valid, true, rep.errors.join('; '));
  assert.equal(rep.gltf.materials[0].extras.semanticMaterialKey, 'unknown_solid');
  assert.equal(rep.gltf.materials[0].extras.unknownMaterial, true);
  assert.equal(rep.gltf.materials[1].extras.semanticMaterialKey, 'glass');
  assert.equal(rep.gltf.materials[1].alphaMode, 'BLEND');
});

test('203A: export-assets.mjs connects 202A pipeline + writeBundle, supports atlas|vertex comparison, and rejects missing LOD0', async () => {
  assert.throws(() => assertLodStepsIncludeLod0([2, 4]), /Missing required LOD0/);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-203a-export-'));
  try {
    const troughSpec = SPIKE_ASSETS.find((s) => s.entryId === 'c4_ca_furn_basalt_quenching_oil_trough');
    const wolfSpec = SPIKE_ASSETS.find((s) => s.entryId === 'cfam_wolf_grey_pack');

    // Missing LOD0 in exportSingleAsset MUST throw explicitly
    await assert.rejects(
      () => exportSingleAsset(troughSpec, { outDir: tmpDir, lodSteps: [2, 4] }),
      /Missing required LOD0/
    );

    // Atlas mode vs vertex mode on oil trough
    const atlasOutDir = path.join(tmpDir, 'atlas');
    const vertexOutDir = path.join(tmpDir, 'vertex');
    const atlasRes = await exportSingleAsset(troughSpec, {
      outDir: atlasOutDir,
      meshMode: 'atlas',
      writeBundleManifest: true,
    });
    const vertexRes = await exportSingleAsset(troughSpec, {
      outDir: vertexOutDir,
      meshMode: 'vertex',
    });

    assert.equal(atlasRes.meta.meshMode, 'atlas');
    assert.equal(vertexRes.meta.meshMode, 'vertex');
    assert.ok(atlasRes.meta.vertexCountAtlasMode < atlasRes.meta.vertexCountVertexMode);
    assert.equal(fs.existsSync(atlasRes.bundleManifestPath), true);

    const atlasGlbCheck = inspectGlb(fs.readFileSync(atlasRes.glbPath));
    assert.equal(atlasGlbCheck.valid, true, atlasGlbCheck.errors.join('; '));
    assert.equal(atlasGlbCheck.summary.allSamplersNearestClamp, true);
    assert.deepEqual(atlasGlbCheck.summary.unreferencedImages, []);

    const bundleCheck = validateBundleIndex(atlasRes.bundleIndex, { baseDir: atlasOutDir });
    assert.equal(bundleCheck.valid, true, bundleCheck.errors.join('; '));

    const vertexGlbCheck = inspectGlb(fs.readFileSync(vertexRes.glbPath));
    assert.equal(vertexGlbCheck.valid, true, vertexGlbCheck.errors.join('; '));

    // Rigged wolf verifies partToBone + skeleton hierarchy + inspectGlb
    const wolfRes = await exportSingleAsset(wolfSpec, {
      outDir: atlasOutDir,
      meshMode: 'atlas',
    });
    const wolfGlbCheck = inspectGlb(fs.readFileSync(wolfRes.glbPath));
    assert.equal(wolfGlbCheck.valid, true, wolfGlbCheck.errors.join('; '));
    assert.ok(wolfGlbCheck.summary.partToBone && Object.keys(wolfGlbCheck.summary.partToBone).length >= 10);
    assert.equal(validateBundleIndex(wolfRes.bundleIndex, { baseDir: atlasOutDir }).valid, true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('203A: godot/assets/m1_samples/manifest.json 12 sample assets match disk sizes (<=15MB) and pass inspectGlb', () => {
  const manifestPath = path.join(M1_SAMPLES_DIR, 'manifest.json');
  assert.equal(fs.existsSync(manifestPath), true, 'Missing m1_samples/manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  assert.equal(manifest.totalAssets, 12);
  assert.equal(manifest.entries.length, 12);

  let diskTotalBytes = 0;
  for (const name of fs.readdirSync(M1_SAMPLES_DIR)) {
    // Exclude Godot-generated .import sidecars and importer-extracted PNG textures
    if (name.endsWith('.import') || name.endsWith('.png')) continue;
    const st = fs.statSync(path.join(M1_SAMPLES_DIR, name));
    if (st.isFile()) diskTotalBytes += st.size;
  }
  assert.ok(
    diskTotalBytes <= 15 * 1024 * 1024,
    `godot/assets/m1_samples exceeds 15MB budget: ${diskTotalBytes} bytes`
  );

  let sumGlbBytes = 0;
  for (const entry of manifest.entries) {
    const glbFile = path.join(M1_SAMPLES_DIR, entry.files.glb);
    const metaFile = path.join(M1_SAMPLES_DIR, entry.files.meta);
    assert.equal(fs.existsSync(glbFile), true, `Missing GLB ${entry.files.glb}`);
    assert.equal(fs.existsSync(metaFile), true, `Missing meta ${entry.files.meta}`);

    const glbBuf = fs.readFileSync(glbFile);
    assert.equal(glbBuf.byteLength, entry.glbBytes, `glbBytes mismatch for ${entry.entryId}`);
    sumGlbBytes += glbBuf.byteLength;

    if (entry.cvoxWritten) {
      const cvoxFile = path.join(M1_SAMPLES_DIR, entry.files.cvox);
      assert.equal(fs.existsSync(cvoxFile), true, `Missing cvox ${entry.files.cvox}`);
      assert.equal(fs.statSync(cvoxFile).size, entry.cvoxBytes, `cvoxBytes mismatch for ${entry.entryId}`);
    }

    const check = inspectGlb(glbBuf);
    assert.equal(check.valid, true, `Sample ${entry.entryId} failed inspectGlb: ${check.errors.join('; ')}`);
    assert.equal(check.summary.allSamplersNearestClamp, true, `Sample ${entry.entryId} sampler not NEAREST+CLAMP`);
    assert.deepEqual(check.summary.unreferencedImages, [], `Sample ${entry.entryId} has dangling images`);
  }
  assert.equal(sumGlbBytes, manifest.totalGlbBytes);
});

test('203A: double-record deterministic SHA-256 matches rust/seed_core/fixtures/native/203a.json and detects expected mutation', () => {
  // Same-process double-record also confirms exact raw GLB and bundleHash determinism
  const rigA = buildMultiPageRiggedFixture();
  const rigB = buildMultiPageRiggedFixture();
  assert.equal(computeSha256Hex(rigA.glbBytes), computeSha256Hex(rigB.glbBytes));
  assert.equal(rigA.bundleIndex.hashes.bundleHash, rigB.bundleIndex.hashes.bundleHash);

  const run1 = record203aFixturePayload();
  const run2 = record203aFixturePayload();
  const hash1 = computeSha256Hex(canonicalJsonStringify(run1));
  const hash2 = computeSha256Hex(canonicalJsonStringify(run2));
  assert.equal(hash1, hash2, 'Double-recording must yield identical SHA-256');

  assert.equal(fs.existsSync(FIXTURE_PATH), true, `Missing fixture file: ${FIXTURE_PATH}`);
  const onDisk = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  const diskHash = computeSha256Hex(canonicalJsonStringify(onDisk));
  assert.equal(diskHash, hash1, 'On-disk 203a.json must match freshly recorded deterministic SHA-256');

  // Negative assertion check: mutating one expected value MUST fail comparison
  const mutated = structuredClone(onDisk);
  mutated.cases[0].expected.lod0ChannelTexturesPerPage = 2;
  const mutatedHash = computeSha256Hex(canonicalJsonStringify(mutated));
  assert.notEqual(mutatedHash, hash1);
  assert.throws(() => assert.deepEqual(mutated, run1));
});
