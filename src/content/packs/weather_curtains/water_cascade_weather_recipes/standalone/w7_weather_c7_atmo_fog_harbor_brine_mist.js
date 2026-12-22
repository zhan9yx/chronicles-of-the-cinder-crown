import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_fog_harbor_brine_mist';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 76;
const H = 72;
const D = 76;
const CX = 38;
const CZ = 38;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 2309) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 2311) {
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
  pierStone: [0x6c7278, 0x595f66, 0x80878e],
  saltCrust: [0xcad0d6, 0xb6bec4],
  oakBollard: [0x544434, 0x423528],
  ropeHemp: [0xb8a072, 0x9e875d],
  bronzeBell: [0x8f7742, 0x735e33],
});

const PAINT_PIER = paint('ashlar', PAL.pierStone[0]);
const PAINT_OAK = paint('timber', PAL.oakBollard[0]);
const PAINT_BELL = paint('metal', PAL.bronzeBell[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_harbor_bell_clue',
    kind: 'clue',
    label: 'Inspect the salt-crusted bronze fog bell on the harbor pier corner',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 28), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX + 8, 22, CZ + 8), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 32), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'harbor_brine_bell_clue_port',
      kind: 'clue',
      socket: 'sock_harbor_bell_clue',
      at: localNominal(CX + 8, 22, CZ + 8),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'harbor_brine_mist',
  weatherStateKey: 'harbor_brine_mist',
  seasonAffinity: 'spring',
  fogDensity: 0.032,
  mistLayerHeightM: 3.4,
  sprayIntensity: 0.58,
  windDriftMps: 3.4,
  ambientWarmth: 0.36,
  volumetricFog: Object.freeze({
    enabled: true,
    density: 0.032,
    albedo: 0xb3bec7,
    anisotropy: 0.4,
    lengthM: 52.0,
    ambientInject: 0.38,
    skyAffect: 0.72,
  }),
  gpuParticles3D: Object.freeze({
    enabled: true,
    amount: 1200,
    lifetimeS: 7.0,
    emissionShape: 'box',
    emissionBoxExtentsM: Object.freeze([14.0, 2.5, 14.0]),
    emissionOffsetY: 2.2,
    direction: Object.freeze([0.85, 0.05, 0.45]),
    spreadDeg: 22.0,
    initialVelocityMinMps: 1.4,
    initialVelocityMaxMps: 3.2,
    gravity: Object.freeze([0.1, -0.06, 0.05]),
    scaleM: Object.freeze([0.22, 0.14, 0.22]),
    colorTint: 0xd0dce3,
    alpha: 0.28,
    alignToVelocity: false,
  }),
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

  // 1. Dressed harbor-stone pier corner block grounded at y = 0
  for (let x = 14; x <= W - 14; x++) {
    for (let z = 14; z <= D - 14; z++) {
      for (let y = 0; y <= 10; y++) {
        const isSalt = y >= 9 && (x <= 18 || x >= W - 18 || z <= 18 || z >= D - 18) && hash3i(x, y, z, 2333) > 0.62;
        setV(x, y, z, isSalt ? pick(PAL.saltCrust, hash3i(x, y, z, 2339)) : PAINT_PIER(x, y, z), 'sand');
      }
    }
  }

  // 2. Heavy salt-crusted oak mooring bollard with coiled hemp hawser
  const bx = CX - 10;
  const bz = CZ + 8;
  for (let y = 11; y <= 26; y++) {
    const rad = y >= 24 ? 5.2 : 4.2;
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        if (Math.hypot(dx, dz) > rad) continue;
        setV(bx + dx, y, bz + dz, PAINT_OAK(bx + dx, y, bz + dz), 'wood');
      }
    }
  }
  // Coiled hemp hawser loops around the bollard waist
  for (let a = 0; a < 16; a++) {
    const ang0 = (a / 16) * Math.PI * 2;
    const ang1 = ((a + 1) / 16) * Math.PI * 2;
    strand(
      g,
      [
        [bx + Math.cos(ang0) * 5.2, 16, bz + Math.sin(ang0) * 5.2],
        [bx + Math.cos(ang1) * 5.2, 17, bz + Math.sin(ang1) * 5.2],
      ],
      PAL.ropeHemp[a % PAL.ropeHemp.length],
      1.1,
      'cloth'
    );
  }

  // 3. Harbor fog-bell timber post and hanging bronze warning bell
  const px = CX + 10;
  const pz = CZ - 8;
  for (let y = 11; y <= 58; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        setV(px + dx, y, pz + dz, PAINT_OAK(px + dx, y, pz + dz), 'wood');
      }
    }
  }
  strand(g, [[px, 52, pz], [px - 10, 52, pz + 4]], PAL.oakBollard[0], 1.5, 'wood');
  // Bronze bell suspended from cross-arm
  const bellX = px - 9;
  const bellZ = pz + 4;
  for (let y = 40; y <= 50; y++) {
    const t = (50 - y) / 10;
    const rad = 1.6 + t * 2.8;
    const b = Math.ceil(rad);
    for (let dx = -b; dx <= b; dx++) {
      for (let dz = -b; dz <= b; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rad || (y < 43 && d < rad - 1.2)) continue;
        setV(bellX + dx, y, bellZ + dz, PAINT_BELL(bellX + dx, y, bellZ + dz), 'metal');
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
    tags: Object.freeze(['WX-ATM', 'weather_recipe', 'harbor_brine_mist']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
