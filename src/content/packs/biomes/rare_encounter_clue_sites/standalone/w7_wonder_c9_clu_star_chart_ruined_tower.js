import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_star_chart_ruined_tower';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 84;
const H = 96;
const D = 84;
const CX = 42;
const CZ = 42;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 9511) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9521) {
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
  stone: [0xa6a39a, 0x918e85, 0xb8b5ab],
  rubble: [0x78756e, 0x63615b],
  oak: [0x6e4e32, 0x593e27, 0x825d3d],
  brass: [0xc49c45, 0x9e7a2f, 0xdcb459],
  chartBlue: [0x263866, 0x1d2b4f],
  chartGold: [0xe8c45f, 0xffdc7d],
  waxRed: [0x9e2a2b, 0x7d1e1f],
  parchment: [0xe6dbc3, 0xd6c9ae],
  moss: [0x4c6e3b, 0x3f5c30],
});

const PAINT_STONE = paint('ashlar', PAL.stone[0]);
const PAINT_OAK = paint('timber', PAL.oak[0]);
const PAINT_BRASS = paint('metal', PAL.brass[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'star_chart_celestial_alignment',
  label: 'Event-gated faint constellation glow across the indigo star chart during astral alignment',
  emitterLocal: localVec(CX - 6, 46, CZ + 6),
  radiusM: 4.8,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_star_chart_clue',
    kind: 'clue',
    label: 'Read the gold-lined indigo star chart and unsealed letter on the oak deck table',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 34), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX - 6, 42, CZ + 10), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 38), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'star_chart_table_clue',
      kind: 'clue',
      socket: 'sock_star_chart_clue',
      at: localNominal(CX - 6, 42, CZ + 10),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.011,
  mistLayerHeightM: 0.3,
  sprayIntensity: 0.0,
  windDriftMps: 2.1,
  ambientWarmth: 0.42,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'stone') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. Octagonal pale-grey ashlar ruined watchtower base grounded at y = 0
  for (let x = 8; x < W - 8; x++) {
    for (let z = 8; z < D - 8; z++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - CZ);
      const oct = Math.max(dx, dz, (dx + dz) * 0.72);
      if (oct > 26) continue;

      // Grounded plinth slab
      for (let y = 0; y <= 6; y++) {
        const isMoss = y === 6 && oct > 22 && hash2i(x, z, 9533) > 0.55;
        setV(x, y, z, isMoss ? pick(PAL.moss, hash3i(x, y, z, 9539)) : PAINT_STONE(x, y, z), 'moss');
      }

      // Hollow octagonal tower wall, half-collapsed on the south-west side
      if (oct >= 19 && oct <= 24) {
        const ang = Math.atan2(z - CZ, x - CX);
        const isCollapsedFront = z > CZ + 8 && x < CX + 10;
        const maxWallH = isCollapsedFront
          ? 24 + Math.round(hash2i(x, z, 9547) * 14)
          : 52 + Math.round(Math.sin(ang * 3 + 0.8) * 12 + hash2i(x, z, 9551) * 6);
        for (let y = 7; y <= Math.min(H - 6, maxWallH); y++) {
          setV(x, y, z, PAINT_STONE(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Oak observation deck floor at y = 34..36
  for (let x = CX - 20; x <= CX + 20; x++) {
    for (let z = CZ - 20; z <= CZ + 20; z++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - CZ);
      if (Math.max(dx, dz, (dx + dz) * 0.72) > 19.5) continue;
      for (let y = 34; y <= 36; y++) {
        setV(x, y, z, PAINT_OAK(x, y, z), 'wood');
      }
    }
  }

  // 3. Fallen rubble piles around the collapsed south edge
  const piles = [
    [CX - 14, CZ + 26, 5],
    [CX + 2, CZ + 29, 4],
    [CX - 22, CZ + 18, 4],
  ];
  for (const [px, pz, pr] of piles) {
    for (let dx = -pr; dx <= pr; dx++) {
      for (let dz = -pr; dz <= pr; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > pr) continue;
        const h = Math.max(1, Math.round((pr - d) * 1.4 + hash2i(px + dx, pz + dz, 9587) * 2));
        for (let y = 1; y <= h; y++) {
          setV(px + dx, y, pz + dz, pick(PAL.rubble, hash3i(px + dx, y, pz + dz, 9601)), 'stone');
        }
      }
    }
  }

  // 4. Heavy oak chart table on the west half of the deck
  const tx = CX - 6;
  const tz = CZ + 4;
  for (let dx = -7; dx <= 7; dx++) {
    for (let dz = -5; dz <= 5; dz++) {
      setV(tx + dx, 44, tz + dz, PAINT_OAK(tx + dx, 44, tz + dz), 'wood');
      setV(tx + dx, 43, tz + dz, PAINT_OAK(tx + dx, 43, tz + dz), 'wood');
    }
  }
  for (const lx of [-6, 6]) {
    for (const lz of [-4, 4]) {
      for (let y = 37; y <= 42; y++) {
        setV(tx + lx, y, tz + lz, PAINT_OAK(tx + lx, y, tz + lz), 'wood');
      }
    }
  }

  // Indigo star chart with gold constellation lines & paperweights
  for (let dx = -5; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      const isStar =
        (dx === -3 && dz === -2) ||
        (dx === -1 && dz === 0) ||
        (dx === 1 && dz === -1) ||
        (dx === 2 && dz === 2);
      const isLine = Math.abs(dx - dz) === 1 && dx >= -3 && dx <= 2;
      const col = isStar
        ? PAL.chartGold[1]
        : isLine && hash2i(tx + dx, tz + dz, 9613) > 0.35
          ? PAL.chartGold[0]
          : pick(PAL.chartBlue, hash2i(tx + dx, tz + dz, 9619));
      setV(tx + dx, 45, tz + dz, col, isStar ? 'emissive_glass' : 'stone');
    }
  }
  // Paperweight stones + unsealed crimson wax letter
  setV(tx - 5, 46, tz - 3, PAL.rubble[0], 'stone');
  setV(tx + 3, 46, tz - 3, PAL.rubble[0], 'stone');
  for (let dx = 4; dx <= 6; dx++) {
    for (let dz = 0; dz <= 3; dz++) {
      setV(tx + dx, 45, tz + dz, PAL.parchment[0], 'stone');
    }
  }
  setV(tx + 5, 46, tz + 1, PAL.waxRed[0], 'stone');

  // 5. Brass spyglass on tripod aimed northeast (+X, -Z, +Y)
  const sx = CX + 9;
  const sz = CZ - 4;
  strand(g, [[sx, 54, sz], [sx - 5, 37, sz + 5]], PAL.oak[1], 0.8, 'wood');
  strand(g, [[sx, 54, sz], [sx + 5, 37, sz + 4]], PAL.oak[1], 0.8, 'wood');
  strand(g, [[sx, 54, sz], [sx, 37, sz - 6]], PAL.oak[1], 0.8, 'wood');
  strand(g, [[sx - 4, 53, sz + 4], [sx + 10, 68, sz - 10]], PAL.brass[0], 1.6, 'metal');
  strand(g, [[sx + 8, 66, sz - 8], [sx + 11, 69, sz - 11]], PAL.brass[2], 2.0, 'metal');
  setV(sx, 55, sz, PAINT_BRASS(sx, 55, sz), 'metal');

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
    tags: Object.freeze(['W-DRY', 'W-ANOM', 'clue_site', 'biome_wonder', 'artisan_hermit']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
    anomalyOverrideSpec,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
