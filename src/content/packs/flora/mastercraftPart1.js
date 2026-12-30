/**
 * @file src/content/packs/flora/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 10 (Carbon-04) + V3.2 Wave W01 (Carbon-07):
 * Part 1 / 2 V3 botanical, fungal, mineral-crystal, and agricultural sculptors.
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
import { upgrade as _atFwUpgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './fw_01_autumn_crimson_maple.js';

const GOLDEN_CHERRY_EXEMPLAR_ID = 'c1_flora_spring_blossom_cherry_tree';
const MAT_GLOW = 'emissive_lamp';
const MAPLE_ORIGIN_Y = -0.21;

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
  mapleBarkDark: paint('timber', 0x331f19),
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

function finishSubmergedFlora(id, g, ctx, originY) {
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

// 1. Summer Canopy White Oak (`c1_flora_summer_canopy_white_oak`) - vs = 0.036m, originY = -0.36m
// Reworked for W07 Carbon-04: zero base coaster disk, deep flaring anchor roots (minY = -0.36m),
// multi-bough airy crown (crownVoid >= 0.27) & block-quantized foliage (LOD0 <= 155k, LOD1 <= 48k).
export function buildSummerCanopyWhiteOak(id, ctx = {}) {
  const g = grid(126, 136, 124, 0.036);
  const cx = 63;
  const cz = 62;

  // 8 asymmetric gnarled buttress anchor roots plunging from collar (y = 10..28) to y = 0..2 (-0.36m)
  const rootSpecs = [
    [0.14, 30, 0],
    [0.92, 22, 1],
    [1.68, 32, 0],
    [2.44, 20, 2],
    [3.26, 29, 0],
    [4.05, 23, 1],
    [4.84, 31, 0],
    [5.58, 21, 1],
  ];
  for (let i = 0; i < rootSpecs.length; i += 1) {
    const [a, reach, tipY] = rootSpecs[i];
    const sway = (i % 2 === 0 ? 1 : -1) * 3.5;
    const p = (r, y, lat = 0) => [
      cx + r * Math.cos(a) - lat * Math.sin(a),
      y,
      cz + r * Math.sin(a) + lat * Math.cos(a),
    ];
    strand(
      g,
      [p(reach, tipY, sway), p(reach * 0.56, 7, sway * 0.5), p(9, 17, 0), p(3, 29, 0)],
      i % 2 === 0 ? F.oakBark : F.oakBarkDark,
      2.8
    );
    if (i % 3 === 0) {
      const [mx, , mz] = p(reach * 0.48, 9, sway * 0.35);
      g.ellipsoid(mx, 9, mz, 3.2, 1.8, 2.8, F.mossDeep);
    }
  }
  // Single angular mossy granite fieldstone wedged into one root cleft (non-circular)
  g.box(cx - 17, 4, cz + 9, cx - 9, 12, cz + 17, F.slateRock);
  g.box(cx - 16, 12, cz + 10, cx - 10, 13, cz + 15, F.mossBright);

  // Gnarled ancient white-oak main trunk + sturdy lower scaffold fork (natural trunk breadth & twists)
  strand(
    g,
    [[cx, 6, cz], [cx - 4, 26, cz + 2], [cx + 4, 48, cz - 2], [cx - 2, 72, cz + 1], [cx + 1, 98, cz]],
    F.oakBark,
    6.4
  );
  strand(
    g,
    [[cx + 2, 18, cz - 1], [cx + 11, 38, cz + 5], [cx + 17, 58, cz + 8]],
    F.oakBarkDark,
    4.3
  );
  strand(
    g,
    [[cx - 2, 24, cz + 1], [cx - 12, 44, cz - 6], [cx - 18, 62, cz - 9]],
    F.oakBarkDark,
    4.0
  );

  // 7-tone sunlit summer oak canopy palette quantized in 6x4x6 leaf tufts for clean greedy meshing
  const oakHex = [0x1c4521, 0x275c29, 0x357533, 0x478f3b, 0x5ea842, 0x7dc048, 0xa6cc4b];
  const boughs = [
    // [sx, sy, sz, mx, my, mz, tx, ty, tz, rx, ry, rz, bias]
    [-14, 52, -7, -30, 58, -14, -44, 56, -20, 10.6, 9.2, 10.2, 0],
    [15, 50, 7, 31, 56, 16, 44, 55, 23, 10.8, 9.2, 10.4, 0],
    [-6, 56, 3, -20, 64, 22, -33, 66, 38, 10.2, 8.8, 10.6, 1],
    [6, 58, -3, 21, 66, -21, 35, 65, -37, 10.4, 9.0, 10.2, 1],
    [-16, 64, -8, -31, 74, 4, -43, 78, 12, 10.6, 9.4, 10.0, 1],
    [16, 62, 7, 32, 73, -5, 44, 77, -12, 10.6, 9.4, 10.0, 1],
    [-3, 74, 2, -14, 85, -22, -24, 90, -36, 10.2, 9.0, 10.4, 2],
    [3, 76, -1, 15, 87, 21, 25, 92, 35, 10.2, 9.2, 10.4, 2],
    [-4, 86, 1, -21, 97, 10, -31, 103, 17, 10.4, 9.4, 10.0, 2],
    [4, 88, -1, 21, 99, -10, 31, 105, -16, 10.4, 9.4, 10.0, 2],
    [-2, 96, 1, -11, 110, -8, -15, 117, -12, 11.0, 9.8, 10.6, 3],
    [2, 98, 0, 10, 112, 9, 13, 120, 12, 11.2, 10.0, 10.8, 3],
  ];

  for (const [idx, [sx, sy, sz, mx, my, mz, tx, ty, tz, rx, ry, rz, bias]] of boughs.entries()) {
    strand(
      g,
      [[cx + sx, sy, cz + sz], [cx + mx, my, cz + mz], [cx + tx, ty, cz + tz]],
      idx % 2 === 0 ? F.oakBark : F.oakBarkDark,
      2.3
    );
    const subOffsets = idx % 3 === 0 ? [[0, 0, 0, 0.96]] : [[0, 0, 0, 0.94], [idx % 2 === 0 ? -5 : 5, 5, 4, 0.68]];
    for (const [ox, oy, oz, sc] of subOffsets) {
      const lx = cx + tx + ox;
      const ly = ty + oy;
      const lz = cz + tz + oz;
      g.ellipsoid(lx, ly, lz, rx * sc, ry * sc, rz * sc, (u, v, w) => {
        const patch = (Math.floor(u / 7) + Math.floor(w / 7) + Math.floor(v / 5)) % 3;
        const grad = Math.floor((v - (ly - ry * sc)) / Math.max(2.6, ry * sc * 0.42));
        const ti = Math.max(0, Math.min(6, grad + bias + patch - 1));
        return oakHex[ti];
      });
    }
  }

  // High sunlit crown apex cluster with lateral sky gaps below
  strand(g, [[cx + 1, 98, cz], [cx - 1, 121, cz + 1]], F.oakBark, 2.4);
  g.ellipsoid(cx - 1, 124, cz + 1, 12.5, 9.6, 12.0, (u, v, w) => {
    const patch = (Math.floor(u / 6) + Math.floor(w / 6)) % 2;
    return v > 126 ? oakHex[6] : oakHex[4 + patch];
  });

  ensureSingleComponent(g, cx, 10, cz);
  return finishSubmergedFlora(id, g, ctx, -0.36);
}

// 2. Autumn Crimson Maple Tree (`c1_flora_autumn_crimson_maple_tree`) — vs = 0.035m, originY = -0.21m
// Reworked per Calibration #03:
// - Zero circular base coaster disk; asymmetric flaring anchor roots descending to minY = -0.21m
// - Zero horizontal pancake canopy pads; eccentric billowing 3D foliage clusters with sky-light voids
export function buildAutumnCrimsonMapleTree(id, ctx = {}) {
  const g = grid(128, 138, 126, 0.035);
  const cx = 64;
  const cz = 63;

  // 7 asymmetric gnarled flaring anchor roots plunging from collar (y = 8..30) to y = 0..2 (-0.21m below ground)
  const rootSpecs = [
    [0.18, 28, 0],
    [1.08, 21, 1],
    [1.92, 30, 0],
    [2.78, 18, 2],
    [3.68, 27, 0],
    [4.62, 22, 1],
    [5.46, 26, 0],
  ];
  for (let i = 0; i < rootSpecs.length; i += 1) {
    const [a, reach, tipY] = rootSpecs[i];
    const bend = (i % 2 === 0 ? 1 : -1) * 4;
    const p = (r, y, lat = 0) => [
      cx + r * Math.cos(a) - lat * Math.sin(a),
      y,
      cz + r * Math.sin(a) + lat * Math.cos(a),
    ];
    strand(
      g,
      [p(reach, tipY, bend), p(reach * 0.58, 6, bend * 0.5), p(8, 16, 0), p(2, 29, 0)],
      i % 2 === 0 ? F.mapleBark : F.mapleBarkDark,
      2.7
    );
    // Mossy root-bark ridge & sparse fallen crimson leaf pocket clinging to surface root collar (y = 6..8)
    if (i % 2 === 0) {
      const [lx, , lz] = p(reach * 0.52, 7, bend * 0.4);
      g.ellipsoid(lx, 7, lz, 3.2, 1.8, 2.8, i === 2 ? F.mossDeep : F.mapleCrimson);
    }
  }
  // Single asymmetric angular mossy boulder wedged into one root cleft (non-circular!)
  g.box(cx + 8, 3, cz - 14, cx + 17, 10, cz - 6, F.slateRock);
  g.box(cx + 9, 10, cz - 13, cx + 15, 11, cz - 8, F.mossBright);

  // Twin sinuous counter-curving dark maple trunks diverging above the root flare
  strand(
    g,
    [[cx, 4, cz], [cx - 3, 24, cz + 2], [cx - 12, 50, cz - 4], [cx - 8, 80, cz + 3], [cx - 13, 104, cz - 2]],
    F.mapleBark,
    5.4
  );
  strand(
    g,
    [[cx + 1, 20, cz], [cx + 10, 44, cz + 5], [cx + 15, 70, cz - 3], [cx + 9, 94, cz + 2], [cx + 4, 116, cz - 1]],
    F.mapleBarkDark,
    4.5
  );

  // Eccentric, multi-height crooked boughs carrying plump 3D foliage tufts (rx ~ ry ~ rz, zero flat pancakes!)
  const maplePalette = [0x611717, 0x821e1e, 0xa82523, 0xc93525, 0xe04f24, 0xeb7324, 0xf29c2b, 0xf7c23b];
  const boughs = [
    // [sx, sy, sz, mx, my, mz, tx, ty, tz, rx, ry, rz, shadeBias]
    [-10, 48, -2, -26, 54, -10, -43, 52, -16, 9.5, 8.2, 9.0, 0],
    [-11, 53, -3, -24, 62, 14, -37, 65, 29, 9.0, 8.0, 9.5, 1],
    [12, 46, 4, 27, 52, 15, 42, 50, 23, 9.5, 8.4, 9.2, 0],
    [13, 55, 2, 26, 61, -16, 38, 59, -31, 9.2, 8.0, 9.0, 1],
    [-9, 68, 1, -25, 76, 4, -39, 79, 8, 9.6, 8.6, 8.8, 1],
    [-8, 74, 2, -16, 83, -20, -24, 86, -37, 9.0, 8.2, 9.4, 2],
    [14, 68, -2, 29, 75, -6, 41, 78, -10, 9.4, 8.4, 8.8, 1],
    [12, 76, -1, 20, 85, 19, 27, 89, 36, 9.2, 8.5, 9.2, 2],
    [-11, 88, 1, -24, 96, -12, -33, 100, -21, 9.0, 8.4, 8.8, 2],
    [10, 88, 1, 24, 97, 11, 33, 102, 19, 9.2, 8.6, 9.0, 2],
    [-12, 98, -1, -21, 108, 11, -26, 113, 19, 9.4, 8.8, 9.0, 3],
    [7, 102, 1, 17, 111, -12, 23, 116, -20, 9.0, 8.6, 8.8, 3],
    [-13, 104, -2, -16, 116, -4, -14, 123, -3, 10.2, 9.2, 9.8, 3],
    [4, 114, -1, 6, 123, 4, 5, 128, 6, 10.6, 9.4, 10.2, 4],
  ];

  for (const [idx, [sx, sy, sz, mx, my, mz, tx, ty, tz, rx, ry, rz, bias]] of boughs.entries()) {
    strand(
      g,
      [[cx + sx, sy, cz + sz], [cx + mx, my, cz + mz], [cx + tx, ty, cz + tz]],
      idx % 2 === 0 ? F.mapleBark : F.mapleBarkDark,
      2.1
    );

    // Primary billowing 3D tuft + two oblique ascending/drooping sub-clusters (deep vertical relief!)
    const offsets = idx % 2 === 0
      ? [[0, 0, 0, 0.96], [-5, 5, idx % 3 === 0 ? 4 : -4, 0.74], [4, -4, idx % 3 === 0 ? -5 : 5, 0.7]]
      : [[0, 0, 0, 0.96], [5, 4, idx % 3 === 0 ? -4 : 4, 0.76]];
    for (const [ox, oy, oz, sc] of offsets) {
      const lx = cx + tx + ox;
      const ly = ty + oy;
      const lz = cz + tz + oz;
      g.ellipsoid(lx, ly, lz, rx * sc, ry * sc, rz * sc, (u, v, w) => {
        const patch = (Math.floor(u / 6) + Math.floor(w / 6) + Math.floor(v / 4)) % 3;
        const grad = Math.floor((v - (ly - ry * sc)) / Math.max(2.4, ry * sc * 0.38));
        const tierIdx = Math.max(0, Math.min(7, grad + bias + patch - 1));
        return maplePalette[tierIdx];
      });
    }
  }

  ensureSingleComponent(g, cx, 5, cz);
  return finishSubmergedFlora(id, g, ctx, MAPLE_ORIGIN_Y);
}

// 3. Winter Snow-Laden Larch (`c1_flora_winter_snowladen_larch`) - vs = 0.035m, originY = -0.385m
// Reworked for W07 Carbon-04: zero base snow coaster disk, deep flaring anchor roots (minY = -0.385m),
// airy drooping snow-laden boughs & quantized snow/needle clusters (LOD0 <= 155k, LOD1 <= 48k).
export function buildWinterSnowladenLarch(id, ctx = {}) {
  const g = grid(112, 134, 110, 0.035);
  const cx = 56;
  const cz = 55;

  // 7 asymmetric flaring subalpine larch anchor roots plunging from collar (y = 11..27) to y = 0..2 (-0.385m)
  const rootSpecs = [
    [0.22, 28, 0],
    [1.14, 21, 1],
    [2.02, 30, 0],
    [2.94, 19, 2],
    [3.82, 27, 0],
    [4.72, 22, 1],
    [5.54, 26, 0],
  ];
  for (let i = 0; i < rootSpecs.length; i += 1) {
    const [a, reach, tipY] = rootSpecs[i];
    const bend = (i % 2 === 0 ? 1 : -1) * 3.2;
    const p = (r, y, lat = 0) => [
      cx + r * Math.cos(a) - lat * Math.sin(a),
      y,
      cz + r * Math.sin(a) + lat * Math.cos(a),
    ];
    strand(
      g,
      [p(reach, tipY, bend), p(reach * 0.56, 8, bend * 0.4), p(8, 18, 0), p(2, 28, 0)],
      F.larchBark,
      2.6
    );
    if (i % 2 === 0) {
      const [sx, , sz] = p(reach * 0.46, 11, bend * 0.3);
      g.ellipsoid(sx, 11, sz, 3.0, 1.8, 2.8, 0xe1ebf5);
    }
  }
  // Asymmetric snow-hooded alpine slate blocks wedged into one root cleft (zero circular coaster)
  g.box(cx + 8, 4, cz - 15, cx + 17, 12, cz - 7, F.slateRock);
  g.box(cx + 9, 12, cz - 14, cx + 16, 14, cz - 8, 0xf7fbff);

  // Wind-curved subalpine larch trunk with gentle S-bend and low fork spur
  strand(
    g,
    [[cx, 6, cz], [cx + 3, 38, cz - 2], [cx - 3, 76, cz + 2], [cx + 1, 112, cz], [cx, 127, cz]],
    F.larchBark,
    5.0
  );
  strand(g, [[cx + 2, 24, cz - 1], [cx + 10, 40, cz + 5]], F.larchBark, 3.1);

  const larchHex = [0x1a382c, 0x264f3d, 0x3b6b56, 0x6f99ad, 0xc2d2e0, 0xe1ebf5, 0xf7fbff];
  const whorls = [
    { y: 34, r: 46, branches: 6, drop: 7 },
    { y: 54, r: 38, branches: 6, drop: 6 },
    { y: 73, r: 31, branches: 5, drop: 5 },
    { y: 91, r: 23, branches: 5, drop: 4 },
    { y: 108, r: 15, branches: 4, drop: 3 },
  ];

  for (const [wIdx, wh] of whorls.entries()) {
    for (let b = 0; b < wh.branches; b += 1) {
      const a = (b / wh.branches) * Math.PI * 2 + wIdx * 0.52 + (b % 2) * 0.14;
      const yOff = (b % 3) * 2 - 2;
      const reach = wh.r - (b % 2) * 3;
      const mx = cx + Math.cos(a) * (reach * 0.54);
      const mz = cz + Math.sin(a) * (reach * 0.54);
      const tx = cx + Math.cos(a) * reach;
      const tz = cz + Math.sin(a) * reach;
      const wy = wh.y + yOff;
      const my = wy - Math.round(wh.drop * 0.45);
      const ty = wy - wh.drop;

      strand(g, [[cx, wy + 2, cz], [mx, my, mz], [tx, ty, tz]], F.larchBark, 1.8);
      for (const [frac, sc] of [[0.56, 0.86], [0.94, 1.0]]) {
        const px = cx + Math.cos(a) * (reach * frac);
        const pz = cz + Math.sin(a) * (reach * frac);
        const py = wy + 1 - Math.round(wh.drop * frac);
        const rx = Math.max(5.2, reach * 0.18 * sc);
        const ry = Math.max(4.6, rx * 0.82);
        g.ellipsoid(px, py, pz, rx, ry, rx, (u, v, w) => {
          const patch = (Math.floor(u / 7) + Math.floor(w / 7)) % 2;
          const rel = (v - py) / ry;
          if (rel > 0.34) return larchHex[6];
          if (rel > 0.08) return larchHex[4 + patch];
          if (rel > -0.22) return larchHex[2 + patch];
          return larchHex[patch];
        });
      }
      if (wIdx <= 3 && b % 2 === 0) {
        strand(g, [[tx, ty - 1, tz], [tx, ty - 6, tz]], F.rimeIce, 1.0, MAT_GLOW);
      }
    }
  }
  g.ellipsoid(cx, 122, cz, 7.2, 6.8, 7.2, (u, v) => (v > 123 ? 0xf7fbff : 0x2d5944));
  g.ellipsoid(cx, 128, cz, 4.5, 5.0, 4.5, 0xf7fbff);

  ensureSingleComponent(g, cx, 11, cz);
  return finishSubmergedFlora(id, g, ctx, -0.385);
}

/* ============================================================================
 * 4-7: WOODLAND ORCHID, BRIAR ROSE BUSH, ALPINE EDELWEISS & FEN CATTAIL REED
 * ========================================================================== */

// 4. Moonlight Orchid Clump (`c1_flora_moonlight_orchid_clump`) - vs = 0.018m
// Coaster disk removed: epiphytic orchid clump rooted onto a crooked, forked mossy deadwood branch & slate shard
export function buildMoonlightOrchidClump(id, ctx = {}) {
  const g = grid(66, 72, 62, 0.018);
  const cx = 33;
  const cz = 31;

  // Crooked mossy deadwood nurse-branch & forked bark spur (y = 0..12, asymmetric Y-shape, zero round disk!)
  strand(g, [[10, 3, 18], [26, 5, 29], [41, 6, 27], [55, 3, 41]], F.rottenLog, 3.8);
  strand(g, [[28, 4, 30], [18, 2, 46]], F.oakBarkDark, 3.0);
  g.ellipsoid(10, 4, 18, 2.0, 3.5, 3.5, F.logEndgrain);
  g.box(36, 0, 14, 45, 7, 22, F.slateRock);
  // Irregular moss cushions gripping the branch fork (not touching ground as a disk)
  g.ellipsoid(cx, 9, cz, 8.5, 4.0, 7.0, F.mossDeep);
  g.ellipsoid(cx + 6, 8, cz - 3, 6.5, 3.5, 5.5, F.mossBright);
  // Epiphytic silver air-roots clasping the deadwood limb
  strand(g, [[cx - 3, 10, cz + 2], [21, 3, 39]], F.sageSilver, 1.1);
  strand(g, [[cx + 4, 10, cz - 1], [47, 4, 34]], F.sageSilver, 1.1);

  // 10 overarching strap-like dark-jade sword leaves radiating from the moss crown
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 + 0.18;
    const reach = 23 + (i % 2) * 4;
    const archY = 25 + (i % 3) * 4;
    const tipY = 12 + (i % 2) * 4;
    const p = (r, y) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
    strand(g, [p(3, 10), p(reach * 0.52, archY), p(reach, tipY)], i % 2 === 0 ? F.leafJade : F.leafForest, 2.0);
  }

  // 3 graceful arching flower scapes carrying cascading glowing moonlit-orchid blossoms
  const scapes = [
    { dirA: 0.35, reach: 21, peakY: 65, blooms: [0.55, 0.78, 1.0] },
    { dirA: 2.45, reach: 19, peakY: 58, blooms: [0.6, 0.85, 1.0] },
    { dirA: 4.45, reach: 18, peakY: 52, blooms: [0.65, 0.95] },
  ];
  for (const sc of scapes) {
    const p = (r, y) => [cx + r * Math.cos(sc.dirA), y, cz + r * Math.sin(sc.dirA)];
    const pts = [
      p(2, 10),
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

  ensureSingleComponent(g, cx, 6, cz);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y <= 6 && r < 95 && gr < 75 && b < 65) return 'soil';
    if (y <= 14 && Math.abs(r - b) < 22 && Math.abs(r - gr) < 22 && r < 145) return 'stone';
    if (r > gr + 12 && r > 65 && b < 80 && y <= 14) return 'timber';
    return 'foliage';
  });
  return finish(id, g, ctx);
}

// 5. Dawn Briar Rose Bush (`c1_flora_dawn_briar_rose_bush`) - vs = 0.019m
// Grounded mossy root flare, loose arching bramble clusters, serrated leaf tufts & cupped rose petals
export function buildDawnBriarRoseBush(id, ctx = {}) {
  const g = grid(72, 62, 68, 0.019);
  const cx = 36;
  const cz = 34;

  let _s = 1482091731 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  // Helper to stamp a cupped open briar rose blossom oriented outward along (nx, ny, nz)
  const stampCuppedRose = (rx, ry, rz, rad, nx, ny, nz, isBud = false) => {
    const nl = Math.hypot(nx, ny, nz) || 1;
    const ux = nx / nl;
    const uy = ny / nl;
    const uz = nz / nl;
    // Build tangent basis
    const refX = Math.abs(uy) > 0.85 ? 1 : 0;
    const refY = Math.abs(uy) > 0.85 ? 0 : 1;
    const refZ = 0;
    let tx = uy * refZ - uz * refY;
    let ty = uz * refX - ux * refZ;
    let tz = ux * refY - uy * refX;
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl; ty /= tl; tz /= tl;
    const bx = uy * tz - uz * ty;
    const by = uz * tx - ux * tz;
    const bz = ux * ty - uy * tx;

    // Green calyx cup directly underneath the rose
    g.ellipsoid(rx - ux * 1.4, ry - uy * 1.4, rz - uz * 1.4, rad * 0.42, rad * 0.38, rad * 0.42, F.leafForest);

    if (isBud) {
      g.ellipsoid(rx, ry, rz, rad * 0.48, rad * 0.56, rad * 0.48, F.roseCoral);
      g.ellipsoid(rx + ux * 1.1, ry + uy * 1.1, rz + uz * 1.1, rad * 0.3, rad * 0.38, rad * 0.3, F.roseCrimson);
      return;
    }

    // Ring of 5 separated curved outer blush petals forming an open cup
    const petals = 5;
    for (let p = 0; p < petals; p++) {
      const pa = (p / petals) * Math.PI * 2 + rx * 0.13;
      const ca = Math.cos(pa);
      const sa = Math.sin(pa);
      const px = rx + (tx * ca + bx * sa) * (rad * 0.62) + ux * (rad * 0.16);
      const py = ry + (ty * ca + by * sa) * (rad * 0.62) + uy * (rad * 0.16);
      const pz = rz + (tz * ca + bz * sa) * (rad * 0.62) + uz * (rad * 0.16);
      g.ellipsoid(px, py, pz, rad * 0.46, rad * 0.36, rad * 0.46, p % 2 === 0 ? F.roseBlush : F.roseCoral);
    }
    // Recessed inner crimson petal ring (slightly pulled inward along normal)
    for (let p = 0; p < 4; p++) {
      const pa = (p / 4) * Math.PI * 2 + 0.4 + rz * 0.1;
      const ca = Math.cos(pa);
      const sa = Math.sin(pa);
      const px = rx + (tx * ca + bx * sa) * (rad * 0.32) - ux * (rad * 0.05);
      const py = ry + (ty * ca + by * sa) * (rad * 0.32) - uy * (rad * 0.05);
      const pz = rz + (tz * ca + bz * sa) * (rad * 0.32) - uz * (rad * 0.05);
      g.ellipsoid(px, py, pz, rad * 0.3, rad * 0.28, rad * 0.3, F.roseCrimson);
    }
    // Recessed golden stamen core inside the bottom of the cup
    g.ellipsoid(rx - ux * 0.25, ry - uy * 0.25, rz - uz * 0.25, 1.0, 1.0, 1.0, F.roseGoldEdge);
  };

  // Helper to stamp a small irregular serrated leaf tuft cluster along a bramble cane
  const stampLeafTuft = (lx, ly, lz, scale, toneOffset) => {
    const rMain = 3.2 * scale;
    g.ellipsoid(lx, ly, lz, rMain, rMain * 0.72, rMain * 0.85, (u, v, w) =>
      v > ly + 1.2 ? (toneOffset > 0.4 ? F.leafSunlit(u, v, w) : F.leafJade(u, v, w))
        : v < ly - 1.2 ? F.leafShadow(u, v, w) : F.leafForest(u, v, w)
    );
    // Pointed serrated leaf sub-tips sticking out asymmetrically
    for (let t = 0; t < 3; t++) {
      const ta = (t / 3) * Math.PI * 2 + (lx + lz) * 0.25;
      const ox = lx + Math.cos(ta) * (rMain * 0.9);
      const oy = ly + (t === 0 ? 1.2 : -0.6);
      const oz = lz + Math.sin(ta) * (rMain * 0.9);
      g.ellipsoid(ox, oy, oz, 1.9 * scale, 1.15 * scale, 1.6 * scale, t === 0 ? F.leafJade : F.leafForest);
    }
  };

  // 1. Irregular grounded mossy root flare & tucked hedgerow stones (zero flat cookie disc!)
  const rootLobes = [
    [0.18, 15, 2.3],
    [1.22, 11, 1.9],
    [2.35, 16, 2.4],
    [3.42, 13, 2.1],
    [4.48, 15, 2.2],
    [5.45, 10, 1.8],
  ];
  for (let i = 0; i < rootLobes.length; i++) {
    const [ang, reach, thick] = rootLobes[i];
    const ex = cx + Math.cos(ang) * reach;
    const ez = cz + Math.sin(ang) * reach;
    strand(
      g,
      [
        [ex, 0.5, ez],
        [cx + Math.cos(ang) * (reach * 0.55), 3.6, cz + Math.sin(ang) * (reach * 0.55)],
        [cx + Math.cos(ang) * 2.5, 8.0, cz + Math.sin(ang) * 2.5],
      ],
      i % 2 === 0 ? F.vineWood : F.richLoam,
      thick
    );
    // Low mossy cushion tucked between root flares
    const mx = cx + Math.cos(ang + 0.45) * (reach * 0.55);
    const mz = cz + Math.sin(ang + 0.45) * (reach * 0.55);
    g.ellipsoid(mx, 1.8, mz, 5.2, 2.2, 4.6, (u, v, w) => (v > 2.2 ? F.mossBright(u, v, w) : F.mossDeep(u, v, w)));
  }
  // Central flared gnarled root crown seated flush at y = 0
  g.ellipsoid(cx, 2.5, cz, 7.5, 3.8, 7.0, F.richLoam);
  g.ellipsoid(cx + 1, 5.5, cz - 1, 4.8, 3.5, 4.6, F.vineWood);
  // Two small asymmetric mossy fieldstones nestled in the root hollow
  g.ellipsoid(cx - 8, 2.2, cz + 7, 4.5, 2.8, 3.6, F.slateRock);
  g.ellipsoid(cx + 9, 1.8, cz - 6, 3.8, 2.3, 3.2, F.slateLight);

  // 2. Nine loose arching thorny bramble canes with natural negative space (NO spherical beehive!)
  const canes = [
    { ang: 0.15, midR: 9, midY: 36, endR: 22, endY: 26, hasRose: true, isBud: false },
    { ang: 0.85, midR: 11, midY: 42, endR: 23, endY: 31, hasRose: true, isBud: false },
    { ang: 1.55, midR: 8, midY: 49, endR: 17, endY: 42, hasRose: true, isBud: false },
    { ang: 2.25, midR: 12, midY: 38, endR: 25, endY: 24, hasRose: true, isBud: true },
    { ang: 2.95, midR: 10, midY: 45, endR: 22, endY: 34, hasRose: true, isBud: false },
    { ang: 3.68, midR: 9, midY: 33, endR: 21, endY: 22, hasRose: true, isBud: false },
    { ang: 4.38, midR: 11, midY: 46, endR: 23, endY: 35, hasRose: true, isBud: false },
    { ang: 5.08, midR: 8, midY: 51, endR: 16, endY: 45, hasRose: true, isBud: false },
    { ang: 5.75, midR: 11, midY: 37, endR: 24, endY: 27, hasRose: true, isBud: true },
  ];

  for (let i = 0; i < canes.length; i++) {
    const c = canes[i];
    const dx = Math.cos(c.ang);
    const dz = Math.sin(c.ang);
    const p0 = [cx + dx * 2, 6, cz + dz * 2];
    const p1 = [cx + dx * c.midR, c.midY * 0.62, cz + dz * c.midR];
    const p2 = [cx + dx * (c.midR + 4), c.midY, cz + dz * (c.midR + 4)];
    const p3 = [cx + dx * c.endR, c.endY, cz + dz * c.endR];
    strand(g, [p0, p1, p2, p3], F.vineWood, 1.35);

    // Organic leaf tufts scattered along the lower, mid, and arching upper cane segments
    stampLeafTuft(p1[0], p1[1] + 2, p1[2], 1.15 + rnd() * 0.25, 0.2);
    stampLeafTuft(p2[0] - dx * 2.5, p2[1] - 1, p2[2] - dz * 2.5, 1.05 + rnd() * 0.25, 0.6);
    stampLeafTuft(p3[0] - dx * 3.5, p3[1] + 1.5, p3[2] - dz * 3.5, 0.85 + rnd() * 0.2, 0.8);

    // Subtle bramble side-twigs near lower base for airy fullness
    if (i % 2 === 0) {
      const sa = c.ang + 0.32;
      const sdx = Math.cos(sa);
      const sdz = Math.sin(sa);
      strand(g, [p1, [cx + sdx * 15, c.midY * 0.48, cz + sdz * 15]], F.vineWood, 0.95);
      stampLeafTuft(cx + sdx * 15, c.midY * 0.48, cz + sdz * 15, 0.95, 0.3);
    }

    // Open cupped rose blossom (or tapered bud) terminating the arching cane
    if (c.hasRose) {
      stampCuppedRose(p3[0], p3[1] + 1.5, p3[2], c.isBud ? 4.0 : 5.0, dx * 0.7, 0.7, dz * 0.7, c.isBud);
    }
  }

  // Two high central arching sprays so silhouette reads lush and natural from top-down and side views
  stampLeafTuft(cx + 2, 34, cz - 2, 1.15, 0.5);
  stampLeafTuft(cx - 4, 28, cz + 4, 1.1, 0.35);
  stampCuppedRose(cx + 1, 47, cz + 3, 5.2, 0.1, 0.95, 0.25, false);
  stampCuppedRose(cx - 6, 41, cz - 5, 4.6, -0.3, 0.88, -0.3, false);
  stampCuppedRose(cx + 10, 32, cz + 11, 4.4, 0.5, 0.72, 0.5, false);

  ensureSingleComponent(g, cx, 4, cz);
  _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > gr + 28 && r > 140) return 'blossom';
    if (gr > r + 10 && gr > b + 6) return y <= 5 ? 'moss' : 'foliage';
    if (Math.abs(r - gr) < 16 && Math.abs(gr - b) < 18 && y <= 6 && r > 80) return 'stone';
    if (y <= 5 && r < 110 && gr < 90) return 'soil';
    return 'bark';
  });
  return finish(id, g, ctx);
}

// 6. Frostspine Edelweiss Tuft (`c1_flora_frostspine_edelweiss_tuft`) - vs = 0.018m
// Coaster disk removed: jagged three-pronged fractured alpine slate crevice & scree shards
export function buildFrostspineEdelweissTuft(id, ctx = {}) {
  const g = grid(62, 58, 58, 0.018);
  const cx = 31;
  const cz = 29;

  // Jagged V/Y-shaped alpine slate rock ribs & tilted scree blocks (zero round base coaster!)
  strand(g, [[10, 3, 14], [25, 6, 26], [cx, 9, cz]], F.slateLight, 3.8);
  strand(g, [[cx, 9, cz], [41, 6, 23], [52, 3, 18]], F.slateRock, 3.6);
  strand(g, [[28, 7, 29], [34, 5, 39], [39, 3, 47]], F.slateRock, 3.5);
  g.box(12, 0, 13, 22, 11, 21, F.slateLight);
  g.box(40, 0, 17, 50, 10, 25, F.slateRock);
  g.box(33, 0, 38, 42, 9, 46, F.slateRock);
  // Rime-snow pockets tucked into the rock clefts + small alpine moss cushion in the crevice fork
  g.box(14, 11, 15, 20, 13, 19, F.snowPure);
  g.box(42, 10, 19, 48, 12, 23, F.snowMid);
  g.ellipsoid(cx, 11, cz, 7.5, 3.5, 7.0, F.mossDeep);

  // Silvery-sage woolly basal rosette leaves
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    strand(
      g,
      [
        [cx, 12, cz],
        [cx + Math.cos(a) * 12, 18 + (i % 2) * 2, cz + Math.sin(a) * 11],
        [cx + Math.cos(a) * 20, 15, cz + Math.sin(a) * 19],
      ],
      i % 2 === 0 ? F.sageSilver : F.sageWool,
      1.6
    );
  }

  // 6 fuzzy silver stems crowned with star-shaped white-felt edelweiss bract heads & golden centers
  const heads = [
    [cx, 50, cz, 9.5],
    [cx - 12, 42, cz + 8, 8.0],
    [cx + 13, 44, cz + 6, 8.2],
    [cx - 10, 39, cz - 10, 7.6],
    [cx + 11, 40, cz - 9, 7.8],
    [cx + 1, 36, cz + 14, 7.4],
  ];
  for (const [hx, hy, hz, bractLen] of heads) {
    strand(g, [[cx + (hx - cx) * 0.25, 12, cz + (hz - cz) * 0.25], [hx, hy - 1, hz]], F.sageSilver, 1.5);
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

  ensureSingleComponent(g, cx, 9, cz);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > 205 && gr > 210 && b > 215 && y < 18) return 'snow';
    if (y <= 14 && Math.abs(r - b) < 22 && Math.abs(r - gr) < 22) return 'stone';
    if (r > gr + 12 && b < 85 && y <= 14) return 'soil';
    return 'foliage';
  });
  return finish(id, g, ctx);
}

// 7. Mistfen Glow Cattail Reed (`c1_flora_mistfen_glow_cattail_reed`) — vs = 0.020m
// Coaster disk removed: S-curved forked marsh rhizome & peat hummock bank
export function buildMistfenGlowCattailReed(id, ctx = {}) {
  const g = grid(64, 78, 60, 0.02);
  const cx = 32;
  const cz = 30;

  // Forked S-curved marsh peat hummock & tangled cattail rhizomes (zero circular mud pad!)
  strand(g, [[13, 3, 17], [24, 5, 26], [33, 6, 30], [41, 5, 34], [50, 3, 43]], F.fenMud, 4.0);
  strand(g, [[25, 4, 27], [22, 3, 36]], F.mossDeep, 3.2);
  strand(g, [[37, 4, 31], [40, 3, 22]], F.fenMud, 3.2);
  strand(g, [[32, 5, 30], [33, 4, 41]], F.mossBright, 3.0);
  // Small glinting marsh-water puddle & mossy tussock tucked inside one bend of the rhizome fork
  g.box(27, 1, 21, 35, 3, 26, F.fenWater);
  g.ellipsoid(18, 4, 21, 3.5, 1.5, 3.0, F.leafJade);

  // Dense arching marsh reed blades rooted along the forked rhizome crown
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const h = 36 + (i % 4) * 8;
    const bx = cx + Math.cos(a) * (4 + (i % 3) * 2.5);
    const bz = cz + Math.sin(a) * (4 + (i % 3) * 2.5);
    strand(g, [[cx, 5, cz], [bx, 5, bz]], F.mossDeep, 1.6);
    strand(
      g,
      [
        [bx, 5, bz],
        [bx + Math.cos(a) * 6, Math.round(h * 0.65), bz + Math.sin(a) * 6],
        [bx + Math.cos(a) * 14, h, bz + Math.sin(a) * 14],
      ],
      i % 2 === 0 ? F.leafJade : F.leafForest,
      1.2
    );
  }

  // 6 tall cattail stalks with velvety brown spikes & glowing celadon-amber fen-dew tips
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
    strand(g, [[cx, 5, cz], [sx, 5, sz]], F.fenMud, 1.8);
    strand(g, [[sx, 5, sz], [tx, topY, tz]], F.leafSunlit, 1.3);
    for (let y = topY - 15; y <= topY - 4; y += 1) {
      const f = (y - 5) / (topY - 5);
      g.ellipsoid(sx + leanX * f, y, sz + leanZ * f, 2.8, 1.4, 2.8, F.cattailVelvet);
    }
    g.ellipsoid(tx, topY - 1, tz, 2.3, 2.8, 2.3, F.fenDewGlow, MAT_GLOW);
  }

  ensureSingleComponent(g, cx, 5, cz);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y <= 8 && r < 95 && gr < 75 && b < 65) return 'soil';
    if (y <= 10 && Math.abs(r - b) < 22 && Math.abs(r - gr) < 22) return 'stone';
    return 'foliage';
  });
  return finish(id, g, ctx);
}

/* ============================================================================
 * 8-9: GOURMET CHANTERELLE CLUSTER & BIOLUMINESCENT AZURE PARASOL FUNGUS
 * ========================================================================== */

// 8. Amber Chanterelle Cluster (`c1_flora_amber_chanterelle_cluster`) - vs = 0.018m (UNTOUCHED)
export function buildAmberChanterelleCluster(id, ctx = {}) {
  const g = grid(66, 54, 58, 0.018);

  g.ellipsoid(33, 4, 29, 26, 4.5, 22, F.richLoam);
  strand(g, [[10, 9, 24], [33, 11, 27], [56, 8, 31]], F.rottenLog, 7);
  g.ellipsoid(10, 9, 24, 2, 6, 6, F.logEndgrain);
  g.ellipsoid(33, 14, 27, 19, 3.5, 9, F.mossBright);
  g.ellipsoid(22, 6, 41, 6, 1.5, 5, F.mapleCrimson);
  g.ellipsoid(46, 6, 17, 6, 1.5, 5, F.mapleAmber);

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
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y <= 7 && r < 95 && gr < 75 && b < 65) return 'soil';
    if (y <= 15 && r > gr + 12 && b < 85 && r < 145) return 'timber';
    return 'foliage';
  });
  return finish(id, g, ctx);
}

// 9. Azure Spore Parasol Fungus (`c1_flora_azure_spore_parasol_fungus`) - vs = 0.018m
// Coaster disk removed: forked mossy root-wood & angular cave-basalt shards laced with glowing mycelium
export function buildAzureSporeParasolFungus(id, ctx = {}) {
  const g = grid(66, 76, 62, 0.018);
  const cx = 33;
  const cz = 31;

  // Forked decaying cave-root & jagged basalt shard crags (zero round base coaster!)
  strand(g, [[13, 3, 19], [23, 6, 25], [cx, 8, cz], [43, 6, 38], [52, 3, 43]], F.rottenLog, 3.8);
  strand(g, [[cx, 7, cz], [44, 4, 22]], F.basaltDark, 3.4);
  strand(g, [[28, 6, 29], [25, 4, 42]], F.mossDeep, 3.2);
  g.box(38, 0, 17, 48, 8, 25, F.basaltDark);
  g.ellipsoid(cx, 10, cz, 7.0, 3.2, 6.5, F.mossDeep);

  for (const [tx, tz] of [[18, 21], [46, 39], [43, 21], [25, 41]]) {
    strand(g, [[cx, 10, cz], [tx, 6, tz]], F.parasolGillGlow, 1.0, MAT_GLOW);
  }

  // 3 tiered parasol mushrooms with curved stipes, pale-cyan skirt collars & glowing azure gills
  const mushrooms = [
    { bx: cx, bz: cz, tx: cx - 2, tz: cz + 1, capY: 56, capR: 19, domeH: 15 },
    { bx: cx + 10, bz: cz + 7, tx: cx + 15, tz: cz + 10, capY: 40, capR: 13, domeH: 11 },
    { bx: cx - 10, bz: cz - 6, tx: cx - 15, tz: cz - 9, capY: 32, capR: 11, domeH: 9 },
  ];

  for (const m of mushrooms) {
    const midX = Math.round((m.bx + m.tx) * 0.5 + (m.tx - cx) * 0.2);
    const midZ = Math.round((m.bz + m.tz) * 0.5);
    const midY = Math.round((8 + m.capY) * 0.52);
    strand(g, [[m.bx, 7, m.bz], [midX, midY, midZ], [m.tx, m.capY + 3, m.tz]], F.parasolStipe, 2.6);
    const collarY = m.capY - 8;
    const rx = Math.round(m.bx + (m.tx - m.bx) * 0.78);
    const rz = Math.round(m.bz + (m.tz - m.bz) * 0.78);
    lathe(g, rx, rz, [[collarY - 2, 5.2], [collarY, 3.2]], F.orchidCyanGlow);

    lathe(g, m.tx, m.tz, [[m.capY - 1, m.capR - 1.5], [m.capY + 2, m.capR]], F.parasolGillGlow, MAT_GLOW);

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
  // Small glowing button primordia rooted directly onto the forked root spurs
  for (const [px, pz] of [
    [cx - 8, cz + 11],
    [cx + 11, cz - 9],
  ]) {
    strand(g, [[cx, 7, cz], [px, 6, pz], [px, 15, pz]], F.parasolStipe, 1.6);
    g.ellipsoid(px, 17, pz, 3.5, 3, 3.5, F.parasolAzure);
  }

  ensureSingleComponent(g, cx, 7, cz);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y <= 10 && Math.abs(r - b) < 22 && Math.abs(r - gr) < 22 && r < 115) return 'stone';
    if (y <= 10 && r > gr + 12 && b < 85 && r < 140) return 'timber';
    return 'foliage';
  });
  return finish(id, g, ctx);
}

/* ============================================================================
 * 10-11: VEINSILVER STAR-QUARTZ SPIRE & CINNABAR-EMBER CRYSTAL NODE
 * ========================================================================== */

// 10. Veinsilver White Star-Quartz Crystal Spire (`*_quartz_crystal_spire`) — vs = 0.022m
// Coaster disk removed: jagged three-ribbed fractured gneiss/basalt host crags & oblique side crystals
export function buildStarQuartzCrystalSpire(id, ctx = {}) {
  const g = grid(68, 82, 64, 0.022);
  const cx = 34;
  const cz = 32;

  // Fractured asymmetric host-rock crag ribs (Y-forked angular outcrops, zero circular pedestal!)
  strand(g, [[12, 3, 24], [25, 8, 29], [cx, 12, cz]], F.basaltDark, 4.2);
  strand(g, [[cx, 12, cz], [44, 8, 25], [54, 3, 19]], F.slateRock, 4.0);
  strand(g, [[cx, 11, cz], [39, 7, 41], [44, 3, 50]], F.basaltDark, 4.0);
  g.box(14, 0, 21, 24, 11, 30, F.basaltDark);
  g.box(43, 0, 18, 52, 10, 27, F.slateRock);
  g.box(36, 0, 40, 45, 10, 49, F.slateLight);
  g.box(cx - 8, 2, cz - 7, cx + 8, 15, cz + 7, F.basaltDark);

  // 7 canted hexagonal stepped star-quartz crystal spires bursting outward from the fractured host crags
  const spires = [
    [cx, 10, cz, -2, 67, 1, 67, 8.5, true],
    [cx - 7, 9, cz + 3, -14, 50, 8, 52, 6.5, true],
    [cx + 8, 9, cz - 3, 15, 47, -7, 50, 6.2, true],
    [cx + 4, 9, cz + 7, 8, 40, 15, 43, 5.5, false],
    [cx - 5, 9, cz - 5, -11, 38, -14, 42, 5.5, false],
    [cx + 11, 7, cz - 5, 16, 26, -8, 31, 4.8, false],
    [cx - 11, 7, cz - 3, -17, 24, -4, 29, 4.6, false],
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

  ensureSingleComponent(g, cx, 8, cz);
  return finish(id, g, ctx);
}

// 11. Cinnabar Ember Calcite Crystal Node (`c1_flora_cinnabar_ember_crystal_node`) — vs = 0.022m (UNTOUCHED)
export function buildCinnabarEmberCrystalNode(id, ctx = {}) {
  const g = grid(68, 74, 66, 0.022);
  const cx = 34;
  const cz = 33;

  g.ellipsoid(cx, 6, cz, 26, 7, 25, F.basaltDark);
  g.ellipsoid(cx + 2, 11, cz - 1, 21, 6, 20, F.ironCrust);
  strand(g, [[16, 12, 24], [34, 15, 33], [52, 11, 41]], F.emberGoldGlow, 1.8, MAT_GLOW);
  strand(g, [[25, 11, 47], [34, 15, 33], [44, 12, 18]], F.emberOrange, 1.6, MAT_GLOW);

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
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y <= 8 && r < 95 && gr < 75 && b < 65) return 'soil';
    if (y <= 10 && Math.abs(r - b) < 22 && Math.abs(r - gr) < 22) return 'stone';
    return 'foliage';
  });
  return finish(id, g, ctx);
}

/* ============================================================================
 * 12-13: GOLDEN WHEAT RIDGE ROW & OAK-TRELLIS WINE GRAPE VINE (UNTOUCHED)
 * ========================================================================== */

export function buildGoldenWheatRidgeRow(id, ctx = {}) {
  const g = grid(86, 64, 60, 0.02);

  g.box(4, 0, 5, 82, 5, 55, F.richLoam);
  for (const rz of [17, 43]) {
    for (let x = 5; x <= 81; x += 1) {
      for (let dz = -10; dz <= 10; dz += 1) {
        const h = 5 + Math.max(0, Math.round(7 * (1 - (dz * dz) / 100)));
        g.box(x, 5, rz + dz, x, h, rz + dz, Math.abs(dz) < 4 ? F.furrowSoil : F.richLoam);
      }
    }
  }
  g.ellipsoid(10, 6, 30, 4, 2.5, 3.5, F.slateRock);
  g.ellipsoid(75, 6, 30, 4, 2.5, 3.5, F.slateLight);
  for (let gx = 16; gx <= 70; gx += 12) {
    g.ellipsoid(gx, 6, 30, 3, 2, 2.5, F.mossBright);
  }

  for (const rz of [17, 43]) {
    for (let wx = 10; wx <= 74; wx += 5) {
      for (const oz of [-3, 1, 4]) {
        const sx = wx + (oz % 2);
        const sz = rz + oz;
        const h = 46 + ((wx * 3 + oz * 7) % 9);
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
  _w23aAttachAndPrune26(g);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y > 11 && r > 145 && gr > 110 && (b < 115 || (r > 200 && gr > 180))) return 'foliage';
    if (gr > r + 6 && gr > b + 4) return 'foliage_leaf';
    if (y <= 10 && Math.abs(r - b) <= 26 && r > 60) return 'stone';
    if (y <= 10 && b >= gr && gr >= r && b - r <= 40) return 'stone';
    return 'soil';
  });
  return finish(id, g, ctx);
}

export function buildTrellisWineGrapeVine(id, ctx = {}) {
  const g = grid(88, 76, 56, 0.024);
  const cz = 28;

  g.box(6, 0, 12, 82, 4, 44, F.richLoam);
  g.box(10, 4, 20, 78, 7, 36, F.furrowSoil);
  for (const px of [18, 70]) {
    g.box(px - 5, 0, cz - 7, px + 5, 9, cz + 7, F.slateRock);
    g.box(px - 3, 9, cz - 3, px + 3, 62, cz + 3, F.trellisDark);
    strand(g, [[px, 44, cz], [px + (px < 44 ? 13 : -13), 58, cz]], F.trellisOak, 1.8);
    strand(g, [[px, 45, cz], [px, 58, cz - 14]], F.trellisOak, 1.8);
    strand(g, [[px, 45, cz], [px, 58, cz + 14]], F.trellisOak, 1.8);
  }

  g.box(8, 58, cz - 3, 80, 63, cz + 3, F.trellisOak);
  for (let rx = 12; rx <= 76; rx += 10) {
    g.box(rx - 1, 62, 6, rx + 2, 65, 50, F.trellisOak);
  }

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

  for (let lx = 14; lx <= 74; lx += 8) {
    for (const lz of [14, 24, 34, 43]) {
      g.ellipsoid(lx + ((lz % 3) - 1) * 2, 67 + ((lx + lz) % 3), lz, 7.5, 3.8, 6.5, (u, v, w) =>
        v > 69 ? F.leafSunlit(u, v, w) : v < 66 ? F.leafShadow(u, v, w) : F.leafJade(u, v, w)
      );
    }
  }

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
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (y <= 8 && r < 95 && gr < 75 && b < 65) return 'soil';
    if (r > gr + 14 && r > 70 && b < 85 && y >= 8) return 'timber';
    if (Math.abs(r - b) < 22 && Math.abs(r - gr) < 22 && y <= 12) return 'stone';
    return 'foliage';
  });
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 1 FLORA V3 REGISTRY & UPGRADER (13 Upgraded; Cherry Exemplar Protected!)
 * ========================================================================== */

const PART1_FLORA_V3_SPECS = Object.freeze({
  c1_flora_summer_canopy_white_oak: {
    vs: 0.036,
    originY: -0.36,
    build: buildSummerCanopyWhiteOak,
    span: [112, 134, 96],
  },
    c1_flora_autumn_crimson_maple_tree: {
    vs: 0.035,
    originY: MAPLE_ORIGIN_Y,
    build: buildAutumnCrimsonMapleTree,
    span: [108, 138, 93],
  },
  c1_flora_winter_snowladen_larch: {
    vs: 0.035,
    originY: -0.385,
    build: buildWinterSnowladenLarch,
    span: [99, 134, 91],
  },
    c1_flora_moonlight_orchid_clump: {
    vs: 0.018,
    build: buildMoonlightOrchidClump,
    span: [56, 67, 56],
  },
  c1_flora_dawn_briar_rose_bush: {
    vs: 0.019,
    build: buildDawnBriarRoseBush,
    span: [53, 53, 49],
  },
  c1_flora_frostspine_edelweiss_tuft: {
    vs: 0.018,
    build: buildFrostspineEdelweissTuft,
    span: [49, 54, 43],
  },
  c1_flora_mistfen_glow_cattail_reed: {
    vs: 0.02,
    build: buildMistfenGlowCattailReed,
    span: [47, 75, 45],
  },
  c1_flora_amber_chanterelle_cluster: {
    vs: 0.018,
    build: buildAmberChanterelleCluster,
    span: [61, 50, 45],
  },
  c1_flora_azure_spore_parasol_fungus: {
    vs: 0.018,
    build: buildAzureSporeParasolFungus,
    span: [55, 73, 44],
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
  span: [57, 78, 48],
});

export function resolvePart1FloraSpec(id) {
  if (!id || id === GOLDEN_CHERRY_EXEMPLAR_ID) return null;
  if (id.endsWith('_quartz_crystal_spire') && id.startsWith('c1_flora_')) {
    return STAR_QUARTZ_V3_SPEC;
  }
  return PART1_FLORA_V3_SPECS[id] || null;
}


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
  c1_flora_autumn_crimson_maple_tree: Object.freeze({ mod: _atFwMod0, vs: 0.045, span: Object.freeze([129, 146, 117]), bounds: Object.freeze({ min: Object.freeze({ x: -2.9025, y: 0, z: -2.6325 }), max: Object.freeze({ x: 2.9025, y: 6.57, z: 2.6325 }) }), oneArg: true }),
});

export function upgradeC1FloraPart1Entry(entry) {
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!entry || entry.id === GOLDEN_CHERRY_EXEMPLAR_ID) {
    return entry;
  }
  const cfg = resolvePart1FloraSpec(entry.id);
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


function _w23aAttachAndPrune26(g) {
  const { dimX, dimY, dimZ, _strideY, _strideZ, cells } = g;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const components = [];
  const queue = [];

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    visited[i] = 1;
    let head = 0;
    queue.length = 0;
    queue.push(i);
    let minY = dimY;
    while (head < queue.length) {
      const cur = queue[head++];
      const y = (cur / _strideY) | 0;
      if (y < minY) minY = y;
      const rem = cur - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= dimY) continue;
        const yOff = ny * _strideY;
        for (let dz = -1; dz <= 1; dz += 1) {
          const nz = z + dz;
          if (nz < 0 || nz >= dimZ) continue;
          const yzOff = yOff + nz * _strideZ;
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx === 0 && dy === 0 && dz === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= dimX) continue;
            const ni = yzOff + nx;
            if (cells[ni] !== 0 && !visited[ni]) {
              visited[ni] = 1;
              queue.push(ni);
            }
          }
        }
      }
    }
    components.push({ size: queue.length, minY, cells: queue.slice() });
  }

  if (components.length <= 1) return;
  let mainIdx = 0;
  for (let c = 1; c < components.length; c += 1) {
    if (components[c].size > components[mainIdx].size) mainIdx = c;
  }

  const isMain = new Uint8Array(total);
  for (const idx of components[mainIdx].cells) isMain[idx] = 1;

  for (let c = 0; c < components.length; c += 1) {
    if (c === mainIdx) continue;
    const comp = components[c];
    if (comp.size <= 48) {
      // Remove tiny orphaned floating debris crumbs
      for (const idx of comp.cells) cells[idx] = 0;
    } else {
      // Attach larger detached clusters cleanly downward to the nearest main/solid voxel
      let anchor = comp.cells[0];
      let bestY = dimY;
      for (const idx of comp.cells) {
        const y = (idx / _strideY) | 0;
        if (y < bestY) { bestY = y; anchor = idx; }
      }
      const ay = (anchor / _strideY) | 0;
      const arem = anchor - ay * _strideY;
      const az = (arem / _strideZ) | 0;
      const ax = arem - az * _strideZ;
      const val = cells[anchor];
      let hit = false;
      for (let ny = ay - 1; ny >= 0; ny -= 1) {
        const ni = ny * _strideY + az * _strideZ + ax;
        if (cells[ni] !== 0 && isMain[ni]) {
          for (let fy = ay - 1; fy > ny; fy -= 1) {
            cells[fy * _strideY + az * _strideZ + ax] = val;
          }
          hit = true;
          break;
        }
      }
      if (!hit) {
        for (const idx of comp.cells) cells[idx] = 0;
      } else {
        for (const idx of comp.cells) isMain[idx] = 1;
      }
    }
  }
}

function _w23aRetagMatte(g, classify) {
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
