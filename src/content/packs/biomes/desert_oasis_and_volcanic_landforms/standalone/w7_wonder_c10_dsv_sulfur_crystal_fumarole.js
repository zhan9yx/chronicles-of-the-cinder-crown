import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_sulfur_crystal_fumarole';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 72;
const H = 68;
const D = 72;
const CX = 36;
const CZ = 36;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 3319) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 7727) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 3319) {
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

function fbm2(x, z, seed = 3319) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.11 + 6.3, z * 2.11 - 8.4, seed + 17) * 0.28 +
    valueNoise2(x * 4.07 - 4.2, z * 4.07 + 15.1, seed + 37) * 0.16
  );
}

const PAL = {
  scoriaDark: [0x2e2a2c, 0x383335, 0x252224],
  scoriaWarm: [0x4c403a, 0x574942, 0x3f342f],
  sulfurCrust: [0xcab93e, 0xb8a632],
  sulfurBright: [0xefe04a, 0xe4d23c, 0xf7ec68],
  emberCore: [0xc9421e, 0xe05d28, 0xa83217],
  ashRim: [0x7c7872, 0x6b6762],
};

const PAINT_SCORIA = paint('ashlar', PAL.scoriaDark[0]);
const PAINT_SULFUR = paint('glaze', PAL.sulfurBright[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'sulfurous_eruption_surge',
  label: 'Event-gated sulfurous steam surge and ember throat flare',
  emitterLocal: localVec(CX, 38, CZ),
  radiusM: 3.2,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_fumarole_rim_clue',
    kind: 'clue',
    label: 'Inspect needle-like yellow sulfur crystals around the fumarole rim',
    approachLocal: Object.freeze({ position: localVec(CX - 18, 2, CZ + 20), yaw: Math.PI * 0.78 }),
    contactLocal: Object.freeze({ position: localVec(CX - 10, 14, CZ + 10), yaw: Math.PI * 0.78 }),
    exitLocal: Object.freeze({ position: localVec(CX - 20, 2, CZ + 22), yaw: -Math.PI * 0.22 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'fumarole_sulfur_clue',
      kind: 'clue',
      socket: 'sock_fumarole_rim_clue',
      at: localNominal(CX - 10, 14, CZ + 10),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.018,
  mistLayerHeightM: 0.9,
  sprayIntensity: 0.0,
  windDriftMps: 2.1,
  ambientWarmth: 0.62,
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

  // 1. Conical volcanic scoria mound with hollow throat at center
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const n = fbm2(x * 0.1, z * 0.1, 4409);
      const outerR = 29 + (n - 0.5) * 6.5;
      if (dist > outerR) continue;

      const u = dist / outerR;
      const coneH = Math.round(35 * Math.pow(Math.max(0, 1 - u * 0.92), 1.25) + (n - 0.5) * 4.2);
      const throatR = 6.2 + (fbm2(x * 0.2, z * 0.2, 4421) - 0.5) * 1.4;

      for (let y = 0; y <= Math.max(1, coneH); y++) {
        if (dist < throatR && y > 6) continue;
        const hn = hash3i(x, y, z, 5101);
        let col;
        let mat = 'basalt';
        if (dist < throatR + 1.8 && y >= 6 && y <= 24) {
          col = pick(PAL.emberCore, hn);
          if (y <= 14 && dist < throatR + 0.9) mat = 'emissive_glass';
        } else if (y > coneH - 4 && dist < 15.5) {
          col = hn > 0.45 ? pick(PAL.sulfurCrust, hn) : pick(PAL.ashRim, hn);
        } else if (u < 0.55 && hn > 0.72) {
          col = pick(PAL.sulfurCrust, hn);
        } else if (hn > 0.62) {
          col = pick(PAL.scoriaWarm, hn);
        } else {
          col = PAINT_SCORIA(x, y, z);
        }
        setV(x, y, z, col, mat);
      }
    }
  }

  // 2. Acicular lemon-yellow sulfur crystal clusters crowning the vent rim
  const spires = 16;
  for (let i = 0; i < spires; i++) {
    const ang = (i / spires) * Math.PI * 2 + (hash2i(i, 7, 6007) - 0.5) * 0.22;
    const rad = 7.4 + hash2i(i, 13, 6011) * 4.6;
    const bx = CX + Math.cos(ang) * rad;
    const bz = CZ + Math.sin(ang) * rad;
    const by = 24 + Math.round((1 - rad / 14) * 9);
    const height = 7 + Math.round(hash2i(i, 23, 6029) * 11);
    const outLean = 1.6 + hash2i(i, 31, 6037) * 3.8;
    const tx = bx + Math.cos(ang) * outLean;
    const tz = bz + Math.sin(ang) * outLean;
    const ty = by + height;
    strand(g, [[bx, by, bz], [tx, ty, tz]], (vx, vy, vz) => (
      vy > by + height * 0.55 ? PAINT_SULFUR(vx, vy, vz) : pick(PAL.sulfurCrust, hash3i(vx, vy, vz, 77))
    ), 1.0, 'mineral');
    strand(g, [[tx, ty, tz], [tx + Math.cos(ang) * 0.8, ty + 3, tz + Math.sin(ang) * 0.8]], PAL.sulfurBright[2], 0, 'mineral');
  }

  // 3. Secondary miniature flank vents on SW and E slopes
  const flanks = [
    [CX - 14, 15, CZ + 9],
    [CX + 15, 14, CZ - 6],
  ];
  for (const [fx, fy, fz] of flanks) {
    for (let a = 0; a < 5; a++) {
      const ang = (a / 5) * Math.PI * 2;
      strand(g, [[fx, fy, fz], [fx + Math.cos(ang) * 2.5, fy + 6 + (a & 1) * 2, fz + Math.sin(ang) * 2.5]], PAL.sulfurBright[a & 1], 0.65, 'mineral');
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
    tags: Object.freeze(['W-DRY', 'W-ANOM', 'volcanic', 'biome_wonder']),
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
