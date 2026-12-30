import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_rustic_timber_cross_loft_railing';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '乡间原木交叉阁楼护栏';
export const displayNameEn = 'Rustic Cross-Braced Timber Loft Railing';

const PACK_ID = 'pack_furnishings_int_d04_room_customizer_arch_parts';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron']);
const MAT_PRIORITY = Object.freeze({ iron: 3, endgrain: 2, timber: 1 });

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['cottage', 'tavern', 'lodge']),
  cultures: Object.freeze(['universal', 'frosthold']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: 'railing',
  surfaceSlots: Object.freeze(['loft_edge', 'floor_edge']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer', 'balustrade', 'universal', 'frosthold', 'floor',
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

  const setTimber = (x, y, z, base = 0x735232) => {
    const n = 0.9 + hash3(x, y, z, 3) * 0.2;
    g.set(x, y, z, shade(base, n), 'timber');
  };

  const setEndgrain = (x, y, z, base = 0xb38b57) => {
    const n = 0.92 + hash3(x, y, z, 11) * 0.16;
    g.set(x, y, z, shade(base, n), 'endgrain');
  };

  const setIron = (x, y, z, base = 0x3b4149) => {
    const n = 0.9 + hash3(x, y, z, 19) * 0.2;
    g.set(x, y, z, shade(base, n), 'iron');
  };

  // Three stout adzed timber posts (x=0..3, x=14..17, x=28..31) with chamfered endgrain caps
  for (const xStart of [0, 14, 28]) {
    // Stepped plinth base at y=0..1 spanning full Z depth (0..5)
    for (let x = xStart; x <= xStart + 3; x += 1) {
      for (let z = 0; z < D; z += 1) {
        setTimber(x, 0, z, 0x4f361e);
        setTimber(x, 1, z, 0x5c3f24);
      }
    }
    // Adzed main post shaft (y=2..14)
    for (let y = 2; y <= 14; y += 1) {
      for (let x = xStart; x <= xStart + 3; x += 1) {
        for (let z = 1; z <= 4; z += 1) {
          setTimber(x, y, z, y % 4 === 0 ? 0x624427 : 0x755332);
        }
      }
    }
    // Iron collar strap bands at y=3 and y=13
    for (const sy of [3, 13]) {
      for (let x = xStart; x <= xStart + 3; x += 1) {
        setIron(x, sy, 1, 0x454c56);
        setIron(x, sy, 4, 0x454c56);
      }
    }
    // Chamfered endgrain cap at y=15..16
    for (let x = xStart; x <= xStart + 3; x += 1) {
      for (let z = 1; z <= 4; z += 1) {
        setEndgrain(x, 15, z, 0xb08753);
      }
    }
    for (let x = xStart + 1; x <= xStart + 2; x += 1) {
      for (let z = 2; z <= 3; z += 1) {
        setEndgrain(x, 16, z, 0xc29b64);
      }
    }
  }

  // Continuous bottom rail (y=0..1) and heavy top handrail (y=12..13) across both bays
  for (let x = 4; x <= 27; x += 1) {
    if (x >= 14 && x <= 17) continue;
    for (let z = 1; z <= 4; z += 1) {
      setTimber(x, 0, z, 0x523820);
      if (z === 2 || z === 3) setTimber(x, 1, z, 0x6b4a2b);
      setTimber(x, 12, z, z === 2 || z === 3 ? 0x825d38 : 0x684829);
      if (z === 2 || z === 3) setTimber(x, 13, z, 0x8f6840);
    }
  }

  // Strictly 6-connected X-crossed diagonal timber braces inside each bay
  const paintXBay = (x0, x1) => {
    const paintBrace = (xa, ya, xb, yb) => {
      const steps = 20;
      let prevX = null, prevY = null;
      for (let i = 0; i <= steps; i += 1) {
        const u = i / steps;
        const x = Math.round(xa + (xb - xa) * u);
        const y = Math.round(ya + (yb - ya) * u);
        if (prevX !== null && prevX !== x && prevY !== y) {
          setTimber(prevX, y, 2, 0x69492a);
          setTimber(prevX, y, 3, 0x634427);
        }
        setTimber(x, y, 2, 0x7b5835);
        setTimber(x, y, 3, 0x745231);
        prevX = x;
        prevY = y;
      }
    };
    paintBrace(x0, 2, x1, 11);
    paintBrace(x0, 11, x1, 2);

    // Iron bolt plate clamping center crossing
    const mx = Math.round((x0 + x1) / 2);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        setIron(mx + dx, 7 + dy, 4, (dx === 0 && dy === 0) ? 0x565f6b : 0x383e46);
        setIron(mx + dx, 7 + dy, 1, (dx === 0 && dy === 0) ? 0x565f6b : 0x383e46);
      }
    }
    setIron(mx, 7, 2, 0x454d57);
    setIron(mx, 7, 3, 0x454d57);
  };

  paintXBay(4, 13);   // Left bay
  paintXBay(18, 27);  // Right bay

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
