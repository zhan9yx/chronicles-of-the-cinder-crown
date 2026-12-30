import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_bath_toy_paper_boat';
export const VOXEL_SIZE = 0.008;
export const subKind = 'cork_bath_toy';
export const displayNameZh = '折纸小船浮具';
export const displayNameEn = 'Folded Paper Float Boat';

const ALLOWED_KEYS = Object.freeze(['fabric', 'timber']);

export const buoyancy = Object.freeze({
  density_kg_m3: 210,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'wash_water',
  'pond_still_water',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', subKind, buoyancy.mount_mode]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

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

const PAPER_BRIGHT = [0xf8f4ea, 0xf2ece0, 0xfcf9f2, 0xeae3d4];
const PAPER_SHADE = [0xd8d3c8, 0xcbc7be, 0xc2c8cf, 0xd4d0c5];
const PAPER_CREASE = [0xb5b9bf, 0xa8aeb5, 0xc4beb2];
const KEEL_WOOD = [0x6d4a2f, 0x7c5638, 0x5d3e26, 0x8a6140];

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

function buildGrid() {
  const W = 28;
  const H = 18;
  const D = 28;
  const g = grid(W, H, D, VOXEL_SIZE);

  const cx = 13.5;
  const cz = 13.5;

  // Classic origami folded boat: double upturned pointed prows along X (x=3..24 -> 22 voxels = 0.176m)
  // Subtle wooden keel batten strip underneath (y=0)
  for (let x = 7; x <= 20; x += 1) {
    g.set(x, 0, 13, KEEL_WOOD[x % KEEL_WOOD.length], 'timber');
    g.set(x, 0, 14, KEEL_WOOD[(x + 1) % KEEL_WOOD.length], 'timber');
  }

  // Boat hull bottom floor and flared slanted triangular side gunwales
  for (let x = 3; x <= 24; x += 1) {
    const ax = Math.abs(x - cx) / 10.5; // 0 center, 1 tip
    if (ax > 1.0) continue;

    // Height rises smoothly at both bow and stern prows
    const prowLift = Math.pow(ax, 2.2) * 3.8;
    const gunwaleTop = Math.round(4.6 + prowLift * 0.85);
    const botY = Math.round(1.0 + prowLift * 0.72);

    // Bottom hull width narrows to sharp points at bow & stern
    const halfWBot = Math.max(0.2, (1.0 - ax * 0.96) * 3.6);
    // Upper gunwale flares outward crisply
    const halfWTop = Math.max(0.2, (1.0 - ax * 0.92) * 5.8);

    // Bottom deck floor (y = botY)
    for (let z = Math.round(cz - halfWBot); z <= Math.round(cz + halfWBot); z += 1) {
      const hex = (x === 13 || x === 14)
        ? PAPER_CREASE[0]
        : PAPER_SHADE[(x + z) % PAPER_SHADE.length];
      g.set(x, botY, z, hex, 'fabric');
    }

    // Slanted port & starboard folded hull walls
    for (let y = botY; y <= gunwaleTop; y += 1) {
      const ty = gunwaleTop === botY ? 1 : (y - botY) / (gunwaleTop - botY);
      const halfW = halfWBot + (halfWTop - halfWBot) * ty;
      const zPort = Math.round(cz - halfW);
      const zStar = Math.round(cz + halfW);

      const isRim = y === gunwaleTop;
      const isFoldLine = Math.abs(ax - 0.38) < 0.08;
      const wallHex = isRim
        ? PAPER_BRIGHT[(x + y) % PAPER_BRIGHT.length]
        : isFoldLine
          ? PAPER_CREASE[(x + y) % PAPER_CREASE.length]
          : mixHex(PAPER_SHADE[(x + y) % PAPER_SHADE.length], PAPER_BRIGHT[0], ty * 0.55);

      g.set(x, y, zPort, wallHex, 'fabric');
      g.set(x, y, zStar, wallHex, 'fabric');

      // Subtle inner fold lip thickness near rim for crisp origami silhouette
      if (isRim && halfW > 1.2) {
        g.set(x, y, zPort + 1, mixHex(wallHex, 0xbec3ca, 0.25), 'fabric');
        g.set(x, y, zStar - 1, mixHex(wallHex, 0xbec3ca, 0.25), 'fabric');
      }
    }
  }

  // Central iconic origami triangular peak pyramid sail/cabin
  for (let y = 2; y <= 11; y += 1) {
    const ty = (y - 2) / 9;
    const halfX = Math.max(0, (1.0 - ty) * 5.2);
    const halfZ = Math.max(0, (1.0 - ty) * 2.8);

    for (let x = Math.round(cx - halfX); x <= Math.round(cx + halfX); x += 1) {
      for (let z = Math.round(cz - halfZ); z <= Math.round(cz + halfZ); z += 1) {
        const ax = Math.abs(x - cx) / Math.max(0.5, halfX);
        const az = Math.abs(z - cz) / Math.max(0.5, halfZ);
        if (ax + az > 1.28) continue;

        const isShell = y >= 9 || Math.abs(ax + az - 1.0) < 0.42;
        if (!isShell) continue;

        let hex;
        if (Math.abs(x - cx) < 0.9 && y >= 5) {
          hex = PAPER_BRIGHT[2];
        } else if (z > cz) {
          hex = PAPER_BRIGHT[(x + y + z) % PAPER_BRIGHT.length];
        } else {
          hex = mixHex(PAPER_SHADE[(x + y) % PAPER_SHADE.length], PAPER_BRIGHT[1], ty * 0.45);
        }
        g.set(x, y, z, hex, 'fabric');
      }
    }
  }

  // Subtle connecting timber cross-brace inside the keel seam so bow-to-stern keel reads cleanly
  g.set(13, 1, 13, KEEL_WOOD[0], 'timber');
  g.set(14, 1, 14, KEEL_WOOD[1], 'timber');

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
    buoyancy,
    suggestedRecipeTags,
    materialKeys: ALLOWED_KEYS,
    atomicSpec,
    dryShell: true,
    dryShellOnly: true,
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
  packId: 'pack_props_micro_garnish_floaters',
  name: displayNameZh,
  nameEn: displayNameEn,
  category: 'prop',
  subKind,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: ALLOWED_KEYS,
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'micro_garnish', subKind, buoyancy.mount_mode]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
