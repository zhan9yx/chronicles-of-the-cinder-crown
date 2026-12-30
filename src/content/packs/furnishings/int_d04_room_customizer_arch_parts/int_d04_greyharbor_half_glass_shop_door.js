import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_greyharbor_half_glass_shop_door';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '灰港半玻格子商铺内门';
export const displayNameEn = 'Greyharbor Half-Glazed Shop Interior Door';

const PACK_ID = 'pack_furnishings_int_d04_room_customizer_arch_parts';
const MATERIAL_KEYS = Object.freeze(['timber', 'glass', 'brass', 'stone']);
const MAT_PRIORITY = Object.freeze({ brass: 4, glass: 3, stone: 2, timber: 1 });

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['shop', 'harbor_inn', 'bakery']),
  cultures: Object.freeze(['freeport']),
  wealthTiers: Object.freeze([2]),
  roomCustomizerKind: 'door',
  surfaceSlots: Object.freeze(['door_opening']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer', 'door', 'freeport', 'wall',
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

  const setStone = (x, y, z, base = 0x6c7178) => {
    const n = 0.9 + hash3(x, y, z, 2) * 0.2;
    g.set(x, y, z, shade(base, n), 'stone');
  };

  const setWood = (x, y, z, base = 0x3b5166) => {
    const n = 0.92 + hash3(x, y, z, 7) * 0.16;
    g.set(x, y, z, shade(base, n), 'timber');
  };

  const setGlass = (x, y, z, base = 0x9ec4d8) => {
    const n = 0.92 + hash3(x, y, z, 11) * 0.16;
    g.set(x, y, z, shade(base, n), 'glass');
  };

  const setBrass = (x, y, z, base = 0xd2a74e) => {
    const n = 0.9 + hash3(x, y, z, 19) * 0.2;
    g.set(x, y, z, shade(base, n), 'brass');
  };

  // Grounded stone threshold sill (y=0..1, z=0..5)
  for (let x = 0; x < W; x += 1) {
    for (let z = 0; z < D; z += 1) {
      setStone(x, 0, z, 0x60656d);
      if (z >= 1 && z <= 4) setStone(x, 1, z, 0x767c84);
    }
  }

  // Painted maritime cream-oak outer casing jambs (x=0..2, x=17..19, y=1..33)
  for (let y = 1; y <= 33; y += 1) {
    for (const x of [0, 1, 2, 17, 18, 19]) {
      for (let z = 1; z <= 4; z += 1) {
        setWood(x, y, z, x === 0 || x === 19 ? 0x2c3f50 : 0x435d73);
      }
      if (x === 2 || x === 17) {
        setWood(x, y, 0, 0x354b5e);
        setWood(x, y, 5, 0x354b5e);
      }
    }
  }

  // Molded header cornice (y=32..35)
  for (let x = 0; x < W; x += 1) {
    for (let z = 0; z < D; z += 1) {
      setWood(x, 32, z, 0x33485a);
      if (z >= 1 && z <= 4) setWood(x, 33, z, 0x456078);
      if (z >= 0 && z <= 5) setWood(x, 34, z, 0x2d4152);
      if (x >= 1 && x <= 18 && z >= 1 && z <= 4) setWood(x, 35, z, 0x3b5367);
    }
  }

  // Door leaf: lower raised wainscoting panels (y=2..15) + upper muntin-grid window (y=16..31)
  for (let y = 2; y <= 31; y += 1) {
    for (let x = 3; x <= 16; x += 1) {
      if (y <= 15) {
        // Lower painted wainscoting panels
        const inLeftPanel = x >= 5 && x <= 8 && y >= 4 && y <= 13;
        const inRightPanel = x >= 11 && x <= 14 && y >= 4 && y <= 13;
        const isRail = y <= 3 || y === 14 || y === 15 || x <= 4 || x >= 15 || x === 9 || x === 10;
        const col = isRail ? 0x384f63 : 0x4f6d86;
        setWood(x, y, 2, col);
        setWood(x, y, 3, col);
        if (inLeftPanel || inRightPanel) {
          const isPanelBevel = x === 5 || x === 8 || x === 11 || x === 14 || y === 4 || y === 13;
          setWood(x, y, 4, isPanelBevel ? 0x5c7c96 : 0x48647c);
          setWood(x, y, 1, isPanelBevel ? 0x587790 : 0x456077);
        }
      } else {
        // Upper muntin-grid glazed window panes (3x3 lights)
        const isStile = x <= 4 || x >= 15;
        const isTopBottom = y === 16 || y === 31;
        const isMuntin = x === 8 || x === 11 || y === 21 || y === 26;
        if (isStile || isTopBottom || isMuntin) {
          setWood(x, y, 2, 0x3b5266);
          setWood(x, y, 3, 0x3b5266);
          if (isMuntin || isTopBottom) {
            setWood(x, y, 4, 0x4c6880);
            setWood(x, y, 1, 0x4c6880);
          }
        } else {
          // Recessed clear sea-tinted glass panes at z=2..3
          setGlass(x, y, 2, (x + y) % 5 === 0 ? 0xc2dfec : 0x90b9d0);
          setGlass(x, y, 3, (x + y) % 4 === 0 ? 0xb7d6e6 : 0x89b2ca);
        }
      }
    }
  }

  // Brass kickplate along bottom rail (y=2..3)
  for (let x = 3; x <= 16; x += 1) {
    setBrass(x, 2, 4, 0xc79d44);
    setBrass(x, 2, 1, 0xc79d44);
  }

  // Brass shopkeeper vertical pull handles on BOTH +Z & -Z (x=14, y=12..16)
  for (const [zPlate, zPull] of [[4, 5], [1, 0]]) {
    for (let y = 12; y <= 16; y += 1) {
      setBrass(14, y, zPlate, 0xc99f46);
    }
    setBrass(14, 13, zPull, 0xdcb55e);
    setBrass(14, 14, zPull, 0xe2bc67);
    setBrass(14, 15, zPull, 0xdcb55e);
  }

  // Small hanging brass entry bell suspended from top transom bracket (+Z face)
  setBrass(9, 32, 5, 0xc29740);
  setBrass(9, 31, 5, 0xd8b158);
  setBrass(9, 30, 5, 0xe3be68);
  setBrass(8, 30, 5, 0xcba047);
  setBrass(10, 30, 5, 0xcba047);
  // Ensure bracket connects firmly to z=4 transom
  setBrass(9, 31, 4, 0xc79d44);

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
