import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_copperanvil_brass_banded_door';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铜砧铜带铆钉厚重内门';
export const displayNameEn = 'Copperanvil Brass-Banded Heavy Door';

const PACK_ID = 'pack_furnishings_int_d04_room_customizer_arch_parts';
const MATERIAL_KEYS = Object.freeze(['ashlar', 'forged_metal', 'timber', 'brass']);
const MAT_PRIORITY = Object.freeze({ brass: 4, forged_metal: 3, ashlar: 2, timber: 1 });

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['guild_hall', 'workshop', 'study']),
  cultures: Object.freeze(['ironvein']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'door',
  surfaceSlots: Object.freeze(['door_opening']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer', 'door', 'ironvein', 'wall',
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

  const setAshlar = (x, y, z, base = 0x62666d) => {
    const course = Math.floor(y / 3);
    const mortar = (y % 3 === 0) || ((x + course * 2) % 4 === 0 && (z === 1 || z === 4));
    const n = 0.9 + hash3(x, y, z, 2) * 0.2;
    g.set(x, y, z, shade(mortar ? 0x45494f : base, n), 'ashlar');
  };

  const setTimber = (x, y, z, base = 0x4b3322) => {
    const plank = (x % 3 === 0) ? 0.78 : (0.94 + hash3(Math.floor(x / 3), 0, z, 5) * 0.14);
    const n = 0.92 + hash3(x, y, z, 7) * 0.16;
    g.set(x, y, z, shade(base, plank * n), 'timber');
  };

  const setBrass = (x, y, z, base = 0xc99c42) => {
    const n = 0.9 + hash3(x, y, z, 11) * 0.2;
    g.set(x, y, z, shade(base, n), 'brass');
  };

  const setForged = (x, y, z, base = 0x2e333a) => {
    const n = 0.9 + hash3(x, y, z, 17) * 0.2;
    g.set(x, y, z, shade(base, n), 'forged_metal');
  };

  // Grounded stepped ashlar threshold sill (y=0..1, z=0..5)
  for (let x = 0; x < W; x += 1) {
    for (let z = 0; z < D; z += 1) {
      setAshlar(x, 0, z, z === 0 || z === 5 ? 0x52565d : 0x6a6e75);
      if (z >= 1 && z <= 4) setAshlar(x, 1, z, 0x70747b);
    }
  }

  // Heavy dwarven ashlar side jambs (x=0..2, x=17..19, y=1..32, z=1..4)
  for (let y = 1; y <= 32; y += 1) {
    for (const x of [0, 1, 2, 17, 18, 19]) {
      const isOuter = x === 0 || x === 19;
      for (let z = 1; z <= 4; z += 1) {
        // Forged metal corner clamps every 8 courses
        if ((y === 8 || y === 16 || y === 24 || y === 31) && (x === 0 || x === 1 || x === 18 || x === 19)) {
          setForged(x, y, z, 0x383e46);
        } else {
          setAshlar(x, y, z, isOuter ? 0x585c63 : 0x6c7078);
        }
      }
      // Subtle relief bevel outward at inner jamb edge
      if (x === 2 || x === 17) {
        setAshlar(x, y, 0, 0x5c6068);
        setAshlar(x, y, 5, 0x5c6068);
      }
    }
  }

  // Stepped header lintel & corbelled dwarven pediment (y=32..35)
  for (let x = 0; x < W; x += 1) {
    for (let z = 0; z < D; z += 1) {
      setAshlar(x, 32, z, 0x5e626a);
      if (z >= 1 && z <= 4) setAshlar(x, 33, z, 0x6e727a);
      if (x >= 2 && x <= 17 && z >= 1 && z <= 4) setForged(x, 34, z, 0x333840);
    }
  }
  // Stepped brass & forged keystone crest atop header (y=34..35)
  for (let x = 6; x <= 13; x += 1) {
    for (let z = 1; z <= 4; z += 1) {
      if (x >= 8 && x <= 11) setBrass(x, 35, z, 0xd4a94f);
      else setAshlar(x, 35, z, 0x686c74);
    }
  }
  setForged(9, 34, 5, 0x454c55);
  setForged(10, 34, 5, 0x454c55);
  setForged(9, 34, 0, 0x454c55);
  setForged(10, 34, 0, 0x454c55);

  // Thick dark timber plank door leaf (x=3..16, y=2..31, z=2..3)
  for (let y = 2; y <= 31; y += 1) {
    for (let x = 3; x <= 16; x += 1) {
      const darkTrim = (x === 3 || x === 16 || y === 2 || y === 31);
      setTimber(x, y, 2, darkTrim ? 0x3b2618 : 0x523623);
      setTimber(x, y, 3, darkTrim ? 0x3d2819 : 0x563925);
    }
  }

  // 3D riveted brass horizontal reinforcement bands on both +Z (z=4) & -Z (z=1)
  for (const by of [6, 14, 22, 29]) {
    for (let x = 3; x <= 16; x += 1) {
      const isRivet = x % 3 === 1;
      for (const bz of [1, 4]) {
        setBrass(x, by, bz, isRivet ? 0xe3bd68 : 0xc2953c);
        setBrass(x, by + 1, bz, 0xb88c36);
      }
      if (isRivet) {
        setForged(x, by, 4, 0x4a515a);
        setForged(x, by, 1, 0x4a515a);
      }
    }
  }

  // Central dwarven gear medallion on BOTH +Z (z=4) & -Z (z=1) centered at (9.5, 19.5)
  const gx = 9.5, gy = 19.5;
  for (let y = 16; y <= 23; y += 1) {
    for (let x = 6; x <= 13; x += 1) {
      const d = Math.hypot(x - gx, y - gy);
      const ang = Math.atan2(y - gy, x - gx);
      const tooth = Math.cos(ang * 8) > 0.35;
      if ((d >= 1.5 && d <= 2.7) || (d > 2.7 && d <= 3.6 && tooth)) {
        setBrass(x, y, 4, d < 2.2 ? 0xe0ba65 : 0xc79b42);
        setBrass(x, y, 1, d < 2.2 ? 0xe0ba65 : 0xc79b42);
      } else if (d < 1.1) {
        setForged(x, y, 4, 0x474e57);
        setForged(x, y, 1, 0x474e57);
      }
    }
  }

  // Heavy forged metal & brass lever latch on BOTH +Z & -Z (x=13..15, y=12..14)
  for (const [zPlate, zLever] of [[4, 5], [1, 0]]) {
    for (let y = 11; y <= 14; y += 1) {
      setForged(14, y, zPlate, 0x3a4048);
      setForged(15, y, zPlate, 0x343a42);
    }
    setBrass(14, 13, zLever, 0xd8b158);
    setBrass(13, 13, zLever, 0xc89f46);
    setBrass(12, 13, zLever, 0xd4aa52);
    // Connect lever bar cleanly back to door plate
    setForged(14, 13, zPlate, 0x4e555e);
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
