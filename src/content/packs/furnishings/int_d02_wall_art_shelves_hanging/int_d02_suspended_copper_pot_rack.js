import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_suspended_copper_pot_rack';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '吊顶红铜厨锅悬挂架';
export const displayNameEn = 'Suspended Copper Pot Ceiling Rack';

const MATERIAL_KEYS = Object.freeze(['iron', 'brass', 'forged_metal']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['kitchen', 'tavern', 'manor_kitchen']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([2, 3]),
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
  worldRole: 'storage',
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

function link6(g, x0, y0, z0, x1, y1, z1, col, mat) {
  let x = Math.round(x0), y = Math.round(y0), z = Math.round(z0);
  const tx = Math.round(x1), ty = Math.round(y1), tz = Math.round(z1);
  g.set(x, y, z, col, mat);
  while (x !== tx || y !== ty || z !== tz) {
    const dx = Math.abs(tx - x), dy = Math.abs(ty - y), dz = Math.abs(tz - z);
    if (dx >= dy && dx >= dz) x += Math.sign(tx - x);
    else if (dy >= dz) y += Math.sign(ty - y);
    else z += Math.sign(tz - z);
    g.set(x, y, z, col, mat);
  }
}

// Hollow dry pot/pan hanging vertically from handle at topY
function drawHangingPot(g, cx, cz, topY, botY, rad, rimThick, colHex, mat) {
  const potCenterY = botY + rad;
  // Iron S-hook and vertical handle connecting up to rack ring
  for (let y = potCenterY + rad; y <= topY; y++) {
    g.set(cx, y, cz, rgb(0x5a626c, (y % 2) * 8 - 4, 2, 4), 'iron');
  }
  // Hollow circular pot facing +Z (open empty interior!)
  const zBack = cz - Math.floor(rimThick / 2);
  const zFront = zBack + rimThick;
  for (let dy = -rad; dy <= rad; dy++) {
    for (let dx = -rad; dx <= rad; dx++) {
      const r = Math.hypot(dx, dy);
      if (r > rad + 0.35) continue;
      const isWall = r >= rad - 0.9;
      const shade = (dx * 3 + dy * 4) + (isWall ? 8 : -10);
      if (isWall) {
        for (let z = zBack; z <= zFront; z++) {
          g.set(cx + dx, potCenterY + dy, z, rgb(colHex, shade, shade * 0.65, shade * 0.45), mat);
        }
      } else {
        // Closed dry back wall only, front cavity completely empty!
        g.set(cx + dx, potCenterY + dy, zBack, rgb(colHex, shade - 8, shade * 0.5, shade * 0.3), mat);
      }
    }
  }
}

function buildGrid() {
  const W = 38, H = 30, D = 22;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 18.5, cz = 10.5;
  const rackY = 17;

  // Ceiling iron canopy plate
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      if (Math.hypot(dx / 4.2, dz / 3.2) > 1) continue;
      g.set(Math.round(cx + dx), 29, Math.round(cz + dz), rgb(0x3a4048, (dx + dz) * 3, 2, 4), 'iron');
      if (Math.abs(dx) <= 2 && Math.abs(dz) <= 2) {
        g.set(Math.round(cx + dx), 28, Math.round(cz + dz), rgb(0x4c545e, 6, 4, 6), 'iron');
      }
    }
  }

  // Rectangular wrought-iron pot-rack frame with rounded corners + cross-bars
  const x0 = 4, x1 = 33, z0 = 3, z1 = 18;
  for (let x = x0; x <= x1; x++) {
    for (const z of [z0, z1]) {
      g.set(x, rackY, z, rgb(0x40464e, (x % 3) * 6 - 4, 2, 4), 'iron');
      g.set(x, rackY + 1, z, rgb(0x525862, (x % 3) * 6 - 4, 2, 4), 'iron');
    }
  }
  for (let z = z0; z <= z1; z++) {
    for (const x of [x0, x1]) {
      g.set(x, rackY, z, rgb(0x40464e, (z % 3) * 6 - 4, 2, 4), 'iron');
      g.set(x, rackY + 1, z, rgb(0x525862, (z % 3) * 6 - 4, 2, 4), 'iron');
    }
  }
  // Cross-grid bars
  for (let x = x0 + 1; x < x1; x++) {
    g.set(x, rackY, Math.round(cz), rgb(0x4c525a, 0, 2, 4), 'iron');
  }
  for (const bx of [12, 19, 26]) {
    for (let z = z0 + 1; z < z1; z++) {
      g.set(bx, rackY, z, rgb(0x4c525a, 0, 2, 4), 'iron');
    }
  }

  // 4 diagonal 6-connected iron suspension chains from canopy to rack corners
  const corners = [[x0 + 1, z0 + 1], [x1 - 1, z0 + 1], [x0 + 1, z1 - 1], [x1 - 1, z1 - 1]];
  for (const [kx, kz] of corners) {
    link6(g, cx + (kx < cx ? -2 : 2), 28, cz + (kz < cz ? -1 : 1), kx, rackY + 1, kz, rgb(0x565e68, 6, 4, 6), 'iron');
  }

  // 5 3D hollow dry hammered-copper ('brass') & 'forged_metal' pots/pans/skillets
  drawHangingPot(g, 9,  z0 + 1, rackY, 4, 3, 2, 0xc8743c, 'brass');        // copper saucepan
  drawHangingPot(g, 19, z1 - 1, rackY, 0, 4, 3, 0xd48044, 'brass');        // large copper skillet (touches y=0)
  drawHangingPot(g, 29, z0 + 1, rackY, 5, 3, 2, 0x626a74, 'forged_metal'); // forged iron pan
  drawHangingPot(g, 13, z1 - 1, rackY, 6, 2, 2, 0x707882, 'forged_metal'); // small iron pot
  drawHangingPot(g, 25, z1 - 1, rackY, 3, 3, 2, 0xc06d36, 'brass');        // copper colander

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
  const prioMap = { iron: 1, brass: 2, forged_metal: 3 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'iron';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'iron';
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
