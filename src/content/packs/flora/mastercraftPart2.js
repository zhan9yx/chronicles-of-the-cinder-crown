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

  g.ellipsoid(cx, 2, cz, 31, 5, 26, (x, y, z) =>
    y <= 2 ? P.loamDark(x, y, z) : ((z % 7 < 3) ? P.loamRich(x, y, z) : P.mossDeep(x, y, z))
  );
  for (const [rx, rz, rr] of [[cx - 24, cz - 14, 7], [cx + 25, cz - 12, 6.5], [cx - 20, cz + 16, 6.5]]) {
    g.ellipsoid(rx, 4, rz, rr, 4.5, rr * 0.85, P.stoneMid);
  }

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
  return finish(id, g, ctx);
}

/* ============================================================================
 * Shared Seasonal Tree Root Helper (`y >= 3.8m`, `min(w, d) >= 0.70 * y`)
 * ========================================================================== */

function sculptTreeRootPedestal(g, cx, cz, rad, barkMat, litterMatA, litterMatB) {
  g.ellipsoid(cx, 2, cz, rad * 0.9, 5, rad * 0.9, (x, y, z) => {
    const h = (x * 7 + z * 11) % 9;
    if (y >= 4 && h === 0) return litterMatA(x, y, z);
    if (y >= 3 && h === 3) return litterMatB(x, y, z);
    return y <= 1 ? P.loamDark(x, y, z) : P.mossMid(x, y, z);
  });
  for (let i = 0; i < 9; i += 1) {
    const a = i * 0.7 + 0.15;
    const p = (r, y) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
    strand(g, [p(rad * 0.85, 2), p(rad * 0.5, 5), p(rad * 0.2, 11), [cx, 18, cz]], barkMat, 2.8);
  }
  g.ellipsoid(cx - rad * 0.46, 5, cz + rad * 0.3, 11, 7, 10, P.stoneMid);
  g.ellipsoid(cx + rad * 0.42, 5, cz - rad * 0.34, 10, 6, 11, P.mossBright);
}

/* ============================================================================
 * 3. `c5_flr_autumn_crimson_maple_tree` (深秋绯红错层古枫树 — `0.036m`)
 * ========================================================================== */

function buildC5AutumnCrimsonMapleTree(id, ctx) {
  const g = grid(132, 128, 122, 0.036);
  const cx = 64;
  const cz = 61;

  sculptTreeRootPedestal(g, cx, cz, 52, P.mapleBark, P.mapleCrimson, P.mapleGold);
  g.ellipsoid(cx - 20, 10, cz - 10, 15, 11, 13, (x, y, z) =>
    y > 15 ? P.mossBright(x, y, z) : P.stoneDark(x, y, z)
  );

  strand(
    g,
    [
      [cx, 8, cz],
      [cx - 8, 36, cz + 4],
      [cx + 6, 70, cz - 3],
      [cx + 12, 102, cz + 2],
    ],
    P.mapleBark,
    5.4
  );

  const mapleShader = (x, y, z) => {
    const tier = Math.floor((y + (x % 5) + (z % 5)) / 7) % 5;
    if (tier === 0) return P.mapleBurgundy(x, y, z);
    if (tier === 1) return P.mapleCrimson(x, y, z);
    if (tier === 2) return P.mapleScarlet(x, y, z);
    return tier === 3 ? P.mapleOrange(x, y, z) : P.mapleGold(x, y, z);
  };

  const boughs = [
    [[cx - 6, 34, cz + 3], [cx - 44, 38, cz + 14], 18, 7],
    [[cx - 4, 40, cz + 2], [cx + 38, 44, cz + 26], 17, 7],
    [[cx - 2, 46, cz], [cx - 18, 50, cz - 38], 17, 7],
    [[cx + 3, 62, cz - 2], [cx + 46, 66, cz - 14], 18, 7],
    [[cx + 4, 68, cz - 1], [cx - 36, 74, cz - 12], 17, 7],
    [[cx + 8, 84, cz], [cx + 10, 90, cz + 36], 17, 7],
    [[cx + 10, 92, cz + 1], [cx + 36, 98, cz + 8], 17, 7],
    [[cx + 12, 102, cz + 2], [cx + 8, 114, cz], 20, 8],
  ];

  for (const [p0, p1, rx, ry] of boughs) {
    const mid = [(p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5 - 2, (p0[2] + p1[2]) * 0.5];
    strand(g, [p0, mid, p1], P.mapleBark, 2.7);
    g.ellipsoid(mid[0], mid[1] + 4, mid[2], rx * 0.78, ry * 0.85, rx * 0.78, mapleShader);
    g.ellipsoid(p1[0], p1[1] + 4, p1[2], rx, ry, rx, mapleShader);
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 4. `c5_flr_golden_ginkgo_fan_canopy` (金秋黄叶银杏乔木 — `0.037m`)
 * ========================================================================== */

function buildC5GoldenGinkgoFanCanopy(id, ctx) {
  const g = grid(136, 142, 134, 0.037);
  const cx = 68;
  const cz = 67;

  sculptTreeRootPedestal(g, cx, cz, 56, P.ginkgoBark, P.ginkgoGold, P.ginkgoLemon);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    g.ellipsoid(cx + Math.cos(a) * 34, 3, cz + Math.sin(a) * 34, 12, 2.5, 10, i % 2 ? P.ginkgoGold : P.ginkgoAmber);
  }

  strand(
    g,
    [
      [cx, 8, cz],
      [cx + 3, 40, cz - 2],
      [cx - 2, 78, cz + 2],
      [cx + 1, 118, cz],
    ],
    P.ginkgoBark,
    5.8
  );

  const ginkgoShader = (x, y, z) => {
    if (y > 118) return P.ginkgoLemon(x, y, z);
    const band = Math.floor((y + Math.abs(x - cx) * 0.4 + Math.abs(z - cz) * 0.4) / 6) % 4;
    if (band === 0) return P.ginkgoShadow(x, y, z);
    if (band === 1) return P.ginkgoAmber(x, y, z);
    return band === 2 ? P.ginkgoGold(x, y, z) : P.ginkgoLemon(x, y, z);
  };

  for (let i = 0; i < 9; i += 1) {
    const a = i * 2.38;
    const reach = 48 - i * 2.4;
    const y0 = 34 + i * 7.5;
    const tip = [cx + Math.cos(a) * reach, y0 + 14, cz + Math.sin(a) * reach];
    const mid = [cx + Math.cos(a) * reach * 0.52, y0 + 5, cz + Math.sin(a) * reach * 0.52];
    strand(g, [[cx, y0, cz], mid, tip], P.ginkgoBark, 2.8);
    g.ellipsoid(mid[0], mid[1] + 5, mid[2], 14, 7.5, 14, ginkgoShader);
    g.ellipsoid(tip[0], tip[1] + 5, tip[2], 16, 8.5, 16, ginkgoShader);
  }
  g.ellipsoid(cx + 1, 126, cz, 19, 10, 19, ginkgoShader);

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 5. `c5_flr_spring_blossom_cherry_tree` (春樱粉白繁花曲干树 — `0.035m`)
 * Twin-trunk streamside weeping sakura distinctly differentiated from `c1_flora_`
 * ========================================================================== */

function buildC5SpringBlossomCherryTree(id, ctx) {
  const g = grid(122, 130, 118, 0.035);
  const cx = 61;
  const cz = 59;

  sculptTreeRootPedestal(g, cx, cz, 48, P.sakuraBark, P.sakuraBlush, P.sakuraWhite);
  g.ellipsoid(cx + 18, 9, cz + 14, 14, 9, 12, P.stoneMid);
  g.ellipsoid(cx - 22, 7, cz - 12, 12, 7, 11, P.stoneLight);

  strand(g, [[cx - 2, 7, cz], [cx - 16, 38, cz + 6], [cx - 24, 72, cz + 8], [cx - 16, 98, cz + 4]], P.sakuraBark, 4.6);
  strand(g, [[cx + 3, 7, cz], [cx + 18, 34, cz - 6], [cx + 26, 66, cz - 8], [cx + 18, 92, cz - 4]], P.sakuraBark, 4.2);

  const sakuraShader = (x, y, z) => {
    const v = Math.floor((y + x * 0.3 + z * 0.3) / 5) % 4;
    if (v === 0) return P.sakuraDeep(x, y, z);
    if (v === 1) return P.sakuraRose(x, y, z);
    return v === 2 ? P.sakuraBlush(x, y, z) : P.sakuraWhite(x, y, z);
  };

  const boughs = [
    [[cx - 16, 42, cz + 6], [cx - 40, 48, cz + 18], 16, 8],
    [[cx - 20, 56, cz + 7], [cx - 36, 62, cz - 20], 15, 8],
    [[cx - 22, 76, cz + 8], [cx - 10, 84, cz + 34], 16, 8],
    [[cx - 16, 98, cz + 4], [cx - 12, 112, cz + 2], 18, 9],
    [[cx + 18, 38, cz - 6], [cx + 40, 44, cz - 16], 16, 8],
    [[cx + 22, 52, cz - 7], [cx + 36, 58, cz + 22], 15, 8],
    [[cx + 24, 70, cz - 8], [cx + 10, 78, cz - 34], 16, 8],
    [[cx + 18, 92, cz - 4], [cx + 14, 106, cz - 2], 18, 9],
  ];

  for (const [p0, p1, rx, ry] of boughs) {
    strand(g, [p0, p1], P.sakuraBark, 2.4);
    g.ellipsoid(p1[0], p1[1] + 4, p1[2], rx, ry, rx, sakuraShader);
    for (const [ox, oz] of [[-5, 4], [5, -4]]) {
      strand(
        g,
        [
          [p1[0] + ox, p1[1] + 2, p1[2] + oz],
          [p1[0] + ox, p1[1] - 11, p1[2] + oz],
        ],
        P.sakuraBlush,
        1.8
      );
    }
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 6. `c5_flr_winter_rime_snow_spruce` (寒冬覆雪雾凇塔松 — `0.036m`)
 * ========================================================================== */

function buildC5WinterRimeSnowSpruce(id, ctx) {
  const g = grid(126, 142, 126, 0.036);
  const cx = 63;
  const cz = 63;

  g.ellipsoid(cx, 2, cz, 52, 6, 52, (x, y, z) =>
    y >= 4 ? P.snowFresh(x, y, z) : P.snowShade(x, y, z)
  );
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    strand(
      g,
      [
        [cx + Math.cos(a) * 46, 2, cz + Math.sin(a) * 46],
        [cx + Math.cos(a) * 20, 7, cz + Math.sin(a) * 20],
        [cx, 16, cz],
      ],
      P.spruceBark,
      2.6
    );
  }
  strand(g, [[cx, 8, cz], [cx - 3, 44, cz + 2], [cx + 2, 86, cz - 2], [cx, 126, cz]], P.spruceBark, 5.0);

  const whorls = [
    [20, 46, 8, 12, 6],
    [40, 39, 7, 11, 6],
    [60, 32, 7, 10, 6],
    [80, 25, 6, 9, 5.5],
    [98, 18, 6, 8, 5],
    [114, 11, 5, 7, 4.5],
  ];
  for (let w = 0; w < whorls.length; w += 1) {
    const [wy, reach, cnt, padR, padY] = whorls[w];
    for (let i = 0; i < cnt; i += 1) {
      const a = (i / cnt) * Math.PI * 2 + w * 0.48;
      const tx = cx + Math.cos(a) * reach;
      const tz = cz + Math.sin(a) * reach;
      strand(g, [[cx, wy + 3, cz], [tx, wy - 4, tz]], P.spruceBark, 2.1);
      g.ellipsoid(tx, wy - 1, tz, padR, padY, padR, (x, y, z) => {
        const rel = (y - (wy - 1)) / padY;
        if (rel > 0.32) return P.snowFresh(x, y, z);
        if (rel > 0.08) return P.rimeBlue(x, y, z);
        return rel < -0.25 ? P.spruceDeep(x, y, z) : P.spruceMid(x, y, z);
      });
      if (w < 4 && (i & 1) === 0) {
        strand(g, [[tx, wy - 4, tz], [tx, wy - 11, tz]], P.rimeBlue, 1.3);
      }
    }
  }
  g.ellipsoid(cx, 128, cz, 8, 8, 8, (x, y, z) => (y > 127 ? P.snowFresh(x, y, z) : P.spruceMid(x, y, z)));

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 7. `c5_flr_mossy_buttress_ancient_stump` (盘根露根青苔老树桩 — `0.020m`)
 * ========================================================================== */

function buildMossyButtressAncientStump(id, ctx) {
  const g = grid(78, 54, 76, 0.02);
  const cx = 39;
  const cz = 38;

  g.ellipsoid(cx, 2, cz, 33, 4.5, 32, (x, y, z) =>
    y <= 1 ? P.loamDark(x, y, z) : P.mossDeep(x, y, z)
  );

  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2 + 0.2;
    sweepOrganic(
      g,
      [
        [cx + Math.cos(a) * 32, 2, cz + Math.sin(a) * 31, 2.5, 2.2, 2.5],
        [cx + Math.cos(a) * 20, 9, cz + Math.sin(a) * 19, 4.2, 5.0, 4.2],
        [cx + Math.cos(a) * 12, 22, cz + Math.sin(a) * 12, 5.5, 7.0, 5.5],
      ],
      P.oakDark
    );
  }

  sweepOrganic(g, [[cx, 6, cz, 18, 8, 18], [cx, 30, cz, 15, 6, 15]], P.oakTimber);
  g.ellipsoid(cx, 32, cz, 13.5, 2.5, 13.5, P.stumpEndgrain);

  sweepOrganic(g, [[cx - 12, 30, cz - 4, 3.8, 4, 3.8], [cx - 13, 48, cz - 3, 1.8, 3, 1.8]], P.oakTimber);
  sweepOrganic(g, [[cx - 9, 30, cz + 6, 3.2, 3, 3.2], [cx - 10, 42, cz + 7, 1.6, 2.5, 1.6]], P.stumpEndgrain);

  g.ellipsoid(cx + 8, 33, cz + 6, 10, 4.5, 9, (x, y, z) =>
    y > 35 ? P.mossBright(x, y, z) : P.mossMid(x, y, z)
  );
  for (const [fx, fz] of [[16, 8], [12, 16], [18, -4]]) {
    stampVaneBlade(g, [cx + 8, 34, cz + 6], [cx + fx, 44, cz + fz], [cx + fx + 3, 38, cz + fz + 2], P.mossBright, P.reedBright, 1.0);
  }

  for (const [mx, my, mz, mr] of [
    [cx - 19, 10, cz + 14, 5.2],
    [cx - 24, 7, cz + 18, 3.8],
    [cx + 18, 9, cz - 16, 4.6],
  ]) {
    strand(g, [[mx, 2, mz], [mx, my, mz]], P.fungusCream, 1.8);
    g.ellipsoid(mx, my + 2, mz, mr, 2.6, mr, (x, y, z) =>
      y > my + 2.5 ? P.fungusRust(x, y, z) : P.fungusOrange(x, y, z)
    );
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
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
 * 9. `c5_flr_streamside_cattail_reed_bed` (溪边香蒲棒与摇曳芦苇群 — `0.022m`)
 * ========================================================================== */

function buildStreamsideCattailReedBed(id, ctx) {
  const g = grid(66, 78, 60, 0.022);
  const cx = 33;
  const cz = 30;

  g.ellipsoid(cx, 2, cz, 26, 4.5, 23, (x, y, z) =>
    y <= 1 ? P.pondTeal(x, y, z) : ((x + z) % 5 === 0 ? P.pondMud(x, y, z) : P.mossDeep(x, y, z))
  );
  for (const [px, pz, pr] of [[cx - 14, cz + 10, 6.5], [cx + 15, cz - 9, 6.0], [cx + 10, cz + 12, 5.2], [cx - 12, cz - 11, 5.5]]) {
    g.ellipsoid(px, 4, pz, pr, 3.8, pr * 0.85, P.stoneMid);
  }

  const cattails = [
    [cx - 6, cz - 2, 72, -3, 1],
    [cx + 5, cz + 3, 68, 3, 2],
    [cx - 1, cz + 6, 63, 1, 3],
    [cx + 11, cz - 3, 58, 4, -2],
    [cx - 11, cz + 4, 56, -4, 2],
    [cx + 2, cz - 7, 60, -1, -3],
  ];
  for (const [sx, sz, sh, lx, lz] of cattails) {
    strand(g, [[sx, 2, sz], [sx + lx * 0.5, Math.round(sh * 0.5), sz + lz * 0.5], [sx + lx, sh - 15, sz + lz]], P.reedStem, 1.35);
    sweepOrganic(
      g,
      [
        [sx + lx, sh - 15, sz + lz, 2.5, 2.2, 2.5],
        [sx + lx * 1.15, sh - 3, sz + lz * 1.15, 2.4, 2.2, 2.4],
      ],
      P.cattailBrown
    );
    strand(g, [[sx + lx * 1.15, sh - 3, sz + lz * 1.15], [sx + lx * 1.25, sh + 2, sz + lz * 1.25]], P.reedPlume, 1.15);
  }

  const reeds = [
    [cx - 14, cz - 4, 66, -6, -2],
    [cx + 13, cz + 6, 64, 6, 3],
    [cx - 4, cz - 11, 58, -3, -5],
    [cx + 7, cz + 10, 55, 4, 5],
  ];
  for (const [rx, rz, rh, dx, dz] of reeds) {
    strand(g, [[rx, 2, rz], [rx + dx * 0.5, rh - 14, rz + dz * 0.5]], P.reedBright, 1.2);
    stampVaneBlade(
      g,
      [rx + dx * 0.5, rh - 14, rz + dz * 0.5],
      [rx + dx, rh, rz + dz],
      [rx + dx + 3, rh - 6, rz + dz + 2],
      P.reedPlume,
      P.barleyAwn,
      1.15
    );
  }

  for (let b = 0; b < 10; b += 1) {
    const a = (b / 10) * Math.PI * 2;
    const bx = cx + Math.cos(a) * 8;
    const bz = cz + Math.sin(a) * 8;
    stampVaneBlade(
      g,
      [bx, 3, bz],
      [cx + Math.cos(a) * 21, 26 + (b % 3) * 5, cz + Math.sin(a) * 19],
      [cx + Math.cos(a + 0.2) * 24, 18 + (b % 2) * 4, cz + Math.sin(a + 0.2) * 21],
      P.reedStem,
      P.reedBright,
      1.05
    );
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 10. `c5_flr_pond_lotus_leaf_bloom_patch` (浅水碧绿荷叶与盛放粉荷群 — `0.020m`)
 * ========================================================================== */

function buildPondLotusLeafBloomPatch(id, ctx) {
  const g = grid(72, 60, 70, 0.02);
  const cx = 36;
  const cz = 35;

  g.ellipsoid(cx, 1.5, cz, 30, 3.2, 29, (x, y, z) =>
    ((x + z) % 6 === 0) ? P.pondAqua(x, y, z) : P.pondTeal(x, y, z)
  );
  g.ellipsoid(cx - 16, 4, cz - 14, 8, 4.5, 7, P.stoneMid);

  g.ellipsoid(cx - 12, 4, cz + 10, 11, 1.6, 10, P.lotusPadDeep);
  g.ellipsoid(cx - 12, 5.5, cz + 10, 2.0, 1.4, 2.0, P.dewCyan);
  g.ellipsoid(cx + 14, 4, cz - 10, 10, 1.6, 9.5, P.lotusPadBright);

  const aerialPads = [
    [cx + 13, 24, cz + 11, 12],
    [cx - 14, 31, cz - 3, 11],
    [cx + 4, 36, cz - 14, 10.5],
  ];
  for (const [px, py, pz, pr] of aerialPads) {
    strand(g, [[cx + (px - cx) * 0.35, 2, cz + (pz - cz) * 0.35], [px, py, pz]], P.lotusPadDeep, 1.5);
    g.ellipsoid(px, py + 1, pz, pr, 2.4, pr, (x, y, z) =>
      Math.hypot(x - px, z - pz) > pr * 0.72 ? P.lotusPadBright(x, y, z) : P.lotusPadDeep(x, y, z)
    );
  }

  const bx = cx - 2;
  const bz = cz + 3;
  strand(g, [[cx - 1, 2, cz + 1], [bx, 45, bz]], P.lotusPadDeep, 1.6);
  for (let p = 0; p < 8; p += 1) {
    const a = (p / 8) * Math.PI * 2;
    stampVaneBlade(
      g,
      [bx, 44, bz],
      [bx + Math.cos(a) * 10, 50, bz + Math.sin(a) * 10],
      [bx + Math.cos(a + 0.45) * 8, 47, bz + Math.sin(a + 0.45) * 8],
      P.lotusPetalPale,
      P.lotusPetalRose,
      1.15
    );
  }
  g.ellipsoid(bx, 48, bz, 4.2, 3.2, 4.2, P.lotusPodGold);

  strand(g, [[cx + 5, 2, cz + 2], [cx + 9, 49, cz + 4]], P.lotusPadDeep, 1.4);
  sweepOrganic(
    g,
    [
      [cx + 9, 48, cz + 4, 3.4, 3.0, 3.4],
      [cx + 9, 55, cz + 4, 1.4, 2.0, 1.4],
    ],
    (x, y, z) => (y > 52 ? P.lotusPetalRose(x, y, z) : P.lotusPetalPale(x, y, z))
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

  strand(g, [[17, 3, 15], [11, 24, 16], [17, 44, 12], [15, 64, 16], [42, 66, 29]], P.mapleBark, 2.4);
  strand(g, [[66, 3, 42], [72, 26, 40], [66, 46, 45], [68, 64, 41], [42, 66, 29]], P.mapleBark, 2.2);

  for (const [lx, lz, lrx, lrz] of [
    [24, 28, 15, 19],
    [42, 29, 16, 20],
    [60, 28, 15, 19],
  ]) {
    g.ellipsoid(lx, 68, lz, lrx, 6, lrz, (x, y, z) =>
      y > 71 ? P.mossBright(x, y, z) : ((x + z) % 5 === 0 ? P.wisteriaPurple(x, y, z) : P.mossDeep(x, y, z))
    );
  }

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

  pruneSingleComponent(g);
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
    span: [63, 60, 53],
  },
  c1_flora_apothecary_sage_herb_bed: {
    vs: 0.018,
    build: buildApothecarySageHerbBed,
    span: [66, 48, 48],
  },
  c5_flr_autumn_crimson_maple_tree: {
    vs: 0.036,
    build: buildC5AutumnCrimsonMapleTree,
    span: [127, 127, 109],
  },
  c5_flr_golden_ginkgo_fan_canopy: {
    vs: 0.037,
    build: buildC5GoldenGinkgoFanCanopy,
    span: [119, 137, 110],
  },
  c5_flr_spring_blossom_cherry_tree: {
    vs: 0.035,
    build: buildC5SpringBlossomCherryTree,
    span: [113, 126, 101],
  },
  c5_flr_winter_rime_snow_spruce: {
    vs: 0.036,
    build: buildC5WinterRimeSnowSpruce,
    span: [117, 137, 117],
  },
  c5_flr_mossy_buttress_ancient_stump: {
    vs: 0.02,
    build: buildMossyButtressAncientStump,
    span: [67, 52, 66],
  },
  c5_flr_hollow_fallen_log_bracket_fungi: {
    vs: 0.022,
    build: buildHollowFallenLogBracketFungi,
    span: [81, 45, 43],
  },
  c5_flr_streamside_cattail_reed_bed: {
    vs: 0.022,
    build: buildStreamsideCattailReedBed,
    span: [53, 76, 47],
  },
  c5_flr_pond_lotus_leaf_bloom_patch: {
    vs: 0.02,
    build: buildPondLotusLeafBloomPatch,
    span: [59, 58, 57],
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

export function upgradeC1FloraPart2Entry(entry) {
  if (!entry || entry.id === GOLDEN_CHERRY_EXEMPLAR_ID) {
    return entry;
  }
  const cfg = PART2_FLORA_V3_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
