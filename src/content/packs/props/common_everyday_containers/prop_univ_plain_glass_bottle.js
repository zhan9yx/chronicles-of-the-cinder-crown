import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_plain_glass_bottle';
export const VOXEL_SIZE = 0.00625;
export const subKind = 'bottle_vessel';
export const displayNameZh = '粗吹绿玻璃空瓶';
export const displayNameEn = 'Plain Green Glass Bottle';
export const defaultRecipe = 'cheap_table_wine';
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const ALLOWED_KEYS = Object.freeze(['glass', 'endgrain']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'bottle',
    capacity_ml: 750,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe,
    rim_y: 0.23125,
    min: Object.freeze([-0.044, 0.01875, -0.044]),
    max: Object.freeze([0.044, 0.23125, 0.044]),
  }),
]);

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
  initialVolumeLiters: 0,
  defaultRecipe,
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

const GLASS_DEEP = [0x1c4532, 0x224e38, 0x173a29];
const GLASS_MID = [0x2d694a, 0x367855, 0x275b41, 0x3c825a];
const GLASS_LIGHT = [0x6ea884, 0x82b895, 0x5d9674];
const CORK_LIGHT = [0xd4ae7b, 0xc9a06c, 0xdab687];
const CORK_MID = [0xa87d4b, 0x9c7241];
const CORK_PORE = [0x6b4728, 0x5c3c20];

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
  const H = 44;
  const D = 28;
  const g = grid(W, H, D, VOXEL_SIZE);

  const cx = 13.5;
  const cz = 13.5;

  // Hand-blown slightly asymmetrical olive-emerald green empty wine bottle (y=0..36 -> 0.231m; cork reaches 0.244m)
  for (let y = 0; y <= 36; y += 1) {
    // Subtle hand-blown lean offset
    const leanX = Math.sin(y * 0.14) * 0.22;
    const leanZ = Math.cos(y * 0.11) * 0.16;

    let rOut;
    if (y === 0) rOut = 6.2;
    else if (y === 1) rOut = 6.9;
    else if (y <= 18) {
      // Slightly swollen rustic bottle body
      rOut = 7.05 + Math.sin((y / 18) * Math.PI) * 0.35;
    } else if (y <= 26) {
      // Rounded bottle shoulders curving into slender neck
      const t = (y - 18) / 8;
      rOut = 7.0 * Math.cos(t * Math.PI * 0.5) + 2.75 * (1 - Math.cos(t * Math.PI * 0.5));
    } else if (y <= 34) {
      rOut = 2.75;
    } else {
      // Thick rolled glass lip ring at mouth
      rOut = y === 35 ? 3.35 : 3.25;
    }

    // Concave bottom punt push-up + hollow interior cavity (zero wine!)
    const isPunt = y <= 2;
    const rIn = isPunt ? Math.max(0, 3.6 - y * 1.1) : Math.max(1.2, rOut - 1.25);

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - (cx + leanX);
        const dz = z - (cz + leanZ);
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;

        const ang = Math.atan2(dz, dx);
        const n = hash3(x, y, z);
        const highlight = Math.cos(ang - 0.85) > 0.72 || Math.cos(ang + 2.2) > 0.88;

        let hex;
        if (y <= 2 || y >= 35) {
          hex = mixHex(GLASS_DEEP[(x + z + y) % GLASS_DEEP.length], GLASS_MID[0], n * 0.35);
        } else if (highlight) {
          hex = mixHex(GLASS_LIGHT[(x + y) % GLASS_LIGHT.length], GLASS_MID[1], n * 0.32);
        } else {
          hex = mixHex(GLASS_MID[(x + y * 2 + z) % GLASS_MID.length], GLASS_DEEP[1], (1 - y / 36) * 0.25 + n * 0.28);
        }
        g.set(x, y, z, hex, 'glass');
      }
    }
  }

  // Tapered natural cork stopper nestled half-inserted at neck top (y=35..38)
  for (let y = 35; y <= 38; y += 1) {
    const rad = y === 35 ? 1.45 : y === 36 ? 1.75 : y === 37 ? 1.95 : 1.7;
    for (let z = 11; z <= 16; z += 1) {
      for (let x = 11; x <= 16; x += 1) {
        if (Math.hypot(x - cx, z - cz) > rad) continue;
        const n = hash3(x, y + 5, z);
        let hex;
        if (n < 0.16) hex = CORK_PORE[(x + z) % CORK_PORE.length];
        else if (n < 0.52) hex = mixHex(CORK_MID[(x + y) % CORK_MID.length], CORK_LIGHT[0], n * 0.85);
        else hex = CORK_LIGHT[(x + y + z) % CORK_LIGHT.length];
        g.set(x, y, z, hex, 'endgrain');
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
    dryShell,
    dryShellOnly,
    initialVolumeLiters,
    defaultRecipe,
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
  initialVolumeLiters,
  defaultRecipe,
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
