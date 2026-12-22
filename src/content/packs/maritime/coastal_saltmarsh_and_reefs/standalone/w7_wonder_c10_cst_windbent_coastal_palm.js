import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_windbent_coastal_palm';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 84;
const H = 104;
const D = 72;
const CX = 34;
const CZ = 36;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 6311) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 7417) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2(x, z, seed = 6311) {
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

function fbm2(x, z, seed = 6311) {
  return (
    valueNoise2(x, z, seed) * 0.58 +
    valueNoise2(x * 2.11 + 8.3, z * 2.11 - 6.7, seed + 23) * 0.27 +
    valueNoise2(x * 4.19 - 3.9, z * 4.19 + 14.2, seed + 47) * 0.15
  );
}

const PAL = {
  sand: [0xe3d3b1, 0xd8c6a1, 0xccb891],
  loam: [0x9c8660, 0x8d7752],
  barkLight: [0xa69478, 0x99876b],
  barkDark: [0x7c6c54, 0x6e5f49],
  frondBright: [0x5d8c3a, 0x6a9a43],
  frondDeep: [0x3f6b29, 0x4b7932],
  frondTip: [0x8c9f48, 0x9aa952],
  coconutGreen: [0x6e8c37, 0x7c9942],
  coconutGold: [0xb8963e, 0xa88631],
  coconutDry: [0x7a5634, 0x6b4a2c],
  taro: [0x4f7f3c, 0x3e6a2e],
};

const PAINT_BARK = paint('timber', PAL.barkLight[0]);
const PAINT_BARK_DARK = paint('timber', PAL.barkDark[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_coastal_palm_clue',
    kind: 'clue',
    label: 'Inspect wind-bent ringed trunk and fallen coastal coconuts',
    approachLocal: Object.freeze({ position: localVec(CX - 18, 2, CZ + 18), yaw: Math.PI * 0.72 }),
    contactLocal: Object.freeze({ position: localVec(CX - 6, 8, CZ + 8), yaw: Math.PI * 0.72 }),
    exitLocal: Object.freeze({ position: localVec(CX - 20, 2, CZ + 20), yaw: -Math.PI * 0.28 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'coastal_palm_coconut_clue',
      kind: 'clue',
      socket: 'sock_coastal_palm_clue',
      at: localNominal(CX - 6, 8, CZ + 8),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.009,
  mistLayerHeightM: 0.55,
  sprayIntensity: 0.1,
  windDriftMps: 3.6,
  ambientWarmth: 0.74,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'wood') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. Raised coastal sand-and-loam root mound grounded at y = 0
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const dx = (x - CX) / 26;
      const dz = (z - CZ) / 24;
      const dist = Math.hypot(dx, dz);
      const n = fbm2(x * 0.09, z * 0.09, 3109);
      const edge = 0.92 + (n - 0.5) * 0.24;
      if (dist > edge) continue;
      const hTop = Math.max(1, Math.round(1.0 + Math.pow(Math.max(0, 1 - dist / edge), 1.4) * 9.0 + (n - 0.5) * 1.5));
      for (let y = 0; y <= hTop; y++) {
        const hn = hash3i(x, y, z, 551);
        const col = dist < 0.38 && y >= hTop - 2 ? pick(PAL.loam, hn) : pick(PAL.sand, hn);
        setV(x, y, z, col, 'wood');
      }
    }
  }

  // 2. Curved, wind-bent ringed palm trunk (cubic curve leaning +X leeward)
  const p0 = [CX, 8, CZ];
  const p1 = [CX + 2, 32, CZ - 2];
  const p2 = [CX + 20, 58, CZ + 2];
  const p3 = [CX + 27, 74, CZ + 1];

  const evalTrunk = (t) => {
    const u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      u * u * u * p0[2] + 3 * u * u * t * p1[2] + 3 * u * t * t * p2[2] + t * t * t * p3[2],
    ];
  };

  const trunkSteps = 120;
  for (let i = 0; i <= trunkSteps; i++) {
    const t = i / trunkSteps;
    const [tx, ty, tz] = evalTrunk(t);
    const ringWave = Math.sin(t * 58) > 0.25 ? 0.38 : 0.0;
    const rad = 3.55 * (1 - t * 0.48) + ringWave + Math.exp(-t * 8) * 1.45;
    const isDarkRing = Math.sin(t * 58) > 0.25;
    const rCeil = Math.ceil(rad + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        for (let dy = -1; dy <= 1; dy++) {
          if (Math.hypot(dx, dz, dy * 1.2) <= rad) {
            const vx = Math.round(tx + dx);
            const vy = Math.round(ty + dy);
            const vz = Math.round(tz + dz);
            const col = isDarkRing ? PAINT_BARK_DARK(vx, vy, vz) : PAINT_BARK(vx, vy, vz);
            setV(vx, vy, vz, col, 'wood');
          }
        }
      }
    }
  }

  // 3. Flaring surface roots gripping the mound
  for (let r = 0; r < 6; r++) {
    const ang = (r / 6) * Math.PI * 2 + 0.3;
    const rx1 = CX + Math.cos(ang) * 9;
    const rz1 = CZ + Math.sin(ang) * 8;
    strand(g, [[CX, 9, CZ], [rx1, 3, rz1]], PAINT_BARK_DARK, 1.15, 'wood');
  }

  // 4. Cluster of green-gold coconuts under the crownshaft
  const crown = p3;
  for (let c = 0; c < 8; c++) {
    const ang = (c / 8) * Math.PI * 2 + 0.2;
    const cx = crown[0] + Math.cos(ang) * 3.1;
    const cz = crown[2] + Math.sin(ang) * 3.0;
    const cy = crown[1] - 2.2 - (c & 1) * 1.4;
    const col = c % 3 === 0 ? PAL.coconutGold[0] : pick(PAL.coconutGreen, hash2i(c, 11, 809));
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.hypot(dx, dy, dz) <= 1.55) {
            setV(cx + dx, cy + dy, cz + dz, col, 'wood');
          }
        }
      }
    }
  }

  // 5. Asymmetrical wind-swept crown of 9 arched pinnate fronds
  const frondAngles = [
    [0.0, 24, 10],
    [0.52, 23, 8],
    [-0.52, 23, 8],
    [1.08, 20, 11],
    [-1.08, 20, 11],
    [1.82, 16, 13],
    [-1.82, 16, 13],
    [2.65, 13, 14],
    [-2.65, 13, 14],
  ];
  for (let f = 0; f < frondAngles.length; f++) {
    const [ang, reach, lift] = frondAngles[f];
    const dirX = Math.cos(ang) * 0.85 + 0.32;
    const dirZ = Math.sin(ang);
    const len = Math.hypot(dirX, dirZ) || 1;
    const ux = dirX / len;
    const uz = dirZ / len;
    const px = -uz;
    const pz = ux;

    const segs = 34;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const dist = t * reach;
      const archY = Math.sin(t * Math.PI * 0.88) * lift - Math.pow(t, 2.15) * (lift * 1.18 + 6);
      const bx = crown[0] + ux * dist;
      const by = crown[1] + 2 + archY;
      const bz = crown[2] + uz * dist;
      setV(bx, by, bz, PAL.frondDeep[0], 'leaf');

      if (t > 0.14 && s % 2 === 0) {
        const leafSpan = (1 - Math.abs(t - 0.52) * 1.55) * 5.8 + 1.5;
        const droop = 1.6 + t * 2.8;
        const col = t > 0.78 ? pick(PAL.frondTip, hash2i(f, s, 91)) : pick(PAL.frondBright, hash2i(f, s, 97));
        for (const side of [-1, 1]) {
          strand(
            g,
            [[bx, by, bz], [bx + px * side * leafSpan, by - droop, bz + pz * side * leafSpan]],
            col,
            0.5,
            'wood'
          );
        }
      }
    }
  }

  // 6. Fallen husked coconuts & coastal taro plants near the mound base
  const fallen = [
    [CX + 11, 5, CZ + 8],
    [CX + 14, 4, CZ + 5],
    [CX - 8, 6, CZ + 10],
  ];
  for (let i = 0; i < fallen.length; i++) {
    const [fx, fy, fz] = fallen[i];
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = 0; dy <= 2; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.hypot(dx, dy - 1, dz) <= 1.45) {
            setV(fx + dx, fy + dy, fz + dz, pick(PAL.coconutDry, hash2i(i, dx + dz, 303)), 'wood');
          }
        }
      }
    }
  }

  const taros = [
    [CX - 10, 7, CZ - 6],
    [CX + 8, 7, CZ - 8],
  ];
  for (const [tx, ty, tz] of taros) {
    for (let a = 0; a < 4; a++) {
      const ang = (a / 4) * Math.PI * 2 + 0.4;
      strand(g, [[tx, ty, tz], [tx + Math.cos(ang) * 4.2, ty + 4.5, tz + Math.sin(ang) * 4.2]], PAL.taro[a & 1], 0.5, 'wood');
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
