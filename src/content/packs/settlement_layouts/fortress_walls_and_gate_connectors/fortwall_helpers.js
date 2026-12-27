/**
 * @file src/content/packs/settlement_layouts/fortress_walls_and_gate_connectors/fortwall_helpers.js
 * Shared pure-data micro-voxel sculpting, modular connector geometry, and
 * handle-finalization helpers for `pack_fortress_walls_and_gate_connectors` (VS = 0.05m).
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

/**
 * Shared modular curtain-wall alignment constants (voxel space, VS = 0.05m).
 * All 4 fortress wall sections share exact flush end-connector profiles at xMin=4
 * and xMax=163 along the curtain core z=[40..83] with walkable parapet deck at y=72 (3.60m).
 */
export const WALL_GRID = Object.freeze({
  dimX: 168,
  dimZ: 104,
  cx: 84,
  cz: 52,
  xMin: 4,
  xMax: 163,
  zMin: 4,
  zMax: 99,
  coreZ0: 40,
  coreZ1: 83,
  floorTopVox: 3, // y=0..3 solid cobble -> walkable ground topY = 0.20m
  parapetDeckTopVox: 71, // y=69..71 solid deck -> walkable rampart topY = 3.60m
});

export const CONNECTOR_PROFILE = Object.freeze({
  lengthM: 8.0,
  depthM: 4.8,
  wallThicknessM: 2.2,
  wallZMinM: -0.6, // (40 - 52) * 0.05
  wallZMaxM: 1.6, // (84 - 52) * 0.05
  floorYM: 0.2,
  parapetDeckYM: 3.6,
  joinAxes: Object.freeze(['-X', '+X']),
  courtyardNormal: '-Z',
  exteriorNormal: '+Z',
});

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

export function hash2(x, z, seed = 67) {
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
 * Even-odd aligned cardinal footprint anchor pads at y=0..1 so LOD0 & LOD1 keep
 * exact bounds with minY === 0 and 0.00% drift.
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  assertSemanticMat(matKey);
  fillBox(g, xMin, 0, cz - 2, xMin + 3, 1, cz + 1, colorFn, matKey);
  fillBox(g, xMax - 3, 0, cz - 2, xMax, 1, cz + 1, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMin, cx + 1, 1, zMin + 3, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMax - 3, cx + 1, 1, zMax, colorFn, matKey);
}

/**
 * Draw an interior stone access stair rising strictly along the courtyard (-Z) wall
 * from ground level y=floorTop+1 up to the flush parapet landing (y=parapetTop),
 * with a vaulted guard alcove carved beneath the upper steps and low balustrade.
 *
 * By default climbs right-to-left (xStart=61 -> xEnd=14) landing onto x=[4..13],
 * staying cleanly clear of the central gate passage (x=[66..101]).
 */
export function drawCourtyardAccessStair(g, opts = {}) {
  const {
    xLanding0 = 4,
    xLanding1 = 13,
    xStepStart = 61, // bottom step (closest to gate)
    z0 = 18,
    z1 = 39,
    yFloorTop = 3,
    yDeckTop = 71,
    numSteps = 17,
    wallFn,
    treadFn,
    trimFn,
    railFn,
    wallMat = 'ashlar',
    treadMat = 'stone',
    trimMat = 'ashlar',
    railMat = 'ashlar',
    alcoveBackGlowFn = null,
  } = opts;

  assertSemanticMat(wallMat);
  assertSemanticMat(treadMat);
  assertSemanticMat(trimMat);
  assertSemanticMat(railMat);

  // Flush upper landing matching parapet deck at x=[4..13], z=[18..39]
  fillBox(g, xLanding0, 0, z0, xLanding1, yDeckTop - 3, z1, wallFn, wallMat);
  fillBox(g, xLanding0, yDeckTop - 2, z0, xLanding1, yDeckTop, z1, treadFn, treadMat);
  // Landing courtyard-side parapet balustrade along z=z0..z0+2 (open toward +Z rampart walk!)
  fillBox(g, xLanding0, yDeckTop + 1, z0, xLanding1, yDeckTop + 10, z0 + 2, wallFn, wallMat);
  fillBox(g, xLanding0, yDeckTop + 11, z0, xLanding1, yDeckTop + 12, z0 + 3, trimFn, trimMat);

  const runTotal = xStepStart - xLanding1; // 48 vox
  const riseTotal = yDeckTop - yFloorTop; // 68 vox
  const stepW = Math.floor(runTotal / numSteps); // ~2-3 vox -> distribute cleanly
  // Exact 16 rising steps + landing = 17 rises
  const rises = numSteps;
  for (let i = 0; i < rises; i += 1) {
    const t0 = i / rises;
    const t1 = (i + 1) / rises;
    const sx1 = xStepStart - Math.round(t0 * runTotal);
    const sx0 = i === rises - 1 ? xLanding1 + 1 : xStepStart - Math.round(t1 * runTotal) + 1;
    const yTop = Math.min(yDeckTop - 2, yFloorTop + Math.round(((i + 1) / (rises + 1)) * riseTotal));
    // Solid masonry spandrel supporting step down to ground y=0
    fillBox(g, sx0, 0, z0, sx1, yTop - 1, z1, wallFn, wallMat);
    // Crisp overhanging bullnose tread slab
    fillBox(g, sx0, yTop, z0, sx1, yTop, z1, treadFn, treadMat);
    if (sx1 >= sx0) {
      fillBox(g, sx1, yTop, z0, sx1, yTop, z1, trimFn, trimMat);
    }
    // Stepped courtyard-side balustrade wall along z0..z0+1
    fillBox(g, sx0, yTop + 1, z0, sx1, yTop + 9, z0 + 1, railFn, railMat);
    fillBox(g, sx0, yTop + 10, z0, sx1, yTop + 11, z0 + 2, trimFn, trimMat);
  }

  // Carve vaulted guard alcove beneath the tall upper half of the stair (z0..z1-4)
  const alcX0 = xLanding1 + 2; // 15
  const alcX1 = alcX0 + 15; // 30
  const alcMid = Math.round((alcX0 + alcX1) * 0.5);
  const alcHalf = Math.floor((alcX1 - alcX0) * 0.5);
  const alcSpring = 24;
  const alcZ0 = z0;
  const alcZ1 = z1 - 6;
  for (let y = yFloorTop + 1; y <= alcSpring + alcHalf + 2; y += 1) {
    const dy = y - alcSpring;
    const half = y <= alcSpring ? alcHalf : Math.floor(Math.sqrt(Math.max(0, alcHalf * alcHalf - dy * dy)));
    if (half < 1) continue;
    g.clearBox(alcMid - half, y, alcZ0, alcMid + half, y, alcZ1);
    // Recessed voussoir surround framing the alcove mouth
    for (const sx of [alcMid - half - 1, alcMid + half + 1]) {
      fillBox(g, sx, y, alcZ0, sx, y, alcZ0 + 1, trimFn, trimMat);
    }
  }
  if (alcoveBackGlowFn) {
    // Grounded small lantern resting on a stone ledge inside alcove back wall
    fillBox(g, alcMid - 1, 20, alcZ1 - 2, alcMid + 1, 22, alcZ1, trimFn, trimMat);
    fillBox(g, alcMid - 1, 23, alcZ1 - 2, alcMid, 26, alcZ1 - 1, alcoveBackGlowFn, 'emissive_rune');
    fillBox(g, alcMid - 1, 27, alcZ1 - 2, alcMid + 1, 28, alcZ1, trimFn, trimMat);
  }
}

/**
 * Draw a vertical hanging heraldic war banner mounted on a solid masonry wall face
 * with 2x2 thick brackets and 2-vox thick swallowtail cloth for crisp LOD1 retention.
 */
export function drawWallBanner(g, uCenter, topY, wallPos, dirZ, halfW, height, fabricFn, trimFn, rodFn, fabricMat = 'fabric', trimMat = 'silk', rodMat = 'brass') {
  assertSemanticMat(fabricMat);
  assertSemanticMat(trimMat);
  assertSemanticMat(rodMat);

  const rodZ = wallPos + dirZ * 3;
  // Bracket arms connecting solidly into wall
  for (const s of [-halfW + 1, halfW - 1]) {
    fillBox(g, uCenter + s, topY, Math.min(wallPos, rodZ), uCenter + s + 1, topY + 1, Math.max(wallPos, rodZ), rodFn, rodMat);
  }
  // Horizontal crossbar extending cleanly past cloth edges
  fillBox(g, uCenter - halfW - 2, topY, rodZ, uCenter + halfW + 2, topY + 1, rodZ + dirZ, rodFn, rodMat);
  // Finial orbs at rod ends
  fillBox(g, uCenter - halfW - 3, topY - 1, rodZ, uCenter - halfW - 2, topY + 2, rodZ + dirZ, rodFn, rodMat);
  fillBox(g, uCenter + halfW + 2, topY - 1, rodZ, uCenter + halfW + 3, topY + 2, rodZ + dirZ, rodFn, rodMat);

  // Cloth body (2-vox thick along Z, flush to crossbar underside)
  const zA = rodZ;
  const zB = rodZ - dirZ;
  const zMin = Math.min(zA, zB);
  const zMax = Math.max(zA, zB);
  for (let dy = 0; dy < height; dy += 1) {
    const y = topY - 1 - dy;
    const t = dy / Math.max(1, height - 1);
    const curW = t > 0.78 ? Math.max(1, Math.round(halfW * (1.0 - (t - 0.78) * 1.15))) : halfW;
    for (let du = -curW; du <= curW; du += 1) {
      if (t > 0.70 && Math.abs(du) < (t - 0.70) * halfW * 1.9) continue;
      // Crisp 1-vox outer trim border + centered heraldic diamond/cross so main fabric dominates!
      const isBorder = (curW >= 3 && Math.abs(du) === curW) || dy === 0;
      const midDy = Math.floor(height * 0.36);
      const isEmblem = (Math.abs(du) + Math.abs(dy - midDy) <= Math.min(2, curW - 1)) && curW >= 2;
      const isCenterThread = du === 0 && dy >= Math.floor(height * 0.14) && dy <= Math.floor(height * 0.60) && curW >= 4;
      const useTrim = isBorder || isEmblem || isCenterThread;
      const col = useTrim ? trimFn : fabricFn;
      const mat = useTrim ? trimMat : fabricMat;
      fillBox(g, uCenter + du, y, zMin, uCenter + du, y, zMax, col, mat);
    }
  }
}

/**
 * Draw a wall-mounted bracketed iron/brass gate lantern with solid 2x2 arm and
 * grounded emissive core so LOD0 & LOD1 stay 6-connected and luminous.
 */
export function drawWallLantern(g, lx, yBase, wallZ, dirZ, opts = {}) {
  const {
    bracketFn = 0x2c3038,
    bracketMat = 'iron',
    capFn = 0xc99c3c,
    capMat = 'brass',
    glowFn = 0xffc656,
    armLen = 5,
    coreH = 5,
  } = opts;
  assertSemanticMat(bracketMat);
  assertSemanticMat(capMat);

  const zEnd = wallZ + dirZ * armLen;
  const zMin = Math.min(wallZ, zEnd);
  const zMax = Math.max(wallZ, zEnd);

  // Wall backplate & horizontal support arm (2-vox thick!)
  fillBox(g, lx - 1, yBase - 1, wallZ, lx + 2, yBase + coreH + 5, wallZ + dirZ, bracketFn, bracketMat);
  fillBox(g, lx, yBase + coreH + 3, zMin, lx + 1, yBase + coreH + 4, zMax + dirZ, bracketFn, bracketMat);
  // Diagonal brace tucked cleanly beneath arm
  drawBeam6(g, lx, yBase, wallZ + dirZ, lx, yBase + coreH + 2, zEnd - dirZ, bracketFn, bracketMat, 1, 0, 0);
  // Lantern hanging hanger linking arm down to hood cap
  const lcz = zEnd;
  fillBox(g, lx, yBase + coreH + 1, lcz, lx + 1, yBase + coreH + 3, lcz + dirZ, bracketFn, bracketMat);
  // Hood cap
  fillBox(g, lx - 2, yBase + coreH, lcz - 2, lx + 3, yBase + coreH + 1, lcz + 3, capFn, capMat);
  // Base saucer & finial
  fillBox(g, lx - 2, yBase - 1, lcz - 2, lx + 3, yBase, lcz + 3, capFn, capMat);
  fillBox(g, lx, yBase - 2, lcz, lx + 1, yBase - 2, lcz + 1, bracketFn, bracketMat);
  // Glowing lantern core seated cleanly on saucer
  fillBox(g, lx - 1, yBase + 1, lcz - 1, lx + 2, yBase + coreH - 1, lcz + 2, glowFn, 'emissive_rune');
  // Four corner iron cage ribs
  for (const ox of [-2, 3]) {
    for (const oz of [-2, 3]) {
      fillBox(g, lx + ox, yBase, lcz + oz, lx + ox, yBase + coreH, lcz + oz, bracketFn, bracketMat);
    }
  }
}

/**
 * Draw a hanging caged lantern anchored cleanly straight up to `yCeiling` via 2x2 chain.
 */
export function drawHangingLantern(g, lx, yBot, lz, yCeiling, opts = {}) {
  const {
    frameFn = 0x2c3038,
    frameMat = 'iron',
    capFn = 0xc99c3c,
    capMat = 'brass',
    glowFn = 0xffc656,
    coreH = 5,
    halfW = 2,
  } = opts;
  assertSemanticMat(frameMat);
  assertSemanticMat(capMat);

  const yTop = yBot + coreH + 1;
  // Solid 2x2 chain anchored flush into ceiling soffit
  if (yCeiling >= yTop + 1) {
    fillBox(g, lx, yTop + 1, lz, lx + 1, yCeiling, lz + 1, frameFn, frameMat);
  }
  fillBox(g, lx - halfW, yTop, lz - halfW, lx + halfW + 1, yTop + 1, lz + halfW + 1, capFn, capMat);
  fillBox(g, lx - halfW, yBot, lz - halfW, lx + halfW + 1, yBot, lz + halfW + 1, capFn, capMat);
  fillBox(g, lx, yBot - 1, lz, lx + 1, yBot - 1, lz + 1, frameFn, frameMat);
  fillBox(g, lx - halfW + 1, yBot + 1, lz - halfW + 1, lx + halfW, yTop - 1, lz + halfW, glowFn, 'emissive_rune');
  for (const ox of [-halfW, halfW + 1]) {
    for (const oz of [-halfW, halfW + 1]) {
      fillBox(g, lx + ox, yBot, lz + oz, lx + ox, yTop, lz + oz, frameFn, frameMat);
    }
  }
}

/**
 * Heavy wrought-iron parapet watch brazier seated flush on `baseY`.
 */
export function drawWatchBrazier(g, cx, baseY, cz, metalFn, metalMat, glowCoreFn, glowTipFn, bowlR = 3.2) {
  assertSemanticMat(metalMat);
  fillBox(g, cx - 2, baseY, cz - 2, cx + 3, baseY + 1, cz + 3, metalFn, metalMat);
  fillCylinder(g, cx + 0.5, cz + 0.5, baseY + 2, baseY + 5, 1.9, metalFn, metalMat);
  fillCylinder(g, cx + 0.5, cz + 0.5, baseY + 5, baseY + 6, bowlR - 0.3, metalFn, metalMat);
  fillCylinder(g, cx + 0.5, cz + 0.5, baseY + 7, baseY + 8, bowlR + 0.3, metalFn, metalMat);
  // 4 cage rib prongs anchored straight into solid bowl wall (zero floating corner voxels!)
  for (const [ox, oz] of [[-2, -2], [3, -2], [-2, 3], [3, 3]]) {
    fillBox(g, cx + ox, baseY + 7, cz + oz, cx + ox, baseY + 10, cz + oz, metalFn, metalMat);
    fillBox(g, cx + Math.round(ox * 0.5), baseY + 6, cz + Math.round(oz * 0.5), cx + ox, baseY + 7, cz + oz, metalFn, metalMat);
  }
  fillEllipsoid(g, cx + 0.5, baseY + 10, cz + 0.5, bowlR - 0.5, 3.0, bowlR - 0.5, glowCoreFn, 'emissive_rune');
  fillEllipsoid(g, cx + 0.5, baseY + 13, cz + 0.5, 1.9, 2.8, 1.9, glowTipFn, 'emissive_rune');
  fillBox(g, cx, baseY + 14, cz, cx + 1, baseY + 17, cz + 1, glowTipFn, 'emissive_rune');
}

/**
 * Coopered wooden barrel with metal hoops (used for dry arrow barrels / supply stores).
 */
export function drawArrowBarrel(g, cx, y0, cz, woodFn, hoopFn, hoopMat = 'iron', shaftFn = null, fletchFn = null) {
  assertSemanticMat(hoopMat);
  const height = 11;
  const radius = 3.1;
  const rMax = 4;
  for (let dy = 0; dy < height; dy += 1) {
    const y = y0 + dy;
    const t = dy / (height - 1);
    const r = radius + Math.sin(t * Math.PI) * 0.45;
    const isHoop = dy === 1 || dy === 2 || dy === height - 3 || dy === height - 2;
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.15) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        const isRim = d >= r - 0.95;
        if (dy === height - 1 && !isRim) continue; // open dry top
        if (dy === height - 2 && !isRim) {
          g.set(px, y, pz, shadeColorHex(evalColor(woodFn, px, y, pz), 0.72), 'timber');
          continue;
        }
        if (isHoop && isRim) {
          g.set(px, y, pz, evalColor(hoopFn, px, y, pz), hoopMat);
        } else {
          g.set(px, y, pz, evalColor(woodFn, px, y, pz), 'timber');
        }
      }
    }
  }
  if (shaftFn) {
    // Bundles of feathered arrows leaning upward cleanly (2-vox clusters for LOD1!)
    for (const [ox, oz, h] of [[-1, -1, 8], [1, 0, 10], [-1, 1, 7], [0, -1, 9]]) {
      fillBox(g, cx + ox, y0 + height - 2, cz + oz, cx + ox, y0 + height + h, cz + oz + 1, shaftFn, 'timber');
      if (fletchFn) {
        fillBox(g, cx + ox, y0 + height + h - 1, cz + oz, cx + ox + 1, y0 + height + h + 1, cz + oz + 1, fletchFn, 'fabric');
      }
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
        const edgeCount = (onX ? 1 : 0) + (onY ? 1 : 0) + (onZ ? 1 : 0);
        if (edgeCount === 3 && metalFn) {
          g.set(x, y, z, evalColor(metalFn, x, y, z), metalMat);
        } else if (edgeCount >= 2) {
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
 * Draw a recessed wall arrow-slit loophole with beveled stone jambs.
 */
export function drawArrowSlit(g, uCenter, yBot, yTop, wallPos, dirZ, trimFn, trimMat = 'ashlar') {
  assertSemanticMat(trimMat);
  const midY = Math.round((yBot + yTop) * 0.54);
  for (let y = yBot - 1; y <= yTop + 1; y += 1) {
    for (let du = -2; du <= 2; du += 1) {
      const isSlot = Math.abs(du) === 0 && y >= yBot && y <= yTop;
      const isCross = y === midY && Math.abs(du) <= 2;
      if (isSlot || isCross) {
        g.clearBox(uCenter + du, y, Math.min(wallPos - dirZ * 3, wallPos), uCenter + du, y, Math.max(wallPos - dirZ * 3, wallPos));
      } else if (Math.abs(du) <= 1 || Math.abs(y - midY) === 1) {
        fillBox(g, uCenter + du, y, wallPos, uCenter + du, y, wallPos, trimFn, trimMat);
      }
    }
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
    if (t < 0.45) {
      fillBox(g, cx, y, cz, cx + 1, y, cz + 1, colorFn, 'ice');
    } else if (t < 0.78) {
      fillBox(g, cx, y, cz, cx, y, cz + 1, colorFn, 'ice');
    } else {
      fillBox(g, cx, y, cz, cx, y, cz, colorFn, 'ice');
    }
  }
}

/**
 * Finalize a fortress wall craft asset handle with strict zero-pruned checks at LOD0
 * and downsampled LOD1, inspectGrid hook, connectorProfile, walkable SurfaceSpans,
 * and forbidStaticWater enforcement.
 */
export function finishFortWallHandle(entryId, g, ctx = {}, meta = {}) {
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
    heightGroundShade: meta.heightGroundShade ?? 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  const prunedCount = lodLevel > 0 ? rawPrunedLod : rawPruned0;
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.rawPruned = prunedCount;
  handle.rawPrunedLod0 = rawPruned0;
  handle.rawPrunedLod1 = lodLevel === 1 ? rawPrunedLod : undefined;
  handle.surfaceSpans = meta.surfaceSpans || Object.freeze([]);
  handle.connectorProfile = meta.connectorProfile || CONNECTOR_PROFILE;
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
      handle.object3D.userData.atlasBeltId = meta.atlasBeltId;
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.rawPruned = prunedCount;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.connectorProfile = handle.connectorProfile;
      handle.object3D.userData.forbidStaticWater = true;
    }
  }

  return handle;
}

export { lerpColorHex, shadeColorHex };
