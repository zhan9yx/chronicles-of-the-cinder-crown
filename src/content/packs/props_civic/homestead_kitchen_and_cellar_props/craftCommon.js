/**
 * @file src/content/packs/props_civic/homestead_kitchen_and_cellar_props/craftCommon.js
 * Shared pure-JS micro-voxel craft helpers and cozy culinary palettes for
 * `pack_homestead_kitchen_and_cellar_props` (vs = 0.025m, zero Three.js imports).
 *
 * All surface painters strictly use valid VoxelV3SurfaceCraft.paint() presets
 * ('ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch', 'metal', 'silk',
 * 'fur', 'feather', 'scale', 'glaze') and canonical semantic_material_table.json keys.
 * Every RGB channel is capped <= 0xf0 (240) to prevent downstream color overflow.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_KITCHEN_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'scale',
  'glass',
  'emissive_rune',
  'foliage',
  'glaze',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 61) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 109) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeKitchenGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_homestead_kitchen_and_cellar_props`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_KITCHEN_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_homestead_kitchen_and_cellar_props`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: cleanKeys,
  });
}

/**
 * Warm cozy tavern kitchen, bakery & homestead cellar palettes using strictly
 * valid paint() presets and deterministic hash shaders (channels <= 0xf0).
 */
export function makeKitchenPalettes() {
  return {
    // Terracotta firebrick & cream lime plaster (beehive bread oven)
    brickXY: paint('tile', 0xa84d32, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.09 }),
    brickZY: paint('tile', 0x98442c, { plane: 'zy', courseH: 3, blockW: 6, variance: 0.09 }),
    brickXZ: paint('tile', 0xb25638, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.08 }),
    brickDark: paint('tile', 0x6e3121, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.08 }),
    brickSoot: paint('tile', 0x3b2620, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.07 }),
    brickArch: paint('tile', 0xbc5e3c, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.08 }),

    plasterCreamXY: paint('plaster', 0xdfd0b4, { plane: 'xy', variance: 0.06 }),
    plasterCreamZY: paint('plaster', 0xd5c4a6, { plane: 'zy', variance: 0.06 }),
    plasterCreamXZ: paint('plaster', 0xe5d8be, { plane: 'xz', variance: 0.05 }),
    plasterWarmShade: paint('plaster', 0xc4b08e, { plane: 'xy', variance: 0.07 }),
    flourDust: (x, y, z) => (hash3(x, y, z, 19) > 0.38 ? 0xeae2cf : 0xdcd2bc),
    garlicSkin: paint('plaster', 0xe2dac8, { plane: 'xy', variance: 0.04 }),
    garlicShade: paint('plaster', 0xc4b4a2, { plane: 'xy', variance: 0.05 }),
    waxCream: paint('plaster', 0xe4d9b8, { plane: 'xy', variance: 0.04 }),
    waxShade: paint('plaster', 0xcab98e, { plane: 'xy', variance: 0.05 }),
    waxRedSeal: paint('plaster', 0x9e2124, { plane: 'xz', variance: 0.05 }),
    curdCream: paint('plaster', 0xe8d59a, { plane: 'xy', variance: 0.04 }),
    butterPale: paint('plaster', 0xe8ca6e, { plane: 'xz', variance: 0.04 }),
    parchmentLabel: paint('plaster', 0xdfd0aa, { plane: 'xy', variance: 0.04 }),

    // Limestone, sandstone hearth slab & damp cellar stone
    sandstoneXY: paint('ashlar', 0xc5b28e, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.07 }),
    sandstoneXZ: paint('ashlar', 0xcebc98, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.06 }),
    sandstoneKey: paint('ashlar', 0xd8c8a6, { plane: 'xy', courseH: 5, blockW: 8, mortar: false, variance: 0.05 }),
    limestoneXY: paint('ashlar', 0x8d897e, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.08 }),
    limestoneZY: paint('ashlar', 0x807c72, { plane: 'zy', courseH: 5, blockW: 10, variance: 0.08 }),
    limestoneXZ: paint('ashlar', 0x979287, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 }),
    limestoneLight: paint('ashlar', 0xa9a396, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.07 }),
    cellarStoneXY: paint('ashlar', 0x62605b, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.09 }),
    cellarStoneZY: paint('ashlar', 0x575550, { plane: 'zy', courseH: 5, blockW: 10, variance: 0.09 }),
    cellarStoneXZ: paint('ashlar', 0x6b6862, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 }),
    cellarStoneDark: paint('ashlar', 0x484743, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),

    // Timbers: oak, dark cellar oak, birch bark, country spruce, fragrant cedar, walnut
    oakXY: paint('timber', 0x6b4528, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 }),
    oakZY: paint('timber', 0x5d3b22, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.08 }),
    oakXZ: paint('timber', 0x774e2d, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.07 }),
    oakDarkXY: paint('timber', 0x482d1b, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 }),
    oakDarkZY: paint('timber', 0x3e2616, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.08 }),
    oakDarkXZ: paint('timber', 0x51331e, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.07 }),
    barrelOak: (x, y, z) => (
      ((x + Math.floor(y * 0.4)) & 2) === 0 ? 0x7c4f2b : (((x + z) & 1) === 0 ? 0x6a4224 : 0x8b5b34)
    ),
    barrelHeadXY: paint('timber', 0x885b35, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),

    spruceXY: paint('timber', 0xa67c4a, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.07 }),
    spruceZY: paint('timber', 0x956e40, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.07 }),
    spruceXZ: paint('timber', 0xb68d58, { plane: 'xz', plankW: 4, plankLen: 22, grainAxis: 'x', variance: 0.07 }),
    spruceDark: paint('timber', 0x74522f, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.07 }),

    cedarXY: paint('timber', 0x84492b, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 }),
    cedarZY: paint('timber', 0x743f24, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.08 }),
    cedarXZ: paint('timber', 0x945433, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.07 }),
    cedarDark: paint('timber', 0x562d1a, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.07 }),

    walnutTool: paint('timber', 0x4b2a19, { plane: 'xy', plankW: 3, plankLen: 12, mortar: false, variance: 0.06 }),
    peelWood: paint('timber', 0xb8905e, { plane: 'xz', plankW: 3, plankLen: 18, mortar: false, variance: 0.06 }),
    birchBark: (x, y, z) => (
      hash3(x, y, z, 41) < 0.14 ? 0x3b3530 : (hash3(x, y, z, 43) > 0.4 ? 0xdcd4c4 : 0xc6bba6)
    ),
    charredLog: (x, y, z) => (hash3(x, y, z, 47) > 0.45 ? 0x2b201a : 0x3c2519),
    cinnamonBark: paint('timber', 0x7e3d1e, { plane: 'xy', plankW: 2, plankLen: 8, mortar: false, variance: 0.07 }),

    endgrainLight: paint('endgrain', 0xb88b58, { variance: 0.05 }),
    endgrainMid: paint('endgrain', 0x9b6e40, { variance: 0.05 }),
    endgrainDark: paint('endgrain', 0x764e2b, { variance: 0.06 }),
    corkStopper: paint('endgrain', 0xb48c5a, { variance: 0.06 }),
    birchEndgrain: (x, y, z) => (
      ((x + y) % 3 === 0) ? 0xc2a26c : 0xdcc796
    ),
    birchPith: (x, y, z) => (hash3(x, y, z, 59) > 0.5 ? 0x9c7244 : 0x875e34),

    // Sourdough crust, wicker, garlic braids & root veggies (thatch = warm dry matte texture)
    crustGolden: (x, y, z) => (hash3(x, y, z, 131) > 0.5 ? 0xc67e36 : 0xb46c2a),
    crustDeep: (x, y, z) => (hash3(x, y, z, 137) > 0.45 ? 0x8f4c1e : 0x7a3e16),
    crustCrown: (x, y, z) => (hash3(x, y, z, 139) > 0.5 ? 0xd89c4c : 0xc8883b),
    wickerLight: paint('thatch', 0xb88f4c, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.08 }),
    wickerDark: paint('thatch', 0x8a6430, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.08 }),
    twineStraw: paint('thatch', 0xc8a664, { plane: 'xy', courseH: 2, blockW: 4, mortar: false, variance: 0.07 }),
    potatoSkin: paint('thatch', 0x9c7848, { plane: 'xy', courseH: 2, blockW: 4, mortar: false, variance: 0.08 }),
    onionSkin: paint('thatch', 0xc28a40, { plane: 'xy', courseH: 2, blockW: 4, mortar: false, variance: 0.08 }),
    carrotRoot: paint('thatch', 0xc86022, { plane: 'xy', courseH: 2, blockW: 4, mortar: false, variance: 0.07 }),

    // Metals (copper, bright copper, brass, steel, wrought iron)
    copper: paint('metal', 0xc86e3c, { variance: 0.07 }),
    copperBright: paint('metal', 0xde8c54, { variance: 0.06 }),
    copperDark: paint('metal', 0x8c4422, { variance: 0.07 }),
    brass: paint('metal', 0xd0a23c, { variance: 0.06 }),
    brassBright: paint('metal', 0xe4c25e, { variance: 0.05 }),
    brassDark: paint('metal', 0x926b24, { variance: 0.07 }),
    steel: paint('metal', 0x9fa8b4, { variance: 0.05 }),
    steelShade: paint('metal', 0x6e7784, { variance: 0.06 }),
    steelBright: paint('metal', 0xd4dce4, { variance: 0.04 }),
    iron: paint('metal', 0x353942, { variance: 0.07 }),
    ironDark: paint('metal', 0x22252c, { variance: 0.06 }),

    // Cozy kitchen linen & woven runners (silk preset gives crisp woven cloth look)
    linenCream: paint('silk', 0xdcd2bc, { variance: 0.05 }),
    linenCrimson: paint('silk', 0x942e28, { variance: 0.06 }),
    linenEmerald: paint('silk', 0x2f6840, { variance: 0.06 }),
    linenOchre: paint('silk', 0xc89a3c, { variance: 0.05 }),

    // Glazed ceramics, waxed cheddar wheels, spice jars & zellige tiles
    glazeCream: paint('glaze', 0xdad0ba, { variance: 0.05 }),
    glazeIvory: paint('glaze', 0xe4ddd0, { variance: 0.04 }),
    glazeCobalt: paint('glaze', 0x265494, { variance: 0.05 }),
    glazeTurquoise: paint('glaze', 0x2a8f8a, { variance: 0.05 }),
    glazeTealDeep: paint('glaze', 0x1c6664, { variance: 0.05 }),
    glazeTerracotta: paint('glaze', 0xae5636, { variance: 0.06 }),
    glazeCheddarWax: paint('glaze', 0xdca02e, { variance: 0.05 }),
    glazeCheddarDeep: paint('glaze', 0xba7c1e, { variance: 0.06 }),
    glazeSaffron: paint('glaze', 0xdca822, { variance: 0.05 }),
    glazePaprika: paint('glaze', 0xb63222, { variance: 0.05 }),
    glazeCinnamon: paint('glaze', 0x944824, { variance: 0.05 }),
    glazeCardamom: paint('glaze', 0x5c843c, { variance: 0.05 }),
    glazeSumac: paint('glaze', 0x82243a, { variance: 0.05 }),
    glazeTomato: paint('glaze', 0xb82e24, { variance: 0.05 }),
    glazeApple: paint('glaze', 0x628c36, { variance: 0.05 }),
    glazeRedWax: paint('glaze', 0x9e1e24, { variance: 0.05 }),
    glazeGoldWax: paint('glaze', 0xcfa030, { variance: 0.05 }),

    // Translucent glass (dry wine bottles, spice vials, lantern panes)
    glassClear: (x, y, z) => ((x + y + z) % 5 === 0 ? 0xd4e6ee : 0xb4d0dc),
    glassEmerald: (x, y, z) => (hash3(x, y, z, 151) > 0.45 ? 0x2b6e42 : 0x1f5231),
    glassEmeraldHi: (x, y, z) => ((x + y) % 4 === 0 ? 0x4b9460 : 0x2b6e42),
    glassAmber: (x, y, z) => (hash3(x, y, z, 157) > 0.45 ? 0xa66424 : 0x7e4618),
    glassAmberHi: (x, y, z) => ((x + z) % 4 === 0 ? 0xcc8838 : 0xa66424),

    // Herbs & botanicals (deterministic hash shading)
    herbSage: (x, y, z) => (hash3(x, y, z, 163) > 0.48 ? 0x4f7848 : 0x385c34),
    herbRosemary: (x, y, z) => (hash3(x, y, z, 167) > 0.5 ? 0x3e683a : 0x2c4e2a),
    herbMint: (x, y, z) => (hash3(x, y, z, 173) > 0.46 ? 0x5c9452 : 0x40743a),
    herbLavender: (x, y, z) => (hash3(x, y, z, 179) > 0.46 ? 0x82609e : 0x62447c),

    // Warm hearth embers & lantern flames (channels <= 0xf0)
    emberCoal: (x, y, z) => {
      const h = hash3(x, y, z, 71);
      if (h > 0.62) return 0xec922c;
      if (h > 0.30) return 0xc83e18;
      return 0x861e12;
    },
    flameBase: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe06d1c : 0xc44818,
    flameMid: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0b43e : 0xe49226,
    flameTip: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0e6a4 : 0xf0d270,
    lampWarm: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0dfa0 : 0xecbe64,
  };
}

export function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalColor(colorOrFn, ix, iy, iz), matKey);
  }
}

export function boxSafe(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function clearBoxSafe(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
}

export function drawDisc(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.16) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawCylinder(g, cx, y0, y1, cz, r0, r1, colorOrFn, matKey) {
  const iy0 = Math.round(y0);
  const iy1 = Math.round(y1);
  const span = Math.max(1, iy1 - iy0);
  for (let y = iy0; y <= iy1; y += 1) {
    const t = (y - iy0) / span;
    drawDisc(g, cx, y, cz, lerp(r0, r1, t), colorOrFn, matKey);
  }
}

export function drawCylinderZ(g, cx, cy, z0, z1, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  const iz0 = Math.round(Math.min(z0, z1));
  const iz1 = Math.round(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dy) <= r + 0.16) {
          setSafe(g, cx + dx, cy + dy, z, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const d = (dx * dx) / Math.max(0.01, rx * rx) +
          (dy * dy) / Math.max(0.01, ry * ry) +
          (dz * dz) / Math.max(0.01, rz * rz);
        if (d <= 1.04) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

/**
 * Even-aligned 2x2x2 block stamper so slender hooks, rods, spouts, and glowing
 * cores survive step=2 LOD1 downsampling with 100% 6-connected continuity.
 */
export function stampEven2(g, x, y, z, colorOrFn, matKey) {
  const bx = Math.floor(Math.round(x) / 2) * 2;
  const by = Math.floor(Math.round(y) / 2) * 2;
  const bz = Math.floor(Math.round(z) / 2) * 2;
  boxSafe(g, bx, by, bz, bx + 1, by + 1, bz + 1, colorOrFn, matKey);
}

export function drawEvenTube(g, points, colorOrFn, matKey) {
  let prev = null;
  for (let i = 0; i < points.length; i += 1) {
    const cur = [
      Math.floor(Math.round(points[i][0]) / 2) * 2,
      Math.floor(Math.round(points[i][1]) / 2) * 2,
      Math.floor(Math.round(points[i][2]) / 2) * 2,
    ];
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        const ax = Math.abs(cur[0] - px);
        const ay = Math.abs(cur[1] - py);
        const az = Math.abs(cur[2] - pz);
        if (ax >= ay && ax >= az) px += Math.sign(cur[0] - px) * 2;
        else if (ay >= ax && ay >= az) py += Math.sign(cur[1] - py) * 2;
        else pz += Math.sign(cur[2] - pz) * 2;
        stampEven2(g, px, py, pz, colorOrFn, matKey);
      }
    }
    stampEven2(g, cur[0], cur[1], cur[2], colorOrFn, matKey);
    prev = cur;
  }
}

/**
 * 6-connected supercover beam with optional bow offset.
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.5));
  let prev = null;

  const stamp = (px, py, pz, r, t) => {
    if (r <= 0.55) {
      setSafe(g, px, py, pz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
      return;
    }
    const ir = Math.max(1, Math.ceil(r + 0.2));
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.16) {
            setSafe(g, px + ox, py + oy, pz + oz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
          }
        }
      }
    }
  };

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        stamp(px, py, pz, Math.max(0.75, r), t);
      }
    }
    stamp(cur[0], cur[1], cur[2], r, t);
    prev = cur;
  }
}

/**
 * Even-aligned crusty golden sourdough boule with flour-dusted ear slash.
 */
export function drawSourdoughLoaf(g, cx, yBase, cz, rx, ry, rz, P) {
  for (let dy = 0; dy <= Math.ceil(ry * 2); dy += 1) {
    const ty = (dy - ry * 0.45) / Math.max(1, ry * 1.45);
    const scale = Math.sqrt(Math.max(0, 1 - ty * ty));
    const ix = Math.ceil(rx * scale + 0.3);
    const iz = Math.ceil(rz * scale + 0.3);
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const d = (dx * dx) / Math.max(0.25, rx * rx * scale * scale + 0.2) +
          (dz * dz) / Math.max(0.25, rz * rz * scale * scale + 0.2);
        if (d <= 1.02) {
          const isTop = dy >= ry * 1.15;
          const isSlash = isTop && Math.abs(dx - dz * 0.7) <= 0.85 && Math.hypot(dx, dz) < Math.min(rx, rz) * 0.75;
          if (isSlash) {
            setSafe(g, cx + dx, yBase + dy, cz + dz, P.flourDust, 'plaster');
          } else if (dy <= 1) {
            setSafe(g, cx + dx, yBase + dy, cz + dz, P.crustDeep, 'thatch');
          } else if (isTop) {
            setSafe(g, cx + dx, yBase + dy, cz + dz, P.crustCrown, 'thatch');
          } else {
            setSafe(g, cx + dx, yBase + dy, cz + dz, P.crustGolden, 'thatch');
          }
        }
      }
    }
  }
}

/**
 * Even-aligned warm brass/iron tallow lantern with a guaranteed 2x2x4
 * emissive_rune core so glow always survives step=2 LOD1 downsampling.
 */
export function drawSeatedLantern(g, bx, yBase, bz, P, opts = {}) {
  const sx = Math.floor(Math.round(bx) / 2) * 2;
  const sz = Math.floor(Math.round(bz) / 2) * 2;
  const frameFn = opts.frameFn ?? P.brassDark;
  const frameMat = opts.frameMat ?? 'brass';
  const useGlass = opts.useGlass === true;
  // Base saucer & stepped brass collar
  boxSafe(g, sx - 2, yBase, sz - 2, sx + 3, yBase + 1, sz + 3, frameFn, frameMat);
  boxSafe(g, sx - 1, yBase + 2, sz - 1, sx + 2, yBase + 2, sz + 2, P.brass, 'brass');
  // Four corner posts framing the glowing tallow core cleanly
  for (const [ox, oz] of [[-2, -2], [3, -2], [-2, 3], [3, 3]]) {
    boxSafe(g, sx + ox, yBase + 2, sz + oz, sx + ox, yBase + 8, sz + oz, frameFn, frameMat);
  }
  if (useGlass) {
    boxSafe(g, sx - 1, yBase + 3, sz - 2, sx + 2, yBase + 7, sz - 2, P.glassClear, 'glass');
    boxSafe(g, sx - 1, yBase + 3, sz + 3, sx + 2, yBase + 7, sz + 3, P.glassClear, 'glass');
    boxSafe(g, sx - 2, yBase + 3, sz - 1, sx - 2, yBase + 7, sz + 2, P.glassClear, 'glass');
    boxSafe(g, sx + 3, yBase + 3, sz - 1, sx + 3, yBase + 7, sz + 2, P.glassClear, 'glass');
  }
  // Solid even-aligned 2x2 glowing flame core seated solidly on base
  const fy0 = Math.ceil((yBase + 2) / 2) * 2;
  boxSafe(g, sx, yBase + 2, sz, sx + 1, fy0 - 1, sz + 1, P.waxCream, 'plaster');
  boxSafe(g, sx, fy0, sz, sx + 1, fy0 + 1, sz + 1, P.flameBase, 'emissive_rune');
  boxSafe(g, sx, fy0 + 2, sz, sx + 1, fy0 + 3, sz + 1, P.flameTip, 'emissive_rune');
  // Cap hood & ring finial
  boxSafe(g, sx - 2, yBase + 8, sz - 2, sx + 3, yBase + 9, sz + 3, frameFn, frameMat);
  boxSafe(g, sx - 1, yBase + 10, sz - 1, sx + 2, yBase + 10, sz + 2, P.brass, 'brass');
  boxSafe(g, sx, yBase + 11, sz, sx + 1, yBase + 12, sz + 1, P.brassBright, 'brass');
}

/**
 * Even-aligned beeswax chamberstick candle on a brass saucer.
 */
export function drawChamberstick(g, bx, yBase, bz, waxH, P) {
  const sx = Math.floor(Math.round(bx) / 2) * 2;
  const sz = Math.floor(Math.round(bz) / 2) * 2;
  boxSafe(g, sx - 2, yBase, sz - 2, sx + 3, yBase + 1, sz + 3, P.brass, 'brass');
  boxSafe(g, sx - 1, yBase + 1, sz - 1, sx + 2, yBase + 1, sz + 2, P.brassBright, 'brass');
  // Side finger ring
  boxSafe(g, sx + 4, yBase, sz, sx + 5, yBase + 2, sz + 1, P.brassDark, 'brass');
  const yWaxTop = yBase + waxH + 1;
  boxSafe(g, sx, yBase + 2, sz, sx + 1, yWaxTop, sz + 1, P.waxCream, 'plaster');
  setSafe(g, sx + 1, yWaxTop - 1, sz + 1, P.waxShade, 'plaster');
  const fy0 = Math.ceil((yWaxTop + 1) / 2) * 2;
  boxSafe(g, sx, yWaxTop + 1, sz, sx + 1, fy0 - 1, sz + 1, P.waxCream, 'plaster');
  boxSafe(g, sx, fy0, sz, sx + 1, fy0 + 1, sz + 1, P.flameBase, 'emissive_rune');
  boxSafe(g, sx, fy0 + 2, sz, sx + 1, fy0 + 3, sz + 1, P.flameTip, 'emissive_rune');
}

/**
 * Hammered copper or burnished brass tea kettle resting squarely on yBase,
 * with curved gooseneck spout, arched carrying handle, and domed lid knob.
 */
export function drawCopperKettle(g, cx, yBase, cz, bodyR, bodyFn, brightFn, P) {
  const icx = Math.floor(Math.round(cx) / 2) * 2;
  const icz = Math.floor(Math.round(cz) / 2) * 2;
  // Flat circular base seated firmly on shelf/tray
  drawDisc(g, icx + 0.5, yBase, icz + 0.5, Math.max(2, bodyR * 0.78), P.copperDark, 'brass');
  const midY = yBase + Math.max(2, Math.round(bodyR * 0.72));
  drawEllipsoid(g, icx + 0.5, midY, icz + 0.5, bodyR, bodyR * 0.78, bodyR, bodyFn, 'brass');
  // Highlight shoulder ring
  drawDisc(g, icx + 0.5, midY + Math.round(bodyR * 0.35), icz + 0.5, Math.max(2, bodyR * 0.72), brightFn, 'brass');
  // Stepped lid & finial knob
  const lidY = midY + Math.round(bodyR * 0.78);
  drawDisc(g, icx + 0.5, lidY, icz + 0.5, Math.max(1.5, bodyR * 0.52), P.brassDark, 'brass');
  boxSafe(g, icx, lidY + 1, icz, icx + 1, lidY + 2, icz + 1, P.brassBright, 'brass');
  // Curved gooseneck spout facing +X
  drawEvenTube(g, [
    [icx + Math.round(bodyR * 0.8), midY - 1, icz],
    [icx + Math.round(bodyR) + 2, midY + 1, icz],
    [icx + Math.round(bodyR) + 3, lidY + 1, icz],
  ], brightFn, 'brass');
  // Curved strap handle across top from -X to +X? Use rear arch (-X) so silhouette reads clean
  drawEvenTube(g, [
    [icx - Math.round(bodyR) + 1, midY + 1, icz],
    [icx - Math.round(bodyR) - 1, midY + 4, icz],
    [icx - 1, lidY + 4, icz],
    [icx + 2, lidY + 4, icz],
    [icx + 3, lidY + 2, icz],
  ], P.iron, 'iron');
}

/**
 * Dry sealed horizontal cellar glass wine bottle laying along Z with cork & wax cap.
 */
export function drawHorizontalWineBottle(g, cx, yBase, zBack, zFront, r, glassFn, waxFn, P) {
  const icx = Math.round(cx);
  const cy = Math.round(yBase + r);
  const neckStart = Math.max(zBack + 3, zFront - 3);
  // Cylindrical glass bottle body seated on shelf yBase
  drawCylinderZ(g, icx, cy, zBack, neckStart, r, glassFn, 'glass');
  // Paper vineyard label band across mid-body
  boxSafe(g, icx - Math.floor(r), cy, neckStart - 2, icx + Math.floor(r), cy + 1, neckStart - 1, P.parchmentLabel, 'plaster');
  // Tapered bottle neck protruding forward
  drawCylinderZ(g, icx, cy, neckStart + 1, zFront - 1, Math.max(0.6, r * 0.45), glassFn, 'glass');
  // Cork stopper + colored wax dip seal on front lip
  setSafe(g, icx, cy, zFront, P.corkStopper, 'endgrain');
  boxSafe(g, icx - 1, cy - 1, zFront - 1, icx + 1, cy + 1, zFront - 1, waxFn, 'glaze');
}

/**
 * Glazed upright spice jar with rounded shoulder, parchment label & cork lid.
 */
export function drawSpiceJar(g, bx, yBase, bz, h, r, glazeFn, P, useGlass = false) {
  const sx = Math.floor(Math.round(bx) / 2) * 2;
  const sz = Math.floor(Math.round(bz) / 2) * 2;
  const jarMat = useGlass ? 'glass' : 'glaze';
  drawCylinder(g, sx + 0.5, yBase, yBase + h - 2, sz + 0.5, r, r, glazeFn, jarMat);
  // Cream parchment spice label facing +Z
  if (h >= 5) {
    boxSafe(g, sx, yBase + 2, sz + Math.round(r), sx + 1, yBase + Math.min(h - 3, 4), sz + Math.round(r), P.parchmentLabel, 'plaster');
  }
  // Tapered neck & cork stopper
  drawDisc(g, sx + 0.5, yBase + h - 1, sz + 0.5, Math.max(0.8, r * 0.65), glazeFn, jarMat);
  boxSafe(g, sx, yBase + h, sz, sx + 1, yBase + h + 1, sz + 1, P.corkStopper, 'endgrain');
}

function countGridOccupied(g) {
  let count = 0;
  const cells = g.cells;
  if (cells && typeof cells.length === 'number') {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
  }
  return count;
}

/**
 * Shared finalizer: enforces policy:'ground' floating-voxel pruning at active LOD
 * and verifies downsampled LOD1 continuity so rawPruned === 0 across both tiers.
 */
export function finishKitchenProp(id, g, ctx = {}, extra = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const beforeCount = countGridOccupied(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countGridOccupied(g);
  let rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (beforeCount - afterCount))
  );

  if (lodLevel >= 1) {
    const lodGrid = g.downsample(lodLevel === 1 ? 2 : 4);
    const lodPrune = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    const lodDropped = typeof lodPrune === 'number' ? lodPrune : (lodPrune?.pruned ?? lodPrune?.removed ?? 0);
    if (lodDropped > 0) rawPruned += lodDropped;
  }

  const handle = finish(id, g, ctx, {
    ...extra,
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: afterCount,
    forbidStaticWater: true,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
    handle.object3D.userData.forbidStaticWater = true;
  }
  return handle;
}
