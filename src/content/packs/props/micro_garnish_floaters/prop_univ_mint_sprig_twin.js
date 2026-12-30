import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_mint_sprig_twin';
export const VOXEL_SIZE = 0.00625;
export const SUB_KIND = 'herb_sprig';
export const DISPLAY_NAME_ZH = '双叶鲜薄荷嫩梢';
export const DISPLAY_NAME_EN = 'Twin-Leaf Mint Sprig';
export const MATERIAL_KEYS = Object.freeze(['foliage']);

export const buoyancy = Object.freeze({
  density_kg_m3: 420,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'citrus_mint_infusion',
  'iced_tea_mint',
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
  const r = Math.max(0, Math.min(255, ((baseHex >>> 16) & 255) + Math.round(delta * 0.72)));
  const g = Math.max(0, Math.min(255, ((baseHex >>> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (baseHex & 255) + Math.round(delta * 0.78)));
  return (r << 16) | (g << 8) | b;
}

const STEM_PAL = [0x3d7330, 0x4b873a, 0x2f5e24, 0x5c9448];
const LEAF_DARK = [0x1f6b32, 0x267d3b, 0x1a5929];
const LEAF_MID = [0x349648, 0x3ea654, 0x2b853e];
const LEAF_LIGHT = [0x58ba66, 0x67c774, 0x76d482];
const VEIN_PAL = [0x8ee094, 0x7cd184, 0x6ec276];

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

function sculptLeaf(g, baseX, baseY, baseZ, side, len, maxW, pitch) {
  for (let s = 0; s <= len; s += 0.45) {
    const t = s / len;
    // Serrated mint leaf width curve: ovate tapering to crisp pointed tip
    const serration = 1.0 + 0.14 * Math.sin(t * Math.PI * 10.0) * (t > 0.12 && t < 0.9 ? 1 : 0);
    const halfW = maxW * Math.sin(Math.pow(t, 0.72) * Math.PI) * serration;
    const archY = baseY + s * pitch - 1.6 * Math.pow(t, 2.0) + 0.8 * Math.sin(t * Math.PI);
    const leafX = baseX + side * (s * 0.95);

    const stepsW = Math.ceil(halfW + 0.5);
    for (let w = -stepsW; w <= stepsW; w += 0.5) {
      if (Math.abs(w) > halfW + 0.15) continue;
      // Gentle cupped cross-section + raised central midrib & herringbone veins
      const absW = Math.abs(w) / Math.max(0.5, halfW);
      const cupY = archY + 0.75 * absW * absW;
      const veinDist = Math.abs(((t * 5.0 - absW * 1.1) % 1.0 + 1.0) % 1.0 - 0.5);
      const isMidrib = Math.abs(w) < 0.55;
      const isSideVein = veinDist < 0.13 && t > 0.12 && t < 0.88;

      const gx = Math.round(leafX);
      const gy = Math.max(0, Math.round(cupY));
      const gz = Math.round(baseZ + w);
      if (gx < 0 || gy < 0 || gz < 0 || gx >= g.dimX || gy >= g.dimY || gz >= g.dimZ) continue;

      let color;
      if (isMidrib) {
        const vi = Math.floor(hash3(gx, gy, gz) * VEIN_PAL.length);
        color = jitterHex(VEIN_PAL[vi], 8, gx, gy, gz);
      } else if (isSideVein) {
        const li = Math.floor(hash3(gx + 2, gy, gz + 5) * LEAF_LIGHT.length);
        color = jitterHex(LEAF_LIGHT[li], 9, gx, gy, gz);
      } else if (absW > 0.72) {
        const di = Math.floor(hash3(gx, gy + 3, gz) * LEAF_DARK.length);
        color = jitterHex(LEAF_DARK[di], 10, gx, gy, gz);
      } else {
        const mi = Math.floor(hash3(gx + 7, gy, gz + 2) * LEAF_MID.length);
        color = jitterHex(LEAF_MID[mi], 10, gx, gy, gz);
      }

      g.set(gx, gy, gz, color, 'foliage');
      // Add subtle midrib thickness underneath so the leaf has sculptural depth
      if (isMidrib && gy > 0 && t < 0.78) {
        g.set(gx, gy - 1, gz, jitterHex(STEM_PAL[Math.floor(hash3(gx, gy, gz) * STEM_PAL.length)], 8, gx, gy - 1, gz), 'foliage');
      }
    }
  }
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const lod = ctx?.lodLevel ?? ctx?.lod ?? 0;

  const g = grid(32, 20, 32, VOXEL_SIZE);

  // Gently curving central mint stem touching gy = 0 solidly
  for (let y = 0; y <= 9; y++) {
    const t = y / 9;
    const sx = Math.round(15.5 + 0.8 * Math.sin(t * Math.PI * 0.9));
    const sz = Math.round(15.5 + 0.6 * t);
    const col = jitterHex(STEM_PAL[Math.floor(hash3(sx, y, sz) * STEM_PAL.length)], 9, sx, y, sz);
    g.set(sx, y, sz, col, 'foliage');
    if (y <= 4) {
      g.set(sx + 1, y, sz, jitterHex(STEM_PAL[0], 8, sx + 1, y, sz), 'foliage');
    }
  }

  // Twin large opposite serrated leaves fanning out Left & Right (~19 voxels total span = ~0.12m)
  sculptLeaf(g, 15.5, 4.2, 15.5, -1, 9.5, 3.8, 0.25);
  sculptLeaf(g, 16.0, 4.5, 15.8, 1, 9.5, 3.9, 0.28);

  // Small emerging upper terminal leaf pair rotated perpendicular
  sculptLeaf(g, 15.8, 8.0, 16.0, -1, 4.2, 2.0, 0.42);
  sculptLeaf(g, 16.2, 8.0, 16.0, 1, 4.2, 2.0, 0.42);

  // Apex sprout bud
  g.set(16, 10, 16, jitterHex(LEAF_LIGHT[2], 7, 16, 10, 16), 'foliage');
  g.set(16, 11, 16, jitterHex(VEIN_PAL[0], 7, 16, 11, 16), 'foliage');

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
