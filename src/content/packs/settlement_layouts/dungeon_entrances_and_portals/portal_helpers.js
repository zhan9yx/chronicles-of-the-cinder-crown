/**
 * @file src/content/packs/settlement_layouts/dungeon_entrances_and_portals/portal_helpers.js
 * Shared pure-data micro-voxel sculpting & handle-finalization helpers for
 * `pack_dungeon_entrances_and_portals` (VS = 0.05m).
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback untagged slots, zero spaced middots, zero Unicode emoji.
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

export function hash2(x, z, seed = 43) {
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

export function hexNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az, ax * 0.8660254 + az * 0.5) / Math.max(1, radius);
}

export function octNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678) / Math.max(1, radius);
}

/**
 * Strictly 6-connected line with optional spherical brush radius so slender
 * roots, chains, tracery mullions, and obsidian horns survive LOD1 pooling intact.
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
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

/**
 * Draw a 6-connected tapered curved arc sampled across control points.
 */
export function drawPolylineTapered6(g, pts, radii, colorOrFn, matKey) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const r0 = radii[i];
    const r1 = radii[i + 1];
    const segLen = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2])));
    const steps = Math.max(2, segLen);
    let prev = p0;
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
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
 * Draw a solid thick 6-connected prism stroke along a 3D segment (for 2-vox forged chains / beams).
 */
export function drawBeam6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, sizeX = 1, sizeY = 1, sizeZ = 1) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    for (let dy = 0; dy <= sizeY; dy += 1) {
      for (let dz = 0; dz <= sizeZ; dz += 1) {
        for (let dx = 0; dx <= sizeX; dx += 1) {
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
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

/**
 * Draw a 2-vox thick 6-connected catenary forged chain with alternating link tones
 * between two solid anchor points so both LOD0 and LOD1 retain crisp chain links.
 */
export function drawCatenaryChain(g, p0, p1, sagVox, darkFn, hiFn, matKey = 'forged_metal', linkMatAlt = 'iron') {
  const dist = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const segs = Math.max(10, Math.ceil(dist * 1.1));
  let prev = p0;
  for (let i = 1; i <= segs; i += 1) {
    const t = i / segs;
    const sag = Math.sin(t * Math.PI) * sagVox;
    const cur = [
      p0[0] + (p1[0] - p0[0]) * t,
      p0[1] + (p1[1] - p0[1]) * t - sag,
      p0[2] + (p1[2] - p0[2]) * t,
    ];
    const alt = Math.floor(i / 2) % 2 === 0;
    drawBeam6(
      g,
      prev[0], prev[1], prev[2],
      cur[0], cur[1], cur[2],
      alt ? darkFn : hiFn,
      alt ? matKey : linkMatAlt,
      1, 1, 1
    );
    prev = cur;
  }
}

/**
 * Draw a faceted hexagonal columnar-basalt pillar with fractured angled top.
 */
export function drawHexBasaltColumn(g, cx, cz, y0, y1, radius, colFn, matKey = 'stone', tiltX = 0.08, tiltZ = -0.06) {
  const rCeil = Math.ceil(radius) + 1;
  const topBase = Math.round(y1);
  for (let dz = -rCeil; dz <= rCeil; dz += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const h = hexNorm(dx, dz, radius);
      if (h > 1.0) continue;
      const topY = Math.round(topBase + dx * tiltX + dz * tiltZ);
      const isEdge = h > 0.78;
      for (let y = Math.round(y0); y <= topY; y += 1) {
        if (!g.inBounds(cx + dx, y, cz + dz)) continue;
        let col = colFn(cx + dx, y, cz + dz);
        if (y === topY) col = shadeColorHex(col, 1.18);
        else if (isEdge && y % 8 === 0) col = shadeColorHex(col, 0.76);
        g.set(cx + dx, y, cz + dz, col, matKey);
      }
    }
  }
}

/**
 * Ground-pin cardinal footprint anchors (2 vox thick, blended into natural rim stone/soil)
 * so both LOD0 and LOD1 lock exact W x H x D bounds with minY === 0 and 0.00% drift.
 */
export function pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, colFn, matKey = 'stone') {
  g.box(xMin, 0, cz - 2, xMin + 3, 1, cz + 2, colFn, matKey);
  g.box(xMax - 3, 0, cz - 2, xMax, 1, cz + 2, colFn, matKey);
  g.box(cx - 2, 0, zMin, cx + 2, 1, zMin + 3, colFn, matKey);
  g.box(cx - 2, 0, zMax - 3, cx + 2, 1, zMax, colFn, matKey);
}

/**
 * Sculpt a sculpted ritual / forge brazier bowl filled with glowing ember rune coals (zero static fluids).
 */
export function drawRitualBrazier(g, bx, yBase, bz, radius, ironFn, forgedFn, brassFn, emberFn, opts = {}) {
  const r = Math.max(3, Math.round(radius));
  const addCage = opts.addCage !== false;
  const plinthH = opts.plinthH ?? 10;
  // Stepped pedestal column grounding cleanly to yBase
  if (plinthH > 0) {
    g.box(bx - r, yBase, bz - r, bx + r, yBase + 2, bz + r, forgedFn, 'forged_metal');
    g.box(bx - r + 1, yBase + 3, bz - r + 1, bx + r - 1, yBase + plinthH, bz + r - 1, ironFn, 'iron');
    g.box(bx - r, yBase + Math.floor(plinthH * 0.55), bz - r, bx + r, yBase + Math.floor(plinthH * 0.55) + 1, bz + r, brassFn, 'brass');
  }
  const bowlY = yBase + plinthH;
  g.box(bx - r, bowlY, bz - r, bx + r, bowlY + 2, bz + r, forgedFn, 'forged_metal');
  g.box(bx - r - 1, bowlY + 3, bz - r - 1, bx + r + 1, bowlY + 5, bz + r + 1, ironFn, 'iron');
  g.box(bx - r - 2, bowlY + 5, bz - r - 2, bx + r + 2, bowlY + 6, bz + r + 2, forgedFn, 'forged_metal');
  g.box(bx - r - 2, bowlY + 4, bz - r - 2, bx + r + 2, bowlY + 4, bz + r + 2, brassFn, 'brass');

  // Recessed interior bed filled with glowing emissive coals (zero static fluids)
  g.clearBox(bx - r, bowlY + 4, bz - r, bx + r, bowlY + 6, bz + r);
  g.box(bx - r, bowlY + 3, bz - r, bx + r, bowlY + 6, bz + r, (x, y, z) => {
    const hT = clamp((y - (bowlY + 3)) / 4, 0, 1);
    return emberFn(x, y, z, hT);
  }, 'emissive_rune');
  g.ellipsoid(bx, bowlY + 8, bz, r * 0.72, r * 1.1, r * 0.72, (x, y, z) => {
    const hT = clamp((y - (bowlY + 5)) / (r + 4), 0, 1);
    return emberFn(x, y, z, hT);
  }, 'emissive_rune');
  // Tall pointed flame tongue core (2-vox thick for LOD1 survival)
  g.ellipsoid(bx, bowlY + 12, bz, Math.max(1.5, r * 0.36), Math.max(2.5, r * 0.75), Math.max(1.5, r * 0.36), (x, y, z) => emberFn(x, y, z, 0.95), 'emissive_rune');

  // Corner iron prongs / forged cage bars
  const topH = addCage ? bowlY + 7 + Math.round(r * 2.1) : bowlY + 10;
  for (const [ox, oz] of [[-r - 2, -r - 2], [r + 2, -r - 2], [-r - 2, r + 2], [r + 2, r + 2]]) {
    if (addCage) {
      drawLine6(g, bx + ox, bowlY + 6, bz + oz, bx + Math.sign(ox) * (r - 1), topH, bz + Math.sign(oz) * (r - 1), forgedFn, 'forged_metal', 1.1);
    } else {
      g.box(bx + ox, bowlY + 6, bz + oz, bx + ox, bowlY + 10, bz + oz, forgedFn, 'forged_metal');
      g.set(bx + ox, bowlY + 11, bz + oz, brassFn(bx + ox, bowlY + 11, bz + oz), 'brass');
    }
  }
  if (addCage) {
    g.box(bx - r + 1, topH, bz - r + 1, bx + r - 1, topH + 1, bz + r - 1, forgedFn, 'forged_metal');
    g.box(bx - r + 2, topH + 2, bz - r + 2, bx + r - 2, topH + 2, bz + r - 2, brassFn, 'brass');
    g.box(bx - 1, topH + 3, bz - 1, bx + 1, topH + 5, bz + 1, ironFn, 'iron');
  }
}

/**
 * Draw a sculpted weathered skull relief crest facing outward along dirZ (+1 or -1).
 */
export function drawSkullCrestZ(g, sx, syMid, szFace, dirZ, boneFn, darkFn, emberFn, matBone = 'plaster') {
  const mask = [
    '.#####.',
    '#######',
    '#E###E#',
    '#E###E#',
    '###.###',
    '.#.#.#.',
    '.#####.',
  ];
  for (let r = 0; r < mask.length; r += 1) {
    const row = mask[r];
    const wy = syMid + (3 - r);
    for (let c = 0; c < row.length; c += 1) {
      const ch = row[c];
      const wx = sx + (c - 3);
      if (ch === '#') {
        g.set(wx, wy, szFace, boneFn(wx, wy, szFace), matBone);
        g.set(wx, wy, szFace - dirZ, shadeColorHex(boneFn(wx, wy, szFace - dirZ), 0.84), matBone);
      } else if (ch === 'E') {
        g.set(wx, wy, szFace, emberFn(wx, wy, szFace, 0.95), 'emissive_rune');
        g.set(wx, wy, szFace - dirZ, emberFn(wx, wy, szFace - dirZ, 1.0), 'emissive_rune');
      } else if (r === 4 || r === 5) {
        g.set(wx, wy, szFace - dirZ, darkFn(wx, wy, szFace - dirZ), 'iron');
      }
    }
  }
}

/**
 * Finalize a dungeon entrance handle while auditing rawPruned at both LOD0 and LOD1,
 * attaching walkable SurfaceSpans, doorProbeMeta, and forbidStaticWater.
 */
export function finishPortalHandle(entryId, g, ctx = {}, meta = {}) {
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
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.rawPruned = prunedCount;
  handle.rawPrunedLod0 = rawPruned0;
  handle.rawPrunedLod1 = lodLevel === 1 ? rawPrunedLod : undefined;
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
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.rawPruned = prunedCount;
      handle.object3D.userData.surfaceSpans = handle.surfaceSpans;
      handle.object3D.userData.forbidStaticWater = true;
    }
  }

  return handle;
}

export { lerpColorHex, shadeColorHex };
