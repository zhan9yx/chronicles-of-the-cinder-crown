/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/p5p_salinity_float_vat.js
 * Phase 5 Standalone Pure Hard-Voxel Coastal Saltmarsh Prop Module:
 * `c10_cst_salinity_float_vat` - Salinity Float-Gauge Vat (验卤浮标桶).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid iron-hooped cedar brine vat,
 * heavy salt-encrusted timber cradle, sculpted jade-teal brine surface, snow-white rim salt crust,
 * graduated red-and-white wooden hydrometer float, floating stone-lotus test seeds, long-handled
 * bamboo-wood testing ladle, open lotus-seed box, and overhanging warm saltpan inspection lantern):
 *  - Grounded mortised cedar skid stand (`groundOffsetY = 0`, `bufMinY = 0`) with side tool deck
 *    and accumulated coarse sea-salt crystals at the lower timber joints.
 *  - Wide-mouth coopered cedar stave vat bound by three riveted forged-iron hoops, heavy rim salt
 *    encrustation, and a lower brass-and-iron drain spigot.
 *  - Solid glazed jade-teal dense brine surface with concentric ripple rings, three floating lotus
 *    test seeds, and an articulated central calibrated hydrometer (`brine_hydrometer_float`,
 *    `mode: 'oscillate'`, `axis: [0, 1, 0]`, zero double-offset).
 *  - Overhanging timber lantern gibbet holding a warm amber saltpan inspection lantern
 *    (`emissive_glow`) plus a secondary rear-flank tally candle lantern for 360-degree night warmth.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_salinity_float_vat';

const VS = 0.02;
const NX = 76;
const NY = 82;
const NZ = 64;
const MID_X = 38.0;
const MID_Z = 32.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (valid VoxelV3SurfaceCraft surfaces only)
const CEDAR_DARK = paint('timber', 0x4b3322);
const CEDAR_MID = paint('timber', 0x6e4c32);
const CEDAR_WARM = paint('timber', 0x875f3e);
const CEDAR_SALTED = paint('endgrain', 0x99816b);

const IRON_DARK = paint('metal', 0x2c3036);
const IRON_RUST = paint('metal', 0x5c3e2e);
const BRASS_AGED = paint('metal', 0xa67c34);
const BRASS_BRIGHT = paint('metal', 0xdcb056);

const SALT_SHADOW = paint('plaster', 0xc7d6df);
const SALT_WHITE = paint('plaster', 0xe8f1f5);
const SALT_CRYSTAL = paint('glaze', 0xf6fbfd);

const BRINE_DEEP = paint('glaze', 0x165e63);
const BRINE_MID = paint('glaze', 0x228485);
const BRINE_BRIGHT = paint('glaze', 0x44b0ab);
const BRINE_FOAM = paint('glaze', 0x9bd6d1);

const BAMBOO_GOLD = paint('timber', 0xb89648);
const BAMBOO_NODE = paint('timber', 0x7d622a);
const LOTUS_DARK = paint('ashlar', 0x3a281d);
const LOTUS_BRONZE = paint('ashlar', 0x755234);
const LOTUS_GOLD = paint('glaze', 0xc49a4c);

const MARK_RED = paint('glaze', 0xc92c28);
const MARK_WHITE = paint('plaster', 0xf0eee6);
const CORK_WOOD = paint('endgrain', 0xb08a58);

const EMISSIVE_GLOW_HEX = 0xffcf6e;
const EMISSIVE_WARM_HEX = 0xffb84d;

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
  const ax = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
  const bx = Math.min(g.dimX - 1, Math.max(Math.round(x0), Math.round(x1)));
  const ay = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
  const by = Math.min(g.dimY - 1, Math.max(Math.round(y0), Math.round(y1)));
  const az = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
  const bz = Math.min(g.dimZ - 1, Math.max(Math.round(z0), Math.round(z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

const pEllipsoid = (g, cx, cy, cz, rx, ry, rz, fn, mat = MAT_WOOD) => {
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + ry));
  const z0 = Math.max(0, Math.floor(cz - rz));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz));
  for (let y = y0; y <= y1; y += 1) {
    const dy = (y - cy) / ry;
    for (let z = z0; z <= z1; z += 1) {
      const dz = (z - cz) / rz;
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          const col = typeof fn === 'function' ? fn(x, y, z) : fn;
          if (col) g.set(x, y, z, col, mat);
        }
      }
    }
  }
};

const pTube = (g, x0, y0, z0, x1, y1, z1, r0, r1, fn, mat = MAT_WOOD) => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const dist = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy + dz * dz) * 2.2));
  for (let i = 0; i <= dist; i += 1) {
    const t = i / dist;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const cz = z0 + dz * t;
    const rad = r0 + (r1 - r0) * t;
    const ir = Math.ceil(rad);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (ox * ox + oy * oy + oz * oz <= rad * rad + 0.25) {
            pSet(g, cx + ox, cy + oy, cz + oz, fn, mat);
          }
        }
      }
    }
  }
};

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export const spec = Object.freeze({
  id: entryId,
  name: '验卤浮标桶',
  nameEn: 'Salinity Float-Gauge Cedar Vat',
  lore: '盐田工坊用于检测卤水浓度的铁箍大杉木验卤桶。厚重盐渍木垫架托起宽口杉木桶，桶沿结满雪白粗盐晶壳，桶内青碧浓卤浮着红白刻度木质比重浮标与三枚测卤石莲子，一旁架着长柄竹木试卤瓢、石莲子木盒与暖光盐场玻璃提灯。',
  category: 'prop',
  domain: 'maritime',
  packId: 'pack_c10_coastal_saltmarsh_and_reefs',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['station', 'light', 'storage']),
  tags: Object.freeze([
    'maritime',
    'coastal_saltmarsh',
    'brine_vat',
    'saltpan',
    'prop',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'brine_hydrometer_float',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.35,
    speed: 1.1,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workstation_prop',
  storageProfile: Object.freeze({ kind: 'lotus_seed_test_box', slots: 4 }),
  footprintMeters: Object.freeze({ width: 1.12, depth: 0.88, height: 1.56 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_salinity_test',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.14, y: 0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(31), y: wy(46), z: wz(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.14, y: 0, z: 1.00 }) }),
    }),
    Object.freeze({
      id: 'sock_hydrometer_float',
      role: 'control',
      part: 'brine_hydrometer_float',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.14, y: 0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(31), y: wy(50), z: wz(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.14, y: 0, z: 1.00 }) }),
    }),
    Object.freeze({
      id: 'sock_lotus_seed_box',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.38, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(56), y: wy(18), z: wz(28) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.44, y: 0, z: 0.96 }) }),
    }),
    Object.freeze({
      id: 'sock_inspection_lantern',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(45), y: wy(63), z: wz(27) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.30, y: 0, z: 0.98 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_salinity_test',
      kind: 'station',
      domain: 'saltpan_alchemy',
      socket: 'sock_salinity_test',
      at: Object.freeze([wx(31), wy(46), wz(32)]),
    }),
    Object.freeze({
      id: 'control_hydrometer_float',
      kind: 'control',
      socket: 'sock_hydrometer_float',
      node: 'brine_hydrometer_float',
      at: Object.freeze([wx(31), wy(50), wz(32)]),
    }),
    Object.freeze({
      id: 'storage_lotus_seed_box',
      kind: 'storage',
      accepts: Object.freeze(['lotus_seed', 'salt_sample', 'brine_vial']),
      slots: 4,
      socket: 'sock_lotus_seed_box',
      at: Object.freeze([wx(56), wy(18), wz(28)]),
    }),
    Object.freeze({
      id: 'light_inspection_lantern',
      kind: 'light',
      socket: 'sock_inspection_lantern',
      at: Object.freeze([wx(45), wy(63), wz(27)]),
    }),
  ]),
});

function sculptTimberCradle(g) {
  // Grounded heavy cedar runner skids (y = 0..5)
  pBox(g, 11, 0, 17, 64, 5, 22, CEDAR_DARK, MAT_WOOD);
  pBox(g, 11, 0, 42, 64, 5, 47, CEDAR_DARK, MAT_WOOD);
  // Iron corner strap brackets on runner ends
  for (const rx of [12, 62]) {
    pBox(g, rx, 1, 17, rx + 1, 5, 22, IRON_DARK, MAT_METAL);
    pBox(g, rx, 1, 42, rx + 1, 5, 47, IRON_DARK, MAT_METAL);
  }

  // Three mortised transverse cross-beams (y = 5..10)
  pBox(g, 15, 5, 16, 20, 10, 48, CEDAR_MID, MAT_WOOD);
  pBox(g, 33, 5, 16, 39, 10, 48, CEDAR_MID, MAT_WOOD);
  pBox(g, 52, 5, 16, 58, 10, 48, CEDAR_MID, MAT_WOOD);

  // Side tool deck planks on +X end (x = 48..63, y = 9..11, z = 19..45)
  for (let z = 19; z <= 45; z += 1) {
    const fn = z % 5 === 0 ? CEDAR_DARK : CEDAR_WARM;
    pBox(g, 48, 9, z, 63, 11, z, fn, MAT_WOOD);
  }

  // Accumulated white salt crust drifts around base of skids & cross-beams (grounded at y = 0..4)
  const saltDrifts = [
    [14, 1, 23, 3.2, 2.2, 2.8],
    [28, 1, 48, 3.8, 2.4, 2.6],
    [47, 1, 47, 3.4, 2.2, 2.6],
    [22, 1, 16, 3.5, 2.2, 2.5],
    [61, 1, 23, 2.8, 2.0, 2.6],
  ];
  for (const [sx, sy, sz, rx, ry, rz] of saltDrifts) {
    pEllipsoid(g, sx, sy, sz, rx, ry, rz, (x, y, z) => (hash3(x, y, z) > 0.5 ? SALT_WHITE(x, y, z) : SALT_SHADOW(x, y, z)), MAT_STONE);
  }
}

function sculptCedarBrineVat(g) {
  const cx = 31.0;
  const cz = 32.0;

  // Coopered cedar stave body (y = 9..50)
  for (let y = 9; y <= 50; y += 1) {
    const t = (y - 9) / 41;
    // Barrel belly profile: bottom 15.8 -> mid belly 18.2 -> wide mouth 17.4
    const outerR = 15.8 + Math.sin(t * Math.PI * 0.88) * 2.5 + t * 0.8;
    const innerR = outerR - 2.4;

    const isHoop =
      (y >= 14 && y <= 16) ||
      (y >= 30 && y <= 32) ||
      (y >= 45 && y <= 47);

    const x0 = Math.floor(cx - outerR - 2);
    const x1 = Math.ceil(cx + outerR + 2);
    const z0 = Math.floor(cz - outerR - 2);
    const z1 = Math.ceil(cz + outerR + 2);

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.sqrt(dx * dx + dz * dz);

        if (y <= 12 && r <= outerR) {
          // Solid cedar barrel floor resting on cross-beams
          pSet(g, x, y, z, CEDAR_DARK, MAT_WOOD);
          continue;
        }

        if (isHoop && r >= outerR - 0.8 && r <= outerR + 0.85) {
          const ang = Math.atan2(dz, dx);
          const rivet = Math.abs(((ang + Math.PI) / (Math.PI / 6)) % 1 - 0.5) < 0.08 && y % 3 === 0;
          const fn = rivet ? BRASS_AGED : (hash3(x, y, z) > 0.72 ? IRON_RUST : IRON_DARK);
          pSet(g, x, y, z, fn, MAT_METAL);
        } else if (r >= innerR && r <= outerR) {
          const ang = Math.atan2(dz, dx);
          const staveIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 24);
          const staveSeam = Math.abs((((ang + Math.PI) / (Math.PI * 2)) * 24) % 1) < 0.07;
          let fn = staveIdx % 3 === 0 ? CEDAR_WARM : staveIdx % 2 === 0 ? CEDAR_MID : CEDAR_SALTED;
          if (staveSeam) fn = CEDAR_DARK;
          pSet(g, x, y, z, fn, MAT_WOOD);
        } else if (r < innerR && y <= 43) {
          // Pure solid micro-voxel jade-teal dense brine body & surface ripples (y = 13..43)
          if (y === 43) {
            const ripple = Math.sin(r * 1.15);
            const fn =
              r > innerR - 2.0
                ? BRINE_FOAM
                : ripple > 0.35
                  ? BRINE_BRIGHT
                  : ripple > -0.25
                    ? BRINE_MID
                    : BRINE_DEEP;
            pSet(g, x, y, z, fn, MAT_STONE);
          } else {
            pSet(g, x, y, z, y > 39 ? BRINE_MID : BRINE_DEEP, MAT_STONE);
          }
        }
      }
    }
  }

  // Heavy snow-white coarse salt crystal encrustation around rim (y = 48..52) and outer drips
  for (let a = 0; a < 120; a += 1) {
    const ang = (a / 120) * Math.PI * 2;
    const n = hash3(a * 7, 50, a * 13);
    const rimR = 17.4;
    const rx = Math.round(cx + Math.cos(ang) * rimR);
    const rz = Math.round(cz + Math.sin(ang) * rimR);
    const crustTop = 50 + (n > 0.45 ? 2 : 1);
    for (let y = 49; y <= crustTop; y += 1) {
      const fn = y === crustTop ? SALT_CRYSTAL : SALT_WHITE;
      pSet(g, rx, y, rz, fn, MAT_STONE);
      if (n > 0.35) {
        pSet(g, rx + Math.round(Math.cos(ang)), y, rz + Math.round(Math.sin(ang)), SALT_WHITE, MAT_STONE);
      }
    }
    // Outer crystalline salt stalactite drips down upper staves
    if (n > 0.62) {
      const dripLen = 3 + Math.floor((n - 0.62) * 24);
      for (let dy = 1; dy <= dripLen; dy += 1) {
        const dr = 17.6 + 0.5;
        const dx = Math.round(cx + Math.cos(ang) * dr);
        const dz = Math.round(cz + Math.sin(ang) * dr);
        pSet(g, dx, 50 - dy, dz, dy > dripLen - 2 ? SALT_SHADOW : SALT_WHITE, MAT_STONE);
      }
    }
  }

  // Three floating stone-lotus salinity test spheres fused into solid brine surface at y = 43..45
  const lotusFloats = [
    [24, 44, 27, LOTUS_DARK],
    [38, 44, 29, LOTUS_BRONZE],
    [27, 44, 39, LOTUS_GOLD],
  ];
  for (const [lx, ly, lz, fn] of lotusFloats) {
    pEllipsoid(g, lx, ly, lz, 1.8, 1.5, 1.8, fn, MAT_STONE);
  }

  // Center brine collar cushion under the kinetic hydrometer at (31, 43, 32)
  pEllipsoid(g, 31, 43, 32, 2.4, 1.0, 2.4, BRINE_FOAM, MAT_STONE);

  // Forged-iron & brass brine drain spigot on -X lower barrel belly (x = 9..16, y = 17..22, z = 31..33)
  pBox(g, 11, 18, 31, 16, 20, 33, BRASS_AGED, MAT_METAL);
  pBox(g, 10, 16, 31, 12, 19, 33, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 12, 20, 32, 13, 23, 32, CEDAR_WARM, MAT_WOOD);
  pBox(g, 11, 22, 31, 14, 23, 33, CEDAR_DARK, MAT_WOOD);
}

function sculptLadleAndLotusBox(g) {
  // 1. Open dovetailed cedar stone-lotus-seed box on +X deck (x = 51..62, y = 12..19, z = 20..31)
  pBox(g, 51, 12, 20, 62, 13, 31, CEDAR_DARK, MAT_WOOD);
  // Box walls
  pBox(g, 51, 14, 20, 62, 19, 21, CEDAR_MID, MAT_WOOD);
  pBox(g, 51, 14, 30, 62, 19, 31, CEDAR_MID, MAT_WOOD);
  pBox(g, 51, 14, 20, 52, 19, 31, CEDAR_WARM, MAT_WOOD);
  pBox(g, 61, 14, 20, 62, 19, 31, CEDAR_WARM, MAT_WOOD);
  // Brass front clasp & corner trim
  pBox(g, 56, 17, 31, 57, 19, 31, BRASS_BRIGHT, MAT_METAL);
  // Open wooden lid propped up at rear of box (z = 19..20, y = 19..29)
  pBox(g, 51, 19, 19, 62, 28, 20, CEDAR_WARM, MAT_WOOD);
  pBox(g, 52, 20, 20, 61, 27, 20, CEDAR_DARK, MAT_WOOD);
  // Mound of graded stone-lotus test seeds inside the box
  pEllipsoid(g, 56.5, 17.5, 25.5, 4.2, 3.0, 4.0, (x, y, z) => {
    const n = hash3(x * 3, y * 5, z * 7);
    return n > 0.65 ? LOTUS_GOLD(x, y, z) : n > 0.3 ? LOTUS_BRONZE(x, y, z) : LOTUS_DARK(x, y, z);
  }, MAT_STONE);

  // 2. Wooden ladle rest upright post on +X front corner of deck (x = 57..60, y = 12..38, z = 39..42)
  pBox(g, 57, 12, 39, 60, 38, 42, CEDAR_DARK, MAT_WOOD);
  pBox(g, 56, 36, 38, 61, 38, 43, CEDAR_WARM, MAT_WOOD);
  // Notched cradle ears holding ladle shaft
  pBox(g, 56, 39, 38, 57, 41, 40, CEDAR_MID, MAT_WOOD);
  pBox(g, 60, 39, 41, 61, 41, 43, CEDAR_MID, MAT_WOOD);

  // 3. Long-handled bamboo-wood brine testing ladle resting from vat rim (46, 51, 35) to cradle (61, 39, 41)
  const bambooFn = (x, y, z) => ((x + y) % 5 === 0 ? BAMBOO_NODE(x, y, z) : BAMBOO_GOLD(x, y, z));
  pTube(g, 46, 51, 35, 62, 38, 41, 1.15, 1.0, bambooFn, MAT_WOOD);
  // Carved cedar/gourd dipper cup overhanging vat rim at (44, 51, 34)
  pEllipsoid(g, 44, 51, 34, 3.6, 2.8, 3.6, CEDAR_WARM, MAT_WOOD);
  // Hollow upper dipper rim & fill with bright jade brine sample
  pBox(g, 42, 52, 32, 46, 54, 36, BRINE_BRIGHT, MAT_STONE);
  for (let z = 32; z <= 36; z += 1) {
    for (let x = 42; x <= 46; x += 1) {
      g.clear(x, 54, z);
    }
  }
}

function sculptLanternGibbetAndLamps(g) {
  // 1. Sturdy timber lantern gibbet post rooted on +X rear cross-beam (x = 54..58, y = 10..76, z = 25..29)
  pBox(g, 54, 10, 25, 58, 76, 29, CEDAR_DARK, MAT_WOOD);
  // Iron base reinforcement collar
  pBox(g, 53, 12, 24, 59, 15, 30, IRON_DARK, MAT_METAL);
  // Diagonal knee brace supporting overhanging arm
  pTube(g, 55, 61, 27, 47, 72, 27, 1.4, 1.4, CEDAR_MID, MAT_WOOD);
  // Overhanging upper cross-arm reaching over vat edge (x = 41..59, y = 72..75, z = 25..29)
  pBox(g, 41, 72, 25, 59, 75, 29, CEDAR_MID, MAT_WOOD);
  pBox(g, 40, 72, 26, 42, 76, 28, IRON_DARK, MAT_METAL);

  // Forged iron hanging chain/hook down to inspection lantern at (44, 68, 27)
  pBox(g, 44, 67, 26, 45, 72, 28, IRON_DARK, MAT_METAL);

  // 2. Warm Saltpan Glass Inspection Lantern (x = 40..48, y = 54..67, z = 23..31)
  const lx = 44;
  const ly = 54;
  const lz = 27;
  // Stepped brass lantern base cup
  pBox(g, lx - 3, ly, lz - 3, lx + 3, ly + 1, lz + 3, BRASS_AGED, MAT_METAL);
  pBox(g, lx - 4, ly + 2, lz - 4, lx + 4, ly + 2, lz + 4, BRASS_BRIGHT, MAT_METAL);
  // Warm amber flame & glass glow core (5x7x5 solid emissive_glow >= 2x2x2)
  pBox(g, lx - 2, ly + 3, lz - 2, lx + 2, ly + 9, lz + 2, EMISSIVE_GLOW_HEX, MAT_GLOW);
  // Four forged-brass corner storm struts
  for (const ox of [-3, 3]) {
    for (const oz of [-3, 3]) {
      pBox(g, lx + ox, ly + 2, lz + oz, lx + ox, ly + 10, lz + oz, IRON_DARK, MAT_METAL);
    }
  }
  // Stepped domed brass storm hood & vent cap
  pBox(g, lx - 4, ly + 10, lz - 4, lx + 4, ly + 10, lz + 4, BRASS_AGED, MAT_METAL);
  pBox(g, lx - 3, ly + 11, lz - 3, lx + 3, ly + 11, lz + 3, BRASS_BRIGHT, MAT_METAL);
  pBox(g, lx - 2, ly + 12, lz - 2, lx + 2, ly + 12, lz + 2, IRON_DARK, MAT_METAL);

  // 3. Secondary small salt-house tally candle bracket on -X rear vat rim (x = 11..16, y = 44..53, z = 24..29)
  pBox(g, 13, 44, 25, 17, 46, 29, IRON_DARK, MAT_METAL);
  pBox(g, 12, 46, 25, 16, 47, 29, BRASS_AGED, MAT_METAL);
  pBox(g, 13, 48, 26, 15, 51, 28, EMISSIVE_WARM_HEX, MAT_GLOW);
  pBox(g, 12, 52, 25, 16, 52, 29, BRASS_BRIGHT, MAT_METAL);
}

function buildVatGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });
  sculptTimberCradle(g);
  sculptCedarBrineVat(g);
  sculptLadleAndLotusBox(g);
  sculptLanternGibbetAndLamps(g);
  return g;
}

function buildKineticHydrometerChild(lodStep) {
  const hg = new VoxelCraftGrid(10, 26, 10, { voxelSizeMeters: VS });
  // Weighted sealed cork/wood float bulb at local y = 0..5 (localMinY === 0)
  pEllipsoid(hg, 4.5, 2.6, 4.5, 2.8, 2.6, 2.8, CORK_WOOD, MAT_WOOD);
  pBox(hg, 3, 0, 3, 6, 1, 6, IRON_DARK, MAT_METAL);

  // Graduated red-and-white wooden salinity gauge rod (y = 6..23)
  for (let y = 6; y <= 23; y += 1) {
    const band = Math.floor((y - 6) / 3) % 2 === 0;
    const fn = band ? MARK_RED : MARK_WHITE;
    pBox(hg, 4, y, 4, 5, y, 5, fn, MAT_STONE);
  }
  // Top brass ring finial (y = 24..25)
  pBox(hg, 3, 24, 4, 6, 25, 5, BRASS_BRIGHT, MAT_METAL);

  const meshed = hg.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.04,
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
    name: 'brine_hydrometer_float',
    position: { x: wx(31), y: wy(43), z: wz(32) },
    pivot: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildVatGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.92,
    heightGroundShade: 0.07,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [
    buildKineticHydrometerChild(lodStep),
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

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...computeMeshStats(object3D) },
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

function computeMeshStats(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  if (!node) return { vertexCount, drawCalls };
  if (node.stats && Number.isFinite(node.stats.vertexCount) && Number.isFinite(node.stats.drawCalls)) {
    vertexCount += node.stats.vertexCount;
    drawCalls += node.stats.drawCalls;
  } else if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const pos = buf?.positions || buf?.geometry?.attributes?.position?.array;
      const vc = pos ? Math.floor(pos.length / 3) : 0;
      if (vc > 0) {
        vertexCount += vc;
        drawCalls += 1;
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      const cs = computeMeshStats(child);
      vertexCount += cs.vertexCount;
      drawCalls += cs.drawCalls;
    }
  }
  return { vertexCount, drawCalls };
}
