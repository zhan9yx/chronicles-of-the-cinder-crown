/**
 * @file src/content/packs/buildings_civic/regional_castles_and_keeps/castle_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_regional_castles_and_keeps` (VS = 0.05m).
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

export function hash2(x, z, seed = 53) {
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

/**
 * Normalized octagonal distance (flat faces along cardinal +/-X and +/-Z axes).
 */
export function octNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678) / Math.max(0.5, radius);
}

/**
 * Normalized hexagonal distance (flat edges facing +/-Z).
 */
export function hexNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az, ax * 0.8660254 + az * 0.5) / Math.max(0.5, radius);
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
 * Safe hollow or solid cylindrical shell across integer Y range.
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
 * Safe octagonal prism (solid or hollow wall ring).
 */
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
 * Strictly 6-connected line with spherical brush radius so slender vines, chains,
 * finial rays, stays, and organic tendrils never fragment at LOD0 or LOD1.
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
 * Draw a solid tapering icicle anchored directly upward into `yTop` so it
 * remains 6-connected through both LOD0 and LOD1 (`downsample(2)`).
 */
export function drawIcicle(g, cx, yTop, cz, length, colorFn, baseHalf = 1) {
  const len = Math.max(2, Math.round(length));
  const yBase = Math.round(yTop);
  for (let dy = 0; dy <= len; dy += 1) {
    const y = yBase - dy;
    const t = dy / len;
    if (t < 0.45 && baseHalf >= 1) {
      fillBox(g, cx - baseHalf, y, cz, cx + baseHalf - (baseHalf > 1 ? 1 : 0), y, cz + 1, colorFn, 'ice');
      fillBox(g, cx, y, cz - 1, cx, y, cz + 1, colorFn, 'ice');
    } else if (t < 0.78) {
      fillBox(g, cx, y, cz, cx + 1, y, cz + 1, colorFn, 'ice');
    } else {
      fillBox(g, cx, y, cz, cx, y, cz + 1, colorFn, 'ice');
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
 * Build crenellated battlements with crisp coping caps around an axis-aligned rectangle.
 */
export function drawRectBattlements(g, x0, x1, z0, z1, yBase, merlonH, wallFn, capFn, wallMat = 'ashlar', capMat = 'ashlar', toothW = 4, gapW = 4) {
  assertSemanticMat(wallMat);
  assertSemanticMat(capMat);
  const period = toothW + gapW;
  // Solid breastwork parapet base
  fillBox(g, x0, yBase, z0, x1, yBase + 2, z0 + 2, wallFn, wallMat);
  fillBox(g, x0, yBase, z1 - 2, x1, yBase + 2, z1, wallFn, wallMat);
  fillBox(g, x0, yBase, z0, x0 + 2, yBase + 2, z1, wallFn, wallMat);
  fillBox(g, x1 - 2, yBase, z0, x1, yBase + 2, z1, wallFn, wallMat);
  // Corner merlons always solid
  for (const [cx, cz] of [[x0, z0], [x1 - 3, z0], [x0, z1 - 3], [x1 - 3, z1 - 3]]) {
    fillBox(g, cx, yBase + 3, cz, cx + 3, yBase + 2 + merlonH, cz + 3, wallFn, wallMat);
    fillBox(g, cx - 1, yBase + 3 + merlonH, cz - 1, cx + 4, yBase + 3 + merlonH, cz + 4, capFn, capMat);
  }
  for (let x = x0 + 5; x <= x1 - 5 - toothW; x += period) {
    fillBox(g, x, yBase + 3, z0, x + toothW - 1, yBase + 2 + merlonH, z0 + 2, wallFn, wallMat);
    fillBox(g, x, yBase + 3 + merlonH, z0 - 1, x + toothW - 1, yBase + 3 + merlonH, z0 + 3, capFn, capMat);
    fillBox(g, x, yBase + 3, z1 - 2, x + toothW - 1, yBase + 2 + merlonH, z1, wallFn, wallMat);
    fillBox(g, x, yBase + 3 + merlonH, z1 - 3, x + toothW - 1, yBase + 3 + merlonH, z1 + 1, capFn, capMat);
  }
  for (let z = z0 + 5; z <= z1 - 5 - toothW; z += period) {
    fillBox(g, x0, yBase + 3, z, x0 + 2, yBase + 2 + merlonH, z + toothW - 1, wallFn, wallMat);
    fillBox(g, x0 - 1, yBase + 3 + merlonH, z, x0 + 3, yBase + 3 + merlonH, z + toothW - 1, capFn, capMat);
    fillBox(g, x1 - 2, yBase + 3, z, x1, yBase + 2 + merlonH, z + toothW - 1, wallFn, wallMat);
    fillBox(g, x1 - 3, yBase + 3 + merlonH, z, x1 + 1, yBase + 3 + merlonH, z + toothW - 1, capFn, capMat);
  }
}

/**
 * Circular machicolated drum turret crown with projecting stone corbels & crenellations.
 */
export function drawMachicolatedDrumCrown(g, cx, cz, wallR, yTop, corbelFn, wallFn, capFn, mat = 'ashlar', toothCount = 8, spikedIronFn = null) {
  assertSemanticMat(mat);
  // Tiered outward corbels
  fillCylinder(g, cx, cz, yTop - 4, yTop - 3, wallR + 1.1, corbelFn, mat, wallR - 2.0);
  fillCylinder(g, cx, cz, yTop - 2, yTop - 1, wallR + 2.2, corbelFn, mat, wallR - 2.0);
  fillCylinder(g, cx, cz, yTop, yTop + 2, wallR + 3.0, wallFn, mat, wallR - 2.2);
  // Radial corbel ribs for crisp machicolation shadows
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const rx = cx + Math.cos(a) * (wallR + 1.2);
    const rz = cz + Math.sin(a) * (wallR + 1.2);
    fillBox(g, rx - 1, yTop - 5, rz - 1, rx + 1, yTop - 1, rz + 1, corbelFn, mat);
  }
  // Crenellated parapet walk
  fillCylinder(g, cx, cz, yTop + 3, yTop + 5, wallR + 3.0, wallFn, mat, wallR + 0.5);
  // Solid floor deck inside crown
  fillCylinder(g, cx, cz, yTop + 1, yTop + 2, wallR + 1.2, capFn, mat);
  // Evenly spaced curved merlons
  const ir = Math.ceil(wallR + 3.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist < wallR + 0.6 || dist > wallR + 3.1) continue;
      const a = Math.atan2(dz, dx) + Math.PI;
      const seg = (a / (Math.PI * 2)) * toothCount;
      const frac = seg - Math.floor(seg);
      if (frac > 0.48) continue;
      fillBox(g, cx + dx, yTop + 6, cz + dz, cx + dx, yTop + 10, cz + dz, wallFn, mat);
      if (dist > wallR + 0.4 && dist < wallR + 3.4) {
        g.set(cx + dx, yTop + 11, cz + dz, evalColor(capFn, cx + dx, yTop + 11, cz + dz), mat);
      }
    }
  }
  if (spikedIronFn) {
    for (let i = 0; i < toothCount; i += 1) {
      const a = ((i + 0.24) / toothCount) * Math.PI * 2 - Math.PI;
      const sx = Math.round(cx + Math.cos(a) * (wallR + 1.9));
      const sz = Math.round(cz + Math.sin(a) * (wallR + 1.9));
      fillBox(g, sx, yTop + 11, sz, sx + 1, yTop + 14, sz + 1, spikedIronFn, 'forged_metal');
      fillBox(g, sx, yTop + 15, sz, sx, yTop + 16, sz + 1, spikedIronFn, 'forged_metal');
    }
  }
}

/**
 * Draw a vertical hanging heraldic war-banner projecting cleanly off a solid wall.
 * `dir`: +1 (+Z front), -1 (-Z rear) for axis='z'; +1 (+X east), -1 (-X west) for axis='x'.
 */
export function drawHangingBanner(g, uCenter, topY, wallPos, axis, dir, halfW, height, fabricFn, stripeFn, brassFn, fabricMat = 'fabric') {
  assertSemanticMat(fabricMat);
  // Horizontal iron/brass crossbar mounted proud of wall
  const rodD = wallPos + dir * 2;
  const clothD = wallPos + dir * 2;
  const setAt = (u, y, d, col, mat) => {
    if (axis === 'z') {
      if (g.inBounds(u, y, d)) g.set(u, y, d, evalColor(col, u, y, d), mat);
    } else if (g.inBounds(d, y, u)) {
      g.set(d, y, u, evalColor(col, d, y, u), mat);
    }
  };
  // Bracket pins linking wall to bar (2-vox thick for LOD1 survival!)
  for (const s of [-halfW + 1, halfW - 1]) {
    for (let step = 0; step <= 2; step += 1) {
      setAt(uCenter + s, topY, wallPos + dir * step, brassFn, 'brass');
      setAt(uCenter + s, topY + 1, wallPos + dir * step, brassFn, 'brass');
    }
  }
  for (let u = uCenter - halfW - 2; u <= uCenter + halfW + 2; u += 1) {
    setAt(u, topY, rodD, brassFn, 'brass');
    setAt(u, topY + 1, rodD, brassFn, 'brass');
  }
  // Swallowtail cloth body (2-vox thick along normal for crisp LOD1 retention)
  for (let dy = 0; dy < height; dy += 1) {
    const y = topY - 1 - dy;
    const t = dy / Math.max(1, height - 1);
    const curW = t > 0.78 ? Math.max(1, Math.round(halfW * (1.0 - (t - 0.78) * 1.1))) : halfW;
    for (let du = -curW; du <= curW; du += 1) {
      // Forked swallowtail notch at bottom center
      if (t > 0.72 && Math.abs(du) < (t - 0.72) * halfW * 1.8) continue;
      const isEdge = Math.abs(du) === curW || dy === 0;
      const isStripe = Math.abs(du) <= 1 || (dy >= Math.floor(height * 0.30) && dy <= Math.floor(height * 0.42) && Math.abs(du) <= 3);
      const col = isEdge ? brassFn : isStripe ? stripeFn : fabricFn;
      const mat = isEdge ? 'brass' : fabricMat;
      setAt(uCenter + du, y, clothD, col, mat);
      setAt(uCenter + du, y, clothD - dir, col, mat);
    }
  }
}

/**
 * Heavy wrought-iron parapet brazier bowl with blazing emissive flame crown.
 */
export function drawFlameBrazier(g, cx, baseY, cz, metalFn, metalMat, glowCoreFn, glowTipFn, bowlR = 3.2) {
  assertSemanticMat(metalMat);
  fillBox(g, cx - 2, baseY, cz - 2, cx + 2, baseY + 1, cz + 2, metalFn, metalMat);
  fillCylinder(g, cx, cz, baseY + 2, baseY + 5, 1.8, metalFn, metalMat);
  fillCylinder(g, cx, cz, baseY + 5, baseY + 6, bowlR - 0.6, metalFn, metalMat);
  fillCylinder(g, cx, cz, baseY + 7, baseY + 8, bowlR, metalFn, metalMat);
  // Corner iron rib prongs rising around fire
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    fillBox(g, cx + ox, baseY + 6, cz + oz, cx + ox, baseY + 10, cz + oz, metalFn, metalMat);
  }
  // Sculpted asymmetric multi-tone fire plume (strictly 6-connected onto brazier bowl)
  fillEllipsoid(g, cx, baseY + 10, cz, bowlR - 0.6, 3.0, bowlR - 0.6, glowCoreFn, 'emissive_rune');
  fillEllipsoid(g, cx, baseY + 13, cz, 1.7, 2.8, 1.7, glowTipFn, 'emissive_rune');
  fillBox(g, cx, baseY + 14, cz, cx + 1, baseY + 17, cz, glowTipFn, 'emissive_rune');
}

/**
 * Grounded wall sconce lantern projecting cleanly outward along Z or X axis.
 */
export function drawWallSconce(g, u, y, wallPos, axis, dir, ironFn, brassFn, glowFn) {
  const setBox = (du0, y0, dd0, du1, y1, dd1, col, mat) => {
    if (axis === 'z') {
      fillBox(g, u + du0, y + y0, wallPos + dir * dd0, u + du1, y + y1, wallPos + dir * dd1, col, mat);
    } else {
      fillBox(g, wallPos + dir * dd0, y + y0, u + du0, wallPos + dir * dd1, y + y1, u + du1, col, mat);
    }
  };
  setBox(0, 0, 0, 1, 1, 3, ironFn, 'iron');
  setBox(-1, 1, 3, 2, 2, 5, brassFn, 'brass');
  setBox(0, 3, 3, 1, 6, 4, glowFn, 'emissive_rune');
  setBox(-1, 7, 3, 2, 7, 5, ironFn, 'iron');
  setBox(0, 8, 3, 1, 8, 4, brassFn, 'brass');
}

/**
 * Recessed pointed Gothic / castle lancet window with luminous backing & frame.
 */
export function drawLancetWindow(g, uCenter, yBot, yTop, wallPos, axis, dir, halfW, stoneFn, brassFn, glassFn, glowFn, paneMat = 'glass') {
  assertSemanticMat(paneMat);
  const archSpring = yTop - halfW * 2;
  const put = (u, y, dOff, col, mat) => {
    const dPos = wallPos + dir * dOff;
    if (axis === 'z') {
      if (g.inBounds(u, y, dPos)) g.set(u, y, dPos, evalColor(col, u, y, dPos), mat);
    } else if (g.inBounds(dPos, y, u)) {
      g.set(dPos, y, u, evalColor(col, dPos, y, u), mat);
    }
  };
  const clr = (u, y, dOff) => {
    const dPos = wallPos + dir * dOff;
    if (axis === 'z') g.clear(u, y, dPos);
    else g.clear(dPos, y, u);
  };
  // Projecting sill at base extending deep to hold luminous backing safely
  for (let du = -halfW - 2; du <= halfW + 2; du += 1) {
    for (let d = -4; d <= 2; d += 1) {
      put(uCenter + du, yBot - 1, d, stoneFn, 'ashlar');
      put(uCenter + du, yBot - 2, Math.max(-2, d), stoneFn, 'ashlar');
    }
  }
  for (let y = yBot; y <= yTop + 2; y += 1) {
    const dy = y - archSpring;
    const innerSpan = y <= archSpring ? halfW : Math.max(0, halfW - Math.ceil(dy * 0.52));
    const outerSpan = innerSpan + 2;
    for (let du = -outerSpan; du <= outerSpan; du += 1) {
      const adu = Math.abs(du);
      if (adu > innerSpan || y > yTop) {
        put(uCenter + du, y, 1, stoneFn, 'ashlar');
        put(uCenter + du, y, 0, stoneFn, 'ashlar');
        put(uCenter + du, y, -1, stoneFn, 'ashlar');
      } else {
        clr(uCenter + du, y, 1);
        clr(uCenter + du, y, 0);
        clr(uCenter + du, y, -1);
        put(uCenter + du, y, -3, glowFn, 'emissive_rune');
        put(uCenter + du, y, -2, glassFn, paneMat);
        // Mullion tracery bar (strictly 2-vox cross or central bar)
        if (adu === 0 || (y === Math.round((yBot + archSpring) * 0.52))) {
          put(uCenter + du, y, -1, brassFn, 'brass');
        }
      }
    }
  }
}

/**
 * Recessed castle arrow-slit loophole with crosslet oil-slot.
 */
export function drawArrowSlit(g, uCenter, yBot, yTop, wallPos, axis, dir, trimFn, trimMat = 'iron', glowBackFn = null) {
  assertSemanticMat(trimMat);
  const midY = Math.round((yBot + yTop) * 0.52);
  const put = (u, y, dOff, col, mat) => {
    const dPos = wallPos + dir * dOff;
    if (axis === 'z') {
      if (g.inBounds(u, y, dPos)) g.set(u, y, dPos, evalColor(col, u, y, dPos), mat);
    } else if (g.inBounds(dPos, y, u)) {
      g.set(dPos, y, u, evalColor(col, dPos, y, u), mat);
    }
  };
  const clr = (u, y, dOff) => {
    const dPos = wallPos + dir * dOff;
    if (axis === 'z') g.clear(u, y, dPos);
    else g.clear(dPos, y, u);
  };
  for (let y = yBot - 1; y <= yTop + 1; y += 1) {
    for (let du = -2; du <= 2; du += 1) {
      const isCross = Math.abs(y - midY) <= 1 && Math.abs(du) <= 2;
      const isSlot = du === 0 && y >= yBot && y <= yTop;
      if (isSlot || (Math.abs(y - midY) === 0 && Math.abs(du) <= 1)) {
        clr(uCenter + du, y, 1);
        clr(uCenter + du, y, 0);
        clr(uCenter + du, y, -1);
        if (glowBackFn) put(uCenter + du, y, -2, glowBackFn, 'emissive_rune');
      } else if (Math.abs(du) <= 1 || isCross) {
        put(uCenter + du, y, 0, trimFn, trimMat);
      }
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
 * Subtle vertical color modulation for weathering stone, wood, and towers.
 */
export function tintHeight(col, y, minY, maxY, bottomFactor = 0.86, topFactor = 1.05) {
  const t = clamp((y - minY) / Math.max(1, maxY - minY), 0, 1);
  return shadeColorHex(col, bottomFactor + (topFactor - bottomFactor) * t);
}

/**
 * Quantized mottled organic tone noise helper for foliage, bark, moss, and snow.
 */
export function makeToneNoise(hexA, hexB, seed = 29, shift = 2) {
  return (x, y, z) => lerpColorHex(hexA, hexB, hash3(x >> shift, y >> shift, z >> shift, seed));
}

/**
 * Finalize a castle/keep craft asset handle with strict pruning diagnostics,
 * inspectGrid hook, walkable SurfaceSpan metadata, and forbidStaticWater enforcement.
 */
export function finishCastleHandle(entryId, g, ctx = {}, meta = {}) {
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
    heightGroundShade: meta.heightGroundShade ?? 0.11,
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
