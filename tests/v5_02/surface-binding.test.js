import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { decodePngHeader } from '../../scripts/export/lib/png-encoder.mjs';
import {
  DEFAULT_BINDING_PATH,
  DEFAULT_LOADER_SCRIPT_PATH,
  DEFAULT_MANIFEST_PATH,
  DEFAULT_RUST_STREET_SECTION_PATH,
  DEFAULT_SHADER_INCLUDE_PATH,
  SURFACE_BINDING_LAYER_COUNT,
  parseRustSurfaceKits,
  parseShaderSurfaceBindings,
  validateSurfaceBindingV2,
  verifyCrossLanguageSurfaceBinding,
} from '../../scripts/export/surface-kit/binding.mjs';
import { compileSurfaceBindingV2 } from '../../scripts/export/surface-kit/compile-surface-kits.mjs';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));

test('V5-02: 24/24 surface_binding.v2.json matches Rust street_section.rs, shader include, loader, and manifest 1:1', async () => {
  const binding = JSON.parse(await readFile(path.join(repoRoot, DEFAULT_BINDING_PATH), 'utf8'));
  const manifest = JSON.parse(await readFile(path.join(repoRoot, DEFAULT_MANIFEST_PATH), 'utf8'));
  const rustSrc = await readFile(path.join(repoRoot, DEFAULT_RUST_STREET_SECTION_PATH), 'utf8');
  const shaderSrc = await readFile(path.join(repoRoot, DEFAULT_SHADER_INCLUDE_PATH), 'utf8');
  const loaderSrc = await readFile(path.join(repoRoot, DEFAULT_LOADER_SCRIPT_PATH), 'utf8');

  const bindingValidation = validateSurfaceBindingV2(binding, { requireHashes: true });
  assert.equal(bindingValidation.valid, true, bindingValidation.errors.join('; '));
  assert.equal(binding.layers.length, SURFACE_BINDING_LAYER_COUNT);
  assert.equal(manifest.layers.length, SURFACE_BINDING_LAYER_COUNT);

  // Full cross-language verification including all 72 disk PNG hashes
  const crossCheck = await verifyCrossLanguageSurfaceBinding({
    repoRoot,
    verifyDiskFiles: true,
  });
  assert.equal(crossCheck.valid, true, crossCheck.errors.join('\n'));
  assert.equal(crossCheck.checkedLayers, 24);
  assert.equal(crossCheck.checkedTextures, 72);
  assert.equal(crossCheck.rustKitCount, 24);
  assert.equal(crossCheck.shaderKitCount, 24);
  assert.ok(crossCheck.extensionKitCount >= 12);

  // Verify GDScript loader constants match 24/24 kitIds, semanticIds, and orientations
  const rustParsed = parseRustSurfaceKits(rustSrc);
  const shaderParsed = parseShaderSurfaceBindings(shaderSrc);
  for (let i = 0; i < 24; i += 1) {
    const b = binding.layers[i];
    assert.equal(b.layerIndex, i);
    assert.equal(rustParsed.kits[i].kitId, b.kitId);
    assert.equal(shaderParsed.kits[i].kitId, b.kitId);
    assert.equal(shaderParsed.semanticByLayer.get(i), b.semanticId);
    assert.ok(
      loaderSrc.includes(`"${b.kitId}"`),
      `SeedSurfaceArrayLoader missing canonical kit name "${b.kitId}"`
    );
    // Verify required fields exist on every layer
    assert.ok(Array.isArray(b.zones) && b.zones.length > 0);
    assert.ok(Array.isArray(b.grades));
    assert.ok(typeof b.orientation === 'string' && b.orientation.length > 0);
    assert.deepEqual(b.physicalSizeM, [4, 4]);
    assert.ok(Array.isArray(b.edgeCodes) && b.edgeCodes.length === 4);
    assert.ok(b.textureHashes && b.textureHashes.albedo && b.textureHashes.normal && b.textureHashes.ormh);
  }

  // Verify the 5 explicitly highlighted historical mismatches are fixed
  assert.equal(binding.layers[1].kitId, 'natural_soil');
  assert.equal(binding.layers[1].semanticId, 23);
  assert.equal(binding.layers[4].kitId, 'natural_forest_duff');
  assert.equal(binding.layers[4].semanticId, 23);
  assert.equal(binding.layers[11].kitId, 'gutter_iron_grate');
  assert.equal(binding.layers[11].semanticId, 11);
  assert.equal(binding.layers[11].orientation, 'road_sd');
  assert.ok(manifest.layers[11].detectedMaterials.includes('iron'));
  assert.ok(!manifest.layers[11].detectedMaterials.includes('glaze'));
  assert.equal(binding.layers[12].kitId, 'curb_dressed_stone');
  assert.equal(binding.layers[12].semanticId, 3);
  assert.equal(binding.layers[19].kitId, 'bridge_deck_masonry');
  assert.equal(binding.layers[19].semanticId, 2);
  assert.ok(!manifest.layers[19].detectedMaterials.includes('timber'));

  // Verify specialized volcanic/regional kits live strictly in extensionKits[]
  const extSourceIds = new Set(binding.extensionKits.map((e) => e.sourceAssetId));
  for (const specialized of [
    'surf_swamp_peat_moss_stepping_stones',
    'surf_volcanic_basalt_strata_scoria_ash',
    'surf_alpine_frost_slate_snowdrift_verge',
    'surf_volcanic_caldera_obsidian_fissure',
    'surf_city_plaza_market_apron_cobble',
    'surf_ruin_cracked_ashlar_overgrown_roots',
    'surf_harbor_timber_boardwalk_deck',
  ]) {
    assert.ok(extSourceIds.has(specialized), `Missing specialized extension kit: ${specialized}`);
  }
});

test('V5-02: all 72 compiled base PNGs are readable, valid 160x160 RGBA8, hash-matched, with zero stale files', async () => {
  const binding = JSON.parse(await readFile(path.join(repoRoot, DEFAULT_BINDING_PATH), 'utf8'));
  const manifest = JSON.parse(await readFile(path.join(repoRoot, DEFAULT_MANIFEST_PATH), 'utf8'));
  const surfaceKitsDir = path.join(repoRoot, 'godot/assets/surface_kits');
  const layersDir = path.join(surfaceKitsDir, 'layers');

  const diskLayerFiles = (await readdir(layersDir)).filter((f) => f.endsWith('.png')).sort();
  assert.equal(diskLayerFiles.length, 72, `Expected exactly 72 base PNGs in layers/, got ${diskLayerFiles.length}`);

  // Ensure zero stale obsidian/swamp/boardwalk PNGs remain in layers/
  for (const f of diskLayerFiles) {
    assert.ok(!f.includes('obsidian'), `Stale obsidian texture left in layers/: ${f}`);
    assert.ok(!f.includes('swamp_peat'), `Stale swamp texture left in layers/: ${f}`);
    assert.ok(!f.includes('alpine_frost'), `Stale alpine texture left in layers/: ${f}`);
    assert.ok(!f.includes('boardwalk'), `Stale boardwalk texture left in layers/: ${f}`);
  }

  for (let i = 0; i < 24; i += 1) {
    const bLayer = binding.layers[i];
    const mLayer = manifest.layers[i];
    for (const ch of ['albedo', 'normal', 'ormh']) {
      const rel = mLayer.textures[ch].file;
      const bytes = await readFile(path.join(surfaceKitsDir, rel));
      const hdr = decodePngHeader(bytes);
      assert.equal(hdr.valid, true, `${rel} invalid PNG: ${hdr.errors.join('; ')}`);
      assert.equal(hdr.width, 160);
      assert.equal(hdr.height, 160);
      assert.equal(hdr.bitDepth, 8);
      assert.equal(hdr.colorType, 6); // RGBA8

      const actualSha = createHash('sha256').update(bytes).digest('hex');
      assert.equal(actualSha, mLayer.textures[ch].sha256, `Manifest SHA mismatch for ${rel}`);
      assert.equal(actualSha, bLayer.textureHashes[ch], `Binding SHA mismatch for ${rel}`);
    }
  }
});

test('V5-02: compiler supports 320x320 binding bake preserving 4m x 4m / 0.05m voxel scale', async () => {
  const tmpOut = await mkdtemp(path.join(os.tmpdir(), 'v5-02-320-'));
  try {
    const res = await compileSurfaceBindingV2({
      repoRoot,
      outDir: tmpOut,
      resolution: 320,
      writeMips: false,
      writeBinding: false,
      verifyCrossLanguage: true,
    });
    assert.equal(res.manifest.resolution, 320);
    assert.equal(res.manifest.texelsPerVoxel, 4);
    assert.equal(res.manifest.mipCount, 9);
    assert.equal(res.manifest.layers.length, 24);
    const hdr = decodePngHeader(res.files.get('layers/11_gutter_iron_grate_albedo.png'));
    assert.equal(hdr.valid, true);
    assert.equal(hdr.width, 320);
    assert.equal(hdr.height, 320);
  } finally {
    await rm(tmpOut, { recursive: true, force: true });
  }
});

test('V5-02 NEGATIVE TAMPER: swapping volcanic obsidian into Layer 11 (gutter_iron_grate) is hard-rejected', async () => {
  const binding = JSON.parse(await readFile(path.join(repoRoot, DEFAULT_BINDING_PATH), 'utf8'));
  const manifest = JSON.parse(await readFile(path.join(repoRoot, DEFAULT_MANIFEST_PATH), 'utf8'));

  // 1. Compile-time tamper: replace Layer 11 source with volcanic caldera obsidian fissure
  const tamperedCompileSpec = structuredClone(binding);
  tamperedCompileSpec.layers[11].sourceKind = 'authored_module';
  tamperedCompileSpec.layers[11].sourceModule =
    'src/content/packs/biomes/ground_surface_kits/surf_volcanic_caldera_obsidian_fissure.js';
  tamperedCompileSpec.layers[11].sourceAssetId = 'surf_volcanic_caldera_obsidian_fissure';

  await assert.rejects(
    () => compileSurfaceBindingV2({
      repoRoot,
      bindingSpec: tamperedCompileSpec,
      resolution: 160,
      writeMips: false,
      verifyCrossLanguage: false,
    }),
    /Extension kit|missing required material|forbidden material|must NEVER overwrite/i,
    'Compile-time swap of volcanic obsidian into Layer 11 MUST be rejected'
  );

  // 2. Compile-time tamper bypassing extensionAssetId check by forging sourceAssetId
  const forgedObsidianSpec = structuredClone(binding);
  forgedObsidianSpec.layers[11].sourceKind = 'authored_module';
  forgedObsidianSpec.layers[11].sourceModule =
    'src/content/packs/biomes/ground_surface_kits/surf_volcanic_caldera_obsidian_fissure.js';
  forgedObsidianSpec.layers[11].sourceAssetId = 'forged_grate_alias';

  await assert.rejects(
    () => compileSurfaceBindingV2({
      repoRoot,
      bindingSpec: forgedObsidianSpec,
      resolution: 160,
      writeMips: false,
      verifyCrossLanguage: false,
    }),
    /missing required material "iron"|forbidden material "glaze"/i,
    'Even with a forged asset ID, obsidian voxel grid in Layer 11 MUST be rejected on material contract'
  );

  // 3. Verification-time tamper: mutate manifest Layer 11 to obsidian metadata & glaze
  const tamperedManifest = structuredClone(manifest);
  tamperedManifest.layers[11].id = 'surf_volcanic_caldera_obsidian_fissure';
  tamperedManifest.layers[11].kitId = 'surf_volcanic_caldera_obsidian_fissure';
  tamperedManifest.layers[11].semanticId = 27;
  tamperedManifest.layers[11].orientation = 'world_xz';
  tamperedManifest.layers[11].detectedMaterials = ['glaze', 'soil', 'stone'];

  const tamperCheck = await verifyCrossLanguageSurfaceBinding({
    repoRoot,
    binding,
    manifest: tamperedManifest,
    verifyDiskFiles: false,
  });
  assert.equal(tamperCheck.valid, false, 'Tampered manifest Layer 11 MUST fail verification');
  assert.match(tamperCheck.errors.join('\n'), /layer 11/i);
  assert.match(tamperCheck.errors.join('\n'), /iron|glaze|semanticId|kitId/i);

  // 4. Disk PNG tamper: flip 1 byte in Layer 11 albedo PNG -> SHA-256 mismatch hard-rejected
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), 'v5-02-tamper-disk-'));
  try {
    await cp(path.join(repoRoot, 'godot/assets/surface_kits/layers'), path.join(tmpDir, 'layers'), { recursive: true });
    const tmpManifestPath = path.join(tmpDir, 'surface_kit_array_manifest.json');
    await writeFile(tmpManifestPath, JSON.stringify(manifest, null, 2), 'utf8');
    const l11Alb = path.join(tmpDir, manifest.layers[11].textures.albedo.file);
    const bytes = await readFile(l11Alb);
    bytes[bytes.length - 1] ^= 0xff;
    await writeFile(l11Alb, bytes);

    const diskTamperRes = await verifyCrossLanguageSurfaceBinding({
      repoRoot,
      binding,
      manifestPath: tmpManifestPath,
      verifyDiskFiles: true,
    });
    assert.equal(diskTamperRes.valid, false, 'Corrupted Layer 11 PNG on disk MUST fail hash verification');
    assert.match(diskTamperRes.errors.join('\n'), /layer 11.*hash mismatch/i);
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }

  // 5. Missing layer (23 layers) and duplicate layerIndex are hard-rejected
  const missingLayerBinding = structuredClone(binding);
  missingLayerBinding.layers.pop();
  const missingRes = validateSurfaceBindingV2(missingLayerBinding, { requireHashes: true });
  assert.equal(missingRes.valid, false);

  const dupLayerBinding = structuredClone(binding);
  dupLayerBinding.layers[23].layerIndex = 22;
  const dupRes = validateSurfaceBindingV2(dupLayerBinding, { requireHashes: true });
  assert.equal(dupRes.valid, false);
});

test('V5-02: character hygiene check (zero spaced middot and zero emoji across V5-02 artifacts)', async () => {
  const filesToCheck = [
    'data/asset_standards/surface_binding.v2.json',
    'scripts/export/surface-kit/binding.mjs',
    'scripts/export/surface-kit/canonical-kits.mjs',
    'scripts/export/surface-kit/compile-surface-kits.mjs',
    'godot/scripts/seed_surface_array_loader.gd',
    'godot/shaders/seed_surface_array.gdshaderinc',
    'tests/v5_02/surface-binding.test.js',
    'godot/tests/v5_02/headless_v5_02_surface_binding.gd',
  ];
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  for (const rel of filesToCheck) {
    const raw = await readFile(path.join(repoRoot, rel), 'utf8');
    assert.ok(!raw.includes(' \u00b7 '), `Disallowed spaced middot found in ${rel}`);
    assert.ok(!emojiRe.test(raw), `Disallowed emoji found in ${rel}`);
  }
});
