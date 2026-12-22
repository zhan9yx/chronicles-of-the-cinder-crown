import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_weather_steppe_golden_dandelion_gale';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 76;
const H = 80;
const D = 76;
const CX = 38;
const CZ = 38;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 1301) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 1307) {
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
  steppeSoil: [0x735b3d, 0x614c33, 0x856a47],
  goldenGrass: [0xb59c4a, 0xc9b059, 0x9c863c],
  cairnStone: [0x827c70, 0x6e695e, 0x948e81],
  timber: [0x59422c, 0x473422, 0x6b5036],
  brass: [0xc9a145, 0xa68232],
  pappus: [0xf2ebd4, 0xe8d9a3],
});

const PAINT_STONE = paint('ashlar', PAL.cairnStone[0]);
const PAINT_TIMBER = paint('timber', PAL.timber[0]);
const PAINT_BRASS = paint('metal', PAL.brass[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_steppe_cairn_clue',
    kind: 'clue',
    label: 'Read the steppe west-wind marker bells mounted on the golden-grass cairn',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 28), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 16, CZ + 10), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 32), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'steppe_wind_cairn_clue',
      kind: 'clue',
      socket: 'sock_steppe_cairn_clue',
      at: localNominal(CX, 16, CZ + 10),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'steppe_golden_dandelion_gale',
  weatherStateKey: 'steppe_golden_dandelion_gale',
  seasonAffinity: 'summer',
  fogDensity: 0.011,
  mistLayerHeightM: 1.2,
  sprayIntensity: 0.0,
  windDriftMps: 11.2,
  ambientWarmth: 0.78,
  volumetricFog: Object.freeze({
    enabled: true,
    density: 0.011,
    albedo: 0xe6cfa1,
    anisotropy: 0.45,
    lengthM: 80.0,
    ambientInject: 0.5,
    skyAffect: 0.6,
  }),
  gpuParticles3D: Object.freeze({
    enabled: true,
    amount: 1400,
    lifetimeS: 5.2,
    emissionShape: 'box',
    emissionBoxExtentsM: Object.freeze([14.0, 4.0, 14.0]),
    emissionOffsetY: 5.5,
    direction: Object.freeze([0.92, 0.14, 0.18]),
    spreadDeg: 18.0,
    initialVelocityMinMps: 4.5,
    initialVelocityMaxMps: 8.8,
    gravity: Object.freeze([1.8, -0.18, 0.25]),
    scaleM: Object.freeze([0.09, 0.09, 0.09]),
    colorTint: 0xf7ecd0,
    alpha: 0.85,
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

  // 1. Dry steppe earth mound & golden grass perimeter grounded at y = 0
  for (let x = 6; x < W - 6; x++) {
    for (let z = 6; z < D - 6; z++) {
      const r = Math.hypot(x - CX, z - CZ);
      if (r > 30) continue;
      const topY = Math.max(2, Math.round((1 - (r / 30) * (r / 30)) * 7 + hash2i(x, z, 1319) * 2.2));
      for (let y = 0; y <= topY; y++) {
        const isGrass = y === topY && r > 13 && hash2i(x, z, 1321) > 0.3;
        setV(
          x,
          y,
          z,
          isGrass ? pick(PAL.goldenGrass, hash3i(x, y, z, 1327)) : pick(PAL.steppeSoil, hash3i(x, y, z, 1361)),
          'leaf'
        );
      }
    }
  }

  // 2. Stacked stone wind-altar cairn in the center
  for (let y = 6; y <= 26; y++) {
    const t = (y - 6) / 20;
    const rad = Math.max(3.5, 11.5 * (1 - t * 0.65));
    const b = Math.ceil(rad);
    for (let dx = -b; dx <= b; dx++) {
      for (let dz = -b; dz <= b; dz++) {
        if (Math.hypot(dx, dz) > rad + (hash3i(CX + dx, y, CZ + dz, 1367) - 0.5) * 1.1) continue;
        setV(CX + dx, y, CZ + dz, PAINT_STONE(CX + dx, y, CZ + dz), 'stone');
      }
    }
  }

  // 3. Three tall carved timber wind-marker poles with brass chime cross-arms
  const poles = [
    [CX, CZ, 72],
    [CX - 11, CZ - 6, 56],
    [CX + 11, CZ - 5, 52],
  ];
  for (let i = 0; i < poles.length; i++) {
    const [px, pz, ph] = poles[i];
    for (let y = 6; y <= ph; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
          setV(px + dx, y, pz + dz, PAINT_TIMBER(px + dx, y, pz + dz), 'wood');
        }
      }
    }
    const armY = ph - 10;
    strand(g, [[px - 6, armY, pz], [px + 6, armY, pz]], PAL.brass[0], 0.85, 'metal');
    setV(px - 5, armY - 2, pz, PAINT_BRASS(px - 5, armY - 2, pz), 'metal');
    setV(px + 5, armY - 2, pz, PAINT_BRASS(px + 5, armY - 2, pz), 'metal');
    setV(px, ph + 1, pz, PAINT_BRASS(px, ph + 1, pz), 'metal');
  }

  // 4. Wind-bent dry golden grass & dandelion stem tufts anchored around the cairn
  const tufts = [
    [CX - 18, 5, CZ + 14],
    [CX + 18, 5, CZ + 12],
    [CX - 15, 5, CZ - 16],
    [CX + 16, 5, CZ - 14],
    [CX - 4, 6, CZ + 20],
  ];
  for (let i = 0; i < tufts.length; i++) {
    const [tx, ty, tz] = tufts[i];
    strand(g, [[tx, ty, tz], [tx + 3, ty + 6, tz + 1]], PAL.goldenGrass[i % PAL.goldenGrass.length], 0.7, 'leaf');
    setV(tx + 3, ty + 7, tz + 1, PAL.pappus[i % PAL.pappus.length], 'stone');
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
    tags: Object.freeze(['WX-ATM', 'weather_recipe', 'steppe_gale']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
