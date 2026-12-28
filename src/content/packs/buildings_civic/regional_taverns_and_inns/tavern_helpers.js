/**
 * @file src/content/packs/buildings_civic/regional_taverns_and_inns/tavern_helpers.js
 * Shared pure-data micro-voxel sculpting & handle-finalization helpers for
 * `pack_regional_taverns_and_inns` (VS = 0.05m).
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const VOXEL_SIZE_METERS = 0.05;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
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

export function hash3(x, y, z, seed = 89) {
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
 * hanging chains, brackets, braces, rafters, antlers, and ropes never detach.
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
 * Draw a solid thick 6-connected prism stroke (at least 2 voxels thick by default)
 * so beams, brackets, chains, and scroll arms survive LOD1 2x2x2 downsampling intact.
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
 * Draw an upright coopered oak ale/rum/cider barrel with recessed cut endgrain heads
 * and twin forged-iron hoops grounded firmly on `yBase`.
 */
export function drawBarrel(g, cx, yBase, cz, height = 16, midR = 6.2, woodFn, hoopFn, endFn) {
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const bulge = Math.sin(t * Math.PI);
    const r = midR * (0.8 + 0.2 * bulge);
    const isHoop = dy === 2 || dy === 3 || dy === height - 4 || dy === height - 3 || dy === Math.floor(height * 0.5);
    const isHead = dy === 1 || dy === height - 2;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.05) continue;
        // Hollow rim slightly at top (dy === height - 1) so barrel chime ring reads crisp
        if (dy === height - 1 && d < r - 1.3) continue;
        const px = cx + dx;
        const py = yBase + dy;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        if (isHoop && d >= r - 1.15) {
          g.set(px, py, pz, typeof hoopFn === 'function' ? hoopFn(px, py, pz) : hoopFn, 'iron');
        } else if (isHead && d < r - 1.0) {
          g.set(px, py, pz, typeof endFn === 'function' ? endFn(px, py, pz) : endFn, 'endgrain');
        } else {
          g.set(px, py, pz, typeof woodFn === 'function' ? woodFn(px, py, pz) : woodFn, 'timber');
        }
      }
    }
  }
}

/**
 * Draw a horizontal coopered cask resting on timber trestle chocks at `yBase`.
 */
export function drawHorizontalBarrelX(g, cx, yBase, cz, length = 16, midR = 5.4, woodFn, hoopFn, endFn) {
  const halfL = Math.floor(length * 0.5);
  const cy = yBase + Math.ceil(midR);
  // Two solid timber saddle chocks grounding the cask cleanly to yBase
  for (const ox of [-Math.floor(halfL * 0.55), Math.floor(halfL * 0.55)]) {
    g.box(cx + ox - 1, yBase, cz - Math.ceil(midR * 0.72), cx + ox + 1, yBase + 3, cz + Math.ceil(midR * 0.72), woodFn, 'timber');
  }
  for (let dx = -halfL; dx <= halfL; dx += 1) {
    const t = (dx + halfL) / Math.max(1, halfL * 2);
    const bulge = Math.sin(t * Math.PI);
    const r = midR * (0.8 + 0.2 * bulge);
    const isHoop = Math.abs(dx) === Math.floor(halfL * 0.72) || Math.abs(dx) === Math.floor(halfL * 0.35);
    const isEndFace = Math.abs(dx) >= halfL - 1;
    const ir = Math.ceil(r + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > r + 0.05) continue;
        const px = cx + dx;
        const py = cy + dy;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        if (isHoop && d >= r - 1.1) {
          g.set(px, py, pz, typeof hoopFn === 'function' ? hoopFn(px, py, pz) : hoopFn, 'iron');
        } else if (isEndFace && d < r - 0.9) {
          g.set(px, py, pz, typeof endFn === 'function' ? endFn(px, py, pz) : endFn, 'endgrain');
        } else {
          g.set(px, py, pz, typeof woodFn === 'function' ? woodFn(px, py, pz) : woodFn, 'timber');
        }
      }
    }
  }
}

/**
 * Draw a solid caged hanging or mounted lantern with grounded `emissive_rune` core
 * behind clear `glass` panes and sturdy `metalMat` ('brass' or 'iron') frame.
 * Caller should connect the top cap `(lx, yBase + h + 1, lz)` to a wall bracket or eave beam.
 */
export function drawLantern(g, lx, yBase, lz, metalFn, metalMat, glowFn, glassCol = 0xfff0c4, halfW = 2, h = 6) {
  const topY = yBase + h;
  // Base plate + tapered underside finial
  g.box(lx - halfW, yBase, lz - halfW, lx + halfW, yBase + 1, lz + halfW, metalFn, metalMat);
  g.box(lx - 1, yBase - 1, lz - 1, lx + 1, yBase, lz + 1, metalFn, metalMat);
  // Glass enclosure + corner cage mullions
  g.box(lx - halfW, yBase + 2, lz - halfW, lx + halfW, topY - 1, lz + halfW, glassCol, 'glass');
  // Grounded luminous core seated directly onto yBase + 1 so pruneFloatingVoxels keeps it
  g.box(lx - (halfW - 1), yBase + 2, lz - (halfW - 1), lx + (halfW - 1), topY - 1, lz + (halfW - 1), glowFn, 'emissive_rune');
  for (const sx of [-halfW, halfW]) {
    for (const sz of [-halfW, halfW]) {
      g.box(lx + sx, yBase + 1, lz + sz, lx + sx, topY, lz + sz, metalFn, metalMat);
    }
  }
  // Stepped rain cap hood
  g.box(lx - halfW - 1, topY, lz - halfW - 1, lx + halfW + 1, topY + 1, lz + halfW + 1, metalFn, metalMat);
  g.box(lx - halfW + 1, topY + 2, lz - halfW + 1, lx + halfW - 1, topY + 2, lz + halfW - 1, metalFn, metalMat);
}

/**
 * Draw a strictly DRY hollow wheel-thrown glazed or terracotta amphora (zero static fluids!).
 */
export function drawHollowAmphora(g, cx, yBase, cz, height, maxR, bodyFn, matKey, rimCol, withHandles = true) {
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    let r = maxR * 0.45;
    if (t < 0.54) {
      r = maxR * (0.46 + Math.sin((t / 0.54) * Math.PI * 0.5) * 0.54);
    } else if (t < 0.84) {
      const k = (t - 0.54) / 0.30;
      r = maxR * (1.0 - k * 0.52);
    } else {
      const k = (t - 0.84) / 0.16;
      r = maxR * (0.48 + k * 0.18);
    }
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.05) continue;
        // Hollow visible dry throat & shoulder interior (down to 60% height)
        if (t > 0.62 && d < Math.max(0.75, r - 1.55)) continue;
        const isRim = t > 0.89;
        const col = isRim ? rimCol : (typeof bodyFn === 'function' ? bodyFn(cx + dx, yBase + dy, cz + dz) : bodyFn);
        if (g.inBounds(cx + dx, yBase + dy, cz + dz)) {
          g.set(cx + dx, yBase + dy, cz + dz, col, matKey);
        }
      }
    }
  }
  if (withHandles && height >= 12 && maxR >= 4) {
    for (const s of [-1, 1]) {
      drawLine6(
        g,
        cx + s * Math.round(maxR * 0.52), yBase + Math.round(height * 0.78), cz,
        cx + s * Math.round(maxR * 0.98), yBase + Math.round(height * 0.58), cz,
        rimCol, matKey, 0.7
      );
      drawLine6(
        g,
        cx + s * Math.round(maxR * 0.98), yBase + Math.round(height * 0.58), cz,
        cx + s * Math.round(maxR * 0.85), yBase + Math.round(height * 0.42), cz,
        rimCol, matKey, 0.7
      );
    }
  }
}

/**
 * Draw a planted wooden window flower-box with leafy sprigs and blossom dots.
 */
export function drawWindowFlowerBox(g, x0, x1, yBase, zFront, dirZ, woodFn, leafFn, blossomColA, blossomColB) {
  const z0 = Math.min(zFront, zFront + dirZ * 4);
  const z1 = Math.max(zFront, zFront + dirZ * 4);
  // Trough box + side brackets anchored back into wall
  g.box(x0, yBase, z0, x1, yBase + 3, z1, woodFn, 'timber');
  g.box(x0 + 1, yBase - 2, z0, x0 + 2, yBase, z1, woodFn, 'timber');
  g.box(x1 - 2, yBase - 2, z0, x1 - 1, yBase, z1, woodFn, 'timber');
  // Lush green trailing leaf tufts & blossoms
  for (let x = x0 + 1; x <= x1 - 1; x += 2) {
    const h = 2 + Math.floor(hash2(x, zFront, 91) * 3);
    g.box(x, yBase + 3, z0 + 1, Math.min(x1 - 1, x + 1), yBase + 3 + h, z1 - 1, leafFn, 'foliage');
    if (hash2(x, yBase, 107) > 0.38) {
      const col = hash2(x, zFront, 113) > 0.5 ? blossomColA : blossomColB;
      g.set(x, yBase + 3 + h, dirZ > 0 ? z1 - 1 : z0 + 1, col, 'foliage');
      if (x + 1 <= x1 - 1) g.set(x + 1, yBase + 3 + h, dirZ > 0 ? z1 - 1 : z0 + 1, col, 'foliage');
    }
  }
}

/**
 * Draw a recessed mullioned glowing window opening on an XY wall (front/rear)
 * with sill seated inward to carry the emissive core solidly (zero floating pruning).
 */
export function drawWindowXY(g, cx, ySill, zOuter, dirZ, halfW, h, opts) {
  const {
    frameFn,
    frameMat = 'timber',
    sillFn,
    sillMat = 'ashlar',
    glowFn,
    glassCol = 0xfff0c8,
    shutterFn = null,
    shutterMat = 'timber',
    arched = false,
    mullion = true,
  } = opts;
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  const yTop = ySill + h;
  const zIn = zOuter - dirZ * 4;
  const zMin = Math.min(zOuter, zIn);
  const zMax = Math.max(zOuter, zIn);

  // Projecting stone sill extending inward to support emissive pane & glazing solidly
  g.box(x0 - 2, ySill - 1, Math.min(zOuter + dirZ * 2, zIn), x1 + 2, ySill, Math.max(zOuter + dirZ * 2, zIn), sillFn || frameFn, sillMat);

  // Clear aperture through wall first (respecting optional arch curve)
  for (let y = ySill + 1; y <= yTop; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (arched && y > yTop - halfW) {
        const dy = y - (yTop - halfW);
        const dx = (x - cx);
        if (dx * dx + dy * dy > halfW * halfW) continue;
      }
      g.clearBox(x, y, zMin, x, y, zMax);
    }
  }

  // Outer timber/stone jambs & lintel hood
  g.box(x0 - 2, ySill, zOuter - dirZ, x0 - 1, arched ? yTop - halfW + 1 : yTop + 1, zOuter + dirZ, frameFn, frameMat);
  g.box(x1 + 1, ySill, zOuter - dirZ, x1 + 2, arched ? yTop - halfW + 1 : yTop + 1, zOuter + dirZ, frameFn, frameMat);
  if (arched) {
    for (let y = yTop - halfW; y <= yTop + 2; y += 1) {
      for (let x = x0 - 2; x <= x1 + 2; x += 1) {
        const d = Math.hypot(x - cx, y - (yTop - halfW));
        if (d >= halfW - 0.1 && d <= halfW + 2.2) {
          g.box(x, y, zOuter - dirZ, x, y, zOuter + dirZ, sillFn || frameFn, sillMat);
        }
      }
    }
  } else {
    g.box(x0 - 3, yTop + 1, Math.min(zOuter - dirZ, zOuter + dirZ * 2), x1 + 3, yTop + 2, Math.max(zOuter - dirZ, zOuter + dirZ * 2), sillFn || frameFn, sillMat);
  }

  // Warm recessed emissive interior backing (seated on sill ySill + 1) + clear glazing in front
  const zGlow = zOuter - dirZ * 3;
  const zGlass = zOuter - dirZ * 1;
  for (let y = ySill + 1; y <= yTop; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (arched && y > yTop - halfW) {
        const dy = y - (yTop - halfW);
        const dx = x - cx;
        if (dx * dx + dy * dy > halfW * halfW) continue;
      }
      g.set(x, y, zGlow, typeof glowFn === 'function' ? glowFn(x, y, zGlow) : glowFn, 'emissive_rune');
      g.set(x, y, zGlow - dirZ, typeof glowFn === 'function' ? glowFn(x, y, zGlow - dirZ) : glowFn, 'emissive_rune');
      g.set(x, y, zGlass, glassCol, 'glass');
    }
  }

  // 2-voxel sturdy cross mullions so LOD1 never swallows window bars
  if (mullion) {
    const midY = ySill + Math.round(h * 0.52);
    g.box(cx, ySill + 1, zOuter, cx + 1, arched ? yTop - 1 : yTop, zOuter, frameFn, frameMat);
    g.box(x0, midY, zOuter, x1, midY + 1, zOuter, frameFn, frameMat);
  }

  // Optional louvered side shutters flanking opening
  if (shutterFn) {
    const sW = Math.min(5, Math.max(4, Math.floor(halfW * 0.65)));
    const sTop = arched ? yTop - halfW : yTop;
    g.box(x0 - 2 - sW, ySill + 1, zOuter + dirZ, x0 - 3, sTop, zOuter + dirZ * 2, shutterFn, shutterMat);
    g.box(x1 + 3, ySill + 1, zOuter + dirZ, x1 + 2 + sW, sTop, zOuter + dirZ * 2, shutterFn, shutterMat);
  }
}

/**
 * Draw a recessed mullioned glowing window opening on a ZY side wall (left/right).
 */
export function drawWindowZY(g, xOuter, dirX, ySill, cz, halfW, h, opts) {
  const {
    frameFn,
    frameMat = 'timber',
    sillFn,
    sillMat = 'ashlar',
    glowFn,
    glassCol = 0xfff0c8,
    shutterFn = null,
    shutterMat = 'timber',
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
          g.box(xOuter - dirX, y, z, xOuter + dirX, y, z, sillFn || frameFn, sillMat);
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
      g.set(xGlow, y, z, typeof glowFn === 'function' ? glowFn(xGlow, y, z) : glowFn, 'emissive_rune');
      g.set(xGlow - dirX, y, z, typeof glowFn === 'function' ? glowFn(xGlow - dirX, y, z) : glowFn, 'emissive_rune');
      g.set(xGlass, y, z, glassCol, 'glass');
    }
  }

  if (mullion) {
    const midY = ySill + Math.round(h * 0.52);
    g.box(xOuter, ySill + 1, cz, xOuter, arched ? yTop - 1 : yTop, cz + 1, frameFn, frameMat);
    g.box(xOuter, midY, z0, xOuter, midY + 1, z1, frameFn, frameMat);
  }

  if (shutterFn) {
    const sW = Math.min(5, Math.max(4, Math.floor(halfW * 0.65)));
    const sTop = arched ? yTop - halfW : yTop;
    g.box(xOuter + dirX, ySill + 1, z0 - 2 - sW, xOuter + dirX * 2, sTop, z0 - 3, shutterFn, shutterMat);
    g.box(xOuter + dirX, ySill + 1, z1 + 3, xOuter + dirX * 2, sTop, z1 + 2 + sW, shutterFn, shutterMat);
  }
}

/**
 * Ground-pin cardinal footprint toes (2 vox thick so LOD1 preserves exact bounds & minY=0).
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  g.box(xMin, 0, cz - 2, xMin + 3, 1, cz + 2, colorFn, matKey);
  g.box(xMax - 3, 0, cz - 2, xMax, 1, cz + 2, colorFn, matKey);
  g.box(cx - 2, 0, zMin, cx + 2, 1, zMin + 3, colorFn, matKey);
  g.box(cx - 2, 0, zMax - 3, cx + 2, 1, zMax, colorFn, matKey);
}

/**
 * Build a finalized tavern/inn handle with strict pruning diagnostics, inspectGrid hook,
 * walkable SurfaceSpan metadata, and dry fluidContainer declarations.
 */
export function finishTavernHandle(entryId, g, ctx = {}, meta = {}) {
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
    heightGroundShade: meta.heightGroundShade ?? 0.11,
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
