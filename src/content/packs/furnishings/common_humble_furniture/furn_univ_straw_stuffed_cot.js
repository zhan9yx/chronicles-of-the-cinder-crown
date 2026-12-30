import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_straw_stuffed_cot';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 62;
const GRID_H = 40;
const GRID_D = 132;
const ALLOWED_MATS = Object.freeze(['timber', 'thatch', 'fabric']);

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
  const g = Math.sin(z * 0.28 + x * 0.5) * 8;
  const d = dark ? -18 : 4;
  return rgb(126 + g + d + n, 88 + g * 0.7 + d * 0.65 + n, 52 + g * 0.45 + d * 0.4 + n);
}

function strawColor(x, y, z, bright = false) {
  const n = (hash3(x, y, z) - 0.5) * 24;
  const b = bright ? 16 : 0;
  return rgb(198 + b + n, 166 + b * 0.85 + n, 88 + b * 0.55 + n);
}

function fabricColor(x, y, z, pillow = false) {
  const n = (hash3(x, y, z) - 0.5) * 14;
  const w = Math.sin(x * 0.55 + z * 0.35) * 7;
  if (pillow) return rgb(212 + w + n, 202 + w + n, 182 + w + n);
  return rgb(168 + w + n, 152 + w + n, 126 + w + n);
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['furnishing', 'common_everyday', 'bed']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'bed',
  seatY: 0.375,
  sleepTopY: 0.375,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'bed_side_left',
      kind: 'sleep',
      approachLocal: Object.freeze([-0.82, 0, 0]),
      contactLocal: Object.freeze([-0.42, 0.36, -0.05]),
      exitLocal: Object.freeze([-0.88, 0, 0]),
    }),
    Object.freeze({
      id: 'bed_side_right',
      kind: 'sleep',
      approachLocal: Object.freeze([0.82, 0, 0]),
      contactLocal: Object.freeze([0.42, 0.36, -0.05]),
      exitLocal: Object.freeze([0.88, 0, 0]),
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
  const x1 = 59; // 58 vox = 0.90625m wide
  const z0 = 2;
  const z1 = 129; // 128 vox = 2.00m long

  // 6 sturdy legs (head, mid, foot) y=0..15
  const legZ = [z0, 64, z1 - 3];
  for (const lz of legZ) {
    for (const lx of [x0, x1 - 3]) {
      const topH = lz === z0 ? 37 : (lz === z1 - 3 ? 21 : 14);
      for (let y = 0; y <= topH; y++) {
        for (let dx = 0; dx <= 3; dx++) {
          for (let dz = 0; dz <= 3; dz++) {
            g.set(lx + dx, y, lz + dz, timberColor(lx + dx, y, lz + dz, y < 2 || y === topH), 'timber');
          }
        }
      }
    }
  }

  // Raised plank headboard rail at z=z0..z0+2, y=14..35
  for (let y = 14; y <= 35; y++) {
    const isGap = y === 22 || y === 29;
    for (let x = x0 + 4; x <= x1 - 4; x++) {
      for (let z = z0; z <= z0 + 2; z++) {
        if (isGap && z === z0 + 2) continue;
        g.set(x, y, z, timberColor(x, y, z, y === 35 || isGap), 'timber');
      }
    }
  }
  // Low foot rail at z=z1-2..z1, y=10..18
  for (let y = 10; y <= 18; y++) {
    for (let x = x0 + 4; x <= x1 - 4; x++) {
      for (let z = z1 - 2; z <= z1; z++) {
        g.set(x, y, z, timberColor(x, y, z, y === 18), 'timber');
      }
    }
  }

  // Side rails y=10..14
  for (let z = z0 + 3; z <= z1 - 3; z++) {
    for (let y = 10; y <= 14; y++) {
      for (let d = 0; d < 2; d++) {
        g.set(x0 + d, y, z, timberColor(x0 + d, y, z, y === 10), 'timber');
        g.set(x1 - d, y, z, timberColor(x1 - d, y, z, y === 10), 'timber');
      }
    }
  }

  // Bed slats y=11..12 across frame
  for (let z = z0 + 6; z <= z1 - 6; z += 10) {
    for (let x = x0 + 2; x <= x1 - 2; x++) {
      for (let dz = 0; dz < 4; dz++) {
        g.set(x, 12, z + dz, timberColor(x, 12, z + dz, true), 'timber');
      }
    }
  }

  // Overstuffed golden straw mattress ticking peeking along sides y=13..20
  for (let x = x0 + 1; x <= x1 - 1; x++) {
    const nx = (x - (x0 + x1) / 2) / ((x1 - x0) / 2);
    for (let z = z0 + 3; z <= z1 - 3; z++) {
      const nz = (z - (z0 + z1) / 2) / ((z1 - z0) / 2);
      const bulge = Math.max(0, 1 - nx * nx * 0.45 - nz * nz * 0.25) * 2.2;
      const topY = Math.round(18 + bulge);
      for (let y = 13; y <= topY; y++) {
        // Organic straw wisps peeking out at sides
        if ((x === x0 + 1 || x === x1 - 1) && y >= 15 && hash3(x, y, z) < 0.35) continue;
        g.set(x, y, z, strawColor(x, y, z, y === topY || (x <= x0 + 3 || x >= x1 - 3)), 'thatch');
      }
    }
  }

  // Rumpled coarse linen coverlet draped over lower 70% of cot (z=38..z1-2)
  for (let z = 38; z <= z1 - 2; z++) {
    const foldWave = Math.sin((z - 38) * 0.14) * 0.8 + Math.sin(z * 0.05) * 0.6;
    for (let x = x0 + 1; x <= x1 - 1; x++) {
      const nx = (x - (x0 + x1) / 2) / ((x1 - x0) / 2);
      const sideDrape = Math.abs(nx) > 0.86;
      const topY = Math.round(20.5 + (1 - nx * nx) * 1.4 + foldWave);
      if (sideDrape) {
        const minDrape = 15 + Math.round(Math.sin(z * 0.18) * 1.5);
        for (let y = minDrape; y <= topY; y++) {
          g.set(x, y, z, fabricColor(x, y, z, false), 'fabric');
        }
      } else {
        g.set(x, topY, z, fabricColor(x, topY, z, false), 'fabric');
        g.set(x, topY - 1, z, fabricColor(x, topY - 1, z, false), 'fabric');
      }
    }
  }

  // Plump bolster pillow near headboard (z=8..22, x=10..51, y=19..25)
  const pxc = 31;
  const pzc = 15;
  for (let x = 10; x <= 51; x++) {
    const rx = (x - pxc) / 21;
    for (let z = 8; z <= 22; z++) {
      const rz = (z - pzc) / 7;
      for (let y = 19; y <= 26; y++) {
        const ry = (y - 22.0) / 3.8;
        if (rx * rx * 0.75 + rz * rz + ry * ry <= 1.0) {
          g.set(x, y, z, fabricColor(x, y, z, true), 'fabric');
        }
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
  name: '铺草粗木单人床',
  nameEn: 'Straw-Stuffed Wooden Cot',
  category: 'furnishing',
  subKind: 'bed',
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
  worldTags: Object.freeze(['furnishing', 'common_everyday', 'bed']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
