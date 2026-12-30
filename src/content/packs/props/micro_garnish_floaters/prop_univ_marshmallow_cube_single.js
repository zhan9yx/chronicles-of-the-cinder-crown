import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_marshmallow_cube_single';
export const VOXEL_SIZE = 0.00625;
export const SUB_KIND = 'marshmallow';
export const DISPLAY_NAME_ZH = '单颗烤棉花糖方';
export const DISPLAY_NAME_EN = 'Single Toasted Marshmallow Cube';
export const MATERIAL_KEYS = Object.freeze(['plaster', 'glaze']);

export const buoyancy = Object.freeze({
  density_kg_m3: 280,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'hot_cocoa_foam_marshmallow',
  'spiced_milk_mug',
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
  const b = Math.max(0, Math.min(255, (baseHex & 255) + Math.round(delta * 0.8)));
  return (r << 16) | (g << 8) | b;
}

const CREAM_PALETTE = [0xfcf7eb, 0xf8f0de, 0xf3e7cf, 0xede0c4, 0xe8d5b3];
const TOAST_EDGE_PALETTE = [0xdba563, 0xcf934c, 0xc07f3a, 0xae6c2b, 0x9b5a22];
const CARAMEL_GLAZE_PALETTE = [0xc97b32, 0xb86a24, 0xa3581a, 0x8f4915, 0xd88d42];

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
              const idx = sx + sz * src.dimX + sy * src.dimX * src.dimZ;
              const val = src.cells[idx];
              if (!val) continue;
              const slot = val >>> 24;
              const rgb = val & 0xffffff;
              const mk = keys[slot - 1] || MATERIAL_KEYS[0];
              const k = `${mk}:${rgb}`;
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
  const half = 6.2; // ~12-13 voxels horizontal span (~0.08m)
  const height = 11.5;

  for (let y = 0; y <= 13; y++) {
    for (let z = 0; z < 32; z++) {
      for (let x = 0; x < 32; x++) {
        const dx = (x - cx) / half;
        const dz = (z - cz) / half;
        const t = y / height;
        if (t > 1.08) continue;

        // Pillowed puff waist cinch & soft domed crown
        const bulge = 1.0 + 0.08 * Math.sin(t * Math.PI) - (t > 0.7 ? Math.pow((t - 0.7) / 0.38, 2) * 0.42 : 0) - (t < 0.2 ? Math.pow((0.2 - t) / 0.2, 2) * 0.18 : 0);
        const rx = dx / bulge;
        const rz = dz / bulge;

        // Superellipse pillow profile (rounded square)
        const sDist = Math.pow(Math.abs(rx), 3.6) + Math.pow(Math.abs(rz), 3.6);
        const puffNoise = (hash3(x, y, z) - 0.5) * 0.06;
        if (sDist > 1.0 + puffNoise) continue;

        const rNorm = Math.min(1, Math.pow(sDist, 1 / 3.6));
        const topDome = t > 0.76 ? (t - 0.76) / 0.32 : 0;
        const edgeDist = Math.max(0, 1 - rNorm);
        const toastBias = topDome * 0.9 + (t > 0.55 ? (t - 0.55) * 0.7 * rNorm : 0) + (hash3(x + 11, y + 3, z + 7) - 0.5) * 0.24;

        let color;
        let matKey = 'plaster';

        if (toastBias > 0.62 && y >= 7) {
          const ci = Math.min(CARAMEL_GLAZE_PALETTE.length - 1, Math.floor(hash3(x, y + 5, z) * CARAMEL_GLAZE_PALETTE.length));
          color = jitterHex(CARAMEL_GLAZE_PALETTE[ci], 12, x, y, z);
          matKey = 'glaze';
        } else if (toastBias > 0.34 && y >= 5) {
          const ti = Math.min(TOAST_EDGE_PALETTE.length - 1, Math.floor((toastBias - 0.34) * 14 + hash3(x + 2, y, z + 9) * 1.4));
          color = jitterHex(TOAST_EDGE_PALETTE[ti], 10, x, y, z);
          matKey = rNorm > 0.75 && y >= 8 ? 'glaze' : 'plaster';
        } else {
          // Subtle toasted dimple on bottom rim & creamy pillow core
          const dimple = y <= 1 ? 3 : 0;
          const bi = Math.min(CREAM_PALETTE.length - 1, Math.floor((rNorm * 2.2 + edgeDist * 0.5 + dimple * 0.4 + hash3(x, y, z + 17) * 1.5)));
          color = jitterHex(CREAM_PALETTE[bi], 7, x, y, z);
          matKey = 'plaster';
        }

        g.set(x, y, z, color, matKey);
      }
    }
  }

  // Carved subtle sugar-blister dimples on the toasted crown
  g.clear(14, 12, 14);
  g.clear(17, 12, 17);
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
