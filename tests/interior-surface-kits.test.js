import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  compileInteriorKitsV1,
  validateInteriorBindingV1,
} from '../scripts/export/surface-kit/compile-interior-kits.mjs';
import {
  runInteriorAssetsGate,
  validateInteriorDecorPlacement,
  validateInteriorSwatchModule,
  validateInteriorTopologiesDoc,
} from '../scripts/engineering/check-interior-assets.mjs';
import {
  V5_TEXPACK_MAGIC,
  ensureCachedInteriorKitBinaryPack,
  loadInteriorKitPack,
} from '../scripts/engineering/lib/v5-preview/surface-kit-pack.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

test('compiled 24-layer interior PBR kits match disk binding with zero drift', async () => {
  const res = await compileInteriorKitsV1({ repoRoot: REPO_ROOT, check: true });
  assert.equal(res.ok, true, `Drift errors: ${JSON.stringify(res.errors)}`);
  assert.equal(res.layerCount, 24);
  assert.equal(res.resolution, 320);
});

test('interior_binding.v1.json enforces strict isolation and 24 SHA-256 layers', () => {
  const binding = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'data/asset_standards/interior_binding.v1.json'), 'utf8'),
  );
  const res = validateInteriorBindingV1(binding, { requireHashes: true });
  assert.equal(res.valid, true, `Binding errors: ${JSON.stringify(res.errors)}`);
  assert.equal(binding.isolatedArray, true);
  assert.equal(binding.forbidBaseLayerOverwrite, true);
  assert.equal(binding.forbidFacadeLayerOverwrite, true);
  assert.equal(binding.layers.length, 24);

  // Reject any attempt to shadow an outdoor ground or facade kitId
  const poisoned = structuredClone(binding);
  poisoned.layers[0].kitId = 'natural_meadow';
  const bad = validateInteriorBindingV1(poisoned, { requireHashes: true });
  assert.equal(bad.valid, false);
});

test('interior_topologies.v1.json covers 6 topologies, 5 roof profiles, and 14 archetypes', () => {
  const binding = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'data/asset_standards/interior_binding.v1.json'), 'utf8'),
  );
  const topologies = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'data/worldgen/interior_topologies.v1.json'), 'utf8'),
  );
  const knownKits = new Set(binding.layers.map((l) => l.kitId));
  const res = validateInteriorTopologiesDoc(topologies, knownKits);
  assert.equal(res.valid, true, `Topology errors: ${JSON.stringify(res.errors)}`);
  assert.ok(res.topologyCount >= 6);
  assert.ok(res.roofProfileCount >= 5);
  assert.ok(res.archetypeCount >= 14);
});

test('check-interior-assets.mjs strict gate passes on repo state', async () => {
  const res = await runInteriorAssetsGate({ repoRoot: REPO_ROOT });
  assert.equal(res.ok, true, `Gate errors: ${JSON.stringify(res.errors)}`);
  assert.equal(res.summary.bindingLayers, 24);
  assert.equal(res.summary.topologies, 6);
  assert.equal(res.summary.roofProfiles, 5);
  assert.equal(res.summary.archetypes, 14);
});

test('INT-M Cloud swatch validator accepts rich seamless swatches and rejects flat plastic or fluid placeholders', () => {
  const goodSwatch = {
    id: 'intm01_morningstar_sage_damask',
    displayNameZh: '鼠尾草锦缎壁纸',
    displayNameEn: 'Morningstar Sage Damask Wallpaper',
    slotKind: 'wallpaper',
    subKind: 'floral_damask',
    culture: 'morningstar',
    wealthTier: 2,
    wearState: 'lived_in',
    roomTypes: ['shop_market_interior', 'library_study'],
    voxelPitchM: 0.05,
    tileSizeM: 4.0,
    gridSize: 80,
    semanticMaterialId: 'fabric',
    paletteHex: ['#3e5641', '#547056', '#728f6e', '#b99d5a'],
    roughnessRange: [0.46, 0.88],
    metallicRange: [0.0, 0.05],
    normalStrength: 1.1,
    aoStrength: 0.65,
    patternType: 'damask_medallion',
    patternParams: { periodVox: 20 },
    seamlessVerified: true,
    renderTile(u, v) {
      const wave = 0.5 + 0.5 * Math.sin(u * Math.PI * 8) * Math.cos(v * Math.PI * 8);
      const isMotif = wave > 0.62;
      const r = isMotif ? 185 : Math.round(62 + wave * 52);
      const g = isMotif ? 157 : Math.round(86 + wave * 58);
      const b = isMotif ? 90 : Math.round(65 + wave * 42);
      return {
        rgb: [r, g, b],
        height: isMotif ? 0.78 : 0.25 + wave * 0.25,
        roughness: isMotif ? 0.48 : 0.86,
      };
    },
  };

  const passRes = validateInteriorSwatchModule({
    WAVE_ID: 'INT-M01_wallpapers',
    INTERIOR_SURFACE_SWATCHES: [goodSwatch],
  });
  assert.equal(passRes.valid, true, `Unexpected errors: ${JSON.stringify(passRes.errors)}`);
  assert.ok(passRes.metrics[0].luminanceStdDev >= 0.035);
  assert.ok(passRes.metrics[0].heightRange >= 0.12);

  // Reject flat plastic color block
  const flatBad = {
    ...goodSwatch,
    id: 'intm01_flat_plastic_bad',
    renderTile() {
      return { rgb: [180, 175, 168], height: 0.5, roughness: 0.8 };
    },
  };
  const flatRes = validateInteriorSwatchModule({
    WAVE_ID: 'INT-M01_wallpapers',
    INTERIOR_SURFACE_SWATCHES: [flatBad],
  });
  assert.equal(flatRes.valid, false);
  assert.ok(flatRes.errors.some((e) => e.includes('luminance std-dev')));
  assert.ok(flatRes.errors.some((e) => e.includes('height range')));

  // Reject forbidden fluid placeholder
  const fluidBad = {
    ...goodSwatch,
    id: 'intm01_fluid_bad',
    renderTile(u, v) {
      return { ...goodSwatch.renderTile(u, v), materialKey: 'water' };
    },
  };
  const fluidRes = validateInteriorSwatchModule({
    WAVE_ID: 'INT-M01_wallpapers',
    INTERIOR_SURFACE_SWATCHES: [fluidBad],
  });
  assert.equal(fluidRes.valid, false);
  assert.ok(fluidRes.errors.some((e) => e.includes('fluid placeholder')));
});

test('INT-D Cloud 3D decor placement validator enforces canonical interiorPlacement contract', () => {
  const goodDecor = {
    id: 'intd01_tavern_landscape_oil_frame',
    interiorPlacement: {
      mountType: 'wall_mounted',
      wallClearanceM: 0.02,
      roomTypes: ['tavern_inn', 'noble_hall'],
      cultures: ['morningstar', 'freeport'],
      wealthTiers: [2, 3],
      roomCustomizerKind: 'banner',
      surfaceSlots: ['wall_upper', 'wall_mid'],
    },
  };
  const okRes = validateInteriorDecorPlacement(goodDecor);
  assert.equal(okRes.valid, true, `Decor errors: ${JSON.stringify(okRes.errors)}`);

  const badDecor = {
    id: 'intd01_invalid_mount',
    interiorPlacement: {
      ...goodDecor.interiorPlacement,
      mountType: 'floating_magic',
      wallClearanceM: -0.5,
    },
  };
  const badRes = validateInteriorDecorPlacement(badDecor);
  assert.equal(badRes.valid, false);
});

test('interior_kits.bin packs all 24 layers into V5TXPK01 binary pyramid for round4-cpu', () => {
  const pack = loadInteriorKitPack(REPO_ROOT, { strict: true });
  assert.equal(pack.layerCount, 24);
  assert.equal(pack.resolution, 320);

  const tmpOut = path.join(os.tmpdir(), `wp_int1_test_${process.pid}.bin`);
  try {
    const cached = ensureCachedInteriorKitBinaryPack(REPO_ROOT, tmpOut, { strict: true });
    assert.ok(fs.existsSync(tmpOut));
    assert.equal(cached.summary.layer_count, 24);
    assert.equal(cached.summary.resolution, 320);
    const hdr = fs.readFileSync(tmpOut).subarray(0, 8).toString('ascii');
    assert.equal(hdr, V5_TEXPACK_MAGIC);
  } finally {
    fs.rmSync(tmpOut, { force: true });
  }
});
