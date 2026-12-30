/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_trestle_work_table.js
 * COMMON-09 standalone humble furnishing: Plain Trestle Work Table (简架木工长台桌).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_trestle_work_table';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 112;
const GRID_H = 52;
const GRID_D = 58;
const HEIGHT_VOX = 50; // 50 * 0.015625 = 0.78125m
const SPAN_X = +(108 * VOXEL_SIZE).toFixed(4); // 1.6875m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4); // 0.7813m
const SPAN_Z = +(54 * VOXEL_SIZE).toFixed(4); // 0.8438m
const SUB_KIND = 'table';
const MATERIAL_KEYS = Object.freeze(['timber', 'iron']);

export const furnishingMeta = Object.freeze({
  role: 'table',
  surfaceTopY: SPAN_Y,
  supportsClutter: true,
  supportRects: Object.freeze([
    Object.freeze({
      x: 0,
      z: 0,
      hx: +(SPAN_X * 0.42).toFixed(3),
      hz: +(SPAN_Z * 0.42).toFixed(3),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_front',
      approachLocal: Object.freeze([0, 0, 0.92]),
      contactLocal: Object.freeze([0, SPAN_Y, 0.34]),
      exitLocal: Object.freeze([0, 0, 0.98]),
    }),
    Object.freeze({
      id: 'sock_back',
      approachLocal: Object.freeze([0, 0, -0.92]),
      contactLocal: Object.freeze([0, SPAN_Y, -0.34]),
      exitLocal: Object.freeze([0, 0, -0.98]),
    }),
  ]),
  dryShell: true,
  dryShellOnly: true,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', SUB_KIND]),
    mounts: Object.freeze(['floor']),
  }),
});

function hash3(x, y, z, seed = 0) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, dr, dg, db) {
  const r = clampByte(((baseHex >>> 16) & 0xff) + dr);
  const g = clampByte(((baseHex >>> 8) & 0xff) + dg);
  const b = clampByte((baseHex & 0xff) + db);
  return (r << 16) | (g << 8) | b;
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMat = primaryKey;
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId - 1] || primaryKey;
              const score = dy === 0 ? (2 - oy) : (oy + 1) + (matKey !== primaryKey ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMat = matKey;
              }
            }
          }
        }
        if (chosenHex) dg.set(dx, dy, dz, chosenHex, chosenMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

function buildTrestleWorkTableGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const oakLight = 0x9b7042;
  const oakMid = 0x7a5430;
  const oakDark = 0x54371d;
  const ironMid = 0x586068;
  const ironDark = 0x363c42;

  // Thick multi-plank carpenter workbench top (x: 2..109 = 108 vox, z: 2..55 = 54 vox, y: 45..49)
  const plankSeams = new Set([15, 29, 42]);
  for (let y = 45; y <= 49; y += 1) {
    for (let z = 2; z <= 55; z += 1) {
      for (let x = 2; x <= 109; x += 1) {
        if (y === 49 && plankSeams.has(z)) continue;
        const fine = (hash3(x, y, z, 19) - 0.5) * 16;
        const plankShift = (Math.floor(z / 14) % 2 === 0 ? 7 : -6);
        const n = hash3(Math.floor(x / 4), 0, z, 31);
        const base = n < 0.28 ? oakDark : (n < 0.72 ? oakMid : oakLight);
        g.set(x, y, z, jitterHex(base, fine + plankShift, (fine + plankShift) * 0.75, (fine + plankShift) * 0.5), 'timber');
      }
    }
  }

  // Twin stout A-frame trestle legs (centered at x = 18 and x = 93)
  for (const tx of [18, 93]) {
    // Heavy base sledge foot (y: 0..4, z: 4..53)
    for (let y = 0; y <= 4; y += 1) {
      const trim = y === 4 ? 1 : 0;
      for (let z = 4 + trim; z <= 53 - trim; z += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const fine = (hash3(tx + dx, y, z, 43) - 0.5) * 14;
          g.set(tx + dx, y, z, jitterHex(oakDark, fine, fine * 0.72, fine * 0.48), 'timber');
        }
      }
    }
    // Twin angled A-frame legs rising from sledge foot to tabletop bolster
    for (let y = 5; y <= 44; y += 1) {
      const t = (y - 5) / 39;
      const spreadZ = 18.0 * (1 - t) + 11.5 * t;
      for (const side of [-1, 1]) {
        const legZ = 28.5 + side * spreadZ;
        for (let z = Math.round(legZ - 2.2); z <= Math.round(legZ + 2.2); z += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            const fine = (hash3(tx + dx, y, z, 59) - 0.5) * 16;
            g.set(tx + dx, y, z, jitterHex(oakMid, fine, fine * 0.75, fine * 0.5), 'timber');
          }
        }
      }
    }
    // Top bolster beam supporting tabletop (y: 41..44, z: 5..52)
    for (let y = 41; y <= 44; y += 1) {
      for (let z = 5; z <= 52; z += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          g.set(tx + dx, y, z, oakDark, 'timber');
        }
      }
    }
    // Mid horizontal trestle crossbar (y: 12..15, z: 12..45)
    for (let y = 12; y <= 15; y += 1) {
      for (let z = 12; z <= 45; z += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          g.set(tx + dx, y, z, oakDark, 'timber');
        }
      }
    }
  }

  // Lower tool-plank stretcher shelf spanning between both trestles (y: 13..15, z: 21..36)
  for (let x = 15; x <= 96; x += 1) {
    for (let y = 13; y <= 15; y += 1) {
      for (let z = 21; z <= 36; z += 1) {
        if (y === 15 && z === 28) continue;
        const fine = (hash3(x, y, z, 71) - 0.5) * 14;
        g.set(x, y, z, jitterHex(oakLight, fine, fine * 0.75, fine * 0.5), 'timber');
      }
    }
  }

  // Diagonal knee braces from inner trestle tops to underside center rail
  for (const [tx, dir] of [[18, 1], [93, -1]]) {
    for (let i = 0; i <= 16; i += 1) {
      const bx = tx + dir * i;
      const by = 28 + Math.round(i * 0.95);
      for (let z = 26; z <= 31; z += 1) {
        for (let dy = 0; dy <= 2; dy += 1) {
          if (g.inBounds(bx, by + dy, z)) g.set(bx, by + dy, z, oakDark, 'timber');
        }
      }
    }
  }
  // Upper central longitudinal spine rail tying knee braces into tabletop (y: 42..44, z: 26..31)
  for (let x = 18; x <= 93; x += 1) {
    for (let y = 42; y <= 44; y += 1) {
      for (let z = 26; z <= 31; z += 1) {
        g.set(x, y, z, oakDark, 'timber');
      }
    }
  }

  // Bolted iron strap brackets at tabletop edges & trestle joints
  for (const ix of [18, 93]) {
    for (const iz of [2, 55]) {
      for (let y = 44; y <= 49; y += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          g.set(ix + dx, y, iz, y % 2 === 0 ? ironMid : ironDark, 'iron');
        }
      }
    }
    for (const iz of [11, 46]) {
      for (let y = 12; y <= 16; y += 1) {
        g.set(ix - 3, y, iz, ironMid, 'iron');
        g.set(ix + 3, y, iz, ironMid, 'iron');
      }
    }
  }
  // Corner iron L-caps on tabletop
  for (const ix of [2, 109]) {
    for (const iz of [2, 55]) {
      for (let y = 45; y <= 49; y += 1) {
        g.set(ix, y, iz, ironDark, 'iron');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = (idOrOpts && typeof idOrOpts === 'object') ? idOrOpts : maybeOpts;
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const fullGrid = buildTrestleWorkTableGrid();
  const targetGrid = isLod1 ? downsampleGrid2x(fullGrid, MATERIAL_KEYS[0]) : fullGrid;
  if (typeof ctx?.inspectGrid === 'function') ctx.inspectGrid(targetGrid);
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  return finish(id, targetGrid, finishCtx, {
    category: 'furnishing',
    subKind: SUB_KIND,
    everydayStarterTier: 'common_everyday',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
    standardId: 'furnishing.interior',
    atomicSpec,
    furnishingMeta,
    fluidContainers: [],
    fluidSources: [],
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
  name: '简架木工长台桌',
  nameEn: 'Plain Trestle Work Table',
  category: 'furnishing',
  subKind: SUB_KIND,
  standardId: 'furnishing.interior',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['furnishing', 'common_everyday', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
