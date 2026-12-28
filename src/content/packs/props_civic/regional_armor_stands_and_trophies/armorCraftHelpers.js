/**
 * @file src/content/packs/props_civic/regional_armor_stands_and_trophies/armorCraftHelpers.js
 * Shared pure-JS 0.02m micro-voxel craft helpers and canonical palettes for
 * `pack_regional_armor_stands_and_trophies`.
 *
 * Enforces:
 *   - Zero Three.js imports
 *   - Strictly canonical semantic materials from semantic_material_table.json
 *   - drawCalls <= 12 per asset
 *   - RGB channels capped <= 0xf0 (240) to avoid vertex shade overflow
 *   - Orthogonal face-tangent paint() presets only (no invalid preset names)
 *   - 6-connected even-aligned primitives surviving step=2 LOD1 downsampling
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.02;

export const CANONICAL_ARMOR_MATERIALS = Object.freeze(new Set([
  'ashlar',
  'brass',
  'emissive_rune',
  'endgrain',
  'fabric',
  'feather',
  'foliage',
  'forged_metal',
  'fur',
  'glass',
  'glaze',
  'iron',
  'metal',
  'plaster',
  'scale',
  'silk',
  'stone',
  'thatch',
  'tile',
  'timber',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function shadeHex(hex, mul) {
  const r = clamp(Math.round(((hex >> 16) & 255) * mul), 6, 240);
  const g = clamp(Math.round(((hex >> 8) & 255) * mul), 6, 240);
  const b = clamp(Math.round((hex & 255) * mul), 6, 240);
  return (r << 16) | (g << 8) | b;
}

export function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = clamp(Math.round(ar + (br - ar) * k), 0, 240);
  const g = clamp(Math.round(ag + (bg - ag) * k), 0, 240);
  const bl = clamp(Math.round(ab + (bb - ab) * k), 0, 240);
  return (r << 16) | (g << 8) | bl;
}

export function hash2(x, z, seed = 53) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 79) {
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

export function makeArmorGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_ARMOR_MATERIALS.has(key)) {
      throw new Error(`Non-canonical material key "${key}" rejected`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: cleanKeys,
  });
}

/**
 * Shared curated armory palettes using strictly valid VoxelV3SurfaceCraft.paint() presets
 * ('ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch', 'metal', 'silk', 'fur', 'feather', 'scale', 'glaze').
 * Every RGB channel is clamped <= 0xf0 (240).
 */
export function makeArmorPalettes() {
  return {
    // Dressed stones & plinths
    limeXY: paint('ashlar', 0xd2c6ae, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.05 }),
    limeZY: paint('ashlar', 0xc6baa2, { plane: 'zy', courseH: 4, blockD: 10, variance: 0.05 }),
    limeXZ: paint('ashlar', 0xd8ccb4, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.05 }),
    limeDark: paint('ashlar', 0x9c9280, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),
    slateXZ: paint('ashlar', 0x52565e, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 }),
    slateXY: paint('ashlar', 0x464a52, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    slateDark: paint('ashlar', 0x31343a, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.07 }),
    basaltXY: paint('ashlar', 0x30343c, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.08 }),
    basaltZY: paint('ashlar', 0x2a2e36, { plane: 'zy', courseH: 5, blockD: 8, variance: 0.08 }),
    basaltXZ: paint('ashlar', 0x3c414b, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.08 }),
    basaltTrim: paint('ashlar', 0x4d5360, { plane: 'xy', courseH: 3, blockW: 6, mortar: false, variance: 0.06 }),
    sandstoneXY: paint('ashlar', 0xd4b888, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.06 }),
    sandstoneZY: paint('ashlar', 0xc8ac7c, { plane: 'zy', courseH: 4, blockD: 9, variance: 0.06 }),
    sandstoneXZ: paint('ashlar', 0xdec496, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.06 }),
    sandstoneDark: paint('ashlar', 0xa68a5c, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.07 }),
    mossStoneXZ: (x, y, z) => {
      const h = hash2(x, z, 113);
      return h > 0.72 ? 0x6f7c66 : (h > 0.4 ? 0x929688 : 0x7d8074);
    },
    hornBone: (x, y, z) => {
      const band = Math.sin(y * 0.8 + x * 0.25) * 0.05;
      return shadeHex(0xd0c2a8, 0.94 + band);
    },
    hornTip: paint('plaster', 0x4c443c, { plane: 'xy', variance: 0.05 }),
    ivoryScroll: paint('plaster', 0xe2d8be, { plane: 'xy', variance: 0.04 }),

    // Timbers & polished hardwoods
    oakXY: paint('timber', 0x7d5230, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    oakZY: paint('timber', 0x72492a, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    oakXZ: paint('timber', 0x8c5e38, { plane: 'xz', plankW: 4, plankLen: 18, grainAxis: 'x', variance: 0.07 }),
    oakDarkXY: paint('timber', 0x4c301c, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.07 }),
    oakDarkZY: paint('timber', 0x442b18, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.07 }),
    oakDarkXZ: paint('timber', 0x583820, { plane: 'xz', plankW: 4, plankLen: 16, variance: 0.07 }),
    charredOakXY: paint('timber', 0x38281c, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 }),
    charredOakZY: paint('timber', 0x302218, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.08 }),
    elmBark: paint('timber', 0x624f3c, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    elmHeart: paint('timber', 0x8c6e4c, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    cedarXY: paint('timber', 0x7e3f28, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.07 }),
    cedarZY: paint('timber', 0x6e3621, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.07 }),
    cedarDark: paint('timber', 0x4e2516, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
    mahoganyXY: paint('timber', 0x60261e, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.06 }),
    mahoganyZY: paint('timber', 0x522019, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.06 }),
    mahoganyXZ: paint('timber', 0x6e2d24, { plane: 'xz', plankW: 4, plankLen: 18, grainAxis: 'x', variance: 0.06 }),
    mahoganyDark: paint('timber', 0x3b1612, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
    ashShaft: paint('timber', 0x9c7246, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
    endgrain: paint('endgrain', 0xb68854, { variance: 0.07 }),
    endgrainDark: paint('endgrain', 0x744d2d, { variance: 0.07 }),

    // Metals (silver-steel, fluted plate, damascene, dark iron, antique bronze, bright brass/gold)
    silverSteel: paint('metal', 0xcad4de, { variance: 0.06 }),
    silverBright: paint('metal', 0xe2e8ee, { variance: 0.04 }),
    silverShade: paint('metal', 0x8692a0, { variance: 0.06 }),
    mithrilSilver: paint('metal', 0xd0dce0, { variance: 0.05 }),
    damasceneSteel: (x, y, z) => {
      const swirl = Math.sin(x * 0.55 + Math.sin(y * 0.45) * 1.8 + z * 0.4);
      return swirl > 0.35 ? 0x7c8e9c : (swirl < -0.35 ? 0x3a444f : 0x586673);
    },
    darkIron: paint('metal', 0x343942, { variance: 0.07 }),
    darkIronHighlight: paint('metal', 0x626b78, { variance: 0.06 }),
    ironVoid: paint('metal', 0x1d2026, { variance: 0.05 }),
    bronze: paint('metal', 0xa87034, { variance: 0.07 }),
    bronzeBright: paint('metal', 0xcc904a, { variance: 0.06 }),
    bronzeDark: paint('metal', 0x6f471e, { variance: 0.07 }),
    brass: paint('metal', 0xd0a038, { variance: 0.06 }),
    brassBright: paint('metal', 0xe8c454, { variance: 0.05 }),
    brassDark: paint('metal', 0x8c641e, { variance: 0.06 }),
    goldSun: paint('metal', 0xe4b842, { variance: 0.05 }),

    // Scales (lamellar, emerald leafscale, gilded cataphract)
    scaleDwarfIron: paint('scale', 0x4a505a, { variance: 0.08 }),
    scaleDwarfBronze: paint('scale', 0xb67c3c, { variance: 0.08 }),
    scaleEmerald: paint('scale', 0x267444, { variance: 0.08 }),
    scaleEmeraldBright: paint('scale', 0x3b9658, { variance: 0.07 }),
    scaleEmeraldDeep: paint('scale', 0x1a4f32, { variance: 0.07 }),
    scaleLeafSilver: paint('scale', 0xbed0d4, { variance: 0.06 }),
    scaleGold: paint('scale', 0xd2a034, { variance: 0.08 }),
    scaleGoldBright: paint('scale', 0xe6be4e, { variance: 0.06 }),
    scaleGoldShade: paint('scale', 0x946822, { variance: 0.07 }),

    // Textiles & fabrics (always paint('silk', ...), never invalid preset names)
    crimsonWool: paint('silk', 0x921e26, { variance: 0.07 }),
    crimsonDeep: paint('silk', 0x661218, { variance: 0.06 }),
    crimsonBright: paint('silk', 0xbe3038, { variance: 0.06 }),
    royalBlue: paint('silk', 0x1e407a, { variance: 0.07 }),
    royalBlueDeep: paint('silk', 0x13284d, { variance: 0.06 }),
    lapisSilk: paint('silk', 0x1e4a8c, { variance: 0.07 }),
    lapisBright: paint('silk', 0x2f64ad, { variance: 0.06 }),
    turquoiseSilk: paint('silk', 0x22848e, { variance: 0.06 }),
    navyCoat: paint('silk', 0x1b3054, { variance: 0.07 }),
    navyCoatShade: paint('silk', 0x11203a, { variance: 0.06 }),
    navyCoatLight: paint('silk', 0x294674, { variance: 0.06 }),
    ivorySilk: paint('silk', 0xe0d8c2, { variance: 0.05 }),
    ivoryCream: paint('silk', 0xd4cab0, { variance: 0.05 }),
    goldTrimCloth: paint('silk', 0xdca836, { variance: 0.06 }),
    gambesonCharcoal: paint('silk', 0x3b4046, { variance: 0.08 }),
    gambesonOlive: paint('silk', 0x3c463a, { variance: 0.08 }),
    emeraldCloth: paint('silk', 0x1e4e32, { variance: 0.08 }),
    emeraldClothDark: paint('silk', 0x133521, { variance: 0.07 }),
    sageSilk: paint('silk', 0x769a74, { variance: 0.06 }),
    ochreCloth: paint('silk', 0x9c5a24, { variance: 0.07 }),
    burgundySilk: paint('silk', 0x6c1a2e, { variance: 0.07 }),
    hempCord: paint('thatch', 0xb6945a, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.08 }),

    // Furs & oiled leathers
    wolfFurLight: paint('fur', 0xa2a5aa, { variance: 0.09 }),
    wolfFurMid: paint('fur', 0x6d7076, { variance: 0.09 }),
    wolfFurDark: paint('fur', 0x3d4046, { variance: 0.09 }),
    leatherDark: paint('fur', 0x3e2a1d, { variance: 0.08 }),
    leatherMid: paint('fur', 0x5d3c24, { variance: 0.08 }),
    leatherRusset: paint('fur', 0x724224, { variance: 0.08 }),
    leatherTan: paint('fur', 0x8e5c34, { variance: 0.07 }),
    leatherBlack: paint('fur', 0x26201c, { variance: 0.06 }),

    // Feathers
    plumeCrimson: paint('feather', 0xae242e, { variance: 0.08 }),
    plumeCrimsonTip: paint('feather', 0xd04048, { variance: 0.07 }),
    plumeIvory: paint('feather', 0xe2dac4, { variance: 0.06 }),

    // Foliage & moss
    mossDark: (x, y, z) => (hash3(x, y, z, 29) > 0.5 ? 0x264c24 : 0x1d3b1b),
    mossMid: (x, y, z) => (hash3(x, y, z, 37) > 0.5 ? 0x3c6e30 : 0x315c26),
    leafBright: (x, y, z) => (hash3(x, y, z, 43) > 0.5 ? 0x529240 : 0x427c34),
    leafBud: (x, y, z) => (hash3(x, y, z, 59) > 0.5 ? 0x84b668 : 0x689e50),

    // Glaze (jade, turquoise mosaic, lapis tile, sea porcelain) & glass
    jadeBright: paint('glaze', 0x32b676, { variance: 0.06 }),
    jadeDeep: paint('glaze', 0x1d7c52, { variance: 0.06 }),
    turquoiseTile: paint('glaze', 0x22929c, { variance: 0.06 }),
    turquoiseBright: paint('glaze', 0x34b8ba, { variance: 0.05 }),
    lapisTile: paint('glaze', 0x1e4a8c, { variance: 0.06 }),
    cobaltPorcelain: paint('glaze', 0x24569e, { variance: 0.06 }),
    pearlPorcelain: paint('glaze', 0xdcd6c6, { variance: 0.04 }),
    tealChart: paint('glaze', 0x286e78, { variance: 0.06 }),
    lensGlass: (x, y, z) => ((x + y) & 1) === 0 ? 0x7cb8d0 : 0x4e8ca8,
    domeGlass: (x, y, z) => ((x + z) & 1) === 0 ? 0x9ccce0 : 0x6ea6be,

    // Emissive runes (warm amber forge glow, channels <= 0xf0)
    amberRuneCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0dc86 : 0xf0c250,
    amberRuneEdge: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf09e30 : 0xdc7a1e,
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

export function drawOctagon(g, cx, y, cz, rx, rz, colorOrFn, matKey) {
  const irx = Math.ceil(rx + 0.5);
  const irz = Math.ceil(rz + 0.5);
  for (let dz = -irz; dz <= irz; dz += 1) {
    for (let dx = -irx; dx <= irx; dx += 1) {
      const nx = Math.abs(dx) / Math.max(0.5, rx);
      const nz = Math.abs(dz) / Math.max(0.5, rz);
      if (nx <= 1.0 && nz <= 1.0 && nx + nz <= 1.44) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawSuperellipseLayer(g, cx, y, cz, rx, rz, power, colorOrFn, matKey) {
  const irx = Math.ceil(rx + 0.5);
  const irz = Math.ceil(rz + 0.5);
  const p = Math.max(1.2, power);
  for (let dz = -irz; dz <= irz; dz += 1) {
    for (let dx = -irx; dx <= irx; dx += 1) {
      const nx = Math.abs(dx) / Math.max(0.5, rx);
      const nz = Math.abs(dz) / Math.max(0.5, rz);
      if (Math.pow(nx, p) + Math.pow(nz, p) <= 1.03) {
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
 * 6-connected tapered beam with optional bow offset.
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
    const ir = Math.max(1, Math.ceil(r + 0.15));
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
        stamp(px, py, pz, Math.max(0.65, r), t);
      }
    }
    stamp(cur[0], cur[1], cur[2], r, t);
    prev = cur;
  }
}

/**
 * Even-aligned 2x2x2 voxel block stamper so slender plumes, antlers, blades,
 * spokes, and weapon shafts survive step=2 LOD1 downsampling with zero pruning.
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

export function drawEvenColumn(g, cx, y0, y1, cz, colorOrFn, matKey) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const lo = Math.min(Math.round(y0), Math.round(y1));
  const hi = Math.max(Math.round(y0), Math.round(y1));
  boxSafe(g, bx, lo, bz, bx + 1, hi, bz + 1, colorOrFn, matKey);
}

/**
 * Draw a sculpted XY-plane ring (such as a brass ship wheel rim or laurel crest)
 * with even-aligned 2-vox cross-section for bulletproof LOD1 survival.
 */
export function drawEvenRingXY(g, cx, cy, z0, z1, radius, colorOrFn, matKey, steps = 48) {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const px = cx + Math.cos(a) * radius;
    const py = cy + Math.sin(a) * radius;
    pts.push([px, py, z0]);
  }
  drawEvenTube(g, pts, colorOrFn, matKey);
  if (Math.abs(z1 - z0) > 1) {
    const pts2 = pts.map(([px, py]) => [px, py, z1]);
    drawEvenTube(g, pts2, colorOrFn, matKey);
  }
}

/**
 * Shared finalizer: enforces policy:'ground' floating-voxel pruning at active LOD
 * and records exact metrics so tests verify rawPruned === 0 at LOD0 and LOD1.
 */
export function finishArmorStandProp(id, g, ctx = {}, extra = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  let beforeCount = 0;
  const cells = g.cells;
  if (cells) {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) beforeCount += 1;
    }
  }
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  let afterCount = 0;
  if (cells) {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) afterCount += 1;
    }
  }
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
