/**
 * @file src/content/packs/relics_artifacts/ancient_dungeon_trophies_and_boss_relics/helpers.js
 * Pure-JS micro-voxel sculpting primitives, cause-driven palettes, orthogonal
 * tri-planar painters, dynamic outer-face rune carvers, winged/helical/fluted
 * monument builders, and strict grounding/connectivity finalization helpers
 * for `pack_ancient_dungeon_trophies_and_boss_relics`.
 *
 * Strict hygiene:
 * - Zero `three` imports.
 * - Zero `matte_voxel` fallback (every write uses explicit canonical semantic keys).
 * - Zero static fluids.
 * - `paint()` only uses canonical VoxelV3SurfaceCraft styles.
 * - RGB channels capped <= 0xf0 to prevent vertex-shade byte overflow.
 * - Zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE_METERS = 0.0625; // 1/16 m architectural pitch (LOD1 = 1/8 m)

export const CANONICAL_TROPHY_MATERIALS = Object.freeze(new Set([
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

const FORBIDDEN_FLUID_KEYS = new Set(['water', 'oil', 'magma']);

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

/**
 * Evaluates a color constant, procedural function, or orthogonal tri-planar
 * painter object `{ xy, zy, xz }` safely, capping RGB <= 0xf0.
 */
export function evalCol(c, x, y, z, t = 0, plane = 'xy') {
  if (typeof c === 'function') return capHex(c(x, y, z, t));
  if (c && typeof c === 'object' && typeof c.xy === 'function') {
    if (plane === 'xz' && typeof c.xz === 'function') return capHex(c.xz(x, y, z));
    if (plane === 'zy' && typeof c.zy === 'function') return capHex(c.zy(x, y, z));
    return capHex(c.xy(x, y, z));
  }
  return capHex(c);
}

/**
 * Adds natural vertical height weathering (darker damp base, subtly lifted
 * upper sunlit stone) to any color painter.
 */
export function verticalWeather(baseFn, opts = {}) {
  const baseY = opts.baseY ?? 0;
  const dampTopY = opts.dampTopY ?? 18;
  const dampFactor = opts.dampFactor ?? 0.78;
  const peakY = opts.peakY ?? 96;
  const peakLift = opts.peakLift ?? 1.07;
  return (x, y, z) => {
    const col = evalCol(baseFn, x, y, z);
    if (y < dampTopY) {
      const k = clamp((y - baseY) / Math.max(1, dampTopY - baseY), 0, 1);
      return shadeHex(col, lerp(dampFactor, 1.0, k));
    }
    if (y > peakY * 0.58) {
      const k = clamp((y - peakY * 0.58) / Math.max(1, peakY * 0.42), 0, 1);
      return shadeHex(col, lerp(1.0, peakLift, k));
    }
    return col;
  };
}

/**
 * Builds an orthogonal tri-planar block painter wrapping VoxelV3SurfaceCraft.paint()
 * so walls, side returns, and horizontal decks show crisp coursed masonry without
 * barcode striping or 45-degree chevrons.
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
 * Columnar obsidian-basalt painter with subtle volcanic fracture glints.
 */
export function makeBasaltPainter(palette = [0x1c1a24, 0x262230, 0x322c3c, 0x3e3748, 0x4c4256], opts = {}) {
  const cellW = opts.cellW ?? 4;
  const seed = opts.seed ?? 131;
  const glintHex = capHex(opts.glintHex ?? 0x625470);
  const fn = (x, y, z) => {
    const colX = Math.floor(x / cellW);
    const colZ = Math.floor(z / cellW);
    const bandY = Math.floor((y + Math.round(Math.sin(colX * 0.9 + colZ * 0.7) * 2)) / 6);
    const h = hash3(colX, bandY, colZ, seed);
    const ridge = Math.abs(((x + colZ) % 6) - 3) === 0 && (y % 7 === 0);
    if (ridge && h > 0.72) return glintHex;
    const idx = clamp(Math.floor(h * palette.length), 0, palette.length - 1);
    return capHex(palette[idx]);
  };
  return opts.dampTopY ? verticalWeather(fn, opts) : fn;
}

/**
 * Quantized stratified rock / granite / sandstone / karst painter.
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
    const warp = Math.round(Math.sin(bx * 0.74 + bz * 0.58 + seed) * 1.4);
    const strata = Math.floor((y + warp) / bandH);
    const h = hash3(bx, strata, bz, seed);
    if (h < crackChance && y % bandH === 0) return capHex(crackHex);
    const idx = clamp(Math.floor(h * palette.length), 0, palette.length - 1);
    return capHex(palette[idx]);
  };
  return opts.dampTopY ? verticalWeather(fn, opts) : fn;
}

/**
 * Banded subterranean salt-karst stone painter with alternating slate, teal-mineral,
 * and pale calcite salt vein courses.
 */
export function makeBandedKarstPainter(opts = {}) {
  const slate = [0x2c3442, 0x384252, 0x455064];
  const calcite = [0x7c8e9e, 0x92a4b2, 0xa8b8c4];
  const mineral = [0x3c5264, 0x4b6478, 0x5c788e];
  const seed = opts.seed ?? 211;
  const fn = (x, y, z) => {
    const bx = Math.floor(x / 5);
    const bz = Math.floor(z / 5);
    const warp = Math.round(Math.sin(bx * 0.52 + bz * 0.44 + seed) * 1.2);
    const band = Math.floor((y + warp) / 4);
    const mod = ((band % 5) + 5) % 5;
    const h = hash3(bx, band, bz, seed);
    if (mod === 2) return capHex(calcite[clamp(Math.floor(h * calcite.length), 0, calcite.length - 1)]);
    if (mod === 4) return capHex(mineral[clamp(Math.floor(h * mineral.length), 0, mineral.length - 1)]);
    return capHex(slate[clamp(Math.floor(h * slate.length), 0, slate.length - 1)]);
  };
  return opts.dampTopY ? verticalWeather(fn, opts) : fn;
}

/**
 * Quantized glacial ice & frost rime painter (all RGB channels <= 0xf0).
 */
export function makeIcePainter(palette = [0x5e94c4, 0x7cb2dc, 0xa2d0ea, 0xc2e2ee, 0xdcedf0], seed = 73) {
  return (x, y, z) => {
    const fx = Math.floor(x / 3);
    const fy = Math.floor(y / 4);
    const fz = Math.floor(z / 3);
    const h = hash3(fx, fy, fz, seed);
    const sheen = Math.sin((x + z) * 0.16 + y * 0.22) * 0.25 + 0.5;
    const t = clamp(h * 0.58 + sheen * 0.42, 0, 0.999);
    return capHex(palette[Math.floor(t * palette.length)]);
  };
}

/**
 * Quantized organic moss / foliage painter using pure procedural waves.
 */
export function makeMossPainter(palette = [0x224626, 0x316032, 0x447c3c, 0x5a9846, 0x74b258], seed = 17) {
  return (x, y, z) => {
    const patch = hash3(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3), seed);
    const wave = Math.sin(x * 0.24 + y * 0.18) * Math.cos(z * 0.22 - y * 0.16);
    const t = clamp(patch * 0.62 + (wave * 0.5 + 0.5) * 0.38, 0, 0.999);
    return capHex(palette[Math.floor(t * palette.length)]);
  };
}

/**
 * Silverwood pale-bark painter with crisp horizontal lenticels and mossy base weathering.
 */
export function makeSilverwoodBarkPainter(opts = {}) {
  const light = capHex(opts.light ?? 0xd8d4ca);
  const mid = capHex(opts.mid ?? 0xc0bab0);
  const cream = capHex(opts.cream ?? 0xe8e4d8);
  const lenticel = capHex(opts.lenticel ?? 0x4b4238);
  const mossTint = capHex(opts.mossTint ?? 0x5f8252);
  const centerX = opts.centerX ?? 57.5;
  const centerZ = opts.centerZ ?? 57.5;
  const seed = opts.seed ?? 61;
  return (x, y, z) => {
    const band = Math.floor(y / 4);
    const h = hash3(Math.floor(x / 4), band, Math.floor(z / 4), seed);
    const ang = Math.atan2(z - centerZ, x - centerX);
    const lentBand = (y % 6 === 0 || (y % 6 === 1 && h > 0.56)) && Math.sin(ang * 5.0 + band * 1.8) > 0.3;
    if (lentBand) return lenticel;
    if (y < 20 && h < 0.32) return mixHex(mid, mossTint, 0.48);
    if (h > 0.72) return cream;
    if (h > 0.34) return light;
    return mid;
  };
}

/**
 * Faceted crystal / glowing rune painter interpolating between core bright, mid, and deep rim tones.
 */
export function makeEmissiveCrystalPainter(coreHex, midHex, rimHex, seed = 109) {
  return (x, y, z, t = 0) => {
    const facet = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), seed);
    const k = clamp(t * 0.68 + facet * 0.32, 0, 1);
    if (k < 0.45) return mixHex(capHex(coreHex), capHex(midHex), k / 0.45);
    return mixHex(capHex(midHex), capHex(rimHex), (k - 0.45) / 0.55);
  };
}

/**
 * Dual-tone crystalline emissive painter blending amethyst-violet and cyan aurora facets.
 */
export function makeDualCrystalPainter(coreHex, toneAHex, toneBHex, seed = 233) {
  return (x, y, z, t = 0) => {
    const wave = Math.sin(x * 0.25 + y * 0.21 - z * 0.23) * 0.5 + 0.5;
    const facet = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), seed);
    const sideTone = mixHex(capHex(toneAHex), capHex(toneBHex), clamp(wave * 0.68 + facet * 0.32, 0, 1));
    return mixHex(capHex(coreHex), sideTone, clamp(0.18 + t * 0.78, 0, 1));
  };
}

/**
 * Creates a strict canonical trophy monument grid enforcing <= 4 materials
 * (exact match to ASSET_BUDGETS.biome_wonder.maxDrawCalls === 4) and even dims.
 */
export function makeTrophyGrid(dimX, dimY, dimZ, materialKeys, voxelSizeMeters = VOXEL_SIZE_METERS) {
  if (dimX % 2 !== 0 || dimY % 2 !== 0 || dimZ % 2 !== 0) {
    throw new Error(`Trophy grid dimensions (${dimX}x${dimY}x${dimZ}) must all be even for exact LOD1 parity`);
  }
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length !== 4) {
    throw new Error(`Trophy monument must declare strictly 4 materials (got ${cleanKeys.length}: ${cleanKeys.join(',')})`);
  }
  for (const key of cleanKeys) {
    if (FORBIDDEN_FLUID_KEYS.has(key)) {
      throw new Error(`Forbidden static fluid material "${key}" in trophy pack`);
    }
    if (!CANONICAL_TROPHY_MATERIALS.has(key)) {
      throw new Error(`Non-canonical material key "${key}" in trophy pack`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

/**
 * Sets a single voxel strictly using an explicit canonical semantic material key.
 */
export function putVox(g, x, y, z, col, mat, plane = 'xy') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, evalCol(col, ix, iy, iz, 0, plane), mat);
}

/**
 * Stamps an even-aligned 2x2x2 block so LOD1 downsample(2) preserves
 * emissive_rune color with 100% fidelity and zero adjacent-material bleed.
 */
export function putEven2x2(g, x, y, z, col, mat, depthAxis = 'z', depth = 2) {
  const ex = Math.floor(x / 2) * 2;
  const ey = Math.floor(y / 2) * 2;
  const ez = Math.floor(z / 2) * 2;
  if (depthAxis === 'z') {
    for (let dy = 0; dy < 2; dy += 1) {
      for (let dx = 0; dx < 2; dx += 1) {
        for (let dz = 0; dz < depth; dz += 1) {
          putVox(g, ex + dx, ey + dy, ez + dz, col, mat, 'xy');
        }
      }
    }
  } else if (depthAxis === 'x') {
    for (let dy = 0; dy < 2; dy += 1) {
      for (let dz = 0; dz < 2; dz += 1) {
        for (let dx = 0; dx < depth; dx += 1) {
          putVox(g, ex + dx, ey + dy, ez + dz, col, mat, 'zy');
        }
      }
    }
  } else {
    for (let dx = 0; dx < 2; dx += 1) {
      for (let dz = 0; dz < 2; dz += 1) {
        for (let dy = 0; dy < depth; dy += 1) {
          putVox(g, ex + dx, ey + dy, ez + dz, col, mat, 'xz');
        }
      }
    }
  }
}

/**
 * Stamps a box using face-aware orthogonal tri-planar painting (`xy`, `zy`, `xz`).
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
        const plane = isTop ? 'xz' : isZFace ? 'xy' : 'zy';
        g.set(x, y, z, evalCol(painter, x, y, z, 0, plane), mat);
      }
    }
  }
}

/**
 * Draws a filled horizontal disk, ring, or regular polygon slab (sides = 6/8/0 circle).
 */
export function fillPolygonSlab(g, cx, y0, y1, cz, rOuter, rInner, col, mat, opts = {}) {
  const sides = opts.sides ?? 0;
  const rotRad = opts.rotRad ?? 0;
  const edgeBoost = opts.edgeBoost ?? 1.0;
  const bevelTop = Boolean(opts.bevelTop);
  const arcSkipFn = opts.arcSkipFn ?? null;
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
        const ang = Math.atan2(rdz, rdx);
        if (arcSkipFn && arcSkipFn(ang, Math.hypot(rdx, rdz))) continue;
        let dist;
        if (sides === 6 || sides === 8) {
          const sa = ang + rotRad;
          const sector = (Math.PI * 2) / sides;
          const local = ((sa % sector) + sector) % sector - sector * 0.5;
          dist = Math.hypot(rdx, rdz) * Math.cos(local) / Math.cos(sector * 0.5);
        } else {
          dist = Math.hypot(rdx, rdz);
        }
        if (dist <= ro && dist >= ri) {
          if (!g.inBounds(px, y, pz)) continue;
          const plane = y === Math.round(y1) ? 'xz' : (Math.abs(rdz) >= Math.abs(rdx) ? 'xy' : 'zy');
          let c = evalCol(col, px, y, pz, dist / Math.max(1, ro), plane);
          if (edgeBoost !== 1.0 && dist > ro - 1.5) c = shadeHex(c, edgeBoost);
          g.set(px, y, pz, c, mat);
        }
      }
    }
  }
}

/**
 * Dynamically scans the actual solid outer surface of a monument plinth/shaft per even
 * 2-row band along cardinal faces (+Z, -Z, +X, -X) and carves a crisp 2x2x2-aligned
 * emissive_rune glyph flush into the true outer face so runes survive LOD1 cleanly.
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
    scanHalf = 26,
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
                    putVox(g, tx, ty, tz, colFn, mat, 'xy');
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
                    putVox(g, tx, ty, tz, colFn, mat, 'zy');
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
 * Inlays a ceremonial metallic compass/rune circle onto a horizontal terrace deck.
 */
export function stampCeremonialRingInlay(g, cx, y, cz, opts = {}) {
  const {
    outerR = 31,
    innerR = 22,
    rayStart = 15,
    rayEnd = 33,
    metalCol,
    metalBrightCol = metalCol,
    metalMat = 'brass',
    runeCol,
    runeMat = 'emissive_rune',
    spokes = 8,
    glowTicks = 16,
  } = opts;
  const tickY = Math.floor((y - 1) / 2) * 2;
  fillPolygonSlab(g, cx, y, y, cz, outerR + 1.2, outerR - 1.2, metalCol, metalMat, { sides: 0 });
  if (innerR > 0) {
    fillPolygonSlab(g, cx, y, y, cz, innerR + 1.0, innerR - 0.9, metalBrightCol, metalMat, { sides: 0 });
  }
  const runeR = (outerR + innerR) * 0.5;
  for (let i = 0; i < glowTicks; i += 1) {
    const ang = ((i + 0.5) / glowTicks) * Math.PI * 2;
    const gx = cx + Math.cos(ang) * runeR;
    const gz = cz + Math.sin(ang) * runeR;
    putEven2x2(g, gx, tickY, gz, runeCol, runeMat, 'y', 2);
    putEven2x2(g, gx, y, gz, runeCol, runeMat, 'y', 1);
  }
  for (let i = 0; i < spokes; i += 1) {
    const isCard = spokes % 2 === 0 ? i % 2 === 0 : true;
    const ang = (i / spokes) * Math.PI * 2;
    const end = isCard ? rayEnd : rayEnd - 4;
    for (let r = rayStart; r <= end; r += 1) {
      const px = cx + Math.cos(ang) * r;
      const pz = cz + Math.sin(ang) * r;
      putVox(g, px, y, pz, isCard ? metalBrightCol : metalCol, metalMat, 'xz');
      if (isCard && r < end - 2) {
        const perpX = -Math.sin(ang);
        const perpZ = Math.cos(ang);
        putVox(g, px + perpX, y, pz + perpZ, metalCol, metalMat, 'xz');
        putVox(g, px - perpX, y, pz - perpZ, metalCol, metalMat, 'xz');
      }
    }
    const gx = cx + Math.cos(ang) * (isCard ? outerR : innerR + 3.0);
    const gz = cz + Math.sin(ang) * (isCard ? outerR : innerR + 3.0);
    putEven2x2(g, gx, tickY, gz, runeCol, runeMat, 'y', 2);
    putEven2x2(g, gx, y, gz, runeCol, runeMat, 'y', 1);
  }
}

/**
 * Stamps a stepped ceremonial staircase along a cardinal direction from a dais.
 */
export function stampCeremonialStair(g, cx, cz, dirX, dirZ, opts = {}) {
  const {
    startDist = 40,
    endDist = 24,
    yStart = 2,
    yEnd = 16,
    halfWidth = 7,
    steps = 6,
    slabCol,
    slabMat = 'ashlar',
    cheekCol = slabCol,
    cheekMat = slabMat,
    runeCol = null,
  } = opts;
  const px = -dirZ;
  const pz = dirX;
  for (let i = 0; i < steps; i += 1) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const d0 = lerp(startDist, endDist, t0);
    const d1 = lerp(startDist, endDist, t1);
    const yTop = Math.round(lerp(yStart, yEnd, t1));
    const minD = Math.min(d0, d1);
    const maxD = Math.max(d0, d1);
    for (let y = 0; y <= yTop; y += 1) {
      for (let d = Math.floor(minD); d <= Math.ceil(maxD); d += 1) {
        for (let w = -halfWidth; w <= halfWidth; w += 1) {
          const wx = cx + dirX * d + px * w;
          const wz = cz + dirZ * d + pz * w;
          const isCheek = Math.abs(w) >= halfWidth - 1;
          const plane = y === yTop ? 'xz' : (Math.abs(dirZ) >= Math.abs(dirX) ? 'xy' : 'zy');
          if (isCheek) {
            putVox(g, wx, y, wz, cheekCol, cheekMat, plane);
            if (y === yTop) putVox(g, wx, y + 1, wz, cheekCol, cheekMat, 'xz');
          } else {
            putVox(g, wx, y, wz, slabCol, slabMat, plane);
          }
        }
      }
    }
    if (runeCol && (i === 1 || i === steps - 2)) {
      for (const side of [-1, 1]) {
        const rx = cx + dirX * ((minD + maxD) * 0.5) + px * side * (halfWidth - 0.5);
        const rz = cz + dirZ * ((minD + maxD) * 0.5) + pz * side * (halfWidth - 0.5);
        putEven2x2(g, rx, yTop + 1, rz, runeCol, 'emissive_rune', 'y', 2);
      }
    }
  }
}

/**
 * Draws a strictly 6-connected tapered tube/horn/wing-spar/root along a 3D polyline.
 */
export function sweepTube6(g, pts, r0, r1, col, mat, opts = {}) {
  if (!pts || pts.length < 2) return;
  const stepsMul = opts.stepsMul ?? 2.0;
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
        g.ellipsoid(x, y, z, r, Math.max(0.95, r * 0.72), r, (vx, vy, vz) => evalCol(col, vx, vy, vz, globalT, 'xz'), mat);
      } else {
        g.ellipsoid(x, y, z, r, r, r, (vx, vy, vz) => evalCol(col, vx, vy, vz, globalT, 'xy'), mat);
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
 * Stamps a tilted thick ring / astrolabe bezel / diadem halo centered at (cx, cy, cz).
 */
export function drawTiltedRing(g, cx, cy, cz, radius, tubeR, rotX, rotY, rotZ, col, mat, opts = {}) {
  const segs = opts.segs ?? 120;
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
    g.ellipsoid(wx, wy, wz, tubeR, tubeR, tubeR, (x, y, z) => evalCol(bandCol, x, y, z, i / segs, 'xy'), mat);
    if (prev) {
      const mx = (prev[0] + wx) * 0.5;
      const my = (prev[1] + wy) * 0.5;
      const mz = (prev[2] + wz) * 0.5;
      g.ellipsoid(mx, my, mz, tubeR, tubeR, tubeR, (x, y, z) => evalCol(bandCol, x, y, z, i / segs, 'xy'), mat);
    }
    prev = [wx, wy, wz];
  }
}

/**
 * Stamps a faceted diamond / bipyramidal crystal (core bright, edges deeper).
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
        const inside = octSides ? (manhattan * 0.64 + maxNorm * 0.36 <= 1.04) : (manhattan <= 1.04);
        if (!inside) continue;
        putVox(g, px, y, pz, (vx, vy, vz) => evalCol(colCore, vx, vy, vz, t * 0.68 + manhattan * 0.32, 'xy'), mat);
      }
    }
  }
}

/**
 * Stamps a plump organic teardrop world-seed lantern core.
 */
export function stampTeardropSeed(g, cx, cy, cz, maxR, hUp, hDown, colCore, mat = 'emissive_rune') {
  const y0 = Math.floor(cy - hDown);
  const y1 = Math.ceil(cy + hUp);
  for (let y = y0; y <= y1; y += 1) {
    let profile;
    let t;
    if (y <= cy) {
      t = clamp((cy - y) / Math.max(0.5, hDown), 0, 1);
      profile = Math.sqrt(Math.max(0, 1 - t * t));
    } else {
      t = clamp((y - cy) / Math.max(0.5, hUp), 0, 1);
      profile = Math.pow(Math.max(0, 1 - t), 0.72) * (1 + 0.14 * Math.sin(t * Math.PI));
    }
    const r = Math.max(0.6, maxR * profile);
    const ex = Math.ceil(r + 1);
    for (let dz = -ex; dz <= ex; dz += 1) {
      for (let dx = -ex; dx <= ex; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.25) continue;
        const ang = Math.atan2(dz, dx);
        const rib = Math.sin(ang * 6) * 0.06;
        const k = clamp((d / Math.max(1, r)) * 0.64 + t * 0.36 + rib, 0, 1);
        putVox(g, cx + dx, y, cz + dz, (vx, vy, vz) => evalCol(colCore, vx, vy, vz, k, 'xy'), mat);
      }
    }
  }
}

/**
 * Stamps a thick curved blade / feather plume between a spine base and tip with
 * configurable Z thickness (use >= 2 for bulletproof LOD1 survival).
 */
export function stampFeatherPlume(g, basePt, midPt, tipPt, wBase, wMid, halfZ, colFrame, matFrame, colTip, matTip, tipStartT = 0.56) {
  const dist = Math.hypot(midPt[0] - basePt[0], midPt[1] - basePt[1]) + Math.hypot(tipPt[0] - midPt[0], tipPt[1] - midPt[1]);
  const steps = Math.max(12, Math.ceil(dist * 2.2));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const omt = 1 - t;
    const px = omt * omt * basePt[0] + 2 * omt * t * midPt[0] + t * t * tipPt[0];
    const py = omt * omt * basePt[1] + 2 * omt * t * midPt[1] + t * t * tipPt[1];
    const pz = omt * omt * basePt[2] + 2 * omt * t * midPt[2] + t * t * tipPt[2];
    const w = t < 0.48
      ? lerp(wBase, wMid, t / 0.48)
      : lerp(wMid, 1.0, (t - 0.48) / 0.52);
    const isTip = t >= tipStartT;
    const col = isTip ? colTip : colFrame;
    const mat = isTip ? matTip : matFrame;
    const evalT = isTip ? (t - tipStartT) / Math.max(0.01, 1 - tipStartT) : t;
    g.ellipsoid(
      px,
      py,
      pz,
      Math.max(1.0, w * 0.72),
      Math.max(1.1, w),
      Math.max(1.05, halfZ),
      (vx, vy, vz) => evalCol(col, vx, vy, vz, evalT, 'xy'),
      mat
    );
  }
}

/**
 * Stamps a fluted tapering obelisk shaft (vertical carved channels on all 4 faces)
 * with optional raised corner ribs and brass/bronze vertical inlay rails.
 */
export function stampFlutedObeliskShaft(g, cx, cz, y0, y1, half0, half1, stonePainter, stoneMat, trimCol, trimMat, opts = {}) {
  const fluteDepth = opts.fluteDepth ?? 1.25;
  const flutePeriod = opts.flutePeriod ?? 4.0;
  const collarEvery = opts.collarEvery ?? 0;
  const cornerTrim = opts.cornerTrim !== false;
  for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
    const t = (y - y0) / Math.max(1, y1 - y0);
    const half = lerp(half0, half1, t);
    const isCollar = collarEvery > 0 && ((y - y0) % collarEvery === 0 || (y - y0) % collarEvery === 1) && y > y0 + 2 && y < y1 - 2;
    const pad = Math.ceil(half + 2);
    for (let dz = -pad; dz <= pad; dz += 1) {
      for (let dx = -pad; dx <= pad; dx += 1) {
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        const adx = Math.abs(px - cx);
        const adz = Math.abs(pz - cz);
        if (isCollar) {
          const ch = half + 1.0;
          if (adx > ch || adz > ch) continue;
          if (adx + adz > ch * 1.72) continue;
          putVox(g, px, y, pz, trimCol, trimMat, Math.abs(adz) >= Math.abs(adx) ? 'xy' : 'zy');
          continue;
        }
        if (adx > half || adz > half) continue;
        // Subtle chamfered corners
        if (adx + adz > half * 1.78) continue;
        const onZFace = adz >= half - fluteDepth - 0.6 && adx < half - 2.2;
        const onXFace = adx >= half - fluteDepth - 0.6 && adz < half - 2.2;
        let carve = false;
        if (onZFace) {
          const wave = Math.cos(((px - cx) / flutePeriod) * Math.PI * 2);
          if (wave < -0.22 && adz > half - fluteDepth) carve = true;
        }
        if (onXFace) {
          const wave = Math.cos(((pz - cz) / flutePeriod) * Math.PI * 2);
          if (wave < -0.22 && adx > half - fluteDepth) carve = true;
        }
        if (carve) continue;
        const isCorner = cornerTrim && adx + adz >= half * 1.78 - 1.5;
        if (isCorner) {
          putVox(g, px, y, pz, trimCol, trimMat, adz >= adx ? 'xy' : 'zy');
        } else {
          putVox(g, px, y, pz, stonePainter, stoneMat, adz >= adx ? 'xy' : 'zy');
        }
      }
    }
  }
}

/**
 * Enforces an exact 2-vox-thick occupied ground skirt on y = 0..1 across any occupied
 * footprint at the base so LOD1 downsample(2) guarantees minY === 0.0000 and 0% drift.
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
 * Enforces connectivity-safe grounding & pruning check, then finalizes into a
 * standard buildCraftAssetHandle descriptor.
 */
export function inspectAndFinalizeTrophy(id, g, ctx = {}, extra = {}) {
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
