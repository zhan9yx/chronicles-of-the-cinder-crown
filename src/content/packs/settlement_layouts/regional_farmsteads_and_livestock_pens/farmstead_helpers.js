/**
 * @file src/content/packs/settlement_layouts/regional_farmsteads_and_livestock_pens/farmstead_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_regional_farmsteads_and_livestock_pens` (VS = 0.05m).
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

export function hash2(x, z, seed = 131) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 197) {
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
 * vines, braces, and brackets remain anchored at LOD0 and LOD1.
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

/**
 * Draw a solid 6-connected prism stroke (default 2x2x2 thick) so diagonal
 * rafters, knee braces, canopy ropes, and ladder rails survive LOD1 intact.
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
 * Draw a vertical round timber post with optional damp darkening near base and endgrain cap.
 */
export function drawRoundPost(g, cx, cz, y0, yTop, radius, woodFn, endFn, opts = {}) {
  const {
    matKey = 'timber',
    endMat = 'endgrain',
    capEndgrain = false,
    dampHeight = 4,
    dampFactor = 0.78,
  } = opts;
  const rCeil = Math.ceil(radius + 0.6);
  const r2 = radius * radius + 0.25;
  for (let y = y0; y <= yTop; y += 1) {
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        if (dx * dx + dz * dz > r2) continue;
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
 * Ground-pin cardinal footprint anchors (4x2x4 even-aligned blocks so
 * LOD0 & LOD1 share exact W x H x D bounds with minY === 0 and 0.00% drift).
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  g.box(xMin, 0, cz - 2, xMin + 3, 1, cz + 1, colorFn, matKey);
  g.box(xMax - 3, 0, cz - 2, xMax, 1, cz + 1, colorFn, matKey);
  g.box(cx - 2, 0, zMin, cx + 1, 1, zMin + 3, colorFn, matKey);
  g.box(cx - 2, 0, zMax - 3, cx + 1, 1, zMax, colorFn, matKey);
}

/**
 * Draw a dry closed-shell wooden feeding trough / oat manger raised on timber legs.
 * Leaves interior cavity strictly empty (zero static fluid voxels).
 */
export function drawDryTimberTrough(g, x0, y0, z0, x1, z1, opts = {}) {
  const {
    legHeight = 4,
    basinHeight = 9,
    wallThick = 2,
    woodFn,
    endFn = woodFn,
    strapFn = null,
    strapMat = 'iron',
    matKey = 'timber',
  } = opts;
  const yFloor = y0 + legHeight;
  const yTop = yFloor + basinHeight - 1;

  // Four sturdy leg trestles grounded onto y0
  for (const lx of [x0 + 2, x1 - 4]) {
    g.box(lx, y0, z0 + 1, lx + 2, yFloor, z0 + 3, woodFn, matKey);
    g.box(lx, y0, z1 - 3, lx + 2, yFloor, z1 - 1, woodFn, matKey);
    g.box(lx, y0 + 1, z0 + 3, lx + 2, y0 + 2, z1 - 3, woodFn, matKey);
  }
  // Solid floor & thick side walls (strictly dry empty cavity inside)
  g.box(x0, yFloor, z0, x1, yFloor + 1, z1, endFn, 'endgrain');
  g.box(x0, yFloor + 2, z0, x1, yTop, z0 + wallThick - 1, woodFn, matKey);
  g.box(x0, yFloor + 2, z1 - wallThick + 1, x1, yTop, z1, woodFn, matKey);
  g.box(x0, yFloor + 2, z0, x0 + wallThick - 1, yTop, z1, woodFn, matKey);
  g.box(x1 - wallThick + 1, yFloor + 2, z0, x1, yTop, z1, woodFn, matKey);

  // Beveled endgrain rim cap
  g.box(x0, yTop, z0, x1, yTop, z0 + wallThick - 1, endFn, 'endgrain');
  g.box(x0, yTop, z1 - wallThick + 1, x1, yTop, z1, endFn, 'endgrain');
  g.box(x0, yTop, z0, x0 + wallThick - 1, yTop, z1, endFn, 'endgrain');
  g.box(x1 - wallThick + 1, yTop, z0, x1, yTop, z1, endFn, 'endgrain');

  // Forged iron corner tie-straps
  if (strapFn) {
    for (const sx of [x0, x1 - 1]) {
      g.box(sx, yFloor + 1, z0, sx + 1, yFloor + 2, z1, strapFn, strapMat);
      g.box(sx, yTop - 2, z0, sx + 1, yTop - 1, z1, strapFn, strapMat);
    }
  }
  return { floorY: yFloor + 2, rimY: yTop };
}

/**
 * Draw a bound rectangular golden hay bale seated cleanly on y0.
 */
export function drawHayBale(g, x0, y0, z0, x1, y1, z1, strawFn, twineFn, matKey = 'thatch', twineMat = 'fabric') {
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (!g.inBounds(x, y, z)) continue;
        const onX = x === x0 || x === x1;
        const onY = y === y0 || y === y1;
        const onZ = z === z0 || z === z1;
        // Soft chamfered bale corners for organic straw silhouette
        if ((onX && onY && onZ) || ((x === x0 || x === x1) && y === y1 && (z === z0 || z === z1))) continue;
        const lenX = x1 - x0;
        const lenZ = z1 - z0;
        const alongX = lenX >= lenZ;
        const pos = alongX ? x - x0 : z - z0;
        const span = alongX ? lenX : lenZ;
        const band1 = Math.round(span * 0.25);
        const band2 = Math.round(span * 0.75);
        const isTwine = (onY || (alongX ? onZ : onX)) && (Math.abs(pos - band1) <= 0 || Math.abs(pos - band2) <= 0);
        if (isTwine) {
          g.set(x, y, z, twineFn(x, y, z), twineMat);
        } else {
          const damp = y === y0 ? 0.82 : y === y1 ? 1.06 : 1.0;
          g.set(x, y, z, shadeColorHex(strawFn(x, y, z), damp), matKey);
        }
      }
    }
  }
}

/**
 * Draw a framed wooden supply crate with corner battens and optional iron brackets.
 */
export function drawCrate(g, x0, y0, z0, x1, y1, z1, woodFn, trimFn, metalFn = null, opts = {}) {
  const { trimMat = 'endgrain', metalMat = 'iron', solid = true } = opts;
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (!g.inBounds(x, y, z)) continue;
        const onX = x === x0 || x === x1;
        const onY = y === y0 || y === y1;
        const onZ = z === z0 || z === z1;
        const edgeCount = (onX ? 1 : 0) + (onY ? 1 : 0) + (onZ ? 1 : 0);
        if (edgeCount === 0 && !solid) continue;
        if (edgeCount === 3 && metalFn) {
          g.set(x, y, z, metalFn(x, y, z), metalMat);
        } else if (edgeCount >= 2) {
          g.set(x, y, z, (trimFn || woodFn)(x, y, z), trimMat);
        } else if (edgeCount === 1) {
          const diagZ = onZ && Math.abs((x - x0) - (y - y0)) <= 1;
          const diagX = onX && Math.abs((z - z0) - (y - y0)) <= 1;
          g.set(x, y, z, (diagZ || diagX ? (trimFn || woodFn) : woodFn)(x, y, z), 'timber');
        } else {
          g.set(x, y, z, woodFn(x, y, z), 'timber');
        }
      }
    }
  }
}

/**
 * Draw a coopered wooden barrel with metal hoops (dry solid or dry open hollow top).
 */
export function drawBarrel(g, cx, y0, cz, opts = {}) {
  const {
    radius = 3.6,
    height = 12,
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
    const r = radius + Math.sin(t * Math.PI) * 0.65;
    const isHoop = dy === 1 || dy === 2 || dy === height - 3 || dy === height - 2;
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.15) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        const isRim = d >= r - 1.1;
        if (dy === height - 1) {
          if (isRim) {
            g.set(px, y, pz, woodFn(px, y, pz), 'timber');
          } else if (!openTop) {
            g.set(px, y, pz, (topFn || woodFn)(px, y, pz), topMat);
          }
          continue;
        }
        if (openTop && dy >= height - 3 && !isRim) {
          if (dy === height - 3) {
            g.set(px, y, pz, shadeColorHex((topFn || woodFn)(px, y, pz), 0.72), topMat);
          }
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
 * Draw a horizontal coopered cider barrel resting on timber chocks.
 */
export function drawHorizontalBarrel(g, cx, y0, cz, length, radius, woodFn, endFn, hoopFn) {
  const halfL = Math.floor(length / 2);
  const cy = y0 + Math.ceil(radius) + 1;
  // Twin oak chock saddles grounded to y0
  for (const dz of [-halfL + 3, halfL - 3]) {
    g.box(cx - Math.ceil(radius), y0, cz + dz - 1, cx + Math.ceil(radius), y0 + 2, cz + dz + 1, woodFn, 'timber');
  }
  const rMax = Math.ceil(radius + 0.8);
  for (let dz = -halfL; dz <= halfL; dz += 1) {
    const t = (dz + halfL) / Math.max(1, length - 1);
    const r = radius + Math.sin(t * Math.PI) * 0.65;
    const isEnd = Math.abs(dz) === halfL;
    const isHoop = Math.abs(dz) === halfL - 2 || Math.abs(dz) === halfL - 1 || Math.abs(dz) === Math.round(halfL * 0.42);
    for (let dy = -rMax; dy <= rMax; dy += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.15) continue;
        const px = cx + dx;
        const py = cy + dy;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        const isRim = d >= r - 1.1;
        if (isEnd && !isRim) {
          g.set(px, py, pz, endFn(px, py, pz), 'endgrain');
        } else if (isHoop && isRim) {
          g.set(px, py, pz, hoopFn(px, py, pz), 'iron');
        } else {
          g.set(px, py, pz, woodFn(px, py, pz), 'timber');
        }
      }
    }
  }
}

/**
 * Draw a glazed ceramic jug / amphora with dry hollow mouth.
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
  // Glowing lantern core seated directly on saucer
  g.box(lx - halfW + 1, yBot + 1, lz - halfW + 1, lx + halfW - 1, yTop - 1, lz + halfW - 1, glowFn, 'emissive_rune');
  for (const ox of [-halfW, halfW]) {
    for (const oz of [-halfW, halfW]) {
      g.box(lx + ox, yBot + 1, lz + oz, lx + ox, yTop - 1, lz + oz, frameFn, frameMat);
    }
  }
}

/**
 * Draw a wildflower meadow tuft (foliage stems + tiny blooms) grounded to y0.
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
        if (dy > 2 && hash3(px, py, pz, seed) < 0.25) continue;
        const isBloom = dy >= Math.max(2, h - 2) && hash3(px, py, pz, seed + 17) > 0.56;
        g.set(px, py, pz, isBloom ? petalFn(px, py, pz) : grassFn(px, py, pz), 'foliage');
      }
    }
  }
}

/**
 * Draw a woven coiled straw skep beehive grounded cleanly on `y0`.
 */
export function drawStrawSkepBeehive(g, cx, y0, cz, maxR, height, strawFn, darkFn, honeyFn = null) {
  const rCeil = Math.ceil(maxR + 0.6);
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const r = Math.max(1.2, maxR * Math.pow(Math.max(0, 1 - Math.pow(t, 1.85)), 0.56));
    const isCoilGroove = dy % 2 === 1 && t < 0.88;
    const py = y0 + dy;
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.15) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        // Arched entrance notch on front (+Z) base
        if (dz > 0 && dz >= r - 2.6 && Math.abs(dx) <= 1 && dy <= 3 && (dy < 3 || dx === 0)) {
          g.set(px, py, pz, darkFn(px, py, pz), 'timber');
          continue;
        }
        // Subtle tiny honey/wax glint on upper-side front ring
        if (honeyFn && dz >= r - 1.2 && Math.abs(dx) <= 1 && dy === 4) {
          g.set(px, py, pz, honeyFn(px, py, pz), 'brass');
          continue;
        }
        const base = strawFn(px, py, pz);
        const col = isCoilGroove ? shadeColorHex(base, 0.82) : shadeColorHex(base, 0.96 + t * 0.1);
        g.set(px, py, pz, col, 'thatch');
      }
    }
  }
  // Tiny braided straw crown knot at apex
  g.box(cx - 1, y0 + height, cz - 1, cx + 1, y0 + height + 1, cz + 1, strawFn, 'thatch');
}

/**
 * Draw a round woven wooden bushel basket brimming with plump orchard apples.
 */
export function drawAppleBasket(g, cx, y0, cz, radius, height, woodFn, rimFn, appleFn, leafFn = null) {
  const rCeil = Math.ceil(radius + 0.8);
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const r = radius * (0.78 + t * 0.24);
    const isBand = dy === 0 || dy === Math.floor(height * 0.5) || dy === height - 1;
    const py = y0 + dy;
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.15) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        const isRim = d >= r - 1.1;
        if (isRim || dy === 0) {
          g.set(px, py, pz, isBand ? rimFn(px, py, pz) : woodFn(px, py, pz), isBand && dy === height - 1 ? 'endgrain' : 'timber');
        } else if (dy < height - 2) {
          g.set(px, py, pz, shadeColorHex(woodFn(px, py, pz), 0.78), 'timber');
        }
      }
    }
  }
  // Heaped mound of apples nestled inside & cresting above rim
  const moundH = 4;
  for (let dy = 0; dy < moundH; dy += 1) {
    const mr = Math.max(1.4, (radius - 0.8) * Math.sqrt(Math.max(0.05, 1 - Math.pow(dy / moundH, 2))));
    const py = y0 + height - 2 + dy;
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > mr + 0.1) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        const isLeaf = leafFn && dy >= moundH - 1 && hash3(px, py, pz, 409) > 0.78;
        g.set(px, py, pz, isLeaf ? leafFn(px, py, pz) : appleFn(px, py, pz), 'foliage');
      }
    }
  }
}

/**
 * Draw an alpine timber saddle stand topped with a curved leather & fur-lined saddle.
 */
export function drawSaddleStand(g, cx, y0, cz, woodFn, endFn, leatherFn, trimFn, brassFn, alongZ = true) {
  const span = 8;
  // Twin A-frame trestle legs grounded onto y0
  for (const s of [-1, 1]) {
    const o = s * span;
    if (alongZ) {
      drawBeam6(g, cx - 5, y0, cz + o - 1, cx, y0 + 13, cz + o - 1, woodFn, 'timber', 1, 1, 1);
      drawBeam6(g, cx + 4, y0, cz + o - 1, cx, y0 + 13, cz + o - 1, woodFn, 'timber', 1, 1, 1);
      g.box(cx - 4, y0 + 4, cz + o - 1, cx + 4, y0 + 5, cz + o, woodFn, 'timber');
    } else {
      drawBeam6(g, cx + o - 1, y0, cz - 5, cx + o - 1, y0 + 13, cz, woodFn, 'timber', 1, 1, 1);
      drawBeam6(g, cx + o - 1, y0, cz + 4, cx + o - 1, y0 + 13, cz, woodFn, 'timber', 1, 1, 1);
      g.box(cx + o - 1, y0 + 4, cz - 4, cx + o, y0 + 5, cz + 4, woodFn, 'timber');
    }
  }
  // Horizontal ridge saddle beam
  if (alongZ) {
    g.box(cx - 1, y0 + 12, cz - span - 2, cx + 1, y0 + 15, cz + span + 2, endFn, 'endgrain');
    // Curved saddle blanket & leather flaps draping over both sides
    for (let dz = -6; dz <= 6; dz += 1) {
      const dip = Math.round(Math.pow(dz / 6, 2) * 3);
      for (let dx = -4; dx <= 4; dx += 1) {
        const drop = Math.abs(dx) * 1.15;
        const py = Math.round(y0 + 16 + dip - drop);
        g.set(cx + dx, py, cz + dz, Math.abs(dx) >= 4 || Math.abs(dz) === 6 ? trimFn(cx + dx, py, cz + dz) : leatherFn(cx + dx, py, cz + dz), 'fur');
        g.set(cx + dx, py - 1, cz + dz, leatherFn(cx + dx, py - 1, cz + dz), 'fur');
      }
    }
    // Pommel & cantle horns + hanging stirrup buckles
    g.box(cx - 2, y0 + 17, cz + 5, cx + 2, y0 + 21, cz + 6, leatherFn, 'fur');
    g.box(cx - 2, y0 + 17, cz - 6, cx + 2, y0 + 20, cz - 5, leatherFn, 'fur');
    g.box(cx - 5, y0 + 8, cz - 1, cx - 4, y0 + 11, cz + 1, brassFn, 'brass');
    g.box(cx + 4, y0 + 8, cz - 1, cx + 5, y0 + 11, cz + 1, brassFn, 'brass');
  } else {
    g.box(cx - span - 2, y0 + 12, cz - 1, cx + span + 2, y0 + 15, cz + 1, endFn, 'endgrain');
    // Curved saddle blanket & leather flaps draping continuously onto ridge beam
    for (let dx = -6; dx <= 6; dx += 1) {
      const dip = Math.round(Math.pow(dx / 6, 2) * 3);
      for (let dz = -4; dz <= 4; dz += 1) {
        const drop = Math.abs(dz) * 1.1;
        const py = Math.round(y0 + 16 + dip - drop);
        g.set(cx + dx, py, cz + dz, Math.abs(dz) >= 4 || Math.abs(dx) === 6 ? trimFn(cx + dx, py, cz + dz) : leatherFn(cx + dx, py, cz + dz), 'fur');
        g.set(cx + dx, py - 1, cz + dz, leatherFn(cx + dx, py - 1, cz + dz), 'fur');
        // Bridge skirt cleanly down to ridge beam height so zero voxels detach
        for (let fy = py - 2; fy >= Math.min(py - 2, y0 + 12); fy -= 1) {
          if (Math.abs(dz) <= 1) g.set(cx + dx, fy, cz + dz, leatherFn(cx + dx, fy, cz + dz), 'fur');
        }
      }
    }
    g.box(cx + 5, y0 + 17, cz - 2, cx + 6, y0 + 21, cz + 2, leatherFn, 'fur');
    g.box(cx - 6, y0 + 17, cz - 2, cx - 5, y0 + 20, cz + 2, leatherFn, 'fur');
    // Continuous leather stirrup leathers dropping cleanly to brass stirrups
    g.box(cx - 1, y0 + 10, cz - 5, cx + 1, y0 + 13, cz - 4, leatherFn, 'fur');
    g.box(cx - 1, y0 + 8, cz - 5, cx + 1, y0 + 10, cz - 4, brassFn, 'brass');
    g.box(cx - 1, y0 + 10, cz + 4, cx + 1, y0 + 13, cz + 5, leatherFn, 'fur');
    g.box(cx - 1, y0 + 8, cz + 4, cx + 1, y0 + 10, cz + 5, brassFn, 'brass');
  }
}

/**
 * Draw a feathery potted oasis date palm (strictly dry sand basin + lush arching fronds).
 */
export function drawOasisPalmPlanter(g, cx, y0, cz, trunkH, opts = {}) {
  const { glazeFn, trimFn, sandFn, barkFn, frondFn, dateFn = null } = opts;
  // Glazed masonry planter basin (dry sand interior)
  g.box(cx - 6, y0, cz - 6, cx + 6, y0 + 6, cz + 6, glazeFn, 'glaze');
  g.box(cx - 7, y0 + 6, cz - 7, cx + 7, y0 + 7, cz + 7, trimFn, 'ashlar');
  g.box(cx - 5, y0 + 7, cz - 5, cx + 5, y0 + 7, cz + 5, sandFn, 'sand');
  // Ringed palm trunk
  const yTop = y0 + 7 + trunkH;
  for (let y = y0 + 7; y <= yTop; y += 1) {
    const sway = Math.round(Math.sin((y - y0) * 0.14) * 1.1);
    const ring = ((y - y0) & 3) === 0;
    const tx = cx + sway;
    const r = ring ? 2.1 : 1.7;
    const rc = Math.ceil(r);
    for (let dz = -rc; dz <= rc; dz += 1) {
      for (let dx = -rc; dx <= rc; dx += 1) {
        if (Math.hypot(dx, dz) > r + 0.15) continue;
        g.set(tx + dx, y, cz + dz, ring ? shadeColorHex(barkFn(tx + dx, y, cz + dz), 0.78) : barkFn(tx + dx, y, cz + dz), 'timber');
      }
    }
  }
  const crownX = cx + Math.round(Math.sin((yTop - y0) * 0.14) * 1.1);
  // Subtle date cluster beneath crown
  if (dateFn) {
    g.box(crownX - 2, yTop - 3, cz - 2, crownX + 2, yTop - 1, cz + 2, dateFn, 'foliage');
  }
  // 8 arching 6-connected palm fronds (minimum 2 vox thick so LOD1 survives!) + 4 lush upper crown fronds
  const frondDirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [0.72, 0.72], [-0.72, 0.72], [0.72, -0.72], [-0.72, -0.72],
  ];
  for (let i = 0; i < frondDirs.length; i += 1) {
    const [dx, dz] = frondDirs[i];
    const len = i < 4 ? 14 : 12;
    let prevX = crownX;
    let prevY = yTop;
    let prevZ = cz;
    for (let s = 2; s <= len; s += 2) {
      const t = s / len;
      const fx = Math.round(crownX + dx * s);
      const fz = Math.round(cz + dz * s);
      const fy = Math.round(yTop + Math.sin(t * Math.PI * 0.72) * 5.2 - t * t * 7.5);
      drawLine6(g, prevX, prevY, prevZ, fx, fy, fz, frondFn, 'foliage', t < 0.72 ? 1.15 : 0.85);
      // Leaflets flanking frond spine
      if (s >= 4 && s <= len - 2) {
        const px = Math.round(-dz * 1.6);
        const pz = Math.round(dx * 1.6);
        drawLine6(g, fx - px, fy - 1, fz - pz, fx + px, fy - 1, fz + pz, frondFn, 'foliage', 0.7);
      }
      prevX = fx;
      prevY = fy;
      prevZ = fz;
    }
  }
  for (const [dx, dz] of [[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) {
    let prevX = crownX;
    let prevY = yTop + 1;
    let prevZ = cz;
    for (let s = 2; s <= 8; s += 2) {
      const t = s / 8;
      const fx = Math.round(crownX + dx * s);
      const fz = Math.round(cz + dz * s);
      const fy = Math.round(yTop + 2 + Math.sin(t * Math.PI * 0.65) * 4.5 - t * 1.5);
      drawLine6(g, prevX, prevY, prevZ, fx, fy, fz, frondFn, 'foliage', 0.95);
      prevX = fx;
      prevY = fy;
      prevZ = fz;
    }
  }
}

/**
 * Draw a solid dry-stone rubble masonry wall segment with subtle horizontal course relief
 * and optional damp darkening near base.
 */
export function drawRubbleWall(g, x0, y0, z0, x1, y1, z1, stoneFn, capFn = null, opts = {}) {
  const { dampH = 4, capMat = 'ashlar' } = opts;
  for (let y = y0; y <= y1; y += 1) {
    const damp = y < y0 + dampH ? 0.78 + ((y - y0) / dampH) * 0.22 : 1.0;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (!g.inBounds(x, y, z)) continue;
        if (capFn && y >= y1 - 1) {
          g.set(x, y, z, capFn(x, y, z), capMat);
          continue;
        }
        const jitter = hash3(x >> 1, y >> 1, z >> 1, 709) > 0.72 ? 0.91 : 1.0;
        g.set(x, y, z, shadeColorHex(stoneFn(x, y, z), damp * jitter), 'stone');
      }
    }
  }
}

/**
 * Finalize a regional farmstead / livestock pen handle with strict rawPruned audits
 * at both LOD0 and downsampled LOD1, inspectGrid hook, walkable SurfaceSpans,
 * dry fluidContainers, and forbidStaticWater enforcement.
 */
export function finishFarmsteadHandle(entryId, g, ctx = {}, meta = {}) {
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
  const fluidContainers = meta.fluidContainers || Object.freeze([]);
  const surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.rawPruned = prunedCount;
  handle.rawPrunedLod0 = rawPruned0;
  handle.rawPrunedLod1 = lodLevel === 1 ? rawPrunedLod : undefined;
  handle.surfaceSpans = surfaceSpans;
  handle.fluidContainers = fluidContainers;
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
      handle.object3D.userData.surfaceSpans = surfaceSpans;
      handle.object3D.userData.fluidContainers = fluidContainers;
      handle.object3D.userData.forbidStaticWater = true;
    }
  }

  return handle;
}

export { lerpColorHex, shadeColorHex };
