import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_beeswax_stub_float';
export const VOXEL_SIZE = 0.00625;
export const subKind = 'floating_candle';
export const displayNameZh = '浮水蜂蜡短烛';
export const displayNameEn = 'Floating Beeswax Stub Candle';

const ALLOWED_KEYS = Object.freeze(['plaster', 'emissive_rune', 'fabric']);

export const buoyancy = Object.freeze({
  density_kg_m3: 890,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'wash_water',
  'garden_basin',
  'bathhouse_pool',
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

const HONEY_WAX = [0xdba23a, 0xc98d29, 0xe8b954, 0xb87b1f, 0xf2cf74, 0xdfb047];
const WAX_DRIP = [0xf7e097, 0xedd076, 0xe5be52, 0xf9eaad];
const WICK_HEX = [0x3b3026, 0x2a2119, 0x6b5844];
const WICK_GLOW = [0xffd86b, 0xffa832];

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

  // Chunky low cylindrical beeswax stub with base collar and honeycomb emboss band
  const maxY = 8;
  for (let y = 0; y <= maxY; y += 1) {
    const rBase = y === 0 ? 5.6 : y === 1 ? 6.0 : y === maxY ? 5.2 : 5.5;
    for (let z = 6; z <= 21; z += 1) {
      for (let x = 6; x <= 21; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);

        // Concave melt pool depression at the crown
        if (y === maxY && r < 3.6) continue;
        if (y === maxY - 1 && r < 2.2) continue;

        // Subtle honeycomb texture relief band on mid-body
        const combBand = y >= 2 && y <= 5 && ((Math.round((ang + Math.PI) * 3.0) + y) % 2 === 0);
        const rEff = rBase + (combBand ? 0.25 : 0);

        if (r <= rEff) {
          let hex;
          if (y === 0) {
            hex = HONEY_WAX[3];
          } else if (y === maxY || (y === maxY - 1 && r < 3.8)) {
            hex = WAX_DRIP[(x + z) % WAX_DRIP.length];
          } else if (combBand && r > rBase - 0.8) {
            hex = mixHex(HONEY_WAX[(x + y) % HONEY_WAX.length], 0xf7e097, 0.32);
          } else {
            const t = clamp01(y / maxY);
            hex = mixHex(HONEY_WAX[(x * 2 + z + y) % HONEY_WAX.length], 0xf2cf74, t * 0.28);
          }
          g.set(x, y, z, hex, 'plaster');
        }
      }
    }
  }

  // Thick solidified golden wax drip ribs rolling down sides
  const drips = [
    { ang: 0.4, len: 5 },
    { ang: 1.75, len: 6 },
    { ang: -0.95, len: 4 },
    { ang: -2.25, len: 6 },
    { ang: 2.85, len: 3 },
  ];
  for (const d of drips) {
    for (let i = 0; i < d.len; i += 1) {
      const y = maxY - i;
      const rad = i === d.len - 1 ? 6.1 : 5.85;
      const px = Math.round(cx + Math.cos(d.ang) * rad);
      const pz = Math.round(cz + Math.sin(d.ang) * rad);
      g.set(px, y, pz, WAX_DRIP[i % WAX_DRIP.length], 'plaster');
      if (i === d.len - 1 && y > 1) {
        g.set(px, y - 1, pz, 0xf2d170, 'plaster');
      }
    }
  }

  // Raised central wax pool boss and braided cotton wick + 2-voxel warm glow
  g.set(13, 6, 13, 0xe8bc55, 'plaster');
  g.set(14, 6, 13, 0xdfb047, 'plaster');
  g.set(13, 6, 14, 0xdfb047, 'plaster');

  g.set(13, 7, 13, WICK_HEX[2], 'fabric');
  g.set(13, 8, 13, WICK_HEX[0], 'fabric');
  g.set(13, 9, 13, WICK_HEX[1], 'fabric');

  g.set(13, 10, 13, WICK_GLOW[1], 'emissive_rune');
  g.set(13, 11, 13, WICK_GLOW[0], 'emissive_rune');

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
