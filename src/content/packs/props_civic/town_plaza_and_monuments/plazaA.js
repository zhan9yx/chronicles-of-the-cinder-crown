/**
 * @file src/content/packs/props_civic/town_plaza_and_monuments/plazaA.js
 * Shared pure-JS micro-voxel sculpting primitives + first 3 living-town civic plaza
 * monuments and focal vehicles for `pack_town_plaza_and_monuments` (vs = 0.04m):
 *   1. plz_morningstar_tiered_sun_fountain       (~3.80 x 3.40 x 3.80m, DRY glazed basin)
 *   2. plz_clockwork_astronomical_sundial_pillar (~2.40 x 3.60 x 2.40m, armillary + cerulean runes)
 *   3. plz_royal_mail_stagecoach_carriage        (~2.20 x 2.72 x 4.40m, forward +Z, twin lanterns)
 *
 * Zero Three.js imports, zero matte_voxel fallbacks, zero static fluids,
 * strictly 6-connected and grounded at y === 0 across LOD0 and LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CANONICAL_PLAZA_MATERIALS = Object.freeze(new Set([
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

export function hash2(x, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 53) {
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

export function makePlazaGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_town_plaza_and_monuments`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_PLAZA_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_town_plaza_and_monuments`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

/**
 * Shared palette library with every RGB channel capped <= 0xf0 (240)
 * so vertex shading never overflows into byte-collapse artifacts.
 */
export function makePlazaPalettes() {
  return {
    // Cream limestone & plaza ashlar
    limeXY: paint('ashlar', 0xd6ccb6, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.05 }),
    limeZY: paint('ashlar', 0xccc2ac, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.05 }),
    limeXZ: paint('ashlar', 0xdcd3bf, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.05 }),
    limeTrim: paint('ashlar', 0xe4dcc8, { plane: 'xy', courseH: 3, blockW: 7, mortar: false, variance: 0.04 }),
    limeDark: paint('ashlar', 0x9b9280, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    // Granite, cobble & dark slate plinths
    graniteXY: paint('ashlar', 0x6f737a, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.07 }),
    graniteZY: paint('ashlar', 0x666a72, { plane: 'zy', courseH: 4, blockD: 7, variance: 0.07 }),
    graniteXZ: paint('ashlar', 0x777a7e, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.08 }),
    graniteDark: paint('ashlar', 0x4b4f56, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.07 }),
    cobbleXZ: paint('ashlar', 0x878073, { plane: 'xz', blockW: 4, blockD: 4, variance: 0.10 }),
    marbleVeined: (x, y, z) => {
      const vein = Math.sin(x * 0.27 + y * 0.19 - z * 0.23 + Math.sin(z * 0.31) * 1.4);
      if (vein > 0.86) return 0xb8b0a2;
      if (vein < -0.82) return 0xe4ded0;
      return ((Math.floor(x / 4) + Math.floor(y / 3) + Math.floor(z / 4)) & 1) === 0 ? 0xd8d2c5 : 0xd0c9ba;
    },
    marbleDark: paint('ashlar', 0x4c525c, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.06 }),
    // Glazed ceramics & lacquers
    tealMosaic: paint('glaze', 0x2c838a, { variance: 0.07 }),
    tealMosaicBright: paint('glaze', 0x3ea2a6, { variance: 0.06 }),
    tealMosaicDeep: paint('glaze', 0x1d5f69, { variance: 0.07 }),
    royalBlueGlaze: paint('glaze', 0x264b7e, { variance: 0.06 }),
    royalBlueDark: paint('glaze', 0x193357, { variance: 0.06 }),
    royalBlueBright: paint('glaze', 0x36649e, { variance: 0.05 }),
    indigoEnamel: paint('glaze', 0x1d2b4e, { variance: 0.06 }),
    creamCeramic: paint('glaze', 0xd8cfb6, { variance: 0.04 }),
    planetMars: paint('glaze', 0xbe5a38, { variance: 0.06 }),
    planetEarth: paint('glaze', 0x2f8892, { variance: 0.06 }),
    planetMoon: paint('glaze', 0xd4cfc0, { variance: 0.04 }),
    // Metals (brass, bronze, iron, forged metal)
    brass: paint('metal', 0xcfa03e, { variance: 0.06 }),
    brassBright: paint('metal', 0xe6c164, { variance: 0.05 }),
    brassDark: paint('metal', 0x946b24, { variance: 0.07 }),
    bronze: paint('metal', 0x9e7438, { variance: 0.07 }),
    bronzeDark: paint('metal', 0x674922, { variance: 0.07 }),
    iron: paint('metal', 0x353942, { variance: 0.07 }),
    ironDark: paint('metal', 0x22252b, { variance: 0.06 }),
    steelTrim: paint('metal', 0x747c88, { variance: 0.06 }),
    // Timbers (walnut, oak, cedar, endgrain)
    walnutXY: paint('timber', 0x4c2f1c, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    walnutZY: paint('timber', 0x452b19, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.07 }),
    walnutXZ: paint('timber', 0x523420, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.07 }),
    oakXY: paint('timber', 0x7a5330, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    oakZY: paint('timber', 0x704b2b, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.08 }),
    oakXZ: paint('timber', 0x89603a, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.08 }),
    oakDarkXY: paint('timber', 0x50341c, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    cedarXY: paint('timber', 0x8c5132, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    cedarDark: paint('timber', 0x61351e, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    cedarLight: paint('timber', 0xa66640, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.06 }),
    endgrain: paint('endgrain', 0xb68a58, { variance: 0.07 }),
    // Roof tile / slate
    slateXY: paint('tile', 0x424d5a, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.07 }),
    slateDark: paint('tile', 0x2f3842, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.06 }),
    // Leather / hide (canonical key: 'fur')
    leatherRusset: paint('plaster', 0x784023, { plane: 'xy', variance: 0.07 }),
    leatherDark: paint('plaster', 0x4e2916, { plane: 'xy', variance: 0.07 }),
    leatherSeat: paint('plaster', 0x6b2824, { plane: 'xz', variance: 0.06 }),
    leatherStrap: paint('plaster', 0x3b2214, { plane: 'xy', variance: 0.05 }),
    // Parchment & plaster
    parchment: paint('plaster', 0xe2d6b8, { plane: 'xy', variance: 0.04 }),
    parchmentWarm: paint('plaster', 0xd8c89e, { plane: 'xy', variance: 0.05 }),
    inkMark: () => 0x342a22,
    // Textiles (all channels <= 0xf0)
    crimson: paint('silk', 0x98242a, { variance: 0.07 }),
    crimsonDark: paint('silk', 0x6a171c, { variance: 0.06 }),
    crimsonBright: paint('silk', 0xb8363c, { variance: 0.06 }),
    goldCloth: paint('silk', 0xdba438, { variance: 0.05 }),
    cobaltCloth: paint('silk', 0x285a98, { variance: 0.06 }),
    emeraldCloth: paint('silk', 0x347d44, { variance: 0.06 }),
    plumCloth: paint('silk', 0x74408a, { variance: 0.06 }),
    coralCloth: paint('silk', 0xc8586c, { variance: 0.06 }),
    tealCloth: paint('silk', 0x2c8c8a, { variance: 0.06 }),
    ivoryCloth: paint('silk', 0xd8ceb4, { variance: 0.04 }),
    parcelGreen: paint('silk', 0x3b6a46, { variance: 0.06 }),
    canvasRoll: paint('plaster', 0xc8b896, { plane: 'xy', variance: 0.06 }),
    // Thatch / rope / wheat
    rope: paint('thatch', 0xaa8b58, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.07 }),
    wheat: paint('thatch', 0xcfa446, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    // Soil & foliage & blossoms
    soil: paint('plaster', 0x483829, { plane: 'xz', variance: 0.09 }),
    moss: (x, y, z) => ((x * 5 + y + z * 3) & 1) === 0 ? 0x496d34 : 0x5d8242,
    leafDark: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x2c5c2a : 0x386e33,
    leafMid: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x42803a : 0x529244,
    leafTip: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x6aa84c : 0x7eba5b,
    flowerGold: (x, y, z) => ((x + z) & 1) === 0 ? 0xe6bc48 : 0xd69b34,
    flowerRose: (x, y, z) => ((x + y) & 1) === 0 ? 0xd85c74 : 0xe48096,
    flowerLavender: (x, y, z) => ((x + z) & 1) === 0 ? 0x8a6ab2 : 0xa082c4,
    flowerIvory: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe4dcc6 : 0xebe4d0,
    // Glass panes
    coachGlass: (x, y, z) => ((x + y) & 1) === 0 ? 0x9ec4d4 : 0xb2d4e2,
    lanternGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe8d492 : 0xdfc476,
    // Emissive runes (all channels <= 0xf0)
    ceruleanCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x68d4ee : 0x4ec0e4,
    ceruleanDeep: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x36a2d4 : 0x288cc2,
    amberCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0dc86 : 0xf0c862,
    amberMid: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0aa3a : 0xe8942c,
    coralPaper: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf09668 : 0xe87c54,
    goldPaper: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0d268 : 0xe8ba4a,
    creamPaper: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0e29e : 0xe6d282,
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

export function inOctagon(dx, dz, r, chamfer) {
  return Math.abs(dx) <= r && Math.abs(dz) <= r && (Math.abs(dx) + Math.abs(dz)) <= (r * 2 - chamfer);
}

export function drawOctSlab(g, cx, y0, y1, cz, r, chamfer, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (inOctagon(dx, dz, r, chamfer)) {
          setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawOctRing(g, cx, y0, y1, cz, rOut, chOut, rIn, chIn, colorOrFn, matKey) {
  const ir = Math.ceil(rOut + 0.5);
  for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (inOctagon(dx, dz, rOut, chOut) && !inOctagon(dx, dz, rIn, chIn)) {
          setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

/**
 * 6-connected Bresenham/supercover thick tapered beam guaranteeing zero diagonal breaks.
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const swirl = opts.swirl ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.4));
  let prev = null;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const rx = p0[0] + dx * t - (opts.cx ?? p0[0]);
    const rz = p0[2] + dz * t - (opts.cz ?? p0[2]);
    const ang = swirl * bow;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const cx = swirl ? (opts.cx ?? p0[0]) + rx * ca - rz * sa + bendX * bow : p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = swirl ? (opts.cz ?? p0[2]) + rx * sa + rz * ca + bendZ * bow : p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        if (r <= 0.65) {
          setSafe(g, px, py, pz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
        } else {
          const ir = Math.max(1, Math.ceil(r));
          for (let oy = -ir; oy <= ir; oy += 1) {
            for (let oz = -ir; oz <= ir; oz += 1) {
              for (let ox = -ir; ox <= ir; ox += 1) {
                if (Math.hypot(ox, oy, oz) <= r + 0.14) {
                  setSafe(g, px + ox, py + oy, pz + oz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
                }
              }
            }
          }
        }
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.3);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.16) {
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
 * 6-connected arbitrary-plane ring (used for astronomical armillary dials & wreaths).
 * Emits solid thick tube along unit basis vectors uVec and vVec.
 */
export function drawRing3D(g, center, radius, tubeR, uVec, vVec, colorFn, matKey, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    const ca = Math.cos(a) * radius;
    const sa = Math.sin(a) * radius;
    pts.push([
      center[0] + uVec[0] * ca + vVec[0] * sa,
      center[1] + uVec[1] * ca + vVec[1] * sa,
      center[2] + uVec[2] * ca + vVec[2] * sa,
      tubeR,
    ]);
  }
  drawPolyline(g, pts, colorFn, matKey);
}

/**
 * 6-connected open-cage hanging lantern suspended from yTop downwards.
 * Core emissive block is at least 2x2x2 so it survives LOD1 pooling vividly.
 */
export function drawOpenLantern(g, cx, yTop, cz, cageH, cageR, metalFn, metalMat, glowFn, glassFn = null) {
  const yBot = yTop - cageH;
  const br = Math.max(2, Math.round(cageR));
  // Suspension collar & stepped pyramid hood
  drawDisc(g, cx, yTop + 2, cz, Math.max(1.1, br * 0.48), metalFn, metalMat);
  drawDisc(g, cx, yTop + 1, cz, Math.max(1.8, br * 0.8), metalFn, metalMat);
  boxSafe(g, cx - br - 1, yTop, cz - br - 1, cx + br + 1, yTop, cz + br + 1, metalFn, metalMat);
  // Base plate + finial drop
  boxSafe(g, cx - br, yBot, cz - br, cx + br, yBot, cz + br, metalFn, metalMat);
  setSafe(g, cx, yBot - 1, cz, metalFn, metalMat);
  // Corner cage posts (100% 6-connected yBot..yTop)
  for (const ox of [-br, br]) {
    for (const oz of [-br, br]) {
      for (let y = yBot; y <= yTop; y += 1) {
        setSafe(g, cx + ox, y, cz + oz, metalFn, metalMat);
      }
    }
  }
  // Optional glass glazing panels on the 4 flat faces
  if (glassFn) {
    for (let y = yBot + 1; y <= yTop - 1; y += 1) {
      for (let u = -br + 1; u <= br - 1; u += 1) {
        setSafe(g, cx + u, y, cz + br, glassFn, 'glass');
        setSafe(g, cx + u, y, cz - br, glassFn, 'glass');
        setSafe(g, cx + br, y, cz + u, glassFn, 'glass');
        setSafe(g, cx - br, y, cz + u, glassFn, 'glass');
      }
    }
  }
  // Luminous emissive core seated directly on yBot + 1 (at least 2x2x2 for LOD1)
  const cr = Math.max(1, br - 1);
  boxSafe(g, cx - cr, yBot + 1, cz - cr, cx + cr, yTop - 1, cz + cr, glowFn, 'emissive_rune');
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
 * Shared finalizer: prunes floating disconnected voxels (`policy: 'ground'`) on the
 * active LOD grid so tests verify `rawPruned === 0` at both LOD0 and LOD1.
 */
export function finishPlazaMonument(id, g, ctx = {}, extra = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const beforeCount = countGridOccupied(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countGridOccupied(g);
  let rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (beforeCount - afterCount))
  );

  // When invoked at LOD1, also verify the downsampled grid stays 6-connected to y=0.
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
// 1. plz_morningstar_tiered_sun_fountain (~3.80 x 3.40 x 3.80m, vs = 0.04m)
//    Cream-limestone octagonal tiered plaza fountain with gilded brass
//    sun-finial spouts & strictly DRY recessed teal-glaze mosaic basin.
// ============================================================================
export function buildMorningstarTieredSunFountain(ctx = {}) {
  const id = 'plz_morningstar_tiered_sun_fountain';
  const vs = 0.04;
  const mats = [
    'ashlar', 'stone', 'glaze', 'brass', 'iron', 'foliage',
  ];
  const g = makePlazaGrid(100, 90, 100, vs, mats);
  const P = makePlazaPalettes();
  const cx = 50;
  const cz = 50;

  // Two-stepped octagonal granite & limestone plaza base strictly grounded y = 0..5
  drawOctSlab(g, cx, 0, 1, cz, 47, 27, (x, y, z) => (
    inOctagon(x - cx, z - cz, 44, 25) ? P.graniteXZ(x, y, z) : P.graniteDark(x, y, z)
  ), 'stone');
  drawOctSlab(g, cx, 2, 4, cz, 43, 25, (x, y, z) => (
    y === 4 ? P.limeXZ(x, y, z) : (inOctagon(x - cx, z - cz, 41, 24) ? P.limeXY(x, y, z) : P.limeDark(x, y, z))
  ), 'ashlar');

  // Subtle sunlit meadow moss tufts tucked into diagonal plinth corners
  for (const [mx, mz] of [
    [cx + 31, cz + 31],
    [cx - 31, cz + 31],
    [cx + 31, cz - 31],
    [cx - 31, cz - 31],
  ]) {
    drawDisc(g, mx, 0, mz, 2.6, P.moss, 'foliage');
    drawDisc(g, mx, 1, mz, 1.8, P.leafMid, 'foliage');
    setSafe(g, mx, 2, mz, P.leafTip, 'foliage');
  }

  // Solid recessed basin floor slab (y = 5..7) coated in radial DRY teal-glaze mosaic
  // Paint mosaic across both y=6 and y=7 so LOD1 downsample(2) dy===0 preserves the teal basin!
  drawOctSlab(g, cx, 5, 6, cz, 37, 21, P.limeDark, 'ashlar');
  for (let dz = -33; dz <= 33; dz += 1) {
    for (let dx = -33; dx <= 33; dx += 1) {
      if (!inOctagon(dx, dz, 33, 19)) continue;
      const d = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const ray = Math.abs(Math.sin(ang * 4));
      let colFn = P.tealMosaic;
      let mat = 'glaze';
      if (d < 13.5 || (d >= 26 && d < 28.5)) {
        colFn = P.creamCeramic;
      } else if (d >= 13.5 && d < 15.2) {
        colFn = P.brass;
        mat = 'brass';
      } else if (d >= 28.5 && d < 30.2) {
        colFn = P.royalBlueGlaze;
      } else if (ray > 0.86 && d < 26) {
        colFn = P.tealMosaicBright;
      } else if (ray < 0.16 && d < 26) {
        colFn = P.tealMosaicDeep;
      }
      setSafe(g, cx + dx, 6, cz + dz, colFn, mat);
      setSafe(g, cx + dx, 7, cz + dz, colFn, mat);
    }
  }
  // Recessed bronze/iron floor drain grate (2 vox thick y=6..7 so iron survives LOD1!)
  boxSafe(g, cx + 18, 6, cz + 11, cx + 23, 7, cz + 16, P.ironDark, 'iron');
  boxSafe(g, cx + 19, 7, cz + 12, cx + 22, 7, cz + 15, P.iron, 'iron');
  setSafe(g, cx + 20, 7, cz + 13, P.ironDark, 'iron');
  setSafe(g, cx + 21, 7, cz + 14, P.ironDark, 'iron');

  // Outer octagonal carved limestone fountain wall (y = 5..18, rOut = 38, rIn = 32)
  // Leaves y = 8..18 strictly open and DRY inside! Horizontal stringcourse bands unify diagonal faces.
  drawOctRing(g, cx, 5, 7, cz, 39, 22, 32, 18, P.limeDark, 'stone');
  drawOctRing(g, cx, 8, 15, cz, 38, 22, 32, 18, (x, y, z) => (
    y === 11 || y === 12
      ? P.limeTrim(x, y, z)
      : (y === 8 || y === 15 ? P.limeDark(x, y, z) : P.limeXY(x, y, z))
  ), 'ashlar');
  // Inner dry glazed basin wall lining (teal ceramic tile ring)
  drawOctRing(g, cx, 8, 16, cz, 33, 19, 32, 18, (x, y, z) => (
    y === 15 ? P.creamCeramic(x, y, z) : (y % 4 === 0 ? P.tealMosaicDeep(x, y, z) : P.tealMosaic(x, y, z))
  ), 'glaze');
  // Molded wide cream-limestone coping seating lip (y = 16..18)
  drawOctRing(g, cx, 16, 17, cz, 40, 23, 31, 18, P.limeTrim, 'ashlar');
  drawOctRing(g, cx, 18, 18, cz, 41, 23, 31, 18, P.limeXZ, 'ashlar');

  // 8 corner engaged buttress pilasters & framed gilded-brass royal-blue sunburst medallions
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const isCard = (i % 2) === 0;
    const pr = isCard ? 38.2 : 34.4;
    const px = Math.round(cx + Math.cos(a) * pr);
    const pz = Math.round(cz + Math.sin(a) * pr);
    const pa = a + Math.PI / 8;
    const qx = Math.round(cx + Math.cos(pa) * 35.8);
    const qz = Math.round(cz + Math.sin(pa) * 35.8);
    // Framed gilded-brass bezel enclosing royal cobalt glaze medallion + bright sun boss
    const outX = Math.round(Math.cos(a));
    const outZ = Math.round(Math.sin(a));
    drawBeam(g, [px, 11, pz], [px, 12, pz], 2.35, 2.35, P.brassDark, 'brass');
    drawBeam(g, [px, 11, pz], [px, 12, pz], 1.75, 1.75, P.royalBlueGlaze, 'glaze');
    setSafe(g, px + outX * 2, 11, pz + outZ * 2, P.brassBright, 'brass');
    setSafe(g, px + outX * 2, 12, pz + outZ * 2, P.brassBright, 'brass');
    // Engaged limestone corner pilaster with brass cap
    boxSafe(g, qx - 1, 5, qz - 1, qx + 1, 17, qz + 1, P.limeTrim, 'ashlar');
    setSafe(g, qx, 18, qz, P.brassBright, 'brass');
  }

  // --- Central sculpted limestone pedestal rising out of dry mosaic basin (y = 6..44) ---
  drawOctSlab(g, cx, 6, 10, cz, 12, 7, P.limeDark, 'stone');
  drawOctSlab(g, cx, 11, 14, cz, 10, 6, P.limeTrim, 'ashlar');
  drawOctSlab(g, cx, 15, 29, cz, 8, 5, (x, y, z) => {
    const flutes = Math.abs(Math.sin(Math.atan2(z - cz, x - cx) * 4)) < 0.2;
    return flutes ? P.limeDark(x, y, z) : P.limeXY(x, y, z);
  }, 'ashlar');
  // Brass waist band & carved capital cornice
  drawOctSlab(g, cx, 22, 23, cz, 9, 5, P.brass, 'brass');
  drawOctSlab(g, cx, 30, 33, cz, 10, 6, P.limeTrim, 'ashlar');
  drawOctSlab(g, cx, 34, 36, cz, 12, 7, P.limeDark, 'ashlar');

  // 4 cardinal lion/sun-mask gilded brass spouts on lower pedestal (pointing outward over dry basin)
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const mx = cx + dx * 9;
    const mz = cz + dz * 9;
    boxSafe(g, mx - 1, 25, mz - 1, mx + 1, 29, mz + 1, P.brassDark, 'brass');
    drawBeam(g, [mx, 27, mz], [cx + dx * 15, 25, cz + dz * 15], 1.35, 1.0, P.brassBright, 'brass');
    // Dark iron spout nozzle bore facing dry basin
    setSafe(g, cx + dx * 15, 25, cz + dz * 15, P.ironDark, 'iron');
    // Crowned brass sun rays framing lion mask
    setSafe(g, cx + dx * 9, 30, cz + dz * 9, P.brassBright, 'brass');
    setSafe(g, cx + dx * 9 + dz * 2, 27, cz + dz * 9 + dx * 2, P.brassBright, 'brass');
    setSafe(g, cx + dx * 9 - dz * 2, 27, cz + dz * 9 - dx * 2, P.brassBright, 'brass');
  }

  // --- Second-tier octagonal elevated catch bowl (y = 37..46, rOut = 22, DRY mosaic) ---
  for (let y = 37; y <= 43; y += 1) {
    const t = (y - 37) / 6;
    const rOut = Math.round(lerp(11, 21, Math.pow(t, 0.72)));
    const chOut = Math.round(rOut * 0.56);
    if (y <= 39) {
      drawOctSlab(g, cx, y, y, cz, rOut, chOut, P.limeXY, 'ashlar');
    } else {
      drawOctRing(g, cx, y, y, cz, rOut, chOut, rOut - 4, Math.round((rOut - 4) * 0.56), P.limeXY, 'ashlar');
      // Dry recessed teal-glaze floor/wall lining inside mid tier bowl
      if (y === 40) {
        drawOctSlab(g, cx, y, y, cz, rOut - 3, Math.round((rOut - 3) * 0.56), P.tealMosaic, 'glaze');
      } else {
        drawOctRing(g, cx, y, y, cz, rOut - 3, Math.round((rOut - 3) * 0.56), rOut - 4, Math.round((rOut - 4) * 0.56), P.tealMosaicBright, 'glaze');
      }
    }
  }
  // Scalloped projecting lip + 4 brass overflow spouts
  drawOctRing(g, cx, 44, 45, cz, 22, 12, 17, 10, P.limeTrim, 'ashlar');
  drawOctRing(g, cx, 46, 46, cz, 23, 13, 17, 10, P.limeXZ, 'ashlar');
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawBeam(g, [cx + dx * 20, 44, cz + dz * 20], [cx + dx * 26, 41, cz + dz * 26], 1.25, 0.95, P.brassBright, 'brass');
    setSafe(g, cx + dx * 26, 41, cz + dz * 26, P.ironDark, 'iron');
    // Subtle scalloped brass clasp under rim
    boxSafe(g, cx + dx * 21 - dz, 42, cz + dz * 21 - dx, cx + dx * 21 + dz, 43, cz + dz * 21 + dx, P.brass, 'brass');
  }

  // --- Upper fluted pedestal & third lotus bowl (y = 40..62) ---
  drawCylinder(g, cx, 40, 52, cz, 6.2, 4.4, P.limeXY, 'ashlar');
  drawDisc(g, cx, 48, cz, 5.8, P.brass, 'brass');
  drawDisc(g, cx, 53, cz, 6.5, P.limeTrim, 'ashlar');
  for (let y = 54; y <= 60; y += 1) {
    const t = (y - 54) / 6;
    const rOut = Math.round(lerp(5.5, 11, Math.pow(t, 0.72)));
    const chOut = Math.round(rOut * 0.56);
    if (y <= 56) {
      drawOctSlab(g, cx, y, y, cz, rOut, chOut, P.limeTrim, 'ashlar');
    } else {
      drawOctRing(g, cx, y, y, cz, rOut, chOut, Math.max(2, rOut - 3), Math.max(1, Math.round((rOut - 3) * 0.56)), P.limeTrim, 'ashlar');
      if (y === 57) {
        drawOctSlab(g, cx, y, y, cz, rOut - 2, Math.round((rOut - 2) * 0.56), P.tealMosaicBright, 'glaze');
      }
    }
  }
  drawOctRing(g, cx, 61, 61, cz, 12, 7, 8, 4, P.brass, 'brass');
  // 4 thick upper petal overflow brass spouts on diagonals (survive LOD1 cleanly!)
  for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    drawBeam(g, [cx + dx * 6, 59, cz + dz * 6], [cx + dx * 10, 57, cz + dz * 10], 1.25, 1.05, P.brassBright, 'brass');
  }

  // --- Gilded brass Morningstar radiant sun-finial crown (y = 57..84 -> 3.44m!) ---
  drawCylinder(g, cx, 57, 65, cz, 3.8, 2.4, P.brassDark, 'brass');
  // Sculpted brass finial urn orb cradling sunburst disc
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dy, dz) <= 3.3) {
          setSafe(g, cx + dx, 67 + dy, cz + dz, Math.abs(dy) <= 0.6 ? P.brassBright : P.brass, 'brass');
        }
      }
    }
  }
  // Dramatic crisp 2-vox thick 8-ray radiant sunburst finial disc (XY & ZY!)
  for (const plane of ['xy', 'zy']) {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const len = (i % 2 === 0) ? 11.8 : 7.6;
      const ex = Math.cos(a) * len;
      const ey = Math.sin(a) * len;
      const p1 = plane === 'xy' ? [cx + ex, 73 + ey, cz] : [cx, 73 + ey, cz + ex];
      drawBeam(g, [cx, 73, cz], p1, 1.25, 0.72, (i % 2 === 0) ? P.brassBright : P.brass, 'brass');
    }
  }
  // Central blue enamel sun-face boss + tall tip spike reaching y = 84
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.hypot(dx, dy) <= 2.2) {
        setSafe(g, cx + dx, 73 + dy, cz + 2, P.royalBlueGlaze, 'glaze');
        setSafe(g, cx + dx, 73 + dy, cz - 2, P.royalBlueGlaze, 'glaze');
      }
    }
  }
  drawBeam(g, [cx, 72, cz], [cx, 84, cz], 1.15, 0.6, P.brassBright, 'brass');

  return finishPlazaMonument(id, g, ctx, {
    polityId: 'kingdom_morningstar',
    forbidStaticWater: true,
    fluidContainers: Object.freeze([
      Object.freeze({
        id: 'plaza_fountain_main_basin',
        kind: 'open_octagonal_tiered_fountain',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: 2150.0,
        rimY: 0.76,
        material: 'glaze',
      }),
      Object.freeze({
        id: 'plaza_fountain_mid_bowl',
        kind: 'open_octagonal_catch_bowl',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: 280.0,
        rimY: 1.88,
        material: 'glaze',
      }),
    ]),
  });
}

// ============================================================================
// 2. plz_clockwork_astronomical_sundial_pillar (~2.40 x 3.60 x 2.40m, vs = 0.04m)
//    Stepped marble zodiac plinth supporting gilded brass clockwork gears,
//    astronomical gnomon & orthogonal 6-connected planetary dial rings with
//    subtle cerulean `emissive_rune` hour markers.
// ============================================================================
export function buildClockworkAstronomicalSundialPillar(ctx = {}) {
  const id = 'plz_clockwork_astronomical_sundial_pillar';
  const vs = 0.04;
  const mats = [
    'ashlar', 'stone', 'brass', 'iron', 'forged_metal', 'glaze', 'emissive_rune', 'plaster',
  ];
  const g = makePlazaGrid(68, 96, 68, vs, mats);
  const P = makePlazaPalettes();
  const cx = 34;
  const cz = 34;

  // Stepped octagonal dark-slate & veined cream-marble zodiac plinth (r = 30 -> 2.40m, y = 0..10)
  drawOctSlab(g, cx, 0, 2, cz, 29, 17, (x, y, z) => (
    y === 2 ? P.marbleDark(x, y, z) : P.graniteDark(x, y, z)
  ), 'stone');
  drawOctSlab(g, cx, 3, 6, cz, 25, 14, (x, y, z) => (
    y === 6 ? P.limeXZ(x, y, z) : P.marbleVeined(x, y, z)
  ), 'ashlar');
  drawOctSlab(g, cx, 7, 9, cz, 21, 12, P.graniteXY, 'stone');
  drawOctSlab(g, cx, 10, 10, cz, 22, 12, P.brassDark, 'brass');

  // Cardinal brass compass direction plates inlaid into lower plinth step
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    boxSafe(g, cx + dx * 23 - dz * 2, 3, cz + dz * 23 - dx * 2, cx + dx * 26 + dz * 2, 6, cz + dz * 26 + dx * 2, P.brass, 'brass');
    // Subtle 2x2 cerulean emissive compass marker on the outer plinth step
    boxSafe(g, cx + dx * 26 - Math.abs(dz), 1, cz + dz * 26 - Math.abs(dx), cx + dx * 27, 2, cz + dz * 27, P.ceruleanDeep, 'emissive_rune');
  }

  // Tapered octagonal veined-marble pedestal column (y = 11..41)
  drawOctSlab(g, cx, 11, 38, cz, 15, 8, (x, y, z) => (
    Math.abs(x - cx) > Math.abs(z - cz) ? P.limeZY(x, y, z) : P.marbleVeined(x, y, z)
  ), 'ashlar');

  // 4 recessed clockwork gear inspection alcoves with visible interlocking brass gears
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const faceX = cx + dx * 15;
    const faceZ = cz + dz * 15;
    // Clear shallow recessed chamber
    g.clearBox(
      Math.min(faceX - Math.abs(dz) * 5, cx + dx * 11),
      15,
      Math.min(faceZ - Math.abs(dx) * 5, cz + dz * 11),
      Math.max(faceX + Math.abs(dz) * 5, cx + dx * 11),
      34,
      Math.max(faceZ + Math.abs(dx) * 5, cz + dz * 11)
    );
    // Dark indigo enameled interior backing plate
    boxSafe(
      g,
      cx + dx * 11 - Math.abs(dz) * 5, 15, cz + dz * 11 - Math.abs(dx) * 5,
      cx + dx * 11 + Math.abs(dz) * 5, 34, cz + dz * 11 + Math.abs(dx) * 5,
      P.indigoEnamel, 'glaze'
    );
    // Bronze arched frame pilasters framing gear alcove
    boxSafe(g, faceX - Math.abs(dz) * 6, 14, faceZ - Math.abs(dx) * 6, faceX + Math.abs(dz) * 6, 15, faceZ + Math.abs(dx) * 6, P.bronzeDark, 'brass');
    boxSafe(g, faceX - Math.abs(dz) * 6, 34, faceZ - Math.abs(dx) * 6, faceX + Math.abs(dz) * 6, 36, faceZ + Math.abs(dx) * 6, P.bronzeDark, 'brass');
    for (const s of [-5, 5]) {
      boxSafe(g, faceX + dz * s, 15, faceZ + dx * s, faceX + dz * s, 34, faceZ + dx * s, P.bronze, 'brass');
    }
    // Lower large toothed brass gear (cardinal 6-connected teeth, zero diagonal floaters!)
    const gCenterX = cx + dx * 13;
    const gCenterZ = cz + dz * 13;
    for (let u = -4; u <= 4; u += 1) {
      for (let v = -4; v <= 4; v += 1) {
        const d = Math.hypot(u, v);
        if (d <= 3.65 && (d >= 1.9 || d <= 1.25 || u === 0 || v === 0)) {
          setSafe(
            g,
            gCenterX + dz * u,
            22 + v,
            gCenterZ + dx * u,
            d < 1.25 ? P.iron : (d >= 2.7 ? P.brassBright : P.brass),
            d < 1.25 ? 'iron' : 'brass'
          );
        }
      }
    }
    // 4 crisp cardinal gear teeth firmly attached to outer rim
    for (const [tu, tv] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) {
      boxSafe(
        g,
        gCenterX + dz * tu - Math.abs(dx) * 0,
        22 + tv - (tu !== 0 ? 1 : 0),
        gCenterZ + dx * tu,
        gCenterX + dz * tu + Math.abs(dz) * 0,
        22 + tv + (tu !== 0 ? 1 : 0),
        gCenterZ + dx * tu,
        P.brassBright, 'brass'
      );
      if (tv !== 0) {
        setSafe(g, gCenterX + dz * 1, 22 + tv, gCenterZ + dx * 1, P.brassBright, 'brass');
        setSafe(g, gCenterX - dz * 1, 22 + tv, gCenterZ - dx * 1, P.brassBright, 'brass');
      }
    }
    // Upper smaller iron cog meshing cleanly at y = 29
    for (let u = -2; u <= 2; u += 1) {
      for (let v = -2; v <= 2; v += 1) {
        const d = Math.hypot(u, v);
        if (d <= 2.35) {
          setSafe(g, gCenterX + dz * (u + 2), 29 + v, gCenterZ + dx * (u + 2), d < 0.9 ? P.brassBright : P.ironDark, d < 0.9 ? 'brass' : 'forged_metal');
        }
      }
    }
    // Central vertical brass drive rod bridging gears to pedestal top
    drawBeam(g, [gCenterX, 15, gCenterZ], [gCenterX, 39, gCenterZ], 0.75, 0.75, P.brassDark, 'brass');
  }

  // Zodiac frieze cornice collar with deep indigo enamel band & 12 cerulean hour markers (y = 38..43)
  drawOctSlab(g, cx, 38, 41, cz, 17, 9, P.indigoEnamel, 'glaze');
  drawOctSlab(g, cx, 37, 37, cz, 18, 10, P.brass, 'brass');
  drawOctSlab(g, cx, 42, 43, cz, 19, 11, P.limeTrim, 'ashlar');
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const isCard = (i % 2) === 0;
    const mr = isCard ? 17.5 : 16.0;
    const mx = Math.round(cx + Math.cos(a) * mr);
    const mz = Math.round(cz + Math.sin(a) * mr);
    // 2x2 cerulean emissive hour blocks so markers shine brightly at LOD0 & LOD1
    boxSafe(g, mx, 39, mz, mx, 40, mz, P.ceruleanCore, 'emissive_rune');
    drawBeam(g, [mx, 39, mz], [mx + Math.round(-Math.sin(a)), 40, mz + Math.round(Math.cos(a))], 0.65, 0.65, P.ceruleanCore, 'emissive_rune');
  }

  // Horizontal sculpted sundial table plate (y = 44..45, r = 18) with 2-vox deep parchment ring so plaster survives LOD1!
  drawDisc(g, cx, 44, cz, 18.2, P.brassDark, 'brass');
  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 17.4) continue;
      if (d > 15.6) {
        setSafe(g, cx + dx, 45, cz + dz, P.brassBright, 'brass');
      } else if (d > 12.6) {
        const seg = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * 12);
        if (seg % 2 === 0) {
          setSafe(g, cx + dx, 45, cz + dz, P.indigoEnamel, 'glaze');
        } else {
          setSafe(g, cx + dx, 44, cz + dz, P.parchment, 'plaster');
          setSafe(g, cx + dx, 45, cz + dz, P.parchment, 'plaster');
        }
      } else {
        const isRay = Math.abs(Math.sin(Math.atan2(dz, dx) * 6)) < 0.08;
        setSafe(g, cx + dx, 45, cz + dz, isRay ? P.iron : P.marbleVeined, isRay ? 'iron' : 'ashlar');
      }
    }
  }
  // 4 cardinal glowing cerulean hour pips embedded in dial rim (2x2 footprint each)
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const px = cx + dx * 14;
    const pz = cz + dz * 14;
    boxSafe(g, px - Math.abs(dz), 45, pz - Math.abs(dx), px + dx, 46, pz + dz, P.ceruleanCore, 'emissive_rune');
  }

  // Central carved brass & iron bearing pedestal lifting the armillary cradle
  drawCylinder(g, cx, 45, 53, cz, 4.4, 3.2, P.brassDark, 'brass');
  drawDisc(g, cx, 48, cz, 4.8, P.brassBright, 'brass');

  // --- Astronomical Armillary Sphere centered at (cx, cy = 65, cz), r = 20 ---
  const cy = 65;
  // 4 sweeping forged-iron & brass volute cradle arms supporting horizon ring cleanly
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawPolyline(g, [
      [cx + dx * 14, 44, cz + dz * 14, 1.35],
      [cx + dx * 20, 50, cz + dz * 20, 1.2],
      [cx + dx * 22, 58, cz + dz * 22, 1.15],
      [cx + dx * 20, cy, cz + dz * 20, 1.25],
    ], P.iron, 'forged_metal');
    // Gilded brass joint boss on each cradle elbow
    drawBeam(g, [cx + dx * 20, 50, cz + dz * 20], [cx + dx * 21, 51, cz + dz * 21], 1.45, 1.2, P.brass, 'brass');
  }

  // 1) Horizontal Horizon Ring (XZ plane, r = 20, 2-vox thick brass band)
  drawRing3D(g, [cx, cy, cz], 20, 1.35, [1, 0, 0], [0, 0, 1], (x, y, z) => (
    ((Math.round(Math.atan2(z - cz, x - cx) * 6)) & 1) === 0 ? P.brassBright : P.brass
  ), 'brass', 96);
  // 4 cerulean emissive azimuth hour markers seated squarely on Horizon Ring
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    boxSafe(g, cx + dx * 20 - 1, cy - 1, cz + dz * 20 - 1, cx + dx * 20 + 1, cy + 1, cz + dz * 20 + 1, P.ceruleanCore, 'emissive_rune');
  }

  // 2) Vertical Meridian Ring (YZ plane, r = 19)
  drawRing3D(g, [cx, cy, cz], 19, 1.2, [0, 1, 0], [0, 0, 1], P.brass, 'brass', 96);

  // 3) Orthogonal Equatorial Ring (XY plane, r = 17.5)
  drawRing3D(g, [cx, cy, cz], 17.5, 1.1, [1, 0, 0], [0, 1, 0], P.brassDark, 'brass', 88);

  // 4) Tilted Ecliptic Zodiac Band (~24 deg inclination) with indigo enamel core & glowing hour pips
  const tilt = 0.42;
  const eclU = [1, 0, 0];
  const eclV = [0, Math.cos(tilt), Math.sin(tilt)];
  drawRing3D(g, [cx, cy, cz], 15.6, 1.35, eclU, eclV, P.indigoEnamel, 'glaze', 84);
  drawRing3D(g, [cx, cy + 1.2, cz], 15.8, 0.72, eclU, eclV, P.brassBright, 'brass', 84);
  drawRing3D(g, [cx, cy - 1.2, cz], 15.8, 0.72, eclU, eclV, P.brassBright, 'brass', 84);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + 0.26;
    const px = cx + eclU[0] * Math.cos(a) * 16.0 + eclV[0] * Math.sin(a) * 16.0;
    const py = cy + eclU[1] * Math.cos(a) * 16.0 + eclV[1] * Math.sin(a) * 16.0;
    const pz = cz + eclU[2] * Math.cos(a) * 16.0 + eclV[2] * Math.sin(a) * 16.0;
    boxSafe(g, px, py, pz, px + 1, py + 1, pz + 1, P.ceruleanCore, 'emissive_rune');
  }

  // Central gilded brass Sun-sphere + vertical pillar connecting cleanly down to bearing pedestal
  drawBeam(g, [cx, 51, cz], [cx, cy, cz], 1.3, 1.15, P.brassDark, 'brass');
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dy, dz) <= 3.7) {
          setSafe(g, cx + dx, cy + dy, cz + dz, dy > 0 ? P.brassBright : P.brass, 'brass');
        }
      }
    }
  }

  // 3 orbiting glazed planetary beads mounted on 2-vox thick rigid iron spoke arms (LOD1 safe!)
  const planets = [
    { dir: [0.85, 0.15, 0.50], dist: 10.5, r: 2.1, col: P.planetMars },
    { dir: [-0.62, 0.28, -0.73], dist: 11.8, r: 2.3, col: P.planetEarth },
    { dir: [-0.20, -0.45, 0.87], dist: 8.8, r: 1.7, col: P.planetMoon },
  ];
  for (const pl of planets) {
    const px = cx + pl.dir[0] * pl.dist;
    const py = cy + pl.dir[1] * pl.dist;
    const pz = cz + pl.dir[2] * pl.dist;
    drawBeam(g, [cx, cy, cz], [px, py, pz], 1.1, 1.0, P.iron, 'iron');
    const ir = Math.ceil(pl.r + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (Math.hypot(dx, dy, dz) <= pl.r + 0.1) {
            setSafe(g, px + dx, py + dy, pz + dz, pl.col, 'glaze');
          }
        }
      }
    }
  }

  // Dramatic angled astronomical gnomon arrow shaft slicing through central sun-sphere
  drawBeam(g, [cx, 48, cz - 14], [cx, 82, cz + 15], 1.1, 0.9, P.brassBright, 'brass');
  // Broad triangular gnomon pointer arrowhead & counterweight crescent tail
  drawBeam(g, [cx, 82, cz + 15], [cx, 86, cz + 18], 1.75, 0.6, P.brassBright, 'brass');
  boxSafe(g, cx - 1, 79, cz + 11, cx + 1, 81, cz + 14, P.iron, 'forged_metal');
  boxSafe(g, cx - 2, 47, cz - 16, cx + 2, 50, cz - 13, P.brassDark, 'brass');

  // Top celestial crown spire & cerulean star-gem reaching y = 89 (90 * 0.04 = 3.60m!)
  drawBeam(g, [cx, 83, cz], [cx, 89, cz], 1.25, 0.7, P.brassBright, 'brass');
  boxSafe(g, cx - 1, 85, cz - 1, cx + 1, 87, cz + 1, P.ceruleanCore, 'emissive_rune');
  setSafe(g, cx, 89, cz, P.brassBright, 'brass');

  return finishPlazaMonument(id, g, ctx, {
    polityId: 'commonwealth_copperanvil',
    secondaryPolityId: 'silver_spire_academy',
  });
}

// ============================================================================
// 3. plz_royal_mail_stagecoach_carriage (~2.20 x 2.72 x 4.40m, vs = 0.04m)
//    Royal-blue & walnut 4-wheel passenger stagecoach facing +Z with 2-vox
//    spoked brass-rimmed wheels, raised coachman bench, iron roof baggage rail
//    with leather trunks, gilded heraldic doors & twin glowing brass lanterns.
// ============================================================================
export function buildRoyalMailStagecoachCarriage(ctx = {}) {
  const id = 'plz_royal_mail_stagecoach_carriage';
  const vs = 0.04;
  const mats = [
    'timber', 'glaze', 'brass', 'iron', 'forged_metal', 'fur', 'fabric', 'glass', 'emissive_rune', 'thatch',
  ];
  const g = makePlazaGrid(62, 74, 118, vs, mats);
  const P = makePlazaPalettes();
  const cx = 31;
  const cz = 59; // Z span: 4..113 = 110 vox = 4.40m!

  // Helper: authentic 2-vox thick spoked stagecoach wheel in YZ plane at wheelX, hubY, hubZ
  function drawSpokedWheel(wheelX, hubY, hubZ, radius, outDir) {
    // 1) Iron outer tire rim (2 vox thick radially, 2 vox wide axially -> rock-solid LOD1 grounding!)
    const rimIn = radius - 1.9;
    for (let dz = -radius - 1; dz <= radius + 1; dz += 1) {
      for (let dy = -radius - 1; dy <= radius + 1; dy += 1) {
        const d = Math.hypot(dz, dy);
        if (d <= radius + 0.12 && d >= rimIn) {
          const isBrass = d < rimIn + 0.85;
          const isTire = d >= radius - 0.85;
          const wy = hubY + dy;
          if (wy < 0) continue;
          const colFn = isTire ? P.ironDark : (isBrass ? P.brass : P.walnutZY);
          const mat = isTire ? 'iron' : (isBrass ? 'brass' : 'timber');
          setSafe(g, wheelX, wy, hubZ + dz, colFn, mat);
          setSafe(g, wheelX + outDir, wy, hubZ + dz, colFn, mat);
          // Flat grounded contact patch at y = 0..1 spanning wide enough to guarantee minY === 0 at LOD1
          if (wy <= 1 && Math.abs(dz) <= 3) {
            setSafe(g, wheelX, wy, hubZ + dz, P.ironDark, 'iron');
            setSafe(g, wheelX + outDir, wy, hubZ + dz, P.ironDark, 'iron');
          }
        }
      }
    }
    // 2) Walnut wood felloe ring just inside brass rim
    for (let dz = -radius; dz <= radius; dz += 1) {
      for (let dy = -radius; dy <= radius; dy += 1) {
        const d = Math.hypot(dz, dy);
        if (d < rimIn && d >= rimIn - 1.6) {
          const wy = hubY + dy;
          if (wy < 0) continue;
          setSafe(g, wheelX, wy, hubZ + dz, P.walnutZY, 'timber');
          setSafe(g, wheelX + outDir, wy, hubZ + dz, P.walnutZY, 'timber');
        }
      }
    }
    // 3) 8 radial 2-vox thick wooden spokes (supercovered 6-connected & LOD1 safe!)
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const ez = Math.cos(a) * (radius - 1.5);
      const ey = Math.sin(a) * (radius - 1.5);
      drawBeam(g, [wheelX, hubY, hubZ], [wheelX, hubY + ey, hubZ + ez], 1.15, 0.98, P.walnutZY, 'timber');
      drawBeam(g, [wheelX + outDir, hubY, hubZ], [wheelX + outDir, hubY + ey, hubZ + ez], 1.0, 0.88, P.oakZY, 'timber');
    }
    // 4) Turned brass-capped hub nave projecting outward
    for (let ox = -1; ox <= 2; ox += 1) {
      const hx = wheelX + outDir * ox;
      const hr = ox === 2 ? 1.8 : (ox === 1 ? 2.6 : 3.0);
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dy = -3; dy <= 3; dy += 1) {
          if (Math.hypot(dz, dy) <= hr) {
            const colFn = ox === 2 ? P.brassBright : (ox === 1 ? P.brass : P.walnutZY);
            const mat = ox >= 1 ? 'brass' : 'timber';
            setSafe(g, hx, hubY + dy, hubZ + dz, colFn, mat);
          }
        }
      }
    }
  }

  // --- 4 Spoked Wheels (Rear R=14 -> hubY=14, Front R=10 -> hubY=10) ---
  const rearZ = cz - 29;
  const frontZ = cz + 25;
  drawSpokedWheel(cx - 25, 14, rearZ, 14, -1);
  drawSpokedWheel(cx + 25, 14, rearZ, 14, 1);
  drawSpokedWheel(cx - 24, 10, frontZ, 10, -1);
  drawSpokedWheel(cx + 24, 10, frontZ, 10, 1);
  // Width check: cx ± 27 -> 55 vox = 2.20m exact!

  // --- Iron axle trees, perch beams, C-springs & front draft hitch pole ---
  boxSafe(g, cx - 25, 13, rearZ - 1, cx + 25, 15, rearZ + 1, P.ironDark, 'forged_metal');
  boxSafe(g, cx - 24, 9, frontZ - 1, cx + 24, 11, frontZ + 1, P.ironDark, 'forged_metal');
  // Twin heavy longitudinal undercarriage perch beams + cross bolsters
  for (const sx of [-9, 9]) {
    drawBeam(g, [cx + sx, 11, frontZ], [cx + sx, 15, rearZ], 1.35, 1.35, P.ironDark, 'forged_metal');
  }
  boxSafe(g, cx - 18, 15, rearZ - 2, cx + 18, 17, rearZ + 2, P.walnutXZ, 'timber');
  boxSafe(g, cx - 17, 11, frontZ - 2, cx + 17, 13, frontZ + 2, P.walnutXZ, 'timber');
  // Fifth-wheel steering iron turntable ring on front bolster
  drawDisc(g, cx, 13, frontZ, 8.5, P.iron, 'iron');

  // 4 sweeping forged-iron C-leaf springs rising to support suspended body thoroughbraces
  for (const sx of [-16, 16]) {
    // Rear C-springs arching from rear axle bolster up to rear boot & coach rear
    drawPolyline(g, [
      [cx + sx, 16, rearZ, 1.2],
      [cx + sx, 22, rearZ - 6, 1.15],
      [cx + sx, 29, rearZ - 4, 1.1],
      [cx + sx, 31, rearZ + 2, 1.1],
    ], P.iron, 'forged_metal');
    drawBeam(g, [cx + sx, 30, rearZ + 1], [cx + sx, 22, rearZ + 7], 0.95, 0.95, P.leatherStrap, 'fur');
    // Front elliptic springs under coachman boot
    drawPolyline(g, [
      [cx + sx, 13, frontZ, 1.15],
      [cx + sx, 18, frontZ + 5, 1.05],
      [cx + sx, 23, frontZ, 1.05],
      [cx + sx, 22, frontZ - 7, 1.05],
    ], P.iron, 'forged_metal');
    // Leather brace bridging front springs to body floor
    drawBeam(g, [cx + sx, 22, frontZ - 6], [cx + sx, 20, cz + 14], 0.95, 0.95, P.leatherStrap, 'fur');
  }

  // Front double-tree hitch swingletree & tapered draft stub-pole extending to z = 113 (4.40m!)
  boxSafe(g, cx - 15, 12, frontZ + 9, cx + 15, 13, frontZ + 11, P.walnutXZ, 'timber');
  drawBeam(g, [cx - 6, 12, frontZ], [cx - 4, 12, frontZ + 10], 1.0, 0.95, P.ironDark, 'iron');
  drawBeam(g, [cx + 6, 12, frontZ], [cx + 4, 12, frontZ + 10], 1.0, 0.95, P.ironDark, 'iron');
  // Central draft pole projecting forward with brass yoke ring tip at z = cz + 54 (113)
  drawBeam(g, [cx, 12, frontZ + 9], [cx, 13, cz + 54], 1.3, 0.95, P.walnutXZ, 'timber');
  boxSafe(g, cx - 1, 12, cz + 52, cx + 1, 14, cz + 54, P.brassBright, 'brass');
  for (const sx of [-13, 13]) {
    boxSafe(g, cx + sx - 1, 12, frontZ + 11, cx + sx + 1, 13, frontZ + 12, P.brass, 'brass');
  }

  // --- Curved royal-blue & walnut passenger cabin (z = cz-23 .. cz+15, y = 17..52) ---
  const zBack = cz - 23;
  const zFront = cz + 15;
  const zDoorMid = Math.round((zBack + zFront) * 0.5);

  // Underfloor chassis sills linking suspension securely to cabin belly
  boxSafe(g, cx - 15, 16, zBack, cx + 15, 18, zFront, P.walnutXZ, 'timber');
  // Tumblehome lower boat-belly body shell (curves outward y = 18..33, upright y = 34..51)
  for (let y = 18; y <= 51; y += 1) {
    const bellyT = clamp((y - 18) / 14, 0, 1);
    const hw = y <= 32 ? Math.round(lerp(14, 19, Math.sin(bellyT * Math.PI * 0.5))) : 19;
    const isTrim = y === 33 || y === 34 || y === 51 || y === 18;
    const isWindowBand = y >= 37 && y <= 47;
    // Lower solid paneled royal-blue cabin with walnut corner pillars
    if (!isWindowBand) {
      boxSafe(g, cx - hw, y, zBack, cx + hw, y, zFront, isTrim ? P.walnutXY : P.royalBlueGlaze, isTrim ? 'timber' : 'glaze');
      // Brass belt-line pinstripe molding
      if (y === 34 || y === 50) {
        boxSafe(g, cx - hw, y, zBack, cx - hw, y, zFront, P.brass, 'brass');
        boxSafe(g, cx + hw, y, zBack, cx + hw, y, zFront, P.brass, 'brass');
        boxSafe(g, cx - hw, y, zBack, cx + hw, y, zBack, P.brass, 'brass');
        boxSafe(g, cx - hw, y, zFront, cx + hw, y, zFront, P.brass, 'brass');
      }
      // Walnut corner vertical framing
      for (const sx of [-hw, hw]) {
        for (const sz of [zBack, zFront]) {
          setSafe(g, cx + sx, y, sz, P.walnutXY, 'timber');
          setSafe(g, cx + sx - Math.sign(sx), y, sz, P.walnutXY, 'timber');
        }
      }
      // Crisp lower dark-blue frame border around cabin side doors
      if (y >= 21 && y <= 31) {
        for (const sx of [-hw, hw]) {
          for (let z = zDoorMid - 7; z <= zDoorMid + 7; z += 1) {
            const isDoorEdge = z === zDoorMid - 7 || z === zDoorMid + 7 || y === 21 || y === 31;
            setSafe(g, cx + sx, y, z, isDoorEdge ? P.brassDark : P.royalBlueBright, isDoorEdge ? 'brass' : 'glaze');
          }
        }
      }
    } else {
      // Upper cabin window band: hollow interior + glazed mullions + crimson curtains inside!
      // Outer walnut pillars (front/rear corners + door jambs)
      for (const sx of [-hw, hw]) {
        for (const sz of [zBack, zBack + 1, zBack + 2, zFront - 2, zFront - 1, zFront]) {
          setSafe(g, cx + sx, y, sz, P.walnutZY, 'timber');
          setSafe(g, cx + sx - Math.sign(sx), y, sz, P.walnutZY, 'timber');
        }
        // Door frame mullions flanking central coach door window
        for (const dz of [-8, -7, 7, 8]) {
          setSafe(g, cx + sx, y, zDoorMid + dz, P.walnutZY, 'timber');
          setSafe(g, cx + sx - Math.sign(sx), y, zDoorMid + dz, P.walnutZY, 'timber');
        }
        // Clear recessed glass side & door windows
        for (let z = zBack + 3; z <= zFront - 3; z += 1) {
          if (Math.abs(z - zDoorMid) === 7 || Math.abs(z - zDoorMid) === 8) continue;
          setSafe(g, cx + sx - Math.sign(sx), y, z, P.coachGlass, 'glass');
        }
        // Draped crimson-velvet interior curtain edges behind glass
        for (const czOff of [-14, -13, -6, 6, 13, 14]) {
          setSafe(g, cx + sx - Math.sign(sx) * 2, y, zDoorMid + czOff, P.crimson, 'fabric');
        }
      }
      // Front & rear recessed cab walls with clear glass panes
      for (const sz of [zBack, zFront]) {
        for (let x = cx - hw + 2; x <= cx + hw - 2; x += 1) {
          if (Math.abs(x - cx) <= 10) {
            setSafe(g, x, y, sz - Math.sign(sz - cz), P.coachGlass, 'glass');
            if (Math.abs(x - cx) === 0) setSafe(g, x, y, sz, P.walnutXY, 'timber');
          } else {
            setSafe(g, x, y, sz, P.walnutXY, 'timber');
          }
        }
      }
    }
  }
  // Clear hollow passenger interior slightly and place cushioned leather bench seat visible inside
  g.clearBox(cx - 16, 35, zBack + 2, cx + 16, 49, zFront - 2);
  boxSafe(g, cx - 15, 29, zBack + 2, cx + 15, 34, zBack + 9, P.leatherSeat, 'fur');
  boxSafe(g, cx - 15, 29, zFront - 9, cx + 15, 34, zFront - 2, P.leatherSeat, 'fur');
  // Re-seat crimson velvet curtain edges & interior cab floor neatly so nothing floats
  for (const sx of [-17, 17]) {
    for (const zc of [zDoorMid - 14, zDoorMid - 6, zDoorMid + 6, zDoorMid + 14]) {
      boxSafe(g, cx + sx, 36, zc, cx + sx, 49, zc, P.crimson, 'fabric');
    }
  }

  // Gilded brass heraldic Morningstar crest emblem & door handles on BOTH cabin doors
  for (const sx of [-19, 19]) {
    const out = Math.sign(sx);
    // Sunburst crest disc centered on lower door panel
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d <= 2.9) {
          setSafe(g, cx + sx + out, 26 + dy, zDoorMid + dz, d < 1.3 ? P.brassBright : (d < 2.2 ? P.brass : P.crimsonBright), d < 2.2 ? 'brass' : 'fabric');
        }
      }
    }
    // Raised brass door handle latch
    boxSafe(g, cx + sx + out, 31, zDoorMid + 5, cx + sx + out, 33, zDoorMid + 6, P.brassBright, 'brass');
    // Lower folding iron passenger entry footboard tucked beneath each door (braced up to sill!)
    boxSafe(g, cx + out * 16, 10, zDoorMid - 5, cx + out * 21, 11, zDoorMid + 5, P.ironDark, 'iron');
    boxSafe(g, cx + out * 16, 11, zDoorMid - 4, cx + out * 16, 17, zDoorMid - 3, P.iron, 'forged_metal');
    boxSafe(g, cx + out * 16, 11, zDoorMid + 3, cx + out * 16, 17, zDoorMid + 4, P.iron, 'forged_metal');
  }

  // --- Raised forward coachman driver box & curved dash (z = cz+15..cz+38) ---
  // Boot cargo trunk under coachman bench
  boxSafe(g, cx - 15, 19, zFront, cx + 15, 41, cz + 29, P.walnutXY, 'timber');
  boxSafe(g, cx - 15, 22, zFront + 2, cx + 15, 39, cz + 29, P.royalBlueDark, 'glaze');
  boxSafe(g, cx - 14, 41, zFront, cx + 14, 42, cz + 29, P.walnutXZ, 'timber');
  // Padded russet-crimson leather coachman bench + backrest + brass armrest rails
  boxSafe(g, cx - 16, 43, cz + 17, cx + 16, 46, cz + 28, P.leatherSeat, 'fur');
  boxSafe(g, cx - 16, 47, cz + 15, cx + 16, 51, cz + 18, P.leatherDark, 'fur');
  for (const sx of [-16, 16]) {
    drawPolyline(g, [
      [cx + sx, 46, cz + 17, 0.75],
      [cx + sx, 49, cz + 17, 0.75],
      [cx + sx, 49, cz + 27, 0.75],
      [cx + sx, 45, cz + 27, 0.75],
    ], P.brassBright, 'brass');
  }
  // Curved walnut footboard & splash dash apron sloping up toward front axle
  drawPolyline(g, [
    [cx - 14, 24, cz + 28, 1.3],
    [cx - 14, 26, cz + 35, 1.2],
    [cx - 14, 34, cz + 38, 1.1],
  ], P.walnutXY, 'timber');
  drawPolyline(g, [
    [cx + 14, 24, cz + 28, 1.3],
    [cx + 14, 26, cz + 35, 1.2],
    [cx + 14, 34, cz + 38, 1.1],
  ], P.walnutXY, 'timber');
  boxSafe(g, cx - 14, 24, cz + 28, cx + 14, 26, cz + 35, P.walnutXZ, 'timber');
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    const z = Math.round(lerp(cz + 35, cz + 38, t));
    const y = Math.round(lerp(26, 35, t));
    boxSafe(g, cx - 14, y, z, cx + 14, y, z + 1, P.leatherDark, 'fur');
  }
  boxSafe(g, cx - 14, 36, cz + 38, cx + 14, 36, cz + 39, P.brassBright, 'brass');
  // Small gilded brass Morningstar emblem centered on front splash dash apron
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.hypot(dx, dy) <= 2.2) {
        setSafe(g, cx + dx, 31 + dy, cz + 39, Math.hypot(dx, dy) < 1.2 ? P.brassBright : P.brass, 'brass');
      }
    }
  }
  // Small gleaming brass royal-mail coachman horn clipped to right bench armrest
  drawBeam(g, [cx + 17, 45, cz + 22], [cx + 18, 49, cz + 27], 0.65, 1.35, P.brassBright, 'brass');

  // --- Rear angled leather-strapped Royal Mail lockbox boot (z = cz-46..cz-23) ---
  boxSafe(g, cx - 15, 18, cz - 38, cx + 15, 34, zBack, P.leatherDark, 'fur');
  // Sloped upper boot deck sloping toward rear bumper + vertical leather straps & brass royal crest!
  for (let y = 34; y <= 44; y += 1) {
    const t = (y - 34) / 10;
    const zEnd = Math.round(lerp(cz - 38, zBack - 3, t));
    boxSafe(g, cx - 15, y, zEnd, cx + 15, y, zBack, P.leatherRusset, 'fur');
    // Vertical dark leather buckle straps breaking up horizontal stair-stepping
    for (const sx of [-9, 9]) {
      boxSafe(g, cx + sx, y, zEnd - 1, cx + sx + 1, y, zEnd, P.leatherStrap, 'fur');
    }
    // Iron edge corner framing along sloped lid sides
    setSafe(g, cx - 15, y, zEnd, P.iron, 'iron');
    setSafe(g, cx + 15, y, zEnd, P.iron, 'iron');
    if (y === 39) {
      boxSafe(g, cx - 3, y, zEnd - 1, cx + 3, y + 1, zEnd, P.brassBright, 'brass');
    }
  }
  // Forged iron corner guards, leather buckle straps & rear iron step guard
  for (const sx of [-15, 15]) {
    boxSafe(g, cx + sx, 18, cz - 38, cx + sx, 34, cz - 37, P.iron, 'iron');
  }
  for (const sx of [-9, 9]) {
    boxSafe(g, cx + sx, 18, cz - 39, cx + sx + 1, 35, cz - 38, P.leatherStrap, 'fur');
    boxSafe(g, cx + sx, 25, cz - 40, cx + sx + 1, 27, cz - 39, P.brassBright, 'brass');
  }
  // Heavy iron rear trunk guard bar projecting to z = cz - 55 (4.44m rear anchor!)
  drawBeam(g, [cx - 12, 18, cz - 38], [cx - 12, 18, cz - 54], 1.1, 1.0, P.ironDark, 'forged_metal');
  drawBeam(g, [cx + 12, 18, cz - 38], [cx + 12, 18, cz - 54], 1.1, 1.0, P.ironDark, 'forged_metal');
  boxSafe(g, cx - 13, 17, cz - 55, cx + 13, 19, cz - 52, P.ironDark, 'forged_metal');
  boxSafe(g, cx - 11, 19, cz - 51, cx + 11, 20, cz - 41, P.walnutXZ, 'timber');
  // Small glowing amber rear warning tail-lantern centered under boot overhang
  drawOpenLantern(g, cx, 35, cz - 41, 4, 2, P.ironDark, 'forged_metal', P.amberMid);
  drawBeam(g, [cx, 37, cz - 39], [cx, 37, cz - 41], 0.85, 0.85, P.iron, 'forged_metal');

  // --- Cambered waterproof roof, iron luggage railing & strapped travel trunks (y = 51..67) ---
  for (let z = zBack - 1; z <= zFront + 2; z += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const arch = Math.round(2.4 * (1 - (dx / 20) * (dx / 20)));
      boxSafe(g, cx + dx, 51, z, cx + dx, 52 + arch, z, Math.abs(dx) >= 19 ? P.brassDark : P.walnutXZ, Math.abs(dx) >= 19 ? 'brass' : 'timber');
    }
  }
  // Ornate forged-iron perimeter baggage railing around roof deck (y = 53..59)
  const rx0 = cx - 18;
  const rx1 = cx + 18;
  const rz0 = zBack + 1;
  const rz1 = zFront - 1;
  for (let x = rx0; x <= rx1; x += 6) {
    boxSafe(g, x, 53, rz0, x, 59, rz0, P.iron, 'forged_metal');
    boxSafe(g, x, 53, rz1, x, 59, rz1, P.iron, 'forged_metal');
  }
  for (let z = rz0; z <= rz1; z += 6) {
    boxSafe(g, rx0, 53, z, rx0, 59, z, P.iron, 'forged_metal');
    boxSafe(g, rx1, 53, z, rx1, 59, z, P.iron, 'forged_metal');
  }
  boxSafe(g, rx0, 58, rz0, rx1, 59, rz0, P.ironDark, 'iron');
  boxSafe(g, rx0, 58, rz1, rx1, 59, rz1, P.ironDark, 'iron');
  boxSafe(g, rx0, 58, rz0, rx0, 59, rz1, P.ironDark, 'iron');
  boxSafe(g, rx1, 58, rz0, rx1, 59, rz1, P.ironDark, 'iron');
  // Brass ball finials on 4 roof rail corners
  for (const fx of [rx0, rx1]) {
    for (const fz of [rz0, rz1]) {
      boxSafe(g, fx - 1, 59, fz - 1, fx + 1, 60, fz + 1, P.brassBright, 'brass');
    }
  }

  // Stacked buckled travel steamer trunk, emerald parcel, hatbox & rope-tied canvas bedroll
  // Large steamer trunk reaching y = 67 -> 68 * 0.04 = 2.72m exact!
  boxSafe(g, cx - 14, 54, zBack + 4, cx + 6, 65, zBack + 18, P.leatherRusset, 'fur');
  boxSafe(g, cx - 13, 66, zBack + 5, cx + 5, 67, zBack + 17, P.leatherDark, 'fur');
  for (const bx of [cx - 10, cx + 2]) {
    boxSafe(g, bx, 54, zBack + 3, bx + 1, 67, zBack + 19, P.leatherStrap, 'fur');
    boxSafe(g, bx, 60, zBack + 19, bx + 1, 62, zBack + 19, P.brassBright, 'brass');
  }
  // Emerald cloth wrapped parcel beside trunk
  boxSafe(g, cx + 7, 54, zBack + 5, cx + 16, 62, zBack + 16, P.parcelGreen, 'fabric');
  boxSafe(g, cx + 11, 54, zBack + 4, cx + 12, 63, zBack + 17, P.rope, 'thatch');
  // Domed hatbox & rolled canvas bedroll toward front rail
  drawCylinder(g, cx - 9, 54, 62, zFront - 9, 5.2, 5.2, P.leatherDark, 'fur');
  drawDisc(g, cx - 9, 63, zFront - 9, 5.4, P.brass, 'brass');
  for (let x = cx; x <= cx + 15; x += 1) {
    drawBeam(g, [x, 57, zFront - 8], [x, 57, zFront - 8], 2.8, 2.8, P.canvasRoll, 'fabric');
  }
  for (const rx of [cx + 4, cx + 11]) {
    drawBeam(g, [rx, 57, zFront - 8], [rx, 57, zFront - 8], 3.0, 3.0, P.rope, 'thatch');
  }

  // --- Twin glowing brass side-lanterns flanking the coachman bench (emissive_rune!) ---
  // Dark brass/bronze cage hood gives crisp high-contrast lantern silhouette around warm amber core!
  for (const sx of [-1, 1]) {
    const lx = cx + sx * 22;
    const lz = cz + 21;
    // Sweeping forged-iron S-bracket welded cleanly into coachman box corner
    drawPolyline(g, [
      [cx + sx * 15, 42, lz, 1.0],
      [cx + sx * 20, 42, lz, 0.95],
      [lx, 46, lz, 0.9],
    ], P.iron, 'forged_metal');
    drawOpenLantern(g, lx, 53, lz, 6, 2, P.brassDark, 'brass', P.amberMid, P.lanternGlass);
    // Crisp dark forged-iron finial spire atop each lantern hood
    boxSafe(g, lx - 2, 54, lz - 2, lx + 2, 54, lz + 2, P.ironDark, 'forged_metal');
    setSafe(g, lx, 56, lz, P.brassBright, 'brass');
  }

  return finishPlazaMonument(id, g, ctx, {
    polityId: 'kingdom_morningstar',
    secondaryPolityId: 'kingdom_greyharbor_south',
    forwardAxis: '+Z',
  });
}

export const PLAZA_A_BUILDERS = Object.freeze({
  plz_morningstar_tiered_sun_fountain: buildMorningstarTieredSunFountain,
  plz_clockwork_astronomical_sundial_pillar: buildClockworkAstronomicalSundialPillar,
  plz_royal_mail_stagecoach_carriage: buildRoyalMailStagecoachCarriage,
});
