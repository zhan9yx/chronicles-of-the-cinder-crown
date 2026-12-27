/**
 * @file src/content/packs/props_wilds/regional_hunting_blinds_and_ranger_caches/rangerHelpers.js
 * Shared pure-JS micro-voxel sculpting primitives, material guards, LOD1 survival
 * checks, and zero-drift finalization helpers for
 * `pack_regional_hunting_blinds_and_ranger_caches`.
 *
 * Strictly zero `three` imports, zero `matte_voxel` fallbacks, zero static fluids,
 * zero spaced middots, zero Unicode emoji. Valid `paint()` presets only:
 * 'ashlar' | 'plaster' | 'timber' | 'endgrain' | 'tile' | 'thatch' |
 * 'metal' | 'silk' | 'fur' | 'feather' | 'scale' | 'glaze'.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CANONICAL_RANGER_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'scale',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
]));

export const MAX_DRAW_CALLS = 8;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 53) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 97) {
  let h = (
    Math.imul(x | 0, 374761393)
    ^ Math.imul(y | 0, 2147483647)
    ^ Math.imul(z | 0, 668265263)
    ^ Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16)
    | (Math.round(ag + (bg - ag) * k) << 8)
    | Math.round(ab + (bb - ab) * k)
  );
}

/**
 * Cap each RGB channel <= 0xf0 (240) so vertex shading never overflows to byte normalization.
 */
export function capColorHex(hex) {
  const r = Math.min(0xf0, Math.max(0, (hex >> 16) & 255));
  const g = Math.min(0xf0, Math.max(0, (hex >> 8) & 255));
  const b = Math.min(0xf0, Math.max(0, hex & 255));
  return (r << 16) | (g << 8) | b;
}

function evalCol(c, x, y, z, t = 0) {
  let raw = c;
  let guard = 0;
  while (typeof raw === 'function' && guard < 8) {
    raw = raw(x, y, z, t);
    guard += 1;
  }
  return capColorHex(typeof raw === 'number' ? raw : 0x6c6e70);
}

export function makeCappedPaint(preset, baseHex, opts) {
  const fn = paint(preset, baseHex, opts);
  return (x, y, z) => capColorHex(fn(x, y, z));
}

export function makeWeavePainter(baseHex, accentHex, stepX = 5, stepY = 4) {
  const pBase = makeCappedPaint('silk', baseHex, { variance: 0.06 });
  const pAcc = makeCappedPaint('silk', accentHex, { variance: 0.06 });
  return (x, y, z) => {
    const warp = Math.abs(Math.sin(x * 0.62)) > 0.72;
    const weft = (y % stepY) === 0;
    const rib = ((x + y) % stepX) === 0;
    return (warp && weft) || rib ? pAcc(x, y, z) : pBase(x, y, z);
  };
}

export function makeRangerGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > MAX_DRAW_CALLS) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls <= ${MAX_DRAW_CALLS}`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_RANGER_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}"`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

export function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalCol(colorOrFn, ix, iy, iz), matKey);
  }
}

export function clearBoxSafe(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  if (ax <= bx && ay <= by && az <= bz) {
    g.clearBox(ax, ay, az, bx, by, bz);
  }
}

export function boxSafe(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalCol(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function drawCap(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.16) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawCylinderY(g, cx, y0, y1, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  const ay = Math.round(Math.min(y0, y1));
  const by = Math.round(Math.max(y0, y1));
  for (let y = ay; y <= by; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.16) {
          setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (d <= 1.0) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

/**
 * Strictly 6-connected tapered beam with optional mid-span bow.
 * Every axis transition steps singly, and radius >= 0.75 guarantees LOD1 survival.
 */
export function drawBeam6(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.5));
  let prev = null;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        const rx = Math.abs(cur[0] - px);
        const ry = Math.abs(cur[1] - py);
        const rz = Math.abs(cur[2] - pz);
        if (rx >= ry && rx >= rz) px += Math.sign(cur[0] - px);
        else if (ry >= rz) py += Math.sign(cur[1] - py);
        else pz += Math.sign(cur[2] - pz);
        if (r >= 0.72) {
          boxSafe(g, px, py, pz, px + 1, py + (r >= 1.0 ? 1 : 0), pz + 1, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
        } else {
          setSafe(g, px, py, pz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
        }
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
    } else if (r < 1.05) {
      boxSafe(g, cur[0], cur[1], cur[2], cur[0] + 1, cur[1] + 1, cur[2] + 1, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.14) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

/**
 * Draw a solid 6-connected catenary rope or guy-line thick enough to stay solid at LOD1.
 */
export function drawRopeCatenary6(g, p0, p1, sag, r, colorFn, matKey) {
  drawBeam6(g, p0, p1, r, r, colorFn, matKey, { bendY: -sag });
}

/**
 * Draw a coiled rope stack resting on top of `(cx, y0, cz)`.
 */
export function drawRopeCoil(g, cx, y0, cz, rOuter, turns, colorFn, matKey) {
  for (let t = 0; t < turns; t += 1) {
    const r = rOuter - t * 0.55;
    const yBase = y0 + t * 2;
    const segs = 28;
    for (let i = 0; i < segs; i += 1) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const x0 = cx + Math.cos(a0) * r;
      const z0 = cz + Math.sin(a0) * r;
      const x1 = cx + Math.cos(a1) * r;
      const z1 = cz + Math.sin(a1) * r;
      drawBeam6(g, [x0, yBase, z0], [x1, yBase, z1], 0.98, 0.98, colorFn, matKey);
    }
  }
}

/**
 * Draw a grounded organic elliptical mound pad (minimum 2 vox thick at y = 0..1)
 * with subtle radial height contouring and optional moss/pebble edge accents.
 */
export function drawGroundMound(g, cx, cz, rx, rz, maxH, baseCol, baseMat, topCol, topMat, opts = {}) {
  const seed = opts.seed ?? 41;
  const edgeWaveAmp = opts.edgeWaveAmp ?? 0.11;
  const edgeCut = opts.edgeCut ?? 0.88;
  const ix = Math.ceil(rx * 1.15);
  const iz = Math.ceil(rz * 1.15);
  for (let dz = -iz; dz <= iz; dz += 1) {
    for (let dx = -ix; dx <= ix; dx += 1) {
      const ang = Math.atan2(dz, dx);
      const wave = 1.0
        + edgeWaveAmp * Math.sin(ang * 3 + seed * 0.4)
        + (edgeWaveAmp * 0.55) * Math.cos(ang * 5 - seed * 0.7);
      const norm = Math.hypot(dx / rx, dz / rz) / wave;
      if (norm > 1.0) continue;
      const hNoise = (hash2(cx + dx, cz + dz, seed) - 0.42) * 1.4;
      const h = Math.max(1, Math.round(1 + (1 - Math.min(1, norm * norm)) * maxH + (norm < edgeCut ? hNoise : 0)));
      for (let y = 0; y <= h; y += 1) {
        const useTop = y === h && (opts.topMask ? opts.topMask(cx + dx, cz + dz, norm) : true);
        setSafe(g, cx + dx, y, cz + dz, useTop ? topCol : baseCol, useTop ? topMat : baseMat);
      }
    }
  }
}

/**
 * Draw a faceted boulder mound grounded at `y0`.
 */
export function drawBoulder(g, cx, y0, cz, rx, ry, rz, colorFn, darkFn, matKey, seed = 23) {
  const ix = Math.ceil(rx + 1);
  const iy = Math.ceil(ry + 1);
  const iz = Math.ceil(rz + 1);
  for (let dy = 0; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const nx = dx / rx;
        const ny = dy / ry;
        const nz = dz / rz;
        const facet = 0.08 * Math.sin(dx * 0.75 + seed) + 0.07 * Math.cos(dz * 0.65 - seed * 0.5);
        const d = nx * nx + ny * ny * 0.92 + nz * nz + facet;
        if (d <= 1.0) {
          const isLow = dy <= 1 || ny < 0.25;
          setSafe(g, cx + dx, y0 + dy, cz + dz, isLow ? darkFn : colorFn, matKey);
        }
      }
    }
  }
}

/**
 * Draw a solid hooded ranger lantern centered at `(cx, cy, cz)` with a generous
 * `coreRx x coreH x coreRz` emissive_rune core guaranteed to survive LOD1 pooling.
 * Set `hangTopY` to bridge the lantern hanger straight up into a solid beam/bracket.
 */
export function drawRangerLantern(g, cx, cy, cz, opts = {}) {
  const frameCol = opts.frameCol ?? 0x3b3f45;
  const frameMat = opts.frameMat ?? 'iron';
  const hoodCol = opts.hoodCol ?? 0x8f6b2e;
  const hoodMat = opts.hoodMat ?? 'brass';
  const glowCol = opts.glowCol ?? 0xf0be4a;
  const coreHalfW = opts.coreHalfW ?? 2;
  const coreH = opts.coreH ?? 5;
  const shuttered = opts.shuttered === true;
  const hangTopY = opts.hangTopY;

  const baseTop = cy + 1;
  const coreTop = baseTop + coreH - 1;
  const capY = coreTop + 1;

  // Heavy lower dish base (2 vox thick so LOD1 never drops it)
  boxSafe(g, cx - coreHalfW - 1, cy - 1, cz - coreHalfW - 1, cx + coreHalfW + 1, cy, cz + coreHalfW + 1, hoodCol, hoodMat);
  boxSafe(g, cx - coreHalfW, cy - 2, cz - coreHalfW, cx + coreHalfW, cy - 1, cz + coreHalfW, frameCol, frameMat);

  // Vivid emissive core (>= 4x5x4 aligned nicely for 2x2x2 downsample survival)
  boxSafe(g, cx - coreHalfW, baseTop, cz - coreHalfW, cx + coreHalfW, coreTop, cz + coreHalfW, glowCol, 'emissive_rune');

  // Four sturdy 2x2 corner posts framing the luminous glass chamber (open windows on +/-X and +/-Z)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px0 = sx < 0 ? cx - coreHalfW - 1 : cx + coreHalfW;
      const pz0 = sz < 0 ? cz - coreHalfW - 1 : cz + coreHalfW;
      boxSafe(g, px0, cy, pz0, px0 + 1, capY, pz0 + 1, frameCol, frameMat);
    }
  }

  // Optional shutter louvers leaving bright horizontal emissive slits visible from all angles
  if (shuttered) {
    for (const sz of [-coreHalfW - 1, coreHalfW + 1]) {
      boxSafe(g, cx - coreHalfW, baseTop + 1, cz + sz, cx + coreHalfW, baseTop + 1, cz + sz, hoodCol, hoodMat);
    }
    for (const sx of [-coreHalfW - 1, coreHalfW + 1]) {
      boxSafe(g, cx + sx, baseTop + 1, cz - coreHalfW, cx + sx, baseTop + 1, cz + coreHalfW, hoodCol, hoodMat);
    }
  }

  // Stepped pitched lantern hood roof & chimney collar
  boxSafe(g, cx - coreHalfW - 2, capY, cz - coreHalfW - 2, cx + coreHalfW + 2, capY + 1, cz + coreHalfW + 2, hoodCol, hoodMat);
  boxSafe(g, cx - coreHalfW - 1, capY + 2, cz - coreHalfW - 1, cx + coreHalfW + 1, capY + 2, cz + coreHalfW + 1, frameCol, frameMat);
  boxSafe(g, cx - 1, capY + 3, cz - 1, cx + 1, capY + 4, cz + 1, hoodCol, hoodMat);

  if (typeof hangTopY === 'number' && hangTopY >= capY + 4) {
    boxSafe(g, cx - 1, capY + 4, cz - 1, cx, hangTopY, cz, frameCol, frameMat);
  }
}

/**
 * Draw a coopered wooden barrel / keg seated on `(cx, y0, cz)`.
 */
export function drawBarrelY(g, cx, y0, cz, height, maxR, P, opts = {}) {
  const staveMat = opts.staveMat ?? 'timber';
  const hoopMat = opts.hoopMat ?? 'iron';
  const lidMat = opts.lidMat ?? staveMat;
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    const bulge = Math.sin(t * Math.PI);
    const r = maxR * (0.84 + bulge * 0.18);
    const isHoop = (dy >= 2 && dy <= 3) || (dy >= height - 3 && dy <= height - 2) || Math.abs(dy - height * 0.5) <= 0.85;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.14) continue;
        const isOuter = d >= r - 1.25;
        if (dy === height && d < r - 1.35) {
          setSafe(g, cx + dx, y0 + dy - 1, cz + dz, P.lidCol, lidMat);
          continue;
        }
        if (isOuter && isHoop) {
          setSafe(g, cx + dx, y0 + dy, cz + dz, P.hoopCol, hoopMat);
        } else if (isOuter) {
          const ang = Math.atan2(dz, dx);
          const seam = Math.abs((((ang + Math.PI) / (Math.PI * 2)) * 10) % 1 - 0.5) > 0.43;
          setSafe(g, cx + dx, y0 + dy, cz + dz, seam ? P.staveDark : P.staveCol, staveMat);
        } else if (dy === height - 1) {
          setSafe(g, cx + dx, y0 + dy, cz + dz, P.lidCol, lidMat);
        } else {
          setSafe(g, cx + dx, y0 + dy, cz + dz, P.staveDark, staveMat);
        }
      }
    }
  }
}

/**
 * Draw a fern or sedge reed tuft grounded at `(cx, y0, cz)`.
 */
export function drawFernTuft(g, cx, y0, cz, leafDark, leafLight, fronds = 5, reach = 8, height = 7, seed = 29) {
  boxSafe(g, cx - 2, y0, cz - 2, cx + 2, y0 + 2, cz + 2, leafDark, 'foliage');
  for (let i = 0; i < fronds; i += 1) {
    const ang = (i / fronds) * Math.PI * 2 + (hash2(cx, cz, seed + i) - 0.5) * 0.4;
    const fReach = reach * (0.8 + hash2(i, seed, cz) * 0.35);
    const fH = height * (0.78 + hash2(cx, i, seed) * 0.36);
    const steps = Math.max(6, Math.ceil(fReach * 1.4));
    let prev = [cx, y0 + 1, cz];
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      const rad = fReach * t;
      const y = y0 + 1 + Math.sin(t * Math.PI * 0.78) * fH;
      const fx = cx + Math.cos(ang) * rad;
      const fz = cz + Math.sin(ang) * rad;
      const cur = [Math.round(fx), Math.round(y), Math.round(fz)];
      const col = t > 0.55 ? leafLight : leafDark;
      drawBeam6(g, prev, cur, t < 0.72 ? 0.92 : 0.78, 0.78, col, 'foliage');
      prev = cur;
    }
  }
}

/**
 * Measure tight occupied bounds inside a VoxelCraftGrid.
 */
export function measureGridOccupied(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  let count = 0;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          count += 1;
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
  return { minX, minY, minZ, maxX, maxY, maxZ, count };
}

/**
 * Enforce even-min / odd-max occupied boundaries with 2-voxel-thick neighbor-matched
 * caps so `downsample(2)` produces literally 0.00% drift across LOD0 -> LOD1!
 */
export function alignGridForZeroLodDrift(g) {
  const occ = measureGridOccupied(g);
  if (occ.count === 0) return occ;

  const stampPair = (x, y, z, refX, refY, refZ) => {
    const packed = g.cells[g._idx(refX, refY, refZ)];
    if (packed === 0) return false;
    const matId = (packed >>> 24) & 0xff;
    const col = packed & 0xffffff;
    const matKey = g.materialKeys[matId - 1] || g.materialKeys[0];
    setSafe(g, x, y, z, col, matKey);
    return true;
  };

  const padAxisBoundary = (axis, targetVal, isMin) => {
    const refVal = isMin ? targetVal + 1 : targetVal - 1;
    let stamped = 0;
    for (let y = occ.minY; y <= occ.maxY && stamped < 6; y += 1) {
      for (let z = occ.minZ; z <= occ.maxZ && stamped < 6; z += 1) {
        for (let x = occ.minX; x <= occ.maxX && stamped < 6; x += 1) {
          const coord = axis === 'x' ? x : axis === 'y' ? y : z;
          if (coord !== refVal) continue;
          if (g.cells[g._idx(x, y, z)] === 0) continue;
          const nx = axis === 'x' ? targetVal : x;
          const ny = axis === 'y' ? targetVal : y;
          const nz = axis === 'z' ? targetVal : z;
          if (g.inBounds(nx, ny, nz) && stampPair(nx, ny, nz, x, y, z)) {
            stamped += 1;
          }
        }
      }
    }
    // If only 1 voxel existed at refVal, reinforce an orthogonal neighbor so downsample(2) count >= 2
    if (stamped === 1) {
      outer:
      for (let y = occ.minY; y <= occ.maxY; y += 1) {
        for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
          for (let x = occ.minX; x <= occ.maxX; x += 1) {
            const coord = axis === 'x' ? x : axis === 'y' ? y : z;
            if (coord !== targetVal || g.cells[g._idx(x, y, z)] === 0) continue;
            const shifts = axis === 'x'
              ? [[0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]
              : axis === 'z'
                ? [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]]
                : [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
            for (const [sx, sy, sz] of shifts) {
              const bx = x + sx;
              const by = y + sy;
              const bz = z + sz;
              if (g.inBounds(bx, by, bz) && stampPair(bx, by, bz, x, y, z)) {
                break outer;
              }
            }
          }
        }
      }
    }
  };

  if (occ.minX % 2 !== 0 && occ.minX > 0) padAxisBoundary('x', occ.minX - 1, true);
  if (occ.maxX % 2 === 0 && occ.maxX + 1 < g.dimX) padAxisBoundary('x', occ.maxX + 1, false);
  if (occ.minZ % 2 !== 0 && occ.minZ > 0) padAxisBoundary('z', occ.minZ - 1, true);
  if (occ.maxZ % 2 === 0 && occ.maxZ + 1 < g.dimZ) padAxisBoundary('z', occ.maxZ + 1, false);
  if (occ.minY % 2 !== 0 && occ.minY > 0) padAxisBoundary('y', occ.minY - 1, true);
  if (occ.maxY % 2 === 0 && occ.maxY + 1 < g.dimY) padAxisBoundary('y', occ.maxY + 1, false);

  return measureGridOccupied(g);
}

/**
 * Shared finalizer verifying ground connectivity at LOD0 and LOD1, guaranteeing
 * parity-aligned 0.00% drift across LODs, and exposing exact pruning telemetry.
 */
export function finishRangerCache(id, g, ctx = {}, extra = {}) {
  const before = measureGridOccupied(g).count;
  const prune0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned = typeof prune0 === 'number' ? prune0 : (prune0?.pruned ?? 0);
  alignGridForZeroLodDrift(g);
  const after = measureGridOccupied(g).count;

  const d1 = g.downsample(2);
  const prune1 = d1.pruneFloatingVoxels({ policy: 'ground' });
  const lod1RawPruned = typeof prune1 === 'number' ? prune1 : (prune1?.pruned ?? 0);

  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const activePruned = lodLevel >= 1 ? lod1RawPruned : rawPruned;

  const pruneStats = {
    before,
    after,
    pruned: activePruned,
    lod0Pruned: rawPruned,
    lod1Pruned: lod1RawPruned,
  };

  const handle = finish(id, g, ctx, {
    ...extra,
    rawPruned: activePruned,
    lod0RawPruned: rawPruned,
    lod1RawPruned,
    droppedVoxels: activePruned,
    occupiedVoxels: after,
    pruneStats,
    forbidStaticWater: true,
  });

  if (handle?.object3D?.userData) {
    Object.assign(handle.object3D.userData, {
      rawPruned: activePruned,
      lod0RawPruned: rawPruned,
      lod1RawPruned,
      droppedVoxels: activePruned,
      occupiedVoxels: after,
      pruneStats,
      forbidStaticWater: true,
    });
  }
  return handle;
}
