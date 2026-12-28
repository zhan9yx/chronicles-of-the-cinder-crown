/**
 * @file src/content/packs/races_classes/modular_parts/half_orc_parts.js
 * Species-unique modular anatomy and ornament parts for Ironthorn March Half-Orc
 * (`c2_rc_race_ironthorn_half_orc`).
 *
 * Exports:
 *   - `sculptHalfOrcTusks(brush, lm, opts)`: mirror-symmetric upturned lower canine tusks
 *     along the lower lip corners using canonical bone/ivory material (`bone_horn`, or
 *     `carved_bone` if declared on a custom grid) with optional forged iron tusk-cap bands
 *     via `opts.tuskCap`.
 *   - `sculptHalfOrcBrowScars(brush, lm, opts)`: subtle non-destructive warrior brow-ridge
 *     accent placed strictly above the eye socket and eyebrow line.
 *   - `sculptHalfOrcParts(brush, lm, opts)`: combined convenience wrapper.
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

  return { cx, cz, setIfEmpty, findFrontSurfaceZ, findFrontSurfaceSymZ };
}

function resolveMouthAndBrowMetrics(lm, opts = {}, vs = 0.01) {
  const faceStyle = resolveFaceStyle(lm, opts);
  const fm = opts.faceMetrics || null;
  const chinY = fm?.chinY ?? lm.chinY ?? 1.689;
  const crownY = fm?.crownY ?? lm.headCrownY ?? (chinY + 0.266);
  const headH = Math.max(0.18, fm?.headH ?? (crownY - chinY));
  const faceZ = lm.faceFrontZ ?? (fm?.fzV != null ? fm.fzV * vs : 0.109);
  const fzV = fm?.fzV ?? Math.round(faceZ / vs);
  const eyeCenterY =
    opts.eyeCenterY ??
    fm?.eyeCenterY ??
    lm.eyeCenterY ??
    (faceStyle === 'planar_noir' ? chinY + 0.10 : chinY + headH * 0.4583);
  const eyeRowV = fm?.yBot ?? Math.round(eyeCenterY / vs) - (faceStyle === 'planar_noir' ? 2 : 1);

  let mouthIY;
  if (typeof lm.mouthY === 'number' && Number.isFinite(lm.mouthY)) {
    mouthIY = Math.round(lm.mouthY / vs);
  } else if (typeof fm?.mouthY === 'number' && Number.isFinite(fm.mouthY)) {
    mouthIY = Math.round(fm.mouthY);
  } else if (faceStyle === 'planar_noir') {
    mouthIY = Math.round(chinY / vs) + 3;
  } else {
    mouthIY = eyeRowV - 6;
  }

  let browIY;
  if (typeof lm.browY === 'number' && Number.isFinite(lm.browY)) {
    browIY = Math.round(lm.browY / vs);
  } else if (typeof fm?.browBaseY === 'number' && Number.isFinite(fm.browBaseY)) {
    browIY = Math.round(fm.browBaseY);
  } else if (typeof fm?.yTop === 'number' && Number.isFinite(fm.yTop)) {
    browIY = Math.round(fm.yTop) + 2;
  } else if (faceStyle === 'planar_noir') {
    browIY = Math.round(eyeCenterY / vs) + 4;
  } else {
    browIY = Math.round(eyeCenterY / vs) + 3;
  }

  const chinW = fm?.planarChinW ?? 7;
  const tuskAbsX = faceStyle === 'planar_noir' ? Math.max(3, Math.min(4, Math.floor(chinW / 2))) : 3;

  return { faceStyle, chinY, crownY, headH, fzV, eyeRowV, mouthIY, browIY, tuskAbsX };
}

export function sculptHalfOrcTusks(brush, lm, opts = {}) {
  const vs = opts.voxelSizeMeters ?? 0.01;
  const grid = opts.grid ?? null;
  const helpers = makePartHelpers(grid, vs);
  const { faceStyle, fzV, mouthIY, tuskAbsX } = resolveMouthAndBrowMetrics(lm, opts, vs);

  const tuskRootHex = opts.tuskRootHex ?? 0xcfc2a4;
  const tuskMidHex = opts.tuskMidHex ?? 0xe9e1cd;
  const tuskTipHex = opts.tuskTipHex ?? 0xf7f2e4;
  const capMode = opts.tuskCap;
  const hasCap = Boolean(capMode);
  const isBrassCap = capMode === 'brass' || capMode === 'gold';
  const capHex = opts.tuskCapHex ?? (isBrassCap ? 0xd9a13b : 0x7b8594);
  const capHiHex = lerpColorHex(capHex, 0xf1f5f9, 0.34);

  const boneMat = grid?._matIndexByKey?.has('carved_bone')
    ? 'carved_bone'
    : resolveMaterialKey(grid, 'bone_horn', ['scale']);
  const capMat = resolveMaterialKey(
    grid,
    isBrassCap ? 'brass_metal' : 'forged_metal',
    isBrassCap ? ['brass', 'forged_metal'] : ['metal', 'forged_metal'],
  );

  // Probe symmetric jaw/lip front surface Z strictly outside existing skin/lip voxels.
  const zScanHi = fzV + 6;
  const zScanLo = Math.max(2, fzV - 4);
  const surfRoot = helpers.findFrontSurfaceSymZ(tuskAbsX, mouthIY - 1, zScanHi, zScanLo) ?? fzV;
  const surfMid = helpers.findFrontSurfaceSymZ(tuskAbsX, mouthIY, zScanHi, zScanLo) ?? surfRoot;
  const anchorZ = Math.min(surfRoot, surfMid);
  const rootZ = anchorZ + 1;
  const outerZ = rootZ + 1;

  let placedVoxels = 0;
  let capVoxels = 0;

  for (const sgn of [-1, 1]) {
    const ix = sgn * tuskAbsX;
    // Lower jaw root seated flush outside lower lip corner
    if (helpers.setIfEmpty(brush, ix, mouthIY - 1, rootZ, tuskRootHex, boneMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, ix, mouthIY - 1, outerZ, tuskRootHex, boneMat)) placedVoxels += 1;

    // Mid-shaft emerging upward along outer lip line (optional forged iron or brass cap band)
    const midCol = hasCap ? capHex : tuskMidHex;
    const midMat = hasCap ? capMat : boneMat;
    if (helpers.setIfEmpty(brush, ix, mouthIY, rootZ, tuskMidHex, boneMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, ix, mouthIY, outerZ, midCol, midMat)) {
      placedVoxels += 1;
      if (hasCap) capVoxels += 1;
    }

    if (hasCap) {
      // Side forged collar rivet band hugging the mid-shaft exterior
      const sideX = sgn * (tuskAbsX + 1);
      if (helpers.setIfEmpty(brush, sideX, mouthIY, rootZ, capHiHex, capMat)) {
        placedVoxels += 1;
        capVoxels += 1;
      }
    }

    // Heroic upturned ivory canine tip clearing the mouth window cleanly
    const tipBaseY = mouthIY + 1;
    if (helpers.setIfEmpty(brush, ix, tipBaseY, outerZ, hasCap ? capHiHex : tuskMidHex, hasCap ? capMat : boneMat)) {
      placedVoxels += 1;
      if (hasCap) capVoxels += 1;
    }
    const tipTopZ = faceStyle === 'planar_noir' ? outerZ : outerZ;
    if (helpers.setIfEmpty(brush, ix, tipBaseY + 1, tipTopZ, tuskTipHex, boneMat)) placedVoxels += 1;
  }

  return {
    partId: 'species_module_half_orc_tusks',
    bone: 'jaw',
    parentBone: 'head',
    overlay: true,
    seam: 'lower_lip_corner_flush',
    faceStyle,
    tuskCap: hasCap ? (isBrassCap ? 'brass' : 'iron') : null,
    capVoxels,
    placedVoxels,
  };
}

export function sculptHalfOrcBrowScars(brush, lm, opts = {}) {
  const vs = opts.voxelSizeMeters ?? 0.01;
  const grid = opts.grid ?? null;
  const helpers = makePartHelpers(grid, vs);
  const { faceStyle, fzV, browIY } = resolveMouthAndBrowMetrics(lm, opts, vs);

  const skinToneHex = opts.skinToneHex ?? 0x768d68;
  const ridgeHi = lerpColorHex(skinToneHex, 0xa8be91, 0.34);
  const ridgeDeep = shadeColorHex(skinToneHex, 0.72, -0.03);
  const scarTone = opts.scarHex ?? lerpColorHex(skinToneHex, 0xd4cab3, 0.52);

  const skinMat = resolveMaterialKey(grid, 'skin_living', []);
  const scarMat = grid?._matIndexByKey?.has('carved_bone')
    ? 'carved_bone'
    : resolveMaterialKey(grid, 'bone_horn', ['scale']);

  // Keep strictly above brow/eyebrow row so eyes, eyelids, and eyebrows are 100% preserved.
  const ridgeY = browIY + (faceStyle === 'planar_noir' ? 1 : 2);
  const zScanHi = fzV + 6;
  const zScanLo = Math.max(2, fzV - 4);
  let placedVoxels = 0;

  // Symmetric sculpted warrior supraorbital brow crest + notched scar highlights
  const crestPattern = [
    { absX: 2, dy: 0, col: ridgeDeep, mat: skinMat },
    { absX: 3, dy: 0, col: ridgeHi, mat: skinMat },
    { absX: 4, dy: 0, col: ridgeHi, mat: skinMat },
    { absX: 5, dy: 1, col: scarTone, mat: scarMat },
    { absX: 6, dy: 1, col: ridgeHi, mat: skinMat },
    { absX: 5, dy: 2, col: scarTone, mat: scarMat },
  ];

  const probedCrest = crestPattern.map((pt) => {
    const iy = ridgeY + pt.dy;
    const surfZ = helpers.findFrontSurfaceSymZ(pt.absX, iy, zScanHi, zScanLo) ?? fzV;
    return { ...pt, iy, zOut: surfZ + 1 };
  });

  for (const sgn of [-1, 1]) {
    for (const pt of probedCrest) {
      if (helpers.setIfEmpty(brush, sgn * pt.absX, pt.iy, pt.zOut, pt.col, pt.mat)) {
        placedVoxels += 1;
      }
    }
  }

  // Optional single-side veteran diagonal brow scar (off by default to preserve mirror symmetry)
  if (opts.asymmetricScarSide === 'L' || opts.asymmetricScarSide === 'R') {
    const sgn = opts.asymmetricScarSide === 'L' ? -1 : 1;
    for (let k = 0; k < 2; k += 1) {
      const absX = 4 + k;
      const iy = ridgeY + 2 + k;
      const surfZ = helpers.findFrontSurfaceZ(sgn * absX, iy, zScanHi, zScanLo) ?? fzV;
      if (helpers.setIfEmpty(brush, sgn * absX, iy, surfZ + 1, scarTone, scarMat)) {
        placedVoxels += 1;
      }
    }
  }

  return {
    partId: 'species_module_half_orc_brow_scars',
    bone: 'head',
    overlay: true,
    seam: 'supraorbital_exterior_flush',
    faceStyle,
    asymmetricScarSide: opts.asymmetricScarSide ?? null,
    placedVoxels,
  };
}

export function sculptHalfOrcParts(brush, lm, opts = {}) {
  const tuskPart = sculptHalfOrcTusks(brush, lm, opts);
  const browPart = sculptHalfOrcBrowScars(brush, lm, opts);

  return {
    floatingAccentParts: [],
    modularParts: [tuskPart, browPart],
    surfaceMaterialOverlays: [],
  };
}
