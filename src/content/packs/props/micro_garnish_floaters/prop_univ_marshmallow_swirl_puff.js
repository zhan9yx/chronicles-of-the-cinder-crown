import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_marshmallow_swirl_puff';
export const VOXEL_SIZE = 0.00625;
export const SUB_KIND = 'marshmallow';
export const DISPLAY_NAME_ZH = '双色棉花糖圆团';
export const DISPLAY_NAME_EN = 'Swirl Marshmallow Puff';
export const MATERIAL_KEYS = Object.freeze(['plaster', 'glaze']);

export const buoyancy = Object.freeze({
  density_kg_m3: 260,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'hot_cocoa_foam_marshmallow',
  'sweet_cream_tea',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', SUB_KIND, buoyancy.mount_mode]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(baseHex, amount, x, y, z) {
  const h = hash3(x, y, z);
  const delta = Math.round((h - 0.5) * 2 * amount);
  const r = Math.max(0, Math.min(255, ((baseHex >>> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((baseHex >>> 8) & 255) + Math.round(delta * 0.92)));
  const b = Math.max(0, Math.min(255, (baseHex & 255) + Math.round(delta * 0.9)));
  return (r << 16) | (g << 8) | b;
}

const VANILLA_BAND = [0xfef9f0, 0xf8eedf, 0xf0e1cc, 0xe8d5b8];
const ROSE_BAND = [0xf5a8b8, 0xe8899f, 0xda7089, 0xf8c3cf];
const SUGAR_GLAZE = [0xfffdf9, 0xfbe6ec, 0xf6d3de];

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

  const g = grid(32, 20, 32, VOXEL_SIZE);
  const cx = 15.5;
  const cz = 15.5;

  // Twisted 4-rope helical meringue/marshmallow swirl puff tapering into a peak
  for (let y = 0; y <= 14; y++) {
    const t = y / 14;
    const baseRadius = 7.4 * (1 - 0.62 * Math.pow(t, 1.35)) + 0.6 * Math.sin(t * Math.PI);
    const twist = t * Math.PI * 2.1;

    for (let z = 0; z < 32; z++) {
      for (let x = 0; x < 32; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx) + twist;

        // 4 fluted spiral lobes
        const flute = 0.85 * Math.cos(angle * 4.0) * (1 - 0.3 * t);
        const outerR = Math.max(0.9, baseRadius + flute);
        if (r > outerR) continue;

        const lobeWave = Math.sin(angle * 2.0);
        const isRose = lobeWave > 0.08;
        const isRidge = Math.cos(angle * 4.0) > 0.52;
        const isSugarSpeck = r > outerR - 1.1 && hash3(x, y, z) > 0.72;

        let color;
        let matKey = 'plaster';

        if (isSugarSpeck || (isRidge && t > 0.35)) {
          const gi = Math.floor(hash3(x + 4, y + 7, z) * SUGAR_GLAZE.length);
          color = jitterHex(SUGAR_GLAZE[gi], 8, x, y, z);
          matKey = 'glaze';
        } else if (isRose) {
          const ri = Math.floor(hash3(x, y + 3, z + 5) * ROSE_BAND.length);
          color = jitterHex(ROSE_BAND[ri], 10, x, y, z);
          matKey = r > outerR - 1.4 && y >= 7 ? 'glaze' : 'plaster';
        } else {
          const vi = Math.floor(hash3(x + 11, y, z + 2) * VANILLA_BAND.length);
          color = jitterHex(VANILLA_BAND[vi], 8, x, y, z);
          matKey = 'plaster';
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
    buoyancy,
    suggestedRecipeTags,
    atomicSpec,
    fluidContainers: [],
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
  packId: 'pack_props_micro_garnish_floaters',
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'prop',
  subKind: SUB_KIND,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'micro_garnish', SUB_KIND, buoyancy.mount_mode]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
