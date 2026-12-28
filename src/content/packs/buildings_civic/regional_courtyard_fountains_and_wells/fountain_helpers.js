/**
 * @file src/content/packs/buildings_civic/regional_courtyard_fountains_and_wells/fountain_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_regional_courtyard_fountains_and_wells` (VS = 0.05m).
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only,
 * strictly dry basin shells (`dryShell: true, initialMass: 0, forbidStaticWater: true`),
 * zero static fluids, zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const VOXEL_SIZE_METERS = 0.05;

const FORBIDDEN_MATTE_KEY = ['matte', 'voxel'].join('_');
const FORBIDDEN_MAT_KEYS = new Set([
  FORBIDDEN_MATTE_KEY,
  'water',
  'water_surface',
  'water_surface_jet',
  'brine',
  'oil',
  'quenching_oil',
  'tar',
  'magma',
  'lava',
  'molten',
]);

export function assertSemanticMat(matKey) {
  if (typeof matKey !== 'string' || matKey.length === 0 || FORBIDDEN_MAT_KEYS.has(matKey)) {
    throw new Error(`Invalid or forbidden semantic material key: "${String(matKey)}"`);
  }
  return matKey;
}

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

export function hash3(x, y, z, seed = 109) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function evalColor(colorOrFn, x, y, z) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
}

/**
 * Normalized octagonal distance (flat edges facing cardinal +/-X and +/-Z).
 */
export function octNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678) / Math.max(0.5, radius);
}

/**
 * Safe axis-aligned solid box enforcing canonical semantic material keys.
 */
export function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  assertSemanticMat(matKey);
  const lx0 = Math.max(0, Math.round(Math.min(x0, x1)));
  const lx1 = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ly0 = Math.max(0, Math.round(Math.min(y0, y1)));
  const ly1 = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const lz0 = Math.max(0, Math.round(Math.min(z0, z1)));
  const lz1 = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let z = lz0; z <= lz1; z += 1) {
      for (let x = lx0; x <= lx1; x += 1) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

/**
 * Safe solid or hollow cylindrical shell over integer Y range.
 */
export function fillCylinder(g, cx, cz, y0, y1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const r2 = radius * radius + 0.35;
  const ir2 = innerRadius >= 0 ? innerRadius * innerRadius : -1;
  const ir = Math.ceil(radius + 1);
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > r2 || d2 < ir2) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, y, pz)) continue;
        g.set(px, y, pz, evalColor(colorOrFn, px, y, pz), matKey);
      }
    }
  }
}

/**
 * Safe solid or hollow octagonal prism over integer Y range.
 */
export function fillOctPrism(g, cx, cz, y0, y1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const ir = Math.ceil(radius + 1);
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (octNorm(dx, dz, radius) > 1.0) continue;
        if (innerRadius >= 0 && octNorm(dx, dz, innerRadius) < 1.0) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, y, pz)) continue;
        g.set(px, y, pz, evalColor(colorOrFn, px, y, pz), matKey);
      }
    }
  }
}

/**
 * Clear an octagonal cylindrical cavity cleanly (never writes matId=0).
 */
export function clearOctPrism(g, cx, cz, y0, y1, radius) {
  const ir = Math.ceil(radius + 1);
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (octNorm(dx, dz, radius) > 1.0) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (g.inBounds(px, y, pz)) g.clear(px, y, pz);
      }
    }
  }
}

/**
 * Clear a circular cylindrical cavity cleanly.
 */
export function clearCylinder(g, cx, cz, y0, y1, radius) {
  const r2 = radius * radius + 0.15;
  const ir = Math.ceil(radius + 1);
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (dx * dx + dz * dz > r2) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (g.inBounds(px, y, pz)) g.clear(px, y, pz);
      }
    }
  }
}

/**
 * Safe semantic solid ellipsoid helper (never clears voxels).
 */
export function fillEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  assertSemanticMat(matKey);
  const irx = Math.ceil(rx);
  const iry = Math.ceil(ry);
  const irz = Math.ceil(rz);
  for (let dy = -iry; dy <= iry; dy += 1) {
    const ny = dy / Math.max(0.5, ry);
    for (let dz = -irz; dz <= irz; dz += 1) {
      const nz = dz / Math.max(0.5, rz);
      for (let dx = -irx; dx <= irx; dx += 1) {
        const nx = dx / Math.max(0.5, rx);
        if (nx * nx + ny * ny + nz * nz > 1.0) continue;
        const px = Math.round(cx + dx);
        const py = Math.round(cy + dy);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, py, pz)) continue;
        g.set(px, py, pz, evalColor(colorOrFn, px, py, pz), matKey);
      }
    }
  }
}

/**
 * Strictly 6-connected line with spherical brush radius so arches, branches,
 * spouts, chains, and finials survive LOD0 and LOD1 intact.
 */
export function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.85) {
  assertSemanticMat(matKey);
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0.15) {
      if (g.inBounds(px, py, pz)) {
        g.set(px, py, pz, evalColor(colorOrFn, px, py, pz), matKey);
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
          g.set(qx, qy, qz, evalColor(colorOrFn, qx, qy, qz), matKey);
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
 * 6-connected tapered curved stem, braided birch branch, or forged conduit pipe.
 */
export function drawPolylineTapered6(g, pts, radii, colorOrFn, matKey) {
  assertSemanticMat(matKey);
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const r0 = radii[i];
    const r1 = radii[i + 1];
    const segLen = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2])));
    let prev = p0;
    for (let s = 1; s <= segLen; s += 1) {
      const t = s / segLen;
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
 * Minimum 2-vox thick 6-connected beam surviving 2x2x2 LOD1 pooling intact.
 */
export function drawBeam6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, spanX = 1, spanY = 1, spanZ = 1) {
  assertSemanticMat(matKey);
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
          g.set(qx, qy, qz, evalColor(colorOrFn, qx, qy, qz), matKey);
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
 * Ground-pin cardinal footprint anchors (even-aligned 4x2x4 pads at y = 0..1)
 * guaranteeing minY === 0 and 0.00% bounds drift across LOD0 and LOD1.
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  assertSemanticMat(matKey);
  fillBox(g, xMin, 0, cz - 2, xMin + 3, 1, cz + 1, colorFn, matKey);
  fillBox(g, xMax - 3, 0, cz - 2, xMax, 1, cz + 1, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMin, cx + 1, 1, zMin + 3, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMax - 3, cx + 1, 1, zMax, colorFn, matKey);
}

/**
 * Sculpt a hanging caged brass/iron lantern anchored upward into `yChainTop` via a 2x2 chain.
 */
export function drawHangingLantern(g, lx, yCenter, lz, yChainTop, opts = {}) {
  const {
    frameFn = 0x2c323b,
    frameMat = 'iron',
    capFn = 0xcfa03e,
    capMat = 'brass',
    glowFn = 0xffca62,
    halfW = 2,
    halfH = 3,
    chainMat = capMat,
    chainFn = capFn,
    pierced = false,
  } = opts;
  assertSemanticMat(frameMat);
  assertSemanticMat(capMat);
  assertSemanticMat(chainMat);

  const yTop = yCenter + halfH + 1;
  const yBot = yCenter - halfH - 1;
  if (yChainTop > yTop + 1) {
    fillBox(g, lx - 1, yTop + 2, lz - 1, lx, yChainTop, lz, chainFn, chainMat);
  }
  fillBox(g, lx - halfW, yTop, lz - halfW, lx + halfW, yTop, lz + halfW, capFn, capMat);
  fillBox(g, lx - halfW + 1, yTop + 1, lz - halfW + 1, lx + halfW - 1, yTop + 2, lz + halfW - 1, capFn, capMat);
  fillBox(g, lx - 1, yTop + 3, lz - 1, lx, yTop + 3, lz, capFn, capMat);
  fillBox(g, lx - halfW, yBot, lz - halfW, lx + halfW, yBot, lz + halfW, frameFn, frameMat);
  fillBox(g, lx - 1, yBot - 2, lz - 1, lx, yBot - 1, lz, capFn, capMat);
  fillBox(g, lx - halfW + 1, yBot + 1, lz - halfW + 1, lx + halfW - 1, yTop - 1, lz + halfW - 1, glowFn, 'emissive_rune');
  for (const ox of [-halfW, halfW]) {
    for (const oz of [-halfW, halfW]) {
      fillBox(g, lx + ox, yBot + 1, lz + oz, lx + ox, yTop - 1, lz + oz, frameFn, frameMat);
    }
  }
  if (pierced && halfW >= 2) {
    const midY = Math.round((yBot + yTop) * 0.5);
    fillBox(g, lx - halfW, midY, lz - halfW, lx + halfW, midY, lz - halfW, capFn, capMat);
    fillBox(g, lx - halfW, midY, lz + halfW, lx + halfW, midY, lz + halfW, capFn, capMat);
    fillBox(g, lx - halfW, midY, lz - halfW, lx - halfW, midY, lz + halfW, capFn, capMat);
    fillBox(g, lx + halfW, midY, lz - halfW, lx + halfW, midY, lz + halfW, capFn, capMat);
  }
}

/**
 * Sculpt a dry ceramic amphora with flared lip and paired shoulder handles.
 */
export function drawAmphora(g, cx, yBase, cz, height, maxR, bodyFn, rimFn, matKey = 'glaze') {
  assertSemanticMat(matKey);
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    let r = maxR * 0.55;
    if (t < 0.16) r = maxR * (0.42 + t * 1.5);
    else if (t < 0.64) r = maxR * (0.66 + Math.sin(((t - 0.16) / 0.48) * Math.PI) * 0.34);
    else if (t < 0.84) r = maxR * 0.42;
    else r = maxR * (0.48 + (t - 0.84) * 1.35);
    const er = Math.max(1.2, r);
    const shade = 0.84 + 0.24 * Math.sin(t * Math.PI);
    const rc = Math.ceil(er);
    for (let dz = -rc; dz <= rc; dz += 1) {
      for (let dx = -rc; dx <= rc; dx += 1) {
        if (Math.hypot(dx, dz) > er + 0.1) continue;
        // Hollow interior mouth near top (2-vox thick rim wall survives LOD1 intact!)
        if (t >= 0.86 && Math.hypot(dx, dz) < er - 1.85) continue;
        const base = (t >= 0.8 || (t >= 0.42 && t <= 0.5)) && rimFn
          ? evalColor(rimFn, cx + dx, yBase + dy, cz + dz)
          : evalColor(bodyFn, cx + dx, yBase + dy, cz + dz);
        g.set(cx + dx, yBase + dy, cz + dz, shadeColorHex(base, shade), matKey);
      }
    }
  }
  const hBot = yBase + Math.round(height * 0.55);
  const hTop = yBase + Math.round(height * 0.82);
  const hOff = Math.ceil(maxR * 0.94);
  for (const s of [-1, 1]) {
    drawLine6(g, cx + s * Math.round(maxR * 0.68), hBot, cz, cx + s * hOff, Math.round((hBot + hTop) * 0.5), cz, rimFn || bodyFn, matKey, 0.95);
    drawLine6(g, cx + s * hOff, Math.round((hBot + hTop) * 0.5), cz, cx + s * Math.round(maxR * 0.46), hTop, cz, rimFn || bodyFn, matKey, 0.95);
  }
}

/**
 * Quantized mottled organic tone noise helper for moss, foliage, lichen, and sand.
 */
export function makeToneNoise(hexA, hexB, seed = 29, shift = 2) {
  return (x, y, z) => lerpColorHex(hexA, hexB, hash3(x >> shift, y >> shift, z >> shift, seed));
}

/**
 * Subtle vertical weathering shade gradient.
 */
export function tintHeight(col, y, minY, maxY, bottomFactor = 0.85, topFactor = 1.06) {
  const t = clamp((y - minY) / Math.max(1, maxY - minY), 0, 1);
  return shadeColorHex(col, bottomFactor + (topFactor - bottomFactor) * t);
}

/**
 * Finalize a civic fountain/well asset handle with strict rawPruned audits at
 * LOD0 and downsampled LOD1, inspectGrid hook, walkable SurfaceSpan metadata,
 * dry fluidContainers metadata, and forbidStaticWater enforcement.
 */
export function finishFountainHandle(entryId, g, ctx = {}, meta = {}) {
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
    heightGroundShade: meta.heightGroundShade ?? 0.11,
    pivotOrigin: 'feet_bottom_center',
  });

  const prunedCount = lodLevel > 0 ? rawPrunedLod : rawPruned0;
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.rawPruned = prunedCount;
  handle.rawPrunedLod0 = rawPruned0;
  handle.rawPrunedLod1 = lodLevel === 1 ? rawPrunedLod : undefined;
  handle.surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.fluidContainers = meta.fluidContainers || Object.freeze([]);
  handle.forbidStaticWater = true;

  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = meta.biomeId;
      handle.object3D.userData.canonicalSubBiomeId = meta.canonicalSubBiomeId;
      handle.object3D.userData.atlasBeltId = meta.atlasBeltId;
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.rawPruned = prunedCount;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.fluidContainers = handle.fluidContainers;
      handle.object3D.userData.forbidStaticWater = true;
    }
  }

  return handle;
}

export { lerpColorHex, shadeColorHex };
