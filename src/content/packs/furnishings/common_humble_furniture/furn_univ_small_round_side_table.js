import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_small_round_side_table';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 44;
const GRID_H = 48;
const GRID_D = 44;
const ALLOWED_MATS = Object.freeze(['timber', 'endgrain']);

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

function timberColor(x, y, z, plankShift = 0, dark = false) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const g = Math.sin(x * 0.45 + y * 0.2) * 10;
  const d = (dark ? -18 : 4) + plankShift;
  return rgb(146 + g + d + n, 102 + g * 0.72 + d * 0.65 + n, 60 + g * 0.45 + d * 0.4 + n);
}

function endgrainColor(x, y, z, cap = false) {
  const n = (hash3(x, y, z) - 0.5) * 14;
  const b = cap ? -14 : 6;
  return rgb(164 + b + n, 122 + b * 0.8 + n, 76 + b * 0.55 + n);
}

function drawLine3D(g, x0, y0, z0, x1, y1, z1, r, colorFn, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const cr = Math.ceil(r);
    for (let dx = -cr; dx <= cr; dx++) {
      for (let dy = -cr; dy <= cr; dy++) {
        for (let dz = -cr; dz <= cr; dz++) {
          if (dx * dx + dy * dy + dz * dz <= r * r + 0.35) {
            const x = Math.round(cx + dx);
            const y = Math.round(cy + dy);
            const z = Math.round(cz + dz);
            if (x >= 0 && x < GRID_W && y >= 0 && y < GRID_H && z >= 0 && z < GRID_D) {
              g.set(x, y, z, colorFn(x, y, z, t), mat);
            }
          }
        }
      }
    }
  }
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['furnishing', 'common_everyday', 'table']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'table',
  surfaceTopY: 0.7188,
  supportsClutter: true,
  supportRects: Object.freeze([
    Object.freeze({ x: 0, z: 0, hx: 0.2, hz: 0.2 }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'table_front',
      kind: 'use',
      approachLocal: Object.freeze([0, 0, 0.78]),
      contactLocal: Object.freeze([0, 0.7188, 0.16]),
      exitLocal: Object.freeze([0, 0, 0.85]),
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

  const cx = 22;
  const cz = 22;

  // 3 splayed mortised tripod feet at 0, 120, 240 deg radiating from central hub y=13 down to y=0
  for (let k = 0; k < 3; k++) {
    const ang = (k * Math.PI * 2) / 3 + Math.PI / 6;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    const footX = cx + dx * 15.5;
    const footZ = cz + dz * 15.5;
    drawLine3D(g, cx + dx * 2, 13, cz + dz * 2, footX, 2, footZ, 1.85, (x, y, z) => timberColor(x, y, z, 0, y < 3), 'timber');
    // Flat foot pad grounded cleanly at y=0..1
    for (let lx = -2; lx <= 2; lx++) {
      for (let lz = -2; lz <= 2; lz++) {
        if (lx * lx + lz * lz <= 5) {
          const px = Math.round(footX + lx);
          const pz = Math.round(footZ + lz);
          if (px >= 0 && px < GRID_W && pz >= 0 && pz < GRID_D) {
            g.set(px, 0, pz, endgrainColor(px, 0, pz, true), 'endgrain');
            g.set(px, 1, pz, timberColor(px, 1, pz, 0, true), 'timber');
          }
        }
      }
    }
  }

  // Turned central pedestal column y=10..42 (46 vox total height = 0.71875m)
  for (let y = 10; y <= 42; y++) {
    const t = (y - 10) / 32;
    let r = 3.2;
    if (y <= 15) r = 4.6 - (y - 10) * 0.25;
    else if (y >= 38) r = 3.2 + (y - 38) * 0.7;
    else r = 2.9 + Math.sin(t * Math.PI * 2) * 0.8 + (Math.abs(y - 24) <= 1 ? 1.1 : 0);
    const isRing = y === 15 || y === 24 || y === 38;
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
        if ((x - cx) ** 2 + (z - cz) ** 2 <= r * r + 0.25) {
          g.set(x, y, z, timberColor(x, y, z, isRing ? -10 : 0, isRing), 'timber');
        }
      }
    }
  }

  // Under-table cross mounting cleats y=41..42
  for (let i = -11; i <= 11; i++) {
    for (let w = -1; w <= 1; w++) {
      g.set(cx + i, 42, cz + w, timberColor(cx + i, 42, cz + w, 0, true), 'timber');
      g.set(cx + w, 42, cz + i, timberColor(cx + w, 42, cz + i, 0, true), 'timber');
    }
  }

  // Multi-plank beveled circular wooden tabletop y=43..45 (height = 46 * 0.015625 = 0.71875m, diameter ~0.625m)
  const topR = 20.0;
  for (let y = 43; y <= 45; y++) {
    const r = y === 43 ? topR - 0.9 : (y === 45 ? topR - 0.4 : topR);
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r) continue;
        const plankIdx = Math.floor((z - (cz - topR)) / 8);
        const isSeam = Math.abs(((z - (cz - topR)) % 8)) === 0 && z > cz - topR + 1 && z < cz + topR - 1;
        const isCenterCap = d <= 1.6 && y === 45;
        const isEdge = d > r - 1.2;
        if (isCenterCap) {
          g.set(x, y, z, endgrainColor(x, y, z, true), 'endgrain');
        } else if (isSeam && y === 45) {
          g.set(x, y, z, endgrainColor(x, y, z, false), 'endgrain');
        } else if (isEdge && y === 44) {
          g.set(x, y, z, endgrainColor(x, y, z, false), 'endgrain');
        } else {
          const shift = ((plankIdx % 3) - 1) * 9;
          g.set(x, y, z, timberColor(x, y, z, shift, y === 43), 'timber');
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
  name: '小圆木头边几',
  nameEn: 'Small Rough Round Side Table',
  category: 'furnishing',
  subKind: 'table',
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
  worldTags: Object.freeze(['furnishing', 'common_everyday', 'table']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
