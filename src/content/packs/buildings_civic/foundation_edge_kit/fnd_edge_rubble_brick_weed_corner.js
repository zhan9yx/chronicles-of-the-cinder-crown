import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_rubble_brick_weed_corner';
export const entryId = id;
export const nameZh = '墙角碎砖瓦砾与丛生野草';
export const subGroup = 'weathering';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  nameEn: 'Wall-Corner Brick Rubble and Creeping Weeds',
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['residential', 'commercial', 'industrial', 'ruins']),
  voxelSizeMeters,
  footprintM: Object.freeze([1.6, 1.1, 1.4]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 32;
const H = 22;
const D = 28;

const STONE_LIGHT = [0x787670, 0x82807a, 0x6e6c67];
const STONE_MID = [0x595852, 0x61605a, 0x52514c];
const STONE_DARK = [0x3b3b37, 0x43423d, 0x494842];
const MORTAR = 0x2a2925;
const PLASTER_PAL = [0xafa390, 0xa59986, 0x9c907d, 0x8f8371];
const BRICK_PAL = [0x8c4734, 0x7c3e2d, 0x99503b, 0x6d3627, 0x824d3b, 0x633123];
const SLATE_PAL = [0x3e444b, 0x474e56, 0x353b41];
const SOIL_PAL = [0x3e352c, 0x483d33, 0x322b23, 0x524539];
const WEED_DARK = [0x2d4423, 0x354f28, 0x263b1d];
const WEED_MID = [0x426130, 0x4c6e37, 0x3a572a];
const WEED_LIGHT = [0x5d7e3d, 0x688a45, 0x748942];

function hash2(a, b, seed = 79) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setBrick(g, x0, y0, z0, sx, sy, sz, seed) {
  const col = BRICK_PAL[Math.floor(hash2(x0 + seed, y0 + z0, seed) * BRICK_PAL.length)];
  const mat = 'ashlar';
  for (let y = y0; y < y0 + sy; y++) {
    for (let z = z0; z < z0 + sz; z++) {
      for (let x = x0; x < x0 + sx; x++) {
        if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) continue;
        // Subtle chipped edge tone on brick corners
        const edge = (x === x0 || z === z0 + sz - 1) && hash2(x, z, seed + 5) < 0.28;
        g.set(x, y, z, edge ? BRICK_PAL[3] : col, mat);
      }
    }
  }
}

function growWeedTuft(g, tx, ty, tz, height, seed) {
  const offsets = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let i = 0; i < offsets.length; i++) {
    const [ox, oz] = offsets[i];
    const h = i === 0 ? height : Math.max(1, Math.floor(height * (0.4 + hash2(tx + ox, tz + oz, seed + i) * 0.55)));
    for (let y = 0; y < h; y++) {
      const lx = tx + ox;
      const ly = ty + y;
      const lz = tz + oz;
      if (lx < 0 || lx >= W || ly < 0 || ly >= H || lz < 3 || lz >= D) continue;
      let col;
      if (y === 0) col = WEED_DARK[Math.floor(hash2(lx, lz, seed) * WEED_DARK.length)];
      else if (y < h - 1) col = WEED_MID[Math.floor(hash2(lx, ly, seed + 3) * WEED_MID.length)];
      else col = WEED_LIGHT[Math.floor(hash2(lx, lz, seed + 7) * WEED_LIGHT.length)];
      g.set(lx, ly, lz, col, 'foliage');
    }
  }
}

export function build(itemId = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);
  const ashlarWall = paint('ashlar', 0x5c5b55, {
    plane: 'xy',
    blockW: 6,
    courseH: 4,
    mortar: true,
    variance: 0.09,
  });

  // 1. Solid grounded earth, cracked stone paving, and mortar-dust base at y=0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dist = Math.hypot((x - 14) * 0.85, z - 4);
      const isDust = dist < 17;
      if (isDust) {
        const col = SOIL_PAL[Math.floor(hash2(x, z, 13) * SOIL_PAL.length)];
        g.set(x, 0, z, col, 'soil');
      } else {
        const row = Math.floor(z / 5);
        const sx = x + ((row & 1) * 2);
        const j = (sx % 5 === 0) || (z % 5 === 0);
        g.set(x, 0, z, j ? SOIL_PAL[2] : STONE_DARK[Math.floor(hash2(sx >> 2, row, 17) * STONE_DARK.length)], j ? 'soil' : 'stone');
      }
    }
  }

  // 2. Flush rear weathered building wall (z=0..3) with spalled plaster exposing brick patches
  for (let z = 0; z <= 3; z++) {
    for (let x = 0; x < W; x++) {
      for (let y = 1; y < H; y++) {
        if (y <= 7) {
          // Dressed stone plinth base
          const col = y === 7 ? STONE_LIGHT[Math.floor(hash2(x >> 2, 1, 23) * STONE_LIGHT.length)] : ashlarWall(x, y, z);
          g.set(x, y, z, col, y <= 2 ? 'stone' : 'ashlar');
        } else {
          // Spalled plaster patch revealing underlying weathered brick courses (irregular organic silhouette)
          const dA = Math.hypot((x - 11) * 0.65, (y - 11) * 1.1);
          const dB = Math.hypot((x - 19) * 0.85, (y - 14) * 1.2);
          const jag = hash2(x, y, 29) * 2.1 + hash2(x >> 1, y >> 1, 47) * 2.3;
          const spalled = z === 3 && Math.min(dA, dB) < 4.8 + jag;
          if (spalled) {
            const row = Math.floor(y / 2);
            const bx = x + ((row & 1) * 2);
            const isM = (y % 2 === 0) || (bx % 4 === 0);
            const col = isM ? MORTAR : BRICK_PAL[Math.floor(hash2(bx >> 2, row, 31) * BRICK_PAL.length)];
            g.set(x, y, z, col, isM ? 'stone' : 'ashlar');
          } else {
            const damp = y <= 10 ? 0.3 : 0;
            const idx = Math.min(PLASTER_PAL.length - 1, Math.floor((hash2(x >> 2, y >> 2, 37) + damp) * 0.72 * PLASTER_PAL.length));
            g.set(x, y, z, PLASTER_PAL[idx], 'plaster');
          }
        }
      }
    }
  }
  // Chipped projecting stone plinth sill at z=4, y=7 (broken gaps where rubble struck)
  for (let x = 0; x < W; x++) {
    if (x >= 11 && x <= 17) continue; // spalled notch
    g.set(x, 7, 4, STONE_MID[x % STONE_MID.length], 'ashlar');
  }

  // 3. Compacted rubble mound core anchored solidly to y=0 (zero floating bricks!)
  const moundHeights = [];
  for (let z = 4; z < D; z++) {
    moundHeights[z] = [];
    for (let x = 0; x < W; x++) {
      const d1 = Math.hypot((x - 13) * 0.9, (z - 5) * 1.05);
      const d2 = Math.hypot((x - 22) * 1.1, (z - 6) * 1.25);
      const raw = Math.max(0, 8.8 - d1 * 0.56, 5.2 - d2 * 0.55);
      const noise = (hash2(x >> 1, z >> 1, 41) - 0.5) * 1.2;
      const mh = Math.floor(Math.max(0, raw + noise));
      moundHeights[z][x] = mh;
      for (let y = 1; y <= mh; y++) {
        const h = hash2(x, z + y * 7, 43);
        let col;
        let mat = 'soil';
        if (y === mh && h < 0.25) {
          col = STONE_MID[Math.floor(hash2(x, z, 47) * STONE_MID.length)];
          mat = 'stone';
        } else if (h < 0.35) {
          col = BRICK_PAL[Math.floor(hash2(x, z, 53) * BRICK_PAL.length)];
          mat = 'ashlar';
        } else {
          col = SOIL_PAL[Math.floor(hash2(x, y, 59) * SOIL_PAL.length)];
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 4. Scattered whole & broken terracotta bricks bedded onto the mound
  const bricks = [
    [6, 1, 14, 4, 2, 2, 101],
    [10, 4, 7, 4, 2, 3, 103],
    [14, 5, 5, 4, 2, 3, 107],
    [18, 2, 10, 4, 2, 2, 109],
    [22, 1, 13, 3, 2, 2, 113],
    [11, 2, 12, 4, 2, 2, 127],
    [15, 3, 9, 4, 2, 2, 131],
    [12, 6, 4, 3, 2, 2, 137],
    [8, 3, 9, 3, 2, 2, 139],
    [20, 3, 7, 3, 2, 2, 149],
    [16, 1, 17, 3, 1, 2, 151],
    [4, 1, 9, 3, 2, 2, 157],
    [24, 1, 8, 3, 1, 2, 163],
    [9, 1, 20, 3, 1, 2, 167],
    [14, 1, 22, 2, 1, 2, 173],
  ];
  for (const [bx, by, bz, sx, sy, sz, seed] of bricks) {
    // Support column downward to ground/mound so zero brick voxel can float
    const maxY = by + sy - 1;
    for (let x = bx; x < bx + sx; x++) {
      for (let z = bz; z < bz + sz; z++) {
        if (x < 0 || x >= W || z < 4 || z >= D) continue;
        for (let y = 1; y < by; y++) {
          if (g.get?.(x, y, z) === undefined) {
            g.set(x, y, z, SOIL_PAL[(x + z + y) % SOIL_PAL.length], 'soil');
          }
        }
      }
    }
    setBrick(g, bx, by, bz, sx, sy, sz, seed);
    void maxY;
  }

  // 5. Fallen spalled limestone chunks & cracked slate roof-tile shards
  const stoneChunks = [
    [13, 7, 5, 3, 2, 2],
    [7, 2, 11, 3, 2, 3],
    [19, 1, 15, 3, 2, 2],
    [26, 1, 10, 2, 1, 2],
    [11, 1, 16, 2, 2, 2],
  ];
  for (let i = 0; i < stoneChunks.length; i++) {
    const [cx, cy, cz, sx, sy, sz] = stoneChunks[i];
    const col = STONE_LIGHT[i % STONE_LIGHT.length];
    for (let y = cy; y < cy + sy; y++) {
      for (let z = cz; z < cz + sz; z++) {
        for (let x = cx; x < cx + sx; x++) {
          g.set(x, y, z, col, 'ashlar');
        }
      }
    }
  }
  // Flat cracked slate roof shards leaning on the rubble toe
  for (let x = 15; x <= 19; x++) {
    for (let z = 12; z <= 15; z++) {
      const y = Math.max(1, moundHeights[z]?.[x] ?? 1) + 1;
      g.set(x, y, z, SLATE_PAL[(x + z) % SLATE_PAL.length], 'stone');
    }
  }
  for (let x = 6; x <= 9; x++) {
    g.set(x, 1, 17, SLATE_PAL[x % SLATE_PAL.length], 'stone');
    g.set(x, 2, 16, SLATE_PAL[(x + 1) % SLATE_PAL.length], 'stone');
  }

  // 6. Creeping & tufted weeds emerging organically from brick crevices and wall toe
  const tufts = [
    [5, 4, 5],
    [7, 8, 5],
    [10, 12, 4],
    [14, 14, 5],
    [18, 12, 4],
    [21, 9, 6],
    [24, 5, 5],
    [27, 6, 4],
    [13, 19, 3],
    [20, 17, 3],
    [8, 18, 3],
    [16, 4, 4],
    [2, 5, 4],
  ];
  for (let i = 0; i < tufts.length; i++) {
    const [tx, tz, th] = tufts[i];
    const baseY = Math.min(H - 5, Math.max(1, (moundHeights[tz]?.[tx] ?? 0) + 1));
    growWeedTuft(g, tx, baseY, tz, th, 211 + i * 11);
  }

  // Trailing dark moss along damp rear plinth edge
  for (let x = 1; x < W - 1; x++) {
    if (hash2(x, 4, 293) < 0.42) {
      const y = Math.max(1, (moundHeights[4]?.[x] ?? 0) + 1);
      g.set(x, y, 4, WEED_DARK[x % WEED_DARK.length], 'foliage');
    }
  }

  return finish(itemId, g, ctx, {
    entryId,
    spec,
    backAlignedZ: 0,
    flushBackFace: true,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
