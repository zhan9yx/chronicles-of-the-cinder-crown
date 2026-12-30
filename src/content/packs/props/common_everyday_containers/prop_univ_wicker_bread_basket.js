import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_wicker_bread_basket';
export const VOXEL_SIZE = 0.008;
export const subKind = 'kitchen_basket';
export const displayNameZh = '柳编圆口面包篮';
export const displayNameEn = 'Wicker Bread Basket';
export const dryShell = true;
export const dryShellOnly = true;

const ALLOWED_KEYS = Object.freeze(['thatch', 'timber']);

export const fluidContainers = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', subKind]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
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

const WICKER_LIGHT = [0xd4b072, 0xcba362, 0xdec084];
const WICKER_DARK = [0x9e763f, 0x8f6934, 0xad8349];
const RIM_TIMBER = [0x78502b, 0x875c34, 0x694524, 0x93673d];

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
  const W = 38;
  const H = 20;
  const D = 38;
  const g = grid(W, H, D, VOXEL_SIZE);

  const cx = 18.5;
  const cz = 18.5;

  // Wide shallow open round wicker basket (y=0..9 woven body, braided wood rim y=9..10, side handles y=10..12)
  for (let y = 0; y <= 9; y += 1) {
    const t = y / 9;
    const rOut = 10.6 + Math.pow(t, 0.78) * 5.2;
    const rIn = y === 0 ? 0 : Math.max(0, rOut - 1.65);

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;

        const ang = Math.atan2(dz, dx);
        const n = hash3(x, y, z);

        if (y === 0) {
          // Radial spoke bottom weave
          const spoke = Math.round(((ang + Math.PI) / (Math.PI * 2)) * 16) + Math.floor(r * 0.8);
          const hex = spoke % 2 === 0
            ? mixHex(WICKER_LIGHT[(x + z) % WICKER_LIGHT.length], WICKER_DARK[0], n * 0.35)
            : mixHex(WICKER_DARK[(x + z) % WICKER_DARK.length], 0x6b4b22, n * 0.3);
          g.set(x, y, z, hex, 'thatch');
        } else if (y === 9) {
          // Thick darker braided wood rim collar
          const twist = Math.sin(ang * 20.0) * 0.5 + 0.5;
          const hex = mixHex(RIM_TIMBER[(x + z) % RIM_TIMBER.length], twist > 0.5 ? 0xa3774a : 0x56381c, n * 0.3);
          g.set(x, y, z, hex, 'timber');
        } else {
          // Crisp alternating over-under woven willow basket walls
          const rib = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 22);
          const weaveOver = (rib + y) % 2 === 0;
          if (weaveOver && r < rIn + 0.4) continue;
          const base = weaveOver
            ? WICKER_LIGHT[(y + rib) % WICKER_LIGHT.length]
            : WICKER_DARK[(y + rib) % WICKER_DARK.length];
          const hex = mixHex(base, weaveOver ? 0xe5cb93 : 0x735228, n * 0.32);
          g.set(x, y, z, hex, 'thatch');
        }
      }
    }
  }

  // Two thick twisted arched side loop handles rising continuously from opposite rims (-X / +X)
  for (const side of [-1, 1]) {
    let prevY = 9;
    for (let z = 14; z <= 23; z += 1) {
      const t = (z - 14) / 9;
      const arch = Math.sin(t * Math.PI);
      const x = Math.round(cx + side * (15.0 + arch * 0.4));
      const y = Math.round(9.0 + arch * 3.0);
      const hex = mixHex(RIM_TIMBER[z % RIM_TIMBER.length], 0xa57a4c, arch * 0.3);
      const yLo = Math.min(prevY, y);
      const yHi = Math.max(prevY, y);
      for (let yy = yLo; yy <= yHi; yy += 1) {
        g.set(x, yy, z, hex, 'timber');
        g.set(x - side, yy, z, mixHex(hex, 0x5f3e20, 0.25), 'timber');
      }
      if (z === 14 || z === 23) {
        g.set(x - side, 9, z, hex, 'timber');
        g.set(x - side * 2, 9, z, hex, 'timber');
      }
      prevY = y;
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
    dryShell,
    dryShellOnly,
    fluidContainers,
    materialKeys: ALLOWED_KEYS,
    atomicSpec,
    furnishingMeta,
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
  packId: 'pack_props_common_everyday_containers',
  name: displayNameZh,
  nameEn: displayNameEn,
  category: 'prop',
  subKind,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell,
  dryShellOnly,
  fluidContainers,
  materialKeys: ALLOWED_KEYS,
  atomicSpec,
  furnishingMeta,
  worldTags: Object.freeze(['prop', 'common_everyday', subKind]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
