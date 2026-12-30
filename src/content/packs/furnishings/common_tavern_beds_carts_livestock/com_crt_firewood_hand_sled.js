/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_crt_firewood_hand_sled.js
 * Wave COMMON-13 Slice 3 — Curved-Runner Firewood Hauling Sled
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_crt_firewood_hand_sled';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';

const DISPLAY_NAME_EN = 'Curved-Runner Firewood Hauling Sled';
const DISPLAY_NAME_ZH = '木撬柴薪拉车';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron', 'thatch']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'cart', 'sled', 'firewood', 'common_everyday']),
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
  const grain = Math.sin(z * 0.55 + x * 0.9 + y * 0.4) * 14 + ((x * 5 + y * 3 + z * 7) % 5) * 3;
  return rgb(128 + grain - dark, 88 + grain * 0.72 - dark * 0.75, 52 + grain * 0.45 - dark * 0.5);
}

function barkCol(x, y, z, seed = 0) {
  const ridge = Math.sin(z * 0.8 + y * 1.4 + seed) * 16 + ((x * 7 + z * 3) % 4) * 4;
  return rgb(88 + ridge, 60 + ridge * 0.7, 38 + ridge * 0.5);
}

function endgrainCol(x, y, z) {
  const ring = Math.sin(Math.hypot(x - 8, y - 6) * 2.1 + z * 0.5) * 16;
  return rgb(174 + ring, 134 + ring * 0.8, 86 + ring * 0.55);
}

function ironCol(x, y, z) {
  const wear = ((x * 3 + y * 7 + z * 5) % 6) * 5;
  return rgb(62 + wear, 65 + wear, 70 + wear);
}

function ropeCol(x, y, z) {
  const twist = ((x + y + z) % 3) * 12;
  return rgb(164 + twist, 136 + twist * 0.85, 84 + twist * 0.6);
}

function buildGrid() {
  const W = 16, H = 15, D = 30;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Two curved sled runners with iron bottom shoe strips
  const runnerXs = [2, 13];
  for (const rx of runnerXs) {
    for (let z = 0; z < D; z += 1) {
      let yCurve = 0;
      if (z >= 22) {
        const t = (z - 22) / 7;
        yCurve = Math.round(t * t * 6);
      } else if (z <= 1) {
        yCurve = z === 0 ? 1 : 0;
      }
      const xStart = rx === 2 ? 1 : 13;
      const xEnd = rx === 2 ? 2 : 14;
      for (let x = xStart; x <= xEnd; x += 1) {
        // Iron runner shoe on the bottom face
        g.set(x, yCurve, z, ironCol(x, yCurve, z), 'iron');
        // Wooden runner beam
        g.set(x, yCurve + 1, z, timberCol(x, yCurve + 1, z, 10), 'timber');
        if (z >= 25) {
          g.set(x, yCurve + 2, z, timberCol(x, yCurve + 2, z, 8), 'timber');
        }
      }
    }
    // Risers connecting runners up to deck cross-bunks
    for (const rz of [4, 10, 16, 21]) {
      const xStart = rx === 2 ? 1 : 13;
      const xEnd = rx === 2 ? 2 : 14;
      for (let x = xStart; x <= xEnd; x += 1) {
        g.set(x, 2, rz, timberCol(x, 2, rz, 14), 'timber');
        g.set(x, 2, rz + 1, timberCol(x, 2, rz + 1, 14), 'timber');
      }
    }
  }

  // Front pulling crossbar linking curved runner noses
  for (let x = 1; x <= 14; x += 1) {
    g.set(x, 6, 26, timberCol(x, 6, 26, 4), 'timber');
    g.set(x, 7, 26, timberCol(x, 7, 26, 0), 'timber');
    if (x === 1 || x === 2 || x === 13 || x === 14) {
      g.set(x, 7, 27, ironCol(x, 7, 27), 'iron');
    }
  }

  // 4 cross-bunks bridging runners
  for (const bz of [4, 10, 16, 21]) {
    for (let x = 1; x <= 14; x += 1) {
      g.set(x, 3, bz, timberCol(x, 3, bz, 6), 'timber');
      g.set(x, 3, bz + 1, timberCol(x, 3, bz + 1, 6), 'timber');
    }
  }

  // Slatted deck planks along Z
  const plankRanges = [[2, 3], [5, 6], [8, 10], [12, 13]];
  for (const [x0, x1] of plankRanges) {
    for (let x = x0; x <= x1; x += 1) {
      for (let z = 2; z <= 23; z += 1) {
        g.set(x, 4, z, timberCol(x, 4, z, (x + x0) % 2 === 0 ? 0 : 8), 'timber');
      }
    }
  }

  // 4 upright corner stakes with iron deck collars & endgrain tops
  const stakes = [
    [1, 5], [14, 5],
    [1, 21], [14, 21],
  ];
  for (const [sx, sz] of stakes) {
    g.set(sx, 4, sz, ironCol(sx, 4, sz), 'iron');
    g.set(sx, 4, sz + 1, ironCol(sx, 4, sz + 1), 'iron');
    for (let y = 5; y <= 12; y += 1) {
      g.set(sx, y, sz, timberCol(sx, y, sz, 6), 'timber');
      if (y <= 11) {
        g.set(sx, y, sz + 1, timberCol(sx, y, sz + 1, 6), 'timber');
      }
    }
    g.set(sx, 13, sz, endgrainCol(sx, 13, sz), 'endgrain');
    // Iron stake pin near bottom
    const pinX = sx === 1 ? 0 : 15;
    if (pinX >= 0 && pinX < W) {
      g.set(pinX, 4, sz, ironCol(pinX, 4, sz), 'iron');
    }
  }

  // Horizontal side containment rails between stakes
  for (const rx of [1, 14]) {
    for (let z = 6; z <= 20; z += 1) {
      g.set(rx, 8, z, timberCol(rx, 8, z, 2), 'timber');
    }
  }

  // 3 split firewood logs resting on the slatted deck (2 bottom + 1 top)
  const addLog = (cx, cy, z0, z1, r, seed) => {
    for (let z = z0; z <= z1; z += 1) {
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y += 1) {
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x += 1) {
          const dx = x - cx;
          const dy = y - cy;
          const dist = Math.hypot(dx, dy);
          if (dist > r + 0.15) continue;
          // Flat split side on bottom/outer face for authentic split firewood
          if (y < cy - r + 0.4) continue;
          if (z === z0 || z === z1) {
            g.set(x, y, z, endgrainCol(x, y, z), 'endgrain');
          } else {
            const isBark = dist >= r - 0.65;
            if (isBark) {
              g.set(x, y, z, barkCol(x, y, z, seed), 'timber');
            } else {
              g.set(x, y, z, endgrainCol(x, y, z), 'endgrain');
            }
          }
        }
      }
    }
  };

  addLog(5.2, 6.2, 6, 19, 2.0, 0.3);
  addLog(10.0, 6.2, 7, 20, 2.0, 1.7);
  addLog(7.6, 9.2, 5, 18, 2.0, 3.1);

  // Thatch hemp lashing strap securing the firewood logs to the deck rails
  for (const lz of [9, 16]) {
    for (let x = 2; x <= 13; x += 1) {
      let topY = 8;
      for (let y = H - 1; y >= 4; y -= 1) {
        if (g.get(x, y, lz) !== 0) {
          topY = y;
          break;
        }
      }
      g.set(x, Math.min(H - 1, topY + 1), lz, ropeCol(x, topY + 1, lz), 'thatch');
      // Vertical tie-down to side rail/deck
      if (x === 2 || x === 13) {
        for (let y = 5; y <= topY; y += 1) {
          g.set(x, y, lz, ropeCol(x, y, lz), 'thatch');
        }
      }
    }
  }

  // Front hemp pulling rope coil resting on front crossbar & deck nose
  for (let x = 4; x <= 11; x += 1) {
    g.set(x, 8, 26, ropeCol(x, 8, 26), 'thatch');
  }
  for (let z = 22; z <= 27; z += 1) {
    g.set(4, 6 + (z >= 25 ? 1 : -1), z, ropeCol(4, 6, z), 'thatch');
    g.set(11, 6 + (z >= 25 ? 1 : -1), z, ropeCol(11, 6, z), 'thatch');
  }
  // Rope coil rings resting on the front deck
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d >= 1.2 && d <= 2.3) {
        g.set(7 + dx, 5, 22 + dz, ropeCol(7 + dx, 5, 22 + dz), 'thatch');
      }
    }
  }
  // Bridge from rope coil to crossbar
  g.set(5, 6, 24, ropeCol(5, 6, 24), 'thatch');
  g.set(5, 7, 25, ropeCol(5, 7, 25), 'thatch');
  g.set(10, 6, 24, ropeCol(10, 6, 24), 'thatch');
  g.set(10, 7, 25, ropeCol(10, 7, 25), 'thatch');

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
