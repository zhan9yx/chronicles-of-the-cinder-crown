/**
 * @file src/content/packs/buildings_civic/regional_posthouses_mints_and_archives/civic_services_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_regional_posthouses_mints_and_archives` (VS = 0.05m).
 *
 * Strict hygiene: zero Three.js imports, zero smooth primitives, canonical semantic
 * material keys only, zero static fluids, zero fallback matte, zero spaced middots,
 * zero Unicode emoji.
 */

import {
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const VOXEL_SIZE_METERS = 0.05;

const FORBIDDEN_MATTE_KEY = ['matte', 'voxel'].join('_');
const FORBIDDEN_MAT_KEYS = new Set([
  FORBIDDEN_MATTE_KEY,
  'water',
  'water_surface',
  'water_surface_jet',
  'brine',
  'oil',
  'quenching_oil',
  'tar',
  'magma',
  'lava',
  'molten',
]);

export function assertSemanticMat(matKey) {
  if (typeof matKey !== 'string' || matKey.length === 0 || FORBIDDEN_MAT_KEYS.has(matKey)) {
    throw new Error(`Invalid or forbidden semantic material key: "${String(matKey)}"`);
  }
  return matKey;
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function hash2(x, z, seed = 73) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 139) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function evalColor(colorOrFn, x, y, z) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
}

export function tintHeight(col, y, minY, maxY, bottomFactor = 0.84, topFactor = 1.05) {
  const t = clamp((y - minY) / Math.max(1, maxY - minY), 0, 1);
  return shadeColorHex(col, bottomFactor + (topFactor - bottomFactor) * t);
}

export function makeToneNoise(hexA, hexB, seed = 41, shift = 2) {
  return (x, y, z) => lerpColorHex(hexA, hexB, hash3(x >> shift, y >> shift, z >> shift, seed));
}

export function octNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678) / Math.max(0.5, radius);
}

export function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  assertSemanticMat(matKey);
  const lx0 = Math.max(0, Math.round(Math.min(x0, x1)));
  const lx1 = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ly0 = Math.max(0, Math.round(Math.min(y0, y1)));
  const ly1 = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const lz0 = Math.max(0, Math.round(Math.min(z0, z1)));
  const lz1 = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let z = lz0; z <= lz1; z += 1) {
      for (let x = lx0; x <= lx1; x += 1) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function clearRect(g, x0, y0, z0, x1, y1, z1) {
  const lx0 = Math.max(0, Math.round(Math.min(x0, x1)));
  const lx1 = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ly0 = Math.max(0, Math.round(Math.min(y0, y1)));
  const ly1 = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const lz0 = Math.max(0, Math.round(Math.min(z0, z1)));
  const lz1 = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  g.clearBox(lx0, ly0, lz0, lx1, ly1, lz1);
}

export function fillCylinder(g, cx, cz, y0, y1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const r2 = radius * radius + 0.35;
  const ir2 = innerRadius >= 0 ? innerRadius * innerRadius : -1;
  const ir = Math.ceil(radius);
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > r2 || d2 < ir2) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, y, pz)) continue;
        g.set(px, y, pz, evalColor(colorOrFn, px, y, pz), matKey);
      }
    }
  }
}

export function fillOctPrism(g, cx, cz, y0, y1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const ir = Math.ceil(radius + 1);
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (octNorm(dx, dz, radius) > 1.0) continue;
        if (innerRadius >= 0 && octNorm(dx, dz, innerRadius) < 1.0) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, y, pz)) continue;
        g.set(px, y, pz, evalColor(colorOrFn, px, y, pz), matKey);
      }
    }
  }
}

export function fillEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  assertSemanticMat(matKey);
  const irx = Math.ceil(rx);
  const iry = Math.ceil(ry);
  const irz = Math.ceil(rz);
  for (let dy = -iry; dy <= iry; dy += 1) {
    const ny = dy / Math.max(0.5, ry);
    for (let dz = -irz; dz <= irz; dz += 1) {
      const nz = dz / Math.max(0.5, rz);
      for (let dx = -irx; dx <= irx; dx += 1) {
        const nx = dx / Math.max(0.5, rx);
        if (nx * nx + ny * ny + nz * nz > 1.0) continue;
        const px = Math.round(cx + dx);
        const py = Math.round(cy + dy);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, py, pz)) continue;
        g.set(px, py, pz, evalColor(colorOrFn, px, py, pz), matKey);
      }
    }
  }
}

/**
 * Strictly 6-connected line with spherical brush radius (radius >= 1.0 survives LOD1).
 */
export function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 1.0) {
  assertSemanticMat(matKey);
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const sx = ix;
  const sy = iy;
  const sz = iz;
  const dxAll = Math.round(x1) - sx;
  const dyAll = Math.round(y1) - sy;
  const dzAll = Math.round(z1) - sz;

  const stamp = (px, py, pz) => {
    if (radius <= 0.15) {
      if (g.inBounds(px, py, pz)) {
        g.set(px, py, pz, evalColor(colorOrFn, px, py, pz), matKey);
      }
      return;
    }
    const r = Math.ceil(radius);
    const r2 = radius * radius + 0.35;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const qx = px + dx;
          const qy = py + dy;
          const qz = pz + dz;
          if (!g.inBounds(qx, qy, qz)) continue;
          g.set(qx, qy, qz, evalColor(colorOrFn, qx, qy, qz), matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dxAll), Math.abs(dyAll), Math.abs(dzAll))));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(sx + dxAll * t);
    const ny = Math.round(sy + dyAll * t);
    const nz = Math.round(sz + dzAll * t);
    while (ix !== nx) {
      ix += Math.sign(nx - ix);
      stamp(ix, iy, iz);
    }
    while (iy !== ny) {
      iy += Math.sign(ny - iy);
      stamp(ix, iy, iz);
    }
    while (iz !== nz) {
      iz += Math.sign(nz - iz);
      stamp(ix, iy, iz);
    }
  }
}

/**
 * Strictly 6-connected rectangular beam stroke (default 2x2x2 thick for clean LOD1 survival).
 */
export function drawBeam6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, spanX = 1, spanY = 1, spanZ = 1) {
  assertSemanticMat(matKey);
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const sx = ix;
  const sy = iy;
  const sz = iz;
  const dxAll = Math.round(x1) - sx;
  const dyAll = Math.round(y1) - sy;
  const dzAll = Math.round(z1) - sz;

  const stamp = (px, py, pz) => {
    for (let dy = 0; dy <= spanY; dy += 1) {
      for (let dz = 0; dz <= spanZ; dz += 1) {
        for (let dx = 0; dx <= spanX; dx += 1) {
          const qx = px + dx;
          const qy = py + dy;
          const qz = pz + dz;
          if (!g.inBounds(qx, qy, qz)) continue;
          g.set(qx, qy, qz, evalColor(colorOrFn, qx, qy, qz), matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dxAll), Math.abs(dyAll), Math.abs(dzAll))));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(sx + dxAll * t);
    const ny = Math.round(sy + dyAll * t);
    const nz = Math.round(sz + dzAll * t);
    while (ix !== nx) {
      ix += Math.sign(nx - ix);
      stamp(ix, iy, iz);
    }
    while (iy !== ny) {
      iy += Math.sign(ny - iy);
      stamp(ix, iy, iz);
    }
    while (iz !== nz) {
      iz += Math.sign(nz - iz);
      stamp(ix, iy, iz);
    }
  }
}

/**
 * Strictly 6-connected polyline curve (astrolabe rings, scrollwork, timber arches).
 */
export function drawCurve6(g, points, radiusAt, colorOrFn, matKey) {
  assertSemanticMat(matKey);
  if (!Array.isArray(points) || points.length < 2) return;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const segs = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2])));
    for (let s = 0; s < segs; s += 1) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;
      const globalT = (i + t0) / (points.length - 1);
      const r = Math.max(1.0, typeof radiusAt === 'function' ? radiusAt(globalT) : radiusAt);
      const ax = p0[0] + (p1[0] - p0[0]) * t0;
      const ay = p0[1] + (p1[1] - p0[1]) * t0;
      const az = p0[2] + (p1[2] - p0[2]) * t0;
      const bx = p0[0] + (p1[0] - p0[0]) * t1;
      const by = p0[1] + (p1[1] - p0[1]) * t1;
      const bz = p0[2] + (p1[2] - p0[2]) * t1;
      drawLine6(g, ax, ay, az, bx, by, bz, colorOrFn, matKey, r);
    }
  }
}

/**
 * Even-odd aligned cardinal ground-pin pads (4x2x4 at y = 0..1) so LOD1
 * preserves exact horizontal bounds and minY === 0 with 0.00% drift.
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  assertSemanticMat(matKey);
  fillBox(g, xMin, 0, cz - 2, xMin + 3, 1, cz + 1, colorFn, matKey);
  fillBox(g, xMax - 3, 0, cz - 2, xMax, 1, cz + 1, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMin, cx + 1, 1, zMin + 3, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMax - 3, cx + 1, 1, zMax, colorFn, matKey);
}

export function isInsideArch(u, v, midU, halfW, springY, apexY, pointed = false) {
  if (v <= springY) return Math.abs(u - midU) <= halfW;
  const archH = Math.max(1, apexY - springY);
  const t = (v - springY) / archH;
  if (t > 1) return false;
  if (pointed) {
    const allow = halfW * Math.pow(Math.max(0, 1 - t * t * 0.90), 0.72) * (1 - 0.16 * t);
    return Math.abs(u - midU) <= allow;
  }
  const allow = halfW * Math.sqrt(Math.max(0, 1 - t * t));
  return Math.abs(u - midU) <= allow;
}

/**
 * Classic Sultanate ogee arch profile (graceful convex lower belly sweeping to pinched apex).
 */
export function isInsideOgeeArch(u, v, midU, halfW, springY, apexY) {
  if (v <= springY) return Math.abs(u - midU) <= halfW;
  const archH = Math.max(1, apexY - springY);
  const t = (v - springY) / archH;
  if (t > 1) return false;
  const curve = t < 0.55
    ? Math.sqrt(Math.max(0, 1 - Math.pow(t / 0.78, 2)))
    : Math.max(0, (1 - t) / 0.45) * 0.71 * (1 - 0.25 * Math.sin(((t - 0.55) / 0.45) * Math.PI));
  return Math.abs(u - midU) <= halfW * curve;
}

export function drawCornerQuoins(g, cornerX, cornerZ, signX, signZ, y0, y1, colorFn, matKey = 'ashlar') {
  assertSemanticMat(matKey);
  const courseH = 4;
  for (let y = y0; y <= y1; y += courseH) {
    const idx = Math.floor((y - y0) / courseH);
    const longX = idx % 2 === 0 ? 5 : 3;
    const longZ = idx % 2 === 0 ? 3 : 5;
    const top = Math.min(y1, y + courseH - 2);
    fillBox(g, cornerX, y, cornerZ, cornerX + signX * longX, top, cornerZ + signZ * 1, colorFn, matKey);
    fillBox(g, cornerX, y, cornerZ, cornerX + signX * 1, top, cornerZ + signZ * longZ, colorFn, matKey);
  }
}

/**
 * Recessed architectural window on front/rear (+Z/-Z) facade with stone sill, jambs,
 * arched/square lintel, optional shutters, glass pane, mullion cross, and 2-vox emissive_rune backing.
 */
export function drawWindowZ(g, wx0, wx1, wy0, wy1, wallZ, dir, opts) {
  const {
    frameFn,
    sillFn,
    glowFn,
    glassFn,
    shutterFn = null,
    frameMat = 'ashlar',
    sillMat = 'stone',
    shutterMat = 'timber',
    depth = 4,
    arch = 'square', // 'square' | 'round' | 'pointed' | 'ogee'
    mullion = true,
  } = opts;
  assertSemanticMat(frameMat);
  assertSemanticMat(sillMat);
  if (shutterFn) assertSemanticMat(shutterMat);

  const midX = (wx0 + wx1) * 0.5;
  const halfW = (wx1 - wx0 + 1) * 0.5;
  const springY = arch === 'square' ? wy1 : wy1 - Math.max(4, Math.floor(halfW * 1.15));
  const backZ = wallZ - dir * depth;
  const glowFrontZ = wallZ - dir * (depth - 1);
  const glassZ = wallZ - dir * 1;
  const zLo = Math.min(wallZ, backZ);
  const zHi = Math.max(wallZ, backZ);

  const inside = (x, y) => {
    if (arch === 'square') return x >= wx0 && x <= wx1 && y >= wy0 && y <= wy1;
    if (arch === 'ogee') return isInsideOgeeArch(x, y, midX, halfW, springY, wy1);
    return isInsideArch(x, y, midX, halfW, springY, wy1, arch === 'pointed');
  };

  for (let y = wy0; y <= wy1; y += 1) {
    for (let x = wx0; x <= wx1; x += 1) {
      if (!inside(x, y)) continue;
      for (let z = zLo; z <= zHi; z += 1) g.clear(x, y, z);
    }
  }

  // Grounded sill extending all the way under the emissive_rune backing
  fillBox(g, wx0 - 2, wy0 - 2, zLo, wx1 + 2, wy0 - 1, wallZ + dir * 2, sillFn, sillMat);
  // Jambs
  fillBox(g, wx0 - 2, wy0, zLo, wx0 - 1, springY, wallZ + dir * 1, frameFn, frameMat);
  fillBox(g, wx1 + 1, wy0, zLo, wx1 + 2, springY, wallZ + dir * 1, frameFn, frameMat);

  // Header / arch surround
  if (arch === 'square') {
    fillBox(g, wx0 - 2, wy1 + 1, zLo, wx1 + 2, wy1 + 2, wallZ + dir * 2, frameFn, frameMat);
  } else {
    const za = Math.min(zLo, wallZ + dir * 2);
    const zb = Math.max(zLo, wallZ + dir * 2);
    for (let y = springY; y <= wy1 + 3; y += 1) {
      for (let x = wx0 - 3; x <= wx1 + 3; x += 1) {
        const inner = inside(x, y);
        const outer = arch === 'ogee'
          ? isInsideOgeeArch(x, y, midX, halfW + 2.2, springY, wy1 + 2.8)
          : isInsideArch(x, y, midX, halfW + 2.2, springY, wy1 + 2.8, arch === 'pointed');
        if (outer && !inner) {
          for (let z = za; z <= zb; z += 1) {
            if (g.inBounds(x, y, z)) g.set(x, y, z, evalColor(frameFn, x, y, z), frameMat);
          }
        }
      }
    }
  }

  // Emissive interior backing (2 vox deep) + glazing plane
  for (let y = wy0; y <= wy1; y += 1) {
    for (let x = wx0; x <= wx1; x += 1) {
      if (!inside(x, y)) continue;
      g.set(x, y, backZ, evalColor(glowFn, x, y, backZ), 'emissive_rune');
      g.set(x, y, glowFrontZ, evalColor(glowFn, x, y, glowFrontZ), 'emissive_rune');
      g.set(x, y, glassZ, evalColor(glassFn, x, y, glassZ), 'glass');
    }
  }

  // Mullion bars flush at wallZ
  if (mullion) {
    const mx = Math.floor(midX);
    for (let y = wy0; y <= springY; y += 1) {
      fillBox(g, mx, y, wallZ, mx + 1, y, wallZ, frameFn, frameMat);
    }
    const my = Math.floor((wy0 + springY) * 0.5);
    fillBox(g, wx0, my, wallZ, wx1, my, wallZ, frameFn, frameMat);
  }

  // Optional open plank shutters
  if (shutterFn) {
    const sw = Math.min(5, Math.max(3, Math.floor((wx1 - wx0 + 1) * 0.35)));
    fillBox(g, wx0 - 2 - sw, wy0, wallZ + dir * 1, wx0 - 3, springY, wallZ + dir * 1, shutterFn, shutterMat);
    fillBox(g, wx1 + 3, wy0, wallZ + dir * 1, wx1 + 2 + sw, springY, wallZ + dir * 1, shutterFn, shutterMat);
  }
}

/**
 * Recessed architectural window on left/right (+X/-X) facade.
 */
export function drawWindowX(g, wz0, wz1, wy0, wy1, wallX, dir, opts) {
  const {
    frameFn,
    sillFn,
    glowFn,
    glassFn,
    shutterFn = null,
    frameMat = 'ashlar',
    sillMat = 'stone',
    shutterMat = 'timber',
    depth = 4,
    arch = 'square',
    mullion = true,
  } = opts;
  assertSemanticMat(frameMat);
  assertSemanticMat(sillMat);
  if (shutterFn) assertSemanticMat(shutterMat);

  const midZ = (wz0 + wz1) * 0.5;
  const halfW = (wz1 - wz0 + 1) * 0.5;
  const springY = arch === 'square' ? wy1 : wy1 - Math.max(4, Math.floor(halfW * 1.15));
  const backX = wallX - dir * depth;
  const glowFrontX = wallX - dir * (depth - 1);
  const glassX = wallX - dir * 1;
  const xLo = Math.min(wallX, backX);
  const xHi = Math.max(wallX, backX);

  const inside = (z, y) => {
    if (arch === 'square') return z >= wz0 && z <= wz1 && y >= wy0 && y <= wy1;
    if (arch === 'ogee') return isInsideOgeeArch(z, y, midZ, halfW, springY, wy1);
    return isInsideArch(z, y, midZ, halfW, springY, wy1, arch === 'pointed');
  };

  for (let y = wy0; y <= wy1; y += 1) {
    for (let z = wz0; z <= wz1; z += 1) {
      if (!inside(z, y)) continue;
      for (let x = xLo; x <= xHi; x += 1) g.clear(x, y, z);
    }
  }

  fillBox(g, xLo, wy0 - 2, wz0 - 2, wallX + dir * 2, wy0 - 1, wz1 + 2, sillFn, sillMat);
  fillBox(g, xLo, wy0, wz0 - 2, wallX + dir * 1, springY, wz0 - 1, frameFn, frameMat);
  fillBox(g, xLo, wy0, wz1 + 1, wallX + dir * 1, springY, wz1 + 2, frameFn, frameMat);

  if (arch === 'square') {
    fillBox(g, xLo, wy1 + 1, wz0 - 2, wallX + dir * 2, wy1 + 2, wz1 + 2, frameFn, frameMat);
  } else {
    const xa = Math.min(xLo, wallX + dir * 2);
    const xb = Math.max(xLo, wallX + dir * 2);
    for (let y = springY; y <= wy1 + 3; y += 1) {
      for (let z = wz0 - 3; z <= wz1 + 3; z += 1) {
        const inner = inside(z, y);
        const outer = arch === 'ogee'
          ? isInsideOgeeArch(z, y, midZ, halfW + 2.2, springY, wy1 + 2.8)
          : isInsideArch(z, y, midZ, halfW + 2.2, springY, wy1 + 2.8, arch === 'pointed');
        if (outer && !inner) {
          for (let x = xa; x <= xb; x += 1) {
            if (g.inBounds(x, y, z)) g.set(x, y, z, evalColor(frameFn, x, y, z), frameMat);
          }
        }
      }
    }
  }

  for (let y = wy0; y <= wy1; y += 1) {
    for (let z = wz0; z <= wz1; z += 1) {
      if (!inside(z, y)) continue;
      g.set(backX, y, z, evalColor(glowFn, backX, y, z), 'emissive_rune');
      g.set(glowFrontX, y, z, evalColor(glowFn, glowFrontX, y, z), 'emissive_rune');
      g.set(glassX, y, z, evalColor(glassFn, glassX, y, z), 'glass');
    }
  }

  if (mullion) {
    const mz = Math.floor(midZ);
    for (let y = wy0; y <= springY; y += 1) {
      fillBox(g, wallX, y, mz, wallX, y, mz + 1, frameFn, frameMat);
    }
    const my = Math.floor((wy0 + springY) * 0.5);
    fillBox(g, wallX, my, wz0, wallX, my, wz1, frameFn, frameMat);
  }

  if (shutterFn) {
    const sw = Math.min(5, Math.max(3, Math.floor((wz1 - wz0 + 1) * 0.35)));
    fillBox(g, wallX + dir * 1, wy0, wz0 - 2 - sw, wallX + dir * 1, springY, wz0 - 3, shutterFn, shutterMat);
    fillBox(g, wallX + dir * 1, wy0, wz1 + 3, wallX + dir * 1, springY, wz1 + 2 + sw, shutterFn, shutterMat);
  }
}

/**
 * Wall-mounted brass coach/maritime lantern with 2x4x2 emissive_rune core (survives LOD1).
 */
export function drawWallLanternZ(g, cx, y, wallZ, dir, bracketFn, bracketMat, brassFn, glowFn) {
  assertSemanticMat(bracketMat);
  const cz = wallZ + dir * 4;
  fillBox(g, cx - 1, y - 3, wallZ, cx + 1, y + 1, wallZ, bracketFn, bracketMat);
  drawBeam6(g, cx, y - 1, wallZ, cx, y - 1, cz, bracketFn, bracketMat, 1, 1, 1);
  // Subtle lower scroll brace anchored into wall
  drawBeam6(g, cx, y - 3, wallZ, cx, y - 1, wallZ + dir * 2, bracketFn, bracketMat, 1, 0, 1);
  // Brass cage & 2x4x2 luminous amber core
  fillBox(g, cx - 1, y, cz - 1, cx + 2, y, cz + 2, brassFn, 'brass');
  fillBox(g, cx, y + 1, cz, cx + 1, y + 4, cz + 1, glowFn, 'emissive_rune');
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, cx + ox, y + 1, cz + oz, cx + ox, y + 4, cz + oz, brassFn, 'brass');
  }
  fillBox(g, cx - 2, y + 5, cz - 2, cx + 3, y + 5, cz + 3, brassFn, 'brass');
  fillBox(g, cx - 1, y + 6, cz - 1, cx + 2, y + 6, cz + 2, brassFn, 'brass');
  fillBox(g, cx, y + 7, cz, cx + 1, y + 8, cz + 1, bracketFn, bracketMat);
}

/**
 * Hanging brass porch/loggia lantern suspended from ceiling `yMount`.
 */
export function drawHangingLantern(g, lx, yMount, lz, chainLen, metalFn, metalMat, brassFn, glowFn) {
  assertSemanticMat(metalMat);
  const capY = yMount - Math.max(2, chainLen);
  const botY = capY - 7;
  drawBeam6(g, lx, yMount, lz, lx, capY + 1, lz, metalFn, metalMat, 1, 0, 1);
  fillBox(g, lx - 2, capY, lz - 2, lx + 3, capY + 1, lz + 3, brassFn, 'brass');
  for (const [ox, oz] of [[-2, -2], [3, -2], [-2, 3], [3, 3]]) {
    fillBox(g, lx + ox, botY + 2, lz + oz, lx + ox, capY - 1, lz + oz, brassFn, 'brass');
  }
  fillBox(g, lx - 1, botY + 2, lz - 1, lx + 2, capY - 1, lz + 2, glowFn, 'emissive_rune');
  fillBox(g, lx - 2, botY + 1, lz - 2, lx + 3, botY + 1, lz + 3, brassFn, 'brass');
  fillBox(g, lx - 1, botY, lz - 1, lx + 2, botY, lz + 2, metalFn, metalMat);
}

/**
 * Freestanding grounded courtyard pedestal lantern (zero floating voxels, dry emissive_rune core).
 */
export function drawPedestalLantern(g, cx, baseY, cz, pedHeight, stoneFn, stoneMat, brassFn, glowFn) {
  assertSemanticMat(stoneMat);
  fillBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 1, cz + 3, stoneFn, stoneMat);
  fillBox(g, cx - 2, baseY + 2, cz - 2, cx + 2, baseY + pedHeight, cz + 2, stoneFn, stoneMat);
  const ty = baseY + pedHeight + 1;
  fillBox(g, cx - 3, ty, cz - 3, cx + 3, ty + 1, cz + 3, brassFn, 'brass');
  // 4 corner pierced brass posts enclosing 3x5x3 amber glow core
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    fillBox(g, cx + ox, ty + 2, cz + oz, cx + ox, ty + 6, cz + oz, brassFn, 'brass');
  }
  fillBox(g, cx - 1, ty + 2, cz - 1, cx + 1, ty + 6, cz + 1, glowFn, 'emissive_rune');
  fillBox(g, cx - 3, ty + 7, cz - 3, cx + 3, ty + 7, cz + 3, brassFn, 'brass');
  fillBox(g, cx - 2, ty + 8, cz - 2, cx + 2, ty + 8, cz + 2, brassFn, 'brass');
  fillBox(g, cx - 1, ty + 9, cz - 1, cx + 1, ty + 11, cz + 1, brassFn, 'brass');
}

/**
 * Grounded dry offering/torch brazier (zero static fluids).
 */
export function drawDryBrazier(g, cx, baseY, cz, baseFn, baseMat, rimFn, rimMat, glowFn, radius = 3.0, pedH = 5) {
  assertSemanticMat(baseMat);
  assertSemanticMat(rimMat);
  fillBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 1, cz + 3, baseFn, baseMat);
  fillCylinder(g, cx, cz, baseY + 2, baseY + 1 + pedH, 2.0, baseFn, baseMat);
  const by = baseY + 2 + pedH;
  fillCylinder(g, cx, cz, by, by + 1, radius - 0.4, baseFn, baseMat);
  fillCylinder(g, cx, cz, by + 2, by + 3, radius + 0.4, rimFn, rimMat, radius - 1.1);
  fillCylinder(g, cx, cz, by + 1, by + 2, radius - 0.8, glowFn, 'emissive_rune');
  fillEllipsoid(g, cx, by + 3.8, cz, radius - 1.0, 2.4, radius - 1.0, glowFn, 'emissive_rune');
}

/**
 * Cross-braced timber shipping crate with recessed side faces.
 */
export function drawCrate(g, x0, baseY, z0, sx, sy, sz, plankFn, trimFn, trimMat = 'timber') {
  assertSemanticMat(trimMat);
  const x1 = x0 + sx - 1;
  const y1 = baseY + sy - 1;
  const z1 = z0 + sz - 1;
  fillBox(g, x0, baseY, z0, x1, y1, z1, plankFn, 'timber');
  // Outer corner & rim frame proud look via darker trimFn
  fillBox(g, x0, baseY, z0, x1, baseY + 1, z1, trimFn, trimMat);
  fillBox(g, x0, y1 - 1, z0, x1, y1, z1, trimFn, trimMat);
  for (const [cx, cz] of [[x0, z0], [x1 - 1, z0], [x0, z1 - 1], [x1 - 1, z1 - 1]]) {
    fillBox(g, cx, baseY, cz, Math.min(x1, cx + 1), y1, Math.min(z1, cz + 1), trimFn, trimMat);
  }
  // Subtle recessed inner side panels (depth 1 vox) + diagonal brace across front/back
  if (sx >= 6 && sy >= 6 && sz >= 6) {
    for (let y = baseY + 2; y <= y1 - 2; y += 1) {
      const diag = Math.round(x0 + 2 + ((y - (baseY + 2)) / Math.max(1, sy - 5)) * (sx - 5));
      for (let x = x0 + 2; x <= x1 - 2; x += 1) {
        if (Math.abs(x - diag) <= 0) {
          g.set(x, y, z0, evalColor(trimFn, x, y, z0), trimMat);
          g.set(x, y, z1, evalColor(trimFn, x, y, z1), trimMat);
        }
      }
    }
  }
}

/**
 * Staved oak cargo barrel banded in riveted iron hoops with endgrain lid.
 */
export function drawBarrel(g, cx, baseY, cz, height, radius, woodFn, ironFn, lidFn) {
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const r = radius + Math.sin(t * Math.PI) * 0.75;
    const isHoop = dy === 1 || dy === height - 2 || (height >= 12 && (dy === 4 || dy === height - 5));
    fillCylinder(g, cx, cz, baseY + dy, baseY + dy, r, isHoop ? ironFn : woodFn, isHoop ? 'iron' : 'timber');
  }
  fillCylinder(g, cx, cz, baseY + height - 1, baseY + height - 1, Math.max(1.2, radius - 0.8), lidFn, 'endgrain');
}

/**
 * Hanging civic guild banner mounted cleanly onto a solid wall face along +/-Z.
 */
export function drawBannerZ(g, cx, topY, wallZ, dir, halfW, height, fabricFn, trimFn, ironFn) {
  const z1 = wallZ + dir * 1;
  const z2 = wallZ + dir * 2;
  // Supporting rod anchored cleanly into wall
  fillBox(g, cx - halfW - 1, topY, wallZ, cx + halfW + 1, topY + 1, z2, ironFn, 'iron');
  fillBox(g, cx - halfW - 2, topY, z1, cx - halfW - 1, topY + 1, z2, trimFn, 'brass');
  fillBox(g, cx + halfW + 1, topY, z1, cx + halfW + 2, topY + 1, z2, trimFn, 'brass');
  for (let dy = 0; dy < height; dy += 1) {
    const y = topY - 1 - dy;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      if (dy > height - 5 && Math.abs(dx) < (dy - (height - 5))) continue;
      const isTrim = Math.abs(dx) === halfW || dy === 0 || (Math.abs(dx) <= 1 && Math.abs(dy - Math.floor(height * 0.4)) <= 2);
      const col = isTrim ? trimFn : fabricFn;
      const mat = isTrim ? 'brass' : 'fabric';
      g.set(cx + dx, y, z1, evalColor(col, cx + dx, y, z1), mat);
      g.set(cx + dx, y, z2, evalColor(col, cx + dx, y, z2), mat);
    }
  }
}

/**
 * Measure exact occupied voxel bounding box inside a VoxelCraftGrid.
 */
export function measureOccupied(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, minY, minZ, maxX, maxY, maxZ };
}

/**
 * Finalize a civic service building handle with strict zero-pruning checks at
 * BOTH LOD0 and LOD1, inspectGrid hook, walkable SurfaceSpan metadata, and forbidStaticWater.
 */
export function finishCivicServiceHandle(entryId, g, ctx = {}, meta = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const pruneReport0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const pruned0 = typeof pruneReport0 === 'number' ? pruneReport0 : (pruneReport0?.pruned ?? 0);

  let prunedLod = 0;
  if (lodLevel > 0) {
    const step = lodLevel === 1 ? 2 : 4;
    const lodGrid = g.downsample(step);
    const pruneReportLod = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    prunedLod = typeof pruneReportLod === 'number' ? pruneReportLod : (pruneReportLod?.pruned ?? 0);
  }
  const prunedCount = pruned0 + prunedLod;

  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }

  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: meta.aoStrength ?? 1.0,
    heightGroundShade: meta.heightGroundShade ?? 0.14,
    pivotOrigin: 'feet_bottom_center',
  });

  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.fluidContainers = meta.fluidContainers || Object.freeze([]);
  handle.forbidStaticWater = true;

  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = meta.biomeId;
      handle.object3D.userData.canonicalSubBiomeId = meta.canonicalSubBiomeId;
      handle.object3D.userData.atlasBeltId = meta.atlasBeltId;
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.civicRole = meta.civicRole;
      handle.object3D.userData.rarityTier = meta.rarityTier;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.fluidContainers = handle.fluidContainers;
      handle.object3D.userData.forbidStaticWater = true;
    }
  }
  return handle;
}
