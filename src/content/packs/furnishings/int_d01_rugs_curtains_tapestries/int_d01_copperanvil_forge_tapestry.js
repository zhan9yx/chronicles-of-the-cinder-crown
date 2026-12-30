import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_copperanvil_forge_tapestry';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铜砧锻炉齿轮纹挂毯';
export const displayNameEn = 'Copperanvil Forge Emblem Tapestry';

const MATERIAL_KEYS = Object.freeze(['fabric', 'brass', 'forged_metal']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['guild_hall', 'smithy_office', 'tavern']),
  cultures: Object.freeze(['ironvein']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'banner',
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'tapestry',
  'commonwealth_copperanvil', 'wall',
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
  packId: 'pack_furnishings_int_d01_rugs_curtains_tapestries',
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
  const W = 46, H = 64, D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 22.5, cy = 35.0, rodY = 59;

  // -Z wall-mount forged_metal brackets
  for (const bx of [10, 35]) {
    for (let y = 57; y <= 61; y++) {
      g.set(bx, y, 0, rgb(0x3a3e44, (y - 59) * 4, 2, 4), 'forged_metal');
      g.set(bx, y, 1, rgb(0x4c525a, (y - 59) * 4, 2, 4), 'forged_metal');
    }
    g.set(bx, rodY, 2, rgb(0x5a626a, 8, 6, 8), 'forged_metal');
  }

  // Forged steel crossbar + riveted brass hammer-head finials
  for (let x = 3; x <= 42; x++) {
    for (let y = 58; y <= 60; y++) {
      for (let z = 2; z <= 4; z++) {
        if ((y === 58 || y === 60) && (z === 2 || z === 4)) continue;
        g.set(x, y, z, rgb(0x4c5058, ((x % 4 === 0) ? 10 : -4), 2, 4), 'forged_metal');
      }
    }
  }
  for (const side of [-1, 1]) {
    const fx = side < 0 ? 2 : 43;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dz = 2; dz <= 4; dz++) {
        g.set(fx, rodY + dy, dz, rgb(0xc87d38, 10 - Math.abs(dy) * 4, 4, -4), 'brass');
        g.set(fx + side, rodY + dy, 3, rgb(0xd89246, 8, 4, -2), 'brass');
      }
    }
  }

  // Forged metal hanging rings orthogonally 6-connected across z=2..4 from crossbar (y=58, z=3) into banner top (y=56, z=2..3)
  for (let x = 8; x <= 37; x += 4) {
    for (let z = 2; z <= 4; z++) {
      g.set(x, 57, z, rgb(0x626872, 8, 8, 10), 'forged_metal');
      g.set(x, 56, z, rgb(0x4a5058, 4, 4, 6), 'forged_metal');
    }
  }

  // Charcoal & burnt-copper tapestry body with riveted brass borders and bottom fringe
  for (let x = 6; x <= 39; x++) {
    const wave = Math.sin((x - 6) * 0.25) * 0.45;
    for (let y = 3; y <= 56; y++) {
      const zBack = clamp(2 + Math.round(wave), 1, 3);
      const isBorder = x <= 8 || x >= 37 || y >= 53 || y <= 6;
      const isRivet = (x === 7 || x === 38) && (y % 6 === 0);
      const weave = ((x + y) % 2 === 0) ? 6 : -6;
      for (let z = zBack; z <= zBack + 1; z++) {
        if (isBorder) {
          g.set(x, y, z, rgb(0x8c5024, weave, weave * 0.6, -2), 'fabric');
        } else {
          g.set(x, y, z, rgb(0x2d2828, weave, weave * 0.8, weave * 0.8), 'fabric');
        }
      }
      if (isRivet) {
        g.set(x, y, zBack + 2, rgb(0xd8a244, 10, 6, -4), 'brass');
      }
    }
    // Grounded forged metal & brass weighted hem tassels reaching y = 0
    for (let y = 0; y <= 2; y++) {
      const isMetal = (x % 3 === 0);
      g.set(x, y, 2, isMetal ? rgb(0xc88a38, 8, 4, -2) : rgb(0x6c4224, 0, 0, -2), isMetal ? 'brass' : 'fabric');
      g.set(x, y, 3, isMetal ? rgb(0x707680, 6, 6, 8) : rgb(0x8a522a, 4, 2, 0), isMetal ? 'forged_metal' : 'fabric');
    }
  }

  // +1v/+2v proud embossed Copperanvil gear ring
  for (let y = 18; y <= 52; y++) {
    for (let x = 9; x <= 36; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const tooth = Math.cos(angle * 10) > 0.35;
      const inGear = (r >= 9.0 && r <= (tooth ? 13.0 : 11.2));
      if (inGear) {
        const shade = ((Math.round(r) % 2 === 0) ? 8 : -4) + dy * 0.4;
        g.set(x, y, 4, rgb(0xd0843c, shade, shade * 0.6, -4), 'brass');
        if (r >= 9.6 && r <= 11.0) g.set(x, y, 5, rgb(0xe49c4e, shade + 6, shade * 0.5, 0), 'brass');
      }
    }
  }

  // Forged steel anvil silhouette centered inside the gear
  for (let dy = -6; dy <= 4; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const inHorn = dy >= 1 && dy <= 3 && dx >= -7 && dx <= -3 && (dy <= 3 - (-dx - 3) * 0.45);
      const inFace = dy >= 1 && dy <= 4 && dx >= -3 && dx <= 6;
      const inWaist = dy >= -3 && dy <= 0 && dx >= -2 && dx <= 3;
      const inBase = dy >= -6 && dy <= -4 && dx >= -5 && dx <= 5;
      if (inHorn || inFace || inWaist || inBase) {
        const px = Math.round(cx + dx);
        const py = Math.round(cy + dy);
        g.set(px, py, 4, rgb(0x767e88, dy * 3, dy * 3, dy * 4), 'forged_metal');
        g.set(px, py, 5, rgb(0x98a2ac, dy * 3 + 6, dy * 3 + 6, dy * 4 + 6), 'forged_metal');
      }
    }
  }

  // Crossed smithing hammer accent above anvil
  for (let i = -3; i <= 3; i++) {
    g.set(Math.round(cx + i), Math.round(cy + 6 + i * 0.4), 5, rgb(0xdca048, 8, 6, -2), 'brass');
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
  const prioMap = { fabric: 1, forged_metal: 2, brass: 3 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'fabric';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'fabric';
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
