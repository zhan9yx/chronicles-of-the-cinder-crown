import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_water_lantern_lotus_paper';
export const VOXEL_SIZE = 0.008;
export const subKind = 'water_lantern';
export const displayNameZh = '折纸莲花河灯';
export const displayNameEn = 'Paper Lotus Water Lantern';

const ALLOWED_KEYS = Object.freeze(['fabric', 'emissive_rune', 'timber']);

export const buoyancy = Object.freeze({
  density_kg_m3: 360,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'festival_canal_water',
  'pond_still_water',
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

const WOOD_BASE = [0x5a3d27, 0x67472e, 0x4f3521, 0x725035, 0x4a311e];
const PAPER_OUTER = [0xf2dce2, 0xebbfd0, 0xe4a2bb, 0xd987a6, 0xf7e7ec];
const PAPER_INNER = [0xfcf3e8, 0xf8e2d0, 0xf5c8c2, 0xeeb0b8, 0xfff8f0];
const WICK_GLOW = [0xffcf5a, 0xffae34];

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

function drawOrigamiPetal(g, cx, cy, cz, angle, length, maxW, pitch, palette) {
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const steps = Math.ceil(length * 2.4);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const rad = t * length;
    // Crisp pointed diamond/origami profile
    const w = t < 0.45 ? (t / 0.45) * maxW : ((1 - t) / 0.55) * maxW;
    const yBase = cy + rad * pitch + t * t * 1.1;
    const samples = Math.max(0, Math.ceil(w * 2.4));
    for (let s = -samples; s <= samples; s += 1) {
      const u = samples === 0 ? 0 : s / samples;
      const side = u * w;
      // Folded crease V-trough down the center of each origami petal
      const creaseLift = Math.abs(u) * 0.9;
      const px = Math.round(cx + cosA * rad - sinA * side);
      const pz = Math.round(cz + sinA * rad + cosA * side);
      const py = Math.round(yBase + creaseLift);
      const pIdx = Math.min(palette.length - 1, Math.floor(t * palette.length));
      let hex = palette[pIdx];
      if (Math.abs(u) < 0.22) hex = mixHex(hex, 0x9e5f76, 0.22);
      else if (Math.abs(u) > 0.78) hex = mixHex(hex, 0xfff4f0, 0.24);
      g.set(px, py, pz, hex, 'fabric');
    }
  }
}

function buildGrid() {
  const W = 28;
  const H = 18;
  const D = 28;
  const g = grid(W, H, D, VOXEL_SIZE);

  const cx = 13.5;
  const cz = 13.5;

  // Octagonal stepped cedar wooden float base (y=0..2)
  for (let y = 0; y <= 1; y += 1) {
    const limit = y === 0 ? 8.8 : 7.6;
    const diagLimit = y === 0 ? 12.1 : 10.6;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax <= limit && az <= limit && ax + az <= diagLimit) {
          const plankSeam = z % 3 === 0;
          const base = WOOD_BASE[(x + z * 2 + y) % WOOD_BASE.length];
          const hex = plankSeam ? mixHex(base, 0x2f1f12, 0.35) : base;
          g.set(x, y, z, hex, 'timber');
        }
      }
    }
  }

  // Outer tier of 8 folded origami lotus petals
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    drawOrigamiPetal(g, cx, 1.8, cz, a, 9.2, 2.55, 0.34, PAPER_OUTER);
  }

  // Inner tier of 8 steeper folded lotus petals offset by 22.5 deg
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    drawOrigamiPetal(g, cx, 2.4, cz, a, 7.0, 2.1, 0.72, PAPER_INNER);
  }

  // Inner wooden candle holder collar ring
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dz);
      const px = Math.round(cx + dx);
      const pz = Math.round(cz + dz);
      if (r <= 2.3) {
        g.set(px, 2, pz, r > 1.4 ? 0x6f4e32 : 0x563922, 'timber');
        if (r > 1.3 && r <= 2.3) {
          g.set(px, 3, pz, 0x7c5939, 'timber');
        }
      }
    }
  }

  // Compact candle stub and restrained 2-voxel warm emissive wick point
  g.set(13, 3, 13, 0xf6ebd4, 'fabric');
  g.set(14, 3, 13, 0xf1e2c5, 'fabric');
  g.set(13, 3, 14, 0xefe0c2, 'fabric');
  g.set(14, 3, 14, 0xebd9b8, 'fabric');
  g.set(13, 4, 13, 0xf7ecd6, 'fabric');
  g.set(14, 4, 14, 0xefe0c4, 'fabric');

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
