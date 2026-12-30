import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_tallow_candle_stub';
export const VOXEL_SIZE = 0.00625;
export const subKind = 'floating_candle';
export const displayNameZh = '牛油短残烛芯';
export const displayNameEn = 'Tallow Stub Candle';

const ALLOWED_KEYS = Object.freeze(['plaster', 'fabric', 'emissive_rune']);

export const buoyancy = Object.freeze({
  density_kg_m3: 910,
  mount_mode: 'heap_top',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'humble_saucer_light',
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

const TALLOW = [0xe8e2d3, 0xdad2be, 0xccc3ad, 0xf2ede0, 0xc2b8a1, 0xb5ab94];
const DRIP_LIGHT = [0xf7f3e8, 0xede7d8, 0xe2dbca];
const WICK_DARK = [0x2f2924, 0x1f1b17, 0x4b4238];
const EMBER_GLOW = [0xffb84d, 0xff8c24];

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

  // Unevenly melted base puddle apron of rustic ivory-greige tallow (y=0)
  for (let z = 7; z <= 20; z += 1) {
    for (let x = 7; x <= 20; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const apronR = 5.5 + Math.sin(ang * 3.0 + 0.8) * 0.75 + Math.cos(ang * 5.0) * 0.35;
      if (r <= apronR) {
        const hex = mixHex(TALLOW[(x * 2 + z) % TALLOW.length], 0x9e947d, r > 4.8 ? 0.25 : 0.0);
        g.set(x, 0, z, hex, 'plaster');
      }
    }
  }

  // Narrower slanted candle body with sharp melted crown notch on +X side
  for (let z = 8; z <= 19; z += 1) {
    for (let x = 8; x <= 19; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const bodyR = 4.35;
      if (r > bodyR) continue;

      // Distinct slanted melted height: high on -X/-Z, deeply scooped on +X
      const slant = Math.round(7.8 - dx * 0.52 - dz * 0.25);
      const yTop = Math.max(3, Math.min(10, slant));

      for (let y = 1; y <= yTop; y += 1) {
        // Slight crater inside top
        if (y === yTop && r < 2.2) continue;
        const t = clamp01(y / 9.0);
        let hex = mixHex(TALLOW[(x + y * 3 + z) % TALLOW.length], DRIP_LIGHT[0], t * 0.3);
        // Subtle ash smudge near wick rim
        if (y >= yTop - 1 && dx > -1 && dx < 2 && Math.abs(dz) < 2) {
          hex = mixHex(hex, 0x807562, 0.32);
        }
        g.set(x, y, z, hex, 'plaster');
      }
    }
  }

  // Long asymmetrical teardrop tallow drips pooling down the melted breach
  const drips = [
    { x: 18, z: 13, startY: 5, endY: 1 },
    { x: 18, z: 14, startY: 4, endY: 1 },
    { x: 17, z: 17, startY: 6, endY: 1 },
    { x: 10, z: 17, startY: 7, endY: 2 },
    { x: 9, z: 12, startY: 8, endY: 3 },
  ];
  for (const d of drips) {
    for (let y = d.endY; y <= d.startY; y += 1) {
      g.set(d.x, y, d.z, DRIP_LIGHT[(y + d.x) % DRIP_LIGHT.length], 'plaster');
    }
  }

  // Bent charred braided cotton wick leaning toward the melted breach + compact ember
  g.set(13, 6, 13, WICK_DARK[2], 'fabric');
  g.set(14, 7, 13, WICK_DARK[0], 'fabric');
  g.set(14, 8, 13, WICK_DARK[1], 'fabric');
  g.set(15, 8, 13, EMBER_GLOW[1], 'emissive_rune');
  g.set(15, 9, 13, EMBER_GLOW[0], 'emissive_rune');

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
