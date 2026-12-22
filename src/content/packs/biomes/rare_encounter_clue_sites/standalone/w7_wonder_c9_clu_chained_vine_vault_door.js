import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_chained_vine_vault_door';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 84;
const H = 80;
const D = 72;
const CX = 42;
const CZ = 36;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 9103) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9109) {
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
  earth: [0x4b3b2c, 0x3d3024, 0x594635],
  moss: [0x456936, 0x567d44, 0x39562c],
  frameStone: [0x9e9c93, 0xb0aea5, 0x87857c],
  bronze: [0x6e5c3b, 0x594a2f, 0x85714c],
  bronzeVerd: [0x4d7362, 0x3f5e50],
  chainRust: [0x593a2c, 0x452d22, 0x6e4736],
  sawBright: [0xcad2dc, 0xe3e9f0],
  vine: [0x3d4d2c, 0x4f6338],
});

const PAINT_STONE = paint('ashlar', PAL.frameStone[0]);
const PAINT_BRONZE = paint('metal', PAL.bronze[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_vault_chain_clue',
    kind: 'clue',
    label: 'Inspect the freshly sawed silver chain link and broken blade at the bronze vault door',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 24), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 22, CZ + 8), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 28), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'vault_door_sawed_chain_clue',
      kind: 'clue',
      socket: 'sock_vault_chain_clue',
      at: localNominal(CX, 22, CZ + 8),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.015,
  mistLayerHeightM: 0.5,
  sprayIntensity: 0.0,
  windDriftMps: 0.7,
  ambientWarmth: 0.48,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'metal') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. Hillside earthen & mossy abutment mound grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < 46; z++) {
      const dx = (x - CX) / 36;
      const dz = Math.max(0, (z - 4) / 38);
      const profile = Math.max(0, 1 - dx * dx * 0.75);
      const maxH = Math.round((70 - dz * 32) * profile + hash2i(x, z, 9127) * 4);
      if (z > 30 && Math.abs(x - CX) < 22 && z <= 42) continue;
      for (let y = 0; y <= Math.min(H - 4, maxH); y++) {
        const isTop = y >= maxH - 2;
        setV(
          x,
          y,
          z,
          isTop && hash2i(x, z, 9133) > 0.35 ? pick(PAL.moss, hash3i(x, y, z, 9137)) : pick(PAL.earth, hash3i(x, y, z, 9151)),
          'moss'
        );
      }
    }
  }

  // 2. Threshold stone apron slab grounded at y = 0
  for (let x = CX - 24; x <= CX + 24; x++) {
    for (let z = 30; z <= 58; z++) {
      const topY = z > 52 ? 2 : 4;
      for (let y = 0; y <= topY; y++) {
        const isMoss = y === topY && Math.abs(x - CX) > 16 && hash2i(x, z, 9157) > 0.52;
        setV(x, y, z, isMoss ? pick(PAL.moss, hash2i(x, z, 9161)) : PAINT_STONE(x, y, z), 'moss');
      }
    }
  }

  // 3. Pale-grey ashlar vaulted portal frame
  for (let y = 5; y <= 58; y++) {
    for (let x = CX - 22; x <= CX + 22; x++) {
      const dx = Math.abs(x - CX);
      if (dx < 15 && y < 48) continue;
      const isArchTop = y >= 48 && dx < 15 && Math.hypot(dx, y - 48) < 10;
      if (isArchTop) continue;
      for (let z = 28; z <= 38; z++) {
        const isTrim = (dx === 15 || y === 58 || z === 38) && hash3i(x, y, z, 9173) > 0.35;
        setV(x, y, z, isTrim ? PAL.frameStone[1] : PAINT_STONE(x, y, z), 'stone');
      }
    }
  }

  // 4. Tarnished bronze double vault doors with verdigris streaks & raised studs
  for (let y = 5; y <= 52; y++) {
    for (let x = CX - 14; x <= CX + 14; x++) {
      const dx = Math.abs(x - CX);
      if (y > 46 && Math.hypot(dx, y - 46) > 14.5) continue;
      const isSeam = x === CX;
      const isStud = (y === 12 || y === 24 || y === 36) && (dx === 4 || dx === 11);
      for (let z = 29; z <= 33; z++) {
        if (isSeam && z === 33) continue;
        const isVerd = y > 32 && hash3i(x, y, z, 9181) > 0.72;
        const col = isStud && z === 33
          ? PAL.bronze[2]
          : isVerd
            ? pick(PAL.bronzeVerd, hash3i(x, y, z, 9187))
            : PAINT_BRONZE(x, y, z);
        setV(x, y, z, col, 'metal');
      }
      if (isStud) setV(x, y, 34, PAL.bronze[2], 'metal');
    }
  }

  // 5. Crisscrossing heavy rusted iron chains across the doors
  strand(g, [[CX - 15, 36, 35], [CX - 4, 28, 36], [CX + 4, 24, 36], [CX + 15, 16, 35]], PAL.chainRust[0], 1.2, 'metal');
  strand(g, [[CX - 15, 16, 35], [CX - 4, 23, 36], [CX + 4, 27, 36], [CX + 15, 36, 35]], PAL.chainRust[1], 1.2, 'metal');
  // Single freshly sawed bright-silver chain link in the center
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      const isCut = dx === 0 && dy === 0;
      if (isCut) continue;
      setV(CX + dx, 25 + dy, 37, pick(PAL.sawBright, hash3i(CX + dx, 25 + dy, 37, 9199)), 'metal');
    }
  }

  // 6. Broken hacksaw blade lying on the stone threshold slab
  strand(g, [[CX - 5, 5, 48], [CX + 4, 5, 51]], PAL.sawBright[0], 0.6, 'metal');

  // 7. Old woody vines creeping across lintel and stone jambs
  strand(g, [[CX - 22, 58, 39], [CX - 18, 44, 39], [CX - 16, 26, 38], [CX - 18, 8, 39]], PAL.vine[0], 1.3, 'leaf');
  strand(g, [[CX + 21, 58, 39], [CX + 17, 46, 39], [CX + 12, 39, 38]], PAL.vine[1], 1.2, 'leaf');
  strand(g, [[CX - 12, 58, 39], [CX - 3, 55, 39], [CX + 7, 57, 39]], PAL.moss[0], 1.4, 'moss');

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
    tags: Object.freeze(['W-DRY', 'clue_site', 'biome_wonder', 'sealed_vault']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
