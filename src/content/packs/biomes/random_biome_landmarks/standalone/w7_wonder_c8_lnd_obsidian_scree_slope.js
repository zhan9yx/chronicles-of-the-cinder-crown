import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_obsidian_scree_slope';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 96;
const H = 72;
const D = 96;
const CX = 48;
const CZ = 48;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 8501) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 8513) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise2(x, z, scale, seed = 8521) {
  const sx = x / scale;
  const sz = z / scale;
  const ix = Math.floor(sx);
  const iz = Math.floor(sz);
  const fx = sx - ix;
  const fz = sz - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2(x, z, baseScale, seed = 8521) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 43) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 101) * 0.16
  );
}

const PAL = Object.freeze({
  ashGravel: [0x2b2c30, 0x36383e, 0x222327],
  obsidian: [0x14161e, 0x1a1e2b, 0x23293a, 0x101218],
  obsidianGlint: [0x3c4a6b, 0x4f6188, 0x2d3752],
  basaltBack: [0x292b33, 0x343740],
});

const PAINT_OBS = paint('glaze', PAL.obsidian[0]);
const PAINT_BACK = paint('ashlar', PAL.basaltBack[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_obsidian_knap_clue',
    kind: 'clue',
    label: 'Inspect thick glossy obsidian scree blanks suited for arrowhead knapping',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 34), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX - 2, 10, CZ + 18), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 38), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'obsidian_scree_knapping_clue',
      kind: 'clue',
      socket: 'sock_obsidian_knap_clue',
      at: localNominal(CX - 2, 10, CZ + 18),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.014,
  mistLayerHeightM: 0.3,
  sprayIntensity: 0.0,
  windDriftMps: 1.5,
  ambientWarmth: 0.32,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'basalt') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. Broad sloping ash-gravel & obsidian scree talus fan grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 6; z < D - 4; z++) {
      const dx = Math.abs(x - CX);
      const tZ = (z - 6) / (D - 10); // 0 at back ridge, 1 at toe
      const fanWidth = 22 + tZ * 24;
      if (dx > fanWidth) continue;

      const n = fbm2(x, z, 11, 8539);
      const edgeFade = Math.max(0, 1 - Math.pow(dx / fanWidth, 2.2));
      const slopeH = Math.pow(1 - tZ, 1.35) * 52 + (n - 0.35) * 9;
      const topY = Math.max(2, Math.min(H - 6, Math.round(slopeH * (0.45 + edgeFade * 0.55))));

      for (let y = 0; y <= topY; y++) {
        const dTop = topY - y;
        let col;
        if (tZ < 0.28) {
          // Volcanic obsidian cliff headwall
          col = hash3i(x, y, z, 8543) > 0.35 ? PAINT_OBS(x, y, z) : PAINT_BACK(x, y, z);
        } else if (dTop === 0 && hash2i(x, z, 8563) > 0.84) {
          // Sharp cold fracture glint facets across the scree
          col = pick(PAL.obsidianGlint, hash3i(x, y, z, 8573));
        } else if (dTop <= 1 && hash2i(x, z, 8581) > 0.34) {
          col = pick(PAL.obsidian, hash3i(x, y, z, 8597));
        } else {
          col = pick(PAL.ashGravel, hash3i(x, y, z, 8599));
        }
        setV(x, y, z, col, 'basalt');
      }
    }
  }

  // 2. Jagged glassy obsidian blade spires along the back ridge
  const spires = [
    [CX - 16, 42, 16, CX - 14, 66, 20, 4.2],
    [CX - 2, 46, 14, CX + 2, 69, 18, 4.8],
    [CX + 14, 40, 16, CX + 17, 62, 21, 3.8],
  ];
  for (let i = 0; i < spires.length; i++) {
    const [x0, y0, z0, x1, y1, z1, r] = spires[i];
    strand(g, [[x0, y0, z0], [x1, y1, z1]], PAL.obsidian[i % PAL.obsidian.length], r, 'basalt');
    strand(g, [[x0 + 2, y0 + 4, z0 + 1], [x1 + 1, y1 - 3, z1 + 1]], PAL.obsidianGlint[i % PAL.obsidianGlint.length], 1.1, 'basalt');
  }

  // 3. Scattered angular obsidian slabs & knapping-grade blanks near the toe
  const slabs = [
    [CX - 18, 8, CZ + 22, 4.5],
    [CX - 4, 10, CZ + 18, 5.2],
    [CX + 12, 7, CZ + 26, 4.2],
    [CX + 2, 14, CZ + 10, 4.6],
    [CX - 12, 16, CZ + 6, 3.9],
  ];
  for (let i = 0; i < slabs.length; i++) {
    const [sx, sy, sz, sr] = slabs[i];
    const h = Math.round(sr * 1.1);
    for (let dx = -Math.ceil(sr); dx <= Math.ceil(sr); dx++) {
      for (let dz = -Math.ceil(sr); dz <= Math.ceil(sr); dz++) {
        if (Math.abs(dx) * 0.8 + Math.abs(dz) > sr * 1.15) continue;
        for (let dy = -2; dy <= h; dy++) {
          const isGlint = dy === h && dx < 0;
          setV(
            sx + dx,
            sy + dy,
            sz + dz,
            isGlint ? PAL.obsidianGlint[i % PAL.obsidianGlint.length] : PAINT_OBS(sx + dx, sy + dy, sz + dz),
            'basalt'
          );
        }
      }
    }
  }

  return g;
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const g = buildVoxelGrid();
  return finish(id, g, ctx, {
    entryId,
    itemId: ITEM_ID,
    voxelSize: VOXEL_SIZE,
    groundOffsetY: 0,
    tags: Object.freeze(['W-DRY', 'biome_landmark', 'biome_wonder', 'obsidian_scree']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
