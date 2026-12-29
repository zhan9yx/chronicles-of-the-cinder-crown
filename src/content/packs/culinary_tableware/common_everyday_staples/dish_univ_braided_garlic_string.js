import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_braided_garlic_string';
export const VOXEL_SIZE = 0.008;

const GRID_W = 32;
const GRID_H = 18;
const GRID_D = 28;
const ALLOWED_MATS = Object.freeze(['plaster', 'thatch']);

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function strawColor(x, y, z, bright) {
  const n = hash3(x, y, z) - 0.5;
  const plait = ((x + z) % 2 === 0) ? 14 : -12;
  return rgb(
    186 + plait + (bright ? 18 : 0) + n * 18,
    158 + plait * 0.8 + (bright ? 14 : 0) + n * 16,
    98 + plait * 0.6 + n * 14
  );
}

function sculptGarlicBulb(g, cx, cz, rad, hMax, seed) {
  const lobes = 6;
  for (let y = 0; y <= hMax; y++) {
    const h = y / hMax;
    const prof = h < 0.72
      ? 0.58 + Math.sin(Math.pow(h / 0.72, 0.72) * Math.PI * 0.86) * 0.44
      : (1 - (h - 0.72) / 0.28) * 0.62 + 0.12;
    const curR = rad * prof;
    const rCeil = Math.ceil(curR + 1.5);
    for (let z = Math.floor(cz - rCeil); z <= Math.ceil(cz + rCeil); z++) {
      for (let x = Math.floor(cx - rCeil); x <= Math.ceil(cx + rCeil); x++) {
        if (!g.inBounds(x, y, z)) continue;
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx) + seed;
        const clove = Math.abs(Math.cos(ang * (lobes * 0.5)));
        const rLobe = curR * (0.82 + clove * 0.26);
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= rLobe) {
          const n = hash3(x, y, z) - 0.5;
          const grooveDark = clove < 0.32 ? -24 : 8;
          const isBlush = clove < 0.42 && h > 0.28 && h < 0.72 && hash3(x + 5, y, z) > 0.55;
          if (isBlush) {
            // Subtle mauve-lavender garlic skin blush in clove crevices
            g.set(x, y, z, rgb(214 + n * 14, 194 + n * 14, 202 + n * 16), 'plaster');
          } else {
            g.set(
              x,
              y,
              z,
              rgb(
                238 + grooveDark + n * 14,
                232 + grooveDark + n * 14,
                218 + grooveDark * 0.8 + n * 14
              ),
              'plaster'
            );
          }
        }
      }
    }
  }
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['dish_tableware', 'common_everyday', 'produce_raw']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const id = isObj ? ITEM_ID : (idOrOpts || ITEM_ID);
  const ctx = isObj ? idOrOpts : (maybeOpts || {});
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  // Gentle S-curve central straw braid lying along X from x=2 to x=29
  for (let x = 2; x <= 29; x++) {
    const t = (x - 2) / 27;
    const cz = 13.5 + Math.sin(t * Math.PI * 1.4 - 0.5) * 2.2;
    const twist = Math.sin(x * 1.35) * 0.8;
    const baseZ = Math.round(cz);
    for (let dz = -1; dz <= 1; dz++) {
      for (let y = 0; y <= 3; y++) {
        if (y === 3 && Math.abs(dz) === 1 && ((x + dz) % 2 === 0)) continue;
        if (y === 0 && Math.abs(dz) === 1 && ((x + dz) % 2 === 1)) continue;
        const gz = Math.max(0, Math.min(GRID_D - 1, baseZ + dz));
        const col = strawColor(x, y, gz, y >= 2 || twist > 0.2);
        g.set(x, y, gz, col, 'thatch');
      }
    }
  }

  // Hanging loop at the tail end x=28..30
  const loopZ = Math.round(13.5 + Math.sin(1.4 * Math.PI - 0.5) * 2.2);
  for (let dz = -2; dz <= 2; dz++) {
    const gz = Math.max(0, Math.min(GRID_D - 1, loopZ + dz));
    if (Math.abs(dz) === 2) {
      g.set(29, 1, gz, strawColor(29, 1, gz, true), 'thatch');
      g.set(30, 1, gz, strawColor(30, 1, gz, true), 'thatch');
    } else {
      g.set(31, 1, gz, strawColor(31, 1, gz, true), 'thatch');
    }
  }

  // 6 plump lobed garlic bulbs alternating on both sides of the straw braid
  const bulbs = [
    { x: 6, zOff: -4.2, r: 3.1, h: 6, seed: 0.2 },
    { x: 9, zOff: 4.3, r: 3.2, h: 6, seed: 0.9 },
    { x: 13, zOff: -4.5, r: 3.3, h: 7, seed: 1.5 },
    { x: 17, zOff: 4.4, r: 3.2, h: 6, seed: 2.1 },
    { x: 21, zOff: -4.2, r: 3.1, h: 6, seed: 2.8 },
    { x: 24, zOff: 4.0, r: 2.9, h: 6, seed: 3.4 },
  ];

  for (let i = 0; i < bulbs.length; i++) {
    const b = bulbs[i];
    const t = (b.x - 2) / 27;
    const braidZ = 13.5 + Math.sin(t * Math.PI * 1.4 - 0.5) * 2.2;
    const gz = braidZ + b.zOff;
    sculptGarlicBulb(g, b.x, gz, b.r, b.h, b.seed);

    // Connect bulb stem tightly into the central straw braid
    const dir = b.zOff > 0 ? -1 : 1;
    for (let s = 0; s <= 4; s++) {
      const tz = Math.round(gz + dir * s);
      if (g.inBounds(b.x, 2, tz)) {
        g.set(b.x, 2, tz, strawColor(b.x, 2, tz, true), 'thatch');
        g.set(b.x, 1, tz, strawColor(b.x, 1, tz, false), 'thatch');
      }
    }
  }

  g.pruneFloatingVoxels();
  const targetGrid = isLod1 ? g.downsample(2) : g;

  return finish(id, targetGrid, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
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
  packId: 'pack_culinary_common_everyday_staples',
  name: '编绳干蒜串',
  nameEn: 'Braided Garlic String',
  category: 'dish_tableware',
  subKind: 'produce_raw',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: ALLOWED_MATS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['dish_tableware', 'common_everyday', 'produce_raw']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
