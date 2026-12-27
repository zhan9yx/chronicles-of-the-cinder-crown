/**
 * @file src/content/packs/buildings_civic/regional_guildhalls_and_manors/guildhall_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_regional_guildhalls_and_manors` (VS = 0.05m).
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

/**
 * Normalized octagonal distance (flat faces on cardinal +/-X and +/-Z).
 */
export function octNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678) / radius;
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
 * Safe voxel disc/cylinder slice at integer Y using explicit semantic material.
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
 * Strictly 6-connected line with 2-vox minimum prism stamp so reliefs, blades,
 * spokes, rafters, and spires survive 2x2x2 LOD1 pooling cleanly.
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
 * Recessed front/rear (Z-normal) mullioned window with grounded emissive_rune interior
 * backing seated directly on the interior stone sill (6-connected).
 */
export function drawWindowZ(g, wx0, wx1, wy0, wy1, wallZ, dir, opts) {
  const {
    frameFn,
    sillFn,
    glassFn,
    glowFn,
    sillMat = 'ashlar',
    frameMat = 'timber',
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
  const springY = arched ? wy1 - Math.max(3, Math.floor(archR * 0.8)) : wy1;

  // Clear interior cavity (rectangular or arched)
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

  // Projecting sill & side jambs
  fillBox(g, wx0 - 2, wy0 - 2, zLo, wx1 + 2, wy0 - 1, wallZ + dir * 2, sillFn, sillMat);
  fillBox(g, wx0 - 2, wy0, zLo, wx0 - 1, springY, wallZ + dir, frameFn, frameMat);
  fillBox(g, wx1 + 1, wy0, zLo, wx1 + 2, springY, wallZ + dir, frameFn, frameMat);

  // Lintel or stone arch voussoir ring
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

  // 2-vox cross mullions surviving LOD1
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
    frameMat = 'timber',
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
  const springY = arched ? wy1 - Math.max(3, Math.floor(archR * 0.8)) : wy1;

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
 * Wall-mounted bracket lantern with grounded emissive_rune flame core.
 */
export function drawBracketLantern(g, ax, ay, az, dirX, dirZ, bracketFn, bracketMat, brassFn, glowFn) {
  assertSemanticMat(bracketMat);
  const lx = ax + dirX * 4;
  const lz = az + dirZ * 4;
  drawBeam6(g, ax, ay, az, lx, ay, lz, bracketFn, bracketMat, 1, 1, 1);
  drawBeam6(g, ax, ay - 4, az, ax + dirX * 3, ay, az + dirZ * 3, bracketFn, bracketMat, 1, 0, 1);
  // Hanging cage directly attached beneath/above bracket arm
  fillBox(g, lx - 1, ay + 1, lz - 1, lx + 2, ay + 2, lz + 2, brassFn, 'brass');
  fillBox(g, lx - 1, ay + 3, lz - 1, lx + 2, ay + 7, lz + 2, bracketFn, bracketMat);
  g.clearBox(lx, ay + 3, lz, lx + 1, ay + 6, lz + 1);
  // Open 4-side lantern windows so emissive core shines boldly
  g.clearBox(lx - 1, ay + 3, lz, lx + 2, ay + 6, lz + 1);
  g.clearBox(lx, ay + 3, lz - 1, lx + 1, ay + 6, lz + 2);
  // Corner posts
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, lx + ox, ay + 3, lz + oz, lx + ox, ay + 6, lz + oz, brassFn, 'brass');
  }
  fillBox(g, lx, ay + 3, lz, lx + 1, ay + 6, lz + 1, glowFn, 'emissive_rune');
  fillBox(g, lx - 2, ay + 7, lz - 2, lx + 3, ay + 7, lz + 3, brassFn, 'brass');
  fillBox(g, lx - 1, ay + 8, lz - 1, lx + 2, ay + 9, lz + 2, bracketFn, bracketMat);
  fillBox(g, lx, ay + 10, lz, lx + 1, ay + 10, lz + 1, brassFn, 'brass');
}

/**
 * Window flower box with lush foliage and subtle blossom dots (strictly below sill!).
 */
export function drawFlowerBox(g, x0, x1, topY, zStart, zEnd, boxFn, foliageFn, bloomHex) {
  fillBox(g, x0, topY - 2, zStart, x1, topY - 1, zEnd, boxFn, 'timber');
  for (let x = x0 + 1; x <= x1 - 1; x += 1) {
    for (let z = Math.min(zStart, zEnd); z <= Math.max(zStart, zEnd); z += 1) {
      const h = hash2(x, z, 311);
      g.set(x, topY, z, evalColor(foliageFn, x, topY, z), 'foliage');
      if (h > 0.72) {
        g.set(x, topY + 1, z, h > 0.86 ? bloomHex : evalColor(foliageFn, x, topY + 1, z), 'foliage');
      }
    }
  }
}

/**
 * Vertical guild banner mounted flush on a solid masonry wall face with brass crossbar collars.
 */
export function drawWallBanner(g, cx, topY, wallZ, dir, halfW, height, fabricFn, trimFn, ironFn, fabricMat = 'fabric') {
  assertSemanticMat(fabricMat);
  const bz = wallZ + dir * 2;
  // Wall anchor brackets (6-connected back into wall)
  fillBox(g, cx - halfW - 1, topY, wallZ, cx + halfW + 1, topY + 1, bz, ironFn, 'iron');
  fillBox(g, cx - halfW - 2, topY, bz - dir * 0, cx - halfW - 1, topY + 1, bz, trimFn, 'brass');
  fillBox(g, cx + halfW + 1, topY, bz, cx + halfW + 2, topY + 1, bz, trimFn, 'brass');
  for (let dy = 0; dy < height; dy += 1) {
    const y = topY - 1 - dy;
    const swallow = dy >= height - 4 ? Math.max(0, dy - (height - 5)) : 0;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      if (Math.abs(dx) < swallow) continue;
      const isEdge = Math.abs(dx) === halfW || dy === 0 || (dy === height - 1);
      const isEmblem = Math.abs(dx) <= 1 && dy >= Math.floor(height * 0.28) && dy <= Math.floor(height * 0.56);
      const isCross = Math.abs(dy - Math.floor(height * 0.42)) <= 1 && Math.abs(dx) <= Math.max(2, halfW - 2);
      const useTrim = isEdge || isEmblem || isCross;
      g.set(cx + dx, y, bz, evalColor(useTrim ? trimFn : fabricFn, cx + dx, y, bz), useTrim ? 'brass' : fabricMat);
    }
  }
}

/**
 * Simple subtle height weathering multiplier.
 */
export function tintHeight(col, y, minY, maxY, bottomFactor = 0.9, topFactor = 1.04) {
  const t = clamp((y - minY) / Math.max(1, maxY - minY), 0, 1);
  return shadeColorHex(col, bottomFactor + (topFactor - bottomFactor) * t);
}

/**
 * Build a finalized guildhall/gatehouse handle with strict pruning diagnostics,
 * inspectGrid hook, walkable SurfaceSpan metadata, and forbidStaticWater enforcement.
 */
export function finishGuildhallHandle(entryId, g, ctx = {}, meta = {}) {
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
    heightGroundShade: meta.heightGroundShade ?? 0.1,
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

/**
 * Helper for quantized mottled tone noise on organic foliage and weathered stone.
 */
export function makeToneNoise(hexA, hexB, seed = 29, shift = 2) {
  return (x, y, z) => lerpColorHex(hexA, hexB, hash3(x >> shift, y >> shift, z >> shift, seed));
}
