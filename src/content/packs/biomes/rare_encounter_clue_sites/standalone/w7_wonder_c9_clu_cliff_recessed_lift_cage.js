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

  // 1. Grounded organic quarry rock floor apron at y = 0 with tapered edges
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 4; z++) {
      const dx = (x - CX) / 36;
      const dz = (z - (CZ - 2)) / 33;
      const dist = Math.hypot(dx, dz) + (hash2i(x >> 2, z >> 2, 9321) - 0.5) * 0.22;
      if (dist > 0.98) continue;
      const taper = Math.max(0.25, Math.min(1.0, (0.98 - dist) / 0.22));
      const bump = Math.sin(x * 0.18) * Math.cos(z * 0.16) * 1.1 + (hash2i(x, z, 9323) > 0.72 ? 1 : 0);
      const topY = Math.max(1, Math.round((3.2 + bump) * taper));
      for (let y = 0; y <= topY; y++) {
        setV(x, y, z, pick(PAL.floorRock, hash3i(x, y, z, 9337)), 'stone');
      }
    }
  }

  // 2. Terraced ochre-red stratified cliff outcrop with organic rear/side buttresses & recessed lift shaft
  for (let y = 0; y < H - 2; y++) {
    const baseFlare = Math.pow(Math.max(0, 1 - y / 28), 1.6) * 10;
    const topTaper = y > 74 ? ((y - 74) / 28) * 6 : 0;
    for (let x = 2; x < W - 2; x++) {
      const nx = (x - CX) / 35;
      const sideWave = Math.sin(y * 0.14 + (x > CX ? 0.9 : 2.7)) * 0.08 + Math.sin(y * 0.06) * 0.07;
      const xLimit = 0.96 - (y / H) * 0.16 + sideWave + (y < 22 ? (22 - y) / 90 : 0);
      if (Math.abs(nx) > xLimit) continue;

      // Keep top crest higher around the shaft shoulders, sloping organically at outer edges
      const crag = Math.sin(x * 0.19) * 3.5 + Math.cos(x * 0.085 + 1.2) * 5.0;
      const maxTop = Math.round(97 - Math.max(0, Math.abs(nx) - 0.55) * 30 + crag);
      if (y > maxTop) continue;

      const strata = Math.sin(y * 0.22 + Math.sin(x * 0.11) * 0.9) * 0.5 + 0.5;
      const inShaft = Math.abs(x - CX) <= 15 && y >= 4 && y <= 84;
      const buttress = Math.sin(x * 0.21 + 0.6) * 2.8 + Math.cos(y * 0.13 + x * 0.07) * 1.8;

      const zBack = Math.max(
        2,
        Math.round(11 - baseFlare * 0.75 + topTaper * 0.8 + buttress * 0.65 - (strata > 0.65 ? 2 : 0))
      );
      const sideShoulderFlare = Math.abs(x - CX) > 16 && y < 20 ? (20 - y) * 0.38 : 0;
      const zFront = inShaft
        ? 18
        : Math.round(33 + sideShoulderFlare - topTaper * 0.4 + strata * 3.5 + Math.sin(x * 0.15) * 1.8);
      if (zBack > zFront) continue;

      for (let z = zBack; z <= zFront; z++) {
        const isBand = strata > 0.68;
        const isDeepShadow = strata < 0.22;
        const col = isBand ? PAL.ochreCliff[2] : (isDeepShadow ? PAL.ochreCliff[3] : PAINT_CLIFF(x, y, z));
        setV(x, y, z, col, 'stone');
      }
    }
  }

  // Organic talus boulders grounding the side flanks and rear cliff base
  const talus = [
    [CX - 28, 34, 6.5, 4.5, 5.5],
    [CX - 22, 41, 4.5, 3.0, 4.2],
    [CX + 29, 36, 5.5, 4.2, 5.0],
    [CX - 18, 8, 7.0, 5.0, 4.8],
    [CX + 16, 7, 6.5, 4.8, 4.5],
  ];
  for (const [tx, tz, rx, ry, rz] of talus) {
    g.ellipsoid(tx, 3, tz, rx, ry, rz, (x, y, z) => pick(PAL.ochreCliff, hash3i(x, y, z, 9403)), 'stone');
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
