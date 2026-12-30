import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_clay_cup_plain';
export const VOXEL_SIZE = 0.00625;
export const SUB_KIND = 'clay_tableware';
export const DISPLAY_NAME_ZH = '朴素小口陶盅';
export const DISPLAY_NAME_EN = 'Plain Clay Cup';
export const MATERIAL_KEYS = Object.freeze(['tile']);
export const DEFAULT_RECIPE = 'herb_tea_clear';
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 220,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    rim_y: 0.10625,
    min: Object.freeze([-0.03125, 0.0125, -0.03125]),
    max: Object.freeze([0.03125, 0.10625, 0.03125]),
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

const CLAY_PAL = [0xb67a54, 0xa86d48, 0xc28760, 0x99603d, 0xab7450];
const CLAY_RIM = [0xc9926b, 0xbe865f, 0x915b39];
const CLAY_FOOT = [0x8c5636, 0x7d4b2f, 0x986140];
const CLAY_INNER = [0x8a583b, 0x7d4d32, 0x976345];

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

  const g = grid(24, 22, 24, VOXEL_SIZE);
  const cx = 11.5;
  const cz = 11.5;
  const H = 16; // 17 voxels tall = 0.10625m

  for (let y = 0; y <= H; y++) {
    const t = y / H;
    // Wheel-thrown small tea cup: turned foot -> gentle belly swell -> slightly tapered lip
    let outerR;
    if (y <= 1) {
      outerR = 5.1 + 0.35 * y;
    } else {
      outerR = 5.5 + 1.9 * Math.sin(t * Math.PI * 0.85) - 0.55 * Math.pow(Math.max(0, t - 0.55), 1.4);
    }
    const throwRing = Math.sin(y * 1.95) * 0.18;
    const innerR = y <= 2 ? -1 : outerR - 1.35;

    for (let z = 0; z < 24; z++) {
      for (let x = 0; x < 24; x++) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > outerR + throwRing) continue;
        // Hollow interior cavity for y >= 3
        if (y >= 3 && r < innerR) continue;
        // Subtle recessed base inside foot ring at y=0
        if (y === 0 && r < 3.4) continue;

        let color;
        if (y <= 1) {
          const fi = Math.floor(hash3(x, y, z) * CLAY_FOOT.length);
          color = jitterHex(CLAY_FOOT[fi], 10, x, y, z);
        } else if (y === H) {
          const ri = Math.floor(hash3(x + 3, y, z + 5) * CLAY_RIM.length);
          color = jitterHex(CLAY_RIM[ri], 10, x, y, z);
        } else if (r < outerR - 0.9 && y >= 3) {
          // Darker dry unglazed interior wall
          const ii = Math.floor(hash3(x + 7, y, z + 2) * CLAY_INNER.length);
          color = jitterHex(CLAY_INNER[ii], 9, x, y, z);
        } else {
          // Subtle warm wheel-throwing bands on exterior
          const band = (Math.sin(y * 1.75) > 0.35 ? 1 : 0) + Math.floor(hash3(x, y, z) * (CLAY_PAL.length - 1));
          color = jitterHex(CLAY_PAL[band % CLAY_PAL.length], 10, x, y, z);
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
