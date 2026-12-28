/**
 * @file src/content/packs/furnishings/regional_guild_interiors_and_altars/guildA.js
 * Shared pure-JS micro-voxel craft helpers + faction guildhall hero pieces 1-3
 * of `pack_regional_guild_interiors_and_altars` (0.025m craft, zero Three.js imports):
 *   1. gld_adventurer_contract_war_table (~2.60m x 1.25m x 1.60m) [kingdom_morningstar]
 *   2. gld_silver_spire_orrery_astrolabe (~1.80m x 2.50m x 1.80m) [silver_spire_academy]
 *   3. gld_copperanvil_master_blueprint_drafting_desk (~2.20m x 1.90m x 1.20m) [commonwealth_copperanvil]
 *
 * Strictly canonical semantic materials (zero untagged fallbacks, zero static fluids),
 * orthogonal face-tangent wood/stone grain painters, and 6-connected even-aligned
 * geometry grounded at y === 0 (rawPruned === 0) at both LOD0 and LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_GUILD_MATERIALS = Object.freeze(new Set([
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

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 43) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeGuildGrid(dimX, dimY, dimZ, materialKeys) {
  const clean = [...new Set(materialKeys)];
  if (clean.length > 12) {
    throw new Error(`Material key count ${clean.length} exceeds draw-call budget (12) in pack_regional_guild_interiors_and_altars`);
  }
  for (const key of clean) {
    if (!CANONICAL_GUILD_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_regional_guild_interiors_and_altars`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: clean,
  });
}

export function makeGuildPalettes() {
  return {
    // Oak, walnut, mahogany & pale birch timber (orthogonal face-tangent grain)
    oakXY: paint('timber', 0x7c502c, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakZY: paint('timber', 0x704727, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakXZ: paint('timber', 0x895a33, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.08 }),
    darkOakXY: paint('timber', 0x4c301c, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.07 }),
    darkOakZY: paint('timber', 0x432917, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.07 }),
    darkOakXZ: paint('timber', 0x573720, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.07 }),
    walnutXY: paint('timber', 0x3f2617, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    walnutZY: paint('timber', 0x352013, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    walnutXZ: paint('timber', 0x4a2e1c, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.07 }),
    mahoganyXY: paint('timber', 0x5b231b, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    mahoganyZY: paint('timber', 0x4f1e17, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    mahoganyXZ: paint('timber', 0x662920, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.08 }),
    mahoganyDarkXY: paint('timber', 0x3c1510, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    mahoganyDarkZY: paint('timber', 0x34110d, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    mahoganyDarkXZ: paint('timber', 0x461913, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.07 }),
    birchXY: paint('timber', 0xc9b898, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.06 }),
    birchZY: paint('timber', 0xbda98a, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.06 }),
    birchXZ: paint('timber', 0xd2c3a5, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.06 }),
    birchDarkXY: paint('timber', 0x9c8666, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    birchDarkZY: paint('timber', 0x8f795b, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    birchDarkXZ: paint('timber', 0xa89270, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.07 }),
    birchBark: paint('timber', 0xdfd6c2, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 }),
    endgrain: paint('endgrain', 0xb68a56, { variance: 0.07 }),
    endgrainDark: paint('endgrain', 0x734b2a, { variance: 0.07 }),
    cork: paint('endgrain', 0xab8255, { variance: 0.07 }),
    endgrainBirch: paint('endgrain', 0xd6c4a2, { variance: 0.06 }),

    // Dressed stone, slate, basalt & cream marble
    slateXZ: paint('ashlar', 0x424750, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 }),
    slateXY: paint('ashlar', 0x3b4048, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    slateZY: paint('ashlar', 0x363b42, { plane: 'zy', courseH: 4, blockW: 8, variance: 0.07 }),
    marbleXZ: paint('ashlar', 0xe2dac8, { plane: 'xz', blockW: 10, blockD: 10, mortar: false, variance: 0.05 }),
    marbleXY: paint('ashlar', 0xdcd2be, { plane: 'xy', courseH: 6, blockW: 10, mortar: false, variance: 0.05 }),
    marbleZY: paint('ashlar', 0xd4cab5, { plane: 'zy', courseH: 6, blockW: 10, mortar: false, variance: 0.05 }),
    marbleVeined: (x, y, z) => {
      const vein = Math.abs(Math.sin(x * 0.22 + y * 0.16 + Math.cos(z * 0.18) * 1.6));
      if (vein > 0.94) return 0xb5aa96;
      return ((Math.floor(x / 4) + Math.floor(y / 6) + Math.floor(z / 4)) & 1) === 0 ? 0xe4dccb : 0xd9cfbc;
    },
    marbleTrim: paint('ashlar', 0xc9beaa, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),
    marbleDarkXZ: paint('ashlar', 0x565d68, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 }),
    stoneMountain: paint('ashlar', 0x767a80, { plane: 'xz', blockW: 6, blockD: 6, mortar: false, variance: 0.10 }),
    stoneSnow: paint('plaster', 0xe2e4e8, { plane: 'xz', variance: 0.04 }),
    graniteMortar: paint('ashlar', 0x62666c, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),

    // Metals (canonical: iron, forged_metal, brass)
    iron: paint('metal', 0x32363e, { variance: 0.07 }),
    ironDark: paint('metal', 0x202329, { variance: 0.06 }),
    forged: paint('metal', 0x585f6a, { variance: 0.07 }),
    steelBright: paint('metal', 0xbac4cf, { variance: 0.05 }),
    brass: paint('metal', 0xc99634, { variance: 0.06 }),
    brassBright: paint('metal', 0xe4be5a, { variance: 0.05 }),
    brassDark: paint('metal', 0x896220, { variance: 0.06 }),
    goldCoin: paint('metal', 0xe6be46, { variance: 0.05 }),
    goldCoinEdge: paint('metal', 0xba8d24, { variance: 0.06 }),
    bronze: paint('metal', 0xa66a32, { variance: 0.07 }),
    bronzeBright: paint('metal', 0xc48644, { variance: 0.06 }),
    bronzeDark: paint('metal', 0x734520, { variance: 0.06 }),
    copperTube: paint('metal', 0xb86438, { variance: 0.07 }),
    copperTubeBright: paint('metal', 0xd68452, { variance: 0.06 }),
    copperTubeDark: paint('metal', 0x7d3f22, { variance: 0.07 }),

    // Plaster: parchment, blueprint lines, antler ivory, cream specimen backs (RGB <= 0xf0)
    parchment: paint('plaster', 0xe1d3b0, { plane: 'xz', variance: 0.05 }),
    parchmentEdge: paint('plaster', 0xc5b288, { plane: 'xy', variance: 0.05 }),
    parchmentSheet: paint('plaster', 0xdfd0aa, { plane: 'xy', variance: 0.04 }),
    pageCream: paint('plaster', 0xe0d6be, { plane: 'xz', variance: 0.04 }),
    blueprintLine: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe6ecf0 : 0xd8e2ea,
    labelCream: paint('plaster', 0xe2d8c0, { plane: 'xy', variance: 0.04 }),
    antlerIvory: paint('plaster', 0xd8cdb4, { plane: 'xy', variance: 0.06 }),
    antlerShade: paint('plaster', 0xb8aa8e, { plane: 'xy', variance: 0.06 }),
    coastSand: paint('plaster', 0xd8c08c, { plane: 'xz', variance: 0.05 }),
    plainSage: paint('plaster', 0x9aa876, { plane: 'xz', variance: 0.06 }),
    plainForest: paint('plaster', 0x627c4e, { plane: 'xz', variance: 0.07 }),
    plainOchre: paint('plaster', 0xbfa46e, { plane: 'xz', variance: 0.06 }),

    // Fabrics & silk (RGB <= 0xf0)
    crimson: paint('silk', 0x8e242a, { variance: 0.08 }),
    crimsonDark: paint('silk', 0x61171b, { variance: 0.07 }),
    crimsonBright: paint('silk', 0xb83036, { variance: 0.06 }),
    waxSealRed: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xa62024 : 0x8c181b,
    royalBlue: paint('silk', 0x26447c, { variance: 0.07 }),
    royalBlueDark: paint('silk', 0x1a2e56, { variance: 0.07 }),
    velvetEmerald: paint('silk', 0x22543a, { variance: 0.07 }),
    velvetBurgundy: paint('silk', 0x5c1a24, { variance: 0.07 }),
    ochre: paint('silk', 0xc89030, { variance: 0.07 }),
    goldTrim: paint('silk', 0xdba942, { variance: 0.05 }),
    twine: paint('silk', 0xa88a56, { variance: 0.07 }),
    lavender: (x, y, z) => ((x + y * 2 + z) & 1) === 0 ? 0x7c5ca6 : 0x9878c0,
    lavenderDark: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5d4282 : 0x6f5098,
    driedRose: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9c4850 : 0x843840,

    // Leather & hide (canonical semantic key 'fur')
    leather: paint('fur', 0x6a3c22, { variance: 0.08 }),
    leatherBurgundy: paint('fur', 0x581f1e, { variance: 0.08 }),
    leatherDark: paint('fur', 0x422414, { variance: 0.07 }),

    // Glazed ceramics, blueprint sheet base, ocean relief & planetary orbs
    glazeBlueprint: (x, y, z) => {
      const grid = (x % 8 === 0 || z % 8 === 0);
      return grid ? 0x235280 : (((x + z) & 2) === 0 ? 0x1a426c : 0x1e4a76);
    },
    glazeSeaDeep: paint('glaze', 0x214e6e, { variance: 0.06 }),
    glazeSeaMid: paint('glaze', 0x2f6a86, { variance: 0.06 }),
    glazeSeaShallow: paint('glaze', 0x4a8ea2, { variance: 0.06 }),
    glazeAzure: paint('glaze', 0x2662a8, { variance: 0.07 }),
    glazeAzureLight: paint('glaze', 0x4e8fd0, { variance: 0.06 }),
    glazeCerulean: paint('glaze', 0x2a7ea6, { variance: 0.07 }),
    glazeAmber: paint('glaze', 0xcc822c, { variance: 0.07 }),
    glazeAmberBright: paint('glaze', 0xe2a84a, { variance: 0.06 }),
    glazeCobalt: paint('glaze', 0x2c568e, { variance: 0.08 }),
    glazeCeladon: paint('glaze', 0x6d9c86, { variance: 0.07 }),
    glazeSage: paint('glaze', 0x4a7856, { variance: 0.07 }),
    glazePlum: paint('glaze', 0x683c72, { variance: 0.07 }),
    glazeCrimson: paint('glaze', 0x9c3230, { variance: 0.07 }),
    glazeCream: paint('glaze', 0xdcd2ba, { variance: 0.05 }),
    glazeZodiac: (x, y, z) => {
      const p = ((x + z) % 6);
      return p < 2 ? 0xcfa344 : p === 3 ? 0x3b72a4 : 0x214872;
    },

    // Translucent glass panes & bell jars
    glassClear: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xc8e4ec : 0xb4d4de,
    glassGreenTint: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9ec8aa : 0x86b496,
    glassAmberTint: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xcfa062 : 0xba8a4e,
    glassBlueTint: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x8eb8dc : 0x76a2c8,

    // Foliage & dried botanicals
    herbDark: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x325b2e : 0x426e3c,
    herbMid: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x4f8044 : 0x629654,
    herbDried: (x, y, z) => ((x * 3 + y * 7 + z) & 1) === 0 ? 0x5c6e42 : 0x708250,
    fernLeaf: (x, y, z) => ((x + y * 2 + z * 3) & 1) === 0 ? 0x3b7038 : 0x528d48,
    mossBright: (x, y, z) => ((x + y + z * 3) & 1) === 0 ? 0x4a7e38 : 0x609848,

    // Emissive rune accents (warm lanterns, cerulean star core, amber-emerald spores)
    flameCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffe688 : 0xffc248,
    flameOuter: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff9a28 : 0xf07818,
    astralCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xbef2ff : 0x68d4ff,
    astralOuter: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x30a8f0 : 0x1c84d4,
    sporeAmberEmerald: (x, y, z) => {
      const m = (x + y * 2 + z * 3) & 3;
      if (m === 0) return 0xffe26a;
      if (m === 1) return 0x7af090;
      if (m === 2) return 0x3ee08a;
      return 0xdcf05a;
    },
    sporeCoreBright: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xfff08a : 0x90f59e,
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

export function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalCol(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function clearSafeBox(g, x0, y0, z0, x1, y1, z1) {
  g.clearBox(
    Math.round(Math.min(x0, x1)),
    Math.round(Math.min(y0, y1)),
    Math.round(Math.min(z0, z1)),
    Math.round(Math.max(x0, x1)),
    Math.round(Math.max(y0, y1)),
    Math.round(Math.max(z0, z1))
  );
}

export function drawCap(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.15) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawOctagonCap(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  const diag = r * 1.4142;
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (ax <= r + 0.1 && az <= r + 0.1 && (ax + az) <= diag + 0.25) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  const irx = Math.ceil(rx + 0.5);
  const iry = Math.ceil(ry + 0.5);
  const irz = Math.ceil(rz + 0.5);
  for (let dy = -iry; dy <= iry; dy += 1) {
    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const d2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (d2 <= 1.04) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawCylinderX(g, x0, x1, cy, cz, r, bodyFn, bodyMat, endFn, endMat) {
  const ir = Math.ceil(r + 0.5);
  const ax = Math.round(Math.min(x0, x1));
  const bx = Math.round(Math.max(x0, x1));
  for (let x = ax; x <= bx; x += 1) {
    const isEnd = x === ax || x === bx;
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dy, dz) <= r + 0.15) {
          setSafe(g, x, cy + dy, cz + dz, isEnd ? endFn : bodyFn, isEnd ? endMat : bodyMat);
        }
      }
    }
  }
}

export function drawCylinderZ(g, cx, cy, z0, z1, r, bodyFn, bodyMat, endFn, endMat) {
  const ir = Math.ceil(r + 0.5);
  const az = Math.round(Math.min(z0, z1));
  const bz = Math.round(Math.max(z0, z1));
  for (let z = az; z <= bz; z += 1) {
    const isEnd = z === az || z === bz;
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dy) <= r + 0.15) {
          setSafe(g, cx + dx, cy + dy, z, isEnd ? endFn : bodyFn, isEnd ? endMat : bodyMat);
        }
      }
    }
  }
}

/**
 * Strictly 6-connected tapered beam using orthogonal axis stepping so diagonal
 * struts, calipers, scroll arms, and lantern hangers never disconnect under pruning or LOD1.
 */
export function drawBeam(g, p0, p1, r0, r1, colorOrFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.0));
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
        setSafe(g, px, py, pz, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
        if (r >= 0.75) {
          setSafe(g, px + 1, py, pz, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
          setSafe(g, px, py + 1, pz, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
          setSafe(g, px, py, pz + 1, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
        }
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.3);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.16) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

/**
 * Even-aligned 2x2-section orthogonal 6-connected armillary rings that survive
 * both LOD0 pruning and LOD1 step=2 downsampling with zero gaps or thin-ring dropouts.
 */
function stampEven2(g, x, y, z, colFn, matKey) {
  const bx = Math.floor(x / 2) * 2;
  const by = Math.floor(y / 2) * 2;
  const bz = Math.floor(z / 2) * 2;
  fillBox(g, bx, by, bz, bx + 1, by + 1, bz + 1, colFn, matKey);
}

export function drawEvenOrthoRingXZ(g, cx, yEven, cz, radius, colFn, matKey, segments = 96) {
  let prev = null;
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    const x = Math.round((cx + Math.cos(a) * radius) / 2) * 2;
    const z = Math.round((cz + Math.sin(a) * radius) / 2) * 2;
    if (prev) {
      let [px, pz] = prev;
      while (px !== x || pz !== z) {
        if (Math.abs(x - px) >= Math.abs(z - pz)) px += Math.sign(x - px) * 2;
        else pz += Math.sign(z - pz) * 2;
        stampEven2(g, px, yEven, pz, colFn, matKey);
      }
    }
    stampEven2(g, x, yEven, z, colFn, matKey);
    prev = [x, z];
  }
}

export function drawEvenOrthoRingXY(g, cx, cy, zEven, radius, colFn, matKey, segments = 96) {
  let prev = null;
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    const x = Math.round((cx + Math.cos(a) * radius) / 2) * 2;
    const y = Math.round((cy + Math.sin(a) * radius) / 2) * 2;
    if (prev) {
      let [px, py] = prev;
      while (px !== x || py !== y) {
        if (Math.abs(x - px) >= Math.abs(y - py)) px += Math.sign(x - px) * 2;
        else py += Math.sign(y - py) * 2;
        stampEven2(g, px, py, zEven, colFn, matKey);
      }
    }
    stampEven2(g, x, y, zEven, colFn, matKey);
    prev = [x, y];
  }
}

export function drawEvenOrthoRingZY(g, xEven, cy, cz, radius, colFn, matKey, segments = 96) {
  let prev = null;
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    const z = Math.round((cz + Math.cos(a) * radius) / 2) * 2;
    const y = Math.round((cy + Math.sin(a) * radius) / 2) * 2;
    if (prev) {
      let [pz, py] = prev;
      while (pz !== z || py !== y) {
        if (Math.abs(z - pz) >= Math.abs(y - py)) pz += Math.sign(z - pz) * 2;
        else py += Math.sign(y - py) * 2;
        stampEven2(g, xEven, py, pz, colFn, matKey);
      }
    }
    stampEven2(g, xEven, y, z, colFn, matKey);
    prev = [z, y];
  }
}

export function countGridOccupied(g) {
  let count = 0;
  const cells = g.cells;
  if (cells && typeof cells.length === 'number') {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
  }
  return count;
}

export function finishGuild(id, g, ctx = {}, extra = {}) {
  const beforeCount = countGridOccupied(g);
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countGridOccupied(g);
  const rawPruned = Math.max(0, pruneStats?.pruned ?? (beforeCount - afterCount));
  const handle = finish(id, g, ctx, {
    ...extra,
    pruneStats: { kept: pruneStats?.kept ?? afterCount, pruned: rawPruned },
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

/**
 * 1. `gld_adventurer_contract_war_table` (2.60m x 1.25m x 1.60m)
 * Oak-and-brass Adventurers Guild tactical map & bounty assignment table with raised
 * contour continent relief map, brass compass dividers, pinned wax-sealed parchment
 * bounty scrolls (2-vox proud), painted wooden campaign pawns & corner brass table lantern.
 * Occupied bounds: x = 4..107 (104 vox = 2.60m), y = 0..49 (50 vox = 1.25m), z = 4..67 (64 vox = 1.60m).
 */
export function buildAdventurerContractWarTable(ctx = {}) {
  const id = 'gld_adventurer_contract_war_table';
  const g = makeGuildGrid(112, 58, 72, [
    'timber', 'endgrain', 'ashlar', 'brass', 'iron', 'forged_metal',
    'plaster', 'fabric', 'silk', 'glaze', 'glass', 'emissive_rune',
  ]);
  const P = makeGuildPalettes();

  // 1. Heavy oak trestle bases shod in slate leveling pads & forged-iron shoes (y = 0..29)
  for (const tx of [22, 89]) {
    fillBox(g, tx - 4, 0, 10, tx + 4, 1, 61, P.slateXZ, 'ashlar');
    fillBox(g, tx - 4, 2, 11, tx + 4, 4, 60, P.walnutZY, 'timber');
    fillBox(g, tx - 5, 0, 10, tx + 5, 4, 14, P.ironDark, 'iron');
    fillBox(g, tx - 5, 0, 57, tx + 5, 4, 61, P.ironDark, 'iron');
    // Stepped plinth molding
    fillBox(g, tx - 4, 5, 17, tx + 4, 6, 54, P.darkOakZY, 'timber');
    // Twin fluted pedestal columns per trestle with brass ring collars
    for (const tz of [24, 47]) {
      fillBox(g, tx - 4, 7, tz - 4, tx + 4, 26, tz + 4, P.darkOakXY, 'timber');
      fillBox(g, tx - 5, 14, tz - 5, tx + 5, 15, tz + 5, P.brass, 'brass');
      fillBox(g, tx - 5, 22, tz - 5, tx + 5, 23, tz + 5, P.brassBright, 'brass');
      fillBox(g, tx - 4, 7, tz - 4, tx - 4, 26, tz - 4, P.walnutZY, 'timber');
      fillBox(g, tx + 4, 7, tz + 4, tx + 4, 26, tz + 4, P.walnutZY, 'timber');
    }
    // Lower mortise cross-bridge & arched upper bolster beam
    fillBox(g, tx - 3, 9, 28, tx + 3, 15, 43, P.walnutZY, 'timber');
    fillBox(g, tx - 4, 26, 12, tx + 4, 29, 59, P.walnutZY, 'timber');
    // Diagonal forged-iron knee braces linking bolsters outward toward apron
    drawBeam(g, [tx, 18, 22], [tx, 27, 13], 1.1, 1.1, P.forged, 'forged_metal');
    drawBeam(g, [tx, 18, 49], [tx, 27, 58], 1.1, 1.1, P.forged, 'forged_metal');
  }

  // Massive wedged central oak stretcher with contrasting endgrain tenon keys
  fillBox(g, 14, 10, 32, 97, 14, 39, P.oakXY, 'timber');
  fillBox(g, 13, 8, 34, 15, 16, 37, P.endgrainDark, 'endgrain');
  fillBox(g, 96, 8, 34, 98, 16, 37, P.endgrainDark, 'endgrain');
  fillBox(g, 52, 9, 31, 59, 15, 40, P.brassDark, 'brass');
  fillBox(g, 54, 10, 31, 57, 14, 40, P.brassBright, 'brass');

  // 2. Apron carcass + front & rear bounty-scroll drawers with brass pulls (y = 25..30)
  fillBox(g, 8, 25, 10, 103, 29, 61, P.walnutXY, 'timber');
  for (const dzFace of [62, 9]) {
    const pullZ = dzFace === 62 ? 63 : 8;
    for (const dx of [32, 56, 80]) {
      fillBox(g, dx - 9, 26, dzFace, dx + 9, 28, dzFace, P.oakXY, 'timber');
      fillBox(g, dx - 4, 26, pullZ, dx + 4, 27, pullZ, P.brass, 'brass');
      fillBox(g, dx - 2, 27, pullZ, dx + 2, 27, pullZ, P.brassBright, 'brass');
    }
  }

  // 3. Heavy bevelled oak tabletop (x = 4..107 = 2.60m, z = 4..67 = 1.60m, y = 30..33)
  fillBox(g, 5, 30, 5, 106, 30, 66, P.darkOakXZ, 'timber');
  fillBox(g, 4, 31, 4, 107, 33, 67, P.oakXZ, 'timber');
  fillBox(g, 4, 31, 4, 4, 33, 67, P.endgrainDark, 'endgrain');
  fillBox(g, 107, 31, 4, 107, 33, 67, P.endgrainDark, 'endgrain');
  // Recessed crimson-ochre cloth guild banner edging along table rim & short end overhangs
  fillBox(g, 10, 33, 8, 101, 33, 63, (x, y, z) => (
    x <= 11 || x >= 100 || z <= 9 || z >= 62 ? P.ochre(x, y, z) : P.crimson(x, y, z)
  ), 'fabric');
  // Short Morningstar royal-crimson cloth runners draped over front & rear rims
  for (const rz of [4, 67]) {
    fillBox(g, 38, 24, rz, 73, 33, rz, (x, y) => (
      y <= 25 || x <= 39 || x >= 72 ? P.goldTrim(x, y, rz) : P.crimsonDark(x, y, rz)
    ), 'silk');
    fillBox(g, 52, 27, rz, 59, 30, rz, P.goldTrim, 'brass');
  }
  // Ornate riveted brass corner gusset plates
  for (const [cx, sx] of [[4, 1], [107, -1]]) {
    for (const [cz, sz] of [[4, 1], [67, -1]]) {
      fillBox(g, cx, 31, cz, cx + sx * 7, 34, cz + sz * 2, P.brass, 'brass');
      fillBox(g, cx, 31, cz, cx + sx * 2, 34, cz + sz * 7, P.brass, 'brass');
      fillBox(g, cx + sx * 4, 34, cz + sz, cx + sx * 5, 34, cz + sz, P.ironDark, 'iron');
      fillBox(g, cx + sx, 34, cz + sz * 4, cx + sx, 34, cz + sz * 5, P.ironDark, 'iron');
    }
  }

  // Raised molded oak & brass map-frame bezel around the relief continent map (hollow interior!)
  fillBox(g, 16, 34, 12, 91, 35, 58, P.brassDark, 'brass');
  fillBox(g, 17, 34, 13, 90, 35, 57, P.darkOakXZ, 'timber');
  clearSafeBox(g, 18, 35, 14, 89, 35, 56);

  // 4. Raised contour continent relief map (x = 18..89, z = 14..56, sea y = 34, peaks y = 39)
  for (let z = 14; z <= 56; z += 1) {
    for (let x = 18; x <= 89; x += 1) {
      const u = (x - 18) / 71;
      const v = (z - 14) / 42;
      // Twin-continent fantasy realm contour height field
      const dWest = Math.hypot((u - 0.34) * 1.4, (v - 0.50) * 1.32) - 0.30 + Math.sin(u * 13) * 0.05 + Math.cos(v * 11) * 0.04;
      const dEast = Math.hypot((u - 0.72) * 1.55, (v - 0.44) * 1.28) - 0.25 + Math.cos(u * 15 + v * 6) * 0.04;
      const dNorth = Math.hypot((u - 0.55) * 2.0, (v - 0.20) * 2.4) - 0.20 + Math.sin(u * 18) * 0.03;
      const landDist = Math.min(dWest, dEast, dNorth);

      if (landDist > 0.02) {
        // Glazed cartographic ocean bed (zero static fluids!)
        const depthCol = landDist < 0.07 ? P.glazeSeaShallow : landDist < 0.14 ? P.glazeSeaMid : P.glazeSeaDeep;
        fillBox(g, x, 34, z, x, 34, z, depthCol, 'glaze');
        // Brass compass rose crosshair painted on southwest sea
        const cu = x - 26;
        const cv = z - 48;
        if ((Math.abs(cu) <= 4 && Math.abs(cv) <= 1) || (Math.abs(cv) <= 4 && Math.abs(cu) <= 1)) {
          setSafe(g, x, 34, z, (Math.abs(cu) + Math.abs(cv)) <= 2 ? P.brassBright : P.brass, 'brass');
        }
        continue;
      }

      // Sculpted stepped contour elevations (0..5 vox proud above sea bed)
      const elev = Math.max(0, -landDist);
      const ridgeNoise = Math.sin(u * 22 + v * 15) * 0.035 + Math.cos(u * 17 - v * 19) * 0.025;
      const hField = elev + ridgeNoise;
      const isPeakZone = (Math.abs(u - 0.31) < 0.10 && v > 0.26 && v < 0.58)
        || (Math.abs(u - 0.72) < 0.09 && v > 0.25 && v < 0.50);
      const topY = isPeakZone
        ? Math.min(39, 35 + Math.floor(hField * 18))
        : Math.min(37, 35 + Math.floor(hField * 8));

      for (let y = 34; y <= topY; y += 1) {
        if (y === 34) {
          setSafe(g, x, y, z, P.coastSand, 'plaster');
        } else if (y === 35) {
          setSafe(g, x, y, z, landDist > -0.04 ? P.coastSand : P.plainOchre, 'plaster');
        } else if (y === 36) {
          const isWood = (u > 0.60 && u < 0.79 && v > 0.36 && v < 0.60)
            || (u > 0.22 && u < 0.42 && v > 0.52 && v < 0.72);
          setSafe(g, x, y, z, isWood ? P.plainForest : P.plainSage, 'plaster');
        } else if (y <= 38) {
          setSafe(g, x, y, z, P.stoneMountain, 'ashlar');
        } else {
          setSafe(g, x, y, z, P.stoneSnow, 'plaster');
        }
      }
      // Dashed crimson royal trade road linking western & eastern strongholds
      if (Math.abs(z - (33 + Math.sin(u * 9) * 3)) < 1.1 && u > 0.32 && u < 0.70 && (Math.floor(x / 4) & 1) === 0) {
        setSafe(g, x, topY, z, P.crimsonBright, 'silk');
      }
    }
  }
  // Tiny sculpted fortress keeps marking Morningstar & Copperanvil capitals on map
  for (const [kx, kz, ky] of [[38, 36, 37], [69, 31, 38], [56, 22, 36]]) {
    fillBox(g, kx - 1, 35, kz - 1, kx + 1, ky + 1, kz + 1, P.stoneMountain, 'ashlar');
    fillBox(g, kx, ky + 2, kz, kx, ky + 2, kz, P.brassBright, 'brass');
  }

  // 5. Pinned wax-sealed parchment bounty scrolls (2-vox proud on tabletop & side apron!)
  function drawBountyScroll(x0, z0, w, d, waxX, waxZ) {
    fillBox(g, x0, 34, z0, x0 + w - 1, 35, z0 + d - 1, P.parchmentSheet, 'plaster');
    // Subtle dark ink heading lines across top edge (even Y=34 + top Y=35!)
    for (let z = z0 + 2; z <= z0 + d - 3; z += 3) {
      fillBox(g, x0 + 2, 35, z, x0 + w - 3, 35, z, P.darkOakXY, 'timber');
    }
    // Even-aligned 2x2 proud crimson wax seal & tiny brass tack pin surviving LOD1
    const wx = Math.floor(waxX / 2) * 2;
    const wz = Math.floor(waxZ / 2) * 2;
    fillBox(g, wx, 34, wz, wx + 1, 36, wz + 1, P.waxSealRed, 'silk');
    setSafe(g, wx, 36, wz, P.brassBright, 'brass');
  }
  drawBountyScroll(7, 42, 9, 14, 10, 52);
  drawBountyScroll(94, 44, 10, 14, 98, 54);
  // Two vertical posted bounty notices pinned proud onto the front & rear table aprons
  for (const [pz, pOut] of [[67, 68], [4, 3]]) {
    fillBox(g, 16, 25, pz, 25, 33, pz, P.parchmentSheet, 'plaster');
    fillBox(g, 17, 29, pz, 23, 30, pz, P.crimsonDark, 'silk');
    fillBox(g, 17, 26, pz, 24, 27, pz, P.darkOakXY, 'timber');
    fillBox(g, 20, 31, pz, 21, 32, pz, P.brassBright, 'brass');
    if (pOut >= 0 && pOut < g.dimZ) {
      fillBox(g, 19, 24, pz, 22, 24, pz, P.parchmentEdge, 'plaster');
    }
  }
  // Rolled spare bounty scrolls tied with crimson ribbon tucked at west edge
  drawCylinderZ(g, 10, 35, 14, 35, 2.0, P.parchment, 'plaster', P.endgrainDark, 'endgrain');
  fillBox(g, 8, 34, 23, 12, 37, 25, P.crimson, 'silk');
  drawCylinderZ(g, 14, 35, 14, 31, 1.6, P.parchment, 'plaster', P.parchmentEdge, 'plaster');
  fillBox(g, 12, 34, 21, 15, 36, 23, P.royalBlue, 'silk');

  // 6. Painted wooden campaign pawns (plump 2+ vox bases survive LOD1!)
  function drawPawn(cx, cz, baseY, colorFn) {
    fillBox(g, cx - 1, baseY, cz - 1, cx + 1, baseY, cz + 1, colorFn, 'silk');
    fillBox(g, cx - 1, baseY + 1, cz - 1, cx, baseY + 3, cz, colorFn, 'silk');
    fillBox(g, cx - 1, baseY + 4, cz - 1, cx + 1, baseY + 4, cz + 1, P.brassBright, 'brass');
    fillBox(g, cx - 1, baseY + 5, cz - 1, cx, baseY + 6, cz, colorFn, 'silk');
  }
  drawPawn(36, 38, 36, P.crimsonBright);
  drawPawn(42, 42, 36, P.crimson);
  drawPawn(48, 36, 35, P.ochre);
  drawPawn(64, 38, 35, P.royalBlue);
  drawPawn(74, 35, 37, P.royalBlue);
  drawPawn(56, 44, 35, P.velvetEmerald);
  // Tactical pinned steel dagger planted in northern mountain pass
  drawBeam(g, [44, 37, 26], [46, 43, 24], 0.9, 0.7, P.steelBright, 'forged_metal');
  fillBox(g, 43, 42, 23, 48, 43, 25, P.iron, 'iron');
  fillBox(g, 45, 44, 24, 46, 47, 24, P.crimsonDark, 'fabric');
  fillBox(g, 45, 47, 23, 46, 48, 25, P.brassBright, 'brass');

  // 7. Brass compass dividers resting on southern sea corner (even-aligned 2-vox legs!)
  fillBox(g, 74, 35, 48, 77, 36, 51, P.brassBright, 'brass');
  drawBeam(g, [75, 35, 49], [84, 35, 43], 0.85, 0.75, P.brass, 'brass');
  drawBeam(g, [75, 35, 49], [86, 35, 53], 0.85, 0.75, P.brass, 'brass');

  // 8. Corner brass table storm lantern (x = 97, z = 20, exact peak y = 49 = 1.25m!)
  const lX = 97;
  const lZ = 20;
  fillBox(g, lX - 4, 34, lZ - 4, lX + 4, 36, lZ + 4, P.brassDark, 'brass');
  fillBox(g, lX - 3, 37, lZ - 3, lX + 3, 37, lZ + 3, P.brassBright, 'brass');
  fillBox(g, lX - 2, 38, lZ - 2, lX + 2, 43, lZ + 2, P.flameOuter, 'emissive_rune');
  fillBox(g, lX - 1, 39, lZ - 1, lX + 1, 42, lZ + 1, P.flameCore, 'emissive_rune');
  for (const [ox, oz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
    fillBox(g, lX + ox, 38, lZ + oz, lX + ox, 43, lZ + oz, P.glassClear, 'glass');
  }
  for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    fillBox(g, lX + ox, 37, lZ + oz, lX + ox, 44, lZ + oz, P.brass, 'brass');
  }
  fillBox(g, lX - 4, 44, lZ - 4, lX + 4, 45, lZ + 4, P.brassBright, 'brass');
  fillBox(g, lX - 3, 46, lZ - 3, lX + 3, 47, lZ + 3, P.brass, 'brass');
  fillBox(g, lX - 1, 48, lZ - 1, lX + 1, 49, lZ + 1, P.brassBright, 'brass');

  return finishGuild(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 2. `gld_silver_spire_orrery_astrolabe` (1.80m x 2.50m x 1.80m)
 * Silver Spire Academy carved cream-marble octagonal pedestal supporting a gilded
 * brass celestial orrery with orthogonal 6-connected armillary rings, faceted
 * azure/amber glaze planetary orbs & glowing cerulean emissive_rune astral sun-core.
 * Occupied bounds: x = 4..75 (72 vox = 1.80m), y = 0..99 (100 vox = 2.50m), z = 4..75 (72 vox = 1.80m).
 */
export function buildSilverSpireOrreryAstrolabe(ctx = {}) {
  const id = 'gld_silver_spire_orrery_astrolabe';
  const g = makeGuildGrid(80, 108, 80, [
    'ashlar', 'plaster', 'stone', 'brass', 'iron',
    'glaze', 'glass', 'silk', 'emissive_rune',
  ]);
  const P = makeGuildPalettes();
  const cx = 39;
  const cz = 39;

  // 1. Grounded dark slate-marble octagonal plinth expanding to exact 72x72 (1.80m) footprint
  drawOctagonCap(g, cx, 0, cz, 35, P.slateXZ, 'stone');
  drawOctagonCap(g, cx, 1, cz, 35, P.slateXZ, 'stone');
  // Stepped cream-marble base moldings
  drawOctagonCap(g, cx, 2, cz, 32, P.marbleXZ, 'ashlar');
  drawOctagonCap(g, cx, 3, cz, 32, P.marbleVeined, 'ashlar');
  drawOctagonCap(g, cx, 4, cz, 28, P.marbleTrim, 'ashlar');
  drawOctagonCap(g, cx, 5, cz, 28, P.marbleXZ, 'ashlar');
  drawOctagonCap(g, cx, 6, cz, 23, P.brassDark, 'brass');
  drawOctagonCap(g, cx, 7, cz, 22, P.marbleVeined, 'ashlar');

  // Four corner pedestal astral marker bollards anchoring exact outer footprint corners
  for (const [bx, bz] of [[cx - 24, cz - 24], [cx + 24, cz - 24], [cx - 24, cz + 24], [cx + 24, cz + 24]]) {
    fillBox(g, bx - 3, 2, bz - 3, bx + 3, 4, bz + 3, P.marbleTrim, 'ashlar');
    fillBox(g, bx - 2, 5, bz - 2, bx + 2, 7, bz + 2, P.brass, 'brass');
    fillBox(g, bx - 1, 8, bz - 1, bx + 1, 9, bz + 1, P.astralOuter, 'emissive_rune');
  }

  // 2. Carved cream-marble octagonal shaft (y = 8..31) with recessed panels & brass corner ribs
  for (let y = 8; y <= 31; y += 1) {
    const r = y <= 11 || y >= 28 ? 19 : 17;
    const isZodiac = y >= 24 && y <= 27;
    drawOctagonCap(g, cx, y, cz, r, isZodiac ? P.glazeZodiac : P.marbleVeined, isZodiac ? 'glaze' : 'ashlar');
  }
  // Recessed cardinal arch plaques & velvet-blue Academy crest inlays on all 4 sides
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (dx !== 0) {
      const px = cx + dx * 17;
      fillBox(g, px, 12, cz - 6, px, 22, cz + 6, P.brass, 'brass');
      fillBox(g, px, 11, cz - 7, px, 23, cz - 7, P.labelCream, 'plaster');
      fillBox(g, px, 11, cz + 7, px, 23, cz + 7, P.labelCream, 'plaster');
      fillBox(g, px + dx, 13, cz - 4, px + dx, 21, cz + 4, P.royalBlue, 'silk');
      fillBox(g, px + dx, 16, cz - 2, px + dx, 18, cz + 2, P.astralCore, 'emissive_rune');
    } else {
      const pz = cz + dz * 17;
      fillBox(g, cx - 6, 12, pz, cx + 6, 22, pz, P.brass, 'brass');
      fillBox(g, cx - 7, 11, pz, cx - 7, 23, pz, P.labelCream, 'plaster');
      fillBox(g, cx + 7, 11, pz, cx + 7, 23, pz, P.labelCream, 'plaster');
      fillBox(g, cx - 4, 13, pz + dz, cx + 4, 21, pz + dz, P.royalBlue, 'silk');
      fillBox(g, cx - 2, 16, pz + dz, cx + 2, 18, pz + dz, P.astralCore, 'emissive_rune');
    }
  }
  // Gilded brass vertical corner flutes tying pedestal base to capital
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    fillBox(g, cx + sx * 12, 8, cz + sz * 12, cx + sx * 13, 31, cz + sz * 13, P.brass, 'brass');
  }

  // 3. Flaring octagonal cornice capital & engraved brass horizon compass dial (y = 32..38)
  drawOctagonCap(g, cx, 32, cz, 21, P.marbleTrim, 'ashlar');
  drawOctagonCap(g, cx, 33, cz, 21, P.marbleVeined, 'ashlar');
  drawOctagonCap(g, cx, 34, cz, 25, P.marbleXZ, 'ashlar');
  drawOctagonCap(g, cx, 35, cz, 26, P.marbleVeined, 'ashlar');
  drawOctagonCap(g, cx, 36, cz, 27, P.brassDark, 'brass');
  drawOctagonCap(g, cx, 37, cz, 26, P.brass, 'brass');
  drawOctagonCap(g, cx, 38, cz, 22, P.glazeCerulean, 'glaze');
  // Brass dial degree crosshair on top of capital
  fillBox(g, cx - 22, 38, cz - 1, cx + 22, 38, cz + 1, P.brassBright, 'brass');
  fillBox(g, cx - 1, 38, cz - 22, cx + 1, 38, cz + 22, P.brassBright, 'brass');

  // 4. Central brass & forged-iron planetary clockwork drive column (y = 38..69)
  drawCap(g, cx, 39, cz, 8.2, P.ironDark, 'iron');
  drawCap(g, cx, 40, cz, 7.6, P.brass, 'brass');
  // Exposed toothed iron escapement gear ring nestled inside pedestal top bowl
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    fillBox(
      g,
      Math.round(cx + Math.cos(a) * 9),
      39,
      Math.round(cz + Math.sin(a) * 9),
      Math.round(cx + Math.cos(a) * 10),
      41,
      Math.round(cz + Math.sin(a) * 10),
      P.iron,
      'iron'
    );
  }
  // Stepped central brass axis column (even 2x2 core from y = 39 to y = 96 so polar crowns never detach!)
  fillBox(g, cx - 1, 39, cz - 1, cx + 1, 61, cz + 1, P.brass, 'brass');
  drawCap(g, cx, 48, cz, 4.0, P.brassDark, 'brass');
  drawCap(g, cx, 49, cz, 4.4, P.brassBright, 'brass');
  drawCap(g, cx, 56, cz, 3.4, P.iron, 'iron');

  // 5. Four curved gilded-brass meridian support cradles rising to the outer horizon ring
  const ringY = 68;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const pStart = [cx + dx * 18, 37, cz + dz * 18];
    const pMid = [cx + dx * 32, 52, cz + dz * 32];
    const pEnd = [cx + dx * 33, ringY, cz + dz * 33];
    drawBeam(g, pStart, pMid, 1.8, 1.6, P.brass, 'brass');
    drawBeam(g, pMid, pEnd, 1.6, 1.6, P.brassBright, 'brass');
    // Decorative brass rivet collar clamped inside x/z = 4..75 (exact 1.80m footprint!)
    const colX = clamp(cx + dx * 33, 6, 73);
    const colZ = clamp(cz + dz * 33, 6, 73);
    fillBox(g, colX - 2, ringY - 1, colZ - 2, colX + 2, ringY + 2, colZ + 2, P.brassDark, 'brass');
  }

  // 6. Strictly even-aligned 2x2 6-connected armillary rings centered at (38, 68, 38)
  const rCX = 38;
  const rCY = 68;
  const rCZ = 38;
  // Grand outer horizontal ecliptic/horizon ring (reaching x = 4..74, z = 4..74)
  drawEvenOrthoRingXZ(g, rCX, rCY, rCZ, 33, P.brassBright, 'brass', 128);
  // Subtle cardinal compass nubs projecting to exact outer edges (x=4/75, z=4/75)
  fillBox(g, 4, rCY, rCZ - 1, 8, rCY + 1, rCZ + 2, P.brassBright, 'brass');
  fillBox(g, 71, rCY, rCZ - 1, 75, rCY + 1, rCZ + 2, P.brassBright, 'brass');
  fillBox(g, rCX - 1, rCY, 4, rCX + 2, rCY + 1, 8, P.brassBright, 'brass');
  fillBox(g, rCX - 1, rCY, 71, rCX + 2, rCY + 1, 75, P.brassBright, 'brass');

  // Outer vertical prime meridian ring (XY plane, radius 26 -> spans y = 42..94)
  drawEvenOrthoRingXY(g, rCX, rCY, rCZ, 26, P.brass, 'brass', 112);
  // Inner vertical colure ring (ZY plane, radius 22 -> spans y = 46..90)
  drawEvenOrthoRingZY(g, rCX, rCY, rCZ, 22, P.brassBright, 'brass', 96);
  // Equatorial inner brass band (XZ plane, radius 20)
  drawEvenOrthoRingXZ(g, rCX, rCY, rCZ, 20, P.brassDark, 'brass', 96);

  // Solid 2x2 orthogonal tie bridges locking EVERY ring rigidly into cardinal axis & central hub!
  fillBox(g, rCX - 34, rCY, rCZ, rCX + 34, rCY + 1, rCZ + 1, P.brass, 'brass');
  fillBox(g, rCX, rCY, rCZ - 34, rCX + 1, rCY + 1, rCZ + 34, P.brass, 'brass');
  fillBox(g, rCX, 39, rCZ, rCX + 1, 95, rCZ + 1, P.brass, 'brass');

  // Crown astrolabe finial peaking cleanly at y = 99 (exact 2.50m!)
  fillBox(g, rCX - 2, 94, rCZ - 2, rCX + 3, 95, rCZ + 3, P.brassDark, 'brass');
  fillBox(g, rCX - 1, 96, rCZ - 1, rCX + 2, 97, rCZ + 2, P.brassBright, 'brass');
  fillBox(g, rCX, 98, rCZ, rCX + 1, 99, rCZ + 1, P.astralCore, 'emissive_rune');

  // 7. Glowing cerulean emissive_rune astral sun-core held in brass polar prongs
  drawEllipsoid(g, rCX + 0.5, rCY + 0.5, rCZ + 0.5, 5.2, 5.2, 5.2, (x, y, z) => (
    Math.hypot(x - rCX - 0.5, y - rCY - 0.5, z - rCZ - 0.5) < 3.6 ? P.astralCore : P.astralOuter
  ), 'emissive_rune');
  // Delicate brass equatorial cradle bezel hugging the sun-core
  drawCap(g, rCX + 0.5, rCY - 5, rCZ + 0.5, 3.8, P.brassBright, 'brass');
  drawCap(g, rCX + 0.5, rCY + 6, rCZ + 0.5, 3.8, P.brassBright, 'brass');
  // Translucent faceted glass corona studs at 4 cardinal points around sun
  for (const [dx, dz] of [[6, 0], [-6, 0], [0, 6], [0, -6]]) {
    fillBox(g, rCX + dx, rCY, rCZ + dz, rCX + dx + 1, rCY + 1, rCZ + dz + 1, P.glassBlueTint, 'glass');
  }

  // 8. Faceted azure & amber glaze planetary orbs cantilevered on 2x2 brass gear-arms!
  const planets = [
    { armY: 50, ang: 0.35, dist: 14, orbY: 54, r: 2.6, col: P.labelCream, mat: 'plaster', ring: false },
    { armY: 54, ang: 2.05, dist: 19, orbY: 60, r: 3.6, col: P.glazeAzure, mat: 'glaze', ring: false },
    { armY: 58, ang: -1.15, dist: 24, orbY: 64, r: 4.1, col: P.glazeAmber, mat: 'glaze', ring: true },
    { armY: 46, ang: -2.45, dist: 16, orbY: 51, r: 3.1, col: P.glazeCrimson, mat: 'glaze', ring: false },
    { armY: 62, ang: 1.05, dist: 28, orbY: 69, r: 2.8, col: P.glazeCeladon, mat: 'glaze', ring: false },
  ];
  for (const pl of planets) {
    const px = Math.round(rCX + Math.cos(pl.ang) * pl.dist);
    const pz = Math.round(rCZ + Math.sin(pl.ang) * pl.dist);
    drawBeam(g, [rCX, pl.armY, rCZ], [px, pl.armY, pz], 1.1, 1.1, P.brass, 'brass');
    drawBeam(g, [px, pl.armY, pz], [px, pl.orbY, pz], 1.0, 1.0, P.brassBright, 'brass');
    drawEllipsoid(g, px, pl.orbY, pz, pl.r, pl.r, pl.r, pl.col, pl.mat);
    if (pl.ring) {
      drawEvenOrthoRingXZ(g, px, Math.floor(pl.orbY / 2) * 2, pz, pl.r + 2.4, P.brassBright, 'brass', 40);
      // Tie ring solidly into planet core
      fillBox(g, px - Math.ceil(pl.r + 2), pl.orbY, pz, px + Math.ceil(pl.r + 2), pl.orbY + 1, pz + 1, P.brassBright, 'brass');
    }
  }

  return finishGuild(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 3. `gld_copperanvil_master_blueprint_drafting_desk` (2.20m x 1.90m x 1.20m)
 * Dwarven sloped walnut-and-bronze master architect drafting desk with unrolled
 * indigo-cyan engineering blueprint sheet (2-vox crisp white drafting lines), brass
 * T-square & calipers, miniature bronze gear-assembly model, stacked copper scroll
 * tubes & articulated brass work-lamp (emissive_rune).
 * Occupied bounds: x = 4..91 (88 vox = 2.20m), y = 0..75 (76 vox = 1.90m), z = 4..51 (48 vox = 1.20m).
 */
export function buildCopperanvilMasterBlueprintDraftingDesk(ctx = {}) {
  const id = 'gld_copperanvil_master_blueprint_drafting_desk';
  const g = makeGuildGrid(96, 84, 56, [
    'timber', 'endgrain', 'ashlar', 'brass', 'iron', 'forged_metal',
    'plaster', 'glaze', 'glass', 'emissive_rune',
  ]);
  const P = makeGuildPalettes();

  // 1. Grounded slate-basalt leveling shoes (y = 0..1)
  fillBox(g, 4, 0, 4, 31, 1, 46, P.slateXZ, 'ashlar');
  fillBox(g, 74, 0, 4, 91, 1, 46, P.slateXZ, 'ashlar');
  fillBox(g, 31, 0, 4, 74, 1, 16, P.slateXZ, 'ashlar');

  // 2. Left flat-file architect blueprint drawer bank (x = 5..30, y = 2..36, z = 5..45)
  fillBox(g, 5, 2, 5, 30, 35, 44, (x, y, z) => (
    x <= 6 || x >= 29 ? P.walnutZY(x, y, z) : P.walnutXY(x, y, z)
  ), 'timber');
  // Five slim wide blueprint drawers with bronze frame trim & brass cup-pulls
  for (let i = 0; i < 5; i += 1) {
    const dy = 5 + i * 6;
    fillBox(g, 7, dy, 44, 28, dy + 4, 45, P.darkOakXY, 'timber');
    fillBox(g, 8, dy + 1, 45, 27, dy + 3, 45, P.oakXY, 'timber');
    fillBox(g, 15, dy + 1, 46, 20, dy + 3, 46, P.brass, 'brass');
    fillBox(g, 16, dy + 2, 46, 19, dy + 2, 46, P.labelCream, 'plaster');
  }
  // Ornate stepped bronze dwarven geometric key-fret panel on left exterior cheek
  fillBox(g, 4, 6, 9, 4, 32, 40, P.bronzeDark, 'brass');
  fillBox(g, 4, 10, 14, 4, 28, 35, P.walnutZY, 'timber');
  fillBox(g, 4, 14, 19, 4, 24, 30, P.bronzeBright, 'brass');
  fillBox(g, 4, 17, 22, 4, 21, 27, P.walnutZY, 'timber');

  // 3. Right heavy walnut-and-bronze trestle pedestal leg (x = 75..90, y = 2..35, z = 5..45)
  fillBox(g, 75, 2, 5, 90, 35, 44, P.walnutZY, 'timber');
  fillBox(g, 91, 6, 9, 91, 32, 40, P.bronzeDark, 'brass');
  fillBox(g, 91, 10, 14, 91, 28, 35, P.walnutZY, 'timber');
  fillBox(g, 91, 14, 19, 91, 24, 30, P.bronzeBright, 'brass');
  // Rear panelled modesty wall & dwarven bronze iron-strap bracing
  fillBox(g, 30, 2, 5, 75, 35, 9, P.walnutXY, 'timber');
  for (let x = 34; x <= 70; x += 6) {
    fillBox(g, x, 4, 4, x + 3, 34, 4, P.darkOakXY, 'timber');
  }
  fillBox(g, 30, 8, 9, 75, 11, 12, P.bronzeDark, 'brass');

  // Tucked-in dwarven pegged oak drafting stool grounded cleanly inside kneehole (z = 31..51 = 1.20m max!)
  const stX = 52;
  const stZ = 41;
  for (const [lx, lz] of [[stX - 6, stZ - 5], [stX + 6, stZ - 5], [stX - 6, stZ + 5], [stX + 6, stZ + 5]]) {
    fillBox(g, lx - 1, 0, lz - 1, lx + 1, 1, lz + 1, P.ironDark, 'iron');
    fillBox(g, lx - 1, 2, lz - 1, lx + 1, 19, lz + 1, P.darkOakZY, 'timber');
  }
  fillBox(g, stX - 6, 7, stZ - 5, stX + 6, 8, stZ - 4, P.oakXY, 'timber');
  fillBox(g, stX - 6, 7, stZ + 4, stX + 6, 8, stZ + 5, P.oakXY, 'timber');
  fillBox(g, stX - 6, 7, stZ - 5, stX - 5, 8, stZ + 5, P.oakZY, 'timber');
  fillBox(g, stX + 5, 7, stZ - 5, stX + 6, 8, stZ + 5, P.oakZY, 'timber');
  // Thick round beveled oak seat + brass rim rivets
  drawCap(g, stX, 20, stZ, 8.8, P.oakXZ, 'timber');
  drawCap(g, stX, 21, stZ, 9.2, P.oakXZ, 'timber');
  drawCap(g, stX, 22, stZ, 8.4, P.endgrain, 'endgrain');

  // 4. Flat desk surround & sloped master architect drafting board (x = 4..91, z = 4..50)
  // Flat right desk platform for miniature gear model & calipers (x = 64..91, y = 34..37)
  fillBox(g, 64, 34, 4, 91, 37, 48, P.walnutXZ, 'timber');
  fillBox(g, 64, 37, 48, 91, 37, 48, P.bronze, 'brass');
  fillBox(g, 4, 34, 4, 64, 36, 18, P.walnutXZ, 'timber');

  // Sloped walnut drafting board rising smoothly from front z = 49 (y = 33) to rear z = 19 (y = 43)
  const boardSlopeY = (z) => Math.round(33 + ((49 - z) / 30) * 10);
  for (let z = 19; z <= 49; z += 1) {
    const sy = boardSlopeY(z);
    fillBox(g, 4, Math.min(35, sy - 2), z, 65, sy, z, P.oakXZ, 'timber');
    // Bronze bevelled side edge molding
    fillBox(g, 4, sy - 1, z, 5, sy + 1, z, P.bronze, 'brass');
    fillBox(g, 64, sy - 1, z, 65, sy + 1, z, P.bronze, 'brass');
  }
  // Front lower pencil-catching brass lip rail (z = 49..51 -> exact 1.20m depth!)
  fillBox(g, 4, 32, 49, 65, 34, 51, P.bronzeDark, 'brass');
  fillBox(g, 4, 35, 49, 65, 35, 50, P.brassBright, 'brass');
  // Visible brass quadrant tilt-ratchet struts under sloped board
  for (const qx of [9, 61]) {
    fillBox(g, qx, 34, 21, qx + 1, 41, 23, P.brass, 'brass');
    drawBeam(g, [qx, 34, 35], [qx, 39, 24], 0.9, 0.9, P.brassBright, 'brass');
  }

  // 5. Unrolled indigo-cyan engineering blueprint sheet (2-vox crisp white drafting lines!)
  for (let z = 22; z <= 46; z += 1) {
    const sy = boardSlopeY(z) + 1;
    for (let x = 11; x <= 57; x += 1) {
      const u = x - 11; // 0..46
      const v = z - 22; // 0..24
      // Outer crisp white border line (2-vox thick!)
      const isBorder = u <= 1 || u >= 45 || v <= 1 || v >= 23;
      // Right-hand engineering title block frame
      const isTitleBlock = u >= 33 && v >= 16 && (u <= 34 || v <= 17 || v === 20);
      // Left-hand architectural domed gear elevation circle + crosshairs
      const cd = Math.hypot(u - 13, v - 12);
      const isCircle = (cd >= 6.4 && cd <= 8.3) || (cd >= 2.2 && cd <= 3.4);
      const isCross = (Math.abs(u - 13) <= 0.8 && v >= 3 && v <= 21) || (Math.abs(v - 12) <= 0.8 && u >= 4 && u <= 22);
      // Center-right stepped fortress blueprint section drawing
      const isPlan = (u >= 25 && u <= 41 && (v === 5 || v === 6 || v === 12 || v === 13))
        || (v >= 5 && v <= 13 && (u === 25 || u === 26 || u === 32 || u === 33 || u === 40 || u === 41));
      const isLine = isBorder || isTitleBlock || isCircle || isCross || isPlan;

      const col = isLine ? P.blueprintLine : P.glazeBlueprint;
      const mat = isLine ? 'plaster' : 'glaze';
      // Paint BOTH sy and sy-1 (wait, keep board underside oak, stamp 2-vox sheet thickness proud!)
      setSafe(g, x, sy, z, col, mat);
      setSafe(g, x, sy + 1, z, col, mat);
    }
  }
  // Rolled blueprint cylinders pinned at top & bottom corners + brass corner weights
  for (const rz of [21, 47]) {
    const sy = boardSlopeY(rz) + 1;
    drawCylinderX(g, 9, 59, sy + 1, rz, 1.8, P.glazeBlueprint, 'glaze', P.blueprintLine, 'plaster');
    fillBox(g, 13, sy, rz - 1, 15, sy + 3, rz + 1, P.brassBright, 'brass');
    fillBox(g, 53, sy, rz - 1, 55, sy + 3, rz + 1, P.brassBright, 'brass');
  }

  // 6. Proud brass T-square hooked cleanly across the blueprint left edge
  const tsX = 6;
  const tsZ = 34;
  const tsY = boardSlopeY(tsZ) + 3;
  fillBox(g, tsX, tsY - 1, tsZ - 5, tsX + 2, tsY, tsZ + 5, P.brassDark, 'brass');
  for (let x = tsX + 2; x <= 44; x += 1) {
    setSafe(g, x, tsY, tsZ, P.brassBright, 'brass');
    setSafe(g, x, tsY, tsZ + 1, P.brassBright, 'brass');
    setSafe(g, x, tsY - 1, tsZ, P.brass, 'brass');
    setSafe(g, x, tsY - 1, tsZ + 1, P.brass, 'brass');
  }

  // 7. Miniature bronze gear-assembly model on flat right desk deck (x = 70..87, z = 24..42)
  fillBox(g, 69, 38, 25, 88, 39, 43, P.ironDark, 'iron');
  fillBox(g, 70, 39, 26, 87, 39, 42, P.forged, 'forged_metal');
  // Twin upright iron axle standards
  fillBox(g, 72, 40, 30, 74, 52, 34, P.iron, 'iron');
  fillBox(g, 83, 40, 30, 85, 49, 34, P.iron, 'iron');
  // Large vertical toothed bronze gear (even-aligned teeth anchored tightly onto r=4.3 wheel!)
  drawCylinderZ(g, 73, 48, 34, 37, 4.3, P.bronze, 'brass', P.brassBright, 'brass');
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const tx = Math.round(73 + Math.cos(a) * 4.5);
    const ty = Math.round(48 + Math.sin(a) * 4.5);
    fillBox(g, tx, ty, 35, tx + 1, ty + 1, 36, P.bronzeBright, 'brass');
    // Bridge each tooth radially straight into wheel core for guaranteed 6-connectivity
    drawBeam(g, [73, 48, 35], [tx, ty, 35], 0.85, 0.85, P.bronzeBright, 'brass');
  }
  drawCylinderZ(g, 73, 48, 33, 38, 2.0, P.brassBright, 'brass', P.brassBright, 'brass');
  drawCylinderZ(g, 73, 48, 33, 38, 1.0, P.ironDark, 'iron', P.ironDark, 'iron');
  // Smaller meshing vertical gear right beside it
  drawCylinderZ(g, 83, 45, 34, 37, 3.2, P.brass, 'brass', P.bronzeBright, 'brass');
  drawCylinderZ(g, 83, 45, 33, 38, 1.4, P.steelBright, 'forged_metal', P.ironDark, 'iron');
  fillBox(g, 76, 46, 35, 81, 47, 36, P.bronzeBright, 'brass');
  // Steel architect calipers resting on front right corner
  drawBeam(g, [71, 38, 46], [80, 38, 44], 0.75, 0.65, P.steelBright, 'forged_metal');
  drawBeam(g, [71, 38, 46], [82, 38, 48], 0.75, 0.65, P.brassBright, 'brass');

  // 8. Raised rear hutch shelf gallery (y = 38..62, z = 4..18) + stacked copper scroll tubes
  fillBox(g, 5, 38, 5, 90, 61, 8, P.walnutXY, 'timber');
  // Ornate rear beadboard stiles, horizontal bronze strap & corner brackets for rich Back 3/4 view!
  for (let x = 9; x <= 84; x += 6) {
    fillBox(g, x, 38, 4, x + 3, 60, 4, P.darkOakXY, 'timber');
  }
  fillBox(g, 5, 49, 4, 90, 50, 4, P.bronzeDark, 'brass');
  for (const bx of [6, 46, 86]) {
    fillBox(g, bx, 48, 4, bx + 3, 51, 4, P.brassBright, 'brass');
  }
  fillBox(g, 5, 38, 4, 8, 60, 4, P.ironDark, 'iron');
  fillBox(g, 87, 38, 4, 90, 60, 4, P.ironDark, 'iron');
  for (const hx of [5, 31, 61, 87]) {
    fillBox(g, hx, 38, 5, hx + 3, 61, 18, P.darkOakZY, 'timber');
  }
  fillBox(g, 5, 49, 5, 90, 50, 18, P.oakXZ, 'timber');
  fillBox(g, 4, 60, 4, 91, 62, 19, P.walnutXZ, 'timber');
  fillBox(g, 4, 62, 19, 91, 62, 19, P.bronzeBright, 'brass');
  fillBox(g, 4, 62, 4, 91, 62, 4, P.bronze, 'brass');

  // Stacked cylindrical copper-bronze scroll tubes in left & center hutch cubbies
  const tubeSets = [
    { x0: 11, x1: 29, y: 40, z: 12 },
    { x0: 11, x1: 29, y: 40, z: 16 },
    { x0: 13, x1: 29, y: 44, z: 14 },
    { x0: 11, x1: 29, y: 53, z: 12 },
    { x0: 11, x1: 29, y: 53, z: 16 },
    { x0: 12, x1: 29, y: 57, z: 14 },
  ];
  for (const ts of tubeSets) {
    drawCylinderX(g, ts.x0, ts.x1, ts.y, ts.z, 1.8, P.copperTube, 'brass', P.parchmentSheet, 'plaster');
    fillBox(g, ts.x0 + 2, ts.y - 2, ts.z - 2, ts.x0 + 3, ts.y + 2, ts.z + 2, P.brassBright, 'brass');
  }
  // Inkwells & glazed draughtsman jars inside center & right hutch bays
  fillBox(g, 38, 51, 11, 43, 56, 16, P.glazeCobalt, 'glaze');
  fillBox(g, 39, 57, 12, 42, 58, 15, P.cork, 'endgrain');
  fillBox(g, 48, 51, 11, 53, 57, 16, P.glazeAmber, 'glaze');
  fillBox(g, 49, 58, 12, 52, 59, 15, P.brassBright, 'brass');
  // Standing rolled master scrolls in right bay
  for (const sx of [68, 74, 80]) {
    fillBox(g, sx, 38, 11, sx + 3, 47, 14, P.copperTubeBright, 'brass');
    fillBox(g, sx + 1, 46, 12, sx + 2, 49, 13, P.parchmentSheet, 'plaster');
  }

  // Carved dwarven brass anvil/mountain crest plaque above hutch center
  fillBox(g, 41, 63, 7, 52, 69, 10, P.walnutXY, 'timber');
  fillBox(g, 43, 64, 10, 50, 68, 11, P.bronzeBright, 'brass');
  fillBox(g, 45, 65, 11, 48, 67, 11, P.ironDark, 'iron');

  // 9. Articulated brass drafting work-lamp arcing over blueprint (peak y = 75 = exact 1.90m!)
  const lBaseX = 34;
  const lBaseZ = 14;
  fillBox(g, lBaseX - 3, 63, lBaseZ - 3, lBaseX + 3, 65, lBaseZ + 3, P.bronzeDark, 'brass');
  // Articulated lower & upper double-link brass arms rising to y = 75 then angling over sheet
  drawBeam(g, [lBaseX, 65, lBaseZ], [lBaseX - 1, 74, lBaseZ + 6], 1.25, 1.15, P.brass, 'brass');
  fillBox(g, lBaseX - 2, 72, lBaseZ + 5, lBaseX + 1, 75, lBaseZ + 8, P.brassBright, 'brass');
  drawBeam(g, [lBaseX - 1, 74, lBaseZ + 7], [lBaseX + 1, 70, lBaseZ + 19], 1.15, 1.05, P.brass, 'brass');
  fillBox(g, lBaseX - 1, 68, lBaseZ + 17, lBaseX + 3, 71, lBaseZ + 21, P.brassBright, 'brass');
  // Conical riveted copper-brass lampshade + translucent glass lens & glowing warm bulb
  const shX = lBaseX + 1;
  const shZ = lBaseZ + 19;
  drawCap(g, shX, 67, shZ, 3.2, P.copperTubeDark, 'brass');
  drawCap(g, shX, 66, shZ, 4.5, P.copperTube, 'brass');
  drawCap(g, shX, 65, shZ, 5.4, P.copperTubeBright, 'brass');
  drawCap(g, shX, 64, shZ, 4.8, P.glassAmberTint, 'glass');
  fillBox(g, shX - 1, 62, shZ - 1, shX + 1, 64, shZ + 1, P.flameCore, 'emissive_rune');
  fillBox(g, shX - 2, 63, shZ - 2, shX + 2, 63, shZ + 2, P.flameOuter, 'emissive_rune');

  return finishGuild(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

export const GUILD_INTERIOR_A_BUILDERS = Object.freeze({
  gld_adventurer_contract_war_table: buildAdventurerContractWarTable,
  gld_silver_spire_orrery_astrolabe: buildSilverSpireOrreryAstrolabe,
  gld_copperanvil_master_blueprint_drafting_desk: buildCopperanvilMasterBlueprintDraftingDesk,
});
