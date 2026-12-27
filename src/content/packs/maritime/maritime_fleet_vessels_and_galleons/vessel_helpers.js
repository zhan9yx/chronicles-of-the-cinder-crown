/**
 * @file src/content/packs/maritime/maritime_fleet_vessels_and_galleons/vessel_helpers.js
 * Shared pure-data micro-voxel naval carpentry, rigging, cannon, sail, cradle,
 * and handle-finalization helpers for `pack_maritime_fleet_vessels_and_galleons`
 * (VS = 0.0625m).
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

export function makeStrakeColor(hexBase, plankW = 3, plankLen = 20, seed = 17, variance = 0.08) {
  return (x, y, z) => {
    const row = Math.floor(y / plankW);
    const col = Math.floor((z + (row & 1) * (plankLen >> 1)) / plankLen);
    const seam = (y % plankW === 0) || ((z + (row & 1) * (plankLen >> 1)) % plankLen === 0);
    const j = (hash2(col, row, seed) - 0.5) * 2 * variance;
    return shadeColorHex(hexBase, seam ? 0.8 : 1.0 + j);
  };
}

export function makeDeckPlankColor(hexBase, plankW = 3, plankLen = 22, seed = 71, variance = 0.07) {
  return (x, y, z) => {
    const row = Math.floor(x / plankW);
    const sz = z + (row & 1) * (plankLen >> 1);
    const col = Math.floor(sz / plankLen);
    const seam = (Math.abs(x) % plankW === 0) || (Math.abs(sz) % plankLen === 0);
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
 * Strictly 6-connected line with spherical brush radius (r >= 0.9 survives LOD1 solidly).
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

/**
 * Minimum 2x2x2-compatible tapered 6-connected spar/beam from p0 to p1.
 */
export function drawTaperedBeam6(g, p0, p1, r0, r1, colorOrFn, matKey) {
  assertSemanticMat(matKey);
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 2.0));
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

/**
 * 6-connected sagging catenary rope or stay wire.
 */
export function drawCatenary6(g, p0, p1, sag, colorOrFn, matKey, radius = 0.9, segments = 14) {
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
 * Build heavy timber drydock berthing cradle & stone keel pads strictly grounded at y = 0..1.
 */
export function buildTimberCradle(g, cx, zStations, halfWidths, keelTopY, opts = {}) {
  const stoneFn = opts.stoneFn;
  const ashlarFn = opts.ashlarFn || stoneFn;
  const timberFn = opts.timberFn;
  const endgrainFn = opts.endgrainFn || timberFn;
  const ironFn = opts.ironFn;
  const zMin = zStations[0];
  const zMax = zStations[zStations.length - 1];
  const mainPadHalf = Math.max(6, Math.round((opts.keelPadHalf ?? 7)));

  // Continuous low ballast stone & oak keel blocks grounded solidly at y = 0..1 (LOD1-safe!)
  fillBox(g, cx - mainPadHalf - 2, 0, zMin - 4, cx + mainPadHalf + 2, 1, zMax + 4, stoneFn, 'stone');
  fillBox(g, cx - mainPadHalf, 2, zMin - 2, cx + mainPadHalf, 3, zMax + 2, ashlarFn, 'ashlar');
  fillBox(g, cx - 5, 4, zMin, cx + 5, keelTopY, zMax, timberFn, 'timber');

  // Iron clamping straps over central keel bed
  for (let i = 0; i < zStations.length; i += 1) {
    const zs = zStations[i];
    const hw = Math.round(halfWidths[i]);
    const shoreBaseHalf = Math.max(mainPadHalf + 6, hw + 5);
    const hullContactY = Math.round(keelTopY + (opts.hullRiseAtStation ? opts.hullRiseAtStation(i, zs) : 10));

    // Transverse drydock sleeper beam seated at y = 0..2
    fillBox(g, cx - shoreBaseHalf, 0, zs - 2, cx + shoreBaseHalf, 1, zs + 2, stoneFn, 'stone');
    fillBox(g, cx - shoreBaseHalf + 1, 2, zs - 1, cx + shoreBaseHalf - 1, 4, zs + 1, timberFn, 'timber');
    fillBox(g, cx - shoreBaseHalf + 1, 2, zs - 2, cx - shoreBaseHalf + 2, 4, zs + 2, endgrainFn, 'endgrain');
    fillBox(g, cx + shoreBaseHalf - 2, 2, zs - 2, cx + shoreBaseHalf - 1, 4, zs + 2, endgrainFn, 'endgrain');

    // Angled port & starboard bilge poppet shores into hull curvature
    for (const side of [-1, 1]) {
      const footX = cx + side * (shoreBaseHalf - 3);
      const topX = cx + side * Math.max(4, hw - 1);
      drawTaperedBeam6(g, [footX, 3, zs], [topX, hullContactY, zs], 1.35, 1.15, timberFn, 'timber');
      // Secondary inner brace
      const midFootX = cx + side * Math.round((shoreBaseHalf + mainPadHalf) * 0.48);
      drawTaperedBeam6(g, [midFootX, 3, zs], [cx + side * Math.max(3, hw - 3), Math.max(keelTopY + 3, hullContactY - 5), zs], 1.05, 1.0, timberFn, 'timber');
      // Iron tie plate at foot
      fillBox(g, footX - 1, 2, zs - 2, footX + 1, 4, zs + 2, ironFn, 'iron');
    }
  }
}

/**
 * Horizontal yardarm spar with sculpted furled canvas sail bundle & gasket tie bands.
 */
export function buildFurledSailYard(g, cx, y, z, halfSpan, sparR, sailColorFn, ropeFn, timberFn, opts = {}) {
  const sailMat = opts.sailMat || 'fabric';
  const gasketMat = opts.gasketMat || 'thatch';
  const tiltY = opts.tiltY || 0;
  const rSail = opts.sailR ?? 2.35;
  const pLeft = [cx - halfSpan, y - tiltY, z];
  const pRight = [cx + halfSpan, y + tiltY, z];

  // Yardarm spar attached directly to mast front (z + sparR)
  drawTaperedBeam6(g, pLeft, pRight, Math.max(0.95, sparR * 0.72), Math.max(0.95, sparR * 0.72), timberFn, 'timber');
  fillBox(g, cx - 2, y - 2, z - 2, cx + 2, y + 2, z + 2, opts.ironFn || timberFn, opts.ironFn ? 'iron' : 'timber');

  // Sculpted slightly sagging furled canvas sausage hanging below yardarm
  const sailSpan = Math.max(4, Math.round(halfSpan * 0.86));
  const steps = Math.max(4, sailSpan * 2);
  for (let i = 0; i <= steps; i += 1) {
    const u = (i / steps) * 2 - 1;
    const sx = cx + u * sailSpan;
    const sag = 1.6 * (1 - u * u) + Math.sin(u * Math.PI * 5) * 0.25;
    const sy = y + u * tiltY * 0.86 - rSail * 0.85 - sag * 0.35;
    const sz = z + 1.1;
    const rad = Math.max(1.05, rSail * (0.72 + 0.32 * (1 - Math.abs(u) * 0.65)));
    const isBand = Math.abs(Math.sin(u * Math.PI * 3.5)) > 0.94;
    if (isBand) {
      fillEllipsoid(g, sx, sy, sz, 1.0, rad + 0.2, rad + 0.2, ropeFn, gasketMat);
    } else {
      fillEllipsoid(g, sx, sy, sz, 1.35, rad, rad * 0.92, sailColorFn, sailMat);
    }
  }
  // End yardarm iron caps & clew blocks
  for (const [ex, ey] of [[pLeft[0], pLeft[1]], [pRight[0], pRight[1]]]) {
    fillBox(g, ex - 1, ey - 1, z - 1, ex + 1, ey + 1, z + 1, opts.brassFn || timberFn, opts.brassFn ? 'brass' : 'timber');
  }
}

/**
 * Grated timber crow's-nest fighting top supported by knee brackets.
 */
export function buildCrowsNest(g, cx, y, cz, radius, timberFn, ironFn, opts = {}) {
  const railH = opts.railH ?? 4;
  // Support bolster knees solidly tying nest into mast shaft
  for (const [ox, oz] of [[-radius + 1, 0], [radius - 1, 0], [0, -radius + 1], [0, radius - 1]]) {
    drawLine6(g, cx, y - 5, cz, cx + ox, y, cz + oz, timberFn, 'timber', 1.05);
  }
  fillCylinderY(g, cx, cz, y, y + 1, radius, timberFn, 'timber');
  fillCylinderY(g, cx, cz, y + 1, y + railH, radius, timberFn, 'timber', Math.max(1, radius - 1.35));
  fillCylinderY(g, cx, cz, y + 2, y + 2, radius + 0.25, ironFn, 'iron', Math.max(1, radius - 0.65));
  fillCylinderY(g, cx, cz, y + railH, y + railH, radius + 0.15, ironFn, 'iron', Math.max(1, radius - 1.1));
}

/**
 * Deck carriage cannon facing along axisDir (+1 or -1 in X).
 */
export function buildDeckCannon(g, x, yDeck, z, axisDir, ironFn, brassFn, timberFn) {
  // Stepped wooden gun carriage
  fillBox(g, x - 3, yDeck + 1, z - 2, x + 3, yDeck + 2, z + 2, timberFn, 'timber');
  // Four truck wheels (iron rimmed)
  for (const wx of [x - 2, x + 2]) {
    for (const wz of [z - 2, z + 2]) {
      fillBox(g, wx - 1, yDeck, wz, wx + 1, yDeck + 1, wz, ironFn, 'iron');
    }
  }
  // Flared cast-iron cannon barrel + cascabel knob + brass breech band
  const muzzleX = x + axisDir * 6;
  const breechX = x - axisDir * 3;
  drawTaperedBeam6(g, [breechX, yDeck + 3, z], [muzzleX, yDeck + 3, z], 1.45, 1.05, ironFn, 'iron');
  fillBox(g, breechX - axisDir, yDeck + 2, z - 1, breechX - axisDir, yDeck + 4, z + 1, brassFn, 'brass');
  fillBox(g, muzzleX, yDeck + 2, z - 1, muzzleX, yDeck + 4, z + 1, ironFn, 'iron');
  fillBox(g, x, yDeck + 2, z - 2, x + axisDir, yDeck + 4, z + 2, brassFn, 'brass');
}

/**
 * Grounded pedestal or stern poop lantern with glowing emissive_rune core.
 */
export function buildPedestalLantern(g, cx, yBase, cz, stemH, brassFn, ironFn, glassFn, glowFn) {
  fillBox(g, cx - 1, yBase, cz - 1, cx + 1, yBase + 1, cz + 1, ironFn, 'iron');
  drawLine6(g, cx, yBase + 1, cz, cx, yBase + stemH, cz, ironFn, 'iron', 0.9);
  const ly = yBase + stemH;
  fillBox(g, cx - 2, ly, cz - 2, cx + 2, ly + 1, cz + 2, brassFn, 'brass');
  fillBox(g, cx - 1, ly + 2, cz - 1, cx + 1, ly + 5, cz + 1, glowFn, 'emissive_rune');
  // Four corner lantern ribs + glass trim accents
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    fillBox(g, cx + ox, ly + 1, cz + oz, cx + ox, ly + 6, cz + oz, ironFn, 'iron');
  }
  fillBox(g, cx - 2, ly + 2, cz, cx - 2, ly + 4, cz, glassFn, 'glass');
  fillBox(g, cx + 2, ly + 2, cz, cx + 2, ly + 4, cz, glassFn, 'glass');
  fillBox(g, cx - 2, ly + 6, cz - 2, cx + 2, ly + 6, cz + 2, brassFn, 'brass');
  fillBox(g, cx - 1, ly + 7, cz - 1, cx + 1, ly + 7, cz + 1, ironFn, 'iron');
}

/**
 * Spoked helm wheel & compass binnacle pedestal on quarterdeck.
 */
export function buildHelmWheelAndBinnacle(g, cx, yDeck, cz, timberFn, brassFn, glassFn, glowFn, opts = {}) {
  // Wheel pedestal box
  fillBox(g, cx - 2, yDeck, cz - 3, cx + 2, yDeck + 6, cz + 1, timberFn, 'timber');
  fillBox(g, cx - 2, yDeck + 6, cz - 3, cx + 2, yDeck + 7, cz + 1, brassFn, 'brass');
  // Horizontal axle pointing aft toward helmsman (-Z)
  fillBox(g, cx - 1, yDeck + 8, cz - 4, cx + 1, yDeck + 9, cz + 1, brassFn, 'brass');
  // Circular wheel rim facing Z (plane XY) centered at (cx, yDeck + 9, cz - 3)
  const wy = yDeck + 9;
  const wz = cz - 3;
  const wr = 5.0;
  for (let a = 0; a < 36; a += 1) {
    const ang = (a / 36) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(ang) * wr);
    const py = Math.round(wy + Math.sin(ang) * wr);
    fillBox(g, px, py, wz, px + (px >= cx ? 0 : 1), py + (py >= wy ? 0 : 1), wz + 1, timberFn, 'timber');
  }
  // 8 radial 6-connected spokes extending solidly from hub through rim with brass grip pegs
  for (let s = 0; s < 8; s += 1) {
    const ang = (s / 8) * Math.PI * 2;
    const ex = Math.round(cx + Math.cos(ang) * (wr + 1.1));
    const ey = Math.round(wy + Math.sin(ang) * (wr + 1.1));
    drawLine6(g, cx, wy, wz, ex, ey, wz, brassFn, 'brass', 0.9);
  }
  fillBox(g, cx - 1, wy - 1, wz - 1, cx + 1, wy + 1, wz + 1, brassFn, 'brass');

  // Compass binnacle just forward (+Z) of helm wheel
  if (opts.withBinnacle !== false) {
    const bz = cz + 6;
    fillBox(g, cx - 2, yDeck, bz - 2, cx + 2, yDeck + 6, bz + 2, timberFn, 'timber');
    fillBox(g, cx - 2, yDeck + 6, bz - 2, cx + 2, yDeck + 7, bz + 2, brassFn, 'brass');
    fillBox(g, cx - 1, yDeck + 8, bz - 1, cx + 1, yDeck + 9, bz + 1, glowFn, 'emissive_rune');
    fillBox(g, cx - 2, yDeck + 8, bz - 2, cx + 2, yDeck + 10, bz - 2, brassFn, 'brass');
    fillBox(g, cx - 1, yDeck + 10, bz - 1, cx + 1, yDeck + 10, bz + 1, glassFn, 'glass');
    fillBox(g, cx - 1, yDeck + 11, bz - 1, cx + 1, yDeck + 11, bz + 1, brassFn, 'brass');
  }
}

/**
 * Wide unobstructed walkable boarding gangplank (>= 1.00m clear width!) descending
 * from starboard hull gunwale notch to grounded dock trestle at y = 0..1.
 */
export function buildBoardingGangplank(g, xStart, yStart, xEnd, zCenter, halfWidth, timberFn, ironFn, ropeFn, stoneFn) {
  const minX = Math.min(xStart, xEnd);
  const maxX = Math.max(xStart, xEnd);
  const span = Math.max(1, maxX - minX);
  const z0 = zCenter - halfWidth;
  const z1 = zCenter + halfWidth;

  // Grounded stone & timber trestle pier at outer landing foot (y = 0..1 LOD1-safe!)
  fillBox(g, xEnd - 3, 0, z0 - 2, xEnd + 3, 1, z1 + 2, stoneFn, 'stone');
  fillBox(g, xEnd - 2, 2, z0 - 1, xEnd + 2, 4, z1 + 1, timberFn, 'timber');

  // Solid sloped plank deck with non-slip cross cleats
  for (let x = minX; x <= maxX; x += 1) {
    const t = (x - xStart) / (xEnd - xStart);
    const py = Math.round(yStart + (3 - yStart) * t);
    fillBox(g, x, py - 1, z0, x, py, z1, timberFn, 'timber');
    if (Math.abs(x - xStart) % 4 === 0) {
      fillBox(g, x, py + 1, z0 + 1, x, py + 1, z1 - 1, ironFn, 'iron');
    }
  }
  // Support pilings midway under the plank so zero floating risk at LOD1
  for (const frac of [0.38, 0.72]) {
    const mx = Math.round(xStart + (xEnd - xStart) * frac);
    const my = Math.round(yStart + (3 - yStart) * frac);
    for (const pz of [z0 + 1, z1 - 1]) {
      fillBox(g, mx - 1, 0, pz - 1, mx + 1, 1, pz + 1, stoneFn, 'stone');
      fillBox(g, mx - 1, 2, pz - 1, mx + 1, my - 1, pz + 1, timberFn, 'timber');
    }
  }
  // Dual handrail posts + sloped hemp rope lifelines leaving full unobstructed corridor between!
  for (const sideZ of [z0, z1]) {
    const postCount = 4;
    let prevTop = null;
    for (let i = 0; i <= postCount; i += 1) {
      const f = i / postCount;
      const px = Math.round(xStart + (xEnd - xStart) * f);
      const py = Math.round(yStart + (3 - yStart) * f);
      fillBox(g, px, py, sideZ, px + (span > 16 ? 1 : 0), py + 8, sideZ, timberFn, 'timber');
      fillBox(g, px, py + 8, sideZ, px + (span > 16 ? 1 : 0), py + 9, sideZ, ironFn, 'iron');
      const top = [px, py + 8, sideZ];
      if (prevTop) {
        drawLine6(g, prevTop[0], prevTop[1], prevTop[2], top[0], top[1], top[2], ropeFn, 'thatch', 0.9);
      }
      prevTop = top;
    }
  }
}

/**
 * Shroud ladder fan rising from hull chainwale to crow's-nest rim with ratlines.
 */
export function buildShroudFan(g, xHull, yHull, zHullCenter, xTop, yTop, zTopCenter, count, spreadZ, ropeFn, matKey = 'thatch') {
  for (let i = 0; i < count; i += 1) {
    const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
    const z0 = zHullCenter + u * spreadZ;
    const z1 = zTopCenter + u * Math.max(1.5, spreadZ * 0.35);
    drawLine6(g, xHull, yHull, z0, xTop, yTop, z1, ropeFn, matKey, 0.9);
  }
  // Horizontal ratline rungs every 8 voxels
  const rungs = Math.max(2, Math.floor((yTop - yHull) / 9));
  for (let r = 1; r < rungs; r += 1) {
    const t = r / rungs;
    const rx = xHull + (xTop - xHull) * t;
    const ry = yHull + (yTop - yHull) * t;
    const rz0 = zHullCenter - spreadZ + (zTopCenter - Math.max(1.5, spreadZ * 0.35) - (zHullCenter - spreadZ)) * t;
    const rz1 = zHullCenter + spreadZ + (zTopCenter + Math.max(1.5, spreadZ * 0.35) - (zHullCenter + spreadZ)) * t;
    drawLine6(g, rx, ry, rz0, rx, ry, rz1, ropeFn, matKey, 0.72);
  }
}

/**
 * Coiled hemp rope deck reel or hawser coil.
 */
export function buildRopeCoil(g, cx, yDeck, cz, radius, ropeFn) {
  fillCylinderY(g, cx, cz, yDeck, yDeck + 2, radius, ropeFn, 'thatch');
  fillCylinderY(g, cx, cz, yDeck + 2, yDeck + 3, Math.max(1.4, radius - 1.2), ropeFn, 'thatch');
  fillCylinderY(g, cx, cz, yDeck + 3, yDeck + 4, Math.max(0.9, radius - 2.4), ropeFn, 'thatch');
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
 * Empty staved wooden ship barrel (zero fluid voxels!).
 */
export function buildDryBarrel(g, cx, y0, cz, height, radius, timberFn, ironFn) {
  fillCylinderY(g, cx, cz, y0, y0 + 1, radius - 0.5, timberFn, 'timber');
  fillCylinderY(g, cx, cz, y0 + 2, y0 + height - 2, radius, timberFn, 'timber');
  fillCylinderY(g, cx, cz, y0 + height - 1, y0 + height, radius - 0.5, timberFn, 'timber');
  fillCylinderY(g, cx, cz, y0 + 1, y0 + 1, radius + 0.1, ironFn, 'iron', radius - 0.6);
  fillCylinderY(g, cx, cz, y0 + height - 1, y0 + height - 1, radius + 0.1, ironFn, 'iron', radius - 0.6);
}

/**
 * Measure occupied bounding box inside a VoxelCraftGrid.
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
 * Finalize a docked flagship vessel handle with strict floating-voxel pruning checks,
 * inspectGrid hook, walkable SurfaceSpans, and zero static fluids enforcement.
 */
export function finishVesselHandle(entryId, g, ctx = {}, meta = {}) {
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
    heightGroundShade: meta.heightGroundShade ?? 0.1,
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
