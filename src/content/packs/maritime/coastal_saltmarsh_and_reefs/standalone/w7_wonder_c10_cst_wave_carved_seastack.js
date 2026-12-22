import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_wave_carved_seastack';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 76;
const H = 96;
const D = 72;
const CX = 38;
const CZ = 36;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 4109) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 8821) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 4109) {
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

function fbm2(x, z, seed = 4109) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.07 + 13.1, z * 2.07 - 7.3, seed + 17) * 0.28 +
    valueNoise2(x * 4.13 - 5.4, z * 4.13 + 19.8, seed + 37) * 0.16
  );
}

const PAL = {
  sandDry: [0xdccaa5, 0xd4c09a, 0xc9b48d],
  sandDamp: [0x9f8f74, 0x948368, 0x89785d],
  rockDark: [0x595750, 0x4f4d47, 0x625e55],
  rockMid: [0x8b7e68, 0x80735e, 0x968871],
  rockWarm: [0xb49975, 0xa88c68, 0xc0a580],
  rockBuff: [0xcbb38e, 0xc1a883, 0xd5be9b],
  oyster: [0xb8b5aa, 0xa6a399, 0xc7c4b8],
  seaweed: [0x4c5f3d, 0x415334, 0x566b45],
  turf: [0x6e8544, 0x5f763a, 0x7c944e],
  turfDry: [0xa69d5c, 0x999051, 0xb2a967],
  nestTwig: [0x7a6042, 0x6c5338, 0x896e4f],
  feather: [0xedeae0, 0xe2dfd4],
  egg: [0xd8d2ba, 0xcfc7ac],
  coralPale: [0xded5c3, 0xd2c7b3],
};

const PAINT_TURF = paint('thatch', PAL.turf[0]);
const PAINT_TURF_DRY = paint('thatch', PAL.turfDry[0]);
const PAINT_ROCK_BUFF = paint('ashlar', PAL.rockBuff[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_seastack_undercut_clue',
    kind: 'clue',
    label: 'Inspect oyster-encrusted wave-undercut sandstone strata',
    approachLocal: Object.freeze({ position: localVec(CX - 22, 2, CZ + 22), yaw: Math.PI * 0.75 }),
    contactLocal: Object.freeze({ position: localVec(CX - 14, 12, CZ + 14), yaw: Math.PI * 0.75 }),
    exitLocal: Object.freeze({ position: localVec(CX - 24, 2, CZ + 24), yaw: -Math.PI * 0.25 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'seastack_strata_clue',
      kind: 'clue',
      socket: 'sock_seastack_undercut_clue',
      at: localNominal(CX - 14, 12, CZ + 14),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.011,
  mistLayerHeightM: 0.85,
  sprayIntensity: 0.14,
  windDriftMps: 3.1,
  ambientWarmth: 0.62,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'sand') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. Dry coastal shingle apron and talus plinth grounded at y = 0
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const dx = (x - CX) / 31;
      const dz = (z - CZ) / 28;
      const dist = Math.hypot(dx, dz);
      const n = fbm2(x * 0.09, z * 0.09, 1101);
      const edge = 0.92 + (n - 0.5) * 0.26;
      if (dist > edge) continue;
      const hBase = Math.max(1, Math.round((1 - dist / edge) * 6.5 + (n - 0.5) * 2.5));
      for (let y = 0; y <= hBase; y++) {
        const hn = hash3i(x, y, z, 211);
        const col = y <= 1 ? pick(PAL.sandDamp, hn) : pick(PAL.sandDry, hn);
        setV(x, y, z, col, 'sand');
      }
      if (dist > 0.56 && dist < 0.88 && hash2i(x, z, 773) > 0.94) {
        setV(x, hBase + 1, z, pick(PAL.coralPale, hash2i(x, z, 779)), 'coral');
      }
    }
  }

  // 2. Main wave-undercut sandstone sea stack
  for (let y = 2; y <= 82; y++) {
    const t = y / 82;
    const waistDip = Math.exp(-Math.pow((t - 0.29) / 0.14, 2)) * 0.44;
    const baseFlare = Math.exp(-Math.pow(t / 0.16, 2)) * 0.36;
    const crownFlare = Math.exp(-Math.pow((t - 0.72) / 0.19, 2)) * 0.30;
    const topTaper = t > 0.82 ? Math.pow((t - 0.82) / 0.18, 1.35) * 0.48 : 0;
    const driftX = Math.sin(t * 2.4 + 0.3) * 2.8 + t * 2.0;
    const driftZ = Math.cos(t * 1.9) * 1.8 - t * 1.2;

    const rx = 15.5 * (1 - waistDip + baseFlare + crownFlare - topTaper);
    const rz = 13.0 * (1 - waistDip * 0.92 + baseFlare + crownFlare - topTaper);

    const bandWave = Math.sin(y * 0.42) * 0.9 + Math.sin(y * 0.17) * 1.3;
    const minX = Math.max(2, Math.floor(CX + driftX - rx - 4));
    const maxX = Math.min(W - 3, Math.ceil(CX + driftX + rx + 4));
    const minZ = Math.max(2, Math.floor(CZ + driftZ - rz - 4));
    const maxZ = Math.min(D - 3, Math.ceil(CZ + driftZ + rz + 4));

    for (let x = minX; x <= maxX; x++) {
      for (let z = minZ; z <= maxZ; z++) {
        const dx = (x - (CX + driftX)) / Math.max(2.5, rx);
        const dz = (z - (CZ + driftZ)) / Math.max(2.5, rz);
        const ang = Math.atan2(dz, dx);
        const flute = fbm2(x * 0.14 + y * 0.04, z * 0.14 - y * 0.03, 5503);
        const strata = (fbm2(x * 0.06, y * 0.24, 6201) - 0.5) * 0.14;
        const seawardGouge = Math.max(0, Math.cos(ang - 2.35)) * Math.exp(-Math.pow((t - 0.27) / 0.11, 2)) * 0.28;
        const limit = 1.0 + (flute - 0.5) * 0.26 + strata - seawardGouge + bandWave * 0.018;
        const r = Math.hypot(dx, dz);
        if (r > limit) continue;

        const hn = hash3i(x, y, z, 3319);
        let col;
        if (y <= 13) {
          if (r > limit - 0.14 && hn > 0.58) {
            col = pick(PAL.oyster, hn);
          } else if (y <= 8 && r > limit - 0.12 && hn > 0.35) {
            col = pick(PAL.seaweed, hn);
          } else {
            col = pick(PAL.rockDark, hn);
          }
        } else if (y <= 34) {
          const band = fbm2(x * 0.07, y * 0.28, 7011);
          col = band < 0.38 ? pick(PAL.rockDark, hn) : pick(PAL.rockMid, hn);
          if (r > limit - 0.11 && y <= 20 && hn > 0.72) col = pick(PAL.oyster, hn);
        } else if (y <= 62) {
          const band = Math.sin(y * 0.34 + fbm2(x * 0.08, z * 0.08, 9123) * 3.0);
          col = band > 0.25 ? PAINT_ROCK_BUFF(x, y, z) : band > -0.35 ? pick(PAL.rockWarm, hn) : pick(PAL.rockMid, hn);
        } else {
          col = hn > 0.5 ? PAINT_ROCK_BUFF(x, y, z) : pick(PAL.rockWarm, hn);
        }
        setV(x, y, z, col, 'sand');
      }
    }
  }

  // 3. Fallen sandstone talus boulders around the undercut base
  const boulders = [
    [CX - 17, 3, CZ + 11, 5.2, 4.0, 4.6],
    [CX + 18, 3, CZ + 9, 4.8, 3.6, 4.2],
    [CX + 12, 3, CZ - 16, 5.5, 4.4, 4.8],
    [CX - 13, 3, CZ - 14, 4.1, 3.1, 3.8],
  ];
  for (let i = 0; i < boulders.length; i++) {
    const [bx, by, bz, brx, bry, brz] = boulders[i];
    for (let x = Math.floor(bx - brx - 1); x <= Math.ceil(bx + brx + 1); x++) {
      for (let z = Math.floor(bz - brz - 1); z <= Math.ceil(bz + brz + 1); z++) {
        for (let y = 1; y <= Math.ceil(by + bry + 1); y++) {
          const d = Math.hypot((x - bx) / brx, (y - by) / bry, (z - bz) / brz);
          const n = hash3i(x, y, z, 900 + i * 31);
          if (d <= 0.94 + (n - 0.5) * 0.24) {
            const col = y <= 5 ? pick(PAL.rockDark, n) : pick(PAL.rockMid, n);
            setV(x, y, z, col, 'sand');
          }
        }
      }
    }
  }

  // 4. Windswept grass cap on the upper stack plateau
  for (let x = 22; x < W - 20; x++) {
    for (let z = 18; z < D - 18; z++) {
      const dx = (x - (CX + 2.0)) / 10.5;
      const dz = (z - (CZ - 1.2)) / 9.0;
      const dist = Math.hypot(dx, dz);
      const n = fbm2(x * 0.14, z * 0.14, 4441);
      if (dist > 0.92 + (n - 0.5) * 0.25) continue;
      const capY = 81 + Math.round((1 - dist) * 2.6 + (n - 0.5) * 1.4);
      setV(x, capY, z, PAINT_TURF(x, capY, z), 'leaf');
      if (n > 0.54) {
        const bladeH = 2 + Math.floor(hash2i(x, z, 8111) * 5);
        const leanX = x + Math.round(bladeH * 0.55);
        strand(g, [[x, capY, z], [leanX, capY + bladeH, z]], (vx, vy, vz) => (
          vy > capY + bladeH * 0.6 ? PAINT_TURF_DRY(vx, vy, vz) : PAINT_TURF(vx, vy, vz)
        ), 0, 'leaf');
      }
    }
  }

  // 5. Gull nest ring with white feathers & speckled eggs on the upper plateau
  const nx = CX + 1;
  const nz = CZ - 1;
  const ny = 84;
  for (let a = 0; a < 24; a++) {
    const ang = (a / 24) * Math.PI * 2;
    const tx = nx + Math.cos(ang) * 3.1;
    const tz = nz + Math.sin(ang) * 2.8;
    const hn = hash2i(a, 19, 3001);
    setV(tx, ny, tz, hn > 0.72 ? pick(PAL.feather, hn) : pick(PAL.nestTwig, hn), 'sand');
    setV(tx, ny + 1, tz, hn > 0.62 ? pick(PAL.feather, hn) : pick(PAL.nestTwig, hn), 'sand');
  }
  setV(nx - 1, ny, nz, PAL.egg[0], 'sand');
  setV(nx + 1, ny, nz + 1, PAL.egg[1], 'sand');
  setV(nx, ny, nz - 1, PAL.egg[0], 'sand');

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
    tags: Object.freeze(['W-DRY', 'coastal', 'biome_wonder']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
