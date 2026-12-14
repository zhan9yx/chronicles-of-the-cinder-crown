#!/usr/bin/env node
/**
 * @file scripts/art/atlas/bake.mjs
 * WP-04-05 Build-Time Deterministic Orthographic Voxel & Garment Atlas Baker CLI.
 *
 * Generates:
 * 1. `art/recipes/items-616-recipes.json` (616 benchmark item IconRecipes, 100% validated)
 * 2. `art/recipes/garments-140-recipes.json` (140 garment IconRecipes + explicit variant relationships, 100% validated)
 * 3. `public/art/atlas/items-00.png` .. `items-02.png` (2048x2048 RGBA8 PNG pages)
 * 4. `public/art/atlas/garments-00.png` + `public/art/atlas/garments-mask-00.png` (2048x2048 RGBA8 base + dual-channel mask pages)
 * 5. `public/art/atlas/icon-manifest.json` (IconManifest contractVersion=1)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateIconRecipe, validateTextHygiene } from '../../../src/contracts/validators.js';
import { DEFAULT_TITLE_NAVIGATION_GLYPHS } from '../../../src/assets/IconLoadPolicy.js';
import {
  VOXEL_ICON_IDS,
  VOXEL_ICON_CATALOG,
  buildVoxelIconVolume,
  resolveItemOrDishToVoxelIconId,
} from '../../../src/ui/VoxelIsometricIconRenderer.js';
import {
  BAKED_OIL_ICON_META,
  ISEKAI_POLYCHROME_ICON_META,
} from '../../../src/ui/BakedFantasyArtAtlases.js';
import {
  listAll140GarmentDescriptors,
  FASHION_DYES_36_CATALOG,
  SHARED_FASHION_PATTERN_COMPILER,
} from '../../../src/systems/WardrobeFashionAndDyeSystem3D.js';
import {
  ORTHO_BAKE_DEFAULTS,
  bakeItemVoxelVolumeTile,
  bakeGarmentDualChannelTiles,
  packTilesIntoAtlasPages,
  encodeDeterministicPngBuffer,
  computeSha256Hex,
} from './software-ortho-baker.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../..');

const TRACK1_GLYPH_PATHS = Object.freeze({
  nav_new_game: '<path d="M12 3l2.6 5.4L20 9.2l-4 3.9.9 5.6L12 16l-4.9 2.7.9-5.6-4-3.9 5.4-.8L12 3z"/>',
  nav_continue: '<path d="M8 5l11 7-11 7V5z"/>',
  nav_load_save: '<path d="M4 7h6l2 2h8v10H4V7zm8 5v5m-2.5-2.5L12 17l2.5-2.5"/>',
  nav_settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
  nav_credits: '<path d="M6 4h12v16H6V4zm3 4h6m-6 4h6m-6 4h4"/>',
  nav_quit: '<path d="M10 4H5v16h5m4-12l5 4-5 4m5-4H9"/>',
  nav_multiplayer: '<circle cx="9" cy="8" r="2.6"/><circle cx="16" cy="9" r="2.2"/><path d="M4.5 18c0-2.5 2-4.5 4.5-4.5s4.5 2 4.5 4.5M13.5 18c.2-2 1.7-3.5 3.7-3.5 1.8 0 3.3 1.3 3.6 3.5"/>',
  nav_back: '<path d="M15 6l-6 6 6 6M9 12h10"/>',
  nav_confirm: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  nav_cancel: '<path d="M6 6l12 12M18 6L6 18"/>',
  nav_close: '<path d="M6 6l12 12M18 6L6 18"/>',
  glyph_crown_crest: '<path d="M4 17l2-9 6 4 6-4 2 9H4zm0 2h16"/>',
  glyph_audio: '<path d="M5 10h4l5-4v12l-5-4H5v-4zm11.5-2.5a5 5 0 010 9m2.5-11.5a8.5 8.5 0 010 14"/>',
  glyph_display: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8m-4-4v4"/>',
  glyph_controls: '<rect x="3" y="7" width="18" height="10" rx="3"/><path d="M8 10v4m-2-2h4m5-1h.01M17 13h.01"/>',
  glyph_accessibility: '<circle cx="12" cy="5" r="2"/><path d="M5 9h14m-7 0v5m-3 6l3-6 3 6"/>',
});

function buildTrack1GlyphManifest() {
  const glyphs = {};
  for (const glyphId of DEFAULT_TITLE_NAVIGATION_GLYPHS) {
    const body = TRACK1_GLYPH_PATHS[glyphId] || '<circle cx="12" cy="12" r="7"/>';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
    glyphs[glyphId] = {
      id: glyphId,
      semantic: glyphId.replace(/^(?:nav_|glyph_)/, ''),
      category: glyphId.startsWith('nav_') ? 'navigation' : 'system',
      viewBox: 24,
      source: svg,
      spriteSymbolId: `sym_${glyphId}`,
      labelKey: `ui.glyph.${glyphId}`,
      aliases: [],
      revision: 1,
    };
  }
  return glyphs;
}

function buildItem616Recipes() {
  if (VOXEL_ICON_IDS.length !== 616) {
    throw new Error(`Expected exactly 616 VOXEL_ICON_IDS, received ${VOXEL_ICON_IDS.length}`);
  }

  const recipes = [];
  for (let i = 0; i < VOXEL_ICON_IDS.length; i += 1) {
    const itemId = VOXEL_ICON_IDS[i];
    const meta = VOXEL_ICON_CATALOG[itemId];
    if (!meta) {
      throw new Error(`Missing VOXEL_ICON_CATALOG entry for "${itemId}"`);
    }
    const recipe = {
      recipeId: `icon_item_${itemId}`,
      assetId: itemId,
      catalogIndex: i,
      category: String(meta.category || 'misc'),
      labelZh: String(meta.nameZh || itemId),
      track: 'atlas',
      projection: 'orthographic',
      geometryId: `voxel_item__${itemId}`,
      azimuthDeg: ORTHO_BAKE_DEFAULTS.azimuthDeg,
      elevationDeg: ORTHO_BAKE_DEFAULTS.elevationDeg,
      bakeResolutionPx: ORTHO_BAKE_DEFAULTS.bakeResolutionPx,
      outputSizePx: ORTHO_BAKE_DEFAULTS.outputSizePx,
      cameraFramingRatio: ORTHO_BAKE_DEFAULTS.cameraFramingRatio,
      safePaddingRatio: ORTHO_BAKE_DEFAULTS.safePaddingRatio,
      tintChannels: ['fixed'],
    };
    const check = validateIconRecipe(recipe, `items616[${i}]`);
    if (!check.ok) {
      throw new Error(`Invalid item IconRecipe for "${itemId}": ${JSON.stringify(check.errors)}`);
    }
    recipes.push(recipe);
  }
  return recipes;
}

function buildGarment140Recipes() {
  const descriptors = listAll140GarmentDescriptors();
  if (descriptors.length !== 140) {
    throw new Error(`Expected 140 garment descriptors, received ${descriptors.length}`);
  }

  const rootByGeometryId = new Map();
  const rootByArchetypeId = new Map();
  const recipes = [];

  for (let i = 0; i < descriptors.length; i += 1) {
    const desc = descriptors[i];
    const garmentId = desc.garmentId;
    const geometryId = desc.geometryId;
    const archetypeId = desc.silhouetteArchetypeId;

    let variantOf = null;
    if (rootByGeometryId.has(geometryId)) {
      variantOf = rootByGeometryId.get(geometryId);
    } else {
      rootByGeometryId.set(geometryId, garmentId);
    }

    let archetypeRootId = null;
    if (rootByArchetypeId.has(archetypeId)) {
      archetypeRootId = rootByArchetypeId.get(archetypeId);
    } else {
      rootByArchetypeId.set(archetypeId, garmentId);
    }

    const priDye = FASHION_DYES_36_CATALOG[desc.defaultPrimaryDye];
    const secDye = FASHION_DYES_36_CATALOG[desc.defaultAccentDye];

    const recipe = {
      recipeId: `icon_garment_${garmentId}`,
      assetId: garmentId,
      garmentId,
      catalogIndex: i,
      slot: desc.slotId,
      collectionId: desc.collectionId,
      labelZh: desc.nameZh,
      track: 'atlas',
      projection: 'orthographic',
      geometryId,
      archetypeId,
      isGeometryRoot: variantOf === null,
      ...(variantOf ? { variantOf } : {}),
      ...(archetypeRootId && archetypeRootId !== garmentId ? { archetypeVariantOf: archetypeRootId } : {}),
      silhouette: desc.silhouette,
      patterns: [...desc.patterns],
      hardwarePalette: desc.hardwarePalette,
      shellLayer: desc.shellLayer,
      azimuthDeg: ORTHO_BAKE_DEFAULTS.azimuthDeg,
      elevationDeg: ORTHO_BAKE_DEFAULTS.elevationDeg,
      bakeResolutionPx: ORTHO_BAKE_DEFAULTS.bakeResolutionPx,
      outputSizePx: ORTHO_BAKE_DEFAULTS.outputSizePx,
      cameraFramingRatio: ORTHO_BAKE_DEFAULTS.cameraFramingRatio,
      safePaddingRatio: ORTHO_BAKE_DEFAULTS.safePaddingRatio,
      tintChannels: ['primary', 'secondary', 'fixed'],
      primaryMaterialIds: ['cloth_primary'],
      secondaryMaterialIds: ['cloth_accent'],
      fixedMaterialIds: [`hardware_${desc.hardwarePalette}`],
      defaultPrimaryDyeId: desc.defaultPrimaryDye,
      defaultPrimaryHex: priDye ? priDye.hex : '#cbb799',
      defaultSecondaryDyeId: desc.defaultAccentDye,
      defaultSecondaryHex: secDye ? secDye.hex : '#c88a1e',
      canonicalBodyProfile: 'human_balanced_1.00',
    };

    const check = validateIconRecipe(recipe, `garments140[${i}]`);
    if (!check.ok) {
      throw new Error(`Invalid garment IconRecipe for "${garmentId}": ${JSON.stringify(check.errors)}`);
    }
    recipes.push(recipe);
  }

  return recipes;
}

function buildLegacyAliasMap(validItemSet) {
  const aliases = {};
  const metaKeys = new Set([
    ...Object.keys(BAKED_OIL_ICON_META || {}),
    ...Object.keys(ISEKAI_POLYCHROME_ICON_META || {}),
  ]);
  const sortedKeys = Array.from(metaKeys).sort();
  for (const key of sortedKeys) {
    if (validItemSet.has(key)) continue;
    const targetId = resolveItemOrDishToVoxelIconId(key);
    if (!validItemSet.has(targetId)) {
      throw new Error(`Legacy alias "${key}" resolved to unknown item "${targetId}"`);
    }
    aliases[key] = targetId;
  }
  return aliases;
}

export function runAtlasBake(options = {}) {
  const repoRoot = path.resolve(options.repoRoot || REPO_ROOT);
  const recipesDir = path.join(repoRoot, 'art', 'recipes');
  const atlasOutDir = path.join(repoRoot, 'public', 'art', 'atlas');

  fs.mkdirSync(recipesDir, { recursive: true });
  fs.mkdirSync(atlasOutDir, { recursive: true });

  const tStart = performance.now();

  // 1. Build & validate 616 item recipes and 140 garment recipes
  const itemRecipes = buildItem616Recipes();
  const garmentRecipes = buildGarment140Recipes();

  const itemsRecipesJson = JSON.stringify(
    {
      schemaVersion: 1,
      contractVersion: 1,
      renderSpec: ORTHO_BAKE_DEFAULTS,
      totalCount: itemRecipes.length,
      recipes: itemRecipes,
    },
    null,
    2
  ) + '\n';

  const garmentsRecipesJson = JSON.stringify(
    {
      schemaVersion: 1,
      contractVersion: 1,
      renderSpec: ORTHO_BAKE_DEFAULTS,
      totalCount: garmentRecipes.length,
      distinctGeometryCount: new Set(garmentRecipes.map((r) => r.geometryId)).size,
      distinctArchetypeCount: new Set(garmentRecipes.map((r) => r.archetypeId)).size,
      recipes: garmentRecipes,
    },
    null,
    2
  ) + '\n';

  const itemHygiene = validateTextHygiene(itemsRecipesJson, 'art/recipes/items-616-recipes.json');
  if (!itemHygiene.ok) {
    throw new Error(`Text hygiene failed on items-616-recipes.json: ${JSON.stringify(itemHygiene.errors)}`);
  }
  const garmentHygiene = validateTextHygiene(garmentsRecipesJson, 'art/recipes/garments-140-recipes.json');
  if (!garmentHygiene.ok) {
    throw new Error(`Text hygiene failed on garments-140-recipes.json: ${JSON.stringify(garmentHygiene.errors)}`);
  }

  fs.writeFileSync(path.join(recipesDir, 'items-616-recipes.json'), itemsRecipesJson, 'utf8');
  fs.writeFileSync(path.join(recipesDir, 'garments-140-recipes.json'), garmentsRecipesJson, 'utf8');

  // 2. Bake 616 item 128x128 orthographic tiles
  const itemTiles = [];
  for (const recipe of itemRecipes) {
    const vol = buildVoxelIconVolume(recipe.assetId);
    const baked = bakeItemVoxelVolumeTile(vol, recipe);
    if (baked.nonTransparentPixels <= 0) {
      throw new Error(`Item "${recipe.assetId}" baked an empty transparent tile`);
    }
    itemTiles.push({
      assetId: recipe.assetId,
      recipe,
      rgba: baked.rgba,
      nonTransparentPixels: baked.nonTransparentPixels,
      fillRatio: baked.fillRatio,
      voxelCount: baked.voxelCount,
    });
  }

  // 3. Bake 140 garment 128x128 BaseColor + Dual-Channel DyeMask tiles
  const descriptorsById = new Map(
    listAll140GarmentDescriptors().map((d) => [d.garmentId, d])
  );
  const garmentTiles = [];
  for (const recipe of garmentRecipes) {
    const desc = descriptorsById.get(recipe.assetId);
    const partSpecs = SHARED_FASHION_PATTERN_COMPILER.compilePrototypePartSpecs(desc);
    const baked = bakeGarmentDualChannelTiles(partSpecs, desc, recipe);
    if (baked.nonTransparentPixels <= 0) {
      throw new Error(`Garment "${recipe.assetId}" baked an empty transparent tile`);
    }
    garmentTiles.push({
      assetId: recipe.assetId,
      recipe,
      rgba: baked.rgba,
      maskRgba: baked.maskRgba,
      nonTransparentPixels: baked.nonTransparentPixels,
      fillRatio: baked.fillRatio,
      primaryMaskPixels: baked.primaryMaskPixels,
      secondaryMaskPixels: baked.secondaryMaskPixels,
      fixedHardwarePixels: baked.fixedHardwarePixels,
      triangleCount: baked.triangleCount,
    });
  }

  // 4. Pack into 2048x2048 atlas sheets with 4px gutter & 2px edge-bleed extrusion
  const packedItems = packTilesIntoAtlasPages(itemTiles, {
    pageSizePx: ORTHO_BAKE_DEFAULTS.atlasPageSizePx,
    tileSizePx: ORTHO_BAKE_DEFAULTS.outputSizePx,
    gutterPx: ORTHO_BAKE_DEFAULTS.tileGutterPx,
    pageIdPrefix: 'items',
    filePrefix: 'items',
    withMask: false,
  });

  const packedGarments = packTilesIntoAtlasPages(garmentTiles, {
    pageSizePx: ORTHO_BAKE_DEFAULTS.atlasPageSizePx,
    tileSizePx: ORTHO_BAKE_DEFAULTS.outputSizePx,
    gutterPx: ORTHO_BAKE_DEFAULTS.tileGutterPx,
    pageIdPrefix: 'garments',
    filePrefix: 'garments',
    withMask: true,
  });

  // 5. Encode deterministic 2048x2048 PNG files & build IconManifest.pages
  const pagesManifest = {};
  const writtenPngFiles = [];
  const uncompressedPageGpuBytes =
    ORTHO_BAKE_DEFAULTS.atlasPageSizePx * ORTHO_BAKE_DEFAULTS.atlasPageSizePx * 4;

  for (const p of packedItems.pages) {
    const pngBuf = encodeDeterministicPngBuffer(p.rgba, p.width, p.height);
    const sha256 = computeSha256Hex(pngBuf);
    const absPath = path.join(atlasOutDir, p.fileName);
    fs.writeFileSync(absPath, pngBuf);
    writtenPngFiles.push(`public/art/atlas/${p.fileName}`);

    pagesManifest[p.pageId] = {
      pageId: p.pageId,
      kind: 'items',
      url: `/art/atlas/${p.fileName}`,
      relativePath: `public/art/atlas/${p.fileName}`,
      width: p.width,
      height: p.height,
      format: 'png',
      estimatedBytes: uncompressedPageGpuBytes,
      compressedBytes: pngBuf.length,
      sha256,
      tileCount: p.tileCount,
    };
  }

  for (const p of packedGarments.pages) {
    const basePngBuf = encodeDeterministicPngBuffer(p.rgba, p.width, p.height);
    const baseSha256 = computeSha256Hex(basePngBuf);
    const baseAbsPath = path.join(atlasOutDir, p.fileName);
    fs.writeFileSync(baseAbsPath, basePngBuf);
    writtenPngFiles.push(`public/art/atlas/${p.fileName}`);

    const maskPngBuf = encodeDeterministicPngBuffer(p.maskRgba, p.width, p.height);
    const maskSha256 = computeSha256Hex(maskPngBuf);
    const maskAbsPath = path.join(atlasOutDir, p.maskFileName);
    fs.writeFileSync(maskAbsPath, maskPngBuf);
    writtenPngFiles.push(`public/art/atlas/${p.maskFileName}`);

    pagesManifest[p.pageId] = {
      pageId: p.pageId,
      kind: 'garments_base',
      url: `/art/atlas/${p.fileName}`,
      relativePath: `public/art/atlas/${p.fileName}`,
      maskPageId: p.maskPageId,
      maskUrl: `/art/atlas/${p.maskFileName}`,
      width: p.width,
      height: p.height,
      format: 'png',
      estimatedBytes: uncompressedPageGpuBytes,
      compressedBytes: basePngBuf.length,
      sha256: baseSha256,
      tileCount: p.tileCount,
    };

    pagesManifest[p.maskPageId] = {
      pageId: p.maskPageId,
      kind: 'garments_mask',
      url: `/art/atlas/${p.maskFileName}`,
      relativePath: `public/art/atlas/${p.maskFileName}`,
      width: p.width,
      height: p.height,
      format: 'png',
      estimatedBytes: uncompressedPageGpuBytes,
      compressedBytes: maskPngBuf.length,
      sha256: maskSha256,
      tileCount: p.tileCount,
    };
  }

  // 6. Build IconManifest.assets (616 items + 140 garments = 756 entries)
  const assetsManifest = {};
  const validItemSet = new Set();

  for (const tile of itemTiles) {
    const plc = packedItems.placements.get(tile.assetId);
    validItemSet.add(tile.assetId);
    assetsManifest[tile.assetId] = {
      assetId: tile.assetId,
      kind: 'item',
      category: tile.recipe.category,
      labelZh: tile.recipe.labelZh,
      page: plc.pageId,
      rect: plc.rect,
      geometryId: tile.recipe.geometryId,
      pivot: [0.5, 0.5],
      tintChannels: ['fixed'],
      nonTransparentPixels: tile.nonTransparentPixels,
      revision: 1,
    };
  }

  for (const tile of garmentTiles) {
    const plc = packedGarments.placements.get(tile.assetId);
    const r = tile.recipe;
    const entry = {
      assetId: tile.assetId,
      kind: 'garment',
      category: 'fashion_garment',
      labelZh: r.labelZh,
      page: plc.pageId,
      rect: plc.rect,
      maskPage: plc.maskPageId,
      maskRect: plc.rect,
      slot: r.slot,
      collectionId: r.collectionId,
      geometryId: r.geometryId,
      archetypeId: r.archetypeId,
      pivot: [0.5, 0.5],
      tintChannels: ['primary', 'secondary', 'fixed'],
      ...(r.variantOf ? { variantOf: r.variantOf } : {}),
      ...(r.archetypeVariantOf ? { archetypeVariantOf: r.archetypeVariantOf } : {}),
      hardwarePalette: r.hardwarePalette,
      defaultPrimaryDyeId: r.defaultPrimaryDyeId,
      defaultPrimaryHex: r.defaultPrimaryHex,
      defaultSecondaryDyeId: r.defaultSecondaryDyeId,
      defaultSecondaryHex: r.defaultSecondaryHex,
      nonTransparentPixels: tile.nonTransparentPixels,
      primaryMaskPixels: tile.primaryMaskPixels,
      secondaryMaskPixels: tile.secondaryMaskPixels,
      fixedHardwarePixels: tile.fixedHardwarePixels,
      revision: 1,
    };
    assetsManifest[tile.assetId] = entry;
  }

  const glyphsManifest = buildTrack1GlyphManifest();
  const aliasesManifest = buildLegacyAliasMap(validItemSet);

  const iconManifest = {
    version: 1,
    contractVersion: 1,
    renderSpec: {
      projection: ORTHO_BAKE_DEFAULTS.projection,
      azimuthDeg: ORTHO_BAKE_DEFAULTS.azimuthDeg,
      elevationDeg: ORTHO_BAKE_DEFAULTS.elevationDeg,
      bakeResolutionPx: ORTHO_BAKE_DEFAULTS.bakeResolutionPx,
      outputSizePx: ORTHO_BAKE_DEFAULTS.outputSizePx,
      tileGutterPx: ORTHO_BAKE_DEFAULTS.tileGutterPx,
      pageWidth: ORTHO_BAKE_DEFAULTS.atlasPageSizePx,
      pageHeight: ORTHO_BAKE_DEFAULTS.atlasPageSizePx,
      neutralFabricLinearRef: ORTHO_BAKE_DEFAULTS.neutralFabricLinearRef,
    },
    summary: {
      track1GlyphCount: Object.keys(glyphsManifest).length,
      itemAssetCount: itemTiles.length,
      garmentAssetCount: garmentTiles.length,
      totalAtlasAssetCount: itemTiles.length + garmentTiles.length,
      atlasPageCount: Object.keys(pagesManifest).length,
      distinctGarmentGeometries: new Set(garmentRecipes.map((r) => r.geometryId)).size,
      distinctGarmentArchetypes: new Set(garmentRecipes.map((r) => r.archetypeId)).size,
      explicitGarmentVariants: garmentRecipes.filter((r) => Boolean(r.variantOf)).length,
    },
    glyphs: glyphsManifest,
    pages: pagesManifest,
    assets: assetsManifest,
    aliases: aliasesManifest,
  };

  const manifestJson = JSON.stringify(iconManifest, null, 2) + '\n';
  const manifestHygiene = validateTextHygiene(manifestJson, 'public/art/atlas/icon-manifest.json');
  if (!manifestHygiene.ok) {
    throw new Error(`Text hygiene failed on icon-manifest.json: ${JSON.stringify(manifestHygiene.errors)}`);
  }

  const manifestPath = path.join(atlasOutDir, 'icon-manifest.json');
  fs.writeFileSync(manifestPath, manifestJson, 'utf8');

  const elapsedMs = Number((performance.now() - tStart).toFixed(1));
  return {
    ok: true,
    elapsedMs,
    itemCount: itemTiles.length,
    garmentCount: garmentTiles.length,
    pageCount: Object.keys(pagesManifest).length,
    writtenPngFiles,
    manifestPath: 'public/art/atlas/icon-manifest.json',
  };
}

const isDirectCli =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectCli) {
  const result = runAtlasBake();
  console.log(
    `[WP-04-05 bake] Baked ${result.itemCount} items + ${result.garmentCount} garments across ${result.pageCount} 2048x2048 PNG pages in ${result.elapsedMs}ms`
  );
}
