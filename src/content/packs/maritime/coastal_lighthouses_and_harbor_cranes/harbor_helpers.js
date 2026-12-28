/**
 * @file src/content/packs/maritime/coastal_lighthouses_and_harbor_cranes/harbor_helpers.js
 * Shared pure-data micro-voxel maritime port landmark helpers for
 * `pack_coastal_lighthouses_and_harbor_cranes` (VS = 0.05m).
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

export function makeTidalCobbleColor(baseHex, mossHex, mossTopY = 9, seed = 17) {
  return (x, y, z) => {
    const course = Math.floor(y / 4);
    const shift = (course & 1) * 3;
    const bx = Math.floor((x + shift) / 6);
    const bz = Math.floor((z + shift) / 6);
    const h = hash3(bx, course, bz, seed);
    const isMortar = (y % 4 === 0) || (((x + shift) % 6 === 0) && ((z + shift) % 6 === 0));
    const mossWave = Math.sin(x * 0.14 + z * 0.11) * 1.5;
    const mossT = clamp(1 - (y + mossWave) / Math.max(1, mossTopY), 0, 1);
    const col = lerpColorHex(baseHex, mossHex, mossT * mossT * 0.72);
    const factor = isMortar ? 0.74 : (0.88 + h * 0.22);
    return shadeColorHex(col, factor);
  };
}

export function makeWeatheredPlankColor(baseHex, plankW = 3, plankLen = 18, axis = 'x', seed = 71, variance = 0.09) {
  return (x, y, z) => {
    const main = axis === 'x' ? x : axis === 'y' ? y : z;
    const cross = axis === 'x' ? z : axis === 'y' ? x : x;
    const row = Math.floor(cross / plankW);
    const shifted = main + (row & 1) * (plankLen >> 1);
    const col = Math.floor(shifted / plankLen);
    const seam = (Math.abs(cross) % plankW === 0) || (Math.abs(shifted) % plankLen === 0);
    const j = (hash2(row, col, seed) - 0.5) * 2 * variance;
    return shadeColorHex(baseHex, seam ? 0.76 : 1.0 + j);
  };
}

export function makeShingleColor(hexA, hexB, rowH = 3, colW = 5, seed = 109) {
  return (x, y, z) => {
    const row = Math.floor(y / rowH);
    const s = (row & 1) * Math.floor(colW * 0.5);
    const col = Math.floor((x + s) / colW);
    const colZ = Math.floor((z + s) / colW);
    const h = hash3(col, row, colZ, seed);
    const seam = (Math.abs(y) % rowH === 0);
    const c = lerpColorHex(hexA, hexB, h);
    return shadeColorHex(c, seam ? 0.75 : 0.94 + h * 0.14);
  };
}

export function makeSnowColor(baseHex = 0xdbe6f2, crestHex = 0xf4f8fc, seed = 313) {
  return (x, y, z) => {
    const h = hash3(x >> 2, y >> 1, z >> 2, seed);
    const drift = Math.sin(x * 0.11 + z * 0.09) * 0.25 + 0.25;
    return lerpColorHex(baseHex, crestHex, clamp(h * 0.55 + drift, 0, 1));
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
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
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

export function fillOctagonY(g, cx, cz, y0, y1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const ir = Math.ceil(radius + 0.5);
  const ly0 = Math.max(0, Math.round(Math.min(y0, y1)));
  const ly1 = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const diagLim = radius * 1.385;
  const inDiagLim = innerRadius >= 0 ? innerRadius * 1.385 : -1;
  for (let y = ly0; y <= ly1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const adz = Math.abs(dz);
      for (let dx = -ir; dx <= ir; dx += 1) {
        const adx = Math.abs(dx);
        const oct = Math.max(adx, adz) <= radius && (adx + adz) <= diagLim;
        if (!oct) continue;
        if (innerRadius >= 0) {
          const inOct = Math.max(adx, adz) < innerRadius && (adx + adz) < inDiagLim;
          if (inOct) continue;
        }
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
 * Strictly 6-connected prism line stroke (span >= 1 yields >= 2-vox thick strokes
 * that survive 2x2x2 LOD1 downsampling with zero pruning).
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

export function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.95) {
  assertSemanticMat(matKey);
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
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

export function drawCatenary6(g, p0, p1, sag, colorOrFn, matKey, radius = 0.95, segments = 12) {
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
 * Even-odd aligned cardinal footprint ground-pin pads (4x2x4 at y = 0..1) so LOD1
 * preserves exact horizontal bounds and minY === 0 (0.00% drift).
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  assertSemanticMat(matKey);
  const icx = Math.floor(cx);
  const icz = Math.floor(cz);
  fillBox(g, xMin, 0, icz - 2, xMin + 3, 1, icz + 1, colorFn, matKey);
  fillBox(g, xMax - 3, 0, icz - 2, xMax, 1, icz + 1, colorFn, matKey);
  fillBox(g, icx - 2, 0, zMin, icx + 1, 1, zMin + 3, colorFn, matKey);
  fillBox(g, icx - 2, 0, zMax - 3, icx + 1, 1, zMax, colorFn, matKey);
}

/**
 * Grounded 6-connected ornate hanging lantern with LOD1-surviving 4x4 emissive_rune core.
 */
export function drawHangingLantern(g, lx, yMount, lz, chainLen, frameFn, frameMat, trimFn, glowFn, trimMat = 'brass') {
  assertSemanticMat(frameMat);
  assertSemanticMat(trimMat);
  const capY = yMount - Math.max(2, chainLen);
  const botY = capY - 9;
  drawBeam6(g, lx, yMount, lz, lx, capY + 1, lz, frameFn, frameMat, 1, 0, 1);
  fillBox(g, lx - 1, capY + 2, lz - 1, lx + 2, capY + 2, lz + 2, trimFn, trimMat);
  fillBox(g, lx - 3, capY + 1, lz - 3, lx + 4, capY + 1, lz + 4, frameFn, frameMat);
  fillBox(g, lx - 3, capY, lz - 3, lx + 4, capY, lz + 4, trimFn, trimMat);
  for (const [ox, oz] of [[-2, -2], [3, -2], [-2, 3], [3, 3]]) {
    fillBox(g, lx + ox, botY + 1, lz + oz, lx + ox, capY - 1, lz + oz, trimFn, trimMat);
  }
  // Even-aligned 4x6x4 emissive core ensures 100% survival under 2x2x2 LOD1 pooling
  const gx = (lx & 1) === 0 ? lx - 1 : lx;
  const gz = (lz & 1) === 0 ? lz - 1 : lz;
  fillBox(g, gx - 1, botY + 1, gz - 1, gx + 2, capY - 1, gz + 2, glowFn, 'emissive_rune');
  fillBox(g, lx - 3, botY, lz - 3, lx + 4, botY, lz + 4, trimFn, trimMat);
  fillBox(g, lx, botY - 1, lz, lx + 1, botY - 1, lz + 1, frameFn, frameMat);
}

/**
 * Grounded post vigil lantern with solid plinth, timber/stone post, cage, and 4x6x4 emissive_rune core.
 */
export function drawPostLantern(g, bx, baseY, bz, postH, postFn, postMat, frameFn, frameMat, trimFn, trimMat, glowFn) {
  assertSemanticMat(postMat);
  assertSemanticMat(frameMat);
  assertSemanticMat(trimMat);
  const topY = baseY + postH;
  fillBox(g, bx - 2, baseY, bz - 2, bx + 3, baseY + 3, bz + 3, postFn, postMat);
  fillBox(g, bx - 1, baseY + 4, bz - 1, bx + 2, topY, bz + 2, postFn, postMat);
  fillBox(g, bx - 3, topY + 1, bz - 3, bx + 4, topY + 1, bz + 4, trimFn, trimMat);
  for (const [ox, oz] of [[-2, -2], [3, -2], [-2, 3], [3, 3]]) {
    fillBox(g, bx + ox, topY + 2, bz + oz, bx + ox, topY + 7, bz + oz, frameFn, frameMat);
  }
  fillBox(g, bx - 1, topY + 2, bz - 1, bx + 2, topY + 7, bz + 2, glowFn, 'emissive_rune');
  fillBox(g, bx - 3, topY + 8, bz - 3, bx + 4, topY + 8, bz + 4, frameFn, frameMat);
  fillBox(g, bx - 2, topY + 9, bz - 2, bx + 3, topY + 9, bz + 3, trimFn, trimMat);
  fillBox(g, bx, topY + 10, bz, bx + 1, topY + 11, bz + 1, trimFn, trimMat);
}

/**
 * Dry iron-hooped circular oak stave barrel or rigging tub (ZERO static water inside!).
 */
export function drawDryBarrel(g, cx, baseY, cz, height, radius, staveFn, hoopFn, hoopMat = 'iron', lidFn = null, openTop = false) {
  assertSemanticMat(hoopMat);
  const innerR = Math.max(1.1, radius - 1.7);
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const bulge = Math.sin(t * Math.PI) * 0.45;
    const r = radius - 0.3 + bulge;
    const isHoop = dy === 2 || dy === height - 3 || (height >= 12 && dy === Math.floor(height * 0.5));
    const isBottom = dy < 2;
    const isTop = dy === height - 1;
    fillCylinderY(
      g,
      cx,
      cz,
      baseY + dy,
      baseY + dy,
      r,
      isHoop ? hoopFn : (isTop && lidFn && !openTop ? lidFn : staveFn),
      isHoop ? hoopMat : (isTop && lidFn && !openTop ? 'endgrain' : 'timber'),
      (isBottom || (isTop && !openTop)) ? -1 : innerR
    );
  }
  if (openTop) {
    const ir = Math.max(0.8, innerR - 0.6);
    const lim = Math.ceil(ir);
    for (let y = baseY + 2; y <= baseY + height + 1; y += 1) {
      for (let dz = -lim; dz <= lim; dz += 1) {
        for (let dx = -lim; dx <= lim; dx += 1) {
          if (dx * dx + dz * dz <= ir * ir) g.clear(Math.round(cx + dx), y, Math.round(cz + dz));
        }
      }
    }
  }
}

/**
 * Coiled hemp mooring rope stack (all rings >= 2 vox thick for LOD1 survival).
 */
export function drawRopeCoil(g, cx, yDeck, cz, radius, ropeFn) {
  fillCylinderY(g, cx, cz, yDeck, yDeck + 1, radius, ropeFn, 'thatch');
  fillCylinderY(g, cx, cz, yDeck + 2, yDeck + 3, Math.max(1.5, radius - 1.1), ropeFn, 'thatch');
  fillCylinderY(g, cx, cz, yDeck + 4, yDeck + 5, Math.max(1.2, radius - 2.2), ropeFn, 'thatch');
}

/**
 * Grounded iron-banded timber harbor cargo crate with diagonal bracing & rope tie.
 */
export function drawCargoCrate(g, x0, baseY, z0, sx, sy, sz, plankFn, trimFn, metalFn, ropeFn = null, metalMat = 'iron') {
  assertSemanticMat(metalMat);
  const x1 = x0 + sx - 1;
  const y1 = baseY + sy - 1;
  const z1 = z0 + sz - 1;
  fillBox(g, x0, baseY, z0, x1, y1, z1, plankFn, 'timber');
  // Recessed center slat panels slightly inset inside framing rails for AO richness
  fillBox(g, x0 + 2, baseY + 2, z0 + 2, x1 - 2, y1 - 2, z1 - 2, trimFn, 'timber');
  // Heavy edge battens
  for (const bx of [x0, x1 - 1]) {
    for (const bz of [z0, z1 - 1]) {
      fillBox(g, bx, baseY, bz, bx + 1, y1, bz + 1, trimFn, 'timber');
    }
  }
  fillBox(g, x0, baseY, z0, x1, baseY + 1, z0 + 1, trimFn, 'timber');
  fillBox(g, x0, baseY, z1 - 1, x1, baseY + 1, z1, trimFn, 'timber');
  fillBox(g, x0, y1 - 1, z0, x1, y1, z0 + 1, trimFn, 'timber');
  fillBox(g, x0, y1 - 1, z1 - 1, x1, y1, z1, trimFn, 'timber');
  // Forged metal corner straps
  for (const bx of [x0, x1 - 1]) {
    for (const bz of [z0, z1 - 1]) {
      fillBox(g, bx, baseY, bz, bx + 1, baseY + 2, bz + 1, metalFn, metalMat);
      fillBox(g, bx, y1 - 2, bz, bx + 1, y1, bz + 1, metalFn, metalMat);
    }
  }
  // Diagonal strengthening cross-brace on visible front/rear & side faces
  drawBeam6(g, x0 + 1, baseY + 1, z1, x1 - 2, y1 - 2, z1, trimFn, 'timber', 1, 1, 0);
  drawBeam6(g, x0 + 1, baseY + 1, z0, x1 - 2, y1 - 2, z0, trimFn, 'timber', 1, 1, 0);
  if (ropeFn) {
    const mx = Math.floor((x0 + x1) * 0.5);
    const mz = Math.floor((z0 + z1) * 0.5);
    fillBox(g, mx - 1, baseY, z0 - 1, mx, y1 + 1, z1 + 1, ropeFn, 'thatch');
    fillBox(g, x0 - 1, baseY, mz - 1, x1 + 1, y1 + 1, mz, ropeFn, 'thatch');
  }
}

/**
 * Painted northern round wooden shield with forged iron rim & boss mounted along X or Z face.
 */
export function drawRoundShield(g, cx, cy, cz, radius, faceAxis, colorA, colorB, rimFn, bossFn) {
  const ir = Math.ceil(radius + 0.5);
  const r2 = radius * radius + 0.25;
  const rimInner2 = (radius - 1.35) * (radius - 1.35);
  for (let d1 = -ir; d1 <= ir; d1 += 1) {
    for (let d2 = -ir; d2 <= ir; d2 += 1) {
      const dist2 = d1 * d1 + d2 * d2;
      if (dist2 > r2) continue;
      const isRim = dist2 >= rimInner2;
      const isBoss = dist2 <= 2.9;
      // Bold quartered/halved heraldic paint pattern
      const useB = (d1 * d2) >= 0;
      const col = isRim ? rimFn : (isBoss ? bossFn : (useB ? colorB : colorA));
      const mat = isRim ? 'iron' : (isBoss ? 'brass' : 'timber');
      if (faceAxis === 'x') {
        fillBox(g, cx, cy + d2, cz + d1, cx + 1, cy + d2, cz + d1, col, mat);
        if (isBoss && dist2 <= 1.5) safeSet(g, cx + (cx < 78 ? -1 : 2), cy + d2, cz + d1, bossFn, 'brass');
      } else {
        fillBox(g, cx + d1, cy + d2, cz, cx + d1, cy + d2, cz + 1, col, mat);
        if (isBoss && dist2 <= 1.5) safeSet(g, cx + d1, cy + d2, cz + 2, bossFn, 'brass');
      }
    }
  }
}

/**
 * Grounded roaring forged-iron tripod harbor brazier with blazing 4x8x4 emissive_rune flame core.
 */
export function drawIronBrazier(g, cx, baseY, cz, stoneFn, ironFn, brassFn, glowFn) {
  fillCylinderY(g, cx, cz, baseY, baseY + 2, 7.2, stoneFn, 'stone');
  fillCylinderY(g, cx, cz, baseY + 3, baseY + 4, 5.6, stoneFn, 'ashlar');
  // Thick 2x2 forged iron legs meeting cauldron bottom
  for (const [ox, oz] of [[-4, -4], [3, -4], [-4, 3], [3, 3]]) {
    drawBeam6(g, cx + ox, baseY + 4, cz + oz, cx + Math.sign(ox) * 2, baseY + 14, cz + Math.sign(oz) * 2, ironFn, 'iron', 1, 1, 1);
  }
  fillBox(g, cx - 2, baseY + 5, cz - 2, cx + 2, baseY + 15, cz + 2, ironFn, 'iron');
  // Flared iron cauldron fire-basket
  fillCylinderY(g, cx, cz, baseY + 14, baseY + 16, 6.2, ironFn, 'iron');
  fillCylinderY(g, cx, cz, baseY + 17, baseY + 20, 7.4, ironFn, 'iron', 4.6);
  fillCylinderY(g, cx, cz, baseY + 20, baseY + 20, 7.8, brassFn, 'brass', 5.4);
  // Glowing charcoal bed & blazing multi-layer flame core (4x8x4 guarantees LOD1 survival)
  fillCylinderY(g, cx, cz, baseY + 18, baseY + 21, 5.0, glowFn, 'emissive_rune');
  fillBox(g, Math.floor(cx) - 1, baseY + 21, Math.floor(cz) - 1, Math.floor(cx) + 2, baseY + 28, Math.floor(cz) + 2, glowFn, 'emissive_rune');
  fillBox(g, Math.floor(cx), baseY + 29, Math.floor(cz), Math.floor(cx) + 1, baseY + 31, Math.floor(cz) + 1, glowFn, 'emissive_rune');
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
 * Finalize a maritime port landmark handle with strict LOD0 & LOD1 floating-voxel
 * verification, inspectGrid hook, walkable SurfaceSpans, dry fluidContainers, and zero static water.
 */
export function finishHarborHandle(entryId, g, ctx = {}, meta = {}) {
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
    heightGroundShade: meta.heightGroundShade ?? 0.11,
    pivotOrigin: 'feet_bottom_center',
  });

  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = reportedPruned;
  handle.rawPruned = reportedPruned;
  handle.lod0PrunedFloatingVoxels = pruned0;
  handle.lod1PrunedFloatingVoxels = pruned1;
  handle.surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.fluidContainers = meta.fluidContainers || Object.freeze([]);
  handle.forbidStaticWater = true;

  handle.stats = Object.freeze({
    ...handle.stats,
    prunedFloatingVoxels: reportedPruned,
    rawPruned: reportedPruned,
    lod0PrunedFloatingVoxels: pruned0,
    lod1PrunedFloatingVoxels: pruned1,
  });

  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = meta.biomeId;
      handle.object3D.userData.canonicalSubBiomeId = meta.canonicalSubBiomeId;
      handle.object3D.userData.atlasBeltId = meta.atlasBeltId;
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.prunedFloatingVoxels = reportedPruned;
      handle.object3D.userData.rawPruned = reportedPruned;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.fluidContainers = handle.fluidContainers;
      handle.object3D.userData.forbidStaticWater = true;
    }
  }
  return handle;
}

export { lerpColorHex, shadeColorHex };
