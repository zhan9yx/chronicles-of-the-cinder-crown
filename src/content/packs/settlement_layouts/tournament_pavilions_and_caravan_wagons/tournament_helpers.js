/**
 * @file src/content/packs/settlement_layouts/tournament_pavilions_and_caravan_wagons/tournament_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_tournament_pavilions_and_caravan_wagons` (VS = 0.05m).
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

export function hash2(x, z, seed = 101) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 157) {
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
 * Draw a strictly 6-connected line with spherical brush radius so guy-ropes,
 * stay-chains, spokes, banners, and lamp brackets stay connected at LOD0 & LOD1.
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
 * rafters, knee braces, spokes, ropes, and ramp stay-chains survive LOD1 intact.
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
 * Draw a vertical round timber post with optional brass ferrule bands and endgrain cap.
 */
export function drawRoundPost(g, cx, cz, y0, yTop, radius, woodFn, endFn, opts = {}) {
  const {
    matKey = 'timber',
    endMat = 'endgrain',
    capEndgrain = false,
    dampHeight = 0,
    dampFactor = 0.76,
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
 * Draw a spoked caravan wheel in the YZ plane (axle along X, rolling along Z).
 * Uses 2+ voxel thick rims and spokes so both LOD0 and downsampled LOD1 stay
 * crisp, round, and strictly 6-connected.
 */
export function drawSpokedWheelYZ(g, cx, cy, cz, radius, opts = {}) {
  const {
    halfWidth = 2,
    tireThick = 1.6,
    felloeThick = 2.4,
    spokeCount = 8,
    spokeSpan = 1,
    tireFn,
    tireMat = 'iron',
    felloeFn,
    felloeMat = 'timber',
    spokeFn = felloeFn,
    spokeMat = felloeMat,
    hubFn,
    hubMat = 'brass',
    studFn = null,
    studMat = 'brass',
    hubR = 3.4,
    hubExtraW = 2,
  } = opts;

  const rOuter = radius;
  const rTireIn = rOuter - tireThick;
  const rFelloeIn = rTireIn - felloeThick;
  const rCeil = Math.ceil(rOuter + 0.8);

  // Outer forged tire rim + wooden felloe ring
  for (let dy = -rCeil; dy <= rCeil; dy += 1) {
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d > rOuter + 0.2 || d < rFelloeIn) continue;
      const isTire = d >= rTireIn;
      const py = cy + dy;
      const pz = cz + dz;
      for (let dx = -halfWidth; dx <= halfWidth; dx += 1) {
        const px = cx + dx;
        if (!g.inBounds(px, py, pz)) continue;
        if (isTire) {
          const isOuterBand = d >= rOuter - 0.7 && studFn && ((Math.round((Math.atan2(dy, dz) + Math.PI) * 6 / Math.PI) & 1) === 0) && Math.abs(dx) <= 1;
          if (isOuterBand) {
            g.set(px, py, pz, studFn(px, py, pz), studMat);
          } else {
            g.set(px, py, pz, tireFn(px, py, pz), tireMat);
          }
        } else {
          g.set(px, py, pz, felloeFn(px, py, pz), felloeMat);
        }
      }
    }
  }

  // Solid radial spokes (minimum 2 vox thick in X/Y/Z via drawBeam6)
  const spTarget = rFelloeIn + 0.8;
  for (let i = 0; i < spokeCount; i += 1) {
    const a = (i / spokeCount) * Math.PI * 2;
    const ey = Math.round(cy + Math.sin(a) * spTarget);
    const ez = Math.round(cz + Math.cos(a) * spTarget);
    drawBeam6(g, cx - Math.min(1, spokeSpan), cy, cz, cx - Math.min(1, spokeSpan), ey, ez, spokeFn, spokeMat, spokeSpan, 1, 1);
  }

  // Heavy turned nave hub + protruding brass axle cap boss
  const hubCeil = Math.ceil(hubR + 0.6);
  for (let dy = -hubCeil; dy <= hubCeil; dy += 1) {
    for (let dz = -hubCeil; dz <= hubCeil; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d > hubR + 0.15) continue;
      for (let dx = -halfWidth - hubExtraW; dx <= halfWidth + hubExtraW; dx += 1) {
        const px = cx + dx;
        const py = cy + dy;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        const isCap = Math.abs(dx) >= halfWidth + hubExtraW - 1 || (Math.abs(dx) === halfWidth && d >= hubR - 0.9);
        if (isCap && d <= hubR - 0.4) {
          g.set(px, py, pz, hubFn(px, py, pz), hubMat);
        } else if (Math.abs(dx) <= halfWidth + 1) {
          g.set(px, py, pz, isCap ? tireFn(px, py, pz) : felloeFn(px, py, pz), isCap ? tireMat : felloeMat);
        }
      }
    }
  }
}

/**
 * Draw a framed wooden supply/prop crate with corner battens and optional metal straps.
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
 * Draw a coopered wooden barrel with metal hoops (dry solid or dry open top).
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
 * Draw a glazed ceramic amphora/jar with flared rim (dry interior).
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
    capFn = 0xc99c3c,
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
  // Glowing lantern core grounded directly on base saucer
  g.box(lx - halfW + 1, yBot + 1, lz - halfW + 1, lx + halfW - 1, yTop - 1, lz + halfW - 1, glowFn, 'emissive_rune');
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
  for (const ox of [-halfW, halfW]) {
    for (const oz of [-halfW, halfW]) {
      g.box(lx + ox, yBot + 1, lz + oz, lx + ox, yTop - 1, lz + oz, frameFn, frameMat);
    }
  }
}

/**
 * Draw a standing pedestal beacon lantern seated cleanly on `yBase`.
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

  g.box(cx - halfW - 1, yBase, cz - halfW - 1, cx + halfW + 1, yBase + 1, cz + halfW + 1, capFn, capMat);
  const yCore0 = yBase + 2;
  const yCore1 = yCore0 + coreH - 1;
  g.box(cx - halfW + 1, yCore0, cz - halfW + 1, cx + halfW - 1, yCore1, cz + halfW - 1, glowFn, 'emissive_rune');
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
  for (const ox of [-halfW, halfW]) {
    for (const oz of [-halfW, halfW]) {
      g.box(cx + ox, yCore0, cz + oz, cx + ox, yCore1, cz + oz, frameFn, frameMat);
    }
  }
  const yCap = yCore1 + 1;
  g.box(cx - halfW - 1, yCap, cz - halfW - 1, cx + halfW + 1, yCap, cz + halfW + 1, capFn, capMat);
  g.box(cx - halfW, yCap + 1, cz - halfW, cx + halfW, yCap + 2, cz + halfW, capFn, capMat);
  g.box(cx - halfW + 1, yCap + 3, cz - halfW + 1, cx + halfW - 1, yCap + 3, cz + halfW - 1, frameFn, frameMat);
  g.box(cx - 1, yCap + 4, cz - 1, cx, yCap + 6, cz, capFn, capMat);
}

/**
 * Draw a heraldic heater shield mounted on a vertical XY face (`normalZ = +1` or `-1`).
 */
export function drawShieldEmblem(g, cx, yBot, zWall, normalZ, halfW, height, opts = {}) {
  const {
    primaryFn,
    secondaryFn,
    trimFn,
    chargeFn = trimFn,
    primaryMat = 'silk',
    trimMat = 'brass',
  } = opts;

  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const wFrac = t < 0.48 ? Math.sqrt(Math.max(0, t / 0.48)) : 1.0;
    const hw = Math.max(0, Math.round(halfW * wFrac));
    const py = yBot + dy;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const isBorder = Math.abs(dx) === hw || dy === 0 || dy === height - 1 || (Math.abs(dx) === hw - 1 && dy <= 2);
      const isCharge = Math.abs(dx) <= 1 && dy >= Math.floor(height * 0.25) && dy <= Math.floor(height * 0.80)
        || (Math.abs(dy - Math.floor(height * 0.56)) <= 1 && Math.abs(dx) <= Math.floor(halfW * 0.55));
      const px = cx + dx;
      const pz = zWall + normalZ;
      if (!g.inBounds(px, py, pz)) continue;
      if (isBorder) {
        g.set(px, py, zWall, trimFn(px, py, zWall), trimMat);
        g.set(px, py, pz, trimFn(px, py, pz), trimMat);
      } else if (isCharge) {
        g.set(px, py, zWall, chargeFn(px, py, zWall), trimMat);
        g.set(px, py, pz, chargeFn(px, py, pz), trimMat);
      } else {
        const useSec = (dx < 0) ^ (dy > height * 0.55);
        const fn = useSec ? secondaryFn : primaryFn;
        g.set(px, py, zWall, fn(px, py, zWall), primaryMat);
        g.set(px, py, pz, fn(px, py, pz), primaryMat);
      }
    }
  }
}

/**
 * Draw a plump stitched silk/velvet floor cushion seated cleanly on `y0`.
 */
export function drawCushion(g, cx, y0, cz, halfW, halfD, height, fabricFn, trimFn, matKey = 'silk') {
  for (let dy = 0; dy < height; dy += 1) {
    const t = (dy + 0.5) / height;
    const bulge = Math.sin(t * Math.PI);
    const rx = Math.max(1, halfW * (0.82 + bulge * 0.22));
    const rz = Math.max(1, halfD * (0.82 + bulge * 0.22));
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const norm = Math.pow(Math.abs(dx) / rx, 2.4) + Math.pow(Math.abs(dz) / rz, 2.4);
        if (norm > 1.05) continue;
        const px = cx + dx;
        const py = y0 + dy;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        const isPiping = dy === Math.floor(height / 2) && norm > 0.72;
        const isCornerTassel = dy <= 1 && Math.abs(dx) >= Math.floor(rx) - 1 && Math.abs(dz) >= Math.floor(rz) - 1;
        if (isPiping || isCornerTassel) {
          g.set(px, py, pz, trimFn(px, py, pz), 'brass');
        } else {
          g.set(px, py, pz, fabricFn(px, py, pz), matKey);
        }
      }
    }
  }
}

/**
 * Draw a wildflower meadow tuft (emerald foliage stems + tiny bright blooms).
 */
export function drawWildflowerTuft(g, cx, y0, cz, rad, h, grassFn, petalFn, seed = 211) {
  for (let dy = 0; dy < h; dy += 1) {
    const rNow = Math.max(1, Math.round(rad * (1 - dy / (h + 2))));
    for (let dz = -rNow; dz <= rNow; dz += 1) {
      for (let dx = -rNow; dx <= rNow; dx += 1) {
        if (Math.hypot(dx, dz) > rNow + 0.15) continue;
        const px = cx + dx;
        const py = y0 + dy;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        if (dy > 1 && g.get(px, py - 1, pz) === 0) continue;
        if (dy > 2 && hash3(px, py, pz, seed) < 0.28) continue;
        const isBloom = dy >= Math.max(2, h - 2) && hash3(px, py, pz, seed + 17) > 0.62;
        g.set(px, py, pz, isBloom ? petalFn(px, py, pz) : grassFn(px, py, pz), 'foliage');
      }
    }
  }
}

/**
 * Draw a waving swallowtail tournament pennant projecting along `+X` or `-X`
 * from a vertical mast (2 vox thick in Z so LOD1 preserves it cleanly).
 */
export function drawSwallowtailPennant(g, mastX, yMid, mastZ, length, halfH, dirX, primaryFn, secondaryFn, trimFn) {
  for (let i = 1; i <= length; i += 1) {
    const t = i / length;
    const waveZ = Math.round(Math.sin(i * 0.36) * 1.3);
    const hh = Math.max(2, Math.round(halfH * (1 - t * 0.55)));
    const notch = t > 0.72 ? Math.round((t - 0.72) / 0.28 * hh * 0.85) : -1;
    const px = mastX + dirX * i;
    for (let dy = -hh; dy <= hh; dy += 1) {
      if (Math.abs(dy) < notch) continue;
      const py = yMid + dy;
      const pz = mastZ + waveZ;
      const isTrim = Math.abs(dy) === hh;
      const col = isTrim
        ? trimFn(px, py, pz)
        : (Math.abs(dy) <= Math.floor(hh * 0.38) ? secondaryFn(px, py, pz) : primaryFn(px, py, pz));
      const mat = isTrim ? 'brass' : 'silk';
      if (g.inBounds(px, py, pz)) g.set(px, py, pz, col, mat);
      if (g.inBounds(px, py, pz + 1)) g.set(px, py, pz + 1, col, mat);
    }
  }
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
 * Finalize a tournament pavilion / caravan wagon handle with strict rawPruned
 * audits at both LOD0 and downsampled LOD1, inspectGrid hook, walkable SurfaceSpans,
 * and forbidStaticWater enforcement.
 */
export function finishTournamentHandle(entryId, g, ctx = {}, meta = {}) {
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
