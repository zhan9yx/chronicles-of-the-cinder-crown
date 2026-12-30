import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_hanging_garlic_onion_braids';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '梁下大蒜红葱编辫串';
export const displayNameEn = 'Ceiling Hanging Garlic and Onion Braids';

const MATERIAL_KEYS = Object.freeze(['timber', 'thatch', 'plaster', 'fabric']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['kitchen', 'cottage', 'tavern']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['ceiling_beam']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'ceiling_hanging',
  'universal', 'ceiling',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['ceiling']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d02_wall_art_shelves_hanging',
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
  const W = 32, H = 31, D = 11;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cz = 5;
  const railY = 25;

  // Twin pegged timber ceiling hanger brackets
  for (const bx of [6, 25]) {
    for (let y = railY; y <= 30; y++) {
      g.set(bx, y, cz, rgb(0x523722, (y - 25) * 4, 2, -2), 'timber');
      g.set(bx, y, cz + 1, rgb(0x64432a, (y - 25) * 4, 2, -2), 'timber');
    }
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 2; dz++) {
        g.set(bx + dx, 30, cz + dz, rgb(0x4a311e, (dx + dz) * 4, 2, -2), 'timber');
      }
    }
  }

  // Pegged wooden ceiling rail
  for (let x = 2; x <= 29; x++) {
    for (let y = railY; y <= railY + 1; y++) {
      for (let z = cz - 1; z <= cz + 1; z++) {
        const grain = ((x * 5 + z * 3) % 5 - 2) * 5;
        g.set(x, y, z, rgb(0x6e4b2e, grain, grain * 0.7, grain * 0.4), 'timber');
      }
    }
  }

  // 4 thick braided straw ropes studded 360 degrees with garlic bulbs & red onions
  const braids = [
    { cx: 5,  botY: 5,  kind: 'garlic', czOff: 0 },
    { cx: 12, botY: 0,  kind: 'onion',  czOff: 1 },
    { cx: 19, botY: 2,  kind: 'garlic', czOff: -1 },
    { cx: 26, botY: 4,  kind: 'onion',  czOff: 0 },
  ];

  for (const br of braids) {
    const bz = cz + br.czOff;
    // Hanging loop up to rail
    for (let y = br.botY + 1; y <= railY; y++) {
      const twist = Math.sin(y * 0.9) > 0 ? 10 : -8;
      g.set(br.cx, y, bz, rgb(0xc4a664, twist, twist * 0.8, -2), 'thatch');
      if (y >= br.botY + 2 && y <= railY - 1) {
        g.set(br.cx + (y % 2 === 0 ? 1 : -1), y, bz, rgb(0xb09252, twist, twist * 0.7, -4), 'thatch');
      }
    }
    // Spiral 360-degree studded bulbs
    for (let y = br.botY + 1; y <= railY - 3; y += 3) {
      const ang = (y * 1.9 + br.cx) % (Math.PI * 2);
      const bx = Math.round(br.cx + Math.cos(ang) * 1.6);
      const bzz = Math.round(bz + Math.sin(ang) * 1.6);
      const isGarlic = br.kind === 'garlic';
      const baseCol = isGarlic ? 0xe8e2d4 : ((y % 6 === 0) ? 0x8e3a4c : 0xb46234);
      const mat = isGarlic ? 'plaster' : 'fabric';
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          for (let dx = -1; dx <= 1; dx++) {
            const d = Math.hypot(dx, dy * 0.95, dz);
            if (d > 1.35) continue;
            const shade = (dx + dy) * 8 + (isGarlic ? 4 : -2);
            g.set(bx + dx, y + dy, bzz + dz, rgb(baseCol, shade, shade * 0.7, shade * 0.6), mat);
          }
        }
      }
    }
    // Bottom focal bulb reaching br.botY (longest braid touches y=0)
    const baseCol = br.kind === 'garlic' ? 0xece6d8 : 0x8e384e;
    const mat = br.kind === 'garlic' ? 'plaster' : 'fabric';
    for (let dy = 0; dy <= 2; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.hypot(dx, dy - 1, dz) > 1.45) continue;
          g.set(br.cx + dx, br.botY + dy, bz + dz, rgb(baseCol, dy * 6 + dx * 4, dy * 4, dy * 4), mat);
        }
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
  const prioMap = { plaster: 1, fabric: 2, thatch: 3, timber: 4 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'plaster';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'plaster';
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
