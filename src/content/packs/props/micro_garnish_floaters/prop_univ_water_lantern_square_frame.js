import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_water_lantern_square_frame';
export const VOXEL_SIZE = 0.008;
export const subKind = 'water_lantern';
export const displayNameZh = '木框糊纸浮灯';
export const displayNameEn = 'Timber-Frame Paper Float Lantern';

const ALLOWED_KEYS = Object.freeze(['timber', 'fabric', 'emissive_rune']);

export const buoyancy = Object.freeze({
  density_kg_m3: 430,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'festival_canal_water',
  'courtyard_fountain',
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

const CEDAR = [0x5d3b22, 0x6b4528, 0x4f311b, 0x764d2d, 0x462b17, 0x805635];
const WASHI = [0xf8eed8, 0xf5e5c4, 0xf2dbb2, 0xeed1a0, 0xfbf4e4, 0xf7e8c9];
const WICK_GLOW = [0xffd86b, 0xffad33];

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
  const H = 20;
  const D = 28;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Projecting wooden float raft deck with cross skids (y=0..1)
  for (let z = 5; z <= 22; z += 1) {
    for (let x = 5; x <= 22; x += 1) {
      const isCorner = (x === 5 || x === 22) && (z === 5 || z === 22);
      if (isCorner) continue;
      const isOuter = x === 5 || x === 22 || z === 5 || z === 22;
      const isSkid = (x >= 7 && x <= 8) || (x >= 19 && x <= 20) || (z >= 7 && z <= 8) || (z >= 19 && z <= 20);
      const baseHex = CEDAR[(x * 3 + z * 5) % CEDAR.length];
      g.set(x, 0, z, isSkid ? mixHex(baseHex, 0x3b2413, 0.32) : baseHex, 'timber');
      if (!isOuter) {
        const plank = (z % 4 === 0) ? mixHex(baseHex, 0x2f1c0e, 0.38) : mixHex(baseHex, 0x8b603b, 0.16);
        g.set(x, 1, z, plank, 'timber');
      }
    }
  }

  // Inner lantern frame bounds: x/z in [8..19], y in [2..15]
  const minX = 8;
  const maxX = 19;
  const minZ = 8;
  const maxZ = 19;
  const yTop = 15;

  // 4 corner timber posts + lower sill + mid cross lattice + top rim
  for (let y = 2; y <= yTop; y += 1) {
    for (let z = minZ; z <= maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const onXEdge = x === minX || x === maxX;
        const onZEdge = z === minZ || z === maxZ;
        if (!onXEdge && !onZEdge) continue;

        const isCornerPost = onXEdge && onZEdge;
        const isRail = y === 2 || y === 8 || y === yTop || y === yTop - 1;
        const isCenterMullion = (x === 13 || x === 14) || (z === 13 || z === 14);
        const edgeDist = Math.min(Math.abs(x - 13.5), Math.abs(z - 13.5));

        if (isCornerPost || isRail) {
          const hex = CEDAR[(x + y * 2 + z) % CEDAR.length];
          g.set(x, y, z, y === yTop ? mixHex(hex, 0x8b5d38, 0.25) : hex, 'timber');
        } else if (isCenterMullion && y > 2 && y < yTop - 1 && (x === 13 || z === 13)) {
          g.set(x, y, z, mixHex(CEDAR[(x + y) % CEDAR.length], 0x3b2413, 0.22), 'timber');
        } else if (y > 2 && y < yTop - 1) {
          // Inset warm glowing washi paper panel
          const dyFromCenter = Math.abs(y - 6.5) / 6.5;
          const warmT = clamp01(1.0 - (dyFromCenter * 0.65 + edgeDist * 0.08));
          const pHex = mixHex(WASHI[(x + y + z) % WASHI.length], 0xffd78c, warmT * 0.55);
          g.set(x, y, z, pHex, 'fabric');
        }
      }
    }
  }

  // Slight overhanging upper eave rim
  for (let z = minZ - 1; z <= maxZ + 1; z += 1) {
    for (let x = minX - 1; x <= maxX + 1; x += 1) {
      const onRim = x === minX - 1 || x === maxX + 1 || z === minZ - 1 || z === maxZ + 1;
      const isOuterCorner = (x === minX - 1 || x === maxX + 1) && (z === minZ - 1 || z === maxZ + 1);
      if (onRim && !isOuterCorner) {
        g.set(x, yTop, z, CEDAR[(x + z) % CEDAR.length], 'timber');
      }
    }
  }

  // Interior timber candle pedestal + compact 2-voxel glowing wick (hollow interior above)
  for (let z = 12; z <= 15; z += 1) {
    for (let x = 12; x <= 15; x += 1) {
      g.set(x, 2, z, CEDAR[(x + z) % CEDAR.length], 'timber');
    }
  }
  g.set(13, 3, 13, 0xf2e4c7, 'fabric');
  g.set(14, 3, 13, 0xead8b5, 'fabric');
  g.set(13, 3, 14, 0xead8b5, 'fabric');
  g.set(14, 3, 14, 0xe5d1ab, 'fabric');
  g.set(13, 4, 13, 0xf7ecd5, 'fabric');
  g.set(14, 4, 14, 0xf0e0c0, 'fabric');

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
