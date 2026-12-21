/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_wool_shearing_table.js
 * Phase 5 Standalone Pure Hard-Voxel Homestead Ranch Station Module:
 * `c6_home_wool_shearing_table` - Slatted Oak Wool Shearing Table (剪羊毛工作台).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid mortise-and-tenon oak,
 * forged iron hardware, sculpted fluffy cream and fawn wool fleeces, double-blade spring shears,
 * wooden carding paddles, wicker fleece basket, twine-bound compressed wool bale, rotating yarn
 * winding reel, and warm pastoral glass storm lantern):
 *  - Grounded oak skid-framed slatted shearing table (`groundOffsetY = 0`, `bufMinY = 0`) with
 *    genuine chaff-sifting tabletop slots, rear timber guard rail, and iron halter rings.
 *  - Tabletop dressed with billowing cream and fawn raw wool piles, U-spring forged-iron double
 *    shears, paired wooden carding combs, under-table twine-bound burlap wool bale and yarn
 *    skeins, plus a floor-standing woven wicker basket brimming with snow-white wool.
 *  - Side-mounted rotating hand-crank yarn winding reel (`yarn_winding_reel`, `mode: 'rotate'`,
 *    `axis: [0, 0, 1]`, zero double-offset) and a 4-sided warm glass storm lantern
 *    (`emissive_glow`) illuminating front, side, and rear night views.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_wool_shearing_table';

const VS = 0.018;
const NX = 104;
const NY = 80;
const NZ = 60;
// Symmetric floor skids x: 6..97 -> (6+97+1)/2 = 52.0, z: 6..53 -> (6+53+1)/2 = 30.0
const MID_X = 52.0;
const MID_Z = 30.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (valid VoxelV3SurfaceCraft surfaces only)
const OAK_WARM = paint('timber', 0x825836);
const OAK_DARK = paint('timber', 0x543620);
const OAK_LIGHT = paint('timber', 0xb08456);
const IRON_DARK = paint('metal', 0x2a2f37);
const IRON_STEEL = paint('metal', 0x8d97a6);
const IRON_EDGE = paint('metal', 0x4b5360);
const BRASS_BRIGHT = paint('metal', 0xd8aa4c);
const BRASS_AGED = paint('metal', 0x946f2b);
const WOOL_WHITE = paint('fur', 0xf6f3ea);
const WOOL_CREAM = paint('fur', 0xe6decb);
const WOOL_FAWN = paint('fur', 0xc9ab82);
const WOOL_BROWN = paint('fur', 0x9e7c56);
const BURLAP_TAN = paint('silk', 0xc4aa82);
const BURLAP_SHADOW = paint('silk', 0x99805c);
const HEMP_ROPE = paint('silk', 0x8a6b40);
const WICKER_GOLD = paint('thatch', 0xb88b4e);
const WICKER_DARK = paint('thatch', 0x825d2e);
const YARN_INDIGO = paint('silk', 0x355885);
const YARN_RUST = paint('silk', 0xb3523c);

const EMISSIVE_GLOW_HEX = 0xffd873;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

const pSet = (g, x, y, z, fn, mat = MAT_WOOD) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_WOOD) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

function drawWoolPuff(g, cx, cy, cz, rx, ry, rz, primaryFn, shadowFn) {
  const x0 = Math.floor(cx - rx - 1);
  const x1 = Math.ceil(cx + rx + 1);
  const y0 = Math.floor(cy - ry - 1);
  const y1 = Math.ceil(cy + ry + 1);
  const z0 = Math.floor(cz - rz - 1);
  const z1 = Math.ceil(cz + rz + 1);
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dz = (z - cz) / rz;
        const lump = 0.14 * Math.sin(x * 0.9 + y * 0.7) * Math.cos(z * 0.85 - y * 0.5);
        if (Math.hypot(dx, dy, dz) <= 1.0 + lump) {
          const col = ((x + y + z) % 4 === 0 || y < cy) ? shadowFn : primaryFn;
          pSet(g, x, y, z, col, MAT_WOOD);
        }
      }
    }
  }
}

export const spec = Object.freeze({
  id: entryId,
  name: '剪羊毛工作台',
  nameEn: 'Slatted Oak Wool Shearing Table',
  lore: '牧场工坊的栅格漏尘橡木剪毛长台，条缝桌面便于漏落草屑。台上堆叠刚剪下的蓬松乳白与浅棕羊毛团、摆双刃弹簧羊毛剪与木齿梳理板，台下放扎绳压实羊毛包与毛线绞，台侧装手摇摇纱架、满载白羊毛的大柳筐与牧场暖光玻璃提灯。',
  category: 'furnishing',
  domain: 'furnishings',
  packId: 'pack_c6_isekai_slow_life_homestead',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['station', 'light']),
  tags: Object.freeze([
    'homestead',
    'furnishing',
    'wool_shearing_table',
    'livestock_ranch',
    'tailoring_station',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'yarn_winding_reel',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 1.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  storageProfile: Object.freeze({ kind: 'wool_bales_and_baskets', slots: 8 }),
  footprintMeters: Object.freeze({ width: 1.66, depth: 0.86, height: 1.36 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_shearing_front',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.10, y: 0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.10, y: 0.82, z: 0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.10, y: 0, z: 1.00 }) }),
    }),
    Object.freeze({
      id: 'sock_yarn_reel',
      role: 'control',
      part: 'yarn_winding_reel',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.82, y: 0, z: 0.42 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 1.04, z: -0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.94, y: 0, z: 0.50 }) }),
    }),
    Object.freeze({
      id: 'sock_wool_basket',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0.42, z: 0.16 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.80, y: 0, z: 0.94 }) }),
    }),
    Object.freeze({
      id: 'sock_ranch_lantern',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.76, y: 0, z: -0.76 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.65, y: 1.15, z: -0.27 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.88, y: 0, z: -0.88 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_wool_shearing',
      kind: 'station',
      domain: 'tailoring',
      socket: 'sock_shearing_front',
      at: Object.freeze([-0.10, 0.82, 0.36]),
    }),
    Object.freeze({
      id: 'control_yarn_reel',
      kind: 'control',
      socket: 'sock_yarn_reel',
      node: 'yarn_winding_reel',
      at: Object.freeze([0.68, 1.04, -0.14]),
    }),
    Object.freeze({
      id: 'storage_wool_bales',
      kind: 'storage',
      socket: 'sock_wool_basket',
      at: Object.freeze([0.68, 0.42, 0.16]),
      accepts: Object.freeze(['wool', 'fleece', 'yarn', 'shears']),
      slots: 8,
    }),
    Object.freeze({
      id: 'light_ranch_lantern',
      kind: 'light',
      socket: 'sock_ranch_lantern',
      at: Object.freeze([-0.65, 1.15, -0.27]),
    }),
  ]),
});

function buildShearingTableGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Symmetric Grounded Oak Floor Skids & Pallet Pad (x: 6..97, z: 6..53, y: 0..2)
  // Left & middle table foot skids (z = 6..53)
  pBox(g, 6, 0, 6, 14, 2, 53, OAK_DARK, MAT_WOOD);
  pBox(g, 76, 0, 6, 84, 2, 53, OAK_DARK, MAT_WOOD);
  // Cross tie beams connecting floor skids & supporting right-side basket pallet (x = 6..97)
  pBox(g, 6, 0, 8, 97, 2, 13, OAK_DARK, MAT_WOOD);
  pBox(g, 6, 0, 46, 97, 2, 51, OAK_DARK, MAT_WOOD);
  // Slatted right-side pallet planks for the wicker fleece basket (x = 80..97, z = 24..53, y = 0..2)
  pBox(g, 80, 0, 24, 97, 2, 53, (x, y, z) => (z % 5 === 0 ? OAK_DARK : OAK_WARM), MAT_WOOD);

  // 2. Heavy Mortise-and-Tenon Oak Table Legs, Aprons & Lower Shelf (x = 8..82, z = 8..51, y = 3..42)
  const legs = [
    [8, 12, 8, 12],
    [78, 82, 8, 12],
    [8, 12, 47, 51],
    [78, 82, 47, 51],
  ];
  for (const [x0, x1, z0, z1] of legs) {
    pBox(g, x0, 3, z0, x1, 42, z1, OAK_WARM, MAT_WOOD);
    // Forged-iron corner reinforcement collars & brass bolts
    pBox(g, x0, 37, z0, x1, 41, z1, IRON_DARK, MAT_METAL);
    pSet(g, x0, 39, z0, BRASS_BRIGHT, MAT_METAL);
    pSet(g, x1, 39, z1, BRASS_BRIGHT, MAT_METAL);
  }
  // Upper aprons & diagonal knee braces
  pBox(g, 13, 38, 9, 77, 42, 11, OAK_DARK, MAT_WOOD);
  pBox(g, 13, 38, 48, 77, 42, 50, OAK_DARK, MAT_WOOD);
  pBox(g, 9, 38, 13, 11, 42, 46, OAK_DARK, MAT_WOOD);
  pBox(g, 79, 38, 13, 81, 42, 46, OAK_DARK, MAT_WOOD);
  // Diagonal braces from legs to aprons
  for (let i = 0; i < 6; i += 1) {
    pBox(g, 13 + i, 32 + i, 9, 14 + i, 33 + i, 11, OAK_DARK, MAT_WOOD);
    pBox(g, 76 - i, 32 + i, 9, 77 - i, 33 + i, 11, OAK_DARK, MAT_WOOD);
    pBox(g, 13 + i, 32 + i, 48, 14 + i, 33 + i, 50, OAK_DARK, MAT_WOOD);
    pBox(g, 76 - i, 32 + i, 48, 77 - i, 33 + i, 50, OAK_DARK, MAT_WOOD);
  }

  // Lower slatted storage shelf (y = 11..13)
  pBox(g, 9, 11, 9, 81, 13, 11, OAK_DARK, MAT_WOOD);
  pBox(g, 9, 11, 48, 81, 13, 50, OAK_DARK, MAT_WOOD);
  for (let x = 11; x <= 79; x += 6) {
    pBox(g, x, 12, 11, x + 3, 13, 48, OAK_WARM, MAT_WOOD);
  }

  // 3. Debris-Sifting Slatted Oak Tabletop (x = 6..84, z = 7..52, y = 43..45)
  // Outer perimeter oak frame
  pBox(g, 6, 43, 7, 84, 45, 11, OAK_WARM, MAT_WOOD);
  pBox(g, 6, 43, 48, 84, 45, 52, OAK_WARM, MAT_WOOD);
  pBox(g, 6, 43, 7, 11, 45, 52, OAK_WARM, MAT_WOOD);
  pBox(g, 79, 43, 7, 84, 45, 52, OAK_WARM, MAT_WOOD);
  // Parallel spaced oak slats along X with genuine 2-voxel open chaff-drop slots between them
  for (let sz = 14; sz <= 44; sz += 5) {
    pBox(g, 11, 43, sz, 79, 45, sz + 2, (x, y) => (y === 45 && x % 7 === 0 ? OAK_LIGHT : OAK_WARM), MAT_WOOD);
  }
  // Under-slat cross-joists so every slat is solidly bridged
  pBox(g, 30, 42, 11, 33, 43, 48, OAK_DARK, MAT_WOOD);
  pBox(g, 58, 42, 11, 61, 43, 48, OAK_DARK, MAT_WOOD);

  // Rear Timber Guard Rail & Twin Forged-Iron Halter Tie-Up Rings (z = 7..10, y = 46..54)
  pBox(g, 8, 46, 7, 11, 54, 10, OAK_DARK, MAT_WOOD);
  pBox(g, 43, 46, 7, 46, 54, 10, OAK_DARK, MAT_WOOD);
  pBox(g, 79, 46, 7, 82, 54, 10, OAK_DARK, MAT_WOOD);
  pBox(g, 8, 52, 7, 82, 54, 10, OAK_LIGHT, MAT_WOOD);
  for (const rx of [25, 62]) {
    pBox(g, rx - 1, 50, 10, rx + 1, 52, 11, IRON_EDGE, MAT_METAL);
    pBox(g, rx - 2, 47, 11, rx + 2, 50, 12, IRON_DARK, MAT_METAL);
    g.clear(rx, 48, 11);
    g.clear(rx, 49, 11);
  }

  // 4. Tabletop Sculpted Raw Wool Fleeces (fluffy billowing cream-white & fawn mounds)
  // Large freshly shorn cream-white fleece mound (left-center: x = 14..45, z = 16..44, y = 46..59)
  drawWoolPuff(g, 24, 50, 29, 9.5, 5.2, 8.5, WOOL_WHITE, WOOL_CREAM);
  drawWoolPuff(g, 34, 51, 25, 8.2, 5.6, 7.6, WOOL_WHITE, WOOL_CREAM);
  drawWoolPuff(g, 29, 54, 31, 7.4, 4.6, 6.8, WOOL_WHITE, WOOL_CREAM);
  drawWoolPuff(g, 38, 49, 34, 6.5, 4.0, 6.2, WOOL_CREAM, WOOL_WHITE);
  // Warm light-brown / fawn fleece pile tucked at left-front (x = 12..25, z = 34..47, y = 46..54)
  drawWoolPuff(g, 19, 49, 41, 6.2, 3.8, 5.4, WOOL_FAWN, WOOL_BROWN);
  drawWoolPuff(g, 16, 51, 38, 4.5, 3.0, 4.2, WOOL_FAWN, WOOL_BROWN);
  // Ensure fleece bottoms sit cleanly on y = 45 slats (no overhanging low belly below y = 46)
  for (let z = 12; z <= 47; z += 1) {
    for (let x = 12; x <= 48; x += 1) {
      if (g.get(x, 45, z) === 0 && g.get(x, 46, z) !== 0) {
        pSet(g, x, 46, z, WOOL_CREAM, MAT_WOOD);
      }
    }
  }

  // 5. Classic U-Spring Forged-Iron Double-Blade Wool Shears (x = 49..67, z = 35..46, y = 46..48)
  // Spring bow loop on right (x = 64..67, z = 37..44)
  pBox(g, 64, 46, 37, 67, 48, 44, IRON_DARK, MAT_METAL);
  g.clear(65, 46, 40); g.clear(65, 47, 40); g.clear(65, 48, 40);
  g.clear(65, 46, 41); g.clear(65, 47, 41); g.clear(65, 48, 41);
  // Two tapering steel shear handles & beveled blades pointing left toward the fleece
  pBox(g, 56, 46, 37, 64, 47, 38, IRON_EDGE, MAT_METAL);
  pBox(g, 56, 46, 43, 64, 47, 44, IRON_EDGE, MAT_METAL);
  pBox(g, 48, 46, 38, 56, 47, 40, IRON_STEEL, MAT_METAL); // Upper blade
  pBox(g, 48, 46, 41, 56, 47, 43, IRON_STEEL, MAT_METAL); // Lower blade
  pSet(g, 56, 48, 40, BRASS_BRIGHT, MAT_METAL); // Brass guide pin

  // 6. Paired Wooden Wool Carding Paddles with Steel Bristles (x = 50..66, z = 16..31, y = 46..50)
  // Paddle 1 (flat)
  pBox(g, 51, 46, 17, 61, 47, 25, OAK_LIGHT, MAT_WOOD);
  pBox(g, 62, 46, 20, 67, 47, 22, OAK_WARM, MAT_WOOD); // Handle
  for (let z = 18; z <= 24; z += 2) {
    for (let x = 52; x <= 60; x += 2) {
      pSet(g, x, 48, z, IRON_STEEL, MAT_METAL); // Fine carding teeth
    }
  }
  // Combed wool wisp resting across carding teeth
  pBox(g, 53, 49, 19, 59, 50, 23, WOOL_WHITE, MAT_WOOD);
  // Paddle 2 (angled slightly beside it)
  pBox(g, 54, 46, 26, 63, 48, 31, OAK_WARM, MAT_WOOD);
  pBox(g, 64, 46, 28, 69, 47, 30, OAK_LIGHT, MAT_WOOD);

  // 7. Under-Table Compressed Twine-Bound Wool Bale & Stacked Yarn Skeins (y = 14..32)
  // Compressed burlap-wrapped wool bale (left bay: x = 16..46, z = 16..43, y = 14..31)
  for (let y = 14; y <= 31; y += 1) {
    const bulge = Math.sin(((y - 14) / 17.0) * Math.PI) * 1.4;
    for (let z = 16; z <= 43; z += 1) {
      for (let x = 16; x <= 46; x += 1) {
        const inX = x >= 17 - bulge && x <= 45 + bulge;
        const inZ = z >= 17 - bulge && z <= 42 + bulge;
        if (!inX || !inZ) continue;
        const isRope = x === 24 || x === 38 || z === 29;
        const isTuft = (x <= 17 || x >= 45) && y >= 20 && y <= 25 && (z % 4 < 2);
        if (isRope) {
          pSet(g, x, y, z, HEMP_ROPE, MAT_WOOD);
        } else if (isTuft) {
          pSet(g, x, y, z, WOOL_WHITE, MAT_WOOD);
        } else {
          pSet(g, x, y, z, (x + y + z) % 3 === 0 ? BURLAP_SHADOW : BURLAP_TAN, MAT_WOOD);
        }
      }
    }
  }
  // Stacked natural & dyed wool yarn skeins (right bay: x = 51..74, z = 16..42, y = 14..26)
  const skeins = [
    [52, 14, 18, 62, 19, 28, WOOL_WHITE],
    [64, 14, 18, 74, 19, 28, WOOL_FAWN],
    [52, 14, 31, 62, 19, 41, YARN_INDIGO],
    [64, 14, 31, 74, 19, 41, YARN_RUST],
    [56, 20, 22, 68, 25, 34, WOOL_CREAM],
  ];
  for (const [x0, y0, z0, x1, y1, z1, col] of skeins) {
    pBox(g, x0, y0, z0, x1, y1, z1, col, MAT_WOOD);
    const midX = Math.round((x0 + x1) * 0.5);
    pBox(g, midX, y0, z0, midX, y1, z1, HEMP_ROPE, MAT_WOOD); // Center tie band
  }

  // 8. Right-Floor Woven Wicker Basket Brimming with Snow-White Wool (cx = 89, cz = 39, y = 3..28)
  const bCx = 89;
  const bCz = 39;
  for (let y = 3; y <= 22; y += 1) {
    const t = (y - 3) / 19.0;
    const outerR = 7.4 + Math.sin(t * Math.PI * 0.72) * 2.0;
    for (let z = 28; z <= 50; z += 1) {
      for (let x = 79; x <= 99; x += 1) {
        const r = Math.hypot(x - bCx, z - bCz);
        if (r > outerR) continue;
        if (y >= 6 && r < outerR - 1.8) continue;
        const weave = ((Math.floor(y / 2) + Math.floor((Math.atan2(z - bCz, x - bCx) + Math.PI) * 5)) % 2 === 0);
        pSet(g, x, y, z, y >= 21 ? WICKER_DARK : (weave ? WICKER_GOLD : WICKER_DARK), MAT_WOOD);
      }
    }
  }
  drawWoolPuff(g, bCx, 22, bCz, 7.6, 5.2, 7.6, WOOL_WHITE, WOOL_CREAM);
  drawWoolPuff(g, bCx - 2, 25, bCz + 1, 5.0, 3.6, 5.0, WOOL_WHITE, WOOL_CREAM);

  // 9. Right-Side Oak & Iron Mounting Post for Hand-Crank Yarn Winding Reel (x = 82..91, z = 12..19, y = 43..60)
  pBox(g, 82, 43, 12, 91, 46, 19, OAK_DARK, MAT_WOOD); // Clamped side extension block
  pBox(g, 87, 46, 14, 91, 60, 18, OAK_WARM, MAT_WOOD); // Upright reel stanchion
  pBox(g, 88, 56, 18, 90, 58, 21, IRON_EDGE, MAT_METAL); // Horizontal iron axle protruding to z = 21

  // 10. Pastoral Warm Glass Storm Lantern on Left-Rear Corner Post (x = 9..20, y = 46..75, z = 8..19)
  pBox(g, 9, 46, 9, 12, 74, 12, IRON_DARK, MAT_METAL); // Corner forged-iron post
  pBox(g, 10, 72, 10, 18, 75, 16, IRON_EDGE, MAT_METAL); // Top hanger arm
  pBox(g, 15, 69, 13, 17, 72, 15, BRASS_BRIGHT, MAT_METAL); // Hanging loop
  // 4-sided warm glass lantern body (x = 12..20, y = 56..69, z = 10..18)
  pBox(g, 12, 67, 10, 20, 69, 18, IRON_EDGE, MAT_METAL); // Lantern hood
  pBox(g, 12, 56, 10, 20, 58, 18, BRASS_AGED, MAT_METAL); // Brass oil base
  // Bright 5x8x5 warm-amber `emissive_glow` flame core exposed cleanly on all 4 sides
  pBox(g, 14, 59, 12, 18, 66, 16, EMISSIVE_GLOW_HEX, MAT_GLOW);
  // Four corner iron struts
  pBox(g, 12, 59, 10, 13, 66, 11, IRON_DARK, MAT_METAL);
  pBox(g, 19, 59, 10, 20, 66, 11, IRON_DARK, MAT_METAL);
  pBox(g, 12, 59, 17, 13, 66, 18, IRON_DARK, MAT_METAL);
  pBox(g, 19, 59, 17, 20, 66, 18, IRON_DARK, MAT_METAL);

  // Secondary warm brass desk oil lamp on right-rear tabletop corner (x = 72..78, y = 46..55, z = 13..19)
  pBox(g, 73, 46, 14, 77, 48, 18, BRASS_AGED, MAT_METAL);
  pBox(g, 74, 49, 15, 76, 52, 17, EMISSIVE_GLOW_HEX, MAT_GLOW);
  pBox(g, 73, 53, 14, 77, 54, 18, IRON_EDGE, MAT_METAL);

  return g;
}

function makeKineticChild(name, grid, worldPos, lodStep) {
  const meshed = grid.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.0,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });
  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name,
    position: { x: worldPos.x, y: worldPos.y, z: worldPos.z },
    pivot: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

function buildYarnReelChild(lodStep) {
  // Rotating hand-crank wooden yarn winding reel with wound cream-wool skein (19 x 19 x 7 voxels)
  // localMinY = 0, centered at (wx(89), wy(48), wz(22)) -> worldY: 0.864..1.206m
  const g = new VoxelCraftGrid(19, 19, 7, { voxelSizeMeters: VS });
  const c = 9;

  // Central hub & axle sleeve
  pBox(g, c - 2, c - 2, 0, c + 2, c + 2, 4, IRON_EDGE, MAT_METAL);
  pBox(g, c - 1, c - 1, 0, c + 1, c + 1, 5, BRASS_BRIGHT, MAT_METAL);

  // Four radiating turned oak cross-arms
  pBox(g, 1, c - 1, 2, 17, c + 1, 3, OAK_LIGHT, MAT_WOOD);
  pBox(g, c - 1, 1, 2, c + 1, 17, 3, OAK_LIGHT, MAT_WOOD);
  // End cross-pegs holding the yarn skein
  pBox(g, 1, c - 2, 1, 2, c + 2, 4, OAK_DARK, MAT_WOOD);
  pBox(g, 16, c - 2, 1, 17, c + 2, 4, OAK_DARK, MAT_WOOD);
  pBox(g, c - 2, 1, 1, c + 2, 2, 4, OAK_DARK, MAT_WOOD);
  pBox(g, c - 2, 16, 1, c + 2, 17, 4, OAK_DARK, MAT_WOOD);

  // Taut octagonal skein of wound cream-white & fawn wool yarn around the 4 pegs
  for (let y = 1; y <= 17; y += 1) {
    for (let x = 1; x <= 17; x += 1) {
      const manhattan = Math.abs(x - c) + Math.abs(y - c);
      if (manhattan >= 7 && manhattan <= 9) {
        pBox(g, x, y, 2, x, y, 3, (x + y) % 3 === 0 ? WOOL_FAWN : WOOL_WHITE, MAT_WOOD);
      }
    }
  }
  // Offset wooden hand-crank grip on front face (+Z)
  pBox(g, c + 4, c - 1, 4, c + 5, c + 1, 6, OAK_WARM, MAT_WOOD);

  return makeKineticChild(
    'yarn_winding_reel',
    g,
    { x: wx(89), y: wy(48), z: wz(22) },
    lodStep
  );
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildShearingTableGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.92,
    heightGroundShade: 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [
    buildYarnReelChild(lodStep),
  ];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p5_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children,
  };

  const allNodes = [object3D, ...children];
  let vertexCount = 0;
  let drawCalls = 0;
  for (const node of allNodes) {
    if (node?.stats && Number.isFinite(node.stats.vertexCount) && Number.isFinite(node.stats.drawCalls)) {
      vertexCount += node.stats.vertexCount;
      drawCalls += node.stats.drawCalls;
    } else {
      const bufs = node?.buffers ?? [];
      drawCalls += bufs.length;
      for (const b of bufs) vertexCount += ((b?.positions?.length || 0) / 3) | 0;
    }
  }
  object3D.craftTier = 'v3_mastercraft';
  object3D.userData = { ...(object3D.userData || {}), craftTier: 'v3_mastercraft' };
  return {
    id,
    entryId: id,
    craftTier: 'v3_mastercraft',
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    stats: { voxelSizeMeters: VS * lodStep, vertexCount, drawCalls },
    spec,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  spec,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
};
