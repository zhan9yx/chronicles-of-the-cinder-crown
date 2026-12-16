/**
 * @file src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 13 Carbon-05 (Part 1 of 2):
 *   18 Multi-Race Civilian & Artisan Garments and Headwear across Human, Half-Elf,
 *   Elf, and Halfling mounted on bespoke hardwood tailor, valet, and milliner stands
 *   with continuous pleated drapes and live dual-channel garment dyeing.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { parseDyeHex } from './civilianVoxelMesher.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLASS = 'emissive_glass';
const MAT_GEM = 'emissive_gem';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function resolveGarmentDyes(ctx, defaultPri, defaultSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defaultPri),
    secHex: parseDyeHex(rawSec, defaultSec),
  };
}

function finalizeGarment(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

/* ==========================================================================
 * SHARED ATELIER STAND & TAILORING GEOMETRY HELPERS
 * ========================================================================== */

/**
 * Sculpts a grounded 3-legged or 4-footed turned hardwood tailor stand with metal
 * ferrules, central post, and top finial, resting cleanly at y = 0.
 */
function stampTripodStand(g, cx, cz, {
  topY = 108,
  legSpread = 13,
  woodHex = 0x543824,
  metalHex = 0xc59643,
  fourFoot = false,
} = {}) {
  const wood = paint('timber', woodHex);
  const metal = paint('metal', metalHex);

  lathe(
    g,
    cx,
    cz,
    [
      [0, 4.2],
      [4, 3.6],
      [11, 2.8],
      [Math.round(topY * 0.48), 2.3],
      [topY - 6, 2.0],
    ],
    wood,
    MAT_MATTE
  );

  const count = fourFoot ? 4 : 3;
  for (let k = 0; k < count; k += 1) {
    const ang = (k * Math.PI * 2) / count + (fourFoot ? Math.PI / 4 : Math.PI / 6);
    const mx = Math.round(cx + Math.cos(ang) * (legSpread * 0.58));
    const mz = Math.round(cz + Math.sin(ang) * (legSpread * 0.58));
    const fx = clampInt(cx + Math.cos(ang) * legSpread, 4, g.dimX - 5);
    const fz = clampInt(cz + Math.sin(ang) * legSpread, 4, g.dimZ - 5);
    strand(
      g,
      [
        [cx, 11, cz],
        [mx, 5, mz],
        [fx, 1, fz],
      ],
      wood,
      1.8,
      MAT_MATTE
    );
    g.ellipsoid(fx, 1, fz, 2.0, 1.3, 2.0, metal, MAT_METAL);
  }

  const collarY = Math.round(topY * 0.45);
  lathe(g, cx, cz, [[collarY - 1, 2.9], [collarY + 2, 2.9]], metal, MAT_METAL);
  lathe(
    g,
    cx,
    cz,
    [
      [topY - 6, 2.2],
      [topY - 3, 3.4],
      [topY, 1.3],
    ],
    metal,
    MAT_METAL
  );
  return { wood, metal };
}

/**
 * Sculpts a hollow-or-padded cloth dressmaker torso shell from yHip to yShoulder
 * with anatomical waist taper and shoulder slope. Perform BEFORE any drape() calls.
 */
function stampTailoredTorso(g, cx, cz, {
  yHip = 52,
  yWaist = 66,
  yChest = 82,
  yShoulder = 94,
  rxHip = 13.5,
  rzHip = 8.5,
  rxWaist = 11.2,
  rzWaist = 7.4,
  rxChest = 14.2,
  rzChest = 9.0,
  rxShoulder = 15.8,
  rzShoulder = 8.2,
  wall = 2.4,
  colorFn,
  linenFormColor = paint('plaster', 0xd6ccb8),
} = {}) {
  // Inner padded linen tailor mannequin core connected to central pole
  for (let y = yHip + 2; y <= yShoulder - 2; y += 1) {
    let rx;
    let rz;
    if (y <= yWaist) {
      const t = (y - yHip) / Math.max(1, yWaist - yHip);
      rx = rxHip + (rxWaist - rxHip) * t;
      rz = rzHip + (rzWaist - rzHip) * t;
    } else if (y <= yChest) {
      const t = (y - yWaist) / Math.max(1, yChest - yWaist);
      rx = rxWaist + (rxChest - rxWaist) * t;
      rz = rzWaist + (rzChest - rzWaist) * t;
    } else {
      const t = (y - yChest) / Math.max(1, yShoulder - yChest);
      rx = rxChest + (rxShoulder - rxChest) * t * 0.55;
      rz = rzChest + (rzShoulder - rzChest) * t;
    }
    g.ellipsoid(cx, y, cz, Math.max(3, rx - 1.8), 0.7, Math.max(2.5, rz - 1.8), linenFormColor, MAT_MATTE);
  }

  // Outer tailored garment shell
  for (let y = yHip; y <= yShoulder; y += 1) {
    let rx;
    let rz;
    if (y <= yWaist) {
      const t = (y - yHip) / Math.max(1, yWaist - yHip);
      rx = rxHip + (rxWaist - rxHip) * t;
      rz = rzHip + (rzWaist - rzHip) * t;
    } else if (y <= yChest) {
      const t = (y - yWaist) / Math.max(1, yChest - yWaist);
      rx = rxWaist + (rxChest - rxWaist) * t;
      rz = rzWaist + (rzChest - rzWaist) * t;
    } else {
      const t = (y - yChest) / Math.max(1, yShoulder - yChest);
      rx = rxChest + (rxShoulder - rxChest) * t;
      rz = rzChest + (rzShoulder - rzChest) * t;
    }
    const ixMax = Math.ceil(rx + 1);
    const izMax = Math.ceil(rz + 1);
    for (let dz = -izMax; dz <= izMax; dz += 1) {
      for (let dx = -ixMax; dx <= ixMax; dx += 1) {
        const dOuter = Math.hypot(dx / rx, dz / rz);
        const dInner = Math.hypot(dx / Math.max(1, rx - wall), dz / Math.max(1, rz - wall));
        if (dOuter <= 1.0 && dInner >= 1.0) {
          const x = cx + dx;
          const z = cz + dz;
          g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z, dx, dz) : colorFn, MAT_MATTE);
        }
      }
    }
  }
}

/**
 * Sculpts angled hanging sleeves on both left and right shoulders.
 */
function stampSleeves(g, cx, cz, {
  yShoulder = 92,
  shoulderX = 15,
  len = 24,
  outSpread = 6,
  fwdTilt = 1,
  rTop = 4.6,
  rCuff = 3.8,
  sleeveColorFn,
  cuffColorFn,
  cuffRows = 4,
} = {}) {
  for (const sx of [-1, 1]) {
    for (let s = 0; s <= len; s += 1) {
      const t = s / Math.max(1, len);
      const ax = Math.round(cx + sx * (shoulderX + outSpread * Math.pow(t, 0.88)));
      const ay = Math.round(yShoulder - s);
      const az = Math.round(cz + fwdTilt * Math.sin(t * Math.PI));
      const rad = rTop + (rCuff - rTop) * t + (s >= len - cuffRows ? 0.55 : 0);
      const isCuff = cuffColorFn && s >= len - cuffRows;
      const colFn = isCuff ? cuffColorFn : sleeveColorFn;
      g.ellipsoid(
        ax,
        ay,
        az,
        rad,
        1.0,
        rad * 0.88,
        (x, y, z) => (typeof colFn === 'function' ? colFn(x, y, z, s, sx) : colFn),
        MAT_MATTE
      );
    }
  }
}

/**
 * Sculpts a continuous pleated fabric panel (front apron, back cape, side-slit skirt,
 * or full radial gore panel) via VoxelV3SurfaceCraft.drape() with 0 DRAPE_GAP safety.
 */
function stampDrapePanel(g, {
  cx,
  yTop,
  yBottom,
  uSteps = 34,
  vSteps = 44,
  topHalfW = 13,
  hemHalfW = 20,
  zTop,
  zFlare = 4.5,
  folds = 5,
  foldAmpTop = 0.6,
  foldAmpHem = 2.0,
  uMin = -1.0,
  uMax = 1.0,
  curveZ = 0,
  hemWave = 0,
  colorFn,
  liningFn = null,
  liningOffsetZ = 0,
} = {}) {
  const before = liningFn ? new Uint8Array(g.cells.length) : null;
  if (before) {
    for (let i = 0; i < g.cells.length; i += 1) {
      if (g.cells[i] !== 0) before[i] = 1;
    }
  }

  drape(
    g,
    uSteps,
    vSteps,
    (iu, iv) => {
      const tu = iu / Math.max(1, uSteps);
      const u = uMin + (uMax - uMin) * tu;
      const v = iv / Math.max(1, vSteps);
      const halfW = topHalfW + (hemHalfW - topHalfW) * Math.pow(v, 0.88);
      const pleat = Math.sin(u * Math.PI * folds);
      const amp = foldAmpTop + (foldAmpHem - foldAmpTop) * v;
      const archZ = curveZ * (1 - u * u);
      const drop = hemWave ? Math.round(Math.cos(u * Math.PI * folds) * hemWave * v) : 0;

      const px = clampInt(cx + u * halfW, 3, g.dimX - 4);
      const py = clampInt(yTop - (yTop - yBottom) * v + drop, 3, g.dimY - 4);
      const pz = clampInt(zTop + archZ + zFlare * Math.pow(v, 1.15) + pleat * amp, 3, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => {
      const uApprox = (x - cx) / Math.max(5, hemHalfW * 0.85);
      const crest = Math.round((0.5 + 0.5 * Math.cos(uApprox * Math.PI * folds)) * 4) / 4;
      const baseHex = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      return shadeColorHex(baseHex, 0.77 + 0.25 * crest);
    },
    MAT_MATTE
  );

  if (liningFn && liningOffsetZ !== 0) {
    const added = [];
    for (let y = 3; y < g.dimY - 3; y += 1) {
      for (let z = 3; z < g.dimZ - 3; z += 1) {
        for (let x = 3; x < g.dimX - 3; x += 1) {
          const idx = g._idx(x, y, z);
          if (g.cells[idx] !== 0 && !before[idx]) added.push([x, y, z]);
        }
      }
    }
    for (const [x, y, z] of added) {
      const lz = clampInt(z + liningOffsetZ, 3, g.dimZ - 4);
      if (!g.isSolid(x, y, lz)) {
        const baseHex = typeof liningFn === 'function' ? liningFn(x, y, lz) : liningFn;
        g.set(x, y, lz, shadeColorHex(baseHex, 0.82), MAT_MATTE);
      }
    }
  }
}

/**
 * Sculpts a continuous 360-degree pleated skirt or tunic lower hem around (cx, cz) via drape().
 */
function stampCircularPleatedSkirt(g, {
  cx,
  cz,
  yTop,
  yBottom,
  angSteps = 56,
  vSteps = 42,
  rxTop = 12.5,
  rzTop = 8.0,
  rxHem = 21.0,
  rzHem = 14.5,
  folds = 10,
  pleatAmp = 1.6,
  angStartDeg = 0,
  angEndDeg = 360,
  hemScallop = 0,
  colorFn,
} = {}) {
  drape(
    g,
    angSteps,
    vSteps,
    (ia, iv) => {
      const ta = ia / Math.max(1, angSteps);
      const deg = angStartDeg + (angEndDeg - angStartDeg) * ta;
      const rad = (deg * Math.PI) / 180;
      const v = iv / Math.max(1, vSteps);
      const pleat = Math.sin(rad * folds) * pleatAmp * (0.25 + 0.75 * v);
      const rx = rxTop + (rxHem - rxTop) * Math.pow(v, 0.9) + pleat;
      const rz = rzTop + (rzHem - rzTop) * Math.pow(v, 0.9) + pleat * 0.8;
      const scallopY = hemScallop
        ? Math.round(Math.abs(Math.cos((rad * folds) / 2)) * hemScallop * v)
        : 0;
      const px = clampInt(cx + Math.cos(rad) * rx, 3, g.dimX - 4);
      const py = clampInt(yTop - (yTop - yBottom) * v + scallopY, 3, g.dimY - 4);
      const pz = clampInt(cz + Math.sin(rad) * rz, 3, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => {
      const ang = Math.atan2(z - cz, x - cx);
      const crest = Math.round((0.5 + 0.5 * Math.sin(ang * folds)) * 4) / 4;
      const baseHex = typeof colorFn === 'function' ? colorFn(x, y, z, ang) : colorFn;
      return shadeColorHex(baseHex, 0.78 + 0.24 * crest);
    },
    MAT_MATTE
  );
}

/* ==========================================================================
 * 18 PART-1 MULTI-RACE CIVILIAN & ARTISAN GARMENT BUILDERS
 * ========================================================================== */

/**
 * 1. 亚麻束腰农衫 (c11_wda_hum_linen_farmer_tunic)
 * Homespun natural ecru linen peasant tunic on oak tailor stand, cross-laced chest
 * placket with horn toggles, russet twill elbow/cuff patches, braided hemp waist belt,
 * and pleated split-side lower tunic panels.
 */
function buildHumLinenFarmerTunic(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xd8cfb8, 0x8a5c3b);
  const g = grid(62, 114, 38, 0.0072);
  const cx = 31;
  const cz = 19;

  const linen = paint('plaster', priHex);
  const linenShadow = paint('silk', shadeColorHex(priHex, 0.84));
  const russet = paint('silk', secHex);
  const hempRope = paint('thatch', 0xb79962);
  const horn = paint('glaze', 0x4b3626);

  stampTripodStand(g, cx, cz, { topY: 110, legSpread: 13, woodHex: 0x5c3e26, metalHex: 0x585e66 });

  stampTailoredTorso(g, cx, cz, {
    yHip: 56,
    yWaist: 66,
    yChest: 82,
    yShoulder: 95,
    rxHip: 13.4,
    rzHip: 8.6,
    rxWaist: 11.4,
    rzWaist: 7.5,
    rxChest: 14.4,
    rzChest: 9.0,
    rxShoulder: 16.0,
    rzShoulder: 8.2,
    colorFn: (x, y, z, dx, dz) => {
      // Russet reinforced shoulder yoke & laced chest placket border
      if (y >= 91 && Math.abs(dx) >= 5) return russet(x, y, z);
      if (dz >= 6 && y >= 74 && Math.abs(dx) <= 3) return russet(x, y, z);
      return (x + y) % 7 === 0 ? linenShadow(x, y, z) : linen(x, y, z);
    },
  });

  // Open V-collar notch before any drape calls
  g.clearBox(cx - 2, 87, cz + 5, cx + 2, 96, cz + 12);

  // Rolled farmer work sleeves with russet elbow patches & folded cuffs
  stampSleeves(g, cx, cz, {
    yShoulder: 93,
    shoulderX: 15,
    len: 21,
    outSpread: 6,
    fwdTilt: 1,
    rTop: 4.5,
    rCuff: 3.9,
    cuffRows: 4,
    sleeveColorFn: (x, y, z, s, sx) => {
      if (s >= 9 && s <= 15 && z <= cz - 1 && Math.abs(x - (cx + sx * 18)) <= 4) {
        return russet(x, y, z);
      }
      return linen(x, y, z);
    },
    cuffColorFn: russet,
  });

  // Standing collar band + cross-laced hemp cords & 3 horn toggles
  for (let deg = 35; deg <= 325; deg += 6) {
    if (deg > 68 && deg < 112) continue;
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 6.4);
    const pz = Math.round(cz + Math.sin(rad) * 5.2);
    g.box(px, 95, pz, px + 1, 98, pz + 1, russet, MAT_MATTE);
  }
  for (const ty of [77, 81, 85]) {
    strand(g, [[cx - 3, ty, cz + 9], [cx + 3, ty + 2, cz + 9]], hempRope, 0, MAT_MATTE);
    strand(g, [[cx + 3, ty, cz + 9], [cx - 3, ty + 2, cz + 9]], hempRope, 0, MAT_MATTE);
    g.box(cx - 1, ty, cz + 10, cx + 1, ty, cz + 10, horn, MAT_MATTE);
  }

  // Split-vent front & back pleated linen tunic skirts via drape()
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 58,
    yBottom: 34,
    angSteps: 30,
    vSteps: 28,
    rxTop: 12.6,
    rzTop: 8.2,
    rxHem: 16.5,
    rzHem: 11.2,
    folds: 8,
    pleatAmp: 1.2,
    angStartDeg: 12,
    angEndDeg: 168,
    colorFn: (x, y, z) => (y <= 36 ? russet(x, y, z) : linen(x, y, z)),
  });
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 58,
    yBottom: 33,
    angSteps: 30,
    vSteps: 28,
    rxTop: 12.6,
    rzTop: 8.2,
    rxHem: 17.0,
    rzHem: 11.4,
    folds: 8,
    pleatAmp: 1.3,
    angStartDeg: 192,
    angEndDeg: 348,
    colorFn: (x, y, z) => (y <= 35 ? russet(x, y, z) : linen(x, y, z)),
  });

  // Braided double-turn hemp rope waist belt + knotted hanging sash tails (drape)
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const bx = Math.round(cx + Math.cos(rad) * 12.2);
    const bz = Math.round(cz + Math.sin(rad) * 8.3);
    g.ellipsoid(bx, 65 + (deg % 8 === 0 ? 1 : 0), bz, 1.3, 1.3, 1.3, hempRope, MAT_MATTE);
  }
  g.ellipsoid(cx + 4, 65, cz + 9, 2.2, 2.0, 2.0, hempRope, MAT_MATTE);
  stampDrapePanel(g, {
    cx: cx + 4,
    yTop: 64,
    yBottom: 40,
    uSteps: 8,
    vSteps: 24,
    topHalfW: 2.0,
    hemHalfW: 3.2,
    zTop: cz + 9,
    zFlare: 2.4,
    folds: 2,
    foldAmpTop: 0.3,
    foldAmpHem: 0.8,
    colorFn: hempRope,
  });

  // Side patch pockets with stitched rims
  for (const sx of [-1, 1]) {
    relief(g, cx + sx * 8 - 3, 44, cz + 9, 6, 8, russet);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 2. 烘坊白帆围裙 (c11_wda_hum_bakery_canvas_apron)
 * Warm oat-crust baker's work shirt under heavy flour-white canvas bib apron,
 * brass D-ring neck halter, rear bow tie, and dual front pockets holding a turned
 * wooden rolling pin and brass flour scoop.
 */
function buildHumBakeryCanvasApron(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x9e744b, 0xe8e4da);
  const g = grid(62, 116, 40, 0.0072);
  const cx = 31;
  const cz = 19;

  const oatShirt = paint('silk', priHex);
  const oatDark = paint('silk', shadeColorHex(priHex, 0.78));
  const canvasApron = paint('plaster', secHex);
  const canvasStitch = paint('silk', shadeColorHex(secHex, 0.86));
  const beechWood = paint('timber', 0xc89b62);
  const brass = paint('metal', 0xd6a648);

  stampTripodStand(g, cx, cz, { topY: 112, legSpread: 13, woodHex: 0x6b472b, metalHex: 0xd6a648 });

  // Baker's oat-brown breathable work shirt torso
  stampTailoredTorso(g, cx, cz, {
    yHip: 54,
    yWaist: 66,
    yChest: 82,
    yShoulder: 95,
    rxHip: 13.2,
    rzHip: 8.5,
    rxWaist: 11.5,
    rzWaist: 7.6,
    rxChest: 14.2,
    rzChest: 8.9,
    rxShoulder: 15.8,
    rzShoulder: 8.2,
    colorFn: (x, y, z, dx, dz) => {
      // Heavy white canvas chest bib overlaid across front torso (y=67..89)
      if (dz >= 6 && y >= 66 && y <= 89 && Math.abs(dx) <= 8) {
        return Math.abs(dx) === 8 || y === 89 ? canvasStitch(x, y, z) : canvasApron(x, y, z);
      }
      return y >= 92 ? oatDark(x, y, z) : oatShirt(x, y, z);
    },
  });

  // Rolled forearm sleeves (kept clear of rising heat)
  stampSleeves(g, cx, cz, {
    yShoulder: 93,
    shoulderX: 15,
    len: 17,
    outSpread: 5,
    fwdTilt: 1,
    rTop: 4.5,
    rCuff: 4.1,
    cuffRows: 4,
    sleeveColorFn: oatShirt,
    cuffColorFn: canvasApron,
  });

  // Brass D-ring adjustable canvas neck halter straps looping over collar
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 7, 89, cz + 8],
        [cx + sx * 7, 96, cz + 4],
        [cx + sx * 5, 97, cz - 4],
        [cx, 95, cz - 6],
      ],
      canvasApron,
      1.2,
      MAT_MATTE
    );
    g.box(cx + sx * 7 - 1, 90, cz + 9, cx + sx * 7 + 1, 91, cz + 10, brass, MAT_METAL);
  }

  // Lower shirt hem at back + full wrap-around pleated baker's canvas apron skirt (drape)
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 56,
    yBottom: 42,
    angSteps: 28,
    vSteps: 16,
    rxTop: 12.6,
    rzTop: 8.2,
    rxHem: 14.5,
    rzHem: 9.5,
    folds: 6,
    pleatAmp: 0.8,
    angStartDeg: 185,
    angEndDeg: 355,
    colorFn: oatShirt,
  });

  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 66,
    yBottom: 25,
    angSteps: 42,
    vSteps: 40,
    rxTop: 12.8,
    rzTop: 8.8,
    rxHem: 18.8,
    rzHem: 13.0,
    folds: 7,
    pleatAmp: 1.5,
    angStartDeg: -22,
    angEndDeg: 202,
    colorFn: (x, y, z) => (y <= 28 || y === 65 ? canvasStitch(x, y, z) : canvasApron(x, y, z)),
  });

  // Canvas waist tie sash + rear baker's bow ribbons (drape)
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(cx + Math.cos(rad) * 12.8),
      66,
      Math.round(cz + Math.sin(rad) * 8.8),
      1.2,
      1.4,
      1.2,
      canvasStitch,
      MAT_MATTE
    );
  }
  stampDrapePanel(g, {
    cx,
    yTop: 66,
    yBottom: 38,
    uSteps: 14,
    vSteps: 26,
    topHalfW: 3.5,
    hemHalfW: 7.5,
    zTop: cz - 9,
    zFlare: -3.2,
    folds: 3,
    foldAmpTop: 0.4,
    foldAmpHem: 1.2,
    colorFn: canvasApron,
  });

  // Stitched dual front tool pockets + wooden rolling pin & brass flour scoop
  g.box(cx - 9, 44, cz + 11, cx + 9, 55, cz + 12, canvasStitch, MAT_MATTE);
  g.box(cx - 8, 45, cz + 12, cx - 1, 54, cz + 13, canvasApron, MAT_MATTE);
  g.box(cx + 1, 45, cz + 12, cx + 8, 54, cz + 13, canvasApron, MAT_MATTE);

  // Turned beechwood rolling pin protruding diagonally from left pocket
  strand(g, [[cx - 5, 50, cz + 13], [cx - 8, 63, cz + 15]], beechWood, 1.8, MAT_MATTE);
  strand(g, [[cx - 8, 63, cz + 15], [cx - 9, 67, cz + 16]], oatDark, 1.0, MAT_MATTE);
  // Brass grain/flour scoop in right pocket
  g.ellipsoid(cx + 5, 56, cz + 14, 2.2, 3.0, 1.6, brass, MAT_METAL);
  strand(g, [[cx + 5, 58, cz + 14], [cx + 7, 63, cz + 15]], beechWood, 1.0, MAT_MATTE);

  return finalizeGarment(id, g, ctx);
}

/**
 * 3. 海港水手条衫 (c11_wda_hum_harbor_striped_shirt)
 * Greyharbor horizontal navy-and-cream striped sailor jersey, square back sailor collar,
 * cobalt knotted neckerchief with twin fluttering front tails, and cast-brass anchor pin.
 */
function buildHumHarborStripedShirt(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xe3e1d8, 0x2b5785);
  const g = grid(62, 112, 38, 0.0072);
  const cx = 31;
  const cz = 19;

  const creamKnit = paint('plaster', priHex);
  const navyStripe = paint('silk', secHex);
  const navyDeep = paint('silk', shadeColorHex(secHex, 0.76));
  const tarRope = paint('timber', 0x3c2c20);
  const brass = paint('metal', 0xdcb04c);

  const stripeColor = (x, y, z) => (Math.floor(y / 3) % 2 === 0 ? creamKnit(x, y, z) : navyStripe(x, y, z));

  stampTripodStand(g, cx, cz, { topY: 108, legSpread: 13, woodHex: 0x4f3b2c, metalHex: 0xdcb04c });

  stampTailoredTorso(g, cx, cz, {
    yHip: 50,
    yWaist: 64,
    yChest: 80,
    yShoulder: 93,
    rxHip: 13.4,
    rzHip: 8.4,
    rxWaist: 11.8,
    rzWaist: 7.6,
    rxChest: 14.4,
    rzChest: 8.8,
    rxShoulder: 15.8,
    rzShoulder: 8.2,
    colorFn: (x, y, z) => (y <= 52 ? navyDeep(x, y, z) : stripeColor(x, y, z)),
  });

  // Open breezy V-neck cut before drapes
  g.clearBox(cx - 3, 84, cz + 5, cx + 3, 94, cz + 12);

  // Striped three-quarter harbor sleeves with navy rolled cuffs
  stampSleeves(g, cx, cz, {
    yShoulder: 91,
    shoulderX: 15,
    len: 22,
    outSpread: 6,
    fwdTilt: 1,
    rTop: 4.4,
    rCuff: 3.8,
    cuffRows: 4,
    sleeveColorFn: (x, y, z) => stripeColor(x, y, z),
    cuffColorFn: navyDeep,
  });

  // Classic square navy sailor back-collar flap bordered in cream double-stripes (drape)
  stampDrapePanel(g, {
    cx,
    yTop: 93,
    yBottom: 75,
    uSteps: 22,
    vSteps: 18,
    topHalfW: 9.5,
    hemHalfW: 11.0,
    zTop: cz - 7,
    zFlare: -2.6,
    folds: 3,
    foldAmpTop: 0.3,
    foldAmpHem: 0.9,
    colorFn: (x, y, z) => {
      const edge = Math.abs(x - cx) >= 9 || y <= 77;
      return edge ? creamKnit(x, y, z) : navyStripe(x, y, z);
    },
  });

  // Front sailor V-lapels + knotted triangular neckerchief & fluttering lappet tails (drape)
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 7, 93, cz + 4],
        [cx + sx * 5, 86, cz + 8],
        [cx, 80, cz + 9],
      ],
      navyDeep,
      1.6,
      MAT_MATTE
    );
  }
  g.ellipsoid(cx, 80, cz + 10, 2.5, 2.2, 1.8, navyStripe, MAT_MATTE);
  stampDrapePanel(g, {
    cx,
    yTop: 80,
    yBottom: 61,
    uSteps: 14,
    vSteps: 20,
    topHalfW: 2.5,
    hemHalfW: 6.5,
    zTop: cz + 10,
    zFlare: 2.2,
    folds: 2,
    foldAmpTop: 0.4,
    foldAmpHem: 1.3,
    colorFn: (x, y, z) => (y <= 63 ? creamKnit(x, y, z) : navyStripe(x, y, z)),
  });

  // Miniature cast-brass harbor anchor clasp at neckerchief knot
  g.box(cx, 78, cz + 12, cx, 82, cz + 12, brass, MAT_METAL);
  g.box(cx - 2, 79, cz + 12, cx + 2, 79, cz + 12, brass, MAT_METAL);

  // Relaxed lower jersey hem skirt + braided tarred-cord waist loop
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 52,
    yBottom: 38,
    angSteps: 44,
    vSteps: 16,
    rxTop: 13.0,
    rzTop: 8.2,
    rxHem: 14.8,
    rzHem: 9.6,
    folds: 8,
    pleatAmp: 0.9,
    colorFn: (x, y, z) => stripeColor(x, y, z),
  });
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    g.set(
      Math.round(cx + Math.cos(rad) * 12.6),
      62,
      Math.round(cz + Math.sin(rad) * 8.2),
      tarRope(cx, 62, cz),
      MAT_MATTE
    );
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 4. 城卫呢料短氅 (c11_wda_hum_watch_wool_capelet)
 * Morningstar navy broadcloth patrol shoulder capelet on oak watchman valet stand (Y >= 58),
 * ochre patrol piping, stiff upturned storm collar, left-shoulder cast-iron & brass watch
 * badge clasp, and cross-chest patrol whistle chain.
 */
function buildHumWatchWoolCapelet(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x2a3b56, 0xc29342);
  const g = grid(64, 108, 40, 0.0068);
  const cx = 32;
  const cz = 20;

  const navyWool = paint('silk', priHex);
  const navyLining = paint('plaster', shadeColorHex(priHex, 0.72));
  const ochreTrim = paint('silk', secHex);
  const forgedIron = paint('metal', 0x4b535e);
  const brass = paint('metal', 0xdba948);
  const darkLeather = paint('timber', 0x3b261a);

  stampTripodStand(g, cx, cz, { topY: 104, legSpread: 14, woodHex: 0x463020, metalHex: 0x4b535e });

  // Padded wooden valet shoulder bar & chest form (y = 70..92)
  stampTailoredTorso(g, cx, cz, {
    yHip: 68,
    yWaist: 75,
    yChest: 84,
    yShoulder: 92,
    rxHip: 10.8,
    rzHip: 6.8,
    rxWaist: 11.4,
    rzWaist: 7.2,
    rxChest: 13.6,
    rzChest: 8.2,
    rxShoulder: 16.5,
    rzShoulder: 8.4,
    colorFn: darkLeather,
  });

  // Padded wool shoulder yoke cap
  for (let dx = -17; dx <= 17; dx += 1) {
    const drop = Math.round((dx * dx) / 88);
    g.ellipsoid(cx + dx, 92 - drop, cz, 2.5, 2.4, 8.6, navyWool, MAT_MATTE);
  }

  // Sweeping asymmetrical 300-degree pleated patrol wool capelet (y=46..92) with ochre border (drape)
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 91,
    yBottom: 46,
    angSteps: 56,
    vSteps: 44,
    rxTop: 15.8,
    rzTop: 8.4,
    rxHem: 25.0,
    rzHem: 15.2,
    folds: 11,
    pleatAmp: 1.8,
    angStartDeg: 108,
    angEndDeg: 432,
    hemScallop: 2,
    colorFn: (x, y, z, ang) => {
      const deg = ((ang * 180) / Math.PI + 360) % 360;
      const nearFrontEdge = Math.abs(deg - 108) <= 7 || Math.abs(deg - 72) <= 7;
      if (y <= 49 || nearFrontEdge) return ochreTrim(x, y, z);
      if (y === 51) return navyLining(x, y, z);
      return navyWool(x, y, z);
    },
  });

  // Inner overlapping right-chest weather flap (drape)
  stampDrapePanel(g, {
    cx: cx - 4,
    yTop: 90,
    yBottom: 56,
    uSteps: 18,
    vSteps: 30,
    topHalfW: 8.5,
    hemHalfW: 11.5,
    zTop: cz + 8,
    zFlare: 3.4,
    folds: 3,
    foldAmpTop: 0.4,
    foldAmpHem: 1.2,
    colorFn: (x, y, z) => (y <= 58 || x >= cx + 5 ? ochreTrim(x, y, z) : navyWool(x, y, z)),
  });

  // High stiff upturned watchman storm collar with ochre piping
  for (let deg = 28; deg <= 332; deg += 5) {
    if (deg > 66 && deg < 114) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 8; h += 1) {
      const r = 6.6 + h * 0.24;
      const px = Math.round(cx + Math.cos(rad) * r);
      const pz = Math.round(cz + Math.sin(rad) * (5.4 + h * 0.16));
      const isPiping = h >= 7 || deg <= 34 || deg >= 326;
      g.box(px, 92 + h, pz, px + 1, 92 + h, pz + 1, isPiping ? ochreTrim : navyWool, MAT_MATTE);
    }
  }

  // Left-shoulder cast-iron & brass morningstar watch shield clasp + chest patrol chain
  g.ellipsoid(cx + 9, 88, cz + 9, 3.4, 3.8, 1.8, forgedIron, MAT_METAL);
  g.ellipsoid(cx + 9, 88, cz + 10, 2.0, 2.2, 1.2, brass, MAT_METAL);
  strand(
    g,
    [
      [cx - 7, 89, cz + 9],
      [cx, 83, cz + 11],
      [cx + 9, 88, cz + 10],
    ],
    brass,
    0.8,
    MAT_METAL
  );

  return finalizeGarment(id, g, ctx);
}

/**
 * 5. 学者翻领挎袍 (c11_wda_helf_scholar_lapel_robe)
 * Walnut-twill academy scholar coat-robe with wide parchment turnback lapels, walking
 * side-slit long panels, diagonal saddle-leather satchel strap, hip scroll cylinder,
 * brass inkhorn, and white goose-feather quill in breast pocket.
 */
function buildHelfScholarLapelRobe(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x523c30, 0xcfc3a8);
  const g = grid(64, 130, 42, 0.0075);
  const cx = 32;
  const cz = 21;

  const walnutTwill = paint('silk', priHex);
  const twillDark = paint('silk', shadeColorHex(priHex, 0.76));
  const parchment = paint('plaster', secHex);
  const leather = paint('timber', 0x6e4124);
  const brass = paint('metal', 0xd8a847);
  const quillWhite = paint('feather', 0xf3f0e6);

  stampTripodStand(g, cx, cz, { topY: 126, legSpread: 14, woodHex: 0x42291b, metalHex: 0xd8a847 });

  stampTailoredTorso(g, cx, cz, {
    yHip: 68,
    yWaist: 80,
    yChest: 96,
    yShoulder: 110,
    rxHip: 13.0,
    rzHip: 8.4,
    rxWaist: 11.2,
    rzWaist: 7.4,
    rxChest: 13.8,
    rzChest: 8.8,
    rxShoulder: 15.6,
    rzShoulder: 8.2,
    colorFn: (x, y, z, dx, dz) => {
      // Cream parchment inner shirt bib visible at high chest
      if (dz >= 6 && y >= 95 && Math.abs(dx) <= 4) return parchment(x, y, z);
      return walnutTwill(x, y, z);
    },
  });

  // Long tapered scholar sleeves with wide turned-back parchment cuffs
  stampSleeves(g, cx, cz, {
    yShoulder: 108,
    shoulderX: 15,
    len: 30,
    outSpread: 6,
    fwdTilt: 2,
    rTop: 4.4,
    rCuff: 4.2,
    cuffRows: 6,
    sleeveColorFn: walnutTwill,
    cuffColorFn: parchment,
  });

  // Wide turnback parchment academy lapels running from collar down to waist
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 6, 110, cz + 6],
        [cx + sx * 9, 98, cz + 9],
        [cx + sx * 5, 86, cz + 9],
        [cx + sx * 2, 79, cz + 8],
      ],
      parchment,
      2.1,
      MAT_MATTE
    );
  }
  // High turned scholar back collar
  for (let deg = 140; deg <= 400; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 6.8);
    const pz = Math.round(cz + Math.sin(rad) * 5.4);
    g.box(px, 110, pz, px + 1, 115, pz + 1, parchment, MAT_MATTE);
  }

  // Long split-side walking robe skirts (front open-coat lapels + sweeping pleated back panel)
  for (const sx of [-1, 1]) {
    stampDrapePanel(g, {
      cx: cx + sx * 7,
      yTop: 70,
      yBottom: 19,
      uSteps: 16,
      vSteps: 48,
      topHalfW: 5.5,
      hemHalfW: 8.8,
      zTop: cz + 7,
      zFlare: 4.0,
      folds: 3,
      foldAmpTop: 0.5,
      foldAmpHem: 1.6,
      colorFn: (x, y, z) => {
        const innerEdge = sx < 0 ? x >= cx - 2 : x <= cx + 2;
        if (innerEdge || y <= 21) return parchment(x, y, z);
        return walnutTwill(x, y, z);
      },
    });
  }
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 70,
    yBottom: 18,
    angSteps: 36,
    vSteps: 48,
    rxTop: 12.6,
    rzTop: 8.2,
    rxHem: 20.5,
    rzHem: 13.8,
    folds: 7,
    pleatAmp: 1.7,
    angStartDeg: 188,
    angEndDeg: 352,
    colorFn: (x, y, z) => (y <= 20 ? parchment(x, y, z) : twillDark(x, y, z)),
  });

  // Diagonal saddle-leather messenger strap across chest & back to left-hip satchel & scroll tube
  for (let t = 0; t <= 36; t += 1) {
    const k = t / 36;
    const sx = Math.round(cx + 12 - 25 * k);
    const sy = Math.round(110 - 42 * k);
    g.ellipsoid(sx, sy, cz + 9, 1.3, 1.3, 1.2, leather, MAT_MATTE);
    g.ellipsoid(sx, sy, cz - 8, 1.3, 1.3, 1.2, leather, MAT_MATTE);
  }
  // Leather field-notes satchel + brass-capped map scroll cylinder at left hip
  g.box(cx - 17, 58, cz - 4, cx - 12, 70, cz + 7, leather, MAT_MATTE);
  g.box(cx - 18, 63, cz + 1, cx - 17, 66, cz + 3, brass, MAT_METAL);
  strand(g, [[cx - 15, 72, cz - 5], [cx - 15, 72, cz + 8]], parchment, 2.0, MAT_MATTE);
  g.ellipsoid(cx - 15, 72, cz - 6, 2.2, 2.2, 1.2, brass, MAT_METAL);
  g.ellipsoid(cx - 15, 72, cz + 9, 2.2, 2.2, 1.2, brass, MAT_METAL);

  // Brass inkwell at right belt + white goose-quill tucked in left breast pocket
  g.box(cx - 13, 76, cz - 8, cx + 13, 79, cz + 8, leather, MAT_MATTE);
  g.box(cx - 2, 75, cz + 8, cx + 2, 80, cz + 9, brass, MAT_METAL);
  g.ellipsoid(cx + 12, 73, cz + 7, 2.2, 2.6, 2.2, brass, MAT_METAL);
  strand(g, [[cx - 7, 94, cz + 10], [cx - 10, 104, cz + 12]], quillWhite, 1.1, MAT_MATTE);

  return finalizeGarment(id, g, ctx);
}

/**
 * 6. 旅店花格长裙 (c11_wda_hum_innkeeper_plaid_skirt)
 * Berry-red & barley-gold woven tartan 8-gore full pleated tavern skirt on waist mannequin,
 * laced dark-leather corset waistband, crisp cream half-apron, and brass cellar keyring.
 */
function buildHumInnkeeperPlaidSkirt(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x963232, 0xd4a44c);
  const g = grid(66, 108, 46, 0.0072);
  const cx = 33;
  const cz = 23;

  const berryRed = paint('silk', priHex);
  const berryDeep = paint('silk', shadeColorHex(priHex, 0.66));
  const barleyGold = paint('silk', secHex);
  const creamApron = paint('plaster', 0xefe9dc);
  const corsetLeather = paint('timber', 0x3f271b);
  const brass = paint('metal', 0xdeb04d);

  // Woven tartan block pattern combining primary berry, deep shadow check, and secondary barley-gold bands
  const tartanFn = (x, y, z) => {
    const xm = ((Math.floor(x / 3) % 6) + 6) % 6;
    const ym = ((Math.floor(y / 3) % 6) + 6) % 6;
    if (xm === 0 || ym === 0) return barleyGold(x, y, z);
    if (xm === 3 && ym === 3) return berryDeep(x, y, z);
    return berryRed(x, y, z);
  };

  stampTripodStand(g, cx, cz, { topY: 104, legSpread: 14, woodHex: 0x563622, metalHex: 0xdeb04d });

  // Dressmaker hip & laced tavern corset-belt waist form (y = 74..94)
  stampTailoredTorso(g, cx, cz, {
    yHip: 74,
    yWaist: 83,
    yChest: 91,
    yShoulder: 95,
    rxHip: 13.5,
    rzHip: 9.2,
    rxWaist: 10.6,
    rzWaist: 7.4,
    rxChest: 11.8,
    rzChest: 8.0,
    rxShoulder: 11.2,
    rzShoulder: 7.6,
    colorFn: (x, y, z) => (y >= 78 && y <= 90 ? corsetLeather(x, y, z) : creamApron(x, y, z)),
  });

  // Criss-cross golden lacing on front corset-waistband
  for (const ly of [80, 84, 88]) {
    strand(g, [[cx - 3, ly, cz + 8], [cx + 3, ly + 2, cz + 8]], barleyGold, 0, MAT_MATTE);
    strand(g, [[cx + 3, ly, cz + 8], [cx - 3, ly + 2, cz + 8]], barleyGold, 0, MAT_MATTE);
  }

  // Full 360-degree 12-pleat billowing tartan long tavern skirt (y = 16..78) via drape()
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 78,
    yBottom: 16,
    angSteps: 64,
    vSteps: 56,
    rxTop: 12.2,
    rzTop: 8.4,
    rxHem: 24.5,
    rzHem: 16.8,
    folds: 8,
    pleatAmp: 1.5,
    colorFn: (x, y, z) => (y <= 18 ? barleyGold(x, y, z) : tartanFn(x, y, z)),
  });

  // Crisp pleated cream tavern front half-apron with barley-gold embroidered border (drape)
  stampDrapePanel(g, {
    cx,
    yTop: 78,
    yBottom: 34,
    uSteps: 28,
    vSteps: 40,
    topHalfW: 9.5,
    hemHalfW: 15.5,
    zTop: cz + 8,
    zFlare: 6.2,
    curveZ: 1.4,
    folds: 5,
    foldAmpTop: 0.4,
    foldAmpHem: 1.4,
    colorFn: (x, y, z) => (y <= 36 || Math.abs(x - cx) >= 14 ? barleyGold(x, y, z) : creamApron(x, y, z)),
  });

  // Forged brass tavern-keeper cellar keyring & 3 dangling ward keys at right hip
  g.ellipsoid(cx + 13, 75, cz + 5, 2.4, 2.4, 1.4, brass, MAT_METAL);
  for (let k = -1; k <= 1; k += 1) {
    strand(
      g,
      [
        [cx + 13 + k, 73, cz + 6],
        [cx + 14 + k * 2, 65 + Math.abs(k), cz + 7],
      ],
      brass,
      0.7,
      MAT_METAL
    );
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 7. 车夫防雨油氅 (c11_wda_hum_coachman_oilskin_cape)
 * Weatherproof olive waxed-oilskin coachman greatcape with triple overlapping rain-shedding
 * shoulder capelets bound in tan oiled leather, storm collar, and black-iron double clasp.
 */
function buildHumCoachmanOilskinCape(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x4b543b, 0x8f7449);
  const g = grid(52, 96, 34, 0.0096);
  const cx = 26;
  const cz = 17;

  const oilRaw = paint('silk', priHex);
  const oilskin = (x, y, z) => oilRaw(x >> 2, y >> 2, z >> 2);
  const darkRaw = paint('silk', shadeColorHex(priHex, 0.74));
  const oilskinDark = (x, y, z) => darkRaw(x >> 2, y >> 2, z >> 2);
  const liningRaw = paint('plaster', shadeColorHex(priHex, 0.62));
  const oilskinLining = (x, y, z) => liningRaw(x >> 2, y >> 2, z >> 2);
  const tanRaw = paint('silk', secHex);
  const tanBinding = (x, y, z) => tanRaw(x >> 2, y >> 2, z >> 2);
  const blackIron = paint('metal', 0x3b424b);

  stampTripodStand(g, cx, cz, { topY: 92, legSpread: 11, woodHex: 0x3f2d1e, metalHex: 0x3b424b, fourFoot: true });

  // Padded coachhouse shoulder cross-form with wearable open throat & chest lining cavity
  stampTailoredTorso(g, cx, cz, {
    yHip: 60,
    yWaist: 68,
    yChest: 75,
    yShoulder: 81,
    rxHip: 9.0,
    rzHip: 5.8,
    rxWaist: 9.6,
    rzWaist: 6.2,
    rxChest: 11.2,
    rzChest: 6.8,
    rxShoulder: 13.0,
    rzShoulder: 6.8,
    wall: 2.0,
    colorFn: oilskinDark,
  });
  g.clearBox(cx - 2, 74, cz + 4, cx + 2, 82, cz + 9);

  // Waist anchor bridge locking lower skirt & tiered capelets to central stand post
  g.ellipsoid(cx, 58, cz, 12.6, 1.3, 7.6, oilskinLining, MAT_MATTE);

  // Main ankle-length rain-channel pleated oilskin greatcape lower body (open front reveals lining cavity)
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 58,
    yBottom: 15,
    angSteps: 34,
    vSteps: 28,
    rxTop: 12.2,
    rzTop: 7.4,
    rxHem: 17.8,
    rzHem: 11.0,
    folds: 6,
    pleatAmp: 0.65,
    angStartDeg: 108,
    angEndDeg: 432,
    colorFn: (x, y, z, ang) => {
      const deg = ((ang * 180) / Math.PI + 360) % 360;
      const frontEdge = Math.abs(deg - 108) <= 6 || Math.abs(deg - 72) <= 6;
      if (y <= 17 || frontEdge) return tanBinding(x, y, z);
      if (y === 18) return oilskinLining(x, y, z);
      return oilskin(x, y, z);
    },
  });

  // Three cascading coachman overlapping rain-shedding shoulder capelets
  const tiers = [
    { yTop: 67, yBot: 57, rxT: 11.8, rzT: 6.8, rxH: 15.8, rzH: 9.6, folds: 6 },
    { yTop: 75, yBot: 66, rxT: 11.4, rzT: 6.6, rxH: 14.6, rzH: 8.8, folds: 6 },
    { yTop: 81, yBot: 73, rxT: 11.0, rzT: 6.4, rxH: 13.4, rzH: 8.2, folds: 6 },
  ];
  for (const tier of tiers) {
    stampCircularPleatedSkirt(g, {
      cx,
      cz,
      yTop: tier.yTop,
      yBottom: tier.yBot,
      angSteps: 30,
      vSteps: 9,
      rxTop: tier.rxT,
      rzTop: tier.rzT,
      rxHem: tier.rxH,
      rzHem: tier.rzH,
      folds: tier.folds,
      pleatAmp: 0.45,
      angStartDeg: 110,
      angEndDeg: 430,
      colorFn: (x, y, z) => (y <= tier.yBot + 1 ? tanBinding(x, y, z) : oilskin(x, y, z)),
    });
  }

  // High storm-buckled open throat collar + forged black-iron double clasp
  for (let deg = 24; deg <= 336; deg += 7) {
    if (deg > 70 && deg < 110) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 5; h += 1) {
      const px = Math.round(cx + Math.cos(rad) * (5.4 + h * 0.15));
      const pz = Math.round(cz + Math.sin(rad) * (4.3 + h * 0.12));
      g.box(px, 81 + h, pz, px + 1, 81 + h, pz + 1, h >= 4 ? tanBinding : oilskinDark, MAT_MATTE);
    }
  }
  for (const cy of [77, 82]) {
    g.box(cx - 4, cy, cz + 7, cx + 4, cy + 1, cz + 8, tanBinding, MAT_MATTE);
    g.box(cx - 2, cy, cz + 8, cx + 2, cy + 1, cz + 9, blackIron, MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 8. 草药多袋背心 (c11_wda_helf_herbalist_pouch_vest)
 * Moss-green quilted apothecary waistcoat with chamomile-linen lapels and piped armholes,
 * 6 horn-toggled herb pockets, diagonal leather bandolier with 3 glowing emerald glass
 * reagent vials, and dried botanical bundles at the hip.
 */
function buildHelfHerbalistPouchVest(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x4f6b4a, 0xc2ab7e);
  const g = grid(60, 112, 38, 0.0068);
  const cx = 30;
  const cz = 19;

  const mossVest = paint('silk', priHex);
  const mossQuilt = paint('plaster', shadeColorHex(priHex, 0.8));
  const chamomile = paint('plaster', secHex);
  const leather = paint('timber', 0x623b22);
  const horn = paint('glaze', 0x3b2a1c);
  const brass = paint('metal', 0xcfa246);
  const lavenderHerb = paint('thatch', 0x8a72a8);

  stampTripodStand(g, cx, cz, { topY: 108, legSpread: 13, woodHex: 0x5a422b, metalHex: 0xcfa246 });

  // Cream linen apothecary undershirt collar & shoulders + moss waistcoat body
  stampTailoredTorso(g, cx, cz, {
    yHip: 52,
    yWaist: 66,
    yChest: 82,
    yShoulder: 95,
    rxHip: 13.0,
    rzHip: 8.4,
    rxWaist: 11.2,
    rzWaist: 7.5,
    rxChest: 13.8,
    rzChest: 8.7,
    rxShoulder: 14.6,
    rzShoulder: 8.0,
    colorFn: (x, y, z, dx, dz) => {
      // Chamomile undershirt showing at V-throat and piped armhole edges
      if (dz >= 6 && y >= 82 && Math.abs(dx) <= 4) return chamomile(x, y, z);
      if (Math.abs(dx) >= 13 && y >= 76) return chamomile(x, y, z);
      return (x + y + z) % 5 === 0 ? mossQuilt(x, y, z) : mossVest(x, y, z);
    },
  });

  // Notched chamomile-linen waistcoat lapels
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 5, 95, cz + 6],
        [cx + sx * 7, 86, cz + 9],
        [cx + sx * 2, 77, cz + 9],
      ],
      chamomile,
      1.6,
      MAT_MATTE
    );
  }

  // Tailored twin front swallowtail vest points + pleated back skirt vent (drape)
  for (const sx of [-1, 1]) {
    stampDrapePanel(g, {
      cx: cx + sx * 6,
      yTop: 55,
      yBottom: 40,
      uSteps: 12,
      vSteps: 18,
      topHalfW: 5.5,
      hemHalfW: 3.0,
      zTop: cz + 8,
      zFlare: 1.8,
      folds: 2,
      foldAmpTop: 0.3,
      foldAmpHem: 0.7,
      colorFn: (x, y, z) => (y <= 42 ? chamomile(x, y, z) : mossVest(x, y, z)),
    });
  }
  stampDrapePanel(g, {
    cx,
    yTop: 55,
    yBottom: 41,
    uSteps: 22,
    vSteps: 18,
    topHalfW: 11.5,
    hemHalfW: 13.5,
    zTop: cz - 8,
    zFlare: -2.2,
    folds: 4,
    foldAmpTop: 0.4,
    foldAmpHem: 1.0,
    colorFn: (x, y, z) => (y <= 43 ? chamomile(x, y, z) : mossVest(x, y, z)),
  });

  // 6 bellows herb pockets around front & hips with chamomile flaps and horn toggles
  const pockets = [
    [cx - 8, 56, cz + 9],
    [cx + 8, 56, cz + 9],
    [cx - 8, 67, cz + 9],
    [cx + 8, 67, cz + 9],
    [cx - 13, 57, cz + 2],
    [cx + 13, 57, cz + 2],
  ];
  for (const [px, py, pz] of pockets) {
    g.box(px - 3, py, pz - 1, px + 3, py + 6, pz + 1, mossQuilt, MAT_MATTE);
    g.box(px - 3, py + 5, pz, px + 3, py + 7, pz + 2, chamomile, MAT_MATTE);
    g.set(px, py + 4, pz + 2, horn(px, py, pz), MAT_MATTE);
  }

  // Diagonal leather reagent bandolier with 3 glowing emerald & amber glass potion vials
  for (let t = 0; t <= 28; t += 1) {
    const k = t / 28;
    const bx = Math.round(cx - 11 + 22 * k);
    const by = Math.round(95 - 30 * k);
    g.ellipsoid(bx, by, cz + 9, 1.2, 1.2, 1.2, leather, MAT_MATTE);
  }
  const vials = [
    [cx - 5, 86, 0x58e69a],
    [cx, 80, 0xf2b949],
    [cx + 5, 74, 0x45d9b8],
  ];
  for (const [vx, vy, glowHex] of vials) {
    g.ellipsoid(vx, vy, cz + 11, 1.4, 2.2, 1.4, glowHex, MAT_GLASS);
    g.box(vx, vy + 2, cz + 11, vx, vy + 3, cz + 11, brass, MAT_METAL);
  }

  // Hanging dried lavender & sage sprig bundle at right hip
  strand(g, [[cx + 12, 54, cz - 3], [cx + 14, 42, cz - 4]], lavenderHerb, 1.5, MAT_MATTE);

  return finalizeGarment(id, g, ctx);
}

/**
 * 9. 报童宽檐呢帽 (c11_wda_hum_newsboy_soft_cap)
 * Plump 8-panel herringbone tweed newsboy cap with top walnut button, curved stitched
 * leather front peak visor, side brass snaps, and trailing check ribbons atop a tall
 * turned-walnut milliner pedestal stand (Y >= 58).
 */
function buildHumNewsboySoftCap(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x6e7378, 0x4f3928);
  const g = grid(54, 92, 56, 0.0054);
  const cx = 27;
  const cz = 26;

  const tweed = paint('fur', priHex);
  const tweedSeam = paint('silk', shadeColorHex(priHex, 0.74));
  const visorLeather = paint('silk', secHex);
  const walnut = paint('timber', 0x4a2e1d);
  const brass = paint('metal', 0xd6a646);
  const velvetPad = paint('silk', 0x7c2d2c);

  // Tall turned-walnut milliner's hat stand (y = 0..58) with domed wooden head-block
  stampTripodStand(g, cx, cz, { topY: 56, legSpread: 13, woodHex: 0x4a2e1d, metalHex: 0xd6a646, fourFoot: true });
  lathe(
    g,
    cx,
    cz,
    [
      [48, 3.5],
      [53, 8.2],
      [58, 10.6],
      [62, 9.5],
    ],
    velvetPad,
    MAT_MATTE
  );

  // Fitted herringbone sweatband ring (y = 58..62)
  for (let y = 58; y <= 62; y += 1) {
    for (let deg = 0; deg < 360; deg += 3) {
      const rad = (deg * Math.PI) / 180;
      const bx = Math.round(cx + Math.cos(rad) * 12.2);
      const bz = Math.round(cz + Math.sin(rad) * 13.0);
      g.ellipsoid(bx, y, bz, 1.3, 1.0, 1.3, y === 59 ? visorLeather : tweedSeam, MAT_MATTE);
    }
  }

  // Plump 8-panel overhanging newsboy crown tilted slightly forward (y = 61..79)
  for (let y = 61; y <= 79; y += 1) {
    const t = (y - 61) / 18;
    const swell = Math.sin(t * Math.PI);
    const rx = 16.5 * Math.pow(1 - Math.pow(t * 0.92, 2.1), 0.45) + swell * 1.6;
    const rz = 17.5 * Math.pow(1 - Math.pow(t * 0.92, 2.1), 0.45) + swell * 1.8;
    const zShift = Math.round(t * 2.2);
    const ixMax = Math.ceil(rx + 1);
    const izMax = Math.ceil(rz + 1);
    for (let dz = -izMax; dz <= izMax; dz += 1) {
      for (let dx = -ixMax; dx <= ixMax; dx += 1) {
        const d = Math.hypot(dx / Math.max(1, rx), dz / Math.max(1, rz));
        if (d <= 1.0 && (y >= 76 || d >= 0.72)) {
          const ang = ((Math.atan2(dz, dx) * 180) / Math.PI + 360) % 360;
          const onSeam = Math.min(ang % 45, 45 - (ang % 45)) < 3.2;
          const x = cx + dx;
          const z = cz + zShift + dz;
          g.set(x, y, z, onSeam ? tweedSeam(x, y, z) : tweed(x, y, z), MAT_MATTE);
        }
      }
    }
  }

  // Top center covered walnut crown button + side brass snap rivets
  g.ellipsoid(cx, 80, cz + 2, 2.2, 1.4, 2.2, visorLeather, MAT_MATTE);
  g.set(cx, 81, cz + 2, brass(cx, 81, cz + 2), MAT_METAL);
  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 13, 61, cz + 7, 1.2, 1.2, 1.2, brass, MAT_METAL);
  }

  // Curved stiff leather front peak visor (z = cz+10 .. cz+22, y = 56..61)
  for (let dz = 9; dz <= 21; dz += 1) {
    const u = (dz - 9) / 12;
    const halfW = Math.round(11.8 * Math.sqrt(Math.max(0, 1 - u * u * 0.88)));
    const vy = Math.round(60 - u * 3.2);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const arch = Math.round((1 - (dx * dx) / Math.max(1, halfW * halfW + 1)) * 1.4);
      const isEdge = Math.abs(dx) >= halfW - 1 || dz >= 20;
      g.box(
        cx + dx,
        vy + arch,
        cz + dz,
        cx + dx,
        vy + arch + 1,
        cz + dz,
        isEdge ? shadeColorHex(secHex, 0.72) : visorLeather,
        MAT_MATTE
      );
    }
  }

  // Trailing woven check hatband ribbons hanging down rear of stand via drape()
  for (const sx of [-1, 1]) {
    stampDrapePanel(g, {
      cx: cx + sx * 3,
      yTop: 59,
      yBottom: 24,
      uSteps: 8,
      vSteps: 34,
      topHalfW: 1.8,
      hemHalfW: 3.0,
      zTop: cz - 13,
      zFlare: -3.5,
      folds: 2,
      foldAmpTop: 0.3,
      foldAmpHem: 1.1,
      colorFn: (x, y, z) => ((y >> 2) % 2 === 0 ? visorLeather(x, y, z) : tweed(x, y, z)),
    });
  }

  // Small brass guild nameplate on walnut stand collar
  g.box(cx - 3, 26, cz + 3, cx + 3, 29, cz + 4, walnut, MAT_MATTE);
  g.box(cx - 2, 27, cz + 4, cx + 2, 28, cz + 4, brass, MAT_METAL);

  return finalizeGarment(id, g, ctx);
}

/**
 * 10. 商队账房马甲 (c11_wda_helf_caravan_clerk_waistcoat)
 * Tailored burgundy brocade caravan clerk waistcoat over crisp cream shirt collar and
 * cuffs, double-breasted brass buttons, satin welt pockets, draped gold pocket-watch
 * chain, and bamboo tally slips.
 */
function buildHelfCaravanClerkWaistcoat(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x6e2835, 0xe3dac6);
  const g = grid(58, 112, 36, 0.0068);
  const cx = 29;
  const cz = 18;

  const burgundy = paint('silk', priHex);
  const brocade = paint('glaze', shadeColorHex(priHex, 0.86));
  const creamShirt = paint('plaster', secHex);
  const darkBack = paint('silk', shadeColorHex(priHex, 0.65));
  const goldBrass = paint('metal', 0xe2b44c);
  const bamboo = paint('timber', 0xc9a86a);

  stampTripodStand(g, cx, cz, { topY: 108, legSpread: 13, woodHex: 0x4f261d, metalHex: 0xe2b44c });

  stampTailoredTorso(g, cx, cz, {
    yHip: 54,
    yWaist: 67,
    yChest: 83,
    yShoulder: 96,
    rxHip: 12.6,
    rzHip: 8.0,
    rxWaist: 10.8,
    rzWaist: 7.2,
    rxChest: 13.4,
    rzChest: 8.5,
    rxShoulder: 14.8,
    rzShoulder: 7.8,
    colorFn: (x, y, z, dx, dz) => {
      // Cream silk undershirt bib, collar & armhole shoulders
      if (dz >= 5 && y >= 83 && Math.abs(dx) <= 4) return creamShirt(x, y, z);
      if (y >= 94 || Math.abs(dx) >= 13) return creamShirt(x, y, z);
      if (dz < 0) return darkBack(x, y, z);
      return (x + y) % 4 === 0 ? brocade(x, y, z) : burgundy(x, y, z);
    },
  });

  // Crisp pleated cream shirt collar, cravat tie & short tailored shirt sleeves
  stampSleeves(g, cx, cz, {
    yShoulder: 93,
    shoulderX: 14,
    len: 19,
    outSpread: 5,
    fwdTilt: 1,
    rTop: 4.1,
    rCuff: 3.6,
    cuffRows: 4,
    sleeveColorFn: creamShirt,
    cuffColorFn: burgundy,
  });

  for (let deg = 25; deg <= 335; deg += 6) {
    const rad = (deg * Math.PI) / 180;
    g.box(
      Math.round(cx + Math.cos(rad) * 6.0),
      96,
      Math.round(cz + Math.sin(rad) * 5.0),
      Math.round(cx + Math.cos(rad) * 6.0) + 1,
      99,
      Math.round(cz + Math.sin(rad) * 5.0) + 1,
      creamShirt,
      MAT_MATTE
    );
  }
  // Folded burgundy silk cravat with gold stickpin
  g.box(cx - 2, 86, cz + 8, cx + 2, 95, cz + 9, burgundy, MAT_MATTE);
  g.set(cx, 91, cz + 10, goldBrass(cx, 91, cz + 10), MAT_METAL);

  // Sharp twin waistcoat front points + cream undershirt pleated tail (drape)
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 55,
    yBottom: 43,
    angSteps: 40,
    vSteps: 14,
    rxTop: 12.2,
    rzTop: 7.8,
    rxHem: 13.6,
    rzHem: 8.8,
    folds: 8,
    pleatAmp: 0.7,
    colorFn: creamShirt,
  });
  for (const sx of [-1, 1]) {
    stampDrapePanel(g, {
      cx: cx + sx * 5,
      yTop: 57,
      yBottom: 41,
      uSteps: 12,
      vSteps: 18,
      topHalfW: 5.2,
      hemHalfW: 2.2,
      zTop: cz + 8,
      zFlare: 1.6,
      folds: 2,
      foldAmpTop: 0.2,
      foldAmpHem: 0.5,
      colorFn: (x, y, z) => (y <= 43 ? creamShirt(x, y, z) : burgundy(x, y, z)),
    });
  }

  // Double-breasted 6 brass buttons + welt watch pockets + catenary gold watch chain
  for (const by of [62, 69, 76]) {
    for (const sx of [-1, 1]) {
      g.set(cx + sx * 3, by, cz + 9, goldBrass(cx, by, cz + 9), MAT_METAL);
    }
  }
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 7 - 3, 59, cz + 8, cx + sx * 7 + 3, 60, cz + 9, creamShirt, MAT_MATTE);
  }
  // Draped gold pocket-watch Albert chain + fob medal
  strand(
    g,
    [
      [cx, 68, cz + 9],
      [cx - 4, 62, cz + 10],
      [cx - 7, 60, cz + 9],
    ],
    goldBrass,
    0.7,
    MAT_METAL
  );
  strand(
    g,
    [
      [cx, 68, cz + 9],
      [cx + 4, 63, cz + 10],
      [cx + 7, 60, cz + 9],
    ],
    goldBrass,
    0.7,
    MAT_METAL
  );
  g.ellipsoid(cx, 64, cz + 10, 1.3, 1.5, 0.9, goldBrass, MAT_METAL);

  // Bamboo caravan tally slips protruding from right pocket
  g.box(cx + 6, 61, cz + 9, cx + 8, 66, cz + 9, bamboo, MAT_MATTE);

  return finalizeGarment(id, g, ctx);
}

/**
 * 11. 冬日羊毛围巾 (c11_wda_hum_winter_thick_scarf)
 * Chunky hand-knit rust-red & oatmeal-cream Nordic snowflake-jacquard wool scarf coiled
 * twice around a turned pinewood neck-and-shoulder stand with two long asymmetrical
 * ribbed & fringed tails (Y >= 58).
 */
function buildHumWinterThickScarf(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x9c452f, 0xdfd6c3);
  const g = grid(54, 100, 42, 0.0056);
  const cx = 27;
  const cz = 21;

  const rustWool = paint('fur', priHex);
  const rustRib = paint('silk', shadeColorHex(priHex, 0.78));
  const oatCream = paint('plaster', secHex);
  const pine = paint('timber', 0x6b472b);

  // Turned winter-haberdashery pinewood stand + sculpted neck/shoulder bust block (y=0..88)
  stampTripodStand(g, cx, cz, { topY: 94, legSpread: 13, woodHex: 0x6b472b, metalHex: 0xc99b42 });
  for (let dx = -13; dx <= 13; dx += 1) {
    const drop = Math.round((dx * dx) / 48);
    g.ellipsoid(cx + dx, 73 - drop, cz, 2.4, 2.6, 5.8, pine, MAT_MATTE);
  }
  lathe(g, cx, cz, [[72, 6.2], [79, 5.4], [86, 5.0]], pine, MAT_MATTE);

  // Jacquard pattern helper (rust-red knit with oatmeal Nordic chevron/snowflake bands)
  const knitPattern = (x, y, z) => {
    const ym = ((y % 12) + 12) % 12;
    if (ym === 2 || ym === 8) return oatCream(x, y, z);
    if (ym >= 4 && ym <= 6 && (x + y) % 2 === 0) return oatCream(x, y, z);
    return x % 2 === 0 ? rustWool(x, y, z) : rustRib(x, y, z);
  };

  // Double chunky hand-knit muffler coils wrapped snugly around collar (y = 70..86)
  for (let coil = 0; coil < 2; coil += 1) {
    const cy = 73 + coil * 6;
    const rx = 11.4 - coil * 0.8;
    const rz = 9.4 - coil * 0.6;
    for (let deg = 0; deg < 360; deg += 3) {
      const rad = (deg * Math.PI) / 180;
      const tilt = Math.sin(rad + coil) * 1.4;
      const px = Math.round(cx + Math.cos(rad) * rx);
      const py = Math.round(cy + tilt);
      const pz = Math.round(cz + Math.sin(rad) * rz);
      g.ellipsoid(px, py, pz, 2.4, 2.5, 2.4, (x, y, z) => knitPattern(x, y, z), MAT_MATTE);
    }
  }

  // Overhand front muffler crossover knot (y = 67..74, z = cz+9)
  g.ellipsoid(cx - 1, 70, cz + 9, 4.6, 3.8, 3.2, (x, y, z) => knitPattern(x, y, z), MAT_MATTE);

  // Long left front scarf tail (y = 22..70) & shorter right front tail (y = 32..70) via drape()
  stampDrapePanel(g, {
    cx: cx - 5,
    yTop: 70,
    yBottom: 23,
    uSteps: 14,
    vSteps: 46,
    topHalfW: 3.8,
    hemHalfW: 5.4,
    zTop: cz + 9,
    zFlare: 3.6,
    folds: 3,
    foldAmpTop: 0.4,
    foldAmpHem: 1.3,
    colorFn: knitPattern,
    liningFn: rustRib,
    liningOffsetZ: -1,
  });

  stampDrapePanel(g, {
    cx: cx + 5,
    yTop: 70,
    yBottom: 33,
    uSteps: 14,
    vSteps: 36,
    topHalfW: 3.6,
    hemHalfW: 5.0,
    zTop: cz + 8,
    zFlare: 2.4,
    folds: 3,
    foldAmpTop: 0.3,
    foldAmpHem: 1.1,
    colorFn: knitPattern,
    liningFn: rustRib,
    liningOffsetZ: -1,
  });

  // Individually twisted oatmeal-cream wool fringe tassels along both scarf hems
  for (let fx = cx - 10; fx <= cx; fx += 2) {
    strand(g, [[fx, 24, cz + 12], [fx, 18, cz + 13]], oatCream, 0.6, MAT_MATTE);
  }
  for (let fx = cx + 1; fx <= cx + 10; fx += 2) {
    strand(g, [[fx, 34, cz + 10], [fx, 28, cz + 11]], oatCream, 0.6, MAT_MATTE);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 12. 白桦叶纹猎衫 (c11_wda_elf_birchleaf_tunic)
 * Woodland elf overlapping leaf-cut emerald-sage buckskin ranger tunic veined with
 * pale birch-shoot embroidery, 6-petal scalloped leaf skirt, petal shoulder caps,
 * braided vine belt, and veinsilver birch-leaf collar brooch.
 */
function buildElfBirchleafTunic(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x5c755e, 0xa8c29e);
  const g = grid(62, 118, 38, 0.0070);
  const cx = 31;
  const cz = 19;

  const sageLeaf = paint('silk', priHex);
  const deepForest = paint('silk', shadeColorHex(priHex, 0.74));
  const birchVein = paint('silk', secHex);
  const whiteBirch = paint('timber', 0xd6cfc0);
  const vineWood = paint('timber', 0x5b4629);
  const veinsilver = paint('metal', 0xc9d7df);

  // Carved white-birch woodland stand with veinsilver ferrules
  stampTripodStand(g, cx, cz, { topY: 114, legSpread: 13, woodHex: 0xb9b09f, metalHex: 0xc9d7df });

  stampTailoredTorso(g, cx, cz, {
    yHip: 58,
    yWaist: 70,
    yChest: 85,
    yShoulder: 98,
    rxHip: 12.4,
    rzHip: 8.0,
    rxWaist: 10.2,
    rzWaist: 6.8,
    rxChest: 13.2,
    rzChest: 8.4,
    rxShoulder: 15.0,
    rzShoulder: 7.8,
    colorFn: (x, y, z, dx, dz) => {
      // Raised diagonal birch-leaf venation embroidery on chest & back
      const vein = Math.abs(Math.abs(dx) - ((y - 68) % 9)) <= 0 && y >= 70;
      if (vein && Math.abs(dz) >= 5) return birchVein(x, y, z);
      return (y + Math.abs(dx)) % 11 === 0 ? deepForest(x, y, z) : sageLeaf(x, y, z);
    },
  });

  // Fitted woodland archer sleeves + layered leaf-petal pauldrons
  stampSleeves(g, cx, cz, {
    yShoulder: 96,
    shoulderX: 14,
    len: 27,
    outSpread: 5,
    fwdTilt: 1,
    rTop: 4.0,
    rCuff: 3.2,
    cuffRows: 5,
    sleeveColorFn: deepForest,
    cuffColorFn: birchVein,
  });
  for (const sx of [-1, 1]) {
    stampDrapePanel(g, {
      cx: cx + sx * 15,
      yTop: 98,
      yBottom: 85,
      uSteps: 12,
      vSteps: 14,
      topHalfW: 3.5,
      hemHalfW: 5.5,
      zTop: cz,
      zFlare: sx * 0.5,
      folds: 2,
      foldAmpTop: 0.4,
      foldAmpHem: 1.2,
      hemWave: 2,
      colorFn: (x, y, z) => (y <= 87 ? birchVein(x, y, z) : sageLeaf(x, y, z)),
    });
  }

  // Scalloped 8-petal overlapping birch-leaf ranger skirt (y = 30..60) via drape()
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 60,
    yBottom: 30,
    angSteps: 64,
    vSteps: 36,
    rxTop: 11.8,
    rzTop: 7.8,
    rxHem: 18.2,
    rzHem: 12.2,
    folds: 8,
    pleatAmp: 1.5,
    hemScallop: 5,
    colorFn: (x, y, z, ang) => {
      const petalMid = Math.abs(Math.sin(ang * 4)) > 0.94;
      if (y <= 34 || petalMid) return birchVein(x, y, z);
      return sageLeaf(x, y, z);
    },
  });

  // High elven V-leaf collar + veinsilver twin-leaf throat brooch
  for (let deg = 30; deg <= 330; deg += 5) {
    if (deg > 68 && deg < 112) continue;
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 6.2);
    const pz = Math.round(cz + Math.sin(rad) * 5.0);
    g.box(px, 98, pz, px + 1, 102, pz + 1, birchVein, MAT_MATTE);
  }
  g.ellipsoid(cx, 94, cz + 9, 2.4, 1.8, 1.2, veinsilver, MAT_METAL);

  // Braided living-vine waist girdle with white-birch quiver toggle
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(cx + Math.cos(rad) * 11.2),
      68 + (deg % 8 === 0 ? 1 : 0),
      Math.round(cz + Math.sin(rad) * 7.6),
      1.2,
      1.2,
      1.2,
      vineWood,
      MAT_MATTE
    );
  }
  g.ellipsoid(cx - 4, 68, cz + 8, 2.0, 1.4, 1.4, whiteBirch, MAT_MATTE);

  return finalizeGarment(id, g, ctx);
}

/**
 * 13. 林间采药纱帔 (c11_wda_elf_herb_gauze_mantle)
 * Double-layered sheer mist-emerald and dew-white ramie-gauze elven botanical shawl-mantle
 * embroidered with medicinal floral sprigs, ear-clearance petal collar, and carved
 * heartwood leaf pin on curved bough valet stand.
 */
function buildElfHerbGauzeMantle(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x468265, 0xdce6db);
  const g = grid(64, 114, 40, 0.0070);
  const cx = 32;
  const cz = 20;

  const emeraldGauze = paint('silk', priHex);
  const emeraldDeep = paint('silk', shadeColorHex(priHex, 0.75));
  const dewWhite = paint('silk', secHex);
  const heartwood = paint('timber', 0x68452a);
  const silverDew = paint('metal', 0xd6e4e8);

  stampTripodStand(g, cx, cz, { topY: 110, legSpread: 13, woodHex: 0x68452a, metalHex: 0xd6e4e8 });

  // Slender elven dress-form upper bust
  stampTailoredTorso(g, cx, cz, {
    yHip: 68,
    yWaist: 77,
    yChest: 88,
    yShoulder: 97,
    rxHip: 10.6,
    rzHip: 6.8,
    rxWaist: 9.8,
    rzWaist: 6.4,
    rxChest: 12.6,
    rzChest: 7.8,
    rxShoulder: 15.6,
    rzShoulder: 7.8,
    colorFn: dewWhite,
  });

  // Outer mist-emerald botanical over-mantle shawl with embroidered blossom border (y = 48..97)
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 97,
    yBottom: 48,
    angSteps: 52,
    vSteps: 38,
    rxTop: 15.4,
    rzTop: 8.0,
    rxHem: 22.5,
    rzHem: 13.5,
    folds: 8,
    pleatAmp: 1.3,
    angStartDeg: 114,
    angEndDeg: 426,
    hemScallop: 3,
    colorFn: (x, y, z) => {
      if (y <= 51) return dewWhite(x, y, z);
      if ((x + y * 2) % 17 === 0 && y <= 60) return dewWhite(x, y, z);
      return emeraldGauze(x, y, z);
    },
  });

  // Lower emerging dew-white sheer ramie under-mantle skirt (y = 28..53) anchored cleanly into over-mantle
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 53,
    yBottom: 28,
    angSteps: 52,
    vSteps: 24,
    rxTop: 20.8,
    rzTop: 12.4,
    rxHem: 25.0,
    rzHem: 15.0,
    folds: 10,
    pleatAmp: 1.4,
    angStartDeg: 104,
    angEndDeg: 436,
    hemScallop: 3,
    colorFn: (x, y, z) => (y <= 31 ? emeraldDeep(x, y, z) : dewWhite(x, y, z)),
  });

  // Front asymmetrical draped shawl stole crossing right-to-left chest (drape)
  stampDrapePanel(g, {
    cx,
    yTop: 96,
    yBottom: 50,
    uSteps: 22,
    vSteps: 36,
    topHalfW: 11.0,
    hemHalfW: 8.5,
    zTop: cz + 8,
    zFlare: 3.4,
    curveZ: 1.2,
    folds: 4,
    foldAmpTop: 0.5,
    foldAmpHem: 1.4,
    colorFn: (x, y, z) => (y <= 53 ? dewWhite(x, y, z) : emeraldGauze(x, y, z)),
  });

  // Open pointed-ear clearance petal collar + carved heartwood leaf brooch with silver dewdrop
  for (let deg = 135; deg <= 405; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const h = 4 + Math.round(Math.sin(((deg - 135) / 270) * Math.PI) * 3);
    const px = Math.round(cx + Math.cos(rad) * 6.8);
    const pz = Math.round(cz + Math.sin(rad) * 5.2);
    g.box(px, 97, pz, px + 1, 97 + h, pz + 1, dewWhite, MAT_MATTE);
  }
  g.ellipsoid(cx - 5, 89, cz + 10, 2.8, 1.8, 1.4, heartwood, MAT_MATTE);
  g.set(cx - 5, 89, cz + 12, silverDew(cx, 89, cz), MAT_METAL);

  return finalizeGarment(id, g, ctx);
}

/**
 * 14. 银月乐师长袍 (c11_wda_elf_silvermoon_slit_robe)
 * Ceremonial moon-pearl & celadon-mist elven harpist gown with sweeping high side-slit
 * panels revealing celadon pleated under-silk, flowing bell sleeves, woven celadon sash
 * ribbons, and starlight moonstone brooch.
 */
function buildElfSilvermoonSlitRobe(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xe3e4ec, 0x7ba3a8);
  const g = grid(58, 114, 38, 0.0090);
  const cx = 29;
  const cz = 19;

  const msRaw = paint('silk', priHex);
  const moonSilk = (x, y, z) => msRaw(x >> 1, y >> 2, z >> 1);
  const psRaw = paint('glaze', shadeColorHex(priHex, 0.92));
  const pearlShimmer = (x, y, z) => psRaw(x >> 1, y >> 2, z >> 1);
  const celRaw = paint('silk', secHex);
  const celadon = (x, y, z) => celRaw(x >> 1, y >> 2, z >> 1);
  const cdRaw = paint('silk', shadeColorHex(secHex, 0.76));
  const celadonDeep = (x, y, z) => cdRaw(x >> 1, y >> 2, z >> 1);
  const silverMetal = paint('metal', 0xd8e2ec);

  stampTripodStand(g, cx, cz, { topY: 110, legSpread: 12, woodHex: 0x9b958c, metalHex: 0xd8e2ec });

  stampTailoredTorso(g, cx, cz, {
    yHip: 61,
    yWaist: 72,
    yChest: 85,
    yShoulder: 96,
    rxHip: 10.4,
    rzHip: 6.8,
    rxWaist: 8.6,
    rzWaist: 5.8,
    rxChest: 11.0,
    rzChest: 7.0,
    rxShoulder: 12.8,
    rzShoulder: 6.8,
    wall: 2.2,
    colorFn: (x, y, z, dx, dz) => {
      if (dz >= 4 && Math.abs(dx) <= 3 && y >= 80) return celadon(x, y, z);
      return ((x >> 1) + (y >> 2)) % 4 === 0 ? pearlShimmer(x, y, z) : moonSilk(x, y, z);
    },
  });
  // Open wearable V-throat & collar cavity before drapes
  g.clearBox(cx - 2, 89, cz + 4, cx + 2, 97, cz + 9);

  // Upper fitted arms with hollow cuff openings + wide bell-draped harpist sleeves
  stampSleeves(g, cx, cz, {
    yShoulder: 94,
    shoulderX: 12,
    len: 15,
    outSpread: 4,
    fwdTilt: 1,
    rTop: 3.3,
    rCuff: 3.9,
    cuffRows: 3,
    sleeveColorFn: moonSilk,
    cuffColorFn: celadon,
  });
  for (const sx of [-1, 1]) {
    g.clearBox(cx + sx * 16 - 1, 78, cz - 1, cx + sx * 16 + 1, 80, cz + 2);
  }
  for (const sx of [-1, 1]) {
    stampDrapePanel(g, {
      cx: cx + sx * 17,
      yTop: 81,
      yBottom: 48,
      uSteps: 12,
      vSteps: 26,
      topHalfW: 3.2,
      hemHalfW: 5.2,
      zTop: cz,
      zFlare: 2.0,
      folds: 3,
      foldAmpTop: 0.3,
      foldAmpHem: 1.0,
      colorFn: (x, y, z) => (y <= 50 ? celadon(x, y, z) : moonSilk(x, y, z)),
    });
  }

  // Celadon pleated inner under-skirt panels visible through both high side slits
  for (const [a0, a1] of [[-38, 38], [142, 218]]) {
    stampCircularPleatedSkirt(g, {
      cx,
      cz,
      yTop: 63,
      yBottom: 15,
      angSteps: 16,
      vSteps: 32,
      rxTop: 9.8,
      rzTop: 6.2,
      rxHem: 14.2,
      rzHem: 9.6,
      folds: 5,
      pleatAmp: 0.65,
      angStartDeg: a0,
      angEndDeg: a1,
      colorFn: (x, y, z) => (((y >> 2) & 1) === 0 ? celadon(x, y, z) : celadonDeep(x, y, z)),
    });
  }

  // High-slit front apron gown panel & sweeping back train panel preserving side-slit hem cavity
  stampDrapePanel(g, {
    cx,
    yTop: 71,
    yBottom: 14,
    uSteps: 18,
    vSteps: 40,
    topHalfW: 7.4,
    hemHalfW: 12.0,
    zTop: cz + 6,
    zFlare: 4.4,
    curveZ: 0.9,
    folds: 4,
    foldAmpTop: 0.3,
    foldAmpHem: 0.95,
    colorFn: (x, y, z) => {
      if (y <= 16 || Math.abs(x - cx) >= 10) return celadon(x, y, z);
      return moonSilk(x, y, z);
    },
  });
  stampDrapePanel(g, {
    cx,
    yTop: 71,
    yBottom: 13,
    uSteps: 20,
    vSteps: 42,
    topHalfW: 8.6,
    hemHalfW: 15.0,
    zTop: cz - 6,
    zFlare: -5.0,
    curveZ: -1.0,
    folds: 4,
    foldAmpTop: 0.3,
    foldAmpHem: 1.1,
    colorFn: (x, y, z) => (y <= 15 ? celadon(x, y, z) : moonSilk(x, y, z)),
  });

  // Crescent high open collar, celadon waist sash & glowing moonstone chest brooch
  for (let deg = 35; deg <= 325; deg += 6) {
    if (deg > 70 && deg < 110) continue;
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 5.4);
    const pz = Math.round(cz + Math.sin(rad) * 4.4);
    g.box(px, 96, pz, px + 1, 100, pz + 1, celadon, MAT_MATTE);
  }
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(cx + Math.cos(rad) * 9.2),
      71,
      Math.round(cz + Math.sin(rad) * 6.4),
      1.2,
      1.6,
      1.2,
      celadon,
      MAT_MATTE
    );
  }
  g.ellipsoid(cx, 88, cz + 8, 2.0, 2.3, 1.2, silverMetal, MAT_METAL);
  g.ellipsoid(cx, 88, cz + 9, 1.2, 1.4, 1.0, 0xb8f3ff, MAT_GEM);

  return finalizeGarment(id, g, ctx);
}

/**
 * 15. 园丁编织草帽 (c11_wda_hlf_gardener_straw_hat)
 * Wide-brimmed braided golden wheat-straw halfling gardener sunhat encircled by a
 * coral-ribbon hatband, daisy & marigold wildflower wreath, and long fluttering back
 * tie ribbons displayed atop a cottage-oak hat-tree stand (Y >= 58).
 */
function buildHlfGardenerStrawHat(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xd9b86c, 0xb84a42);
  const g = grid(60, 90, 60, 0.0054);
  const cx = 30;
  const cz = 30;

  const straw = paint('thatch', priHex);
  const strawBraid = paint('silk', shadeColorHex(priHex, 0.8));
  const coralRibbon = paint('silk', secHex);
  const leafGreen = paint('silk', 0x527a46);
  const daisyCream = paint('plaster', 0xf6f1df);
  const marigold = paint('glaze', 0xe8a435);
  const oakWood = paint('timber', 0x6d482a);

  // Cottage-oak turned hat-tree stand with garden-peg crossbars (y = 0..58)
  stampTripodStand(g, cx, cz, { topY: 56, legSpread: 14, woodHex: 0x6d482a, metalHex: 0xc9963e, fourFoot: true });
  strand(g, [[cx - 9, 34, cz], [cx + 9, 38, cz]], oakWood, 1.4, MAT_MATTE);
  lathe(g, cx, cz, [[50, 4.0], [55, 8.5], [60, 9.8]], oakWood, MAT_MATTE);

  // Wide undulating concentric-braid wheat-straw sun brim (y = 58..63, r = 9..24)
  for (let dz = -24; dz <= 24; dz += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 8.5 || r > 24.0) continue;
      const ang = Math.atan2(dz, dx);
      const waveY = Math.round(Math.sin(ang * 3) * ((r - 8.5) / 15.5) * 1.8 - ((r - 8.5) / 15.5) * 1.4);
      const y = 60 + waveY;
      const isBraidRing = Math.round(r) % 3 === 0;
      const isTrim = r >= 22.8;
      const col = isTrim ? coralRibbon : isBraidRing ? strawBraid : straw;
      g.box(cx + dx, y, cz + dz, cx + dx, y + 1, cz + dz, col, MAT_MATTE);
    }
  }

  // Ventilated rounded woven-straw crown dome (y = 60..77)
  for (let y = 60; y <= 77; y += 1) {
    const t = (y - 60) / 17;
    const rad = 11.4 * Math.pow(Math.max(0.06, 1 - Math.pow(t, 2.3)), 0.42);
    const rMax = Math.ceil(rad + 1);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rad && (y >= 75 || d >= rad - 2.0)) {
          // Openwork lattice straw weave band at mid-crown
          if (y >= 67 && y <= 69 && (dx + dz + y) % 3 === 0) continue;
          g.set(
            cx + dx,
            y,
            cz + dz,
            y % 2 === 0 ? straw(cx + dx, y, cz + dz) : strawBraid(cx + dx, y, cz + dz),
            MAT_MATTE
          );
        }
      }
    }
  }

  // Coral-red grosgrain hatband + sculpted wildflower & leaf wreath around crown base
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const bx = Math.round(cx + Math.cos(rad) * 11.8);
    const bz = Math.round(cz + Math.sin(rad) * 11.8);
    g.box(bx, 61, bz, bx, 64, bz, coralRibbon, MAT_MATTE);
    if (deg % 36 === 0) {
      g.ellipsoid(bx, 63, bz, 1.8, 1.5, 1.8, deg % 72 === 0 ? daisyCream : marigold, MAT_MATTE);
      g.set(bx, 64, bz, marigold(bx, 64, bz), MAT_MATTE);
    } else if (deg % 18 === 0) {
      g.ellipsoid(bx, 62, bz, 1.5, 1.0, 1.5, leafGreen, MAT_MATTE);
    }
  }

  // Rear ribbon bow knot + two long fluttering coral sunhat tie-ribbons (drape, y = 18..61)
  g.ellipsoid(cx, 62, cz - 13, 4.2, 2.4, 2.0, coralRibbon, MAT_MATTE);
  for (const sx of [-1, 1]) {
    stampDrapePanel(g, {
      cx: cx + sx * 4,
      yTop: 61,
      yBottom: 18,
      uSteps: 10,
      vSteps: 42,
      topHalfW: 2.0,
      hemHalfW: 3.8,
      zTop: cz - 13,
      zFlare: -4.5,
      folds: 2,
      foldAmpTop: 0.4,
      foldAmpHem: 1.5,
      colorFn: (x, y, z) => (y <= 20 ? straw(x, y, z) : coralRibbon(x, y, z)),
    });
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 16. 半身人背带裤 (c11_wda_hlf_checkered_overalls)
 * Halfling-proportioned country gingham shirt under heavy olive-twill bib dungarees,
 * brass suspender buckles, reinforced chestnut knee patches, rolled trouser cuffs, and
 * miniature garden pruning shears in the chest bib pocket.
 */
function buildHlfCheckeredOveralls(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x556e4b, 0x7d5336);
  const g = grid(58, 106, 38, 0.0066);
  const cx = 29;
  const cz = 19;

  const oliveTwill = paint('plaster', priHex);
  const oliveSeam = paint('silk', shadeColorHex(priHex, 0.76));
  const checkBrown = paint('silk', secHex);
  const checkCream = paint('plaster', 0xe9e1cf);
  const brass = paint('metal', 0xdba948);
  const shearSteel = paint('metal', 0x9aa4ae);

  const gingham = (x, y, z) => {
    const gx = Math.floor(x / 3) % 2;
    const gy = Math.floor(y / 3) % 2;
    if (gx === 0 && gy === 0) return checkCream(x, y, z);
    if (gx === 1 && gy === 1) return checkBrown(x, y, z);
    return shadeColorHex(secHex, 1.18);
  };

  stampTripodStand(g, cx, cz, { topY: 102, legSpread: 13, woodHex: 0x684326, metalHex: 0xdba948 });

  // Compact halfling country gingham shirt torso + olive overall chest/back bibs
  stampTailoredTorso(g, cx, cz, {
    yHip: 54,
    yWaist: 66,
    yChest: 79,
    yShoulder: 90,
    rxHip: 13.6,
    rzHip: 8.8,
    rxWaist: 12.6,
    rzWaist: 8.2,
    rxChest: 13.8,
    rzChest: 8.6,
    rxShoulder: 14.8,
    rzShoulder: 8.0,
    colorFn: (x, y, z, dx, dz) => {
      if (y <= 67) return oliveTwill(x, y, z);
      if (dz >= 6 && y <= 82 && Math.abs(dx) <= 7) return oliveTwill(x, y, z);
      if (dz <= -6 && y <= 78 && Math.abs(dx) <= 6) return oliveTwill(x, y, z);
      return gingham(x, y, z);
    },
  });

  // Short rolled gingham country sleeves
  stampSleeves(g, cx, cz, {
    yShoulder: 88,
    shoulderX: 14,
    len: 15,
    outSpread: 5,
    fwdTilt: 1,
    rTop: 4.3,
    rCuff: 3.9,
    cuffRows: 3,
    sleeveColorFn: gingham,
    cuffColorFn: checkBrown,
  });

  // Shoulder suspender straps (drape) crossing over shoulders with front brass buckles
  for (const sx of [-1, 1]) {
    stampDrapePanel(g, {
      cx: cx + sx * 6,
      yTop: 91,
      yBottom: 80,
      uSteps: 6,
      vSteps: 12,
      topHalfW: 1.8,
      hemHalfW: 2.0,
      zTop: cz + 3,
      zFlare: 5.0,
      folds: 1,
      foldAmpTop: 0.1,
      foldAmpHem: 0.2,
      colorFn: oliveSeam,
    });
    strand(
      g,
      [
        [cx + sx * 6, 91, cz + 3],
        [cx + sx * 5, 89, cz - 5],
        [cx + sx * 4, 77, cz - 8],
      ],
      oliveSeam,
      1.5,
      MAT_MATTE
    );
    g.box(cx + sx * 6 - 1, 82, cz + 8, cx + sx * 6 + 1, 84, cz + 10, brass, MAT_METAL);
  }

  // Twin sturdy halfling overall trouser legs (y = 22..56) with chestnut knee patches & rolled gingham cuffs
  for (const sx of [-1, 1]) {
    const lx = cx + sx * 6;
    for (let y = 22; y <= 56; y += 1) {
      const t = (56 - y) / 34;
      const rx = 5.8 - t * 0.6 + (y <= 26 ? 0.6 : 0);
      const rz = 6.2 - t * 0.7 + (y <= 26 ? 0.6 : 0);
      for (let dz = -7; dz <= 7; dz += 1) {
        for (let dx = -7; dx <= 7; dx += 1) {
          const dOut = Math.hypot(dx / rx, dz / rz);
          const dIn = Math.hypot(dx / (rx - 2.2), dz / (rz - 2.2));
          if (dOut <= 1.0 && dIn >= 1.0) {
            const x = lx + dx;
            const z = cz + dz;
            const isCuff = y <= 26;
            const isKneePatch = y >= 33 && y <= 42 && dz >= 3 && Math.abs(dx) <= 3;
            const col = isCuff ? gingham(x, y, z) : isKneePatch ? checkBrown(x, y, z) : oliveTwill(x, y, z);
            g.set(x, y, z, col, MAT_MATTE);
          }
        }
      }
    }
    // Bridge inner thigh to central stand pole so trouser legs & stand form 1 solid component
    g.box(Math.min(cx, lx), 52, cz - 2, Math.max(cx, lx), 56, cz + 2, oliveSeam, MAT_MATTE);
  }

  // Front bib tool pocket + protruding garden pruning shears
  g.box(cx - 4, 71, cz + 9, cx + 4, 78, cz + 10, oliveSeam, MAT_MATTE);
  strand(g, [[cx + 1, 77, cz + 10], [cx + 3, 83, cz + 11]], shearSteel, 0.8, MAT_METAL);
  strand(g, [[cx + 2, 77, cz + 10], [cx - 1, 83, cz + 11]], checkBrown, 0.8, MAT_MATTE);

  return finalizeGarment(id, g, ctx);
}

/**
 * 17. 果园采摘围裙 (c11_wda_hlf_orchard_floral_apron)
 * Warm apricot-terracotta cotton gathering apron on carved orchard-wood waist stand
 * (Y >= 58), bordered with cream floral vine embroidery, rear trailing bow sash, and
 * buttoned upturned pouch-hem cradling miniature rosy orchard apples.
 */
function buildHlfOrchardFloralApron(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xc97b4b, 0xe6decb);
  const g = grid(58, 96, 40, 0.0062);
  const cx = 29;
  const cz = 20;

  const apricot = paint('silk', priHex);
  const apricotDeep = paint('silk', shadeColorHex(priHex, 0.78));
  const creamFloral = paint('plaster', secHex);
  const appleRed = paint('glaze', 0xc93b32);
  const appleGold = paint('glaze', 0xe2b244);
  const leafGreen = paint('silk', 0x4f7a44);
  const woodButton = paint('timber', 0x593820);

  stampTripodStand(g, cx, cz, { topY: 92, legSpread: 13, woodHex: 0x6a4326, metalHex: 0xcf9e42 });

  // Orchard tailor waist-and-hip linen form (y = 66..84)
  stampTailoredTorso(g, cx, cz, {
    yHip: 66,
    yWaist: 76,
    yChest: 83,
    yShoulder: 86,
    rxHip: 12.6,
    rzHip: 8.2,
    rxWaist: 10.6,
    rzWaist: 7.0,
    rxChest: 11.2,
    rzChest: 7.4,
    rxShoulder: 10.8,
    rzShoulder: 7.0,
    colorFn: (x, y, z) => (y >= 74 && y <= 79 ? apricotDeep(x, y, z) : creamFloral(x, y, z)),
  });

  // Pleated apricot gathering apron skirt with cream floral-vine embroidery bands (drape, y=26..76)
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 76,
    yBottom: 26,
    angSteps: 48,
    vSteps: 44,
    rxTop: 11.6,
    rzTop: 7.8,
    rxHem: 20.0,
    rzHem: 13.8,
    folds: 9,
    pleatAmp: 1.6,
    angStartDeg: -30,
    angEndDeg: 210,
    colorFn: (x, y, z) => {
      if (y <= 29 || (y >= 35 && y <= 37 && (x + y) % 3 === 0)) return creamFloral(x, y, z);
      if ((x * 3 + y) % 17 === 0 && y <= 50) return leafGreen(x, y, z);
      return apricot(x, y, z);
    },
  });

  // Upturned buttoned front fruit-gathering cradle pouch (y = 32..44, z = cz+11..cz+16) via drape()
  stampDrapePanel(g, {
    cx,
    yTop: 43,
    yBottom: 31,
    uSteps: 22,
    vSteps: 14,
    topHalfW: 13.0,
    hemHalfW: 11.5,
    zTop: cz + 15,
    zFlare: -3.2,
    curveZ: 2.2,
    folds: 4,
    foldAmpTop: 0.4,
    foldAmpHem: 0.8,
    colorFn: (x, y, z) => (y >= 41 ? creamFloral(x, y, z) : apricotDeep(x, y, z)),
  });
  // Side wooden toggle buttons securing the upturned fruit pouch corners
  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 12, 43, cz + 12, 1.4, 1.4, 1.4, woodButton, MAT_MATTE);
  }
  // 4 miniature rosy & golden orchard apples nestled inside the gathering trough
  const apples = [
    [cx - 6, 40, cz + 13, appleRed],
    [cx - 2, 41, cz + 14, appleGold],
    [cx + 2, 40, cz + 14, appleRed],
    [cx + 6, 41, cz + 13, appleRed],
  ];
  for (const [ax, ay, az, col] of apples) {
    g.ellipsoid(ax, ay, az, 2.2, 2.1, 2.2, col, MAT_MATTE);
    g.set(ax, ay + 2, az, leafGreen(ax, ay + 2, az), MAT_MATTE);
  }

  // Rear tied cream-and-apricot waist bow & long trailing sash tails (drape, y = 24..75)
  g.ellipsoid(cx, 76, cz - 8, 4.6, 2.6, 2.2, creamFloral, MAT_MATTE);
  for (const sx of [-1, 1]) {
    stampDrapePanel(g, {
      cx: cx + sx * 4,
      yTop: 75,
      yBottom: 24,
      uSteps: 10,
      vSteps: 44,
      topHalfW: 2.2,
      hemHalfW: 4.2,
      zTop: cz - 8,
      zFlare: -4.2,
      folds: 2,
      foldAmpTop: 0.3,
      foldAmpHem: 1.3,
      colorFn: (x, y, z) => (y <= 27 ? apricot(x, y, z) : creamFloral(x, y, z)),
    });
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 18. 河畔垂钓蓑衣 (c11_wda_hlf_angler_reed_capelet)
 * Three-tiered overlapping thatch-woven golden sedge & river-reed halfling angler
 * raincape on driftwood valet stand (Y >= 58), mossy-linen padded neck yoke, braided
 * hemp chest toggle cord, and miniature cork-and-quill fishing float charm.
 */
function buildHlfAnglerReedCapelet(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x9e8856, 0x5c704c);
  const g = grid(64, 102, 42, 0.0064);
  const cx = 32;
  const cz = 21;

  const reedThatch = paint('thatch', priHex);
  const reedStalk = paint('silk', shadeColorHex(priHex, 0.76));
  const mossYoke = paint('plaster', secHex);
  const hempCord = paint('timber', 0xc2a46c);
  const floatRed = paint('glaze', 0xd14938);

  stampTripodStand(g, cx, cz, { topY: 98, legSpread: 14, woodHex: 0x5a4632, metalHex: 0x7c6a4a });

  // Driftwood & padded moss-cloth angler shoulder form (y = 66..86)
  stampTailoredTorso(g, cx, cz, {
    yHip: 66,
    yWaist: 73,
    yChest: 80,
    yShoulder: 87,
    rxHip: 10.6,
    rzHip: 6.8,
    rxWaist: 11.2,
    rzWaist: 7.2,
    rxChest: 13.2,
    rzChest: 8.2,
    rxShoulder: 15.8,
    rzShoulder: 8.4,
    colorFn: mossYoke,
  });

  // Three cascading thatched river-reed raincape tiers (lower, middle, upper) via drape()
  const reedTiers = [
    { yTop: 55, yBot: 28, rxT: 17.8, rzT: 11.0, rxH: 24.5, rzH: 15.2, folds: 12 },
    { yTop: 74, yBot: 50, rxT: 15.6, rzT: 9.4, rxH: 21.8, rzH: 13.6, folds: 11 },
    { yTop: 86, yBot: 69, rxT: 14.2, rzT: 8.2, rxH: 19.2, rzH: 12.0, folds: 10 },
  ];
  for (const tier of reedTiers) {
    stampCircularPleatedSkirt(g, {
      cx,
      cz,
      yTop: tier.yTop,
      yBottom: tier.yBot,
      angSteps: 52,
      vSteps: 22,
      rxTop: tier.rxT,
      rzTop: tier.rzT,
      rxHem: tier.rxH,
      rzHem: tier.rzH,
      folds: tier.folds,
      pleatAmp: 1.1,
      angStartDeg: 102,
      angEndDeg: 438,
      hemScallop: 2,
      colorFn: (x, y, z, ang) => {
        if (y >= tier.yTop - 1) return mossYoke(x, y, z);
        const stalk = Math.floor(((ang + Math.PI) * 10)) % 2 === 0;
        return stalk ? reedThatch(x, y, z) : reedStalk(x, y, z);
      },
    });
  }

  // Soft mossy-linen padded woven neck collar (prevents dry reeds from chafing neck)
  for (let deg = 24; deg <= 336; deg += 5) {
    if (deg > 72 && deg < 108) continue;
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 7.2);
    const pz = Math.round(cz + Math.sin(rad) * 5.8);
    g.ellipsoid(px, 88, pz, 2.0, 2.4, 2.0, mossYoke, MAT_MATTE);
  }

  // Braided hemp chest tie cord, wooden peg toggle, and hanging red-tipped cork fishing float
  strand(
    g,
    [
      [cx - 6, 86, cz + 8],
      [cx, 83, cz + 10],
      [cx + 6, 86, cz + 8],
    ],
    hempCord,
    1.1,
    MAT_MATTE
  );
  g.box(cx - 2, 83, cz + 11, cx + 2, 84, cz + 11, hempCord, MAT_MATTE);
  // Cork-and-red-lacquer bobber charm hanging at right front edge
  strand(g, [[cx + 7, 83, cz + 9], [cx + 9, 72, cz + 11]], hempCord, 0.6, MAT_MATTE);
  g.ellipsoid(cx + 9, 71, cz + 11, 1.5, 2.4, 1.5, floatRed, MAT_MATTE);
  g.ellipsoid(cx + 9, 69, cz + 11, 1.4, 1.4, 1.4, hempCord, MAT_MATTE);

  return finalizeGarment(id, g, ctx);
}

/* ==========================================================================
 * PART 1 V3 REGISTRY & UPGRADE ENTRYPOINT (18 GARMENTS & HEADWEAR)
 * ========================================================================== */

export const PART1_CIVILIAN_WARDROBE_A_SPECS = Object.freeze({
  c11_wda_hum_linen_farmer_tunic: {
    build: buildHumLinenFarmerTunic,
    vs: 0.0072,
    span: [51, 111, 28],
  },
  c11_wda_hum_bakery_canvas_apron: {
    build: buildHumBakeryCanvasApron,
    vs: 0.0072,
    span: [49, 113, 33],
  },
  c11_wda_hum_harbor_striped_shirt: {
    build: buildHumHarborStripedShirt,
    vs: 0.0072,
    span: [51, 109, 29],
  },
  c11_wda_hum_watch_wool_capelet: {
    build: buildHumWatchWoolCapelet,
    vs: 0.0068,
    span: [55, 105, 34],
  },
  c11_wda_helf_scholar_lapel_robe: {
    build: buildHelfScholarLapelRobe,
    vs: 0.0075,
    span: [51, 127, 30],
  },
  c11_wda_hum_innkeeper_plaid_skirt: {
    build: buildHumInnkeeperPlaidSkirt,
    vs: 0.0072,
    span: [53, 105, 37],
  },
  c11_wda_hum_coachman_oilskin_cape: {
    build: buildHumCoachmanOilskinCape,
    vs: 0.0096,
    span: [37, 93, 23],
  },
  c11_wda_helf_herbalist_pouch_vest: {
    build: buildHelfHerbalistPouchVest,
    vs: 0.0068,
    span: [33, 109, 28],
  },
  c11_wda_hum_newsboy_soft_cap: {
    build: buildHumNewsboySoftCap,
    vs: 0.0054,
    span: [35, 82, 40],
  },
  c11_wda_helf_caravan_clerk_waistcoat: {
    build: buildHelfCaravanClerkWaistcoat,
    vs: 0.0068,
    span: [47, 109, 26],
  },
  c11_wda_hum_winter_thick_scarf: {
    build: buildHumWinterThickScarf,
    vs: 0.0056,
    span: [31, 95, 30],
  },
  c11_wda_elf_birchleaf_tunic: {
    build: buildElfBirchleafTunic,
    vs: 0.0070,
    span: [45, 115, 29],
  },
  c11_wda_elf_herb_gauze_mantle: {
    build: buildElfHerbGauzeMantle,
    vs: 0.0070,
    span: [53, 111, 32],
  },
  c11_wda_elf_silvermoon_slit_robe: {
    build: buildElfSilvermoonSlitRobe,
    vs: 0.0090,
    span: [45, 111, 27],
  },
  c11_wda_hlf_gardener_straw_hat: {
    build: buildHlfGardenerStrawHat,
    vs: 0.0054,
    span: [49, 78, 49],
  },
  c11_wda_hlf_checkered_overalls: {
    build: buildHlfCheckeredOveralls,
    vs: 0.0066,
    span: [47, 103, 27],
  },
  c11_wda_hlf_orchard_floral_apron: {
    build: buildHlfOrchardFloralApron,
    vs: 0.0062,
    span: [43, 93, 32],
  },
  c11_wda_hlf_angler_reed_capelet: {
    build: buildHlfAnglerReedCapelet,
    vs: 0.0064,
    span: [51, 99, 32],
  },
});

export function upgradeCivilianWardrobeAPart1Entry(entry) {
  const cfg = PART1_CIVILIAN_WARDROBE_A_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
