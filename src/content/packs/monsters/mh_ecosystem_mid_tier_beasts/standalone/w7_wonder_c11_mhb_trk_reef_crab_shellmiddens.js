import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mhb_trk_reef_crab_shellmiddens';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 74;
const H = 44;
const D = 70;
const CX = 37;
const CZ = 35;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 5107) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9181) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 5107) {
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

function fbm2(x, z, seed = 5107) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.11 + 6.4, z * 2.11 - 7.8, seed + 19) * 0.28 +
    valueNoise2(x * 4.09 - 4.1, z * 4.09 + 13.3, seed + 41) * 0.16
  );
}

const PAL = {
  sandDamp: [0xb4a485, 0xa89879, 0x9c8c6e],
  coralBank: [0xd6cab5, 0xcabca5],
  shellCream: [0xebe1ce, 0xded2bd],
  shellOyster: [0xb7b4a8, 0xa5a296],
  crabRed: [0xb5533e, 0xa14634, 0xc96952],
  kelpDark: [0x465c3b, 0x3b4f31],
};

const PAINT_SAND = paint('plaster', PAL.sandDamp[0]);
const PAINT_CRAB = paint('scale', PAL.crabRed[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'reef_crab_tidal_pocket',
    kind: 'pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 680,
    bedY: localY(2),
    lipY: localY(8),
    center: localVec(CX + 5, 5, CZ + 6),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "reef_crab_tidal_seep",
    kind: "seep",
    fluidKind: "water",
    targetContainerId: "reef_crab_tidal_pocket",
    position: Object.freeze([0.25, 0.15, 0.3]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.58,
    aeratedCore: true,
    flowVelocityMps: 0.65,
    causticDepthAbsorption: 0.46,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0.25, 0.15, 0.3]), radiusM: 0.48 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_crab_midden_water',
    kind: 'water',
    label: 'Inspect tidal water pocket nestled beside the shell midden',
    approachLocal: Object.freeze({ position: localVec(CX + 18, 2, CZ + 24), yaw: Math.PI * 1.15 }),
    contactLocal: Object.freeze({ position: localVec(CX + 10, 8, CZ + 14), yaw: Math.PI * 1.15 }),
    exitLocal: Object.freeze({ position: localVec(CX + 20, 2, CZ + 26), yaw: Math.PI * 0.15 }),
  }),
  Object.freeze({
    id: 'sock_crab_midden_clue',
    kind: 'clue',
    label: 'Track cracked carapace fragments and reef crab claw marks',
    approachLocal: Object.freeze({ position: localVec(CX - 20, 2, CZ + 18), yaw: Math.PI * 0.78 }),
    contactLocal: Object.freeze({ position: localVec(CX - 10, 10, CZ + 4), yaw: Math.PI * 0.78 }),
    exitLocal: Object.freeze({ position: localVec(CX - 22, 2, CZ + 20), yaw: -Math.PI * 0.22 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'crab_midden_water_port',
      kind: 'water',
      socket: 'sock_crab_midden_water',
      at: localNominal(CX + 10, 8, CZ + 14),
    }),
    Object.freeze({
      id: 'crab_midden_carapace_clue',
      kind: 'clue',
      socket: 'sock_crab_midden_clue',
      at: localNominal(CX - 10, 10, CZ + 4),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.011,
  mistLayerHeightM: 0.55,
  sprayIntensity: 0.12,
  windDriftMps: 2.8,
  ambientWarmth: 0.65,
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

  // 1. Coastal coral-sand base with a 100% DRY hollow tidal pocket depression
  for (let x = 3; x < W - 3; x++) {
    for (let z = 3; z < D - 3; z++) {
      const dist = Math.hypot((x - CX) / 31, (z - CZ) / 29);
      const n = fbm2(x * 0.095, z * 0.095, 2203);
      if (dist > 0.94 + (n - 0.5) * 0.22) continue;

      const pocketDist = Math.hypot((x - (CX + 5)) / 10.5, (z - (CZ + 6)) / 9.5);
      const isPocket = pocketDist <= 0.95;
      const moundDist = Math.hypot((x - (CX - 10)) / 17.0, (z - (CZ - 7)) / 15.0);
      const moundAdd = moundDist < 1.0 ? Math.pow(1 - moundDist, 1.35) * 14.0 : 0;
      const hTop = isPocket
        ? 2
        : Math.max(2, Math.round(7.5 - Math.max(0, dist - 0.45) * 10 + moundAdd + (n - 0.5) * 2.2));

      for (let y = 0; y <= hTop; y++) {
        const hn = hash3i(x, y, z, 3301);
        let col;
        let mat = 'sand';
        if (moundDist < 0.85 && y >= hTop - 3) {
          col = hn > 0.65 ? pick(PAL.shellOyster, hn) : hn > 0.3 ? pick(PAL.shellCream, hn) : pick(PAL.coralBank, hn);
          mat = 'stone';
        } else if (isPocket) {
          col = pick(PAL.sandDamp, hn);
        } else {
          col = hn > 0.82 ? pick(PAL.kelpDark, hn) : PAINT_SAND(x, y, z);
          if (hn > 0.82) mat = 'foliage';
        }
        setV(x, y, z, col, mat);
      }
    }
  }

  // 2. Discarded giant reef crab carapace halves and curved pincer shells on the midden slope
  const carapaces = [
    [CX - 10, 18, CZ - 6, 7.2, 3.8, 5.6],
    [CX - 17, 13, CZ + 4, 5.4, 2.8, 4.4],
    [CX + 1, 14, CZ - 11, 5.0, 2.6, 4.2],
  ];
  for (let i = 0; i < carapaces.length; i++) {
    const [ox, oy, oz, rx, ry, rz] = carapaces[i];
    for (let dx = -Math.ceil(rx + 1); dx <= Math.ceil(rx + 1); dx++) {
      for (let dy = 0; dy <= Math.ceil(ry + 1); dy++) {
        for (let dz = -Math.ceil(rz + 1); dz <= Math.ceil(rz + 1); dz++) {
          const d = Math.hypot(dx / rx, dy / ry, dz / rz);
          if (d <= 0.96 && d >= 0.62) {
            const vx = Math.round(ox + dx);
            const vy = Math.round(oy + dy);
            const vz = Math.round(oz + dz);
            setV(vx, vy, vz, PAINT_CRAB(vx, vy, vz), 'scale');
          }
        }
      }
    }
  }

  // 3. Large scattered oyster/clam shell discs around the rim of the tidal pocket
  const shells = [
    [CX - 4, 8, CZ + 14, 3.2],
    [CX + 16, 8, CZ + 11, 3.0],
    [CX + 17, 8, CZ - 2, 2.8],
    [CX - 1, 8, CZ - 1, 2.6],
  ];
  for (const [sx, sy, sz, sr] of shells) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= sr) {
          setV(sx + dx, sy + (d < sr * 0.5 ? 1 : 0), sz + dz, pick(PAL.shellCream, hash2i(sx + dx, sz + dz, 77)), 'sand');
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
    tags: Object.freeze(['W-HYD', 'monster_track', 'coastal', 'biome_wonder']),
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
