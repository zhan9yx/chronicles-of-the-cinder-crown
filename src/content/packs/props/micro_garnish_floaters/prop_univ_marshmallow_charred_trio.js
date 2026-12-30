import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_marshmallow_charred_trio';
export const VOXEL_SIZE = 0.00625;
export const SUB_KIND = 'marshmallow';
export const DISPLAY_NAME_ZH = '焦糖微烤棉花糖组';
export const DISPLAY_NAME_EN = 'Charred Marshmallow Trio';
export const MATERIAL_KEYS = Object.freeze(['plaster', 'soil']);

export const buoyancy = Object.freeze({
  density_kg_m3: 270,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'campfire_cocoa',
  'hot_cocoa_foam_marshmallow',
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
  const g = Math.max(0, Math.min(255, ((baseHex >>> 8) & 255) + Math.round(delta * 0.9)));
  const b = Math.max(0, Math.min(255, (baseHex & 255) + Math.round(delta * 0.8)));
  return (r << 16) | (g << 8) | b;
}

const SOFT_CORE = [0xfbf3e4, 0xf2e3c8, 0xe7cfa6, 0xd8b47d];
const AMBER_CRUST = [0xc28341, 0xa8682b, 0x8d501d, 0x733c15];
const CHAR_SOIL = [0x3d2318, 0x2c1912, 0x4f2f20, 0x221510, 0x5c3824];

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

function sculptCharredPuff(g, cx, cy, cz, rx, ry, rz, charAngle, charAmount) {
  const b = Math.ceil(Math.max(rx, ry, rz) + 2);
  const cosA = Math.cos(charAngle);
  const sinA = Math.sin(charAngle);
  for (let dy = -b; dy <= b; dy++) {
    for (let dz = -b; dz <= b; dz++) {
      for (let dx = -b; dx <= b; dx++) {
        const u = dx / rx;
        const v = dz / rz;
        const w = dy / ry;
        const r = Math.pow(u * u + v * v, 1.5) + Math.pow(Math.abs(w), 3.0);
        if (r > 1.0 + (hash3(dx + 13, dy + 7, dz + 3) - 0.5) * 0.08) continue;

        const gx = Math.round(cx + dx);
        const gy = Math.round(cy + dy);
        const gz = Math.round(cz + dz);
        if (gx < 0 || gy < 0 || gz < 0 || gx >= g.dimX || gy >= g.dimY || gz >= g.dimZ) continue;

        const dirSide = (dx * cosA + dz * sinA) / rx;
        const blister = Math.sin(gx * 1.1 + gz * 0.8) * Math.cos(gy * 1.3 - gx * 0.6) * 0.28;
        const heat = (w * 0.58 + dirSide * 0.36 + Math.sqrt(r) * 0.35 + blister) * charAmount;

        let color;
        let matKey = 'plaster';
        if (heat > 0.72) {
          const ci = Math.floor(hash3(gx, gy + 11, gz) * CHAR_SOIL.length);
          color = jitterHex(CHAR_SOIL[ci], 9, gx, gy, gz);
          matKey = 'soil';
        } else if (heat > 0.42) {
          const ai = Math.min(AMBER_CRUST.length - 1, Math.floor((heat - 0.42) * 12));
          color = jitterHex(AMBER_CRUST[ai], 10, gx, gy, gz);
          matKey = heat > 0.58 ? 'soil' : 'plaster';
        } else {
          const si = Math.min(SOFT_CORE.length - 1, Math.floor(Math.max(0, heat) * 8));
          color = jitterHex(SOFT_CORE[si], 7, gx, gy, gz);
          matKey = 'plaster';
        }
        g.set(gx, gy, gz, color, matKey);
      }
    }
  }
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const lod = ctx?.lodLevel ?? ctx?.lod ?? 0;

  const g = grid(32, 20, 32, VOXEL_SIZE);

  // Trio nestled in a compact roasted pyramid-triangle overlapping by 1-2 voxels
  sculptCharredPuff(g, 12.2, 3.6, 13.8, 4.1, 3.7, 4.1, 0.4, 1.05);
  sculptCharredPuff(g, 18.8, 3.3, 14.2, 4.0, 3.4, 4.0, -0.8, 0.92);
  sculptCharredPuff(g, 15.5, 4.8, 18.4, 4.2, 4.1, 4.0, 1.9, 1.15);

  // Ensure bottom base reaches gy = 0 solidly with no floating fragments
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
