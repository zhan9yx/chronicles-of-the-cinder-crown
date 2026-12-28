/**
 * @file src/content/packs/settlement_layouts/bandit_forts_and_outlaw_camps/bandit_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_bandit_forts_and_outlaw_camps` (VS = 0.05m).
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

export function hash2(x, z, seed = 79) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 131) {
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
 * chains, brackets, struts, hoist ropes, and stakes never break into diagonal
 * floating islands at LOD0 or LOD1.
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
 * Draw a solid thick 6-connected prism stroke along a 3D segment (2-vox min
 * thickness preserves poles, cross-bracing, ropes, and spikes cleanly at LOD1).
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
 * Draw a rough-hewn vertical timber palisade log with tapered chisel-pointed
 * `endgrain` tip and subtle damp base darkening.
 */
export function drawSharpenedLog(g, cx, cz, y0, yTop, radius, barkFn, endFn, pointHeight = 5) {
  const tipStart = Math.max(y0 + 1, yTop - pointHeight);
  const rCeil = Math.ceil(radius);
  for (let y = y0; y <= yTop; y += 1) {
    const isTip = y >= tipStart;
    const t = isTip ? (y - tipStart) / Math.max(1, yTop - tipStart) : 0;
    const r = isTip ? Math.max(0.65, radius * (1 - t * 0.72)) : radius;
    const r2 = r * r + 0.25;
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        if (dx * dx + dz * dz > r2) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        if (isTip) {
          g.set(px, y, pz, endFn(px, y, pz), 'endgrain');
        } else {
          const baseCol = barkFn(px, y, pz);
          const col = y < y0 + 5 ? shadeColorHex(baseCol, 0.76 + (y - y0) * 0.048) : baseCol;
          g.set(px, y, pz, col, 'timber');
        }
      }
    }
  }
}

/**
 * Draw a bulging coopered barrel with iron hoops and optional recessed open top.
 */
export function drawBarrel(g, cx, y0, cz, opts = {}) {
  const {
    radius = 3.6,
    height = 12,
    woodFn,
    ironFn,
    topFn,
    topMat = 'endgrain',
    openTop = false,
  } = opts;
  const rMax = Math.ceil(radius + 0.8);
  for (let dy = 0; dy < height; dy += 1) {
    const y = y0 + dy;
    const t = dy / Math.max(1, height - 1);
    const bulge = Math.sin(t * Math.PI) * 0.65;
    const r = radius + bulge;
    const isHoop = dy === 1 || dy === 2 || dy === height - 3 || dy === height - 2;
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > r + 0.15) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        const isRim = dist >= r - 0.95;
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
          g.set(px, y, pz, ironFn(px, y, pz), 'iron');
        } else {
          g.set(px, y, pz, woodFn(px, y, pz), 'timber');
        }
      }
    }
  }
}

/**
 * Draw a framed wooden cargo crate with corner battens and iron corner straps.
 */
export function drawCrate(g, x0, y0, z0, x1, y1, z1, woodFn, trimFn, ironFn, matTrim = 'endgrain') {
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const onX = x === x0 || x === x1;
        const onY = y === y0 || y === y1;
        const onZ = z === z0 || z === z1;
        const edgeCount = (onX ? 1 : 0) + (onY ? 1 : 0) + (onZ ? 1 : 0);
        if (edgeCount === 0) continue;
        if (edgeCount >= 2) {
          const isCorner = edgeCount === 3 ||
            ((x === x0 + 1 || x === x1 - 1) && (y === y0 || y === y1) && onZ);
          if (isCorner && ironFn && (edgeCount === 3)) {
            g.set(x, y, z, ironFn(x, y, z), 'iron');
          } else {
            g.set(x, y, z, (trimFn || woodFn)(x, y, z), matTrim);
          }
        } else {
          const nearDiagX = onZ && Math.abs((x - x0) - (y - y0)) <= 1;
          const nearDiagZ = onX && Math.abs((z - z0) - (y - y0)) <= 1;
          if (nearDiagX || nearDiagZ) {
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
 * Draw a hanging caged lantern centered at (lx, yCenter, lz), anchored up into
 * `yChainTop` with a solid 2x2 chain so LOD1 stays connected and luminous.
 */
export function drawHangingLantern(g, lx, yCenter, lz, yChainTop, opts = {}) {
  const {
    frameFn = 0x2c3038,
    frameMat = 'iron',
    capFn = 0xb88f3b,
    capMat = 'brass',
    glowFn = 0xffba44,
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
  g.box(lx - halfW - 1, yTop, lz - halfW - 1, lx + halfW + 1, yTop, lz + halfW + 1, frameFn, frameMat);
  g.box(lx - halfW, yTop + 1, lz - halfW, lx + halfW, yTop + 1, lz + halfW, capFn, capMat);
  g.box(lx - 1, yTop + 2, lz - 1, lx, yTop + 2, lz, frameFn, frameMat);
  // Base saucer & finial
  g.box(lx - halfW, yBot, lz - halfW, lx + halfW, yBot, lz + halfW, frameFn, frameMat);
  g.box(lx - 1, yBot - 1, lz - 1, lx, yBot - 1, lz, capFn, capMat);
  // Glowing lantern core
  g.box(lx - halfW + 1, yBot + 1, lz - halfW + 1, lx + halfW - 1, yTop - 1, lz + halfW - 1, glowFn, 'emissive_rune');
  // Optional tinted glass side shell wrapping the inner flame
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
 * Draw a riveted tripod watchfire brazier bowl with blazing layered ember mound.
 */
export function drawBrazier(g, cx, y0, cz, ironFn, emberFn, opts = {}) {
  const {
    bowlY = y0 + 10,
    radius = 5,
    includeLegs = true,
    flameHeight = 4,
    emberMat = 'emissive_rune',
    legSpread = 5,
  } = opts;

  if (includeLegs) {
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI * 2 + 0.35;
      const fx = Math.round(cx + Math.cos(a) * legSpread);
      const fz = Math.round(cz + Math.sin(a) * legSpread);
      const tx = Math.round(cx + Math.cos(a) * Math.max(2, radius - 1));
      const tz = Math.round(cz + Math.sin(a) * Math.max(2, radius - 1));
      drawBeam6(g, fx, y0, fz, tx, bowlY, tz, ironFn, 'iron', 1, 1, 1);
      g.box(fx - 1, y0, fz - 1, fx + 1, y0 + 1, fz + 1, ironFn, 'iron');
    }
    // Lower iron cross ring
    const ringY = y0 + Math.round((bowlY - y0) * 0.45);
    const rr = Math.max(3, Math.round(legSpread * 0.68));
    for (let dz = -rr; dz <= rr; dz += 1) {
      for (let dx = -rr; dx <= rr; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= rr - 1.1 && d <= rr + 0.35) {
          g.set(cx + dx, ringY, cz + dz, ironFn(cx + dx, ringY, cz + dz), 'iron');
          g.set(cx + dx, ringY + 1, cz + dz, ironFn(cx + dx, ringY + 1, cz + dz), 'iron');
        }
      }
    }
  }

  // Stepped iron fire basket
  for (let dy = 0; dy <= 4; dy += 1) {
    const r = dy === 0 ? Math.max(2, radius - 2) : dy === 1 ? radius - 1 : radius;
    const y = bowlY + dy;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.2) continue;
        if (dy <= 1 || d >= r - 1.35) {
          const isGap = dy === 3 && ((Math.abs(dx) === 1 && Math.abs(dz) > 2) || (Math.abs(dz) === 1 && Math.abs(dx) > 2));
          if (!isGap) {
            g.set(cx + dx, y, cz + dz, ironFn(cx + dx, y, cz + dz), 'iron');
          }
        }
      }
    }
  }

  // Layered glowing ember mound + licking tongues of fire
  const emberR = Math.max(2, radius - 1);
  for (let dy = 0; dy <= flameHeight; dy += 1) {
    const y = bowlY + 2 + dy;
    const r = Math.max(1, emberR - dy * 0.72);
    for (let dz = -emberR; dz <= emberR; dz += 1) {
      for (let dx = -emberR; dx <= emberR; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.1) continue;
        g.set(cx + dx, y, cz + dz, emberFn(cx + dx, y, cz + dz), emberMat);
      }
    }
  }
}

/**
 * Draw a grounded X-crossed spiked cheval-de-frise anti-cavalry barricade
 * oriented along the X axis (`axis === 'x'`) spanning `cx - halfLen .. cx + halfLen`.
 */
export function drawChevalDeFrise(g, cx, y0, cz, halfLen, woodFn, endFn, ironFn) {
  const beamY = y0 + 5;
  // Horizontal spine beam (2x2 solid core)
  g.box(cx - halfLen, beamY, cz - 1, cx + halfLen, beamY + 1, cz + 1, woodFn, 'timber');
  // Iron strap bands securing spine
  for (let x = cx - halfLen + 3; x <= cx + halfLen - 3; x += 6) {
    g.box(x, beamY - 1, cz - 2, x + 1, beamY + 2, cz + 2, ironFn, 'iron');
  }
  // Bristling diagonal X-stakes leaning forward/back and planted solidly at y0
  // (span 1,1,1 gives 2x2x2 cross-section so stakes stay 6-connected at LOD1!)
  for (let x = cx - halfLen + 2; x <= cx + halfLen - 2; x += 6) {
    drawBeam6(g, x, y0, cz - 5, x, y0 + 11, cz + 6, woodFn, 'timber', 1, 1, 1);
    drawBeam6(g, x, y0, cz + 5, x, y0 + 11, cz - 6, woodFn, 'timber', 1, 1, 1);
    // Sharpened pale endgrain stake tips (2x2x2 aligned)
    g.box(x, y0 + 12, cz + 6, x + 1, y0 + 13, cz + 7, endFn, 'endgrain');
    g.box(x, y0 + 12, cz - 7, x + 1, y0 + 13, cz - 6, endFn, 'endgrain');
  }
  // Solid ground chock blocks at both ends so LOD1 keeps full grounding
  g.box(cx - halfLen - 1, y0, cz - 5, cx - halfLen + 2, y0 + 2, cz + 5, woodFn, 'timber');
  g.box(cx + halfLen - 2, y0, cz - 5, cx + halfLen + 1, y0 + 2, cz + 5, woodFn, 'timber');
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
 * Finalize an outlaw stronghold handle with strict rawPruned audits at LOD0
 * and downsampled LOD1, inspectGrid hook, walkable SurfaceSpans, and forbidStaticWater.
 */
export function finishOutlawHandle(entryId, g, ctx = {}, meta = {}) {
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
