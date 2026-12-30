import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_basalt_brass_foundry_hearth_mantel';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '玄武岩黄铜镶边壁炉架';
export const displayNameEn = 'Basalt and Brass Foundry Hearth Mantel';

const MATERIAL_KEYS = Object.freeze(['stone', 'forged_metal', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['guild_hall', 'smithy_office', 'study']),
  cultures: Object.freeze(['ironvein']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['mantel_shelf']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer',
  'hearth_mantel', 'ironvein', 'wall',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['wall']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d04_room_customizer_arch_parts',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function rgb(hex, dr, dg, db) {
  const r = clamp(((hex >>> 16) & 255) + Math.round(dr), 0, 255);
  const g = clamp(((hex >>> 8) & 255) + Math.round(dg), 0, 255);
  const b = clamp((hex & 255) + Math.round(db), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function buildGrid() {
  const W = 30, H = 25, D = 8;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 14.5;

  // Dark chiseled basalt jamb piers grounded at y=0 (open central arched firebox void)
  for (const side of [0, 1]) {
    const x0 = side === 0 ? 1 : 23;
    const x1 = side === 0 ? 6 : 28;
    for (let y = 0; y <= 17; y++) {
      const isBase = y <= 2;
      for (let x = x0; x <= x1; x++) {
        for (let z = 0; z <= (isBase ? 5 : 4); z++) {
          const chisel = ((x * 5 + y * 3 + z * 7) % 5 - 2) * 5;
          const isMetalBand = (y === 4 || y === 10 || y === 15);
          if (isMetalBand && z >= 3) {
            g.set(x, y, z, rgb(0x525a64, chisel, chisel, chisel + 4), 'forged_metal');
          } else {
            g.set(x, y, z, rgb(isBase ? 0x2c2e34 : 0x3b3e46, chisel, chisel, chisel + 4), 'stone');
          }
        }
      }
      // Riveted brass vertical corner trim
      if (y >= 3 && y <= 16) {
        const rx = side === 0 ? 6 : 23;
        const isRivet = (y % 3 === 0);
        g.set(rx, y, 5, rgb(isRivet ? 0xe4b850 : 0xc28a38, 8, 6, -4), 'brass');
      }
    }
    const outX = side === 0 ? 0 : 29;
    for (let y = 0; y <= 1; y++) {
      for (let z = 0; z <= 5; z++) {
        g.set(outX, y, z, rgb(0x282a30, (z % 2) * 6 - 3, 2, 4), 'stone');
      }
    }
  }

  // Open central arched firebox lintel & dark foundry hood frieze
  for (let x = 1; x <= 28; x++) {
    const dx = Math.abs(x - cx);
    const archH = dx <= 7.8 ? Math.round(11 + Math.sqrt(Math.max(0, 64 - dx * dx)) * 0.5) : 0;
    for (let y = 12; y <= 20; y++) {
      if (dx <= 7.6 && y <= archH) continue;
      for (let z = 0; z <= 5; z++) {
        if (y < 17 && z === 5) continue;
        const chisel = ((x * 3 + y * 5 + z * 7) % 5 - 2) * 5;
        const isSteelRim = y <= archH + 1 && dx <= 8.5;
        g.set(x, y, z, rgb(isSteelRim ? 0x565e68 : 0x363940, chisel, chisel, chisel + 4), isSteelRim ? 'forged_metal' : 'stone');
      }
    }
  }

  // Riveted brass horizontal band across frieze
  for (let x = 2; x <= 27; x++) {
    g.set(x, 18, 5, rgb(x % 3 === 0 ? 0xe6bc54 : 0xc8903c, 6, 4, -2), 'brass');
  }

  // Gear keystone boss at center
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 2.3) continue;
      const isTooth = d > 1.7 && ((dx + dy) % 2 === 0);
      if (d <= 1.8 || isTooth) {
        g.set(Math.round(cx + dx), 18 + dy, 6, rgb(d <= 0.9 ? 0x5e6670 : 0xd8a642, 8, 6, -2), d <= 0.9 ? 'forged_metal' : 'brass');
      }
    }
  }

  // Corbelled forged_metal brackets
  for (const bx of [3, 4, 25, 26]) {
    g.set(bx, 18, 6, rgb(0x4a525c, 4, 4, 6), 'forged_metal');
    g.set(bx, 19, 6, rgb(0x5a626e, 6, 6, 8), 'forged_metal');
    g.set(bx, 20, 6, rgb(0x646c78, 8, 6, 8), 'forged_metal');
    g.set(bx, 20, 7, rgb(0x525a64, 4, 4, 6), 'forged_metal');
  }

  // Stepped basalt & brass foundry mantel shelf (y=21..24, z=0..7)
  for (let y = 21; y <= 24; y++) {
    const zMax = y === 21 ? 6 : (y === 22 ? 7 : (y === 23 ? 7 : 6));
    const xPad = y === 24 ? 1 : 0;
    for (let x = xPad; x <= W - 1 - xPad; x++) {
      for (let z = 0; z <= zMax; z++) {
        const chisel = ((x * 5 + z * 3) % 5 - 2) * 4;
        const mat = y === 22 && z === zMax ? 'brass' : (y === 21 ? 'forged_metal' : 'stone');
        const col = mat === 'brass' ? 0xc8923a : (mat === 'forged_metal' ? 0x4c545e : 0x383b42);
        g.set(x, y, z, rgb(col, chisel, chisel, chisel + 4), mat);
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src, pitch) {
  const nx = Math.max(1, Math.ceil(src.dimX / 2));
  const ny = Math.max(1, Math.ceil(src.dimY / 2));
  const nz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, pitch);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(src.materialKeys.map((k, i) => [k, i + 1]));
  const prioMap = { stone: 1, forged_metal: 2, brass: 3 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'stone';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'stone';
          dst.set(x, y, z, best & 0xffffff, mk);
        }
      }
    }
  }
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
