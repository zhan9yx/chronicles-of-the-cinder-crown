/**
 * @file src/content/packs/relics_artifacts/ancient_runic_megaliths_and_obelisks/helpers.js
 * Pure-JS micro-voxel sculpting primitives, cause-driven palettes, LOD1-safe
 * 2x2-aligned emissive rune carvers, catenary chains, hexagonal/octagonal
 * columns, and grounding/connectivity checks for `pack_ancient_runic_megaliths_and_obelisks`.
 *
 * Strict hygiene:
 * - Zero `three` imports.
 * - Zero `matte_voxel` fallback (every write uses explicit canonical semantic keys).
 * - Zero static fluids (`water` / `oil` / `magma`).
 * - Never passes `'fabric'` or `'foliage'` to `VoxelV3SurfaceCraft.paint()`.
 * - RGB channels capped <= 0xf0 to prevent vertex-shade byte overflow.
 * - Zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE_METERS = 0.0625; // 1/16 m architectural pitch (LOD1 = 1/8 m)

export const CANONICAL_MEGALITH_MATERIALS = Object.freeze(new Set([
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

export function hash2(x, z, seed = 41) {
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
  const dampTopY = opts.dampTopY ?? 18;
  const dampFactor = opts.dampFactor ?? 0.72;
  const peakY = opts.peakY ?? 120;
  const peakLift = opts.peakLift ?? 1.08;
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
  const courseH = opts.courseH ?? 6;
  const blockW = opts.blockW ?? 10;
  const blockD = opts.blockD ?? 10;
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
export function makeMossPainter(palette = [0x26482a, 0x356436, 0x48823f, 0x629e49, 0x7cb85e], seed = 13) {
  return (x, y, z) => {
    const patch = hash3(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3), seed);
    const wave = Math.sin(x * 0.24 + y * 0.19) * Math.cos(z * 0.23 - y * 0.14);
    const t = clamp(patch * 0.65 + (wave * 0.5 + 0.5) * 0.35, 0, 0.999);
    const idx = Math.floor(t * palette.length);
    return capHex(palette[idx]);
  };
}

/**
 * Quantized stratified rock / granite / basalt painter for rough megalith stones.
 */
export function makeStrataRockPainter(palette, opts = {}) {
  const bandH = opts.bandH ?? 4;
  const cellW = opts.cellW ?? 5;
  const seed = opts.seed ?? 31;
  const crackChance = opts.crackChance ?? 0.08;
  const crackHex = opts.crackHex ?? shadeHex(palette[0], 0.65);
  const fn = (x, y, z) => {
    const bx = Math.floor(x / cellW);
    const bz = Math.floor(z / cellW);
    const warp = Math.round(Math.sin(bx * 0.8 + bz * 0.6 + seed) * 1.6);
    const strata = Math.floor((y + warp) / bandH);
    const h = hash3(bx, strata, bz, seed);
    if (h < crackChance && y % bandH === 0) return capHex(crackHex);
    const idx = clamp(Math.floor(h * palette.length), 0, palette.length - 1);
    return capHex(palette[idx]);
  };
  return opts.dampTopY ? verticalWeather(fn, opts) : fn;
}

/**
 * Quantized glacial ice & frost rime painter (pure procedural, zero smooth shaders).
 */
export function makeIcePainter(palette = [0x6e9bc4, 0x8cb9dc, 0xb0d6ea, 0xcce6f0, 0xe2eef0], seed = 73) {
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
 * Creates a strict canonical megalith grid enforcing <= 4 materials (exact match to
 * ASSET_BUDGETS.biome_wonder.maxDrawCalls === 4) and zero forbidden fluids/matte keys.
 */
export function makeMegalithGrid(dimX, dimY, dimZ, materialKeys, voxelSizeMeters = VOXEL_SIZE_METERS) {
  if (dimX % 2 !== 0 || dimY % 2 !== 0 || dimZ % 2 !== 0) {
    throw new Error(`Megalith grid dimensions (${dimX}x${dimY}x${dimZ}) must all be even for exact LOD1 parity`);
  }
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 4) {
    throw new Error(`Material count ${cleanKeys.length} exceeds biome_wonder maxDrawCalls=4 budget`);
  }
  for (const key of cleanKeys) {
    if (FORBIDDEN_FLUID_MATERIALS.has(key)) {
      throw new Error(`Forbidden static fluid material "${key}" in megalith pack`);
    }
    if (!CANONICAL_MEGALITH_MATERIALS.has(key)) {
      throw new Error(`Non-canonical material key "${key}" in megalith pack`);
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
 * Stamps a 2x2x2-aligned block at even voxel coordinates so LOD1 downsample(2)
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
 * Draws a crisp 2x2-aligned, 2-vox-deep emissive rune bitmap onto a face.
 * Every `'#'` character stamps an even-aligned 2x2x2 block so downsample(2)
 * preserves the exact glyph symmetry and glow on both LOD0 and LOD1.
 */
export function stampRuneGlyph2x2(g, pattern, opts) {
  const {
    cx,
    y0,
    zPlane,
    xPlane,
    axis = 'z',
    color,
    mat = 'emissive_rune',
    onlyOnSolid = false,
  } = opts;
  const rows = pattern.length;
  const cols = pattern[0].length;
  const startU = Math.floor((cx - cols) / 2) * 2;
  const startY = Math.floor(y0 / 2) * 2;
  for (let r = 0; r < rows; r += 1) {
    const row = pattern[rows - 1 - r];
    for (let c = 0; c < cols; c += 1) {
      if (row[c] !== '#') continue;
      const eu = startU + c * 2;
      const ey = startY + r * 2;
      const t = rows > 1 ? Math.abs((r / (rows - 1)) - 0.5) * 1.4 : 0;
      const col = typeof color === 'function' ? (x, y, z) => color(x, y, z, t) : color;
      if (axis === 'z') {
        const ez = Math.floor(zPlane / 2) * 2;
        if (onlyOnSolid && !g.isSolid(eu, ey, ez) && !g.isSolid(eu, ey, ez + 1)) continue;
        putEven2x2(g, eu, ey, ez, col, mat, 'z', 2);
      } else if (axis === 'x') {
        const ex = Math.floor(xPlane / 2) * 2;
        if (onlyOnSolid && !g.isSolid(ex, ey, eu) && !g.isSolid(ex + 1, ey, eu)) continue;
        putEven2x2(g, ex, ey, eu, col, mat, 'x', 2);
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
 * Draws a filled horizontal disk or ring (optional polygon sides = 6/8/Infinity).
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
        let dist;
        if (sides === 6 || sides === 8) {
          const ang = Math.atan2(dz, dx) + rotRad;
          const sector = (Math.PI * 2) / sides;
          const local = ((ang % sector) + sector) % sector - sector * 0.5;
          dist = Math.hypot(dx, dz) * Math.cos(local) / Math.cos(sector * 0.5);
        } else {
          dist = Math.hypot(dx, dz);
        }
        if (dist <= ro && dist >= ri) {
          const x = Math.round(cx + dx);
          const z = Math.round(cz + dz);
          if (!g.inBounds(x, y, z)) continue;
          let c;
          if (col && typeof col === 'object' && col.xy) {
            c = y === Math.round(y1) ? col.xz(x, y, z) : (Math.abs(dz) >= Math.abs(dx) ? col.xy(x, y, z) : col.zy(x, y, z));
          } else {
            c = evalCol(col, x, y, z, dist / Math.max(1, ro));
          }
          if (edgeBoost !== 1.0 && dist > ro - 1.5) c = shadeHex(c, edgeBoost);
          g.set(x, y, z, c, mat);
        }
      }
    }
  }
}

/**
 * Draws a strictly 6-connected tapered thick tube/pillar/vine/root along a 3D polyline.
 * Uses 2x2x2+ radius options so thin strands survive LOD1 downsample(2) cleanly.
 */
export function sweepTube6(g, pts, r0, r1, col, mat, opts = {}) {
  if (!pts || pts.length < 2) return;
  const stepsMul = opts.stepsMul ?? 1.5;
  const minR = opts.minR ?? 1.05;
  const flatY = Boolean(opts.flatY);
  let totalSeg = pts.length - 1;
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
        g.ellipsoid(x, y, z, r, Math.max(0.85, r * 0.72), r, (vx, vy, vz) => evalCol(col, vx, vy, vz, globalT), mat);
      } else {
        g.ellipsoid(x, y, z, r, r, r, (vx, vy, vz) => evalCol(col, vx, vy, vz, globalT), mat);
      }
    }
  }
}

/**
 * Supercovered 2x2-thick catenary chain linking two 3D points (guarantees 6-connected
 * survival on both LOD0 and LOD1 with rhythmic forged chain-link shading).
 */
export function drawChainCatenary(g, p0, p1, sag, linkRadius, colA, colB, mat = 'iron') {
  const dist = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const steps = Math.max(12, Math.ceil(dist * 2.2));
  let prev = [Math.round(p0[0]), Math.round(p0[1]), Math.round(p0[2])];
  const stampLink = (x, y, z, sIdx) => {
    const useAlt = Math.floor(sIdx / 4) % 2 === 1;
    const c = useAlt ? colB : colA;
    if (linkRadius >= 1.1) {
      const ex = Math.floor(x / 2) * 2;
      const ey = Math.floor(y / 2) * 2;
      const ez = Math.floor(z / 2) * 2;
      for (let dy = 0; dy < 2; dy += 1) {
        for (let dz = 0; dz < 2; dz += 1) {
          for (let dx = 0; dx < 2; dx += 1) {
            if (useAlt && (dx === 1 && dy === 1)) continue;
            putVox(g, ex + dx, ey + dy, ez + dz, c, mat);
          }
        }
      }
      // Guarantee solid 6-connected spine through exact rounded center
      putVox(g, x, y, z, c, mat);
      putVox(g, x, y, z + 1 <= g.dimZ - 1 ? z + 1 : z, c, mat);
      putVox(g, x + 1 <= g.dimX - 1 ? x + 1 : x, y, z, c, mat);
    } else {
      putVox(g, x, y, z, c, mat);
    }
  };
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const tx = Math.round(lerp(p0[0], p1[0], t));
    const ty = Math.round(lerp(p0[1], p1[1], t) - 4 * sag * t * (1 - t));
    const tz = Math.round(lerp(p0[2], p1[2], t));
    // Step one axis at a time from prev to target so path is strictly 6-connected
    while (prev[0] !== tx) {
      prev[0] += Math.sign(tx - prev[0]);
      stampLink(prev[0], prev[1], prev[2], s);
    }
    while (prev[1] !== ty) {
      prev[1] += Math.sign(ty - prev[1]);
      stampLink(prev[0], prev[1], prev[2], s);
    }
    while (prev[2] !== tz) {
      prev[2] += Math.sign(tz - prev[2]);
      stampLink(prev[0], prev[1], prev[2], s);
    }
    stampLink(tx, ty, tz, s);
  }
}

/**
 * Stamps a tilted thick ring / armillary meridian arc centered at (cx, cy, cz).
 * Uses 2x2-wide cross-section for rock-solid LOD1 survival.
 */
export function drawTiltedRing(g, cx, cy, cz, radius, tubeR, rotX, rotY, rotZ, col, mat, opts = {}) {
  const segs = opts.segs ?? 96;
  const skipFn = opts.skipFn ?? null;
  const cxR = Math.cos(rotX), sxR = Math.sin(rotX);
  const cyR = Math.cos(rotY), syR = Math.sin(rotY);
  const czR = Math.cos(rotZ), szR = Math.sin(rotZ);
  let prev = null;
  for (let i = 0; i <= segs; i += 1) {
    const ang = (i / segs) * Math.PI * 2;
    if (skipFn && skipFn(ang)) {
      prev = null;
      continue;
    }
    let px = Math.cos(ang) * radius;
    let py = 0;
    let pz = Math.sin(ang) * radius;
    // Rotate X
    let y1 = py * cxR - pz * sxR;
    let z1 = py * sxR + pz * cxR;
    py = y1; pz = z1;
    // Rotate Z
    let x2 = px * czR - py * szR;
    let y2 = px * szR + py * czR;
    px = x2; py = y2;
    // Rotate Y
    let x3 = px * cyR + pz * syR;
    let z3 = -px * syR + pz * cyR;
    px = x3; pz = z3;
    const wx = cx + px;
    const wy = cy + py;
    const wz = cz + pz;
    const bandCol = opts.bandCol && (i % 12 < 2) ? opts.bandCol : col;
    g.ellipsoid(wx, wy, wz, tubeR, tubeR, tubeR, (x, y, z) => evalCol(bandCol, x, y, z, i / segs), mat);
    if (prev) {
      // Ensure 6-connected bridge between consecutive samples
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
    const curX = Math.max(0.5, rx * scale);
    const curZ = Math.max(0.5, rz * scale);
    const ex = Math.ceil(curX);
    const ez = Math.ceil(curZ);
    for (let dz = -ez; dz <= ez; dz += 1) {
      for (let dx = -ex; dx <= ex; dx += 1) {
        const manhattan = Math.abs(dx) / curX + Math.abs(dz) / curZ;
        const maxNorm = Math.max(Math.abs(dx) / curX, Math.abs(dz) / curZ);
        const inside = octSides ? (manhattan * 0.65 + maxNorm * 0.35 <= 1.04) : (manhattan <= 1.04);
        if (!inside) continue;
        putVox(g, cx + dx, y, cz + dz, (vx, vy, vz) => evalCol(colCore, vx, vy, vz, t * 0.7 + (manhattan * 0.3)), mat);
      }
    }
  }
}

/**
 * Measures raw occupied voxel bounds and checks 6-connected grounding before pruning.
 */
export function inspectAndFinalizeMegalith(id, g, ctx = {}, extra = {}) {
  const diag = g.pruneFloatingVoxels({ policy: 'ground' });
  if (diag.pruned > 0) {
    // Throw during development/test if a feature ever floats instead of silently discarding!
    throw new Error(`${id} has ${diag.pruned} floating voxels (rawPruned must be 0)!`);
  }
  const handle = finish(id, g, ctx, {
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
    }),
  });
  return handle;
}

/**
 * Enforces an exact 2-vox-thick occupied ground skirt on y = 0..1 across any occupied footprint
 * near the base so LOD1 downsample(2) guarantees minY === 0.0000.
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
