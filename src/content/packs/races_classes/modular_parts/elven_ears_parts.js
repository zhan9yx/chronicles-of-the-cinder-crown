/**
 * @file src/content/packs/races_classes/modular_parts/elven_ears_parts.js
 * Species-unique modular ear and filigree parts for Astral High Elf
 * (`c2_rc_race_astral_high_elf`) and Emerald Bough Wood Elf (`c2_rc_race_wood_elf`).
 *
 * Exports:
 *   - `sculptHighElfStarEars(brush, lm, opts)`: graceful upturned long ears with subtle
 *     gold/silver star-wire clip and starlight bead.
 *   - `sculptWoodElfLeafEars(brush, lm, opts)`: tapered woodland ears with a small braided
 *     leaf/feather ear-charm.
 *   - `sculptElvenEarParts(brush, lm, opts)`: dispatcher wrapper keyed by subrace or raceId.
 *
 * Compatible with both `sculpted_c3` and `planar_noir` face styles.
 * Zero `three` imports. Zero untagged matte fallback materials. Zero middots. Zero emoji.
 */

import { lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

function resolveFaceStyle(lm, opts = {}) {
  const raw = String(opts.faceStyle ?? opts.faceMetrics?.faceStyle ?? lm?.faceStyle ?? 'sculpted_c3')
    .trim()
    .toLowerCase();
  return raw === 'planar_noir' ? 'planar_noir' : 'sculpted_c3';
}

function resolveMaterialKey(grid, preferred, fallbacks = []) {
  const map = grid?._matIndexByKey;
  if (!map || typeof map.has !== 'function') return preferred;
  if (map.has(preferred)) return preferred;
  for (const fb of fallbacks) {
    if (map.has(fb)) return fb;
  }
  return preferred;
}

function makePartHelpers(grid, vs = 0.01) {
  const cx = grid ? Math.floor(grid.dimX / 2) : 0;
  const cz = grid ? Math.floor(grid.dimZ / 2) : 0;

  const setIfEmpty = (brush, ix, iy, iz, col, mat) => {
    const rix = Math.round(ix);
    const riy = Math.round(iy);
    const riz = Math.round(iz);
    if (grid) {
      const gx = cx + rix;
      const gz = cz + riz;
      if (!grid.inBounds(gx, riy, gz) || grid.isSolid(gx, riy, gz)) return false;
    }
    if (typeof brush.setM === 'function') {
      brush.setM(rix * vs, riy * vs, riz * vs, col, mat);
    } else {
      brush.setV(rix, riy, riz, col, mat);
    }
    return true;
  };

  const findOuterSideMinAbsX = (iy, iz, xMax = 16, xMin = 4) => {
    if (!grid) return null;
    const gy = Math.round(iy);
    const gz = cz + Math.round(iz);
    let xL = null;
    let xR = null;
    for (let ax = xMax; ax >= xMin; ax -= 1) {
      if (grid.inBounds(cx - ax, gy, gz) && grid.isSolid(cx - ax, gy, gz)) {
        xL = ax;
        break;
      }
    }
    for (let ax = xMax; ax >= xMin; ax -= 1) {
      if (grid.inBounds(cx + ax, gy, gz) && grid.isSolid(cx + ax, gy, gz)) {
        xR = ax;
        break;
      }
    }
    if (xL == null && xR == null) return null;
    if (xL == null) return xR;
    if (xR == null) return xL;
    return Math.min(xL, xR);
  };

  return { cx, cz, setIfEmpty, findOuterSideMinAbsX };
}

function resolveBaseEarAnchor(lm, opts, helpers, vs, defaultChinRatio = 0.435) {
  const faceStyle = resolveFaceStyle(lm, opts);
  const fm = opts.faceMetrics || null;
  const chinY = fm?.chinY ?? lm.chinY ?? 1.50;
  const crownY = fm?.crownY ?? lm.headCrownY ?? (chinY + 0.236);
  const headH = Math.max(0.18, fm?.headH ?? (crownY - chinY));
  const headXZScale = Math.max(0.75, fm?.headXZScale ?? ((lm.faceFrontZ ?? 0.098) / 0.100));

  const earY =
    typeof lm.earY === 'number' && Number.isFinite(lm.earY)
      ? lm.earY
      : (fm?.earY ?? (faceStyle === 'planar_noir' ? chinY + 0.07 : chinY + headH * defaultChinRatio));
  const earZ =
    typeof lm.earZ === 'number' && Number.isFinite(lm.earZ)
      ? lm.earZ
      : (fm?.earZ ?? (faceStyle === 'planar_noir' ? -0.01 : -0.008 * headXZScale));

  const earIY = Math.round(earY / vs);
  const earIZ = Math.round(earZ / vs);
  const fallbackAbsX = Math.round(
    (typeof lm.earX === 'number' && Number.isFinite(lm.earX)
      ? lm.earX
      : (fm?.earX ?? (faceStyle === 'planar_noir' ? ((fm?.planarHalfW ?? 9) + 1) * vs : 0.095 * headXZScale))) / vs
  );
  const probedAbsX = helpers.findOuterSideMinAbsX(earIY, earIZ, 15, 5);
  const baseAbsX = probedAbsX != null ? probedAbsX + 1 : fallbackAbsX;

  return { faceStyle, headH, headXZScale, earIY, earIZ, baseAbsX };
}

export function sculptHighElfStarEars(brush, lm, opts = {}) {
  const vs = opts.voxelSizeMeters ?? 0.01;
  const grid = opts.grid ?? null;
  const helpers = makePartHelpers(grid, vs);
  const anchor = resolveBaseEarAnchor(lm, opts, helpers, vs, 0.435);

  const skinBase = opts.skinToneHex ?? 0xf2dfd0;
  const skinHi = lerpColorHex(skinBase, 0xfff6ee, 0.36);
  const skinWarm = shadeColorHex(skinBase, 0.86, 0.04);
  const skinShadow = shadeColorHex(skinBase, 0.74, -0.03);

  const includeClip = opts.includeClip !== false;
  const clipIsGold = opts.clipMetal === 'gold';
  const silverHex = opts.silverHex ?? 0xe2ebf8;
  const goldHex = opts.goldHex ?? 0xd6b15c;
  const gemHex = opts.gemHex ?? 0x5cd6ff;

  const skinMat = resolveMaterialKey(grid, 'skin_living', []);
  const silverMat = resolveMaterialKey(grid, 'forged_metal', ['metal']);
  const goldMat = resolveMaterialKey(grid, 'brass_metal', ['brass', 'forged_metal']);
  const gemMat = resolveMaterialKey(grid, 'glaze_gem', ['glaze', 'emissive_rune']);

  const reachX = anchor.faceStyle === 'planar_noir' ? 6 : Math.round(6.4 * anchor.headXZScale);
  const riseY = anchor.faceStyle === 'planar_noir' ? 3.8 : 4.4;
  const sweepZ = anchor.faceStyle === 'planar_noir' ? -4.2 : -4.4 * anchor.headXZScale;

  const sampleEar = (t) => ({
    absX: Math.round(anchor.baseAbsX + t * reachX),
    y: Math.round(anchor.earIY + t * riseY + t * t * 0.8),
    z: Math.round(anchor.earIZ + t * sweepZ),
  });

  let placedVoxels = 0;
  const steps = 16;

  for (const sgn of [-1, 1]) {
    // Graceful tall upturned High Elf ear blade
    for (let k = 0; k <= steps; k += 1) {
      const t = k / steps;
      const pt = sampleEar(t);
      const ix = sgn * pt.absX;
      const halfH = t < 0.58 ? 1 : 0;

      for (let dy = -halfH; dy <= halfH; dy += 1) {
        const isHelix = dy === halfH;
        const isConcha = dy === 0 && t >= 0.12 && t <= 0.52;
        const col = isConcha ? skinShadow : isHelix ? skinHi : (t > 0.72 ? skinWarm : skinBase);
        if (helpers.setIfEmpty(brush, ix, pt.y + dy, pt.z, col, skinMat)) placedVoxels += 1;

        if (t < 0.68) {
          const backCol = isHelix ? skinBase : skinWarm;
          if (helpers.setIfEmpty(brush, ix, pt.y + dy, pt.z - 1, backCol, skinMat)) placedVoxels += 1;
        }
      }
    }

    // Subtle gold/silver star-wire clip hugging upper outer helix rim
    if (includeClip) {
      const wireMid = sampleEar(0.46);
      const wireOuter = sampleEar(0.64);
      const primaryWireCol = clipIsGold ? goldHex : silverHex;
      const primaryWireMat = clipIsGold ? goldMat : silverMat;
      const accentWireCol = clipIsGold ? silverHex : goldHex;
      const accentWireMat = clipIsGold ? silverMat : goldMat;

      if (helpers.setIfEmpty(brush, sgn * wireMid.absX, wireMid.y + 1, wireMid.z + 1, primaryWireCol, primaryWireMat)) placedVoxels += 1;
      if (helpers.setIfEmpty(brush, sgn * wireMid.absX, wireMid.y, wireMid.z + 1, gemHex, gemMat)) placedVoxels += 1;
      if (helpers.setIfEmpty(brush, sgn * wireMid.absX, wireMid.y - 1, wireMid.z + 1, accentWireCol, accentWireMat)) placedVoxels += 1;
      if (helpers.setIfEmpty(brush, sgn * wireOuter.absX, wireOuter.y + 1, wireOuter.z, accentWireCol, accentWireMat)) placedVoxels += 1;
      if (helpers.setIfEmpty(brush, sgn * wireOuter.absX, wireOuter.y, wireOuter.z + 1, primaryWireCol, primaryWireMat)) placedVoxels += 1;
    }
  }

  return {
    partId: 'species_module_high_elf_star_ears',
    bone: 'head',
    anchors: ['head.ear.L', 'head.ear.R'],
    overlay: true,
    seam: 'ear_anchor_flush',
    faceStyle: anchor.faceStyle,
    includeClip,
    placedVoxels,
  };
}

export function sculptWoodElfLeafEars(brush, lm, opts = {}) {
  const vs = opts.voxelSizeMeters ?? 0.01;
  const grid = opts.grid ?? null;
  const helpers = makePartHelpers(grid, vs);
  const anchor = resolveBaseEarAnchor(lm, opts, helpers, vs, 0.425);

  const skinBase = opts.skinToneHex ?? 0xd8ae88;
  const skinHi = lerpColorHex(skinBase, 0xfff5e8, 0.24);
  const skinWarm = shadeColorHex(skinBase, 0.84);
  const skinShadow = shadeColorHex(skinBase, 0.72);

  const includeCharm = opts.includeCharm !== false;
  const cordHex = opts.cordHex ?? 0x825e3c;
  const leafDarkHex = opts.leafDarkHex ?? 0x3b7a48;
  const leafHiHex = opts.leafHex ?? 0x8ea86b;
  const beadGoldHex = opts.beadHex ?? 0xc4923e;

  const skinMat = resolveMaterialKey(grid, 'skin_living', []);
  const cordMat = resolveMaterialKey(grid, 'tanned_leather', ['leather']);
  const leafMat = resolveMaterialKey(grid, 'silk_trim', ['silk', 'woven_cloth', 'fabric']);
  const beadMat = resolveMaterialKey(grid, 'brass_metal', ['brass', 'forged_metal']);

  const reachX = anchor.faceStyle === 'planar_noir' ? 5 : Math.round(5.6 * anchor.headXZScale);
  const riseY = anchor.faceStyle === 'planar_noir' ? 3.2 : 3.6;
  const sweepZ = anchor.faceStyle === 'planar_noir' ? -3.8 : -4.0 * anchor.headXZScale;

  const sampleEar = (t) => ({
    absX: Math.round(anchor.baseAbsX + t * reachX),
    y: Math.round(anchor.earIY + t * riseY + Math.sin(t * Math.PI) * 0.6),
    z: Math.round(anchor.earIZ + t * sweepZ),
  });

  let placedVoxels = 0;
  const steps = 14;

  for (const sgn of [-1, 1]) {
    // Tapered organic leaf-curved woodland elf ear
    for (let k = 0; k <= steps; k += 1) {
      const t = k / steps;
      const pt = sampleEar(t);
      const ix = sgn * pt.absX;
      const halfH = t >= 0.08 && t < 0.60 ? 1 : 0;

      for (let dy = -halfH; dy <= halfH; dy += 1) {
        const isHelix = dy === halfH || t > 0.80;
        const isConcha = dy === 0 && t >= 0.14 && t <= 0.48;
        const col = isConcha ? skinShadow : isHelix ? skinHi : (t > 0.70 ? skinWarm : skinBase);
        if (helpers.setIfEmpty(brush, ix, pt.y + dy, pt.z, col, skinMat)) placedVoxels += 1;

        if (t < 0.56) {
          if (helpers.setIfEmpty(brush, ix, pt.y + dy, pt.z - 1, isHelix ? skinBase : skinWarm, skinMat)) placedVoxels += 1;
        }
      }
    }

    // Small braided leaf/feather ear-charm suspended cleanly from the lower ear curve
    if (includeCharm) {
      const charmAnchor = sampleEar(0.32);
      const cxEar = sgn * charmAnchor.absX;
      if (helpers.setIfEmpty(brush, cxEar, charmAnchor.y - 2, charmAnchor.z, cordHex, cordMat)) placedVoxels += 1;
      if (helpers.setIfEmpty(brush, cxEar, charmAnchor.y - 3, charmAnchor.z, beadGoldHex, beadMat)) placedVoxels += 1;
      if (helpers.setIfEmpty(brush, cxEar, charmAnchor.y - 4, charmAnchor.z, leafHiHex, leafMat)) placedVoxels += 1;
      if (helpers.setIfEmpty(brush, cxEar, charmAnchor.y - 4, charmAnchor.z - 1, leafDarkHex, leafMat)) placedVoxels += 1;
      if (helpers.setIfEmpty(brush, cxEar, charmAnchor.y - 5, charmAnchor.z, leafDarkHex, leafMat)) placedVoxels += 1;
    }
  }

  return {
    partId: 'species_module_wood_elf_leaf_ears',
    bone: 'head',
    anchors: ['head.ear.L', 'head.ear.R'],
    overlay: true,
    seam: 'ear_anchor_flush',
    faceStyle: anchor.faceStyle,
    includeCharm,
    placedVoxels,
  };
}

export function sculptElvenEarParts(brush, lm, opts = {}) {
  const key = String(opts.subrace ?? opts.raceId ?? 'c2_rc_race_astral_high_elf').toLowerCase();
  const earPart = key.includes('wood')
    ? sculptWoodElfLeafEars(brush, lm, opts)
    : sculptHighElfStarEars(brush, lm, opts);

  return {
    floatingAccentParts: [],
    modularParts: [earPart],
    surfaceMaterialOverlays: [],
  };
}
