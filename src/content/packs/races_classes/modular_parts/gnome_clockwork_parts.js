/**
 * @file src/content/packs/races_classes/modular_parts/gnome_clockwork_parts.js
 * Species-unique modular anatomy and tinkerer gear parts for Clockwork Expedition Rock Gnome
 * (`c2_rc_race_clockwork_rock_gnome`).
 *
 * Exports:
 *   - `sculptGnomeRoundedPointEars(brush, lm, opts)`: expressive compact rounded-point gnome
 *     ears with warm rosy helix highlights.
 *   - `sculptGnomeForeheadGoggles(brush, lm, opts)`: articulated riveted brass-and-glass
 *     tinkerer goggles resting cleanly above the brow/hairline with glowing cyan or amber
 *     lens reflections. Respects `opts.hideWithHat` when wearing helmets/hats.
 *   - `sculptGnomeClockworkParts(brush, lm, opts)`: combined convenience wrapper.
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

  const findFrontSurfaceZ = (ix, iy, zStart = 18, zEnd = 2) => {
    if (!grid) return null;
    const gx = cx + Math.round(ix);
    const gy = Math.round(iy);
    for (let z = zStart; z >= zEnd; z -= 1) {
      const gz = cz + z;
      if (grid.inBounds(gx, gy, gz) && grid.isSolid(gx, gy, gz)) return z;
    }
    return null;
  };

  const findFrontSurfaceSymZ = (absIx, iy, zStart = 18, zEnd = 2) => {
    if (!grid) return null;
    const zL = findFrontSurfaceZ(-absIx, iy, zStart, zEnd);
    const zR = findFrontSurfaceZ(absIx, iy, zStart, zEnd);
    if (zL == null && zR == null) return null;
    if (zL == null) return zR;
    if (zR == null) return zL;
    return Math.min(zL, zR);
  };

  const findRearSurfaceZ = (ix, iy, zStart = -18, zEnd = 0) => {
    if (!grid) return null;
    const gx = cx + Math.round(ix);
    const gy = Math.round(iy);
    for (let z = zStart; z <= zEnd; z += 1) {
      const gz = cz + z;
      if (grid.inBounds(gx, gy, gz) && grid.isSolid(gx, gy, gz)) return z;
    }
    return null;
  };

  const findOuterSideMinAbsX = (iy, iz, xMax = 15, xMin = 4) => {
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

  return { cx, cz, setIfEmpty, findFrontSurfaceZ, findFrontSurfaceSymZ, findRearSurfaceZ, findOuterSideMinAbsX };
}

export function sculptGnomeRoundedPointEars(brush, lm, opts = {}) {
  const vs = opts.voxelSizeMeters ?? 0.01;
  const grid = opts.grid ?? null;
  const helpers = makePartHelpers(grid, vs);
  const faceStyle = resolveFaceStyle(lm, opts);
  const fm = opts.faceMetrics || null;

  const chinY = fm?.chinY ?? lm.chinY ?? 0.856;
  const crownY = fm?.crownY ?? lm.headCrownY ?? (chinY + 0.208);
  const headH = Math.max(0.16, fm?.headH ?? (crownY - chinY));
  const headXZScale = Math.max(0.75, fm?.headXZScale ?? ((lm.faceFrontZ ?? 0.095) / 0.100));

  const earY =
    typeof lm.earY === 'number' && Number.isFinite(lm.earY)
      ? lm.earY
      : (fm?.earY ?? (faceStyle === 'planar_noir' ? chinY + 0.07 : chinY + headH * 0.43));
  const earZ =
    typeof lm.earZ === 'number' && Number.isFinite(lm.earZ)
      ? lm.earZ
      : (fm?.earZ ?? (faceStyle === 'planar_noir' ? -0.01 : -0.008 * headXZScale));

  const earIY = Math.round(earY / vs);
  const earIZ = Math.round(earZ / vs);
  const fallbackAbsX = Math.round(
    (typeof lm.earX === 'number' && Number.isFinite(lm.earX)
      ? lm.earX
      : (fm?.earX ?? (faceStyle === 'planar_noir' ? ((fm?.planarHalfW ?? 9) + 1) * vs : 0.094 * headXZScale))) / vs
  );
  const probedAbsX = helpers.findOuterSideMinAbsX(earIY, earIZ, 15, 5);
  const baseAbsX = probedAbsX != null ? probedAbsX + 1 : fallbackAbsX;

  const skinBase = opts.skinToneHex ?? 0xe6c7a8;
  const skinRosy = lerpColorHex(skinBase, 0xdd856e, 0.28);
  const skinHi = lerpColorHex(skinBase, 0xfff5e8, 0.26);
  const skinConcha = shadeColorHex(skinBase, 0.72, -0.02);
  const skinMat = resolveMaterialKey(grid, 'skin_living', []);

  const reachX = faceStyle === 'planar_noir' ? 4 : Math.round(4.4 * headXZScale);
  const riseY = 2.0;
  const sweepZ = -2.4 * headXZScale;
  const steps = 10;
  let placedVoxels = 0;

  for (const sgn of [-1, 1]) {
    // Expressive compact rounded base tapering rapidly into a lively gnome point
    for (let k = 0; k <= steps; k += 1) {
      const t = k / steps;
      const absX = Math.round(baseAbsX + t * reachX);
      const ix = sgn * absX;
      const y = Math.round(earIY + t * riseY + Math.sin(t * Math.PI * 0.7) * 0.5);
      const z = Math.round(earIZ + t * sweepZ);
      const yBotOff = t < 0.45 ? -1 : 0;
      const yTopOff = t < 0.72 ? 1 : 0;

      for (let dy = yBotOff; dy <= yTopOff; dy += 1) {
        const isConcha = dy === 0 && t < 0.50;
        const isHelix = dy === yTopOff;
        const col = t > 0.78 ? skinRosy : isConcha ? skinConcha : isHelix ? skinHi : skinBase;
        if (helpers.setIfEmpty(brush, ix, y + dy, z, col, skinMat)) placedVoxels += 1;
        if (t < 0.55) {
          if (helpers.setIfEmpty(brush, ix, y + dy, z - 1, isHelix ? skinBase : skinConcha, skinMat)) placedVoxels += 1;
        }
      }
    }
  }

  return {
    partId: 'species_module_gnome_rounded_point_ears',
    bone: 'head',
    anchors: ['head.ear.L', 'head.ear.R'],
    overlay: true,
    seam: 'ear_anchor_flush',
    faceStyle,
    placedVoxels,
  };
}

export function sculptGnomeForeheadGoggles(brush, lm, opts = {}) {
  if (opts.hideWithHat) {
    return {
      partId: 'species_module_gnome_forehead_goggles',
      bone: 'head',
      overlay: true,
      seam: 'suppressed_by_hat',
      hiddenByHat: true,
      placedVoxels: 0,
    };
  }

  const vs = opts.voxelSizeMeters ?? 0.01;
  const grid = opts.grid ?? null;
  const helpers = makePartHelpers(grid, vs);
  const faceStyle = resolveFaceStyle(lm, opts);
  const fm = opts.faceMetrics || null;

  const chinY = fm?.chinY ?? lm.chinY ?? 0.856;
  const crownY = fm?.crownY ?? lm.headCrownY ?? (chinY + 0.208);
  const headH = Math.max(0.16, fm?.headH ?? (crownY - chinY));
  const headXZScale = Math.max(0.75, fm?.headXZScale ?? ((lm.faceFrontZ ?? 0.095) / 0.100));
  const fzV = fm?.fzV ?? Math.round((lm.faceFrontZ ?? 0.095) / vs);
  const eyeCenterY =
    opts.eyeCenterY ??
    fm?.eyeCenterY ??
    lm.eyeCenterY ??
    (faceStyle === 'planar_noir' ? chinY + 0.10 : chinY + headH * 0.4583);
  const browBaseY =
    typeof fm?.browBaseY === 'number' && Number.isFinite(fm.browBaseY)
      ? Math.round(fm.browBaseY)
      : (faceStyle === 'planar_noir' ? Math.round(eyeCenterY / vs) + 4 : Math.round(eyeCenterY / vs) + 3);
  const crownV = fm?.planarCrownV ?? Math.round(crownY / vs);

  // Rest cleanly above the brow/hairline without clipping above the crown.
  const gY = Math.min(crownV - 2, browBaseY + (faceStyle === 'planar_noir' ? 2 : 3));

  const brassHex = opts.brassHex ?? 0xd4952a;
  const brassHi = lerpColorHex(brassHex, 0xfde68a, 0.36);
  const rivetHex = opts.rivetHex ?? 0x525c6b;
  const strapHex = opts.strapHex ?? 0x59361e;
  const strapDark = shadeColorHex(strapHex, 0.72);
  const isAmber = String(opts.lensTheme ?? 'cyan').toLowerCase() === 'amber';
  const lensCore = opts.lensHex ?? (isAmber ? 0xf59e0b : 0x06b6d4);
  const lensHi = isAmber ? 0xfef08a : 0xcffafe;

  const brassMat = resolveMaterialKey(grid, 'brass_metal', ['brass', 'forged_metal']);
  const rivetMat = resolveMaterialKey(grid, 'forged_metal', ['metal']);
  const glassMat = resolveMaterialKey(grid, 'glaze_gem', ['glaze', 'emissive_rune']);
  const leatherMat = resolveMaterialKey(grid, 'tanned_leather', ['leather']);

  const zScanHi = fzV + 6;
  const zScanLo = Math.max(1, fzV - 6);
  let placedVoxels = 0;

  // Front brass lens barrels + symmetric cyan/amber glowing lens reflections + corner rivets
  const frontCenterZ = helpers.findFrontSurfaceSymZ(4, gY, zScanHi, zScanLo) ?? fzV;
  const gZ = frontCenterZ + 1;

  for (const sgn of [-1, 1]) {
    const cxAbs = 4;
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dy = -2; dy <= 2; dy += 1) {
        // Chamfer extreme outer corners for articulated circular brass lens rims
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        const absX = cxAbs + dx;
        const ix = sgn * absX;
        const iy = gY + dy;
        const isRim = Math.abs(dx) === 2 || Math.abs(dy) === 2;
        const isRivet = isRim && Math.abs(dx) + Math.abs(dy) === 3;
        const bezelCol = isRivet ? rivetHex : (dy > 0 ? brassHi : brassHex);
        const bezelMat = isRivet ? rivetMat : brassMat;

        // Back barrel ring seated flush against forehead/hair
        if (helpers.setIfEmpty(brush, ix, iy, gZ, bezelCol, bezelMat)) placedVoxels += 1;

        if (isRim) {
          if (helpers.setIfEmpty(brush, ix, iy, gZ + 1, bezelCol, bezelMat)) placedVoxels += 1;
        } else {
          // Outer-top diagonal lens specular glint mirrored symmetrically on both eyes
          const isGlint = dy === 1 && dx === 1;
          const col = isGlint ? lensHi : lensCore;
          if (helpers.setIfEmpty(brush, ix, iy, gZ + 1, col, glassMat)) placedVoxels += 1;
        }
      }
    }

    // Side temple hinge lug anchoring front barrel to exterior leather strap
    const lugX = sgn * 7;
    const lugSurfZ = helpers.findFrontSurfaceSymZ(7, gY, zScanHi, zScanLo) ?? Math.max(2, frontCenterZ - 1);
    const lugZ = Math.max(lugSurfZ, gZ - 1);
    if (helpers.setIfEmpty(brush, lugX, gY, lugZ, brassHi, brassMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, lugX, gY, lugZ - 1, rivetHex, rivetMat)) placedVoxels += 1;
  }

  // Center articulated brass nose-bridge clasp and steel pivot pin
  for (let ix = -1; ix <= 1; ix += 1) {
    if (helpers.setIfEmpty(brush, ix, gY, gZ, brassHi, brassMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, ix, gY, gZ + 1, ix === 0 ? rivetHex : brassHex, ix === 0 ? rivetMat : brassMat)) {
      placedVoxels += 1;
    }
  }

  // Exterior riveted leather strap hugging the temples and back of the cranium
  const sideFallbackX = faceStyle === 'planar_noir' ? (fm?.planarHalfW ?? 9) + 1 : Math.round(10.5 * headXZScale);
  const backFallbackZ = faceStyle === 'planar_noir' ? (fm?.planarBackZ ?? -7) - 1 : Math.round(-11.0 * headXZScale);
  const sideStrapX = (helpers.findOuterSideMinAbsX(gY, 0, 15, 6) ?? (sideFallbackX - 1)) + 1;
  const rearSurfZ = helpers.findRearSurfaceZ(0, gY, -16, -2);
  const backStrapZ = rearSurfZ != null ? rearSurfZ - 1 : backFallbackZ;

  const zTempleFront = Math.max(2, gZ - 1);
  const sideStrapPts = [];
  for (let z = zTempleFront; z >= backStrapZ; z -= 1) {
    const sideProbe = helpers.findOuterSideMinAbsX(gY, z, 15, 5);
    if (sideProbe == null && grid) continue;
    const sx = sideProbe != null ? sideProbe + 1 : sideStrapX;
    sideStrapPts.push({ z, sx });
  }
  const rearStrapPts = [];
  for (let ax = sideStrapX; ax >= 0; ax -= 1) {
    const rzL = helpers.findRearSurfaceZ(-ax, gY, -16, -1);
    const rzR = helpers.findRearSurfaceZ(ax, gY, -16, -1);
    let rearProbe = null;
    if (rzL != null && rzR != null) rearProbe = Math.max(rzL, rzR);
    else rearProbe = rzL ?? rzR;
    if (rearProbe == null && grid) continue;
    const rz = rearProbe != null ? rearProbe - 1 : backStrapZ;
    rearStrapPts.push({ ax, rz });
  }

  for (const sgn of [-1, 1]) {
    for (const pt of sideStrapPts) {
      const isBuckle = pt.z === 0;
      const col = isBuckle ? brassHex : (pt.z % 2 === 0 ? strapHex : strapDark);
      const mat = isBuckle ? brassMat : leatherMat;
      if (helpers.setIfEmpty(brush, sgn * pt.sx, gY, pt.z, col, mat)) placedVoxels += 1;
    }
    for (const pt of rearStrapPts) {
      if (helpers.setIfEmpty(brush, sgn * pt.ax, gY, pt.rz, pt.ax === 0 ? rivetHex : strapHex, pt.ax === 0 ? rivetMat : leatherMat)) {
        placedVoxels += 1;
      }
    }
  }

  return {
    partId: 'species_module_gnome_forehead_goggles',
    bone: 'head',
    overlay: true,
    seam: 'forehead_above_brow_flush',
    faceStyle,
    lensTheme: isAmber ? 'amber' : 'cyan',
    hiddenByHat: false,
    placedVoxels,
  };
}

export function sculptGnomeClockworkParts(brush, lm, opts = {}) {
  const earsPart = sculptGnomeRoundedPointEars(brush, lm, opts);
  const gogglesPart = sculptGnomeForeheadGoggles(brush, lm, opts);

  return {
    floatingAccentParts: [],
    modularParts: [earsPart, gogglesPart],
    surfaceMaterialOverlays: [],
  };
}
