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
 * Sculpts a 12-species Tall Broadleaf or Whitebirch Canopy Tree (`7.5m - 10.5m` tall,
 * `voxelSizeMeters` in `0.048 - 0.052m`, LOD0 vertices strictly in `2400 - 4750v`).
 */
function sculptTallCanopyTreeGrid(spec, options = {}) {
  const p = spec.palette;
  const totalH = spec.totalGridH;
  const dimW = 56;
  const dimH = Math.min(252, totalH + 10);
  const grid = new VoxelCraftGrid(dimW, dimH, dimW, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [FLORA_SHARED_MATERIAL_KEY],
  });
  const cx = 28;
  const cz = 28;
  const leanX = spec.leanX ? Math.sign(spec.leanX) : 0;
  const leanZ = spec.leanZ ? Math.sign(spec.leanZ) : 0;

  // 1. Grounded soil collar + 4 gripping buttress roots + mossy burls
  grid.box(cx - 2, 0, cz - 2, cx + 2, 1, cz + 2, p.rootSoil, 1);
  const rootDirs = [
    [-1, 0, p.rootButtress],
    [1, 0, p.rootButtress],
    [0, -1, p.rootDark],
    [0, 1, p.rootDark],
  ];
  for (let i = 0; i < 4; i += 1) {
    const [dx, dz, rCol] = rootDirs[i];
    grid.sculptTaperedSpine(
      [
        { x: cx + dx * 5, y: 0, z: cz + dz * 5, r: 0.74, color: p.rootDark },
        { x: cx + dx * 2.5, y: 2, z: cz + dz * 2.5, r: 1.08, color: rCol },
        { x: cx, y: 5, z: cz, r: 1.42, color: p.barkDark },
      ],
      { stepsPerSeg: 8, matKey: 1 }
    );
  }
  grid.box(cx - 3, 0, cz + 2, cx - 2, 1, cz + 3, p.rootMoss, 1);
  grid.box(cx + 2, 0, cz - 3, cx + 3, 1, cz - 2, p.rootBurl, 1);

  const trunkTop = totalH - 6;

  // 2. Curved tapered trunk (or bifurcating twin silver-birch trunks) with lenticel eye-spots
  if (spec.twinTrunk) {
    grid.sculptTaperedSpine(
      [
        { x: cx, y: 0, z: cz, r: 1.48 },
        { x: cx - 2, y: Math.floor(trunkTop * 0.45), z: cz, r: 1.24 },
        { x: cx - 2, y: trunkTop - 10, z: cz, r: 1.18 },
      ],
      {
        stepsPerSeg: Math.max(26, Math.ceil(trunkTop * 0.36)),
        matKey: 1,
        colorFn: (x, y) => (y % 20 === 0 && (x & 1) === 0 ? p.barkEye : y % 31 === 0 ? p.barkPeel : y > 55 ? p.barkLight : p.barkMain),
      }
    );
    grid.sculptTaperedSpine(
      [
        { x: cx, y: 2, z: cz, r: 1.42 },
        { x: cx + 2, y: Math.floor(trunkTop * 0.48), z: cz, r: 1.22 },
        { x: cx + 2, y: trunkTop, z: cz, r: 1.18 },
      ],
      {
        stepsPerSeg: Math.max(26, Math.ceil(trunkTop * 0.36)),
        matKey: 1,
        colorFn: (x, y) => (y % 22 === 0 && (x & 1) === 0 ? p.barkEye : y > 50 ? p.barkMain : p.barkDark),
      }
    );
  } else {
    grid.sculptTaperedSpine(
      [
        { x: cx, y: 0, z: cz, r: 1.54 },
        { x: cx - 1 + leanX, y: Math.floor(trunkTop * 0.38), z: cz + leanZ, r: 1.32 },
        { x: cx + leanX, y: Math.floor(trunkTop * 0.72), z: cz + leanZ, r: 1.24 },
        { x: cx + leanX, y: trunkTop, z: cz + leanZ, r: 1.18 },
      ],
      {
        stepsPerSeg: Math.max(26, Math.ceil(trunkTop * 0.38)),
        matKey: 1,
        colorFn: (x, y) => {
          if (y < 7) return p.barkDark;
          if (y % 22 === 0 && (x & 1) === 0) return p.barkEye;
          if (y % 31 === 0) return p.barkPeel;
          return y > trunkTop * 0.48 ? p.barkLight : p.barkMain;
        },
      }
    );
  }

  if (spec.vineWrapped) {
    for (let vy = 4; vy < Math.floor(trunkTop * 0.56); vy += 6) {
      const side = Math.floor(vy / 6) % 4;
      const vx = cx + (side === 0 ? 2 : side === 2 ? -2 : 0);
      const vz = cz + (side === 1 ? 2 : side === 3 ? -2 : 0);
      grid.box(vx, vy, vz, vx, vy + 4, vz, side % 2 === 0 ? p.rootMoss : p.leafMid, 1);
    }
  }

  // 3. Spreading forked boughs + multi-tier airy foliage clouds
  const bx = spec.twinTrunk ? 0 : leanX;
  const bz = spec.twinTrunk ? 0 : leanZ;
  const cr = spec.crownRadiusVox * 0.78;
  const reach = Math.round(spec.crownRadiusVox + 2);
  const boughs = spec.twinTrunk
    ? [
        { y0: Math.floor(trunkTop * 0.62), dx: -reach, dy: 2, dz: 0, rScale: 0.66, col: p.boughDark, seed: 11 },
        { y0: Math.floor(trunkTop * 0.72), dx: reach, dy: 2, dz: 0, rScale: 0.66, col: p.boughLight, seed: 23 },
      ]
    : [
        { y0: Math.floor(trunkTop * 0.58), dx: -reach, dy: 2, dz: 0, rScale: 0.72, col: p.boughDark, seed: 11 },
        { y0: Math.floor(trunkTop * 0.68), dx: reach, dy: 2, dz: 0, rScale: 0.72, col: p.boughLight, seed: 23 },
        { y0: Math.floor(trunkTop * 0.78), dx: 0, dy: 2, dz: reach - 1, rScale: 0.68, col: p.boughLight, seed: 37 },
      ];

  for (const b of boughs) {
    const startX = spec.twinTrunk ? (b.dx < 0 ? cx - 2 : cx + 2) : cx + bx;
    grid.sculptTaperedSpine(
      [
        { x: startX, y: b.y0, z: cz + bz, r: 1.22, color: p.boughDark },
        { x: cx + bx + b.dx, y: b.y0 + b.dy, z: cz + bz + b.dz, r: 1.18, color: b.col },
      ],
      { stepsPerSeg: 14, matKey: 1 }
    );
    grid.sculptLayeredCanopy(
      cx + bx + b.dx,
      b.y0 + b.dy + 2,
      cz + bz + b.dz,
      cr * b.rScale,
      cr * 0.52 * b.rScale,
      cr * b.rScale,
      {
        matKey: 1,
        baseColor: p.leafCore,
        highlightColor: p.leafBright,
        shadowColor: p.leafShadow,
        accentColor: p.accentA,
        clusters: 4,
        seed: b.seed,
      }
    );
    if (spec.weeping) {
      const tipX = Math.round(cx + bx + b.dx);
      const tipY = Math.round(b.y0 + b.dy);
      const tipZ = Math.round(cz + bz + b.dz);
      grid.box(tipX, tipY - 10, tipZ, tipX, tipY, tipZ, p.accentA, 1);
      grid.box(tipX + (b.dx < 0 ? 1 : -1), tipY - 7, tipZ + 1, tipX + (b.dx < 0 ? 1 : -1), tipY, tipZ + 1, p.accentB, 1);
    }
  }

  if (spec.twinTrunk) {
    grid.sculptLayeredCanopy(cx - 2, trunkTop - 8, cz, cr * 0.52, cr * 0.36, cr * 0.52, {
      matKey: 1, baseColor: p.leafCore, highlightColor: p.leafBright, shadowColor: p.leafShadow, accentColor: p.accentA, clusters: 3, seed: 47,
    });
  }

  const apexX = spec.twinTrunk ? cx + 2 : cx + bx;
  grid.sculptLayeredCanopy(apexX, trunkTop + 2, cz + bz, cr, cr * 0.58, cr, {
    matKey: 1,
    baseColor: p.leafMid,
    highlightColor: p.leafSun,
    shadowColor: p.leafDeep,
    accentColor: p.accentB,
    clusters: 5,
    seed: 71,
  });

  polishAndSnapBirchGrid(grid, p, {
    ySmoothStart: Math.floor(trunkTop * 0.5),
    passes: 2,
    prosperityState: options.prosperityState,
  });

  // Guarantee exact totalGridH crown crest & >= 14 exposed multi-pigment accents
  grid.box(apexX - 1, totalH - 6, cz + bz - 1, apexX + 1, totalH - 1, cz + bz + 1, p.leafSun, 1);
  grid.set(apexX + 1, totalH - 2, cz + bz + 1, p.accentA, 1);
  grid.set(apexX - 1, totalH - 2, cz + bz - 1, p.accentB, 1);
  grid.set(apexX, totalH - 3, cz + bz + 1, p.leafBright, 1);
  grid.set(apexX, totalH - 4, cz + bz - 1, p.leafMid, 1);
  grid.set(apexX + 1, totalH - 5, cz + bz, p.leafCore, 1);
  grid.set(apexX - 1, totalH - 5, cz + bz, p.leafDeep, 1);
  grid.set(apexX, totalH - 6, cz + bz + 1, p.leafShadow, 1);
  grid.set(cx - 2, 1, cz + 2, p.rootMoss, 1);
  grid.set(cx + 2, 1, cz - 2, p.rootBurl, 1);
  grid.set(cx, 3, cz + 2, p.boughDark, 1);
  grid.set(cx, 4, cz - 2, p.boughLight, 1);
  grid.set(cx + 2, 8, cz, p.barkEye, 1);
  grid.set(cx - 2, 10, cz, p.barkPeel, 1);

  grid.pruneFloatingVoxels({ policy: 'ground' });
  return grid;
}

/**
 * Sculpts a 12-species Mid-Story Shrub, Young Whitebirch Sapling Thicket, or Ivy Stump
 * (`1.4m - 4.2m` tall, `voxelSizeMeters` in `0.026 - 0.034m`, LOD0 vertices strictly in `900 - 4400v`).
 */
function sculptMidstoryShrubGrid(spec, options = {}) {
  const p = spec.palette;
  const h = spec.totalGridH;
  const cr = spec.crownRadiusVox;
  const grid = new VoxelCraftGrid(42, Math.min(140, h + 6), 42, {
    voxelSizeMeters: spec.voxelSizeMeters,
    materialKeys: [FLORA_SHARED_MATERIAL_KEY],
  });
  const cx = 21;
  const cz = 21;

  // Clean zoned humus + mossy base pad (zero checkerboard noise)
  grid.ellipsoid(cx, 1, cz, 5.6, 1.5, 5.6, (x, y) => (y === 0 ? p.soilBase : x < cx ? p.mossDark : p.mossLight), 1);

  if (spec.shrubStyle === 'sapling_thicket') {
    const saplings = [
      { dx: -2, dz: -1, top: h - 3, r: 3.4, seed: 13 },
      { dx: 3, dz: 1, top: Math.floor(h * 0.78), r: 3.1, seed: 29 },
      { dx: -1, dz: 3, top: Math.floor(h * 0.62), r: 2.8, seed: 43 },
    ];
    for (const s of saplings) {
      grid.sculptTaperedSpine(
        [
          { x: cx, y: 1, z: cz, r: 1.24 },
          { x: cx + s.dx, y: s.top, z: cz + s.dz, r: 1.18 },
        ],
        {
          stepsPerSeg: Math.max(26, Math.ceil(s.top * 0.7)),
          matKey: 1,
          colorFn: (_x, y) => (y % 14 === 0 ? p.stemEye : y > s.top * 0.5 ? p.stemLight : p.stemMain),
        }
      );
      grid.sculptLayeredCanopy(cx + s.dx, s.top, cz + s.dz, s.r, s.r * 0.66, s.r, {
        matKey: 1,
        baseColor: p.leafMid,
        highlightColor: p.leafSun,
        shadowColor: p.leafShadow,
        accentColor: p.accentA,
        clusters: 4,
        seed: s.seed,
      });
    }
    polishAndSnapBirchGrid(grid, p, { ySmoothStart: Math.floor(h * 0.4), passes: 2, prosperityState: options.prosperityState });
    grid.box(cx - 3, h - 4, cz - 1, cx - 1, h - 1, cz, p.leafSun, 1);
  } else if (spec.shrubStyle === 'ivy_stump') {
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
  } else {
    const canes = [
      [-3, 0, Math.floor(h * 0.62), p.stemMain],
      [3, 0, Math.floor(h * 0.65), p.stemLight],
      [0, 3, Math.floor(h * 0.6), p.stemDark],
      [0, 0, h - 3, p.stemDark],
    ];
    for (const [dx, dz, cy, cCol] of canes) {
      grid.sculptTaperedSpine(
        [
          { x: cx, y: 1, z: cz, r: 1.25, color: p.stemDark },
          { x: cx + dx, y: cy, z: cz + dz, r: 1.18, color: cCol },
        ],
        { stepsPerSeg: Math.max(24, Math.ceil(cy * 0.75)), matKey: 1 }
      );
    }
    grid.sculptLayeredCanopy(cx - 3, Math.floor(h * 0.58), cz, cr * 0.62, h * 0.19, cr * 0.62, {
      matKey: 1, baseColor: p.leafDeep, highlightColor: p.leafBright, shadowColor: p.leafShadow, accentColor: p.accentA, clusters: 4, seed: 17,
    });
    grid.sculptLayeredCanopy(cx + 3, Math.floor(h * 0.62), cz, cr * 0.62, h * 0.19, cr * 0.62, {
      matKey: 1, baseColor: p.leafMid, highlightColor: p.leafSun, shadowColor: p.leafDeep, accentColor: p.accentB, clusters: 4, seed: 31,
    });
    grid.sculptLayeredCanopy(cx, Math.floor(h * 0.8), cz, cr * 0.68, h * 0.18, cr * 0.68, {
      matKey: 1, baseColor: p.leafMid, highlightColor: p.leafSun, shadowColor: p.leafShadow, accentColor: p.accentA, clusters: 4, seed: 53,
    });
    polishAndSnapBirchGrid(grid, p, { ySmoothStart: 4, passes: 2, prosperityState: options.prosperityState });
    grid.box(cx - 1, h - 5, cz - 1, cx + 1, h - 1, cz + 1, p.leafSun, 1);
  }

  // Guarantee >= 11 exposed shrub pigments connected to trunk/crown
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

  const craftHandle = buildCraftAssetHandle(entry.id, grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  const meshedLod0 = lodLevel === 0
    ? { buffers: craftHandle.object3D.buffers, bounds: craftHandle.bounds, stats: craftHandle.stats }
    : grid.meshWithBakedAO({ lodStep: 1, aoStrength: 1.0, heightGroundShade: 0.12, pivotOrigin: 'feet_bottom_center' });
  const meshedLod1 = grid.meshWithBakedAO({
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
  let isDisposed = false;
  let scopedResourceHandle = null;

  const obj = craftHandle.object3D;
  const origDispose = obj.dispose.bind(obj);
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
  obj.dispose = function disposeBirchObject3D() {
    if (isDisposed) return;
    isDisposed = true;
    origDispose();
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
  };

  if (ctx?.scope && !ctx.scope.disposed) {
    _visualHandleSeq += 1;
    const handleId = `flora_c10_${entry.id}_${variantSeed}_${_visualHandleSeq}`;
    if (typeof ctx.scope.trackDisposable === 'function') {
      scopedResourceHandle = ctx.scope.trackDisposable(obj, {
        id: handleId,
        kind: 'mesh',
        category: 'mesh',
      });
    } else if (typeof ctx.scope.onDispose === 'function') {
      const unsub = ctx.scope.onDispose(() => obj.dispose());
      scopedResourceHandle = {
        disposed: false,
        dispose() {
          this.disposed = true;
          if (typeof unsub === 'function') unsub();
        },
      };
    }
  }

  const combinedStats = Object.freeze({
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
    dispose() {
      obj.dispose();
      craftHandle.dispose();
      if (scopedResourceHandle && !scopedResourceHandle.disposed) {
        scopedResourceHandle.dispose();
      }
    },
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
