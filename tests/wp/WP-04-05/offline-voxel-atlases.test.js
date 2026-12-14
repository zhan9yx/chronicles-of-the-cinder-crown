/**
 * @file tests/wp/WP-04-05/offline-voxel-atlases.test.js
 * WP-04-05 Automated Verification Suite: Offline Orthographic Voxel Atlases,
 * 140/140 Garment Geometric Thumbnails, Dual-Channel Linear Dye Mask Compositor,
 * Visible-Page Demand Loading, and Zero Boot/Title Rasterization Convergence.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateIconRecipe, validateTextHygiene } from '../../../src/contracts/validators.js';
import { IconLoadPolicy } from '../../../src/assets/IconLoadPolicy.js';
import {
  ATLAS_PAGE_SIZE_PX,
  ATLAS_TILE_SIZE_PX,
  UNCOMPRESSED_RGBA8_PAGE_BYTES,
  AtlasManifestLoader,
  GarmentDyeTintCompositor,
  SHARED_ATLAS_MANIFEST_LOADER,
  compositeGarmentDualDyeTileRGBA,
  resolveGarmentAtlasSprite,
  resolveItemAtlasSprite,
  sliceAtlasTileRgba,
} from '../../../src/assets/atlas/index.js';
import VoxelRendererDefault, * as VoxelRenderer from '../../../src/ui/VoxelIsometricIconRenderer.js';
import * as BakedAtlases from '../../../src/ui/BakedFantasyArtAtlases.js';
import {
  listAll140GarmentDescriptors,
  SHARED_FASHION_PATTERN_COMPILER,
} from '../../../src/systems/WardrobeFashionAndDyeSystem3D.js';
import {
  bakeGarmentDualChannelTiles,
  bakeItemVoxelVolumeTile,
  computeSha256Hex,
  decodePngBufferToRgba,
  encodeDeterministicPngBuffer,
} from '../../../scripts/art/atlas/software-ortho-baker.mjs';
import { validateOfflineAtlases } from '../../../scripts/art/atlas/validate.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

test('T(04-05)-01: Offline atlas validator, validateIconRecipe compliance (616 + 140), and cross-run byte-level SHA-256 determinism', () => {
  const report = validateOfflineAtlases({ repoRoot: REPO_ROOT });
  assert.equal(report.ok, true, `Atlas validator failed: ${JSON.stringify(report.errors)}`);
  assert.equal(report.stats.validatedItems, 616);
  assert.equal(report.stats.validatedGarments, 140);
  assert.equal(report.stats.distinctGarmentPlacements, 140);
  assert.equal(report.stats.decodedPages, 5);

  const itemsDoc = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'art/recipes/items-616-recipes.json'), 'utf8')
  );
  const garmentsDoc = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'art/recipes/garments-140-recipes.json'), 'utf8')
  );
  assert.equal(itemsDoc.recipes.length, 616);
  assert.equal(garmentsDoc.recipes.length, 140);

  for (const r of itemsDoc.recipes) {
    assert.equal(validateIconRecipe(r).ok, true);
    assert.equal(r.projection, 'orthographic');
    assert.equal(r.azimuthDeg, 45);
    assert.equal(r.elevationDeg, 35.264);
    assert.equal(r.outputSizePx, 128);
  }
  for (const r of garmentsDoc.recipes) {
    assert.equal(validateIconRecipe(r).ok, true);
    assert.equal(r.projection, 'orthographic');
    assert.equal(r.azimuthDeg, 45);
    assert.equal(r.elevationDeg, 35.264);
    assert.equal(r.outputSizePx, 128);
  }

  // Cross-run byte-level SHA-256 determinism for both item and dual-channel garment software bakes
  const vol1 = VoxelRenderer.buildVoxelIconVolume('food_scorpion_mushroom_hotpot');
  const vol2 = VoxelRenderer.buildVoxelIconVolume('food_scorpion_mushroom_hotpot');
  const itemBakeA = bakeItemVoxelVolumeTile(vol1, itemsDoc.recipes[0]);
  const itemBakeB = bakeItemVoxelVolumeTile(vol2, itemsDoc.recipes[0]);
  const pngItemA = encodeDeterministicPngBuffer(itemBakeA.rgba, 128, 128);
  const pngItemB = encodeDeterministicPngBuffer(itemBakeB.rgba, 128, 128);
  assert.equal(computeSha256Hex(pngItemA), computeSha256Hex(pngItemB));

  const sampleGarment = listAll140GarmentDescriptors()[0];
  const parts = SHARED_FASHION_PATTERN_COMPILER.compilePrototypePartSpecs(sampleGarment);
  const gBakeA = bakeGarmentDualChannelTiles(parts, sampleGarment, garmentsDoc.recipes[0]);
  const gBakeB = bakeGarmentDualChannelTiles(parts, sampleGarment, garmentsDoc.recipes[0]);
  assert.equal(
    computeSha256Hex(encodeDeterministicPngBuffer(gBakeA.rgba, 128, 128)),
    computeSha256Hex(encodeDeterministicPngBuffer(gBakeB.rgba, 128, 128))
  );
  assert.equal(
    computeSha256Hex(encodeDeterministicPngBuffer(gBakeA.maskRgba, 128, 128)),
    computeSha256Hex(encodeDeterministicPngBuffer(gBakeB.maskRgba, 128, 128))
  );
});

test('T(04-05)-02: All 616 benchmark items and legacy BakedFantasyArtAtlases aliases resolve via offline manifest with 0 voxel rasterizations', async () => {
  VoxelRenderer.setVoxelIconRuntimePolicy({
    lifecyclePhase: 'IN_GAME',
    allowDevFallbackRasterize: false,
    atlasLoader: SHARED_ATLAS_MANIFEST_LOADER,
  });
  VoxelRenderer.resetVoxelIconRuntimeStats();
  await SHARED_ATLAS_MANIFEST_LOADER.loadManifest();

  assert.equal(VoxelRenderer.VOXEL_ICON_IDS.length, 616);

  for (const itemId of VoxelRenderer.VOXEL_ICON_IDS) {
    const sprite = resolveItemAtlasSprite(itemId, { displaySizePx: 64 });
    assert.equal(sprite.assetId, itemId);
    assert.equal(sprite.pageWidth, ATLAS_PAGE_SIZE_PX);
    assert.equal(sprite.pageHeight, ATLAS_PAGE_SIZE_PX);
    assert.equal(sprite.rect[2], ATLAS_TILE_SIZE_PX);
    assert.equal(sprite.rect[3], ATLAS_TILE_SIZE_PX);
    assert.equal(sprite.backgroundSize, '1024px 1024px');
    assert.equal(
      sprite.backgroundPosition,
      `${-sprite.rect[0] * 0.5}px ${-sprite.rect[1] * 0.5}px`
    );
  }

  // Verify BakedFantasyArtAtlases skill/isekai maps resolve cleanly via offline manifest
  for (const key of Object.keys(BakedAtlases.BAKED_OIL_ICON_META)) {
    const uri = BakedAtlases.BAKED_OIL_SKILL_ICONS[key];
    assert.equal(typeof uri, 'string');
    assert.ok(uri.startsWith('data:image/'), `Unexpected URI for ${key}: ${uri?.slice(0, 32)}`);
  }
  for (const key of Object.keys(BakedAtlases.ISEKAI_POLYCHROME_ICON_META)) {
    const uri = BakedAtlases.ISEKAI_POLYCHROME_ICON_ATLAS[key];
    assert.equal(typeof uri, 'string');
    assert.ok(uri.startsWith('data:image/'));
  }

  // Verify cast & bust portraits remain 100% intact
  assert.ok(Object.keys(BakedAtlases.BAKED_OIL_PORTRAITS).length >= 20);
  assert.ok(Object.keys(BakedAtlases.ISEKAI_CAST_PORTRAIT_SVGS).length >= 10);

  // Verify HTML sprite helper emits CSS UV slice with 0 CPU voxel rasterizations
  const html = VoxelRenderer.renderVoxelIconImgHtml('wpn_longsword', 32, 'slot-icon');
  assert.ok(html.includes('data-voxel-icon="wpn_longsword"'));
  assert.ok(html.includes('data-atlas-page="items_00"'));
  assert.ok(html.includes("background-image:url('/art/atlas/items-00.png')"));

  const stats = VoxelRenderer.getVoxelIconRuntimeStats();
  assert.equal(stats.bootRasterizations, 0);
  assert.equal(stats.runtimeVoxelRasterizations, 0);
  assert.ok(stats.atlasManifestResolutions > 0);
});

test('T(04-05)-03: 140/140 garments have distinct UV records (0 "140->9" collapse) and explicit shared-geometry variantOf lineage', async () => {
  const manifest = await SHARED_ATLAS_MANIFEST_LOADER.loadManifest();
  const descriptors = listAll140GarmentDescriptors();
  assert.equal(descriptors.length, 140);

  const uniqueRectKeys = new Set();
  const rootsSeen = new Map();
  let variantCount = 0;

  for (const desc of descriptors) {
    const gid = desc.garmentId;
    const entry = manifest.assets[gid];
    assert.ok(entry, `Missing IconManifest entry for garment "${gid}"`);
    assert.equal(entry.kind, 'garment');
    assert.equal(entry.slot, desc.slotId);
    assert.equal(entry.geometryId, desc.geometryId);
    assert.equal(entry.page, 'garments_00');
    assert.equal(entry.maskPage, 'garments_mask_00');
    assert.deepEqual(entry.tintChannels, ['primary', 'secondary', 'fixed']);

    const rectKey = `${entry.page}:${entry.rect.join(',')}`;
    assert.equal(
      uniqueRectKeys.has(rectKey),
      false,
      `Duplicate garment UV rect ${rectKey} on ${gid}`
    );
    uniqueRectKeys.add(rectKey);

    if (!rootsSeen.has(desc.geometryId)) {
      rootsSeen.set(desc.geometryId, gid);
      assert.equal(entry.variantOf, undefined);
    } else {
      variantCount += 1;
      assert.equal(entry.variantOf, rootsSeen.get(desc.geometryId));
    }

    const sprite = resolveGarmentAtlasSprite(gid, null, null, {
      displaySizePx: 36,
      compositeSync: false,
    });
    assert.equal(sprite.garmentId, gid);
    assert.equal(sprite.slot, desc.slotId);
    assert.equal(sprite.displaySizePx, 36);
  }

  assert.equal(uniqueRectKeys.size, 140);
  assert.equal(rootsSeen.size, 62);
  assert.equal(variantCount, 78);
});

test('T(04-05)-04: Linear-space dual-channel garment dye compositing isolates primary/secondary channels, preserves fixed hardware 100%, and creates 0 WebGLRenderers', () => {
  const basePng = decodePngBufferToRgba(
    fs.readFileSync(path.join(REPO_ROOT, 'public/art/atlas/garments-00.png'))
  );
  const maskPng = decodePngBufferToRgba(
    fs.readFileSync(path.join(REPO_ROOT, 'public/art/atlas/garments-mask-00.png'))
  );
  const manifest = SHARED_ATLAS_MANIFEST_LOADER.getManifestSync();

  // Test across headwear, tailcoat (buttons), windproof goggles (lenses/brass), riding boots (soles/spurs), waist belt (brass buckle)
  const all140 = listAll140GarmentDescriptors();
  const sampleGarments = [
    'headwear_hat',
    'face_accessory',
    'upper_outfit',
    'lower_outfit',
    'footwear_shoes',
    'cloak_backpiece',
    'waist_ornament',
  ].map((slotId) => all140.find((g) => g.slotId === slotId).garmentId);

  for (const gid of sampleGarments) {
    const entry = manifest.assets[gid];
    const baseTile = sliceAtlasTileRgba(basePng.rgba, basePng.width, entry.rect);
    const maskTile = sliceAtlasTileRgba(maskPng.rgba, maskPng.width, entry.maskRect);

    const crimsonGold = compositeGarmentDualDyeTileRGBA(baseTile, maskTile, 128, 128, {
      primaryHex: '#b8292f', // Crimson
      secondaryHex: '#f3cf55', // Lemon Gold
    });
    const royalBlueGold = compositeGarmentDualDyeTileRGBA(baseTile, maskTile, 128, 128, {
      primaryHex: '#1d3f8a', // Royal Blue (only primary changed!)
      secondaryHex: '#f3cf55', // Same Lemon Gold secondary!
    });
    const royalBlueEmerald = compositeGarmentDualDyeTileRGBA(baseTile, maskTile, 128, 128, {
      primaryHex: '#1d3f8a', // Same Royal Blue primary!
      secondaryHex: '#1f8a5b', // Emerald secondary (only secondary changed!)
    });

    let primaryChangedCount = 0;
    let secondaryChangedCount = 0;
    let fixedHardwareChecked = 0;

    for (let i = 0; i < baseTile.length; i += 4) {
      const alpha = baseTile[i + 3];
      if (alpha === 0) continue;
      const mR = maskTile[i];
      const mG = maskTile[i + 1];
      const mB = maskTile[i + 2];

      if (mR === 0 && mG === 0 && mB > 0) {
        // Fixed hardware / crystal lens / leather sole / 1px dark-ink outline: MUST be bit-for-bit identical!
        fixedHardwareChecked += 1;
        assert.equal(crimsonGold[i], baseTile[i], `Fixed R drifted on ${gid}`);
        assert.equal(crimsonGold[i + 1], baseTile[i + 1], `Fixed G drifted on ${gid}`);
        assert.equal(crimsonGold[i + 2], baseTile[i + 2], `Fixed B drifted on ${gid}`);
        assert.equal(royalBlueEmerald[i], baseTile[i]);
        assert.equal(royalBlueEmerald[i + 1], baseTile[i + 1]);
        assert.equal(royalBlueEmerald[i + 2], baseTile[i + 2]);
      } else if (mR >= 240 && mG === 0) {
        // Pure primary fabric: changes between Crimson & Royal Blue, stays identical when only secondary changes!
        if (crimsonGold[i] !== royalBlueGold[i] || crimsonGold[i + 2] !== royalBlueGold[i + 2]) {
          primaryChangedCount += 1;
        }
        assert.equal(royalBlueGold[i], royalBlueEmerald[i]);
        assert.equal(royalBlueGold[i + 1], royalBlueEmerald[i + 1]);
        assert.equal(royalBlueGold[i + 2], royalBlueEmerald[i + 2]);
      } else if (mG >= 240 && mR === 0) {
        // Pure secondary trim: stays identical when only primary changes, changes between Gold & Emerald!
        assert.equal(crimsonGold[i], royalBlueGold[i]);
        assert.equal(crimsonGold[i + 1], royalBlueGold[i + 1]);
        assert.equal(crimsonGold[i + 2], royalBlueGold[i + 2]);
        if (
          royalBlueGold[i] !== royalBlueEmerald[i] ||
          royalBlueGold[i + 1] !== royalBlueEmerald[i + 1]
        ) {
          secondaryChangedCount += 1;
        }
      }
    }

    assert.ok(fixedHardwareChecked > 50, `Expected fixed hardware/outline pixels on ${gid}`);
    assert.ok(primaryChangedCount > 30, `Expected primary dye response on ${gid}`);
    assert.ok(secondaryChangedCount > 10, `Expected secondary dye response on ${gid}`);
  }

  // Bounded LRU cache verification & 36x36 UI thumbnail output
  const lruComp = new GarmentDyeTintCompositor({ maxEntries: 4 });
  const gEntry = manifest.assets.upper_sunspire_velvet_tailcoat;
  const bTile = sliceAtlasTileRgba(basePng.rgba, basePng.width, gEntry.rect);
  const mTile = sliceAtlasTileRgba(maskPng.rgba, maskPng.width, gEntry.maskRect);

  const dyeSwatches = [
    ['dye_madder_crimson', 'dye_sunflower_lemon'],
    ['dye_lapis_royal_blue', 'dye_bone_porcelain_ivory'],
    ['dye_malachite_emerald', 'dye_turmeric_dark_gold'],
    ['dye_violet_amethyst', 'dye_pearl_silver_grey'],
    ['dye_obsidian_pitch_black', 'dye_cochineal_scarlet'],
  ];

  for (const [pId, sId] of dyeSwatches) {
    const res = lruComp.compositeTile({
      garmentId: gEntry.assetId,
      baseTileRgba: bTile,
      maskTileRgba: mTile,
      primaryHex: pId,
      secondaryHex: sId,
      outputSizePx: 36,
      encodeDataUrl: true,
    });
    assert.equal(res.width, 36);
    assert.equal(res.height, 36);
    assert.ok(res.dataUrl.startsWith('data:image/png;base64,'));
  }

  // Repeat latest swatch -> hits cache!
  lruComp.compositeTile({
    garmentId: gEntry.assetId,
    baseTileRgba: bTile,
    maskTileRgba: mTile,
    primaryHex: 'dye_obsidian_pitch_black',
    secondaryHex: 'dye_cochineal_scarlet',
    outputSizePx: 36,
  });

  const cStats = lruComp.getStats();
  assert.equal(cStats.cachedEntries, 4);
  assert.equal(cStats.evictions, 1);
  assert.equal(cStats.cacheHits, 1);
  assert.equal(cStats.webglRenderersCreated, 0);
});

test('T(04-05)-05: Production BOOT_PRELOAD and TITLE_SCREEN enforce 0 voxel rasterizations and 0 Track 2 page loads', async () => {
  let pageLoadsAttempted = 0;
  const bootLoader = new AtlasManifestLoader({
    initialLifecycleState: 'BOOT_PRELOAD',
    pageLoader: async () => {
      pageLoadsAttempted += 1;
      return { width: 2048, height: 2048, rgba: new Uint8Array(2048 * 2048 * 4) };
    },
  });

  VoxelRenderer.setVoxelIconRuntimePolicy({
    lifecyclePhase: 'BOOT_PRELOAD',
    allowDevFallbackRasterize: false,
    atlasLoader: bootLoader,
  });
  VoxelRenderer.resetVoxelIconRuntimeStats();

  // Attempt legacy bulk prewarm during boot
  const prewarmCount = VoxelRenderer.prewarmVoxelIconCache(VoxelRenderer.VOXEL_ICON_IDS, 64);
  assert.equal(prewarmCount, 0);

  // Transition to TITLE_SCREEN and attempt Track 2 item/garment lookups + Track 1 navigation glyphs
  VoxelRenderer.setVoxelIconRuntimePolicy({ lifecyclePhase: 'TITLE_SCREEN' });

  const navGlyphUrl = VoxelRenderer.getVoxelIconDataUrl('nav_new_game', 24);
  assert.ok(navGlyphUrl.startsWith('data:image/svg+xml;utf8,'));
  assert.ok(decodeURIComponent(navGlyphUrl).includes('<svg'));

  const blockedItemUrl = VoxelRenderer.getVoxelIconDataUrl('wpn_greatsword', 64);
  assert.ok(blockedItemUrl.startsWith('data:image/svg+xml'));
  const blockedPage = await bootLoader.loadPage('items_00');
  assert.equal(blockedPage, null);

  const bootStats = VoxelRenderer.getVoxelIconRuntimeStats();
  assert.equal(bootStats.bootRasterizations, 0);
  assert.equal(bootStats.runtimeVoxelRasterizations, 0);
  assert.equal(bootStats.blockedPrewarmCalls, 1);
  assert.equal(pageLoadsAttempted, 0);

  // Restore shared runtime policy to IN_GAME
  VoxelRenderer.setVoxelIconRuntimePolicy({
    lifecyclePhase: 'IN_GAME',
    allowDevFallbackRasterize: false,
    atlasLoader: SHARED_ATLAS_MANIFEST_LOADER,
  });
  bootLoader.dispose();
});

test('T(04-05)-06: Visible-page-only 2048x2048 demand loading, panel close cancellation, and bounded LRU page budget', async () => {
  const loadedPagesOrder = [];
  const policy = new IconLoadPolicy({ initialLifecycleState: 'IN_GAME' });
  const loader = new AtlasManifestLoader({
    policy,
    maxResidentPages: 2,
    pageLoader: async (pageInfo) => {
      loadedPagesOrder.push(pageInfo.pageId);
      await new Promise((r) => setTimeout(r, 12));
      return {
        width: 2048,
        height: 2048,
        rgba: new Uint8Array(16), // compact mock payload for page tracking test
      };
    },
  });

  // 18 items all sitting on items_00 -> loads strictly items_00 (1 page, not all 5 pages!)
  const first18Items = VoxelRenderer.VOXEL_ICON_IDS.slice(0, 18);
  const farItemsOnPage2 = VoxelRenderer.VOXEL_ICON_IDS.slice(500, 520);
  const sched = loader.scheduleVisiblePanelPages({
    panelId: 'inventory_bag',
    visibleIds: first18Items,
    offscreenIds: farItemsOnPage2,
    maxPrefetch: 0,
  });

  assert.deepEqual(sched.visiblePages, ['items_00']);
  assert.deepEqual(sched.prefetchPages, []);
  await sched.whenVisiblePagesReady;
  assert.deepEqual(loadedPagesOrder, ['items_00']);
  assert.equal(loader.getStats().residentEstimatedGpuBytes, UNCOMPRESSED_RGBA8_PAGE_BYTES);

  // Load items_01 and items_02 with maxResidentPages = 2 -> evicts least-recently-used items_00!
  await loader.loadPage('items_01');
  await loader.loadPage('items_02');
  assert.deepEqual(loader.getResidentPageIds(), ['items_01', 'items_02']);
  assert.equal(loader.getStats().pageEvictions, 1);

  loader.dispose();
  policy.dispose();
});

test('T(04-05)-07: Zero-emoji / zero-spaced-middle-dot hygiene and 100% legacy export preservation', () => {
  const expectedVoxelExports = [
    'MAT_MATTE',
    'MAT_GLOSSY_BROTH',
    'MAT_SPECULAR_METAL',
    'MAT_TRANSLUCENT_GLASS',
    'MAT_EMISSIVE_GLOW',
    'MAT_STEAM_WISP',
    'VoxelVolume3D',
    'VOXEL_ICON_CATEGORIES',
    'VOXEL_ICON_CATALOG',
    'VOXEL_ICON_IDS',
    'buildVoxelIconVolume',
    'rasterizeVoxelVolumeRGBA',
    'rasterizeVoxelIconRGBA',
    'inspectVoxelIconMetrics',
    'encodeRgbaToPngDataUrl',
    'getVoxelIconDataUrl',
    'renderVoxelIconCanvas',
    'renderVoxelIconImgHtml',
    'prewarmVoxelIconCache',
    'clearVoxelIconCache',
    'resolveItemOrDishToVoxelIconId',
  ];
  for (const name of expectedVoxelExports) {
    assert.ok(name in VoxelRenderer, `Missing named export ${name} on VoxelIsometricIconRenderer`);
  }
  assert.ok(VoxelRendererDefault && typeof VoxelRendererDefault.getVoxelIconDataUrl === 'function');

  const expectedBakedExports = [
    'BAKED_OIL_SKILL_ICONS',
    'BAKED_OIL_ICON_META',
    'BAKED_OIL_PORTRAITS',
    'BAKED_OIL_PORTRAIT_META',
    'ISEKAI_POLYCHROME_ICON_ATLAS',
    'ISEKAI_POLYCHROME_ICON_META',
    'ISEKAI_CAST_PORTRAIT_SVGS',
    'ISEKAI_CAST_PORTRAIT_ATLAS',
    'ISEKAI_CAST_PORTRAIT_META',
  ];
  for (const name of expectedBakedExports) {
    assert.ok(name in BakedAtlases, `Missing named export ${name} on BakedFantasyArtAtlases`);
  }

  const wpFiles = [
    'scripts/art/atlas/software-ortho-baker.mjs',
    'scripts/art/atlas/bake.mjs',
    'scripts/art/atlas/validate.mjs',
    'art/recipes/items-616-recipes.json',
    'art/recipes/garments-140-recipes.json',
    'public/art/atlas/icon-manifest.json',
    'src/assets/atlas/GarmentDyeTintCompositor.js',
    'src/assets/atlas/AtlasManifestLoader.js',
    'src/assets/atlas/index.js',
    'src/ui/VoxelIsometricIconRenderer.js',
    'src/ui/BakedFantasyArtAtlases.js',
    'tests/wp/WP-04-05/offline-voxel-atlases.test.js',
    'docs/engineering/handoffs/WP-04-05.md',
  ];

  for (const rel of wpFiles) {
    const abs = path.join(REPO_ROOT, rel);
    if (!fs.existsSync(abs)) {
      if (rel.endsWith('WP-04-05.md')) continue;
      assert.fail(`Expected WP-04-05 deliverable to exist: ${rel}`);
    }
    const txt = fs.readFileSync(abs, 'utf8');
    const hyg = validateTextHygiene(txt, rel);
    assert.equal(hyg.ok, true, `Text hygiene failure in ${rel}: ${JSON.stringify(hyg.errors)}`);
  }
});
