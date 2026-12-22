/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/standalone/w8_atomic_c10_frm_domed_tall_haystack.js
 * Wave S2W8D-AN05 standalone mastercraft prop:
 * `c10_frm_domed_tall_haystack` (高耸干草垛)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c10_frm_domed_tall_haystack';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.032;
const DIM_X = 68;
const DIM_Y = 84;
const DIM_Z = 68;

const MATERIAL_KEYS = Object.freeze([
  'thatch',
  'timber',
  'fabric',
  'soil',
  'iron',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'haystack_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.92, y: 0, z: 0.45 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0.88, z: 0.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.92, y: 0, z: 0.45 }) }),
  }),
  Object.freeze({
    id: 'haystack_rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0, z: 1.05 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0.42, z: 0.62 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0, z: 1.05 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'haystack_resource',
      kind: 'resource',
      socket: 'haystack_resource',
      at: Object.freeze([0.56, 0.88, 0.25]),
    }),
    Object.freeze({
      id: 'haystack_rest',
      kind: 'rest',
      socket: 'haystack_rest',
      at: Object.freeze([-0.15, 0.42, 0.62]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '高耸干草垛',
  nameEn: 'Domed Tall Thatched Haystack',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['farm', 'haystack', 'straw', 'pitchfork', 'resource', 'rest']),
});

const PAL = Object.freeze({
  SOIL_DARK: 0x453525,
  SOIL_MID: 0x5c4732,
  STRAW_DARK: 0x9c7b2b,
  STRAW_MID: 0xc29e3a,
  STRAW_LIGHT: 0xdcc05a,
  STRAW_BRIGHT: 0xeed87c,
  OAK_DARK: 0x4f341d,
  OAK_MID: 0x6f4a2a,
  TWINE: 0x7d653e,
  IRON_TINE: 0x3b3f45,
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

function haystackRadius(y) {
  if (y < 24) return 18.5 + Math.sin((y / 24) * Math.PI * 0.5) * 4.2;
  if (y < 66) {
    const t = (y - 24) / 42;
    return 22.7 * Math.pow(1 - t, 0.72);
  }
  return 0;
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 34;
  const cz = 34;

  // 1. Packed earth ring & loose fallen straw skirt grounded at y = 0..2
  for (let dz = -25; dz <= 25; dz += 1) {
    for (let dx = -25; dx <= 25; dx += 1) {
      const d = Math.hypot(dx, dz);
      const n = hash3(cx + dx, 0, cz + dz);
      if (d <= 24.5) {
        setV(g, cx + dx, 0, cz + dz, n > 0.45 ? PAL.SOIL_MID : PAL.SOIL_DARK, 'soil');
        if (d > 17 && n > 0.52) {
          setV(g, cx + dx, 1, cz + dz, n > 0.78 ? PAL.STRAW_LIGHT : PAL.STRAW_MID, 'thatch');
        }
      }
    }
  }

  // 2. Domed conical thatched golden-straw body (y = 1..66)
  for (let y = 1; y <= 66; y += 1) {
    const r = haystackRadius(y);
    const isBand = y === 18 || y === 36 || y === 50;
    const isLayerEdge = y % 7 === 0 && y > 10 && y < 60;
    for (let dz = -24; dz <= 24; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const d = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        const tuft = Math.sin(angle * 11 + y * 0.4) * 0.7 + (hash3(cx + dx, y, cz + dz) - 0.5) * 1.1;
        const rMax = r + (isLayerEdge ? 0.9 : 0) + tuft;
        if (d > rMax) continue;
        // Hollow inner core to keep solid voxel count lean while staying fully watertight
        if (y > 2 && y < 62 && d < r - 3.6) continue;

        const n = hash3(cx + dx, y >> 1, cz + dz);
        if (isBand && d >= rMax - 1.3) {
          setV(g, cx + dx, y, cz + dz, PAL.TWINE, 'fabric');
        } else {
          const col = n > 0.78 ? PAL.STRAW_BRIGHT : n > 0.45 ? PAL.STRAW_LIGHT : n > 0.18 ? PAL.STRAW_MID : PAL.STRAW_DARK;
          setV(g, cx + dx, y, cz + dz, col, 'thatch');
        }
      }
    }
  }

  // 3. Central protruding oak anchor pole (y = 0..81)
  for (let y = 0; y <= 81; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.hypot(dx, dz) <= 1.5) {
          setV(g, cx + dx, y, cz + dz, dx + dz > 0 ? PAL.OAK_MID : PAL.OAK_DARK, 'timber');
        }
      }
    }
  }
  // Twine peak cap knot at y = 66..68
  for (let y = 66; y <= 68; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) <= 2.3) setV(g, cx + dx, y, cz + dz, PAL.TWINE, 'fabric');
      }
    }
  }

  // 4. Wooden-handled iron pitchfork leaning against front-right side of haystack
  for (let s = 0; s <= 40; s += 1) {
    const t = s / 40;
    const px = cx + 22 - t * 6.5;
    const py = 1 + t * 38;
    const pz = cz + 14 - t * 4.5;
    setV(g, px, py, pz, s % 4 === 0 ? PAL.OAK_DARK : PAL.OAK_MID, 'timber');
    setV(g, px + 0.6, py, pz, PAL.OAK_MID, 'timber');
  }
  // Three forged-iron pitchfork tines stuck into lower straw mound
  const forkBaseX = cx + 22;
  const forkBaseZ = cz + 14;
  for (let tx = -2; tx <= 2; tx += 1) {
    setV(g, forkBaseX + tx, 9, forkBaseZ, PAL.IRON_TINE, 'iron');
    if (tx === -2 || tx === 0 || tx === 2) {
      for (let ty = 1; ty <= 8; ty += 1) {
        setV(g, forkBaseX + tx, ty, forkBaseZ, PAL.IRON_TINE, 'iron');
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
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
