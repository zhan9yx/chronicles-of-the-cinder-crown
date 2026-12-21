/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_copper_alembic_still.js
 * Phase 5 Standalone Pure Hard-Voxel Homestead Station Module:
 * `c6_home_copper_alembic_still` - Hammered Copper Alembic Still (红铜蒸馏器).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid bluestone bricks, forged
 * iron hoops, hammered red copper, machined brass, seasoned oak staves, solid emerald cooling
 * bath, glass flasks with solid amber distillate, and apothecary herb bottles):
 *  - Circular blue-brick and iron-banded wood-fired furnace hearth grounded cleanly at Y = 0.0m
 *    (`groundOffsetY = 0`, `bufMinY = 0`), with glowing warm-orange firebox embers on the front
 *    and a luminous rear ash-draft vent plus iron flue chimney for front/back night visibility.
 *  - Riveted red-copper onion-dome alembic boiler and sweeping swan-neck vapor pipe leading into
 *    an iron-hooped oak condenser barrel filled with solid emerald cooling water and a copper
 *    helical cooling coil.
 *  - Side brass draw-off spigot dripping into a glass receiving flask with solid amber distillate
 *    beside a two-tier oak apothecary bottle rack.
 *  - Two zero-double-offset kinetic sub-meshes (`alembic_pressure_needle` oscillating on Z and
 *    `alembic_valve_wheel` rotating on Z) wired to static top-level `atomicSpec` v1 and
 *    `furnishingMeta`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_copper_alembic_still';

const VS = 0.018;
const NX = 106;
const NY = 96;
const NZ = 52;
// Symmetric plinth x: 5..100 -> (5+100+1)/2 = 53.0, z: 6..45 -> (6+45+1)/2 = 26.0
const MID_X = 53.0;
const MID_Z = 26.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (valid VoxelV3SurfaceCraft surfaces only)
const BLUESTONE = paint('ashlar', 0x454e59);
const BRICK_BLUE = paint('ashlar', 0x546270);
const BRICK_DARK = paint('ashlar', 0x39434d);
const BRICK_MORTAR = paint('plaster', 0x8d959c);
const IRON_DARK = paint('metal', 0x282d35);
const IRON_EDGE = paint('metal', 0x434a57);
const COPPER_BRIGHT = paint('metal', 0xd67442);
const COPPER_MID = paint('metal', 0xb3572d);
const COPPER_DARK = paint('metal', 0x7d3a1e);
const BRASS_BRIGHT = paint('metal', 0xdcb04c);
const BRASS_AGED = paint('metal', 0x99742c);
const OAK_WARM = paint('timber', 0x7c5434);
const OAK_DARK = paint('timber', 0x4f331e);
const OAK_LIGHT = paint('timber', 0xa67a50);
const COOLING_JADE = paint('glaze', 0x2ea88e);
const COOLING_DEEP = paint('glaze', 0x1b7365);
const GLASS_TINT = paint('glaze', 0xc2e6ec);
const AMBER_LIQUID = paint('glaze', 0xd98a24);
const BOTTLE_EMERALD = paint('glaze', 0x2d8a56);
const BOTTLE_COBALT = paint('glaze', 0x2c5c9c);
const BOTTLE_ROSE = paint('glaze', 0xb84664);
const DIAL_IVORY = paint('plaster', 0xf2ead6);
const CHARRED_LOG = paint('timber', 0x2d231e);
const CORK = paint('plaster', 0xc49c66);

const EMISSIVE_EMBER_HEX = 0xff8a2b;
const EMISSIVE_WARM_HEX = 0xffd266;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

const pSet = (g, x, y, z, fn, mat = MAT_METAL) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_METAL) => {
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

function drawTube(g, p0, p1, radius, fn, mat = MAT_METAL) {
  const dist = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const steps = Math.max(1, Math.ceil(dist * 2.5));
  const rCeil = Math.ceil(radius);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + (p1[0] - p0[0]) * t;
    const cy = p0[1] + (p1[1] - p0[1]) * t;
    const cz = p0[2] + (p1[2] - p0[2]) * t;
    for (let dy = -rCeil; dy <= rCeil; dy += 1) {
      for (let dz = -rCeil; dz <= rCeil; dz += 1) {
        for (let dx = -rCeil; dx <= rCeil; dx += 1) {
          if (Math.hypot(dx, dy, dz) <= radius) {
            pSet(g, cx + dx, cy + dy, cz + dz, fn, mat);
          }
        }
      }
    }
  }
}

export const spec = Object.freeze({
  id: entryId,
  name: '红铜蒸馏器',
  nameEn: 'Hammered Copper Alembic Still',
  lore: '庄园酿造与炼香工坊的核心红铜蒸馏器。青砖铁箍圆形柴火炉膛余烬温热，顶部铆接洋葱头红铜蒸馏釜与天鹅颈导管，连通橡木铁箍冷却盘管桶与玻璃接液烧瓶，侧立木架陈列各式草药原液瓶。',
  category: 'furnishing',
  domain: 'furnishings',
  packId: 'pack_c6_isekai_slow_life_homestead',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['station', 'light']),
  tags: Object.freeze([
    'homestead',
    'furnishing',
    'alembic_still',
    'distillery',
    'copper_craft',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'alembic_pressure_needle',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.55,
    speed: 1.4,
  }),
  Object.freeze({
    node: 'alembic_valve_wheel',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.65,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  storageProfile: Object.freeze({ kind: 'distillery_rack', slots: 6 }),
  footprintMeters: Object.freeze({ width: 1.74, depth: 0.74, height: 1.66 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_alembic_front',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0.96, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 0.96 }) }),
    }),
    Object.freeze({
      id: 'sock_valve_wheel',
      role: 'control',
      part: 'alembic_valve_wheel',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.16, y: 0, z: 0.80 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.16, y: 1.36, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.16, y: 0, z: 0.92 }) }),
    }),
    Object.freeze({
      id: 'sock_herb_rack',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 0.80 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0.72, z: 0.18 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 0.92 }) }),
    }),
    Object.freeze({
      id: 'sock_firebox_fuel',
      role: 'fuel',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.48, y: 0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.48, y: 0.24, z: 0.30 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.48, y: 0, z: 0.98 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_copper_alembic',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_alembic_front',
      at: Object.freeze([-0.45, 0.96, 0.34]),
    }),
    Object.freeze({
      id: 'control_valve_wheel',
      kind: 'control',
      socket: 'sock_valve_wheel',
      node: 'alembic_valve_wheel',
      at: Object.freeze([-0.16, 1.36, 0.14]),
    }),
    Object.freeze({
      id: 'storage_herb_bottles',
      kind: 'storage',
      socket: 'sock_herb_rack',
      at: Object.freeze([0.68, 0.72, 0.18]),
      accepts: Object.freeze(['herbs', 'bottles', 'essences', 'spirits']),
      slots: 6,
    }),
    Object.freeze({
      id: 'fuel_firebox_hearth',
      kind: 'fuel',
      socket: 'sock_firebox_fuel',
      at: Object.freeze([-0.48, 0.24, 0.30]),
      accepts: Object.freeze(['firewood', 'charcoal']),
      slots: 4,
    }),
  ]),
});

function buildAlembicGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded Bluestone Distillery Plinth (x: 5..100, z: 6..45, y: 0..4 -> symmetric around MID_X & MID_Z)
  pBox(g, 5, 0, 6, 100, 3, 45, (x, y, z) => {
    const border = x <= 7 || x >= 98 || z <= 8 || z >= 43;
    if (border && y === 3) return BRICK_MORTAR;
    return (x + z) % 9 === 0 ? BRICK_DARK : BLUESTONE;
  }, MAT_STONE);
  pBox(g, 7, 4, 8, 98, 4, 43, BLUESTONE, MAT_STONE);

  // 2. Circular Blue-Brick & Iron-Banded Wood-Fired Furnace Hearth (left: cx = 26, cz = 26, y = 5..35)
  const fCx = 26;
  const fCz = 26;
  for (let y = 5; y <= 35; y += 1) {
    const isHoop = y === 9 || y === 22 || y === 33;
    const outerR = isHoop ? 15.6 : 15.0;
    for (let z = 9; z <= 43; z += 1) {
      for (let x = 9; x <= 43; x += 1) {
        const r = Math.hypot(x - fCx, z - fCz);
        if (r > outerR) continue;
        // Hollow inner firebox cavity for y = 7..23
        if (y >= 7 && y <= 23 && r < 10.5) continue;
        if (isHoop && r >= 14.3) {
          const rivet = (Math.round(Math.atan2(z - fCz, x - fCx) * 12) % 3 === 0);
          pSet(g, x, y, z, rivet ? BRASS_AGED : IRON_DARK, MAT_METAL);
        } else {
          const course = Math.floor(y / 3);
          const ang = Math.atan2(z - fCz, x - fCx);
          const brickStep = Math.floor((ang + Math.PI) * 5 + (course % 2) * 0.5);
          const col = (y % 3 === 0)
            ? BRICK_MORTAR
            : (brickStep % 2 === 0 ? BRICK_BLUE : BRICK_DARK);
          pSet(g, x, y, z, col, MAT_STONE);
        }
      }
    }
  }

  // Front Arched Firebox Opening (carved with g.clear(), framed in iron, filled with glowing embers)
  for (let y = 7; y <= 20; y += 1) {
    for (let x = 20; x <= 32; x += 1) {
      const arch = y <= 14 || Math.hypot(x - fCx, (y - 14) * 1.05) <= 6.2;
      if (arch) {
        for (let z = 34; z <= 43; z += 1) g.clear(x, y, z);
      }
    }
  }
  // Iron firebox surround & horizontal grate bars
  for (let y = 7; y <= 21; y += 1) {
    for (let x = 19; x <= 33; x += 1) {
      const d = Math.hypot(x - fCx, Math.max(0, y - 14) * 1.05);
      const isFrame = (y <= 14 && (x === 19 || x === 33)) || (y > 14 && d >= 5.8 && d <= 7.3);
      if (isFrame) pBox(g, x, y, 39, x, y, 41, IRON_EDGE, MAT_METAL);
    }
  }
  // Glowing firebox hearth bed, charred logs & warm orange embers (`emissive_glow`)
  for (let z = 17; z <= 37; z += 1) {
    for (let x = 17; x <= 35; x += 1) {
      if (Math.hypot(x - fCx, z - fCz) <= 10.2) {
        pBox(g, x, 7, z, x, 8, z, CHARRED_LOG, MAT_WOOD);
        const ember = ((x * 5 + z * 7) % 3 !== 0) || z >= 31;
        if (ember && Math.hypot(x - fCx, z - fCz) <= 9.2) {
          pBox(g, x, 9, z, x, 11, z, (x + z) % 2 === 0 ? EMISSIVE_EMBER_HEX : EMISSIVE_WARM_HEX, MAT_GLOW);
        }
      }
    }
  }
  // Crossed charred firewood logs over the glowing coals
  pBox(g, 20, 10, 31, 31, 12, 33, CHARRED_LOG, MAT_WOOD);
  pBox(g, 22, 11, 28, 29, 13, 35, CHARRED_LOG, MAT_WOOD);
  pBox(g, 23, 12, 33, 28, 15, 36, EMISSIVE_EMBER_HEX, MAT_GLOW);
  // Front iron ash grate bars
  for (let gx = 21; gx <= 31; gx += 3) {
    pBox(g, gx, 7, 39, gx, 11, 39, IRON_DARK, MAT_METAL);
  }

  // Rear Furnace Glowing Draft Vent & Iron Flue Chimney (makes back view unmistakably luminous!)
  for (let y = 9; y <= 16; y += 1) {
    for (let x = 22; x <= 30; x += 1) {
      for (let z = 9; z <= 15; z += 1) g.clear(x, y, z);
    }
  }
  pBox(g, 21, 8, 10, 31, 17, 11, IRON_EDGE, MAT_METAL);
  pBox(g, 22, 9, 10, 30, 16, 11, (x, y) => (x % 3 === 0 ? IRON_DARK : EMISSIVE_EMBER_HEX), MAT_METAL);
  pBox(g, 23, 10, 11, 29, 15, 16, EMISSIVE_EMBER_HEX, MAT_GLOW);
  // Rear iron flue chimney pipe rising on back-left (x = 12..17, z = 11..16, y = 20..68)
  pBox(g, 14, 21, 13, 20, 26, 18, IRON_DARK, MAT_METAL); // Horizontal smoke breech
  for (let y = 21; y <= 68; y += 1) {
    for (let z = 11; z <= 16; z += 1) {
      for (let x = 11; x <= 16; x += 1) {
        const r = Math.hypot(x - 13.5, z - 13.5);
        if (r <= 2.9 && (y === 21 || r >= 1.6)) {
          pSet(g, x, y, z, y % 12 === 0 ? IRON_EDGE : IRON_DARK, MAT_METAL);
        }
      }
    }
  }
  pBox(g, 10, 68, 10, 17, 70, 17, IRON_EDGE, MAT_METAL); // Chimney rain cap

  // 3. Riveted Hammered Red-Copper Onion-Dome Alembic Boiler (cx = 26, cz = 26, y = 34..76)
  for (let y = 34; y <= 76; y += 1) {
    let r = 13.5;
    if (y <= 37) {
      r = 14.8; // Flanged copper boiler rim resting on brick furnace
    } else if (y <= 52) {
      const t = (y - 38) / 14.0;
      r = 14.0 - Math.sin(t * Math.PI * 0.5) * 3.8; // Cucurbit waist taper
    } else if (y <= 55) {
      r = 11.4; // Riveted brass-banded neck flange
    } else if (y <= 71) {
      const t = (y - 56) / 15.0;
      r = 9.5 + Math.sin(t * Math.PI) * 4.4 - t * 3.8; // Swelling onion-dome helm
    } else {
      const t = (y - 71) / 5.0;
      r = 5.7 - t * 2.2; // Tapering helm crown
    }
    const isBand = y === 36 || y === 53 || y === 54;
    for (let z = 10; z <= 42; z += 1) {
      for (let x = 10; x <= 42; x += 1) {
        const d = Math.hypot(x - fCx, z - fCz);
        if (d > r) continue;
        // Solid crown & thick hammered wall (hollow inside only where hidden)
        if (y > 37 && y < 74 && d < r - 3.2) continue;
        if (isBand && d >= r - 1.5) {
          const rivet = (Math.round(Math.atan2(z - fCz, x - fCx) * 14) % 2 === 0);
          pSet(g, x, y, z, rivet ? BRASS_BRIGHT : BRASS_AGED, MAT_METAL);
        } else {
          const col = (y % 7 === 0) ? COPPER_DARK : ((x + y) % 5 === 0 ? COPPER_BRIGHT : COPPER_MID);
          pSet(g, x, y, z, col, MAT_METAL);
        }
      }
    }
  }

  // Front Brass Pressure Gauge Housing mounted on onion dome (x = 22..30, y = 58..66, z = 37..40)
  pBox(g, 24, 60, 35, 28, 64, 38, BRASS_AGED, MAT_METAL); // Gauge stem anchored into dome
  for (let y = 58; y <= 66; y += 1) {
    for (let x = 22; x <= 30; x += 1) {
      const d = Math.hypot(x - 26, y - 62);
      if (d <= 4.3) {
        pSet(g, x, y, 39, BRASS_AGED, MAT_METAL);
        if (d <= 3.1) {
          pSet(g, x, y, 40, DIAL_IVORY, MAT_STONE);
        } else {
          pSet(g, x, y, 40, BRASS_BRIGHT, MAT_METAL);
        }
      }
    }
  }
  // Rear glowing brass sight-glass indicator on back of onion dome (z = 12..14, y = 59..64)
  pBox(g, 24, 59, 12, 28, 64, 15, BRASS_AGED, MAT_METAL);
  pBox(g, 25, 60, 12, 27, 63, 12, EMISSIVE_WARM_HEX, MAT_GLOW);

  // 4. Sweeping Red-Copper Swan-Neck Vapor Lyne Arm (x = 26 -> 64, arching up to y = 90)
  const swanPts = [
    [26, 75, 26],
    [28, 84, 26],
    [35, 90, 26],
    [44, 88, 26],
    [53, 79, 26],
    [60, 67, 26],
    [64, 57, 26],
  ];
  for (let i = 0; i < swanPts.length - 1; i += 1) {
    drawTube(g, swanPts[i], swanPts[i + 1], 2.5, (x, y) => ((x + y) % 4 === 0 ? COPPER_BRIGHT : COPPER_MID), MAT_METAL);
  }
  // Brass union flange & steam valve boss at swan-neck mid-span (x = 44, y = 75..88)
  pBox(g, 41, 84, 23, 47, 90, 29, BRASS_BRIGHT, MAT_METAL);
  // Valve stem boss descending slightly for the front rotating valve wheel at (44, 82, 30)
  pBox(g, 43, 81, 26, 45, 85, 31, BRASS_AGED, MAT_METAL);

  // 5. Right-Hand Oak & Iron-Hooped Condenser Cooling Barrel (cx = 64, cz = 26, y = 5..57)
  const bCx = 64;
  const bCz = 26;
  // Heavy oak timber barrel cradle stand (y = 5..17)
  pBox(g, 51, 5, 13, 56, 17, 39, OAK_DARK, MAT_WOOD);
  pBox(g, 72, 5, 13, 77, 17, 39, OAK_DARK, MAT_WOOD);
  pBox(g, 51, 14, 13, 77, 17, 39, OAK_WARM, MAT_WOOD);

  // Staved oak cooling barrel with 4 riveted forged-iron hoops (y = 18..57)
  for (let y = 18; y <= 57; y += 1) {
    const bulge = Math.sin(((y - 18) / 39.0) * Math.PI) * 1.4;
    const outerR = 13.4 + bulge;
    const isHoop = y === 21 || y === 32 || y === 43 || y === 54;
    for (let z = 10; z <= 42; z += 1) {
      for (let x = 48; x <= 80; x += 1) {
        const r = Math.hypot(x - bCx, z - bCz);
        if (r > outerR) continue;
        // Solid bottom floor (y = 18..21), hollow cavity above for solid jade water + copper coil
        if (y >= 22 && r < outerR - 2.4) continue;
        if (isHoop && r >= outerR - 1.5) {
          pSet(g, x, y, z, IRON_DARK, MAT_METAL);
        } else {
          const stave = Math.floor((Math.atan2(z - bCz, x - bCx) + Math.PI) * 4);
          const col = stave % 3 === 0 ? OAK_DARK : (stave % 3 === 1 ? OAK_WARM : OAK_LIGHT);
          pSet(g, x, y, z, col, MAT_WOOD);
        }
      }
    }
  }

  // Solid emerald-jade cooling bath inside barrel (y = 22..51, zero fluid channel)
  for (let y = 46; y <= 51; y += 1) {
    for (let z = 14; z <= 38; z += 1) {
      for (let x = 52; x <= 76; x += 1) {
        const r = Math.hypot(x - bCx, z - bCz);
        if (r <= 11.4) {
          const ripple = Math.sin(r * 0.9) > 0;
          pSet(g, x, y, z, y === 51 && ripple ? COOLING_JADE : COOLING_DEEP, MAT_STONE);
        }
      }
    }
  }
  // Helical red-copper cooling coil emerging out of the emerald bath & connecting to swan-neck
  for (let step = 0; step <= 48; step += 1) {
    const t = step / 48.0;
    const ang = t * Math.PI * 3.5;
    const rad = 7.2 * (1.0 - t * 0.55);
    const cy = 49 + t * 8.5;
    const cx = bCx + Math.cos(ang) * rad;
    const cz = bCz + Math.sin(ang) * rad;
    pBox(g, Math.round(cx) - 1, Math.round(cy) - 1, Math.round(cz) - 1, Math.round(cx) + 1, Math.round(cy) + 1, Math.round(cz) + 1, COPPER_BRIGHT, MAT_METAL);
  }
  // Connect top of coil cleanly to swan-neck entry at (64, 57, 26)
  drawTube(g, [bCx, 52, bCz], [64, 57, 26], 2.2, COPPER_BRIGHT, MAT_METAL);

  // Side Brass Draw-Off Spigot extending from barrel right side (x = 76..85, y = 23..26, z = 25..27)
  pBox(g, 76, 23, 25, 85, 25, 27, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 83, 21, 25, 85, 24, 27, BRASS_AGED, MAT_METAL); // Spout nozzle
  pBox(g, 81, 26, 25, 83, 28, 27, COPPER_BRIGHT, MAT_METAL); // Spigot T-handle

  // 6. Right-Side Oak Receiving Table, Glass Flask with Solid Amber Distillate & Herb Bottle Rack
  // Four legs & two-tier oak stand (x = 80..98, z = 12..39, y = 5..46)
  pBox(g, 80, 5, 12, 82, 14, 14, OAK_DARK, MAT_WOOD);
  pBox(g, 95, 5, 12, 97, 46, 14, OAK_DARK, MAT_WOOD);
  pBox(g, 80, 5, 37, 82, 14, 39, OAK_DARK, MAT_WOOD);
  pBox(g, 95, 5, 37, 97, 46, 39, OAK_DARK, MAT_WOOD);
  // Lower receiving table deck (y = 13..15)
  pBox(g, 80, 13, 12, 97, 15, 39, OAK_WARM, MAT_WOOD);
  // Upper apothecary herb-bottle shelf (x = 88..98, y = 31..33, z = 12..39)
  pBox(g, 88, 31, 12, 98, 33, 39, OAK_LIGHT, MAT_WOOD);
  pBox(g, 88, 44, 12, 98, 46, 39, OAK_WARM, MAT_WOOD); // Top rail cap
  pBox(g, 96, 16, 13, 97, 44, 38, OAK_DARK, MAT_WOOD); // Rear timber backplate

  // Glass Receiving Flask directly beneath brass spigot (cx = 84, cz = 26, y = 16..22)
  for (let y = 16; y <= 21; y += 1) {
    const r = y <= 19 ? 3.5 : (y === 20 ? 2.2 : 1.5);
    for (let z = 22; z <= 30; z += 1) {
      for (let x = 80; x <= 88; x += 1) {
        const d = Math.hypot(x - 84, z - 26);
        if (d <= r) {
          const isAmber = y <= 18 && d <= r - 0.8;
          pSet(g, x, y, z, isAmber ? AMBER_LIQUID : GLASS_TINT, MAT_STONE);
        }
      }
    }
  }
  // Subtle warm amber highlight inside receiving flask + solid golden drop from spigot
  pSet(g, 84, 18, 26, EMISSIVE_WARM_HEX, MAT_GLOW);
  pSet(g, 84, 21, 26, AMBER_LIQUID, MAT_STONE);

  // Row of 4 Apothecary Herb & Essence Bottles on upper shelf (y = 34..42, x = 90..94)
  const bottles = [
    [16, BOTTLE_EMERALD, 7],
    [22, AMBER_LIQUID, 8],
    [28, BOTTLE_COBALT, 7],
    [34, BOTTLE_ROSE, 6],
  ];
  for (const [bz, col, bh] of bottles) {
    pBox(g, 90, 34, bz - 1, 93, 34 + bh - 2, bz + 2, col, MAT_STONE);
    pBox(g, 91, 34 + bh - 1, bz, 92, 34 + bh, bz + 1, GLASS_TINT, MAT_STONE);
    pBox(g, 91, 34 + bh + 1, bz, 92, 34 + bh + 1, bz + 1, CORK, MAT_WOOD);
  }
  // Spare glass bottle & herb mortar on lower deck front
  pBox(g, 89, 16, 32, 93, 21, 36, BOTTLE_EMERALD, MAT_STONE);
  pBox(g, 90, 22, 33, 92, 24, 35, CORK, MAT_WOOD);

  // 7. +X Side Brass Wall-Hook Warm-Glow Workshop Oil Lamp (x = 97..100, y = 30..43, z = 24..28)
  // Stays strictly within x <= 100 (preserving MID_X = 53.0) and unobstructed from +X Side/Night view
  pBox(g, 97, 36, 25, 98, 43, 27, IRON_DARK, MAT_METAL); // Wall mounting plate bolted to rack backplate
  pBox(g, 98, 41, 26, 100, 42, 26, BRASS_AGED, MAT_METAL); // Projecting brass hook arm
  pSet(g, 99, 40, 26, BRASS_BRIGHT, MAT_METAL); // Hanging ring
  pBox(g, 97, 38, 24, 100, 39, 28, BRASS_AGED, MAT_METAL); // Peaked brass hood
  pBox(g, 98, 39, 25, 99, 40, 27, BRASS_BRIGHT, MAT_METAL);
  // Exposed 3x5x3 warm-glow glass oil-lamp chamber facing +X (zero occlusion)
  for (let y = 33; y <= 37; y += 1) {
    for (let z = 25; z <= 27; z += 1) {
      for (let x = 98; x <= 100; x += 1) {
        const isCore = y >= 34 && y <= 36 && z === 26 && x >= 99;
        pSet(g, x, y, z, isCore ? EMISSIVE_WARM_HEX : EMISSIVE_EMBER_HEX, MAT_GLOW);
      }
    }
  }
  // Rear corner brass cage rods & bottom oil reservoir saucer
  pBox(g, 98, 33, 24, 98, 37, 24, BRASS_AGED, MAT_METAL);
  pBox(g, 98, 33, 28, 98, 37, 28, BRASS_AGED, MAT_METAL);
  pBox(g, 97, 31, 24, 100, 32, 28, BRASS_AGED, MAT_METAL);
  pBox(g, 98, 31, 25, 99, 32, 27, BRASS_BRIGHT, MAT_METAL);
  pSet(g, 99, 30, 26, BRASS_BRIGHT, MAT_METAL);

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
    const mk = b.materialKey || b.name || MAT_METAL;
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

function buildPressureNeedleChild(lodStep) {
  // Oscillating brass pressure gauge needle (7 x 7 x 2 voxels), localMinY = 0
  // Mounted on front pressure dial face at x = 26, y = 59..65 -> worldPos (wx(26), wy(59), wz(41))
  const g = new VoxelCraftGrid(7, 7, 2, { voxelSizeMeters: VS });
  pBox(g, 3, 2, 0, 3, 4, 1, BRASS_BRIGHT, MAT_METAL); // Hub
  pBox(g, 3, 0, 1, 3, 6, 1, COPPER_DARK, MAT_METAL); // Vertical indicator needle
  pSet(g, 4, 5, 1, COPPER_BRIGHT, MAT_METAL);
  return makeKineticChild(
    'alembic_pressure_needle',
    g,
    { x: wx(26), y: wy(59), z: wz(41) },
    lodStep
  );
}

function buildValveWheelChild(lodStep) {
  // Spoked copper & brass steam regulation handwheel (9 x 9 x 3 voxels), localMinY = 0
  // Mounted on swan-neck steam valve boss at x = 44, y = 79 (center y = 83), z = 32
  const g = new VoxelCraftGrid(9, 9, 3, { voxelSizeMeters: VS });
  for (let y = 0; y < 9; y += 1) {
    for (let x = 0; x < 9; x += 1) {
      const r = Math.hypot(x - 4, y - 4);
      if (r <= 4.1 && r >= 2.7) {
        pBox(g, x, y, 0, x, y, 2, COPPER_BRIGHT, MAT_METAL);
      } else if (r <= 1.3) {
        pBox(g, x, y, 0, x, y, 2, BRASS_BRIGHT, MAT_METAL);
      }
    }
  }
  // Four cross spokes
  pBox(g, 1, 4, 1, 7, 4, 1, BRASS_AGED, MAT_METAL);
  pBox(g, 4, 1, 1, 4, 7, 1, BRASS_AGED, MAT_METAL);
  return makeKineticChild(
    'alembic_valve_wheel',
    g,
    { x: wx(44), y: wy(79), z: wz(32) },
    lodStep
  );
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildAlembicGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.92,
    heightGroundShade: 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [
    buildPressureNeedleChild(lodStep),
    buildValveWheelChild(lodStep),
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
      for (const buf of bufs) {
        if (buf?.positions?.length) vertexCount += Math.floor(buf.positions.length / 3);
      }
    }
  }

  return {
    id,
    entryId: id,
    craftTier: 'v3_mastercraft',
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    stats: {
      voxelSizeMeters: VS * lodStep,
      vertexCount,
      drawCalls,
    },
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
