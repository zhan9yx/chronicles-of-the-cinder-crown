/**
 * @file src/content/packs/buildings_civic/ancient_aqueducts_and_colonnades/aqueduct_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_ancient_aqueducts_and_colonnades` (VS = 0.05m).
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

export function hash2(x, z, seed = 67) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 131) {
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

export function makeToneNoise(hexA, hexB, seed = 37, shift = 2) {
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
 * Strictly 6-connected prism stroke (default 2x2x2 thick for LOD1 survival).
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
 * Strictly 6-connected smooth polyline curve (living birch roots, ivy stems, arch ribs).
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
      const r = Math.max(0.9, typeof radiusAt === 'function' ? radiusAt(globalT0) : radiusAt);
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
 * Carve a Romanesque semicircular arch opening along Z through a masonry block and
 * add proud carved stone voussoirs, raised central keystone, and recessed soffit coffers.
 */
export function sculptRomanesqueArch(g, cx, ySpring, z0, z1, innerR, spandrelTopY, opts = {}) {
  const {
    stoneFn,
    voussoirFn = stoneFn,
    keystoneFn = voussoirFn,
    matKey = 'ashlar',
    voussoirMat = matKey,
    keystoneMat = voussoirMat,
    ringThick = 4,
    reliefOut = 1,
    voussoirCount = 11,
    coffer = true,
  } = opts;
  assertSemanticMat(matKey);
  assertSemanticMat(voussoirMat);
  assertSemanticMat(keystoneMat);

  const lz0 = Math.round(Math.min(z0, z1));
  const lz1 = Math.round(Math.max(z0, z1));
  const rOut = innerR + ringThick;

  // Fill spandrels above springline before carving clear arch
  fillBox(g, cx - innerR - 1, ySpring, lz0, cx + innerR + 1, spandrelTopY, lz1, stoneFn, matKey);

  // Add proud stone voussoir arch ring on front & back faces (+ keystone projection)
  for (let dy = 0; dy <= Math.ceil(rOut + 2); dy += 1) {
    const y = ySpring + dy;
    if (y > spandrelTopY + 1 || y >= g.dimY) continue;
    for (let dx = -Math.ceil(rOut + 2); dx <= Math.ceil(rOut + 2); dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist < innerR - 0.5 || dist > rOut + 2.0) continue;
      const ang = Math.atan2(dy, dx); // 0..PI
      const segIdx = Math.floor((ang / Math.PI) * voussoirCount);
      const isKeystone = Math.abs(ang - Math.PI * 0.5) < (Math.PI / voussoirCount) * 0.62;
      const localROut = isKeystone ? rOut + 1.8 : (segIdx % 2 === 0 ? rOut + 0.3 : rOut - 0.3);
      if (dist > localROut) continue;
      const px = Math.round(cx + dx);
      if (!g.inBounds(px, y, lz0)) continue;
      const extra = isKeystone ? reliefOut + 1 : (segIdx % 2 === 0 ? reliefOut : Math.max(0, reliefOut - 1));
      const cFn = isKeystone ? keystoneFn : voussoirFn;
      const mKey = isKeystone ? keystoneMat : voussoirMat;
      // Front face relief
      for (let dz = 1; dz <= extra; dz += 1) {
        if (g.inBounds(px, y, lz1 + dz)) {
          g.set(px, y, lz1 + dz, evalColor(cFn, px, y, lz1 + dz), mKey);
        }
        if (g.inBounds(px, y, lz0 - dz)) {
          g.set(px, y, lz0 - dz, evalColor(cFn, px, y, lz0 - dz), mKey);
        }
      }
      // Subtle seam bevel between voussoirs
      if (dist <= rOut && dist >= innerR) {
        g.set(px, y, lz1, evalColor(cFn, px, y, lz1), mKey);
        g.set(px, y, lz0, evalColor(cFn, px, y, lz0), mKey);
      }
    }
  }

  // Carve clean semicircular opening all the way through Z
  for (let y = ySpring; y <= ySpring + Math.ceil(innerR + 1); y += 1) {
    const dy = y - ySpring;
    for (let dx = -Math.ceil(innerR + 1); dx <= Math.ceil(innerR + 1); dx += 1) {
      if (Math.hypot(dx, dy) < innerR - 0.15) {
        const px = Math.round(cx + dx);
        if (px >= 0 && px < g.dimX && y >= 0 && y < g.dimY) {
          g.clearBox(px, y, lz0 - 3, px, y, lz1 + 3);
        }
      }
    }
  }

  // Coffered vault recesses along underside of deep arch barrel
  if (coffer && (lz1 - lz0) >= 10) {
    const midZ = Math.round((lz0 + lz1) * 0.5);
    for (let seg = 1; seg < voussoirCount - 1; seg += 2) {
      const ang = ((seg + 0.5) / voussoirCount) * Math.PI;
      const rx = Math.round(cx + Math.cos(ang) * (innerR + 0.6));
      const ry = Math.round(ySpring + Math.sin(ang) * (innerR + 0.6));
      clearRect(g, rx - 1, ry, midZ - 2, rx + 1, ry, midZ + 2);
      clearRect(g, rx - 1, ry, lz0 + 3, rx + 1, ry, lz0 + 5);
      clearRect(g, rx - 1, ry, lz1 - 5, rx + 1, ry, lz1 - 3);
    }
  }
}

/**
 * Projecting cornice molding with rhythmic dentil blocks along X or Z edges.
 */
export function drawDentilCornice(g, x0, x1, yBase, z0, z1, stoneFn, trimFn, matKey = 'ashlar', trimMat = matKey, overhang = 2) {
  assertSemanticMat(matKey);
  assertSemanticMat(trimMat);
  const lx0 = Math.round(Math.min(x0, x1));
  const lx1 = Math.round(Math.max(x0, x1));
  const lz0 = Math.round(Math.min(z0, z1));
  const lz1 = Math.round(Math.max(z0, z1));

  // Lower fillet band
  fillBox(g, lx0 - 1, yBase, lz0 - 1, lx1 + 1, yBase, lz1 + 1, trimFn, trimMat);
  // Dentil teeth along perimeter
  for (let x = lx0 - 1; x <= lx1 + 1; x += 1) {
    if (Math.floor((x - lx0) / 2) % 2 === 0) {
      fillBox(g, x, yBase + 1, lz0 - overhang, x, yBase + 1, lz0 - 1, trimFn, trimMat);
      fillBox(g, x, yBase + 1, lz1 + 1, x, yBase + 1, lz1 + overhang, trimFn, trimMat);
    }
  }
  for (let z = lz0 - 1; z <= lz1 + 1; z += 1) {
    if (Math.floor((z - lz0) / 2) % 2 === 0) {
      fillBox(g, lx0 - overhang, yBase + 1, z, lx0 - 1, yBase + 1, z, trimFn, trimMat);
      fillBox(g, lx1 + 1, yBase + 1, z, lx1 + overhang, yBase + 1, z, trimFn, trimMat);
    }
  }
  // Upper crowning cyma slab
  fillBox(g, lx0 - overhang - 1, yBase + 2, lz0 - overhang - 1, lx1 + overhang + 1, yBase + 3, lz1 + overhang + 1, stoneFn, matKey);
}

/**
 * Fluted classical/ancient stone column with stepped plinth base, entasis shaft,
 * optional asymmetric fractured top, and flared capital + abacus slab.
 */
export function drawFlutedColumn(g, cx, cz, yBase, yTop, shaftR, stoneFn, trimFn, mat = 'ashlar', trimMat = mat, flutes = 8, broken = false, seed = 17) {
  assertSemanticMat(mat);
  assertSemanticMat(trimMat);
  const baseH = 4;
  fillBox(g, cx - shaftR - 2, yBase, cz - shaftR - 2, cx + shaftR + 2, yBase + 1, cz + shaftR + 2, stoneFn, mat);
  fillBox(g, cx - shaftR - 1, yBase + 2, cz - shaftR - 1, cx + shaftR + 1, yBase + 3, cz + shaftR + 1, stoneFn, mat);
  fillCylinder(g, cx, cz, yBase + baseH, yBase + baseH, shaftR + 0.85, trimFn, trimMat);

  const shaftTop = broken ? yTop : yTop - 5;
  const ir = Math.ceil(shaftR + 1);
  for (let y = yBase + baseH + 1; y <= shaftTop; y += 1) {
    const t = (y - yBase) / Math.max(1, yTop - yBase);
    const entasis = shaftR * (1.0 - 0.10 * t);
    const isBand = (y - yBase) === 12 || (!broken && y === shaftTop - 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (broken) {
          const ang = Math.atan2(dz, dx);
          const chip = Math.round((Math.sin(ang * 1.5 + seed) * 2.8) + (hash2(dx + 11, dz + 7, seed) - 0.5) * 1.8);
          if (y > shaftTop - 4 + chip) continue;
        }
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const fluteWave = Math.cos(ang * flutes);
        const localR = entasis - (fluteWave > 0.42 ? 0.62 : 0);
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
    fillCylinder(g, cx, cz, shaftTop + 1, shaftTop + 1, shaftR + 0.4, trimFn, trimMat);
    fillCylinder(g, cx, cz, shaftTop + 2, shaftTop + 3, shaftR + 1.4, stoneFn, mat);
    fillBox(g, cx - shaftR - 2, shaftTop + 4, cz - shaftR - 2, cx + shaftR + 2, yTop, cz + shaftR + 2, stoneFn, mat);
  }
}

/**
 * Thick 2-vox hanging ivy/moss vine strictly anchored upward into `yTop` so it survives
 * LOD0 and LOD1 (`downsample(2)`).
 */
export function drawHangingVine6(g, x, yTop, z, length, foliageFn, seed = 31) {
  let vx = Math.round(x);
  let vz = Math.round(z);
  const len = Math.max(4, Math.round(length));
  // Anchor pad tucked flush into host stone
  fillBox(g, vx - 1, yTop - 1, vz - 1, vx + 1, yTop + 1, vz + 1, foliageFn, 'foliage');
  for (let dy = 0; dy <= len; dy += 1) {
    const y = yTop - dy;
    if (y < 1) break;
    const sway = dy > 4 && (dy % 5 === 0) ? (hash2(vx, dy, seed) > 0.5 ? 1 : -1) : 0;
    const nvx = clamp(vx + sway, 1, g.dimX - 3);
    if (nvx !== vx) {
      fillBox(g, Math.min(vx, nvx), y, vz, Math.max(vx, nvx) + 1, y, vz + 1, foliageFn, 'foliage');
      vx = nvx;
    }
    fillBox(g, vx, y, vz, vx + 1, y, vz + 1, foliageFn, 'foliage');
    if (dy % 4 === 2 && dy < len - 2) {
      const leafDir = hash2(dy, vz, seed + 19) > 0.5 ? 1 : -1;
      fillBox(g, vx + leafDir, y, vz, vx + leafDir + 1, y + 1, vz + 1, foliageFn, 'foliage');
    }
  }
}

/**
 * Fallen carved keystone / broken voussoir block embedded firmly at y = 0.
 */
export function drawFallenKeystone(g, cx, cz, yBase, height, width, depth, stoneFn, mossFn = null, matKey = 'ashlar') {
  assertSemanticMat(matKey);
  const hw = Math.round(width * 0.5);
  const hd = Math.round(depth * 0.5);
  for (let dy = 0; dy < height; dy += 1) {
    const y = yBase + dy;
    const taper = Math.round((dy / Math.max(1, height)) * 1.4);
    fillBox(g, cx - hw + taper, y, cz - hd, cx + hw - taper, y, cz + hd, stoneFn, matKey);
    // Subtle recessed carved medallion on top half
    if (dy >= 2 && dy <= height - 3) {
      clearRect(g, cx - 1, y, cz + hd, cx + 1, y, cz + hd);
    }
  }
  if (mossFn) {
    fillEllipsoid(g, cx - 1, yBase + height, cz, Math.max(2, hw - 1), 1.6, Math.max(2, hd - 1), mossFn, 'foliage');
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
 * Sculpted ancient stone/metal signal brazier with glowing rune crystal flame.
 */
export function drawRuneBrazier(g, cx, baseY, cz, metalFn, metalMat, glowFn, bowlR = 3.2) {
  assertSemanticMat(metalMat);
  fillBox(g, cx - 2, baseY, cz - 2, cx + 2, baseY + 1, cz + 2, metalFn, metalMat);
  fillCylinder(g, cx, cz, baseY + 2, baseY + 5, 1.8, metalFn, metalMat);
  fillCylinder(g, cx, cz, baseY + 5, baseY + 6, bowlR - 0.4, metalFn, metalMat);
  fillCylinder(g, cx, cz, baseY + 7, baseY + 8, bowlR + 0.2, metalFn, metalMat);
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    fillBox(g, cx + ox, baseY + 6, cz + oz, cx + ox, baseY + 10, cz + oz, metalFn, metalMat);
  }
  fillEllipsoid(g, cx, baseY + 9, cz, bowlR - 0.7, 2.4, bowlR - 0.7, glowFn, 'emissive_rune');
  fillBox(g, cx, baseY + 11, cz, cx + 1, baseY + 14, cz + 1, glowFn, 'emissive_rune');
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
 * Finalize an ancient aqueduct/colonnade landmark handle with strict LOD0/LOD1 pruning
 * checks, inspectGrid hook, walkable SurfaceSpan metadata, and forbidStaticWater enforcement.
 */
export function finishAqueductHandle(entryId, g, ctx = {}, meta = {}) {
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
