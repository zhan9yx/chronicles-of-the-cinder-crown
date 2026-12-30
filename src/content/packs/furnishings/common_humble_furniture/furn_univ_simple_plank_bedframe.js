import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_simple_plank_bedframe';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 66;
const GRID_H = 52;
const GRID_D = 132;
const ALLOWED_MATS = Object.freeze(['timber', 'fabric']);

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
  const g = Math.sin(x * 0.35 + z * 0.25) * 9;
  const d = dark ? -20 : 4;
  return rgb(134 + g + d + n, 94 + g * 0.72 + d * 0.65 + n, 56 + g * 0.45 + d * 0.4 + n);
}

function fabricColor(x, y, z, kind) {
  const n = (hash3(x, y, z) - 0.5) * 14;
  if (kind === 'pillow') return rgb(216 + n, 208 + n, 190 + n);
  if (kind === 'blanket') {
    const stripe = (z % 12 < 3) ? -22 : 0;
    return rgb(118 + stripe + n, 96 + stripe * 0.8 + n, 74 + stripe * 0.6 + n);
  }
  const tuft = ((x % 8 === 0) && (z % 8 === 0)) ? -18 : 0;
  return rgb(182 + tuft + n, 166 + tuft + n, 136 + tuft + n);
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
  seatY: 0.4063,
  sleepTopY: 0.4063,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'bed_side_left',
      kind: 'sleep',
      approachLocal: Object.freeze([-0.86, 0, 0]),
      contactLocal: Object.freeze([-0.45, 0.4, -0.05]),
      exitLocal: Object.freeze([-0.92, 0, 0]),
    }),
    Object.freeze({
      id: 'bed_side_right',
      kind: 'sleep',
      approachLocal: Object.freeze([0.86, 0, 0]),
      contactLocal: Object.freeze([0.45, 0.4, -0.05]),
      exitLocal: Object.freeze([0.92, 0, 0]),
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
  const x1 = 63; // 62 vox = 0.96875m wide
  const z0 = 2;
  const z1 = 129; // 128 vox = 2.00m long

  // Corner posts with chamfered finials: headboard y=0..50 (~0.797m), footboard y=0..34 (~0.547m)
  const posts = [
    [x0, z0, 48],
    [x1 - 3, z0, 48],
    [x0, z1 - 3, 32],
    [x1 - 3, z1 - 3, 32],
  ];
  for (const [px, pz, ph] of posts) {
    for (let y = 0; y <= ph; y++) {
      for (let dx = 0; dx <= 3; dx++) {
        for (let dz = 0; dz <= 3; dz++) {
          g.set(px + dx, y, pz + dz, timberColor(px + dx, y, pz + dz, y < 2 || y === ph - 2), 'timber');
        }
      }
    }
    // Chamfered cap finial
    for (let dx = 1; dx <= 2; dx++) {
      for (let dz = 1; dz <= 2; dz++) {
        g.set(px + dx, ph + 1, pz + dz, timberColor(px + dx, ph + 1, pz + dz, false), 'timber');
        g.set(px + dx, ph + 2, pz + dz, timberColor(px + dx, ph + 2, pz + dz, true), 'timber');
      }
    }
  }

  // Paneled headboard z=z0..z0+2, y=14..45
  for (let y = 14; y <= 45; y++) {
    const isFrame = y <= 17 || y >= 42;
    for (let x = x0 + 4; x <= x1 - 4; x++) {
      const panelEdge = (x - (x0 + 4)) % 14 === 0;
      for (let z = z0; z <= z0 + 2; z++) {
        if (!isFrame && z === z0 + 2 && !panelEdge) continue;
        g.set(x, y, z, timberColor(x, y, z, isFrame || panelEdge), 'timber');
      }
    }
  }

  // Paneled lower footboard z=z1-2..z1, y=12..29
  for (let y = 12; y <= 29; y++) {
    const isFrame = y <= 15 || y >= 27;
    for (let x = x0 + 4; x <= x1 - 4; x++) {
      const panelEdge = (x - (x0 + 4)) % 14 === 0;
      for (let z = z1 - 2; z <= z1; z++) {
        if (!isFrame && z === z1 - 2 && !panelEdge) continue;
        g.set(x, y, z, timberColor(x, y, z, isFrame || panelEdge), 'timber');
      }
    }
  }

  // Side rails y=11..16
  for (let z = z0 + 4; z <= z1 - 4; z++) {
    for (let y = 11; y <= 16; y++) {
      for (let d = 0; d < 2; d++) {
        g.set(x0 + d, y, z, timberColor(x0 + d, y, z, y === 11 || y === 16), 'timber');
        g.set(x1 - d, y, z, timberColor(x1 - d, y, z, y === 11 || y === 16), 'timber');
      }
    }
  }

  // Cross slats y=12..13
  for (let z = z0 + 8; z <= z1 - 8; z += 12) {
    for (let x = x0 + 2; x <= x1 - 2; x++) {
      for (let dz = 0; dz < 4; dz++) {
        g.set(x, 13, z + dz, timberColor(x, 13, z + dz, true), 'timber');
      }
    }
  }

  // Quilted homespun burlap mattress y=14..23
  for (let x = x0 + 2; x <= x1 - 2; x++) {
    const edgeX = x <= x0 + 3 || x >= x1 - 3;
    for (let z = z0 + 3; z <= z1 - 3; z++) {
      const edgeZ = z <= z0 + 4 || z >= z1 - 4;
      const topY = (edgeX || edgeZ) ? 22 : 23;
      for (let y = 14; y <= topY; y++) {
        g.set(x, y, z, fabricColor(x, y, z, 'mattress'), 'fabric');
      }
    }
  }

  // Folded foot blanket z=86..124, y=23..26
  for (let z = 86; z <= 124; z++) {
    const isFold = z <= 91;
    for (let x = x0 + 2; x <= x1 - 2; x++) {
      const topY = isFold ? 26 : 25;
      g.set(x, 24, z, fabricColor(x, 24, z, 'blanket'), 'fabric');
      g.set(x, topY, z, fabricColor(x, topY, z, 'blanket'), 'fabric');
      if (x === x0 + 2 || x === x1 - 2) {
        g.set(x, 21, z, fabricColor(x, 21, z, 'blanket'), 'fabric');
        g.set(x, 22, z, fabricColor(x, 22, z, 'blanket'), 'fabric');
        g.set(x, 23, z, fabricColor(x, 23, z, 'blanket'), 'fabric');
      }
    }
  }

  // Plump pillow at head z=8..26, x=14..51, y=23..29
  for (let x = 14; x <= 51; x++) {
    const rx = (x - 32.5) / 18.5;
    for (let z = 8; z <= 26; z++) {
      const rz = (z - 17) / 9;
      for (let y = 23; y <= 29; y++) {
        const ry = (y - 25.5) / 3.8;
        if (rx * rx + rz * rz + ry * ry <= 1.0) {
          g.set(x, y, z, fabricColor(x, y, z, 'pillow'), 'fabric');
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
  name: '朴素木架粗麻床',
  nameEn: 'Simple Plank Bedframe',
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
