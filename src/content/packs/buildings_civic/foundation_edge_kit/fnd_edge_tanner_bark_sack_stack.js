import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_tanner_bark_sack_stack';
export const id = entryId;
export const nameZh = '鞣革坊墙角树皮麻袋垛';
export const subGroup = 'craft_storage';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  nameEn: 'Tanner Bark Burlap Sack Stack',
  subGroup,
  worldRole: 'foundation_edge_prop',
  zones: Object.freeze(['artisan', 'commercial', 'inner_city', 'harbor']),
  voxelSizeMeters,
  footprintM: Object.freeze([1.6, 1.1, 1.0]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 32;
const H = 22;
const D = 20;

// Quantized cedar dunnage, burlap jute weaves, hemp tie cords, oak tanbark & scoop palettes
const DUNNAGE_PAL = [0x4c3a28, 0x56422d, 0x604a33, 0x413122];
const ENDGRAIN_PAL = [0x7c6041, 0x6c5338, 0x8a6b49];
const BURLAP_LIGHT = [0xa88f64, 0xb39a6f, 0x9c845a, 0xbe9f71];
const BURLAP_MID = [0x907750, 0x866d48, 0x987f56];
const BURLAP_DARK = [0x6e593a, 0x634f33, 0x776040];
const BURLAP_STITCH = 0x4e3e27;
const CORD_PAL = [0xc9a96f, 0xb8965c, 0xa8864d];
const BARK_PAL = [0x5d3924, 0x6c432b, 0x4d2e1c, 0x7a4e32, 0x875839];
const BARK_LIGHT = [0x946742, 0x855a38];
const SCOOP_PAL = [0x8e6f48, 0x9d7c52, 0x7c603e];
const DUST_SOIL = [0x3d3226, 0x473a2c, 0x33291f];

function hash2(a, b, seed = 23) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(pal, a, b, seed) {
  return pal[Math.floor(hash2(a, b, seed) * pal.length)];
}

function drawUprightSack(g, cx, cz, y0, height, rx, rz, pal, seed = 1, flushZ0 = false) {
  for (let dy = 0; dy < height; dy++) {
    const t = dy / Math.max(1, height - 1);
    const y = y0 + dy;
    let bulge = 1.0;
    if (t < 0.25) bulge = 0.90 + t * 0.4;
    else if (t < 0.65) bulge = 1.0 + Math.sin(((t - 0.25) / 0.4) * Math.PI) * 0.14;
    else if (t < 0.84) bulge = 1.0 - ((t - 0.65) / 0.19) * 0.56;
    else bulge = 0.44 + ((t - 0.84) / 0.16) * 0.22;

    const isNeck = t >= 0.81 && t <= 0.88;
    const isTopFlare = t > 0.88;
    const effRx = rx * bulge;
    const effRz = rz * bulge;

    const zStart = flushZ0 ? 0 : Math.floor(cz - effRz - 1);
    const zEnd = Math.ceil(cz + effRz + 1);
    const xStart = Math.floor(cx - effRx - 1);
    const xEnd = Math.ceil(cx + effRx + 1);

    for (let z = zStart; z <= zEnd; z++) {
      for (let x = xStart; x <= xEnd; x++) {
        if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) continue;
        const nx = (x - cx) / Math.max(0.5, effRx);
        const nz = (z - cz) / Math.max(0.5, effRz);
        const d2 = nx * nx + nz * nz;
        const cornerFlush = flushZ0 && z === 0 && Math.abs(nx) <= 0.82 && t < 0.78;
        if (d2 > 1.0 && !cornerFlush) continue;

        if (isNeck && d2 > 0.42) {
          g.set(x, y, z, pick(CORD_PAL, x, z + y, seed + 7), 'fabric');
          continue;
        }
        if (isTopFlare && d2 < 0.28) continue;

        const isSeam = Math.abs(nx) > 0.88 && (dy & 1) === 0;
        const fold = hash2(x, dy >> 1, seed + 13);
        let c;
        if (isSeam) c = BURLAP_STITCH;
        else if (t < 0.14) c = pick(BURLAP_DARK, x, z, seed + 19);
        else if (fold < 0.25) c = pick(BURLAP_DARK, x, y, seed + 23);
        else c = pick(pal, x, y + z, seed + 29);
        g.set(x, y, z, c, 'fabric');
      }
    }
  }
}

function drawHorizontalSack(g, x0, x1, cz, y0, height, rz, pal, seed = 1, flushZ0 = false) {
  const cx = (x0 + x1) * 0.5;
  const halfLen = (x1 - x0) * 0.5;
  const cy = y0 + (height - 1) * 0.5;
  const ry = height * 0.52;
  for (let y = y0; y < y0 + height; y++) {
    for (let x = x0; x <= x1; x++) {
      const tx = (x - cx) / Math.max(1, halfLen);
      const pinch = Math.abs(tx) > 0.78 ? 0.65 : 1.0;
      const zStart = flushZ0 ? 0 : Math.floor(cz - rz - 1);
      const zEnd = Math.ceil(cz + rz + 1);
      for (let z = zStart; z <= zEnd; z++) {
        if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) continue;
        const ny = (y - cy) / (ry * pinch);
        const nz = (z - cz) / (rz * pinch);
        const d2 = ny * ny + nz * nz;
        const cornerFlush = flushZ0 && z === 0 && Math.abs(ny) <= 0.85 && Math.abs(tx) <= 0.85;
        if (d2 > 1.0 && !cornerFlush) continue;

        const isEnd = x === x0 || x === x1;
        const isCord = x === x0 + 1 || x === x1 - 1;
        let c;
        if (isEnd) c = BURLAP_STITCH;
        else if (isCord && d2 > 0.45) c = pick(CORD_PAL, y, z, seed + 5);
        else if (ny < -0.55) c = pick(BURLAP_DARK, x, z, seed + 11);
        else c = pick(pal, x >> 1, y + z, seed + 17);
        g.set(x, y, z, c, 'fabric');
      }
    }
  }
}

export function build(reqId = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);

  // 1. Slatted rot-proof cedar dunnage platform (y = 0..1), flush at z = 0
  const beamsZ = [[0, 1], [8, 9], [16, 17]];
  for (const [z0, z1] of beamsZ) {
    for (let z = z0; z <= z1; z++) {
      for (let x = 1; x <= 30; x++) {
        const isEnd = x === 1 || x === 30;
        g.set(x, 0, z, isEnd ? pick(ENDGRAIN_PAL, z, x, 7) : pick(DUNNAGE_PAL, x >> 2, z, 11), isEnd ? 'endgrain' : 'timber');
      }
    }
  }
  // Dust/bark grit underneath dunnage gaps at y = 0
  for (let z = 0; z <= 17; z++) {
    for (let x = 1; x <= 30; x++) {
      if (g.get(x, 0, z)) continue;
      if (hash2(x, z, 19) < 0.35) {
        g.set(x, 0, z, pick(DUST_SOIL, x, z, 23), 'soil');
      }
    }
  }
  // Top deck slats along X (y = 1) with crisp 1-voxel gaps
  for (let r = 0; r < 5; r++) {
    const z0 = r * 4;
    const z1 = Math.min(17, z0 + 2);
    for (let z = z0; z <= z1; z++) {
      for (let x = 0; x <= 31; x++) {
        const isEnd = x === 0 || x === 31;
        g.set(x, 1, z, isEnd ? pick(ENDGRAIN_PAL, z, r, 31) : pick(DUNNAGE_PAL, x >> 2, r + z, 37), isEnd ? 'endgrain' : 'timber');
      }
    }
  }

  // 2. Back tier plump burlap sacks flush against building facade (z = 0)
  drawUprightSack(g, 5.5, 3.8, 2, 10, 4.3, 4.2, BURLAP_LIGHT, 101, true);
  drawUprightSack(g, 14.5, 3.8, 2, 10, 4.5, 4.3, BURLAP_MID, 113, true);
  drawHorizontalSack(g, 19, 29, 4.0, 2, 6, 4.2, BURLAP_LIGHT, 127, true);

  // 3. Upper tier stacked sacks flush against z = 0 (seated flat on shoulders at y = 11)
  drawUprightSack(g, 24.0, 3.6, 8, 9, 4.1, 3.9, BURLAP_MID, 149, true);
  drawHorizontalSack(g, 4, 16, 3.6, 11, 6, 3.7, BURLAP_LIGHT, 163, true);

  // 4. Front-left horizontal stitched sack (resting on dunnage y = 2..7)
  drawHorizontalSack(g, 2, 12, 13.0, 2, 6, 3.5, BURLAP_MID, 179, false);
  // Small top sack resting solidly on front-left sack
  drawHorizontalSack(g, 3, 11, 12.6, 8, 4, 2.8, BURLAP_LIGHT, 191, false);

  // 5. Front-center open rolled-cuff sack brimming with crushed oak tanbark (x = 14..22, z = 10..17)
  const ox = 18.0;
  const oz = 13.5;
  for (let y = 2; y <= 8; y++) {
    const t = (y - 2) / 6;
    const rad = y === 8 ? 3.9 : 3.5 + Math.sin(t * Math.PI) * 0.65;
    for (let z = 9; z <= 18; z++) {
      for (let x = 13; x <= 23; x++) {
        const nx = (x - ox) / rad;
        const nz = (z - oz) / rad;
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0) continue;
        if (y === 8 && d2 < 0.58) {
          g.set(x, y, z, pick(BARK_PAL, x, z, 211), 'timber');
        } else if (y === 7 && d2 < 0.52) {
          g.set(x, y, z, pick(BARK_PAL, x + 3, z, 213), 'soil');
        } else {
          const cuff = y === 8 || y === 7;
          g.set(x, y, z, cuff ? pick(BURLAP_DARK, x, z, 223) : pick(BURLAP_LIGHT, x, y + z, 227), 'fabric');
        }
      }
    }
  }
  // Mounded tanbark chips crowning out of open sack
  for (let z = 11; z <= 16; z++) {
    for (let x = 16; x <= 20; x++) {
      const d = Math.hypot(x - ox, z - oz);
      if (d <= 2.3) {
        g.set(x, 9, z, pick(BARK_PAL, x, z, 233), 'soil');
        if (d <= 1.2) g.set(x, 10, z, pick(BARK_LIGHT, x, z, 239), 'timber');
      }
    }
  }
  // Wooden bark scoop stuck diagonally into the open tanbark sack
  const scoopSteps = [
    [18, 9, 13], [19, 10, 14], [19, 11, 14], [20, 12, 15],
  ];
  for (let i = 0; i < scoopSteps.length; i++) {
    const [sx, sy, sz] = scoopSteps[i];
    g.set(sx, sy, sz, SCOOP_PAL[i % SCOOP_PAL.length], 'timber');
  }
  g.set(17, 9, 13, SCOOP_PAL[2], 'timber');

  // 6. Bound bundle of raw scraped bark strips resting solidly on right-front dunnage (x = 24..29, z = 11..15)
  for (let y = 2; y <= 9; y++) {
    const isCord = y === 4 || y === 7;
    for (let z = 11; z <= 14; z++) {
      for (let x = 25; x <= 28; x++) {
        if ((x === 25 || x === 28) && (z === 11 || z === 14)) continue;
        if (isCord && (x === 25 || x === 28 || z === 11 || z === 14)) {
          g.set(x, y, z, pick(CORD_PAL, x, z, 251), 'fabric');
        } else {
          g.set(x, y, z, pick(BARK_PAL, x, y + z, 257), y === 9 ? 'endgrain' : 'timber');
        }
      }
    }
  }

  // 7. Scattered dry tanbark flakes on dunnage slats around open sack (y = 2)
  const barkChips = [
    [13, 15], [14, 16], [15, 17], [16, 17], [19, 17], [21, 16], [22, 15], [23, 15],
  ];
  for (let i = 0; i < barkChips.length; i++) {
    const [bx, bz] = barkChips[i];
    g.set(bx, 2, bz, BARK_PAL[i % BARK_PAL.length], i % 2 === 0 ? 'soil' : 'timber');
  }

  return finish(reqId, g, ctx, {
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
