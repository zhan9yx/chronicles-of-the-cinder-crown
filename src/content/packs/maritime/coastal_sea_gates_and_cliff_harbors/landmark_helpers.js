/**
 * @file src/content/packs/maritime/coastal_sea_gates_and_cliff_harbors/landmark_helpers.js
 * Shared pure-data micro-voxel coastal architecture, masonry, arch, lantern,
 * flag, crane, barrel, amphora, bollard, chain, and handle-finalization helpers
 * for `pack_coastal_sea_gates_and_cliff_harbors` (VS = 0.0625m).
 *
 * Strict hygiene: zero three imports, zero smooth primitives, canonical semantic
 * materials only, zero static fluids, zero fallback matte, zero spaced middots,
 * zero Unicode emoji.
 */

import {
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const VOXEL_SIZE_METERS = 0.0625;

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

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function hash2(a, b, seed = 43) {
  let h = (
    Math.imul(a | 0, 374761393) ^
    Math.imul(b | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(a, b, c, seed = 97) {
  let h = (
    Math.imul(a | 0, 374761393) +
    Math.imul(b | 0, 668265263) +
    Math.imul(c | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function evalColor(colorOrFn, x, y, z) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
}

export function makeMottledColor(hexA, hexB, seed = 31, shift = 2) {
  return (x, y, z) => lerpColorHex(hexA, hexB, hash3(x >> shift, y >> shift, z >> shift, seed));
}

export function makeWeatheredAshlarColor(baseHex, dampHex, dampTopY = 10, courseH = 5, blockW = 12, seed = 19) {
  return (x, y, z) => {
    const course = Math.floor(y / courseH);
    const sx = x + (course & 1) * (blockW >> 1);
    const sz = z + (course & 1) * (blockW >> 1);
    const bHash = hash3(Math.floor(sx / blockW), course, Math.floor(sz / blockW), seed);
    const isMortar = (y % courseH === 0);
    const dampT = clamp(1 - y / Math.max(1, dampTopY), 0, 1);
    const col = lerpColorHex(baseHex, dampHex, dampT * dampT * 0.78);
    const jitter = isMortar ? 0.76 : (0.91 + bHash * 0.16);
    return shadeColorHex(col, jitter);
  };
}

export function makePlankColor(hexBase, plankW = 3, plankLen = 18, axis = 'z', seed = 71, variance = 0.08) {
  return (x, y, z) => {
    const primary = axis === 'x' ? x : axis === 'y' ? y : z;
    const cross = axis === 'x' ? z : axis === 'y' ? x : x;
    const row = Math.floor(cross / plankW);
    const shifted = primary + (row & 1) * (plankLen >> 1);
    const col = Math.floor(shifted / plankLen);
    const seam = (Math.abs(cross) % plankW === 0) || (Math.abs(shifted) % plankLen === 0);
    const j = (hash2(row, col, seed) - 0.5) * 2 * variance;
    return shadeColorHex(hexBase, seam ? 0.78 : 1.0 + j);
  };
}

export function safeSet(g, x, y, z, colorOrFn, matKey) {
  assertSemanticMat(matKey);
  const px = Math.round(x);
  const py = Math.round(y);
  const pz = Math.round(z);
  if (!g.inBounds(px, py, pz)) return;
  g.set(px, py, pz, evalColor(colorOrFn, px, py, pz), matKey);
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

export function clearBoxSafe(g, x0, y0, z0, x1, y1, z1) {
  const lx0 = Math.max(0, Math.round(Math.min(x0, x1)));
  const lx1 = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ly0 = Math.max(0, Math.round(Math.min(y0, y1)));
  const ly1 = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const lz0 = Math.max(0, Math.round(Math.min(z0, z1)));
  const lz1 = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  g.clearBox(lx0, ly0, lz0, lx1, ly1, lz1);
}

export function fillCylinderY(g, cx, cz, y0, y1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const r2 = radius * radius + 0.35;
  const ir2 = innerRadius >= 0 ? innerRadius * innerRadius : -1;
  const ir = Math.ceil(radius + 0.5);
  const ly0 = Math.max(0, Math.round(Math.min(y0, y1)));
  const ly1 = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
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

export function fillCylinderX(g, cy, cz, x0, x1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const r2 = radius * radius + 0.35;
  const ir2 = innerRadius >= 0 ? innerRadius * innerRadius : -1;
  const ir = Math.ceil(radius + 0.5);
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

export function fillCylinderZ(g, cx, cy, z0, z1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const r2 = radius * radius + 0.35;
  const ir2 = innerRadius >= 0 ? innerRadius * innerRadius : -1;
  const ir = Math.ceil(radius + 0.5);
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

export function fillEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  assertSemanticMat(matKey);
  const irx = Math.ceil(rx + 0.5);
  const iry = Math.ceil(ry + 0.5);
  const irz = Math.ceil(rz + 0.5);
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
 * Strictly 6-connected line with spherical brush (radius >= 0.9 survives LOD1 cleanly).
 */
export function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.95) {
  assertSemanticMat(matKey);
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0.15) {
      if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalColor(colorOrFn, px, py, pz), matKey);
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

export function drawTaperedBeam6(g, p0, p1, r0, r1, colorOrFn, matKey) {
  assertSemanticMat(matKey);
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 1.8));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const r = r0 + (r1 - r0) * t;
    const cur = [
      Math.round(p0[0] + dx * t),
      Math.round(p0[1] + dy * t),
      Math.round(p0[2] + dz * t),
    ];
    if (prev) {
      drawLine6(g, prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], colorOrFn, matKey, Math.max(0.9, r));
    } else {
      drawLine6(g, cur[0], cur[1], cur[2], cur[0], cur[1], cur[2], colorOrFn, matKey, Math.max(0.9, r));
    }
    prev = cur;
  }
}

export function drawCatenary6(g, p0, p1, sag, colorOrFn, matKey, radius = 0.95, segments = 14) {
  assertSemanticMat(matKey);
  let prev = p0;
  for (let i = 1; i <= segments; i += 1) {
    const t = i / segments;
    const dip = 4 * sag * t * (1 - t);
    const cur = [
      p0[0] + (p1[0] - p0[0]) * t,
      p0[1] + (p1[1] - p0[1]) * t - dip,
      p0[2] + (p1[2] - p0[2]) * t,
    ];
    drawLine6(g, prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], colorOrFn, matKey, radius);
    prev = cur;
  }
}

/**
 * Carve a clean arched corridor along Z from z0..z1 with vertical piers up to ySpring
 * and semicircular arch rising by archRise above ySpring (min floor yFloor stays intact).
 */
export function carveArchPassageZ(g, cx, yFloor, ySpring, archHalfW, archRise, z0, z1) {
  for (let z = Math.max(0, Math.round(z0)); z <= Math.min(g.dimZ - 1, Math.round(z1)); z += 1) {
    for (let dx = -archHalfW; dx <= archHalfW; dx += 1) {
      const px = Math.round(cx + dx);
      if (px < 0 || px >= g.dimX) continue;
      const nx = dx / Math.max(1, archHalfW);
      const topY = ySpring + Math.round(archRise * Math.sqrt(Math.max(0, 1 - nx * nx)));
      for (let y = Math.max(0, Math.round(yFloor)); y <= Math.min(g.dimY - 1, topY); y += 1) {
        g.clear(px, y, z);
      }
    }
  }
}

/**
 * Carve a clean arched corridor along X from x0..x1.
 */
export function carveArchPassageX(g, cz, yFloor, ySpring, archHalfW, archRise, x0, x1) {
  for (let x = Math.max(0, Math.round(x0)); x <= Math.min(g.dimX - 1, Math.round(x1)); x += 1) {
    for (let dz = -archHalfW; dz <= archHalfW; dz += 1) {
      const pz = Math.round(cz + dz);
      if (pz < 0 || pz >= g.dimZ) continue;
      const nz = dz / Math.max(1, archHalfW);
      const topY = ySpring + Math.round(archRise * Math.sqrt(Math.max(0, 1 - nz * nz)));
      for (let y = Math.max(0, Math.round(yFloor)); y <= Math.min(g.dimY - 1, topY); y += 1) {
        g.clear(x, y, pz);
      }
    }
  }
}

/**
 * Stamp protruding sculpted arch voussoir stones & prominent keystone along face at z.
 */
export function buildArchVoussoirsZ(g, cx, ySpring, archHalfW, archRise, z0, z1, thickness, stoneA, stoneB, matKey = 'ashlar', keystoneFn = null) {
  const segs = 13;
  for (let i = 0; i <= segs; i += 1) {
    const a = (i / segs) * Math.PI;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const isKey = i === Math.floor(segs / 2);
    const thick = isKey ? thickness + 2 : thickness;
    const colFn = isKey && keystoneFn ? keystoneFn : (i % 2 === 0 ? stoneA : stoneB);
    for (let t = 0; t <= thick; t += 0.7) {
      const px = Math.round(cx + ux * (archHalfW + t));
      const py = Math.round(ySpring + uy * (archRise + t));
      const padZ0 = isKey ? z0 - 1 : z0;
      const padZ1 = isKey ? z1 + 1 : z1;
      fillBox(g, px - 1, py - 1, padZ0, px + 1, py + 1, padZ1, colFn, matKey);
    }
  }
}

/**
 * Ornate grounded/hanging beacon or lantern with unobstructed emissive_rune core.
 */
export function buildLanternCage(g, cx, yBase, cz, opts = {}) {
  const coreH = opts.coreH ?? 5;
  const rOuter = opts.radius ?? 3;
  const brassFn = opts.brassFn;
  const ironFn = opts.ironFn;
  const glassFn = opts.glassFn;
  const glowFn = opts.glowFn;
  const hasGlass = Boolean(glassFn);
  const frameMat = opts.frameMat || 'iron';

  fillBox(g, cx - rOuter, yBase, cz - rOuter, cx + rOuter, yBase + 1, cz + rOuter, brassFn, 'brass');
  const yCore0 = yBase + 2;
  const yCore1 = yBase + 1 + coreH;
  const rCore = Math.max(1, rOuter - 2);
  fillBox(g, cx - rCore, yCore0, cz - rCore, cx + rCore, yCore1, cz + rCore, glowFn, 'emissive_rune');

  // Four corner cage ribs touching bottom plate & cap
  for (const [ox, oz] of [[-rOuter, -rOuter], [rOuter, -rOuter], [-rOuter, rOuter], [rOuter, rOuter]]) {
    fillBox(g, cx + ox, yBase + 1, cz + oz, cx + ox, yCore1 + 1, cz + oz, ironFn, frameMat);
  }
  if (hasGlass) {
    for (const [ox, oz] of [[-rOuter + 1, 0], [rOuter - 1, 0], [0, -rOuter + 1], [0, rOuter - 1]]) {
      const gx = cx + ox;
      const gz = cz + oz;
      if (ox !== 0) {
        fillBox(g, gx, yCore0, cz - 1, gx, yCore1, cz + 1, glassFn, 'glass');
      } else {
        fillBox(g, cx - 1, yCore0, gz, cx + 1, yCore1, gz, glassFn, 'glass');
      }
    }
  }
  // Stepped cap & finial
  fillBox(g, cx - rOuter - 1, yCore1 + 1, cz - rOuter - 1, cx + rOuter + 1, yCore1 + 2, cz + rOuter + 1, brassFn, 'brass');
  fillBox(g, cx - rOuter + 1, yCore1 + 3, cz - rOuter + 1, cx + rOuter - 1, yCore1 + 4, cz + rOuter - 1, ironFn, frameMat);
  fillBox(g, cx, yCore1 + 5, cz, cx + 1, yCore1 + 6, cz + 1, brassFn, 'brass');
}

/**
 * Heavy dockside mooring bollard with optional coiled hemp line.
 */
export function buildMooringBollard(g, cx, yBase, cz, height, radius, bodyFn, bodyMat, capFn, capMat, ropeFn = null) {
  fillBox(g, cx - radius - 1, yBase, cz - radius - 1, cx + radius + 1, yBase + 1, cz + radius + 1, bodyFn, bodyMat);
  fillCylinderY(g, cx, cz, yBase + 1, yBase + height - 2, radius, bodyFn, bodyMat);
  fillCylinderY(g, cx, cz, yBase + height - 2, yBase + height, radius + 0.85, capFn, capMat);
  if (ropeFn) {
    fillCylinderY(g, cx, cz, yBase + 2, yBase + 4, radius + 0.65, ropeFn, 'thatch', Math.max(0.5, radius - 0.3));
    fillCylinderY(g, cx, cz, yBase, yBase + 1, radius + 2.2, ropeFn, 'thatch', radius + 0.6);
  }
}

/**
 * Empty staved wooden barrel (zero fluid voxels!).
 */
export function buildDryBarrel(g, cx, y0, cz, height, radius, timberFn, ironFn) {
  fillCylinderY(g, cx, cz, y0, y0 + 1, Math.max(1.2, radius - 0.5), timberFn, 'timber');
  fillCylinderY(g, cx, cz, y0 + 2, y0 + height - 2, radius, timberFn, 'timber');
  fillCylinderY(g, cx, cz, y0 + height - 1, y0 + height, Math.max(1.2, radius - 0.5), timberFn, 'timber');
  fillCylinderY(g, cx, cz, y0 + 1, y0 + 1, radius + 0.15, ironFn, 'iron', Math.max(0.5, radius - 0.65));
  fillCylinderY(g, cx, cz, y0 + height - 2, y0 + height - 2, radius + 0.15, ironFn, 'iron', Math.max(0.5, radius - 0.65));
}

/**
 * Stacked trade crate with corner iron straps.
 */
export function buildCargoCrate(g, x0, y0, z0, w, h, d, timberFn, ironFn) {
  fillBox(g, x0, y0, z0, x0 + w, y0 + h, z0 + d, timberFn, 'timber');
  fillBox(g, x0, y0, z0, x0 + w, y0 + 1, z0 + d, ironFn, 'iron');
  fillBox(g, x0, y0 + h - 1, z0, x0 + w, y0 + h, z0 + d, ironFn, 'iron');
  for (const cx of [x0, x0 + w]) {
    for (const cz of [z0, z0 + d]) {
      fillBox(g, cx, y0, cz, cx, y0 + h, cz, ironFn, 'iron');
    }
  }
}

/**
 * Coiled hemp hawser rope stack.
 */
export function buildRopeCoil(g, cx, yDeck, cz, radius, ropeFn) {
  fillCylinderY(g, cx, cz, yDeck, yDeck + 1, radius, ropeFn, 'thatch');
  fillCylinderY(g, cx, cz, yDeck + 2, yDeck + 3, Math.max(1.4, radius - 1.1), ropeFn, 'thatch');
  fillCylinderY(g, cx, cz, yDeck + 4, yDeck + 4, Math.max(0.9, radius - 2.2), ropeFn, 'thatch');
}

/**
 * Tall glazed ceramic spice amphora (zero fluid voxels!).
 */
export function buildSpiceAmphora(g, cx, yBase, cz, bodyFn, trimFn, matKey = 'glaze') {
  fillCylinderY(g, cx, cz, yBase, yBase + 1, 1.8, bodyFn, matKey);
  fillCylinderY(g, cx, cz, yBase + 2, yBase + 5, 2.7, bodyFn, matKey);
  fillCylinderY(g, cx, cz, yBase + 4, yBase + 4, 2.85, trimFn, matKey);
  fillCylinderY(g, cx, cz, yBase + 6, yBase + 7, 2.1, bodyFn, matKey);
  fillCylinderY(g, cx, cz, yBase + 8, yBase + 9, 1.3, bodyFn, matKey);
  fillCylinderY(g, cx, cz, yBase + 10, yBase + 10, 1.8, trimFn, matKey);
  // Twin side loop handles
  for (const side of [-1, 1]) {
    drawLine6(g, cx + side * 2, yBase + 6, cz, cx + side * 3, yBase + 7, cz, trimFn, matKey, 0.7);
    drawLine6(g, cx + side * 3, yBase + 7, cz, cx + side * 2, yBase + 9, cz, trimFn, matKey, 0.7);
  }
}

/**
 * 2-voxel-thick waving swallowtail flag attached solidly to pole at (px, yTop..yTop-h, pz).
 * Survives LOD1 with zero pruning.
 */
export function buildSwallowtailFlag(g, px, yTop, pz, length, height, dirX, mainFn, trimFn, mainMat = 'fabric', trimMat = 'silk') {
  for (let i = 0; i <= length; i += 1) {
    const t = i / Math.max(1, length);
    const waveZ = Math.round(Math.sin(t * Math.PI * 2.2) * 1.4);
    const droopY = Math.round(t * 2.0);
    const notch = t > 0.68 ? Math.round(((t - 0.68) / 0.32) * (height * 0.42)) : 0;
    const x = px + dirX * i;
    const z0 = pz + waveZ;
    for (let dy = 0; dy <= height; dy += 1) {
      const distFromMid = Math.abs(dy - height * 0.5);
      if (t > 0.68 && distFromMid < notch) continue;
      const isTrim = dy <= 1 || dy >= height - 1 || (i >= 4 && i <= 6);
      const colFn = isTrim ? trimFn : mainFn;
      const mKey = isTrim ? trimMat : mainMat;
      fillBox(g, x, yTop - dy - droopY, z0, x, yTop - dy - droopY, z0 + 1, colFn, mKey);
    }
  }
}

/**
 * Measure exact occupied bounding box inside a VoxelCraftGrid.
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
 * Finalize a coastal maritime landmark handle with strict LOD0 & LOD1 floating-voxel checks,
 * inspectGrid hook, walkable SurfaceSpans, and zero static fluids enforcement.
 */
export function finishLandmarkHandle(entryId, g, ctx = {}, meta = {}) {
  const lodLevel = Number.isInteger(ctx?.lodLevel)
    ? Math.max(0, Math.min(2, ctx.lodLevel))
    : (Number.isInteger(ctx?.lod) ? Math.max(0, Math.min(2, ctx.lod)) : 0);

  const prune0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const pruned0 = typeof prune0 === 'number' ? prune0 : (prune0?.pruned ?? 0);

  const lod1Prune = g.downsample(2).pruneFloatingVoxels({ policy: 'ground' });
  const pruned1 = typeof lod1Prune === 'number' ? lod1Prune : (lod1Prune?.pruned ?? 0);

  let reportedPruned = pruned0;
  if (lodLevel > 0) {
    const step = lodLevel === 1 ? 2 : 4;
    if (step === 2) {
      reportedPruned = pruned1;
    } else {
      const lodP = g.downsample(step).pruneFloatingVoxels({ policy: 'ground' });
      reportedPruned = typeof lodP === 'number' ? lodP : (lodP?.pruned ?? 0);
    }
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
  handle.prunedFloatingVoxels = reportedPruned;
  handle.lod0PrunedFloatingVoxels = pruned0;
  handle.lod1PrunedFloatingVoxels = pruned1;
  handle.surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.fluidContainers = Object.freeze([]);
  handle.forbidStaticWater = true;

  handle.stats = Object.freeze({
    ...handle.stats,
    prunedFloatingVoxels: reportedPruned,
    lod0PrunedFloatingVoxels: pruned0,
    lod1PrunedFloatingVoxels: pruned1,
  });

  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = meta.biomeId;
      handle.object3D.userData.atlasBeltId = meta.atlasBeltId;
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.prunedFloatingVoxels = reportedPruned;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.fluidContainers = Object.freeze([]);
      handle.object3D.userData.forbidStaticWater = true;
    }
  }
  return handle;
}
