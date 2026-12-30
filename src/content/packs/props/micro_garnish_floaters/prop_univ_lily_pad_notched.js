import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_lily_pad_notched';
export const VOXEL_SIZE = 0.00625;
export const subKind = 'water_botanical';
export const displayNameZh = '缺口睡莲圆叶';
export const displayNameEn = 'Notched Lily Pad';

const ALLOWED_KEYS = Object.freeze(['foliage']);

export const buoyancy = Object.freeze({
  density_kg_m3: 460,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'pond_still_water',
  'marsh_water',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', subKind, buoyancy.mount_mode]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mixHex(a, b, t) {
  const k = clamp01(t);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  );
}

const LEAF_DARK = [0x1c4523, 0x224d26, 0x275629, 0x1e4a2a, 0x2d5b28];
const LEAF_MID = [0x2e6b30, 0x357632, 0x3b7d34, 0x327036, 0x418235, 0x38782d];
const LEAF_BRIGHT = [0x4c913b, 0x569c40, 0x62a644, 0x4b8e3d, 0x5ca03d];
const VEIN_HEX = [0x6bb04d, 0x76ba54, 0x5da444, 0x80c05a];
const UNDER_HEX = [0x4c2d28, 0x5a342a, 0x3f3324, 0x334724, 0x63392e];
const RIM_TINT = [0x6d5630, 0x7a5132, 0x586629, 0x4f782b];

function downsampleLod1(src, nextVoxelSize) {
  const dx = Math.max(1, Math.ceil(src.dimX / 2));
  const dy = Math.max(1, Math.ceil(src.dimY / 2));
  const dz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(dx, dy, dz, nextVoxelSize);
  for (let y = 0; y < dy; y += 1) {
    for (let z = 0; z < dz; z += 1) {
      for (let x = 0; x < dx; x += 1) {
        let bestCount = 0;
        let bestCell = 0;
        const counts = new Map();
        for (let oy = 0; oy < 2; oy += 1) {
          for (let oz = 0; oz < 2; oz += 1) {
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              const sy = y * 2 + oy;
              const sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (cell === 0) continue;
              const c = (counts.get(cell) || 0) + 1;
              counts.set(cell, c);
              if (c > bestCount) {
                bestCount = c;
                bestCell = cell;
              }
            }
          }
        }
        if (bestCell !== 0) {
          const matId = (bestCell >>> 24) & 0xff;
          const rgb = bestCell & 0xffffff;
          const key = src.materialKeys[matId - 1] || ALLOWED_KEYS[0];
          dst.set(x, y, z, rgb, key);
        }
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildGrid() {
  const W = 30;
  const H = 18;
  const D = 30;
  const g = grid(W, H, D, VOXEL_SIZE);

  const cx = 14.5;
  const cz = 14.5;
  const baseRadius = 12.6;
  const notchAngle = 0.62;
  const numVeins = 11;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);

      let da = Math.abs(ang - notchAngle);
      if (da > Math.PI) da = Math.PI * 2 - da;

      // Subtle wavy botanical perimeter
      const lobeWave = Math.sin(ang * 7.0 + 0.4) * 0.42 + Math.cos(ang * 13.0 - 0.8) * 0.22;
      const maxR = baseRadius + lobeWave;

      // Crisp V-shaped radial notch cut into the pad
      const notchHalf = 0.26 + Math.max(0, (r - 1.5) / maxR) * 0.14;
      if (r > 1.2 && da < notchHalf) continue;
      if (r > maxR) continue;

      const rn = r / maxR;
      const n = hash3(x, 1, z);

      // Gentle bowl curvature and ruffled upturned margin
      const rimCurl = rn > 0.72 ? Math.pow((rn - 0.72) / 0.28, 1.55) * 2.15 : 0;
      const ruffle = rn > 0.68 ? Math.sin(ang * 10.0 + 1.1) * 0.45 * ((rn - 0.68) / 0.32) : 0;
      const notchLip = r > 1.4 && da < notchHalf + 0.14 ? 0.55 : 0;

      // Radial vein ribs fanning outward from center
      const veinPhase = Math.cos(ang * numVeins + Math.sin(r * 0.16) * 0.35);
      const isVein = rn > 0.12 && rn < 0.94 && veinPhase > 0.90;
      const secondaryVein = rn > 0.35 && rn < 0.92 && Math.cos(ang * numVeins * 2.0 + 0.2) > 0.94;

      const topFloat = 1.6 + rimCurl + ruffle + notchLip + (isVein ? 0.85 : secondaryVein ? 0.35 : 0);
      const yTop = Math.min(H - 2, Math.max(1, Math.round(topFloat)));
      const yBot = rn < 0.24 ? 0 : rn < 0.76 ? 0 : Math.max(0, Math.floor(rimCurl * 0.55));

      for (let y = yBot; y <= yTop; y += 1) {
        let hex;
        if (y === 0 && rn < 0.82) {
          hex = UNDER_HEX[(Math.floor(n * UNDER_HEX.length) + x + z) % UNDER_HEX.length];
        } else if (y < yTop) {
          const t = clamp01(rn * 0.7 + n * 0.3);
          hex = mixHex(LEAF_DARK[(x + z) % LEAF_DARK.length], UNDER_HEX[z % UNDER_HEX.length], t * 0.38);
        } else if (isVein) {
          hex = VEIN_HEX[(x * 3 + z) % VEIN_HEX.length];
        } else if (secondaryVein) {
          hex = mixHex(LEAF_BRIGHT[(x + z) % LEAF_BRIGHT.length], VEIN_HEX[0], 0.48);
        } else if (rn > 0.88 && n > 0.45) {
          hex = mixHex(LEAF_MID[(x + z) % LEAF_MID.length], RIM_TINT[(x * 2 + z) % RIM_TINT.length], 0.46);
        } else if (rn < 0.18) {
          hex = mixHex(VEIN_HEX[1], LEAF_MID[0], rn / 0.18);
        } else {
          const band = clamp01(rn * 0.85 + Math.sin(ang * 4.0) * 0.12 + (n - 0.5) * 0.22);
          if (band < 0.42) {
            hex = LEAF_DARK[(x * 5 + z * 3) % LEAF_DARK.length];
          } else if (band < 0.76) {
            hex = LEAF_MID[(x * 3 + z * 5) % LEAF_MID.length];
          } else {
            hex = LEAF_BRIGHT[(x + z * 2) % LEAF_BRIGHT.length];
          }
          // Subtle blotchy organic mottling
          const mottle = Math.sin(x * 0.65) * Math.cos(z * 0.62);
          if (mottle > 0.55) {
            hex = mixHex(hex, 0x71b34e, 0.28);
          } else if (mottle < -0.58) {
            hex = mixHex(hex, 0x1a3e21, 0.26);
          }
        }
        g.set(x, y, z, hex, 'foliage');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  return finish(id, g, ctx, {
    buoyancy,
    suggestedRecipeTags,
    materialKeys: ALLOWED_KEYS,
    atomicSpec,
    dryShell: true,
    dryShellOnly: true,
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
  name: displayNameZh,
  nameEn: displayNameEn,
  category: 'prop',
  subKind,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: ALLOWED_KEYS,
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'micro_garnish', subKind, buoyancy.mount_mode]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
