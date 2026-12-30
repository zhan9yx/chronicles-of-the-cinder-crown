import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_bath_toy_wood_duck';
export const VOXEL_SIZE = 0.008;
export const subKind = 'cork_bath_toy';
export const displayNameZh = '木雕沐浴小鸭';
export const displayNameEn = 'Carved Wooden Bath Duck';

const ALLOWED_KEYS = Object.freeze(['timber', 'glaze']);

export const buoyancy = Object.freeze({
  density_kg_m3: 590,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'wash_water',
  'bathhouse_pool',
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

const WOOD_YELLOW = [0xe8c44a, 0xddb63d, 0xf2d363, 0xcfa532, 0xd4ad38];
const WOOD_BELLY = [0xb38430, 0x9e7126, 0x8a5f1f];
const WING_WOOD = [0xd6a62c, 0xc49422, 0xe8bc45, 0xb5851d];
const BILL_GLAZE = [0xe8732a, 0xd8621c, 0xf2873d, 0xc45314];
const EYE_GLAZE = 0x1b1512;
const EYE_SPEC = 0xf4efe8;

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

  const cz = 13.5;

  // Plump rounded carved wooden body hull (flattened keel at y=0)
  for (let y = 0; y <= 7; y += 1) {
    for (let z = 8; z <= 19; z += 1) {
      for (let x = 6; x <= 21; x += 1) {
        const nx = (x - 13.2) / 6.8;
        const ny = (y - 3.2) / 3.9;
        const nz = (z - cz) / 4.6;
        const d = nx * nx + ny * ny + nz * nz;
        if (d <= 1.0) {
          const grain = Math.sin(x * 0.8 + z * 0.45) * 0.5 + 0.5;
          let hex;
          if (y === 0) {
            hex = WOOD_BELLY[(x + z) % WOOD_BELLY.length];
          } else if (y === 1) {
            hex = mixHex(WOOD_BELLY[0], WOOD_YELLOW[3], grain * 0.5);
          } else {
            hex = mixHex(WOOD_YELLOW[(x + y + z) % WOOD_YELLOW.length], WOOD_YELLOW[2], grain * 0.35);
          }
          g.set(x, y, z, hex, 'timber');
        }
      }
    }
  }

  // Upturned pointed tail wedge (-X rear)
  for (let y = 4; y <= 9; y += 1) {
    const t = (y - 4) / 5;
    const xEnd = Math.round(8.2 - t * 2.6);
    const xStart = Math.round(10.0 - t * 2.4);
    const halfW = Math.max(0.8, 2.5 - t * 1.5);
    for (let x = xEnd; x <= xStart; x += 1) {
      for (let dz = -Math.floor(halfW); dz <= Math.floor(halfW); dz += 1) {
        const z = Math.round(cz + dz);
        g.set(x, y, z, WOOD_YELLOW[(x + y + z) % WOOD_YELLOW.length], 'timber');
      }
    }
  }

  // Layered sculpted wing ridges on both flanks
  for (const side of [-1, 1]) {
    for (let x = 9; x <= 16; x += 1) {
      const tx = (x - 9) / 7;
      const yLow = 3;
      const yHigh = tx < 0.3 ? 6 : tx < 0.7 ? 7 : 6;
      for (let y = yLow; y <= yHigh; y += 1) {
        const zOut = Math.round(cz + side * (4.6 + (y >= 4 && y <= 5 ? 0.55 : 0) - (x === 9 ? 0.8 : 0)));
        const featherSeam = x % 2 === 0 && y < yHigh;
        const hex = featherSeam
          ? mixHex(WING_WOOD[1], 0x8d6314, 0.28)
          : WING_WOOD[(x + y) % WING_WOOD.length];
        g.set(x, y, zOut, hex, 'timber');
      }
    }
  }

  // Arched neck & plump rounded head (+X front)
  for (let y = 5; y <= 13; y += 1) {
    for (let z = 9; z <= 18; z += 1) {
      for (let x = 13; x <= 21; x += 1) {
        const nx = (x - 16.9) / 3.1;
        const ny = (y - 9.8) / 3.2;
        const nz = (z - cz) / 3.0;
        const isHead = nx * nx + ny * ny + nz * nz <= 1.0;

        const nnx = (x - 16.6) / 2.3;
        const nny = (y - 6.6) / 2.6;
        const nnz = (z - cz) / 2.5;
        const isNeck = nnx * nnx + nny * nny + nnz * nnz <= 1.0;

        if (isHead || isNeck) {
          const grain = Math.sin(z * 0.9 + y * 0.5) * 0.5 + 0.5;
          const hex = mixHex(WOOD_YELLOW[(x + y + z) % WOOD_YELLOW.length], WOOD_YELLOW[2], grain * 0.42);
          g.set(x, y, z, hex, 'timber');
        }
      }
    }
  }

  // Lacquered tangerine-orange flat duck bill (glaze)
  for (let x = 19; x <= 23; x += 1) {
    const halfZ = x <= 21 ? 1.7 : x === 22 ? 1.5 : 1.0;
    const yTop = x <= 20 ? 10 : 9;
    const yBot = 8;
    for (let y = yBot; y <= yTop; y += 1) {
      for (let z = Math.round(cz - halfZ); z <= Math.round(cz + halfZ); z += 1) {
        const hex = y === yTop ? BILL_GLAZE[2] : y === yBot ? BILL_GLAZE[3] : BILL_GLAZE[(x + z) % 2];
        g.set(x, y, z, hex, 'glaze');
      }
    }
  }

  // Glossy dark button eyes sitting flush on head contour (glaze)
  g.set(18, 11, 11, EYE_GLAZE, 'glaze');
  g.set(18, 11, 16, EYE_GLAZE, 'glaze');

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
