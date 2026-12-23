/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 06 (Carbon-06): Full-Pack 24 / 24 V3 Mastercraft Rework
 * for `pack_c8_guild_commissions_and_chronicles`.
 *
 * Covers:
 * - Group A (12 guild counters, four-realm chronicle racks, market ticker boards,
 *   permit caskets, precision assay scales, tide chimes & steles)
 * - Group B (12 seasonal livelihood & merchant guild charter physical display sets,
 *   preserving 100% of 3-branch non-violent / life-skill / logistics narrative contracts)
 */

import {
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_IRON = 'hammered_iron';
const MAT_GOLD = 'chased_gold';
const MAT_EMBER = 'emissive_ember';

/* ============================================================================
 * Quantized Directional Timber, Masonry, Bronze, Parchment & Commodity Painters
 * ========================================================================== */

const M = {
  // Timbers, Bamboo & Wicker
  oakDark: paint('timber', 0x4b311e),
  oakWarm: paint('timber', 0x785032),
  oakHoney: paint('timber', 0xa67346),
  oakEnd: paint('endgrain', 0xbc8b5a),
  walnut: paint('timber', 0x3b2417),
  camphor: paint('timber', 0x6b3e26),
  cedarBark: paint('timber', 0x5d422b),
  cedarHeart: paint('timber', 0x9c6a43),
  pineLight: paint('timber', 0xc99c63),
  shipPlank: paint('timber', 0x45392e),
  bambooGreen: paint('thatch', 0x6b9445),
  bambooGold: paint('thatch', 0xc7a15a),
  bambooPale: paint('thatch', 0xe2c78a),
  strawPad: paint('thatch', 0xd6b166),
  burlap: paint('thatch', 0xb38d58),
  burlapDark: paint('thatch', 0x8c693c),
  hempRope: paint('thatch', 0xc9a86c),

  // Stones, Brick, Slate & Salt
  graniteGrey: paint('ashlar', 0x7c8188),
  graniteDark: paint('ashlar', 0x565b63),
  bluestone: paint('ashlar', 0x5c6968),
  blueBrick: paint('ashlar', 0x4e5d69),
  diabaseJade: paint('ashlar', 0x2c3b38),
  diabaseDeep: paint('tile', 0x1e2827),
  slateBlack: paint('tile', 0x272c33),
  marbleWhite: paint('plaster', 0xebe8e0),
  marbleVein: paint('ashlar', 0xc9c5ba),
  gravelBed: paint('ashlar', 0x6a675f),
  saltCrystal: paint('plaster', 0xf6f8fa),
  saltShadow: paint('tile', 0xd9e2ea),
  quicklime: paint('plaster', 0xefede6),

  // Metals: Brass, Bronze, Verdigris, Iron & Silver
  brass: paint('metal', 0xd19b3b),
  brassBright: paint('metal', 0xedc466),
  bronzeAged: paint('metal', 0x8f6b39),
  verdigris: paint('tile', 0x4b8f7d),
  verdigrisBright: paint('glaze', 0x66b8a0),
  copper: paint('metal', 0xb85f32),
  wroughtIron: paint('metal', 0x3d434d),
  castIron: paint('metal', 0x272a31),
  steelBlade: paint('metal', 0x9aa4b2),
  silverBright: paint('metal', 0xcfd7e3),

  // Parchment, Wax, Textiles, Ceramics & Produce
  parchment: paint('plaster', 0xf0e3c6),
  parchmentAged: paint('plaster', 0xd9c59e),
  paperRed: paint('silk', 0xc82829),
  waxCrimson: paint('glaze', 0xc42026),
  velvetCrimson: paint('silk', 0x7c1928),
  velvetIndigo: paint('silk', 0x293f6e),
  brocadeMadder: paint('silk', 0xa8242c),
  brocadeGold: paint('silk', 0xe6b44c),
  tarpaulinOlive: paint('silk', 0x566649),
  porcelain: paint('plaster', 0xf3f0e8),
  cobaltBlue: paint('glaze', 0x254e8c),
  celadon: paint('glaze', 0x86b09c),
  terracotta: paint('plaster', 0x9e5236),
  zishaClay: paint('tile', 0x61362d),
  conchCream: paint('glaze', 0xf2DEC2),
  conchCoral: paint('glaze', 0xd97554),

  // Livelihood Goods & Organics
  wheatGold: paint('thatch', 0xe3b146),
  teaBudGreen: paint('thatch', 0x4f8f38),
  teaLeafDeep: paint('thatch', 0x316326),
  herbRoot: paint('thatch', 0xa8834c),
  herbGreen: paint('thatch', 0x497539),
  beeswaxGold: paint('glaze', 0xe8ad2c),
  beeswaxWarm: paint('glaze', 0xc9871e),
  flameCore: paint('glaze', 0xffcf48),
  cheeseRind: paint('glaze', 0xd99628),
  cheesePaste: paint('plaster', 0xf6de86),
  smokedFishGold: paint('scale', 0xb86828),
  smokedFishBack: paint('scale', 0x733d1a),
  cornGold: paint('glaze', 0xf0b829),
  beanPodGreen: paint('glaze', 0x5c963a),
  wineRuby: paint('glaze', 0x781b28),
  bottleGreen: paint('glaze', 0x2d5938),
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
  wall = 2.4,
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

function sculptPlinth(g, x0, x1, z0, z1, yTop, baseCol, trimCol, mat = 1) {
  g.box(x0, 0, z0, x1, Math.max(1, yTop - 2), z1, baseCol, mat);
  g.box(x0 + 2, Math.max(1, yTop - 1), z0 + 2, x1 - 2, yTop, z1 - 2, trimCol, mat);
}

function sculptScrollRoll(g, x0, x1, y, z, rad, bodyCol, endCol, tieCol = null) {
  for (let x = x0; x <= x1; x += 1) {
    const isEnd = x === x0 || x === x1;
    const isTie = tieCol && Math.abs(x - Math.round((x0 + x1) * 0.5)) <= 1;
    const col = isEnd ? endCol : isTie ? tieCol : bodyCol;
    const r = isEnd ? rad + 0.5 : rad;
    g.ellipsoid(x, y, z, 0.8, r, r, col, 1);
  }
}

function finalizeChronicle(id, g, ctx) {
  pruneToLargestComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * Group A: 12 Guild Counters, Chronicle Racks, Boards, Caskets, Scales & Steles
 * ========================================================================== */

// 01. c8_chr_charter_signing_desk — 长约签押台
function buildCharterSigningDesk(id, ctx) {
  const g = grid(116, 86, 72, 0.0074);

  // Moulded stone & oak floor plinth (y = 0..4)
  sculptPlinth(g, 6, 109, 8, 63, 4, M.graniteDark, M.oakDark);

  // Twin carved oak drawer pedestals (left x=10..35, right x=80..105, y=5..50) + kneehole back modesty panel
  for (const [px0, px1] of [[10, 35], [80, 105]]) {
    g.box(px0, 5, 12, px1, 50, 58, M.oakWarm, 1);
    // Recessed side & front panels + 3 drawer fronts with brass drop pulls
    g.box(px0 + 3, 9, 58, px1 - 3, 20, 59, M.oakHoney, 1);
    g.box(px0 + 3, 23, 58, px1 - 3, 34, 59, M.oakHoney, 1);
    g.box(px0 + 3, 37, 58, px1 - 3, 47, 59, M.oakHoney, 1);
    const midX = Math.round((px0 + px1) * 0.5);
    for (const dy of [14, 28, 42]) {
      g.box(midX - 3, dy, 59, midX + 3, dy + 2, 60, M.brass, MAT_GOLD);
    }
    // Corner fluted pilasters
    for (const cx of [px0, px1 - 2]) {
      g.box(cx, 5, 12, cx + 2, 50, 14, M.oakDark, 1);
      g.box(cx, 5, 56, cx + 2, 50, 58, M.oakDark, 1);
    }
  }
  // Modesty panel & lower stretcher shelf with archive ledger boxes
  g.box(36, 5, 14, 79, 50, 18, M.oakDark, 1);
  g.box(36, 16, 18, 79, 19, 48, M.oakWarm, 1);
  g.box(41, 20, 24, 56, 28, 42, M.parchmentAged, 1);
  g.box(41, 27, 24, 56, 29, 43, M.brocadeMadder, 1);
  g.box(60, 20, 25, 74, 26, 41, M.camphor, 1);

  // Overhanging carved oak tabletop (y = 51..55) + rear baluster gallery rail (y = 56..66)
  g.box(4, 51, 8, 111, 55, 63, M.oakHoney, 1);
  g.box(4, 52, 8, 111, 54, 9, M.oakDark, 1);
  g.box(4, 52, 62, 111, 54, 63, M.oakDark, 1);
  g.box(6, 63, 10, 109, 66, 14, M.oakDark, 1);
  for (let bx = 8; bx <= 107; bx += 9) {
    g.box(bx, 56, 11, bx + 2, 63, 13, (bx % 18 === 8) ? M.brass : M.oakDark, 1);
  }
  // Brass corners on desk overhang
  for (const bx of [4, 108]) {
    for (const bz of [8, 60]) {
      g.box(bx, 51, bz, bx + 3, 55, bz + 3, M.brass, MAT_GOLD);
    }
  }

  // Unrolled gilt-bordered hemp-parchment guild charter scroll across center-left (x=22..68, z=24..54)
  g.box(22, 56, 24, 68, 57, 54, M.parchment, 1);
  sculptScrollRoll(g, 20, 70, 58, 23, 2.6, M.parchmentAged, M.oakDark);
  sculptScrollRoll(g, 20, 70, 58, 55, 2.4, M.parchmentAged, M.oakDark);
  // Ink text lines & twin 3D crimson wax seals with gold ribbon tails
  for (let z = 29; z <= 47; z += 4) {
    g.box(27, 58, z, 61, 58, z, M.walnut, 1);
  }
  fillDisc(g, 56, 58, 49, 4.2, 4.2, M.waxCrimson, 1);
  fillDisc(g, 56, 59, 49, 2.8, 2.8, M.brassBright, MAT_GOLD);
  strand(g, [[56, 57, 51], [59, 56, 58]], M.brocadeGold, 0.8, 1);

  // Velvet-lined brass signet casket & upright turned brass guild seal stamp (x=74..92, z=36..52)
  g.box(74, 56, 36, 91, 61, 51, M.camphor, 1);
  g.box(76, 61, 38, 89, 62, 49, M.velvetCrimson, 1);
  g.box(74, 56, 35, 91, 68, 37, M.camphor, 1);
  relief(g, 76, 58, 35, 13, 8, M.brass);
  lathe(g, 83, 44, [[62, 3.8], [65, 2.2], [70, 2.8], [73, 3.6]], M.brassBright, MAT_GOLD);

  // Brass inkwell + tall arching white goose-quill pen (reaching y = 83) + stacked silver deposit coins
  lathe(g, 97, 26, [[56, 4.5], [60, 5.0], [64, 3.2]], M.brass, MAT_GOLD);
  sweepLimb(g, [
    [97, 63, 26, 1.0, 1.0, 1.0],
    [101, 72, 23, 1.6, 1.2, 0.9],
    [106, 82, 19, 2.2, 1.4, 0.9],
  ], M.porcelain, 1);
  lathe(g, 14, 43, [[56, 3.2], [63, 3.2]], M.silverBright, MAT_IRON);
  lathe(g, 19, 48, [[56, 3.2], [60, 3.2]], M.brassBright, MAT_GOLD);

  return finalizeChronicle(id, g, ctx);
}

// 02. c8_chr_realm_chronicle_rack — 风物编年架
function buildRealmChronicleRack(id, ctx) {
  const g = grid(96, 122, 56, 0.0072);

  // Bracketed walnut plinth base (y = 0..8)
  sculptPlinth(g, 6, 89, 10, 45, 7, M.walnut, M.oakWarm);
  g.clearBox(18, 0, 10, 77, 3, 45);

  // Twin heavy walnut side uprights bound with brass straps (x=8..13, x=82..87, y=7..106)
  for (const ux of [8, 82]) {
    g.box(ux, 7, 12, ux + 5, 106, 41, M.walnut, 1);
    for (const by of [28, 58, 88]) {
      g.box(ux - 1, by, 11, ux + 6, by + 2, 42, M.brass, MAT_GOLD);
    }
  }
  // Solid planked walnut back wall
  g.box(14, 8, 12, 81, 105, 15, M.oakDark, 1);

  // Horizontal shelf tiers & 4-column pigeonhole dividers (2 main scroll archive tiers + lower codex bay)
  for (const sy of [8, 36, 66, 96, 104]) {
    g.box(13, sy, 15, 82, sy + 2, 41, M.oakWarm, 1);
  }
  for (const dx of [30, 47, 64]) {
    g.box(dx, 38, 15, dx + 2, 96, 40, M.walnut, 1);
  }

  // Carved pediment crest header (y = 105..119) with embossed four-realms brass chronicle plaque
  for (let y = 105; y <= 119; y += 1) {
    const inset = Math.round(((y - 105) / 14) * 26);
    g.box(10 + inset, y, 13, 85 - inset, y, 36, y >= 117 ? M.brass : M.walnut, 1);
  }
  g.box(33, 107, 36, 62, 114, 38, M.brassBright, MAT_GOLD);
  relief(g, 32, 106, 37, 31, 9, M.oakDark);

  // 8 pigeonhole bays (4 cols x 2 upper tiers) packed with protruding wax-sealed chronicle scroll tubes
  const colCenters = [21, 39, 56, 73];
  const tierYs = [43, 73];
  const ribbonCols = [M.waxCrimson, M.cobaltBlue, M.verdigrisBright, M.brocadeGold];
  for (let tIdx = 0; tIdx < tierYs.length; tIdx += 1) {
    for (let cIdx = 0; cIdx < colCenters.length; cIdx += 1) {
      const cx = colCenters[cIdx];
      const baseY = tierYs[tIdx];
      const tagCol = ribbonCols[(cIdx + tIdx) % 4];
      for (const [ox, oy, jut] of [[-4, 1, 44], [3, 1, 43], [0, 9, 46]]) {
        for (let z = 17; z <= jut; z += 1) {
          const isCap = z >= jut - 1;
          g.ellipsoid(cx + ox, baseY + oy, z, 3.0, 3.0, 0.9, isCap ? tagCol : M.parchment, 1);
        }
        g.set(cx + ox, baseY + oy, jut + 1, M.brassBright, MAT_GOLD);
      }
      // Hanging brass era nameplate below each pigeonhole shelf
      g.box(cx - 4, baseY - 9, 41, cx + 4, baseY - 5, 42, M.brass, MAT_GOLD);
    }
  }

  // Lower bay: upright leather-bound realm codices + angled walnut reading lectern ledge (z=41..51)
  for (let bx = 17; bx <= 76; bx += 5) {
    const h = 25 + (bx % 7);
    const bCol = (bx % 3 === 0) ? M.brocadeMadder : (bx % 2 === 0) ? M.velvetIndigo : M.camphor;
    g.box(bx, 11, 17, bx + 3, h, 36, bCol, 1);
    g.box(bx, 18, 36, bx + 3, 20, 37, M.brassBright, MAT_GOLD);
  }
  // Projecting angled consultation lectern shelf at y = 58..66, z = 40..51 with open scroll
  for (let dz = 0; dz <= 10; dz += 1) {
    const ly = 65 - Math.round(dz * 0.5);
    g.box(24, ly, 41 + dz, 71, ly + 1, 41 + dz, M.oakHoney, 1);
    if (dz >= 2 && dz <= 8) {
      g.box(29, ly + 2, 41 + dz, 66, ly + 2, 41 + dz, M.parchment, 1);
    }
  }
  // Lectern support brackets
  strand(g, [[28, 52, 40], [28, 60, 49]], M.walnut, 1.4, 1);
  strand(g, [[67, 52, 40], [67, 60, 49]], M.walnut, 1.4, 1);

  return finalizeChronicle(id, g, ctx);
}

// 03. c8_chr_grain_price_board — 粮价行情牌
function buildGrainPriceBoard(id, ctx) {
  const g = grid(108, 126, 56, 0.0075);

  // Twin heavy stone-and-iron trestle feet at left & right connected by lower threshold beam
  for (const fx of [12, 88]) {
    g.box(fx - 4, 0, 10, fx + 10, 5, 46, M.graniteDark, 1);
    g.box(fx, 5, 24, fx + 6, 117, 31, M.oakDark, 1);
    // Angled front & rear timber knee braces with iron corner brackets
    strand(g, [[fx + 3, 6, 13], [fx + 3, 28, 25]], M.oakWarm, 1.8, 1);
    strand(g, [[fx + 3, 6, 43], [fx + 3, 28, 30]], M.oakWarm, 1.8, 1);
    g.box(fx - 1, 5, 23, fx + 7, 9, 32, M.wroughtIron, MAT_IRON);
  }
  g.box(16, 2, 25, 89, 5, 30, M.graniteGrey, 1);

  // Main oak-framed dark-slate chalk ticker board (x=18..88, y=28..104, z=25..30)
  g.box(18, 26, 25, 88, 104, 30, M.oakWarm, 1);
  g.box(22, 40, 27, 84, 99, 30, M.slateBlack, 1);
  // Brass column & row divider battens + chalk tray ledge
  for (const cx of [42, 64]) {
    g.box(cx, 40, 30, cx + 1, 99, 31, M.brass, MAT_GOLD);
  }
  for (const ry of [58, 76, 92]) {
    g.box(22, ry, 30, 84, ry + 1, 31, M.brass, MAT_GOLD);
  }
  g.box(18, 37, 30, 88, 39, 36, M.oakHoney, 1);
  g.box(28, 40, 32, 34, 40, 33, M.porcelain, 1);

  // 9 flippable hanging wooden & brass grain price placards across the 3x3 commodity grid
  const cols = [31, 53, 74];
  const rows = [46, 64, 81];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const px = cols[c];
      const py = rows[r];
      const cardCol = (r + c) % 3 === 0 ? M.paperRed : (c === 1 ? M.oakHoney : M.parchment);
      g.box(px - 6, py, 31, px + 6, py + 9, 32, cardCol, 1);
      g.set(px - 4, py + 9, 31, M.brassBright, MAT_GOLD);
      g.set(px + 4, py + 9, 31, M.brassBright, MAT_GOLD);
      // Chalk numeral strokes
      g.box(px - 4, py + 3, 33, px + 3, py + 3, 33, M.porcelain, 1);
      g.box(px - 2, py + 6, 33, px + 4, py + 6, 33, M.brocadeGold, 1);
    }
  }

  // Built-in merchant sliding-bead abacus rail (算盘横档) mounted in lower frame (y=28..36)
  g.box(23, 28, 27, 83, 36, 29, M.walnut, 1);
  for (let rx = 27; rx <= 79; rx += 4) {
    g.box(rx, 29, 30, rx, 35, 30, M.bambooGold, 1);
    g.ellipsoid(rx, 31 + (rx % 3), 30, 1.4, 1.0, 1.2, M.brassBright, MAT_GOLD);
    g.ellipsoid(rx, 34, 30, 1.4, 0.9, 1.2, M.oakHoney, 1);
  }

  // Pitched dual-slope shingled rain-hood eave (遮雨小檐, y=105..121, z=13..43) + golden wheat-ear finial
  for (let dz = -15; dz <= 15; dz += 1) {
    const roofY = 118 - Math.round(Math.abs(dz) * 0.72);
    g.box(6, roofY, 28 + dz, 101, roofY + 2, 28 + dz, (Math.abs(dz) % 4 === 0) ? M.oakDark : M.camphor, 1);
  }
  g.box(6, 119, 27, 101, 121, 29, M.brass, MAT_GOLD);
  g.ellipsoid(53, 123, 28, 6.0, 2.5, 2.5, M.wheatGold, 1);

  return finalizeChronicle(id, g, ctx);
}

// 04. c8_chr_caravan_pass_casket — 行商路引匣
function buildCaravanPassCasket(id, ctx) {
  const g = grid(86, 66, 68, 0.0058);

  // 4 forged brass-and-iron corner claw feet + recessed casket base frame (y = 0..24)
  g.box(10, 3, 14, 75, 25, 55, M.camphor, 1);
  for (const fx of [8, 71]) {
    for (const fz of [12, 50]) {
      g.box(fx, 0, fz, fx + 6, 7, fz + 7, M.brass, MAT_GOLD);
    }
  }
  // Riveted wrought-iron strapping bands & twin brass combination dial hasps on front face (z=55..58)
  for (const sx of [18, 42, 66]) {
    g.box(sx - 2, 3, 13, sx + 2, 25, 56, M.wroughtIron, MAT_IRON);
  }
  for (const lx of [30, 54]) {
    g.box(lx - 4, 13, 56, lx + 4, 22, 58, M.brassBright, MAT_GOLD);
    g.ellipsoid(lx, 17, 59, 2.2, 2.2, 1.2, M.bronzeAged, MAT_GOLD);
  }
  // Side wrought-iron carrying bail handles
  for (const [hx, s] of [[9, -1], [76, 1]]) {
    sweepLimb(g, [
      [hx, 16, 26, 1.5, 1.5, 1.5],
      [hx + s * 4, 13, 34, 1.6, 1.6, 1.6],
      [hx, 16, 42, 1.5, 1.5, 1.5],
    ], M.wroughtIron, MAT_IRON);
  }

  // Velvet-lined compartmentalized interior (y = 8..24) divided into 3 bays
  g.clearBox(14, 10, 18, 71, 25, 51);
  g.box(14, 9, 18, 71, 11, 51, M.velvetCrimson, 1);
  g.box(33, 11, 18, 35, 23, 51, M.oakHoney, 1);
  g.box(52, 11, 18, 54, 23, 51, M.oakHoney, 1);

  // Left bay: fanned upright carved bamboo & boxwood border-pass tallies (通关竹木令牌)
  for (let k = 0; k < 4; k += 1) {
    const tx = 18 + k * 3.5;
    const tz = 24 + k * 5;
    for (let dy = 0; dy <= 20; dy += 1) {
      g.box(Math.round(tx), 11 + dy, Math.round(tz + dy * 0.2), Math.round(tx + 2), 11 + dy, Math.round(tz + 4 + dy * 0.2), k % 2 === 0 ? M.bambooGold : M.oakHoney, 1);
    }
    g.set(Math.round(tx + 1), 30, Math.round(tz + 6), M.waxCrimson, 1);
  }

  // Center bay: stacked parchment transit charters with hanging crimson wax customs seals
  for (let s = 0; s < 3; s += 1) {
    sculptScrollRoll(g, 37, 50, 15 + s * 5, 26 + s * 7, 3.0, M.parchment, M.brass, M.waxCrimson);
  }
  // Unfurled permit flap draping over front casket lip (z = 50..61)
  for (let dz = 0; dz <= 11; dz += 1) {
    const py = 25 - Math.round(dz * 0.7);
    g.box(37, py, 50 + dz, 49, py + 1, 50 + dz, M.parchment, 1);
  }
  fillDisc(g, 43, 18, 60, 3.0, 2.5, M.waxCrimson, 1);

  // Right bay: brass customs stamp die & wax sticks
  lathe(g, 62, 30, [[11, 4.2], [16, 2.5], [24, 3.4], [28, 4.0]], M.brassBright, MAT_GOLD);
  g.box(58, 11, 40, 68, 17, 47, M.waxCrimson, 1);

  // Half-open vaulted iron-strapped casket lid hinged along rear edge (z=14, tilting up to y=62!)
  for (let u = 0; u <= 38; u += 1) {
    const ang = 0.92; // ~53 deg open lid
    const lz = Math.round(14 + Math.cos(ang) * u);
    const ly = Math.round(25 + Math.sin(ang) * u);
    const vault = Math.round(Math.sin((u / 38) * Math.PI) * 4.5);
    for (let x = 10; x <= 75; x += 1) {
      const isStrap = Math.abs(x - 18) <= 2 || Math.abs(x - 42) <= 2 || Math.abs(x - 66) <= 2 || x <= 12 || x >= 73;
      const col = isStrap ? M.wroughtIron : M.camphor;
      const mat = isStrap ? MAT_IRON : 1;
      g.box(x, ly + vault, lz, x, ly + vault + 2, lz + 1, col, mat);
      if (!isStrap && u >= 5 && u <= 33 && x >= 15 && x <= 70) {
        g.set(x, ly + vault - 1, lz + 1, M.velvetCrimson, 1);
      }
    }
  }
  // Twin-ear wheat guild crest inlaid on underside/crown of lid + brass stay chain
  g.ellipsoid(42, 46, 28, 7.5, 3.5, 2.0, M.brassBright, MAT_GOLD);
  strand(g, [[14, 25, 42], [14, 42, 28]], M.brass, 0.8, MAT_GOLD);

  return finalizeChronicle(id, g, ctx);
}

// 05. c8_chr_workshop_assay_scale — 工坊验货秤
function buildWorkshopAssayScale(id, ctx) {
  const g = grid(94, 90, 56, 0.0056);
  const cx = 47;
  const cz = 27;

  // Veined white marble & brass-trimmed assay drawer base (y = 0..15)
  sculptPlinth(g, 12, 81, 10, 44, 4, M.oakDark, M.brass);
  g.box(14, 5, 12, 79, 15, 42, M.marbleWhite, 1);
  g.box(14, 14, 12, 79, 15, 42, M.marbleVein, 1);
  // Partially pulled-out front mahogany weight drawer (z = 42..49)
  g.box(26, 6, 41, 67, 13, 49, M.oakWarm, 1);
  g.clearBox(28, 8, 41, 65, 13, 47);
  g.box(44, 9, 49, 50, 11, 50, M.brassBright, MAT_GOLD);

  // Turned fluted central brass balance pillar (y = 15..76) + pointer fork housing (y = 74..87)
  lathe(g, cx, cz, [
    [15, 9.5],
    [19, 7.0],
    [25, 4.2],
    [48, 3.4],
    [52, 5.2],
    [56, 3.2],
    [73, 3.8],
    [76, 5.5],
  ], M.brass, MAT_GOLD);
  strand(g, [[cx - 3, 75, cz], [cx - 3, 86, cz], [cx, 88, cz], [cx + 3, 86, cz], [cx + 3, 75, cz]], M.brassBright, 1.0, MAT_GOLD);
  strand(g, [[cx, 74, cz], [cx, 85, cz]], M.silverBright, 0.7, MAT_IRON);

  // Ornate twin-arm precision balance beam slightly tilted under assay load (x = 15..79, y = 73..76)
  for (let dx = -32; dx <= 32; dx += 1) {
    const tilt = Math.round(dx * 0.06);
    const arch = Math.round((1 - Math.abs(dx) / 32) * 2.5);
    g.box(cx + dx, 73 + tilt, cz - 1, cx + dx, 74 + arch + tilt, cz + 1, M.brassBright, MAT_GOLD);
    if (Math.abs(dx) === 16 || Math.abs(dx) === 26) {
      g.ellipsoid(cx + dx, 72 + tilt, cz, 1.8, 2.2, 1.8, M.brass, MAT_GOLD);
    }
  }

  // Left & right suspended dished copper weighing pans with 3 suspension chains each!
  const pans = [
    { px: 16, beamY: 71, panY: 33, cargo: 'ingots' },
    { px: 78, beamY: 75, panY: 37, cargo: 'weights' },
  ];
  for (const p of pans) {
    // 3 fine brass suspension chains
    for (const [ox, oz] of [[-8, -5], [8, -5], [0, 9]]) {
      strand(g, [[p.px, p.beamY, cz], [p.px + ox, p.panY + 2, cz + oz]], M.brass, 0.5, MAT_GOLD);
    }
    // Dished copper pan
    latheHollow(g, {
      cx: p.px,
      cz,
      profile: [
        [p.panY, 6.5, 6.5],
        [p.panY + 3, 10.5, 10.5],
      ],
      wall: 2.2,
      floorTopY: p.panY + 1,
      outerColor: M.copper,
      innerColor: M.brassBright,
      mat: MAT_GOLD,
    });
    if (p.cargo === 'ingots') {
      // Stacked copper & gold assay ingots inside left pan
      g.box(p.px - 4, p.panY + 2, cz - 3, p.px + 3, p.panY + 5, cz + 1, M.copper, MAT_GOLD);
      g.box(p.px - 2, p.panY + 5, cz - 2, p.px + 4, p.panY + 8, cz + 3, M.brassBright, MAT_GOLD);
    } else {
      // Cylindrical bronze standard weights inside right pan
      lathe(g, p.px - 2, cz, [[p.panY + 2, 3.2], [p.panY + 8, 3.2]], M.bronzeAged, MAT_GOLD);
      lathe(g, p.px + 4, cz + 2, [[p.panY + 2, 2.2], [p.panY + 6, 2.2]], M.brassBright, MAT_GOLD);
    }
  }

  // Stepped oak standard weight block & black basalt touchstone with gold streak on marble deck
  g.box(20, 16, 17, 36, 20, 26, M.oakWarm, 1);
  for (let w = 0; w < 3; w += 1) {
    lathe(g, 23 + w * 5, 21, [[20, 2.2 - w * 0.3], [24 - w, 2.2 - w * 0.3]], M.brassBright, MAT_GOLD);
  }
  g.box(58, 16, 18, 73, 18, 28, M.slateBlack, 1);
  strand(g, [[61, 19, 21], [69, 19, 25]], M.brassBright, 0, MAT_GOLD);

  return finalizeChronicle(id, g, ctx);
}

// 06. c8_chr_solar_almanac_stele — 农时节气碑
function buildSolarAlmanacStele(id, ctx) {
  const g = grid(84, 128, 62, 0.0075);
  const cx = 42;
  const cz = 30;

  // Stepped granite base + carved lotus-petal stone pedestal (莲瓣基座, y = 0..22)
  sculptPlinth(g, 10, 73, 10, 50, 8, M.graniteDark, M.bluestone);
  lathe(g, cx, cz, [
    [8, 26],
    [13, 28],
    [17, 23],
    [21, 25],
  ], M.bluestone, 1);
  for (let k = 0; k < 16; k += 1) {
    const a = (k / 16) * Math.PI * 2;
    g.ellipsoid(
      cx + Math.cos(a) * 26.5,
      14,
      cz + Math.sin(a) * 19.5,
      3.4,
      3.8,
      2.6,
      k % 2 === 0 ? M.graniteGrey : M.verdigris,
      1
    );
  }

  // Rectangular blue-granite stele shaft (x=20..64, y=21..104, z=21..39)
  g.box(20, 21, 21, 64, 104, 39, M.bluestone, 1);
  // Fluted side pilasters & mossy base weathering
  g.box(18, 21, 23, 20, 102, 37, M.graniteDark, 1);
  g.box(64, 21, 23, 66, 102, 37, M.graniteDark, 1);
  g.box(20, 21, 38, 30, 27, 40, M.herbGreen, 1);

  // Recessed front calendar tablet engraved with 24 solar-term cells (4 cols x 6 rows, z=38..39)
  g.clearBox(25, 30, 38, 59, 94, 39);
  g.box(25, 30, 37, 59, 94, 37, M.graniteDark, 1);
  for (let r = 0; r < 6; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      const x0 = 27 + c * 8;
      const y0 = 33 + r * 10;
      const glyphCol = (r + c) % 3 === 0 ? M.verdigrisBright : (r % 2 === 0 ? M.brass : M.parchmentAged);
      g.box(x0, y0, 38, x0 + 5, y0 + 7, 38, M.bluestone, 1);
      g.box(x0 + 1, y0 + 2, 38, x0 + 4, y0 + 5, 39, glyphCol, 1);
    }
  }

  // Harvest wheat-sheaf & sun-disc arched stele crown (丰收麦穗浮雕冠, y = 104..124)
  for (let y = 104; y <= 123; y += 1) {
    const t = (y - 104) / 19;
    const hw = Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * 23);
    g.box(cx - hw, y, 22, cx + hw, y, 38, M.graniteGrey, 1);
  }
  // Relief golden wheat arcs & central bronze sundial ring on crown
  for (const s of [-1, 1]) {
    sweepLimb(g, [
      [cx + s * 5, 106, 39, 1.8, 1.8, 1.4],
      [cx + s * 15, 112, 39, 2.2, 2.2, 1.5],
      [cx + s * 9, 120, 39, 1.6, 1.6, 1.4],
    ], M.wheatGold, 1);
  }
  fillDisc(g, cx, 113, 39, 6.0, 1.5, M.brass, MAT_GOLD);

  // Projecting angled brass gnomon shadow-casting needle & graduated bronze dial arc (z = 39..53!)
  strand(g, [[cx, 99, 38], [cx, 113, 39], [cx, 108, 53]], M.brassBright, 1.2, MAT_GOLD);
  for (let a = -6; a <= 6; a += 1) {
    const th = (a / 6) * 1.1;
    g.box(
      Math.round(cx + Math.sin(th) * 11),
      Math.round(98 + (1 - Math.cos(th)) * 5),
      Math.round(40 + Math.cos(th) * 8),
      Math.round(cx + Math.sin(th) * 11) + 1,
      Math.round(99 + (1 - Math.cos(th)) * 5),
      Math.round(41 + Math.cos(th) * 8),
      M.verdigris,
      MAT_GOLD
    );
  }

  return finalizeChronicle(id, g, ctx);
}

// 07. c8_chr_tidal_fishery_chime — 渔汛报潮钟 (longest edge <= 0.70m, vs = 0.0060m)
function buildTidalFisheryChime(id, ctx) {
  const g = grid(90, 112, 52, 0.006);
  const cx = 45;
  const cz = 26;

  // Coastal bluestone pier plinth blocks + coiled mooring rope (y = 0..10)
  sculptPlinth(g, 8, 81, 10, 41, 6, M.blueBrick, M.graniteGrey);
  lathe(g, 20, 34, [[6, 5.5], [9, 4.5]], M.hempRope, 1);

  // Ship-timber arched gantry frame (船木拱形龙门立架, twin posts x=15 & x=74, y=6..98)
  for (const [px, dir] of [[15, 1], [74, -1]]) {
    g.box(px - 3, 6, 22, px + 3, 96, 30, M.shipPlank, 1);
    // Curved ship-knee timber braces at bottom & top
    sweepLimb(g, [
      [px + dir * 3, 7, 26, 2.2, 2.2, 2.2],
      [px + dir * 10, 14, 26, 1.8, 1.8, 1.8],
      [px + dir * 3, 25, 26, 1.8, 1.8, 1.8],
    ], M.oakWarm, 1);
    sweepLimb(g, [
      [px + dir * 3, 82, 26, 1.8, 1.8, 1.8],
      [px + dir * 13, 93, 26, 2.0, 2.0, 2.0],
    ], M.oakWarm, 1);
    g.box(px - 4, 48, 21, px + 4, 51, 31, M.brass, MAT_GOLD);
  }

  // Arched ship-timber double crossbeam crown (y = 94..108)
  for (let x = 7; x <= 82; x += 1) {
    const arch = Math.round((1 - Math.pow((x - cx) / 40, 2)) * 8);
    g.box(x, 94 + arch, 21, x, 98 + arch, 31, M.shipPlank, 1);
    if (x % 12 === 0) {
      g.box(x, 94 + arch, 20, x + 2, 99 + arch, 32, M.brass, MAT_GOLD);
    }
  }

  // Centerpiece suspended octagonal bronze tide bell + brass-banded spiral sea-conch horn crest!
  strand(g, [[cx, 102, cz], [cx, 84, cz]], M.wroughtIron, 1.2, MAT_IRON);
  // Spiral sea-conch horn mounted horizontally above bell yoke (y = 83..90)
  sweepLimb(g, [
    [cx - 10, 86, cz, 2.0, 2.0, 2.0],
    [cx - 3, 87, cz, 4.2, 4.2, 4.2],
    [cx + 6, 87, cz, 5.8, 5.5, 5.5],
    [cx + 11, 86, cz + 2, 4.0, 4.8, 3.8],
  ], M.conchCream, 1);
  g.ellipsoid(cx + 9, 86, cz + 3, 3.0, 3.6, 2.2, M.conchCoral, 1);
  latheHollow(g, {
    cx,
    cz,
    profile: [
      [52, 13.5, 13.5],
      [58, 11.5, 11.5],
      [72, 10.0, 10.0],
      [81, 7.0, 7.0],
    ],
    wall: 2.4,
    floorTopY: 80, // closed bell crown at top, open mouth at y=52!
    outerColor: M.verdigris,
    innerColor: M.bronzeAged,
    rimColor: M.brassBright,
    bandY: 65,
    bandColor: M.brass,
    mat: MAT_GOLD,
  });
  //Note: latheHollow floorTopY=80 makes solid body; carve hollow bell chamber y=52..76!
  for (let y = 52; y <= 76; y += 1) {
    const rIn = 8.5 - ((y - 52) / 24) * 3.5;
    for (let z = Math.floor(cz - rIn); z <= Math.ceil(cz + rIn); z += 1) {
      for (let x = Math.floor(cx - rIn); x <= Math.ceil(cx + rIn); x += 1) {
        if ((x - cx) * (x - cx) + (z - cz) * (z - cz) <= rIn * rIn) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // Central clapper cord suspending a sculpted bronze fish weather-vane pendant (鱼形风向铜坠, y = 26..36)
  strand(g, [[cx, 78, cz], [cx, 31, cz]], M.brass, 0.8, MAT_GOLD);
  g.ellipsoid(cx, 52, cz, 2.5, 2.5, 2.5, M.brassBright, MAT_GOLD);
  sweepLimb(g, [
    [cx - 9, 31, cz, 2.2, 2.4, 1.5],
    [cx, 31, cz, 4.0, 3.8, 1.8],
    [cx + 7, 31, cz, 1.8, 1.8, 1.4],
  ], M.brassBright, MAT_GOLD);
  strand(g, [[cx + 7, 31, cz], [cx + 12, 35, cz]], M.copper, 1.1, MAT_GOLD);
  strand(g, [[cx + 7, 31, cz], [cx + 12, 27, cz]], M.copper, 1.1, MAT_GOLD);

  // 4 graduated verdigris-bronze tidal chime tubes flanking the central bell
  const tubes = [
    [25, 96, 44],
    [32, 98, 38],
    [58, 98, 40],
    [65, 96, 46],
  ];
  for (const [tx, yTop, yBot] of tubes) {
    strand(g, [[tx, yTop + 2, cz], [tx, yTop - 6, cz]], M.hempRope, 0.7, 1);
    lathe(g, tx, cz, [[yBot, 2.3], [yTop - 6, 2.3]], M.verdigrisBright, MAT_GOLD);
    lathe(g, tx, cz, [[yBot, 2.6], [yBot + 2, 2.6]], M.brass, MAT_GOLD);
  }

  return finalizeChronicle(id, g, ctx);
}

// 08. c8_chr_winery_tasting_placard — 酒庄品鉴牌
function buildWineryTastingPlacard(id, ctx) {
  const g = grid(86, 120, 58, 0.0068);
  const cx = 43;
  const cz = 29;

  // Miniature iron-hooped toasted oak half-barrel pedestal base (微缩酒桶形橡木底座, y = 0..28)
  latheHollow(g, {
    cx,
    cz,
    profile: [
      [0, 20, 20],
      [8, 24, 24],
      [18, 25, 25],
      [27, 21, 21],
    ],
    wall: 3.5,
    floorTopY: 25,
    outerColor: M.oakWarm,
    innerColor: M.oakEnd,
    rimColor: M.oakDark,
    mat: 1,
  });
  for (const hy of [5, 22]) {
    lathe(g, cx, cz, [[hy, 24.5], [hy + 2, 24.5]], M.wroughtIron, MAT_IRON);
  }
  // Sample green-glass vintage wine bottle & corked carafe sitting on barrel deck (y = 26..48)
  lathe(g, cx - 11, cz + 6, [[26, 4.2], [38, 4.2], [43, 1.8], [48, 1.9]], M.bottleGreen, 1);
  g.box(cx - 12, 30, cz + 10, cx - 10, 36, cz + 10, M.parchment, 1);
  g.set(cx - 11, 49, cz + 6, M.waxCrimson, 1);

  // Twisted wrought-iron grapevine upright standard & forged scroll arms (y = 26..115)
  sweepLimb(g, [
    [cx, 25, cz - 2, 3.2, 3.2, 3.2],
    [cx + 2, 48, cz - 3, 2.6, 2.6, 2.6],
    [cx - 2, 74, cz - 3, 2.5, 2.5, 2.5],
    [cx, 108, cz - 2, 2.4, 2.4, 2.4],
  ], M.wroughtIron, MAT_IRON);
  // Horizontal iron crossbar at y = 104 with curled vine tendril finials & purple grape clusters
  sweepLimb(g, [
    [13, 104, cz - 2, 1.8, 1.8, 1.8],
    [73, 104, cz - 2, 1.8, 1.8, 1.8],
  ], M.wroughtIron, MAT_IRON);
  for (const [gx, gz] of [[21, cz + 1], [64, cz + 1], [cx + 8, 33]]) {
    for (let b = 0; b < 7; b += 1) {
      g.ellipsoid(gx + (b % 3) * 1.8 - 1.8, 99 - Math.floor(b / 3) * 2.2, gz, 1.8, 1.8, 1.8, M.wineRuby, 1);
    }
    g.ellipsoid(gx, 102, gz, 3.2, 1.2, 2.2, M.herbGreen, 1);
  }

  // Brass-framed carved oak vintage tasting placard suspended from crossbar (x=20..66, y=54..96)
  strand(g, [[28, 104, cz - 2], [28, 96, cz + 1]], M.brass, 0.9, MAT_GOLD);
  strand(g, [[58, 104, cz - 2], [58, 96, cz + 1]], M.brass, 0.9, MAT_GOLD);
  g.box(20, 54, cz, 66, 96, cz + 4, M.oakDark, 1);
  g.box(23, 57, cz + 4, 63, 93, cz + 4, M.parchment, 1);
  relief(g, 20, 54, cz + 4, 46, 42, M.brassBright);
  // Engraved wine-cup & cask vintage rows on placard
  g.ellipsoid(cx, 86, cz + 5, 5.5, 3.5, 1.2, M.wineRuby, 1);
  for (let ry = 62; ry <= 78; ry += 5) {
    g.box(27, ry, cz + 5, 48, ry + 1, cz + 5, M.walnut, 1);
    g.box(52, ry, cz + 5, 59, ry + 1, cz + 5, M.waxCrimson, 1);
  }

  // Side wrought-iron hooks hanging gleaming silver tastevin tasting saucers (试酒银味碟)
  for (const [hx, s] of [[15, -1], [71, 1]]) {
    strand(g, [[20 + (s > 0 ? 46 : 0), 74, cz + 1], [hx, 74, cz + 1], [hx, 67, cz + 1]], M.wroughtIron, 1.0, MAT_IRON);
    latheHollow(g, {
      cx: hx,
      cz: cz + 1,
      profile: [[60, 4.5, 4.5], [64, 6.5, 6.5]],
      wall: 1.8,
      floorTopY: 61,
      outerColor: M.silverBright,
      innerColor: M.wineRuby,
      mat: MAT_IRON,
    });
    strand(g, [[hx, 64, cz + 1], [hx, 67, cz + 1]], M.silverBright, 0.8, MAT_IRON);
  }

  return finalizeChronicle(id, g, ctx);
}

// 09. c8_chr_pasture_charter_post — 牧场契约桩
function buildPastureCharterPost(id, ctx) {
  const g = grid(84, 124, 58, 0.0074);
  const cx = 42;
  const cz = 29;

  // Dry-laid steppe fieldstone cairn & turf mound base (石砌矮基, y = 0..20)
  fillDisc(g, cx, 0, cz, 29, 22, M.gravelBed, 1);
  fillDisc(g, cx, 1, cz, 28, 21, M.herbGreen, 1);
  for (let layer = 0; layer < 3; layer += 1) {
    const count = 10 - layer * 2;
    const rad = 21 - layer * 3.5;
    for (let k = 0; k < count; k += 1) {
      const a = (k / count) * Math.PI * 2 + layer * 0.35;
      g.ellipsoid(
        cx + Math.cos(a) * rad,
        4 + layer * 5,
        cz + Math.sin(a) * (rad * 0.78),
        5.8,
        4.0,
        5.0,
        (k + layer) % 2 === 0 ? M.graniteGrey : M.graniteDark,
        1
      );
    }
  }

  // Stout chamfered debarked cedar square boundary post (剥皮雪松方木界桩, x=32..52, y=6..108, z=20..38)
  for (let y = 6; y <= 108; y += 1) {
    sculptPlinth(g, 32, 52, 20, 38, 0, M.cedarHeart, M.cedarHeart); // unused helper guard
    break;
  }
  for (let y = 6; y <= 108; y += 1) {
    for (let z = 20; z <= 38; z += 1) {
      for (let x = 32; x <= 52; x += 1) {
        const edge = Math.min(x - 32, 52 - x) + Math.min(z - 20, 38 - z);
        if (edge < 3) continue;
        const isBarkBand = y < 26 || (y >= 88 && y <= 92);
        g.set(x, y, z, evalColor(isBarkBand ? M.cedarBark : M.cedarHeart, x, y, z), 1);
      }
    }
  }

  // Carved twin curled bighorn ram-horn bronze & timber totem crown (盘羊角铜徽, y = 96..120!)
  g.ellipsoid(cx, 108, cz + 2, 10, 9, 9, M.cedarBark, 1);
  g.box(34, 96, 19, 50, 99, 39, M.brass, MAT_GOLD);
  for (const s of [-1, 1]) {
    const hornPts = [];
    for (let t = 0; t <= 16; t += 1) {
      const a = (t / 16) * Math.PI * 1.65;
      const r = 11 - (t / 16) * 4.5;
      const hx = cx + s * (9 + t * 1.15);
      const hy = 109 + Math.sin(a) * r;
      const hz = cz + 2 + Math.cos(a) * (r * 0.82);
      const rad = 4.6 - (t / 16) * 2.4;
      hornPts.push([hx, hy, hz, rad, rad, rad]);
    }
    sweepLimb(g, hornPts, M.bronzeAged, MAT_GOLD);
  }
  // Brass forehead medallion on totem crown
  fillDisc(g, cx, 111, 40, 4.5, 1.5, M.brassBright, MAT_GOLD);

  // Riveted brass pasture-rotation charter plaque on front shaft (y = 52..82, z = 38..40)
  g.box(34, 52, 38, 50, 82, 40, M.brass, MAT_GOLD);
  relief(g, 34, 52, 40, 16, 30, M.brassBright);
  for (let ry = 57; ry <= 76; ry += 4) {
    g.box(37, ry, 40, 47, ry + 1, 40, M.walnut, 1);
  }

  // Row of hanging stamped copper & verdigris flock ear-tags below plaque (y = 42..49)
  for (let ex = 35; ex <= 49; ex += 4) {
    g.box(ex, 43, 39, ex + 2, 49, 40, (ex % 8 === 3) ? M.verdigrisBright : M.copper, MAT_GOLD);
  }

  // Heavy forged-iron horse-tethering ring & braided hemp lead rope on right side (+X = 52..62)
  for (let a = 0; a <= 16; a += 1) {
    const th = (a / 16) * Math.PI * 2;
    g.ellipsoid(
      55 + Math.cos(th) * 4.2,
      62 + Math.sin(th) * 4.2,
      cz,
      1.4,
      1.4,
      1.4,
      M.wroughtIron,
      MAT_IRON
    );
  }
  g.box(52, 65, cz - 2, 55, 68, cz + 2, M.wroughtIron, MAT_IRON);
  sweepLimb(g, [
    [59, 59, cz, 1.6, 1.6, 1.6],
    [62, 42, cz + 3, 1.5, 1.5, 1.5],
    [60, 22, cz + 5, 1.5, 1.5, 1.5],
  ], M.hempRope, 1);

  return finalizeChronicle(id, g, ctx);
}

// 10. c8_chr_salt_road_milestone — 盐道里程石
function buildSaltRoadMilestone(id, ctx) {
  const g = grid(86, 106, 60, 0.0074);
  const cx = 43;
  const cz = 30;

  // Crushed gravel & dressed granite road-shoulder curb bed (碎石路肩座, y = 0..12)
  fillDisc(g, cx, 0, cz, 37, 25, M.gravelBed, 1);
  fillDisc(g, cx, 1, cz, 36, 24, M.graniteDark, 1);
  g.box(14, 2, 12, 72, 11, 48, M.graniteDark, 1);
  // Mossy roadside tufts & small white spilled salt-crust patch at base
  g.ellipsoid(18, 11, 43, 6.0, 2.5, 4.5, M.herbGreen, 1);
  g.ellipsoid(66, 11, 42, 5.5, 2.2, 4.0, M.saltCrystal, 1);

  // Battered trapezoidal rough-dressed grey granite milestone monolith (y = 11..102)
  for (let y = 11; y <= 102; y += 1) {
    const t = (y - 11) / 91;
    const hw = Math.round(24 - t * 6.5);
    const hd = Math.round(14 - t * 3.5);
    // Rounded arch top above y = 86
    const archTrim = y > 86 ? Math.round((1 - Math.sqrt(Math.max(0, 1 - Math.pow((y - 86) / 16, 2)))) * hw) : 0;
    const x0 = cx - hw + archTrim;
    const x1 = cx + hw - archTrim;
    if (x0 > x1) continue;
    for (let z = cz - hd; z <= cz + hd; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const ch = Math.min(x - x0, x1 - x) + Math.min(z - (cz - hd), cz + hd - z);
        if (ch < 3) continue;
        g.set(x, y, z, evalColor(M.graniteGrey, x, y, z), 1);
      }
    }
  }

  // Deeply recessed front diamond/tablet face with white salt-crystal guild emblem & league hash marks
  g.clearBox(30, 32, cz + 10, 56, 84, cz + 14);
  g.box(30, 32, cz + 9, 56, 84, cz + 9, M.graniteDark, 1);
  // Raised faceted white salt-crystal emblem (深雕盐晶徽记) at y = 64..80
  for (let dy = -8; dy <= 8; dy += 1) {
    const rw = 8 - Math.abs(dy);
    g.box(cx - rw, 72 + dy, cz + 10, cx + rw, 72 + dy, cz + 12, Math.abs(dy) <= 2 ? M.saltCrystal : M.saltShadow, 1);
  }
  // Red-ochre engraved league distance bars & directional arrow pointing +X
  for (let ly = 38; ly <= 56; ly += 5) {
    g.box(35, ly, cz + 10, 51, ly + 2, cz + 11, M.paperRed, 1);
  }
  g.box(34, 22, cz + 12, 52, 25, cz + 14, M.brass, MAT_GOLD);
  g.box(50, 20, cz + 12, 55, 27, cz + 14, M.brassBright, MAT_GOLD);

  // Twin heavy bronze mooring/tether ear-rings mounted in stone lugs on -X and +X flanks!
  for (const s of [-1, 1]) {
    g.box(cx + s * 21, 50, cz - 4, cx + s * 25, 58, cz + 4, M.graniteDark, 1);
    for (let a = 0; a <= 16; a += 1) {
      const th = (a / 16) * Math.PI * 2;
      g.ellipsoid(
        cx + s * 27 + s * Math.cos(th) * 2.5,
        51 + Math.sin(th) * 4.8,
        cz + Math.cos(th) * 3.8,
        1.5,
        1.5,
        1.5,
        M.verdigris,
        MAT_GOLD
      );
    }
  }

  return finalizeChronicle(id, g, ctx);
}

// 11. c8_chr_harbor_customs_counter — 海港报关台
function buildHarborCustomsCounter(id, ctx) {
  const g = grid(122, 92, 74, 0.0074);

  // Coastal blue-brick quay plinth + mooring bollard extension on +X right side (y = 0..6)
  sculptPlinth(g, 5, 116, 8, 65, 5, M.blueBrick, M.graniteDark);

  // Lower blue-brick masonry counter body + tarred ship-plank upper apron (x=8..94, y=6..52)
  g.box(8, 6, 12, 94, 30, 58, M.blueBrick, 1);
  g.box(8, 31, 12, 94, 51, 58, M.shipPlank, 1);
  // Riveted brass corner armor plates & anchor guild crest on counter front (z=58..59)
  for (const cx of [8, 90]) {
    g.box(cx, 6, 56, cx + 4, 51, 59, M.brass, MAT_GOLD);
  }
  // Relief brass anchor medallion on front masonry/plank join
  g.box(49, 20, 59, 51, 42, 60, M.brassBright, MAT_GOLD);
  g.box(43, 36, 59, 57, 38, 60, M.brassBright, MAT_GOLD);
  sweepLimb(g, [
    [40, 26, 59.5, 1.5, 1.5, 1.2],
    [50, 20, 59.5, 1.8, 1.8, 1.2],
    [60, 26, 59.5, 1.5, 1.5, 1.2],
  ], M.brassBright, MAT_GOLD);

  // Quay cast-iron mooring bollard & coiled hawser rope on right pier step (x=96..113)
  lathe(g, 105, 36, [
    [6, 8.5],
    [10, 6.0],
    [24, 5.5],
    [29, 8.0],
    [32, 6.5],
  ], M.castIron, MAT_IRON);
  g.box(98, 22, 34, 112, 25, 38, M.castIron, MAT_IRON);
  latheHollow(g, {
    cx: 105,
    cz: 36,
    profile: [[6, 10.5, 10.5], [14, 9.8, 9.8]],
    wall: 3.0,
    floorTopY: 6,
    outerColor: M.hempRope,
    mat: 1,
  });

  // Heavy copper-edged ship-timber inspection countertop (y = 52..56) + raised manifest pigeonhole desk back
  g.box(6, 52, 10, 96, 56, 61, M.oakWarm, 1);
  g.box(6, 53, 60, 96, 55, 62, M.copper, MAT_GOLD);

  // Inlaid graduated brass ell-measure bar along front counter edge (台面黄铜度量尺)
  g.box(14, 57, 55, 76, 57, 58, M.brassBright, MAT_GOLD);
  for (let mx = 16; mx <= 74; mx += 4) {
    g.set(mx, 58, 56, M.walnut, 1);
  }

  // Sea-blue compartmentalized tariff ledger box & upright manifest clipboards (x=12..40, y=57..86)
  g.box(12, 57, 14, 42, 75, 30, M.velvetIndigo, 1);
  g.clearBox(15, 60, 17, 26, 75, 30);
  g.clearBox(28, 60, 17, 39, 75, 30);
  g.box(16, 60, 18, 24, 84, 27, M.parchment, 1);
  g.box(29, 60, 19, 37, 81, 28, M.parchmentAged, 1);
  // Slanted sea-blue manifest clipboard on counter center
  g.box(46, 57, 26, 66, 58, 48, M.velvetIndigo, 1);
  g.box(48, 59, 29, 64, 59, 46, M.parchment, 1);
  g.box(53, 60, 27, 59, 61, 30, M.brass, MAT_GOLD);

  // Forged-iron curved cargo bale inspection hook (验货铁钩) + vermilion customs seal pad & brass chop
  g.box(71, 57, 20, 75, 60, 30, M.oakHoney, 1);
  sweepLimb(g, [
    [73, 58, 30, 1.3, 1.3, 1.3],
    [73, 58, 41, 1.2, 1.2, 1.2],
    [79, 59, 45, 1.1, 1.1, 1.1],
    [82, 62, 41, 0.9, 0.9, 0.9],
  ], M.wroughtIron, MAT_IRON);

  // Vermilion cinnabar ink pad box & tall brass harbor customs seal (reaching y = 89)
  latheHollow(g, {
    cx: 84,
    cz: 26,
    profile: [[57, 6.5, 6.5], [62, 7.0, 7.0]],
    wall: 1.8,
    floorTopY: 59,
    outerColor: M.porcelain,
    innerColor: M.waxCrimson,
    mat: 1,
  });
  fillDisc(g, 84, 61, 26, 5.0, 5.0, M.waxCrimson, 1);
  lathe(g, 85, 48, [[57, 4.5], [63, 4.5], [67, 2.2], [79, 2.8], [86, 4.2], [89, 2.0]], M.brassBright, MAT_GOLD);

  return finalizeChronicle(id, g, ctx);
}

// 12. c8_chr_hundred_crafts_stele — 百工名录碑
function buildHundredCraftsStele(id, ctx) {
  const g = grid(90, 128, 58, 0.0075);
  const cx = 45;
  const cz = 29;

  // Riveted wrought-iron & stepped anvil-stone pedestal base (锻铁稳固底座, y = 0..22)
  sculptPlinth(g, 10, 79, 10, 48, 8, M.castIron, M.graniteDark);
  g.box(15, 9, 14, 74, 20, 44, M.diabaseDeep, 1);
  // Heavy wrought-iron side clamping brackets gripping the stele foot
  for (const sx of [16, 68]) {
    g.box(sx, 9, 13, sx + 5, 32, 45, M.wroughtIron, MAT_IRON);
    g.set(sx + 2, 26, 46, M.brassBright, MAT_GOLD);
    g.set(sx + 2, 16, 46, M.brassBright, MAT_GOLD);
  }

  // Pointed `gui`-headed dark jade-green diabase honor stele (墨绿辉绿岩圭首石碑, y = 20..126)
  g.box(21, 20, 20, 69, 104, 38, M.diabaseJade, 1);
  for (let y = 105; y <= 126; y += 1) {
    const trim = Math.round(((y - 104) / 22) * 24);
    if (21 + trim <= 69 - trim) {
      g.box(21 + trim, y, 20, 69 - trim, y, 38, M.diabaseJade, 1);
    }
  }
  // Gilt-bronze edge moulding framing the pointed `gui` crown
  strand(g, [[21, 104, 39], [cx, 126, 39], [69, 104, 39]], M.brassBright, 1.2, MAT_GOLD);

  // High-relief guild crest in upper pediment (y = 84..114): blacksmith hammer + weaver shuttle + carpenter square
  // Carpenter L-square
  g.box(33, 88, 39, 55, 90, 40, M.brass, MAT_GOLD);
  g.box(33, 88, 39, 35, 108, 40, M.brass, MAT_GOLD);
  // Blacksmith hammer diagonal
  strand(g, [[37, 87, 40], [51, 105, 40]], M.oakHoney, 1.2, 1);
  g.box(47, 103, 40, 56, 108, 42, M.steelBlade, MAT_IRON);
  // Weaver boat shuttle crossing opposite diagonal
  sweepLimb(g, [
    [54, 88, 41, 1.0, 1.0, 1.0],
    [45, 97, 41, 2.4, 2.0, 1.5],
    [36, 106, 41, 1.0, 1.0, 1.0],
  ], M.brocadeGold, 1);

  // Recessed gilt-lacquered master honor-roll inscription grid (鎏金行规铭文格, y = 28..80)
  g.clearBox(26, 28, 37, 64, 80, 38);
  g.box(26, 28, 36, 64, 80, 36, M.diabaseDeep, 1);
  relief(g, 25, 27, 38, 40, 54, M.brass);
  for (let col = 0; col < 5; col += 1) {
    const gx = 29 + col * 7;
    for (let row = 0; row < 8; row += 1) {
      const gy = 31 + row * 6;
      const isGoldMaster = (col + row) % 3 !== 0;
      g.box(gx, gy, 37, gx + 4, gy + 3, 38, isGoldMaster ? M.brassBright : M.brocadeGold, isGoldMaster ? MAT_GOLD : 1);
    }
  }

  return finalizeChronicle(id, g, ctx);
}

/* ============================================================================
 * Group B: 12 Seasonal Livelihood & Guild Charter Physical Display Sets
 * ========================================================================== */

// 13. c8_chr_winter_grain_reserve — 冬粮储备约 (冬储救荒麦粮封仓筹备组)
function buildWinterGrainReserve(id, ctx) {
  const g = grid(96, 76, 76, 0.0066);

  // Slatted heavy oak granary pallet base (托盘木底座, y = 0..7)
  for (const sz of [10, 36, 62]) {
    g.box(8, 0, sz, 87, 4, sz + 5, M.oakDark, 1);
  }
  for (let px = 8; px <= 84; px += 8) {
    g.box(px, 5, 8, px + 6, 7, 67, M.oakWarm, 1);
  }

  // 3 plump tied-neck burlap winter-wheat sacks stacked at left-rear (扎口麻布饱满麦袋堆)
  const sacks = [
    { cx: 30, cy: 19, cz: 28, rx: 17, ry: 12, rz: 14, open: false },
    { cx: 56, cy: 18, cz: 25, rx: 15, ry: 11, rz: 13, open: false },
    { cx: 40, cy: 38, cz: 28, rx: 15, ry: 12, rz: 13, open: true },
  ];
  for (const s of sacks) {
    g.ellipsoid(s.cx, s.cy, s.cz, s.rx, s.ry, s.rz, M.burlap, 1);
    // Seam stitching & rope neck tie
    strand(g, [[s.cx - s.rx + 2, s.cy, s.cz + s.rz - 2], [s.cx + s.rx - 2, s.cy, s.cz + s.rz - 2]], M.burlapDark, 0.8, 1);
    lathe(g, s.cx, s.cz, [[s.cy + s.ry - 2, 5.5], [s.cy + s.ry + 1, 4.2]], M.waxCrimson, 1);
    if (s.open) {
      // Rolled burlap collar brimming with golden winter-wheat grain mound (reaching y = 57)
      latheHollow(g, {
        cx: s.cx,
        cz: s.cz,
        profile: [[s.cy + s.ry, 5.5, 5.5], [s.cy + s.ry + 6, 9.5, 9.5]],
        wall: 2.2,
        floorTopY: s.cy + s.ry + 1,
        outerColor: M.burlapDark,
        innerColor: M.wheatGold,
        mat: 1,
      });
      g.ellipsoid(s.cx, s.cy + s.ry + 6, s.cz, 7.8, 4.2, 7.8, M.wheatGold, 1);
    } else {
      g.ellipsoid(s.cx, s.cy + s.ry + 4, s.cz, 6.5, 3.5, 5.5, M.burlap, 1);
    }
  }

  // Trapezoidal iron-banded wooden grain peck measure (木制量斗, front-right x=52..78, z=42..62, y=8..28)
  for (let y = 8; y <= 27; y += 1) {
    const exp = Math.round(((y - 8) / 19) * 4);
    const x0 = 56 - exp;
    const x1 = 74 + exp;
    const z0 = 44 - exp;
    const z1 = 60 + exp;
    const isBand = y === 10 || y === 26;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const inside = y > 11 && x >= x0 + 2 && x <= x1 - 2 && z >= z0 + 2 && z <= z1 - 2;
        if (inside) {
          if (y <= 26) g.set(x, y, z, evalColor(M.wheatGold, x, y, z), 1);
        } else {
          g.set(x, y, z, evalColor(isBand ? M.wroughtIron : M.oakHoney, x, y, z), isBand ? MAT_IRON : 1);
        }
      }
    }
  }
  g.ellipsoid(65, 28, 52, 9.5, 3.5, 8.0, M.wheatGold, 1);
  // Cylindrical wooden grain-leveling strike rod resting across top of peck measure
  sweepLimb(g, [[50, 30, 45, 1.5, 1.5, 1.5], [81, 30, 59, 1.5, 1.5, 1.5]], M.oakDark, 1);

  // Whitewashed terracotta quicklime moisture-proof jar (防潮石灰小罐, front-left)
  latheHollow(g, {
    cx: 22,
    cz: 52,
    profile: [[8, 7.5, 7.5], [16, 10.5, 10.5], [24, 7.5, 7.5], [27, 8.5, 8.5]],
    wall: 2.2,
    floorTopY: 11,
    outerColor: M.terracotta,
    innerColor: M.quicklime,
    rimColor: M.terracotta,
    mat: 1,
  });
  for (let y = 12; y <= 26; y += 1) {
    fillDisc(g, 22, y, 52, 5.8, 5.8, M.quicklime, 1);
  }
  g.box(17, 15, 61, 27, 21, 62, M.paperRed, 1);

  // Upright wax-sealed granary tally paddle stuck into wheat sack stack (reaching y = 71!)
  g.box(46, 44, 34, 49, 71, 36, M.bambooGold, 1);
  g.box(43, 58, 35, 52, 70, 37, M.oakHoney, 1);
  fillDisc(g, 47, 65, 38, 2.5, 1.2, M.waxCrimson, 1);

  return finalizeChronicle(id, g, ctx);
}

// 14. c8_chr_spring_tea_first_pluck — 春茶头采单 (春茶头采明前嫩芽竹篓组)
function buildSpringTeaFirstPluck(id, ctx) {
  const g = grid(92, 82, 72, 0.006);

  // Woven split-bamboo mat platform (y = 0..4)
  sculptPlinth(g, 6, 85, 8, 63, 4, M.bambooGold, M.bambooPale);

  // Double-tier fine-woven green-bamboo tea-picking back basket (双层细编青竹采茶背篓, cx=31, cz=32, y=5..68)
  latheHollow(g, {
    cx: 31,
    cz: 32,
    profile: [
      [5, 13, 13],
      [18, 16, 16],
      [34, 14.5, 14.5], // waist constriction
      [52, 18.5, 18.5],
      [62, 20.0, 20.0],
    ],
    wall: 2.6,
    floorTopY: 9,
    outerColor: M.bambooGreen,
    innerColor: M.bambooGold,
    rimColor: M.bambooGold,
    bandY: 34,
    bandColor: M.bambooGold,
    mat: 1,
  });
  // Woven bamboo shoulder straps on -Z back of basket
  for (const sx of [23, 39]) {
    sweepLimb(g, [
      [sx, 56, 15, 1.5, 1.5, 1.5],
      [sx, 38, 9, 1.6, 1.6, 1.6],
      [sx, 16, 16, 1.5, 1.5, 1.5],
    ], M.hempRope, 1);
  }
  // Heap of fresh tender emerald-green spring tea buds overflowing basket crown (y = 46..74)
  for (let y = 10; y <= 61; y += 1) {
    fillDisc(g, 31, y, 32, 13.5, 13.5, M.teaLeafDeep, 1);
  }
  g.ellipsoid(31, 63, 32, 17.5, 6.5, 17.5, M.teaBudGreen, 1);
  for (let b = 0; b < 26; b += 1) {
    const a = b * 2.399;
    const r = Math.sqrt(b) * 3.1;
    const bx = 31 + Math.cos(a) * r;
    const bz = 32 + Math.sin(a) * r;
    strand(g, [[bx, 66, bz], [bx + Math.cos(a) * 2, 72 - (b % 4), bz + Math.sin(a) * 2]], b % 2 === 0 ? M.teaBudGreen : M.bambooGreen, 1.1, 1);
  }

  // Tilted round bamboo withering sieve tray (摊青竹匾) leaning at right-rear (cx=64, cz=26)
  for (let u = -16; u <= 16; u += 1) {
    for (let v = -16; v <= 16; v += 1) {
      const r2 = (u * u + v * v) / 256;
      if (r2 > 1.0) continue;
      const tx = Math.round(64 + u);
      const ty = Math.round(16 - v * 0.62);
      const tz = Math.round(28 + v * 0.78);
      if (ty >= 5) {
        const isRim = r2 >= 0.84;
        const isTea = !isRim && r2 <= 0.68 && ((u + v) % 2 === 0);
        g.box(tx, ty, tz, tx, ty + (isRim ? 2 : 1), tz, isRim ? M.bambooGold : isTea ? M.teaBudGreen : M.bambooPale, 1);
      }
    }
  }

  // Zisha tasting teapot & white porcelain tasting cup at front-right (z = 48..57)
  latheHollow(g, {
    cx: 58,
    cz: 50,
    profile: [[5, 6.5, 6.5], [11, 9.5, 9.5], [17, 7.0, 7.0]],
    wall: 2.2,
    floorTopY: 16,
    outerColor: M.zishaClay,
    rimColor: M.brass,
    mat: 1,
  });
  g.ellipsoid(58, 19, 50, 2.2, 2.0, 2.2, M.zishaClay, 1);
  sweepLimb(g, [[66, 12, 50, 1.8, 1.8, 1.8], [71, 17, 50, 1.3, 1.3, 1.3]], M.zishaClay, 1);
  sweepLimb(g, [[50, 15, 50, 1.4, 1.4, 1.4], [46, 12, 50, 1.4, 1.4, 1.4], [50, 8, 50, 1.4, 1.4, 1.4]], M.zishaClay, 1);

  latheHollow(g, {
    cx: 74,
    cz: 53,
    profile: [[5, 4.0, 4.0], [11, 5.8, 5.8]],
    wall: 1.6,
    floorTopY: 7,
    outerColor: M.porcelain,
    innerColor: M.teaBudGreen,
    mat: 1,
  });

  // Bundle of red-corded bamboo tea-purchase tally slips at front-left (茶行收购竹筹)
  for (let k = 0; k < 5; k += 1) {
    g.box(14 + k * 3, 5, 52, 16 + k * 3, 7, 61, M.bambooGold, 1);
    g.set(15 + k * 3, 8, 56, M.paperRed, 1);
  }

  return finalizeChronicle(id, g, ctx);
}

// 15. c8_chr_oak_wine_cask_charter — 橡木酒桶约 (陈酿橡木酒桶箍制订单组)
function buildOakWineCaskCharter(id, ctx) {
  const g = grid(98, 78, 72, 0.0066);

  // Heavy cooperage timber skid base & notched saddle chocks (木托架, y = 0..18)
  sculptPlinth(g, 6, 91, 8, 63, 5, M.oakDark, M.oakWarm);
  for (const sx of [24, 66]) {
    for (let z = 14; z <= 52; z += 1) {
      const saddleY = Math.round(25 - Math.sqrt(Math.max(0, 361 - (z - 33) * (z - 33))) * 0.36);
      g.box(sx - 3, 6, z, sx + 3, Math.max(8, saddleY), z, M.walnut, 1);
    }
  }

  // Horizontal toasted white-oak wine cask along X axis (x = 15..75, center y = 37, z = 33, max R = 23)
  for (let x = 15; x <= 75; x += 1) {
    const u = (x - 45) / 30;
    const rad = 23 - u * u * 4.5;
    const isHoop = Math.abs(x - 19) <= 1 || Math.abs(x - 32) <= 1 || Math.abs(x - 58) <= 1 || Math.abs(x - 71) <= 1;
    const isHead = x <= 17 || x >= 73;
    for (let z = Math.floor(33 - rad - 1); z <= Math.ceil(33 + rad + 1); z += 1) {
      for (let y = Math.floor(37 - rad - 1); y <= Math.ceil(37 + rad + 1); y += 1) {
        const d = Math.hypot(y - 37, z - 33);
        if (d > rad + (isHoop ? 0.8 : 0)) continue;
        if (!isHead && d < rad - 2.8) continue;
        let col = M.oakHoney;
        let mat = 1;
        if (isHoop && d >= rad - 0.8) {
          col = M.wroughtIron;
          mat = MAT_IRON;
        } else if (isHead && d < rad - 2.5) {
          col = (Math.hypot(y - 37, z - 33) < 6.5) ? M.paperRed : M.oakEnd; // vintage brand stamp
        } else if (Math.round(Math.atan2(z - 33, y - 37) * 10) % 3 === 0) {
          col = M.oakWarm;
        }
        g.set(x, y, z, evalColor(col, x, y, z), mat);
      }
    }
  }
  // Top bung stopper & front brass spigot tap (黄铜龙头塞, x = 75..85)
  lathe(g, 45, 33, [[59, 3.2], [63, 2.6]], M.oakDark, 1);
  sweepLimb(g, [
    [74, 31, 33, 2.2, 2.2, 2.2],
    [83, 31, 33, 1.8, 1.8, 1.8],
    [84, 26, 33, 1.5, 1.5, 1.5],
  ], M.brassBright, MAT_GOLD);
  g.box(79, 33, 32, 81, 38, 34, M.brass, MAT_GOLD);

  // Cooper's wooden hoop-driving mallet & curved steel drawknife resting at front-right (y = 6..28)
  strand(g, [[66, 7, 56], [82, 22, 54]], M.oakHoney, 1.4, 1);
  sweepLimb(g, [[79, 20, 49, 3.4, 3.4, 3.4], [84, 24, 59, 3.4, 3.4, 3.4]], M.walnut, 1);
  // Curved cooper drawknife with twin wooden handles
  sweepLimb(g, [
    [22, 8, 56, 1.2, 1.0, 1.2],
    [34, 9, 59, 1.2, 0.9, 1.8],
    [46, 8, 56, 1.2, 1.0, 1.2],
  ], M.steelBlade, MAT_IRON);
  g.box(18, 7, 54, 22, 10, 57, M.oakDark, 1);
  g.box(46, 7, 54, 50, 10, 57, M.oakDark, 1);

  // Wax-sealed cooperage charter scroll perched atop cask shoulder & front deck
  sculptScrollRoll(g, 33, 55, 60, 36, 2.8, M.parchment, M.brass, M.waxCrimson);

  return finalizeChronicle(id, g, ctx);
}

// 16. c8_chr_wool_brocade_order — 羊毛织锦单 (云锦羊毛织造花本定单组)
function buildWoolBrocadeOrder(id, ctx) {
  const g = grid(94, 84, 68, 0.0062);

  // Mortised timber display platform & upright loom-beam display rack (织机木展架, y = 0..76)
  sculptPlinth(g, 6, 87, 8, 59, 5, M.oakDark, M.oakHoney);
  for (const ux of [12, 66]) {
    g.box(ux, 6, 16, ux + 4, 74, 21, M.walnut, 1);
    g.box(ux - 1, 6, 12, ux + 5, 10, 26, M.oakWarm, 1);
  }
  // Upper roller beam with turned wooden ratchet gear wheel on left
  sweepLimb(g, [[8, 69, 18.5, 2.6, 2.6, 2.6], [73, 69, 18.5, 2.6, 2.6, 2.6]], M.oakWarm, 1);
  fillDisc(g, 9, 69, 18.5, 1.5, 6.5, M.brass, MAT_GOLD);

  // Thick rolled madder-crimson & gold geometric wool brocade bolt on upper beam + cascading S-fold drape!
  for (let x = 18; x <= 63; x += 1) {
    g.ellipsoid(x, 69, 19, 1.2, 6.8, 6.8, (x % 6 === 0) ? M.brocadeGold : M.brocadeMadder, 1);
  }
  for (let step = 0; step <= 62; step += 1) {
    const t = step / 62;
    const py = Math.round(68 - t * 60);
    const pz = Math.round(24 + t * 26 + Math.sin(t * Math.PI * 2.2) * 3.8);
    for (let x = 19; x <= 62; x += 1) {
      const border = x <= 22 || x >= 59;
      const diamond = ((Math.abs(x - 40) + Math.abs(step - 31)) % 8 <= 1);
      const col = (border || diamond) ? M.brocadeGold : M.brocadeMadder;
      g.box(x, py, pz, x, py + 1, pz + 2, col, 1);
    }
  }

  // Polished pearwood weaver's boat shuttle resting across draped brocade fold (梨木梭子)
  sweepLimb(g, [
    [25, 12, 48, 1.2, 1.2, 1.2],
    [38, 13, 50, 3.0, 2.2, 2.8],
    [51, 12, 52, 1.2, 1.2, 1.2],
  ], M.oakHoney, 1);
  g.box(34, 14, 49, 42, 15, 51, M.brocadeGold, 1);

  // Right foreground: skeins/balls of madder-red, indigo-blue & natural fleece wool yarn
  g.ellipsoid(75, 12, 42, 6.5, 6.0, 6.5, M.velvetIndigo, 1);
  g.ellipsoid(77, 11, 29, 6.0, 5.5, 6.0, M.brocadeMadder, 1);
  g.ellipsoid(76, 20, 35, 5.5, 5.0, 5.5, M.parchment, 1);
  strand(g, [[71, 20, 35], [81, 21, 36]], M.brassBright, 0.8, MAT_GOLD);

  // Accordion-folded brocade pattern draft book at front-right (花本图册)
  for (let p = 0; p < 4; p += 1) {
    const px = 58 + p * 5;
    strand(g, [[px, 6, 48], [px + 2, 11, 52], [px + 5, 6, 56]], p % 2 === 0 ? M.parchment : M.parchmentAged, 1.1, 1);
  }

  return finalizeChronicle(id, g, ctx);
}

// 17. c8_chr_sea_salt_inland_haul — 海盐内运约 (海盐内陆骡帮槽运契约组)
function buildSeaSaltInlandHaul(id, ctx) {
  const g = grid(92, 78, 70, 0.0064);

  // Raised moisture-proof cedar skid platform on 3 elevated cross-sleepers (防潮杉木底座, y = 0..8)
  for (const sx of [12, 45, 78]) {
    g.box(sx - 3, 0, 10, sx + 3, 4, 59, M.cedarBark, 1);
  }
  g.box(8, 5, 10, 84, 8, 59, M.cedarHeart, 1);

  // Left main woven-bamboo salt pannier overflowing with a tall snow-white coarse sea-salt cone (y = 9..64!)
  latheHollow(g, {
    cx: 32,
    cz: 33,
    profile: [
      [9, 15, 15],
      [22, 18.5, 18.5],
      [38, 20.5, 20.5],
    ],
    wall: 2.6,
    floorTopY: 13,
    outerColor: M.bambooGold,
    innerColor: M.bambooPale,
    rimColor: M.cedarBark,
    bandY: 25,
    bandColor: M.hempRope,
    mat: 1,
  });
  // Glistening snow-white coarse sea-salt crystal cone rising to y = 58
  lathe(g, 32, 33, [
    [14, 17.5],
    [38, 18.0],
    [47, 13.0],
    [54, 7.0],
    [58, 2.5],
  ], M.saltCrystal, 1);
  for (let c = 0; c < 20; c += 1) {
    const a = c * 2.399;
    const r = 4 + (c % 5) * 2.8;
    const sy = 40 + (18 - r) * 0.85;
    g.box(
      Math.round(32 + Math.cos(a) * r),
      Math.round(sy),
      Math.round(33 + Math.sin(a) * r),
      Math.round(33 + Math.cos(a) * r),
      Math.round(sy + 2),
      Math.round(34 + Math.sin(a) * r),
      c % 2 === 0 ? M.saltShadow : M.saltCrystal,
      1
    );
  }

  // Carved wooden salt scoop shovel stuck diagonally into top of white salt cone (reaching y = 73!)
  g.box(34, 46, 33, 41, 55, 39, M.oakWarm, 1);
  strand(g, [[38, 54, 36], [48, 72, 44]], M.oakHoney, 1.4, 1);
  g.box(46, 71, 43, 51, 73, 46, M.oakDark, 1);

  // Right secondary bamboo salt pannier sealed with waxed olive tarpaulin & rope lashing (油布封盖绳结)
  latheHollow(g, {
    cx: 66,
    cz: 31,
    profile: [
      [9, 12, 12],
      [22, 14.5, 14.5],
      [32, 15.5, 15.5],
    ],
    wall: 2.5,
    floorTopY: 29,
    outerColor: M.bambooGold,
    mat: 1,
  });
  // Domed waxed tarpaulin hood draping down to y = 24 + cross rope lashing
  for (let y = 24; y <= 38; y += 1) {
    const r = y <= 32 ? 16.5 : 16.5 - (y - 32) * 2.1;
    if (r > 1) fillDisc(g, 66, y, 31, r, r, M.tarpaulinOlive, 1);
  }
  lathe(g, 66, 31, [[26, 17.0], [28, 17.0]], M.hempRope, 1);
  strand(g, [[51, 27, 31], [66, 39, 31], [81, 27, 31]], M.hempRope, 1.0, 1);

  // Embossed bronze salt-monopoly transit license plaque & lead seal leaning at front (盐引通关铜牌)
  g.box(47, 9, 48, 67, 23, 51, M.brass, MAT_GOLD);
  relief(g, 47, 9, 51, 20, 14, M.brassBright);
  fillDisc(g, 57, 16, 52, 3.2, 1.2, M.waxCrimson, 1);

  return finalizeChronicle(id, g, ctx);
}

// 18. c8_chr_annual_herb_retainer — 草药包年单 (药师行会常年草药供奉匣)
function buildAnnualHerbRetainer(id, ctx) {
  const g = grid(94, 84, 64, 0.006);

  // Carved camphor-wood apothecary counter base (y = 0..5)
  sculptPlinth(g, 6, 87, 8, 56, 5, M.oakDark, M.camphor);

  // Multi-drawer camphor-wood `baizi` apothecary herb chest at rear-left (x=10..56, y=6..66, z=12..34)
  g.box(10, 6, 12, 56, 66, 34, M.camphor, 1);
  g.box(8, 65, 10, 58, 68, 36, M.walnut, 1);
  // 3x3 grid of herb drawers with red paper labels & brass ring pulls
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const dx0 = 13 + col * 14;
      const dy0 = 10 + row * 18;
      const pulled = (row === 1 && col === 2);
      const zFront = pulled ? 42 : 35;
      g.box(dx0, dy0, 32, dx0 + 11, dy0 + 14, zFront, M.oakWarm, 1);
      if (pulled) {
        g.box(dx0 + 1, dy0 + 3, 34, dx0 + 10, dy0 + 12, zFront - 1, M.herbRoot, 1);
      }
      g.box(dx0 + 3, dy0 + 9, zFront, dx0 + 8, dy0 + 12, zFront + 1, M.parchment, 1);
      g.box(dx0 + 4, dy0 + 5, zFront, dx0 + 7, dy0 + 6, zFront + 1, M.brassBright, MAT_GOLD);
    }
  }

  // Twine-bound sun-dried medicinal herb bundles (licorice, angelica & mugwort) atop chest (reaching y = 80!)
  const bundles = [
    { x: 20, z: 22, col: M.herbGreen, tilt: 4 },
    { x: 34, z: 23, col: M.herbRoot, tilt: -3 },
    { x: 47, z: 22, col: M.teaLeafDeep, tilt: 3 },
  ];
  for (const b of bundles) {
    sweepLimb(g, [
      [b.x - b.tilt, 69, b.z + 5, 3.8, 3.2, 3.8],
      [b.x, 73, b.z, 2.8, 2.8, 2.8],
      [b.x + b.tilt, 79, b.z - 5, 4.2, 3.5, 4.2],
    ], b.col, 1);
    g.box(b.x - 3, 71, b.z - 2, b.x + 3, 75, b.z + 2, M.paperRed, 1);
  }

  // Patinated bronze apothecary mortar & angled pestle at right (捣药青铜乳钵杵, cx=71, cz=26)
  latheHollow(g, {
    cx: 71,
    cz: 26,
    profile: [
      [6, 8.5, 8.5],
      [11, 7.5, 7.5],
      [22, 11.5, 11.5],
      [27, 13.0, 13.0],
    ],
    wall: 2.6,
    floorTopY: 11,
    outerColor: M.bronzeAged,
    innerColor: M.herbGreen,
    rimColor: M.brass,
    bandY: 19,
    bandColor: M.verdigris,
    mat: MAT_GOLD,
  });
  for (let y = 12; y <= 18; y += 1) {
    fillDisc(g, 71, y, 26, 7.5, 7.5, M.herbGreen, 1);
  }
  sweepLimb(g, [
    [70, 16, 26, 2.6, 2.6, 2.6],
    [79, 36, 31, 2.0, 2.0, 2.0],
    [82, 41, 33, 2.8, 2.8, 2.8],
  ], M.brassBright, MAT_GOLD);

  // Open accordion-folded illustrated herbal compendium at front-right (草药图谱折页, z = 40..53)
  g.box(50, 6, 42, 82, 8, 53, M.parchment, 1);
  g.box(65, 8, 42, 66, 9, 53, M.walnut, 1);
  strand(g, [[55, 9, 50], [58, 9, 45], [61, 9, 47]], M.herbGreen, 0, 1);
  strand(g, [[71, 9, 50], [75, 9, 45]], M.waxCrimson, 0, 1);

  return finalizeChronicle(id, g, ctx);
}

// 19. c8_chr_iron_farm_tool_charter — 新铁农具约 (春耕熟铁农具批量锻造组)
function buildIronFarmToolCharter(id, ctx) {
  const g = grid(98, 86, 68, 0.0066);

  // Heavy foundry timber display deck & tool-leaning trestle rail (工坊木架台, y = 0..56)
  sculptPlinth(g, 6, 91, 8, 59, 6, M.oakDark, M.oakWarm);
  for (const px of [14, 82]) {
    g.box(px, 7, 16, px + 4, 56, 21, M.walnut, 1);
    strand(g, [[px + 2, 7, 29], [px + 2, 34, 19]], M.oakWarm, 1.5, 1);
  }
  g.box(12, 52, 16, 86, 55, 21, M.oakWarm, 1);

  // 1. Freshly forged dark-iron & bright-steel curved moldboard plowshare centerpiece (乌钢犁铧, x=22..56)
  // Curved oak plow beam + iron coulter + broad winged steel-edged share
  sweepLimb(g, [
    [20, 14, 44, 2.4, 2.4, 2.4],
    [36, 24, 34, 2.8, 2.8, 2.8],
    [52, 42, 22, 2.4, 2.4, 2.4],
  ], M.oakHoney, 1);
  // Triangular dished forged plowshare & moldboard wing resting at y = 7..25
  for (let u = 0; u <= 22; u += 1) {
    const hw = Math.round(2 + u * 0.52);
    const px = 20 + u;
    const pz = 46 - Math.round(u * 0.45);
    const wingH = Math.round(3 + u * 0.65);
    for (let w = -hw; w <= hw; w += 1) {
      const isSteelEdge = u <= 4 || w === -hw || w === hw;
      g.box(px, 7, pz + w, px + 1, 7 + (w > 0 ? wingH : 3), pz + w, isSteelEdge ? M.steelBlade : M.wroughtIron, MAT_IRON);
    }
  }

  // 2. Long ash-hafted wide-blade forged draw-hoe leaning against trestle bar (宽刃锄头, reaching y = 82!)
  strand(g, [[63, 12, 43], [67, 55, 21], [70, 81, 10]], M.oakHoney, 1.7, 1);
  // Wide iron hoe blade & socket collar at bottom-front (x=57..69, y=7..18, z=43..51)
  g.box(57, 7, 45, 69, 15, 47, M.wroughtIron, MAT_IRON);
  g.box(57, 7, 45, 69, 9, 48, M.steelBlade, MAT_IRON);
  strand(g, [[63, 13, 43], [63, 15, 46]], M.wroughtIron, 1.6, MAT_IRON);

  // 3. Pair of crescent forged-iron harvest sickles hanging/resting on rack & deck (熟铁镰刀)
  for (const [hx, hy, hz, dir] of [[28, 54, 22, 1], [75, 9, 44, -1]]) {
    g.box(hx - 2, hy - 8, hz - 1, hx + 1, hy, hz + 2, M.walnut, 1);
    const bladePts = [];
    for (let s = 0; s <= 10; s += 1) {
      const a = (s / 10) * Math.PI * 0.85;
      bladePts.push([
        hx + dir * Math.sin(a) * 11,
        hy + 2 + (1 - Math.cos(a)) * 6,
        hz + 1,
        1.4,
        1.1,
        0.7,
      ]);
    }
    sweepLimb(g, bladePts, M.steelBlade, MAT_IRON);
  }

  // Two-tone oilstone whetstone block (磨刀油石) & stamped copper foundry delivery tallies
  g.box(38, 7, 48, 52, 10, 54, M.graniteDark, 1);
  g.box(38, 10, 48, 52, 12, 54, M.parchmentAged, 1);
  for (let t = 0; t < 3; t += 1) {
    g.box(74 + t * 4, 7, 26, 77 + t * 4, 15, 28, M.copper, MAT_GOLD);
  }

  return finalizeChronicle(id, g, ctx);
}

// 20. c8_chr_beeswax_candle_order — 蜜蜡灯烛单 (蜂蜡礼仪长烛浇铸供货组)
function buildBeeswaxCandleOrder(id, ctx) {
  const g = grid(86, 96, 66, 0.0058);

  // Turned dark-oak presentation platter with brass rim inlay (橡木陈列盘, y = 0..6)
  latheHollow(g, {
    cx: 43,
    cz: 33,
    profile: [
      [0, 32, 24],
      [3, 37, 28],
      [6, 39, 29],
    ],
    wall: 3.5,
    floorTopY: 4,
    outerColor: M.oakDark,
    innerColor: M.oakWarm,
    rimColor: M.brass,
    mat: 1,
  });

  // Stacked hexagonal golden raw honeycomb beeswax blocks at front-left (六边形天然黄蜂蜡块)
  const hexes = [
    [25, 5, 38, 10, 7],
    [35, 5, 44, 8, 5],
    [27, 12, 37, 8, 6],
  ];
  for (const [hx, hy, hz, rad, hh] of hexes) {
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) * 0.58 > rad || Math.abs(dz) > rad * 0.88) continue;
        const cellDimple = ((dx + 20) % 3 === 0 && (dz + 20) % 3 === 0);
        for (let dy = 0; dy < hh; dy += 1) {
          const col = (dy === hh - 1 && cellDimple) ? M.beeswaxWarm : M.beeswaxGold;
          g.set(hx + dx, hy + dy, hz + dz, evalColor(col, hx + dx, hy + dy, hz + dz), 1);
        }
      }
    }
  }

  // Cluster of 6 staggered thick & slender liturgical pure beeswax high tapers (2 lit with warm ember flame!)
  const candles = [
    { x: 38, z: 24, r: 5.5, h: 78, lit: true },
    { x: 50, z: 22, r: 4.5, h: 68, lit: false },
    { x: 46, z: 33, r: 5.0, h: 58, lit: true },
    { x: 28, z: 22, r: 3.8, h: 52, lit: false },
    { x: 57, z: 31, r: 3.5, h: 46, lit: false },
    { x: 35, z: 32, r: 3.6, h: 40, lit: false },
  ];
  for (const c of candles) {
    // Turned brass candle holder cup at base
    lathe(g, c.x, c.z, [[5, c.r + 1.8], [9, c.r + 0.8]], M.brass, MAT_GOLD);
    lathe(g, c.x, c.z, [[9, c.r], [c.h, c.r * 0.92]], M.beeswaxGold, 1);
    // Melted wax drip ribs down candle side
    strand(g, [[c.x + c.r - 0.5, c.h, c.z], [c.x + c.r, c.h - 12, c.z]], M.parchment, 0.7, 1);
    // Braided cotton wick
    strand(g, [[c.x, c.h, c.z], [c.x, c.h + 4, c.z]], M.walnut, 0, 1);
    if (c.lit) {
      g.ellipsoid(c.x, c.h + 7, c.z, 2.0, 4.2, 2.0, M.beeswaxGold, MAT_EMBER);
      g.ellipsoid(c.x, c.h + 6, c.z, 1.2, 2.5, 1.2, M.flameCore, MAT_EMBER);
    }
  }

  // Twin-tube vertical brass candle casting mold stand at right (烛模筒, x=64..74, y=5..48)
  g.box(61, 5, 18, 75, 8, 30, M.brass, MAT_GOLD);
  for (const mx of [64, 71]) {
    latheHollow(g, {
      cx: mx,
      cz: 24,
      profile: [[8, 3.2, 3.2], [44, 3.2, 3.2], [47, 4.4, 4.4]],
      wall: 1.4,
      floorTopY: 10,
      outerColor: M.bronzeAged,
      rimColor: M.brassBright,
      mat: MAT_GOLD,
    });
  }

  // Hinged brass wick-trimmer scissor snuffer at front-right (黄铜剪芯器)
  strand(g, [[52, 6, 48], [67, 7, 42]], M.brassBright, 0.9, MAT_GOLD);
  strand(g, [[52, 6, 42], [67, 7, 48]], M.brassBright, 0.9, MAT_GOLD);
  g.box(58, 6, 43, 62, 9, 47, M.brass, MAT_GOLD);

  return finalizeChronicle(id, g, ctx);
}

// 21. c8_chr_cellared_cheese_pact — 奶酪窖藏约 (岩窖熟成黄油奶酪轮盟约组)
function buildCellaredCheesePact(id, ctx) {
  const g = grid(92, 68, 74, 0.0062);

  // Heavy pine cellar-aging plank board on twin cleats (松木窖藏架板, y = 0..7)
  g.box(14, 0, 12, 22, 3, 62, M.oakDark, 1);
  g.box(70, 0, 12, 78, 3, 62, M.oakDark, 1);
  g.box(6, 4, 10, 86, 7, 64, M.pineLight, 1);

  // Massive golden-ochre wax-rind cave-aged cheese wheel (cx=40, cz=34, r=24, y=8..28) with 65-deg cut wedge!
  const wx = 39;
  const wz = 34;
  for (let y = 8; y <= 28; y += 1) {
    const bulge = Math.sin(((y - 8) / 20) * Math.PI) * 1.8;
    const rad = 22.5 + bulge;
    for (let z = wz - 25; z <= wz + 25; z += 1) {
      for (let x = wx - 25; x <= wx + 25; x += 1) {
        const dx = x - wx;
        const dz = z - wz;
        const r = Math.hypot(dx, dz);
        if (r > rad) continue;
        const ang = Math.atan2(dz, dx);
        // Cut wedge opening facing front-right (0.15 .. 1.18 rad)
        if (ang > 0.12 && ang < 1.18) continue;
        const isRind = y <= 9 || y >= 27 || r >= rad - 2.2;
        // Authentic spherical cheese maturation eyes (气孔肌理) carved out along cut interior faces!
        const eye1 = Math.hypot(dx - 8, y - 18, dz - 1) < 2.3;
        const eye2 = Math.hypot(dx - 14, y - 14, dz - 2) < 1.9;
        const eye3 = Math.hypot(dx - 3, y - 21, dz - 9) < 2.2;
        const eye4 = Math.hypot(dx - 5, y - 13, dz - 14) < 1.8;
        if (!isRind && (eye1 || eye2 || eye3 || eye4)) continue;
        const col = isRind
          ? (y >= 27 && r >= 10 && r <= 13 ? M.waxCrimson : M.cheeseRind)
          : M.cheesePaste;
        g.set(x, y, z, evalColor(col, x, y, z), 1);
      }
    }
  }

  // Second smaller crimson-waxed aged cheese wheel stacked offset atop the main wheel (y = 29..43)
  lathe(g, wx - 4, wz - 3, [
    [29, 12.5],
    [36, 13.5],
    [43, 12.5],
  ], M.waxCrimson, 1);
  fillDisc(g, wx - 4, 43, wz - 3, 9.0, 9.0, M.parchment, 1);

  // Detached cut triangular cheese wedge sitting at front-right (cx=62, cz=48, y=8..24)
  for (let y = 8; y <= 23; y += 1) {
    for (let u = 0; u <= 18; u += 1) {
      for (let v = 0; v <= Math.round(u * 0.68); v += 1) {
        const px = 56 + u;
        const pz = 43 + v;
        const r = Math.hypot(u, v);
        if (r > 18.5) continue;
        const isRind = y === 8 || y === 23 || r >= 16.5;
        const isEye = !isRind && Math.hypot(u - 10, y - 15, v - 3) < 2.0;
        if (isEye) continue;
        g.set(px, y, pz, evalColor(isRind ? M.cheeseRind : M.cheesePaste, px, y, pz), 1);
      }
    }
  }

  // Double-handled curved steel Dutch cheese-cutting knife resting on top/side (双柄切酪刀)
  for (let bx = 52; bx <= 78; bx += 1) {
    const arch = Math.round(Math.sin(((bx - 52) / 26) * Math.PI) * 2.5);
    g.box(bx, 8, 28, bx, 14 + arch, 29, M.steelBlade, MAT_IRON);
  }
  g.box(48, 13, 27, 53, 17, 30, M.walnut, 1);
  g.box(77, 13, 27, 82, 17, 30, M.walnut, 1);

  // Upright branded wooden cellar-aging stake sign pinned into upper wheel (窖藏木标牌, reaching y = 63!)
  g.box(wx - 5, 43, wz - 4, wx - 3, 62, wz - 2, M.oakDark, 1);
  g.box(wx - 13, 51, wz - 3, wx + 5, 62, wz - 1, M.oakHoney, 1);
  relief(g, wx - 13, 51, wz - 1, 18, 11, M.walnut);

  return finalizeChronicle(id, g, ctx);
}

// 22. c8_chr_smoked_fish_ration_bid — 熏鱼军需单 (longest edge <= 0.60m, vs = 0.0060m)
function buildSmokedFishRationBid(id, ctx) {
  const g = grid(94, 88, 64, 0.006);

  // Slatted ship-pine ration crate base filled with coarse white sea-salt & black peppercorns (y = 0..22)
  g.box(10, 0, 12, 83, 4, 52, M.shipPlank, 1);
  for (const hy of [6, 15]) {
    g.box(10, hy, 12, 83, hy + 4, 14, M.pineLight, 1);
    g.box(10, hy, 50, 83, hy + 4, 52, M.pineLight, 1);
    g.box(10, hy, 14, 12, hy + 4, 50, M.pineLight, 1);
    g.box(81, hy, 14, 83, hy + 4, 50, M.pineLight, 1);
  }
  for (const cx of [10, 80]) {
    for (const cz of [12, 49]) {
      g.box(cx, 4, cz, cx + 3, 21, cz + 3, M.oakDark, 1);
    }
  }
  // Coarse rock-salt & peppercorn curing bed inside crate (y = 5..15)
  g.box(13, 5, 15, 80, 14, 49, M.saltCrystal, 1);
  for (let p = 0; p < 28; p += 1) {
    const px = 16 + (p * 13) % 60;
    const pz = 18 + (p * 7) % 28;
    g.set(px, 15, pz, p % 3 === 0 ? M.walnut : M.saltShadow, 1);
  }

  // Twin upright smoke-house timber A-posts & hemp cross-rope suspending 4 applewood-smoked herring!
  for (const px of [15, 77]) {
    g.box(px, 15, 29, px + 4, 83, 34, M.shipPlank, 1);
    strand(g, [[px + 2, 15, 17], [px + 2, 42, 30]], M.oakWarm, 1.4, 1);
  }
  g.box(12, 78, 30, 82, 81, 33, M.oakWarm, 1);
  strand(g, [[15, 75, 31], [47, 73, 31], [78, 75, 31]], M.hempRope, 1.1, 1);

  // 4 whole golden-mahogany cold-smoked herring hanging by their forked tails (y = 26..75)
  const fishXs = [27, 40, 53, 66];
  for (let i = 0; i < fishXs.length; i += 1) {
    const fx = fishXs[i];
    // Hemp twine loop from cross-rope to tail
    strand(g, [[fx, 75, 31], [fx, 67, 31]], M.hempRope, 0.8, 1);
    // Forked tail fin at top (y = 65..71)
    strand(g, [[fx, 65, 31], [fx - 4, 71, 31]], M.smokedFishGold, 1.0, 1);
    strand(g, [[fx, 65, 31], [fx + 4, 71, 31]], M.smokedFishGold, 1.0, 1);
    // Tapered smoked fish body hanging downward to head at y = 26 (touching lower salt rack/fish tip)
    sweepLimb(g, [
      [fx, 65, 31, 1.8, 2.0, 1.4],
      [fx, 52, 31, 4.4, 4.0, 2.5],
      [fx, 38, 31, 4.8, 4.0, 2.6],
      [fx, 27, 31, 2.4, 3.0, 1.8],
    ], i % 2 === 0 ? M.smokedFishGold : M.beeswaxWarm, 1);
    // Dark smoked dorsal ridge & diagonal smoke-rack sear bars + eye
    g.box(fx - 2, 32, 29, fx - 1, 60, 33, M.smokedFishBack, 1);
    g.set(fx + 1, 29, 33, M.castIron, 1);
  }

  // Tied aromatic applewood & pine bough smoking bundle + wax-sealed garrison ration bid scroll on salt bed
  sweepLimb(g, [
    [20, 16, 41, 3.0, 2.5, 3.0],
    [35, 18, 43, 3.6, 2.8, 3.6],
  ], M.herbGreen, 1);
  g.box(26, 15, 40, 29, 20, 45, M.oakWarm, 1);
  sculptScrollRoll(g, 48, 73, 17, 42, 3.0, M.parchment, M.brass, M.waxCrimson);

  return finalizeChronicle(id, g, ctx);
}

// 23. c8_chr_porcelain_voyage_pact — 瓷器远洋约 (海运青花细瓷防震装箱组)
function buildPorcelainVoyagePact(id, ctx) {
  const g = grid(94, 84, 72, 0.0064);

  // Mortise-and-tenon cutaway sea-freight timber crate (榫卯木格海运箱半剖展台, x=8..85, z=10..62)
  // Full base + full rear (-Z) & left (-X) slatted crate walls up to y = 58; front (+Z) & right (+X) cut away to y = 22!
  g.box(8, 0, 10, 85, 5, 62, M.oakDark, 1);
  // Corner mortise posts (rear two full height y=5..60, front-left mid, front-right cutaway low y=5..26)
  g.box(8, 5, 10, 13, 60, 15, M.oakWarm, 1);
  g.box(80, 5, 10, 85, 60, 15, M.oakWarm, 1);
  g.box(8, 5, 57, 13, 44, 62, M.oakWarm, 1);
  g.box(80, 5, 57, 85, 25, 62, M.oakWarm, 1);
  // Rear & left horizontal crate slats + iron corner straps
  for (const sy of [8, 22, 36, 50]) {
    g.box(13, sy, 10, 80, sy + 7, 13, M.pineLight, 1);
    if (sy <= 36) g.box(8, sy, 15, 11, sy + 7, 57, M.pineLight, 1);
  }
  // Low cutaway front & right crate walls (y = 6..21) so the cushioned porcelain interior is clearly visible!
  g.box(13, 6, 59, 80, 20, 62, M.pineLight, 1);
  g.box(82, 6, 15, 85, 20, 57, M.pineLight, 1);
  for (const [bx, bz] of [[8, 10], [81, 10], [8, 58], [81, 58]]) {
    g.box(bx, 5, bz, bx + 4, 10, bz + 4, M.wroughtIron, MAT_IRON);
  }

  // Golden rice-husk & sprout straw anti-shock cushioning filling crate floor (稻草软垫, y = 6..21)
  g.box(12, 6, 14, 81, 18, 58, M.strawPad, 1);
  for (let i = 0; i < 42; i += 1) {
    const sx = 15 + (i * 17) % 62;
    const sz = 17 + (i * 11) % 38;
    strand(g, [[sx, 18, sz], [sx + (i % 2 ? 3 : -3), 21, sz + 2]], i % 3 === 0 ? M.bambooGold : M.bambooPale, 0.8, 1);
  }

  // Internal slotted wooden anti-shock cross partitions dividing crate into 4 padded cells (防震木隔板)
  g.box(46, 6, 14, 48, 36, 58, M.oakHoney, 1);
  g.box(12, 6, 36, 81, 34, 38, M.oakHoney, 1);

  // Bay 1 (rear-left): Tall cobalt blue-and-white floral `meiping` vase cushioned upright (y = 14..76!)
  latheHollow(g, {
    cx: 29,
    cz: 25,
    profile: [
      [14, 7.5, 7.5],
      [28, 10.5, 10.5],
      [48, 13.5, 13.5],
      [62, 11.0, 11.0],
      [69, 5.2, 5.2],
      [75, 6.8, 6.8],
    ],
    wall: 2.4,
    floorTopY: 18,
    outerColor: M.porcelain,
    innerColor: M.cobaltBlue,
    rimColor: M.cobaltBlue,
    bandY: 48,
    bandColor: M.cobaltBlue,
    mat: 1,
  });
  for (let k = 0; k < 10; k += 1) {
    const a = (k / 10) * Math.PI * 2;
    g.box(
      Math.round(29 + Math.cos(a) * 12.2),
      38 + (k % 2) * 4,
      Math.round(25 + Math.sin(a) * 12.2),
      Math.round(29 + Math.cos(a) * 12.2) + 1,
      41 + (k % 2) * 4,
      Math.round(25 + Math.sin(a) * 12.2) + 1,
      M.cobaltBlue,
      1
    );
  }

  // Bay 2 (rear-right): Nested stack of 3 celadon & blue-and-white export tea bowls (y = 15..48)
  for (let b = 0; b < 3; b += 1) {
    const by = 15 + b * 9;
    latheHollow(g, {
      cx: 64,
      cz: 25,
      profile: [
        [by, 6.5, 6.5],
        [by + 4, 10.5, 10.5],
        [by + 9, 12.5, 12.5],
      ],
      wall: 2.2,
      floorTopY: by + 2,
      outerColor: b % 2 === 0 ? M.celadon : M.porcelain,
      rimColor: b % 2 === 0 ? M.porcelain : M.cobaltBlue,
      mat: 1,
    });
    // Straw ring separator between stacked porcelain bowls
    if (b < 2) lathe(g, 64, 25, [[by + 8, 9.5], [by + 9, 9.5]], M.strawPad, 1);
  }

  // Bay 3 (front-left): Thin-walled celadon sea-freight teapot with braided bamboo handle (y = 16..42)
  latheHollow(g, {
    cx: 29,
    cz: 48,
    profile: [[16, 7.5, 7.5], [25, 11.0, 11.0], [33, 7.5, 7.5]],
    wall: 2.2,
    floorTopY: 32,
    outerColor: M.celadon,
    rimColor: M.porcelain,
    mat: 1,
  });
  g.ellipsoid(29, 35, 48, 2.2, 2.0, 2.2, M.celadon, 1);
  sweepLimb(g, [[22, 32, 48, 1.3, 1.3, 1.3], [29, 41, 48, 1.4, 1.4, 1.4], [36, 32, 48, 1.3, 1.3, 1.3]], M.bambooGold, 1);
  sweepLimb(g, [[38, 26, 48, 2.0, 2.0, 2.0], [43, 32, 48, 1.4, 1.4, 1.4]], M.celadon, 1);

  // Bay 4 (front-right): Rolled maritime cargo insurance policy sealed with red wax (海商保单卷)
  sculptScrollRoll(g, 53, 78, 22, 49, 3.2, M.parchment, M.brass, M.waxCrimson);

  return finalizeChronicle(id, g, ctx);
}

// 24. c8_chr_heirloom_seed_swap — 良种互换单 (百谷传家良种互换陶罐组)
function buildHeirloomSeedSwap(id, ctx) {
  const g = grid(94, 74, 72, 0.006);

  // Rustic compartmented farmhouse timber seed tray with side carrying handles (田园木托盘, y = 0..10)
  g.box(8, 0, 10, 85, 4, 62, M.oakDark, 1);
  g.box(8, 5, 10, 85, 10, 13, M.oakWarm, 1);
  g.box(8, 5, 59, 85, 10, 62, M.oakWarm, 1);
  g.box(8, 5, 13, 11, 12, 59, M.oakWarm, 1);
  g.box(82, 5, 13, 85, 12, 59, M.oakWarm, 1);
  g.box(46, 5, 36, 48, 10, 59, M.oakHoney, 1);

  // 3 graduated unglazed terracotta seed jars sealed with cloth caps & diamond red-paper variety labels!
  const jars = [
    { cx: 25, cz: 26, hTop: 62, rBelly: 12.5, capCol: M.burlap },
    { cx: 51, cz: 24, hTop: 52, rBelly: 11.0, capCol: M.velvetIndigo },
    { cx: 72, cz: 27, hTop: 44, rBelly: 9.5, capCol: M.linenCloth ?? M.parchment },
  ];
  for (const j of jars) {
    latheHollow(g, {
      cx: j.cx,
      cz: j.cz,
      profile: [
        [5, j.rBelly * 0.72, j.rBelly * 0.72],
        [Math.round(j.hTop * 0.45), j.rBelly, j.rBelly],
        [j.hTop - 10, j.rBelly * 0.62, j.rBelly * 0.62],
        [j.hTop - 5, j.rBelly * 0.72, j.rBelly * 0.72],
      ],
      wall: 2.4,
      floorTopY: j.hTop - 8,
      outerColor: M.terracotta,
      mat: 1,
    });
    // Cloth-draped tied jar cap + hemp twine collar + brass germination tag
    g.ellipsoid(j.cx, j.hTop - 3, j.cz, j.rBelly * 0.8, 4.5, j.rBelly * 0.8, j.capCol, 1);
    lathe(g, j.cx, j.cz, [[j.hTop - 7, j.rBelly * 0.74], [j.hTop - 6, j.rBelly * 0.74]], M.hempRope, 1);
    // Diamond red-paper variety label pasted on front belly (+Z)
    const ly = Math.round(j.hTop * 0.46);
    const lz = Math.round(j.cz + j.rBelly);
    for (let dy = -5; dy <= 5; dy += 1) {
      const rw = 5 - Math.abs(dy);
      g.box(j.cx - rw, ly + dy, lz - 1, j.cx + rw, ly + dy, lz, (Math.abs(dy) <= 1 && rw >= 4) ? M.walnut : M.paperRed, 1);
    }
  }

  // Front-left bay: two peeled golden heirloom corn cobs with green husks + plump green bean pods
  sweepLimb(g, [
    [16, 8, 44, 2.2, 2.2, 2.2],
    [28, 10, 47, 3.8, 3.6, 3.8],
    [40, 12, 50, 2.2, 2.2, 2.2],
  ], M.cornGold, 1);
  sweepLimb(g, [
    [15, 7, 43, 2.6, 1.4, 2.6],
    [25, 8, 49, 2.8, 1.2, 2.4],
  ], M.teaBudGreen, 1);
  // Plump curved green & golden heirloom bean pods (饱满豆荚)
  for (const [bx, bz, col] of [[20, 53, M.beanPodGreen], [30, 54, M.bambooGreen]]) {
    sweepLimb(g, [
      [bx - 5, 7, bz, 1.4, 1.2, 1.4],
      [bx, 8, bz + 2, 2.0, 1.6, 1.8],
      [bx + 6, 7, bz, 1.3, 1.2, 1.3],
    ], col, 1);
  }

  // Front-right bay: shallow ceramic saucer of cream pumpkin seeds & twine-bound agronomy breeding ledger
  latheHollow(g, {
    cx: 58,
    cz: 48,
    profile: [[5, 6.5, 6.5], [9, 8.8, 8.8]],
    wall: 1.8,
    floorTopY: 6,
    outerColor: M.celadon,
    innerColor: M.porcelain,
    mat: 1,
  });
  fillDisc(g, 58, 8, 48, 6.5, 6.5, M.parchment, 1);
  g.set(57, 9, 48, M.wheatGold, 1);
  g.set(60, 9, 47, M.wheatGold, 1);

  // Twine-bound agronomy field notebook (育种手札, x=68..80, z=41..56, y=5..11)
  g.box(68, 5, 41, 80, 10, 56, M.velvetIndigo, 1);
  g.box(69, 6, 42, 80, 9, 55, M.parchment, 1);
  g.box(71, 10, 45, 77, 11, 52, M.paperRed, 1);

  return finalizeChronicle(id, g, ctx);
}

/* ============================================================================
 * Full-Pack 24 / 24 Mastercraft Upgrade Table
 * ========================================================================== */

export const CHRONICLE_PART1_BUILDERS = Object.freeze({
  // Group A: 12 Guild Counters, Chronicle Racks, Boards, Caskets, Scales & Steles
  c8_chr_charter_signing_desk: { vs: 0.0074, span: [108, 84, 56], build: buildCharterSigningDesk },
  c8_chr_realm_chronicle_rack: { vs: 0.0072, span: [84, 120, 42], build: buildRealmChronicleRack },
  c8_chr_grain_price_board: { vs: 0.0075, span: [96, 126, 37], build: buildGrainPriceBoard },
  c8_chr_caravan_pass_casket: { vs: 0.0058, span: [78, 58, 51], build: buildCaravanPassCasket },
  c8_chr_workshop_assay_scale: { vs: 0.0056, span: [83, 90, 41], build: buildWorkshopAssayScale },
  c8_chr_solar_almanac_stele: { vs: 0.0075, span: [64, 124, 57], build: buildSolarAlmanacStele },
  c8_chr_tidal_fishery_chime: { vs: 0.006, span: [76, 108, 32], build: buildTidalFisheryChime },
  c8_chr_winery_tasting_placard: { vs: 0.0068, span: [69, 111, 51], build: buildWineryTastingPlacard },
  c8_chr_pasture_charter_post: { vs: 0.0074, span: [59, 123, 45], build: buildPastureCharterPost },
  c8_chr_salt_road_milestone: { vs: 0.0074, span: [75, 103, 51], build: buildSaltRoadMilestone },
  c8_chr_harbor_customs_counter: { vs: 0.0074, span: [112, 90, 58], build: buildHarborCustomsCounter },
  c8_chr_hundred_crafts_stele: { vs: 0.0075, span: [70, 128, 39], build: buildHundredCraftsStele },

  // Group B: 12 Seasonal Livelihood & Guild Charter Physical Display Sets
  c8_chr_winter_grain_reserve: { vs: 0.0066, span: [80, 72, 60], build: buildWinterGrainReserve },
  c8_chr_spring_tea_first_pluck: { vs: 0.006, span: [80, 74, 56], build: buildSpringTeaFirstPluck },
  c8_chr_oak_wine_cask_charter: { vs: 0.0066, span: [86, 64, 56], build: buildOakWineCaskCharter },
  c8_chr_wool_brocade_order: { vs: 0.0062, span: [82, 76, 52], build: buildWoolBrocadeOrder },
  c8_chr_sea_salt_inland_haul: { vs: 0.0064, span: [77, 74, 50], build: buildSeaSaltInlandHaul },
  c8_chr_annual_herb_retainer: { vs: 0.006, span: [82, 83, 49], build: buildAnnualHerbRetainer },
  c8_chr_iron_farm_tool_charter: { vs: 0.0066, span: [86, 83, 52], build: buildIronFarmToolCharter },
  c8_chr_beeswax_candle_order: { vs: 0.0058, span: [79, 90, 59], build: buildBeeswaxCandleOrder },
  c8_chr_cellared_cheese_pact: { vs: 0.0062, span: [81, 63, 55], build: buildCellaredCheesePact },
  c8_chr_smoked_fish_ration_bid: { vs: 0.006, span: [74, 84, 41], build: buildSmokedFishRationBid },
  c8_chr_porcelain_voyage_pact: { vs: 0.0064, span: [78, 76, 53], build: buildPorcelainVoyagePact },
  c8_chr_heirloom_seed_swap: { vs: 0.006, span: [78, 64, 53], build: buildHeirloomSeedSwap },
});

function __w23cOrig_upgradeChronicleMastercraftEntry(entry) {
  const spec = CHRONICLE_PART1_BUILDERS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}


function __w23cRemapMatte(res, semanticKey) {
  if (!res || typeof res !== 'object' || !semanticKey) return res;
  const remapKey = (k) => (k === 'matte_voxel' || k === '' ? semanticKey : k);
  if (Array.isArray(res.materialKeys)) {
    res.materialKeys = res.materialKeys.map(remapKey);
  }
  if (res.meta && Array.isArray(res.meta.materialKeys)) {
    res.meta.materialKeys = res.meta.materialKeys.map(remapKey);
  }
  const bufs = res.object3D?.buffers || res.buffers || [];
  for (const buf of bufs) {
    if (buf && (buf.materialKey === 'matte_voxel' || buf.materialKey === '')) {
      buf.materialKey = semanticKey;
    }
    if (buf && (buf.material === 'matte_voxel' || buf.material === '')) {
      buf.material = semanticKey;
    }
  }
  const visit = (n) => {
    if (!n) return;
    if (n.isMesh && n.material) {
      const patchMat = (m) => {
        if (!m) return;
        if (m.userData && (m.userData.materialKey === 'matte_voxel' || !m.userData.materialKey)) {
          m.userData.materialKey = semanticKey;
        }
        if (m.name === 'matte_voxel' || m.name === '') {
          m.name = semanticKey;
        }
      };
      if (Array.isArray(n.material)) n.material.forEach(patchMat);
      else patchMat(n.material);
    }
    if (Array.isArray(n.children)) n.children.forEach(visit);
  };
  visit(res.object3D || res.mesh || res.group);
  return res;
}


const __W23C_SEMANTIC_MAP = {"c8_chr_porcelain_voyage_pact":"glazed_ceramic","c8_chr_spring_tea_first_pluck":"foliage_leaf"};
export function upgradeChronicleMastercraftEntry(entry, ...rest) {
  const __w23cId = typeof entry === 'string' ? entry : (entry && entry.id); const __w23cKey = __w23cId ? __W23C_SEMANTIC_MAP[__w23cId] : null;
  const __w23cRes = __w23cOrig_upgradeChronicleMastercraftEntry(entry, ...rest);
  if (!__w23cKey) return __w23cRes;
  if (__w23cRes && typeof __w23cRes === 'object') {
    const __out = { ...__w23cRes };
    if (typeof __w23cRes.buildVisual === 'function') {
      const __origBv = __w23cRes.buildVisual.bind(__w23cRes);
      __out.buildVisual = (...args) => __w23cRemapMatte(__origBv(...args), __w23cKey);
    }
    if (typeof __w23cRes.build === 'function') {
      const __origB = __w23cRes.build.bind(__w23cRes);
      __out.build = (...args) => __w23cRemapMatte(__origB(...args), __w23cKey);
    }
    if (Array.isArray(__w23cRes.materialKeys)) {
      __out.materialKeys = __w23cRes.materialKeys.map((k) => (k === 'matte_voxel' || k === '' ? __w23cKey : k));
    }
    return Object.isFrozen(__w23cRes) ? Object.freeze(__w23cRemapMatte(__out, __w23cKey)) : __w23cRemapMatte(__out, __w23cKey);
  }
  return __w23cRes;
}
