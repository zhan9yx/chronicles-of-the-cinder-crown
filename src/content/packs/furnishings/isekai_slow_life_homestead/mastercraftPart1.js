/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 07 (Carbon-02) & V3.2 Polish (W03 Carbon-08):
 * Part 1 / 2 V3 Mastercraft Rework (18 Entries) for `pack_c6_isekai_slow_life_homestead`.
 *
 * Covers 18 slow-life garden trellises, beehives, greenhouses, planters, livestock ranch
 * pens/coops/stands/troughs, lakeside angling docks/creels/racks/tubs, and brewing stills:
 *   1. `c6_home_wisteria_grape_trellis`
 *   2. `c6_home_gabled_wood_beehive`
 *   3. `c6_home_glass_greenhouse`
 *   4. `c6_home_herb_wood_planter`
 *   5. `c6_home_compost_ferment_bin`
 *   6. `c6_home_timber_livestock_pen`
 *   7. `c6_home_sloped_wood_henhouse`
 *   8. `c6_home_wood_milking_stand`
 *   9. `c6_home_hay_feeding_trough`
 *  10. `c6_home_wool_shearing_table`
 *  11. `c6_home_bluestone_water_trough`
 *  12. `c6_home_lakeside_fishing_dock`
 *  13. `c6_home_willow_fish_creel`
 *  14. `c6_home_net_drying_rack`
 *  15. `c6_home_live_fish_tub`
 *  16. `c6_home_mooring_wood_post`
 *  17. `c6_home_brewing_oak_cask`
 *  18. `c6_home_copper_alembic_still`
 */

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
import * as _atFwMod0 from './at2_01_home_brewing_oak_cask.js';
import * as _atFwMod1 from './at2_01_home_compost_ferment_bin.js';
import * as _atFwMod2 from './at2_01_home_copper_alembic_still.js';
import * as _atFwMod3 from './at2_01_home_gabled_wood_beehive.js';
import * as _atFwMod4 from './at2_01_home_glass_greenhouse.js';
import * as _atFwMod5 from './at2_02_home_herb_wood_planter.js';
import * as _atFwMod6 from './at2_02_home_lakeside_fishing_dock.js';
import * as _atFwMod7 from './at2_02_home_live_fish_tub.js';
import * as _atFwMod8 from './at2_02_home_net_drying_rack.js';
import * as _atFwMod9 from './at2_03_home_willow_fish_creel.js';
import * as _atFwMod10 from './at2_03_home_wood_milking_stand.js';
import * as _atFwMod11 from './at2_03_home_wool_shearing_table.js';
import * as _atFwMod12 from './wt_02_bluestone_water_trough.js';
import * as _atFwMod13 from './wt_02_hay_feeding_trough.js';

const MAT_IRON = 'hammered_iron';
const MAT_GLASS = 'translucent_glass';
const MAT_EMBER = 'emissive_ember';

const block4 = (fn) => (x, y, z) => fn((x >> 2) << 2, (y >> 2) << 2, (z >> 2) << 2);
const block8 = (fn) => (x, y, z) => fn((x >> 3) << 3, (y >> 3) << 3, (z >> 3) << 3);
const block16 = (fn) => (x, y, z) => fn((x >> 4) << 4, (y >> 3) << 3, (z >> 4) << 4);

/* ============================================================================
 * Quantized Directional Timber, Masonry, Foliage, Metal & Homestead Painters
 * ========================================================================== */

const M = {
  // Woods, Bark, Bamboo & Wicker
  cedarDark: paint('timber', 0x4e3320),
  cedarWarm: paint('timber', 0x7a5133),
  oakHoney: paint('timber', 0xa47347),
  pineLight: paint('timber', 0xc89d64),
  birchCream: paint('timber', 0xdfd0b2),
  woodEnd: paint('endgrain', 0xbe8e5c),
  redShingle: paint('tile', 0x8e432e),
  shingleDark: paint('tile', 0x5c2e22),
  barkRough: paint('timber', 0x583e29),
  shipTimber: paint('timber', 0x45392e),
  hiveCream: paint('plaster', 0xece3cd),
  hiveSage: paint('plaster', 0x73967c),
  bambooGreen: paint('thatch', 0x679444),
  bambooGold: paint('thatch', 0xc6a059),
  willowWicker: paint('thatch', 0xb38445),
  wickerDark: paint('thatch', 0x855c2c),
  hempRope: paint('thatch', 0xcba96e),
  corkFloat: paint('endgrain', 0xd69f5c),
  leatherTan: paint('silk', 0x8c5630),

  // Stones, Brick, Soil & Water
  bluestone: paint('ashlar', 0x5d6770),
  bluestoneDark: paint('ashlar', 0x414850),
  cobbleGrey: paint('ashlar', 0x7a8088),
  redBrick: paint('ashlar', 0x914836),
  brickMortar: paint('ashlar', 0xb57962),
  soilRich: paint('ashlar', 0x38261a),
  humusBlack: paint('ashlar', 0x261a12),
  gravelPad: paint('ashlar', 0x6e6a61),
  waterDeep: paint('glaze', 0x2c6b78),
  waterAqua: paint('glaze', 0x56a8b8),
  waterFoam: paint('plaster', 0xe6f7fa),
  glassAqua: paint('glaze', 0xaedde6),

  // Metals (Iron, Copper, Brass, Tin)
  castIron: paint('metal', 0x2b2f37),
  wroughtIron: paint('metal', 0x454c58),
  pumpGreen: paint('metal', 0x2d5c47),
  steelBright: paint('metal', 0x9aa4b2),
  tinMilk: paint('metal', 0xc9d2de),
  copperBody: paint('metal', 0xb85e30),
  copperBright: paint('metal', 0xdc824a),
  brassGold: paint('metal', 0xd49e3d),
  brassLight: paint('metal', 0xecc468),

  // Foliage, Blossoms, Crops, Hay & Livestock Goods
  vineTrunk: paint('timber', 0x473323),
  leafDeep: paint('thatch', 0x265c34),
  leafMid: paint('thatch', 0x3e8247),
  leafSun: paint('thatch', 0x65ad52),
  sageHerb: paint('thatch', 0x739e84),
  thymeGold: paint('thatch', 0xc2aa42),
  wisteriaViolet: paint('silk', 0x7b56b0),
  wisteriaLilac: paint('silk', 0xa685d9),
  wisteriaTip: paint('plaster', 0xdac8f5),
  grapePurple: paint('glaze', 0x562369),
  grapeJade: paint('glaze', 0x8fc458),
  lavenderSpike: paint('silk', 0x8657bd),
  tomatoRed: paint('glaze', 0xd63229),
  marigoldGold: paint('glaze', 0xf2ae29),
  autumnLeaf: paint('thatch', 0xc47329),
  strawHay: paint('thatch', 0xdeb654),
  alfalfaGold: paint('thatch', 0xc9a847),
  oatGrain: paint('plaster', 0xe8cf8e),
  honeyAmber: paint('glaze', 0xf0ad24),
  fleeceWhite: paint('plaster', 0xf5f3ec),
  fleeceCream: paint('plaster', 0xe3ddd0),
  milkWhite: paint('plaster', 0xfaf8f2),
  saltPink: paint('glaze', 0xe5989b),
  eggCream: paint('plaster', 0xf4e4c8),
  eggBrown: paint('glaze', 0xc48858),
  terracotta: paint('plaster', 0xb35938),
  fishSilver: paint('scale', 0xaab8c4),
  koiRed: paint('scale', 0xd93b26),
  netTwine: paint('thatch', 0x9e8c6c),
  lifeOrange: paint('silk', 0xe05a28),
  emberOrange: paint('glaze', 0xf57c20),
  emberGold: paint('glaze', 0xffcf48),
};

/* ============================================================================
 * Connectivity & Geometry Helpers
 * ========================================================================== */

function pruneToLargestComponent(g) {
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const comp = new Int32Array(total);
  const queue = new Int32Array(total);
  let bestId = 0;
  let bestCount = 0;
  let curId = 0;

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || comp[i] !== 0) continue;
    curId += 1;
    let head = 0;
    let tail = 0;
    comp[i] = curId;
    queue[tail++] = i;
    while (head < tail) {
      const idx = queue[head++];
      const y = (idx / strideY) | 0;
      const rem = idx - y * strideY;
      const z = (rem / dimX) | 0;
      const x = rem - z * dimX;
      if (x > 0) {
        const n = idx - 1;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (x + 1 < dimX) {
        const n = idx + 1;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (z > 0) {
        const n = idx - dimX;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (z + 1 < dimZ) {
        const n = idx + dimX;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (y > 0) {
        const n = idx - strideY;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (y + 1 < dimY) {
        const n = idx + strideY;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
    }
    if (tail > bestCount) {
      bestCount = tail;
      bestId = curId;
    }
  }

  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && comp[i] !== bestId) {
      cells[i] = 0;
    }
  }
}

function evalColor(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function fillDisc(g, cx, y, cz, rx, rz, color, mat = 1) {
  const iy = Math.round(y);
  if (iy < 0 || iy >= g.dimY) return;
  const x0 = Math.max(0, Math.floor(cx - rx - 0.5));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx + 0.5));
  const z0 = Math.max(0, Math.floor(cz - rz - 0.5));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 0.5));
  const invRx2 = 1 / Math.max(0.25, rx * rx);
  const invRz2 = 1 / Math.max(0.25, rz * rz);
  for (let z = z0; z <= z1; z += 1) {
    const dz2 = (z - cz) * (z - cz) * invRz2;
    for (let x = x0; x <= x1; x += 1) {
      const dx2 = (x - cx) * (x - cx) * invRx2;
      if (dx2 + dz2 <= 1.0) {
        g.set(x, iy, z, evalColor(color, x, iy, z), mat);
      }
    }
  }
}

function latheHollow(g, {
  cx,
  cz,
  profile,
  wall = 2.5,
  floorTopY = 3,
  outerColor,
  innerColor = null,
  rimColor = null,
  bandY = -1,
  bandColor = null,
  mat = 1,
}) {
  const rows = [];
  for (let i = 1; i < profile.length; i += 1) {
    const [yA, rxA, rzA = rxA] = profile[i - 1];
    const [yB, rxB, rzB = rxB] = profile[i];
    const span = Math.max(1, yB - yA);
    const start = i === 1 ? yA : yA + 1;
    for (let y = start; y <= yB; y += 1) {
      const t = (y - yA) / span;
      rows.push([y, rxA + (rxB - rxA) * t, rzA + (rzB - rzA) * t]);
    }
  }
  const topY = rows[rows.length - 1][0];
  for (let idx = 0; idx < rows.length; idx += 1) {
    const [y, rx, rz] = rows[idx];
    if (y < 0 || y >= g.dimY) continue;
    const prevRx = idx > 0 ? rows[idx - 1][1] : rx;
    const prevRz = idx > 0 ? rows[idx - 1][2] : rz;
    const effWallX = Math.max(wall, rx > prevRx ? rx - prevRx + 1.35 : wall);
    const effWallZ = Math.max(wall, rz > prevRz ? rz - prevRz + 1.35 : wall);
    const inRx = Math.max(0, rx - effWallX);
    const inRz = Math.max(0, rz - effWallZ);
    const x0 = Math.max(0, Math.floor(cx - rx - 0.5));
    const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx + 0.5));
    const z0 = Math.max(0, Math.floor(cz - rz - 0.5));
    const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 0.5));

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dOut = ((x - cx) * (x - cx)) / Math.max(0.25, rx * rx) +
          ((z - cz) * (z - cz)) / Math.max(0.25, rz * rz);
        if (dOut > 1.0) continue;
        if (y <= floorTopY || inRx <= 0.6 || inRz <= 0.6) {
          const col = (y === floorTopY && innerColor) ? innerColor : outerColor;
          g.set(x, y, z, evalColor(col, x, y, z), mat);
          continue;
        }
        const dIn = ((x - cx) * (x - cx)) / (inRx * inRx) +
          ((z - cz) * (z - cz)) / (inRz * inRz);
        if (dIn <= 1.0) continue;
        let col = outerColor;
        if (rimColor && y >= topY - 1) col = rimColor;
        else if (bandColor && Math.abs(y - bandY) <= 1) col = bandColor;
        else if (innerColor && dIn < 1.35) col = innerColor;
        g.set(x, y, z, evalColor(col, x, y, z), mat);
      }
    }
  }
}

function sweepLimb(g, pts, color, mat = 1) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 2.1));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const rx = a[3] + (b[3] - a[3]) * t;
      const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
      const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
      g.ellipsoid(x, y, z, rx, ry, rz, color, mat);
    }
  }
}

function sculptFlowerPot(g, cx, y0, cz, r, h, plantCol, bloomCol) {
  latheHollow(g, {
    cx,
    cz,
    profile: [[y0, r * 0.72, r * 0.72], [y0 + h, r, r]],
    wall: 1.8,
    floorTopY: y0 + h - 1,
    outerColor: M.terracotta,
    innerColor: M.soilRich,
    rimColor: M.terracotta,
    mat: 1,
  });
  g.ellipsoid(cx, y0 + h + r * 0.6, cz, r * 1.05, r * 0.85, r * 1.05, plantCol, 1);
  if (bloomCol) {
    g.ellipsoid(cx - 1, y0 + h + r * 1.2, cz + 1, r * 0.45, r * 0.4, r * 0.45, bloomCol, 1);
    g.ellipsoid(cx + 2, y0 + h + r * 1.0, cz - 1, r * 0.4, r * 0.35, r * 0.4, bloomCol, 1);
  }
}

function finalizeHomestead(id, g, ctx, skipPrune = false) {
  if (!skipPrune) pruneToLargestComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 1. c6_home_wisteria_grape_trellis — 紫藤葡萄架 (~2.77m x 2.39m x 2.12m, vs = 0.018m)
 * ========================================================================== */
function buildWisteriaGrapeTrellis(id, ctx) {
  const g = grid(162, 136, 126, 0.018);

  const B = {
    cobbleGrey: block16(M.cobbleGrey),
    bluestone: block16(M.bluestone),
    bluestoneDark: block16(M.bluestoneDark),
    cedarDark: block16(M.cedarDark),
    cedarWarm: block16(M.cedarWarm),
    oakHoney: block16(M.oakHoney),
    vineTrunk: block16(M.vineTrunk),
    leafDeep: block16(M.leafDeep),
    leafMid: block16(M.leafMid),
    leafSun: block16(M.leafSun),
    wisteriaViolet: block16(M.wisteriaViolet),
    wisteriaLilac: block16(M.wisteriaLilac),
    wisteriaTip: block16(M.wisteriaTip),
    grapePurple: block16(M.grapePurple),
    grapeJade: block16(M.grapeJade),
    brassGold: block16(M.brassGold),
    bambooGold: block16(M.bambooGold),
  };

  // LOD1-aligned (2x2x2) flagstone garden terrace pad uniting all 4 pier bases & bench (y = 0..3)
  g.box(8, 0, 8, 153, 3, 117, B.cobbleGrey, 1);
  for (let z = 16; z <= 96; z += 32) {
    for (let x = 16; x <= 128; x += 32) {
      g.box(x, 2, z, x + 23, 3, z + 19, B.bluestone, 1);
    }
  }
  g.box(14, 4, 14, 27, 5, 27, B.leafDeep, 1);
  g.box(134, 4, 98, 147, 5, 111, B.leafDeep, 1);

  // 4 carved bluestone column shoes + mortised cedar posts + 2x2x2-aligned knee braces (y = 4..107)
  const posts = [
    [20, 20, 1, 1],
    [140, 20, -1, 1],
    [20, 104, 1, -1],
    [140, 104, -1, -1],
  ];
  for (const [px, pz, sx, sz] of posts) {
    g.box(px - 6, 4, pz - 6, px + 5, 9, pz + 5, B.bluestoneDark, 1);
    g.box(px - 4, 10, pz - 4, px + 3, 11, pz + 3, B.bluestone, 1);
    g.box(px - 4, 12, pz - 4, px + 3, 107, pz + 3, B.cedarDark, 1);
    g.box(px - 4, 48, pz - 4, px + 3, 49, pz + 3, B.brassGold, MAT_IRON);
    g.box(px - 4, 92, pz - 4, px + 3, 93, pz + 3, B.brassGold, MAT_IRON);
    const bx0 = sx > 0 ? px + 4 : px - 12;
    const bx1 = sx > 0 ? px + 11 : px - 5;
    const bz0 = sz > 0 ? pz + 4 : pz - 12;
    const bz1 = sz > 0 ? pz + 11 : pz - 5;
    g.box(bx0, 98, pz - 2, bx1, 107, pz + 1, B.cedarWarm, 1);
    g.box(px - 2, 98, bz0, px + 1, 107, bz1, B.cedarWarm, 1);
  }

  // Even-aligned stepped arched girders (x = 4..157 -> spanX = 154), cross-rafters (z = 4..121 -> spanZ = 118) & canopy!
  const archBands = [
    [4, 21, 0],
    [22, 43, 4],
    [44, 117, 8],
    [118, 139, 4],
    [140, 157, 0],
  ];
  for (const [x0, x1, a0] of archBands) {
    for (const bz of [20, 104]) {
      g.box(x0, 106 + a0, bz - 4, x1, 111 + a0, bz + 3, B.cedarWarm, 1);
    }
    const c0 = Math.max(12, x0);
    const c1 = Math.min(149, x1);
    if (c0 <= c1) {
      g.box(c0, 116 + a0, 14, c1, 121 + a0, 111, B.leafDeep, 1);
    }
  }
  for (const [rx, a0] of [[18, 0], [34, 4], [54, 8], [80, 8], [106, 8], [126, 4], [142, 0]]) {
    g.box(rx, 112 + a0, 4, rx + 3, 115 + a0, 121, B.cedarDark, 1);
  }

  // Woody wisteria & grapevine trunks climbing NW & SE posts up into canopy
  g.box(24, 4, 18, 27, 107, 21, B.vineTrunk, 1);
  g.box(132, 4, 102, 135, 107, 105, B.vineTrunk, 1);

  // Sun-dappled upper vine foliage tiers reaching exact crown y = 132 (spanY = 133)
  g.box(26, 122, 22, 135, 127, 103, B.leafMid, 1);
  g.box(46, 128, 30, 115, 129, 95, B.leafSun, 1);
  g.box(64, 130, 44, 97, 132, 81, B.leafSun, 1);

  // 12 clean 2x2x2-aligned cascading lilac wisteria blossom racemes & purple/jade grape clusters
  for (const [gx, a0] of [[30, 4], [58, 8], [86, 8], [112, 8]]) {
    for (const gz of [32, 64, 94]) {
      const topY = 115 + a0;
      const isWisteria = ((gx + gz) % 4 === 0);
      if (isWisteria) {
        g.box(gx - 2, topY - 9, gz - 2, gx + 3, topY, gz + 3, B.wisteriaViolet, 1);
        g.box(gx - 2, topY - 17, gz - 2, gx + 1, topY - 10, gz + 1, B.wisteriaLilac, 1);
        g.box(gx, topY - 23, gz, gx + 1, topY - 18, gz + 1, B.wisteriaTip, 1);
      } else {
        const gCol = (gx === 58 || gx === 112) ? B.grapePurple : B.grapeJade;
        g.box(gx - 2, topY - 7, gz - 2, gx + 3, topY, gz + 3, gCol, 1);
        g.box(gx - 2, topY - 13, gz - 2, gx + 1, topY - 8, gz + 1, gCol, 1);
      }
    }
  }

  // Shaded cedar garden bench under rear beam calibrated to seatY = 27 * 0.018 = 0.486m
  for (const lx of [50, 110]) {
    g.box(lx - 2, 4, 28, lx + 1, 25, 43, B.cedarDark, 1);
    g.box(lx - 2, 26, 26, lx + 1, 35, 45, B.cedarWarm, 1);
    g.box(lx - 2, 26, 26, lx + 1, 45, 29, B.cedarDark, 1);
  }
  g.box(48, 24, 28, 113, 26, 43, B.oakHoney, 1);
  g.box(48, 32, 26, 113, 35, 27, B.oakHoney, 1);
  g.box(48, 40, 26, 113, 43, 27, B.oakHoney, 1);

  // Straw garden sun-hat resting on right end of bench seat
  g.box(92, 27, 30, 105, 28, 41, B.bambooGold, 1);
  g.box(94, 29, 32, 103, 30, 39, B.wisteriaViolet, 1);
  g.box(94, 31, 32, 103, 32, 39, B.bambooGold, 1);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 2. c6_home_gabled_wood_beehive — 尖顶木蜂箱 (~1.23m x 1.44m x 1.04m, vs = 0.014m)
 * ========================================================================== */
function buildGabledWoodBeehive(id, ctx) {
  const g = grid(92, 106, 78, 0.014);

  // Flagstone apiary garden base uniting hive stand, flower tubs & smoker basket (y = 0..4)
  g.box(6, 0, 6, 85, 4, 71, M.cobbleGrey, 1);
  g.box(10, 4, 10, 81, 5, 67, M.bluestone, 1);

  // Elevated 4-legged damp-proof cedar beehive stand (cx=44, cz=38, y = 5..28)
  for (const lx of [26, 60]) {
    for (const lz of [22, 52]) {
      g.box(lx, 5, lz, lx + 4, 26, lz + 4, M.cedarDark, 1);
    }
    g.box(lx + 1, 13, 26, lx + 3, 16, 52, M.cedarWarm, 1);
  }
  g.box(23, 26, 19, 67, 29, 60, M.cedarWarm, 1);
  // Sloped front bee alighting landing board (+Z = 60..67) dotted with golden honeybees!
  for (let dz = 0; dz <= 6; dz += 1) {
    g.box(29, 27 - Math.floor(dz * 0.4), 60 + dz, 61, 28 - Math.floor(dz * 0.4), 60 + dz, M.pineLight, 1);
  }
  for (const [bx, bz] of [[36, 63], [45, 61], [53, 64]]) {
    g.box(bx, 28, bz, bx + 2, 29, bz + 1, M.honeyAmber, 1);
    g.set(bx + 1, 29, bz, M.castIron, 1);
  }

  // Painted two-tier wooden beehive boxes (lower cream brood chamber y=30..53, upper sage honey super y=56..77)
  g.box(26, 30, 22, 64, 53, 56, M.hiveCream, 1);
  // Dark recessed bee flight entrance slot at bottom front
  g.clearBox(37, 30, 54, 53, 33, 56);
  g.box(37, 30, 53, 53, 33, 53, M.humusBlack, 1);
  // Queen excluder oak molding & brass corner latches (y = 53..56)
  g.box(24, 53, 20, 66, 56, 58, M.oakHoney, 1);
  g.box(26, 57, 22, 64, 77, 56, M.hiveSage, 1);
  for (const lx of [28, 59]) {
    g.box(lx, 52, 56, lx + 3, 59, 59, M.brassGold, MAT_IRON);
  }
  // Carved side hand-holds & front round upper ventilation hole
  g.clearBox(26, 41, 34, 27, 45, 44);
  g.clearBox(63, 41, 34, 64, 45, 44);
  g.clearBox(26, 65, 34, 27, 69, 44);
  g.clearBox(63, 65, 34, 64, 69, 44);
  fillDisc(g, 45, 68, 57, 3.2, 1.2, M.brassGold, MAT_IRON);

  // Dripping golden-amber honeycomb wax droplets beneath queen excluder & roof eave!
  for (const [hx, hy, drop] of [[34, 53, 4], [38, 53, 6], [52, 77, 5], [56, 77, 7]]) {
    strand(g, [[hx, hy, 57], [hx, hy - drop, 57]], M.honeyAmber, 1.1, 1);
  }

  // Pitched wood-shingle gable roof with overhanging eaves & copper ridge crest (y = 76..102)
  for (let dx = -25; dx <= 25; dx += 1) {
    const ry = 98 - Math.round(Math.abs(dx) * 0.88);
    const col = (Math.abs(dx) % 5 === 0) ? M.shingleDark : M.redShingle;
    g.box(45 + dx, ry, 17, 45 + dx, ry + 3, 61, col, 1);
    // Solid gable end triangles
    if (Math.abs(dx) <= 19) {
      g.box(45 + dx, 77, 22, 45 + dx, ry, 56, M.hiveCream, 1);
    }
  }
  g.box(43, 99, 16, 47, 102, 62, M.copperBright, MAT_IRON);

  // Left companion: blooming marigold & lavender flower planter pots attracting bees
  sculptFlowerPot(g, 15, 5, 48, 7.5, 11, M.leafMid, M.marigoldGold);
  sculptFlowerPot(g, 15, 5, 26, 7.0, 10, M.sageHerb, M.lavenderSpike);

  // Right companion: woven willow beekeeper basket + copper bellows smoker + terracotta honey jar
  latheHollow(g, {
    cx: 75,
    cz: 46,
    profile: [[5, 7.5, 7.5], [16, 9.5, 9.5]],
    wall: 2.0,
    floorTopY: 8,
    outerColor: M.willowWicker,
    innerColor: M.bambooGold,
    mat: 1,
  });
  // Copper bee smoker with conical nozzle & leather bellows
  lathe(g, 74, 45, [[9, 4.2], [20, 4.2], [25, 1.6]], M.copperBody, MAT_IRON);
  g.box(78, 10, 43, 82, 19, 48, M.leatherTan, 1);
  // Sealed honey jar beside stand
  lathe(g, 74, 24, [[5, 5.2], [13, 6.5], [18, 4.8]], M.terracotta, 1);
  lathe(g, 74, 24, [[18, 5.5], [20, 5.0]], M.honeyAmber, 1);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 3. c6_home_glass_greenhouse — 玻璃花房 (~2.93m x 2.51m x 2.13m, vs = 0.019m)
 * ========================================================================== */
function buildGlassGreenhouse(id, ctx) {
  const g = grid(166, 134, 124, 0.019);

  const B = {
    cobbleGrey: block16(M.cobbleGrey),
    redBrick: block16(M.redBrick),
    bluestone: block16(M.bluestone),
    pumpGreen: block16(M.pumpGreen),
    glassAqua: block16(M.glassAqua),
    brassGold: block16(M.brassGold),
    brassLight: block16(M.brassLight),
    cedarWarm: block16(M.cedarWarm),
    oakHoney: block16(M.oakHoney),
    terracotta: block16(M.terracotta),
    leafMid: block16(M.leafMid),
    leafSun: block16(M.leafSun),
    leafDeep: block16(M.leafDeep),
    sageHerb: block16(M.sageHerb),
    tomatoRed: block16(M.tomatoRed),
    marigoldGold: block16(M.marigoldGold),
    wisteriaLilac: block16(M.wisteriaLilac),
    bambooGold: block16(M.bambooGold),
    willowWicker: block16(M.willowWicker),
  };

  // LOD1-aligned (2x2x2) stone floor slab (x = 6..159 -> 154, z = 6..117 -> 112, y = 0..3)
  g.box(6, 0, 6, 159, 3, 117, B.cobbleGrey, 1);

  // Even-aligned red-brick dwarf foundation walls (y = 4..25) & bluestone sill coping (y = 26..27)
  g.box(8, 4, 8, 157, 25, 13, B.redBrick, 1);
  g.box(8, 4, 8, 13, 25, 113, B.redBrick, 1);
  g.box(152, 4, 8, 157, 25, 113, B.redBrick, 1);
  g.box(8, 4, 108, 65, 25, 113, B.redBrick, 1);
  g.box(100, 4, 108, 157, 25, 113, B.redBrick, 1);

  g.box(8, 26, 8, 157, 27, 15, B.bluestone, 1);
  g.box(8, 26, 14, 15, 27, 113, B.bluestone, 1);
  g.box(150, 26, 14, 157, 27, 113, B.bluestone, 1);
  g.box(8, 26, 106, 65, 27, 113, B.bluestone, 1);
  g.box(100, 26, 106, 157, 27, 113, B.bluestone, 1);

  // Translucent aqua-celadon glass wall panes (`MAT_GLASS`, y = 28..83, aligned on 2-voxel planes)
  g.box(12, 28, 10, 153, 83, 11, B.glassAqua, MAT_GLASS);
  g.box(10, 28, 12, 11, 83, 109, B.glassAqua, MAT_GLASS);
  g.box(154, 28, 12, 155, 83, 109, B.glassAqua, MAT_GLASS);
  g.box(12, 28, 110, 63, 83, 111, B.glassAqua, MAT_GLASS);
  g.box(102, 28, 110, 153, 83, 111, B.glassAqua, MAT_GLASS);
  g.box(66, 72, 110, 99, 83, 111, B.glassAqua, MAT_GLASS);

  // Painted forest-green cast-iron vertical mullions, transom bar & eave ring (even coordinates!)
  for (const px of [8, 38, 64, 100, 126, 154]) {
    g.box(px, 28, 8, px + 3, 85, 11, B.pumpGreen, MAT_IRON);
    g.box(px, 28, 110, px + 3, 85, 113, B.pumpGreen, MAT_IRON);
  }
  for (const pz of [36, 60, 84]) {
    g.box(8, 28, pz, 11, 85, pz + 3, B.pumpGreen, MAT_IRON);
    g.box(154, 28, pz, 157, 85, pz + 3, B.pumpGreen, MAT_IRON);
  }
  g.box(64, 70, 110, 101, 71, 113, B.pumpGreen, MAT_IRON);
  g.box(8, 84, 8, 157, 87, 11, B.pumpGreen, MAT_IRON);
  g.box(8, 84, 110, 157, 87, 113, B.pumpGreen, MAT_IRON);
  g.box(8, 84, 12, 11, 87, 109, B.pumpGreen, MAT_IRON);
  g.box(154, 84, 12, 157, 87, 109, B.pumpGreen, MAT_IRON);

  // 2x2x2-aligned lapped skylight roof courses (9 courses of 6 cells in Z, 4 cells in Y: y = 88..123)
  const ribRanges = [[8, 11], [38, 41], [66, 69], [96, 99], [126, 129], [154, 157]];
  for (let band = 0; band < 9; band += 1) {
    const d0 = band * 6;
    const d1 = Math.min(53, d0 + 5);
    const ry = 120 - band * 4;
    const yTop = ry + 3;
    for (const sgn of [-1, 1]) {
      const zA = sgn < 0 ? 60 - d1 : 60 + d0;
      const zB = sgn < 0 ? 60 - d0 : 60 + d1;
      if (sgn > 0 && band >= 2 && band <= 4) {
        g.box(12, ry, zA, 99, yTop, zB, B.glassAqua, MAT_GLASS);
        g.box(126, ry, zA, 153, yTop, zB, B.glassAqua, MAT_GLASS);
      } else {
        g.box(12, ry, zA, 153, yTop, zB, B.glassAqua, MAT_GLASS);
      }
      for (const [rx0, rx1] of ribRanges) {
        g.box(rx0, ry, zA, rx1, yTop, zB, B.pumpGreen, MAT_IRON);
      }
      if (d1 <= 49 && ry > 88) {
        g.box(10, 88, zA, 11, ry - 1, zB, B.glassAqua, MAT_GLASS);
        g.box(154, 88, zA, 155, ry - 1, zB, B.glassAqua, MAT_GLASS);
      }
    }
  }
  // Propped-open skylight vent sash above front-right roof bay (x=98..127, z=72..89)
  for (let s = 0; s < 3; s += 1) {
    const sz0 = 72 + s * 6;
    const sz1 = sz0 + 5;
    const sy = 116 - s * 2;
    g.box(100, sy, sz0, 125, sy + 1, sz1, B.glassAqua, MAT_GLASS);
    g.box(98, sy, sz0, 99, sy + 1, sz1, B.pumpGreen, MAT_IRON);
    g.box(126, sy, sz0, 127, sy + 1, sz1, B.pumpGreen, MAT_IRON);
  }
  g.box(112, 106, 88, 113, 113, 89, B.brassGold, MAT_IRON);

  // Cresting ridge beam & brass finials (reaching exact y = 131 -> spanY = 132)
  g.box(6, 124, 58, 159, 127, 63, B.pumpGreen, MAT_IRON);
  for (let fx = 12; fx <= 152; fx += 28) {
    g.box(fx, 128, 60, fx + 3, 131, 61, B.brassGold, MAT_IRON);
  }

  // Interior two-tier cedar nursery benches along West & East walls (top y = 48 -> surfaceTopY = 0.931m)
  g.box(16, 4, 18, 45, 33, 97, B.cedarWarm, 1);
  g.clearBox(20, 4, 22, 45, 29, 93);
  g.box(16, 34, 18, 31, 48, 97, B.oakHoney, 1);

  g.box(120, 4, 18, 149, 33, 97, B.cedarWarm, 1);
  g.clearBox(120, 4, 22, 145, 29, 93);
  g.box(133, 34, 18, 149, 48, 97, B.oakHoney, 1);

  const putPot = (cx, y0, cz, plantCol, bloomCol) => {
    g.box(cx - 2, y0, cz - 2, cx + 3, y0 + 5, cz + 3, B.terracotta, 1);
    g.box(cx - 4, y0 + 6, cz - 4, cx + 3, y0 + 11, cz + 3, plantCol, 1);
    g.box(cx - 2, y0 + 12, cz - 2, cx + 1, y0 + 15, cz + 1, bloomCol, 1);
  };

  for (const pz of [28, 52, 76]) {
    putPot(24, 49, pz, B.leafMid, B.tomatoRed);
    g.box(24, 56, pz, 25, 75, pz + 1, B.bambooGold, 1);
    g.box(20, 68, pz - 2, 27, 73, pz + 3, B.leafSun, 1);
    putPot(38, 34, pz + 6, B.sageHerb, B.marigoldGold);
    putPot(126, 34, pz + 6, B.leafSun, B.tomatoRed);
  }
  for (const pz of [26, 46]) {
    putPot(142, 49, pz, B.leafDeep, B.wisteriaLilac);
  }
  // Bare potting-bench workspace on East upper bench (surfaceTopY = 49 * 0.019 = 0.931m)
  g.clearBox(134, 49, 60, 148, 66, 95);

  // Burlap potting-soil sack under bench & brass watering can in doorway aisle
  g.box(126, 4, 34, 141, 17, 51, B.willowWicker, 1);
  g.box(104, 4, 86, 111, 15, 93, B.brassGold, MAT_IRON);
  g.box(96, 10, 88, 103, 15, 91, B.brassLight, MAT_IRON);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 4. c6_home_herb_wood_planter — 香草木花箱 (~1.22m x 1.04m x 0.76m, vs = 0.014m)
 * ========================================================================== */
function buildHerbWoodPlanter(id, ctx) {
  const g = grid(102, 74, 66, 0.014);

  // Heavy mortised cedar frame legs & slatted lower pot shelf (y = 0..50)
  const legXs = [8, 90];
  const legZs = [8, 26, 42, 56];
  for (const lx of legXs) {
    for (const lz of legZs) {
      const topY = lz <= 26 ? 50 : (lz <= 42 ? 36 : 22);
      g.box(lx, 0, lz, lx + 4, topY, lz + 4, M.cedarDark, 1);
    }
    g.box(lx + 1, 7, 10, lx + 3, 10, 58, M.cedarWarm, 1);
  }
  for (let sx = 12; sx <= 88; sx += 7) {
    g.box(sx, 9, 12, sx + 4, 10, 54, M.oakHoney, 1);
  }

  // Three stepped iron-strapped cedar herb troughs (front right end fitted with bare cedar sorting deck!)
  const tiers = [
    { z0: 42, z1: 59, y0: 14, y1: 26, herbs: [['thyme', 16, 44], ['mint', 48, 72]] },
    { z0: 25, z1: 43, y0: 27, y1: 39, herbs: [['rosemary', 16, 50], ['sage', 52, 86]] },
    { z0: 8, z1: 26, y0: 40, y1: 52, herbs: [['lavender', 16, 86]] },
  ];
  for (const T of tiers) {
    g.box(8, T.y0, T.z0, 94, T.y1, T.z1, M.cedarWarm, 1);
    for (const ix of [8, 49, 91]) {
      g.box(ix, T.y0 + 1, T.z0 - 1, ix + 3, T.y1 - 1, T.z1 + 1, M.wroughtIron, MAT_IRON);
    }
    g.box(12, T.y0 + 3, T.z0 + 3, 90, T.y1 - 1, T.z1 - 3, M.soilRich, 1);

    for (const [kind, hx0, hx1] of T.herbs) {
      const cz = Math.round((T.z0 + T.z1) * 0.5);
      for (let hx = hx0 + 3; hx <= hx1 - 3; hx += 6) {
        if (kind === 'lavender') {
          g.ellipsoid(hx, T.y1 + 3, cz, 4.2, 4.0, 4.5, M.sageHerb, 1);
          for (const ox of [-2, 0, 2]) {
            strand(g, [[hx + ox, T.y1 + 5, cz], [hx + ox * 1.4, T.y1 + 17 + (hx % 4), cz + ox]], M.lavenderSpike, 1.3, 1);
          }
        } else if (kind === 'rosemary') {
          for (const [ox, oz] of [[-2, -2], [2, 1], [0, 3]]) {
            strand(g, [[hx, T.y1, cz], [hx + ox * 1.5, T.y1 + 14 + (hx % 3), cz + oz]], M.leafDeep, 1.5, 1);
          }
        } else if (kind === 'mint') {
          g.ellipsoid(hx, T.y1 + 4, cz, 4.8, 4.5, 4.8, M.leafSun, 1);
          g.ellipsoid(hx + 1, T.y1 + 7, cz - 1, 3.2, 2.5, 3.2, M.leafMid, 1);
        } else if (kind === 'sage') {
          g.ellipsoid(hx, T.y1 + 4, cz, 4.6, 4.2, 4.6, M.sageHerb, 1);
        } else {
          g.ellipsoid(hx, T.y1 + 3, cz, 4.8, 3.2, 4.6, M.thymeGold, 1);
        }
      }
      const mx = Math.round((hx0 + hx1) * 0.5);
      g.box(mx, T.y1 - 1, T.z1 - 5, mx + 1, T.y1 + 8, T.z1 - 4, M.pineLight, 1);
      g.box(mx - 3, T.y1 + 5, T.z1 - 5, mx + 4, T.y1 + 10, T.z1 - 4, M.birchCream, 1);
    }
  }

  // Fitted flush oak herb-snipping board on front-right bay (y = 25..26 -> surfaceTopY = 27 * 0.014 = 0.378m)
  g.box(74, 24, 44, 92, 26, 58, M.oakHoney, 1);
  g.clearBox(75, 27, 45, 91, 47, 58);

  // Steel-blade garden hand trowel parked left of cutting board + copper watering can & pot on lower shelf
  strand(g, [[64, 25, 51], [68, 33, 55]], M.steelBright, 1.4, MAT_IRON);
  strand(g, [[68, 33, 55], [71, 38, 58]], M.oakHoney, 1.5, 1);
  lathe(g, 30, 32, [[11, 5.5], [21, 5.0]], M.copperBody, MAT_IRON);
  strand(g, [[25, 14, 32], [18, 22, 32]], M.copperBright, 1.1, MAT_IRON);
  sculptFlowerPot(g, 66, 11, 32, 5.5, 8, M.leafMid, null);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 5. c6_home_compost_ferment_bin — 堆肥发酵箱 (~1.56m x 1.12m x 1.05m, vs = 0.015m)
 * ========================================================================== */
function buildCompostFermentBin(id, ctx) {
  const g = grid(108, 78, 74, 0.015);

  // Flagstone & packed-earth work apron beneath both compost bays & leaning pitchfork (y = 0..3)
  g.box(6, 0, 8, 101, 3, 66, M.gravelPad, 1);

  // 6 heavy corner & center pine posts with forged-iron corner brackets (x=10, 50, 90; z=12, 54; y=3..54)
  for (const px of [10, 50, 90]) {
    for (const pz of [12, 52]) {
      g.box(px, 3, pz, px + 5, 54, pz + 5, M.cedarDark, 1);
      g.box(px - 1, 5, pz - 1, px + 6, 9, pz + 6, M.wroughtIron, MAT_IRON);
      g.box(px - 1, 48, pz - 1, px + 6, 52, pz + 6, M.wroughtIron, MAT_IRON);
    }
  }

  // Ventilated horizontal pine slats with 2-cell air gaps on rear, outer sides, center divider & left front!
  for (let sy = 6; sy <= 48; sy += 7) {
    // Rear wall across both bays
    g.box(15, sy, 13, 90, sy + 4, 15, M.oakHoney, 1);
    // Left, center, and right walls
    g.box(11, sy, 15, 13, sy + 4, 52, M.oakHoney, 1);
    g.box(51, sy, 15, 54, sy + 4, 52, M.cedarWarm, 1);
    g.box(92, sy, 15, 94, sy + 4, 52, M.oakHoney, 1);
    // Front wall: full height on Bay 1 (left, x=15..50), removable lower slats pulled open on Bay 2 (right, only top 2 slats in groove)
    g.box(15, sy, 53, 50, sy + 4, 55, M.pineLight, 1);
    if (sy >= 34) {
      g.box(55, sy, 53, 90, sy + 4, 55, M.pineLight, 1);
    }
  }

  // Bay 1 (Left, x=14..50): Heaped golden-brown autumn leaves, green garden clippings & fruit peels (y = 4..53)
  for (let z = 16; z <= 51; z += 1) {
    for (let x = 14; x <= 50; x += 1) {
      const dome = Math.round(46 + Math.sin(((x - 14) / 36) * Math.PI) * Math.sin(((z - 16) / 35) * Math.PI) * 8);
      for (let y = 4; y <= dome; y += 1) {
        const top = y >= dome - 2;
        const h = (x * 7 + z * 11 + y * 3) % 9;
        const col = !top
          ? M.soilRich
          : h <= 3
            ? M.autumnLeaf
            : h <= 5
              ? M.strawHay
              : h <= 7
                ? M.leafMid
                : M.tomatoRed;
        g.set(x, y, z, evalColor(col, x, y, z), 1);
      }
    }
  }

  // Hinged plank rain-lid over Bay 1 propped half-open at ~38 deg (reaching y = 74!)
  for (let u = 0; u <= 40; u += 1) {
    const lz = Math.round(12 + u * 0.78);
    const ly = Math.round(54 + u * 0.5);
    g.box(9, ly, lz, 53, ly + 2, lz + 1, (u % 8 === 0) ? M.cedarDark : M.cedarWarm, 1);
  }
  strand(g, [[13, 52, 46], [13, 68, 36]], M.wroughtIron, 1.0, MAT_IRON);

  // Bay 2 (Right, x=55..91): Mature dark-chocolate humus compost spilling out front hatch (z=16..63, y=4..36)
  for (let z = 16; z <= 62; z += 1) {
    for (let x = 55; x <= 91; x += 1) {
      const spillSlope = z <= 46 ? 34 : Math.round(34 - (z - 46) * 1.85);
      const edgeTrim = z > 52 ? Math.abs(x - 73) * 0.45 : 0;
      const topY = Math.round(spillSlope - edgeTrim);
      if (topY < 4) continue;
      for (let y = 4; y <= topY; y += 1) {
        const col = ((x + z + y) % 5 === 0) ? M.soilRich : M.humusBlack;
        g.set(x, y, z, evalColor(col, x, y, z), 1);
      }
    }
  }

  // 4-tine forged-iron compost turning pitchfork leaning against front-right post (reaching y = 73!)
  for (const tx of [91, 94, 97, 100]) {
    strand(g, [[tx, 4, 60], [tx - 1, 20, 56]], M.steelBright, 0.8, MAT_IRON);
  }
  g.box(90, 19, 55, 100, 21, 57, M.wroughtIron, MAT_IRON);
  strand(g, [[95, 21, 56], [93, 52, 48], [92, 72, 43]], M.oakHoney, 1.6, 1);
  g.box(89, 71, 42, 95, 74, 45, M.cedarDark, 1);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 6. c6_home_timber_livestock_pen — 木栅畜栏 (~3.28m x 1.88m x 2.60m, vs = 0.020m)
 * ========================================================================== */
function buildTimberLivestockPen(id, ctx) {
  const g = grid(168, 96, 134, 0.02);

  // Packed paddock earth, gravel threshold & golden straw bedding floor (y = 0..3)
  g.box(6, 0, 6, 161, 2, 127, M.gravelPad, 1);
  g.box(12, 2, 12, 155, 3, 121, M.soilRich, 1);
  // Deep golden straw bedding mound under lean-to shelter corner (g.set avoids per-column box bloat)
  for (let z = 14; z <= 68; z += 1) {
    for (let x = 14; x <= 78; x += 1) {
      const h = 4 + ((x * 5 + z * 3) % 3);
      const strawCol = ((x + z) % 4 === 0) ? block8(M.alfalfaGold) : block8(M.strawHay);
      for (let y = 3; y <= h; y += 1) {
        g.set(x, y, z, evalColor(strawCol, x, y, z), 1);
      }
    }
  }

  // Perimeter debarked pine round-log fence posts & twin mortised horizontal rails (x=10..157, z=10..123)
  const postCoords = [
    [10, 10], [46, 10], [82, 10], [119, 10], [155, 10],
    [10, 48], [155, 48],
    [10, 86], [155, 86],
    [10, 122], [56, 122], [106, 122], [155, 122],
  ];
  for (const [px, pz] of postCoords) {
    const isShedPost = px <= 84 && pz <= 50;
    const hPost = isShedPost ? (pz === 10 ? 84 : 68) : 44;
    lathe(g, px, pz, [[3, 3.6], [hPost, 3.2], [hPost + 2, 2.2]], M.barkRough, 1);
  }
  // Twin horizontal split-pine fence rails along North, West, East, and South flanking wings
  for (const ry of [16, 32]) {
    g.box(10, ry, 9, 155, ry + 3, 12, M.pineLight, 1);
    g.box(9, ry, 10, 12, ry + 3, 122, M.pineLight, 1);
    g.box(154, ry, 10, 157, ry + 3, 122, M.pineLight, 1);
    g.box(10, ry, 121, 56, ry + 3, 124, M.pineLight, 1);
    g.box(106, ry, 121, 155, ry + 3, 124, M.pineLight, 1);
  }

  // Front latched timber paddock gate (x = 57..105 at z = 122, swung slightly ajar inward with Z-brace & iron bolt!)
  for (let u = 0; u <= 46; u += 1) {
    const gx = Math.round(57 + u * 0.96);
    const gz = Math.round(122 - u * 0.24);
    for (const gy of [12, 24, 35]) {
      g.box(gx, gy, gz - 1, gx + 1, gy + 2, gz + 1, M.oakHoney, 1);
    }
    if (u <= 2 || u >= 44) {
      g.box(gx, 10, gz - 1, gx + 2, 39, gz + 1, M.cedarWarm, 1);
    }
  }
  strand(g, [[58, 13, 122], [100, 36, 111]], M.oakHoney, 1.5, 1);
  g.box(55, 14, 121, 59, 36, 124, M.wroughtIron, MAT_IRON);

  // Corner sloped timber-and-thatch rain lean-to shelter over NW quadrant (x = 6..88, z = 6..56, y = 66..93)
  g.box(8, 82, 9, 86, 85, 12, M.cedarDark, 1);
  g.box(8, 66, 47, 86, 69, 50, M.cedarDark, 1);
  g.box(82, 3, 48, 85, 68, 51, M.barkRough, 1);
  for (let dz = 0; dz <= 48; dz += 1) {
    const ry = 90 - Math.round(dz * 0.46);
    g.box(6, ry, 6 + dz, 88, ry + 3, 6 + dz, (dz % 5 === 0) ? M.alfalfaGold : M.strawHay, 1);
  }
  // Boarded windbreak back wall under NW shelter
  g.box(11, 35, 10, 82, 82, 12, M.cedarWarm, 1);
  g.box(10, 35, 12, 12, 68, 48, M.cedarWarm, 1);

  // Coopered iron-hooped oak drinking water tub in NE corner (cx=132, cz=32, y=3..24)
  latheHollow(g, {
    cx: 132,
    cz: 32,
    profile: [[3, 13, 13], [22, 15.5, 15.5]],
    wall: 2.5,
    floorTopY: 6,
    outerColor: M.oakHoney,
    innerColor: M.cedarDark,
    bandY: 14,
    bandColor: M.wroughtIron,
    mat: 1,
  });
  for (let y = 7; y <= 19; y += 1) {
    fillDisc(g, 132, y, 32, 12.2, 12.2, M.waterAqua, 1);
  }

  // Elevated mineral salt-lick post & pink Himalayan salt block in SE paddock (x=130, z=88)
  g.box(129, 3, 87, 133, 28, 91, M.cedarDark, 1);
  g.box(125, 25, 83, 137, 27, 95, M.oakHoney, 1);
  g.box(127, 28, 85, 135, 36, 93, M.saltPink, 1);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 7. c6_home_sloped_wood_henhouse — 斜顶木鸡舍 (~1.82m x 1.65m x 1.34m, vs = 0.016m)
 * ========================================================================== */
function buildSlopedWoodHenhouse(id, ctx) {
  const g = grid(118, 106, 128, 0.016);

  // Grassy fenced poultry scratch-yard & gravel base pad uniting stilts, ramp, front pecking run & feeder dish (z = 8..122 -> d = 1.84m >= 1.80m)
  g.box(6, 0, 8, 112, 3, 122, block8(M.gravelPad), 1);
  g.box(10, 3, 12, 108, 4, 118, block8(M.leafDeep), 1);

  // Low split-rail front poultry scratch-yard fence enclosing the sunny forecourt (z = 74..120, x = 14..106)
  for (const [px, pz] of [[14, 76], [14, 118], [46, 118], [76, 118], [106, 118], [106, 86]]) {
    g.box(px, 4, pz, px + 3, 22, pz + 3, M.cedarDark, 1);
  }
  for (const ry of [10, 17]) {
    g.box(14, ry, 76, 16, ry + 2, 120, M.pineLight, 1);
    g.box(107, ry, 86, 109, ry + 2, 120, M.pineLight, 1);
    g.box(14, ry, 118, 48, ry + 2, 120, M.pineLight, 1);
    g.box(76, ry, 118, 109, ry + 2, 120, M.pineLight, 1);
  }
  g.box(26, 4, 86, 66, 5, 108, block8(M.strawHay), 1);

  // 4 elevated damp-proof pine stilts with diagonal braces (x = 18..78, z = 16..64, y = 4..32)
  for (const lx of [18, 74]) {
    for (const lz of [16, 60]) {
      g.box(lx, 4, lz, lx + 5, 32, lz + 5, M.cedarDark, 1);
    }
    strand(g, [[lx + 2, 8, 21], [lx + 2, 30, 60]], M.cedarWarm, 1.5, 1);
  }
  // Elevated coop floor deck (y = 32..35)
  g.box(16, 32, 14, 81, 35, 67, M.cedarWarm, 1);

  // Coop walls (x = 18..79, z = 16..65, +Z front high y = 97 sloping to -Z rear y = 79) via g.set
  for (let z = 16; z <= 65; z += 1) {
    const yTop = Math.round(79 + ((z - 16) / 49) * 18);
    for (let x = 18; x <= 79; x += 1) {
      const onWall = x <= 20 || x >= 77 || z <= 18 || z >= 63;
      if (!onWall) continue;
      const plankCol = (Math.floor((yTop + z) / 6) % 2 === 0) ? block4(M.pineLight) : block4(M.oakHoney);
      for (let y = 36; y <= yTop; y += 1) {
        g.set(x, y, z, evalColor(plankCol, x, y, z), 1);
      }
    }
  }
  // Arched chicken pop-hole doorway on +X right side (x = 77..79, z = 36..48, y = 36..56) + interior straw & perch
  g.clearBox(76, 36, 36, 80, 55, 48);
  g.box(21, 36, 19, 76, 39, 62, block8(M.strawHay), 1);
  g.box(21, 48, 30, 76, 50, 32, M.cedarDark, 1);
  // Front upper ventilation lattice window (+Z = 63..65, x = 32..65, y = 74..86)
  g.clearBox(32, 74, 62, 65, 86, 66);
  for (let vx = 35; vx <= 62; vx += 6) {
    g.box(vx, 74, 64, vx + 1, 86, 64, M.wroughtIron, MAT_IRON);
  }
  g.box(30, 72, 64, 67, 74, 66, M.cedarDark, 1);

  // Single-pitch overhanging red-cedar shingle shed roof (sloping from +Z front y = 98 down to -Z rear y = 78)
  for (let z = 10; z <= 72; z += 1) {
    const ry = Math.round(77 + ((z - 10) / 62) * 23);
    const col = (z % 6 === 0) ? block4(M.shingleDark) : block4(M.redShingle);
    g.box(12, ry, z, 84, ry + 3, z, col, 1);
  }

  // Projecting side nesting box on -X left wall (x = 4..18, z = 24..56, y = 36..56) with open hinged lid & eggs
  g.box(5, 36, 24, 18, 52, 56, M.oakHoney, 1);
  g.clearBox(7, 39, 27, 18, 53, 53);
  g.box(7, 39, 27, 17, 45, 53, block4(M.strawHay), 1);
  g.box(7, 39, 40, 17, 50, 41, M.cedarWarm, 1);
  g.ellipsoid(11, 47, 32, 2.2, 2.8, 2.2, M.eggCream, 1);
  g.ellipsoid(15, 47, 35, 2.2, 2.8, 2.2, M.eggBrown, 1);
  g.ellipsoid(12, 47, 47, 2.3, 2.8, 2.3, M.eggCream, 1);
  for (let u = 0; u <= 14; u += 1) {
    g.box(18 - u, 56 + Math.round(u * 0.7), 23, 19 - u, 58 + Math.round(u * 0.7), 57, block4(M.redShingle), 1);
  }

  // Cleated wooden chicken walking ramp descending from +X pop-hole (x = 79..110, y = 35..4)
  for (let u = 0; u <= 31; u += 1) {
    const rx = 79 + u;
    const ry = Math.max(4, Math.round(35 - u * 1.0));
    g.box(rx, ry, 36, rx + 1, ry + 2, 48, M.pineLight, 1);
    if (u % 5 === 2) {
      g.box(rx, ry + 2, 37, rx + 1, ry + 3, 47, M.cedarDark, 1);
    }
  }

  // Terracotta pecking grain dish & water bowl in sunny front scratch-yard (cx = 86, cz = 94)
  latheHollow(g, {
    cx: 86,
    cz: 94,
    profile: [[4, 7.5, 7.5], [9, 9.5, 9.5]],
    wall: 2.0,
    floorTopY: 6,
    outerColor: M.terracotta,
    innerColor: M.oatGrain,
    mat: 1,
  });
  fillDisc(g, 86, 8, 94, 7.2, 7.2, M.oatGrain, 1);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 8. c6_home_wood_milking_stand — 木制挤奶台 (~1.65m x 1.34m x 0.96m, vs = 0.015m)
 * ========================================================================== */
function buildWoodMilkingStand(id, ctx) {
  const g = grid(114, 92, 68, 0.015);

  // Dairy barn stone & timber work floor uniting stand, ramp, milking stool & milk bucket (y = 0..3)
  g.box(5, 0, 5, 108, 3, 63, M.cobbleGrey, 1);

  // Elevated thick-plank oak milking platform (x = 30..88, z = 12..42, y = 3..24)
  for (const lx of [32, 83]) {
    for (const lz of [14, 37]) {
      g.box(lx, 3, lz, lx + 5, 22, lz + 5, M.cedarDark, 1);
    }
    g.box(lx + 1, 10, 19, lx + 3, 13, 37, M.cedarWarm, 1);
  }
  g.box(30, 22, 12, 88, 25, 42, M.oakHoney, 1);

  // Cleated boarding ramp on -X rear end (x = 7..30, z = 15..39, y = 4..24)
  for (let u = 0; u <= 23; u += 1) {
    const rx = 7 + u;
    const ry = Math.round(4 + (u / 23) * 19);
    g.box(rx, ry, 15, rx + 1, ry + 2, 39, M.pineLight, 1);
    if (u % 5 === 2) {
      g.box(rx, ry + 2, 16, rx + 1, ry + 3, 38, M.cedarDark, 1);
    }
  }

  // Front upright oak stanchion head-gate with pivoted neck-yoke & locking iron pin (x = 85..90, y = 25..88!)
  for (const pz of [13, 38]) {
    g.box(85, 25, pz, 89, 86, pz + 4, M.cedarDark, 1);
  }
  g.box(85, 82, 12, 89, 87, 43, M.cedarWarm, 1);
  g.box(85, 36, 12, 89, 40, 43, M.cedarWarm, 1);
  // Fixed & pivoted curved wooden neck-yoke bars creating oval keyhole opening around z = 27
  strand(g, [[87, 40, 22], [87, 62, 20], [87, 82, 23]], M.oakHoney, 1.8, 1);
  strand(g, [[87, 40, 32], [87, 62, 34], [87, 87, 30]], M.pineLight, 1.8, 1);
  g.box(84, 83, 29, 90, 89, 32, M.wroughtIron, MAT_IRON);

  // Cantilevered front grain feed box at x = 90..107, z = 16..38, y = 38..52 filled with golden oats & hay
  strand(g, [[89, 30, 18], [104, 38, 18]], M.cedarDark, 1.6, 1);
  strand(g, [[89, 30, 36], [104, 38, 36]], M.cedarDark, 1.6, 1);
  g.box(89, 38, 16, 107, 51, 38, M.oakHoney, 1);
  g.clearBox(91, 41, 18, 105, 52, 36);
  g.box(91, 41, 18, 105, 49, 36, M.oatGrain, 1);
  g.ellipsoid(98, 50, 27, 6.5, 2.5, 7.5, M.strawHay, 1);

  // Side 3-legged round oak milking stool on +Z apron (cx=54, cz=53, y = 4..19)
  fillDisc(g, 54, 17, 53, 8.5, 8.5, M.oakHoney, 1);
  fillDisc(g, 54, 18, 53, 8.5, 8.5, M.pineLight, 1);
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + 0.4;
    strand(g, [
      [54 + Math.cos(a) * 5, 17, 53 + Math.sin(a) * 5],
      [54 + Math.cos(a) * 7.5, 4, 53 + Math.sin(a) * 7.5],
    ], M.cedarDark, 1.6, 1);
  }

  // Stainless tin & iron-hooped milk pail brimming with frothy snow-white fresh milk (cx=74, cz=52, y=4..25)
  latheHollow(g, {
    cx: 74,
    cz: 52,
    profile: [[4, 7.5, 7.5], [22, 9.8, 9.8]],
    wall: 2.0,
    floorTopY: 6,
    outerColor: M.tinMilk,
    innerColor: M.milkWhite,
    bandY: 14,
    bandColor: M.wroughtIron,
    mat: MAT_IRON,
  });
  for (let y = 7; y <= 20; y += 1) {
    fillDisc(g, 74, y, 52, 7.5, 7.5, M.milkWhite, 1);
  }
  // Arched iron bail handle resting over side of milk bucket
  sweepLimb(g, [
    [64, 21, 52, 1.1, 1.1, 1.1],
    [74, 26, 59, 1.1, 1.1, 1.1],
    [84, 21, 52, 1.1, 1.1, 1.1],
  ], M.wroughtIron, MAT_IRON);

  // Guarantee unobstructed support surface headspace above oak milking platform (x = 33..81, z = 15..40, yTop = 25)
  g.clearBox(33, 26, 15, 81, 60, 40);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 9. c6_home_hay_feeding_trough — 干草饲喂槽 (~1.92m x 1.36m x 0.94m, vs = 0.016m)
 * ========================================================================== */
function buildHayFeedingTrough(id, ctx) {
  const g = grid(124, 88, 62, 0.016);

  // Grounded stone & packed-earth threshold strip uniting trestle legs (y = 0..3)
  g.box(8, 0, 10, 115, 3, 51, M.cobbleGrey, 1);

  // Heavy X-crossed oak trestle legs & vertical roof posts at ends (x = 14 & x = 105)
  for (const lx of [14, 105]) {
    strand(g, [[lx + 2, 4, 14], [lx + 2, 28, 46]], M.cedarDark, 2.4, 1);
    strand(g, [[lx + 2, 4, 46], [lx + 2, 28, 14]], M.cedarDark, 2.4, 1);
    g.box(lx, 18, 28, lx + 5, 83, 33, M.cedarDark, 1);
    g.box(lx - 1, 16, 27, lx + 6, 20, 34, M.wroughtIron, MAT_IRON);
  }

  // Double-sided lower oak grain catch-trough (x = 10..113, z = 13..48, y = 22..33) with oat grain
  for (let y = 22; y <= 33; y += 1) {
    const flare = Math.round(((y - 22) / 11) * 4);
    const z0 = 17 - flare;
    const z1 = 44 + flare;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = 10; x <= 113; x += 1) {
        const inside = y >= 25 && x >= 14 && x <= 109 && z >= z0 + 3 && z <= z1 - 3;
        if (inside) {
          if (y <= 28) {
            const col = ((x * 5 + z * 3) % 4 === 0) ? M.strawHay : M.oatGrain;
            g.set(x, y, z, evalColor(col, x, y, z), 1);
          }
        } else {
          const isIron = (x <= 12 || x >= 111) && y >= 30;
          g.set(x, y, z, evalColor(isIron ? M.wroughtIron : M.oakHoney, x, y, z), isIron ? MAT_IRON : 1);
        }
      }
    }
  }

  // V-shaped slatted hardwood upper hay-rack manger (y = 34..68) stuffed with golden alfalfa hay!
  g.box(12, 66, 13, 111, 69, 16, M.cedarWarm, 1);
  g.box(12, 66, 45, 111, 69, 48, M.cedarWarm, 1);
  g.box(12, 34, 28, 111, 37, 33, M.cedarWarm, 1);
  for (let sx = 18; sx <= 106; sx += 7) {
    strand(g, [[sx, 35, 28], [sx, 67, 14]], M.pineLight, 1.3, 1);
    strand(g, [[sx, 35, 33], [sx, 67, 47]], M.pineLight, 1.3, 1);
  }
  // Bulging golden-green alfalfa hay bundles inside V-rack & wisps protruding through outer perimeter
  for (let y = 37; y <= 68; y += 1) {
    const hw = 3 + Math.round(((y - 37) / 31) * 12.5);
    for (let z = 31 - hw; z <= 30 + hw; z += 1) {
      const isOuter = z === 31 - hw || z === 30 + hw || y === 68;
      for (let x = 19; x <= 104; x += 1) {
        if (isOuter && ((x * 3 + y * 5 + z * 7) % 5 === 0)) continue;
        const band = ((x >> 2) + (y >> 1) + (z >> 1)) % 3;
        const col = band === 0 ? M.leafSun : (band === 1 ? M.alfalfaGold : M.strawHay);
        g.set(x, y, z, evalColor(col, (x >> 1) << 1, y, z), 1);
      }
    }
  }

  // Pitched dual-slope wood-shingle rain canopy roof overhead (y = 70..85, z = 6..55)
  for (let dz = -25; dz <= 25; dz += 1) {
    const ry = 83 - Math.round(Math.abs(dz) * 0.52);
    const col = (Math.abs(dz) % 5 === 0) ? M.shingleDark : M.redShingle;
    g.box(6, ry, 31 + dz, 117, ry + 2, 31 + dz, col, 1);
  }
  g.box(6, 84, 30, 117, 86, 32, M.brassGold, MAT_IRON);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 10. c6_home_wool_shearing_table — 剪毛木台 (~1.54m x 1.08m x 0.95m, vs = 0.014m)
 * ========================================================================== */
function buildWoolShearingTable(id, ctx) {
  const g = grid(114, 80, 72, 0.014);

  // Workshop timber floor pad uniting table legs & oversized bamboo fleece basket (y = 0..3)
  g.box(6, 0, 6, 107, 3, 66, M.cedarDark, 1);

  // Sturdy birch & oak shearing workbench on 4 braced legs (x = 12..84, z = 12..56, y = 3..42)
  for (const lx of [14, 78]) {
    for (const lz of [14, 50]) {
      g.box(lx, 3, lz, lx + 5, 38, lz + 5, M.cedarWarm, 1);
    }
    g.box(lx + 1, 12, 19, lx + 3, 15, 50, M.cedarWarm, 1);
  }
  g.box(19, 12, 15, 78, 15, 18, M.cedarWarm, 1);

  // Rounded-corner birch tabletop with iron swivel hub & non-slip slatted surface (y = 38..42)
  for (let z = 11; z <= 57; z += 1) {
    for (let x = 11; x <= 85; x += 1) {
      const dx = Math.min(x - 11, 85 - x);
      const dz = Math.min(z - 11, 57 - z);
      if (dx + dz < 6) continue;
      const border = dx <= 2 || dz <= 2;
      const col = border ? block8(M.oakHoney) : block8(M.birchCream);
      for (let y = 38; y <= 42; y += 1) {
        g.set(x, y, z, evalColor(col, x, y, z), 1);
      }
    }
  }
  fillDisc(g, 48, 37, 34, 10, 10, M.wroughtIron, MAT_IRON);

  // Leather-padded sheep positioning bolster & steel L-arm grooming tether stanchion (reaching y = 75)
  sweepLimb(g, [
    [22, 44, 20, 4.0, 3.5, 4.0],
    [48, 44, 18, 4.0, 3.5, 4.0],
    [70, 44, 20, 4.0, 3.5, 4.0],
  ], M.leatherTan, 1);
  g.box(18, 42, 32, 22, 75, 36, M.wroughtIron, MAT_IRON);
  g.box(18, 72, 32, 42, 75, 36, M.wroughtIron, MAT_IRON);
  for (let a = 0; a <= 14; a += 1) {
    const th = (a / 14) * Math.PI * 2;
    g.ellipsoid(39, 64 + Math.sin(th) * 6, 34 + Math.cos(th) * 4.5, 1.4, 1.4, 1.4, M.leatherTan, 1);
  }
  // Fluffy freshly shorn wool tufts tucked neatly near bolster, leaving front-right tabletop clear for staging
  g.ellipsoid(35, 45, 27, 7.5, 3.8, 5.2, M.fleeceWhite, 1);
  g.ellipsoid(43, 45, 28, 5.5, 3.2, 4.5, M.fleeceCream, 1);

  // Side tool rail with forged-steel spring bow wool shears (羊毛手工剪) & wooden carding brush (刷梳)
  g.box(85, 35, 20, 88, 38, 48, M.oakHoney, 1);
  // Spring bow hand-shears hanging at x = 88, z = 28
  for (let a = 0; a <= 10; a += 1) {
    const th = (a / 10) * Math.PI;
    g.ellipsoid(88, 37 + Math.sin(th) * 4, 28 + Math.cos(th) * 3, 1.1, 1.1, 1.1, M.wroughtIron, MAT_IRON);
  }
  strand(g, [[88, 37, 25], [88, 22, 26]], M.steelBright, 1.0, MAT_IRON);
  strand(g, [[88, 37, 31], [88, 22, 30]], M.steelBright, 1.0, MAT_IRON);
  // Wooden slicker carding brush at z = 41
  g.box(87, 31, 38, 89, 41, 45, M.oakHoney, 1);
  g.box(89, 31, 38, 90, 37, 45, M.steelBright, MAT_IRON);

  // Oversized woven-bamboo fleece collection basket on right overflowing with snow-white wool clouds!
  latheHollow(g, {
    cx: 88,
    cz: 44,
    profile: [[4, 12, 12], [18, 15.5, 15.5], [26, 17, 17]],
    wall: 2.4,
    floorTopY: 7,
    outerColor: M.bambooGold,
    innerColor: M.willowWicker,
    rimColor: M.wickerDark,
    mat: 1,
  });
  for (const [wx, wy, wz, r] of [[88, 24, 44, 13.5], [83, 29, 41, 8.5], [93, 28, 47, 8.0], [88, 32, 44, 7.5]]) {
    g.ellipsoid(wx, wy, wz, r, r * 0.65, r, (wy % 2 === 0) ? M.fleeceWhite : M.fleeceCream, 1);
  }

  // Guarantee bare birch shearing tabletop staging rectangle (x = 46..79, z = 38..54, yTop = 42)
  g.clearBox(46, 43, 38, 79, 75, 54);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 11. c6_home_bluestone_water_trough — 青石饮水槽 (~1.65m x 1.19m x 0.87m, vs = 0.015m)
 * ========================================================================== */
function buildBluestoneWaterTrough(id, ctx) {
  const g = grid(114, 82, 62, 0.015);

  // Rounded river-cobble anti-mud drainage apron (鹅卵石防泥底座, y = 0..4)
  g.box(5, 0, 5, 108, 3, 57, M.gravelPad, 1);
  for (let z = 8; z <= 53; z += 7) {
    for (let x = 8; x <= 104; x += 8) {
      g.ellipsoid(x + (z % 2) * 2, 3.5, z, 3.6, 1.5, 3.2, ((x + z) % 3 === 0) ? M.bluestone : M.cobbleGrey, 1);
    }
  }

  // Monolithic rough-chiselled thick-walled rectangular bluestone water trough (x=10..84, z=12..50, y=4..29)
  for (let y = 4; y <= 29; y += 1) {
    for (let z = 12; z <= 50; z += 1) {
      for (let x = 10; x <= 84; x += 1) {
        const ch = Math.min(x - 10, 84 - x) + Math.min(z - 12, 50 - z);
        if (ch < 4) continue;
        const inside = y >= 10 && x >= 17 && x <= 77 && z >= 18 && z <= 44;
        if (inside) {
          if (y <= 25) {
            const distSpout = Math.hypot(x - 71, z - 31);
            const ripple = y === 25 && (Math.abs(distSpout - 7) < 1.2 || Math.abs(distSpout - 14) < 1.2);
            const wCol = ripple ? M.waterFoam : (y >= 23 ? M.waterAqua : M.waterDeep);
            g.set(x, y, z, evalColor(wCol, x, y, z), 1);
          }
        } else {
          const mossy = y <= 11 && ((x * 5 + z * 7) % 11 === 0);
          g.set(x, y, z, evalColor(mossy ? M.leafDeep : (y >= 28 ? M.cobbleGrey : M.bluestone), x, y, z), 1);
        }
      }
    }
  }
  // Brass drainage bung plug on front stone wall
  fillDisc(g, 26, 11, 51, 2.5, 1.2, M.brassGold, MAT_IRON);

  // Integral carved stone wellhead plinth on +X end (x = 84..104, z = 16..46, y = 4..26)
  g.box(84, 4, 16, 104, 26, 46, M.bluestoneDark, 1);
  g.box(83, 25, 15, 105, 27, 47, M.bluestone, 1);

  // Vintage sage-green cast-iron hand-lever pitcher pump (y = 27..79!) pouring clear water stream!
  lathe(g, 93, 31, [
    [27, 8.5],
    [31, 6.0],
    [48, 5.2],
    [54, 8.0],
    [64, 7.5],
    [68, 5.5],
  ], M.pumpGreen, MAT_IRON);
  // Curved pump spout projecting -X over trough + falling aqua-foam water stream (x=71..86)
  sweepLimb(g, [
    [87, 54, 31, 2.8, 2.8, 2.8],
    [75, 52, 31, 2.4, 2.4, 2.4],
    [72, 48, 31, 2.2, 2.2, 2.2],
  ], M.pumpGreen, MAT_IRON);
  sweepLimb(g, [
    [72, 47, 31, 1.8, 1.8, 1.8],
    [71, 36, 31, 2.0, 2.0, 2.0],
    [71, 25, 31, 2.6, 2.0, 2.6],
  ], M.waterAqua, 1);
  fillDisc(g, 71, 26, 31, 4.2, 4.2, M.waterFoam, 1);

  // Raised curved cast-iron pump handle lever on +X reaching y = 78!
  g.box(93, 66, 29, 101, 73, 33, M.pumpGreen, MAT_IRON);
  sweepLimb(g, [
    [93, 68, 31, 1.5, 1.5, 1.5],
    [100, 74, 31, 1.8, 1.8, 1.8],
    [106, 56, 31, 1.8, 1.8, 1.8],
    [107, 44, 31, 2.4, 2.4, 2.4],
  ], M.wroughtIron, MAT_IRON);

  // Carved wooden water dipper ladle resting across front-left bluestone rim
  latheHollow(g, {
    cx: 24,
    cz: 47,
    profile: [[29, 4.5, 4.5], [34, 6.0, 6.0]],
    wall: 1.7,
    floorTopY: 30,
    outerColor: M.oakHoney,
    innerColor: M.waterAqua,
    mat: 1,
  });
  strand(g, [[29, 33, 47], [41, 35, 50]], M.oakHoney, 1.3, 1);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 12. c6_home_lakeside_fishing_dock — 湖畔木钓台 (~3.06m x 1.56m x 1.73m, vs = 0.019m)
 * ========================================================================== */
function buildLakesideFishingDock(id, ctx) {
  const g = grid(172, 86, 106, 0.019);

  const B4 = {
    gravelPad: block4(M.gravelPad),
    cobbleGrey: block4(M.cobbleGrey),
    waterDeep: block4(M.waterDeep),
    waterAqua: block4(M.waterAqua),
    shipTimber: block4(M.shipTimber),
    cedarDark: block4(M.cedarDark),
    cedarWarm: block4(M.cedarWarm),
    oakHoney: block4(M.oakHoney),
    birchCream: block4(M.birchCream),
  };

  // Shallow pebbled lakebed & translucent aqua shoreline water base uniting all 6 pilings (y = 0..5)
  g.box(6, 0, 8, 165, 2, 98, B4.gravelPad, 1);
  g.box(6, 2, 8, 42, 5, 98, B4.cobbleGrey, 1);
  g.box(43, 2, 8, 165, 4, 98, B4.waterDeep, 1);
  g.box(43, 4, 8, 165, 5, 98, B4.waterAqua, 1);
  // Shoreline reeds on bank
  for (const rz of [16, 22, 84, 90]) {
    strand(g, [[36, 5, rz], [38, 28, rz + 1]], M.bambooGreen, 1.1, 1);
    g.ellipsoid(38, 25, rz + 1, 1.5, 3.5, 1.5, M.cedarDark, 1);
  }

  // 6 preservative-treated round timber pilings driven into lakebed (x = 24, 90, 154; z = 20, 86)
  const pileXs = [24, 90, 154];
  for (const px of pileXs) {
    for (const pz of [20, 86]) {
      const hTop = (px === 154 && pz === 20) ? 81 : 48;
      lathe(g, px, pz, [[2, 4.5], [hTop, 4.0]], B4.shipTimber, 1);
      lathe(g, px, pz, [[34, 4.8], [36, 4.8]], M.hempRope, 1);
    }
    g.box(px - 3, 22, 16, px + 3, 26, 90, B4.cedarDark, 1);
  }
  // Longitudinal stringers & pier deck planks (solid flush tackle/table bay over x = 34..68, z = 28..78 at y = 27..29!)
  g.box(14, 25, 22, 160, 27, 26, B4.cedarDark, 1);
  g.box(14, 25, 80, 160, 27, 84, B4.cedarDark, 1);
  for (let dx = 14; dx <= 158; dx += 6) {
    g.box(dx, 27, 16, dx + 4, 29, 90, (dx % 12 === 14 % 12) ? B4.oakHoney : B4.cedarWarm, 1);
  }
  // Flush joined plank deck bay on shoreward pier half (surfaceTopY = 30 * 0.019 = 0.57m)
  g.box(34, 27, 28, 68, 29, 78, B4.oakHoney, 1);
  g.clearBox(34, 30, 28, 68, 48, 78);

  // Forged iron mooring ring on pier front nose (+X = 160..165)
  g.box(159, 25, 51, 162, 29, 55, M.wroughtIron, MAT_IRON);
  for (let a = 0; a <= 14; a += 1) {
    const th = (a / 14) * Math.PI * 2;
    g.ellipsoid(163 + Math.cos(th) * 1.5, 23 + Math.sin(th) * 3.2, 53 + Math.cos(th) * 2.5, 1.1, 1.1, 1.1, M.wroughtIron, MAT_IRON);
  }

  // Hanging brass hurricane storm lantern on tall NE corner post (x=154, z=20, y=60..81)
  g.box(138, 77, 19, 155, 80, 22, B4.cedarDark, 1);
  strand(g, [[141, 77, 20], [141, 71, 20]], M.wroughtIron, 0.9, MAT_IRON);
  lathe(g, 141, 20, [[58, 4.5], [61, 3.8], [69, 4.5], [71, 2.5]], M.brassGold, MAT_IRON);
  g.clearBox(136, 62, 19, 146, 68, 21);
  g.clearBox(140, 62, 15, 142, 68, 25);
  g.ellipsoid(141, 65, 20, 2.8, 3.4, 2.8, M.emberGold, MAT_EMBER);

  // Twin angled bamboo fishing rods on notched Y-fork timber rod rest at pier head (reaching x=166, y=73)
  g.box(136, 30, 62, 139, 44, 65, B4.cedarDark, 1);
  g.box(136, 30, 76, 139, 44, 79, B4.cedarDark, 1);
  g.box(136, 41, 60, 139, 43, 81, B4.cedarWarm, 1);
  for (const [rz, tipY] of [[65, 68], [76, 73]]) {
    sweepLimb(g, [
      [112, 30, rz, 1.6, 1.6, 1.6],
      [138, 44, rz, 1.3, 1.3, 1.3],
      [165, tipY, rz, 0.8, 0.8, 0.8],
    ], M.bambooGold, 1);
    strand(g, [[165, tipY, rz], [165, 5, rz]], M.fleeceWhite, 0, 1);
    g.ellipsoid(165, 6, rz, 1.8, 2.2, 1.8, M.koiRed, 1);
    g.ellipsoid(165, 8, rz, 1.5, 1.4, 1.5, M.milkWhite, 1);
  }

  // Folding canvas-and-oak camp fishing chair (x = 76..102, z = 44..68, y = 30..60) & live-bait bucket
  for (const cz of [46, 66]) {
    strand(g, [[78, 30, cz], [100, 44, cz]], B4.cedarDark, 1.4, 1);
    strand(g, [[100, 30, cz], [78, 44, cz]], B4.cedarDark, 1.4, 1);
    strand(g, [[78, 44, cz], [75, 60, cz]], B4.cedarDark, 1.4, 1);
  }
  g.box(78, 43, 46, 100, 45, 66, B4.birchCream, 1);
  g.box(75, 50, 46, 78, 60, 66, B4.birchCream, 1);

  latheHollow(g, {
    cx: 115,
    cz: 46,
    profile: [[30, 6.5, 6.5], [44, 8.0, 8.0]],
    wall: 1.8,
    floorTopY: 32,
    outerColor: B4.oakHoney,
    innerColor: B4.waterAqua,
    bandY: 38,
    bandColor: M.wroughtIron,
    mat: 1,
  });

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 13. c6_home_willow_fish_creel — 柳编鱼篓 (~0.87m x 0.74m x 0.66m, vs = 0.014m)
 * ========================================================================== */
function buildWillowFishCreel(id, ctx) {
  const g = grid(66, 56, 52, 0.014);

  // Dock-plank & mossy shore-stone base uniting creel, landing net & float box (y = 0..5)
  g.box(4, 0, 5, 61, 4, 46, M.shipTimber, 1);
  for (let px = 6; px <= 58; px += 8) {
    g.box(px, 4, 6, px + 6, 5, 45, M.cedarWarm, 1);
  }
  g.ellipsoid(14, 6, 38, 7.0, 3.0, 5.5, M.bluestone, 1);
  g.ellipsoid(12, 8, 39, 4.5, 2.0, 3.5, M.leafDeep, 1);

  // Bulging belly-woven golden-willow angling creel basket (cx=30, cz=25, y = 5..35)
  latheHollow(g, {
    cx: 30,
    cz: 25,
    profile: [
      [5, 13, 10],
      [14, 18, 13.5],
      [25, 17, 12.5],
      [33, 14, 10.5],
    ],
    wall: 2.5,
    floorTopY: 8,
    outerColor: M.willowWicker,
    innerColor: M.wickerDark,
    rimColor: M.wickerDark,
    bandY: 19,
    bandColor: M.bambooGold,
    mat: 1,
  });
  // Leather buckle strap down front of creel & draped leather shoulder carry belt on deck
  g.box(28, 12, 37, 32, 33, 39, M.leatherTan, 1);
  g.box(27, 20, 38, 33, 24, 40, M.brassGold, MAT_IRON);
  sweepLimb(g, [
    [13, 19, 25, 1.8, 1.5, 1.8],
    [8, 7, 29, 2.0, 1.4, 2.0],
    [18, 6, 42, 2.0, 1.3, 2.0],
    [43, 18, 25, 1.8, 1.5, 1.8],
  ], M.leatherTan, 1);

  // Hinged willow-and-oak creel lid propped slightly ajar (y = 33..42), fresh silver fish tail peeking out!
  for (let u = 0; u <= 18; u += 1) {
    const lz = 15 + u;
    const ly = 33 + Math.round(u * 0.28);
    g.box(17, ly, lz, 43, ly + 2, lz + 1, (u % 4 === 0) ? M.wickerDark : M.bambooGold, 1);
  }
  // Rectangular drop-slot hole in creel lid
  g.clearBox(26, 35, 22, 34, 40, 26);
  // Fresh silver-scaled catch inside creel with forked tail jutting out front-right lip!
  g.box(18, 9, 17, 41, 29, 32, M.leafMid, 1); // damp fern bed inside creel
  sweepLimb(g, [
    [31, 29, 25, 3.8, 3.2, 2.8],
    [39, 34, 30, 2.8, 2.4, 2.0],
    [45, 38, 34, 1.6, 1.6, 1.4],
  ], M.fishSilver, 1);
  strand(g, [[45, 38, 34], [50, 43, 36]], M.fishSilver, 1.2, 1);
  strand(g, [[45, 38, 34], [49, 36, 38]], M.fishSilver, 1.2, 1);

  // Bamboo-handled fine-mesh landing dip-net leaning diagonally across back-right (reaching y = 53!)
  strand(g, [[16, 6, 13], [46, 39, 14]], M.bambooGold, 1.5, 1);
  // Oval landing-net hoop & woven mesh bag
  for (let a = 0; a <= 24; a += 1) {
    const th = (a / 24) * Math.PI * 2;
    const hx = 52 + Math.cos(th) * 8.5;
    const hy = 45 + Math.sin(th) * 7.5;
    g.ellipsoid(hx, hy, 15, 1.2, 1.2, 1.2, M.cedarWarm, 1);
    if (a % 2 === 0) {
      strand(g, [[hx, hy, 15], [52, 43, 24]], M.netTwine, 0, 1);
    }
  }

  // Compartmented wooden fishing-float & tackle box open at front-right (x=42..58, z=30..43)
  g.box(42, 6, 31, 58, 11, 43, M.oakHoney, 1);
  g.clearBox(44, 8, 33, 56, 12, 41);
  g.ellipsoid(47, 9, 37, 2.0, 1.6, 2.0, M.koiRed, 1);
  g.ellipsoid(53, 9, 37, 2.0, 1.6, 2.0, M.milkWhite, 1);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 14. c6_home_net_drying_rack — 晒网木架 (~2.28m x 1.96m x 0.95m, vs = 0.017m)
 * ========================================================================== */
function buildNetDryingRack(id, ctx) {
  const g = grid(138, 118, 60, 0.017);
  const qNet = (x, y) => {
    const band = ((x >> 4) + (y >> 4)) % 4;
    return band === 0 ? 0xb4a07d : (band === 1 ? 0xa38f6e : (band === 2 ? 0x917e5e : 0x7e6d50));
  };

  // Coastal stone & weathered pier-plank deck base (z = 5..55, quantized block16 for rich ashlar/timber tones + merged quads)
  g.box(5, 0, 5, 132, 3, 55, block16(M.cobbleGrey), 1);
  for (let px = 8; px <= 128; px += 9) {
    g.box(px, 3, 7, px + 7, 5, 53, block16(M.shipTimber), 1);
  }

  // Twin cedar A-frame shear-legs at x = 16 & x = 118 rising to ridge crossbeam at y = 107
  for (const ax of [16, 118]) {
    sweepLimb(g, [[ax, 5, 8, 2.6, 2.6, 2.6], [ax, 108, 29, 2.3, 2.3, 2.3]], 0x7a5133, 1);
    sweepLimb(g, [[ax, 5, 51, 2.6, 2.6, 2.6], [ax, 108, 31, 2.3, 2.3, 2.3]], 0x684329, 1);
    g.box(ax - 2, 52, 18, ax + 2, 55, 42, 0x4e3320, 1);
    g.box(ax - 3, 102, 27, ax + 3, 107, 33, 0xcba96e, 1);
  }
  // Overhanging cedar ridge drying beam (x = 2..135, y = 105..109, z = 28..32)
  g.box(2, 105, 28, 135, 109, 32, 0xc89d64, 1);

  // Front oak net-mending & float-sorting plank bench along sunlit pier apron (x = 37..79, z = 45..53, y = 5..14)
  g.box(39, 5, 46, 43, 12, 52, 0x4e3320, 1);
  g.box(73, 5, 46, 77, 12, 52, 0x4e3320, 1);
  g.box(37, 12, 45, 79, 14, 53, block16(M.oakHoney), 1);

  // Stone net-anchor weight, woven mending basket & coiled rope flanking the bench
  g.ellipsoid(26, 8, 46, 6.2, 3.8, 5.2, 0x414850, 1);
  latheHollow(g, {
    cx: 108,
    cz: 45,
    profile: [[5, 8.0, 8.0], [15, 10.5, 10.5]],
    wall: 2.0,
    floorTopY: 7,
    outerColor: 0xb38445,
    innerColor: 0xcba96e,
    mat: 1,
  });
  strand(g, [[106, 11, 45], [114, 23, 48]], 0xa47347, 1.1, 1);
  lathe(g, 90, 46, [[5, 5.2], [10, 4.6]], 0xc6a059, 1);

  // Prune BEFORE drape so g.drapes indices remain 100% populated (0 DRAPE_GAP)
  pruneToLargestComponent(g);

  // Clean catenary fishing net drapes over ridge beam down both +Z (z <= 41) and -Z (z >= 19) slopes
  drape(
    g,
    14,
    12,
    (u, v) => {
      const x = 25 + u * 6;
      const t = v / 12;
      const sag = Math.sin((u / 14) * Math.PI * 3) * 3.0 * t;
      const y = Math.round(106 - t * 92 - Math.max(0, sag));
      const z = Math.round(30 + t * 11);
      return [x, Math.max(6, y), z];
    },
    qNet
  );
  drape(
    g,
    13,
    11,
    (u, v) => {
      const x = 28 + u * 6;
      const t = v / 11;
      const y = Math.round(106 - t * 86);
      const z = Math.round(30 - t * 11);
      return [x, Math.max(6, y), z];
    },
    qNet
  );

  // Tan cork headline floats along ridge beam, lead sinkers along net hem (z = 41) & orange sun-dried sea stars
  for (let fx = 31; fx <= 103; fx += 24) {
    g.box(fx - 2, 109, 29, fx + 2, 112, 31, 0xd69f5c, 1);
    g.box(fx - 1, 13, 40, fx + 1, 16, 42, 0x454c58, MAT_IRON);
  }
  for (const [sx, sy, sz] of [[49, 66, 35], [85, 52, 37]]) {
    for (let arm = 0; arm < 5; arm += 1) {
      const a = (arm / 5) * Math.PI * 2 - 0.3;
      strand(g, [[sx, sy, sz], [sx + Math.cos(a) * 4.5, sy + Math.sin(a) * 4.5, sz + 1]], 0xe05a28, 0.9, 1);
    }
  }

  // Guarantee completely clear headspace above front net-mending bench (x = 38..78, z = 45..53, yTop = 14)
  g.clearBox(38, 15, 45, 78, 70, 53);

  return finalizeHomestead(id, g, ctx, true);
}

/* ============================================================================
 * 15. c6_home_live_fish_tub — 活水养鱼桶 (~1.26m x 0.92m x 1.11m, vs = 0.015m)
 * ========================================================================== */
function buildLiveFishTub(id, ctx) {
  const g = grid(88, 64, 78, 0.015);
  const cx = 42;
  const cz = 41;

  // Elevated slatted drainage timber duckboard grid (垫高排水木格底座, y = 0..7)
  for (const bz of [12, 39, 66]) {
    g.box(8, 0, bz, 80, 4, bz + 4, M.cedarDark, 1);
  }
  for (let sx = 8; sx <= 78; sx += 7) {
    g.box(sx, 5, 10, sx + 5, 7, 71, M.cedarWarm, 1);
  }

  // Wide thick-staved cypress live-fish tub bound with twin riveted black-iron hoops (y = 8..34)
  latheHollow(g, {
    cx,
    cz,
    profile: [
      [8, 27, 27],
      [20, 30, 30],
      [33, 32, 32],
    ],
    wall: 3.2,
    floorTopY: 12,
    outerColor: M.pineLight,
    innerColor: M.oakHoney,
    rimColor: M.woodEnd,
    mat: 1,
  });
  for (const hy of [14, 26]) {
    lathe(g, cx, cz, [[hy, 30.8], [hy + 2, 31.2]], M.wroughtIron, MAT_IRON);
  }

  // Oxygenated clear water filling tub (y = 13..29) + white splash ripples
  for (let y = 13; y <= 29; y += 1) {
    fillDisc(g, cx, y, cz, 26.5, 26.5, y >= 28 ? M.waterAqua : M.waterDeep, 1);
  }
  for (const r of [6, 12]) {
    for (let a = 0; a < 24; a += 1) {
      const th = (a / 24) * Math.PI * 2;
      g.set(Math.round(cx + 12 + Math.cos(th) * r), 29, Math.round(cz - 6 + Math.sin(th) * r), M.waterFoam, 1);
    }
  }

  // Swimming red-and-white koi carp & silver-olive grass carp visible near water surface!
  const fishes = [
    { x0: 26, z0: 36, x1: 42, z1: 44, col: M.koiRed, spot: M.milkWhite },
    { x0: 48, z0: 52, x1: 32, z1: 49, col: M.fishSilver, spot: M.leafDeep },
    { x0: 36, z0: 25, x1: 50, z1: 31, col: M.marigoldGold, spot: M.koiRed },
  ];
  for (const f of fishes) {
    sweepLimb(g, [
      [f.x0, 27, f.z0, 2.2, 1.8, 2.2],
      [(f.x0 + f.x1) * 0.5, 28, (f.z0 + f.z1) * 0.5, 3.2, 2.2, 3.0],
      [f.x1, 27, f.z1, 1.4, 1.5, 1.4],
    ], f.col, 1);
    g.ellipsoid((f.x0 + f.x1) * 0.5, 29, (f.z0 + f.z1) * 0.5, 2.0, 1.2, 2.0, f.spot, 1);
  }

  // Upright timber flume frame, split-bamboo water chute & miniature wooden aerating waterwheel (reaching y = 61!)
  g.box(68, 8, 20, 72, 58, 24, M.cedarDark, 1);
  g.box(68, 8, 38, 72, 58, 42, M.cedarDark, 1);
  g.box(67, 54, 19, 73, 57, 43, M.cedarWarm, 1);
  // Sloped split-bamboo water flume pouring into waterwheel & tub
  sweepLimb(g, [
    [79, 59, 31, 3.0, 2.5, 3.0],
    [60, 48, 31, 2.8, 2.4, 2.8],
  ], M.bambooGreen, 1);
  // 8-paddle wooden aerating waterwheel (cx=58, cy=41, cz=31) + cascading white-aqua water stream into tub!
  g.box(56, 40, 20, 60, 42, 42, M.cedarDark, 1);
  for (let p = 0; p < 8; p += 1) {
    const a = (p / 8) * Math.PI * 2;
    strand(g, [
      [58, 41, 31],
      [58 + Math.cos(a) * 9, 41 + Math.sin(a) * 9, 31],
    ], M.oakHoney, 1.4, 1);
  }
  sweepLimb(g, [
    [59, 47, 31, 2.0, 2.0, 2.0],
    [54, 38, 33, 2.2, 2.2, 2.2],
    [53, 29, 35, 2.8, 2.2, 2.8],
  ], M.waterFoam, 1);

  // Round bamboo mesh fish-scoop resting across front-left tub rim
  for (let a = 0; a <= 20; a += 1) {
    const th = (a / 20) * Math.PI * 2;
    g.ellipsoid(22 + Math.cos(th) * 6.5, 34, 56 + Math.sin(th) * 6.5, 1.1, 1.1, 1.1, M.bambooGold, 1);
  }
  fillDisc(g, 22, 33, 56, 5.8, 5.8, M.netTwine, 1);
  strand(g, [[17, 34, 60], [9, 36, 68]], M.bambooGold, 1.3, 1);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 16. c6_home_mooring_wood_post — 系船木桩 (~0.87m x 1.16m x 0.75m, vs = 0.015m)
 * ========================================================================== */
function buildMooringWoodPost(id, ctx) {
  const g = grid(62, 80, 54, 0.015);

  // Heavy bolted pier-corner timber deck & raised wheel-guard curb beam (x=3..58, z=3..50 -> 56x50 base!)
  g.box(3, 0, 3, 58, 4, 50, M.shipTimber, 1);
  for (let px = 4; px <= 54; px += 7) {
    g.box(px, 4, 4, px + 5, 6, 49, (px % 14 === 4) ? M.oakHoney : M.cedarWarm, 1);
  }
  g.box(3, 7, 3, 58, 11, 8, M.cedarDark, 1);
  g.box(3, 7, 8, 8, 11, 50, M.cedarDark, 1);
  for (const bx of [8, 28, 48]) {
    g.box(bx, 7, 4, bx + 2, 12, 7, M.wroughtIron, MAT_IRON);
  }

  // Stout ancient oak mooring bollard post with domed iron cap & twin cross-horns (cx=26, cz=24, y=6..72)
  lathe(g, 26, 24, [
    [6, 10.5],
    [12, 9.0],
    [56, 8.2],
    [62, 9.2],
    [67, 8.0],
    [71, 4.0],
  ], M.cedarDark, 1);
  // Domed wrought-iron bollard weather-cap & twin horizontal mooring horns
  lathe(g, 26, 24, [[62, 9.5], [67, 8.4], [71, 4.5]], M.castIron, MAT_IRON);
  sweepLimb(g, [[10, 54, 24, 2.6, 2.6, 2.6], [42, 54, 24, 2.6, 2.6, 2.6]], M.wroughtIron, MAT_IRON);

  // Thick braided hemp mooring hawser wrapped around bollard waist & trailing onto figure-eight deck coil!
  for (let t = 0; t <= 44; t += 1) {
    const a = (t / 44) * Math.PI * 6.5;
    const ry = 24 + (t / 44) * 24;
    g.ellipsoid(26 + Math.cos(a) * 9.4, ry, 24 + Math.sin(a) * 9.4, 2.0, 1.8, 2.0, M.hempRope, 1);
  }
  sweepLimb(g, [
    [34, 24, 27, 2.0, 2.0, 2.0],
    [41, 13, 35, 2.0, 2.0, 2.0],
    [45, 8, 38, 2.0, 2.0, 2.0],
  ], M.hempRope, 1);
  // Flat spiral coiled rope mat on pier deck (cx=45, cz=38, y=7..10)
  lathe(g, 45, 38, [[7, 10.5], [9, 9.5]], M.hempRope, 1);

  // Orange-and-white cork harbor life-preserver ring hanging on -Z/+X side of post (y = 20..44)
  for (let a = 0; a <= 24; a += 1) {
    const th = (a / 24) * Math.PI * 2;
    const bandWhite = (a % 6 === 0 || a % 6 === 1);
    g.ellipsoid(
      26 + Math.cos(th) * 9.5,
      32 + Math.sin(th) * 9.5,
      34,
      2.3,
      2.3,
      2.0,
      bandWhite ? M.milkWhite : M.lifeOrange,
      1
    );
  }

  // Wrought-iron gooseneck bracket & glowing brass harbor fog lantern near post crown (reaching y = 78!)
  sweepLimb(g, [
    [26, 62, 18, 1.5, 1.5, 1.5],
    [26, 76, 13, 1.5, 1.5, 1.5],
    [26, 73, 10, 1.4, 1.4, 1.4],
  ], M.wroughtIron, MAT_IRON);
  lathe(g, 26, 10, [[58, 4.2], [61, 3.5], [69, 4.2], [72, 2.0]], M.brassGold, MAT_IRON);
  g.ellipsoid(26, 65, 10, 3.0, 3.5, 3.0, M.emberGold, MAT_EMBER);

  // Small wooden deck box with forged iron anchor chain links at front-left (x=11..23, z=36..47)
  g.box(11, 7, 36, 23, 14, 47, M.oakHoney, 1);
  g.clearBox(13, 9, 38, 21, 15, 45);
  g.box(13, 9, 38, 21, 13, 45, M.castIron, MAT_IRON);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 17. c6_home_brewing_oak_cask — 酿酒橡木桶 (~1.47m x 1.42m x 1.15m, vs = 0.016m)
 * ========================================================================== */
function buildBrewingOakCask(id, ctx) {
  const g = grid(96, 92, 76, 0.016);

  // Cellar stone drip slab & mortised heavy saddle-cradle oak stand (y = 0..26)
  g.box(6, 0, 6, 89, 4, 70, M.bluestoneDark, 1);
  for (const sx of [20, 68]) {
    for (let x = 14; x <= 80; x += 1) {
      // Longitudinal tie beams at z = 14 & z = 54
      if (x === 14) {
        g.box(14, 4, 13, 76, 10, 18, M.cedarDark, 1);
        g.box(14, 4, 48, 76, 10, 53, M.cedarDark, 1);
      }
    }
    for (let z = 11; z <= 55; z += 1) {
      const notch = Math.round(Math.sqrt(Math.max(0, 484 - (z - 33) * (z - 33))) * 0.52);
      g.box(sx - 3, 4, z, sx + 4, Math.max(11, 29 - notch), z, M.cedarDark, 1);
    }
  }

  // Horizontal caramel-toasted wide-hooped brewing oak tun along Z or X (along Z: z=10..58, cx=45, cy=44, maxR=27)
  const cx = 45;
  const cy = 44;
  for (let z = 9; z <= 59; z += 1) {
    const u = (z - 34) / 25;
    const rad = 27 - u * u * 5.0;
    const isHoop = Math.abs(z - 13) <= 1 || Math.abs(z - 24) <= 1 || Math.abs(z - 44) <= 1 || Math.abs(z - 55) <= 1;
    const isHead = z <= 11 || z >= 57;
    for (let y = Math.floor(cy - rad - 1); y <= Math.ceil(cy + rad + 1); y += 1) {
      for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x += 1) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > rad + (isHoop ? 0.9 : 0)) continue;
        if (!isHead && d < rad - 3.2) continue;
        let col = M.oakHoney;
        let mat = 1;
        if (isHoop && d >= rad - 1.0) {
          col = M.wroughtIron;
          mat = MAT_IRON;
        } else if (isHead && d < rad - 3.0) {
          col = M.woodEnd;
        } else if (Math.round(Math.atan2(y - cy, x - cx) * 12) % 3 === 0) {
          col = M.cedarWarm;
        }
        g.set(x, y, z, evalColor(col, x, y, z), mat);
      }
    }
  }

  // Top oak bung & S-curved translucent-glass fermentation airlock bubbler (reaching y = 89!)
  lathe(g, cx, 34, [[70, 4.2], [75, 3.2]], M.cedarDark, 1);
  sweepLimb(g, [
    [cx, 75, 34, 1.8, 1.8, 1.8],
    [cx - 4, 80, 34, 2.8, 2.8, 2.8],
    [cx + 4, 83, 34, 2.8, 2.8, 2.8],
    [cx + 2, 89, 34, 1.8, 1.8, 1.8],
  ], M.glassAqua, MAT_GLASS);

  // Engraved wheat-sheaf vintage crest plaque & turned brass spigot valve on front head (+Z = 59..68)
  g.box(cx - 10, 44, 58, cx + 10, 56, 60, M.pineLight, 1);
  relief(g, cx - 10, 44, 60, 20, 12, M.brassGold);
  g.ellipsoid(cx, 50, 61, 5.0, 2.5, 1.2, M.honeyAmber, 1);

  sweepLimb(g, [
    [cx, 28, 58, 3.0, 3.0, 3.0],
    [cx, 28, 66, 2.2, 2.2, 2.2],
    [cx, 22, 67, 1.8, 1.8, 1.8],
  ], M.brassGold, MAT_IRON);
  g.box(cx - 4, 31, 63, cx + 4, 33, 65, M.brassLight, MAT_IRON);

  // Glazed stoneware tasting jug & wooden mug on front drip tray catching amber ale!
  latheHollow(g, {
    cx,
    cz: 64,
    profile: [[4, 6.5, 6.5], [11, 9.0, 9.0], [18, 5.5, 5.5], [20, 6.5, 6.5]],
    wall: 2.2,
    floorTopY: 7,
    outerColor: M.terracotta,
    innerColor: M.honeyAmber,
    mat: 1,
  });
  strand(g, [[cx, 22, 67], [cx, 18, 65]], M.honeyAmber, 1.0, 1);
  // Sample oak ale tankard with frothy foam head at front-right
  latheHollow(g, {
    cx: 77,
    cz: 56,
    profile: [[4, 6.0, 6.0], [17, 5.5, 5.5]],
    wall: 1.8,
    floorTopY: 6,
    outerColor: M.oakHoney,
    innerColor: M.honeyAmber,
    bandY: 11,
    bandColor: M.brassGold,
    mat: 1,
  });
  g.ellipsoid(77, 18, 56, 5.2, 2.2, 5.2, M.milkWhite, 1);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 18. c6_home_copper_alembic_still — 红铜蒸馏器 (~1.57m x 1.82m x 0.86m, vs = 0.016m)
 * ========================================================================== */
function buildCopperAlembicStill(id, ctx) {
  const g = grid(108, 114, 64, 0.016);

  const B = {
    bluestoneDark: block16(M.bluestoneDark),
    bluestone: block16(M.bluestone),
    redBrick: block16(M.redBrick),
    brickMortar: block16(M.brickMortar),
    castIron: block16(M.castIron),
    wroughtIron: block16(M.wroughtIron),
    copperBody: block16(M.copperBody),
    copperBright: block16(M.copperBright),
    brassGold: block16(M.brassGold),
    brassLight: block16(M.brassLight),
    cedarDark: block16(M.cedarDark),
    oakHoney: block16(M.oakHoney),
    waterAqua: block16(M.waterAqua),
    glassAqua: block8(M.glassAqua),
    barkRough: block8(M.barkRough),
  };

  // Stepped brick & bluestone distillery floor plinth uniting firebox, condenser stand & receiver jar (y=0..4)
  g.box(5, 0, 6, 102, 4, 58, B.bluestoneDark, 1);

  // Left: Solid-core red-brick wood-fired masonry furnace hearth with carved stoke firebox (+Z)
  lathe(g, 30, 32, [[4, 21], [17, 20.5], [32, 20]], B.redBrick, 1);
  lathe(g, 30, 32, [[18, 21.0], [19, 21.0]], B.brickMortar, 1);
  lathe(g, 30, 32, [[33, 22], [34, 22]], B.bluestone, 1);
  g.clearBox(24, 7, 36, 36, 20, 55);
  g.box(23, 20, 48, 37, 22, 52, B.wroughtIron, MAT_IRON);
  g.box(24, 7, 36, 36, 10, 47, M.emberOrange, MAT_EMBER);
  g.box(26, 10, 38, 34, 12, 45, M.emberGold, MAT_EMBER);
  // Rear iron flue chimney pipe behind brick furnace
  g.box(14, 30, 12, 18, 68, 16, B.castIron, MAT_IRON);

  // Closed hammered red-copper boiling cucurbit & onion-dome alembic helm (solid lathe avoids unseen interior cavity!)
  lathe(g, 30, 32, [
    [34, 16],
    [48, 19.5],
    [60, 13.5],
    [74, 17.5],
    [86, 10.0],
    [92, 5.5],
  ], B.copperBody, MAT_IRON);
  lathe(g, 30, 32, [[63, 15.2], [65, 15.2]], B.brassGold, MAT_IRON);
  g.box(27, 73, 49, 33, 78, 50, B.brassLight, MAT_IRON);
  g.box(28, 74, 51, 32, 77, 51, M.milkWhite, 1);

  // Sweeping tapered copper swan-neck vapor lyne arm arching up to y = 113 and descending into condenser (cx=71)
  const swanPts = [
    [30, 91, 32, 4.8, 4.8, 4.8],
    [34, 104, 32, 3.8, 3.8, 3.8],
    [46, 110, 32, 3.2, 3.2, 3.2],
    [59, 105, 32, 2.6, 2.6, 2.6],
    [68, 88, 32, 2.2, 2.2, 2.2],
    [71, 70, 32, 2.0, 2.0, 2.0],
  ];
  sweepLimb(g, swanPts, B.copperBright, MAT_IRON);

  // Right: Extended oak condenser & bottle-resting workbench stand (x = 56..101, z = 15..45, y = 4..25)
  for (const lx of [58, 84, 97]) {
    for (const lz of [17, 41]) {
      g.box(lx, 4, lz, lx + 4, 24, lz + 4, B.cedarDark, 1);
    }
  }
  g.box(56, 22, 15, 101, 25, 45, B.oakHoney, 1);

  // Iron-hooped oak cooling-water condenser tub (solid below water level y=67 -> zero hidden internal walls!)
  latheHollow(g, {
    cx: 71,
    cz: 30,
    profile: [[25, 14.5, 14.5], [48, 16.5, 16.5], [71, 16.0, 16.0]],
    wall: 2.6,
    floorTopY: 67,
    outerColor: B.oakHoney,
    innerColor: B.waterAqua,
    mat: 1,
  });
  for (const hy of [32, 50, 65]) {
    lathe(g, 71, 30, [[hy, 16.8], [hy + 2, 16.8]], B.wroughtIron, MAT_IRON);
  }
  for (let t = 0; t <= 12; t += 1) {
    const a = (t / 12) * Math.PI * 2;
    g.box(
      Math.round(71 + Math.cos(a) * 8) - 1,
      68,
      Math.round(30 + Math.sin(a) * 8) - 1,
      Math.round(71 + Math.cos(a) * 8) + 1,
      69,
      Math.round(30 + Math.sin(a) * 8) + 1,
      B.copperBright,
      MAT_IRON
    );
  }

  // Bare right-hand oak bottle shelf (x = 90..101, z = 16..44, surfaceTopY = 26 * 0.016 = 0.416m)
  g.clearBox(90, 26, 16, 101, 48, 44);

  // Lower copper distillate outlet spout pouring into celadon-aqua receiver demijohn (mat = 1 -> 3 draws!)
  g.box(70, 28, 45, 72, 30, 52, B.copperBright, MAT_IRON);
  lathe(g, 71, 51, [[5, 6.5], [14, 8.5], [22, 4.0], [26, 4.5]], B.glassAqua, 1);
  fillDisc(g, 71, 26, 51, 2.5, 2.5, M.waterFoam, 1);

  // Stack of split firewood billets beside furnace on front-left
  for (const [fx, fy] of [[49, 6], [53, 6], [51, 10]]) {
    g.box(fx - 1, fy - 1, 42, fx + 2, fy + 1, 53, B.barkRough, 1);
    g.box(fx - 1, fy - 1, 54, fx + 2, fy + 1, 54, M.woodEnd, 1);
  }

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * Part 1 Socket & Support-Surface Metadata Helpers (W03 Target Items Only)
 * ========================================================================== */

const round4 = (n) => Math.round(n * 10000) / 10000;

function makeLocalSocketTransform(socketId, x, y, z, yawRad = 0, parentBoneId = 'root') {
  const half = yawRad * 0.5;
  const sinHalf = round4(Math.sin(half));
  const cosHalf = round4(Math.cos(half));
  const cosYaw = round4(Math.cos(yawRad));
  const sinYaw = round4(Math.sin(yawRad));
  const px = round4(x);
  const py = round4(y);
  const pz = round4(z);

  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: Object.freeze({ x: 0, y: sinHalf, z: 0, w: cosHalf }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
    localMatrix: Object.freeze([
      cosYaw, 0, -sinYaw, 0,
      0, 1, 0, 0,
      sinYaw, 0, cosYaw, 0,
      px, py, pz, 1,
    ]),
  });
}

function makeV3InteractionSocket({
  entityId,
  socketSuffix,
  actionId,
  actorAnchor = 'feet',
  approachPos,
  contactPos,
  exitPos,
  yawRad = Math.PI,
}) {
  const socketId = `sock_${entityId}_${socketSuffix}`;
  return Object.freeze({
    id: socketId,
    entityId,
    floorId: 0,
    actionId,
    approachLocal: makeLocalSocketTransform(`${socketId}_approach`, approachPos.x, approachPos.y, approachPos.z, yawRad),
    contactLocal: makeLocalSocketTransform(`${socketId}_contact`, contactPos.x, contactPos.y, contactPos.z, yawRad),
    exitLocal: makeLocalSocketTransform(`${socketId}_exit`, exitPos.x, exitPos.y, exitPos.z, yawRad),
    actorAnchor,
    approachRadius: 0.64,
    facingTolerance: 0.2618,
    alignDuration: 0.24,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

/* ============================================================================
 * Part 1 Mastercraft Upgrade Table (18 Entries)
 * ========================================================================== */

export const HOMESTEAD_PART1_BUILDERS = Object.freeze({
  c6_home_wisteria_grape_trellis: {
    vs: 0.018,
    span: [154, 133, 118],
    build: buildWisteriaGrapeTrellis,
    metaPatch: {
      seatY: 0.486,
    },
    socketsSpec: [
      {
        socketSuffix: 'sit_shade_bench',
        actionId: 'rest_under_grape_trellis',
        actorAnchor: 'pelvis',
        approachPos: { x: 0, y: 0, z: 1.44 },
        contactPos: { x: -0.18, y: 0.486, z: -0.48 },
        exitPos: { x: 0, y: 0, z: 1.58 },
        yawRad: 0,
      },
    ],
  },
  c6_home_gabled_wood_beehive: { vs: 0.014, span: [80, 103, 66], build: buildGabledWoodBeehive },
  c6_home_glass_greenhouse: {
    vs: 0.019,
    span: [154, 132, 112],
    build: buildGlassGreenhouse,
    metaPatch: {
      surfaceTopY: 0.931,
      supportRects: Object.freeze([
        Object.freeze({ x: 1.102, z: 0.285, hx: 0.114, hz: 0.285 }),
      ]),
    },
    socketsSpec: [
      {
        socketSuffix: 'tend_seedlings',
        actionId: 'water_greenhouse_plants',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 1.45 },
        contactPos: { x: 0, y: 0, z: 1.08 },
        exitPos: { x: 0, y: 0, z: 1.6 },
        yawRad: Math.PI,
      },
    ],
  },
  c6_home_herb_wood_planter: {
    vs: 0.014,
    span: [87, 74, 54],
    build: buildHerbWoodPlanter,
    metaPatch: {
      surfaceTopY: 0.378,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.441, z: 0.245, hx: 0.098, hz: 0.077 }),
      ]),
    },
  },
  c6_home_compost_ferment_bin: { vs: 0.015, span: [96, 77, 59], build: buildCompostFermentBin },
  c6_home_timber_livestock_pen: {
    vs: 0.02,
    span: [156, 94, 122],
    build: buildTimberLivestockPen,
    socketsSpec: [
      {
        socketSuffix: 'tend_livestock_gate',
        actionId: 'tend_paddock_livestock',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 1.74 },
        contactPos: { x: 0, y: 0, z: 1.24 },
        exitPos: { x: 0, y: 0, z: 1.9 },
        yawRad: Math.PI,
      },
    ],
  },
  c6_home_sloped_wood_henhouse: {
    vs: 0.016,
    span: [109, 104, 115],
    build: buildSlopedWoodHenhouse,
    socketsSpec: [
      {
        socketSuffix: 'collect_eggs_side',
        actionId: 'gather_henhouse_eggs',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 1.32 },
        contactPos: { x: 0, y: 0, z: 0.96 },
        exitPos: { x: 0, y: 0, z: 1.48 },
        yawRad: Math.PI,
      },
    ],
  },
  c6_home_wood_milking_stand: {
    vs: 0.015,
    span: [104, 90, 59],
    build: buildWoodMilkingStand,
    metaPatch: {
      surfaceTopY: 0.39,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.0075, z: -0.0975, hx: 0.3675, hz: 0.195 }),
      ]),
    },
  },
  c6_home_hay_feeding_trough: { vs: 0.016, span: [112, 87, 51], build: buildHayFeedingTrough },
  c6_home_wool_shearing_table: {
    vs: 0.014,
    span: [102, 76, 61],
    build: buildWoolShearingTable,
    metaPatch: {
      surfaceTopY: 0.602,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.084, z: 0.14, hx: 0.238, hz: 0.119 }),
      ]),
    },
  },
  c6_home_bluestone_water_trough: { vs: 0.015, span: [105, 76, 53], build: buildBluestoneWaterTrough },
  c6_home_lakeside_fishing_dock: {
    vs: 0.019,
    span: [161, 82, 91],
    build: buildLakesideFishingDock,
    metaPatch: {
      surfaceTopY: 0.57,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.6745, z: -0.0095, hx: 0.285, hz: 0.437 }),
      ]),
    },
    socketsSpec: [
      {
        socketSuffix: 'sit_fishing_stool',
        actionId: 'angle_at_lakeside_dock',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.03, y: 0, z: 1.25 },
        contactPos: { x: -0.03, y: 0.78, z: 0.05 },
        exitPos: { x: -0.03, y: 0, z: 1.4 },
        yawRad: Math.PI,
      },
    ],
  },
  c6_home_willow_fish_creel: { vs: 0.014, span: [58, 54, 42], build: buildWillowFishCreel },
  c6_home_net_drying_rack: {
    vs: 0.017,
    span: [134, 113, 51],
    build: buildNetDryingRack,
    metaPatch: {
      surfaceTopY: 0.255,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.1785, z: 0.323, hx: 0.3485, hz: 0.0765 }),
      ]),
    },
    socketsSpec: [
      {
        socketSuffix: 'mend_fishing_net',
        actionId: 'mend_hemp_fishing_net',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.92 },
        contactPos: { x: 0, y: 0, z: 0.58 },
        exitPos: { x: 0, y: 0, z: 1.06 },
        yawRad: Math.PI,
      },
    ],
  },
  c6_home_live_fish_tub: { vs: 0.015, span: [76, 62, 65], build: buildLiveFishTub },
  c6_home_mooring_wood_post: { vs: 0.015, span: [56, 78, 48], build: buildMooringWoodPost },
  c6_home_brewing_oak_cask: { vs: 0.016, span: [84, 91, 68], build: buildBrewingOakCask },
  c6_home_copper_alembic_still: {
    vs: 0.016,
    span: [98, 114, 54],
    build: buildCopperAlembicStill,
    metaPatch: {
      surfaceTopY: 0.416,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.664, z: -0.048, hx: 0.088, hz: 0.208 }),
      ]),
    },
  },
});


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _parseAtFwTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const raw = val.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw.slice(1), 16);
    if (/^0x[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw.slice(2), 16);
    if (/^[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw, 16);
  }
  return fallback;
}

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _normalizeAtFwGlassPane(p) {
  if (!p || typeof p !== 'object') return p;
  const needsTint =
    typeof p.tint === 'string' ||
    (p.tint === undefined && (p.tintHex !== undefined || p.colorHex !== undefined || p.color !== undefined));
  if (Array.isArray(p.position) && Array.isArray(p.size) && p.rot === undefined && !needsTint) {
    return p;
  }
  const position = Array.isArray(p.position)
    ? p.position
    : Array.isArray(p.pos)
      ? p.pos
      : Number.isFinite(p.cx)
        ? [p.cx, p.cy, p.cz]
        : null;
  const size = Array.isArray(p.size)
    ? p.size
    : Number.isFinite(p.w) && Number.isFinite(p.h)
      ? [p.w, p.h]
      : Number.isFinite(p.widthM) && Number.isFinite(p.heightM)
        ? [p.widthM, p.heightM]
        : null;
  if (!position || !size) return p;
  const rotation = Array.isArray(p.rotation)
    ? p.rotation
    : Array.isArray(p.rot)
      ? p.rot
      : [p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0];
  return Object.freeze({
    position: Object.freeze([...position]),
    size: Object.freeze([...size]),
    rotation: Object.freeze([...rotation]),
    tint: _parseAtFwTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
    ...(Number.isFinite(p.opacity) ? { opacity: p.opacity } : {}),
  });
}

function _normalizeAtFwClothPart(p, idx) {
  if (!p || typeof p !== 'object') return p;
  const pin = p.pin === 'left' ? 'left' : 'top';
  const hasBadPin = p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left';
  const needsTint =
    typeof p.tint === 'string' ||
    (p.tint === undefined && (p.color !== undefined || p.colorHex !== undefined || p.tintHex !== undefined));
  if (
    Array.isArray(p.position) &&
    Array.isArray(p.size) &&
    Array.isArray(p.rotation) &&
    !hasBadPin &&
    !needsTint &&
    Number.isFinite(p.amplitude) &&
    Number.isFinite(p.phase)
  ) {
    return p;
  }
  const size = Array.isArray(p.size)
    ? p.size
    : Number.isFinite(p.w) && Number.isFinite(p.h)
      ? [p.w, p.h]
      : Number.isFinite(p.widthM) && Number.isFinite(p.heightM)
        ? [p.widthM, p.heightM]
        : null;
  let position = null;
  if (Array.isArray(p.position)) {
    position = p.position;
  } else if (Array.isArray(p.pos)) {
    position = p.pos;
  } else if (Array.isArray(p.anchor) && size) {
    const centerY = pin === 'top' ? +(p.anchor[1] - size[1] * 0.5).toFixed(5) : p.anchor[1];
    position = [p.anchor[0], centerY, p.anchor[2]];
  } else if (Number.isFinite(p.cx)) {
    position = [p.cx, p.cy, p.cz];
  }
  if (!position || !size) return p;
  const idStr = typeof p.id === 'string' ? p.id : '';
  const defaultRot =
    Array.isArray(p.anchor) && /_left$/i.test(idStr)
      ? [0, -Math.PI * 0.5, 0]
      : Array.isArray(p.anchor) && /_right$/i.test(idStr)
        ? [0, Math.PI * 0.5, 0]
        : [p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0];
  const rotation = Array.isArray(p.rotation) ? p.rotation : Array.isArray(p.rot) ? p.rot : defaultRot;
  return Object.freeze({
    position: Object.freeze([...position]),
    size: Object.freeze([...size]),
    rotation: Object.freeze([...rotation]),
    tint: _parseAtFwTint(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626),
    pin,
    amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
    phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
  });
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.length > 0) {
    let changed = false;
    const next = handle.glassPanes.map((p) => {
      const np = _normalizeAtFwGlassPane(p);
      if (np !== p) changed = true;
      return np;
    });
    if (changed) handle.glassPanes = Object.freeze(next);
  }
  if (Array.isArray(handle.clothParts) && handle.clothParts.length > 0) {
    let changed = false;
    const next = handle.clothParts.map((p, idx) => {
      const np = _normalizeAtFwClothPart(p, idx);
      if (np !== p) changed = true;
      return np;
    });
    if (changed) handle.clothParts = Object.freeze(next);
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.02,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  const specGrade =
    typeof handle.spec?.grade === 'string'
      ? handle.spec.grade
      : typeof mod?.spec?.grade === 'string'
        ? mod.spec.grade
        : null;
  if (!handle.grade || typeof handle.grade !== 'string') handle.grade = specGrade || 'v3_mastercraft';
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic && rawAtomic.version === 1 && ('ports' in rawAtomic) !== ('item' in rawAtomic)) {
    handle.atomicSpec = rawAtomic;
  } else if (rawAtomic) {
    if (!handle.atomicMetadata) handle.atomicMetadata = rawAtomic;
    delete handle.atomicSpec;
  }
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const origInspect = opts.inspectGrid;
  const mergedCtx = {
    ...opts,
    lodLevel: opts.lodLevel ?? opts.lod ?? 0,
    ...(cfg.clearZeroColorVoxels
      ? {
          inspectGrid(g, tag) {
            if (g?.cells) {
              for (let i = 0; i < g.cells.length; i += 1) {
                if (g.cells[i] === 0x01000000) g.cells[i] = 0;
              }
            }
            return origInspect?.(g, tag);
          },
        }
      : {}),
  };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = upgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const hasV1Atomic = Boolean(
    cfg.mod.atomicSpec &&
      cfg.mod.atomicSpec.version === 1 &&
      ('ports' in cfg.mod.atomicSpec) !== ('item' in cfg.mod.atomicSpec)
  );
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (hasV1Atomic && !fmMod.storageProfile) delete nextFm.storageProfile;
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.spec?.waterBasin ? { waterBasin: cfg.mod.spec.waterBasin } : {}),
    ...(hasV1Atomic ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(!hasV1Atomic && cfg.mod.atomicSpec ? { atomicMetadata: cfg.mod.atomicSpec } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  const _rawArts = out.furnishingMeta?.articulations;
  if (Array.isArray(_rawArts) && _rawArts.length > 0 && _rawArts.some((a) => !a || !['slide', 'hinge', 'pivot'].includes(a.type) || !Number.isFinite(a.type === 'slide' ? a.distance : a.angle))) {
    const _dropNodes = new Set(_rawArts.map((a) => a?.node).filter(Boolean));
    const _fmCopy = { ...out.furnishingMeta };
    delete _fmCopy.articulations;
    if (Array.isArray(_fmCopy.interactionSockets)) {
      _fmCopy.interactionSockets = Object.freeze(_fmCopy.interactionSockets.map((s) => { if (!s || !('part' in s)) return s; const { part: _p, ...rs } = s; return Object.freeze(rs); }));
      out.interactionSockets = _fmCopy.interactionSockets;
    }
    out.furnishingMeta = Object.freeze(_fmCopy);
    out.articulationMetadata = _rawArts;
    if (out.atomicSpec && Array.isArray(out.atomicSpec.ports) && _dropNodes.size > 0) {
      out.atomicSpec = Object.freeze({ ...out.atomicSpec, ports: Object.freeze(out.atomicSpec.ports.map((pt) => { if (!pt || !('node' in pt) || !_dropNodes.has(pt.node)) return pt; const { node: _n, ...rp } = pt; return Object.freeze(rp); })) });
    }
  }
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c6_home_brewing_oak_cask: Object.freeze({ mod: _atFwMod0, vs: 0.016, span: Object.freeze([81, 79, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.648, y: 0, z: -0.512 }), max: Object.freeze({ x: 0.648, y: 1.264, z: 0.512 }) }), oneArg: false }),
  c6_home_compost_ferment_bin: Object.freeze({ mod: _atFwMod1, vs: 0.015, span: Object.freeze([108, 76, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.81, y: 0, z: -0.435 }), max: Object.freeze({ x: 0.81, y: 1.14, z: 0.435 }) }), oneArg: false }),
  c6_home_copper_alembic_still: Object.freeze({ mod: _atFwMod2, vs: 0.016, span: Object.freeze([103, 113, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -0.824, y: 0, z: -0.392 }), max: Object.freeze({ x: 0.824, y: 1.808, z: 0.392 }) }), oneArg: false }),
  c6_home_gabled_wood_beehive: Object.freeze({ mod: _atFwMod3, vs: 0.014, span: Object.freeze([69, 103, 55]), bounds: Object.freeze({ min: Object.freeze({ x: -0.483, y: 0, z: -0.385 }), max: Object.freeze({ x: 0.483, y: 1.442, z: 0.385 }) }), oneArg: false }),
  c6_home_glass_greenhouse: Object.freeze({ mod: _atFwMod4, vs: 0.02, span: Object.freeze([136, 124, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -1.36, y: 0, z: -1 }), max: Object.freeze({ x: 1.36, y: 2.48, z: 1 }) }), oneArg: false }),
  c6_home_herb_wood_planter: Object.freeze({ mod: _atFwMod5, vs: 0.014, span: Object.freeze([93, 68, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.651, y: 0, z: -0.378 }), max: Object.freeze({ x: 0.651, y: 0.952, z: 0.378 }) }), oneArg: false }),
  c6_home_lakeside_fishing_dock: Object.freeze({ mod: _atFwMod6, vs: 0.02, span: Object.freeze([114, 79, 73]), bounds: Object.freeze({ min: Object.freeze({ x: -1.14, y: 0, z: -0.73 }), max: Object.freeze({ x: 1.14, y: 1.58, z: 0.73 }) }), oneArg: false }),
  c6_home_live_fish_tub: Object.freeze({ mod: _atFwMod7, vs: 0.015, span: Object.freeze([80, 64, 65]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6, y: 0, z: -0.4875 }), max: Object.freeze({ x: 0.6, y: 0.96, z: 0.4875 }) }), oneArg: false }),
  c6_home_net_drying_rack: Object.freeze({ mod: _atFwMod8, vs: 0.017, span: Object.freeze([129, 114, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -1.0965, y: 0, z: -0.3995 }), max: Object.freeze({ x: 1.0965, y: 1.938, z: 0.3995 }) }), oneArg: false }),
  c6_home_willow_fish_creel: Object.freeze({ mod: _atFwMod9, vs: 0.014, span: Object.freeze([55, 42, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -0.385, y: 0, z: -0.259 }), max: Object.freeze({ x: 0.385, y: 0.588, z: 0.259 }) }), oneArg: false }),
  c6_home_wood_milking_stand: Object.freeze({ mod: _atFwMod10, vs: 0.015, span: Object.freeze([104, 91, 59]), bounds: Object.freeze({ min: Object.freeze({ x: -0.78, y: 0, z: -0.4425 }), max: Object.freeze({ x: 0.78, y: 1.365, z: 0.4425 }) }), oneArg: false }),
  c6_home_wool_shearing_table: Object.freeze({ mod: _atFwMod11, vs: 0.015, span: Object.freeze([97, 73, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7275, y: 0, z: -0.3675 }), max: Object.freeze({ x: 0.7275, y: 1.095, z: 0.3675 }) }), oneArg: false }),
  c6_home_bluestone_water_trough: Object.freeze({ mod: _atFwMod12, vs: 0.016, span: Object.freeze([110, 66, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.88, y: 0, z: -0.48 }), max: Object.freeze({ x: 0.88, y: 1.056, z: 0.48 }) }), oneArg: true, waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "bluestone_spring_trough_cavity", outlineXZ: Object.freeze([Object.freeze([-0.476, -0.204]), Object.freeze([0.652, -0.204]), Object.freeze([0.652, 0.22]), Object.freeze([-0.476, 0.22])]), bottomY: 0.32, levelY: 0.616, rimY: 0.64, waveM: 0.01 })]), flows: Object.freeze([Object.freeze({ id: "bamboo_spring_spout_pour", kind: "pour", source: Object.freeze([-0.32, 0.824, 0.008]), receiver: "bluestone_spring_trough_cavity", landingXZ: Object.freeze([-0.22, 0.008]), widthM: 0.036 })]) }) }),
  c6_home_hay_feeding_trough: Object.freeze({ mod: _atFwMod13, vs: 0.016, span: Object.freeze([101, 83, 53]), bounds: Object.freeze({ min: Object.freeze({ x: -0.808, y: 0, z: -0.424 }), max: Object.freeze({ x: 0.808, y: 1.328, z: 0.424 }) }), oneArg: true, waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "manger_side_drinking_basin", outlineXZ: Object.freeze([Object.freeze([0.284, -0.292]), Object.freeze([0.74, -0.292]), Object.freeze([0.74, 0.292]), Object.freeze([0.284, 0.292])]), bottomY: 0.4, levelY: 0.592, rimY: 0.672, waveM: 0.008 })]), flows: Object.freeze([]) }) }),
});

export function upgradeHomesteadPart1Entry(entry) {
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const spec = HOMESTEAD_PART1_BUILDERS[entry.id];
  if (!spec) return entry;
  const base = upgrade(entry, spec.build, spec.vs, spec.span);
  if (!spec.metaPatch && !spec.socketsSpec) return base;
  const nextSockets = spec.socketsSpec
    ? Object.freeze(spec.socketsSpec.map((s) => makeV3InteractionSocket({ entityId: entry.id, ...s })))
    : base.interactionSockets;
  const nextFurnishingMeta = Object.freeze({
    ...base.furnishingMeta,
    interactionSockets: nextSockets,
    ...(spec.metaPatch || {}),
  });
  return Object.freeze({
    ...base,
    interactionSockets: nextSockets,
    furnishingMeta: nextFurnishingMeta,
  });
}
