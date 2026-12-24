import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_faceless_moss_statues';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 88;
const H = 68;
const D = 88;
const CX = 44;
const CZ = 44;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 9403) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9413) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const PAL = Object.freeze({
  earth: [0x3d352a, 0x4b4133],
  moss: [0x476b37, 0x598245, 0x3b592d],
  limestone: [0x9e9d95, 0x8a8981, 0xb0afa6],
  whiteFace: [0xe6e4dc, 0xd9d7ce],
  flowerPetal: [0xf2f0e8, 0xe8e6dc],
  flowerStem: [0x597d42, 0x4a6936],
});

const PAINT_LIME = paint('ashlar', PAL.limestone[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_faceless_altar_clue',
    kind: 'clue',
    label: 'Inspect the fresh white wildflowers placed before the four faceless kneeling statues',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 34), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 16, CZ + 10), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 38), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'faceless_statues_altar_clue',
      kind: 'clue',
      socket: 'sock_faceless_altar_clue',
      at: localNominal(CX, 16, CZ + 10),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.017,
  mistLayerHeightM: 0.6,
  sprayIntensity: 0.0,
  windDriftMps: 0.6,
  ambientWarmth: 0.46,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'moss') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. Sunken mossy stone glade ring grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const r = Math.hypot(x - CX, z - CZ);
      if (r > 39) continue;
      const topY = r < 14 ? 3 : r < 24 ? 5 : 7 + (hash2i(x, z, 9421) > 0.6 ? 1 : 0);
      for (let y = 0; y <= topY; y++) {
        const isMoss = y === topY && hash2i(x, z, 9431) > 0.34;
        setV(
          x,
          y,
          z,
          isMoss ? pick(PAL.moss, hash3i(x, y, z, 9433)) : y === topY ? PAINT_LIME(x, y, z) : pick(PAL.earth, hash3i(x, y, z, 9437)),
          'moss'
        );
      }
    }
  }

  // 2. Central low carved stone altar table with fresh white wildflowers
  for (let x = CX - 8; x <= CX + 8; x++) {
    for (let z = CZ - 8; z <= CZ + 8; z++) {
      const d = Math.hypot(x - CX, z - CZ);
      if (d > 8.5) continue;
      const topY = d > 6.5 ? 14 : 15;
      for (let y = 4; y <= topY; y++) {
        const isPedestal = y < 12 && d > 5.2;
        if (isPedestal) continue;
        setV(x, y, z, PAINT_LIME(x, y, z), 'moss');
      }
    }
  }
  const blooms = [
    [CX - 2, CZ - 1],
    [CX + 2, CZ + 1],
    [CX, CZ + 2],
    [CX - 1, CZ - 2],
    [CX + 3, CZ - 1],
  ];
  for (const [fx, fz] of blooms) {
    strand(g, [[fx, 16, fz], [fx, 19, fz]], PAL.flowerStem[0], 0.5, 'leaf');
    setV(fx, 20, fz, PAL.flowerPetal[0], 'leaf');
    setV(fx + 1, 20, fz, PAL.flowerPetal[1], 'leaf');
    setV(fx - 1, 20, fz, PAL.flowerPetal[1], 'leaf');
    setV(fx, 20, fz + 1, PAL.flowerPetal[1], 'leaf');
    setV(fx, 20, fz - 1, PAL.flowerPetal[1], 'leaf');
  }

  // 3. Four inward-facing kneeling moss-draped statues with flat chiselled white faces
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [dxDir, dzDir] of dirs) {
    const sx = CX + dxDir * 24;
    const sz = CZ + dzDir * 24;
    const fx = -dxDir;
    const fz = -dzDir;

    // Pedestal base
    for (let ox = -6; ox <= 6; ox++) {
      for (let oz = -6; oz <= 6; oz++) {
        if (Math.abs(ox) + Math.abs(oz) > 9) continue;
        for (let y = 5; y <= 9; y++) {
          setV(sx + ox, y, sz + oz, PAINT_LIME(sx + ox, y, sz + oz), 'moss');
        }
      }
    }

    // Kneeling lower body & draped stone cloak
    for (let y = 10; y <= 38; y++) {
      const t = (y - 10) / 28;
      const shoulderFlare = y >= 32 ? Math.sin(((y - 32) / 6) * Math.PI) * 0.9 : 0;
      const rad = 5.8 - t * 1.1 + shoulderFlare;
      for (let ox = -6; ox <= 6; ox++) {
        for (let oz = -6; oz <= 6; oz++) {
          if (Math.hypot(ox, oz) > rad) continue;
          const isMoss = y > 24 && hash3i(sx + ox, y, sz + oz, 9439) > 0.56;
          setV(
            sx + ox,
            y,
            sz + oz,
            isMoss ? pick(PAL.moss, hash3i(sx + ox, y, sz + oz, 9461)) : PAINT_LIME(sx + ox, y, sz + oz),
            'moss'
          );
        }
      }
    }

    // Thick sculpted stone neck column & draped cowl collar (>= 6v wide) anchoring head solidly to shoulders
    for (let y = 34; y <= 43; y++) {
      const neckR = y <= 39 ? 3.8 : 3.2;
      for (let ox = -4; ox <= 4; ox++) {
        for (let oz = -4; oz <= 4; oz++) {
          if (Math.hypot(ox, oz) > neckR) continue;
          const isMoss = y <= 37 && hash3i(sx + ox, y, sz + oz, 9451) > 0.6;
          setV(
            sx + ox,
            y,
            sz + oz,
            isMoss ? pick(PAL.moss, hash3i(sx + ox, y, sz + oz, 9457)) : PAINT_LIME(sx + ox, y, sz + oz),
            'moss'
          );
        }
      }
    }

    // Head with cleanly chiselled flat pale-white faceless plane facing inward toward altar
    const hy0 = 39;
    const hy1 = 52;
    for (let y = hy0; y <= hy1; y++) {
      for (let ox = -4; ox <= 4; ox++) {
        for (let oz = -4; oz <= 4; oz++) {
          const dist = Math.hypot(ox / 4.2, (y - 45.5) / 6.5, oz / 4.2);
          if (dist > 1.0) continue;
          const forwardDot = ox * fx + oz * fz;
          // Slice flat plane on the inward-facing side
          if (forwardDot > 2.2) continue;
          const isFlatFace = forwardDot >= 1.2 && Math.abs(ox * fz - oz * fx) <= 3.0;
          const isCrownMoss = y >= 50 && !isFlatFace && hash3i(sx + ox, y, sz + oz, 9463) > 0.4;
          const col = isFlatFace
            ? pick(PAL.whiteFace, hash3i(sx + ox, y, sz + oz, 9467))
            : isCrownMoss
              ? pick(PAL.moss, hash3i(sx + ox, y, sz + oz, 9473))
              : PAINT_LIME(sx + ox, y, sz + oz);
          setV(sx + ox, y, sz + oz, col, 'moss');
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
    tags: Object.freeze(['W-DRY', 'clue_site', 'biome_wonder', 'folk_taboo_shrine']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
