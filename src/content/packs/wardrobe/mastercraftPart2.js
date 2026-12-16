/**
 * @file src/content/packs/wardrobe/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 13 Carbon-08 (Part 2 of 2 -> Full-Pack 35/35 V3 Finale):
 * 18 V3 Mastercraft Adventurer & Six-Polity Fashion Garments and Accessories for `pack_c2_wardrobe_fashion_dyes`:
 *   1. c2_ward_cloak_greyharbor_storm_oilskin_cape
 *   2. c2_ward_waist_morningstar_signet_rapier_sash
 *   3. c2_ward_waist_mistfen_apothecary_vial_girdle
 *   4. c2_ward_waist_steppe_jade_falcon_belt
 *   5. c5_wrd_head_pleated_linen_traveler_hood
 *   6. c5_wrd_head_plumed_felt_tricorn_hat
 *   7. c5_wrd_face_brass_half_rim_scholar_spectacles
 *   8. c5_wrd_face_embroidered_dust_bandana_kerchief
 *   9. c5_wrd_upper_pauldron_belted_adventurer_doublet
 *  10. c5_wrd_upper_innkeeper_embroidered_apron_vest
 *  11. c5_wrd_lower_buckled_knee_riding_breeches
 *  12. c5_wrd_lower_wrapped_puttee_artisan_trousers
 *  13. c5_wrd_foot_cross_strapped_calfskin_boots
 *  14. c5_wrd_foot_cuffed_brass_buckle_town_shoes
 *  15. c5_wrd_cloak_clasped_wool_shoulder_capelet
 *  16. c5_wrd_cloak_bedroll_lantern_ranger_pack_cape
 *  17. c5_wrd_waist_alchemist_vial_scroll_utility_belt
 *  18. c5_wrd_waist_embossed_buckle_brocade_sash
 *
 * Preserves polymorphic `IsekaiRelicAndGuildArtifactBase`, `garmentMeta` slot/shellLayer clearance,
 * dual-channel dynamic dyeing (`primaryDyeHex` / `secondaryDyeHex`), and `{ contractBudget: true }` `budgetVariant`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';
import { parseDyeHex } from './garmentVoxelMesher.js';

const MAT_FABRIC = 1;
const MAT_METAL = 'forged_metal';
const MAT_OPTIC = 'emissive_gem';

function clampIdx(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function resolveDyes(ctx, defPri, defSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defPri),
    secHex: parseDyeHex(rawSec, defSec),
  };
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridgeManhattan6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_FABRIC) {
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
 * guaranteed 6-connected double-sided textile membrane without clearing any drape sample.
 */
function weldLatestDrape(g, uSteps, vSteps, liningOffset, liningColorFn, mat = MAT_FABRIC) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length !== cols * rows) return;

  for (let iv = 0; iv < rows; iv += 1) {
    for (let iu = 0; iu < cols; iu += 1) {
      const [x, y, z] = coordsOfIndex(g, sheet[iv * cols + iu]);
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

  if (!liningOffset) return;
  const [ox, oy, oz] = liningOffset;
  for (let i = 0; i < sheet.length; i += 1) {
    const [x, y, z] = coordsOfIndex(g, sheet[i]);
    const lx = clampIdx(x + ox, 1, g.dimX - 2);
    const ly = clampIdx(y + oy, 1, g.dimY - 2);
    const lz = clampIdx(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
    }
  }
}

function turnSpindle(g, cx, cz, profile, color, mat = MAT_FABRIC) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      g.ellipsoid(cx, y, cz, r, 0.65, r, color, mat);
    }
  }
}

function stampBevelPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_FABRIC) {
  for (let y = y0; y <= y1; y += 1) {
    const topDist = y1 - y;
    const inset = topDist < bevel ? bevel - topDist : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) +
          Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function stampTripodStand(g, cx, cz, legSpan, topY, shoulderY, shoulderHalfW, woodFn, metalFn) {
  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) / 2 + Math.PI / 4;
    const fx = Math.round(cx + Math.cos(ang) * legSpan);
    const fz = Math.round(cz + Math.sin(ang) * (legSpan * 0.82));
    g.box(fx - 2, 0, fz - 2, fx + 2, 2, fz + 2, metalFn, MAT_METAL);
    strand(
      g,
      [
        [fx, 2, fz],
        [Math.round((cx + fx) * 0.5), 7, Math.round((cz + fz) * 0.5)],
        [cx, 13, cz],
      ],
      woodFn,
      2,
      MAT_FABRIC
    );
  }
  turnSpindle(
    g,
    cx,
    cz,
    [
      [0, 5.5],
      [4, 5],
      [10, 4],
      [16, 3],
      [topY - 6, 2.4],
      [topY - 2, 3.8],
      [topY, 1.8],
    ],
    woodFn
  );
  turnSpindle(g, cx, cz, [[14, 3.6], [16, 3.6]], metalFn, MAT_METAL);
  turnSpindle(g, cx, cz, [[topY - 5, 3.2], [topY - 1, 4.0], [topY + 1, 1.6]], metalFn, MAT_METAL);
  if (shoulderHalfW > 0) {
    for (let dx = -shoulderHalfW; dx <= shoulderHalfW; dx += 1) {
      const drop = Math.round((dx * dx) / Math.max(40, shoulderHalfW * 4.5));
      g.ellipsoid(cx + dx, shoulderY - drop, cz, 2.2, 2.4, 2.8, woodFn, MAT_FABRIC);
    }
  }
}

function stampWaistDisplayForm(g, cx, cz, topY, beltMidY, rx, rz, woodFn, fabricCoreFn, metalFn) {
  stampBevelPlinth(g, cx - 16, 0, cz - 13, cx + 16, 4, cz + 13, 3, woodFn);
  stampBevelPlinth(g, cx - 12, 4, cz - 10, cx + 12, 7, cz + 10, 2, woodFn);
  relief(g, cx - 7, 2, cz + 13, 14, 2, metalFn);
  turnSpindle(
    g,
    cx,
    cz,
    [
      [7, 6.5],
      [12, 3.4],
      [beltMidY - 14, 3.2],
      [topY - 4, 3.0],
      [topY, 1.8],
    ],
    woodFn
  );
  turnSpindle(g, cx, cz, [[15, 4.0], [17, 4.0]], metalFn, MAT_METAL);
  turnSpindle(g, cx, cz, [[topY - 3, 3.8], [topY + 1, 1.6]], metalFn, MAT_METAL);

  // Upholstered linen waist-and-hip tailor form block supporting the belt/sash cleanly
  for (let y = beltMidY - 11; y <= beltMidY + 10; y += 1) {
    const t = (y - (beltMidY - 11)) / 21;
    const pinch = 1 - Math.sin(t * Math.PI) * 0.08;
    g.ellipsoid(cx, y, cz, (rx - 1.4) * pinch, 0.9, (rz - 1.4) * pinch, fabricCoreFn);
  }
}

function stampEllipticBand(g, cx, cz, y0, y1, rx, rz, wallThick, colorFn, mat = MAT_FABRIC) {
  const xLo = Math.max(1, Math.floor(cx - rx - 1));
  const xHi = Math.min(g.dimX - 2, Math.ceil(cx + rx + 1));
  const zLo = Math.max(1, Math.floor(cz - rz - 1));
  const zHi = Math.min(g.dimZ - 2, Math.ceil(cz + rz + 1));
  const irx = Math.max(0.5, rx - wallThick);
  const irz = Math.max(0.5, rz - wallThick);
  for (let y = y0; y <= y1; y += 1) {
    for (let z = zLo; z <= zHi; z += 1) {
      const nzOuter = (z - cz) / Math.max(0.5, rz);
      const nzInner = (z - cz) / irz;
      for (let x = xLo; x <= xHi; x += 1) {
        const nxOuter = (x - cx) / Math.max(0.5, rx);
        if (nxOuter * nxOuter + nzOuter * nzOuter > 1.0) continue;
        if (wallThick > 0) {
          const nxInner = (x - cx) / irx;
          if (nxInner * nxInner + nzInner * nzInner < 1.0) continue;
        }
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function sculptPleatedCapeDrape(g, cfg) {
  const {
    cx,
    yTop,
    yBottom,
    uSteps = 52,
    vSteps = 78,
    topHalfW = 18,
    hemHalfW = 29,
    zShoulder = 24,
    zBillow = 10.5,
    wrapDepth = 6.0,
    folds = 6,
    foldAmpTop = 0.8,
    foldAmpHem = 2.5,
    hemDropFn = null,
    outerColorFn,
    liningColorFn,
  } = cfg;

  drape(
    g,
    uSteps,
    vSteps,
    (iu, iv) => {
      const u = (iu / uSteps) * 2 - 1;
      const v = iv / vSteps;
      const halfW = topHalfW + (hemHalfW - topHalfW) * Math.pow(v, 0.86);
      const yHem = hemDropFn ? yBottom + hemDropFn(u) : yBottom;
      const py = clampIdx(yTop - (yTop - yHem) * v, 3, g.dimY - 4);
      const shoulderWrap = Math.pow(Math.abs(u), 1.6) * wrapDepth * (1 - 0.5 * v);
      const pleat = Math.cos(u * Math.PI * folds) * (foldAmpTop + (foldAmpHem - foldAmpTop) * v);
      const pz = clampIdx(zShoulder + shoulderWrap - zBillow * Math.pow(v, 1.16) + pleat, 3, g.dimZ - 4);
      const px = clampIdx(cx + u * halfW, 3, g.dimX - 4);
      return [px, py, pz];
    },
    (x, y, z) => {
      const uEst = (x - cx) / Math.max(8, hemHalfW * 0.86);
      const crest = Math.round((0.5 + 0.5 * Math.cos(uEst * Math.PI * folds)) * 4) / 4;
      return shadeColorHex(outerColorFn(x, y, z, uEst), 0.73 + 0.29 * crest);
    },
    MAT_FABRIC
  );

  weldLatestDrape(g, uSteps, vSteps, [0, 0, 1], liningColorFn, MAT_FABRIC);
}

function finalizeGarment(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

/* ============================================================================
 * 1. FOUR REMAINING C2 SIX-POLITY CAPE & CEREMONIAL BELTS (#18..#21)
 * ========================================================================== */

/**
 * 18. c2_ward_cloak_greyharbor_storm_oilskin_cape
 * Southsea Stormproof Double-Caped Oilskin Sea Cloak on oiled-teak naval quartermaster stand.
 */
function buildGreyharborStormOilskinCape(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x2c4a54, 0x9c7c49);
  const g = grid(64, 114, 38, 0.0098);
  const teakRaw = paint('timber', 0x4e321e);
  const teak = (x, y, z) => teakRaw(x >> 2, y >> 2, z >> 2);
  const oilRaw = paint('glaze', priHex);
  const stormOilskin = (x, y, z) => oilRaw(x >> 2, y >> 2, z >> 2);
  const deepRaw = paint('silk', shadeColorHex(priHex, 0.68));
  const stormDeep = (x, y, z) => deepRaw(x >> 2, y >> 2, z >> 2);
  const waxRaw = paint('thatch', secHex);
  const waxCanvas = (x, y, z) => waxRaw(x >> 2, y >> 2, z >> 2);
  const brightRaw = paint('silk', shadeColorHex(secHex, 1.15));
  const waxBright = (x, y, z) => brightRaw(x >> 2, y >> 2, z >> 2);
  const agedBrass = paint('metal', 0xc9963f);
  const darkBronze = paint('metal', 0x7c5924);

  const cx = 32;
  const cz = 22;

  stampTripodStand(g, cx, cz, 13, 108, 89, 15, teak, agedBrass);

  // Inner shoulder yoke stay bridging stand crossbar cleanly into upper capelet & lower oilskin skirt
  for (let dx = -14; dx <= 14; dx += 1) {
    const drop = Math.round((dx * dx) / 72);
    g.box(cx + dx, 70, cz - 3, cx + dx, 89 - drop, cz - 1, stormDeep);
  }

  // Full-length stormproof slate-teal oilskin navigator cloak lower body preserving open front & lower hem lining cavity (y = 13..72)
  sculptPleatedCapeDrape(g, {
    cx,
    yTop: 72,
    yBottom: 13,
    uSteps: 34,
    vSteps: 46,
    topHalfW: 16.5,
    hemHalfW: 23.2,
    zShoulder: cz - 3,
    zBillow: 7.8,
    wrapDepth: 4.4,
    folds: 5,
    foldAmpTop: 0.35,
    foldAmpHem: 0.95,
    outerColorFn: (x, y, z, uEst) => {
      if (y <= 16 || Math.abs(uEst) >= 0.88) return waxCanvas(x, y, z);
      if (Math.abs(Math.sin(uEst * Math.PI * 5)) < 0.10) return stormDeep(x, y, z);
      return stormOilskin(x, y, z);
    },
    liningColorFn: stormDeep,
  });

  // Brass storm-weights riveted at lower rear cloak corners
  for (const sx of [-1, 1]) {
    for (let z = 5; z <= cz; z += 1) {
      if (g.isSolid(cx + sx * 19, 15, z)) {
        g.box(cx + sx * 19 - 1, 13, z - 1, cx + sx * 19 + 1, 16, z, agedBrass, MAT_METAL);
        break;
      }
    }
  }

  // Overhanging beeswax-ochre double-shoulder rain-shedding navigator capelet (y = 65..92)
  sculptPleatedCapeDrape(g, {
    cx,
    yTop: 92,
    yBottom: 65,
    uSteps: 34,
    vSteps: 20,
    topHalfW: 15.6,
    hemHalfW: 21.2,
    zShoulder: cz - 3,
    zBillow: 5.0,
    wrapDepth: 5.6,
    folds: 5,
    foldAmpTop: 0.35,
    foldAmpHem: 0.9,
    hemDropFn: (u) => Math.round(Math.cos(u * Math.PI * 3) * 2),
    outerColorFn: (x, y, z, uEst) =>
      y <= 69 || Math.abs(uEst) >= 0.88 ? stormOilskin(x, y, z) : waxCanvas(x, y, z),
    liningColorFn: waxBright,
  });

  // Rolled stormproof navigator hood & high open-throat storm collar preserving wearable neck cavity (y = 91..101)
  for (let deg = -165; deg <= 165; deg += 5) {
    const distFromFront = Math.abs((((deg - 90 + 540) % 360) - 180));
    if (distFromFront < 25) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 9; h += 1) {
      const rx = 7.2 + h * 0.22;
      const rz = 5.8 + h * 0.16;
      const px = Math.round(cx + Math.cos(rad) * rx);
      const pz = Math.round(cz + Math.sin(rad) * rz);
      const isRoll = h >= 8;
      g.box(px, 91 + h, pz, px + 1, 91 + h, pz + 1, isRoll ? waxBright : waxCanvas);
    }
  }

  // Front overlapping storm flaps & heavy windproof brass bar + dark-bronze cross-chain clasp
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 10, 91, cz + 3],
        [cx + sx * 5, 84, cz + 6],
        [cx + sx * 4, 75, cz + 6],
      ],
      waxCanvas,
      1.9,
      MAT_FABRIC
    );
    g.box(cx + sx * 5 - 2, 83, cz + 6, cx + sx * 5 + 2, 87, cz + 8, agedBrass, MAT_METAL);
  }
  g.box(cx - 4, 85, cz + 8, cx + 4, 86, cz + 9, agedBrass, MAT_METAL);
  strand(
    g,
    [
      [cx - 4, 83, cz + 8],
      [cx, 79, cz + 9],
      [cx + 4, 83, cz + 8],
    ],
    darkBronze,
    0.9,
    MAT_METAL
  );

  return finalizeGarment(id, g, ctx);
}

/**
 * 19. c2_ward_waist_morningstar_signet_rapier_sash
 * Morningstar Ceremonial Rapier Sash & Gold Signet Girdle (`Y >= 62` cells).
 */
function buildMorningstarSignetRapierSash(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x7a2834, 0x5c3d28);
  const g = grid(62, 74, 48, 0.0056);
  const walnut = paint('timber', 0x442a1b);
  const linenCore = paint('plaster', 0xdcd2be);
  const burgundySilk = paint('silk', priHex);
  const burgundyDeep = paint('silk', shadeColorHex(priHex, 0.68));
  const scabbardLeather = paint('timber', secHex);
  const goldPiping = paint('silk', 0xdfb456);
  const royalGold = paint('metal', 0xe8ba4e);
  const agedBrass = paint('metal', 0xb88635);
  const crimsonWax = paint('glaze', 0xb01e28);

  const cx = 31;
  const cz = 24;

  stampWaistDisplayForm(g, cx, cz, 70, 51, 15.5, 11.5, walnut, linenCore, royalGold);

  // Multi-pleated wide burgundy silk court cummerbund (y = 43..59)
  for (let y = 43; y <= 59; y += 1) {
    const isGoldEdge = y === 43 || y === 59;
    const isPleatValley = (y - 43) % 4 === 2;
    const colFn = isGoldEdge ? goldPiping : isPleatValley ? burgundyDeep : burgundySilk;
    stampEllipticBand(g, cx, cz, y, y, 16.0, 12.0, 3.0, colFn);
  }

  // Chased royal-gold sunburst front buckle
  g.box(cx - 4, 46, cz + 11, cx + 4, 56, cz + 13, royalGold, MAT_METAL);
  g.box(cx - 2, 48, cz + 12, cx + 2, 54, cz + 14, burgundyDeep);
  g.ellipsoid(cx, 51, cz + 14, 1.6, 1.6, 1.2, royalGold, MAT_METAL);

  // Left-hip (-X) diagonal chestnut-leather rapier suspension frog & twin chased brass scabbard-hanger loops
  for (const offZ of [-3, 3]) {
    strand(
      g,
      [
        [cx - 15, 45, cz + offZ],
        [cx - 19, 32, cz + offZ + 2],
        [cx - 21, 19, cz + offZ + 4],
      ],
      scabbardLeather,
      1.8,
      MAT_FABRIC
    );
  }
  // Twin sculpted scabbard carrier cuffs & brass suspension buckles (y = 14..32)
  for (const cy of [18, 28]) {
    const fz = cy === 18 ? cz + 3 : cz + 1;
    const fx = cy === 18 ? cx - 21 : cx - 19;
    stampEllipticBand(g, fx, fz, cy - 2, cy + 2, 3.2, 4.2, 1.6, scabbardLeather);
    g.box(fx - 4, cy - 1, fz - 1, fx - 2, cy + 1, fz + 1, royalGold, MAT_METAL);
  }

  // Flowing pleated burgundy-and-gold fringed silk sash streamer on front-left (`drape`, y = 11..44)
  drape(
    g,
    10,
    33,
    (iu, iv) => {
      const u = iu / 10;
      const v = iv / 33;
      const px = clampIdx(cx - 11 + u * 7 - v * 2.5, 4, g.dimX - 5);
      const py = clampIdx(44 - iv, 6, g.dimY - 5);
      const pz = clampIdx(cz + 11 + Math.sin(v * Math.PI) * 2.4 + Math.cos(u * Math.PI * 2) * 1.1, 4, g.dimZ - 5);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 14 ? goldPiping(x, y, z) : burgundySilk(x, y, z)),
    MAT_FABRIC
  );
  weldLatestDrape(g, 10, 33, [0, 0, -1], burgundyDeep, MAT_FABRIC);

  // Right-front (+X) hanging royal-gold & crimson-wax signet medallion on double chain
  for (const dx of [7, 12]) {
    strand(
      g,
      [
        [cx + dx, 44, cz + 11],
        [cx + 10, 31, cz + 13],
      ],
      agedBrass,
      0.9,
      MAT_METAL
    );
  }
  g.ellipsoid(cx + 10, 28, cz + 13, 3.8, 4.2, 1.8, royalGold, MAT_METAL);
  g.ellipsoid(cx + 10, 28, cz + 14, 2.2, 2.4, 1.2, crimsonWax);

  return finalizeGarment(id, g, ctx);
}

/**
 * 20. c2_ward_waist_mistfen_apothecary_vial_girdle
 * Mistfen Apothecary Crystal-Vial & Waterproof Herb-Pouch Leather Girdle (`Y >= 60` cells).
 */
function buildMistfenApothecaryVialGirdle(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x4d3b2c, 0x5c6e52);
  const g = grid(62, 70, 48, 0.0056);
  const bogOak = paint('timber', 0x38281d);
  const linenCore = paint('plaster', 0xcfc7b4);
  const barkLeather = paint('timber', priHex);
  const barkDark = paint('timber', shadeColorHex(priHex, 0.68));
  const sageCloth = paint('thatch', secHex);
  const sageLight = paint('silk', shadeColorHex(secHex, 1.16));
  const agedBrass = paint('metal', 0xc29240);
  const darkIron = paint('metal', 0x464e58);

  const cx = 31;
  const cz = 24;

  stampWaistDisplayForm(g, cx, cz, 66, 48, 15.2, 11.2, bogOak, linenCore, agedBrass);

  // Braided bog-oak waterproof leather apothecary girdle (y = 42..54)
  for (let y = 42; y <= 54; y += 1) {
    const isSagePiping = y === 42 || y === 54;
    const isBraid = (y - 42) % 3 === 1;
    const colFn = isSagePiping
      ? sageLight
      : (x, py, z) => (isBraid && (x + z) % 2 === 0 ? barkDark(x, py, z) : barkLeather(x, py, z));
    stampEllipticBand(g, cx, cz, y, y, 15.8, 11.8, 2.8, colFn);
  }
  // Forged iron & brass buckle
  g.box(cx - 3, 44, cz + 11, cx + 3, 52, cz + 13, agedBrass, MAT_METAL);
  g.box(cx - 1, 46, cz + 12, cx + 1, 50, cz + 14, darkIron, MAT_METAL);

  // Left-front leather holster rack holding 4 glowing emerald & amethyst reagent vials (y = 26..44)
  g.box(cx - 15, 38, cz + 7, cx - 4, 43, cz + 13, barkDark);
  const vialSpecs = [
    { vx: cx - 14, vz: cz + 11, hex: 0x3ce698 },
    { vx: cx - 11, vz: cz + 12, hex: 0xb266ff },
    { vx: cx - 8, vz: cz + 12, hex: 0x3ce698 },
    { vx: cx - 5, vz: cz + 12, hex: 0xd97aff },
  ];
  for (const v of vialSpecs) {
    g.box(v.vx - 1, 27, v.vz - 1, v.vx + 1, 38, v.vz + 1, v.hex, MAT_OPTIC);
    g.box(v.vx - 1, 34, v.vz - 1, v.vx + 1, 35, v.vz + 2, barkLeather);
    g.box(v.vx - 1, 39, v.vz - 1, v.vx + 1, 41, v.vz + 1, agedBrass, MAT_METAL);
  }

  // Draped apothecary oilcloth Ingredient Apron Flap on left hip (`drape`, y = 14..42)
  drape(
    g,
    10,
    28,
    (iu, iv) => {
      const u = iu / 10;
      const v = iv / 28;
      const ang = (0.72 + u * 0.34) * Math.PI;
      const rx = 15.4 + v * 3.0 + Math.sin(u * Math.PI * 2) * 1.1;
      const rz = 11.5 + v * 2.2;
      return [
        clampIdx(cx + Math.cos(ang) * rx, 4, g.dimX - 5),
        clampIdx(42 - iv, 6, g.dimY - 5),
        clampIdx(cz + Math.sin(ang) * rz, 4, g.dimZ - 5),
      ];
    },
    (x, y, z) => (y <= 17 ? sageLight(x, y, z) : sageCloth(x, y, z)),
    MAT_FABRIC
  );
  weldLatestDrape(g, 10, 28, [1, 0, 0], barkDark, MAT_FABRIC);

  // Right-hip (+X) sculpted waterproof mugwort herb satchel with buttoned flap & brass clasp (y = 16..44)
  g.box(cx + 14, 34, cz - 4, cx + 18, 44, cz + 4, barkDark);
  g.ellipsoid(cx + 18, 25, cz, 4.2, 8.5, 6.2, sageCloth);
  g.box(cx + 15, 29, cz - 6, cx + 22, 35, cz + 6, sageLight);
  g.box(cx + 21, 27, cz - 1, cx + 23, 30, cz + 1, agedBrass, MAT_METAL);

  return finalizeGarment(id, g, ctx);
}

/**
 * 21. c2_ward_waist_steppe_jade_falcon_belt
 * Golden-Tent White-Jade Gyrfalcon Plaque Diexie Archery Belt (`Y >= 60` cells).
 */
function buildSteppeJadeFalconBelt(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x5e2c24, 0xb8863e);
  const g = grid(62, 70, 48, 0.0056);
  const steppeBirch = paint('timber', 0x5e422b);
  const feltCore = paint('plaster', 0xd8ceb8);
  const oxbloodLeather = paint('timber', priHex);
  const ochreLeather = paint('silk', secHex);
  const ochreBright = paint('silk', shadeColorHex(secHex, 1.18));
  const royalGold = paint('metal', 0xe8ba4a);
  const whiteJade = paint('glaze', 0xeaf2e8);

  const cx = 31;
  const cz = 24;

  stampWaistDisplayForm(g, cx, cz, 66, 49, 15.2, 11.2, steppeBirch, feltCore, royalGold);

  // Heavy oxblood-leather steppe diexie belt with golden-tent ochre borders (y = 43..55)
  for (let y = 43; y <= 55; y += 1) {
    const isTrim = y === 43 || y === 55;
    stampEllipticBand(g, cx, cz, y, y, 15.8, 11.8, 2.8, isTrim ? ochreBright : oxbloodLeather);
  }

  // Centered golden sun-gyrfalcon master clasp & carved white-jade relief plaque
  g.box(cx - 5, 44, cz + 11, cx + 5, 54, cz + 13, royalGold, MAT_METAL);
  g.ellipsoid(cx, 49, cz + 14, 3.6, 3.2, 1.4, whiteJade);
  g.set(cx, 50, cz + 15, royalGold(cx, 50, cz + 15), MAT_METAL);

  // Six carved white-jade diexie belt plaques around circumference + 6 hanging leather tassel straps (y = 11..44)
  const plaqueAngles = [25, 55, 125, 155, 225, 315];
  for (let i = 0; i < plaqueAngles.length; i += 1) {
    const rad = (plaqueAngles[i] * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 16.0);
    const pz = Math.round(cz + Math.sin(rad) * 12.0);
    g.box(px - 1, 46, pz - 1, px + 1, 52, pz + 1, royalGold, MAT_METAL);
    g.set(
      clampIdx(px + Math.round(Math.cos(rad)), 2, 59),
      49,
      clampIdx(pz + Math.round(Math.sin(rad)), 2, 45),
      whiteJade(px, 49, pz)
    );

    // Hanging diexie utility strap with brass aglet tip reaching y = 11..15
    const strapBottom = i % 2 === 0 ? 11 : 15;
    strand(
      g,
      [
        [px, 44, pz],
        [Math.round(px + Math.cos(rad) * 1.8), 28, Math.round(pz + Math.sin(rad) * 1.5)],
        [Math.round(px + Math.cos(rad) * 2.2), strapBottom + 2, Math.round(pz + Math.sin(rad) * 1.8)],
      ],
      ochreLeather,
      1.2,
      MAT_FABRIC
    );
    const tipX = Math.round(px + Math.cos(rad) * 2.2);
    const tipZ = Math.round(pz + Math.sin(rad) * 1.8);
    g.box(tipX - 1, strapBottom, tipZ - 1, tipX + 1, strapBottom + 2, tipZ + 1, royalGold, MAT_METAL);
  }

  // Pleated golden-tent silk archer hip pennant (`drape`, y = 14..44)
  drape(
    g,
    10,
    30,
    (iu, iv) => {
      const u = iu / 10;
      const v = iv / 30;
      const ang = (-0.15 + u * 0.36) * Math.PI;
      const rx = 15.6 + v * 3.4 + Math.cos(u * Math.PI * 3) * 1.2;
      const rz = 11.8 + v * 2.4;
      return [
        clampIdx(cx + Math.cos(ang) * rx, 4, g.dimX - 5),
        clampIdx(44 - iv, 6, g.dimY - 5),
        clampIdx(cz + Math.sin(ang) * rz, 4, g.dimZ - 5),
      ];
    },
    (x, y, z) => (y <= 17 ? oxbloodLeather(x, y, z) : ochreBright(x, y, z)),
    MAT_FABRIC
  );
  weldLatestDrape(g, 10, 30, [-1, 0, 0], oxbloodLeather, MAT_FABRIC);

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * 2. FOURTEEN C5 ADVENTURER & TOWN GARMENTS (#22..#35)
 * ========================================================================== */

/**
 * 22. c5_wrd_head_pleated_linen_traveler_hood
 * Pleated Draped-Collar Linen Traveler Hood with antique brass throat clasp & liripipe tail.
 */
function buildPleatedLinenTravelerHood(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x4a5d46, 0xc8a968);
  const g = grid(64, 78, 58, 0.0058);
  const oak = paint('timber', 0x523722);
  const linenBust = paint('plaster', 0xd8ceba);
  const mossLinen = paint('thatch', priHex);
  const mossDeep = paint('thatch', shadeColorHex(priHex, 0.68));
  const wheatPiping = paint('silk', secHex);
  const agedBrass = paint('metal', 0xc69642);

  const cx = 32;
  const cz = 30;

  // Wayfarer oak shoulder-and-head millinery stand (y = 0..56)
  stampBevelPlinth(g, cx - 17, 0, cz - 15, cx + 17, 4, cz + 15, 3, oak);
  stampBevelPlinth(g, cx - 13, 4, cz - 11, cx + 13, 7, cz + 11, 2, oak);
  turnSpindle(g, cx, cz, [[7, 7.5], [12, 4.0], [28, 4.2], [38, 6.5], [52, 8.8]], oak);
  turnSpindle(g, cx, cz, [[14, 4.8], [16, 4.8]], agedBrass, MAT_METAL);
  for (let y = 42; y <= 60; y += 1) {
    const t = (y - 42) / 18;
    const r = 8.6 * Math.sqrt(Math.max(0.2, 1 - t * t * 0.55));
    g.ellipsoid(cx, y, cz, r, 0.9, r * 1.05, linenBust);
  }

  // Full 360-degree pleated shoulder gorget mantle (`披肩护领`, drape y = 17..38) with wheatstraw double piping
  for (const [d0, d1] of [
    [-92, 92],
    [88, 272],
  ]) {
    drape(
      g,
      44,
      24,
      (iu, iv) => {
        const u = iu / 44;
        const v = iv / 24;
        const deg = d0 + (d1 - d0) * u;
        const rad = (deg * Math.PI) / 180;
        const pleat = Math.cos((deg * Math.PI * 12) / 180) * (0.4 + v * 1.8);
        const rx = 11.2 + v * 13.5 + pleat;
        const rz = 10.2 + v * 11.0 + pleat;
        const scallop = Math.round(Math.abs(Math.sin((deg * Math.PI * 6) / 180)) * 2);
        const py = clampIdx(38 - (21 - scallop) * v, 10, 74);
        return [
          clampIdx(cx + Math.cos(rad) * rx, 3, g.dimX - 4),
          py,
          clampIdx(cz + Math.sin(rad) * rz, 3, g.dimZ - 4),
        ];
      },
      (x, y, z) => {
        if (y <= 20 || y === 23) return wheatPiping(x, y, z);
        return mossLinen(x, y, z);
      },
      MAT_FABRIC
    );
    weldLatestDrape(g, 44, 24, [0, 1, 0], mossDeep, MAT_FABRIC);
  }

  // Gathered neck collar, antique-brass throat clasp & hanging drawstring cords (+Z front)
  stampEllipticBand(g, cx, cz, 36, 41, 11.4, 10.6, 3.0, mossDeep);
  g.box(cx - 3, 36, cz + 10, cx + 3, 40, cz + 12, agedBrass, MAT_METAL);
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 2, 36, cz + 11],
        [cx + sx * 4, 26, cz + 14],
        [cx + sx * 4, 19, cz + 15],
      ],
      wheatPiping,
      1.0,
      MAT_FABRIC
    );
  }

  // Sculpted multi-fold peaked traveler cowl hood (`y = 40..73`) with shadowed front visor opening & trailing liripipe tail
  for (let y = 40; y <= 73; y += 1) {
    const t = (y - 40) / 33;
    const rx = 12.2 * Math.sqrt(Math.max(0.14, 1 - Math.pow(t, 1.55) * 0.86));
    const rz = 13.4 * Math.sqrt(Math.max(0.16, 1 - Math.pow(t, 1.5) * 0.82));
    const zCenter = cz - Math.round(t * 3.5);
    for (let z = Math.floor(zCenter - rz - 1); z <= Math.ceil(zCenter + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const nx = (x - cx) / Math.max(1, rx);
        const nz = (z - zCenter) / Math.max(1, rz);
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0) continue;
        // Shadowed front face aperture (+Z)
        if (z > zCenter + 2 && y >= 43 && y <= 63 && Math.abs(x - cx) <= 6.5) {
          if (d2 < 0.78) continue;
        }
        const isBrim = z >= zCenter + rz - 2.2 && y >= 42 && y <= 66;
        const fold = Math.sin(y * 0.55 + z * 0.35) > 0.35;
        const col = isBrim ? wheatPiping : fold ? mossLinen : mossDeep;
        g.set(x, y, z, col(x, y, z));
      }
    }
  }

  // Trailing rear liripipe hood tail (`drape`, cascading down back from peak y = 71 to y = 24)
  drape(
    g,
    5,
    46,
    (iu, iv) => {
      const u = (iu / 5) * 2 - 1;
      const v = iv / 46;
      const widthHere = 3.2 * (1 - v * 0.65);
      return [
        clampIdx(cx + u * widthHere + Math.sin(v * Math.PI) * 1.5, 4, g.dimX - 5),
        clampIdx(71 - iv, 12, g.dimY - 3),
        clampIdx(cz - 11 - Math.sin(v * Math.PI * 0.85) * 7.5, 4, g.dimZ - 5),
      ];
    },
    (x, y, z) => (y <= 28 ? wheatPiping(x, y, z) : mossDeep(x, y, z)),
    MAT_FABRIC
  );
  weldLatestDrape(g, 5, 46, [0, 0, 1], mossLinen, MAT_FABRIC);

  return finalizeGarment(id, g, ctx);
}

/**
 * 23. c5_wrd_head_plumed_felt_tricorn_hat
 * Plumed Brass-Buckled Upturned Felt Tricorn Hat with tall sweeping white plume (`Y >= 60` cells).
 */
function buildPlumedFeltTricornHat(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x523629, 0xd4a24c);
  const g = grid(66, 76, 64, 0.0058);
  const mahogany = paint('timber', 0x48281c);
  const linenBlock = paint('plaster', 0xdcd2be);
  const chestnutFelt = paint('silk', priHex);
  const feltDeep = paint('silk', shadeColorHex(priHex, 0.70));
  const amberTrim = paint('silk', secHex);
  const agedBrass = paint('metal', 0xc9963f);
  const brightGold = paint('metal', 0xebb94e);
  const whitePlume = paint('feather', 0xf3f0e6);
  const quill = paint('plaster', 0xe2d8c3);

  const cx = 33;
  const cz = 31;

  // Maritime mahogany millinery stand & head dome (y = 0..42)
  stampBevelPlinth(g, cx - 17, 0, cz - 15, cx + 17, 4, cz + 15, 3, mahogany);
  stampBevelPlinth(g, cx - 13, 4, cz - 11, cx + 13, 7, cz + 11, 2, mahogany);
  turnSpindle(g, cx, cz, [[7, 8.0], [11, 4.0], [23, 3.5], [28, 7.5], [32, 10.5]], mahogany);
  turnSpindle(g, cx, cz, [[15, 4.3], [17, 4.3]], agedBrass, MAT_METAL);

  for (let y = 29; y <= 45; y += 1) {
    const t = (y - 29) / 16;
    const r = 11.2 * Math.sqrt(Math.max(0.22, 1 - t * t * 0.52));
    g.ellipsoid(cx, y, cz, r, 0.9, r * 1.06, y <= 32 ? linenBlock : chestnutFelt);
  }
  stampEllipticBand(g, cx, cz, 32, 35, 12.2, 12.8, 2.2, amberTrim);

  // Base tricorn brim shelf uniting crown to the 3 upturned brim walls
  for (let z = 11; z <= 55; z += 1) {
    const u = (z - 11) / 44;
    const halfW = 22.5 * (1 - Math.pow(u, 1.22)) + 2.0;
    for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x += 1) {
      g.box(x, 31, z, x, 32, z, feltDeep);
    }
  }

  // Left & right prow upturned triangular brim walls (`drape`, y = 31..49) with gold-amber piping
  for (const side of [-1, 1]) {
    drape(
      g,
      36,
      18,
      (ix, iy) => {
        const u = ix / 36;
        const h = iy / 18;
        const baseZ = 12 + u * 43;
        const baseX = cx + side * (22 * (1 - Math.pow(u, 1.22)) + 1.6);
        const flare = Math.sin(u * Math.PI) * h * 3.0;
        const wallH = 14 + Math.sin(u * Math.PI) * 6;
        return [
          clampIdx(baseX + side * flare, 3, g.dimX - 4),
          clampIdx(31 + h * wallH, 3, g.dimY - 4),
          clampIdx(baseZ, 3, g.dimZ - 4),
        ];
      },
      (x, y, z) => {
        const uApprox = Math.max(0, Math.min(1, (z - 12) / 43));
        const topEdge = 31 + 14 + Math.sin(uApprox * Math.PI) * 6;
        return y >= topEdge - 2 ? amberTrim(x, y, z) : chestnutFelt(x, y, z);
      },
      MAT_FABRIC
    );
    weldLatestDrape(g, 36, 18, [-side, 0, 0], feltDeep, MAT_FABRIC);
  }

  // Rear stern upturned brim wall (`drape`, z = 10..12, x = cx - 22..cx + 22)
  drape(
    g,
    42,
    16,
    (ix, iy) => {
      const u = (ix / 42) * 2 - 1;
      const h = iy / 16;
      const wallH = 14 + (1 - u * u) * 4;
      return [
        clampIdx(cx + u * 22, 3, g.dimX - 4),
        clampIdx(31 + h * wallH, 3, g.dimY - 4),
        clampIdx(12 - h * 2.2 * (1 - u * u * 0.4), 3, g.dimZ - 4),
      ];
    },
    (x, y, z) => (y >= 45 ? amberTrim(x, y, z) : feltDeep(x, y, z)),
    MAT_FABRIC
  );
  weldLatestDrape(g, 42, 16, [0, 0, 1], chestnutFelt, MAT_FABRIC);

  // Right-side (+X) chased square brass cockade buckle & tall sweeping snow-white plume rising to y = 72!
  g.ellipsoid(cx + 15, 40, cz + 2, 2.2, 4.5, 4.5, amberTrim);
  g.box(cx + 16, 37, cz - 1, cx + 18, 44, cz + 5, agedBrass, MAT_METAL);
  g.box(cx + 17, 39, cz + 1, cx + 18, 42, cz + 3, brightGold, MAT_METAL);

  for (let s = 0; s <= 46; s += 1) {
    const t = s / 46;
    const qx = cx + 16 + Math.round(Math.sin(t * Math.PI * 0.9) * 3.5);
    const qy = 41 + Math.round(Math.sin(t * Math.PI * 0.66) * 31);
    const qz = cz + 3 - Math.round(t * 25);
    g.ellipsoid(qx, qy, qz, 1.3, 1.3, 1.3, quill);
    const vane = Math.round(Math.sin(Math.pow(t, 0.65) * Math.PI) * 6.0);
    for (let v = 1; v <= vane; v += 1) {
      const droop = Math.round((v * v) / 14);
      g.set(
        clampIdx(qx + 1, 2, g.dimX - 3),
        clampIdx(qy + v - droop, 2, g.dimY - 3),
        clampIdx(qz - Math.round(v * 0.25), 2, g.dimZ - 3),
        whitePlume(qx, qy + v, qz)
      );
      g.set(
        clampIdx(qx, 2, g.dimX - 3),
        clampIdx(qy - Math.round(v * 0.5) - droop, 2, g.dimY - 3),
        clampIdx(qz + Math.round(v * 0.2), 2, g.dimZ - 3),
        whitePlume(qx, qy - v, qz)
      );
    }
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 24. c5_wrd_face_brass_half_rim_scholar_spectacles
 * Fine-Chained Brass Half-Rim Scholar Spectacles on walnut & velvet appraisal stand (`Y >= 60`, `max >= 0.22m`).
 */
function buildBrassHalfRimScholarSpectacles(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x593a28, 0xd8c39e);
  const g = grid(60, 68, 48, 0.0050);
  const walnut = paint('timber', 0x43291b);
  const templeLeather = paint('timber', priHex);
  const leatherDark = paint('timber', shadeColorHex(priHex, 0.70));
  const earSilk = paint('silk', secHex);
  const silkBright = paint('silk', shadeColorHex(secHex, 1.15));
  const agedBrass = paint('metal', 0xc9963e);
  const royalGold = paint('metal', 0xefc054);
  const darkIron = paint('metal', 0x454d58);

  const cx = 30;
  const cz = 24;

  // Library walnut & ivory-silk optic presentation plinth + sculpted nose-bridge stand (y = 0..48)
  stampBevelPlinth(g, 6, 0, 8, 54, 5, 40, 3, walnut);
  stampBevelPlinth(g, 10, 5, 11, 50, 8, 37, 2, earSilk);
  relief(g, 16, 2, 40, 28, 2, agedBrass);

  // Turned central optic support column & sculpted leather nose-saddle (y = 8..50)
  turnSpindle(g, cx, 20, [[8, 5.5], [12, 3.0], [38, 2.5], [46, 3.2]], walnut);
  turnSpindle(g, cx, 20, [[15, 3.5], [17, 3.5]], agedBrass, MAT_METAL);
  strand(
    g,
    [
      [cx, 43, 20],
      [cx, 48, 26],
      [cx, 45, 31],
    ],
    walnut,
    2.2,
    MAT_FABRIC
  );

  // Twin half-frame aged-brass lower lens cradles + clear cyan crystal reading lenses + dark-iron upper brow pins (y = 40..54, z = 31..34)
  for (const side of [-1, 1]) {
    const lcx = cx + side * 10;
    const lcy = 48;
    const rx = 6.8;
    const ry = 5.6;
    for (let dy = -7; dy <= 7; dy += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const nx = dx / rx;
        const ny = dy / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 1.12) continue;
        const px = lcx + dx;
        const py = lcy + dy;
        if (d >= 0.86) {
          // Half-frame: sculpted brass cradle below & sides (`dy <= 1`), sleek dark-iron brow clips at top (`dy >= 4`)
          if (dy <= 1) {
            g.box(px, py, 31, px, py, 33, dy <= -3 ? royalGold : agedBrass, MAT_METAL);
          } else if (dy >= 4 && Math.abs(dx) <= 5) {
            g.set(px, py, 32, darkIron(px, py, 32), MAT_METAL);
          }
        } else {
          // Crystal reading lens
          g.set(px, py, 32, (px + py) % 5 === 0 ? 0xc8f7ff : 0x86e4f7, MAT_OPTIC);
        }
      }
    }
    // Outer brass temple hinge block (x = cx + side * 18)
    g.box(cx + side * 18 - 1, 47, 30, cx + side * 18 + 1, 50, 33, royalGold, MAT_METAL);

    // Cordovan leather temple arms extending rearward (z = 30 -> 11) with curved ivory-silk cushioned ear hooks!
    strand(
      g,
      [
        [cx + side * 18, 49, 30],
        [cx + side * 18, 50, 19],
        [cx + side * 17, 48, 13],
        [cx + side * 16, 41, 11],
      ],
      templeLeather,
      1.6,
      MAT_FABRIC
    );
    strand(
      g,
      [
        [cx + side * 17, 48, 14],
        [cx + side * 16, 40, 11],
        [cx + side * 15, 37, 13],
      ],
      silkBright,
      1.7,
      MAT_FABRIC
    );
  }
  // Rear reading head-strap uniting both ear-hooks onto the central post for rock-solid support
  strand(
    g,
    [
      [cx - 16, 47, 13],
      [cx, 46, 17],
      [cx + 16, 47, 13],
    ],
    leatherDark,
    1.4,
    MAT_FABRIC
  );

  // Filigree arched aged-brass & royal-gold nose bridge uniting left & right lenses (`黄铜雕花鼻梁`)
  strand(
    g,
    [
      [cx - 4, 49, 32],
      [cx, 53, 33],
      [cx + 4, 49, 32],
    ],
    royalGold,
    1.3,
    MAT_METAL
  );
  g.box(cx - 2, 54, 32, cx + 2, 55, 33, agedBrass, MAT_METAL);

  // Right-side (+X) engraved brass bollard on plinth + long festooned gold retaining chain (`垂落金挂链`, y = 10..48)
  turnSpindle(g, 46, 28, [[8, 3.8], [15, 2.2], [20, 3.2]], agedBrass, MAT_METAL);
  strand(
    g,
    [
      [cx + 18, 47, 31],
      [cx + 20, 32, 32],
      [cx + 19, 18, 31],
      [46, 13, 29],
      [46, 18, 28],
    ],
    royalGold,
    1.0,
    MAT_METAL
  );

  // Left-side (-X) draped ivory-silk scholar bookmark ribbon cascading onto plinth (`drape`, y = 8..47)
  drape(
    g,
    6,
    38,
    (iu, iv) => {
      const u = iu / 6;
      const v = iv / 38;
      return [
        clampIdx(cx - 19 + u * 4 - Math.sin(v * Math.PI) * 2.0, 4, 55),
        clampIdx(47 - iv, 8, 64),
        clampIdx(28 - v * 4 + Math.cos(u * Math.PI * 2) * 1.0, 8, 42),
      ];
    },
    (x, y, z) => (y <= 11 ? templeLeather(x, y, z) : earSilk(x, y, z)),
    MAT_FABRIC
  );
  weldLatestDrape(g, 6, 38, [1, 0, 0], silkBright, MAT_FABRIC);

  // Crown finial on stand top so Y span reaches >= 62 cells cleanly
  turnSpindle(g, cx, 20, [[46, 2.4], [58, 2.0], [62, 3.6], [65, 1.4]], agedBrass, MAT_METAL);

  return finalizeGarment(id, g, ctx);
}

/**
 * 25. c5_wrd_face_embroidered_dust_bandana_kerchief
 * Embroidered-Piping Windproof Dust Bandana Kerchief on acacia caravan neck-bust (`Y >= 60` cells).
 */
function buildEmbroideredDustBandanaKerchief(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x8c3b2b, 0xd9b26f);
  const g = grid(58, 70, 52, 0.0052);
  const acacia = paint('timber', 0x543622);
  const terracotta = paint('silk', priHex);
  const terraDeep = paint('silk', shadeColorHex(priHex, 0.68));
  const sandgold = paint('silk', secHex);
  const sandBright = paint('silk', shadeColorHex(secHex, 1.16));
  const silver = paint('metal', 0xd6e0ec);
  const agedBrass = paint('metal', 0xc69642);

  const cx = 29;
  const cz = 25;

  const linenForm = paint('plaster', 0xd8ceba);
  // Caravan acacia neck-and-chin tailor bust + upholstered neck form uniting wrap & drapes (y = 0..66)
  stampBevelPlinth(g, cx - 16, 0, cz - 14, cx + 16, 4, cz + 14, 3, acacia);
  stampBevelPlinth(g, cx - 12, 4, cz - 10, cx + 12, 7, cz + 10, 2, acacia);
  turnSpindle(g, cx, cz, [[7, 6.5], [12, 3.8], [38, 5.5], [58, 8.2], [64, 4.5]], acacia);
  turnSpindle(g, cx, cz, [[14, 4.6], [16, 4.6]], agedBrass, MAT_METAL);
  turnSpindle(g, cx, cz, [[64, 3.4], [67, 1.5]], agedBrass, MAT_METAL);
  for (let y = 41; y <= 59; y += 1) {
    g.ellipsoid(cx, y, cz, 10.2, 0.9, 9.8, linenForm);
  }

  // Multi-pleated windproof lower-face & neck kerchief wrap (y = 42..61) with sculpted nose-bridge peak
  for (let y = 42; y <= 61; y += 1) {
    const t = (y - 42) / 19;
    const rx = 10.6 + Math.sin(t * Math.PI) * 1.2;
    const rz = 10.2 + Math.sin(t * Math.PI) * 1.4;
    for (let deg = 0; deg < 360; deg += 3) {
      const rad = (deg * Math.PI) / 180;
      const frontNosePeak = Math.sin(rad) > 0.3 ? Math.round(Math.pow(Math.sin(rad), 2) * 3) : 0;
      if (y > 58 + frontNosePeak) continue;
      for (let w = 0; w <= 2.4; w += 0.8) {
        const px = clampIdx(cx + Math.cos(rad) * (rx + w), 3, g.dimX - 4);
        const pz = clampIdx(cz + Math.sin(rad) * (rz + w), 3, g.dimZ - 4);
        const isTopPiping = y >= 57 + frontNosePeak;
        const isFold = (y + Math.round(deg / 20)) % 4 === 0;
        const col = isTopPiping ? sandBright : isFold ? terraDeep : terracotta;
        g.set(px, y, pz, col(px, y, pz));
      }
    }
  }

  // Embroidered triangular pleated front kerchief bib (`drape`, cascading from y = 45 down to y = 12)
  drape(
    g,
    28,
    34,
    (iu, iv) => {
      const u = (iu / 28) * 2 - 1;
      const v = iv / 34;
      const halfW = 13.5 * (1 - Math.pow(v, 0.92) * 0.86);
      const pleat = Math.cos(u * Math.PI * 5) * (0.6 + (1 - v) * 1.4);
      return [
        clampIdx(cx + u * halfW, 4, g.dimX - 5),
        clampIdx(45 - iv, 8, g.dimY - 4),
        clampIdx(cz + 11 + Math.sin(v * Math.PI * 0.7) * 3.5 + pleat, 4, g.dimZ - 4),
      ];
    },
    (x, y, z) => {
      const vEst = (45 - y) / 34;
      const maxHalf = 13.5 * (1 - Math.pow(Math.max(0, Math.min(1, vEst)), 0.92) * 0.86);
      const sideDist = Math.abs(x - cx);
      if (sideDist >= maxHalf - 2.2 || y <= 15) return sandBright(x, y, z);
      // Geometric meander fretwork band inside border
      if (sideDist >= maxHalf - 4.5 && (x + y) % 2 === 0) return sandgold(x, y, z);
      return terracotta(x, y, z);
    },
    MAT_FABRIC
  );
  weldLatestDrape(g, 28, 34, [0, 0, -1], terraDeep, MAT_FABRIC);

  // Sterling-silver slide cinch collar clasping the lower triangular tip (`领尖纯银束扣`, y = 14..18)
  stampEllipticBand(g, cx, cz + 12, 14, 18, 3.4, 3.0, 1.5, silver, MAT_METAL);

  // Rear knot brooch & twin fluttering bandana knot tails (`drape`, y = 19..46)
  g.ellipsoid(cx, 46, cz - 12, 3.2, 2.8, 2.2, sandgold);
  g.box(cx - 1, 45, cz - 14, cx + 1, 47, cz - 13, agedBrass, MAT_METAL);
  for (const side of [-1, 1]) {
    drape(
      g,
      6,
      26,
      (iu, iv) => {
        const u = iu / 6;
        const v = iv / 26;
        return [
          clampIdx(cx + side * (2 + u * 4 + v * 5), 4, g.dimX - 5),
          clampIdx(45 - iv, 10, g.dimY - 4),
          clampIdx(cz - 12 - v * 4 - Math.sin(v * Math.PI) * 1.8, 3, g.dimZ - 4),
        ];
      },
      (x, y, z) => (y <= 22 ? sandBright(x, y, z) : terraDeep(x, y, z)),
      MAT_FABRIC
    );
    weldLatestDrape(g, 6, 26, [0, 0, 1], terracotta, MAT_FABRIC);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 26. c5_wrd_upper_pauldron_belted_adventurer_doublet
 * Layered Leather-Shoulder Belted Adventurer Doublet on Ironthorn oak armory stand.
 */
function buildPauldronBeltedAdventurerDoublet(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x354f46, 0x7c5333);
  const g = grid(84, 122, 46, 0.0080);
  const oak = paint('timber', 0x4c311e);
  const linenLining = paint('plaster', 0xd8ceba);
  const brigCloth = paint('thatch', priHex);
  const brigDeep = paint('thatch', shadeColorHex(priHex, 0.68));
  const oiledLeather = paint('timber', secHex);
  const leatherBright = paint('silk', shadeColorHex(secHex, 1.16));
  const agedBrass = paint('metal', 0xc9963f);
  const darkIron = paint('metal', 0x434b56);

  const cx = 42;
  const cz = 23;

  stampTripodStand(g, cx, cz, 16, 118, 96, 20, oak, agedBrass);

  // Vertical-quilted padded adventurer doublet torso (y = 44..99)
  for (let y = 44; y <= 99; y += 1) {
    const u = (y - 44) / 55;
    const rx = 13.5 + u * 8.0 + Math.sin(u * Math.PI) * 1.2;
    const rz = 8.6 + u * 2.4 + Math.sin(u * Math.PI) * 1.0;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0) continue;
        if (d2 < 0.56) {
          g.set(x, y, z, linenLining(x, y, z));
          continue;
        }
        const isShoulderMantle = y >= 84;
        const isQuiltRib = (x - cx) % 4 === 0;
        const col = isShoulderMantle
          ? y === 84
            ? leatherBright
            : oiledLeather
          : isQuiltRib
            ? brigDeep
            : brigCloth;
        g.set(x, y, z, col(x, y, z));
      }
    }
  }

  // Stand-up leather-piped adventurer collar (y = 99..109)
  for (let deg = 0; deg < 360; deg += 4) {
    if (deg > 68 && deg < 112) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 9; h += 1) {
      const px = cx + Math.round(Math.cos(rad) * (8.6 + h * 0.18));
      const pz = cz + Math.round(Math.sin(rad) * (7.0 + h * 0.14));
      g.box(px, 99 + h, pz, px + 1, 99 + h, pz + 1, h >= 8 ? leatherBright : oiledLeather);
    }
  }

  // Diagonal saddle-leather chest baldric strap (`斜跨胸带铜扣`) wrapping front & back + brass buckle
  strand(
    g,
    [
      [cx - 16, 98, cz + 6],
      [cx - 5, 82, cz + 11],
      [cx + 6, 64, cz + 11],
      [cx + 15, 48, cz + 5],
      [cx + 12, 52, cz - 9],
      [cx - 2, 74, cz - 11],
      [cx - 15, 96, cz - 6],
    ],
    leatherBright,
    2.1,
    MAT_FABRIC
  );
  g.box(cx - 3, 73, cz + 11, cx + 3, 79, cz + 13, agedBrass, MAT_METAL);

  // Layered oiled-leather shoulder pauldrons (left/-X extra 3-tier articulated shield-shoulder guard!) + full sleeves
  for (const s of [-1, 1]) {
    const tiers = s < 0 ? 3 : 2;
    for (let t = 0; t < tiers; t += 1) {
      const py = 96 - t * 5;
      for (let k = 0; k <= 14; k += 1) {
        const ang = (k / 14) * Math.PI;
        const ez = cz + Math.round(Math.cos(ang) * (9.5 + t * 0.6));
        const ey = py + Math.round(Math.sin(ang) * 5.5);
        g.ellipsoid(cx + s * (21 + t * 1.5), ey, ez, 4.2, 2.2, 2.4, t % 2 === 0 ? oiledLeather : leatherBright);
      }
      g.box(cx + s * (23 + t), py + 2, cz + 4, cx + s * (24 + t), py + 4, cz + 6, darkIron, MAT_METAL);
    }

    for (let sy = 38; sy <= 92; sy += 1) {
      const t = (92 - sy) / 54;
      const sx = cx + s * (22 + Math.round(t * 7));
      const sz = cz + Math.round(Math.sin(t * Math.PI) * 2.4);
      const sr = 5.8 - t * 1.3 + (sy <= 46 ? 1.3 : 0);
      const isCuff = sy <= 46;
      g.ellipsoid(sx, sy, sz, sr, 0.9, sr, isCuff ? oiledLeather : brigCloth);
    }
    g.box(cx + s * 30, 41, cz + 2, cx + s * 31, 44, cz + 5, agedBrass, MAT_METAL);
  }

  // Heavy adventurer leather waist belt & brass buckle (y = 42..48) + pleated gambeson skirt tassets (`drape`, y = 22..43)
  stampEllipticBand(g, cx, cz, 42, 48, 15.0, 10.2, 3.0, oiledLeather);
  g.box(cx - 4, 42, cz + 9, cx + 4, 49, cz + 12, agedBrass, MAT_METAL);

  for (const side of [-1, 1]) {
    drape(
      g,
      18,
      21,
      (ix, iy) => {
        const u = ix / 18;
        const v = iy / 21;
        const ang = (0.10 + u * 0.84) * Math.PI;
        const rx = 14.4 + v * 5.2 + Math.sin(u * Math.PI * 3) * 1.4;
        const rz = 9.6 + v * 3.8;
        return [
          clampIdx(cx + side * Math.sin(ang) * rx, 4, g.dimX - 5),
          clampIdx(43 - iy, 6, g.dimY - 4),
          clampIdx(cz + Math.cos(ang) * rz, 4, g.dimZ - 5),
        ];
      },
      (x, y, z) => (y <= 25 ? oiledLeather(x, y, z) : brigCloth(x, y, z)),
      MAT_FABRIC
    );
    weldLatestDrape(g, 18, 21, [-side, 0, 0], brigDeep, MAT_FABRIC);
  }
  g.box(cx - 10, 27, cz - 6, cx + 10, 44, cz + 6, linenLining);

  return finalizeGarment(id, g, ctx);
}

/**
 * 27. c5_wrd_upper_innkeeper_embroidered_apron_vest
 * Embroidered-Hem Tavern Innkeeper Apron, Rolled-Sleeve White Linen Shirt & Walnut Waistcoat.
 */
function buildInnkeeperEmbroideredApronVest(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x5c3c2e, 0xd9cfb8);
  const g = grid(82, 122, 48, 0.0080);
  const hearthOak = paint('timber', 0x4f3320);
  const walnutVest = paint('silk', priHex);
  const vestDeep = paint('silk', shadeColorHex(priHex, 0.70));
  const linenApron = paint('silk', secHex);
  const crispShirt = paint('plaster', 0xefe9da);
  const wheatGold = paint('silk', 0xd6a646);
  const agedBrass = paint('metal', 0xc9963f);
  const royalGold = paint('metal', 0xf0c050);

  const cx = 41;
  const cz = 24;

  stampTripodStand(g, cx, cz, 16, 118, 96, 19, hearthOak, agedBrass);

  // Tailored walnut tavern waistcoat over open-collar white linen shirt plastron (y = 46..99)
  for (let y = 46; y <= 99; y += 1) {
    const u = (y - 46) / 53;
    const rx = 13.4 + u * 7.6;
    const rz = 8.4 + u * 2.2;
    const vNeckHalfW = y > 74 ? Math.round(((y - 74) / 25) * 6.5) + 1 : 1;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0) continue;
        if (d2 < 0.56) {
          g.set(x, y, z, crispShirt(x, y, z));
          continue;
        }
        const onShirtFront = z > cz + rz * 0.52 && Math.abs(x - cx) <= vNeckHalfW;
        const onLapel = z > cz + rz * 0.52 && Math.abs(Math.abs(x - cx) - vNeckHalfW) <= 1 && y > 72;
        const col = onShirtFront ? crispShirt : onLapel ? vestDeep : walnutVest;
        g.set(x, y, z, col(x, y, z));
      }
    }
  }

  // Open turn-down white linen shirt collar (y = 99..108)
  for (let deg = 0; deg < 360; deg += 4) {
    if (deg > 72 && deg < 108) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 8; h += 1) {
      const px = cx + Math.round(Math.cos(rad) * (8.4 + h * 0.22));
      const pz = cz + Math.round(Math.sin(rad) * (6.8 + h * 0.18));
      g.box(px, 99 + h, pz, px + 1, 99 + h, pz + 1, crispShirt);
    }
  }

  // Brass waistcoat buttons & draped royal-gold pocket-watch chain across waistcoat pocket
  for (const by of [53, 60, 67, 74]) {
    g.ellipsoid(cx, by, cz + 10, 1.3, 1.3, 1.2, agedBrass, MAT_METAL);
  }
  strand(
    g,
    [
      [cx, 60, cz + 10],
      [cx + 6, 55, cz + 11],
      [cx + 11, 58, cz + 10],
    ],
    royalGold,
    1.0,
    MAT_METAL
  );

  // Rolled-up puffed white linen shirt sleeves (`挽袖白衬衫`, y = 55..95) with buttoned forearm cuffs
  for (const s of [-1, 1]) {
    for (let sy = 55; sy <= 95; sy += 1) {
      const t = (95 - sy) / 40;
      const sx = cx + s * (21 + Math.round(t * 6));
      const sz = cz + Math.round(Math.sin(t * Math.PI) * 2.2);
      const isRolledCuff = sy <= 63;
      const puff = Math.sin(t * Math.PI) * 1.3;
      const sr = 5.6 + puff + (isRolledCuff ? 1.1 : 0);
      g.ellipsoid(sx, sy, sz, sr, 0.9, sr, isRolledCuff ? linenApron : crispShirt);
    }
  }

  // Apron waist tie sash & rear bow (y = 45..49) + front wrap-around pleated tavern half-apron (`drape`, y = 16..46)
  stampEllipticBand(g, cx, cz, 45, 49, 14.8, 10.0, 2.6, wheatGold);
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 2, 46, cz - 10],
        [cx + s * 6, 36, cz - 12],
        [cx + s * 7, 26, cz - 12],
      ],
      linenApron,
      1.6,
      MAT_FABRIC
    );
  }

  drape(
    g,
    38,
    30,
    (iu, iv) => {
      const u = iu / 38;
      const v = iv / 30;
      const deg = -10 + u * 200; // wraps across +Z front and both hips
      const rad = (deg * Math.PI) / 180;
      const pleat = Math.cos(u * Math.PI * 8) * (0.4 + v * 1.5);
      const rx = 14.6 + v * 4.8 + pleat;
      const rz = 10.2 + v * 4.2 + pleat;
      return [
        clampIdx(cx + Math.cos(rad) * rx, 4, g.dimX - 5),
        clampIdx(46 - iv, 8, g.dimY - 4),
        clampIdx(cz + Math.sin(rad) * rz, 4, g.dimZ - 5),
      ];
    },
    (x, y, z) => {
      // Golden wheat-ear embroidered lower hem (`刺绣麦穗花边`) & front ledger pocket trim
      if (y <= 19) return wheatGold(x, y, z);
      if (y <= 23 && (x + y) % 2 === 0) return wheatGold(x, y, z);
      if (y === 36 && z >= cz + 10 && Math.abs(x - cx) <= 9) return wheatGold(x, y, z);
      return linenApron(x, y, z);
    },
    MAT_FABRIC
  );
  weldLatestDrape(g, 38, 30, [0, 0, -1], crispShirt, MAT_FABRIC);
  g.box(cx - 10, 22, cz - 6, cx + 10, 45, cz + 8, vestDeep);

  return finalizeGarment(id, g, ctx);
}

/**
 * 28. c5_wrd_lower_buckled_knee_riding_breeches
 * Leather-Patched Brass-Buckled Wool Riding Breeches on royal coaching tailor stand.
 */
function buildBuckledKneeRidingBreeches(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x4c5442, 0x6b472b);
  const g = grid(66, 114, 44, 0.0080);
  const walnut = paint('timber', 0x452b1c);
  const oliveWool = paint('thatch', priHex);
  const woolDeep = paint('thatch', shadeColorHex(priHex, 0.70));
  const kneeLeather = paint('timber', secHex);
  const leatherBright = paint('silk', shadeColorHex(secHex, 1.15));
  const agedBrass = paint('metal', 0xc9963f);
  const royalGold = paint('metal', 0xebb94c);

  const cx = 33;
  const cz = 22;

  // Lower-garment walnut tailor plinth & twin leg support bridge (y = 0..108)
  stampBevelPlinth(g, cx - 18, 0, cz - 12, cx + 18, 4, cz + 12, 3, walnut);
  stampBevelPlinth(g, cx - 14, 4, cz - 9, cx + 14, 7, cz + 9, 2, walnut);
  for (const s of [-1, 1]) {
    turnSpindle(g, cx + s * 10, cz, [[7, 4.0], [22, 3.2]], walnut);
  }
  turnSpindle(g, cx, cz, [[82, 4.2], [104, 3.2], [109, 4.4], [111, 1.8]], agedBrass, MAT_METAL);

  // Tailored high riding waistband & pelvis saddle-seat (y = 82..103)
  for (let y = 82; y <= 103; y += 1) {
    const t = (y - 82) / 21;
    const rx = 16.5 - t * 2.2;
    const rz = 10.5 - t * 1.2;
    const isBelt = y >= 97 && y <= 101;
    g.ellipsoid(cx, y, cz, rx, 0.9, rz, isBelt ? kneeLeather : oliveWool);
  }
  g.box(cx - 4, 96, cz + 9, cx + 4, 102, cz + 11, agedBrass, MAT_METAL);
  g.box(cx - 1, 98, cz + 10, cx + 1, 100, cz + 12, royalGold, MAT_METAL);

  // Riding watch-fob & diagonal saddle pocket flaps on front hips (`drape`, y = 70..96)
  for (const s of [-1, 1]) {
    drape(
      g,
      10,
      24,
      (iu, iv) => {
        const u = iu / 10;
        const v = iv / 24;
        return [
          clampIdx(cx + s * (6 + u * 8 + v * 2), 4, g.dimX - 5),
          clampIdx(96 - iv, 20, 104),
          clampIdx(cz + 9.5 + Math.sin(u * Math.PI) * 1.2 - v * 0.6, 4, g.dimZ - 5),
        ];
      },
      (x, y, z) => (y <= 74 ? leatherBright(x, y, z) : oliveWool(x, y, z)),
      MAT_FABRIC
    );
    weldLatestDrape(g, 10, 24, [0, 0, -1], woolDeep, MAT_FABRIC);
  }

  // Twin contoured riding thighs (y = 38..84) with stitched inner-knee deerskin saddle patches & 3-buckle knee cuffs (y = 18..38)
  for (const s of [-1, 1]) {
    const lx = cx + s * 10;
    for (let y = 18; y <= 84; y += 1) {
      const isCuff = y <= 37;
      const u = isCuff ? 0 : (y - 38) / 46;
      const flare = isCuff ? 0 : Math.sin(Math.pow(u, 0.85) * Math.PI) * 3.4;
      const rx = (isCuff ? 5.8 : 6.4) + flare;
      const rz = (isCuff ? 6.0 : 6.8) + flare * 0.85;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(lx - rx - 1); x <= Math.ceil(lx + rx + 1); x += 1) {
          const nx = (x - lx) / rx;
          const nz = (z - cz) / rz;
          if (nx * nx + nz * nz > 1.0) continue;
          // Inner-knee & lower-thigh deerskin grip patch (`鹿皮护膝贴片`, y = 34..62, facing center)
          const onInnerPatch = y >= 34 && y <= 62 && -s * nx > 0.38 && Math.abs(nz) < 0.78;
          const onFrontCrease = nz > 0.82 && Math.abs(nx) < 0.22;
          const col = isCuff
            ? y <= 21 || (y >= 26 && y <= 27) || (y >= 32 && y <= 33)
              ? kneeLeather
              : woolDeep
            : onInnerPatch
              ? kneeLeather
              : onFrontCrease
                ? leatherBright
                : oliveWool;
          g.set(x, y, z, col(x, y, z));
        }
      }
    }
    // Three chased brass knee-cuff buckles down outer calf (`膝侧三排铜扣`)
    for (const by of [21, 27, 33]) {
      g.box(lx + s * 6, by - 1, cz - 1, lx + s * 7, by + 1, cz + 2, agedBrass, MAT_METAL);
    }
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 29. c5_wrd_lower_wrapped_puttee_artisan_trousers
 * Cross-Puttee Multi-Pocket Artisan Work Trousers on Copperanvil workshop stand.
 */
function buildWrappedPutteeArtisanTrousers(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x46505c, 0xa88454);
  const g = grid(68, 114, 44, 0.0080);
  const darkTimber = paint('timber', 0x3f2a1d);
  const slateCanvas = paint('thatch', priHex);
  const canvasDeep = paint('thatch', shadeColorHex(priHex, 0.68));
  const putteeWrap = paint('silk', secHex);
  const putteeDark = paint('thatch', shadeColorHex(secHex, 0.76));
  const agedBrass = paint('metal', 0xc6943e);
  const darkIron = paint('metal', 0x454e59);

  const cx = 34;
  const cz = 22;

  stampBevelPlinth(g, cx - 18, 0, cz - 12, cx + 18, 4, cz + 12, 3, darkTimber);
  stampBevelPlinth(g, cx - 14, 4, cz - 9, cx + 14, 7, cz + 9, 2, darkTimber);
  for (const s of [-1, 1]) {
    turnSpindle(g, cx + s * 10, cz, [[7, 4.0], [20, 3.2]], darkTimber);
  }
  turnSpindle(g, cx, cz, [[82, 4.2], [104, 3.2], [109, 4.2], [111, 1.8]], darkIron, MAT_METAL);

  // Heavy workwear canvas waist & tool-belt (y = 82..102)
  for (let y = 82; y <= 102; y += 1) {
    const t = (y - 82) / 20;
    const rx = 16.8 - t * 2.0;
    const rz = 10.6 - t * 1.0;
    g.ellipsoid(cx, y, cz, rx, 0.9, rz, y >= 96 ? putteeDark : slateCanvas);
  }
  g.box(cx - 4, 96, cz + 9, cx + 4, 101, cz + 11, darkIron, MAT_METAL);
  g.box(cx + 1, 97, cz + 11, cx + 3, 100, cz + 12, agedBrass, MAT_METAL);

  // Draped artisan canvas work-apron tool-flap at front-right (`drape`, y = 66..96)
  drape(
    g,
    14,
    28,
    (iu, iv) => {
      const u = iu / 14;
      const v = iv / 28;
      return [
        clampIdx(cx + 2 + u * 12, 4, g.dimX - 5),
        clampIdx(96 - iv, 20, 104),
        clampIdx(cz + 10 + Math.sin(u * Math.PI * 2) * 1.2, 4, g.dimZ - 5),
      ];
    },
    (x, y, z) => (y <= 70 ? putteeWrap(x, y, z) : canvasDeep(x, y, z)),
    MAT_FABRIC
  );
  weldLatestDrape(g, 14, 28, [0, 0, -1], slateCanvas, MAT_FABRIC);

  // Twin heavy canvas work legs (y = 46..84) with 3D outer cargo tool pockets + criss-cross helical puttees (y = 18..46)
  for (const s of [-1, 1]) {
    const lx = cx + s * 10;
    for (let y = 18; y <= 84; y += 1) {
      const inPuttee = y <= 46;
      const rx = inPuttee ? 5.8 + ((y - 18) / 28) * 1.0 : 7.6;
      const rz = inPuttee ? 6.0 + ((y - 18) / 28) * 1.0 : 7.6;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(lx - rx - 1); x <= Math.ceil(lx + rx + 1); x += 1) {
          const nx = (x - lx) / rx;
          const nz = (z - cz) / rz;
          if (nx * nx + nz * nz > 1.0) continue;
          if (inPuttee) {
            const ang = Math.atan2(nz, nx);
            // Criss-crossing diagonal puttee cloth bands (`交叉缠绑绑腿布带`)
            const bandA = Math.sin(ang * 2 + y * 0.45) > 0.25;
            const bandB = Math.sin(-ang * 2 + y * 0.45) > 0.25;
            const col = bandA && bandB ? putteeWrap : bandA || bandB ? putteeDark : canvasDeep;
            g.set(x, y, z, col(x, y, z));
          } else {
            const isSeam = Math.abs(nx) > 0.85 && Math.abs(nz) < 0.25;
            g.set(x, y, z, (isSeam ? canvasDeep : slateCanvas)(x, y, z));
          }
        }
      }
    }
    // 3D bellowed outer-thigh cargo tool pocket with brass snap-button flap (y = 58..75)
    const px0 = s < 0 ? lx - 10 : lx + 7;
    const px1 = s < 0 ? lx - 7 : lx + 10;
    g.box(px0, 58, cz - 4, px1, 72, cz + 4, canvasDeep);
    g.box(px0, 71, cz - 5, px1, 75, cz + 5, putteeWrap);
    g.box(s < 0 ? px0 - 1 : px1, 71, cz - 1, s < 0 ? px0 : px1 + 1, 73, cz + 1, agedBrass, MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 30. c5_wrd_foot_cross_strapped_calfskin_boots
 * Multi-Strapped Buckled Calfskin Wayfarer Boots united on an Ironthorn oak cobbler plinth (single 6-connected!).
 */
function buildCrossStrappedCalfskinBoots(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x633f29, 0x3b261a);
  const g = grid(68, 80, 58, 0.0062);
  const oak = paint('timber', 0x4a301e);
  const stoneInlay = paint('ashlar', 0x565c64);
  const calfskin = paint('timber', priHex);
  const calfShine = paint('silk', shadeColorHex(priHex, 1.18));
  const strapHarness = paint('timber', secHex);
  const suedeCuff = paint('silk', shadeColorHex(priHex, 0.82));
  const agedBrass = paint('metal', 0xc9963f);
  const darkIron = paint('metal', 0x3b424c);

  // Carved oak & iron-riveted cobbler display step-plinth uniting both boots (y = 0..10)
  stampBevelPlinth(g, 5, 0, 7, 63, 5, 51, 4, oak);
  stampBevelPlinth(g, 9, 5, 10, 59, 9, 48, 3, stoneInlay);
  relief(g, 16, 2, 51, 36, 3, agedBrass);

  // Draped leather cobbler runner cloth across plinth front-center (`drape`, y = 2..10)
  drape(
    g,
    14,
    9,
    (iu, iv) => [27 + iu, 10 - iv, 47 + Math.min(4, Math.floor(iv * 0.6))],
    (x, y, z) => (y <= 3 ? agedBrass(x, y, z) : strapHarness(x, y, z)),
    MAT_FABRIC
  );
  weldLatestDrape(g, 14, 9, [0, 0, -1], oak, MAT_FABRIC);

  for (const s of [-1, 1]) {
    const bx = 34 + s * 12;

    // Hobnailed dark-iron lugged mountain sole & heel block (y = 9..13, z = 14..45)
    g.box(bx - 5, 9, 14, bx + 5, 13, 23, darkIron, MAT_METAL);
    g.box(bx - 5, 9, 24, bx + 5, 11, 43, darkIron, MAT_METAL);
    g.box(bx - 4, 10, 42, bx + 4, 12, 45, darkIron, MAT_METAL);

    // Contoured chestnut calfskin vamp & reinforced toe cap (y = 12..25, z = 14..45)
    for (let z = 14; z <= 45; z += 1) {
      const t = (z - 14) / 31;
      const halfW = t < 0.72 ? 5.3 : Math.max(2.0, 5.3 * (1 - (t - 0.72) * 1.9));
      const vampTop = t < 0.44 ? 25 : Math.round(25 - (t - 0.44) * 17);
      for (let y = 12; y <= vampTop; y += 1) {
        const yr = (y - 12) / Math.max(1, vampTop - 12);
        const w = halfW * Math.sqrt(Math.max(0.28, 1 - yr * yr * 0.42));
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx += 1) {
          if (Math.abs(dx) > w) continue;
          const isToeCap = t > 0.68;
          g.set(bx + dx, y, z, (isToeCap ? calfShine : calfskin)(bx + dx, y, z));
        }
      }
    }

    // Sturdy mid-calf wayfarer boot shaft (y = 24..68, cz = 20) + cedar boot-tree core
    for (let y = 24; y <= 68; y += 1) {
      const u = (y - 24) / 44;
      const rx = 5.4 + u * 1.5 + Math.sin(u * Math.PI) * 0.9;
      const rz = 5.8 + u * 1.5 + Math.sin(u * Math.PI) * 0.9;
      stampEllipticBand(g, bx, 20, y, y, rx, rz, 3.0, y >= 62 ? suedeCuff : calfskin);
      g.ellipsoid(bx, y, 20, 2.8, 0.8, 3.0, oak);
    }
    // Turned cedar boot-tree handle rising to y = 76
    turnSpindle(g, bx, 20, [[68, 3.2], [73, 2.0], [76, 3.2]], agedBrass, MAT_METAL);

    // Three criss-crossing dark harness-leather straps & 3 chased brass square buckles (`交叉三道皮带铜扣`)
    for (const sy of [29, 43, 57]) {
      stampEllipticBand(g, bx, 20, sy - 2, sy + 2, 7.0, 7.4, 1.8, strapHarness);
      strand(
        g,
        [
          [bx - 6, sy - 4, 26],
          [bx, sy, 28],
          [bx + 6, sy + 4, 26],
        ],
        strapHarness,
        1.2,
        MAT_FABRIC
      );
      g.box(bx + s * 7, sy - 2, 18, bx + s * 8, sy + 2, 23, agedBrass, MAT_METAL);
    }
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 31. c5_wrd_foot_cuffed_brass_buckle_town_shoes
 * Cuffed Brass-Square-Buckled Town Walking Shoes with cedar shoe-trees on walnut showcase riser (`Y >= 60`, single 6-connected!).
 */
function buildCuffedBrassBuckleTownShoes(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x593726, 0xb08b63);
  const g = grid(68, 70, 56, 0.0056);
  const walnut = paint('timber', 0x462b1c);
  const cedar = paint('timber', 0x7c4e32);
  const velvetPad = paint('silk', 0x6e232c);
  const russetLeather = paint('timber', priHex);
  const russetShine = paint('silk', shadeColorHex(priHex, 1.18));
  const fawnSuede = paint('silk', secHex);
  const suedeLight = paint('silk', shadeColorHex(secHex, 1.16));
  const agedBrass = paint('metal', 0xd6a646);
  const darkIron = paint('metal', 0x434b56);

  // Two-tiered Morningstar walnut & crimson-velvet cobbler showcase step-plinth (y = 0..17) uniting both shoes!
  stampBevelPlinth(g, 5, 0, 7, 63, 6, 49, 4, walnut);
  stampBevelPlinth(g, 9, 6, 10, 59, 13, 46, 3, walnut);
  stampBevelPlinth(g, 12, 13, 13, 56, 17, 43, 2, velvetPad);
  relief(g, 17, 8, 46, 34, 3, agedBrass);

  for (const s of [-1, 1]) {
    const bx = 34 + s * 12;

    // Stacked heel & stitched welt walking sole (y = 17..21, z = 15..42)
    g.box(bx - 5, 17, 15, bx + 5, 21, 23, walnut);
    g.box(bx - 5, 17, 24, bx + 5, 19, 41, walnut);

    // Sleek russet-leather low-cut town shoe body (y = 19..33, z = 15..42)
    for (let z = 15; z <= 42; z += 1) {
      const t = (z - 15) / 27;
      const halfW = t < 0.70 ? 5.2 : Math.max(1.8, 5.2 * (1 - (t - 0.70) * 2.0));
      const vampTop = t < 0.48 ? 33 : Math.round(33 - (t - 0.48) * 19);
      for (let y = 19; y <= vampTop; y += 1) {
        const yr = (y - 19) / Math.max(1, vampTop - 19);
        const w = halfW * Math.sqrt(Math.max(0.28, 1 - yr * yr * 0.42));
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx += 1) {
          if (Math.abs(dx) > w) continue;
          g.set(bx + dx, y, z, (t > 0.65 && y >= vampTop - 2 ? russetShine : russetLeather)(bx + dx, y, z));
        }
      }
    }

    // Soft rolled fawn-suede ankle cuff (y = 32..41, cz = 21)
    for (let y = 32; y <= 41; y += 1) {
      const flare = (y - 32) * 0.16;
      stampEllipticBand(g, bx, 21, y, y, 5.8 + flare, 6.2 + flare, 2.5, y >= 39 ? suedeLight : fawnSuede);
    }

    // Flared pleated high leather shoe tongue (`翻折高皮舌`, drape y = 30..48, z = 27..31)
    drape(
      g,
      8,
      18,
      (iu, iv) => {
        const u = (iu / 8) * 2 - 1;
        const v = iv / 18;
        return [
          clampIdx(bx + u * (3.6 + v * 1.2), 4, g.dimX - 5),
          clampIdx(30 + iv, 18, 66),
          clampIdx(28 + v * 3.2 - Math.abs(u) * 0.8, 14, 45),
        ];
      },
      (x, y, z) => (y >= 45 ? suedeLight(x, y, z) : fawnSuede(x, y, z)),
      MAT_FABRIC
    );
    weldLatestDrape(g, 8, 18, [0, 0, -1], russetLeather, MAT_FABRIC);

    // Oversized chased aged-brass square instep buckle (`脚背醒目黄铜大方扣`, z = 29..33)
    g.box(bx - 5, 27, 28, bx + 5, 35, 32, agedBrass, MAT_METAL);
    g.box(bx - 3, 29, 29, bx + 3, 33, 32, russetLeather);
    g.box(bx - 1, 30, 31, bx + 1, 32, 33, darkIron, MAT_METAL);

    // Turned aromatic cedar shoe-tree spindle & brass pull-finial rising inside each shoe to y = 66!
    turnSpindle(g, bx, 21, [[20, 3.5], [42, 3.0], [54, 2.2], [60, 3.2]], cedar);
    turnSpindle(g, bx, 21, [[60, 2.8], [64, 4.0], [67, 1.6]], agedBrass, MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 32. c5_wrd_cloak_clasped_wool_shoulder_capelet
 * Embossed-Clasp Rainproof Wool Shoulder Capelet (`Y >= 62` cells).
 */
function buildClaspedWoolShoulderCapelet(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x2f4d43, 0xa66e38);
  const g = grid(74, 94, 44, 0.0076);
  const walnut = paint('timber', 0x482d1d);
  const pineWool = paint('thatch', priHex);
  const pineDeep = paint('thatch', shadeColorHex(priHex, 0.68));
  const russetTrim = paint('silk', secHex);
  const russetBright = paint('silk', shadeColorHex(secHex, 1.16));
  const veinsilver = paint('metal', 0xc8d6e6);
  const agedBrass = paint('metal', 0xc9963f);

  const cx = 37;
  const cz = 24;

  stampTripodStand(g, cx, cz, 15, 90, 72, 18, walnut, agedBrass);

  // Brisk elbow-length pleated wool shoulder capelet wrapping shoulders & back (`drape`, y = 26..74)
  sculptPleatedCapeDrape(g, {
    cx,
    yTop: 74,
    yBottom: 26,
    uSteps: 54,
    vSteps: 52,
    topHalfW: 18,
    hemHalfW: 29,
    zShoulder: cz - 2,
    zBillow: 9.5,
    wrapDepth: 7.5,
    folds: 7,
    foldAmpTop: 0.7,
    foldAmpHem: 2.3,
    hemDropFn: (u) => Math.round(Math.cos(u * Math.PI * 3.5) * 2),
    outerColorFn: (x, y, z, uEst) => {
      if (y <= 29 || Math.abs(uEst) >= 0.90) return russetTrim(x, y, z);
      if (y === 31) return russetBright(x, y, z);
      return pineWool(x, y, z);
    },
    liningColorFn: pineDeep,
  });

  // Diagonal overlap front shoulder capelet drape & high russet-piped storm collar (y = 62..83)
  drape(
    g,
    30,
    18,
    (iu, iv) => {
      const u = (iu / 30) * 2 - 1;
      const v = iv / 18;
      const slant = Math.round((u + 1) * 3.5);
      return [
        clampIdx(cx + u * (16 - v * 2), 4, g.dimX - 5),
        clampIdx(74 - v * (12 + slant), 20, 88),
        clampIdx(cz + 4 + (1 - u * u) * 4.5 + v * 2.0, 4, g.dimZ - 5),
      ];
    },
    (x, y, z) => (y <= 62 ? russetBright(x, y, z) : pineWool(x, y, z)),
    MAT_FABRIC
  );
  weldLatestDrape(g, 30, 18, [0, 0, -1], pineDeep, MAT_FABRIC);

  for (let deg = -165; deg <= 165; deg += 4) {
    const distFromFront = Math.abs((((deg - 90 + 540) % 360) - 180));
    if (distFromFront < 22) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 8; h += 1) {
      const px = Math.round(cx + Math.cos(rad) * (8.0 + h * 0.2));
      const pz = Math.round(cz + Math.sin(rad) * (6.4 + h * 0.16));
      g.box(px, 74 + h, pz, px + 1, 74 + h, pz + 1, h >= 7 ? russetBright : russetTrim);
    }
  }

  // Twin embossed veinsilver round chest brooches & draped brass throat chain (`圆铜银胸针连链`)
  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 7, 70, cz + 9, 3.0, 3.0, 1.8, veinsilver, MAT_METAL);
    g.ellipsoid(cx + sx * 7, 70, cz + 10, 1.5, 1.5, 1.1, agedBrass, MAT_METAL);
  }
  strand(
    g,
    [
      [cx - 7, 70, cz + 10],
      [cx, 65, cz + 11],
      [cx + 7, 70, cz + 10],
    ],
    agedBrass,
    1.0,
    MAT_METAL
  );

  return finalizeGarment(id, g, ctx);
}

/**
 * 33. c5_wrd_cloak_bedroll_lantern_ranger_pack_cape
 * Bedroll-and-Lantern Strapped Ranger Expedition Cloak — bedroll & brass lantern strictly 6-connected!
 */
function buildBedrollLanternRangerPackCape(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x454f3b, 0xb8a37e);
  const g = grid(78, 128, 48, 0.0086);
  const ashWood = paint('timber', 0x523823);
  const barkCloak = paint('thatch', priHex);
  const barkDeep = paint('thatch', shadeColorHex(priHex, 0.68));
  const oatmealWool = paint('thatch', secHex);
  const bedrollShade = paint('plaster', shadeColorHex(secHex, 0.80));
  const harnessLeather = paint('timber', 0x4f331f);
  const agedBrass = paint('metal', 0xc9963f);
  const darkIron = paint('metal', 0x3e4650);

  const cx = 40;
  const cz = 28;

  stampTripodStand(g, cx, cz, 15, 124, 102, 18, ashWood, agedBrass);

  // Full-length weathered ranger expedition cloak (`drape`, y = 14..103)
  sculptPleatedCapeDrape(g, {
    cx,
    yTop: 103,
    yBottom: 14,
    uSteps: 54,
    vSteps: 82,
    topHalfW: 18,
    hemHalfW: 30,
    zShoulder: cz - 3,
    zBillow: 11.5,
    wrapDepth: 6.4,
    folds: 6,
    foldAmpTop: 0.8,
    foldAmpHem: 2.5,
    outerColorFn: (x, y, z, uEst) =>
      y <= 18 || Math.abs(uEst) >= 0.91 ? barkDeep(x, y, z) : barkCloak(x, y, z),
    liningColorFn: barkDeep,
  });

  // Folded woodland ranger cowl hood & front leather chest harness (y = 102..116)
  for (let tier = 0; tier < 3; tier += 1) {
    const ry = 104 + tier * 3;
    for (let deg = -165; deg <= 165; deg += 5) {
      const distFromFront = Math.abs((((deg - 90 + 540) % 360) - 180));
      if (distFromFront < 24 + tier * 5) continue;
      const rad = (deg * Math.PI) / 180;
      const px = Math.round(cx + Math.cos(rad) * (12.5 - tier * 1.0));
      const pz = Math.round(cz + Math.sin(rad) * (9.0 - tier * 0.6) - 1);
      g.ellipsoid(px, ry, pz, 2.0, 1.8, 2.0, tier === 1 ? barkDeep : barkCloak);
    }
  }
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 13, 104, cz + 2],
        [cx + sx * 8, 96, cz + 7],
        [cx + sx * 12, 92, cz - 8],
      ],
      harnessLeather,
      1.9,
      MAT_FABRIC
    );
  }
  g.box(cx - 8, 95, cz + 7, cx + 8, 97, cz + 9, harnessLeather);
  g.box(cx - 2, 94, cz + 8, cx + 2, 98, cz + 10, agedBrass, MAT_METAL);

  // Horizontally strapped rolled wool bedroll across upper back (`背绑毛毯睡袋卷`, x = cx - 17..cx + 17, y = 89..99, z = cz - 14..cz - 4)
  // Solidly welded directly into the cloak back at z = cz - 5..cz - 3!
  const bcy = 94;
  const bcz = cz - 9;
  for (let x = cx - 17; x <= cx + 17; x += 1) {
    const isStrap = Math.abs(x - (cx - 10)) <= 1 || Math.abs(x - (cx + 10)) <= 1;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dz = -5; dz <= 6; dz += 1) {
        const dist = Math.hypot(dy, Math.min(dz, 4.5));
        if (dist > 5.3) continue;
        // Spiral roll seam visible at both ends
        const isEndSpiral = (x <= cx - 16 || x >= cx + 16) && Math.abs(dist - 2.6) < 0.7;
        const col = isStrap
          ? harnessLeather
          : isEndSpiral
            ? barkDeep
            : dist > 4.2
              ? oatmealWool
              : bedrollShade;
        g.set(x, bcy + dy, bcz + dz, col(x, bcy + dy, bcz + dz));
      }
    }
    if (isStrap && (x === cx - 10 || x === cx + 10)) {
      g.box(x - 1, bcy - 2, bcz - 6, x + 1, bcy + 2, bcz - 5, agedBrass, MAT_METAL);
    }
  }

  // Forged dark-iron side hook bracket welded directly onto left bedroll end & cloak shoulder (`0 DISCONNECTED`!)
  // suspending a sculpted brass-and-amber-glass hooded wind lantern (`黄铜防风提灯`, lx = cx - 21, y = 66..95)
  const lx = cx - 21;
  const lz = bcz;
  g.box(cx - 22, 93, lz - 1, cx - 16, 95, lz + 3, darkIron, MAT_METAL);
  g.box(lx - 1, 88, lz - 1, lx + 1, 94, lz + 1, darkIron, MAT_METAL);
  // Brass hooded lantern roof, 4 corner cage posts, warm glowing amber core, and weighted base
  turnSpindle(g, lx, lz, [[83, 5.2], [86, 3.6], [89, 1.8]], agedBrass, MAT_METAL);
  g.box(lx - 3, 72, lz - 3, lx + 3, 83, lz + 3, 0xffb838, MAT_OPTIC);
  for (const cxOff of [-3, 3]) {
    for (const czOff of [-3, 3]) {
      g.box(lx + cxOff, 71, lz + czOff, lx + cxOff, 83, lz + czOff, darkIron, MAT_METAL);
    }
  }
  turnSpindle(g, lx, lz, [[67, 2.2], [69, 4.4], [72, 4.2]], agedBrass, MAT_METAL);
  // Rigid iron sway-brace welding lantern base into cloak side at y = 70 so zero sway detachment
  g.box(lx + 2, 70, lz, cx - 16, 72, lz + 4, darkIron, MAT_METAL);

  return finalizeGarment(id, g, ctx);
}

/**
 * 34. c5_wrd_waist_alchemist_vial_scroll_utility_belt
 * Alchemist-Vial, Brass-Compass & Wax-Sealed Scroll-Case Utility Belt (`Y >= 60` cells).
 */
function buildAlchemistVialScrollUtilityBelt(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x473325, 0x8f663e);
  const g = grid(64, 70, 48, 0.0056);
  const oak = paint('timber', 0x3e271a);
  const canvasCore = paint('plaster', 0xd6ccb8);
  const umbrageBelt = paint('timber', priHex);
  const tanCase = paint('timber', secHex);
  const tanLight = paint('silk', shadeColorHex(secHex, 1.15));
  const parchment = paint('plaster', 0xf3ead3);
  const waxSeal = paint('glaze', 0xb8222b);
  const agedBrass = paint('metal', 0xc9963f);
  const darkIron = paint('metal', 0x444c56);

  const cx = 32;
  const cz = 24;

  stampWaistDisplayForm(g, cx, cz, 66, 49, 15.2, 11.2, oak, canvasCore, agedBrass);

  // Double-layered umbrage & tan leather expedition utility belt (y = 43..55)
  for (let y = 43; y <= 55; y += 1) {
    const isInnerStrap = y >= 47 && y <= 51;
    stampEllipticBand(g, cx, cz, y, y, isInnerStrap ? 16.2 : 15.6, isInnerStrap ? 12.2 : 11.6, 2.8, isInnerStrap ? tanCase : umbrageBelt);
  }
  g.box(cx - 3, 45, cz + 11, cx + 3, 53, cz + 13, agedBrass, MAT_METAL);
  g.box(cx - 1, 47, cz + 12, cx + 1, 51, cz + 14, darkIron, MAT_METAL);

  // Left-front rack holding 3 tricolor reagent vials (ruby, emerald, sapphire `MAT_OPTIC`, y = 28..44)
  g.box(cx - 15, 39, cz + 7, cx - 5, 43, cz + 13, umbrageBelt);
  const vials = [
    { vx: cx - 13, vz: cz + 11, hex: 0xf04848 },
    { vx: cx - 10, vz: cz + 12, hex: 0x3ce698 },
    { vx: cx - 7, vz: cz + 12, hex: 0x48a8ff },
  ];
  for (const v of vials) {
    g.box(v.vx - 1, 28, v.vz - 1, v.vx + 1, 39, v.vz + 1, v.hex, MAT_OPTIC);
    g.box(v.vx - 1, 40, v.vz - 1, v.vx + 1, 42, v.vz + 1, agedBrass, MAT_METAL);
  }

  // Front-right hinged brass expedition compass (`铜罗盘`, x = cx + 8, y = 34..43, z = cz + 12)
  strand(
    g,
    [
      [cx + 8, 44, cz + 11],
      [cx + 8, 39, cz + 13],
    ],
    agedBrass,
    1.0,
    MAT_METAL
  );
  g.ellipsoid(cx + 8, 36, cz + 13, 3.4, 3.4, 1.6, agedBrass, MAT_METAL);
  g.set(cx + 8, 36, cz + 15, 0x86f0ff, MAT_OPTIC);

  // Left-hip draped oiled-canvas alchemist tool-cloth tab (`drape`, y = 15..43)
  drape(
    g,
    10,
    28,
    (iu, iv) => {
      const u = iu / 10;
      const v = iv / 28;
      const ang = (0.76 + u * 0.32) * Math.PI;
      const rx = 15.6 + v * 2.8;
      const rz = 11.6 + v * 2.0;
      return [
        clampIdx(cx + Math.cos(ang) * rx, 4, g.dimX - 5),
        clampIdx(43 - iv, 6, g.dimY - 5),
        clampIdx(cz + Math.sin(ang) * rz, 4, g.dimZ - 5),
      ];
    },
    (x, y, z) => (y <= 18 ? tanLight(x, y, z) : umbrageBelt(x, y, z)),
    MAT_FABRIC
  );
  weldLatestDrape(g, 10, 28, [1, 0, 0], tanCase, MAT_FABRIC);

  // Right-hip (+X) diagonally slung waterproof tan-leather scroll case with brass end-caps, parchment roll & red wax seal (y = 13..45)
  strand(
    g,
    [
      [cx + 15, 44, cz - 4],
      [cx + 18, 36, cz],
      [cx + 15, 44, cz + 5],
    ],
    umbrageBelt,
    1.5,
    MAT_FABRIC
  );
  for (let s = 0; s <= 26; s += 1) {
    const t = s / 26;
    const sx = cx + 18 + Math.round(t * 2);
    const sy = 41 - s;
    const sz = cz + 5 - Math.round(t * 11);
    const isBrassCap = s <= 2 || s >= 24;
    g.ellipsoid(sx, sy, sz, 2.8, 2.2, 2.8, isBrassCap ? agedBrass : tanCase, isBrassCap ? MAT_METAL : MAT_FABRIC);
  }
  // Protruding rolled parchment scroll top & hanging crimson wax seal ribbon
  g.ellipsoid(cx + 18, 43, cz + 6, 2.1, 2.4, 2.1, parchment);
  g.ellipsoid(cx + 21, 31, cz + 2, 1.8, 2.2, 1.4, waxSeal);

  return finalizeGarment(id, g, ctx);
}

/**
 * 35. c5_wrd_waist_embossed_buckle_brocade_sash
 * Embossed-Brass-Plaque Embroidered Brocade Waist Sash with twin flowing tassel streamers (`Y >= 64` cells).
 */
function buildEmbossedBuckleBrocadeSash(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x2b4570, 0xd4a246);
  const g = grid(62, 74, 48, 0.0056);
  const walnut = paint('timber', 0x43291b);
  const satinCore = paint('plaster', 0xe2d8c5);
  const cobaltBrocade = paint('silk', priHex);
  const cobaltDeep = paint('silk', shadeColorHex(priHex, 0.68));
  const saffronSilk = paint('silk', secHex);
  const saffronBright = paint('silk', shadeColorHex(secHex, 1.18));
  const royalGold = paint('metal', 0xefc050);
  const agedBrass = paint('metal', 0xc49038);
  const silverThread = paint('metal', 0xd6e0ec);

  const cx = 31;
  const cz = 24;

  stampWaistDisplayForm(g, cx, cz, 70, 51, 15.4, 11.4, walnut, satinCore, royalGold);

  // 5-fold pleated wide cobalt brocade ceremonial waist sash (y = 42..60) with gold-and-silver embroidered edges
  for (let y = 42; y <= 60; y += 1) {
    const isGoldBorder = y === 42 || y === 60;
    const isSilverStitch = (y === 44 || y === 58);
    const isFoldValley = (y - 42) % 4 === 2;
    stampEllipticBand(
      g,
      cx,
      cz,
      y,
      y,
      16.0,
      12.0,
      3.0,
      (x, py, z) => {
        if (isGoldBorder) return saffronBright(x, py, z);
        if (isSilverStitch && (x + z) % 2 === 0) return silverThread(x, py, z);
        return isFoldValley ? cobaltDeep(x, py, z) : cobaltBrocade(x, py, z);
      }
    );
  }

  // Grand embossed royal-gold & aged-brass rectangular plaque buckle (`錾花大铜金方扣`, x = cx - 6..cx + 6, y = 44..58)
  g.box(cx - 6, 44, cz + 11, cx + 6, 58, cz + 13, royalGold, MAT_METAL);
  g.box(cx - 4, 46, cz + 12, cx + 4, 56, cz + 14, agedBrass, MAT_METAL);
  g.ellipsoid(cx, 51, cz + 14, 2.4, 2.4, 1.4, royalGold, MAT_METAL);

  // Twin symmetrical flowing brocade hip streamers (`drape`, y = 13..44) with 6-connected golden bell-tassel fringes reaching y = 8!
  for (const side of [-1, 1]) {
    drape(
      g,
      12,
      31,
      (iu, iv) => {
        const u = iu / 12;
        const v = iv / 31;
        const ang = side > 0 ? (-0.12 + u * 0.34) * Math.PI : (0.78 + u * 0.34) * Math.PI;
        const pleat = Math.cos(u * Math.PI * 3) * (0.5 + v * 1.4);
        const rx = 15.6 + v * 4.2 + pleat;
        const rz = 11.6 + v * 2.6;
        return [
          clampIdx(cx + Math.cos(ang) * rx, 3, g.dimX - 4),
          clampIdx(44 - iv, 12, g.dimY - 4),
          clampIdx(cz + Math.sin(ang) * rz, 4, g.dimZ - 5),
        ];
      },
      (x, y, z) => {
        if (y <= 16) return saffronBright(x, y, z);
        if (y <= 19 && (x + z) % 2 === 0) return saffronSilk(x, y, z);
        return cobaltBrocade(x, y, z);
      },
      MAT_FABRIC
    );
    weldLatestDrape(g, 12, 31, [-side, 0, 0], cobaltDeep, MAT_FABRIC);

    // 6-connected golden bell-tassels welded beneath each streamer hem (y = 8..13)
    for (let z = cz - 6; z <= cz + 10; z += 3) {
      for (let x = side > 0 ? cx + 14 : 4; x <= (side > 0 ? g.dimX - 5 : cx - 14); x += 1) {
        if (g.isSolid(x, 13, z)) {
          for (let ty = 12; ty >= 8; ty -= 1) {
            g.set(x, ty, z, (ty === 8 ? royalGold : saffronBright)(x, ty, z), ty === 8 ? MAT_METAL : MAT_FABRIC);
          }
          break;
        }
      }
    }
  }

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * PART 2 V3 REGISTRY & IDEMPOTENT UPGRADE ENTRYPOINT (18 GARMENTS -> 35/35)
 * ========================================================================== */

export const WARDROBE_PART2_SPECS = Object.freeze({
  c2_ward_cloak_greyharbor_storm_oilskin_cape: {
    build: buildGreyharborStormOilskinCape,
    vs: 0.0098,
    span: [47, 110, 23],
  },
  c2_ward_waist_morningstar_signet_rapier_sash: {
    build: buildMorningstarSignetRapierSash,
    vs: 0.0056,
    span: [42, 72, 29],
  },
  c2_ward_waist_mistfen_apothecary_vial_girdle: {
    build: buildMistfenApothecaryVialGirdle,
    vs: 0.0056,
    span: [42, 68, 28],
  },
  c2_ward_waist_steppe_jade_falcon_belt: {
    build: buildSteppeJadeFalconBelt,
    vs: 0.0056,
    span: [39, 68, 29],
  },
  c5_wrd_head_pleated_linen_traveler_hood: {
    build: buildPleatedLinenTravelerHood,
    vs: 0.0058,
    span: [55, 74, 47],
  },
  c5_wrd_head_plumed_felt_tricorn_hat: {
    build: buildPlumedFeltTricornHat,
    vs: 0.0058,
    span: [50, 74, 48],
  },
  c5_wrd_face_brass_half_rim_scholar_spectacles: {
    build: buildBrassHalfRimScholarSpectacles,
    vs: 0.0050,
    span: [49, 66, 33],
  },
  c5_wrd_face_embroidered_dust_bandana_kerchief: {
    build: buildEmbroideredDustBandanaKerchief,
    vs: 0.0052,
    span: [33, 68, 33],
  },
  c5_wrd_upper_pauldron_belted_adventurer_doublet: {
    build: buildPauldronBeltedAdventurerDoublet,
    vs: 0.0080,
    span: [69, 120, 27],
  },
  c5_wrd_upper_innkeeper_embroidered_apron_vest: {
    build: buildInnkeeperEmbroideredApronVest,
    vs: 0.0080,
    span: [69, 120, 30],
  },
  c5_wrd_lower_buckled_knee_riding_breeches: {
    build: buildBuckledKneeRidingBreeches,
    vs: 0.0080,
    span: [39, 112, 25],
  },
  c5_wrd_lower_wrapped_puttee_artisan_trousers: {
    build: buildWrappedPutteeArtisanTrousers,
    vs: 0.0080,
    span: [43, 112, 25],
  },
  c5_wrd_foot_cross_strapped_calfskin_boots: {
    build: buildCrossStrappedCalfskinBoots,
    vs: 0.0062,
    span: [59, 77, 46],
  },
  c5_wrd_foot_cuffed_brass_buckle_town_shoes: {
    build: buildCuffedBrassBuckleTownShoes,
    vs: 0.0056,
    span: [59, 68, 43],
  },
  c5_wrd_cloak_clasped_wool_shoulder_capelet: {
    build: buildClaspedWoolShoulderCapelet,
    vs: 0.0076,
    span: [59, 92, 27],
  },
  c5_wrd_cloak_bedroll_lantern_ranger_pack_cape: {
    build: buildBedrollLanternRangerPackCape,
    vs: 0.0086,
    span: [61, 126, 29],
  },
  c5_wrd_waist_alchemist_vial_scroll_utility_belt: {
    build: buildAlchemistVialScrollUtilityBelt,
    vs: 0.0056,
    span: [41, 68, 29],
  },
  c5_wrd_waist_embossed_buckle_brocade_sash: {
    build: buildEmbossedBuckleBrocadeSash,
    vs: 0.0056,
    span: [44, 72, 29],
  },
});

export function upgradeWardrobePart2Entry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const cfg = WARDROBE_PART2_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
