/**
 * @file src/content/packs/relics_artifacts/dungeon_mechanisms_and_seal_gates/shared.js
 * Shared pure-JS micro-voxel sculpting primitives, canonical semantic palettes,
 * even-aligned 2x2 emissive rune helpers, and LOD-safe connectivity finalizer
 * for `pack_dungeon_mechanisms_and_seal_gates` (vs = 0.03m).
 *
 * Pure JS, zero external engine imports, zero untagged matte fallback, zero
 * static fluids, strictly 6-connected and grounded minY === 0 at LOD0 & LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.03;

export const CANONICAL_DM_MATERIALS = Object.freeze(new Set([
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
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 61) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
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

export function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

export function shadeHex(hex, factor) {
  const r = clamp(Math.round(((hex >> 16) & 255) * factor), 0, 0xf0);
  const g = clamp(Math.round(((hex >> 8) & 255) * factor), 0, 0xf0);
  const b = clamp(Math.round((hex & 255) * factor), 0, 0xf0);
  return (r << 16) | (g << 8) | b;
}

export function dampBase(baseFn, dampTopY = 12, factor = 0.74) {
  return (x, y, z) => {
    const col = baseFn(x, y, z);
    if (y >= dampTopY) return col;
    return shadeHex(col, lerp(factor, 1.0, clamp(y / Math.max(1, dampTopY), 0, 1)));
  };
}

export function makeDmGrid(dimX, dimY, dimZ, materialKeys, voxelSizeMeters = VOXEL_SIZE) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_dungeon_mechanisms_and_seal_gates`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_DM_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_dungeon_mechanisms_and_seal_gates`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

/**
 * Shared dungeon mechanism & seal gate palette library.
 * Every RGB channel is strictly capped <= 0xf0 (240) to avoid vertex color
 * overflow during AO/directional shading. Only valid VoxelV3SurfaceCraft.paint
 * presets ('ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch',
 * 'metal', 'silk', 'fur', 'glaze') are used.
 */
export function makeDmPalettes() {
  return {
    // Basalt & ironclad corridor masonry (Commonwealth Copperanvil / Deepwell)
    basaltXY: dampBase(paint('ashlar', 0x3b3f49, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.08 }), 12, 0.74),
    basaltZY: dampBase(paint('ashlar', 0x323640, { plane: 'zy', courseH: 5, blockD: 8, variance: 0.08 }), 12, 0.74),
    basaltXZ: paint('ashlar', 0x454a56, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    basaltDarkXY: dampBase(paint('ashlar', 0x282b33, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.07 }), 10, 0.78),
    basaltDarkXZ: paint('ashlar', 0x2e323c, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.07 }),
    basaltTrimXY: paint('ashlar', 0x5c6372, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    basaltTrimXZ: paint('ashlar', 0x646b7c, { plane: 'xz', blockW: 6, blockD: 6, mortar: false, variance: 0.06 }),

    // Amber-sandstone tomb relief & lapis frieze (Sunspire Sultanate / Amber Canyon)
    amberStoneXY: dampBase(paint('ashlar', 0xc99658, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.08 }), 10, 0.78),
    amberStoneZY: dampBase(paint('ashlar', 0xb68449, { plane: 'zy', courseH: 5, blockD: 8, variance: 0.08 }), 10, 0.78),
    amberStoneXZ: paint('ashlar', 0xd1a064, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    amberCarved: paint('ashlar', 0xdcb072, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    amberDeep: paint('ashlar', 0x8f6232, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.07 }),
    amberPlateXZ: paint('ashlar', 0xb8864c, { plane: 'xz', blockW: 5, blockD: 5, mortar: false, variance: 0.06 }),
    amberPlateEdge: paint('ashlar', 0x7c5328, { plane: 'xz', blockW: 4, blockD: 4, mortar: false, variance: 0.06 }),
    canyonSand: (x, y, z) => {
      const ripple = Math.sin(z * 0.4 + Math.sin(x * 0.16) * 1.2) * 0.5 + 0.5;
      if (ripple > 0.65) return 0xe0c488;
      if (ripple > 0.3) return 0xceb074;
      return 0xb8965c;
    },
    lapisTile: (x, y, z) => {
      const band = Math.floor(x / 4) & 1;
      return band === 0 ? 0x26528f : 0x1e4075;
    },
    lapisBright: paint('tile', 0x3066ad, { plane: 'xy', courseH: 3, blockW: 4, mortar: false, variance: 0.06 }),

    // Pale granite & silver-spire masonry (Silver Spire Academy / Ancient Pinewood)
    graniteXY: dampBase(paint('ashlar', 0xbec5d0, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.07 }), 12, 0.78),
    graniteZY: dampBase(paint('ashlar', 0xacb3be, { plane: 'zy', courseH: 5, blockD: 8, variance: 0.07 }), 12, 0.78),
    graniteXZ: paint('ashlar', 0xc8cfda, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    graniteDoor: paint('ashlar', 0x9aa4b4, { plane: 'xy', courseH: 6, blockW: 6, mortar: false, variance: 0.07 }),
    graniteLight: paint('ashlar', 0xd6dce4, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.05 }),
    graniteDeep: paint('ashlar', 0x6f7989, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.07 }),

    // Moss-stained Gothic limestone (Sunken Bell Order / Mistfen Willow Mire)
    limeXY: dampBase(paint('ashlar', 0xa2a090, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.08 }), 16, 0.68),
    limeZY: dampBase(paint('ashlar', 0x929080, { plane: 'zy', courseH: 5, blockD: 8, variance: 0.08 }), 16, 0.68),
    limeXZ: paint('ashlar', 0xaeac9a, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    limeCarved: paint('ashlar', 0xc0bdb0, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 }),
    limeMossy: (x, y, z) => {
      const n = hash3(x >> 1, y >> 1, z >> 1, 73);
      if (n > 0.68) return 0x6e7b64;
      if (n > 0.35) return 0x7d8472;
      return 0x8f8e7d;
    },
    limeRecess: paint('ashlar', 0x5c5e54, { plane: 'xy', courseH: 4, blockW: 5, variance: 0.08 }),
    mireMoss: (x, y, z) => {
      const n = hash3(x >> 1, y >> 1, z >> 1, 41);
      if (n > 0.72) return 0x54854a;
      if (n > 0.38) return 0x3b6637;
      return 0x2b4b29;
    },
    pineMoss: (x, y, z) => {
      const n = hash3(x >> 1, y >> 1, z >> 1, 59);
      if (n > 0.65) return 0x4f7f48;
      return 0x365c34;
    },
    mireSoil: paint('plaster', 0x3e352b, { plane: 'xz', variance: 0.09 }),
    cinderAsh: paint('plaster', 0x353133, { plane: 'xz', variance: 0.09 }),

    // Cracked volcanic obsidian (Cinder Abyss Cult / Cinder Charred Thicket)
    obsXY: dampBase(paint('ashlar', 0x222638, { plane: 'xy', courseH: 6, blockW: 7, mortar: false, variance: 0.08 }), 12, 0.8),
    obsFacet: (x, y, z) => {
      const band = (Math.floor((x * 2 + y) / 5) + Math.floor(z / 4)) % 3;
      if (band === 0) return 0x2e3550;
      if (band === 1) return 0x20253a;
      return 0x3f486c;
    },
    obsGlaze: (x, y, z) => {
      const wave = Math.sin(y * 0.22 + (x + z) * 0.16);
      if (wave > 0.52) return 0x52608c;
      if (wave < -0.35) return 0x262d48;
      return 0x384266;
    },
    obsRim: paint('ashlar', 0x4c5472, { plane: 'xz', blockW: 5, blockD: 5, mortar: false, variance: 0.06 }),

    // Forged iron, steel scythe, brass gears, bronze jackals, silver-bronze & tarnished bell
    iron: paint('metal', 0x343944, { variance: 0.08 }),
    ironDark: paint('metal', 0x232730, { variance: 0.06 }),
    ironRust: (x, y, z) => {
      const n = hash3(x >> 1, y >> 1, z >> 1, 19);
      if (n > 0.78) return 0x5c3c2b;
      if (n < 0.26) return 0x282c36;
      return 0x3a404c;
    },
    forgedCharcoal: paint('metal', 0x272529, { variance: 0.07 }),
    steelBody: paint('metal', 0x7a8494, { variance: 0.07 }),
    steelBright: paint('metal', 0xcad4e0, { variance: 0.04 }),
    steelEdge: (x, y, z) => (hash2(x >> 1, y >> 1, 83) > 0.5 ? 0xe0e6ec : 0xc4ceda),
    silverBronze: paint('metal', 0xb6bcc4, { variance: 0.06 }),
    silverBright: paint('metal', 0xd6dce4, { variance: 0.04 }),
    brass: paint('metal', 0xcfa03e, { variance: 0.06 }),
    brassDark: paint('metal', 0x906924, { variance: 0.07 }),
    brassBright: paint('metal', 0xe8c462, { variance: 0.05 }),
    bronze: paint('metal', 0xa67438, { variance: 0.07 }),
    bronzeDark: paint('metal', 0x6c4820, { variance: 0.07 }),
    bronzeBright: paint('metal', 0xcfa054, { variance: 0.06 }),
    bronzeFang: paint('metal', 0xe2c47e, { variance: 0.04 }),
    bellBronze: (x, y, z) => {
      const patina = hash3(x >> 1, y >> 1, z >> 1, 97);
      const band = Math.sin(y * 0.48);
      if (patina > 0.62 && y > 84) return 0x528070;
      if (patina > 0.48 && band > 0.2) return 0x6b8c74;
      if (band > 0.55) return 0x9c783c;
      return 0x7c5e2c;
    },
    bellRim: (x, y, z) => (hash2(x >> 1, z >> 1, 37) > 0.55 ? 0x639482 : 0xb08a42),

    // Aged oak timbers & endgrain
    oakDarkXY: dampBase(paint('timber', 0x452f21, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.08 }), 10, 0.78),
    oakDarkZY: dampBase(paint('timber', 0x3b281c, { plane: 'zy', plankW: 3, plankLen: 12, variance: 0.08 }), 10, 0.78),
    oakMidXY: paint('timber', 0x66442c, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.08 }),
    oakMidXZ: paint('timber', 0x724c32, { plane: 'xz', plankW: 3, plankLen: 12, variance: 0.08 }),
    endgrain: paint('endgrain', 0x7c5838, { variance: 0.08 }),

    // Faceted glaze jewels & smooth glass cabochons
    rubyGlaze: (x, y, z) => (((x >> 1) + (y >> 1)) % 2 === 0 ? 0xcc2b3c : 0x961c2b),
    sapphireGlaze: (x, y, z) => (((x >> 1) + (y >> 1)) % 2 === 0 ? 0x2f70e0 : 0x1e4ea8),
    jadeGlaze: (x, y, z) => (((x >> 1) + (y >> 1)) % 2 === 0 ? 0x36c072 : 0x20884e),
    amberGlaze: (x, y, z) => (((x >> 1) + (y >> 1)) % 2 === 0 ? 0xe49830 : 0xb86a1c),
    cyanGlass: (x, y, z) => ((y & 2) === 0 ? 0xaadcf0 : 0x86c4e4),

    // Glowing emissive runes & dry ember coals (2x2 quantized smooth gradients, RGB <= 0xf0)
    amberRune: (x, y, z) => {
      const wave = Math.sin((x >> 1) * 0.7 + (y >> 1) * 0.5 + (z >> 1) * 0.7);
      if (wave > 0.35) return 0xf0c654;
      if (wave < -0.35) return 0xd87620;
      return 0xeca034;
    },
    amberRuneHot: (x, y, z) => {
      const wave = Math.sin((x >> 1) * 0.6 + (z >> 1) * 0.6);
      return wave > 0 ? 0xf0dc7a : 0xf0b238;
    },
    emberCoal: (x, y, z) => {
      const n = hash3(x >> 1, y >> 1, z >> 1, 131);
      if (n > 0.7) return 0xf0c248;
      if (n > 0.35) return 0xe46e1c;
      return 0xb83614;
    },
    emberCrest: (x, y, z) => {
      const n = hash3(x >> 1, y >> 1, z >> 1, 149);
      if (y % 4 === 0 || n > 0.6) return 0xf0d86c;
      return 0xf08c24;
    },
    ceruleanRune: (x, y, z) => {
      const wave = Math.sin((x >> 1) * 0.55 + (y >> 1) * 0.55);
      if (wave > 0.4) return 0x8ce0f0;
      if (wave < -0.35) return 0x2e8ee0;
      return 0x4cbcf0;
    },
    ceruleanHot: (x, y, z) => (Math.sin((x >> 1) * 0.7 + (y >> 1) * 0.7) > 0 ? 0xb4ecf0 : 0x6cd0f0),
    jadeRune: (x, y, z) => {
      const wave = Math.sin((x >> 1) * 0.6 + (y >> 1) * 0.5);
      if (wave > 0.35) return 0x9ef0d2;
      if (wave < -0.35) return 0x3ec092;
      return 0x68e4b6;
    },
  };
}

export function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalCol(colorOrFn, ix, iy, iz), matKey);
  }
}

export function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.clear(ix, iy, iz);
  }
}

export function boxSafe(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalCol(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function clearBoxSafe(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  g.clearBox(ax, ay, az, bx, by, bz);
}

/**
 * Stamps an exact even-aligned 2x2x2 voxel block so LOD1 downsample(2)
 * guarantees the cell survives and preserves its materialKey (`emissive_rune`).
 */
export function stampEvenRuneBox(g, x, y, z, colorFn, matKey = 'emissive_rune') {
  const bx = Math.floor(Math.round(x) / 2) * 2;
  const by = Math.floor(Math.round(y) / 2) * 2;
  const bz = Math.floor(Math.round(z) / 2) * 2;
  boxSafe(g, bx, by, bz, bx + 1, by + 1, bz + 1, colorFn, matKey);
}

/**
 * Stamps a 2x2 even-aligned rune on the horizontal XZ face (top surface yEven+1
 * down to yEven, keeping dy=0 populated for downsample(2) bestVal selection).
 */
export function stampEvenRuneY(g, x, yBase, z, colorFn, matKey = 'emissive_rune') {
  const bx = Math.floor(Math.round(x) / 2) * 2;
  const by = Math.floor(Math.round(yBase) / 2) * 2;
  const bz = Math.floor(Math.round(z) / 2) * 2;
  boxSafe(g, bx, by, bz, bx + 1, by + 1, bz + 1, colorFn, matKey);
}

/**
 * Stamps a 2x2 even-aligned rune on a vertical XY wall face across Z span [z0..z1].
 */
export function stampEvenRuneZ(g, x, y, z0, z1, colorFn, matKey = 'emissive_rune') {
  const bx = Math.floor(Math.round(x) / 2) * 2;
  const by = Math.floor(Math.round(y) / 2) * 2;
  const bz0 = Math.floor(Math.round(Math.min(z0, z1)) / 2) * 2;
  const bz1 = Math.floor(Math.round(Math.max(z0, z1)) / 2) * 2 + 1;
  boxSafe(g, bx, by, bz0, bx + 1, by + 1, bz1, colorFn, matKey);
}

export function drawDiscY(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.16) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawRingY(g, cx, y, cz, rIn, rOut, colorOrFn, matKey) {
  const ir = Math.ceil(rOut + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist >= rIn && dist <= rOut + 0.15) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawCylinderY(g, cx, y0, y1, cz, r0, r1, colorOrFn, matKey) {
  const iy0 = Math.round(y0);
  const iy1 = Math.round(y1);
  const span = Math.max(1, iy1 - iy0);
  for (let y = iy0; y <= iy1; y += 1) {
    const t = (y - iy0) / span;
    drawDiscY(g, cx, y, cz, lerp(r0, r1, t), colorOrFn, matKey);
  }
}

export function drawDiscZ(g, cx, cy, z, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dy) <= r + 0.16) {
        setSafe(g, cx + dx, cy + dy, z, colorOrFn, matKey);
      }
    }
  }
}

export function drawRingZ(g, cx, cy, z0, z1, rIn, rOut, colorOrFn, matKey) {
  const az = Math.round(Math.min(z0, z1));
  const bz = Math.round(Math.max(z0, z1));
  const ir = Math.ceil(rOut + 0.5);
  for (let z = az; z <= bz; z += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dy);
        if (dist >= rIn && dist <= rOut + 0.16) {
          setSafe(g, cx + dx, cy + dy, z, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawCylinderZ(g, cx, cy, z0, z1, r0, r1, colorOrFn, matKey) {
  const az = Math.round(Math.min(z0, z1));
  const bz = Math.round(Math.max(z0, z1));
  const span = Math.max(1, bz - az);
  for (let z = az; z <= bz; z += 1) {
    const t = (z - az) / span;
    drawDiscZ(g, cx, cy, z, lerp(r0, r1, t), colorOrFn, matKey);
  }
}

export function drawHexSlabY(g, cx, cz, y0, y1, r, colorOrFn, matKey, flatTop = true) {
  const ir = Math.ceil(r + 1);
  const ay = Math.round(Math.min(y0, y1));
  const by = Math.round(Math.max(y0, y1));
  const s3 = Math.sqrt(3) * 0.5;
  for (let y = ay; y <= by; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        const d = flatTop
          ? Math.max(adz, adx * s3 + adz * 0.5)
          : Math.max(adx, adz * s3 + adx * 0.5);
        if (d <= r + 0.15) {
          setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawHexRingY(g, cx, cz, y0, y1, rIn, rOut, colorOrFn, matKey, flatTop = true) {
  const ir = Math.ceil(rOut + 1);
  const ay = Math.round(Math.min(y0, y1));
  const by = Math.round(Math.max(y0, y1));
  const s3 = Math.sqrt(3) * 0.5;
  for (let y = ay; y <= by; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        const d = flatTop
          ? Math.max(adz, adx * s3 + adz * 0.5)
          : Math.max(adx, adz * s3 + adx * 0.5);
        if (d >= rIn && d <= rOut + 0.15) {
          setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawRoundedSlabY(g, x0, z0, x1, z1, y0, y1, chamfer, colorOrFn, matKey) {
  const ay = Math.round(Math.min(y0, y1));
  const by = Math.round(Math.max(y0, y1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = Math.round(z0); z <= Math.round(z1); z += 1) {
      for (let x = Math.round(x0); x <= Math.round(x1); x += 1) {
        const dx = Math.min(x - x0, x1 - x);
        const dz = Math.min(z - z0, z1 - z);
        if (dx + dz < chamfer) continue;
        setSafe(g, x, y, z, colorOrFn, matKey);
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
        const d = (dx * dx) / Math.max(0.25, rx * rx)
          + (dy * dy) / Math.max(0.25, ry * ry)
          + (dz * dz) / Math.max(0.25, rz * rz);
        if (d <= 1.04) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

/**
 * Strictly 6-connected tapered beam using box-2x2 cross sections when r <= 1.15
 * so thin structural bars, pendulum arms, and diagonal struts survive LOD1 cleanly.
 */
export function drawBeam6(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.5));
  let prev = null;

  const stamp = (bx, by, bz, rad, t) => {
    if (rad <= 0.65) {
      setSafe(g, bx, by, bz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
      return;
    }
    if (rad <= 1.05) {
      boxSafe(g, bx, by, bz, bx + 1, by + 1, bz + 1, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
      return;
    }
    const ir = Math.ceil(rad + 0.35);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= rad + 0.16) {
            setSafe(g, bx + ox, by + oy, bz + oz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
          }
        }
      }
    }
  };

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cur = [
      Math.round(p0[0] + dx * t + bendX * bow),
      Math.round(p0[1] + dy * t + bendY * bow),
      Math.round(p0[2] + dz * t + bendZ * bow),
    ];
    const r = lerp(r0, r1, t);

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        stamp(px, py, pz, r, t);
      }
    }
    stamp(cur[0], cur[1], cur[2], r, t);
    prev = cur;
  }
}

/**
 * Heavy 6-connected forged-iron chain with alternating wider link collars so
 * vertical and diagonal hoist chains read boldly and survive LOD1 downsample(2).
 */
export function drawChain6(g, p0, p1, colorFn, collarFn, matKey = 'forged_metal', opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const dist = Math.hypot(dx, dy, dz);
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const linkStep = opts.linkStep ?? 5;
  const steps = Math.max(1, Math.ceil(dist * 2.5));
  let prev = null;

  const stampLink = (bx, by, bz, isCollar) => {
    const fn = isCollar ? collarFn : colorFn;
    boxSafe(g, bx, by, bz, bx + 1, by + 1, bz + 1, fn, matKey);
    if (isCollar) {
      boxSafe(g, bx - 1, by, bz, bx + 2, by + 1, bz + 1, fn, matKey);
    }
  };

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cur = [
      Math.round(p0[0] + dx * t),
      Math.round(p0[1] + dy * t + bendY * bow),
      Math.round(p0[2] + dz * t + bendZ * bow),
    ];
    const phase = Math.floor((t * dist) / linkStep) % 2 === 0;
    const isBump = ((t * dist) % linkStep) < 1.9 && phase;

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        stampLink(px, py, pz, false);
      }
    }
    stampLink(cur[0], cur[1], cur[2], isBump);
    prev = cur;
  }
}

/**
 * Heavy spoked gear wheel oriented in the XY plane spanning Z in [z0..z1].
 * Guaranteed >= 2 voxels thick on teeth, rim, and spokes for crisp LOD1 retention.
 */
export function drawGearZ(g, cx, cy, z0, z1, rOut, teethCount, spokeCount, bodyFn, hubFn, matKey = 'brass', hubMat = 'forged_metal') {
  const az = Math.round(Math.min(z0, z1));
  const bz = Math.round(Math.max(z0, z1));
  const rRimOut = rOut - 2.3;
  const rRimIn = rRimOut - 2.6;
  const rHub = Math.max(2.6, rRimIn * 0.36);

  // Outer rim ring
  drawRingZ(g, cx, cy, az, bz, rRimIn, rRimOut, bodyFn, matKey);

  // Radial teeth (broad angular span so teeth remain crisp at LOD1)
  const toothSpan = (Math.PI * 2) / teethCount;
  for (let z = az; z <= bz; z += 1) {
    for (let dy = -Math.ceil(rOut + 1); dy <= Math.ceil(rOut + 1); dy += 1) {
      for (let dx = -Math.ceil(rOut + 1); dx <= Math.ceil(rOut + 1); dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d < rRimOut - 0.5 || d > rOut + 0.15) continue;
        const ang = Math.atan2(dy, dx) + Math.PI;
        const phase = (ang % toothSpan) / toothSpan;
        if (phase < 0.48) {
          setSafe(g, cx + dx, cy + dy, z, bodyFn, matKey);
        }
      }
    }
  }

  // Thick radial spokes connecting hub to outer rim
  for (let s = 0; s < spokeCount; s += 1) {
    const a = (s * Math.PI * 2) / spokeCount + 0.2;
    const xEnd = cx + Math.cos(a) * (rRimIn + 1.2);
    const yEnd = cy + Math.sin(a) * (rRimIn + 1.2);
    for (let z = az; z <= bz; z += 1) {
      drawBeam6(g, [cx, cy, z], [xEnd, yEnd, z], 0.95, 0.95, bodyFn, matKey);
    }
  }

  // Heavy central hub drum
  drawCylinderZ(g, cx, cy, az - 1, bz + 1, rHub, rHub, hubFn, hubMat);
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

export function finishDmProp(id, g, ctx = {}, extra = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const beforeCount = countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countOccupiedCells(g);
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

  const pruneStats = {
    before: beforeCount,
    after: afterCount,
    pruned: rawPruned,
  };
  const handle = finish(id, g, ctx, {
    ...extra,
    forbidStaticWater: true,
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: afterCount,
    pruneStats,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.forbidStaticWater = true;
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
    handle.object3D.userData.pruneStats = pruneStats;
  }
  return handle;
}
