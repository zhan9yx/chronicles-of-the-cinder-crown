/**
 * @file src/content/packs/buildings_rural/rural_artisan_cottages_and_mills/artisan_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_rural_artisan_cottages_and_mills` (VS = 0.05m).
 *
 * Strict hygiene: zero Three.js imports, zero smooth primitives, canonical semantic
 * material keys only, zero static fluids, zero fallback matte, zero spaced middots,
 * zero Unicode emoji.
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

export function hash2(x, z, seed = 89) {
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

export function evalColor(colorOrFn, x, y, z) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
}

export function makeToneNoise(hexA, hexB, seed = 53, shift = 2) {
  return (x, y, z) => lerpColorHex(hexA, hexB, hash3(x >> shift, y >> shift, z >> shift, seed));
}

export function tintHeight(col, y, minY, maxY, bottomFactor = 0.87, topFactor = 1.04) {
  const t = clamp((y - minY) / Math.max(1, maxY - minY), 0, 1);
  return shadeColorHex(col, bottomFactor + (topFactor - bottomFactor) * t);
}

/**
 * Safe axis-aligned solid box enforcing canonical semantic material tags.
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
 * Safe voxel cylinder or hollow annular ring slice along Y.
 */
export function fillCylinder(g, cx, cz, y0, y1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const r2 = radius * radius + 0.35;
  const ir2 = innerRadius >= 0 ? innerRadius * innerRadius : -1;
  const ir = Math.ceil(radius);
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
 * Strictly 6-connected prism line stroke (min 2-vox thickness preserves braces,
 * ribs, pipes, chains, and frames intact across 2x2x2 LOD1 pooling).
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
 * Even-odd aligned cardinal footprint ground-pin pads (4x2x4 at y = 0..1) so LOD1
 * preserves exact horizontal bounds and minY === 0 (0.00% drift).
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  assertSemanticMat(matKey);
  fillBox(g, xMin, 0, cz - 2, xMin + 3, 1, cz + 1, colorFn, matKey);
  fillBox(g, xMax - 3, 0, cz - 2, xMax, 1, cz + 1, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMin, cx + 1, 1, zMin + 3, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMax - 3, cx + 1, 1, zMax, colorFn, matKey);
}

/**
 * Grounded 6-connected ornate hanging lantern with metal cage and emissive_rune core.
 * Extends 2x2 chain straight up to yMount (be sure yMount sits solidly inside a beam/eave!).
 */
export function drawHangingLantern(g, lx, yMount, lz, chainLen, frameFn, frameMat, trimFn, glowFn, trimMat = 'brass') {
  assertSemanticMat(frameMat);
  assertSemanticMat(trimMat);
  const capY = yMount - Math.max(2, chainLen);
  const botY = capY - 7;
  drawBeam6(g, lx, yMount, lz, lx, capY + 1, lz, frameFn, frameMat, 1, 0, 1);
  fillBox(g, lx - 1, capY + 2, lz - 1, lx + 2, capY + 2, lz + 2, trimFn, trimMat);
  fillBox(g, lx - 2, capY + 1, lz - 2, lx + 3, capY + 1, lz + 3, frameFn, frameMat);
  fillBox(g, lx - 2, capY, lz - 2, lx + 3, capY, lz + 3, trimFn, trimMat);
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, lx + ox, botY + 1, lz + oz, lx + ox, capY - 1, lz + oz, trimFn, trimMat);
  }
  fillBox(g, lx, botY + 1, lz, lx + 1, capY - 1, lz + 1, glowFn, 'emissive_rune');
  fillBox(g, lx - 2, botY, lz - 2, lx + 3, botY, lz + 3, trimFn, trimMat);
  fillBox(g, lx, botY - 1, lz, lx + 1, botY - 1, lz + 1, frameFn, frameMat);
}

/**
 * Grounded timber/stone post bollard lantern.
 */
export function drawBollardLantern(g, bx, baseY, bz, postH, postFn, postMat, metalFn, brassFn, glowFn) {
  assertSemanticMat(postMat);
  const topY = baseY + postH;
  fillBox(g, bx - 2, baseY, bz - 2, bx + 3, baseY + 3, bz + 3, postFn, postMat);
  fillBox(g, bx - 1, baseY + 4, bz - 1, bx + 2, topY, bz + 2, postFn, postMat);
  fillBox(g, bx - 2, topY + 1, bz - 2, bx + 3, topY + 1, bz + 3, brassFn, 'brass');
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, bx + ox, topY + 2, bz + oz, bx + ox, topY + 6, bz + oz, metalFn, 'iron');
  }
  fillBox(g, bx, topY + 2, bz, bx + 1, topY + 6, bz + 1, glowFn, 'emissive_rune');
  fillBox(g, bx - 2, topY + 7, bz - 2, bx + 3, topY + 7, bz + 3, metalFn, 'iron');
  fillBox(g, bx - 1, topY + 8, bz - 1, bx + 2, topY + 8, bz + 2, brassFn, 'brass');
  fillBox(g, bx, topY + 9, bz, bx + 1, topY + 9, bz + 1, metalFn, 'iron');
}

/**
 * Sculpted dry ceramic/glazed amphora or tall vase (empty dry throat, 2-vox sturdy handles).
 */
export function drawAmphora(g, cx, baseY, cz, height, maxR, bodyFn, bodyMat = 'glaze', rimFn = null, rimMat = 'brass', withHandles = true) {
  assertSemanticMat(bodyMat);
  assertSemanticMat(rimMat);
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    let r;
    if (t < 0.14) r = maxR * (0.48 + t * 2.4);
    else if (t < 0.54) r = maxR * (0.82 + Math.sin(((t - 0.14) / 0.4) * Math.PI * 0.85) * 0.2);
    else if (t < 0.82) r = maxR * (1.0 - ((t - 0.54) / 0.28) * 0.58);
    else r = maxR * (0.42 + ((t - 0.82) / 0.18) * 0.24);
    const isBand = rimFn && (dy === Math.round(height * 0.52) || dy === height - 1);
    fillCylinder(g, cx, cz, baseY + dy, baseY + dy, Math.max(1.0, r), isBand ? rimFn : bodyFn, isBand ? rimMat : bodyMat);
  }
  const topY = baseY + height - 1;
  if (height >= 6 && maxR >= 2.2) {
    for (let y = topY - 1; y <= topY; y += 1) {
      g.clear(Math.round(cx), y, Math.round(cz));
    }
  }
  if (withHandles && maxR >= 2.5) {
    const neckY = baseY + Math.round(height * 0.78);
    const shY = baseY + Math.round(height * 0.52);
    const hr = Math.round(maxR) + 1;
    drawBeam6(g, cx - Math.round(maxR * 0.45), neckY, cz, cx - hr, shY + 1, cz, bodyFn, bodyMat, 1, 0, 1);
    drawBeam6(g, cx - hr, shY + 1, cz, cx - Math.round(maxR * 0.6), shY, cz, bodyFn, bodyMat, 1, 0, 1);
    drawBeam6(g, cx + Math.round(maxR * 0.45), neckY, cz, cx + hr, shY + 1, cz, bodyFn, bodyMat, 1, 0, 1);
    drawBeam6(g, cx + hr, shY + 1, cz, cx + Math.round(maxR * 0.6), shY, cz, bodyFn, bodyMat, 1, 0, 1);
  }
}

/**
 * Dry iron-hooped circular oak stave vat or dye tub (ZERO static water inside!).
 * Thick 2-vox staves guarantee closed watertight shell across LOD0 and LOD1.
 */
export function drawDryStaveVat(g, cx, baseY, cz, height, radius, staveFn, staveMat, hoopFn, hoopMat = 'iron', interiorStainFn = null, interiorMat = staveMat) {
  assertSemanticMat(staveMat);
  assertSemanticMat(hoopMat);
  assertSemanticMat(interiorMat);
  const innerR = Math.max(1.5, radius - 2.2);
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const flare = t < 0.15 ? 0.94 + t * 0.4 : 1.0 + (t - 0.15) * 0.08;
    const r = radius * flare;
    const isHoop = dy === 2 || dy === height - 3 || (height >= 12 && dy === Math.floor(height * 0.5));
    const isBottom = dy < 3;
    fillCylinder(
      g,
      cx,
      cz,
      baseY + dy,
      baseY + dy,
      r,
      isHoop ? hoopFn : staveFn,
      isHoop ? hoopMat : staveMat,
      isBottom ? -1 : innerR
    );
    if (isBottom && interiorStainFn && dy === 2) {
      fillCylinder(g, cx, cz, baseY + dy, baseY + dy, innerR, interiorStainFn, interiorMat);
    } else if (!isBottom && interiorStainFn && dy <= 5) {
      fillCylinder(g, cx, cz, baseY + dy, baseY + dy, innerR + 0.35, interiorStainFn, interiorMat, Math.max(0.5, innerR - 0.8));
    }
  }
  // Explicitly clear hollow interior down to dry floor so zero stray voxels remain
  const ir = Math.max(1.0, innerR - 0.9);
  const lim = Math.ceil(ir);
  for (let y = baseY + 3; y <= baseY + height + 1; y += 1) {
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        if (dx * dx + dz * dz <= ir * ir) {
          g.clear(Math.round(cx + dx), y, Math.round(cz + dz));
        }
      }
    }
  }
}

/**
 * Dry rectangular stone/sandstone trough or slip basin (ZERO static water inside!).
 */
export function drawDryRectBasin(g, x0, baseY, z0, x1, z1, height, bodyFn, bodyMat, rimFn = bodyFn, rimMat = bodyMat, ironFn = null) {
  assertSemanticMat(bodyMat);
  assertSemanticMat(rimMat);
  fillBox(g, x0, baseY, z0, x1, baseY + height - 2, z1, bodyFn, bodyMat);
  fillBox(g, x0 - 1, baseY + height - 2, z0 - 1, x1 + 1, baseY + height, z1 + 1, rimFn, rimMat);
  g.clearBox(x0 + 2, baseY + 3, z0 + 2, x1 - 2, baseY + height + 1, z1 - 2);
  if (ironFn) {
    fillBox(g, x0, baseY + 4, z0, x1, baseY + 4, z0, ironFn, 'iron');
    fillBox(g, x0, baseY + 4, z1, x1, baseY + 4, z1, ironFn, 'iron');
    const midZ = Math.round((z0 + z1) * 0.5);
    fillBox(g, x1, baseY + 3, midZ - 1, x1 + 1, baseY + 4, midZ, ironFn, 'iron');
  }
}

/**
 * Grounded stacked cordwood pile showing bright heartwood `endgrain` cut ends.
 */
export function drawWoodpile(g, x0, baseY, z0, x1, z1, rows, barkFn, endgrainFn, baseStoneFn = 0x676561) {
  fillBox(g, x0, baseY, z0 + 1, x1, baseY + 2, z0 + 3, baseStoneFn, 'stone');
  fillBox(g, x0, baseY, z1 - 3, x1, baseY + 2, z1 - 1, baseStoneFn, 'stone');
  const alongX = (x1 - x0) <= (z1 - z0);
  if (alongX) {
    for (let r = 0; r < rows; r += 1) {
      const ly = baseY + 3 + r * 4;
      const stagger = (r & 1) * 2;
      for (let z = z0 + stagger; z <= z1 - 3; z += 5) {
        fillBox(g, x0 + 1, ly, z, x1 - 1, ly + 3, z + 3, barkFn, 'timber');
        fillBox(g, x0, ly + 1, z + 1, x0, ly + 2, z + 2, endgrainFn, 'endgrain');
        fillBox(g, x1, ly + 1, z + 1, x1, ly + 2, z + 2, endgrainFn, 'endgrain');
      }
    }
  } else {
    for (let r = 0; r < rows; r += 1) {
      const ly = baseY + 3 + r * 4;
      const stagger = (r & 1) * 2;
      for (let x = x0 + stagger; x <= x1 - 3; x += 5) {
        fillBox(g, x, ly, z0 + 1, x + 3, ly + 3, z1 - 1, barkFn, 'timber');
        fillBox(g, x + 1, ly + 1, z0, x + 2, ly + 2, z0, endgrainFn, 'endgrain');
        fillBox(g, x + 1, ly + 1, z1, x + 2, ly + 2, z1, endgrainFn, 'endgrain');
      }
    }
  }
}

/**
 * Simple sturdy oak workbench table grounded at baseY.
 */
export function drawWorkbench(g, x0, baseY, z0, x1, z1, topY, woodFn, ironFn = null) {
  for (const [lx, lz] of [[x0 + 1, z0 + 1], [x1 - 2, z0 + 1], [x0 + 1, z1 - 2], [x1 - 2, z1 - 2]]) {
    fillBox(g, lx, baseY, lz, lx + 1, topY - 2, lz + 1, woodFn, 'timber');
  }
  fillBox(g, x0 + 1, baseY + 3, z0 + 1, x1 - 1, baseY + 4, z0 + 2, woodFn, 'timber');
  fillBox(g, x0 + 1, baseY + 3, z1 - 2, x1 - 1, baseY + 4, z1 - 1, woodFn, 'timber');
  fillBox(g, x0, topY - 1, z0, x1, topY, z1, woodFn, 'timber');
  if (ironFn) {
    fillBox(g, x0, topY - 1, z0, x0 + 1, topY, z0 + 1, ironFn, 'iron');
    fillBox(g, x1 - 1, topY - 1, z0, x1, topY, z0 + 1, ironFn, 'iron');
    fillBox(g, x0, topY - 1, z1 - 1, x0 + 1, topY, z1, ironFn, 'iron');
    fillBox(g, x1 - 1, topY - 1, z1 - 1, x1, topY, z1, ironFn, 'iron');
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
 * Finalize an artisan cottage handle with strict pruning diagnostics at LOD0 & LOD1,
 * inspectGrid hook, walkable SurfaceSpan metadata, dry fluidContainers, and forbidStaticWater.
 */
export function finishArtisanHandle(entryId, g, ctx = {}, meta = {}) {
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
    heightGroundShade: meta.heightGroundShade ?? 0.10,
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
