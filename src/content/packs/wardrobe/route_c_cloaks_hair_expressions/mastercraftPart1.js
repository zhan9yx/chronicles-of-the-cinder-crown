/**
 * @file src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 13 (Carbon-01):
 * Part 1/2 (first 18 wearable Route C garments) of `pack_c6_route_c_cloaks_hair_expressions`:
 *  - 8 Cloaks & Mantles (`c6_rc_cloak_*`, vs 0.0070m..0.0094m)
 *  - 3 Scarves & Boiled-Leather Gorget (`c6_rc_scarf_*`, `c6_rc_gorget_*`, vs 0.0050m..0.0056m, Y >= 74)
 *  - 3 Slit Robe Skirt, Pleated Battle Kilt & Heraldic Tabard (`c6_rc_hem_*`, vs 0.0064m..0.0084m)
 *  - 2 Asymmetric Iron & Beast-Hide Pauldrons (`c6_rc_pauldron_*`, vs 0.0056m..0.0058m, Y >= 71)
 *  - 2 Travel Widebrim & Feathered Hunter Hats (`c6_rc_hat_*`, vs 0.0054m..0.0056m, Y >= 74)
 *
 * Preserves Route C polymorphic contract, wearable slot metadata, dual dye channels, and
 * `{ contractBudget: true }` fallback (`budgetVariant`).
 * Strict hygiene: zero middle-dot, zero emoji, zero smooth geometry tokens, single 6-connected component.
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
import { parseDyeHex } from './routeCVoxelMesher.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_gem';

let _routeCPart1ScopeSeq = 0;

function clampCoord(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function qPaint(kind, baseHex, qx = 2, qy = 2, qz = 2) {
  const fn = paint(kind, baseHex);
  return (x, y, z) =>
    fn(
      Math.floor(x / qx) * qx,
      Math.floor(y / qy) * qy,
      Math.floor(z / qz) * qz
    );
}

function resolveGarmentDyes(ctx, defaultPri, defaultSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defaultPri),
    secHex: parseDyeHex(rawSec, defaultSec),
  };
}

function turnStack(g, cx, cz, profile, color, mat = MAT_MATTE) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      g.ellipsoid(cx, y, cz, r, 0.65, r, color, mat);
    }
  }
}

/**
 * Sculpt a continuous multi-fold wearable cape drape with inner lining layer and shoulder yoke.
 * Every drape sample stays strictly inside grid bounds and fuses cleanly into the collar/yoke.
 */
function sculptWearableCapeBody(g, opts) {
  const {
    cx,
    cz,
    yTop,
    yBottom,
    uSteps = 46,
    vSteps = 66,
    topHalfW = 17,
    hemHalfW = 30,
    folds = 5,
    foldAmpTop = 0.8,
    foldAmpHem = 2.6,
    zBillow = 8.8,
    wrapTopDeg = 196,
    wrapHemDeg = 150,
    hemDropFn = () => 0,
    outerFn,
    liningFn,
    trimFn,
    hemTrimRows = 3,
    sideTrimCols = 2,
  } = opts;

  drape(
    g,
    uSteps,
    vSteps,
    (ui, vi) => {
      const u = (ui / uSteps) * 2 - 1;
      const t = vi / vSteps;
      const halfW = topHalfW + (hemHalfW - topHalfW) * Math.pow(t, 0.88);
      const wrapDeg = wrapTopDeg + (wrapHemDeg - wrapTopDeg) * t;
      const theta = ((u * wrapDeg * 0.5) * Math.PI) / 180;
      const pleat =
        Math.cos(u * Math.PI * folds) *
        (foldAmpTop + (foldAmpHem - foldAmpTop) * Math.pow(t, 0.82));
      const billow = Math.sin(Math.pow(t, 0.78) * Math.PI * 0.86) * zBillow;
      const depthR = 6.8 + billow + pleat;
      const px = clampCoord(cx + Math.sin(theta) * halfW, 2, g.dimX - 3);
      const pz = clampCoord(cz - Math.cos(theta) * depthR, 2, g.dimZ - 3);
      const drop = hemDropFn(u, t);
      const py = clampCoord(yTop - t * (yTop - yBottom) + drop * t, 1, g.dimY - 3);
      return [px, py, pz];
    },
    (x, y, z) => outerFn(x, y, z),
    MAT_MATTE
  );

  // Reinforce inner lining shell (+1 Z inward) & crisp bottom/side border trim
  for (let vi = 0; vi <= vSteps; vi += 1) {
    const t = vi / vSteps;
    const halfW = topHalfW + (hemHalfW - topHalfW) * Math.pow(t, 0.88);
    const wrapDeg = wrapTopDeg + (wrapHemDeg - wrapTopDeg) * t;
    const billow = Math.sin(Math.pow(t, 0.78) * Math.PI * 0.86) * zBillow;
    for (let ui = 0; ui <= uSteps; ui += 1) {
      const u = (ui / uSteps) * 2 - 1;
      const theta = ((u * wrapDeg * 0.5) * Math.PI) / 180;
      const pleatPhase = Math.cos(u * Math.PI * folds);
      const pleat =
        pleatPhase * (foldAmpTop + (foldAmpHem - foldAmpTop) * Math.pow(t, 0.82));
      const depthR = 6.8 + billow + pleat;
      const px = clampCoord(cx + Math.sin(theta) * halfW, 2, g.dimX - 3);
      const pz = clampCoord(cz - Math.cos(theta) * depthR, 2, g.dimZ - 3);
      const py = clampCoord(yTop - t * (yTop - yBottom) + hemDropFn(u, t) * t, 1, g.dimY - 3);

      const inZ = clampCoord(pz + (pz <= cz ? 1 : -1), 2, g.dimZ - 3);
      g.set(px, py, inZ, liningFn(px, py, inZ), MAT_MATTE);

      const onSideEdge = ui < sideTrimCols || ui > uSteps - sideTrimCols;
      const onHemEdge = vi > vSteps - hemTrimRows;
      if (trimFn && (onSideEdge || onHemEdge)) {
        g.set(px, py, pz, trimFn(px, py, pz), MAT_MATTE);
      } else if (pleatPhase < -0.45) {
        const valleyCol = shadeColorHex(outerFn(px, py, pz), 0.78);
        g.set(px, py, pz, valleyCol, MAT_MATTE);
      }
    }
  }

  // Sculpt contoured shoulder mantle yoke bridging back cape to front collar shoulders
  for (let deg = -25; deg <= 205; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    for (let rStep = 0; rStep <= 5; rStep += 1) {
      const frac = rStep / 5;
      const rx = 9.5 + frac * (topHalfW - 8.5);
      const rz = 6.6 + frac * 3.0;
      const px = clampCoord(cx + Math.cos(rad) * rx, 2, g.dimX - 3);
      const pz = clampCoord(cz - Math.sin(rad) * rz, 2, g.dimZ - 3);
      const py = clampCoord(yTop + 2 - Math.round(frac * 3), 2, g.dimY - 3);
      g.ellipsoid(px, py, pz, 1.3, 1.2, 1.3, outerFn, MAT_MATTE);
    }
  }
}

/**
 * Sculpt an open-front contoured collar around (cx, cz) above yBase.
 */
function sculptOpenCollar(g, opts) {
  const {
    cx,
    cz,
    yBase,
    height = 10,
    rx = 9.5,
    rz = 7.4,
    flare = 0.24,
    openHalfDeg = 38,
    outerFn,
    innerFn,
    trimFn,
  } = opts;
  for (let h = 0; h <= height; h += 1) {
    const f = h * flare;
    for (let deg = -90 + openHalfDeg; deg <= 270 - openHalfDeg; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const px = clampCoord(cx + Math.cos(rad) * (rx + f), 2, g.dimX - 3);
      const pz = clampCoord(cz - Math.sin(rad) * (rz + f * 0.65), 2, g.dimZ - 3);
      const py = clampCoord(yBase + h, 1, g.dimY - 2);
      const isTrim =
        trimFn && (h === height || deg <= -90 + openHalfDeg + 5 || deg >= 270 - openHalfDeg - 5);
      g.ellipsoid(px, py, pz, 1.3, 1.1, 1.3, isTrim ? trimFn : outerFn, MAT_MATTE);
      const ix = clampCoord(cx + Math.cos(rad) * (rx + f - 1.1), 2, g.dimX - 3);
      const iz = clampCoord(cz - Math.sin(rad) * (rz + f * 0.65 - 1.1), 2, g.dimZ - 3);
      g.set(ix, py, iz, innerFn(ix, py, iz), MAT_MATTE);
    }
  }
}

function finalizeGarment(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP 1: 8 CLOAKS & MANTLES (`c6_rc_cloak_*`)
 * ========================================================================== */

/**
 * 1. c6_rc_cloak_ash_wool (灰绒斗篷)
 * Fulled ash-grey heavy wool long cloak with thick turned-back storm collar, 5 natural longitudinal
 * pleats, oatmeal-piped double-stitched hem, front lapel turns, and embossed aged-brass bar clasp.
 */
function buildCloakAshWool(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x585e66, 0xb5a689);
  const vs = 0.0088;
  const g = grid(84, 118, 40, vs);
  const cx = 42;
  const cz = 22;

  const woolOuter = qPaint('silk', priHex, 4, 6, 4);
  const woolLining = qPaint('plaster', shadeColorHex(priHex, 0.68), 4, 6, 4);
  const oatTrim = qPaint('silk', secHex, 3, 4, 3);
  const agedBrass = paint('metal', 0xc89a46);
  const darkBronze = paint('metal', 0x7d5c26);

  sculptWearableCapeBody(g, {
    cx,
    cz,
    yTop: 98,
    yBottom: 4,
    uSteps: 46,
    vSteps: 66,
    topHalfW: 17,
    hemHalfW: 31,
    folds: 5,
    foldAmpTop: 0.8,
    foldAmpHem: 2.7,
    zBillow: 9.0,
    hemDropFn: (u) => Math.round(-2.2 * (1 - u * u)),
    outerFn: woolOuter,
    liningFn: woolLining,
    trimFn: oatTrim,
    hemTrimRows: 3,
    sideTrimCols: 2,
  });

  sculptOpenCollar(g, {
    cx,
    cz,
    yBase: 98,
    height: 11,
    rx: 9.6,
    rz: 7.5,
    flare: 0.25,
    openHalfDeg: 36,
    outerFn: woolOuter,
    innerFn: oatTrim,
    trimFn: oatTrim,
  });

  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 9, 99, cz + 6],
        [cx + sx * 11, 86, cz + 7],
        [cx + sx * 12, 72, cz + 6],
      ],
      oatTrim,
      1.6,
      MAT_MATTE
    );
    g.ellipsoid(cx + sx * 7, 94, cz + 7, 2.3, 2.3, 1.4, agedBrass, MAT_METAL);
    g.ellipsoid(cx + sx * 7, 94, cz + 8, 1.2, 1.2, 1.0, darkBronze, MAT_METAL);
  }
  g.box(cx - 6, 93, cz + 7, cx + 6, 95, cz + 8, agedBrass, MAT_METAL);
  g.box(cx - 2, 92, cz + 8, cx + 2, 96, cz + 9, darkBronze, MAT_METAL);

  return finalizeGarment(id, g, ctx);
}

/**
 * 2. c6_rc_cloak_oilskin_cape (油布披风)
 * Waxed slate harbor oilskin rain cape with lapped waterproof vertical seams, an overlapping
 * beeswax-ochre rain-shedder shoulder valance, standing throat storm collar & brass toggles.
 */
function buildCloakOilskinCape(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x2e4a52, 0x9c7b46);
  const vs = 0.0088;
  const g = grid(88, 114, 42, vs);
  const cx = 44;
  const cz = 23;

  const oilskinMain = qPaint('glaze', priHex, 4, 6, 4);
  const oilskinSeam = qPaint('silk', shadeColorHex(priHex, 0.72), 2, 4, 2);
  const oilskinInner = qPaint('plaster', shadeColorHex(priHex, 0.62), 5, 6, 5);
  const waxOchre = qPaint('silk', secHex, 3, 4, 3);
  const brass = paint('metal', 0xd1a148);
  const tarCord = paint('timber', 0x3b2a1d);

  sculptWearableCapeBody(g, {
    cx,
    cz,
    yTop: 95,
    yBottom: 4,
    uSteps: 48,
    vSteps: 64,
    topHalfW: 17,
    hemHalfW: 33,
    folds: 6,
    foldAmpTop: 0.7,
    foldAmpHem: 2.3,
    zBillow: 8.8,
    hemDropFn: (u) => (Math.abs(Math.round(u * 6)) % 2 === 0 ? -1 : 1),
    outerFn: (x, y, z) => (Math.abs(x - cx) % 10 === 0 ? oilskinSeam(x, y, z) : oilskinMain(x, y, z)),
    liningFn: oilskinInner,
    trimFn: waxOchre,
    hemTrimRows: 2,
    sideTrimCols: 2,
  });

  // Upper beeswax-ochre rain-shedder shoulder capelet (projecting +2 cells outside main cape)
  drape(
    g,
    42,
    22,
    (ui, vi) => {
      const u = (ui / 42) * 2 - 1;
      const t = vi / 22;
      const halfW = 17 + 10 * t;
      const theta = ((u * 188 * 0.5) * Math.PI) / 180;
      const ripple = Math.cos(u * Math.PI * 6) * (0.5 + 1.2 * t);
      const depthR = 8.4 + 4.0 * t + ripple;
      const scallop = Math.round(Math.cos(u * Math.PI * 7) * 1.4 * t);
      const px = clampCoord(cx + Math.sin(theta) * halfW, 3, g.dimX - 4);
      const pz = clampCoord(cz - Math.cos(theta) * depthR, 3, g.dimZ - 4);
      const py = clampCoord(96 - t * 30 + scallop, 52, g.dimY - 4);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 68 ? oilskinSeam(x, y, z) : waxOchre(x, y, z)),
    MAT_MATTE
  );

  sculptOpenCollar(g, {
    cx,
    cz,
    yBase: 95,
    height: 11,
    rx: 9.4,
    rz: 7.4,
    flare: 0.14,
    openHalfDeg: 30,
    outerFn: waxOchre,
    innerFn: oilskinInner,
    trimFn: oilskinSeam,
  });

  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 6, 97, cz + 6],
        [cx + sx * 7, 80, cz + 8],
        [cx + sx * 8, 66, cz + 7],
      ],
      waxOchre,
      1.4,
      MAT_MATTE
    );
  }
  for (const ty of [92, 84]) {
    strand(g, [[cx - 5, ty, cz + 8], [cx + 5, ty, cz + 8]], tarCord, 0.9, MAT_MATTE);
    g.box(cx - 2, ty - 1, cz + 8, cx + 2, ty + 1, cz + 9, brass, MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 3. c6_rc_cloak_fur_collar_mantle (毛领大氅)
 * Heavy northern charcoal-wool winter mantle with a voluminous snow-wolf fur shoulder & neck ruff,
 * fur-bordered bottom hem, forged dark-iron wolf-head medallions, and heavy brass chain clasp.
 */
function buildCloakFurCollarMantle(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x323740, 0xc4bfb4);
  const vs = 0.0092;
  const g = grid(88, 120, 44, vs);
  const cx = 44;
  const cz = 24;

  const heavyWool = qPaint('silk', priHex, 5, 6, 5);
  const warmLining = qPaint('plaster', 0x5c3e2e, 5, 6, 5);
  const wolfFurLight = qPaint('fur', secHex, 3, 3, 3);
  const wolfFurGuard = qPaint('fur', shadeColorHex(secHex, 0.76), 3, 3, 3);
  const darkIron = paint('metal', 0x464f5c);
  const brassLink = paint('metal', 0xc99b49);

  sculptWearableCapeBody(g, {
    cx,
    cz,
    yTop: 94,
    yBottom: 4,
    uSteps: 46,
    vSteps: 62,
    topHalfW: 16,
    hemHalfW: 30,
    folds: 6,
    foldAmpTop: 0.8,
    foldAmpHem: 2.7,
    zBillow: 9.5,
    hemDropFn: (u) => Math.round(-1.8 * Math.cos(u * Math.PI * 0.5)),
    outerFn: heavyWool,
    liningFn: warmLining,
    trimFn: wolfFurLight,
    hemTrimRows: 4,
    sideTrimCols: 2,
  });

  // Voluminous multi-tufted frost-wolf fur mantle wrapping neck, shoulders & upper back
  for (let deg = -38; deg <= 218; deg += 6) {
    const rad = (deg * Math.PI) / 180;
    const rx = 14.8 + 3.0 * Math.sin((deg / 180) * Math.PI);
    const rz = 10.0;
    const fx = clampCoord(cx + Math.cos(rad) * rx, 4, g.dimX - 5);
    const fz = clampCoord(cz - Math.sin(rad) * rz, 4, g.dimZ - 5);
    const spike = Math.round(3.0 * Math.abs(Math.sin(deg * 0.25)));
    for (let dy = -6 - spike; dy <= 9; dy += 2) {
      const col = dy < -2 ? wolfFurGuard : wolfFurLight;
      g.ellipsoid(fx, 98 + dy, fz, 2.7, 2.1, 2.7, col, MAT_MATTE);
    }
  }
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 11, 98, cz + 5],
        [cx + sx * 9, 88, cz + 8],
        [cx + sx * 7, 79, cz + 8],
      ],
      wolfFurLight,
      2.6,
      MAT_MATTE
    );
    g.ellipsoid(cx + sx * 7, 90, cz + 10, 2.5, 2.5, 1.5, darkIron, MAT_METAL);
  }
  strand(
    g,
    [
      [cx - 7, 90, cz + 10],
      [cx, 86, cz + 11],
      [cx + 7, 90, cz + 10],
    ],
    brassLink,
    1.0,
    MAT_METAL
  );

  return finalizeGarment(id, g, ctx);
}

/**
 * 4. c6_rc_cloak_short_hunt_cape (短款猎披)
 * Asymmetric bias-cut woodland ranger short cape leaving right bow-arm free, trimmed with birch-tan
 * leather binding, diagonal shoulder strap, and carved bone toggle clasp.
 */
function buildCloakShortHuntCape(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x35523c, 0xa6895b);
  const vs = 0.0072;
  const g = grid(88, 108, 42, vs);
  const cx = 44;
  const cz = 24;

  const forestTwill = qPaint('silk', priHex, 2, 2, 2);
  const mossLining = qPaint('thatch', shadeColorHex(priHex, 0.72), 2, 2, 2);
  const birchLeather = qPaint('timber', secHex, 2, 2, 2);
  const darkStrap = paint('timber', 0x4b3320);
  const boneToggle = paint('plaster', 0xece3cc);
  const brassEyelet = paint('metal', 0xc69844);

  sculptWearableCapeBody(g, {
    cx,
    cz,
    yTop: 88,
    yBottom: 15,
    uSteps: 50,
    vSteps: 64,
    topHalfW: 17,
    hemHalfW: 31,
    folds: 5,
    foldAmpTop: 0.7,
    foldAmpHem: 2.5,
    zBillow: 9.0,
    wrapTopDeg: 190,
    wrapHemDeg: 146,
    hemDropFn: (u) => Math.round(u * 11),
    outerFn: forestTwill,
    liningFn: mossLining,
    trimFn: birchLeather,
    hemTrimRows: 3,
    sideTrimCols: 2,
  });

  sculptOpenCollar(g, {
    cx,
    cz,
    yBase: 88,
    height: 10,
    rx: 9.8,
    rz: 7.6,
    flare: 0.18,
    openHalfDeg: 34,
    outerFn: birchLeather,
    innerFn: mossLining,
    trimFn: darkStrap,
  });

  strand(
    g,
    [
      [cx - 14, 90, cz + 2],
      [cx - 8, 86, cz + 7],
      [cx + 5, 81, cz + 8],
      [cx + 12, 87, cz + 4],
    ],
    darkStrap,
    1.8,
    MAT_MATTE
  );
  g.ellipsoid(cx - 4, 84, cz + 9, 2.0, 2.0, 1.3, brassEyelet, MAT_METAL);
  strand(g, [[cx - 7, 86, cz + 10], [cx - 1, 82, cz + 10]], boneToggle, 1.3, MAT_MATTE);

  return finalizeGarment(id, g, ctx);
}

/**
 * 5. c6_rc_cloak_starweave_mage (星纹法披)
 * Deep astral-indigo velveteen mage cloak with dramatic flared high standing collar, gold-piped
 * hem, raised dorsal star-orbit & meridian gold embroidery, silver clasp & glowing star gems.
 */
function buildCloakStarweaveMage(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x242d52, 0xd6b563);
  const vs = 0.0090;
  const g = grid(88, 124, 42, vs);
  const cx = 44;
  const cz = 23;

  const astralVelvet = qPaint('silk', priHex, 5, 6, 5);
  const twilightSilk = qPaint('silk', shadeColorHex(priHex, 1.25), 5, 6, 5);
  const goldThread = paint('metal', secHex);
  const sterling = paint('metal', 0xd6e0ec);

  sculptWearableCapeBody(g, {
    cx,
    cz,
    yTop: 93,
    yBottom: 4,
    uSteps: 44,
    vSteps: 62,
    topHalfW: 15,
    hemHalfW: 29,
    folds: 5,
    foldAmpTop: 0.7,
    foldAmpHem: 2.3,
    zBillow: 8.6,
    hemDropFn: (u) => Math.round(-2.6 * Math.cos(u * Math.PI * 2)),
    outerFn: astralVelvet,
    liningFn: twilightSilk,
    trimFn: goldThread,
    hemTrimRows: 3,
    sideTrimCols: 2,
  });

  sculptOpenCollar(g, {
    cx,
    cz,
    yBase: 93,
    height: 15,
    rx: 9.5,
    rz: 7.4,
    flare: 0.32,
    openHalfDeg: 40,
    outerFn: astralVelvet,
    innerFn: twilightSilk,
    trimFn: goldThread,
  });

  const projectBackZ = (x, y) => {
    for (let z = 2; z <= cz; z += 1) {
      if (g.isSolid(x, y, z)) return Math.max(2, z - 1);
    }
    return null;
  };

  for (let y = 16; y <= 92; y += 1) {
    const bz = projectBackZ(cx, y);
    if (bz !== null) {
      g.set(cx, y, bz, goldThread(cx, y, bz), MAT_METAL);
    }
  }
  for (let deg = 0; deg < 360; deg += 6) {
    const rad = (deg * Math.PI) / 180;
    for (const [rx, ry] of [[10, 14], [15, 8]]) {
      const ex = Math.round(cx + Math.cos(rad) * rx);
      const ey = Math.round(56 + Math.sin(rad) * ry);
      const bz = projectBackZ(ex, ey);
      if (bz !== null) {
        g.set(ex, ey, bz, goldThread(ex, ey, bz), MAT_METAL);
      }
    }
  }
  for (const sy of [30, 56, 80]) {
    const bz = projectBackZ(cx, sy);
    if (bz !== null) {
      g.ellipsoid(cx, sy, bz, 1.6, 1.6, 1.0, 0xffe88a, MAT_GLOW);
    }
  }

  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 8, 99, cz + 5],
        [cx + sx * 9, 83, cz + 7],
        [cx + sx * 11, 66, cz + 6],
      ],
      goldThread,
      1.3,
      MAT_MATTE
    );
    g.ellipsoid(cx + sx * 6, 94, cz + 7, 2.2, 2.2, 1.3, sterling, MAT_METAL);
  }
  strand(g, [[cx - 6, 94, cz + 7], [cx, 91, cz + 8], [cx + 6, 94, cz + 7]], sterling, 0.9, MAT_METAL);
  g.ellipsoid(cx, 91, cz + 9, 1.6, 1.6, 1.1, 0x9ef0ff, MAT_GLOW);

  return finalizeGarment(id, g, ctx);
}

/**
 * 6. c6_rc_cloak_ironclasp_travel (铁扣旅披)
 * Weather-resistant peat-brown twill road cloak with wide slate mudguard lower band, reinforced
 * shoulder yoke, and twin embossed forged-iron disc clasps joined by a riveted cross-plate.
 */
function buildCloakIronclaspTravel(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x4f3d30, 0x333840);
  const vs = 0.0086;
  const g = grid(84, 114, 40, vs);
  const cx = 42;
  const cz = 22;

  const peatTwill = qPaint('silk', priHex, 4, 6, 4);
  const roadLining = qPaint('plaster', shadeColorHex(priHex, 0.66), 4, 6, 4);
  const mudguardSlate = qPaint('ashlar', secHex, 4, 3, 4);
  const forgedIron = paint('metal', 0x4a5361);
  const brightRivet = paint('metal', 0x9aa6b5);

  sculptWearableCapeBody(g, {
    cx,
    cz,
    yTop: 94,
    yBottom: 4,
    uSteps: 46,
    vSteps: 64,
    topHalfW: 16,
    hemHalfW: 30,
    folds: 5,
    foldAmpTop: 0.8,
    foldAmpHem: 2.5,
    zBillow: 8.8,
    hemDropFn: (u) => Math.round(-1.6 * (1 - Math.abs(u))),
    outerFn: (x, y, z) => (y <= 19 ? mudguardSlate(x, y, z) : peatTwill(x, y, z)),
    liningFn: roadLining,
    trimFn: mudguardSlate,
    hemTrimRows: 4,
    sideTrimCols: 2,
  });

  sculptOpenCollar(g, {
    cx,
    cz,
    yBase: 94,
    height: 10,
    rx: 9.4,
    rz: 7.4,
    flare: 0.18,
    openHalfDeg: 35,
    outerFn: peatTwill,
    innerFn: mudguardSlate,
    trimFn: mudguardSlate,
  });

  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 7, 90, cz + 7, 3.3, 3.3, 1.5, forgedIron, MAT_METAL);
    g.ellipsoid(cx + sx * 7, 90, cz + 8, 1.5, 1.5, 1.0, brightRivet, MAT_METAL);
    strand(
      g,
      [
        [cx + sx * 8, 94, cz + 5],
        [cx + sx * 10, 78, cz + 6],
      ],
      mudguardSlate,
      1.5,
      MAT_MATTE
    );
  }
  g.box(cx - 5, 89, cz + 7, cx + 5, 91, cz + 8, forgedIron, MAT_METAL);
  g.set(cx, 90, cz + 9, brightRivet(cx, 90, cz + 9), MAT_METAL);

  return finalizeGarment(id, g, ctx);
}

/**
 * 7. c6_rc_cloak_double_capelet (双层肩披)
 * Victorian coachman/detective double-tiered short capelet with 8 wavy flutes on both upper
 * and lower tiers, warm-buff piped edges, tailored collar, and twin brass clasps with chain.
 */
function buildCloakDoubleCapelet(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x6b2830, 0xc29e63);
  const vs = 0.0070;
  const g = grid(94, 110, 44, vs);
  const cx = 47;
  const cz = 25;

  const burgundyMelton = qPaint('silk', priHex, 3, 4, 3);
  const darkLining = qPaint('plaster', shadeColorHex(priHex, 0.62), 3, 4, 3);
  const buffPiping = qPaint('silk', secHex, 2, 2, 2);
  const brass = paint('metal', 0xd6a648);

  sculptWearableCapeBody(g, {
    cx,
    cz,
    yTop: 90,
    yBottom: 6,
    uSteps: 52,
    vSteps: 64,
    topHalfW: 18,
    hemHalfW: 35,
    folds: 8,
    foldAmpTop: 0.7,
    foldAmpHem: 2.5,
    zBillow: 9.2,
    hemDropFn: (u) => Math.round(Math.cos(u * Math.PI * 8) * 1.8),
    outerFn: burgundyMelton,
    liningFn: darkLining,
    trimFn: buffPiping,
    hemTrimRows: 3,
    sideTrimCols: 2,
  });

  drape(
    g,
    46,
    28,
    (ui, vi) => {
      const u = (ui / 46) * 2 - 1;
      const t = vi / 28;
      const halfW = 18 + 13 * t;
      const theta = ((u * 192 * 0.5) * Math.PI) / 180;
      const waveFlute = Math.sin(u * Math.PI * 8) * (0.6 + 2.0 * t);
      const depthR = 9.3 + 5.0 * t + waveFlute;
      const scallop = Math.round(Math.sin(u * Math.PI * 8) * 1.8 * t);
      const px = clampCoord(cx + Math.sin(theta) * halfW, 3, g.dimX - 4);
      const pz = clampCoord(cz - Math.cos(theta) * depthR, 3, g.dimZ - 4);
      const py = clampCoord(91 - t * 39 + scallop, 46, g.dimY - 4);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 55 ? buffPiping(x, y, z) : burgundyMelton(x, y, z)),
    MAT_MATTE
  );

  sculptOpenCollar(g, {
    cx,
    cz,
    yBase: 90,
    height: 11,
    rx: 9.8,
    rz: 7.8,
    flare: 0.24,
    openHalfDeg: 34,
    outerFn: burgundyMelton,
    innerFn: buffPiping,
    trimFn: buffPiping,
  });

  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 7, 87, cz + 8, 2.3, 2.3, 1.4, brass, MAT_METAL);
  }
  strand(g, [[cx - 7, 87, cz + 8], [cx, 83, cz + 9], [cx + 7, 87, cz + 8]], brass, 0.9, MAT_METAL);

  return finalizeGarment(id, g, ctx);
}

/**
 * 8. c6_rc_cloak_snowguard_great (防风雪氅)
 * Heavy alpine snowguard greatcloak with sculpted storm cowl hood, leather-bound weighted hem,
 * snowdrift-ivory fleece lining, and forged dark-iron storm straps across the chest.
 */
function buildCloakSnowguardGreat(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x3b4d5e, 0xdcd8cc);
  const vs = 0.0092;
  const g = grid(88, 130, 44, vs);
  const cx = 44;
  const cz = 24;

  const glacierFleece = qPaint('silk', priHex, 5, 6, 5);
  const ivoryFleece = qPaint('fur', secHex, 4, 4, 4);
  const saddleBound = qPaint('timber', 0x4b3321, 3, 3, 3);
  const frostIron = paint('metal', 0x485261);

  sculptWearableCapeBody(g, {
    cx,
    cz,
    yTop: 92,
    yBottom: 4,
    uSteps: 44,
    vSteps: 60,
    topHalfW: 16,
    hemHalfW: 30,
    folds: 6,
    foldAmpTop: 0.9,
    foldAmpHem: 2.7,
    zBillow: 9.6,
    hemDropFn: (u) => Math.round(-2.0 * (1 - u * u)),
    outerFn: (x, y, z) => (y <= 10 ? saddleBound(x, y, z) : glacierFleece(x, y, z)),
    liningFn: ivoryFleece,
    trimFn: saddleBound,
    hemTrimRows: 4,
    sideTrimCols: 3,
  });

  // Sculpted alpine storm hood arching above shoulders (y = 94..120) with fleece face trim
  for (let h = 0; h <= 26; h += 1) {
    const t = h / 26;
    const py = 94 + h;
    const rx = Math.max(2.0, 10.2 * (1 - Math.pow(t, 1.65)));
    const rz = Math.max(2.2, 8.8 * (1 - Math.pow(t, 1.45)));
    const zBackShift = -Math.round(Math.pow(t, 1.5) * 5.8);
    for (let deg = -32; deg <= 212; deg += 6) {
      const rad = (deg * Math.PI) / 180;
      const hx = clampCoord(cx + Math.cos(rad) * rx, 4, g.dimX - 5);
      const hz = clampCoord(cz + zBackShift - Math.sin(rad) * rz, 4, g.dimZ - 5);
      const isFaceBrim = deg <= -14 || deg >= 194 || h >= 23;
      g.ellipsoid(
        hx,
        py,
        hz,
        1.5,
        1.3,
        1.5,
        isFaceBrim ? ivoryFleece : glacierFleece,
        MAT_MATTE
      );
    }
  }

  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 10, 94, cz + 5],
        [cx + sx * 10, 80, cz + 7],
        [cx + sx * 11, 64, cz + 6],
      ],
      ivoryFleece,
      1.7,
      MAT_MATTE
    );
  }
  for (const sy of [90, 82]) {
    g.box(cx - 8, sy, cz + 7, cx + 8, sy + 1, cz + 8, saddleBound, MAT_MATTE);
    g.box(cx - 2, sy - 1, cz + 8, cx + 2, sy + 2, cz + 9, frostIron, MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * GROUP 2: 3 SCARVES / GORGET + 3 ROBE SKIRTS / TABARD (Y >= 56..92)
 * ========================================================================== */

/**
 * 9. c6_rc_scarf_plaid_wrap (格纹围巾) — Y span >= 56
 * Double-coiled woven tartan plaid wool neck wrap with intersecting brick-red, warm-cream &
 * charcoal check bands, brass scarf pin, and twin long fringed draped tails.
 */
function buildScarfPlaidWrap(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x8f332a, 0xd9c79e);
  const vs = 0.0054;
  const g = grid(70, 90, 56, vs);
  const cx = 35;
  const cz = 27;

  const brickRed = paint('silk', priHex);
  const warmCream = paint('silk', secHex);
  const warmGrey = paint('silk', shadeColorHex(priHex, 0.56));
  const brassPin = paint('metal', 0xcf9f48);

  const plaidFn = (x, y, z) => {
    const bx = Math.floor((x + z) / 4) % 4;
    const by = Math.floor(y / 4) % 4;
    if (bx === 0 && by === 0) return warmGrey(x, y, z);
    if (bx === 0 || by === 0) return warmCream(x, y, z);
    if (bx === 2 && by === 2) return warmGrey(x, y, z);
    return brickRed(x, y, z);
  };

  for (let coil = 0; coil < 2; coil += 1) {
    const yCenter = 61 + coil * 10;
    const rx = 16.5 - coil * 0.8;
    const rz = 14.5 - coil * 0.8;
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const twistY = Math.round(Math.sin(rad * 2 + coil) * 1.6);
      const px = clampCoord(cx + Math.cos(rad) * rx, 4, g.dimX - 5);
      const pz = clampCoord(cz + Math.sin(rad) * rz, 4, g.dimZ - 5);
      g.ellipsoid(px, yCenter + twistY, pz, 3.6, 4.4, 3.6, plaidFn, MAT_MATTE);
    }
  }

  drape(
    g,
    16,
    46,
    (ui, vi) => {
      const u = (ui / 16) * 2 - 1;
      const t = vi / 46;
      const halfW = 5.6 + 1.4 * t;
      const swayX = -5.5 - 2.2 * Math.sin(t * Math.PI * 0.7);
      const waveZ = 15.2 + 2.4 * Math.sin(t * Math.PI * 1.4) + Math.cos(u * Math.PI) * 1.1;
      const px = clampCoord(cx + swayX + u * halfW, 3, g.dimX - 4);
      const py = clampCoord(60 - t * 48, 10, g.dimY - 4);
      const pz = clampCoord(cz + waveZ, 3, g.dimZ - 4);
      return [px, py, pz];
    },
    plaidFn,
    MAT_MATTE
  );
  for (let y = 12; y <= 60; y += 1) {
    const t = (60 - y) / 48;
    const swayX = -5.5 - 2.2 * Math.sin(t * Math.PI * 0.7);
    const waveZ = 14.3 + 2.4 * Math.sin(t * Math.PI * 1.4);
    for (let dx = -5; dx <= 5; dx += 1) {
      g.set(Math.round(cx + swayX + dx), y, Math.round(cz + waveZ), plaidFn(cx + dx, y, cz), MAT_MATTE);
    }
  }
  for (let fi = -2; fi <= 2; fi += 1) {
    const fx = Math.round(cx - 7 + fi * 2.5);
    const fz = Math.round(cz + 14);
    strand(
      g,
      [
        [fx, 13, fz],
        [fx + (fi % 2 === 0 ? 0 : 1), 7, fz + 1],
        [fx, 3, fz],
      ],
      fi % 2 === 0 ? warmCream : brickRed,
      0.9,
      MAT_MATTE
    );
  }

  drape(
    g,
    14,
    32,
    (ui, vi) => {
      const u = (ui / 14) * 2 - 1;
      const t = vi / 32;
      const halfW = 4.8 + 1.0 * t;
      const swayX = 5.8 + 1.8 * t;
      const waveZ = 15.8 + 1.8 * Math.sin(t * Math.PI);
      const px = clampCoord(cx + swayX + u * halfW, 3, g.dimX - 4);
      const py = clampCoord(60 - t * 32, 24, g.dimY - 4);
      const pz = clampCoord(cz + waveZ, 3, g.dimZ - 4);
      return [px, py, pz];
    },
    plaidFn,
    MAT_MATTE
  );
  for (let fi = -2; fi <= 2; fi += 1) {
    const fx = Math.round(cx + 7.5 + fi * 2.1);
    strand(g, [[fx, 28, cz + 16], [fx, 21, cz + 16]], warmCream, 0.8, MAT_MATTE);
  }

  g.box(cx - 2, 57, cz + 16, cx + 4, 62, cz + 18, brassPin, MAT_METAL);

  return finalizeGarment(id, g, ctx);
}

/**
 * 10. c6_rc_scarf_chunky_wool (粗毛长巾) — Y span >= 56
 * Thick hand-knit cable-twist high winter muffler collar with carved bone toggle clasp and
 * dual front + rear draped cable-knit tails with rust accent stripes & fringe pom-tassels.
 */
function buildScarfChunkyWool(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xcfc4ac, 0x9c4a32);
  const vs = 0.0056;
  const g = grid(72, 92, 60, vs);
  const cx = 36;
  const cz = 30;

  const fleeceYarn = paint('fur', priHex);
  const cableShadow = paint('silk', shadeColorHex(priHex, 0.74));
  const rustStripe = paint('fur', secHex);
  const carvedBone = paint('plaster', 0xf0e8d5);

  const cableFn = (x, y, z) => {
    const rib = (x + Math.floor(y * 0.7) + z) % 5;
    return rib === 0 ? cableShadow(x, y, z) : fleeceYarn(x, y, z);
  };

  for (let tier = 0; tier < 3; tier += 1) {
    const yc = 59 + tier * 9;
    const rx = 17.0 - tier * 0.7;
    const rz = 15.0 - tier * 0.6;
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const cableBump = Math.sin(deg * 0.35 + tier * 1.4) * 0.9;
      const px = clampCoord(cx + Math.cos(rad) * (rx + cableBump), 4, g.dimX - 5);
      const pz = clampCoord(cz + Math.sin(rad) * (rz + cableBump), 4, g.dimZ - 5);
      const col = tier === 2 && deg % 16 === 0 ? rustStripe : cableFn;
      g.ellipsoid(px, yc, pz, 3.8, 4.3, 3.8, col, MAT_MATTE);
    }
  }

  drape(
    g,
    16,
    46,
    (ui, vi) => {
      const u = (ui / 16) * 2 - 1;
      const t = vi / 46;
      const halfW = 5.4 + 1.2 * t;
      const px = clampCoord(cx + 4.5 + 2.0 * Math.sin(t * 2.2) + u * halfW, 3, g.dimX - 4);
      const py = clampCoord(58 - t * 47, 10, g.dimY - 4);
      const pz = clampCoord(
        cz + 15.5 + 2.0 * Math.sin(t * Math.PI) + Math.sin(u * Math.PI * 2) * 0.8,
        3,
        g.dimZ - 4
      );
      return [px, py, pz];
    },
    (x, y, z) => ((y >= 15 && y <= 18) || (y >= 21 && y <= 23) ? rustStripe(x, y, z) : cableFn(x, y, z)),
    MAT_MATTE
  );
  for (let y = 11; y <= 58; y += 1) {
    const t = (58 - y) / 47;
    const tx = cx + 4.5 + 2.0 * Math.sin(t * 2.2);
    const tz = cz + 14.5 + 2.0 * Math.sin(t * Math.PI);
    for (let dx = -4; dx <= 4; dx += 1) {
      const col = (y >= 15 && y <= 18) || (y >= 21 && y <= 23) ? rustStripe : cableFn;
      g.set(Math.round(tx + dx), y, Math.round(tz), col(tx + dx, y, tz), MAT_MATTE);
    }
  }
  for (let fi = -2; fi <= 2; fi += 1) {
    const fx = Math.round(cx + 6 + fi * 2.2);
    strand(g, [[fx, 12, cz + 15], [fx, 4, cz + 15]], fi % 2 === 0 ? rustStripe : fleeceYarn, 1.1, MAT_MATTE);
  }

  drape(
    g,
    14,
    38,
    (ui, vi) => {
      const u = (ui / 14) * 2 - 1;
      const t = vi / 38;
      const halfW = 5.0 + 1.0 * t;
      const px = clampCoord(cx - 4.5 - 1.5 * t + u * halfW, 3, g.dimX - 4);
      const py = clampCoord(58 - t * 38, 16, g.dimY - 4);
      const pz = clampCoord(cz - 15.2 - 2.2 * Math.sin(t * Math.PI), 3, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 25 && y >= 21 ? rustStripe(x, y, z) : cableFn(x, y, z)),
    MAT_MATTE
  );
  for (let fi = -2; fi <= 2; fi += 1) {
    const fx = Math.round(cx - 6 + fi * 2.0);
    strand(g, [[fx, 20, cz - 15], [fx, 13, cz - 15]], rustStripe, 1.0, MAT_MATTE);
  }

  g.ellipsoid(cx + 1, 58, cz + 17, 3.2, 2.2, 1.8, rustStripe, MAT_MATTE);
  strand(g, [[cx - 3, 60, cz + 18], [cx + 5, 56, cz + 18]], carvedBone, 1.4, MAT_MATTE);

  return finalizeGarment(id, g, ctx);
}

/**
 * 11. c6_rc_gorget_boiled_leather (皮革护领) — Y span >= 56
 * Molded cuir-bouilli boiled oxhide throat & collarbone armor gorget with rolled buckskin chin
 * welt, iron shoulder rivets, and crossed X-pattern chest harness straps with hanging brass buckle.
 */
function buildGorgetBoiledLeather(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x4d3423, 0x9e7b52);
  const vs = 0.0050;
  const g = grid(78, 86, 64, vs);
  const cx = 39;
  const cz = 32;

  const boiledLeather = qPaint('timber', priHex, 2, 2, 2);
  const darkEdgeWelt = paint('timber', shadeColorHex(priHex, 0.65));
  const softBuckskin = qPaint('plaster', secHex, 2, 2, 2);
  const darkIron = paint('metal', 0x454e5c);
  const agedBrass = paint('metal', 0xc99a45);

  for (let h = 0; h <= 20; h += 1) {
    const py = 58 + h;
    const flare = h < 6 ? (6 - h) * 0.7 : (h - 6) * 0.08;
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const px = clampCoord(cx + Math.cos(rad) * (14.5 + flare), 4, g.dimX - 5);
      const pz = clampCoord(cz + Math.sin(rad) * (12.5 + flare * 0.8), 4, g.dimZ - 5);
      const isRoll = h >= 17;
      g.ellipsoid(px, py, pz, 1.8, 1.4, 1.8, isRoll ? softBuckskin : boiledLeather, MAT_MATTE);
    }
  }

  drape(
    g,
    60,
    24,
    (ui, vi) => {
      const deg = (ui / 60) * 360;
      const rad = (deg * Math.PI) / 180;
      const t = vi / 24;
      const rx = 15.5 + t * 14.5;
      const rz = 13.0 + t * 11.0;
      const chestBackDip = Math.pow(Math.abs(Math.sin(rad)), 1.4) * 8.0 * t;
      const px = clampCoord(cx + Math.cos(rad) * rx, 3, g.dimX - 4);
      const pz = clampCoord(cz + Math.sin(rad) * rz, 3, g.dimZ - 4);
      const py = clampCoord(58 - t * 14 - chestBackDip, 32, g.dimY - 4);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 39 ? softBuckskin(x, y, z) : boiledLeather(x, y, z)),
    MAT_MATTE
  );

  for (const sx of [-1, 1]) {
    g.box(cx + sx * 25 - 2, 43, cz - 4, cx + sx * 25 + 2, 48, cz + 4, darkIron, MAT_METAL);
    for (const rzOff of [-9, 0, 9]) {
      g.ellipsoid(cx + sx * 21, 48, cz + rzOff, 1.4, 1.4, 1.4, agedBrass, MAT_METAL);
    }
  }

  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 16, 42, cz + 18],
        [cx + sx * 7, 29, cz + 22],
        [cx, 18, cz + 23],
        [cx - sx * 10, 14, cz + 19],
        [cx - sx * 18, 39, cz + 14],
      ],
      darkEdgeWelt,
      1.7,
      MAT_MATTE
    );
  }
  strand(
    g,
    [
      [cx - 16, 40, cz - 14],
      [cx, 26, cz - 20],
      [cx + 16, 40, cz - 14],
    ],
    darkEdgeWelt,
    1.6,
    MAT_MATTE
  );

  g.box(cx - 4, 15, cz + 22, cx + 4, 21, cz + 25, agedBrass, MAT_METAL);
  g.box(cx - 2, 17, cz + 23, cx + 2, 19, cz + 26, darkIron, MAT_METAL);
  strand(
    g,
    [
      [cx, 16, cz + 24],
      [cx + 1, 10, cz + 24],
      [cx + 1, 5, cz + 23],
    ],
    softBuckskin,
    1.5,
    MAT_MATTE
  );
  g.ellipsoid(cx + 1, 5, cz + 24, 1.5, 1.2, 1.2, agedBrass, MAT_METAL);

  return finalizeGarment(id, g, ctx);
}

/**
 * 12. c6_rc_hem_slit_robe_skirt (开衩袍摆)
 * Flowing double-layered high-slit spellcaster robe skirt with pale-gold piped borders,
 * peeking silk inner lining along hip-high side slits, and gilded waist sash buckle.
 */
function buildHemSlitRobeSkirt(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x2f3e5c, 0xcfb16b);
  const vs = 0.0082;
  const g = grid(72, 94, 68, vs);
  const cx = 36;
  const cz = 34;

  const robeWorsted = qPaint('silk', priHex, 6, 6, 6);
  const innerSilk = qPaint('silk', shadeColorHex(secHex, 0.88), 6, 6, 6);
  const goldEdging = qPaint('silk', secHex, 2, 3, 2);
  const sashDark = qPaint('silk', shadeColorHex(priHex, 0.72), 3, 3, 3);
  const brassClasp = paint('metal', 0xd9a84a);

  for (let h = 0; h <= 12; h += 1) {
    const py = 72 + h;
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const px = clampCoord(cx + Math.cos(rad) * 14.5, 4, g.dimX - 5);
      const pz = clampCoord(cz + Math.sin(rad) * 12.5, 4, g.dimZ - 5);
      const col = h <= 2 || h >= 10 ? goldEdging : sashDark;
      g.ellipsoid(px, py, pz, 1.8, 1.2, 1.8, col, MAT_MATTE);
    }
  }

  for (const dirSign of [1, -1]) {
    const baseDeg = dirSign > 0 ? 90 : 270;
    drape(
      g,
      38,
      64,
      (ui, vi) => {
        const u = (ui / 38) * 2 - 1;
        const t = vi / 64;
        const arcSpan = 74 - 8 * Math.sin(t * Math.PI * 0.6);
        const deg = baseDeg + u * arcSpan;
        const rad = (deg * Math.PI) / 180;
        const pleat = Math.cos(u * Math.PI * 5) * (0.4 + 2.1 * Math.pow(t, 0.85));
        const rx = 14.5 + t * 10.0 + pleat;
        const rz = 12.5 + t * 10.5 + pleat;
        const px = clampCoord(cx + Math.cos(rad) * rx, 3, g.dimX - 4);
        const pz = clampCoord(cz + Math.sin(rad) * rz, 3, g.dimZ - 4);
        const py = clampCoord(74 - t * 69 - (1 - u * u) * 1.8 * t, 3, g.dimY - 4);
        return [px, py, pz];
      },
      (x, y, z) => robeWorsted(x, y, z),
      MAT_MATTE
    );

    for (let vi = 0; vi <= 64; vi += 1) {
      const t = vi / 64;
      const arcSpan = 74 - 8 * Math.sin(t * Math.PI * 0.6);
      for (let ui = 0; ui <= 38; ui += 1) {
        const u = (ui / 38) * 2 - 1;
        const deg = baseDeg + u * arcSpan;
        const rad = (deg * Math.PI) / 180;
        const pleat = Math.cos(u * Math.PI * 5) * (0.4 + 2.1 * Math.pow(t, 0.85));
        const rx = 14.5 + t * 10.0 + pleat;
        const rz = 12.5 + t * 10.5 + pleat;
        const px = clampCoord(cx + Math.cos(rad) * rx, 3, g.dimX - 4);
        const pz = clampCoord(cz + Math.sin(rad) * rz, 3, g.dimZ - 4);
        const py = clampCoord(74 - t * 69 - (1 - u * u) * 1.8 * t, 3, g.dimY - 4);

        const ix = clampCoord(cx + Math.cos(rad) * (rx - 1.2), 3, g.dimX - 4);
        const iz = clampCoord(cz + Math.sin(rad) * (rz - 1.2), 3, g.dimZ - 4);
        g.set(ix, py, iz, innerSilk(ix, py, iz), MAT_MATTE);

        if (ui <= 2 || ui >= 36 || vi >= 61) {
          g.set(px, py, pz, goldEdging(px, py, pz), MAT_MATTE);
        }
      }
    }
  }

  g.box(cx - 4, 74, cz + 12, cx + 4, 82, cz + 15, brassClasp, MAT_METAL);
  strand(
    g,
    [
      [cx - 3, 74, cz + 14],
      [cx, 58, cz + 17],
      [cx + 3, 74, cz + 14],
    ],
    goldEdging,
    1.0,
    MAT_MATTE
  );

  return finalizeGarment(id, g, ctx);
}

/**
 * 13. c6_rc_hem_pleated_battle_kilt (百褶战裙)
 * Heavy crimson serge 12-pleat battle kilt with leather-reinforced inner pleat valleys,
 * wide charred-leather war belt, forged dark-iron square buckle, and brass rivets.
 */
function buildHemPleatedBattleKilt(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x782828, 0x3d2b20);
  const vs = 0.0076;
  const g = grid(74, 78, 66, vs);
  const cx = 37;
  const cz = 33;

  const crimsonSerge = qPaint('silk', priHex, 5, 6, 5);
  const beltLeather = qPaint('timber', secHex, 5, 5, 5);
  const darkIron = paint('metal', 0x454e5b);
  const brassStud = paint('metal', 0xd1a146);

  for (let h = 0; h <= 11; h += 1) {
    const py = 58 + h;
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const px = clampCoord(cx + Math.cos(rad) * 15.5, 4, g.dimX - 5);
      const pz = clampCoord(cz + Math.sin(rad) * 13.2, 4, g.dimZ - 5);
      g.ellipsoid(px, py, pz, 2.0, 1.3, 2.0, beltLeather, MAT_MATTE);
      if (h === 5 && deg % 36 === 0) {
        const sx = clampCoord(cx + Math.cos(rad) * 17.2, 3, g.dimX - 4);
        const sz = clampCoord(cz + Math.sin(rad) * 14.8, 3, g.dimZ - 4);
        g.ellipsoid(sx, py, sz, 1.2, 1.2, 1.2, brassStud, MAT_METAL);
      }
    }
  }

  drape(
    g,
    84,
    52,
    (ui, vi) => {
      const deg = (ui / 84) * 360;
      const rad = (deg * Math.PI) / 180;
      const t = vi / 52;
      const boxWave = Math.tanh(Math.cos(rad * 8) * 2.4) * (0.7 + 2.4 * t);
      const rx = 15.5 + t * 9.5 + boxWave;
      const rz = 13.2 + t * 8.5 + boxWave;
      const px = clampCoord(cx + Math.cos(rad) * rx, 3, g.dimX - 4);
      const pz = clampCoord(cz + Math.sin(rad) * rz, 3, g.dimZ - 4);
      const py = clampCoord(59 - t * 54, 3, g.dimY - 4);
      return [px, py, pz];
    },
    (x, y, z) => {
      if (y <= 7 || (y >= 10 && y <= 11)) return beltLeather(x, y, z);
      return crimsonSerge(x, y, z);
    },
    MAT_MATTE
  );

  for (let vi = 0; vi <= 52; vi += 1) {
    const t = vi / 52;
    for (let ui = 0; ui < 84; ui += 1) {
      const rad = ((ui / 84) * 360 * Math.PI) / 180;
      const pleatVal = Math.cos(rad * 8);
      const boxWave = Math.tanh(pleatVal * 2.4) * (0.7 + 2.4 * t);
      const rx = 15.5 + t * 9.5 + boxWave;
      const rz = 13.2 + t * 8.5 + boxWave;
      const px = clampCoord(cx + Math.cos(rad) * rx, 3, g.dimX - 4);
      const pz = clampCoord(cz + Math.sin(rad) * rz, 3, g.dimZ - 4);
      const py = clampCoord(59 - t * 54, 3, g.dimY - 4);
      const ix = clampCoord(cx + Math.cos(rad) * (rx - 1.1), 3, g.dimX - 4);
      const iz = clampCoord(cz + Math.sin(rad) * (rz - 1.1), 3, g.dimZ - 4);
      g.set(ix, py, iz, beltLeather(ix, py, iz), MAT_MATTE);
      if (pleatVal < -0.35 && py > 11) {
        g.set(px, py, pz, shadeColorHex(crimsonSerge(px, py, pz), 0.72), MAT_MATTE);
      }
    }
  }

  g.box(cx - 5, 58, cz + 13, cx + 5, 68, cz + 16, darkIron, MAT_METAL);
  for (const sx of [-3, 3]) {
    g.ellipsoid(cx + sx, 63, cz + 16, 1.4, 1.4, 1.1, brassStud, MAT_METAL);
    strand(g, [[cx + sx, 58, cz + 15], [cx + sx, 38, cz + 18]], beltLeather, 1.4, MAT_MATTE);
    g.ellipsoid(cx + sx, 38, cz + 19, 1.4, 1.4, 1.0, brassStud, MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 14. c6_rc_hem_trimmed_tabard (镶边下摆)
 * Knightly waist girdle with embossed star-gold buckle and crisp front & rear heraldic tabard
 * aprons featuring wide embroidered wheat-gold border trim and central chevron-star emblem.
 */
function buildHemTrimmedTabard(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x263e6b, 0xd4a448);
  const vs = 0.0064;
  const g = grid(74, 98, 68, vs);
  const cx = 37;
  const cz = 34;

  const navyBrocade = qPaint('silk', priHex, 2, 2, 2);
  const backingCloth = qPaint('plaster', shadeColorHex(priHex, 0.68), 2, 2, 2);
  const wheatGold = qPaint('silk', secHex, 2, 2, 2);
  const girdleLeather = qPaint('timber', 0x452f1f, 2, 2, 2);
  const starGoldMetal = paint('metal', 0xdfb24c);

  for (let h = 0; h <= 14; h += 1) {
    const py = 74 + h;
    for (let deg = 0; deg < 360; deg += 3) {
      const rad = (deg * Math.PI) / 180;
      const px = clampCoord(cx + Math.cos(rad) * 18.0, 4, g.dimX - 5);
      const pz = clampCoord(cz + Math.sin(rad) * 14.8, 4, g.dimZ - 5);
      const col = h <= 2 || h >= 12 ? wheatGold : girdleLeather;
      g.ellipsoid(px, py, pz, 2.0, 1.3, 2.0, col, MAT_MATTE);
    }
  }

  for (const dirSign of [1, -1]) {
    drape(
      g,
      28,
      68,
      (ui, vi) => {
        const u = (ui / 28) * 2 - 1;
        const t = vi / 68;
        const halfW = 11.5 + 2.5 * t;
        const px = clampCoord(cx + u * halfW, 4, g.dimX - 5);
        const pointDrop = (1 - Math.abs(u)) * 6.0 * Math.pow(t, 1.4);
        const py = clampCoord(76 - t * 66 - pointDrop, 3, g.dimY - 4);
        const billowZ =
          cz + dirSign * (15.0 + 3.2 * Math.sin(t * Math.PI * 0.85) + Math.cos(u * Math.PI) * 1.2);
        const pz = clampCoord(billowZ, 3, g.dimZ - 4);
        return [px, py, pz];
      },
      (x, y, z) => navyBrocade(x, y, z),
      MAT_MATTE
    );

    for (let vi = 0; vi <= 68; vi += 1) {
      const t = vi / 68;
      const halfW = 11.5 + 2.5 * t;
      for (let ui = 0; ui <= 28; ui += 1) {
        const u = (ui / 28) * 2 - 1;
        const px = clampCoord(cx + u * halfW, 4, g.dimX - 5);
        const pointDrop = (1 - Math.abs(u)) * 6.0 * Math.pow(t, 1.4);
        const py = clampCoord(76 - t * 66 - pointDrop, 3, g.dimY - 4);
        const pz = clampCoord(
          cz + dirSign * (15.0 + 3.2 * Math.sin(t * Math.PI * 0.85) + Math.cos(u * Math.PI) * 1.2),
          3,
          g.dimZ - 4
        );
        g.set(px, py, pz - dirSign, backingCloth(px, py, pz - dirSign), MAT_MATTE);

        const isBorder = ui <= 3 || ui >= 25 || vi >= 63;
        const chevronDist = Math.abs(vi - (34 + Math.abs(u) * 14));
        const diamondDist = Math.abs(u) * 10 + Math.abs(vi - 24) * 0.6;
        if (isBorder || chevronDist <= 1.8 || (dirSign > 0 && diamondDist <= 4.2)) {
          g.set(px, py, pz, wheatGold(px, py, pz), MAT_MATTE);
        }
      }
    }
  }

  g.box(cx - 5, 76, cz + 15, cx + 5, 86, cz + 18, starGoldMetal, MAT_METAL);
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 18 - 1, 78, cz - 3, cx + sx * 18 + 1, 84, cz + 3, starGoldMetal, MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * GROUP 3: 2 PAULDRONS + 2 TRAVEL & HUNTER HATS (Y >= 58..78)
 * ========================================================================== */

/**
 * 15. c6_rc_pauldron_single_iron (单侧铁肩) — Y span >= 58
 * Four overlapping articulated forged-iron shoulder lames with raised sword-breaker ridge over
 * a quilted russet-leather arming pad & dagged fringe, secured by a diagonal cross-chest harness
 * strap and aged-brass roller buckle.
 */
function buildPauldronSingleIron(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x6e3b28, 0x4a3322);
  const vs = 0.0056;
  const g = grid(90, 88, 60, vs);
  const cx = 45;
  const cz = 30;

  const armingRusset = qPaint('silk', priHex, 2, 2, 2);
  const armingStitch = paint('timber', shadeColorHex(priHex, 0.70));
  const harnessLeather = qPaint('timber', secHex, 2, 2, 2);
  const forgedIron = qPaint('metal', 0x525c6b, 2, 2, 2);
  const steelHighlight = paint('metal', 0x8d99ab);
  const agedBrass = paint('metal', 0xcf9f46);

  drape(
    g,
    26,
    34,
    (ui, vi) => {
      const u = (ui / 26) * 2 - 1;
      const t = vi / 34;
      const theta = u * 1.35;
      const rArm = 13.5 + 3.0 * t;
      const px = clampCoord(28 - Math.cos(theta) * (6.0 + 9.5 * t), 5, g.dimX - 6);
      const pz = clampCoord(cz + Math.sin(theta) * rArm, 5, g.dimZ - 6);
      const dagNotch = Math.abs(Math.round(u * 5)) % 2 === 0 ? 0 : -2.2 * Math.pow(t, 2);
      const py = clampCoord(71 - t * 35 + dagNotch, 28, g.dimY - 5);
      return [px, py, pz];
    },
    (x, y, z) => ((x + y + z) % 6 === 0 ? armingStitch(x, y, z) : armingRusset(x, y, z)),
    MAT_MATTE
  );

  for (let lame = 0; lame < 4; lame += 1) {
    const yBase = 73 - lame * 8;
    const xBase = 26 - lame * 3.2;
    const rZ = 14.5 - lame * 0.5;
    for (let s = 0; s <= 10; s += 1) {
      const f = s / 10;
      for (let deg = -78; deg <= 78; deg += 5) {
        const rad = (deg * Math.PI) / 180;
        const px = clampCoord(xBase - Math.cos(rad) * (5.5 + f * 4.5), 4, g.dimX - 5);
        const pz = clampCoord(cz + Math.sin(rad) * (rZ + f * 1.2), 4, g.dimZ - 5);
        const py = clampCoord(yBase - f * 7.5 - (1 - Math.cos(rad)) * 2.5, 34, g.dimY - 5);
        const isRim = s >= 9 || Math.abs(deg) >= 73;
        g.ellipsoid(px, py, pz, 1.5, 1.3, 1.5, isRim ? steelHighlight : forgedIron, MAT_METAL);
        if (s === 8 && Math.abs(deg) === 55) {
          g.ellipsoid(px, py + 1, pz, 1.2, 1.2, 1.2, agedBrass, MAT_METAL);
        }
      }
    }
  }

  for (let zOff = -11; zOff <= 11; zOff += 1) {
    const finH = Math.round(9 * Math.cos((zOff / 13) * Math.PI * 0.5));
    for (let dy = 0; dy <= finH; dy += 1) {
      const col = dy === finH ? steelHighlight : forgedIron;
      g.box(23, 73 + dy, cz + zOff, 25, 73 + dy, cz + zOff, col, MAT_METAL);
    }
  }

  strand(
    g,
    [
      [27, 70, cz + 11],
      [44, 52, cz + 16],
      [62, 33, cz + 15],
      [75, 18, cz + 9],
      [77, 14, cz],
      [75, 18, cz - 9],
      [60, 35, cz - 15],
      [43, 54, cz - 15],
      [27, 70, cz - 11],
    ],
    harnessLeather,
    2.2,
    MAT_MATTE
  );
  strand(
    g,
    [
      [14, 42, cz + 12],
      [24, 38, cz + 8],
      [26, 38, cz - 8],
      [14, 42, cz - 12],
    ],
    harnessLeather,
    1.6,
    MAT_MATTE
  );

  g.box(52, 39, cz + 15, 60, 46, cz + 18, agedBrass, MAT_METAL);
  strand(
    g,
    [
      [62, 33, cz + 16],
      [66, 18, cz + 15],
      [67, 6, cz + 14],
    ],
    harnessLeather,
    1.5,
    MAT_MATTE
  );
  g.ellipsoid(67, 6, cz + 15, 1.5, 1.3, 1.3, agedBrass, MAT_METAL);

  return finalizeGarment(id, g, ctx);
}

/**
 * 16. c6_rc_pauldron_hide_mantle (兽皮肩甲) — Y span >= 58
 * Twin-shoulder oiled bison-hide leather shoulder guards layered over shaggy bleached-pelt fur
 * fringes, locked across the throat with beast-fang bone toggles, forged iron collar clasp, and
 * crossed chest cinch harness descending to a lower sternum buckle.
 */
function buildPauldronHideMantle(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x5c3e28, 0xc7bba3);
  const vs = 0.0058;
  const g = grid(98, 86, 60, vs);
  const cx = 49;
  const cz = 30;

  const bisonHide = qPaint('timber', priHex, 2, 2, 2);
  const darkRawhide = paint('timber', shadeColorHex(priHex, 0.66));
  const bleachedPelt = paint('fur', secHex);
  const guardFur = paint('fur', shadeColorHex(secHex, 0.76));
  const beastBone = paint('plaster', 0xefe7d4);
  const darkIron = paint('metal', 0x46505e);
  const brass = paint('metal', 0xc99944);

  sculptOpenCollar(g, {
    cx,
    cz,
    yBase: 63,
    height: 11,
    rx: 15.0,
    rz: 12.0,
    flare: 0.16,
    openHalfDeg: 32,
    outerFn: bisonHide,
    innerFn: bleachedPelt,
    trimFn: bleachedPelt,
  });

  for (const sx of [-1, 1]) {
    drape(
      g,
      24,
      30,
      (ui, vi) => {
        const u = (ui / 24) * 2 - 1;
        const t = vi / 30;
        const theta = u * 1.32;
        const px = clampCoord(cx + sx * (16 + Math.cos(theta) * (7.0 + 16.0 * t)), 4, g.dimX - 5);
        const pz = clampCoord(cz + Math.sin(theta) * (13.0 + 3.2 * t), 4, g.dimZ - 5);
        const furSpike = (ui % 3 === 0 ? -3.0 : 1.0) * Math.pow(t, 1.5);
        const py = clampCoord(72 - t * 34 + furSpike, 28, g.dimY - 5);
        return [px, py, pz];
      },
      (x, y, z) =>
        y <= 47 ? (x % 2 === 0 ? bleachedPelt(x, y, z) : guardFur(x, y, z)) : bisonHide(x, y, z),
      MAT_MATTE
    );

    for (let l = 0; l < 2; l += 1) {
      const yPlate = 74 - l * 7;
      const xStart = 17 + l * 4;
      for (let deg = -72; deg <= 72; deg += 5) {
        const rad = (deg * Math.PI) / 180;
        for (let s = 0; s <= 8; s += 1) {
          const f = s / 8;
          const px = clampCoord(cx + sx * (xStart + Math.cos(rad) * (4 + f * 6)), 4, g.dimX - 5);
          const pz = clampCoord(cz + Math.sin(rad) * (13.5 + f * 1.2), 4, g.dimZ - 5);
          const py = clampCoord(yPlate - f * 7 - (1 - Math.cos(rad)) * 2, 38, g.dimY - 5);
          g.ellipsoid(px, py, pz, 1.6, 1.4, 1.6, s === 8 ? darkRawhide : bisonHide, MAT_MATTE);
        }
      }
    }

    strand(
      g,
      [
        [cx + sx * 15, 67, cz + 13],
        [cx + sx * 12, 62, cz + 15],
        [cx + sx * 10, 58, cz + 15],
      ],
      beastBone,
      1.5,
      MAT_MATTE
    );
  }

  g.box(cx - 5, 60, cz + 12, cx + 5, 66, cz + 15, darkIron, MAT_METAL);
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 19, 58, cz + 13],
        [cx + sx * 8, 38, cz + 17],
        [cx, 20, cz + 18],
        [cx - sx * 12, 15, cz + 14],
        [cx - sx * 22, 46, cz - 10],
        [cx, 32, cz - 16],
        [cx + sx * 19, 58, cz - 13],
      ],
      darkRawhide,
      1.8,
      MAT_MATTE
    );
  }
  g.box(cx - 4, 17, cz + 17, cx + 4, 23, cz + 20, brass, MAT_METAL);
  for (const sx of [-2, 2]) {
    strand(g, [[cx + sx, 17, cz + 19], [cx + sx * 1.5, 6, cz + 18]], darkRawhide, 1.2, MAT_MATTE);
    g.ellipsoid(Math.round(cx + sx * 1.5), 6, cz + 18, 1.5, 1.8, 1.5, beastBone, MAT_MATTE);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 17. c6_rc_hat_widebrim_travel (宽檐旅帽) — Y span >= 56
 * Swept-brim walnut fur-felt traveler hat with upturned side curls, piped edge, pinched teardrop
 * crown, ochre leather hatband & brass buckle, and braided windproof chin-cord with wooden
 * cord-lock bead & compact walnut collar-peg rest below.
 */
function buildHatWidebrimTravel(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x4d382a, 0xb88944);
  const vs = 0.0056;
  const g = grid(92, 84, 92, vs);
  const cx = 46;
  const cz = 46;

  const walnutFelt = qPaint('silk', priHex, 2, 2, 2);
  const feltShadow = paint('silk', shadeColorHex(priHex, 0.72));
  const ochreBand = qPaint('timber', secHex, 2, 2, 2);
  const agedBrass = paint('metal', 0xd1a247);
  const braidedCord = paint('timber', shadeColorHex(secHex, 0.80));
  const turnedWalnut = qPaint('timber', 0x3b2618, 2, 2, 2);

  drape(
    g,
    72,
    22,
    (ui, vi) => {
      const deg = (ui / 72) * 360;
      const rad = (deg * Math.PI) / 180;
      const t = vi / 22;
      const rx = 16.0 + t * 23.5;
      const rz = 18.0 + t * 22.0;
      const sideCurl = Math.pow(Math.cos(rad), 2) * 7.5 * Math.pow(t, 1.5);
      const frontDip = Math.sin(rad) > 0 ? -2.2 * Math.pow(t, 1.4) : -1.0 * Math.pow(t, 1.4);
      const px = clampCoord(cx + Math.cos(rad) * rx, 3, g.dimX - 4);
      const pz = clampCoord(cz + Math.sin(rad) * rz, 3, g.dimZ - 4);
      const py = clampCoord(47 + sideCurl + frontDip, 40, g.dimY - 5);
      return [px, py, pz];
    },
    (x, y, z) => walnutFelt(x, y, z),
    MAT_MATTE
  );

  for (let ui = 0; ui < 72; ui += 1) {
    const rad = ((ui / 72) * 360 * Math.PI) / 180;
    for (let vi = 0; vi <= 22; vi += 1) {
      const t = vi / 22;
      const rx = 16.0 + t * 23.5;
      const rz = 18.0 + t * 22.0;
      const sideCurl = Math.pow(Math.cos(rad), 2) * 7.5 * Math.pow(t, 1.5);
      const frontDip = Math.sin(rad) > 0 ? -2.2 * Math.pow(t, 1.4) : -1.0 * Math.pow(t, 1.4);
      const px = clampCoord(cx + Math.cos(rad) * rx, 3, g.dimX - 4);
      const pz = clampCoord(cz + Math.sin(rad) * rz, 3, g.dimZ - 4);
      const py = clampCoord(47 + sideCurl + frontDip, 40, g.dimY - 5);
      const col = vi >= 20 ? ochreBand : walnutFelt;
      g.box(px, py - 1, pz, px, py, pz, col, MAT_MATTE);
    }
  }

  for (let h = 0; h <= 29; h += 1) {
    const t = h / 29;
    const py = 47 + h;
    const taper = 1 - 0.24 * Math.pow(t, 1.3);
    const rx = 16.5 * taper;
    const rz = 18.5 * taper;
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const frontPinch =
        t > 0.45 && Math.sin(rad) > 0.15
          ? -2.2 * Math.sin(Math.abs(Math.cos(rad)) * Math.PI) * ((t - 0.45) / 0.55)
          : 0;
      const px = clampCoord(cx + Math.cos(rad) * (rx + frontPinch), 4, g.dimX - 5);
      const pz = clampCoord(cz + Math.sin(rad) * rz, 4, g.dimZ - 5);
      const col = h <= 6 ? ochreBand : h >= 27 ? feltShadow : walnutFelt;
      g.ellipsoid(px, py, pz, 1.8, 1.3, 1.8, col, MAT_MATTE);
    }
  }
  for (let dz = -14; dz <= 14; dz += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const nr = Math.hypot(dx / 12.5, dz / 14.5);
      if (nr > 1.0) continue;
      const crease = Math.round(2.4 * Math.sin(nr * Math.PI) - 1.2 * Math.exp(-(dx * dx) / 8));
      const topY = 73 + Math.max(0, crease);
      g.box(
        cx + dx,
        71,
        cz + dz,
        cx + dx,
        topY,
        cz + dz,
        crease <= 0 ? feltShadow : walnutFelt,
        MAT_MATTE
      );
    }
  }

  g.box(cx - 4, 48, cz + 18, cx + 4, 54, cz + 20, agedBrass, MAT_METAL);
  g.box(cx - 2, 50, cz + 19, cx + 2, 52, cz + 21, ochreBand, MAT_MATTE);

  turnStack(
    g,
    cx,
    cz,
    [
      [5, 8.5],
      [8, 7.5],
      [12, 3.2],
      [48, 2.4],
      [71, 6.5],
    ],
    turnedWalnut,
    MAT_MATTE
  );
  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 15, 46, cz + 2, 1.5, 1.5, 1.5, agedBrass, MAT_METAL);
    strand(
      g,
      [
        [cx + sx * 15, 46, cz + 2],
        [cx + sx * 11, 31, cz + 8],
        [cx + sx * 3, 18, cz + 11],
        [cx, 15, cz + 11],
      ],
      braidedCord,
      1.2,
      MAT_MATTE
    );
    strand(
      g,
      [
        [cx, 15, cz + 11],
        [cx + sx * 3, 8, cz + 11],
        [cx + sx * 5, 5, cz + 9],
        [cx + sx * 4, 5, cz + 4],
      ],
      ochreBand,
      1.1,
      MAT_MATTE
    );
  }
  g.ellipsoid(cx, 15, cz + 11, 2.4, 2.4, 2.4, agedBrass, MAT_METAL);

  return finalizeGarment(id, g, ctx);
}

/**
 * 18. c6_rc_hat_feathered_hunter (插羽猎帽) — Y span >= 60
 * High-crowned Alpine woodland hunter bycocket soft felt cap with sharply upturned left cavalier
 * brim, elongated forward point, chestnut ribbon band, embossed silver badge, and a long arching
 * emerald-and-gold pheasant tail plume rising high above the crown!
 */
function buildHatFeatheredHunter(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x36523b, 0x7d4b2d);
  const vs = 0.0054;
  const g = grid(80, 94, 90, vs);
  const cx = 42;
  const cz = 44;

  const mossFelt = qPaint('silk', priHex, 2, 2, 2);
  const darkMoss = paint('silk', shadeColorHex(priHex, 0.70));
  const chestnutRibbon = qPaint('silk', secHex, 2, 2, 2);
  const sterlingBadge = paint('metal', 0xd6e1ee);
  const emeraldVane = paint('feather', 0x22995b);
  const tealTipVane = paint('feather', 0x32c48e);
  const goldQuill = paint('silk', 0xe6c86e);

  drape(
    g,
    68,
    20,
    (ui, vi) => {
      const deg = (ui / 68) * 360;
      const rad = (deg * Math.PI) / 180;
      const t = vi / 20;
      const forwardBeak = Math.sin(rad) > 0 ? Math.pow(Math.sin(rad), 2) * 9.5 * t : 0;
      const leftFoldIn = Math.cos(rad) < 0 ? -Math.pow(-Math.cos(rad), 1.4) * 7.5 * t : 0;
      const rx = 14.5 + t * 14.5 + leftFoldIn;
      const rz = 16.5 + t * 16.5 + forwardBeak;
      const leftTurnUp =
        Math.cos(rad) < 0 ? Math.pow(-Math.cos(rad), 1.3) * 16.5 * Math.pow(t, 1.15) : 0;
      const rightSlope = Math.cos(rad) > 0 ? -2.8 * t * Math.cos(rad) : 0;
      const px = clampCoord(cx + Math.cos(rad) * rx, 4, g.dimX - 5);
      const pz = clampCoord(cz + Math.sin(rad) * rz, 4, g.dimZ - 5);
      const py = clampCoord(12 + leftTurnUp + rightSlope, 5, g.dimY - 5);
      return [px, py, pz];
    },
    (x, y, z) => (y >= 22 ? darkMoss(x, y, z) : mossFelt(x, y, z)),
    MAT_MATTE
  );

  for (let ui = 0; ui < 68; ui += 1) {
    const rad = ((ui / 68) * 360 * Math.PI) / 180;
    for (let vi = 18; vi <= 20; vi += 1) {
      const t = vi / 20;
      const forwardBeak = Math.sin(rad) > 0 ? Math.pow(Math.sin(rad), 2) * 9.5 * t : 0;
      const leftFoldIn = Math.cos(rad) < 0 ? -Math.pow(-Math.cos(rad), 1.4) * 7.5 * t : 0;
      const rx = 14.5 + t * 14.5 + leftFoldIn;
      const rz = 16.5 + t * 16.5 + forwardBeak;
      const leftTurnUp =
        Math.cos(rad) < 0 ? Math.pow(-Math.cos(rad), 1.3) * 16.5 * Math.pow(t, 1.15) : 0;
      const rightSlope = Math.cos(rad) > 0 ? -2.8 * t * Math.cos(rad) : 0;
      const px = clampCoord(cx + Math.cos(rad) * rx, 4, g.dimX - 5);
      const pz = clampCoord(cz + Math.sin(rad) * rz, 4, g.dimZ - 5);
      const py = clampCoord(12 + leftTurnUp + rightSlope, 5, g.dimY - 5);
      g.ellipsoid(px, py, pz, 1.2, 1.2, 1.2, chestnutRibbon, MAT_MATTE);
    }
  }

  for (let h = 0; h <= 36; h += 1) {
    const t = h / 36;
    const py = 11 + h;
    const rx = Math.max(2.5, 15.0 * (1 - 0.58 * Math.pow(t, 1.35)));
    const rz = Math.max(4.5, 17.5 * (1 - 0.35 * Math.pow(t, 1.25)));
    const leanZ = Math.round(t * 3.5);
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const px = clampCoord(cx + Math.cos(rad) * rx, 4, g.dimX - 5);
      const pz = clampCoord(cz + leanZ + Math.sin(rad) * rz, 4, g.dimZ - 5);
      const col = h <= 6 ? chestnutRibbon : h >= 33 ? darkMoss : mossFelt;
      g.ellipsoid(px, py, pz, 1.8, 1.4, 1.8, col, MAT_MATTE);
    }
  }
  for (let dz = -11; dz <= 13; dz += 1) {
    g.ellipsoid(cx, 46, cz + 3 + dz, 3.2, 2.2, 1.6, darkMoss, MAT_MATTE);
  }

  // Embossed sterling-silver hunter oak-crest badge bridging crown wall (cx-14) to upturned left brim (cx-21)
  g.box(cx - 21, 18, cz, cx - 14, 27, cz + 6, sterlingBadge, MAT_METAL);

  // 6-connected supercovered golden quill spine + barbed iridescent emerald pheasant tail plume (Y span >= 76!)
  const plumePts = [];
  const plumeSteps = 68;
  for (let s = 0; s <= plumeSteps; s += 1) {
    const t = s / plumeSteps;
    const qx = clampCoord(cx - 18 - Math.sin(t * Math.PI * 0.75) * 4.5, 4, g.dimX - 5);
    const qy = clampCoord(22 + Math.sin(Math.pow(t, 0.74) * Math.PI * 0.68) * 63, 6, g.dimY - 4);
    const qz = clampCoord(cz + 3 - Math.pow(t, 1.05) * 37, 4, g.dimZ - 5);
    plumePts.push([qx, qy, qz]);
  }
  strand(g, plumePts, goldQuill, 1.1, MAT_MATTE);

  for (let s = 2; s <= plumeSteps; s += 1) {
    const t = s / plumeSteps;
    const [qx, qy, qz] = plumePts[s];
    const vaneLen = Math.round(Math.sin(Math.pow(t, 0.65) * Math.PI) * 6.5);
    if (vaneLen < 1) continue;
    for (const dir of [-1, 1]) {
      const actualLen = s % 5 === 0 ? Math.max(1, vaneLen - 2) : vaneLen;
      const bx = clampCoord(qx + dir * Math.round(actualLen * 0.25), 3, g.dimX - 4);
      const by = clampCoord(qy + dir * actualLen, 5, g.dimY - 3);
      const bz = clampCoord(qz - Math.round(actualLen * 0.35), 3, g.dimZ - 4);
      const col = t > 0.70 ? tealTipVane : emeraldVane;
      strand(g, [[qx, qy, qz], [bx, by, bz]], col, 0, MAT_MATTE);
    }
  }

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * PART 1 V3 REGISTRY & ROUTE-C CONTRACT-PRESERVING UPGRADE WRAPPER (18 ENTRIES)
 * ========================================================================== */

export const PART1_ROUTE_C_SPECS = Object.freeze({
  // 8 Cloaks & Mantles
  c6_rc_cloak_ash_wool: { vs: 0.0088, span: [61, 109, 28], build: buildCloakAshWool },
  c6_rc_cloak_oilskin_cape: { vs: 0.0088, span: [65, 105, 27], build: buildCloakOilskinCape },
  c6_rc_cloak_fur_collar_mantle: { vs: 0.0092, span: [59, 108, 31], build: buildCloakFurCollarMantle },
  c6_rc_cloak_short_hunt_cape: { vs: 0.0072, span: [61, 96, 30], build: buildCloakShortHuntCape },
  c6_rc_cloak_starweave_mage: { vs: 0.0090, span: [57, 109, 31], build: buildCloakStarweaveMage },
  c6_rc_cloak_ironclasp_travel: { vs: 0.0086, span: [59, 104, 27], build: buildCloakIronclaspTravel },
  c6_rc_cloak_double_capelet: { vs: 0.0070, span: [69, 99, 28], build: buildCloakDoubleCapelet },
  c6_rc_cloak_snowguard_great: { vs: 0.0092, span: [59, 120, 28], build: buildCloakSnowguardGreat },

  // 3 Scarves & Leather Gorget (Y >= 56)
  c6_rc_scarf_plaid_wrap: { vs: 0.0054, span: [40, 75, 37], build: buildScarfPlaidWrap },
  c6_rc_scarf_chunky_wool: { vs: 0.0056, span: [43, 79, 39], build: buildScarfChunkyWool },
  c6_rc_gorget_boiled_leather: { vs: 0.0050, span: [61, 76, 51], build: buildGorgetBoiledLeather },

  // 3 Robe Skirt, Battle Kilt & Heraldic Tabard
  c6_rc_hem_slit_robe_skirt: { vs: 0.0082, span: [45, 83, 52], build: buildHemSlitRobeSkirt },
  c6_rc_hem_pleated_battle_kilt: { vs: 0.0076, span: [57, 66, 51], build: buildHemPleatedBattleKilt },
  c6_rc_hem_trimmed_tabard: { vs: 0.0064, span: [41, 86, 39], build: buildHemTrimmedTabard },

  // 2 Asymmetric Iron & Beast-Hide Pauldrons (Y >= 58)
  c6_rc_pauldron_single_iron: { vs: 0.0056, span: [75, 78, 36], build: buildPauldronSingleIron },
  c6_rc_pauldron_hide_mantle: { vs: 0.0058, span: [79, 71, 38], build: buildPauldronHideMantle },

  // 2 Travel Widebrim & Feathered Hunter Hats (Y >= 56 / >= 60)
  c6_rc_hat_widebrim_travel: { vs: 0.0056, span: [80, 74, 81], build: buildHatWidebrimTravel },
  c6_rc_hat_feathered_hunter: { vs: 0.0054, span: [55, 83, 78], build: buildHatFeatheredHunter },
});

export const PART1_ROUTE_C_IDS = Object.freeze(Object.keys(PART1_ROUTE_C_SPECS));

export function buildRouteCPart1V3(id, ctx = {}) {
  const cfg = PART1_ROUTE_C_SPECS[id];
  if (!cfg) {
    throw new Error(`Unknown Route C Part 1 V3 garment id: ${id}`);
  }
  return cfg.build(id, ctx);
}

export function upgradeRouteCPart1Entry(entry, spec) {
  const cfg = PART1_ROUTE_C_SPECS[entry.id];
  if (!cfg) {
    return entry;
  }

  return upgrade(entry, buildRouteCPart1V3, cfg.vs, cfg.span, {
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = buildRouteCPart1V3(entry.id, ctx);
      const obj = handle.object3D;
      obj.isGroup = true;
      obj.slot = spec.slot;
      obj.shellLayer = spec.shellLayer;
      obj.shellOffsetMeters = spec.shellOffsetMeters;
      obj.domain = 'wardrobe';
      obj.category = 'garment';
      obj.hybridRenderHints = entry.hybridRenderHints;
      obj.voxelStats = {
        voxelSizeMeters: cfg.vs,
        solidVoxels: handle.stats.solidVoxels,
        vertexCount: handle.stats.vertexCount,
        triangleCount: handle.stats.triangleCount,
        quadCount: handle.stats.quadCount,
        drawCalls: handle.stats.drawCalls,
        hasBakedAO: true,
        boundsMinY: handle.bounds.min.y,
        boundsMaxY: handle.bounds.max.y,
      };
      obj.userData = {
        ...obj.userData,
        assetId: entry.id,
        slot: spec.slot,
        shellLayer: spec.shellLayer,
        shellOffsetMeters: spec.shellOffsetMeters,
        hybridRenderHints: entry.hybridRenderHints,
        voxelStats: obj.voxelStats,
        hasBakedAO: true,
      };

      if (ctx.scope) {
        _routeCPart1ScopeSeq += 1;
        const handleId = `v3_${entry.id}_${_routeCPart1ScopeSeq}`;
        let tracked = null;
        if (typeof ctx.scope.trackDisposable === 'function') {
          tracked = ctx.scope.trackDisposable(obj, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.track === 'function') {
          tracked = ctx.scope.track(obj, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.onDispose === 'function') {
          const raw = handle.dispose.bind(handle);
          const cancel = ctx.scope.onDispose(raw);
          handle.dispose = () => {
            cancel?.();
            raw();
          };
        }
        if (tracked) {
          const raw = handle.dispose.bind(handle);
          handle.dispose = () => {
            raw();
            const t = tracked;
            tracked = null;
            if (t && !t.disposed && typeof t.dispose === 'function') {
              t.dispose();
            }
          };
        }
      }

      return handle;
    },
  });
}
