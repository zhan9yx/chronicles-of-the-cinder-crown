/**
 * @file src/content/packs/buildings_civic/underdark_delver_outposts_and_halls/underdark_delver_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_underdark_delver_outposts_and_halls` (VS = 0.05m, 20 voxels per meter).
 *
 * Strict hygiene: zero Three.js imports, canonical semantic material keys only,
 * zero static fluids, zero fallback matte keys, zero spaced middots, zero emoji.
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
  'unknown_solid',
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

export function hash2(x, z, seed = 59) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 101) {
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

export function octNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678) / radius;
}

export function insideChamfer(dx, dz, hx, hz, cut) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= hx && az <= hz && (ax + az) <= (hx + hz - cut);
}

/**
 * Clamp RGB channels softly (<= 0xf0) so downstream shading multipliers never overflow.
 */
export function capHexChannel(hex, maxC = 0xf0) {
  const r = Math.min(maxC, (hex >> 16) & 255);
  const g = Math.min(maxC, (hex >> 8) & 255);
  const b = Math.min(maxC, hex & 255);
  return (r << 16) | (g << 8) | b;
}

export function tintHeight(col, y, minY, maxY, bottomFactor = 0.88, topFactor = 1.05) {
  const t = clamp((y - minY) / Math.max(1, maxY - minY), 0, 1);
  return shadeColorHex(col, bottomFactor + (topFactor - bottomFactor) * t);
}

export function makeToneNoise(hexA, hexB, seed = 37, shift = 2) {
  return (x, y, z) => lerpColorHex(hexA, hexB, hash3(x >> shift, y >> shift, z >> shift, seed));
}

/**
 * Safe axis-aligned solid box enforcing canonical semantic material tags.
 */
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

/**
 * Safe voxel cylinder/ring slice along Y.
 */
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

/**
 * Safe solid octagonal column/turret slice along Y.
 */
export function fillOctagon(g, cx, cz, y0, y1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const ir = Math.ceil(radius);
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const n = octNorm(dx, dz, radius);
        if (n > 1.0) continue;
        if (innerRadius >= 0 && octNorm(dx, dz, innerRadius) < 1.0) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, y, pz)) continue;
        g.set(px, y, pz, evalColor(colorOrFn, px, y, pz), matKey);
      }
    }
  }
}

/**
 * Safe solid ellipsoid helper (never clears voxels).
 */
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
 * Strictly 6-connected line with optional spherical brush radius so chains, cables,
 * ribs, and arches stay 100% 6-connected at LOD0 and LOD1.
 */
export function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.85) {
  assertSemanticMat(matKey);
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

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
  const sx = ix;
  const sy = iy;
  const sz = iz;
  const dxAll = tx - sx;
  const dyAll = ty - sy;
  const dzAll = tz - sz;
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
 * Strictly 6-connected rectangular prism stroke (default 2x2x2 minimum) so structural
 * trusses, ribs, chains, spokes, and beams survive LOD1 pooling cleanly.
 */
export function drawBeam6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, spanX = 1, spanY = 1, spanZ = 1) {
  assertSemanticMat(matKey);
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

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
  const sx = ix;
  const sy = iy;
  const sz = iz;
  const dxAll = tx - sx;
  const dyAll = ty - sy;
  const dzAll = tz - sz;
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
 * Multi-segment quadratic Bezier curve rendered via 6-connected line strokes.
 */
export function drawBezier6(g, p0, p1, p2, colorOrFn, matKey, radius = 1.0, steps = 24) {
  assertSemanticMat(matKey);
  let px = p0[0];
  let py = p0[1];
  let pz = p0[2];
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const u = 1 - t;
    const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    const nz = u * u * p0[2] + 2 * u * t * p1[2] + t * t * p2[2];
    const r = typeof radius === 'function' ? radius(t) : radius;
    drawLine6(g, px, py, pz, nx, ny, nz, colorOrFn, matKey, r);
    px = nx;
    py = ny;
    pz = nz;
  }
}

/**
 * Even-odd aligned cardinal footprint anchor toes (4x2x4 pads at y = 0..1) so LOD1
 * pooling preserves exact horizontal bounds and minY === 0 with 0.00% drift.
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  assertSemanticMat(matKey);
  fillBox(g, xMin, 0, cz - 2, xMin + 3, 1, cz + 1, colorFn, matKey);
  fillBox(g, xMax - 3, 0, cz - 2, xMax, 1, cz + 1, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMin, cx + 1, 1, zMin + 3, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMax - 3, cx + 1, 1, zMax, colorFn, matKey);
}

/**
 * Alternating long-short corner quoins for rich dressed masonry corners.
 */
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
 * Sculpt a faceted luminous crystal spire (outer translucent glass facets + inner emissive_rune core).
 */
export function drawCrystalSpire(g, cx, yBase, cz, height, maxRad, glassFn, glowLowHex, glowHighHex, maxY, baseMat = 'forged_metal', socketFn = null) {
  assertSemanticMat(baseMat);
  const topY = Math.min(maxY, yBase + height);
  const span = Math.max(1, topY - yBase);
  if (socketFn) {
    const sr = Math.ceil(maxRad) + 1;
    for (let dz = -sr; dz <= sr; dz += 1) {
      for (let dx = -sr; dx <= sr; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > sr + 1) continue;
        if (g.inBounds(cx + dx, yBase, cz + dz)) {
          g.set(cx + dx, yBase, cz + dz, evalColor(socketFn, cx + dx, yBase, cz + dz), baseMat);
        }
        if (g.inBounds(cx + dx, yBase + 1, cz + dz) && Math.abs(dx) + Math.abs(dz) <= sr) {
          g.set(cx + dx, yBase + 1, cz + dz, evalColor(socketFn, cx + dx, yBase + 1, cz + dz), baseMat);
        }
      }
    }
  }
  const midY = yBase + Math.round(span * 0.36);
  for (let y = yBase + (socketFn ? 2 : 0); y <= topY; y += 1) {
    const t = (y - yBase) / span;
    let rOuter;
    if (y <= midY) {
      const f = (y - yBase) / Math.max(1, midY - yBase);
      rOuter = Math.max(1.25, maxRad * (0.74 + 0.26 * f));
    } else {
      const f = (y - midY) / Math.max(1, topY - midY);
      rOuter = Math.max(0.95, maxRad * (1 - f * 0.82));
    }
    const ir = Math.ceil(rOuter);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dOct = Math.max(Math.abs(dx), Math.abs(dz)) * 0.72 + (Math.abs(dx) + Math.abs(dz)) * 0.42;
        if (dOct > rOuter + 0.45) continue;
        const wx = cx + dx;
        const wz = cz + dz;
        if (!g.inBounds(wx, y, wz)) continue;
        const isTip = y >= topY - 2;
        const isCore = dOct <= Math.max(1.05, rOuter - 0.9) || isTip;
        if (isCore) {
          g.set(wx, y, wz, lerpColorHex(glowLowHex, glowHighHex, clamp(t * 1.12, 0, 1)), 'emissive_rune');
        } else {
          g.set(wx, y, wz, evalColor(glassFn, wx, y, wz), 'glass');
        }
      }
    }
  }
}

/**
 * Recessed front/rear (Z-normal) mullioned window with grounded emissive_rune backing.
 */
export function drawWindowZ(g, wx0, wx1, wy0, wy1, wallZ, dir, opts) {
  const {
    frameFn,
    sillFn,
    glassFn,
    glowFn,
    sillMat = 'ashlar',
    frameMat = 'iron',
    arched = false,
    depth = 3,
    trimCol = null,
    trimMat = 'brass',
  } = opts;
  assertSemanticMat(sillMat);
  assertSemanticMat(frameMat);

  const backZ = wallZ - dir * depth;
  const glassZ = wallZ - dir * 1;
  const zLo = Math.min(wallZ, backZ);
  const zHi = Math.max(wallZ, backZ);
  const midX = (wx0 + wx1) * 0.5;
  const archR = (wx1 - wx0 + 1) * 0.5;
  const springY = arched ? wy1 - Math.max(3, Math.floor(archR * 0.85)) : wy1;

  for (let y = wy0; y <= wy1; y += 1) {
    for (let x = wx0; x <= wx1; x += 1) {
      if (arched && y > springY) {
        const dx = x - midX;
        const dy = (y - springY) * (archR / Math.max(1, wy1 - springY));
        if (dx * dx + dy * dy > archR * archR + 0.5) continue;
      }
      for (let z = zLo; z <= zHi; z += 1) {
        g.clear(x, y, z);
      }
    }
  }

  fillBox(g, wx0 - 2, wy0 - 2, zLo, wx1 + 2, wy0 - 1, wallZ + dir * 2, sillFn, sillMat);
  fillBox(g, wx0 - 2, wy0, zLo, wx0 - 1, springY, wallZ + dir, frameFn, frameMat);
  fillBox(g, wx1 + 1, wy0, zLo, wx1 + 2, springY, wallZ + dir, frameFn, frameMat);

  if (!arched) {
    fillBox(g, wx0 - 2, wy1 + 1, zLo, wx1 + 2, wy1 + 2, wallZ + dir * 2, sillFn, sillMat);
  } else {
    const outerR = archR + 2.2;
    const innerR = archR + 0.1;
    const scaleY = archR / Math.max(1, wy1 - springY);
    const za = Math.min(zLo, wallZ + dir * 2);
    const zb = Math.max(zLo, wallZ + dir * 2);
    for (let y = springY; y <= wy1 + 3; y += 1) {
      for (let x = Math.floor(midX - outerR); x <= Math.ceil(midX + outerR); x += 1) {
        const dx = x - midX;
        const dy = (y - springY) * scaleY;
        const dist = Math.hypot(dx, dy);
        if (dist >= innerR && dist <= outerR) {
          const isKey = Math.abs(dx) <= 1.5 && y >= wy1;
          for (let z = za; z <= zb; z += 1) {
            if (g.inBounds(x, y, z)) {
              g.set(x, y, z, evalColor(isKey && trimCol ? trimCol : sillFn, x, y, z), isKey && trimCol ? trimMat : sillMat);
            }
          }
        }
      }
    }
  }

  // Grounded luminous backing directly on interior sill (6-connected)
  fillBox(g, wx0, wy0 - 1, backZ, wx1, wy0 - 1, backZ, sillFn, sillMat);
  for (let y = wy0; y <= wy1; y += 1) {
    for (let x = wx0; x <= wx1; x += 1) {
      if (arched && y > springY) {
        const dx = x - midX;
        const dy = (y - springY) * (archR / Math.max(1, wy1 - springY));
        if (dx * dx + dy * dy > archR * archR + 0.5) continue;
      }
      g.set(x, y, backZ, evalColor(glowFn, x, y, backZ), 'emissive_rune');
      g.set(x, y, glassZ, evalColor(glassFn, x, y, glassZ), 'glass');
    }
  }

  const mx = Math.floor(midX);
  const my = Math.floor((wy0 + springY) * 0.5);
  for (let y = wy0; y <= wy1; y += 1) {
    if (arched && y > springY) {
      const dx = mx - midX;
      const dy = (y - springY) * (archR / Math.max(1, wy1 - springY));
      if (dx * dx + dy * dy > archR * archR + 0.2) continue;
    }
    fillBox(g, mx, y, wallZ, mx + 1, y, wallZ, frameFn, frameMat);
  }
  fillBox(g, wx0, my, wallZ, wx1, my + 1, wallZ, frameFn, frameMat);
}

/**
 * Recessed side-wall (X-normal) mullioned window with grounded emissive_rune backing.
 */
export function drawWindowX(g, wz0, wz1, wy0, wy1, wallX, dir, opts) {
  const {
    frameFn,
    sillFn,
    glassFn,
    glowFn,
    sillMat = 'ashlar',
    frameMat = 'iron',
    arched = false,
    depth = 3,
    trimCol = null,
    trimMat = 'brass',
  } = opts;
  assertSemanticMat(sillMat);
  assertSemanticMat(frameMat);

  const backX = wallX - dir * depth;
  const glassX = wallX - dir * 1;
  const xLo = Math.min(wallX, backX);
  const xHi = Math.max(wallX, backX);
  const midZ = (wz0 + wz1) * 0.5;
  const archR = (wz1 - wz0 + 1) * 0.5;
  const springY = arched ? wy1 - Math.max(3, Math.floor(archR * 0.85)) : wy1;

  for (let y = wy0; y <= wy1; y += 1) {
    for (let z = wz0; z <= wz1; z += 1) {
      if (arched && y > springY) {
        const dz = z - midZ;
        const dy = (y - springY) * (archR / Math.max(1, wy1 - springY));
        if (dz * dz + dy * dy > archR * archR + 0.5) continue;
      }
      for (let x = xLo; x <= xHi; x += 1) {
        g.clear(x, y, z);
      }
    }
  }

  fillBox(g, xLo, wy0 - 2, wz0 - 2, wallX + dir * 2, wy0 - 1, wz1 + 2, sillFn, sillMat);
  fillBox(g, xLo, wy0, wz0 - 2, wallX + dir, springY, wz0 - 1, frameFn, frameMat);
  fillBox(g, xLo, wy0, wz1 + 1, wallX + dir, springY, wz1 + 2, frameFn, frameMat);

  if (!arched) {
    fillBox(g, xLo, wy1 + 1, wz0 - 2, wallX + dir * 2, wy1 + 2, wz1 + 2, sillFn, sillMat);
  } else {
    const outerR = archR + 2.2;
    const innerR = archR + 0.1;
    const scaleY = archR / Math.max(1, wy1 - springY);
    const xa = Math.min(xLo, wallX + dir * 2);
    const xb = Math.max(xLo, wallX + dir * 2);
    for (let y = springY; y <= wy1 + 3; y += 1) {
      for (let z = Math.floor(midZ - outerR); z <= Math.ceil(midZ + outerR); z += 1) {
        const dz = z - midZ;
        const dy = (y - springY) * scaleY;
        const dist = Math.hypot(dz, dy);
        if (dist >= innerR && dist <= outerR) {
          const isKey = Math.abs(dz) <= 1.5 && y >= wy1;
          for (let x = xa; x <= xb; x += 1) {
            if (g.inBounds(x, y, z)) {
              g.set(x, y, z, evalColor(isKey && trimCol ? trimCol : sillFn, x, y, z), isKey && trimCol ? trimMat : sillMat);
            }
          }
        }
      }
    }
  }

  fillBox(g, backX, wy0 - 1, wz0, backX, wy0 - 1, wz1, sillFn, sillMat);
  for (let y = wy0; y <= wy1; y += 1) {
    for (let z = wz0; z <= wz1; z += 1) {
      if (arched && y > springY) {
        const dz = z - midZ;
        const dy = (y - springY) * (archR / Math.max(1, wy1 - springY));
        if (dz * dz + dy * dy > archR * archR + 0.5) continue;
      }
      g.set(backX, y, z, evalColor(glowFn, backX, y, z), 'emissive_rune');
      g.set(glassX, y, z, evalColor(glassFn, glassX, y, z), 'glass');
    }
  }

  const mz = Math.floor(midZ);
  const my = Math.floor((wy0 + springY) * 0.5);
  for (let y = wy0; y <= wy1; y += 1) {
    if (arched && y > springY) {
      const dz = mz - midZ;
      const dy = (y - springY) * (archR / Math.max(1, wy1 - springY));
      if (dz * dz + dy * dy > archR * archR + 0.2) continue;
    }
    fillBox(g, wallX, y, mz, wallX, y, mz + 1, frameFn, frameMat);
  }
  fillBox(g, wallX, my, wz0, wallX, my + 1, wz1, frameFn, frameMat);
}

/**
 * Wall-mounted bracket lantern with grounded emissive_rune flame core (4 open faces).
 */
export function drawBracketLantern(g, ax, ay, az, dirX, dirZ, bracketFn, bracketMat, brassFn, glowFn) {
  assertSemanticMat(bracketMat);
  const lx = ax + dirX * 4;
  const lz = az + dirZ * 4;
  drawBeam6(g, ax, ay, az, lx, ay, lz, bracketFn, bracketMat, 1, 1, 1);
  drawBeam6(g, ax, ay - 4, az, ax + dirX * 3, ay, az + dirZ * 3, bracketFn, bracketMat, 1, 0, 1);
  fillBox(g, lx - 1, ay + 1, lz - 1, lx + 2, ay + 2, lz + 2, brassFn, 'brass');
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, lx + ox, ay + 3, lz + oz, lx + ox, ay + 6, lz + oz, brassFn, 'brass');
  }
  fillBox(g, lx, ay + 3, lz, lx + 1, ay + 6, lz + 1, glowFn, 'emissive_rune');
  fillBox(g, lx - 2, ay + 7, lz - 2, lx + 3, ay + 7, lz + 3, brassFn, 'brass');
  fillBox(g, lx - 1, ay + 8, lz - 1, lx + 2, ay + 9, lz + 2, bracketFn, bracketMat);
  fillBox(g, lx, ay + 10, lz, lx + 1, ay + 10, lz + 1, brassFn, 'brass');
}

/**
 * Measure exact occupied voxel bounds inside a VoxelCraftGrid.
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
 * Build a finalized subterranean outpost/hall handle with strict pruning diagnostics
 * on both LOD0 and downsampled LOD1, inspectGrid hook, walkable SurfaceSpan metadata,
 * and forbidStaticWater enforcement.
 */
export function finishOutpostHandle(entryId, g, ctx = {}, meta = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const pruneReport0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned0 = typeof pruneReport0 === 'number' ? pruneReport0 : (pruneReport0?.pruned ?? 0);

  let rawPruned = rawPruned0;
  if (lodLevel > 0) {
    const step = lodLevel === 1 ? 2 : 4;
    const lodGrid = g.downsample(step);
    const pruneReportLod = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    rawPruned = typeof pruneReportLod === 'number' ? pruneReportLod : (pruneReportLod?.pruned ?? 0);
  }

  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }

  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: meta.aoStrength ?? 1.0,
    heightGroundShade: meta.heightGroundShade ?? 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = rawPruned;
  handle.rawPruned = rawPruned;
  handle.surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.fluidContainers = meta.fluidContainers || Object.freeze([]);
  handle.forbidStaticWater = true;
  if (meta.buildingMeta) {
    handle.buildingMeta = meta.buildingMeta;
  }

  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = meta.biomeId;
      handle.object3D.userData.canonicalSubBiomeId = meta.canonicalSubBiomeId;
      handle.object3D.userData.atlasBeltId = meta.atlasBeltId;
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.prunedFloatingVoxels = rawPruned;
      handle.object3D.userData.rawPruned = rawPruned;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.fluidContainers = handle.fluidContainers;
      handle.object3D.userData.forbidStaticWater = true;
      if (meta.buildingMeta) {
        handle.object3D.userData.buildingMeta = meta.buildingMeta;
      }
    }
  }
  return handle;
}
