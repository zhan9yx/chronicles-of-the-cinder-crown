/**
 * @file src/content/packs/buildings_civic/cinder_abyss_stronghold_architecture/cinder_helpers.js
 * Shared pure-data micro-voxel sculpting & handle-finalization helpers for
 * `pack_cinder_abyss_stronghold_architecture` (VS = 0.05m).
 *
 * Zero Three imports, zero static fluids, zero fallback matte, canonical semantic keys only.
 */

import {
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE_METERS = 0.05;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function hash2(x, z, seed = 41) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 73) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Normalized flat-front hexagonal distance (<= 1.0 inside).
 */
export function hexNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az, ax * 0.8660254 + az * 0.5) / Math.max(1, radius);
}

/**
 * Normalized octagonal distance (<= 1.0 inside).
 */
export function octNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678) / Math.max(1, radius);
}

/**
 * Strictly 6-connected line with optional spherical brush radius so slender
 * horns, bones, chains, cage bars, and halo arches survive LOD1 pooling intact.
 */
export function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.75) {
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
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

/**
 * Draw a 6-connected tapered curved arc sampled smoothly across control points.
 */
export function drawPolylineTapered6(g, pts, radii, colorOrFn, matKey) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const r0 = radii[i];
    const r1 = radii[i + 1];
    const segLen = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2])));
    const steps = Math.max(2, segLen);
    let prev = p0;
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      const cur = [
        p0[0] + (p1[0] - p0[0]) * t,
        p0[1] + (p1[1] - p0[1]) * t,
        p0[2] + (p1[2] - p0[2]) * t,
      ];
      const rad = r0 + (r1 - r0) * t;
      drawLine6(g, prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], colorOrFn, matKey, rad);
      prev = cur;
    }
  }
}

/**
 * Draw a solid thick 6-connected prism stroke along a 3D segment.
 */
export function drawBeam6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, halfW = 1, halfH = 1, halfD = 1) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    for (let dy = 0; dy <= halfH; dy += 1) {
      for (let dz = 0; dz <= halfD; dz += 1) {
        for (let dx = 0; dx <= halfW; dx += 1) {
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
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

/**
 * Draw a faceted hexagonal columnar-basalt pillar with fractured angled top.
 */
export function drawHexBasaltColumn(g, cx, cz, y0, y1, radius, colFn, matKey = 'stone', tiltX = 0.08, tiltZ = -0.06) {
  const rCeil = Math.ceil(radius) + 1;
  const topBase = Math.round(y1);
  for (let dz = -rCeil; dz <= rCeil; dz += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const h = hexNorm(dx, dz, radius);
      if (h > 1.0) continue;
      const topY = Math.round(topBase + dx * tiltX + dz * tiltZ);
      const isEdge = h > 0.78;
      for (let y = Math.round(y0); y <= topY; y += 1) {
        if (!g.inBounds(cx + dx, y, cz + dz)) continue;
        let col = colFn(cx + dx, y, cz + dz);
        if (y === topY) col = shadeColorHex(col, 1.16);
        else if (isEdge && y % 9 === 0) col = shadeColorHex(col, 0.78);
        g.set(cx + dx, y, cz + dz, col, matKey);
      }
    }
  }
}

/**
 * Sculpt a stylized bone/ash skull relief facing outward along dirZ (+1 or -1).
 */
export function drawSkullReliefZ(g, sx, syMid, szFace, dirZ, boneFn, darkFn, emberFn) {
  const mask = [
    '.#####.',
    '#######',
    '#E###E#',
    '#E###E#',
    '###.###',
    '.#.#.#.',
    '.#####.',
  ];
  for (let r = 0; r < mask.length; r += 1) {
    const row = mask[r];
    const wy = syMid + (3 - r);
    for (let c = 0; c < row.length; c += 1) {
      const ch = row[c];
      const wx = sx + (c - 3);
      if (ch === '#') {
        g.set(wx, wy, szFace, boneFn(wx, wy, szFace), 'ashlar');
        g.set(wx, wy, szFace - dirZ, shadeColorHex(boneFn(wx, wy, szFace - dirZ), 0.85), 'ashlar');
      } else if (ch === 'E') {
        g.set(wx, wy, szFace, emberFn(wx, wy, szFace, 0.92), 'emissive_rune');
        g.set(wx, wy, szFace - dirZ, emberFn(wx, wy, szFace - dirZ, 1.0), 'emissive_rune');
      } else if (r === 4 || r === 5) {
        g.set(wx, wy, szFace - dirZ, darkFn(wx, wy, szFace - dirZ), 'iron');
      }
    }
  }
}

/**
 * Sculpt a tattered billowing crimson cult banner hung from an iron crossbar
 * mounted strictly onto wallZ along dirZ (+1 or -1). Minimum 2-vox thickness
 * guarantees LOD1 survival with zero floating pixels.
 */
export function drawTatteredBannerZ(
  g,
  cx,
  wallZ,
  dirZ,
  yTop,
  height,
  halfW,
  fabricFn,
  trimFn,
  ironFn,
  brassFn,
  seed = 13
) {
  const barZ0 = wallZ;
  const barZ1 = wallZ + dirZ * 3;
  const zMinB = Math.min(barZ0, barZ1);
  const zMaxB = Math.max(barZ0, barZ1);
  // Heavy iron mounting bar and wall brackets
  g.box(cx - halfW - 2, yTop, zMinB, cx + halfW + 2, yTop + 1, zMaxB, ironFn, 'iron');
  for (const bx of [cx - halfW - 2, cx + halfW + 2]) {
    g.box(bx, yTop, zMaxB - (dirZ > 0 ? 1 : 0), bx, yTop + 2, zMaxB, brassFn, 'brass');
  }
  g.box(cx - halfW, yTop - 1, zMinB, cx - halfW + 1, yTop + 1, zMaxB, brassFn, 'brass');
  g.box(cx + halfW - 1, yTop - 1, zMinB, cx + halfW, yTop + 1, zMaxB, brassFn, 'brass');

  const clothZ = wallZ + dirZ * 2;
  for (let row = 0; row < height; row += 1) {
    const wy = yTop - 1 - row;
    const t = row / Math.max(1, height - 1);
    const wave = Math.round(Math.sin(t * Math.PI * 2.2 + seed * 0.3) * 0.7);
    const wz = clothZ + dirZ * wave;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      // Diagonal tattered swallowtail notch at bottom
      const absX = Math.abs(dx);
      const cutThreshold = 0.72 + (absX / Math.max(1, halfW)) * 0.24 - Math.sin(dx * 1.4 + seed) * 0.08;
      if (t > cutThreshold) continue;
      // Small side rip near middle-lower edge
      if (t > 0.48 && t < 0.62 && absX >= halfW - 1 && ((dx > 0) === (seed % 2 === 0))) continue;

      const isEdge = absX === halfW && t < 0.72;
      const isTopBand = row === 0 || row === 1;
      const isEmblem = dx === 0 && row >= 5 && row <= Math.floor(height * 0.56);
      const isCrossBar = Math.abs(dx) <= Math.max(2, halfW - 2) && row === Math.floor(height * 0.28);
      const isTrim = isEdge || isTopBand || isEmblem || isCrossBar;
      const col = isTrim ? trimFn(cx + dx, wy, wz) : fabricFn(cx + dx, wy, wz);
      const mat = isTrim && (isTopBand || isEmblem || isCrossBar) ? 'brass' : 'fabric';
      g.set(cx + dx, wy, wz, col, mat);
      // 2-vox thick backing layer so LOD1 keeps crisp waving cloth
      g.set(cx + dx, wy, wz - dirZ, shadeColorHex(col, 0.88), mat);
    }
  }
}

/**
 * Sculpt a cantilevered or pedestal forged-iron ember brazier (ZERO static fluids).
 */
export function drawEmberBrazier(
  g,
  bx,
  yBase,
  bz,
  radius,
  ironFn,
  forgedFn,
  brassFn,
  emberFn,
  addCage = true
) {
  const r = Math.max(3, Math.round(radius));
  // Pedestal collar
  g.box(bx - r + 1, yBase, bz - r + 1, bx + r - 1, yBase + 2, bz + r - 1, forgedFn, 'forged_metal');
  // Flared forged-iron bowl
  g.box(bx - r, yBase + 3, bz - r, bx + r, yBase + 5, bz + r, ironFn, 'iron');
  g.box(bx - r - 1, yBase + 6, bz - r - 1, bx + r + 1, yBase + 7, bz + r + 1, forgedFn, 'forged_metal');
  // Brass rivet band
  g.box(bx - r - 1, yBase + 5, bz - r - 1, bx + r + 1, yBase + 5, bz + r + 1, brassFn, 'brass');
  // Recessed interior bed filled with blazing ember coals (emissive_rune)
  g.clearBox(bx - r + 1, yBase + 5, bz - r + 1, bx + r - 1, yBase + 7, bz + r - 1);
  g.box(bx - r + 1, yBase + 4, bz - r + 1, bx + r - 1, yBase + 6, bz + r - 1, (x, y, z) => {
    const hT = clamp((y - (yBase + 4)) / 4, 0, 1);
    return emberFn(x, y, z, hT);
  }, 'emissive_rune');
  g.ellipsoid(bx, yBase + 8, bz, r * 0.72, r * 0.9, r * 0.72, (x, y, z) => {
    const hT = clamp((y - (yBase + 5)) / (r + 3), 0, 1);
    return emberFn(x, y, z, hT);
  }, 'emissive_rune');
  // Corner iron rim prongs / optional cage
  const topH = addCage ? yBase + 7 + Math.round(r * 2.1) : yBase + 10;
  for (const [ox, oz] of [[-r - 1, -r - 1], [r + 1, -r - 1], [-r - 1, r + 1], [r + 1, r + 1]]) {
    if (addCage) {
      drawLine6(g, bx + ox, yBase + 7, bz + oz, bx + Math.sign(ox) * (r - 1), topH, bz + Math.sign(oz) * (r - 1), ironFn, 'iron', 1.15);
    } else {
      g.box(bx + ox, yBase + 7, bz + oz, bx + ox, yBase + 10, bz + oz, forgedFn, 'forged_metal');
      g.set(bx + ox, yBase + 11, bz + oz, 0xd8a24a, 'brass');
    }
  }
  if (addCage) {
    g.box(bx - r + 1, topH, bz - r + 1, bx + r - 1, topH + 1, bz + r - 1, forgedFn, 'forged_metal');
    g.box(bx - r + 2, topH + 2, bz - r + 2, bx + r - 2, topH + 2, bz + r - 2, brassFn, 'brass');
    g.box(bx - 1, topH + 3, bz - 1, bx + 1, topH + 5, bz + 1, ironFn, 'iron');
  }
}

/**
 * Shared volcanic & royal material palettes tuned for dramatic endgame chiaroscuro.
 */
export function makeCinderPalettes(seedBase = 100) {
  const basaltStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x353740,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x1a1c22,
    variation: 0.08,
    seed: seedBase + 1,
  });
  const basaltXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x2f323b,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x17191f,
    variation: 0.08,
    seed: seedBase + 3,
  });
  const basaltZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x333640,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x181a20,
    variation: 0.08,
    seed: seedBase + 5,
  });
  const basaltRaw = (x, y, z) => {
    const w = Math.sin(x * 0.14 + z * 0.16) * 0.5 + 0.5;
    const h = Math.sin(y * 0.22 - x * 0.09) * 0.5 + 0.5;
    const base = lerpColorHex(0x25272e, 0x454853, w * 0.65 + h * 0.35);
    return (Math.floor(y / 8) % 2 === 0) ? shadeColorHex(base, 0.94) : shadeColorHex(base, 1.04);
  };
  const obsidianGloss = (x, y, z) => {
    const streak = Math.sin(x * 0.19 - y * 0.15 + z * 0.21) * 0.5 + 0.5;
    const glint = Math.cos(x * 0.11 + z * 0.13 + y * 0.25) > 0.72 ? 0.22 : 0;
    return lerpColorHex(0x161422, 0x3b3556, clamp(streak * 0.68 + glint, 0, 1));
  };
  const ashlarDark = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x464852,
    plane: 'xy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x22232a,
    variation: 0.07,
    seed: seedBase + 11,
  });
  const slateTile = (x, y, z) => {
    const row = Math.floor(y / 4);
    const col = Math.floor((x + z + (row & 1) * 3) / 6);
    const shift = hash2(col, row, seedBase + 17);
    return lerpColorHex(0x282730, 0x453d47, shift * 0.75 + 0.15);
  };
  const ironCharred = paint('metal', 0x323640, { plane: 'xy', variance: 0.08 });
  const forgedIron = paint('metal', 0x22252d, { plane: 'zy', variance: 0.07 });
  const brassTarnished = (x, y, z) => {
    const s = Math.sin(x * 0.18 + y * 0.21 + z * 0.19) * 0.5 + 0.5;
    return lerpColorHex(0x7c5823, 0xdca74c, s * 0.72 + 0.18);
  };
  const gildedBronze = (x, y, z) => {
    const s = Math.sin(x * 0.2 + y * 0.24 - z * 0.17) * 0.5 + 0.5;
    return lerpColorHex(0x9b7029, 0xebc25c, s * 0.75 + 0.18);
  };
  const crimsonCloth = (x, y, z) => {
    const fold = Math.sin(x * 0.45 + y * 0.16) * 0.5 + 0.5;
    return lerpColorHex(0x5b1218, 0xb8282b, fold * 0.78 + 0.12);
  };
  const goldTrim = (x, y, z) => {
    const s = Math.sin(x * 0.25 + y * 0.25) * 0.5 + 0.5;
    return lerpColorHex(0x9c722a, 0xdfb24d, s * 0.65 + 0.25);
  };
  const ashSoil = paint('plaster', 0x2c2220, { plane: 'xz', variance: 0.11 });
  const emberGlow = (x, y, z, heat = 0.75) => {
    const n = Math.sin(x * 0.34 + y * 0.28 + z * 0.31) * 0.5 + 0.5;
    const t = clamp(heat * 0.68 + n * 0.42, 0, 1);
    if (t > 0.78) return 0xffe07d;
    if (t > 0.52) return 0xff8b24;
    if (t > 0.28) return 0xeb4612;
    return 0x991c0b;
  };
  const boneScorched = (x, y, z) => {
    const ridge = Math.sin(x * 0.22 + y * 0.18 + z * 0.2) * 0.5 + 0.5;
    const soot = y < 14 ? clamp((14 - y) / 16, 0, 0.58) : 0;
    const ivory = lerpColorHex(0xb8a88d, 0xe4dac2, ridge * 0.72 + 0.18);
    return lerpColorHex(ivory, 0x3f362e, soot);
  };
  const marbleCreamXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd9d0bc,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x918673,
    variation: 0.05,
    seed: seedBase + 29,
  });
  const marbleCreamXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xded5c2,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x948974,
    variation: 0.05,
    seed: seedBase + 31,
  });
  const marblePlaster = (x, y, z) => {
    const vein = Math.sin(x * 0.17 + y * 0.13 + z * 0.15) * 0.5 + 0.5;
    return lerpColorHex(0xc4b9a3, 0xeae2cf, vein * 0.7 + 0.2);
  };

  return {
    basaltStone,
    basaltXZ,
    basaltZY,
    basaltRaw,
    obsidianGloss,
    ashlarDark,
    slateTile,
    ironCharred,
    forgedIron,
    brassTarnished,
    gildedBronze,
    crimsonCloth,
    goldTrim,
    ashSoil,
    emberGlow,
    boneScorched,
    marbleCreamXY,
    marbleCreamXZ,
    marblePlaster,
  };
}

/**
 * Ground-pin cardinal footprint stones (2 vox thick, natural basalt/ash rubble look)
 * so both LOD0 and LOD1 lock exact bounds with minY === 0 and 0.00% drift.
 */
export function pinVolcanicFootprint(g, xMin, xMax, zMin, zMax, cx, cz, stoneFn, matKey = 'stone') {
  g.box(xMin, 0, cz - 2, xMin + 3, 1, cz + 2, stoneFn, matKey);
  g.box(xMax - 3, 0, cz - 2, xMax, 1, cz + 2, stoneFn, matKey);
  g.box(cx - 2, 0, zMin, cx + 2, 1, zMin + 3, stoneFn, matKey);
  g.box(cx - 2, 0, zMax - 3, cx + 2, 1, zMax, stoneFn, matKey);
}

/**
 * Finalize a stronghold landmark handle while rigorously auditing rawPruned at both
 * LOD0 and LOD1, attaching SurfaceSpans, forbidStaticWater, and optional dry fluidContainers.
 */
export function finishStrongholdHandle(entryId, g, ctx = {}, meta = {}) {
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
    heightGroundShade: meta.heightGroundShade ?? 0.14,
    pivotOrigin: 'feet_bottom_center',
  });

  const prunedCount = lodLevel > 0 ? rawPrunedLod : rawPruned0;
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.rawPruned = prunedCount;
  handle.rawPrunedLod0 = rawPruned0;
  handle.rawPrunedLod1 = lodLevel === 1 ? rawPrunedLod : undefined;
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
      handle.object3D.userData.rawPruned = prunedCount;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.forbidStaticWater = true;
      if (meta.fluidContainers) {
        handle.object3D.userData.fluidContainers = meta.fluidContainers;
      }
    }
  }

  return handle;
}
