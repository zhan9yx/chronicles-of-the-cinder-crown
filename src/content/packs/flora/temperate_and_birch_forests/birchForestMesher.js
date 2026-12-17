/**
 * @file src/content/packs/flora/temperate_and_birch_forests/birchForestMesher.js
 * V2 VoxelCraftKernel organic botanical sculptor, 26-neighbor Baked Vertex AO mesher,
 * 3D 6-BFS zero-floating-voxel verifier, exposed exterior pigment auditor, and
 * single-draw-call instanced transform template builder for
 * `pack_c10_temperate_and_birch_forests`.
 *
 * Strict hygiene: zero Unicode emoji, zero middle-dot chars, zero smooth geometry words,
 * zero top-level Three.js instantiation.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  packColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const FLORA_SHARED_MATERIAL_KEY = 'voxel_flora_foliage_instanced';

export const TINT_CHANNEL_MAP = Object.freeze({
  fixed: 0,
  primary: 1,
  secondary: 2,
});

let _visualHandleSeq = 0;

function cleanZero(n) {
  const rounded = Math.round(Number(n) * 1e4) / 1e4;
  return rounded === 0 ? 0 : rounded;
}

export function cleanBounds(bounds) {
  return {
    min: {
      x: cleanZero(bounds.min.x),
      y: cleanZero(bounds.min.y),
      z: cleanZero(bounds.min.z),
    },
    max: {
      x: cleanZero(bounds.max.x),
      y: cleanZero(bounds.max.y),
      z: cleanZero(bounds.max.z),
    },
  };
}

function hashSeed(seed) {
  let h = (Number(seed) | 0) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function createMulberry32(seed) {
  let state = hashSeed(seed) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function modulateHexForProsperity(hex, prosperityState) {
  if (prosperityState !== 'ruined' && prosperityState !== 'weathered') {
    return packColorHex(hex);
  }
  const factor = prosperityState === 'ruined' ? 0.74 : 0.89;
  return shadeColorHex(hex, factor, 0);
}

function extractPaletteList(paletteObj) {
  const out = [];
  const seen = new Set();
  for (const hex of Object.values(paletteObj)) {
    const c = packColorHex(hex);
    if (!seen.has(c)) {
      seen.add(c);
      out.push(c);
    }
  }
  return out;
}

function polishAndSnapBirchGrid(grid, paletteObj, options = {}) {
  const ySmoothStart = Math.max(1, options.ySmoothStart ?? 5);
  const passes = options.passes ?? 2;
  const prosperityState = options.prosperityState || 'flourishing';

  for (let pass = 0; pass < passes; pass += 1) {
    const changes = [];
    for (let y = ySmoothStart; y < grid.dimY - 1; y += 1) {
      for (let z = 1; z < grid.dimZ - 1; z += 1) {
        for (let x = 1; x < grid.dimX - 1; x += 1) {
          const cur = grid.get(x, y, z);
          let n = 0;
          let donor = 0;
          const v0 = grid.get(x - 1, y, z); if (v0) { n += 1; donor = v0; }
          const v1 = grid.get(x + 1, y, z); if (v1) { n += 1; donor = v1; }
          const v2 = grid.get(x, y - 1, z); if (v2) { n += 1; donor = v2; }
          const v3 = grid.get(x, y + 1, z); if (v3) { n += 1; donor = v3; }
          const v4 = grid.get(x, y, z - 1); if (v4) { n += 1; donor = v4; }
          const v5 = grid.get(x, y, z + 1); if (v5) { n += 1; donor = v5; }
          if (cur === 0 && n >= 3) {
            changes.push([x, y, z, donor]);
          } else if (cur !== 0 && n <= 1) {
            changes.push([x, y, z, 0]);
          }
        }
      }
    }
    for (let i = 0; i < changes.length; i += 1) {
      const [x, y, z, val] = changes[i];
      grid.cells[grid._idx(x, y, z)] = val;
    }
  }

  const palHexes = extractPaletteList(paletteObj);
  const pal = palHexes.map((c) => ({
    c,
    r: (c >>> 16) & 0xff,
    g: (c >>> 8) & 0xff,
    b: c & 0xff,
  }));
  const cache = new Map();
  for (let i = 0; i < grid.cells.length; i += 1) {
    const v = grid.cells[i];
    if (v === 0) continue;
    const rgb = v & 0x00ffffff;
    let snapped = cache.get(rgb);
    if (snapped === undefined) {
      const r = (rgb >>> 16) & 0xff;
      const g = (rgb >>> 8) & 0xff;
      const b = rgb & 0xff;
      let best = pal[0].c;
      let bestDist = Infinity;
      for (let k = 0; k < pal.length; k += 1) {
        const dr = r - pal[k].r;
        const dg = g - pal[k].g;
        const db = b - pal[k].b;
        const d = dr * dr + dg * dg + db * db;
        if (d < bestDist) {
          bestDist = d;
          best = pal[k].c;
        }
      }
      snapped = modulateHexForProsperity(best, prosperityState);
      cache.set(rgb, snapped);
    }
    grid.cells[i] = ((v & 0xff000000) | snapped) >>> 0;
  }
}

/**
 * Counts true exposed exterior colors and verifies 3D 6-BFS connectivity to vy === 0.
 */
export function auditGroundedBirchGrid6Bfs(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const strideY = dimX * dimZ;
  const strideZ = dimX;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  const exposedColors = new Set();
  let head = 0;
  let tail = 0;
  let totalOccupiedVoxels = 0;

  for (let y = 0; y < dimY; y += 1) {
    for (let z = 0; z < dimZ; z += 1) {
      const row = y * strideY + z * strideZ;
      for (let x = 0; x < dimX; x += 1) {
        const idx = row + x;
        const val = cells[idx];
        if (val === 0) continue;
        totalOccupiedVoxels += 1;
        if (y === 0) {
          visited[idx] = 1;
          queue[tail++] = idx;
        }
        if (
          !grid.isSolid(x - 1, y, z) ||
          !grid.isSolid(x + 1, y, z) ||
          !grid.isSolid(x, y - 1, z) ||
          !grid.isSolid(x, y + 1, z) ||
          !grid.isSolid(x, y, z - 1) ||
          !grid.isSolid(x, y, z + 1)
        ) {
          exposedColors.add(val & 0x00ffffff);
        }
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const cy = Math.floor(cur / strideY);
    const rem = cur - cy * strideY;
    const cz = Math.floor(rem / strideZ);
    const cx = rem - cz * strideZ;

    if (cx > 0 && cells[cur - 1] !== 0 && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (cx + 1 < dimX && cells[cur + 1] !== 0 && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (cz > 0 && cells[cur - strideZ] !== 0 && !visited[cur - strideZ]) { visited[cur - strideZ] = 1; queue[tail++] = cur - strideZ; }
    if (cz + 1 < dimZ && cells[cur + strideZ] !== 0 && !visited[cur + strideZ]) { visited[cur + strideZ] = 1; queue[tail++] = cur + strideZ; }
    if (cy > 0 && cells[cur - strideY] !== 0 && !visited[cur - strideY]) { visited[cur - strideY] = 1; queue[tail++] = cur - strideY; }
    if (cy + 1 < dimY && cells[cur + strideY] !== 0 && !visited[cur + strideY]) { visited[cur + strideY] = 1; queue[tail++] = cur + strideY; }
  }

  const floatingVoxelCount = totalOccupiedVoxels - tail;
  return {
    ok: totalOccupiedVoxels > 0 && tail > 0 && floatingVoxelCount === 0,
    totalOccupiedVoxels,
    reachableCount: tail,
    floatingVoxelCount,
    exposedColorCount: exposedColors.size,
  };
}

/**
 * Stamps a clean greedy-mesh-friendly terraced foliage cloud cluster made of
 * stepped rectangular tiers with embedded 3x2 blossom, berry, or autumn highlight pads.
 */
function stampTerracedCanopyCloud(grid, cx, yBase, cz, rx, rz, hVox, p, opts = {}) {
  const height = Math.max(8, Math.round(hVox));
  const y0 = Math.max(4, Math.round(yBase));
  const ix = Math.round(cx);
  const iz = Math.round(cz);
  const arx = Math.max(4, Math.round(rx));
  const arz = Math.max(4, Math.round(rz));
  const sunShiftX = opts.sunShiftX ?? 1;
  const sunShiftZ = opts.sunShiftZ ?? 0;

  const twoTier = opts.twoTier === true;
  if (twoTier) {
    const hLower = Math.max(4, Math.round(height * 0.56));
    const yLowerEnd = y0 + hLower - 1;
    const yTop = Math.min(grid.dimY - 2, y0 + height - 1);
    const urx = Math.max(3, arx - 3);
    const urz = Math.max(3, arz - 3);
    // Shaded underside band (flush width along underside so AO stays crisp without extra seam ledges)
    grid.box(ix - arx, y0, iz - arz, ix + arx, y0 + 2, iz + arz, opts.shadowCol ?? p.leafShadow, 1);
    // Broad main foliage tier
    grid.box(ix - arx, y0 + 3, iz - arz, ix + arx, yLowerEnd, iz + arz, opts.lowerCol ?? p.leafDeep, 1);
    // Stepped upper sunlit terrace
    grid.box(
      ix + sunShiftX - urx,
      yLowerEnd + 1,
      iz + sunShiftZ - urz,
      ix + sunShiftX + urx,
      yTop,
      iz + sunShiftZ + urz,
      opts.upperCol ?? p.leafMid,
      1
    );
    if (opts.accents !== false) {
      const ox = Math.max(2, Math.round(urx * 0.5));
      const ayA = Math.min(yTop, yLowerEnd + 2);
      const ayB = Math.max(y0 + 4, yLowerEnd - 1);
      grid.box(ix + ox - 1, ayA - 1, iz + sunShiftZ + urz, ix + ox + 1, ayA, iz + sunShiftZ + urz, p.accentA, 1);
      grid.box(ix - arx, ayB - 1, iz - 2, ix - arx, ayB + 1, iz + 1, p.accentB, 1);
      if (opts.extraBlossom) {
        grid.box(ix - ox, yTop, iz + 1, ix - ox + 2, yTop, iz + 3, p.accentA, 1);
      }
    }
    return;
  }

  const hShadow = Math.max(2, Math.round(height * 0.18));
  const hBody = Math.max(4, Math.round(height * 0.44));
  const hUpper = Math.max(2, height - hShadow - hBody);

  const yShadowEnd = y0 + hShadow - 1;
  const yBodyEnd = yShadowEnd + hBody;
  const yTop = Math.min(grid.dimY - 2, yBodyEnd + hUpper);

  // 1. Shaded underside
  const urx = Math.max(3, arx - 3);
  const urz = Math.max(3, arz - 3);
  grid.box(ix - arx, y0, iz - arz, ix + arx, yShadowEnd, iz + arz, opts.shadowCol ?? p.leafShadow, 1);

  // 2. Main broad foliage tier
  grid.box(ix - arx, yShadowEnd + 1, iz - arz, ix + arx, yBodyEnd, iz + arz, opts.lowerCol ?? p.leafDeep, 1);

  // 3. Stepped upper sunlit terrace
  grid.box(
    ix + sunShiftX - urx,
    yBodyEnd + 1,
    iz + sunShiftZ - urz,
    ix + sunShiftX + urx,
    yTop,
    iz + sunShiftZ + urz,
    opts.upperCol ?? p.leafMid,
    1
  );

  // 4. Optional bright crown cap
  if (opts.hasSunCap && yTop - yBodyEnd >= 4) {
    const crx = Math.max(2, urx - 4);
    const crz = Math.max(2, urz - 4);
    grid.box(
      ix + sunShiftX - crx,
      yTop - 3,
      iz + sunShiftZ - crz,
      ix + sunShiftX + crx,
      yTop,
      iz + sunShiftZ + crz,
      opts.sunCol ?? p.leafSun,
      1
    );
  }

  // 5. Crisp flush blossom, berry, or autumn highlight pads
  if (opts.accents !== false) {
    const ox = Math.max(2, Math.round(urx * 0.5));
    const ayA = Math.min(yTop, yBodyEnd + 2);
    grid.box(ix + ox - 1, ayA - 1, iz + sunShiftZ + urz, ix + ox + 1, ayA, iz + sunShiftZ + urz, p.accentA, 1);
    if (opts.extraBlossom) {
      grid.box(ix - ox, yTop, iz + 1, ix - ox + 2, yTop, iz + 3, p.accentB, 1);
    }
  }
}

/**
 * Stamps a clean 3-step ascending timber bough from trunk into a canopy cloud core
 * (horizontal base arm -> stepped mid arm -> slender tip riser into foliage core).
 */
function stampForkedLimb(grid, sx, sy, sz, tx, ty, tz, rBase, rTip, colBase, colTip) {
  const mx = Math.round(sx + (tx - sx) * 0.54);
  const mz = Math.round(sz + (tz - sz) * 0.54);
  const my = Math.round(sy + (ty - sy) * 0.44);
  // 1. Thick lower outreach arm anchored inside trunk
  grid.box(
    Math.min(sx, mx) - rBase,
    sy,
    Math.min(sz, mz) - rBase,
    Math.max(sx, mx) + rBase,
    sy + rBase + 2,
    Math.max(sz, mz) + rBase,
    colBase,
    1
  );
  // 2. Stepped mid-branch bridge reaching to outer tip X/Z
  grid.box(
    Math.min(mx, tx) - rTip,
    sy + rBase,
    Math.min(mz, tz) - rTip,
    Math.max(mx, tx) + rTip,
    my + rTip + 1,
    Math.max(mz, tz) + rTip,
    colTip,
    1
  );
  // 3. Slender vertical riser anchoring directly into the solid foliage cloud core
  grid.box(
    tx - rTip,
    my,
    tz - rTip,
    tx + rTip,
    ty + rTip + 2,
    tz + rTip,
    colTip,
    1
  );
}

/**
 * Stamps a slender multi-segment upright sapling or shrub stem from ground root mound
 * cleanly up into its foliage crown (preserving daylight gaps between sibling stems).
 */
function stampSlenderStem(grid, sx, sz, dx, dz, topY, rStem, colBase, colTop) {
  const ix = Math.round(sx);
  const iz = Math.round(sz);
  const midX = ix + Math.round(dx * 0.48);
  const midZ = iz + Math.round(dz * 0.48);
  const tipX = ix + dx;
  const tipZ = iz + dz;
  const y1 = Math.max(4, Math.round(topY * 0.32));
  const y2 = Math.max(y1 + 4, Math.round(topY * 0.66));

  // Ground anchor into root mound + lower upright stem
  grid.box(Math.min(ix, midX) - rStem, 0, Math.min(iz, midZ) - rStem, Math.max(ix, midX) + rStem, 3, Math.max(iz, midZ) + rStem, colBase, 1);
  grid.box(midX - rStem, 2, midZ - rStem, midX + rStem, y1 + 2, midZ + rStem, colBase, 1);
  // Short lateral step + upper slender stem reaching deep into foliage cloud
  grid.box(Math.min(midX, tipX) - rStem, y1, Math.min(midZ, tipZ) - rStem, Math.max(midX, tipX) + rStem, y1 + 3, Math.max(midZ, tipZ) + rStem, colTop, 1);
  grid.box(tipX - rStem, y1 + 2, tipZ - rStem, tipX + rStem, Math.max(y2, topY + 2), tipZ + rStem, colTop, 1);
}

/**
 * Sculpts a 12-species Tall Broadleaf or Whitebirch Canopy Tree (`7.5m - 10.5m` tall,
 * `voxelSizeMeters` in `0.048 - 0.052m`, lush `3.5m - 4.7m` wide multi-tier canopy,
 * LOD0 vertices strictly in `2000 - 4650v`).
 */
function sculptTallCanopyTreeGrid(spec, options = {}) {
  const p = spec.palette;
  const totalH = spec.totalGridH;
  const dimW = 96;
  const dimH = Math.min(252, totalH + 6);
  const grid = new VoxelCraftGrid(dimW, dimH, dimW, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [FLORA_SHARED_MATERIAL_KEY],
  });
  const cx = 48;
  const cz = 48;
  const archetype = spec.canopyArchetype || 'broad_maple';
  const leanX = Number(spec.leanX) || 0;
  const leanZ = Number(spec.leanZ) || 0;
  const spread = Math.max(32, Math.min(44, Math.round(spec.crownRadiusVox || 39)));

  // 1. Grounded flared buttress root collar + 4 gripping buttress roots + moss & burls
  const rootReach = archetype === 'ancient_oak' ? 11 : 9;
  const baseHalf = archetype === 'ancient_oak' ? 4 : 3;
  grid.box(cx - 5, 0, cz - 5, cx + 5, 2, cz + 5, p.rootSoil, 1);
  grid.box(cx - rootReach, 0, cz - 2, cx + rootReach, 3, cz + 2, p.rootButtress, 1);
  grid.box(cx - 2, 0, cz - rootReach, cx + 2, 3, cz + rootReach, p.rootDark, 1);
  grid.box(cx - 6, 0, cz + 3, cx - 3, 2, cz + 6, p.rootMoss, 1);
  grid.box(cx + 3, 0, cz - 6, cx + 6, 3, cz - 3, p.rootBurl, 1);

  const trunkTop = Math.round(totalH * 0.72);
  let crownAnchorX = cx + (archetype === 'crooked_locust' ? 6 : leanX * 2);
  let crownAnchorZ = cz + (archetype === 'crooked_locust' ? 2 : leanZ * 2);

  // 2. Sturdy tapered gently-curved trunk (or twin diverging silver-birch trunks)
  const ySec1 = Math.round(trunkTop * 0.34);
  const ySec2 = Math.round(trunkTop * 0.68);
  const ySec3 = Math.min(totalH - 18, trunkTop + 14);

  if (spec.twinTrunk) {
    // Shared flared root-trunk base splitting cleanly into twin diverging silver-birch trunks
    grid.box(cx - 4, 0, cz - 3, cx + 4, 16, cz + 3, p.barkDark, 1);
    grid.box(cx - 6, 16, cz - 2, cx - 2, ySec2, cz + 2, p.barkMain, 1);
    grid.box(cx - 9, ySec2 - 2, cz - 2, cx - 5, trunkTop + 4, cz + 2, p.barkLight, 1);
    grid.box(cx + 2, 16, cz - 2, cx + 6, ySec2, cz + 2, p.barkLight, 1);
    grid.box(cx + 5, ySec2 - 2, cz - 2, cx + 9, trunkTop + 12, cz + 2, p.barkMain, 1);
    // Crisp horizontal dark birch lenticel bars & peeling bark strips flush on trunk faces
    for (const ly of [28, 56, 82]) {
      grid.box(cx - 5, ly, cz + 2, cx - 3, ly + 1, cz + 2, p.barkEye, 1);
      grid.box(cx + 3, ly + 6, cz + 2, cx + 5, ly + 7, cz + 2, p.barkEye, 1);
    }
    grid.box(cx - 6, 40, cz - 1, cx - 6, 47, cz + 1, p.barkPeel, 1);
    grid.box(cx + 6, 48, cz - 1, cx + 6, 55, cz + 1, p.barkPeel, 1);
    crownAnchorX = cx + 1;
    crownAnchorZ = cz;
  } else {
    const mX = cx + (archetype === 'crooked_locust' ? 3 : leanX);
    const mZ = cz + (archetype === 'crooked_locust' ? 1 : leanZ);
    const midHalf = Math.max(2, baseHalf - 1);
    grid.box(cx - baseHalf, 0, cz - baseHalf, cx + baseHalf, ySec1 + 2, cz + baseHalf, p.barkDark, 1);
    grid.box(mX - midHalf, ySec1, mZ - midHalf, mX + midHalf, ySec2 + 2, mZ + midHalf, p.barkMain, 1);
    grid.box(crownAnchorX - 2, ySec2, crownAnchorZ - 2, crownAnchorX + 2, ySec3, crownAnchorZ + 2, p.barkLight, 1);

    // Flush dark lenticel bars & warm peeling bark patches on trunk exterior
    grid.box(cx - baseHalf + 1, 18, cz + baseHalf, cx + baseHalf - 1, 19, cz + baseHalf, p.barkEye, 1);
    grid.box(mX - midHalf + 1, 46, mZ + midHalf, mX + midHalf - 1, 47, mZ + midHalf, p.barkEye, 1);
    grid.box(mX - midHalf + 1, 68, mZ - midHalf, mX + midHalf - 1, 69, mZ - midHalf, p.barkEye, 1);
    grid.box(mX + midHalf, ySec1 + 10, mZ - 1, mX + midHalf, ySec1 + 17, mZ + 1, p.barkPeel, 1);
    grid.box(cx - baseHalf, 12, cz - 1, cx - baseHalf, 19, cz + 1, p.barkPeel, 1);

    if (archetype === 'mossy_beech') {
      grid.box(cx - baseHalf - 1, 8, cz - 1, cx - baseHalf, ySec1 - 4, cz + 1, p.rootMoss, 1);
      grid.box(mX + midHalf, ySec1 + 6, mZ - 1, mX + midHalf + 1, ySec2 - 6, mZ + 1, p.rootMoss, 1);
    }
    if (spec.vineWrapped) {
      grid.box(cx + baseHalf, 4, cz - 1, cx + baseHalf + 1, 28, cz + 1, p.rootMoss, 1);
      grid.box(cx - 1, 26, cz + baseHalf, cx + baseHalf + 1, 29, cz + baseHalf + 1, p.leafDeep, 1);
      grid.box(mX - 1, 28, mZ + midHalf, mX + 1, 56, mZ + midHalf + 1, p.leafMid, 1);
      grid.box(mX - midHalf - 1, 54, mZ - 1, mX + 1, 57, mZ + midHalf + 1, p.leafDeep, 1);
      grid.box(mX - midHalf - 1, 56, mZ - 1, mX - midHalf, ySec2 + 6, mZ + 1, p.rootMoss, 1);
    }
  }

  // 3. Spreading forked boughs + 4 lush outer broadleaf canopy clouds
  const isPoplar = archetype === 'tall_poplar';
  const isBlossom = archetype === 'blossom_cherry' || archetype === 'tulip_crown' || archetype === 'crooked_locust';
  const isWillow = archetype === 'weeping_willow' || Boolean(spec.weeping);
  const isBroadOak = archetype === 'ancient_oak' || archetype === 'vase_elm';

  const reach = isPoplar ? Math.round(spread * 0.44) : Math.round(spread * 0.52);
  const cloudRx = isPoplar ? Math.round(spread * 0.48) : Math.round(spread * 0.46);
  const cloudRz = isPoplar ? Math.round(spread * 0.44) : Math.round(spread * 0.44);
  // Crisp vertically-stepped tiers prevent chaotic 4-way corner slicing and reveal true layered foliage
  const tierLowY = Math.round(totalH * (isPoplar ? 0.43 : 0.48));
  const tierMidY = Math.round(totalH * (isPoplar ? 0.61 : 0.63));
  const tierHighY = Math.round(totalH * 0.77);

  const boughDefs = spec.twinTrunk
    ? [
        { sx: cx - 7, sy: Math.round(trunkTop * 0.7), sz: cz, dx: -reach + 2, dy: 10, dz: 0, rx: cloudRx, rz: cloudRz, h: 21, col: p.boughDark },
        { sx: cx + 7, sy: Math.round(trunkTop * 0.7), sz: cz, dx: reach - 2, dy: 10, dz: 0, rx: cloudRx, rz: cloudRz, h: 21, col: p.boughLight },
        { sx: cx - 7, sy: Math.round(trunkTop * 0.88), sz: cz, dx: 0, dy: 11, dz: reach - 2, rx: cloudRz, rz: cloudRx, h: 21, col: p.boughLight },
        { sx: cx + 7, sy: Math.round(trunkTop * 0.88), sz: cz, dx: 0, dy: 11, dz: -(reach - 2), rx: cloudRz, rz: cloudRx, h: 21, col: p.boughDark },
      ]
    : [
        { sx: crownAnchorX, sy: tierLowY - 6, sz: crownAnchorZ, dx: -reach, dy: 10, dz: 0, rx: cloudRx, rz: cloudRz, h: 21, col: p.boughDark },
        { sx: crownAnchorX, sy: tierLowY - 6, sz: crownAnchorZ, dx: reach, dy: 10, dz: 0, rx: cloudRx, rz: cloudRz, h: 21, col: p.boughLight },
        { sx: crownAnchorX, sy: tierMidY - 7, sz: crownAnchorZ, dx: 0, dy: 11, dz: -reach, rx: cloudRz, rz: cloudRx, h: 21, col: p.boughDark },
        { sx: crownAnchorX, sy: tierMidY - 7, sz: crownAnchorZ, dx: 0, dy: 11, dz: reach, rx: cloudRz, rz: cloudRx, h: 21, col: p.boughLight },
      ];

  for (let bi = 0; bi < boughDefs.length; bi += 1) {
    const b = boughDefs[bi];
    const tipX = Math.max(10, Math.min(dimW - 11, b.sx + b.dx));
    const tipY = Math.min(totalH - 24, b.sy + b.dy);
    const tipZ = Math.max(10, Math.min(dimW - 11, b.sz + b.dz));

    stampForkedLimb(grid, b.sx, b.sy, b.sz, tipX, tipY + 4, tipZ, 2, 1, p.boughDark, b.col);

    stampTerracedCanopyCloud(grid, tipX, tipY - 2, tipZ, b.rx, b.rz, b.h, p, {
      twoTier: true,
      lowerCol: bi < 2 ? p.leafDeep : p.leafCore,
      upperCol: bi < 2 ? p.leafMid : p.leafBright,
      extraBlossom: isBlossom,
    });

    // Cascading weeping willow foliage curtains anchored directly inside each outer cloud
    if (isWillow) {
      const edgeX = b.dx !== 0 ? tipX + Math.sign(b.dx) * Math.round(b.rx * 0.78) : tipX + (bi % 2 === 0 ? 5 : -5);
      const edgeZ = b.dz !== 0 ? tipZ + Math.sign(b.dz) * Math.round(b.rz * 0.78) : tipZ + (bi % 2 === 0 ? -5 : 5);
      const cx1 = Math.max(4, Math.min(dimW - 5, edgeX));
      const cz1 = Math.max(4, Math.min(dimW - 5, edgeZ));
      const cx2 = Math.max(4, Math.min(dimW - 5, tipX + (b.dx !== 0 ? Math.sign(b.dx) * Math.round(b.rx * 0.42) : -7)));
      const cz2 = Math.max(4, Math.min(dimW - 5, tipZ + (b.dz !== 0 ? Math.sign(b.dz) * Math.round(b.rz * 0.42) : 7)));
      grid.box(cx1, Math.max(24, tipY - 34), cz1, cx1 + 1, tipY + 4, cz1 + 1, p.accentA, 1);
      grid.box(cx2, Math.max(30, tipY - 24), cz2, cx2 + 1, tipY + 4, cz2, p.accentB, 1);
    }
  }

  // 4. Sweeping central mid-canopy + graceful tapered sunlit apex dome reaching exact y = totalH - 1
  const centralR = isBroadOak ? Math.round(spread * 0.68) : isPoplar ? Math.round(spread * 0.64) : Math.round(spread * 0.62);
  const centralBaseY = Math.round(totalH * (isPoplar ? 0.56 : 0.62));
  const centralH = Math.max(20, totalH - centralBaseY - 16);
  stampTerracedCanopyCloud(grid, crownAnchorX, centralBaseY, crownAnchorZ, centralR, centralR - 2, centralH, p, {
    twoTier: true,
    shadowCol: p.leafShadow,
    lowerCol: p.leafCore,
    upperCol: p.leafMid,
    accents: !isWillow,
    extraBlossom: isBlossom,
  });

  // Upper tiered crown dome tapering smoothly to totalH - 1
  const apexX = crownAnchorX + (spec.twinTrunk ? 3 : 0);
  const apexBaseY = Math.max(tierHighY, totalH - 25);
  const apexR = isPoplar ? Math.round(spread * 0.42) : Math.round(spread * 0.46);
  stampTerracedCanopyCloud(grid, apexX, apexBaseY, crownAnchorZ, apexR, apexR - 1, totalH - apexBaseY, p, {
    twoTier: true,
    shadowCol: p.leafDeep,
    lowerCol: p.leafBright,
    upperCol: p.leafSun,
    accents: !isWillow,
    extraBlossom: isBlossom,
  });

  // Guarantee exact top height voxel crest (y === totalH - 1) seamlessly joined to apex
  const crestR = Math.max(4, Math.round(apexR * 0.42));
  grid.box(apexX - crestR, totalH - 4, crownAnchorZ - crestR, apexX + crestR, totalH - 1, crownAnchorZ + crestR, p.leafSun, 1);

  // Clean palette snap + prosperity modulation with ZERO destructive erosion passes
  polishAndSnapBirchGrid(grid, p, {
    ySmoothStart: totalH,
    passes: 0,
    prosperityState: options.prosperityState,
  });

  grid.pruneFloatingVoxels({ policy: 'ground' });
  return grid;
}

/**
 * Sculpts a 12-species Mid-Story Shrub, Young Whitebirch Sapling Thicket, or Ivy Stump
 * (`1.4m - 4.2m` tall, `voxelSizeMeters` in `0.026 - 0.034m`, lush wide rounded shrub canopy
 * with `w/h >= 0.48`, LOD0 vertices strictly in `900 - 4400v`).
 */
function sculptMidstoryShrubGrid(spec, options = {}) {
  const p = spec.palette;
  const h = spec.totalGridH;
  const isIvyStump = spec.shrubStyle === 'ivy_stump';
  const dimW = isIvyStump ? 42 : 64;
  const grid = new VoxelCraftGrid(dimW, Math.min(140, h + 6), dimW, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [FLORA_SHARED_MATERIAL_KEY],
  });
  const cx = Math.floor(dimW / 2);
  const cz = Math.floor(dimW / 2);

  if (isIvyStump) {
    grid.ellipsoid(cx, 1, cz, 5.6, 1.5, 5.6, (x, y) => (y === 0 ? p.soilBase : x < cx ? p.mossDark : p.mossLight), 1);
    const stumpTop = Math.floor(h * 0.82);
    for (let i = 0; i < 4; i += 1) {
      const a = i * Math.PI * 0.5 + 0.35;
      grid.sculptTaperedSpine(
        [
          { x: cx + Math.cos(a) * 7, y: 0, z: cz + Math.sin(a) * 7, r: 0.9, color: p.stemDark },
          { x: cx + Math.cos(a) * 2.8, y: 5, z: cz + Math.sin(a) * 2.8, r: 1.5, color: p.stemMain },
        ],
        { stepsPerSeg: 12, matKey: 1 }
      );
    }
    grid.sculptTaperedSpine(
      [
        { x: cx, y: 0, z: cz, r: 4.8 },
        { x: cx, y: stumpTop, z: cz, r: 3.9 },
      ],
      {
        stepsPerSeg: 22,
        matKey: 1,
        colorFn: (x, y) => (y % 9 === 0 && (x & 1) === 0 ? p.stemEye : p.stemMain),
      }
    );
    grid.ellipsoid(cx, stumpTop, cz, 3.0, 1.0, 3.0, p.stemLight, 1);
    grid.sculptLayeredCanopy(cx - 3, Math.floor(stumpTop * 0.55), cz + 2, 3.2, 3.8, 2.6, {
      matKey: 1, baseColor: p.leafDeep, highlightColor: p.leafBright, shadowColor: p.leafShadow, accentColor: p.accentA, clusters: 4, seed: 19,
    });
    grid.sculptLayeredCanopy(cx + 3, Math.floor(stumpTop * 0.72), cz - 2, 3.0, 3.5, 2.6, {
      matKey: 1, baseColor: p.leafMid, highlightColor: p.leafSun, shadowColor: p.leafDeep, accentColor: p.accentB, clusters: 4, seed: 37,
    });
    polishAndSnapBirchGrid(grid, p, { ySmoothStart: 4, passes: 2, prosperityState: options.prosperityState });
    grid.box(cx - 1, stumpTop - 1, cz - 1, cx, h - 1, cz, p.leafSun, 1);
    grid.set(cx - 4, 1, cz, p.mossDark, 1);
    grid.set(cx + 4, 1, cz, p.mossLight, 1);
    grid.set(cx, 2, cz + 2, p.stemDark, 1);
    grid.set(cx, 3, cz + 2, p.stemMain, 1);
    grid.set(cx, 4, cz + 2, p.stemLight, 1);
    grid.set(cx, 5, cz + 2, p.stemEye, 1);
    const topBase = Math.max(6, h - 4);
    grid.set(cx + 1, topBase, cz, p.leafShadow, 1);
    grid.set(cx - 1, topBase, cz, p.leafDeep, 1);
    grid.set(cx, topBase + 1, cz + 1, p.leafMid, 1);
    grid.set(cx, topBase + 1, cz - 1, p.leafBright, 1);
    grid.set(cx + 1, h - 2, cz, p.accentA, 1);
    grid.set(cx - 1, h - 2, cz, p.accentB, 1);
    grid.pruneFloatingVoxels({ policy: 'ground' });
    return grid;
  }

  // Lush grounded mossy humus pad for sapling thickets & mounded woodland shrubs
  grid.box(cx - 9, 0, cz - 9, cx + 9, 1, cz + 9, p.soilBase, 1);
  grid.box(cx - 8, 1, cz - 5, cx - 1, 2, cz + 6, p.mossDark, 1);
  grid.box(cx + 1, 1, cz - 6, cx + 8, 2, cz + 5, p.mossLight, 1);

  const shrubPal = {
    leafShadow: p.leafShadow,
    leafDeep: p.leafDeep,
    leafCore: p.leafMid,
    leafMid: p.leafMid,
    leafBright: p.leafBright,
    leafSun: p.leafSun,
    accentA: p.accentA,
    accentB: p.accentB,
  };

  if (spec.shrubStyle === 'sapling_thicket') {
    // 4 slender whitebirch sapling stems fanning outward into rich terraced birch crowns
    const saplings = [
      { dx: -10, dz: 0, top: h - 14, rx: 12, rz: 11, ch: 18 },
      { dx: 11, dz: 0, top: Math.round(h * 0.72), rx: 12, rz: 11, ch: 17 },
      { dx: 0, dz: 10, top: Math.round(h * 0.62), rx: 11, rz: 11, ch: 16 },
      { dx: 0, dz: -10, top: Math.round(h * 0.58), rx: 10, rz: 10, ch: 15 },
    ];
    for (let si = 0; si < saplings.length; si += 1) {
      const s = saplings[si];
      stampSlenderStem(grid, cx, cz, s.dx, s.dz, s.top + 2, 1, p.stemDark, si % 2 === 0 ? p.stemMain : p.stemLight);
      const midY = Math.round(s.top * 0.48);
      grid.box(cx + s.dx - 1, midY, cz + s.dz + 1, cx + s.dx + 1, midY + 1, cz + s.dz + 1, p.stemEye, 1);

      stampTerracedCanopyCloud(grid, cx + s.dx, s.top - 4, cz + s.dz, s.rx, s.rz, s.ch, shrubPal, {
        twoTier: true,
        lowerCol: si % 2 === 0 ? p.leafDeep : p.leafMid,
        upperCol: si === 0 ? p.leafBright : p.leafMid,
        extraBlossom: true,
      });
    }
    // Tallest sapling crest reaching exact h - 1
    grid.box(cx - 14, h - 5, cz - 4, cx - 6, h - 1, cz + 4, p.leafSun, 1);
  } else {
    // Lush mounded multi-stem blooming shrub / elderberry / hydrangea / briar hedge
    const spreadR = Math.max(15, Math.min(22, spec.crownRadiusVox >= 14 ? spec.crownRadiusVox : Math.round(h * 0.31)));
    const off = Math.round(spreadR * 0.48);
    const lobeR = Math.round(spreadR * 0.54);
    const midY = Math.round(h * 0.42);
    const upperY = Math.round(h * 0.62);

    // 4 cardinal woody canes fanning into broad foliage domes
    const canes = [
      { dx: -off, dz: 0, top: midY + 5, col: p.stemMain },
      { dx: off, dz: 0, top: midY + 7, col: p.stemLight },
      { dx: 0, dz: off, top: midY + 4, col: p.stemDark },
      { dx: 0, dz: -off, top: midY + 6, col: p.stemMain },
    ];
    for (let ci = 0; ci < canes.length; ci += 1) {
      const c = canes[ci];
      stampSlenderStem(grid, cx, cz, c.dx, c.dz, c.top + 2, 1, p.stemDark, c.col);
      stampTerracedCanopyCloud(
        grid,
        cx + c.dx,
        Math.max(8, c.top - 9),
        cz + c.dz,
        lobeR,
        lobeR - 1,
        Math.max(14, Math.round(h * 0.34)),
        shrubPal,
        {
          twoTier: true,
          lowerCol: ci < 2 ? p.leafDeep : p.leafMid,
          upperCol: ci < 2 ? p.leafMid : p.leafBright,
          extraBlossom: true,
        }
      );
    }
    grid.box(cx - 2, 4, cz + 2, cx, 6, cz + 2, p.stemEye, 1);

    // Sunlit upper shrub crown reaching exact h - 1
    const topBase = Math.max(upperY - 4, h - 20);
    const topR = Math.max(8, Math.round(spreadR * 0.6));
    stampTerracedCanopyCloud(grid, cx, topBase, cz, topR, topR - 1, h - topBase, shrubPal, {
      twoTier: true,
      shadowCol: p.leafDeep,
      lowerCol: p.leafBright,
      upperCol: p.leafSun,
      extraBlossom: true,
    });
    grid.box(cx - 4, h - 4, cz - 4, cx + 4, h - 1, cz + 4, p.leafSun, 1);
  }

  polishAndSnapBirchGrid(grid, p, {
    ySmoothStart: h,
    passes: 0,
    prosperityState: options.prosperityState,
  });

  grid.pruneFloatingVoxels({ policy: 'ground' });
  return grid;
}

/**
 * Sculpts a 12-species Forest-Floor Fern, Wildflower Sward, or Mossy Fallen Log
 * (`0.35m - 1.3m` tall, `voxelSizeMeters` in `0.020 - 0.028m`, LOD0 vertices strictly in `700 - 4200v`).
 */
function sculptForestGroundcoverGrid(spec, options = {}) {
  const p = spec.palette;
  const h = spec.totalGridH;
  const r = spec.crownRadiusVox;
  const grid = new VoxelCraftGrid(42, Math.min(72, h + 6), 42, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [FLORA_SHARED_MATERIAL_KEY],
  });
  const cx = 21;
  const cz = 21;

  if (spec.groundStyle === 'fern_clump') {
    grid.ellipsoid(cx, 1, cz, 5.2, 1.6, 5.2, (x, y) => (y === 0 ? p.soilBase : x < cx ? p.mossDark : p.mossLight), 1);
    grid.ellipsoid(cx, 3, cz, 2.5, 1.8, 2.5, p.stemDark, 1);
    // 4 clean arching 1-voxel-thin fern fronds via sculptThinMembrane
    const frondDirs = [
      [-1, 0, p.leafDeep, p.leafBright],
      [1, 0, p.leafShadow, p.leafMid],
      [0, -1, p.leafDeep, p.leafSun],
      [0, 1, p.leafMid, p.leafBright],
    ];
    for (let i = 0; i < frondDirs.length; i += 1) {
      const [dx, dz, cBase, cEdge] = frondDirs[i];
      const crestY = Math.floor(h * (0.72 + (i % 2) * 0.12));
      const tipY = Math.max(3, Math.floor(h * 0.44));
      grid.sculptThinMembrane(
        { x: cx + dx, y: 2, z: cz + dz },
        { x: cx + dx * (r * 0.62) - dz * 1.4, y: crestY, z: cz + dz * (r * 0.62) + dx * 1.4 },
        { x: cx + dx * (r * 0.92), y: tipY, z: cz + dz * (r * 0.92) },
        { color: cBase, edgeColor: cEdge, thickness: 1, steps: 14, matKey: 1 }
      );
    }
    grid.box(cx, 2, cz, cx + 1, h - 2, cz, p.stemLight, 1);
    grid.box(cx - 1, h - 3, cz, cx + 1, h - 1, cz + 1, p.accentA, 1);
    grid.set(cx + 1, h - 2, cz + 1, p.accentB, 1);
    grid.set(cx - 1, 3, cz + 1, p.stemMain, 1);
    grid.set(cx + 2, 2, cz - 1, p.stemEye, 1);
    polishAndSnapBirchGrid(grid, p, { ySmoothStart: h + 2, passes: 0, prosperityState: options.prosperityState });
  } else if (spec.groundStyle === 'fallen_log_moss') {
    // Clean zoned leaf-litter & mossy cushion base (zero checkerboard noise!)
    grid.ellipsoid(cx, 0.8, cz, r * 0.88, 1.3, 6.2, (x, y) => (y === 0 ? p.soilBase : x < cx ? p.mossDark : p.mossLight), 1);
    const bodyH = Math.max(4, Math.floor(h * 0.56));
    grid.sculptTaperedSpine(
      [
        { x: cx - (r - 4), y: Math.floor(bodyH * 0.52), z: cz, r: Math.max(1.8, bodyH * 0.36), color: p.stemDark },
        { x: cx, y: Math.floor(bodyH * 0.56), z: cz, r: Math.max(2.0, bodyH * 0.4), color: p.stemMain },
        { x: cx + (r - 4), y: Math.floor(bodyH * 0.5), z: cz, r: Math.max(1.8, bodyH * 0.36), color: p.stemLight },
      ],
      { stepsPerSeg: 14, matKey: 1 }
    );
    grid.sculptLayeredCanopy(cx, bodyH + 1, cz, Math.max(3.2, r * 0.44), 2.0, 3.2, {
      matKey: 1, baseColor: p.leafMid, highlightColor: p.leafSun, shadowColor: p.leafShadow, accentColor: p.accentB, clusters: 4, seed: 23,
    });
    polishAndSnapBirchGrid(grid, p, { ySmoothStart: 2, passes: 2, prosperityState: options.prosperityState });
    grid.box(cx - 4, 2, cz + 2, cx - 2, 2, cz + 3, p.accentA, 1);
    grid.box(cx + 2, 3, cz + 2, cx + 4, 3, cz + 3, p.accentB, 1);
    grid.set(cx - 2, 2, cz - 2, p.stemEye, 1);
    grid.set(cx + 3, 2, cz - 2, p.stemDark, 1);
    grid.set(cx, 2, cz + 2, p.stemLight, 1);
    grid.box(cx, bodyH - 1, cz, cx + 1, h - 1, cz, p.leafBright, 1);
    grid.set(cx, h - 1, cz, p.leafSun, 1);
    grid.set(cx + 1, bodyH, cz, p.leafDeep, 1);
    grid.set(cx - 1, bodyH, cz, p.leafShadow, 1);
  } else {
    // Anti-checkerboard wildflower / clover / rosette sward mat
    grid.ellipsoid(cx, 0.8, cz, r * 0.86, 1.3, r * 0.8, (x, y) => (y === 0 ? p.soilBase : x < cx ? p.mossDark : p.mossLight), 1);
    for (const [ox, oz, sd] of [[-4, -3, 11], [4, -2, 23], [-3, 4, 37], [3, 3, 51]]) {
      grid.sculptLayeredCanopy(cx + ox, 2.2, cz + oz, 4.0, 1.8, 3.8, {
        matKey: 1, baseColor: p.leafMid, highlightColor: p.leafSun, shadowColor: p.leafShadow, accentColor: p.leafDeep, clusters: 4, seed: sd,
      });
    }
    polishAndSnapBirchGrid(grid, p, { ySmoothStart: 2, passes: 1, prosperityState: options.prosperityState });
    const stalks = [
      [cx, cz, h - 2, p.stemMain, p.accentA, p.accentB],
      [cx + 4, cz + 2, Math.max(4, Math.floor(h * 0.8)), p.stemLight, p.accentA, p.accentB],
      [cx - 4, cz - 2, Math.max(4, Math.floor(h * 0.74)), p.stemDark, p.accentB, p.accentA],
      [cx + 2, cz - 4, Math.max(3, Math.floor(h * 0.66)), p.stemEye, p.accentA, p.leafBright],
    ];
    for (const [sx, sz, sy, sCol, cA, cB] of stalks) {
      grid.box(sx, 1, sz, sx, sy, sz, sCol, 1);
      grid.box(sx - 1, sy, sz - 1, sx + 1, sy, sz + 1, cA, 1);
      grid.set(sx, sy + 1, sz, cB, 1);
    }
  }

  grid.pruneFloatingVoxels({ policy: 'ground' });
  return grid;
}

export function buildBirchBotanicalCraftGrid(spec, options = {}) {
  if (spec.floraStratum === 'tall_canopy_tree') {
    return sculptTallCanopyTreeGrid(spec, options);
  }
  if (spec.floraStratum === 'midstory_shrub') {
    return sculptMidstoryShrubGrid(spec, options);
  }
  return sculptForestGroundcoverGrid(spec, options);
}

export function makeMacroStampBoxesForSpec(bounds, palette, count = 28) {
  const boxes = [];
  const w = Math.max(0.4, bounds.max.x - bounds.min.x);
  const h = Math.max(0.35, bounds.max.y - bounds.min.y);
  const d = Math.max(0.4, bounds.max.z - bounds.min.z);
  const trunkCol = palette.barkMain ?? palette.stemMain ?? 0x685242;
  const leafCol = palette.leafMid ?? 0x558a3c;
  const accCol = palette.accentA ?? 0xe3c75f;
  for (let i = 0; i < count; i += 1) {
    const t = i / count;
    const col = i < 7 ? trunkCol : i % 5 === 0 ? accCol : leafCol;
    const bw = +(w * (i < 7 ? 0.2 : 0.44 - t * 0.16)).toFixed(3);
    const bh = +((h / count) * 1.12).toFixed(3);
    const bd = +(d * (i < 7 ? 0.2 : 0.44 - t * 0.16)).toFixed(3);
    boxes.push([
      +(-bw * 0.5).toFixed(3),
      +(t * h * 0.88).toFixed(3),
      +(-bd * 0.5).toFixed(3),
      bw,
      bh,
      bd,
      col,
    ]);
  }
  return Object.freeze(boxes);
}

function buildLodViewFromMeshed(meshed, primitiveCount, voxelSizeMeters, exposedColorCount) {
  const buf = meshed.buffers[0] || {
    positions: new Float32Array(0),
    normals: new Float32Array(0),
    colors: new Float32Array(0),
    indices: new Uint16Array(0),
    vertexCount: 0,
    quadCount: 0,
    triangleCount: 0,
  };
  const vCount = buf.vertexCount;
  const uvs = new Float32Array(vCount * 2);
  const tintChannel = new Uint8Array(vCount);
  for (let q = 0; q + 3 < vCount; q += 4) {
    uvs[(q + 1) * 2] = voxelSizeMeters;
    uvs[(q + 2) * 2] = voxelSizeMeters;
    uvs[(q + 2) * 2 + 1] = voxelSizeMeters;
    uvs[(q + 3) * 2 + 1] = voxelSizeMeters;
    tintChannel[q] = 1;
    tintChannel[q + 1] = 1;
    tintChannel[q + 2] = 1;
    tintChannel[q + 3] = 1;
  }
  return {
    voxelSizeMeters,
    primitiveCount,
    quadCount: buf.quadCount,
    vertexCount: vCount,
    triangleCount: buf.triangleCount,
    indexCount: buf.indices.length,
    distinctColorCount: exposedColorCount,
    exposedColorCount,
    bounds: cleanBounds(meshed.bounds),
    attributes: {
      position: buf.positions,
      normal: buf.normals,
      color: buf.colors,
      uv: uvs,
      tintChannel,
    },
    indices: buf.indices,
  };
}

export function buildInstancedMatrixTemplate(scatterSpec, variantSeed = 0) {
  const count = Math.max(1, Number(scatterSpec.defaultInstanceCount ?? 8));
  const spreadRadiusM = Math.max(0.5, Number(scatterSpec.colonyRadiusM ?? 5.5));
  const minScale = Number(scatterSpec.minScale ?? 0.9);
  const maxScale = Number(scatterSpec.maxScale ?? 1.12);
  const rng = createMulberry32(variantSeed ^ 0x7c10f10a);

  const instanceMatrices = new Float32Array(count * 16);
  const instanceSeeds = new Uint32Array(count);

  for (let i = 0; i < count; i += 1) {
    const angle = i === 0 ? 0 : rng() * Math.PI * 2;
    const dist = i === 0 ? 0 : (0.24 + 0.76 * Math.sqrt(rng())) * spreadRadiusM;
    const tx = i === 0 ? 0 : cleanZero(Math.cos(angle) * dist);
    const tz = i === 0 ? 0 : cleanZero(Math.sin(angle) * dist);
    const ty = 0;

    const yaw = i === 0 ? 0 : rng() * Math.PI * 2;
    const scale = i === 0 ? 1 : minScale + rng() * (maxScale - minScale);
    const c = Math.cos(yaw) * scale;
    const s = Math.sin(yaw) * scale;

    const base = i * 16;
    instanceMatrices[base + 0] = cleanZero(c);
    instanceMatrices[base + 1] = 0;
    instanceMatrices[base + 2] = cleanZero(-s);
    instanceMatrices[base + 3] = 0;

    instanceMatrices[base + 4] = 0;
    instanceMatrices[base + 5] = cleanZero(scale);
    instanceMatrices[base + 6] = 0;
    instanceMatrices[base + 7] = 0;

    instanceMatrices[base + 8] = cleanZero(s);
    instanceMatrices[base + 9] = 0;
    instanceMatrices[base + 10] = cleanZero(c);
    instanceMatrices[base + 11] = 0;

    instanceMatrices[base + 12] = tx;
    instanceMatrices[base + 13] = ty;
    instanceMatrices[base + 14] = tz;
    instanceMatrices[base + 15] = 1;

    instanceSeeds[i] = hashSeed(variantSeed + i * 7919);
  }

  return {
    maxBatchCount: Number(scatterSpec.maxBatchCount ?? 256),
    defaultScatterCount: count,
    matrixStride: 16,
    windSwayAmplitudeM: Number(scatterSpec.windSwayAmplitudeM ?? 0.05),
    windPhaseSpeed: Number(scatterSpec.windPhaseSpeed ?? 1.35),
    instanceMatrices,
    instanceSeeds,
  };
}

export function buildLazyBirchFloraVisualHandle(entry, spec, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? Math.trunc(ctx.variantSeed) : 0;
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'concord_emerald_bough';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';
  const lodLevel = Math.max(0, Math.min(2, Math.floor(Number(ctx?.lodLevel) || 0)));

  const grid = buildBirchBotanicalCraftGrid(spec, { prosperityState, variantSeed });
  const floatingVoxelAudit = auditGroundedBirchGrid6Bfs(grid);
  const exposedColorCount = floatingVoxelAudit.exposedColorCount;

  const rawScope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;

  const craftHandle = buildCraftAssetHandle(entry.id, grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  const obj = craftHandle.object3D;
  const origDispose = obj.dispose.bind(obj);
  let isDisposed = false;
  let isCleaned = false;
  let cancelScope = null;

  function cleanupObject() {
    if (isCleaned) return;
    isCleaned = true;
    origDispose();
    craftHandle.dispose();
    if (obj.lod0) {
      obj.lod0.attributes = null;
      obj.lod0.indices = null;
    }
    if (obj.lod1) {
      obj.lod1.attributes = null;
      obj.lod1.indices = null;
    }
    if (obj.instanceTemplate) {
      obj.instanceTemplate.instanceMatrices = null;
      obj.instanceTemplate.instanceSeeds = null;
    }
  }

  function disposeVisual() {
    if (isDisposed) return;
    isDisposed = true;
    const stop = cancelScope;
    cancelScope = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
      cleanupObject();
    }
  }

  let combinedStats;
  try {
    const meshedLod0 = lodLevel === 0
      ? { buffers: craftHandle.object3D.buffers, bounds: craftHandle.bounds, stats: craftHandle.stats }
      : grid.meshWithBakedAO({ lodStep: 1, aoStrength: 1.0, heightGroundShade: 0.12, pivotOrigin: 'feet_bottom_center' });
    const meshedLod1 = lodLevel === 1
      ? { buffers: craftHandle.object3D.buffers, bounds: craftHandle.bounds, stats: craftHandle.stats }
      : grid.meshWithBakedAO({
          lodStep: 2,
          aoStrength: 1.0,
          heightGroundShade: 0.12,
          pivotOrigin: 'feet_bottom_center',
        });

    const lod0PrimCount = entry.budget.declaredPrimitives;
    const lod1PrimCount = Math.max(12, Math.floor(lod0PrimCount * 0.64));
    const lod0 = buildLodViewFromMeshed(meshedLod0, lod0PrimCount, entry.budget.voxelSizeMeters, exposedColorCount);
    const lod1 = buildLodViewFromMeshed(meshedLod1, lod1PrimCount, entry.budget.voxelSizeMeters * 2, exposedColorCount);
    const instanceTemplate = buildInstancedMatrixTemplate(spec.scatter, variantSeed);

    const sharedMaterial =
      (ctx?.sharedMaterials && ctx.sharedMaterials[FLORA_SHARED_MATERIAL_KEY]) ||
      Object.freeze({
        key: FLORA_SHARED_MATERIAL_KEY,
        vertexColors: true,
        flatShading: true,
        instanced: true,
        roughness: 0.87,
        metalness: 0.03,
        emissiveIntensity: 0,
      });

    const castShadow = spec.floraStratum === 'tall_canopy_tree';

    obj.name = entry.id;
    obj.kind = 'InstancedMicroVoxelFloraMesh';
    obj.isInstancedMicroVoxel = true;
    obj.units = 'meter';
    obj.upAxis = '+Y';
    obj.forwardAxis = '+Z';
    obj.pivot = { x: 0, y: 0, z: 0 };
    obj.castShadow = castShadow;
    obj.receiveShadow = true;
    obj.drawCalls = 1;
    obj.materialKey = FLORA_SHARED_MATERIAL_KEY;
    obj.material = sharedMaterial;
    obj.bounds = cleanBounds(craftHandle.bounds);
    obj.primitiveCount = lod0.primitiveCount;
    obj.quadCount = craftHandle.stats.quadCount;
    obj.vertexCount = craftHandle.stats.vertexCount;
    obj.indexCount = craftHandle.stats.triangleCount * 3;
    obj.distinctColorCount = exposedColorCount;
    obj.exposedColorCount = exposedColorCount;
    obj.floatingVoxelAudit = floatingVoxelAudit;
    obj.lod0 = {
      level: 0,
      switchDistanceM: 0,
      ...lod0,
    };
    obj.lod1 = {
      level: 1,
      switchDistanceM: spec.floraStratum === 'tall_canopy_tree' ? 42 : 24,
      ...lod1,
    };
    obj.instanceTemplate = instanceTemplate;
    for (const ch of obj.children) {
      ch.castShadow = castShadow;
      ch.receiveShadow = true;
    }
    obj.userData = {
      ...obj.userData,
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      category: entry.category,
      domain: entry.domain,
      floraStratum: spec.floraStratum,
      polityId,
      prosperityState,
      variantSeed,
    };
    obj.dispose = disposeVisual;

    if (scope && !scope.disposed) {
      _visualHandleSeq += 1;
      const handleId = `flora_c10_${entry.id}_${variantSeed}_${_visualHandleSeq}`;
      const bindTrackedHandle = (tracked) => {
        if (!tracked || isDisposed) return;
        if (typeof tracked.release === 'function') {
          cancelScope = () => {
            if (!tracked.disposed) tracked.release();
          };
        } else if (typeof tracked.dispose === 'function') {
          cancelScope = () => {
            if (!tracked.disposed) tracked.dispose();
          };
        }
      };
      if (typeof scope.trackDisposable === 'function') {
        bindTrackedHandle(
          scope.trackDisposable(obj, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
            disposeFn: () => {
              cancelScope = null;
              disposeVisual();
            },
          })
        );
      } else if (typeof scope.onDispose === 'function') {
        const unsub = scope.onDispose(() => {
          cancelScope = null;
          disposeVisual();
        });
        if (typeof unsub === 'function' && !isDisposed) {
          cancelScope = unsub;
        }
      } else if (typeof scope.retain === 'function') {
        bindTrackedHandle(
          scope.retain(obj, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
            disposeFn: () => {
              cancelScope = null;
              disposeVisual();
            },
          })
        );
      }
    }

    combinedStats = Object.freeze({
      ...craftHandle.stats,
      primitiveCount: lod0.primitiveCount,
      quadCount: craftHandle.stats.quadCount,
      vertexCount: craftHandle.stats.vertexCount,
      distinctColorCount: exposedColorCount,
      exposedColorCount,
      floatingVoxelCount: floatingVoxelAudit.floatingVoxelCount,
      lod1PrimitiveCount: lod1.primitiveCount,
      lod1VertexCount: lod1.vertexCount,
      drawCalls: 1,
      castShadow,
      hasBakedAO: true,
    });
  } catch (err) {
    disposeVisual();
    throw err;
  }

  return {
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    get object3D() {
      return obj;
    },
    get disposed() {
      return isDisposed;
    },
    isDisposed() {
      return isDisposed;
    },
    get bounds() {
      return obj.bounds;
    },
    get stats() {
      return combinedStats;
    },
    dispose: disposeVisual,
  };
}

export function stampFloraBoxesIntoPainter(painter, stampBoxes, wx, wy, wz) {
  if (!painter || typeof painter !== 'object' || !Array.isArray(stampBoxes)) return 0;
  let stamped = 0;
  const setVoxelFn =
    typeof painter.setVoxel === 'function'
      ? painter.setVoxel.bind(painter)
      : typeof painter.putVoxel === 'function'
        ? painter.putVoxel.bind(painter)
        : null;
  const addBoxFn = typeof painter.addBox === 'function' ? painter.addBox.bind(painter) : null;

  for (let i = 0; i < stampBoxes.length; i += 1) {
    const [ox, oy, oz, sx, sy, sz, colorHex] = stampBoxes[i];
    if (addBoxFn) {
      addBoxFn(wx + ox, wy + oy, wz + oz, sx, sy, sz, colorHex);
      stamped += 1;
    } else if (setVoxelFn) {
      setVoxelFn(Math.round(wx + ox), Math.round(wy + oy), Math.round(wz + oz), colorHex);
      stamped += 1;
    }
  }
  return stamped;
}
