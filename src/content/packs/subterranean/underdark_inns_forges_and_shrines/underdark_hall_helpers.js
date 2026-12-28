/**
 * @file src/content/packs/subterranean/underdark_inns_forges_and_shrines/underdark_hall_helpers.js
 * Pure-data micro-voxel sculpting and handle-finalization helpers shared by
 * `pack_underdark_inns_forges_and_shrines` (VS = 0.05m, 20 voxels per meter).
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero fallback matte keys, zero spaced middots, zero emoji.
 */

import { buildCraftAssetHandle, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';

export const VOXEL_SIZE_METERS = 0.05;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function hash2(x, z, seed = 53) {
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

export function insideChamfer(dx, dz, hx, hz, cut) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= hx && az <= hz && (ax + az) <= (hx + hz - cut);
}

/**
 * Draw a strictly 6-connected line with optional spherical brush radius so
 * arches, horns, brackets, chains, and ribs stay connected at LOD0 and LOD1.
 */
export function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.95) {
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

export function drawBezier6(g, p0, p1, p2, colorOrFn, matKey, radius = 1.0, steps = 28) {
  let px = p0[0];
  let py = p0[1];
  let pz = p0[2];
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const u = 1 - t;
    const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    const nz = u * u * p0[2] + 2 * u * t * p1[2] + t * t * p2[2];
    const r = typeof radius === 'function' ? radius(t) : radius;
    drawLine6(g, px, py, pz, nx, ny, nz, colorOrFn, matKey, r);
    px = nx;
    py = ny;
    pz = nz;
  }
}

/**
 * Draw a faceted glowing crystal lantern / spire cradled inside 4 metal prongs.
 * Ensures a >= 2-vox core so LOD1 retains luminous saturation and exact peak height.
 */
export function drawCrystalHead(
  g,
  cx,
  yBase,
  cz,
  height,
  rad,
  prongFn,
  socketFn,
  glassFn,
  glowLowHex,
  glowHighHex,
  maxY,
  prongMat = 'forged_metal',
  socketMat = 'iron'
) {
  const topY = Math.min(maxY, yBase + height);
  const irSock = Math.ceil(rad) + 1;
  g.box(cx - irSock, yBase, cz - irSock, cx + irSock, yBase + 1, cz + irSock, socketFn, socketMat);
  g.box(cx - Math.ceil(rad), yBase + 2, cz - Math.ceil(rad), cx + Math.ceil(rad), yBase + 2, cz + Math.ceil(rad), prongFn, prongMat);

  const midY = yBase + Math.round((topY - yBase) * 0.5);
  for (let y = yBase + 2; y <= topY; y += 1) {
    const t = (y - yBase) / Math.max(1, topY - yBase);
    const rOuter = y <= midY
      ? rad
      : Math.max(1.0, rad * (1 - (y - midY) / Math.max(1, topY - midY + 1) * 0.7));
    const ir = Math.ceil(rOuter);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dManhattan = Math.abs(dx) + Math.abs(dz);
        if (dManhattan > rOuter + 0.55) continue;
        const wx = cx + dx;
        const wz = cz + dz;
        if (!g.inBounds(wx, y, wz)) continue;
        const isCore = dManhattan <= Math.max(1, rOuter - 0.65) || y >= topY - 2;
        if (isCore) {
          g.set(wx, y, wz, lerpColorHex(glowLowHex, glowHighHex, clamp(t * 1.1, 0, 1)), 'emissive_rune');
        } else {
          g.set(wx, y, wz, glassFn(wx, y, wz), 'glass');
        }
      }
    }
  }

  for (const [ox, oz] of [[-irSock, 0], [irSock, 0], [0, -irSock], [0, irSock]]) {
    drawLine6(g, cx + ox, yBase + 1, cz + oz, cx + ox, Math.min(midY, topY - 2), cz + oz, prongFn, prongMat, 0.75);
  }
}

/**
 * Draw a flared ribbed iron/brass brazier bowl brimming with dry glowing coals
 * and sculpted flame tongues (emissive_rune, strictly zero static fluid).
 */
export function drawEmberBrazier(g, bx, yBase, bz, bowlRad, flameH, ironFn, brassFn, maxY) {
  const rimY = yBase + 8;
  g.box(bx - bowlRad + 1, yBase, bz - bowlRad + 1, bx + bowlRad - 1, yBase + 2, bz + bowlRad - 1, ironFn, 'iron');
  g.box(bx - bowlRad, yBase + 1, bz - bowlRad, bx + bowlRad, yBase + 2, bz + bowlRad, brassFn, 'brass');

  for (let y = yBase + 3; y <= rimY; y += 1) {
    const f = (y - (yBase + 3)) / 5;
    const rad = Math.round((bowlRad - 1) + f * 2.2);
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad + 0.35) continue;
        if (y >= yBase + 5 && d < rad - 1.6) continue;
        const isRib = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && d >= rad - 1.2;
        const isRim = y >= rimY - 1;
        g.set(
          bx + dx,
          y,
          bz + dz,
          isRim || isRib ? brassFn(bx + dx, y, bz + dz) : ironFn(bx + dx, y, bz + dz),
          isRim || isRib ? 'brass' : 'iron'
        );
      }
    }
  }

  const coalRad = Math.max(2, bowlRad - 1);
  for (let dz = -coalRad; dz <= coalRad; dz += 1) {
    for (let dx = -coalRad; dx <= coalRad; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > coalRad + 0.35) continue;
      const mound = Math.round((1 - d / (coalRad + 0.8)) * 4 + hash2(bx + dx, bz + dz, 37) * 1.6);
      for (let dy = 0; dy <= mound; dy += 1) {
        const wy = Math.min(maxY, yBase + 5 + dy);
        const t = clamp(dy / 5, 0, 1);
        g.set(bx + dx, wy, bz + dz, lerpColorHex(0xc83e10, 0xeda828, t), 'emissive_rune');
      }
    }
  }

  const fStart = rimY - 1;
  const fTop = Math.min(maxY, fStart + flameH);
  const fSpan = Math.max(1, fTop - fStart);
  for (let y = fStart; y <= fTop; y += 1) {
    const t = (y - fStart) / fSpan;
    const rad = Math.max(1.15, (coalRad * 0.74) * (1 - t * 0.62));
    const ir = Math.ceil(rad);
    const swayX = Math.round(Math.sin(t * Math.PI * 1.3) * 0.7);
    const col = lerpColorHex(0xe25014, 0xf0cc52, t);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= rad) {
          g.set(bx + dx + swayX, y, bz + dz, col, 'emissive_rune');
        }
      }
    }
  }
  if (fTop === maxY) {
    const px = bx % 2 === 0 ? bx : bx - 1;
    const pz = bz % 2 === 0 ? bz : bz - 1;
    g.box(px, maxY - 1, pz, px + 1, maxY, pz + 1, 0xf0d260, 'emissive_rune');
  }
  const sTop = Math.min(maxY, rimY + Math.max(3, Math.floor(flameH * 0.45)));
  g.box(bx - coalRad + 1, rimY - 1, bz - 1, bx - Math.max(1, coalRad - 2), sTop, bz + 1, 0xe86c18, 'emissive_rune');
  g.box(bx + Math.max(1, coalRad - 2), rimY - 1, bz - 1, bx + coalRad - 1, sTop - 1, bz + 1, 0xea7c20, 'emissive_rune');
}

/**
 * Draw a vertical notched velvet silk banner with metal crossbar and brass rings,
 * mounted flush against a solid pier face (axis 'z' faces +Z/-Z, 'x' faces +X/-X).
 */
export function drawMountedSilkBanner(
  g,
  axis,
  cx,
  yTop,
  cz,
  sign,
  lenY,
  halfW,
  silkFn,
  trimFn,
  brassFn,
  trimMat = 'forged_metal'
) {
  if (axis === 'z') {
    g.box(cx - halfW - 1, yTop, cz, cx + halfW + 1, yTop + 1, cz + sign * 2, trimFn, trimMat);
    for (const ox of [-halfW, 0, halfW]) {
      g.set(cx + ox, yTop, cz + sign * 2, brassFn(cx + ox, yTop, cz + sign * 2), 'brass');
      g.set(cx + ox, yTop + 1, cz + sign * 2, brassFn(cx + ox, yTop + 1, cz + sign * 2), 'brass');
    }
    for (let dy = 0; dy < lenY; dy += 1) {
      const t = dy / Math.max(1, lenY - 1);
      const hw = Math.max(1, Math.round(halfW * (1 - t * 0.34)));
      const wy = yTop - dy - 1;
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (t > 0.74 && Math.abs(dx) === 0) continue;
        const isEdge = Math.abs(dx) === hw || dy === 0;
        const isStripe = Math.abs(dx) === 1 && t > 0.14 && t < 0.64;
        const mat = isEdge ? trimMat : isStripe ? 'brass' : 'silk';
        const col = isEdge ? trimFn(cx + dx, wy, cz) : isStripe ? brassFn(cx + dx, wy, cz) : silkFn(cx + dx, wy, cz);
        g.set(cx + dx, wy, cz + sign, col, mat);
        if (t < 0.66 || isEdge) {
          g.set(cx + dx, wy, cz + sign * 2, col, mat);
        }
      }
    }
  } else {
    g.box(cx, yTop, cz - halfW - 1, cx + sign * 2, yTop + 1, cz + halfW + 1, trimFn, trimMat);
    for (const oz of [-halfW, 0, halfW]) {
      g.set(cx + sign * 2, yTop, cz + oz, brassFn(cx + sign * 2, yTop, cz + oz), 'brass');
      g.set(cx + sign * 2, yTop + 1, cz + oz, brassFn(cx + sign * 2, yTop + 1, cz + oz), 'brass');
    }
    for (let dy = 0; dy < lenY; dy += 1) {
      const t = dy / Math.max(1, lenY - 1);
      const hw = Math.max(1, Math.round(halfW * (1 - t * 0.34)));
      const wy = yTop - dy - 1;
      for (let dz = -hw; dz <= hw; dz += 1) {
        if (t > 0.74 && Math.abs(dz) === 0) continue;
        const isEdge = Math.abs(dz) === hw || dy === 0;
        const isStripe = Math.abs(dz) === 1 && t > 0.14 && t < 0.64;
        const mat = isEdge ? trimMat : isStripe ? 'brass' : 'silk';
        const col = isEdge ? trimFn(cx, wy, cz + dz) : isStripe ? brassFn(cx, wy, cz + dz) : silkFn(cx, wy, cz + dz);
        g.set(cx + sign, wy, cz + dz, col, mat);
        if (t < 0.66 || isEdge) {
          g.set(cx + sign * 2, wy, cz + dz, col, mat);
        }
      }
    }
  }
}

/**
 * Pin exact even-to-odd outer bounds with 2-vox thick grounded pads so LOD1
 * (2x2x2 pooling) preserves 0.00% bounds drift and minY === 0.
 */
export function pinFootprint(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  g.box(xMin, 0, cz - 3, xMin + 1, 1, cz + 2, colorFn, matKey);
  g.box(xMax - 1, 0, cz - 3, xMax, 1, cz + 2, colorFn, matKey);
  g.box(cx - 3, 0, zMin, cx + 2, 1, zMin + 1, colorFn, matKey);
  g.box(cx - 3, 0, zMax - 1, cx + 2, 1, zMax, colorFn, matKey);
}

/**
 * Measure exact occupied voxel bounds inside a VoxelCraftGrid.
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
 * Finalize a subterranean civic hall landmark handle with explicit
 * floating-voxel pruning verification at both LOD0 and LOD1.
 */
export function finishHallHandle(entryId, g, ctx = {}, meta = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const pruneReport0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned0 = typeof pruneReport0 === 'number' ? pruneReport0 : (pruneReport0?.pruned ?? 0);

  let rawPruned = rawPruned0;
  if (lodLevel > 0) {
    const step = lodLevel === 1 ? 2 : 4;
    const lodGrid = g.downsample(step);
    const pruneReportLod = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    rawPruned = typeof pruneReportLod === 'number' ? pruneReportLod : (pruneReportLod?.pruned ?? 0);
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
  handle.prunedFloatingVoxels = rawPruned;
  handle.rawPruned = rawPruned;
  handle.surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.forbidStaticWater = true;
  handle.fluidContainers = meta.fluidContainers || Object.freeze([]);
  if (meta.buildingMeta) {
    handle.buildingMeta = meta.buildingMeta;
  }

  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.subBiome = meta.subBiome;
      handle.object3D.userData.biomeId = meta.biomeId;
      handle.object3D.userData.atlasBeltId = meta.atlasBeltId;
      handle.object3D.userData.polity = meta.polity;
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.rarityTier = meta.rarityTier;
      handle.object3D.userData.civicRole = meta.civicRole;
      handle.object3D.userData.prunedFloatingVoxels = rawPruned;
      handle.object3D.userData.rawPruned = rawPruned;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.forbidStaticWater = true;
      handle.object3D.userData.fluidContainers = handle.fluidContainers;
      if (meta.buildingMeta) {
        handle.object3D.userData.buildingMeta = meta.buildingMeta;
      }
    }
  }
  return handle;
}
