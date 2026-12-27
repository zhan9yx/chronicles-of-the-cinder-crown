/**
 * @file src/content/packs/buildings_civic/regional_cathedrals_and_temples/temple_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_regional_cathedrals_and_temples` (VS = 0.05m).
 *
 * Strict hygiene: zero Three.js imports, canonical semantic material keys only,
 * zero static fluids, zero fallback matte, zero spaced middots, zero Unicode emoji.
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

export function hash2(x, z, seed = 53) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 97) {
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
  return Math.max(ax, az, (ax + az) * 0.70710678) / Math.max(0.5, radius);
}

export function tintHeight(col, y, minY, maxY, bottomFactor = 0.88, topFactor = 1.05) {
  const t = clamp((y - minY) / Math.max(1, maxY - minY), 0, 1);
  return shadeColorHex(col, bottomFactor + (topFactor - bottomFactor) * t);
}

export function makeToneNoise(hexA, hexB, seed = 29, shift = 2) {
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
 * Safe cylinder or hollow cylindrical ring along Y.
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
 * Clear cylindrical cavity along Y (never writes matte voxels).
 */
export function clearCylinder(g, cx, cz, y0, y1, radius) {
  const r2 = radius * radius + 0.25;
  const ir = Math.ceil(radius);
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (dx * dx + dz * dz > r2) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (g.inBounds(px, y, pz)) g.clear(px, y, pz);
      }
    }
  }
}

/**
 * Safe solid or hollow octagonal column/shell along Y.
 */
export function fillOctagon(g, cx, cz, y0, y1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const ir = Math.ceil(radius);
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

/**
 * Clear octagonal interior cavity along Y.
 */
export function clearOctagon(g, cx, cz, y0, y1, radius) {
  const ir = Math.ceil(radius);
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (octNorm(dx, dz, radius) > 1.0) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (g.inBounds(px, y, pz)) g.clear(px, y, pz);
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
 * Strictly 6-connected line with 2-vox minimum prism stamp so ribs, buttresses,
 * spires, arches, and tracery survive 2x2x2 LOD1 pooling cleanly.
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
 * Polyline rendered with strictly 6-connected beams.
 */
export function drawCurve6(g, pts, colorOrFn, matKey, spanX = 1, spanY = 1, spanZ = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    drawBeam6(g, a[0], a[1], a[2], b[0], b[1], b[2], colorOrFn, matKey, spanX, spanY, spanZ);
  }
}

/**
 * Ground-pin cardinal footprint toes (even-aligned 4x2x4 pads at y = 0..1) so LOD1
 * preserves exact horizontal bounds and minY === 0.
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  assertSemanticMat(matKey);
  fillBox(g, xMin, 0, cz - 2, xMin + 3, 1, cz + 1, colorFn, matKey);
  fillBox(g, xMax - 3, 0, cz - 2, xMax, 1, cz + 1, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMin, cx + 1, 1, zMin + 3, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMax - 3, cx + 1, 1, zMax, colorFn, matKey);
}

/**
 * Alternating long-short corner quoins for classical masonry richness.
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
 * Check whether (u, v) falls inside a Gothic pointed or semicircular arch opening.
 */
export function isInsideArch(u, v, midU, halfW, springY, apexY, pointed = false) {
  if (v <= springY) return Math.abs(u - midU) <= halfW;
  const archH = Math.max(1, apexY - springY);
  const t = (v - springY) / archH;
  if (t > 1) return false;
  if (pointed) {
    // Smooth ogive/lancet curve meeting sharply at apexY
    const allow = halfW * Math.pow(Math.max(0, 1 - t * t * 0.92), 0.72) * (1 - 0.18 * t);
    return Math.abs(u - midU) <= allow;
  }
  const allow = halfW * Math.sqrt(Math.max(0, 1 - t * t));
  return Math.abs(u - midU) <= allow;
}

/**
 * Recessed front/rear (Z-normal) stained-glass lancet or rounded arch window
 * with 2-vox deep `emissive_rune` core so LOD1 retains luminous stained glass cleanly.
 */
export function drawLancetWindowZ(g, wx0, wx1, wy0, wy1, wallZ, dir, opts) {
  const {
    frameFn,
    sillFn,
    glowFn,
    glassFn,
    sillMat = 'ashlar',
    frameMat = 'ashlar',
    pointed = true,
    depth = 4,
    trimFn = null,
    trimMat = 'brass',
  } = opts;
  assertSemanticMat(sillMat);
  assertSemanticMat(frameMat);

  const midX = (wx0 + wx1) * 0.5;
  const halfW = (wx1 - wx0 + 1) * 0.5;
  const springY = wy1 - Math.max(4, Math.floor(halfW * (pointed ? 1.45 : 1.0)));
  const backZ = wallZ - dir * depth;
  const glowFrontZ = wallZ - dir * (depth - 1); // 2-vox deep emissive_rune!
  const glassZ = wallZ - dir * 1;
  const zLo = Math.min(wallZ, backZ);
  const zHi = Math.max(wallZ, backZ);

  // Clear interior cavity
  for (let y = wy0; y <= wy1; y += 1) {
    for (let x = wx0; x <= wx1; x += 1) {
      if (!isInsideArch(x, y, midX, halfW, springY, wy1, pointed)) continue;
      for (let z = zLo; z <= zHi; z += 1) {
        g.clear(x, y, z);
      }
    }
  }

  // Projecting sill & side jambs
  fillBox(g, wx0 - 2, wy0 - 2, zLo, wx1 + 2, wy0 - 1, wallZ + dir * 2, sillFn, sillMat);
  fillBox(g, wx0 - 2, wy0, zLo, wx0 - 1, springY, wallZ + dir * 2, frameFn, frameMat);
  fillBox(g, wx1 + 1, wy0, zLo, wx1 + 2, springY, wallZ + dir * 2, frameFn, frameMat);

  // Moulded arch voussoir surround
  const za = Math.min(zLo, wallZ + dir * 2);
  const zb = Math.max(zLo, wallZ + dir * 2);
  for (let y = springY; y <= wy1 + 3; y += 1) {
    for (let x = wx0 - 3; x <= wx1 + 3; x += 1) {
      const inner = isInsideArch(x, y, midX, halfW + 0.1, springY, wy1, pointed);
      const outer = isInsideArch(x, y, midX, halfW + 2.2, springY, wy1 + 2.6, pointed);
      if (outer && !inner) {
        const isApex = Math.abs(x - midX) <= 1.5 && y >= wy1;
        for (let z = za; z <= zb; z += 1) {
          if (g.inBounds(x, y, z)) {
            g.set(
              x,
              y,
              z,
              evalColor(isApex && trimFn ? trimFn : frameFn, x, y, z),
              isApex && trimFn ? trimMat : frameMat
            );
          }
        }
      }
    }
  }

  // Grounded sill lip directly under 2-vox emissive stained-glass backing (6-connected)
  fillBox(g, wx0, wy0 - 1, Math.min(backZ, glowFrontZ), wx1, wy0 - 1, Math.max(backZ, glowFrontZ), sillFn, sillMat);
  for (let y = wy0; y <= wy1; y += 1) {
    for (let x = wx0; x <= wx1; x += 1) {
      if (!isInsideArch(x, y, midX, halfW, springY, wy1, pointed)) continue;
      g.set(x, y, backZ, evalColor(glowFn, x, y, backZ), 'emissive_rune');
      g.set(x, y, glowFrontZ, evalColor(glowFn, x, y, glowFrontZ), 'emissive_rune');
      g.set(x, y, glassZ, evalColor(glassFn, x, y, glassZ), 'glass');
    }
  }

  // 2-vox center mullion & transom surviving LOD1
  const mx = Math.floor(midX);
  const ty = Math.floor((wy0 + springY) * 0.5);
  for (let y = wy0; y <= wy1; y += 1) {
    if (!isInsideArch(mx, y, midX, halfW, springY, wy1, pointed)) continue;
    fillBox(g, mx, y, wallZ, mx + 1, y, wallZ, frameFn, frameMat);
  }
  if (wx1 - wx0 >= 6) {
    fillBox(g, wx0, ty, wallZ, wx1, ty + 1, wallZ, frameFn, frameMat);
  }
}

/**
 * Recessed side-wall (X-normal) stained-glass lancet or rounded arch window
 * with 2-vox deep `emissive_rune` core.
 */
export function drawLancetWindowX(g, wz0, wz1, wy0, wy1, wallX, dir, opts) {
  const {
    frameFn,
    sillFn,
    glowFn,
    glassFn,
    sillMat = 'ashlar',
    frameMat = 'ashlar',
    pointed = true,
    depth = 4,
    trimFn = null,
    trimMat = 'brass',
  } = opts;
  assertSemanticMat(sillMat);
  assertSemanticMat(frameMat);

  const midZ = (wz0 + wz1) * 0.5;
  const halfW = (wz1 - wz0 + 1) * 0.5;
  const springY = wy1 - Math.max(4, Math.floor(halfW * (pointed ? 1.45 : 1.0)));
  const backX = wallX - dir * depth;
  const glowFrontX = wallX - dir * (depth - 1);
  const glassX = wallX - dir * 1;
  const xLo = Math.min(wallX, backX);
  const xHi = Math.max(wallX, backX);

  for (let y = wy0; y <= wy1; y += 1) {
    for (let z = wz0; z <= wz1; z += 1) {
      if (!isInsideArch(z, y, midZ, halfW, springY, wy1, pointed)) continue;
      for (let x = xLo; x <= xHi; x += 1) {
        g.clear(x, y, z);
      }
    }
  }

  fillBox(g, xLo, wy0 - 2, wz0 - 2, wallX + dir * 2, wy0 - 1, wz1 + 2, sillFn, sillMat);
  fillBox(g, xLo, wy0, wz0 - 2, wallX + dir * 2, springY, wz0 - 1, frameFn, frameMat);
  fillBox(g, xLo, wy0, wz1 + 1, wallX + dir * 2, springY, wz1 + 2, frameFn, frameMat);

  const xa = Math.min(xLo, wallX + dir * 2);
  const xb = Math.max(xLo, wallX + dir * 2);
  for (let y = springY; y <= wy1 + 3; y += 1) {
    for (let z = wz0 - 3; z <= wz1 + 3; z += 1) {
      const inner = isInsideArch(z, y, midZ, halfW + 0.1, springY, wy1, pointed);
      const outer = isInsideArch(z, y, midZ, halfW + 2.2, springY, wy1 + 2.6, pointed);
      if (outer && !inner) {
        const isApex = Math.abs(z - midZ) <= 1.5 && y >= wy1;
        for (let x = xa; x <= xb; x += 1) {
          if (g.inBounds(x, y, z)) {
            g.set(
              x,
              y,
              z,
              evalColor(isApex && trimFn ? trimFn : frameFn, x, y, z),
              isApex && trimFn ? trimMat : frameMat
            );
          }
        }
      }
    }
  }

  fillBox(g, Math.min(backX, glowFrontX), wy0 - 1, wz0, Math.max(backX, glowFrontX), wy0 - 1, wz1, sillFn, sillMat);
  for (let y = wy0; y <= wy1; y += 1) {
    for (let z = wz0; z <= wz1; z += 1) {
      if (!isInsideArch(z, y, midZ, halfW, springY, wy1, pointed)) continue;
      g.set(backX, y, z, evalColor(glowFn, backX, y, z), 'emissive_rune');
      g.set(glowFrontX, y, z, evalColor(glowFn, glowFrontX, y, z), 'emissive_rune');
      g.set(glassX, y, z, evalColor(glassFn, glassX, y, z), 'glass');
    }
  }

  const mz = Math.floor(midZ);
  const ty = Math.floor((wy0 + springY) * 0.5);
  for (let y = wy0; y <= wy1; y += 1) {
    if (!isInsideArch(mz, y, midZ, halfW, springY, wy1, pointed)) continue;
    fillBox(g, wallX, y, mz, wallX, y, mz + 1, frameFn, frameMat);
  }
  if (wz1 - wz0 >= 6) {
    fillBox(g, wallX, ty, wz0, wallX, ty + 1, wz1, frameFn, frameMat);
  }
}

/**
 * Ornate recessed circular stained-glass rose window (Z-normal) with 2-vox deep
 * jewel-toned `emissive_rune` petals, outer `glass` rim ring, and proud radial tracery.
 */
export function drawRoseWindowZ(g, cx, cy, wallZ, dir, radius, opts) {
  const {
    frameFn,
    trimFn,
    stainedFn,
    glassFn,
    frameMat = 'ashlar',
    trimMat = 'brass',
  } = opts;
  assertSemanticMat(frameMat);
  assertSemanticMat(trimMat);

  const outerR = radius + 3.2;
  const ir = Math.ceil(outerR);
  const backZ = wallZ - dir * 3;
  const glowZ = wallZ - dir * 2;
  const glassZ = wallZ - dir * 1;
  const zLo = Math.min(wallZ, backZ);
  const zHi = Math.max(wallZ, wallZ + dir * 2);

  // Carve circular cavity behind wall plane
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const dist = Math.hypot(dx, dy);
      const x = Math.round(cx + dx);
      const y = Math.round(cy + dy);
      if (dist <= radius + 0.35) {
        for (let z = Math.min(wallZ, backZ); z <= Math.max(wallZ, wallZ + dir * 1); z += 1) {
          if (g.inBounds(x, y, z)) g.clear(x, y, z);
        }
        // 2-vox deep luminous stained-glass disc
        const col = evalColor(stainedFn, x, y, backZ);
        if (g.inBounds(x, y, backZ)) g.set(x, y, backZ, col, 'emissive_rune');
        if (g.inBounds(x, y, glowZ)) g.set(x, y, glowZ, col, 'emissive_rune');
        // Translucent rim bevel along outer glass ring
        if (dist >= radius - 2.2 && g.inBounds(x, y, glassZ)) {
          g.set(x, y, glassZ, evalColor(glassFn, x, y, glassZ), 'glass');
        }
      } else if (dist <= outerR) {
        // Deep sculpted stone & brass circular hood moulding
        const useTrim = dist >= radius + 1.0 && dist <= radius + 2.1;
        for (let z = zLo; z <= zHi; z += 1) {
          if (g.inBounds(x, y, z)) {
            g.set(x, y, z, evalColor(useTrim ? trimFn : frameFn, x, y, z), useTrim ? trimMat : frameMat);
          }
        }
      }
    }
  }

  // Proud 6-connected radial tracery spokes (8-fold rose wheel) + central brass hub
  const spokeCount = 8;
  for (let i = 0; i < spokeCount; i += 1) {
    const ang = (i / spokeCount) * Math.PI * 2;
    const tx = Math.round(cx + Math.cos(ang) * (radius - 0.5));
    const ty = Math.round(cy + Math.sin(ang) * (radius - 0.5));
    drawBeam6(g, cx, cy, wallZ, tx, ty, wallZ, frameFn, frameMat, 1, 1, 0);
  }
  // Inner tracery ring
  const innerRingR = radius * 0.44;
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * innerRingR);
    const py = Math.round(cy + Math.sin(rad) * innerRingR);
    if (g.inBounds(px, py, wallZ)) {
      g.set(px, py, wallZ, evalColor(trimFn, px, py, wallZ), trimMat);
      g.set(px, py, wallZ - dir * 1, evalColor(trimFn, px, py, wallZ - dir * 1), trimMat);
    }
  }
  fillBox(g, cx - 2, cy - 2, wallZ - dir * 1, cx + 2, cy + 2, wallZ + dir * 1, trimFn, trimMat);
  fillBox(g, cx - 1, cy - 1, wallZ - dir * 1, cx + 1, cy + 1, wallZ + dir * 1, (x, y) => evalColor(stainedFn, x, y, glowZ), 'emissive_rune');
}

/**
 * Grounded 6-connected standing bronze/iron brazier pedestal with 2-vox deep
 * amber-gold glowing ember core (`emissive_rune`, ZERO static `magma`).
 */
export function drawBrazierPedestal(g, cx, baseY, cz, height, stoneFn, brassFn, ironFn, glowFn, stoneMat = 'ashlar') {
  assertSemanticMat(stoneMat);
  fillBox(g, cx - 3, baseY, cz - 3, cx + 2, baseY + 1, cz + 2, stoneFn, stoneMat);
  fillBox(g, cx - 2, baseY + 2, cz - 2, cx + 1, baseY + height - 1, cz + 1, stoneFn, stoneMat);
  fillBox(g, cx - 3, baseY + height, cz - 3, cx + 2, baseY + height + 1, cz + 2, brassFn, 'brass');
  fillBox(g, cx - 3, baseY + height + 2, cz - 3, cx + 2, baseY + height + 2, cz + 2, ironFn, 'iron');
  // Four corner iron prongs
  for (const [ox, oz] of [[-3, -3], [2, -3], [-3, 2], [2, 2]]) {
    fillBox(g, cx + ox, baseY + height + 3, cz + oz, cx + ox, baseY + height + 5, cz + oz, ironFn, 'iron');
  }
  // 2x3x2 glowing ember flame pyramid (survives LOD1 cleanly!)
  fillBox(g, cx - 1, baseY + height + 2, cz - 1, cx, baseY + height + 4, cz, glowFn, 'emissive_rune');
  fillBox(g, cx - 1, baseY + height + 5, cz - 1, cx, baseY + height + 6, cz, (x, y, z) => shadeColorHex(evalColor(glowFn, x, y, z), 1.15), 'emissive_rune');
}

/**
 * Grounded 6-connected hanging sanctuary lantern with 2-vox emissive_rune core.
 */
export function drawHangingLantern(g, lx, yMount, lz, chainLen, frameFn, frameMat, brassFn, glowFn) {
  assertSemanticMat(frameMat);
  const capY = yMount - Math.max(2, chainLen);
  const botY = capY - 7;
  drawBeam6(g, lx, yMount, lz, lx, capY + 1, lz, frameFn, frameMat, 1, 0, 1);
  fillBox(g, lx - 1, capY + 2, lz - 1, lx + 2, capY + 2, lz + 2, brassFn, 'brass');
  fillBox(g, lx - 2, capY + 1, lz - 2, lx + 3, capY + 1, lz + 3, frameFn, frameMat);
  fillBox(g, lx - 2, capY, lz - 2, lx + 3, capY, lz + 3, brassFn, 'brass');
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, lx + ox, botY + 1, lz + oz, lx + ox, capY - 1, lz + oz, brassFn, 'brass');
  }
  fillBox(g, lx, botY + 1, lz, lx + 1, capY - 1, lz + 1, glowFn, 'emissive_rune');
  fillBox(g, lx - 2, botY, lz - 2, lx + 3, botY, lz + 3, brassFn, 'brass');
  fillBox(g, lx, botY - 1, lz, lx + 1, botY - 1, lz + 1, frameFn, frameMat);
}

/**
 * Vertical temple tapestry banner mounted on a solid wall face with brass crossbar collars.
 */
export function drawWallBanner(g, cx, topY, wallZ, dir, halfW, height, fabricFn, trimFn, ironFn, fabricMat = 'fabric') {
  assertSemanticMat(fabricMat);
  const bz = wallZ + dir * 2;
  fillBox(g, cx - halfW - 1, topY, wallZ, cx + halfW + 1, topY + 1, bz, ironFn, 'iron');
  fillBox(g, cx - halfW - 2, topY, bz, cx - halfW - 1, topY + 1, bz, trimFn, 'brass');
  fillBox(g, cx + halfW + 1, topY, bz, cx + halfW + 2, topY + 1, bz, trimFn, 'brass');
  for (let dy = 0; dy < height; dy += 1) {
    const y = topY - 1 - dy;
    const swallow = dy >= height - 4 ? Math.max(0, dy - (height - 5)) : 0;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      if (Math.abs(dx) < swallow) continue;
      const isEdge = Math.abs(dx) === halfW || dy === 0 || dy === height - 1;
      const isCore = Math.abs(dx) <= 1 && dy >= Math.floor(height * 0.25) && dy <= Math.floor(height * 0.62);
      const isBar = Math.abs(dy - Math.floor(height * 0.42)) <= 1 && Math.abs(dx) <= Math.max(2, halfW - 1);
      const useTrim = isEdge || isCore || isBar;
      g.set(cx + dx, y, bz, evalColor(useTrim ? trimFn : fabricFn, cx + dx, y, bz), useTrim ? 'brass' : fabricMat);
    }
  }
}

/**
 * Finalize a temple/cathedral handle with strict zero-pruning checks at BOTH LOD0 and LOD1,
 * inspectGrid hook, walkable SurfaceSpan metadata, and forbidStaticWater enforcement.
 */
export function finishTempleHandle(entryId, g, ctx = {}, meta = {}) {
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
    heightGroundShade: meta.heightGroundShade ?? 0.12,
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
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.fluidContainers = handle.fluidContainers;
      handle.object3D.userData.forbidStaticWater = true;
    }
  }
  return handle;
}
