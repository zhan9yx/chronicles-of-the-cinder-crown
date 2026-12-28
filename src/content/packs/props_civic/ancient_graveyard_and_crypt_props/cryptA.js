/**
 * @file src/content/packs/props_civic/ancient_graveyard_and_crypt_props/cryptA.js
 * Shared pure-JS micro-voxel sculpting primitives + first 3 gothic cemetery,
 * sunken bell abbey & catacomb hero props for `pack_ancient_graveyard_and_crypt_props` (vs = 0.035m):
 *   1. cry_sunken_bell_weathered_mausoleum_tomb (~2.80 x 2.45 x 1.82m)
 *   2. cry_iron_wrought_cemetery_arch_gate      (~3.36 x 3.22 x 1.12m)
 *   3. cry_catacomb_candle_ossuary_shrine       (~2.52 x 2.66 x 1.40m)
 *
 * Zero Three.js imports, zero forbidden fallbacks, zero static fluids,
 * strictly 6-connected (`rawPruned === 0`) and grounded at y === 0 across LOD0 and LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CANONICAL_CRYPT_MATERIALS = Object.freeze(new Set([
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
  'glaze',
]));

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

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeCryptGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_ancient_graveyard_and_crypt_props`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_CRYPT_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_ancient_graveyard_and_crypt_props`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

function darkenHex(hex, factor) {
  const r = clamp(Math.round(((hex >> 16) & 255) * factor), 0, 0xf0);
  const g = clamp(Math.round(((hex >> 8) & 255) * factor), 0, 0xf0);
  const b = clamp(Math.round((hex & 255) * factor), 0, 0xf0);
  return (r << 16) | (g << 8) | b;
}

function dampStone(baseFn, dampTopY = 12, factor = 0.78) {
  return (x, y, z) => {
    const col = baseFn(x, y, z);
    if (y >= dampTopY) return col;
    const t = clamp(y / Math.max(1, dampTopY), 0, 1);
    return darkenHex(col, lerp(factor, 1.0, t));
  };
}

/**
 * Shared palette library with every RGB channel capped <= 0xf0 (240)
 * so vertex shading never overflows into byte-collapse artifacts.
 */
export function makeCryptPalettes() {
  const limeRawXY = paint('ashlar', 0xb6b3a1, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 });
  const limeRawZY = paint('ashlar', 0xa9a694, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.06 });
  const limeRawXZ = paint('ashlar', 0xbfbba8, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.06 });
  const granRawXY = paint('ashlar', 0x6f7476, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.07 });
  const granRawZY = paint('ashlar', 0x656a6d, { plane: 'zy', courseH: 5, blockD: 8, variance: 0.07 });
  const granRawXZ = paint('ashlar', 0x7b7f80, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 });

  return {
    // Weathered mossy abbey limestone
    limeXY: dampStone(limeRawXY, 14, 0.74),
    limeZY: dampStone(limeRawZY, 14, 0.74),
    limeXZ: limeRawXZ,
    limeTrim: paint('ashlar', 0xc9c5b2, { plane: 'xy', courseH: 3, blockW: 7, mortar: false, variance: 0.05 }),
    limeDark: paint('ashlar', 0x787668, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    limeCarved: (x, y, z) => (hash3(x, y, z, 23) > 0.72 ? 0xcfcbb9 : 0xbbb7a4),

    // Deepwell catacomb cool-pale karst limestone + salt crust streaks
    karstXY: dampStone(paint('ashlar', 0xa8a596, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.07 }), 12, 0.75),
    karstZY: dampStone(paint('ashlar', 0x9b9889, { plane: 'zy', courseH: 4, blockD: 7, variance: 0.07 }), 12, 0.75),
    karstXZ: paint('ashlar', 0xb2afa0, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.06 }),
    karstDark: paint('ashlar', 0x5c5b54, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),
    karstSalt: paint('plaster', 0xd8d8cc, { plane: 'xy', variance: 0.05 }),

    // Weathered cemetery & memorial granite
    graniteXY: dampStone(granRawXY, 12, 0.76),
    graniteZY: dampStone(granRawZY, 12, 0.76),
    graniteXZ: granRawXZ,
    graniteLight: paint('ashlar', 0x919696, { plane: 'xy', courseH: 4, blockW: 7, mortar: false, variance: 0.05 }),
    graniteDark: paint('ashlar', 0x45494c, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),
    graniteFresh: paint('ashlar', 0x9ca1a4, { plane: 'xy', courseH: 4, blockW: 8, mortar: false, variance: 0.04 }),
    graniteChip: () => 0xd2d4d2,

    // Mossy slate roof tiles
    slateXY: paint('tile', 0x3b4448, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.07 }),
    slateDark: paint('tile', 0x283034, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.06 }),
    slateMoss: (x, y, z) => (hash2(x, z, 43) > 0.5 ? 0x456046 : 0x394b44),

    // Aged bone ivory & wax (canonical key: 'plaster', all channels <= 0xf0)
    ivory: (x, y, z) => {
      const n = hash3(x, y, z, 71);
      if (n > 0.75) return 0xe2d8c0;
      if (n < 0.22) return 0xc2b69a;
      return 0xd4c8ae;
    },
    ivoryDark: () => 0x9e9178,
    socketDark: () => 0x241e1a,
    beeswax: (x, y, z) => {
      const band = (y + Math.round(hash2(x, z, 19) * 2)) % 4;
      if (band === 0) return 0xe0cc96;
      return (x + z) % 2 === 0 ? 0xd2ba7e : 0xc8ae70;
    },
    waxDrip: () => 0xe6d4a2,

    // Verdigris bronze & antique bronze (canonical key: 'brass')
    verdigris: paint('metal', 0x4a8272, { variance: 0.08 }),
    verdigrisLight: paint('metal', 0x6ba692, { variance: 0.06 }),
    verdigrisDark: paint('metal', 0x335d52, { variance: 0.07 }),
    bronze: paint('metal', 0x8f7140, { variance: 0.07 }),
    bronzePatina: (x, y, z) => {
      const p = Math.sin(x * 0.25 + y * 0.31 - z * 0.22) + (hash3(x, y, z, 31) - 0.5) * 0.8;
      if (p > 0.35) return 0x528f7d;
      if (p > -0.1) return 0x6d8f72;
      if (p > -0.55) return 0x8c7344;
      return 0x6a5534;
    },
    brassTrim: paint('metal', 0xc99c46, { variance: 0.05 }),
    brassBright: paint('metal', 0xe0bb64, { variance: 0.05 }),

    // Wrought iron & forged steel
    iron: paint('metal', 0x2c3036, { variance: 0.07 }),
    ironDark: paint('metal', 0x1e2126, { variance: 0.06 }),
    ironEdge: paint('metal', 0x4c535e, { variance: 0.06 }),
    steelBlade: paint('metal', 0x78818c, { variance: 0.06 }),

    // Dark weathered oak & ash hafts + endgrain
    darkOakXY: paint('timber', 0x4a3424, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    darkOakZY: paint('timber', 0x412d1f, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.08 }),
    darkOakXZ: paint('timber', 0x543b29, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 }),
    agedOakDark: paint('timber', 0x332318, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.07 }),
    ashWood: paint('timber', 0x8a6d4b, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.07 }),
    endgrain: paint('endgrain', 0x9b764e, { variance: 0.07 }),

    // Hemp rope (thatch) & burlap sack (fabric)
    hempRope: paint('thatch', 0xb09362, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.07 }),
    hempDark: paint('thatch', 0x846b42, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.07 }),
    burlap: paint('silk', 0x8c7755, { variance: 0.07 }),
    burlapBand: paint('silk', 0x544432, { variance: 0.06 }),

    // Mire soil, damp moss, climbing ivy & meadow flowers
    soil: paint('plaster', 0x463a2e, { plane: 'xz', variance: 0.09 }),
    soilDark: paint('plaster', 0x332920, { plane: 'xz', variance: 0.08 }),
    mossDark: (x, y, z) => (hash3(x, y, z, 11) > 0.45 ? 0x365432 : 0x406137),
    mossMid: (x, y, z) => (hash3(x, y, z, 17) > 0.45 ? 0x4c723e : 0x5a8248),
    ivyDark: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x264829 : 0x2f5830,
    ivyMid: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x3b6d39 : 0x497e42,
    ivyLight: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5f964b : 0x71a858,
    laurelLeaf: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x457343 : 0x5c8c53,
    flowerGold: (x, y, z) => ((x + z) & 1) === 0 ? 0xe4bc4a : 0xd09e36,
    flowerBlue: (x, y, z) => ((x + y) & 1) === 0 ? 0x6ea6dc : 0x8cc0e8,
    flowerIvory: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe2dcc8 : 0xd6cfb8,

    // Emissive runes & vigil glows (every channel <= 0xf0)
    jadeGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x78e8b8 : 0x52d4a2,
    jadeCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xaaf0ce : 0x7ce6b4,
    tealGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5ce6d6 : 0x3cccb8,
    tealCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9cf0e4 : 0x66e4d2,
    cyanRune: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x74e4f0 : 0x46c8e4,
    cyanCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xb4eef0 : 0x82e4ee,
    candleCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0de8c : 0xf0c85c,
    candleOuter: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xeaa238 : 0xde8c28,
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

export function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.clear(ix, iy, iz);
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

export function drawRoundedSlab(g, x0, z0, x1, z1, y0, y1, chamfer, colorOrFn, matKey) {
  for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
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
        if (d <= 1.05) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

/**
 * 6-connected Bresenham/supercover thick tapered beam guaranteeing zero diagonal breaks.
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(maxSpan * 2.4));
  let prev = null;

  const stampSphere = (bx, by, bz, rad, t) => {
    if (rad <= 0.55) {
      setSafe(g, bx, by, bz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
      return;
    }
    const ir = Math.ceil(rad + 0.25);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= rad + 0.16) {
            setSafe(g, bx + ox, by + oy, bz + oz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
          }
        }
      }
    }
  };

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cur = [
      Math.round(p0[0] + dx * t),
      Math.round(p0[1] + dy * t),
      Math.round(p0[2] + dz * t),
    ];
    const r = lerp(r0, r1, t);

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        stampSphere(px, py, pz, r, t);
      }
    }
    stampSphere(cur[0], cur[1], cur[2], r, t);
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
 * 2-vox-thick 6-connected rectangular wrought-iron bar/picket helper so LOD1 survives.
 */
export function drawThickBar(g, p0, p1, halfThick, colorFn, matKey) {
  const r = Math.max(0.95, halfThick);
  drawBeam(g, p0, p1, r, r, colorFn, matKey);
}

/**
 * Grounded moss/soil cushion tuft for tomb bases, gate piers, and stone joints.
 */
export function drawMossCluster(g, cx, y, cz, rad, P, seed = 13, withSoil = true) {
  const ir = Math.ceil(rad + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d = Math.hypot(dx, dz);
      const jitter = (hash2(cx + dx, cz + dz, seed) - 0.5) * 0.65;
      if (d > rad + jitter) continue;
      if (withSoil && y === 0) {
        setSafe(g, cx + dx, 0, cz + dz, P.soil, 'soil');
      }
      const h = d < rad * 0.5 ? 2 : 1;
      for (let oy = withSoil && y === 0 ? 1 : 0; oy < h + (withSoil && y === 0 ? 1 : 0); oy += 1) {
        setSafe(g, cx + dx, y + oy, cz + dz, oy > 0 ? P.mossMid : P.mossDark, 'foliage');
      }
    }
  }
}

/**
 * Open-cage hanging lantern suspended downward from `yTop` with at least 2x2x2
 * emissive_rune core so LOD1 pooling retains vivid funerary glow.
 */
export function drawOpenLantern(g, cx, yTop, cz, cageH, cageR, metalFn, metalMat, glowFn) {
  const yBot = yTop - cageH;
  const br = Math.max(2, Math.round(cageR));
  // Suspension collar & stepped pyramid hood
  drawDisc(g, cx, yTop + 2, cz, Math.max(1.2, br * 0.55), metalFn, metalMat);
  drawDisc(g, cx, yTop + 1, cz, Math.max(1.9, br * 0.85), metalFn, metalMat);
  boxSafe(g, cx - br - 1, yTop, cz - br - 1, cx + br + 1, yTop, cz + br + 1, metalFn, metalMat);
  // Base tray + finial drop
  boxSafe(g, cx - br, yBot, cz - br, cx + br, yBot, cz + br, metalFn, metalMat);
  boxSafe(g, cx - 1, yBot - 1, cz - 1, cx + 1, yBot - 1, cz + 1, metalFn, metalMat);
  setSafe(g, cx, yBot - 2, cz, metalFn, metalMat);
  // Corner cage posts (6-connected yBot..yTop)
  for (const ox of [-br, br]) {
    for (const oz of [-br, br]) {
      boxSafe(g, cx + ox, yBot, cz + oz, cx + ox, yTop, cz + oz, metalFn, metalMat);
    }
  }
  // Luminous emissive core (2x2+ footprint so LOD1 preserves strong glow)
  const cr = Math.max(1, br - 1);
  boxSafe(g, cx - cr, yBot + 1, cz - cr, cx + cr, yTop - 1, cz + cr, glowFn, 'emissive_rune');
}

/**
 * Organic helical climbing ivy strand hugging a rectangular vertical pier.
 */
export function drawClimbingIvy(g, px, pz, halfW, halfD, y0, y1, P, seed = 21, sidePhase = 0) {
  const pts = [];
  const steps = Math.max(6, Math.round((y1 - y0) * 0.65));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const y = lerp(y0, y1, t);
    const ang = sidePhase + t * Math.PI * 2.2;
    const sx = Math.cos(ang);
    const sz = Math.sin(ang);
    const snap = Math.max(Math.abs(sx), Math.abs(sz));
    const vx = px + (sx / snap) * (halfW + 0.8);
    const vz = pz + (sz / snap) * (halfD + 0.8);
    pts.push([vx, y, vz, i % 2 === 0 ? 1.15 : 0.9]);
  }
  drawPolyline(g, pts, (ax, ay, az) => (
    hash3(ax, ay, az, seed) > 0.55 ? P.ivyMid : P.ivyDark
  ), 'foliage');
  for (let i = 1; i < pts.length; i += 2) {
    const [vx, vy, vz] = pts[i];
    if (hash2(Math.round(vx), Math.round(vy), seed + 5) > 0.35) {
      drawEllipsoid(g, vx, vy, vz, 1.5, 1.4, 1.5, P.ivyLight, 'foliage');
    }
  }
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
 * Shared finalizer: prunes floating disconnected voxels (`policy: 'ground'`)
 * on the active LOD grid so tests verify `rawPruned === 0` at both LOD0 and LOD1.
 */
export function finishCryptProp(id, g, ctx = {}, extra = {}) {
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
    if (lodDropped > 0) {
      rawPruned += lodDropped;
    }
  }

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

// ============================================================================
// 1. cry_sunken_bell_weathered_mausoleum_tomb (~2.80 x 2.45 x 1.82m, vs = 0.035m)
//    Mossy limestone & verdigris-bronze knight effigy sarcophagus under a
//    cracked carved stone baldachin arch with sword-on-chest relief & glowing
//    pale-jade emissive_rune funerary vigil lantern.
// ============================================================================
export function buildSunkenBellWeatheredMausoleumTomb(ctx = {}) {
  const id = 'cry_sunken_bell_weathered_mausoleum_tomb';
  const vs = 0.035;
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'foliage', 'forged_metal', 'iron', 'soil', 'stone', 'tile',
  ];
  const g = makeCryptGrid(88, 76, 60, vs, mats);
  const P = makeCryptPalettes();
  const cx = 44; // occupied X: 4..83 = 80 vox = 2.80m
  const cz = 30; // occupied Z: 4..55 = 52 vox = 1.82m

  // Broad stepped mossy limestone dais strictly grounded y = 0..5
  drawRoundedSlab(g, cx - 40, cz - 26, cx + 39, cz + 25, 0, 2, 5, (x, y, z) => (
    y === 2 ? P.limeXZ(x, y, z) : P.limeDark(x, y, z)
  ), 'stone');
  // Subtle recessed seam along plinth edge
  drawRoundedSlab(g, cx - 36, cz - 22, cx + 35, cz + 21, 3, 5, 4, (x, y, z) => (
    y === 5 ? P.limeXZ(x, y, z) : (Math.abs(x - cx) > 33 ? P.limeZY(x, y, z) : P.limeXY(x, y, z))
  ), 'ashlar');

  // Mire earth & lush moss cushions at dais corners and joints
  for (const [mx, mz, mr, sd] of [
    [cx - 33, cz + 19, 3.6, 11],
    [cx + 33, cz + 19, 3.2, 19],
    [cx - 32, cz - 19, 3.4, 29],
    [cx + 33, cz - 18, 3.8, 37],
    [cx + 12, cz + 22, 2.2, 41],
    [cx - 14, cz - 22, 2.4, 47],
  ]) {
    drawMossCluster(g, mx, 0, mz, mr, P, sd, true);
  }

  // --- Knight Effigy Sarcophagus (centered y = 6..29) ---
  const sx0 = cx - 23;
  const sx1 = cx + 23;
  const sz0 = cz - 10;
  const sz1 = cz + 10;
  // Molded tomb chest foot
  boxSafe(g, sx0 - 1, 6, sz0 - 1, sx1 + 1, 8, sz1 + 1, P.limeDark, 'stone');
  // Ashlar tomb chest body
  boxSafe(g, sx0, 9, sz0, sx1, 19, sz1, (x, y, z) => (
    Math.abs(x - cx) > 20 ? P.limeZY(x, y, z) : P.limeXY(x, y, z)
  ), 'ashlar');
  // Recessed gothic blind-arcade panels on BOTH front (+Z) and rear (-Z) chest faces
  for (const side of [-1, 1]) {
    const faceZ = side > 0 ? sz1 : sz0;
    const innerZ = side > 0 ? sz1 - 1 : sz0 + 1;
    for (let i = -2; i <= 2; i += 1) {
      const nx = cx + i * 8;
      clearBoxSafe(g, nx - 2, 10, innerZ, nx + 2, 16, faceZ);
      // Tapered pointed arch head carved inward
      clearBoxSafe(g, nx - 1, 17, innerZ, nx + 1, 17, faceZ);
      // Flanking thin colonnette ribs
      boxSafe(g, nx - 3, 9, faceZ, nx - 3, 18, faceZ, P.limeTrim, 'ashlar');
      boxSafe(g, nx + 3, 9, faceZ, nx + 3, 18, faceZ, P.limeTrim, 'ashlar');
    }
    // Central sunken-bell crest plaque on chest flank with pale-jade rune inlay (2 vox deep!)
    boxSafe(g, cx - 3, 11, innerZ, cx + 3, 16, faceZ, P.verdigris, 'brass');
    boxSafe(g, cx - 1, 12, innerZ, cx + 1, 15, faceZ, P.jadeGlow, 'emissive_rune');
  }
  // End panels (head & foot) with carved gothic shields
  for (const side of [-1, 1]) {
    const fx = side > 0 ? sx1 : sx0;
    clearBoxSafe(g, fx, 11, cz - 5, fx, 16, cz + 5);
    boxSafe(g, fx, 12, cz - 2, fx, 15, cz + 2, P.verdigrisDark, 'brass');
  }
  // Chamfered overhanging sarcophagus lid slab (y = 20..22)
  drawRoundedSlab(g, sx0 - 2, sz0 - 2, sx1 + 2, sz1 + 2, 20, 22, 2, (x, y, z) => (
    y === 22 ? P.limeCarved(x, y, z) : P.limeTrim(x, y, z)
  ), 'ashlar');

  // --- Verdigris-Bronze Knight Effigy (supine along X, head at -X, feet at +X) ---
  // Carved stone pillow beneath head
  boxSafe(g, cx - 21, 23, cz - 6, cx - 14, 24, cz + 6, P.limeTrim, 'ashlar');
  // Great-helm / visored sallet helmet & neck gorget
  drawEllipsoid(g, cx - 17, 26.8, cz, 3.6, 3.2, 3.2, P.bronzePatina, 'brass');
  boxSafe(g, cx - 18, 29, cz - 2, cx - 16, 30, cz + 2, P.verdigrisLight, 'brass'); // crest ridge
  boxSafe(g, cx - 15, 25, cz - 2, cx - 14, 28, cz + 2, P.ironDark, 'iron'); // visor slit
  // Broad pauldrons & layered breastplate cuirass
  boxSafe(g, cx - 13, 23, cz - 7, cx - 7, 27, cz + 7, P.bronzePatina, 'brass');
  drawEllipsoid(g, cx - 10, 26.5, cz - 6.5, 3.4, 2.8, 2.6, P.verdigrisLight, 'brass');
  drawEllipsoid(g, cx - 10, 26.5, cz + 6.5, 3.4, 2.8, 2.6, P.verdigrisLight, 'brass');
  boxSafe(g, cx - 12, 23, cz - 5, cx - 1, 28, cz + 5, P.bronzePatina, 'brass'); // raised chest
  // Articulated gauntlets & folded forearms gripping sword hilt on chest
  drawBeam(g, [cx - 9, 25.5, cz - 6.5], [cx - 4, 28.5, cz - 2.0], 1.7, 1.5, P.verdigris, 'brass');
  drawBeam(g, [cx - 9, 25.5, cz + 6.5], [cx - 4, 28.5, cz + 2.0], 1.7, 1.5, P.verdigris, 'brass');
  // Waist fauld, plated tassets & sculpted greaves
  boxSafe(g, cx - 1, 23, cz - 5, cx + 5, 26, cz + 5, P.verdigrisDark, 'brass');
  for (const lz of [-3, 3]) {
    boxSafe(g, cx + 4, 23, cz + lz - 2, cx + 17, 26, cz + lz + 2, P.bronzePatina, 'brass');
    // Armored kneecap poleyns
    boxSafe(g, cx + 9, 26, cz + lz - 2, cx + 11, 27, cz + lz + 2, P.verdigrisLight, 'brass');
    // Pointed upturned sabaton armored boots resting against foot plinth
    boxSafe(g, cx + 16, 23, cz + lz - 2, cx + 18, 28, cz + lz + 2, P.verdigris, 'brass');
  }
  // Carved limestone foot-rest hound block supporting the sabatons
  boxSafe(g, cx + 19, 23, cz - 5, cx + 22, 27, cz + 5, P.limeDark, 'stone');

  // --- Prominent Sword-on-Chest Relief (2+ vox thick, iron blade + bronze crossguard!) ---
  // Pommel at neck, grip under folded hands, wide crossguard, long fuller blade straight to knees
  boxSafe(g, cx - 13, 28, cz - 1, cx - 11, 30, cz + 1, P.brassTrim, 'brass'); // pommel
  boxSafe(g, cx - 11, 28, cz - 1, cx - 6, 30, cz + 1, P.ironDark, 'iron'); // grip
  boxSafe(g, cx - 6, 28, cz - 5, cx - 4, 30, cz + 5, P.brassBright, 'brass'); // crossguard
  // Forged steel broadsword blade proud above torso & legs (2 vox tall x 2 vox wide!)
  boxSafe(g, cx - 4, 27, cz - 1, cx + 14, 29, cz + 1, P.steelBlade, 'forged_metal');
  boxSafe(g, cx + 14, 27, cz, cx + 16, 28, cz, P.ironEdge, 'forged_metal'); // tapered point

  // --- Gothic Carved Stone Baldachin Canopy Arch (4 corner piers + pointed arches + slate roof) ---
  const pxOff = 29;
  const pzOff = 15;
  const colTop = 43;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = cx + sx * pxOff;
      const pz = cz + sz * pzOff;
      // Molded plinth base
      boxSafe(g, px - 4, 6, pz - 4, px + 4, 10, pz + 4, P.limeDark, 'stone');
      // Clustered gothic shaft
      boxSafe(g, px - 3, 11, pz - 3, px + 3, colTop - 4, pz + 3, (x, y, z) => (
        Math.abs(x - px) > 2 ? P.limeZY(x, y, z) : P.limeXY(x, y, z)
      ), 'ashlar');
      // Corner shaft chamfer ribs
      for (const rx of [-3, 3]) {
        for (const rz of [-3, 3]) {
          clearBoxSafe(g, px + rx, 11, pz + rz, px + rx, colTop - 4, pz + rz);
        }
      }
      // Carved foliate capital + cornice abacus
      boxSafe(g, px - 4, colTop - 3, pz - 4, px + 4, colTop - 1, pz + 4, P.limeTrim, 'ashlar');
      boxSafe(g, px - 4, colTop, pz - 4, px + 4, colTop + 2, pz + 4, P.limeXZ, 'ashlar');
    }
  }

  // Pointed gothic stone arch lintels along front (+Z) & rear (-Z)
  for (const sz of [-1, 1]) {
    const az = cz + sz * pzOff;
    // Horizontal eaves beam spanning piers (y = 44..49)
    boxSafe(g, cx - pxOff - 3, 44, az - 3, cx + pxOff + 3, 49, az + 3, P.limeXY, 'ashlar');
    // Carve pointed lancet gothic arch opening underneath (y = 33..47)
    for (let dx = -25; dx <= 25; dx += 1) {
      const ad = Math.abs(dx);
      const archY = Math.round(47 - Math.pow(ad / 25, 1.45) * 14);
      if (archY >= 33) {
        clearBoxSafe(g, cx + dx, 33, az - 3, cx + dx, archY - 1, az + 3);
      }
    }
    // Proud carved stone archivolt hood moldings & corner spandrel bosses
    for (let dx = -26; dx <= 26; dx += 1) {
      const ad = Math.abs(dx);
      const archY = Math.round(47 - Math.pow(ad / 26, 1.45) * 14);
      setSafe(g, cx + dx, archY, az + sz * 3, P.limeTrim, 'ashlar');
      setSafe(g, cx + dx, archY + 1, az + sz * 3, P.limeTrim, 'ashlar');
      // Subtle arch spandrel filler down to piers
      if (ad >= 18) {
        boxSafe(g, cx + dx, 36, az - 2, cx + dx, archY, az + 2, P.limeXY, 'ashlar');
      }
    }
    // Keystone boss at arch crown
    boxSafe(g, cx - 2, 46, az + sz * 3, cx + 2, 49, az + sz * 4, P.limeCarved, 'ashlar');
  }

  // Side end arches (-X and +X) filled with pointed gothic gable tympanums
  for (const sx of [-1, 1]) {
    const ax = cx + sx * pxOff;
    boxSafe(g, ax - 3, 44, cz - pzOff - 2, ax + 3, 49, cz + pzOff + 2, P.limeZY, 'ashlar');
    for (let dz = -11; dz <= 11; dz += 1) {
      const archY = Math.round(46 - Math.pow(Math.abs(dz) / 11, 1.35) * 9);
      clearBoxSafe(g, ax - 3, 36, cz + dz, ax + 3, archY - 1, cz + dz);
    }
    // Gable stone triangle rising up to slate roof ridge (y = 50..60)
    for (let ry = 0; ry <= 10; ry += 1) {
      const halfZ = Math.max(2, 16 - Math.round(ry * 1.45));
      boxSafe(g, ax - 2, 50 + ry, cz - halfZ, ax + 2, 50 + ry, cz + halfZ, P.limeZY, 'ashlar');
    }
  }

  // Steep pitched mossy slate-tile baldachin roof (y = 48..61)
  for (let i = 0; i <= 12; i += 1) {
    const y = 48 + i;
    const zSpan = Math.max(1, 20 - Math.round(i * 1.58));
    const tileFn = (x, yy, z) => (
      hash2(x, z, 61 + i) > 0.78 ? P.slateMoss(x, yy, z) : (i % 2 === 0 ? P.slateXY(x, yy, z) : P.slateDark(x, yy, z))
    );
    boxSafe(g, cx - 34, y, cz - zSpan, cx + 34, y, cz - zSpan + 3, tileFn, 'tile');
    boxSafe(g, cx - 34, y, cz + zSpan - 3, cx + 34, y, cz + zSpan, tileFn, 'tile');
  }
  // Solid ridge spine & scalloped cresting
  boxSafe(g, cx - 34, 59, cz - 2, cx + 34, 61, cz + 2, P.slateDark, 'tile');
  for (let rx = cx - 28; rx <= cx + 28; rx += 8) {
    boxSafe(g, rx - 1, 62, cz - 1, rx + 1, 63, cz + 1, P.verdigris, 'brass');
  }
  // Verdigris-bronze Sunken Bell abbey finial crowning the baldachin apex (y = 62..69 = 2.45m!)
  boxSafe(g, cx - 3, 62, cz - 3, cx + 3, 63, cz + 3, P.limeDark, 'stone');
  drawCylinder(g, cx, 64, 66, cz, 2.2, 1.4, P.verdigris, 'brass');
  boxSafe(g, cx - 1, 66, cz - 1, cx + 1, 68, cz + 1, P.bronzePatina, 'brass');
  setSafe(g, cx, 69, cz, P.brassTrim, 'brass');

  // Intentional weathered cracks / chips on front-right arch eave & gable corner (organic stepped notch)
  clearBoxSafe(g, cx + 21, 46, cz + pzOff + 1, cx + 24, 49, cz + pzOff + 3);
  clearBoxSafe(g, cx + 26, 48, cz + 18, cx + 33, 50, cz + 20);
  clearBoxSafe(g, cx + 28, 51, cz + 19, cx + 34, 52, cz + 20);
  // Thick climbing ivy draping over the cracked front-right corner & rear-left pier
  drawClimbingIvy(g, cx + pxOff, cz + pzOff, 3.2, 3.2, 10, 47, P, 33, 0.3);
  drawEllipsoid(g, cx + 24, 48, cz + pzOff + 3, 4.5, 2.6, 2.8, P.ivyMid, 'foliage');
  drawEllipsoid(g, cx + 19, 46, cz + pzOff + 3, 2.8, 2.2, 2.0, P.ivyDark, 'foliage');
  drawClimbingIvy(g, cx - pxOff, cz - pzOff, 3.2, 3.2, 10, 45, P, 57, 2.4);
  // Hanging ivy fronds under front eaves
  for (const fx of [cx - 21, cx + 15, cx + 22]) {
    drawBeam(g, [fx, 47, cz + pzOff + 3], [fx + (fx > cx ? 1 : -1), 41, cz + pzOff + 3], 1.1, 0.8, P.ivyLight, 'foliage');
  }

  // --- Glowing Pale-Jade Funerary Vigil Lanterns ---
  // 1) Suspended inside the baldachin apex on a 2-vox forged-iron chain, lowered 2 vox for clear arch sightline
  boxSafe(g, cx - 1, 48, cz - 1, cx + 1, 58, cz + 1, P.iron, 'forged_metal');
  drawOpenLantern(g, cx, 47, cz, 7, 2.4, P.verdigris, 'brass', P.jadeCore);

  // 2) Grounded low stone vigil pillar lantern at front-left dais corner (eye-level storytelling beacon)
  const vx = cx - 32;
  const vz = cz + 17;
  boxSafe(g, vx - 3, 6, vz - 3, vx + 3, 9, vz + 3, P.limeDark, 'stone');
  boxSafe(g, vx - 2, 10, vz - 2, vx + 2, 20, vz + 2, P.limeXY, 'ashlar');
  boxSafe(g, vx - 3, 21, vz - 3, vx + 3, 22, vz + 3, P.limeTrim, 'ashlar');
  // Iron bracket cradle holding open pale-jade vigil lamp
  boxSafe(g, vx - 2, 23, vz - 2, vx + 2, 23, vz + 2, P.iron, 'iron');
  drawOpenLantern(g, vx, 30, vz, 6, 2.1, P.verdigris, 'brass', P.jadeGlow);
  // Connect top cap back down to pedestal via 4 corner iron posts (already in drawOpenLantern)

  // Stone corner finial spires on rear-left & front-right eaves corners
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1]]) {
    const fx = cx + sx * pxOff;
    const fz = cz + sz * pzOff;
    boxSafe(g, fx - 2, 50, fz - 2, fx + 2, 54, fz + 2, P.limeTrim, 'ashlar');
    setSafe(g, fx, 55, fz, P.limeCarved, 'ashlar');
    setSafe(g, fx, 56, fz, P.verdigris, 'brass');
  }

  return finishCryptProp(id, g, ctx, {
    archetype: 'mausoleum_tomb',
    biomeId: 'mistfen_willow_mire',
    polityId: 'sunken_bell_order',
  });
}

// ============================================================================
// 2. cry_iron_wrought_cemetery_arch_gate (~3.36 x 3.22 x 1.12m, vs = 0.035m)
//    Twin weathered granite gate-piers crowned with mossy carved urn finials
//    flanking a half-open wrought-iron gothic scrollwork arch gate (2-vox bars
//    surviving LOD1!), hanging verdigris lantern & climbing ivy.
// ============================================================================
export function buildIronWroughtCemeteryArchGate(ctx = {}) {
  const id = 'cry_iron_wrought_cemetery_arch_gate';
  const vs = 0.035;
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'foliage', 'forged_metal', 'iron', 'soil', 'stone',
  ];
  const g = makeCryptGrid(104, 98, 40, vs, mats);
  const P = makeCryptPalettes();
  const cx = 52; // occupied X: 4..99 = 96 vox = 3.36m
  const cz = 20; // occupied Z: 4..35 = 32 vox = 1.12m
  const pierOffX = 39; // left pier center = 13, right pier center = 91

  // Continuous granite cobble threshold strip strictly grounded y = 0..2
  // Keeps both piers and swung half-open iron gate leaves solidly grounded (rawPruned === 0).
  drawRoundedSlab(g, cx - 48, cz - 16, cx + 47, cz + 15, 0, 2, 3, (x, y, z) => (
    y === 2 ? P.graniteXZ(x, y, z) : P.graniteDark(x, y, z)
  ), 'stone');

  // --- Twin Weathered Granite Gate-Piers with Quoins, Recessed Panels & Urn Finials ---
  for (const side of [-1, 1]) {
    const px = cx + side * pierOffX;
    // Heavy base plinth (18 x 18 vox)
    boxSafe(g, px - 8, 3, cz - 8, px + 8, 11, cz + 8, P.graniteDark, 'stone');
    boxSafe(g, px - 7, 12, cz - 7, px + 7, 14, cz + 7, P.graniteLight, 'ashlar');
    // Main ashlar shaft (14 x 14 vox, y = 15..56)
    boxSafe(g, px - 6, 15, cz - 6, px + 6, 56, cz + 6, (x, y, z) => (
      Math.abs(x - px) > 5 ? P.graniteZY(x, y, z) : P.graniteXY(x, y, z)
    ), 'ashlar');
    // Alternating corner stone quoins on all 4 vertical corners
    for (let qy = 16; qy <= 52; qy += 8) {
      for (const qx of [-7, 7]) {
        for (const qz of [-7, 7]) {
          boxSafe(g, px + Math.sign(qx) * 6, qy, cz + Math.sign(qz) * 6, px + qx, qy + 4, cz + qz, P.graniteLight, 'stone');
        }
      }
    }
    // Recessed gothic blind-arch panels on BOTH front (+Z) & rear (-Z) pier faces
    for (const fz of [-1, 1]) {
      const zFace = cz + fz * 6;
      clearBoxSafe(g, px - 3, 20, zFace, px + 3, 47, zFace);
      clearBoxSafe(g, px - 2, 48, zFace, px + 2, 50, zFace);
      // Small bronze abbey rosette medallion inset inside front/rear panel
      boxSafe(g, px - 1, 34, cz + fz * 5, px + 1, 37, cz + fz * 5, P.verdigris, 'brass');
    }
    // Projecting molded cornice cap (y = 57..62)
    boxSafe(g, px - 7, 57, cz - 7, px + 7, 58, cz + 7, P.graniteDark, 'stone');
    boxSafe(g, px - 8, 59, cz - 8, px + 8, 61, cz + 8, P.graniteLight, 'ashlar');
    boxSafe(g, px - 7, 62, cz - 7, px + 7, 62, cz + 7, P.graniteXZ, 'stone');

    // --- Mossy Carved Urn Finial (y = 63..85) ---
    boxSafe(g, px - 4, 63, cz - 4, px + 4, 65, cz + 4, P.graniteDark, 'stone');
    drawCylinder(g, px, 66, 68, cz, 2.2, 2.8, P.graniteLight, 'ashlar');
    // Fluted amphora urn belly
    drawEllipsoid(g, px, 74, cz, 4.8, 5.2, 4.8, P.graniteXY, 'stone');
    drawCylinder(g, px, 79, 81, cz, 2.6, 3.6, P.graniteLight, 'ashlar');
    // Verdigris-bronze rim band & twin curved urn handles
    drawDisc(g, px, 80, cz, 3.9, P.verdigris, 'brass');
    for (const hs of [-1, 1]) {
      drawBeam(g, [px + hs * 4, 77, cz], [px + hs * 6.2, 74, cz], 0.95, 0.95, P.verdigrisLight, 'brass');
      drawBeam(g, [px + hs * 6.2, 74, cz], [px + hs * 4, 71, cz], 0.95, 0.95, P.verdigris, 'brass');
    }
    // Mossy overflowing foliage & carved stone flame-bud inside urn
    drawEllipsoid(g, px, 82.5, cz, 3.2, 2.2, 3.2, P.mossMid, 'foliage');
    drawBeam(g, [px + side * 2, 82, cz + 2], [px + side * 4.5, 76, cz + 4.5], 1.15, 0.85, P.ivyLight, 'foliage');
    drawCylinder(g, px, 83, 86, cz, 1.5, 0.8, P.graniteLight, 'ashlar');

    // Climbing ivy spiraling up both granite gate piers + mossy base tufts
    drawClimbingIvy(g, px, cz, 6.2, 6.2, 5, 58, P, side < 0 ? 19 : 73, side < 0 ? 0.2 : 2.1);
    drawMossCluster(g, px - side * 8, 0, cz + 9, 3.0, P, side < 0 ? 11 : 43, true);
    drawMossCluster(g, px + side * 4, 0, cz - 9, 2.6, P, side < 0 ? 29 : 59, true);
  }

  // --- Overarching Wrought-Iron Gothic Scrollwork Arch (bowed pointed lancet, 2-vox ribs!) ---
  const archSpanX = pierOffX - 5; // embeds 1 vox cleanly into pier masonry faces
  const springY = 55;
  const crownOuterY = 85;
  const crownInnerY = 76;
  const archPtsOut = [];
  const archPtsIn = [];
  const segs = 36;
  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    const x = lerp(cx - archSpanX, cx + archSpanX, t);
    const u = Math.abs(t * 2 - 1); // 1 at piers, 0 at center apex
    // True bowed gothic pointed arch profile (curved haunches meeting at pointed crown)
    const curveOut = Math.sqrt(Math.max(0, 1 - Math.pow(u, 1.95)));
    const curveIn = Math.sqrt(Math.max(0, 1 - Math.pow(u, 1.85)));
    const yOut = springY + (crownOuterY - springY) * curveOut;
    const yIn = (springY - 2) + (crownInnerY - (springY - 2)) * curveIn;
    archPtsOut.push([x, yOut, cz, 1.15]);
    archPtsIn.push([x, yIn, cz, 1.15]);
  }
  drawPolyline(g, archPtsOut, P.iron, 'forged_metal');
  drawPolyline(g, archPtsIn, P.ironDark, 'iron');

  // Heavy radial wrought-iron spacer bars + scroll rings between inner and outer arch ribs
  for (let i = 2; i <= segs - 2; i += 3) {
    const a = archPtsIn[i];
    const b = archPtsOut[i];
    drawThickBar(g, [a[0], a[1], cz], [b[0], b[1], cz], 0.95, P.ironEdge, 'forged_metal');
    const mx = (a[0] + b[0]) * 0.5;
    const my = (a[1] + b[1]) * 0.5;
    if (i % 6 === 2) {
      drawEllipsoid(g, mx, my, cz, 1.5, 1.5, 1.2, P.verdigris, 'brass');
    }
  }
  // Dramatic gothic iron apex spire & sunken-bell cross crest (y = 85..91 = 3.22m!)
  boxSafe(g, cx - 2, 76, cz - 1, cx + 2, 88, cz + 1, P.iron, 'forged_metal');
  boxSafe(g, cx - 5, 86, cz - 1, cx + 5, 87, cz + 1, P.ironEdge, 'iron');
  boxSafe(g, cx - 1, 88, cz - 1, cx + 1, 91, cz + 1, P.verdigrisLight, 'brass');
  // Small ivy tendril spilling onto right arch haunch
  drawEllipsoid(g, cx + 26, 65, cz + 2, 3.6, 2.5, 2.4, P.ivyMid, 'foliage');
  drawEllipsoid(g, cx + 21, 69, cz + 2, 2.5, 2.0, 2.0, P.ivyDark, 'foliage');

  // --- Hanging Verdigris Lantern on Center Arch Apex (emissive_rune, high headroom!) ---
  boxSafe(g, cx - 1, 72, cz - 1, cx + 1, 77, cz + 1, P.iron, 'iron');
  drawOpenLantern(g, cx, 71, cz, 8, 2.4, P.verdigris, 'brass', P.jadeCore);

  // --- Half-Open Wrought-Iron Double Gate Leaves (2-vox thick bars surviving LOD1!) ---
  // Left leaf pivots at pier inner face and swings outward (+Z) 28 deg;
  // Right leaf swings inward (-Z) 20 deg — rich depth inside Z 4..35!
  const drawGateLeaf = (hingeX, dirX, angleRad, leafW) => {
    const ux = dirX * Math.cos(angleRad);
    const uz = Math.sin(angleRad);
    const pt = (u, y, thickOff = 0) => [hingeX + ux * u - uz * thickOff, y, cz + uz * u + ux * thickOff];

    // Heavy iron hinge brackets bolted into granite pier
    for (const hy of [14, 38, 50]) {
      boxSafe(g, hingeX - dirX * 2, hy - 1, cz - 2, hingeX + dirX * 2, hy + 1, cz + 2, P.verdigrisDark, 'brass');
    }

    // Bottom grounding shoe rail seated on granite threshold (y = 2..5) so leaf is 100% 6-connected!
    drawThickBar(g, pt(0, 3.5), pt(leafW, 3.5), 1.15, P.ironDark, 'iron');
    // Ground contact caster foot under free edge of open leaf
    const footPt = pt(leafW - 2, 2.5);
    boxSafe(g, footPt[0] - 1, 2, footPt[2] - 1, footPt[0] + 1, 4, footPt[2] + 1, P.ironDark, 'iron');

    // Horizontal rails (bottom, lock-mid, upper frieze)
    for (const ry of [12, 28, 44]) {
      drawThickBar(g, pt(0, ry), pt(leafW, ry), 0.95, P.iron, 'forged_metal');
    }

    // Curved top gothic crest rail sloping down gently toward center opening
    const topPts = [];
    for (let s = 0; s <= 12; s += 1) {
      const u = (s / 12) * leafW;
      const y = 51 - Math.sin((s / 12) * Math.PI * 0.5) * 6;
      topPts.push([...pt(u, y), 1.05]);
    }
    drawPolyline(g, topPts, P.iron, 'forged_metal');

    // Outer stile & inner meeting stile + 3 intermediate 2-vox vertical pickets!
    const pickets = [0, 5.5, 11.0, 16.5, 22.0, leafW];
    for (let idx = 0; idx < pickets.length; idx += 1) {
      const u = pickets[idx];
      const frac = u / leafW;
      const topY = 51 - Math.sin(frac * Math.PI * 0.5) * 6;
      drawThickBar(g, pt(u, 3.5), pt(u, topY), 0.95, P.iron, 'forged_metal');
      // 2-vox broad spearhead finial topping each picket
      const sp = pt(u, topY + 3.2);
      drawBeam(g, pt(u, topY), sp, 1.05, 0.75, P.verdigrisLight, 'brass');
    }

    // Bold diagonal S-scroll brace & verdigris rosette between middle & lower rails
    drawThickBar(g, pt(2, 13), pt(leafW - 2, 27), 0.95, P.ironEdge, 'iron');
    drawThickBar(g, pt(2, 43), pt(leafW - 2, 29), 0.95, P.ironEdge, 'iron');
    const med = pt(leafW * 0.5, 28);
    drawEllipsoid(g, med[0], med[1], med[2], 1.7, 1.7, 1.7, P.verdigris, 'brass');

    // Heavy iron lockplate near meeting edge
    const lk = pt(leafW - 2.5, 28);
    boxSafe(g, lk[0] - 1, 25, lk[2] - 1, lk[0] + 1, 31, lk[2] + 1, P.bronze, 'brass');
  };

  drawGateLeaf(cx - pierOffX + 7, 1, 0.44, 27);   // left leaf swung forward (+Z ~25 deg)
  drawGateLeaf(cx + pierOffX - 7, -1, -0.34, 27); // right leaf swung inward (-Z ~19 deg)

  return finishCryptProp(id, g, ctx, {
    archetype: 'cemetery_arch_gate',
    biomeId: 'mistfen_willow_mire',
    polityId: 'sunken_bell_order',
  });
}

// ============================================================================
// 3. cry_catacomb_candle_ossuary_shrine (~2.52 x 2.66 x 1.40m, vs = 0.035m)
//    Arched catacomb limestone burial niche holding rows of sculpted ivory
//    skulls & stacked cross-bones, stone prayer ledge clustered with glowing
//    beeswax vigil candles (`emissive_rune`) & suspended verdigris bell-censer.
// ============================================================================
export function buildCatacombCandleOssuaryShrine(ctx = {}) {
  const id = 'cry_catacomb_candle_ossuary_shrine';
  const vs = 0.035;
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'foliage', 'forged_metal', 'iron', 'plaster', 'soil', 'stone',
  ];
  const g = makeCryptGrid(80, 82, 48, vs, mats);
  const P = makeCryptPalettes();
  const cx = 40; // occupied X: 4..75 = 72 vox = 2.52m
  const cz = 24; // occupied Z: 4..43 = 40 vox = 1.40m

  // Broad stepped catacomb limestone base & kneeling step strictly grounded y = 0..5
  drawRoundedSlab(g, cx - 36, cz - 20, cx + 35, cz + 19, 0, 2, 4, (x, y, z) => (
    y === 2 ? P.karstXZ(x, y, z) : P.karstDark(x, y, z)
  ), 'stone');
  drawRoundedSlab(g, cx - 32, cz - 18, cx + 31, cz + 15, 3, 5, 3, P.karstXZ, 'ashlar');

  // Damp deepwell moss tufts & soil tucked at base corners
  for (const [mx, mz, mr, sd] of [
    [cx - 31, cz + 14, 3.0, 17],
    [cx + 30, cz + 14, 3.2, 23],
    [cx - 30, cz - 15, 2.8, 37],
    [cx + 31, cz - 15, 2.9, 41],
  ]) {
    drawMossCluster(g, mx, 0, mz, mr, P, sd, true);
  }

  // --- Main Arched Catacomb Masonry Structure (y = 6..67) ---
  const wx0 = cx - 28;
  const wx1 = cx + 28;
  const wz0 = cz - 17; // back wall plane
  const wz1 = cz + 6;  // front niche face
  // Solid dressed karst ashlar block
  boxSafe(g, wx0, 6, wz0, wx1, 61, wz1, (x, y, z) => (
    Math.abs(x - cx) > 25 ? P.karstZY(x, y, z) : P.karstXY(x, y, z)
  ), 'ashlar');
  // Subtle salt-karst mineral efflorescence streaks near top & side eaves
  for (const sx of [wx0 + 2, wx0 + 8, wx1 - 4, wx1 - 11]) {
    boxSafe(g, sx, 46, wz1, sx + 1, 57, wz1, P.karstSalt, 'plaster');
    boxSafe(g, sx, 44, wz0, sx + 1, 54, wz0, P.karstSalt, 'plaster');
  }
  // Stepped flanking buttress pilasters (front, side & rear sculptural relief breaking up flat sides)
  for (const side of [-1, 1]) {
    const bx = cx + side * 26;
    const outerX = bx + side * 4;
    boxSafe(g, bx - 4, 6, wz0 - 1, bx + 4, 24, wz1 + 2, P.karstDark, 'stone');
    boxSafe(g, bx - 3, 25, wz0 - 1, bx + 3, 61, wz1 + 1, P.karstXY, 'ashlar');
    boxSafe(g, bx - 4, 60, wz0 - 2, bx + 4, 63, wz1 + 2, P.karstXZ, 'stone');
    // Side gothic recessed blind lancet niche + damp stone shoulder breaking horizontal banding
    clearBoxSafe(g, outerX, 27, cz - 8, outerX, 51, cz + 1);
    clearBoxSafe(g, outerX, 52, cz - 6, outerX, 55, cz - 1);
    boxSafe(g, outerX - side, 30, cz - 5, outerX - side, 48, cz - 2, P.karstDark, 'stone');
    // Mid-height iron side strap anchor tie
    boxSafe(g, outerX, 37, cz - 6, outerX, 38, cz - 1, P.iron, 'iron');
    // Rear vertical pilaster & iron wall-tie anchor so Back 3/4 reads authentically built
    boxSafe(g, cx + side * 14, 16, wz0 - 1, cx + side * 14, 48, wz0 - 1, P.iron, 'iron');
    boxSafe(g, cx + side * 14 - 2, 32, wz0 - 1, cx + side * 14 + 2, 33, wz0 - 1, P.ironDark, 'iron');
  }
  // Rear blind recessed gothic arch so back elevation is sculpted, not a slab
  clearBoxSafe(g, cx - 10, 12, wz0, cx + 10, 40, wz0);
  clearBoxSafe(g, cx - 6, 41, wz0, cx + 6, 46, wz0);
  clearBoxSafe(g, cx - 3, 47, wz0, cx + 3, 50, wz0);
  // Subtle damp moss along rear lower step
  drawMossCluster(g, cx - 4, 6, wz0, 2.5, P, 61, false);

  // Projecting carved stone cornice roof & stepped gable parapet (y = 62..75 = 2.66m!)
  boxSafe(g, wx0 - 3, 62, wz0 - 2, wx1 + 3, 64, wz1 + 3, P.karstDark, 'stone');
  for (let ry = 0; ry <= 6; ry += 1) {
    const hw = 25 - ry * 3;
    boxSafe(g, cx - hw, 65 + ry, wz0, cx + hw, 65 + ry, wz1 + 1, P.karstXY, 'ashlar');
  }
  // Small verdigris sunken-bell roof finial on gable apex (y = 72..75)
  boxSafe(g, cx - 3, 72, cz - 6, cx + 3, 73, cz - 2, P.verdigris, 'brass');
  boxSafe(g, cx - 1, 74, cz - 5, cx + 1, 75, cz - 3, P.bronzePatina, 'brass');

  // --- Deep Pointed Gothic Burial Niche Cavity (carved cleanly with clearBoxSafe!) ---
  const nicheZ0 = wz0 + 6; // z = 13 (deep 17 vox cavity back to z = 30!)
  const nicheZ1 = wz1;
  clearBoxSafe(g, cx - 19, 23, nicheZ0, cx + 19, 46, nicheZ1);
  for (let dx = -19; dx <= 19; dx += 1) {
    const ad = Math.abs(dx);
    const archTop = Math.round(59 - Math.pow(ad / 19, 1.4) * 14);
    if (archTop > 46) {
      clearBoxSafe(g, cx + dx, 46, nicheZ0, cx + dx, archTop, nicheZ1);
    }
  }
  // Proud stepped gothic stone archivolt framing the niche opening
  for (let dx = -21; dx <= 21; dx += 1) {
    const ad = Math.abs(dx);
    const archTop = Math.round(60 - Math.pow(ad / 21, 1.38) * 15);
    setSafe(g, cx + dx, archTop, wz1 + 1, P.karstSalt, 'plaster');
    setSafe(g, cx + dx, archTop + 1, wz1 + 1, P.karstXZ, 'stone');
    setSafe(g, cx + dx, archTop + 1, wz1 + 2, P.karstXZ, 'stone');
  }
  // Niche keystone boss
  boxSafe(g, cx - 2, 59, wz1 + 1, cx + 2, 62, wz1 + 3, P.karstSalt, 'stone');

  // --- Projecting Carved Stone Prayer Ledge / Altar Shelf (y = 18..22, protruding to +Z!) ---
  boxSafe(g, cx - 25, 19, wz1 + 1, cx + 25, 22, wz1 + 11, (x, y, z) => (
    y === 22 ? P.karstXZ(x, y, z) : P.karstXY(x, y, z)
  ), 'ashlar');
  boxSafe(g, cx - 26, 21, wz1 + 11, cx + 26, 22, wz1 + 12, P.karstSalt, 'stone');
  // Molded stone corbel brackets supporting the cantilevered prayer ledge
  for (const bx of [cx - 21, cx - 10, cx, cx + 10, cx + 21]) {
    boxSafe(g, bx - 1, 14, wz1 + 1, bx + 1, 18, wz1 + 4, P.karstDark, 'stone');
    boxSafe(g, bx - 1, 16, wz1 + 5, bx + 1, 18, wz1 + 8, P.karstDark, 'stone');
  }
  // Blind gothic arches beneath altar shelf (y = 7..16)
  for (const ax of [cx - 16, cx - 5, cx + 5, cx + 16]) {
    clearBoxSafe(g, ax - 3, 8, wz1, ax + 3, 15, wz1);
  }

  // --- Rows of Sculpted Ivory Skulls & Stacked Cross-Bones inside Ossuary Niche ---
  const drawSkull = (sx, sy, sz) => {
    // Rounded ivory cranium (5x5x4 vox)
    drawEllipsoid(g, sx, sy + 2.6, sz, 2.3, 2.2, 2.1, P.ivory, 'plaster');
    // Narrowed cheek & upper jaw block
    boxSafe(g, sx - 1, sy, sz, sx + 1, sy + 1, sz + 2, P.ivory, 'plaster');
    // Crisp dark eye sockets & nasal hollow recessed on +Z face
    setSafe(g, sx - 1, sy + 2, sz + 2, P.socketDark, 'stone');
    setSafe(g, sx + 1, sy + 2, sz + 2, P.socketDark, 'stone');
    setSafe(g, sx, sy + 1, sz + 2, P.socketDark, 'stone');
    // Subtle dark teeth parting line
    setSafe(g, sx - 1, sy, sz + 2, P.ivoryDark, 'plaster');
    setSafe(g, sx + 1, sy, sz + 2, P.ivoryDark, 'plaster');
  };

  const drawFemur = (x0, y, z0, x1, z1) => {
    drawBeam(g, [x0, y, z0], [x1, y, z1], 0.72, 0.72, P.ivory, 'plaster');
    drawEllipsoid(g, x0, y, z0, 1.0, 1.0, 1.0, P.ivory, 'plaster');
    drawEllipsoid(g, x1, y, z1, 1.0, 1.0, 1.0, P.ivory, 'plaster');
  };

  // Stone ossuary horizontal shelf ledges spanning the niche cavity
  boxSafe(g, cx - 19, 23, nicheZ0, cx + 19, 24, nicheZ1 - 1, P.karstDark, 'stone');
  boxSafe(g, cx - 19, 34, nicheZ0, cx + 19, 35, nicheZ1 - 3, P.karstDark, 'stone');
  boxSafe(g, cx - 16, 45, nicheZ0, cx + 16, 46, nicheZ1 - 5, P.karstDark, 'stone');

  // Tier 1 (y = 25): Crossed femur mat + 5 ivory skulls seated squarely on shelf
  for (const bx of [cx - 14, cx - 7, cx, cx + 7, cx + 14]) {
    drawFemur(bx - 3, 25, nicheZ0 + 5, bx + 3, nicheZ0 + 8);
    drawFemur(bx + 3, 26, nicheZ0 + 5, bx - 3, nicheZ0 + 8);
    drawSkull(bx, 25, nicheZ0 + 9);
  }
  // Tier 2 (y = 36): Stacked cross-bones & 5 skulls seated squarely on shelf 2
  for (const bx of [cx - 14, cx - 7, cx, cx + 7, cx + 14]) {
    drawFemur(bx - 3, 36, nicheZ0 + 4, bx + 3, nicheZ0 + 7);
    drawSkull(bx, 36, nicheZ0 + 8);
  }
  // Tier 3 (y = 47): 2 bold skulls flanking censer chain so none are occluded behind the iron chain
  for (const bx of [cx - 10, cx + 10]) {
    drawSkull(bx, 47, nicheZ0 + 5);
  }

  // --- Suspended Verdigris Bell-Censer hanging from gothic keystone ---
  boxSafe(g, cx - 1, 50, nicheZ1 - 3, cx + 1, 60, nicheZ1 - 1, P.iron, 'forged_metal');
  const bellZ = nicheZ1 - 2;
  // Flared verdigris bronze sunken-bell silhouette with pierced ember vent slots!
  drawCylinder(g, cx, 42, 49, bellZ, 3.8, 1.8, P.bronzePatina, 'brass');
  drawDisc(g, cx, 41, bellZ, 4.1, P.verdigrisLight, 'brass');
  // Open cardinal vent slots around skirt so glowing ember heart shines clearly!
  clearBoxSafe(g, cx - 1, 42, bellZ - 4, cx + 1, 44, bellZ + 4);
  clearBoxSafe(g, cx - 4, 42, bellZ - 1, cx + 4, 44, bellZ + 1);
  // Luminous glowing ember heart visible through bell vent slots
  boxSafe(g, cx - 1, 41, bellZ - 1, cx + 1, 44, bellZ + 1, P.candleCore, 'emissive_rune');
  boxSafe(g, cx - 2, 43, bellZ - 1, cx + 2, 44, bellZ + 1, P.candleOuter, 'emissive_rune');
  // Clapper tassel finial drop
  boxSafe(g, cx, 39, bellZ, cx, 41, bellZ, P.brassTrim, 'brass');

  // --- Beeswax Vigil Candles clustered on the Stone Prayer Ledge (y = 23+) ---
  const drawCandleCluster = (x, yBase, z, h, thick = 1) => {
    // Brass saucer tray seated flush on prayer ledge
    drawDisc(g, x, yBase, z, thick + 0.9, P.bronze, 'brass');
    // Thick beeswax pillar body
    boxSafe(g, x - thick, yBase + 1, z - thick, x + thick, yBase + h, z + thick, P.beeswax, 'plaster');
    // Drip ledge blob along rim
    setSafe(g, x + thick, yBase + h - 1, z + thick, P.waxDrip, 'plaster');
    // Vivid 2x2x2 warm amber flame core (survives LOD1 cleanly!)
    boxSafe(g, x, yBase + h + 1, z, x + 1, yBase + h + 2, z + 1, P.candleCore, 'emissive_rune');
    setSafe(g, x, yBase + h + 3, z, P.candleOuter, 'emissive_rune');
  };

  drawCandleCluster(cx - 21, 23, wz1 + 6, 7, 1);
  drawCandleCluster(cx - 15, 23, wz1 + 8, 5, 1);
  drawCandleCluster(cx - 8, 23, wz1 + 5, 4, 1);
  drawCandleCluster(cx + 8, 23, wz1 + 6, 6, 1);
  drawCandleCluster(cx + 16, 23, wz1 + 8, 4, 1);
  drawCandleCluster(cx + 21, 23, wz1 + 5, 8, 1);

  // Twin standing wrought-iron floor candelabras flanking the kneeling step (y = 6..36)
  for (const side of [-1, 1]) {
    const lx = cx + side * 30;
    const lz = wz1 + 10;
    boxSafe(g, lx - 3, 6, lz - 3, lx + 3, 8, lz + 3, P.ironDark, 'iron');
    boxSafe(g, lx - 1, 9, lz - 1, lx + 1, 29, lz + 1, P.iron, 'forged_metal');
    drawDisc(g, lx, 30, lz, 2.8, P.verdigris, 'brass');
    drawCandleCluster(lx, 31, lz, 5, 1);
  }

  return finishCryptProp(id, g, ctx, {
    archetype: 'ossuary_shrine',
    biomeId: 'deepwell_salt_karst_darkriver',
    polityId: 'sunken_bell_order',
  });
}

export const CRYPT_A_BUILDERS = Object.freeze({
  cry_sunken_bell_weathered_mausoleum_tomb: buildSunkenBellWeatheredMausoleumTomb,
  cry_iron_wrought_cemetery_arch_gate: buildIronWroughtCemeteryArchGate,
  cry_catacomb_candle_ossuary_shrine: buildCatacombCandleOssuaryShrine,
});
