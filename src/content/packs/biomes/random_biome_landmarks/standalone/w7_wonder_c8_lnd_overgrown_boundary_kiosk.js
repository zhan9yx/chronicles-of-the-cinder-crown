import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_overgrown_boundary_kiosk';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 84;
const H = 88;
const D = 84;
const CX = 42;
const CZ = 42;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 8707) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 8713) {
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
  ashlar: [0x918a7c, 0xa39b8c, 0x7d7669],
  benchWorn: [0xb3aa99, 0xa39a88],
  stele: [0x78756d, 0x64625c, 0x8d8980],
  tile: [0x5d6157, 0x4e5249, 0x6b6f63],
  timber: [0x59432d, 0x6b5136],
  grassDry: [0x9ca35a, 0xb3b06b, 0x7d8a4b],
  moss: [0x4c6b39, 0x5d7e46],
});

const PAINT_ASHLAR = paint('ashlar', PAL.ashlar[0]);
const PAINT_TILE = paint('tile', PAL.tile[0]);
const PAINT_TIMBER = paint('timber', PAL.timber[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_boundary_stele_clue',
    kind: 'clue',
    label: 'Read the shortcut carved on the back of the overgrown boundary stele',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 32), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 20, CZ + 12), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 36), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'boundary_kiosk_stele_clue',
      kind: 'clue',
      socket: 'sock_boundary_stele_clue',
      at: localNominal(CX, 20, CZ + 12),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.012,
  mistLayerHeightM: 0.4,
  sprayIntensity: 0.0,
  windDriftMps: 1.1,
  ambientWarmth: 0.58,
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

  // 1. Stepped dressed ashlar kiosk foundation grounded at y = 0
  for (let x = CX - 28; x <= CX + 28; x++) {
    for (let z = CZ - 28; z <= CZ + 28; z++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - CZ);
      const maxD = Math.max(dx, dz);
      const topY = maxD <= 22 ? 6 : 3;
      for (let y = 0; y <= topY; y++) {
        const isEdgeMoss = y === topY && maxD >= 21 && hash2i(x, z, 8731) > 0.55;
        setV(x, y, z, isEdgeMoss ? pick(PAL.moss, hash2i(x, z, 8737)) : PAINT_ASHLAR(x, y, z), 'mineral');
      }
    }
  }

  // 2. Four chamfered corner stone pillars
  const pillarOffsets = [
    [-19, -19],
    [19, -19],
    [-19, 19],
    [19, 19],
  ];
  for (const [ox, oz] of pillarOffsets) {
    const px = CX + ox;
    const pz = CZ + oz;
    for (let y = 7; y <= 50; y++) {
      const isCapOrBase = y <= 10 || y >= 47;
      const rad = isCapOrBase ? 3 : 2;
      for (let dx = -rad; dx <= rad; dx++) {
        for (let dz = -rad; dz <= rad; dz++) {
          if (Math.abs(dx) === rad && Math.abs(dz) === rad && !isCapOrBase) continue;
          const isMoss = y <= 14 && hash3i(px + dx, y, pz + dz, 8741) > 0.72;
          setV(
            px + dx,
            y,
            pz + dz,
            isMoss ? pick(PAL.moss, hash3i(px + dx, y, pz + dz, 8747)) : PAINT_ASHLAR(px + dx, y, pz + dz),
            'moss'
          );
        }
      }
    }
  }

  // 3. Timber lintel beams connecting the four pillars
  for (let i = -21; i <= 21; i++) {
    for (let by = 50; by <= 53; by++) {
      for (let bw = -2; bw <= 2; bw++) {
        setV(CX + i, by, CZ - 19 + bw, PAINT_TIMBER(CX + i, by, CZ - 19 + bw), 'wood');
        setV(CX + i, by, CZ + 19 + bw, PAINT_TIMBER(CX + i, by, CZ + 19 + bw), 'wood');
        setV(CX - 19 + bw, by, CZ + i, PAINT_TIMBER(CX - 19 + bw, by, CZ + i), 'wood');
        setV(CX + 19 + bw, by, CZ + i, PAINT_TIMBER(CX + 19 + bw, by, CZ + i), 'wood');
      }
    }
  }

  // 4. Four-sided hipped weathered stone-tile roof with ridge finial
  for (let layer = 0; layer <= 22; layer++) {
    const y = 54 + layer;
    const half = 27 - layer;
    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        const edge = Math.max(Math.abs(dx), Math.abs(dz));
        if (edge < half - 2 && layer < 21) continue;
        const isMoss = hash3i(CX + dx, y, CZ + dz, 8753) > 0.8;
        setV(
          CX + dx,
          y,
          CZ + dz,
          isMoss ? pick(PAL.moss, hash3i(CX + dx, y, CZ + dz, 8761)) : PAINT_TILE(CX + dx, y, CZ + dz),
          'moss'
        );
      }
    }
  }
  // Roof peak stone finial
  for (let y = 77; y <= 82; y++) {
    const r = y < 80 ? 2 : 1;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        setV(CX + dx, y, CZ + dz, PAINT_ASHLAR(CX + dx, y, CZ + dz), 'stone');
      }
    }
  }

  // 5. Dry foxtail grass tufts sprouting from roof tile seams
  const tufts = [
    [CX - 16, 62, CZ + 18],
    [CX + 12, 60, CZ + 20],
    [CX + 17, 65, CZ - 12],
    [CX - 10, 68, CZ - 14],
    [CX - 22, 57, CZ + 2],
  ];
  for (let i = 0; i < tufts.length; i++) {
    const [tx, ty, tz] = tufts[i];
    strand(g, [[tx, ty, tz], [tx + (i % 2 === 0 ? 2 : -2), ty + 5, tz + 1]], PAL.grassDry[i % PAL.grassDry.length], 0.8, 'leaf');
    strand(g, [[tx, ty, tz], [tx - 1, ty + 4, tz - 1]], PAL.grassDry[(i + 1) % PAL.grassDry.length], 0.7, 'leaf');
  }

  // 6. Central inscribed boundary stele monument
  for (let y = 7; y <= 36; y++) {
    const taper = y > 30 ? 36 - y : 6;
    const hw = Math.max(2, Math.min(6, taper));
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const isCarved = Math.abs(dz) === 2 && y >= 14 && y <= 28 && hash3i(CX + dx, y, CZ + dz, 8779) > 0.65;
        setV(
          CX + dx,
          y,
          CZ + dz,
          isCarved ? PAL.stele[1] : pick(PAL.stele, hash3i(CX + dx, y, CZ + dz, 8783)),
          'stone'
        );
      }
    }
  }

  // 7. Worn smooth merchant stone bench along the west side of the kiosk
  for (let dz = -10; dz <= 10; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      setV(CX - 11 + dx, 13, CZ + dz, pick(PAL.benchWorn, hash2i(CX - 11 + dx, CZ + dz, 8803)), 'stone');
      setV(CX - 11 + dx, 12, CZ + dz, PAINT_ASHLAR(CX - 11 + dx, 12, CZ + dz), 'stone');
    }
  }
  for (const lz of [-8, 8]) {
    for (let y = 7; y <= 11; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        setV(CX - 11 + dx, y, CZ + lz, PAINT_ASHLAR(CX - 11 + dx, y, CZ + lz), 'stone');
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
    tags: Object.freeze(['W-DRY', 'biome_landmark', 'biome_wonder', 'boundary_kiosk']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
