/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 08 (Carbon-02) & V3.2 Polish (W03 Carbon-08):
 * Part 2 / 2 V3 Mastercraft Finale (18 Entries -> 36/36) for `pack_c6_isekai_slow_life_homestead`.
 *
 * Covers 15 artisan workshop & courtyard daily-living furnishings (`furnishings_and_interiors`)
 * plus 3 orchard fruit tree, terraced tea ridge, and raised pumpkin-tomato garden bed assets
 * (`flora_and_landforms`):
 *   1. `c6_home_treadle_weaving_loom`
 *   2. `c6_home_carpenter_planing_bench`
 *   3. `c6_home_brick_wood_pottery_kiln`
 *   4. `c6_home_herb_drying_rack`
 *   5. `c6_home_stone_flour_quern`
 *   6. `c6_home_sugar_iron_cauldron_stove`
 *   7. `c6_home_indigo_dye_stone_vat`
 *   8. `c6_home_beeswax_candle_bench`
 *   9. `c6_home_hide_stretching_frame`
 *  10. `c6_home_hearthside_bookcase`
 *  11. `c6_home_courtyard_wood_swing`
 *  12. `c6_home_rattan_rocking_chair`
 *  13. `c6_home_wood_chopping_block`
 *  14. `c6_home_hemp_clothesline_rack`
 *  15. `c6_home_patio_tea_table`
 *  16. `c6_home_red_apple_tree`
 *  17. `c6_home_lush_tea_ridge`
 *  18. `c6_home_pumpkin_veggie_bed`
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
import * as _atFwMod0 from './at2_01_home_beeswax_candle_bench.js';
import * as _atFwMod1 from './at2_01_home_carpenter_planing_bench.js';
import * as _atFwMod2 from './at2_01_home_courtyard_wood_swing.js';
import * as _atFwMod3 from './at2_01_home_hemp_clothesline_rack.js';
import * as _atFwMod4 from './at2_01_home_herb_drying_rack.js';
import * as _atFwMod5 from './at2_02_home_hide_stretching_frame.js';
import * as _atFwMod6 from './at2_02_home_indigo_dye_stone_vat.js';
import * as _atFwMod7 from './at2_02_home_patio_tea_table.js';
import * as _atFwMod8 from './at2_02_home_rattan_rocking_chair.js';
import * as _atFwMod9 from './at2_02_home_stone_flour_quern.js';
import * as _atFwMod10 from './at2_02_home_treadle_weaving_loom.js';
import * as _atFwMod11 from './at2_03_home_wood_chopping_block.js';
import * as _atFwMod12 from './hm_03_brick_wood_pottery_kiln.js';
import * as _atFwMod13 from './hm_03_hearthside_bookcase.js';
import * as _atFwMod14 from './hm_03_sugar_cauldron_stove.js';

const MAT_IRON = 'iron';
const MAT_GLASS = 'translucent_glass';
const MAT_EMBER = 'emissive_ember';

const block2 = (fn) => (x, y, z) => fn((x >> 1) << 1, (y >> 1) << 1, (z >> 1) << 1);
const block4 = (fn) => (x, y, z) => fn((x >> 2) << 2, (y >> 2) << 2, (z >> 2) << 2);
const block8 = (fn) => (x, y, z) => fn((x >> 3) << 3, (y >> 3) << 3, (z >> 3) << 3);
const block16 = (fn) => (x, y, z) => fn((x >> 4) << 4, (y >> 3) << 3, (z >> 4) << 4);

/* ============================================================================
 * Quantized Directional Timber, Masonry, Textile, Metal & Botanical Painters
 * ========================================================================== */

const M = {
  // Woods, Bark, Bamboo, Rattan & Wicker
  walnutDeep: paint('timber', 0x3f2718),
  cedarDark: paint('timber', 0x523521),
  cedarWarm: paint('timber', 0x7c5234),
  oakHoney: paint('timber', 0xa67446),
  mapleGold: paint('timber', 0xc99c62),
  beechWarm: paint('timber', 0xd6ad78),
  birchCream: paint('timber', 0xe5d8bd),
  birchBark: paint('plaster', 0xebe5d8),
  appleBark: paint('timber', 0x594235),
  barkRough: paint('timber', 0x4b3524),
  woodEnd: paint('endgrain', 0xc89a64),
  woodRing: paint('endgrain', 0x9c6e41),
  rattanHoney: paint('thatch', 0xca9d5b),
  rattanDark: paint('thatch', 0x8f6633),
  bambooGreen: paint('thatch', 0x679444),
  bambooGold: paint('thatch', 0xc7a25a),
  willowWicker: paint('thatch', 0xb38445),
  hempRope: paint('thatch', 0xcba96e),
  shingleRed: paint('tile', 0x8f432e),
  shingleDark: paint('tile', 0x5c2e22),

  // Stones, Brick, Clay & Soils
  bluestone: paint('ashlar', 0x5d6770),
  bluestoneDark: paint('ashlar', 0x414850),
  cobbleGrey: paint('ashlar', 0x7b8189),
  redBrick: paint('ashlar', 0x964936),
  fireBrick: paint('ashlar', 0xb35d3e),
  clayRaw: paint('plaster', 0x8f887d),
  terracotta: paint('plaster', 0xb85c39),
  soilRich: paint('ashlar', 0x3a271b),
  humusBlack: paint('ashlar', 0x261a12),
  redEarth: paint('ashlar', 0x6e3f28),
  gravelPad: paint('ashlar', 0x6d6960),

  // Metals, Glass, Porcelain & Embers
  castIron: paint('metal', 0x2a2e36),
  wroughtIron: paint('metal', 0x464d59),
  steelBright: paint('metal', 0xa4aebc),
  pewterGrey: paint('metal', 0x7b8491),
  copperBody: paint('metal', 0xb95f31),
  copperBright: paint('metal', 0xde844c),
  brassGold: paint('metal', 0xd49e3d),
  brassLight: paint('metal', 0xeec66a),
  glassAqua: paint('glaze', 0xaedde6),
  celadonGlaze: paint('glaze', 0x8ab8a2),
  porcelainWhite: paint('plaster', 0xf7f5ef),
  emberOrange: paint('glaze', 0xf57c20),
  emberGold: paint('glaze', 0xffcf48),

  // Textiles, Hides, Wax, Flour, Syrups & Liquors
  linenWhite: paint('silk', 0xf4f1e8),
  linenCream: paint('silk', 0xe5dcc8),
  sageCloth: paint('silk', 0x699173),
  roseCloth: paint('silk', 0xc95b6b),
  apronSky: paint('silk', 0x5286b8),
  towelCoral: paint('silk', 0xd16645),
  indigoDeep: paint('silk', 0x1c3661),
  indigoMid: paint('silk', 0x315c96),
  indigoLight: paint('silk', 0x7aa3cf),
  indigoLiquor: paint('glaze', 0x183159),
  foamWhite: paint('plaster', 0xe9f3fa),
  peltChestnut: paint('fur', 0x8a5432),
  peltTawny: paint('fur', 0xb3784b),
  peltCream: paint('fur', 0xe2d3bc),
  leatherTan: paint('silk', 0x8c5630),
  flourWhite: paint('plaster', 0xf8f6f0),
  wheatGold: paint('plaster', 0xdfb95b),
  beeswaxGold: paint('glaze', 0xebb134),
  beeswaxAmber: paint('glaze', 0xc9881e),
  syrupAmber: paint('glaze', 0xd6741e),
  jamRuby: paint('glaze', 0xa82832),
  waterSuds: paint('glaze', 0x72bcc9),

  // Books, Foliage, Fruits, Tea & Garden Crops
  bookCrimson: paint('silk', 0x9c2f35),
  bookForest: paint('silk', 0x2d6142),
  bookNavy: paint('silk', 0x2c4875),
  bookOchre: paint('silk', 0xc78d32),
  bookPlum: paint('silk', 0x6b3d75),
  leafDeep: paint('thatch', 0x235730),
  leafMid: paint('thatch', 0x3b7f44),
  leafSun: paint('thatch', 0x66ad52),
  teaDeep: paint('thatch', 0x21522b),
  teaEmerald: paint('thatch', 0x3c8540),
  teaShoot: paint('thatch', 0x8ac44b),
  appleCrimson: paint('glaze', 0xc92626),
  appleBlush: paint('glaze', 0xe85638),
  pumpkinOrange: paint('glaze', 0xe3761e),
  pumpkinGold: paint('glaze', 0xf09b2e),
  pumpkinRib: paint('glaze', 0xb55316),
  tomatoRed: paint('glaze', 0xd63229),
  lavenderViolet: paint('silk', 0x8456bd),
  marigoldGold: paint('glaze', 0xf2ad26),
  rosemarySage: paint('thatch', 0x6c967a),
  garlicWhite: paint('plaster', 0xf0eadc),
};

const T = {
  cobbleGrey: block4(M.cobbleGrey),
  bluestone: block4(M.bluestone),
  bluestoneDark: block4(M.bluestoneDark),
  gravelPad: block4(M.gravelPad),
  cedarDark: block4(M.cedarDark),
  cedarWarm: block4(M.cedarWarm),
  oakHoney: block4(M.oakHoney),
  beechWarm: block4(M.beechWarm),
  linenCream: block4(M.linenCream),
  linenWhite: block4(M.linenWhite),
  leafDeep: block4(M.leafDeep),
  leafMid: block4(M.leafMid),
  leafSun: block4(M.leafSun),
  teaDeep: block4(M.teaDeep),
  teaEmerald: block4(M.teaEmerald),
  teaShoot: block4(M.teaShoot),
  soilRich: block4(M.soilRich),
  redEarth: block4(M.redEarth),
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
  wall = 2.0,
  floorTopY = null,
  outerColor,
  innerColor = null,
  rimColor = null,
  bandY = null,
  bandColor = null,
  mat = 1,
}) {
  const yMin = Math.round(profile[0][0]);
  const yMax = Math.round(profile[profile.length - 1][0]);
  const fTop = floorTopY == null ? yMin + Math.max(1, Math.round(wall)) : floorTopY;

  function interpRadii(y) {
    for (let i = 1; i < profile.length; i += 1) {
      const [y0, rx0, rz0] = profile[i - 1];
      const [y1, rx1, rz1] = profile[i];
      if (y <= y1 || i === profile.length - 1) {
        const t = Math.max(0, Math.min(1, (y - y0) / Math.max(1, y1 - y0)));
        return [rx0 + (rx1 - rx0) * t, rz0 + (rz1 - rz0) * t];
      }
    }
    return [profile[0][1], profile[0][2]];
  }

  for (let y = yMin; y <= yMax; y += 1) {
    if (y < 0 || y >= g.dimY) continue;
    const [rx, rz] = interpRadii(y);
    const irx = Math.max(0, rx - wall);
    const irz = Math.max(0, rz - wall);
    const x0 = Math.max(0, Math.floor(cx - rx - 1));
    const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx + 1));
    const z0 = Math.max(0, Math.floor(cz - rz - 1));
    const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 1));
    const isRim = rimColor && y >= yMax - 1;
    const isBand = bandColor && bandY != null && Math.abs(y - bandY) <= 1;

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dOut = ((x - cx) * (x - cx)) / Math.max(0.25, rx * rx) + ((z - cz) * (z - cz)) / Math.max(0.25, rz * rz);
        if (dOut > 1.0) continue;
        const dIn = irx > 0.4 && irz > 0.4
          ? ((x - cx) * (x - cx)) / (irx * irx) + ((z - cz) * (z - cz)) / (irz * irz)
          : 999;
        if (y <= fTop || dIn >= 1.0) {
          let col = outerColor;
          if (isRim) col = rimColor;
          else if (isBand) col = bandColor;
          else if (innerColor && dIn < 1.35 && y > fTop) col = innerColor;
          g.set(x, y, z, evalColor(col, x, y, z), mat);
        }
      }
    }
  }
}

function sweepLimb(g, pts, color, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.5));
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

function finalizeHomestead(id, g, ctx) {
  pruneToLargestComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 1. c6_home_treadle_weaving_loom — 踏板织布机 (~1.76m x 1.65m x 1.46m, vs = 0.016m)
 * ========================================================================== */
function buildTreadleWeavingLoom(id, ctx) {
  const g = grid(118, 108, 96, 0.016);

  // Beechwood weaver's floor platform uniting 4-post loom frame, weaver bench & yarn basket (y = 0..3)
  g.box(6, 0, 6, 111, 3, 90, T.cedarDark, 1);
  g.box(10, 3, 10, 107, 4, 86, T.beechWarm, 1);

  // 4 heavy mortised beechwood upright corner posts (x = 18, 98; z = 14, 62; y = 4..102)
  for (const px of [18, 95]) {
    for (const pz of [14, 60]) {
      g.box(px, 4, pz, px + 5, 98, pz + 5, M.mapleGold, 1);
      g.box(px - 1, 98, pz - 1, px + 6, 102, pz + 6, M.oakHoney, 1);
    }
    // Lower & mid side tie-rails
    g.box(px + 1, 14, 19, px + 4, 18, 60, M.cedarWarm, 1);
    g.box(px, 48, 14, px + 5, 53, 65, M.oakHoney, 1);
    g.box(px + 1, 94, 14, px + 4, 98, 65, M.oakHoney, 1);
  }

  // Overhead castle crossbeam & twin pulley harness bridge (y = 95..104, z = 34..43)
  g.box(16, 96, 34, 101, 101, 43, M.oakHoney, 1);
  for (const rx of [34, 58, 82]) {
    fillDisc(g, rx, 102, 38, 3.5, 3.5, M.cedarDark, 1);
  }

  // Rear warp beam roller wound with cream linen warp yarn + iron ratchet gear (z = 16, y = 48..54)
  g.box(23, 49, 15, 95, 52, 18, M.linenCream, 1);
  for (let x = 25; x <= 93; x += 2) {
    lathe(g, x, 16, [[48, 4.0], [53, 4.0]], M.linenCream, 1);
  }
  g.box(99, 46, 13, 103, 55, 20, M.wroughtIron, MAT_IRON);

  // Front breast beam (z = 62, y = 50..54) & lower cloth take-up roller (z = 56, y = 30..35)
  g.box(18, 50, 61, 100, 54, 65, M.mapleGold, 1);
  g.box(23, 31, 54, 95, 35, 58, M.sageCloth, 1);

  // Dual suspended wooden heddle frames (双综框 z = 34 & z = 42, y = 42..76) + swinging reed beater (z = 51)
  for (const [hz, hyOff] of [[34, 2], [42, -2]]) {
    g.box(26, 72 + hyOff, hz, 91, 75 + hyOff, hz + 2, M.cedarWarm, 1);
    g.box(26, 42 + hyOff, hz, 91, 44 + hyOff, hz + 2, M.cedarWarm, 1);
    strand(g, [[34, 96, hz + 1], [34, 74 + hyOff, hz + 1]], M.hempRope, 0.9, 1);
    strand(g, [[83, 96, hz + 1], [83, 74 + hyOff, hz + 1]], M.hempRope, 0.9, 1);
    for (let wx = 29; wx <= 88; wx += 5) {
      g.box(wx, 44 + hyOff, hz + 1, wx, 72 + hyOff, hz + 1, M.linenWhite, 1);
    }
  }
  // Swinging batten & steel reed comb at z = 51
  g.box(24, 47, 50, 93, 66, 52, M.oakHoney, 1);
  g.clearBox(27, 50, 50, 90, 63, 52);
  for (let rx = 28; rx <= 89; rx += 4) {
    g.box(rx, 50, 51, rx, 63, 51, M.steelBright, MAT_IRON);
  }

  // Taut warp threads (z = 18..49) transitioning into freshly woven striped homestead tablecloth (z = 50..62)!
  for (let x = 27; x <= 90; x += 1) {
    for (let z = 18; z <= 49; z += 1) {
      if (x % 2 === 0) {
        const shed = ((x >> 1) % 2 === 0) ? 1 : -1;
        const yWarp = 51 + (z < 44 ? shed : 0);
        g.set(x, yWarp, z, evalColor(M.linenCream, x, yWarp, z), 1);
      }
    }
    for (let z = 50; z <= 62; z += 1) {
      const stripe = ((z >> 2) + ((x >> 3) % 2)) % 3;
      const c = stripe === 0 ? M.sageCloth : (stripe === 1 ? M.linenWhite : M.roseCloth);
      g.set(x, 52, z, evalColor(c, x, 52, z), 1);
    }
  }

  // Continuous `drape` of woven striped runner hanging from breast beam down to take-up roller!
  drape(
    g,
    30,
    18,
    (u, v) => {
      const x = 28 + u * 2.05;
      const t = v / 18;
      const y = 52 - t * 19;
      const z = 63 - t * 6 + Math.sin(u * 0.6) * 1.1;
      return [x, y, z];
    },
    (x, y, z) => {
      const band = Math.floor(y / 4) % 3;
      return evalColor(band === 0 ? M.sageCloth : (band === 1 ? M.linenWhite : M.roseCloth), x, y, z);
    },
    1
  );

  // Pearwood flying boat shuttle with crimson yarn pirn resting atop woven cloth
  g.ellipsoid(66, 54, 57, 7.5, 1.8, 2.4, M.cedarDark, 1);
  g.ellipsoid(66, 55, 57, 3.8, 1.4, 1.3, M.roseCloth, 1);

  // 4 foot treadle pedals hinged at rear & linked to heddle frames (y = 5..15, z = 22..56)
  for (let p = 0; p < 4; p += 1) {
    const tx = 44 + p * 9;
    const lift = (p % 2) * 3;
    strand(g, [[tx, 6, 22], [tx, 10 + lift, 56]], M.mapleGold, 1.5, 1);
    strand(g, [[tx, 10 + lift, 38], [tx, 42, 38]], M.hempRope, 0.8, 1);
  }

  // Front weaver's long beechwood bench (x = 30..88, z = 71..84, y = 4..30) + wicker yarn basket
  for (const bx of [34, 82]) {
    g.box(bx, 4, 72, bx + 4, 27, 83, M.cedarWarm, 1);
  }
  g.box(28, 27, 70, 90, 30, 85, M.beechWarm, 1);

  latheHollow(g, {
    cx: 100,
    cz: 76,
    profile: [[4, 6.5, 6.5], [16, 8.5, 8.5]],
    wall: 2.0,
    floorTopY: 7,
    outerColor: M.willowWicker,
    innerColor: M.bambooGold,
    mat: 1,
  });
  g.ellipsoid(98, 17, 75, 3.5, 3.2, 3.5, M.roseCloth, 1);
  g.ellipsoid(103, 17, 78, 3.5, 3.2, 3.5, M.sageCloth, 1);

  // Guarantee unobstructed headspace above front weaver's beechwood bench (x = 30..88, z = 71..84, yTop = 30)
  g.clearBox(30, 31, 71, 88, 65, 84);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 2. c6_home_carpenter_planing_bench — 木工刨料台 (~1.94m x 1.62m x 0.94m, vs = 0.016m)
 * ========================================================================== */
function buildCarpenterPlaningBench(id, ctx) {
  const g = grid(128, 104, 66, 0.016);

  // Workshop timber floor strip dusted with golden wood shavings uniting bench & shavings basket (y = 0..3)
  g.box(5, 0, 6, 125, 3, 64, T.cedarDark, 1);
  for (const [sx, sz] of [[24, 56], [38, 59], [64, 57], [88, 58]]) {
    g.ellipsoid(sx, 4, sz, 3.2, 1.2, 2.2, M.beechWarm, 1);
  }

  // Heavy mortised maple trestle legs & lower seasoned-plank shelf (x = 14..108, z = 14..48, y = 3..51)
  for (const lx of [16, 102]) {
    for (const lz of [15, 43]) {
      g.box(lx, 3, lz, lx + 6, 51, lz + 6, M.oakHoney, 1);
    }
    g.box(lx + 1, 14, 21, lx + 5, 18, 43, M.cedarWarm, 1);
  }
  g.box(22, 15, 18, 102, 17, 46, T.beechWarm, 1);
  // Seasoned walnut & birch lumber billets stacked on lower shelf
  g.box(28, 18, 22, 86, 22, 31, M.walnutDeep, 1);
  g.box(32, 18, 34, 92, 21, 42, M.birchCream, 1);

  // Thick laminated hard-maple workbench top (y = 51..58, x = 10..112, z = 13..51) with rear tool-well trough!
  g.box(10, 51, 13, 112, 58, 51, M.mapleGold, 1);
  g.clearBox(15, 55, 15, 107, 58, 22);
  // Row of square bench-dog mortise holes with brass & iron bench dogs
  for (let dx = 22; dx <= 98; dx += 19) {
    g.box(dx, 56, 46, dx + 2, 60, 48, (dx % 2 === 0) ? M.brassGold : M.wroughtIron, MAT_IRON);
  }

  // Front twin-screw maple face vise (x = 18..46, z = 51..61, y = 46..58) + right tail vise (x = 112..124)
  g.box(18, 47, 54, 46, 58, 58, M.oakHoney, 1);
  for (const sx of [23, 41]) {
    g.box(sx, 51, 51, sx + 2, 53, 60, M.mapleGold, 1);
  }
  g.box(31, 44, 59, 33, 61, 61, M.beechWarm, 1);

  g.box(112, 49, 32, 118, 58, 50, M.oakHoney, 1);
  g.box(118, 52, 40, 123, 54, 42, M.mapleGold, 1);
  g.box(122, 46, 39, 124, 60, 43, M.beechWarm, 1);

  // Half-planed golden pine board clamped on tabletop + wooden jack plane & curling golden shavings!
  g.box(26, 59, 28, 96, 62, 43, M.beechWarm, 1);
  g.box(52, 63, 33, 72, 67, 39, M.walnutDeep, 1);
  strand(g, [[61, 64, 36], [65, 73, 36]], M.steelBright, 1.5, MAT_IRON);
  strand(g, [[68, 67, 36], [70, 72, 36]], M.mapleGold, 1.3, 1);
  for (const [cx, cz] of [[48, 35], [44, 39], [58, 43]]) {
    g.ellipsoid(cx, 64, cz, 3.0, 2.2, 2.4, M.birchCream, 1);
  }

  // Guarantee bare maple workbench staging zone on right end (x = 98..111, z = 24..45, surfaceTopY = 59 * 0.016 = 0.944m)
  g.clearBox(98, 59, 24, 111, 78, 45);

  // Rear upright mortised tool pegboard rack (x = 12..110, z = 9..13, y = 58..100)
  g.box(12, 58, 10, 16, 100, 13, M.cedarDark, 1);
  g.box(106, 58, 10, 110, 100, 13, M.cedarDark, 1);
  g.box(12, 62, 10, 110, 98, 12, M.cedarWarm, 1);
  g.box(11, 98, 9, 111, 100, 14, M.oakHoney, 1);

  // Hanging hand tools on toolboard
  g.box(23, 88, 13, 31, 94, 15, M.walnutDeep, 1);
  g.box(24, 67, 13, 30, 88, 13, M.steelBright, MAT_IRON);
  for (const [cx, bl] of [[42, 14], [50, 11], [58, 9]]) {
    g.box(cx, 85, 13, cx + 2, 93, 15, M.mapleGold, 1);
    g.box(cx, 85 - bl, 13, cx + 2, 85, 14, M.steelBright, MAT_IRON);
  }
  g.box(68, 89, 13, 84, 92, 14, M.walnutDeep, 1);
  g.box(68, 69, 13, 71, 89, 14, M.steelBright, MAT_IRON);
  g.box(68, 89, 13, 71, 92, 14, M.brassGold, MAT_IRON);
  g.box(95, 72, 13, 97, 92, 15, M.beechWarm, 1);
  g.box(91, 87, 13, 101, 94, 17, M.oakHoney, 1);

  // Wicker wood-shavings basket at right foot of bench
  latheHollow(g, {
    cx: 115,
    cz: 22,
    profile: [[3, 6.5, 6.5], [16, 8.5, 8.5]],
    wall: 2.0,
    floorTopY: 6,
    outerColor: M.willowWicker,
    innerColor: M.birchCream,
    mat: 1,
  });
  g.ellipsoid(115, 17, 22, 6.5, 3.0, 6.5, M.birchCream, 1);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 3. c6_home_brick_wood_pottery_kiln — 砖砌柴陶窑 (~2.05m x 1.96m x 1.44m, vs = 0.018m)
 * ========================================================================== */
function buildBrickWoodPotteryKiln(id, ctx) {
  const g = grid(122, 114, 88, 0.018);

  // Refractory bluestone & brick courtyard hearth slab (y = 0..4)
  g.box(5, 0, 6, 118, 4, 85, T.bluestoneDark, 1);
  g.box(8, 4, 9, 80, 5, 81, T.cobbleGrey, 1);

  // Left-center vaulted red-brick wood-fired pottery kiln (x = 10..76, z = 14..74, y = 5..76)
  g.box(10, 5, 14, 76, 46, 74, M.redBrick, 1);
  // Barrel-arch refractory brick roof vault (center cx = 43, r = 33, y = 46..77)
  for (let z = 14; z <= 74; z += 1) {
    for (let dx = -33; dx <= 33; dx += 1) {
      const h = Math.round(Math.sqrt(Math.max(0, 33 * 33 - dx * dx)) * 0.92);
      const col = (z % 7 === 0) ? M.fireBrick : M.redBrick;
      g.box(43 + dx, 46, z, 43 + dx, 46 + h, z, col, 1);
    }
  }
  // Wrought-iron kiln buckstay posts & tie-bands reinforcing brick arch
  for (const bz of [22, 44, 66]) {
    g.box(8, 5, bz, 10, 52, bz + 3, M.wroughtIron, MAT_IRON);
    g.box(76, 5, bz, 78, 52, bz + 3, M.wroughtIron, MAT_IRON);
  }
  g.box(9, 44, 13, 77, 46, 75, M.wroughtIron, MAT_IRON);

  // Carve lower arched woodfire firebox (+Z = 62..75, x = 31..55, y = 6..25) & fill with lively glowing fire!
  for (let dx = -12; dx <= 12; dx += 1) {
    const archTop = 18 + Math.round(Math.sqrt(Math.max(0, 144 - dx * dx)) * 0.55);
    g.clearBox(43 + dx, 6, 58, 43 + dx, archTop, 75);
    // Firebrick archivolts around firebox mouth
    g.box(43 + dx, archTop + 1, 73, 43 + dx, archTop + 3, 75, M.fireBrick, 1);
  }
  g.box(33, 6, 60, 53, 9, 71, M.emberOrange, MAT_EMBER);
  g.ellipsoid(40, 12, 66, 4.5, 4.5, 4.0, M.emberGold, MAT_EMBER);
  g.ellipsoid(47, 11, 65, 4.0, 3.8, 3.5, M.emberOrange, MAT_EMBER);
  // Split firewood log feeding into firebox mouth
  sweepLimb(g, [[43, 8, 68, 2.2, 2.2, 2.2], [45, 6, 80, 2.2, 2.2, 2.2]], M.barkRough, 1);

  // Upper arched ware-loading chamber door (+Z = 64..75, x = 33..53, y = 34..58) revealing glowing bisque jars!
  for (let dx = -10; dx <= 10; dx += 1) {
    const archTop = 51 + Math.round(Math.sqrt(Math.max(0, 100 - dx * dx)) * 0.6);
    g.clearBox(43 + dx, 34, 62, 43 + dx, archTop, 75);
    g.box(43 + dx, archTop + 1, 73, 43 + dx, archTop + 3, 75, M.fireBrick, 1);
  }
  g.box(33, 32, 62, 53, 34, 75, M.bluestone, 1);
  // Glowing bisque pottery vessels inside firing chamber + partial brick Spy-door baffle
  lathe(g, 39, 67, [[35, 3.5], [42, 4.8], [47, 3.0]], M.emberOrange, MAT_EMBER);
  lathe(g, 48, 67, [[35, 3.2], [40, 4.2], [45, 2.8]], M.terracotta, 1);

  // Tall rear draft brick chimney stack rising above vault (x = 35..51, z = 16..30, y = 70..112)
  g.box(35, 68, 16, 51, 107, 30, M.redBrick, 1);
  g.box(33, 105, 14, 53, 108, 32, M.fireBrick, 1);
  g.clearBox(39, 76, 20, 47, 108, 26);
  // Terracotta rain cap on 4 corner brick nibs (reaching y = 112)
  for (const cx of [35, 49]) {
    for (const cz of [16, 28]) {
      g.box(cx, 108, cz, cx + 2, 110, cz + 2, M.redBrick, 1);
    }
  }
  g.box(33, 110, 14, 53, 112, 32, M.terracotta, 1);

  // Right side 3-tier cedar greenware drying rack (x = 80..116, z = 16..74, y = 4..86)
  for (const px of [82, 112]) {
    for (const pz of [18, 70]) {
      g.box(px, 4, pz, px + 3, 86, pz + 3, M.cedarDark, 1);
    }
  }
  // Connect drying rack solidly to kiln side masonry
  g.box(76, 30, 20, 83, 33, 24, M.cedarWarm, 1);
  g.box(76, 58, 66, 83, 61, 70, M.cedarWarm, 1);

  for (const sy of [28, 54, 78]) {
    g.box(80, sy, 16, 116, sy + 2, 74, T.oakHoney, 1);
  }
  // Stacked split firewood billets beneath bottom shelf (y = 4..18)
  for (let lz = 24; lz <= 64; lz += 8) {
    for (const ly of [6, 12]) {
      sweepLimb(g, [[84, ly, lz, 2.5, 2.5, 2.5], [112, ly, lz, 2.5, 2.5, 2.5]], M.barkRough, 1);
      g.ellipsoid(113, ly, lz, 1.0, 2.2, 2.2, M.woodEnd, 1);
    }
  }
  // Raw grey-clay greenware bowls, celadon jugs & terracotta amphorae arrayed on drying shelves!
  for (const [pz, col] of [[28, M.clayRaw], [45, M.clayRaw], [62, M.terracotta]]) {
    lathe(g, 98, pz, [[31, 4.2], [38, 6.2], [44, 3.8], [47, 4.4]], col, 1);
    latheHollow(g, {
      cx: 98,
      cz: pz,
      profile: [[57, 4.5, 4.5], [64, 6.8, 6.8]],
      wall: 1.8,
      floorTopY: 59,
      outerColor: pz === 45 ? M.celadonGlaze : M.clayRaw,
      innerColor: M.porcelainWhite,
      mat: 1,
    });
    lathe(g, 98, pz, [[81, 3.8], [86, 5.2], [89, 3.2]], M.terracotta, 1);
  }

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 4. c6_home_herb_drying_rack — 药草晾晒架 (~1.84m x 1.89m x 0.88m, vs = 0.016m)
 * ========================================================================== */
function buildHerbDryingRack(id, ctx) {
  const g = grid(122, 126, 62, 0.016);

  // Slatted cedar apothecary drying deck uniting A-frame legs, bamboo herb trays & harvest basket (y = 0..3)
  g.box(5, 0, 4, 119, 3, 58, T.cedarDark, 1);

  // Two wide round woven-bamboo herb-winnowing trays on base platform
  for (const [tx, herbCol, petalCol] of [[38, block2(M.rosemarySage), M.marigoldGold], [78, block2(M.leafMid), T.linenWhite]]) {
    fillDisc(g, tx, 4, 36, 17, 17, block2(M.bambooGold), 1);
    latheHollow(g, {
      cx: tx,
      cz: 36,
      profile: [[4, 17, 17], [8, 18, 18]],
      wall: 2.0,
      floorTopY: 5,
      outerColor: block2(M.rattanDark),
      innerColor: block2(M.bambooGold),
      mat: 1,
    });
    fillDisc(g, tx, 6, 36, 14.5, 14.5, herbCol, 1);
    for (const [dx, dz] of [[-6, -4], [5, -5], [0, 4], [-5, 6], [7, 3]]) {
      g.ellipsoid(tx + dx, 7, 36 + dz, 2.5, 1.5, 2.5, petalCol, 1);
    }
  }

  // Wicker herb harvest basket at right front corner (cx = 105, cz = 43)
  latheHollow(g, {
    cx: 105,
    cz: 43,
    profile: [[3, 7.5, 7.5], [17, 9.5, 9.5]],
    wall: 2.0,
    floorTopY: 6,
    outerColor: block2(M.willowWicker),
    innerColor: block2(M.bambooGold),
    mat: 1,
  });
  g.ellipsoid(105, 18, 43, 7.5, 4.0, 7.5, block2(M.lavenderViolet), 1);

  // Mortised pine A-frame end trestles (x = 12..16 and x = 107..111, splaying z = 6..52 up to z = 25..33 at y = 116)
  for (const ax of [13, 108]) {
    sweepLimb(g, [[ax, 3, 8, 2.2, 2.2, 2.2], [ax, 115, 28, 2.0, 2.0, 2.0]], block2(M.mapleGold), 1);
    sweepLimb(g, [[ax, 3, 50, 2.2, 2.2, 2.2], [ax, 115, 30, 2.0, 2.0, 2.0]], block2(M.mapleGold), 1);
    g.box(ax - 1, 68, 16, ax + 2, 71, 42, T.oakHoney, 1);
    g.box(ax - 1, 34, 11, ax + 2, 37, 47, T.cedarWarm, 1);
  }

  // Rear apothecary herb-sorting board mortised across rear legs (y = 16..18 -> surfaceTopY = 19 * 0.016 = 0.304m)
  g.box(22, 3, 7, 25, 16, 14, T.cedarDark, 1);
  g.box(98, 3, 7, 101, 16, 14, T.cedarDark, 1);
  g.box(14, 16, 6, 108, 18, 15, T.oakHoney, 1);

  // Twin horizontal drying beams (mid beam y = 70..73 at z = 20 & 38; upper beam y = 111..115 at z = 29)
  g.box(9, 111, 27, 113, 115, 31, T.oakHoney, 1);
  g.box(10, 70, 19, 112, 73, 22, T.oakHoney, 1);
  g.box(10, 70, 36, 112, 73, 39, T.oakHoney, 1);

  // Small protective wood-shingle eave hood atop upper drying beam
  for (let dz = -11; dz <= 11; dz += 1) {
    const ry = 122 - Math.round(Math.abs(dz) * 0.55);
    const col = (Math.abs(dz) % 4 === 0) ? M.shingleDark : M.shingleRed;
    g.box(7, ry, 29 + dz, 115, ry + 2, 29 + dz, col, 1);
  }

  // Upper row of 8 inverted botanical bouquets hanging from y = 111 down to y = 80
  const upperHerbs = [
    block2(M.lavenderViolet), block2(M.marigoldGold), block2(M.rosemarySage), block2(M.bookCrimson),
    T.linenWhite, block2(M.lavenderViolet), block2(M.marigoldGold), block2(M.rosemarySage),
  ];
  for (let i = 0; i < 8; i += 1) {
    const hx = 22 + i * 11;
    strand(g, [[hx, 111, 29], [hx, 97, 29]], M.hempRope, 0.9, 1);
    g.box(hx - 1, 99, 28, hx + 1, 101, 30, M.hempRope, 1);
    sweepLimb(g, [
      [hx, 99, 29, 1.8, 1.8, 1.8],
      [hx, 89, 29, 4.2, 3.0, 4.0],
    ], block2(M.leafMid), 1);
    g.ellipsoid(hx, 84, 29, 4.8, 4.5, 4.5, upperHerbs[i], 1);
  }

  // Lower front & rear staggered rows of inverted dried flower & herb bundles (hanging from y = 70 down to y = 40)
  for (let i = 0; i < 7; i += 1) {
    const hx = 26 + i * 12;
    const hz = (i % 2 === 0) ? 20 : 38;
    const hCol = (i % 3 === 0) ? block2(M.lavenderViolet) : (i % 3 === 1 ? block2(M.marigoldGold) : block2(M.tomatoRed));
    strand(g, [[hx, 70, hz], [hx, 57, hz]], M.hempRope, 0.9, 1);
    sweepLimb(g, [
      [hx, 58, hz, 1.6, 1.6, 1.6],
      [hx, 49, hz, 3.8, 2.8, 3.8],
    ], block2(M.rosemarySage), 1);
    g.ellipsoid(hx, 44, hz, 4.4, 4.0, 4.4, hCol, 1);
  }

  // Ensure unobstructed headspace above rear herb-sorting shelf (x = 24..100, z = 7..15, y = 19..38)
  g.clearBox(24, 19, 7, 100, 38, 15);

  // Braided white-garlic string (left post) & crimson dried-chili braid (right post)
  strand(g, [[15, 108, 30], [15, 58, 30]], M.hempRope, 1.0, 1);
  for (let gy = 62; gy <= 98; gy += 6) {
    g.ellipsoid(15 + ((gy % 12 === 0) ? 2 : -2), gy, 31, 2.6, 2.2, 2.6, M.garlicWhite, 1);
  }
  strand(g, [[106, 108, 30], [106, 58, 30]], M.hempRope, 1.0, 1);
  for (let cy = 62; cy <= 98; cy += 5) {
    g.ellipsoid(106 + ((cy % 10 === 0) ? -2 : 2), cy, 31, 2.8, 1.6, 1.8, M.tomatoRed, 1);
  }

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 5. c6_home_stone_flour_quern — 石磨面粉台 (~1.26m x 1.25m x 1.17m, vs = 0.015m)
 * ========================================================================== */
function buildStoneFlourQuern(id, ctx) {
  const g = grid(90, 88, 84, 0.015);

  // Flagstone millhouse floor pad uniting oak quern stand, bamboo flour sieve & wheat sack (y = 0..3)
  g.box(4, 0, 4, 87, 3, 81, T.cobbleGrey, 1);

  // Heavy 4-legged mortised oak mill stand (cx = 42, cz = 37, y = 3..38)
  for (const lx of [18, 61]) {
    for (const lz of [14, 55]) {
      g.box(lx, 3, lz, lx + 5, 36, lz + 5, M.cedarDark, 1);
    }
    g.box(lx + 1, 13, 19, lx + 4, 17, 55, M.cedarWarm, 1);
  }
  g.box(23, 13, 15, 61, 17, 18, M.cedarWarm, 1);
  g.box(23, 13, 56, 61, 17, 59, M.cedarWarm, 1);
  g.box(16, 35, 12, 68, 39, 62, T.oakHoney, 1);

  // Raised round wooden/stone flour-catching curb rim (cx = 42, cz = 37, r = 24, y = 39..45) + front spout!
  latheHollow(g, {
    cx: 42,
    cz: 37,
    profile: [[39, 24, 24], [45, 24.5, 24.5]],
    wall: 2.6,
    floorTopY: 40,
    outerColor: M.oakHoney,
    innerColor: M.flourWhite,
    mat: 1,
  });
  // Projecting front wooden flour discharge chute (+Z = 59..71, x = 37..47, y = 37..43)
  g.box(37, 37, 58, 47, 43, 71, M.mapleGold, 1);
  g.clearBox(39, 39, 57, 45, 44, 71);
  g.box(39, 39, 57, 45, 40, 70, M.flourWhite, 1);

  // Lower stationary bluestone bedstone (y = 41..51, r = 18.5) with carved radial grinding teeth!
  lathe(g, 42, 37, [[41, 18.5], [51, 18.5]], M.bluestoneDark, 1);
  for (let a = 0; a < 24; a += 1) {
    const th = (a / 24) * Math.PI * 2;
    strand(g, [
      [42 + Math.cos(th) * 12, 50, 37 + Math.sin(th) * 12],
      [42 + Math.cos(th) * 18.5, 50, 37 + Math.sin(th) * 18.5],
    ], M.cobbleGrey, 0.8, 1);
  }
  // White wheat flour oozing from the milling seam (y = 51..52) & pooling in catch tray!
  fillDisc(g, 42, 41, 37, 21.5, 21.5, M.flourWhite, 1);
  lathe(g, 42, 37, [[51, 18.8], [52, 18.6]], M.flourWhite, 1);

  // Upper rotating bluestone runner stone (y = 53..64, r = 17.8) with recessed grain hopper eye!
  latheHollow(g, {
    cx: 42,
    cz: 37,
    profile: [[53, 17.8, 17.8], [64, 17.5, 17.5]],
    wall: 10.5,
    floorTopY: 59,
    outerColor: M.bluestone,
    innerColor: M.bluestoneDark,
    mat: 1,
  });
  fillDisc(g, 42, 60, 37, 6.8, 6.8, M.wheatGold, 1);
  g.box(40, 58, 35, 44, 65, 39, M.wroughtIron, MAT_IRON); // center iron rynd spindle

  // Wooden push-crank socket on runner stone + tall overhead pivot-linked wooden push handle (y = 63..85)
  g.box(53, 62, 35, 59, 67, 39, M.oakHoney, 1);
  sweepLimb(g, [
    [56, 65, 37, 1.8, 1.8, 1.8],
    [60, 84, 37, 1.8, 1.8, 1.8],
  ], M.beechWarm, 1);
  sweepLimb(g, [
    [42, 82, 37, 1.6, 1.6, 1.6],
    [66, 82, 37, 1.6, 1.6, 1.6],
  ], M.mapleGold, 1);

  // Cascading white flour stream falling into round bamboo flour sieve at front (cx = 42, cz = 70, y = 3..16)
  strand(g, [[42, 38, 70], [42, 10, 70]], M.flourWhite, 1.2, 1);
  latheHollow(g, {
    cx: 42,
    cz: 70,
    profile: [[3, 9.5, 9.5], [12, 10.5, 10.5]],
    wall: 1.8,
    floorTopY: 5,
    outerColor: M.bambooGold,
    innerColor: M.flourWhite,
    mat: 1,
  });
  g.ellipsoid(42, 9, 70, 7.5, 4.5, 7.5, M.flourWhite, 1);

  // Integral rear-right mortised oak grain-jar staging wing on mill stand (x = 66..85, z = 12..29, y = 3..39)
  g.box(80, 3, 14, 84, 35, 19, M.cedarDark, 1);
  g.box(80, 3, 24, 84, 35, 28, M.cedarDark, 1);
  g.box(66, 13, 15, 80, 17, 18, M.cedarWarm, 1);
  g.box(66, 35, 12, 85, 39, 29, T.oakHoney, 1);

  // Plump tied burlap wheat-grain sack in front of staging wing (cx = 76, cz = 45, y = 3..26)
  g.ellipsoid(76, 13, 45, 8.5, 10.5, 9.0, M.willowWicker, 1);
  lathe(g, 76, 45, [[21, 3.8], [23, 3.2], [26, 4.8]], M.hempRope, 1);
  fillDisc(g, 76, 25, 45, 3.5, 3.5, M.wheatGold, 1);

  // Guarantee bare oak mill-stand staging surface headspace (x = 68..84, z = 14..28, yTop = 39)
  g.clearBox(68, 40, 14, 84, 74, 28);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 6. c6_home_sugar_iron_cauldron_stove — 熬糖铁锅灶 (~1.76m x 1.47m x 1.25m, vs = 0.016m)
 * ========================================================================== */
function buildSugarIronCauldronStove(id, ctx) {
  const g = grid(116, 96, 84, 0.016);

  // Flagstone outdoor kitchen hearth base (y = 0..3)
  g.box(4, 0, 4, 113, 3, 81, T.cobbleGrey, 1);

  // Circular bluestone-and-brick masonry sugar stove (cx = 42, cz = 42, r = 27, y = 3..39)
  latheHollow(g, {
    cx: 42,
    cz: 42,
    profile: [[3, 27, 27], [38, 26, 26]],
    wall: 7.0,
    floorTopY: 7,
    outerColor: M.redBrick,
    innerColor: M.fireBrick,
    rimColor: M.bluestone,
    mat: 1,
  });
  // Carve arched front firebox opening (+Z = 56..70, x = 33..51, y = 5..23) & fill with glowing coals!
  for (let dx = -8; dx <= 8; dx += 1) {
    const top = 17 + Math.round(Math.sqrt(Math.max(0, 64 - dx * dx)) * 0.6);
    g.clearBox(42 + dx, 5, 55, 42 + dx, top, 71);
  }
  g.box(32, 8, 32, 52, 13, 62, M.emberOrange, MAT_EMBER);
  g.ellipsoid(42, 14, 56, 5.5, 3.5, 4.5, M.emberGold, MAT_EMBER);

  // Rear-left cast-iron stovepipe chimney elbow & tall vertical flue with conical rain cap (y = 26..94)
  g.box(12, 25, 22, 22, 32, 30, M.castIron, MAT_IRON);
  lathe(g, 15, 25, [[26, 4.5], [88, 4.2]], M.castIron, MAT_IRON);
  lathe(g, 15, 25, [[54, 5.0], [56, 5.0]], M.wroughtIron, MAT_IRON);
  lathe(g, 15, 25, [[90, 7.2], [94, 1.5]], M.castIron, MAT_IRON);
  g.box(14, 87, 24, 16, 91, 26, M.wroughtIron, MAT_IRON);

  // Wide hammered black cast-iron sugar cauldron seated into stove rim (cx = 42, cz = 42, y = 26..51)
  latheHollow(g, {
    cx: 42,
    cz: 42,
    profile: [[26, 17, 17], [38, 23, 23], [50, 25.5, 25.5]],
    wall: 2.5,
    floorTopY: 29,
    outerColor: M.castIron,
    innerColor: M.wroughtIron,
    rimColor: M.wroughtIron,
    mat: MAT_IRON,
  });
  // Twin forged iron cauldron ring handles
  for (const hx of [15, 69]) {
    sweepLimb(g, [
      [hx + (hx < 42 ? 2 : -2), 48, 37, 1.4, 1.4, 1.4],
      [hx, 45, 42, 1.5, 1.5, 1.5],
      [hx + (hx < 42 ? 2 : -2), 48, 47, 1.4, 1.4, 1.4],
    ], M.wroughtIron, MAT_IRON);
  }
  // Bubbling amber-ruby maple berry jam syrup inside cauldron (y = 30..47) with golden foam swirls!
  for (let y = 30; y <= 46; y += 1) {
    fillDisc(g, 42, y, 42, 21.8, 21.8, y >= 45 ? M.syrupAmber : M.jamRuby, 1);
  }
  for (const [bx, bz, br] of [[36, 39, 3.8], [47, 45, 4.2], [43, 35, 3.0], [38, 48, 3.2]]) {
    g.ellipsoid(bx, 47, bz, br, 1.6, br, M.beeswaxGold, 1);
  }

  // Long-handled beechwood stirring paddle resting diagonally across cauldron rim (reaching y = 66)
  sweepLimb(g, [
    [34, 45, 36, 3.2, 1.4, 3.2],
    [48, 52, 46, 1.6, 1.6, 1.6],
    [66, 65, 58, 1.5, 1.5, 1.5],
  ], M.beechWarm, 1);

  // Right-side oak bottling & cooling table (x = 72..110, z = 18..66, y = 3..41) joined cleanly to stove!
  for (const lx of [75, 104]) {
    for (const lz of [20, 60]) {
      g.box(lx, 3, lz, lx + 4, 38, lz + 4, M.cedarDark, 1);
    }
  }
  g.box(68, 38, 17, 110, 41, 67, T.oakHoney, 1);

  // Row of 4 translucent glass maple-jam preserve jars (`MAT_GLASS`) with cloth bonnets + copper ladle
  for (const [jx, jz, jCol] of [[82, 28, M.jamRuby], [98, 28, M.syrupAmber], [82, 46, M.syrupAmber], [98, 46, M.jamRuby]]) {
    latheHollow(g, {
      cx: jx,
      cz: jz,
      profile: [[42, 4.5, 4.5], [51, 5.0, 5.0], [54, 3.8, 3.8]],
      wall: 1.4,
      floorTopY: 43,
      outerColor: M.glassAqua,
      innerColor: jCol,
      mat: MAT_GLASS,
    });
    fillDisc(g, jx, 48, jz, 3.4, 3.4, jCol, 1);
    g.ellipsoid(jx, 55, jz, 4.8, 1.6, 4.8, jx === 82 ? M.roseCloth : M.linenWhite, 1);
  }
  // Copper canning funnel on front corner of table
  lathe(g, 90, 59, [[42, 1.6], [46, 5.0]], M.copperBright, MAT_IRON);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 7. c6_home_indigo_dye_stone_vat — 染布青石缸 (~1.66m x 1.78m x 1.23m, vs = 0.016m)
 * ========================================================================== */
function buildIndigoDyeStoneVat(id, ctx) {
  const g = grid(112, 114, 84, 0.016);

  const B = {
    bluestone: block16(M.bluestone),
    bluestoneDark: block16(M.bluestoneDark),
    cobbleGrey: block16(M.cobbleGrey),
    cedarDark: block16(M.cedarDark),
    cedarWarm: block16(M.cedarWarm),
    oakHoney: block16(M.oakHoney),
    linenWhite: block16(M.linenWhite),
    indigoLiquor: block16(M.indigoLiquor),
    indigoDeep: block16(M.indigoDeep),
    indigoMid: block16(M.indigoMid),
    indigoLight: block16(M.indigoLight),
    wroughtIron: block16(M.wroughtIron),
    willowWicker: block8(M.willowWicker),
    bambooGold: block8(M.bambooGold),
  };

  // Bluestone dyehouse drainage apron & slatted front wooden duckboard (y = 0..5)
  g.box(4, 0, 4, 107, 4, 80, B.bluestoneDark, 1);
  for (let px = 20; px <= 88; px += 7) {
    g.box(px, 4, 62, px + 5, 5, 78, B.cedarWarm, 1);
  }

  // Thick circular bluestone-and-mortar indigo dye vat (solid below dye surface y=38 -> zero hidden inner faces!)
  latheHollow(g, {
    cx: 54,
    cz: 37,
    profile: [[4, 26, 26], [24, 28, 28], [43, 27, 27]],
    wall: 5.5,
    floorTopY: 38,
    outerColor: B.bluestone,
    innerColor: B.indigoLiquor,
    rimColor: B.cobbleGrey,
    bandY: 26,
    bandColor: B.wroughtIron,
    mat: 1,
  });
  fillDisc(g, 54, 38, 37, 21.5, 21.5, B.indigoLiquor, 1);
  for (const [fx, fz, fr] of [[54, 37, 9.0], [45, 33, 5.5], [63, 41, 6.0], [50, 45, 4.8]]) {
    fillDisc(g, fx, 39, fz, fr, fr, M.foamWhite, 1);
  }

  // Twin mortised cedar drying frame posts flanking vat (x = 18 & x = 86, z = 35..40, y = 4..110)
  for (const px of [18, 86]) {
    g.box(px, 4, 35, px + 5, 110, 40, B.cedarDark, 1);
    strand(g, [[px + 2, 4, 22], [px + 2, 28, 35]], B.cedarWarm, 2.0, 1);
    strand(g, [[px + 2, 4, 52], [px + 2, 28, 40]], B.cedarWarm, 2.0, 1);
  }
  g.box(12, 104, 36, 99, 108, 39, B.oakHoney, 1);

  // Left-side cedar cloth-wringing & folding bench (x = 6..18, z = 10..31, y = 4..24 -> surfaceTopY = 25 * 0.016 = 0.4m)
  g.box(7, 4, 11, 10, 22, 14, B.cedarDark, 1);
  g.box(7, 4, 27, 10, 22, 30, B.cedarDark, 1);
  g.box(6, 22, 10, 18, 24, 31, B.oakHoney, 1);
  g.clearBox(6, 25, 10, 16, 45, 31);

  // Continuous `drape` of gradient shibori tie-dyed cotton fabric looping over crossbar into vat
  drape(
    g,
    18,
    20,
    (u, v) => {
      const x = 31 + (u / 18) * 46;
      const t = v / 20;
      const y = 106 - t * 65;
      const pleat = Math.round(Math.sin(u * 0.9) * 1.5);
      const z = 38 + pleat + Math.round(t * 2.0);
      return [x, y, z];
    },
    (x, y, z) => {
      if (y > 88) {
        const tieDot = ((Math.floor(x / 10) + Math.floor(y / 10)) % 3 === 0);
        return evalColor(tieDot ? B.linenWhite : B.indigoLight, x, y, z);
      }
      if (y > 66) return evalColor(B.indigoMid, x, y, z);
      return evalColor(B.indigoDeep, x, y, z);
    },
    1
  );

  // Wooden T-head dye-stirring rake leaning from floor into vat rim
  sweepLimb(g, [
    [25, 4, 62, 1.5, 1.5, 1.5],
    [36, 46, 49, 1.5, 1.5, 1.5],
    [42, 62, 42, 1.5, 1.5, 1.5],
  ], B.bambooGold, 1);
  g.box(21, 4, 60, 30, 7, 64, B.oakHoney, 1);

  // Side wicker basket holding finished rolled indigo bolts (cx = 95, cz = 60)
  latheHollow(g, {
    cx: 95,
    cz: 60,
    profile: [[4, 7.5, 7.5], [18, 9.5, 9.5]],
    wall: 2.0,
    floorTopY: 14,
    outerColor: B.willowWicker,
    innerColor: B.bambooGold,
    mat: 1,
  });
  g.box(91, 14, 56, 94, 25, 59, B.indigoDeep, 1);
  g.box(97, 14, 60, 100, 23, 63, B.indigoLight, 1);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 8. c6_home_beeswax_candle_bench — 蜂蜡浇烛台 (~1.74m x 1.59m x 0.93m, vs = 0.015m)
 * ========================================================================== */
function buildBeeswaxCandleBench(id, ctx) {
  const g = grid(122, 108, 68, 0.015);

  // Timber chandler workshop base pad (y = 0..3)
  g.box(4, 0, 4, 119, 3, 65, T.cedarDark, 1);

  // Sturdy 4-legged oak worktable with lower wax-cake storage shelf (x = 10..112, z = 12..56, y = 3..46)
  for (const lx of [14, 104]) {
    for (const lz of [14, 50]) {
      g.box(lx, 3, lz, lx + 5, 43, lz + 5, M.oakHoney, 1);
    }
    g.box(lx + 1, 13, 19, lx + 4, 16, 50, M.cedarWarm, 1);
  }
  g.box(19, 14, 16, 104, 16, 52, T.cedarWarm, 1);
  // Raw golden beeswax loaves & braided wick spool on lower shelf
  g.box(26, 17, 24, 44, 23, 38, M.beeswaxAmber, 1);
  g.box(48, 17, 26, 64, 22, 38, M.beeswaxGold, 1);
  lathe(g, 82, 34, [[17, 5.5], [26, 5.5]], M.linenCream, 1);

  // Thick oak chandler tabletop (y = 43..47 -> surfaceTopY = 48 * 0.015 = 0.72m)
  g.box(10, 43, 12, 112, 47, 56, T.oakHoney, 1);

  // Left: Brick-and-iron charcoal brazier (cx = 28, cz = 34, y = 48..57) + copper double-boiler wax pot!
  latheHollow(g, {
    cx: 28,
    cz: 34,
    profile: [[48, 10.5, 10.5], [57, 11.5, 11.5]],
    wall: 2.5,
    floorTopY: 50,
    outerColor: M.redBrick,
    innerColor: M.castIron,
    mat: 1,
  });
  g.clearBox(24, 50, 42, 32, 55, 47);
  g.box(23, 50, 30, 33, 54, 42, M.emberOrange, MAT_EMBER);

  latheHollow(g, {
    cx: 28,
    cz: 34,
    profile: [[57, 9.5, 9.5], [70, 11.5, 11.5]],
    wall: 2.0,
    floorTopY: 59,
    outerColor: M.copperBody,
    innerColor: M.copperBright,
    rimColor: M.brassGold,
    mat: MAT_IRON,
  });
  for (let y = 60; y <= 68; y += 1) {
    fillDisc(g, 28, y, 34, 9.2, 9.2, M.beeswaxGold, 1);
  }
  strand(g, [[28, 68, 34], [38, 76, 44]], M.brassGold, 1.1, MAT_IRON);

  // Center: Upright turned oak mast (x = 66, z = 34, y = 48..105) + spoked wooden candle-dipping wheel
  lathe(g, 66, 34, [[48, 4.5], [52, 3.0], [105, 2.6]], M.cedarDark, 1);
  // Circular wax-drip catch tray sized to leave x = 41..50 bare oak tabletop workspace!
  fillDisc(g, 66, 48, 34, 15.0, 15.0, M.beeswaxAmber, 1);
  // Spoked horizontal wooden dipping wheel at y = 96 (radius 17)
  latheHollow(g, {
    cx: 66,
    cz: 34,
    profile: [[95, 17.5, 17.5], [98, 17.5, 17.5]],
    wall: 2.6,
    floorTopY: -1,
    outerColor: M.mapleGold,
    mat: 1,
  });
  for (let k = 0; k < 12; k += 1) {
    const a = (k / 12) * Math.PI * 2;
    const wx = Math.round(66 + Math.cos(a) * 16);
    const wz = Math.round(34 + Math.sin(a) * 16);
    if (k % 2 === 0) {
      strand(g, [[66, 96, 34], [wx, 96, wz]], M.oakHoney, 1.1, 1);
    }
    strand(g, [[wx, 95, wz], [wx, 89, wz]], M.linenCream, 0.7, 1);
    sweepLimb(g, [
      [wx, 89, wz, 1.3, 1.3, 1.3],
      [wx, 68 + (k % 2) * 2, wz, 2.0, 2.0, 2.0],
    ], (k % 3 === 0) ? M.beeswaxAmber : M.beeswaxGold, 1);
  }

  // Right: Pewter 6-tube candle mold stand (x = 92..106, z = 20..36, y = 48..66) + lit test candle!
  g.box(92, 48, 20, 106, 50, 36, M.pewterGrey, MAT_IRON);
  g.box(92, 63, 20, 106, 65, 36, M.pewterGrey, MAT_IRON);
  for (const mx of [95, 102]) {
    for (const mz of [24, 32]) {
      lathe(g, mx, mz, [[50, 2.0], [65, 2.0]], M.steelBright, MAT_IRON);
      g.set(mx, 66, mz, evalColor(M.linenWhite, mx, 66, mz), 1);
    }
  }
  fillDisc(g, 98, 48, 47, 5.0, 5.0, M.brassGold, MAT_IRON);
  lathe(g, 98, 47, [[49, 3.2], [59, 3.0]], M.beeswaxGold, 1);
  g.ellipsoid(98, 62, 47, 1.5, 2.5, 1.5, M.emberGold, MAT_EMBER);

  // Guarantee bare oak tabletop workspace (x = 41..50, z = 14..54, y = 48..66)
  g.clearBox(41, 48, 14, 50, 66, 54);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 9. c6_home_hide_stretching_frame — 绷皮木框架 (~1.73m x 1.84m x 0.88m, vs = 0.016m)
 * ========================================================================== */
function buildHideStretchingFrame(id, ctx) {
  const g = grid(116, 116, 62, 0.016);

  // Packed gravel & timber tanning yard apron weighted with river ballast stones (y = 0..4, z = 4..58)
  g.box(4, 0, 4, 111, 3, 58, T.gravelPad, 1);
  for (const sx of [16, 98]) {
    g.ellipsoid(sx, 5, 12, 6.5, 3.5, 5.5, M.bluestone, 1);
    g.ellipsoid(sx, 5, 44, 6.5, 3.5, 5.5, M.cobbleGrey, 1);
  }

  // Coopered birch-bark tanning soak tub on front-left (cx = 26, cz = 46, y = 3..21)
  latheHollow(g, {
    cx: 26,
    cz: 46,
    profile: [[3, 8.5, 8.5], [20, 10.0, 10.0]],
    wall: 2.0,
    floorTopY: 6,
    outerColor: M.birchBark,
    innerColor: M.cedarDark,
    bandY: 13,
    bandColor: M.rattanDark,
    mat: 1,
  });
  fillDisc(g, 26, 17, 46, 7.8, 7.8, M.cedarWarm, 1);

  // Tanner's tool basket with rolled rawhide & scraping knife on front-right (cx = 90, cz = 46)
  latheHollow(g, {
    cx: 90,
    cz: 46,
    profile: [[3, 7.5, 7.5], [16, 9.5, 9.5]],
    wall: 2.0,
    floorTopY: 6,
    outerColor: M.willowWicker,
    innerColor: M.bambooGold,
    mat: 1,
  });
  g.ellipsoid(90, 17, 46, 6.5, 3.5, 6.5, M.peltCream, 1);

  // Peeled white-birch round-pole stretching frame tilted slightly (x = 16..98, y = 3..113, z = 28 -> 24)
  const zAtY = (y) => Math.round(29 - ((y - 4) / 106) * 5);
  for (const px of [18, 96]) {
    sweepLimb(g, [[px, 3, 29, 2.8, 2.8, 2.8], [px, 112, 24, 2.5, 2.5, 2.5]], M.birchBark, 1);
    sweepLimb(g, [[px, 3, 9, 2.0, 2.0, 2.0], [px, 68, zAtY(68), 1.9, 1.9, 1.9]], M.cedarWarm, 1);
    sweepLimb(g, [[px, 3, 47, 2.0, 2.0, 2.0], [px, 46, zAtY(46), 1.9, 1.9, 1.9]], M.cedarWarm, 1);
  }
  sweepLimb(g, [[12, 16, zAtY(16), 2.5, 2.5, 2.5], [102, 16, zAtY(16), 2.5, 2.5, 2.5]], M.birchBark, 1);
  sweepLimb(g, [[12, 104, zAtY(104), 2.5, 2.5, 2.5], [102, 104, zAtY(104), 2.5, 2.5, 2.5]], M.birchBark, 1);
  for (const lx of [18, 96]) {
    for (const ly of [16, 104]) {
      g.ellipsoid(lx, ly, zAtY(ly), 3.8, 3.8, 3.8, M.hempRope, 1);
    }
  }

  // Whole stretched warm-chestnut & cream-bordered fur pelt (`drape`) suspended taut inside frame!
  const peltPoint = (u, v) => {
    const nu = (u - 13) / 13;
    const nv = (v - 14) / 14;
    const flare = 1.0 + 0.16 * Math.cos(nv * Math.PI * 1.6);
    const x = 57 + nu * 25 * flare;
    const y = 60 + nv * 33;
    const sag = (1 - nu * nu * 0.6) * (1 - nv * nv * 0.6) * 2.2;
    const z = zAtY(y) + sag;
    return [x, y, z];
  };
  drape(
    g,
    26,
    28,
    peltPoint,
    (x, y, z) => {
      const dx = Math.abs(x - 57);
      const dy = Math.abs(y - 60);
      if (dx > 22 || dy > 29) return evalColor(M.peltCream, x, y, z);
      if (dx < 6) return evalColor(M.cedarDark, x, y, z);
      return evalColor((dx + dy) % 7 < 3 ? M.peltTawny : M.peltChestnut, x, y, z);
    },
    1
  );

  for (const u of [0, 6, 13, 20, 26]) {
    const pBot = peltPoint(u, 0).map(Math.round);
    const pTop = peltPoint(u, 28).map(Math.round);
    strand(g, [pBot, [pBot[0], 16, zAtY(16)]], M.hempRope, 0.8, 1);
    strand(g, [pTop, [pTop[0], 104, zAtY(104)]], M.hempRope, 0.8, 1);
  }
  for (const v of [2, 8, 14, 20, 26]) {
    const pL = peltPoint(0, v).map(Math.round);
    const pR = peltPoint(26, v).map(Math.round);
    strand(g, [pL, [18, pL[1], zAtY(pL[1])]], M.hempRope, 0.8, 1);
    strand(g, [pR, [96, pR[1], zAtY(pR[1])]], M.hempRope, 0.8, 1);
  }

  // Two-handled steel & hardwood fleshing scraper beam knife clipped on right upright
  g.box(95, 58, 28, 99, 76, 30, M.steelBright, MAT_IRON);
  g.box(95, 76, 27, 99, 81, 31, M.oakHoney, 1);
  g.box(95, 53, 27, 99, 58, 31, M.oakHoney, 1);

  // Front-center low oak tanner's hide-salting workbench (x = 41..74, z = 38..54, y = 3..15 -> surfaceTopY = 0.256m)
  for (const lx of [42, 70]) {
    for (const lz of [39, 50]) {
      g.box(lx, 3, lz, lx + 3, 13, lz + 3, T.cedarDark, 1);
    }
  }
  g.box(41, 13, 38, 74, 15, 54, T.oakHoney, 1);
  g.clearBox(41, 16, 38, 74, 36, 54);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 10. c6_home_hearthside_bookcase — 壁炉书架 (~1.53m x 1.74m x 0.78m, vs = 0.015m)
 * ========================================================================== */
function buildHearthsideBookcase(id, ctx) {
  const g = grid(110, 120, 58, 0.015);

  // Cozy braided hearthside wool rug base uniting walnut bookcase & knitting yarn basket (y = 0..3, z = 4..55)
  g.box(5, 0, 4, 105, 3, 55, T.linenCream, 1);
  g.box(9, 3, 8, 101, 4, 51, block4(M.roseCloth), 1);
  g.box(14, 3, 12, 96, 4, 47, T.linenCream, 1);

  // Carved walnut bookcase carcass with lower twin drawers & 3 open shelves (x = 10..86, z = 8..36, y = 4..92)
  g.box(9, 4, 7, 87, 9, 37, M.walnutDeep, 1); // molded plinth踢脚
  g.box(10, 9, 8, 86, 90, 11, T.cedarDark, 1); // tongue-and-groove back panel
  g.box(10, 9, 8, 14, 90, 36, M.walnutDeep, 1); // left pilaster side
  g.box(82, 9, 8, 86, 90, 36, M.walnutDeep, 1); // right pilaster side
  relief(g, 11, 12, 36, 2, 74, M.oakHoney);
  relief(g, 83, 12, 36, 2, 74, M.oakHoney);

  // Lower twin recipe-scroll drawers (y = 9..24) with brass pull knobs
  g.box(14, 9, 11, 82, 24, 35, M.cedarDark, 1);
  g.box(47, 9, 11, 49, 24, 36, M.walnutDeep, 1);
  relief(g, 16, 11, 35, 29, 11, M.oakHoney);
  relief(g, 51, 11, 35, 29, 11, M.oakHoney);
  g.box(30, 16, 36, 32, 18, 38, M.brassGold, MAT_IRON);
  g.box(65, 16, 36, 67, 18, 38, M.brassGold, MAT_IRON);

  // 3 shelf boards + overhanging molded walnut crown cornice (y = 24, 46, 68, 90..93)
  for (const sy of [24, 46, 68]) {
    g.box(10, sy, 8, 86, sy + 2, 36, T.oakHoney, 1);
  }
  g.box(8, 90, 6, 88, 93, 38, M.walnutDeep, 1);

  // Colorful leather-bound homestead cookbooks, herbal folios & almanacs across all 3 shelves!
  const bookCols = [M.bookCrimson, M.bookForest, M.bookOchre, M.bookNavy, M.bookPlum, M.leatherTan];
  for (const [sIdx, sy] of [[0, 27], [1, 49], [2, 71]]) {
    let bx = 15;
    let bCount = 0;
    while (bx <= 66) {
      const bw = 3 + ((bx + sIdx) % 3);
      const bh = 13 + ((bx * 3 + sIdx * 5) % 5);
      const bCol = bookCols[(bCount + sIdx * 2) % bookCols.length];
      g.box(bx, sy, 12, bx + bw - 1, sy + bh, 32, bCol, 1);
      g.box(bx, sy + 1, 12, bx + bw - 1, sy + bh - 1, 31, M.linenCream, 1); // page block
      g.box(bx, sy, 32, bx + bw - 1, sy + bh, 33, bCol, 1); // spine
      g.box(bx, sy + bh - 3, 33, bx + bw - 1, sy + bh - 2, 33, M.brassLight, 1); // gilt spine band
      bx += bw + 1;
      bCount += 1;
    }
    // Brass L-bookend & adorable tilted leaning volume on right end of each shelf
    g.box(bx, sy, 15, bx + 2, sy + 11, 30, M.brassGold, MAT_IRON);
    sweepLimb(g, [
      [bx + 4, sy + 1, 23, 1.8, 1.8, 7.0],
      [79, sy + 14, 23, 1.8, 1.8, 7.0],
    ], bookCols[(sIdx + 1) % bookCols.length], 1);
  }

  // Top left: Warm glowing brass-and-amber-dome hearthside reading lamp (cx = 26, cz = 22, y = 94..118)
  lathe(g, 26, 22, [[94, 6.0], [97, 3.0], [107, 2.2]], M.brassGold, MAT_IRON);
  g.ellipsoid(26, 109, 22, 4.0, 3.8, 4.0, M.emberGold, MAT_EMBER);
  latheHollow(g, {
    cx: 26,
    cz: 22,
    profile: [[107, 10.5, 10.5], [116, 4.5, 4.5]],
    wall: 1.8,
    floorTopY: 115,
    outerColor: M.beeswaxGold,
    innerColor: M.emberOrange,
    rimColor: M.brassGold,
    mat: 1,
  });
  g.box(25, 116, 21, 27, 119, 23, M.brassGold, MAT_IRON);

  // Top right: Celadon ceramic vase with dried golden wheat & lavender stalks (cx = 66, cz = 22)
  lathe(g, 66, 22, [[94, 4.2], [101, 6.2], [107, 3.2], [109, 3.8]], M.celadonGlaze, 1);
  for (const [dx, dz, col] of [[-4, -2, M.wheatGold], [0, 2, M.lavenderViolet], [4, -1, M.marigoldGold]]) {
    strand(g, [[66, 108, 22], [66 + dx, 118, 22 + dz]], M.bambooGreen, 0.9, 1);
    g.ellipsoid(66 + dx, 117, 22 + dz, 2.2, 2.6, 2.2, col, 1);
  }

  // Front-right on rug: Woven wicker knitting basket overflowing with warm wool yarn balls (cx = 93, cz = 41)
  latheHollow(g, {
    cx: 93,
    cz: 41,
    profile: [[4, 7.5, 7.5], [16, 9.8, 9.8]],
    wall: 2.0,
    floorTopY: 7,
    outerColor: M.willowWicker,
    innerColor: M.bambooGold,
    mat: 1,
  });
  g.ellipsoid(90, 17, 39, 4.2, 3.8, 4.2, M.roseCloth, 1);
  g.ellipsoid(96, 17, 43, 4.2, 3.8, 4.2, M.beeswaxGold, 1);
  strand(g, [[89, 15, 38], [98, 24, 46]], M.birchCream, 0.8, 1);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 11. c6_home_courtyard_wood_swing — 庭院木秋千 (~2.25m x 2.18m x 1.44m, vs = 0.018m)
 * ========================================================================== */
function buildCourtyardWoodSwing(id, ctx) {
  const g = grid(132, 124, 88, 0.018);

  const B = {
    cobbleGrey: block16(M.cobbleGrey),
    bluestone: block16(M.bluestone),
    cedarDark: block16(M.cedarDark),
    cedarWarm: block16(M.cedarWarm),
    oakHoney: block16(M.oakHoney),
    mapleGold: block16(M.mapleGold),
    linenCream: block16(M.linenCream),
    sageCloth: block16(M.sageCloth),
    roseCloth: block16(M.roseCloth),
    wroughtIron: block16(M.wroughtIron),
    terracotta: block8(M.terracotta),
    leafMid: block8(M.leafMid),
  };

  // Garden flagstone & lawn-edged terrace pad uniting all 4 A-frame legs (y = 0..4, x = 4..128, z = 4..83)
  g.box(4, 0, 4, 128, 3, 83, B.cobbleGrey, 1);
  g.box(10, 3, 9, 122, 4, 78, B.bluestone, 1);

  // Clean stepped cedar A-frame swing pavilion (left x = 14, right x = 118, z = 10..77 -> apex z = 44, y = 108)
  for (const [ax, sx] of [[14, 1], [118, -1]]) {
    for (let s = 0; s < 13; s += 1) {
      const y0 = 4 + s * 8;
      const y1 = Math.min(108, y0 + 9);
      const t = s / 12;
      const zBack = Math.round(10 + t * 33);
      const zFront = Math.round(77 - t * 32);
      g.box(ax - 2, y0, zBack - 2, ax + 2, y1, zBack + 2, B.cedarDark, 1);
      g.box(ax - 2, y0, zFront - 2, ax + 2, y1, zFront + 2, B.cedarDark, 1);
    }
    g.box(ax - 2, 58, 24, ax + 2, 62, 63, B.cedarWarm, 1);
    for (let k = 0; k < 4; k += 1) {
      const bx0 = Math.min(ax + sx * (2 + k * 4), ax + sx * (6 + k * 4));
      const bx1 = Math.max(ax + sx * (2 + k * 4), ax + sx * (6 + k * 4));
      g.box(bx0, 88 + k * 5, 42, bx1, 94 + k * 5, 46, B.cedarWarm, 1);
    }
  }

  // Heavy mortised top ridge beam & canopy purlin outriggers (y = 105..110, x = 8..124)
  g.box(8, 105, 41, 124, 110, 47, B.cedarDark, 1);
  for (const cx of [14, 66, 118]) {
    g.box(cx - 2, 104, 16, cx + 2, 107, 72, B.oakHoney, 1);
  }
  g.box(8, 102, 15, 124, 105, 19, B.oakHoney, 1);
  g.box(8, 102, 69, 124, 105, 73, B.oakHoney, 1);

  // Lapped cream-and-sage striped sunshade canopy pitched over purlins (y = 104..120, LOD1-aligned courses!)
  for (let band = 0; band < 7; band += 1) {
    const d0 = band * 4;
    const d1 = Math.min(29, d0 + 4);
    const cy = 118 - band * 2;
    for (const sgn of [-1, 1]) {
      const zA = sgn < 0 ? 44 - d1 : 44 + d0;
      const zB = sgn < 0 ? 44 - d0 : 44 + d1;
      for (let x = 8; x <= 116; x += 12) {
        const xEnd = Math.min(124, x + 11);
        const stripeCol = (Math.floor((x - 8) / 12) % 2 === 0) ? B.linenCream : B.sageCloth;
        g.box(x, cy, zA, xEnd, cy + 2, zB, stripeCol, 1);
      }
    }
  }

  // 4 forged wrought-iron suspension chains (`MAT_IRON`) hanging from ridge beam down to swing bench
  for (const sx of [30, 102]) {
    strand(g, [[sx, 105, 43], [sx, 34, 34]], B.wroughtIron, 0.9, MAT_IRON);
    strand(g, [[sx, 105, 45], [sx, 34, 55]], B.wroughtIron, 0.9, MAT_IRON);
  }

  // Suspended two-seater teak swing bench calibrated so cushion top = y = 26 -> seatY = 27 * 0.018 = 0.486m!
  for (const sx of [29, 101]) {
    g.box(sx, 19, 33, sx + 3, 35, 56, B.cedarDark, 1);
    g.box(sx, 21, 32, sx + 3, 48, 36, B.cedarDark, 1);
  }
  g.box(31, 20, 35, 101, 22, 55, B.oakHoney, 1);
  for (let sy = 26; sy <= 44; sy += 6) {
    g.box(31, sy, 33, 101, sy + 3, 35, B.oakHoney, 1);
  }
  g.box(31, 45, 33, 101, 48, 35, B.mapleGold, 1);
  g.box(46, 48, 33, 86, 51, 35, B.mapleGold, 1);

  // Tufted rose-and-cream seat cushions (top y = 26 -> 0.486m) & twin cozy throw pillows
  for (const px of [36, 68]) {
    g.box(px, 23, 37, px + 28, 26, 53, px === 36 ? B.linenCream : B.roseCloth, 1);
    g.box(px + 6, 27, 36, px + 22, 36, 40, px === 36 ? B.sageCloth : B.roseCloth, 1);
  }

  // Rear garden teak tea-console table behind swing (x = 46..86, z = 13..26, y = 4..24 -> surfaceTopY = 0.45m)
  for (const lx of [48, 82]) {
    for (const lz of [14, 23]) {
      g.box(lx, 4, lz, lx + 3, 22, lz + 3, B.cedarDark, 1);
    }
  }
  g.box(46, 22, 13, 86, 24, 26, B.oakHoney, 1);
  g.clearBox(46, 25, 13, 86, 44, 26);

  // Blooming terracotta flowerpots nestled beside front left & right swing posts
  for (const fx of [20, 112]) {
    g.box(fx - 5, 4, 63, fx + 5, 13, 73, B.terracotta, 1);
    g.box(fx - 6, 13, 62, fx + 6, 20, 74, B.leafMid, 1);
    g.box(fx - 3, 20, 65, fx + 3, 22, 71, fx === 20 ? B.roseCloth : M.marigoldGold, 1);
  }

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 12. c6_home_rattan_rocking_chair — 藤编摇椅 (~1.25m x 1.15m x 1.19m, vs = 0.014m)
 * ========================================================================== */
function buildRattanRockingChair(id, ctx) {
  const g = grid(96, 88, 92, 0.014);

  // Braided circular afternoon sun-rug uniting bentwood rocking chair, rattan tea table & yarn basket (y = 0..3)
  for (let y = 0; y <= 2; y += 1) {
    fillDisc(g, 48, y, 46, 43, 41, T.linenCream, 1);
  }
  fillDisc(g, 48, 3, 46, 37, 35, block4(M.sageCloth), 1);
  fillDisc(g, 48, 3, 46, 29, 27, T.linenCream, 1);

  // Left-center: Bent-walnut twin curved rocker runners (x = 18 & x = 52, z = 12..78, y = 3..15)
  for (const rx of [18, 52]) {
    const runnerPts = [];
    for (let s = 0; s <= 12; s += 1) {
      const z = 13 + (s / 12) * 64;
      const nz = (s - 6) / 6;
      const y = 4.2 + nz * nz * 9.5;
      runnerPts.push([rx, y, z, 2.1, 1.8, 2.2]);
    }
    sweepLimb(g, runnerPts, M.walnutDeep, 1);
    // Front & rear chair legs rising from runners to seat frame (y = 5..30)
    sweepLimb(g, [[rx, 6, 56, 2.0, 2.0, 2.0], [rx, 30, 54, 2.0, 2.0, 2.0]], M.cedarDark, 1);
    sweepLimb(g, [[rx, 6, 28, 2.0, 2.0, 2.0], [rx, 30, 30, 2.0, 2.0, 2.0]], M.cedarDark, 1);
    // Signature Thonet/rattan scrolled loop side armrests (y = 30..48, z = 28..58)
    sweepLimb(g, [
      [rx, 30, 55, 1.9, 1.9, 1.9],
      [rx, 45, 56, 1.9, 1.9, 1.9],
      [rx, 48, 41, 2.0, 2.0, 2.0],
      [rx, 46, 27, 2.0, 2.0, 2.0],
    ], M.rattanHoney, 1);
    // Decorative inner scroll loop inside armrest frame
    sweepLimb(g, [
      [rx, 32, 49, 1.4, 1.4, 1.4],
      [rx, 40, 45, 1.4, 1.4, 1.4],
      [rx, 34, 34, 1.4, 1.4, 1.4],
    ], M.rattanDark, 1);
  }
  // Cross stretchers between rockers
  g.box(18, 12, 30, 52, 14, 32, M.walnutDeep, 1);
  g.box(18, 12, 54, 52, 14, 56, M.walnutDeep, 1);

  // Honey-rattan woven seat deck (x = 18..52, z = 28..57, y = 28..31) + plush sage seat cushion
  g.box(18, 28, 28, 52, 31, 57, M.rattanHoney, 1);
  g.box(21, 31, 31, 49, 35, 54, M.sageCloth, 1);

  // High arched woven-rattan medallion backrest reclining gently from z = 29, y = 31 up to z = 18, y = 83
  for (let v = 0; v <= 52; v += 1) {
    const y = 31 + v;
    const z = Math.round(29 - (v / 52) * 11);
    const halfW = v <= 36 ? 17 : Math.round(Math.sqrt(Math.max(0, 17 * 17 - Math.pow((v - 36) * 1.06, 2))));
    if (halfW < 2) continue;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const isFrame = Math.abs(dx) >= halfW - 2 || v >= 50;
      const cane = ((dx + v) % 3 === 0) ? M.rattanDark : M.rattanHoney;
      const col = isFrame ? M.cedarWarm : cane;
      g.set(35 + dx, y, z, evalColor(col, 35 + dx, y, z), 1);
      g.set(35 + dx, y, z + 1, evalColor(col, 35 + dx, y, z + 1), 1);
    }
  }

  // Soft cream-and-ochre knitted wool throw blanket (`drape`) draped over backrest crest & cascading down seat!
  drape(
    g,
    14,
    24,
    (u, v) => {
      const x = 26 + u * 1.3;
      const t = v / 24;
      let y;
      let z;
      if (t < 0.55) {
        const k = t / 0.55;
        y = 82 - k * 46;
        z = 20 + k * 14 + Math.sin(u * 0.7) * 0.8;
      } else {
        const k = (t - 0.55) / 0.45;
        y = 36 - k * 12;
        z = 34 + k * 23;
      }
      return [x, y, z];
    },
    (x, y, z) => {
      const stripe = (Math.floor(y / 5) + Math.floor(x / 5)) % 3;
      return evalColor(stripe === 0 ? M.beeswaxGold : M.linenCream, x, y, z);
    },
    1
  );

  // Right companion: Hourglass woven-rattan side tea table (cx = 73, cz = 43, y = 3..37) + magazine shelf & celadon teacup
  latheHollow(g, {
    cx: 73,
    cz: 43,
    profile: [[3, 12, 12], [20, 8.5, 8.5], [36, 13.8, 13.8]],
    wall: 2.2,
    floorTopY: 35,
    outerColor: M.rattanHoney,
    innerColor: M.rattanDark,
    rimColor: M.cedarWarm,
    mat: 1,
  });
  fillDisc(g, 73, 19, 43, 7.5, 7.5, M.rattanHoney, 1);
  g.box(69, 20, 39, 77, 22, 47, M.bookCrimson, 1);
  g.box(70, 22, 40, 76, 23, 46, M.linenWhite, 1);
  fillDisc(g, 73, 37, 43, 13.6, 13.6, M.oakHoney, 1);
  fillDisc(g, 70, 38, 35, 3.2, 3.2, M.porcelainWhite, 1);
  lathe(g, 70, 35, [[39, 2.2], [42, 2.6]], M.celadonGlaze, 1);
  g.clearBox(65, 38, 41, 81, 72, 51);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 13. c6_home_wood_chopping_block — 劈柴木墩 (~1.13m x 0.99m x 1.05m, vs = 0.014m)
 * ========================================================================== */
function buildWoodChoppingBlock(id, ctx) {
  const g = grid(88, 76, 82, 0.014);

  // Gravel & scattered golden wood-chip backyard chopping pad (y = 0..3, x = 4..84, z = 4..78)
  g.box(4, 0, 4, 84, 3, 78, T.gravelPad, 1);
  for (const [cx, cz] of [[16, 62], [28, 67], [46, 64], [22, 16], [48, 20]]) {
    g.ellipsoid(cx, 4, cz, 3.0, 1.2, 2.0, M.woodEnd, 1);
  }

  // Massive gnarled old oak chopping stump (cx = 30, cz = 41, y = 3..42, r = 17..21) with flaring roots!
  for (let k = 0; k < 7; k += 1) {
    const a = k * 0.9;
    sweepLimb(g, [
      [30 + Math.cos(a) * 12, 12, 41 + Math.sin(a) * 12, 4.5, 4.0, 4.5],
      [30 + Math.cos(a) * 22, 3, 41 + Math.sin(a) * 22, 3.0, 2.2, 3.0],
    ], M.barkRough, 1);
  }
  latheHollow(g, {
    cx: 30,
    cz: 41,
    profile: [[3, 18.5, 18.5], [22, 16.8, 16.8], [42, 17.4, 17.4]],
    wall: 3.0,
    floorTopY: 42,
    outerColor: M.barkRough,
    innerColor: M.woodEnd,
    bandY: 34,
    bandColor: M.wroughtIron,
    mat: 1,
  });
  // Concentric annual tree rings on the bright end-grain chopping top (y = 42)
  for (let z = 23; z <= 59; z += 1) {
    for (let x = 12; x <= 48; x += 1) {
      const dist = Math.hypot(x - 30, z - 41);
      if (dist <= 15.6) {
        const ring = Math.floor(dist / 3) % 2 === 0;
        g.set(x, 42, z, evalColor(ring ? M.woodEnd : M.woodRing, x, 42, z), 1);
      }
    }
  }

  // Half-split oak billet on rear quadrant of stump (z = 31) + broad steel felling axe bitten diagonally into heartwood (y = 42..72)
  sweepLimb(g, [[28, 42, 31, 4.2, 2.0, 4.2], [28, 52, 31, 4.0, 2.0, 4.0]], M.barkRough, 1);
  fillDisc(g, 28, 53, 31, 3.4, 3.4, M.woodEnd, 1);
  for (let u = 0; u <= 11; u += 1) {
    const hw = Math.round(4.2 - u * 0.25);
    g.box(28 + u, 50 + Math.round(u * 0.4), 31 - hw, 30 + u, 54 + Math.round(u * 0.4), 31 + hw, u < 4 ? M.steelBright : M.castIron, MAT_IRON);
  }
  sweepLimb(g, [
    [36, 54, 31, 1.6, 1.6, 1.6],
    [44, 64, 31, 1.5, 1.5, 1.5],
    [51, 72, 31, 1.8, 1.8, 1.8],
  ], M.mapleGold, 1);

  // Right side: Timber firewood storage crib (x = 54..80, z = 14..52, y = 3..38) stacked with birch & oak logs!
  for (const px of [55, 77]) {
    for (const pz of [15, 49]) {
      g.box(px, 3, pz, px + 3, 38, pz + 3, M.cedarDark, 1);
    }
  }
  g.box(55, 5, 15, 79, 7, 51, M.cedarWarm, 1);
  for (let row = 0; row < 4; row += 1) {
    const ly = 9 + row * 6;
    for (let col = 0; col < 3; col += 1) {
      const lx = 59 + col * 6;
      const bark = ((row + col) % 2 === 0) ? M.birchBark : M.barkRough;
      sweepLimb(g, [[lx, ly, 17, 2.8, 2.6, 2.8], [lx, ly, 49, 2.8, 2.6, 2.8]], bark, 1);
      g.ellipsoid(lx, ly, 50, 2.2, 2.0, 0.8, M.woodEnd, 1);
      g.ellipsoid(lx, ly, 16, 2.2, 2.0, 0.8, M.woodEnd, 1);
    }
  }
  // Tan leather work gloves resting atop stacked firewood
  g.ellipsoid(66, 33, 34, 4.5, 1.6, 3.2, M.leatherTan, 1);

  // Front-right woven willow kindling basket filled with golden split kindling sticks (cx = 67, cz = 64)
  latheHollow(g, {
    cx: 67,
    cz: 64,
    profile: [[3, 7.5, 7.5], [16, 9.5, 9.5]],
    wall: 2.0,
    floorTopY: 6,
    outerColor: M.willowWicker,
    innerColor: M.bambooGold,
    mat: 1,
  });
  for (const [kx, kz] of [[64, 62], [69, 65], [66, 67], [70, 62]]) {
    strand(g, [[kx, 7, kz], [kx + 2, 22, kz + 1]], M.woodEnd, 1.2, 1);
  }

  // Guarantee bare oak chopping-stump front staging surface (x = 21..39, z = 40..51, yTop = 42)
  g.clearBox(21, 43, 40, 39, 73, 51);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 14. c6_home_hemp_clothesline_rack — 麻绳晾衣架 (~2.35m x 1.96m x 0.92m, vs = 0.017m)
 * ========================================================================== */
function buildHempClotheslineRack(id, ctx) {
  const g = grid(144, 120, 60, 0.017);

  // Sunlit cottage lawn & stepping-stone strip uniting posts, wooden wash-tub & laundry stool (y = 0..3, z = 4..57)
  g.box(4, 0, 4, 141, 3, 57, T.leafDeep, 1);
  for (let sx = 12; sx <= 126; sx += 19) {
    g.box(sx, 3, 20, sx + 12, 4, 34, T.cobbleGrey, 1);
  }

  // Coopered oak laundry wash-tub filled with sudsy wash-water & ribbed wooden washboard (cx = 38, cz = 43)
  latheHollow(g, {
    cx: 38,
    cz: 43,
    profile: [[3, 10.5, 10.5], [18, 12.5, 12.5]],
    wall: 2.2,
    floorTopY: 6,
    outerColor: M.oakHoney,
    innerColor: M.cedarWarm,
    bandY: 12,
    bandColor: M.wroughtIron,
    mat: 1,
  });
  for (let y = 7; y <= 15; y += 1) {
    fillDisc(g, 38, y, 43, 9.8, 9.8, y >= 14 ? M.foamWhite : M.waterSuds, 1);
  }
  // Ribbed beechwood washboard leaning inside wash-tub
  for (let u = 0; u <= 15; u += 1) {
    const wy = 10 + u;
    const wz = 40 - Math.round(u * 0.35);
    g.box(34, wy, wz, 42, wy + 1, wz + 1, (u % 2 === 0) ? M.mapleGold : M.brassLight, 1);
  }

  // Low oak laundry stool & wicker clothespin basket on front-right lawn (cx = 104, cz = 44)
  g.box(96, 3, 40, 99, 13, 49, M.cedarDark, 1);
  g.box(111, 3, 40, 114, 13, 49, M.cedarDark, 1);
  g.box(94, 13, 39, 116, 15, 50, M.oakHoney, 1);
  latheHollow(g, {
    cx: 105,
    cz: 44,
    profile: [[15, 5.5, 5.5], [24, 7.2, 7.2]],
    wall: 1.8,
    floorTopY: 17,
    outerColor: M.willowWicker,
    innerColor: M.linenWhite,
    mat: 1,
  });

  // Twin bluestone-ballasted forked orchard-timber clothesline posts (x = 12 & x = 132, z = 25, y = 3..117)
  for (const [px, dir] of [[12, 1], [132, -1]]) {
    g.box(px - 5, 3, 20, px + 5, 11, 30, M.bluestone, 1);
    sweepLimb(g, [[px, 10, 25, 3.0, 3.0, 3.0], [px, 106, 25, 2.6, 2.6, 2.6]], M.cedarDark, 1);
    // Y-fork notch branches at top of post (y = 105..117)
    sweepLimb(g, [[px, 104, 25, 2.2, 2.2, 2.2], [px, 116, 20, 1.8, 1.8, 1.8]], M.cedarDark, 1);
    sweepLimb(g, [[px, 104, 25, 2.2, 2.2, 2.2], [px, 116, 30, 1.8, 1.8, 1.8]], M.cedarDark, 1);
    // Diagonal brace strut to lawn
    sweepLimb(g, [[px + dir * 14, 3, 25, 2.0, 2.0, 2.0], [px, 40, 25, 2.0, 2.0, 2.0]], M.cedarWarm, 1);
    lathe(g, px, 25, [[84, 3.6], [88, 3.6]], M.hempRope, 1);
  }

  // Braided taut hemp clothesline sagging gently from y = 108 at posts to y = 102, propped by center pole (x = 88)!
  const lineY = (x) => {
    const t = (x - 12) / 120;
    return Math.round(108 - Math.sin(t * Math.PI) * 5);
  };
  let prevPt = [12, lineY(12), 25];
  for (let x = 16; x <= 132; x += 4) {
    const pt = [x, lineY(x), 25];
    strand(g, [prevPt, pt], M.hempRope, 1.0, 1);
    prevPt = pt;
  }
  // Forked wooden line-prop pole at x = 88 keeping heavy wet laundry aloft
  sweepLimb(g, [[88, 3, 16, 1.6, 1.6, 1.6], [88, lineY(88) + 2, 25, 1.5, 1.5, 1.5]], M.bambooGold, 1);

  // Garment 1: Crisp snow-white linen shirt/sheet billowing gently in breeze (`drape`, x = 22..52)
  drape(
    g,
    18,
    24,
    (u, v) => {
      const x = 22 + (u / 18) * 30;
      const t = v / 24;
      const topY = lineY(x);
      const y = topY - t * 48;
      const billow = Math.sin(t * Math.PI) * (3.5 + Math.sin(u * 0.8) * 1.4) + t * 4.0;
      return [x, y, 25 + billow];
    },
    (x, y, z) => evalColor(y < 64 ? M.linenCream : T.linenWhite, x, y, z),
    1
  );

  // Garment 2: Sky-blue cottage apron/skirt with floral rose hem (`drape`, x = 58..83)
  drape(
    g,
    16,
    22,
    (u, v) => {
      const x = 58 + (u / 16) * 25;
      const t = v / 22;
      const topY = lineY(x);
      const y = topY - t * 42;
      const billow = Math.sin(t * Math.PI) * (3.0 + Math.cos(u * 0.9) * 1.3) + t * 4.5;
      return [x, y, 25 + billow];
    },
    (x, y, z) => {
      if (y < 69) {
        const flower = ((Math.floor(x / 3) + Math.floor(y / 3)) % 3 === 0);
        return evalColor(flower ? M.roseCloth : M.linenWhite, x, y, z);
      }
      return evalColor(M.apronSky, x, y, z);
    },
    1
  );

  // Garment 3: Warm coral-terracotta & cream striped bath towel (`drape`, x = 93..120)
  drape(
    g,
    16,
    20,
    (u, v) => {
      const x = 93 + (u / 16) * 27;
      const t = v / 20;
      const topY = lineY(x);
      const y = topY - t * 39;
      const billow = Math.sin(t * Math.PI) * 2.8 + t * 3.8 + Math.sin(u * 0.9) * 1.0;
      return [x, y, 25 + billow];
    },
    (x, y, z) => {
      const stripe = Math.floor(y / 5) % 3;
      return evalColor(stripe === 0 ? M.linenCream : M.towelCoral, x, y, z);
    },
    1
  );

  // Carved wooden clothespins clamping all 3 garments onto the hemp line
  for (const cx of [24, 50, 60, 81, 95, 118]) {
    const cy = lineY(cx);
    g.box(cx, cy, 24, cx + 1, cy + 4, 26, M.mapleGold, 1);
  }

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 15. c6_home_patio_tea_table — 露台圆茶桌 (~2.02m x 2.21m x 1.84m, vs = 0.018m)
 * ========================================================================== */
function buildPatioTeaTable(id, ctx) {
  const g = grid(120, 128, 108, 0.018);

  // Preservative-treated slatted cedar patio deck uniting table, umbrella & twin cottage chairs (x = 4..115, z = 4..103 -> span [112, 127, 100])
  g.box(4, 0, 4, 115, 3, 103, block16(M.cedarDark), 1);
  for (let px = 6; px <= 108; px += 8) {
    g.box(px, 3, 6, Math.min(113, px + 6), 4, 101, block16(M.cedarWarm), 1);
  }

  // Central stepped octagonal teak afternoon-tea table (cx = 60, cz = 54, y = 4..43)
  g.box(47, 5, 41, 73, 6, 67, 0x523521, 1);
  for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    g.box(60 + dx * 10 - 2, 6, 54 + dz * 10 - 2, 60 + dx * 10 + 2, 12, 54 + dz * 10 + 2, 0x523521, 1);
  }
  g.box(55, 6, 49, 65, 39, 59, 0x8f6239, 1);
  for (let y = 40; y <= 43; y += 1) {
    const rad = y >= 41 ? 23 : 21;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const rOct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
        if (rOct <= rad) {
          g.set(60 + dx, y, 54 + dz, rOct > rad - 2 ? 0x8f6239 : 0xa67446, 1);
        }
      }
    }
  }
  // Inlaid cream lace table runner flush with tabletop (y = 43) so south tabletop stays flat & clear
  g.box(54, 43, 32, 66, 43, 75, 0xf4f1e8, 1);

  // Central teak sun-umbrella mast rising to y = 126 with 8-ribbed cream-and-sage octagonal canopy
  g.box(58, 44, 52, 62, 122, 56, 0x523521, 1);
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2;
    strand(g, [
      [60, 96, 54],
      [60 + Math.cos(a) * 26, 107, 54 + Math.sin(a) * 26],
    ], 0xa67446, 1.0, 1);
    strand(g, [
      [60, 119, 54],
      [60 + Math.cos(a) * 43, 103, 54 + Math.sin(a) * 43],
    ], 0xa67446, 1.0, 1);
  }
  // True 8-panel stepped octagonal umbrella cloth dome (y = 102..121, rOct <= 44) via g.set
  for (let dz = -44; dz <= 44; dz += 1) {
    for (let dx = -44; dx <= 44; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const rOct = Math.max(ax, az, (ax + az) * 0.7071);
      if (rOct > 44) continue;
      const tier = Math.floor(rOct / 3);
      const uy = 121 - Math.round(tier * 1.25);
      const seg = ((Math.floor((Math.atan2(dz, dx) + Math.PI) / (Math.PI / 4))) % 2 === 0);
      const col = rOct > 41 ? 0x699173 : (seg ? 0xe5dcc8 : 0xf4f1e8);
      g.set(60 + dx, uy, 54 + dz, col, 1);
      g.set(60 + dx, uy + 1, 54 + dz, col, 1);
    }
  }
  g.box(58, 122, 52, 62, 126, 56, 0xd49e3d, MAT_IRON);

  // Afternoon tea service arranged on north/side sectors of tabletop (leaving z = 60..72 bare for staging):
  lathe(g, 51, 45, [[44, 3.5], [48, 5.0], [51, 3.0]], 0x8ab8a2, 1);
  g.ellipsoid(51, 52, 45, 2.0, 1.2, 2.0, 0xf7f5ef, 1);
  strand(g, [[47, 47, 45], [44, 50, 45]], 0x8ab8a2, 1.0, 1);
  g.box(68, 44, 44, 70, 58, 46, 0xd49e3d, MAT_IRON);
  fillDisc(g, 69, 48, 45, 6.0, 6.0, 0xf7f5ef, 1);
  fillDisc(g, 69, 54, 45, 4.5, 4.5, 0xf7f5ef, 1);
  for (const [sx, sz] of [[66, 43], [72, 47], [67, 48], [71, 43]]) {
    g.box(sx - 1, 49, sz - 1, sx + 1, 50, sz + 1, 0xc99c62, 1);
    g.set(sx, 51, sz, 0xd63229, 1);
  }
  g.box(67, 55, 44, 69, 56, 46, 0xd63229, 1);
  g.box(70, 55, 45, 72, 56, 47, 0xebb134, 1);
  for (const tx of [44, 76]) {
    g.box(tx - 3, 44, 51, tx + 3, 44, 57, 0xf7f5ef, 1);
    g.box(tx - 2, 45, 52, tx + 2, 48, 56, 0x8ab8a2, 1);
  }

  // Twin curved-back cottage patio chairs on West (cx = 21) and East (cx = 99) with seat cushion top at y = 27 (seatY = 28 * 0.018 = 0.504m)
  for (const [cx, backDir] of [[21, -1], [99, 1]]) {
    const bx = cx + backDir * 8;
    const fx = cx - backDir * 8;
    for (const lz of [44, 64]) {
      g.box(Math.min(fx, fx + backDir * 2), 4, lz, Math.max(fx, fx + backDir * 2) + 1, 23, lz + 2, 0x523521, 1);
      g.box(Math.min(bx, bx - backDir * 2), 4, lz, Math.max(bx, bx - backDir * 2) + 1, 51, lz + 2, 0x523521, 1);
    }
    g.box(Math.min(bx, fx), 23, 43, Math.max(bx, fx) + 1, 25, 67, 0xa67446, 1);
    g.box(Math.min(bx, fx) + 2, 26, 45, Math.max(bx, fx) - 1, 27, 65, 0x699173, 1);
    for (let sz = 47; sz <= 63; sz += 4) {
      g.box(bx, 25, sz, bx + 1, 48, sz + 1, 0xc99c62, 1);
    }
    g.box(bx, 48, 43, bx + 1, 52, 67, 0xa67446, 1);
  }

  // Corner terracotta flowerpot on patio deck
  g.box(13, 4, 13, 23, 14, 23, 0xb85c39, 1);
  g.ellipsoid(18, 17, 18, 7.5, 5.0, 7.5, 0x3b7f44, 1);
  g.ellipsoid(16, 21, 20, 2.8, 2.2, 2.8, 0xc95b6b, 1);
  g.ellipsoid(21, 20, 16, 2.6, 2.2, 2.6, 0xf2ad26, 1);

  // Guarantee bare south tabletop staging zone (x = 49..71, z = 60..72, yTop = 43 -> surfaceTopY = 0.792m, 1.04m clear headroom under canopy)
  g.clearBox(49, 44, 60, 71, 95, 72);

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 16. c6_home_red_apple_tree — 红果苹果树 (~3.68m x 3.97m x 3.62m, vs = 0.032m)
 *     flora_and_landforms: y >= 2.5m AND min(w, d) >= 0.6 * y (0.91 * y -> ZERO POLE_TREE!)
 * ========================================================================== */
const RED_APPLE_TREE_ORIGIN_Y = -0.384;

function buildRedAppleTree(id, ctx) {
  const g = grid(126, 140, 124, 0.032);
  const barkMain = 0x594235;
  const barkDark = 0x3f2d23;
  const barkWarm = 0x735543;
  const leafPalette = [
    0x1d4a28,
    0x275f33,
    0x33733e,
    0x3f8647,
    0x4f994d,
    0x63ad53,
    0x78be59,
    0x91cf63,
  ];

  // 8 asymmetric bare flaring orchard anchor roots descending to y = 0..1 (-0.384m below ground collar y = 12, ZERO base disk)
  for (let i = 0; i < 8; i += 1) {
    const a = i * 2.37 + 0.18;
    const reach = 24 + (i % 3) * 5;
    const tipY = i % 2 === 0 ? 0 : 1;
    const p = (r, y) => [63 + r * Math.cos(a), y, 62 + r * Math.sin(a)];
    strand(
      g,
      [p(reach, tipY), p(reach * 0.62, 7), p(10, 15), p(4, 27)],
      i % 2 === 0 ? barkMain : barkDark,
      2.3,
      1
    );
    if (i % 2 === 0) {
      const [mx, , mz] = p(reach * 0.48, 12);
      g.ellipsoid(mx, 12, mz, 2.6, 1.5, 2.5, leafPalette[2], 1);
    }
  }

  // Gnarled multi-bend orchard apple trunk rising from ground collar (y = 9) up to crown crotch (y = 66)
  strand(g, [[63, 9, 62], [59, 29, 64], [65, 48, 60], [62, 66, 62]], barkMain, 6.2, 1);
  strand(g, [[65, 13, 61], [61, 30, 63], [66, 47, 59]], barkDark, 3.8, 1);
  strand(g, [[61, 15, 64], [58, 32, 65], [63, 50, 62]], barkWarm, 3.0, 1);

  // Small woven willow picker's basket hung by hemp rope from a lower pruning stub (y = 36..50, zero ground coaster)
  strand(g, [[64, 48, 61], [75, 50, 68]], barkMain, 1.8, 1);
  g.box(74, 42, 67, 76, 50, 69, 0xcba96e, 1);
  g.box(71, 36, 64, 79, 42, 72, 0xc7a25a, 1);
  g.box(72, 42, 65, 78, 43, 71, 0xc92626, 1);

  // 8 primary spreading orchard boughs + 3 upper mid-crown sub-boughs + 1 apical crown puff (12 airy clouds, min(w, d) >= 0.80 * h)
  const crownTips = [];
  for (let i = 0; i < 8; i += 1) {
    const a = i * 2.38 + 0.25;
    const isOuter = i % 2 === 0;
    const reach = isOuter ? 43 : 37;
    const startY = 53 + (i % 3) * 4;
    const endY = 82 + (i % 4) * 7;
    const midX = 62 + Math.cos(a + 0.14) * (reach * 0.55);
    const midZ = 62 + Math.sin(a + 0.14) * (reach * 0.55);
    const tipX = 63 + Math.cos(a) * reach;
    const tipZ = 62 + Math.sin(a) * reach;

    strand(
      g,
      [[62, startY, 62], [midX, (startY + endY) * 0.52, midZ], [tipX, endY, tipZ]],
      i % 2 === 0 ? barkMain : barkWarm,
      2.4,
      1
    );
    crownTips.push([tipX, endY, tipZ, a, true]);

    if (i % 4 === 0) {
      const subA = a + (isOuter ? 0.44 : -0.44);
      const subX = 63 + Math.cos(subA) * (reach * 0.72);
      const subZ = 62 + Math.sin(subA) * (reach * 0.72);
      const subY = endY + 13;
      strand(g, [[midX, (startY + endY) * 0.52, midZ], [subX, subY, subZ]], barkDark, 1.5, 1);
      crownTips.push([subX, subY, subZ, subA, false]);
    }
  }
  // High airy crown leader puff (y = 66..126)
  strand(g, [[62, 66, 62], [63, 116, 61]], barkMain, 2.1, 1);
  crownTips.push([63, 119, 61, 0.4, false]);

  // 4-voxel vertically quantized sun-dappled foliage puffs + 20 ripe crimson & golden-blush apples
  const canopyPaint = (cy) => (u, v, w) => {
    const qv = (v >> 2) << 2;
    const k = ((u >> 3) + (w >> 3) + (v >> 3)) % 3;
    const idx = Math.min(
      leafPalette.length - 1,
      Math.max(0, Math.floor((qv - cy + 10) / 4.2) + k - 1)
    );
    return leafPalette[idx];
  };

  for (let idx = 0; idx < crownTips.length; idx += 1) {
    const [tx, ty, tz, ang, isOuter] = crownTips[idx];
    const rx = isOuter ? 13.4 : 11.6;
    const ry = isOuter ? 8.2 : 8.8;
    const rz = isOuter ? 13.4 : 11.6;
    g.ellipsoid(tx, ty + 2, tz, rx, ry, rz, canopyPaint(ty + 2), 1);

    for (const s of [-1, 1]) {
      if (!isOuter && s < 0) continue;
      const aFruit = ang + s * 0.44;
      const fx = Math.round(tx + Math.cos(aFruit) * (rx - 2.5));
      const fz = Math.round(tz + Math.sin(aFruit) * (rz - 2.5));
      const fy = Math.round(ty - ry * 0.52 + (s > 0 ? 2 : 0));
      const appleHex = ((idx + (s > 0 ? 1 : 0)) % 3 === 0) ? 0xe85638 : 0xc92626;
      g.box(fx - 1, fy - 1, fz - 1, fx + 2, fy + 2, fz + 2, appleHex, 1);
    }
  }

  const h = finalizeHomestead(id, g, ctx);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + RED_APPLE_TREE_ORIGIN_Y).toFixed(5);
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + RED_APPLE_TREE_ORIGIN_Y).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + RED_APPLE_TREE_ORIGIN_Y).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

/* ============================================================================
 * 17. c6_home_lush_tea_ridge — 青翠茶田垄 (~2.58m x 1.43m x 2.13m, vs = 0.028m)
 * ========================================================================== */
function buildLushTeaRidge(id, ctx) {
  const g = grid(98, 56, 82, 0.028);

  // Stratified hillside landform base: lower bedrock & dry-stacked bluestone retaining walls + red laterite tea soil!
  // Lower terrace platform (z = 4..78, x = 4..94, y = 0..14)
  g.box(4, 0, 4, 94, 4, 78, T.bluestoneDark, 'stone');
  // Front dry-stacked bluestone retaining wall (z = 68..78, y = 4..14) + upper retaining wall (z = 38..42, y = 14..23)
  for (let x = 4; x <= 94; x += 1) {
    const wave1 = Math.round(Math.sin(x * 0.09) * 1.5);
    g.box(x, 4, 4, x, 13, 75 + wave1, T.redEarth, 'soil');
    g.box(x, 4, 72 + wave1, x, 14, 76 + wave1, (x % 7 === 0) ? M.cobbleGrey : M.bluestone, 'stone');

    // Upper terraced step (z = 4..41, y = 13..23)
    const wave2 = Math.round(Math.cos(x * 0.08) * 1.5);
    g.box(x, 13, 4, x, 22, 40 + wave2, T.redEarth, 'soil');
    g.box(x, 13, 38 + wave2, x, 23, 41 + wave2, (x % 6 === 0) ? M.bluestoneDark : M.bluestone, 'stone');
  }

  // Flagstone tea-picker steps ascending along left terrace path (x = 8..20)
  g.box(8, 4, 62, 20, 9, 75, T.cobbleGrey, 'stone');
  g.box(8, 13, 35, 20, 18, 46, T.cobbleGrey, 'stone');

  // Two contoured rounded manicured spring-tea hedgerows!
  // Front tea ridge (z = 56, x = 22..90, base y = 14..35) & Rear upper tea ridge (z = 22, x = 10..90, base y = 22..46)
  const teaPaint = (topY) => (x, y, z) => {
    const qx = (x >> 1) << 1;
    const qy = (y >> 1) << 1;
    const qz = (z >> 1) << 1;
    if (y >= topY - 4) return M.teaShoot(qx, qy, qz);
    if (y >= topY - 11) return M.teaEmerald(qx, qy, qz);
    return M.teaDeep(qx, qy, qz);
  };

  // woody tea trunks gripping red earth under both ridges
  for (let tx = 26; tx <= 86; tx += 10) {
    const cz1 = 56 + Math.round(Math.sin(tx * 0.08) * 2);
    g.box(tx - 1, 13, cz1 - 2, tx + 2, 21, cz1 + 2, M.appleBark, 'timber');
    g.ellipsoid(tx, 25, cz1, 8.5, 10.5, 9.5, teaPaint(35), 'foliage');
  }
  for (let tx = 14; tx <= 86; tx += 9) {
    const cz2 = 22 + Math.round(Math.cos(tx * 0.08) * 2);
    g.box(tx - 1, 21, cz2 - 2, tx + 2, 30, cz2 + 2, M.appleBark, 'timber');
    g.ellipsoid(tx, 35, cz2, 9.0, 11.5, 10.5, teaPaint(46), 'foliage');
  }

  // Bamboo tea-estate varietal marker post on upper terrace corner (x = 14, z = 12, reaching y = 52!)
  sweepLimb(g, [[14, 22, 12, 1.6, 1.6, 1.6], [14, 52, 12, 1.4, 1.4, 1.4]], M.bambooGreen, 'timber');
  g.box(10, 42, 11, 19, 50, 13, M.oakHoney, 'timber');
  g.box(11, 43, 13, 18, 49, 13, M.birchCream, 'timber');

  // Woven bamboo tea-plucking basket brimming with tender yellow-green spring tea shoots on stone step!
  latheHollow(g, {
    cx: 14,
    cz: 53,
    profile: [[14, 5.5, 5.5], [25, 7.2, 7.2]],
    wall: 1.8,
    floorTopY: 16,
    outerColor: M.bambooGold,
    innerColor: M.willowWicker,
    mat: 'timber',
  });
  g.ellipsoid(14, 26, 53, 5.8, 3.2, 5.8, M.teaShoot, 'foliage');

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * 18. c6_home_pumpkin_veggie_bed — 南瓜菜畦 (~2.50m x 1.61m x 1.98m, vs = 0.026m)
 * ========================================================================== */
function buildPumpkinVeggieBed(id, ctx) {
  const g = grid(102, 66, 82, 0.026);

  // Heavy mortised railway-sleeper pine raised garden bed frame (x = 4..97, z = 4..77, y = 0..14)
  g.box(4, 0, 4, 97, 13, 77, T.cedarWarm, 'timber');
  // Corner timber posts & forged iron corner brackets
  for (const cx of [4, 93]) {
    for (const cz of [4, 73]) {
      g.box(cx, 0, cz, cx + 4, 16, cz + 4, M.cedarDark, 'timber');
      g.box(cx, 10, cz, cx + 4, 12, cz + 4, M.wroughtIron, MAT_IRON);
    }
  }
  // Furrowed dark organic humus soil bed inside timber walls (x = 8..93, z = 8..73, y = 4..15)
  g.clearBox(8, 12, 8, 93, 14, 73);
  for (let z = 8; z <= 73; z += 1) {
    const furrow = Math.round(Math.sin(((z - 8) / 14) * Math.PI * 2) * 1.6);
    g.box(8, 4, z, 93, 13 + furrow, z, (furrow < 0) ? M.humusBlack : T.soilRich, 'soil');
  }
  // Center bluestone stepping stones between front pumpkin ridge & rear tomato trellis
  for (let sx = 14; sx <= 84; sx += 16) {
    g.box(sx, 13, 41, sx + 10, 15, 47, T.bluestone, 'stone');
  }

  // Front sunny ridge (z = 12..39): sprawling pumpkin vines, broad scalloped leaves & 5 ribbed heirloom pumpkins!
  sweepLimb(g, [
    [14, 15, 25, 1.5, 1.2, 1.5],
    [38, 15, 20, 1.6, 1.2, 1.6],
    [64, 15, 30, 1.5, 1.2, 1.5],
    [88, 15, 22, 1.3, 1.1, 1.3],
  ], M.bambooGreen, 'foliage');

  for (const [lx, lz] of [[18, 31], [32, 16], [48, 33], [56, 18], [76, 32], [86, 17]]) {
    g.ellipsoid(lx, 17, lz, 6.2, 2.0, 5.5, M.leafMid, 'foliage');
  }

  // Helper to sculpt a plump 8-ribbed golden-orange heirloom pumpkin with curling green peduncle stem
  function sculptPumpkin(px, pz, r, h, mainCol) {
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      g.ellipsoid(
        px + Math.cos(a) * (r * 0.34),
        14 + h * 0.55,
        pz + Math.sin(a) * (r * 0.34),
        r * 0.68,
        h * 0.62,
        r * 0.68,
        (k % 2 === 0) ? mainCol : M.pumpkinGold,
        'foliage'
      );
    }
    g.ellipsoid(px, 14 + h * 0.48, pz, r * 0.5, h * 0.5, r * 0.5, M.pumpkinRib, 'foliage');
    sweepLimb(g, [
      [px, 14 + h * 0.95, pz, 1.6, 1.6, 1.6],
      [px + 2, 14 + h * 1.35, pz + 1, 1.1, 1.1, 1.1],
    ], M.bambooGreen, 'foliage');
  }

  sculptPumpkin(27, 25, 8.8, 10.5, M.pumpkinOrange);
  sculptPumpkin(66, 24, 9.6, 11.5, M.pumpkinOrange);
  sculptPumpkin(45, 22, 6.4, 7.8, M.pumpkinGold);
  sculptPumpkin(82, 27, 6.8, 8.2, M.pumpkinOrange);
  sculptPumpkin(15, 19, 5.5, 6.8, M.pumpkinGold);

  // Rear ridge (z = 49..71): A-frame lashed golden-bamboo climbing tomato & bean trellis (reaching y = 63!)
  for (let tx = 14; tx <= 88; tx += 18) {
    sweepLimb(g, [[tx, 12, 50, 1.4, 1.4, 1.4], [tx, 62, 60, 1.2, 1.2, 1.2]], M.bambooGold, 'timber');
    sweepLimb(g, [[tx, 12, 70, 1.4, 1.4, 1.4], [tx, 62, 60, 1.2, 1.2, 1.2]], M.bambooGold, 'timber');
  }
  // Horizontal bamboo cross-poles along trellis ridge & mid-bars
  g.box(11, 59, 59, 91, 61, 61, M.bambooGold, 'timber');
  g.box(11, 36, 54, 91, 38, 56, M.bambooGold, 'timber');
  g.box(11, 36, 64, 91, 38, 66, M.bambooGold, 'timber');

  // Lush climbing green tomato foliage & bright scarlet-red tomato clusters up the A-frame!
  for (let vx = 16; vx <= 86; vx += 14) {
    sweepLimb(g, [
      [vx, 14, 52, 2.8, 2.8, 2.8],
      [vx + 3, 35, 56, 4.5, 4.5, 4.0],
      [vx + 1, 53, 59, 4.0, 4.5, 3.8],
    ], (vx % 28 === 16) ? M.leafMid : M.leafSun, 'foliage');
    // Ripe scarlet & orange-blush tomatoes clinging to vines
    g.ellipsoid(vx - 2, 29, 53, 2.2, 2.1, 2.2, M.tomatoRed, 'foliage');
    g.ellipsoid(vx + 4, 38, 53, 2.3, 2.2, 2.3, M.tomatoRed, 'foliage');
    g.ellipsoid(vx + 2, 48, 56, 2.0, 2.0, 2.0, M.appleBlush, 'foliage');
    g.ellipsoid(vx, 34, 66, 2.2, 2.1, 2.2, M.tomatoRed, 'foliage');
  }

  // Long-handled hammered copper watering dipper resting across front-right pine sleeper wall!
  latheHollow(g, {
    cx: 88,
    cz: 9,
    profile: [[13, 3.5, 3.5], [18, 4.8, 4.8]],
    wall: 1.4,
    floorTopY: 14,
    outerColor: M.copperBright,
    innerColor: M.waterSuds,
    mat: 'brass',
  });
  strand(g, [[84, 17, 9], [70, 20, 6]], M.oakHoney, 1.1, 'timber');

  return finalizeHomestead(id, g, ctx);
}

/* ============================================================================
 * Part 2 Socket & Support-Surface Metadata Helpers (W03 Target Items Only)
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
 * Part 2 Mastercraft Upgrade Table (18 Entries -> Full 36/36 Pack Finale!)
 * ========================================================================== */

export const HOMESTEAD_PART2_BUILDERS = Object.freeze({
  c6_home_treadle_weaving_loom: {
    vs: 0.016,
    span: [106, 103, 85],
    build: buildTreadleWeavingLoom,
    metaPatch: {
      seatY: 0.496,
      surfaceTopY: 0.496,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.008, z: 0.472, hx: 0.472, hz: 0.112 }),
      ]),
    },
  },
  c6_home_carpenter_planing_bench: {
    vs: 0.016,
    span: [121, 101, 59],
    build: buildCarpenterPlaningBench,
    metaPatch: {
      surfaceTopY: 0.944,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.624, z: -0.016, hx: 0.104, hz: 0.168 }),
      ]),
    },
  },
  c6_home_brick_wood_pottery_kiln: { vs: 0.018, span: [114, 113, 80], build: buildBrickWoodPotteryKiln },
  c6_home_herb_drying_rack: {
    vs: 0.016,
    span: [115, 118, 55],
    build: buildHerbDryingRack,
    metaPatch: {
      surfaceTopY: 0.304,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.008, z: -0.328, hx: 0.608, hz: 0.064 }),
      ]),
    },
  },
  c6_home_stone_flour_quern: {
    vs: 0.015,
    span: [84, 86, 78],
    build: buildStoneFlourQuern,
    metaPatch: {
      surfaceTopY: 0.6,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.4575, z: -0.3225, hx: 0.1275, hz: 0.1125 }),
      ]),
    },
  },
  c6_home_sugar_iron_cauldron_stove: { vs: 0.016, span: [110, 95, 78], build: buildSugarIronCauldronStove },
  c6_home_indigo_dye_stone_vat: {
    vs: 0.016,
    span: [104, 111, 77],
    build: buildIndigoDyeStoneVat,
    metaPatch: {
      surfaceTopY: 0.4,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.712, z: -0.352, hx: 0.072, hz: 0.152 }),
      ]),
    },
    socketsSpec: [
      {
        socketSuffix: 'dip_indigo_cloth',
        actionId: 'dye_linen_in_indigo_vat',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 0.98 },
        contactPos: { x: 0, y: 0, z: 0.66 },
        exitPos: { x: 0, y: 0, z: 1.12 },
        yawRad: Math.PI,
      },
    ],
  },
  c6_home_beeswax_candle_bench: {
    vs: 0.015,
    span: [116, 106, 62],
    build: buildBeeswaxCandleBench,
    metaPatch: {
      surfaceTopY: 0.72,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.24, z: -0.015, hx: 0.06, hz: 0.285 }),
      ]),
    },
  },
  c6_home_hide_stretching_frame: {
    vs: 0.016,
    span: [108, 115, 55],
    build: buildHideStretchingFrame,
    metaPatch: {
      surfaceTopY: 0.256,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.008, z: 0.232, hx: 0.248, hz: 0.112 }),
      ]),
    },
  },
  c6_home_hearthside_bookcase: { vs: 0.015, span: [101, 120, 52], build: buildHearthsideBookcase },
  c6_home_courtyard_wood_swing: {
    vs: 0.018,
    span: [125, 121, 80],
    build: buildCourtyardWoodSwing,
    metaPatch: {
      seatY: 0.486,
      surfaceTopY: 0.45,
      supportRects: Object.freeze([
        Object.freeze({ x: 0, z: -0.441, hx: 0.333, hz: 0.099 }),
      ]),
    },
    socketsSpec: [
      {
        socketSuffix: 'swing_seat_west',
        actionId: 'sway_on_courtyard_swing',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.24, y: 0, z: 1.1 },
        contactPos: { x: -0.24, y: 0.486, z: 0.06 },
        exitPos: { x: -0.24, y: 0, z: 1.24 },
        yawRad: Math.PI,
      },
      {
        socketSuffix: 'swing_seat_east',
        actionId: 'sway_on_courtyard_swing',
        actorAnchor: 'pelvis',
        approachPos: { x: 0.24, y: 0, z: 1.1 },
        contactPos: { x: 0.24, y: 0.486, z: 0.06 },
        exitPos: { x: 0.24, y: 0, z: 1.24 },
        yawRad: Math.PI,
      },
    ],
  },
  c6_home_rattan_rocking_chair: {
    vs: 0.014,
    span: [87, 83, 83],
    build: buildRattanRockingChair,
    metaPatch: {
      seatY: 0.504,
      surfaceTopY: 0.532,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.35, z: 0, hx: 0.119, hz: 0.077 }),
      ]),
    },
    socketsSpec: [
      {
        socketSuffix: 'rock_in_chair',
        actionId: 'relax_in_rattan_rocking_chair',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.18, y: 0, z: 1.04 },
        contactPos: { x: -0.18, y: 0.504, z: -0.04 },
        exitPos: { x: -0.18, y: 0, z: 1.18 },
        yawRad: 0,
      },
    ],
  },
  c6_home_wood_chopping_block: {
    vs: 0.014,
    span: [81, 74, 75],
    build: buildWoodChoppingBlock,
    metaPatch: {
      surfaceTopY: 0.602,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.196, z: 0.063, hx: 0.133, hz: 0.084 }),
      ]),
    },
    socketsSpec: [
      {
        socketSuffix: 'split_firewood',
        actionId: 'chop_firewood_at_stump',
        actorAnchor: 'feet',
        approachPos: { x: -0.2, y: 0, z: 0.94 },
        contactPos: { x: -0.2, y: 0, z: 0.62 },
        exitPos: { x: -0.2, y: 0, z: 1.08 },
        yawRad: Math.PI,
      },
    ],
  },
  c6_home_hemp_clothesline_rack: { vs: 0.017, span: [138, 118, 54], build: buildHempClotheslineRack },
  c6_home_patio_tea_table: {
    vs: 0.018,
    span: [112, 127, 100],
    build: buildPatioTeaTable,
    metaPatch: {
      seatY: 0.504,
      surfaceTopY: 0.792,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.009, z: 0.225, hx: 0.207, hz: 0.117 }),
      ]),
    },
    socketsSpec: [
      {
        socketSuffix: 'tea_stool_west',
        actionId: 'sip_tea_at_patio_table',
        actorAnchor: 'pelvis',
        approachPos: { x: -0.7, y: 0, z: 1.32 },
        contactPos: { x: -0.7, y: 0.504, z: 0.02 },
        exitPos: { x: -0.7, y: 0, z: 1.48 },
        yawRad: Math.PI * 0.5,
      },
      {
        socketSuffix: 'tea_stool_east',
        actionId: 'sip_tea_at_patio_table',
        actorAnchor: 'pelvis',
        approachPos: { x: 0.7, y: 0, z: 1.32 },
        contactPos: { x: 0.7, y: 0.504, z: 0.02 },
        exitPos: { x: 0.7, y: 0, z: 1.48 },
        yawRad: -Math.PI * 0.5,
      },
    ],
  },
  c6_home_red_apple_tree: {
    vs: 0.032,
    span: [109, 130, 108],
    originY: RED_APPLE_TREE_ORIGIN_Y,
    build: buildRedAppleTree,
    socketsSpec: [
      {
        socketSuffix: 'pick_apples',
        actionId: 'harvest_orchard_apples',
        actorAnchor: 'feet',
        approachPos: { x: 0, y: 0, z: 2.15 },
        contactPos: { x: 0, y: 0, z: 1.45 },
        exitPos: { x: 0, y: 0, z: 2.35 },
        yawRad: Math.PI,
      },
    ],
  },
  c6_home_lush_tea_ridge: { vs: 0.028, span: [92, 54, 75], build: buildLushTeaRidge },
  c6_home_pumpkin_veggie_bed: { vs: 0.026, span: [94, 64, 74], build: buildPumpkinVeggieBed },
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
  c6_home_beeswax_candle_bench: Object.freeze({ mod: _atFwMod0, vs: 0.015, span: Object.freeze([108, 108, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.81, y: 0, z: -0.36 }), max: Object.freeze({ x: 0.81, y: 1.62, z: 0.36 }) }), oneArg: false }),
  c6_home_carpenter_planing_bench: Object.freeze({ mod: _atFwMod1, vs: 0.015, span: Object.freeze([122, 68, 53]), bounds: Object.freeze({ min: Object.freeze({ x: -0.915, y: 0, z: -0.3975 }), max: Object.freeze({ x: 0.915, y: 1.02, z: 0.3975 }) }), oneArg: false }),
  c6_home_courtyard_wood_swing: Object.freeze({ mod: _atFwMod2, vs: 0.018, span: Object.freeze([129, 124, 81]), bounds: Object.freeze({ min: Object.freeze({ x: -1.161, y: 0, z: -0.729 }), max: Object.freeze({ x: 1.161, y: 2.232, z: 0.729 }) }), oneArg: false }),
  c6_home_hemp_clothesline_rack: Object.freeze({ mod: _atFwMod3, vs: 0.016, span: Object.freeze([131, 127, 33]), bounds: Object.freeze({ min: Object.freeze({ x: -1.048, y: 0, z: -0.264 }), max: Object.freeze({ x: 1.048, y: 2.032, z: 0.264 }) }), oneArg: false }),
  c6_home_herb_drying_rack: Object.freeze({ mod: _atFwMod4, vs: 0.016, span: Object.freeze([103, 121, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.824, y: 0, z: -0.328 }), max: Object.freeze({ x: 0.824, y: 1.936, z: 0.328 }) }), oneArg: false }),
  c6_home_hide_stretching_frame: Object.freeze({ mod: _atFwMod5, vs: 0.016, span: Object.freeze([101, 115, 55]), bounds: Object.freeze({ min: Object.freeze({ x: -0.808, y: 0, z: -0.44 }), max: Object.freeze({ x: 0.808, y: 1.84, z: 0.44 }) }), oneArg: false }),
  c6_home_indigo_dye_stone_vat: Object.freeze({ mod: _atFwMod6, vs: 0.016, span: Object.freeze([101, 110, 73]), bounds: Object.freeze({ min: Object.freeze({ x: -0.808, y: 0, z: -0.584 }), max: Object.freeze({ x: 0.808, y: 1.76, z: 0.584 }) }), oneArg: false }),
  c6_home_patio_tea_table: Object.freeze({ mod: _atFwMod7, vs: 0.015, span: Object.freeze([81, 52, 81]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6075, y: 0, z: -0.6075 }), max: Object.freeze({ x: 0.6075, y: 0.78, z: 0.6075 }) }), oneArg: false }),
  c6_home_rattan_rocking_chair: Object.freeze({ mod: _atFwMod8, vs: 0.014, span: Object.freeze([45, 84, 75]), bounds: Object.freeze({ min: Object.freeze({ x: -0.315, y: 0, z: -0.525 }), max: Object.freeze({ x: 0.315, y: 1.176, z: 0.525 }) }), oneArg: false }),
  c6_home_stone_flour_quern: Object.freeze({ mod: _atFwMod9, vs: 0.015, span: Object.freeze([69, 91, 81]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5175, y: 0, z: -0.6075 }), max: Object.freeze({ x: 0.5175, y: 1.365, z: 0.6075 }) }), oneArg: false }),
  c6_home_treadle_weaving_loom: Object.freeze({ mod: _atFwMod10, vs: 0.016, span: Object.freeze([86, 107, 75]), bounds: Object.freeze({ min: Object.freeze({ x: -0.688, y: 0, z: -0.6 }), max: Object.freeze({ x: 0.688, y: 1.712, z: 0.6 }) }), oneArg: false }),
  c6_home_wood_chopping_block: Object.freeze({ mod: _atFwMod11, vs: 0.014, span: Object.freeze([85, 44, 65]), bounds: Object.freeze({ min: Object.freeze({ x: -0.595, y: 0, z: -0.455 }), max: Object.freeze({ x: 0.595, y: 0.616, z: 0.455 }) }), oneArg: false }),
  c6_home_brick_wood_pottery_kiln: Object.freeze({ mod: _atFwMod12, vs: 0.02, span: Object.freeze([122, 132, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -1.22, y: 0, z: -0.96 }), max: Object.freeze({ x: 1.22, y: 2.64, z: 0.96 }) }), oneArg: true }),
  c6_home_hearthside_bookcase: Object.freeze({ mod: _atFwMod13, vs: 0.02, span: Object.freeze([153, 124, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -1.53, y: 0, z: -0.48 }), max: Object.freeze({ x: 1.53, y: 2.48, z: 0.48 }) }), oneArg: true }),
  c6_home_sugar_iron_cauldron_stove: Object.freeze({ mod: _atFwMod14, vs: 0.02, span: Object.freeze([108, 128, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -1.08, y: 0, z: -0.84 }), max: Object.freeze({ x: 1.08, y: 2.56, z: 0.84 }) }), oneArg: true }),
});

export function upgradeHomesteadPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const spec = HOMESTEAD_PART2_BUILDERS[entry.id];
  if (!spec) return entry;
  let overrides = {};
  if (Number.isFinite(spec.originY)) {
    const [w, h, d] = spec.span.map((n) => +(n * spec.vs).toFixed(5));
    const bounds = Object.freeze({
      min: Object.freeze({ x: +(-w / 2).toFixed(5), y: spec.originY, z: +(-d / 2).toFixed(5) }),
      max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h + spec.originY).toFixed(5), z: +(d / 2).toFixed(5) }),
    });
    const colliders = Object.freeze(
      (entry.colliders || []).map((c) => (c.bounds ? Object.freeze({ ...c, bounds }) : c))
    );
    overrides = { allowSubmergedBelowZero: true, bounds, colliders };
  }
  const base = upgrade(entry, spec.build, spec.vs, spec.span, overrides);
  if (!spec.metaPatch && !spec.socketsSpec) return base;
  const nextSockets = spec.socketsSpec
    ? Object.freeze(spec.socketsSpec.map((s) => makeV3InteractionSocket({ entityId: entry.id, ...s })))
    : base.interactionSockets;
  if (!base.furnishingMeta) {
    return Object.freeze({
      ...base,
      interactionSockets: nextSockets,
    });
  }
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
