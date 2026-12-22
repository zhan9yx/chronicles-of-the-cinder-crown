import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_moss_stone_colossus';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 104;
const H = 76;
const D = 96;
const CX = 52;
const CZ = 48;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 8311) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 8317) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise2(x, z, scale, seed = 8329) {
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

function fbm2(x, z, baseScale, seed = 8329) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 41) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 97) * 0.16
  );
}

const PAL = Object.freeze({
  humus: [0x3d3024, 0x4b3b2c, 0x33271d],
  granite: [0x70726e, 0x80827d, 0x5c5e5a, 0x8e8f88],
  moss: [0x476b36, 0x557d40, 0x3a572c, 0x678f4e],
  flower: [0xd9cc66, 0xc98ea6, 0xe8e2d0],
  glyph: [0x4f564d, 0x9aa88c],
  root: [0x4a3826, 0x59442e],
});

const PAINT_GRANITE = paint('ashlar', PAL.granite[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_colossus_palm_clue',
    kind: 'clue',
    label: 'Inspect the carved waymarker sign inside the fallen colossus palm',
    approachLocal: Object.freeze({ position: localVec(CX + 18, 2, CZ + 34), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX + 20, 14, CZ + 18), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX + 18, 2, CZ + 38), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'colossus_palm_waymarker_clue',
      kind: 'clue',
      socket: 'sock_colossus_palm_clue',
      at: localNominal(CX + 20, 14, CZ + 18),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.016,
  mistLayerHeightM: 0.7,
  sprayIntensity: 0.0,
  windDriftMps: 0.7,
  ambientWarmth: 0.52,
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

  // 1. Forest humus mound base grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = (x - CX) / 44;
      const dz = (z - CZ) / 40;
      const r = Math.hypot(dx, dz);
      const n = fbm2(x, z, 14, 8353);
      if (r > 1.0 + (n - 0.5) * 0.22) continue;
      const topY = Math.max(2, Math.round((1 - r * r) * 10 + n * 4.5));
      for (let y = 0; y <= topY; y++) {
        const isTop = y === topY;
        const col = isTop && n > 0.44
          ? pick(PAL.moss, hash2i(x, z, 8363))
          : pick(PAL.humus, hash3i(x, y, z, 8369));
        setV(x, y, z, col, 'moss');
      }
    }
  }

  // Helper to paint granite with top-facing thick moss drapes & wildflowers
  const setStoneMoss = (x, y, z, forceMoss = false) => {
    const n = hash3i(x, y, z, 8377);
    if (forceMoss) {
      if (n > 0.94) {
        setV(x, y, z, pick(PAL.flower, hash3i(x, y, z, 8387)), 'leaf');
      } else {
        setV(x, y, z, pick(PAL.moss, n), 'moss');
      }
    } else {
      setV(x, y, z, n > 0.45 ? PAINT_GRANITE(x, y, z) : pick(PAL.granite, n), 'stone');
    }
  };

  // 2. Half-buried tilted torso & broad guardian shoulder pauldrons
  for (let x = CX - 26; x <= CX + 22; x++) {
    for (let z = CZ - 24; z <= CZ + 14; z++) {
      const lx = (x - (CX - 4)) / 24;
      const lz = (z - (CZ - 6)) / 18;
      const body = lx * lx + lz * lz;
      if (body > 1.05) continue;
      const tiltLift = Math.max(0, (CX + 18 - x) * 0.42);
      const topY = Math.min(H - 6, Math.round(14 + tiltLift + (1 - body) * 20));
      for (let y = 4; y <= topY; y++) {
        const dTop = topY - y;
        const onMoss = dTop <= 2 && hash2i(x, z, 8389) > 0.25;
        setStoneMoss(x, y, z, onMoss);
      }
    }
  }

  // Broad stepped left shoulder pauldron crest
  for (let x = CX - 30; x <= CX - 10; x++) {
    for (let z = CZ - 18; z <= CZ + 6; z++) {
      const dx = (x - (CX - 20)) / 10.5;
      const dz = (z - (CZ - 6)) / 12.5;
      const d = Math.hypot(dx, dz);
      if (d > 1.0) continue;
      const topY = Math.min(H - 4, Math.round(36 + (1 - d * d) * 18));
      for (let y = 20; y <= topY; y++) {
        setStoneMoss(x, y, z, topY - y <= 3 && hash2i(x, z, 8419) > 0.2);
      }
    }
  }

  // 3. Tilted ancient carved guardian helm/head with recessed visor brow slit
  const hx = CX - 8;
  const hz = CZ - 18;
  for (let x = hx - 12; x <= hx + 12; x++) {
    for (let y = 30; y <= 68; y++) {
      for (let z = hz - 12; z <= hz + 12; z++) {
        const nx = (x - hx) / 10.5;
        const ny = (y - 48) / 16.5;
        const nz = (z - hz) / 10.5;
        const dist = nx * nx + ny * ny + nz * nz;
        if (dist > 1.0) continue;
        // Deep horizontal visor slit facing +Z
        if (z > hz + 5 && y >= 47 && y <= 50 && Math.abs(x - hx) <= 7) continue;
        const topMoss = y >= 58 && hash2i(x, z, 8429) > 0.18;
        setStoneMoss(x, y, z, topMoss);
      }
    }
  }

  // 4. Extended stone forearm reaching forward into an upturned open palm
  strand(g, [[CX + 10, 24, CZ + 2], [CX + 18, 16, CZ + 10], [CX + 21, 10, CZ + 18]], PAL.granite[0], 5.0, 'stone');

  // Upturned palm dish holding a carved waymarker glyph stone
  const px = CX + 21;
  const pz = CZ + 20;
  for (let dx = -9; dx <= 9; dx++) {
    for (let dz = -8; dz <= 8; dz++) {
      const r = Math.hypot(dx / 9, dz / 8);
      if (r > 1.0) continue;
      const rim = r > 0.65 ? 3 : 0;
      for (let y = 6; y <= 11 + rim; y++) {
        setStoneMoss(px + dx, y, pz + dz, y === 11 + rim && hash2i(px + dx, pz + dz, 8431) > 0.65);
      }
    }
  }
  // Curved stone fingers along the front edge of the open palm
  for (let f = -2; f <= 2; f++) {
    const fx = px + f * 3.4;
    strand(g, [[fx, 11, pz + 5], [fx, 14, pz + 11], [fx, 17, pz + 13]], PAL.granite[1], 1.3, 'stone');
  }
  // Waymarker glyph stone resting inside the palm
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      for (let y = 12; y <= 16; y++) {
        const isRune = y === 14 && (dx === 0 || dz === 0);
        setV(px + dx, y, pz + dz, isRune ? PAL.glyph[1] : PAL.glyph[0], isRune ? 'emissive_glass' : 'emissive_lamp');
      }
    }
  }

  // Thick forest roots climbing over the buried flank
  strand(g, [[CX - 34, 6, CZ + 16], [CX - 22, 18, CZ + 10], [CX - 14, 28, CZ + 2]], PAL.root[0], 1.9, 'wood');
  strand(g, [[CX + 2, 5, CZ + 26], [CX + 6, 14, CZ + 16], [CX + 4, 22, CZ + 8]], PAL.root[1], 1.6, 'wood');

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
    tags: Object.freeze(['W-DRY', 'biome_landmark', 'biome_wonder', 'stone_colossus']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
