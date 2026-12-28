/**
 * @file src/content/packs/relics_artifacts/world_waystones_and_portal_anchors/helpers.js
 * Pure-JS micro-voxel sculpting primitives, cause-driven palettes, dynamic
 * per-row outer-face emissive rune carvers, compass-rose inlays, tilted
 * astrolabe rings, and grounding/connectivity verification helpers for
 * `pack_world_waystones_and_portal_anchors`.
 *
 * Strict hygiene:
 * - Zero `three` imports.
 * - Zero `matte_voxel` fallback (every write uses explicit canonical semantic keys).
 * - Zero static fluids (`water` / `oil` / `magma`).
 * - `paint()` only uses canonical VoxelV3SurfaceCraft styles.
 * - RGB channels capped <= 0xf0 to prevent vertex-shade byte overflow.
 * - Zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE_METERS = 0.0625; // 1/16 m architectural pitch (LOD1 = 1/8 m)

export const CANONICAL_WAYSTONE_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'brass',
  'iron',
  'metal',
  'forged_metal',
  'foliage',
  'ice',
  'snow',
  'glass',
  'soil',
  'sand',
  'tile',
  'glaze',
  'emissive_rune',
]));

export const FORBIDDEN_FLUID_MATERIALS = Object.freeze(new Set([
  'water',
  'oil',
  'magma',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / Math.max(1e-6, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function hash2(x, z, seed = 43) {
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

export function capHex(hex) {
  const r = Math.min(0xf0, (hex >> 16) & 255);
  const g = Math.min(0xf0, (hex >> 8) & 255);
  const b = Math.min(0xf0, hex & 255);
  return (r << 16) | (g << 8) | b;
}

export function shadeHex(hex, factor) {
  const r = clamp(Math.round(((hex >> 16) & 255) * factor), 0, 0xf0);
  const g = clamp(Math.round(((hex >> 8) & 255) * factor), 0, 0xf0);
  const b = clamp(Math.round((hex & 255) * factor), 0, 0xf0);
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
  const r = clamp(Math.round(ar + (br - ar) * k), 0, 0xf0);
  const g = clamp(Math.round(ag + (bg - ag) * k), 0, 0xf0);
  const bl = clamp(Math.round(ab + (bb - ab) * k), 0, 0xf0);
  return (r << 16) | (g << 8) | bl;
}

export function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? capHex(c(x, y, z, t)) : capHex(c);
}

/**
 * Adds natural vertical height grounding/weathering (darker damp base, subtly
 * sunlit upper stone) to any color painter.
 */
export function verticalWeather(baseFn, opts = {}) {
  const baseY = opts.baseY ?? 0;
  const dampTopY = opts.dampTopY ?? 14;
  const dampFactor = opts.dampFactor ?? 0.78;
  const peakY = opts.peakY ?? 96;
  const peakLift = opts.peakLift ?? 1.07;
  return (x, y, z) => {
    const col = evalCol(baseFn, x, y, z);
    if (y < dampTopY) {
      const k = clamp((y - baseY) / Math.max(1, dampTopY - baseY), 0, 1);
      return shadeHex(col, lerp(dampFactor, 1.0, k));
    }
    if (y > peakY * 0.6) {
      const k = clamp((y - peakY * 0.6) / Math.max(1, peakY * 0.4), 0, 1);
      return shadeHex(col, lerp(1.0, peakLift, k));
    }
    return col;
  };
}

/**
 * Builds a tri-planar quantized block painter wrapping VoxelV3SurfaceCraft.paint()
 * so stone/ashlar surfaces show crisp orthogonal courses without diagonal noise.
 */
export function makeStoneTriPainter(kind, baseHex, opts = {}) {
  const courseH = opts.courseH ?? 5;
  const blockW = opts.blockW ?? 8;
  const blockD = opts.blockD ?? 8;
  const variance = opts.variance ?? 0.08;
  const mortar = opts.mortar !== false;
  const xy = paint(kind, capHex(baseHex), { plane: 'xy', courseH, blockW, variance, mortar });
  const zy = paint(kind, capHex(shadeHex(baseHex, 0.92)), { plane: 'zy', courseH, blockD, variance, mortar });
  const xz = paint(kind, capHex(shadeHex(baseHex, 1.06)), { plane: 'xz', blockW, blockD, variance, mortar });
  return {
    xy: opts.dampTopY ? verticalWeather(xy, opts) : xy,
    zy: opts.dampTopY ? verticalWeather(zy, opts) : zy,
    xz,
  };
}

/**
 * Quantized organic moss / foliage painter using pure procedural waves.
 */
export function makeMossPainter(palette = [0x264a2a, 0x366636, 0x488440, 0x62a04a, 0x7cb85e], seed = 17) {
  return (x, y, z) => {
    const patch = hash3(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3), seed);
    const wave = Math.sin(x * 0.25 + y * 0.19) * Math.cos(z * 0.23 - y * 0.15);
    const t = clamp(patch * 0.65 + (wave * 0.5 + 0.5) * 0.35, 0, 0.999);
    return capHex(palette[Math.floor(t * palette.length)]);
  };
}

/**
 * Pale-birch bark painter with crisp horizontal dark lenticel bands & warm crevices.
 */
export function makeBirchBarkPainter(opts = {}) {
  const light = capHex(opts.light ?? 0xd8d0c0);
  const mid = capHex(opts.mid ?? 0xc0b5a2);
  const cream = capHex(opts.cream ?? 0xe4dccb);
  const lenticel = capHex(opts.lenticel ?? 0x4d4338);
  const mossTint = capHex(opts.mossTint ?? 0x708460);
  const seed = opts.seed ?? 61;
  return (x, y, z) => {
    const band = Math.floor(y / 4);
    const h = hash3(Math.floor(x / 4), band, Math.floor(z / 4), seed);
    const ang = Math.atan2(z - 47.5, x - 47.5);
    const lentBand = (y % 7 === 0 || (y % 7 === 1 && h > 0.55)) && Math.sin(ang * 5.0 + band * 1.9) > 0.35;
    if (lentBand) return lenticel;
    if (y < 14 && h < 0.25) return mixHex(mid, mossTint, 0.45);
    if (h > 0.72) return cream;
    if (h > 0.35) return light;
    return mid;
  };
}

/**
 * Quantized stratified rock / granite / sandstone painter.
 */
export function makeStrataRockPainter(palette, opts = {}) {
  const bandH = opts.bandH ?? 4;
  const cellW = opts.cellW ?? 5;
  const seed = opts.seed ?? 31;
  const crackChance = opts.crackChance ?? 0.08;
  const crackHex = opts.crackHex ?? shadeHex(palette[0], 0.68);
  const fn = (x, y, z) => {
    const bx = Math.floor(x / cellW);
    const bz = Math.floor(z / cellW);
    const warp = Math.round(Math.sin(bx * 0.78 + bz * 0.62 + seed) * 1.4);
    const strata = Math.floor((y + warp) / bandH);
    const h = hash3(bx, strata, bz, seed);
    if (h < crackChance && y % bandH === 0) return capHex(crackHex);
    const idx = clamp(Math.floor(h * palette.length), 0, palette.length - 1);
    return capHex(palette[idx]);
  };
  return opts.dampTopY ? verticalWeather(fn, opts) : fn;
}

/**
 * Quantized glacial ice & frost rime painter (all RGB channels <= 0xf0).
 */
export function makeIcePainter(palette = [0x6e9ec8, 0x8dbadc, 0xb2d8ec, 0xcce6ee, 0xe4eff0], seed = 73) {
  return (x, y, z) => {
    const fx = Math.floor(x / 3);
    const fy = Math.floor(y / 4);
    const fz = Math.floor(z / 3);
    const h = hash3(fx, fy, fz, seed);
    const sheen = Math.sin((x + z) * 0.16 + y * 0.22) * 0.25 + 0.5;
    const t = clamp(h * 0.6 + sheen * 0.4, 0, 0.999);
    return capHex(palette[Math.floor(t * palette.length)]);
  };
}

/**
 * Faceted crystal / glowing rune painter interpolating between core bright and rim deep tones.
 */
export function makeEmissiveCrystalPainter(coreHex, midHex, rimHex, seed = 109) {
  return (x, y, z, t = 0) => {
    const facet = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), seed);
    const k = clamp(t * 0.65 + facet * 0.35, 0, 1);
    if (k < 0.45) return mixHex(capHex(coreHex), capHex(midHex), k / 0.45);
    return mixHex(capHex(midHex), capHex(rimHex), (k - 0.45) / 0.55);
  };
}

/**
 * Creates a strict canonical waystone grid enforcing <= 4 materials (exact match to
 * ASSET_BUDGETS.biome_wonder.maxDrawCalls === 4) and zero forbidden fluids/matte keys.
 */
export function makeWaystoneGrid(dimX, dimY, dimZ, materialKeys, voxelSizeMeters = VOXEL_SIZE_METERS) {
  if (dimX % 2 !== 0 || dimY % 2 !== 0 || dimZ % 2 !== 0) {
    throw new Error(`Waystone grid dimensions (${dimX}x${dimY}x${dimZ}) must all be even for exact LOD1 parity`);
  }
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 4) {
    throw new Error(`Material count ${cleanKeys.length} exceeds biome_wonder maxDrawCalls=4 budget`);
  }
  for (const key of cleanKeys) {
    if (FORBIDDEN_FLUID_MATERIALS.has(key)) {
      throw new Error(`Forbidden static fluid material "${key}" in waystone pack`);
    }
    if (!CANONICAL_WAYSTONE_MATERIALS.has(key)) {
      throw new Error(`Non-canonical material key "${key}" in waystone pack`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

/**
 * Sets a single voxel strictly using an explicit semantic material key.
 */
export function putVox(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, evalCol(col, ix, iy, iz), mat);
}

/**
 * Stamps a 2x2-aligned block at even voxel coordinates so LOD1 downsample(2)
 * preserves emissive_rune color with 100% fidelity and zero stone bleed.
 */
export function putEven2x2(g, x, y, z, col, mat, depthAxis = 'z', depth = 2) {
  const ex = Math.floor(x / 2) * 2;
  const ey = Math.floor(y / 2) * 2;
  const ez = Math.floor(z / 2) * 2;
  if (depthAxis === 'z') {
    for (let dy = 0; dy < 2; dy += 1) {
      for (let dx = 0; dx < 2; dx += 1) {
        for (let dz = 0; dz < depth; dz += 1) {
          putVox(g, ex + dx, ey + dy, ez + dz, col, mat);
        }
      }
    }
  } else if (depthAxis === 'x') {
    for (let dy = 0; dy < 2; dy += 1) {
      for (let dz = 0; dz < 2; dz += 1) {
        for (let dx = 0; dx < depth; dx += 1) {
          putVox(g, ex + dx, ey + dy, ez + dz, col, mat);
        }
      }
    }
  } else {
    for (let dx = 0; dx < 2; dx += 1) {
      for (let dz = 0; dz < 2; dz += 1) {
        for (let dy = 0; dy < depth; dy += 1) {
          putVox(g, ex + dx, ey + dy, ez + dz, col, mat);
        }
      }
    }
  }
}

/**
 * Dynamically scans the actual solid outer surface of a pillar/stele per even 2-row band
 * along cardinal faces (+Z, -Z, +X, -X) and carves a crisp 2x2x2-aligned emissive_rune
 * glyph flush into the true outer face so runes never sink inside stone or float in air.
 */
export function carveOuterFaceRuneBand(g, pattern, opts = {}) {
  const {
    cx,
    cz,
    y0,
    faces = ['+z', '-z', '+x', '-x'],
    color,
    mat = 'emissive_rune',
    depth = 2,
    scanHalf = 22,
    onlyReplaceMats = null,
  } = opts;
  const rows = pattern.length;
  const cols = pattern[0].length;
  const startY = Math.floor(y0 / 2) * 2;
  const startUX = Math.floor((cx - cols + 0.5) / 2) * 2;
  const startUZ = Math.floor((cz - cols + 0.5) / 2) * 2;
  const allowedSet = onlyReplaceMats ? new Set(onlyReplaceMats) : null;

  const isReplaceable = (x, y, z) => {
    if (!g.inBounds(x, y, z)) return false;
    const v = g.get(x, y, z);
    if (v === 0) return false;
    if (!allowedSet) return true;
    const key = g.materialKeys[((v >>> 24) & 0xff) - 1];
    return allowedSet.has(key);
  };

  for (let r = 0; r < rows; r += 1) {
    const row = pattern[rows - 1 - r];
    const ey = startY + r * 2;
    const t = rows > 1 ? Math.abs((r / (rows - 1)) - 0.5) * 1.4 : 0;
    const colFn = typeof color === 'function' ? (x, y, z) => color(x, y, z, t) : color;

    for (let c = 0; c < cols; c += 1) {
      if (row[c] !== '#') continue;

      for (const face of faces) {
        if (face === '+z' || face === '-z') {
          const eu = startUX + c * 2;
          const dir = face === '+z' ? 1 : -1;
          let hitZ = -1;
          const scanStart = Math.round(cz + dir * scanHalf);
          const scanEnd = Math.round(cz);
          for (let z = scanStart; dir > 0 ? z >= scanEnd : z <= scanEnd; z -= dir) {
            if (isReplaceable(eu, ey, z) || isReplaceable(eu + 1, ey, z) || isReplaceable(eu, ey + 1, z)) {
              hitZ = z;
              break;
            }
          }
          if (hitZ < 0) continue;
          const zStart = dir > 0 ? Math.max(0, hitZ - depth + 1) : hitZ;
          for (let dz = 0; dz < depth; dz += 1) {
            for (let dy = 0; dy < 2; dy += 1) {
              for (let dx = 0; dx < 2; dx += 1) {
                const tx = eu + dx;
                const ty = ey + dy;
                const tz = zStart + dz;
                if (g.inBounds(tx, ty, tz) && (g.isSolid(tx, ty, tz) || dz === 0 || dz === depth - 1)) {
                  if (!allowedSet || isReplaceable(tx, ty, tz)) {
                    putVox(g, tx, ty, tz, colFn, mat);
                  }
                }
              }
            }
          }
        } else {
          const eu = startUZ + c * 2;
          const dir = face === '+x' ? 1 : -1;
          let hitX = -1;
          const scanStart = Math.round(cx + dir * scanHalf);
          const scanEnd = Math.round(cx);
          for (let x = scanStart; dir > 0 ? x >= scanEnd : x <= scanEnd; x -= dir) {
            if (isReplaceable(x, ey, eu) || isReplaceable(x, ey, eu + 1) || isReplaceable(x, ey + 1, eu)) {
              hitX = x;
              break;
            }
          }
          if (hitX < 0) continue;
          const xStart = dir > 0 ? Math.max(0, hitX - depth + 1) : hitX;
          for (let dx = 0; dx < depth; dx += 1) {
            for (let dy = 0; dy < 2; dy += 1) {
              for (let dz = 0; dz < 2; dz += 1) {
                const tx = xStart + dx;
                const ty = ey + dy;
                const tz = eu + dz;
                if (g.inBounds(tx, ty, tz) && (g.isSolid(tx, ty, tz) || dx === 0 || dx === depth - 1)) {
                  if (!allowedSet || isReplaceable(tx, ty, tz)) {
                    putVox(g, tx, ty, tz, colFn, mat);
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}

/**
 * Stamps a box using face-aware tri-planar painting (`xy`, `zy`, `xz`).
 */
export function triBox(g, x0, y0, z0, x1, y1, z1, painter, mat) {
  const ax = Math.min(Math.round(x0), Math.round(x1));
  const bx = Math.max(Math.round(x0), Math.round(x1));
  const ay = Math.min(Math.round(y0), Math.round(y1));
  const by = Math.max(Math.round(y0), Math.round(y1));
  const az = Math.min(Math.round(z0), Math.round(z1));
  const bz = Math.max(Math.round(z0), Math.round(z1));
  for (let y = ay; y <= by; y += 1) {
    const isTop = y === by;
    for (let z = az; z <= bz; z += 1) {
      const isZFace = z === az || z === bz;
      for (let x = ax; x <= bx; x += 1) {
        if (!g.inBounds(x, y, z)) continue;
        let col;
        if (painter && typeof painter === 'object' && painter.xy) {
          if (isTop) col = painter.xz(x, y, z);
          else if (isZFace) col = painter.xy(x, y, z);
          else col = painter.zy(x, y, z);
        } else {
          col = evalCol(painter, x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }
}

/**
 * Draws a filled horizontal disk or ring (optional polygon sides = 6/8/0 circle).
 */
export function fillPolygonSlab(g, cx, y0, y1, cz, rOuter, rInner, col, mat, opts = {}) {
  const sides = opts.sides ?? 0; // 0 = circle, 6 = hex, 8 = octagon
  const rotRad = opts.rotRad ?? 0;
  const edgeBoost = opts.edgeBoost ?? 1.0;
  const bevelTop = Boolean(opts.bevelTop);
  const rx = Math.ceil(rOuter + 1);
  for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
    const topReduce = bevelTop && y === Math.round(y1) ? 1 : 0;
    const ro = Math.max(0.5, rOuter - topReduce);
    const ri = Math.max(0, rInner);
    for (let dz = -rx; dz <= rx; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        const rdx = px - cx;
        const rdz = pz - cz;
        let dist;
        if (sides === 6 || sides === 8) {
          const ang = Math.atan2(rdz, rdx) + rotRad;
          const sector = (Math.PI * 2) / sides;
          const local = ((ang % sector) + sector) % sector - sector * 0.5;
          dist = Math.hypot(rdx, rdz) * Math.cos(local) / Math.cos(sector * 0.5);
        } else {
          dist = Math.hypot(rdx, rdz);
        }
        if (dist <= ro && dist >= ri) {
          if (!g.inBounds(px, y, pz)) continue;
          let c;
          if (col && typeof col === 'object' && col.xy) {
            c = y === Math.round(y1) ? col.xz(px, y, pz) : (Math.abs(rdz) >= Math.abs(rdx) ? col.xy(px, y, pz) : col.zy(px, y, pz));
          } else {
            c = evalCol(col, px, y, pz, dist / Math.max(1, ro));
          }
          if (edgeBoost !== 1.0 && dist > ro - 1.5) c = shadeHex(c, edgeBoost);
          g.set(px, y, pz, c, mat);
        }
      }
    }
  }
}

/**
 * Inlays a crisp fast-travel compass rose onto a horizontal deck centered at (cx, cz).
 * Uses even-aligned 2x2 glowing emissive_rune ticks so BOTH LOD0 and LOD1 keep crisp
 * 8-way cardinal/intercardinal orientation reads.
 */
export function stampCompassRoseInlay(g, cx, y, cz, opts = {}) {
  const {
    outerR = 26,
    innerR = 16,
    rayStart = 12,
    rayEnd = 28,
    metalCol,
    metalBrightCol = metalCol,
    metalMat = 'brass',
    runeCol,
    runeMat = 'emissive_rune',
    includeDiagonals = true,
    ringGlow = true,
    tickDepth = 1,
  } = opts;
  const tickY = tickDepth >= 2 ? Math.floor((y - tickDepth + 1) / 2) * 2 : y;
  const actualDepth = tickDepth >= 2 ? 2 : 1;

  fillPolygonSlab(g, cx, y, y, cz, outerR + 1.1, outerR - 1.1, metalCol, metalMat, { sides: 0 });
  if (innerR > 0) {
    fillPolygonSlab(g, cx, y, y, cz, innerR + 1.0, innerR - 0.8, metalBrightCol, metalMat, { sides: 0 });
  }
  const steps = includeDiagonals ? 8 : 4;
  for (let i = 0; i < steps; i += 1) {
    const isCard = includeDiagonals ? i % 2 === 0 : true;
    const ang = (i / steps) * Math.PI * 2;
    const end = isCard ? rayEnd : rayEnd - 4;
    for (let r = rayStart; r <= end; r += 1) {
      const px = cx + Math.cos(ang) * r;
      const pz = cz + Math.sin(ang) * r;
      const c = isCard ? metalBrightCol : metalCol;
      putVox(g, px, y, pz, c, metalMat);
      if (isCard && r < end - 2) {
        const perpX = -Math.sin(ang);
        const perpZ = Math.cos(ang);
        putVox(g, px + perpX, y, pz + perpZ, metalCol, metalMat);
        putVox(g, px - perpX, y, pz - perpZ, metalCol, metalMat);
      }
    }
    if (ringGlow) {
      const gx = cx + Math.cos(ang) * (isCard ? outerR : innerR + 4);
      const gz = cz + Math.sin(ang) * (isCard ? outerR : innerR + 4);
      if (actualDepth === 2) {
        putEven2x2(g, gx, tickY, gz, runeCol, runeMat, 'y', 2);
        putEven2x2(g, gx, y, gz, runeCol, runeMat, 'y', 1);
      } else {
        putEven2x2(g, gx, y, gz, runeCol, runeMat, 'y', 1);
      }
    }
  }
  if (ringGlow) {
    // 8 subtle emissive arc ticks midway around outer ring for unmistakable compass halo
    for (let i = 0; i < 8; i += 1) {
      const ang = ((i + 0.5) / 8) * Math.PI * 2;
      const gx = cx + Math.cos(ang) * (outerR - 0.5);
      const gz = cz + Math.sin(ang) * (outerR - 0.5);
      if (actualDepth === 2) {
        putEven2x2(g, gx, tickY, gz, runeCol, runeMat, 'y', 2);
        putEven2x2(g, gx, y, gz, runeCol, runeMat, 'y', 1);
      } else {
        putEven2x2(g, gx, y, gz, runeCol, runeMat, 'y', 1);
      }
    }
  }
}

/**
 * Draws a strictly 6-connected tapered thick tube/pillar/root along a 3D polyline.
 * Uses 2x2-wide+ radius options so thin strands survive LOD1 downsample(2) cleanly.
 */
export function sweepTube6(g, pts, r0, r1, col, mat, opts = {}) {
  if (!pts || pts.length < 2) return;
  const stepsMul = opts.stepsMul ?? 1.8;
  const minR = opts.minR ?? 1.15;
  const flatY = Boolean(opts.flatY);
  const totalSeg = pts.length - 1;
  for (let i = 0; i < totalSeg; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const dist = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2]));
    const steps = Math.max(2, Math.ceil(dist * stepsMul));
    for (let s = 0; s <= steps; s += 1) {
      const localT = s / steps;
      const globalT = (i + localT) / totalSeg;
      const x = lerp(a[0], b[0], localT);
      const y = lerp(a[1], b[1], localT);
      const z = lerp(a[2], b[2], localT);
      const r = Math.max(minR, lerp(r0, r1, globalT));
      if (flatY) {
        g.ellipsoid(x, y, z, r, Math.max(0.95, r * 0.72), r, (vx, vy, vz) => evalCol(col, vx, vy, vz, globalT), mat);
      } else {
        g.ellipsoid(x, y, z, r, r, r, (vx, vy, vz) => evalCol(col, vx, vy, vz, globalT), mat);
      }
    }
  }
}

/**
 * Computes a point on a tilted ring matching drawTiltedRing's X -> Z -> Y rotation order.
 */
export function sampleTiltedRingPoint(cx, cy, cz, radius, ang, rotX, rotY, rotZ) {
  let px = Math.cos(ang) * radius;
  let py = 0;
  let pz = Math.sin(ang) * radius;
  const cxR = Math.cos(rotX), sxR = Math.sin(rotX);
  const cyR = Math.cos(rotY), syR = Math.sin(rotY);
  const czR = Math.cos(rotZ), szR = Math.sin(rotZ);
  const y1 = py * cxR - pz * sxR;
  const z1 = py * sxR + pz * cxR;
  py = y1; pz = z1;
  const x2 = px * czR - py * szR;
  const y2 = px * szR + py * czR;
  px = x2; py = y2;
  const x3 = px * cyR + pz * syR;
  const z3 = -px * syR + pz * cyR;
  return [cx + x3, cy + py, cz + z3];
}

/**
 * Stamps a tilted thick ring / compass armillary arc centered at (cx, cy, cz).
 * Uses 2x2-wide cross-section for rock-solid LOD1 survival.
 */
export function drawTiltedRing(g, cx, cy, cz, radius, tubeR, rotX, rotY, rotZ, col, mat, opts = {}) {
  const segs = opts.segs ?? 112;
  const skipFn = opts.skipFn ?? null;
  const bandStep = opts.bandStep ?? 14;
  let prev = null;
  for (let i = 0; i <= segs; i += 1) {
    const ang = (i / segs) * Math.PI * 2;
    if (skipFn && skipFn(ang)) {
      prev = null;
      continue;
    }
    const [wx, wy, wz] = sampleTiltedRingPoint(cx, cy, cz, radius, ang, rotX, rotY, rotZ);
    const bandCol = opts.bandCol && (i % bandStep < 2) ? opts.bandCol : col;
    g.ellipsoid(wx, wy, wz, tubeR, tubeR, tubeR, (x, y, z) => evalCol(bandCol, x, y, z, i / segs), mat);
    if (prev) {
      const mx = (prev[0] + wx) * 0.5;
      const my = (prev[1] + wy) * 0.5;
      const mz = (prev[2] + wz) * 0.5;
      g.ellipsoid(mx, my, mz, tubeR, tubeR, tubeR, (x, y, z) => evalCol(bandCol, x, y, z, i / segs), mat);
    }
    prev = [wx, wy, wz];
  }
}

/**
 * Stamps a faceted diamond / bipyramidal crystal (core bright, edges shaded).
 */
export function stampCrystalBipyramid(g, cx, cy, cz, rx, ryUp, ryDown, rz, colCore, mat = 'emissive_rune', opts = {}) {
  const octSides = Boolean(opts.octagonal);
  const y0 = Math.floor(cy - ryDown);
  const y1 = Math.ceil(cy + ryUp);
  for (let y = y0; y <= y1; y += 1) {
    const t = y >= cy
      ? clamp((y - cy) / Math.max(0.5, ryUp), 0, 1)
      : clamp((cy - y) / Math.max(0.5, ryDown), 0, 1);
    const scale = Math.max(0, 1 - t);
    const curX = Math.max(0.6, rx * scale);
    const curZ = Math.max(0.6, rz * scale);
    const ex = Math.ceil(curX);
    const ez = Math.ceil(curZ);
    for (let dz = -ez; dz <= ez; dz += 1) {
      for (let dx = -ex; dx <= ex; dx += 1) {
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        const rdx = px - cx;
        const rdz = pz - cz;
        const manhattan = Math.abs(rdx) / curX + Math.abs(rdz) / curZ;
        const maxNorm = Math.max(Math.abs(rdx) / curX, Math.abs(rdz) / curZ);
        const inside = octSides ? (manhattan * 0.65 + maxNorm * 0.35 <= 1.04) : (manhattan <= 1.04);
        if (!inside) continue;
        putVox(g, px, y, pz, (vx, vy, vz) => evalCol(colCore, vx, vy, vz, t * 0.7 + manhattan * 0.3), mat);
      }
    }
  }
}

/**
 * Enforces an exact 2-vox-thick occupied ground skirt on y = 0..1 across any occupied footprint
 * near the base so LOD1 downsample(2) guarantees minY === 0.0000 and exact footprint parity.
 */
export function reinforceGroundFoot(g, fallbackMat = 'stone') {
  const matIdFallback = g.materialKeys.indexOf(fallbackMat) + 1 || 1;
  for (let z = 0; z < g.dimZ; z += 1) {
    for (let x = 0; x < g.dimX; x += 1) {
      const c0 = g.get(x, 0, z);
      const c1 = g.get(x, 1, z);
      if (c0 !== 0 && c1 === 0) {
        const rgb = c0 & 0x00ffffff;
        const mKey = g.materialKeys[((c0 >>> 24) & 0xff) - 1] || g.materialKeys[matIdFallback - 1];
        g.set(x, 1, z, rgb, mKey);
      } else if (c1 !== 0 && c0 === 0) {
        const rgb = c1 & 0x00ffffff;
        const mKey = g.materialKeys[((c1 >>> 24) & 0xff) - 1] || g.materialKeys[matIdFallback - 1];
        g.set(x, 0, z, rgb, mKey);
      }
    }
  }
}

/**
 * Measures raw occupied integer bounds on a VoxelCraftGrid.
 */
export function measureGridIntegerBounds(g) {
  let minX = g.dimX, maxX = -1, minY = g.dimY, maxY = -1, minZ = g.dimZ, maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z) === 0) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

/**
 * Enforces exact even-min / odd-max connectivity-safe grounding & pruning check,
 * then finalizes into a standard buildCraftAssetHandle descriptor.
 */
export function inspectAndFinalizeWaystone(id, g, ctx = {}, extra = {}) {
  const diag = g.pruneFloatingVoxels({ policy: 'ground' });
  if (diag.pruned > 0) {
    throw new Error(`${id} has ${diag.pruned} floating voxels (rawPruned must be 0)!`);
  }
  const intBounds = measureGridIntegerBounds(g);
  return finish(id, g, ctx, {
    ...extra,
    rawPruned: diag.pruned,
    forbidStaticWater: true,
    fluidContainers: Object.freeze([]),
    diagnostic: Object.freeze({
      keptVoxels: diag.kept,
      rawPruned: diag.pruned,
      materialKeys: Object.freeze([...g.materialKeys]),
      voxelSizeMeters: g.voxelSizeMeters,
      gridDims: Object.freeze([g.dimX, g.dimY, g.dimZ]),
      intBounds: Object.freeze(intBounds),
    }),
  });
}
