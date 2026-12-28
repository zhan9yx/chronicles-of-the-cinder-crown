/**
 * @file src/content/packs/settlement_layouts/wilderness_expedition_outposts/expedition_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_wilderness_expedition_outposts` (VS = 0.05m).
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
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

export function hash2(x, z, seed = 97) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 149) {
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
 * Draw a strictly 6-connected line with optional spherical brush radius so
 * ropes, chains, guy-lines, tripod legs, and net strands stay connected at LOD0 & LOD1.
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
 * Draw a solid 6-connected prism stroke (default 2x2x2 thick) so diagonal
 * rafters, knee braces, tent poles, tripod legs, and ropes survive LOD1 intact.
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
 * Draw a vertical round timber cylinder with optional sawn endgrain cap and
 * damp/salt-stained base darkening.
 */
export function drawRoundPost(g, cx, cz, y0, yTop, radius, woodFn, endFn, opts = {}) {
  const {
    matKey = 'timber',
    endMat = 'endgrain',
    capEndgrain = false,
    dampHeight = 0,
    dampFactor = 0.72,
    barnacleFn = null,
    barnacleY0 = y0 + 1,
    barnacleY1 = y0 + 8,
  } = opts;
  const rCeil = Math.ceil(radius + 0.6);
  for (let y = y0; y <= yTop; y += 1) {
    const r2 = radius * radius + 0.25;
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > r2) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        if (capEndgrain && y === yTop) {
          g.set(px, y, pz, endFn(px, y, pz), endMat);
          continue;
        }
        const isOuter = Math.sqrt(d2) >= radius - 0.85;
        if (barnacleFn && isOuter && y >= barnacleY0 && y <= barnacleY1 && hash3(px, y, pz, 311) > 0.56) {
          g.set(px, y, pz, barnacleFn(px, y, pz), 'stone');
          continue;
        }
        const baseCol = woodFn(px, y, pz);
        const col = dampHeight > 0 && y < y0 + dampHeight
          ? shadeColorHex(baseCol, dampFactor + ((y - y0) / dampHeight) * (1 - dampFactor))
          : baseCol;
        g.set(px, y, pz, col, matKey);
      }
    }
  }
}

/**
 * Draw a framed wooden supply crate with battens and optional metal corner straps.
 */
export function drawCrate(g, x0, y0, z0, x1, y1, z1, woodFn, trimFn, metalFn = null, opts = {}) {
  const { trimMat = 'endgrain', metalMat = 'iron' } = opts;
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (!g.inBounds(x, y, z)) continue;
        const onX = x === x0 || x === x1;
        const onY = y === y0 || y === y1;
        const onZ = z === z0 || z === z1;
        const edgeCount = (onX ? 1 : 0) + (onY ? 1 : 0) + (onZ ? 1 : 0);
        if (edgeCount === 0) continue;
        if (edgeCount === 3 && metalFn) {
          g.set(x, y, z, metalFn(x, y, z), metalMat);
        } else if (edgeCount >= 2) {
          g.set(x, y, z, (trimFn || woodFn)(x, y, z), trimMat);
        } else {
          const diagZ = onZ && Math.abs((x - x0) - (y - y0)) <= 1;
          const diagX = onX && Math.abs((z - z0) - (y - y0)) <= 1;
          if (diagZ || diagX) {
            g.set(x, y, z, (trimFn || woodFn)(x, y, z), 'timber');
          } else {
            g.set(x, y, z, woodFn(x, y, z), 'timber');
          }
        }
      }
    }
  }
}

/**
 * Draw a coiled hemp rope stacked neatly on a flat surface at y0.
 */
export function drawRopeCoil(g, cx, y0, cz, outerR, layers, ropeFn, matKey = 'fabric', innerR = 1.6) {
  const rMax = Math.ceil(outerR + 0.5);
  for (let dy = 0; dy < layers; dy += 1) {
    const y = y0 + dy;
    const lr = outerR - dy * 0.45;
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d < innerR || d > lr + 0.15) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        const twist = Math.sin(Math.atan2(dz, dx) * 8 + d * 2.2 + dy * 1.4) * 0.5 + 0.5;
        const col = shadeColorHex(ropeFn(px, y, pz), 0.84 + twist * 0.24);
        g.set(px, y, pz, col, matKey);
      }
    }
  }
}

/**
 * Draw a coopered wooden barrel with metal hoops (dry open top optional).
 */
export function drawBarrel(g, cx, y0, cz, opts = {}) {
  const {
    radius = 3.2,
    height = 10,
    woodFn,
    hoopFn,
    hoopMat = 'iron',
    topFn,
    topMat = 'endgrain',
    openTop = false,
  } = opts;
  const rMax = Math.ceil(radius + 0.8);
  for (let dy = 0; dy < height; dy += 1) {
    const y = y0 + dy;
    const t = dy / Math.max(1, height - 1);
    const r = radius + Math.sin(t * Math.PI) * 0.55;
    const isHoop = dy === 1 || dy === 2 || dy === height - 3 || dy === height - 2;
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.15) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        const isRim = d >= r - 0.95;
        if (dy === height - 1) {
          if (isRim) {
            g.set(px, y, pz, woodFn(px, y, pz), 'timber');
          } else if (!openTop) {
            g.set(px, y, pz, (topFn || woodFn)(px, y, pz), topMat);
          }
          continue;
        }
        if (openTop && dy === height - 2 && !isRim) {
          g.set(px, y, pz, (topFn || woodFn)(px, y, pz), topMat);
          continue;
        }
        if (isHoop && isRim) {
          g.set(px, y, pz, hoopFn(px, y, pz), hoopMat);
        } else {
          g.set(px, y, pz, woodFn(px, y, pz), 'timber');
        }
      }
    }
  }
}

/**
 * Draw a glazed ceramic amphora/crock jar with narrow neck and flared rim.
 */
export function drawGlazedJar(g, cx, y0, cz, height, maxR, glazeFn, rimFn = glazeFn) {
  const rCeil = Math.ceil(maxR + 0.8);
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    let r;
    if (t < 0.2) r = maxR * (0.62 + t * 1.4);
    else if (t < 0.68) r = maxR * (0.90 + Math.sin(((t - 0.2) / 0.48) * Math.PI) * 0.14);
    else if (t < 0.88) r = maxR * (0.84 - ((t - 0.68) / 0.20) * 0.40);
    else r = maxR * (0.50 + ((t - 0.88) / 0.12) * 0.18);
    const y = y0 + dy;
    const isRim = dy >= height - 1;
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.12) continue;
        if (isRim && d < Math.max(0.4, r - 1.5)) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        g.set(px, y, pz, isRim ? rimFn(px, y, pz) : glazeFn(px, y, pz), 'glaze');
      }
    }
  }
}

/**
 * Draw a hanging caged brass/iron lantern anchored strictly up into `yChainTop`
 * with a solid 2x2 chain so LOD0 & LOD1 stay 6-connected and luminous.
 */
export function drawHangingLantern(g, lx, yCenter, lz, yChainTop, opts = {}) {
  const {
    frameFn = 0x2c3038,
    frameMat = 'iron',
    capFn = 0xc59a3a,
    capMat = 'brass',
    glowFn = 0xffc656,
    glassFn = null,
    halfW = 2,
    halfH = 3,
    chainMat = frameMat,
  } = opts;

  const yTop = yCenter + halfH + 1;
  const yBot = yCenter - halfH - 1;

  if (yChainTop > yTop) {
    g.box(lx - 1, yTop + 1, lz - 1, lx, yChainTop, lz, frameFn, chainMat);
  }
  // Stepped hood cap
  g.box(lx - halfW - 1, yTop, lz - halfW - 1, lx + halfW + 1, yTop, lz + halfW + 1, capFn, capMat);
  g.box(lx - halfW, yTop + 1, lz - halfW, lx + halfW, yTop + 1, lz + halfW, frameFn, frameMat);
  g.box(lx - 1, yTop + 2, lz - 1, lx, yTop + 2, lz, capFn, capMat);
  // Base saucer & finial
  g.box(lx - halfW, yBot, lz - halfW, lx + halfW, yBot, lz + halfW, capFn, capMat);
  g.box(lx - 1, yBot - 1, lz - 1, lx, yBot - 1, lz, frameFn, frameMat);
  // Glowing lantern core (grounded directly on base saucer!)
  g.box(lx - halfW + 1, yBot + 1, lz - halfW + 1, lx + halfW - 1, yTop - 1, lz + halfW - 1, glowFn, 'emissive_rune');
  // Optional tinted glass panels
  if (glassFn) {
    for (let y = yBot + 1; y <= yTop - 1; y += 1) {
      for (let d = -halfW + 1; d <= halfW - 1; d += 1) {
        g.set(lx + d, y, lz + halfW, glassFn(lx + d, y, lz + halfW), 'glass');
        g.set(lx + d, y, lz - halfW, glassFn(lx + d, y, lz - halfW), 'glass');
        g.set(lx + halfW, y, lz + d, glassFn(lx + halfW, y, lz + d), 'glass');
        g.set(lx - halfW, y, lz + d, glassFn(lx - halfW, y, lz + d), 'glass');
      }
    }
  }
  // Four corner cage ribs
  for (const ox of [-halfW, halfW]) {
    for (const oz of [-halfW, halfW]) {
      g.box(lx + ox, yBot + 1, lz + oz, lx + ox, yTop - 1, lz + oz, frameFn, frameMat);
    }
  }
}

/**
 * Draw a standing pedestal beacon lantern (for dock masts, alpine camp corners, etc.)
 * seated cleanly on `yBase`.
 */
export function drawBeaconCage(g, cx, yBase, cz, opts = {}) {
  const {
    capFn = 0xc99c3c,
    capMat = 'brass',
    frameFn = 0x2d323a,
    frameMat = 'iron',
    glowFn = 0xffca58,
    glassFn = null,
    halfW = 3,
    coreH = 7,
  } = opts;

  // Lower deck plate & rim
  g.box(cx - halfW - 1, yBase, cz - halfW - 1, cx + halfW + 1, yBase + 1, cz + halfW + 1, capFn, capMat);
  const yCore0 = yBase + 2;
  const yCore1 = yCore0 + coreH - 1;
  // Bright emissive core grounded directly on plate
  g.box(cx - halfW + 1, yCore0, cz - halfW + 1, cx + halfW - 1, yCore1, cz + halfW - 1, glowFn, 'emissive_rune');
  // Optional glass wrapping sides
  if (glassFn) {
    for (let y = yCore0; y <= yCore1; y += 1) {
      for (let d = -halfW + 1; d <= halfW - 1; d += 1) {
        g.set(cx + d, y, cz + halfW, glassFn(cx + d, y, cz + halfW), 'glass');
        g.set(cx + d, y, cz - halfW, glassFn(cx + d, y, cz - halfW), 'glass');
        g.set(cx + halfW, y, cz + d, glassFn(cx + halfW, y, cz + d), 'glass');
        g.set(cx - halfW, y, cz + d, glassFn(cx - halfW, y, cz + d), 'glass');
      }
    }
  }
  // Corner struts
  for (const ox of [-halfW, halfW]) {
    for (const oz of [-halfW, halfW]) {
      g.box(cx + ox, yCore0, cz + oz, cx + ox, yCore1, cz + oz, frameFn, frameMat);
    }
  }
  // Stepped dome hood + finial
  const yCap = yCore1 + 1;
  g.box(cx - halfW - 1, yCap, cz - halfW - 1, cx + halfW + 1, yCap, cz + halfW + 1, capFn, capMat);
  g.box(cx - halfW, yCap + 1, cz - halfW, cx + halfW, yCap + 2, cz + halfW, capFn, capMat);
  g.box(cx - halfW + 1, yCap + 3, cz - halfW + 1, cx + halfW - 1, yCap + 3, cz + halfW - 1, frameFn, frameMat);
  g.box(cx - 1, yCap + 4, cz - 1, cx, yCap + 6, cz, capFn, capMat);
}

/**
 * Ground-pin cardinal footprint anchors (2-vox thick even-aligned blocks so
 * LOD0 & LOD1 share exact W x H x D bounds with minY === 0 and 0.00% drift).
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  g.box(xMin, 0, cz - 2, xMin + 3, 1, cz + 1, colorFn, matKey);
  g.box(xMax - 3, 0, cz - 2, xMax, 1, cz + 1, colorFn, matKey);
  g.box(cx - 2, 0, zMin, cx + 1, 1, zMin + 3, colorFn, matKey);
  g.box(cx - 2, 0, zMax - 3, cx + 1, 1, zMax, colorFn, matKey);
}

/**
 * Finalize an expedition outpost handle with strict rawPruned audits at both
 * LOD0 and downsampled LOD1, inspectGrid hook, walkable SurfaceSpans, and
 * forbidStaticWater enforcement.
 */
export function finishExpeditionHandle(entryId, g, ctx = {}, meta = {}) {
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
    }
  }

  return handle;
}

export { lerpColorHex, shadeColorHex };
