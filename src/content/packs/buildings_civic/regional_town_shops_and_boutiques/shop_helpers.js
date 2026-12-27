/**
 * @file src/content/packs/buildings_civic/regional_town_shops_and_boutiques/shop_helpers.js
 * Shared pure-data micro-voxel sculpting & handle-finalization helpers for
 * `pack_regional_town_shops_and_boutiques` (VS = 0.05m).
 *
 * Strict hygiene: zero Three imports, explicit canonical semantic material tags only,
 * zero static fluids, zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const VOXEL_SIZE_METERS = 0.05;

const FORBIDDEN_MAT_KEYS = new Set([
  'matte' + '_voxel',
  'water',
  'water_surface',
  'water_surface_jet',
  'brine',
  'oil',
  'magma',
  'lava',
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

export function hash2(x, z, seed = 37) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 79) {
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
 * Safe axis-aligned solid box helper enforcing canonical semantic material tags.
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
 * Strictly 6-connected line drawer with spherical brush radius so chains, iron
 * brackets, awning struts, rafters, and diagonal timber braces never fragment.
 */
export function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.75) {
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
 * 2-vox-minimum thick 6-connected prism stroke surviving 2x2x2 LOD1 downsampling.
 */
export function drawBeam6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, halfW = 1, halfH = 1, halfD = 1) {
  assertSemanticMat(matKey);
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
 * Ground-pin cardinal footprint toes (2-vox thick at y = 0..1) so LOD1 keeps exact W/D bounds and minY = 0.
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  assertSemanticMat(matKey);
  fillBox(g, xMin, 0, cz - 2, xMin + 3, 1, cz + 2, colorFn, matKey);
  fillBox(g, xMax - 3, 0, cz - 2, xMax, 1, cz + 2, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMin, cx + 2, 1, zMin + 3, colorFn, matKey);
  fillBox(g, cx - 2, 0, zMax - 3, cx + 2, 1, zMax, colorFn, matKey);
}

/**
 * Rounded cobble street apron with corner cuts and subtle curb edging.
 */
export function buildStreetApron(g, xMin, xMax, zMin, zMax, cx, cz, cobbleFn, curbFn, cornerCutSize = 6) {
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const ex = Math.min(x - xMin, xMax - x);
      const ez = Math.min(z - zMin, zMax - z);
      if (ex < cornerCutSize && ez < cornerCutSize && (cornerCutSize - ex) + (cornerCutSize - ez) > cornerCutSize + 2) {
        continue;
      }
      const isEdge = x <= xMin + 1 || x >= xMax - 1 || z <= zMin + 1 || z >= zMax - 1;
      const fn = isEdge ? curbFn : cobbleFn;
      const mat = isEdge ? 'ashlar' : 'stone';
      g.set(x, 0, z, evalColor(fn, x, 0, z), mat);
      g.set(x, 1, z, evalColor(fn, x, 1, z), mat);
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, curbFn, 'ashlar');
}

/**
 * Projecting stone threshold steps climbing from street apron (y = 2) to shop interior floor (floorY).
 */
export function buildDoorThreshold(g, dx0, dx1, zWall, floorY, stoneFn, ashlarFn, proj = 6) {
  const half = Math.floor(proj * 0.5);
  // Lower wide step
  fillBox(g, dx0 - 2, 2, zWall + 1, dx1 + 2, 2, zWall + proj, stoneFn, 'stone');
  fillBox(g, dx0 - 2, 2, zWall + proj - 1, dx1 + 2, 2, zWall + proj, ashlarFn, 'ashlar');
  // Upper threshold step flush to floorY
  if (floorY >= 3) {
    fillBox(g, dx0 - 1, 3, zWall, dx1 + 1, floorY, zWall + half, ashlarFn, 'ashlar');
  }
}

/**
 * Recessed timber/ashlar mullioned casement window with glowing interior backing seated solidly on sill.
 */
export function drawCasementWindow(g, wx0, wx1, wy0, wy1, wallZ, dir, frameFn, sillFn, glassFn, glowFn, sillMat = 'ashlar', frameMat = 'timber') {
  assertSemanticMat(sillMat);
  assertSemanticMat(frameMat);
  const backZ = wallZ - dir * 3;
  const glassZ = wallZ - dir * 1;
  const zMin = Math.min(wallZ, backZ);
  const zMax = Math.max(wallZ, backZ);
  g.clearBox(wx0, wy0, zMin, wx1, wy1, zMax);
  // Projecting sill & lintel
  fillBox(g, wx0 - 2, wy0 - 2, zMin, wx1 + 2, wy0 - 1, wallZ + dir * 2, sillFn, sillMat);
  fillBox(g, wx0 - 2, wy1 + 1, zMin, wx1 + 2, wy1 + 2, wallZ + dir * 2, sillFn, sillMat);
  // Outer jambs
  fillBox(g, wx0 - 1, wy0, zMin, wx0 - 1, wy1, wallZ + dir, frameFn, frameMat);
  fillBox(g, wx1 + 1, wy0, zMin, wx1 + 1, wy1, wallZ + dir, frameFn, frameMat);
  // Grounded luminous backing directly on interior sill (6-connected)
  fillBox(g, wx0, wy0 - 1, backZ, wx1, wy0 - 1, backZ, sillFn, sillMat);
  fillBox(g, wx0, wy0, backZ, wx1, wy1, backZ, glowFn, 'emissive_rune');
  // Recessed glazing
  fillBox(g, wx0, wy0, glassZ, wx1, wy1, glassZ, glassFn, 'glass');
  // 2-vox cross mullions surviving LOD1
  const mx = Math.floor((wx0 + wx1) * 0.5);
  const my = Math.floor((wy0 + wy1) * 0.5);
  fillBox(g, mx, wy0, wallZ, mx + 1, wy1, wallZ, frameFn, frameMat);
  fillBox(g, wx0, my, wallZ, wx1, my + 1, wallZ, frameFn, frameMat);
}

/**
 * Side-wall (X-normal) recessed mullioned window.
 */
export function drawSideWindow(g, wz0, wz1, wy0, wy1, wallX, dir, frameFn, sillFn, glassFn, glowFn, sillMat = 'ashlar', frameMat = 'timber') {
  assertSemanticMat(sillMat);
  assertSemanticMat(frameMat);
  const backX = wallX - dir * 3;
  const glassX = wallX - dir * 1;
  const xMin = Math.min(wallX, backX);
  const xMax = Math.max(wallX, backX);
  g.clearBox(xMin, wy0, wz0, xMax, wy1, wz1);
  fillBox(g, xMin, wy0 - 2, wz0 - 2, wallX + dir * 2, wy0 - 1, wz1 + 2, sillFn, sillMat);
  fillBox(g, xMin, wy1 + 1, wz0 - 2, wallX + dir * 2, wy1 + 2, wz1 + 2, sillFn, sillMat);
  fillBox(g, xMin, wy0, wz0 - 1, wallX + dir, wy1, wz0 - 1, frameFn, frameMat);
  fillBox(g, xMin, wy0, wz1 + 1, wallX + dir, wy1, wz1 + 1, frameFn, frameMat);
  fillBox(g, backX, wy0 - 1, wz0, backX, wy0 - 1, wz1, sillFn, sillMat);
  fillBox(g, backX, wy0, wz0, backX, wy1, wz1, glowFn, 'emissive_rune');
  fillBox(g, glassX, wy0, wz0, glassX, wy1, wz1, glassFn, 'glass');
  const mz = Math.floor((wz0 + wz1) * 0.5);
  const my = Math.floor((wy0 + wy1) * 0.5);
  fillBox(g, wallX, wy0, mz, wallX, wy1, mz + 1, frameFn, frameMat);
  fillBox(g, wallX, my, wz0, wallX, my + 1, wz1, frameFn, frameMat);
}

/**
 * Grounded wrought-iron & brass hanging lantern (2-vox-safe frame + warm emissive core).
 */
export function drawHangingLantern(g, lx, yMount, lz, ironFn, brassFn, glassFn, glowFn, wallAnchorOffset = null) {
  if (wallAnchorOffset) {
    drawBeam6(g, lx + wallAnchorOffset[0], yMount, lz + wallAnchorOffset[1], lx, yMount, lz, ironFn, 'iron', 1, 1, 1);
    drawBeam6(g, lx + wallAnchorOffset[0], yMount - 5, lz + wallAnchorOffset[1], lx, yMount, lz, ironFn, 'iron', 1, 0, 1);
  }
  const capY = yMount - 3;
  const botY = capY - 7;
  drawBeam6(g, lx, yMount, lz, lx, capY + 1, lz, ironFn, 'iron', 1, 0, 1);
  fillBox(g, lx - 2, capY + 1, lz - 2, lx + 2, capY + 2, lz + 2, brassFn, 'brass');
  fillBox(g, lx - 3, capY, lz - 3, lx + 3, capY, lz + 3, ironFn, 'iron');
  // 2-vox corner ribs on front edges so lantern reads cleanly at LOD1
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    fillBox(g, lx + ox, botY + 1, lz + oz, lx + ox, capY - 1, lz + oz, ironFn, 'iron');
  }
  // Luminous inner core seated directly on bottom plate (y = botY)
  fillBox(g, lx - 1, botY + 1, lz - 1, lx + 1, capY - 1, lz + 1, glowFn, 'emissive_rune');
  // Subtle glass glazing flush outside emissive core on cardinal faces
  for (let y = botY + 2; y <= capY - 2; y += 1) {
    for (let d = -1; d <= 1; d += 1) {
      g.set(lx + d, y, lz + 2, evalColor(glassFn, lx + d, y, lz + 2), 'glass');
      g.set(lx + d, y, lz - 2, evalColor(glassFn, lx + d, y, lz - 2), 'glass');
      g.set(lx + 2, y, lz + d, evalColor(glassFn, lx + 2, y, lz + d), 'glass');
      g.set(lx - 2, y, lz + d, evalColor(glassFn, lx - 2, y, lz + d), 'glass');
    }
  }
  fillBox(g, lx - 3, botY, lz - 3, lx + 3, botY, lz + 3, brassFn, 'brass');
  fillBox(g, lx - 1, botY - 1, lz - 1, lx + 1, botY - 1, lz + 1, ironFn, 'iron');
}

/**
 * Dry iron-hooped coopered wooden barrel (zero static fluid fill).
 */
export function drawWoodenBarrel(g, cx, baseY, cz, h, r, oakFn, ironFn, hollowDry = false) {
  for (let y = baseY; y <= baseY + h; y += 1) {
    const t = (y - baseY) / Math.max(1, h);
    const bulge = r + Math.sin(t * Math.PI) * 0.75;
    const isHoop = y === baseY + 1 || y === baseY + h - 1 || (h >= 10 && y === baseY + Math.floor(h * 0.5));
    const ir = Math.ceil(bulge);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > bulge) continue;
        if (hollowDry && y > baseY + 2 && d < bulge - 1.35) continue;
        const mat = isHoop && d >= bulge - 1.15 ? 'iron' : 'timber';
        g.set(cx + dx, y, cz + dz, evalColor(mat === 'iron' ? ironFn : oakFn, cx + dx, y, cz + dz), mat);
      }
    }
  }
}

/**
 * Tied burlap sack (flour, grain, herbs, spices).
 */
export function drawTiedSack(g, cx, baseY, cz, h, rx, rz, fabricFn, ropeFn) {
  const cy = baseY + h * 0.45;
  for (let y = baseY; y <= baseY + h; y += 1) {
    const t = (y - baseY) / Math.max(1, h);
    let scale = 1.0;
    if (t < 0.18) scale = 0.86 + t * 0.8;
    else if (t < 0.65) scale = 1.0 - (t - 0.18) * 0.28;
    else if (t < 0.82) scale = 0.87 - (t - 0.65) * 3.0;
    else scale = 0.36 + (t - 0.82) * 1.15;
    const erx = Math.max(1.2, rx * scale);
    const erz = Math.max(1.2, rz * scale);
    for (let dz = -Math.ceil(erz); dz <= Math.ceil(erz); dz += 1) {
      for (let dx = -Math.ceil(erx); dx <= Math.ceil(erx); dx += 1) {
        const d = (dx * dx) / (erx * erx) + (dz * dz) / (erz * erz);
        if (d > 1.0) continue;
        const isTie = t >= 0.76 && t <= 0.84;
        const col = isTie
          ? evalColor(ropeFn, cx + dx, y, cz + dz)
          : shadeColorHex(
            evalColor(fabricFn, cx + dx, y, cz + dz),
            0.91 + 0.14 * (1 - Math.abs(y - cy) / Math.max(1, h))
          );
        g.set(cx + dx, y, cz + dz, col, 'fabric');
      }
    }
  }
}

/**
 * Timber shipping crate with framed corner battens & diagonal brace.
 */
export function drawWoodenCrate(g, x0, y0, z0, x1, y1, z1, slatFn, trimFn) {
  fillBox(g, x0, y0, z0, x1, y1, z1, slatFn, 'timber');
  // Framed rim rails
  fillBox(g, x0, y0, z0, x1, y0 + 1, z1, trimFn, 'timber');
  fillBox(g, x0, y1 - 1, z0, x1, y1, z1, trimFn, 'timber');
  for (const cx of [x0, x1]) {
    for (const cz of [z0, z1]) {
      fillBox(g, cx, y0, cz, cx, y1, cz, trimFn, 'timber');
    }
  }
  drawLine6(g, x0, y0 + 1, z1, x1, y1 - 1, z1, trimFn, 'timber', 0.45);
  drawLine6(g, x0, y0 + 1, z0, x1, y1 - 1, z0, trimFn, 'timber', 0.45);
}

/**
 * Striped sloped canvas storefront awning projecting forward (+Z) with wrought-iron brackets
 * anchored solidly to the facade wall.
 */
export function drawStripedAwning(g, x0, x1, wallZ, yWall, proj, drop, stripeA, stripeB, ironFn, stripeW = 4) {
  // Side wrought-iron triangular brackets anchored solidly into wallZ
  for (const bx of [x0 + 1, x1 - 1]) {
    drawBeam6(g, bx, yWall - drop - 3, wallZ, bx, yWall - drop - 1, wallZ + proj - 2, ironFn, 'iron', 1, 0, 1);
    drawBeam6(g, bx, yWall - 1, wallZ, bx, yWall - 1, wallZ + proj - 1, ironFn, 'iron', 1, 0, 1);
    drawBeam6(g, bx, yWall - drop - 3, wallZ, bx, yWall - 1, wallZ, ironFn, 'iron', 1, 1, 1);
  }
  for (let dz = 1; dz <= proj; dz += 1) {
    const t = dz / proj;
    const ay = Math.round(yWall - t * drop);
    for (let x = x0; x <= x1; x += 1) {
      const band = Math.floor((x - x0) / stripeW) % 2 === 0;
      const fn = band ? stripeA : stripeB;
      const shade = 1.04 - t * 0.10;
      const col = shadeColorHex(evalColor(fn, x, ay, wallZ + dz), shade);
      // 2-vox thick awning canvas so LOD1 never drops holes
      g.set(x, ay, wallZ + dz, col, 'fabric');
      g.set(x, ay - 1, wallZ + dz, shadeColorHex(col, 0.86), 'fabric');
    }
  }
  // Scalloped front valance fringe
  const valY = yWall - drop - 1;
  const valZ = wallZ + proj;
  for (let x = x0; x <= x1; x += 1) {
    const band = Math.floor((x - x0) / stripeW) % 2 === 0;
    const fn = band ? stripeA : stripeB;
    const scallop = ((x - x0) % stripeW === 0 || (x - x0) % stripeW === stripeW - 1) ? 2 : 3;
    for (let dy = 0; dy < scallop; dy += 1) {
      const col = shadeColorHex(evalColor(fn, x, valY - dy, valZ), dy === scallop - 1 ? 0.88 : 1.0);
      g.set(x, valY - dy, valZ, col, 'fabric');
      g.set(x, valY - dy, valZ - 1, shadeColorHex(col, 0.86), 'fabric');
    }
  }
}

/**
 * Rain downspout attached flush to a wall corner leading down to a splash stone.
 */
export function drawDownspout(g, dx, yTop, yBot, dz, ironFn, stoneFn) {
  fillBox(g, dx, yBot, dz, dx + 1, yTop, dz + 1, ironFn, 'iron');
  for (let y = yBot + 6; y <= yTop - 4; y += 12) {
    fillBox(g, dx - 1, y, dz, dx + 2, y + 1, dz + 1, ironFn, 'iron');
  }
  fillBox(g, dx - 1, yBot, dz - 1, dx + 2, yBot + 1, dz + 2, stoneFn, 'stone');
}

/**
 * Check exact occupied bounds of a VoxelCraftGrid.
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
 * Build a finalized shop handle with strict pruning diagnostics, inspectGrid hook,
 * walkable SurfaceSpan metadata, and forbidStaticWater enforcement.
 */
export function finishShopHandle(entryId, g, ctx = {}, meta = {}) {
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
    heightGroundShade: meta.heightGroundShade ?? 0.11,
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
      handle.object3D.userData.polityId = meta.polityId;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.fluidContainers = handle.fluidContainers;
      handle.object3D.userData.forbidStaticWater = true;
    }
  }
  return handle;
}

/**
 * Helper for creating warm stone/wood/ceramic color transitions cleanly.
 */
export function makeToneNoise(hexA, hexB, seed = 17, shift = 2) {
  return (x, y, z) => lerpColorHex(hexA, hexB, hash3(x >> shift, y >> shift, z >> shift, seed));
}
