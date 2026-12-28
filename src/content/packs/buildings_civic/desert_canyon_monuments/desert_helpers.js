/**
 * @file src/content/packs/buildings_civic/desert_canyon_monuments/desert_helpers.js
 * Shared pure-data micro-voxel sculpting & handle-finalization helpers for
 * `pack_desert_canyon_monuments` (VS = 0.05m).
 *
 * Zero Three imports, zero smooth primitives, explicit canonical semantic tags only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

export const VOXEL_SIZE_METERS = 0.05;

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

export function hash3(x, y, z, seed = 83) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function octNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678) / radius;
}

export function hexNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az, ax * 0.8660254 + az * 0.5) / radius;
}

/**
 * Strictly 6-connected line brush so diagonal fronds, horns, obelisk rims,
 * brazier flames, and brackets never fracture into floating islands.
 */
export function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.85) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0.15) {
      if (g.inBounds(px, py, pz)) {
        const col = typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn;
        g.set(px, py, pz, col, matKey);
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
          const col = typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn;
          g.set(qx, qy, qz, col, matKey);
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
 * Strictly 6-connected prism stroke (minimum 2 voxels thick when span >= 1)
 * so slender beams, louvers, palm ribs, and struts survive LOD1 2x2x2 pooling.
 */
export function drawBeam6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, spanX = 1, spanY = 1, spanZ = 1) {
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
          const col = typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn;
          g.set(qx, qy, qz, col, matKey);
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
 * Wind-rippled golden canyon sand color quantized to 6 clean stylized dune tones.
 */
export function canyonSandColor(x, y, z, seed = 11) {
  const ripple = Math.sin(x * 0.24 + z * 0.14 + Math.sin(z * 0.08 + seed) * 1.2) * 0.5 + 0.5;
  const strata = Math.sin(y * 0.4 + x * 0.04) * 0.06;
  const step = Math.round(clamp(ripple * 0.8 + strata + 0.1, 0, 1) * 5) / 5;
  const base = lerpColorHex(0xc99c62, 0xe8c992, step);
  return y <= 2 ? shadeColorHex(base, 0.91) : base;
}

/**
 * Sculpt a gentle wind-swept canyon sandbank drift resting flush on y = yBase,
 * optionally clamped strictly within `[xMin, xMax]` and `[zMin, zMax]`.
 */
export function drawSandDrift(g, cx, cz, rx, rz, maxH, yBase = 0, dirX = 0.6, dirZ = 0.4, seed = 17, bounds = null) {
  const minBX = bounds ? bounds.xMin : 0;
  const maxBX = bounds ? bounds.xMax : g.dimX - 1;
  const minBZ = bounds ? bounds.zMin : 0;
  const maxBZ = bounds ? bounds.zMax : g.dimZ - 1;
  const x0 = Math.max(minBX, Math.floor(cx - rx));
  const x1 = Math.min(maxBX, Math.ceil(cx + rx));
  const z0 = Math.max(minBZ, Math.floor(cz - rz));
  const z1 = Math.min(maxBZ, Math.ceil(cz + rz));
  const invLen = 1 / Math.max(0.001, Math.hypot(dirX, dirZ));
  const dxN = dirX * invLen;
  const dzN = dirZ * invLen;

  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const d2 = nx * nx + nz * nz;
      if (d2 >= 1.0) continue;
      // Gentle sweeping dune tail rather than steep stepped dome
      const falloff = Math.pow(1.0 - Math.sqrt(d2), 1.45);
      const skew = clamp(0.9 + (nx * dxN + nz * dzN) * 0.42, 0.35, 1.3);
      const wave = 0.9 + Math.sin(x * 0.19 - z * 0.15 + seed) * 0.1;
      const h = Math.round(maxH * falloff * skew * wave);
      if (h <= 0) continue;
      for (let y = yBase; y <= Math.min(g.dimY - 1, yBase + h); y += 1) {
        if (g.get(x, y, z) === 0 || y === yBase) {
          g.set(x, y, z, canyonSandColor(x, y, z, seed), 'sand');
        }
      }
    }
  }
}

/**
 * Desert weathered bronze color with gentle verdigris patina near recesses.
 */
export function agedBronzeColor(x, y, z, patinaStrength = 0.22) {
  const sheen = Math.sin(x * 0.25 + y * 0.2 + z * 0.24) * 0.5 + 0.5;
  const warm = lerpColorHex(0x835d28, 0xc79a46, sheen * 0.8 + 0.14);
  if (patinaStrength <= 0) return warm;
  const pat = Math.sin(x * 0.31 - y * 0.37 + z * 0.29);
  return pat > 0.62 ? lerpColorHex(warm, 0x3b8c7c, patinaStrength) : warm;
}

/**
 * Gilded bright sun-bronze / brass color for obelisk pyramidions, solar discs & finials.
 */
export function gildedBrassColor(x, y, z) {
  const s = Math.sin(x * 0.24 + y * 0.28 + z * 0.22) * 0.5 + 0.5;
  return lerpColorHex(0xb88a2e, 0xf2cf6b, s * 0.78 + 0.16);
}

/**
 * Turquoise-and-cobalt ceramic glaze palette for desert friezes, tiles & cistern bowls.
 */
export function turquoiseGlazeColor(x, y, z, pattern = 'wave') {
  if (pattern === 'mosaic') {
    const gx = Math.floor(x / 3);
    const gz = Math.floor(z / 3);
    const gy = Math.floor(y / 3);
    const checker = (gx + gz + gy) & 1;
    const tone = checker === 0 ? 0x1c9aa1 : 0x1b6d96;
    const swirl = Math.sin(x * 0.22 + z * 0.22 + y * 0.18) * 0.5 + 0.5;
    return lerpColorHex(tone, checker === 0 ? 0x52c7c2 : 0x3c91bd, swirl * 0.45);
  }
  if (pattern === 'cobalt') {
    const swirl = Math.sin(x * 0.18 + z * 0.2 + y * 0.24) * 0.5 + 0.5;
    return lerpColorHex(0x163f78, 0x367bc2, swirl * 0.7 + 0.18);
  }
  const swirl = Math.sin(x * 0.2 + z * 0.2 + y * 0.26) * 0.5 + 0.5;
  return lerpColorHex(0x14828a, 0x4fd0c8, swirl * 0.72 + 0.16);
}

/**
 * Amber desert fire / ember flame glow color (never exceeds safe perceptual values).
 */
export function desertFlameColor(x, y, z, tHeight = 0.5) {
  const pulse = Math.sin(x * 0.45 + y * 0.35 + z * 0.42) * 0.5 + 0.5;
  if (tHeight < 0.3) return lerpColorHex(0xd64d18, 0xff9429, pulse);
  if (tHeight < 0.72) return lerpColorHex(0xf28222, 0xffcf54, pulse);
  return lerpColorHex(0xffbe42, 0xfff0a3, pulse);
}

/**
 * Sculpt a monumental standing desert obelisk finial with stepped pedestal,
 * battered ashlar/terracotta shaft, bronze collar bands & gilded pyramidion tip.
 */
export function drawObelisk(g, cx, cz, yBase, shaftH, baseHalf = 4, options = {}) {
  const {
    shaftMat = 'ashlar',
    bandMat = 'tile',
    capMat = 'brass',
    shaftColor = (x, y, z) => lerpColorHex(0xc99252, 0xe2b676, ((y >> 1) & 1) ? 0.65 : 0.28),
    bandColor = 0xa84c30,
    capColor = gildedBrassColor,
  } = options;

  // Stepped base plinth
  g.box(cx - baseHalf - 1, yBase, cz - baseHalf - 1, cx + baseHalf + 1, yBase + 2, cz + baseHalf + 1, shaftColor, shaftMat);
  g.box(cx - baseHalf, yBase + 3, cz - baseHalf, cx + baseHalf, yBase + 4, cz + baseHalf, bandColor, bandMat);

  const yStart = yBase + 5;
  const pyramidH = Math.max(5, Math.round(baseHalf * 1.9));
  const yShaftTop = yStart + shaftH;

  for (let y = yStart; y <= yShaftTop; y += 1) {
    const t = (y - yStart) / Math.max(1, shaftH);
    const half = Math.max(1, Math.round(baseHalf - t * Math.max(1, baseHalf - 2)));
    const isBand = (y === yStart + 2) || (y === yShaftTop - 1) || (y === yShaftTop);
    for (let dz = -half; dz <= half; dz += 1) {
      for (let dx = -half; dx <= half; dx += 1) {
        if (isBand) {
          g.set(cx + dx, y, cz + dz, capColor(cx + dx, y, cz + dz), capMat);
        } else if (t > 0.35 && t < 0.65 && (Math.abs(dx) === half || Math.abs(dz) === half) && (dx === 0 || dz === 0)) {
          g.set(cx + dx, y, cz + dz, turquoiseGlazeColor(cx + dx, y, cz + dz), 'glaze');
        } else {
          g.set(cx + dx, y, cz + dz, shaftColor(cx + dx, y, cz + dz), shaftMat);
        }
      }
    }
  }

  // Gilded bronze pyramidion (min 2x2 near apex for LOD1 survival)
  const apexBase = Math.max(2, baseHalf - 1);
  for (let dy = 1; dy <= pyramidH; dy += 1) {
    const t = dy / pyramidH;
    const half = t > 0.85 ? 0 : Math.max(1, Math.round(apexBase * (1 - t)));
    const y = yShaftTop + dy;
    if (y >= g.dimY) break;
    if (half === 0) {
      g.box(cx - 1, y, cz - 1, cx, y, cz, capColor, capMat);
    } else {
      g.box(cx - half, y, cz - half, cx + half, y, cz + half, capColor, capMat);
    }
  }
}

/**
 * Sculpt a lotus bronze flame-brazier or dry terracotta incense brazier.
 */
export function drawBrazier(g, cx, cz, yBase, options = {}) {
  const {
    pedestalH = 8,
    bowlRadius = 4.5,
    lit = true,
    dryIncense = false,
    bodyMat = 'brass',
    bodyColor = agedBronzeColor,
    rimMat = 'iron',
    rimColor = 0x3b3533,
    flameH = 8,
  } = options;

  // Stepped pedestal base
  const pEnd = yBase + Math.max(2, pedestalH);
  g.box(cx - 4, yBase, cz - 4, cx + 4, yBase + 2, cz + 4, bodyColor, bodyMat);
  g.box(cx - 3, yBase + 3, cz - 3, cx + 3, pEnd, cz + 3, bodyColor, bodyMat);
  if (pedestalH >= 6) {
    g.box(cx - 4, pEnd - 1, cz - 4, cx + 4, pEnd, cz + 4, gildedBrassColor, 'brass');
  }

  // Flared lotus bowl
  const bStart = pEnd + 1;
  const bowlH = 5;
  for (let dy = 0; dy < bowlH; dy += 1) {
    const t = dy / (bowlH - 1);
    const rad = 2.6 + (bowlRadius - 2.6) * Math.sin(t * Math.PI * 0.55);
    const rCeil = Math.ceil(rad);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad) continue;
        const isWall = dy >= 2 && d > rad - 1.35;
        const isSolidBase = dy < 2;
        if (!isWall && !isSolidBase) continue;
        const useRim = dy === bowlH - 1 && ((Math.abs(dx) + Math.abs(dz)) % 2 === 0);
        g.set(cx + dx, bStart + dy, cz + dz, useRim ? rimColor : bodyColor(cx + dx, bStart + dy, cz + dz), useRim ? rimMat : bodyMat);
      }
    }
  }

  // Interior fill: dry resin ash bed OR glowing coals + sculpted multi-tongue flame
  const coalY = bStart + 2;
  const innerR = Math.max(1.5, bowlRadius - 1.5);
  const iCeil = Math.ceil(innerR);
  for (let dz = -iCeil; dz <= iCeil; dz += 1) {
    for (let dx = -iCeil; dx <= iCeil; dx += 1) {
      if (Math.hypot(dx, dz) > innerR) continue;
      if (dryIncense) {
        const mound = Math.hypot(dx, dz) < 1.3 ? 2 : 1;
        for (let m = 0; m < mound; m += 1) {
          g.set(cx + dx, coalY + m, cz + dz, m === 1 ? 0x6f5242 : 0x4b3b34, 'sand');
        }
      } else {
        g.set(cx + dx, coalY, cz + dz, 0x3a1c12, 'stone');
        g.set(cx + dx, coalY + 1, cz + dz, desertFlameColor(cx + dx, coalY + 1, cz + dz, 0.2), 'emissive_rune');
      }
    }
  }

  if (lit && !dryIncense) {
    const fBase = coalY + 1;
    for (let dy = 0; dy <= flameH; dy += 1) {
      const t = dy / Math.max(1, flameH);
      const rad = Math.max(0.9, (1 - t * 0.78) * (bowlRadius * 0.56));
      const rCeil = Math.ceil(rad);
      const swayX = Math.sin(t * Math.PI * 1.4) * 0.9;
      const swayZ = Math.cos(t * Math.PI * 1.1) * 0.5;
      for (let dz = -rCeil; dz <= rCeil; dz += 1) {
        for (let dx = -rCeil; dx <= rCeil; dx += 1) {
          const d = Math.hypot(dx - swayX, dz - swayZ);
          if (d > rad) continue;
          g.set(cx + dx, fBase + dy, cz + dz, desertFlameColor(cx + dx, fBase + dy, cz + dz, t), 'emissive_rune');
        }
      }
    }
    // 2x2 crown lick for LOD1 preservation
    drawLine6(g, cx, fBase + flameH - 1, cz, cx + 1, fBase + flameH + 1, cz, 0xffe48c, 'emissive_rune', 0.75);
  }
}

/**
 * Sculpt a dry glazed ceramic oasis amphora jar with flared hollow neck & twin handles.
 */
export function drawAmphora(g, cx, cz, yBase, height = 14, opts = {}) {
  const {
    maxR = 4.2,
    bodyMat = 'glaze',
    bodyColor = (x, y, z) => turquoiseGlazeColor(x, y, z, 'cobalt'),
    bandColor = 0xc88d42,
    bandMat = 'tile',
    handleMat = 'brass',
    handleColor = agedBronzeColor,
  } = opts;

  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    let r;
    if (t < 0.14) r = maxR * 0.46 + t * maxR * 1.4;
    else if (t < 0.56) r = maxR * (0.66 + 0.34 * Math.sin(((t - 0.14) / 0.42) * Math.PI * 0.65));
    else if (t < 0.8) r = maxR * (1.0 - ((t - 0.56) / 0.24) * 0.5);
    else r = maxR * (0.5 + ((t - 0.8) / 0.2) * 0.14);

    const rCeil = Math.ceil(r);
    const isHollowRim = t >= 0.82;
    const isBand = (dy === Math.floor(height * 0.48)) || (dy === Math.floor(height * 0.52));
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (isHollowRim && d < r - 1.45) continue; // visibly dry hollow interior neck, LOD1-safe lip
        const px = cx + dx;
        const py = yBase + dy;
        const pz = cz + dz;
        if (isBand) g.set(px, py, pz, bandColor, bandMat);
        else g.set(px, py, pz, bodyColor(px, py, pz), bodyMat);
      }
    }
  }

  // Ground base pad & twin curved amphora handles
  const shoulderY = yBase + Math.floor(height * 0.62);
  const neckY = yBase + Math.floor(height * 0.86);
  const hr = Math.ceil(maxR * 0.92);
  for (const sgn of [-1, 1]) {
    drawLine6(g, cx + sgn * (hr - 1), shoulderY, cz, cx + sgn * (hr + 1), shoulderY + 2, cz, handleColor, handleMat, 0.85);
    drawLine6(g, cx + sgn * (hr + 1), shoulderY + 2, cz, cx + sgn * Math.max(2, Math.round(maxR * 0.52)), neckY, cz, handleColor, handleMat, 0.85);
  }
}

/**
 * Sculpt a curved carved date-palm tree with ringed bark-scar trunk, hanging amber
 * date clusters, and arching pinnate palm fronds (2-vox thick ribs for LOD1).
 */
export function drawDatePalm(g, bx, bz, yBase, height = 56, leanX = 8, leanZ = 4, seed = 31) {
  let prevX = bx;
  let prevY = yBase;
  let prevZ = bz;
  const trunkMat = 'timber';
  const leafMat = 'foliage';

  const barkCol = (x, y, z) => {
    const ring = (y % 4 === 0) ? 0.72 : (y % 4 === 2) ? 1.06 : 0.92;
    const base = lerpColorHex(0x6b4b30, 0x9b7048, ((x + z) & 1) ? 0.62 : 0.3);
    return shadeColorHex(base, ring);
  };
  const frondCol = (x, y, z, t) => {
    const v = Math.sin(x * 0.25 + z * 0.25 + y * 0.2 + seed) * 0.5 + 0.5;
    return lerpColorHex(0x3a6128, 0x7a9e48, clamp(t * 0.55 + v * 0.45, 0, 1));
  };

  for (let i = 1; i <= height; i += 2) {
    const t = i / height;
    const curve = Math.sin(t * Math.PI * 0.68);
    const sx = Math.round(bx + leanX * curve);
    const sz = Math.round(bz + leanZ * curve);
    const sy = yBase + i;
    const r = t < 0.2 ? 3.2 - t * 3.5 : 2.5 - t * 0.45;
    drawLine6(g, prevX, prevY, prevZ, sx, sy, sz, barkCol, trunkMat, r);
    // Raised bark scar collar every 4 voxels
    if (i % 4 === 0 && i < height - 2) {
      const cr = Math.ceil(r + 0.6);
      for (let dz = -cr; dz <= cr; dz += 1) {
        for (let dx = -cr; dx <= cr; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d >= r - 0.3 && d <= r + 0.65) {
            g.set(sx + dx, sy, sz + dz, 0x5c3e26, trunkMat);
          }
        }
      }
    }
    prevX = sx;
    prevY = sy;
    prevZ = sz;
  }

  // Crown bulb & hanging amber-ochre date clusters
  g.ellipsoid(prevX, prevY, prevZ, 3.8, 3.0, 3.8, 0x614228, trunkMat);
  for (let d = 0; d < 4; d += 1) {
    const a = (d / 4) * Math.PI * 2 + 0.4;
    const dx = Math.round(prevX + Math.cos(a) * 3.4);
    const dz = Math.round(prevZ + Math.sin(a) * 3.4);
    drawLine6(g, prevX + Math.cos(a) * 2, prevY - 1, prevZ + Math.sin(a) * 2, dx, prevY - 6, dz, 0xc98a2c, 'tile', 1.15);
  }

  // 8 arching feathery pinnate fronds (2-vox thick center rib + serrated leaflet blades)
  const numFronds = 8;
  for (let f = 0; f < numFronds; f += 1) {
    const ang = (f / numFronds) * Math.PI * 2 + hash2(bx, bz, seed + f) * 0.28;
    const tierUp = (f % 2 === 0) ? 10 : 5;
    const frondLen = (f % 2 === 0) ? 18 : 22;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const perpX = -sinA;
    const perpZ = cosA;

    let fxPrev = prevX;
    let fyPrev = prevY + 1;
    let fzPrev = prevZ;
    const segs = 10;
    for (let s = 1; s <= segs; s += 1) {
      const t = s / segs;
      const dist = t * frondLen;
      const archY = Math.sin(t * Math.PI * 0.85) * tierUp - t * t * (tierUp > 7 ? 7 : 10);
      const fx = Math.round(prevX + cosA * dist);
      const fy = Math.round(prevY + 1 + archY);
      const fz = Math.round(prevZ + sinA * dist);
      const ribR = t < 0.72 ? 1.2 : 1.02;
      drawLine6(g, fxPrev, fyPrev, fzPrev, fx, fy, fz, (x, y, z) => frondCol(x, y, z, t), leafMat, ribR);
      // Pinnate side leaflets attached strictly 6-connected to rib
      if (s >= 2 && s <= segs - 1) {
        const wingLen = (Math.sin(t * Math.PI) * 3.8 + 1.2);
        for (const sgn of [-1, 1]) {
          const lx = Math.round(fx + perpX * sgn * wingLen);
          const lz = Math.round(fz + perpZ * sgn * wingLen);
          const ly = fy - (s % 2 === 0 ? 1 : 0);
          drawLine6(g, fx, fy, fz, lx, ly, lz, (x, y, z) => frondCol(x, y, z, clamp(t + 0.12, 0, 1)), leafMat, 0.96);
        }
      }
      fxPrev = fx;
      fyPrev = fy;
      fzPrev = fz;
    }
  }
}

/**
 * Sculpt a faceted glowing hexagonal amber/solar focus crystal anchored solidly on both ends.
 */
export function drawCrystalSpire(g, opts) {
  const {
    cx,
    cz,
    y0,
    y1,
    baseRadius = 4.5,
    midRadius = 6.2,
    tipRadius = 1.2,
    deepHex = 0xc95a14,
    midHex = 0xf59d2a,
    highHex = 0xfff0a0,
    matKey = 'emissive_rune',
    rotOffset = 0,
  } = opts;
  const h = Math.max(1, y1 - y0);
  const cosR = Math.cos(rotOffset);
  const sinR = Math.sin(rotOffset);
  for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
    const t = clamp((y - y0) / h, 0, 1);
    let rad;
    if (t < 0.25) rad = baseRadius + (midRadius - baseRadius) * (t / 0.25);
    else if (t < 0.68) rad = midRadius * (1.0 - (t - 0.25) * 0.06);
    else {
      const k = (t - 0.68) / 0.32;
      rad = midRadius * 0.97 * (1 - k) + tipRadius * k;
    }
    const rCeil = Math.ceil(rad + 1);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const rx = dx * cosR - dz * sinR;
        const rz = dx * sinR + dz * cosR;
        if (hexNorm(rx, rz, rad) > 1.0) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, y, pz)) continue;
        const ang = Math.atan2(rz, rx);
        const facet = Math.floor((ang + Math.PI) / (Math.PI / 3)) % 6;
        let col = facet % 3 === 0
          ? midHex
          : facet % 3 === 1
            ? lerpColorHex(deepHex, midHex, 0.45)
            : lerpColorHex(midHex, highHex, 0.42);
        if (t > 0.68) col = lerpColorHex(col, highHex, 0.22 + (t - 0.68) * 1.6);
        else if (t < 0.18) col = lerpColorHex(deepHex, col, 0.3 + t * 3.5);
        g.set(px, y, pz, col, matKey);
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
 * Ground-pin cardinal footprint toes (4x4x2 vox on even-aligned pairs so LOD1
 * preserves exact horizontal footprint bounds and minY === 0).
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  g.box(xMin, 0, cz - 2, xMin + 3, 1, cz + 1, colorFn, matKey);
  g.box(xMax - 3, 0, cz - 2, xMax, 1, cz + 1, colorFn, matKey);
  g.box(cx - 2, 0, zMin, cx + 1, 1, zMin + 3, colorFn, matKey);
  g.box(cx - 2, 0, zMax - 3, cx + 1, 1, zMax, colorFn, matKey);
}

/**
 * Build a finalized desert monument handle with strict pruning diagnostics,
 * inspectGrid hook, walkable SurfaceSpan metadata, and dry fluidContainer metadata.
 */
export function finishDesertHandle(entryId, g, ctx = {}, meta = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const pruneReport0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const pruned0 = typeof pruneReport0 === 'number' ? pruneReport0 : (pruneReport0?.pruned ?? 0);

  let prunedCount = pruned0;
  if (lodLevel > 0) {
    const step = lodLevel === 1 ? 2 : 4;
    const lodGrid = g.downsample(step);
    const pruneReportLod = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    const prunedLod = typeof pruneReportLod === 'number' ? pruneReportLod : (pruneReportLod?.pruned ?? 0);
    prunedCount = prunedLod;
    if (typeof ctx?.inspectGrid === 'function') {
      ctx.inspectGrid(g, 'root');
    }
    const handle = buildCraftAssetHandle(entryId, g, {
      lodLevel,
      aoStrength: meta.aoStrength ?? 1.0,
      heightGroundShade: meta.heightGroundShade ?? 0.12,
      pivotOrigin: 'feet_bottom_center',
    });
    return attachDesertMeta(handle, entryId, prunedCount, meta);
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
  return attachDesertMeta(handle, entryId, prunedCount, meta);
}

function attachDesertMeta(handle, entryId, prunedCount, meta) {
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.forbidStaticWater = true;
  if (meta.fluidContainers) {
    handle.fluidContainers = meta.fluidContainers;
  }
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = meta.biomeId;
      handle.object3D.userData.atlasBeltId = meta.atlasBeltId;
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.forbidStaticWater = true;
      if (meta.fluidContainers) {
        handle.object3D.userData.fluidContainers = meta.fluidContainers;
      }
    }
  }
  return handle;
}
