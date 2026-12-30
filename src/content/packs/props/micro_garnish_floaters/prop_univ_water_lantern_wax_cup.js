import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_water_lantern_wax_cup';
export const VOXEL_SIZE = 0.008;
export const subKind = 'water_lantern';
export const displayNameZh = '浮水蜡杯小灯';
export const displayNameEn = 'Floating Wax Cup Lantern';

const ALLOWED_KEYS = Object.freeze(['glaze', 'emissive_rune', 'plaster']);

export const buoyancy = Object.freeze({
  density_kg_m3: 520,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'garden_basin',
  'festival_canal_water',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', subKind, buoyancy.mount_mode]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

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

const CELADON = [0x6fa69d, 0x82b8ae, 0x99ccc1, 0x5c8f87, 0xb1dbd0, 0x4f7d76];
const RIM_GLAZE = [0xe8f3ed, 0xd4e8df, 0xc2ddd2, 0xf2f7f3];
const WAX = [0xf4ead3, 0xece0c3, 0xe3d3b0, 0xf9f1de, 0xdac7a1];
const WICK_GLOW = [0xffcf59, 0xffa732];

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
  const W = 28;
  const H = 18;
  const D = 28;
  const g = grid(W, H, D, VOXEL_SIZE);

  const cx = 13.5;
  const cz = 13.5;

  // Foot ring and hollow fluted porcelain-celadon lotus bowl (y=0..8)
  for (let y = 0; y <= 8; y += 1) {
    const outerProfile = [4.8, 6.2, 7.1, 7.7, 8.1, 8.4, 8.6, 8.3, 7.8][y];
    const innerProfile = y <= 1 ? 0 : [0, 0, 5.2, 5.9, 6.4, 6.8, 7.0, 6.8, 6.4][y];

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);

        // Subtle 10-lobe fluted petal scalloping on upper bowl walls
        const flute = y >= 2 ? Math.sin(ang * 10.0) * (0.28 + (y / 8) * 0.25) : 0;
        const rOut = outerProfile + flute;
        const rIn = innerProfile;

        // Scalloped lip cutout on top row
        if (y === 8 && Math.sin(ang * 10.0) < -0.25) continue;

        if (r <= rOut && r >= rIn) {
          let hex;
          if (y === 0) {
            hex = CELADON[5];
          } else if (y >= 7) {
            hex = RIM_GLAZE[(x + z + y) % RIM_GLAZE.length];
          } else {
            const t = clamp01(y / 7.0);
            const fluteShade = (Math.sin(ang * 10.0) + 1) * 0.5;
            const cBase = CELADON[(x + y * 2 + z) % CELADON.length];
            hex = mixHex(cBase, RIM_GLAZE[1], t * 0.36 + fluteShade * 0.16);
            if (r < rIn + 0.9 && y >= 2) {
              hex = mixHex(hex, 0xd9eee7, 0.24);
            }
          }
          g.set(x, y, z, hex, 'glaze');
        }
      }
    }
  }

  // Interior solidified cream wax disc (concave slight melt basin — NO static liquid)
  for (let z = 8; z <= 19; z += 1) {
    for (let x = 8; x <= 19; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r <= 5.4) {
        const yMax = r > 3.9 ? 4 : r > 2.1 ? 3 : 2;
        for (let y = 2; y <= yMax; y += 1) {
          const hex = WAX[(x * 3 + z + y) % WAX.length];
          g.set(x, y, z, y === yMax && r < 2.2 ? mixHex(hex, 0xe8b97c, 0.25) : hex, 'plaster');
        }
      }
    }
  }

  // Raised central wax wick nub + compact 2-voxel warm glowing point
  g.set(13, 3, 13, 0xe9dac0, 'plaster');
  g.set(14, 3, 13, 0xf2e6cf, 'plaster');
  g.set(13, 3, 14, 0xf2e6cf, 'plaster');
  g.set(13, 4, 13, 0xe3d1b0, 'plaster');

  g.set(13, 5, 13, WICK_GLOW[1], 'emissive_rune');
  g.set(13, 6, 13, WICK_GLOW[0], 'emissive_rune');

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
