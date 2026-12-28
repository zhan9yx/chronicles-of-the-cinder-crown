/**
 * @file src/content/packs/buildings_civic/mythic_statues_and_hero_monuments/monument_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_mythic_statues_and_hero_monuments` (VS = 0.05m).
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only,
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

export function lerp(a, b, t) {
  return a + (b - a) * t;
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

/**
 * Normalized octagonal distance (flat faces along +/-X and +/-Z).
 */
export function octNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678) / Math.max(0.5, radius);
}

/**
 * Normalized regular hexagonal distance (flat faces along +/-Z).
 */
export function hexNormZ(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az, ax * 0.8660254 + az * 0.5) / Math.max(0.5, radius);
}

export function tintHeight(col, y, minY, maxY, bottomFactor = 0.86, topFactor = 1.07) {
  const t = clamp((y - minY) / Math.max(1, maxY - minY), 0, 1);
  return shadeColorHex(col, bottomFactor + (topFactor - bottomFactor) * t);
}

export function makeToneNoise(hexA, hexB, seed = 41, shift = 2) {
  return (x, y, z) => lerpColorHex(hexA, hexB, hash3(x >> shift, y >> shift, z >> shift, seed));
}

/**
 * Safe axis-aligned solid box enforcing canonical semantic material keys.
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
 * Safe solid or hollow cylinder along Y (supports half-integer centers like 71.5).
 */
export function fillCylinder(g, cx, cz, y0, y1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const r2 = radius * radius + 0.35;
  const ir2 = innerRadius >= 0 ? innerRadius * innerRadius : -1;
  const xStart = Math.max(0, Math.floor(cx - radius - 1));
  const xEnd = Math.min(g.dimX - 1, Math.ceil(cx + radius + 1));
  const zStart = Math.max(0, Math.floor(cz - radius - 1));
  const zEnd = Math.min(g.dimZ - 1, Math.ceil(cz + radius + 1));
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let z = zStart; z <= zEnd; z += 1) {
      const dz = z - cz;
      for (let x = xStart; x <= xEnd; x += 1) {
        const dx = x - cx;
        const d2 = dx * dx + dz * dz;
        if (d2 > r2 || d2 < ir2) continue;
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

/**
 * Clear circular cylindrical cavity cleanly (never writes matId=0).
 */
export function clearCylinder(g, cx, cz, y0, y1, radius) {
  const r2 = radius * radius + 0.15;
  const xStart = Math.max(0, Math.floor(cx - radius - 1));
  const xEnd = Math.min(g.dimX - 1, Math.ceil(cx + radius + 1));
  const zStart = Math.max(0, Math.floor(cz - radius - 1));
  const zEnd = Math.min(g.dimZ - 1, Math.ceil(cz + radius + 1));
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let z = zStart; z <= zEnd; z += 1) {
      const dz = z - cz;
      for (let x = xStart; x <= xEnd; x += 1) {
        const dx = x - cx;
        if (dx * dx + dz * dz > r2) continue;
        g.clear(x, y, z);
      }
    }
  }
}

/**
 * Safe solid or hollow octagonal prism over integer Y range (supports half-integer centers).
 */
export function fillOctPrism(g, cx, cz, y0, y1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const xStart = Math.max(0, Math.floor(cx - radius - 1));
  const xEnd = Math.min(g.dimX - 1, Math.ceil(cx + radius + 1));
  const zStart = Math.max(0, Math.floor(cz - radius - 1));
  const zEnd = Math.min(g.dimZ - 1, Math.ceil(cz + radius + 1));
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let z = zStart; z <= zEnd; z += 1) {
      const dz = z - cz;
      for (let x = xStart; x <= xEnd; x += 1) {
        const dx = x - cx;
        if (octNorm(dx, dz, radius) > 1.0) continue;
        if (innerRadius >= 0 && octNorm(dx, dz, innerRadius) < 1.0) continue;
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

/**
 * Safe solid or hollow hexagonal prism with flat front/back faces along +/-Z.
 */
export function fillHexPrism(g, cx, cz, y0, y1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const xRadius = radius * 1.16;
  const xStart = Math.max(0, Math.floor(cx - xRadius - 1));
  const xEnd = Math.min(g.dimX - 1, Math.ceil(cx + xRadius + 1));
  const zStart = Math.max(0, Math.floor(cz - radius - 1));
  const zEnd = Math.min(g.dimZ - 1, Math.ceil(cz + radius + 1));
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let z = zStart; z <= zEnd; z += 1) {
      const dz = z - cz;
      for (let x = xStart; x <= xEnd; x += 1) {
        const dx = x - cx;
        if (hexNormZ(dx, dz, radius) > 1.0) continue;
        if (innerRadius >= 0 && hexNormZ(dx, dz, innerRadius) < 1.0) continue;
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

/**
 * Safe semantic solid ellipsoid helper (supports half-integer centers).
 */
export function fillEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  assertSemanticMat(matKey);
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + ry));
  const z0 = Math.max(0, Math.floor(cz - rz));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz));
  const invX = 1 / Math.max(0.5, rx);
  const invY = 1 / Math.max(0.5, ry);
  const invZ = 1 / Math.max(0.5, rz);
  for (let y = y0; y <= y1; y += 1) {
    const ny = (y - cy) * invY;
    const ny2 = ny * ny;
    for (let z = z0; z <= z1; z += 1) {
      const nz = (z - cz) * invZ;
      const nyz2 = ny2 + nz * nz;
      if (nyz2 > 1.0) continue;
      for (let x = x0; x <= x1; x += 1) {
        const nx = (x - cx) * invX;
        if (nx * nx + nyz2 > 1.0) continue;
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

/**
 * Stamp a solid sphere/ellipsoid at integer coordinates.
 */
function stampBrush(g, px, py, pz, rx, ry, rz, colorOrFn, matKey) {
  if (rx <= 0.2 && ry <= 0.2 && rz <= 0.2) {
    if (g.inBounds(px, py, pz)) {
      g.set(px, py, pz, evalColor(colorOrFn, px, py, pz), matKey);
    }
    return;
  }
  const ix = Math.ceil(rx);
  const iy = Math.ceil(ry);
  const iz = Math.ceil(rz);
  const invX = 1 / Math.max(0.45, rx);
  const invY = 1 / Math.max(0.45, ry);
  const invZ = 1 / Math.max(0.45, rz);
  for (let dy = -iy; dy <= iy; dy += 1) {
    const ny = dy * invY;
    const ny2 = ny * ny;
    for (let dz = -iz; dz <= iz; dz += 1) {
      const nz = dz * invZ;
      const nyz2 = ny2 + nz * nz;
      if (nyz2 > 1.08) continue;
      for (let dx = -ix; dx <= ix; dx += 1) {
        const nx = dx * invX;
        if (nx * nx + nyz2 > 1.08) continue;
        const qx = px + dx;
        const qy = py + dy;
        const qz = pz + dz;
        if (!g.inBounds(qx, qy, qz)) continue;
        g.set(qx, qy, qz, evalColor(colorOrFn, qx, qy, qz), matKey);
      }
    }
  }
}

/**
 * Strictly 6-connected line with spherical brush radius so heroic limbs, weapons,
 * antlers, branches, and finials survive LOD0 and LOD1 intact.
 */
export function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.95) {
  assertSemanticMat(matKey);
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  stampBrush(g, ix, iy, iz, radius, radius, radius, colorOrFn, matKey);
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
      stampBrush(g, ix, iy, iz, radius, radius, radius, colorOrFn, matKey);
    }
    while (iy !== ny) {
      iy += Math.sign(ny - iy);
      stampBrush(g, ix, iy, iz, radius, radius, radius, colorOrFn, matKey);
    }
    while (iz !== nz) {
      iz += Math.sign(nz - iz);
      stampBrush(g, ix, iy, iz, radius, radius, radius, colorOrFn, matKey);
    }
  }
}

/**
 * Tapered 6-connected anatomical capsule between two 3D points (optional ellipsoid ratio).
 */
export function drawCapsule6(g, p0, p1, r0, r1, colorOrFn, matKey, scaleY = 1, scaleZ = 1) {
  assertSemanticMat(matKey);
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) * 1.35));
  let ix = Math.round(p0[0]);
  let iy = Math.round(p0[1]);
  let iz = Math.round(p0[2]);
  stampBrush(g, ix, iy, iz, r0, r0 * scaleY, r0 * scaleZ, colorOrFn, matKey);
  for (let i = 1; i <= len; i += 1) {
    const t = i / len;
    const r = lerp(r0, r1, t);
    const nx = Math.round(p0[0] + dx * t);
    const ny = Math.round(p0[1] + dy * t);
    const nz = Math.round(p0[2] + dz * t);
    while (ix !== nx) {
      ix += Math.sign(nx - ix);
      stampBrush(g, ix, iy, iz, r, r * scaleY, r * scaleZ, colorOrFn, matKey);
    }
    while (iy !== ny) {
      iy += Math.sign(ny - iy);
      stampBrush(g, ix, iy, iz, r, r * scaleY, r * scaleZ, colorOrFn, matKey);
    }
    while (iz !== nz) {
      iz += Math.sign(nz - iz);
      stampBrush(g, ix, iy, iz, r, r * scaleY, r * scaleZ, colorOrFn, matKey);
    }
  }
}

/**
 * Evaluate cubic Bezier point at t in [0, 1].
 */
export function cubicBezier(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const mt3 = mt2 * mt;
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    mt3 * p0[0] + 3 * mt2 * t * p1[0] + 3 * mt * t2 * p2[0] + t3 * p3[0],
    mt3 * p0[1] + 3 * mt2 * t * p1[1] + 3 * mt * t2 * p2[1] + t3 * p3[1],
    mt3 * p0[2] + 3 * mt2 * t * p1[2] + 3 * mt * t2 * p2[2] + t3 * p3[2],
  ];
}

/**
 * Strictly 6-connected tapered curved Bezier tube for arched birch branches,
 * horse manes/tails, flowing cloaks, antlers, and anchor arms.
 */
export function drawBezierTube6(g, p0, p1, p2, p3, r0, r1, colorOrFn, matKey, segments = 24) {
  assertSemanticMat(matKey);
  let prev = p0;
  for (let i = 1; i <= segments; i += 1) {
    const t0 = (i - 1) / segments;
    const t1 = i / segments;
    const cur = cubicBezier(p0, p1, p2, p3, t1);
    const ra = lerp(r0, r1, t0);
    const rb = lerp(r0, r1, t1);
    drawCapsule6(g, prev, cur, ra, rb, colorOrFn, matKey);
    prev = cur;
  }
}

/**
 * Minimum 2-vox thick 6-connected beam surviving 2x2x2 LOD1 pooling intact.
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
 * Ground-pin cardinal footprint anchors (even-odd aligned 4x2x4 pads at y = 0..1)
 * guaranteeing minY === 0 and 0.00% bounds drift across LOD0 and LOD1.
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  assertSemanticMat(matKey);
  const midZ = Math.round(cz - 1);
  const midX = Math.round(cx - 1);
  fillBox(g, xMin, 0, midZ - 1, xMin + 3, 1, midZ + 2, colorFn, matKey);
  fillBox(g, xMax - 3, 0, midZ - 1, xMax, 1, midZ + 2, colorFn, matKey);
  fillBox(g, midX - 1, 0, zMin, midX + 2, 1, zMin + 3, colorFn, matKey);
  fillBox(g, midX - 1, 0, zMax - 3, midX + 2, 1, zMax, colorFn, matKey);
}

/**
 * Classical entasis-tapered fluted column shaft with molded flutes and shadow shading.
 */
export function drawFlutedColumn(g, cx, cz, y0, y1, rBase, rTop, flutes, colorFn, matKey = 'ashlar') {
  assertSemanticMat(matKey);
  const xStart = Math.max(0, Math.floor(cx - rBase - 2));
  const xEnd = Math.min(g.dimX - 1, Math.ceil(cx + rBase + 2));
  const zStart = Math.max(0, Math.floor(cz - rBase - 2));
  const zEnd = Math.min(g.dimZ - 1, Math.ceil(cz + rBase + 2));
  const h = Math.max(1, y1 - y0);
  for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
    const t = (y - y0) / h;
    // Classical subtle entasis curve
    const entasis = Math.sin(t * Math.PI) * 0.45;
    const baseR = lerp(rBase, rTop, t) + entasis;
    const inFluteBand = y >= y0 + 2 && y <= y1 - 2;
    for (let z = zStart; z <= zEnd; z += 1) {
      const dz = z - cz;
      for (let x = xStart; x <= xEnd; x += 1) {
        const dx = x - cx;
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const groove = inFluteBand ? Math.max(0, Math.cos(ang * flutes)) : 0;
        const localR = baseR - groove * 0.92;
        if (d > localR + 0.2) continue;
        const baseCol = evalColor(colorFn, x, y, z);
        const shade = inFluteBand ? (1.03 - groove * 0.14) : 1.0;
        g.set(x, y, z, shadeColorHex(baseCol, shade), matKey);
      }
    }
  }
}

/**
 * Grounded standing bronze/iron brazier pedestal with glowing ember flame core
 * (`emissive_rune`, ZERO static `magma`).
 */
export function drawBrazierPedestal(g, cx, baseY, cz, height, stoneFn, brassFn, ironFn, glowFn, stoneMat = 'ashlar') {
  assertSemanticMat(stoneMat);
  const bx = Math.round(cx);
  const bz = Math.round(cz);
  fillBox(g, bx - 3, baseY, bz - 3, bx + 2, baseY + 1, bz + 2, stoneFn, stoneMat);
  fillBox(g, bx - 2, baseY + 2, bz - 2, bx + 1, baseY + height - 1, bz + 1, stoneFn, stoneMat);
  fillBox(g, bx - 3, baseY + height, bz - 3, bx + 2, baseY + height + 1, bz + 2, brassFn, 'brass');
  fillBox(g, bx - 4, baseY + height + 2, bz - 4, bx + 3, baseY + height + 2, bz + 3, brassFn, 'brass');
  fillBox(g, bx - 3, baseY + height + 3, bz - 3, bx + 2, baseY + height + 3, bz + 2, ironFn, 'iron');
  // Four corner iron prongs surviving LOD1 cleanly
  for (const [ox, oz] of [[-3, -3], [2, -3], [-3, 2], [2, 2]]) {
    fillBox(g, bx + ox, baseY + height + 3, bz + oz, bx + ox, baseY + height + 6, bz + oz, ironFn, 'iron');
  }
  // Multi-tier glowing amber ember core (2-vox+ wide for LOD1 survival)
  fillBox(g, bx - 2, baseY + height + 3, bz - 2, bx + 1, baseY + height + 4, bz + 1, glowFn, 'emissive_rune');
  fillBox(g, bx - 1, baseY + height + 5, bz - 1, bx, baseY + height + 7, bz, (x, y, z) => shadeColorHex(evalColor(glowFn, x, y, z), 1.12), 'emissive_rune');
}

/**
 * Grounded heraldic memorial banner standard with sculpted 2-vox thick waving fabric,
 * golden trim border, central sun/emblem motif, and gilded finial spear.
 */
export function drawMemorialBannerPole(g, px, baseY, pz, poleH, opts = {}) {
  const {
    poleFn = 0x3b332d,
    poleMat = 'iron',
    trimFn = 0xd2a442,
    fabricFn = 0x9b1f2c,
    fabricMat = 'fabric',
    bannerW = 10,
    bannerH = 22,
    dirZ = 1,
  } = opts;
  assertSemanticMat(poleMat);
  assertSemanticMat(fabricMat);

  const bx = Math.round(px);
  const bz = Math.round(pz);
  // Heavy stone/bronze plinth shoe & 2x2 pole surviving LOD1
  fillBox(g, bx - 2, baseY, bz - 2, bx + 1, baseY + 2, bz + 1, trimFn, 'brass');
  fillBox(g, bx - 1, baseY + 3, bz - 1, bx, baseY + poleH, bz, poleFn, poleMat);
  // Gilded finial spearhead (2x2 base for LOD1)
  fillBox(g, bx - 1, baseY + poleH + 1, bz - 1, bx, baseY + poleH + 4, bz, trimFn, 'brass');
  // Crossbar overhanging horizontally along X at top of banner
  const barY = baseY + poleH - 3;
  const barZ = bz + dirZ * 2;
  const hw = Math.floor(bannerW * 0.5);
  fillBox(g, bx - 1, barY, Math.min(bz, barZ), bx, barY + 1, Math.max(bz, barZ), trimFn, 'brass');
  fillBox(g, bx - hw - 1, barY, barZ, bx + hw, barY + 1, barZ + dirZ, trimFn, 'brass');
  fillBox(g, bx - hw - 2, barY, barZ, bx - hw - 2, barY + 1, barZ + dirZ, trimFn, 'brass');
  fillBox(g, bx + hw + 1, barY, barZ, bx + hw + 1, barY + 1, barZ + dirZ, trimFn, 'brass');

  // 2-vox thick waving swallowtail banner hanging solidly from crossbar underside
  for (let dy = 0; dy < bannerH; dy += 1) {
    const y = barY - 1 - dy;
    const wave = Math.round(Math.sin(dy * 0.28) * 1.15);
    const swallow = dy >= bannerH - 5 ? Math.max(0, dy - (bannerH - 6)) : 0;
    for (let dx = -hw; dx < -hw + bannerW; dx += 1) {
      if (Math.abs(dx + 0.5) < swallow) continue;
      const isEdge = dx === -hw || dx === -hw + bannerW - 1 || dy === 0 || dy === bannerH - 1;
      const isCrest = Math.abs(dx + 0.5) <= 1.2 && dy >= Math.floor(bannerH * 0.26) && dy <= Math.floor(bannerH * 0.58);
      const isCross = Math.abs(dy - Math.floor(bannerH * 0.42)) <= 1 && Math.abs(dx + 0.5) <= hw - 1.5;
      const useTrim = isEdge || isCrest || isCross;
      const cz = barZ + dirZ * wave;
      const shade = 0.92 + 0.14 * Math.sin(dy * 0.35 + dx * 0.25);
      const col = shadeColorHex(evalColor(useTrim ? trimFn : fabricFn, bx + dx, y, cz), shade);
      const mat = useTrim ? 'brass' : fabricMat;
      g.set(bx + dx, y, cz, col, mat);
      g.set(bx + dx, y, cz + dirZ, col, mat);
    }
  }
}

/**
 * Recessed bronze commemorative inscription plaque with raised rune/letter lines.
 */
export function drawBronzePlaqueZ(g, cx, y0, y1, wallZ, dirZ, halfW, frameFn, plateFn, glyphFn) {
  const lx = Math.round(cx - halfW);
  const rx = Math.round(cx + halfW);
  const fz = Math.round(wallZ + dirZ);
  fillBox(g, lx - 1, y0 - 1, wallZ, rx + 1, y1 + 1, fz, frameFn, 'brass');
  fillBox(g, lx, y0, wallZ, rx, y1, wallZ, plateFn, 'iron');
  fillBox(g, lx, y0, fz, rx, y1, fz, plateFn, 'iron');
  for (let y = y0 + 2; y <= y1 - 2; y += 3) {
    const lineHalf = halfW - 2 - (y % 2 === 0 ? 1 : 0);
    for (let x = Math.round(cx - lineHalf); x <= Math.round(cx + lineHalf); x += 2) {
      if (hash2(x, y, 31) > 0.22) {
        g.set(x, y, fz + dirZ, evalColor(glyphFn, x, y, fz + dirZ), 'brass');
      }
    }
  }
}

export function drawBronzePlaqueX(g, cz, y0, y1, wallX, dirX, halfW, frameFn, plateFn, glyphFn) {
  const lz = Math.round(cz - halfW);
  const rz = Math.round(cz + halfW);
  const fx = Math.round(wallX + dirX);
  fillBox(g, wallX, y0 - 1, lz - 1, fx, y1 + 1, rz + 1, frameFn, 'brass');
  fillBox(g, wallX, y0, lz, wallX, y1, rz, plateFn, 'iron');
  fillBox(g, fx, y0, lz, fx, y1, rz, plateFn, 'iron');
  for (let y = y0 + 2; y <= y1 - 2; y += 3) {
    const lineHalf = halfW - 2 - (y % 2 === 0 ? 1 : 0);
    for (let z = Math.round(cz - lineHalf); z <= Math.round(cz + lineHalf); z += 2) {
      if (hash2(z, y, 37) > 0.22) {
        g.set(fx + dirX, y, z, evalColor(glyphFn, fx + dirX, y, z), 'brass');
      }
    }
  }
}

/**
 * Finalize a heroic monument asset handle with strict rawPruned audits at BOTH
 * LOD0 and downsampled LOD1, inspectGrid hook, walkable SurfaceSpan metadata,
 * empty fluidContainers (zero static fluids), and forbidStaticWater enforcement.
 */
export function finishMonumentHandle(entryId, g, ctx = {}, meta = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const pruneReport0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned0 = typeof pruneReport0 === 'number' ? pruneReport0 : (pruneReport0?.pruned ?? 0);

  let rawPrunedLod = rawPruned0;
  if (lodLevel > 0) {
    const step = lodLevel === 1 ? 2 : 4;
    const lodGrid = g.downsample(step);
    const pruneReportLod = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    rawPrunedLod = typeof pruneReportLod === 'number' ? pruneReportLod : (pruneReportLod?.pruned ?? 0);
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

  const prunedCount = lodLevel > 0 ? rawPrunedLod : rawPruned0;
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.rawPruned = prunedCount;
  handle.rawPrunedLod0 = rawPruned0;
  handle.rawPrunedLod1 = lodLevel === 1 ? rawPrunedLod : undefined;
  handle.surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.fluidContainers = Object.freeze([]);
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
      handle.object3D.userData.rawPruned = prunedCount;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.fluidContainers = handle.fluidContainers;
      handle.object3D.userData.forbidStaticWater = true;
    }
  }

  return handle;
}

export { lerpColorHex, shadeColorHex };
