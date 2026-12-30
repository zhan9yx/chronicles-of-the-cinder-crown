import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_lime_slice_wheel';
export const VOXEL_SIZE = 0.00625;
export const SUB_KIND = 'citrus_slice';
export const DISPLAY_NAME_ZH = '青柠薄圆片';
export const DISPLAY_NAME_EN = 'Thin Lime Wheel Slice';
export const MATERIAL_KEYS = Object.freeze(['foliage', 'glaze']);

export const buoyancy = Object.freeze({
  density_kg_m3: 830,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'citrus_mint_infusion',
  'herb_spritz',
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
  const r = Math.max(0, Math.min(255, ((baseHex >>> 16) & 255) + Math.round(delta * 0.78)));
  const g = Math.max(0, Math.min(255, ((baseHex >>> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (baseHex & 255) + Math.round(delta * 0.72)));
  return (r << 16) | (g << 8) | b;
}

const RIND = [0x2f7c28, 0x3a9131, 0x24631e, 0x4ca33c];
const PITH = [0xebf2dc, 0xe0ebd0, 0xf3f7e8];
const PULP = [0x90d444, 0x7bc232, 0xa8e058, 0x6cb028, 0x9cd84c];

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
  const outerR = 8.4; // ~17 voxels diameter (~0.106m), smaller than lemon wheel

  // Thin crisp lime wheel with subtle saddle wave & 10 radial translucent pulp segments
  for (let z = 0; z < 32; z++) {
    for (let x = 0; x < 32; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      if (r > outerR + 0.18 * Math.sin(ang * 11.0)) continue;

      // Delicate saddle curl along X axis
      const waveY = Math.round(0.65 * Math.cos(ang * 2.0) * (r / outerR));
      const baseY = Math.max(0, 1 + waveY);
      const thick = 2;

      for (let dy = 0; dy < thick; dy++) {
        const y = baseY + dy;
        const isCore = r < 1.3;
        const isMembrane = r >= 1.3 && r < outerR - 1.5 && Math.abs(Math.sin(ang * 5.0)) < 0.13;
        const isPith = r >= outerR - 1.65 && r < outerR - 0.85;
        const isRind = r >= outerR - 0.85;

        let color;
        let matKey = 'foliage';
        if (isRind) {
          const ri = Math.floor(hash3(x, y, z) * RIND.length);
          color = jitterHex(RIND[ri], 10, x, y, z);
          matKey = 'foliage';
        } else if (isPith || isCore || isMembrane) {
          const pi = Math.floor(hash3(x + 7, y, z + 2) * PITH.length);
          color = jitterHex(PITH[pi], 6, x, y, z);
          matKey = 'foliage';
        } else {
          const ji = Math.floor(hash3(x + 4, y + 3, z + 9) * PULP.length);
          color = jitterHex(PULP[ji], 12, x, y, z);
          matKey = 'glaze';
        }
        g.set(x, y, z, color, matKey);
      }
    }
  }

  // Ensure lowest contact point reaches gy = 0 cleanly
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
