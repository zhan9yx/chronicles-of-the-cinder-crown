import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_weathered_wood_signpost';
export const VOXEL_SIZE = 0.03125;
const SUB_KIND = 'yard_clutter';
const STANDARD_ID = 'prop.yard';
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'soil']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', SUB_KIND]),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind: SUB_KIND,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers: Object.freeze([]),
});

function hash3(x, y, z, seed = 0) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function timberColor(x, y, z, axis = 'y', seed = 0) {
  const streak = axis === 'x'
    ? Math.floor(x / 4)
    : axis === 'z'
      ? Math.floor(z / 4)
      : Math.floor(y / 5);
  const n = (hash3(x, y, z, seed) - 0.5) * 14;
  const g = (hash3(streak, axis === 'y' ? x : y, z, seed + 5) - 0.5) * 18;
  // Slightly weathered warm grey-brown timber
  return rgb(124 + g + n, 98 + g * 0.8 + n, 72 + g * 0.62 + n);
}

function signPlankColor(x, y, z, axis = 'x', seed = 0) {
  const band = axis === 'x' ? Math.floor(y / 3) : Math.floor(y / 3);
  const along = axis === 'x' ? Math.floor(x / 4) : Math.floor(z / 4);
  const n = (hash3(x, y, z, seed) - 0.5) * 12;
  const g = (hash3(along, band, 0, seed + 13) - 0.5) * 18;
  return rgb(148 + g + n, 118 + g * 0.8 + n, 82 + g * 0.58 + n);
}

function ironColor(x, y, z, bolt = false) {
  const n = (hash3(x, y, z, 77) - 0.5) * 14;
  if (bolt) return rgb(82 + n, 80 + n, 78 + n);
  return rgb(62 + n, 60 + n, 62 + n);
}

function soilColor(x, y, z) {
  const n = (hash3(x, y, z, 33) - 0.5) * 20;
  return rgb(92 + n, 72 + n * 0.78, 52 + n * 0.58);
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let bestHex = 0;
        let bestMat = primaryKey;
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox;
              if (sx >= src.dimX) continue;
              const v = src.get(sx, sy, sz);
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1] || primaryKey;
              const score = (mk === 'iron' ? 4 : mk === 'soil' ? 2 : 1) + oy;
              if (score > bestScore) {
                bestScore = score;
                bestHex = v & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dg.set(dx, dy, dz, bestHex, bestMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

function drawBox(g, x0, y0, z0, x1, y1, z1, colorFn, matKey) {
  for (let x = x0; x <= x1; x += 1) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
        g.set(x, y, z, colorFn(x, y, z), matKey);
      }
    }
  }
}

function buildGrid() {
  // ~1.12m x 2.16m x 1.06m
  const W = 36;
  const H = 69;
  const D = 34;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const px = 14;
  const pz = 14;

  // Compact soil earth mound collar at y=0 anchoring the post
  for (let y = 0; y <= 3; y += 1) {
    const r = y === 0 ? 7.2 : y === 1 ? 6.0 : y === 2 ? 4.6 : 3.2;
    for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x += 1) {
      for (let z = Math.floor(pz - r); z <= Math.ceil(pz + r); z += 1) {
        const d = Math.hypot(x - px, z - pz);
        if (d <= r + (hash3(x, y, z, 19) - 0.5) * 0.7) {
          g.set(x, y, z, soilColor(x, y, z), 'soil');
        }
      }
    }
  }

  // Chamfered main vertical post (4x4 core with chamfered corners above base)
  for (let y = 0; y <= 63; y += 1) {
    for (let x = px - 2; x <= px + 2; x += 1) {
      for (let z = pz - 2; z <= pz + 2; z += 1) {
        const corner = Math.abs(x - px) === 2 && Math.abs(z - pz) === 2;
        if (corner && y > 6) continue;
        g.set(x, y, z, timberColor(x, y, z, 'y', 21), 'timber');
      }
    }
  }

  // Four diagonal root braces anchoring the post into the soil mound
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dx, dz] of dirs) {
    for (let s = 0; s <= 5; s += 1) {
      const bx = px + dx * (2 + Math.floor(s * 0.65));
      const bz = pz + dz * (2 + Math.floor(s * 0.65));
      const by = 8 - s;
      drawBox(g, bx, by, bz, bx, by + 1, bz, (x, y, z) => timberColor(x, y, z, 'y', 29), 'timber');
      if (by <= 2) {
        g.set(bx, 0, bz, soilColor(bx, 0, bz), 'soil');
      }
    }
  }

  // Stepped finial cap on top of post
  drawBox(g, px - 2, 64, pz - 2, px + 2, 64, pz + 2, (x, y, z) => timberColor(x, y, z, 'y', 31), 'timber');
  drawBox(g, px - 1, 65, pz - 1, px + 1, 66, pz + 1, (x, y, z) => timberColor(x, y, z, 'y', 32), 'timber');
  g.set(px, 67, pz, ironColor(px, 67, pz, true), 'iron');

  // Iron collar band near base of post
  drawBox(g, px - 2, 12, pz - 2, px + 2, 13, pz + 2, (x, y, z) => {
    const isOuter = Math.abs(x - px) === 2 || Math.abs(z - pz) === 2;
    return isOuter ? ironColor(x, y, z, false) : timberColor(x, y, z, 'y', 21);
  }, 'iron');

  // Upper directional arrow board pointing along +X (y = 51..59, x = 11..34)
  for (let y = 51; y <= 59; y += 1) {
    const distMid = Math.abs(y - 55);
    const tipEnd = 34 - distMid * 1.1;
    for (let x = 11; x <= Math.floor(tipEnd); x += 1) {
      // +1v proud outer bevel plank faces at z = pz-2..pz+2
      g.set(x, y, pz - 1, signPlankColor(x, y, pz - 1, 'x', 41), 'timber');
      g.set(x, y, pz, signPlankColor(x, y, pz, 'x', 42), 'timber');
      g.set(x, y, pz + 1, signPlankColor(x, y, pz + 1, 'x', 41), 'timber');
      // Subtle top/bottom beveled border trim on the arrow arm
      if (distMid === 4 && x >= 12 && x <= 29) {
        g.set(x, y, pz - 2, signPlankColor(x, y, pz - 2, 'x', 43), 'timber');
        g.set(x, y, pz + 2, signPlankColor(x, y, pz + 2, 'x', 43), 'timber');
      }
    }
  }
  // +1v proud iron mounting straps & bolt heads for upper sign arm
  for (let y = 50; y <= 60; y += 1) {
    for (const sx of [px - 2, px + 2]) {
      g.set(sx, y, pz - 2, ironColor(sx, y, pz - 2, y === 52 || y === 58), 'iron');
      g.set(sx, y, pz + 2, ironColor(sx, y, pz + 2, y === 52 || y === 58), 'iron');
    }
  }
  for (let x = px - 2; x <= px + 2; x += 1) {
    g.set(x, 53, pz + 2, ironColor(x, 53, pz + 2, x === px - 1 || x === px + 1), 'iron');
    g.set(x, 57, pz - 2, ironColor(x, 57, pz - 2, x === px - 1 || x === px + 1), 'iron');
  }

  // Lower directional arrow board pointing along +Z (y = 38..46, z = 11..32)
  for (let y = 38; y <= 46; y += 1) {
    const distMid = Math.abs(y - 42);
    const tipEnd = 32 - distMid * 1.1;
    for (let z = 11; z <= Math.floor(tipEnd); z += 1) {
      g.set(px - 1, y, z, signPlankColor(px - 1, y, z, 'z', 51), 'timber');
      g.set(px, y, z, signPlankColor(px, y, z, 'z', 52), 'timber');
      g.set(px + 1, y, z, signPlankColor(px + 1, y, z, 'z', 51), 'timber');
      if (distMid === 4 && z >= 12 && z <= 27) {
        g.set(px - 2, y, z, signPlankColor(px - 2, y, z, 'z', 53), 'timber');
        g.set(px + 2, y, z, signPlankColor(px + 2, y, z, 'z', 53), 'timber');
      }
    }
  }
  // +1v proud iron mounting straps & bolt heads for lower sign arm
  for (let y = 37; y <= 47; y += 1) {
    for (const sz of [pz - 2, pz + 2]) {
      g.set(px - 2, y, sz, ironColor(px - 2, y, sz, y === 39 || y === 45), 'iron');
      g.set(px + 2, y, sz, ironColor(px + 2, y, sz, y === 39 || y === 45), 'iron');
    }
  }
  for (let z = pz - 2; z <= pz + 2; z += 1) {
    g.set(px + 2, 40, z, ironColor(px + 2, 40, z, z === pz - 1 || z === pz + 1), 'iron');
    g.set(px - 2, 44, z, ironColor(px - 2, 44, z, z === pz - 1 || z === pz + 1), 'iron');
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const id = isObj ? (idOrOpts.id || ITEM_ID) : (idOrOpts || ITEM_ID);
  const ctx = isObj ? idOrOpts : (maybeOpts || {});
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g0 = buildGrid();
  const targetGrid = isLod1 ? downsampleGrid2x(g0, 'timber') : g0;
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
  packId: 'pack_props_common_street_yard_clutter',
  name: '风化双箭木路标',
  nameEn: 'Weathered Wooden Signpost',
  category: 'prop',
  subKind: SUB_KIND,
  standardId: STANDARD_ID,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
