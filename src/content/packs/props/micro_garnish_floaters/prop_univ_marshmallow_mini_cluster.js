import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_marshmallow_mini_cluster';
export const VOXEL_SIZE = 0.00625;
export const SUB_KIND = 'marshmallow';
export const DISPLAY_NAME_ZH = '迷你棉花糖浮簇';
export const DISPLAY_NAME_EN = 'Mini Marshmallow Cluster';
export const MATERIAL_KEYS = Object.freeze(['plaster', 'glaze']);

export const buoyancy = Object.freeze({
  density_kg_m3: 240,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'hot_cocoa_foam_marshmallow',
  'campfire_cocoa',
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
  const g = Math.max(0, Math.min(255, ((baseHex >>> 8) & 255) + Math.round(delta * 0.94)));
  const b = Math.max(0, Math.min(255, (baseHex & 255) + Math.round(delta * 0.88)));
  return (r << 16) | (g << 8) | b;
}

const WHITE_PUFF = [0xfefaf2, 0xf8f1e4, 0xf0e6d5, 0xe8dbc5];
const BLUSH_PUFF = [0xfce8ea, 0xf7d7dc, 0xefc3cc, 0xe8b2be];
const TOAST_GLAZE = [0xdba76b, 0xcf9454, 0xe5b87f, 0xf4e4c9];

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

function addMiniMarshmallow(g, spec) {
  const { cx, cy, cz, rx, ry, rz, yaw, pitch, blush, toastCap } = spec;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  const bx = Math.ceil(Math.max(rx, ry, rz) + 2);
  for (let dy = -bx; dy <= bx; dy++) {
    for (let dz = -bx; dz <= bx; dz++) {
      for (let dx = -bx; dx <= bx; dx++) {
        // Rotate local coordinates into marshmallow barrel frame
        const x1 = dx * cosY - dz * sinY;
        const z1 = dx * sinY + dz * cosY;
        const y2 = dy * cosP - z1 * sinP;
        const z2 = dy * sinP + z1 * cosP;

        const u = x1 / rx;
        const v = z2 / rz;
        const w = y2 / ry;
        const radSq = u * u + v * v;
        // Rounded cylinder barrel with slightly puffed belly
        const d = Math.pow(radSq, 1.45) + Math.pow(Math.abs(w), 2.8);
        if (d > 1.0) continue;

        const gx = Math.round(cx + dx);
        const gy = Math.round(cy + dy);
        const gz = Math.round(cz + dz);
        if (gx < 0 || gy < 0 || gz < 0 || gx >= g.dimX || gy >= g.dimY || gz >= g.dimZ) continue;

        const isTop = dy >= ry * 0.45 && hash3(gx, gy, gz) > 0.25;
        let color;
        let matKey = 'plaster';
        if (toastCap && isTop) {
          const ti = Math.floor(hash3(gx + 3, gy, gz + 7) * TOAST_GLAZE.length);
          color = jitterHex(TOAST_GLAZE[ti], 10, gx, gy, gz);
          matKey = 'glaze';
        } else if (blush) {
          const bi = Math.floor(hash3(gx + 5, gy + 2, gz) * BLUSH_PUFF.length);
          color = jitterHex(BLUSH_PUFF[bi], 8, gx, gy, gz);
          matKey = isTop ? 'glaze' : 'plaster';
        } else {
          const wi = Math.floor(hash3(gx, gy + 9, gz + 4) * WHITE_PUFF.length);
          color = jitterHex(WHITE_PUFF[wi], 7, gx, gy, gz);
          matKey = isTop && hash3(gx, gy, gz) > 0.65 ? 'glaze' : 'plaster';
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

  // 5 tightly nestled mini marshmallows overlapping by 1-2 voxels so 0 floating islands
  const cluster = [
    { cx: 12.5, cy: 2.5, cz: 13.5, rx: 3.1, ry: 2.6, rz: 3.1, yaw: 0.2, pitch: 0.12, blush: false, toastCap: true },
    { cx: 17.5, cy: 2.6, cz: 13.0, rx: 3.2, ry: 2.7, rz: 3.0, yaw: -0.4, pitch: -0.1, blush: true, toastCap: false },
    { cx: 15.0, cy: 2.7, cz: 18.0, rx: 3.1, ry: 2.7, rz: 3.2, yaw: 0.5, pitch: 0.18, blush: false, toastCap: true },
    { cx: 20.0, cy: 2.3, cz: 17.2, rx: 2.8, ry: 2.4, rz: 2.8, yaw: 0.9, pitch: -0.15, blush: false, toastCap: false },
    { cx: 15.2, cy: 5.8, cz: 15.0, rx: 3.0, ry: 2.5, rz: 3.0, yaw: -0.6, pitch: 0.22, blush: true, toastCap: true },
  ];

  for (const m of cluster) {
    addMiniMarshmallow(g, m);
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
