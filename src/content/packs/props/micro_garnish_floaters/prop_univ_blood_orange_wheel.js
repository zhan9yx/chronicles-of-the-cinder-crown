import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_blood_orange_wheel';
export const VOXEL_SIZE = 0.00625;
export const SUB_KIND = 'citrus_slice';
export const DISPLAY_NAME_ZH = '红橙薄片装饰';
export const DISPLAY_NAME_EN = 'Blood Orange Wheel Slice';
export const MATERIAL_KEYS = Object.freeze(['foliage', 'glaze']);

export const buoyancy = Object.freeze({
  density_kg_m3: 860,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'mulled_wine_spice',
  'citrus_mint_infusion',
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
  const g = Math.max(0, Math.min(255, ((baseHex >>> 8) & 255) + Math.round(delta * 0.72)));
  const b = Math.max(0, Math.min(255, (baseHex & 255) + Math.round(delta * 0.78)));
  return (r << 16) | (g << 8) | b;
}

const RIND = [0xb8381d, 0x9c2816, 0xd44b22, 0x872014];
const PITH = [0xf6dfd8, 0xecc9c4, 0xf9ebe6];
const RUBY_PULP = [0x9e1526, 0xba1c2e, 0x7d0f1e, 0xd42c36, 0xc94228];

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
  const outerR = 9.8; // ~20 voxels diameter (~0.125m)

  // Jewel-toned blood orange wheel with mottled crimson-to-amber pulp and pink-stained pith
  for (let z = 0; z < 32; z++) {
    for (let x = 0; x < 32; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      if (r > outerR + 0.22 * Math.cos(ang * 15.0)) continue;

      const rNorm = r / outerR;
      const yLift = Math.round(0.8 * rNorm * rNorm);
      const thick = rNorm > 0.86 ? 3 : 2;

      for (let dy = 0; dy < thick; dy++) {
        const y = yLift + dy;
        const isCore = r < 1.6;
        const isMembrane = r >= 1.6 && r < outerR - 1.75 && Math.abs(Math.sin(ang * 4.5)) < 0.12;
        const isPith = r >= outerR - 1.95 && r < outerR - 0.95;
        const isRind = r >= outerR - 0.95;

        let color;
        let matKey = 'foliage';
        if (isRind) {
          const ri = Math.floor(hash3(x, y, z) * RIND.length);
          color = jitterHex(RIND[ri], 12, x, y, z);
          matKey = 'foliage';
        } else if (isPith || isCore || isMembrane) {
          const pi = Math.floor(hash3(x + 3, y, z + 7) * PITH.length);
          color = jitterHex(PITH[pi], 7, x, y, z);
          matKey = 'foliage';
        } else {
          // Radial crimson blush stronger near outer pulp arc, fiery amber flecks inner
          const mottle = Math.sin(ang * 3.0 + r * 0.8) * 0.5 + 0.5;
          const idx = rNorm > 0.55 || mottle > 0.6 ? Math.floor(hash3(x, y, z) * 3) : 3 + Math.floor(hash3(x, y, z) * 2);
          color = jitterHex(RUBY_PULP[idx], 13, x, y, z);
          matKey = 'glaze';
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
