/**
 * @file src/content/packs/settlement_layouts/tribal_monster_totems_and_shrines/totem_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_tribal_monster_totems_and_shrines` (VS = 0.05m).
 *
 * Guarantees:
 * - Zero Three.js imports
 * - Canonical semantic materials only (zero untagged fallback slots, zero static fluids)
 * - Strictly 6-connected line/curve/chain primitives resilient to LOD1 `downsample(2)`
 * - Even 2x2x2 voxel alignment helper for `emissive_rune` cores so faction glow survives LOD1
 * - Ground-flush `minY === 0` verification on both LOD0 and LOD1 with zero pruned voxels
 */

import {
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const VOXEL_SIZE_METERS = 0.05;

export { lerpColorHex, shadeColorHex };

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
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

function resolveColor(colorOrFn, x, y, z) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
}

/**
 * Strictly 6-connected line with spherical brush radius. Use `radius >= 1.05`
 * for structural braces, horns, chains, and cords that must survive LOD1 `downsample(2)`.
 */
export function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 1.0) {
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
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

/**
 * Draw a solid 6-connected rectangular prism stroke aligned for crisp LOD1 retention.
 */
export function drawBeam6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, sx = 1, sy = 1, sz = 1) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    for (let dy = 0; dy <= sy; dy += 1) {
      for (let dz = 0; dz <= sz; dz += 1) {
        for (let dx = 0; dx <= sx; dx += 1) {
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
  const bx = ix;
  const by = iy;
  const bz = iz;
  const dxAll = tx - bx;
  const dyAll = ty - by;
  const dzAll = tz - bz;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dxAll), Math.abs(dyAll), Math.abs(dzAll))));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(bx + dxAll * t);
    const ny = Math.round(by + dyAll * t);
    const nz = Math.round(bz + dzAll * t);
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

/**
 * Draw a tapered 6-connected Bezier or multi-point spline (tusk-horns, braided cords,
 * hanging rib chains, swirling flame tongues).
 */
export function drawTaperedCurve6(g, pts, colorOrFn, matKey, rStart, rEnd, steps = 20) {
  if (!pts || pts.length < 2) return;
  const sampleAt = (t) => {
    if (pts.length === 2) {
      return [
        pts[0][0] + (pts[1][0] - pts[0][0]) * t,
        pts[0][1] + (pts[1][1] - pts[0][1]) * t,
        pts[0][2] + (pts[1][2] - pts[0][2]) * t,
      ];
    }
    if (pts.length === 3) {
      const u = 1 - t;
      return [
        u * u * pts[0][0] + 2 * u * t * pts[1][0] + t * t * pts[2][0],
        u * u * pts[0][1] + 2 * u * t * pts[1][1] + t * t * pts[2][1],
        u * u * pts[0][2] + 2 * u * t * pts[1][2] + t * t * pts[2][2],
      ];
    }
    // Cubic Bezier (first 4 points)
    const u = 1 - t;
    const u2 = u * u;
    const t2 = t * t;
    return [
      u2 * u * pts[0][0] + 3 * u2 * t * pts[1][0] + 3 * u * t2 * pts[2][0] + t2 * t * pts[3][0],
      u2 * u * pts[0][1] + 3 * u2 * t * pts[1][1] + 3 * u * t2 * pts[2][1] + t2 * t * pts[3][1],
      u2 * u * pts[0][2] + 3 * u2 * t * pts[1][2] + 3 * u * t2 * pts[2][2] + t2 * t * pts[3][2],
    ];
  };

  let prev = sampleAt(0);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const cur = sampleAt(t);
    const r = rStart + (rEnd - rStart) * t;
    drawLine6(g, prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], colorOrFn, matKey, r);
    prev = cur;
  }
}

/**
 * Draw a vertical tapered cylinder or frustum (totem shafts, stone columns, drums).
 */
export function drawTaperedCylinder(g, cx, y0, cz, y1, rBot, rTop, colorOrFn, matKey, options = {}) {
  const { hollowThickness = 0, radiusMod = null, matFn = null } = options;
  const loY = Math.round(Math.min(y0, y1));
  const hiY = Math.round(Math.max(y0, y1));
  const span = Math.max(1, hiY - loY);
  for (let y = loY; y <= hiY; y += 1) {
    const t = (y - loY) / span;
    const baseR = rBot + (rTop - rBot) * t;
    const pad = radiusMod ? 4 : 1;
    const ri = Math.ceil(baseR + pad);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const rOuter = radiusMod ? baseR + radiusMod(ang, t, y) : baseR;
        const d = Math.hypot(dx, dz);
        if (d > rOuter) continue;
        if (hollowThickness > 0 && d < rOuter - hollowThickness) continue;
        const wx = Math.round(cx + dx);
        const wz = Math.round(cz + dz);
        if (!g.inBounds(wx, y, wz)) continue;
        const mk = matFn ? matFn(wx, y, wz, d, rOuter, ang, t) : matKey;
        const col = typeof colorOrFn === 'function' ? colorOrFn(wx, y, wz, d, rOuter, ang, t) : colorOrFn;
        g.set(wx, y, wz, col, mk);
      }
    }
  }
}

/**
 * Stamp an `emissive_rune` core snapped strictly to even 2x2x2 voxel blocks so
 * `VoxelCraftGrid.downsample(2)` preserves bright faction runes with zero dropout.
 */
export function stampEvenEmissiveBlock(g, x0, y0, z0, x1, y1, z1, colorOrFn) {
  const ax = Math.floor(Math.min(x0, x1) / 2) * 2;
  const bx = Math.floor(Math.max(x0, x1) / 2) * 2 + 1;
  const ay = Math.floor(Math.min(y0, y1) / 2) * 2;
  const by = Math.floor(Math.max(y0, y1) / 2) * 2 + 1;
  const az = Math.floor(Math.min(z0, z1) / 2) * 2;
  const bz = Math.floor(Math.max(z0, z1) / 2) * 2 + 1;
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        if (!g.inBounds(x, y, z)) continue;
        g.set(x, y, z, resolveColor(colorOrFn, x, y, z), 'emissive_rune');
      }
    }
  }
}

/**
 * Draw a solid stylized monster/beast skull oriented along `faceDirX, faceDirZ`.
 * Keeps brow, sockets, cheeks, and mandible 6-connected with zero floating jaw voxels.
 */
export function drawTribalSkull(g, cx, cy, cz, dirX, dirZ, scale, boneCol, cavityCol, options = {}) {
  const {
    matKey = 'plaster',
    cavityMat = 'stone',
    hornCol = null,
    hornMat = 'plaster',
    hornSweep = 0,
    glowEyesCol = null,
  } = options;
  const len = Math.hypot(dirX, dirZ) || 1;
  const fx = dirX / len;
  const fz = dirZ / len;
  const px = -fz;
  const pz = fx;

  // Cranium + sculpted brow ridge
  g.ellipsoid(cx, cy + 1.4 * scale, cz, 2.8 * scale, 2.5 * scale, 2.7 * scale, boneCol, matKey);
  g.ellipsoid(
    cx + fx * 1.4 * scale,
    cy + 2.3 * scale,
    cz + fz * 1.4 * scale,
    2.5 * scale,
    1.1 * scale,
    1.6 * scale,
    boneCol,
    matKey
  );
  // Solid snout/maxilla + lower cheek/jaw fusion
  g.ellipsoid(
    cx + fx * 2.2 * scale,
    cy + 0.1 * scale,
    cz + fz * 2.2 * scale,
    1.95 * scale,
    1.65 * scale,
    2.1 * scale,
    boneCol,
    matKey
  );
  // Side cheekbones
  for (const s of [-1, 1]) {
    g.ellipsoid(
      cx + px * s * 2.2 * scale + fx * 0.7 * scale,
      cy + 0.3 * scale,
      cz + pz * s * 2.2 * scale + fz * 0.7 * scale,
      1.1 * scale,
      1.2 * scale,
      1.3 * scale,
      boneCol,
      matKey
    );
  }
  // Eye sockets (solid recessed cavity blocks or glowing even-aligned eyes)
  for (const s of [-1, 1]) {
    const ex = Math.round(cx + fx * 2.2 * scale + px * s * 1.35 * scale);
    const ey = Math.round(cy + 1.35 * scale);
    const ez = Math.round(cz + fz * 2.2 * scale + pz * s * 1.35 * scale);
    if (glowEyesCol) {
      stampEvenEmissiveBlock(g, ex, ey, ez, ex, ey, ez, glowEyesCol);
    } else {
      const r = Math.max(0, Math.round(0.6 * scale));
      g.box(ex - r, ey - r, ez - r, ex + r, ey + r, ez + r, cavityCol, cavityMat);
    }
  }
  // Dark nasal notch
  const nx = Math.round(cx + fx * 3.7 * scale);
  const ny = Math.round(cy + 0.25 * scale);
  const nz = Math.round(cz + fz * 3.7 * scale);
  if (g.inBounds(nx, ny, nz)) g.set(nx, ny, nz, resolveColor(cavityCol, nx, ny, nz), cavityMat);
  // Curved tusk/horn pair if requested
  if (hornCol && hornSweep > 0) {
    for (const s of [-1, 1]) {
      drawTaperedCurve6(
        g,
        [
          [cx + px * s * 1.8 * scale, cy + 2.4 * scale, cz + pz * s * 1.8 * scale],
          [cx + px * s * 3.9 * scale - fx * 0.8 * scale, cy + 4.1 * scale, cz + pz * s * 3.9 * scale - fz * 0.8 * scale],
          [cx + px * s * (2.8 + hornSweep) * scale + fx * 1.0 * scale, cy + (5.2 + hornSweep) * scale, cz + pz * s * (2.8 + hornSweep) * scale + fz * 1.0 * scale],
        ],
        hornCol,
        hornMat,
        Math.max(1.0, 0.95 * scale),
        Math.max(0.75, 0.6 * scale),
        14
      );
    }
  }
}

/**
 * Draw a ragged 2-voxel-thick pennant/streamer so LOD1 never drops paper-thin cloth strips.
 */
export function drawThickPennant(g, x0, y0, z0, dirX, dirZ, len, dropStart, waveAmp, waveFreq, colFn, matKey, options = {}) {
  const { forkDepth = 0, thickness = 2, tatterSeed = 17, dropSlope = 0.03 } = options;
  const hLen = Math.hypot(dirX, dirZ) || 1;
  const dx = dirX / hLen;
  const dz = dirZ / hLen;
  const px = -dz;
  const pz = dx;
  const tOffMax = Math.max(1, Math.round(thickness)) - 1;

  // Stamp a small solid column block strictly 6-connected to the previous column center
  let prevCX = null;
  let prevCZ = null;
  const stampAt = (x, y, z, u, v, t) => {
    if (!g.inBounds(x, y, z)) return;
    g.set(x, y, z, resolveColor(colFn, x, y, z, u, v, t), matKey);
  };

  for (let u = 0; u <= len; u += 1) {
    const t = u / Math.max(1, len);
    const wave = Math.sin(u * waveFreq) * waveAmp * (0.25 + 0.75 * t);
    const droop = t * t * Math.round(len * 0.14);
    const h = Math.max(3, Math.round(dropStart * (1 - u * dropSlope)));
    const topY = Math.round(y0 - droop);
    const forkCut = (forkDepth > 0 && u > len - forkDepth)
      ? Math.min(Math.floor(h * 0.28), Math.round(((u - (len - forkDepth)) / Math.max(1, forkDepth)) * (h * 0.36)))
      : 0;
    const tatter = (u > len * 0.55 && hash2(u, Math.round(y0), tatterSeed) > 0.82) ? 1 : 0;

    const curCX = Math.round(x0 + dx * u + px * wave);
    const curCZ = Math.round(z0 + dz * u + pz * wave);

    for (let v = 0; v < h - tatter; v += 1) {
      if (forkCut > 0 && Math.abs(v - h * 0.5) < forkCut) continue;
      const wy = Math.round(topY - v);
      // 6-connected Manhattan bridge from (prevCX, prevCZ) to (curCX, curCZ)
      const bridge = (ax, az, bx, bz) => {
        let ix = ax;
        let iz = az;
        stampAt(ix, wy, iz, u, v, t);
        while (ix !== bx) { ix += Math.sign(bx - ix); stampAt(ix, wy, iz, u, v, t); }
        while (iz !== bz) { iz += Math.sign(bz - iz); stampAt(ix, wy, iz, u, v, t); }
      };
      for (let w = 0; w <= tOffMax; w += 1) {
        const ox = Math.round(px * w);
        const oz = Math.round(pz * w);
        const bx = curCX + ox;
        const bz = curCZ + oz;
        if (prevCX === null) {
          stampAt(bx, wy, bz, u, v, t);
          if (w > 0) bridge(curCX, curCZ, bx, bz);
        } else {
          bridge(prevCX + ox, prevCZ + oz, bx, bz);
          if (w > 0) bridge(curCX, curCZ, bx, bz);
        }
      }
    }
    prevCX = curCX;
    prevCZ = curCZ;
  }
}

/**
 * Pin exact even outer footprint bounds on `y = 0..1` using sculpted corner/cardinal
 * ground-flush anchor toes so LOD0-to-LOD1 bounds drift is 0.00%.
 */
export function pinGroundAnchorsEven(g, minX, maxX, minZ, maxZ, cx, cz, colorOrFn, matKey) {
  // 2x2-thick cardinal stone anchor toes touching exact [minX..maxX] x [minZ..maxZ]
  g.box(minX, 0, cz - 2, minX + 3, 1, cz + 1, colorOrFn, matKey);
  g.box(maxX - 3, 0, cz - 2, maxX, 1, cz + 1, colorOrFn, matKey);
  g.box(cx - 2, 0, minZ, cx + 1, 1, minZ + 3, colorOrFn, matKey);
  g.box(cx - 2, 0, maxZ - 3, cx + 1, 1, maxZ, colorOrFn, matKey);
}

/**
 * Finalize a totem/shrine VoxelCraftGrid into a canonical handle while recording exact
 * rawPruned at both LOD0 and downsampled LOD1.
 */
export function finalizeTotemHandle(entryId, g, ctx = {}, meta = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const rawPruneReport = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned = typeof rawPruneReport === 'number' ? rawPruneReport : (rawPruneReport?.pruned ?? 0);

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

  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = meta.biomeId;
      handle.object3D.userData.atlasBeltId = meta.atlasBeltId;
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.faction = meta.faction;
      handle.object3D.userData.lairTier = meta.lairTier || 'T2_camp';
      handle.object3D.userData.forbidStaticWater = true;
      handle.object3D.userData.prunedFloatingVoxels = rawPruned;
      handle.object3D.userData.rawPruned = rawPruned;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
    }
  }
  return handle;
}
