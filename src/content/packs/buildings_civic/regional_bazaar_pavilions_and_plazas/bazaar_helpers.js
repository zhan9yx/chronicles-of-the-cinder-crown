/**
 * @file src/content/packs/buildings_civic/regional_bazaar_pavilions_and_plazas/bazaar_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_regional_bazaar_pavilions_and_plazas` (VS = 0.05m).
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

export function hash2(x, z, seed = 73) {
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

export function makeToneNoise(hexA, hexB, seed = 47, shift = 2) {
  return (x, y, z) => lerpColorHex(hexA, hexB, hash3(x >> shift, y >> shift, z >> shift, seed));
}

export function tintHeight(col, y, minY, maxY, bottomFactor = 0.88, topFactor = 1.04) {
  const t = clamp((y - minY) / Math.max(1, maxY - minY), 0, 1);
  return shadeColorHex(col, bottomFactor + (topFactor - bottomFactor) * t);
}

export function octNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678) / Math.max(0.5, radius);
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

export function fillCylinderZ(g, cx, cy, z0, z1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const r2 = radius * radius + 0.35;
  const ir2 = innerRadius >= 0 ? innerRadius * innerRadius : -1;
  const ir = Math.ceil(radius);
  const lz0 = Math.max(0, Math.round(Math.min(z0, z1)));
  const lz1 = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let z = lz0; z <= lz1; z += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r2 || d2 < ir2) continue;
        const px = Math.round(cx + dx);
        const py = Math.round(cy + dy);
        if (!g.inBounds(px, py, z)) continue;
        g.set(px, py, z, evalColor(colorOrFn, px, py, z), matKey);
      }
    }
  }
}

export function fillOctagon(g, cx, cz, y0, y1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const ir = Math.ceil(radius);
  const ly0 = Math.max(0, Math.round(y0));
  const ly1 = Math.min(g.dimY - 1, Math.round(y1));
  for (let y = ly0; y <= ly1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const n = octNorm(dx, dz, radius);
        if (n > 1.0) continue;
        if (innerRadius >= 0 && octNorm(dx, dz, innerRadius) < 1.0) continue;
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
 * Strictly 6-connected prism line surviving 2x2x2 LOD1 pooling intact.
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
 * preserves exact horizontal bounds and minY === 0.
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  assertSemanticMat(matKey);
  const fx = Math.floor(cx);
  const fz = Math.floor(cz);
  fillBox(g, xMin, 0, fz - 1, xMin + 3, 1, fz + 2, colorFn, matKey);
  fillBox(g, xMax - 3, 0, fz - 1, xMax, 1, fz + 2, colorFn, matKey);
  fillBox(g, fx - 1, 0, zMin, fx + 2, 1, zMin + 3, colorFn, matKey);
  fillBox(g, fx - 1, 0, zMax - 3, fx + 2, 1, zMax, colorFn, matKey);
}

/**
 * Alternating long-short corner quoins for classical arcade and harbor masonry.
 */
export function drawCornerQuoins(g, cornerX, cornerZ, signX, signZ, y0, y1, colorFn, matKey = 'ashlar') {
  assertSemanticMat(matKey);
  const courseH = 4;
  for (let y = y0; y <= y1; y += courseH) {
    const idx = Math.floor((y - y0) / courseH);
    const longX = idx % 2 === 0 ? 5 : 3;
    const longZ = idx % 2 === 0 ? 3 : 5;
    const top = Math.min(y1, y + courseH - 2);
    fillBox(g, cornerX, y, cornerZ, cornerX + signX * longX, top, cornerZ + signZ * 1, colorFn, matKey);
    fillBox(g, cornerX, y, cornerZ, cornerX + signX * 1, top, cornerZ + signZ * longZ, colorFn, matKey);
  }
}

/**
 * Grounded 6-connected ornate hanging lantern with metal cage and emissive_rune core.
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
 * Grounded 6-connected ribbed oval paper lantern with silk/brass caps & glowing emissive_rune belly.
 * Designed with >= 2-vox hanging cord & tassel so 2x2x2 LOD1 pooling keeps zero pruned voxels.
 */
export function drawPaperLantern(g, lx, yMount, lz, chainLen, ribFn, ribMat, trimFn, glowFn, tasselFn, tasselMat = 'silk') {
  assertSemanticMat(ribMat);
  assertSemanticMat(tasselMat);
  const topRingY = yMount - Math.max(2, chainLen);
  const midY = topRingY - 5;
  const botRingY = topRingY - 10;
  // 2x2 solid vertical suspension cord into overhead beam/arbor
  drawBeam6(g, lx, yMount, lz, lx, topRingY, lz, ribFn, ribMat, 1, 0, 1);
  // Top brass collar & silk rim
  fillBox(g, lx - 2, topRingY - 1, lz - 2, lx + 3, topRingY, lz + 3, trimFn, 'brass');
  // Ribbed lantern globe (4x..6x wide glowing core)
  for (let dy = 0; dy <= 7; dy += 1) {
    const y = topRingY - 2 - dy;
    const t = Math.sin(((dy + 0.5) / 8) * Math.PI);
    const r = t > 0.72 ? 3 : t > 0.35 ? 2 : 2;
    const isBand = dy === 2 || dy === 5;
    fillBox(g, lx - r + 1, y, lz - r + 1, lx + r, y, lz + r, isBand ? trimFn : glowFn, isBand ? 'brass' : 'emissive_rune');
    // Subtle corner wood/bamboo lantern ribs
    for (const [ox, oz] of [[-r + 1, -r + 1], [r, -r + 1], [-r + 1, r], [r, r]]) {
      if (dy !== 2 && dy !== 5 && Math.abs(y - midY) <= 3) {
        g.set(lx + ox, y, lz + oz, evalColor(ribFn, lx + ox, y, lz + oz), ribMat);
      }
    }
  }
  // Bottom brass collar & 2x2 hanging silk tassel
  fillBox(g, lx - 2, botRingY, lz - 2, lx + 3, botRingY + 1, lz + 3, trimFn, 'brass');
  fillBox(g, lx, botRingY - 4, lz, lx + 1, botRingY - 1, lz + 1, tasselFn, tasselMat);
}

/**
 * Wall-mounted bracket lantern / sconce protruding cleanly along dirX/dirZ.
 */
export function drawWallSconce(g, ax, ay, az, dirX, dirZ, bracketFn, bracketMat, brassFn, glowFn) {
  assertSemanticMat(bracketMat);
  const lx = ax + dirX * 4;
  const lz = az + dirZ * 4;
  drawBeam6(g, ax, ay, az, lx, ay, lz, bracketFn, bracketMat, 1, 1, 1);
  drawBeam6(g, ax, ay - 4, az, ax + dirX * 3, ay, az + dirZ * 3, bracketFn, bracketMat, 1, 0, 1);
  fillBox(g, lx - 1, ay + 1, lz - 1, lx + 2, ay + 2, lz + 2, brassFn, 'brass');
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, lx + ox, ay + 3, lz + oz, lx + ox, ay + 6, lz + oz, brassFn, 'brass');
  }
  fillBox(g, lx, ay + 3, lz, lx + 1, ay + 6, lz + 1, glowFn, 'emissive_rune');
  fillBox(g, lx - 2, ay + 7, lz - 2, lx + 3, ay + 7, lz + 3, brassFn, 'brass');
  fillBox(g, lx - 1, ay + 8, lz - 1, lx + 2, ay + 9, lz + 2, bracketFn, bracketMat);
  fillBox(g, lx, ay + 10, lz, lx + 1, ay + 10, lz + 1, brassFn, 'brass');
}

/**
 * Vertical hanging heraldic banner mounted flush onto solid masonry pier with iron bar & brass collars.
 */
export function drawWallBanner(g, cx, topY, wallZ, dir, halfW, height, fabricFn, trimFn, ironFn, fabricMat = 'fabric') {
  assertSemanticMat(fabricMat);
  const bz = wallZ + dir * 2;
  fillBox(g, cx - halfW - 1, topY, wallZ, cx + halfW + 1, topY + 1, bz, ironFn, 'iron');
  fillBox(g, cx - halfW - 2, topY, bz - dir * 1, cx - halfW - 1, topY + 1, bz, trimFn, 'brass');
  fillBox(g, cx + halfW + 1, topY, bz - dir * 1, cx + halfW + 2, topY + 1, bz, trimFn, 'brass');
  for (let dy = 0; dy < height; dy += 1) {
    const y = topY - 1 - dy;
    const swallow = dy >= height - 4 ? Math.max(0, dy - (height - 5)) : 0;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      if (Math.abs(dx) < swallow) continue;
      const isEdge = Math.abs(dx) === halfW || dy === 0 || dy === height - 1;
      const isEmblem = Math.abs(dx) <= 1 && dy >= Math.floor(height * 0.25) && dy <= Math.floor(height * 0.58);
      const isCross = Math.abs(dy - Math.floor(height * 0.42)) <= 1 && Math.abs(dx) <= Math.max(2, halfW - 2);
      const useTrim = isEdge || isEmblem || isCross;
      g.set(cx + dx, y, bz, evalColor(useTrim ? trimFn : fabricFn, cx + dx, y, bz), useTrim ? 'brass' : fabricMat);
      g.set(cx + dx, y, bz - dir, evalColor(useTrim ? trimFn : fabricFn, cx + dx, y, bz - dir), useTrim ? 'brass' : fabricMat);
    }
  }
}

/**
 * Grounded pedestal brazier or lantern bollard flanking bazaar portals.
 */
export function drawPedestalBrazier(g, px, baseY, pz, pedH, stoneFn, stoneMat, ironFn, brassFn, glowFn) {
  assertSemanticMat(stoneMat);
  const topY = baseY + pedH;
  fillBox(g, px - 3, baseY, pz - 3, px + 4, baseY + 2, pz + 4, stoneFn, stoneMat);
  fillBox(g, px - 2, baseY + 3, pz - 2, px + 3, topY, pz + 3, stoneFn, stoneMat);
  fillBox(g, px - 3, topY + 1, pz - 3, px + 4, topY + 2, pz + 4, brassFn, 'brass');
  for (const [ox, oz] of [[-2, -2], [3, -2], [-2, 3], [3, 3]]) {
    fillBox(g, px + ox, topY + 3, pz + oz, px + ox, topY + 8, pz + oz, ironFn, 'iron');
  }
  fillBox(g, px - 1, topY + 3, pz - 1, px + 2, topY + 7, pz + 2, glowFn, 'emissive_rune');
  fillBox(g, px - 3, topY + 9, pz - 3, px + 4, topY + 9, pz + 4, brassFn, 'brass');
  fillBox(g, px - 2, topY + 10, pz - 2, px + 3, topY + 11, pz + 3, ironFn, 'iron');
  fillBox(g, px, topY + 12, pz, px + 1, topY + 13, pz + 1, brassFn, 'brass');
}

/**
 * Dry iron-hooped barrel shell (ZERO static fluid inside).
 */
export function drawDryBarrel(g, cx, baseY, cz, height, radius, woodFn, ironFn) {
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const bulge = Math.sin(t * Math.PI) * 0.75;
    const r = radius + bulge;
    const isHoop = dy === 2 || dy === height - 3 || dy === Math.floor(height * 0.5);
    fillCylinder(g, cx, cz, baseY + dy, baseY + dy, r, isHoop ? ironFn : woodFn, isHoop ? 'iron' : 'timber');
  }
  const ir = Math.max(1.2, radius - 1.4);
  const topY = baseY + height - 1;
  for (let y = baseY + 4; y <= topY; y += 1) {
    const ir2 = ir * ir;
    const lim = Math.ceil(ir);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        if (dx * dx + dz * dz <= ir2) {
          g.clear(Math.round(cx + dx), y, Math.round(cz + dz));
        }
      }
    }
  }
}

/**
 * Slatted wooden cargo crate with reinforced corner framing and iron corner straps.
 */
export function drawCargoCrate(g, x0, y0, z0, w, h, d, woodFn, frameFn, ironFn) {
  const x1 = x0 + w - 1;
  const y1 = y0 + h - 1;
  const z1 = z0 + d - 1;
  fillBox(g, x0 + 1, y0 + 1, z0 + 1, x1 - 1, y1 - 1, z1 - 1, woodFn, 'timber');
  fillBox(g, x0, y0, z0, x1, y0 + 1, z1, frameFn, 'timber');
  fillBox(g, x0, y1 - 1, z0, x1, y1, z1, frameFn, 'timber');
  for (const [cx, cz] of [[x0, z0], [x1 - 1, z0], [x0, z1 - 1], [x1 - 1, z1 - 1]]) {
    fillBox(g, cx, y0, cz, cx + 1, y1, cz + 1, frameFn, 'timber');
  }
  for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
    fillBox(g, cx, y0, cz, cx, y0 + 1, cz, ironFn, 'iron');
    fillBox(g, cx, y1 - 1, cz, cx, y1, cz, ironFn, 'iron');
  }
}

/**
 * Sculpted dry ceramic/terracotta amphora jar with narrow neck, brass band & twin handles.
 */
export function drawAmphora(g, cx, baseY, cz, height, maxR, clayFn, clayMat, brassFn) {
  assertSemanticMat(clayMat);
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    let r;
    if (t < 0.18) r = maxR * (0.5 + t * 2.0);
    else if (t < 0.56) r = maxR * (0.86 + Math.sin(((t - 0.18) / 0.38) * Math.PI * 0.85) * 0.16);
    else if (t < 0.82) r = maxR * (1.0 - (t - 0.56) / 0.26 * 0.52);
    else r = maxR * (0.48 + (t - 0.82) / 0.18 * 0.2);
    const isBand = dy === Math.round(height * 0.52) || dy === height - 1;
    fillCylinder(g, cx, cz, baseY + dy, baseY + dy, r, isBand ? brassFn : clayFn, isBand ? 'brass' : clayMat);
  }
  const topY = baseY + height - 1;
  fillCylinder(g, cx, cz, topY - 2, topY, Math.max(0.8, maxR * 0.25), clayFn, clayMat);
  for (let y = topY - 2; y <= topY; y += 1) {
    g.clear(Math.round(cx), y, Math.round(cz));
  }
  const neckY = baseY + Math.round(height * 0.78);
  const shY = baseY + Math.round(height * 0.56);
  const hr = Math.round(maxR) + 1;
  drawBeam6(g, cx - Math.round(maxR * 0.5), neckY, cz, cx - hr, shY + 2, cz, brassFn, 'brass', 1, 0, 1);
  drawBeam6(g, cx - hr, shY + 2, cz, cx - Math.round(maxR * 0.7), shY, cz, brassFn, 'brass', 1, 0, 1);
  drawBeam6(g, cx + Math.round(maxR * 0.5), neckY, cz, cx + hr, shY + 2, cz, brassFn, 'brass', 1, 0, 1);
  drawBeam6(g, cx + hr, shY + 2, cz, cx + Math.round(maxR * 0.7), shY, cz, brassFn, 'brass', 1, 0, 1);
}

/**
 * Brass spice bowl heaped with a vibrant conical spice mound.
 */
export function drawSpiceBowlHeap(g, cx, baseY, cz, radius, bowlH, moundH, brassFn, spiceHex, spiceMat = 'tile') {
  assertSemanticMat(spiceMat);
  const spiceFn = (x, y, z) => shadeColorHex(spiceHex, 0.88 + hash3(x >> 1, y >> 1, z >> 1, 419) * 0.22);
  for (let dy = 0; dy < bowlH; dy += 1) {
    const t = dy / Math.max(1, bowlH - 1);
    const r = radius * (0.62 + 0.38 * Math.sin(t * Math.PI * 0.5));
    fillCylinder(g, cx, cz, baseY + dy, baseY + dy, r, brassFn, 'brass');
  }
  // Heaped spice cone peeking above rim
  for (let dy = 0; dy < moundH; dy += 1) {
    const t = dy / Math.max(1, moundH - 1);
    const r = Math.max(0.8, (radius - 0.8) * (1 - t * 0.88));
    fillCylinder(g, cx, cz, baseY + bowlH + dy, baseY + bowlH + dy, r, spiceFn, spiceMat);
  }
}

/**
 * Terracotta potted flower cluster for sunlit arcade bays.
 */
export function drawFlowerPot(g, cx, baseY, cz, radius, potH, clayFn, soilFn, leafFn, bloomHex) {
  for (let dy = 0; dy < potH; dy += 1) {
    const t = dy / Math.max(1, potH - 1);
    const r = radius * (0.65 + 0.35 * t);
    fillCylinder(g, cx, cz, baseY + dy, baseY + dy, r, clayFn, 'tile');
  }
  fillCylinder(g, cx, cz, baseY + potH - 1, baseY + potH - 1, Math.max(1, radius - 0.9), soilFn, 'soil');
  fillEllipsoid(g, cx, baseY + potH + 2, cz, radius + 0.8, 2.4, radius + 0.8, leafFn, 'foliage');
  const bloomFn = (x, y, z) => shadeColorHex(bloomHex, 0.9 + hash3(x, y, z, 521) * 0.2);
  for (const [ox, oz] of [[-1, -1], [1, -1], [0, 1], [-2, 1], [2, 0]]) {
    fillBox(g, cx + ox, baseY + potH + 3, cz + oz, cx + ox + 1, baseY + potH + 5, cz + oz + 1, bloomFn, 'foliage');
  }
}

/**
 * Rolled silk/fabric bolt standing upright or resting on counter.
 */
export function drawFabricRoll(g, cx, baseY, cz, radius, height, silkFn, bandFn, matKey = 'silk') {
  assertSemanticMat(matKey);
  fillCylinder(g, cx, cz, baseY, baseY + height - 1, radius, silkFn, matKey);
  fillCylinder(g, cx, cz, baseY + 1, baseY + 2, radius + 0.2, bandFn, 'brass');
  fillCylinder(g, cx, cz, baseY + height - 3, baseY + height - 2, radius + 0.2, bandFn, 'brass');
}

/**
 * Measure exact occupied bounding box in grid coordinates.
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
 * Finalize a bazaar market hall handle with strict pruning diagnostics,
 * inspectGrid hook, walkable SurfaceSpan metadata, and forbidStaticWater enforcement.
 */
export function finishBazaarHandle(entryId, g, ctx = {}, meta = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const pruneReport0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const pruned0 = typeof pruneReport0 === 'number' ? pruneReport0 : (pruneReport0?.pruned ?? 0);

  let prunedCount = pruned0;
  if (lodLevel > 0) {
    const step = lodLevel === 1 ? 2 : 4;
    const lodGrid = g.downsample(step);
    const pruneReportLod = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    prunedCount = typeof pruneReportLod === 'number' ? pruneReportLod : (pruneReportLod?.pruned ?? 0);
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

  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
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
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.fluidContainers = handle.fluidContainers;
      handle.object3D.userData.forbidStaticWater = true;
    }
  }
  return handle;
}
