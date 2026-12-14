#!/usr/bin/env node
/**
 * @file scripts/art/atlas/validate.mjs
 * WP-04-05 Build-Time Offline Voxel Atlas, Garment Dye Mask & IconManifest Validator.
 *
 * Audits:
 * 1. Recipe completeness & `validateIconRecipe` compliance across all 616 items and 140 garments.
 * 2. `public/art/atlas/icon-manifest.json` contractVersion=1 conformance, UV rect bounds,
 *    zero overlapping tiles per page, 140/140 distinct garment rects (0 "140->9" collapse),
 *    explicit `variantOf` shared-geometry lineage, and zero 181,440 pre-baked dye explosion.
 * 3. Physical 2048x2048 PNG files on disk: PNG signature, IHDR 2048x2048 RGBA8 dimensions,
 *    SHA-256 integrity, and decompressed pixel-level non-empty content across all 756 tiles + 140 masks.
 * 4. Text hygiene (zero Unicode Emoji, zero spaced middle-dots).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateIconRecipe, validateTextHygiene } from '../../../src/contracts/validators.js';
import { VOXEL_ICON_IDS } from '../../../src/ui/VoxelIsometricIconRenderer.js';
import { listAll140GarmentDescriptors } from '../../../src/systems/WardrobeFashionAndDyeSystem3D.js';
import { decodePngBufferToRgba, computeSha256Hex } from './software-ortho-baker.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../..');

function rectsOverlap(a, b) {
  const [ax, ay, aw, ah] = a;
  const [bx, by, bw, bh] = b;
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function inspectTilePixels(pageRgba, pageWidth, rect) {
  const [rx, ry, rw, rh] = rect;
  let nonTransparent = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  const lumBuckets = new Set();

  for (let dy = 0; dy < rh; dy += 1) {
    const rowOff = ((ry + dy) * pageWidth + rx) * 4;
    for (let dx = 0; dx < rw; dx += 1) {
      const i = rowOff + dx * 4;
      const a = pageRgba[i + 3];
      if (a > 0) {
        nonTransparent += 1;
        const r = pageRgba[i];
        const g = pageRgba[i + 1];
        const b = pageRgba[i + 2];
        sumR += r;
        sumG += g;
        sumB += b;
        if (a >= 40) {
          lumBuckets.add(Math.round((r * 0.299 + g * 0.587 + b * 0.114) / 12));
        }
      }
    }
  }

  return {
    nonTransparent,
    lumBucketsCount: lumBuckets.size,
    sumR,
    sumG,
    sumB,
  };
}

export function validateOfflineAtlases(options = {}) {
  const repoRoot = path.resolve(options.repoRoot || REPO_ROOT);
  const errors = [];

  const itemsRecipesPath = path.join(repoRoot, 'art', 'recipes', 'items-616-recipes.json');
  const garmentsRecipesPath = path.join(repoRoot, 'art', 'recipes', 'garments-140-recipes.json');
  const manifestPath = path.join(repoRoot, 'public', 'art', 'atlas', 'icon-manifest.json');

  for (const reqPath of [itemsRecipesPath, garmentsRecipesPath, manifestPath]) {
    if (!fs.existsSync(reqPath)) {
      errors.push(`Missing required artifact: ${path.relative(repoRoot, reqPath)}`);
    }
  }
  if (errors.length > 0) {
    return { ok: false, errors };
  }

  // 1. Validate recipe files & text hygiene
  const rawItemsJson = fs.readFileSync(itemsRecipesPath, 'utf8');
  const rawGarmentsJson = fs.readFileSync(garmentsRecipesPath, 'utf8');
  const rawManifestJson = fs.readFileSync(manifestPath, 'utf8');

  for (const [label, content] of [
    ['art/recipes/items-616-recipes.json', rawItemsJson],
    ['art/recipes/garments-140-recipes.json', rawGarmentsJson],
    ['public/art/atlas/icon-manifest.json', rawManifestJson],
  ]) {
    const hyg = validateTextHygiene(content, label);
    if (!hyg.ok) {
      errors.push(`Text hygiene violation in ${label}: ${JSON.stringify(hyg.errors)}`);
    }
  }

  const itemsDoc = JSON.parse(rawItemsJson);
  const garmentsDoc = JSON.parse(rawGarmentsJson);
  const manifest = JSON.parse(rawManifestJson);

  // Check 616 item recipes
  const itemRecipes = Array.isArray(itemsDoc.recipes) ? itemsDoc.recipes : [];
  if (itemRecipes.length !== 616) {
    errors.push(`Expected 616 item recipes, found ${itemRecipes.length}`);
  }
  const itemRecipeIds = new Set();
  for (let i = 0; i < itemRecipes.length; i += 1) {
    const r = itemRecipes[i];
    itemRecipeIds.add(r.assetId);
    const v = validateIconRecipe(r, `items[${i}]`);
    if (!v.ok) {
      errors.push(`Invalid item recipe ${r.assetId}: ${JSON.stringify(v.errors)}`);
    }
    if (r.azimuthDeg !== 45 || Math.abs(r.elevationDeg - 35.264) > 0.01) {
      errors.push(`Item recipe ${r.assetId} violates unified 45 / 35.264 deg orthographic camera`);
    }
  }
  for (const expectedId of VOXEL_ICON_IDS) {
    if (!itemRecipeIds.has(expectedId)) {
      errors.push(`Benchmark item ID "${expectedId}" missing from items-616-recipes.json`);
    }
  }

  // Check 140 garment recipes & variant relationships
  const expectedGarments = listAll140GarmentDescriptors();
  const garmentRecipes = Array.isArray(garmentsDoc.recipes) ? garmentsDoc.recipes : [];
  if (garmentRecipes.length !== 140) {
    errors.push(`Expected 140 garment recipes, found ${garmentRecipes.length}`);
  }
  const garmentRecipeById = new Map();
  for (let i = 0; i < garmentRecipes.length; i += 1) {
    const r = garmentRecipes[i];
    garmentRecipeById.set(r.assetId, r);
    const v = validateIconRecipe(r, `garments[${i}]`);
    if (!v.ok) {
      errors.push(`Invalid garment recipe ${r.assetId}: ${JSON.stringify(v.errors)}`);
    }
  }
  for (const desc of expectedGarments) {
    if (!garmentRecipeById.has(desc.garmentId)) {
      errors.push(`Garment ID "${desc.garmentId}" missing from garments-140-recipes.json`);
    }
  }

  // Verify shared geometryId variant lineage
  const seenGeometryRoots = new Map();
  for (const r of garmentRecipes) {
    if (!seenGeometryRoots.has(r.geometryId)) {
      seenGeometryRoots.set(r.geometryId, r.assetId);
    } else if (!r.variantOf) {
      errors.push(
        `Garment "${r.assetId}" shares geometryId "${r.geometryId}" with "${seenGeometryRoots.get(r.geometryId)}" but lacks explicit variantOf`
      );
    } else {
      const rootRecipe = garmentRecipeById.get(r.variantOf);
      if (!rootRecipe || rootRecipe.geometryId !== r.geometryId) {
        errors.push(`Garment "${r.assetId}" has invalid variantOf="${r.variantOf}"`);
      }
    }
  }

  // 2. Validate IconManifest structure & anti-explosion budget
  if (manifest.contractVersion !== 1) {
    errors.push(`Expected manifest.contractVersion === 1, got ${manifest.contractVersion}`);
  }
  const pageEntries = Object.values(manifest.pages || {});
  if (pageEntries.length === 0 || pageEntries.length > 10) {
    errors.push(
      `Expected compact paginated atlas (1..10 pages, zero 181,440 dye explosion), found ${pageEntries.length} pages`
    );
  }

  // 3. Decode all physical 2048x2048 PNG files & verify SHA-256 + IHDR
  const decodedPages = new Map();
  for (const pageInfo of pageEntries) {
    const relPath = pageInfo.relativePath || `public${pageInfo.url}`;
    const absPng = path.join(repoRoot, relPath);
    if (!fs.existsSync(absPng)) {
      errors.push(`Missing atlas PNG file on disk: ${relPath}`);
      continue;
    }
    const buf = fs.readFileSync(absPng);
    const sha = computeSha256Hex(buf);
    if (pageInfo.sha256 && sha !== pageInfo.sha256) {
      errors.push(`SHA-256 mismatch on ${relPath}: expected ${pageInfo.sha256}, got ${sha}`);
    }
    if (pageInfo.compressedBytes && buf.length !== pageInfo.compressedBytes) {
      errors.push(`Byte size mismatch on ${relPath}: expected ${pageInfo.compressedBytes}, got ${buf.length}`);
    }
    const decoded = decodePngBufferToRgba(buf);
    if (decoded.width !== 2048 || decoded.height !== 2048) {
      errors.push(`Atlas page ${relPath} must be 2048x2048, got ${decoded.width}x${decoded.height}`);
    }
    decodedPages.set(pageInfo.pageId, decoded);
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  // 4. Verify every single one of the 616 items + 140 garments in manifest.assets
  const rectsByPage = new Map();
  const garmentPlacementKeys = new Set();

  for (const itemId of VOXEL_ICON_IDS) {
    const entry = manifest.assets?.[itemId];
    if (!entry) {
      errors.push(`Item "${itemId}" missing from icon-manifest.json assets`);
      continue;
    }
    const page = decodedPages.get(entry.page);
    if (!page) {
      errors.push(`Item "${itemId}" references missing page "${entry.page}"`);
      continue;
    }
    const [rx, ry, rw, rh] = entry.rect || [];
    if (rx < 0 || ry < 0 || rw !== 128 || rh !== 128 || rx + rw > 2048 || ry + rh > 2048) {
      errors.push(`Item "${itemId}" has out-of-bounds rect ${JSON.stringify(entry.rect)}`);
      continue;
    }

    if (!rectsByPage.has(entry.page)) rectsByPage.set(entry.page, []);
    const existingRects = rectsByPage.get(entry.page);
    for (const prev of existingRects) {
      if (rectsOverlap(prev.rect, entry.rect)) {
        errors.push(`UV overlap on page "${entry.page}" between "${prev.assetId}" and "${itemId}"`);
      }
    }
    existingRects.push({ assetId: itemId, rect: entry.rect });

    const pxStats = inspectTilePixels(page.rgba, page.width, entry.rect);
    if (pxStats.nonTransparent < 150) {
      errors.push(`Item "${itemId}" tile has too few visible pixels (${pxStats.nonTransparent})`);
    }
    if (pxStats.lumBucketsCount < 3) {
      errors.push(`Item "${itemId}" tile lacks 3D shading luminance diversity (${pxStats.lumBucketsCount})`);
    }
  }

  for (const desc of expectedGarments) {
    const gid = desc.garmentId;
    const entry = manifest.assets?.[gid];
    if (!entry) {
      errors.push(`Garment "${gid}" missing from icon-manifest.json assets`);
      continue;
    }
    if (entry.slot !== desc.slotId) {
      errors.push(`Garment "${gid}" slot mismatch: manifest=${entry.slot} vs descriptor=${desc.slotId}`);
    }
    if (entry.geometryId !== desc.geometryId) {
      errors.push(`Garment "${gid}" geometryId mismatch: manifest=${entry.geometryId} vs descriptor=${desc.geometryId}`);
    }

    const basePage = decodedPages.get(entry.page);
    const maskPage = decodedPages.get(entry.maskPage);
    if (!basePage || !maskPage) {
      errors.push(`Garment "${gid}" missing basePage="${entry.page}" or maskPage="${entry.maskPage}"`);
      continue;
    }

    const [rx, ry, rw, rh] = entry.rect || [];
    if (rx < 0 || ry < 0 || rw !== 128 || rh !== 128 || rx + rw > 2048 || ry + rh > 2048) {
      errors.push(`Garment "${gid}" has invalid rect ${JSON.stringify(entry.rect)}`);
      continue;
    }

    const placementKey = `${entry.page}:${rx},${ry},${rw},${rh}`;
    if (garmentPlacementKeys.has(placementKey)) {
      errors.push(`Duplicate garment UV rect "${placementKey}" detected on "${gid}"`);
    }
    garmentPlacementKeys.add(placementKey);

    if (!rectsByPage.has(entry.page)) rectsByPage.set(entry.page, []);
    const existingRects = rectsByPage.get(entry.page);
    for (const prev of existingRects) {
      if (rectsOverlap(prev.rect, entry.rect)) {
        errors.push(`UV overlap on garment page "${entry.page}" between "${prev.assetId}" and "${gid}"`);
      }
    }
    existingRects.push({ assetId: gid, rect: entry.rect });

    const basePx = inspectTilePixels(basePage.rgba, basePage.width, entry.rect);
    const maskPx = inspectTilePixels(maskPage.rgba, maskPage.width, entry.maskRect || entry.rect);

    if (basePx.nonTransparent < 120) {
      errors.push(`Garment "${gid}" base tile has too few visible pixels (${basePx.nonTransparent})`);
    }
    if (maskPx.sumR + maskPx.sumG <= 0) {
      errors.push(`Garment "${gid}" mask tile has zero dyeable primary/secondary weights`);
    }
    if (maskPx.sumB <= 0) {
      errors.push(`Garment "${gid}" mask tile lacks fixed hardware/outline preservation channel B`);
    }
  }

  if (garmentPlacementKeys.size !== 140) {
    errors.push(`Expected 140 distinct garment UV placements, found ${garmentPlacementKeys.size}`);
  }

  return {
    ok: errors.length === 0,
    errors,
    stats: {
      validatedItems: VOXEL_ICON_IDS.length,
      validatedGarments: expectedGarments.length,
      distinctGarmentPlacements: garmentPlacementKeys.size,
      decodedPages: decodedPages.size,
    },
  };
}

const isDirectCli =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectCli) {
  const report = validateOfflineAtlases();
  if (!report.ok) {
    console.error('[WP-04-05 validate] FAILED:');
    for (const err of report.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }
  console.log(
    `[WP-04-05 validate] PASS: ${report.stats.validatedItems}/616 items, ${report.stats.validatedGarments}/140 garments (${report.stats.distinctGarmentPlacements} distinct UV tiles), ${report.stats.decodedPages} 2048x2048 PNG pages verified.`
  );
}
