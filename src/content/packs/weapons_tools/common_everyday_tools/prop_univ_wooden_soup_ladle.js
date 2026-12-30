import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_wooden_soup_ladle';
export const VOXEL_SIZE = 0.00625;

// Grid >= 24x12x20 for tabletop dish_tableware check
const GRID_W = 54;
const GRID_H = 16;
const GRID_D = 20;
const ALLOWED_MATS = Object.freeze(['timber', 'endgrain']);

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

function timberColor(x, y, z, inner) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const g = Math.sin(x * 0.45 + z * 0.9) * 10;
  const d = inner ? -14 : 6;
  return rgb(146 + g + d + n, 102 + g * 0.72 + d * 0.65 + n, 58 + g * 0.45 + d * 0.4 + n);
}

function endgrainColor(x, y, z, accent) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const r = accent ? 10 : -4;
  return rgb(172 + r + n, 130 + r * 0.8 + n, 82 + r * 0.55 + n);
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['surface']),
    tags: Object.freeze(['dish_tableware', 'common_everyday', 'kitchen_tool']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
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

  const bx = 10;
  const bz = 10;
  const outerR = 7.6; // ~15 vox = 0.095m bowl diameter
  const innerR = 5.6;

  // Deep carved 100% hollow dry empty wooden ladle bowl (y=0..8)
  for (let y = 0; y <= 8; y++) {
    const t = y / 8;
    // Hemispherical profile curving up from flat resting foot at y=0
    const ro = Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t))) * outerR;
    const ri = y <= 1 ? 0 : Math.sqrt(Math.max(0, 1 - (1 - (y - 1.6) / 6.4) ** 2)) * innerR;
    const isRim = y === 8;
    for (let x = Math.floor(bx - ro); x <= Math.ceil(bx + ro); x++) {
      for (let z = Math.floor(bz - ro); z <= Math.ceil(bz + ro); z++) {
        const d = Math.hypot(x - bx, z - bz);
        if (d <= ro + 0.25 && (y <= 1 || d >= ri)) {
          if (x < 0 || x >= GRID_W || z < 0 || z >= GRID_D) continue;
          const useEndgrain = isRim || (d < innerR - 1 && y === 1);
          g.set(
            x, y, z,
            useEndgrain ? endgrainColor(x, y, z, isRim) : timberColor(x, y, z, d < ri + 1.1),
            useEndgrain ? 'endgrain' : 'timber'
          );
        }
      }
    }
  }
  // Flatten resting bottom slightly at y=0
  for (let x = bx - 3; x <= bx + 3; x++) {
    for (let z = bz - 3; z <= bz + 3; z++) {
      if (Math.hypot(x - bx, z - bz) <= 3.2) {
        g.set(x, 0, z, endgrainColor(x, 0, z, false), 'endgrain');
      }
    }
  }

  // Curved cranked neck & angled long handle x=17..51 rising gently from bowl rim to pot-rim hook
  const steps = 110;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = 16 + t * 35; // ends at x=51 (~0.32m total length)
    let y;
    if (t < 0.16) {
      // Gentle upward crank from bowl rim (y=7.5 -> y=9.5)
      y = 7.2 + Math.sin((t / 0.16) * (Math.PI / 2)) * 2.3;
    } else if (t < 0.9) {
      // Slightly rising handle
      y = 9.5 + ((t - 0.16) / 0.74) * 3.0;
    } else {
      // Downward pot-rim hook at end
      const u = (t - 0.9) / 0.1;
      y = 12.5 - u * 4.5;
    }
    const halfZ = t < 0.2 ? 1.6 : (t > 0.85 ? 1.4 : 1.15);
    const ix = Math.round(x);
    const iy = Math.round(y);
    for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz++) {
      if (Math.abs(dz) <= halfZ + 0.15) {
        const z = bz + dz;
        const isEnd = t > 0.94;
        g.set(ix, iy, z, isEnd ? endgrainColor(ix, iy, z, true) : timberColor(ix, iy, z, Math.abs(dz) < 0.5), isEnd ? 'endgrain' : 'timber');
        if (t < 0.95) {
          g.set(ix, Math.max(0, iy - 1), z, timberColor(ix, iy - 1, z, false), 'timber');
        }
      }
    }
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
  packId: 'pack_weapons_common_everyday_tools',
  name: '长柄整木汤勺',
  nameEn: 'Carved Wooden Ladle',
  category: 'dish_tableware',
  subKind: 'kitchen_tool',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  standardId: 'prop.dish_tableware',
  materialKeys: ALLOWED_MATS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['dish_tableware', 'common_everyday', 'kitchen_tool']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
