/**
 * @file src/content/packs/buildings_rural/mistfen_mire_settlements/mistfen_helpers.js
 * Shared pure-data micro-voxel sculpting & handle-finalization helpers for
 * `pack_mistfen_mire_settlements` (VS = 0.05m).
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const VOXEL_SIZE_METERS = 0.05;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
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

export function resolveColor(colorOrFn, x, y, z) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
}

/**
 * Draw a strictly 6-connected line with optional spherical brush radius so
 * hanging chains, willow roots, X-braces, herb garlands, and fishing nets stay grounded.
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
        g.set(px, py, pz, resolveColor(colorOrFn, px, py, pz), matKey);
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
          g.set(qx, qy, qz, resolveColor(colorOrFn, qx, qy, qz), matKey);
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
 * Draw a solid thick 6-connected prism stroke (default 2x2x2) so struts, beams,
 * rafters, handrails, and roots survive LOD1 2x2x2 downsampling intact.
 */
export function drawBeam6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, wX = 1, wY = 1, wZ = 1) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    for (let dy = 0; dy <= wY; dy += 1) {
      for (let dz = 0; dz <= wZ; dz += 1) {
        for (let dx = 0; dx <= wX; dx += 1) {
          const qx = px + dx;
          const qy = py + dy;
          const qz = pz + dz;
          if (!g.inBounds(qx, qy, qz)) continue;
          g.set(qx, qy, qz, resolveColor(colorOrFn, qx, qy, qz), matKey);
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
 * Draw a smooth tapered curved 6-connected spline through control points (for willow roots,
 * crooked chimneys, sagging garlands, and curved cypress pilings).
 */
export function drawTaperedCurve6(g, pts, rStart, rEnd, colorOrFn, matKey, endCapMat = null, endCapColor = null) {
  const segs = pts.length - 1;
  if (segs < 1) return;
  let prev = pts[0];
  let totalLen = 0;
  const segLens = [];
  for (let i = 0; i < segs; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    segLens.push(l);
    totalLen += l;
  }
  let acc = 0;
  for (let i = 0; i < segs; i += 1) {
    const a = prev;
    const b = pts[i + 1];
    const subSteps = Math.max(2, Math.ceil(segLens[i] * 1.1));
    let cur = a;
    for (let s = 1; s <= subSteps; s += 1) {
      const f = s / subSteps;
      const nx = a[0] + (b[0] - a[0]) * f;
      const ny = a[1] + (b[1] - a[1]) * f;
      const nz = a[2] + (b[2] - a[2]) * f;
      const tGlobal = (acc + segLens[i] * f) / Math.max(1e-5, totalLen);
      const r = rStart + (rEnd - rStart) * tGlobal;
      drawLine6(g, cur[0], cur[1], cur[2], nx, ny, nz, colorOrFn, matKey, r);
      cur = [nx, ny, nz];
    }
    acc += segLens[i];
    prev = b;
  }
  if (endCapMat && endCapColor) {
    const last = pts[pts.length - 1];
    const capR = Math.max(0.85, rEnd * 0.9);
    drawLine6(g, last[0], last[1], last[2], last[0], last[1], last[2], endCapColor, endCapMat, capR);
  }
}

/**
 * Ground-pin cardinal footprint toes (2 vox thick at y = 0..1 so LOD1 keeps exact bounds & minY === 0).
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'soil') {
  g.box(xMin, 0, cz - 2, xMin + 3, 1, cz + 2, colorFn, matKey);
  g.box(xMax - 3, 0, cz - 2, xMax, 1, cz + 2, colorFn, matKey);
  g.box(cx - 2, 0, zMin, cx + 2, 1, zMin + 3, colorFn, matKey);
  g.box(cx - 2, 0, zMax - 3, cx + 2, 1, zMax, colorFn, matKey);
}

/**
 * Orthogonal cause-driven Mistfen painters (peat, mossy cypress, damp stone, verdigris bronze,
 * golden-olive thatch, weeping willow foliage, marsh-fire runes, shelf fungi).
 */
export function createMistfenPalette() {
  const peatXZ = (x, y, z) => {
    const patch = hash2(x >> 2, z >> 2, 17);
    const fine = hash2(x >> 1, z >> 1, 29);
    const base = lerpColorHex(0x2f281f, 0x43382b, patch * 0.72 + fine * 0.28);
    return y >= 2 && hash2(x >> 1, z >> 1, 41) > 0.74 ? lerpColorHex(base, 0x3b4d2b, 0.45) : base;
  };
  const shingleXZ = (x, y, z) => {
    const pebble = hash2(x >> 1, z >> 1, 59);
    const base = lerpColorHex(0x555b56, 0x767c72, pebble);
    return (x % 5 === 0 || z % 5 === 0) ? shadeColorHex(base, 0.88) : base;
  };
  const cypressXY = (x, y, z) => {
    const plank = Math.floor(x / 3);
    const seam = x % 3 === 0 ? 0.78 : 1.04;
    const wet = clamp01((24 - y) / 22);
    const dry = lerpColorHex(0x4e4234, 0x6b5a46, hash2(plank, Math.floor(y / 14), 71));
    const wetCol = lerpColorHex(dry, 0x2c3426, wet * 0.58);
    return shadeColorHex(wetCol, seam);
  };
  const cypressZY = (x, y, z) => {
    const plank = Math.floor(z / 3);
    const seam = z % 3 === 0 ? 0.78 : 1.04;
    const wet = clamp01((24 - y) / 22);
    const dry = lerpColorHex(0x483d30, 0x645441, hash2(plank, Math.floor(y / 14), 73));
    const wetCol = lerpColorHex(dry, 0x293224, wet * 0.58);
    return shadeColorHex(wetCol, seam);
  };
  const cypressDeckXZ = (x, y, z) => {
    const plank = Math.floor(z / 3);
    const seam = z % 3 === 0 ? 0.76 : 1.03;
    const base = lerpColorHex(0x5a4c3b, 0x75644e, hash2(Math.floor(x / 16), plank, 79));
    return shadeColorHex(base, seam);
  };
  const cypressBark = (x, y, z) => {
    const furrow = Math.sin((x + z) * 0.85 + Math.sin(y * 0.14) * 1.4) > 0.35 ? 0.82 : 1.05;
    const wet = clamp01((26 - y) / 26);
    const mossBand = clamp01((y - 6) / 14) * clamp01((32 - y) / 18) * (hash3(x >> 1, y >> 2, z >> 1, 97) > 0.58 ? 0.55 : 0);
    let col = lerpColorHex(0x41362a, 0x5d4f3f, hash2(x >> 1, z >> 1, 101));
    col = lerpColorHex(col, 0x28261e, wet * 0.52);
    col = lerpColorHex(col, 0x456330, mossBand);
    return shadeColorHex(col, furrow);
  };
  const willowBark = (x, y, z) => {
    const twist = Math.sin(y * 0.22 + Math.atan2(z - 60, x - 60) * 5.0);
    const base = lerpColorHex(0x474137, 0x675f50, twist * 0.35 + 0.5);
    const wet = clamp01((24 - y) / 24);
    const moss = hash3(x >> 1, y >> 2, z >> 1, 109) > 0.66 ? 0.38 : 0;
    return lerpColorHex(lerpColorHex(base, 0x2c2b22, wet * 0.45), 0x4c6838, moss);
  };
  const endgrain = (x, y, z) => {
    const ring = ((Math.abs(x) + Math.abs(z) + Math.abs(y)) % 3) === 0 ? 0.88 : 1.04;
    return shadeColorHex(0x9a825c, ring);
  };
  const mossyStone = (x, y, z) => {
    const course = Math.floor(y / 5);
    const offset = (course & 1) * 4;
    const mortar = y % 5 === 0 || ((x + z + offset) % 9 === 0);
    const base = lerpColorHex(0x5d625a, 0x7a7f74, hash3(Math.floor((x + offset) / 9), course, Math.floor(z / 9), 113));
    const moss = clamp01((28 - y) / 24) * 0.45 + (hash3(x >> 1, y >> 1, z >> 1, 127) > 0.72 ? 0.32 : 0);
    return mortar ? 0x3b4238 : lerpColorHex(base, 0x4a6635, clamp01(moss));
  };
  const limestone = (x, y, z) => {
    const course = Math.floor(y / 5);
    const offset = (course & 1) * 4;
    const mortar = y % 5 === 0 || ((x + z + offset) % 10 === 0);
    const base = lerpColorHex(0x888d82, 0xa8ac9e, hash3(Math.floor((x + offset) / 10), course, Math.floor(z / 10), 131));
    const lichen = hash3(x >> 2, y >> 1, z >> 2, 137) > 0.68 ? 0.34 : 0;
    const damp = clamp01((24 - y) / 22) * 0.36;
    if (mortar) return 0x4f554b;
    return lerpColorHex(lerpColorHex(base, 0x6f8465, lichen), 0x4a5943, damp);
  };
  const bogPlaster = (x, y, z) => {
    const base = lerpColorHex(0xa6a58d, 0xbbb79c, hash3(x >> 2, y >> 2, z >> 2, 149));
    const damp = clamp01((38 - y) / 28) * 0.28;
    return lerpColorHex(base, 0x626b51, damp);
  };
  const marshThatch = (x, y, z) => {
    const bundle = Math.floor((x + z) / 3);
    const tier = y % 4 === 0 ? 0.84 : 1.03;
    const base = lerpColorHex(0x6d653b, 0x91844c, hash2(bundle, Math.floor(y / 4), 157));
    return shadeColorHex(base, tier);
  };
  const reedScreen = (x, y, z) => {
    const stalk = (x + z) % 2 === 0 ? 1.05 : 0.86;
    const tie = y % 7 === 0 ? 0.68 : 1.0;
    const base = lerpColorHex(0x897a49, 0xa8945c, hash2(x >> 1, y >> 2, 163));
    return shadeColorHex(base, stalk * tie);
  };
  const mossGreen = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 173);
    return lerpColorHex(0x2f5425, 0x5c8032, h);
  };
  const willowLeaf = (x, y, z) => {
    const h = hash3(x >> 1, y >> 2, z >> 1, 179);
    const tip = clamp01((68 - y) / 48) * 0.3;
    return lerpColorHex(lerpColorHex(0x4a6b48, 0x76996c, h), 0x8db082, tip);
  };
  const ironDark = (x, y, z) => {
    const rust = hash3(x >> 1, y >> 1, z >> 1, 191) > 0.72 ? 0.35 : 0;
    return lerpColorHex(lerpColorHex(0x262b2f, 0x3b4146, hash2(x, y + z, 193)), 0x5e3c28, rust);
  };
  const verdigrisBronze = (x, y, z) => {
    const streak = clamp01(0.45 + 0.4 * Math.sin(y * 0.25 + (x + z) * 0.16));
    const patina = hash3(x >> 1, y >> 2, z >> 1, 197) * 0.55 + streak * 0.45;
    return lerpColorHex(0x8d6e3a, 0x458574, clamp01(patina));
  };
  const agedBrass = (x, y, z) => {
    const s = 0.5 + 0.5 * Math.sin(x * 0.3 + y * 0.25 + z * 0.25);
    return lerpColorHex(0x8b7038, 0xc9a853, s * 0.65 + 0.18);
  };
  const paleTealGlow = (x, y, z) => {
    const wave = (Math.sin(y * 0.45 + (x + z) * 0.2) + 1) * 0.5;
    return lerpColorHex(0x42d6c4, 0xbafaf0, wave);
  };
  const paleJadeFire = (x, y, z) => {
    const wave = clamp01((y % 6) / 5);
    return lerpColorHex(0x49c99b, 0xcfffe5, wave * 0.8 + 0.15);
  };
  const amberLanternGlow = (x, y, z) => {
    const wave = (y % 4) / 3;
    return lerpColorHex(0xe89c30, 0xffe49a, wave);
  };
  const mistGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xd9efea : 0xb8d9d2;
  const amberGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf5ebd2 : 0xdccfa8;
  const dryShingleSand = (x, y, z) => lerpColorHex(0x9a927d, 0xbab197, hash2(x >> 1, z >> 1, 211));
  const fungiTop = (x, y, z) => {
    const band = ((Math.abs(x) + Math.abs(z)) % 4 === 0) ? 0x9b6336 : 0xc89a64;
    return lerpColorHex(band, 0xdebe8e, hash2(x, z, 223) * 0.35);
  };
  const fungiGill = (x, y, z) => lerpColorHex(0xcabaa0, 0xe4d7be, hash2(x >> 1, z >> 1, 227));
  const netCord = (x, y, z) => ((x + y + z) & 1) === 0 ? 0x8f8062 : 0x70634b;
  const clothSlate = (x, y, z) => lerpColorHex(0x3a525e, 0x526e78, hash2(x >> 1, y >> 2, 229));

  return {
    peatXZ,
    shingleXZ,
    cypressXY,
    cypressZY,
    cypressDeckXZ,
    cypressBark,
    willowBark,
    endgrain,
    mossyStone,
    limestone,
    bogPlaster,
    marshThatch,
    reedScreen,
    mossGreen,
    willowLeaf,
    ironDark,
    verdigrisBronze,
    agedBrass,
    paleTealGlow,
    paleJadeFire,
    amberLanternGlow,
    mistGlass,
    amberGlass,
    dryShingleSand,
    fungiTop,
    fungiGill,
    netCord,
    clothSlate,
  };
}

/**
 * Draw a solid mossy peat hummock apron with scattered dry river shingle.
 */
export function drawPeatHummock(g, xMin, xMax, zMin, zMax, cx, cz, rx, rz, maxH, peatFn, shingleFn, mossFn, seed = 31) {
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const wob = 0.08 * Math.sin(x * 0.14 + seed) + 0.07 * Math.cos(z * 0.16 - seed * 0.5);
      const d = Math.hypot(nx, nz) + wob;
      if (d > 1.02) continue;
      const h = d > 0.88 ? 1 : Math.max(1, Math.round(maxH * (1 - d * d * 0.72)));
      const useShingle = d > 0.66 && hash2(x >> 1, z >> 1, seed + 19) > 0.54;
      for (let y = 0; y <= h; y += 1) {
        if (y === h && !useShingle && hash2(x >> 1, z >> 1, seed + 41) > 0.64) {
          g.set(x, y, z, mossFn(x, y, z), 'foliage');
        } else if (useShingle && y === h) {
          g.set(x, y, z, shingleFn(x, y, z), 'stone');
        } else {
          g.set(x, y, z, peatFn(x, y, z), 'soil');
        }
      }
    }
  }
}

/**
 * Draw a caged marsh lantern hanging from a hook beam with grounded `emissive_rune` core.
 */
export function drawHangingLantern(g, lx, yHook, lz, metalFn, metalMat, glowFn, glassFn, halfW = 2, bodyH = 6, chainLen = 4) {
  const capY = yHook - chainLen;
  const botY = capY - bodyH;
  // Solid 2-vox chain so LOD1 preserves 6-connectivity
  g.box(lx, capY + 1, lz, lx + 1, yHook, lz + 1, metalFn, metalMat);
  // Cap hood
  g.box(lx - halfW - 1, capY, lz - halfW - 1, lx + halfW + 1, capY + 1, lz + halfW + 1, metalFn, metalMat);
  g.box(lx - 1, capY + 2, lz - 1, lx + 1, capY + 2, lz + 1, metalFn, metalMat);
  // Base tray + finial
  g.box(lx - halfW, botY, lz - halfW, lx + halfW, botY + 1, lz + halfW, metalFn, metalMat);
  g.box(lx - 1, botY - 1, lz - 1, lx + 1, botY, lz + 1, metalFn, metalMat);
  // Glass cage
  g.box(lx - halfW, botY + 2, lz - halfW, lx + halfW, capY - 1, lz + halfW, glassFn, 'glass');
  // Grounded luminous core seated directly onto base tray y = botY + 1
  const coreHW = Math.max(1, halfW - 1);
  g.box(lx - coreHW, botY + 2, lz - coreHW, lx + coreHW, capY - 1, lz + coreHW, glowFn, 'emissive_rune');
  // Corner iron bars
  for (const sx of [-halfW, halfW]) {
    for (const sz of [-halfW, halfW]) {
      g.box(lx + sx, botY + 1, lz + sz, lx + sx, capY, lz + sz, metalFn, metalMat);
    }
  }
}

/**
 * Draw a recessed mullioned glowing window on an XY wall (front/rear).
 * Inward sill supports `emissive_rune` core solidly for zero floating pruning.
 */
export function drawWindowXY(g, cx, ySill, zOuter, dirZ, halfW, h, opts) {
  const {
    frameFn,
    frameMat = 'timber',
    sillFn,
    sillMat = 'timber',
    glowFn,
    glassFn,
    arched = false,
    mullion = true,
  } = opts;
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  const yTop = ySill + h;
  const zIn = zOuter - dirZ * 4;
  const zMin = Math.min(zOuter, zIn);
  const zMax = Math.max(zOuter, zIn);

  g.box(x0 - 2, ySill - 1, Math.min(zOuter + dirZ * 2, zIn), x1 + 2, ySill, Math.max(zOuter + dirZ * 2, zIn), sillFn || frameFn, sillMat);

  for (let y = ySill + 1; y <= yTop; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (arched && y > yTop - halfW) {
        const dy = y - (yTop - halfW);
        const dx = x - cx;
        if (dx * dx + dy * dy > halfW * halfW) continue;
      }
      g.clearBox(x, y, zMin, x, y, zMax);
    }
  }

  g.box(x0 - 2, ySill, zOuter - dirZ, x0 - 1, arched ? yTop - halfW + 1 : yTop + 1, zOuter + dirZ, frameFn, frameMat);
  g.box(x1 + 1, ySill, zOuter - dirZ, x1 + 2, arched ? yTop - halfW + 1 : yTop + 1, zOuter + dirZ, frameFn, frameMat);
  if (arched) {
    for (let y = yTop - halfW; y <= yTop + 2; y += 1) {
      for (let x = x0 - 2; x <= x1 + 2; x += 1) {
        const d = Math.hypot(x - cx, y - (yTop - halfW));
        if (d >= halfW - 0.1 && d <= halfW + 2.2) {
          g.box(x, y, zOuter - dirZ, x, y, zOuter + dirZ, frameFn, frameMat);
        }
      }
    }
  } else {
    g.box(x0 - 3, yTop + 1, Math.min(zOuter - dirZ, zOuter + dirZ * 2), x1 + 3, yTop + 2, Math.max(zOuter - dirZ, zOuter + dirZ * 2), sillFn || frameFn, sillMat);
  }

  const zGlow = zOuter - dirZ * 3;
  const zGlass = zOuter - dirZ * 1;
  for (let y = ySill + 1; y <= yTop; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (arched && y > yTop - halfW) {
        const dy = y - (yTop - halfW);
        const dx = x - cx;
        if (dx * dx + dy * dy > halfW * halfW) continue;
      }
      g.set(x, y, zGlow, resolveColor(glowFn, x, y, zGlow), 'emissive_rune');
      g.set(x, y, zGlow - dirZ, resolveColor(glowFn, x, y, zGlow - dirZ), 'emissive_rune');
      g.set(x, y, zGlass, resolveColor(glassFn, x, y, zGlass), 'glass');
    }
  }

  if (mullion) {
    const midY = ySill + Math.round(h * 0.52);
    g.box(cx, ySill + 1, zOuter, cx + 1, arched ? yTop - 1 : yTop, zOuter, frameFn, frameMat);
    g.box(x0, midY, zOuter, x1, midY + 1, zOuter, frameFn, frameMat);
  }
}

/**
 * Draw a recessed mullioned glowing window on a ZY side wall (left/right).
 */
export function drawWindowZY(g, xOuter, dirX, ySill, cz, halfW, h, opts) {
  const {
    frameFn,
    frameMat = 'timber',
    sillFn,
    sillMat = 'timber',
    glowFn,
    glassFn,
    arched = false,
    mullion = true,
  } = opts;
  const z0 = cz - halfW;
  const z1 = cz + halfW;
  const yTop = ySill + h;
  const xIn = xOuter - dirX * 4;
  const xMin = Math.min(xOuter, xIn);
  const xMax = Math.max(xOuter, xIn);

  g.box(Math.min(xOuter + dirX * 2, xIn), ySill - 1, z0 - 2, Math.max(xOuter + dirX * 2, xIn), ySill, z1 + 2, sillFn || frameFn, sillMat);

  for (let y = ySill + 1; y <= yTop; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      if (arched && y > yTop - halfW) {
        const dy = y - (yTop - halfW);
        const dz = z - cz;
        if (dz * dz + dy * dy > halfW * halfW) continue;
      }
      g.clearBox(xMin, y, z, xMax, y, z);
    }
  }

  g.box(xOuter - dirX, ySill, z0 - 2, xOuter + dirX, arched ? yTop - halfW + 1 : yTop + 1, z0 - 1, frameFn, frameMat);
  g.box(xOuter - dirX, ySill, z1 + 1, xOuter + dirX, arched ? yTop - halfW + 1 : yTop + 1, z1 + 2, frameFn, frameMat);
  if (arched) {
    for (let y = yTop - halfW; y <= yTop + 2; y += 1) {
      for (let z = z0 - 2; z <= z1 + 2; z += 1) {
        const d = Math.hypot(z - cz, y - (yTop - halfW));
        if (d >= halfW - 0.1 && d <= halfW + 2.2) {
          g.box(xOuter - dirX, y, z, xOuter + dirX, y, z, frameFn, frameMat);
        }
      }
    }
  } else {
    g.box(Math.min(xOuter - dirX, xOuter + dirX * 2), yTop + 1, z0 - 3, Math.max(xOuter - dirX, xOuter + dirX * 2), yTop + 2, z1 + 3, sillFn || frameFn, sillMat);
  }

  const xGlow = xOuter - dirX * 3;
  const xGlass = xOuter - dirX * 1;
  for (let y = ySill + 1; y <= yTop; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      if (arched && y > yTop - halfW) {
        const dy = y - (yTop - halfW);
        const dz = z - cz;
        if (dz * dz + dy * dy > halfW * halfW) continue;
      }
      g.set(xGlow, y, z, resolveColor(glowFn, xGlow, y, z), 'emissive_rune');
      g.set(xGlow - dirX, y, z, resolveColor(glowFn, xGlow - dirX, y, z), 'emissive_rune');
      g.set(xGlass, y, z, resolveColor(glassFn, xGlass, y, z), 'glass');
    }
  }

  if (mullion) {
    const midY = ySill + Math.round(h * 0.52);
    g.box(xOuter, ySill + 1, cz, xOuter, arched ? yTop - 1 : yTop, cz + 1, frameFn, frameMat);
    g.box(xOuter, midY, z0, xOuter, midY + 1, z1, frameFn, frameMat);
  }
}

/**
 * Draw a strictly DRY hollow cast-iron cauldron perched over a stone ring & iron tripod legs.
 * ZERO static water or liquids inside!
 */
export function drawDryCauldron(g, cx, yBase, cz, maxR, bodyH, ironFn, stoneFn, ashCol = 0x3b3d3a, woodFn = null) {
  // Cold stone hearth ring seated firmly on yBase
  for (let dz = -Math.ceil(maxR + 1.5); dz <= Math.ceil(maxR + 1.5); dz += 1) {
    for (let dx = -Math.ceil(maxR + 1.5); dx <= Math.ceil(maxR + 1.5); dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= maxR + 1.5 && d >= maxR - 1.2) {
        g.box(cx + dx, yBase, cz + dz, cx + dx, yBase + 2, cz + dz, stoneFn, 'stone');
      } else if (d < maxR - 1.2) {
        g.set(cx + dx, yBase, cz + dz, ashCol, 'stone');
      }
    }
  }
  // Optional dry cold firewood logs crossed beneath the kettle
  if (woodFn) {
    drawLine6(g, cx - Math.round(maxR * 0.7), yBase + 1, cz - 2, cx + Math.round(maxR * 0.7), yBase + 2, cz + 2, woodFn, 'timber', 0.9);
    drawLine6(g, cx - Math.round(maxR * 0.7), yBase + 1, cz + 2, cx + Math.round(maxR * 0.7), yBase + 2, cz - 2, woodFn, 'timber', 0.9);
  }
  // Three stubby iron cauldron feet grounding bowl bottom cleanly
  const bowlBot = yBase + 3;
  for (let k = 0; k < 3; k += 1) {
    const a = (k * Math.PI * 2) / 3 + 0.35;
    const fx = Math.round(cx + Math.cos(a) * (maxR * 0.58));
    const fz = Math.round(cz + Math.sin(a) * (maxR * 0.58));
    drawLine6(g, fx, yBase + 1, fz, fx, bowlBot + 2, fz, ironFn, 'iron', 1.1);
  }
  // Hollow bellied cast-iron cauldron shell (zero fluids inside!)
  for (let dy = 0; dy <= bodyH; dy += 1) {
    const t = dy / Math.max(1, bodyH);
    let r = maxR * 0.72;
    if (t < 0.25) r = maxR * (0.58 + t * 1.45);
    else if (t < 0.80) r = maxR * (0.94 + Math.sin(((t - 0.25) / 0.55) * Math.PI) * 0.14);
    else r = maxR * (0.82 + (t - 0.80) * 1.25); // flared rim lip
    const innerR = dy <= 2 ? 0 : Math.max(1.2, r - 2.0);
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.05) continue;
        if (innerR > 0 && d < innerR) continue;
        const isAsh = dy === 2 && d < r - 1.8;
        const col = isAsh ? ashCol : ironFn(cx + dx, bowlBot + dy, cz + dz);
        g.set(cx + dx, bowlBot + dy, cz + dz, col, 'iron');
      }
    }
  }
  // Iron side bail lugs
  for (const s of [-1, 1]) {
    g.box(cx + s * Math.round(maxR) - 1, bowlBot + bodyH - 4, cz - 1, cx + s * Math.round(maxR) + 1, bowlBot + bodyH - 2, cz + 1, ironFn, 'iron');
  }
}

/**
 * Draw 2-voxel-thick weeping moss / willow drapes anchored directly to an upper solid cell.
 */
export function drawMossDrape(g, x, yTop, z, len, leafFn, seed = 17) {
  for (let d = 0; d < len; d += 1) {
    const y = yTop - d;
    if (!g.inBounds(x, y, z)) break;
    const sway = Math.round(Math.sin(d * 0.28 + seed) * 0.65);
    g.box(x + sway, y, z, x + sway + 1, y, z + 1, leafFn, 'foliage');
  }
}

/**
 * Draw a terraced polypore shelf-fungus fan attached cleanly to a damp trunk/pier surface.
 */
export function drawBracketFungus(g, ax, ay, az, dirX, dirZ, radius, topFn, gillFn, topMat = 'timber', gillMat = 'sand') {
  const ir = Math.ceil(radius);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const proj = dx * dirX + dz * dirZ;
      if (proj < -1) continue;
      const d = Math.hypot(dx, dz);
      if (d > radius + 0.15) continue;
      const px = ax + dx;
      const pz = az + dz;
      // Ground-connected root overlap into trunk at proj <= 0
      g.set(px, ay + 1, pz, topFn(px, ay + 1, pz), topMat);
      g.set(px, ay, pz, gillFn(px, ay, pz), gillMat);
      if (d < radius * 0.55) {
        g.set(px, ay + 2, pz, topFn(px, ay + 2, pz), topMat);
      }
    }
  }
}

/**
 * Draw a leaning sheaf/bundle of dried marsh reeds bound with twine bands.
 */
export function drawReedBundle(g, x0, yBase, z0, leanX, leanZ, height, reedFn, twineFn) {
  for (let s = 0; s < 5; s += 1) {
    const ox = ((s % 3) - 1) * 1.4;
    const oz = (Math.floor(s / 3) - 0.5) * 1.4;
    const topX = x0 + leanX + ox * 0.65;
    const topZ = z0 + leanZ + oz * 0.65;
    drawLine6(g, x0 + ox, yBase, z0 + oz, topX, yBase + height - (s % 2) * 2, topZ, reedFn, 'thatch', 0.95);
  }
  const midY = yBase + Math.round(height * 0.45);
  const mx = Math.round(x0 + leanX * 0.45);
  const mz = Math.round(z0 + leanZ * 0.45);
  g.box(mx - 3, midY, mz - 3, mx + 3, midY + 1, mz + 3, twineFn, 'fabric');
  const topBandY = yBase + Math.round(height * 0.72);
  const tx = Math.round(x0 + leanX * 0.72);
  const tz = Math.round(z0 + leanZ * 0.72);
  g.box(tx - 3, topBandY, tz - 3, tx + 3, topBandY + 1, tz + 3, twineFn, 'fabric');
}

/**
 * Draw a catenary hanging herb garland between two solid eaves/post anchors.
 */
export function drawHerbGarland(g, x0, y0, z0, x1, y1, z1, sag, twineFn, herbColors) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0)));
  let px = x0;
  let py = y0;
  let pz = z0;
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = x0 + (x1 - x0) * t;
    const ny = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * sag;
    const nz = z0 + (z1 - z0) * t;
    drawLine6(g, px, py, pz, nx, ny, nz, twineFn, 'fabric', 0.85);
    px = nx;
    py = ny;
    pz = nz;
  }
  const bunches = herbColors.length;
  for (let b = 0; b < bunches; b += 1) {
    const t = (b + 0.5) / bunches;
    const bx = Math.round(x0 + (x1 - x0) * t);
    const by = Math.round(y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * sag);
    const bz = Math.round(z0 + (z1 - z0) * t);
    const col = herbColors[b];
    // Twine tie + chunky 2x2x5 inverted herb bunch surviving LOD1
    g.box(bx, by - 2, bz, bx + 1, by, bz + 1, twineFn, 'fabric');
    g.box(bx - 1, by - 6, bz - 1, bx + 1, by - 2, bz + 1, (x, y, z) => shadeColorHex(col, 0.88 + 0.22 * hash3(x, y, z, 251)), 'foliage');
    g.box(bx, by - 8, bz, bx + 1, by - 6, bz + 1, shadeColorHex(col, 0.82), 'foliage');
  }
}

/**
 * Draw a flared patinated verdigris bronze bell with hollow interior, hanging iron clapper,
 * and optional moss crown cap.
 */
export function drawVerdigrisBell(g, cx, yRim, cz, bellH, rimR, bronzeFn, ironFn, mossFn = null, hollow = true) {
  for (let dy = 0; dy <= bellH; dy += 1) {
    const t = dy / Math.max(1, bellH);
    // Flared medieval bell profile: broad flared lip -> graceful waist -> domed shoulder
    let r = rimR;
    if (t < 0.22) r = rimR * (1.0 - t * 0.95);
    else if (t < 0.72) r = rimR * (0.79 - (t - 0.22) * 0.42);
    else {
      const k = (t - 0.72) / 0.28;
      r = rimR * 0.58 * Math.sqrt(Math.max(0, 1 - k * k * 0.92));
    }
    const innerR = (!hollow || t > 0.76) ? 0 : Math.max(1.2, r - 2.1);
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.05) continue;
        if (innerR > 0 && d < innerR) continue;
        const px = cx + dx;
        const py = yRim + dy;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        if (mossFn && t > 0.78 && hash2(px >> 1, pz >> 1, 263) > 0.54) {
          g.set(px, py, pz, mossFn(px, py, pz), 'foliage');
        } else {
          // Raised decorative rune molding bands around flared lip & shoulder
          const isBand = dy === 2 || dy === Math.round(bellH * 0.68);
          const col = isBand ? shadeColorHex(bronzeFn(px, py, pz), 1.15) : bronzeFn(px, py, pz);
          g.set(px, py, pz, col, 'brass');
        }
      }
    }
  }
  // Crown suspension loop connecting upwards into yoke beam
  g.box(cx - 2, yRim + bellH, cz - 2, cx + 2, yRim + bellH + 3, cz + 2, ironFn, 'iron');
  // Iron clapper bar suspended straight down from inner bell crown (6-connected!)
  g.box(cx, yRim - 2, cz, cx + 1, yRim + Math.round(bellH * 0.8), cz + 1, ironFn, 'iron');
  g.box(cx - 1, yRim - 3, cz - 1, cx + 2, yRim, cz + 2, ironFn, 'iron');
}

/**
 * Build a finalized Mistfen handle with strict LOD0 & LOD1 pruning checks, inspectGrid hook,
 * walkable SurfaceSpan metadata, and dry fluidContainer declarations.
 */
export function finishMistfenHandle(entryId, g, ctx = {}, meta = {}) {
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
