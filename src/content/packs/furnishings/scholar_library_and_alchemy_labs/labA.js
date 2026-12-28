/**
 * @file src/content/packs/furnishings/scholar_library_and_alchemy_labs/labA.js
 * Shared pure-JS micro-voxel craft helpers + arcane academy, library, and alchemist
 * hero centerpieces 1-3 of `pack_scholar_library_and_alchemy_labs` (0.025m craft,
 * zero Three.js imports):
 *   1. lab_alchemist_copper_distillation_still (~2.20m x 2.10m x 1.20m) [silver_spire_academy]
 *   2. lab_runesmith_enchanting_lectern_pedestal (~1.70m x 1.90m x 1.50m) [silver_spire_academy]
 *   3. lab_arcane_scroll_wheel_and_codex_rack (~2.10m x 2.20m x 1.20m) [silver_spire_academy]
 *
 * Strictly canonical semantic materials, zero untagged fallbacks, zero static fluids,
 * orthogonal face-tangent timber/stone grain painters, and 6-connected even-aligned
 * geometry grounded at y === 0 (rawPruned === 0) at both LOD0 and LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_LAB_MATERIALS = Object.freeze(new Set([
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

export function hash2(x, z, seed = 53) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeLabGrid(dimX, dimY, dimZ, materialKeys) {
  const clean = [...new Set(materialKeys)];
  if (clean.length > 12) {
    throw new Error(`Material key count ${clean.length} exceeds draw-call budget (12) in pack_scholar_library_and_alchemy_labs`);
  }
  for (const key of clean) {
    if (!CANONICAL_LAB_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_scholar_library_and_alchemy_labs`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: clean,
  });
}

export function makeLabPalettes() {
  return {
    // Oak, dark oak, walnut & aged mahogany timber (orthogonal face-tangent grain)
    oakXY: paint('timber', 0x7a502c, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakZY: paint('timber', 0x6e4726, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakXZ: paint('timber', 0x865932, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.08 }),
    darkOakXY: paint('timber', 0x4d301c, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    darkOakZY: paint('timber', 0x432917, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    darkOakXZ: paint('timber', 0x573720, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.07 }),
    walnutXY: paint('timber', 0x3e2416, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    walnutZY: paint('timber', 0x341e12, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    walnutXZ: paint('timber', 0x482b1b, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.07 }),
    walnutTrim: paint('timber', 0x5a3723, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.07 }),
    endgrain: paint('endgrain', 0xb68a56, { variance: 0.07 }),
    endgrainDark: paint('endgrain', 0x744c29, { variance: 0.07 }),
    cork: paint('endgrain', 0xaf8456, { variance: 0.07 }),

    // Dressed stone, slate, granite, obsidian & veined cream marble
    slateXZ: paint('ashlar', 0x3e444d, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 }),
    slateXY: paint('ashlar', 0x373c44, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    slateZY: paint('ashlar', 0x32373e, { plane: 'zy', courseH: 4, blockW: 8, variance: 0.07 }),
    obsidianXZ: paint('ashlar', 0x1d1b28, { plane: 'xz', blockW: 8, blockD: 8, mortar: false, variance: 0.08 }),
    obsidianXY: paint('ashlar', 0x1a1824, { plane: 'xy', courseH: 5, blockW: 8, mortar: false, variance: 0.08 }),
    obsidianEdge: (x, y, z) => ((x + y * 2 + z) % 7 === 0 ? 0x3a354d : 0x262334),
    limestoneXY: paint('ashlar', 0x9b9588, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.07 }),
    limestoneZY: paint('ashlar', 0x918b7e, { plane: 'zy', courseH: 5, blockW: 10, variance: 0.07 }),
    limestoneXZ: paint('ashlar', 0xa6a092, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 }),
    graniteXZ: paint('ashlar', 0x676b72, { plane: 'xz', blockW: 6, blockD: 6, mortar: false, variance: 0.09 }),
    graniteXY: paint('ashlar', 0x5c6068, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.09 }),
    graniteLight: paint('ashlar', 0x7c818a, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.08 }),
    marbleXZ: paint('ashlar', 0xe0d8c6, { plane: 'xz', blockW: 10, blockD: 10, mortar: false, variance: 0.05 }),
    marbleXY: paint('ashlar', 0xd9d0bc, { plane: 'xy', courseH: 6, blockW: 10, mortar: false, variance: 0.05 }),
    marbleVeined: (x, y, z) => {
      const vein = Math.abs(Math.sin(x * 0.21 + y * 0.16 + Math.cos(z * 0.19) * 1.5));
      if (vein > 0.93) return 0xb1a690;
      return ((Math.floor(x / 5) + Math.floor(y / 6) + Math.floor(z / 5)) & 1) === 0 ? 0xe3dbc9 : 0xd8ceba;
    },
    marbleTrim: paint('ashlar', 0xc7bca8, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),

    // Metals (canonical: iron, forged_metal, brass) — burnished copper alembic hues live on 'brass'
    iron: paint('metal', 0x2f333b, { variance: 0.07 }),
    ironDark: paint('metal', 0x1e2127, { variance: 0.06 }),
    forged: paint('metal', 0x5b626e, { variance: 0.07 }),
    steelBright: paint('metal', 0xbac4cf, { variance: 0.05 }),
    brass: paint('metal', 0xc99632, { variance: 0.06 }),
    brassBright: paint('metal', 0xe4be56, { variance: 0.05 }),
    brassDark: paint('metal', 0x87601e, { variance: 0.06 }),
    goldFossil: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xdca93e : 0xbd8928,
    goldFossilBright: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xeac75c : 0xcfa038,
    alembic: paint('metal', 0xc26a36, { variance: 0.07 }),
    alembicBright: paint('metal', 0xde8b52, { variance: 0.06 }),
    alembicDark: paint('metal', 0x8a4520, { variance: 0.07 }),
    alembicPatina: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5c8c7c : 0x9b5a34,

    // Plaster: parchment, pages, beeswax, museum velvet-cream card labels (RGB <= 0xf0)
    parchment: paint('plaster', 0xe1d3b0, { plane: 'xz', variance: 0.05 }),
    parchmentXY: paint('plaster', 0xdfd0ab, { plane: 'xy', variance: 0.04 }),
    parchmentEdge: paint('plaster', 0xc4b086, { plane: 'xy', variance: 0.05 }),
    pageCream: paint('plaster', 0xe2d7be, { plane: 'xz', variance: 0.04 }),
    waxCream: paint('plaster', 0xe2cf9e, { plane: 'xy', variance: 0.06 }),
    waxDrip: paint('plaster', 0xc9ae74, { plane: 'xy', variance: 0.06 }),
    labelCream: paint('plaster', 0xe0d6be, { plane: 'xy', variance: 0.04 }),
    vitrineBaize: paint('plaster', 0x3b333a, { plane: 'xz', variance: 0.05 }),
    vitrineBack: paint('plaster', 0x2f2830, { plane: 'xy', variance: 0.05 }),

    // Textiles, bindings, wax seals, lavender & linen wraps (RGB <= 0xf0)
    crimson: paint('silk', 0x8e2228, { variance: 0.08 }),
    crimsonBright: paint('silk', 0xb83036, { variance: 0.06 }),
    waxSealRed: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xa82024 : 0x8a171b,
    royalBlue: paint('silk', 0x23447c, { variance: 0.07 }),
    royalBlueBright: paint('silk', 0x325ea0, { variance: 0.06 }),
    velvetEmerald: paint('silk', 0x225a3c, { variance: 0.07 }),
    ochreSilk: paint('silk', 0xc8922e, { variance: 0.07 }),
    twine: paint('silk', 0xa68854, { variance: 0.07 }),
    burlap: paint('silk', 0x9b8058, { variance: 0.09 }),
    burlapDark: paint('silk', 0x7a6242, { variance: 0.08 }),
    linenWrap: paint('silk', 0xcbbda0, { variance: 0.06 }),
    lavender: (x, y, z) => ((x + y * 2 + z) & 1) === 0 ? 0x7e5ca8 : 0x9a78c4,
    lavenderDark: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5c4082 : 0x704e98,
    chamomileGold: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xdca836 : 0xc08a24,
    driedRose: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9e404a : 0x82303a,

    // Leather & hide bindings (canonical semantic key 'fur')
    leather: paint('fur', 0x6a3c22, { variance: 0.08 }),
    leatherBurgundy: paint('fur', 0x581f1e, { variance: 0.08 }),
    leatherDark: paint('fur', 0x3e2214, { variance: 0.07 }),
    leatherNavy: paint('fur', 0x1e2c48, { variance: 0.07 }),

    // Preserved obsidian scale (canonical semantic key 'scale')
    obsidianScale: (x, y, z) => {
      const sheen = ((x * 3 + y * 5 + z * 2) % 7);
      if (sheen === 0) return 0x3c4462;
      if (sheen === 1) return 0x26293c;
      if (sheen === 2) return 0x181a24;
      return 0x1e2130;
    },
    obsidianScaleRim: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x566082 : 0x323952,

    // Glazed ceramics, spice jars & tinted apothecary vessels
    glazeEmerald: paint('glaze', 0x2a7a56, { variance: 0.07 }),
    glazeAmber: paint('glaze', 0xcc822a, { variance: 0.07 }),
    glazeCobalt: paint('glaze', 0x2b5590, { variance: 0.08 }),
    glazeCeladon: paint('glaze', 0x6c9c86, { variance: 0.07 }),
    glazePlum: paint('glaze', 0x6e3c78, { variance: 0.07 }),
    glazeCrimson: paint('glaze', 0x9c3230, { variance: 0.07 }),
    glazeCream: paint('glaze', 0xdcd2ba, { variance: 0.05 }),
    glazeTeal: paint('glaze', 0x287886, { variance: 0.07 }),
    glazeAmethystDark: paint('glaze', 0x5c2c7e, { variance: 0.08 }),
    glazeAmethystMid: paint('glaze', 0x864ab0, { variance: 0.07 }),
    stoneware: paint('glaze', 0x9e8c74, { variance: 0.07 }),

    // Translucent glass panes, bell jars & flasks (smooth panel tint avoids checkerboard moire and lets greedy meshing collapse panes cleanly)
    glassClear: (x, y) => (y % 12 === 0 ? 0xc0dce6 : 0xb4d0dc),
    glassGreenTint: (x, y) => (y % 8 === 0 ? 0x92c8a0 : 0x7cb48a),
    glassAmberTint: (x, y) => (y % 8 === 0 ? 0xd2a25c : 0xbc8c48),
    glassCyanTint: (x, y) => (y % 8 === 0 ? 0x8ad0ec : 0x6cb8dc),
    glassBlueTint: (x, y) => (y % 8 === 0 ? 0x86b2da : 0x6e9cc4),
    glassVioletTint: (x, y) => (y % 8 === 0 ? 0xbe94dc : 0xa074c4),

    // Foliage & dried botanicals
    sageLeaf: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x6f8d68 : 0x829f7a,
    sageDark: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x4f684a : 0x5d7856,
    herbFresh: (x, y, z) => ((x + y * 2 + z * 3) & 1) === 0 ? 0x3b7838 : 0x529248,
    herbCrushed: (x, y, z) => ((x * 3 + z * 5) & 1) === 0 ? 0x467e36 : 0x629e4a,
    stemDry: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x687246 : 0x555e38,

    // Emissive rune accents (spirit burner, cerulean prism, amethyst cavern, glowing tonic, candles)
    spiritEmerald: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x54f096 : 0x26c878,
    spiritAmber: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffd858 : 0xf4a024,
    flameCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffe88c : 0xffc64a,
    flameOuter: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff9a28 : 0xee7418,
    ceruleanCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xc8f6ff : 0x70dcff,
    ceruleanOuter: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x32a8f0 : 0x1a82d2,
    amethystGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xd46cff : 0xa83ce8,
    amethystCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf2b4ff : 0xcc64ff,
    tonicAmber: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffcc42 : 0xee8c14,
    tonicCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffee88 : 0xffb228,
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

export function drawOctagonCap(g, cx, y, cz, rx, rz, colorOrFn, matKey) {
  const irx = Math.ceil(rx + 0.5);
  const irz = Math.ceil(rz + 0.5);
  for (let dz = -irz; dz <= irz; dz += 1) {
    for (let dx = -irx; dx <= irx; dx += 1) {
      const nx = Math.abs(dx) / Math.max(0.5, rx);
      const nz = Math.abs(dz) / Math.max(0.5, rz);
      if (nx <= 1.02 && nz <= 1.02 && (nx + nz) <= 1.43) {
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
 * Strictly 6-connected tapered beam using orthogonal axis stepping so curved
 * caliper arms, condenser coils, braces, and hanging cords survive pruning and LOD1.
 */
export function drawBeam(g, p0, p1, r0, r1, colorOrFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.2));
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
        if (r >= 0.72) {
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
 * Even-aligned 2x2x2 block stamper for 6-connected tubes and wheel rims that
 * remain completely unbroken after step=2 LOD1 downsampling.
 */
export function stampEven2(g, x, y, z, colFn, matKey) {
  const bx = Math.floor(x / 2) * 2;
  const by = Math.floor(y / 2) * 2;
  const bz = Math.floor(z / 2) * 2;
  fillBox(g, bx, by, bz, bx + 1, by + 1, bz + 1, colFn, matKey);
}

/**
 * Traces a 6-connected even-aligned 2-vox tube through an ordered polyline of [x,y,z] waypoints.
 */
export function drawEvenTube(g, points, colFn, matKey) {
  let prev = null;
  for (let i = 0; i < points.length; i += 1) {
    const cur = [
      Math.round(points[i][0] / 2) * 2,
      Math.round(points[i][1] / 2) * 2,
      Math.round(points[i][2] / 2) * 2,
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
        stampEven2(g, px, py, pz, colFn, matKey);
      }
    }
    stampEven2(g, cur[0], cur[1], cur[2], colFn, matKey);
    prev = cur;
  }
}

export function drawEvenRingZY(g, xEven, cy, cz, radius, colFn, matKey, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    pts.push([xEven, cy + Math.sin(a) * radius, cz + Math.cos(a) * radius]);
  }
  drawEvenTube(g, pts, colFn, matKey);
}

export function drawFlask(g, cx, yBase, cz, bodyR, bodyH, neckH, bodyFn, bodyMat, stopperFn) {
  for (let y = yBase; y < yBase + bodyH; y += 1) {
    const t = (y - yBase) / Math.max(1, bodyH - 1);
    const rr = bodyR * Math.sqrt(Math.max(0.18, 1 - Math.pow(t - 0.36, 2) * 1.45));
    drawCap(g, cx, y, cz, rr, bodyFn, bodyMat);
  }
  for (let y = yBase + bodyH; y < yBase + bodyH + neckH; y += 1) {
    drawCap(g, cx, y, cz, Math.max(1.0, bodyR * 0.38), bodyFn, bodyMat);
  }
  drawCap(g, cx, yBase + bodyH + neckH, cz, Math.max(1.2, bodyR * 0.48), bodyFn, bodyMat);
  drawCap(g, cx, yBase + bodyH + neckH + 1, cz, Math.max(1.0, bodyR * 0.36), stopperFn, 'endgrain');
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

export function finishLab(id, g, ctx = {}, extra = {}) {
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
 * 1. `lab_alchemist_copper_distillation_still` (2.20m x 2.10m x 1.20m)
 * Stone-and-oak alchemical workbench holding a burnished alembic dome (brass),
 * sweeping curved 2-vox 6-connected condenser coil tubing, tinted glass-glaze flasks,
 * helical cooling tower with glowing emerald catalyst rod, and emerald-amber
 * emissive_rune spirit burner.
 * Occupied bounds: x = 4..91 (88 vox = 2.20m), y = 0..83 (84 vox = 2.10m), z = 4..51 (48 vox = 1.20m).
 */
export function buildAlchemistCopperDistillationStill(ctx = {}) {
  const id = 'lab_alchemist_copper_distillation_still';
  const g = makeLabGrid(96, 92, 56, [
    'stone', 'ashlar', 'timber', 'endgrain', 'brass', 'iron',
    'forged_metal', 'plaster', 'fur', 'glaze', 'glass', 'emissive_rune',
  ]);
  const P = makeLabPalettes();

  // 1. Grounded slate-stone hearth plinth base (x = 4..91, y = 0..3, z = 4..51)
  fillBox(g, 4, 0, 4, 91, 2, 51, P.slateXZ, 'stone');
  fillBox(g, 5, 3, 5, 90, 3, 50, P.limestoneXZ, 'ashlar');

  // Four carved limestone masonry legs / left stone distillation hearth chassis
  for (const [px, pz] of [[4, 4], [4, 45], [42, 4], [42, 45]]) {
    fillBox(g, px, 3, pz, px + 6, 31, pz + 6, P.limestoneXY, 'ashlar');
    fillBox(g, px - 0, 3, pz, px + 6, 5, pz + 6, P.slateXY, 'stone');
    fillBox(g, px, 29, pz, px + 6, 31, pz + 6, P.graniteXY, 'ashlar');
  }
  // Recessed stone side & back panels under left distillation hearth bay (x = 6..46, y = 4..31)
  fillBox(g, 6, 4, 6, 46, 31, 9, P.limestoneXY, 'ashlar');
  fillBox(g, 6, 4, 9, 9, 31, 46, P.limestoneZY, 'ashlar');
  fillBox(g, 4, 10, 6, 47, 12, 48, P.slateXZ, 'stone');
  // Hollow front stone archway framing lower fuel & carboy storage bay
  fillBox(g, 10, 26, 45, 42, 31, 49, P.limestoneXY, 'ashlar');
  for (let x = 11; x <= 41; x += 1) {
    const nx = (x - 26) / 15;
    const archY = Math.round(22 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 5);
    fillBox(g, x, archY, 45, x, 31, 49, P.limestoneXY, 'ashlar');
  }
  // Lower storage carboys seated squarely on shelf y = 13
  drawFlask(g, 18, 13, 28, 4.4, 10, 4, P.glazeAmber, 'glaze', P.cork);
  drawFlask(g, 33, 13, 24, 4.0, 9, 4, P.glazeCobalt, 'glaze', P.cork);
  fillBox(g, 26, 13, 35, 32, 20, 41, P.glazeEmerald, 'glaze');
  drawCap(g, 29, 21, 38, 2.0, P.cork, 'endgrain');

  // 2. Right oak apothecary drawer cabinet & lower storage shelf (x = 48..91, y = 4..31)
  fillBox(g, 48, 4, 6, 91, 31, 49, (x, y, z) => (
    x >= 90 ? P.oakZY(x, y, z) : P.oakXY(x, y, z)
  ), 'timber');
  // Hollow lower right front shelf alcove for large wicker-bound stoneware jugs
  clearSafeBox(g, 52, 6, 12, 86, 16, 49);
  fillBox(g, 52, 6, 12, 86, 7, 49, P.darkOakXZ, 'timber');
  fillBox(g, 52, 16, 12, 86, 17, 49, P.darkOakXZ, 'timber');
  drawFlask(g, 60, 8, 28, 3.8, 7, 2, P.stoneware, 'glaze', P.cork);
  drawFlask(g, 73, 8, 26, 4.0, 6, 2, P.glazeTeal, 'glaze', P.cork);
  fillBox(g, 80, 8, 30, 85, 13, 35, P.glazeAmber, 'glaze');
  drawCap(g, 82.5, 14, 32.5, 1.6, P.cork, 'endgrain');
  // Rolled spare brass condenser coil resting neatly on lower right alcove shelf (y = 8..9 flush on y = 7)
  drawEvenTube(g, [[66, 8, 39], [72, 8, 43], [77, 8, 40], [72, 8, 36], [66, 8, 39]], P.alembicBright, 'brass');
  // Two crisp oak apothecary drawers across upper right front (y = 19..29)
  for (const dx of [51, 70]) {
    fillBox(g, dx, 19, 49, dx + 17, 29, 50, P.darkOakXY, 'timber');
    fillBox(g, dx + 1, 20, 50, dx + 16, 28, 50, P.oakXY, 'timber');
    fillBox(g, dx + 6, 23, 50, dx + 11, 25, 51, P.brassBright, 'brass');
  }
  // Carved oak side-panel framing on east elevation (x = 91)
  fillBox(g, 91, 8, 12, 91, 28, 42, P.darkOakZY, 'timber');
  fillBox(g, 91, 10, 14, 91, 26, 40, P.oakZY, 'timber');
  fillBox(g, 91, 17, 25, 91, 19, 29, P.brass, 'brass');

  // 3. Thick dual-material workbench top (y = 32..35): slate hearth slab + oak butcher block
  fillBox(g, 4, 32, 4, 49, 34, 51, P.graniteXZ, 'ashlar');
  fillBox(g, 4, 35, 4, 49, 35, 51, P.slateXZ, 'stone');
  fillBox(g, 50, 32, 4, 91, 35, 51, P.oakXZ, 'timber');
  fillBox(g, 50, 32, 51, 91, 35, 51, P.endgrain, 'endgrain');
  fillBox(g, 4, 33, 51, 91, 34, 51, P.brass, 'brass');
  fillBox(g, 4, 33, 4, 91, 34, 4, P.brassDark, 'brass');
  for (const bx of [12, 48, 84]) {
    fillBox(g, bx, 32, 50, bx + 3, 35, 51, P.brassBright, 'brass');
  }

  // 4. Forged-iron tripod ring stand & EMERALD-AMBER spirit burner (cx = 26, cz = 27)
  const bx = 26;
  const bz = 27;
  // Grounded iron burner saucer tray
  drawCap(g, bx, 36, bz, 11.5, P.ironDark, 'iron');
  // Four sturdy 2-vox forged-iron tripod legs angled slightly inward to support boiler ring at y = 47..48
  const legCorners = [[-9, -9], [9, -9], [-9, 9], [9, 9]];
  for (const [ox, oz] of legCorners) {
    drawBeam(g, [bx + ox, 36, bz + oz], [bx + ox * 0.72, 48, bz + oz * 0.72], 1.15, 1.05, P.iron, 'iron');
  }
  // Heavy riveted wrought-iron heat support ring (y = 47..49)
  for (let a = 0; a < 48; a += 1) {
    const th = (a / 48) * Math.PI * 2;
    const rx = Math.round(bx + Math.cos(th) * 8.5);
    const rz = Math.round(bz + Math.sin(th) * 8.5);
    fillBox(g, rx, 47, rz, rx + 1, 49, rz + 1, P.forged, 'forged_metal');
  }
  // Brass spirit burner lamp resting squarely on iron tray y = 37..41
  drawCap(g, bx, 37, bz, 5.2, P.brassDark, 'brass');
  drawCap(g, bx, 38, bz, 5.6, P.brass, 'brass');
  drawCap(g, bx, 39, bz, 4.6, P.brassBright, 'brass');
  drawCap(g, bx, 40, bz, 2.6, P.iron, 'iron');
  // Glowing emerald-amber emissive_rune spirit flame rising directly under boiler bottom!
  drawEllipsoid(g, bx, 43, bz, 3.8, 3.4, 3.8, (x, y, z) => (
    Math.hypot(x - bx, z - bz) <= 2.2 ? P.spiritAmber : P.spiritEmerald
  ), 'emissive_rune');
  fillBox(g, bx - 1, 41, bz - 1, bx + 1, 46, bz + 1, P.spiritEmerald, 'emissive_rune');
  fillBox(g, bx - 2, 42, bz - 2, bx + 2, 44, bz + 2, P.spiritAmber, 'emissive_rune');

  // 5. Gleaming burnished alembic boiler & onion-dome head (semantic key 'brass', y = 47..83!)
  for (let y = 47; y <= 61; y += 1) {
    const t = (y - 54) / 7.5;
    const r = Math.max(5.5, 10.6 * Math.sqrt(Math.max(0.25, 1 - t * t * 0.65)));
    const shade = (x, yy, z) => {
      if (yy === 54 || yy === 55) return P.alembicDark(x, yy, z);
      if (z >= bz + 4) return P.alembicBright(x, yy, z);
      if (yy === 47 && ((x + z) % 5 === 0)) return P.alembicPatina(x, yy, z);
      return P.alembic(x, yy, z);
    };
    drawCap(g, bx, y, bz, r, shade, 'brass');
  }
  // Riveted flanged waist belt & brass sight-glass pressure gauge on front-left of boiler
  drawCap(g, bx, 55, bz, 11.4, P.brassDark, 'brass');
  drawCap(g, bx, 56, bz, 11.4, P.brassBright, 'brass');
  for (let a = 0; a < 12; a += 1) {
    const th = (a / 12) * Math.PI * 2;
    setSafe(g, bx + Math.cos(th) * 11.1, 56, bz + Math.sin(th) * 11.1, P.ironDark, 'iron');
  }
  // Left-side pressure dial & valve handwheel
  fillBox(g, bx - 14, 54, bz - 1, bx - 10, 57, bz + 2, P.brassDark, 'brass');
  fillBox(g, bx - 15, 52, bz - 2, bx - 13, 59, bz + 3, P.brassBright, 'brass');
  fillBox(g, bx - 15, 53, bz - 1, bx - 15, 58, bz + 2, P.labelCream, 'plaster');
  setSafe(g, bx - 15, 56, bz, P.ironDark, 'iron');
  setSafe(g, bx - 15, 55, bz + 1, P.ironDark, 'iron');
  // Front thermometer/level glass sight tube framed in brass collars
  fillBox(g, bx - 2, 50, bz + 10, bx + 2, 59, bz + 12, P.brass, 'brass');
  fillBox(g, bx - 1, 51, bz + 11, bx + 1, 58, bz + 12, P.glassGreenTint, 'glass');
  fillBox(g, bx, 51, bz + 11, bx, 55, bz + 11, P.spiritEmerald, 'emissive_rune');

  // Tapered alembic onion dome hood (y = 62..83 -> exact 2.10m peak!)
  for (let y = 62; y <= 83; y += 1) {
    let r = 8.4;
    if (y <= 64) r = 8.4 - (y - 62) * 0.4;
    else if (y <= 71) r = 7.4 + Math.sin(((y - 64) / 7) * Math.PI) * 2.4;
    else if (y <= 77) r = 7.4 - (y - 71) * 0.72;
    else r = Math.max(2.0, 3.2 - (y - 77) * 0.25);
    const domeCol = y === 62 || y === 78 ? P.brassBright : (y >= 81 ? P.alembicDark : P.alembic);
    drawCap(g, bx, y, bz, r, domeCol, 'brass');
  }
  // Crown brass dome collar knob peaking cleanly at y = 83
  fillBox(g, bx - 2, 82, bz - 2, bx + 2, 83, bz + 2, P.brassBright, 'brass');

  // 6. Open-frame Cooling Condenser Tower (cx = 48, cz = 26, y = 36..72) with helical 2-vox coil!
  const cx = 48;
  const cz = 26;
  fillBox(g, cx - 7, 36, cz - 7, cx + 7, 38, cz + 7, P.brassDark, 'brass');
  fillBox(g, cx - 6, 39, cz - 6, cx + 6, 39, cz + 6, P.brass, 'brass');
  // 4 even-aligned brass corner stanchions framing the condenser cylinder
  for (const [ox, oz] of [[-6, -6], [4, -6], [-6, 4], [4, 4]]) {
    fillBox(g, cx + ox, 38, cz + oz, cx + ox + 1, 71, cz + oz + 1, P.brass, 'brass');
  }
  // Top brass cap collar ring
  fillBox(g, cx - 7, 69, cz - 7, cx + 7, 71, cz + 7, P.brassDark, 'brass');
  fillBox(g, cx - 5, 72, cz - 5, cx + 5, 73, cz + 5, P.brassBright, 'brass');
  // Central glowing emerald alchemy catalyst core rod (zero static fluids!)
  fillBox(g, cx - 1, 39, cz - 1, cx + 1, 69, cz + 1, P.spiritEmerald, 'emissive_rune');
  fillBox(g, cx, 42, cz, cx, 66, cz, P.spiritAmber, 'emissive_rune');
  // Genuine 3D helical 2-vox 6-connected condenser coil tubing spiraling down inside tower!
  const coilPts = [];
  for (let i = 0; i <= 72; i += 1) {
    const t = i / 72;
    const ang = t * Math.PI * 6;
    coilPts.push([
      cx + Math.cos(ang) * 4.4,
      68 - t * 24,
      cz + Math.sin(ang) * 4.4,
    ]);
  }
  drawEvenTube(g, coilPts, P.alembicBright, 'brass');
  // Translucent cyan-green glass jacket panels on outer faces so coil & core glow right through
  for (const fz of [cz - 6, cz + 6]) {
    fillBox(g, cx - 4, 41, fz, cx + 4, 67, fz, P.glassGreenTint, 'glass');
  }
  for (const fx of [cx - 6, cx + 6]) {
    fillBox(g, fx, 41, cz - 4, fx, 67, cz + 4, P.glassGreenTint, 'glass');
  }

  // Sweeping curved 2-vox swan-neck condenser bridge linking alembic dome top -> condenser tower top!
  drawEvenTube(g, [
    [bx + 2, 78, bz],
    [bx + 6, 82, bz],
    [bx + 12, 82, bz],
    [bx + 17, 79, bz],
    [bx + 20, 74, bz],
    [cx - 2, 72, cz],
  ], P.alembicBright, 'brass');
  // Riveted brass collar ring & small brass pressure petcock wheel atop swan-neck
  fillBox(g, bx + 6, 78, bz - 2, bx + 8, 82, bz + 2, P.brassBright, 'brass');
  fillBox(g, 37, 82, bz - 1, 39, 83, bz + 1, P.brassBright, 'brass');
  // Tapered iron-and-brass clamp stanchion bracing swan-neck cleanly onto stone hearth slab
  drawCap(g, 38, 36, bz, 2.8, P.ironDark, 'iron');
  fillBox(g, 37, 37, bz - 1, 39, 54, bz + 1, P.iron, 'iron');
  fillBox(g, 37, 55, bz - 1, 38, 79, bz, P.forged, 'forged_metal');
  fillBox(g, 36, 54, bz - 2, 40, 56, bz + 2, P.brass, 'brass');
  fillBox(g, 36, 76, bz - 2, 40, 80, bz + 2, P.brass, 'brass');

  // 7. Coil outlet tube -> large tinted glass receiving flask seated in iron cradle (x = 64, z = 26)
  drawEvenTube(g, [
    [cx + 4, 44, cz],
    [cx + 10, 44, cz],
    [cx + 14, 48, cz],
    [64, 52, 26],
  ], P.alembic, 'brass');
  // Wrought-iron receiving flask ring stand
  drawCap(g, 64, 36, 26, 6.2, P.ironDark, 'iron');
  fillBox(g, 58, 36, 20, 60, 42, 22, P.iron, 'iron');
  fillBox(g, 68, 36, 20, 70, 42, 22, P.iron, 'iron');
  fillBox(g, 58, 36, 30, 60, 42, 32, P.iron, 'iron');
  fillBox(g, 68, 36, 30, 70, 42, 32, P.iron, 'iron');
  // Tinted green glass receiving globe with glowing emerald-amber distillate interior core
  drawEllipsoid(g, 64, 43, 26, 4.0, 3.6, 4.0, (x, y, z) => (
    y <= 43 ? P.spiritEmerald : P.spiritAmber
  ), 'emissive_rune');
  drawFlask(g, 64, 38, 26, 5.4, 11, 4, (x, y, z) => (
    y >= 44 || Math.hypot(x - 64, z - 26) >= 4.2 ? P.glassGreenTint(x, y, z) : P.spiritEmerald(x, y, z)
  ), 'glass', P.cork);
  // Cork ring gasket cradling receiver flask neck
  drawCap(g, 64, 49, 26, 3.0, P.brassBright, 'brass');

  // 8. Right oak tiered reagent & flask hutch rack (x = 66..90, z = 6..19, y = 36..67)
  fillBox(g, 66, 36, 6, 90, 67, 8, P.darkOakXY, 'timber');
  for (const rx of [66, 88]) {
    fillBox(g, rx, 36, 6, rx + 2, 67, 19, P.walnutZY, 'timber');
  }
  fillBox(g, 66, 49, 6, 90, 51, 19, P.oakXZ, 'timber');
  fillBox(g, 65, 65, 5, 91, 67, 20, P.walnutXZ, 'timber');
  fillBox(g, 65, 67, 19, 91, 67, 20, P.brassBright, 'brass');
  // Lower rack flasks (seated on y = 36)
  drawFlask(g, 71, 36, 13, 2.4, 7, 2, P.glazeAmber, 'glaze', P.cork);
  drawFlask(g, 78, 36, 14, 2.8, 6, 2, P.glassBlueTint, 'glass', P.cork);
  drawFlask(g, 84, 36, 13, 2.2, 8, 2, P.glazePlum, 'glaze', P.cork);
  // Upper rack flasks + small glowing tonic phial (seated on y = 52)
  drawFlask(g, 71, 52, 13, 2.2, 6, 2, P.glazeCobalt, 'glaze', P.cork);
  fillBox(g, 76, 52, 11, 80, 58, 15, P.spiritAmber, 'emissive_rune');
  fillBox(g, 77, 59, 12, 79, 60, 14, P.cork, 'endgrain');
  drawFlask(g, 84, 52, 13, 2.4, 7, 2, P.glazeCrimson, 'glaze', P.cork);

  // 9. Front-right open leather alchemical formula ledger & graduated glassware (z = 32..47)
  fillBox(g, 70, 36, 34, 88, 36, 47, P.leatherBurgundy, 'fur');
  fillBox(g, 71, 37, 35, 78, 38, 46, P.pageCream, 'plaster');
  fillBox(g, 80, 37, 35, 87, 38, 46, P.pageCream, 'plaster');
  fillBox(g, 79, 37, 35, 79, 37, 46, P.leatherDark, 'fur');
  // Delicate sepia-ink formula diagram & broken marginalia lines (avoids heavy stripe banding)
  fillBox(g, 73, 38, 37, 76, 38, 40, P.brassDark, 'brass');
  fillBox(g, 74, 38, 38, 75, 38, 39, P.pageCream, 'plaster');
  setSafe(g, 74, 38, 43, P.alembicDark, 'brass');
  fillBox(g, 72, 38, 43, 76, 38, 43, P.brassDark, 'brass');
  fillBox(g, 81, 38, 37, 85, 38, 37, P.darkOakXY, 'timber');
  fillBox(g, 81, 38, 40, 86, 38, 40, P.darkOakXY, 'timber');
  fillBox(g, 81, 38, 43, 84, 38, 43, P.darkOakXY, 'timber');
  drawFlask(g, 61, 36, 42, 2.5, 6, 2, P.glassAmberTint, 'glass', P.cork);
  fillBox(g, 53, 36, 41, 56, 40, 44, P.brassBright, 'brass');

  return finishLab(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 2. `lab_runesmith_enchanting_lectern_pedestal` (1.70m x 1.90m x 1.50m)
 * Carved obsidian-and-marble arcane enchanting podium holding an open leather
 * spell-grimoire beneath a glowing cerulean crystal prism lens anchored solidly
 * by twin curved 2-vox brass caliper arms + rear meridian spine & glowing beeswax candles.
 * Occupied bounds: x = 4..71 (68 vox = 1.70m), y = 0..75 (76 vox = 1.90m), z = 4..63 (60 vox = 1.50m).
 */
export function buildRunesmithEnchantingLecternPedestal(ctx = {}) {
  const id = 'lab_runesmith_enchanting_lectern_pedestal';
  const g = makeLabGrid(76, 84, 68, [
    'stone', 'ashlar', 'brass', 'iron',
    'plaster', 'silk', 'fur', 'glass', 'emissive_rune',
  ]);
  const P = makeLabPalettes();
  const cx = 37;
  const cz = 33;

  // 1. Stepped octagonal obsidian & marble dais (exact 68 x 60 = 1.70m x 1.50m footprint!)
  drawOctagonCap(g, 37.5, 0, 33.5, 33.15, 29.15, P.obsidianXZ, 'stone');
  drawOctagonCap(g, 37.5, 1, 33.5, 33.15, 29.15, P.obsidianEdge, 'stone');
  drawOctagonCap(g, 37.5, 2, 33.5, 29.5, 25.5, P.marbleXZ, 'ashlar');
  drawOctagonCap(g, 37.5, 3, 33.5, 29.5, 25.5, P.marbleVeined, 'ashlar');
  drawOctagonCap(g, 37.5, 4, 33.5, 25.8, 21.8, P.obsidianXZ, 'stone');
  drawOctagonCap(g, 37.5, 5, 33.5, 25.8, 21.8, P.brassDark, 'brass');
  drawOctagonCap(g, 37.5, 6, 33.5, 24.2, 20.2, P.obsidianXZ, 'stone');
  // Inlaid cerulean arcane compass ring & cardinal rune ticks on top dais deck (y = 6)
  for (let a = 0; a < 72; a += 1) {
    const th = (a / 72) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(th) * 21.0);
    const rz = Math.round(cz + Math.sin(th) * 17.0);
    fillBox(g, rx, 6, rz, rx + 1, 6, rz + 1, P.ceruleanOuter, 'emissive_rune');
  }
  for (const [dx, dz] of [[0, -23], [0, 23], [-27, 0], [27, 0]]) {
    fillBox(g, cx + dx - 2, 4, cz + dz - 2, cx + dx + 2, 5, cz + dz + 2, P.brassBright, 'brass');
    fillBox(g, cx + dx - 1, 5, cz + dz - 1, cx + dx + 1, 5, cz + dz + 1, P.ceruleanCore, 'emissive_rune');
  }

  // 2. Carved obsidian & marble enchanting podium column (y = 7..40)
  for (let y = 7; y <= 38; y += 1) {
    const flare = y <= 11 ? (12 - y) * 1.1 : (y >= 31 ? (y - 30) * 1.25 : 0);
    const rx = 11.5 + flare;
    const rz = 9.5 + flare * 0.8;
    const isBand = y === 12 || y === 29;
    drawOctagonCap(g, cx, y, cz, rx, rz, isBand ? P.brassDark : P.obsidianXY, isBand ? 'brass' : 'stone');
  }
  // Four projecting cream-marble & brass buttress pilasters rising up to cradle the desk
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    drawBeam(g, [cx + sx * 12, 7, cz + sz * 10], [cx + sx * 16, 39, cz + sz * 12], 2.2, 2.5, P.marbleVeined, 'ashlar');
    fillBox(g, cx + sx * 11 - 1, 7, cz + sz * 9 - 1, cx + sx * 13 + 1, 10, cz + sz * 11 + 1, P.brass, 'brass');
    fillBox(g, cx + sx * 15 - 1, 37, cz + sz * 11 - 1, cx + sx * 17 + 1, 40, cz + sz * 13 + 1, P.brassBright, 'brass');
  }
  // Recessed cardinal glowing cerulean mana conduits & inlaid brass glyphs seated solidly into shaft
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    if (dz !== 0) {
      const pz = cz + dz * 10;
      fillBox(g, cx - 4, 14, cz + dz * 8, cx + 4, 27, pz, P.brass, 'brass');
      fillBox(g, cx - 2, 15, pz + dz, cx + 2, 26, pz + dz, P.marbleTrim, 'ashlar');
      fillBox(g, cx - 1, 16, pz + dz, cx + 1, 25, pz + dz, P.ceruleanOuter, 'emissive_rune');
      setSafe(g, cx, 20, pz + dz, P.ceruleanCore, 'emissive_rune');
    } else {
      const px = cx + dx * 12;
      fillBox(g, cx + dx * 10, 14, cz - 4, px, 27, cz + 4, P.brass, 'brass');
      fillBox(g, px + dx, 15, cz - 2, px + dx, 26, cz + 2, P.marbleTrim, 'ashlar');
      fillBox(g, px + dx, 16, cz - 1, px + dx, 25, cz + 1, P.ceruleanOuter, 'emissive_rune');
    }
  }

  // 3. Broad slanted obsidian-and-brass enchanting desk (x = 18..56, z = 20..46, sloping toward +Z)
  for (let z = 20; z <= 46; z += 1) {
    const t = (z - 20) / 26;
    const topY = Math.round(45 - t * 6); // rear high y=45, front low y=39
    fillBox(g, 18, topY - 3, z, 56, topY - 1, z, P.obsidianXY, 'stone');
    fillBox(g, 18, topY, z, 56, topY, z, P.marbleXZ, 'ashlar');
    // Brass perimeter edge rails
    fillBox(g, 18, topY - 1, z, 19, topY + 1, z, P.brass, 'brass');
    fillBox(g, 55, topY - 1, z, 56, topY + 1, z, P.brass, 'brass');
  }
  // Raised gilded brass rear collar crest & front book-stopper lip
  fillBox(g, 18, 44, 19, 56, 47, 21, P.brassDark, 'brass');
  fillBox(g, 20, 46, 20, 54, 47, 20, P.brassBright, 'brass');
  fillBox(g, 18, 38, 45, 56, 41, 47, P.brassBright, 'brass');
  // Under-desk solid obsidian bridge ensuring seamless connection into column
  fillBox(g, 22, 35, 22, 52, 39, 43, P.obsidianXY, 'stone');

  // 4. Open leather spell-grimoire resting flush on sloped enchanting desk (x = 24..50, z = 24..43)
  for (let z = 24; z <= 43; z += 1) {
    const t = (z - 20) / 26;
    const deskY = Math.round(45 - t * 6);
    fillBox(g, 24, deskY + 1, z, 50, deskY + 1, z, P.leatherBurgundy, 'fur');
    if (z >= 25 && z <= 42) {
      // Left & right thick fanned cream parchment pages with deep central valley spine
      fillBox(g, 26, deskY + 2, z, 36, deskY + 3, z, P.pageCream, 'plaster');
      fillBox(g, 38, deskY + 2, z, 48, deskY + 3, z, P.pageCream, 'plaster');
      fillBox(g, 37, deskY + 2, z, 37, deskY + 2, z, P.leatherDark, 'fur');
      // Subtle brass corner bosses on cover bottom
      if (z === 42) {
        fillBox(g, 24, deskY + 1, z, 26, deskY + 2, z + 1, P.brassBright, 'brass');
        fillBox(g, 48, deskY + 1, z, 50, deskY + 2, z + 1, P.brassBright, 'brass');
      }
      // Illuminated cerulean arcane circle sigil on left page, warm sepia/gold script on right page
      if (z >= 28 && z <= 39) {
        if (z === 29 || z === 38) {
          fillBox(g, 29, deskY + 3, z, 33, deskY + 3, z, P.ceruleanOuter, 'emissive_rune');
        } else if (z === 31 || z === 36) {
          setSafe(g, 28, deskY + 3, z, P.ceruleanOuter, 'emissive_rune');
          setSafe(g, 34, deskY + 3, z, P.ceruleanOuter, 'emissive_rune');
        } else if (z === 33 || z === 34) {
          fillBox(g, 30, deskY + 3, z, 32, deskY + 3, z, P.ceruleanCore, 'emissive_rune');
        }
        if (z === 29) fillBox(g, 40, deskY + 3, z, 42, deskY + 3, z, P.crimsonBright, 'silk');
        if (z === 29) fillBox(g, 44, deskY + 3, z, 46, deskY + 3, z, P.brassDark, 'brass');
        if (z === 33) fillBox(g, 40, deskY + 3, z, 45, deskY + 3, z, P.brassDark, 'brass');
        if (z === 37) fillBox(g, 40, deskY + 3, z, 44, deskY + 3, z, P.iron, 'iron');
      }
    }
  }
  // Crimson silk ribbon bookmark draping over front lip of lectern
  fillBox(g, 36, 40, 42, 38, 42, 47, P.crimsonBright, 'silk');
  fillBox(g, 36, 33, 47, 38, 41, 47, P.crimson, 'silk');
  fillBox(g, 36, 32, 47, 38, 32, 47, P.brassBright, 'brass');

  // 5. Flanking tall brass candelabra pedestals with glowing BEESWAX CANDLES (x = 12 & 62)
  function drawWaxCandle(kx, kz, baseY, h) {
    fillBox(g, kx - 1, baseY, kz - 1, kx + 1, baseY + h - 1, kz + 1, P.waxCream, 'plaster');
    setSafe(g, kx - 1, baseY + Math.max(1, h - 2), kz + 1, P.waxDrip, 'plaster');
    setSafe(g, kx + 1, baseY + Math.max(1, h - 3), kz - 1, P.waxDrip, 'plaster');
    fillBox(g, kx, baseY + h, kz, kx, baseY + h + 1, kz, P.flameOuter, 'emissive_rune');
    fillBox(g, kx, baseY + h + 1, kz, kx, baseY + h + 2, kz, P.flameCore, 'emissive_rune');
    // Second adjacent voxel keeps flames crisp at LOD1
    setSafe(g, kx + 1, baseY + h + 1, kz, P.flameOuter, 'emissive_rune');
  }
  for (const sx of [-1, 1]) {
    const lx = cx + sx * 25;
    const lz = cz;
    // Grounded marble-and-brass floor plinth base rising smoothly from dais y = 4
    drawCap(g, lx, 4, lz, 4.5, P.obsidianXZ, 'stone');
    drawCap(g, lx, 5, lz, 3.8, P.brassDark, 'brass');
    fillBox(g, lx - 1, 6, lz - 1, lx + 1, 35, lz + 1, P.brass, 'brass');
    drawCap(g, lx, 20, lz, 2.6, P.brassBright, 'brass');
    drawCap(g, lx, 36, lz, 4.2, P.brassDark, 'brass');
    // Twin curved S-arms holding flanking side beeswax candles!
    drawBeam(g, [lx, 34, lz], [lx, 38, lz - 6], 1.0, 0.9, P.brassBright, 'brass', { bendY: -2 });
    drawBeam(g, [lx, 34, lz], [lx, 38, lz + 6], 1.0, 0.9, P.brassBright, 'brass', { bendY: -2 });
    drawCap(g, lx, 38, lz - 6, 2.4, P.brassBright, 'brass');
    drawCap(g, lx, 38, lz + 6, 2.4, P.brassBright, 'brass');
    drawWaxCandle(lx, lz, 37, 9);
    drawWaxCandle(lx, lz - 6, 39, 6);
    drawWaxCandle(lx, lz + 6, 39, 7);
    // Curved strut tying candle pedestal solidly into main podium shaft for monumental silhouette
    drawBeam(g, [cx + sx * 14, 15, cz], [lx, 20, lz], 1.1, 1.0, P.iron, 'iron');
  }
  // Two smaller corner beeswax candles seated cleanly on rear shoulders of lectern desk
  for (const kx of [22, 52]) {
    drawCap(g, kx, 45, 23, 2.4, P.brassDark, 'brass');
    drawWaxCandle(kx, 23, 46, 5);
  }

  // 6. TWIN CURVED 2-VOX BRASS CALIPER ARMS anchoring the CERULEAN CRYSTAL PRISM LENS!
  const pX = cx;
  const pY = 63;
  const pZ = cz - 1;
  // Heavy riveted brass gimbal shoulder sockets mounted firmly onto lectern top corners
  for (const sx of [-1, 1]) {
    const baseX = cx + sx * 18;
    fillBox(g, baseX - 2, 42, pZ - 2, baseX + 2, 46, pZ + 2, P.brassDark, 'brass');
    fillBox(g, baseX - 1, 46, pZ - 1, baseX + 1, 47, pZ + 1, P.brassBright, 'brass');
    // Sweeping curved 2-vox 6-connected brass caliper arm arcing out -> up -> clamping prism equatorial collar!
    drawEvenTube(g, [
      [baseX, 46, pZ],
      [cx + sx * 22, 52, pZ],
      [cx + sx * 20, 60, pZ],
      [cx + sx * 12, 63, pZ],
      [cx + sx * 8, 63, pZ],
    ], P.brassBright, 'brass');
    // Ornate gimbal clamping knuckles halfway and at collar join
    fillBox(g, cx + sx * 20 - 1, 56, pZ - 1, cx + sx * 20 + 1, 58, pZ + 1, P.brassDark, 'brass');
  }
  // Rear arching brass meridian spine rising from rear lectern crown -> upper prism apex cap!
  drawEvenTube(g, [
    [pX, 46, 20],
    [pX, 54, 18],
    [pX, 64, 18],
    [pX, 72, 24],
    [pX, 74, pZ],
  ], P.brass, 'brass');

  // Brass equatorial gimbal collar ring encircling the crystal prism waist
  for (let a = 0; a < 48; a += 1) {
    const th = (a / 48) * Math.PI * 2;
    const rx = Math.round(pX + Math.cos(th) * 8.0);
    const rz = Math.round(pZ + Math.sin(th) * 8.0);
    fillBox(g, rx, pY - 1, rz, rx + 1, pY, rz + 1, P.brassBright, 'brass');
  }
  // Four tiny radial brass prong claws gripping the crystal body directly into collar ring
  for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    fillBox(g,
      Math.min(pX + dx * 4, pX + dx * 8), pY - 1, Math.min(pZ + dz * 4, pZ + dz * 8),
      Math.max(pX + dx * 4, pX + dx * 8), pY + 1, Math.max(pZ + dz * 4, pZ + dz * 8),
      P.brass, 'brass'
    );
  }

  // Faceted octahedral CERULEAN crystal prism lens (y = 53..73, outer crown tip y = 75 = 1.90m!)
  for (let dy = -10; dy <= 10; dy += 1) {
    const r = Math.max(0.8, 6.2 * (1 - Math.abs(dy) / 10.6));
    const ir = Math.ceil(r + 0.3);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const manh = Math.abs(dx) + Math.abs(dz);
        if (manh <= r * 1.18 + 0.25) {
          const isCore = manh <= r * 0.72 && Math.abs(dy) <= 7;
          const isRidge = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          if (isCore || isRidge) {
            setSafe(g, pX + dx, pY + dy, pZ + dz, Math.abs(dy) <= 3 && manh <= 2.8 ? P.ceruleanCore : P.ceruleanOuter, 'emissive_rune');
          } else {
            setSafe(g, pX + dx, pY + dy, pZ + dz, P.glassCyanTint, 'glass');
          }
        }
      }
    }
  }
  // Upper brass finial prong tip peaking cleanly at y = 75 (exact 1.90m!)
  fillBox(g, pX - 1, 72, pZ - 1, pX + 1, 75, pZ + 1, P.brassBright, 'brass');
  fillBox(g, pX - 2, 52, pZ - 2, pX + 2, 54, pZ + 2, P.brassDark, 'brass');

  return finishLab(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 3. `lab_arcane_scroll_wheel_and_codex_rack` (2.10m x 2.20m x 1.20m)
 * Renaissance-style oak-and-brass rotating bookwheel lectern displaying 4 tilted
 * illuminated codices alongside a tall scroll cubby rack stuffed with wax-sealed
 * parchment scroll cylinders.
 * Occupied bounds: x = 4..87 (84 vox = 2.10m), y = 0..87 (88 vox = 2.20m), z = 4..51 (48 vox = 1.20m).
 */
export function buildArcaneScrollWheelAndCodexRack(ctx = {}) {
  const id = 'lab_arcane_scroll_wheel_and_codex_rack';
  const g = makeLabGrid(92, 96, 56, [
    'ashlar', 'timber', 'endgrain', 'brass', 'iron', 'forged_metal',
    'plaster', 'silk', 'fur', 'glaze', 'glass', 'emissive_rune',
  ]);
  const P = makeLabPalettes();

  // 1. Grounded stepped slate-stone base plinth uniting rack, satchel & wheel station (y = 0..2)
  fillBox(g, 4, 0, 4, 44, 2, 46, P.slateXZ, 'ashlar');
  fillBox(g, 43, 0, 6, 87, 2, 51, P.slateXZ, 'ashlar');

  // 2. LEFT HERO — Tall Oak-and-Brass Scroll Cubby Rack (x = 4..43, z = 4..28, y = 3..87 -> 2.20m!)
  fillBox(g, 4, 3, 4, 42, 83, 7, P.darkOakXY, 'timber'); // thick solid back panel
  // Carved rear library-cabinet stiles, rails & brass corner straps so BACK 3/4 reads richly joined
  for (const sx of [4, 22, 39]) {
    fillBox(g, sx, 3, 4, sx + 3, 83, 4, P.walnutXY, 'timber');
  }
  for (const ry of [20, 42, 64, 80]) {
    fillBox(g, 4, ry, 4, 42, ry + 2, 4, P.walnutXY, 'timber');
  }
  for (const [bx, by] of [[5, 21], [38, 21], [5, 79], [38, 79]]) {
    fillBox(g, bx, by, 4, bx + 2, by + 2, 4, P.brassDark, 'brass');
  }
  // Lower paneled cupboard base (y = 3..19)
  fillBox(g, 4, 3, 4, 42, 19, 28, P.oakXY, 'timber');
  clearSafeBox(g, 8, 6, 7, 38, 17, 27);
  fillBox(g, 7, 6, 26, 22, 17, 28, P.darkOakXY, 'timber');
  fillBox(g, 24, 6, 26, 39, 17, 28, P.darkOakXY, 'timber');
  fillBox(g, 19, 11, 28, 21, 13, 29, P.brassBright, 'brass');
  fillBox(g, 25, 11, 28, 27, 13, 29, P.brassBright, 'brass');
  // Overhanging waist ledge shelf (y = 20..21)
  fillBox(g, 4, 20, 4, 43, 21, 29, P.walnutXZ, 'timber');
  fillBox(g, 4, 21, 29, 43, 21, 29, P.brass, 'brass');

  // Fluted side pilasters with brass corner brackets (y = 22..81)
  fillBox(g, 4, 22, 4, 7, 81, 27, P.walnutZY, 'timber');
  fillBox(g, 39, 22, 4, 42, 81, 27, P.walnutZY, 'timber');
  fillBox(g, 4, 22, 26, 7, 81, 28, P.brassDark, 'brass');
  fillBox(g, 39, 22, 26, 42, 81, 28, P.brassDark, 'brass');

  // Molded cornice crown & academy seal header crest peaking cleanly at y = 87 (exact 2.20m!)
  fillBox(g, 4, 80, 4, 43, 83, 28, P.walnutXZ, 'timber');
  fillBox(g, 4, 84, 5, 43, 85, 29, P.walnutTrim, 'timber');
  fillBox(g, 4, 84, 29, 43, 84, 29, P.brassBright, 'brass');
  fillBox(g, 14, 85, 18, 32, 87, 27, P.walnutXY, 'timber');
  fillBox(g, 18, 86, 27, 28, 87, 28, P.brassBright, 'brass');
  fillBox(g, 22, 86, 28, 24, 87, 28, P.ceruleanCore, 'emissive_rune');

  // 4x4 grid of recessed scroll cubbies (x cols: 8..16, 18..26, 28..36; y rows: 22..35, 37..50, 52..65, 67..79)
  const colDivs = [17, 27];
  const rowDivs = [36, 51, 66];
  for (const dx of colDivs) {
    fillBox(g, dx, 22, 7, dx + 1, 79, 26, P.darkOakZY, 'timber');
  }
  for (const ry of rowDivs) {
    fillBox(g, 7, ry, 7, 39, ry + 1, 26, P.oakXZ, 'timber');
    fillBox(g, 7, ry, 26, 39, ry, 26, P.brassDark, 'brass');
  }
  // Right outer rack column divider (x = 37..38)
  fillBox(g, 37, 22, 7, 38, 79, 26, P.darkOakZY, 'timber');

  // Stuff cubbies richly with wax-sealed rolled parchment scroll cylinders!
  const ribbonCols = [P.crimsonBright, P.royalBlueBright, P.velvetEmerald, P.ochreSilk];
  const colCenters = [12, 22, 32];
  const rowFloors = [22, 38, 53, 68];
  let scrollIdx = 0;
  for (let r = 0; r < rowFloors.length; r += 1) {
    const yf = rowFloors[r];
    for (let c = 0; c < colCenters.length; c += 1) {
      const xc = colCenters[c];
      // Lower row of 2 scrolls
      for (const ox of [-2.4, 2.2]) {
        const jut = ((scrollIdx + r + c) % 3);
        const rib = ribbonCols[scrollIdx % ribbonCols.length];
        drawCylinderZ(g, xc + ox, yf + 2, 8, 25 + jut, 1.8, P.parchment, 'plaster', P.endgrainDark, 'endgrain');
        // Silk ribbon tie + bold 2x2 red wax seal surviving LOD1
        fillBox(g, Math.round(xc + ox - 2), yf + 1, 22 + jut, Math.round(xc + ox + 2), yf + 4, 23 + jut, rib, 'silk');
        fillBox(g, Math.round(xc + ox - 1), yf + 2, 24 + jut, Math.round(xc + ox), yf + 3, 25 + jut, P.waxSealRed, 'silk');
        scrollIdx += 1;
      }
      // Top pyramid scroll in alternate cubbies for organic scholar density
      if ((r + c) % 2 === 0 || r === 1) {
        const jut = ((scrollIdx + c) % 2) + 1;
        const rib = ribbonCols[(scrollIdx + 1) % ribbonCols.length];
        drawCylinderZ(g, xc, yf + 6, 8, 24 + jut, 1.75, P.parchmentXY, 'plaster', P.endgrain, 'endgrain');
        fillBox(g, xc - 2, yf + 5, 21 + jut, xc + 2, yf + 8, 22 + jut, rib, 'silk');
        fillBox(g, xc - 1, yf + 6, 23 + jut, xc, yf + 7, 24 + jut, P.waxSealRed, 'silk');
      }
    }
  }
  // Small glazed brass library reading lamp mounted on left front pilaster (y = 66..74)
  fillBox(g, 5, 65, 28, 7, 67, 32, P.brassDark, 'brass');
  fillBox(g, 5, 68, 29, 8, 73, 32, P.flameCore, 'emissive_rune');
  fillBox(g, 4, 68, 28, 8, 73, 33, P.glassAmberTint, 'glass');
  fillBox(g, 4, 73, 28, 8, 74, 33, P.brassBright, 'brass');

  // Front-left upright standing scroll quiver basket beside rack (x = 9..24, z = 31..46)
  fillBox(g, 9, 0, 31, 24, 2, 46, P.slateXZ, 'ashlar');
  fillBox(g, 10, 3, 32, 23, 20, 45, P.oakXY, 'timber');
  clearSafeBox(g, 12, 5, 34, 21, 20, 43);
  fillBox(g, 10, 18, 32, 23, 19, 45, P.brass, 'brass');
  // Standing oversized rolled chart scrolls inside quiver
  for (const [sx, sz, h, rib] of [
    [14, 36, 13, P.crimson], [19, 36, 16, P.royalBlue], [15, 41, 14, P.ochreSilk], [20, 41, 11, P.velvetEmerald],
  ]) {
    fillBox(g, sx - 1, 5, sz - 1, sx + 1, 20 + h, sz + 1, P.parchmentXY, 'plaster');
    fillBox(g, sx - 1, 19 + h, sz - 1, sx + 1, 19 + h, sz + 1, P.endgrain, 'endgrain');
    fillBox(g, sx - 1, 20 + Math.floor(h * 0.5), sz - 1, sx + 1, 21 + Math.floor(h * 0.5), sz + 1, rib, 'silk');
  }
  // Leather satchel leaning neatly against front right of lower rack
  fillBox(g, 28, 3, 31, 39, 14, 39, P.leather, 'fur');
  fillBox(g, 29, 10, 39, 38, 13, 40, P.leatherDark, 'fur');
  fillBox(g, 33, 9, 40, 34, 11, 40, P.brassBright, 'brass');
  // Glazed ceramic inkwell & amber scroll-weight vessel tucked cleanly beside satchel and rack
  drawFlask(g, 41, 3, 35, 2.2, 5, 2, P.glazeCobalt, 'glaze', P.cork);
  drawFlask(g, 33, 3, 43, 2.0, 5, 2, P.glazeAmber, 'glaze', P.cork);

  // 3. RIGHT HERO — Renaissance Rotating Oak-and-Brass Bookwheel Lectern (cx = 66, cy = 42, cz = 29)
  const wx0 = 49; // inner left wheel face
  const wx1 = 79; // inner right wheel face
  const wCY = 42;
  const wCZ = 29;
  const wR = 20;

  // Heavy oak A-frame pedestal trestles resting on grounded sled feet (y = 3..43)
  for (const tx of [45, 81]) {
    // Grounded oak sled foot spanning full depth z = 6..51 (exact 1.20m depth!)
    fillBox(g, tx, 3, 6, tx + 3, 7, 51, P.walnutZY, 'timber');
    fillBox(g, tx, 3, 6, tx + 3, 5, 9, P.ironDark, 'iron');
    fillBox(g, tx, 3, 48, tx + 3, 5, 51, P.ironDark, 'iron');
    // Rising oak A-frame legs converging tightly to forged-iron axle pillow-block
    drawBeam(g, [tx + 1.5, 6, 12], [tx + 1.5, 42, wCZ], 2.0, 2.0, P.oakZY, 'timber');
    drawBeam(g, [tx + 1.5, 6, 46], [tx + 1.5, 42, wCZ], 2.0, 2.0, P.oakZY, 'timber');
    // Vertical center stretcher stanchion locking sled foot cleanly into mid-height tie rail
    fillBox(g, tx, 7, 25, tx + 3, 23, 33, P.darkOakZY, 'timber');
    // Mid-height cross brace tie rail
    fillBox(g, tx, 20, 17, tx + 3, 23, 41, P.darkOakZY, 'timber');
    // Heavy brass axle journal pillow-block
    fillBox(g, tx - 1, 39, wCZ - 3, tx + 4, 45, wCZ + 3, P.brassDark, 'brass');
    fillBox(g, tx, 41, wCZ - 2, tx + 3, 43, wCZ + 2, P.brassBright, 'brass');
  }
  // Low horizontal carved stretcher tying left & right A-frames together cleanly (y = 10..13)
  fillBox(g, 46, 10, 26, 84, 13, 32, P.walnutXZ, 'timber');
  fillBox(g, 48, 12, 25, 82, 13, 33, P.brassDark, 'brass');
  // Central sturdy steel/brass axle bridging rack-side trestle cleanly through wheel center
  drawCylinderX(g, 42, 85, wCY, wCZ, 2.0, P.forged, 'forged_metal', P.brassBright, 'brass');
  // Hand-crank brass turning handle on outer east face (x = 85..87 -> exact 2.10m width!)
  fillBox(g, 84, 41, wCZ - 1, 86, 51, wCZ + 1, P.brass, 'brass');
  fillBox(g, 85, 49, wCZ - 1, 87, 51, wCZ + 1, P.walnutTrim, 'timber');

  // Twin great oak-and-brass rotating wheel rims in ZY plane (even-aligned 2x2 thickness!)
  drawEvenRingZY(g, wx0, wCY, wCZ, wR, P.oakZY, 'timber', 96);
  drawEvenRingZY(g, wx1, wCY, wCZ, wR, P.oakZY, 'timber', 96);
  // Inner gilded brass hoop accent rims
  drawEvenRingZY(g, wx0, wCY, wCZ, wR - 2, P.brassDark, 'brass', 88);
  drawEvenRingZY(g, wx1, wCY, wCZ, wR - 2, P.brassDark, 'brass', 88);

  // 8 radial oak & brass spokes per wheel firmly uniting axle hub to outer rims
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const ey = wCY + Math.sin(a) * (wR - 1);
    const ez = wCZ + Math.cos(a) * (wR - 1);
    drawEvenTube(g, [[wx0, wCY, wCZ], [wx0, ey, ez]], i % 2 === 0 ? P.walnutZY : P.brass, i % 2 === 0 ? 'timber' : 'brass');
    drawEvenTube(g, [[wx1, wCY, wCZ], [wx1, ey, ez]], i % 2 === 0 ? P.walnutZY : P.brass, i % 2 === 0 ? 'timber' : 'brass');
  }

  // 4. FOUR TILTED ILLUMINATED CODICES suspended cleanly on articulated wheel cradle trays!
  const cradleSpecs = [
    { ang: Math.PI * 0.22, cover: P.crimson, mat: 'silk', drop: P.royalBlueBright },
    { ang: Math.PI * 0.78, cover: P.royalBlue, mat: 'silk', drop: P.ochreSilk },
    { ang: Math.PI * 1.25, cover: P.velvetEmerald, mat: 'silk', drop: P.crimsonBright },
    { ang: Math.PI * 1.75, cover: P.leatherBurgundy, mat: 'fur', drop: P.ceruleanOuter },
  ];
  for (const spec of cradleSpecs) {
    const py = Math.round(wCY + Math.sin(spec.ang) * (wR - 2));
    const pz = Math.round(wCZ + Math.cos(spec.ang) * (wR - 2));
    // Solid forged-brass pivot rod linking left & right wheel rims through cradle center
    fillBox(g, wx0, py - 1, pz - 1, wx1 + 1, py + 1, pz + 1, P.brassBright, 'brass');
    // Tilted oak book-cradle lectern tray facing outward/upward nicely (22 deg reading pitch!)
    for (let u = -6; u <= 6; u += 1) {
      const sy = py + Math.round(u * -0.45);
      const sz = pz + Math.round(u * 0.85);
      fillBox(g, wx0 + 3, sy - 1, sz, wx1 - 2, sy, sz + 1, P.darkOakXZ, 'timber');
      // Brass book-stopper lip on lower edge
      if (u === -6) {
        fillBox(g, wx0 + 3, sy, sz, wx1 - 2, sy + 2, sz + 1, P.brassBright, 'brass');
      }
      // Open illuminated codex resting flush on tray (x = wx0+6 .. wx1-5)
      if (u >= -5 && u <= 5) {
        fillBox(g, wx0 + 6, sy + 1, sz, wx1 - 5, sy + 1, sz + 1, spec.cover, spec.mat);
        // Thick fanned cream parchment pages split by central binding spine
        fillBox(g, wx0 + 8, sy + 2, sz, 63, sy + 3, sz, P.pageCream, 'plaster');
        fillBox(g, 66, sy + 2, sz, wx1 - 7, sy + 3, sz, P.pageCream, 'plaster');
        fillBox(g, 64, sy + 2, sz, 65, sy + 2, sz, P.leatherDark, 'fur');
        // Illuminated drop-cap miniature & softer sepia/gold manuscript lines (no piano-key bands!)
        if (u === 2 || u === 3) {
          fillBox(g, wx0 + 10, sy + 3, sz, wx0 + 13, sy + 3, sz, spec.drop, spec.drop === P.ceruleanOuter ? 'emissive_rune' : 'silk');
          fillBox(g, 68, sy + 3, sz, 71, sy + 3, sz, P.brassDark, 'brass');
        } else if (u === -1 || u === -3) {
          fillBox(g, wx0 + 10, sy + 3, sz, 60, sy + 3, sz, P.darkOakXY, 'timber');
          fillBox(g, 68, sy + 3, sz, wx1 - 10, sy + 3, sz, P.darkOakXY, 'timber');
        }
      }
    }
  }

  return finishLab(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

export const ARCANE_LAB_A_BUILDERS = Object.freeze({
  lab_alchemist_copper_distillation_still: buildAlchemistCopperDistillationStill,
  lab_runesmith_enchanting_lectern_pedestal: buildRunesmithEnchantingLecternPedestal,
  lab_arcane_scroll_wheel_and_codex_rack: buildArcaneScrollWheelAndCodexRack,
});
