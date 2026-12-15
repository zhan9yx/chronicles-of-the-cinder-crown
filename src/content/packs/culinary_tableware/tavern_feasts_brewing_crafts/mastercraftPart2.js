/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 06 (Carbon-02):
 * Part 2/2 full-pack completion upgrade for `pack_c7_tavern_feasts_brewing_crafts` (16 items):
 * - 2 Aged Cellar Wines & Crystal Brandy Decanter Sets
 * - 7 Artisan Hearth Breads, Pastries, Custards, Steamed Cakes & Pedestal Sponge Cakes
 * - 4 Aged Cheese Wheels, Carved Ham Stands, Charcuterie Boards & Mezze Tri-Dishes
 * - 3 Gongfu Porcelain Tea Services, Copper Charcoal Wine Warmers & Walnut Table Caddies
 */

import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

/**
 * Sweeps a 6-connected organic volume along `[x, y, z, rx, ry, rz]` control points.
 */
function sweepVol(g, samples, mat, matKey = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.8));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        a[3] + (b[3] - a[3]) * t,
        a[4] + (b[4] - a[4]) * t,
        a[5] + (b[5] - a[5]) * t,
        mat,
        matKey
      );
    }
  }
}

/**
 * Stamps a 6-connected barycentric triangular sheet / pastry wedge / cloth flap between 3 3D points.
 */
function stampTri(g, p0, p1, p2, fillMat, edgeMat, radius = 0.85, matKey = 1) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(6, Math.ceil(Math.max(d01, d02, d12) * 1.75));
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const rem = steps - i;
    for (let j = 0; j <= rem; j += 1) {
      const v = steps === 0 ? 0 : j / steps;
      const w = 1 - u - v;
      const px = p0[0] * w + p1[0] * u + p2[0] * v;
      const py = p0[1] * w + p1[1] * u + p2[1] * v;
      const pz = p0[2] * w + p1[2] * u + p2[2] * v;
      const isEdge = i <= 1 || j <= 1 || i + j >= steps - 1;
      const col = isEdge ? edgeMat : fillMat;
      if (radius <= 0.6) {
        const ix = Math.round(px);
        const iy = Math.round(py);
        const iz = Math.round(pz);
        g.set(ix, iy, iz, typeof col === 'function' ? col(ix, iy, iz) : col, matKey);
      } else {
        g.ellipsoid(px, py, pz, radius, radius, radius, col, matKey);
      }
    }
  }
}

/**
 * Footed rectangular hardwood tray or board grounded at `y = 0` with beveled rim.
 */
function stampTrayBoard(g, x0, x1, z0, z1, hTop, woodMat, rimMat) {
  g.box(x0 + 3, 0, z0 + 2, x0 + 7, 1, z1 - 2, rimMat);
  g.box(x1 - 7, 0, z0 + 2, x1 - 3, 1, z1 - 2, rimMat);
  g.box(x0 + 1, 1, z0 + 1, x1 - 1, hTop, z1 - 1, woodMat);
  g.box(x0, 2, z0 + 1, x1, hTop + 1, z0 + 2, rimMat);
  g.box(x0, 2, z1 - 2, x1, hTop + 1, z1 - 1, rimMat);
  g.box(x0 + 1, 2, z0, x0 + 2, hTop + 1, z1, rimMat);
  g.box(x1 - 2, 2, z0, x1 - 1, hTop + 1, z1, rimMat);
}

/**
 * Hollow round cup, bowl, or ramekin with interior liquid or food fill up to `yFill`.
 */
function stampHollowCup(g, cx, y0, cz, rFoot, rRim, h, wallMat, fillMat = null, fillTopOffset = 1, matKey = 1) {
  lathe(
    g,
    cx,
    cz,
    [
      [y0, rFoot],
      [y0 + Math.round(h * 0.35), (rFoot + rRim) * 0.52],
      [y0 + h, rRim],
    ],
    wallMat,
    matKey
  );
  const ri = Math.ceil(rRim);
  for (let y = y0 + 2; y <= y0 + h; y += 1) {
    const t = (y - y0) / Math.max(1, h);
    const rIn = Math.max(1.0, rFoot + (rRim - rFoot) * t - 1.5);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        if (Math.hypot(dx, dz) <= rIn) {
          const ix = Math.round(cx + dx);
          const iz = Math.round(cz + dz);
          if (fillMat && y <= y0 + h - fillTopOffset) {
            g.set(ix, y, iz, typeof fillMat === 'function' ? fillMat(ix, y, iz) : fillMat);
          } else {
            g.clear(ix, y, iz);
          }
        }
      }
    }
  }
}

// ============================================================================
// 1. c7_tav_tangerine_peel_yellow_wine (陈皮黄酒坛 — 陈皮十年花雕温黄酒锡壶组)
// ============================================================================
export function buildTangerinePeelYellowWine(id, ctx = {}) {
  const g = grid(68, 52, 50, 0.006);
  const purpleBamboo = paint('timber', 0x523528);
  const bambooTrim = paint('timber', 0x362016);
  const strawRing = paint('thatch', 0xc9a858);
  const brownGlaze = paint('glaze', 0x5e341e);
  const redSilk = paint('silk', 0xb82228);
  const mudSeal = paint('ashlar', 0x9c8265);
  const pewterEwer = paint('metal', 0xa8b4c4);
  const celadon = paint('glaze', 0x7ca899);
  const yellowWine = paint('glaze', 0xe09628);
  const tangerinePeel = paint('glaze', 0xd65c1e);
  const gingerThread = paint('endgrain', 0xf7e39c);

  // Purple-bamboo rail serving tray grounded at y = 0..4
  stampTrayBoard(g, 4, 63, 5, 44, 4, purpleBamboo, bambooTrim);

  // Braided straw base ring + brown-glazed Shaoxing yellow wine jar with crimson silk & mud seal (cx = 21, cz = 22, y = 4..46)
  lathe(g, 21, 22, [[4, 10.5], [7, 10.0]], strawRing);
  lathe(
    g,
    21,
    22,
    [
      [6, 8.5],
      [14, 13.0],
      [25, 13.5],
      [32, 9.0],
      [36, 7.5],
    ],
    brownGlaze
  );
  // Draped red silk cloth corners & stamped clay mud seal crowning the jar mouth
  lathe(g, 21, 22, [[33, 9.2], [38, 8.5], [41, 8.0]], redSilk);
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2 + 0.4;
    stampTri(
      g,
      [21 + Math.cos(a) * 6, 37, 22 + Math.sin(a) * 6],
      [21 + Math.cos(a + 0.5) * 8, 34, 22 + Math.sin(a + 0.5) * 8],
      [21 + Math.cos(a + 0.25) * 12, 26, 22 + Math.sin(a + 0.25) * 12],
      redSilk,
      strawRing,
      0.85
    );
  }
  lathe(g, 21, 22, [[40, 7.0], [45, 5.5], [46, 3.2]], mudSeal);

  // Slender high-footed pewter wine-warming ewer (`高足锡执壶`, cx = 46, cz = 19, y = 4..43)
  lathe(
    g,
    46,
    19,
    [
      [4, 5.2],
      [8, 2.8],
      [15, 7.2],
      [25, 6.8],
      [33, 3.2],
      [38, 4.0],
      [42, 1.8],
    ],
    pewterEwer,
    'metal_trim'
  );
  // Curved pewter pouring spout & ear handle
  sweepVol(g, [[41, 20, 19, 1.6, 1.6, 1.6], [35, 30, 19, 1.2, 1.2, 1.2], [33, 35, 19, 0.9, 0.9, 0.9]], pewterEwer, 'metal_trim');
  strand(g, [[51, 34, 19], [57, 31, 19], [57, 19, 19], [52, 17, 19]], pewterEwer, 1.0, 'metal_trim');

  // Two celadon warming cups filled with amber yellow wine + side saucer of aged tangerine peel, plum & ginger shreds
  stampHollowCup(g, 41, 4, 34, 3.2, 5.0, 7, celadon, yellowWine, 2);
  stampHollowCup(g, 53, 4, 34, 3.2, 5.0, 7, celadon, yellowWine, 2);

  stampHollowCup(g, 25, 4, 37, 4.2, 6.2, 4, celadon, tangerinePeel, 1);
  strand(g, [[23, 8, 37], [27, 9, 38]], gingerThread, 0.8);
  g.ellipsoid(25, 8.5, 36, 1.6, 1.4, 1.6, brownGlaze);

  return finish(id, g, ctx);
}

// ============================================================================
// 2. c7_tav_orchard_brandy_decanter (果香白兰地壶 — 果园橡木陈酿白兰地水晶樽组)
// ============================================================================
export function buildOrchardBrandyDecanter(id, ctx = {}) {
  const g = grid(66, 52, 48, 0.0058);
  const walnut = paint('timber', 0x593820);
  const darkWalnut = paint('timber', 0x382212);
  const brass = paint('metal', 0xdea942);
  const crystalFacet = paint('glaze', 0xdcf2fa);
  const cognacAmber = paint('glaze', 0xc96218);
  const cognacGold = paint('glaze', 0xf09c2e);
  const roastedPear = paint('glaze', 0xe6b84c);
  const driedApricot = paint('glaze', 0xd96e24);

  // Walnut tray with low brass gallery rail posts & perimeter bar grounded at y = 0..9
  stampTrayBoard(g, 5, 60, 5, 42, 4, walnut, darkWalnut);
  for (const bx of [7, 32, 58]) {
    for (const bz of [7, 40]) {
      g.box(bx, 4, bz, bx + 1, 9, bz + 1, brass, 'metal_trim');
    }
  }
  strand(g, [[7, 8, 7], [58, 8, 7], [58, 8, 40], [7, 8, 40], [7, 8, 7]], brass, 0.6, 'metal_trim');

  // Square-bellied diamond-faceted crystal decanter filled with deep amber orchard brandy (cx = 21, cz = 23, y = 5..48)
  for (let y = 5; y <= 29; y += 1) {
    const bevel = y < 8 ? 8 - y : y > 25 ? y - 25 : 0;
    const x0 = 12 + bevel;
    const x1 = 30 - bevel;
    const z0 = 14 + bevel;
    const z1 = 32 - bevel;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const isShell = x <= x0 + 1 || x >= x1 - 1 || z <= z0 + 1 || z >= z1 - 1 || y <= 7 || y >= 28;
        if (isShell) {
          const diamond = (x + y + z) % 4 === 0 && y < 23;
          g.set(x, y, z, (diamond ? cognacGold : y < 22 ? cognacAmber : crystalFacet)(x, y, z));
        } else if (y <= 22) {
          g.set(x, y, z, cognacAmber(x, y, z));
        }
      }
    }
  }
  // Collared crystal neck & diamond-cut spire stopper (y = 29..48)
  lathe(g, 21, 23, [[29, 4.2], [35, 3.6], [38, 5.0]], crystalFacet);
  lathe(g, 21, 23, [[33, 4.0], [34, 4.0]], brass, 'metal_trim');
  lathe(g, 21, 23, [[38, 3.2], [43, 5.6], [48, 1.2]], crystalFacet);

  // Two short-stemmed wide-bellied tulip brandy snifters swirling with amber brandy (y = 5..23)
  for (const [sx, sz] of [[42, 18], [50, 29]]) {
    lathe(g, sx, sz, [[5, 4.2], [7, 1.4], [10, 1.4], [14, 6.2], [19, 5.8], [23, 4.4]], crystalFacet);
    stampHollowCup(g, sx, 11, sz, 4.5, 5.2, 11, crystalFacet, cognacAmber, 5);
  }

  // Brass-rimmed saucer of caramelized pear fan slices & dried apricots in front-center (cx = 36, cz = 33)
  stampHollowCup(g, 36, 5, 33, 4.2, 6.2, 3, brass, roastedPear, 1, 'metal_trim');
  g.ellipsoid(35, 8.5, 33, 2.2, 1.4, 1.8, roastedPear);
  g.ellipsoid(38, 8.5, 34, 1.8, 1.4, 1.8, driedApricot);

  return finish(id, g, ctx);
}

// ============================================================================
// 3. c7_tav_walnut_rye_hearth_loaf (核桃黑麦包 — 核桃无花果黑麦炉火长欧包)
// ============================================================================
export function buildWalnutRyeHearthLoaf(id, ctx = {}) {
  const g = grid(70, 30, 48, 0.0058);
  const oakBoard = paint('timber', 0x875a34);
  const darkOak = paint('timber', 0x52341c);
  const ryeCrust = paint('timber', 0x5c381e);
  const flourDust = paint('plaster', 0xede4d0);
  const ryeCrumb = paint('thatch', 0x8c5a32);
  const walnutKernel = paint('endgrain', 0xe8cfa0);
  const driedFig = paint('glaze', 0x7a1f3d);
  const saltedButter = paint('glaze', 0xffe47a);
  const ceramic = paint('glaze', 0xf2eee6);
  const knifeSteel = paint('metal', 0xa6b2c2);

  // Grooved oak bread-cutting board grounded at y = 0..4
  stampTrayBoard(g, 4, 65, 5, 42, 4, oakBoard, darkOak);
  for (let x = 10; x <= 56; x += 4) g.clearBox(x, 4, 9, x + 1, 4, 38);

  const crumbMosaic = (x, y, z) => {
    const h = (x * 7 + y * 5 + z * 3) % 17;
    if (h === 0 || h === 1) return walnutKernel(x, y, z);
    if (h === 5) return driedFig(x, y, z);
    return ryeCrumb(x, y, z);
  };

  // Large rustic oval walnut-fig rye hearth batard loaf on left-center (x = 9..41, z = 12..34, y = 4..24)
  for (let y = 4; y <= 24; y += 1) {
    const v = (y - 4) / 20;
    const profile = Math.sqrt(Math.max(0, 1 - (v * 1.12 - 0.15) ** 2));
    const rx = 16.5 * profile;
    const rz = 11.0 * profile;
    for (let z = 11; z <= 35; z += 1) {
      for (let x = 9; x <= 39; x += 1) {
        const d = Math.hypot((x - 24) / Math.max(1, rx), (z - 23) / Math.max(1, rz));
        if (d > 1.0) continue;
        // Cut vertical right end at x = 36 exposing walnut & fig crumb interior!
        if (x >= 36) {
          g.set(x, y, z, crumbMosaic(x, y, z));
        } else if (d > 0.85 || y >= 22) {
          const slash = Math.abs((x - 22) + (z - 23) * 0.7) < 1.8 || Math.abs((x - 29) + (z - 23) * 0.7) < 1.8;
          const col = y >= 17 && slash ? ryeCrumb : (x * 3 + z * 5 + y) % 5 === 0 && y > 13 ? flourDust : ryeCrust;
          g.set(x, y, z, col(x, y, z));
        } else {
          g.set(x, y, z, crumbMosaic(x, y, z));
        }
      }
    }
  }

  // Three freshly cut thick walnut-fig rye slices shingled leaning to the right (x = 38..53, y = 4..19)
  for (let s = 0; s < 3; s += 1) {
    const sx = 39 + s * 4;
    for (let h = 0; h <= 13; h += 1) {
      const xPos = Math.round(sx + h * 0.32);
      const yPos = 4 + h;
      const halfZ = Math.round(9.5 * Math.sqrt(Math.max(0, 1 - (h / 14.5) ** 2)));
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const isEdge = Math.abs(dz) >= halfZ - 1 || h >= 12;
        const z = 23 + dz;
        g.set(xPos, yPos, z, (isEdge ? ryeCrust : crumbMosaic)(xPos, yPos, z));
        g.set(xPos + 1, yPos, z, (isEdge ? ryeCrust : crumbMosaic)(xPos + 1, yPos, z));
      }
    }
  }

  // White porcelain ramekin of golden salted butter (cx = 57, cz = 16, y = 4..12) + serrated bread knife in front
  stampHollowCup(g, 57, 4, 16, 4.2, 5.5, 7, ceramic, saltedButter, 1);
  sweepVol(g, [[22, 5.5, 38, 1.5, 0.7, 1.6], [47, 5.5, 37, 1.4, 0.7, 1.5]], knifeSteel, 'metal_trim');
  sweepVol(g, [[47, 6.0, 37, 1.6, 1.4, 1.6], [59, 6.5, 36, 1.6, 1.4, 1.6]], darkOak);

  return finish(id, g, ctx);
}

// ============================================================================
// 4. c7_tav_butter_flaky_croissant (黄油牛角酥 — 法式焦糖起酥黄油羊角面包篮)
// ============================================================================
export function buildButterFlakyCroissant(id, ctx = {}) {
  const g = grid(66, 30, 50, 0.0058);
  const rattan = paint('thatch', 0xa67844);
  const rattanRim = paint('timber', 0x6e4a24);
  const checkRed = paint('silk', 0xc9342b);
  const checkCream = paint('silk', 0xf7f0e0);
  const croissantGold = paint('glaze', 0xeb9e2c);
  const croissantAmber = paint('glaze', 0xa85818);
  const butterLayer = paint('endgrain', 0xffdf85);
  const raspberryJam = paint('glaze', 0xb81838);
  const glassJar = paint('glaze', 0xdcf0f5);
  const silverKnife = paint('metal', 0xd4dde8);

  // Woven rattan oval breakfast basket grounded at y = 0..13
  for (let y = 0; y <= 13; y += 1) {
    const rx = 23 + y * 0.48;
    const rz = 16 + y * 0.36;
    for (let z = 5; z <= 45; z += 1) {
      for (let x = 5; x <= 61; x += 1) {
        const d = Math.hypot((x - 33) / rx, (z - 25) / rz);
        if (d > 1.0 || (y >= 4 && d < 0.87)) continue;
        g.set(x, y, z, ((x + y + z) % 4 === 0 || y === 13 ? rattanRim : rattan)(x, y, z));
      }
    }
  }

  // Red-and-cream gingham linen napkin lining the basket & draping out over left/right rims (y -> 21)
  const gingham = (x, y, z) => ((Math.floor(x / 3) + Math.floor((z + y) / 3)) % 2 === 0 ? checkCream(x, y, z) : checkRed(x, y, z));
  g.ellipsoid(33, 5.5, 25, 21.5, 2.2, 15.0, gingham);
  stampTri(g, [9, 12, 18], [9, 12, 32], [3, 20, 25], gingham, checkCream, 0.9);
  stampTri(g, [57, 12, 18], [57, 12, 32], [62, 19, 25], gingham, checkCream, 0.9);

  // Helper to sculpt a multi-layered crescent butter croissant along an arched curve
  const sculptCroissant = (cx, yBase, cz, rotOffset, rArc) => {
    for (let s = -10; s <= 10; s += 1) {
      const u = s / 10;
      const ang = rotOffset + u * 1.35;
      const px = cx + Math.cos(ang) * rArc;
      const pz = cz + Math.sin(ang) * rArc;
      const rad = 4.6 * (1 - 0.62 * u * u);
      const py = yBase + rad * 0.85 + (1 - u * u) * 2.2;
      const band = Math.abs(s) % 3;
      const mat = band === 0 ? croissantAmber : band === 1 ? croissantGold : butterLayer;
      g.ellipsoid(px, py, pz, rad, rad * 0.88, rad, mat);
    }
  };

  // Three golden flaky crescent croissants nestled at varied angles (y = 7..25!)
  sculptCroissant(24, 5.5, 22, 2.6, 8.5);
  sculptCroissant(33, 6.8, 29, -0.5, 8.5);
  sculptCroissant(35, 7.5, 19, 1.1, 8.0);

  // Small glass jar of ruby raspberry jam on right-inside of basket (cx = 48, cz = 27, y = 7..21) + silver butter knife
  stampHollowCup(g, 47, 5, 27, 4.2, 4.8, 13, glassJar, raspberryJam, 2);
  sweepVol(g, [[34, 6, 35, 1.5, 1.0, 1.5], [48, 15, 43, 1.4, 1.1, 1.4]], silverKnife, 'metal_trim');

  return finish(id, g, ctx);
}

// ============================================================================
// 5. c7_tav_blueberry_cream_cheese_pie (蓝莓乳酪派 — 野蓝莓乳酪奶油花边烤派)
// ============================================================================
export function buildBlueberryCreamCheesePie(id, ctx = {}) {
  const g = grid(68, 28, 54, 0.0058);
  const boardWood = paint('timber', 0x7d5330);
  const darkWood = paint('timber', 0x4d301a);
  const whitePorcelain = paint('glaze', 0xf4f2ec);
  const cobaltRim = paint('glaze', 0x26549c);
  const pieCrust = paint('glaze', 0xe39e36);
  const crustRim = paint('timber', 0xb0681e);
  const creamCheese = paint('plaster', 0xfaf7ed);
  const blueberryJam = paint('glaze', 0x3b1c5e);
  const wholeBerry = paint('glaze', 0x57328c);
  const mintLeaf = paint('glaze', 0x45a842);
  const silverSpatula = paint('metal', 0xd6dfe8);

  // Connected linen-inlaid wooden dessert board grounded at y = 0..3 supporting both pie dish & server slice
  stampTrayBoard(g, 4, 63, 6, 47, 3, boardWood, darkWood);

  // Cobalt-rimmed fluted white porcelain round pie dish on left-center (cx = 27, cz = 26, y = 3..12)
  for (let y = 3; y <= 12; y += 1) {
    const r = 15.5 + (y - 3) * 0.45;
    for (let z = 6; z <= 46; z += 1) {
      for (let x = 7; x <= 47; x += 1) {
        const d = Math.hypot(x - 27, z - 26);
        if (d > r || (y >= 6 && d < r - 2.0)) continue;
        g.set(x, y, z, (y >= 11 ? cobaltRim : whitePorcelain)(x, y, z));
      }
    }
  }

  // 7/8ths double-layer cream cheese & wild blueberry lattice pie (missing a 55-degree front-right slice!)
  for (let z = 9; z <= 43; z += 1) {
    for (let x = 10; x <= 44; x += 1) {
      const dx = x - 27;
      const dz = z - 26;
      const d = Math.hypot(dx, dz);
      if (d > 17.8) continue;
      const ang = Math.atan2(dz, dx);
      const inCutWedge = ang > 0.05 && ang < 0.95 && d > 1.5;
      if (inCutWedge) continue;

      if (d > 15.5) {
        // Scalloped fluted golden pastry crust rim (y = 11..15)
        const flute = Math.round(Math.sin(ang * 18) * 0.8);
        for (let y = 10; y <= 14 + flute; y += 1) g.set(x, y, z, crustRim(x, y, z));
      } else {
        // Layered crust base (y=6..7), snowy cream-cheese core (y=8..12), deep-violet blueberry jam & lattice top (y=13..16)
        for (let y = 6; y <= 16; y += 1) {
          let mat = blueberryJam;
          if (y <= 7) mat = pieCrust;
          else if (y <= 12) mat = creamCheese;
          else if (y === 16) {
            const lattice = (x + z) % 6 === 0 || (x - z + 60) % 6 === 0;
            mat = lattice ? pieCrust : blueberryJam;
          }
          g.set(x, y, z, mat(x, y, z));
        }
      }
    }
  }

  // Plump whole wild blueberries & fresh mint crown at center of pie (y = 17..22!)
  for (const [bx, bz] of [[25, 25], [28, 24], [26, 28], [23, 27], [29, 27]]) {
    g.ellipsoid(bx, 17.5, bz, 1.8, 1.6, 1.8, wholeBerry);
  }
  strand(g, [[26, 18, 26], [23, 22, 23]], mintLeaf, 1.0);
  strand(g, [[26, 18, 26], [30, 21, 24]], mintLeaf, 1.0);

  // Cut triangular pie wedge resting atop a silver pie server spatula on front-right (x = 42..60, y = 4..23!)
  stampTri(g, [42, 5, 31], [55, 5, 25], [53, 5, 38], silverSpatula, silverSpatula, 0.8, 'metal_trim');
  sweepVol(g, [[54, 6, 32, 1.3, 1.0, 1.3], [61, 14, 34, 1.5, 1.3, 1.5]], silverSpatula, 'metal_trim');
  for (let y = 6; y <= 15; y += 1) {
    const m = y <= 7 ? pieCrust : y <= 11 ? creamCheese : y === 15 ? pieCrust : blueberryJam;
    stampTri(g, [43, y, 31], [53, y, 27], [52, y, 36], m, y >= 13 ? crustRim : m, 0.75);
  }
  g.ellipsoid(49, 16.5, 31, 1.7, 1.5, 1.7, wholeBerry);

  return finish(id, g, ctx);
}

// ============================================================================
// 6. c7_tav_caramel_baked_custard (焦糖烤布丁 — 脆壳焦糖烤布丁双耳白瓷盅组)
// ============================================================================
export function buildCaramelBakedCustard(id, ctx = {}) {
  const g = grid(66, 28, 48, 0.0058);
  const cherryTray = paint('timber', 0x784428);
  const darkRim = paint('timber', 0x472615);
  const doilyLace = paint('silk', 0xf7f3ea);
  const porcelain = paint('glaze', 0xf2f0eb);
  const custardSilk = paint('glaze', 0xffe680);
  const burntCaramel = paint('glaze', 0x8f3a14);
  const amberSugar = paint('glaze', 0xeb9826);
  const raspberry = paint('glaze', 0xd61e3c);
  const mintLeaf = paint('glaze', 0x46a840);
  const goldSpoon = paint('metal', 0xe6b442);

  // Afternoon-tea cherrywood tray grounded at y = 0..4 + lace doily liner
  stampTrayBoard(g, 4, 61, 5, 42, 4, cherryTray, darkRim);
  drape(g, 46, 26, (u, v) => [10 + u, 5, 11 + v], doilyLace);

  // Two fluted twin-lugged white porcelain creme-brulee ramekins (left cx=21, right cx=45, cz=23, y=5..18)
  const buildRamekin = (cx, cz, hasSpoonInTop) => {
    for (let y = 5; y <= 18; y += 1) {
      const r = 10.0 + (y - 5) * 0.14;
      for (let z = cz - 12; z <= cz + 12; z += 1) {
        for (let x = cx - 12; x <= cx + 12; x += 1) {
          const d = Math.hypot(x - cx, z - cz);
          const ang = Math.atan2(z - cz, x - cx);
          const flute = Math.sin(ang * 16) * 0.45;
          if (d > r + flute) continue;
          if (y <= 7 || d > r - 1.8) {
            g.set(x, y, z, porcelain(x, y, z));
          } else if (y <= 16) {
            g.set(x, y, z, custardSilk(x, y, z));
          } else if (y === 17) {
            // Torch-blistered tiger-spotted amber caramel sugar crust!
            const spot = Math.sin(x * 0.7) + Math.cos(z * 0.75);
            const c = spot > 0.75 ? burntCaramel : spot < -0.85 ? custardSilk : amberSugar;
            g.set(x, y, z, c(x, y, z));
          }
        }
      }
    }
    // Petite porcelain ear handles
    for (const s of [-1, 1]) {
      g.box(cx + s * 11, 14, cz - 2, cx + s * 13, 16, cz + 2, porcelain);
    }
    // Plump ruby raspberry & emerald mint leaf garnish crowning the crackled caramel shell (y -> 23)
    g.ellipsoid(cx - 2, 19.5, cz, 2.4, 2.2, 2.4, raspberry);
    g.ellipsoid(cx + 1.5, 19.0, cz + 1.5, 2.0, 1.8, 2.0, raspberry);
    strand(g, [[cx, 19, cz - 1], [cx + 4, 22, cz - 4]], mintLeaf, 0.95);

    if (hasSpoonInTop) {
      // Gold dessert spoon cracking into the right custard shell (handle rising to y = 26!)
      g.ellipsoid(cx + 2, 18, cz + 1, 2.5, 1.2, 2.0, goldSpoon, 'metal_trim');
      sweepVol(g, [[cx + 3, 18, cz + 2, 1.0, 0.9, 1.0], [cx + 12, 25, cz + 11, 1.0, 0.9, 1.0]], goldSpoon, 'metal_trim');
    }
  };

  buildRamekin(21, 23, false);
  buildRamekin(45, 23, true);
  // Second gold spoon resting on front tray linen
  g.ellipsoid(26, 6.2, 37, 2.6, 1.0, 1.8, goldSpoon, 'metal_trim');
  sweepVol(g, [[28, 6.2, 37, 0.9, 0.8, 0.9], [40, 6.5, 37, 0.9, 0.8, 0.9]], goldSpoon, 'metal_trim');

  return finish(id, g, ctx);
}

// ============================================================================
// 7. c7_tav_sesame_crisp_biscuit_basket (芝麻脆饼篮 — 芝麻椒盐脆烧饼竹编提篮)
// ============================================================================
export function buildSesameCrispBiscuitBasket(id, ctx = {}) {
  const g = grid(66, 44, 50, 0.0058);
  const greenBamboo = paint('timber', 0x8ca658);
  const goldBamboo = paint('thatch', 0xc9a654);
  const rattanDark = paint('timber', 0x6b4b24);
  const oilPaper = paint('silk', 0xf2ead6);
  const biscuitGold = paint('glaze', 0xe39e34);
  const blisterBrown = paint('timber', 0x99551c);
  const whiteSesame = paint('endgrain', 0xfaf5e6);
  const blackSesame = paint('ashlar', 0x292626);
  const celadon = paint('glaze', 0x74a395);
  const braisedDip = paint('glaze', 0x752e1a);

  // Fine woven bamboo low basket grounded at y = 0..14 (cx = 28, cz = 25) + connected front-right coaster lug
  for (let y = 0; y <= 14; y += 1) {
    const r = 17.5 + y * 0.35;
    for (let z = 5; z <= 45; z += 1) {
      for (let x = 6; x <= 50; x += 1) {
        const d = Math.hypot(x - 28, z - 25);
        if (d > r || (y >= 4 && d < r - 2.0)) continue;
        const c = y === 14 ? rattanDark : (x + y + z) % 3 === 0 ? greenBamboo : goldBamboo;
        g.set(x, y, z, c(x, y, z));
      }
    }
  }
  // High arched twin-strip bamboo carrying handle spanning over the basket (y = 13..41!)
  for (let a = 0; a <= 48; a += 1) {
    const th = (a * Math.PI) / 48;
    const hy = 13 + Math.sin(th) * 27;
    const hz = 25 - Math.cos(th) * 20;
    g.ellipsoid(27, hy, hz, 2.2, 1.4, 1.4, a % 6 === 0 ? rattanDark : goldBamboo);
  }

  // Greaseproof paper bed & 5 shingled golden-blistered black-and-white sesame crisp biscuits (y = 5..26)
  g.ellipsoid(28, 6, 25, 16.5, 2.0, 16.5, oilPaper);
  const biscuitMat = (x, y, z) => {
    const h = (x * 11 + y * 7 + z * 5) % 16;
    if (h === 0 || h === 1) return whiteSesame(x, y, z);
    if (h === 5) return blackSesame(x, y, z);
    return (x + y) % 5 === 0 ? blisterBrown(x, y, z) : biscuitGold(x, y, z);
  };
  for (let b = 0; b < 5; b += 1) {
    const bx = 18 + b * 4.8;
    const bz = 25 + (b % 2 ? 2 : -2);
    for (let u = -8; u <= 8; u += 1) {
      for (let v = 0; v <= 16; v += 1) {
        if (Math.hypot(u / 8.2, (v - 8) / 8.5) > 1.0) continue;
        const ix = Math.round(bx + v * 0.35);
        const iy = 7 + v;
        const iz = Math.round(bz + u);
        g.set(ix, iy, iz, biscuitMat(ix, iy, iz));
        g.set(ix + 1, iy, iz, biscuitMat(ix + 1, iy, iz));
      }
    }
  }

  // Connected front-right bamboo coaster platform + celadon braised meat dipping saucer (x = 45..61, z = 25..41, y = 0..10)
  g.box(44, 0, 25, 61, 3, 41, rattanDark);
  g.box(45, 3, 26, 60, 3, 40, greenBamboo);
  stampHollowCup(g, 53, 3, 33, 4.2, 5.8, 6, celadon, braisedDip, 1);

  return finish(id, g, ctx);
}

// ============================================================================
// 8. c7_tav_honey_almond_sponge_cake (蜂蜜杏仁糕 — 蜂蜜烤杏仁片松软海绵蛋糕台)
// ============================================================================
export function buildHoneyAlmondSpongeCake(id, ctx = {}) {
  const g = grid(60, 44, 52, 0.0058);
  const celadonStand = paint('glaze', 0xdde8e2);
  const celadonTrim = paint('glaze', 0x99bfb2);
  const goldenSponge = paint('thatch', 0xebb23b);
  const spongeCrust = paint('glaze', 0xc47a22);
  const honeyCream = paint('plaster', 0xfff8e6);
  const wildHoney = paint('glaze', 0xf7a81b);
  const toastedAlmond = paint('endgrain', 0xf5dfc0);
  const candiedOrange = paint('glaze', 0xff621a);

  // Turned high-footed celadon-white pedestal cake stand grounded at y = 0..17 (cx = 30, cz = 26)
  lathe(
    g,
    30,
    26,
    [
      [0, 14.5],
      [3, 12.5],
      [6, 5.5],
      [11, 4.2],
      [14, 7.5],
      [16, 22.0],
      [17, 22.8],
    ],
    (x, y, z) => (y === 17 || y === 2 ? celadonTrim(x, y, z) : celadonStand(x, y, z))
  );

  // Two-tier fluffy honey sponge cake with whipped cream middle seam (y = 17..36, r = 16.5)
  lathe(
    g,
    30,
    26,
    [
      [17, 16.5],
      [25, 16.5],
      [26, 17.0],
      [28, 17.0],
      [29, 16.3],
      [36, 16.0],
    ],
    (x, y, z) => {
      if (y >= 26 && y <= 28) return honeyCream(x, y, z);
      const d = Math.hypot(x - 30, z - 26);
      return d > 14.8 ? spongeCrust(x, y, z) : goldenSponge(x, y, z);
    }
  );

  // Glossy amber wildflower honey glaze crowning top & dripping in scallops down the upper cake wall!
  lathe(g, 30, 26, [[36, 16.2], [37, 15.8]], wildHoney);
  for (let a = 0; a < 14; a += 1) {
    const th = (a * Math.PI * 2) / 14;
    const dropLen = 3 + (a % 3) * 2;
    strand(
      g,
      [
        [30 + Math.cos(th) * 16.2, 36, 26 + Math.sin(th) * 16.2],
        [30 + Math.cos(th) * 16.3, 36 - dropLen, 26 + Math.sin(th) * 16.3],
      ],
      wildHoney,
      1.0
    );
  }

  // Shingled toasted sliced almonds & candied orange peel cubes across the honey crown (y = 37..41)
  for (let i = 0; i < 32; i += 1) {
    const a = i * 2.399;
    const r = Math.sqrt(i) * 2.55;
    const ax = 30 + Math.cos(a) * r;
    const az = 26 + Math.sin(a) * r;
    const isOrange = i % 5 === 0;
    g.ellipsoid(ax, 38.2, az, isOrange ? 1.4 : 2.1, 1.2, isOrange ? 1.4 : 1.3, isOrange ? candiedOrange : toastedAlmond);
  }

  return finish(id, g, ctx);
}

// ============================================================================
// 9. c7_tav_osmanthus_steamed_rice_cakes (桂花米糕盘 — 金桂松仁蒸白玉米糕小竹屉)
// ============================================================================
export function buildOsmanthusSteamedRiceCakes(id, ctx = {}) {
  const g = grid(66, 36, 54, 0.0058);
  const bambooWall = paint('timber', 0xd4b064);
  const rattanBand = paint('timber', 0x855e28);
  const bambooLeaf = paint('glaze', 0x3b853c);
  const snowRiceCake = paint('plaster', 0xfaf7f0);
  const lotusPaste = paint('glaze', 0xb8844c);
  const osmanthusGold = paint('glaze', 0xffc424);
  const redJujube = paint('glaze', 0xc92626);
  const pineNut = paint('endgrain', 0xf5e8c8);

  // Finely woven round bamboo steamer basket grounded at y = 0..14 (cx = 29, cz = 28)
  for (let y = 0; y <= 14; y += 1) {
    for (let z = 7; z <= 49; z += 1) {
      for (let x = 8; x <= 50; x += 1) {
        const d = Math.hypot(x - 29, z - 28);
        if (d > 20.5) continue;
        if (y >= 9 && y <= 14 && d < 18.5) continue;
        if (y < 7 && d < 18.5 && y > 2) continue;
        const c = y === 3 || y === 8 || y === 13 ? rattanBand : bambooWall;
        g.set(x, y, z, c(x, y, z));
      }
    }
  }
  // Fresh green bamboo-leaf steamer liner at y = 9
  g.ellipsoid(29, 9.5, 28, 18.2, 1.2, 18.2, bambooLeaf);

  // 3x3 nine-grid of snow-white fluffy square steamed rice cakes with lotus-paste seam, golden osmanthus syrup, jujube & pine nuts!
  for (let gx = -1; gx <= 1; gx += 1) {
    for (let gz = -1; gz <= 1; gz += 1) {
      const cx = 29 + gx * 8;
      const cz = 28 + gz * 8;
      g.box(
        cx - 3,
        10,
        cz - 3,
        cx + 3,
        18,
        cz + 3,
        (x, y, z) => (y === 14 ? lotusPaste(x, y, z) : snowRiceCake(x, y, z))
      );
      // Golden osmanthus honey drizzle & red jujube / pine nut crown (y = 19..20)
      g.box(cx - 2, 19, cz - 2, cx + 2, 19, cz + 2, (x, y, z) => ((x + z) % 2 === 0 ? osmanthusGold(x, y, z) : snowRiceCake(x, y, z)));
      g.set(cx, 20, cz, redJujube(cx, 20, cz));
      g.set(cx + 1, 20, cz - 1, pineNut(cx + 1, 20, cz - 1));
    }
  }

  // Woven bamboo steamer lid propped tilted open against the back-right steamer wall (y -> 33!)
  for (let u = -14; u <= 14; u += 1) {
    for (let v = -14; v <= 14; v += 1) {
      const r = Math.hypot(u, v);
      if (r > 14.5) continue;
      const dome = Math.sqrt(Math.max(0, 1 - (r / 15) ** 2)) * 3.0;
      const wx = Math.round(39 + u * 0.62 - v * 0.22);
      const wy = Math.round(20 + v * 0.68 + dome);
      const wz = Math.round(20 + v * 0.55 + u * 0.2);
      g.ellipsoid(wx, wy, wz, 1.1, 1.1, 1.1, r > 12.8 ? rattanBand : bambooWall);
    }
  }

  return finish(id, g, ctx);
}

// ============================================================================
// 10. c7_tav_wax_sealed_aged_cheese_wheel (蜡封陈年酪轮 — 红蜡封皮地窖三年陈硬奶酪轮)
// ============================================================================
export function buildWaxSealedAgedCheeseWheel(id, ctx = {}) {
  const g = grid(68, 32, 52, 0.0058);
  const cellarOak = paint('timber', 0x7a512e);
  const oakBark = paint('timber', 0x4a2f1a);
  const wroughtIron = paint('metal', 0x363d47);
  const crimsonWax = paint('glaze', 0xb81d28);
  const agedPaste = paint('glaze', 0xf2c244);
  const pasteCrystal = paint('endgrain', 0xfff3c4);
  const purpleGrape = paint('glaze', 0x5c2273);
  const vineLeaf = paint('glaze', 0x48993e);
  const forkSteel = paint('metal', 0xc4cfd9);

  // Thick round oak cheese board grounded at y = 0..5 with twin iron side handles
  lathe(g, 34, 26, [[0, 23], [2, 24.5], [5, 24.5]], (x, y, z) => (y <= 1 ? oakBark(x, y, z) : cellarOak(x, y, z)));
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [34 + s * 23, 4, 22],
        [34 + s * 28, 7, 23],
        [34 + s * 28, 7, 29],
        [34 + s * 23, 4, 30],
      ],
      wroughtIron,
      1.2,
      'metal_trim'
    );
  }

  // Crimson-wax-coated 3-year aged cheese wheel (cx = 26, cz = 24, r = 14.5, y = 5..21) with 65-degree wedge carved out!
  for (let y = 5; y <= 21; y += 1) {
    const bevel = y === 5 || y === 21 ? 1.0 : 0;
    const rMax = 14.5 - bevel;
    for (let z = 9; z <= 39; z += 1) {
      for (let x = 11; x <= 41; x += 1) {
        const dx = x - 26;
        const dz = z - 24;
        const d = Math.hypot(dx, dz);
        if (d > rMax) continue;
        const ang = Math.atan2(dz, dx);
        if (ang > -0.15 && ang < 0.95 && d > 1.2) continue;
        const isWax = d > rMax - 1.8 || y <= 6 || y >= 20;
        const pasteCol = (x * 7 + y * 5 + z * 3) % 13 === 0 ? pasteCrystal : agedPaste;
        g.set(x, y, z, (isWax ? crimsonWax : pasteCol)(x, y, z));
      }
    }
  }

  // Cut triangular cheese wedge & tasting cubes in front-right (x = 34..49, z = 28..40, y = 5..16) + upright 2-prong cheese fork (y -> 28!)
  for (let y = 5; y <= 14; y += 1) {
    stampTri(g, [34, y, 31], [47, y, 29], [44, y, 39], agedPaste, y <= 6 ? crimsonWax : agedPaste, 0.8);
  }
  g.box(45, 5, 29, 48, 14, 39, crimsonWax);
  // Two-pronged cheese fork planted upright into the cut wedge
  strand(g, [[41, 13, 33], [43, 21, 35]], forkSteel, 0.8, 'metal_trim');
  strand(g, [[43, 13, 34], [43, 21, 35]], forkSteel, 0.8, 'metal_trim');
  sweepVol(g, [[43, 21, 35, 1.5, 1.5, 1.5], [46, 29, 38, 1.6, 1.6, 1.6]], oakBark);

  // Lush purple grape cluster with green vine stem on back-right of board (x = 41..52, z = 14..25, y = 5..16)
  const grapes = [
    [43, 8, 18], [46, 8, 17], [48, 8, 20], [45, 8, 22], [42, 8, 21],
    [44, 11, 19], [47, 11, 19], [45, 11, 21], [45, 13.5, 19.5],
  ];
  for (const [gx, gy, gz] of grapes) {
    g.ellipsoid(gx, gy, gz, 2.2, 2.1, 2.2, purpleGrape);
  }
  strand(g, [[45, 14, 19], [48, 17, 16]], vineLeaf, 1.0);

  return finish(id, g, ctx);
}

// ============================================================================
// 11. c7_tav_smoked_cured_ham_stand (烟熏火腿木架 — 酒馆吧台锻铁夹架整只风干火腿)
// ============================================================================
export function buildSmokedCuredHamStand(id, ctx = {}) {
  const g = grid(74, 48, 48, 0.006);
  const walnutBase = paint('timber', 0x633e22);
  const darkWalnut = paint('timber', 0x3d2513);
  const wroughtIron = paint('metal', 0x333942);
  const brass = paint('metal', 0xdea842);
  const curedRind = paint('timber', 0x8c451e);
  const rubyHam = paint('glaze', 0xa81e28);
  const fatMarble = paint('endgrain', 0xf7ebd6);
  const blackHoof = paint('ashlar', 0x222024);
  const plateWhite = paint('glaze', 0xf4f2ec);

  // Sturdy walnut carving base grounded at y = 0..5
  stampTrayBoard(g, 5, 68, 7, 40, 5, walnutBase, darkWalnut);

  // Wrought-iron rear clamping arm & brass screw collar (x = 58, z = 22, y = 5..39) + front V-cradle post (x = 17, y = 5..16)
  sweepVol(g, [[60, 5, 22, 2.5, 2.5, 2.5], [58, 35, 22, 2.0, 2.0, 2.0]], wroughtIron, 'metal_trim');
  lathe(g, 57, 22, [[34, 3.8], [38, 3.8]], brass, 'metal_trim');
  sweepVol(g, [[57, 38, 22, 1.1, 1.1, 1.1], [57, 43, 22, 1.5, 1.5, 1.5]], brass, 'metal_trim');
  g.box(15, 5, 19, 19, 16, 25, wroughtIron, 'metal_trim');

  // Whole angled dry-cured dark-amber hind ham leg clamped from hip (x=15, y=17) up to cloven black hoof (x=64, y=43)!
  for (let s = 0; s <= 48; s += 1) {
    const t = s / 48;
    const cx = 14 + t * 50;
    const cy = 18 + t * 24;
    const rx = t < 0.55 ? 6.5 + Math.sin(t * Math.PI * 1.4) * 3.5 : Math.max(1.8, 9.5 * (1 - (t - 0.35) * 1.15));
    const ry = rx * 0.78;
    const rz = rx * 0.85;
    // Carved open horizontal ruby-marbled slicing saddle across upper mid-thigh (t in 0.22..0.60)
    g.ellipsoid(
      cx,
      cy,
      22,
      rx,
      ry,
      rz,
      (x, y, z) => {
        if (t > 0.9) return blackHoof(x, y, z);
        if (t >= 0.20 && t <= 0.62 && y >= cy + 1) {
          return (x + z) % 5 === 0 ? fatMarble(x, y, z) : rubyHam(x, y, z);
        }
        return y >= cy + ry - 1.5 && t < 0.65 ? fatMarble(x, y, z) : curedRind(x, y, z);
      }
    );
  }

  // White porcelain tasting plate underneath holding freshly shaved ruby ham ribbons (cx = 36, cz = 29, y = 5..11) + long carving knife
  stampHollowCup(g, 36, 5, 29, 7.5, 9.5, 3, plateWhite, rubyHam, 1);
  for (let r = -3; r <= 3; r += 2) {
    strand(g, [[33, 9, 29 + r], [36, 10, 30 + r], [39, 9, 28 + r]], (r + 5) % 4 === 0 ? fatMarble : rubyHam, 1.0);
  }
  sweepVol(g, [[16, 6.2, 35, 1.1, 0.6, 1.1], [41, 6.2, 36, 1.0, 0.6, 1.0]], wroughtIron, 'metal_trim');
  sweepVol(g, [[41, 6.6, 36, 1.4, 1.3, 1.4], [52, 7.0, 36, 1.5, 1.4, 1.5]], darkWalnut);

  return finish(id, g, ctx);
}

// ============================================================================
// 12. c7_tav_air_dried_sausage_board (风干香肠拼盘 — 风干香草萨拉米腊肠熟食冷盘)
// ============================================================================
export function buildAirDriedSausageBoard(id, ctx = {}) {
  const g = grid(72, 26, 48, 0.0058);
  const paddleOak = paint('timber', 0x8a5d36);
  const darkOak = paint('timber', 0x54361d);
  const whiteRind = paint('plaster', 0xf2ede4);
  const salamiBurgundy = paint('glaze', 0x852026);
  const chorizoRed = paint('glaze', 0xc93620);
  const fatSpeck = paint('endgrain', 0xfaf2e1);
  const cornichon = paint('glaze', 0x4a9638);
  const grainMustard = paint('glaze', 0xebb834);
  const ceramic = paint('glaze', 0xf2efe8);
  const ryeCracker = paint('thatch', 0x6b4426);

  // Paddle-handled long oak charcuterie board grounded at y = 0..4 with handle lug on +X
  stampTrayBoard(g, 4, 57, 6, 41, 4, paddleOak, darkOak);
  g.box(57, 1, 19, 68, 4, 28, darkOak);
  g.clearBox(63, 1, 22, 65, 4, 25);

  const salamiMosaic = (baseMat) => (x, y, z) => ((x * 5 + y * 3 + z * 7) % 6 === 0 ? fatSpeck(x, y, z) : baseMat(x, y, z));

  // Partially sliced whole white-rinded salami chub angled upward at rear-left (y = 5..19!) for sculptural 3D relief
  sweepVol(
    g,
    [
      [11, 8, 15, 4.2, 4.2, 4.2],
      [25, 12, 16, 4.2, 4.2, 4.2],
    ],
    (x, y, z) => (x >= 23 ? salamiMosaic(salamiBurgundy)(x, y, z) : whiteRind(x, y, z))
  );

  // Two curving shingled rows of bias-cut herb salami & paprika chorizo medallions across the board (y = 5..12)
  for (let i = 0; i < 6; i += 1) {
    g.ellipsoid(14 + i * 4.2, 5.5 + (i % 2) * 0.5, 25, 3.4, 1.8, 2.8, salamiMosaic(salamiBurgundy));
    g.ellipsoid(16 + i * 4.2, 5.4 + ((i + 1) % 2) * 0.5, 33, 3.2, 1.8, 2.6, salamiMosaic(chorizoRed));
  }

  // Dijon grain-mustard ceramic pot with tilted wooden dipper spoon (cx = 47, cz = 17, y = 5..22!)
  stampHollowCup(g, 47, 5, 17, 4.5, 5.8, 10, ceramic, grainMustard, 2);
  sweepVol(g, [[47, 13, 17, 1.1, 1.1, 1.1], [53, 22, 12, 1.0, 1.0, 1.0]], darkOak);

  // Fanned pickled green cornichon gherkins, pearl onions & upright rye crackers on front-right (y = 5..15)
  sweepVol(g, [[42, 5.2, 29, 1.5, 1.4, 1.5], [50, 5.6, 26, 1.3, 1.3, 1.3]], cornichon);
  sweepVol(g, [[43, 5.2, 33, 1.5, 1.4, 1.5], [51, 5.6, 31, 1.3, 1.3, 1.3]], cornichon);
  g.ellipsoid(40, 5.5, 31, 1.8, 1.8, 1.8, whiteRind);
  for (let c = 0; c < 3; c += 1) {
    g.box(46 + c * 3, 5, 34, 47 + c * 3, 14, 39, ryeCracker);
  }

  return finish(id, g, ctx);
}

// ============================================================================
// 13. c7_tav_brined_olive_mezze_dish (盐渍橄榄冷盘 — 盐水青黑橄榄配羊奶酪开胃三联碟)
// ============================================================================
export function buildBrinedOliveMezzeDish(id, ctx = {}) {
  const g = grid(68, 28, 52, 0.0058);
  const oliveWood = paint('timber', 0x825932);
  const terracotta = paint('tile', 0xb85834);
  const whiteGlaze = paint('glaze', 0xf5f2ea);
  const medBlue = paint('glaze', 0x22559c);
  const greenOlive = paint('glaze', 0x6ea832);
  const blackOlive = paint('glaze', 0x261d30);
  const redPepper = paint('glaze', 0xd62e24);
  const sheepFeta = paint('plaster', 0xfaf8f0);
  const herbOil = paint('glaze', 0xe0b22c);
  const rosemary = paint('glaze', 0x3b853a);

  // Rounded olive-wood under-tray grounded at y = 0..4
  lathe(g, 34, 26, [[0, 24], [4, 26]], oliveWood);

  // Connected Mediterranean blue-and-white 3-compartment clover ceramic mezze dish (y = 4..15)
  const bowls = [
    [22, 30], // front-left: green olives
    [46, 30], // front-right: black olives & roasted red pepper
    [34, 16], // back-center: olive-oil marinated sheep feta cubes & rosemary
  ];
  const ceramicRim = (x, y, z) => (y >= 14 ? ((x + z) % 3 === 0 ? medBlue(x, y, z) : whiteGlaze(x, y, z)) : y <= 6 ? terracotta(x, y, z) : whiteGlaze(x, y, z));
  for (const [bx, bz] of bowls) {
    stampHollowCup(g, bx, 4, bz, 8.5, 11.5, 11, ceramicRim, herbOil, 4);
  }
  // Center ceramic bridge uniting the 3 bowls
  g.ellipsoid(34, 9, 25, 5.5, 5.0, 5.5, whiteGlaze);

  // Bowl 1: Plump pimento-stuffed green olives (y = 11..18)
  for (const [ox, oz] of [[19, 28], [24, 28], [21, 33], [25, 32], [22, 30]]) {
    g.ellipsoid(ox, 13.5, oz, 2.4, 2.0, 2.0, greenOlive);
    g.set(ox + 1, 15, oz, redPepper(ox + 1, 15, oz));
  }

  // Bowl 2: Glossy Kalamata black olives & roasted red pepper ribbons (y = 11..18)
  for (const [ox, oz] of [[43, 28], [48, 28], [45, 33], [49, 32]]) {
    g.ellipsoid(ox, 13.5, oz, 2.3, 2.0, 2.0, blackOlive);
  }
  strand(g, [[43, 14, 30], [47, 16, 31], [50, 14, 29]], redPepper, 1.0);

  // Bowl 3: Cubed white sheep feta cheese in golden herb oil + upright rosemary sprig (y -> 24!)
  for (const [fx, fz] of [[31, 14], [36, 14], [33, 18], [37, 18]]) {
    g.box(fx - 1, 11, fz - 1, fx + 2, 16, fz + 2, sheepFeta);
  }
  strand(g, [[34, 13, 16], [36, 24, 13]], rosemary, 0.95);

  // Petite blue-and-white ceramic toothpick cup at front center (cx = 34, cz = 37, y = 4..24!)
  stampHollowCup(g, 34, 4, 37, 3.0, 3.8, 10, medBlue, whiteGlaze, 3);
  strand(g, [[33, 11, 37], [31, 23, 38]], oliveWood, 0.65);
  strand(g, [[35, 11, 37], [37, 24, 36]], oliveWood, 0.65);

  return finish(id, g, ctx);
}

// ============================================================================
// 14. c7_tav_white_porcelain_tea_service (白瓷工夫茶具 — 酒馆醒酒白瓷描金提梁茶具席)
// ============================================================================
export function buildWhitePorcelainTeaService(id, ctx = {}) {
  const g = grid(68, 42, 50, 0.0058);
  const camphorTray = paint('timber', 0x6b4528);
  const trayDark = paint('timber', 0x3d2614);
  const jadeCorner = paint('glaze', 0x3ea37c);
  const whitePorcelain = paint('glaze', 0xf7f5f0);
  const goldTrim = paint('metal', 0xe6b442);
  const oolongTea = paint('glaze', 0xdba02c);
  const celadonCaddy = paint('glaze', 0x7da89a);

  // Jade-cornered carved camphorwood slotted drainage Gongfu tea tray grounded at y = 0..6
  stampTrayBoard(g, 4, 63, 6, 43, 6, camphorTray, trayDark);
  for (const [jx, jz] of [[4, 6], [61, 6], [4, 41], [61, 41]]) {
    g.box(jx, 5, jz, jx + 2, 7, jz + 2, jadeCorner);
  }
  for (let x = 10; x <= 57; x += 4) g.clearBox(x, 6, 11, x + 1, 6, 38);

  // Gold-trimmed white porcelain overhead-beam teapot (`白瓷描金提梁壶`, cx = 20, cz = 22, y = 6..39!)
  lathe(
    g,
    20,
    22,
    [
      [6, 6.8],
      [12, 10.2],
      [19, 9.6],
      [23, 5.8],
      [25, 4.8],
    ],
    (x, y, z) => (y === 23 ? goldTrim(x, y, z) : whitePorcelain(x, y, z))
  );
  g.ellipsoid(20, 26.5, 22, 2.0, 1.8, 2.0, goldTrim, 'metal_trim');
  // Curved porcelain spout (-X) & high arching gilded overhead loop handle (y -> 39)
  sweepVol(g, [[12, 15, 22, 2.0, 2.0, 2.0], [7, 23, 22, 1.1, 1.1, 1.1]], whitePorcelain);
  for (let a = 0; a <= 36; a += 1) {
    const th = (a * Math.PI) / 36;
    g.ellipsoid(20, 21 + Math.sin(th) * 17, 22 - Math.cos(th) * 9, 1.3, 1.3, 1.3, goldTrim, 'metal_trim');
  }

  // Amber-liquor fairness pitcher (`公道杯`, cx = 38, cz = 18, y = 6..21) & celadon tea-leaf caddy (cx = 52, cz = 18, y = 6..25)
  stampHollowCup(g, 38, 6, 18, 4.5, 5.5, 14, whitePorcelain, oolongTea, 3);
  strand(g, [[43, 18, 18], [46, 16, 18], [46, 10, 18], [43, 9, 18]], whitePorcelain, 0.9);

  lathe(g, 53, 18, [[6, 4.8], [13, 6.2], [21, 5.0], [23, 3.8], [25, 4.2]], celadonCaddy);

  // Four delicate white porcelain tasting cups filled with golden oolong tea along the front row (z = 34, y = 6..13)
  for (let c = 0; c < 4; c += 1) {
    stampHollowCup(g, 20 + c * 10, 6, 34, 2.5, 3.8, 6, whitePorcelain, oolongTea, 1);
  }

  return finish(id, g, ctx);
}

// ============================================================================
// 15. c7_tav_red_copper_wine_warmer_set (红铜温酒炉组 — 红铜双耳炭火温酒汤锅配酒提组)
// ============================================================================
export function buildRedCopperWineWarmerSet(id, ctx = {}) {
  const g = grid(68, 50, 50, 0.0058);
  const bluestone = paint('ashlar', 0x454d59);
  const stoneRim = paint('ashlar', 0x2e333b);
  const redCopper = paint('metal', 0xc96334);
  const brass = paint('metal', 0xe3af44);
  const pewterPot = paint('metal', 0xb8c4d4);
  const emberGlow = paint('glaze', 0xff5e1f);
  const hotWater = paint('glaze', 0x8ad6e6);
  const celadon = paint('glaze', 0x78a89a);

  // Bluestone hearth base tray grounded at y = 0..4
  stampTrayBoard(g, 5, 62, 6, 43, 4, bluestone, stoneRim);

  // Hand-riveted tripod red-copper charcoal wine-warming outer cauldron (cx = 26, cz = 24, y = 4..26)
  for (let k = 0; k < 3; k += 1) {
    const a = (k * Math.PI * 2) / 3 + 0.3;
    sweepVol(
      g,
      [
        [26 + Math.cos(a) * 11, 4, 24 + Math.sin(a) * 11, 2.2, 2.0, 2.2],
        [26 + Math.cos(a) * 10, 10, 24 + Math.sin(a) * 10, 2.4, 2.2, 2.4],
      ],
      redCopper,
      'metal_trim'
    );
  }
  lathe(
    g,
    26,
    24,
    [
      [8, 11.5],
      [14, 15.5],
      [22, 16.0],
      [25, 17.2],
    ],
    redCopper,
    'metal_trim'
  );
  // Glowing red charcoal firebox draft window on front of copper brazier (y = 10..13, z = 37..40)
  g.box(22, 10, 22, 30, 13, 39, emberGlow);
  // Twin brass ring handles on sides of copper cauldron & hot water bath at y = 22
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [26 + s * 16, 21, 21],
        [26 + s * 20, 23, 23],
        [26 + s * 20, 23, 26],
        [26 + s * 16, 21, 27],
      ],
      brass,
      1.1,
      'metal_trim'
    );
  }
  lathe(g, 26, 24, [[20, 14.0], [23, 14.0]], hotWater);

  // Slender-necked pewter warming ewer sitting centered inside the hot water bath (y = 20..46!)
  lathe(
    g,
    26,
    24,
    [
      [20, 6.2],
      [28, 7.2],
      [36, 3.2],
      [42, 4.0],
      [46, 1.8],
    ],
    pewterPot,
    'metal_trim'
  );
  sweepVol(g, [[21, 28, 24, 1.5, 1.5, 1.5], [15, 38, 24, 1.0, 1.0, 1.0]], pewterPot, 'metal_trim');
  strand(g, [[31, 40, 24], [36, 37, 24], [36, 27, 24], [32, 26, 24]], pewterPot, 1.0, 'metal_trim');

  // Long-handled copper wine dipper (`打酒铜提子`) hooked onto front-right cauldron rim (y = 22..43)
  lathe(g, 35, 31, [[22, 2.6], [26, 2.8]], redCopper, 'metal_trim');
  sweepVol(g, [[36, 25, 31, 0.9, 0.9, 0.9], [42, 43, 35, 1.0, 1.0, 1.0]], brass, 'metal_trim');

  // Two celadon-lined copper warming cups on right of bluestone tray (y = 4..13)
  stampHollowCup(g, 51, 4, 19, 3.4, 4.8, 8, redCopper, celadon, 1, 'metal_trim');
  stampHollowCup(g, 51, 4, 32, 3.4, 4.8, 8, redCopper, celadon, 1, 'metal_trim');

  return finish(id, g, ctx);
}

// ============================================================================
// 16. c7_tav_walnut_table_condiment_caddy (胡桃木餐台组 — 胡桃木提手酒馆餐桌六味调料提盒)
// ============================================================================
export function buildWalnutTableCondimentCaddy(id, ctx = {}) {
  const g = grid(64, 52, 48, 0.0058);
  const walnutBox = paint('timber', 0x694224);
  const darkWalnut = paint('timber', 0x3f2613);
  const brass = paint('metal', 0xe3af42);
  const oliveGlass = paint('glaze', 0x3b8c4e);
  const vinegarRuby = paint('glaze', 0x9e1f38);
  const porcelain = paint('glaze', 0xf4f1ea);
  const paprikaRed = paint('glaze', 0xd63624);
  const napkinCream = paint('silk', 0xfaf5e8);

  // Compartmented walnut tabletop condiment caddy grounded at y = 0..15 (x = 9..55, z = 8..40)
  g.box(9, 0, 8, 55, 3, 40, darkWalnut);
  for (const z of [8, 24, 40]) g.box(9, 3, z, 55, 15, z + (z === 40 ? -1 : 1), walnutBox);
  for (const x of [9, 32, 46, 55]) g.box(x, 3, 8, x + (x === 55 ? -1 : 1), 15, 40, walnutBox);

  // Central walnut upright partition rising to y = 44 with turned brass T-bar & carrying ring at top (y -> 49!)
  for (let y = 15; y <= 43; y += 1) {
    const taper = Math.round(((y - 15) / 28) * 7);
    g.box(32, y, 12 + taper, 33, y, 36 - taper, darkWalnut);
  }
  sweepVol(g, [[32.5, 43, 18, 1.6, 1.6, 1.6], [32.5, 43, 30, 1.6, 1.6, 1.6]], brass, 'metal_trim');
  strand(g, [[32, 43, 21], [32, 49, 23], [32, 49, 25], [32, 43, 27]], brass, 1.0, 'metal_trim');

  // Bay 1 (back-left, cx = 20, cz = 16): Green-glass olive oil cruet with curved brass spout (y = 3..41)
  lathe(g, 20, 16, [[3, 5.5], [14, 6.2], [24, 5.2], [33, 2.2], [38, 2.6]], oliveGlass);
  sweepVol(g, [[20, 38, 16, 1.8, 1.8, 1.8], [15, 41, 16, 0.9, 0.9, 0.9]], brass, 'metal_trim');

  // Bay 2 (front-left, cx = 20, cz = 32): Ruby-tinted wine-vinegar glass cruet with cork & brass spout (y = 3..37)
  lathe(g, 20, 32, [[3, 5.2], [13, 5.8], [22, 4.8], [30, 2.0], [34, 2.4]], vinegarRuby);
  sweepVol(g, [[20, 34, 32, 1.6, 1.6, 1.6], [15, 37, 32, 0.9, 0.9, 0.9]], brass, 'metal_trim');

  // Bay 3 (back-mid-right, cx = 39, cz = 16): Turned walnut peppercorn grinder mill with brass finial (y = 3..38)
  lathe(g, 39, 16, [[3, 4.6], [16, 4.0], [23, 3.0], [31, 4.4], [35, 3.2]], darkWalnut);
  g.ellipsoid(39, 37, 16, 1.8, 2.0, 1.8, brass, 'metal_trim');

  // Bay 4 (front-mid-right, cx = 39, cz = 32): White porcelain sea-salt shaker & red paprika pot (y = 3..25)
  lathe(g, 37, 30, [[3, 3.4], [18, 3.6], [21, 2.6]], porcelain);
  lathe(g, 42, 35, [[3, 3.2], [21, 3.4], [24, 2.5]], paprikaRed);

  // Side napkin slot (x = 48..53, z = 11..37): Upright folded triangular cream linen table napkins (y = 3..30)
  stampTri(g, [49, 4, 12], [49, 4, 36], [51, 30, 24], napkinCream, napkinCream, 0.95);
  stampTri(g, [52, 4, 14], [52, 4, 34], [53, 27, 24], napkinCream, napkinCream, 0.85);

  return finish(id, g, ctx);
}

// ============================================================================
// Part 2/2 Measured LOD0 Span Registry & Entry Upgrader (16 Assets -> 32/32!)
// ============================================================================

export const PART2_TAVERN_V3_CONFIGS = Object.freeze({
  c7_tav_tangerine_peel_yellow_wine: Object.freeze({ build: buildTangerinePeelYellowWine, vs: 0.006, span: [60, 47, 40] }),
  c7_tav_orchard_brandy_decanter: Object.freeze({ build: buildOrchardBrandyDecanter, vs: 0.0058, span: [56, 49, 38] }),
  c7_tav_walnut_rye_hearth_loaf: Object.freeze({ build: buildWalnutRyeHearthLoaf, vs: 0.0058, span: [62, 25, 38] }),
  c7_tav_butter_flaky_croissant: Object.freeze({ build: buildButterFlakyCroissant, vs: 0.0058, span: [60, 21, 41] }),
  c7_tav_blueberry_cream_cheese_pie: Object.freeze({ build: buildBlueberryCreamCheesePie, vs: 0.0058, span: [60, 24, 42] }),
  c7_tav_caramel_baked_custard: Object.freeze({ build: buildCaramelBakedCustard, vs: 0.0058, span: [58, 26, 38] }),
  c7_tav_sesame_crisp_biscuit_basket: Object.freeze({ build: buildSesameCrispBiscuitBasket, vs: 0.0058, span: [56, 42, 43] }),
  c7_tav_honey_almond_sponge_cake: Object.freeze({ build: buildHoneyAlmondSpongeCake, vs: 0.0058, span: [45, 40, 45] }),
  c7_tav_osmanthus_steamed_rice_cakes: Object.freeze({ build: buildOsmanthusSteamedRiceCakes, vs: 0.0058, span: [41, 33, 41] }),
  c7_tav_wax_sealed_aged_cheese_wheel: Object.freeze({ build: buildWaxSealedAgedCheeseWheel, vs: 0.0058, span: [59, 31, 49] }),
  c7_tav_smoked_cured_ham_stand: Object.freeze({ build: buildSmokedCuredHamStand, vs: 0.006, span: [64, 45, 34] }),
  c7_tav_air_dried_sausage_board: Object.freeze({ build: buildAirDriedSausageBoard, vs: 0.0058, span: [65, 24, 36] }),
  c7_tav_brined_olive_mezze_dish: Object.freeze({ build: buildBrinedOliveMezzeDish, vs: 0.0058, span: [53, 25, 52] }),
  c7_tav_white_porcelain_tea_service: Object.freeze({ build: buildWhitePorcelainTeaService, vs: 0.0058, span: [60, 40, 38] }),
  c7_tav_red_copper_wine_warmer_set: Object.freeze({ build: buildRedCopperWineWarmerSet, vs: 0.0058, span: [58, 47, 38] }),
  c7_tav_walnut_table_condiment_caddy: Object.freeze({ build: buildWalnutTableCondimentCaddy, vs: 0.0058, span: [47, 51, 33] }),
});

export function upgradePart2TavernEntry(entry) {
  const cfg = PART2_TAVERN_V3_CONFIGS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
