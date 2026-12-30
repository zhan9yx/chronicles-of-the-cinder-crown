import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_open_pine_cupboard';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 70;
const GRID_H = 108;
const GRID_D = 36;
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

function pineColor(x, y, z, dark = false, plankShift = 0) {
  const n = (hash3(Math.floor(x / 2), Math.floor(y / 3), Math.floor(z / 2)) - 0.5) * 16;
  const g = Math.round(Math.sin(Math.floor(y / 2) * 0.35 + Math.floor(x / 2) * 0.5) * 3) * 3;
  const d = (dark ? -18 : 6) + plankShift;
  return rgb(174 + g + d + n, 134 + g * 0.72 + d * 0.65 + n, 84 + g * 0.45 + d * 0.4 + n);
}

function endgrainColor(x, y, z) {
  const n = (hash3(x, y, z) - 0.5) * 14;
  return rgb(138 + n, 98 + n, 58 + n);
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['furnishing', 'common_everyday', 'storage']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'shelf',
  surfaceTopY: 0.75,
  supportsClutter: true,
  supportRects: Object.freeze([
    Object.freeze({ x: 0, z: 0.02, hx: 0.44, hz: 0.16 }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'cupboard_front',
      kind: 'use',
      approachLocal: Object.freeze([0, 0, 0.85]),
      contactLocal: Object.freeze([0, 0.75, 0.16]),
      exitLocal: Object.freeze([0, 0, 0.92]),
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

  const x0 = 2;
  const x1 = 67; // 66 vox = 1.03125m wide
  const zBack = 1;
  const zBaseFront = 33; // 33 vox = 0.515625m deep
  const zTopFront = 20;

  // Tongue-and-groove plank back y=5..103, z=zBack..zBack+1
  for (let y = 5; y <= 103; y++) {
    for (let x = x0 + 2; x <= x1 - 2; x++) {
      const plankIdx = Math.floor(x / 6);
      const isGroove = (x % 6) === 0;
      const shift = ((plankIdx % 3) - 1) * 7;
      g.set(x, y, zBack, pineColor(x, y, zBack, isGroove, shift), 'timber');
      if (!isGroove) {
        g.set(x, y, zBack + 1, pineColor(x, y, zBack + 1, false, shift), 'timber');
      }
    }
  }

  // Lower base side uprights y=0..46, z=zBack..zBaseFront
  for (const [sx0, sx1] of [[x0, x0 + 2], [x1 - 2, x1]]) {
    for (let y = 0; y <= 46; y++) {
      for (let z = zBack; z <= zBaseFront; z++) {
        // Scalloped bracket-foot cutout at front & back bottom y=0..3
        if (y <= 3 && z > zBack + 6 && z < zBaseFront - 6) continue;
        for (let x = sx0; x <= sx1; x++) {
          g.set(x, y, z, pineColor(x, y, z, y < 2), 'timber');
        }
      }
    }
  }

  // Front kickboard plinth with center arch cutout y=0..5
  for (let x = x0 + 2; x <= x1 - 2; x++) {
    for (let y = 0; y <= 5; y++) {
      if (y <= 3 && x > x0 + 10 && x < x1 - 10) continue;
      g.set(x, y, zBaseFront - 1, pineColor(x, y, zBaseFront - 1, y < 2), 'timber');
      g.set(x, y, zBaseFront - 2, pineColor(x, y, zBaseFront - 2, true), 'timber');
    }
  }

  // Lower 2-tier open pot base shelves: bottom y=6..7, mid y=26..27
  for (const [sy0, sy1] of [[6, 7], [26, 27]]) {
    for (let x = x0 + 2; x <= x1 - 2; x++) {
      for (let z = zBack + 1; z <= zBaseFront - 1; z++) {
        for (let y = sy0; y <= sy1; y++) {
          g.set(x, y, z, pineColor(x, y, z, y === sy0), 'timber');
        }
      }
    }
    // Exposed endgrain shelf tenons peeking through side uprights
    for (let z = zBack + 7; z <= zBaseFront - 7; z += 9) {
      g.set(x0 - 1, sy0, z, endgrainColor(x0 - 1, sy0, z), 'endgrain');
      g.set(x0 - 1, sy1, z, endgrainColor(x0 - 1, sy1, z), 'endgrain');
      g.set(x1 + 1, sy0, z, endgrainColor(x1 + 1, sy0, z), 'endgrain');
      g.set(x1 + 1, sy1, z, endgrainColor(x1 + 1, sy1, z), 'endgrain');
    }
  }

  // Thick counter top y=45..47 (48 * 0.015625 = 0.75m) overhanging slightly
  for (let x = x0 - 1; x <= x1 + 1; x++) {
    for (let z = zBack; z <= zBaseFront + 1; z++) {
      for (let y = 45; y <= 47; y++) {
        if (y === 45 && z === zBaseFront + 1) continue;
        g.set(x, y, z, pineColor(x, y, z, y === 45 || (z % 8 === 0)), 'timber');
      }
    }
  }

  // Upper setback plate-rack side uprights y=48..102, z=zBack..zTopFront
  for (const [sx0, sx1] of [[x0 + 1, x0 + 2], [x1 - 2, x1 - 1]]) {
    for (let y = 48; y <= 102; y++) {
      for (let z = zBack; z <= zTopFront; z++) {
        for (let x = sx0; x <= sx1; x++) {
          g.set(x, y, z, pineColor(x, y, z, false), 'timber');
        }
      }
    }
  }

  // Upper 3-tier plate rack shelves y=63..64, 80..81, 96..97 with front plate-guard rails
  for (const sy0 of [63, 80, 96]) {
    for (let x = x0 + 2; x <= x1 - 2; x++) {
      for (let z = zBack + 1; z <= zTopFront - 1; z++) {
        g.set(x, sy0, z, pineColor(x, sy0, z, true), 'timber');
        g.set(x, sy0 + 1, z, pineColor(x, sy0 + 1, z, false), 'timber');
      }
      // Thin raised front plate-guard rail
      g.set(x, sy0 + 2, zTopFront - 2, pineColor(x, sy0 + 2, zTopFront - 2, true), 'timber');
    }
    // Endgrain tenons peeking out sides
    g.set(x0, sy0, 10, endgrainColor(x0, sy0, 10), 'endgrain');
    g.set(x1, sy0, 10, endgrainColor(x1, sy0, 10), 'endgrain');
  }

  // Decorative crown cornice y=103..105 (106 * 0.015625 = 1.65625m)
  for (let y = 103; y <= 105; y++) {
    const out = y - 103;
    for (let x = x0 - out; x <= x1 + out; x++) {
      for (let z = zBack; z <= zTopFront + 1 + out; z++) {
        if (y === 103 && z < zTopFront - 1 && x > x0 + 2 && x < x1 - 2) continue;
        g.set(x, y, z, pineColor(x, y, z, y === 104), 'timber');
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
  name: '敞开松木碗碟架',
  nameEn: 'Open Pine Dish Shelf',
  category: 'furnishing',
  subKind: 'storage',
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
  worldTags: Object.freeze(['furnishing', 'common_everyday', 'storage']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
