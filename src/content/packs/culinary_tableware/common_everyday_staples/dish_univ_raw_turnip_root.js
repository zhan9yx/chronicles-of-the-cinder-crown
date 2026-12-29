import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_raw_turnip_root';
export const VOXEL_SIZE = 0.008;

const GRID_W = 28;
const GRID_H = 24;
const GRID_D = 28;
const ALLOWED_MATS = Object.freeze(['plaster', 'foliage']);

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

function turnipSkin(hNorm, x, y, z) {
  const n = hash3(x, y, z) - 0.5;
  // Blend from creamy ivory bottom (0.0) to violet-magenta shoulder (1.0)
  const blend = Math.max(0, Math.min(1, (hNorm - 0.42) / 0.36 + n * 0.14));
  const r = (242 + n * 14) * (1 - blend) + (164 + n * 24) * blend;
  const g = (232 + n * 14) * (1 - blend) + (78 + n * 20) * blend;
  const b = (206 + n * 16) * (1 - blend) + (128 + n * 24) * blend;
  return rgb(r, g, b);
}

function leafColor(u, x, y, z, isMidrib) {
  const n = hash3(x, y, z) - 0.5;
  if (isMidrib) {
    return rgb(138 + u * 26 + n * 14, 188 + u * 18 + n * 16, 108 + u * 16 + n * 12);
  }
  return rgb(62 + u * 28 + n * 18, 138 + u * 36 + n * 20, 48 + u * 16 + n * 14);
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

  const cx = 13.5;
  const cz = 13.5;

  // Plump rounded-conical turnip bulb seated flush at y=0
  for (let y = 0; y <= 11; y++) {
    const h = y / 11;
    // Wide belly around h=0.45..0.65, tapering nicely to bottom and slightly flattened top crown
    let rad;
    if (h < 0.18) {
      rad = 1.6 + (h / 0.18) * 2.8;
    } else if (h < 0.65) {
      rad = 4.4 + Math.sin(((h - 0.18) / 0.47) * Math.PI * 0.72) * 2.4;
    } else {
      rad = 6.2 * Math.cos(((h - 0.65) / 0.35) * Math.PI * 0.42);
    }
    const rCeil = Math.ceil(rad + 1);
    for (let z = Math.floor(cz - rCeil); z <= Math.ceil(cz + rCeil); z++) {
      for (let x = Math.floor(cx - rCeil); x <= Math.ceil(cx + rCeil); x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const wobble = 1.0 + Math.sin(ang * 4 + 0.5) * 0.05 + Math.cos(ang * 3 - h * 2) * 0.04;
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= rad * wobble) {
          g.set(x, y, z, turnipSkin(h, x, y, z), 'plaster');
        }
      }
    }
  }

  // Slender curving taproot extending from lower bulb along the ground plane y=0..1
  const tail = [
    [13, 0, 18], [14, 0, 18],
    [14, 0, 19], [14, 0, 20],
    [15, 0, 21], [15, 0, 22],
    [16, 0, 22],
  ];
  for (let i = 0; i < tail.length; i++) {
    const [tx, ty, tz] = tail[i];
    const n = (hash3(tx, ty, tz) - 0.5) * 16;
    g.set(tx, ty, tz, rgb(228 + n, 214 + n, 184 + n), 'plaster');
  }

  // Recessed green crown base
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (dx * dx + dz * dz <= 5) {
        const gx = Math.round(cx + dx);
        const gz = Math.round(cz + dz);
        g.set(gx, 11, gz, leafColor(0.0, gx, 11, gz, true), 'foliage');
        if (dx * dx + dz * dz <= 2) {
          g.set(gx, 12, gz, leafColor(0.15, gx, 12, gz, true), 'foliage');
        }
      }
    }
  }

  // 6 upright flaring leafy greens radiating from the turnip crown
  const stems = 6;
  for (let i = 0; i < stems; i++) {
    const ang = (i / stems) * Math.PI * 2 + 0.35;
    const hMax = 9 + (i % 2) * 2;
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);
    const perpX = -dirZ;
    const perpZ = dirX;
    for (let s = 0; s <= hMax; s++) {
      const u = s / hMax;
      const out = s * 0.42 + u * u * 2.2;
      const sx = Math.round(cx + dirX * out);
      const sz = Math.round(cz + dirZ * out);
      const sy = Math.min(GRID_H - 1, Math.round(12 + s * 0.92 - u * u * 1.2));
      g.set(sx, sy, sz, leafColor(u, sx, sy, sz, true), 'foliage');
      const halfW = s >= 2 && s <= hMax - 1 ? (s >= 4 ? 2 : 1) : 0;
      for (let w = -halfW; w <= halfW; w++) {
        if (w === 0) continue;
        const lx = Math.max(0, Math.min(GRID_W - 1, Math.round(sx + perpX * w)));
        const lz = Math.max(0, Math.min(GRID_D - 1, Math.round(sz + perpZ * w)));
        g.set(lx, sy, lz, leafColor(u, lx, sy, lz, false), 'foliage');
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
  name: '白皮芜菁块根',
  nameEn: 'Raw Turnip',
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
