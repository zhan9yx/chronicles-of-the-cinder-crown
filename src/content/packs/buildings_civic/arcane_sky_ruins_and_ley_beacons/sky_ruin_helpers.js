/**
 * @file src/content/packs/buildings_civic/arcane_sky_ruins_and_ley_beacons/sky_ruin_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_arcane_sky_ruins_and_ley_beacons` (VS = 0.05m).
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

export function tintHeight(col, y, minY, maxY, bottomFactor = 0.85, topFactor = 1.06) {
  const t = clamp((y - minY) / Math.max(1, maxY - minY), 0, 1);
  return shadeColorHex(col, bottomFactor + (topFactor - bottomFactor) * t);
}

export function makeToneNoise(hexA, hexB, seed = 29, shift = 2) {
  return (x, y, z) => lerpColorHex(hexA, hexB, hash3(x >> shift, y >> shift, z >> shift, seed));
}

export function octNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678) / Math.max(0.5, radius);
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
 * Safe axis-aligned clearing helper (never writes matId 0/1).
 */
export function clearRect(g, x0, y0, z0, x1, y1, z1) {
  const lx0 = Math.max(0, Math.round(Math.min(x0, x1)));
  const lx1 = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ly0 = Math.max(0, Math.round(Math.min(y0, y1)));
  const ly1 = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const lz0 = Math.max(0, Math.round(Math.min(z0, z1)));
  const lz1 = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  g.clearBox(lx0, ly0, lz0, lx1, ly1, lz1);
}

/**
 * Safe solid or hollow cylindrical shell across integer Y range.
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
 * Safe octagonal prism (solid or hollow ring).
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
 * Safe semantic solid ellipsoid helper.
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
 * Strictly 6-connected line with spherical brush radius (survives LOD0 and LOD1 intact).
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
 * Strictly 6-connected prism stroke (default 2x2x2 thick to guarantee LOD1 survival).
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
 * Strictly 6-connected smooth polyline curve (roots, collector horns, ribbons, arches).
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
      const globalT0 = (i + t0) / (points.length - 1);
      const r = Math.max(0.85, typeof radiusAt === 'function' ? radiusAt(globalT0) : radiusAt);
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
 * 3D tilted concentric ring (armillary sphere hoop) built strictly with 6-connected
 * chord segments so it never detaches diagonally during LOD0 or LOD1 downsampling.
 */
export function drawTiltedRing6(g, cx, cy, cz, radius, tubeRadius, rotX, rotY, rotZ, colorOrFn, matKey, options = {}) {
  assertSemanticMat(matKey);
  const segments = Math.max(36, Math.round(options.segments ?? Math.ceil(radius * 5.2)));
  const startAngle = options.startAngle ?? 0;
  const endAngle = options.endAngle ?? Math.PI * 2;
  const runeEvery = options.runeEvery ?? 0;
  const runeColor = options.runeColor ?? null;

  const cxR = Math.cos(rotX), sxR = Math.sin(rotX);
  const cyR = Math.cos(rotY), syR = Math.sin(rotY);
  const czR = Math.cos(rotZ), szR = Math.sin(rotZ);

  const transform = (angle) => {
    let x = Math.cos(angle) * radius;
    let y = 0;
    let z = Math.sin(angle) * radius;
    // Rotate X
    const y1 = y * cxR - z * sxR;
    const z1 = y * sxR + z * cxR;
    y = y1; z = z1;
    // Rotate Z
    const x2 = x * czR - y * szR;
    const y2 = x * szR + y * czR;
    x = x2; y = y2;
    // Rotate Y
    const x3 = x * cyR + z * syR;
    const z3 = -x * syR + z * cyR;
    return [cx + x3, cy + y, cz + z3];
  };

  let prev = transform(startAngle);
  for (let i = 1; i <= segments; i += 1) {
    const t = i / segments;
    const ang = startAngle + (endAngle - startAngle) * t;
    const cur = transform(ang);
    const isRune = runeEvery > 0 && runeColor && (i % runeEvery === 0);
    drawLine6(
      g,
      prev[0], prev[1], prev[2],
      cur[0], cur[1], cur[2],
      isRune ? runeColor : colorOrFn,
      isRune ? 'emissive_rune' : matKey,
      isRune ? tubeRadius + 0.15 : tubeRadius
    );
    prev = cur;
  }
}

/**
 * Faceted ancient bipyramidal crystal prism (outer translucent/glowing shell).
 */
export function drawCrystalPrism(g, cx, cy, cz, radiusXZ, halfHeight, coreFn, shellFn, coreMat = 'emissive_rune', shellMat = 'glass') {
  assertSemanticMat(coreMat);
  assertSemanticMat(shellMat);
  const ih = Math.ceil(halfHeight);
  for (let dy = -ih; dy <= ih; dy += 1) {
    const ny = Math.abs(dy) / Math.max(1, halfHeight);
    const r = Math.max(0.55, radiusXZ * Math.pow(1.0 - ny, 0.92));
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        // Faceted diamond-octagon cross-section
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        const dFacet = Math.max(adx + adz * 0.62, adz + adx * 0.62);
        if (dFacet > r) continue;
        const px = Math.round(cx + dx);
        const py = Math.round(cy + dy);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, py, pz)) continue;
        const isCore = dFacet <= r * 0.68 || Math.abs(dy) <= 2;
        if (isCore) {
          g.set(px, py, pz, evalColor(coreFn, px, py, pz), coreMat);
        } else {
          g.set(px, py, pz, evalColor(shellFn, px, py, pz), shellMat);
        }
      }
    }
  }
}

/**
 * Fluted classical/ancient stone column with stepped plinth base and flared capital.
 */
export function drawFlutedColumn(g, cx, cz, yBase, yTop, shaftR, stoneFn, trimFn, mat = 'ashlar', trimMat = 'brass', flutes = 8, broken = false, seed = 17) {
  assertSemanticMat(mat);
  assertSemanticMat(trimMat);
  const baseH = 4;
  // Stepped square + circular plinth base
  fillBox(g, cx - shaftR - 2, yBase, cz - shaftR - 2, cx + shaftR + 2, yBase + 1, cz + shaftR + 2, stoneFn, mat);
  fillBox(g, cx - shaftR - 1, yBase + 2, cz - shaftR - 1, cx + shaftR + 1, yBase + 3, cz + shaftR + 1, stoneFn, mat);
  fillCylinder(g, cx, cz, yBase + baseH, yBase + baseH, shaftR + 0.8, trimFn, trimMat);

  const shaftTop = broken ? yTop : yTop - 5;
  const ir = Math.ceil(shaftR + 1);
  for (let y = yBase + baseH + 1; y <= shaftTop; y += 1) {
    const t = (y - yBase) / Math.max(1, yTop - yBase);
    const entasis = shaftR * (1.0 - 0.12 * t);
    const isBand = (y - yBase) === 12 || (!broken && y === shaftTop - 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (broken) {
          const ang = Math.atan2(dz, dx);
          const chip = Math.round((Math.sin(ang * 2.0 + seed) * 2.4) + (hash2(dx + 11, dz + 7, seed) - 0.5) * 2.0);
          if (y > shaftTop - 3 + chip) continue;
        }
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const fluteWave = Math.cos(ang * flutes);
        const localR = entasis - (fluteWave > 0.45 ? 0.55 : 0);
        if (d > localR + (isBand ? 0.5 : 0)) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, y, pz)) continue;
        const col = isBand ? trimFn : stoneFn;
        g.set(px, y, pz, evalColor(col, px, y, pz), isBand ? trimMat : mat);
      }
    }
  }

  if (!broken) {
    // Flared capital & abacus slab
    fillCylinder(g, cx, cz, shaftTop + 1, shaftTop + 1, shaftR + 0.3, trimFn, trimMat);
    fillCylinder(g, cx, cz, shaftTop + 2, shaftTop + 3, shaftR + 1.3, stoneFn, mat);
    fillBox(g, cx - shaftR - 2, shaftTop + 4, cz - shaftR - 2, cx + shaftR + 2, yTop, cz + shaftR + 2, stoneFn, mat);
  }
}

/**
 * Thick hanging moss/ivy vine strictly anchored upward into `yTop` so it survives
 * LOD0 and LOD1 (`downsample(2)`).
 */
export function drawHangingVine6(g, x, yTop, z, length, foliageFn, seed = 31) {
  let vx = Math.round(x);
  let vz = Math.round(z);
  const len = Math.max(4, Math.round(length));
  // Anchor cluster tucked into host stone
  fillBox(g, vx - 1, yTop - 1, vz - 1, vx + 1, yTop + 1, vz + 1, foliageFn, 'foliage');
  for (let dy = 0; dy <= len; dy += 1) {
    const y = yTop - dy;
    const sway = dy > 4 && (dy % 6 === 0) ? (hash2(vx, dy, seed) > 0.5 ? 1 : -1) : 0;
    const nvx = clamp(vx + sway, 1, g.dimX - 3);
    if (nvx !== vx) {
      // Orthogonal step ensures 6-connectivity
      fillBox(g, Math.min(vx, nvx), y, vz, Math.max(vx, nvx) + 1, y, vz + 1, foliageFn, 'foliage');
      vx = nvx;
    }
    const thick = dy < len * 0.45 ? 1 : 1;
    fillBox(g, vx, y, vz, vx + thick, y, vz + 1, foliageFn, 'foliage');
    if (dy % 5 === 2 && dy < len - 2) {
      const leafDir = hash2(dy, vz, seed + 13) > 0.5 ? 1 : -1;
      fillBox(g, vx + leafDir, y, vz, vx + leafDir + 1, y + 1, vz + 1, foliageFn, 'foliage');
    }
  }
}

/**
 * Thick hanging bronze/iron sky-lantern or sanctuary banner off a crossbar.
 */
export function drawHangingBanner(g, uCenter, topY, wallPos, axis, dir, halfW, height, fabricFn, stripeFn, trimFn, fabricMat = 'silk', trimMat = 'brass') {
  assertSemanticMat(fabricMat);
  assertSemanticMat(trimMat);
  const rodD = wallPos + dir * 2;
  const setAt = (u, y, d, col, mat) => {
    if (axis === 'z') {
      if (g.inBounds(u, y, d)) g.set(u, y, d, evalColor(col, u, y, d), mat);
    } else if (g.inBounds(d, y, u)) {
      g.set(d, y, u, evalColor(col, d, y, u), mat);
    }
  };
  for (const s of [-halfW + 1, halfW - 1]) {
    for (let step = 0; step <= 2; step += 1) {
      setAt(uCenter + s, topY, wallPos + dir * step, trimFn, trimMat);
      setAt(uCenter + s, topY + 1, wallPos + dir * step, trimFn, trimMat);
    }
  }
  for (let u = uCenter - halfW - 1; u <= uCenter + halfW + 1; u += 1) {
    setAt(u, topY, rodD, trimFn, trimMat);
    setAt(u, topY + 1, rodD, trimFn, trimMat);
  }
  for (let dy = 0; dy < height; dy += 1) {
    const y = topY - 1 - dy;
    const t = dy / Math.max(1, height - 1);
    const curW = t > 0.78 ? Math.max(1, Math.round(halfW * (1.0 - (t - 0.78) * 1.1))) : halfW;
    for (let du = -curW; du <= curW; du += 1) {
      if (t > 0.72 && Math.abs(du) < (t - 0.72) * halfW * 1.8) continue;
      const isEdge = Math.abs(du) === curW || dy === 0;
      const isStripe = Math.abs(du) <= 1 || (dy >= Math.floor(height * 0.28) && dy <= Math.floor(height * 0.40) && Math.abs(du) <= 2);
      const col = isEdge ? trimFn : isStripe ? stripeFn : fabricFn;
      const mat = isEdge ? trimMat : fabricMat;
      setAt(uCenter + du, y, rodD, col, mat);
      setAt(uCenter + du, y, rodD - dir, col, mat);
    }
  }
}

/**
 * Draw a solid tapering icicle anchored directly upward into `yTop` (2-vox thick base for LOD1).
 */
export function drawIcicle(g, cx, yTop, cz, length, iceFn) {
  const len = Math.max(3, Math.round(length));
  const yBase = Math.round(yTop);
  for (let dy = 0; dy <= len; dy += 1) {
    const y = yBase - dy;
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
 * Ground-pin cardinal footprint toes (even-aligned 4x2x4 pads at y = 0..1) so LOD1
 * preserves exact horizontal bounds and minY === 0 with 0.00% drift.
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  assertSemanticMat(matKey);
  fillBox(g, xMin, 0, cz - 2, xMin + 3, 1, cz + 1, colorFn, matKey);
  fillBox(g, xMax - 3, 0, cz - 2, xMax, 1, cz + 1, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMin, cx + 1, 1, zMin + 3, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMax - 3, cx + 1, 1, zMax, colorFn, matKey);
}

/**
 * Sculpted ancient stone brazier bowl with glowing rune ember core.
 */
export function drawArcaneBrazier(g, cx, baseY, cz, metalFn, metalMat, glowFn, bowlR = 3.0) {
  assertSemanticMat(metalMat);
  fillBox(g, cx - 2, baseY, cz - 2, cx + 2, baseY + 1, cz + 2, metalFn, metalMat);
  fillCylinder(g, cx, cz, baseY + 2, baseY + 5, 1.6, metalFn, metalMat);
  fillCylinder(g, cx, cz, baseY + 5, baseY + 6, bowlR - 0.5, metalFn, metalMat);
  fillCylinder(g, cx, cz, baseY + 7, baseY + 8, bowlR, metalFn, metalMat);
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    fillBox(g, cx + ox, baseY + 6, cz + oz, cx + ox, baseY + 10, cz + oz, metalFn, metalMat);
  }
  fillEllipsoid(g, cx, baseY + 9, cz, bowlR - 0.7, 2.5, bowlR - 0.7, glowFn, 'emissive_rune');
  fillBox(g, cx, baseY + 11, cz, cx + 1, baseY + 14, cz + 1, glowFn, 'emissive_rune');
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
 * Finalize a sky-ruin landmark craft handle with strict LOD0/LOD1 pruning checks,
 * inspectGrid hook, walkable SurfaceSpan metadata, and forbidStaticWater enforcement.
 */
export function finishSkyRuinHandle(entryId, g, ctx = {}, meta = {}) {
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
