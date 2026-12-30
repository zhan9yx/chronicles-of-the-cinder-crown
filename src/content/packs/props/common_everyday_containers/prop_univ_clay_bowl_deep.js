import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_clay_bowl_deep';
export const VOXEL_SIZE = 0.00625;
export const SUB_KIND = 'clay_tableware';
export const DISPLAY_NAME_ZH = '素陶深腹大碗';
export const DISPLAY_NAME_EN = 'Deep Unglazed Clay Bowl';
export const MATERIAL_KEYS = Object.freeze(['tile', 'soil']);
export const DEFAULT_RECIPE = 'simmering_herb_stew';
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'hemisphere',
    capacity_ml: 650,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    rim_y: 0.10625,
    min: Object.freeze([-0.0875, 0.01875, -0.0875]),
    max: Object.freeze([0.0875, 0.10625, 0.0875]),
    defaultRecipe: DEFAULT_RECIPE,
  }),
]);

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
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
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

const CLAY_PAL = [0xb5744e, 0xa36440, 0xc2835c, 0x945836, 0xaa6e49];
const CLAY_RIM = [0xc98c66, 0xbc7f59, 0x9a603e];
const CLAY_INNER = [0x8f5b3d, 0x7e4f34, 0x9c6748];
const SOOT_SOIL = [0x4f382b, 0x3f2c22, 0x5e4334, 0x6b4b38];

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

  const g = grid(36, 22, 36, VOXEL_SIZE);
  const cx = 17.5;
  const cz = 17.5;
  const H = 16; // 17 voxels tall = 0.10625m

  for (let y = 0; y <= H; y++) {
    const t = Math.max(0, (y - 2) / (H - 2));
    // Thick foot ring -> broad rounded peasant bowl belly -> rolled rim (~0.194m dia)
    const outerR = y <= 2
      ? 7.2 + y * 0.45
      : 8.2 + 7.2 * Math.sin(t * Math.PI * 0.52);
    const innerR = y <= 3 ? -1 : outerR - (y >= H - 1 ? 1.85 : 1.7);
    const throwRing = Math.sin(y * 1.85) * 0.16;

    for (let z = 0; z < 36; z++) {
      for (let x = 0; x < 36; x++) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > outerR + throwRing) continue;
        // Dry hollow interior cavity for y >= 4
        if (y >= 4 && r < innerR) continue;
        // Recessed underside within thick circular foot ring
        if (y === 0 && r < 5.3) continue;

        let color;
        let matKey = 'tile';

        const sootPatch = y <= 4 && (y <= 1 || hash3(x + 13, y, z + 7) > (0.35 + y * 0.14));
        if (sootPatch && r > outerR - 2.1) {
          const si = Math.floor(hash3(x, y + 3, z) * SOOT_SOIL.length);
          color = jitterHex(SOOT_SOIL[si], 9, x, y, z);
          matKey = 'soil';
        } else if (y === H) {
          const ri = Math.floor(hash3(x + 5, y, z + 3) * CLAY_RIM.length);
          color = jitterHex(CLAY_RIM[ri], 10, x, y, z);
          matKey = 'tile';
        } else if (y >= 4 && r < outerR - 1.1) {
          const ii = Math.floor(hash3(x + 9, y, z + 2) * CLAY_INNER.length);
          color = jitterHex(CLAY_INNER[ii], 9, x, y, z);
          matKey = 'tile';
        } else {
          const band = (Math.sin(y * 1.65) > 0.3 ? 1 : 0) + Math.floor(hash3(x, y, z) * (CLAY_PAL.length - 1));
          color = jitterHex(CLAY_PAL[band % CLAY_PAL.length], 10, x, y, z);
          matKey = 'tile';
        }

        g.set(x, y, z, color, matKey);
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
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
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
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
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
