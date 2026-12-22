import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_rust_banded_strata_wall';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 88;
const H = 76;
const D = 56;
const CX = 44;
const CZ = 26;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 2113) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 6211) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 2113) {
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

function fbm2(x, z, seed = 2113) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.09 + 9.4, z * 2.09 - 5.1, seed + 19) * 0.28 +
    valueNoise2(x * 4.13 - 3.7, z * 4.13 + 12.6, seed + 41) * 0.16
  );
}

const BANDS = [
  [0x4f3327, 0x452b20], // ironpan dark brown
  [0x9d432e, 0x8f3a27], // rust red
  [0x766c75, 0x696068], // mauve-grey shale
  [0xb85f36, 0xa8552f], // terracotta sandstone
  [0xc9924a, 0xbc8641], // ochre band
  [0xe0cfa9, 0xd4c29a], // cream caprock
];

const PAINT_IRON = paint('ashlar', BANDS[0][0]);
const PAINT_CAP = paint('ashlar', BANDS[5][0]);
const TALUS = [0x8b4d38, 0x7a4230, 0x9b684c, 0x6f5b52];

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_strata_wall_clue',
    kind: 'clue',
    label: 'Examine six-band iron-oxide sedimentary strata and buttress',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 22), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 14, CZ + 12), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 24), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'strata_wall_iron_clue',
      kind: 'clue',
      socket: 'sock_strata_wall_clue',
      at: localNominal(CX, 14, CZ + 12),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.008,
  mistLayerHeightM: 0.35,
  sprayIntensity: 0.0,
  windDriftMps: 2.6,
  ambientWarmth: 0.68,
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

  // 1. Reddish scree apron grounded at y = 0
  for (let x = 2; x < W - 2; x++) {
    for (let z = 4; z < D - 2; z++) {
      const dx = (x - CX) / 40;
      const dz = (z - (CZ + 4)) / 24;
      const dist = Math.hypot(dx, dz);
      const n = fbm2(x * 0.09, z * 0.09, 1013);
      if (dist > 0.96 + (n - 0.5) * 0.2) continue;
      const hTop = Math.max(1, Math.round(1.0 + Math.max(0, 1 - dist) * 5.0 + (n - 0.5) * 2.0));
      for (let y = 0; y <= hTop; y++) {
        setV(x, y, z, pick(TALUS, hash3i(x, y, z, 211)), 'basalt');
      }
    }
  }

  // 2. Six-band sedimentary cliff wall with projecting weathered front buttress
  for (let x = 6; x < W - 6; x++) {
    const u = (x - CX) / 36;
    const wallTop = Math.round(58 - u * u * 14 + (fbm2(x * 0.11, 1.7, 3001) - 0.5) * 8);
    const buttress = Math.exp(-Math.pow((x - (CX + 3)) / 9.5, 2)) * 9.5;
    for (let y = 1; y <= wallTop; y++) {
      const t = y / 60;
      const bandWarp = Math.sin(x * 0.09) * 2.4 + (fbm2(x * 0.06, 4.1, 3037) - 0.5) * 3.5;
      const bandIdx = Math.max(0, Math.min(5, Math.floor(((y + bandWarp) / wallTop) * 6)));
      const ledgeOut = (bandIdx === 2 ? -1.8 : bandIdx === 5 ? 1.8 : Math.sin(y * 0.55) * 0.85);
      const taperBack = Math.pow(t, 1.35) * 3.5;

      const zBack = Math.round(CZ - 13 + (fbm2(x * 0.08, y * 0.08, 4001) - 0.5) * 3.0);
      const zFront = Math.round(CZ + 5 + buttress * (1 - t * 0.25) + ledgeOut - taperBack + (fbm2(x * 0.14, y * 0.16, 4021) - 0.5) * 2.6);
      const xEdgeFade = Math.abs(u) > 0.85 ? (Math.abs(u) - 0.85) * 28 : 0;
      const effFront = Math.max(zBack + 3, zFront - Math.round(xEdgeFade));

      for (let z = Math.max(4, zBack); z <= Math.min(D - 4, effFront); z++) {
        const hn = hash3i(x, y, z, 5507);
        let col;
        if (bandIdx === 0) col = PAINT_IRON(x, y, z);
        else if (bandIdx === 5) col = PAINT_CAP(x, y, z);
        else col = pick(BANDS[bandIdx], hn);
        setV(x, y, z, col, 'basalt');
      }
    }
  }

  // 3. Fallen stratified talus blocks at the foot of the cliff
  const blocks = [
    [CX - 19, 3, CZ + 15, 4.5, 3.0, 3.6, 1],
    [CX + 16, 3, CZ + 16, 5.2, 3.4, 4.0, 3],
    [CX - 6, 3, CZ + 18, 3.6, 2.5, 3.2, 4],
  ];
  for (let i = 0; i < blocks.length; i++) {
    const [bx, by, bz, brx, bry, brz, bIdx] = blocks[i];
    for (let x = Math.floor(bx - brx); x <= Math.ceil(bx + brx); x++) {
      for (let z = Math.floor(bz - brz); z <= Math.ceil(bz + brz); z++) {
        for (let y = 1; y <= Math.ceil(by + bry); y++) {
          if (Math.hypot((x - bx) / brx, (y - by) / bry, (z - bz) / brz) <= 0.95) {
            setV(x, y, z, pick(BANDS[bIdx], hash3i(x, y, z, 911 + i)), 'metal');
          }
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
    tags: Object.freeze(['W-DRY', 'desert_volcanic', 'biome_wonder']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
