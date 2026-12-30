import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_clay_plate_rough';
export const VOXEL_SIZE = 0.00625;
export const SUB_KIND = 'clay_tableware';
export const DISPLAY_NAME_ZH = '粗坯素陶平盘';
export const DISPLAY_NAME_EN = 'Rough Clay Plate';
export const MATERIAL_KEYS = Object.freeze(['tile']);
export const dryShell = true;
export const dryShellOnly = true;

export const fluidContainers = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', SUB_KIND]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind: SUB_KIND,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(baseHex, amount, x, y, z) {
  const delta = Math.round((hash3(x, y, z) - 0.5) * 2 * amount);
  const r = Math.max(0, Math.min(255, ((baseHex >>> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((baseHex >>> 8) & 255) + Math.round(delta * 0.85)));
  const b = Math.max(0, Math.min(255, (baseHex & 255) + Math.round(delta * 0.72)));
  return (r << 16) | (g << 8) | b;
}

const CLAY_WELL = [0xb37752, 0xa56945, 0xbf835d, 0x995e3c];
const CLAY_RIM = [0xc9916b, 0xbb825b, 0xd19b74, 0xa86f4b];
const CLAY_FOOT = [0x8d5839, 0x7e4d30, 0x9a6242];

function downsampleLod1(src) {
  const nw = Math.max(1, Math.ceil(src.dimX / 2));
  const nh = Math.max(1, Math.ceil(src.dimY / 2));
  const nd = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nw, nh, nd, src.voxelSizeMeters * 2);
  const keys = src.materialKeys || MATERIAL_KEYS;
  for (let y = 0; y < nh; y++) {
    for (let z = 0; z < nd; z++) {
      for (let x = 0; x < nw; x++) {
        const counts = new Map();
        for (let dy = 0; dy < 2; dy++) {
          for (let dz = 0; dz < 2; dz++) {
            for (let dx = 0; dx < 2; dx++) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const val = src.cells[sx + sz * src.dimX + sy * src.dimX * src.dimZ];
              if (!val) continue;
              const mk = keys[(val >>> 24) - 1] || MATERIAL_KEYS[0];
              const k = `${mk}:${val & 0xffffff}`;
              counts.set(k, (counts.get(k) || 0) + 1);
            }
          }
        }
        if (counts.size === 0) continue;
        let best = null;
        let bestN = -1;
        for (const [k, n] of counts) {
          if (n > bestN) {
            bestN = n;
            best = k;
          }
        }
        const [mk, rgbStr] = best.split(':');
        dst.set(x, y, z, Number(rgbStr), mk);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const lod = ctx?.lodLevel ?? ctx?.lod ?? 0;

  const g = grid(44, 12, 44, VOXEL_SIZE);
  const cx = 21.5;
  const cz = 21.5;
  const outerR = 19.2; // ~39 voxels diameter = 0.24375m

  for (let z = 0; z < 44; z++) {
    for (let x = 0; x < 44; x++) {
      const r = Math.hypot(x - cx, z - cz);
      const ang = Math.atan2(z - cz, x - cx);
      const handWobble = 0.25 * Math.sin(ang * 5.0) + 0.15 * Math.cos(ang * 9.0);
      if (r > outerR + handWobble) continue;

      // Cross-section profile: recessed foot ring -> shallow eating well -> gently upturned wide rim
      let yBottom;
      let yTop;
      if (r < 9.5) {
        yBottom = 1;
        yTop = 2;
      } else if (r < 12.2) {
        yBottom = 0; // solid circular foot ring touches gy = 0
        yTop = 2;
      } else if (r < 15.2) {
        const u = (r - 12.2) / 3.0;
        yBottom = Math.round(u * 1.4);
        yTop = Math.round(2 + u * 1.8);
      } else {
        const u = Math.min(1, (r - 15.2) / Math.max(0.1, outerR - 15.2));
        yBottom = Math.round(1.6 + u * 1.8);
        yTop = Math.min(5, Math.round(4 + u * 1.2));
      }

      // Crisp concentric wheel-thrown ridges in color modulation
      const ring = Math.sin(r * 1.7) > 0.35 ? 1 : 0;

      for (let y = yBottom; y <= yTop; y++) {
        let color;
        if (y === 0) {
          color = jitterHex(CLAY_FOOT[Math.floor(hash3(x, y, z) * CLAY_FOOT.length)], 9, x, y, z);
        } else if (r >= 13.5) {
          const ri = (ring + Math.floor(hash3(x + 3, y, z + 7) * (CLAY_RIM.length - 1))) % CLAY_RIM.length;
          color = jitterHex(CLAY_RIM[ri], 10, x, y, z);
        } else {
          const wi = (ring + Math.floor(hash3(x + 5, y, z + 2) * (CLAY_WELL.length - 1))) % CLAY_WELL.length;
          color = jitterHex(CLAY_WELL[wi], 9, x, y, z);
        }
        g.set(x, y, z, color, 'tile');
      }
    }
  }

  g.pruneFloatingVoxels();

  const targetGrid = lod >= 1 ? downsampleLod1(g) : g;
  return finish(id, targetGrid, ctx, {
    category: 'prop',
    subKind: SUB_KIND,
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
    fluidContainers,
    furnishingMeta,
    atomicSpec,
    fluidSources: [],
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
  packId: 'pack_props_common_everyday_containers',
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'prop',
  subKind: SUB_KIND,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
  furnishingMeta,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
