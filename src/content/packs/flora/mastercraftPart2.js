/**
 * @file src/content/packs/flora/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 11 (Carbon-01):
 * Part 2 / 2 V3 botanical, woodland-relic, aquatic, pergola & agricultural rework
 * for `pack_c1_flora_instanced_botany` (14 remaining entries -> Full-Pack 28/28 V3;
 * official Golden Exemplar #1 `c1_flora_spring_blossom_cherry_tree` in `cherry.js`
 * and Part 1's 13 entries in `mastercraftPart1.js` are strictly preserved untouched):
 *
 *   1. `c1_flora_highland_barley_sheaf_patch` (高地黑麦穗丛 — `0.019m`)
 *   2. `c1_flora_apothecary_sage_herb_bed` (百草药圃鼠尾草苗床 — `0.018m`)
 *   3. `c5_flr_autumn_crimson_maple_tree` (深秋绯红错层古枫树 — `0.036m`)
 *   4. `c5_flr_golden_ginkgo_fan_canopy` (金秋黄叶银杏乔木 — `0.037m`)
 *   5. `c5_flr_spring_blossom_cherry_tree` (春樱粉白繁花曲干树 — `0.035m`)
 *   6. `c5_flr_winter_rime_snow_spruce` (寒冬覆雪雾凇塔松 — `0.036m`)
 *   7. `c5_flr_mossy_buttress_ancient_stump` (盘根露根青苔老树桩 — `0.020m`)
 *   8. `c5_flr_hollow_fallen_log_bracket_fungi` (森林空心倒木与层叠云芝菌簇 — `0.022m`)
 *   9. `c5_flr_streamside_cattail_reed_bed` (溪边香蒲棒与摇曳芦苇群 — `0.022m`)
 *  10. `c5_flr_pond_lotus_leaf_bloom_patch` (浅水碧绿荷叶与盛放粉荷群 — `0.020m`)
 *  11. `c5_flr_wisteria_vine_pergola_trellis` (紫藤垂花木格拱廊花架 — `0.025m`)
 *  12. `c5_flr_farmland_sunflower_pumpkin_ridge` (田垄向日葵与金黄南瓜藤丛 — `0.022m`)
 *  13. `c5_flr_alpine_edelweiss_moss_outcrop` (高山雪绒花与苔衣碎石簇 — `0.018m`)
 *  14. `c5_flr_wild_blackberry_bramble_hedge` (野黑莓与蔷薇荆棘田埂绿篱 — `0.022m`)
 *
 * Strict hygiene: zero forbidden IP tokens, zero smooth geometry words, zero middle-dots, zero emoji.
 */

import { finish, grid, paint, strand, upgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _atFwUpgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './fw_01_hollow_fallen_log_fungi.js';
import * as _atFwMod1 from './fw_02_mossy_buttress_stump.js';
import * as _atFwMod2 from './fw_02_pond_lotus_bloom_patch.js';
import * as _atFwMod3 from './fw_02_streamside_cattail_reeds.js';
import * as _atFwMod4 from './fw_02_blackberry_bramble_hedge.js';
import * as _atFwMod5 from './fw_02_winter_rime_snow_spruce.js';

const GOLDEN_CHERRY_EXEMPLAR_ID = 'c1_flora_spring_blossom_cherry_tree';

/* ============================================================================
 * Quantized Botanical, Timber, Aquatic & Agricultural Surface Painters
 * ========================================================================== */

const P = Object.freeze({
  loamDark: paint('thatch', 0x3f2b1d),
  loamRich: paint('thatch', 0x573c28),
  pondMud: paint('tile', 0x2b3d3b),
  pondTeal: paint('glaze', 0x165e63),
  pondAqua: paint('glaze', 0x248288),
  dewCyan: paint('glaze', 0xdbf4ff),

  stoneDark: paint('ashlar', 0x3b424c),
  stoneMid: paint('ashlar', 0x5f6875),
  stoneLight: paint('ashlar', 0x8892a0),

  mossDeep: paint('thatch', 0x2d5a27),
  mossMid: paint('thatch', 0x4b7f35),
  mossBright: paint('thatch', 0x74ad3e),

  oakTimber: paint('timber', 0x6e472b),
  oakDark: paint('timber', 0x472d1b),
  mapleBark: paint('timber', 0x452d22),
  ginkgoBark: paint('timber', 0x5e5045),
  sakuraBark: paint('timber', 0x4a2e29),
  spruceBark: paint('timber', 0x382419),
  rottenHeart: paint('timber', 0x7a4928),
  stumpEndgrain: paint('endgrain', 0xa87c51),

  barleyCulm: paint('thatch', 0xb86e18),
  barleyGold: paint('thatch', 0xebb02d),
  barleyAwn: paint('thatch', 0xfce181),
  strawTie: paint('timber', 0x965a1c),

  sageLeaf: paint('fur', 0x638273),
  sageSilver: paint('fur', 0x9ab8ad),
  rosemaryGreen: paint('thatch', 0x3b6647),
  sageViolet: paint('silk', 0x6d28d9),
  sageLavender: paint('silk', 0xa78bfa),

  mapleBurgundy: paint('thatch', 0x6e141c),
  mapleCrimson: paint('thatch', 0xb91c1c),
  mapleScarlet: paint('thatch', 0xe13d28),
  mapleOrange: paint('thatch', 0xf27d21),
  mapleGold: paint('thatch', 0xf7b934),

  ginkgoShadow: paint('thatch', 0x965c0e),
  ginkgoAmber: paint('thatch', 0xd69316),
  ginkgoGold: paint('thatch', 0xf5c227),
  ginkgoLemon: paint('thatch', 0xfee770),

  sakuraDeep: paint('silk', 0xc92a68),
  sakuraRose: paint('silk', 0xec5b94),
  sakuraBlush: paint('silk', 0xf8a5c6),
  sakuraWhite: paint('silk', 0xfff0f6),

  spruceDeep: paint('thatch', 0x16382b),
  spruceMid: paint('thatch', 0x265943),
  snowFresh: paint('plaster', 0xf7fbff),
  snowShade: paint('plaster', 0xd6e4f0),
  rimeBlue: paint('glaze', 0x8fd2f0),

  fungusRust: paint('glaze', 0xa63c14),
  fungusOrange: paint('glaze', 0xe0681d),
  fungusCream: paint('plaster', 0xfbf2d8),

  reedStem: paint('thatch', 0x3b6e31),
  reedBright: paint('thatch', 0x629c38),
  cattailBrown: paint('fur', 0x5e3018),
  reedPlume: paint('fur', 0xe8d08e),

  lotusPadDeep: paint('thatch', 0x166534),
  lotusPadBright: paint('thatch', 0x2ea84e),
  lotusPetalRose: paint('silk', 0xe04886),
  lotusPetalPale: paint('silk', 0xfce8f1),
  lotusPodGold: paint('glaze', 0xebb624),

  wisteriaDeep: paint('silk', 0x581c87),
  wisteriaPurple: paint('silk', 0x7e22ce),
  wisteriaLilac: paint('silk', 0xb77cf2),
  wisteriaTip: paint('silk', 0xefe0ff),

  pumpkinDeep: paint('glaze', 0xc2410c),
  pumpkinOrange: paint('glaze', 0xf06d1a),
  sunflowerYellow: paint('silk', 0xfacc15),
  sunflowerDisc: paint('scale', 0x451f09),

  edelweissWool: paint('fur', 0xf5f7fa),
  blackberryDark: paint('glaze', 0x1f1438),
  blackberryRuby: paint('glaze', 0x991b3b),
});

function pruneSingleComponent(g) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const comp = new Int32Array(cells.length);
  const q = new Uint32Array(cells.length);
  let bestId = 0;
  let bestCount = 0;
  let cid = 0;

  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || comp[i]) continue;
    cid += 1;
    let head = 0;
    let tail = 0;
    comp[i] = cid;
    q[tail++] = i;
    while (head < tail) {
      const cur = q[head++];
      const x = cur % X;
      const z = Math.floor(cur / X) % Z;
      const y = Math.floor(cur / S);
      if (x > 0 && cells[cur - 1] && !comp[cur - 1]) {
        comp[cur - 1] = cid;
        q[tail++] = cur - 1;
      }
      if (x + 1 < X && cells[cur + 1] && !comp[cur + 1]) {
        comp[cur + 1] = cid;
        q[tail++] = cur + 1;
      }
      if (z > 0 && cells[cur - X] && !comp[cur - X]) {
        comp[cur - X] = cid;
        q[tail++] = cur - X;
      }
      if (z + 1 < Z && cells[cur + X] && !comp[cur + X]) {
        comp[cur + X] = cid;
        q[tail++] = cur + X;
      }
      if (y > 0 && cells[cur - S] && !comp[cur - S]) {
        comp[cur - S] = cid;
        q[tail++] = cur - S;
      }
      if (y + 1 < Y && cells[cur + S] && !comp[cur + S]) {
        comp[cur + S] = cid;
        q[tail++] = cur + S;
      }
    }
    if (tail > bestCount) {
      bestCount = tail;
      bestId = cid;
    }
  }

  if (cid > 1) {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] && comp[i] !== bestId) {
        cells[i] = 0;
      }
    }
  }
}

function finishSubmergedPart2Flora(id, g, ctx, originY) {
  const h = finish(id, g, ctx);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + originY).toFixed(5);
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + originY).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + originY).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

function sweepOrganic(g, pts, color, mat = 1) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.65));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const rx = Math.max(0.95, a[3] + (b[3] - a[3]) * t);
      const ry = a[4] !== undefined ? Math.max(0.95, a[4] + ((b[4] ?? b[3]) - a[4]) * t) : rx;
      const rz = a[5] !== undefined ? Math.max(0.95, a[5] + ((b[5] ?? b[3]) - a[5]) * t) : rx;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        rx,
        ry,
        rz,
        color,
        mat
      );
    }
  }
}

function stampVaneBlade(g, p0, p1, p2, colFill, colEdge, rad = 1.05) {
  const d = Math.max(
    Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]),
    Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]),
    Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2])
  );
  const steps = Math.max(5, Math.ceil(d * 1.7));
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    for (let j = 0; j <= steps - i; j += 1) {
      const v = j / steps;
      const w = 1 - u - v;
      const edge = i <= 1 || j <= 1 || i + j >= steps - 1;
      g.ellipsoid(
        p0[0] * w + p1[0] * u + p2[0] * v,
        p0[1] * w + p1[1] * u + p2[1] * v,
        p0[2] * w + p1[2] * u + p2[2] * v,
        rad,
        rad,
        rad,
        edge ? colEdge : colFill
      );
    }
  }
}

/* ============================================================================
 * 1. `c1_flora_highland_barley_sheaf_patch` (高地黑麦穗丛 — `0.019m`)
 * ========================================================================== */

function buildHighlandBarleySheafPatch(id, ctx) {
  const g = grid(72, 64, 62, 0.019);
  const cx = 36;
  const cz = 31;

  strand(g, [[11, 3, 18], [25, 4, 29], [39, 3, 23]], P.loamRich, 4.2);
  strand(g, [[31, 3, 41], [42, 4, 42], [48, 4, 35], [60, 3, 43]], P.loamDark, 4.2);
  strand(g, [[25, 3, 29], [34, 4, 39], [48, 3, 35]], P.mossDeep, 3.8);
  g.box(12, 0, 15, 20, 6, 22, P.stoneMid);
  g.box(52, 0, 38, 60, 6, 45, P.stoneMid);

  const sheaves = [
    [cx - 11, cz - 2, 54],
    [cx + 12, cz + 4, 50],
  ];
  for (const [sx, sz, topY] of sheaves) {
    sweepOrganic(
      g,
      [
        [sx, 3, sz, 9.5, 4, 9.5],
        [sx, 20, sz, 5.4, 5, 5.4],
        [sx, 34, sz, 8.2, 6, 8.2],
      ],
      (x, y, z) => (((x + z) % 3 === 0) ? P.barleyCulm(x, y, z) : P.barleyGold(x, y, z))
    );
    g.ellipsoid(sx, 20, sz, 6.4, 2.4, 6.4, P.strawTie);

    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      const ex = sx + Math.cos(a) * 11;
      const ez = sz + Math.sin(a) * 11;
      const ey = topY - (i % 3) * 3;
      strand(
        g,
        [
          [sx + Math.cos(a) * 4, 32, sz + Math.sin(a) * 4],
          [sx + Math.cos(a) * 8, ey - 4, sz + Math.sin(a) * 8],
          [ex, ey - 7, ez],
        ],
        P.barleyGold,
        2.1
      );
      strand(g, [[ex, ey - 7, ez], [ex + Math.cos(a) * 3, ey - 2, ez + Math.sin(a) * 3]], P.barleyAwn, 1.1);
    }
    strand(g, [[sx, 33, sz], [sx, topY + 3, sz]], P.barleyGold, 2.4);
  }

  for (let k = 0; k < 7; k += 1) {
    const bx = cx - 4 + k * 3;
    const bz = cz + 12 - (k % 2) * 4;
    const bh = 36 + (k % 3) * 4;
    strand(g, [[bx, 3, bz], [bx + (k % 2 ? 2 : -2), bh - 8, bz + 2]], P.barleyCulm, 1.3);
    strand(g, [[bx + (k % 2 ? 2 : -2), bh - 8, bz + 2], [bx + (k % 2 ? 4 : -3), bh, bz + 4]], P.barleyAwn, 1.7);
    strand(g, [[bx, 4, bz], [bx - 2, 13, bz + 3]], P.reedBright, 1.1);
  }

  pruneSingleComponent(g);
  _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y <= 6 && Math.abs(r - b) < 22 && Math.abs(r - gr) < 22) return 'stone';
    if (y <= 10 && r < 105 && gr < 80 && b < 65) return 'soil';
    return 'foliage';
  });
  return finish(id, g, ctx);
}

/* ============================================================================
 * 2. `c1_flora_apothecary_sage_herb_bed` (百草药圃鼠尾草苗床 — `0.018m`)
 * ========================================================================== */

function buildApothecarySageHerbBed(id, ctx) {
  const g = grid(76, 52, 60, 0.018);

  g.box(5, 0, 6, 70, 3, 53, P.stoneMid);
  g.box(8, 2, 9, 67, 14, 50, P.oakTimber);
  for (const [px, pz] of [[7, 8], [66, 8], [7, 49], [66, 49]]) {
    g.box(px, 0, pz, px + 3, 17, pz + 3, P.oakDark);
  }
  g.box(11, 3, 12, 64, 13, 47, (x, y, z) =>
    (z === 29 || z === 30) ? P.loamDark(x, y, z) : P.loamRich(x, y, z)
  );

  const mounds = [
    [23, 21, true],
    [52, 21, false],
    [23, 38, false],
    [52, 38, true],
  ];
  for (const [mx, mz, isSage] of mounds) {
    const leafA = isSage ? P.sageLeaf : P.rosemaryGreen;
    const leafB = isSage ? P.sageSilver : P.mossBright;
    g.ellipsoid(mx, 18, mz, 11, 7, 8.5, (x, y, z) =>
      y > 20 || ((x + z) % 4 === 0) ? leafB(x, y, z) : leafA(x, y, z)
    );
    const spikes = [
      [0, 0, 46],
      [-4, -2, 41],
      [4, 2, 42],
      [-3, 3, 38],
      [3, -3, 39],
    ];
    for (const [dx, dz, topY] of spikes) {
      strand(g, [[mx + dx * 0.5, 16, mz + dz * 0.5], [mx + dx, 27, mz + dz]], P.reedStem, 1.2);
      sweepOrganic(
        g,
        [
          [mx + dx, 27, mz + dz, 2.3, 2.0, 2.3],
          [mx + dx * 1.15, topY, mz + dz * 1.15, 1.2, 1.6, 1.2],
        ],
        (x, y, z) => (y > topY - 5 ? P.sageLavender(x, y, z) : P.sageViolet(x, y, z))
      );
    }
  }

  pruneSingleComponent(g);
  _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y <= 4 && Math.abs(r - b) < 22 && Math.abs(r - gr) < 22) return 'stone';
    if (y <= 17 && (x <= 10 || x >= 65 || z <= 11 || z >= 48) && r > gr + 12 && b < 85) return 'timber';
    if (y <= 14 && r < 115 && gr < 85 && b < 70) return 'soil';
    return 'foliage';
  });
  return finish(id, g, ctx);
}

/* ============================================================================
 * Shared Submerged Asymmetric Root Flare Helper (Zero Coaster Base Disk!)
 * ========================================================================== */

function sculptSubmergedRootFlares(g, cx, cz, collarY, rootSpecs, barkMat, darkBarkMat, mossMat) {
  for (let i = 0; i < rootSpecs.length; i += 1) {
    const [a, reach, tipY] = rootSpecs[i];
    const sway = (i % 2 === 0 ? 1 : -1) * 3.2;
    const pt = (r, y, lat = 0) => [
      cx + r * Math.cos(a) - lat * Math.sin(a),
      y,
      cz + r * Math.sin(a) + lat * Math.cos(a),
    ];
    strand(
      g,
      [
        pt(reach, tipY, sway),
        pt(reach * 0.56, Math.max(4, collarY - 3), sway * 0.45),
        pt(8, collarY + 7, 0),
        pt(2, collarY + 18, 0),
      ],
      i % 2 === 0 ? barkMat : darkBarkMat,
      2.6
    );
    if (mossMat && i % 3 === 0) {
      const [mx, , mz] = pt(reach * 0.48, collarY - 1, sway * 0.3);
      g.ellipsoid(mx, collarY - 1, mz, 3.0, 1.6, 2.8, mossMat);
    }
  }
}

/* ============================================================================
 * 3. `c5_flr_autumn_crimson_maple_tree` (深秋绯红错层古枫树 - `0.036m`, `originY = -0.36m`)
 * ========================================================================== */

function buildC5AutumnCrimsonMapleTree(id, ctx) {
  const g = grid(126, 132, 122, 0.036);
  const cx = 63;
  const cz = 61;

  sculptSubmergedRootFlares(
    g,
    cx,
    cz,
    10,
    [
      [0.2, 29, 0],
      [1.06, 22, 1],
      [1.94, 31, 0],
      [2.82, 19, 2],
      [3.7, 28, 0],
      [4.58, 22, 1],
      [5.44, 27, 0],
    ],
    P.mapleBark,
    P.oakDark,
    P.mossMid
  );
  // Single angular mossy forest crag block wedged into one root cleft (zero circular base disk)
  g.box(cx - 17, 4, cz - 14, cx - 8, 13, cz - 6, P.stoneDark);
  g.box(cx - 16, 13, cz - 13, cx - 10, 15, cz - 8, P.mossBright);

  // Twin counter-curving ancient maple trunks with broad asymmetric fork
  strand(
    g,
    [
      [cx, 5, cz],
      [cx - 6, 28, cz + 3],
      [cx - 13, 54, cz - 3],
      [cx - 8, 82, cz + 3],
      [cx - 12, 104, cz - 2],
    ],
    P.mapleBark,
    5.2
  );
  strand(
    g,
    [
      [cx + 2, 18, cz - 1],
      [cx + 11, 42, cz + 4],
      [cx + 16, 68, cz - 4],
      [cx + 9, 94, cz + 2],
      [cx + 5, 114, cz - 1],
    ],
    P.oakDark,
    4.3
  );

  // Plump 3D rounded/vertical maple leaf clusters (ry ~ rx, zero flat horizontal pancakes!)
  const mapleHex = [0x591218, 0x7a181f, 0xa32020, 0xc92e22, 0xe14924, 0xee7322, 0xf49d2a, 0xf8c63a];
  const boughs = [
    [-11, 46, -2, -27, 52, -11, -43, 50, -18, 9.6, 8.8, 9.2, 0],
    [12, 44, 4, 28, 50, 15, 43, 49, 23, 9.8, 8.8, 9.4, 0],
    [-12, 54, -3, -25, 62, 15, -38, 65, 30, 9.4, 8.6, 9.6, 1],
    [14, 56, 1, 27, 62, -16, 39, 60, -32, 9.4, 8.6, 9.4, 1],
    [-10, 68, 1, -26, 76, 4, -40, 79, 9, 9.8, 9.0, 9.2, 1],
    [15, 68, -3, 30, 75, -6, 42, 78, -11, 9.6, 8.8, 9.2, 1],
    [-9, 76, 2, -17, 85, -20, -25, 89, -37, 9.2, 8.6, 9.6, 2],
    [12, 78, -1, 20, 87, 19, 28, 91, 36, 9.4, 8.8, 9.4, 2],
    [-11, 88, 1, -24, 97, -11, -33, 101, -20, 9.2, 8.8, 9.0, 2],
    [10, 90, 1, 24, 99, 11, 32, 103, 19, 9.4, 8.8, 9.2, 2],
    [-12, 100, -1, -20, 109, 10, -25, 114, 18, 9.4, 9.0, 9.2, 3],
    [7, 102, 0, 16, 111, -11, 22, 116, -19, 9.2, 8.8, 9.0, 3],
    [5, 112, -1, 6, 120, 3, 4, 124, 5, 10.4, 9.4, 10.0, 4],
  ];

  for (const [idx, [sx, sy, sz, mx, my, mz, tx, ty, tz, rx, ry, rz, bias]] of boughs.entries()) {
    strand(
      g,
      [[cx + sx, sy, cz + sz], [cx + mx, my, cz + mz], [cx + tx, ty, cz + tz]],
      idx % 2 === 0 ? P.mapleBark : P.oakDark,
      2.1
    );
    const offsets = idx % 2 === 0
      ? [[0, 0, 0, 0.96], [-5, 5, 4, 0.74], [4, -4, -5, 0.68]]
      : [[0, 0, 0, 0.96], [5, 5, -4, 0.75]];
    for (const [ox, oy, oz, sc] of offsets) {
      const lx = cx + tx + ox;
      const ly = ty + oy;
      const lz = cz + tz + oz;
      g.ellipsoid(lx, ly, lz, rx * sc, ry * sc, rz * sc, (u, v, w) => {
        const patch = (Math.floor(u / 6) + Math.floor(w / 6) + Math.floor(v / 4)) % 3;
        const grad = Math.floor((v - (ly - ry * sc)) / Math.max(2.4, ry * sc * 0.38));
        const ti = Math.max(0, Math.min(7, grad + bias + patch - 1));
        return mapleHex[ti];
      });
    }
  }

  pruneSingleComponent(g);
  return finishSubmergedPart2Flora(id, g, ctx, -0.36);
}

/* ============================================================================
 * 4. `c5_flr_golden_ginkgo_fan_canopy` (金秋黄叶银杏乔木 - `0.037m`, `originY = -0.37m`)
 * Street-tree aligned: centered trunk & preserved ~4.2m horizontal crown width for FixedHubSitePlans.
 * ========================================================================== */

function buildC5GoldenGinkgoFanCanopy(id, ctx) {
  const g = grid(124, 136, 120, 0.037);
  const cx = 62;
  const cz = 60;

  // Compact deep flaring ginkgo roots fitting cleanly inside 1.9m street planter curbs (minY = -0.37m, zero base disk!)
  sculptSubmergedRootFlares(
    g,
    cx,
    cz,
    10,
    [
      [0.15, 22, 0],
      [1.04, 18, 1],
      [1.92, 24, 0],
      [2.8, 17, 2],
      [3.68, 23, 0],
      [4.56, 19, 1],
      [5.42, 22, 0],
    ],
    P.ginkgoBark,
    P.oakDark,
    P.mossMid
  );
  g.box(cx + 7, 4, cz - 12, cx + 14, 11, cz - 6, P.stoneMid);

  // Centered ancient ginkgo trunk with subtle natural bends & mid-crown ascending fork
  strand(
    g,
    [
      [cx, 5, cz],
      [cx + 2, 34, cz - 2],
      [cx - 2, 68, cz + 2],
      [cx + 1, 102, cz - 1],
      [cx, 122, cz],
    ],
    P.ginkgoBark,
    5.5
  );
  strand(g, [[cx + 1, 24, cz - 1], [cx + 9, 46, cz + 4], [cx + 13, 66, cz + 6]], P.ginkgoBark, 3.6);
  strand(g, [[cx - 1, 28, cz + 1], [cx - 9, 50, cz - 4], [cx - 13, 70, cz - 6]], P.oakDark, 3.4);

  const ginkgoHex = [0x804d0b, 0xa66710, 0xc98514, 0xe3a61c, 0xf5c227, 0xfad74b, 0xfee978];
  const boughs = [
    [9, 46, 4, 24, 55, 14, 39, 60, 22, 10.2, 9.2, 10.0, 0],
    [-9, 48, -4, -24, 57, -14, -39, 62, -22, 10.2, 9.2, 10.0, 0],
    [-2, 52, 2, -20, 61, 19, -34, 66, 33, 10.0, 9.0, 10.2, 1],
    [2, 54, -2, 21, 63, -19, 35, 68, -33, 10.0, 9.0, 10.2, 1],
    [11, 64, 5, 28, 74, -4, 42, 80, -10, 10.4, 9.4, 9.8, 1],
    [-11, 66, -5, -28, 76, 5, -42, 82, 11, 10.4, 9.4, 9.8, 1],
    [1, 76, 2, 15, 88, 22, 26, 95, 34, 9.8, 9.0, 10.0, 2],
    [-1, 78, -2, -16, 90, -21, -26, 97, -33, 9.8, 9.0, 10.0, 2],
    [2, 90, -1, 20, 102, 10, 29, 109, 16, 9.6, 9.0, 9.4, 2],
    [-2, 92, 1, -20, 104, -10, -29, 111, -16, 9.6, 9.0, 9.4, 2],
    [1, 106, 0, 8, 117, -7, 11, 123, -10, 10.2, 9.6, 10.0, 3],
    [0, 110, 0, -6, 120, 6, -8, 126, 8, 10.6, 9.8, 10.4, 3],
  ];

  for (const [idx, [sx, sy, sz, mx, my, mz, tx, ty, tz, rx, ry, rz, bias]] of boughs.entries()) {
    strand(
      g,
      [[cx + sx, sy, cz + sz], [cx + mx, my, cz + mz], [cx + tx, ty, cz + tz]],
      P.ginkgoBark,
      2.2
    );
    const sub = idx % 2 === 0 ? [[0, 0, 0, 0.96], [-4, 5, 4, 0.72]] : [[0, 0, 0, 0.96], [4, 5, -4, 0.72]];
    for (const [ox, oy, oz, sc] of sub) {
      const lx = cx + tx + ox;
      const ly = ty + oy;
      const lz = cz + tz + oz;
      g.ellipsoid(lx, ly, lz, rx * sc, ry * sc, rz * sc, (u, v, w) => {
        const patch = (Math.floor(u / 6) + Math.floor(w / 6) + Math.floor(v / 4)) % 3;
        const grad = Math.floor((v - (ly - ry * sc)) / Math.max(2.5, ry * sc * 0.4));
        const ti = Math.max(0, Math.min(6, grad + bias + patch - 1));
        return ginkgoHex[ti];
      });
    }
  }

  pruneSingleComponent(g);
  return finishSubmergedPart2Flora(id, g, ctx, -0.37);
}

/* ============================================================================
 * 5. `c5_flr_spring_blossom_cherry_tree` (春樱粉白繁花曲干树 - `0.035m`, `originY = -0.385m`)
 * Twin-trunk streamside weeping sakura distinctly differentiated from exemplar `c1_flora_`!
 * ========================================================================== */

function buildC5SpringBlossomCherryTree(id, ctx) {
  const g = grid(122, 132, 118, 0.035);
  const cx = 61;
  const cz = 59;

  sculptSubmergedRootFlares(
    g,
    cx,
    cz,
    11,
    [
      [0.24, 27, 0],
      [1.12, 20, 1],
      [1.98, 29, 0],
      [2.86, 18, 2],
      [3.74, 26, 0],
      [4.64, 21, 1],
      [5.48, 25, 0],
    ],
    P.sakuraBark,
    P.oakDark,
    P.mossMid
  );
  g.box(cx + 9, 4, cz + 8, cx + 18, 13, cz + 16, P.stoneMid);
  g.box(cx + 10, 13, cz + 9, cx + 16, 14, cz + 14, 0xf8a5c6);

  // Twin counter-arching streamside sakura trunks diverging low above the root collar
  strand(
    g,
    [[cx - 1, 6, cz], [cx - 14, 36, cz + 5], [cx - 22, 68, cz + 7], [cx - 15, 98, cz + 3]],
    P.sakuraBark,
    4.6
  );
  strand(
    g,
    [[cx + 2, 6, cz], [cx + 15, 34, cz - 5], [cx + 23, 64, cz - 7], [cx + 16, 94, cz - 3]],
    P.sakuraBark,
    4.2
  );

  const sakuraHex = [0x9e2152, 0xc4356c, 0xe3568c, 0xf27da9, 0xf8a5c6, 0xfcd0e3, 0xfff2f7];
  const boughs = [
    [-15, 42, 5, -29, 49, 13, -41, 48, 19, 10.2, 8.8, 9.8, 0],
    [-19, 56, 6, -29, 63, -10, -37, 62, -23, 9.8, 8.6, 9.8, 1],
    [-21, 72, 7, -15, 81, 22, -9, 84, 35, 10.0, 8.8, 10.0, 1],
    [-18, 86, 5, -28, 96, -4, -33, 101, -11, 9.6, 8.8, 9.4, 2],
    [-15, 98, 3, -12, 110, 2, -10, 117, 1, 11.0, 9.4, 10.6, 3],
    [16, 40, -5, 30, 47, -12, 41, 46, -18, 10.2, 8.8, 9.8, 0],
    [20, 54, -6, 30, 61, 11, 37, 60, 24, 9.8, 8.6, 9.8, 1],
    [22, 68, -7, 15, 78, -22, 9, 81, -35, 10.0, 8.8, 10.0, 1],
    [19, 82, -5, 29, 92, 5, 34, 97, 12, 9.6, 8.8, 9.4, 2],
    [16, 94, -3, 13, 106, -2, 11, 113, -1, 10.8, 9.2, 10.4, 3],
  ];

  for (const [idx, [sx, sy, sz, mx, my, mz, tx, ty, tz, rx, ry, rz, bias]] of boughs.entries()) {
    strand(g, [[cx + sx, sy, cz + sz], [cx + mx, my, cz + mz], [cx + tx, ty, cz + tz]], P.sakuraBark, 2.2);
    const sub = [[0, 0, 0, 0.98], [idx % 2 === 0 ? -5 : 5, 4, idx % 3 === 0 ? 4 : -4, 0.72]];
    for (const [ox, oy, oz, sc] of sub) {
      const lx = cx + tx + ox;
      const ly = ty + oy;
      const lz = cz + tz + oz;
      g.ellipsoid(lx, ly, lz, rx * sc, ry * sc, rz * sc, (u, v, w) => {
        const patch = (Math.floor(u / 6) + Math.floor(w / 6) + Math.floor(v / 4)) % 3;
        const grad = Math.floor((v - (ly - ry * sc)) / Math.max(2.4, ry * sc * 0.4));
        const ti = Math.max(0, Math.min(6, grad + bias + patch - 1));
        return sakuraHex[ti];
      });
    }
    // Graceful weeping blossom strands beneath outer sakura boughs
    if (idx % 2 === 0) {
      strand(
        g,
        [[cx + tx + 3, ty - 2, cz + tz - 2], [cx + tx + 3, ty - 13, cz + tz - 2]],
        0xf8a5c6,
        1.4
      );
    }
  }

  pruneSingleComponent(g);
  return finishSubmergedPart2Flora(id, g, ctx, -0.385);
}

/* ============================================================================
 * 6. `c5_flr_winter_rime_snow_spruce` (寒冬覆雪雾凇塔松 - `0.036m`, `originY = -0.36m`)
 * ========================================================================== */

function buildC5WinterRimeSnowSpruce(id, ctx) {
  const g = grid(116, 138, 116, 0.036);
  const cx = 58;
  const cz = 58;

  // 7 asymmetric flaring alpine spruce anchor roots plunging to y = 0..2 (minY = -0.36m, zero snow coaster disk!)
  sculptSubmergedRootFlares(
    g,
    cx,
    cz,
    10,
    [
      [0.18, 29, 0],
      [1.08, 22, 1],
      [1.96, 31, 0],
      [2.88, 20, 2],
      [3.76, 28, 0],
      [4.66, 22, 1],
      [5.5, 27, 0],
    ],
    P.spruceBark,
    P.oakDark,
    null
  );
  g.box(cx - 17, 4, cz + 8, cx - 9, 12, cz + 16, P.stoneDark);
  g.box(cx - 16, 12, cz + 9, cx - 10, 14, cz + 15, 0xf7fbff);

  strand(
    g,
    [[cx, 5, cz], [cx - 3, 42, cz + 2], [cx + 2, 84, cz - 2], [cx - 1, 116, cz + 1], [cx, 131, cz]],
    P.spruceBark,
    4.9
  );
  strand(g, [[cx - 2, 22, cz + 1], [cx - 10, 38, cz - 5]], P.spruceBark, 3.0);

  const spruceHex = [0x122e23, 0x1c4535, 0x295e48, 0x8fd2f0, 0xd6e4f0, 0xeaf3fa, 0xf7fbff];
  const whorls = [
    [32, 46, 6, 8.2, 6.8],
    [53, 38, 5, 7.8, 6.4],
    [73, 31, 5, 7.2, 6.0],
    [92, 23, 4, 6.6, 5.6],
    [109, 15, 4, 5.8, 5.0],
  ];
  for (let w = 0; w < whorls.length; w += 1) {
    const [wy, reach, cnt, padR, padY] = whorls[w];
    for (let i = 0; i < cnt; i += 1) {
      const a = (i / cnt) * Math.PI * 2 + w * 0.54 + (i % 2) * 0.12;
      const rLocal = reach - (i % 2) * 3;
      const yLocal = wy + ((i % 3) - 1) * 2;
      const mx = cx + Math.cos(a) * (rLocal * 0.52);
      const mz = cz + Math.sin(a) * (rLocal * 0.52);
      const tx = cx + Math.cos(a) * rLocal;
      const tz = cz + Math.sin(a) * rLocal;
      strand(g, [[cx, yLocal + 3, cz], [mx, yLocal - 1, mz], [tx, yLocal - 5, tz]], P.spruceBark, 1.9);

      for (const [fx, fy, fz, sc] of [[mx, yLocal, mz, 0.82], [tx, yLocal - 3, tz, 1.0]]) {
        const rx = padR * sc;
        const ry = padY * sc;
        g.ellipsoid(fx, fy, fz, rx, ry, rx, (x, y, z) => {
          const patch = (Math.floor(x / 7) + Math.floor(z / 7)) % 2;
          const rel = (y - fy) / ry;
          if (rel > 0.34) return spruceHex[6];
          if (rel > 0.1) return spruceHex[4 + patch];
          if (rel > -0.08) return spruceHex[3];
          return rel < -0.3 ? spruceHex[0] : spruceHex[1 + patch];
        });
      }
      if (w < 4 && (i & 1) === 0) {
        strand(g, [[tx, yLocal - 6, tz], [tx, yLocal - 12, tz]], 0x8fd2f0, 1.1);
      }
    }
  }
  g.ellipsoid(cx, 124, cz, 7.2, 7.2, 7.2, (x, y) => (y > 125 ? 0xf7fbff : 0x265943));
  g.ellipsoid(cx, 131, cz, 4.4, 5.2, 4.4, 0xf7fbff);

  pruneSingleComponent(g);
  return finishSubmergedPart2Flora(id, g, ctx, -0.36);
}

/* ============================================================================
 * 7. `c5_flr_mossy_buttress_ancient_stump` (盘根露根青苔老树桩 - `0.020m`, `originY = -0.26m`)
 * ========================================================================== */

function buildMossyButtressAncientStump(id, ctx) {
  const g = grid(78, 64, 76, 0.02);
  const cx = 39;
  const cz = 38;

  // 7 asymmetric radiating plank buttress roots plunging to y = 0..2 (minY = -0.26m <= -0.25m, zero base coaster disk!)
  const buttresses = [
    [0.16, 33, 0],
    [1.04, 24, 1],
    [1.9, 34, 0],
    [2.82, 22, 2],
    [3.7, 32, 0],
    [4.56, 25, 1],
    [5.44, 30, 0],
  ];
  for (let i = 0; i < buttresses.length; i += 1) {
    const [a, reach, tipY] = buttresses[i];
    const bend = (i % 2 === 0 ? 1 : -1) * 3.0;
    const pt = (r, y, lat = 0) => [
      cx + r * Math.cos(a) - lat * Math.sin(a),
      y,
      cz + r * Math.sin(a) + lat * Math.cos(a),
    ];
    const [tx, ty, tz] = pt(reach, tipY, bend);
    const [mx, my, mz] = pt(reach * 0.6, 13, bend * 0.5);
    const [ix, iy, iz] = pt(13, 27, 0);
    sweepOrganic(
      g,
      [
        [tx, ty, tz, 2.3, 2.2, 2.3],
        [mx, my, mz, 3.8, 5.2, 3.8],
        [ix, iy, iz, 5.2, 7.2, 5.2],
      ],
      i % 2 === 0 ? P.oakDark : P.oakTimber
    );
    if (i % 2 === 0) {
      g.ellipsoid(mx, my + 4, mz, 3.6, 2.0, 3.4, P.mossMid);
    }
  }
  // Angular mossy stone & shattered root-wood chunk wedged into one root bay
  g.box(cx + 8, 6, cz - 21, cx + 16, 15, cz - 13, P.stoneMid);
  strand(g, [[cx - 14, 14, cz + 10], [cx - 25, 11, cz + 19]], P.rottenHeart, 2.4);

  // Fluted ancient oak stump barrel & hollowed heartwood crown (y = 11..42)
  sweepOrganic(g, [[cx, 13, cz, 16.5, 7, 16.5], [cx, 39, cz, 14.5, 6, 14.5]], P.oakTimber);
  g.ellipsoid(cx, 41, cz, 13.2, 2.6, 13.2, P.stumpEndgrain);
  g.clearBox(cx - 6, 36, cz - 6, cx + 5, 44, cz + 5);
  g.ellipsoid(cx - 1, 35, cz - 1, 6.5, 2.2, 6.5, P.rottenHeart);

  // Jagged lightning-snapped timber spires on west rim (y -> 59)
  sweepOrganic(g, [[cx - 12, 39, cz - 4, 3.6, 4, 3.6], [cx - 13, 58, cz - 3, 1.6, 3, 1.6]], P.oakTimber);
  sweepOrganic(g, [[cx - 9, 39, cz + 6, 3.0, 3, 3.0], [cx - 10, 51, cz + 7, 1.5, 2.5, 1.5]], P.stumpEndgrain);

  // Lush moss cushion & woodland fern fronds sprouting from east rim
  g.ellipsoid(cx + 8, 42, cz + 5, 9.2, 4.2, 8.4, (x, y, z) =>
    y > 44 ? P.mossBright(x, y, z) : P.mossMid(x, y, z)
  );
  for (const [fx, fz] of [[16, 8], [12, 16], [18, -4]]) {
    stampVaneBlade(g, [cx + 8, 43, cz + 5], [cx + fx, 53, cz + fz], [cx + fx + 3, 47, cz + fz + 2], P.mossBright, P.reedBright, 1.0);
  }

  // Bracket & cluster fungi clinging directly onto the flaring buttress flanks
  for (const [mx, my, mz, mr] of [
    [cx - 16, 20, cz + 11, 5.0],
    [cx - 21, 16, cz + 15, 3.8],
    [cx + 15, 19, cz - 12, 4.6],
  ]) {
    strand(g, [[cx + (mx - cx) * 0.65, my - 3, cz + (mz - cz) * 0.65], [mx, my, mz]], P.fungusCream, 1.8);
    g.ellipsoid(mx, my + 2, mz, mr, 2.4, mr, (x, y, z) =>
      y > my + 2.5 ? P.fungusRust(x, y, z) : P.fungusOrange(x, y, z)
    );
  }

  pruneSingleComponent(g);
  return finishSubmergedPart2Flora(id, g, ctx, -0.26);
}

/* ============================================================================
 * 8. `c5_flr_hollow_fallen_log_bracket_fungi` (森林空心倒木与层叠云芝菌簇 — `0.022m`)
 * ========================================================================== */

function buildHollowFallenLogBracketFungi(id, ctx) {
  const g = grid(88, 46, 54, 0.022);
  const cz = 27;

  g.ellipsoid(44, 2, cz, 38, 4, 21, (x, y, z) =>
    y <= 1 ? P.loamDark(x, y, z) : P.mossDeep(x, y, z)
  );

  sweepOrganic(
    g,
    [
      [10, 14, cz, 5, 13, 13],
      [44, 15, cz - 1, 6, 13.5, 13.5],
      [78, 14, cz + 1, 5, 12.5, 12.5],
    ],
    P.oakDark
  );
  sweepOrganic(
    g,
    [
      [9, 14, cz, 5, 10.5, 10.5],
      [44, 15, cz - 1, 6, 11, 11],
      [79, 14, cz + 1, 5, 10, 10],
    ],
    P.rottenHeart
  );
  g.clearBox(6, 9, cz - 7, 82, 20, cz + 7);

  g.ellipsoid(42, 28, cz - 1, 24, 3.6, 8, (x, y, z) =>
    y > 29 ? P.mossBright(x, y, z) : P.mossMid(x, y, z)
  );
  strand(g, [[56, 26, cz], [60, 38, cz - 2], [63, 42, cz - 1]], P.oakTimber, 1.8);
  stampVaneBlade(g, [60, 38, cz - 2], [67, 43, cz + 4], [65, 39, cz + 6], P.mossBright, P.reedBright, 1.0);
  stampVaneBlade(g, [60, 38, cz - 2], [54, 42, cz - 7], [56, 38, cz - 8], P.mossBright, P.reedBright, 1.0);

  const brackets = [
    [22, 16, cz + 13, 6.5],
    [32, 13, cz + 13, 7.5],
    [35, 18, cz + 12, 5.5],
    [50, 15, cz + 13, 7.0],
    [64, 12, cz + 13, 6.0],
    [28, 15, cz - 14, 7.0],
    [44, 12, cz - 15, 7.5],
    [58, 16, cz - 14, 6.0],
  ];
  for (const [fx, fy, fz, fr] of brackets) {
    g.ellipsoid(fx, fy, fz, fr, 1.8, 4.8, (x, y, z) => {
      const dist = Math.hypot((x - fx) / fr, (z - fz) / 4.8);
      if (dist > 0.76) return P.fungusCream(x, y, z);
      return dist > 0.42 ? P.fungusOrange(x, y, z) : P.fungusRust(x, y, z);
    });
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 9. `c5_flr_streamside_cattail_reed_bed` (溪边香蒲棒与摇曳芦苇群 - `0.022m`)
 * Zero circular coaster disk: irregular forked streamside rhizome & multi-clump peat tussocks!
 * ========================================================================== */

function buildStreamsideCattailReedBed(id, ctx) {
  const g = grid(68, 78, 62, 0.022);
  const cx = 34;
  const cz = 31;

  // Irregular Y/S-forked streamside peat-mud rhizome & 3 unequal root tussocks (zero circular mud pad!)
  const clumps = [
    [20, 21],
    [35, 31],
    [49, 41],
    [25, 42],
  ];
  strand(g, [[15, 2, 18], [22, 4, 22], [35, 5, 31], [49, 4, 41], [54, 2, 45]], P.pondMud, 3.6);
  strand(g, [[35, 4, 31], [25, 4, 42], [19, 2, 47]], P.mossDeep, 3.2);
  strand(g, [[35, 4, 31], [45, 3, 21]], P.pondMud, 2.8);
  for (const [idx, [tx, tz]] of clumps.entries()) {
    g.ellipsoid(tx, 4, tz, 6.2 - idx * 0.4, 3.4, 5.4, (x, y, z) =>
      y <= 2 ? P.pondMud(x, y, z) : P.mossDeep(x, y, z)
    );
  }
  // Asymmetric creek bank stones wedged beside the rhizome forks
  g.box(41, 0, 17, 49, 6, 24, P.stoneMid);
  g.box(14, 0, 24, 20, 5, 30, P.stoneLight);

  // Staggered multi-clump cattail stalks with velvety brown spikes & pale seed-down tips
  const cattails = [
    [34, 30, 73, -2, 1],
    [37, 33, 68, 3, 2],
    [21, 22, 65, -4, -2],
    [23, 20, 58, -2, -4],
    [48, 40, 62, 4, 3],
    [26, 41, 56, -3, 4],
    [44, 22, 52, 3, -3],
  ];
  for (const [sx, sz, sh, lx, lz] of cattails) {
    strand(g, [[sx, 3, sz], [sx + lx * 0.5, Math.round(sh * 0.5), sz + lz * 0.5], [sx + lx, sh - 15, sz + lz]], P.reedStem, 1.3);
    sweepOrganic(
      g,
      [
        [sx + lx, sh - 15, sz + lz, 2.4, 2.1, 2.4],
        [sx + lx * 1.15, sh - 3, sz + lz * 1.15, 2.3, 2.1, 2.3],
      ],
      P.cattailBrown
    );
    strand(g, [[sx + lx * 1.15, sh - 3, sz + lz * 1.15], [sx + lx * 1.25, sh + 2, sz + lz * 1.25]], P.reedPlume, 1.1);
  }

  // Nodding feathered reed panicles rising from the outer tussocks
  const reeds = [
    [18, 20, 66, -6, -3],
    [50, 42, 64, 6, 3],
    [24, 43, 59, -4, 5],
    [39, 28, 61, 4, -5],
  ];
  for (const [rx, rz, rh, dx, dz] of reeds) {
    strand(g, [[rx, 3, rz], [rx + dx * 0.5, rh - 14, rz + dz * 0.5]], P.reedBright, 1.2);
    stampVaneBlade(
      g,
      [rx + dx * 0.5, rh - 14, rz + dz * 0.5],
      [rx + dx, rh, rz + dz],
      [rx + dx + 3, rh - 6, rz + dz + 2],
      P.reedPlume,
      P.barleyAwn,
      1.1
    );
  }

  // Arching streamside sedge & reed blades anchored directly to the 4 irregular tussocks
  const bladeDirs = [0.2, 0.95, 1.7, 2.45, 3.2, 3.95, 4.7, 5.45, 0.55, 2.85, 4.3, 5.85];
  for (let b = 0; b < bladeDirs.length; b += 1) {
    const [bx, bz] = clumps[b % clumps.length];
    const a = bladeDirs[b];
    const reach = 13 + (b % 3) * 3;
    stampVaneBlade(
      g,
      [bx, 4, bz],
      [bx + Math.cos(a) * reach, 24 + (b % 4) * 5, bz + Math.sin(a) * reach],
      [bx + Math.cos(a + 0.24) * (reach + 2), 16 + (b % 3) * 4, bz + Math.sin(a + 0.24) * (reach + 2)],
      P.reedStem,
      P.reedBright,
      1.0
    );
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 10. `c5_flr_pond_lotus_leaf_bloom_patch` (浅水碧绿荷叶与盛放粉荷群 - `0.020m`)
 * Zero pond-water coaster disk: forked lotus-root rhizomes + scattered multi-height pads & blooms!
 * ========================================================================== */

function stampNotchedLotusPad(g, cx, cy, cz, rx, rz, cupH, notchAng, deepMat, brightMat, dew = false) {
  const irx = Math.ceil(rx) + 1;
  const irz = Math.ceil(rz) + 1;
  for (let dz = -irz; dz <= irz; dz += 1) {
    for (let dx = -irx; dx <= irx; dx += 1) {
      const nr = Math.hypot(dx / rx, dz / rz);
      if (nr > 1.0) continue;
      const ang = Math.atan2(dz, dx);
      let dAng = Math.abs(ang - notchAng);
      if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
      if (nr > 0.28 && dAng < 0.24) continue;
      const wave = Math.sin(ang * 5) * 0.45 * nr;
      const lift = Math.round(cupH * nr * nr + wave);
      const col = nr > 0.74 ? brightMat : deepMat;
      g.box(Math.round(cx + dx), Math.round(cy + lift), Math.round(cz + dz), Math.round(cx + dx), Math.round(cy + lift + 1), Math.round(cz + dz), col);
    }
  }
  if (dew) {
    g.ellipsoid(cx, cy + 2, cz, 1.8, 1.3, 1.8, P.dewCyan);
  }
}

function buildPondLotusLeafBloomPatch(id, ctx) {
  const g = grid(74, 62, 70, 0.02);
  const cx = 37;
  const cz = 35;

  // Branched Y/S-forked pond-bottom lotus-root rhizome stolons (y = 0..5, open water bays, zero circular coaster!)
  strand(g, [[15, 2, 20], [26, 3, 28], [cx, 3, cz], [49, 3, 41], [59, 2, 48]], P.pondMud, 2.8);
  strand(g, [[cx, 3, cz], [47, 3, 21], [54, 2, 16]], P.pondMud, 2.5);
  strand(g, [[27, 3, 29], [20, 3, 45], [16, 2, 51]], P.mossDeep, 2.5);
  // Segmented cream-tan lotus-root tubers & one angular mossy pond stone anchoring a rhizome bend
  for (const [rx, rz] of [[22, 25], [32, 32], [44, 38], [45, 23], [22, 42]]) {
    g.ellipsoid(rx, 3, rz, 3.8, 2.2, 3.0, P.fungusCream);
  }
  g.box(14, 0, 16, 22, 6, 23, P.stoneMid);

  // 3 scattered low water-skimming notched peltate lotus pads at staggered heights (y = 7..11, non-overlapping!)
  const lowPads = [
    [21, 8, 46, 10.5, 9.5, 1.6, 0.8, true],
    [52, 7, 18, 10.0, 9.2, 1.5, -2.1, false],
    [54, 10, 45, 9.6, 8.8, 1.6, 2.4, true],
  ];
  for (const [px, py, pz, prx, prz, cup, nAng, hasDew] of lowPads) {
    strand(g, [[cx + (px - cx) * 0.55, 3, cz + (pz - cz) * 0.55], [px, py + 1, pz]], P.lotusPadDeep, 1.4);
    stampNotchedLotusPad(g, px, py, pz, prx, prz, cup, nAng, P.lotusPadDeep, P.lotusPadBright, hasDew);
  }

  // 4 emergent multi-height umbrella lotus leaves on sinuous stems (y = 19, 27, 34, 40)
  const aerialPads = [
    [22, 19, 25, 11.0, 10.2, 2.6, -1.2],
    [49, 27, 35, 11.6, 10.8, 2.8, 0.5],
    [25, 34, 35, 10.6, 9.8, 2.6, 2.6],
    [40, 40, 21, 10.0, 9.4, 2.4, -0.4],
  ];
  for (const [px, py, pz, prx, prz, cup, nAng] of aerialPads) {
    const bx = Math.round(cx + (px - cx) * 0.45);
    const bz = Math.round(cz + (pz - cz) * 0.45);
    strand(
      g,
      [[bx, 3, bz], [Math.round((bx + px) * 0.5), Math.round(py * 0.55), Math.round((bz + pz) * 0.5)], [px, py + 1, pz]],
      P.lotusPadDeep,
      1.5
    );
    stampNotchedLotusPad(g, px, py, pz, prx, prz, cup, nAng, P.lotusPadDeep, P.lotusPadBright, false);
  }

  // Primary full-bloom sacred pink lotus (y = 47) + secondary lower bloom (y = 37) + tall pointed rose bud (y = 55)
  const blooms = [
    [35, 46, 38, 9.5, 8],
    [44, 36, 48, 7.6, 7],
  ];
  for (const [bx, by, bz, petalR, cnt] of blooms) {
    strand(g, [[cx + (bx - cx) * 0.4, 3, cz + (bz - cz) * 0.4], [bx, by + 1, bz]], P.reedStem, 1.5);
    for (let p = 0; p < cnt; p += 1) {
      const a = (p / cnt) * Math.PI * 2 + by * 0.1;
      stampVaneBlade(
        g,
        [bx, by, bz],
        [bx + Math.cos(a) * petalR, by + 6, bz + Math.sin(a) * petalR],
        [bx + Math.cos(a + 0.42) * (petalR * 0.8), by + 3, bz + Math.sin(a + 0.42) * (petalR * 0.8)],
        P.lotusPetalPale,
        P.lotusPetalRose,
        1.05
      );
    }
    g.ellipsoid(bx, by + 3, bz, 3.6, 2.8, 3.6, P.lotusPodGold);
  }

  // Pointed rose lotus bud rising to y = 57
  strand(g, [[cx + 2, 3, cz - 1], [cx + 6, 28, cz + 1], [cx + 8, 50, cz + 2]], P.reedStem, 1.4);
  sweepOrganic(
    g,
    [
      [cx + 8, 49, cz + 2, 3.4, 3.0, 3.4],
      [cx + 8, 57, cz + 2, 1.3, 2.0, 1.3],
    ],
    (x, y, z) => (y > 53 ? P.lotusPetalRose(x, y, z) : P.lotusPetalPale(x, y, z))
  );

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 11. `c5_flr_wisteria_vine_pergola_trellis` (紫藤垂花木格拱廊花架 — `0.025m`)
 * ========================================================================== */

function buildWisteriaVinePergolaTrellis(id, ctx) {
  const g = grid(84, 80, 58, 0.025);

  g.box(8, 0, 8, 75, 3, 49, (x, y, z) =>
    ((x % 11 === 0) || (z % 11 === 0)) ? P.mossMid(x, y, z) : P.stoneMid(x, y, z)
  );

  const posts = [
    [14, 13],
    [68, 13],
    [14, 43],
    [68, 43],
  ];
  for (const [px, pz] of posts) {
    g.box(px - 3, 2, pz - 3, px + 4, 8, pz + 4, P.stoneLight);
    g.box(px - 1, 8, pz - 1, px + 2, 60, pz + 2, P.oakDark);
    strand(g, [[px + 1, 48, pz + 1], [px + (px < 40 ? 9 : -9), 59, pz + 1]], P.oakTimber, 1.6);
  }

  g.box(6, 59, 12, 77, 62, 15, P.oakTimber);
  g.box(6, 59, 42, 77, 62, 45, P.oakTimber);
  for (let rx = 10; rx <= 73; rx += 9) {
    g.box(rx, 62, 5, rx + 2, 64, 52, P.oakTimber);
  }

  // Twisting primary wisteria trunks climbing posts and arching across rafters
  strand(g, [[17, 3, 15], [11, 24, 16], [17, 44, 12], [15, 64, 16], [42, 66, 29]], P.mapleBark, 2.4);
  strand(g, [[66, 3, 42], [72, 26, 40], [66, 46, 45], [68, 64, 41], [42, 66, 29]], P.mapleBark, 2.2);
  // Secondary woody vine runners weaving organically across the pergola top
  strand(g, [[15, 64, 16], [28, 65, 36], [46, 65, 42], [65, 64, 34]], P.mapleBark, 1.4);
  strand(g, [[68, 64, 41], [56, 65, 19], [36, 65, 14], [18, 64, 24]], P.mapleBark, 1.3);

  // Deterministic organic 3D foliage noise (zero thatch/checkerboard artifacts)
  const leafPalette = [0x1f471e, 0x2b5a27, 0x386e2e, 0x488234, 0x5a963c, 0x6ea647];
  const blossomPalette = [0x581c87, 0x7e22ce, 0xa855f7, 0xc084fc, 0xede0ff];
  const fHash = (x, y, z) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
    h = (h ^ (h >>> 13)) >>> 0;
    h = Math.imul(h, 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const leafTone = (x, y, z, localTop) => {
    const n =
      Math.sin(x * 0.37 + z * 0.31) * 0.38 +
      Math.cos(y * 0.43 - x * 0.29) * 0.32 +
      Math.sin(z * 0.51 + y * 0.27) * 0.3;
    const h = fHash(x, y, z);
    const v = localTop * 0.58 + n * 0.32 + h * 0.24;
    if (v > 0.78) return leafPalette[5];
    if (v > 0.58) return leafPalette[4];
    if (v > 0.38) return leafPalette[3];
    if (v > 0.18) return leafPalette[2];
    if (v > -0.05) return leafPalette[1];
    return leafPalette[0];
  };

  const addLeafCluster = (cx, cy, cz, rx, ry, rz, seed) => {
    const x0 = Math.max(2, Math.floor(cx - rx - 1));
    const x1 = Math.min(g.dimX - 3, Math.ceil(cx + rx + 1));
    const y0 = Math.max(48, Math.floor(cy - ry - 1));
    const y1 = Math.min(g.dimY - 2, Math.ceil(cy + ry + 1));
    const z0 = Math.max(2, Math.floor(cz - rz - 1));
    const z1 = Math.min(g.dimZ - 3, Math.ceil(cz + rz + 1));
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - cx) / rx;
          const ny = (y - cy) / ry;
          const nz = (z - cz) / rz;
          const d = Math.sqrt(nx * nx + ny * ny + nz * nz);
          const puff =
            Math.sin(x * 0.62 + seed) * 0.18 +
            Math.cos(z * 0.58 - seed * 1.3) * 0.16 +
            Math.sin((y + x * 0.5) * 0.75 + seed * 0.7) * 0.12;
          const h = fHash(x, y, z);
          if (d + puff > 1.0) continue;
          // Sparse organic edge perforation so clusters look airy and leafy rather than smooth pillows
          if (d + puff > 0.84 && h > 0.72) continue;

          const topFactor = (y - (cy - ry)) / Math.max(1, ry * 2);
          if (topFactor > 0.55 && h > 0.94) {
            g.set(x, y, z, blossomPalette[h > 0.985 ? 4 : h > 0.965 ? 3 : 2], 'blossom');
          } else {
            g.set(x, y, z, leafTone(x, y, z, topFactor), 'foliage');
          }
        }
      }
    }
  };

  // Multi-tiered irregular volumetric vine/leaf clusters draped organically across the rafters
  const crownClusters = [
    // Upper central irregular billows (varied heights y=67..74, small/medium radii for crisp silhouette)
    [22, 68, 22, 7.5, 5.2, 7.0, 0.5],
    [31, 71, 29, 8.2, 6.2, 7.4, 1.4],
    [40, 73, 24, 8.5, 6.4, 7.8, 2.3],
    [46, 72, 34, 8.0, 5.8, 7.2, 3.1],
    [55, 70, 26, 8.2, 6.0, 7.5, 4.2],
    [63, 68, 32, 7.4, 5.2, 6.8, 5.1],
    // Mid-layer draping clumps along beams & rafters (leaving natural glimpses of timber)
    [16, 66, 15, 6.2, 4.8, 5.6, 6.0],
    [27, 67, 14, 6.5, 4.5, 5.8, 7.2],
    [36, 68, 17, 5.8, 4.2, 5.5, 8.1],
    [49, 67, 16, 6.4, 4.6, 5.8, 9.0],
    [60, 66, 15, 6.8, 4.9, 6.0, 10.3],
    [69, 65, 21, 5.5, 4.4, 5.2, 11.4],
    [15, 65, 31, 6.0, 4.6, 5.8, 12.1],
    [21, 66, 40, 6.6, 4.8, 5.8, 13.5],
    [33, 67, 42, 7.0, 5.0, 6.0, 14.2],
    [43, 66, 44, 6.4, 4.8, 5.6, 15.0],
    [56, 67, 41, 6.8, 5.0, 5.8, 16.3],
    [67, 65, 42, 6.2, 4.7, 5.6, 17.4],
    // Smaller accent foliage tufts creating stepped organic top silhouette
    [28, 73, 24, 4.6, 3.6, 4.5, 18.2],
    [38, 75, 29, 5.0, 3.8, 4.8, 19.6],
    [50, 74, 28, 4.8, 3.7, 4.6, 20.1],
    [59, 71, 21, 4.5, 3.5, 4.4, 21.8],
    [44, 69, 19, 4.6, 3.4, 4.2, 22.4],
    [24, 69, 34, 4.8, 3.6, 4.4, 23.2],
    [62, 68, 37, 4.4, 3.5, 4.2, 24.7],
    [19, 66, 25, 4.5, 3.8, 4.2, 25.3],
    [35, 70, 35, 4.8, 3.7, 4.5, 26.5],
    [52, 69, 36, 4.6, 3.6, 4.3, 27.9],
  ];
  for (const [lx, ly, lz, lrx, lry, lrz, seed] of crownClusters) {
    addLeafCluster(lx, ly, lz, lrx, lry, lrz, seed);
  }

  // Draped overhanging leafy vine tufts along the front & back eaves
  for (let ex = 14; ex <= 70; ex += 9) {
    const jitterN = ((ex * 7) % 5) - 2;
    const jitterS = ((ex * 5) % 5) - 2;
    addLeafCluster(ex, 61 + (ex % 2), 9 + jitterN * 0.4, 4.0, 4.8, 3.4, ex * 0.37);
    addLeafCluster(ex + jitterS * 0.5, 61 + ((ex + 1) % 2), 48 + jitterS * 0.4, 4.0, 4.8, 3.4, ex * 0.53);
  }

  // Trailing purple-white wisteria racemes hanging beneath the rafters
  const racemes = [
    [20, 18, 25], [28, 36, 28], [35, 22, 30], [42, 32, 31],
    [49, 20, 27], [56, 37, 26], [63, 24, 24], [24, 29, 23],
    [38, 41, 25], [46, 15, 24], [53, 28, 29], [60, 17, 22],
  ];
  for (const [wx, wz, drop] of racemes) {
    sweepOrganic(
      g,
      [
        [wx, 64, wz, 3.4, 3.0, 3.4],
        [wx, 64 - Math.round(drop * 0.55), wz, 2.5, 2.5, 2.5],
        [wx, 64 - drop, wz, 1.2, 1.8, 1.2],
      ],
      (x, y, z) => {
        const d = 64 - y;
        if (d < 7) return P.wisteriaDeep(x, y, z);
        if (d < 15) return P.wisteriaPurple(x, y, z);
        return d < 22 ? P.wisteriaLilac(x, y, z) : P.wisteriaTip(x, y, z);
      }
    );
  }

  // Small top-side tucked purple wisteria blossom tufts peeking through the foliage crown
  const topBlossoms = [
    [24, 71, 21], [35, 74, 27], [46, 74, 31], [56, 72, 24], [61, 70, 33], [32, 69, 41], [48, 69, 17],
  ];
  for (const [bx, by, bz] of topBlossoms) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dy * 1.4, dz) <= 2.1) {
            const h = fHash(bx + dx, by + dy, bz + dz);
            g.set(bx + dx, by + dy, bz + dz, blossomPalette[h > 0.65 ? 3 : h > 0.3 ? 2 : 1], 'blossom');
          }
        }
      }
    }
  }

  pruneSingleComponent(g);
  _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (b > gr + 8 && (r > gr + 2 || b > r) && y > 6) return 'blossom';
    if (gr > r + 8 && gr > b + 6) return y <= 8 ? 'moss' : 'foliage';
    if (y <= 14 && Math.abs(r - gr) < 16 && Math.abs(gr - b) < 16) return 'stone';
    if (r > gr + 12 && r < 145) return y > 56 || (x > 16 && x < 67) ? 'timber' : 'bark';
    return 'timber';
  });
  return finish(id, g, ctx);
}

/* ============================================================================
 * 12. `c5_flr_farmland_sunflower_pumpkin_ridge` (田垄向日葵与金黄南瓜藤丛 — `0.022m`)
 * ========================================================================== */

function buildFarmlandSunflowerPumpkinRidge(id, ctx) {
  const g = grid(78, 76, 56, 0.022);

  g.ellipsoid(39, 3, 28, 35, 6, 23, (x, y, z) =>
    (z < 12 || z > 44 || y <= 2) ? P.loamDark(x, y, z) : P.loamRich(x, y, z)
  );

  strand(g, [[14, 6, 22], [32, 7, 30], [50, 7, 34], [64, 6, 25]], P.reedStem, 1.6);
  const pumpkins = [
    [22, 11, 24, 9.5, 7.2],
    [46, 10, 35, 8.5, 6.5],
    [60, 9, 23, 7.0, 5.5],
  ];
  for (const [px, py, pz, prx, pry] of pumpkins) {
    g.ellipsoid(px, py, pz, prx, pry, prx, (x, y, z) => {
      const a = Math.round(Math.atan2(z - pz, x - px) * 5);
      return (a & 1) === 0 ? P.pumpkinOrange(x, y, z) : P.pumpkinDeep(x, y, z);
    });
    strand(g, [[px, py + pry - 1, pz], [px + 2, py + pry + 4, pz + 1]], P.mossDeep, 1.5);
  }

  const sunflowers = [
    [37, 24, 66, 10.5],
    [19, 32, 56, 8.8],
    [55, 22, 58, 9.2],
    [28, 18, 48, 7.8],
  ];
  for (const [fx, fz, fh, fr] of sunflowers) {
    strand(g, [[fx, 5, fz], [fx, fh - 4, fz], [fx, fh, fz + 2]], P.reedStem, 2.0);
    stampVaneBlade(g, [fx, Math.round(fh * 0.42), fz], [fx - 10, Math.round(fh * 0.5), fz + 5], [fx - 6, Math.round(fh * 0.36), fz + 8], P.mossMid, P.reedBright, 1.15);
    stampVaneBlade(g, [fx, Math.round(fh * 0.62), fz], [fx + 10, Math.round(fh * 0.68), fz - 4], [fx + 6, Math.round(fh * 0.55), fz - 7], P.mossMid, P.reedBright, 1.15);

    g.ellipsoid(fx, fh, fz + 1, fr * 0.65, fr * 0.65, 2.4, P.mossDeep);
    g.ellipsoid(fx, fh, fz + 3, fr, fr, 2.2, (x, y, z) => {
      const d = Math.hypot(x - fx, y - fh);
      if (d < fr * 0.52) return ((x + y) % 3 === 0) ? P.barleyGold(x, y, z) : P.sunflowerDisc(x, y, z);
      return P.sunflowerYellow(x, y, z);
    });
  }

  pruneSingleComponent(g);
  _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y <= 8 && r < 105 && gr < 80 && b < 65) return 'soil';
    if (y <= 10 && Math.abs(r - b) < 22 && Math.abs(r - gr) < 22) return 'stone';
    return 'foliage';
  });
  return finish(id, g, ctx);
}

/* ============================================================================
 * 13. `c5_flr_alpine_edelweiss_moss_outcrop` (高山雪绒花与苔衣碎石簇 — `0.018m`)
 * ========================================================================== */

function buildAlpineEdelweissMossOutcrop(id, ctx) {
  const g = grid(62, 52, 56, 0.018);
  const cx = 31;
  const cz = 28;

  g.ellipsoid(cx, 3, cz, 26, 6, 23, (x, y, z) =>
    y <= 2 ? P.stoneDark(x, y, z) : P.stoneMid(x, y, z)
  );
  g.ellipsoid(cx - 10, 11, cz - 5, 14, 9, 12, P.stoneLight);
  g.ellipsoid(cx + 11, 9, cz + 6, 13, 7, 11, P.mossMid);
  g.ellipsoid(cx - 8, 8, cz + 11, 11, 5, 9, P.snowFresh);

  const blooms = [
    [cx + 2, 45, cz + 1, 8.5],
    [cx - 11, 41, cz - 3, 7.5],
    [cx + 13, 37, cz + 5, 7.5],
    [cx - 4, 33, cz + 11, 6.8],
    [cx + 8, 31, cz - 9, 6.5],
  ];
  for (const [bx, by, bz, br] of blooms) {
    strand(g, [[cx + (bx - cx) * 0.5, 8, cz + (bz - cz) * 0.5], [bx, by, bz]], P.sageSilver, 1.4);
    stampVaneBlade(g, [bx, Math.round(by * 0.5), bz], [bx + 6, Math.round(by * 0.62), bz + 3], [bx + 4, Math.round(by * 0.45), bz + 5], P.sageLeaf, P.sageSilver, 1.0);
    for (let r = 0; r < 6; r += 1) {
      const a = (r / 6) * Math.PI * 2;
      sweepOrganic(
        g,
        [
          [bx, by, bz, 2.4, 1.5, 2.4],
          [bx + Math.cos(a) * br, by + 1, bz + Math.sin(a) * br, 1.3, 1.2, 1.3],
        ],
        P.edelweissWool
      );
    }
    g.ellipsoid(bx, by + 2, bz, 2.8, 1.8, 2.8, P.sunflowerYellow);
  }

  pruneSingleComponent(g);
  _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y <= 14 && r > 205 && gr > 210 && b > 215) return 'snow';
    if (y <= 20 && Math.abs(r - b) < 22 && Math.abs(r - gr) < 22) return 'stone';
    return 'foliage';
  });
  return finish(id, g, ctx);
}

/* ============================================================================
 * 14. `c5_flr_wild_blackberry_bramble_hedge` (野黑莓与蔷薇荆棘田埂绿篱 — `0.022m`)
 * ========================================================================== */

function buildWildBlackberryBrambleHedge(id, ctx) {
  const g = grid(78, 52, 54, 0.022);
  const cz = 27;

  g.ellipsoid(39, 3, cz, 34, 5.5, 21, (x, y, z) =>
    y <= 2 ? P.loamDark(x, y, z) : P.mossDeep(x, y, z)
  );
  g.ellipsoid(16, 6, cz - 10, 8, 5, 7, P.stoneMid);
  g.ellipsoid(63, 6, cz + 9, 8, 5, 7, P.stoneLight);

  const mounds = [
    [22, 23, cz - 1, 16, 15, 15],
    [39, 27, cz + 1, 18, 17, 16],
    [56, 22, cz - 1, 16, 15, 15],
  ];
  for (const [mx, my, mz, rx, ry, rz] of mounds) {
    strand(g, [[mx - 9, 4, mz - 4], [mx, my + 12, mz], [mx + 10, 5, mz + 5]], P.oakTimber, 1.8);
    g.ellipsoid(mx, my, mz, rx, ry, rz, (x, y, z) => {
      if (((x + y + z) % 11) === 0) return P.mapleBark(x, y, z);
      return y > my + 3 ? P.mossBright(x, y, z) : P.mossDeep(x, y, z);
    });
  }

  const berries = [
    [18, 25, cz + 13, P.blackberryDark],
    [29, 31, cz + 14, P.blackberryDark],
    [38, 22, cz + 15, P.blackberryRuby],
    [48, 30, cz + 14, P.blackberryDark],
    [60, 24, cz + 12, P.blackberryDark],
    [26, 26, cz - 14, P.blackberryRuby],
    [44, 33, cz - 14, P.blackberryDark],
    [54, 22, cz - 13, P.blackberryDark],
  ];
  for (const [bx, by, bz, bCol] of berries) {
    g.ellipsoid(bx, by, bz, 3.2, 3.8, 3.2, bCol);
  }

  const roses = [
    [24, 37, cz + 6],
    [39, 44, cz + 4],
    [53, 36, cz + 5],
    [33, 38, cz - 7],
    [47, 39, cz - 6],
  ];
  for (const [rx, ry, rz] of roses) {
    g.ellipsoid(rx, ry, rz, 4.4, 2.2, 4.4, (x, y, z) =>
      Math.hypot(x - rx, z - rz) < 1.8 ? P.sunflowerYellow(x, y, z) : P.sakuraBlush(x, y, z)
    );
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 2 FLORA V3 REGISTRY & UPGRADER (14 Upgraded; Cherry & Part 1 Protected!)
 * ========================================================================== */

export const PART2_FLORA_V3_SPECS = Object.freeze({
  c1_flora_highland_barley_sheaf_patch: {
    vs: 0.019,
    build: buildHighlandBarleySheafPatch,
    span: [58, 60, 36],
  },
  c1_flora_apothecary_sage_herb_bed: {
    vs: 0.018,
    build: buildApothecarySageHerbBed,
    span: [66, 48, 48],
  },
  c5_flr_autumn_crimson_maple_tree: {
    vs: 0.036,
    originY: -0.36,
    build: buildC5AutumnCrimsonMapleTree,
    span: [111, 132, 94],
  },
  c5_flr_golden_ginkgo_fan_canopy: {
    vs: 0.037,
    originY: -0.37,
    build: buildC5GoldenGinkgoFanCanopy,
    span: [103, 136, 90],
  },
  c5_flr_spring_blossom_cherry_tree: {
    vs: 0.035,
    originY: -0.385,
    build: buildC5SpringBlossomCherryTree,
    span: [107, 128, 91],
  },
  c5_flr_winter_rime_snow_spruce: {
    vs: 0.036,
    originY: -0.36,
    build: buildC5WinterRimeSnowSpruce,
    span: [105, 137, 97],
  },
  c5_flr_mossy_buttress_ancient_stump: {
    vs: 0.02,
    originY: -0.26,
    build: buildMossyButtressAncientStump,
    span: [62, 62, 60],
  },
    c5_flr_hollow_fallen_log_bracket_fungi: {
    vs: 0.022,
    build: buildHollowFallenLogBracketFungi,
    span: [81, 45, 43],
  },
  c5_flr_streamside_cattail_reed_bed: {
    vs: 0.022,
    build: buildStreamsideCattailReedBed,
    span: [59, 77, 50],
  },
  c5_flr_pond_lotus_leaf_bloom_patch: {
    vs: 0.02,
    build: buildPondLotusLeafBloomPatch,
    span: [53, 60, 48],
  },
  c5_flr_wisteria_vine_pergola_trellis: {
    vs: 0.025,
    build: buildWisteriaVinePergolaTrellis,
    span: [72, 75, 48],
  },
  c5_flr_farmland_sunflower_pumpkin_ridge: {
    vs: 0.022,
    build: buildFarmlandSunflowerPumpkinRidge,
    span: [71, 76, 47],
  },
  c5_flr_alpine_edelweiss_moss_outcrop: {
    vs: 0.018,
    build: buildAlpineEdelweissMossOutcrop,
    span: [53, 49, 47],
  },
  c5_flr_wild_blackberry_bramble_hedge: {
    vs: 0.022,
    build: buildWildBlackberryBrambleHedge,
    span: [69, 47, 43],
  },
});

export const PART2_FLORA_V3_IDS = Object.freeze(Object.keys(PART2_FLORA_V3_SPECS));


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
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
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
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
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c5_flr_hollow_fallen_log_bracket_fungi: Object.freeze({ mod: _atFwMod0, vs: 0.04, span: Object.freeze([152, 65, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -3.04, y: 0, z: -1.76 }), max: Object.freeze({ x: 3.04, y: 2.6, z: 1.76 }) }), oneArg: true }),
  c5_flr_mossy_buttress_ancient_stump: Object.freeze({ mod: _atFwMod1, vs: 0.04, span: Object.freeze([97, 73, 97]), bounds: Object.freeze({ min: Object.freeze({ x: -1.94, y: 0, z: -1.94 }), max: Object.freeze({ x: 1.94, y: 2.92, z: 1.94 }) }), oneArg: true }),
  c5_flr_pond_lotus_leaf_bloom_patch: Object.freeze({ mod: _atFwMod2, vs: 0.04, span: Object.freeze([109, 56, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -2.18, y: 0, z: -2 }), max: Object.freeze({ x: 2.18, y: 2.24, z: 2 }) }), oneArg: true, waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "shallow_lotus_pond_basin", outlineXZ: Object.freeze([Object.freeze([-0.7935, -1.62]), Object.freeze([0.7135, -1.62]), Object.freeze([1.78, -0.6472]), Object.freeze([1.78, 0.7272]), Object.freeze([0.7135, 1.7]), Object.freeze([-0.7935, 1.7]), Object.freeze([-1.86, 0.7272]), Object.freeze([-1.86, -0.6472])]), bottomY: 0.16, levelY: 0.42, rimY: 0.56, waveM: 0.016 })]), flows: Object.freeze([]) }) }),
  c5_flr_streamside_cattail_reed_bed: Object.freeze({ mod: _atFwMod3, vs: 0.04, span: Object.freeze([100, 92, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -2, y: 0, z: -1.6 }), max: Object.freeze({ x: 2, y: 3.68, z: 1.6 }) }), oneArg: true }),
  c5_flr_wild_blackberry_bramble_hedge: Object.freeze({ mod: _atFwMod4, vs: 0.04, span: Object.freeze([152, 71, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -3.04, y: 0, z: -1.44 }), max: Object.freeze({ x: 3.04, y: 2.84, z: 1.44 }) }), oneArg: true }),
  c5_flr_winter_rime_snow_spruce: Object.freeze({ mod: _atFwMod5, vs: 0.05, span: Object.freeze([92, 157, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -2.3, y: 0, z: -2.3 }), max: Object.freeze({ x: 2.3, y: 7.85, z: 2.3 }) }), oneArg: true }),
});

export function upgradeC1FloraPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!entry || entry.id === GOLDEN_CHERRY_EXEMPLAR_ID) {
    return entry;
  }
  const cfg = PART2_FLORA_V3_SPECS[entry.id];
  if (!cfg) return entry;
  if (typeof cfg.originY === 'number') {
    const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
    const bounds = Object.freeze({
      min: Object.freeze({ x: +(-w / 2).toFixed(5), y: cfg.originY, z: +(-d / 2).toFixed(5) }),
      max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h + cfg.originY).toFixed(5), z: +(d / 2).toFixed(5) }),
    });
    const colliders = Object.freeze(
      (entry.colliders || []).map((c) => (c.bounds ? Object.freeze({ ...c, bounds }) : c))
    );
    return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
      allowSubmergedBelowZero: true,
      bounds,
      colliders,
    });
  }
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}


function _w22aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
