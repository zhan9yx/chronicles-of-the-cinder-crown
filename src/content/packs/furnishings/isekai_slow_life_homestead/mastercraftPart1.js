/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 07 (Carbon-02): Part 1 / 2 V3 Mastercraft Rework (18 Entries)
 * for `pack_c6_isekai_slow_life_homestead` (`furnishings_and_interiors`).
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

const MAT_IRON = 'hammered_iron';
const MAT_GLASS = 'translucent_glass';
const MAT_EMBER = 'emissive_ember';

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
 * 1. c6_home_wisteria_grape_trellis — 紫藤葡萄架 (~2.84m x 2.41m x 2.20m, vs = 0.018m)
 * ========================================================================== */
function buildWisteriaGrapeTrellis(id, ctx) {
  const g = grid(162, 136, 126, 0.018);

  // Flagstone garden terrace pad uniting all 4 stone pier bases & garden bench (y = 0..3)
  const tileGrey = (x, y, z) => M.cobbleGrey((x >> 2) << 2, (y >> 2) << 2, (z >> 2) << 2);
  const tileBlue = (x, y, z) => M.bluestone((x >> 2) << 2, (y >> 2) << 2, (z >> 2) << 2);
  g.box(8, 0, 8, 153, 2, 117, tileGrey, 1);
  for (let z = 12; z <= 112; z += 14) {
    for (let x = 12; x <= 148; x += 16) {
      g.box(x, 2, z, x + 13, 3, z + 11, ((x + z) % 3 === 0) ? tileBlue : tileGrey, 1);
    }
  }
  // Mossy soil pockets around post corners
  g.ellipsoid(22, 3, 22, 11, 2, 10, M.leafDeep, 1);
  g.ellipsoid(139, 3, 103, 11, 2, 10, M.leafDeep, 1);

  // 4 carved bluestone column shoes + mortised cedar posts + knee braces (y = 3..108)
  const posts = [
    [20, 20, 1, 1],
    [141, 20, -1, 1],
    [20, 105, 1, -1],
    [141, 105, -1, -1],
  ];
  for (const [px, pz, sx, sz] of posts) {
    g.box(px - 6, 3, pz - 6, px + 6, 10, pz + 6, M.bluestoneDark, 1);
    g.box(px - 5, 10, pz - 5, px + 5, 12, pz + 5, M.bluestone, 1);
    g.box(px - 4, 12, pz - 4, px + 4, 108, pz + 4, M.cedarDark, 1);
    // Brass mortise strap bands
    g.box(px - 5, 48, pz - 5, px + 5, 50, pz + 5, M.brassGold, MAT_IRON);
    g.box(px - 5, 92, pz - 5, px + 5, 94, pz + 5, M.brassGold, MAT_IRON);
    // Diagonal cedar knee braces into overhead beams
    strand(g, [[px + sx * 4, 88, pz], [px + sx * 18, 106, pz]], M.cedarWarm, 2.4, 1);
    strand(g, [[px, 88, pz + sz * 4], [px, 106, pz + sz * 16]], M.cedarWarm, 2.4, 1);
  }

  // Arched longitudinal main girders & cross-lattice pergola rafters (y = 105..122)
  for (const bz of [20, 105]) {
    for (let x = 4; x <= 157; x += 1) {
      const arch = Math.round(Math.sin((Math.max(0, Math.min(153, x - 4)) / 153) * Math.PI) * 8);
      g.box(x, 105 + arch, bz - 3, x, 111 + arch, bz + 3, M.cedarWarm, 1);
    }
  }
  for (let rx = 14; rx <= 148; rx += 13) {
    const arch = Math.round(Math.sin(((rx - 4) / 153) * Math.PI) * 8);
    g.box(rx - 1, 111 + arch, 4, rx + 2, 115 + arch, 121, M.cedarDark, 1);
  }
  for (let lz = 14; lz <= 112; lz += 14) {
    for (let x = 8; x <= 153; x += 1) {
      const arch = Math.round(Math.sin(((x - 4) / 153) * Math.PI) * 8);
      g.box(x, 115 + arch, lz - 1, x, 117 + arch, lz + 1, M.oakHoney, 1);
    }
  }

  // Gnarled spiralling old wisteria & grapevine trunks wrapping NW & SE posts up to canopy!
  for (const [px, pz] of [[20, 20], [141, 105]]) {
    const vinePts = [];
    for (let s = 0; s <= 18; s += 1) {
      const y = 4 + s * 6;
      const a = s * 0.72;
      vinePts.push([px + Math.cos(a) * 6.2, y, pz + Math.sin(a) * 6.2, 2.8 - s * 0.06, 2.6, 2.8 - s * 0.06]);
    }
    sweepLimb(g, vinePts, M.vineTrunk, 1);
  }

  // Lush multi-layered green vine canopy blanket draped across the arched pergola (y = 117..132)
  const leafSheet = (painter) => (x, y, z) => painter((x >> 2) << 2, (y >> 2) << 2, (z >> 2) << 2);
  const L_SUN = leafSheet(M.leafSun);
  const L_MID = leafSheet(M.leafMid);
  const L_DEEP = leafSheet(M.leafDeep);
  for (let x = 14; x <= 148; x += 1) {
    const arch = Math.round(Math.sin(((x - 4) / 153) * Math.PI) * 8);
    g.box(x, 118 + arch, 14, x, 120 + arch, 112, L_DEEP, 1);
  }
  for (let z = 14; z <= 112; z += 7) {
    for (let x = 14; x <= 148; x += 7) {
      const arch = Math.round(Math.sin(((x - 4) / 153) * Math.PI) * 8);
      const bump = ((x * 3 + z * 5) % 4);
      g.ellipsoid(
        x,
        120 + arch + bump * 0.55,
        z,
        5.2,
        2.4,
        5.2,
        bump >= 2 ? L_SUN : (bump === 1 ? L_MID : L_DEEP),
        1
      );
    }
  }

  // 22 hanging cascading lilac wisteria blossom racemes & plump purple/jade grape clusters (y = 76..118)
  for (let gx = 24; gx <= 138; gx += 19) {
    for (let gz = 24; gz <= 102; gz += 25) {
      const arch = Math.round(Math.sin(((gx - 4) / 153) * Math.PI) * 8);
      const topY = 114 + arch;
      const isWisteria = ((gx + gz) % 2 === 0);
      if (isWisteria) {
        const drop = 20 + ((gx * 3 + gz) % 12);
        strand(g, [[gx, topY, gz], [gx, topY - drop, gz]], M.leafMid, 0.9, 1);
        for (let k = 0; k <= drop; k += 3) {
          const rad = Math.max(1.3, 4.2 - (k / drop) * 2.8);
          const col = k < drop * 0.4 ? M.wisteriaViolet : (k < drop * 0.78 ? M.wisteriaLilac : M.wisteriaTip);
          g.ellipsoid(gx, topY - k, gz, rad, 2.0, rad, col, 1);
        }
      } else {
        const gCol = (gx % 38 === 24) ? M.grapePurple : M.grapeJade;
        strand(g, [[gx, topY, gz], [gx, topY - 13, gz]], M.vineTrunk, 0.9, 1);
        for (let k = 0; k <= 12; k += 2) {
          const rad = Math.max(1.2, 4.6 - (k / 12) * 3.2);
          g.ellipsoid(gx + (k % 2 ? 0.8 : -0.8), topY - 2 - k, gz, rad, 1.8, rad, gCol, 1);
        }
      }
    }
  }

  // Shaded slatted cedar garden bench under rear beam (x = 46..116, z = 24..46, y = 3..46)
  for (const lx of [50, 112]) {
    g.box(lx - 2, 3, 27, lx + 2, 26, 44, M.cedarDark, 1);
    g.box(lx - 2, 26, 26, lx + 2, 35, 45, M.cedarWarm, 1); // armrests
    g.box(lx - 2, 26, 26, lx + 2, 46, 29, M.cedarDark, 1);
  }
  for (let sz = 29; sz <= 43; sz += 4) {
    g.box(48, 25, sz, 114, 27, sz + 2, M.oakHoney, 1);
  }
  for (const by of [32, 38, 43]) {
    g.box(48, by, 27, 114, by + 2, 28, M.oakHoney, 1);
  }
  // Straw garden sun-hat resting on bench seat
  lathe(g, 96, 36, [[28, 8.5], [29, 7.5], [32, 4.5], [34, 3.8]], M.bambooGold, 1);
  lathe(g, 96, 36, [[30, 5.0], [31, 5.0]], M.wisteriaViolet, 1);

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
 * 3. c6_home_glass_greenhouse — 玻璃花房 (~3.08m x 2.51m x 2.28m, vs = 0.019m)
 * ========================================================================== */
function buildGlassGreenhouse(id, ctx) {
  const g = grid(166, 134, 124, 0.019);

  // Interior & threshold herringbone stone floor slab (y = 0..3)
  g.box(6, 0, 6, 159, 3, 117, M.cobbleGrey, 1);

  // Red-brick dwarf foundation walls (y = 3..26) with stone sill coping (y = 27..29), open front doorway x=66..99
  const wallThick = 6;
  g.box(8, 3, 8, 157, 26, 8 + wallThick, M.redBrick, 1);
  g.box(8, 3, 8, 8 + wallThick, 26, 112, M.redBrick, 1);
  g.box(157 - wallThick, 3, 8, 157, 26, 112, M.redBrick, 1);
  g.box(8, 3, 112 - wallThick, 65, 26, 112, M.redBrick, 1);
  g.box(100, 3, 112 - wallThick, 157, 26, 112, M.redBrick, 1);
  // Stone sill caps atop dwarf brick walls
  g.box(7, 27, 7, 158, 29, 15, M.bluestone, 1);
  g.box(7, 27, 15, 15, 29, 113, M.bluestone, 1);
  g.box(150, 27, 15, 158, 29, 113, M.bluestone, 1);
  g.box(7, 27, 105, 66, 29, 113, M.bluestone, 1);
  g.box(99, 27, 105, 158, 29, 113, M.bluestone, 1);

  // Painted forest-green cast-iron vertical mullions, eave ring, doorway portal & roof rafters
  const postXs = [9, 38, 65, 100, 127, 154];
  for (const px of postXs) {
    g.box(px, 29, 9, px + 3, 86, 12, M.pumpGreen, MAT_IRON);
    g.box(px, 29, 109, px + 3, 86, 112, M.pumpGreen, MAT_IRON);
  }
  for (const pz of [34, 60, 86]) {
    g.box(9, 29, pz, 12, 86, pz + 3, M.pumpGreen, MAT_IRON);
    g.box(154, 29, pz, 157, 86, pz + 3, M.pumpGreen, MAT_IRON);
  }
  // Horizontal mid-transom bar & eave plate
  g.box(8, 56, 8, 157, 58, 11, M.pumpGreen, MAT_IRON);
  g.box(8, 56, 11, 11, 58, 112, M.pumpGreen, MAT_IRON);
  g.box(154, 56, 11, 157, 58, 112, M.pumpGreen, MAT_IRON);
  g.box(8, 56, 110, 66, 58, 112, M.pumpGreen, MAT_IRON);
  g.box(99, 56, 110, 157, 58, 112, M.pumpGreen, MAT_IRON);
  g.box(7, 85, 7, 158, 88, 12, M.pumpGreen, MAT_IRON);
  g.box(7, 85, 109, 158, 88, 114, M.pumpGreen, MAT_IRON);
  g.box(7, 85, 12, 12, 88, 109, M.pumpGreen, MAT_IRON);
  g.box(153, 85, 12, 158, 88, 109, M.pumpGreen, MAT_IRON);

  // Translucent aqua-celadon glass wall panes (`MAT_GLASS`, 4-cell pane shading for clean skylight quads)
  const glassPane = (x, y, z) => M.glassAqua((x >> 2) << 2, (y >> 2) << 2, (z >> 2) << 2);
  const ironFrame = (x, y, z) => M.pumpGreen((x >> 2) << 2, (y >> 2) << 2, (z >> 2) << 2);
  g.box(12, 30, 10, 153, 84, 11, glassPane, MAT_GLASS);
  g.box(10, 30, 12, 11, 84, 109, glassPane, MAT_GLASS);
  g.box(154, 30, 12, 155, 84, 109, glassPane, MAT_GLASS);
  g.box(12, 30, 110, 64, 84, 111, glassPane, MAT_GLASS);
  g.box(101, 30, 110, 153, 84, 111, glassPane, MAT_GLASS);
  // Glass transom above front doorway
  g.box(68, 72, 110, 97, 84, 111, glassPane, MAT_GLASS);
  g.box(65, 70, 109, 100, 72, 112, ironFrame, MAT_IRON);

  // Pitched glazed skylight roof (ridge along X at z = 60, y = 88..126) + propped-open skylight vent!
  for (let dz = -53; dz <= 53; dz += 1) {
    const ry = 124 - Math.round(Math.abs(dz) * 0.68);
    for (let x = 7; x <= 158; x += 1) {
      const isRib = (x - 9) % 29 <= 2 || x <= 9 || x >= 156;
      const inSkylightHole = dz >= 10 && dz <= 30 && x >= 102 && x <= 125;
      if (inSkylightHole && !isRib) continue;
      g.box(x, ry, 60 + dz, x, ry + 1, 60 + dz, isRib ? ironFrame : glassPane, isRib ? MAT_IRON : MAT_GLASS);
    }
    // Glazed end gables at x = 10 and x = 155
    if (Math.abs(dz) <= 49 && ry > 88) {
      g.box(10, 88, 60 + dz, 11, ry, 60 + dz, glassPane, MAT_GLASS);
      g.box(154, 88, 60 + dz, 155, ry, 60 + dz, glassPane, MAT_GLASS);
    }
  }
  // Hinged propped-open skylight sash frame above front-right slope (x=101..126, dz=10..30)
  for (let u = 0; u <= 20; u += 1) {
    const sz = 70 + u;
    const sy = 118 - Math.round(u * 0.32);
    for (let x = 101; x <= 126; x += 1) {
      const border = x <= 102 || x >= 125 || u <= 1 || u >= 19;
      g.set(x, sy, sz, evalColor(border ? ironFrame : glassPane, x, sy, sz), border ? MAT_IRON : MAT_GLASS);
    }
  }
  strand(g, [[114, 98, 90], [114, 111, 89]], M.brassGold, 1.0, MAT_IRON);
  // Cresting ridge beam & brass finials (reaching y = 131)
  g.box(6, 124, 59, 159, 127, 62, M.pumpGreen, MAT_IRON);
  for (let fx = 12; fx <= 154; fx += 28) {
    g.box(fx, 127, 60, fx + 2, 131, 61, M.brassGold, MAT_IRON);
  }

  // Interior two-tier cedar nursery benches along West, East & North walls packed with potted crops!
  g.box(16, 4, 18, 46, 34, 98, M.cedarWarm, 1);
  g.clearBox(19, 4, 22, 46, 30, 94);
  g.box(16, 35, 18, 32, 48, 98, M.oakHoney, 1);

  g.box(119, 4, 18, 149, 34, 98, M.cedarWarm, 1);
  g.clearBox(119, 4, 22, 146, 30, 94);
  g.box(133, 35, 18, 149, 48, 98, M.oakHoney, 1);

  // Potted tomato vines on bamboo stakes (left) & blooming hothouse flowers (right) + brass watering can
  for (const pz of [28, 52, 76]) {
    sculptFlowerPot(g, 24, 49, pz, 5.5, 8, M.leafMid, M.tomatoRed);
    strand(g, [[24, 56, pz], [24, 78, pz]], M.bambooGold, 0.9, 1);
    g.ellipsoid(24, 71, pz, 5.0, 6.0, 5.0, M.leafSun, 1);
    g.ellipsoid(27, 72, pz + 2, 2.0, 2.0, 2.0, M.tomatoRed, 1);

    sculptFlowerPot(g, 39, 35, pz + 8, 5.0, 7, M.sageHerb, M.marigoldGold);
    sculptFlowerPot(g, 141, 49, pz, 5.5, 8, M.leafDeep, M.wisteriaLilac);
    sculptFlowerPot(g, 126, 35, pz + 8, 5.0, 7, M.leafSun, M.tomatoRed);
  }
  // Burlap potting-soil sack under bench & long-spout brass watering can in doorway aisle
  g.ellipsoid(132, 11, 44, 9.0, 7.0, 11.0, M.willowWicker, 1);
  lathe(g, 108, 90, [[4, 5.5], [16, 5.2]], M.brassGold, MAT_IRON);
  strand(g, [[103, 8, 90], [95, 18, 90]], M.brassLight, 1.2, MAT_IRON);
  strand(g, [[113, 15, 90], [116, 11, 90], [113, 7, 90]], M.brassGold, 1.0, MAT_IRON);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 4. c6_home_herb_wood_planter — 香草木花箱 (~1.37m x 0.99m x 0.87m, vs = 0.014m)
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

  // Three stepped iron-strapped cedar herb troughs (high rear, mid center, low front)
  const tiers = [
    { z0: 42, z1: 59, y0: 14, y1: 26, herbs: [['thyme', 16, 48], ['mint', 52, 86]] },
    { z0: 25, z1: 43, y0: 27, y1: 39, herbs: [['rosemary', 16, 50], ['sage', 52, 86]] },
    { z0: 8, z1: 26, y0: 40, y1: 52, herbs: [['lavender', 16, 86]] },
  ];
  for (const T of tiers) {
    g.box(8, T.y0, T.z0, 94, T.y1, T.z1, M.cedarWarm, 1);
    // Wrought-iron corner & center reinforcement straps
    for (const ix of [8, 49, 91]) {
      g.box(ix, T.y0 + 1, T.z0 - 1, ix + 3, T.y1 - 1, T.z1 + 1, M.wroughtIron, MAT_IRON);
    }
    // Rich dark fertile potting soil inside trough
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
      // Wooden variety marker paddle stuck into soil
      const mx = Math.round((hx0 + hx1) * 0.5);
      g.box(mx, T.y1 - 1, T.z1 - 5, mx + 1, T.y1 + 8, T.z1 - 4, M.pineLight, 1);
      g.box(mx - 3, T.y1 + 5, T.z1 - 5, mx + 4, T.y1 + 10, T.z1 - 4, M.birchCream, 1);
    }
  }

  // Steel-blade garden hand trowel parked in front herb bed + copper watering can & extra pots on lower shelf
  strand(g, [[78, 25, 51], [83, 33, 55]], M.steelBright, 1.5, MAT_IRON);
  strand(g, [[83, 33, 55], [88, 39, 58]], M.oakHoney, 1.6, 1);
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
  // Deep golden straw bedding mound under lean-to shelter corner
  for (let z = 14; z <= 68; z += 1) {
    for (let x = 14; x <= 78; x += 1) {
      const h = 4 + ((x * 5 + z * 3) % 3);
      g.box(x, 3, z, x, h, z, ((x + z) % 4 === 0) ? M.alfalfaGold : M.strawHay, 1);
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
  const g = grid(118, 106, 88, 0.016);

  // Grassy scratch-yard & gravel base pad uniting stilts, ramp & grain feeder dish (y = 0..3)
  g.box(6, 0, 8, 112, 3, 81, M.gravelPad, 1);
  g.box(10, 3, 12, 108, 4, 77, M.leafDeep, 1);

  // 4 elevated damp-proof pine stilts with diagonal braces (x=18..78, z=16..64, y=4..32)
  for (const lx of [18, 74]) {
    for (const lz of [16, 60]) {
      g.box(lx, 4, lz, lx + 5, 32, lz + 5, M.cedarDark, 1);
    }
    strand(g, [[lx + 2, 8, 21], [lx + 2, 30, 60]], M.cedarWarm, 1.5, 1);
  }
  // Elevated coop floor deck (y = 32..35)
  g.box(16, 32, 14, 81, 35, 67, M.cedarWarm, 1);

  // Coop walls (x=18..79, z=16..65, +Z front high y=97 sloping to -Z rear y=79 to join overhanging shed roof!)
  for (let z = 16; z <= 65; z += 1) {
    const yTop = Math.round(79 + ((z - 16) / 49) * 18);
    for (let x = 18; x <= 79; x += 1) {
      const onWall = x <= 20 || x >= 77 || z <= 18 || z >= 63;
      if (!onWall) continue;
      const plankCol = (Math.floor((yTop + z) / 6) % 2 === 0) ? M.pineLight : M.oakHoney;
      g.box(x, 36, z, x, yTop, z, plankCol, 1);
    }
  }
  // Arched chicken pop-hole doorway on +X right side (x=77..79, z=36..48, y=36..56) + interior straw & perch
  g.clearBox(76, 36, 36, 80, 55, 48);
  g.box(21, 36, 19, 76, 39, 62, M.strawHay, 1);
  g.box(21, 48, 30, 76, 50, 32, M.cedarDark, 1);
  // Front upper ventilation lattice window (+Z = 63..65, x = 32..65, y = 74..86)
  g.clearBox(32, 74, 62, 65, 86, 66);
  for (let vx = 35; vx <= 62; vx += 6) {
    g.box(vx, 74, 64, vx + 1, 86, 64, M.wroughtIron, MAT_IRON);
  }
  g.box(30, 72, 64, 67, 74, 66, M.cedarDark, 1);

  // Single-pitch overhanging red-cedar shingle shed roof (sloping from +Z front y=98 down to -Z rear y=78)
  for (let z = 10; z <= 72; z += 1) {
    const ry = Math.round(77 + ((z - 10) / 62) * 23);
    const col = (z % 6 === 0) ? M.shingleDark : M.redShingle;
    g.box(12, ry, z, 84, ry + 3, z, col, 1);
  }

  // Projecting side nesting box on -X left wall (x=4..18, z=24..56, y=36..56) with open hinged lid & eggs!
  g.box(5, 36, 24, 18, 52, 56, M.oakHoney, 1);
  g.clearBox(7, 39, 27, 18, 53, 53);
  g.box(7, 39, 27, 17, 45, 53, M.strawHay, 1);
  g.box(7, 39, 40, 17, 50, 41, M.cedarWarm, 1);
  // Warm cream & brown speckled eggs nestled inside both straw compartments!
  g.ellipsoid(11, 47, 32, 2.2, 2.8, 2.2, M.eggCream, 1);
  g.ellipsoid(15, 47, 35, 2.2, 2.8, 2.2, M.eggBrown, 1);
  g.ellipsoid(12, 47, 47, 2.3, 2.8, 2.3, M.eggCream, 1);
  // Propped-open hinged shingle lid above nesting box
  for (let u = 0; u <= 14; u += 1) {
    g.box(18 - u, 56 + Math.round(u * 0.7), 23, 19 - u, 58 + Math.round(u * 0.7), 57, M.redShingle, 1);
  }

  // Cleated wooden chicken walking ramp descending from +X pop-hole (x=79..110, y=35..4) to grain dish!
  for (let u = 0; u <= 31; u += 1) {
    const rx = 79 + u;
    const ry = Math.max(4, Math.round(35 - u * 1.0));
    g.box(rx, ry, 36, rx + 1, ry + 2, 48, M.pineLight, 1);
    if (u % 5 === 2) {
      g.box(rx, ry + 2, 37, rx + 1, ry + 3, 47, M.cedarDark, 1);
    }
  }

  // Terracotta pecking grain dish & water bowl at foot of ramp
  latheHollow(g, {
    cx: 98,
    cz: 63,
    profile: [[4, 7.5, 7.5], [9, 9.5, 9.5]],
    wall: 2.0,
    floorTopY: 6,
    outerColor: M.terracotta,
    innerColor: M.oatGrain,
    mat: 1,
  });
  fillDisc(g, 98, 8, 63, 7.2, 7.2, M.oatGrain, 1);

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
      g.box(x, 38, z, x, 42, z, border ? M.oakHoney : M.birchCream, 1);
    }
  }
  fillDisc(g, 48, 37, 34, 10, 10, M.wroughtIron, MAT_IRON);

  // Leather-padded sheep positioning bolster & steel L-arm grooming tether stanchion (reaching y = 76!)
  sweepLimb(g, [
    [22, 44, 20, 4.0, 3.5, 4.0],
    [48, 44, 18, 4.0, 3.5, 4.0],
    [70, 44, 20, 4.0, 3.5, 4.0],
  ], M.leatherTan, 1);
  g.box(18, 42, 32, 22, 75, 36, M.wroughtIron, MAT_IRON);
  g.box(18, 72, 32, 42, 75, 36, M.wroughtIron, MAT_IRON);
  // Leather collar loop hanging from grooming arm
  for (let a = 0; a <= 14; a += 1) {
    const th = (a / 14) * Math.PI * 2;
    g.ellipsoid(39, 64 + Math.sin(th) * 6, 34 + Math.cos(th) * 4.5, 1.4, 1.4, 1.4, M.leatherTan, 1);
  }
  // Fluffy freshly shorn wool tufts resting on tabletop
  g.ellipsoid(52, 45, 36, 9.0, 4.0, 7.0, M.fleeceWhite, 1);
  g.ellipsoid(60, 45, 39, 6.0, 3.5, 5.5, M.fleeceCream, 1);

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
 * 12. c6_home_lakeside_fishing_dock — 湖畔木钓台 (~3.21m x 1.58m x 1.96m, vs = 0.019m)
 * ========================================================================== */
function buildLakesideFishingDock(id, ctx) {
  const g = grid(172, 86, 106, 0.019);

  // Shallow pebbled lakebed & translucent aqua shoreline water base uniting all 6 pilings (y = 0..5)
  g.box(6, 0, 8, 165, 2, 98, M.gravelPad, 1);
  g.box(6, 2, 8, 42, 5, 98, M.cobbleGrey, 1); // rocky shore bank on -X
  g.box(43, 2, 8, 165, 4, 98, M.waterDeep, 1);
  g.box(43, 4, 8, 165, 5, 98, M.waterAqua, 1);
  // Shoreline reeds on bank
  for (const rz of [16, 22, 84, 90]) {
    strand(g, [[36, 5, rz], [38, 28, rz + 1]], M.bambooGreen, 1.1, 1);
    g.ellipsoid(38, 25, rz + 1, 1.5, 3.5, 1.5, M.cedarDark, 1);
  }

  // 6 preservative-treated round timber pilings driven into lakebed (x = 24, 90, 154; z = 20, 86)
  const pileXs = [24, 90, 154];
  for (const px of pileXs) {
    for (const pz of [20, 86]) {
      const hTop = (px === 154 && pz === 20) ? 81 : 48; // tall lantern post at NE pier corner!
      lathe(g, px, pz, [[2, 4.5], [hTop, 4.0]], M.shipTimber, 1);
      lathe(g, px, pz, [[34, 4.8], [36, 4.8]], M.hempRope, 1);
    }
    // Heavy cross-girder bearer beam under pier deck
    g.box(px - 3, 22, 16, px + 3, 26, 90, M.cedarDark, 1);
  }
  // Longitudinal stringers & gapped oak pier deck planks (y = 26..30, x = 14..160, z = 16..90)
  g.box(14, 25, 22, 160, 27, 26, M.cedarDark, 1);
  g.box(14, 25, 80, 160, 27, 84, M.cedarDark, 1);
  for (let dx = 14; dx <= 158; dx += 6) {
    g.box(dx, 27, 16, dx + 4, 29, 90, (dx % 12 === 14 % 12) ? M.oakHoney : M.cedarWarm, 1);
  }
  // Forged iron mooring ring on pier front nose (+X = 160..165)
  g.box(159, 25, 51, 162, 29, 55, M.wroughtIron, MAT_IRON);
  for (let a = 0; a <= 14; a += 1) {
    const th = (a / 14) * Math.PI * 2;
    g.ellipsoid(163 + Math.cos(th) * 1.5, 23 + Math.sin(th) * 3.2, 53 + Math.cos(th) * 2.5, 1.1, 1.1, 1.1, M.wroughtIron, MAT_IRON);
  }

  // Hanging brass hurricane storm lantern on tall NE corner post (x=154, z=20, y=60..83)
  g.box(138, 77, 19, 155, 80, 22, M.cedarDark, 1);
  strand(g, [[141, 77, 20], [141, 71, 20]], M.wroughtIron, 0.9, MAT_IRON);
  lathe(g, 141, 20, [[58, 4.5], [61, 3.8], [69, 4.5], [71, 2.5]], M.brassGold, MAT_IRON);
  g.clearBox(136, 62, 19, 146, 68, 21);
  g.clearBox(140, 62, 15, 142, 68, 25);
  g.ellipsoid(141, 65, 20, 2.8, 3.4, 2.8, M.emberGold, MAT_EMBER);

  // Twin angled bamboo fishing rods on notched Y-fork timber rod rest at pier head (reaching x=166, y=72!)
  g.box(136, 30, 62, 139, 44, 65, M.cedarDark, 1);
  g.box(136, 30, 76, 139, 44, 79, M.cedarDark, 1);
  g.box(136, 41, 60, 139, 43, 81, M.cedarWarm, 1);
  for (const [rz, tipY] of [[65, 68], [76, 73]]) {
    sweepLimb(g, [
      [112, 30, rz, 1.6, 1.6, 1.6],
      [138, 44, rz, 1.3, 1.3, 1.3],
      [165, tipY, rz, 0.8, 0.8, 0.8],
    ], M.bambooGold, 1);
    // Fishing line dropping vertically from rod tip into the lake water + red-white bobber!
    strand(g, [[165, tipY, rz], [165, 5, rz]], M.fleeceWhite, 0, 1);
    g.ellipsoid(165, 6, rz, 1.8, 2.2, 1.8, M.koiRed, 1);
    g.ellipsoid(165, 8, rz, 1.5, 1.4, 1.5, M.milkWhite, 1);
  }

  // Folding canvas-and-oak camp fishing chair (x = 76..102, z = 44..68, y = 30..58) & live-bait bucket
  for (const cz of [46, 66]) {
    strand(g, [[78, 30, cz], [100, 44, cz]], M.cedarDark, 1.4, 1);
    strand(g, [[100, 30, cz], [78, 44, cz]], M.cedarDark, 1.4, 1);
    strand(g, [[78, 44, cz], [75, 60, cz]], M.cedarDark, 1.4, 1);
  }
  g.box(78, 43, 46, 100, 45, 66, M.birchCream, 1);
  g.box(75, 50, 46, 78, 60, 66, M.birchCream, 1);

  latheHollow(g, {
    cx: 115,
    cz: 46,
    profile: [[30, 6.5, 6.5], [44, 8.0, 8.0]],
    wall: 1.8,
    floorTopY: 32,
    outerColor: M.oakHoney,
    innerColor: M.waterAqua,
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

  // Coastal stone & weathered pier-plank deck base (z = 4..55 -> Z span >= 52!)
  g.box(5, 0, 5, 132, 3, 54, M.cobbleGrey, 1);
  for (let px = 8; px <= 128; px += 9) {
    g.box(px, 3, 7, px + 7, 5, 52, M.shipTimber, 1);
  }

  // Twin cedar A-frame shear-legs at x = 16 & x = 118 rising to ridge crossbeam at y = 106!
  for (const ax of [16, 118]) {
    sweepLimb(g, [[ax, 5, 8, 3.0, 3.0, 3.0], [ax, 108, 29, 2.5, 2.5, 2.5]], M.cedarWarm, 1);
    sweepLimb(g, [[ax, 5, 51, 3.0, 3.0, 3.0], [ax, 108, 31, 2.5, 2.5, 2.5]], M.cedarWarm, 1);
    // Mid A-frame horizontal tie-collar & hemp lashing at apex
    g.box(ax - 2, 52, 18, ax + 2, 55, 42, M.cedarDark, 1);
    g.box(ax - 3, 102, 27, ax + 3, 107, 33, M.hempRope, 1);
  }
  // Overhanging round cedar ridge drying pole (x = 4..133, y = 107, z = 30)
  sweepLimb(g, [[4, 107, 30, 2.8, 2.8, 2.8], [133, 107, 30, 2.8, 2.8, 2.8]], M.pineLight, 1);

  // Stone net-anchor weights, woven mending basket & coiled rope on deck before draping net
  g.ellipsoid(26, 8, 46, 6.5, 4.0, 5.5, M.bluestoneDark, 1);
  latheHollow(g, {
    cx: 108,
    cz: 45,
    profile: [[5, 8.0, 8.0], [15, 10.5, 10.5]],
    wall: 2.0,
    floorTopY: 7,
    outerColor: M.willowWicker,
    innerColor: M.hempRope,
    mat: 1,
  });
  // Net-mending wooden shuttle needles sticking out of basket
  strand(g, [[106, 11, 45], [114, 23, 48]], M.oakHoney, 1.1, 1);
  lathe(g, 88, 46, [[5, 6.5], [10, 5.5]], M.hempRope, 1);

  // Prune BEFORE drape so `g.drapes` indices remain 100% populated (`0 DRAPE_GAP`)!
  pruneToLargestComponent(g);

  // Continuous billowing fishing net draped over the ridge beam down both +Z and -Z slopes (`drape`)!
  drape(
    g,
    84,
    78,
    (u, v) => {
      const x = 25 + u;
      const t = v / 78;
      const sag = Math.sin((u / 84) * Math.PI * 3) * 3.5 * t;
      const y = Math.round(106 - v * 1.18 - Math.max(0, sag));
      const z = Math.round(30 + t * 16 + Math.sin(u * 0.25 + v * 0.18) * 2.2);
      return [x, Math.max(5, y), z];
    },
    M.netTwine
  );
  drape(
    g,
    78,
    68,
    (u, v) => {
      const x = 28 + u;
      const t = v / 68;
      const y = Math.round(106 - v * 1.25);
      const z = Math.round(30 - t * 15 - Math.cos(u * 0.22 + v * 0.16) * 2.0);
      return [x, Math.max(5, y), z];
    },
    M.netTwine
  );

  // Tan cork headline floats along ridge beam, lead sinkers along bottom hem & orange sun-dried sea stars!
  for (let fx = 28; fx <= 106; fx += 11) {
    g.ellipsoid(fx, 110, 30, 3.0, 2.2, 2.4, M.corkFloat, 1);
    g.ellipsoid(fx, 14, 46, 1.8, 2.0, 1.8, M.wroughtIron, MAT_IRON);
  }
  // Two 5-arm orange sun-dried sea stars tangled on front net face
  for (const [sx, sy, sz] of [[48, 66, 38], [84, 52, 41]]) {
    for (let arm = 0; arm < 5; arm += 1) {
      const a = (arm / 5) * Math.PI * 2 - 0.3;
      strand(g, [[sx, sy, sz], [sx + Math.cos(a) * 5, sy + Math.sin(a) * 5, sz + 1]], M.lifeOrange, 1.1, 1);
    }
  }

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
 * 18. c6_home_copper_alembic_still — 红铜蒸馏器 (~1.66m x 1.78m x 0.96m, vs = 0.016m)
 * ========================================================================== */
function buildCopperAlembicStill(id, ctx) {
  const g = grid(108, 114, 64, 0.016);

  // Stepped brick & bluestone distillery floor plinth uniting firebox, condenser stand & receiver jar (y=0..4)
  g.box(5, 0, 6, 102, 4, 58, M.bluestoneDark, 1);

  // Left: Circular red-brick wood-fired masonry furnace hearth (cx=30, cz=32, y = 4..34)
  latheHollow(g, {
    cx: 30,
    cz: 32,
    profile: [[4, 21, 21], [32, 20, 20], [34, 22, 22]],
    wall: 4.5,
    floorTopY: 7,
    outerColor: M.redBrick,
    innerColor: M.castIron,
    rimColor: M.bluestone,
    bandY: 18,
    bandColor: M.brickMortar,
    mat: 1,
  });
  // Arched front stoke doorway (+Z) revealing glowing firewood & orange-gold embers (`MAT_EMBER`)!
  g.clearBox(24, 7, 46, 36, 20, 55);
  g.box(23, 20, 48, 37, 22, 53, M.wroughtIron, MAT_IRON);
  for (let ex = 23; ex <= 37; ex += 3) {
    for (let ez = 25; ez <= 39; ez += 3) {
      g.ellipsoid(ex, 9, ez, 2.4, 1.8, 2.4, ((ex + ez) % 2 === 0) ? M.emberOrange : M.emberGold, MAT_EMBER);
    }
  }
  // Rear iron flue chimney pipe behind brick furnace
  lathe(g, 16, 14, [[30, 3.2], [68, 2.8]], M.castIron, MAT_IRON);

  // Hammered red-copper boiling cucurbit & onion-dome alembic helm (cx=30, cz=32, y = 34..92)
  latheHollow(g, {
    cx: 30,
    cz: 32,
    profile: [
      [34, 16, 16],
      [48, 19.5, 19.5],
      [60, 13.5, 13.5],
      [64, 15.0, 15.0], // riveted brass flange collar
      [74, 17.5, 17.5], // onion-head vapor dome
      [86, 10.0, 10.0],
      [92, 5.5, 5.5],
    ],
    wall: 2.6,
    floorTopY: 38,
    outerColor: M.copperBody,
    innerColor: M.copperBright,
    bandY: 64,
    bandColor: M.brassGold,
    mat: MAT_IRON,
  });
  // Brass dial thermometer gauge mounted on front of onion dome
  fillDisc(g, 30, 75, 50, 4.0, 1.5, M.brassLight, MAT_IRON);
  fillDisc(g, 30, 75, 51, 2.8, 1.0, M.milkWhite, 1);

  // Sweeping tapered copper swan-neck vapor lyne arm arching up to y = 110 and descending into condenser!
  const swanPts = [
    [30, 91, 32, 4.8, 4.8, 4.8],
    [34, 104, 32, 3.8, 3.8, 3.8],
    [46, 110, 32, 3.2, 3.2, 3.2],
    [60, 105, 32, 2.6, 2.6, 2.6],
    [71, 88, 32, 2.2, 2.2, 2.2],
    [74, 70, 32, 2.0, 2.0, 2.0],
  ];
  sweepLimb(g, swanPts, M.copperBright, MAT_IRON);

  // Right: Timber stand (y=4..24) supporting iron-hooped oak cooling-water condenser tub (cx=74, cz=30, y=24..72)
  for (const lx of [60, 86]) {
    for (const lz of [17, 41]) {
      g.box(lx, 4, lz, lx + 4, 24, lz + 4, M.cedarDark, 1);
    }
  }
  g.box(58, 22, 15, 90, 25, 45, M.cedarWarm, 1);
  latheHollow(g, {
    cx: 74,
    cz: 30,
    profile: [[25, 14.5, 14.5], [48, 16.5, 16.5], [71, 16.0, 16.0]],
    wall: 2.6,
    floorTopY: 29,
    outerColor: M.oakHoney,
    innerColor: M.cedarDark,
    mat: 1,
  });
  for (const hy of [32, 50, 65]) {
    lathe(g, 74, 30, [[hy, 16.8], [hy + 2, 16.8]], M.wroughtIron, MAT_IRON);
  }
  // Cooling water & visible copper spiral worm condenser coil inside top of oak tub!
  for (let y = 30; y <= 67; y += 1) {
    fillDisc(g, 74, y, 30, 13.2, 13.2, y >= 66 ? M.waterAqua : M.waterDeep, 1);
  }
  for (let t = 0; t <= 28; t += 1) {
    const a = (t / 28) * Math.PI * 4;
    g.ellipsoid(74 + Math.cos(a) * 8.5, 70 - (t / 28) * 8, 30 + Math.sin(a) * 8.5, 1.6, 1.6, 1.6, M.copperBright, MAT_IRON);
  }

  // Lower copper distillate outlet spout pouring into a translucent aqua-glass spirit receiver demijohn!
  sweepLimb(g, [
    [74, 30, 45, 1.8, 1.8, 1.8],
    [74, 28, 51, 1.5, 1.5, 1.5],
  ], M.copperBright, MAT_IRON);
  latheHollow(g, {
    cx: 74,
    cz: 51,
    profile: [[5, 6.5, 6.5], [14, 8.5, 8.5], [22, 4.0, 4.0], [26, 4.5, 4.5]],
    wall: 1.8,
    floorTopY: 7,
    outerColor: M.glassAqua,
    innerColor: M.waterFoam,
    mat: MAT_GLASS,
  });
  // Stack of split firewood billets beside furnace on front-left
  for (const [fx, fy] of [[50, 6], [54, 6], [52, 10]]) {
    sweepLimb(g, [[fx, fy, 42, 2.0, 2.0, 2.0], [fx, fy, 53, 2.0, 2.0, 2.0]], M.barkRough, 1);
    g.set(fx, fy, 54, M.woodEnd, 1);
  }

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * Part 1 Mastercraft Upgrade Table (18 Entries)
 * ========================================================================== */

export const HOMESTEAD_PART1_BUILDERS = Object.freeze({
  c6_home_wisteria_grape_trellis: { vs: 0.018, span: [154, 133, 118], build: buildWisteriaGrapeTrellis },
  c6_home_gabled_wood_beehive: { vs: 0.014, span: [80, 103, 66], build: buildGabledWoodBeehive },
  c6_home_glass_greenhouse: { vs: 0.019, span: [154, 132, 112], build: buildGlassGreenhouse },
  c6_home_herb_wood_planter: { vs: 0.014, span: [87, 74, 54], build: buildHerbWoodPlanter },
  c6_home_compost_ferment_bin: { vs: 0.015, span: [96, 77, 59], build: buildCompostFermentBin },
  c6_home_timber_livestock_pen: { vs: 0.02, span: [156, 94, 122], build: buildTimberLivestockPen },
  c6_home_sloped_wood_henhouse: { vs: 0.016, span: [109, 104, 74], build: buildSlopedWoodHenhouse },
  c6_home_wood_milking_stand: { vs: 0.015, span: [104, 90, 59], build: buildWoodMilkingStand },
  c6_home_hay_feeding_trough: { vs: 0.016, span: [112, 87, 51], build: buildHayFeedingTrough },
  c6_home_wool_shearing_table: { vs: 0.014, span: [102, 76, 61], build: buildWoolShearingTable },
  c6_home_bluestone_water_trough: { vs: 0.015, span: [105, 76, 53], build: buildBluestoneWaterTrough },
  c6_home_lakeside_fishing_dock: { vs: 0.019, span: [161, 82, 91], build: buildLakesideFishingDock },
  c6_home_willow_fish_creel: { vs: 0.014, span: [58, 54, 42], build: buildWillowFishCreel },
  c6_home_net_drying_rack: { vs: 0.017, span: [134, 113, 51], build: buildNetDryingRack },
  c6_home_live_fish_tub: { vs: 0.015, span: [76, 62, 65], build: buildLiveFishTub },
  c6_home_mooring_wood_post: { vs: 0.015, span: [56, 78, 48], build: buildMooringWoodPost },
  c6_home_brewing_oak_cask: { vs: 0.016, span: [84, 91, 68], build: buildBrewingOakCask },
  c6_home_copper_alembic_still: { vs: 0.016, span: [98, 114, 54], build: buildCopperAlembicStill },
});

export function upgradeHomesteadPart1Entry(entry) {
  const spec = HOMESTEAD_PART1_BUILDERS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
