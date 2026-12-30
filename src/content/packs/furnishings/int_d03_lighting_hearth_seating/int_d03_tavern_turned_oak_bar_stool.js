import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'int_d03_tavern_turned_oak_bar_stool';
const PACK_ID = 'pack_furnishings_int_d03_lighting_hearth_seating';
const PITCH = 0.0625;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'endgrain']);
const MAT_PRIORITY = Object.freeze({ iron: 3, endgrain: 2, timber: 1 });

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
        let bestPri = -1;
        let bestCol = 0;
        let bestMat = null;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  const mk = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                  const pri = MAT_PRIORITY[mk] || 0;
                  if (pri > bestPri) {
                    bestPri = pri;
                    bestCol = v & 0xffffff;
                    bestMat = mk;
                  }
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

export const VOXEL_SIZE = PITCH;
export const CATEGORY = 'furnishing';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['furnishing', 'interior', 'floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ID,
  packId: PACK_ID,
  displayNameZh: '酒馆车木高脚吧台凳',
  displayNameEn: 'Tavern Turned-Oak Bar Stool',
  worldRole: 'seat',
  voxelPitchM: PITCH,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement: Object.freeze({
    mountType: 'floor_flat',
    wallClearanceM: 0.15,
    roomTypes: Object.freeze(['tavern', 'harbor_inn']),
    cultures: Object.freeze(['universal']),
    wealthTiers: Object.freeze([1, 2]),
    roomCustomizerKind: null,
    surfaceSlots: Object.freeze(['floor_center']),
  }),
  worldTags: Object.freeze(['furnishing', 'seat', 'interior', 'seating_furniture', 'universal', 'floor']),
});

function buildGrid() {
  const sx = 9, sy = 12, sz = 9;
  const g = grid(sx, sy, sz, PITCH);
  const cx = 4;
  const cz = 4;

  const setOak = (x, y, z, baseHex = 0x76502e, seed = 1) => {
    const grain = 0.92 + Math.sin(y * 0.9 + x * 0.5) * 0.06;
    const n = 0.92 + hash3(x, y, z, seed) * 0.16;
    g.set(x, y, z, shade(baseHex, grain * n), 'timber');
  };

  const setEndgrain = (x, y, z, baseHex = 0xa97d4d, seed = 11) => {
    const n = 0.9 + hash3(x, y, z, seed) * 0.2;
    g.set(x, y, z, shade(baseHex, n), 'endgrain');
  };

  const setIron = (x, y, z, baseHex = 0x383d44) => {
    const n = 0.9 + hash3(x, y, z, 23) * 0.2;
    g.set(x, y, z, shade(baseHex, n), 'iron');
  };

  // 4 splayed turned oak legs (6-connected) from y=0..9
  const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (const [dx, dz] of corners) {
    let px = cx + dx * 3;
    let pz = cz + dz * 3;
    for (let y = 0; y <= 9; y += 1) {
      const dist = y <= 2 ? 3 : (y <= 6 ? 2 : 2);
      const tx = cx + dx * dist;
      const tz = cz + dz * dist;
      // 6-connected step if splaying inward
      if (tx !== px) {
        setOak(px, y, pz, 0x624124, 3);
        px = tx;
      }
      if (tz !== pz) {
        setOak(px, y, pz, 0x624124, 4);
        pz = tz;
      }
      if (y === 0) {
        setIron(px, y, pz, 0x3f454d); // Wrought iron foot ferrule cap
      } else if (y === 4 || y === 7) {
        setOak(px, y, pz, 0x8b6038, 6); // Turned bead bulge
      } else {
        setOak(px, y, pz, 0x6b4728, 5);
      }
    }
  }

  // Wrought iron circular footrest ring at y=3 connecting all 4 legs (unbroken 6-connected ring)
  for (let z = 1; z <= 7; z += 1) {
    for (let x = 1; x <= 7; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= 1.85 && d <= 3.30) {
        setIron(x, 3, z, (x + z) % 2 === 0 ? 0x454c55 : 0x343940);
      }
    }
  }

  // Upper wooden apron cross-stretchers beneath seat at y=9
  for (let x = 2; x <= 6; x += 1) {
    setOak(x, 9, cz - 1, 0x5d3d22, 8);
    setOak(x, 9, cz + 1, 0x5d3d22, 9);
  }
  for (let z = 2; z <= 6; z += 1) {
    setOak(cx - 1, 9, z, 0x573920, 10);
    setOak(cx + 1, 9, z, 0x573920, 11);
  }

  // Thick contoured round oak seat slab at y=10..11 with pale endgrain edge & rings
  for (let z = 0; z < sz; z += 1) {
    for (let x = 0; x < sx; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 3.95) {
        if (d >= 3.05) {
          setEndgrain(x, 10, z, 0x9c7244, 15);
          if (d <= 3.65) setEndgrain(x, 11, z, 0xb08350, 16);
        } else {
          const isCenterDip = d <= 1.6;
          const col10 = 0x6f4a2a;
          const col11 = isCenterDip ? 0x8f643a : 0x825832;
          setOak(x, 10, z, col10, 17);
          setOak(x, 11, z, col11, 18);
        }
      }
    }
  }
  // Iron rim band rivets on side of seat edge at y=10
  for (const [rx, rz] of [[1, 4], [7, 4], [4, 1], [4, 7]]) {
    setIron(rx, 10, rz, 0x4d545e);
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ID;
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

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
