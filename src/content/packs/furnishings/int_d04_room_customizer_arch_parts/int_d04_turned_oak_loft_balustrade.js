import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_turned_oak_loft_balustrade';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '车木纺锤阁楼橡木栏杆';
export const displayNameEn = 'Turned-Oak Loft Balustrade Section';

const PACK_ID = 'pack_furnishings_int_d04_room_customizer_arch_parts';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'brass']);
const MAT_PRIORITY = Object.freeze({ brass: 3, endgrain: 2, timber: 1 });

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['tavern', 'inn_hall', 'parlor']),
  cultures: Object.freeze(['morningstar', 'universal']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'railing',
  surfaceSlots: Object.freeze(['loft_edge', 'floor_edge']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer', 'balustrade', 'morningstar', 'universal', 'floor',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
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
  subFamily: 'balustrade',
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
  const W = 32, H = 17, D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);

  const setOak = (x, y, z, base = 0x7a5330) => {
    const grain = 0.93 + Math.sin(x * 0.45 + y * 0.65) * 0.05;
    const n = 0.92 + hash3(x, y, z, 3) * 0.16;
    g.set(x, y, z, shade(base, grain * n), 'timber');
  };

  const setEndgrain = (x, y, z, base = 0xb18653) => {
    const n = 0.92 + hash3(x, y, z, 11) * 0.16;
    g.set(x, y, z, shade(base, n), 'endgrain');
  };

  const setBrass = (x, y, z, base = 0xd4a94f) => {
    const n = 0.9 + hash3(x, y, z, 23) * 0.2;
    g.set(x, y, z, shade(base, n), 'brass');
  };

  // Twin sculpted 5x5 oak newel posts at x=0..4 and x=27..31 (with stepped plinths at y=0..1 and domed brass finials)
  for (const xStart of [0, 27]) {
    // Stepped base plinth y=0..1 covering full 5x6 depth
    for (let x = xStart; x <= xStart + 4; x += 1) {
      for (let z = 0; z < D; z += 1) {
        setOak(x, 0, z, 0x4f341d);
        if (z >= 0 && z <= 5) setOak(x, 1, z, 0x5f3f23);
      }
    }
    // Chamfered oak shaft y=2..13
    for (let y = 2; y <= 13; y += 1) {
      for (let x = xStart; x <= xStart + 4; x += 1) {
        for (let z = 0; z <= 4; z += 1) {
          const isCorner = (x === xStart || x === xStart + 4) && (z === 0 || z === 4);
          if (y >= 4 && y <= 11 && isCorner) continue;
          const isBand = y === 3 || y === 12;
          if (isBand) setEndgrain(x, y, z, 0xaa7f4c);
          else setOak(x, y, z, 0x744d2b);
        }
      }
    }
    // Stepped oak cap collar at y=14
    for (let x = xStart; x <= xStart + 4; x += 1) {
      for (let z = 0; z <= 4; z += 1) {
        setEndgrain(x, 14, z, 0xb88d59);
      }
    }
    // Domed brass finial cap at y=15..16
    const fcx = xStart + 2;
    for (let x = fcx - 1; x <= fcx + 1; x += 1) {
      for (let z = 1; z <= 3; z += 1) {
        setBrass(x, 15, z, 0xcfa349);
      }
    }
    setBrass(fcx, 16, 2, 0xe4be68);
  }

  // Grounded bottom shoe-rail (x=5..26, y=0..1, z=1..4)
  for (let x = 5; x <= 26; x += 1) {
    for (let z = 1; z <= 4; z += 1) {
      setOak(x, 0, z, 0x54381f);
      if (z === 2 || z === 3) setOak(x, 1, z, 0x6c4829);
    }
  }

  // Continuous beveled top handrail (x=5..26, y=12..13, z=1..4)
  for (let x = 5; x <= 26; x += 1) {
    for (let z = 1; z <= 4; z += 1) {
      const isCrest = z === 2 || z === 3;
      setOak(x, 12, z, isCrest ? 0x805732 : 0x694627);
      if (isCrest) setOak(x, 13, z, 0x91643b);
    }
  }
  // Endgrain accents flanking handrail joints
  for (const x of [5, 26]) {
    setEndgrain(x, 12, 1, 0xb08450);
    setEndgrain(x, 12, 4, 0xb08450);
  }

  // 7 turned oak spindle balusters with 3D collar rings & open air gaps between them
  const spindleXs = [6, 9, 12, 15, 18, 21, 24];
  for (const sx of spindleXs) {
    for (let y = 2; y <= 11; y += 1) {
      const isWideCollar = y === 2 || y === 6 || y === 11;
      const isBulge = y === 4 || y === 5 || y === 7 || y === 8;
      if (isWideCollar) {
        setEndgrain(sx, y, 2, 0xb18551);
        setEndgrain(sx, y, 3, 0xa87c49);
        setEndgrain(sx + 1, y, 2, 0xa67a47);
        setEndgrain(sx + 1, y, 3, 0xb48854);
      } else if (isBulge) {
        setOak(sx, y, 2, 0x8a5f38);
        setOak(sx + 1, y, 3, 0x7e5530);
        setOak(sx, y, 3, 0x845a34);
        setOak(sx + 1, y, 2, 0x79512e);
      } else {
        setOak(sx, y, 2, 0x6e4a29);
        setOak(sx, y, 3, 0x694626);
      }
      if (y === 6) {
        setBrass(sx, y, 4, 0xd4aa52);
        setBrass(sx, y, 1, 0xc79d44);
      }
    }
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
