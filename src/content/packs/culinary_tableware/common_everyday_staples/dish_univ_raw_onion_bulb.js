import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_raw_onion_bulb';
export const VOXEL_SIZE = 0.008;

const GRID_W = 28;
const GRID_H = 22;
const GRID_D = 28;
const ALLOWED_MATS = Object.freeze(['plaster', 'soil']);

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
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  const cx = 13.5;
  const cz = 13.5;

  // Short dry fibrous root disc grounded flush at y=0
  for (let z = 10; z <= 17; z++) {
    for (let x = 10; x <= 17; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d <= 2.9) {
        const n = (hash3(x, 0, z) - 0.5) * 20;
        g.set(x, 0, z, rgb(124 + n, 94 + n, 62 + n), 'soil');
      } else if (d <= 3.7 && hash3(x + 9, 0, z) > 0.58) {
        const n = (hash3(x, 1, z) - 0.5) * 18;
        g.set(x, 0, z, rgb(168 + n, 144 + n, 108 + n), 'soil');
      }
    }
  }

  // Plump ribbed golden-brown onion bulb tapering into a twisted dry neck tip
  for (let y = 1; y <= 14; y++) {
    const h = (y - 1) / 13;
    let rad;
    if (h < 0.72) {
      rad = 3.2 + Math.sin(Math.pow(h / 0.72, 0.78) * Math.PI * 0.88) * 3.8;
    } else {
      const u = (h - 0.72) / 0.28;
      rad = 4.6 * (1 - u * 0.78);
    }
    const rCeil = Math.ceil(rad + 1);
    for (let z = Math.floor(cz - rCeil); z <= Math.ceil(cz + rCeil); z++) {
      for (let x = Math.floor(cx - rCeil); x <= Math.ceil(cx + rCeil); x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        // 12 vertical papery ridges
        const rib = Math.cos(ang * 12) * 0.22;
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d > rad + rib) continue;

        const n = hash3(x, y, z) - 0.5;
        // Local peeled patch on front-right side exposing ivory onion flesh
        const isPeeled = h > 0.22 && h < 0.68 && ang > 0.15 && ang < 1.15 && d > rad - 1.25;
        if (isPeeled) {
          g.set(x, y, z, rgb(242 + n * 12, 236 + n * 12, 214 + n * 14), 'plaster');
        } else {
          const ridgeShade = Math.cos(ang * 12) * 14;
          const topWarm = h > 0.75 ? -18 : (h < 0.2 ? -14 : 0);
          g.set(
            x,
            y,
            z,
            rgb(
              186 + ridgeShade + topWarm + n * 24,
              128 + ridgeShade * 0.8 + topWarm * 0.7 + n * 20,
              64 + ridgeShade * 0.4 + n * 16
            ),
            'soil'
          );
        }
      }
    }
  }

  // Dry papery twisted stem tip y=15..17
  const stem = [
    [13, 15, 13], [14, 15, 13], [14, 15, 14],
    [14, 16, 13], [15, 16, 13],
    [15, 17, 12],
  ];
  for (let i = 0; i < stem.length; i++) {
    const [sx, sy, sz] = stem[i];
    const n = (hash3(sx, sy, sz) - 0.5) * 16;
    g.set(sx, sy, sz, rgb(146 + n, 104 + n, 58 + n), 'soil');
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
  packId: 'pack_culinary_common_everyday_staples',
  name: '干皮黄洋葱头',
  nameEn: 'Raw Yellow Onion',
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
