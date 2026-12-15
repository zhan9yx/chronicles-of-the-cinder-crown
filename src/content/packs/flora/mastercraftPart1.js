/**
 * @file src/content/packs/flora/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 10 (Carbon-04):
 * Part 1 / 2 V3 botanical, fungal, mineral-crystal, and agricultural rework (13 upgraded entries;
 * official Golden Exemplar #1 `c1_flora_spring_blossom_cherry_tree` in `cherry.js` is strictly
 * preserved untouched):
 *
 *  Seasonal Canopy Trees (`min(w, d) >= 0.6 * y`, `y >= 2.5m`):
 *    1. `c1_flora_summer_canopy_white_oak`
 *    2. `c1_flora_autumn_crimson_maple_tree`
 *    3. `c1_flora_winter_snowladen_larch`
 *
 *  Woodland, Hedgerow, Alpine & Fen Wildflowers / Reeds:
 *    4. `c1_flora_moonlight_orchid_clump`
 *    5. `c1_flora_dawn_briar_rose_bush`
 *    6. `c1_flora_frostspine_edelweiss_tuft`
 *    7. `c1_flora_mistfen_glow_cattail_reed`
 *
 *  Gourmet & Bioluminescent Forest/Cavern Fungi:
 *    8. `c1_flora_amber_chanterelle_cluster`
 *    9. `c1_flora_azure_spore_parasol_fungus`
 *
 *  Veinsilver Star-Quartz & Cinnabar-Ember Mineral Crystal Clusters:
 *   10. `*_quartz_crystal_spire` (Veinsilver Star-Quartz Stepped Crystal Spire)
 *   11. `c1_flora_cinnabar_ember_crystal_node`
 *
 *  Farmland Golden Wheat Ridges & Oak-Pergola Wine Grapevine:
 *   12. `c1_flora_golden_wheat_ridge_row`
 *   13. `c1_flora_trellis_wine_grape_vine`
 *
 * Strict hygiene: zero Unicode emoji, zero middle-dots, zero smooth geometry primitives.
 */

import {
  finish,
  grid,
  lathe,
  paint,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';

const GOLDEN_CHERRY_EXEMPLAR_ID = 'c1_flora_spring_blossom_cherry_tree';
const MAT_GLOW = 'emissive_lamp';

/* ============================================================================
 * Quantized Directional Botanical, Bark, Fungal, Mineral & Crop Painters
 * ========================================================================== */

const F = Object.freeze({
  // Earth, turf, moss, slate & basalt host rocks
  richLoam: paint('thatch', 0x4b3423),
  furrowSoil: paint('thatch', 0x63452e),
  mossDeep: paint('thatch', 0x325e2c),
  mossBright: paint('thatch', 0x578c3d),
  fenMud: paint('tile', 0x423a2f),
  fenWater: paint('glaze', 0x2f6963),
  slateRock: paint('ashlar', 0x5e6670),
  slateLight: paint('ashlar', 0x858e99),
  basaltDark: paint('ashlar', 0x282a30),
  ironCrust: paint('ashlar', 0x3d2a24),

  // Tree barks & vineyard oak timber
  oakBark: paint('timber', 0x6b6054),
  oakBarkDark: paint('timber', 0x4a4138),
  mapleBark: paint('timber', 0x472e26),
  larchBark: paint('timber', 0x543829),
  rottenLog: paint('timber', 0x5c3e28),
  logEndgrain: paint('endgrain', 0x9c7349),
  trellisOak: paint('timber', 0x754d2e),
  trellisDark: paint('timber', 0x4d311c),
  vineWood: paint('timber', 0x5e412a),

  // Summer oak, reed, orchid, briar & grapevine foliage
  leafShadow: paint('thatch', 0x225227),
  leafForest: paint('thatch', 0x357533),
  leafJade: paint('thatch', 0x4d993e),
  leafSunlit: paint('thatch', 0x74b846),
  leafGoldTip: paint('thatch', 0xa6cc4b),
  pineDeep: paint('thatch', 0x1e3f32),
  pineMid: paint('thatch', 0x2d5944),
  pineFrost: paint('thatch', 0x4e7d68),
  sageWool: paint('fur', 0x7d9182),
  sageSilver: paint('fur', 0xa9bab0),

  // Autumn maple & winter snow / rime ice
  mapleBurgundy: paint('thatch', 0x751d1d),
  mapleCrimson: paint('thatch', 0xb82925),
  mapleVermilion: paint('thatch', 0xe04f24),
  mapleAmber: paint('thatch', 0xf08c26),
  mapleGold: paint('thatch', 0xf7be36),
  snowShadow: paint('plaster', 0xc2d2e0),
  snowMid: paint('plaster', 0xe1ebf5),
  snowPure: paint('plaster', 0xf7fbff),
  rimeIce: paint('glaze', 0x8fd4f0),

  // Blossoms, fungi, crops, grapes & glowing crystals
  orchidWhite: paint('silk', 0xf2f6fa),
  orchidLilac: paint('silk', 0xc8b2eb),
  orchidCyanGlow: paint('glaze', 0x8cf5e8),
  roseCrimson: paint('silk', 0xc9263c),
  roseCoral: paint('silk', 0xeb5e70),
  roseBlush: paint('silk', 0xf7b2be),
  roseGoldEdge: paint('silk', 0xf7cf68),
  edelweissFelt: paint('fur', 0xf2efe6),
  cattailVelvet: paint('fur', 0x5c3620),
  fenDewGlow: paint('glaze', 0x7cf5b2),
  chanterelleDeep: paint('glaze', 0xc46b1b),
  chanterelleGold: paint('glaze', 0xeb9c26),
  chanterelleRim: paint('glaze', 0xf7c948),
  parasolStipe: paint('timber', 0xb8d6d1),
  parasolNavy: paint('glaze', 0x1e3b78),
  parasolAzure: paint('glaze', 0x2b72c9),
  parasolGillGlow: paint('glaze', 0x5ce6ff),
  starQuartzBase: paint('glaze', 0x89a8ba),
  starQuartzMid: paint('glaze', 0xc2dce8),
  starQuartzCore: paint('glaze', 0xebf8ff),
  cinnabarDeep: paint('glaze', 0x7d1919),
  cinnabarRed: paint('glaze', 0xc92822),
  emberOrange: paint('glaze', 0xf26d1d),
  emberGoldGlow: paint('glaze', 0xffc642),
  wheatStraw: paint('thatch', 0xc99938),
  wheatEarGold: paint('thatch', 0xebb93b),
  wheatSunTip: paint('thatch', 0xf7d568),
  grapePurple: paint('glaze', 0x4b1e59),
  grapeRuby: paint('glaze', 0x78265c),
  grapeBloom: paint('plaster', 0x9b82ab),
});

function setF(g, x, y, z, mat, chan = 1) {
  if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat, chan);
}

/**
 * Guarantees a single 6-connected voxel component rooted at `(seedX, seedY, seedZ)`.
 */
function ensureSingleComponent(g, seedX, seedY, seedZ) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  let seed =
    Math.max(0, Math.min(Y - 1, Math.round(seedY))) * S +
    Math.max(0, Math.min(Z - 1, Math.round(seedZ))) * X +
    Math.max(0, Math.min(X - 1, Math.round(seedX)));

  if (!cells[seed]) {
    seed = -1;
    let best = Infinity;
    const cx = X * 0.5;
    const cz = Z * 0.5;
    for (let y = 0; y < Math.min(Y, 36); y += 1) {
      for (let z = 0; z < Z; z += 1) {
        const row = y * S + z * X;
        for (let x = 0; x < X; x += 1) {
          if (cells[row + x]) {
            const sc = y * 40 + Math.abs(x - cx) + Math.abs(z - cz);
            if (sc < best) {
              best = sc;
              seed = row + x;
            }
          }
        }
      }
      if (seed >= 0) break;
    }
  }
  if (seed < 0) return;

  const vis = new Uint8Array(cells.length);
  const q = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  vis[seed] = 1;
  q[tail++] = seed;

  while (head < tail) {
    const cur = q[head++];
    const x = cur % X;
    const z = Math.floor(cur / X) % Z;
    const y = Math.floor(cur / S);
    if (x > 0 && cells[cur - 1] && !vis[cur - 1]) {
      vis[cur - 1] = 1;
      q[tail++] = cur - 1;
    }
    if (x + 1 < X && cells[cur + 1] && !vis[cur + 1]) {
      vis[cur + 1] = 1;
      q[tail++] = cur + 1;
    }
    if (z > 0 && cells[cur - X] && !vis[cur - X]) {
      vis[cur - X] = 1;
      q[tail++] = cur - X;
    }
    if (z + 1 < Z && cells[cur + X] && !vis[cur + X]) {
      vis[cur + X] = 1;
      q[tail++] = cur + X;
    }
    if (y > 0 && cells[cur - S] && !vis[cur - S]) {
      vis[cur - S] = 1;
      q[tail++] = cur - S;
    }
    if (y + 1 < Y && cells[cur + S] && !vis[cur + S]) {
      vis[cur + S] = 1;
      q[tail++] = cur + S;
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !vis[i]) {
      cells[i] = 0;
    }
  }
}

/**
 * Stamps a tilted 6-sided hexagonal mineral crystal spire with stepped growth bands and a pointed apex.
 */
function stampHexCrystalSpire(g, x0, y0, z0, dx, dy, dz, len, rBase, baseMat, midMat, tipMat, glowCore = false) {
  for (let s = 0; s <= len; s += 1) {
    const t = s / len;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const cz = z0 + dz * t;
    const taper = t < 0.76 ? 1 - t * 0.12 : Math.max(0.12, (1 - t) / 0.24);
    const r = rBase * taper;
    const rc = Math.ceil(r) + 1;
    const mat = t < 0.28 ? baseMat : t < 0.72 ? midMat : tipMat;
    const chan = glowCore && t > 0.58 ? MAT_GLOW : 1;

    for (let oz = -rc; oz <= rc; oz += 1) {
      for (let ox = -rc; ox <= rc; ox += 1) {
        // Hexagonal norm: max(|ox|, |ox|*0.5 + |oz|*0.866)
        const hexDist = Math.max(Math.abs(ox), Math.abs(ox) * 0.5 + Math.abs(oz) * 0.866);
        if (hexDist <= r + 0.25) {
          setF(g, Math.round(cx + ox), Math.round(cy), Math.round(cz + oz), mat, chan);
        }
      }
    }
  }
}

/* ============================================================================
 * 1-3: SEASONAL CANOPY TREES (`min(w, d) >= 0.6 * y`, `y >= 2.5m`)
 * ========================================================================== */

// 1. Summer Canopy White Oak (`c1_flora_summer_canopy_white_oak`) — vs = 0.036m
export function buildSummerCanopyWhiteOak(id, ctx = {}) {
  const g = grid(132, 138, 128, 0.036);
  const cx = 66;
  const cz = 64;

  // Mossy turf root mound & 9 radiating fluted white-oak buttress roots
  g.ellipsoid(cx, 2, cz, 30, 3.5, 29, (u, v, w) => ((u + w) % 5 === 0 ? F.richLoam(u, v, w) : F.mossDeep(u, v, w)));
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * Math.PI * 2 + 0.2;
    const p = (r, y) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
    strand(g, [p(27, 2), p(16, 6), p(8, 15), p(3, 28)], F.oakBark, 3.2);
  }

  // Thick gnarled furrowed silver-grey white-oak trunk with 3 organic bends
  strand(g, [[cx, 5, cz], [cx - 4, 24, cz + 2], [cx + 3, 46, cz - 2], [cx - 1, 66, cz + 1]], F.oakBark, 7.5);
  strand(g, [[cx + 2, 8, cz - 2], [cx - 2, 26, cz], [cx + 4, 48, cz - 1]], F.oakBarkDark, 5.2);

  // 9 heavy spreading primary oak boughs & multi-tiered sunlit emerald/olive canopy clouds
  const tiers = [F.leafShadow, F.leafForest, F.leafJade, F.leafSunlit, F.leafGoldTip];
  for (let i = 0; i < 9; i += 1) {
    const a = i * 2.25;
    const reach = 45 - (i % 3) * 5;
    const topY = 78 + i * 5;
    const pt = (r, y, sway = 0) => [
      cx + r * Math.cos(a) - sway * Math.sin(a),
      y,
      cz + r * Math.sin(a) + sway * Math.cos(a),
    ];
    strand(g, [[cx, 46 + i * 2, cz], pt(reach * 0.48, topY - 22, -5), pt(reach * 0.82, topY - 11, 4), pt(reach, topY, 0)], F.oakBark, 3.2);

    for (const s of [-1, 0, 1]) {
      const tip = pt(reach + s * 4, topY + s * 5, s * 13);
      strand(g, [pt(reach * 0.82, topY - 11, 4), tip], F.oakBarkDark, 1.8);
      for (let j = 0; j < 4; j += 1) {
        const lx = tip[0] + Math.sin(j * 2.1 + i) * 7;
        const lz = tip[2] + Math.cos(j * 2.1 + i) * 7;
        const ly = tip[1] + j * 3;
        g.ellipsoid(lx, ly, lz, 11.5, 6, 10.5, (u, v, w) => {
          const band = Math.floor((v - tip[1] + 5) / 4) + ((Math.floor(u / 4) + Math.floor(w / 4)) % 2);
          return tiers[Math.max(0, Math.min(4, band))](u, v, w);
        });
      }
    }
  }
  // High central summer crown dome
  g.ellipsoid(cx, 124, cz, 19, 9, 18, (u, v, w) => (v > 127 ? F.leafGoldTip(u, v, w) : F.leafSunlit(u, v, w)));
  strand(g, [[cx - 1, 66, cz + 1], [cx, 120, cz]], F.oakBark, 3.2);

  ensureSingleComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 2. Autumn Crimson Maple Tree (`c1_flora_autumn_crimson_maple_tree`) — vs = 0.035m
export function buildAutumnCrimsonMapleTree(id, ctx = {}) {
  const g = grid(126, 132, 124, 0.035);
  const cx = 63;
  const cz = 62;

  // Mossy stone & fallen-crimson-leaf root mound (connected 100% cleanly at y=0..4)
  g.ellipsoid(cx, 2, cz, 28, 3, 27, (u, v, w) => {
    const m = (Math.floor(u / 3) + Math.floor(w / 3)) % 4;
    return (m === 0 ? F.mapleCrimson : m === 1 ? F.mapleAmber : F.mossDeep)(u, v, w);
  });
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.35;
    const p = (r, y) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
    strand(g, [p(25, 2), p(14, 6), p(6, 15), p(2, 24)], F.mapleBark, 2.8);
  }

  // Twin-forked sinuous dark-bark maple trunks diverging at y = 24 with counter-curves
  strand(g, [[cx, 4, cz], [cx - 2, 22, cz + 1], [cx - 11, 46, cz - 4], [cx - 7, 74, cz + 3]], F.mapleBark, 5.5);
  strand(g, [[cx + 1, 18, cz], [cx + 10, 42, cz + 5], [cx + 14, 66, cz - 3], [cx + 8, 86, cz + 2]], F.mapleBark, 4.6);

  // 5 stratified horizontal autumn maple leaf terraces (burgundy -> crimson -> vermilion -> amber -> gold)
  const autumnTiers = [F.mapleBurgundy, F.mapleCrimson, F.mapleVermilion, F.mapleAmber, F.mapleGold];
  const branches = [
    [-7, 54, 3, -39, 64, -14, 17, 15],
    [-7, 56, 3, -26, 68, 32, 16, 15],
    [12, 52, 2, 38, 62, 16, 17, 15],
    [12, 55, 2, 28, 67, -32, 16, 15],
    [-8, 70, 2, -33, 84, 14, 16, 15],
    [-8, 72, 2, -10, 88, -35, 16, 15],
    [11, 68, -2, 34, 82, -14, 16, 15],
    [11, 72, -2, 14, 90, 34, 16, 15],
    [-8, 62, 1, -35, 75, 23, 15, 14],
    [11, 60, -1, 34, 73, -23, 15, 14],
    [-6, 74, 2, -23, 96, -23, 15, 14],
    [9, 80, 1, 22, 98, 21, 15, 14],
    [-4, 74, 2, -16, 104, -8, 18, 16],
    [8, 84, 2, 15, 108, 10, 18, 16],
    [2, 86, 0, 0, 118, 0, 20, 18],
  ];

  for (const [idx, [sx, sy, sz, tx, ty, tz, rx, rz]] of branches.entries()) {
    const mx = Math.round((sx + tx) * 0.55);
    const my = Math.round(sy + (ty - sy) * 0.45);
    const mz = Math.round((sz + tz) * 0.55);
    strand(g, [[cx + sx, sy, cz + sz], [cx + mx, my, cz + mz], [cx + tx, ty, cz + tz]], F.mapleBark, 2.4);

    // Layered horizontal maple cloud pad with scalloped sub-lobes
    for (let sub = -1; sub <= 1; sub += 1) {
      const lx = cx + tx + sub * 5;
      const lz = cz + tz + (sub === 0 ? 0 : (idx % 2 === 0 ? 5 : -5));
      const ly = ty + sub * 2;
      g.ellipsoid(lx, ly, lz, rx - Math.abs(sub) * 2, 4.8, rz - Math.abs(sub) * 2, (u, v, w) => {
        const hBand = Math.floor((v - ly + 5) / 2.4) + (idx > 7 ? 1 : 0);
        return autumnTiers[Math.max(0, Math.min(4, hBand))](u, v, w);
      });
    }
  }

  ensureSingleComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 3. Winter Snow-Laden Larch (`c1_flora_winter_snowladen_larch`) — vs = 0.035m
// Wide snow-blanketed lower skirt & root boulders ensure `min(w, d) >= 0.74 * y >= 0.6 * y`!
export function buildWinterSnowladenLarch(id, ctx = {}) {
  const g = grid(108, 130, 108, 0.035);
  const cx = 54;
  const cz = 54;

  // Wide snow-drifted alpine slate boulder & exposed root apron (radius 46 -> width 3.22m!)
  g.ellipsoid(cx, 3, cz, 45, 4, 45, (u, v, w) => (v >= 4 ? F.snowMid(u, v, w) : F.slateRock(u, v, w)));
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.25;
    const rx = cx + Math.round(Math.cos(a) * 34);
    const rz = cz + Math.round(Math.sin(a) * 34);
    g.ellipsoid(rx, 5, rz, 8, 4.5, 7, (u, v, w) => (v > 6 ? F.snowPure(u, v, w) : F.slateLight(u, v, w)));
    strand(g, [[rx, 4, rz], [cx + Math.round(Math.cos(a) * 12), 9, cz + Math.round(Math.sin(a) * 12)], [cx, 18, cz]], F.larchBark, 2.8);
  }

  // Tall scaly dark-bark larch central trunk with subtle alpine wind-lean (y = 4..125)
  strand(g, [[cx, 4, cz], [cx + 2, 42, cz - 1], [cx - 1, 84, cz + 1], [cx, 124, cz]], F.larchBark, 5.5);
  strand(g, [[cx, 84, cz + 1], [cx, 126, cz]], F.larchBark, 2.2);

  // 6 tiered radial whorls of drooping snow-laden evergreen larch boughs + rime icicles!
  const whorls = [
    { y: 24, r: 45, branches: 10, drop: 7 },
    { y: 42, r: 39, branches: 9, drop: 6 },
    { y: 60, r: 32, branches: 8, drop: 5 },
    { y: 78, r: 25, branches: 8, drop: 4 },
    { y: 95, r: 18, branches: 7, drop: 3 },
    { y: 110, r: 11, branches: 6, drop: 2 },
  ];

  for (const [wIdx, wh] of whorls.entries()) {
    for (let b = 0; b < wh.branches; b += 1) {
      const a = (b / wh.branches) * Math.PI * 2 + wIdx * 0.42;
      const mx = cx + Math.cos(a) * (wh.r * 0.55);
      const mz = cz + Math.sin(a) * (wh.r * 0.55);
      const tx = cx + Math.cos(a) * wh.r;
      const tz = cz + Math.sin(a) * wh.r;
      const my = wh.y - Math.round(wh.drop * 0.4);
      const ty = wh.y - wh.drop;

      strand(g, [[cx, wh.y + 2, cz], [mx, my, mz], [tx, ty, tz]], F.larchBark, 1.8);
      // Drooping pine-needle fan pad + thick stepped white snow pillow resting on top
      for (const frac of [0.52, 0.78, 1.0]) {
        const px = cx + Math.cos(a) * (wh.r * frac);
        const pz = cz + Math.sin(a) * (wh.r * frac);
        const py = wh.y + 1 - Math.round(wh.drop * frac);
        const padR = Math.max(4, Math.round((wh.r * 0.24) * (1.15 - frac * 0.25)));
        g.ellipsoid(px, py, pz, padR, 3.2, padR, (u, v, w) => (v < py ? F.pineDeep(u, v, w) : F.pineMid(u, v, w)));
        g.ellipsoid(px, py + 2.6, pz, padR - 0.6, 2.4, padR - 0.6, (u, v, w) =>
          v > py + 3 ? F.snowPure(u, v, w) : F.snowShadow(u, v, w)
        );
      }
      // Hanging blue-white rime frost icicle at outer bough tip
      if (b % 2 === 0) {
        strand(g, [[tx, ty - 1, tz], [tx, ty - 5, tz]], F.rimeIce, 1, MAT_GLOW);
      }
    }
  }
  // Snow-capped spire crown
  g.ellipsoid(cx, 122, cz, 5, 5, 5, F.pineFrost);
  g.ellipsoid(cx, 125, cz, 4, 4, 4, F.snowPure);

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 4-7: WOODLAND ORCHID, BRIAR ROSE BUSH, ALPINE EDELWEISS & FEN CATTAIL REED
 * ========================================================================== */

// 4. Moonlight Orchid Clump (`c1_flora_moonlight_orchid_clump`) - vs = 0.018m
export function buildMoonlightOrchidClump(id, ctx = {}) {
  const g = grid(66, 72, 62, 0.018);
  const cx = 33;
  const cz = 31;

  // Moss-covered forest limestone & bark root-base (y = 0..13)
  g.ellipsoid(cx, 5, cz, 22, 6, 20, F.slateRock);
  g.ellipsoid(cx - 3, 9, cz + 2, 18, 5, 16, F.mossDeep);
  g.ellipsoid(cx + 5, 8, cz - 4, 13, 4.5, 12, F.mossBright);

  // 10 overarching strap-like dark-jade sword leaves radiating from the moss crown
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 + 0.18;
    const reach = 23 + (i % 2) * 4;
    const archY = 25 + (i % 3) * 4;
    const tipY = 12 + (i % 2) * 4;
    const p = (r, y) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
    strand(g, [p(3, 11), p(reach * 0.52, archY), p(reach, tipY)], i % 2 === 0 ? F.leafJade : F.leafForest, 2.0);
  }

  // 3 graceful arching flower scapes carrying cascading glowing moonlit-orchid blossoms!
  const scapes = [
    { dirA: 0.35, reach: 21, peakY: 65, blooms: [0.55, 0.78, 1.0] },
    { dirA: 2.45, reach: 19, peakY: 58, blooms: [0.6, 0.85, 1.0] },
    { dirA: 4.45, reach: 18, peakY: 52, blooms: [0.65, 0.95] },
  ];
  for (const sc of scapes) {
    const p = (r, y) => [cx + r * Math.cos(sc.dirA), y, cz + r * Math.sin(sc.dirA)];
    const pts = [
      p(2, 12),
      p(sc.reach * 0.3, sc.peakY - 14),
      p(sc.reach * 0.7, sc.peakY),
      p(sc.reach, sc.peakY - 8),
    ];
    strand(g, pts, F.leafSunlit, 1.4);

    for (const bf of sc.blooms) {
      const bx = cx + Math.cos(sc.dirA) * (sc.reach * bf);
      const bz = cz + Math.sin(sc.dirA) * (sc.reach * bf);
      const by = Math.round(sc.peakY - Math.abs(bf - 0.72) * 22 - 4);
      strand(g, [[bx, by + 4, bz], [bx, by, bz]], F.leafJade, 1);
      // 5 butterfly orchid petals + glowing cyan-moonlit labellum core
      for (let k = 0; k < 5; k += 1) {
        const pa = (k / 5) * Math.PI * 2 + sc.dirA;
        g.ellipsoid(
          bx + Math.cos(pa) * 3.5,
          by - (k === 2 ? 2 : 0),
          bz + Math.sin(pa) * 3.5,
          2.6,
          1.8,
          2.6,
          k % 2 === 0 ? F.orchidWhite : F.orchidLilac
        );
      }
      g.ellipsoid(bx, by - 1, bz, 2, 2, 2, F.orchidCyanGlow, MAT_GLOW);
    }
  }

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

// 5. Dawn Briar Rose Bush (`c1_flora_dawn_briar_rose_bush`) - vs = 0.019m
export function buildDawnBriarRoseBush(id, ctx = {}) {
  const g = grid(70, 62, 64, 0.019);
  const cx = 35;
  const cz = 32;

  // Hedgerow fieldstone & dark loam root mound (y = 0..8)
  g.ellipsoid(cx, 3, cz, 24, 4, 21, F.richLoam);
  g.ellipsoid(cx - 10, 5, cz + 8, 8, 4, 7, F.slateRock);

  // Interlacing thorny arching briar canes & lush serrated deep-green foliage mounds
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    strand(
      g,
      [
        [cx, 5, cz],
        [cx + Math.cos(a) * 16, 28 + (i % 3) * 5, cz + Math.sin(a) * 14],
        [cx + Math.cos(a) * 27, 20 + (i % 2) * 8, cz + Math.sin(a) * 24],
      ],
      F.vineWood,
      1.8
    );
  }
  const leafClusters = [
    [cx, 24, cz, 22, 16, 19],
    [cx - 12, 22, cz + 6, 14, 13, 13],
    [cx + 13, 23, cz - 5, 14, 13, 13],
    [cx + 4, 34, cz + 4, 16, 14, 15],
    [cx - 5, 32, cz - 7, 15, 13, 14],
  ];
  for (const [lx, ly, lz, rx, ry, rz] of leafClusters) {
    g.ellipsoid(lx, ly, lz, rx, ry, rz, (u, v, w) =>
      v > ly + 4 ? F.leafJade(u, v, w) : v < ly - 4 ? F.leafShadow(u, v, w) : F.leafForest(u, v, w)
    );
  }

  // 13 layered double-petalled crimson/coral/gold-edged wild briar roses & buds!
  const roses = [
    [cx, 49, cz + 2, 5.5],
    [cx - 13, 40, cz + 11, 5.0],
    [cx + 14, 41, cz + 9, 5.0],
    [cx - 19, 28, cz + 14, 4.5],
    [cx + 20, 29, cz + 12, 4.5],
    [cx - 16, 36, cz - 11, 4.8],
    [cx + 16, 37, cz - 12, 4.8],
    [cx + 2, 34, cz + 19, 5.0],
    [cx - 3, 33, cz - 18, 4.6],
    [cx - 24, 22, cz - 2, 4.2],
    [cx + 24, 24, cz + 1, 4.2],
    [cx + 7, 45, cz - 8, 4.5],
    [cx - 8, 44, cz - 5, 4.4],
  ];
  for (const [rx, ry, rz, rad] of roses) {
    strand(g, [[cx + (rx - cx) * 0.6, ry - 7, cz + (rz - cz) * 0.6], [rx, ry - 1, rz]], F.leafForest, 1.5);
    g.ellipsoid(rx, ry, rz, rad, rad * 0.65, rad, F.roseGoldEdge);
    g.ellipsoid(rx, ry + 1, rz, rad * 0.82, rad * 0.62, rad * 0.82, F.roseBlush);
    g.ellipsoid(rx, ry + 1.8, rz, rad * 0.58, rad * 0.55, rad * 0.58, F.roseCoral);
    g.ellipsoid(rx, ry + 2.4, rz, rad * 0.34, rad * 0.45, rad * 0.34, F.roseCrimson);
  }

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

// 6. Frostspine Edelweiss Tuft (`c1_flora_frostspine_edelweiss_tuft`) - vs = 0.018m
export function buildFrostspineEdelweissTuft(id, ctx = {}) {
  const g = grid(62, 58, 58, 0.018);
  const cx = 31;
  const cz = 29;

  // Fractured alpine slate outcrop with rime-snow crevice pockets (y = 0..15)
  g.ellipsoid(cx, 5, cz, 24, 6, 22, F.slateRock);
  g.box(10, 2, 12, 24, 12, 26, F.slateLight);
  g.box(36, 2, 30, 50, 11, 44, F.slateRock);
  g.ellipsoid(18, 12, 20, 7, 2.5, 6, F.snowPure);
  g.ellipsoid(42, 11, 36, 7, 2.5, 6, F.snowMid);
  g.ellipsoid(cx, 11, cz, 14, 4, 13, F.mossDeep);

  // Silvery-sage woolly basal rosette leaves
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    strand(
      g,
      [
        [cx, 13, cz],
        [cx + Math.cos(a) * 12, 18 + (i % 2) * 2, cz + Math.sin(a) * 11],
        [cx + Math.cos(a) * 20, 15, cz + Math.sin(a) * 19],
      ],
      i % 2 === 0 ? F.sageSilver : F.sageWool,
      1.6
    );
  }

  // 6 fuzzy silver stems crowned with star-shaped white-felt edelweiss bract heads & golden centers!
  const heads = [
    [cx, 50, cz, 9.5],
    [cx - 12, 42, cz + 8, 8.0],
    [cx + 13, 44, cz + 6, 8.2],
    [cx - 10, 39, cz - 10, 7.6],
    [cx + 11, 40, cz - 9, 7.8],
    [cx + 1, 36, cz + 14, 7.4],
  ];
  for (const [hx, hy, hz, bractLen] of heads) {
    strand(g, [[cx + (hx - cx) * 0.3, 13, cz + (hz - cz) * 0.3], [hx, hy - 1, hz]], F.sageSilver, 1.5);
    for (let k = 0; k < 9; k += 1) {
      const ba = (k / 9) * Math.PI * 2 + hx * 0.1;
      const len = k % 2 === 0 ? bractLen : bractLen * 0.78;
      strand(
        g,
        [
          [hx, hy, hz],
          [hx + Math.cos(ba) * len, hy - 1, hz + Math.sin(ba) * len],
        ],
        F.edelweissFelt,
        1.5
      );
    }
    g.ellipsoid(hx, hy + 1.5, hz, 3, 2, 3, F.wheatEarGold);
  }

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

// 7. Mistfen Glow Cattail Reed (`c1_flora_mistfen_glow_cattail_reed`) — vs = 0.020m
export function buildMistfenGlowCattailReed(id, ctx = {}) {
  const g = grid(64, 78, 60, 0.02);
  const cx = 32;
  const cz = 30;

  // Fen mud shoal, shallow marsh water & floating green duckweed pads (y = 0..8)
  g.ellipsoid(cx, 3, cz, 26, 4, 24, F.fenMud);
  g.ellipsoid(cx + 4, 5, cz + 3, 21, 2.5, 19, F.fenWater);
  g.ellipsoid(cx - 5, 6, cz - 2, 14, 4, 13, F.mossDeep);
  for (const [dx, dz] of [
    [12, 10],
    [-14, 9],
    [9, -12],
  ]) {
    g.ellipsoid(cx + dx, 6, cz + dz, 4.5, 1, 4, F.leafJade);
  }

  // Dense arching marsh reed blades
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const h = 36 + (i % 4) * 8;
    const bx = cx + Math.cos(a) * (6 + (i % 3) * 3);
    const bz = cz + Math.sin(a) * (6 + (i % 3) * 3);
    strand(
      g,
      [
        [bx, 6, bz],
        [bx + Math.cos(a) * 6, Math.round(h * 0.65), bz + Math.sin(a) * 6],
        [bx + Math.cos(a) * 14, h, bz + Math.sin(a) * 14],
      ],
      i % 2 === 0 ? F.leafJade : F.leafForest,
      1.2
    );
  }

  // 6 tall cattail stalks with velvety brown cigar spikes & glowing celadon-amber fen-dew tips!
  const spikes = [
    [cx - 2, cz, 2, 1, 73],
    [cx + 6, cz + 4, 4, 3, 68],
    [cx - 8, cz + 5, -4, 3, 63],
    [cx + 5, cz - 7, 3, -4, 60],
    [cx - 7, cz - 6, -3, -3, 55],
    [cx + 1, cz + 9, 1, 5, 51],
  ];
  for (const [sx, sz, leanX, leanZ, topY] of spikes) {
    const tx = sx + leanX;
    const tz = sz + leanZ;
    strand(g, [[sx, 6, sz], [tx, topY, tz]], F.leafSunlit, 1.3);
    // Velvety dark-brown cattail seed cylinder near top of stalk
    for (let y = topY - 15; y <= topY - 4; y += 1) {
      const f = (y - 6) / (topY - 6);
      g.ellipsoid(sx + leanX * f, y, sz + leanZ * f, 2.8, 1.4, 2.8, F.cattailVelvet);
    }
    // Glowing alchemical fen-dew droplet condensed atop the cattail spike!
    g.ellipsoid(tx, topY - 1, tz, 2.3, 2.8, 2.3, F.fenDewGlow, MAT_GLOW);
  }

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 8-9: GOURMET CHANTERELLE CLUSTER & BIOLUMINESCENT AZURE PARASOL FUNGUS
 * ========================================================================== */

// 8. Amber Chanterelle Cluster (`c1_flora_amber_chanterelle_cluster`) - vs = 0.018m
export function buildAmberChanterelleCluster(id, ctx = {}) {
  const g = grid(66, 54, 58, 0.018);

  // Moss-blanketed decaying forest oak log segment & fallen autumn leaves (y = 0..16)
  g.ellipsoid(33, 4, 29, 26, 4.5, 22, F.richLoam);
  strand(g, [[10, 9, 24], [33, 11, 27], [56, 8, 31]], F.rottenLog, 7);
  g.ellipsoid(10, 9, 24, 2, 6, 6, F.logEndgrain);
  g.ellipsoid(33, 14, 27, 19, 3.5, 9, F.mossBright);
  g.ellipsoid(22, 6, 41, 6, 1.5, 5, F.mapleCrimson);
  g.ellipsoid(46, 6, 17, 6, 1.5, 5, F.mapleAmber);

  // 7 clustered trumpet-shaped golden chanterelles with fluted decurrent gill ridges & wavy funnel rims!
  const chanterelles = [
    [32, 13, 28, 49, 13],
    [20, 11, 31, 41, 10.5],
    [45, 11, 27, 43, 11],
    [27, 7, 40, 34, 9],
    [41, 7, 39, 32, 8.5],
    [25, 8, 17, 35, 9],
    [48, 8, 19, 29, 7.5],
  ];
  for (const [mx, baseY, mz, topY, capR] of chanterelles) {
    const hSpan = topY - baseY;
    for (let dy = 0; dy <= hSpan; dy += 1) {
      const t = dy / hSpan;
      const r = t < 0.5 ? 2.6 + t * 2.2 : 3.7 + Math.pow((t - 0.5) / 0.5, 1.65) * (capR - 3.7);
      const rc = Math.ceil(r) + 2;
      for (let dz = -rc; dz <= rc; dz += 1) {
        for (let dx = -rc; dx <= rc; dx += 1) {
          const ang = Math.atan2(dz, dx);
          const wave = t > 0.65 ? Math.sin(ang * 7) * 1.3 * ((t - 0.65) / 0.35) : 0;
          const dist = Math.hypot(dx, dz);
          if (dist > r + wave + 0.25) continue;
          // Concave funnel depression at top center
          if (t > 0.86 && dist < (r - 2.5) * ((t - 0.86) / 0.14)) continue;
          const gillRidge = t > 0.35 && Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 14) % 2 === 0;
          const mat =
            t > 0.88
              ? F.chanterelleRim
              : gillRidge
                ? F.chanterelleDeep
                : F.chanterelleGold;
          setF(g, mx + dx, baseY + dy, mz + dz, mat);
        }
      }
    }
  }

  ensureSingleComponent(g, 33, 4, 29);
  return finish(id, g, ctx);
}

// 9. Azure Spore Parasol Fungus (`c1_flora_azure_spore_parasol_fungus`) - vs = 0.018m
export function buildAzureSporeParasolFungus(id, ctx = {}) {
  const g = grid(66, 76, 62, 0.018);
  const cx = 33;
  const cz = 31;

  // Wet cave basalt & glowing azure-mycelium moss rock plinth (y = 0..12)
  g.ellipsoid(cx, 5, cz, 24, 6, 22, F.basaltDark);
  g.ellipsoid(cx, 10, cz, 18, 4, 16, F.mossDeep);
  for (let a = 0; a < 6; a += 1) {
    const rad = (a / 6) * Math.PI * 2;
    strand(g, [[cx, 11, cz], [cx + Math.cos(rad) * 16, 8, cz + Math.sin(rad) * 15]], F.parasolGillGlow, 1, MAT_GLOW);
  }

  // 3 tiered parasol mushrooms with curved stipes, pale-cyan skirt rings & glowing azure gills!
  const mushrooms = [
    { bx: cx, bz: cz, tx: cx - 2, tz: cz + 1, capY: 56, capR: 19, domeH: 15 },
    { bx: cx + 10, bz: cz + 7, tx: cx + 15, tz: cz + 10, capY: 40, capR: 13, domeH: 11 },
    { bx: cx - 10, bz: cz - 6, tx: cx - 15, tz: cz - 9, capY: 32, capR: 11, domeH: 9 },
  ];

  for (const m of mushrooms) {
    const midX = Math.round((m.bx + m.tx) * 0.5 + (m.tx - cx) * 0.2);
    const midZ = Math.round((m.bz + m.tz) * 0.5);
    const midY = Math.round((10 + m.capY) * 0.52);
    strand(g, [[m.bx, 10, m.bz], [midX, midY, midZ], [m.tx, m.capY + 3, m.tz]], F.parasolStipe, 2.6);
    // Skirted pale-cyan annulus ring around upper stipe!
    const ringY = m.capY - 8;
    const rx = Math.round(m.bx + (m.tx - m.bx) * 0.78);
    const rz = Math.round(m.bz + (m.tz - m.bz) * 0.78);
    lathe(g, rx, rz, [[ringY - 2, 5.2], [ringY, 3.2]], F.orchidCyanGlow);

    // Radiant bioluminescent cyan-azure radial gill lamellae under the parasol cap
    lathe(g, m.tx, m.tz, [[m.capY - 1, m.capR - 1.5], [m.capY + 2, m.capR]], F.parasolGillGlow, MAT_GLOW);

    // Mottled sapphire & azure umbonate parasol dome above gills
    for (let dy = 1; dy <= m.domeH; dy += 1) {
      const t = dy / m.domeH;
      const r = m.capR * Math.cos(t * Math.PI * 0.48) + (t > 0.72 ? 2.2 * (1 - t) : 0);
      const rc = Math.ceil(r);
      for (let dz = -rc; dz <= rc; dz += 1) {
        for (let dx = -rc; dx <= rc; dx += 1) {
          if (Math.hypot(dx, dz) > r + 0.25) continue;
          const spot = (Math.floor((dx + 20) / 4) * 7 + Math.floor((dz + 20) / 4) * 11 + dy) % 9 === 0;
          const mat = spot ? F.parasolGillGlow : dy < 4 ? F.parasolAzure : F.parasolNavy;
          setF(g, m.tx + dx, m.capY + 1 + dy, m.tz + dz, mat, spot ? MAT_GLOW : 1);
        }
      }
    }
  }
  // Small glowing button primordia at base
  for (const [px, pz] of [
    [cx - 8, cz + 11],
    [cx + 11, cz - 9],
  ]) {
    strand(g, [[px, 9, pz], [px, 16, pz]], F.parasolStipe, 1.6);
    g.ellipsoid(px, 18, pz, 3.5, 3, 3.5, F.parasolAzure);
  }

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 10-11: VEINSILVER STAR-QUARTZ SPIRE & CINNABAR-EMBER CRYSTAL NODE
 * ========================================================================== */

// 10. Veinsilver White Star-Quartz Crystal Spire (`*_quartz_crystal_spire`) — vs = 0.022m
export function buildStarQuartzCrystalSpire(id, ctx = {}) {
  const g = grid(68, 82, 64, 0.022);
  const cx = 34;
  const cz = 32;

  // Stepped dark gneiss & slate host-rock matrix bed (y = 0..18)
  g.ellipsoid(cx, 6, cz, 26, 7, 24, F.basaltDark);
  g.ellipsoid(cx - 4, 11, cz + 2, 20, 6, 18, F.slateRock);
  g.ellipsoid(cx + 7, 10, cz - 4, 15, 5, 14, F.slateLight);

  // 7 canted hexagonal stepped star-quartz crystal spires bursting outward from the matrix!
  const spires = [
    [cx, 12, cz, -2, 65, 1, 65, 8.5, true],
    [cx - 7, 11, cz + 4, -14, 48, 8, 50, 6.5, true],
    [cx + 8, 11, cz - 3, 15, 45, -7, 48, 6.2, true],
    [cx + 4, 11, cz + 8, 8, 38, 15, 41, 5.5, false],
    [cx - 6, 11, cz - 7, -11, 36, -14, 40, 5.5, false],
    [cx + 12, 9, cz + 5, 16, 24, 10, 30, 4.8, false],
    [cx - 12, 9, cz - 2, -17, 22, 4, 28, 4.6, false],
  ];
  for (const [x0, y0, z0, dx, dy, dz, len, rBase, glow] of spires) {
    stampHexCrystalSpire(
      g,
      x0,
      y0,
      z0,
      dx,
      dy,
      dz,
      len,
      rBase,
      F.starQuartzBase,
      F.starQuartzMid,
      F.starQuartzCore,
      glow
    );
  }

  ensureSingleComponent(g, cx, 5, cz);
  return finish(id, g, ctx);
}

// 11. Cinnabar Ember Calcite Crystal Node (`c1_flora_cinnabar_ember_crystal_node`) — vs = 0.022m
export function buildCinnabarEmberCrystalNode(id, ctx = {}) {
  const g = grid(68, 74, 66, 0.022);
  const cx = 34;
  const cz = 33;

  // Fractured dark hematite ironstone & volcanic basalt host crust with glowing ember fissures (y = 0..18)
  g.ellipsoid(cx, 6, cz, 26, 7, 25, F.basaltDark);
  g.ellipsoid(cx + 2, 11, cz - 1, 21, 6, 20, F.ironCrust);
  strand(g, [[16, 12, 24], [34, 15, 33], [52, 11, 41]], F.emberGoldGlow, 1.8, MAT_GLOW);
  strand(g, [[25, 11, 47], [34, 15, 33], [44, 12, 18]], F.emberOrange, 1.6, MAT_GLOW);

  // 8 canted rhombohedral & hexagonal cinnabar-calcite crystal prisms glowing warm ember-gold!
  const nodes = [
    [cx, 12, cz, 3, 56, -2, 57, 8.8, true],
    [cx - 8, 11, cz + 5, -14, 43, 11, 46, 6.8, true],
    [cx + 9, 11, cz + 4, 14, 40, 10, 44, 6.5, true],
    [cx - 5, 11, cz - 8, -10, 38, -14, 42, 6.2, true],
    [cx + 7, 11, cz - 8, 13, 34, -13, 39, 5.8, false],
    [cx - 14, 9, cz - 1, -15, 22, 3, 27, 5.0, false],
    [cx + 14, 9, cz - 1, 15, 23, -3, 28, 5.0, false],
    [cx, 10, cz + 12, 2, 25, 15, 30, 5.2, true],
  ];
  for (const [x0, y0, z0, dx, dy, dz, len, rBase, glow] of nodes) {
    stampHexCrystalSpire(
      g,
      x0,
      y0,
      z0,
      dx,
      dy,
      dz,
      len,
      rBase,
      F.cinnabarDeep,
      F.cinnabarRed,
      glow ? F.emberGoldGlow : F.emberOrange,
      glow
    );
  }

  ensureSingleComponent(g, cx, 5, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 12-13: GOLDEN WHEAT RIDGE ROW & OAK-TRELLIS WINE GRAPE VINE
 * ========================================================================== */

// 12. Golden Wheat Ridge Row (`c1_flora_golden_wheat_ridge_row`) — vs = 0.020m
export function buildGoldenWheatRidgeRow(id, ctx = {}) {
  const g = grid(86, 64, 60, 0.02);

  // Double-ridged dark loam farmland soil bed with central irrigation furrow (x=4..82, z=5..55, y=0..13)
  g.box(4, 0, 5, 82, 5, 55, F.richLoam);
  for (const rz of [17, 43]) {
    for (let x = 5; x <= 81; x += 1) {
      for (let dz = -10; dz <= 10; dz += 1) {
        const h = 5 + Math.max(0, Math.round(7 * (1 - (dz * dz) / 100)));
        g.box(x, 5, rz + dz, x, h, rz + dz, Math.abs(dz) < 4 ? F.furrowSoil : F.richLoam);
      }
    }
  }
  // Border fieldstones & sprouting green clover along furrow edges
  g.ellipsoid(10, 6, 30, 4, 2.5, 3.5, F.slateRock);
  g.ellipsoid(75, 6, 30, 4, 2.5, 3.5, F.slateLight);
  for (let gx = 16; gx <= 70; gx += 12) {
    g.ellipsoid(gx, 6, 30, 3, 2, 2.5, F.mossBright);
  }

  // Two lush parallel rows of wind-swept golden winter wheat stalks & bowed bearded grain ears!
  for (const rz of [17, 43]) {
    for (let wx = 10; wx <= 74; wx += 5) {
      for (const oz of [-3, 1, 4]) {
        const sx = wx + (oz % 2);
        const sz = rz + oz;
        const h = 46 + ((wx * 3 + oz * 7) % 9);
        // Upright golden straw culm + green-gold basal leaf sheath
        strand(
          g,
          [
            [sx, 11, sz],
            [sx + 2, Math.round(h * 0.65), sz],
            [sx + 6, h, sz + 1],
          ],
          F.wheatStraw,
          1.0
        );
        strand(g, [[sx, 12, sz], [sx - 2, 23, sz + (oz > 0 ? 3 : -3)]], F.leafGoldTip, 0.9);
        // Heavy bowed stepped wheat ear & fine awns (麦芒)
        strand(
          g,
          [
            [sx + 5, h - 2, sz + 1],
            [sx + 9, h + 3, sz + 2],
            [sx + 13, h - 1, sz + 2],
          ],
          F.wheatEarGold,
          2.0
        );
        strand(g, [[sx + 12, h, sz + 2], [sx + 16, h - 2, sz + 2]], F.wheatSunTip, 0.9);
      }
    }
  }

  ensureSingleComponent(g, 43, 3, 30);
  return finish(id, g, ctx);
}

// 13. Oak-Trellis Wine Grape Vine (`c1_flora_trellis_wine_grape_vine`) — vs = 0.024m
export function buildTrellisWineGrapeVine(id, ctx = {}) {
  const g = grid(88, 76, 56, 0.024);
  const cz = 28;

  // Dressed vineyard stone curb & dry hillside loam bed uniting both oak T-posts (x=6..82, z=8..48, y=0..8)
  g.box(6, 0, 12, 82, 4, 44, F.richLoam);
  g.box(10, 4, 20, 78, 7, 36, F.furrowSoil);
  for (const px of [18, 70]) {
    g.box(px - 5, 0, cz - 7, px + 5, 9, cz + 7, F.slateRock);
    g.box(px - 3, 9, cz - 3, px + 3, 62, cz + 3, F.trellisDark);
    // Diagonal oak knee-braces along X and Z!
    strand(g, [[px, 44, cz], [px + (px < 44 ? 13 : -13), 58, cz]], F.trellisOak, 1.8);
    strand(g, [[px, 45, cz], [px, 58, cz - 14]], F.trellisOak, 1.8);
    strand(g, [[px, 45, cz], [px, 58, cz + 14]], F.trellisOak, 1.8);
  }

  // Overhead longitudinal oak beam & 7 transverse pergola cross-rafters (z = 6..50 -> 45+ Z span!)
  g.box(8, 58, cz - 3, 80, 63, cz + 3, F.trellisOak);
  for (let rx = 12; rx <= 76; rx += 10) {
    g.box(rx - 1, 62, 6, rx + 2, 65, 50, F.trellisOak);
  }

  // Gnarled woody old grapevines coiling up both posts & spreading across the pergola canopy!
  for (const [px, dir] of [
    [18, 1],
    [70, -1],
  ]) {
    const spiral = [];
    for (let y = 7; y <= 63; y += 4) {
      const a = y * 0.22 * dir;
      spiral.push([px + Math.cos(a) * 4.5, y, cz + Math.sin(a) * 4.5]);
    }
    strand(g, spiral, F.vineWood, 2.0);
  }
  strand(g, [[18, 63, cz], [36, 66, cz - 6], [54, 66, cz + 6], [70, 63, cz]], F.vineWood, 2.0);

  // Sun-dappled palmate green grape-leaf pergola canopy (y = 63..73)
  for (let lx = 14; lx <= 74; lx += 8) {
    for (const lz of [14, 24, 34, 43]) {
      g.ellipsoid(lx + ((lz % 3) - 1) * 2, 67 + ((lx + lz) % 3), lz, 7.5, 3.8, 6.5, (u, v, w) =>
        v > 69 ? F.leafSunlit(u, v, w) : v < 66 ? F.leafShadow(u, v, w) : F.leafJade(u, v, w)
      );
    }
  }

  // 7 heavy conical clusters of frosted deep-purple & ruby wine grapes hanging under the rafters!
  const bunches = [
    [28, 18, 14],
    [38, 36, 16],
    [45, 25, 17],
    [54, 16, 15],
    [60, 38, 14],
    [25, 39, 13],
    [63, 24, 15],
  ];
  for (const [bx, bz, dropLen] of bunches) {
    strand(g, [[bx, 65, bz], [bx, 63 - dropLen + 4, bz]], F.leafForest, 1.0);
    for (let h = 0; h < dropLen; h += 2) {
      const r = Math.max(1.6, 4.4 * (1 - h / (dropLen + 2)));
      g.ellipsoid(bx, 62 - h, bz, r, 2.0, r, (u, v, w) => {
        const k = (u + v + w) % 5;
        return (k === 0 ? F.grapeBloom : k <= 2 ? F.grapePurple : F.grapeRuby)(u, v, w);
      });
    }
  }

  ensureSingleComponent(g, 44, 3, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 1 FLORA V3 REGISTRY & UPGRADER (13 Upgraded; Cherry Exemplar Protected!)
 * ========================================================================== */

const PART1_FLORA_V3_SPECS = Object.freeze({
  c1_flora_summer_canopy_white_oak: {
    vs: 0.036,
    build: buildSummerCanopyWhiteOak,
    span: [128, 138, 119],
  },
  c1_flora_autumn_crimson_maple_tree: {
    vs: 0.035,
    build: buildAutumnCrimsonMapleTree,
    span: [118, 125, 103],
  },
  c1_flora_winter_snowladen_larch: {
    vs: 0.035,
    build: buildWinterSnowladenLarch,
    span: [108, 130, 105],
  },
  c1_flora_moonlight_orchid_clump: {
    vs: 0.018,
    build: buildMoonlightOrchidClump,
    span: [56, 67, 56],
  },
  c1_flora_dawn_briar_rose_bush: {
    vs: 0.019,
    build: buildDawnBriarRoseBush,
    span: [57, 54, 51],
  },
  c1_flora_frostspine_edelweiss_tuft: {
    vs: 0.018,
    build: buildFrostspineEdelweissTuft,
    span: [49, 54, 45],
  },
  c1_flora_mistfen_glow_cattail_reed: {
    vs: 0.02,
    build: buildMistfenGlowCattailReed,
    span: [54, 75, 51],
  },
  c1_flora_amber_chanterelle_cluster: {
    vs: 0.018,
    build: buildAmberChanterelleCluster,
    span: [61, 50, 45],
  },
  c1_flora_azure_spore_parasol_fungus: {
    vs: 0.018,
    build: buildAzureSporeParasolFungus,
    span: [55, 73, 46],
  },
  c1_flora_cinnabar_ember_crystal_node: {
    vs: 0.022,
    build: buildCinnabarEmberCrystalNode,
    span: [61, 69, 57],
  },
  c1_flora_golden_wheat_ridge_row: {
    vs: 0.02,
    build: buildGoldenWheatRidgeRow,
    span: [82, 59, 51],
  },
  c1_flora_trellis_wine_grape_vine: {
    vs: 0.024,
    build: buildTrellisWineGrapeVine,
    span: [78, 73, 45],
  },
});

const STAR_QUARTZ_V3_SPEC = Object.freeze({
  vs: 0.022,
  build: buildStarQuartzCrystalSpire,
  span: [59, 78, 51],
});

export function resolvePart1FloraSpec(id) {
  if (!id || id === GOLDEN_CHERRY_EXEMPLAR_ID) return null;
  if (id.endsWith('_quartz_crystal_spire') && id.startsWith('c1_flora_')) {
    return STAR_QUARTZ_V3_SPEC;
  }
  return PART1_FLORA_V3_SPECS[id] || null;
}

export function upgradeC1FloraPart1Entry(entry) {
  if (!entry || entry.id === GOLDEN_CHERRY_EXEMPLAR_ID) {
    return entry;
  }
  const cfg = resolvePart1FloraSpec(entry.id);
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
