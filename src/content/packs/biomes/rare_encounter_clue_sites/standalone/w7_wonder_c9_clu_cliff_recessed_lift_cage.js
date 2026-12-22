import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_cliff_recessed_lift_cage';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 80;
const H = 104;
const D = 76;
const CX = 40;
const CZ = 38;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 9311) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9319) {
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
  ochreCliff: [0x8c4d36, 0x783f2b, 0xa15b40, 0x663322],
  floorRock: [0x544b45, 0x453d38],
  ironCage: [0x343840, 0x454a54, 0x26292f],
  copperCable: [0x9e633c, 0x824f2f],
  crateWood: [0x7d5836, 0x66462a],
  lanternGlow: [0xffc966, 0xffaa33],
  leverGreen: [0x5ee08b, 0x3eb868],
});

const PAINT_CLIFF = paint('ashlar', PAL.ochreCliff[0]);
const PAINT_IRON = paint('metal', PAL.ironCage[0]);
const PAINT_WOOD = paint('timber', PAL.crateWood[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_lift_lever_clue',
    kind: 'clue',
    label: 'Examine the green-lit switch box lever beneath the suspended iron lift cage',
    approachLocal: Object.freeze({ position: localVec(CX + 20, 2, CZ + 22), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX + 20, 14, CZ + 10), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX + 20, 2, CZ + 26), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cliff_lift_lever_clue',
      kind: 'clue',
      socket: 'sock_lift_lever_clue',
      at: localNominal(CX + 20, 14, CZ + 10),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.013,
  mistLayerHeightM: 0.4,
  sprayIntensity: 0.0,
  windDriftMps: 2.0,
  ambientWarmth: 0.46,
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

  // 1. Grounded quarry rock floor apron at y = 0
  for (let x = 6; x < W - 6; x++) {
    for (let z = 6; z < D - 10; z++) {
      const topY = 3 + (hash2i(x, z, 9323) > 0.72 ? 1 : 0);
      for (let y = 0; y <= topY; y++) {
        setV(x, y, z, pick(PAL.floorRock, hash3i(x, y, z, 9337)), 'stone');
      }
    }
  }

  // 2. Ochre-red layered cliff wall with a deep recessed vertical lift shaft
  for (let x = 6; x < W - 6; x++) {
    for (let y = 0; y < H - 4; y++) {
      const strata = Math.sin(y * 0.22 + hash2i(x, y, 9341) * 0.2) * 0.5 + 0.5;
      const inShaft = Math.abs(x - CX) <= 15 && y >= 4 && y <= 84;
      const zBack = 8;
      const zFront = inShaft ? 18 : 34 + Math.round(strata * 3);
      for (let z = zBack; z <= zFront; z++) {
        const isBand = strata > 0.68;
        const col = isBand ? PAL.ochreCliff[2] : PAINT_CLIFF(x, y, z);
        setV(x, y, z, col, 'stone');
      }
    }
  }

  // 3. Overhead iron pulley beam spanning the top of the recessed shaft
  for (let x = CX - 16; x <= CX + 16; x++) {
    for (let y = 84; y <= 88; y++) {
      for (let z = 22; z <= 32; z++) {
        setV(x, y, z, PAINT_IRON(x, y, z), 'metal');
      }
    }
  }

  // 4. Twin taut copper hoist cables running from overhead beam down to the lift cage
  strand(g, [[CX - 8, 84, 27], [CX - 8, 48, 28]], PAL.copperCable[0], 0.9, 'metal');
  strand(g, [[CX + 8, 84, 27], [CX + 8, 48, 28]], PAL.copperCable[1], 0.9, 'metal');

  // 5. Suspended wrought-iron lattice lift cage hovering 0.5m (y = 12) above floor
  const cX0 = CX - 11;
  const cX1 = CX + 11;
  const cZ0 = 19;
  const cZ1 = 37;
  const cY0 = 12;
  const cY1 = 48;
  // Cage floor & roof
  for (let x = cX0; x <= cX1; x++) {
    for (let z = cZ0; z <= cZ1; z++) {
      setV(x, cY0, z, PAINT_IRON(x, cY0, z), 'metal');
      setV(x, cY0 + 1, z, PAINT_IRON(x, cY0 + 1, z), 'metal');
      setV(x, cY1, z, PAINT_IRON(x, cY1, z), 'metal');
    }
  }
  // Cage corner posts & vertical lattice bars
  for (let y = cY0 + 2; y < cY1; y++) {
    for (let x = cX0; x <= cX1; x++) {
      const isCorner = x === cX0 || x === cX1;
      const isBar = isCorner || Math.abs(x - CX) === 5;
      if (isBar) {
        setV(x, y, cZ0, PAINT_IRON(x, y, cZ0), 'metal');
        setV(x, y, cZ1, PAINT_IRON(x, y, cZ1), 'metal');
      }
    }
    for (let z = cZ0; z <= cZ1; z++) {
      const isBar = z === cZ0 || z === cZ1 || Math.abs(z - 28) === 4;
      if (isBar) {
        setV(cX0, y, z, PAINT_IRON(cX0, y, z), 'metal');
        setV(cX1, y, z, PAINT_IRON(cX1, y, z), 'metal');
      }
    }
  }

  // 6. Wooden crate inside cage topped with warm glowing storm lantern
  for (let x = CX - 5; x <= CX + 3; x++) {
    for (let y = cY0 + 2; y <= cY0 + 10; y++) {
      for (let z = 23; z <= 31; z++) {
        setV(x, y, z, PAINT_WOOD(x, y, z), 'wood');
      }
    }
  }
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      for (let y = cY0 + 11; y <= cY0 + 15; y++) {
        const isGlass = y >= cY0 + 12 && y <= cY0 + 14;
        setV(CX - 1 + dx, y, 27 + dz, isGlass ? PAL.lanternGlow[0] : PAL.ironCage[2], isGlass ? 'emissive_glass' : 'emissive_lamp');
      }
    }
  }

  // 7. Base-level iron switch box with green-glowing lever handle
  const bx = CX + 20;
  const bz = 44;
  for (let x = bx - 3; x <= bx + 3; x++) {
    for (let y = 4; y <= 18; y++) {
      for (let z = bz - 3; z <= bz + 3; z++) {
        setV(x, y, z, PAINT_IRON(x, y, z), 'metal');
      }
    }
  }
  strand(g, [[bx, 13, bz + 3], [bx, 19, bz + 6]], PAL.leverGreen[0], 0.9, 'emissive_glass');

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
    tags: Object.freeze(['W-DRY', 'clue_site', 'biome_wonder', 'sealed_mechanism']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
