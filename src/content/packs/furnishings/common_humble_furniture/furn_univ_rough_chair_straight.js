import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_rough_chair_straight';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 36;
const GRID_H = 62;
const GRID_D = 36;
const ALLOWED_MATS = Object.freeze(['timber', 'thatch']);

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

function timberColor(x, y, z, dark = false) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const g = Math.sin(y * 0.38 + x * 0.65) * 9;
  const d = dark ? -18 : 4;
  return rgb(128 + g + d + n, 88 + g * 0.7 + d * 0.65 + n, 52 + g * 0.45 + d * 0.4 + n);
}

function rushColor(x, y, z, cx, cz) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const dx = x - cx;
  const dz = z - cz;
  // Quadrant diagonal woven rush pattern
  const isHoriz = Math.abs(dx) > Math.abs(dz);
  const weave = isHoriz ? ((x % 2) === 0 ? 12 : -10) : ((z % 2) === 0 ? 12 : -10);
  const seam = Math.abs(Math.abs(dx) - Math.abs(dz)) < 1 ? -18 : 0;
  return rgb(198 + weave + seam + n, 166 + weave * 0.8 + seam + n, 92 + weave * 0.5 + seam * 0.6 + n);
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['furnishing', 'common_everyday', 'seating']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'chair',
  seatY: 0.4531,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'chair_seat_front',
      kind: 'sit',
      approachLocal: Object.freeze([0, 0, 0.58]),
      contactLocal: Object.freeze([0, 0.4531, 0.04]),
      exitLocal: Object.freeze([0, 0, 0.62]),
    }),
  ]),
  dryShell: true,
  dryShellOnly: true,
});

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const id = isObj ? ITEM_ID : (idOrOpts || ITEM_ID);
  const ctx = isObj ? idOrOpts : (maybeOpts || {});
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const x0 = 2;
  const x1 = 33; // 32 vox = 0.50m wide
  const z0 = 2;
  const z1 = 33; // 32 vox = 0.50m deep
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;

  // Front legs y=0..28
  for (const lx of [x0, x1 - 2]) {
    for (let y = 0; y <= 28; y++) {
      for (let dx = 0; dx <= 2; dx++) {
        for (let dz = 0; dz <= 2; dz++) {
          g.set(lx + dx, y, z1 - 2 + dz, timberColor(lx + dx, y, z1 - 2 + dz, y < 2 || y === 28), 'timber');
        }
      }
    }
  }

  // Rear posts y=0..59 (60 vox = 0.9375m total height) with gentle upper rake
  for (const lx of [x0, x1 - 2]) {
    for (let y = 0; y <= 59; y++) {
      const zShift = y > 32 ? -Math.min(2, Math.floor((y - 32) / 12)) : 0;
      const pz = Math.max(0, z0 + zShift);
      for (let dx = 0; dx <= 2; dx++) {
        for (let dz = 0; dz <= 2; dz++) {
          const isCap = y === 59 && (dx === 1 && dz === 1);
          if (y === 59 && !isCap) continue;
          g.set(lx + dx, y, pz + dz, timberColor(lx + dx, y, pz + dz, y < 2 || y === 58), 'timber');
        }
      }
    }
  }

  // Box leg stretchers at y=9..10
  for (let x = x0 + 2; x <= x1 - 2; x++) {
    for (let y = 9; y <= 10; y++) {
      g.set(x, y, z0 + 1, timberColor(x, y, z0 + 1, y === 9), 'timber');
      g.set(x, y, z1 - 1, timberColor(x, y, z1 - 1, y === 9), 'timber');
    }
  }
  for (let z = z0 + 2; z <= z1 - 2; z++) {
    for (let y = 9; y <= 10; y++) {
      g.set(x0 + 1, y, z, timberColor(x0 + 1, y, z, y === 9), 'timber');
      g.set(x1 - 1, y, z, timberColor(x1 - 1, y, z, y === 9), 'timber');
    }
  }

  // Seat apron frame y=25..28
  for (let y = 25; y <= 28; y++) {
    for (let x = x0; x <= x1; x++) {
      g.set(x, y, z0 + 1, timberColor(x, y, z0 + 1, y === 25), 'timber');
      g.set(x, y, z0 + 2, timberColor(x, y, z0 + 2, y === 25), 'timber');
      g.set(x, y, z1 - 1, timberColor(x, y, z1 - 1, y === 25), 'timber');
      g.set(x, y, z1 - 2, timberColor(x, y, z1 - 2, y === 25), 'timber');
    }
    for (let z = z0; z <= z1; z++) {
      g.set(x0 + 1, y, z, timberColor(x0 + 1, y, z, y === 25), 'timber');
      g.set(x0 + 2, y, z, timberColor(x0 + 2, y, z, y === 25), 'timber');
      g.set(x1 - 1, y, z, timberColor(x1 - 1, y, z, y === 25), 'timber');
      g.set(x1 - 2, y, z, timberColor(x1 - 2, y, z, y === 25), 'timber');
    }
  }

  // Woven golden rush/straw quadrant-pattern seat at y=27..28 (top = 29 * 0.015625 = 0.453125m)
  for (let x = x0 + 2; x <= x1 - 2; x++) {
    for (let z = z0 + 2; z <= z1 - 2; z++) {
      g.set(x, 27, z, rushColor(x, 27, z, cx, cz), 'thatch');
      g.set(x, 28, z, rushColor(x, 28, z, cx, cz), 'thatch');
    }
  }

  // 3 gently curved horizontal ladder-back slats y=37..40, 45..48, 53..57
  const slats = [
    [37, 40],
    [45, 48],
    [53, 57],
  ];
  for (const [sy0, sy1] of slats) {
    const midY = (sy0 + sy1) / 2;
    const zShift = midY > 32 ? -Math.min(2, Math.floor((midY - 32) / 12)) : 0;
    for (let x = x0 + 2; x <= x1 - 2; x++) {
      const nx = (x - cx) / ((x1 - x0) / 2);
      const bow = Math.round((1 - nx * nx) * 1.1);
      const z = Math.max(0, z0 + zShift + 1 - bow);
      for (let y = sy0; y <= sy1; y++) {
        // Gentle arch on top slat
        if (sy0 === 53 && y === 57 && Math.abs(nx) > 0.65) continue;
        g.set(x, y, z, timberColor(x, y, z, y === sy0 || y === sy1), 'timber');
        g.set(x, y, z + 1, timberColor(x, y, z + 1, false), 'timber');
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
  packId: 'pack_furnishings_common_humble_furniture',
  name: '直背硬木农家椅',
  nameEn: 'Plain Straight-Back Chair',
  category: 'furnishing',
  subKind: 'seating',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  standardId: 'furnishing.interior',
  materialKeys: ALLOWED_MATS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['furnishing', 'common_everyday', 'seating']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
