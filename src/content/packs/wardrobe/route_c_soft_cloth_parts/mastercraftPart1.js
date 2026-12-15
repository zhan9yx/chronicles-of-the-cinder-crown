/**
 * @file src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 13 Carbon-03 (Part 1 of 2):
 *   - 8 Detachable Route C v3 Mastercraft Long Capes and Traveler Cloaks
 *   - 8 Detachable Route C v3 Mastercraft Pleated Battle Skirts, Robe Tails, Tassets and Formal Trains
 *
 * Preserves dual-channel dye responsiveness (primaryDyeHex / secondaryDyeHex), fixed metallic hardware,
 * Route C v2 soft-cloth physics metadata, continuous zero-gap drape sheets, and single 6-connected components.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  SOFT_CLOTH_SHARED_MATERIAL_KEYS,
  parseDyeHex,
} from './softClothVoxelMesher.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function resolveGarmentDyes(ctx, defaultPri, defaultSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.colorPrimary ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.colorSecondary ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defaultPri),
    secHex: parseDyeHex(rawSec, defaultSec),
  };
}

function finalizeSoftClothGarment(id, g, ctx, entryMeta = null) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  if (entryMeta) {
    const gm = entryMeta.garmentMeta;
    Object.assign(h.object3D, {
      slot: gm?.slot ?? 'cloak_backpiece',
      shellLayer: gm?.shellLayer ?? 4,
      shellOffsetMeters: gm?.shellOffsetMeters ?? 0.04,
      domain: 'wardrobe',
      hybridRenderHints: entryMeta.hybridRenderHints,
      sharedMaterialKeys: [...SOFT_CLOTH_SHARED_MATERIAL_KEYS],
    });
    Object.assign(h.object3D.userData, {
      slot: gm?.slot ?? 'cloak_backpiece',
      shellLayer: gm?.shellLayer ?? 4,
      shellOffsetMeters: gm?.shellOffsetMeters ?? 0.04,
      hybridRenderHints: entryMeta.hybridRenderHints,
    });
  }
  return h;
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridgeManhattan6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_MATTE) {
  let x = ax;
  let y = ay;
  let z = az;
  while (x !== bx || y !== by || z !== bz) {
    if (x !== bx) x += bx > x ? 1 : -1;
    else if (y !== by) y += by > y ? 1 : -1;
    else if (z !== bz) z += bz > z ? 1 : -1;
    if (!g.isSolid(x, y, z)) {
      const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      g.set(x, y, z, c, mat);
    }
  }
}

/**
 * Welds the most recently stamped `drape(...)` sheet `(uSteps + 1) x (vSteps + 1)` into a
 * guaranteed 6-connected double-layered cloth membrane (outer textile + inner lining)
 * without ever clearing any cell in `g.drapes` (`0 DRAPE_GAP`, `0 DISCONNECTED`).
 */
function weldLatestDrapeAndLining(g, uSteps, vSteps, liningOffsetFn, liningColorFn, mat = MAT_MATTE) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length !== cols * rows) return;

  // 1. Bridge any diagonal sample jumps along u and v so the sheet is 100% 6-connected
  for (let iv = 0; iv < rows; iv += 1) {
    for (let iu = 0; iu < cols; iu += 1) {
      const idx = sheet[iv * cols + iu];
      const [x, y, z] = coordsOfIndex(g, idx);
      if (iu + 1 < cols) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[iv * cols + iu + 1]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
      if (iv + 1 < rows) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[(iv + 1) * cols + iu]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
    }
  }

  // 2. Stamp 1-voxel inner lining face behind every sheet sample
  for (let i = 0; i < sheet.length; i += 1) {
    const [x, y, z] = coordsOfIndex(g, sheet[i]);
    const [dx, dy, dz] = liningOffsetFn(x, y, z);
    const lx = clampInt(x + dx, 1, g.dimX - 2);
    const ly = clampInt(y + dy, 1, g.dimY - 2);
    const lz = clampInt(z + dz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const col = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, col, mat);
    }
  }
}

/**
 * Sculpts a rich multi-flute wearable cape panel with wrap-around shoulders, deep vertical
 * fold ridges/valleys, optional asymmetric/sawtooth/scalloped hem curve, and inner lining.
 */
function sculptCapeDrapePanel(g, cfg) {
  const {
    cx,
    uMin = -1,
    uMax = 1,
    yTop,
    yTopDropFn = null,
    yBottom,
    uSteps = 56,
    vSteps = 92,
    topHalfW = 19,
    hemHalfW = 31,
    zShoulder = 24,
    zBillow = 11,
    wrapDepth = 6.5,
    folds = 7,
    foldAmpTop = 0.9,
    foldAmpHem = 2.8,
    hemDropFn = null,
    outerColorFn,
    liningColorFn,
  } = cfg;

  drape(
    g,
    uSteps,
    vSteps,
    (iu, iv) => {
      const u = uMin + (uMax - uMin) * (iu / uSteps);
      const v = iv / vSteps;
      const halfW = topHalfW + (hemHalfW - topHalfW) * Math.pow(v, 0.86);
      const topHere = yTopDropFn ? yTop + yTopDropFn(u) : yTop;
      const hemHere = hemDropFn ? yBottom + hemDropFn(u) : yBottom;
      const py = clampInt(topHere - (topHere - hemHere) * v, 2, g.dimY - 3);

      const shoulderWrap = Math.pow(Math.abs(u), 1.65) * wrapDepth * (1 - 0.52 * v);
      const pleatWave = Math.cos(u * Math.PI * folds);
      const amp = foldAmpTop + (foldAmpHem - foldAmpTop) * Math.pow(v, 0.92);
      const pz = clampInt(
        zShoulder + shoulderWrap - zBillow * Math.pow(v, 1.16) + pleatWave * amp,
        2,
        g.dimZ - 4
      );
      const px = clampInt(cx + u * halfW, 2, g.dimX - 3);
      return [px, py, pz];
    },
    (x, y, z) => {
      const uEst = (x - cx) / Math.max(10, hemHalfW * 0.86);
      const crest = Math.round((0.5 + 0.5 * Math.cos(uEst * Math.PI * folds)) * 4) / 4;
      return shadeColorHex(outerColorFn(x, y, z, uEst), 0.72 + 0.30 * crest);
    },
    MAT_MATTE
  );

  weldLatestDrapeAndLining(
    g,
    uSteps,
    vSteps,
    () => [0, 0, 1],
    (x, y, z) => {
      const uEst = (x - cx) / Math.max(10, hemHalfW * 0.86);
      const crest = Math.round((0.5 + 0.5 * Math.cos(uEst * Math.PI * folds)) * 3) / 3;
      return shadeColorHex(liningColorFn(x, y, z, uEst), 0.74 + 0.24 * crest);
    },
    MAT_MATTE
  );
}

/**
 * Sculpts a wearable shoulder yoke arch + upturned collar / neck opening connected cleanly
 * to the top edge of a cape drape at `yTop` and `zShoulder`.
 */
function sculptShoulderYokeAndCollar(g, cfg) {
  const {
    cx,
    cz,
    yTop,
    shoulderHalfW = 19,
    rightCutCols = 0,
    yokeColorFn,
    collarHeight = 9,
    collarColorFn,
    collarTrimFn = null,
    frontGapDeg = 58,
  } = cfg;

  // Curved anatomical shoulder yoke arch bridging back cape top to front clavicle tips
  const xLo = -shoulderHalfW;
  const xHi = shoulderHalfW - rightCutCols;
  for (let dx = xLo; dx <= xHi; dx += 1) {
    const absU = Math.abs(dx) / shoulderHalfW;
    if (Math.abs(dx) <= 6) {
      // Rear neck bridge connecting left and right shoulders behind the collar
      const py = yTop + 1;
      g.ellipsoid(cx + dx, py, cz - 4, 1.8, 2.0, 2.4, yokeColorFn, MAT_MATTE);
    } else {
      const slopeDrop = Math.round(Math.pow((Math.abs(dx) - 6) / (shoulderHalfW - 6), 1.4) * 4);
      const py = yTop + 1 - slopeDrop;
      const zFrontReach = Math.round(5.5 * (1 - 0.35 * absU));
      for (let dz = -4; dz <= zFrontReach; dz += 1) {
        const dome = dz > 0 ? -Math.round((dz * dz) / 14) : 0;
        g.box(
          cx + dx,
          py + dome - 1,
          cz + dz,
          cx + dx,
          py + dome + 1,
          cz + dz,
          yokeColorFn,
          MAT_MATTE
        );
      }
    }
  }

  if (collarHeight <= 0) return;

  // Horseshoe standing / turned collar around neck (`+Z` is front chest opening)
  const halfGap = frontGapDeg / 2;
  for (let deg = -180; deg <= 180; deg += 4) {
    // 90 deg is +Z front center
    const distFromFront = Math.abs((((deg - 90 + 540) % 360) - 180));
    if (distFromFront < halfGap) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= collarHeight; h += 1) {
      const flare = h * 0.24;
      const rx = 7.4 + flare;
      const rz = 5.8 + flare * 0.7;
      const px = Math.round(cx + Math.cos(rad) * rx);
      const pz = Math.round(cz + Math.sin(rad) * rz);
      const py = yTop + 1 + h;
      const isEdge =
        collarTrimFn &&
        (h >= collarHeight - 1 || distFromFront <= halfGap + 7);
      const colFn = isEdge ? collarTrimFn : collarColorFn;
      g.box(px, py, pz, px + 1, py, pz + 1, colFn, MAT_MATTE);
    }
  }
}

/**
 * Sculpts a wide anatomical elliptical waist-cinch belt / girdle (`yBeltLo..yBeltHi`)
 * with 2-3 voxel wall thickness, trim borders, and optional metal rivets.
 */
function sculptWaistBeltGirdle(g, cfg) {
  const {
    cx,
    cz,
    y0,
    y1,
    rx = 16.5,
    rz = 12.5,
    thick = 2.4,
    beltColorFn,
    trimColorFn = null,
    rivetColorFn = null,
    rivetRows = [],
    rivetStepDeg = 24,
  } = cfg;

  for (let y = y0; y <= y1; y += 1) {
    const isTrim = trimColorFn && (y === y0 || y === y1);
    const colFn = isTrim ? trimColorFn : beltColorFn;
    for (let deg = 0; deg < 360; deg += 3) {
      const rad = (deg * Math.PI) / 180;
      const c = Math.cos(rad);
      const s = Math.sin(rad);
      for (let t = 0; t <= thick; t += 0.85) {
        const px = clampInt(cx + c * (rx + t), 2, g.dimX - 3);
        const pz = clampInt(cz + s * (rz + t), 2, g.dimZ - 3);
        g.set(px, y, pz, colFn(px, y, pz), MAT_MATTE);
      }
    }
  }

  if (rivetColorFn && rivetRows.length > 0) {
    for (const ry of rivetRows) {
      for (let deg = 0; deg < 360; deg += rivetStepDeg) {
        if (deg > 76 && deg < 104) continue; // leave center front clear for main buckle
        const rad = (deg * Math.PI) / 180;
        const px = clampInt(cx + Math.cos(rad) * (rx + thick + 0.6), 2, g.dimX - 3);
        const pz = clampInt(cz + Math.sin(rad) * (rz + thick + 0.6), 2, g.dimZ - 3);
        g.box(px, ry, pz, px, ry + 1, pz, rivetColorFn, MAT_METAL);
      }
    }
  }
}

/**
 * Sculpts a curved pleated skirt / robe panel over angular arc `[degStart, degEnd]`
 * (where `90 deg` is `+Z` front, `-90 / 270 deg` is `-Z` rear, `0 deg` is `+X`, `180 deg` is `-X`)
 * using genuine `drape(...)` and inward radial lining welding (`0 DRAPE_GAP`, `0 DISCONNECTED`).
 */
function sculptRadialSkirtDrape(g, cfg) {
  const {
    cx,
    cz,
    degStart,
    degEnd,
    yTop,
    yBottom,
    uSteps = 72,
    vSteps = 64,
    rxTop = 16.8,
    rzTop = 12.8,
    rxHem = 25.5,
    rzHem = 20.5,
    zTrainPull = 0,
    pleats = 14,
    pleatAmpTop = 0.5,
    pleatAmpHem = 2.1,
    hemYFn = null,
    topYFn = null,
    outerColorFn,
    liningColorFn,
  } = cfg;

  drape(
    g,
    uSteps,
    vSteps,
    (iu, iv) => {
      const uNorm = iu / uSteps;
      const v = iv / vSteps;
      const deg = degStart + (degEnd - degStart) * uNorm;
      const rad = (deg * Math.PI) / 180;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);

      const yTopHere = topYFn ? yTop + topYFn(uNorm, deg) : yTop;
      const yHemHere = hemYFn ? yBottom + hemYFn(uNorm, deg) : yBottom;
      const py = clampInt(yTopHere - (yTopHere - yHemHere) * v, 2, g.dimY - 3);

      const flare = Math.pow(v, 0.88);
      const pleatWave = Math.cos((deg * Math.PI * pleats) / 180);
      const amp = pleatAmpTop + (pleatAmpHem - pleatAmpTop) * flare;
      const rx = rxTop + (rxHem - rxTop) * flare + pleatWave * amp;
      const rz = rzTop + (rzHem - rzTop) * flare + pleatWave * amp;
      const rearWeight = sinA < 0 ? Math.pow(-sinA, 1.4) : 0;
      const zShift = -zTrainPull * rearWeight * Math.pow(v, 1.15);

      const px = clampInt(cx + cosA * rx, 2, g.dimX - 3);
      const pz = clampInt(cz + sinA * rz + zShift, 2, g.dimZ - 3);
      return [px, py, pz];
    },
    (x, y, z) => {
      const ang = Math.atan2(z - cz, x - cx);
      const crest = Math.round((0.5 + 0.5 * Math.cos(ang * pleats)) * 4) / 4;
      return shadeColorHex(outerColorFn(x, y, z, ang), 0.73 + 0.29 * crest);
    },
    MAT_MATTE
  );

  weldLatestDrapeAndLining(
    g,
    uSteps,
    vSteps,
    (x, _y, z) => {
      const dx = cx - x;
      const dz = cz - z;
      const len = Math.hypot(dx, dz) || 1;
      return [Math.round(dx / len), 0, Math.round(dz / len)];
    },
    (x, y, z) => {
      const ang = Math.atan2(z - cz, x - cx);
      const crest = Math.round((0.5 + 0.5 * Math.cos(ang * pleats)) * 3) / 3;
      return shadeColorHex(liningColorFn(x, y, z, ang), 0.74 + 0.24 * crest);
    },
    MAT_MATTE
  );
}

/* ==========================================================================
 * GROUP 1: 8 LONG CAPES & TRAVELER CLOAKS (slot: 'cloak_backpiece')
 * ========================================================================== */

/**
 * 1. 绯绒长披风 (c7_cloth_cape_crimson_velvet)
 * Royal Morningstar heavy crimson velvet court cape, gold-brocade standing collar & hem filigree,
 * 7 deep organ-pipe pleats, wine-satin lining, twin square brass clasps & draped double chain.
 */
function buildCapeCrimsonVelvet(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x8f242c, 0xd8b25c);
  const g = grid(74, 120, 38, 0.0082);
  const velvet = paint('silk', priHex);
  const deepWineLining = paint('silk', shadeColorHex(priHex, 0.62));
  const goldBrocade = paint('silk', secHex);
  const goldShadow = paint('silk', shadeColorHex(secHex, 0.76));
  const brass = paint('metal', 0xd6a648);
  const darkBrass = paint('metal', 0x8c6624);

  const cx = 37;
  const cz = 25;

  sculptCapeDrapePanel(g, {
    cx,
    yTop: 103,
    yBottom: 3,
    uSteps: 58,
    vSteps: 96,
    topHalfW: 18,
    hemHalfW: 31,
    zShoulder: cz - 3,
    zBillow: 12.5,
    wrapDepth: 6.2,
    folds: 7,
    foldAmpTop: 0.9,
    foldAmpHem: 2.8,
    hemDropFn: (u) => Math.round((1 - u * u) * -1.5),
    outerColorFn: (x, y, z, uEst) => {
      const sideDist = Math.abs(uEst);
      if (y <= 7 || sideDist >= 0.91) return goldBrocade(x, y, z);
      if (y <= 11 && ((x + y) % 4 === 0 || y === 10)) return goldShadow(x, y, z);
      if (sideDist >= 0.84 && y % 4 === 0) return goldShadow(x, y, z);
      return velvet(x, y, z);
    },
    liningColorFn: deepWineLining,
  });

  sculptShoulderYokeAndCollar(g, {
    cx,
    cz,
    yTop: 103,
    shoulderHalfW: 18,
    yokeColorFn: (x, y, z) => (Math.abs(x - cx) >= 16 ? goldBrocade(x, y, z) : velvet(x, y, z)),
    collarHeight: 11,
    collarColorFn: velvet,
    collarTrimFn: goldBrocade,
    frontGapDeg: 54,
  });

  // Front velvet chest lapel straps + twin sculpted square relief brass shoulder clasps + double chain
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 12, 104, cz + 2],
        [cx + sx * 10, 99, cz + 5],
        [cx + sx * 8, 94, cz + 6],
      ],
      velvet,
      2.0,
      MAT_MATTE
    );
    // Square embossed brass shoulder clasp with recessed crimson jewel core
    g.box(cx + sx * 8 - 2, 95, cz + 5, cx + sx * 8 + 2, 100, cz + 7, brass, MAT_METAL);
    g.box(cx + sx * 8 - 1, 96, cz + 7, cx + sx * 8 + 1, 99, cz + 8, darkBrass, MAT_METAL);
    g.set(cx + sx * 8, 97, cz + 8, priHex, MAT_MATTE);
  }
  strand(
    g,
    [
      [cx - 7, 97, cz + 7],
      [cx - 3, 93, cz + 8],
      [cx, 92, cz + 8],
      [cx + 3, 93, cz + 8],
      [cx + 7, 97, cz + 7],
    ],
    brass,
    0.9,
    MAT_METAL
  );
  strand(
    g,
    [
      [cx - 7, 95, cz + 7],
      [cx, 88, cz + 8],
      [cx + 7, 95, cz + 7],
    ],
    darkBrass,
    0.8,
    MAT_METAL
  );

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 2. 灰麻旅斗篷 (c7_cloth_cloak_ash_linen)
 * Weather-resistant coarse ash-linen hooded traveler cloak, charcoal mud-guard double hem,
 * full multi-fold draped cowl hood around neck, drawstring cords & forged dark-iron cross-pin clasp.
 */
function buildCloakAshLinen(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x73797e, 0x4c545c);
  const g = grid(74, 118, 40, 0.0080);
  const ashLinen = paint('thatch', priHex);
  const linenInner = paint('plaster', shadeColorHex(priHex, 0.72));
  const charcoalTrim = paint('silk', secHex);
  const mudEdge = paint('thatch', shadeColorHex(secHex, 0.82));
  const cord = paint('plaster', 0xc9bfa8);
  const darkIron = paint('metal', 0x3b4149);

  const cx = 37;
  const cz = 25;

  sculptCapeDrapePanel(g, {
    cx,
    yTop: 100,
    yBottom: 3,
    uSteps: 58,
    vSteps: 96,
    topHalfW: 19,
    hemHalfW: 31,
    zShoulder: cz - 3,
    zBillow: 12,
    wrapDepth: 7.0,
    folds: 5,
    foldAmpTop: 0.8,
    foldAmpHem: 2.7,
    outerColorFn: (x, y, z, uEst) => {
      if (y <= 6) return mudEdge(x, y, z);
      if (y <= 11 || Math.abs(uEst) >= 0.90) return charcoalTrim(x, y, z);
      if (y === 14 && x % 2 === 0) return charcoalTrim(x, y, z);
      return ashLinen(x, y, z);
    },
    liningColorFn: linenInner,
  });

  sculptShoulderYokeAndCollar(g, {
    cx,
    cz,
    yTop: 100,
    shoulderHalfW: 19,
    yokeColorFn: ashLinen,
    collarHeight: 4,
    collarColorFn: charcoalTrim,
    frontGapDeg: 48,
  });

  // Sculpted folded traveler cowl hood resting around neck & draping down upper back (y = 92..112)
  for (let foldTier = 0; foldTier < 3; foldTier += 1) {
    const ry = 103 + foldTier * 3;
    const rx = 12.5 - foldTier * 1.1;
    const rz = 9.5 - foldTier * 0.7;
    for (let deg = -165; deg <= 165; deg += 5) {
      const distFromFront = Math.abs((((deg - 90 + 540) % 360) - 180));
      if (distFromFront < 24 + foldTier * 6) continue;
      const rad = (deg * Math.PI) / 180;
      const backDrop = Math.sin(rad) < 0 ? Math.round(Math.sin(rad) * 3 * (2 - foldTier)) : 0;
      const px = Math.round(cx + Math.cos(rad) * rx);
      const pz = Math.round(cz + Math.sin(rad) * rz - (foldTier === 0 ? 2 : 1));
      const col = foldTier === 1 ? charcoalTrim : ashLinen;
      g.ellipsoid(px, ry + backDrop, pz, 2.0, 1.8, 2.0, col, MAT_MATTE);
    }
  }
  // Pointed folded cowl tail draping onto upper back
  strand(
    g,
    [
      [cx, 105, cz - 11],
      [cx, 97, cz - 14],
      [cx + 1, 90, cz - 15],
    ],
    ashLinen,
    3.4,
    MAT_MATTE
  );
  strand(
    g,
    [
      [cx, 91, cz - 15],
      [cx + 1, 86, cz - 15],
    ],
    charcoalTrim,
    1.8,
    MAT_MATTE
  );

  // Front overlapping storm lapels, hanging drawstring cords & forged dark-iron horizontal pin clasp
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 10, 101, cz + 4],
        [cx + sx * 6, 96, cz + 7],
        [cx + sx * 4, 90, cz + 7],
      ],
      charcoalTrim,
      2.1,
      MAT_MATTE
    );
    // Hanging linen hood drawstring cord welded against front lapel
    strand(
      g,
      [
        [cx + sx * 6, 98, cz + 8],
        [cx + sx * 5, 91, cz + 8],
        [cx + sx * 5, 85, cz + 7],
      ],
      cord,
      0.9,
      MAT_MATTE
    );
    g.ellipsoid(cx + sx * 5, 97, cz + 9, 1.6, 1.6, 1.2, darkIron, MAT_METAL);
  }
  // Horizontal forged iron pin bar piercing both collar loops
  g.box(cx - 8, 97, cz + 9, cx + 8, 98, cz + 10, darkIron, MAT_METAL);

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 3. 双扣骑兵氅 (c7_cloth_cape_twin_clasp_cavalry)
 * Slate-navy cavalry mantle with russet piping, asymmetric sword-arm slanted hem,
 * rear saddle-riding split vent (two separate lower drape wings -> 0 DRAPE_GAP),
 * and twin bronze boss clasps linked by double cavalry chains.
 */
function buildCapeTwinClaspCavalry(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x35485c, 0x9c4a35);
  const g = grid(76, 118, 38, 0.0080);
  const navyBroadcloth = paint('silk', priHex);
  const russetTrim = paint('silk', secHex);
  const russetLining = paint('silk', shadeColorHex(secHex, 0.78));
  const bronze = paint('metal', 0xc69244);
  const antiqueBronze = paint('metal', 0x7d5824);

  const cx = 38;
  const cz = 25;

  // Asymmetric hem height helper: shield side (-X) reaches y = 3, sword side (+X) slants up to y = 17
  const asymHemY = (u) => Math.round(((u + 1) * 0.5) * 14);

  // Upper unified shoulder-to-midback mantle (y = 104 down to y = 46)
  sculptCapeDrapePanel(g, {
    cx,
    uMin: -1,
    uMax: 1,
    yTop: 104,
    yBottom: 46,
    uSteps: 58,
    vSteps: 54,
    topHalfW: 19,
    hemHalfW: 26,
    zShoulder: cz - 3,
    zBillow: 6.5,
    wrapDepth: 6.5,
    folds: 6,
    foldAmpTop: 0.8,
    foldAmpHem: 1.9,
    outerColorFn: (x, y, z, uEst) =>
      Math.abs(uEst) >= 0.90 ? russetTrim(x, y, z) : navyBroadcloth(x, y, z),
    liningColorFn: russetLining,
  });

  // Left & right split lower riding tails (u in [-1, -0.07] and [0.07, 1]) leaving clean center vent
  for (const [uLo, uHi, sign] of [
    [-1.0, -0.07, -1],
    [0.07, 1.0, 1],
  ]) {
    sculptCapeDrapePanel(g, {
      cx,
      uMin: uLo,
      uMax: uHi,
      yTop: 48,
      yBottom: 3,
      uSteps: 30,
      vSteps: 48,
      topHalfW: 25.5,
      hemHalfW: 33,
      zShoulder: cz - 9.2,
      zBillow: 6.2,
      wrapDepth: 2.2,
      folds: 6,
      foldAmpTop: 1.8,
      foldAmpHem: 2.9,
      hemDropFn: asymHemY,
      outerColorFn: (x, y, z, uEst) => {
        const localHem = 3 + asymHemY(uEst);
        const nearVent = sign < 0 ? uEst > -0.15 : uEst < 0.15;
        if (y <= localHem + 3 || Math.abs(uEst) >= 0.90 || nearVent) {
          return russetTrim(x, y, z);
        }
        return navyBroadcloth(x, y, z);
      },
      liningColorFn: russetLining,
    });
  }

  // Brass reinforcement stud bar at apex of rear riding split
  g.box(cx - 3, 47, cz - 11, cx + 3, 50, cz - 9, russetTrim, MAT_MATTE);
  g.box(cx - 1, 48, cz - 12, cx + 1, 49, cz - 11, bronze, MAT_METAL);

  sculptShoulderYokeAndCollar(g, {
    cx,
    cz,
    yTop: 104,
    shoulderHalfW: 19,
    yokeColorFn: navyBroadcloth,
    collarHeight: 9,
    collarColorFn: navyBroadcloth,
    collarTrimFn: russetTrim,
    frontGapDeg: 52,
  });

  // Cavalry shoulder straps with bronze studs + twin embossed bronze boss clasps & draped double chains
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 16, 105, cz],
        [cx + sx * 11, 106, cz + 2],
        [cx + sx * 8, 99, cz + 6],
      ],
      russetTrim,
      1.9,
      MAT_MATTE
    );
    g.box(cx + sx * 14, 106, cz + 1, cx + sx * 14 + 1, 107, cz + 2, bronze, MAT_METAL);
    g.ellipsoid(cx + sx * 8, 99, cz + 7, 2.8, 2.8, 1.8, bronze, MAT_METAL);
    g.ellipsoid(cx + sx * 8, 99, cz + 8, 1.4, 1.4, 1.0, antiqueBronze, MAT_METAL);
  }
  strand(
    g,
    [
      [cx - 8, 99, cz + 7],
      [cx - 3, 95, cz + 8],
      [cx, 94, cz + 8],
      [cx + 3, 95, cz + 8],
      [cx + 8, 99, cz + 7],
    ],
    bronze,
    0.9,
    MAT_METAL
  );
  strand(
    g,
    [
      [cx - 8, 97, cz + 7],
      [cx, 90, cz + 8],
      [cx + 8, 97, cz + 7],
    ],
    antiqueBronze,
    0.85,
    MAT_METAL
  );

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 4. 防雨油布披 (c7_cloth_cloak_rainproof_oilskin)
 * Waxed ochre-brown stormproof oilskin courier cloak with overhanging dark-teal
 * double-shoulder rain-shedding capelet (upper drape tier), drainage ribs & bronze storm hooks.
 */
function buildCloakRainproofOilskin(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x8b6e38, 0x2f4d52);
  const g = grid(74, 112, 38, 0.0084);
  const oilskin = paint('glaze', priHex);
  const canvasLining = paint('thatch', shadeColorHex(priHex, 0.68));
  const tealCapelet = paint('glaze', secHex);
  const tealSeam = paint('silk', shadeColorHex(secHex, 0.80));
  const bronze = paint('metal', 0xb8843a);

  const cx = 37;
  const cz = 25;

  // Main full-length waxed ochre oilskin storm cloak
  sculptCapeDrapePanel(g, {
    cx,
    yTop: 97,
    yBottom: 3,
    uSteps: 54,
    vSteps: 90,
    topHalfW: 17,
    hemHalfW: 29.5,
    zShoulder: cz - 2,
    zBillow: 10.5,
    wrapDepth: 6.0,
    folds: 5,
    foldAmpTop: 0.7,
    foldAmpHem: 2.2,
    outerColorFn: (x, y, z, uEst) => {
      if (y <= 6 || Math.abs(uEst) >= 0.91) return tealSeam(x, y, z);
      // Waterproof vertical taped drainage seams along fold valleys
      const seamPhase = Math.abs(Math.sin(uEst * Math.PI * 5));
      if (seamPhase < 0.09) return tealSeam(x, y, z);
      return oilskin(x, y, z);
    },
    liningColorFn: canvasLining,
  });

  // Secondary overhanging dark-teal rain-shedding shoulder capelet (`双肩防雨覆片`, y = 70..99)
  sculptCapeDrapePanel(g, {
    cx,
    yTop: 99,
    yBottom: 70,
    uSteps: 50,
    vSteps: 30,
    topHalfW: 18.2,
    hemHalfW: 25.5,
    zShoulder: cz - 4,
    zBillow: 5.8,
    wrapDepth: 6.8,
    folds: 7,
    foldAmpTop: 0.6,
    foldAmpHem: 1.7,
    hemDropFn: (u) => Math.round(Math.cos(u * Math.PI * 3.5) * 2.0),
    outerColorFn: (x, y, z, uEst) => {
      if (y <= 73 || Math.abs(uEst) >= 0.90) return oilskin(x, y, z);
      return tealCapelet(x, y, z);
    },
    liningColorFn: tealSeam,
  });

  sculptShoulderYokeAndCollar(g, {
    cx,
    cz,
    yTop: 99,
    shoulderHalfW: 18,
    yokeColorFn: tealCapelet,
    collarHeight: 8,
    collarColorFn: tealCapelet,
    collarTrimFn: oilskin,
    frontGapDeg: 40,
  });

  // Front storm-flap throat placket with 3 riveted bronze rain-hook clasps
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 10, 99, cz + 4],
        [cx + sx * 5, 91, cz + 7],
        [cx + sx * 4, 78, cz + 7],
      ],
      tealCapelet,
      2.2,
      MAT_MATTE
    );
  }
  g.box(cx - 3, 79, cz + 6, cx + 3, 97, cz + 8, tealSeam, MAT_MATTE);
  for (const hy of [82, 88, 94]) {
    g.box(cx - 4, hy, cz + 8, cx + 4, hy + 1, cz + 9, bronze, MAT_METAL);
  }

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 5. 毛边雪原氅 (c7_cloth_cape_furtrim_snowfield)
 * Heavy charcoal double-felt northern expedition greatcape with thick multi-tufted
 * snow-white fur shawl collar, plush fur side & bottom borders, and forged dark-iron clasp chain.
 */
function buildCapeFurtrimSnowfield(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x434952, 0xd9d5c8);
  const g = grid(76, 120, 40, 0.0084);
  const charcoalFelt = paint('silk', priHex);
  const warmLining = paint('thatch', shadeColorHex(priHex, 0.66));
  const snowFur = paint('fur', secHex);
  const frostGuardFur = paint('fur', shadeColorHex(secHex, 0.80));
  const darkIron = paint('metal', 0x3b434d);
  const frostSteel = paint('metal', 0x768290);

  const cx = 38;
  const cz = 25;

  sculptCapeDrapePanel(g, {
    cx,
    yTop: 101,
    yBottom: 3,
    uSteps: 58,
    vSteps: 96,
    topHalfW: 19,
    hemHalfW: 32,
    zShoulder: cz - 3,
    zBillow: 12.2,
    wrapDepth: 6.6,
    folds: 6,
    foldAmpTop: 1.0,
    foldAmpHem: 2.9,
    outerColorFn: (x, y, z, uEst) => {
      if (y <= 9 || Math.abs(uEst) >= 0.88) return snowFur(x, y, z);
      if (y <= 12 || Math.abs(uEst) >= 0.83) return frostGuardFur(x, y, z);
      return charcoalFelt(x, y, z);
    },
    liningColorFn: warmLining,
  });

  sculptShoulderYokeAndCollar(g, {
    cx,
    cz,
    yTop: 101,
    shoulderHalfW: 19,
    yokeColorFn: charcoalFelt,
    collarHeight: 5,
    collarColorFn: snowFur,
    frontGapDeg: 50,
  });

  // Lush sculpted multi-tufted snow-fur shawl mantle wrapping shoulders & cascading down front lapels
  for (let deg = -160; deg <= 160; deg += 5) {
    const distFromFront = Math.abs((((deg - 90 + 540) % 360) - 180));
    if (distFromFront < 24) continue;
    const rad = (deg * Math.PI) / 180;
    const mx = Math.round(cx + Math.cos(rad) * 17.5);
    const mz = Math.round(cz + Math.sin(rad) * 7.8 - 1);
    const tuft = 4 + Math.round(2.5 * Math.abs(Math.sin(deg * 0.19)));
    for (let dy = -tuft; dy <= 5; dy += 1) {
      const fCol = dy < -1 ? frostGuardFur : snowFur;
      g.ellipsoid(mx, 103 + dy, mz, 2.6, 2.1, 2.6, fCol, MAT_MATTE);
    }
  }
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 12, 104, cz + 4],
        [cx + sx * 8, 93, cz + 8],
        [cx + sx * 7, 80, cz + 8],
      ],
      snowFur,
      2.9,
      MAT_MATTE
    );
    // Forged dark-iron northern clasp plates
    g.box(cx + sx * 7 - 2, 92, cz + 9, cx + sx * 7 + 2, 96, cz + 11, darkIron, MAT_METAL);
    g.set(cx + sx * 7, 94, cz + 11, frostSteel(cx, 94, cz), MAT_METAL);
  }
  strand(
    g,
    [
      [cx - 6, 94, cz + 10],
      [cx, 90, cz + 11],
      [cx + 6, 94, cz + 10],
    ],
    frostSteel,
    1.1,
    MAT_METAL
  );

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 6. 暗纹夜行披 (c7_cloth_cloak_shadowweave_night)
 * Matte night-ink stealth scout cloak with dusk-ash subtle diagonal chevron shadow-weave,
 * notched dagged sawtooth lower hem (`锯齿下摆`, parameterized via hemDropFn -> 0 DRAPE_GAP),
 * high close-fitting shadow cowl collar, and matte blackened-iron stealth clasp.
 */
function buildCloakShadowweaveNight(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x26303a, 0x495664);
  const g = grid(72, 108, 36, 0.0078);
  const nightTwill = paint('silk', priHex);
  const deepShadowLining = paint('silk', shadeColorHex(priHex, 0.60));
  const duskWeave = paint('silk', secHex);
  const duskSubtle = paint('silk', shadeColorHex(secHex, 0.82));
  const matteIron = paint('metal', 0x2d333b);
  const gunmetal = paint('metal', 0x525c68);

  const cx = 36;
  const cz = 24;

  // 9 sharp V-shaped dagged sawtooth points along hem (valleys at y = 3, notches rising to y = 12)
  const sawtoothHemFn = (u) => {
    const toothWave = Math.abs((((u + 1) * 4.5) % 1) - 0.5) * 2;
    return Math.round(toothWave * 9);
  };

  sculptCapeDrapePanel(g, {
    cx,
    yTop: 94,
    yBottom: 3,
    uSteps: 64,
    vSteps: 90,
    topHalfW: 17.5,
    hemHalfW: 29,
    zShoulder: cz - 3,
    zBillow: 10.5,
    wrapDepth: 6.2,
    folds: 7,
    foldAmpTop: 0.7,
    foldAmpHem: 2.3,
    hemDropFn: sawtoothHemFn,
    outerColorFn: (x, y, z, uEst) => {
      const localHem = 3 + sawtoothHemFn(uEst);
      if (y <= localHem + 2 || Math.abs(uEst) >= 0.91) return duskWeave(x, y, z);
      // Subtle diagonal shadowweave chevron bands across the twill
      const chevron = (Math.abs(x - cx) + y) % 9;
      if (chevron === 0 || chevron === 1) return duskSubtle(x, y, z);
      return nightTwill(x, y, z);
    },
    liningColorFn: deepShadowLining,
  });

  sculptShoulderYokeAndCollar(g, {
    cx,
    cz,
    yTop: 94,
    shoulderHalfW: 18,
    yokeColorFn: nightTwill,
    collarHeight: 11,
    collarColorFn: nightTwill,
    collarTrimFn: duskWeave,
    frontGapDeg: 34,
  });

  // High wrap-across throat shadow guard + matte black-iron stealth hook buckle
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 9, 96, cz + 4],
        [cx + sx * 4, 92, cz + 7],
        [cx + sx * 2, 86, cz + 7],
      ],
      nightTwill,
      2.2,
      MAT_MATTE
    );
  }
  g.box(cx - 5, 92, cz + 8, cx + 5, 95, cz + 9, matteIron, MAT_METAL);
  g.box(cx - 2, 93, cz + 9, cx + 2, 94, cz + 10, gunmetal, MAT_METAL);

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 7. 金穗礼仪氅 (c7_cloth_cape_goldtassel_ceremonial)
 * Royal ivory-silk brocade ceremonial mantle with embossed gold solar crest on upper back,
 * twin hammered veinsilver heraldic shoulder clasps, scalloped gold bullion hem, and
 * continuous 6-connected hanging golden bell-tassel fringe reaching y = 2 (`0 DISCONNECTED`).
 */
function buildCapeGoldtasselCeremonial(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xe6dfd0, 0xd9a841);
  const g = grid(78, 124, 38, 0.0080);
  const ivoryBrocade = paint('silk', priHex);
  const champagneLining = paint('silk', shadeColorHex(priHex, 0.84));
  const goldBullion = paint('silk', secHex);
  const deepGold = paint('silk', shadeColorHex(secHex, 0.75));
  const veinsilver = paint('metal', 0xa8bfd4);
  const gildedMetal = paint('metal', 0xe2b34c);

  const cx = 39;
  const cz = 25;

  // Scalloped hem curve staying at y = 8..11 so 6-connected golden tassels hang cleanly to y = 2
  const scallopFn = (u) => Math.round(Math.abs(Math.sin(u * Math.PI * 5)) * 3);

  sculptCapeDrapePanel(g, {
    cx,
    yTop: 108,
    yBottom: 8,
    uSteps: 62,
    vSteps: 96,
    topHalfW: 19,
    hemHalfW: 32,
    zShoulder: cz - 3,
    zBillow: 12.2,
    wrapDepth: 6.5,
    folds: 7,
    foldAmpTop: 0.9,
    foldAmpHem: 2.7,
    hemDropFn: scallopFn,
    outerColorFn: (x, y, z, uEst) => {
      const localHem = 8 + scallopFn(uEst);
      if (y <= localHem + 3 || Math.abs(uEst) >= 0.90) return goldBullion(x, y, z);
      if (y <= localHem + 6 && (x + y) % 3 === 0) return deepGold(x, y, z);
      return ivoryBrocade(x, y, z);
    },
    liningColorFn: champagneLining,
  });

  // Continuous 6-connected golden cord & hanging bell-tassel fringe welded directly beneath hem
  for (let x = 6; x <= g.dimX - 7; x += 3) {
    let hemY = -1;
    let hemZ = -1;
    for (let y = 6; y <= 16; y += 1) {
      for (let z = 3; z <= cz; z += 1) {
        if (g.isSolid(x, y, z)) {
          hemY = y;
          hemZ = z;
          break;
        }
      }
      if (hemY >= 0) break;
    }
    if (hemY >= 0) {
      const tasselBottom = x % 6 === 0 ? 2 : 4;
      for (let ty = hemY - 1; ty >= tasselBottom; ty -= 1) {
        const cFn = ty === tasselBottom ? gildedMetal : ty === hemY - 1 ? deepGold : goldBullion;
        const m = ty === tasselBottom ? MAT_METAL : MAT_MATTE;
        g.set(x, ty, hemZ, cFn(x, ty, hemZ), m);
        if (ty <= tasselBottom + 1) {
          g.set(x, ty, hemZ + 1, goldBullion(x, ty, hemZ + 1), MAT_MATTE);
        }
      }
    }
  }

  // Embossed golden solar crest & eight-ray sunburst on upper back (-Z exterior face)
  const crestY = 72;
  for (let deg = 0; deg < 360; deg += 6) {
    const rad = (deg * Math.PI) / 180;
    for (const rLoop of [6, 11]) {
      const ex = clampInt(cx + Math.cos(rad) * rLoop, 8, g.dimX - 9);
      const ey = clampInt(crestY + Math.sin(rad) * rLoop, 30, 98);
      for (let z = 3; z <= cz; z += 1) {
        if (g.isSolid(ex, ey, z)) {
          g.set(ex, ey, Math.max(2, z - 1), goldBullion(ex, ey, z - 1), MAT_MATTE);
          break;
        }
      }
    }
  }
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    const rayLen = k % 2 === 0 ? 14 : 9;
    for (let r = 0; r <= rayLen; r += 1) {
      const ex = clampInt(cx + Math.cos(a) * r, 8, g.dimX - 9);
      const ey = clampInt(crestY + Math.sin(a) * r, 30, 98);
      for (let z = 3; z <= cz; z += 1) {
        if (g.isSolid(ex, ey, z)) {
          const isHub = r <= 2;
          g.set(
            ex,
            ey,
            Math.max(2, z - 1),
            isHub ? veinsilver(ex, ey, z - 1) : goldBullion(ex, ey, z - 1),
            isHub ? MAT_METAL : MAT_MATTE
          );
          break;
        }
      }
    }
  }

  sculptShoulderYokeAndCollar(g, {
    cx,
    cz,
    yTop: 108,
    shoulderHalfW: 19,
    yokeColorFn: (x, y, z) => (Math.abs(x - cx) >= 16 ? goldBullion(x, y, z) : ivoryBrocade(x, y, z)),
    collarHeight: 11,
    collarColorFn: ivoryBrocade,
    collarTrimFn: goldBullion,
    frontGapDeg: 52,
  });

  // Twin veinsilver heraldic shield clasps on shoulders + ceremonial braided gold & silver chest cords
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 13, 109, cz + 2],
        [cx + sx * 9, 102, cz + 6],
      ],
      ivoryBrocade,
      2.1,
      MAT_MATTE
    );
    g.ellipsoid(cx + sx * 9, 103, cz + 7, 2.8, 3.2, 1.8, veinsilver, MAT_METAL);
    g.box(cx + sx * 9 - 1, 102, cz + 8, cx + sx * 9 + 1, 104, cz + 9, gildedMetal, MAT_METAL);
  }
  strand(
    g,
    [
      [cx - 8, 103, cz + 7],
      [cx - 3, 98, cz + 8],
      [cx, 97, cz + 8],
      [cx + 3, 98, cz + 8],
      [cx + 8, 103, cz + 7],
    ],
    veinsilver,
    1.0,
    MAT_METAL
  );
  strand(
    g,
    [
      [cx - 8, 101, cz + 7],
      [cx, 92, cz + 8],
      [cx + 8, 101, cz + 7],
    ],
    goldBullion,
    1.1,
    MAT_MATTE
  );

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 8. 粗纺猎人披 (c7_cloth_cloak_homespun_hunter)
 * Woodland moss-green homespun tweed ranger cloak with tan buckskin bound hem,
 * cut-back right bow-drawing shoulder & slanted ranger hem, diagonal oiled-leather
 * chest baldric strap with brass buckle, and carved horn/antler toggle clasp.
 */
function buildCloakHomespunHunter(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x4a5d3f, 0x8b6c46);
  const g = grid(72, 108, 36, 0.0078);
  const mossHomespun = paint('thatch', priHex);
  const forestInner = paint('thatch', shadeColorHex(priHex, 0.68));
  const buckskinTrim = paint('plaster', secHex);
  const oiledLeather = paint('timber', 0x5c3e24);
  const antlerHorn = paint('plaster', 0xe2d7be);
  const agedBrass = paint('metal', 0xb88b3c);

  const cx = 36;
  const cz = 24;

  // Right bow-drawing side (+X, u > 0.35) tapered narrower and swept up for bowstring clearance
  sculptCapeDrapePanel(g, {
    cx,
    uMin: -1.0,
    uMax: 0.84,
    yTop: 95,
    yTopDropFn: (u) => (u > 0.35 ? -Math.round((u - 0.35) * 8) : 0),
    yBottom: 3,
    uSteps: 58,
    vSteps: 88,
    topHalfW: 18.5,
    hemHalfW: 29.5,
    zShoulder: cz - 3,
    zBillow: 10.5,
    wrapDepth: 6.4,
    folds: 5,
    foldAmpTop: 0.8,
    foldAmpHem: 2.5,
    hemDropFn: (u) => (u > 0.15 ? Math.round((u - 0.15) * 16) : 0),
    outerColorFn: (x, y, z, uEst) => {
      const localHem = 3 + (uEst > 0.15 ? Math.round((uEst - 0.15) * 16) : 0);
      if (y <= localHem + 3 || uEst <= -0.90 || uEst >= 0.76) return buckskinTrim(x, y, z);
      return mossHomespun(x, y, z);
    },
    liningColorFn: forestInner,
  });

  sculptShoulderYokeAndCollar(g, {
    cx,
    cz,
    yTop: 95,
    shoulderHalfW: 18,
    rightCutCols: 3,
    yokeColorFn: mossHomespun,
    collarHeight: 7,
    collarColorFn: buckskinTrim,
    collarTrimFn: mossHomespun,
    frontGapDeg: 46,
  });

  // Diagonal oiled-leather ranger anchor strap across front chest with brass buckle
  strand(
    g,
    [
      [cx - 12, 97, cz + 3],
      [cx - 5, 91, cz + 7],
      [cx + 3, 84, cz + 7],
      [cx + 10, 78, cz + 3],
      [cx + 12, 77, cz - 3],
    ],
    oiledLeather,
    1.8,
    MAT_MATTE
  );
  g.box(cx - 2, 87, cz + 7, cx + 2, 91, cz + 9, agedBrass, MAT_METAL);

  // Carved curved antler-horn toggle clasp & leather cord loops at throat
  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 5, 93, cz + 7, 1.5, 1.5, 1.3, agedBrass, MAT_METAL);
  }
  strand(
    g,
    [
      [cx - 4, 94, cz + 8],
      [cx, 93, cz + 9],
      [cx + 5, 92, cz + 8],
    ],
    antlerHorn,
    1.4,
    MAT_MATTE
  );

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/* ==========================================================================
 * GROUP 2: 8 PLEATED BATTLE SKIRTS, ROBE TAILS, TASSETS & FORMAL TRAINS
 * ========================================================================== */

/**
 * 9. 百褶战裙摆 (c7_cloth_hem_pleated_battle_skirt)
 * Wide copper-riveted oxhide waist-cinch belt + forged brass frame buckle cinching
 * a full 360-degree 16-knife-pleat crimson heavy wool highland battle skirt (`Y >= 68` cells).
 */
function buildHemPleatedBattleSkirt(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x7d292b, 0x593d28);
  const g = grid(66, 76, 58, 0.0070);
  const crimsonWool = paint('silk', priHex);
  const woolShadowLining = paint('thatch', shadeColorHex(priHex, 0.64));
  const oxhide = paint('timber', secHex);
  const darkLeather = paint('timber', shadeColorHex(secHex, 0.72));
  const brass = paint('metal', 0xd4a243);
  const copper = paint('metal', 0xb86d3c);

  const cx = 33;
  const cz = 29;

  // Full 360-degree 16-pleat heavy wool battle skirt (split into rear + front overlapping halves for crisp seams)
  for (const [d0, d1] of [
    [-92, 92],
    [88, 272],
  ]) {
    sculptRadialSkirtDrape(g, {
      cx,
      cz,
      degStart: d0,
      degEnd: d1,
      yTop: 59,
      yBottom: 3,
      uSteps: 64,
      vSteps: 58,
      rxTop: 16.5,
      rzTop: 12.5,
      rxHem: 26.0,
      rzHem: 21.0,
      pleats: 16,
      pleatAmpTop: 0.5,
      pleatAmpHem: 2.3,
      outerColorFn: (x, y, z) => {
        if (y <= 6) return oxhide(x, y, z);
        if (y <= 9 && (x + z) % 2 === 0) return darkLeather(x, y, z);
        return crimsonWool(x, y, z);
      },
      liningColorFn: woolShadowLining,
    });
  }

  // Wide copper-riveted oxhide armored waist belt (y = 58..71) + center forged brass buckle & strap tongue
  sculptWaistBeltGirdle(g, {
    cx,
    cz,
    y0: 58,
    y1: 71,
    rx: 16.2,
    rz: 12.2,
    thick: 2.6,
    beltColorFn: oxhide,
    trimColorFn: darkLeather,
    rivetColorFn: copper,
    rivetRows: [61, 68],
    rivetStepDeg: 22,
  });

  // Heavy forged brass center waist buckle (+Z front) + hanging leather cinch tongue
  g.box(cx - 4, 60, cz + 14, cx + 4, 69, cz + 16, brass, MAT_METAL);
  g.box(cx - 2, 62, cz + 15, cx + 2, 67, cz + 16, oxhide, MAT_MATTE);
  g.box(cx, 64, cz + 16, cx + 1, 65, cz + 17, copper, MAT_METAL);
  strand(
    g,
    [
      [cx + 3, 61, cz + 15],
      [cx + 4, 52, cz + 16],
      [cx + 4, 44, cz + 17],
    ],
    darkLeather,
    1.5,
    MAT_MATTE
  );
  g.box(cx + 3, 43, cz + 17, cx + 5, 45, cz + 18, brass, MAT_METAL);

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 10. 双开衩袍摆 (c7_cloth_tail_twin_slit_robe)
 * Astral-indigo scholar/mage lower robe with high hip side-slits reinforced by hammered
 * veinsilver triangular corner plates, front apron drape + longer flowing rear tail bordered in silver-grey & gold.
 */
function buildTailTwinSlitRobe(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x2d3f66, 0xc5cedb);
  const g = grid(66, 86, 62, 0.0070);
  const astralIndigo = paint('silk', priHex);
  const twilightLining = paint('silk', shadeColorHex(priHex, 0.65));
  const silverBrocade = paint('silk', secHex);
  const antiqueGold = paint('silk', 0xc69b49);
  const veinsilver = paint('metal', 0xa6bfd6);

  const cx = 33;
  const cz = 32;

  // Front apron panel (+Z: deg 24..156, y = 12..69) leaving clean side slits at 0 deg and 180 deg!
  sculptRadialSkirtDrape(g, {
    cx,
    cz,
    degStart: 24,
    degEnd: 156,
    yTop: 69,
    yBottom: 12,
    uSteps: 54,
    vSteps: 58,
    rxTop: 16.0,
    rzTop: 12.2,
    rxHem: 22.5,
    rzHem: 18.5,
    pleats: 10,
    pleatAmpTop: 0.4,
    pleatAmpHem: 1.5,
    hemYFn: (uNorm) => Math.round(Math.pow(Math.abs(uNorm - 0.5) * 2, 2) * 3),
    outerColorFn: (x, y, z, ang) => {
      const deg = (ang * 180) / Math.PI;
      const edgeDist = Math.min(Math.abs(deg - 24), Math.abs(156 - deg));
      if (y <= 16 || edgeDist <= 7) return silverBrocade(x, y, z);
      if (y <= 19 || edgeDist <= 11) return antiqueGold(x, y, z);
      return astralIndigo(x, y, z);
    },
    liningColorFn: twilightLining,
  });

  // Longer sweeping rear robe tail (-Z: deg 202..338, y = 3..69) with astral-gold & silver fretwork border
  sculptRadialSkirtDrape(g, {
    cx,
    cz,
    degStart: 202,
    degEnd: 338,
    yTop: 69,
    yBottom: 3,
    uSteps: 60,
    vSteps: 68,
    rxTop: 16.2,
    rzTop: 12.4,
    rxHem: 25.5,
    rzHem: 22.0,
    zTrainPull: 5.5,
    pleats: 12,
    pleatAmpTop: 0.5,
    pleatAmpHem: 2.2,
    outerColorFn: (x, y, z, ang) => {
      const rawDeg = (ang * 180) / Math.PI;
      const deg = rawDeg < 0 ? rawDeg + 360 : rawDeg;
      const edgeDist = Math.min(Math.abs(deg - 202), Math.abs(338 - deg));
      if (y <= 7 || edgeDist <= 7) return silverBrocade(x, y, z);
      if (y <= 11 || edgeDist <= 11) return antiqueGold(x, y, z);
      return astralIndigo(x, y, z);
    },
    liningColorFn: twilightLining,
  });

  // Layered brocade cummerbund waist sash (y = 68..81)
  sculptWaistBeltGirdle(g, {
    cx,
    cz,
    y0: 68,
    y1: 81,
    rx: 15.8,
    rz: 12.0,
    thick: 2.5,
    beltColorFn: (x, y, z) => (y >= 73 && y <= 77 ? silverBrocade(x, y, z) : astralIndigo(x, y, z)),
    trimColorFn: antiqueGold,
  });

  // Hammered veinsilver triangular corner reinforcement clasps at both hip slit apexes (+X & -X) + front medallion
  for (const sx of [-1, 1]) {
    for (let dy = 0; dy <= 5; dy += 1) {
      const halfZ = 1 + Math.floor((5 - dy) * 0.5);
      g.box(
        cx + sx * 17,
        65 + dy,
        cz - halfZ,
        cx + sx * 19,
        65 + dy,
        cz + halfZ,
        veinsilver,
        MAT_METAL
      );
    }
  }
  g.ellipsoid(cx, 75, cz + 15, 3.2, 3.2, 1.6, veinsilver, MAT_METAL);

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 11. 斜裁皮裙片 (c7_cloth_hem_bias_leather_tasset)
 * Wide embossed double-strap chestnut leather waist-girdle + 4 overlapping bias-cut angled
 * armored leather tasset plates edged in charcoal velvet and dark-iron dome studs (`Y >= 68` cells).
 */
function buildHemBiasLeatherTasset(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x6e4328, 0x393d42);
  const g = grid(66, 74, 58, 0.0068);
  const saddleLeather = paint('timber', priHex);
  const suedeLining = paint('plaster', shadeColorHex(priHex, 0.70));
  const charcoalVelvet = paint('silk', secHex);
  const darkStrap = paint('timber', shadeColorHex(priHex, 0.62));
  const darkIron = paint('metal', 0x3a4048);
  const steelStud = paint('metal', 0x7b8591);

  const cx = 33;
  const cz = 29;

  // 4 overlapping bias-cut leather tasset plates around hips with diagonal slanted lower hems
  const tassetPanels = [
    { d0: 14, d1: 96, rAdd: 1.2, slope: 1 },
    { d0: 84, d1: 166, rAdd: 0.0, slope: -1 },
    { d0: 194, d1: 276, rAdd: 1.0, slope: 1 },
    { d0: 264, d1: 346, rAdd: 0.0, slope: -1 },
  ];

  for (const p of tassetPanels) {
    sculptRadialSkirtDrape(g, {
      cx,
      cz,
      degStart: p.d0,
      degEnd: p.d1,
      yTop: 57,
      yBottom: 3,
      uSteps: 36,
      vSteps: 56,
      rxTop: 16.0 + p.rAdd,
      rzTop: 12.2 + p.rAdd,
      rxHem: 23.8 + p.rAdd,
      rzHem: 19.2 + p.rAdd,
      pleats: 4,
      pleatAmpTop: 0.2,
      pleatAmpHem: 0.9,
      hemYFn: (uNorm) => Math.round((p.slope > 0 ? uNorm : 1 - uNorm) * 11),
      outerColorFn: (x, y, z, ang) => {
        const rawDeg = (ang * 180) / Math.PI;
        const deg = rawDeg < 0 ? rawDeg + 360 : rawDeg;
        const uApprox = Math.max(0, Math.min(1, (deg - p.d0) / (p.d1 - p.d0)));
        const localHem = 3 + Math.round((p.slope > 0 ? uApprox : 1 - uApprox) * 11);
        if (y <= localHem + 3 || uApprox <= 0.08 || uApprox >= 0.92) {
          return charcoalVelvet(x, y, z);
        }
        if ((y - localHem) % 13 === 0) return darkStrap(x, y, z);
        return saddleLeather(x, y, z);
      },
      liningColorFn: suedeLining,
    });
  }

  // Dark-iron rivet studs along the outer faces of the 4 leather tasset plates
  for (const deg of [35, 65, 115, 145, 215, 245, 295, 325]) {
    const rad = (deg * Math.PI) / 180;
    for (const ry of [22, 36, 49]) {
      const t = (57 - ry) / 54;
      const rx = 17.0 + 7.5 * t;
      const rz = 13.2 + 6.8 * t;
      const px = clampInt(cx + Math.cos(rad) * rx, 3, g.dimX - 4);
      const pz = clampInt(cz + Math.sin(rad) * rz, 3, g.dimZ - 4);
      for (let dr = -2; dr <= 2; dr += 1) {
        const tx = clampInt(px - Math.round(Math.cos(rad) * dr), 3, g.dimX - 4);
        const tz = clampInt(pz - Math.round(Math.sin(rad) * dr), 3, g.dimZ - 4);
        if (g.isSolid(tx, ry, tz)) {
          g.set(
            clampInt(tx + Math.round(Math.cos(rad)), 2, g.dimX - 3),
            ry,
            clampInt(tz + Math.round(Math.sin(rad)), 2, g.dimZ - 3),
            steelStud(tx, ry, tz),
            MAT_METAL
          );
          break;
        }
      }
    }
  }

  // Wide double-strap embossed leather armored waist-girdle (y = 56..70) + octagonal iron buckle
  sculptWaistBeltGirdle(g, {
    cx,
    cz,
    y0: 56,
    y1: 70,
    rx: 16.2,
    rz: 12.4,
    thick: 2.7,
    beltColorFn: (x, y, z) => (y === 63 ? charcoalVelvet(x, y, z) : saddleLeather(x, y, z)),
    trimColorFn: charcoalVelvet,
    rivetColorFn: steelStud,
    rivetRows: [59, 67],
    rivetStepDeg: 20,
  });
  g.box(cx - 4, 59, cz + 14, cx + 4, 68, cz + 16, darkIron, MAT_METAL);
  g.box(cx - 2, 61, cz + 15, cx + 2, 66, cz + 17, steelStud, MAT_METAL);

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 12. 重甲衬裙摆 (c7_cloth_hem_heavy_armor_underskirt)
 * Padded ecru diamond-and-vertical quilted gambeson armor underskirt with forge-red
 * anti-chafe welt piping, split front stride vent, iron corner plates & riveted chainmail dagged lower border.
 */
function buildHemHeavyArmorUnderskirt(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xc2b8a3, 0x8a3329);
  const g = grid(66, 78, 58, 0.0070);
  const quiltedEcru = paint('thatch', priHex);
  const quiltChannel = paint('plaster', shadeColorHex(priHex, 0.74));
  const paddedLining = paint('plaster', shadeColorHex(priHex, 0.80));
  const forgeRedWelt = paint('silk', secHex);
  const chainmail = paint('metal', 0x6c7582);
  const darkSteel = paint('metal', 0x3e454f);

  const cx = 33;
  const cz = 29;

  // 360-degree padded gambeson skirt leaving narrow front stride notch (deg 98..442)
  for (const [d0, d1] of [
    [98, 274],
    [266, 442],
  ]) {
    sculptRadialSkirtDrape(g, {
      cx,
      cz,
      degStart: d0,
      degEnd: d1,
      yTop: 61,
      yBottom: 7,
      uSteps: 58,
      vSteps: 56,
      rxTop: 16.5,
      rzTop: 12.6,
      rxHem: 25.0,
      rzHem: 20.4,
      pleats: 12,
      pleatAmpTop: 0.4,
      pleatAmpHem: 1.4,
      outerColorFn: (x, y, z, ang) => {
        const rawDeg = ((ang * 180) / Math.PI + 360) % 360;
        const nearFrontNotch = Math.abs(rawDeg - 90) <= 13;
        if (y <= 10 || nearFrontNotch) return forgeRedWelt(x, y, z);
        // Diamond & vertical quilted gambeson stitch channels
        const dA = (x + z + y) % 7 === 0;
        const dB = (x + z - y + 70) % 7 === 0;
        if (dA || dB) return quiltChannel(x, y, z);
        return quiltedEcru(x, y, z);
      },
      liningColorFn: paddedLining,
    });
  }

  // Continuous 6-connected dagged steel chainmail border welded beneath forge-red lower welt (y = 3..7)
  for (let deg = 0; deg < 360; deg += 3) {
    if (deg > 81 && deg < 99) continue;
    const rad = (deg * Math.PI) / 180;
    let anchorX = -1;
    let anchorZ = -1;
    for (let r = 15; r <= 28; r += 0.8) {
      const tx = clampInt(cx + Math.cos(rad) * r, 2, g.dimX - 3);
      const tz = clampInt(cz + Math.sin(rad) * (r * 0.82), 2, g.dimZ - 3);
      if (g.isSolid(tx, 8, tz)) {
        anchorX = tx;
        anchorZ = tz;
      }
    }
    if (anchorX >= 0) {
      const dagDepth = Math.round(Math.abs(Math.sin((deg * Math.PI * 8) / 180)) * 4);
      const yMin = 7 - Math.max(1, dagDepth);
      for (let my = 7; my >= yMin; my -= 1) {
        const mCol = (anchorX + my + anchorZ) % 2 === 0 ? chainmail : darkSteel;
        g.set(anchorX, my, anchorZ, mCol(anchorX, my, anchorZ), MAT_METAL);
      }
    }
  }

  // Padded arming waist belt with forge-red anti-chafe borders & double steel arming buckles
  sculptWaistBeltGirdle(g, {
    cx,
    cz,
    y0: 60,
    y1: 73,
    rx: 16.2,
    rz: 12.4,
    thick: 2.7,
    beltColorFn: (x, y, z) => ((x + y) % 5 === 0 ? quiltChannel(x, y, z) : quiltedEcru(x, y, z)),
    trimColorFn: forgeRedWelt,
    rivetColorFn: darkSteel,
    rivetRows: [64, 69],
    rivetStepDeg: 24,
  });
  for (const by of [62, 68]) {
    g.box(cx - 4, by, cz + 14, cx + 4, by + 3, cz + 16, darkSteel, MAT_METAL);
    g.box(cx - 1, by + 1, cz + 16, cx + 1, by + 2, cz + 17, chainmail, MAT_METAL);
  }

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 13. 旅人短裙裾 (c7_cloth_hem_traveler_short_kirtle)
 * Brisk sage-linen flared pleated traveler kirtle with cream double-banded hem,
 * multi-wrap leather waist belt, burnished brass buckle, wooden toggle & 3D side leather belt-pouch (`Y >= 66` cells).
 */
function buildHemTravelerShortKirtle(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x678062, 0xd6cbb5);
  const g = grid(68, 74, 58, 0.0068);
  const sageLinen = paint('thatch', priHex);
  const creamTrim = paint('silk', secHex);
  const creamUnderskirt = paint('plaster', shadeColorHex(secHex, 0.86));
  const saddleBelt = paint('timber', 0x6b472b);
  const pouchLeather = paint('timber', 0x825736);
  const woodToggle = paint('timber', 0x452b18);
  const brass = paint('metal', 0xd2a246);

  const cx = 34;
  const cz = 29;

  // Lively 14-pleat A-line flared sage-linen traveler kirtle
  for (const [d0, d1] of [
    [-92, 92],
    [88, 272],
  ]) {
    sculptRadialSkirtDrape(g, {
      cx,
      cz,
      degStart: d0,
      degEnd: d1,
      yTop: 56,
      yBottom: 3,
      uSteps: 62,
      vSteps: 55,
      rxTop: 15.8,
      rzTop: 12.0,
      rxHem: 25.5,
      rzHem: 20.5,
      pleats: 14,
      pleatAmpTop: 0.5,
      pleatAmpHem: 2.2,
      outerColorFn: (x, y, z) => {
        if (y <= 6 || (y >= 9 && y <= 10)) return creamTrim(x, y, z);
        return sageLinen(x, y, z);
      },
      liningColorFn: creamUnderskirt,
    });
  }

  // Multi-wrap leather traveler waist belt (y = 55..68) + brass buckle + wooden toggle
  sculptWaistBeltGirdle(g, {
    cx,
    cz,
    y0: 55,
    y1: 68,
    rx: 15.6,
    rz: 11.8,
    thick: 2.5,
    beltColorFn: (x, y, z) => (y === 61 ? creamTrim(x, y, z) : saddleBelt(x, y, z)),
    trimColorFn: pouchLeather,
  });
  g.box(cx - 3, 58, cz + 13, cx + 3, 66, cz + 15, brass, MAT_METAL);
  g.box(cx - 7, 59, cz + 13, cx - 5, 65, cz + 15, woodToggle, MAT_MATTE);

  // Sculpted 3D side leather traveler belt-pouch welded onto +X right hip (x = cx + 16..23, y = 42..59)
  g.box(cx + 16, 50, cz - 2, cx + 19, 59, cz + 2, saddleBelt, MAT_MATTE);
  g.ellipsoid(cx + 19, 47, cz, 3.4, 5.5, 4.4, pouchLeather, MAT_MATTE);
  g.box(cx + 18, 49, cz - 4, cx + 22, 53, cz + 4, saddleBelt, MAT_MATTE);
  g.box(cx + 22, 48, cz - 1, cx + 23, 50, cz + 1, brass, MAT_METAL);

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 14. 织锦长礼裾 (c7_cloth_tail_brocade_formal_train)
 * Royal plum-and-champagne-gold brocade ceremonial skirt train: structured gold-brocade waist girdle
 * with twin hanging gilded aglet cords, champagne-silk pleated front underskirt, and sweeping
 * 7-flute fan-pleated plum brocade rear ceremonial train reaching y = 3.
 */
function buildTailBrocadeFormalTrain(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x5c2c4d, 0xe3cba0);
  const g = grid(62, 82, 62, 0.0080);
  const plumBrocade = paint('silk', priHex);
  const deepPlumVelvet = paint('silk', shadeColorHex(priHex, 0.68));
  const champagneSilk = paint('silk', secHex);
  const goldThread = paint('silk', 0xd8a848);
  const gildedBrass = paint('metal', 0xe2b44e);

  const cx = 31;
  const cz = 35;

  // Pleated champagne-silk front court underskirt (+Z front arc, y = 14..64)
  sculptRadialSkirtDrape(g, {
    cx,
    cz,
    degStart: 28,
    degEnd: 152,
    yTop: 64,
    yBottom: 14,
    uSteps: 44,
    vSteps: 50,
    rxTop: 13.8,
    rzTop: 10.4,
    rxHem: 19.6,
    rzHem: 15.2,
    pleats: 12,
    pleatAmpTop: 0.35,
    pleatAmpHem: 1.3,
    outerColorFn: (x, y, z) => (y <= 17 ? goldThread(x, y, z) : champagneSilk(x, y, z)),
    liningColorFn: champagneSilk,
  });

  // Grand fan-pleated plum-and-gold brocade ceremonial overskirt & sweeping rear train (-Z, y = 3..65)
  sculptRadialSkirtDrape(g, {
    cx,
    cz,
    degStart: 154,
    degEnd: 386,
    yTop: 65,
    yBottom: 3,
    uSteps: 60,
    vSteps: 62,
    rxTop: 14.4,
    rzTop: 11.0,
    rxHem: 23.6,
    rzHem: 20.0,
    zTrainPull: 8.5,
    pleats: 14,
    pleatAmpTop: 0.5,
    pleatAmpHem: 2.3,
    hemYFn: (uNorm) => {
      const distFromRear = Math.abs(uNorm - 0.5) * 2;
      const scallop = Math.round(Math.abs(Math.sin(uNorm * Math.PI * 7)) * 2);
      return Math.round(Math.pow(distFromRear, 1.8) * 13) + scallop;
    },
    outerColorFn: (x, y, z, ang) => {
      const rawDeg = ((ang * 180) / Math.PI + 360) % 360;
      const uApprox = Math.min(
        1,
        Math.max(0, ((rawDeg < 140 ? rawDeg + 360 : rawDeg) - 152) / 236)
      );
      const distFromRear = Math.abs(uApprox - 0.5) * 2;
      const localHem = 3 + Math.round(Math.pow(distFromRear, 1.8) * 13);
      if (y <= localHem + 4 || uApprox <= 0.06 || uApprox >= 0.94) return champagneSilk(x, y, z);
      if (y <= localHem + 7 || (x + y + z) % 8 === 0) return goldThread(x, y, z);
      return plumBrocade(x, y, z);
    },
    liningColorFn: champagneSilk,
  });

  // Structured gold-and-plum brocade court girdle (y = 64..76) + rosette clasp & twin gilded aglet cords
  sculptWaistBeltGirdle(g, {
    cx,
    cz,
    y0: 64,
    y1: 76,
    rx: 14.0,
    rz: 10.6,
    thick: 2.3,
    beltColorFn: (x, y, z) => ((x + y) % 4 === 0 ? goldThread(x, y, z) : deepPlumVelvet(x, y, z)),
    trimColorFn: champagneSilk,
  });
  g.ellipsoid(cx, 70, cz + 12, 3.0, 2.6, 1.7, gildedBrass, MAT_METAL);
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 2, 67, cz + 12],
        [cx + sx * 5, 54, cz + 13],
        [cx + sx * 6, 40, cz + 14],
      ],
      goldThread,
      1.1,
      MAT_MATTE
    );
    g.box(cx + sx * 6 - 1, 37, cz + 13, cx + sx * 6 + 1, 40, cz + 15, gildedBrass, MAT_METAL);
  }

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 15. 围裹亚麻裙 (c7_cloth_hem_wrapped_linen_sarong)
 * Seafoam-white & deep-cobalt (with warm coral stripe accents) island wrapped linen sarong:
 * rolled diagonal linen waistband, asymmetric overlapping diagonal front wrap slit,
 * sculpted open-frame bronze hip clasp & gathered cascading hip-knot drape on `-X` hip.
 */
function buildHemWrappedLinenSarong(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xe4e2d8, 0x2c6485);
  const g = grid(66, 78, 56, 0.0070);
  const seafoamLinen = paint('thatch', priHex);
  const linenInner = paint('plaster', shadeColorHex(priHex, 0.84));
  const cobaltStripe = paint('silk', secHex);
  const coralThread = paint('silk', 0xc9654a);
  const bronze = paint('metal', 0xc48e3e);

  const cx = 33;
  const cz = 28;

  const islandStripeColor = (x, y, z) => {
    if (y <= 6 || (y >= 11 && y <= 13)) return cobaltStripe(x, y, z);
    if (y === 8 || y === 15) return coralThread(x, y, z);
    const diagBand = (x + y * 2 + z) % 18;
    if (diagBand <= 2) return cobaltStripe(x, y, z);
    if (diagBand === 4) return coralThread(x, y, z);
    return seafoamLinen(x, y, z);
  };

  // Inner wrapped sarong layer around back, right hip & under-front (deg -40..235)
  sculptRadialSkirtDrape(g, {
    cx,
    cz,
    degStart: -40,
    degEnd: 235,
    yTop: 60,
    yBottom: 3,
    uSteps: 64,
    vSteps: 58,
    rxTop: 15.4,
    rzTop: 11.8,
    rxHem: 22.0,
    rzHem: 17.5,
    pleats: 10,
    pleatAmpTop: 0.3,
    pleatAmpHem: 1.2,
    outerColorFn: islandStripeColor,
    liningColorFn: linenInner,
  });

  // Outer overlapping diagonal front wrap layer sweeping from `-X` hip clasp diagonally across `+Z` front!
  sculptRadialSkirtDrape(g, {
    cx,
    cz,
    degStart: 42,
    degEnd: 196,
    yTop: 60,
    yBottom: 3,
    uSteps: 52,
    vSteps: 58,
    rxTop: 16.8,
    rzTop: 13.0,
    rxHem: 24.4,
    rzHem: 19.6,
    pleats: 8,
    pleatAmpTop: 0.4,
    pleatAmpHem: 1.5,
    hemYFn: (uNorm) => Math.round(Math.pow(1 - uNorm, 1.35) * 18),
    outerColorFn: (x, y, z, ang) => {
      const deg = (ang * 180) / Math.PI;
      const uApprox = Math.max(0, Math.min(1, (deg - 42) / 154));
      const localHem = 3 + Math.round(Math.pow(1 - uApprox, 1.35) * 18);
      if (y <= localHem + 3 || uApprox <= 0.08) return cobaltStripe(x, y, z);
      if (y === localHem + 5) return coralThread(x, y, z);
      return islandStripeColor(x, y, z);
    },
    liningColorFn: linenInner,
  });

  // Rolled & twisted linen sarong waistband (y = 59..72)
  sculptWaistBeltGirdle(g, {
    cx,
    cz,
    y0: 59,
    y1: 72,
    rx: 15.6,
    rz: 12.0,
    thick: 2.6,
    beltColorFn: (x, y, z) =>
      (x + y * 2 + z) % 7 <= 1 ? cobaltStripe(x, y, z) : seafoamLinen(x, y, z),
    trimColorFn: cobaltStripe,
  });

  // Sculpted open-frame square bronze hip clasp + cascading gathered knot tail on `-X` hip
  g.box(cx - 20, 58, cz + 2, cx - 18, 67, cz + 9, bronze, MAT_METAL);
  g.box(cx - 20, 61, cz + 4, cx - 18, 64, cz + 7, cobaltStripe, MAT_MATTE);
  strand(
    g,
    [
      [cx - 19, 59, cz + 5],
      [cx - 22, 44, cz + 6],
      [cx - 23, 27, cz + 5],
      [cx - 22, 13, cz + 4],
    ],
    seafoamLinen,
    2.4,
    MAT_MATTE
  );
  strand(
    g,
    [
      [cx - 22, 16, cz + 4],
      [cx - 22, 10, cz + 4],
    ],
    cobaltStripe,
    2.2,
    MAT_MATTE
  );

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 16. 猎装分叉摆 (c7_cloth_tail_huntcoat_split_hem)
 * Walnut-twill detachable riding huntcoat swallowtail lower skirt with warm ochre piping,
 * cut-away angled front quarters, buttoned hip pocket flaps, twin pleated swallowtail rear panels
 * separated by a center riding vent, and rear-waist horizontal decorative two-button bronze tab.
 */
function buildTailHuntcoatSplitHem(id, ctx, entry) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x5c4632, 0xc2934a);
  const g = grid(66, 84, 60, 0.0070);
  const walnutTwill = paint('thatch', priHex);
  const checkLining = paint('silk', shadeColorHex(secHex, 0.72));
  const ochrePiping = paint('silk', secHex);
  const darkWalnut = paint('timber', shadeColorHex(priHex, 0.68));
  const bronze = paint('metal', 0xc9963f);

  const cx = 33;
  const cz = 31;

  // Left & right cut-away riding swallowtail panels leaving open front coat cutaway & crisp rear center vent!
  const swallowtailWings = [
    { d0: 122, d1: 262, isLeft: true },
    { d0: 278, d1: 418, isLeft: false },
  ];

  for (const w of swallowtailWings) {
    sculptRadialSkirtDrape(g, {
      cx,
      cz,
      degStart: w.d0,
      degEnd: w.d1,
      yTop: 65,
      yBottom: 3,
      uSteps: 52,
      vSteps: 64,
      rxTop: 16.0,
      rzTop: 12.2,
      rxHem: 24.8,
      rzHem: 21.0,
      zTrainPull: 4.0,
      pleats: 8,
      pleatAmpTop: 0.4,
      pleatAmpHem: 1.9,
      hemYFn: (uNorm) => {
        const frontFrac = w.isLeft ? 1 - uNorm : uNorm;
        return frontFrac > 0.42 ? Math.round(Math.pow((frontFrac - 0.42) / 0.58, 1.45) * 28) : 0;
      },
      outerColorFn: (x, y, z, ang) => {
        let deg = ((ang * 180) / Math.PI + 360) % 360;
        if (!w.isLeft && deg < 120) deg += 360;
        const uApprox = Math.max(0, Math.min(1, (deg - w.d0) / (w.d1 - w.d0)));
        const frontFrac = w.isLeft ? 1 - uApprox : uApprox;
        const localHem =
          3 + (frontFrac > 0.42 ? Math.round(Math.pow((frontFrac - 0.42) / 0.58, 1.45) * 28) : 0);
        if (y <= localHem + 3 || uApprox <= 0.07 || uApprox >= 0.93) {
          return ochrePiping(x, y, z);
        }
        return walnutTwill(x, y, z);
      },
      liningColorFn: checkLining,
    });
  }

  // Bridge rear vent apex right below waist belt (y = 58..65) + iconic horizontal rear 2-button bronze tab!
  g.box(cx - 5, 58, cz - 15, cx + 5, 66, cz - 12, walnutTwill, MAT_MATTE);
  g.box(cx - 7, 65, cz - 16, cx + 7, 70, cz - 14, darkWalnut, MAT_MATTE);
  g.box(cx - 7, 65, cz - 16, cx + 7, 65, cz - 14, ochrePiping, MAT_MATTE);
  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 5, 68, cz - 16, 1.8, 1.8, 1.2, bronze, MAT_METAL);
    // Side hip buttoned pocket flaps
    g.box(cx + sx * 17, 52, cz - 4, cx + sx * 19, 57, cz + 5, darkWalnut, MAT_MATTE);
    g.box(cx + sx * 17, 52, cz - 4, cx + sx * 19, 52, cz + 5, ochrePiping, MAT_MATTE);
    g.box(cx + sx * 19, 54, cz, cx + sx * 20, 55, cz + 1, bronze, MAT_METAL);
  }

  // Tailored huntcoat waist-seam belt (y = 65..78) with ochre piping & front brass riding buckle
  sculptWaistBeltGirdle(g, {
    cx,
    cz,
    y0: 65,
    y1: 78,
    rx: 15.8,
    rz: 12.0,
    thick: 2.5,
    beltColorFn: walnutTwill,
    trimColorFn: ochrePiping,
  });
  g.box(cx - 3, 68, cz + 14, cx + 3, 75, cz + 16, bronze, MAT_METAL);

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/* ==========================================================================
 * PART 1 V3 REGISTRY & UPGRADE ENTRYPOINT (16 ASSETS)
 * ========================================================================== */

export const PART1_MASTERCRAFT_SPECS = Object.freeze({
  // Group 1: 8 Long Capes & Traveler Cloaks
  c7_cloth_cape_crimson_velvet: {
    build: buildCapeCrimsonVelvet,
    vs: 0.0082,
    span: [63, 114, 27],
  },
  c7_cloth_cloak_ash_linen: {
    build: buildCloakAshLinen,
    vs: 0.0080,
    span: [63, 108, 29],
  },
  c7_cloth_cape_twin_clasp_cavalry: {
    build: buildCapeTwinClaspCavalry,
    vs: 0.0080,
    span: [67, 112, 28],
  },
  c7_cloth_cloak_rainproof_oilskin: {
    build: buildCloakRainproofOilskin,
    vs: 0.0084,
    span: [60, 106, 24],
  },
  c7_cloth_cape_furtrim_snowfield: {
    build: buildCapeFurtrimSnowfield,
    vs: 0.0084,
    span: [65, 108, 31],
  },
  c7_cloth_cloak_shadowweave_night: {
    build: buildCloakShadowweaveNight,
    vs: 0.0078,
    span: [59, 104, 27],
  },
  c7_cloth_cape_goldtassel_ceremonial: {
    build: buildCapeGoldtasselCeremonial,
    vs: 0.0080,
    span: [65, 119, 28],
  },
  c7_cloth_cloak_homespun_hunter: {
    build: buildCloakHomespunHunter,
    vs: 0.0078,
    span: [55, 101, 27],
  },

  // Group 2: 8 Pleated Battle Skirts, Robe Tails, Tassets & Formal Trains
  c7_cloth_hem_pleated_battle_skirt: {
    build: buildHemPleatedBattleSkirt,
    vs: 0.0070,
    span: [57, 69, 47],
  },
  c7_cloth_tail_twin_slit_robe: {
    build: buildTailTwinSlitRobe,
    vs: 0.0070,
    span: [49, 79, 50],
  },
  c7_cloth_hem_bias_leather_tasset: {
    build: buildHemBiasLeatherTasset,
    vs: 0.0068,
    span: [51, 68, 43],
  },
  c7_cloth_hem_heavy_armor_underskirt: {
    build: buildHemHeavyArmorUnderskirt,
    vs: 0.0070,
    span: [53, 71, 43],
  },
  c7_cloth_hem_traveler_short_kirtle: {
    build: buildHemTravelerShortKirtle,
    vs: 0.0068,
    span: [57, 66, 45],
  },
  c7_cloth_tail_brocade_formal_train: {
    build: buildTailBrocadeFormalTrain,
    vs: 0.0080,
    span: [53, 74, 48],
  },
  c7_cloth_hem_wrapped_linen_sarong: {
    build: buildHemWrappedLinenSarong,
    vs: 0.0070,
    span: [50, 70, 37],
  },
  c7_cloth_tail_huntcoat_split_hem: {
    build: buildTailHuntcoatSplitHem,
    vs: 0.0070,
    span: [55, 76, 44],
  },
});

export function upgradeSoftClothPart1Entry(entry) {
  const cfg = PART1_MASTERCRAFT_SPECS[entry.id];
  if (!cfg) return entry;
  const boundBuild = (id, ctx) => cfg.build(id, ctx, entry);
  return upgrade(entry, boundBuild, cfg.vs, cfg.span);
}
