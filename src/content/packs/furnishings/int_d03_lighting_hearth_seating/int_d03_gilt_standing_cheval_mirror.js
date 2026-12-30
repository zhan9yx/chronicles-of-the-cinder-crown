import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_gilt_standing_cheval_mirror';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '镀金立式穿衣镜';
export const displayNameEn = 'Gilt Standing Cheval Hall Mirror';

const MATERIAL_KEYS = Object.freeze(['timber', 'brass', 'glass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.15,
  roomTypes: Object.freeze(['bedroom', 'parlor', 'shop']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'seating_furniture',
  'kingdom_morningstar', 'floor',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d03_lighting_hearth_seating',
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
  const W = 13, H = 28, D = 8;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 6;

  // Twin splayed timber trestle legs (z=0..7 at y=0..2)
  for (const lx of [1, 11]) {
    for (let z = 0; z <= 7; z++) {
      const foot = (z === 0 || z === 7);
      const grain = ((z * 3 + lx) % 3 - 1) * 6;
      g.set(lx, 0, z, rgb(0x4a2e1c, grain, grain * 0.6, grain * 0.4), 'timber');
      if (z >= 1 && z <= 6) {
        g.set(lx, 1, z, rgb(0x5c3a22, grain + 4, 2, -2), 'timber');
      }
      if (z >= 2 && z <= 5) {
        g.set(lx, 2, z, rgb(0x6c4529, grain + 6, 4, 0), 'timber');
      }
      if (foot) g.set(lx, 0, z, rgb(0xc89a3d, 8, 6, -4), 'brass'); // brass caster tips
    }
    // Vertical carved timber side posts up to swivel height
    for (let y = 3; y <= 17; y++) {
      const shade = (y % 4 === 0) ? 8 : -4;
      g.set(lx, y, 3, rgb(0x5c3b24, shade, shade * 0.6, -2), 'timber');
      g.set(lx, y, 4, rgb(0x6e482c, shade + 4, shade * 0.6, 0), 'timber');
    }
    // Brass finial knob atop each side post
    g.set(lx, 18, 3, rgb(0xd8ae48, 10, 6, -2), 'brass');
    g.set(lx, 18, 4, rgb(0xe8c45e, 10, 8, 0), 'brass');
    // Brass swivel thumbscrew brackets connecting posts to mirror frame
    const bx = lx === 1 ? 2 : 10;
    g.set(bx, 13, 3, rgb(0xd8ac44, 12, 8, -2), 'brass');
    g.set(bx, 13, 4, rgb(0xc89a3d, 6, 4, -2), 'brass');
  }

  // Lower turned timber stretcher rail uniting trestle legs
  for (let x = 2; x <= 10; x++) {
    g.set(x, 2, 3, rgb(0x583822, (x % 2) * 8 - 4, 0, -2), 'timber');
    g.set(x, 2, 4, rgb(0x6c462b, (x % 2) * 8 - 4, 2, 0), 'timber');
  }

  // Gently tilted arched gilded brass frame & full-length silver-sky reflective glass plate
  for (let y = 4; y <= 26; y++) {
    // Subtle backward tilt from bottom (z=4) to top (z=2)
    const zBack = y < 11 ? 4 : (y < 20 ? 3 : 2);
    const zFront = zBack + 1;
    // Arched crown taper above y = 21
    const halfW = y <= 21 ? 4 : Math.max(1, Math.round(4 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 21) / 5.5, 2)))));
    for (let x = cx - halfW; x <= cx + halfW; x++) {
      const isEdge = (x === cx - halfW || x === cx + halfW || y === 4 || y === 26 || (y > 21 && Math.abs(x - cx) === halfW));
      if (isEdge) {
        const gShade = ((x + y) % 2 === 0 ? 10 : -4) + (y - 14) * 0.5;
        g.set(x, y, zBack, rgb(0xb88c32, gShade, gShade * 0.8, -4), 'brass');
        g.set(x, y, zFront, rgb(0xe4bc56, gShade + 6, gShade * 0.8, 0), 'brass');
      } else {
        // Wooden backing behind glass
        g.set(x, y, zBack, rgb(0x4c3220, (x % 2) * 6 - 3, 0, -2), 'timber');
        // Diagonal silver-sky specular reflection streaks across mirror glass
        const streak = ((x + y) % 7 === 0 || (x + y) % 7 === 1) ? 24 : 0;
        const gTone = (y - 14) * 1.4 + streak;
        g.set(x, y, zFront, rgb(0xc6dae6, gTone, gTone + 4, gTone + 8), 'glass');
      }
    }
  }
  // Ornate brass crest finial atop mirror arch
  g.set(cx, 27, 2, rgb(0xe8c45e, 12, 8, 0), 'brass');
  g.set(cx, 27, 3, rgb(0xf4d676, 12, 10, 2), 'brass');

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
  const prioMap = { timber: 1, brass: 2, glass: 3 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'timber';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'timber';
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
