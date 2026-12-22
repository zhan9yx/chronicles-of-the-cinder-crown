import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_basalt_hex_column_cluster';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 78;
const H = 88;
const D = 78;
const CX = 39;
const CZ = 39;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 8317) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9421) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 8317) {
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

function fbm2(x, z, seed = 8317) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.13 + 7.2, z * 2.13 - 11.4, seed + 29) * 0.28 +
    valueNoise2(x * 4.09 - 6.1, z * 4.09 + 17.5, seed + 53) * 0.16
  );
}

const PAL = {
  scoriaDark: [0x2a2729, 0x322e31, 0x221f21],
  basaltCore: [0x3b3d44, 0x43464f, 0x33353b],
  basaltFace: [0x4c5059, 0x555963, 0x42454e],
  basaltEdge: [0x616672, 0x585d68],
  jointGroove: [0x26272c, 0x1f2024],
  fireMoss: [0xcf7b29, 0xb8661f, 0xe09438],
  emberLichen: [0xd95f24, 0xa84b1c],
};

const PAINT_BASALT = paint('ashlar', PAL.basaltCore[0]);
const PAINT_MOSS = paint('thatch', PAL.fireMoss[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

function hexDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax * 0.8660254 + az * 0.5, az);
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_basalt_cluster_clue',
    kind: 'clue',
    label: 'Examine stepped hexagonal cooling joints and orange fire-moss',
    approachLocal: Object.freeze({ position: localVec(CX - 20, 2, CZ + 22), yaw: Math.PI * 0.78 }),
    contactLocal: Object.freeze({ position: localVec(CX - 10, 12, CZ + 12), yaw: Math.PI * 0.78 }),
    exitLocal: Object.freeze({ position: localVec(CX - 22, 2, CZ + 24), yaw: -Math.PI * 0.22 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'basalt_hex_joint_clue',
      kind: 'clue',
      socket: 'sock_basalt_cluster_clue',
      at: localNominal(CX - 10, 12, CZ + 12),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.014,
  mistLayerHeightM: 0.4,
  sprayIntensity: 0.0,
  windDriftMps: 1.8,
  ambientWarmth: 0.54,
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

  // 1. Dark volcanic scoria & cinder apron grounded at y = 0
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const dx = (x - CX) / 33;
      const dz = (z - CZ) / 33;
      const dist = Math.hypot(dx, dz);
      const n = fbm2(x * 0.095, z * 0.095, 1907);
      const edge = 0.94 + (n - 0.5) * 0.22;
      if (dist > edge) continue;
      const hBase = Math.max(1, Math.round(1.0 + Math.pow(Math.max(0, 1 - dist / edge), 1.3) * 6.0 + (n - 0.5) * 1.6));
      for (let y = 0; y <= hBase; y++) {
        const hn = hash3i(x, y, z, 307);
        setV(x, y, z, pick(PAL.scoriaDark, hn), 'basalt');
      }
    }
  }

  // 2. Stepped organ-pipe hexagonal basalt columns (19 tightly packed columns)
  const spacing = 10.6;
  const cols = [];
  for (let q = -2; q <= 2; q++) {
    for (let r = -2; r <= 2; r++) {
      if (Math.max(Math.abs(q), Math.abs(r), Math.abs(-q - r)) > 2) continue;
      const ox = CX + spacing * (q + r * 0.5);
      const oz = CZ + spacing * (r * 0.8660254);
      const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(-q - r));
      const hn = hash2i(q + 10, r + 10, 4093);
      const baseH = ring === 0 ? 78 : ring === 1 ? 46 + Math.round(hn * 24) : 18 + Math.round(hn * 28);
      const colRadius = 4.95;
      const tiltX = (q * 0.015) + (hn - 0.5) * 0.02;
      const tiltZ = (r * 0.015) + (hash2i(q + 4, r + 7, 4111) - 0.5) * 0.02;
      cols.push({ ox, oz, h: baseH, r: colRadius, q, rHex: r, hn, tiltX, tiltZ });
    }
  }

  for (const c of cols) {
    const jointStride = 11 + Math.floor(c.hn * 6);
    for (let y = 1; y <= c.h; y++) {
      const cxY = c.ox + y * c.tiltX;
      const czY = c.oz + y * c.tiltZ;
      const isTopBevel = y === c.h;
      const isJoint = y > 6 && (y % jointStride === 0) && y < c.h - 2;
      const effR = isTopBevel ? c.r - 0.55 : isJoint ? c.r - 0.48 : c.r;
      const bound = Math.ceil(c.r + 1);

      for (let dx = -bound; dx <= bound; dx++) {
        for (let dz = -bound; dz <= bound; dz++) {
          const hd = hexDist(dx, dz);
          if (hd > effR) continue;
          const vx = Math.round(cxY + dx);
          const vz = Math.round(czY + dz);
          const n3 = hash3i(vx, y, vz, 7717);
          let col;
          if (isJoint && hd > effR - 0.9) {
            col = pick(PAL.jointGroove, n3);
          } else if (isTopBevel) {
            if (hd > effR - 1.1 && n3 > 0.58) {
              col = PAINT_MOSS(vx, y, vz);
            } else if (hd > effR - 1.1) {
              col = pick(PAL.basaltEdge, n3);
            } else if (n3 > 0.88) {
              col = pick(PAL.emberLichen, n3);
            } else {
              col = PAINT_BASALT(vx, y, vz);
            }
          } else if (hd > effR - 0.85) {
            if (y > c.h - 14 && n3 > 0.88) {
              col = PAINT_MOSS(vx, y, vz);
            } else {
              col = dx - dz > 0 ? pick(PAL.basaltEdge, n3) : pick(PAL.basaltFace, n3);
            }
          } else {
            col = PAINT_BASALT(vx, y, vz);
          }
          setV(vx, y, vz, col, 'basalt');
        }
      }
    }
  }

  // 3. Two toppled broken hexagonal basalt drum segments resting at the front apron
  const drums = [
    { x: CX - 18, y: 5, z: CZ + 22, len: 10, ang: 0.48 },
    { x: CX + 19, y: 5, z: CZ + 18, len: 8, ang: -0.62 },
  ];
  for (const d of drums) {
    const ca = Math.cos(d.ang);
    const sa = Math.sin(d.ang);
    for (let s = -d.len * 0.5; s <= d.len * 0.5; s++) {
      for (let u = -4; u <= 4; u++) {
        for (let v = -4; v <= 4; v++) {
          if (hexDist(u, v) > 3.6) continue;
          const wx = d.x + s * ca - u * sa;
          const wz = d.z + s * sa + u * ca;
          const wy = d.y + v;
          if (wy < 1) continue;
          const hn = hash3i(Math.round(wx), Math.round(wy), Math.round(wz), 519);
          setV(wx, wy, wz, pick(PAL.basaltFace, hn), 'basalt');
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
    tags: Object.freeze(['W-DRY', 'volcanic', 'biome_wonder']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
