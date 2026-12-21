/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_stone_flour_quern.js
 * Phase 5 Standalone Pure Hard-Voxel Homestead Milling Station Module:
 * `c6_home_stone_flour_quern` - Hand-Cranked Granite Millstone Flour Quern (石磨面粉台).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid bluestone masonry, chiseled
 * granite millstones, seasoned oak planks, woven wicker basket, golden wheat kernels, burlap
 * flour sacks, snow-white flour mounds, and forged-iron mill oil lantern):
 *  - Grounded bluestone flagstone base (`groundOffsetY = 0`, `bufMinY = 0`) supporting a heavy
 *    iron-hooped circular bluestone pedestal and wide curbed oak flour-catching table.
 *  - Fixed dressed-granite lower bedstone with a projecting front wooden flour chute cascading
 *    white flour into a trestle catch box complete with a carved wooden flour scoop.
 *  - Rotary sculpted granite upper runner stone (`upper_millstone_runner`, `mode: 'rotate'`,
 *    `axis: [0, 1, 0]`, zero double-offset) with a vertical turned hardwood push handle and a
 *    central hopper eye filled with golden wheat grains.
 *  - Adjacent wicker basket brimming with golden wheat, two plump twine-tied burlap flour sacks,
 *    and a forged-iron bracketed mill oil lantern (`emissive_glow`) illuminating front, side,
 *    and rear night views.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_stone_flour_quern';

const VS = 0.018;
const NX = 92;
const NY = 94;
const NZ = 74;
// Symmetric bluestone base x: 6..85 -> (6+85+1)/2 = 46.0, z: 6..67 -> (6+67+1)/2 = 37.0
const MID_X = 46.0;
const MID_Z = 37.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (valid VoxelV3SurfaceCraft surfaces only)
const BLUESTONE = paint('ashlar', 0x4b545f);
const BLUESTONE_DARK = paint('ashlar', 0x363d47);
const BLUESTONE_LIGHT = paint('ashlar', 0x626c78);
const MORTAR = paint('plaster', 0x8d949b);
const GRANITE_MID = paint('ashlar', 0x7f868f);
const GRANITE_LIGHT = paint('ashlar', 0x9ca3ad);
const GRANITE_DARK = paint('ashlar', 0x5c626b);
const OAK_WARM = paint('timber', 0x7a5232);
const OAK_DARK = paint('timber', 0x4f331d);
const OAK_LIGHT = paint('timber', 0xa87d52);
const HANDLE_BIRCH = paint('timber', 0xc29869);
const IRON_DARK = paint('metal', 0x282d34);
const IRON_EDGE = paint('metal', 0x454c57);
const BRASS_BRIGHT = paint('metal', 0xd8a948);
const BRASS_AGED = paint('metal', 0x96702b);
const FLOUR_WHITE = paint('plaster', 0xf7f4eb);
const FLOUR_CREAM = paint('plaster', 0xe6decb);
const WHEAT_GOLD = paint('thatch', 0xdca83b);
const WHEAT_AMBER = paint('thatch', 0xb88122);
const WICKER_GOLD = paint('thatch', 0xb6894c);
const WICKER_DARK = paint('thatch', 0x825d2f);
const BURLAP_TAN = paint('silk', 0xc5ad87);
const BURLAP_SHADOW = paint('silk', 0x9c8562);
const HEMP_ROPE = paint('silk', 0x8c6d42);

const EMISSIVE_GLOW_HEX = 0xffd56e;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

const pSet = (g, x, y, z, fn, mat = MAT_STONE) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_STONE) => {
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

export const spec = Object.freeze({
  id: entryId,
  name: '石磨面粉台',
  nameEn: 'Hand-Cranked Granite Millstone Flour Quern',
  lore: '粗犷青石墩承托厚橡木接粉圆台与固定花岗岩下磨盘，前方木制出粉溜槽倾泻洁白细面粉至接粉木箱；带直立木推柄的上磨盘可顺畅旋转研磨金黄麦粒，旁置满载金麦的柳条筐、鼓胀白面粉麻袋与铁支架暖光磨坊油灯。',
  category: 'furnishing',
  domain: 'furnishings',
  packId: 'pack_c6_isekai_slow_life_homestead',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['station', 'light']),
  tags: Object.freeze([
    'homestead',
    'furnishing',
    'flour_quern',
    'millstone',
    'milling_station',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'upper_millstone_runner',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.9,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  storageProfile: Object.freeze({ kind: 'grain_sacks', slots: 8 }),
  footprintMeters: Object.freeze({ width: 1.44, depth: 1.12, height: 1.54 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_quern_front',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.11, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.11, y: 0.88, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.11, y: 0, z: 1.08 }) }),
    }),
    Object.freeze({
      id: 'sock_runner_crank',
      role: 'control',
      part: 'upper_millstone_runner',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: 0.14 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.11, y: 1.14, z: -0.04 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.80, y: 0, z: 0.18 }) }),
    }),
    Object.freeze({
      id: 'sock_grain_storage',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 0.76 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.46, y: 0.36, z: 0.12 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.84, y: 0, z: 0.86 }) }),
    }),
    Object.freeze({
      id: 'sock_mill_lantern',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: -0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 1.28, z: -0.40 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: -0.94 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_flour_quern',
      kind: 'station',
      domain: 'milling',
      socket: 'sock_quern_front',
      at: Object.freeze([-0.11, 0.88, 0.32]),
    }),
    Object.freeze({
      id: 'control_millstone_runner',
      kind: 'control',
      socket: 'sock_runner_crank',
      node: 'upper_millstone_runner',
      at: Object.freeze([-0.11, 1.14, -0.04]),
    }),
    Object.freeze({
      id: 'storage_flour_sacks',
      kind: 'storage',
      socket: 'sock_grain_storage',
      at: Object.freeze([0.46, 0.36, 0.12]),
      accepts: Object.freeze(['wheat', 'grain', 'flour', 'sacks']),
      slots: 8,
    }),
    Object.freeze({
      id: 'light_mill_lantern',
      kind: 'light',
      socket: 'sock_mill_lantern',
      at: Object.freeze([0.25, 1.28, -0.40]),
    }),
  ]),
});

function buildQuernGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });
  const mCx = 40;
  const mCz = 35;

  // 1. Grounded Bluestone Flagstone Pad (x: 6..85, z: 6..67, y: 0..2 -> symmetric around MID_X & MID_Z)
  pBox(g, 6, 0, 6, 85, 2, 67, (x, y, z) => {
    const edge = x <= 7 || x >= 84 || z <= 7 || z >= 66;
    if (edge && y === 2) return MORTAR;
    const tile = ((Math.floor(x / 10) + Math.floor(z / 10)) % 3);
    if (x % 10 === 0 || z % 10 === 0) return MORTAR;
    return tile === 0 ? BLUESTONE_DARK : (tile === 1 ? BLUESTONE : BLUESTONE_LIGHT);
  }, MAT_STONE);

  // 2. Heavy Coursed Bluestone Circular Mill Pedestal (cx = 40, cz = 35, y = 3..33)
  for (let y = 3; y <= 33; y += 1) {
    const isHoop = y === 10 || y === 26;
    const baseFlare = y <= 6 ? (6 - y) * 0.6 : 0;
    const outerR = (isHoop ? 17.6 : 17.0) + baseFlare;
    for (let z = 14; z <= 56; z += 1) {
      for (let x = 19; x <= 61; x += 1) {
        const r = Math.hypot(x - mCx, z - mCz);
        if (r > outerR) continue;
        if (isHoop && r >= outerR - 1.5) {
          const rivet = Math.round(Math.atan2(z - mCz, x - mCx) * 10) % 2 === 0;
          pSet(g, x, y, z, rivet ? BRASS_AGED : IRON_DARK, MAT_METAL);
        } else {
          const course = Math.floor(y / 5);
          const ang = Math.atan2(z - mCz, x - mCx);
          const block = Math.floor((ang + Math.PI) * 3.5 + (course % 2) * 0.5);
          const col = y % 5 === 0
            ? MORTAR
            : (block % 3 === 0 ? BLUESTONE_DARK : (block % 3 === 1 ? BLUESTONE : BLUESTONE_LIGHT));
          pSet(g, x, y, z, col, MAT_STONE);
        }
      }
    }
  }

  // 3. Thick Seasoned Oak Circular Flour-Catching Table & Curb (cx = 40, cz = 35, y = 34..43)
  for (let y = 34; y <= 43; y += 1) {
    const outerR = y === 34 ? 21.5 : 22.8;
    for (let z = 11; z <= 59; z += 1) {
      for (let x = 16; x <= 64; x += 1) {
        const r = Math.hypot(x - mCx, z - mCz);
        if (r > outerR) continue;
        // Solid tabletop deck for y = 34..39; outer protective wooden curb for y = 40..43
        if (y <= 39) {
          const seam = x % 6 === 0;
          const col = seam ? OAK_DARK : ((x + z) % 5 === 0 ? OAK_LIGHT : OAK_WARM);
          pSet(g, x, y, z, col, MAT_WOOD);
        } else if (r >= 20.4) {
          // Leave opening in front curb (x = 36..44, z > 54) for flour spout
          if (x >= 36 && x <= 44 && z >= 54) continue;
          pSet(g, x, y, z, y === 43 ? OAK_LIGHT : OAK_DARK, MAT_WOOD);
        } else if (y === 40 && r >= 17.5 && r < 20.4) {
          // Fresh white flour dusting accumulated in the annular catching groove
          pSet(g, x, y, z, (x + z) % 3 === 0 ? FLOUR_CREAM : FLOUR_WHITE, MAT_STONE);
        }
      }
    }
  }
  // Iron reinforcement band around oak table rim (y = 37..38)
  for (let z = 11; z <= 59; z += 1) {
    for (let x = 16; x <= 64; x += 1) {
      const r = Math.hypot(x - mCx, z - mCz);
      if (r >= 22.0 && r <= 23.1) {
        pBox(g, x, 37, z, x, 38, z, IRON_DARK, MAT_METAL);
      }
    }
  }

  // 4. Fixed Chiseled Granite Lower Bedstone (cx = 40, cz = 35, y = 40..48, r = 17.4)
  for (let y = 40; y <= 48; y += 1) {
    for (let z = 17; z <= 53; z += 1) {
      for (let x = 22; x <= 58; x += 1) {
        const r = Math.hypot(x - mCx, z - mCz);
        if (r > 17.4) continue;
        const ang = Math.atan2(z - mCz, x - mCx);
        const groove = y === 48 && Math.sin(ang * 12) > 0.6 && r > 4.0;
        const col = groove
          ? GRANITE_DARK
          : ((x * 5 + y * 7 + z * 3) % 7 === 0 ? GRANITE_LIGHT : GRANITE_MID);
        pSet(g, x, y, z, col, MAT_STONE);
      }
    }
  }
  // Central iron spindle pin rising into the rotating upper stone
  pBox(g, mCx - 1, 49, mCz - 1, mCx + 1, 52, mCz + 1, IRON_EDGE, MAT_METAL);

  // 5. Front Wooden Flour Chute & Trestle Flour-Catching Box with Flour Heap & Scoop
  // Projecting oak spout (x = 35..45, z = 54..63, y = 37..42)
  pBox(g, 35, 37, 54, 45, 39, 63, OAK_WARM, MAT_WOOD);
  pBox(g, 35, 40, 54, 36, 42, 63, OAK_DARK, MAT_WOOD);
  pBox(g, 44, 40, 54, 45, 42, 63, OAK_DARK, MAT_WOOD);
  // White flour trail flowing down spout
  pBox(g, 37, 40, 54, 43, 41, 62, FLOUR_WHITE, MAT_STONE);
  pBox(g, 38, 35, 61, 42, 40, 62, FLOUR_WHITE, MAT_STONE); // Solid flour stream into catch box

  // Oak trestle catch box (x = 30..50, z = 55..66, y = 3..34)
  pBox(g, 31, 3, 56, 33, 24, 58, OAK_DARK, MAT_WOOD);
  pBox(g, 47, 3, 56, 49, 24, 58, OAK_DARK, MAT_WOOD);
  pBox(g, 31, 3, 63, 33, 24, 65, OAK_DARK, MAT_WOOD);
  pBox(g, 47, 3, 63, 49, 24, 65, OAK_DARK, MAT_WOOD);
  pBox(g, 30, 24, 55, 50, 26, 66, OAK_WARM, MAT_WOOD); // Box floor
  pBox(g, 30, 27, 55, 50, 34, 56, OAK_WARM, MAT_WOOD); // Rear wall
  pBox(g, 30, 27, 65, 50, 34, 66, OAK_WARM, MAT_WOOD); // Front wall
  pBox(g, 30, 27, 55, 31, 34, 66, OAK_DARK, MAT_WOOD); // Left wall
  pBox(g, 49, 27, 55, 50, 34, 66, OAK_DARK, MAT_WOOD); // Right wall
  // Snow-white conical flour heap mounded inside the catch box (y = 27..38)
  for (let y = 27; y <= 38; y += 1) {
    const rMax = y <= 32 ? 9.5 : Math.max(1.5, 9.5 - (y - 32) * 1.4);
    for (let z = 57; z <= 64; z += 1) {
      for (let x = 32; x <= 48; x += 1) {
        const d = Math.hypot((x - 40) * 0.85, (z - 60.5) * 1.25);
        if (d <= rMax) {
          pSet(g, x, y, z, (x + y + z) % 4 === 0 ? FLOUR_CREAM : FLOUR_WHITE, MAT_STONE);
        }
      }
    }
  }
  // Carved wooden flour scoop resting on catch box right rim
  pBox(g, 46, 34, 58, 52, 36, 62, OAK_LIGHT, MAT_WOOD);
  pBox(g, 51, 35, 59, 55, 36, 61, HANDLE_BIRCH, MAT_WOOD);

  // 6. Left-Side Wicker Basket Brimming with Golden Wheat (cx = 16, cz = 48, y = 3..26)
  const bCx = 16;
  const bCz = 48;
  for (let y = 3; y <= 22; y += 1) {
    const t = (y - 3) / 19.0;
    const outerR = 7.2 + Math.sin(t * Math.PI * 0.75) * 2.1;
    for (let z = 38; z <= 58; z += 1) {
      for (let x = 7; x <= 26; x += 1) {
        const r = Math.hypot(x - bCx, z - bCz);
        if (r > outerR) continue;
        if (y >= 6 && r < outerR - 1.8) continue;
        const weave = ((Math.floor(y / 2) + Math.floor((Math.atan2(z - bCz, x - bCx) + Math.PI) * 5)) % 2 === 0);
        pSet(g, x, y, z, y >= 21 ? WICKER_DARK : (weave ? WICKER_GOLD : WICKER_DARK), MAT_WOOD);
      }
    }
  }
  // Rounded mound of golden wheat kernels inside basket (y = 19..26)
  for (let y = 19; y <= 26; y += 1) {
    const rMax = y <= 21 ? 7.8 : Math.max(1.5, 7.8 - (y - 21) * 1.3);
    for (let z = 40; z <= 56; z += 1) {
      for (let x = 8; x <= 24; x += 1) {
        if (Math.hypot(x - bCx, z - bCz) <= rMax) {
          pSet(g, x, y, z, (x * 3 + y + z * 5) % 3 === 0 ? WHEAT_AMBER : WHEAT_GOLD, MAT_WOOD);
        }
      }
    }
  }

  // 7. Right-Side Two Plump Twine-Tied Burlap Flour Sacks (x = 63..83, z = 21..57, y = 3..28)
  const drawFlourSack = (sx, sz, h, rBase) => {
    for (let y = 3; y <= 3 + h; y += 1) {
      const t = (y - 3) / h;
      let r = rBase * (0.85 + Math.sin(t * Math.PI * 0.8) * 0.28);
      if (t > 0.76 && t < 0.88) r = rBase * 0.56; // Cinched neck
      else if (t >= 0.88) r = rBase * 0.72; // Flared sack collar
      for (let z = sz - 11; z <= sz + 11; z += 1) {
        for (let x = sx - 11; x <= sx + 11; x += 1) {
          const d = Math.hypot((x - sx) * 0.95, (z - sz) * 1.05);
          if (d > r) continue;
          if (t > 0.76 && t < 0.88 && d >= r - 1.3) {
            pSet(g, x, y, z, HEMP_ROPE, MAT_WOOD);
          } else if (t >= 0.88 && d < r - 1.3) {
            pSet(g, x, y, z, FLOUR_WHITE, MAT_STONE); // White flour visible inside open sack top
          } else {
            const fold = Math.sin(Math.atan2(z - sz, x - sx) * 6) > 0;
            pSet(g, x, y, z, fold ? BURLAP_TAN : BURLAP_SHADOW, MAT_WOOD);
          }
        }
      }
    }
  };
  drawFlourSack(73, 45, 25, 8.2); // Tall primary flour sack
  drawFlourSack(73, 29, 19, 7.2); // Secondary plump sack tucked behind

  // 8. Forged-Iron Mill Oil Lantern Post (right-rear: x = 56..76, z = 10..20, y = 3..84)
  // Heavy bolted iron floor flange & vertical forged post
  pBox(g, 68, 3, 12, 74, 6, 18, IRON_DARK, MAT_METAL);
  pBox(g, 70, 7, 14, 72, 81, 16, IRON_DARK, MAT_METAL);
  pBox(g, 69, 42, 13, 73, 44, 17, BRASS_AGED, MAT_METAL); // Mid collar ring
  // Scrolled iron horizontal bracket arm extending over the millstone
  pBox(g, 58, 79, 14, 72, 82, 16, IRON_EDGE, MAT_METAL);
  pBox(g, 65, 74, 14, 70, 79, 16, IRON_DARK, MAT_METAL); // Diagonal gusset brace
  pBox(g, 59, 75, 14, 61, 79, 16, BRASS_BRIGHT, MAT_METAL); // Lantern hanging hook

  // Suspended 4-sided warm-amber Mill Hurricane Oil Lantern (x = 56..64, y = 62..75, z = 11..19)
  pBox(g, 56, 73, 11, 64, 75, 19, IRON_EDGE, MAT_METAL); // Lantern cap
  pBox(g, 58, 76, 13, 62, 77, 17, BRASS_AGED, MAT_METAL); // Chimney cap
  pBox(g, 56, 62, 11, 64, 64, 19, BRASS_AGED, MAT_METAL); // Oil reservoir base
  // Bright 5x7x5 warm-amber `emissive_glow` flame glass core exposed on all 4 sides
  pBox(g, 58, 65, 13, 62, 72, 17, EMISSIVE_GLOW_HEX, MAT_GLOW);
  // Four slim corner iron guard struts
  pBox(g, 56, 65, 11, 57, 72, 12, IRON_DARK, MAT_METAL);
  pBox(g, 63, 65, 11, 64, 72, 12, IRON_DARK, MAT_METAL);
  pBox(g, 56, 65, 18, 57, 72, 19, IRON_DARK, MAT_METAL);
  pBox(g, 63, 65, 18, 64, 72, 19, IRON_DARK, MAT_METAL);

  // Rear-left brass floor candle-lantern for balanced rear-side night illumination
  pBox(g, 13, 3, 12, 19, 6, 18, BRASS_AGED, MAT_METAL);
  pBox(g, 14, 7, 13, 18, 11, 17, EMISSIVE_GLOW_HEX, MAT_GLOW);
  pBox(g, 13, 12, 12, 19, 13, 18, IRON_EDGE, MAT_METAL);
  pBox(g, 13, 7, 12, 13, 11, 12, IRON_DARK, MAT_METAL);
  pBox(g, 19, 7, 12, 19, 11, 12, IRON_DARK, MAT_METAL);
  pBox(g, 13, 7, 18, 13, 11, 18, IRON_DARK, MAT_METAL);
  pBox(g, 19, 7, 18, 19, 11, 18, IRON_DARK, MAT_METAL);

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
    const mk = b.materialKey || b.name || MAT_STONE;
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

function buildUpperMillstoneChild(lodStep) {
  // Rotary chiseled granite upper runner stone with central golden wheat hopper & upright wood handle
  // 37 x 26 x 37 voxels, localMinY = 0, centered at (wx(40), wy(49), wz(35))
  const g = new VoxelCraftGrid(37, 26, 37, { voxelSizeMeters: VS });
  const cx = 18;
  const cz = 18;

  for (let y = 0; y <= 10; y += 1) {
    const isBand = y === 5 || y === 6;
    const outerR = isBand ? 17.5 : 17.0;
    for (let z = 0; z <= 36; z += 1) {
      for (let x = 0; x <= 36; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > outerR) continue;
        // Central conical grain-feed hopper eye filled with golden wheat kernels (y = 6..10, r <= 5.2)
        if (y >= 6 && r <= 5.2 - (10 - y) * 0.45) {
          if (y <= 9) {
            pSet(g, x, y, z, (x + y + z) % 3 === 0 ? WHEAT_AMBER : WHEAT_GOLD, MAT_WOOD);
          }
          continue;
        }
        if (isBand && r >= outerR - 1.3) {
          pSet(g, x, y, z, IRON_DARK, MAT_METAL);
        } else {
          const ang = Math.atan2(z - cz, x - cx);
          const chisel = y === 10 && Math.sin(ang * 10) > 0.7 && r > 6.5;
          const col = chisel
            ? GRANITE_DARK
            : ((x * 3 + y * 5 + z * 7) % 6 === 0 ? GRANITE_LIGHT : GRANITE_MID);
          pSet(g, x, y, z, col, MAT_STONE);
        }
      }
    }
  }
  // Raised wheat kernel mound cresting the hopper eye
  for (let z = 14; z <= 22; z += 1) {
    for (let x = 14; x <= 22; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r <= 3.6) pSet(g, x, 10, z, (x + z) % 2 === 0 ? WHEAT_GOLD : WHEAT_AMBER, MAT_WOOD);
      if (r <= 2.2) pSet(g, x, 11, z, WHEAT_GOLD, MAT_WOOD);
    }
  }

  // Sturdy turned vertical birch push handle socketed near outer edge (hx = 30, hz = 18, y = 10..25)
  pBox(g, 28, 10, 16, 32, 12, 20, IRON_EDGE, MAT_METAL); // Iron socket ferrule
  for (let y = 12; y <= 25; y += 1) {
    const r = y === 25 ? 2.1 : (y >= 22 ? 1.8 : 1.5);
    for (let z = 16; z <= 20; z += 1) {
      for (let x = 28; x <= 32; x += 1) {
        if (Math.hypot(x - 30, z - 18) <= r) {
          pSet(g, x, y, z, y === 25 ? BRASS_BRIGHT : HANDLE_BIRCH, y === 25 ? MAT_METAL : MAT_WOOD);
        }
      }
    }
  }

  return makeKineticChild(
    'upper_millstone_runner',
    g,
    { x: wx(40), y: wy(49), z: wz(35) },
    lodStep
  );
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildQuernGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.92,
    heightGroundShade: 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [
    buildUpperMillstoneChild(lodStep),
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
