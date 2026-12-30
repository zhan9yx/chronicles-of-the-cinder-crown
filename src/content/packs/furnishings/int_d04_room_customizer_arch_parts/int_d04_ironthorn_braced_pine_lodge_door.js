import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_ironthorn_braced_pine_lodge_door';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铁棘斜撑松木堡内门';
export const displayNameEn = 'Ironthorn Cross-Braced Pine Lodge Door';

const PACK_ID = 'pack_furnishings_int_d04_room_customizer_arch_parts';
const MATERIAL_KEYS = Object.freeze(['stone', 'timber', 'forged_metal', 'iron']);
const MAT_PRIORITY = Object.freeze({ iron: 4, forged_metal: 3, stone: 2, timber: 1 });

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['lodge', 'barracks', 'cottage']),
  cultures: Object.freeze(['frosthold']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: 'door',
  surfaceSlots: Object.freeze(['door_opening']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer', 'door', 'frosthold', 'wall',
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
  packId: PACK_ID,
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  subFamily: 'door',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, s = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + s * 1274126177) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shade(hex, k) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * k)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * k)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * k)));
  return (r << 16) | (g << 8) | b;
}

function downsampleLod1(g0) {
  const W = Math.max(1, Math.ceil(g0.dimX / 2));
  const H = Math.max(1, Math.ceil(g0.dimY / 2));
  const D = Math.max(1, Math.ceil(g0.dimZ / 2));
  const g1 = grid(W, H, D, g0.voxelSizeMeters * 2);
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        let bestPri = -1, bestCol = 0, bestMat = null;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  const mk = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                  const pri = MAT_PRIORITY[mk] || 0;
                  if (pri > bestPri) { bestPri = pri; bestCol = v & 0xffffff; bestMat = mk; }
                }
              }
            }
          }
        }
        if (bestMat) g1.set(x, y, z, bestCol, bestMat);
      }
    }
  }
  g1.pruneFloatingVoxels();
  return g1;
}

function buildGrid() {
  const W = 20, H = 36, D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);

  const setStone = (x, y, z, base = 0x676d74) => {
    const n = 0.9 + hash3(x, y, z, 2) * 0.2;
    g.set(x, y, z, shade(base, n), 'stone');
  };

  const setPine = (x, y, z, base = 0x8a653e) => {
    const groove = (x % 3 === 0) ? 0.8 : (0.94 + hash3(Math.floor(x / 3), 0, z, 5) * 0.14);
    const n = 0.92 + hash3(x, y, z, 9) * 0.16;
    g.set(x, y, z, shade(base, groove * n), 'timber');
  };

  const setForged = (x, y, z, base = 0x2c3037) => {
    const n = 0.9 + hash3(x, y, z, 13) * 0.2;
    g.set(x, y, z, shade(base, n), 'forged_metal');
  };

  const setIron = (x, y, z, base = 0x454d57) => {
    const n = 0.9 + hash3(x, y, z, 21) * 0.2;
    g.set(x, y, z, shade(base, n), 'iron');
  };

  // Grounded granite stone threshold sill (y=0..1, z=0..5)
  for (let x = 0; x < W; x += 1) {
    for (let z = 0; z < D; z += 1) {
      setStone(x, 0, z, 0x5c6269);
      if (z >= 1 && z <= 4) setStone(x, 1, z, 0x727880);
    }
  }

  // Thick chamfered pine timber jambs (x=0..2, x=17..19, y=1..33)
  for (let y = 1; y <= 33; y += 1) {
    for (const x of [0, 1, 2, 17, 18, 19]) {
      for (let z = 1; z <= 4; z += 1) {
        const isEdge = x === 0 || x === 19;
        setPine(x, y, z, isEdge ? 0x6b4d2e : 0x7c5a37);
      }
      if (x === 2 || x === 17) {
        setPine(x, y, 0, 0x6d4f30);
        setPine(x, y, 5, 0x6d4f30);
      }
    }
  }

  // Heavy lodge timber lintel header (y=32..35)
  for (let x = 0; x < W; x += 1) {
    for (let z = 0; z < D; z += 1) {
      setPine(x, 32, z, 0x6d4f30);
      if (z >= 1 && z <= 4) setPine(x, 33, z, 0x7d5b38);
      if (x >= 1 && x <= 18 && z >= 1 && z <= 4) setPine(x, 34, z, 0x624629);
    }
  }
  for (let x = 4; x <= 15; x += 1) {
    setStone(x, 35, 2, 0x6f757d);
    setStone(x, 35, 3, 0x6f757d);
  }
  // Iron tie-bolts on upper timber lintel corners
  for (const bx of [2, 17]) {
    setIron(bx, 33, 5, 0x525a64);
    setIron(bx, 33, 0, 0x525a64);
  }

  // Vertical plank pine door leaf (x=3..16, y=2..31, z=2..3)
  for (let y = 2; y <= 31; y += 1) {
    for (let x = 3; x <= 16; x += 1) {
      setPine(x, y, 2, 0x8d6840);
      setPine(x, y, 3, 0x916c44);
    }
  }

  // Raised 3D Z-brace horizontal battens (top, mid, bottom) on both +Z (z=4) & -Z (z=1)
  for (const by of [4, 5, 16, 17, 27, 28]) {
    for (let x = 3; x <= 16; x += 1) {
      for (const bz of [1, 4]) {
        setPine(x, by, bz, 0x6b4b2c);
      }
    }
  }

  // Strictly 6-connected diagonal Z-braces on both +Z (z=4) & -Z (z=1)
  const paintDiag = (x0, y0, x1, y1) => {
    const steps = 20;
    let prevX = null, prevY = null;
    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      const x = Math.round(x0 + (x1 - x0) * u);
      const y = Math.round(y0 + (y1 - y0) * u);
      for (const bz of [1, 4]) {
        if (prevX !== null && prevX !== x && prevY !== y) {
          setPine(prevX, y, bz, 0x664729);
        }
        setPine(x, y, bz, 0x735230);
        if (x + 1 <= 16) setPine(x + 1, y, bz, 0x644528);
      }
      prevX = x;
      prevY = y;
    }
  };
  paintDiag(4, 6, 14, 16);   // Lower diagonal
  paintDiag(4, 18, 14, 27);  // Upper diagonal

  // Heavy forged metal strap hinges (left side x=3..9, y=5 & y=27)
  for (const hy of [5, 27]) {
    for (let x = 2; x <= 10; x += 1) {
      setForged(x, hy, 4, x % 3 === 0 ? 0x454d57 : 0x2c3138);
      setForged(x, hy, 1, x % 3 === 0 ? 0x454d57 : 0x2c3138);
    }
    setIron(2, hy, 5, 0x525a65);
    setIron(2, hy, 0, 0x525a65);
  }

  // Heavy iron drop-bar latch on BOTH +Z & -Z (x=12..16, y=15..17)
  for (const [zPlate, zBar] of [[4, 5], [1, 0]]) {
    for (let x = 12; x <= 16; x += 1) {
      setIron(x, 16, zPlate, 0x48505a);
    }
    setIron(14, 16, zBar, 0x5a6370);
    setIron(15, 16, zBar, 0x525b66);
    setForged(13, 15, zPlate, 0x333840);
    setForged(15, 17, zPlate, 0x333840);
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0) : g0;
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

export const buildVisual = build;
export const createInstance = build;
export const entry = Object.freeze({ ...furnishingMeta, atomicSpec, furnishingMeta, build, buildVisual, createInstance });
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
