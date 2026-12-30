import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_clay_jug_handled';
export const VOXEL_SIZE = 0.008;
export const SUB_KIND = 'clay_tableware';
export const DISPLAY_NAME_ZH = '单耳素陶水罐';
export const DISPLAY_NAME_EN = 'Handled Clay Water Jug';
export const MATERIAL_KEYS = Object.freeze(['tile', 'soil']);
export const DEFAULT_RECIPE = 'well_water';
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 1800,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    rim_y: 0.264,
    min: Object.freeze([-0.064, 0.024, -0.064]),
    max: Object.freeze([0.064, 0.264, 0.064]),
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

const CLAY_PAL = [0xb2734d, 0xa16440, 0xc0825a, 0x945938, 0xaa6e49];
const CLAY_RIM = [0xc98d66, 0xba7f59, 0x9c613e];
const CLAY_INNER = [0x6e452e, 0x5d3926, 0x7d4f35];
const KILN_SOIL = [0x50382a, 0x422d22, 0x5f4434, 0x6d4e3b];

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

function jugRadius(y) {
  if (y <= 2) return 6.4 + y * 0.45;
  if (y <= 15) return 7.3 + 3.1 * Math.sin(((y - 2) / 13) * Math.PI * 0.58);
  if (y <= 24) return 10.2 - 5.1 * Math.pow((y - 15) / 9, 1.15);
  if (y <= 29) return 5.1 - 0.1 * Math.sin(((y - 24) / 5) * Math.PI);
  return 5.1 + (y - 29) * 0.55; // gently flared rolled lip
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const lod = ctx?.lodLevel ?? ctx?.lod ?? 0;

  const g = grid(32, 36, 32, VOXEL_SIZE);
  const cx = 15.5;
  const cz = 15.5;
  const H = 32; // 33 voxels = 0.264m tall

  // 1. Bulbous water jug body with short constricted neck and dry hollow cavity
  for (let y = 0; y <= H; y++) {
    const outerR = jugRadius(y);
    const innerR = y <= 2 ? -1 : Math.max(2.6, outerR - 1.65);
    const throwRing = Math.sin(y * 1.45) * 0.18;

    for (let z = 0; z < 32; z++) {
      for (let x = 0; x < 32; x++) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > outerR + throwRing) continue;
        if (y >= 3 && r < innerR) continue;
        if (y === 0 && r < 4.5) continue;

        let color;
        let matKey = 'tile';
        const isKilnGrime = y <= 8 && r > outerR - 1.6 && (y <= 2 || hash3(x + 19, y, z + 3) > (0.28 + y * 0.08));

        if (isKilnGrime) {
          color = jitterHex(KILN_SOIL[Math.floor(hash3(x, y, z) * KILN_SOIL.length)], 9, x, y, z);
          matKey = 'soil';
        } else if (y >= H - 1) {
          color = jitterHex(CLAY_RIM[Math.floor(hash3(x + 3, y, z + 9) * CLAY_RIM.length)], 10, x, y, z);
          matKey = 'tile';
        } else if (y >= 3 && r < outerR - 1.05) {
          color = jitterHex(CLAY_INNER[Math.floor(hash3(x + 7, y, z + 2) * CLAY_INNER.length)], 8, x, y, z);
          matKey = 'tile';
        } else {
          const band = (Math.sin(y * 1.35) > 0.35 ? 1 : 0) + Math.floor(hash3(x, y, z) * (CLAY_PAL.length - 1));
          color = jitterHex(CLAY_PAL[band % CLAY_PAL.length], 10, x, y, z);
          matKey = 'tile';
        }

        g.set(x, y, z, color, matKey);
      }
    }
  }

  // 2. Sturdy arched single loop ear handle on -X side anchored solidly into shoulder & neck
  const hSteps = 44;
  for (let i = 0; i <= hSteps; i++) {
    const t = i / hSteps;
    const hy = 18.0 + t * 12.2;
    const attachR = jugRadius(hy) - 1.0;
    const archOut = Math.sin(t * Math.PI) * 5.2;
    const hx = cx - attachR - archOut;
    const hz = cz;

    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy + dz * dz > 1.7) continue;
          const gx = Math.round(hx + dx);
          const gy = Math.round(hy + dy);
          const gz = Math.round(hz + dz);
          if (gx < 0 || gy < 0 || gz < 0 || gx >= 32 || gy >= 36 || gz >= 32) continue;
          const col = jitterHex(CLAY_PAL[Math.floor(hash3(gx, gy, gz) * CLAY_PAL.length)], 9, gx, gy, gz);
          g.set(gx, gy, gz, col, 'tile');
        }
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
