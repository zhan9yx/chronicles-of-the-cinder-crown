/**
 * @file src/content/packs/buildings_rural/pastoral_vineyards_and_greenhouses/pastoral_helpers.js
 * Shared pure-data micro-voxel sculpting and handle-finalization helpers for
 * `pack_pastoral_vineyards_and_greenhouses` (VS = 0.05m).
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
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

export function hash2(x, z, seed = 73) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 113) {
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
 * Draw a strictly 6-connected line with spherical brush radius so arches,
 * vines, rafters, brackets, and chains stay connected at both LOD0 and LOD1.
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
 * Draw a solid 6-connected prism stroke along a 3D segment (2-vox min
 * thickness preserves timber braces, iron ribs, and trellis struts at LOD1).
 */
export function drawBeam6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, spanX = 1, spanY = 1, spanZ = 1) {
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
 * Draw a 6-connected tapered curved stem, vine, or branch across control points.
 */
export function drawPolylineTapered6(g, pts, radii, colorOrFn, matKey) {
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
 * Sculpt a hanging caged conservatory/arbor/porch/loft lantern centered at
 * (lx, yCenter, lz), anchored straight up into `yChainTop` via a 2x2 chain.
 */
export function drawHangingLantern(g, lx, yCenter, lz, yChainTop, opts = {}) {
  const {
    frameFn = 0x2c323b,
    frameMat = 'iron',
    capFn = 0xc99c3c,
    capMat = 'brass',
    glowFn = 0xffca62,
    halfW = 2,
    halfH = 3,
    chainMat = frameMat,
  } = opts;

  const yTop = yCenter + halfH + 1;
  const yBot = yCenter - halfH - 1;

  if (yChainTop > yTop) {
    g.box(lx - 1, yTop + 1, lz - 1, lx, yChainTop, lz, frameFn, chainMat);
  }
  g.box(lx - halfW, yTop, lz - halfW, lx + halfW, yTop, lz + halfW, frameFn, frameMat);
  g.box(lx - halfW + 1, yTop + 1, lz - halfW + 1, lx + halfW - 1, yTop + 2, lz + halfW - 1, capFn, capMat);
  g.box(lx - halfW, yBot, lz - halfW, lx + halfW, yBot, lz + halfW, frameFn, frameMat);
  g.box(lx - 1, yBot - 1, lz - 1, lx, yBot - 1, lz, capFn, capMat);
  g.box(lx - halfW + 1, yBot + 1, lz - halfW + 1, lx + halfW - 1, yTop - 1, lz + halfW - 1, glowFn, 'emissive_rune');
  for (const ox of [-halfW, halfW]) {
    for (const oz of [-halfW, halfW]) {
      g.box(lx + ox, yBot + 1, lz + oz, lx + ox, yTop - 1, lz + oz, frameFn, frameMat);
    }
  }
}

/**
 * Ground-pin cardinal footprint anchors (2-vox thick on even-aligned extents
 * so both LOD0 and LOD1 keep minY === 0 and 0.00% bounds drift).
 */
export function drawFootprintAnchors(g, xMin, xMax, zMin, zMax, cx, cz, colorFn, matKey = 'stone') {
  g.box(xMin, 0, cz - 2, xMin + 3, 1, cz + 1, colorFn, matKey);
  g.box(xMax - 3, 0, cz - 2, xMax, 1, cz + 1, colorFn, matKey);
  g.box(cx - 2, 0, zMin, cx + 1, 1, zMin + 3, colorFn, matKey);
  g.box(cx - 2, 0, zMax - 3, cx + 1, 1, zMax, colorFn, matKey);
}

/**
 * Horizontal oak wine cask resting on low timber chocks.
 */
export function drawBarrelH(g, cx, yBase, cz, halfLen, maxR, oakFn, endFn, ironFn, brassFn, axis = 'z', spigotSide = 0) {
  const cy = yBase + Math.ceil(maxR);
  // Subtle curved oak barrel bulge along barrel axis
  for (let a = -halfLen; a <= halfLen; a += 1) {
    const t = Math.abs(a) / Math.max(1, halfLen);
    const r = maxR * (0.86 + 0.14 * (1 - t * t));
    const isEnd = Math.abs(a) >= halfLen - 1;
    const isHoop = Math.abs(a) === Math.max(1, Math.round(halfLen * 0.65)) || Math.abs(a) === Math.max(1, halfLen - 2);
    const rCeil = Math.ceil(r);
    for (let dy = -rCeil; dy <= rCeil; dy += 1) {
      for (let du = -rCeil; du <= rCeil; du += 1) {
        const d = Math.hypot(du, dy);
        if (d > r + 0.15) continue;
        const px = axis === 'z' ? cx + du : cx + a;
        const py = cy + dy;
        const pz = axis === 'z' ? cz + a : cz + du;
        if (isEnd) {
          g.set(px, py, pz, Math.abs(a) === halfLen && d > r - 0.9 ? oakFn(px, py, pz) : endFn(px, py, pz), Math.abs(a) === halfLen && d > r - 0.9 ? 'timber' : 'endgrain');
        } else if (isHoop && d >= r - 1.15) {
          g.set(px, py, pz, ironFn(px, py, pz), 'iron');
        } else {
          const staveShade = ((Math.round(Math.atan2(dy, du) * 5) & 1) === 0) ? 0.92 : 1.04;
          const col = typeof oakFn === 'function' ? shadeColorHex(oakFn(px, py, pz), staveShade) : shadeColorHex(oakFn, staveShade);
          g.set(px, py, pz, col, 'timber');
        }
      }
    }
  }
  if (spigotSide !== 0) {
    const sx = axis === 'z' ? cx : cx + spigotSide * (halfLen + 1);
    const sz = axis === 'z' ? cz + spigotSide * (halfLen + 1) : cz;
    const sy = cy - Math.max(1, Math.floor(maxR * 0.4));
    g.box(sx, sy, sz, axis === 'z' ? sx : sx + spigotSide, sy + 1, axis === 'z' ? sz + spigotSide : sz, brassFn, 'brass');
  }
}

/**
 * Sculpt a Mediterranean terracotta or glazed amphora with handles and flared rim.
 */
export function drawAmphora(g, cx, yBase, cz, height, maxR, bodyFn, rimFn, matKey = 'glaze') {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    let r = maxR * 0.55;
    if (t < 0.16) r = maxR * (0.38 + t * 1.6);
    else if (t < 0.65) r = maxR * (0.64 + Math.sin(((t - 0.16) / 0.49) * Math.PI) * 0.36);
    else if (t < 0.84) r = maxR * 0.38;
    else r = maxR * (0.38 + (t - 0.84) * 2.1);
    const er = Math.max(1.0, r);
    const shade = 0.86 + 0.22 * Math.sin(t * Math.PI);
    const rc = Math.ceil(er);
    for (let dz = -rc; dz <= rc; dz += 1) {
      for (let dx = -rc; dx <= rc; dx += 1) {
        if (Math.hypot(dx, dz) > er + 0.1) continue;
        const base = t >= 0.84 && rimFn ? (typeof rimFn === 'function' ? rimFn(cx + dx, yBase + dy, cz + dz) : rimFn) : (typeof bodyFn === 'function' ? bodyFn(cx + dx, yBase + dy, cz + dz) : bodyFn);
        g.set(cx + dx, yBase + dy, cz + dz, shadeColorHex(base, shade), matKey);
      }
    }
  }
  // Paired shoulder handles
  const hBot = yBase + Math.round(height * 0.56);
  const hTop = yBase + Math.round(height * 0.84);
  const hOff = Math.ceil(maxR * 0.92);
  for (const s of [-1, 1]) {
    drawLine6(g, cx + s * Math.round(maxR * 0.72), hBot, cz, cx + s * hOff, Math.round((hBot + hTop) * 0.5), cz, rimFn || bodyFn, matKey, 0.5);
    drawLine6(g, cx + s * hOff, Math.round((hBot + hTop) * 0.5), cz, cx + s * Math.round(maxR * 0.42), hTop, cz, rimFn || bodyFn, matKey, 0.5);
  }
}

/**
 * Sculpt a DRY closed rectangular hollow stone basin/trough/vat with zero static water.
 */
export function drawDryRectTrough(g, x0, yBase, z0, x1, yRim, z1, wallThick, floorThick, wallFn, rimFn, matWall = 'stone', matRim = 'ashlar') {
  g.box(x0, yBase, z0, x1, yRim - 1, z1, wallFn, matWall);
  g.box(x0 - 1, yRim - 1, z0 - 1, x1 + 1, yRim, z1 + 1, rimFn, matRim);
  g.clearBox(x0 + wallThick, yBase + floorThick, z0 + wallThick, x1 - wallThick, yRim + 1, z1 - wallThick);
}

/**
 * Sculpt a clustered bunch of ripe royal-purple grapes hanging down from (cx, yTop, cz).
 */
export function drawGrapeCluster(g, cx, yTop, cz, height, maxR, grapeFn, stemFn) {
  g.box(cx, yTop, cz, cx, yTop + 2, cz, stemFn, 'timber');
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const r = Math.max(0.8, maxR * Math.sin((1 - t * 0.85) * Math.PI * 0.68));
    const rc = Math.ceil(r);
    for (let dz = -rc; dz <= rc; dz += 1) {
      for (let dx = -rc; dx <= rc; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.15) {
          g.set(cx + dx, yTop - dy, cz + dz, grapeFn(cx + dx, yTop - dy, cz + dz), 'glaze');
        }
      }
    }
  }
}

/**
 * Sculpt a lush potted/planted citrus tree with gnarled trunk, rounded layered foliage,
 * and glossy ripe oranges/lemons visible through glasshouse panes.
 */
export function drawCitrusTree(g, cx, yBase, cz, trunkH, crownR, barkFn, leafFn, fruitFn) {
  // Root flare
  g.box(cx - 2, yBase, cz - 2, cx + 2, yBase + 2, cz + 2, barkFn, 'timber');
  g.box(cx - 1, yBase + 2, cz - 1, cx + 1, yBase + trunkH, cz + 1, barkFn, 'timber');
  // Four short ascending branches feeding crown lobes
  const cy = yBase + trunkH + 2;
  for (const [ox, oz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
    drawLine6(g, cx, yBase + trunkH - 3, cz, cx + ox * 2, cy + 1, cz + oz * 2, barkFn, 'timber', 0.75);
  }
  // Multi-lobed botanical canopy
  g.ellipsoid(cx, cy + 3, cz, crownR, Math.round(crownR * 0.88), crownR, leafFn, 'foliage');
  g.ellipsoid(cx - Math.round(crownR * 0.45), cy + 1, cz + Math.round(crownR * 0.3), Math.round(crownR * 0.65), Math.round(crownR * 0.58), Math.round(crownR * 0.62), leafFn, 'foliage');
  g.ellipsoid(cx + Math.round(crownR * 0.45), cy + 2, cz - Math.round(crownR * 0.3), Math.round(crownR * 0.62), Math.round(crownR * 0.56), Math.round(crownR * 0.62), leafFn, 'foliage');
  // Ripe 2x2 citrus fruits embedded in outer crown perimeter (survive LOD1!)
  const fruitSpots = [
    [crownR - 1, 2, 1], [-crownR + 1, 1, 2], [2, 4, crownR - 1], [-2, 3, -crownR + 1],
    [1, crownR - 1, -1], [-Math.round(crownR * 0.7), 0, Math.round(crownR * 0.5)],
    [Math.round(crownR * 0.6), 0, -Math.round(crownR * 0.5)],
  ];
  for (const [fx, fy, fz] of fruitSpots) {
    g.box(cx + fx, cy + fy, cz + fz, cx + fx + 1, cy + fy + 1, cz + fz + 1, fruitFn, 'glaze');
  }
}

/**
 * Sculpt a woven-thatch domed skep beehive with coiled horizontal bands,
 * recessed arched flight-hole, and pale timber landing board.
 */
export function drawSkepHive(g, cx, yBase, cz, maxR, height, strawFn, darkFn, woodFn, withCap = false, faceSignZ = 1) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    const r = Math.max(1.2, maxR * Math.pow(Math.cos(t * Math.PI * 0.47), 0.72));
    // Gentle horizontal woven coil undulation (no checkerboard!)
    const coilMod = (Math.sin(dy * 1.45) * 0.5 + 0.5);
    const rCoiled = r + (coilMod > 0.55 ? 0.35 : -0.1);
    const rc = Math.ceil(rCoiled);
    const bandShade = 0.88 + 0.2 * coilMod;
    for (let dz = -rc; dz <= rc; dz += 1) {
      for (let dx = -rc; dx <= rc; dx += 1) {
        if (Math.hypot(dx, dz) > rCoiled + 0.05) continue;
        const px = cx + dx;
        const py = yBase + dy;
        const pz = cz + dz;
        const base = typeof strawFn === 'function' ? strawFn(px, py, pz) : strawFn;
        g.set(px, py, pz, shadeColorHex(base, bandShade), 'thatch');
      }
    }
  }
  // Optional woven conical rain-cap tucked cleanly over crown
  if (withCap) {
    const capBaseY = yBase + height - 3;
    for (let dy = 0; dy <= 5; dy += 1) {
      const cr = Math.max(1.0, (maxR + 1.5) * (1 - dy / 5.4));
      const rc = Math.ceil(cr);
      for (let dz = -rc; dz <= rc; dz += 1) {
        for (let dx = -rc; dx <= rc; dx += 1) {
          if (Math.hypot(dx, dz) <= cr) {
            const col = lerpColorHex(0x8e6b2c, 0xc9a048, dy / 5);
            g.set(cx + dx, capBaseY + dy, cz + dz, col, 'thatch');
          }
        }
      }
    }
  }
  // Top coil knob
  g.box(cx - 1, yBase + height, cz - 1, cx + 1, yBase + height + 1, cz + 1, strawFn, 'thatch');
  // Recessed dark flight-hole facing front + projecting pale landing ledge
  const fz = cz + faceSignZ * Math.round(maxR);
  g.box(cx - 2, yBase, fz - faceSignZ * 1, cx + 2, yBase, fz + faceSignZ * 2, woodFn, 'timber');
  g.box(cx - 1, yBase + 1, fz - faceSignZ * 1, cx + 1, yBase + 3, fz + faceSignZ * 1, darkFn, 'iron');
}

/**
 * Sculpt a plump cinched ivory wool-bale bundle with hemp twine lashings.
 */
export function drawWoolBale(g, cx, yBase, cz, halfX, height, halfZ, woolFn, twineFn) {
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const bulge = 0.88 + 0.14 * Math.sin(t * Math.PI);
    const rx = halfX * bulge;
    const rz = halfZ * bulge;
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        // Rounded superellipse bundle silhouette
        const norm = Math.pow(Math.abs(dx) / Math.max(0.5, rx), 2.6) + Math.pow(Math.abs(dz) / Math.max(0.5, rz), 2.6);
        if (norm > 1.04) continue;
        const isTwine = Math.abs(dx) === Math.max(1, Math.round(halfX * 0.48));
        const px = cx + dx;
        const py = yBase + dy;
        const pz = cz + dz;
        if (isTwine && (norm > 0.72 || dy === 0 || dy === height - 1)) {
          g.set(px, py, pz, twineFn(px, py, pz), 'thatch');
        } else {
          g.set(px, py, pz, woolFn(px, py, pz), 'fabric');
        }
      }
    }
  }
}

/**
 * Finalize a pastoral landmark handle with strict rawPruned audits at LOD0 & LOD1,
 * inspectGrid hook, walkable SurfaceSpan metadata, dry fluidContainers, and forbidStaticWater.
 */
export function finishPastoralHandle(entryId, g, ctx = {}, meta = {}) {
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
