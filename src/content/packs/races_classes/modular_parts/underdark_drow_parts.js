/**
 * @file src/content/packs/races_classes/modular_parts/underdark_drow_parts.js
 * Species-unique modular anatomy and ornament parts for Underdark Obsidian Drow
 * (`c2_rc_race_underdark_drow`).
 *
 * Exports:
 *   - `sculptDrowSweptEars(brush, lm, opts)`: elongated backward-swept Drow ears extending
 *     from ear anchor landmarks (`lm.earX`, `lm.earY`, `lm.earZ`) without overwriting hair
 *     or skin voxels.
 *   - `sculptDrowHouseEarCuffs(brush, lm, opts)`: silver-filigree and violet crystal ear
 *     cuffs hugging the swept Drow ear curve with exact left/right X mirror symmetry.
 *   - `sculptUnderdarkDrowParts(brush, lm, opts)`: combined convenience wrapper.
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

function resolveDrowEarFrame(lm, opts = {}, helpers = null, vs = 0.01) {
  const faceStyle = resolveFaceStyle(lm, opts);
  const fm = opts.faceMetrics || null;
  const chinY = fm?.chinY ?? lm.chinY ?? 1.467;
  const crownY = fm?.crownY ?? lm.headCrownY ?? (chinY + 0.232);
  const headH = Math.max(0.18, fm?.headH ?? (crownY - chinY));
  const headXZScale = Math.max(0.75, fm?.headXZScale ?? ((lm.faceFrontZ ?? 0.097) / 0.100));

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
  const probedAbsX = helpers?.findOuterSideMinAbsX(earIY, earIZ, 15, 5);
  const baseAbsX = probedAbsX != null ? probedAbsX + 1 : fallbackAbsX;

  const reachX = faceStyle === 'planar_noir' ? 6 : Math.round(6.2 * headXZScale);
  const riseY = faceStyle === 'planar_noir' ? 2.5 : 2.8;
  const sweepZ = faceStyle === 'planar_noir' ? -5.5 : -5.2 * headXZScale;

  const samplePoint = (t) => ({
    absX: Math.round(baseAbsX + t * reachX),
    y: Math.round(earIY + t * riseY + t * t * 0.6),
    z: Math.round(earIZ + t * sweepZ),
  });

  return { faceStyle, headH, headXZScale, baseAbsX, earIY, earIZ, reachX, riseY, sweepZ, samplePoint };
}

export function sculptDrowSweptEars(brush, lm, opts = {}) {
  const vs = opts.voxelSizeMeters ?? 0.01;
  const grid = opts.grid ?? null;
  const helpers = makePartHelpers(grid, vs);
  const frame = resolveDrowEarFrame(lm, opts, helpers, vs);

  const skinBase = opts.skinToneHex ?? 0x4b435c;
  const helixHi = lerpColorHex(skinBase, 0x8b80a8, 0.38);
  const earTip = lerpColorHex(skinBase, 0x756a92, 0.30);
  const conchaDark = shadeColorHex(skinBase, 0.66, -0.04);
  const skinMat = resolveMaterialKey(grid, 'skin_living', []);

  let placedVoxels = 0;
  const steps = 16;

  for (const sgn of [-1, 1]) {
    for (let k = 0; k <= steps; k += 1) {
      const t = k / steps;
      const pt = frame.samplePoint(t);
      const ix = sgn * pt.absX;
      const halfH = t < 0.62 ? 1 : 0;

      for (let dy = -halfH; dy <= halfH; dy += 1) {
        const isHelix = dy === halfH || t > 0.78;
        const isConcha = dy === 0 && t >= 0.08 && t <= 0.56;
        const col = isHelix ? (t > 0.85 ? earTip : helixHi) : isConcha ? conchaDark : skinBase;
        if (helpers.setIfEmpty(brush, ix, pt.y + dy, pt.z, col, skinMat)) placedVoxels += 1;

        if (t < 0.74) {
          const backCol = dy === halfH ? skinBase : conchaDark;
          if (helpers.setIfEmpty(brush, ix, pt.y + dy, pt.z - 1, backCol, skinMat)) placedVoxels += 1;
        }
      }
    }
  }

  const tip = frame.samplePoint(1.0);
  return {
    partId: 'species_module_drow_swept_ears',
    bone: 'head',
    anchors: ['head.ear.L', 'head.ear.R'],
    overlay: true,
    seam: 'ear_anchor_flush',
    faceStyle: frame.faceStyle,
    earTipOffsets: {
      L: [-tip.absX * vs, tip.y * vs, tip.z * vs],
      R: [tip.absX * vs, tip.y * vs, tip.z * vs],
    },
    placedVoxels,
  };
}

export function sculptDrowHouseEarCuffs(brush, lm, opts = {}) {
  const vs = opts.voxelSizeMeters ?? 0.01;
  const grid = opts.grid ?? null;
  const helpers = makePartHelpers(grid, vs);
  const frame = resolveDrowEarFrame(lm, opts, helpers, vs);

  const silverBright = opts.silverHex ?? 0xdbe4f0;
  const silverMuted = shadeColorHex(silverBright, 0.72, -0.02);
  const gemViolet = opts.gemHex ?? 0xd946ef;
  const gemHi = lerpColorHex(gemViolet, 0xf5d0fe, 0.42);

  const metalMat = resolveMaterialKey(grid, 'forged_metal', ['metal']);
  const gemMat = resolveMaterialKey(grid, 'glaze_gem', ['glaze', 'emissive_rune']);

  // House filigree cuffs positioned cleanly along the lower-mid and outer-upper helix of the swept ear
  const lowerMid = frame.samplePoint(0.40);
  const upperOuter = frame.samplePoint(0.72);
  let placedVoxels = 0;

  for (const sgn of [-1, 1]) {
    // Inner silver house cuff band with hanging violet crystal drop
    const mx = sgn * lowerMid.absX;
    if (helpers.setIfEmpty(brush, mx, lowerMid.y + 1, lowerMid.z + 1, silverBright, metalMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, mx, lowerMid.y, lowerMid.z + 1, silverMuted, metalMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, mx, lowerMid.y - 1, lowerMid.z + 1, silverBright, metalMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, mx, lowerMid.y - 2, lowerMid.z, silverMuted, metalMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, mx, lowerMid.y - 2, lowerMid.z + 1, gemViolet, gemMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, mx, lowerMid.y + 2, lowerMid.z, silverBright, metalMat)) placedVoxels += 1;

    // Outer silver filigree helix ring with luminous amethyst crystal stud
    const ox = sgn * upperOuter.absX;
    if (helpers.setIfEmpty(brush, ox, upperOuter.y + 1, upperOuter.z, silverBright, metalMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, ox, upperOuter.y, upperOuter.z + 1, gemHi, gemMat)) placedVoxels += 1;
    if (helpers.setIfEmpty(brush, ox, upperOuter.y - 1, upperOuter.z, silverMuted, metalMat)) placedVoxels += 1;
  }

  return {
    partId: 'species_module_drow_house_ear_cuffs',
    bone: 'head',
    anchors: ['head.ear.L', 'head.ear.R'],
    overlay: true,
    seam: 'drow_ear_helix_wrap',
    faceStyle: frame.faceStyle,
    placedVoxels,
  };
}

export function sculptUnderdarkDrowParts(brush, lm, opts = {}) {
  const earsPart = sculptDrowSweptEars(brush, lm, opts);
  const cuffsPart = sculptDrowHouseEarCuffs(brush, lm, opts);

  return {
    floatingAccentParts: [],
    modularParts: [earsPart, cuffsPart],
    surfaceMaterialOverlays: [],
  };
}
