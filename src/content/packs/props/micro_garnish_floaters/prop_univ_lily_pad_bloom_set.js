import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_lily_pad_bloom_set';
export const VOXEL_SIZE = 0.00625;
export const subKind = 'water_botanical';
export const displayNameZh = '盛开睡莲叶花组';
export const displayNameEn = 'Blooming Lily Pad Set';

const ALLOWED_KEYS = Object.freeze(['foliage', 'glaze']);

export const buoyancy = Object.freeze({
  density_kg_m3: 480,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'pond_still_water',
  'courtyard_fountain',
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

const LEAF_DARK = [0x1c4524, 0x225128, 0x285a2b, 0x204d26];
const LEAF_MID = [0x317033, 0x387a35, 0x3f8237, 0x2f6c30];
const LEAF_LIGHT = [0x51943d, 0x5da042, 0x67a846, 0x4b8d39];
const VEIN_GREEN = [0x70b250, 0x7abc58, 0x64a648];
const UNDER_LEAF = [0x4c2d25, 0x59342a, 0x3e3222];

const PETAL_OUTER = [0xf7edf0, 0xf2dde5, 0xecd0dc, 0xe8c4d4];
const PETAL_MID = [0xf3b8cd, 0xee9fbe, 0xe98caf, 0xf6c9da];
const PETAL_INNER = [0xfaf1f4, 0xfce0e8, 0xf4cdd9, 0xffeef2];
const STAMEN_GOLD = [0xf4c430, 0xe8a820, 0xfad85b, 0xd98f16];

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

function drawPetal(g, bx, by, bz, angle, length, width, tiltUp, curl, palette) {
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const steps = Math.ceil(length * 2.2);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const rad = t * length;
    const halfW = Math.sin(t * Math.PI * 0.92) * width;
    const yOff = rad * tiltUp + t * t * curl;
    const samples = Math.max(1, Math.ceil(halfW * 2.6));
    for (let s = -samples; s <= samples; s += 1) {
      const u = samples === 0 ? 0 : s / samples;
      const side = u * halfW;
      const cupY = u * u * 0.65;
      const px = Math.round(bx + cosA * rad - sinA * side);
      const pz = Math.round(bz + sinA * rad + cosA * side);
      const py = Math.round(by + yOff + cupY);
      const shadeT = clamp01(t * 0.72 + Math.abs(u) * 0.28);
      const idx = Math.min(palette.length - 1, Math.floor(shadeT * palette.length));
      const baseHex = palette[idx];
      const hex = t > 0.75 ? mixHex(baseHex, 0xd46f95, 0.28) : baseHex;
      g.set(px, py, pz, hex, 'glaze');
    }
  }
}

function buildGrid() {
  const W = 32;
  const H = 20;
  const D = 32;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Sculpted notched pad base
  const cx = 15.5;
  const cz = 15.5;
  const baseRadius = 13.0;
  const notchAngle = -0.68;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);

      let da = Math.abs(ang - notchAngle);
      if (da > Math.PI) da = Math.PI * 2 - da;
      const maxR = baseRadius + Math.sin(ang * 6.0) * 0.35 + Math.cos(ang * 11.0) * 0.18;
      const notchHalf = 0.28 + Math.max(0, (r - 1.5) / maxR) * 0.15;
      if (r > 1.4 && da < notchHalf) continue;
      if (r > maxR) continue;

      const rn = r / maxR;
      const n = hash3(x, 2, z);
      const rimCurl = rn > 0.74 ? Math.pow((rn - 0.74) / 0.26, 1.5) * 1.85 : 0;
      const isVein = rn > 0.12 && rn < 0.94 && Math.cos(ang * 10.0) > 0.90;
      const yTop = Math.min(5, Math.max(1, Math.round(1.5 + rimCurl + (isVein ? 0.65 : 0))));
      for (let y = 0; y <= yTop; y += 1) {
        let hex;
        if (y === 0) {
          hex = UNDER_LEAF[(x + z) % UNDER_LEAF.length];
        } else if (y < yTop) {
          hex = LEAF_DARK[(x + z) % LEAF_DARK.length];
        } else if (isVein) {
          hex = VEIN_GREEN[(x + z) % VEIN_GREEN.length];
        } else if (rn > 0.85) {
          hex = mixHex(LEAF_LIGHT[(x + z) % LEAF_LIGHT.length], 0x6f5532, n * 0.38);
        } else if (rn < 0.45) {
          hex = LEAF_DARK[(x * 3 + z) % LEAF_DARK.length];
        } else {
          hex = n > 0.48 ? LEAF_MID[(x + z) % LEAF_MID.length] : LEAF_LIGHT[(x * 2 + z) % LEAF_LIGHT.length];
        }
        g.set(x, y, z, hex, 'foliage');
      }
    }
  }

  // Off-center main blooming lotus flower
  const fx = 13.5;
  const fz = 16.5;
  const fy = 3;

  // Green calyx sepals beneath flower
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    for (let t = 0; t <= 4; t += 1) {
      const px = Math.round(fx + Math.cos(a) * t * 1.15);
      const pz = Math.round(fz + Math.sin(a) * t * 1.15);
      const py = Math.round(fy + t * 0.28);
      g.set(px, py, pz, t > 2 ? 0x3b7632 : 0x255326, 'foliage');
      if (t <= 2) g.set(px, py - 1, pz, 0x1c4121, 'foliage');
    }
  }

  // Three cupped concentric petal whorls
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    drawPetal(g, fx, fy + 0.8, fz, a, 6.2, 1.8, 0.28, 1.3, PETAL_OUTER);
  }
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2 + 0.42;
    drawPetal(g, fx, fy + 1.2, fz, a, 4.9, 1.55, 0.62, 1.7, PETAL_MID);
  }
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + 0.18;
    drawPetal(g, fx, fy + 1.8, fz, a, 3.6, 1.25, 0.95, 1.5, PETAL_INNER);
  }

  // Golden stamen cluster core
  for (let dy = 0; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const d = Math.hypot(dx, dz, dy * 1.1);
        if (d <= 2.15) {
          const px = Math.round(fx + dx);
          const py = Math.round(fy + 2 + dy);
          const pz = Math.round(fz + dz);
          const hex = dy === 2 || d < 1.1 ? STAMEN_GOLD[2] : STAMEN_GOLD[(Math.abs(dx + dz) + dy) % STAMEN_GOLD.length];
          g.set(px, py, pz, hex, 'glaze');
        }
      }
    }
  }

  // Companion unopened bud on the far side of the pad
  const bx = 21;
  const bz = 11;
  for (let y = 2; y <= 6; y += 1) {
    const r = y === 2 ? 1.4 : y === 3 ? 1.7 : y === 4 ? 1.55 : y === 5 ? 1.1 : 0.6;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const isSepal = y <= 3 || (y === 4 && Math.abs(dx) + Math.abs(dz) >= 2);
          const hex = isSepal
            ? (y === 2 ? 0x245224 : 0x3b7a34)
            : (y === 6 ? 0xec8cb0 : PETAL_MID[(Math.abs(dx) + y) % PETAL_MID.length]);
          g.set(bx + dx, y, bz + dz, hex, isSepal ? 'foliage' : 'glaze');
        }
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
