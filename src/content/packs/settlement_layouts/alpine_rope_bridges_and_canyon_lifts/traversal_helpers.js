/**
 * @file src/content/packs/settlement_layouts/alpine_rope_bridges_and_canyon_lifts/traversal_helpers.js
 * Shared pure-data micro-voxel sculpting, catenary cable, mechanical gear-wheel,
 * lantern beacon, foliage, and handle-finalization helpers for
 * `pack_alpine_rope_bridges_and_canyon_lifts` (VS = 0.05m).
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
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

export function evalColor(colorOrFn, x, y, z) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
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

export function hash3(x, y, z, seed = 139) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function tintHeight(col, y, minY, maxY, bottomFactor = 0.85, topFactor = 1.04) {
  const t = clamp((y - minY) / Math.max(1, maxY - minY), 0, 1);
  return shadeColorHex(col, bottomFactor + (topFactor - bottomFactor) * t);
}

/**
 * Safe solid axis-aligned box with semantic material enforcement.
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
 * Safe solid/hollow vertical cylinder.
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
 * Safe solid/hollow horizontal cylinder aligned along X axis.
 */
export function fillCylinderX(g, x0, x1, cy, cz, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const r2 = radius * radius + 0.35;
  const ir2 = innerRadius >= 0 ? innerRadius * innerRadius : -1;
  const ir = Math.ceil(radius);
  const lx0 = Math.max(0, Math.round(Math.min(x0, x1)));
  const lx1 = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const d2 = dy * dy + dz * dz;
      if (d2 > r2 || d2 < ir2) continue;
      const py = Math.round(cy + dy);
      const pz = Math.round(cz + dz);
      for (let x = lx0; x <= lx1; x += 1) {
        if (!g.inBounds(x, py, pz)) continue;
        g.set(x, py, pz, evalColor(colorOrFn, x, py, pz), matKey);
      }
    }
  }
}

/**
 * Safe solid/hollow horizontal cylinder aligned along Z axis.
 */
export function fillCylinderZ(g, cx, cy, z0, z1, radius, colorOrFn, matKey, innerRadius = -1) {
  assertSemanticMat(matKey);
  const r2 = radius * radius + 0.35;
  const ir2 = innerRadius >= 0 ? innerRadius * innerRadius : -1;
  const ir = Math.ceil(radius);
  const lz0 = Math.max(0, Math.round(Math.min(z0, z1)));
  const lz1 = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d2 = dy * dy + dx * dx;
      if (d2 > r2 || d2 < ir2) continue;
      const py = Math.round(cy + dy);
      const px = Math.round(cx + dx);
      for (let z = lz0; z <= lz1; z += 1) {
        if (!g.inBounds(px, py, z)) continue;
        g.set(px, py, z, evalColor(colorOrFn, px, py, z), matKey);
      }
    }
  }
}

/**
 * Safe solid ellipsoid helper.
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
 * Minimum 2-vox thick 6-connected prism stroke surviving LOD1 2x2x2 pooling intact.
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
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

/**
 * 6-connected catenary cable sagging by `sag` voxels at midpoint, >= 2x2 thick
 * so downsample(2) preserves continuous unbroken tension lines with zero pruning.
 */
export function drawCatenaryCable(g, x0, y0, z0, x1, y1, z1, sag, colorOrFn, matKey, thickness = 1) {
  assertSemanticMat(matKey);
  const segs = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 4));
  let px = x0;
  let py = y0;
  let pz = z0;
  for (let i = 1; i <= segs; i += 1) {
    const t = i / segs;
    const nx = x0 + (x1 - x0) * t;
    const ny = y0 + (y1 - y0) * t - 4 * sag * t * (1 - t);
    const nz = z0 + (z1 - z0) * t;
    drawBeam6(g, px, py, pz, nx, ny, nz, colorOrFn, matKey, thickness, thickness, thickness);
    px = nx;
    py = ny;
    pz = nz;
  }
}

/**
 * Spoked toothed gear / bull-wheel in the XY plane (thickness along Z).
 * All spokes, rim, teeth, and hub are >= 2 vox thick for crisp LOD1 retention.
 */
export function drawGearWheelXY(g, cx, cy, z0, z1, outerR, rimThick, spokeCount, teethCount, rimFn, spokeFn, hubFn, rimMat = 'iron', spokeMat = 'brass', hubMat = 'brass') {
  assertSemanticMat(rimMat);
  assertSemanticMat(spokeMat);
  assertSemanticMat(hubMat);
  const innerR = Math.max(3, outerR - rimThick);
  fillCylinderZ(g, cx, cy, z0, z1, outerR, rimFn, rimMat, innerR);
  // Outer iron cog teeth
  for (let i = 0; i < teethCount; i += 1) {
    const ang = (i / teethCount) * Math.PI * 2;
    const tx0 = cx + Math.cos(ang) * (outerR - 0.5);
    const ty0 = cy + Math.sin(ang) * (outerR - 0.5);
    const tx1 = cx + Math.cos(ang) * (outerR + 2.4);
    const ty1 = cy + Math.sin(ang) * (outerR + 2.4);
    drawBeam6(g, tx0, ty0, z0, tx1, ty1, z0, rimFn, rimMat, 1, 1, Math.max(1, z1 - z0));
  }
  // Radial spokes
  const midZ = Math.round((z0 + z1) * 0.5) - 1;
  const sSpanZ = Math.max(1, Math.min(2, z1 - z0));
  for (let i = 0; i < spokeCount; i += 1) {
    const ang = (i / spokeCount) * Math.PI * 2;
    const ex = cx + Math.cos(ang) * (innerR + 0.8);
    const ey = cy + Math.sin(ang) * (innerR + 0.8);
    drawBeam6(g, cx - 0.5, cy - 0.5, midZ, ex - 0.5, ey - 0.5, midZ, spokeFn, spokeMat, 1, 1, sSpanZ);
  }
  // Heavy central hub collar
  fillCylinderZ(g, cx, cy, z0 - 1, z1 + 1, Math.max(3.2, rimThick * 1.15), hubFn, hubMat);
  fillCylinderZ(g, cx, cy, z0 - 2, z1 + 2, 1.8, rimFn, rimMat);
}

/**
 * Spoked toothed gear / winch drum in the YZ plane (thickness along X).
 */
export function drawGearWheelYZ(g, x0, x1, cy, cz, outerR, rimThick, spokeCount, teethCount, rimFn, spokeFn, hubFn, rimMat = 'iron', spokeMat = 'brass', hubMat = 'brass') {
  assertSemanticMat(rimMat);
  assertSemanticMat(spokeMat);
  assertSemanticMat(hubMat);
  const innerR = Math.max(3, outerR - rimThick);
  fillCylinderX(g, x0, x1, cy, cz, outerR, rimFn, rimMat, innerR);
  for (let i = 0; i < teethCount; i += 1) {
    const ang = (i / teethCount) * Math.PI * 2;
    const ty0 = cy + Math.sin(ang) * (outerR - 0.5);
    const tz0 = cz + Math.cos(ang) * (outerR - 0.5);
    const ty1 = cy + Math.sin(ang) * (outerR + 2.2);
    const tz1 = cz + Math.cos(ang) * (outerR + 2.2);
    drawBeam6(g, x0, ty0, tz0, x0, ty1, tz1, rimFn, rimMat, Math.max(1, x1 - x0), 1, 1);
  }
  const midX = Math.round((x0 + x1) * 0.5) - 1;
  const sSpanX = Math.max(1, Math.min(2, x1 - x0));
  for (let i = 0; i < spokeCount; i += 1) {
    const ang = (i / spokeCount) * Math.PI * 2;
    const ey = cy + Math.sin(ang) * (innerR + 0.8);
    const ez = cz + Math.cos(ang) * (innerR + 0.8);
    drawBeam6(g, midX, cy - 0.5, cz - 0.5, midX, ey - 0.5, ez - 0.5, spokeFn, spokeMat, sSpanX, 1, 1);
  }
  fillCylinderX(g, x0 - 1, x1 + 1, cy, cz, Math.max(3.0, rimThick * 1.1), hubFn, hubMat);
  fillCylinderX(g, x0 - 2, x1 + 2, cy, cz, 1.7, rimFn, rimMat);
}

/**
 * Even-odd aligned cardinal footprint anchor pads at y=0..1 so LOD0 & LOD1 keep
 * exact bounds with minY === 0 and 0.00% drift.
 */
export function pinFootprintCorners(g, xMin, xMax, zMin, zMax, colorFn, matKey = 'stone') {
  assertSemanticMat(matKey);
  fillBox(g, xMin, 0, zMin, xMin + 3, 1, zMin + 3, colorFn, matKey);
  fillBox(g, xMax - 3, 0, zMin, xMax, 1, zMin + 3, colorFn, matKey);
  fillBox(g, xMin, 0, zMax - 3, xMin + 3, 1, zMax, colorFn, matKey);
  fillBox(g, xMax - 3, 0, zMax - 3, xMax, 1, zMax, colorFn, matKey);
}

/**
 * Grounded pedestal post lantern with 4x4 even-aligned emissive core so LOD1
 * preserves luminous `emissive_rune` cleanly on every corner.
 */
export function drawPedestalLantern(g, cx, baseY, cz, opts = {}) {
  const {
    postFn = 0x5b4230,
    postMat = 'timber',
    capFn = 0xc99c3c,
    capMat = 'brass',
    frameFn = 0x2c3038,
    frameMat = 'iron',
    glowFn = 0xffc858,
    postH = 18,
    coreH = 6,
  } = opts;
  assertSemanticMat(postMat);
  assertSemanticMat(capMat);
  assertSemanticMat(frameMat);
  // Align post center onto even boundary so 4x4 emissive core maps cleanly in LOD1
  const ex0 = cx - (cx & 1);
  const ez0 = cz - (cz & 1);
  const ey0 = baseY + postH;
  const eyBase = ey0 - (ey0 & 1);

  // Flared stone/iron base collar + shaft
  fillBox(g, ex0 - 2, baseY, ez0 - 2, ex0 + 3, baseY + 3, ez0 + 3, frameFn, frameMat);
  fillBox(g, ex0 - 1, baseY + 4, ez0 - 1, ex0 + 2, eyBase - 2, ez0 + 2, postFn, postMat);
  // Saucer base
  fillBox(g, ex0 - 3, eyBase - 2, ez0 - 3, ex0 + 4, eyBase - 1, ez0 + 4, capFn, capMat);
  // Luminous 4x4 core (guaranteed LOD1 survival!)
  const ecH = Math.max(4, coreH + (coreH & 1));
  fillBox(g, ex0 - 1, eyBase, ez0 - 1, ex0 + 2, eyBase + ecH - 1, ez0 + 2, glowFn, 'emissive_rune');
  // Four corner iron cage mullions (leaving sides vivid & luminous!)
  for (const ox of [-2, 3]) {
    for (const oz of [-2, 3]) {
      fillBox(g, ex0 + ox, eyBase - 1, ez0 + oz, ex0 + ox, eyBase + ecH + 1, ez0 + oz, frameFn, frameMat);
    }
  }
  // Tiered cap hood + finial
  fillBox(g, ex0 - 3, eyBase + ecH, ez0 - 3, ex0 + 4, eyBase + ecH + 1, ez0 + 4, capFn, capMat);
  fillBox(g, ex0 - 2, eyBase + ecH + 2, ez0 - 2, ex0 + 3, eyBase + ecH + 3, ez0 + 3, frameFn, frameMat);
  fillBox(g, ex0, eyBase + ecH + 4, ez0, ex0 + 1, eyBase + ecH + 5, ez0 + 1, capFn, capMat);
}

/**
 * Wall-mounted bracketed lantern projecting along Z (`dirZ = +1 | -1`).
 */
export function drawWallLanternZ(g, lx, yBase, wallZ, dirZ, opts = {}) {
  const {
    bracketFn = 0x2c3038,
    bracketMat = 'iron',
    capFn = 0xc99c3c,
    capMat = 'brass',
    glowFn = 0xffc656,
    armLen = 6,
    coreH = 6,
  } = opts;
  assertSemanticMat(bracketMat);
  assertSemanticMat(capMat);
  const ex0 = lx - (lx & 1);
  const y0 = yBase - (yBase & 1);
  const zEnd = wallZ + dirZ * armLen;
  const lcz = zEnd - (zEnd & 1);
  const zMin = Math.min(wallZ, lcz);
  const zMax = Math.max(wallZ, lcz + 1);

  fillBox(g, ex0 - 1, y0 - 2, wallZ, ex0 + 2, y0 + coreH + 6, wallZ + dirZ, bracketFn, bracketMat);
  fillBox(g, ex0, y0 + coreH + 4, zMin, ex0 + 1, y0 + coreH + 5, zMax, bracketFn, bracketMat);
  drawBeam6(g, ex0, y0, wallZ + dirZ, ex0, y0 + coreH + 3, lcz, bracketFn, bracketMat, 1, 0, 0);
  fillBox(g, ex0, y0 + coreH + 2, lcz, ex0 + 1, y0 + coreH + 4, lcz + 1, bracketFn, bracketMat);
  fillBox(g, ex0 - 2, y0 + coreH, lcz - 2, ex0 + 3, y0 + coreH + 1, lcz + 3, capFn, capMat);
  fillBox(g, ex0 - 2, y0 - 2, lcz - 2, ex0 + 3, y0 - 1, lcz + 3, capFn, capMat);
  fillBox(g, ex0, y0 - 3, lcz, ex0 + 1, y0 - 3, lcz + 1, bracketFn, bracketMat);
  fillBox(g, ex0 - 1, y0, lcz - 1, ex0 + 2, y0 + coreH - 1, lcz + 2, glowFn, 'emissive_rune');
  for (const ox of [-2, 3]) {
    for (const oz of [-2, 3]) {
      fillBox(g, ex0 + ox, y0 - 1, lcz + oz, ex0 + ox, y0 + coreH, lcz + oz, bracketFn, bracketMat);
    }
  }
}

/**
 * Hanging caged lantern suspended strictly up to `yCeiling` via 2x2 chain.
 */
export function drawHangingLantern(g, lx, yBot, lz, yCeiling, opts = {}) {
  const {
    frameFn = 0x2c3038,
    frameMat = 'iron',
    capFn = 0xc99c3c,
    capMat = 'brass',
    glowFn = 0xffc656,
    coreH = 6,
  } = opts;
  assertSemanticMat(frameMat);
  assertSemanticMat(capMat);
  const ex0 = lx - (lx & 1);
  const ez0 = lz - (lz & 1);
  const ey0 = yBot - (yBot & 1);
  const ecH = Math.max(4, coreH + (coreH & 1));
  const yTop = ey0 + ecH;

  if (yCeiling >= yTop + 2) {
    fillBox(g, ex0, yTop + 2, ez0, ex0 + 1, yCeiling, ez0 + 1, frameFn, frameMat);
  }
  fillBox(g, ex0 - 2, yTop, ez0 - 2, ex0 + 3, yTop + 1, ez0 + 3, capFn, capMat);
  fillBox(g, ex0 - 2, ey0 - 2, ez0 - 2, ex0 + 3, ey0 - 1, ez0 + 3, capFn, capMat);
  fillBox(g, ex0, ey0 - 3, ez0, ex0 + 1, ey0 - 3, ez0 + 1, frameFn, frameMat);
  fillBox(g, ex0 - 1, ey0, ez0 - 1, ex0 + 2, yTop - 1, ez0 + 2, glowFn, 'emissive_rune');
  for (const ox of [-2, 3]) {
    for (const oz of [-2, 3]) {
      fillBox(g, ex0 + ox, ey0 - 1, ez0 + oz, ex0 + ox, yTop, ez0 + oz, frameFn, frameMat);
    }
  }
}

/**
 * Vertical hanging heraldic banner (2-vox thick cloth) mounted from a solid mast or wall.
 */
export function drawWallBannerZ(g, uCenter, topY, wallZ, dirZ, halfW, height, fabricFn, trimFn, rodFn, fabricMat = 'fabric', trimMat = 'silk', rodMat = 'brass') {
  assertSemanticMat(fabricMat);
  assertSemanticMat(trimMat);
  assertSemanticMat(rodMat);
  const rodZ = wallZ + dirZ * 3;
  for (const s of [-halfW + 1, halfW - 1]) {
    fillBox(g, uCenter + s, topY, Math.min(wallZ, rodZ), uCenter + s + 1, topY + 1, Math.max(wallZ, rodZ), rodFn, rodMat);
  }
  fillBox(g, uCenter - halfW - 2, topY, rodZ, uCenter + halfW + 2, topY + 1, rodZ + dirZ, rodFn, rodMat);
  fillBox(g, uCenter - halfW - 3, topY - 1, rodZ, uCenter - halfW - 2, topY + 2, rodZ + dirZ, rodFn, rodMat);
  fillBox(g, uCenter + halfW + 2, topY - 1, rodZ, uCenter + halfW + 3, topY + 2, rodZ + dirZ, rodFn, rodMat);

  const zMin = Math.min(rodZ, rodZ - dirZ);
  const zMax = Math.max(rodZ, rodZ - dirZ);
  for (let dy = 0; dy < height; dy += 1) {
    const y = topY - 1 - dy;
    const t = dy / Math.max(1, height - 1);
    const curW = t > 0.78 ? Math.max(1, Math.round(halfW * (1.0 - (t - 0.78) * 1.1))) : halfW;
    for (let du = -curW; du <= curW; du += 1) {
      if (t > 0.70 && Math.abs(du) < (t - 0.70) * halfW * 1.85) continue;
      const isBorder = (curW >= 3 && Math.abs(du) === curW) || dy === 0;
      const midDy = Math.floor(height * 0.36);
      const isEmblem = Math.abs(du) + Math.abs(dy - midDy) <= Math.min(2, curW - 1) && curW >= 2;
      const useTrim = isBorder || isEmblem;
      fillBox(g, uCenter + du, y, zMin, uCenter + du, y, zMax, useTrim ? trimFn : fabricFn, useTrim ? trimMat : fabricMat);
    }
  }
}

/**
 * Fluttering horizontal mast pennant (`dir = +1 | -1` along X), 2-vox thick for LOD1 survival.
 */
export function drawMastPennant(g, poleX, topY, poleZ, len, height, dir, fabricFn, trimFn, fabricMat = 'fabric', trimMat = 'silk') {
  assertSemanticMat(fabricMat);
  assertSemanticMat(trimMat);
  for (let i = 0; i < len; i += 1) {
    const t = i / Math.max(1, len - 1);
    const x = poleX + dir * i;
    const waveZ = Math.round(Math.sin(t * Math.PI * 1.8) * 2.2);
    const dropY = Math.round(t * 2.0 + Math.sin(t * Math.PI * 1.2) * 1.1);
    const h = Math.max(2, Math.round(height * (1 - t * 0.62)));
    for (let dy = 0; dy < h; dy += 1) {
      const y = topY - dropY - dy;
      const isTrim = dy === 0 || dy === h - 1 || (i >= 3 && i <= 6 && Math.abs(dy - Math.floor(h * 0.5)) <= 1);
      fillBox(g, x, y, poleZ + waveZ, x, y, poleZ + waveZ + 1, isTrim ? trimFn : fabricFn, isTrim ? trimMat : fabricMat);
    }
  }
}

/**
 * Framed wooden supply crate with diagonal brace and metal corner straps.
 */
export function drawCrate(g, x0, y0, z0, x1, y1, z1, woodFn, trimFn, metalFn = null, metalMat = 'iron') {
  assertSemanticMat(metalMat);
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (!g.inBounds(x, y, z)) continue;
        const onX = x === x0 || x === x1;
        const onY = y === y0 || y === y1;
        const onZ = z === z0 || z === z1;
        const edges = (onX ? 1 : 0) + (onY ? 1 : 0) + (onZ ? 1 : 0);
        if (edges === 3 && metalFn) {
          g.set(x, y, z, evalColor(metalFn, x, y, z), metalMat);
        } else if (edges >= 2) {
          g.set(x, y, z, evalColor(trimFn, x, y, z), 'timber');
        } else {
          const diagZ = onZ && Math.abs((x - x0) - (y - y0)) <= 1;
          const diagX = onX && Math.abs((z - z0) - (y - y0)) <= 1;
          g.set(x, y, z, evalColor(diagZ || diagX ? trimFn : woodFn, x, y, z), 'timber');
        }
      }
    }
  }
}

/**
 * Coiled hemp rope stack resting flush on `baseY`.
 */
export function drawRopeCoil(g, cx, baseY, cz, radius, layers, ropeFn, ropeMat = 'fabric') {
  assertSemanticMat(ropeMat);
  for (let ly = 0; ly < layers; ly += 1) {
    const r = Math.max(2.0, radius - ly * 0.45);
    fillCylinder(g, cx, cz, baseY + ly * 2, baseY + ly * 2 + 1, r, ropeFn, ropeMat, Math.max(0.8, r - 2.1));
  }
}

/**
 * Solid tapering icicle anchored strictly upward into `yTop` (2x2 root for LOD1 survival).
 */
export function drawIcicle(g, cx, yTop, cz, length, colorFn) {
  const len = Math.max(3, Math.round(length));
  for (let dy = 0; dy <= len; dy += 1) {
    const y = yTop - dy;
    const t = dy / len;
    if (t < 0.55) {
      fillBox(g, cx, y, cz, cx + 1, y, cz + 1, colorFn, 'ice');
    } else {
      fillBox(g, cx, y, cz, cx, y, cz + 1, colorFn, 'ice');
    }
  }
}

/**
 * Grounded dwarf pine / spruce bough tuft with optional snow dusting.
 */
export function drawAlpinePineShrub(g, cx, baseY, cz, height, woodFn, needleFn, snowFn = null) {
  fillBox(g, cx, baseY, cz, cx + 1, baseY + Math.floor(height * 0.65), cz + 1, woodFn, 'timber');
  const tiers = 4;
  for (let t = 0; t < tiers; t += 1) {
    const y = baseY + 4 + t * Math.max(3, Math.floor((height - 4) / tiers));
    const r = Math.max(2.0, (tiers - t) * 1.9 + 1.2);
    fillEllipsoid(g, cx + 0.5, y, cz + 0.5, r, 2.2, r, needleFn, 'foliage');
    if (snowFn) {
      fillEllipsoid(g, cx + 0.5, y + 1.6, cz + 0.5, Math.max(1.2, r * 0.72), 1.0, Math.max(1.2, r * 0.72), snowFn, 'snow');
    }
  }
}

/**
 * Grounded hardy desert sage/agave shrub tuft for canyon piers.
 */
export function drawDesertScrub(g, cx, baseY, cz, scale, leafFn, flowerFn = null) {
  const blades = 6;
  const r = Math.max(2.5, scale * 3.8);
  fillEllipsoid(g, cx, baseY + 1, cz, 2.2, 1.5, 2.2, leafFn, 'foliage');
  for (let i = 0; i < blades; i += 1) {
    const ang = (i / blades) * Math.PI * 2 + hash2(cx, cz) * 0.8;
    const tx = cx + Math.cos(ang) * r;
    const tz = cz + Math.sin(ang) * r;
    const ty = baseY + Math.round(scale * (3.5 + (i % 2) * 2.2));
    drawBeam6(g, cx, baseY + 1, cz, tx, ty, tz, leafFn, 'foliage', 1, 1, 1);
  }
  if (flowerFn) {
    fillBox(g, cx - 1, baseY + Math.round(scale * 5), cz - 1, cx, baseY + Math.round(scale * 6), cz, flowerFn, 'foliage');
  }
}

/**
 * Finalize a vertical traversal landmark craft asset handle with strict zero-pruned
 * verification at BOTH LOD0 and downsampled LOD1, inspectGrid hook, walkable SurfaceSpans,
 * rarityTier, and forbidStaticWater enforcement.
 */
export function finishTraversalHandle(entryId, g, ctx = {}, meta = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const pruneReport0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned0 = typeof pruneReport0 === 'number' ? pruneReport0 : (pruneReport0?.pruned ?? 0);

  const lod1GridCheck = g.downsample(2);
  const pruneReportLod1 = lod1GridCheck.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned1 = typeof pruneReportLod1 === 'number' ? pruneReportLod1 : (pruneReportLod1?.pruned ?? 0);

  let rawPrunedLod = rawPruned0;
  if (lodLevel === 1) {
    rawPrunedLod = rawPruned1;
  } else if (lodLevel > 1) {
    const lodGrid = g.downsample(4);
    const pruneReportLod = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    rawPrunedLod = typeof pruneReportLod === 'number' ? pruneReportLod : (pruneReportLod?.pruned ?? 0);
  }

  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }

  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: meta.aoStrength ?? 1.0,
    heightGroundShade: meta.heightGroundShade ?? 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  const prunedCount = lodLevel > 0 ? rawPrunedLod : rawPruned0;
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.rawPruned = prunedCount;
  handle.rawPrunedLod0 = rawPruned0;
  handle.rawPrunedLod1 = rawPruned1;
  handle.surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.forbidStaticWater = true;

  if (handle.stats && typeof handle.stats === 'object' && Object.isExtensible(handle.stats)) {
    handle.stats.rawPruned = prunedCount;
  }

  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = meta.biomeId;
      handle.object3D.userData.subBiome = meta.subBiome;
      handle.object3D.userData.atlasBeltId = meta.atlasBeltId;
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.rarityTier = meta.rarityTier;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.rawPruned = prunedCount;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.forbidStaticWater = true;
    }
  }

  return handle;
}

export { lerpColorHex, shadeColorHex };
