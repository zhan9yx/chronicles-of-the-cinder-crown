/**
 * @file src/content/packs/furnishings/cultural_market_wagons_and_stalls/stallsA.js
 * Shared pure-JS micro-voxel sculpting helpers, palettes, and first 3 cultural
 * market stalls & merchant booths (`vs = 0.03m`):
 *   1. mkt_emerald_herbalist_flower_cart         (84 x 76 x 56 -> 2.52 x 2.28 x 1.68m)
 *   2. mkt_copperanvil_gemcutter_and_locksmith_booth (88 x 80 x 52 -> 2.64 x 2.40 x 1.56m)
 *   3. mkt_greyharbor_fishmonger_ice_counter     (92 x 76 x 56 -> 2.76 x 2.28 x 1.68m)
 *
 * Pure JS, zero three imports, zero matte fallback, zero static baked fluids,
 * grounded y === 0 at LOD0 & LOD1, strictly 6-connected hanging details & spoked wheels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const MKT_VS = 0.03;

export const CANONICAL_MKT_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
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
  'endgrain',
]));

export const FISHMONGER_FLUID_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'fishmonger_chipped_ice_basin_shell',
    kind: 'fish_ice_display_bed',
    closedShell: true,
    dry: true,
    dryShell: true,
    forbidStaticWater: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityLiters: 110.0,
    rimY: +(33 * MKT_VS).toFixed(4),
    material: 'glaze',
  }),
]);

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 67) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

export function makeMktGrid(dimX, dimY, dimZ, materialKeys, voxelSizeMeters = MKT_VS) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_MKT_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}"`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

function makeWeave(baseHex, accentHex, stepX = 5, stepY = 4) {
  const pBase = paint('silk', baseHex, { variance: 0.06 });
  const pAcc = paint('silk', accentHex, { variance: 0.06 });
  return (x, y, z) => {
    const warp = Math.abs(Math.sin(x * 0.65)) > 0.72;
    const weft = (y % stepY) === 0;
    const rib = ((x + y) % stepX) === 0;
    return (warp && weft) || rib ? pAcc(x, y, z) : pBase(x, y, z);
  };
}

/**
 * Shared palette library across all 5 cultural market stalls.
 * Every RGB channel stays <= 0xf0 (240) to prevent vertex shading byte overflow.
 */
export function makeMktPalettes() {
  const birchGrain = paint('timber', 0xd6cdb8, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 });
  const birchBarkMark = paint('timber', 0x625a50, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.07 });

  return {
    // Pale birch & Concord woodland woods
    birchXY: (x, y, z) => ((hash2(Math.floor(x / 5), Math.floor(y / 2), 19) > 0.88 && (y % 4 === 0)) ? birchBarkMark(x, y, z) : birchGrain(x, y, z)),
    birchZY: paint('timber', 0xc9bfaa, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.06 }),
    birchXZ: paint('timber', 0xd9d0bc, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.06 }),
    birchTrim: paint('timber', 0xb6a482, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.07 }),
    walnutXY: paint('timber', 0x4b3120, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    walnutZY: paint('timber', 0x40291a, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.08 }),
    walnutXZ: paint('timber', 0x523624, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.08 }),
    walnutDark: paint('timber', 0x2e1d12, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.07 }),
    cedarXY: paint('timber', 0x854b2c, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    cedarZY: paint('timber', 0x764125, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.08 }),
    cedarXZ: paint('timber', 0x915433, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.08 }),
    oakXY: paint('timber', 0x7e5430, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    oakZY: paint('timber', 0x6e4828, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.08 }),
    oakXZ: paint('timber', 0x885c36, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.08 }),
    oakDark: paint('timber', 0x4a311c, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.08 }),
    oakLight: paint('timber', 0xa87c4b, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.07 }),
    oakCoastalXY: paint('timber', 0x6d675c, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakCoastalZY: paint('timber', 0x605a50, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakCoastalXZ: paint('timber', 0x797265, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakTarred: paint('timber', 0x3b352e, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.09 }),
    cratePine: paint('timber', 0xa07f53, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.08 }),

    // Endgrain, breads, chopping boards & corks
    endgrainLight: paint('endgrain', 0xc29963, { variance: 0.07 }),
    endgrainDark: paint('endgrain', 0x835d38, { variance: 0.08 }),
    cork: paint('endgrain', 0xb28757, { variance: 0.09 }),
    breadCrust: paint('endgrain', 0xc88435, { variance: 0.08 }),
    breadGolden: paint('endgrain', 0xdda24d, { variance: 0.07 }),
    breadDark: paint('endgrain', 0x995d22, { variance: 0.09 }),
    breadScore: paint('endgrain', 0xe6c888, { variance: 0.06 }),
    pretzelCrust: paint('endgrain', 0x9d521e, { variance: 0.08 }),

    // Stone, ashlar & plaster
    graniteAshlarXY: paint('ashlar', 0x61656c, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.09 }),
    graniteAshlarZY: paint('ashlar', 0x565a61, { plane: 'zy', courseH: 3, blockW: 6, variance: 0.09 }),
    graniteAshlarXZ: paint('ashlar', 0x6c7078, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.09 }),
    graniteDark: paint('ashlar', 0x3d4149, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.1 }),
    limestoneXY: paint('ashlar', 0xb5aa95, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.08 }),
    limestoneXZ: paint('ashlar', 0xc1b6a1, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    geodeMatrix: paint('ashlar', 0x4c4a52, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.11 }),
    plasterCreamXY: paint('plaster', 0xdfd4bd, { plane: 'xy', variance: 0.06 }),
    plasterCreamZY: paint('plaster', 0xd5c9b1, { plane: 'zy', variance: 0.06 }),

    // Metals
    iron: paint('metal', 0x3a4048, { variance: 0.07 }),
    ironDark: paint('metal', 0x252a32, { variance: 0.07 }),
    steel: paint('metal', 0x99a6b6, { variance: 0.06 }),
    steelBright: paint('metal', 0xc8d2de, { variance: 0.05 }),
    brass: paint('metal', 0xd0a03a, { variance: 0.06 }),
    brassBright: paint('metal', 0xe8c460, { variance: 0.05 }),
    brassDark: paint('metal', 0x8f6620, { variance: 0.07 }),
    bronze: paint('metal', 0xb57a3c, { variance: 0.07 }),
    bronzeDark: paint('metal', 0x7d4f24, { variance: 0.08 }),
    copperVerdigris: paint('metal', 0x4d8a7b, { variance: 0.09 }),

    // Fabrics & silks
    mossAwning: makeWeave(0x4a7340, 0x395c31, 5, 4),
    sageAwning: makeWeave(0x6d915c, 0x577848, 5, 4),
    creamLinen: makeWeave(0xe1d8c0, 0xcbc1a6, 5, 4),
    navySail: makeWeave(0x1f3d6e, 0x172e54, 5, 4),
    creamSail: makeWeave(0xe3d8c1, 0xcdc0a6, 5, 4),
    crimsonCloth: makeWeave(0x9e2528, 0x7c1c1e, 5, 4),
    crimsonBright: makeWeave(0xb83132, 0x982426, 4, 3),
    ivoryCloth: makeWeave(0xe4dcc6, 0xcdc3ab, 5, 4),
    saffronCloth: makeWeave(0xda9824, 0xb87c18, 5, 4),
    saffronBright: paint('silk', 0xe8b540, { variance: 0.05 }),
    charcoalCanvas: makeWeave(0x3a4046, 0x2c3136, 4, 4),
    copperCanvas: makeWeave(0x7c4f31, 0x623d24, 4, 4),
    velvetCrimson: paint('silk', 0x7c1824, { variance: 0.06 }),
    velvetPlum: paint('silk', 0x4a2158, { variance: 0.06 }),
    velvetNavy: paint('silk', 0x1a2c54, { variance: 0.06 }),
    goldSilk: paint('silk', 0xdba83a, { variance: 0.05 }),
    tealSilk: makeWeave(0x236f74, 0x195357, 4, 3),
    indigoSilk: makeWeave(0x27407a, 0x1b2e5a, 4, 3),
    ochreSilk: makeWeave(0xc87a2a, 0xa8631f, 4, 3),
    roseSilk: paint('silk', 0xc95272, { variance: 0.06 }),
    lilacSilk: paint('silk', 0x9470b8, { variance: 0.06 }),
    furCream: paint('fur', 0xd8cdb8, { variance: 0.07 }),
    furTan: paint('fur', 0x9e7d58, { variance: 0.08 }),

    // Foliage, blossoms, soil & dried herbs
    mossLush: paint('fur', 0x4a8230, { variance: 0.09 }),
    mossBright: paint('fur', 0x6aa340, { variance: 0.08 }),
    leafDeep: paint('fur', 0x2e5e26, { variance: 0.08 }),
    leafFresh: paint('fur', 0x4e9438, { variance: 0.09 }),
    lavender: paint('fur', 0x7d5ea8, { variance: 0.08 }),
    lavenderLight: paint('fur', 0xa283cc, { variance: 0.07 }),
    blossomRose: paint('fur', 0xd44f6e, { variance: 0.07 }),
    blossomGold: paint('fur', 0xe6b835, { variance: 0.06 }),
    blossomAzure: paint('fur', 0x4c88d4, { variance: 0.07 }),
    blossomIvory: paint('fur', 0xe6e0d0, { variance: 0.05 }),
    blossomCoral: paint('fur', 0xe0704c, { variance: 0.07 }),
    soilRich: paint('plaster', 0x442f20, { plane: 'xz', variance: 0.1 }),
    soilDark: paint('plaster', 0x332216, { plane: 'xz', variance: 0.09 }),

    // Wicker, rope & twine
    wicker: paint('thatch', 0xc29248, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.09 }),
    wickerZY: paint('thatch', 0xaf813c, { plane: 'zy', courseH: 2, blockW: 3, variance: 0.09 }),
    wickerDark: paint('thatch', 0x8f672e, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.09 }),
    rope: paint('thatch', 0xb3945d, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.08 }),
    ropeDark: paint('thatch', 0x846b40, { plane: 'zy', courseH: 2, blockW: 3, variance: 0.08 }),
    strawGold: paint('thatch', 0xd4af5a, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.08 }),
    tasselCream: paint('thatch', 0xdfd3b4, { plane: 'xy', courseH: 2, blockW: 2, variance: 0.06 }),

    // Spices (semantic 'sand')
    spiceTurmeric: paint('plaster', 0xe2b226, { plane: 'xz', variance: 0.06 }),
    spicePaprika: paint('plaster', 0xc23420, { plane: 'xz', variance: 0.07 }),
    spiceSaffron: paint('plaster', 0xdc681c, { plane: 'xz', variance: 0.07 }),
    spiceIndigo: paint('plaster', 0x2c4696, { plane: 'xz', variance: 0.07 }),
    spiceSumac: paint('plaster', 0x4c8a3e, { plane: 'xz', variance: 0.07 }),
    spiceCinnamon: paint('plaster', 0x8c4c28, { plane: 'xz', variance: 0.08 }),
    spiceSalt: paint('plaster', 0xdcd5c2, { plane: 'xz', variance: 0.05 }),
    spiceAmaranth: paint('plaster', 0xa62f68, { plane: 'xz', variance: 0.07 }),

    // Ceramic glazes, tile liners, cheese wax, pastries
    glazeTileLight: (x, y, z) => (((Math.floor(x / 3) + Math.floor(z / 3)) & 1) === 0 ? 0xd9e1e6 : 0xb8cdd9),
    glazeCeladon: (x, y, z) => ((x + y + z) % 3 === 0 ? 0x6ea89c : 0x568d82),
    glazeCobalt: (x, y, z) => ((x + y * 2 + z) % 3 === 0 ? 0x3b67b0 : 0x294b86),
    glazeTerracotta: (x, y, z) => ((x + y + z) % 3 === 0 ? 0xc26c48 : 0xa55636),
    glazeTeal: (x, y, z) => ((x + y * 2 + z) % 3 === 0 ? 0x3b9fa8 : 0x297c85),
    glazeIvory: (x, y, z) => ((x + y + z) % 4 === 0 ? 0xdfd8c6 : 0xeee8d8),
    glazeCream: paint('glaze', 0xe2d8c0, { variance: 0.04 }),
    cheddarWax: paint('glaze', 0xd99b2a, { variance: 0.05 }),
    cheddarCut: paint('glaze', 0xe8cd7a, { variance: 0.04 }),
    edamWax: paint('glaze', 0xb6282a, { variance: 0.06 }),
    tartBerry: paint('glaze', 0x991e3a, { variance: 0.06 }),
    tartCustard: paint('glaze', 0xe4c668, { variance: 0.05 }),

    // Dry chipped ice (fishmonger basin)
    iceChip: (x, y, z) => {
      const h = (x * 7 + y * 13 + z * 11) % 5;
      if (h === 0) return 0xdcecf0;
      if (h === 1 || h === 2) return 0xaed4e6;
      return 0x86bad4;
    },
    iceBright: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe0eff2 : 0xbce0ee,

    // Marine scales (fish & crimson lobsters)
    fishSilver: (x, y, z) => ((x + z) % 2 === 0 ? 0xb4c4d0 : 0x8ea2b4),
    fishBlueBack: (x, y, z) => ((x + y) % 2 === 0 ? 0x3f6e96 : 0x2e5478),
    salmonPink: (x, y, z) => ((x + z) % 2 === 0 ? 0xd9785e : 0xc2634b),
    lobsterRed: (x, y, z) => ((x + y + z) % 3 === 0 ? 0xc83226 : 0x9e211b),
    lobsterDark: (x, y, z) => ((x + z) % 2 === 0 ? 0x7e1b16 : 0x5c1310),
    oysterShell: (x, y, z) => ((x + z) % 2 === 0 ? 0x6c6e72 : 0x91959b),

    // Gems & glass panes (RGB <= 0xf0)
    clearGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xd0e2e8 : 0xb2cbd6,
    amberGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe8cc84 : 0xd6b05c,
    emeraldGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x72d9a8 : 0x46b882,
    gemRuby: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xd92e42 : 0xa61c2c,
    gemEmerald: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x2eb86e : 0x1e8a52,
    gemSapphire: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x326cd9 : 0x1f4ca6,
    gemAmethyst: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9948d4 : 0x6f2ea6,
    gemCitrine: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe8b434 : 0xc88a1e,

    // Emissive lantern cores (RGB <= 0xf0)
    emeraldGlow: (x, y, z) => {
      const h = (x * 5 + y * 9 + z * 7) % 4;
      if (h === 0) return 0xb8f0d8;
      if (h === 1) return 0x4be69c;
      return 0x24bc78;
    },
    amberGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0ae38 : 0xf0d86e,
    warmGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0ba4e : 0xf0e08a,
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
 * Strictly 6-connected tapered beam with optional mid-span bow.
 * Bridges every axis step so spokes, chains, hanging herbs & arches stay connected.
 */
export function drawBeam6(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.4));
  let prev = null;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev && r < 1.35) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        setSafe(g, px, py, pz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.16) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

export function drawCylinderY(g, cx, y0, y1, cz, r, colFn, matKey) {
  const ir = Math.ceil(r + 0.4);
  for (let y = Math.round(Math.min(y0, y1)); y <= Math.round(Math.max(y0, y1)); y += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dx, dz) <= r + 0.15) {
          setSafe(g, cx + dx, y, cz + dz, colFn, matKey);
        }
      }
    }
  }
}

export function drawCylinderZ(g, cx, cy, z0, z1, r, colFn, matKey) {
  const ir = Math.ceil(r + 0.4);
  for (let z = Math.round(Math.min(z0, z1)); z <= Math.round(Math.max(z0, z1)); z += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        if (Math.hypot(dx, dy) <= r + 0.15) {
          setSafe(g, cx + dx, cy + dy, z, colFn, matKey);
        }
      }
    }
  }
}

export function drawCylinderX(g, x0, x1, cy, cz, r, colFn, matKey) {
  const ir = Math.ceil(r + 0.4);
  for (let x = Math.round(Math.min(x0, x1)); x <= Math.round(Math.max(x0, x1)); x += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dy, dz) <= r + 0.15) {
          setSafe(g, x, cy + dy, cz + dz, colFn, matKey);
        }
      }
    }
  }
}

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, colFn, matKey) {
  const irx = Math.ceil(rx + 0.4);
  const iry = Math.ceil(ry + 0.4);
  const irz = Math.ceil(rz + 0.4);
  for (let dy = -iry; dy <= iry; dy += 1) {
    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (d <= 1.05) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colFn, matKey);
        }
      }
    }
  }
}

/**
 * Draw a sturdy LOD1-safe 2-vox spoked iron-rimmed wheel parallel to the XY plane.
 * Flat tread at y = 0..1 when cy === outerR so minY === 0 at LOD0 & LOD1.
 */
export function drawSpokedWheelZ(g, cx, cy, z0, z1, outerR, capDir, P, woodFn = P.birchXY, spokeFn = P.birchTrim) {
  const ironInner = outerR - 1.2;
  const felloeInner = outerR - 2.9;
  const zMid = (z0 + z1) * 0.5;
  for (let z = z0; z <= z1; z += 1) {
    for (let dy = -outerR; dy <= outerR; dy += 1) {
      for (let dx = -outerR; dx <= outerR; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > outerR + 0.18 || d < felloeInner) continue;
        if (cy + dy < 0) continue;
        const isTire = d >= ironInner;
        const isRivet = isTire && (z === z0 || z === z1) && (Math.round((Math.atan2(dy, dx) + Math.PI) * 3) % 2 === 0);
        setSafe(
          g,
          cx + dx,
          cy + dy,
          z,
          isRivet ? P.ironDark : (isTire ? P.iron : woodFn),
          isTire ? 'iron' : 'timber'
        );
      }
    }
  }
  // Solid ground-contact tread footprint (y = 0..1) so LOD1 stays grounded at minY === 0
  boxSafe(g, cx - 3, 0, z0, cx + 3, 1, z1, P.iron, 'iron');

  // 8 thick 2-vox radial spokes keeping crisp daylight gaps
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    const isDiag = (i % 2) === 1;
    drawBeam6(
      g,
      [cx + Math.cos(ang) * 2.0, cy + Math.sin(ang) * 2.0, zMid],
      [cx + Math.cos(ang) * (felloeInner + 1.3), cy + Math.sin(ang) * (felloeInner + 1.3), zMid],
      isDiag ? 1.4 : 1.15,
      isDiag ? 1.35 : 1.1,
      spokeFn,
      'timber'
    );
  }

  // Turned nave hub + forged iron band + outer brass axle cap
  const hubZ0 = capDir < 0 ? z0 - 2 : z0 - 1;
  const hubZ1 = capDir > 0 ? z1 + 2 : z1 + 1;
  for (let z = hubZ0; z <= hubZ1; z += 1) {
    const outerSide = (capDir < 0 && z <= z0 - 1) || (capDir > 0 && z >= z1 + 1);
    const hr = outerSide ? 2.4 : 3.3;
    const isBand = z === z0 || z === z1;
    const ir = Math.ceil(hr + 0.4);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dy) <= hr + 0.12) {
          setSafe(
            g,
            cx + dx,
            cy + dy,
            z,
            isBand ? P.iron : P.walnutDark,
            isBand ? 'iron' : 'timber'
          );
        }
      }
    }
  }
  const capZ = capDir > 0 ? z1 + 2 : z0 - 2;
  boxSafe(g, cx - 1, cy - 1, capZ, cx + 1, cy + 1, capZ + capDir, P.brassBright, 'brass');
}

/**
 * Draw a sturdy hanging lantern cage with 2x2 chain, clear glass panes & glowing emissive_rune core.
 */
export function drawLanternCage(g, cx, yTop, cz, opts = {}) {
  const half = opts.half ?? 3;
  const bodyH = opts.bodyH ?? 6;
  const chainLen = opts.chainLen ?? 4;
  const frameFn = opts.frameFn;
  const frameMat = opts.frameMat ?? 'brass';
  const trimFn = opts.trimFn ?? frameFn;
  const trimMat = opts.trimMat ?? frameMat;
  const glassFn = opts.glassFn;
  const glowFn = opts.glowFn;
  const capH = opts.capH ?? 2;

  for (let dy = 0; dy <= chainLen; dy += 1) {
    boxSafe(g, cx, yTop - dy, cz, cx + 1, yTop - dy, cz + 1, frameFn, frameMat);
  }
  const roofTop = yTop - chainLen;
  boxSafe(g, cx - 1, roofTop, cz - 1, cx + 1, roofTop, cz + 1, trimFn, trimMat);
  for (let i = 1; i <= capH; i += 1) {
    const r = Math.min(half + 1, 1 + Math.round((i / Math.max(1, capH)) * half));
    boxSafe(g, cx - r, roofTop - i, cz - r, cx + r, roofTop - i, cz + r, i === capH ? frameFn : trimFn, i === capH ? frameMat : trimMat);
  }
  const yRoof = roofTop - capH;
  const yFloor = yRoof - bodyH;

  for (const sx of [-half, half]) {
    for (const sz of [-half, half]) {
      boxSafe(g, cx + sx, yFloor, cz + sz, cx + sx, yRoof, cz + sz, frameFn, frameMat);
    }
  }
  boxSafe(g, cx - half - 1, yFloor, cz - half - 1, cx + half + 1, yFloor + 1, cz + half + 1, frameFn, frameMat);
  boxSafe(g, cx - half + 1, yFloor - 1, cz - half + 1, cx + half - 1, yFloor - 1, cz + half - 1, trimFn, trimMat);

  for (let y = yFloor + 2; y < yRoof; y += 1) {
    for (let d = -half + 1; d <= half - 1; d += 1) {
      setSafe(g, cx + d, y, cz - half, glassFn, 'glass');
      setSafe(g, cx + d, y, cz + half, glassFn, 'glass');
      setSafe(g, cx - half, y, cz + d, glassFn, 'glass');
      setSafe(g, cx + half, y, cz + d, glassFn, 'glass');
    }
  }
  const coreR = Math.max(1, half - 1);
  for (let y = yFloor + 2; y <= yRoof - 1; y += 1) {
    for (let dz = -coreR; dz <= coreR; dz += 1) {
      for (let dx = -coreR; dx <= coreR; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= coreR + 1) {
          setSafe(g, cx + dx, y, cz + dz, glowFn, 'emissive_rune');
        }
      }
    }
  }
}

/**
 * Draw a solid flower cluster tuft grounded into potting soil or cart frame.
 */
function drawFlowerCluster(g, cx, yBase, cz, r, petalFn, leafFn) {
  drawEllipsoid(g, cx, yBase + 1, cz, r + 0.6, 1.3, r + 0.6, leafFn, 'foliage');
  for (let dz = -r; dz <= r; dz += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= r + 0.1) {
        setSafe(g, cx + dx, yBase + 2, cz + dz, leafFn, 'foliage');
      }
      if (d <= r - 0.15 && ((dx + dz) & 1) === 0 || (Math.abs(dx) <= 1 && Math.abs(dz) <= 1)) {
        setSafe(g, cx + dx, yBase + 3, cz + dz, petalFn, 'foliage');
      }
      if (Math.abs(dx) + Math.abs(dz) <= 1) {
        setSafe(g, cx + dx, yBase + 4, cz + dz, petalFn, 'foliage');
      }
    }
  }
}

/**
 * Draw a hanging dried lavender bundle (2-vox thick stems, strictly 6-connected upward).
 */
function drawHangingLavender(g, cx, yBeam, cz, len, P) {
  // Tie collar on beam
  boxSafe(g, cx, yBeam - 1, cz, cx + 1, yBeam, cz + 1, P.strawGold, 'thatch');
  for (let i = 1; i <= len; i += 1) {
    const y = yBeam - i;
    if (i <= Math.floor(len * 0.45)) {
      boxSafe(g, cx, y, cz, cx + 1, y, cz + 1, P.leafDeep, 'foliage');
    } else {
      const spread = i === len - 1 || i === len - 2 ? 1 : 0;
      for (let dz = -spread; dz <= spread + 1; dz += 1) {
        for (let dx = -spread; dx <= spread + 1; dx += 1) {
          if (spread === 0 || Math.abs(dx - 0.5) + Math.abs(dz - 0.5) <= 1.6) {
            setSafe(g, cx + dx, y, cz + dz, ((dx + i + dz) & 1) === 0 ? P.lavenderLight : P.lavender, 'foliage');
          }
        }
      }
    }
  }
}

/**
 * Draw a stepped scalloped striped awning spanning X [x0..x1], Z [z0..z1], peaking at ridgeZ.
 */
export function drawPitchedAwning(g, x0, x1, z0, z1, yEave, yRidge, opts = {}) {
  const zMid = opts.zMid ?? Math.round((z0 + z1) * 0.5);
  const stripeW = opts.stripeW ?? 5;
  const colA = opts.colA;
  const colB = opts.colB;
  const matRoof = opts.matRoof ?? 'fabric';
  const trimCol = opts.trimCol ?? colA;
  const trimMat = opts.trimMat ?? 'silk';
  const valanceDrop = opts.valanceDrop ?? 5;
  const scallopPeriod = opts.scallopPeriod ?? 6;
  const sag = opts.sag ?? 1.2;

  for (let x = x0; x <= x1; x += 1) {
    const stripeIdx = Math.floor((x - x0) / stripeW);
    const roofCol = (stripeIdx & 1) === 0 ? colA : colB;
    for (let z = z0; z <= z1; z += 1) {
      const halfSpan = z <= zMid ? Math.max(1, zMid - z0) : Math.max(1, z1 - zMid);
      const t = Math.abs(z - zMid) / halfSpan;
      const dip = Math.sin(t * Math.PI) * sag;
      const ySurf = Math.round(lerp(yRidge, yEave, t) - dip);
      boxSafe(g, x, ySurf - 1, z, x, ySurf, z, roofCol, matRoof);
      if (opts.mossFn) {
        const edgeBias = t > 0.72 || t < 0.14;
        const cornerPatch = (x < x0 + 12 || x > x1 - 12) && t > 0.48;
        const cluster = Math.sin(x * 0.28 + z * 0.19) * Math.cos(x * 0.13 - z * 0.24);
        if ((edgeBias && cluster > 0.12) || (cornerPatch && cluster > 0.05) || (t > 0.35 && cluster > 0.68)) {
          setSafe(g, x, ySurf + 1, z, hash2(x, z, 37) > 0.42 ? opts.mossFn : (opts.mossBrightFn ?? opts.mossFn), 'foliage');
        }
      }
    }
    // Scalloped front & rear valances
    const wave = Math.sin(((x - x0) / scallopPeriod) * Math.PI);
    const drop = Math.max(2, Math.round(valanceDrop - 1.5 + Math.abs(wave) * 2.2));
    for (let dy = 0; dy <= drop; dy += 1) {
      const isTrim = dy === drop;
      boxSafe(g, x, yEave - dy, z0, x, yEave - dy, z0, isTrim ? trimCol : roofCol, isTrim ? trimMat : matRoof);
      boxSafe(g, x, yEave - dy, z1, x, yEave - dy, z1, isTrim ? trimCol : roofCol, isTrim ? trimMat : matRoof);
    }
  }
}

/**
 * Draw a coopered wooden side tub/barrel oriented vertically along Y.
 */
export function drawBarrelY(g, cx, y0, y1, cz, baseR, bulge, hoopRows, P, woodFn = P.oakCoastalXY) {
  const h = Math.max(1, y1 - y0);
  const hoopSet = new Set(hoopRows);
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / h;
    const r = baseR + Math.sin(t * Math.PI) * bulge;
    const ir = Math.ceil(r + 0.5);
    const isHoop = hoopSet.has(y - y0);
    const isRim = y === y0 || y === y1;
    const isHead = y === y0 + 1;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + (isHoop ? 0.35 : 0.1)) continue;
        if (isRim && d < r - 1.4) continue;
        if (isHead || d >= r - 1.5) {
          if (isHoop && d >= r - 0.85) {
            setSafe(g, cx + dx, y, cz + dz, P.iron, 'iron');
          } else if (isHead && d < r - 1.4) {
            setSafe(g, cx + dx, y, cz + dz, P.endgrainDark, 'endgrain');
          } else {
            const ang = Math.atan2(dz, dx);
            setSafe(g, cx + dx, y, cz + dz, Math.abs(Math.sin(ang * 6)) > 0.93 ? P.oakTarred : woodFn, 'timber');
          }
        }
      }
    }
  }
}

/**
 * Draw a thick solid brass clockwork toothed gear centered at (cx, cy) along Z [z0..z1].
 */
function drawClockworkGear(g, cx, cy, z0, z1, outerR, teethCount, P) {
  const innerRim = outerR - 3.0;
  const toothBase = outerR - 1.6;
  for (let z = z0; z <= z1; z += 1) {
    for (let dy = -outerR; dy <= outerR; dy += 1) {
      for (let dx = -outerR; dx <= outerR; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > outerR + 0.2) continue;
        const ang = Math.atan2(dy, dx);
        const tooth = Math.cos(ang * teethCount) > 0.28;
        if (d > toothBase && !tooth) continue;
        if (d >= innerRim && d <= outerR + 0.2) {
          setSafe(g, cx + dx, cy + dy, z, d > toothBase ? P.brassBright : P.brass, 'brass');
        }
      }
    }
  }
  // 4 chunky spokes
  for (let i = 0; i < 4; i += 1) {
    const ang = (i * Math.PI) / 2;
    drawBeam6(
      g,
      [cx, cy, (z0 + z1) * 0.5],
      [cx + Math.cos(ang) * (innerRim + 0.8), cy + Math.sin(ang) * (innerRim + 0.8), (z0 + z1) * 0.5],
      1.1,
      1.0,
      P.brassDark,
      'brass'
    );
  }
  drawCylinderZ(g, cx, cy, z0 - 1, z1 + 1, 2.0, P.ironDark, 'iron');
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

export function finishMkt(id, g, ctx = {}, extra = {}) {
  const beforeCount = countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countOccupiedCells(g);
  const rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (beforeCount - afterCount))
  );
  const pruneStats = {
    before: beforeCount,
    after: afterCount,
    pruned: rawPruned,
  };
  const handle = finish(id, g, ctx, {
    ...extra,
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: afterCount,
    pruneStats,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
    handle.object3D.userData.pruneStats = pruneStats;
    if (Array.isArray(extra?.fluidContainers)) {
      handle.object3D.userData.fluidContainers = extra.fluidContainers;
    }
  }
  return handle;
}

// ============================================================================
// 1. mkt_emerald_herbalist_flower_cart (84 x 76 x 56 -> 2.52 x 2.28 x 1.68m)
//    Carved pale-birch 2-wheel florist & herbalist cart (2-vox spoked wheels!)
//    with mossy scalloped awning, blooming flower boxes, hanging dried lavender
//    & glowing emerald dew-lantern (concord_emerald_bough).
// ============================================================================
export function buildEmeraldHerbalistFlowerCart(ctx = {}) {
  const id = 'mkt_emerald_herbalist_flower_cart';
  const mats = [
    'timber', 'endgrain', 'iron', 'brass', 'foliage', 'soil',
    'fabric', 'silk', 'thatch', 'glaze', 'glass', 'emissive_rune',
  ];
  const g = makeMktGrid(88, 80, 60, mats);
  const P = makeMktPalettes();

  // Occupied target: x = 2..85 (84 vox = 2.52m), y = 0..75 (76 vox = 2.28m), z = 2..57 (56 vox = 1.68m)
  const zMid = 30;
  const wheelX = 48;
  const wheelR = 13;

  // 1. Solid axle & two 2-vox spoked pale-birch wheels with iron tires (z = 11..13 & z = 46..48)
  drawCylinderZ(g, wheelX, wheelR, 12, 47, 1.8, P.walnutDark, 'timber');
  boxSafe(g, wheelX - 2, wheelR - 2, 16, wheelX + 2, wheelR + 4, 43, P.birchTrim, 'timber');
  drawSpokedWheelZ(g, wheelX, wheelR, 11, 13, wheelR, -1, P, P.birchXY, P.birchTrim);
  drawSpokedWheelZ(g, wheelX, wheelR, 46, 48, wheelR, 1, P, P.birchXY, P.birchTrim);

  // 2. Front & rear grounded turned birch rest legs (y = 0..17) so cart stands rock-steady
  for (const lx of [20, 74]) {
    for (const lz of [19, 39]) {
      boxSafe(g, lx, 2, lz, lx + 2, 17, lz + 2, P.birchXY, 'timber');
      boxSafe(g, lx - 1, 0, lz - 1, lx + 3, 2, lz + 3, P.ironDark, 'iron');
      boxSafe(g, lx, 4, lz, lx + 2, 5, lz + 2, P.brass, 'brass');
    }
    boxSafe(g, lx, 7, 21, lx + 2, 9, 39, P.birchTrim, 'timber');
  }

  // 3. Carved pale-birch chassis & front curved pull shafts (x = 2..19)
  for (const sz of [19, 39]) {
    drawBeam6(g, [18, 17, sz + 1], [3, 21, sz + 1], 1.35, 1.15, P.birchXY, 'timber', { bendY: -1.6 });
    boxSafe(g, 2, 20, sz, 4, 22, sz + 2, P.brassBright, 'brass');
  }
  boxSafe(g, 9, 19, 20, 11, 21, 40, P.birchTrim, 'timber');

  // 4. Main cart body (x = 18..76, z = 16..43, y = 16..31) with recessed panels & brass brackets
  boxSafe(g, 18, 16, 16, 76, 18, 43, P.birchTrim, 'timber');
  boxSafe(g, 19, 19, 17, 75, 30, 42, P.birchXY, 'timber');
  // Recessed dark walnut dado panels along front (+Z) & rear (-Z)
  for (const px of [24, 38, 52, 64]) {
    boxSafe(g, px, 21, 42, px + 8, 28, 42, P.walnutXY, 'timber');
    boxSafe(g, px, 21, 17, px + 8, 28, 17, P.walnutXY, 'timber');
    // Carved botanical diamond inlay in panel center
    boxSafe(g, px + 3, 24, 42, px + 5, 25, 42, P.brassBright, 'brass');
    boxSafe(g, px + 3, 24, 17, px + 5, 25, 17, P.brassBright, 'brass');
  }
  // Brass corner straps
  for (const cx of [18, 74]) {
    for (const cz of [16, 41]) {
      boxSafe(g, cx, 16, cz, cx + 2, 31, cz + 2, P.brass, 'brass');
    }
  }
  // Thick carved tabletop deck overhang (y = 30..32)
  boxSafe(g, 16, 30, 14, 78, 32, 45, P.birchXZ, 'timber');
  boxSafe(g, 16, 31, 45, 78, 31, 45, P.brassDark, 'brass');

  // 5. Rear-right integrated lower herb crate rack supported by grounded frame (x = 76..85)
  boxSafe(g, 76, 20, 21, 84, 22, 38, P.birchXZ, 'timber');
  boxSafe(g, 82, 0, 21, 84, 20, 23, P.birchXY, 'timber');
  boxSafe(g, 82, 0, 36, 84, 20, 38, P.birchXY, 'timber');
  boxSafe(g, 81, 0, 20, 85, 2, 24, P.ironDark, 'iron');
  boxSafe(g, 81, 0, 35, 85, 2, 39, P.ironDark, 'iron');
  // Small clay herb pots & soil on side rack
  drawCylinderY(g, 80, 23, 28, 25, 2.5, P.glazeTerracotta, 'glaze');
  drawCylinderY(g, 80, 27, 28, 25, 1.9, P.soilRich, 'soil');
  drawFlowerCluster(g, 80, 28, 25, 2, P.blossomCoral, P.leafFresh);
  drawCylinderY(g, 80, 23, 29, 33, 2.8, P.glazeCeladon, 'glaze');
  drawCylinderY(g, 80, 28, 29, 33, 2.1, P.soilRich, 'soil');
  drawFlowerCluster(g, 80, 29, 33, 2, P.blossomAzure, P.leafDeep);

  // 6. Front cantilevered blooming flower boxes (left & right on +Z skirt, supported by brackets)
  const drawFlowerBox = (fx0, fx1, fz0, fz1, fy, petalFn, accentFn) => {
    boxSafe(g, fx0, fy, fz0, fx1, fy + 6, fz1, P.birchXY, 'timber');
    boxSafe(g, fx0, fy + 6, fz0, fx1, fy + 6, fz1, P.brass, 'brass');
    clearBoxSafe(g, fx0 + 1, fy + 2, fz0 + 1, fx1 - 1, fy + 6, fz1 - 1);
    boxSafe(g, fx0 + 1, fy + 2, fz0 + 1, fx1 - 1, fy + 5, fz1 - 1, P.soilRich, 'soil');
    // Curved birch support braces under box
    for (const bx of [fx0 + 2, fx1 - 2]) {
      drawBeam6(g, [bx, fy - 5, fz0 - 1], [bx, fy, fz1 - 1], 1.1, 1.0, P.birchTrim, 'timber');
    }
    const midX = Math.round((fx0 + fx1) * 0.5);
    const midZ = Math.round((fz0 + fz1) * 0.5);
    drawFlowerCluster(g, fx0 + 3, fy + 5, midZ, 2, petalFn, P.leafFresh);
    drawFlowerCluster(g, midX, fy + 5, midZ, 2, accentFn, P.mossLush);
    drawFlowerCluster(g, fx1 - 3, fy + 5, midZ, 2, petalFn, P.leafDeep);
    // Flowing ivy tendrils spilling 3 vox over front rim
    for (const vx of [fx0 + 2, midX + 1, fx1 - 2]) {
      boxSafe(g, vx, fy + 2, fz1 + 1, vx + 1, fy + 5, fz1 + 1, P.leafFresh, 'foliage');
    }
  };
  drawFlowerBox(20, 39, 44, 51, 27, P.blossomRose, P.blossomIvory);
  drawFlowerBox(57, 75, 44, 51, 27, P.blossomGold, P.blossomCoral);

  // 7. Stepped interior tabletop flower display shelf & apothecary herbalist wares
  boxSafe(g, 23, 33, 19, 71, 38, 33, P.birchXZ, 'timber');
  boxSafe(g, 24, 39, 19, 70, 44, 27, P.birchXY, 'timber');
  // Carved rear apothecary drawers & recessed walnut stiles so BACK 3/4 is richly detailed
  for (const dx of [26, 38, 50, 61]) {
    boxSafe(g, dx, 34, 18, dx + 8, 37, 19, P.walnutXY, 'timber');
    boxSafe(g, dx + 3, 35, 17, dx + 5, 36, 18, P.brassBright, 'brass');
    if (dx <= 60) {
      boxSafe(g, dx, 40, 18, dx + 8, 43, 19, P.walnutXY, 'timber');
      boxSafe(g, dx + 3, 41, 17, dx + 5, 42, 18, P.brassBright, 'brass');
    }
  }
  boxSafe(g, 23, 33, 19, 25, 44, 20, P.birchTrim, 'timber');
  boxSafe(g, 69, 33, 19, 71, 44, 20, P.birchTrim, 'timber');
  // Soil beds across tiered shelf brimming with bright flowers & herbs
  boxSafe(g, 25, 38, 28, 45, 39, 32, P.soilRich, 'soil');
  drawFlowerCluster(g, 29, 40, 30, 2, P.blossomAzure, P.leafFresh);
  drawFlowerCluster(g, 36, 40, 30, 2, P.blossomIvory, P.mossBright);
  drawFlowerCluster(g, 42, 40, 30, 2, P.blossomRose, P.leafDeep);

  boxSafe(g, 49, 38, 28, 69, 39, 32, P.soilRich, 'soil');
  drawFlowerCluster(g, 53, 40, 30, 2, P.lavender, P.leafFresh);
  drawFlowerCluster(g, 60, 40, 30, 2, P.blossomGold, P.mossLush);
  drawFlowerCluster(g, 66, 40, 30, 2, P.blossomCoral, P.leafDeep);

  // Top tier ceramic apothecary herb jars + ribbon-tied flower bouquets
  drawCylinderY(g, 28, 45, 51, 23, 2.4, P.glazeCeladon, 'glaze');
  drawCylinderY(g, 28, 51, 52, 23, 1.5, P.cork, 'endgrain');
  drawCylinderY(g, 35, 45, 50, 23, 2.3, P.glazeCobalt, 'glaze');
  drawCylinderY(g, 35, 50, 51, 23, 1.5, P.cork, 'endgrain');
  // Wicker bouquet basket with silk ribbon bow
  drawCylinderY(g, 47, 45, 50, 23, 3.6, P.wicker, 'thatch');
  boxSafe(g, 45, 48, 26, 49, 49, 27, P.roseSilk, 'silk');
  drawFlowerCluster(g, 47, 49, 23, 3, P.blossomRose, P.leafFresh);
  // Secondary golden-ribbon bouquet & dried sage bundle
  drawCylinderY(g, 58, 45, 50, 23, 3.1, P.wickerZY, 'thatch');
  boxSafe(g, 56, 48, 26, 60, 49, 26, P.lilacSilk, 'silk');
  drawFlowerCluster(g, 58, 49, 23, 3, P.lavenderLight, P.leafDeep);
  // Front counter wooden herb mortar & brass scale weight + corked oil bottle
  drawCylinderY(g, 27, 33, 37, 38, 2.6, P.endgrainLight, 'endgrain');
  drawCylinderY(g, 36, 33, 38, 38, 2.1, P.glazeTerracotta, 'glaze');
  drawCylinderY(g, 36, 38, 39, 38, 1.4, P.cork, 'endgrain');
  drawCylinderY(g, 64, 33, 37, 38, 2.6, P.brass, 'brass');
  // Silk herbalist sash cloth draped over front center edge
  boxSafe(g, 43, 24, 43, 52, 33, 44, P.creamLinen, 'fabric');
  boxSafe(g, 45, 24, 44, 50, 32, 44, P.roseSilk, 'silk');
  boxSafe(g, 43, 33, 34, 52, 33, 43, P.creamLinen, 'fabric');

  // 8. Carved pale-birch canopy posts (4 corners) + curved leaf-arch braces
  const postCoords = [[20, 17], [73, 17], [20, 41], [73, 41]];
  for (const [px, pz] of postCoords) {
    boxSafe(g, px, 32, pz, px + 2, 62, pz + 2, P.birchXY, 'timber');
    boxSafe(g, px, 33, pz, px + 2, 35, pz + 2, P.brass, 'brass');
    boxSafe(g, px, 56, pz, px + 2, 58, pz + 2, P.brass, 'brass');
  }
  // Upper eave crossbeams & ridge beam
  boxSafe(g, 14, 59, 17, 78, 61, 19, P.birchTrim, 'timber');
  boxSafe(g, 14, 59, 41, 78, 61, 43, P.birchTrim, 'timber');
  boxSafe(g, 18, 59, 10, 20, 61, 50, P.birchTrim, 'timber');
  boxSafe(g, 73, 59, 10, 75, 61, 50, P.birchTrim, 'timber');
  boxSafe(g, 14, 71, 29, 78, 73, 31, P.birchTrim, 'timber');
  // Gable struts linking ridge to side beams
  for (const gx of [20, 47, 73]) {
    boxSafe(g, gx, 61, 29, gx + 2, 72, 31, P.birchXY, 'timber');
    drawBeam6(g, [gx + 1, 61, 18], [gx + 1, 72, 30], 1.1, 1.0, P.birchTrim, 'timber');
    drawBeam6(g, [gx + 1, 61, 42], [gx + 1, 72, 30], 1.1, 1.0, P.birchTrim, 'timber');
  }
  // Arched Concord eave brackets along front (+Z) and rear (-Z)
  for (const az of [18, 42]) {
    drawBeam6(g, [22, 49, az], [32, 59, az], 1.0, 0.9, P.birchTrim, 'timber', { bendY: 2.2 });
    drawBeam6(g, [73, 49, az], [63, 59, az], 1.0, 0.9, P.birchTrim, 'timber', { bendY: 2.2 });
  }

  // 9. Mossy scalloped pitched awning (x = 12..81, z = 2..57, y = 59..74)
  drawPitchedAwning(g, 12, 81, 2, 57, 60, 74, {
    zMid,
    stripeW: 6,
    colA: P.mossAwning,
    colB: P.sageAwning,
    matRoof: 'fabric',
    trimCol: P.goldSilk,
    trimMat: 'silk',
    valanceDrop: 5,
    scallopPeriod: 7,
    sag: 1.0,
    mossFn: P.mossLush,
    mossBrightFn: P.mossBright,
  });
  // Carved birch ridge crest & brass leaf finials reaching y = 75
  boxSafe(g, 12, 74, zMid - 1, 81, 75, zMid + 1, P.birchTrim, 'timber');
  for (const fx of [13, 47, 80]) {
    boxSafe(g, fx - 1, 74, zMid - 1, fx + 1, 75, zMid + 1, P.brassBright, 'brass');
  }

  // 10. Hanging dried lavender bundles strictly 6-connected to front eave crossbeam
  drawHangingLavender(g, 29, 59, 43, 12, P);
  drawHangingLavender(g, 41, 59, 43, 10, P);
  drawHangingLavender(g, 54, 59, 43, 13, P);
  drawHangingLavender(g, 66, 59, 43, 11, P);
  // Rear dried herb bundles
  drawHangingLavender(g, 33, 59, 17, 11, P);
  drawHangingLavender(g, 61, 59, 17, 11, P);

  // 11. Curved birch & brass crook arm at front-right holding glowing EMERALD dew-lantern!
  drawBeam6(g, [74, 56, 42], [79, 56, 49], 1.2, 1.0, P.brass, 'brass', { bendY: 2.0 });
  drawLanternCage(g, 79, 55, 49, {
    half: 3,
    bodyH: 6,
    chainLen: 4,
    capH: 2,
    frameFn: P.brass,
    frameMat: 'brass',
    trimFn: P.brassBright,
    trimMat: 'brass',
    glassFn: P.emeraldGlass,
    glowFn: P.emeraldGlow,
  });
  // Secondary emerald bud-lantern at front-left crook arm for lively silhouette
  drawBeam6(g, [20, 56, 42], [15, 56, 48], 1.1, 0.9, P.brass, 'brass', { bendY: 1.8 });
  drawLanternCage(g, 15, 55, 48, {
    half: 2,
    bodyH: 5,
    chainLen: 4,
    capH: 2,
    frameFn: P.brass,
    frameMat: 'brass',
    trimFn: P.brassBright,
    trimMat: 'brass',
    glassFn: P.emeraldGlass,
    glowFn: P.emeraldGlow,
  });

  return finishMkt(id, g, ctx);
}

// ============================================================================
// 2. mkt_copperanvil_gemcutter_and_locksmith_booth (88 x 80 x 52 -> 2.64 x 2.40 x 1.56m)
//    Riveted bronze-and-walnut dwarven gem & clockwork booth displaying
//    velvet-lined faceted gem trays, brass gears, ornate padlocks & glowing
//    amber forge-lamp (commonwealth_copperanvil).
// ============================================================================
export function buildCopperanvilGemcutterAndLocksmithBooth(ctx = {}) {
  const id = 'mkt_copperanvil_gemcutter_and_locksmith_booth';
  const mats = [
    'ashlar', 'stone', 'timber', 'endgrain', 'iron', 'forged_metal',
    'brass', 'silk', 'fabric', 'glass', 'emissive_rune', 'glaze',
  ];
  const g = makeMktGrid(92, 84, 56, mats);
  const P = makeMktPalettes();

  // Occupied target: x = 2..89 (88 vox = 2.64m), y = 0..79 (80 vox = 2.40m), z = 2..53 (52 vox = 1.56m)
  const zMid = 27;

  // 1. Heavy chamfered granite-ashlar dwarven plinth grounded at y = 0..5
  boxSafe(g, 6, 0, 7, 85, 4, 46, P.graniteAshlarXY, 'ashlar');
  boxSafe(g, 7, 5, 8, 84, 5, 45, P.graniteAshlarXZ, 'ashlar');
  // Brass-riveted iron customer foot-rail along +Z apron
  drawCylinderX(g, 11, 80, 3, 48, 1.0, P.ironDark, 'iron');
  for (const bx of [16, 45, 75]) {
    boxSafe(g, bx, 2, 46, bx + 2, 4, 49, P.brass, 'brass');
  }
  // Stepped corner bronze plinth bumpers
  for (const cx of [6, 82]) {
    for (const cz of [7, 43]) {
      boxSafe(g, cx, 0, cz, cx + 3, 6, cz + 3, P.bronze, 'brass');
    }
  }

  // 2. Riveted bronze-and-walnut counter body (y = 6..30, x = 8..83, z = 12..44)
  boxSafe(g, 8, 6, 12, 83, 29, 44, P.walnutXY, 'timber');
  // Recessed walnut panels bordered with riveted bronze framing ribs on front (+Z)
  for (const px of [12, 30, 50, 68]) {
    boxSafe(g, px, 9, 44, px + 11, 26, 44, P.walnutDark, 'timber');
    // Bronze octagonal panel bezel
    boxSafe(g, px - 1, 8, 44, px + 12, 9, 45, P.bronze, 'brass');
    boxSafe(g, px - 1, 26, 44, px + 12, 27, 45, P.bronze, 'brass');
    boxSafe(g, px - 1, 9, 44, px - 1, 26, 45, P.bronze, 'brass');
    boxSafe(g, px + 12, 9, 44, px + 12, 26, 45, P.bronze, 'brass');
    // Bright rivets
    for (const ry of [9, 17, 26]) {
      setSafe(g, px - 1, ry, 45, P.brassBright, 'brass');
      setSafe(g, px + 12, ry, 45, P.brassBright, 'brass');
    }
  }
  // Center keyhole-and-anvil guild medallion (x = 43..48, y = 13..22)
  boxSafe(g, 43, 13, 44, 48, 22, 45, P.ironDark, 'iron');
  boxSafe(g, 44, 14, 45, 47, 21, 46, P.brassBright, 'brass');
  boxSafe(g, 45, 17, 46, 46, 19, 46, P.ironDark, 'iron');

  // Heavy beveled bronze-edged walnut countertop slab (y = 29..32)
  boxSafe(g, 6, 29, 10, 85, 32, 48, P.walnutXZ, 'timber');
  boxSafe(g, 6, 30, 48, 85, 32, 48, P.bronze, 'brass');
  boxSafe(g, 6, 30, 10, 85, 32, 10, P.bronzeDark, 'brass');

  // Rear locksmith drawer fronts with brass ring-pulls (-Z working side)
  for (const dx of [18, 36, 56]) {
    boxSafe(g, dx, 14, 11, dx + 13, 21, 12, P.walnutDark, 'timber');
    boxSafe(g, dx + 5, 17, 10, dx + 7, 18, 11, P.brassBright, 'brass');
    boxSafe(g, dx, 23, 11, dx + 13, 27, 12, P.walnutDark, 'timber');
    boxSafe(g, dx + 5, 24, 10, dx + 7, 25, 11, P.brassBright, 'brass');
  }

  // 3. Velvet-lined faceted gem trays across the front counter (y = 33..38)
  const drawGemTray = (tx0, tx1, tz0, tz1, velvetFn, gemFns) => {
    boxSafe(g, tx0, 33, tz0, tx1, 35, tz1, P.endgrainDark, 'endgrain');
    boxSafe(g, tx0, 35, tz0, tx1, 35, tz1, P.brass, 'brass');
    boxSafe(g, tx0 + 1, 34, tz0 + 1, tx1 - 1, 35, tz1 - 1, velvetFn, 'silk');
    // Slight stepped rear riser for showcase readability
    boxSafe(g, tx0 + 1, 36, tz0 + 1, tx1 - 1, 36, tz0 + 4, velvetFn, 'silk');
    const stepX = Math.max(4, Math.floor((tx1 - tx0 - 3) / gemFns.length));
    for (let i = 0; i < gemFns.length; i += 1) {
      const gx = tx0 + 3 + i * stepX;
      // Faceted chunky 3x4x3 octahedral crystal gem (sparkles cleanly at LOD0 & LOD1!)
      boxSafe(g, gx, 36, tz0 + 6, gx + 2, 39, tz0 + 8, gemFns[i], 'glass');
      boxSafe(g, gx + 1, 40, tz0 + 7, gx + 1, 40, tz0 + 7, gemFns[i], 'glass');
      // Rear row taller faceted gem
      boxSafe(g, gx, 37, tz0 + 2, gx + 2, 39, tz0 + 4, gemFns[(i + 1) % gemFns.length], 'glass');
    }
  };
  drawGemTray(24, 42, 32, 43, P.velvetCrimson, [P.gemRuby, P.gemCitrine, P.gemEmerald]);
  drawGemTray(46, 64, 32, 43, P.velvetPlum, [P.gemSapphire, P.gemAmethyst, P.gemRuby]);

  // Left-corner cracked rough stone geode revealing glowing rune-amber heart!
  drawEllipsoid(g, 15, 35, 38, 4.4, 3.6, 4.2, P.geodeMatrix, 'stone');
  clearBoxSafe(g, 14, 34, 39, 17, 38, 43);
  boxSafe(g, 14, 34, 38, 17, 37, 40, P.amberGlow, 'emissive_rune');
  boxSafe(g, 13, 33, 37, 18, 33, 40, P.brassDark, 'brass');

  // Right-corner enameled clockwork astrolabe dial & calipers
  boxSafe(g, 68, 33, 33, 79, 34, 43, P.endgrainDark, 'endgrain');
  drawCylinderY(g, 73, 35, 36, 38, 4.0, P.brass, 'brass');
  drawCylinderY(g, 73, 36, 37, 38, 3.2, P.glazeIvory, 'glaze');
  boxSafe(g, 73, 37, 36, 73, 37, 38, P.ironDark, 'iron');
  boxSafe(g, 73, 37, 38, 75, 37, 38, P.ironDark, 'iron');

  // 4. Stout chamfered walnut-and-bronze pilasters & rear display wall (z = 11..15)
  const cornerPosts = [[9, 11], [78, 11], [9, 41], [78, 41]];
  for (const [px, pz] of cornerPosts) {
    boxSafe(g, px, 32, pz, px + 4, 62, pz + 4, P.walnutXY, 'timber');
    for (const ry of [33, 46, 59]) {
      boxSafe(g, px - 1, ry, pz - 1, px + 5, ry + 2, pz + 5, P.bronze, 'brass');
    }
  }
  // Rear backboard panel framed for gears & padlocks
  boxSafe(g, 13, 33, 12, 78, 60, 14, P.walnutXY, 'timber');
  boxSafe(g, 14, 34, 15, 77, 58, 15, P.velvetNavy, 'silk');
  // Ornate rear dwarven elevation relief (-Z side) so BACK 3/4 looks mastercrafted
  for (const px of [16, 36, 56]) {
    boxSafe(g, px, 35, 11, px + 16, 56, 12, P.walnutDark, 'timber');
    boxSafe(g, px, 35, 11, px + 16, 36, 11, P.bronze, 'brass');
    boxSafe(g, px, 55, 11, px + 16, 56, 11, P.bronze, 'brass');
    boxSafe(g, px, 35, 11, px + 1, 56, 11, P.bronze, 'brass');
    boxSafe(g, px + 15, 35, 11, px + 16, 56, 11, P.bronze, 'brass');
    boxSafe(g, px + 6, 43, 11, px + 10, 48, 11, px === 36 ? P.brassBright : P.iron, px === 36 ? 'brass' : 'iron');
  }
  boxSafe(g, 13, 45, 11, 78, 46, 11, P.ironDark, 'iron');
  // Side lockbox plates along outer counter cheeks (+X & -X)
  for (const sx of [7, 83]) {
    boxSafe(g, sx, 13, 20, sx + 1, 23, 36, P.walnutDark, 'timber');
    boxSafe(g, sx, 13, 20, sx + 1, 14, 36, P.bronze, 'brass');
    boxSafe(g, sx, 22, 20, sx + 1, 23, 36, P.bronze, 'brass');
    boxSafe(g, sx, 17, 27, sx + 1, 19, 29, P.brassBright, 'brass');
  }
  // Brass mounting rails across backboard
  boxSafe(g, 13, 52, 16, 78, 53, 17, P.ironDark, 'iron');
  boxSafe(g, 13, 40, 16, 78, 41, 17, P.ironDark, 'iron');

  // 5. Interlocking spoked BRASS CLOCKWORK GEARS mounted on backboard & side!
  drawClockworkGear(g, 28, 47, 17, 19, 8, 8, P);
  drawClockworkGear(g, 41, 41, 17, 19, 6, 6, P);
  // Leaning oversized gear display propped solidly on counter right end
  drawClockworkGear(g, 72, 41, 21, 23, 7, 8, P);
  boxSafe(g, 66, 33, 19, 78, 35, 25, P.endgrainDark, 'endgrain');

  // 6. Hanging ornate iron-and-brass PADLOCKS & steel skeleton keys!
  const drawPadlock = (lx, yBar, lz) => {
    // Steel U-shackle strictly 6-connected into horizontal bar above
    boxSafe(g, lx, yBar - 4, lz, lx, yBar, lz, P.steelBright, 'forged_metal');
    boxSafe(g, lx + 4, yBar - 4, lz, lx + 4, yBar, lz, P.steelBright, 'forged_metal');
    boxSafe(g, lx, yBar, lz, lx + 4, yBar, lz, P.steel, 'forged_metal');
    // Heavy iron lock body + brass keyhole plate
    boxSafe(g, lx - 1, yBar - 10, lz - 1, lx + 5, yBar - 4, lz + 1, P.iron, 'iron');
    boxSafe(g, lx + 1, yBar - 8, lz + 1, lx + 3, yBar - 6, lz + 2, P.brassBright, 'brass');
    boxSafe(g, lx + 2, yBar - 7, lz + 2, lx + 2, yBar - 7, lz + 2, P.ironDark, 'iron');
  };
  drawPadlock(49, 53, 17);
  drawPadlock(59, 53, 17);
  // Oversized brass master-key hanging from upper rail
  boxSafe(g, 69, 44, 17, 70, 52, 18, P.brassBright, 'brass');
  boxSafe(g, 68, 50, 17, 71, 52, 18, P.brass, 'brass');
  boxSafe(g, 71, 44, 17, 73, 46, 18, P.brassBright, 'brass');

  // 7. Side upper riveted crossbeams + front diagonal dwarven knee-braces
  boxSafe(g, 6, 59, 10, 85, 62, 14, P.walnutDark, 'timber');
  boxSafe(g, 6, 59, 41, 85, 62, 45, P.walnutDark, 'timber');
  boxSafe(g, 8, 59, 6, 12, 62, 48, P.walnutDark, 'timber');
  boxSafe(g, 79, 59, 6, 83, 62, 48, P.walnutDark, 'timber');
  drawBeam6(g, [11, 51, 43], [21, 59, 43], 1.3, 1.2, P.bronze, 'brass');
  drawBeam6(g, [80, 51, 43], [70, 59, 43], 1.3, 1.2, P.bronze, 'brass');

  // 8. Heavy stepped dwarven riveted copper-bronze canopy (x = 2..89, z = 2..53, y = 60..79)
  drawPitchedAwning(g, 2, 89, 2, 53, 62, 76, {
    zMid,
    stripeW: 6,
    colA: P.charcoalCanvas,
    colB: P.copperCanvas,
    matRoof: 'fabric',
    trimCol: P.brass,
    trimMat: 'brass',
    valanceDrop: 4,
    scallopPeriod: 8,
    sag: 0.4,
  });
  // Bold riveted bronze roof rib straps every 14 vox + verdigris trim
  for (let rx = 6; rx <= 85; rx += 14) {
    for (let z = 3; z <= 52; z += 1) {
      const halfSpan = z <= zMid ? Math.max(1, zMid - 2) : Math.max(1, 53 - zMid);
      const t = Math.abs(z - zMid) / halfSpan;
      const ySurf = Math.round(lerp(76, 62, t));
      boxSafe(g, rx, ySurf, z, rx + 2, ySurf + 1, z, rx % 28 === 6 ? P.copperVerdigris : P.bronze, 'brass');
    }
  }
  // Stepped dwarven crenellation ridge beam peaking at y = 79
  boxSafe(g, 2, 76, zMid - 2, 89, 77, zMid + 2, P.ironDark, 'iron');
  for (let cx = 6; cx <= 85; cx += 10) {
    boxSafe(g, cx, 78, zMid - 1, cx + 4, 79, zMid + 1, P.bronze, 'brass');
    boxSafe(g, cx + 1, 79, zMid - 1, cx + 3, 79, zMid + 1, P.brassBright, 'brass');
  }

  // 9. Front-left iron crane bracket holding hanging Guild Key-and-Gem plaque
  drawBeam6(g, [10, 56, 44], [5, 56, 49], 1.1, 1.0, P.ironDark, 'iron');
  boxSafe(g, 4, 53, 48, 5, 56, 49, P.brass, 'brass');
  boxSafe(g, 2, 46, 47, 8, 53, 50, P.walnutDark, 'timber');
  boxSafe(g, 3, 47, 48, 7, 52, 51, P.brassBright, 'brass');
  boxSafe(g, 4, 48, 51, 6, 51, 52, P.gemRuby, 'glass');

  // 10. Front-right extended bronze forge-arm + glowing AMBER forge-lamp!
  drawBeam6(g, [80, 56, 44], [85, 56, 49], 1.2, 1.0, P.bronze, 'brass', { bendY: 1.8 });
  drawLanternCage(g, 85, 55, 49, {
    half: 3,
    bodyH: 6,
    chainLen: 4,
    capH: 2,
    frameFn: P.ironDark,
    frameMat: 'iron',
    trimFn: P.brass,
    trimMat: 'brass',
    glassFn: P.amberGlass,
    glowFn: P.amberGlow,
  });

  // Compact secondary amber inspection lamp perched on front-left corner of counter
  boxSafe(g, 11, 33, 43, 14, 34, 46, P.brassDark, 'brass');
  drawLanternCage(g, 12, 44, 44, {
    half: 2,
    bodyH: 4,
    chainLen: 2,
    capH: 1,
    frameFn: P.ironDark,
    frameMat: 'iron',
    trimFn: P.brass,
    trimMat: 'brass',
    glassFn: P.amberGlass,
    glowFn: P.amberGlow,
  });
  drawBeam6(g, [12, 34, 45], [12, 44, 44], 0.9, 0.8, P.brass, 'brass');

  return finishMkt(id, g, ctx);
}

// ============================================================================
// 3. mkt_greyharbor_fishmonger_ice_counter (92 x 76 x 56 -> 2.76 x 2.28 x 1.68m)
//    Weathered coastal oak fishmonger stall beneath a striped navy-and-cream
//    sail-awning with recessed DRY chipped-ice display bed (`ice` / `glaze`,
//    ZERO static water!), silver fish, crimson lobsters, coiled rope & brass
//    hanging scale (kingdom_greyharbor_south).
// ============================================================================
export function buildGreyharborFishmongerIceCounter(ctx = {}) {
  const id = 'mkt_greyharbor_fishmonger_ice_counter';
  const mats = [
    'timber', 'endgrain', 'iron', 'brass', 'fabric', 'silk',
    'thatch', 'ice', 'glaze', 'scale', 'glass', 'emissive_rune',
  ];
  const g = makeMktGrid(96, 80, 60, mats);
  const P = makeMktPalettes();

  // Occupied target: x = 2..93 (92 vox = 2.76m), y = 0..75 (76 vox = 2.28m), z = 2..57 (56 vox = 1.68m)
  const zMid = 30;

  // 1. Tarred coastal oak sill skids & heavy iron foot-cleats grounded at y = 0..3
  for (const sz of [14, 42]) {
    boxSafe(g, 8, 0, sz, 85, 3, sz + 4, P.oakTarred, 'timber');
  }
  for (const sx of [10, 46, 81]) {
    boxSafe(g, sx, 0, 13, sx + 4, 2, 47, P.oakTarred, 'timber');
    boxSafe(g, sx, 0, 45, sx + 4, 4, 47, P.ironDark, 'iron');
  }

  // 2. Salt-weathered coastal oak main cabinet & corner posts (y = 3..62)
  boxSafe(g, 11, 3, 15, 84, 24, 44, P.oakCoastalXY, 'timber');
  // Recessed plank front panels + X-braced cross timber
  for (const px of [18, 50]) {
    boxSafe(g, px, 6, 44, px + 24, 21, 44, P.oakTarred, 'timber');
    drawBeam6(g, [px + 1, 7, 45], [px + 23, 20, 45], 0.9, 0.9, P.oakCoastalXY, 'timber');
    drawBeam6(g, [px + 1, 20, 45], [px + 23, 7, 45], 0.9, 0.9, P.oakCoastalXY, 'timber');
  }
  // Corner posts extending seamlessly from skids to sail-awning yards
  const posts = [[10, 14], [80, 14], [10, 42], [80, 42]];
  for (const [px, pz] of posts) {
    boxSafe(g, px, 0, pz, px + 4, 62, pz + 4, P.oakCoastalXY, 'timber');
    for (const ry of [12, 32, 54]) {
      boxSafe(g, px - 1, ry, pz - 1, px + 5, ry + 1, pz + 5, P.iron, 'iron');
    }
  }
  // Brass drain-plug spout stub on front lower apron (dry drain port!)
  drawCylinderZ(g, 47, 21, 44, 48, 1.5, P.brass, 'brass');
  boxSafe(g, 46, 20, 48, 48, 22, 48, P.brassDark, 'brass');

  // 3. Side coopered warm-oak catch barrel + coiled maritime hemp rope plinth (x = 4..18)
  drawBarrelY(g, 8, 0, 21, 30, 5.2, 1.1, [3, 10, 18], P, P.oakXY);
  // Coiled dry hemp hawser rope stacked neatly beside right post (x = 85..92)
  boxSafe(g, 83, 0, 32, 92, 3, 45, P.oakTarred, 'timber');
  for (let r = 2; r <= 4; r += 1) {
    for (let deg = 0; deg < 36; deg += 1) {
      const a = (deg * Math.PI * 2) / 36;
      boxSafe(g, 88 + Math.cos(a) * r, 4, 38 + Math.sin(a) * r, 88 + Math.cos(a) * r, 7, 38 + Math.sin(a) * r, P.rope, 'thatch');
    }
  }
  drawCylinderY(g, 88, 4, 14, 38, 1.6, P.oakCoastalXY, 'timber');
  boxSafe(g, 86, 13, 36, 90, 14, 40, P.brass, 'brass');

  // 4. Recessed DRY chipped-ice display basin shell (`glaze` waterproof liner + solid `ice` bed, ZERO static liquid!)
  // Thick oak outer coaming rim slightly tilted toward customers (+Z lower, -Z higher)
  boxSafe(g, 13, 24, 18, 82, 30, 45, P.oakCoastalXZ, 'timber');
  boxSafe(g, 13, 29, 18, 82, 34, 21, P.oakCoastalXY, 'timber');
  boxSafe(g, 13, 29, 43, 82, 31, 46, P.oakCoastalXY, 'timber');
  boxSafe(g, 13, 29, 18, 16, 33, 46, P.oakCoastalZY, 'timber');
  boxSafe(g, 79, 29, 18, 82, 33, 46, P.oakCoastalZY, 'timber');
  // Hollow waterproof ceramic tile liner (`glaze`)
  clearBoxSafe(g, 17, 26, 22, 78, 36, 42);
  boxSafe(g, 17, 25, 22, 78, 27, 42, P.glazeTileLight, 'glaze');
  boxSafe(g, 17, 27, 22, 78, 33, 23, P.glazeTileLight, 'glaze');
  boxSafe(g, 17, 27, 41, 78, 30, 42, P.glazeTileLight, 'glaze');
  boxSafe(g, 17, 27, 22, 18, 32, 42, P.glazeTileLight, 'glaze');
  boxSafe(g, 77, 27, 22, 78, 32, 42, P.glazeTileLight, 'glaze');

  // Sculpted DRY faceted chipped-ice mound bed inside ceramic trough (`ice` only!)
  for (let x = 19; x <= 76; x += 1) {
    for (let z = 24; z <= 40; z += 1) {
      const slope = lerp(32.2, 29.0, (z - 24) / 16);
      const chip = (hash2(x, z, 53) - 0.5) * 1.4;
      const h = Math.max(28, Math.round(slope + chip));
      boxSafe(g, x, 27, z, x, h, z, hash2(x, z, 11) > 0.6 ? P.iceBright : P.iceChip, 'ice');
    }
  }

  // 5. Shimmering silver fish, pink salmon steaks & vivid crimson harbor lobsters nestled on dry ice!
  const drawFish = (fx, fy, fz, len, colBack, colBelly) => {
    for (let i = 0; i <= len; i += 1) {
      const t = i / len;
      const bodyW = Math.max(1, Math.round(Math.sin(t * Math.PI) * 2.5));
      for (let dz = -bodyW; dz <= bodyW; dz += 1) {
        const isBack = dz <= 0;
        setSafe(g, fx + i, fy, fz + dz, isBack ? colBack : colBelly, 'scale');
        if (Math.abs(dz) < bodyW) {
          setSafe(g, fx + i, fy + 1, fz + dz, isBack ? colBack : colBelly, 'scale');
        }
      }
    }
    // Forked tail fin
    boxSafe(g, fx + len + 1, fy, fz - 2, fx + len + 3, fy + 1, fz - 1, colBelly, 'scale');
    boxSafe(g, fx + len + 1, fy, fz + 1, fx + len + 3, fy + 1, fz + 2, colBelly, 'scale');
    // Eye dot on head
    setSafe(g, fx + 1, fy + 1, fz, P.ironDark, 'iron');
  };
  drawFish(22, 32, 31, 12, P.fishBlueBack, P.fishSilver);
  drawFish(23, 31, 37, 11, P.fishBlueBack, P.fishSilver);
  drawFish(39, 33, 28, 13, P.salmonPink, P.fishSilver);
  drawFish(61, 32, 32, 11, P.fishBlueBack, P.fishSilver);

  // Two vivid crimson harbor lobsters with articulated tail fans & raised pincers!
  const drawLobster = (lx, ly, lz) => {
    // Segmented carapace & tail
    boxSafe(g, lx, ly, lz - 2, lx + 5, ly + 2, lz + 2, P.lobsterRed, 'scale');
    boxSafe(g, lx + 6, ly, lz - 1, lx + 9, ly + 1, lz + 1, P.lobsterDark, 'scale');
    boxSafe(g, lx + 10, ly, lz - 2, lx + 11, ly + 1, lz + 2, P.lobsterRed, 'scale');
    // Curved front pincers
    boxSafe(g, lx - 4, ly, lz - 3, lx - 1, ly + 1, lz - 1, P.lobsterRed, 'scale');
    boxSafe(g, lx - 4, ly, lz + 1, lx - 1, ly + 1, lz + 3, P.lobsterRed, 'scale');
    // Swept feeler antennae
    drawBeam6(g, [lx, ly + 2, lz - 1], [lx - 4, ly + 3, lz - 4], 0.4, 0.3, P.lobsterDark, 'scale');
    drawBeam6(g, [lx, ly + 2, lz + 1], [lx - 4, ly + 3, lz + 4], 0.4, 0.3, P.lobsterDark, 'scale');
  };
  drawLobster(46, 31, 36);
  drawLobster(64, 33, 27);

  // Pearl-slate oyster clusters along lower front ice edge
  for (const ox of [37, 41, 61, 65]) {
    drawEllipsoid(g, ox, 31, 38, 1.8, 1.0, 1.5, P.oysterShell, 'scale');
  }

  // Rear oak filleting shelf, framed stiles, salt-jug & butcher block with iron cleaver (-Z merchant side)
  boxSafe(g, 16, 28, 12, 78, 30, 18, P.oakCoastalXZ, 'timber');
  boxSafe(g, 34, 31, 12, 48, 33, 18, P.endgrainLight, 'endgrain');
  boxSafe(g, 39, 34, 14, 44, 37, 15, P.iron, 'iron');
  boxSafe(g, 45, 35, 14, 48, 36, 15, P.oakDark, 'timber');
  for (const rx of [28, 46, 64]) {
    boxSafe(g, rx, 4, 14, rx + 2, 27, 14, P.oakTarred, 'timber');
  }
  boxSafe(g, 15, 16, 14, 79, 17, 14, P.oakTarred, 'timber');
  drawCylinderY(g, 60, 31, 36, 15, 2.2, P.glazeIvory, 'glaze');
  drawCylinderY(g, 60, 36, 37, 15, 1.4, P.endgrainDark, 'endgrain');

  // 6. Nautical awning spar frame & projecting yardarms
  boxSafe(g, 2, 59, 14, 93, 62, 17, P.oakCoastalXY, 'timber');
  boxSafe(g, 2, 59, 43, 93, 62, 46, P.oakCoastalXY, 'timber');
  boxSafe(g, 10, 59, 8, 14, 62, 52, P.oakCoastalZY, 'timber');
  boxSafe(g, 80, 59, 8, 84, 62, 52, P.oakCoastalZY, 'timber');
  boxSafe(g, 2, 70, zMid - 1, 93, 73, zMid + 1, P.oakCoastalXY, 'timber');
  // Brass yardarm end-caps & gable A-frames
  for (const gx of [12, 82]) {
    drawBeam6(g, [gx, 61, 15], [gx, 71, zMid], 1.2, 1.1, P.oakCoastalZY, 'timber');
    drawBeam6(g, [gx, 61, 44], [gx, 71, zMid], 1.2, 1.1, P.oakCoastalZY, 'timber');
  }
  boxSafe(g, 2, 70, zMid - 1, 4, 73, zMid + 1, P.brassBright, 'brass');
  boxSafe(g, 91, 70, zMid - 1, 93, 73, zMid + 1, P.brassBright, 'brass');

  // 7. Bold striped navy-and-cream sail-awning (x = 2..93, z = 2..57, y = 60..74)
  drawPitchedAwning(g, 2, 93, 2, 57, 60, 73, {
    zMid,
    stripeW: 6,
    colA: P.navySail,
    colB: P.creamSail,
    matRoof: 'fabric',
    trimCol: P.crimsonBright,
    trimMat: 'silk',
    valanceDrop: 5,
    scallopPeriod: 6,
    sag: 1.4,
  });
  // Crimson pennant flaglets mounted on ridge peaks (y = 73..75)
  for (const fx of [12, 47, 82]) {
    boxSafe(g, fx, 73, zMid, fx + 1, 75, zMid, P.brassBright, 'brass');
    boxSafe(g, fx + 2, 74, zMid, fx + 5, 75, zMid, P.crimsonBright, 'silk');
  }

  // 8. Hanging BRASS fishmonger balance scale with slimmer beam, pointer needle & fish on left pan
  boxSafe(g, 33, 55, 44, 35, 59, 46, P.brassDark, 'brass');
  drawCylinderY(g, 34, 49, 55, 45, 0.85, P.brass, 'brass');
  boxSafe(g, 25, 48, 45, 43, 49, 45, P.brassBright, 'brass');
  boxSafe(g, 34, 50, 44, 34, 53, 46, P.ironDark, 'iron');
  // Twin flared shallow brass weighing pans (left weighted lower with a silver catch!)
  for (const [panX, panY] of [[26, 38], [42, 40]]) {
    boxSafe(g, panX, panY + 2, 45, panX + 1, panY + 9, 45, P.brassDark, 'brass');
    drawCylinderY(g, panX, panY, panY + 1, 45, 3.8, P.brassBright, 'brass');
    clearBoxSafe(g, panX - 2, panY + 1, 43, panX + 2, panY + 1, 47);
    boxSafe(g, panX, panY, 45, panX + 1, panY + 2, 45, P.brass, 'brass');
    if (panX === 26) {
      boxSafe(g, panX - 2, panY + 1, 44, panX + 2, panY + 2, 46, P.fishSilver, 'scale');
    } else {
      boxSafe(g, panX - 1, panY + 1, 44, panX + 1, panY + 2, 46, P.brassDark, 'brass');
    }
  }

  // 9. Warm harbor brass ship's lantern hanging from front-right corner beam
  drawBeam6(g, [82, 56, 44], [87, 56, 49], 1.1, 1.0, P.brass, 'brass', { bendY: 1.5 });
  drawLanternCage(g, 87, 55, 49, {
    half: 3,
    bodyH: 6,
    chainLen: 4,
    capH: 2,
    frameFn: P.brass,
    frameMat: 'brass',
    trimFn: P.brassBright,
    trimMat: 'brass',
    glassFn: P.amberGlass,
    glowFn: P.warmGlow,
  });

  return finishMkt(id, g, ctx, {
    fluidContainers: FISHMONGER_FLUID_CONTAINERS,
  });
}

export const MARKET_STALLS_A_BUILDERS = Object.freeze({
  mkt_emerald_herbalist_flower_cart: buildEmeraldHerbalistFlowerCart,
  mkt_copperanvil_gemcutter_and_locksmith_booth: buildCopperanvilGemcutterAndLocksmithBooth,
  mkt_greyharbor_fishmonger_ice_counter: buildGreyharborFishmongerIceCounter,
});
