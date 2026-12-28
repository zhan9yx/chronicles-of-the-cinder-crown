/**
 * @file src/content/packs/races_classes/modular_parts/dwarven_braid_parts.js
 * Species-unique modular beard clasp and temple braid ring parts for Copperanvil Shield Dwarf
 * (`c2_rc_race_copperanvil_shield_dwarf`) and Deepforge Gold Dwarf
 * (`c2_rc_race_deepforge_gold_dwarf`).
 *
 * Exports:
 *   - `sculptDwarvenBeardClasps(brush, lm, opts)`: forged copperanvil bronze or deepforge
 *     gold rune-stamped beard rings and twin braid beads anchored cleanly along lower jaw/chin
 *     landmarks.
 *   - `sculptDwarvenRuneBrowBeads(brush, lm, opts)`: mirror-symmetric temple braid rings with
 *     forged steel rune rims and glowing ember/gold studs.
 *   - `sculptDwarvenBraidParts(brush, lm, opts)`: combined convenience wrapper.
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

function resolveDwarvenMetalPalette(opts = {}) {
  const key = String(opts.metalVariant ?? opts.raceId ?? 'copperanvil').toLowerCase();
  const isDeepforge = key.includes('deepforge') || key.includes('gold');
  const primary = opts.trimHex ?? (isDeepforge ? 0xfbbf24 : 0xc87d28);
  return {
    variant: isDeepforge ? 'deepforge_gold' : 'copperanvil_bronze',
    primary,
    hi: lerpColorHex(primary, isDeepforge ? 0xfffbeb : 0xfde68a, 0.36),
    shade: shadeColorHex(primary, 0.72, -0.02),
    runeSteel: 0x5c6776,
    runeGem: opts.runeGemHex ?? (isDeepforge ? 0xfef08a : 0xff9f43),
  };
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

  const findFrontSurfaceZ = (ix, iy, zStart = 20, zEnd = 2) => {
    if (!grid) return null;
    const gx = cx + Math.round(ix);
    const gy = Math.round(iy);
    for (let z = zStart; z >= zEnd; z -= 1) {
      const gz = cz + z;
      if (grid.inBounds(gx, gy, gz) && grid.isSolid(gx, gy, gz)) return z;
    }
    return null;
  };

  const findFrontSurfaceSymZ = (absIx, iy, zStart = 20, zEnd = 2) => {
    if (!grid) return null;
    const zL = findFrontSurfaceZ(-absIx, iy, zStart, zEnd);
    const zR = findFrontSurfaceZ(absIx, iy, zStart, zEnd);
    if (zL == null && zR == null) return null;
    if (zL == null) return zR;
    if (zR == null) return zL;
    return Math.min(zL, zR);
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

  return { cx, cz, setIfEmpty, findFrontSurfaceZ, findFrontSurfaceSymZ, findOuterSideMinAbsX };
}

export function sculptDwarvenBeardClasps(brush, lm, opts = {}) {
  const vs = opts.voxelSizeMeters ?? 0.01;
  const grid = opts.grid ?? null;
  const helpers = makePartHelpers(grid, vs);
  const faceStyle = resolveFaceStyle(lm, opts);
  const fm = opts.faceMetrics || null;
  const metal = resolveDwarvenMetalPalette(opts);

  const brassMat = resolveMaterialKey(grid, 'brass_metal', ['brass', 'forged_metal']);
  const steelMat = resolveMaterialKey(grid, 'forged_metal', ['metal']);
  const gemMat = resolveMaterialKey(grid, 'glaze_gem', ['glaze', 'emissive_rune']);

  const chinY = fm?.chinY ?? lm.chinY ?? 1.138;
  const chinIY = Math.round(chinY / vs);
  const fzV = fm?.fzV ?? Math.round((lm.faceFrontZ ?? 0.097) / vs);
  const zScanHi = fzV + 8;
  const zScanLo = Math.max(2, fzV - 4);
  const braidAbsX = faceStyle === 'planar_noir' ? 4 : 3;

  let placedVoxels = 0;

  // 1. Central rune-stamped chin ring clasp anchored cleanly along lower chin exterior
  const centerSurfZ = helpers.findFrontSurfaceSymZ(0, chinIY, zScanHi, zScanLo) ?? fzV;
  const czFront = centerSurfZ + 1;
  for (let ix = -1; ix <= 1; ix += 1) {
    if (helpers.setIfEmpty(brush, ix, chinIY, czFront, ix === 0 ? metal.runeGem : metal.primary, ix === 0 ? gemMat : brassMat)) {
      placedVoxels += 1;
    }
    if (helpers.setIfEmpty(brush, ix, chinIY - 1, czFront, ix === 0 ? metal.hi : metal.runeSteel, ix === 0 ? brassMat : steelMat)) {
      placedVoxels += 1;
    }
  }

  // 2. Twin lateral forged braid beads (upper collar ring + lower rune bead drop)
  const upperY = chinIY - 1;
  const lowerY = chinIY - 4;
  const uxSurf = helpers.findFrontSurfaceSymZ(braidAbsX, upperY, zScanHi, zScanLo) ?? centerSurfZ;
  const uz = uxSurf + 1;
  const lxSurf = helpers.findFrontSurfaceSymZ(braidAbsX, lowerY, zScanHi, zScanLo) ?? uxSurf;
  const lz = lxSurf + 1;
  const linkZ = Math.min(uz, lz);

  for (const sgn of [-1, 1]) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const ix = sgn * (braidAbsX + dx);
      if (helpers.setIfEmpty(brush, ix, upperY, uz, dx === 0 ? metal.hi : metal.primary, brassMat)) placedVoxels += 1;
      if (helpers.setIfEmpty(brush, ix, upperY - 1, uz, dx === 0 ? metal.runeSteel : metal.shade, dx === 0 ? steelMat : brassMat)) {
        placedVoxels += 1;
      }
    }

    // Bridge vertical forged link between upper ring & lower bead so beads never float
    for (let y = upperY - 2; y >= lowerY + 1; y -= 1) {
      if (helpers.setIfEmpty(brush, sgn * braidAbsX, y, linkZ, metal.shade, brassMat)) placedVoxels += 1;
    }
    // Lower rune-stamped twin braid bead with glowing rune stud
    for (let dx = -1; dx <= 1; dx += 1) {
      const ix = sgn * (braidAbsX + dx);
      if (helpers.setIfEmpty(brush, ix, lowerY, lz, dx === 0 ? metal.runeGem : metal.primary, dx === 0 ? gemMat : brassMat)) {
        placedVoxels += 1;
      }
      if (helpers.setIfEmpty(brush, ix, lowerY - 1, lz, dx === 0 ? metal.hi : metal.runeSteel, dx === 0 ? brassMat : steelMat)) {
        placedVoxels += 1;
      }
    }
  }

  return {
    partId: 'species_module_dwarven_beard_clasps',
    bone: 'jaw',
    parentBone: 'head',
    overlay: true,
    seam: 'chin_beard_braid_flush',
    faceStyle,
    metalVariant: metal.variant,
    placedVoxels,
  };
}

export function sculptDwarvenRuneBrowBeads(brush, lm, opts = {}) {
  const vs = opts.voxelSizeMeters ?? 0.01;
  const grid = opts.grid ?? null;
  const helpers = makePartHelpers(grid, vs);
  const faceStyle = resolveFaceStyle(lm, opts);
  const fm = opts.faceMetrics || null;
  const metal = resolveDwarvenMetalPalette(opts);

  const brassMat = resolveMaterialKey(grid, 'brass_metal', ['brass', 'forged_metal']);
  const steelMat = resolveMaterialKey(grid, 'forged_metal', ['metal']);
  const gemMat = resolveMaterialKey(grid, 'glaze_gem', ['glaze', 'emissive_rune']);

  const chinY = fm?.chinY ?? lm.chinY ?? 1.138;
  const crownY = fm?.crownY ?? lm.headCrownY ?? (chinY + 0.222);
  const headH = Math.max(0.18, fm?.headH ?? (crownY - chinY));
  const headXZScale = Math.max(0.75, fm?.headXZScale ?? ((lm.faceFrontZ ?? 0.097) / 0.100));
  const eyeCenterY =
    opts.eyeCenterY ??
    fm?.eyeCenterY ??
    lm.eyeCenterY ??
    (faceStyle === 'planar_noir' ? chinY + 0.10 : chinY + headH * 0.4583);
  const ringIY = Math.round(eyeCenterY / vs) + 1;
  const ringIZ = faceStyle === 'planar_noir' ? 3 : Math.round(3.0 * headXZScale);

  const fallbackAbsX = faceStyle === 'planar_noir' ? (fm?.planarHalfW ?? 10) + 1 : Math.round(10.5 * headXZScale);
  const probedAbsX = helpers.findOuterSideMinAbsX(ringIY, ringIZ, 16, 6);
  const templeAbsX = probedAbsX != null ? probedAbsX + 1 : fallbackAbsX;

  let placedVoxels = 0;

  for (const sgn of [-1, 1]) {
    const ix = sgn * templeAbsX;
    // Upper and lower temple braid rings joined flush on the side temple plane
    if (helpers.setIfEmpty(brush, ix, ringIY + 2, ringIZ, metal.runeSteel, steelMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, ix, ringIY + 1, ringIZ, metal.primary, brassMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, ix, ringIY + 1, ringIZ + 1, metal.hi, brassMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, ix, ringIY, ringIZ, metal.runeGem, gemMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, ix, ringIY, ringIZ + 1, metal.primary, brassMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, ix, ringIY - 1, ringIZ, metal.runeSteel, steelMat)) placedVoxels += 1;
  }

  return {
    partId: 'species_module_dwarven_rune_brow_beads',
    bone: 'head',
    overlay: true,
    seam: 'temple_braid_flush',
    faceStyle,
    metalVariant: metal.variant,
    placedVoxels,
  };
}

export function sculptDwarvenBraidParts(brush, lm, opts = {}) {
  const claspsPart = sculptDwarvenBeardClasps(brush, lm, opts);
  const templePart = sculptDwarvenRuneBrowBeads(brush, lm, opts);

  return {
    floatingAccentParts: [],
    modularParts: [claspsPart, templePart],
    surfaceMaterialOverlays: [],
  };
}
