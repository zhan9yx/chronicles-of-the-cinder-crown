/**
 * @file src/content/packs/buildings_rural/regional_countryside_granaries_and_dairies/granary_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_regional_countryside_granaries_and_dairies` (VS = 0.05m).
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

export function hash2(x, z, seed = 97) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 151) {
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
 * Strictly 6-connected prism line stroke (min 2-vox thick survives 2x2x2 LOD1 pooling).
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
 * Grounded 6-connected ornate hanging lantern with even-aligned 2xN x2 emissive_rune core
 * so LOD1 (2x2x2 pooling) preserves luminous glow cleanly on every lantern.
 */
export function drawHangingLantern(g, lxRaw, yMount, lzRaw, chainLen, frameFn, frameMat, trimFn, glowFn, trimMat = 'brass') {
  assertSemanticMat(frameMat);
  assertSemanticMat(trimMat);
  const lx = Math.round(lxRaw) & ~1;
  const lz = Math.round(lzRaw) & ~1;
  const capY = (yMount - Math.max(2, chainLen)) & ~1;
  const botY = capY - 8;
  drawBeam6(g, lx, yMount, lz, lx, capY + 2, lz, frameFn, frameMat, 1, 0, 1);
  fillBox(g, lx - 1, capY + 2, lz - 1, lx + 2, capY + 2, lz + 2, trimFn, trimMat);
  fillBox(g, lx - 2, capY + 1, lz - 2, lx + 3, capY + 1, lz + 3, frameFn, frameMat);
  fillBox(g, lx - 2, capY, lz - 2, lx + 3, capY, lz + 3, trimFn, trimMat);
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, lx + ox, botY + 1, lz + oz, lx + ox, capY - 1, lz + oz, trimFn, trimMat);
  }
  // Even-aligned 2x6x2 emissive_rune core guarantees solid emissive survival under 2x2x2 LOD1 pooling
  fillBox(g, lx, botY + 2, lz, lx + 1, capY - 1, lz + 1, glowFn, 'emissive_rune');
  fillBox(g, lx, botY + 1, lz, lx + 1, botY + 1, lz + 1, trimFn, trimMat);
  fillBox(g, lx - 2, botY, lz - 2, lx + 3, botY, lz + 3, trimFn, trimMat);
  fillBox(g, lx, botY - 1, lz, lx + 1, botY - 1, lz + 1, frameFn, frameMat);
}

/**
 * Grounded wall-bracket lantern with iron arm projecting from wallZ toward +Z/-Z
 * and an even-aligned emissive_rune core guaranteed to survive LOD1.
 */
export function drawBracketLantern(g, lxRaw, bracketY, wallZ, outDir, frameFn, frameMat, trimFn, glowFn, trimMat = 'brass') {
  assertSemanticMat(frameMat);
  assertSemanticMat(trimMat);
  const lx = Math.round(lxRaw) & ~1;
  const lz = (Math.round(wallZ + outDir * 5)) & ~1;
  const capY = (bracketY - 2) & ~1;
  const botY = capY - 6;
  // Wall mounting plate & stout bracket arm
  fillBox(g, lx - 1, bracketY - 3, wallZ, lx + 2, bracketY + 3, wallZ + outDir, frameFn, frameMat);
  drawBeam6(g, lx, bracketY + 1, wallZ, lx, bracketY + 1, lz, frameFn, frameMat, 1, 1, 1);
  drawBeam6(g, lx, bracketY - 2, wallZ, lx, bracketY + 1, lz - outDir * 1, frameFn, frameMat, 1, 0, 1);
  // Suspension collar
  fillBox(g, lx, capY + 1, lz, lx + 1, bracketY, lz + 1, frameFn, frameMat);
  fillBox(g, lx - 2, capY, lz - 2, lx + 3, capY, lz + 3, trimFn, trimMat);
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, lx + ox, botY + 1, lz + oz, lx + ox, capY - 1, lz + oz, frameFn, frameMat);
  }
  fillBox(g, lx, botY + 2, lz, lx + 1, capY - 1, lz + 1, glowFn, 'emissive_rune');
  fillBox(g, lx - 2, botY, lz - 2, lx + 3, botY + 1, lz + 3, trimFn, trimMat);
  fillBox(g, lx, botY - 1, lz, lx + 1, botY - 1, lz + 1, frameFn, frameMat);
}

/**
 * Grounded stone/timber post bollard lantern with even-aligned emissive_rune core.
 */
export function drawBollardLantern(g, bxRaw, baseY, bzRaw, postH, postFn, postMat, frameFn, frameMat, trimFn, glowFn) {
  assertSemanticMat(postMat);
  assertSemanticMat(frameMat);
  const bx = Math.round(bxRaw) & ~1;
  const bz = Math.round(bzRaw) & ~1;
  const topY = (baseY + postH) & ~1;
  fillBox(g, bx - 2, baseY, bz - 2, bx + 3, baseY + 3, bz + 3, postFn, postMat);
  fillBox(g, bx - 1, baseY + 4, bz - 1, bx + 2, topY + 1, bz + 2, postFn, postMat);
  fillBox(g, bx - 2, topY + 1, bz - 2, bx + 3, topY + 1, bz + 3, trimFn, 'brass');
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, bx + ox, topY + 2, bz + oz, bx + ox, topY + 7, bz + oz, frameFn, frameMat);
  }
  fillBox(g, bx, topY + 2, bz, bx + 1, topY + 7, bz + 1, glowFn, 'emissive_rune');
  fillBox(g, bx - 2, topY + 8, bz - 2, bx + 3, topY + 8, bz + 3, frameFn, frameMat);
  fillBox(g, bx - 1, topY + 9, bz - 1, bx + 2, topY + 9, bz + 2, trimFn, 'brass');
  fillBox(g, bx, topY + 10, bz, bx + 1, topY + 10, bz + 1, frameFn, frameMat);
}

/**
 * Dry gleaming brass milk-churn (closed shell base, tapered shoulder, open dry neck, handles).
 */
export function drawBrassMilkChurn(g, cx, baseY, cz, height, maxR, brassFn, ironFn, withLid = false) {
  fillCylinder(g, cx, cz, baseY, baseY + 1, maxR + 0.25, ironFn, 'iron');
  for (let dy = 2; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    let r;
    if (t < 0.6) r = maxR;
    else if (t < 0.78) r = maxR - ((t - 0.6) / 0.18) * (maxR * 0.42);
    else if (t < 0.92) r = maxR * 0.58;
    else r = maxR * 0.7;
    const isBand = dy === 2 || dy === Math.round(height * 0.58) || dy === height - 2;
    const innerR = (!withLid && dy >= height - 4) ? Math.max(0.8, r - 1.5) : -1;
    fillCylinder(g, cx, cz, baseY + dy, baseY + dy, r, isBand ? ironFn : brassFn, isBand ? 'iron' : 'brass', innerR);
  }
  if (!withLid) {
    for (let y = baseY + height - 3; y <= baseY + height; y += 1) {
      g.clear(Math.round(cx), y, Math.round(cz));
    }
  } else {
    fillCylinder(g, cx, cz, baseY + height, baseY + height + 1, maxR * 0.62, brassFn, 'brass');
    fillBox(g, cx - 1, baseY + height + 2, cz - 1, cx + 1, baseY + height + 2, cz + 1, ironFn, 'iron');
  }
  const shY = baseY + Math.round(height * 0.64);
  const hr = Math.round(maxR) + 1;
  drawBeam6(g, cx - Math.round(maxR * 0.6), shY + 2, cz, cx - hr, shY + 1, cz, ironFn, 'iron', 0, 1, 1);
  drawBeam6(g, cx - hr, shY + 1, cz, cx - Math.round(maxR * 0.8), shY - 2, cz, ironFn, 'iron', 0, 1, 1);
  drawBeam6(g, cx + Math.round(maxR * 0.6), shY + 2, cz, cx + hr, shY + 1, cz, ironFn, 'iron', 0, 1, 1);
  drawBeam6(g, cx + hr, shY + 1, cz, cx + Math.round(maxR * 0.8), shY - 2, cz, ironFn, 'iron', 0, 1, 1);
}

/**
 * Waxed cheese wheel (optionally cut wedge revealing creamy golden paste inside).
 */
export function drawCheeseWheel(g, cx, baseY, cz, radius, height, rindFn, pasteFn = null, matKey = 'glaze', cutWedge = false) {
  assertSemanticMat(matKey);
  const ir = Math.ceil(radius);
  for (let dy = 0; dy < height; dy += 1) {
    const isTopBot = dy === 0 || dy === height - 1;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (dx * dx + dz * dz > radius * radius + 0.3) continue;
        if (cutWedge && dx > 0 && dz > 0 && Math.abs(dz) <= dx * 1.15) continue;
        const onCutFace = cutWedge && ((dx === 0 && dz >= 0) || (dz === 0 && dx >= 0));
        const colFn = (onCutFace && pasteFn) ? pasteFn : (isTopBot ? rindFn : rindFn);
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, baseY + dy, pz)) continue;
        g.set(px, baseY + dy, pz, evalColor(colFn, px, baseY + dy, pz), matKey);
      }
    }
  }
}

/**
 * Dry terracotta/glazed amphora (empty dry throat, 2-vox sturdy handles).
 */
export function drawAmphora(g, cx, baseY, cz, height, maxR, bodyFn, bodyMat = 'tile', rimFn = null, rimMat = 'glaze', withHandles = true) {
  assertSemanticMat(bodyMat);
  assertSemanticMat(rimMat);
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    let r;
    if (t < 0.14) r = maxR * (0.48 + t * 2.4);
    else if (t < 0.54) r = maxR * (0.82 + Math.sin(((t - 0.14) / 0.4) * Math.PI * 0.85) * 0.2);
    else if (t < 0.82) r = maxR * (1.0 - ((t - 0.54) / 0.28) * 0.58);
    else r = maxR * (0.42 + ((t - 0.82) / 0.18) * 0.24);
    const isBand = rimFn && (dy === Math.round(height * 0.5) || dy === height - 1);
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
    const shY = baseY + Math.round(height * 0.5);
    const hr = Math.round(maxR) + 1;
    drawBeam6(g, cx - Math.round(maxR * 0.45), neckY, cz, cx - hr, shY + 1, cz, bodyFn, bodyMat, 1, 0, 1);
    drawBeam6(g, cx - hr, shY + 1, cz, cx - Math.round(maxR * 0.6), shY, cz, bodyFn, bodyMat, 1, 0, 1);
    drawBeam6(g, cx + Math.round(maxR * 0.45), neckY, cz, cx + hr, shY + 1, cz, bodyFn, bodyMat, 1, 0, 1);
    drawBeam6(g, cx + hr, shY + 1, cz, cx + Math.round(maxR * 0.6), shY, cz, bodyFn, bodyMat, 1, 0, 1);
  }
}

/**
 * Dry iron-hooped circular stave vat or grain tub (ZERO static water inside!).
 */
export function drawDryStaveVat(g, cx, baseY, cz, height, radius, staveFn, staveMat, hoopFn, hoopMat = 'iron') {
  assertSemanticMat(staveMat);
  assertSemanticMat(hoopMat);
  const innerR = Math.max(1.4, radius - 2.1);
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
  }
  const ir = Math.max(1.0, innerR - 0.9);
  const lim = Math.ceil(ir);
  for (let y = baseY + 3; y <= baseY + height + 1; y += 1) {
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        if (dx * dx + dz * dz <= ir * ir) g.clear(Math.round(cx + dx), y, Math.round(cz + dz));
      }
    }
  }
}

/**
 * Dry rectangular stone basin or cistern trough (ZERO static water inside!).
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
  }
}

/**
 * Grounded stacked cordwood pile revealing bright endgrain heartwood ends.
 */
export function drawWoodpile(g, x0, baseY, z0, x1, z1, rows, barkFn, endgrainFn, baseStoneFn = 0x676561) {
  fillBox(g, x0, baseY, z0 + 1, x1, baseY + 2, z0 + 3, baseStoneFn, 'stone');
  fillBox(g, x0, baseY, z1 - 3, x1, baseY + 2, z1 - 1, baseStoneFn, 'stone');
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

/**
 * Plump cinched burlap grain or spice sack (6-connected).
 */
export function drawBurlapSack(g, cx, baseY, cz, rx, height, rz, sackFn, tieFn, matKey = 'fabric', openTopContentsFn = null, contentMat = 'tile') {
  assertSemanticMat(matKey);
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const bulge = t < 0.7 ? Math.sin(clamp(t / 0.78, 0.1, 1.0) * Math.PI * 0.78) * 1.08 : 0.9 - (t - 0.7) * 1.4;
    const curRx = Math.max(1.2, rx * bulge);
    const curRz = Math.max(1.2, rz * bulge);
    const isTie = dy === Math.round(height * 0.78) && !openTopContentsFn;
    for (let dz = -Math.ceil(curRz); dz <= Math.ceil(curRz); dz += 1) {
      for (let dx = -Math.ceil(curRx); dx <= Math.ceil(curRx); dx += 1) {
        if ((dx * dx) / (curRx * curRx) + (dz * dz) / (curRz * curRz) > 1.05) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, baseY + dy, pz)) continue;
        g.set(px, baseY + dy, pz, evalColor(isTie ? tieFn : sackFn, px, baseY + dy, pz), matKey);
      }
    }
  }
  if (openTopContentsFn) {
    assertSemanticMat(contentMat);
    fillEllipsoid(g, cx, baseY + height - 1, cz, rx * 0.72, 2.2, rz * 0.72, openTopContentsFn, contentMat);
  }
}

/**
 * Woven round wicker harvest basket brimming with herbs, flowers, or dates.
 */
export function drawWickerBasket(g, cx, baseY, cz, height, radius, wickerFn, rimFn, fillFn, fillMat = 'foliage', moundH = 2.6) {
  assertSemanticMat(fillMat);
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const r = radius * (0.76 + t * 0.24);
    const isRim = dy >= height - 2;
    fillCylinder(g, cx, cz, baseY + dy, baseY + dy, r, isRim ? rimFn : wickerFn, 'timber');
  }
  fillEllipsoid(g, cx, baseY + height, cz, Math.max(1.4, radius - 0.8), moundH, Math.max(1.4, radius - 0.8), fillFn, fillMat);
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
 * Finalize a rural granary/dairy landmark handle with strict pruning checks at LOD0 & LOD1,
 * inspectGrid hook, walkable SurfaceSpan metadata, dry fluidContainers, and forbidStaticWater.
 */
export function finishGranaryHandle(entryId, g, ctx = {}, meta = {}) {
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
    heightGroundShade: meta.heightGroundShade ?? 0.1,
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
      handle.object3D.userData.rarityTier = meta.rarityTier;
      handle.object3D.userData.economyRole = meta.economyRole;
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
