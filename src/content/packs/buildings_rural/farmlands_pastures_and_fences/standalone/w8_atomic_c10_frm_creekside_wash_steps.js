/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/standalone/w8_atomic_c10_frm_creekside_wash_steps.js
 * Wave S2W8D-AN05 standalone mastercraft prop:
 * `c10_frm_creekside_wash_steps` (溪边洗衣阶)
 * Tag: A-DRY-WATER-SHELL
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c10_frm_creekside_wash_steps';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.024;
const DIM_X = 76;
const DIM_Y = 44;
const DIM_Z = 80;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'foliage',
  'timber',
  'soil',
  'fabric',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'wash_basin',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 160,
    rimHeightM: 0.34,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.6, 0.06, -0.4]),
      max: Object.freeze([0.6, 0.3, 0.4]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'wash_steps_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3, z: 0.45 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }) }),
  }),
  Object.freeze({
    id: 'wash_steps_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0.46, z: 0.08 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.92 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'wash_steps_water',
      kind: 'water',
      socket: 'wash_steps_water',
      at: Object.freeze([0, 0.3, 0.45]),
    }),
    Object.freeze({
      id: 'wash_steps_station',
      kind: 'station',
      domain: 'laundry',
      socket: 'wash_steps_station',
      at: Object.freeze([-0.15, 0.46, 0.08]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '溪边洗衣阶',
  nameEn: 'Creekside Mossy Riverstone Wash Steps',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['farm', 'creekside', 'wash_steps', 'laundry', 'A-DRY-WATER-SHELL']),
});

// Warm riverstone, mossy green, oak wood & damp earth palette (zero blue/cyan voxels)
const PAL = Object.freeze({
  STONE_DARK: 0x4b4a45,
  STONE_MID: 0x67655d,
  STONE_LIGHT: 0x858277,
  SLAB_WORN: 0x928e80,
  SOIL_BANK: 0x4f3d2b,
  MOSS_DEEP: 0x33542b,
  MOSS_BRIGHT: 0x567f3c,
  OAK_DARK: 0x5b3c22,
  OAK_MID: 0x7b5431,
  OAK_LIGHT: 0x9b6e44,
  CLOTH_CREAM: 0xded4be,
  CLOTH_OCHRE: 0xc9a96e,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setV(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, color, mat);
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  // 1. Stepped mossy riverstone creekbank stairs (z = 4..44, descending from y = 30 down to y = 12)
  const steps = [
    { z0: 4, z1: 15, topY: 30 },
    { z0: 15, z1: 25, topY: 24 },
    { z0: 25, z1: 35, topY: 18 },
    { z0: 35, z1: 45, topY: 12 },
  ];
  for (const st of steps) {
    for (let y = 0; y <= st.topY; y += 1) {
      for (let z = st.z0; z <= st.z1; z += 1) {
        for (let x = 10; x <= 65; x += 1) {
          const isOuter = x <= 14 || x >= 61;
          const n = hash3(x >> 1, y >> 1, z >> 1);
          if (isOuter && y <= st.topY - 2 && n > 0.35) {
            setV(g, x, y, z, PAL.SOIL_BANK, 'soil');
          } else {
            const isMoss = (y === st.topY && (isOuter || (z === st.z0 && n > 0.72)));
            const col = isMoss
              ? (n > 0.6 ? PAL.MOSS_BRIGHT : PAL.MOSS_DEEP)
              : (n > 0.65 ? PAL.STONE_LIGHT : n > 0.25 ? PAL.STONE_MID : PAL.STONE_DARK);
            setV(g, x, y, z, col, isMoss ? 'foliage' : 'stone');
          }
        }
      }
    }
  }

  // Side riverstone cheek walls framing the steps
  for (const wx of [9, 66]) {
    for (let z = 6; z <= 46; z += 1) {
      const f = (z - 6) / 40;
      const wallH = Math.round(33 - f * 18);
      for (let y = 0; y <= wallH; y += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const n = hash3(wx + dx, y >> 1, z >> 1);
          const isMoss = y === wallH && n > 0.52;
          setV(g, wx + dx, y, z, isMoss ? PAL.MOSS_BRIGHT : n > 0.5 ? PAL.STONE_MID : PAL.STONE_DARK, isMoss ? 'foliage' : 'stone');
        }
      }
    }
  }

  // 2. Wide flat worn scrubbing slab on lower landing (x = 18..57, z = 29..42, y = 19..20)
  for (let z = 29; z <= 42; z += 1) {
    for (let x = 18; x <= 57; x += 1) {
      const n = hash3(x >> 1, 20, z >> 1);
      setV(g, x, 19, z, PAL.STONE_DARK, 'stone');
      setV(g, x, 20, z, n > 0.35 ? PAL.SLAB_WORN : PAL.STONE_LIGHT, 'stone');
    }
  }

  // Folded damp linen cloth resting on left of scrubbing slab
  for (let z = 32; z <= 38; z += 1) {
    for (let x = 22; x <= 32; x += 1) {
      setV(g, x, 21, z, (x + z) % 3 === 0 ? PAL.CLOTH_OCHRE : PAL.CLOTH_CREAM, 'fabric');
      if (x >= 24 && x <= 30 && z >= 33 && z <= 37) {
        setV(g, x, 22, z, PAL.CLOTH_CREAM, 'fabric');
      }
    }
  }

  // Carved wooden laundry beating paddle resting across right edge of scrubbing slab
  for (let z = 31; z <= 43; z += 1) {
    const isHandle = z >= 39;
    const hw = isHandle ? 1 : 3;
    for (let dx = -hw; dx <= hw; dx += 1) {
      setV(g, 48 + dx, 21, z, isHandle ? PAL.OAK_DARK : PAL.OAK_MID, 'timber');
      if (!isHandle && Math.abs(dx) <= 2) setV(g, 48 + dx, 22, z, PAL.OAK_LIGHT, 'timber');
    }
  }

  // 3. Dry watertight stone catch-basin at the foot of the steps (x = 12..63, z = 46..74, y = 0..14)
  for (let y = 0; y <= 14; y += 1) {
    for (let z = 46; z <= 74; z += 1) {
      for (let x = 12; x <= 63; x += 1) {
        const isWall = x <= 16 || x >= 59 || z <= 49 || z >= 70;
        if (y >= 3 && !isWall) continue;
        const n = hash3(x >> 1, y >> 1, z >> 1);
        const isMoss = y === 14 && isWall && n > 0.62;
        const col = isMoss
          ? (n > 0.8 ? PAL.MOSS_BRIGHT : PAL.MOSS_DEEP)
          : y <= 2
            ? PAL.STONE_DARK
            : (n > 0.62 ? PAL.STONE_LIGHT : PAL.STONE_MID);
        setV(g, x, y, z, col, isMoss ? 'foliage' : 'stone');
      }
    }
  }

  return g;
}

function buildHandle(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const rawGrid = buildGrid();
  opts.inspectGrid?.(rawGrid, 'root');
  const meshGrid = lod >= 1 ? rawGrid.downsample(2) : rawGrid;
  const mesh = meshGrid.meshWithBakedAO();
  const s = mesh.stats || {};
  return {
    assetId: entryId,
    entryId,
    spec,
    buffers: mesh.buffers,
    bounds: mesh.bounds,
    stats: {
      vertexCount: s.vertexCount ?? 0,
      triangleCount: s.triangleCount ?? 0,
      quadCount: s.quadCount ?? 0,
      drawCalls: s.drawCalls ?? mesh.buffers.length,
      solidVoxels: s.solidVoxels ?? 0,
      distinctColorCount: s.distinctColorCount ?? 0,
      voxelSizeMeters: meshGrid.voxelSizeMeters,
      hasBakedAO: Boolean(s.hasBakedAO ?? true),
    },
    fluidContainers,
    interactionSockets,
    atomicSpec,
    disposed: false,
    isDisposed: false,
    dispose() {
      this.disposed = true;
      this.isDisposed = true;
    },
  };
}

export function build(idOrOpts = {}, maybeOpts) {
  return buildHandle(idOrOpts, maybeOpts);
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return buildHandle(idOrOpts, maybeOpts);
}

export default Object.freeze({
  entryId,
  ASSET_ID,
  spec,
  fluidContainers,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
