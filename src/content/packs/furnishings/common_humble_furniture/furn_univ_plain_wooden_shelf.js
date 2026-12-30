import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_plain_wooden_shelf';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 74;
const GRID_H = 38;
const GRID_D = 34;
const ALLOWED_MATS = Object.freeze(['timber', 'iron']);

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function timberColor(x, y, z, dark = false) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const g = Math.sin(x * 0.35 + z * 0.5) * 9;
  const d = dark ? -18 : 6;
  return rgb(156 + g + d + n, 118 + g * 0.72 + d * 0.65 + n, 72 + g * 0.45 + d * 0.4 + n);
}

function ironColor(x, y, z, bright = false) {
  const n = (hash3(x, y, z) - 0.5) * 14;
  const b = bright ? 24 : 0;
  return rgb(70 + b + n, 74 + b + n, 82 + b + n);
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor', 'wall']),
    tags: Object.freeze(['furnishing', 'common_everyday', 'storage']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'shelf',
  surfaceTopY: 0.5625,
  supportsClutter: true,
  supportRects: Object.freeze([
    Object.freeze({ x: 0, z: 0, hx: 0.45, hz: 0.16 }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'shelf_front',
      kind: 'use',
      approachLocal: Object.freeze([0, 0, 0.78]),
      contactLocal: Object.freeze([0, 0.5625, 0.12]),
      exitLocal: Object.freeze([0, 0, 0.85]),
    }),
  ]),
  dryShell: true,
  dryShellOnly: true,
});

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const id = isObj ? ITEM_ID : (idOrOpts || ITEM_ID);
  const ctx = isObj ? idOrOpts : (maybeOpts || {});
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const x0 = 2;
  const x1 = 71; // 70 vox = 1.09375m wide
  const zBack = 2;
  const zFront = 31; // 30 vox = 0.46875m deep

  // Two vertical back mounting battens y=0..35, z=zBack..zBack+2
  const battenX = [12, 61];
  for (const bx of battenX) {
    for (let y = 0; y <= 35; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let z = zBack; z <= zBack + 2; z++) {
          g.set(bx + dx, y, z, timberColor(bx + dx, y, z, y < 2 || y === 35), 'timber');
        }
      }
    }
    // Carved wooden lower corbel brackets supporting lower shelf (resting down to minY=0)
    for (let y = 0; y <= 14; y++) {
      const reach = y < 4 ? 10 : (y < 9 ? 16 : 24);
      for (let dx = -1; dx <= 1; dx++) {
        for (let z = zBack + 2; z <= zBack + reach; z++) {
          // Hollow decorative step inside corbel
          if (y >= 4 && y <= 10 && z >= zBack + 5 && z <= zBack + reach - 5) continue;
          g.set(bx + dx, y, z, timberColor(bx + dx, y, z, dx === 0), 'timber');
        }
      }
    }
    // Upper iron L-braces under top shelf y=24..33
    for (let y = 24; y <= 32; y++) {
      g.set(bx, y, zBack + 3, ironColor(bx, y, zBack + 3, y === 28), 'iron');
    }
    for (let z = zBack + 3; z <= zBack + 20; z++) {
      g.set(bx, 32, z, ironColor(bx, 32, z, z === zBack + 12), 'iron');
    }
    // Diagonal iron brace strut
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const iz = Math.round(zBack + 3 + t * 14);
      const iy = Math.round(25 + t * 7);
      g.set(bx, iy, iz, ironColor(bx, iy, iz, true), 'iron');
    }
  }

  // Two thick chamfered plank shelves: lower y=14..16, upper y=33..35 (top = 36 * 0.015625 = 0.5625m)
  for (const [sy0, sy1, depth] of [[14, 16, zFront], [33, 35, zFront - 2]]) {
    for (let x = x0; x <= x1; x++) {
      for (let z = zBack + 2; z <= depth; z++) {
        const isFrontLip = z === depth;
        for (let y = sy0; y <= sy1; y++) {
          if (isFrontLip && y === sy0) continue; // chamfered front bottom lip
          const plankSeam = (z === 12 || z === 22) && y === sy1;
          g.set(x, y, z, timberColor(x, y, z, plankSeam || y === sy0), 'timber');
        }
      }
    }
  }

  // Back horizontal hanging rail y=10..12 connecting battens
  for (let x = battenX[0]; x <= battenX[1]; x++) {
    for (let y = 10; y <= 12; y++) {
      g.set(x, y, zBack + 1, timberColor(x, y, zBack + 1, true), 'timber');
      g.set(x, y, zBack + 2, timberColor(x, y, zBack + 2, false), 'timber');
    }
  }

  // 4 forged iron hanging hooks below lower shelf front rail
  for (const hx of [20, 31, 42, 53]) {
    for (let y = 11; y <= 14; y++) {
      g.set(hx, y, zFront - 4, ironColor(hx, y, zFront - 4, false), 'iron');
    }
    g.set(hx, 11, zFront - 3, ironColor(hx, 11, zFront - 3, true), 'iron');
    g.set(hx, 11, zFront - 2, ironColor(hx, 11, zFront - 2, true), 'iron');
    g.set(hx, 12, zFront - 2, ironColor(hx, 12, zFront - 2, true), 'iron');
  }

  // Stabilizing rear side cheek panel connecting left & right ground feet via back rail
  for (let x = x0 + 2; x <= x1 - 2; x++) {
    g.set(x, 0, zBack + 1, timberColor(x, 0, zBack + 1, true), 'timber');
    g.set(x, 1, zBack + 1, timberColor(x, 1, zBack + 1, true), 'timber');
    g.set(x, 0, zBack + 2, timberColor(x, 0, zBack + 2, true), 'timber');
  }

  g.pruneFloatingVoxels();
  const targetGrid = isLod1 ? g.downsample(2) : g;

  return finish(id, targetGrid, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_common_humble_furniture',
  name: '双层素木置物架',
  nameEn: 'Plain Wooden Wall Shelf',
  category: 'furnishing',
  subKind: 'storage',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  standardId: 'furnishing.interior',
  materialKeys: ALLOWED_MATS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['furnishing', 'common_everyday', 'storage']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
