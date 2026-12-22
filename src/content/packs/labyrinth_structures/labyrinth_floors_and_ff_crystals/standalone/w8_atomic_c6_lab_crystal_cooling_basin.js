/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/standalone/w8_atomic_c6_lab_crystal_cooling_basin.js
 * Wave S2W8D-AN03 standalone mastercraft relic:
 * `c6_lab_crystal_cooling_basin` (魔晶冷却池)
 * Tag: A-DRY-WATER-SHELL
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c6_lab_crystal_cooling_basin';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.024;
const DIM_X = 68;
const DIM_Y = 58;
const DIM_Z = 68;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'brass',
  'forged_metal',
  'emissive_rune',
  'glass',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'cooling_vat',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 280,
    rimHeightM: 0.78,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.45, 0.12, -0.45]),
      max: Object.freeze([0.45, 0.74, 0.45]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'cooling_basin_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.74, z: 0.36 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
  }),
  Object.freeze({
    id: 'cooling_valve_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.92, y: 0, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0.56, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.92, y: 0, z: 0 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cooling_basin_water',
      kind: 'water',
      socket: 'cooling_basin_water',
      at: Object.freeze([0, 0.74, 0.36]),
    }),
    Object.freeze({
      id: 'cooling_valve_control',
      kind: 'control',
      socket: 'cooling_valve_control',
      at: Object.freeze([0.62, 0.56, 0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '魔晶冷却池',
  nameEn: 'Runed Crystal Cooling Basin',
  category: 'relic',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['labyrinth', 'crystal', 'cooling_basin', 'brass', 'A-DRY-WATER-SHELL']),
});

// Warm basalt, brass, amber, gold & rose-violet palette (zero cyan/blue voxels)
const PAL = Object.freeze({
  BASALT_DARK: 0x2f2d2c,
  BASALT_MID: 0x45413e,
  BASALT_LIGHT: 0x5c5752,
  BRASS_DARK: 0x8a6926,
  BRASS_MID: 0xb9903a,
  BRASS_BRIGHT: 0xe0b95a,
  IRON_DARK: 0x2a2928,
  IRON_EDGE: 0x474442,
  AMBER_DEEP: 0xb85f14,
  AMBER_BRIGHT: 0xf09b28,
  GOLD_CORE: 0xffd766,
  VIOLET_DEEP: 0x7c2d6e,
  VIOLET_MID: 0xa84896,
  VIOLET_BRIGHT: 0xd16ec0,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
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

  const cx = 34;
  const cz = 34;

  // 1. Stepped octagonal basalt foundation & dry watertight hollow vat (y = 0..32)
  for (let y = 0; y <= 32; y += 1) {
    const rOuter = y < 4 ? 26.8 : y < 26 ? 22.8 : y < 29 ? 24.4 : 25.2;
    const rInner = y >= 5 ? 18.0 : 0;
    for (let z = 4; z <= 63; z += 1) {
      for (let x = 4; x <= 63; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const od = octDist(dx, dz);
        if (od > rOuter) continue;
        if (y >= 5 && od < rInner) continue;

        const n = hash3(x >> 1, y >> 1, z >> 1);
        let col = n > 0.68 ? PAL.BASALT_LIGHT : n > 0.28 ? PAL.BASALT_MID : PAL.BASALT_DARK;
        let mat = 'stone';

        // Brass banding rings & rim trim
        if (y === 12 || y === 21 || y === 31 || (y === 32 && od > 22.5)) {
          col = y === 32 ? PAL.BRASS_BRIGHT : PAL.BRASS_MID;
          mat = 'brass';
        } else if (y === 5 && od < 19.5) {
          // Subtle dry floor drainage cross-channels in dark basalt
          col = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) ? PAL.IRON_DARK : PAL.BASALT_DARK;
          mat = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) ? 'forged_metal' : 'stone';
        }
        setV(g, x, y, z, col, mat);
      }
    }
  }

  // 2. Radial brass heat-exchange fins around outer basalt wall (8 cardinal/diagonal stations)
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    for (let y = 5; y <= 26; y += 1) {
      const finReach = 23 + (y % 4 === 0 ? 4.2 : 2.6);
      for (let r = 21.5; r <= finReach; r += 0.8) {
        const fx = cx + cosA * r;
        const fz = cz + sinA * r;
        setV(g, fx, y, fz, y % 4 === 0 ? PAL.BRASS_BRIGHT : PAL.BRASS_DARK, 'brass');
        setV(g, fx - sinA, y, fz + cosA, PAL.BRASS_MID, 'brass');
      }
    }
  }

  // 3. Pressure valve handwheel control on east face (x = 58..63, y = 20..28, z = 34)
  for (let x = 56; x <= 61; x += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        setV(g, x, 23 + dy, cz + dz, x === 61 ? PAL.BRASS_BRIGHT : PAL.IRON_DARK, x === 61 ? 'brass' : 'forged_metal');
      }
    }
  }
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    const vy = 23 + Math.sin(a) * 4.2;
    const vz = cz + Math.cos(a) * 4.2;
    setV(g, 62, vy, vz, PAL.BRASS_BRIGHT, 'brass');
    if (i % 6 === 0) {
      for (let t = 0; t <= 1; t += 0.35) {
        setV(g, 62, 23 + Math.sin(a) * 4.2 * t, cz + Math.cos(a) * 4.2 * t, PAL.BRASS_MID, 'brass');
      }
    }
  }

  // 4. Four corner rune crystal spires (warm amber/gold & rose-violet, zero cyan/blue)
  const spireSpecs = [
    { x: cx - 18, z: cz - 18, h: 24, amber: true },
    { x: cx + 18, z: cz - 18, h: 21, amber: false },
    { x: cx - 18, z: cz + 18, h: 19, amber: false },
    { x: cx + 18, z: cz + 18, h: 25, amber: true },
  ];
  for (const sp of spireSpecs) {
    // Brass socket collar on basin rim
    for (let y = 30; y <= 34; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.hypot(dx, dz) <= 3.3) setV(g, sp.x + dx, y, sp.z + dz, PAL.BRASS_DARK, 'brass');
        }
      }
    }
    // Faceted tapering rune crystal spire
    for (let h = 0; h < sp.h; h += 1) {
      const f = h / sp.h;
      const r = Math.max(0.7, 3.0 * (1 - f * 0.78));
      const y = 33 + h;
      const leanX = Math.sign(cx - sp.x) * f * 1.8;
      const leanZ = Math.sign(cz - sp.z) * f * 1.8;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) <= r * 1.35) {
            const isCore = f > 0.6 || (dx === 0 && dz === 0);
            const col = sp.amber
              ? (isCore ? PAL.GOLD_CORE : f > 0.3 ? PAL.AMBER_BRIGHT : PAL.AMBER_DEEP)
              : (isCore ? PAL.VIOLET_BRIGHT : f > 0.3 ? PAL.VIOLET_MID : PAL.VIOLET_DEEP);
            setV(g, sp.x + leanX + dx, y, sp.z + leanZ + dz, col, isCore ? 'emissive_rune' : 'glass');
          }
        }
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
