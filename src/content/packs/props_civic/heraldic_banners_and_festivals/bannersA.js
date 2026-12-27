/**
 * @file src/content/packs/props_civic/heraldic_banners_and_festivals/bannersA.js
 * Shared pure-JS micro-voxel sculpting primitives + first 3 Polity Heraldic
 * Standards & Festival Garland builders for `pack_heraldic_banners_and_festivals`:
 *   1. bnr_morningstar_sun_standard       (kingdom_morningstar)
 *   2. bnr_copperanvil_forge_gear_pennant (commonwealth_copperanvil)
 *   3. bnr_emeraldbough_leaf_arch_garland (concord_emerald_bough)
 *
 * Zero Three.js imports, zero matte_voxel fallbacks, zero static fluids,
 * strictly 6-connected cloth/garland/chain geometry and grounded at y === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CANONICAL_BANNER_MATERIALS = Object.freeze(new Set([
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
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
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

export function hash2(x, z, seed = 19) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeBannerGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_heraldic_banners_and_festivals`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_BANNER_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_heraldic_banners_and_festivals`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

function makeWeave(baseHex, accentHex, stepX = 5, stepY = 5) {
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
 * Shared palette library with all bright RGB channels capped <= 0xf0 (240)
 * so vertex shading never overflows into byte-collapse artifacts.
 */
export function makeBannerPalettes() {
  return {
    // Morningstar limestone, royal glaze, crimson-ivory silk & gilded brass
    limeXY: paint('ashlar', 0xd6cfc0, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.05 }),
    limeZY: paint('ashlar', 0xcdc6b6, { plane: 'zy', courseH: 5, blockD: 9, variance: 0.05 }),
    limeXZ: paint('ashlar', 0xded7c8, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.05 }),
    limeDark: paint('ashlar', 0x9b9485, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    limePlinth: paint('ashlar', 0x7b7870, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    royalBlueGlaze: paint('glaze', 0x2c4b74, { variance: 0.06 }),
    royalBlueDark: paint('glaze', 0x1d3452, { variance: 0.06 }),
    crimsonGlaze: paint('glaze', 0x922324, { variance: 0.06 }),
    gildedBrass: paint('metal', 0xd4a442, { variance: 0.06 }),
    gildedBright: paint('metal', 0xe6c164, { variance: 0.05 }),
    gildedDark: paint('metal', 0x9e7426, { variance: 0.07 }),
    crimsonSilk: paint('silk', 0x9e2426, { variance: 0.06 }),
    crimsonDeep: paint('silk', 0x72191c, { variance: 0.06 }),
    crimsonBright: paint('silk', 0xb83032, { variance: 0.06 }),
    ivorySilk: paint('silk', 0xe4dcc6, { variance: 0.05 }),
    ivoryShade: paint('silk', 0xd2c7ae, { variance: 0.05 }),
    // Copperanvil granite, bronze, copper & ochre-rust heavy wool
    graniteXY: paint('ashlar', 0x626770, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    graniteZY: paint('ashlar', 0x575c65, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.08 }),
    graniteXZ: paint('ashlar', 0x6c717a, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    basaltDark: paint('ashlar', 0x3b4048, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    bronze: paint('metal', 0x9f7236, { variance: 0.07 }),
    bronzeDark: paint('metal', 0x6e4d24, { variance: 0.08 }),
    copper: paint('metal', 0xb86d40, { variance: 0.07 }),
    verdigris: paint('metal', 0x4c8274, { variance: 0.08 }),
    verdigrisLight: paint('metal', 0x6ca492, { variance: 0.07 }),
    ochreCloth: makeWeave(0xb05d2c, 0x944820, 6, 4),
    ochreLight: paint('silk', 0xcc7b36, { variance: 0.06 }),
    rustDeep: paint('silk', 0x78321e, { variance: 0.06 }),
    charcoalTrim: paint('silk', 0x363332, { variance: 0.06 }),
    // Ironthorn slate, blackiron, honed steel & tattered charcoal-crimson
    slateXY: paint('tile', 0x484d57, { plane: 'xy', courseH: 3, blockW: 7, variance: 0.09 }),
    slateXZ: paint('tile', 0x525762, { plane: 'xz', courseH: 5, blockW: 6, variance: 0.09 }),
    slateDark: paint('ashlar', 0x2e323a, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),
    iron: paint('metal', 0x3c414a, { variance: 0.07 }),
    ironDark: paint('metal', 0x23272e, { variance: 0.06 }),
    steel: paint('metal', 0x98a3b2, { variance: 0.06 }),
    steelEdge: paint('metal', 0xc2ccd8, { variance: 0.05 }),
    rustIron: paint('metal', 0x5d4136, { variance: 0.09 }),
    warCharcoal: makeWeave(0x2d2b2e, 0x211f22, 5, 4),
    warCrimson: paint('silk', 0x8b1e22, { variance: 0.06 }),
    warCrimsonBright: paint('silk', 0xad2c2e, { variance: 0.06 }),
    snow: paint('plaster', 0xd2dce6, { plane: 'xz', variance: 0.05 }),
    // Emeraldbough silver birch, carved oak, blossoms & festival silk
    birchBark: (x, y, z) => {
      const band = Math.sin(y * 0.42 + hash2(x, z, 31) * 0.8);
      const lenticel = ((y % 7 === 0 || y % 11 === 2) && (Math.abs(x * 3 + z * 5) % 9 < 3));
      if (lenticel) return 0x5c5347;
      if (band > 0.45) return 0xd8cdb6;
      if (band < -0.55) return 0xb9ae96;
      return 0xcbc0a8;
    },
    oakXY: paint('timber', 0x6f4c2e, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    oakZY: paint('timber', 0x614228, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.08 }),
    oakDark: paint('timber', 0x48311d, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),
    oakLight: paint('timber', 0x946b42, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    endgrain: paint('endgrain', 0xb68a58, { variance: 0.07 }),
    emeraldSilk: paint('silk', 0x267948, { variance: 0.06 }),
    emeraldBright: paint('silk', 0x3b9b5c, { variance: 0.06 }),
    emeraldDeep: paint('silk', 0x1a5432, { variance: 0.06 }),
    goldSilk: paint('silk', 0xd9a838, { variance: 0.06 }),
    goldBright: paint('silk', 0xe6c35a, { variance: 0.05 }),
    paperWarm: (x, y, z) => (y % 3 === 0 ? 0xd9a554 : 0xecce88),
    // Greyharbor coastal oak, coral limestone, navy-gold silk & hemp
    coralStone: paint('ashlar', 0xb2ad9f, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.09 }),
    coralWet: paint('ashlar', 0x686e68, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.10 }),
    saltOakXY: paint('timber', 0x6b5f52, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.09 }),
    saltOakDark: paint('timber', 0x463d34, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.09 }),
    saltTeak: paint('timber', 0x7e5a3d, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    navySilk: paint('silk', 0x1e385c, { variance: 0.06 }),
    navyBright: paint('silk', 0x2b5080, { variance: 0.06 }),
    navyDeep: paint('silk', 0x142640, { variance: 0.06 }),
    rope: paint('thatch', 0xa88a58, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    ropeTar: paint('thatch', 0x5c4932, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    // Blacksail driftwood, coastal sand, black-sail canvas & skull-ivory
    driftwood: paint('timber', 0x5c534a, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.10 }),
    driftwoodDark: paint('timber', 0x3f3831, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.10 }),
    driftwoodLight: paint('timber', 0x7a6f62, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }),
    sand: paint('plaster', 0xbca67e, { plane: 'xz', variance: 0.09 }),
    sandWet: paint('plaster', 0x8f7c5c, { plane: 'xz', variance: 0.09 }),
    blackSail: makeWeave(0x27282b, 0x1c1d20, 6, 5),
    blackSailPatch: paint('silk', 0x3a3736, { variance: 0.08 }),
    skullIvory: paint('silk', 0xe4dcc8, { variance: 0.04 }),
    corsairRed: paint('silk', 0x8e2624, { variance: 0.07 }),
    // Terrain, foliage & blossoms
    soilRich: paint('plaster', 0x4b3b2b, { plane: 'xz', variance: 0.09 }),
    ivyDark: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x2c582a : 0x366932,
    ivyMid: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x3d7938 : 0x4d8c40,
    ivyLight: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x62a248 : 0x76b458,
    moss: (x, y, z) => ((x * 7 + y + z * 3) & 1) === 0 ? 0x496b34 : 0x597e3f,
    seaMoss: (x, y, z) => ((x * 5 + y * 3 + z) & 1) === 0 ? 0x38614e : 0x49745e,
    blossomGold: (x, y, z) => ((x + z) & 1) === 0 ? 0xe5bc4e : 0xd49c36,
    blossomWhite: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe5decb : 0xede6d4,
    blossomPink: (x, y, z) => ((x + y) & 1) === 0 ? 0xd88fa4 : 0xe4adc0,
    // Glass & emissive cores (capped <= 0xf0 per channel to avoid clipping)
    warmGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xebd288 : 0xe0be6a,
    emberGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xeda35c : 0xe0843c,
    warmGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0b248 : 0xf0d674,
    emberGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0782c : 0xf0b044,
    festivalGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0be56 : 0xf0da84,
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
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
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

export function drawOctSlab(g, cx, y0, y1, cz, rx, rz, chamfer, colorOrFn, matKey) {
  for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= rx + rz - chamfer) {
          setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

/**
 * 6-connected Bresenham/supercover tapered beam: explicitly bridges every axis
 * step so ropes, chains, catenary garlands, rays, thorns, and cutlass blades never detach.
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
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
        setSafe(g, px, py, pz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.14) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

export function drawPolyline(g, pts, colorFn, matKey) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    drawBeam(g, [a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], b[3], colorFn, matKey);
  }
}

/**
 * Draw a sculpted vertical waving banner sheet hanging from `yTop` down to `yBot`.
 * Guarantees 100% 6-connected cloth across steep wave crests by bridging
 * `prevSway..sway` against BOTH the row above (`y + 1`) and the neighbor left (`x - 1`),
 * and writes a solid `thickness` (default 2) so LOD1 pooling preserves crisp silhouettes.
 *
 * `cellFn(u, v, x, y, z)` returns `{ color, mat }` or `null` (for swallowtail notches / tatters).
 */
export function drawWavingHangingBanner(g, opts) {
  const {
    cx,
    halfW,
    yTop,
    yBot,
    cz,
    thickness = 2,
    swayFn,
    cellFn,
    clampRingXs = [],
    clampFn = null,
    clampMat = 'brass',
  } = opts;

  const w = Math.round(halfW * 2);
  const h = Math.round(yTop - yBot);
  const placed = new Map();
  const keyOf = (x, y) => `${x},${y}`;

  // Top-down iteration so every hanging cloth row bridges directly to its anchor above
  for (let row = 0; row <= h; row += 1) {
    const y = yTop - row;
    const v = h === 0 ? 0 : row / h; // 0 = top rod edge, 1 = bottom hem/tail
    for (let col = 0; col <= w; col += 1) {
      const x = Math.round(cx - halfW + col);
      const u = w === 0 ? 0 : (col / w) * 2 - 1; // -1..+1
      const zSway = Math.round(swayFn(u, v, x, y));
      const spec = cellFn(u, v, x, y, cz + zSway);
      if (!spec) continue;

      let zMin = zSway;
      let zMax = zSway + Math.max(0, thickness - 1);

      const above = placed.get(keyOf(x, y + 1));
      if (above !== undefined) {
        zMin = Math.min(zMin, above);
        zMax = Math.max(zMax, above);
      }
      const left = placed.get(keyOf(x - 1, y));
      if (left !== undefined) {
        zMin = Math.min(zMin, left);
        zMax = Math.max(zMax, left);
      }

      for (let zOff = zMin; zOff <= zMax; zOff += 1) {
        setSafe(g, x, y, cz + zOff, spec.color, spec.mat);
      }
      placed.set(keyOf(x, y), zSway);
    }
  }

  // Optional forged/brass hanger loops wrapping around crossbar at `yTop + 1..yTop + 3`
  if (clampFn && clampRingXs.length > 0) {
    for (const rx of clampRingXs) {
      boxSafe(g, rx - 1, yTop, cz - 2, rx + 1, yTop + 4, cz + 2, clampFn, clampMat);
    }
  }
}

/**
 * Draw a sculpted horizontal waving nautical pennant/flag streaming outward from
 * hoist edge `xHoist` along `dir` (+1 or -1). Bridges `prevSway..sway` against
 * BOTH `x - dir` (hoist-ward neighbor) and `y + 1` (row above) for zero detachment!
 */
export function drawWavingHorizontalFlag(g, opts) {
  const {
    xHoist,
    dir = 1,
    length,
    yTop,
    yBot,
    cz,
    thickness = 2,
    swayFn,
    cellFn,
  } = opts;

  const h = Math.round(yTop - yBot);
  const placed = new Map();
  const keyOf = (x, y) => `${x},${y}`;

  for (let step = 0; step <= length; step += 1) {
    const x = xHoist + dir * step;
    const u = length === 0 ? 0 : step / length; // 0 = hoist edge, 1 = fly tip
    for (let row = 0; row <= h; row += 1) {
      const y = yTop - row;
      const v = h === 0 ? 0 : row / h; // 0 = top edge, 1 = bottom edge
      const zSway = Math.round(swayFn(u, v, x, y));
      const spec = cellFn(u, v, x, y, cz + zSway);
      if (!spec) continue;

      let zMin = zSway;
      let zMax = zSway + Math.max(0, thickness - 1);

      const hoistNeighbor = placed.get(keyOf(x - dir, y));
      if (hoistNeighbor !== undefined) {
        zMin = Math.min(zMin, hoistNeighbor);
        zMax = Math.max(zMax, hoistNeighbor);
      }
      const above = placed.get(keyOf(x, y + 1));
      if (above !== undefined) {
        zMin = Math.min(zMin, above);
        zMax = Math.max(zMax, above);
      }
      for (let zOff = zMin; zOff <= zMax; zOff += 1) {
        setSafe(g, x, y, cz + zOff, spec.color, spec.mat);
      }
      placed.set(keyOf(x, y), zSway);
    }
  }
}

/**
 * Draw a sculpted hanging cage lantern with 6-connected chain, stepped hood,
 * corner mullions, floor plate, clear glass envelope & warm emissive core.
 */
export function drawCageLantern(g, cx, yTop, cz, opts = {}) {
  const half = opts.half ?? 4;
  const bodyH = opts.bodyH ?? 8;
  const chainLen = opts.chainLen ?? 5;
  const ironFn = opts.ironFn;
  const frameMat = opts.frameMat ?? 'iron';
  const chainMat = opts.chainMat ?? frameMat;
  const trimFn = opts.trimFn ?? ironFn;
  const trimMat = opts.trimMat ?? frameMat;
  const glassFn = opts.glassFn;
  const glowFn = opts.glowFn;
  const capH = opts.capH ?? 3;

  for (let dy = 0; dy <= chainLen; dy += 1) {
    setSafe(g, cx, yTop - dy, cz, ironFn, chainMat);
    if (dy % 2 === 1) {
      setSafe(g, cx + 1, yTop - dy, cz, ironFn, chainMat);
    } else {
      setSafe(g, cx, yTop - dy, cz + 1, ironFn, chainMat);
    }
  }
  const roofTop = yTop - chainLen;
  setSafe(g, cx, roofTop, cz, trimFn, trimMat);
  for (let i = 0; i <= capH; i += 1) {
    const r = Math.min(half + 1, 1 + Math.round((i / Math.max(1, capH)) * half));
    const y = roofTop - 1 - i;
    boxSafe(g, cx - r, y, cz - r, cx + r, y, cz + r, i === capH ? ironFn : trimFn, i === capH ? frameMat : trimMat);
  }
  const yRoof = roofTop - 1 - capH;
  const yFloor = yRoof - bodyH;

  for (const sx of [-half, half]) {
    for (const sz of [-half, half]) {
      boxSafe(g, cx + sx, yFloor, cz + sz, cx + sx, yRoof, cz + sz, ironFn, frameMat);
    }
  }
  boxSafe(g, cx - half - 1, yFloor, cz - half - 1, cx + half + 1, yFloor, cz + half + 1, ironFn, frameMat);
  boxSafe(g, cx - half + 1, yFloor - 1, cz - half + 1, cx + half - 1, yFloor - 1, cz + half - 1, trimFn, trimMat);
  setSafe(g, cx, yFloor - 2, cz, ironFn, frameMat);

  for (let y = yFloor + 1; y < yRoof; y += 1) {
    for (let dx = -half + 1; dx <= half - 1; dx += 1) {
      setSafe(g, cx + dx, y, cz - half, glassFn, 'glass');
      setSafe(g, cx + dx, y, cz + half, glassFn, 'glass');
    }
    for (let dz = -half + 1; dz <= half - 1; dz += 1) {
      setSafe(g, cx - half, y, cz + dz, glassFn, 'glass');
      setSafe(g, cx + half, y, cz + dz, glassFn, 'glass');
    }
  }
  const coreR = Math.max(1, half - 2);
  for (let y = yFloor + 1; y <= yRoof - 2; y += 1) {
    for (let dz = -coreR; dz <= coreR; dz += 1) {
      for (let dx = -coreR; dx <= coreR; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= coreR + (y <= yFloor + 2 ? 1 : 0)) {
          setSafe(g, cx + dx, y, cz + dz, glowFn, 'emissive_rune');
        }
      }
    }
  }
}

/**
 * Shared finalizer: prunes disconnected voxels (`policy: 'ground'`), records exact
 * `rawPruned`, `droppedVoxels`, and `occupiedVoxels`, and invokes `finish()`.
 */
export function finishBanner(id, g, ctx = {}, extra = {}) {
  const beforeCount = countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countOccupiedCells(g);
  const rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (beforeCount - afterCount))
  );
  const handle = finish(id, g, ctx, {
    ...extra,
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: afterCount,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
  }
  return handle;
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

// ============================================================================
// 1. bnr_morningstar_sun_standard (~1.3m x 1.3m x 4.4m, vs = 0.025m)
//    Stepped white-limestone base supporting a gilded-brass sunburst finial
//    mast flying a crisp 6-connected crimson-and-ivory swallowtail banner.
// ============================================================================
export function buildMorningstarSunStandard(ctx = {}) {
  const id = 'bnr_morningstar_sun_standard';
  const vs = 0.025;
  const mats = [
    'ashlar', 'stone', 'timber', 'brass', 'forged_metal',
    'silk', 'fabric', 'glaze', 'emissive_rune', 'foliage',
  ];
  const g = makeBannerGrid(56, 180, 56, vs, mats);
  const P = makeBannerPalettes();
  const cx = 28;
  const cz = 22;

  // Stepped octagonal white-limestone pedestal grounded cleanly at y = 0..1
  drawOctSlab(g, cx, 0, 5, cz, 20, 20, 7, (x, y, z) => (y <= 1 ? P.limePlinth(x, y, z) : (y === 5 ? P.limeXZ(x, y, z) : P.limeDark(x, y, z))), 'stone');
  drawOctSlab(g, cx, 6, 12, cz, 16, 16, 5, (x, y, z) => (y === 12 ? P.limeXZ(x, y, z) : P.limeXY(x, y, z)), 'ashlar');
  drawOctSlab(g, cx, 13, 15, cz, 13, 13, 4, P.limeDark, 'ashlar');
  // Four corner stone bollards with gilded brass balls around step terrace
  for (const sx of [-15, 15]) {
    for (const sz of [-15, 15]) {
      boxSafe(g, cx + sx - 1, 6, cz + sz - 1, cx + sx + 1, 9, cz + sz + 1, P.limeDark, 'stone');
      setSafe(g, cx + sx, 10, cz + sz, P.gildedBrass, 'brass');
      setSafe(g, cx + sx, 11, cz + sz, P.gildedBright, 'brass');
    }
  }
  // Carved royal pedestal dado with recessed cobalt enamel plaques
  boxSafe(g, cx - 10, 16, cz - 10, cx + 10, 30, cz + 10, (x, y, z) => (Math.abs(x - cx) > 8 ? P.limeZY(x, y, z) : P.limeXY(x, y, z)), 'ashlar');
  for (const side of [-1, 1]) {
    boxSafe(g, cx - 6, 18, cz + side * 10, cx + 6, 28, cz + side * 10, P.limeDark, 'stone');
    boxSafe(g, cx - 5, 19, cz + side * 10, cx + 5, 27, cz + side * 10, P.royalBlueDark, 'glaze');
    boxSafe(g, cx - 4, 20, cz + side * 10, cx + 4, 26, cz + side * 10, P.royalBlueGlaze, 'glaze');
    setSafe(g, cx, 23, cz + side * 11, P.gildedBright, 'brass');
    setSafe(g, cx - 1, 23, cz + side * 11, P.gildedBrass, 'brass');
    setSafe(g, cx + 1, 23, cz + side * 11, P.gildedBrass, 'brass');
    setSafe(g, cx, 24, cz + side * 11, P.gildedBrass, 'brass');
    setSafe(g, cx, 22, cz + side * 11, P.gildedBrass, 'brass');

    boxSafe(g, cx + side * 10, 18, cz - 6, cx + side * 10, 28, cz + 6, P.limeDark, 'stone');
    boxSafe(g, cx + side * 10, 19, cz - 5, cx + side * 10, 27, cz + 5, P.crimsonGlaze, 'glaze');
    setSafe(g, cx + side * 11, 23, cz, P.gildedBright, 'brass');
  }
  boxSafe(g, cx - 12, 31, cz - 12, cx + 12, 33, cz + 12, P.limeXZ, 'ashlar');
  drawOctSlab(g, cx, 34, 37, cz, 8, 8, 3, P.gildedDark, 'brass');
  drawOctSlab(g, cx, 38, 40, cz, 6, 6, 2, P.gildedBrass, 'brass');

  // Subtle sunlit wildflower moss tufts at plinth corners (grounded y = 0..2)
  for (const [mx, mz, mr] of [
    [cx - 17, cz + 10, 2.8], [cx + 16, cz + 11, 2.6], [cx - 13, cz - 17, 2.5], [cx + 17, cz - 9, 2.3],
  ]) {
    drawCap(g, mx, 0, mz, mr, P.moss, 'foliage');
    drawCap(g, mx, 1, mz, mr * 0.68, P.ivyMid, 'foliage');
    setSafe(g, mx, 2, mz, P.blossomGold, 'foliage');
  }

  // Tall turned royal mast: warm dark oak core wrapped in fluted gilded brass collars (y = 41..152)
  for (let y = 41; y <= 152; y += 1) {
    const r = y < 64 ? 3.3 : (y < 120 ? 2.8 : 2.3);
    const isRing = y === 46 || y === 64 || y === 88 || y === 114 || y === 136 || y === 144 || y === 150;
    const isBrassShaft = y >= 137;
    const ir = Math.ceil(r + (isRing ? 1.4 : 0.4));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r + (isRing ? 1.0 : 0.15)) {
          const fn = isRing ? P.gildedBright : (isBrassShaft ? P.gildedBrass : P.oakXY);
          const mk = isRing || isBrassShaft ? 'brass' : 'timber';
          setSafe(g, cx + dx, y, cz + dz, fn, mk);
        }
      }
    }
  }

  // Ornate banner crossbar mounted forward of mast (+Z) at y = 136..139
  const barZ = cz + 5;
  boxSafe(g, cx - 2, 134, cz - 2, cx + 2, 141, barZ + 2, P.gildedDark, 'brass');
  drawBeam(g, [cx - 21, 137, barZ], [cx + 21, 137, barZ], 1.4, 1.4, P.gildedBrass, 'brass');
  // Molded brass rings & forged spearhead finials at crossbar tips
  for (const side of [-1, 1]) {
    boxSafe(g, cx + side * 19, 135, barZ - 2, cx + side * 21, 139, barZ + 2, P.gildedDark, 'brass');
    drawBeam(g, [cx + side * 21, 137, barZ], [cx + side * 27, 137, barZ], 1.5, 0.45, P.gildedBright, 'brass');
    // Subtle decorative gold diagonal bracing scroll connecting crossbar to mast below
    drawBeam(g, [cx + side * 2, 126, cz + 2], [cx + side * 11, 136, barZ], 0.85, 0.75, P.gildedDark, 'brass');
  }
  // Central brass sun-stud clasp on crossbar front
  boxSafe(g, cx - 2, 135, barZ + 2, cx + 2, 139, barZ + 3, P.gildedBright, 'brass');
  setSafe(g, cx, 137, barZ + 4, P.warmGlow, 'emissive_rune');

  // Crisp 6-connected crimson-and-ivory swallowtail Morningstar royal banner
  // Hanging from crossbar underside (yTop = 135) down to swallowtail tips (yBot = 52)
  drawWavingHangingBanner(g, {
    cx,
    halfW: 16,
    yTop: 135,
    yBot: 52,
    cz: barZ + 1,
    thickness: 2,
    clampRingXs: [cx - 14, cx - 7, cx, cx + 7, cx + 14],
    clampFn: P.gildedBright,
    clampMat: 'brass',
    swayFn: (u, v) => (Math.sin(v * Math.PI * 2.1 + u * 0.45) * 3.8 + v * 2.6) * (0.25 + 0.75 * v),
    cellFn: (u, v) => {
      // Crisp double-pronged swallowtail notch cutting up cleanly from bottom
      const tailCutStart = 0.70;
      if (v > tailCutStart) {
        const nt = (v - tailCutStart) / (1.0 - tailCutStart);
        // Deep crisp central V-notch + slight graceful outer edge flare
        const absU = Math.abs(u);
        if (absU < nt * 0.86) return null;
        if (absU > 1.0 - nt * 0.14) return null;
      }

      const absU = Math.abs(u);
      // Outer ivory border & royal gilded-brass stitched hem trim
      const isSwallowRim = v > tailCutStart && Math.abs(absU - ((v - tailCutStart) / (1.0 - tailCutStart)) * 0.86) < 0.085;
      if (absU > 0.87 || v < 0.045 || isSwallowRim) {
        if (absU > 0.94 || v < 0.025) return { color: P.gildedBright, mat: 'brass' };
        return { color: P.ivorySilk, mat: 'silk' };
      }

      // Horizontal ivory-and-crimson royal band across upper header
      if (v >= 0.085 && v <= 0.135) {
        return { color: P.ivorySilk, mat: 'silk' };
      }

      // Iconic centered Morningstar 8-ray golden sunburst emblem on deep crimson silk
      // Banner height = 135 - 52 = 83 vox, halfW = 16 -> scale emY by 83 for crisp 1:1 circular geometry!
      const emX = u * 16;
      const emY = (v - 0.37) * 83;
      const dist = Math.hypot(emX, emY);
      if (dist <= 4.2) return { color: P.gildedBright, mat: 'brass' };
      if (dist <= 5.6 && Math.abs(emX) + Math.abs(emY) <= 7.8) return { color: P.ivorySilk, mat: 'silk' };

      // Crisp 8-ray alternating long/short sunburst
      const ang = Math.atan2(emY, emX);
      const oct = Math.cos(ang * 4);
      const diag = Math.cos((ang + Math.PI / 4) * 4);
      if (dist > 4.2 && dist <= 12.2 && oct > 0.85) {
        return { color: P.gildedBright, mat: 'brass' };
      }
      if (dist > 4.2 && dist <= 9.6 && diag > 0.86) {
        return { color: P.ivorySilk, mat: 'silk' };
      }

      // Secondary lower golden chevron stripe pointing down into swallowtail
      const chevY = 0.60 + (1.0 - absU) * 0.10;
      if (Math.abs(v - chevY) < 0.032) {
        return { color: P.ivorySilk, mat: 'silk' };
      }
      if (Math.abs(v - (chevY - 0.038)) < 0.015) {
        return { color: P.gildedBrass, mat: 'brass' };
      }

      // Rich deep crimson damask field with subtle vertical tone folds
      const isDeepField = Math.abs(u) > 0.62 || v > 0.72;
      return isDeepField
        ? { color: P.crimsonDeep, mat: 'fabric' }
        : { color: (Math.abs(Math.round(emX)) % 5 === 0 ? P.crimsonBright : P.crimsonSilk), mat: 'silk' };
    },
  });

  // Twin gilded-brass finial beads anchoring bottom swallowtail points
  for (const side of [-1, 1]) {
    const tipX = cx + side * 14;
    const tipZ = barZ + 1 + Math.round((Math.sin(1.0 * Math.PI * 2.1 + (side * 0.875) * 0.45) * 3.8 + 2.6));
    drawBeam(g, [tipX, 53, tipZ], [tipX, 49, tipZ], 1.1, 0.5, P.gildedBright, 'brass');
  }

  // Sculpted 3D gilded-brass Morningstar sunburst finial crest atop mast (y = 152..176)
  const sunY = 164;
  drawOctSlab(g, cx, 151, 154, cz, 4, 4, 1, P.gildedBright, 'brass');
  drawBeam(g, [cx, 153, cz], [cx, 176, cz], 1.3, 0.55, P.gildedBright, 'brass');
  // Solid sun-halo ring facing +Z / -Z
  for (let a = 0; a < 24; a += 1) {
    const ang = (a / 24) * Math.PI * 2;
    drawBeam(
      g,
      [cx + Math.cos(ang) * 4.5, sunY + Math.sin(ang) * 4.5, cz],
      [cx + Math.cos(ang) * 6.8, sunY + Math.sin(ang) * 6.8, cz],
      0.95,
      0.95,
      P.gildedBrass,
      'brass'
    );
  }
  // 12 radial sunburst rays (long spear rays on cardinal + ordinal, shorter rays between)
  for (let a = 0; a < 12; a += 1) {
    const ang = (a / 12) * Math.PI * 2;
    const len = a % 3 === 0 ? 12.6 : (a % 3 === 1 ? 9.4 : 10.6);
    drawBeam(
      g,
      [cx + Math.cos(ang) * 5.0, sunY + Math.sin(ang) * 5.0, cz],
      [cx + Math.cos(ang) * len, sunY + Math.sin(ang) * len, cz],
      1.05,
      0.45,
      a % 3 === 0 ? P.gildedBright : P.gildedBrass,
      a % 3 === 0 ? 'brass' : 'forged_metal'
    );
  }
  // Radiant central solar medallion with warm emissive jewel on +Z and -Z
  boxSafe(g, cx - 3, sunY - 3, cz - 1, cx + 3, sunY + 3, cz + 1, P.gildedBright, 'brass');
  for (const s of [-1, 1]) {
    boxSafe(g, cx - 1, sunY - 1, cz + s * 2, cx + 1, sunY + 1, cz + s * 2, P.warmGlow, 'emissive_rune');
  }

  return finishBanner(id, g, ctx, { polityId: 'kingdom_morningstar' });
}

// ============================================================================
// 2. bnr_copperanvil_forge_gear_pennant (~1.6m x 1.2m x 4.2m, vs = 0.025m)
//    Riveted granite-and-bronze dwarven guild standard topped by a brass
//    gear-and-anvil medallion with twin hanging ember-lanterns & ochre-rust pennant.
// ============================================================================
export function buildCopperanvilForgeGearPennant(ctx = {}) {
  const id = 'bnr_copperanvil_forge_gear_pennant';
  const vs = 0.025;
  const mats = [
    'stone', 'ashlar', 'iron', 'forged_metal', 'brass',
    'fabric', 'silk', 'glaze', 'glass', 'emissive_rune',
  ];
  const g = makeBannerGrid(68, 174, 52, vs, mats);
  const P = makeBannerPalettes();
  const cx = 34;
  const cz = 22;

  // Riveted granite-and-basalt octagonal dwarven plinth grounded at y = 0..1
  drawOctSlab(g, cx, 0, 5, cz, 21, 19, 7, (x, y, z) => (y <= 1 ? P.basaltDark(x, y, z) : (y === 5 ? P.graniteXZ(x, y, z) : P.graniteXY(x, y, z))), 'stone');
  drawOctSlab(g, cx, 6, 13, cz, 16, 15, 5, P.graniteZY, 'ashlar');
  // Four iron-strapped trapezoidal gusset buttresses anchoring the foot
  for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let y = 6; y <= 22; y += 1) {
      const span = Math.round(lerp(18, 8, (y - 6) / 16));
      const bx0 = sx !== 0 ? cx + sx * 6 : cx - 4;
      const bx1 = sx !== 0 ? cx + sx * span : cx + 4;
      const bz0 = sz !== 0 ? cz + sz * 6 : cz - 4;
      const bz1 = sz !== 0 ? cz + sz * span : cz + 4;
      boxSafe(g, bx0, y, bz0, bx1, y, bz1, y % 5 === 0 ? P.iron : P.graniteXY, y % 5 === 0 ? 'iron' : 'ashlar');
    }
    setSafe(g, cx + sx * 19, 6, cz + sz * 19, P.gildedBrass, 'brass');
  }
  drawOctSlab(g, cx, 14, 18, cz, 12, 12, 4, P.bronzeDark, 'brass');
  // Brass rivet studs circling base collar
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    setSafe(g, cx + Math.round(Math.cos(ang) * 12), 16, cz + Math.round(Math.sin(ang) * 12), P.gildedBright, 'brass');
  }

  // Heavy flanged bronze-and-iron guild standard column (y = 19..126)
  for (let y = 19; y <= 126; y += 1) {
    const r = y < 44 ? 5.2 : (y < 98 ? 4.3 : 3.9);
    const isBand = y === 26 || y === 44 || y === 70 || y === 98 || y === 120 || y === 125;
    const ir = Math.ceil(r + (isBand ? 1.5 : 0.4));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + (isBand ? 1.1 : 0.15)) {
          const isFlange = !isBand && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && d >= r - 0.6;
          const fn = isBand ? P.gildedBrass : (isFlange ? P.iron : P.bronze);
          const mk = isBand ? 'brass' : (isFlange ? 'iron' : 'brass');
          setSafe(g, cx + dx, y, cz + dz, fn, mk);
        }
      }
    }
  }
  // Enameled verdigris dwarf-guild plate on dado front/rear
  for (const s of [-1, 1]) {
    boxSafe(g, cx - 4, 29, cz + s * 6, cx + 4, 41, cz + s * 6, P.bronzeDark, 'brass');
    boxSafe(g, cx - 3, 30, cz + s * 6, cx + 3, 40, cz + s * 6, P.verdigris, 'glaze');
    boxSafe(g, cx - 2, 34, cz + s * 7, cx + 2, 36, cz + s * 7, P.gildedBright, 'brass');
  }

  // Heavy riveted horizontal bronze-and-iron crossbeam (y = 121..126, width ~60 vox)
  const barZ = cz + 5;
  boxSafe(g, cx - 5, 118, cz - 4, cx + 5, 128, barZ + 2, P.ironDark, 'iron');
  boxSafe(g, cx - 28, 122, cz - 2, cx + 28, 126, cz + 2, P.bronzeDark, 'brass');
  boxSafe(g, cx - 29, 123, cz - 1, cx + 29, 125, cz + 1, P.gildedBrass, 'brass');
  // Forward banner-rod bolted in front of crossbeam
  drawBeam(g, [cx - 19, 121, barZ], [cx + 19, 121, barZ], 1.3, 1.3, P.iron, 'iron');
  for (const side of [-1, 1]) {
    // Diagonal forged iron under-braces supporting wide lantern arms
    drawBeam(g, [cx + side * 4, 108, cz], [cx + side * 17, 122, cz], 1.1, 0.9, P.iron, 'iron');
    // Gear-cog terminal caps flanking crossbeam ends
    boxSafe(g, cx + side * 27, 120, cz - 3, cx + side * 30, 128, cz + 3, P.ironDark, 'iron');
    boxSafe(g, cx + side * 28, 121, cz - 2, cx + side * 31, 127, cz + 2, P.copper, 'brass');
    // Rivets along crossbeam front/rear
    for (let rx = 8; rx <= 24; rx += 6) {
      setSafe(g, cx + side * rx, 124, cz + 3, P.gildedBright, 'brass');
      setSafe(g, cx + side * rx, 124, cz - 3, P.gildedBright, 'brass');
    }
    // Twin hanging ember-lanterns suspended cleanly beneath left & right crossbar ends
    drawCageLantern(g, cx + side * 25, 122, cz, {
      half: 4,
      bodyH: 8,
      chainLen: 5,
      capH: 3,
      ironFn: P.iron,
      frameMat: 'iron',
      trimFn: P.copper,
      trimMat: 'brass',
      glassFn: P.emberGlass,
      glowFn: P.emberGlow,
    });
  }

  // Heavy ochre-rust guild pennant hanging from bolted bronze clamp rings (yTop=119..yBot=48)
  drawWavingHangingBanner(g, {
    cx,
    halfW: 16,
    yTop: 119,
    yBot: 48,
    cz: barZ + 1,
    thickness: 2,
    clampRingXs: [cx - 14, cx - 7, cx, cx + 7, cx + 14],
    clampFn: P.bronze,
    clampMat: 'brass',
    swayFn: (u, v) => (Math.sin(v * Math.PI * 1.9 + u * 0.35) * 3.1 + v * 2.2) * (0.2 + 0.8 * v),
    cellFn: (u, v) => {
      // Heavy stepped dwarven dovetail notch
      if (v > 0.78) {
        const nt = (v - 0.78) / 0.22;
        if (Math.abs(u) < nt * 0.62) return null;
      }

      const absU = Math.abs(u);
      const isEdgeNotch = v > 0.78 && Math.abs(absU - ((v - 0.78) / 0.22) * 0.62) < 0.09;
      if (absU > 0.86 || v < 0.05 || isEdgeNotch) {
        if (absU > 0.93 || v < 0.025) return { color: P.copper, mat: 'brass' };
        return { color: P.charcoalTrim, mat: 'fabric' };
      }
      // Subtle verdigris-bronze stitched shoulder stripe + woven silk inner piping
      if (v >= 0.08 && v <= 0.125) {
        return { color: P.verdigrisLight, mat: 'glaze' };
      }
      if ((v > 0.125 && v <= 0.15) || (Math.abs(absU - 0.81) < 0.03 && v < 0.84)) {
        return { color: P.ochreLight, mat: 'silk' };
      }

      // Crisp centered dwarven Anvil & Gear emblem in dark bronze-charcoal / bright gold
      // Banner height = 119 - 48 = 71 vox, halfW = 16 -> scale ey by 71 for crisp 1:1 circular gear!
      const ex = u * 16;
      const ey = (v - 0.42) * 71;
      const dist = Math.hypot(ex, ey);
      // Outer cog ring painted on banner cloth
      if (dist >= 8.8 && dist <= 11.6) {
        const ang = Math.atan2(ey, ex);
        const tooth = Math.cos(ang * 10) > 0.32;
        if (tooth || dist <= 10.3) {
          return { color: P.gildedBright, mat: 'brass' };
        }
      }
      // Forged anvil silhouette inside cog (1:1 aspect ratio)
      const inAnvilTop = ey >= -4.8 && ey <= -0.8 && Math.abs(ex) <= 6.8 && !(ex < -4.0 && ey > -2.5);
      const inAnvilWaist = ey > -0.8 && ey <= 2.6 && Math.abs(ex) <= 2.8;
      const inAnvilBase = ey > 2.6 && ey <= 5.2 && Math.abs(ex) <= 5.6;
      if (inAnvilTop || inAnvilWaist || inAnvilBase) {
        return { color: P.charcoalTrim, mat: 'forged_metal' };
      }
      // Inner deep-rust medallion backing behind anvil
      if (dist < 8.8) {
        return { color: P.rustDeep, mat: 'fabric' };
      }

      // Heavy textured ochre-rust woolen pennant field
      return { color: (Math.abs(Math.round(ex)) % 6 === 0 && v < 0.72 ? P.ochreLight : P.ochreCloth), mat: 'fabric' };
    },
  });
  // Weighted bronze bottom hem studs at twin dovetail corners
  for (const side of [-1, 1]) {
    const tipX = cx + side * 13;
    const tipZ = barZ + 1 + Math.round(Math.sin(Math.PI * 1.9 + side * 0.28) * 3.1 + 2.2);
    boxSafe(g, tipX - 1, 47, tipZ - 1, tipX + 1, 50, tipZ + 1, P.copper, 'brass');
  }

  // Iconic brass gear-and-anvil medallion crowning standard top (y = 126..169)
  const gearY = 144;
  const gearR = 13.5;
  boxSafe(g, cx - 3, 126, cz - 3, cx + 3, 134, cz + 3, P.bronzeDark, 'brass');
  drawOctSlab(g, cx, 127, 130, cz, 5, 5, 2, P.gildedBrass, 'brass');
  // Thick toothed brass cogwheel ring (5 voxels thick in Z)
  for (let dy = -16; dy <= 16; dy += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d >= gearR - 2.6 && d <= gearR + 0.65) {
        for (let dz = -2; dz <= 2; dz += 1) {
          const isFace = Math.abs(dz) === 2;
          setSafe(g, cx + dx, gearY + dy, cz + dz, isFace ? P.bronzeDark : P.gildedBrass, 'brass');
        }
      }
    }
  }
  for (let t = 0; t < 12; t += 1) {
    const ang = (t / 12) * Math.PI * 2;
    drawBeam(
      g,
      [cx + Math.cos(ang) * (gearR - 1.2), gearY + Math.sin(ang) * (gearR - 1.2), cz],
      [cx + Math.cos(ang) * (gearR + 3.8), gearY + Math.sin(ang) * (gearR + 3.8), cz],
      1.6,
      1.15,
      t % 2 === 0 ? P.gildedBright : P.copper,
      'brass'
    );
  }
  // Internal structural spokes connecting gear ring to central anvil platform
  drawBeam(g, [cx - 11, gearY - 6, cz], [cx + 11, gearY - 6, cz], 1.2, 1.2, P.iron, 'iron');
  drawBeam(g, [cx, gearY - 12, cz], [cx, gearY + 12, cz], 1.1, 1.1, P.bronze, 'brass');
  // Central sculpted 3D forged-iron blacksmith anvil inside the gear medallion
  boxSafe(g, cx - 6, gearY - 6, cz - 2, cx + 6, gearY - 4, cz + 2, P.ironDark, 'iron');
  boxSafe(g, cx - 3, gearY - 3, cz - 2, cx + 3, gearY, cz + 2, P.iron, 'forged_metal');
  boxSafe(g, cx - 7, gearY + 1, cz - 3, cx + 5, gearY + 4, cz + 3, P.steelEdge, 'forged_metal');
  drawBeam(g, [cx + 4, gearY + 3, cz], [cx + 10, gearY + 3, cz], 1.8, 0.55, P.steel, 'forged_metal');
  // Miniature glowing forge-ember gem under anvil horn + hammer crown spire
  setSafe(g, cx, gearY - 5, cz + 3, P.emberGlow, 'emissive_rune');
  setSafe(g, cx, gearY - 5, cz - 3, P.emberGlow, 'emissive_rune');
  boxSafe(g, cx - 3, gearY + 14, cz - 2, cx + 3, gearY + 18, cz + 2, P.gildedBrass, 'brass');
  drawBeam(g, [cx, gearY + 18, cz], [cx, gearY + 25, cz], 1.1, 0.45, P.gildedBright, 'brass');

  return finishBanner(id, g, ctx, { polityId: 'commonwealth_copperanvil' });
}

// ============================================================================
// 3. bnr_emeraldbough_leaf_arch_garland (~4.2m x 1.2m x 3.6m, vs = 0.025m)
//    Twin carved birch festival posts strung with a continuous 6-connected
//    catenary garland of emerald ribbons, golden-blossom tufts & 3 glowing
//    warm festival paper-lanterns.
// ============================================================================
export function buildEmeraldboughLeafArchGarland(ctx = {}) {
  const id = 'bnr_emeraldbough_leaf_arch_garland';
  const vs = 0.025;
  const mats = [
    'stone', 'soil', 'timber', 'endgrain', 'foliage',
    'silk', 'brass', 'thatch', 'glass', 'emissive_rune',
  ];
  const g = makeBannerGrid(172, 148, 52, vs, mats);
  const P = makeBannerPalettes();
  const cx = 86;
  const cz = 26;
  const postOffX = 68;

  // Twin mossy stone-ringed carved silver-birch festival posts (x = cx ± 68)
  for (const side of [-1, 1]) {
    const px = cx + side * postOffX;
    // Mossy forest stone octagonal plinth grounded cleanly at y = 0..1
    drawOctSlab(g, px, 0, 4, cz, 15, 16, 5, (x, y, z) => (y <= 1 ? P.graniteXZ(x, y, z) : P.limeDark(x, y, z)), 'stone');
    drawCap(g, px, 5, cz, 12.2, P.soilRich, 'soil');
    drawCap(g, px, 6, cz, 10.2, P.moss, 'foliage');
    // Border stepping stones & ground blossoms anchored at y = 0..3
    for (const [rx, rz, rr, rh] of [
      [-side * 12, 8, 3.8, 3], [side * 11, -7, 3.4, 3], [-side * 8, -11, 3.0, 2], [side * 11, 9, 3.2, 3],
    ]) {
      for (let y = 0; y <= rh; y += 1) {
        drawCap(g, px + rx, y, cz + rz, rr * (1 - y * 0.16), P.graniteXY, 'stone');
      }
    }
    setSafe(g, px - side * 7, 7, cz + 6, P.blossomGold, 'foliage');
    setSafe(g, px + side * 6, 7, cz - 5, P.blossomWhite, 'foliage');
    setSafe(g, px - side * 5, 7, cz - 7, P.blossomPink, 'foliage');

    // Spreading birch root buttresses plunging cleanly into y = 0..1
    for (const [dx, dz] of [[side * 11, 5], [side * 9, -6], [-side * 9, 6], [-side * 8, -6]]) {
      drawBeam(g, [px, 16, cz], [px + dx, 1, cz + dz], 2.7, 1.5, P.birchBark, 'timber', { bendY: 2 });
      drawCap(g, px + dx, 0, cz + dz, 1.8, P.birchBark, 'timber');
    }

    // Main carved silver-birch post column (y = 5..138)
    for (let y = 5; y <= 138; y += 1) {
      const r = y < 22 ? 6.0 : (y < 110 ? 5.2 : 4.7);
      const isBand = y === 34 || y === 36 || y === 78 || y === 80 || y === 126 || y === 128;
      const ir = Math.ceil(r + (isBand ? 1.3 : 0.4));
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (Math.hypot(dx, dz) <= r + (isBand ? 0.9 : 0.15)) {
            const fn = isBand ? P.verdigris : P.birchBark;
            setSafe(g, px + dx, y, cz + dz, fn, isBand ? 'brass' : 'timber');
          }
        }
      }
    }
    // Carved oak cap & sprouting gilded-leaf finial crowning each birch post
    drawOctSlab(g, px, 134, 137, cz, 7, 7, 2, P.oakXY, 'timber');
    drawOctSlab(g, px, 138, 140, cz, 5, 5, 2, P.endgrain, 'endgrain');
    drawBeam(g, [px, 139, cz], [px, 145, cz], 2.0, 0.7, P.verdigrisLight, 'brass');
    // Graceful carved timber outward scroll bracket ear & golden blossom sprig
    drawBeam(g, [px + side * 4, 128, cz], [px + side * 14, 132, cz], 1.5, 0.9, P.oakLight, 'timber', { bendY: 3 });
    drawBeam(g, [px + side * 4, 118, cz], [px + side * 10, 129, cz], 1.0, 0.75, P.oakDark, 'timber');
    drawCap(g, px + side * 14, 133, cz, 2.2, P.ivyMid, 'foliage');
    setSafe(g, px + side * 14, 134, cz, P.blossomGold, 'foliage');
    setSafe(g, px + side * 14, 135, cz, P.blossomWhite, 'foliage');

    // Ornate carved birch-and-emerald diamond leaf festival shield facing street (+Z / -Z)
    const qx = px - side * 8;
    drawBeam(g, [px - side * 4, 68, cz], [qx - side * 2, 68, cz], 1.1, 0.9, P.oakDark, 'timber');
    for (let dy = -7; dy <= 7; dy += 1) {
      const halfSpan = Math.max(0, Math.round((1 - Math.abs(dy) / 7.5) * 5.2));
      for (let dx = -halfSpan; dx <= halfSpan; dx += 1) {
        const isRim = Math.abs(dx) === halfSpan || Math.abs(dy) === 7;
        const isMidVein = Math.abs(dx) === 0;
        const fn = isRim ? P.oakDark : (isMidVein ? P.goldBright : P.emeraldSilk);
        const mk = isRim ? 'timber' : (isMidVein ? 'brass' : 'silk');
        setSafe(g, qx - side * 1 + dx, 60 + dy, cz - 1, fn, mk);
        setSafe(g, qx - side * 1 + dx, 60 + dy, cz, P.oakXY, 'timber');
        setSafe(g, qx - side * 1 + dx, 60 + dy, cz + 1, fn, mk);
      }
    }
    setSafe(g, qx - side * 1, 60, cz + 2, P.goldBright, 'brass');
    setSafe(g, qx - side * 1, 60, cz - 2, P.goldBright, 'brass');

    // Helical emerald ivy vine twisting organically around each post
    const vinePts = [];
    for (let i = 0; i <= 22; i += 1) {
      const t = i / 22;
      const y = Math.round(lerp(8, 132, t));
      const ang = t * Math.PI * 5.0 + (side < 0 ? 0 : Math.PI);
      vinePts.push([
        Math.round(px + Math.cos(ang) * 5.8),
        y,
        Math.round(cz + Math.sin(ang) * 5.8),
        1.25,
      ]);
    }
    drawPolyline(g, vinePts, P.ivyMid, 'foliage');
    for (let i = 3; i <= 20; i += 4) {
      const [bx, by, bz] = vinePts[i];
      setSafe(g, bx, by + 1, bz + (bz >= cz ? 1 : -1), i % 8 === 0 ? P.blossomGold : P.blossomWhite, 'foliage');
    }
  }

  // Continuous 6-connected catenary garland strung between posts (y = 132 -> 114 center)
  // High overhead clearance (~2.25m clear walk-under below center festival lantern!)
  const yAnchor = 131;
  const sag = 17;
  const ropePts = [];
  const leafPts = [];
  const xSpan = postOffX - 4;
  for (let i = 0; i <= 64; i += 1) {
    const u = (i / 64) * 2 - 1; // -1..+1
    const x = cx + u * xSpan;
    const cat = u * u; // smooth parabolic catenary approximation
    const y = yAnchor - (1 - cat) * sag;
    ropePts.push([x, y, cz, 1.3]);
    leafPts.push([x, y - 0.8, cz, 2.2 + Math.sin(u * Math.PI * 7) * 0.45]);
  }
  drawPolyline(g, ropePts, P.rope, 'thatch');
  drawPolyline(g, leafPts, (x, y, z) => (((x + y + z) & 1) === 0 ? P.ivyMid(x, y, z) : P.ivyDark(x, y, z)), 'foliage');

  // Secondary woven golden-ribbon festoon intertwined with the emerald garland
  const ribbonPts = [];
  for (let i = 0; i <= 64; i += 1) {
    const u = (i / 64) * 2 - 1;
    const x = cx + u * xSpan;
    const yBase = yAnchor - (1 - u * u) * sag;
    const twistY = Math.sin(u * Math.PI * 5.0) * 2.2 - 1.4;
    const twistZ = Math.cos(u * Math.PI * 5.0) * 2.8;
    ribbonPts.push([x, yBase + twistY, cz + twistZ, 1.05]);
  }
  drawPolyline(g, ribbonPts, (x, y) => (y % 2 === 0 ? P.goldSilk(x, y, cz) : P.emeraldBright(x, y, cz)), 'silk');

  // Golden-blossom tufts & delicate vertical trailing emerald-gold ribbons along garland
  const ribbonUs = [-0.82, -0.58, -0.22, 0.22, 0.58, 0.82];
  for (let i = 0; i < ribbonUs.length; i += 1) {
    const u = ribbonUs[i];
    const rx = Math.round(cx + u * xSpan);
    const ryTop = Math.round(yAnchor - (1 - u * u) * sag) - 1;
    // Golden blossom tuft clustered right onto garland top
    for (let ox = -2; ox <= 2; ox += 1) {
      setSafe(g, rx + ox, ryTop + 3, cz + 2, P.ivyLight, 'foliage');
      setSafe(g, rx + ox, ryTop + 3, cz - 2, P.ivyLight, 'foliage');
    }
    boxSafe(g, rx - 1, ryTop + 3, cz - 2, rx + 1, ryTop + 5, cz + 2, i % 2 === 0 ? P.blossomGold : P.blossomWhite, 'foliage');
    setSafe(g, rx, ryTop + 6, cz, P.blossomPink, 'foliage');

    // Dangling 6-connected silk festival swallowtail streamer
    const rLen = (i === 2 || i === 3) ? 14 : (i === 1 || i === 4 ? 17 : 20);
    const isGold = i % 2 === 1;
    drawWavingHangingBanner(g, {
      cx: rx,
      halfW: 1.5,
      yTop: ryTop + 1,
      yBot: ryTop - rLen,
      cz,
      thickness: 2,
      swayFn: (_, v) => Math.sin(v * Math.PI * 1.4 + i * 1.1) * 2.2 * v,
      cellFn: (_, v) => {
        if (v > 0.82 && Math.abs(_) < 0.25) return null;
        if (v > 0.72) return { color: isGold ? P.emeraldBright : P.goldBright, mat: 'silk' };
        return { color: isGold ? P.goldSilk : P.emeraldSilk, mat: 'silk' };
      },
    });
  }

  // Three glowing warm festival paper-lanterns suspended cleanly at u = -0.42, 0, +0.42
  for (const [lu, halfR, bodyH, chainL] of [
    [-0.42, 4, 10, 6],
    [0.0, 5, 11, 5],
    [0.42, 4, 10, 6],
  ]) {
    const lx = Math.round(cx + lu * xSpan);
    const lyTop = Math.round(yAnchor - (1 - lu * lu) * sag);

    // 6-connected braided hemp cord + brass bail
    for (let dy = 0; dy <= chainL; dy += 1) {
      setSafe(g, lx, lyTop - dy, cz, P.rope, 'thatch');
      setSafe(g, lx, lyTop - dy, cz + (dy % 2), P.verdigris, 'brass');
    }
    const yCapTop = lyTop - chainL;
    drawCap(g, lx, yCapTop, cz, halfR - 1, P.oakDark, 'timber');
    drawCap(g, lx, yCapTop - 1, cz, halfR, P.verdigrisLight, 'brass');
    const yBot = yCapTop - 1 - bodyH;

    // Rounded ribbed paper-lantern body with glowing warm core & pleated silk/paper staves
    for (let y = yBot + 1; y < yCapTop - 1; y += 1) {
      const vt = (y - (yBot + 1)) / Math.max(1, bodyH - 2);
      const bulge = Math.sin(vt * Math.PI);
      const r = halfR - 0.5 + bulge * 1.45;
      const ir = Math.ceil(r + 0.5);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d <= r + 0.15) {
            const isRib = (y === yBot + Math.floor(bodyH * 0.5));
            const isVertStave = ((dx === 0 || dz === 0) && d >= r - 0.65);
            const isOuter = d >= r - 0.85;
            if (isOuter) {
              if (isRib && d >= r - 0.5) {
                setSafe(g, lx + dx, y, cz + dz, P.verdigris, 'brass');
              } else if (isVertStave && (y % 2 === 0)) {
                setSafe(g, lx + dx, y, cz + dz, P.oakLight, 'timber');
              } else if (((Math.abs(dx) + Math.abs(dz)) % 4 === 0) && bulge > 0.35) {
                setSafe(g, lx + dx, y, cz + dz, P.paperWarm, 'glass');
              } else {
                setSafe(g, lx + dx, y, cz + dz, P.festivalGlow, 'emissive_rune');
              }
            } else {
              setSafe(g, lx + dx, y, cz + dz, P.festivalGlow, 'emissive_rune');
            }
          }
        }
      }
    }

    // Carved bottom ring & dangling golden silk tassel
    drawCap(g, lx, yBot, cz, halfR, P.verdigris, 'brass');
    drawCap(g, lx, yBot - 1, cz, halfR - 1, P.oakDark, 'timber');
    for (let dy = 2; dy <= 5; dy += 1) {
      setSafe(g, lx, yBot - dy, cz, P.goldBright, 'silk');
      if (dy >= 4) {
        setSafe(g, lx - 1, yBot - dy, cz, P.goldSilk, 'silk');
        setSafe(g, lx + 1, yBot - dy, cz, P.goldSilk, 'silk');
      }
    }
  }

  return finishBanner(id, g, ctx, { polityId: 'concord_emerald_bough' });
}

export const BANNERS_A_BUILDERS = Object.freeze({
  bnr_morningstar_sun_standard: buildMorningstarSunStandard,
  bnr_copperanvil_forge_gear_pennant: buildCopperanvilForgeGearPennant,
  bnr_emeraldbough_leaf_arch_garland: buildEmeraldboughLeafArchGarland,
});
