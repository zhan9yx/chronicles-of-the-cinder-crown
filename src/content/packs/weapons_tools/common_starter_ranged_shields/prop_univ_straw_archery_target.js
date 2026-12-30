import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_straw_archery_target';
export const VOXEL_SIZE = 0.015625;
export const subKind = 'training_prop';
export const displayNameZh = '粗编稻草靶圆盘';
export const displayNameEn = 'Woven Straw Target Disc';

const ALLOWED_KEYS = Object.freeze(['thatch', 'fabric', 'timber']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', subKind]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind,
  everydayStarterTier: 'common_everyday',
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mixHex(a, b, t) {
  const k = clamp01(t);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  );
}

const STRAW_LIGHT = [0xd4b26a, 0xc7a35a, 0xe0c078];
const STRAW_DARK = [0x9e7a3b, 0x8f6c31, 0xad8845];
const TIMBER = [0x6d4a2f, 0x7d5738, 0x5d3d25, 0x8a6140];
const RING_WHITE = 0xf0eadb;
const RING_BLUE = 0x2f5f91;
const RING_RED = 0xb8372e;
const RING_GOLD = 0xe8b93a;

function downsampleLod1(src, nextVoxelSize) {
  const dx = Math.max(1, Math.ceil(src.dimX / 2));
  const dy = Math.max(1, Math.ceil(src.dimY / 2));
  const dz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(dx, dy, dz, nextVoxelSize);
  for (let y = 0; y < dy; y += 1) {
    for (let z = 0; z < dz; z += 1) {
      for (let x = 0; x < dx; x += 1) {
        let bestCount = 0;
        let bestCell = 0;
        const counts = new Map();
        for (let oy = 0; oy < 2; oy += 1) {
          for (let oz = 0; oz < 2; oz += 1) {
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              const sy = y * 2 + oy;
              const sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (cell === 0) continue;
              const c = (counts.get(cell) || 0) + 1;
              counts.set(cell, c);
              if (c > bestCount) {
                bestCount = c;
                bestCell = cell;
              }
            }
          }
        }
        if (bestCell !== 0) {
          const matId = (bestCell >>> 24) & 0xff;
          const rgb = bestCell & 0xffffff;
          const key = src.materialKeys[matId - 1] || ALLOWED_KEYS[0];
          dst.set(x, y, z, rgb, key);
        }
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function drawBeam(g, x0, y0, z0, x1, y1, z1, thick, matKey) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)) * 2;
  for (let i = 0; i <= steps; i += 1) {
    const t = steps === 0 ? 0 : i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    for (let dy = -thick; dy <= thick; dy += 1) {
      for (let dz = -thick; dz <= thick; dz += 1) {
        for (let dx = -thick; dx <= thick; dx += 1) {
          if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > thick + 1) continue;
          const px = cx + dx;
          const py = cy + dy;
          const pz = cz + dz;
          if (px < 0 || px >= g.dimX || py < 0 || py >= g.dimY || pz < 0 || pz >= g.dimZ) continue;
          const n = hash3(px, py, pz);
          g.set(px, py, pz, mixHex(TIMBER[(px + py + pz) % TIMBER.length], 0x4b311d, n * 0.34), matKey);
        }
      }
    }
  }
}

function buildGrid() {
  // 56x72x44 @ 0.015625m -> target height ~1.06m (68 voxels)
  const W = 56;
  const H = 72;
  const D = 44;
  const g = grid(W, H, D, VOXEL_SIZE);

  const cx = 27.5;
  const bossCy = 44.0;
  const bossCz = 22.0;
  const bossR = 20.5;

  // 3-legged sturdy timber easel tripod stand touching minY === 0
  drawBeam(g, 11, 0, 29, 24, 65, 20, 1, 'timber'); // front-left leg
  drawBeam(g, 44, 0, 29, 31, 65, 20, 1, 'timber'); // front-right leg
  drawBeam(g, 27, 0, 4, 27, 65, 20, 1, 'timber');  // rear brace leg
  // Lower front crossbar ledger supporting bottom edge of straw boss
  drawBeam(g, 13, 24, 26, 42, 24, 26, 1, 'timber');
  // Upper apex binding block
  for (let y = 63; y <= 67; y += 1) {
    for (let z = 18; z <= 22; z += 1) {
      for (let x = 24; x <= 31; x += 1) {
        g.set(x, y, z, mixHex(TIMBER[(x + y + z) % TIMBER.length], 0x523620, 0.2), 'timber');
      }
    }
  }

  // Thick coiled concentric straw boss disc mounted with slight backward tilt on tripod
  // Features physical 3D annular coil ridges/grooves, +1v proud radial rim lashings, and +1v stepped pinned target cloth
  const LASH_TWINE = 0x6f5023;
  const PIN_WOOD = 0x4b311d;
  const clothR = bossR - 2.3;

  for (let y = 20; y <= 67; y += 1) {
    const dy = y - bossCy;
    const zCenter = bossCz + (y - bossCy) * -0.14;
    for (let x = 4; x <= 51; x += 1) {
      const dx = x - cx;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const coilPhase = (r / 2.2) * Math.PI;
      const coilBand = Math.floor(r / 2.2) % 2 === 0;
      const isCoilRidge = Math.sin(coilPhase) >= 0;
      const wrapLash = Math.abs(Math.sin(ang * 12.0)) > 0.90;

      // Physical 3D outer rim wave + proud lashing cord wrap at outer edge
      const effBossR = bossR + (isCoilRidge ? 0.45 : -0.35) + (wrapLash ? 0.95 : 0);
      if (r > effBossR) continue;

      // Genuine >= 1 voxel annular coil relief on back & front faces
      const relief = isCoilRidge ? 1 : 0;
      const lashBoost = (wrapLash && r > bossR - 2.4) ? 1 : 0;
      const zBack = Math.round(zCenter - 3.2) - relief - lashBoost;
      const zFrontBase = Math.round(zCenter + 3.2) + relief;
      const zFront = zFrontBase + lashBoost;

      for (let z = zBack; z <= zFront; z += 1) {
        if (z < 0 || z >= D) continue;
        const n = hash3(x, y, z);
        const isLashCord = wrapLash && r > bossR - 2.5 && (z <= zBack + 1 || z >= zFront - 1 || r > bossR - 0.5);
        if (isLashCord) {
          g.set(x, y, z, mixHex(LASH_TWINE, 0x9b7a40, n * 0.28), 'fabric');
        } else {
          // Coiled golden woven straw boss body (thatch)
          const strawPal = coilBand ? STRAW_LIGHT : STRAW_DARK;
          let hex = strawPal[(x + y + z) % strawPal.length];
          hex = mixHex(hex, coilBand ? 0xe7ca82 : 0x7b5a24, n * 0.3);
          g.set(x, y, z, hex, 'thatch');
        }
      }

      // Stepped +1 voxel proud pinned linen target cloth on the front face
      if (r <= clothR) {
        const clothZ = Math.round(zCenter + 3.2) + 2;
        if (clothZ >= 0 && clothZ < D) {
          const rn = r / clothR;
          let clothHex;
          if (rn < 0.22) clothHex = RING_GOLD;
          else if (rn < 0.44) clothHex = RING_RED;
          else if (rn < 0.68) clothHex = RING_BLUE;
          else clothHex = RING_WHITE;
          const n = hash3(x, y, clothZ);
          clothHex = mixHex(clothHex, ((x + y) % 2 === 0) ? 0xffffff : 0x302b24, n * 0.14);
          // Backfill bridge voxel so the cloth sheet is always 6-connected to the straw boss even over recessed grooves
          if (clothZ - 1 >= 0) {
            g.set(x, y, clothZ - 1, mixHex(STRAW_DARK[0], 0x7b5a24, n * 0.2), 'thatch');
          }
          g.set(x, y, clothZ, clothHex, 'fabric');

          // Subtle bullseye ring seam relief (+1v ridge on outer hem edge & center tack)
          const isPin = Math.abs(Math.abs(ang) - Math.PI * 0.25) < 0.08 && Math.abs(r - (clothR - 1.4)) < 0.85
            || Math.abs(Math.abs(ang) - Math.PI * 0.75) < 0.08 && Math.abs(r - (clothR - 1.4)) < 0.85;
          if (isPin && clothZ + 1 < D) {
            g.set(x, y, clothZ + 1, mixHex(PIN_WOOD, 0x8a6140, n * 0.25), 'timber');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  return finish(id, g, ctx, {
    materialKeys: ALLOWED_KEYS,
    atomicSpec,
    furnishingMeta,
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
  packId: 'pack_weapons_tools_common_starter_ranged_shields',
  name: displayNameZh,
  nameEn: displayNameEn,
  category: 'prop',
  subKind,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_KEYS,
  atomicSpec,
  furnishingMeta,
  worldTags: Object.freeze(['prop', 'common_everyday', subKind]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
