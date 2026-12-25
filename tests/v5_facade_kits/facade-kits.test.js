import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { decodePngHeader, decodePngRgba } from '../../scripts/export/lib/png-encoder.mjs';
import {
  CANONICAL_FACADE_LAYERS_V1,
  DEFAULT_FACADE_BINDING_PATH,
  DEFAULT_FACADE_MANIFEST_PATH,
  DEFAULT_FACADE_OUT_DIR,
  DEFAULT_FACADE_RESOLUTION,
  FACADE_BINDING_LAYER_COUNT,
  FACADE_COORD_MODES,
  compileFacadeKitsV1,
  validateFacadeBindingV1,
  verifyFacadeBindingContract,
} from '../../scripts/export/surface-kit/compile-facade-kits.mjs';
import { MIN_DISTINCT_COLORS, REQUIRED_GRID_SIZE } from '../../scripts/export/surface-kit/schema.mjs';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));

const EXPECTED_KIT_IDS = [
  'facade_ashlar_dressed_limestone',
  'facade_ashlar_plinth_damp_moss',
  'facade_rubble_fieldstone_mortar',
  'facade_red_brick_flemish_bond',
  'facade_half_timber_lime_plaster',
  'facade_chipped_plaster_exposed_stone',
  'facade_vertical_weathered_timber_planks',
  'facade_stone_quoin_cornice_band',
  'facade_slate_roof_shingles_layered',
  'facade_terracotta_barrel_roof_tiles',
  'ext_plaza_fan_cobble_medallion',
  'ext_retaining_cyclopean_buttress_stone',
  'ext_market_worn_flagstone_repaired',
  'geo_volcanic_columnar_basalt_strata',
  'geo_volcanic_scoria_tuff_layers',
  'geo_alpine_weathered_granite_snow_ledge',
];

test('L2-Tex: 16/16 facade_binding.v1.json and manifest match exact roster, coordMode, and isolation invariants', async () => {
  const binding = JSON.parse(await readFile(path.join(repoRoot, DEFAULT_FACADE_BINDING_PATH), 'utf8'));
  const manifest = JSON.parse(await readFile(path.join(repoRoot, DEFAULT_FACADE_MANIFEST_PATH), 'utf8'));
  const baseBinding = JSON.parse(await readFile(path.join(repoRoot, 'data/asset_standards/surface_binding.v2.json'), 'utf8'));

  const validation = validateFacadeBindingV1(binding, { requireHashes: true });
  assert.equal(validation.valid, true, validation.errors.join('; '));

  assert.equal(binding.layerCount, FACADE_BINDING_LAYER_COUNT);
  assert.equal(binding.layers.length, 16);
  assert.equal(manifest.layerCount, 16);
  assert.equal(manifest.layers.length, 16);
  assert.equal(binding.resolution, DEFAULT_FACADE_RESOLUTION);
  assert.equal(manifest.resolution, 320);
  assert.equal(manifest.texelsPerVoxel, 4);
  assert.equal(manifest.mipCount, 9);
  assert.equal(binding.forbidBaseLayerOverwrite, true);
  assert.equal(binding.isolatedArray, true);
  assert.equal(manifest.forbidBaseLayerOverwrite, true);
  assert.equal(manifest.isolatedArray, true);

  const baseKitIds = new Set(baseBinding.layers.map((l) => l.kitId));

  for (let i = 0; i < 16; i += 1) {
    const b = binding.layers[i];
    const m = manifest.layers[i];
    assert.equal(b.layerIndex, i);
    assert.equal(m.layerIndex, i);
    assert.equal(b.kitId, EXPECTED_KIT_IDS[i]);
    assert.equal(m.kitId, EXPECTED_KIT_IDS[i]);
    assert.equal(CANONICAL_FACADE_LAYERS_V1[i].kitId, EXPECTED_KIT_IDS[i]);
    assert.ok(!baseKitIds.has(b.kitId), `Facade kit "${b.kitId}" must never collide with V5-02 base layers`);
    assert.equal(b.forbidBaseLayerOverwrite, true);
    assert.equal(m.forbidBaseLayerOverwrite, true);
    assert.ok(FACADE_COORD_MODES.includes(b.coordMode), `Invalid coordMode "${b.coordMode}"`);
    assert.equal(m.coordMode, b.coordMode);
    assert.deepEqual(b.physicalSizeM, [4, 4]);
    assert.equal(m.coveredColumns, REQUIRED_GRID_SIZE * REQUIRED_GRID_SIZE);
    assert.ok(
      m.distinctColorCount >= MIN_DISTINCT_COLORS,
      `${b.kitId} distinctColorCount ${m.distinctColorCount} < ${MIN_DISTINCT_COLORS}`
    );
    assert.ok(!m.detectedMaterials.includes('matte_voxel'), `${b.kitId} must have zero matte_voxel`);
    assert.ok(!m.detectedMaterials.includes('unknown_solid'), `${b.kitId} must have zero unknown_solid`);
    for (const req of b.requiredMaterials) {
      assert.ok(m.detectedMaterials.includes(req), `${b.kitId} missing required material "${req}"`);
    }
    for (const forb of b.forbiddenMaterials) {
      assert.ok(!m.detectedMaterials.includes(forb), `${b.kitId} contains forbidden material "${forb}"`);
    }
  }
});

test('L2-Tex: all 48 base PNGs (320x320 RGBA8) and 384 mip PNGs are valid, hash-matched, and normalized', async () => {
  const binding = JSON.parse(await readFile(path.join(repoRoot, DEFAULT_FACADE_BINDING_PATH), 'utf8'));
  const manifest = JSON.parse(await readFile(path.join(repoRoot, DEFAULT_FACADE_MANIFEST_PATH), 'utf8'));
  const outDir = path.join(repoRoot, DEFAULT_FACADE_OUT_DIR);

  const contractCheck = await verifyFacadeBindingContract({
    repoRoot,
    verifyDiskFiles: true,
  });
  assert.equal(contractCheck.valid, true, contractCheck.errors.join('\n'));
  assert.equal(contractCheck.checkedLayers, 16);
  assert.equal(contractCheck.checkedTextures, 48);

  const layerPngs = (await readdir(path.join(outDir, 'layers'))).filter((f) => f.endsWith('.png'));
  const mipPngs = (await readdir(path.join(outDir, 'mips'))).filter((f) => f.endsWith('.png'));
  assert.equal(layerPngs.length, 48, `Expected exactly 48 base PNGs, got ${layerPngs.length}`);
  assert.equal(mipPngs.length, 384, `Expected exactly 384 mip PNGs (16x3x8), got ${mipPngs.length}`);

  for (let i = 0; i < 16; i += 1) {
    const b = binding.layers[i];
    const m = manifest.layers[i];

    for (const ch of ['albedo', 'normal', 'ormh']) {
      const rel = m.textures[ch].file;
      const bytes = await readFile(path.join(outDir, rel));
      const hdr = decodePngHeader(bytes);
      assert.equal(hdr.valid, true, `${rel} invalid PNG: ${hdr.errors.join('; ')}`);
      assert.equal(hdr.width, 320);
      assert.equal(hdr.height, 320);
      assert.equal(hdr.bitDepth, 8);
      assert.equal(hdr.colorType, 6);

      const sha = createHash('sha256').update(bytes).digest('hex');
      assert.equal(sha, m.textures[ch].sha256, `Manifest SHA mismatch for ${rel}`);
      assert.equal(sha, b.textureHashes[ch], `Binding SHA mismatch for ${rel}`);

      // Verify all 8 mip levels exist with exact halving dimensions down to 1x1
      const mips = m.mipFiles[ch];
      assert.equal(mips.length, 8, `${b.kitId} ${ch} should have 8 mip levels (m1..m8)`);
      let prevDim = 320;
      for (const mip of mips) {
        const expectedDim = Math.max(1, Math.floor(prevDim / 2));
        assert.equal(mip.width, expectedDim);
        assert.equal(mip.height, expectedDim);
        const mipBytes = await readFile(path.join(outDir, mip.file));
        const mipHdr = decodePngHeader(mipBytes);
        assert.equal(mipHdr.valid, true);
        assert.equal(mipHdr.width, expectedDim);
        assert.equal(mipHdr.height, expectedDim);
        prevDim = expectedDim;
      }
    }

    // Verify ORMH channel dynamic range (AO, roughness, wetness, relative height all active)
    const ormhDecoded = decodePngRgba(await readFile(path.join(outDir, m.textures.ormh.file)));
    let minAo = 255; let maxAo = 0;
    let minRough = 255; let maxRough = 0;
    let minWet = 255; let maxWet = 0;
    let minH = 255; let maxH = 0;
    for (let p = 0; p < ormhDecoded.rgba.length; p += 4) {
      const ao = ormhDecoded.rgba[p];
      const rg = ormhDecoded.rgba[p + 1];
      const wt = ormhDecoded.rgba[p + 2];
      const ht = ormhDecoded.rgba[p + 3];
      if (ao < minAo) minAo = ao; if (ao > maxAo) maxAo = ao;
      if (rg < minRough) minRough = rg; if (rg > maxRough) maxRough = rg;
      if (wt < minWet) minWet = wt; if (wt > maxWet) maxWet = wt;
      if (ht < minH) minH = ht; if (ht > maxH) maxH = ht;
    }
    assert.ok(maxAo - minAo >= 20, `${b.kitId} ORMH.R (AO) lacks contrast: ${minAo}..${maxAo}`);
    assert.ok(maxRough - minRough >= 15, `${b.kitId} ORMH.G (roughness) lacks variation: ${minRough}..${maxRough}`);
    assert.ok(maxWet - minWet >= 20, `${b.kitId} ORMH.B (wetness) lacks dry/wet contrast: ${minWet}..${maxWet}`);
    assert.ok(maxH - minH >= 30, `${b.kitId} ORMH.A (height) lacks relief range: ${minH}..${maxH}`);
  }
});

test('L2-Tex: deterministic compiler --check matches committed artifacts bit-for-bit', async () => {
  const res = await compileFacadeKitsV1({
    repoRoot,
    outDir: DEFAULT_FACADE_OUT_DIR,
    resolution: 320,
    writeMips: true,
    writeBinding: false,
    check: true,
    verifyDiskFiles: true,
  });
  assert.equal(res.manifest.layerCount, 16);
  assert.equal(res.verification.valid, true);
});

test('L2-Tex NEGATIVE TAMPER: base-layer overwrite, invalid coordMode, and corrupted PNG are hard-rejected', async () => {
  const binding = JSON.parse(await readFile(path.join(repoRoot, DEFAULT_FACADE_BINDING_PATH), 'utf8'));
  const manifest = JSON.parse(await readFile(path.join(repoRoot, DEFAULT_FACADE_MANIFEST_PATH), 'utf8'));

  // 1. forbidBaseLayerOverwrite: false must fail
  const overwriteSpec = structuredClone(binding);
  overwriteSpec.layers[3].forbidBaseLayerOverwrite = false;
  const overwriteCheck = validateFacadeBindingV1(overwriteSpec, { requireHashes: true });
  assert.equal(overwriteCheck.valid, false);
  assert.match(overwriteCheck.errors.join('\n'), /forbidBaseLayerOverwrite/i);

  // 2. Invalid coordMode must fail
  const badCoordSpec = structuredClone(binding);
  badCoordSpec.layers[0].coordMode = 'world_xz';
  const badCoordCheck = validateFacadeBindingV1(badCoordSpec, { requireHashes: true });
  assert.equal(badCoordCheck.valid, false);
  assert.match(badCoordCheck.errors.join('\n'), /coordMode/i);

  // 3. Collision with V5-02 base layer kitId must fail
  const collideSpec = structuredClone(binding);
  collideSpec.layers[0].kitId = 'gutter_iron_grate';
  const collideCheck = validateFacadeBindingV1(collideSpec, { requireHashes: true });
  assert.equal(collideCheck.valid, false);
  assert.match(collideCheck.errors.join('\n'), /collides with V5-02/i);

  // 4. Corrupted PNG on disk must fail SHA-256 verification
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), 'l2-tex-tamper-'));
  try {
    await cp(path.join(repoRoot, DEFAULT_FACADE_OUT_DIR, 'layers'), path.join(tmpDir, 'layers'), { recursive: true });
    await cp(path.join(repoRoot, DEFAULT_FACADE_OUT_DIR, 'mips'), path.join(tmpDir, 'mips'), { recursive: true });
    const tmpManifest = path.join(tmpDir, 'facade_kit_array_manifest.json');
    await writeFile(tmpManifest, JSON.stringify(manifest, null, 2), 'utf8');

    const targetPng = path.join(tmpDir, manifest.layers[4].textures.albedo.file);
    const bytes = await readFile(targetPng);
    bytes[bytes.length - 1] ^= 0xff;
    await writeFile(targetPng, bytes);

    const tamperRes = await verifyFacadeBindingContract({
      repoRoot,
      binding,
      manifestPath: tmpManifest,
      verifyDiskFiles: true,
    });
    assert.equal(tamperRes.valid, false);
    assert.match(tamperRes.errors.join('\n'), /layer 4.*SHA-256 mismatch/i);
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
});

test('L2-Tex: character hygiene check (zero spaced middots and zero Unicode emoji)', async () => {
  const filesToCheck = [
    'scripts/export/surface-kit/facade-kits.mjs',
    'scripts/export/surface-kit/compile-facade-kits.mjs',
    'data/asset_standards/facade_binding.v1.json',
    'godot/assets/facade_kits/facade_kit_array_manifest.json',
    'tests/v5_facade_kits/facade-kits.test.js',
  ];
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  for (const rel of filesToCheck) {
    const raw = await readFile(path.join(repoRoot, rel), 'utf8');
    assert.ok(!raw.includes(' \u00b7 '), `Disallowed spaced middot found in ${rel}`);
    assert.ok(!emojiRe.test(raw), `Disallowed emoji found in ${rel}`);
  }
});
