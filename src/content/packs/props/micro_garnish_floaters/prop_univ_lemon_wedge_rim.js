import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_lemon_wedge_rim';
export const VOXEL_SIZE = 0.00625;
export const SUB_KIND = 'citrus_slice';
export const DISPLAY_NAME_ZH = '杯沿柠檬月牙瓣';
export const DISPLAY_NAME_EN = 'Rim-Clip Lemon Wedge';
export const MATERIAL_KEYS = Object.freeze(['foliage', 'glaze']);

export const buoyancy = Object.freeze({
  density_kg_m3: 840,
  mount_mode: 'rim_clip',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'citrus_mint_infusion',
  'coastal_tonic',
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
  const b = Math.max(0, Math.min(255, (baseHex & 255) + Math.round(delta * 0.7)));
  return (r << 16) | (g << 8) | b;
}

const RIND = [0xe8c41c, 0xd9b014, 0xf2d130, 0xc7a312];
const PITH = [0xf8f5ea, 0xf0ead6, 0xe7dfc5];
const PULP = [0xfae352, 0xf0ce35, 0xfdec76, 0xe3bd28, 0xf5da46];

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
  const R = 9.2; // ~18-19 voxels wide (~0.115m)

  // Standing crescent lemon wedge curving upward with a carved rim-clip notch underneath
  for (let y = 0; y <= 11; y++) {
    for (let z = 0; z < 32; z++) {
      for (let x = 0; x < 32; x++) {
        const dx = x - cx;
        const dy = 9.0 - y; // inverted circle center above so rind sits cleanly at gy=0
        const dz = z - cz;
        const rInPlane = Math.hypot(dx, dy);
        if (rInPlane > R) continue;
        if (y > 9.8) continue;

        // Tapered wedge cross-section along Z (thicker at curved rind, narrower at top pulp spine)
        const rindFactor = Math.max(0, Math.min(1, rInPlane / R));
        const halfThickZ = 1.6 + 3.2 * Math.pow(rindFactor, 1.3);
        if (Math.abs(dz) > halfThickZ) continue;

        // Open glass-rim mounting slit through the straight top pulp chord (y=4..10),
        // keeping the thick curved outer peel/pith spine solidly connected at y=0..3
        if (Math.abs(dx) <= 1.15 && y >= 4 && y <= 10) continue;

        // Restrict yellow outer peel strictly to the curved outer arc (never bleed across dz cut faces)
        const isRind = rInPlane >= R - 1.35;
        const isPith = !isRind && rInPlane >= R - 2.55;
        const ang = Math.atan2(dy, dx);
        const isMembrane = !isRind && !isPith && Math.abs(Math.sin(ang * 4.5)) < 0.14;

        // Subtle micro-voxel relief: recess glossy pulp segments slightly inside flat cut faces
        if (!isRind && !isPith && !isMembrane && Math.abs(dz) > halfThickZ - 0.72) continue;

        let color;
        let matKey = 'foliage';
        if (isRind) {
          const ri = Math.floor(hash3(x, y, z) * RIND.length);
          color = jitterHex(RIND[ri], 12, x, y, z);
          matKey = 'foliage';
        } else if (isPith || isMembrane) {
          const pi = Math.floor(hash3(x + 3, y, z + 5) * PITH.length);
          color = jitterHex(PITH[pi], 6, x, y, z);
          matKey = 'foliage';
        } else {
          const ji = Math.floor(hash3(x + 9, y + 2, z) * PULP.length);
          color = jitterHex(PULP[ji], 11, x, y, z);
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
