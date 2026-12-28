/**
 * @file src/content/packs/relics_artifacts/treasure_hoards_and_vault_props/hoardsA.js
 * Shared pure-JS micro-voxel sculpting primitives, semantic palettes, and
 * treasure hoards 1-3 (`vs = 0.03m`):
 *   1. trs_dragon_lair_gold_hoard_mound    (96 x 56 x 88 -> 2.88 x 1.68 x 2.64m)
 *   2. trs_royal_crown_vault_display_case  (64 x 76 x 52 -> 1.92 x 2.28 x 1.56m)
 *   3. trs_pirate_cove_overflowing_booty_pile (88 x 52 x 72 -> 2.64 x 1.56 x 2.16m)
 *
 * Pure JS, zero external engine imports, zero untagged matte fallbacks,
 * zero static fluids, smooth flat/horizontal glass tinting (no 3D checkerboard),
 * strictly 6-connected and grounded minY === 0 at both LOD0 and LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.03;

export const CANONICAL_TRS_MATERIALS = Object.freeze(new Set([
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

export function hash2(x, z, seed = 43) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 89) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

export function shadeHex(hex, factor) {
  const r = clamp(Math.round(((hex >> 16) & 255) * factor), 0, 0xf0);
  const g = clamp(Math.round(((hex >> 8) & 255) * factor), 0, 0xf0);
  const b = clamp(Math.round((hex & 255) * factor), 0, 0xf0);
  return (r << 16) | (g << 8) | b;
}

export function makeTrsGrid(dimX, dimY, dimZ, materialKeys, voxelSizeMeters = VOXEL_SIZE) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_treasure_hoards_and_vault_props`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_TRS_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_treasure_hoards_and_vault_props`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

export function finishTrs(id, g, ctx = {}, extra = {}) {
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
  }
  return handle;
}

/**
 * Shared palette library for treasure hoards, royal treasury cases, and vault props.
 * Every RGB channel stays <= 0xf0 (240) to prevent vertex shading byte overflow.
 * Glass panes use smooth flat/horizontal tinting (never 3D checkerboard moire).
 */
export function makeTrsPalettes() {
  return {
    // Gold, gilded brass, antique bullion & aged bronze (canonical 'brass')
    goldCoin: (x, y, z) => {
      const cluster = hash2(x >> 1, z >> 1, 13);
      const ridge = (x * 0.27 + z * 0.19 + y * 0.45);
      const gleam = Math.sin(ridge) * 0.5 + 0.5;
      if (cluster > 0.82 && gleam > 0.55) return 0xecd05c;
      if (cluster > 0.56) return 0xdfb238;
      if (cluster > 0.28) return 0xc89328;
      return 0xa6761c;
    },
    goldBullion: (x, y, z) => {
      const v = (hash2(x >> 1, y >> 1, 29) - 0.5) * 0.08;
      return shadeHex(((y & 1) === 0 ? 0xe0b63e : 0xe8c652), 1.0 + v);
    },
    goldBright: paint('metal', 0xe6c352, { variance: 0.05 }),
    brassTrim: paint('metal', 0xd19f34, { variance: 0.06 }),
    brassAntique: paint('metal', 0x9b7022, { variance: 0.07 }),
    bronzeCast: paint('metal', 0xb67638, { variance: 0.07 }),
    bronzeDark: paint('metal', 0x7d4c20, { variance: 0.07 }),

    // Mithril, polished silver, forged blade steel & dark iron
    mithrilBar: (x, y, z) => {
      const band = Math.sin(x * 0.35 + y * 0.25 + z * 0.35) * 0.5 + 0.5;
      const c = hash2(x >> 1, z >> 1, 71);
      if (band > 0.68 && c > 0.4) return 0xd2e6f0;
      if (c > 0.52) return 0xaed2ec;
      return 0x86b2d6;
    },
    mithrilEdge: paint('metal', 0xdcebf0, { variance: 0.04 }),
    silverTarnish: paint('metal', 0xa8b4c0, { variance: 0.08 }),
    silverBright: paint('metal', 0xcad6e2, { variance: 0.05 }),
    bladeEdge: paint('metal', 0xc2ccd6, { variance: 0.05 }),
    forgedBlade: paint('metal', 0x626c78, { variance: 0.07 }),
    forgedFuller: paint('metal', 0x414854, { variance: 0.06 }),
    ironBand: paint('metal', 0x2c323a, { variance: 0.07 }),
    ironRivet: paint('metal', 0x4c5460, { variance: 0.06 }),

    // Stone, basalt, obsidian, veined royal marble & dressed granite
    cinderBasaltXY: paint('ashlar', 0x302e34, { plane: 'xy', courseH: 4, blockW: 7, mortar: false, variance: 0.09 }),
    cinderBasaltXZ: paint('ashlar', 0x39353b, { plane: 'xz', blockW: 6, blockD: 6, mortar: false, variance: 0.1 }),
    cinderScorch: (x, y, z) => {
      const n = hash2(x >> 1, z >> 1, 41);
      if (n > 0.85) return 0x4e423e;
      if (n > 0.55) return 0x2d292d;
      return 0x211e22;
    },
    obsidianXY: paint('ashlar', 0x1d1c2b, { plane: 'xy', courseH: 5, blockW: 7, mortar: false, variance: 0.08 }),
    obsidianZY: paint('ashlar', 0x181726, { plane: 'zy', courseH: 5, blockD: 7, mortar: false, variance: 0.08 }),
    obsidianXZ: paint('ashlar', 0x222133, { plane: 'xz', blockW: 6, blockD: 6, mortar: false, variance: 0.08 }),
    obsidianLip: paint('ashlar', 0x323048, { plane: 'xy', courseH: 3, blockW: 5, mortar: false, variance: 0.06 }),
    graniteXY: paint('ashlar', 0x585c66, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    graniteZY: paint('ashlar', 0x4d515a, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.08 }),
    graniteXZ: paint('ashlar', 0x626772, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    slateDark: paint('ashlar', 0x2d323b, { plane: 'xy', courseH: 3, blockW: 6, mortar: false, variance: 0.06 }),
    slateTop: paint('ashlar', 0x363b45, { plane: 'xz', blockW: 6, blockD: 6, mortar: false, variance: 0.06 }),
    marbleVeined: (x, y, z) => {
      const vein = Math.abs(Math.sin(x * 0.21 + y * 0.16 + Math.cos(z * 0.19) * 1.4));
      if (vein > 0.92) return 0xa89f90;
      const b = (Math.floor(x / 6) + Math.floor(y / 6) + Math.floor(z / 6)) & 1;
      return b === 0 ? 0xe0d8c8 : 0xd3cab6;
    },
    marbleTrim: paint('ashlar', 0xc2b8a4, { plane: 'xy', courseH: 4, blockW: 8, mortar: false, variance: 0.05 }),
    marblePlinth: paint('ashlar', 0xb0a694, { plane: 'xz', blockW: 8, blockD: 8, mortar: false, variance: 0.06 }),

    // Timber & shipwreck oak
    oakShipXY: paint('timber', 0x5c422c, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakShipZY: paint('timber', 0x503824, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakShipXZ: paint('timber', 0x6a4e35, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakDriftXZ: paint('timber', 0x726452, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.09 }),
    oakDriftXY: paint('timber', 0x625544, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakDark: paint('timber', 0x3b2819, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.07 }),
    oakPalletXY: paint('timber', 0x6b472a, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    oakPalletXZ: paint('timber', 0x785130, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.08 }),

    // Coastal sand, rope thatch, parchment plaster, leather fur
    coastalSand: (x, y, z) => {
      const ripple = Math.sin(z * 0.42 + Math.sin(x * 0.14) * 1.3) * 0.5 + 0.5;
      if (y <= 1) return ripple > 0.5 ? 0xa68e66 : 0x967e58;
      if (ripple > 0.65) return 0xdfc99a;
      if (ripple > 0.3) return 0xcfb684;
      return 0xbe9f6c;
    },
    ropeHemp: paint('thatch', 0xb6965c, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.08 }),
    ropeDark: paint('thatch', 0x8a6f40, { plane: 'zy', courseH: 2, blockW: 3, variance: 0.08 }),
    parchment: paint('plaster', 0xe2d2aa, { plane: 'xz', variance: 0.05 }),
    parchmentEdge: paint('plaster', 0xbfa87a, { plane: 'xz', variance: 0.06 }),
    chartInk: 0x38281c,
    chartMark: 0xb82c2c,
    leatherGrip: paint('fur', 0x4b2a19, { variance: 0.08 }),
    leatherPouch: paint('fur', 0x6e4326, { variance: 0.08 }),
    leatherPad: paint('fur', 0x542c1c, { variance: 0.07 }),

    // Royal & vault silks / velvet (all RGB <= 0xf0)
    velvetCrimson: paint('silk', 0x8f1c2a, { variance: 0.06 }),
    velvetCrimsonBright: paint('silk', 0xb82838, { variance: 0.05 }),
    velvetNavy: paint('silk', 0x1e3264, { variance: 0.06 }),
    velvetPlum: paint('silk', 0x4f226a, { variance: 0.06 }),
    velvetIndigo: paint('silk', 0x29255c, { variance: 0.06 }),
    waxSeal: 0xb02226,

    // Smooth faceted gemstones (canonical 'glaze' — rich glossy highlights without noisy chaos)
    ruby: (x, y, z) => (y % 2 === 0 ? 0xd82840 : 0xa8162c),
    emerald: (x, y, z) => (y % 2 === 0 ? 0x28c474 : 0x188c50),
    sapphire: (x, y, z) => (y % 2 === 0 ? 0x3070e0 : 0x1e4ea8),
    amethyst: (x, y, z) => (y % 2 === 0 ? 0xa04ae0 : 0x722ca8),
    citrine: (x, y, z) => (y % 2 === 0 ? 0xe8b634 : 0xc6881c),
    pearl: (x, y, z) => (y % 2 === 0 ? 0xe6e2d6 : 0xd0cbbd),

    // Smooth horizontal/flat glass tinting (ZERO 3D checkerboard!)
    glassClear: (_x, y) => (y >= 54 ? 0xd8ecf0 : 0xcce4ec),
    glassSkyFlat: (_x, y) => (y >= 50 ? 0xd4e8f0 : 0xbcd8e6),
    glassLanternWarm: (_x, y) => (y % 6 === 0 ? 0xe8d8b2 : 0xd8c290),
    glassVioletSheen: () => 0xc6a0ec,

    // Emissive runes, seals, vault lantern & astral crystal heart (RGB <= 0xf0)
    ceruleanCore: (_x, y) => (y % 3 === 0 ? 0xc4f0f0 : 0x6cd8f0),
    ceruleanRim: (_x, y) => (y % 2 === 0 ? 0x30a8f0 : 0x1c7cd8),
    amberFlame: (_x, y) => (y % 2 === 0 ? 0xf0cf5a : 0xee9420),
    emberRune: (_x, y) => (y % 2 === 0 ? 0xf0a838 : 0xe85a20),
    astralCrystal: (x, y, z, t = 0.5) => {
      // Smooth vertical violet -> magenta -> cyan prism gradient with subtle facet sheen
      const angle = Math.atan2(z - 30, x - 30);
      const facet = Math.floor(((angle + Math.PI) / (Math.PI * 2)) * 6) & 1;
      const u = clamp(t, 0, 1);
      const base = u < 0.42
        ? [lerp(0x64, 0x9c, u / 0.42), lerp(0x28, 0x48, u / 0.42), lerp(0xc8, 0xec, u / 0.42)]
        : u < 0.72
          ? [lerp(0x9c, 0x38, (u - 0.42) / 0.30), lerp(0x48, 0xc8, (u - 0.42) / 0.30), lerp(0xec, 0xf0, (u - 0.42) / 0.30)]
          : [lerp(0x38, 0x94, (u - 0.72) / 0.28), lerp(0xc8, 0xec, (u - 0.72) / 0.28), lerp(0xf0, 0xf0, (u - 0.72) / 0.28)];
      const boost = facet === 0 ? 1.0 : 0.84;
      const r = clamp(Math.round(base[0] * boost), 0, 0xf0);
      const g = clamp(Math.round(base[1] * boost), 0, 0xf0);
      const b = clamp(Math.round(base[2] * boost), 0, 0xf0);
      return (r << 16) | (g << 8) | b;
    },
    astralRingGlow: (_x, y) => (y % 2 === 0 ? 0x62d6f0 : 0x9a5ef0),
  };
}

export function setSafe(g, x, y, z, col, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalCol(col, ix, iy, iz), matKey);
  }
}

export function boxSafe(g, x0, y0, z0, x1, y1, z1, col, matKey) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalCol(col, x, y, z), matKey);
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
  if (ax <= bx && ay <= by && az <= bz) {
    g.clearBox(ax, ay, az, bx, by, bz);
  }
}

export function drawBeam6(g, p0, p1, r0, r1, col, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(maxSpan * 2.4));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];
    if (prev && r < 1.35) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        setSafe(g, px, py, pz, (ax, ay, az) => evalCol(col, ax, ay, az, t), matKey);
      }
    }
    const ir = Math.ceil(r + 0.3);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.15) {
            setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (ax, ay, az) => evalCol(col, ax, ay, az, t), matKey);
          }
        }
      }
    }
    prev = cur;
  }
}

export function drawCylinderY(g, cx, y0, y1, cz, r0, r1, col, matKey) {
  const ay = Math.round(Math.min(y0, y1));
  const by = Math.round(Math.max(y0, y1));
  const span = Math.max(1, by - ay);
  for (let y = ay; y <= by; y += 1) {
    const r = lerp(r0, r1, (y - ay) / span);
    const ir = Math.ceil(r + 0.4);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.12) {
          setSafe(g, cx + dx, y, cz + dz, col, matKey);
        }
      }
    }
  }
}

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, col, matKey) {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const d = (dx * dx) / Math.max(0.25, rx * rx) +
          (dy * dy) / Math.max(0.25, ry * ry) +
          (dz * dz) / Math.max(0.25, rz * rz);
        if (d <= 1.0) {
          setSafe(g, cx + dx, cy + dy, cz + dz, col, matKey);
        }
      }
    }
  }
}

export function drawOctaGem(g, cx, cy, cz, rx, ry, rz, col, matKey) {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const m = Math.abs(dx) / Math.max(0.5, rx) +
          Math.abs(dy) / Math.max(0.5, ry) +
          Math.abs(dz) / Math.max(0.5, rz);
        if (m <= 1.04) {
          setSafe(g, cx + dx, cy + dy, cz + dz, col, matKey);
        }
      }
    }
  }
}

export function drawBullionBar(g, cx, cy, cz, lenX, lenZ, height, col, matKey, alongZ = false) {
  const hx = Math.floor(lenX * 0.5);
  const hz = Math.floor(lenZ * 0.5);
  for (let dy = 0; dy < height; dy += 1) {
    const bevel = dy >= height - 1 ? 1 : 0;
    const x0 = cx - hx + (alongZ ? bevel : 0);
    const x1 = cx + hx - (alongZ ? bevel : 0);
    const z0 = cz - hz + (alongZ ? 0 : bevel);
    const z1 = cz + hz - (alongZ ? 0 : bevel);
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        // Subtle recessed maker trough on top center of larger bars
        const isTop = dy === height - 1 && x > x0 + 1 && x < x1 - 1 && z > z0 + 1 && z < z1 - 1;
        if (isTop && height >= 4) continue;
        setSafe(g, x, cy + dy, z, col, matKey);
      }
    }
  }
}

export function drawChalice(g, cx, baseY, cz, metalCol, metalMat, gemCol, gemMat, tipped = false, dirX = 1, dirZ = 0) {
  if (!tipped) {
    // Upright goblet grounded at baseY
    drawCylinderY(g, cx, baseY, baseY + 1, cz, 2.5, 2.0, metalCol, metalMat);
    drawCylinderY(g, cx, baseY + 2, baseY + 5, cz, 1.1, 1.1, metalCol, metalMat);
    drawCylinderY(g, cx, baseY + 4, baseY + 4, cz, 1.6, 1.6, gemCol, gemMat);
    drawCylinderY(g, cx, baseY + 6, baseY + 10, cz, 1.8, 3.0, metalCol, metalMat);
    clearBoxSafe(g, cx - 1, baseY + 9, cz - 1, cx + 1, baseY + 10, cz + 1);
    setSafe(g, cx + 2, baseY + 8, cz, gemCol, gemMat);
    setSafe(g, cx - 2, baseY + 8, cz, gemCol, gemMat);
    setSafe(g, cx, baseY + 8, cz + 2, gemCol, gemMat);
    setSafe(g, cx, baseY + 8, cz - 2, gemCol, gemMat);
    return;
  }
  // Tipped chalice lying along (dirX, dirZ)
  for (let s = 0; s <= 10; s += 1) {
    const px = cx + dirX * s;
    const pz = cz + dirZ * s;
    const r = s <= 1 ? 2.2 : s <= 5 ? 1.1 : lerp(1.6, 2.8, (s - 5) / 5);
    const mat = s === 4 ? gemMat : metalMat;
    const col = s === 4 ? gemCol : metalCol;
    drawEllipsoid(g, px, baseY + Math.max(1, Math.round(r * 0.55)), pz, r * (dirZ !== 0 ? 1 : 0.7), r * 0.85, r * (dirX !== 0 ? 1 : 0.7), col, mat);
  }
}

export function drawCrownOnCushion(g, cx, cy, cz, P, cushion = true) {
  if (cushion) {
    // Plush tilted crimson royal velvet cushion with gold corner tassels
    for (let dy = 0; dy <= 5; dy += 1) {
      const rx = dy === 0 ? 8.5 : dy === 5 ? 6.5 : 8.2 - Math.abs(dy - 2.5) * 0.4;
      const rz = rx * 0.92;
      for (let dz = -9; dz <= 9; dz += 1) {
        for (let dx = -9; dx <= 9; dx += 1) {
          const sq = Math.pow(Math.abs(dx) / rx, 2.4) + Math.pow(Math.abs(dz) / rz, 2.4);
          if (sq <= 1.0) {
            const isPiping = dy === 2 && sq > 0.78;
            setSafe(g, cx + dx, cy + dy, cz + dz, isPiping ? P.goldBright : (dy >= 4 ? P.velvetCrimsonBright : P.velvetCrimson), isPiping ? 'brass' : 'silk');
          }
        }
      }
    }
    // 4 gold tassels anchored flush to cushion corners
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        boxSafe(g, cx + sx * 7, cy + 1, cz + sz * 6, cx + sx * 8, cy + 3, cz + sz * 7, P.goldBright, 'brass');
      }
    }
  }
  const by = cushion ? cy + 5 : cy;
  const r = 6.2;
  // Crimson velvet inner cap inside crown circlet
  drawEllipsoid(g, cx, by + 3, cz, r - 1.2, 3.6, r - 1.2, P.velvetCrimson, 'silk');
  // Thick golden circlet band (2 vox tall/thick for LOD1 clarity)
  for (let dy = 0; dy <= 3; dy += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= r - 1.8 && d <= r + 0.4) {
          setSafe(g, cx + dx, by + dy, cz + dz, dy === 0 || dy === 3 ? P.goldBright : P.brassTrim, 'brass');
        }
      }
    }
  }
  // Jewels around the band (ruby, sapphire, emerald, pearl)
  const gems = [
    [0, 6, P.ruby], [0, -6, P.ruby], [6, 0, P.sapphire], [-6, 0, P.sapphire],
    [4, 4, P.emerald], [-4, 4, P.emerald], [4, -4, P.emerald], [-4, -4, P.emerald],
  ];
  for (const [gx, gz, gc] of gems) {
    boxSafe(g, cx + gx, by + 1, cz + gz, cx + gx + (gx >= 0 ? 0 : 0), by + 2, cz + gz, gc, 'glaze');
  }
  // Fleur-de-lis crest teeth around upper rim
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    const fx = Math.round(cx + Math.cos(ang) * (r - 0.5));
    const fz = Math.round(cz + Math.sin(ang) * (r - 0.5));
    boxSafe(g, fx, by + 4, fz, fx, by + 6, fz, P.goldBright, 'brass');
    setSafe(g, fx, by + 7, fz, a % 2 === 0 ? P.pearl : P.goldBright, a % 2 === 0 ? 'glaze' : 'brass');
  }
  // 4 sweeping 6-connected imperial arches meeting at central orb + cross finial
  for (let a = 0; a < 4; a += 1) {
    const ang = (a / 4) * Math.PI * 2;
    const sx = Math.cos(ang);
    const sz = Math.sin(ang);
    let prev = null;
    for (let s = 0; s <= 12; s += 1) {
      const t = s / 12;
      const rr = lerp(r - 0.5, 0, t);
      const yy = by + 3.5 + Math.sin(t * Math.PI * 0.5) * 6.8;
      const pt = [cx + sx * rr, yy, cz + sz * rr];
      if (prev) {
        drawBeam6(g, prev, pt, 0.9, 0.85, P.goldBright, 'brass');
      }
      prev = pt;
    }
  }
  // Sovereign monde orb & cross finial
  drawEllipsoid(g, cx, by + 11, cz, 1.5, 1.5, 1.5, P.goldBright, 'brass');
  boxSafe(g, cx, by + 12, cz, cx, by + 15, cz, P.goldBright, 'brass');
  boxSafe(g, cx - 1, by + 14, cz, cx + 1, by + 14, cz, P.goldBright, 'brass');
}

// ============================================================================
// 1. trs_dragon_lair_gold_hoard_mound (96 x 56 x 88 -> 2.88 x 1.68 x 2.64m)
// ============================================================================
export function buildDragonLairGoldHoardMound(ctx = {}) {
  const P = makeTrsPalettes();
  const DX = 96;
  const DY = 56;
  const DZ = 88;
  const g = makeTrsGrid(DX, DY, DZ, [
    'ashlar', 'brass', 'emissive_rune', 'forged_metal', 'fur', 'glaze',
    'iron', 'metal', 'silk', 'stone', 'timber',
  ]);

  // Grounded scorched cavern basalt plinth (touches full 96x88 edge at y = 0..1 for 0% drift)
  for (let z = 0; z < DZ; z += 1) {
    for (let x = 0; x < DX; x += 1) {
      const nx = (x - 47.5) / 47.5;
      const nz = (z - 43.5) / 43.5;
      const dist = Math.hypot(nx, nz);
      const edgeNoise = Math.sin(x * 0.23) * Math.cos(z * 0.19) * 0.08 + hash2(x >> 2, z >> 2, 17) * 0.06;
      const rockH = (x === 0 || x === DX - 1 || z === 0 || z === DZ - 1)
        ? 1
        : dist > 0.88 + edgeNoise ? 1 : dist > 0.72 + edgeNoise ? 2 : 3;
      for (let y = 0; y <= rockH; y += 1) {
        const isEdge = dist > 0.76 || y <= 1;
        setSafe(g, x, y, z, isEdge ? P.cinderScorch : P.cinderBasaltXZ, isEdge ? 'stone' : 'ashlar');
      }
    }
  }

  // Sweeping jagged rim basalt stones around rear and flanks for cavern storytelling
  const rimRocks = [
    [10, 12, 7, 9, 6], [84, 15, 8, 10, 7], [86, 68, 7, 6, 6],
    [12, 74, 8, 5, 6], [48, 8, 11, 8, 6], [28, 10, 8, 7, 5],
  ];
  for (const [rx, rz, sx, sy, sz] of rimRocks) {
    drawEllipsoid(g, rx, 1, rz, sx, sy, sz, P.cinderBasaltXY, 'ashlar');
  }

  // Multi-terraced mountain of gleaming gold coins
  const hoardHeightAt = (x, z) => {
    const p1 = Math.exp(-(((x - 50) ** 2) / 620 + ((z - 40) ** 2) / 520)) * 26;
    const p2 = Math.exp(-(((x - 27) ** 2) / 420 + ((z - 52) ** 2) / 360)) * 16;
    const p3 = Math.exp(-(((x - 71) ** 2) / 410 + ((z - 31) ** 2) / 350)) * 18;
    const p4 = Math.exp(-(((x - 53) ** 2) / 680 + ((z - 67) ** 2) / 240)) * 11;
    const wave = (Math.sin(x * 0.16 + z * 0.11) + Math.cos(x * 0.09 - z * 0.18)) * 1.1;
    const raw = p1 + p2 + p3 + p4 + wave;
    // Terraced coin-bank ripples instead of smooth cone
    const terrace = Math.floor(raw * 0.65) * 1.4 + (raw % 1.4) * 0.45;
    return terrace;
  };

  for (let z = 3; z < DZ - 3; z += 1) {
    for (let x = 3; x < DX - 3; x += 1) {
      const h = hoardHeightAt(x, z);
      const nx = (x - 48) / 43;
      const nz = (z - 44) / 39;
      const mask = Math.hypot(nx, nz) + Math.sin(Math.atan2(nz, nx) * 5) * 0.09;
      if (mask > 0.96 || h < 2.1) continue;
      const topY = clamp(Math.round(2 + h), 3, 29);
      const moundBump = hash2(x >> 1, z >> 1, 101) > 0.72 && topY > 5 ? 1 : 0;
      for (let y = 2; y <= topY + moundBump; y += 1) {
        const isInterior = y < topY - 2;
        const coinCol = isInterior ? 0x8a6016 : P.goldCoin(x, y, z);
        setSafe(g, x, y, z, coinCol, 'brass');
      }
    }
  }

  // Scattered spilling coin tongues toward all 4 sides
  const spills = [
    [36, 78, 9, 4], [58, 79, 10, 4], [14, 48, 8, 4],
    [82, 48, 9, 4], [64, 14, 7, 4], [32, 16, 7, 4],
  ];
  for (const [sx, sz, r, hh] of spills) {
    drawEllipsoid(g, sx, 2, sz, r, hh, r * 0.85, P.goldCoin, 'brass');
  }

  // Gleaming bullion bar clusters peeking out across all flanks
  drawBullionBar(g, 41, 13, 62, 6, 4, 3, P.goldBullion, 'brass', false);
  drawBullionBar(g, 45, 11, 66, 6, 4, 3, P.goldBullion, 'brass', true);
  drawBullionBar(g, 67, 13, 56, 7, 4, 3, P.goldBullion, 'brass', true);
  drawBullionBar(g, 73, 11, 52, 6, 4, 3, P.goldBullion, 'brass', false);
  drawBullionBar(g, 33, 16, 29, 7, 4, 3, P.goldBullion, 'brass', false);
  drawBullionBar(g, 58, 22, 27, 6, 4, 3, P.silverBright, 'metal', true);

  // Open half-buried iron-banded treasure coffer on right-rear shoulder
  const cx0 = 64;
  const cx1 = 79;
  const cz0 = 20;
  const cz1 = 33;
  const cy0 = 12;
  const cy1 = 22;
  boxSafe(g, cx0, cy0, cz0, cx1, cy1, cz1, P.oakShipXY, 'timber');
  clearBoxSafe(g, cx0 + 2, cy0 + 2, cz0 + 2, cx1 - 2, cy1, cz1 - 2);
  boxSafe(g, cx0 + 2, cy0 + 2, cz0 + 2, cx1 - 2, cy0 + 3, cz1 - 2, P.velvetCrimson, 'silk');
  // Overflowing gold & gems inside coffer
  boxSafe(g, cx0 + 2, cy0 + 4, cz0 + 2, cx1 - 2, cy1 - 1, cz1 - 2, P.goldCoin, 'brass');
  drawOctaGem(g, cx0 + 6, cy1 + 1, cz0 + 6, 2.2, 2.2, 2.2, P.ruby, 'glaze');
  drawOctaGem(g, cx0 + 11, cy1 + 1, cz0 + 7, 2.2, 2.0, 2.2, P.emerald, 'glaze');
  // Iron straps & brass lockplate
  for (const ix of [cx0, cx0 + 1, cx1 - 1, cx1]) {
    boxSafe(g, ix, cy0, cz0, ix, cy1, cz1, P.ironBand, 'iron');
  }
  boxSafe(g, cx0, cy0, cz0, cx1, cy0 + 1, cz1, P.ironBand, 'iron');
  boxSafe(g, cx0 + 6, cy0 + 6, cz1, cx0 + 9, cy0 + 9, cz1 + 1, P.goldBright, 'brass');
  // Open arched coffer lid hinged at rear (6-connected twin iron hinges)
  for (let s = 0; s <= 12; s += 1) {
    const t = s / 12;
    const ly = cy1 + s;
    const lz = cz0 - Math.round(t * 7);
    const arch = Math.round(Math.sin(t * Math.PI) * 2);
    boxSafe(g, cx0, ly, lz - 1 - arch, cx1, ly, lz + 1, P.oakShipXY, 'timber');
    boxSafe(g, cx0, ly, lz - 1 - arch, cx0 + 1, ly, lz + 1, P.ironBand, 'iron');
    boxSafe(g, cx1 - 1, ly, lz - 1 - arch, cx1, ly, lz + 1, P.ironBand, 'iron');
    if (s >= 2 && s <= 10) {
      boxSafe(g, cx0 + 2, ly, lz + 1, cx1 - 2, ly, lz + 1, P.velvetCrimson, 'silk');
    }
  }
  boxSafe(g, cx0 + 3, cy1 - 1, cz0, cx0 + 5, cy1 + 2, cz0 + 1, P.ironBand, 'iron');
  boxSafe(g, cx1 - 5, cy1 - 1, cz0, cx1 - 3, cy1 + 2, cz0 + 1, P.ironBand, 'iron');

  // Ornate gilded round shield leaning proudly against left-front coin terrace
  const shX = 20;
  const shY = 18;
  const shZ = 62;
  const shR = 11.4;
  for (let v = -12; v <= 12; v += 1) {
    for (let u = -12; u <= 12; u += 1) {
      const d = Math.hypot(u, v);
      if (d > shR) continue;
      // Tilt gracefully back toward apex peak while facing FRONT 3/4 clearly
      const px = Math.round(shX + u * 0.90 + v * 0.08);
      const py = Math.round(shY + v * 0.94);
      const pz = Math.round(shZ - v * 0.36 + u * 0.38);
      // Curved wooden plank backing (2 vox thick for LOD1 & rear view)
      setSafe(g, px, py, pz - 2, P.oakDark, 'timber');
      setSafe(g, px, py, pz - 1, P.oakShipXY, 'timber');
      if (d >= shR - 2.1) {
        setSafe(g, px, py, pz, P.goldBright, 'brass');
        setSafe(g, px, py, pz - 1, P.brassTrim, 'brass');
      } else if (d <= 3.1) {
        const dome = d <= 1.8 ? 1 : 0;
        setSafe(g, px, py, pz, P.goldBright, 'brass');
        if (dome) setSafe(g, px, py, pz + 1, P.goldBright, 'brass');
      } else {
        const quad = ((u >= 0) ^ (v >= 0));
        setSafe(g, px, py, pz, quad ? P.velvetCrimsonBright : P.velvetNavy, 'silk');
      }
      // 8 iron rivets around rim
      if (Math.abs(d - (shR - 1.2)) < 0.7 && (Math.abs(u) < 1.2 || Math.abs(v) < 1.2 || Math.abs(Math.abs(u) - Math.abs(v)) < 1.2)) {
        setSafe(g, px, py, pz + 1, P.ironRivet, 'iron');
      }
    }
  }
  // Low coin bank cupping only the bottom quarter of the shield
  drawEllipsoid(g, shX, 6, shZ + 3, 10, 4, 5, P.goldCoin, 'brass');

  // Spilled chalices & royal coronet perched clearly atop the slopes
  drawChalice(g, 38, 15, 70, P.goldBright, 'brass', P.ruby, 'glaze', true, 1, 0);
  drawChalice(g, 60, 18, 63, P.silverBright, 'metal', P.emerald, 'glaze', false);
  drawChalice(g, 36, 17, 24, P.goldBright, 'brass', P.sapphire, 'glaze', true, -1, 0);
  drawChalice(g, 76, 15, 48, P.goldBright, 'brass', P.amethyst, 'glaze', false);
  // Prominent gilded royal crown perched atop the front-center terrace
  drawCrownOnCushion(g, 48, 19, 62, P, false);

  // Oversized faceted gemstones glistening visibly across coin pockets
  const gemSpots = [
    [52, 29, 46, 2.8, 2.8, 2.8, P.ruby],
    [43, 27, 50, 2.6, 2.6, 2.6, P.emerald],
    [60, 26, 48, 2.7, 2.7, 2.7, P.sapphire],
    [31, 21, 45, 2.8, 2.6, 2.6, P.amethyst],
    [46, 16, 73, 2.7, 2.5, 2.6, P.ruby],
    [68, 17, 63, 2.6, 2.5, 2.6, P.emerald],
    [22, 12, 71, 2.6, 2.4, 2.5, P.citrine],
    [77, 15, 40, 2.7, 2.6, 2.5, P.sapphire],
    [54, 26, 28, 2.6, 2.5, 2.5, P.ruby],
    [24, 16, 33, 2.5, 2.3, 2.5, P.emerald],
    [62, 13, 74, 2.5, 2.4, 2.4, P.amethyst],
    [40, 25, 34, 2.6, 2.6, 2.6, P.citrine],
  ];
  for (const [gx, gy, gz, rx, ry, rz, gcol] of gemSpots) {
    drawOctaGem(g, gx, gy, gz, rx, ry, rz, gcol, 'glaze');
  }

  // Two prominent ember-kissed dragon-hoard rune artifacts clearly perched atop hoard (even-aligned 4x4x4+ core for LOD1)
  boxSafe(g, 60, 21, 56, 65, 26, 61, P.emberRune, 'emissive_rune');
  drawOctaGem(g, 62, 24, 58, 3.8, 3.8, 3.8, P.emberRune, 'emissive_rune');
  boxSafe(g, 32, 20, 32, 37, 24, 37, P.amberFlame, 'emissive_rune');
  drawOctaGem(g, 34, 22, 34, 3.4, 3.4, 3.4, P.amberFlame, 'emissive_rune');

  // Extra scattered gold coins & broken spear softening flat dark basalt corners
  for (const [px, pz, r] of [[12, 78, 5], [82, 76, 5], [10, 20, 4], [84, 22, 4]]) {
    drawEllipsoid(g, px, 2, pz, r, 2.4, r * 0.85, P.goldCoin, 'brass');
  }
  drawBullionBar(g, 15, 2, 76, 7, 4, 3, P.goldBullion, 'brass', true);
  drawBullionBar(g, 79, 2, 72, 7, 4, 3, P.goldBullion, 'brass', false);

  // Tall Ancient Knightly Greatsword planted into apex terrace (touches exact y = 55 -> 1.68m)
  const swX = 50;
  const swZ = 40;
  // Grounded deep tang embedded into peak down to y = 18
  for (let y = 18; y <= 38; y += 1) {
    const tiltX = Math.round((y - 18) * 0.08);
    const px = swX + tiltX;
    // Broad fuller blade (6 vox wide, 2 vox thick in Z for heroic LOD0/LOD1 silhouette)
    boxSafe(g, px - 2, y, swZ - 1, px + 2, y, swZ, P.bladeEdge, 'metal');
    boxSafe(g, px - 1, y, swZ - 1, px + 1, y, swZ, P.forgedBlade, 'forged_metal');
    setSafe(g, px, y, swZ, P.forgedFuller, 'forged_metal');
    setSafe(g, px, y, swZ - 1, P.forgedFuller, 'forged_metal');
  }
  // Ornate gilded winged crossguard (y = 39..41)
  const gxC = swX + Math.round((39 - 18) * 0.08);
  boxSafe(g, gxC - 8, 39, swZ - 1, gxC + 8, 40, swZ + 1, P.brassTrim, 'brass');
  boxSafe(g, gxC - 9, 40, swZ - 1, gxC - 7, 42, swZ + 1, P.goldBright, 'brass');
  boxSafe(g, gxC + 7, 40, swZ - 1, gxC + 9, 42, swZ + 1, P.goldBright, 'brass');
  // Central ruby cabochon on crossguard
  boxSafe(g, gxC - 1, 39, swZ + 1, gxC + 1, 41, swZ + 1, P.ruby, 'glaze');
  boxSafe(g, gxC - 1, 39, swZ - 1, gxC + 1, 41, swZ - 1, P.ruby, 'glaze');
  // Leather-wrapped two-handed grip (y = 41..50) with brass cord rings
  for (let y = 41; y <= 50; y += 1) {
    const px = swX + Math.round((y - 18) * 0.08);
    const isRing = y === 45 || y === 49;
    boxSafe(g, px - 1, y, swZ - 1, px + 1, y, swZ, isRing ? P.goldBright : P.leatherGrip, isRing ? 'brass' : 'fur');
  }
  // Heavy faceted diamond dragon-head pommel reaching exact y = 55
  const pmX = swX + Math.round((52 - 18) * 0.08);
  boxSafe(g, pmX - 2, 51, swZ - 1, pmX + 2, 54, swZ + 1, P.goldBright, 'brass');
  boxSafe(g, pmX - 1, 55, swZ - 1, pmX + 1, 55, swZ, P.goldBright, 'brass');
  setSafe(g, pmX, 53, swZ + 1, P.emberRune, 'emissive_rune');

  return finishTrs('trs_dragon_lair_gold_hoard_mound', g, ctx, {
    forbidStaticWater: true,
    polityId: 'cinder_abyss_cult',
    subBiome: 'cinder_charred_thicket',
  });
}

// ============================================================================
// 2. trs_royal_crown_vault_display_case (64 x 76 x 52 -> 1.92 x 2.28 x 1.56m)
// ============================================================================
export function buildRoyalCrownVaultDisplayCase(ctx = {}) {
  const P = makeTrsPalettes();
  const DX = 64;
  const DY = 76;
  const DZ = 52;
  const g = makeTrsGrid(DX, DY, DZ, [
    'ashlar', 'brass', 'emissive_rune', 'fur', 'glass', 'glaze',
    'iron', 'plaster', 'silk', 'stone',
  ]);

  const cx = 32;
  const cz = 26;

  // Stepped cream-veined royal marble plinth (y = 0..4, touches full 64x52)
  boxSafe(g, 0, 0, 0, DX - 1, 1, DZ - 1, P.marblePlinth, 'ashlar');
  boxSafe(g, 1, 2, 1, DX - 2, 2, DZ - 2, P.slateTop, 'stone');
  boxSafe(g, 2, 3, 2, DX - 3, 4, DZ - 3, P.marbleVeined, 'ashlar');
  // Gilded brass corner sabots gripping base
  for (const [bx, bz] of [[0, 0], [DX - 4, 0], [0, DZ - 4], [DX - 4, DZ - 4]]) {
    boxSafe(g, bx, 0, bz, bx + 3, 4, bz + 3, P.brassAntique, 'brass');
    boxSafe(g, bx + 1, 4, bz + 1, bx + 2, 5, bz + 2, P.goldBright, 'brass');
  }

  // Waist-high marble cabinet pedestal (y = 5..24) with carved recessed panels
  boxSafe(g, 5, 5, 5, DX - 6, 24, DZ - 6, P.marbleVeined, 'ashlar');
  // Recessed dark slate relief panels on front/rear/sides
  boxSafe(g, 12, 8, 5, DX - 13, 21, 6, P.slateDark, 'stone');
  boxSafe(g, 12, 8, DZ - 7, DX - 13, 21, DZ - 6, P.slateDark, 'stone');
  boxSafe(g, 5, 8, 12, 6, 21, DZ - 13, P.slateDark, 'stone');
  boxSafe(g, DX - 7, 8, 12, DX - 6, 21, DZ - 13, P.slateDark, 'stone');
  // Brass trim frames outlining recessed panels
  for (const zf of [5, DZ - 6]) {
    boxSafe(g, 11, 7, zf, DX - 12, 8, zf, P.brassTrim, 'brass');
    boxSafe(g, 11, 21, zf, DX - 12, 22, zf, P.brassTrim, 'brass');
    boxSafe(g, 11, 7, zf, 12, 22, zf, P.brassTrim, 'brass');
    boxSafe(g, DX - 13, 7, zf, DX - 12, 22, zf, P.brassTrim, 'brass');
  }
  for (const xf of [5, DX - 6]) {
    boxSafe(g, xf, 7, 11, xf, 8, DZ - 12, P.brassTrim, 'brass');
    boxSafe(g, xf, 21, 11, xf, 22, DZ - 12, P.brassTrim, 'brass');
    boxSafe(g, xf, 7, 11, xf, 22, 12, P.brassTrim, 'brass');
    boxSafe(g, xf, 7, DZ - 13, xf, 22, DZ - 12, P.brassTrim, 'brass');
  }

  // Fluted corner marble pilasters & brass collar capitals
  for (const [px, pz] of [[4, 4], [DX - 9, 4], [4, DZ - 9], [DX - 9, DZ - 9]]) {
    boxSafe(g, px, 5, pz, px + 4, 24, pz + 4, P.marbleTrim, 'ashlar');
    boxSafe(g, px, 6, pz, px + 4, 7, pz + 4, P.brassTrim, 'brass');
    boxSafe(g, px, 23, pz, px + 4, 24, pz + 4, P.goldBright, 'brass');
  }

  // Projecting marble-and-brass waist cornice ledge (y = 25..27)
  boxSafe(g, 3, 25, 3, DX - 4, 26, DZ - 4, P.marbleVeined, 'ashlar');
  boxSafe(g, 4, 27, 4, DX - 5, 27, DZ - 5, P.goldBright, 'brass');

  // Royal crimson velvet drapes cascading continuously (2 vox thick for LOD1 richness)
  for (const zDir of [-1, 1]) {
    const zFace = zDir > 0 ? DZ - 5 : 4;
    for (let x = 18; x <= 45; x += 1) {
      const dist = Math.abs(x - cx) / 14;
      const drop = Math.round(12 + Math.cos(dist * Math.PI * 0.5) * 4);
      const isFold = x % 6 === 0 || x % 6 === 1;
      boxSafe(g, x, 26 - drop, zFace, x, 26, zFace + zDir, isFold ? P.velvetCrimsonBright : P.velvetCrimson, 'silk');
      // Gold embroidered bottom fringe & corner tassels
      boxSafe(g, x, 26 - drop, zFace, x, 26 - drop, zFace + zDir, P.goldBright, 'brass');
      if (Math.abs(x - cx) === 13) {
        boxSafe(g, x, 26 - drop - 2, zFace, x, 26 - drop, zFace + zDir, P.goldBright, 'brass');
      }
    }
  }
  // Royal brass medallion crests on left & right slate panels for 360-degree storytelling
  for (const xf of [4, DX - 5]) {
    drawEllipsoid(g, xf, 15, cz, 1.0, 3.5, 3.5, P.brassTrim, 'brass');
    drawEllipsoid(g, xf, 15, cz, 1.2, 1.8, 1.8, P.goldBright, 'brass');
  }
  // Front brass treasury name plaque perched proudly over continuous velvet drape + iron keyhole
  boxSafe(g, 26, 16, DZ - 3, 37, 20, DZ - 3, P.brassTrim, 'brass');
  boxSafe(g, 27, 17, DZ - 2, 36, 19, DZ - 2, P.goldBright, 'brass');
  boxSafe(g, 30, 12, DZ - 3, 33, 14, DZ - 2, P.ironBand, 'iron');

  // Inner velvet-draped terraced exhibition stage (y = 28..33)
  boxSafe(g, 7, 28, 7, DX - 8, 29, DZ - 8, P.velvetNavy, 'silk');
  boxSafe(g, 11, 30, 11, DX - 12, 31, DZ - 12, P.velvetCrimson, 'silk');
  // Gold braided stage risers
  boxSafe(g, 10, 30, 10, DX - 11, 30, 10, P.goldBright, 'brass');
  boxSafe(g, 10, 30, DZ - 11, DX - 11, 30, DZ - 11, P.goldBright, 'brass');
  boxSafe(g, 10, 30, 10, 10, 30, DZ - 11, P.goldBright, 'brass');
  boxSafe(g, DX - 11, 30, 10, DX - 11, 30, DZ - 11, P.goldBright, 'brass');
  // Elevated central cushion plinth
  boxSafe(g, 22, 32, 17, 41, 33, 34, P.velvetCrimsonBright, 'silk');
  boxSafe(g, 22, 32, 17, 41, 32, 34, P.goldBright, 'brass');

  // 1) Centerpiece Jeweled Royal Imperial Crown on plush cushion
  drawCrownOnCushion(g, cx, 33, cz, P, true);

  // 2) Royal Sovereign Scepter on grounded brass cradle forks (right side)
  boxSafe(g, 46, 32, 23, 47, 40, 26, P.brassTrim, 'brass');
  boxSafe(g, 49, 32, 23, 50, 44, 26, P.brassTrim, 'brass');
  drawBeam6(g, [44, 34, 25], [51, 52, 25], 1.1, 0.9, P.goldBright, 'brass');
  // Sunburst scepter finial framing glowing cerulean crystal orb
  boxSafe(g, 49, 50, 23, 53, 54, 27, P.goldBright, 'brass');
  drawOctaGem(g, 51, 54, 25, 2.2, 2.6, 2.2, P.ceruleanCore, 'emissive_rune');
  boxSafe(g, 51, 57, 25, 51, 58, 25, P.goldBright, 'brass');

  // 3) Glowing Cerulean Sovereign Seal on tilted brass easel (left side)
  // Grounded A-frame brass easel stand
  boxSafe(g, 13, 32, 21, 20, 33, 30, P.brassAntique, 'brass');
  boxSafe(g, 14, 34, 23, 19, 43, 24, P.brassTrim, 'brass');
  boxSafe(g, 14, 34, 27, 19, 38, 28, P.brassTrim, 'brass');
  // Ornate circular gold bezel & glowing cerulean starburst seal (2 vox thick in Z)
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.2 && d >= 3.6) {
        boxSafe(g, 17 + dx, 41 + dy, 24, 17 + dx, 41 + dy, 26, P.goldBright, 'brass');
      } else if (d < 3.6) {
        const core = d < 1.8 ? P.ceruleanCore : P.ceruleanRim;
        boxSafe(g, 17 + dx, 41 + dy, 24, 17 + dx, 41 + dy, 26, core, 'emissive_rune');
      }
    }
  }

  // Front royal charter scroll & wax seal + small leather signet box
  boxSafe(g, 14, 32, 34, 27, 33, 39, P.parchment, 'plaster');
  drawCylinderY(g, 14, 32, 34, 36, 1.3, 1.3, P.parchment, 'plaster');
  boxSafe(g, 20, 33, 36, 22, 34, 38, P.waxSeal, 'silk');
  // Leather signet ring box on front-right stage
  boxSafe(g, 38, 32, 34, 46, 35, 39, P.leatherPad, 'fur');
  boxSafe(g, 39, 35, 35, 45, 35, 38, P.velvetNavy, 'silk');
  setSafe(g, 42, 36, 36, P.sapphire, 'glaze');
  boxSafe(g, 41, 34, 39, 43, 34, 39, P.goldBright, 'brass');

  // Smooth clear GLASS vitrine panes (y = 28..63) — horizontal smooth tint, NO checkerboard!
  const gx0 = 6;
  const gx1 = DX - 7;
  const gz0 = 6;
  const gz1 = DZ - 7;
  for (let y = 28; y <= 63; y += 1) {
    for (let x = gx0 + 1; x <= gx1 - 1; x += 1) {
      setSafe(g, x, y, gz0, P.glassClear, 'glass');
      setSafe(g, x, y, gz1, P.glassClear, 'glass');
    }
    for (let z = gz0 + 1; z <= gz1 - 1; z += 1) {
      setSafe(g, gx0, y, z, P.glassClear, 'glass');
      setSafe(g, gx1, y, z, P.glassClear, 'glass');
    }
  }
  // Clear glass skylight sheet inside upper cornice
  for (let z = gz0 + 1; z <= gz1 - 1; z += 1) {
    for (let x = gx0 + 1; x <= gx1 - 1; x += 1) {
      setSafe(g, x, 63, z, P.glassClear, 'glass');
    }
  }

  // Thick gilded brass corner mullions (2x2 for LOD1 strength) & Gothic cresting frame
  for (const [mx, mz] of [[gx0 - 1, gz0 - 1], [gx1 - 1, gz0 - 1], [gx0 - 1, gz1 - 1], [gx1 - 1, gz1 - 1]]) {
    boxSafe(g, mx, 27, mz, mx + 2, 65, mz + 2, P.brassTrim, 'brass');
    boxSafe(g, mx, 45, mz, mx + 2, 46, mz + 2, P.goldBright, 'brass');
  }
  // Slender brass front/back center lock bar & iron clasp
  boxSafe(g, cx - 1, 28, gz1, cx + 1, 31, gz1 + 1, P.ironBand, 'iron');
  boxSafe(g, cx - 1, 61, gz1, cx + 1, 63, gz1 + 1, P.goldBright, 'brass');
  // Delicate brass cornice ring around y = 62..64
  for (const zf of [gz0 - 1, gz0, gz1, gz1 + 1]) {
    boxSafe(g, gx0 - 1, 63, zf, gx1 + 1, 64, zf, P.goldBright, 'brass');
  }
  for (const xf of [gx0 - 1, gx0, gx1, gx1 + 1]) {
    boxSafe(g, xf, 63, gz0 - 1, xf, 64, gz1 + 1, P.goldBright, 'brass');
  }

  // Ornate stepped marble-and-brass canopy hood (y = 65..75 -> exact 2.28m)
  boxSafe(g, 4, 65, 4, DX - 5, 66, DZ - 5, P.marbleVeined, 'ashlar');
  boxSafe(g, 6, 67, 6, DX - 7, 67, DZ - 7, P.brassTrim, 'brass');
  // Vaulted stepped dark-slate & circular marble-brass cupola cap
  boxSafe(g, 9, 68, 9, DX - 10, 69, DZ - 10, P.slateTop, 'stone');
  drawCylinderY(g, cx, 70, 70, cz, 12.0, 10.5, P.marbleVeined, 'ashlar');
  drawCylinderY(g, cx, 71, 71, cz, 8.2, 6.2, P.slateTop, 'stone');
  drawCylinderY(g, cx, 71, 71, cz, 5.2, 5.2, P.goldBright, 'brass');
  // 4 gilded corner finial spires
  for (const [fx, fz] of [[5, 5], [DX - 7, 5], [5, DZ - 7], [DX - 7, DZ - 7]]) {
    boxSafe(g, fx, 67, fz, fx + 1, 70, fz + 1, P.goldBright, 'brass');
    boxSafe(g, fx, 71, fz, fx, 72, fz, P.goldBright, 'brass');
  }
  // Sovereign Dawncrest sunburst finial touching exact y = 75
  drawCylinderY(g, cx, 72, 73, cz, 3.2, 2.0, P.goldBright, 'brass');
  boxSafe(g, cx - 1, 73, cz - 1, cx + 1, 75, cz + 1, P.goldBright, 'brass');
  setSafe(g, cx, 74, cz + 1, P.ceruleanCore, 'emissive_rune');
  setSafe(g, cx, 74, cz - 1, P.ceruleanCore, 'emissive_rune');

  return finishTrs('trs_royal_crown_vault_display_case', g, ctx, {
    forbidStaticWater: true,
    polityId: 'kingdom_morningstar',
    subBiome: 'wildflower_meadow',
  });
}

// ============================================================================
// 3. trs_pirate_cove_overflowing_booty_pile (88 x 52 x 72 -> 2.64 x 1.56 x 2.16m)
// ============================================================================
export function buildPirateCoveOverflowingBootyPile(ctx = {}) {
  const P = makeTrsPalettes();
  const DX = 88;
  const DY = 52;
  const DZ = 72;
  const g = makeTrsGrid(DX, DY, DZ, [
    'brass', 'emissive_rune', 'fur', 'glass', 'glaze', 'iron',
    'metal', 'plaster', 'sand', 'silk', 'thatch', 'timber',
  ]);

  // Coastal sandbar base touching full 88x72 edge at y = 0..1 (0% bounds drift, LOD1 minY === 0)
  for (let z = 0; z < DZ; z += 1) {
    for (let x = 0; x < DX; x += 1) {
      const nx = (x - 43.5) / 43.5;
      const nz = (z - 35.5) / 35.5;
      const d = Math.hypot(nx, nz);
      const dune = Math.sin(x * 0.14 + z * 0.08) * 1.1 + Math.cos(z * 0.19 - x * 0.06) * 0.8;
      const edge = (x === 0 || x === DX - 1 || z === 0 || z === DZ - 1);
      const h = edge ? 1 : clamp(Math.round(3.6 - d * 2.2 + dune), 1, 5);
      for (let y = 0; y <= h; y += 1) {
        setSafe(g, x, y, z, P.coastalSand, 'sand');
      }
    }
  }

  // Half-buried weathered shipwreck oak deck planks forming a staging bed
  const planks = [
    [10, 62, 16, 20, 4],
    [14, 72, 22, 26, 4],
    [12, 74, 28, 32, 4],
    [18, 70, 34, 38, 4],
    [22, 66, 40, 44, 3],
    [48, 78, 46, 51, 3],
    [52, 80, 53, 57, 3],
  ];
  for (const [x0, x1, z0, z1, py] of planks) {
    boxSafe(g, x0, 2, z0, x1, py, z1, P.oakDriftXZ, 'timber');
    // Iron deck nails at plank ends
    setSafe(g, x0 + 2, py, z0 + 2, P.ironRivet, 'iron');
    setSafe(g, x1 - 2, py, z1 - 2, P.ironRivet, 'iron');
  }

  // Massive Open Iron-Banded Shipwreck-Oak Sea-Chest (x=20..62, z=15..42, y=4..25)
  const bx0 = 20;
  const bx1 = 62;
  const bz0 = 15;
  const bz1 = 42;
  const by0 = 4;
  const by1 = 24;
  boxSafe(g, bx0, by0, bz0, bx1, by1, bz1, P.oakShipXY, 'timber');
  // Hollow deep interior above base bottom
  clearBoxSafe(g, bx0 + 3, by0 + 3, bz0 + 3, bx1 - 3, by1, bz1 - 3);
  // Crimson velvet lining peeking along inner rim
  boxSafe(g, bx0 + 3, by0 + 3, bz0 + 3, bx1 - 3, by1 - 2, bz0 + 3, P.velvetCrimson, 'silk');
  boxSafe(g, bx0 + 3, by0 + 3, bz1 - 3, bx1 - 3, by1 - 2, bz1 - 3, P.velvetCrimson, 'silk');
  boxSafe(g, bx0 + 3, by0 + 3, bz0 + 3, bx0 + 3, by1 - 2, bz1 - 3, P.velvetCrimson, 'silk');
  boxSafe(g, bx1 - 3, by0 + 3, bz0 + 3, bx1 - 3, by1 - 2, bz1 - 3, P.velvetCrimson, 'silk');

  // Heavy riveted iron bands & corner brackets
  for (const bandX of [bx0, bx0 + 1, bx0 + 14, bx0 + 27, bx1 - 1, bx1]) {
    boxSafe(g, bandX, by0, bz0, bandX, by1, bz0 + 1, P.ironBand, 'iron');
    boxSafe(g, bandX, by0, bz1 - 1, bandX, by1, bz1, P.ironBand, 'iron');
    boxSafe(g, bandX, by0, bz0, bandX, by0 + 1, bz1, P.ironBand, 'iron');
  }
  boxSafe(g, bx0, by0 + 1, bz0, bx1, by0 + 2, bz0, P.ironBand, 'iron');
  boxSafe(g, bx0, by0 + 1, bz1, bx1, by0 + 2, bz1, P.ironBand, 'iron');
  boxSafe(g, bx0, by1 - 1, bz0, bx1, by1, bz0, P.ironBand, 'iron');
  boxSafe(g, bx0, by1 - 1, bz1, bx1, by1, bz1, P.ironBand, 'iron');
  boxSafe(g, bx0, by1 - 1, bz0, bx0, by1, bz1, P.ironBand, 'iron');
  boxSafe(g, bx1, by1 - 1, bz0, bx1, by1, bz1, P.ironBand, 'iron');
  // Brass front anchor/lockplate hasp & side carry-rings
  boxSafe(g, 37, 15, bz1, 45, 22, bz1 + 1, P.brassTrim, 'brass');
  boxSafe(g, 39, 17, bz1 + 1, 43, 20, bz1 + 1, P.goldBright, 'brass');
  boxSafe(g, 40, 18, bz1 + 1, 42, 19, bz1 + 1, P.ironBand, 'iron');
  for (const sx of [bx0 - 1, bx1 + 1]) {
    boxSafe(g, sx, 15, 26, sx, 18, 31, P.brassTrim, 'brass');
    clearBoxSafe(g, sx, 16, 27, sx, 17, 30);
  }

  // Flung-open Arched Barrel Lid (y = 24..51 -> touches exact y = 51 / 1.56m!)
  for (let s = 0; s <= 27; s += 1) {
    const t = s / 27;
    const ly = by1 + s;
    const lz = bz0 - Math.round(t * 11);
    const bulge = Math.round(Math.sin(t * Math.PI) * 3.2);
    boxSafe(g, bx0, ly, lz - bulge - 2, bx1, ly, lz + 1, P.oakShipXY, 'timber');
    // Iron barrel ribs on lid exterior
    for (const bandX of [bx0, bx0 + 1, bx0 + 14, bx0 + 27, bx1 - 1, bx1]) {
      boxSafe(g, bandX, ly, lz - bulge - 2, bandX, ly, lz + 1, P.ironBand, 'iron');
    }
    // Crimson velvet underside facing the player!
    if (s >= 2 && s <= 24) {
      boxSafe(g, bx0 + 3, ly, lz + 1, bx1 - 3, ly, lz + 1, P.velvetCrimsonBright, 'silk');
    }
  }
  // Sturdy twin iron hinge straps bridging lid & chest rear rim (6-connected)
  boxSafe(g, bx0 + 7, by1 - 3, bz0 - 1, bx0 + 10, by1 + 4, bz0 + 1, P.ironBand, 'iron');
  boxSafe(g, bx1 - 10, by1 - 3, bz0 - 1, bx1 - 7, by1 + 4, bz0 + 1, P.ironBand, 'iron');

  // Brim-full overflowing heap of gold bullion, coins & gems INSIDE the open chest
  for (let z = bz0 + 3; z <= bz1 - 3; z += 1) {
    for (let x = bx0 + 3; x <= bx1 - 3; x += 1) {
      const mound = Math.round(
        Math.exp(-(((x - 41) ** 2) / 360 + ((z - 29) ** 2) / 140)) * 7.5
      );
      const topY = by1 - 1 + mound;
      for (let y = by0 + 4; y <= topY; y += 1) {
        setSafe(g, x, y, z, y < topY - 2 ? 0x8e6418 : P.goldCoin(x, y, z), 'brass');
      }
    }
  }
  drawBullionBar(g, 33, by1 + 3, 25, 8, 4, 3, P.goldBullion, 'brass', false);
  drawBullionBar(g, 47, by1 + 2, 26, 8, 4, 3, P.goldBullion, 'brass', true);
  drawBullionBar(g, 42, by1 + 4, 21, 7, 4, 3, P.silverBright, 'metal', false);

  // Overflowing torrent of coins cascading down the open front onto planks & sand
  for (let z = bz1 - 2; z <= 66; z += 1) {
    const t = clamp((z - (bz1 - 2)) / 24, 0, 1);
    const halfW = lerp(14, 23, Math.sin(t * Math.PI * 0.78));
    const maxY = t < 0.25 ? lerp(25, 16, t / 0.25) : lerp(16, 4.5, (t - 0.25) / 0.75);
    for (let x = Math.round(41 - halfW); x <= Math.round(41 + halfW); x += 1) {
      const edgeFade = 1 - Math.pow(Math.abs(x - 41) / Math.max(1, halfW), 2.1);
      const topY = Math.round(3 + (maxY - 3) * edgeFade + (hash2(x >> 1, z >> 1, 77) > 0.7 ? 1 : 0));
      for (let y = 3; y <= topY; y += 1) {
        setSafe(g, x, y, z, P.goldCoin(x, y, z), 'brass');
      }
    }
  }

  // Draped catenary ruby-gold & emerald-gold necklaces hanging smoothly over chest front rim
  const necklaces = [
    { x0: 25, x1: 35, dip: 7, gemCol: P.ruby },
    { x0: 47, x1: 57, dip: 6, gemCol: P.emerald },
  ];
  for (const { x0, x1, dip, gemCol } of necklaces) {
    const mid = (x0 + x1) * 0.5;
    let prev = null;
    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14;
      const nx = lerp(x0, x1, t);
      const sag = Math.sin(t * Math.PI);
      const ny = by1 + 0.5 - sag * dip;
      const nz = bz1 + (sag > 0.15 ? 1.2 : -0.6);
      const isGem = i % 2 === 1;
      const pt = [nx, ny, nz];
      if (prev) {
        drawBeam6(g, prev, pt, 0.55, 0.55, isGem ? gemCol : P.goldBright, isGem ? 'glaze' : 'brass');
      }
      if (isGem && Math.abs(nx - mid) < 2.2) {
        // Larger teardrop pendant centered on each garland
        drawEllipsoid(g, nx, ny - 1, nz + 0.2, 1.1, 1.3, 0.8, gemCol, 'glaze');
      }
      prev = pt;
    }
  }
  // Subtle scattered coins softening bare sandbar corners
  for (const [sx, sz] of [[10, 12], [78, 12], [8, 66], [80, 64]]) {
    drawEllipsoid(g, sx, 2, sz, 3.2, 1.4, 2.8, P.goldCoin, 'brass');
  }
  // Scattered chunky gems on the chest heap and spill
  drawOctaGem(g, 38, by1 + 6, 30, 2.5, 2.4, 2.5, P.ruby, 'glaze');
  drawOctaGem(g, 48, by1 + 5, 32, 2.3, 2.3, 2.3, P.emerald, 'glaze');
  drawOctaGem(g, 32, 10, 50, 2.4, 2.3, 2.4, P.sapphire, 'glaze');
  drawOctaGem(g, 45, 7, 58, 2.3, 2.1, 2.3, P.ruby, 'glaze');

  // Tarnished silver & gilded goblets beside front spill
  drawChalice(g, 25, 5, 54, P.silverTarnish, 'metal', P.sapphire, 'glaze', false);
  drawChalice(g, 52, 5, 61, P.goldBright, 'brass', P.ruby, 'glaze', true, -1, 0);

  // Rolled weathered treasure chart + brass spyglass on right-front planks/sand
  boxSafe(g, 58, 4, 46, 80, 5, 62, P.parchment, 'plaster');
  // Curled scroll ends
  drawCylinderY(g, 58, 4, 6, 54, 1.5, 1.5, P.parchmentEdge, 'plaster');
  boxSafe(g, 57, 4, 46, 59, 6, 62, P.parchmentEdge, 'plaster');
  boxSafe(g, 79, 4, 46, 81, 6, 62, P.parchmentEdge, 'plaster');
  // Ink trail + crimson X marks the spot + wax corner weight
  drawBeam6(g, [62, 5, 50], [74, 5, 57], 0.45, 0.45, P.chartInk, 'fur');
  boxSafe(g, 72, 5, 56, 76, 5, 56, P.chartMark, 'silk');
  boxSafe(g, 74, 5, 54, 74, 5, 58, P.chartMark, 'silk');
  boxSafe(g, 61, 5, 58, 63, 6, 60, P.waxSeal, 'silk');
  // Telescoping brass pirate spyglass resting diagonally across the chart
  drawBeam6(g, [62, 7, 48], [76, 7, 52], 1.5, 2.2, P.brassTrim, 'brass');
  boxSafe(g, 66, 6, 48, 67, 8, 50, P.goldBright, 'brass');
  boxSafe(g, 71, 6, 49, 72, 9, 52, P.goldBright, 'brass');
  // Smooth glass objective lens
  drawEllipsoid(g, 77, 7, 52, 1.2, 1.8, 1.8, P.glassSkyFlat, 'glass');

  // Burst leather doubloon pouch on right sandbank
  drawEllipsoid(g, 72, 8, 30, 6.2, 5.5, 6.0, P.leatherPouch, 'fur');
  boxSafe(g, 68, 11, 28, 76, 12, 33, P.leatherGrip, 'fur');
  drawEllipsoid(g, 69, 6, 36, 5.5, 3.0, 4.5, P.goldCoin, 'brass');

  // Coiled hemp mooring rope embedded cleanly into left-front sandbar (y = 1..5)
  for (let r = 2; r <= 7; r += 2) {
    for (let a = 0; a < 36; a += 1) {
      const ang = (a / 36) * Math.PI * 2;
      const rx = 12 + Math.cos(ang) * r;
      const rz = 56 + Math.sin(ang) * r;
      boxSafe(g, rx, 1, rz, rx, 5, rz, r % 4 === 0 ? P.ropeHemp : P.ropeDark, 'thatch');
    }
  }

  // Caged Brass Ship's Lantern grounded on stacked left plank corner
  boxSafe(g, 7, 4, 29, 17, 7, 39, P.oakShipXY, 'timber');
  boxSafe(g, 8, 8, 30, 16, 9, 38, P.ironBand, 'iron');
  // Glowing amber core (2x2x2+ so emissive_rune survives LOD1)
  boxSafe(g, 11, 10, 33, 13, 16, 35, P.amberFlame, 'emissive_rune');
  // Smooth glass lantern panels
  for (let y = 10; y <= 16; y += 1) {
    for (let i = 10; i <= 14; i += 1) {
      setSafe(g, i, y, 31, P.glassLanternWarm, 'glass');
      setSafe(g, i, y, 37, P.glassLanternWarm, 'glass');
      setSafe(g, 9, y, i + 21, P.glassLanternWarm, 'glass');
      setSafe(g, 15, y, i + 21, P.glassLanternWarm, 'glass');
    }
  }
  // Iron corner cage bars + brass dome cap & carry ring
  for (const [lx, lz] of [[9, 31], [15, 31], [9, 37], [15, 37]]) {
    boxSafe(g, lx, 9, lz, lx, 17, lz, P.ironBand, 'iron');
  }
  boxSafe(g, 8, 17, 30, 16, 18, 38, P.brassTrim, 'brass');
  boxSafe(g, 10, 19, 32, 14, 20, 36, P.goldBright, 'brass');
  boxSafe(g, 11, 21, 33, 13, 22, 35, P.brassAntique, 'brass');

  return finishTrs('trs_pirate_cove_overflowing_booty_pile', g, ctx, {
    forbidStaticWater: true,
    polityId: 'black_sail_brotherhood',
    subBiome: 'coastal_saltmarsh_harbor',
  });
}

export const TREASURE_HOARDS_A_BUILDERS = Object.freeze({
  trs_dragon_lair_gold_hoard_mound: buildDragonLairGoldHoardMound,
  trs_royal_crown_vault_display_case: buildRoyalCrownVaultDisplayCase,
  trs_pirate_cove_overflowing_booty_pile: buildPirateCoveOverflowingBootyPile,
});
