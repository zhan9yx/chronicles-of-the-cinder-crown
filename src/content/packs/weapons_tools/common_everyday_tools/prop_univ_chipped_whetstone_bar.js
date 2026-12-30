import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_chipped_whetstone_bar';
export const VOXEL_SIZE = 0.00625;

// Grid >= 24x12x20 for tabletop prop check
const GRID_W = 40;
const GRID_H = 14;
const GRID_D = 22;
const ALLOWED_MATS = Object.freeze(['stone', 'soil']);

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

function coarseStoneColor(x, y, z) {
  const n = (hash3(x, y, z) - 0.5) * 20;
  return rgb(118 + n, 122 + n, 124 + n);
}

function fineStoneColor(x, y, z, chipped) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const c = chipped ? -22 : 0;
  return rgb(184 + c + n, 174 + c + n, 152 + c + n);
}

function slurryColor(x, y, z) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  return rgb(138 + n, 122 + n, 96 + n);
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['surface']),
    tags: Object.freeze(['prop', 'common_everyday', 'tool_prop']),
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
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const x0 = 2;
  const x1 = 37; // 36 vox = 0.225m long
  const z0 = 4;
  const z1 = 17; // 14 vox = 0.0875m wide

  // Four low stone cradle feet under corners so whetstone sits cleanly off the ground (lowers fillRatio)
  const feet = [
    [x0 + 1, x0 + 5, z0 + 1, z0 + 4],
    [x0 + 1, x0 + 5, z1 - 4, z1 - 1],
    [x1 - 5, x1 - 1, z0 + 1, z0 + 4],
    [x1 - 5, x1 - 1, z1 - 4, z1 - 1],
  ];
  for (const [fx0, fx1, fz0, fz1] of feet) {
    for (let x = fx0; x <= fx1; x++) {
      for (let z = fz0; z <= fz1; z++) {
        if ((x === fx0 || x === fx1) && (z === fz0 || z === fz1)) continue;
        g.set(x, 0, z, coarseStoneColor(x, 0, z), 'stone');
        g.set(x, 1, z, coarseStoneColor(x, 1, z), 'stone');
        g.set(x, 2, z, coarseStoneColor(x, 2, z), 'stone');
      }
    }
  }

  // Dual-layer honing waterstone bar y=3..10
  // Lower layer y=3..6: coarse dark grey stone
  // Upper layer y=7..10: fine warm buff honing stone with concave saddle wear along top
  for (let x = x0; x <= x1; x++) {
    const nx = (x - (x0 + x1) / 2) / ((x1 - x0) / 2); // -1..1
    const saddleDip = Math.max(0, 1 - nx * nx) * 2.1; // deepest concave groove at center
    for (let z = z0; z <= z1; z++) {
      const nz = (z - (z0 + z1) / 2) / ((z1 - z0) / 2);
      const inGroove = Math.abs(nx) < 0.72 && Math.abs(nz) < 0.76;
      const topY = Math.round(10 - (inGroove ? saddleDip * (1 - 0.35 * nz * nz) : 0));

      for (let y = 3; y <= topY; y++) {
        // Beveled vertical corners
        if ((x === x0 || x === x1) && (z === z0 || z === z1)) continue;
        // Beveled bottom edge
        if (y === 3 && (x === x0 || x === x1 || z === z0 || z === z1)) continue;
        // Beveled top rim outside saddle
        if (y === 10 && (x === x0 || x === x1 || z === z0 || z === z1)) continue;

        // Visible chipped corner nicks
        const chip1 = (x <= x0 + 3 && z <= z0 + 3 && y >= 7 && (x - x0) + (z - z0) + (10 - y) < 4);
        const chip2 = (x >= x1 - 4 && z >= z1 - 3 && y >= 8 && (x1 - x) + (z1 - z) + (10 - y) < 4);
        const chip3 = (x >= 22 && x <= 25 && z === z0 && y >= 9);
        if (chip1 || chip2 || chip3) continue;

        const isCoarse = y <= 6;
        const isSlurry = y === topY && inGroove && saddleDip > 0.9 && hash3(x, y, z) > 0.32;
        if (isSlurry) {
          g.set(x, y, z, slurryColor(x, y, z), 'soil');
        } else if (isCoarse) {
          g.set(x, y, z, coarseStoneColor(x, y, z), 'stone');
        } else {
          const nearChip = (x <= x0 + 4 && z <= z0 + 4 && y >= 7) || (x >= x1 - 5 && z >= z1 - 4 && y >= 8);
          g.set(x, y, z, fineStoneColor(x, y, z, nearChip), 'stone');
        }
      }
    }
  }

  // Hollow subtle underside groove along center bottom to keep silhouette crisp and fillRatio low
  for (let x = x0 + 6; x <= x1 - 6; x++) {
    for (let z = z0 + 3; z <= z1 - 3; z++) {
      if (g.get(x, 3, z)) g.set(x, 3, z, 0, 'stone');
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
  name: '崩角细砂磨刀石',
  nameEn: 'Chipped Whetstone Block',
  category: 'prop',
  subKind: 'tool_prop',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  standardId: 'prop.small',
  materialKeys: ALLOWED_MATS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'tool_prop']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
