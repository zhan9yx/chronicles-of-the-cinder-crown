import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_pi_island_sunken_navigator_monolith_atoll';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 76;
const H = 88;
const D = 76;
const CX = 38;
const CZ = 38;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 4129) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 8231) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 4129) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return (a + (b - a) * ux) + ((c - a) + (a - b - c + d) * ux) * uz;
}

function fbm2(x, z, seed = 4129) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.11 + 6.8, z * 2.11 - 4.9, seed + 19) * 0.28 +
    valueNoise2(x * 4.09 - 3.2, z * 4.09 + 11.4, seed + 41) * 0.16
  );
}

const PAL = {
  atollSand: [0xe0d5bd, 0xd4c7ad, 0xc7b99e],
  coralLimestone: [0x9c988c, 0x8d897e],
  monolithBasalt: [0x3d434a, 0x484f57, 0x33383e],
  compassGlyph: [0x6fd4c8, 0x5abfb3],
  moss: [0x587644, 0x496437],
  shellTrim: [0xe6dfd0, 0xd9d1c0],
};

const PAINT_MONO = paint('ashlar', PAL.monolithBasalt[0]);
const PAINT_SAND = paint('plaster', PAL.atollSand[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_navigator_monolith_clue',
    kind: 'clue',
    label: 'Read engraved pelagic star-compass glyphs on the tilted monolith',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 24), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 16, CZ + 10), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 26), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'navigator_monolith_glyph_clue',
      kind: 'clue',
      socket: 'sock_navigator_monolith_clue',
      at: localNominal(CX, 16, CZ + 10),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.01,
  mistLayerHeightM: 0.6,
  sprayIntensity: 0.08,
  windDriftMps: 2.7,
  ambientWarmth: 0.68,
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

  // 1. Ringed dry coral-sand atoll terrace grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dist = Math.hypot((x - CX) / 31, (z - CZ) / 31);
      const n = fbm2(x * 0.09, z * 0.09, 1307);
      if (dist > 0.94 + (n - 0.5) * 0.22) continue;
      const hTop = Math.max(1, Math.round(1.0 + Math.pow(Math.max(0, 1 - dist), 1.25) * 11.0 + (n - 0.5) * 2.0));
      for (let y = 0; y <= hTop; y++) {
        const hn = hash3i(x, y, z, 211);
        const col = dist < 0.45 && y <= 5 ? pick(PAL.coralLimestone, hn) : PAINT_SAND(x, y, z);
        setV(x, y, z, col, 'stone');
      }
      if (dist > 0.35 && dist < 0.55 && hash2i(x, z, 409) > 0.93) {
        setV(x, hTop + 1, z, pick(PAL.moss, 0.5), 'moss');
      }
    }
  }

  // 2. Central tilted navigator basalt monolith engraved with sea-teal compass glyphs
  for (let y = 8; y <= 76; y++) {
    const t = (y - 8) / 68;
    const tiltX = t * 6.5;
    const rx = (6.8 * (1 - t * 0.34));
    const rz = (4.6 * (1 - t * 0.36));
    for (let dx = -Math.ceil(rx + 1); dx <= Math.ceil(rx + 1); dx++) {
      for (let dz = -Math.ceil(rz + 1); dz <= Math.ceil(rz + 1); dz++) {
        if (Math.abs(dx) > rx || Math.abs(dz) > rz) continue;
        // Pointed pyramidal apex
        if (t > 0.88 && (Math.abs(dx) + Math.abs(dz)) > (1 - t) * 58) continue;
        const vx = Math.round(CX + tiltX + dx);
        const vz = Math.round(CZ + dz);
        const isFrontFace = Math.abs(dz - Math.floor(rz)) <= 0;
        const isGlyphBand = (y > 24 && y < 60) && (Math.abs(dx) <= 1 || ((y - 24) % 9 === 0 && Math.abs(dx) <= 3));
        const isMoss = t < 0.25 && hash3i(vx, y, vz, 733) > 0.72;
        if (isFrontFace && isGlyphBand) {
          setV(vx, y, vz, PAL.compassGlyph[0], 'emissive_glass');
        } else if (isMoss) {
          setV(vx, y, vz, pick(PAL.moss, hash3i(vx, y, vz, 739)), 'moss');
        } else {
          setV(vx, y, vz, PAINT_MONO(vx, y, vz), 'stone');
        }
      }
    }
  }

  // 3. Cardinal compass waystone ring around the monolith plinth
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const sx = Math.round(CX + Math.cos(ang) * 18);
    const sz = Math.round(CZ + Math.sin(ang) * 18);
    const sh = (i & 1) === 0 ? 18 : 13;
    for (let y = 4; y <= sh; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          setV(sx + dx, y, sz + dz, y === sh ? pick(PAL.shellTrim, hash2i(sx, sz, i)) : pick(PAL.coralLimestone, hash3i(sx + dx, y, sz + dz, 55)), 'sand');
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
    tags: Object.freeze(['W-DRY', 'culture', 'pelagic', 'biome_wonder']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
