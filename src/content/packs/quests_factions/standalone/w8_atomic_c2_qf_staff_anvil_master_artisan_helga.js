/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c2_qf_staff_anvil_master_artisan_helga.js
 * Wave 12 (S2W8D-AN07) standalone micro-voxel prop:
 * `c2_qf_staff_anvil_master_artisan_helga` (Master Artisan Helga blacksmith anvil station)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c2_qf_staff_anvil_master_artisan_helga';
export const ENTRY_ID = entryId;
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.024;
const DIM_X = 68;
const DIM_Y = 52;
const DIM_Z = 52;

const MATERIAL_KEYS = Object.freeze([
  'forged_metal',
  'iron',
  'timber',
  'endgrain',
  'leather',
  'brass',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'helga_smithing_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.86, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
  }),
  Object.freeze({
    id: 'helga_tool_surface',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.56, z: 0.24 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0.72 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'helga_smithing_station',
      kind: 'station',
      domain: 'smithing',
      socket: 'helga_smithing_station',
      at: Object.freeze([0, 0.86, 0]),
    }),
    Object.freeze({
      id: 'helga_tool_surface',
      kind: 'surface',
      socket: 'helga_tool_surface',
      at: Object.freeze([0.42, 0.56, 0.24]),
      accepts: Object.freeze(['ingot', 'hammer', 'smith_hammer', 'prospector_hammer', 'tongs', 'forging_material', 'forging_catalyst']),
      clearanceM: Object.freeze([0.42, 0.45, 0.42]),
    }),
  ]),
});
export const ATOMIC_SPEC = atomicSpec;

export const spec = Object.freeze({
  id: entryId,
  name: '赫尔加铁砧工台',
  nameEn: 'Master Artisan Helga Forged-Iron Horn Anvil',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['blacksmith', 'anvil', 'hammer', 'tongs', 'station', 'helga']),
});

const PAL = Object.freeze({
  OAK_DARK: 0x452d1a,
  OAK_MID: 0x674326,
  OAK_LIGHT: 0x875c38,
  ENDGRAIN: 0x9b7148,
  IRON_BAND: 0x26292e,
  ANVIL_DARK: 0x1e2126,
  ANVIL_MID: 0x383d45,
  ANVIL_FACE: 0x5c636e,
  HANDLE_ASH: 0x9b7c54,
  LEATHER_WRAP: 0x4b2c1a,
  BRASS_RIVET: 0xcfa748,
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

  const cx = 30;
  const cz = 24;

  // 1. Heavy iron-banded oak anvil stump grounded at y = 0..22
  for (let y = 0; y <= 22; y += 1) {
    const r = y < 3 ? 16.5 : 14.8 + Math.sin(y * 0.25) * 0.5;
    const isBand = y === 4 || y === 5 || y === 17 || y === 18;
    for (let dz = -17; dz <= 17; dz += 1) {
      for (let dx = -17; dx <= 17; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (isBand && d >= r - 1.2) {
          const isRivet = (Math.abs(dx) === 0 || Math.abs(dz) === 0) && y % 2 === 0;
          setV(g, cx + dx, y, cz + dz, isRivet ? PAL.BRASS_RIVET : PAL.IRON_BAND, isRivet ? 'brass' : 'iron');
        } else if (y === 22) {
          setV(g, cx + dx, y, cz + dz, PAL.ENDGRAIN, 'endgrain');
        } else {
          const n = hash3(cx + dx, y >> 1, cz + dz);
          setV(g, cx + dx, y, cz + dz, n > 0.65 ? PAL.OAK_LIGHT : n > 0.3 ? PAL.OAK_MID : PAL.OAK_DARK, 'timber');
        }
      }
    }
  }

  // 2. Massive forged-iron horn anvil anchored to stump top (y = 23..40)
  // Anvil feet & flared base (y = 23..26)
  for (let y = 23; y <= 26; y += 1) {
    const hw = 14 - (y - 23) * 1.4;
    const hd = 9 - (y - 23) * 0.8;
    for (let dz = -Math.ceil(hd); dz <= Math.ceil(hd); dz += 1) {
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
        setV(g, cx + dx, y, cz + dz, y === 23 ? PAL.ANVIL_DARK : PAL.ANVIL_MID, 'forged_metal');
      }
    }
  }
  // Sculpted waist (y = 27..33)
  for (let y = 27; y <= 33; y += 1) {
    const hw = 8.5 + Math.abs(y - 30) * 0.8;
    const hd = 5.4 + Math.abs(y - 30) * 0.4;
    for (let dz = -Math.ceil(hd); dz <= Math.ceil(hd); dz += 1) {
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
        setV(g, cx + dx, y, cz + dz, PAL.ANVIL_DARK, 'forged_metal');
      }
    }
  }
  // Flat hardened anvil face & heel (x = cx-12..cx+17, y = 34..40)
  for (let y = 34; y <= 40; y += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -12; dx <= 16; dx += 1) {
        if (y === 40 && Math.abs(dz) === 7) continue;
        // Hardy hole near heel
        if (y >= 38 && dx >= -9 && dx <= -7 && Math.abs(dz) <= 1) continue;
        const col = y >= 39 ? PAL.ANVIL_FACE : y >= 36 ? PAL.ANVIL_MID : PAL.ANVIL_DARK;
        setV(g, cx + dx, y, cz + dz, col, 'forged_metal');
      }
    }
  }
  // Tapering rounded bick horn protruding east (+X, x = cx+17..cx+30)
  for (let i = 0; i <= 13; i += 1) {
    const f = i / 13;
    const r = Math.max(0.8, 5.2 * (1 - f * 0.85));
    const hx = cx + 17 + i;
    const hy = 36 + f * 2.2;
    for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy += 1) {
        if (Math.hypot(dy, dz) <= r) {
          setV(g, hx, hy + dy, cz + dz, dy > 0 ? PAL.ANVIL_FACE : PAL.ANVIL_MID, 'forged_metal');
        }
      }
    }
  }

  // 3. Cross-peen blacksmith hammer resting atop anvil face
  for (let z = cz - 5; z <= cz + 6; z += 1) {
    setV(g, cx + 6, 41, z, z > cz + 3 ? PAL.LEATHER_WRAP : PAL.HANDLE_ASH, z > cz + 3 ? 'leather' : 'timber');
  }
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        setV(g, cx + 6 + dx, 41 + dy, cz - 5 + dz, dy === 2 ? PAL.ANVIL_FACE : PAL.IRON_BAND, 'forged_metal');
      }
    }
  }

  // 4. Side tongs rack on front-west side of stump
  for (let z = cz - 6; z <= cz + 6; z += 1) {
    setV(g, cx - 16, 17, z, PAL.IRON_BAND, 'iron');
    setV(g, cx - 17, 17, z, PAL.ANVIL_MID, 'iron');
  }
  for (const tz of [cz - 4, cz + 1, cz + 4]) {
    for (let y = 7; y <= 20; y += 1) {
      setV(g, cx - 17, y, tz, PAL.FORGED ?? PAL.ANVIL_MID, 'forged_metal');
      if (y > 16) setV(g, cx - 17, y, tz + 1, PAL.ANVIL_FACE, 'forged_metal');
    }
  }

  // 5. Timber & iron tool tray bench grounded at side (x = 46..61, z = 24..40, y = 0..22)
  for (const lx of [48, 59]) {
    for (const lz of [26, 38]) {
      for (let y = 0; y <= 20; y += 1) {
        setV(g, lx, y, lz, PAL.OAK_DARK, 'timber');
        setV(g, lx + 1, y, lz, PAL.OAK_MID, 'timber');
      }
    }
  }
  for (let z = 24; z <= 40; z += 1) {
    for (let x = 46; x <= 61; x += 1) {
      const isRim = x === 46 || x === 61 || z === 24 || z === 40;
      setV(g, x, 21, z, PAL.OAK_MID, 'timber');
      if (isRim) setV(g, x, 22, z, PAL.IRON_BAND, 'iron');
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
  ENTRY_ID,
  ASSET_ID,
  spec,
  interactionSockets,
  atomicSpec,
  ATOMIC_SPEC,
  build,
  buildVisual,
});
