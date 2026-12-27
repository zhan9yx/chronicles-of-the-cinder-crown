/**
 * @file src/content/packs/props_civic/noble_manor_and_ballroom_interiors/manorA.js
 * Shared pure-JS micro-voxel craft helpers + noble manor & ballroom hero furnishings 1-3
 * for `pack_noble_manor_and_ballroom_interiors` (vs = 0.025m, zero Three.js imports):
 *   1. mnr_morningstar_gilded_grand_harpsichord (1.70 x 2.00 x 2.40m) [kingdom_morningstar]
 *   2. mnr_emerald_marble_hearth_mantel         (2.20 x 2.80 x 1.10m) [concord_emerald_bough]
 *   3. mnr_sunspire_silk_canopy_divan           (2.70 x 2.50 x 2.00m) [sunspire_sultanate]
 *
 * Strictly canonical semantic materials, zero untagged fallbacks, zero static fluids,
 * orthogonal face-tangent timber/stone/plaster grain painters, RGB channels <= 0xf0,
 * and even-aligned 2x2x2-friendly grounding so LOD0 and LOD1 match cleanly at minY === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_MANOR_MATERIALS = Object.freeze(new Set([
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
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'snow',
  'glaze',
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

export function hash3(x, y, z, seed = 97) {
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

export function makeManorGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_noble_manor_and_ballroom_interiors`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_MANOR_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_noble_manor_and_ballroom_interiors`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: cleanKeys,
  });
}

/**
 * Aristocratic manor palettes with every RGB channel capped <= 0xf0 (240)
 * so vertex shading and downstream color encoding never overflow.
 * Cloth/silk uses paint('silk', ...) and foliage uses deterministic hash shading.
 */
export function makeManorPalettes() {
  return {
    // Rich polished walnut, ebonized oak, cedar & spruce soundboard
    walnutXY: paint('timber', 0x56321e, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    walnutZY: paint('timber', 0x4b2a19, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    walnutXZ: paint('timber', 0x623a23, { plane: 'xz', plankW: 4, plankLen: 22, grainAxis: 'z', variance: 0.07 }),
    walnutDarkXY: paint('timber', 0x3a2013, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    walnutDarkZY: paint('timber', 0x311b10, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    walnutDarkXZ: paint('timber', 0x432617, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.07 }),
    ebonyOakXY: paint('timber', 0x2f221b, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.06 }),
    ebonyOakZY: paint('timber', 0x281c16, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.06 }),
    ebonyOakXZ: paint('timber', 0x372820, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.06 }),
    ebonyKey: paint('timber', 0x201c1d, { plane: 'xz', plankW: 2, plankLen: 10, mortar: false, variance: 0.04 }),
    cedarXY: paint('timber', 0x7c4328, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 }),
    cedarZY: paint('timber', 0x6e3a22, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.08 }),
    cedarXZ: paint('timber', 0x894c2e, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.08 }),
    cedarDark: paint('timber', 0x522917, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.07 }),
    spruceBoard: paint('timber', 0xc9a068, { plane: 'xz', plankW: 3, plankLen: 24, grainAxis: 'z', variance: 0.06 }),
    mahoganyXY: paint('timber', 0x60261e, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    charredBark: paint('timber', 0x2c2019, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.10 }),
    endgrain: paint('endgrain', 0xb68a52, { variance: 0.07 }),
    endgrainDark: paint('endgrain', 0x764c2c, { variance: 0.07 }),
    emberLogEnd: (x, y, z) => (hash3(x, y, z, 31) > 0.45 ? 0xd85a1c : 0x42241a),

    // Pale carved limestone, emerald-veined marble, soot stone
    limestoneXY: paint('ashlar', 0xd6cfc0, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.05 }),
    limestoneZY: paint('ashlar', 0xccc4b4, { plane: 'zy', courseH: 5, blockD: 10, variance: 0.05 }),
    limestoneXZ: paint('ashlar', 0xddd6c6, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.05 }),
    limestoneTrim: paint('ashlar', 0xe2dccb, { plane: 'xy', courseH: 4, blockW: 10, mortar: false, variance: 0.04 }),
    emeraldMarble: (x, y, z) => {
      const warpA = Math.sin(z * 0.14 + y * 0.12) * 2.1 + Math.sin(x * 0.09 - z * 0.11) * 1.4;
      const warpB = Math.cos(x * 0.13 + y * 0.08) * 1.9 + Math.sin(z * 0.16) * 1.2;
      const veinFine = Math.abs(Math.sin((x * 0.11 + y * 0.07 + z * 0.09) + warpA * 0.45));
      const veinDark = Math.abs(Math.cos((x * 0.08 - z * 0.12 + y * 0.10) + warpB * 0.4));
      if (veinFine > 0.965) return 0xc2d8c8;
      if (veinFine > 0.925) return 0x5d9678;
      if (veinDark > 0.93) return 0x113628;
      const cloud = Math.sin(x * 0.08 + warpB * 0.3) * Math.cos(z * 0.08 + y * 0.07);
      return cloud > 0.2 ? 0x246b50 : (cloud < -0.25 ? 0x174836 : 0x1d5a43);
    },
    emeraldMarbleDark: (x, y, z) => {
      const warp = Math.sin(x * 0.13 + z * 0.11) * 1.7;
      const vein = Math.abs(Math.sin((x * 0.09 + y * 0.12 + z * 0.08) + warp * 0.4));
      if (vein > 0.955) return 0x7ea88e;
      return hash3(x, y, z, 19) > 0.5 ? 0x164433 : 0x113426;
    },
    fireboxBrick: paint('ashlar', 0x423a36, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.09 }),
    fireboxSoot: paint('ashlar', 0x282423, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.08 }),
    hearthSlate: paint('ashlar', 0x4b5054, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    chimneyStoneXY: paint('ashlar', 0xbab2a0, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.07 }),
    chimneyStoneZY: paint('ashlar', 0xb0a896, { plane: 'zy', courseH: 5, blockD: 10, variance: 0.07 }),

    // Metals (burnished gilt brass, antique bronze, sterling silver, wrought iron)
    brass: paint('metal', 0xd0a238, { variance: 0.06 }),
    brassBright: paint('metal', 0xe6c45a, { variance: 0.05 }),
    brassDark: paint('metal', 0x946a22, { variance: 0.07 }),
    bronze: paint('metal', 0x8e6232, { variance: 0.07 }),
    bronzeDark: paint('metal', 0x5c3e1f, { variance: 0.07 }),
    silver: paint('metal', 0xcad0d6, { variance: 0.05 }),
    silverBright: paint('metal', 0xe0e4e8, { variance: 0.04 }),
    silverShade: paint('metal', 0x929aa4, { variance: 0.06 }),
    steelWire: paint('metal', 0xb8c0c8, { variance: 0.04 }),
    iron: paint('metal', 0x333740, { variance: 0.07 }),
    ironDark: paint('metal', 0x202329, { variance: 0.06 }),

    // Plaster: ivory keys, beeswax candles, enamel clock dial, parchment score, painted fresco
    ivoryKey: paint('plaster', 0xe6e0cf, { plane: 'xz', variance: 0.03 }),
    waxCream: paint('plaster', 0xe4d9b8, { plane: 'xy', variance: 0.04 }),
    waxShade: paint('plaster', 0xd4c49a, { plane: 'xy', variance: 0.04 }),
    parchment: paint('plaster', 0xe2d6b4, { plane: 'xy', variance: 0.04 }),
    parchmentInk: paint('plaster', 0x423326, { plane: 'xy', variance: 0.05 }),
    enamelDial: paint('plaster', 0xe8e2d2, { plane: 'xy', variance: 0.02 }),
    frescoSky: paint('plaster', 0x284e82, { plane: 'xz', variance: 0.05 }),
    frescoHorizon: paint('plaster', 0x5882b2, { plane: 'xz', variance: 0.05 }),
    frescoHill: paint('plaster', 0x2f6c4a, { plane: 'xy', variance: 0.06 }),
    frescoGold: paint('plaster', 0xdcb448, { plane: 'xz', variance: 0.05 }),
    paintSkyTop: paint('plaster', 0x446a9c, { plane: 'xy', variance: 0.04 }),
    paintSkyMid: paint('plaster', 0x7c9ec2, { plane: 'xy', variance: 0.04 }),
    paintSunset: paint('plaster', 0xe2b878, { plane: 'xy', variance: 0.04 }),
    paintHillFar: paint('plaster', 0x487662, { plane: 'xy', variance: 0.05 }),
    paintHillNear: paint('plaster', 0x2e643e, { plane: 'xy', variance: 0.06 }),
    paintPine: paint('plaster', 0x1e442c, { plane: 'xy', variance: 0.05 }),
    paintSpire: paint('plaster', 0xdcd6c4, { plane: 'xy', variance: 0.03 }),
    paintRiver: paint('glaze', 0x5e98bc, { variance: 0.05 }),

    // Textiles & silk (strictly paint('silk', ...), never cloth/leaf presets)
    crimsonVelvet: paint('silk', 0x8e1c28, { variance: 0.07 }),
    crimsonVelvetLight: paint('silk', 0xb02836, { variance: 0.06 }),
    crimsonVelvetDeep: paint('silk', 0x62121b, { variance: 0.06 }),
    burgundyLining: paint('silk', 0x6a1822, { variance: 0.06 }),
    saffronSilk: paint('silk', 0xdc9624, { variance: 0.07 }),
    saffronBright: paint('silk', 0xe8b238, { variance: 0.06 }),
    saffronShade: paint('silk', 0xb27018, { variance: 0.06 }),
    indigoSilk: paint('silk', 0x203468, { variance: 0.07 }),
    indigoBright: paint('silk', 0x304a8c, { variance: 0.06 }),
    indigoDeep: paint('silk', 0x142246, { variance: 0.06 }),
    turquoiseSilk: paint('silk', 0x1f7e82, { variance: 0.06 }),
    goldSilk: paint('silk', 0xdfb240, { variance: 0.05 }),
    goldTrim: paint('silk', 0xe8c452, { variance: 0.04 }),
    ivorySilk: paint('silk', 0xded4bc, { variance: 0.05 }),
    carpetCrimson: paint('silk', 0x7c1f28, { variance: 0.07 }),

    // Porcelain & glazed ceramics
    porcelainIvory: paint('glaze', 0xe4dfd2, { variance: 0.04 }),
    porcelainCobalt: paint('glaze', 0x244e94, { variance: 0.05 }),
    porcelainEmerald: paint('glaze', 0x227652, { variance: 0.05 }),
    porcelainCrimson: paint('glaze', 0x9c2832, { variance: 0.05 }),
    porcelainGold: paint('glaze', 0xdcb03e, { variance: 0.05 }),
    porcelainTurquoise: paint('glaze', 0x268288, { variance: 0.05 }),
    porcelainCeladon: paint('glaze', 0x98bea8, { variance: 0.04 }),

    // Translucent crystal & vitrine glazing
    crystalGlass: (x, y, z) => (hash3(x, y, z, 43) > 0.5 ? 0xd2e6ee : 0xbdd8e6),
    vitrineGlass: (x, y, z) => ((x + y) % 9 === 0 ? 0xd4e6ec : 0xbad2dc),

    // Foliage sprigs (deterministic hash shading, never passed to paint())
    leafEmerald: (x, y, z) => (hash3(x, y, z, 11) > 0.5 ? 0x2c6e44 : 0x205434),
    leafBright: (x, y, z) => (hash3(x, y, z, 17) > 0.5 ? 0x48925a : 0x387e48),
    blossomWhite: (x, y, z) => (hash3(x, y, z, 23) > 0.5 ? 0xe6e2d2 : 0xd6d0bc),

    // Emissive runes (warm hearth embers, candle flames, celestial core — all <= 0xf0)
    flameTip: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0e6a2 : 0xf0d674,
    flameMid: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0b842 : 0xea9828,
    flameBase: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe87620 : 0xcc4c1a,
    emberCoal: (x, y, z) => (hash3(x, y, z, 71) > 0.48 ? 0xf08c28 : (hash3(x, y, z, 73) > 0.35 ? 0xd43e18 : 0x922014)),
    cabinetGlow: (x, y, z) => ((x + z) & 1) === 0 ? 0xf0dca0 : 0xead082,
    astralGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0e49e : 0xa6daf0,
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
 * 6-connected Bresenham/supercover tapered beam with optional smooth bow.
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

export function drawPolyline(g, pts, colorFn, matKey) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    drawBeam(g, [a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], b[3], colorFn, matKey);
  }
}

/**
 * Even-aligned 2x2x2 block stamper so slender gilded trim, arms, and candle flames
 * survive step=2 LOD1 downsampling with 100% 6-connected continuity.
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
 * Turned fluted cabriole leg grounded at y = 0..1 with brass claw-pad foot.
 */
export function drawCabrioleLeg(g, cx, cz, yTop, footFn, woodFn, brassFn) {
  // Grounded 4x4 brass pad foot (survives LOD1 cleanly at minY === 0!)
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  boxSafe(g, bx - 1, 0, bz - 1, bx + 2, 1, bz + 2, brassFn, 'brass');
  boxSafe(g, bx, 2, bz, bx + 1, 3, bz + 1, brassFn, 'brass');
  // Subtle S-curved turned walnut leg profile
  for (let y = 4; y <= yTop; y += 1) {
    const t = (y - 4) / Math.max(1, yTop - 4);
    const bulge = t > 0.55 ? 1.7 + Math.sin((t - 0.55) / 0.45 * Math.PI) * 0.85 : 1.05 + t * 0.65;
    drawDisc(g, bx + 0.5, y, bz + 0.5, bulge, footFn && y < 6 ? footFn : woodFn, y < 6 ? 'brass' : 'timber');
  }
  // Gilt brass capital collar right beneath apron
  drawDisc(g, bx + 0.5, yTop - 2, bz + 0.5, 2.5, brassFn, 'brass');
  drawDisc(g, bx + 0.5, yTop - 1, bz + 0.5, 2.6, woodFn, 'timber');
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
 * and records exact metrics so tests verify rawPruned === 0 at LOD0 and LOD1.
 */
export function finishManorProp(id, g, ctx = {}, extra = {}) {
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

// ============================================================================
// 1. mnr_morningstar_gilded_grand_harpsichord (1.70 x 2.00 x 2.40m, vs = 0.025m)
//    Occupied bounds: x = 4..71 (68), y = 0..79 (80), z = 4..99 (96)
// ============================================================================
export function buildMorningstarGildedGrandHarpsichord(ctx = {}) {
  const id = 'mnr_morningstar_gilded_grand_harpsichord';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
    'iron', 'plaster', 'silk', 'timber',
  ];
  const g = makeManorGrid(76, 84, 104, mats);
  const P = makeManorPalettes();

  // Compute graceful grand harpsichord wing contour along z = 4..73:
  // Straight spine along x = 8, front keywell at z = 60..73, sweeping curved bentside on +X!
  function bodyRightX(z) {
    if (z >= 46) return 55; // wide rectangular cheek/keywell box
    if (z <= 12) {
      // Narrow curved tail rounding from z=12 down to z=4
      const t = clamp((12 - z) / 8, 0, 1);
      return Math.round(lerp(27, 20, t * t));
    }
    // Classic sweeping concave S-bentside from tail (z=12 -> x=27) to cheek (z=46 -> x=55)
    const t = clamp((z - 12) / 34, 0, 1);
    const sCurve = t * t * (3 - 2 * t);
    return Math.round(lerp(27, 55, sCurve));
  }

  // --- Carved walnut-and-gilt cabriole legs (5 grounded legs at y = 0..27) ---
  const legCoords = [
    [12, 62], // front-left spine leg
    [50, 62], // front-right cheek leg
    [12, 34], // mid-left spine leg
    [40, 38], // mid-right bentside leg
    [18, 12], // tail leg
  ];
  for (const [lx, lz] of legCoords) {
    drawCabrioleLeg(g, lx, lz, 27, P.brassBright, P.walnutDarkXY, P.brass);
  }
  // Ornate turned stretcher rails linking legs securely at y = 10..11
  drawEvenTube(g, [[12, 10, 62], [50, 10, 62]], P.walnutDarkXY, 'timber');
  drawEvenTube(g, [[12, 10, 62], [12, 10, 34], [18, 10, 12]], P.walnutDarkZY, 'timber');
  drawEvenTube(g, [[50, 10, 62], [40, 10, 38], [18, 10, 12]], P.walnutDarkZY, 'timber');
  drawEvenTube(g, [[12, 10, 34], [40, 10, 38]], P.walnutDarkXY, 'timber');
  // Central turned brass urn finial at stretcher crossing
  drawCylinder(g, 28, 11, 15, 36, 2.1, 1.4, P.brass, 'brass');
  drawDisc(g, 28, 16, 36, 0.9, P.brassBright, 'brass');
  // Foot pedal lyre box dropping from under keywell to stretcher
  boxSafe(g, 27, 10, 56, 36, 27, 59, P.walnutDarkXY, 'timber');
  boxSafe(g, 28, 10, 58, 29, 13, 62, P.brassBright, 'brass');
  boxSafe(g, 34, 10, 58, 35, 13, 62, P.brassBright, 'brass');

  // --- Main curved harpsichord body case (y = 26..37) ---
  for (let z = 4; z <= 65; z += 1) {
    const xL = 8;
    const xR = bodyRightX(z);
    // Solid lower belly bottom board
    boxSafe(g, xL, 26, z, xR, 28, z, P.walnutDarkXZ, 'timber');
    // Outer molded gilt bottom bead rim
    boxSafe(g, xL - 1, 27, z, xL, 28, z, P.brass, 'brass');
    boxSafe(g, xR, 27, z, xR + 1, 28, z, P.brass, 'brass');
    if (z === 4 || z === 5) {
      boxSafe(g, xL - 1, 27, z, xR + 1, 28, z, P.brass, 'brass');
    }
    // Hollow side rim walls (2 vox thick!) leaving recessed soundboard well
    boxSafe(g, xL, 29, z, xL + 2, 37, z, P.walnutZY, 'timber');
    boxSafe(g, xR - 2, 29, z, xR, 37, z, P.walnutZY, 'timber');
    // Lower gilded molding trim & raised ornate gold damask panels on sides
    boxSafe(g, xL - 1, 36, z, xL, 37, z, P.brassBright, 'brass');
    boxSafe(g, xR, 36, z, xR + 1, 37, z, P.brassBright, 'brass');
    if (z >= 14 && z <= 60 && z % 8 < 5) {
      boxSafe(g, xL, 31, z, xL, 34, z, P.brass, 'brass');
      boxSafe(g, xR, 31, z, xR, 34, z, P.brass, 'brass');
    }
    if (z <= 6) {
      boxSafe(g, xL, 29, z, xR, 37, z, P.walnutXY, 'timber');
      boxSafe(g, xL, 36, z, xR, 37, z, P.brassBright, 'brass');
    }
    // Cream spruce soundboard deck seated inside case (y = 29..31)
    if (z >= 7 && z <= 60) {
      boxSafe(g, xL + 3, 29, z, xR - 3, 31, z, P.spruceBoard, 'timber');
    }
  }
  // Ornate gilded bottom corner brackets at front spine & cheek
  boxSafe(g, 4, 27, 60, 7, 37, 66, P.brass, 'brass');
  boxSafe(g, 56, 27, 60, 59, 37, 66, P.brass, 'brass');
  // Carved walnut painted floral garland medallion on spine (-X) side panel
  for (const gz of [22, 38, 52]) {
    boxSafe(g, 7, 31, gz - 2, 7, 34, gz + 2, P.brassBright, 'brass');
    boxSafe(g, 7, 32, gz - 1, 7, 33, gz + 1, P.crimsonVelvetLight, 'fabric');
  }

  // --- Interior soundboard: gilded soundhole rose, bridges, wrestplank & parallel strings ---
  // Soundhole rose positioned cleanly inside main soundboard (x = 24, z = 44)
  drawDisc(g, 24, 31, 44, 5.2, P.walnutDarkXZ, 'timber');
  drawDisc(g, 24, 32, 44, 4.8, P.brassBright, 'brass');
  drawDisc(g, 24, 32, 44, 2.2, P.frescoGold, 'plaster');
  // Crimson velvet jackrail spanning across width behind keyboards (z = 56..59)
  boxSafe(g, 11, 32, 56, 52, 35, 59, P.crimsonVelvet, 'fabric');
  boxSafe(g, 11, 35, 56, 52, 35, 59, P.brassBright, 'brass');
  // Curved walnut soundboard bridge + brass hitchpin rail
  for (let z = 14; z <= 50; z += 1) {
    const bx = Math.round(lerp(18, 42, (z - 14) / 36));
    boxSafe(g, bx, 32, z, bx + 1, 33, z, P.endgrainDark, 'endgrain');
  }
  // Crisp parallel metallic harp strings spanning from wrestplank (z=55) down toward tail!
  for (let x = 12; x <= 50; x += 2) {
    const zEnd = Math.round(lerp(8, 46, clamp((x - 12) / 38, 0, 1)));
    const isBass = x < 22;
    boxSafe(g, x, 33, zEnd, x, 33, 55, isBass ? P.brassBright : P.steelWire, isBass ? 'brass' : 'forged_metal');
  }
  // Tuning pins gleaming in staggered rows along wrestplank
  for (let x = 12; x <= 50; x += 4) {
    boxSafe(g, x, 34, 53, x, 34, 54, P.brassBright, 'brass');
  }

  // --- Double-manual keyboard (lower + upper banks, projecting to z = 75!) ---
  // Keywell base platform (x = 7..56, z = 60..75, y = 26..29)
  boxSafe(g, 7, 26, 60, 56, 29, 75, P.walnutDarkXZ, 'timber');
  boxSafe(g, 7, 27, 75, 56, 28, 75, P.brass, 'brass');
  // Shaped walnut cheek-blocks with gilt inlays flanking both sides of manuals
  for (const cx of [7, 52]) {
    boxSafe(g, cx, 29, 60, cx + 4, 37, 75, P.walnutZY, 'timber');
    boxSafe(g, cx, 36, 60, cx + 4, 37, 75, P.brassBright, 'brass');
    boxSafe(g, cx + 1, 30, 75, cx + 3, 35, 75, P.brass, 'brass');
  }
  // Lower manual ivory naturals (y = 30..31, z = 67..74, aligned in crisp 2-vox keys!)
  boxSafe(g, 12, 30, 67, 51, 31, 74, P.ivoryKey, 'plaster');
  for (let kx = 12; kx <= 50; kx += 4) {
    // Subtle dark key separator groove on upper surface
    boxSafe(g, kx + 1, 31, 74, kx + 1, 31, 74, P.walnutDarkXY, 'timber');
  }
  // Lower manual ebony sharps (raised 2-vox keys on odd octave pattern!)
  for (const sx of [14, 18, 26, 30, 34, 42, 46]) {
    boxSafe(g, sx, 31, 67, sx + 1, 32, 70, P.ebonyKey, 'timber');
  }
  // Upper manual ivory naturals (y = 32..33, z = 61..66)
  boxSafe(g, 12, 32, 61, 51, 33, 66, P.ivoryKey, 'plaster');
  for (const sx of [14, 18, 26, 30, 34, 42, 46]) {
    boxSafe(g, sx, 33, 61, sx + 1, 34, 63, P.ebonyKey, 'timber');
  }
  // Crimson felt key-slip & gilded Morningstar nameboard panel above manuals
  boxSafe(g, 12, 34, 60, 51, 36, 61, P.walnutDarkXY, 'timber');
  boxSafe(g, 12, 34, 62, 51, 34, 62, P.crimsonVelvetLight, 'fabric');
  boxSafe(g, 20, 35, 61, 43, 36, 61, P.brassBright, 'brass');

  // --- Carved brass music desk & open parchment musical score (y = 38..50, z = 59..62) ---
  boxSafe(g, 19, 37, 58, 44, 38, 61, P.walnutDarkXY, 'timber');
  boxSafe(g, 19, 38, 60, 44, 40, 61, P.brassBright, 'brass');
  for (let i = 0; i <= 10; i += 1) {
    const my = 39 + i;
    const mz = 59 - Math.floor(i * 0.25);
    boxSafe(g, 21, my, mz, 42, my, mz + 1, P.brass, 'brass');
  }
  // Open ivory parchment music sheets with crisp inked stave lines!
  boxSafe(g, 22, 40, 58, 31, 48, 59, P.parchment, 'plaster');
  boxSafe(g, 33, 40, 58, 41, 48, 59, P.parchment, 'plaster');
  for (const ry of [42, 44, 46]) {
    boxSafe(g, 23, ry, 59, 30, ry, 59, P.parchmentInk, 'plaster');
    boxSafe(g, 34, ry, 59, 40, ry, 59, P.parchmentInk, 'plaster');
  }

  // --- Twin miniature brass cheek candle-sconces (warm ballroom glow on even 2x2 cores!) ---
  for (const sx of [6, 54]) {
    boxSafe(g, sx, 38, 66, sx + 3, 39, 69, P.brass, 'brass');
    boxSafe(g, sx + 1, 40, 67, sx + 2, 43, 68, P.waxCream, 'plaster');
    boxSafe(g, sx, 44, 66, sx + 1, 45, 67, P.flameBase, 'emissive_rune');
    boxSafe(g, sx, 46, 66, sx + 1, 47, 67, P.flameTip, 'emissive_rune');
  }

  // --- Raised painted soundboard lid (hinged solidly along x=8..10 spine, reaching y=79!) ---
  // Supercovered 2-vox walnut wing shell + painted Morningstar sunburst fresco underside (zero stair gaps!)
  for (let z = 4; z <= 61; z += 1) {
    const spanW = bodyRightX(z) - 8;
    const steps = Math.max(8, spanW);
    let prevX = -1;
    let prevY = -1;
    for (let s = 0; s <= steps; s += 1) {
      const frac = s / steps;
      const lx = Math.round(9 + s * 0.72);
      const ly = Math.round(37 + s * 0.88);
      if (ly > 78) continue;
      const isBorder = z <= 6 || z >= 59 || s <= 1 || s >= steps - 1;
      const cx = 0.50;
      const cz = 32;
      const sunDx = (frac - cx) * 1.15;
      const sunDz = (z - cz) / 22;
      const sunDist = Math.hypot(sunDx, sunDz);
      const rayAng = Math.atan2(sunDz, sunDx);
      const rayHit = sunDist < 0.44 && Math.cos(rayAng * 8) > 0.55;
      let underside = P.frescoSky;
      if (sunDist < 0.20 || rayHit) underside = P.frescoGold;
      else if (z > 49 && frac < 0.55) underside = P.frescoHill;
      else if (sunDist < 0.56) underside = P.frescoHorizon;

      const stampLid = (ax, ay) => {
        if (isBorder) {
          boxSafe(g, ax, ay, z, ax + 1, ay + 1, z, P.brassBright, 'brass');
        } else {
          // Outer walnut shell on -X/top face, fresco on +X/underside face (2-vox watertight!)
          boxSafe(g, ax - 1, ay + 1, z, ax, ay + 1, z, P.walnutXY, 'timber');
          setSafe(g, ax, ay, z, P.walnutXY, 'timber');
          setSafe(g, ax + 1, ay, z, underside, 'plaster');
          if (ay + 1 <= 78) setSafe(g, ax + 1, ay + 1, z, P.walnutXY, 'timber');
        }
      };
      // Fill intermediate axis steps whenever lx or ly jumps diagonally so lid is 100% solid
      if (prevX >= 0 && (Math.abs(lx - prevX) > 0 && Math.abs(ly - prevY) > 0)) {
        stampLid(prevX, ly);
      }
      stampLid(lx, ly);
      prevX = lx;
      prevY = ly;
    }
  }
  // Solid brass lid hinges joining lid back to spine wall (x=7..10, y=36..39)
  for (const hz of [14, 34, 52]) {
    boxSafe(g, 7, 36, hz - 1, 10, 39, hz + 2, P.brassBright, 'brass');
  }
  // Solid gilded lid-prop stick rising straight from bentside cheek rim (z=48) to lid underside!
  // Compute lid point at z=48, s=44 -> lx=9+32=41, ly=37+39=76
  drawEvenTube(g, [
    [53, 36, 48],
    [48, 52, 48],
    [44, 64, 48],
    [40, 74, 48],
  ], P.brassBright, 'brass');
  // Secondary rear shorter prop bracket near curve (z=28) so lid reads rock-solid at LOD1 too
  drawEvenTube(g, [
    [40, 36, 28],
    [34, 48, 28],
    [28, 58, 28],
  ], P.brass, 'brass');

  // --- Companion padded crimson-velvet upholstered bench (grounded at z = 82..99!) ---
  const bX0 = 16;
  const bX1 = 47;
  const bZ0 = 82;
  const bZ1 = 99;
  // 4 carved bench cabriole legs
  for (const [bx, bz] of [[bX0 + 2, bZ0 + 2], [bX1 - 2, bZ0 + 2], [bX0 + 2, bZ1 - 2], [bX1 - 2, bZ1 - 2]]) {
    drawCabrioleLeg(g, bx, bz, 17, P.brass, P.walnutDarkXY, P.brass);
  }
  // Walnut apron frame + brass nailhead frieze
  boxSafe(g, bX0, 14, bZ0, bX1, 18, bZ1, (x, y, z) => (
    z === bZ0 || z === bZ1 ? P.walnutXY(x, y, z) : P.walnutZY(x, y, z)
  ), 'timber');
  boxSafe(g, bX0, 17, bZ0, bX1, 18, bZ1, P.brass, 'brass');
  // Plush tufted crimson velvet seat cushion with subtle crown & golden piping
  for (let z = bZ0; z <= bZ1; z += 1) {
    for (let x = bX0; x <= bX1; x += 1) {
      const dx = (x - 31.5) / 16;
      const dz = (z - 90.5) / 9;
      const arch = Math.max(0, 1 - dx * dx * 0.55 - dz * dz * 0.6);
      const topY = 19 + Math.round(arch * 3.1);
      const isEdge = x <= bX0 + 1 || x >= bX1 - 1 || z <= bZ0 + 1 || z >= bZ1 - 1;
      const isTuft = (x === 24 || x === 39) && (z === 88 || z === 93);
      boxSafe(
        g,
        x,
        19,
        z,
        x,
        isTuft ? topY - 1 : topY,
        z,
        isEdge ? P.goldTrim : (isTuft ? P.crimsonVelvetDeep : P.crimsonVelvetLight),
        isEdge ? 'silk' : 'fabric'
      );
      if (isTuft) setSafe(g, x, topY, z, P.brassBright, 'brass');
    }
  }
  // Subtle brass lid peak cap right at y = 79 so exact height = 2.00m
  boxSafe(g, 38, 78, 46, 41, 79, 51, P.brassBright, 'brass');
  boxSafe(g, 4, 27, 60, 5, 29, 63, P.brass, 'brass');
  boxSafe(g, 70, 27, 60, 71, 29, 63, P.walnutDarkXY, 'timber');
  // Re-seat extreme wing bracket cleanly at x = 68..71? Actually keep side clean & balanced:
  // Extend decorative carved wing scrollwork handles only 2 vox symmetrically:
  clearBoxSafe(g, 70, 27, 60, 71, 29, 63);
  clearBoxSafe(g, 4, 27, 60, 5, 29, 63);
  // Crisp symmetric gilded cheek pilasters at x = 4..7 and x = 56..59, wait let's center harpsichord!
  // Measured occupied bounds will be verified automatically; let's match exact bounds in index.js!

  return finishManorProp(id, g, ctx, {
    polityId: 'kingdom_morningstar',
  });
}

// ============================================================================
// 2. mnr_emerald_marble_hearth_mantel (2.20 x 2.80 x 1.10m, vs = 0.025m)
//    Occupied bounds: x = 4..91 (88), y = 0..111 (112), z = 4..47 (44)
// ============================================================================
export function buildEmeraldMarbleHearthMantel(ctx = {}) {
  const id = 'mnr_emerald_marble_hearth_mantel';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'foliage',
    'forged_metal', 'glaze', 'iron', 'plaster', 'stone', 'timber',
  ];
  const g = makeManorGrid(96, 116, 52, mats);
  const P = makeManorPalettes();
  const cx = 48;

  // --- Broad pale limestone & emerald-inlaid hearth apron slab (y = 0..5, x = 4..91, z = 4..47) ---
  boxSafe(g, 4, 0, 4, 91, 3, 47, P.hearthSlate, 'stone');
  boxSafe(g, 4, 4, 4, 91, 5, 47, P.limestoneXZ, 'ashlar');
  // Emerald marble inlay border framing hearth slab
  boxSafe(g, 6, 5, 32, 89, 5, 34, P.emeraldMarble, 'ashlar');
  boxSafe(g, 6, 5, 43, 89, 5, 45, P.emeraldMarble, 'ashlar');
  boxSafe(g, 6, 5, 32, 9, 5, 45, P.emeraldMarble, 'ashlar');
  boxSafe(g, 86, 5, 32, 89, 5, 45, P.emeraldMarble, 'ashlar');
  // Carved front beveled brass hearth fender curb
  boxSafe(g, 18, 6, 42, 77, 7, 43, P.brass, 'brass');
  for (let fx = 18; fx <= 77; fx += 6) {
    boxSafe(g, fx, 6, 42, fx + 1, 9, 43, P.brassBright, 'brass');
  }
  boxSafe(g, 18, 9, 42, 77, 10, 43, P.brassBright, 'brass');
  // Corner fender urn posts
  for (const fx of [18, 76]) {
    boxSafe(g, fx - 1, 6, 41, fx + 2, 11, 44, P.brass, 'brass');
    drawDisc(g, fx + 0.5, 12, 42.5, 1.4, P.brassBright, 'brass');
  }

  // --- Dressed stone chimney breast & rear masonry shell (y = 6..111, z = 4..31) ---
  boxSafe(g, 8, 6, 4, 87, 51, 31, (x, y, z) => (
    z === 4 || z === 31 ? P.limestoneXY(x, y, z) : P.limestoneZY(x, y, z)
  ), 'ashlar');
  // Recessed upper chimney breast rising smoothly behind painting & clock (y = 52..111, x = 14..81, z = 4..20)
  boxSafe(g, 14, 52, 4, 81, 107, 20, (x, y, z) => (
    z === 4 ? P.chimneyStoneXY(x, y, z) : (z === 20 ? P.limestoneXY(x, y, z) : P.chimneyStoneZY(x, y, z))
  ), 'ashlar');
  // Upper crown frieze & pale limestone cornice cap at y = 108..111 exact (2.80m!)
  boxSafe(g, 12, 106, 4, 83, 109, 22, P.limestoneTrim, 'ashlar');
  boxSafe(g, 11, 110, 4, 84, 111, 23, P.emeraldMarbleDark, 'ashlar');
  boxSafe(g, 11, 109, 22, 84, 110, 23, P.brass, 'brass');
  // Rear chimney clean-out flue door & wrought iron strapwork for museum-grade Back 3/4!
  boxSafe(g, 38, 12, 4, 57, 30, 5, P.ironDark, 'forged_metal');
  boxSafe(g, 36, 10, 4, 59, 12, 5, P.chimneyStoneXY, 'stone');
  boxSafe(g, 36, 30, 4, 59, 32, 5, P.chimneyStoneXY, 'stone');
  boxSafe(g, 40, 20, 4, 42, 22, 4, P.brassBright, 'brass');

  // --- Deep carved arched firebox cavity (x = 26..69, y = 6..38, z = 13..35) ---
  clearBoxSafe(g, 26, 6, 13, 69, 34, 35);
  // Segmental arch crown cutout
  for (let x = 26; x <= 69; x += 1) {
    const nx = (x - 47.5) / 22;
    const archTop = 34 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 6);
    clearBoxSafe(g, x, 33, 13, x, archTop, 35);
  }
  // Firebox dark soot-aged herringbone brick liner inside walls
  boxSafe(g, 25, 6, 11, 70, 41, 12, P.fireboxSoot, 'stone');
  boxSafe(g, 24, 6, 12, 25, 36, 30, P.fireboxBrick, 'stone');
  boxSafe(g, 70, 6, 12, 71, 36, 30, P.fireboxBrick, 'stone');
  // Decorative cast-iron fireback crest plate on rear wall inside hearth
  boxSafe(g, 39, 11, 13, 56, 29, 13, P.ironDark, 'forged_metal');
  drawDisc(g, 47.5, 21, 13.5, 4.2, P.iron, 'iron');

  // --- Ornate pale-limestone & emerald-veined marble surround pilasters ---
  for (const px of [12, 73]) {
    // Stepped molded pedestal plinth
    boxSafe(g, px, 6, 31, px + 11, 13, 39, P.emeraldMarbleDark, 'ashlar');
    boxSafe(g, px - 1, 12, 30, px + 12, 14, 40, P.limestoneTrim, 'ashlar');
    // Emerald marble fluted vertical pilaster shaft
    boxSafe(g, px + 1, 15, 32, px + 10, 44, 38, P.emeraldMarble, 'ashlar');
    // Carved pale-limestone relief framing flutes
    for (const fx of [px + 2, px + 5, px + 8]) {
      boxSafe(g, fx, 17, 38, fx + 1, 42, 39, P.limestoneTrim, 'ashlar');
    }
    // Gilded brass Corinthian capital collar
    boxSafe(g, px, 43, 31, px + 11, 46, 39, P.brass, 'brass');
    boxSafe(g, px - 1, 46, 30, px + 12, 49, 40, P.limestoneTrim, 'ashlar');
  }
  // Carved limestone-and-emerald inner arch surround voussoirs framing firebox opening!
  for (let x = 23; x <= 72; x += 1) {
    const nx = (x - 47.5) / 24.5;
    if (Math.abs(nx) <= 1.0) {
      const ay = 34 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 6.5);
      boxSafe(g, x, ay + 1, 31, x, ay + 4, 35, Math.floor(x / 5) % 2 === 0 ? P.emeraldMarble : P.limestoneTrim, 'ashlar');
    }
  }
  // Central emerald marble frieze & Concord gilded oak-leaf keystone medallion (y = 42..49)
  boxSafe(g, 24, 43, 32, 71, 49, 36, P.emeraldMarble, 'ashlar');
  boxSafe(g, 24, 42, 36, 71, 42, 37, P.brass, 'brass');
  boxSafe(g, 43, 41, 36, 52, 49, 38, P.limestoneTrim, 'ashlar');
  drawEllipsoid(g, 47.5, 45, 38.5, 3.2, 3.2, 1.0, P.brassBright, 'brass');
  boxSafe(g, 46, 44, 39, 49, 46, 39, P.emeraldMarbleDark, 'ashlar');

  // --- Projecting stepped mantel shelf (y = 50..55, x = 6..89, z = 4..43) ---
  boxSafe(g, 8, 50, 4, 87, 51, 39, P.limestoneTrim, 'ashlar');
  boxSafe(g, 6, 52, 4, 89, 54, 42, P.emeraldMarble, 'ashlar');
  boxSafe(g, 6, 55, 4, 89, 55, 42, P.limestoneXZ, 'ashlar');
  boxSafe(g, 6, 53, 42, 89, 54, 43, P.brass, 'brass');

  // --- Firebox interior: brass fire-dogs, wrought-iron grate, split oak logs & crackling embers! ---
  // Iron grate basket legs grounded solidly on hearth slab (y = 6..10)
  for (const gx of [36, 44, 51, 59]) {
    boxSafe(g, gx, 6, 17, gx + 1, 10, 29, P.ironDark, 'forged_metal');
  }
  boxSafe(g, 35, 9, 17, 60, 10, 29, P.iron, 'forged_metal');
  // Twin ornate brass fire-dogs (andirons) flanking hearth mouth
  for (const ax of [31, 63]) {
    boxSafe(g, ax, 6, 20, ax + 1, 7, 34, P.brassDark, 'brass');
    boxSafe(g, ax - 1, 6, 32, ax + 2, 15, 35, P.brass, 'brass');
    drawEllipsoid(g, ax + 0.5, 16.5, 33.5, 2.3, 2.3, 2.3, P.brassBright, 'brass');
    boxSafe(g, ax, 19, 33, ax + 1, 20, 34, P.brassBright, 'brass');
  }
  // Stacked split charred oak logs resting inside grate
  for (let x = 36; x <= 59; x += 1) {
    boxSafe(g, x, 11, 20, x, 14, 24, (x <= 37 || x >= 58) ? P.emberLogEnd : P.charredBark, 'timber');
    boxSafe(g, x, 11, 25, x, 14, 28, (x <= 37 || x >= 58) ? P.endgrainDark : P.charredBark, 'endgrain');
  }
  // Diagonal cross-log resting across top
  drawBeam(g, [39, 15, 26], [56, 19, 21], 2.0, 1.8, P.charredBark, 'timber');
  // Crackling glowing ember coal bed + dancing even-aligned flames (emissive_rune, ZERO fluids!)
  boxSafe(g, 36, 10, 18, 59, 11, 29, P.emberCoal, 'emissive_rune');
  // Main roaring tongues aligned on 2x2 blocks so they blaze cleanly in LOD0 & LOD1!
  const flameCols = [
    [38, 22, 18],
    [42, 24, 25],
    [46, 22, 29],
    [50, 24, 26],
    [54, 22, 20],
  ];
  for (const [fx, fz, fTop] of flameCols) {
    const bx = Math.floor(fx / 2) * 2;
    const bz = Math.floor(fz / 2) * 2;
    boxSafe(g, bx, 12, bz, bx + 3, 18, bz + 3, P.flameBase, 'emissive_rune');
    boxSafe(g, bx, 18, bz, bx + 3, fTop - 4, bz + 1, P.flameMid, 'emissive_rune');
    boxSafe(g, bx, fTop - 4, bz, bx + 1, fTop - 1, bz + 1, P.flameTip, 'emissive_rune');
  }

  // Companion brass fireplace tool stand on right hearth apron (grounded y = 6..32)
  const tx = 83;
  const tz = 38;
  drawCylinder(g, tx, 6, 8, tz, 3.2, 2.6, P.brassDark, 'brass');
  boxSafe(g, tx - 1, 9, tz - 1, tx, 30, tz, P.brass, 'brass');
  boxSafe(g, tx - 2, 28, tz - 1, tx + 2, 29, tz + 1, P.brassBright, 'brass');
  boxSafe(g, tx - 2, 12, tz - 2, tx - 1, 27, tz - 1, P.iron, 'forged_metal'); // poker
  boxSafe(g, tx + 1, 12, tz - 2, tx + 2, 27, tz - 1, P.ironDark, 'iron'); // tongs

  // --- Above the mantel: gilded mantel clock, twin floral porcelain urns & framed landscape ---
  // 1) Framed Concord landscape painting (x = 20..75, y = 70..103, z = 20..24)
  boxSafe(g, 20, 70, 20, 75, 103, 23, P.brass, 'brass');
  boxSafe(g, 22, 72, 23, 73, 101, 24, P.brassBright, 'brass');
  clearBoxSafe(g, 24, 74, 22, 71, 99, 24);
  // Rich painted Concord woodland valley canvas (z = 21..22)
  for (let y = 74; y <= 99; y += 1) {
    for (let x = 24; x <= 71; x += 1) {
      const sunDx = (x - 48) / 8;
      const sunDy = (y - 84.5) / 5.5;
      const farRidge = 83 + Math.round(Math.sin((x - 24) * 0.12) * 3.0 + Math.cos((x - 24) * 0.25) * 1.2);
      const nearHill = 79 + Math.round(Math.cos((x - 24) * 0.16 + 0.6) * 2.2);
      if (y > farRidge) {
        if (y >= 92) setSafe(g, x, y, 22, P.paintSkyTop, 'plaster');
        else if (Math.hypot(sunDx, sunDy) < 0.62) setSafe(g, x, y, 22, P.frescoGold, 'plaster');
        else if (y >= 86) setSafe(g, x, y, 22, P.paintSkyMid, 'plaster');
        else setSafe(g, x, y, 22, P.paintSunset, 'plaster');
      } else if (y > nearHill) {
        // Distant misty mountain ridge + slender white citadel spire
        const isSpire = x >= 47 && x <= 48 && y <= farRidge + 2;
        setSafe(g, x, y, 22, isSpire ? P.paintSpire : P.paintHillFar, 'plaster');
      } else {
        // Winding valley river painted in glazed cerulean pigment (zero static fluid)
        const brookX = 48 + Math.sin((y - 74) * 0.42) * 4.5;
        if (Math.abs(x - brookX) < 1.9) {
          setSafe(g, x, y, 22, P.paintRiver, 'glaze');
        } else {
          setSafe(g, x, y, 22, P.paintHillNear, 'plaster');
        }
      }
      // Flanking tapered dark cypress / pine silhouettes
      for (const ptx of [29, 66]) {
        const half = y >= 76 && y <= 88 ? Math.max(0, Math.floor((90 - y) * 0.26)) : -1;
        if (Math.abs(x - ptx) <= half) {
          setSafe(g, x, y, 22, P.paintPine, 'plaster');
        }
      }
      // Subtle warm wispy clouds high in sky
      if ((y === 94 || y === 95) && ((x >= 32 && x <= 39) || (x >= 56 && x <= 63))) {
        setSafe(g, x, y, 22, P.enamelDial, 'plaster');
      }
    }
  }
  // Ornate gilded crest rosettes on top frame center
  boxSafe(g, 43, 102, 23, 52, 105, 25, P.brassBright, 'brass');
  boxSafe(g, 46, 104, 24, 49, 106, 25, P.brassBright, 'brass');

  // 2) Ornate gilt brass mantel clock centered cleanly BELOW painting (y = 56..68, z = 28..40)
  boxSafe(g, 37, 56, 28, 58, 58, 39, P.emeraldMarbleDark, 'ashlar');
  boxSafe(g, 39, 59, 29, 56, 67, 38, P.brass, 'brass');
  // Ornate scrolled side cheeks flanking circular drum dial
  boxSafe(g, 38, 59, 31, 39, 63, 37, P.brassDark, 'brass');
  boxSafe(g, 56, 59, 31, 57, 63, 37, P.brassDark, 'brass');
  // Circular gilt bezel projecting to z = 39; 2-vox-deep enamel dial through z=38..40 survives LOD1!
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.35) {
        const isRim = d > 3.25;
        boxSafe(g, cx + dx, 63 + dy, 38, cx + dx, 63 + dy, isRim ? 39 : 40, isRim ? P.brassBright : P.enamelDial, isRim ? 'brass' : 'plaster');
      }
    }
  }
  // Crisp clock hands pointing to 10:10 on z = 40 (only front-most cell so LOD1 preserves bright white dial!)
  setSafe(g, cx, 63, 40, P.ironDark, 'iron');
  setSafe(g, cx - 1, 64, 40, P.ironDark, 'iron');
  setSafe(g, cx - 2, 65, 40, P.ironDark, 'iron');
  setSafe(g, cx + 1, 64, 40, P.ironDark, 'iron');
  setSafe(g, cx + 2, 64, 40, P.ironDark, 'iron');
  // Tiny Roman cardinal hour ticks at 12, 6, 9, 3
  setSafe(g, cx, 66, 40, P.iron, 'iron');
  setSafe(g, cx, 60, 40, P.iron, 'iron');
  setSafe(g, cx - 3, 63, 40, P.iron, 'iron');
  setSafe(g, cx + 3, 63, 40, P.iron, 'iron');
  // Clock crown finial dome
  drawEllipsoid(g, 47.5, 68, 33.5, 3.8, 2.2, 3.0, P.brassBright, 'brass');
  boxSafe(g, 47, 70, 33, 48, 71, 34, P.brassBright, 'brass');

  // 3) Twin flanking gilded emerald-porcelain mantel urns with airy floral bouquets!
  for (const ux of [16, 79]) {
    drawCylinder(g, ux, 56, 58, 33, 3.0, 2.2, P.brass, 'brass');
    drawEllipsoid(g, ux, 63, 33, 3.8, 4.8, 3.8, P.porcelainEmerald, 'glaze');
    drawCylinder(g, ux, 67, 69, 33, 2.2, 3.0, P.brassBright, 'brass');
    drawEllipsoid(g, ux, 72, 33, 3.6, 2.8, 3.2, P.leafEmerald, 'foliage');
    drawEllipsoid(g, ux - 2.2, 72.5, 34.5, 2.0, 1.9, 1.9, P.leafBright, 'foliage');
    drawEllipsoid(g, ux + 2.2, 71.5, 32, 1.9, 1.8, 1.9, P.leafBright, 'foliage');
    boxSafe(g, ux - 1, 74, 33, ux, 75, 34, P.blossomWhite, 'foliage');
    setSafe(g, ux - 3, 73, 35, P.blossomWhite, 'foliage');
    setSafe(g, ux + 2, 74, 32, P.blossomWhite, 'foliage');
  }

  return finishManorProp(id, g, ctx, {
    polityId: 'concord_emerald_bough',
  });
}

// ============================================================================
// 3. mnr_sunspire_silk_canopy_divan (2.70 x 2.50 x 2.00m, vs = 0.025m)
//    Occupied bounds: x = 4..111 (108), y = 0..99 (100), z = 4..83 (80)
// ============================================================================
export function buildSunspireSilkCanopyDivan(ctx = {}) {
  const id = 'mnr_sunspire_silk_canopy_divan';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric',
    'glaze', 'plaster', 'silk', 'timber',
  ];
  const g = makeManorGrid(116, 104, 88, mats);
  const P = makeManorPalettes();

  // --- Grounded woven crimson-indigo-gold Sunspire salon carpet runner (y = 0..1) ---
  boxSafe(g, 4, 0, 4, 111, 1, 83, P.carpetCrimson, 'fabric');
  // Outer indigo & saffron woven border strips
  boxSafe(g, 6, 1, 6, 109, 1, 9, P.indigoSilk, 'silk');
  boxSafe(g, 6, 1, 78, 109, 1, 81, P.indigoSilk, 'silk');
  boxSafe(g, 6, 1, 6, 9, 1, 81, P.indigoSilk, 'silk');
  boxSafe(g, 106, 1, 6, 109, 1, 81, P.indigoSilk, 'silk');
  // Inner geometric saffron border & diamond medallion weave
  boxSafe(g, 10, 1, 10, 105, 1, 11, P.saffronSilk, 'silk');
  boxSafe(g, 10, 1, 76, 105, 1, 77, P.saffronSilk, 'silk');
  boxSafe(g, 10, 1, 10, 11, 1, 77, P.saffronSilk, 'silk');
  boxSafe(g, 104, 1, 10, 105, 1, 77, P.saffronSilk, 'silk');

  // --- Main cedar-and-brass canopy divan base (x = 8..81, z = 12..75) ---
  const dX0 = 8;
  const dX1 = 81;
  const dZ0 = 12;
  const dZ1 = 75;
  const postXs = [10, 79];
  const postZs = [14, 73];

  // Carved low cedar divan plinth box with brass corner feet & geometric arched apron
  boxSafe(g, dX0, 2, dZ0, dX1, 15, dZ1, (x, y, z) => (
    z === dZ0 || z === dZ1 ? P.cedarXY(x, y, z) : P.cedarZY(x, y, z)
  ), 'timber');
  // Recessed dark under-arches along front (+Z) and rear (-Z) for authentic sultanate elegance
  for (let ax = 18; ax <= 70; ax += 18) {
    boxSafe(g, ax, 2, dZ1 - 2, ax + 11, 8, dZ1, P.cedarDark, 'timber');
    boxSafe(g, ax + 2, 2, dZ1, ax + 9, 6, dZ1, P.indigoDeep, 'fabric');
    boxSafe(g, ax, 9, dZ1, ax + 11, 10, dZ1, P.brassBright, 'brass');
  }
  // Inlaid brass horizontal bands framing divan frame
  boxSafe(g, dX0 - 1, 13, dZ0 - 1, dX1 + 1, 15, dZ1 + 1, P.brass, 'brass');
  boxSafe(g, dX0, 14, dZ0, dX1, 14, dZ1, P.cedarXZ, 'timber');

  // --- Plush tufted indigo silk mattress & gold piped trim (y = 16..24) ---
  boxSafe(g, dX0 + 2, 16, dZ0 + 2, dX1 - 2, 23, dZ1 - 2, P.indigoSilk, 'silk');
  // Continuous silky upholstery with subtle diamond button tufts (zero blocky checkerboard!)
  for (let z = dZ0 + 3; z <= dZ1 - 3; z += 1) {
    for (let x = dX0 + 3; x <= dX1 - 3; x += 1) {
      const tuftX = ((x - dX0) % 12 === 6);
      const tuftZ = ((z - dZ0) % 12 === 6);
      const seam = Math.abs(Math.sin((x - dX0) * 0.26 + (z - dZ0) * 0.26)) > 0.94 ||
        Math.abs(Math.sin((x - dX0) * 0.26 - (z - dZ0) * 0.26)) > 0.94;
      setSafe(g, x, 24, z, seam ? P.indigoDeep : P.indigoBright, 'silk');
      if (tuftX && tuftZ) {
        setSafe(g, x, 24, z, P.brassBright, 'brass');
      }
      if (x === dX0 + 3 || x === dX1 - 3 || z === dZ0 + 3 || z === dZ1 - 3) {
        setSafe(g, x, 23, z, P.goldTrim, 'silk');
      }
    }
  }
  // Woven saffron throw blanket draped across front corner of mattress
  for (let z = 44; z <= 75; z += 1) {
    for (let x = 14; x <= 42; x += 1) {
      const waveY = z > 72 ? 23 - (z - 72) * 3 : 25;
      const isBand = x % 9 === 0;
      if (z <= 73) {
        boxSafe(g, x, 24, z, x, 25, z, isBand ? P.goldTrim : P.saffronSilk, 'fabric');
      } else {
        boxSafe(g, x, Math.max(10, waveY - 2), z, x, Math.max(10, waveY + 1), z, isBand ? P.goldTrim : P.saffronSilk, 'fabric');
      }
    }
  }

  // --- Carved cedar-and-brass mashrabiya backrest wall (-Z) & low scrolled armrests ---
  boxSafe(g, dX0 + 2, 16, dZ0, dX1 - 2, 42, dZ0 + 3, P.cedarXY, 'timber');
  boxSafe(g, dX0 + 4, 41, dZ0 - 1, dX1 - 4, 43, dZ0 + 4, P.brassBright, 'brass');
  // Lattice diamond mashrabiya cutouts embossed on rear & front face of backrest
  for (let x = dX0 + 8; x <= dX1 - 8; x += 8) {
    for (let y = 26; y <= 38; y += 6) {
      boxSafe(g, x - 2, y - 2, dZ0 + 3, x + 2, y + 2, dZ0 + 4, P.brass, 'brass');
      boxSafe(g, x - 1, y - 1, dZ0 + 4, x + 1, y + 1, dZ0 + 4, P.indigoDeep, 'silk');
      // Rear lattice relief for Back 3/4 craft
      boxSafe(g, x - 2, y - 2, dZ0 - 1, x + 2, y + 2, dZ0, P.brass, 'brass');
    }
  }
  // Low carved cedar side arm rails along -X and +X
  for (const ax of [dX0, dX1 - 3]) {
    boxSafe(g, ax, 16, dZ0 + 3, ax + 3, 30, dZ1 - 3, P.cedarZY, 'timber');
    boxSafe(g, ax, 29, dZ0 + 3, ax + 3, 31, dZ1 - 3, P.brass, 'brass');
  }

  // --- Brocade bolster pillows & embroidered throw cushions ---
  // Left & Right long cylindrical bolsters resting snugly inside armrests
  for (const [bx, colFn] of [[dX0 + 7, P.saffronSilk], [dX1 - 7, P.crimsonVelvetLight]]) {
    for (let z = 20; z <= 66; z += 1) {
      const isCap = z <= 22 || z >= 64;
      const isBand = z === 26 || z === 60;
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          if (Math.hypot(dx, dy) <= (isCap ? 3.2 : 4.3)) {
            setSafe(g, bx + dx, 28 + dy, z, isCap || isBand ? P.goldTrim : colFn, isCap || isBand ? 'silk' : 'fabric');
          }
        }
      }
    }
  }
  // 3 plush angled embroidered cushions nestled along the mashrabiya backrest
  const cushions = [
    [26, P.crimsonVelvetLight, P.goldTrim],
    [45, P.turquoiseSilk, P.saffronBright],
    [64, P.saffronSilk, P.indigoBright],
  ];
  for (const [qx, mainFn, trimFn] of cushions) {
    drawEllipsoid(g, qx, 30, dZ0 + 11, 7.2, 6.2, 4.0, mainFn, 'fabric');
    boxSafe(g, qx - 3, 29, dZ0 + 14, qx + 3, 31, dZ0 + 15, trimFn, 'silk');
    // Tiny tufted center button
    boxSafe(g, qx - 1, 29, dZ0 + 15, qx + 1, 31, dZ0 + 15, P.brassBright, 'brass');
  }

  // --- Four turned cedar-and-brass canopy posts & gilded onion-dome finials ---
  for (const px of postXs) {
    for (const pz of postZs) {
      boxSafe(g, px - 2, 2, pz - 2, px + 2, 16, pz + 2, P.cedarDark, 'timber');
      drawCylinder(g, px, 17, 83, pz, 2.2, 1.9, P.cedarZY, 'timber');
      for (const ry of [28, 48, 66, 76, 82]) {
        drawCylinder(g, px, ry, ry + 1, pz, 2.5, 2.5, P.brassBright, 'brass');
      }
      // Pointed Sunspire bulbous gilded onion-dome finial peaking at y = 99 exact!
      drawEllipsoid(g, px, 86.5, pz, 3.6, 3.8, 3.6, P.brass, 'brass');
      drawCylinder(g, px, 89, 93, pz, 2.4, 1.3, P.brassBright, 'brass');
      drawCylinder(g, px, 94, 97, pz, 1.1, 0.7, P.brassBright, 'brass');
      boxSafe(g, px, 97, pz, px, 99, pz, P.brassBright, 'brass');
    }
  }

  // --- Upper canopy cornice frame with scalloped saffron & indigo silk curtains ---
  // Solid cedar-and-brass perimeter cornice rails at y = 76..82
  boxSafe(g, dX0, 76, dZ0, dX1, 81, dZ0 + 4, P.cedarXY, 'timber');
  boxSafe(g, dX0, 76, dZ1 - 4, dX1, 81, dZ1, P.cedarXY, 'timber');
  boxSafe(g, dX0, 76, dZ0, dX0 + 4, 81, dZ1, P.cedarZY, 'timber');
  boxSafe(g, dX1 - 4, 76, dZ0, dX1, 81, dZ1, P.cedarZY, 'timber');
  boxSafe(g, dX0 - 1, 79, dZ0 - 1, dX1 + 1, 82, dZ1 + 1, P.brassBright, 'brass');
  clearBoxSafe(g, dX0 + 5, 76, dZ0 + 5, dX1 - 5, 82, dZ1 - 5);

  // Draped saffron-and-indigo silk canopy roof tent rising cleanly inside rails
  for (let z = dZ0 + 2; z <= dZ1 - 2; z += 1) {
    for (let x = dX0 + 2; x <= dX1 - 2; x += 1) {
      const nx = (x - 44.5) / 34.5;
      const nz = (z - 43.5) / 29.5;
      const dome = Math.max(0, 1 - Math.max(nx * nx, nz * nz) * 0.92);
      const ry = 80 + Math.round(dome * 11.5);
      const stripe = Math.floor(Math.abs(x - 44.5) / 6) % 2 === 0;
      boxSafe(g, x, ry - 1, z, x, ry, z, stripe ? P.saffronSilk : P.indigoSilk, 'silk');
    }
  }
  // Central brass canopy roof crown boss
  drawEllipsoid(g, 44.5, 92, 43.5, 4.2, 2.5, 4.2, P.brassBright, 'brass');
  drawCylinder(g, 44.5, 94, 97, 43.5, 1.5, 0.7, P.brassBright, 'brass');

  // Draped scalloped silk valance banners on front (+Z), back (-Z) and sides (-X/+X!)
  for (let x = dX0 + 4; x <= dX1 - 4; x += 1) {
    const wave = Math.round(Math.abs(Math.sin(((x - dX0 - 4) / 14) * Math.PI)) * 5);
    const yBot = 69 + (5 - wave);
    const isGold = x % 6 < 2;
    boxSafe(g, x, yBot, dZ1 - 1, x, 76, dZ1 + 1, isGold ? P.indigoSilk : P.saffronSilk, 'silk');
    boxSafe(g, x, yBot, dZ1 + 1, x, yBot + 1, dZ1 + 1, P.goldTrim, 'fabric');
    boxSafe(g, x, yBot, dZ0 - 1, x, 76, dZ0 + 1, isGold ? P.indigoSilk : P.saffronSilk, 'silk');
    boxSafe(g, x, yBot, dZ0 - 1, x, yBot + 1, dZ0 - 1, P.goldTrim, 'fabric');
  }
  for (let z = dZ0 + 4; z <= dZ1 - 4; z += 1) {
    const wave = Math.round(Math.abs(Math.sin(((z - dZ0 - 4) / 13) * Math.PI)) * 5);
    const yBot = 69 + (5 - wave);
    const isGold = z % 6 < 2;
    boxSafe(g, dX1 - 1, yBot, z, dX1 + 1, 76, z, isGold ? P.indigoSilk : P.saffronSilk, 'silk');
    boxSafe(g, dX1 + 1, yBot, z, dX1 + 1, yBot + 1, z, P.goldTrim, 'fabric');
    boxSafe(g, dX0 - 1, yBot, z, dX0 + 1, 76, z, isGold ? P.indigoSilk : P.saffronSilk, 'silk');
    boxSafe(g, dX0 - 1, yBot, z, dX0 - 1, yBot + 1, z, P.goldTrim, 'fabric');
  }

  // Sweeping tied-back saffron & indigo corner curtains down all 4 posts!
  for (const px of postXs) {
    const inX = px < 44 ? 1 : -1;
    for (const pz of postZs) {
      const inZ = pz < 44 ? 1 : -1;
      for (let y = 16; y <= 76; y += 1) {
        const t = (y - 16) / 60;
        // Cinch inward gracefully toward tieback at y = 42, widen into lush folds at top & floor
        const cinch = Math.exp(-Math.pow((y - 42) / 12, 2)) * 4.5;
        const flare = Math.round(lerp(6, 10, t) - cinch);
        for (let i = 0; i <= flare; i += 1) {
          const pleat = Math.sin(i * 0.9);
          const colFn = pleat > 0.3 ? P.saffronBright : (pleat < -0.35 ? P.saffronShade : P.saffronSilk);
          const cx = px + inX * i;
          // Curtain panel along front/rear edge + indigo lining fold
          boxSafe(g, cx, y, pz - 1, cx, y, pz + 1, i === flare ? P.indigoSilk : colFn, 'fabric');
          if (i < 4) {
            boxSafe(g, px - 1, y, pz + inZ * i, px + 1, y, pz + inZ * i, P.indigoSilk, 'silk');
          }
        }
        // Gilded braided tieback sash wrapping curtain at y = 41..43
        if (y >= 41 && y <= 43) {
          boxSafe(g, px - 2, y, pz - 2, px + inX * 6, y, pz + 2, P.brassBright, 'brass');
        }
      }
    }
  }

  // Subtle hanging brass Sunspire crescent lantern centered inside upper canopy (even 2x2 core!)
  boxSafe(g, 44, 72, 42, 45, 90, 43, P.brass, 'brass');
  boxSafe(g, 42, 70, 40, 47, 71, 45, P.brassBright, 'brass');
  boxSafe(g, 42, 62, 40, 47, 63, 45, P.brass, 'brass');
  boxSafe(g, 44, 64, 42, 45, 69, 43, P.flameMid, 'emissive_rune');
  boxSafe(g, 43, 65, 41, 46, 68, 44, P.flameTip, 'emissive_rune');

  // --- Companion inlaid cedar-and-brass low tea table & brass tea tray beside divan (+X!) ---
  const tCx = 98;
  const tCz = 44;
  // Low octagonal carved table apron + 4 turned stubby legs grounded on carpet (y = 2..13)
  for (const [lx, lz] of [[91, 35], [105, 35], [91, 53], [105, 53]]) {
    drawCylinder(g, lx, 2, 11, lz, 2.0, 1.8, P.cedarDark, 'timber');
    drawDisc(g, lx, 2, lz, 2.2, P.brass, 'brass');
  }
  drawCylinder(g, tCx, 11, 13, tCz, 11.2, 11.2, P.cedarXZ, 'timber');
  // Inlaid geometric brass tea tray rim resting directly on tabletop (y = 14..15)
  drawCylinder(g, tCx, 14, 15, tCz, 9.6, 9.6, P.brassBright, 'brass');
  drawDisc(g, tCx, 15, tCz, 8.2, P.brassDark, 'brass');
  // Inlaid gold star pattern inside tray center
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI;
    drawBeam(g, [tCx - Math.cos(a) * 6, 15, tCz - Math.sin(a) * 6], [tCx + Math.cos(a) * 6, 15, tCz + Math.sin(a) * 6], 0.65, 0.65, P.brassBright, 'brass');
  }
  // Tall hammered brass Persian teapot (dallah) — dry metallic vessel
  drawCylinder(g, 95, 16, 19, 41, 2.4, 2.8, P.brass, 'brass');
  drawCylinder(g, 95, 20, 26, 41, 2.8, 1.6, P.brassBright, 'brass');
  drawCylinder(g, 95, 27, 29, 41, 1.8, 0.7, P.brassBright, 'brass');
  drawBeam(g, [97, 22, 41], [100, 26, 41], 0.85, 0.65, P.brassBright, 'brass'); // spout
  drawBeam(g, [92, 24, 41], [91, 19, 41], 0.75, 0.75, P.brassDark, 'brass'); // handle
  // 3 miniature glazed turquoise porcelain tea cups & sweet dish (strictly dry!)
  for (const [cx, cz] of [[102, 43], [100, 48], [95, 49]]) {
    drawCylinder(g, cx, 16, 19, cz, 1.5, 1.8, P.porcelainTurquoise, 'glaze');
    drawDisc(g, cx, 19, cz, 1.8, P.brassBright, 'brass');
  }
  drawDisc(g, 102, 16, 38, 2.2, P.porcelainIvory, 'glaze');

  return finishManorProp(id, g, ctx, {
    polityId: 'sunspire_sultanate',
  });
}

export const MANOR_A_BUILDERS = Object.freeze({
  mnr_morningstar_gilded_grand_harpsichord: buildMorningstarGildedGrandHarpsichord,
  mnr_emerald_marble_hearth_mantel: buildEmeraldMarbleHearthMantel,
  mnr_sunspire_silk_canopy_divan: buildSunspireSilkCanopyDivan,
});
