/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_crt_milk_can_dolly_cart.js
 * Wave COMMON-13 Slice 3 — Low Platform Churn-Hauling Cart
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_crt_milk_can_dolly_cart';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';

const DISPLAY_NAME_EN = 'Low Platform Churn-Hauling Cart';
const DISPLAY_NAME_ZH = '矮板运桶手推车';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron', 'metal']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'cart', 'dolly', 'milk_can', 'common_everyday']),
    mounts: Object.freeze(['floor', 'ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function timberCol(x, y, z, dark = 0) {
  const grain = Math.sin(z * 0.6 + x * 0.8 + y * 0.35) * 14 + ((x * 3 + y * 5 + z * 7) % 5) * 3;
  return rgb(134 + grain - dark, 96 + grain * 0.75 - dark * 0.75, 58 + grain * 0.45 - dark * 0.5);
}

function endgrainCol(x, y, z) {
  const ring = Math.sin(Math.hypot(x - 8, z - 12) * 1.9 + y * 0.6) * 14;
  return rgb(168 + ring, 128 + ring * 0.8, 84 + ring * 0.55);
}

function ironCol(x, y, z) {
  const wear = ((x * 5 + y * 3 + z * 7) % 6) * 5;
  return rgb(58 + wear, 62 + wear, 68 + wear);
}

function buildGrid() {
  const W = 16, H = 17, D = 23;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Rear 2 iron-rimmed spoked wheels (center y=3, z=6, r=3.5 -> touches y=0)
  const wcy = 3, wcz = 6;
  for (const wx of [0, 15]) {
    for (let y = 0; y <= 6; y += 1) {
      for (let z = 3; z <= 9; z += 1) {
        const d = Math.hypot(y - wcy, z - wcz);
        if (d > 3.5) continue;
        if (d >= 2.65) {
          g.set(wx, y, z, ironCol(wx, y, z), 'iron');
        } else if (d >= 1.95) {
          g.set(wx, y, z, timberCol(wx, y, z, 8), 'timber');
        } else if (d <= 0.95) {
          g.set(wx, y, z, ironCol(wx, y, z), 'metal');
        } else if (Math.abs(y - wcy) <= 0.4 || Math.abs(z - wcz) <= 0.4) {
          g.set(wx, y, z, timberCol(wx, y, z, 4), 'timber');
        }
      }
    }
  }

  // Heavy iron axle bar + strap brackets underneath deck (metal hub caps at x=0,15)
  for (let x = 0; x <= 15; x += 1) {
    g.set(x, 3, 6, ironCol(x, 3, 6), (x === 0 || x === 15) ? 'metal' : 'iron');
  }
  for (const bx of [2, 3, 12, 13]) {
    g.set(bx, 3, 5, ironCol(bx, 3, 5), 'iron');
    g.set(bx, 3, 7, ironCol(bx, 3, 7), 'iron');
    g.set(bx, 4, 5, ironCol(bx, 4, 5), 'iron');
    g.set(bx, 4, 6, ironCol(bx, 4, 6), 'iron');
    g.set(bx, 4, 7, ironCol(bx, 4, 7), 'iron');
  }

  // Twin front skid feet with iron wear plates at y=0
  for (const sx of [2, 13]) {
    for (let z = 18; z <= 20; z += 1) {
      g.set(sx, 0, z, ironCol(sx, 0, z), 'iron');
      g.set(sx + (sx === 2 ? 1 : -1), 0, z, ironCol(sx, 0, z), 'iron');
    }
    for (let y = 1; y <= 4; y += 1) {
      g.set(sx, y, 19, timberCol(sx, y, 19, 10), 'timber');
      g.set(sx + (sx === 2 ? 1 : -1), y, 19, timberCol(sx, y, 19, 10), 'timber');
    }
    // Iron diagonal brace from skid leg to deck
    g.set(sx, 3, 18, ironCol(sx, 3, 18), 'iron');
    g.set(sx, 4, 17, ironCol(sx, 4, 17), 'iron');
  }

  // Low heavy timber slatted platform deck (y=5, x=2..13, z=4..21)
  for (let z = 4; z <= 21; z += 1) {
    for (let x = 2; x <= 13; x += 1) {
      const isRail = x === 2 || x === 13 || z === 4 || z === 21;
      if (isRail) {
        g.set(x, 5, z, timberCol(x, 5, z, 8), 'timber');
      } else {
        // Subtle slat spacing every 3rd row
        const plankTone = Math.floor(x / 2) % 2 === 0 ? 0 : 7;
        g.set(x, 5, z, timberCol(x, 5, z, plankTone), 'timber');
      }
    }
  }

  // Front cross-skirt under deck
  for (let x = 2; x <= 13; x += 1) {
    g.set(x, 4, 19, timberCol(x, 4, 19, 10), 'timber');
    g.set(x, 4, 6, timberCol(x, 4, 6, 10), 'timber');
  }

  // Raised perimeter rim chocks & iron corner gusset plates (y=6..7)
  for (let x = 2; x <= 13; x += 1) {
    if (x <= 4 || x >= 11) {
      g.set(x, 6, 4, timberCol(x, 6, 4, 2), 'timber');
      g.set(x, 6, 21, timberCol(x, 6, 21, 2), 'timber');
    }
    if (x === 2 || x === 13) {
      g.set(x, 6, 21, ironCol(x, 6, 21), 'iron');
    }
  }
  for (let z = 5; z <= 20; z += 1) {
    if ((z >= 5 && z <= 7) || (z >= 11 && z <= 14) || (z >= 18 && z <= 20)) {
      g.set(2, 6, z, timberCol(2, 6, z, 4), 'timber');
      g.set(13, 6, z, timberCol(13, 6, z, 4), 'timber');
    }
  }
  // Curved churn-retaining chock cleats inside front corners
  const chocks = [
    [3, 19], [4, 20], [12, 19], [11, 20],
    [3, 13], [12, 13], [3, 6], [12, 6],
  ];
  for (const [cx, cz] of chocks) {
    g.set(cx, 6, cz, endgrainCol(cx, 6, cz), 'endgrain');
    g.set(cx, 7, cz, endgrainCol(cx, 7, cz), 'endgrain');
  }
  // Low front iron lip rail for loading heavy milk cans
  for (let x = 3; x <= 12; x += 1) {
    g.set(x, 6, 22, ironCol(x, 6, 22), 'iron');
  }
  g.set(2, 5, 22, ironCol(2, 5, 22), 'iron');
  g.set(13, 5, 22, ironCol(13, 5, 22), 'iron');

  // Tilted ergonomic push handle shafts rising at rear (z=4 -> z=0, y=5 -> y=15)
  for (const hx of [2, 13]) {
    // Iron mounting bracket at deck
    g.set(hx, 6, 4, ironCol(hx, 6, 4), 'iron');
    g.set(hx, 7, 4, ironCol(hx, 7, 4), 'iron');
    for (let step = 0; step <= 10; step += 1) {
      const y = 5 + step;
      const z = Math.max(0, 4 - Math.floor(step * 0.4));
      g.set(hx, y, z, timberCol(hx, y, z, 2), 'timber');
      if (step > 0) {
        const zPrev = Math.max(0, 4 - Math.floor((step - 1) * 0.4));
        if (zPrev !== z) {
          g.set(hx, y, zPrev, timberCol(hx, y, zPrev, 4), 'timber');
        }
      }
    }
    // Iron end ferrules at push bar junction
    g.set(hx, 15, 0, ironCol(hx, 15, 0), 'iron');
  }

  // Ergonomic rounded push handle crossbar across X
  for (let x = 2; x <= 13; x += 1) {
    g.set(x, 15, 0, endgrainCol(x, 15, 0), 'endgrain');
    if (x >= 3 && x <= 12) {
      g.set(x, 16, 0, timberCol(x, 16, 0, -4), 'timber');
    }
  }
  // Mid-height iron tie-rod stiffening the handle frame
  for (let x = 3; x <= 12; x += 1) {
    g.set(x, 10, 2, ironCol(x, 10, 2), 'iron');
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(g0, pitch) {
  const W = Math.max(1, Math.ceil(g0.dimX / 2));
  const H = Math.max(1, Math.ceil(g0.dimY / 2));
  const D = Math.max(1, Math.ceil(g0.dimZ / 2));
  const g1 = grid(W, H, D, pitch);
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        let picked = 0;
        let matKey = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  picked = v & 0xffffff;
                  const slot = (v >>> 24) & 0xff;
                  matKey = g0.materialKeys[slot - 1] || null;
                }
              }
            }
          }
        }
        if (picked && matKey) g1.set(x, y, z, picked, matKey);
      }
    }
  }
  g1.pruneFloatingVoxels();
  return g1;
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

export const entry = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  build,
});

export default entry;
