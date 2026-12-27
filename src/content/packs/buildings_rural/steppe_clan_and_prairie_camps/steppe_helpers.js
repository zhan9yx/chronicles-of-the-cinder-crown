/**
 * @file src/content/packs/buildings_rural/steppe_clan_and_prairie_camps/steppe_helpers.js
 * Shared pure-data micro-voxel sculpting & handle-finalization helpers for
 * `pack_steppe_clan_and_prairie_camps` (VS = 0.05m).
 *
 * Strict hygiene: zero Three imports, zero static fluids, zero fallback matte,
 * canonical semantic material keys only, zero spaced middots, zero Unicode emoji.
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

export function hash2(x, z, seed = 67) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 97) {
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
  return Math.max(ax, az, (ax + az) * 0.70710678) / Math.max(1, radius);
}

export function hexNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az, ax * 0.8660254 + az * 0.5) / Math.max(1, radius);
}

/**
 * Strictly 6-connected line with spherical brush radius so poles, horns,
 * ribs, guy-ropes, arrows, and streamers survive LOD1 pooling intact.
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
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

/**
 * Draw a 6-connected tapered curved arc across polyline control points.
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
 * Draw a solid thick 6-connected rectangular prism stroke along a 3D segment.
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
 * Draw a 6-connected catenary silk ribbon (khatag / banner streamer) strictly >= 2 vox thick
 * along Y and perpendicular axis so it flutters boldly and survives LOD1 intact.
 */
export function drawRibbonCatenary6(g, p0, p1, sagY, driftX, driftZ, heightVox, colorFn, matKey = 'silk') {
  const dist = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const steps = Math.max(6, Math.ceil(dist * 1.4));
  let prev = null;
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const arc = Math.sin(t * Math.PI);
    const wave = Math.sin(t * Math.PI * 3.0) * 0.9;
    const px = p0[0] + (p1[0] - p0[0]) * t + driftX * arc + wave * 0.5;
    const py = p0[1] + (p1[1] - p0[1]) * t - sagY * arc;
    const pz = p0[2] + (p1[2] - p0[2]) * t + driftZ * arc + wave * 0.4;
    const cur = [px, py, pz];
    if (prev) {
      drawBeam6(g, prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], colorFn, matKey, 1, Math.max(1, heightVox - 1), 1);
    }
    prev = cur;
  }
}

/**
 * Draw a horizontal fluttering 2-vox thick silk prayer streamer anchored solidly onto (px, py, pz).
 */
export function drawFlutterStreamer6(g, px, py, pz, lenVox, dirX, dirZ, heightVox, colorFn, seed = 11, matKey = 'silk') {
  let prevX = px;
  let prevY = py;
  let prevZ = pz;
  const h = Math.max(2, heightVox);
  for (let s = 0; s <= lenVox; s += 1) {
    const t = s / Math.max(1, lenVox);
    const waveSide = Math.sin(t * Math.PI * 2.2 + seed * 0.7) * (1.2 + t * 1.5);
    const droop = t * t * 3.8 + Math.sin(t * Math.PI * 3.0 + seed) * 0.7;
    const nx = px + dirX * s + (-dirZ) * waveSide;
    const ny = py - droop;
    const nz = pz + dirZ * s + dirX * waveSide;
    drawBeam6(g, prevX, prevY, prevZ, nx, ny, nz, colorFn, matKey, 1, Math.max(1, h - 1 - (t > 0.78 ? 1 : 0)), 1);
    prevX = nx;
    prevY = ny;
    prevZ = nz;
  }
}

/**
 * Draw a stepped bronze/iron steppe ember brazier bowl grounded directly onto yBase.
 */
export function drawSteppeBrazier(g, bx, yBase, bz, radius, bronzeFn, ironFn, emberFn, tallStand = true) {
  const r = Math.max(3, Math.round(radius));
  let bowlY = yBase;
  if (tallStand) {
    // Tripod splayed forged iron legs grounded solidly at yBase
    g.box(bx - r, yBase, bz - r, bx + r, yBase + 1, bz + r, ironFn, 'iron');
    for (const [ox, oz] of [[-r, -r], [r, -r], [-r, r], [r, r]]) {
      drawLine6(g, bx + ox, yBase + 1, bz + oz, bx + Math.sign(ox) * 2, yBase + 14, bz + Math.sign(oz) * 2, ironFn, 'iron', 0.95);
    }
    g.box(bx - 3, yBase + 8, bz - 3, bx + 3, yBase + 10, bz + 3, bronzeFn, 'brass');
    bowlY = yBase + 13;
  }
  // Wide flared bronze cauldron bowl
  for (let dy = 0; dy <= 5; dy += 1) {
    const cr = r - 1.5 + (dy / 5) * 2.4;
    const inner = dy <= 1 ? 0 : Math.max(0.8, cr - 1.8);
    const lim = Math.ceil(cr + 0.5);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > cr || (inner > 0 && d < inner)) continue;
        const isRim = dy === 5 || dy === 2;
        g.set(bx + dx, bowlY + dy, bz + dz, isRim ? bronzeFn(bx + dx, bowlY + dy, bz + dz) : ironFn(bx + dx, bowlY + dy, bz + dz), isRim ? 'brass' : 'iron');
      }
    }
  }
  // Blazing amber coal mound seated cleanly inside bronze bowl
  g.ellipsoid(bx, bowlY + 4, bz, r * 0.72, 2.2, r * 0.72, emberFn, 'emissive_rune');
  g.ellipsoid(bx, bowlY + 6, bz, r * 0.45, 2.0, r * 0.45, (x, y, z) => (y > bowlY + 6 ? 0xffe490 : emberFn(x, y, z)), 'emissive_rune');
  // Four short brass claw prongs holding rim silhouette
  for (const [ox, oz] of [[-r, 0], [r, 0], [0, -r], [0, r]]) {
    g.box(bx + ox, bowlY + 5, bz + oz, bx + ox + (ox === 0 ? 1 : 0), bowlY + 8, bz + oz + (oz === 0 ? 1 : 0), bronzeFn, 'brass');
  }
}

/**
 * Draw a hanging iron-caged steppe bronze lantern suspended from (lx, yHook, lz).
 */
export function drawHangingLantern(g, lx, yHook, lz, brassFn, ironFn, emberFn) {
  drawLine6(g, lx, yHook, lz, lx, yHook - 3, lz, ironFn, 'iron', 0.65);
  const capY = yHook - 4;
  const botY = capY - 6;
  g.box(lx - 2, capY, lz - 2, lx + 2, capY + 1, lz + 2, brassFn, 'brass');
  g.box(lx - 1, botY + 1, lz - 1, lx + 1, capY - 1, lz + 1, emberFn, 'emissive_rune');
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    g.box(lx + ox, botY, lz + oz, lx + ox, capY, lz + oz, ironFn, 'iron');
  }
  g.box(lx - 2, botY, lz - 2, lx + 2, botY, lz + 2, brassFn, 'brass');
}

/**
 * Ground-pin cardinal footprint pads (2 vox thick in Y, 4x4+ in XZ) so both
 * LOD0 and LOD1 lock exact bounds with minY === 0 and 0.00% drift.
 */
export function pinSteppeFootprint(g, xMin, xMax, zMin, zMax, cx, cz, stoneFn, matKey = 'stone') {
  g.box(xMin, 0, cz - 2, xMin + 3, 1, cz + 2, stoneFn, matKey);
  g.box(xMax - 3, 0, cz - 2, xMax, 1, cz + 2, stoneFn, matKey);
  g.box(cx - 2, 0, zMin, cx + 2, 1, zMin + 3, stoneFn, matKey);
  g.box(cx - 2, 0, zMax - 3, cx + 2, 1, zMax, stoneFn, matKey);
}

/**
 * Shared Windscar Prairie / Steppe Nomad Khanate color & texture palette.
 */
export function makeSteppePalettes(seedBase = 120) {
  const steppeSand = (x, y, z) => {
    const wave = Math.sin(x * 0.09 + z * 0.07) * 0.5 + 0.5;
    const gNoise = hash2(x >> 1, z >> 1, seedBase + 1);
    return lerpColorHex(0xb38d5c, 0xd4b27f, wave * 0.55 + gNoise * 0.45);
  };
  const steppeSoil = (x, y, z) => {
    const gNoise = hash2(x >> 1, z >> 1, seedBase + 3);
    const rut = Math.sin(x * 0.14 - z * 0.11) * 0.5 + 0.5;
    return lerpColorHex(0x6e5438, 0x95744e, rut * 0.4 + gNoise * 0.6);
  };
  const graniteXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x7e7a72,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x4f4c46,
    variation: 0.08,
    seed: seedBase + 7,
  });
  const sandstoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xb99c74,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x786245,
    variation: 0.08,
    seed: seedBase + 11,
  });
  const sandstoneRaw = (x, y, z) => {
    const band = Math.sin(y * 0.24 + x * 0.06) * 0.5 + 0.5;
    const n = hash3(x >> 1, y >> 1, z >> 1, seedBase + 13);
    return lerpColorHex(0x9a7f5b, 0xcdb288, band * 0.65 + n * 0.35);
  };
  const graniteRaw = (x, y, z) => {
    const band = Math.sin(y * 0.2 + z * 0.08) * 0.5 + 0.5;
    const n = hash3(x >> 1, y >> 1, z >> 1, seedBase + 17);
    return lerpColorHex(0x5c5c5a, 0x8d8a82, band * 0.58 + n * 0.42);
  };
  const bleachedBone = (x, y, z) => {
    const ridge = Math.sin(x * 0.32 + y * 0.28 + z * 0.32) * 0.5 + 0.5;
    const tip = hash3(x >> 1, y >> 1, z >> 1, seedBase + 19);
    return lerpColorHex(0xc8bba0, 0xebe3cf, ridge * 0.72 + tip * 0.28);
  };
  const cedarTimber = paint('timber', 0x8b5a34, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 });
  const cedarDark = paint('timber', 0x5c3a21, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.07 });
  const lacquerCrimson = paint('timber', 0x8e2420, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 });
  const endgrain = paint('endgrain', 0xb68652, { variance: 0.07 });
  const hayGold = paint('thatch', 0xc99c3e, { plane: 'xy', variance: 0.09 });
  const feltCream = (x, y, z) => {
    const weave = Math.sin(x * 0.25 + z * 0.25) * 0.02 + Math.sin(y * 0.3) * 0.02;
    const base = lerpColorHex(0xd8ccb2, 0xe8dec8, clamp(0.5 + weave * 10 + hash2(x >> 2, (y + z) >> 2, seedBase + 23) * 0.4 - 0.2, 0, 1));
    return base;
  };
  const brassGold = paint('metal', 0xd6a53a, { variance: 0.06 });
  const brassAged = (x, y, z) => {
    const s = Math.sin(x * 0.19 + y * 0.23 + z * 0.17) * 0.5 + 0.5;
    return lerpColorHex(0x9a6d24, 0xebc052, s * 0.72 + 0.2);
  };
  const ironDark = paint('metal', 0x31363d, { variance: 0.07 });
  const wolfFur = paint('fur', 0x6b6761, { variance: 0.11 });
  const horseHairLight = paint('fur', 0xd8cfc0, { variance: 0.08 });
  const horseHairDark = paint('fur', 0x352a24, { variance: 0.09 });
  const eagleFeather = paint('feather', 0xc89634, { variance: 0.08 });
  const featherTip = paint('feather', 0x4b321d, { variance: 0.08 });
  const silkAzure = paint('silk', 0x2674c4, { variance: 0.06 });
  const silkCrimson = paint('silk', 0xb22825, { variance: 0.06 });
  const silkGold = paint('silk', 0xdeb034, { variance: 0.06 });
  const silkIndigo = paint('silk', 0x243b6e, { variance: 0.06 });
  const silkTeal = paint('silk', 0x257e80, { variance: 0.06 });
  const silkIvory = paint('silk', 0xe6dece, { variance: 0.05 });
  const sageFoliage = (x, y, z) => {
    const n = hash3(x, y, z, seedBase + 37);
    return lerpColorHex(0x4e6638, 0x87995c, n * 0.78 + 0.12);
  };
  const emberGlow = (x, y, z) => {
    const w = Math.sin(x * 0.42 + y * 0.35 + z * 0.38) * 0.5 + 0.5;
    if (w > 0.74) return 0xffe280;
    if (w > 0.44) return 0xff8e26;
    return 0xd64112;
  };

  return {
    steppeSand,
    steppeSoil,
    graniteXZ,
    sandstoneXY,
    sandstoneRaw,
    graniteRaw,
    bleachedBone,
    cedarTimber,
    cedarDark,
    lacquerCrimson,
    endgrain,
    hayGold,
    feltCream,
    brassGold,
    brassAged,
    ironDark,
    wolfFur,
    horseHairLight,
    horseHairDark,
    eagleFeather,
    featherTip,
    silkAzure,
    silkCrimson,
    silkGold,
    silkIndigo,
    silkTeal,
    silkIvory,
    sageFoliage,
    emberGlow,
  };
}

/**
 * Finalize a steppe clan landmark handle while auditing rawPruned at both
 * LOD0 and LOD1, attaching walkable SurfaceSpans, forbidStaticWater, and optional dry fluidContainers.
 */
export function finishSteppeHandle(entryId, g, ctx = {}, meta = {}) {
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
