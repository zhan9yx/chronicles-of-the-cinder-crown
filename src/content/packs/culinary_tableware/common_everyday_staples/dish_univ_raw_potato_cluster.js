import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_raw_potato_cluster';
export const VOXEL_SIZE = 0.008;

const GRID_W = 30;
const GRID_H = 18;
const GRID_D = 28;
const ALLOWED_MATS = Object.freeze(['soil', 'plaster']);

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

function sculptPotato(g, spec) {
  const { cx, cy, cz, rx, ry, rz, yaw, seed, eyes } = spec;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const pad = Math.ceil(Math.max(rx, ry, rz) + 2);

  for (let y = Math.max(0, Math.floor(cy - pad)); y <= Math.min(GRID_H - 1, Math.ceil(cy + pad)); y++) {
    for (let z = Math.max(0, Math.floor(cz - pad)); z <= Math.min(GRID_D - 1, Math.ceil(cz + pad)); z++) {
      for (let x = Math.max(0, Math.floor(cx - pad)); x <= Math.min(GRID_W - 1, Math.ceil(cx + pad)); x++) {
        const dx0 = x - cx;
        const dz0 = z - cz;
        const lx = dx0 * c - dz0 * s;
        const lz = dx0 * s + dz0 * c;
        const ly = y - cy;

        const lump = 1.0 + Math.sin(lx * 0.52 + seed) * 0.08 + Math.cos(lz * 0.48 - seed) * 0.07;
        const d2 = (lx / (rx * lump)) ** 2 + (ly / (ry * lump)) ** 2 + (lz / (rz * lump)) ** 2;
        if (d2 > 1.0) continue;

        let isEye = false;
        for (let i = 0; i < eyes.length; i++) {
          const e = eyes[i];
          const ed = (x - e[0]) ** 2 + (y - e[1]) ** 2 + (z - e[2]) ** 2;
          if (ed <= 1.25) {
            isEye = true;
            break;
          }
        }
        // Carve slight depression at potato eye dimples on surface
        if (isEye && d2 > 0.72) {
          g.set(x, y, z, rgb(88 + (hash3(x, y, z) - 0.5) * 14, 62 + (hash3(x, y, z) - 0.5) * 12, 38), 'soil');
          continue;
        }

        const n = hash3(x + seed * 3, y, z) - 0.5;
        const dirtNoise = Math.sin(x * 0.42 + seed) * Math.cos(z * 0.39 - y * 0.35);
        const isScuffed = ly > 0.3 && dirtNoise > 0.32;
        if (isScuffed) {
          // Pale yellowish potato skin showing where soil rubbed off
          g.set(x, y, z, rgb(216 + n * 18, 188 + n * 18, 128 + n * 16), 'plaster');
        } else {
          // Earthy brown-ochre soil-dusted potato skin
          const dark = ly < -0.5 ? -26 : (ly > 1.0 ? 14 : 0);
          g.set(x, y, z, rgb(156 + dark + n * 28, 118 + dark * 0.8 + n * 24, 72 + dark * 0.5 + n * 18), 'soil');
        }
      }
    }
  }
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['dish_tableware', 'common_everyday', 'produce_raw']),
    mounts: Object.freeze(['hand_r', 'surface']),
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
  g.materialKeys = ['soil'];
  g._matIndexByKey = new Map([['soil', 1]]);

  // Large potato grounded at y=0
  sculptPotato(g, {
    cx: 11, cy: 3.6, cz: 12.5,
    rx: 6.2, ry: 4.1, rz: 4.8,
    yaw: 0.28, seed: 2,
    eyes: [[12, 7, 11], [7, 5, 13], [15, 4, 15]],
  });

  // Medium potato nestled closely against large one at y=0
  sculptPotato(g, {
    cx: 19.5, cy: 3.2, cz: 15.5,
    rx: 5.0, ry: 3.7, rz: 4.1,
    yaw: -0.55, seed: 7,
    eyes: [[20, 6, 15], [18, 4, 18]],
  });

  // Small round potato tucked in front pocket against both
  sculptPotato(g, {
    cx: 14.5, cy: 2.5, cz: 19.0,
    rx: 3.8, ry: 3.0, rz: 3.5,
    yaw: 0.9, seed: 13,
    eyes: [[14, 5, 19], [16, 4, 21]],
  });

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
  packId: 'pack_culinary_common_everyday_staples',
  name: '带土土豆三枚',
  nameEn: 'Earthy Potato Trio',
  category: 'dish_tableware',
  subKind: 'produce_raw',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: ALLOWED_MATS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['dish_tableware', 'common_everyday', 'produce_raw']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
