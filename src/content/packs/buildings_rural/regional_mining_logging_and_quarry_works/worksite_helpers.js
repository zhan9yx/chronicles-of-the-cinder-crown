/**
 * @file src/content/packs/buildings_rural/regional_mining_logging_and_quarry_works/worksite_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_regional_mining_logging_and_quarry_works` (VS = 0.05m).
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

export function hash2(x, z, seed = 47) {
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
 * Safe voxel vertical cylinder slice (optionally hollow ring via innerRadius).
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
 * Horizontal cylinder aligned along X axis (logs, winding drums, pulleys).
 */
export function fillCylinderX(g, x0, x1, cy, cz, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const r2 = radius * radius + 0.35;
  const ir2 = innerRadius >= 0 ? innerRadius * innerRadius : -1;
  const ir = Math.ceil(radius);
  const lx0 = Math.max(0, Math.round(Math.min(x0, x1)));
  const lx1 = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  for (let x = lx0; x <= lx1; x += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        const d2 = dy * dy + dz * dz;
        if (d2 > r2 || d2 < ir2) continue;
        const py = Math.round(cy + dy);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(x, py, pz)) continue;
        g.set(x, py, pz, evalColor(colorOrFn, x, py, pz), matKey);
      }
    }
  }
}

/**
 * Horizontal cylinder aligned along Z axis (logs, drums, wheels).
 */
export function fillCylinderZ(g, cx, cy, z0, z1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const r2 = radius * radius + 0.35;
  const ir2 = innerRadius >= 0 ? innerRadius * innerRadius : -1;
  const ir = Math.ceil(radius);
  const lz0 = Math.max(0, Math.round(Math.min(z0, z1)));
  const lz1 = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let z = lz0; z <= lz1; z += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r2 || d2 < ir2) continue;
        const px = Math.round(cx + dx);
        const py = Math.round(cy + dy);
        if (!g.inBounds(px, py, z)) continue;
        g.set(px, py, z, evalColor(colorOrFn, px, py, z), matKey);
      }
    }
  }
}

/**
 * Safe semantic solid ellipsoid helper (never clears voxels).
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
 * Strictly 6-connected line with spherical brush radius so slender cables, chains,
 * braces, spokes, and brackets never fracture into diagonal islands.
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
 * Minimum 2-vox thick 6-connected prism stroke surviving 2x2x2 LOD1 pooling intact.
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
 * 6-connected spoked pulley/sheave wheel lying in YZ plane (axle along X) or XY plane (axle along Z).
 * Minimum 2-voxel flange/spoke cross-section so downsampling preserves every spoke cleanly.
 */
export function drawSpokedWheel6(
  g,
  cx,
  cy,
  cz,
  radius,
  axleAxis,
  spokeCount,
  rimFn,
  rimMat,
  spokeFn,
  spokeMat,
  hubFn,
  hubMat
) {
  assertSemanticMat(rimMat);
  assertSemanticMat(spokeMat);
  assertSemanticMat(hubMat);
  // Grooved sheave outer flange (2 thick rings with recessed cable groove)
  if (axleAxis === 'x') {
    fillCylinderX(g, cx - 2, cx - 2, cy, cz, radius + 1.0, rimFn, rimMat, radius - 2.0);
    fillCylinderX(g, cx + 2, cx + 2, cy, cz, radius + 1.0, rimFn, rimMat, radius - 2.0);
    fillCylinderX(g, cx - 1, cx + 1, cy, cz, radius - 0.6, spokeFn, spokeMat, radius - 2.8);
    for (let i = 0; i < spokeCount; i += 1) {
      const ang = (i / spokeCount) * Math.PI * 2;
      const ty = Math.round(cy + Math.sin(ang) * (radius - 1.6));
      const tz = Math.round(cz + Math.cos(ang) * (radius - 1.6));
      drawBeam6(g, cx - 1, cy, cz, cx - 1, ty, tz, spokeFn, spokeMat, 2, 1, 1);
    }
    fillCylinderX(g, cx - 3, cx + 3, cy, cz, 3.3, hubFn, hubMat);
  } else {
    fillCylinderZ(g, cx, cy, cz - 2, cz - 2, radius + 1.0, rimFn, rimMat, radius - 2.0);
    fillCylinderZ(g, cx, cy, cz + 2, cz + 2, radius + 1.0, rimFn, rimMat, radius - 2.0);
    fillCylinderZ(g, cx, cy, cz - 1, cz + 1, radius - 0.6, spokeFn, spokeMat, radius - 2.8);
    for (let i = 0; i < spokeCount; i += 1) {
      const ang = (i / spokeCount) * Math.PI * 2;
      const tx = Math.round(cx + Math.cos(ang) * (radius - 1.6));
      const ty = Math.round(cy + Math.sin(ang) * (radius - 1.6));
      drawBeam6(g, cx, cy, cz - 1, tx, ty, cz - 1, spokeFn, spokeMat, 1, 1, 2);
    }
    fillCylinderZ(g, cx, cy, cz - 3, cz + 3, 3.3, hubFn, hubMat);
  }
}

/**
 * Taut vertical 6-connected iron hoist chain with alternating link collars surviving LOD1 intact.
 */
export function drawHoistChain6(g, x, y0, y1, z, ironFn, accentFn = ironFn) {
  const ly0 = Math.round(Math.min(y0, y1));
  const ly1 = Math.round(Math.max(y0, y1));
  for (let y = ly0; y <= ly1; y += 1) {
    fillBox(g, x, y, z, x + 1, y, z + 1, ironFn, 'iron');
    const phase = y % 6;
    if (phase === 1 || phase === 2) {
      fillBox(g, x - 1, y, z, x - 1, y, z + 1, accentFn, 'iron');
      fillBox(g, x + 2, y, z, x + 2, y, z + 1, accentFn, 'iron');
    } else if (phase === 4 || phase === 5) {
      fillBox(g, x, y, z - 1, x + 1, y, z - 1, accentFn, 'iron');
      fillBox(g, x, y, z + 2, x + 1, y, z + 2, accentFn, 'iron');
    }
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
 * Grounded 6-connected ornate hanging lantern with brass/iron cage and emissive_rune core.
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
 * Wall-mounted bracket lantern protruding cleanly along Z (`dirZ = +1` or `-1`).
 */
export function drawWallLantern(g, lx, sy, wallZ, dirZ, ironFn, brassFn, glowFn) {
  drawBeam6(g, lx, sy, wallZ, lx, sy, wallZ + dirZ * 5, ironFn, 'iron', 1, 1, 0);
  drawBeam6(g, lx, sy - 4, wallZ, lx, sy, wallZ + dirZ * 4, ironFn, 'iron', 1, 0, 0);
  const lz = wallZ + dirZ * 5;
  fillBox(g, lx - 1, sy - 1, lz - 1, lx + 2, sy - 1, lz + 2, ironFn, 'iron');
  fillBox(g, lx - 1, sy - 2, lz - 1, lx + 2, sy - 2, lz + 2, brassFn, 'brass');
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, lx + ox, sy - 6, lz + oz, lx + ox, sy - 3, lz + oz, ironFn, 'iron');
  }
  fillBox(g, lx, sy - 6, lz, lx + 1, sy - 3, lz + 1, glowFn, 'emissive_rune');
  fillBox(g, lx - 1, sy - 7, lz - 1, lx + 2, sy - 7, lz + 2, brassFn, 'brass');
  fillBox(g, lx, sy - 8, lz, lx + 1, sy - 8, lz + 1, ironFn, 'iron');
}

/**
 * Grounded safety-beacon lantern post (thick post, bracket arm or crowned cage, emissive_rune core).
 */
export function drawBollardLantern(g, bx, baseY, bz, postH, postFn, postMat, metalFn, brassFn, glowFn) {
  assertSemanticMat(postMat);
  const topY = baseY + postH;
  fillBox(g, bx - 2, baseY, bz - 2, bx + 3, baseY + 3, bz + 3, postFn, postMat);
  fillBox(g, bx - 1, baseY + 4, bz - 1, bx + 2, topY, bz + 2, postFn, postMat);
  fillBox(g, bx - 2, topY + 1, bz - 2, bx + 3, topY + 1, bz + 3, brassFn, 'brass');
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, bx + ox, topY + 2, bz + oz, bx + ox, topY + 6, bz + oz, metalFn, 'iron');
  }
  fillBox(g, bx, topY + 2, bz, bx + 1, topY + 6, bz + 1, glowFn, 'emissive_rune');
  fillBox(g, bx - 2, topY + 7, bz - 2, bx + 3, topY + 7, bz + 3, metalFn, 'iron');
  fillBox(g, bx - 1, topY + 8, bz - 1, bx + 2, topY + 8, bz + 2, brassFn, 'brass');
  fillBox(g, bx, topY + 9, bz, bx + 1, topY + 9, bz + 1, metalFn, 'iron');
}

/**
 * Dry iron-hooped barrel shell (ZERO static fluid inside!).
 */
export function drawDryBarrel(g, cx, baseY, cz, height, radius, woodFn, ironFn) {
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const bulge = Math.sin(t * Math.PI) * 0.85;
    const r = radius + bulge;
    const isHoop = dy === 2 || dy === height - 3 || dy === Math.floor(height * 0.5);
    fillCylinder(g, cx, cz, baseY + dy, baseY + dy, r, isHoop ? ironFn : woodFn, isHoop ? 'iron' : 'timber');
  }
  const ir = Math.max(1.2, radius - 1.2);
  const topY = baseY + height - 1;
  for (let y = baseY + 3; y <= topY; y += 1) {
    const ir2 = ir * ir;
    const lim = Math.ceil(ir);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        if (dx * dx + dz * dz <= ir2) {
          g.clear(Math.round(cx + dx), y, Math.round(cz + dz));
        }
      }
    }
  }
}

/**
 * Dry timber/iron trough bound with tie-straps (ZERO static fluid inside!).
 */
export function drawDryTrough(g, x0, y0, z0, x1, z1, height, woodFn, ironFn) {
  for (const [lx, lz] of [[x0 + 1, z0 + 1], [x1 - 2, z0 + 1], [x0 + 1, z1 - 2], [x1 - 2, z1 - 2]]) {
    fillBox(g, lx, y0, lz, lx + 1, y0 + 2, lz + 1, woodFn, 'timber');
  }
  fillBox(g, x0, y0 + 2, z0, x1, y0 + height, z1, woodFn, 'timber');
  g.clearBox(x0 + 2, y0 + 4, z0 + 2, x1 - 2, y0 + height + 1, z1 - 2);
  for (const sx of [x0 + 3, x1 - 3]) {
    fillBox(g, sx, y0 + 3, z0 - 1, sx + 1, y0 + height - 1, z0, ironFn, 'iron');
    fillBox(g, sx, y0 + 3, z1, sx + 1, y0 + height - 1, z1 + 1, ironFn, 'iron');
  }
  fillBox(g, x0, y0 + height - 2, z0, x1, y0 + height - 2, z0, ironFn, 'iron');
  fillBox(g, x0, y0 + height - 2, z1, x1, y0 + height - 2, z1, ironFn, 'iron');
}

/**
 * Helper for soft mottled tone noise on organic surfaces (foliage, sand, soil, weathered stone).
 */
export function makeToneNoise(hexA, hexB, seed = 29, shift = 2) {
  return (x, y, z) => lerpColorHex(hexA, hexB, hash3(x >> shift, y >> shift, z >> shift, seed));
}

/**
 * Subtle vertical color modulation for realistic weathering & ground dampness.
 */
export function tintHeight(col, y, minY, maxY, bottomFactor = 0.86, topFactor = 1.04) {
  const t = clamp((y - minY) / Math.max(1, maxY - minY), 0, 1);
  return shadeColorHex(col, bottomFactor + (topFactor - bottomFactor) * t);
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
 * Build a finalized worksite landmark handle with strict pruning diagnostics,
 * inspectGrid hook, walkable SurfaceSpan metadata, and forbidStaticWater enforcement.
 */
export function finishWorksiteHandle(entryId, g, ctx = {}, meta = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const pruneReport0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const pruned0 = typeof pruneReport0 === 'number' ? pruneReport0 : (pruneReport0?.pruned ?? 0);

  let prunedCount = pruned0;
  if (lodLevel > 0) {
    const step = lodLevel === 1 ? 2 : 4;
    const lodGrid = g.downsample(step);
    const pruneReportLod = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    prunedCount = typeof pruneReportLod === 'number' ? pruneReportLod : (pruneReportLod?.pruned ?? 0);
  }

  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }

  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: meta.aoStrength ?? 1.0,
    heightGroundShade: meta.heightGroundShade ?? 0.10,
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
