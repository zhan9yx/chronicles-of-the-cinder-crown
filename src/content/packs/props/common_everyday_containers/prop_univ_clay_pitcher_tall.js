import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_clay_pitcher_tall';
export const VOXEL_SIZE = 0.008;
export const SUB_KIND = 'clay_tableware';
export const DISPLAY_NAME_ZH = '高颈陶质斟壶';
export const DISPLAY_NAME_EN = 'Tall Clay Pitcher';
export const MATERIAL_KEYS = Object.freeze(['tile', 'glaze']);
export const DEFAULT_RECIPE = 'autumn_cider';
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 1500,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    rim_y: 0.296,
    min: Object.freeze([-0.056, 0.024, -0.056]),
    max: Object.freeze([0.056, 0.296, 0.056]),
    defaultRecipe: DEFAULT_RECIPE,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', SUB_KIND]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind: SUB_KIND,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(baseHex, amount, x, y, z) {
  const delta = Math.round((hash3(x, y, z) - 0.5) * 2 * amount);
  const r = Math.max(0, Math.min(255, ((baseHex >>> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((baseHex >>> 8) & 255) + Math.round(delta * 0.85)));
  const b = Math.max(0, Math.min(255, (baseHex & 255) + Math.round(delta * 0.72)));
  return (r << 16) | (g << 8) | b;
}

const CLAY_PAL = [0xba7852, 0xa86844, 0xc78761, 0x995d3b, 0xaf714d];
const CLAY_INNER = [0x6e452e, 0x5c3724, 0x7e4e35];
const GLAZE_CHESTNUT = [0x6e3a20, 0x5c2f19, 0x824729, 0x4d2513, 0x965532];

function downsampleLod1(src) {
  const nw = Math.max(1, Math.ceil(src.dimX / 2));
  const nh = Math.max(1, Math.ceil(src.dimY / 2));
  const nd = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nw, nh, nd, src.voxelSizeMeters * 2);
  const keys = src.materialKeys || MATERIAL_KEYS;
  for (let y = 0; y < nh; y++) {
    for (let z = 0; z < nd; z++) {
      for (let x = 0; x < nw; x++) {
        const counts = new Map();
        for (let dy = 0; dy < 2; dy++) {
          for (let dz = 0; dz < 2; dz++) {
            for (let dx = 0; dx < 2; dx++) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const val = src.cells[sx + sz * src.dimX + sy * src.dimX * src.dimZ];
              if (!val) continue;
              const mk = keys[(val >>> 24) - 1] || MATERIAL_KEYS[0];
              const k = `${mk}:${val & 0xffffff}`;
              counts.set(k, (counts.get(k) || 0) + 1);
            }
          }
        }
        if (counts.size === 0) continue;
        let best = null;
        let bestN = -1;
        for (const [k, n] of counts) {
          if (n > bestN) {
            bestN = n;
            best = k;
          }
        }
        const [mk, rgbStr] = best.split(':');
        dst.set(x, y, z, Number(rgbStr), mk);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function pitcherRadius(y) {
  if (y <= 2) return 5.8 + y * 0.3;
  if (y <= 15) return 6.4 + 2.8 * Math.sin(((y - 2) / 13) * Math.PI * 0.62);
  if (y <= 23) return 9.0 - 4.4 * Math.pow((y - 15) / 8, 1.15);
  if (y <= 32) return 4.6 + 0.35 * ((y - 23) / 9);
  return 4.95 + (y - 32) * 0.38; // tall pouring flare
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const lod = ctx?.lodLevel ?? ctx?.lod ?? 0;

  const g = grid(30, 40, 32, VOXEL_SIZE);
  const cx = 14.5;
  const cz = 15.5;
  const H = 36; // 37 voxels = 0.296m tall

  // 1. Tall-necked pitcher body with pinched pouring spout (+Z) & chestnut dipped slip glaze
  for (let y = 0; y <= H; y++) {
    const baseR = pitcherRadius(y);
    const throwRing = Math.sin(y * 1.4) * 0.14;

    for (let z = 0; z < 32; z++) {
      for (let x = 0; x < 30; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dx, dz); // 0 along +Z spout direction

        // Pinched pouring spout extending along +Z near the top lip
        let spoutBoost = 0;
        if (y >= 29 && dz > 0) {
          const spoutT = (y - 29) / (H - 29);
          const narrow = Math.exp(-Math.pow(dx / 2.2, 2));
          spoutBoost = narrow * spoutT * 3.2;
        }
        const outerR = baseR + throwRing + spoutBoost;
        const innerR = y <= 2 ? -1 : Math.max(2.3, outerR - 1.5);
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        if (y >= 3 && r < innerR) continue;
        if (y === 0 && r < 4.1) continue;

        // Organic scalloped drip edge for dipped chestnut slip glaze on upper shoulder & neck
        const dripEdge = 17.5 + 2.2 * Math.sin(ang * 5.0) + 1.4 * Math.cos(ang * 9.0 + 0.8);
        const isGlazed = y >= dripEdge && (r >= outerR - 1.1 || y >= H - 2);

        let color;
        let matKey = 'tile';
        if (isGlazed) {
          const gi = Math.floor(hash3(x + 2, y + 5, z) * GLAZE_CHESTNUT.length);
          color = jitterHex(GLAZE_CHESTNUT[gi], 11, x, y, z);
          matKey = 'glaze';
        } else if (y >= 3 && r < outerR - 1.0) {
          color = jitterHex(CLAY_INNER[Math.floor(hash3(x + 7, y, z + 3) * CLAY_INNER.length)], 8, x, y, z);
          matKey = 'tile';
        } else {
          const band = (Math.sin(y * 1.3) > 0.35 ? 1 : 0) + Math.floor(hash3(x, y, z) * (CLAY_PAL.length - 1));
          color = jitterHex(CLAY_PAL[band % CLAY_PAL.length], 10, x, y, z);
          matKey = 'tile';
        }

        g.set(x, y, z, color, matKey);
      }
    }
  }

  // 2. Graceful elongated strap handle on -Z side anchored solidly into shoulder & upper neck
  const hSteps = 56;
  for (let i = 0; i <= hSteps; i++) {
    const t = i / hSteps;
    const hy = 16.5 + t * 17.5;
    const attachR = pitcherRadius(hy) - 0.9;
    const archOut = Math.sin(t * Math.PI) * 4.8 + Math.sin(t * Math.PI * 2.0) * 0.6;
    const hz = cz - attachR - archOut;
    const hx = cx;

    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy + dz * dz > 1.3) continue;
          const gx = Math.round(hx + dx);
          const gy = Math.round(hy + dy);
          const gz = Math.round(hz + dz);
          if (gx < 0 || gy < 0 || gz < 0 || gx >= 30 || gy >= 40 || gz >= 32) continue;
          const glazedHandle = gy >= 20;
          const col = glazedHandle
            ? jitterHex(GLAZE_CHESTNUT[Math.floor(hash3(gx, gy, gz) * GLAZE_CHESTNUT.length)], 10, gx, gy, gz)
            : jitterHex(CLAY_PAL[Math.floor(hash3(gx, gy, gz) * CLAY_PAL.length)], 9, gx, gy, gz);
          g.set(gx, gy, gz, col, glazedHandle ? 'glaze' : 'tile');
        }
      }
    }
  }

  g.pruneFloatingVoxels();

  const targetGrid = lod >= 1 ? downsampleLod1(g) : g;
  return finish(id, targetGrid, ctx, {
    category: 'prop',
    subKind: SUB_KIND,
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    fluidContainers,
    furnishingMeta,
    atomicSpec,
    fluidSources: [],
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
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'prop',
  subKind: SUB_KIND,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  furnishingMeta,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
