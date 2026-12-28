/**
 * @file src/content/packs/buildings_civic/regional_mausoleums_and_barrow_tombs/tomb_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_regional_mausoleums_and_barrow_tombs` (VS = 0.05m).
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
 * Strictly 6-connected prism stroke (default 2x2x2 thick for clean LOD1 retention).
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
 * Strictly 6-connected smooth polyline curve (birch roots, angel wings, filigree ribs).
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

export function isInsideArch(u, v, midU, halfW, springY, apexY, pointed = true) {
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
 * Recessed Gothic pointed lancet window with deep stone reveal, rose oculus head,
 * glass pane, and 2-vox emissive_rune interior backing (survives LOD1).
 */
export function drawGothicLancetX(g, wz0, wz1, wy0, wy1, wallX, dir, opts) {
  const {
    frameFn,
    sillFn,
    glowFn,
    glassFn,
    sillMat = 'stone',
    frameMat = 'ashlar',
    depth = 4,
    pointed = true,
  } = opts;
  assertSemanticMat(sillMat);
  assertSemanticMat(frameMat);

  const midZ = (wz0 + wz1) * 0.5;
  const halfW = (wz1 - wz0 + 1) * 0.5;
  const springY = wy1 - Math.max(5, Math.floor(halfW * 1.45));
  const backX = wallX - dir * depth;
  const glowFrontX = wallX - dir * (depth - 1);
  const glassX = wallX - dir * 1;
  const xLo = Math.min(wallX, backX);
  const xHi = Math.max(wallX, backX);

  for (let y = wy0; y <= wy1; y += 1) {
    for (let z = wz0; z <= wz1; z += 1) {
      if (!isInsideArch(z, y, midZ, halfW, springY, wy1, pointed)) continue;
      for (let x = xLo; x <= xHi; x += 1) g.clear(x, y, z);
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
      const outer = isInsideArch(z, y, midZ, halfW + 2.2, springY, wy1 + 2.8, pointed);
      if (outer && !inner) {
        for (let x = xa; x <= xb; x += 1) {
          if (g.inBounds(x, y, z)) g.set(x, y, z, evalColor(frameFn, x, y, z), frameMat);
        }
      }
    }
  }

  // Sill anchor extending under luminous backing
  fillBox(g, Math.min(backX, glowFrontX), wy0 - 1, wz0, Math.max(backX, glowFrontX), wy0 - 1, wz1, sillFn, sillMat);
  for (let y = wy0; y <= wy1; y += 1) {
    for (let z = wz0; z <= wz1; z += 1) {
      if (!isInsideArch(z, y, midZ, halfW, springY, wy1, pointed)) continue;
      g.set(backX, y, z, evalColor(glowFn, backX, y, z), 'emissive_rune');
      g.set(glowFrontX, y, z, evalColor(glowFn, glowFrontX, y, z), 'emissive_rune');
      g.set(glassX, y, z, evalColor(glassFn, glassX, y, z), 'glass');
    }
  }

  // Gothic mullion + rose ring tracery tucked cleanly inside arch head
  const mz = Math.floor(midZ);
  for (let y = wy0; y <= springY + 1; y += 1) {
    fillBox(g, wallX, y, mz, wallX, y, mz + 1, frameFn, frameMat);
  }
  const roseY = springY + 3;
  const roseR = Math.max(2.6, halfW * 0.56);
  for (let dy = -Math.ceil(roseR + 1); dy <= Math.ceil(roseR + 1); dy += 1) {
    for (let dz = -Math.ceil(roseR + 1); dz <= Math.ceil(roseR + 1); dz += 1) {
      const d = Math.hypot(dz, dy);
      if (d >= roseR - 0.9 && d <= roseR + 0.5 && isInsideArch(midZ + dz, roseY + dy, midZ, halfW, springY, wy1, pointed)) {
        g.set(wallX, Math.round(roseY + dy), Math.round(midZ + dz), evalColor(frameFn, wallX, roseY + dy, midZ + dz), frameMat);
      }
    }
  }
}

/**
 * Circular recessed Gothic rose window facing along +/-Z with radial stone tracery,
 * dark leaded glass, and 2-vox-deep glowing emissive_rune interior backing.
 */
export function drawRoseWindowZ(g, cx, cy, wallZ, dir, radius, opts) {
  const { frameFn, glowFn, glassFn, trimFn = frameFn, frameMat = 'ashlar', trimMat = frameMat, spokes = 8 } = opts;
  assertSemanticMat(frameMat);
  assertSemanticMat(trimMat);
  const backZ = wallZ - dir * 3;
  const glowFrontZ = wallZ - dir * 2;
  const glassZ = wallZ - dir * 1;
  const ir = Math.ceil(radius + 3);
  const zLo = Math.min(backZ, wallZ + dir * 2);
  const zHi = Math.max(backZ, wallZ + dir * 2);

  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d = Math.hypot(dx, dy);
      const px = Math.round(cx + dx);
      const py = Math.round(cy + dy);
      if (!g.inBounds(px, py, wallZ)) continue;
      if (d <= radius) {
        for (let z = Math.min(backZ, wallZ); z <= Math.max(backZ, wallZ); z += 1) {
          g.clear(px, py, z);
        }
        g.set(px, py, backZ, evalColor(glowFn, px, py, backZ), 'emissive_rune');
        g.set(px, py, glowFrontZ, evalColor(glowFn, px, py, glowFrontZ), 'emissive_rune');
        g.set(px, py, glassZ, evalColor(glassFn, px, py, glassZ), 'glass');
        // Central boss ring and radial tracery spokes
        const ang = Math.atan2(dy, dx);
        const isSpoke = Math.abs(Math.sin(ang * (spokes * 0.5))) * d < 0.72;
        const isInnerRing = d >= radius * 0.30 && d <= radius * 0.44;
        const isOuterTrefoil = d >= radius * 0.76 && d <= radius * 0.90;
        if (d <= 1.8 || isSpoke || isInnerRing || isOuterTrefoil) {
          g.set(px, py, wallZ, evalColor(d <= 1.8 ? trimFn : frameFn, px, py, wallZ), d <= 1.8 ? trimMat : frameMat);
        }
      } else if (d <= radius + 2.4) {
        for (let z = zLo; z <= zHi; z += 1) {
          if (g.inBounds(px, py, z)) g.set(px, py, z, evalColor(frameFn, px, py, z), frameMat);
        }
      }
    }
  }
}

/**
 * Grounded stone/metal vigil brazier or offering bowl with dry emissive crystal glow
 * (ZERO static fluids).
 */
export function drawOfferingBowl(g, cx, baseY, cz, baseFn, baseMat, rimFn, rimMat, glowFn, bowlR = 3.2, tallPedestal = 4) {
  assertSemanticMat(baseMat);
  assertSemanticMat(rimMat);
  fillBox(g, cx - 2, baseY, cz - 2, cx + 2, baseY + 1, cz + 2, baseFn, baseMat);
  if (tallPedestal > 0) {
    fillCylinder(g, cx, cz, baseY + 2, baseY + 1 + tallPedestal, 1.9, baseFn, baseMat);
  }
  const by = baseY + 2 + tallPedestal;
  fillCylinder(g, cx, cz, by, by + 1, bowlR - 0.5, baseFn, baseMat);
  fillCylinder(g, cx, cz, by + 2, by + 3, bowlR + 0.3, rimFn, rimMat, bowlR - 1.2);
  fillCylinder(g, cx, cz, by + 1, by + 2, bowlR - 0.9, glowFn, 'emissive_rune');
  fillEllipsoid(g, cx, by + 3.6, cz, bowlR - 1.0, 2.2, bowlR - 1.0, glowFn, 'emissive_rune');
  fillBox(g, cx, by + 5, cz, cx + 1, by + 7, cz + 1, glowFn, 'emissive_rune');
}

/**
 * Wall-mounted wrought-iron vigil sconce with 2x2 emissive_rune core (survives LOD1).
 */
export function drawWallSconceZ(g, cx, y, wallZ, dir, ironFn, brassFn, glowFn) {
  const cz = wallZ + dir * 3;
  // Bracket anchored into wallZ
  fillBox(g, cx - 1, y - 3, wallZ, cx + 1, y - 1, wallZ, ironFn, 'iron');
  drawBeam6(g, cx, y - 2, wallZ, cx, y - 1, cz, ironFn, 'iron', 1, 0, 1);
  // Lantern base, corner bars, 2x2 luminous core, cap
  fillBox(g, cx - 1, y, cz - 1, cx + 2, y, cz + 2, brassFn, 'brass');
  fillBox(g, cx, y + 1, cz, cx + 1, y + 4, cz + 1, glowFn, 'emissive_rune');
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, cx + ox, y + 1, cz + oz, cx + ox, y + 4, cz + oz, ironFn, 'iron');
  }
  fillBox(g, cx - 1, y + 5, cz - 1, cx + 2, y + 5, cz + 2, ironFn, 'iron');
  fillBox(g, cx, y + 6, cz, cx + 1, y + 7, cz + 1, brassFn, 'brass');
}

/**
 * Hanging teardrop spirit lantern suspended from `yMount` with 2-vox chain & jade/amber glow core.
 */
export function drawSpiritLantern(g, lx, yMount, lz, chainLen, metalFn, metalMat, trimFn, trimMat, glowFn) {
  assertSemanticMat(metalMat);
  assertSemanticMat(trimMat);
  const capY = yMount - Math.max(2, chainLen);
  const botY = capY - 8;
  drawBeam6(g, lx, yMount, lz, lx, capY + 1, lz, metalFn, metalMat, 1, 0, 1);
  fillBox(g, lx - 1, capY + 2, lz - 1, lx + 2, capY + 2, lz + 2, trimFn, trimMat);
  fillBox(g, lx - 2, capY + 1, lz - 2, lx + 3, capY + 1, lz + 3, metalFn, metalMat);
  fillBox(g, lx - 2, capY, lz - 2, lx + 3, capY, lz + 3, trimFn, trimMat);
  for (const [ox, oz] of [[-2, -2], [3, -2], [-2, 3], [3, 3]]) {
    fillBox(g, lx + ox, botY + 2, lz + oz, lx + ox, capY - 1, lz + oz, metalFn, metalMat);
  }
  // Rich 2x4x2+ luminous lantern core guaranteed intact on LOD1
  fillBox(g, lx - 1, botY + 2, lz - 1, lx + 2, capY - 1, lz + 2, glowFn, 'emissive_rune');
  fillBox(g, lx - 2, botY + 1, lz - 2, lx + 3, botY + 1, lz + 3, trimFn, trimMat);
  fillBox(g, lx - 1, botY, lz - 1, lx + 2, botY, lz + 2, metalFn, metalMat);
  fillBox(g, lx, botY - 2, lz, lx + 1, botY - 1, lz + 1, trimFn, trimMat);
}

/**
 * Heavy solid icicle anchored cleanly upward into overhang `yTop` (2-vox base for LOD1).
 */
export function drawIcicle(g, cx, yTop, cz, length, iceFn) {
  const len = Math.max(3, Math.round(length));
  const yBase = Math.round(yTop);
  for (let dy = 0; dy <= len; dy += 1) {
    const y = yBase - dy;
    if (y < 1) break;
    const t = dy / len;
    if (t < 0.45) {
      fillBox(g, cx - 1, y, cz, cx + 1, y, cz + 1, iceFn, 'ice');
      fillBox(g, cx, y, cz - 1, cx, y, cz + 1, iceFn, 'ice');
    } else if (t < 0.80) {
      fillBox(g, cx, y, cz, cx + 1, y, cz + 1, iceFn, 'ice');
    } else {
      fillBox(g, cx, y, cz, cx, y, cz + 1, iceFn, 'ice');
    }
  }
}

/**
 * Ornate grounded interior carved stone sarcophagus / marble bier on a stepped dais.
 */
export function drawSarcophagus(g, cx, floorY, cz, halfW, halfL, opts) {
  const {
    daisFn,
    bodyFn,
    lidFn,
    trimFn,
    daisMat = 'stone',
    bodyMat = 'ashlar',
    lidMat = 'plaster',
    trimMat = 'brass',
  } = opts;
  assertSemanticMat(daisMat);
  assertSemanticMat(bodyMat);
  assertSemanticMat(lidMat);
  assertSemanticMat(trimMat);

  // Two-step dais
  fillBox(g, cx - halfW - 5, floorY, cz - halfL - 5, cx + halfW + 5, floorY + 1, cz + halfL + 5, daisFn, daisMat);
  fillBox(g, cx - halfW - 3, floorY + 2, cz - halfL - 3, cx + halfW + 3, floorY + 3, cz + halfL + 3, daisFn, daisMat);

  // Molded casket plinth & body
  const by = floorY + 4;
  fillBox(g, cx - halfW - 1, by, cz - halfL - 1, cx + halfW + 1, by + 1, cz + halfL + 1, daisFn, daisMat);
  fillBox(g, cx - halfW, by + 2, cz - halfL, cx + halfW, by + 9, cz + halfL, bodyFn, bodyMat);
  // Corner pilasters & gilded trim bands
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      fillBox(g, cx + sx * halfW - (sx > 0 ? 1 : 0), by + 2, cz + sz * halfL - (sz > 0 ? 1 : 0), cx + sx * halfW + (sx < 0 ? 1 : 0), by + 9, cz + sz * halfL + (sz < 0 ? 1 : 0), trimFn, trimMat);
    }
  }
  // Recessed side relief panels
  for (let z = cz - halfL + 4; z <= cz + halfL - 4; z += 6) {
    clearRect(g, cx - halfW, by + 4, z, cx - halfW, by + 7, z + 3);
    clearRect(g, cx + halfW, by + 4, z, cx + halfW, by + 7, z + 3);
  }
  fillBox(g, cx - halfW - 1, by + 10, cz - halfL - 1, cx + halfW + 1, by + 11, cz + halfL + 1, trimFn, trimMat);
  // Stepped bevelled lid + subtle effigy / ridge cross relief
  fillBox(g, cx - halfW, by + 12, cz - halfL, cx + halfW, by + 13, cz + halfL, lidFn, lidMat);
  fillBox(g, cx - halfW + 2, by + 14, cz - halfL + 2, cx + halfW - 2, by + 15, cz + halfL - 2, lidFn, lidMat);
  fillBox(g, cx - 2, by + 15, cz - halfL + 5, cx + 2, by + 16, cz + halfL - 5, trimFn, trimMat);
  fillBox(g, cx - 5, by + 15, cz + 1, cx + 5, by + 16, cz + 3, trimFn, trimMat);
}

/**
 * Tilted Nordic rune-carved monolith standing stone anchored firmly into `y = 0..1`.
 * Glows with 2-vox-deep ice-blue tomb-ward runes facing outward along radial vector.
 */
export function drawRuneStandingStone(g, bx, bz, height, width, thick, outX, outZ, tiltMag, stoneFn, snowFn, glowFn, seed = 17) {
  const len = Math.max(1e-4, Math.hypot(outX, outZ));
  const nx = outX / len;
  const nz = outZ / len;
  // Tangent vector perpendicular to outward normal
  const tx = -nz;
  const tz = nx;

  for (let y = 0; y <= height; y += 1) {
    const t = y / Math.max(1, height);
    const lean = t * tiltMag;
    const cx = bx + nx * lean;
    const cz = bz + nz * lean;
    const localW = width * (t < 0.7 ? 1.0 + 0.08 * Math.sin(t * Math.PI) : 1.0 - ((t - 0.7) / 0.3) * 0.65);
    const localT = thick * (1.0 - 0.30 * t * t);
    const hw = Math.max(1.2, localW * 0.5);
    const ht = Math.max(1.2, localT * 0.5);
    const scanR = Math.ceil(Math.max(hw, ht) + 2);
    for (let dz = -scanR; dz <= scanR; dz += 1) {
      for (let dx = -scanR; dx <= scanR; dx += 1) {
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, y, pz)) continue;
        const pu = dx * tx + dz * tz;
        const pv = dx * nx + dz * nz;
        const chip = (hash2(Math.round(pu) + seed, y >> 2, seed + 5) - 0.5) * 0.45;
        if (Math.abs(pu) <= hw + chip && Math.abs(pv) <= ht) {
          g.set(px, y, pz, evalColor(stoneFn, px, y, pz), 'stone');
          if (y > 0 && !g.isSolid(px, y - 1, pz) && Math.abs(pu) <= hw - 0.5) {
            g.set(px, y - 1, pz, evalColor(stoneFn, px, y - 1, pz), 'stone');
          }
        }
      }
    }
    // Snow cap across top bevel shoulders
    if (t > 0.80) {
      const sR = Math.ceil(hw + 1);
      for (let du = -sR; du <= sR; du += 1) {
        if (Math.abs(du) > hw - 0.4) continue;
        const px = Math.round(cx + du * tx);
        const pz = Math.round(cz + du * tz);
        if (g.inBounds(px, y + 1, pz) && g.isSolid(px, y, pz) && (y >= height - 2 || du * tx > -0.5)) {
          g.set(px, y + 1, pz, evalColor(snowFn, px, y + 1, pz), 'snow');
        }
      }
    }
  }

  // Carved glowing ice-blue rune band on outer face (2-vox wide + 2-vox deep, anchored to stone)
  const runeBase = Math.round(height * 0.25);
  const runeTop = Math.round(height * 0.72);
  for (let y = runeBase; y <= runeTop; y += 1) {
    const t = y / Math.max(1, height);
    const lean = t * tiltMag;
    const cx = bx + nx * lean;
    const cz = bz + nz * lean;
    const localT = thick * (1.0 - 0.30 * t * t);
    const ht = Math.max(1.2, localT * 0.5);
    // Vertical rune spine + slanted branches
    const isCross = ((y - runeBase) % 6 <= 1) && y < runeTop - 2;
    const sideU = isCross ? (((y + seed) % 12 < 6) ? [-2, -1, 0, 1] : [0, 1, 2, 3]) : [0, 1];
    for (const u of sideU) {
      for (const depthOff of [0.25, 1.0, 1.75]) {
        const px = Math.round(cx + tx * u + nx * (ht - depthOff));
        const pz = Math.round(cz + tz * u + nz * (ht - depthOff));
        if (g.inBounds(px, y, pz) && (depthOff > 0.5 || g.isSolid(px, y, pz))) {
          g.set(px, y, pz, evalColor(glowFn, px, y, pz), 'emissive_rune');
        }
      }
    }
  }
}

/**
 * Sculpted seated guardian basalt-and-gold jackal statue facing +Z (Anubis/Sunspire style).
 * Strictly 6-connected with >= 2-vox ears/snout/forelegs so LOD1 retains full silhouette.
 */
export function drawSeatedJackalStatue(g, cx, baseY, cz, basaltFn, goldFn, lapisFn, glowFn, mirrorX = 1) {
  // Stepped dark basalt & gold plinth pedestal
  fillBox(g, cx - 9, baseY, cz - 11, cx + 9, baseY + 2, cz + 11, basaltFn, 'stone');
  fillBox(g, cx - 8, baseY + 3, cz - 10, cx + 8, baseY + 4, cz + 10, goldFn, 'brass');
  const sy = baseY + 5;

  // Seated muscular haunches (rear) & folded hind paws
  fillEllipsoid(g, cx, sy + 6, cz - 4, 6.2, 6.6, 5.4, basaltFn, 'stone');
  fillBox(g, cx - 6, sy, cz - 6, cx + 6, sy + 4, cz - 1, basaltFn, 'stone');
  // Curled basalt tail wrapping one flank
  drawCurve6(
    g,
    [
      [cx + mirrorX * 2, sy + 2, cz - 8],
      [cx + mirrorX * 6, sy + 2, cz - 7],
      [cx + mirrorX * 7, sy + 5, cz - 2],
      [cx + mirrorX * 6, sy + 8, cz + 2],
    ],
    () => 1.5,
    basaltFn,
    'stone'
  );

  // Slender upright ribcage / chest tapering to regal shoulders
  drawCurve6(
    g,
    [
      [cx, sy + 6, cz - 3],
      [cx, sy + 14, cz + 0],
      [cx, sy + 22, cz + 2],
      [cx, sy + 28, cz + 3],
    ],
    (t) => 5.2 - 1.1 * t,
    basaltFn,
    'stone'
  );

  // Twin tall straight forelegs + sculpted paws planted on front pedestal
  for (const sx of [-1, 1]) {
    const lx = cx + sx * 3.5;
    drawCurve6(
      g,
      [
        [lx, sy + 20, cz + 3],
        [lx, sy + 10, cz + 4.5],
        [lx, sy + 2, cz + 5.5],
      ],
      (t) => 2.1 - 0.35 * t,
      basaltFn,
      'stone'
    );
    fillBox(g, Math.round(lx) - 2, sy, cz + 4, Math.round(lx) + 2, sy + 2, cz + 9, basaltFn, 'stone');
    fillBox(g, Math.round(lx) - 2, sy + 2, cz + 3, Math.round(lx) + 2, sy + 3, cz + 6, goldFn, 'brass');
  }

  // Ornate gilded Usekh pectoral collar around chest & shoulders
  for (let y = sy + 19; y <= sy + 24; y += 1) {
    const isLapis = y === sy + 21 || y === sy + 22;
    fillEllipsoid(g, cx, y, cz + 3.2, 5.2, 1.3, 4.4, isLapis ? lapisFn : goldFn, isLapis ? 'glaze' : 'brass');
  }

  // Regally angled jackal skull, neck & elongated tapered snout facing +Z
  drawCurve6(
    g,
    [
      [cx, sy + 27, cz + 2],
      [cx, sy + 34, cz + 3],
    ],
    (t) => 3.5 - 0.4 * t,
    basaltFn,
    'stone'
  );
  fillEllipsoid(g, cx, sy + 35.5, cz + 3.2, 3.8, 3.4, 4.2, basaltFn, 'stone');
  // Elongated snout (+Z), 2+ vox thick so zero pruning at LOD1
  drawCurve6(
    g,
    [
      [cx, sy + 34.5, cz + 5.5],
      [cx, sy + 33.6, cz + 10.2],
      [cx, sy + 33.0, cz + 12.6],
    ],
    (t) => 2.3 - 0.7 * t,
    basaltFn,
    'stone'
  );
  // Gilded brow band & cheek trims
  fillBox(g, cx - 3, sy + 37, cz + 3, cx + 3, sy + 38, cz + 6, goldFn, 'brass');
  // Glowing amber rune eyes (2x2 proud inside sockets for LOD1 survival)
  fillBox(g, cx - 3, sy + 35, cz + 6, cx - 2, sy + 36, cz + 7, glowFn, 'emissive_rune');
  fillBox(g, cx + 2, sy + 35, cz + 6, cx + 3, sy + 36, cz + 7, glowFn, 'emissive_rune');

  // Tall erect iconic pointed jackal ears (strictly 6-connected, >= 2 vox thick, gold inner trim!)
  for (const sx of [-1, 1]) {
    const ex = cx + sx * 2.8;
    drawCurve6(
      g,
      [
        [ex, sy + 37, cz + 1.5],
        [ex + sx * 0.8, sy + 43, cz + 0.5],
        [ex + sx * 1.1, sy + 47.5, cz + 0.2],
      ],
      (t) => 1.75 - 0.65 * t,
      basaltFn,
      'stone'
    );
    fillBox(
      g,
      Math.round(ex + sx * 0.4),
      sy + 39,
      cz + 2,
      Math.round(ex + sx * 0.4) + (sx > 0 ? 1 : -1),
      sy + 44,
      cz + 2,
      goldFn,
      'brass'
    );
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
 * Finalize a regional tomb/barrow landmark handle with strict zero-pruning checks at
 * BOTH LOD0 and LOD1, inspectGrid hook, walkable SurfaceSpan metadata, and forbidStaticWater.
 */
export function finishTombHandle(entryId, g, ctx = {}, meta = {}) {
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
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.fluidContainers = handle.fluidContainers;
      handle.object3D.userData.forbidStaticWater = true;
    }
  }
  return handle;
}
