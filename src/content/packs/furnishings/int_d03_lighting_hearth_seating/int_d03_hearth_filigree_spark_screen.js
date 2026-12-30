import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'int_d03_hearth_filigree_spark_screen';
const PACK_ID = 'pack_furnishings_int_d03_lighting_hearth_seating';
const PITCH = 0.03125;
const MATERIAL_KEYS = Object.freeze(['forged_metal', 'brass']);
const MAT_PRIORITY = Object.freeze({ brass: 2, forged_metal: 1 });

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
  displayNameZh: '壁炉镂空铁艺防火屏',
  displayNameEn: 'Hearth Filigree Iron Spark Screen',
  worldRole: 'decoration',
  voxelPitchM: PITCH,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement: Object.freeze({
    mountType: 'floor_flat',
    wallClearanceM: 0.12,
    roomTypes: Object.freeze(['parlor', 'manor_hall', 'study']),
    cultures: Object.freeze(['morningstar', 'ironvein']),
    wealthTiers: Object.freeze([2, 3]),
    roomCustomizerKind: null,
    surfaceSlots: Object.freeze(['floor_hearth_apron', 'floor_center']),
  }),
  worldTags: Object.freeze(['furnishing', 'decoration', 'interior', 'hearth_accessory', 'kingdom_morningstar', 'commonwealth_copperanvil', 'floor']),
});

function buildGrid() {
  const sx = 37, sy = 26, sz = 10;
  const g = grid(sx, sy, sz, PITCH);

  const setIron = (x, y, z, baseHex = 0x2f3339) => {
    const n = 0.88 + hash3(x, y, z, 3) * 0.24;
    g.set(x, y, z, shade(baseHex, n), 'forged_metal');
  };

  const setBrass = (x, y, z, baseHex = 0xc99d44) => {
    const n = 0.9 + hash3(x, y, z, 19) * 0.2;
    g.set(x, y, z, shade(baseHex, n), 'brass');
  };

  // Helper to paint an arched filigree panel given parametric u in [0..1]
  const paintPanel = (x0, z0, x1, z1, archPeakH, isCenter) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)) + 1;
    let prevX = null;
    let prevZ = null;
    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      const x = Math.round(x0 + (x1 - x0) * u);
      const z = Math.round(z0 + (z1 - z0) * u);
      const archH = Math.round(19 + Math.sin(u * Math.PI) * archPeakH);
      const isEdgeCol = i === 0 || i === steps;

      // Grounded scrolled feet at outer corners
      if (i <= 1 || i >= steps - 1) {
        setIron(x, 0, z, 0x3b4048);
        setIron(x, 1, z, 0x363b42);
      }

      // 6-connected elbow bridge whenever angled wing steps diagonally in (x, z)
      if (prevX !== null && prevX !== x && prevZ !== z) {
        for (let y = 1; y <= archH; y += 1) {
          if (y <= 2 || y >= archH - 1 || y === 10 || (i + y) % 4 === 0 || (i - y + 40) % 4 === 0) {
            setIron(prevX, y, z, 0x353a42);
          }
        }
      }
      prevX = x;
      prevZ = z;

      for (let y = 1; y <= archH; y += 1) {
        const isBottomRail = y === 1 || y === 2;
        const isTopRail = y >= archH - 1;
        const isMidRail = y === 10;

        if (isEdgeCol || isBottomRail || isTopRail) {
          if (y === archH && isCenter && Math.abs(u - 0.5) < 0.14) {
            setBrass(x, y, z, 0xd8b15a);
          } else if (isTopRail && (i % 3 === 0)) {
            setBrass(x, y, z, 0xc39840);
          } else {
            setIron(x, y, z, isEdgeCol ? 0x383d45 : 0x2c3036);
          }
          continue;
        }

        // Openwork diamond lattice mesh grille
        const diagA = (i + y) % 4 === 0;
        const diagB = (i - y + 40) % 4 === 0;
        const isScrollCenter = isCenter && Math.abs(u - 0.5) < 0.2 && Math.abs(y - 13) < 4;

        if (isScrollCenter) {
          const dist = Math.hypot((u - 0.5) * 14, y - 13);
          if (Math.abs(dist - 2.6) < 0.85 || dist < 1.1) {
            setBrass(x, y, z, dist < 1.1 ? 0xdfba66 : 0xc59a42);
          }
        } else if (isMidRail || diagA || diagB) {
          setIron(x, y, z, isMidRail ? 0x3a3f47 : 0x454b54);
        }
      }

      // Brass crest finial & scrolling atop center panel
      if (isCenter && (i === Math.floor(steps / 2))) {
        for (let fy = archH; fy <= Math.min(sy - 1, archH + 1); fy += 1) {
          setBrass(x, fy, z, 0xe0ba65);
        }
      }
      // Subtle brass hinge knuckles at panel junctions
      if (isEdgeCol) {
        for (const hy of [5, 11, 16]) {
          if (hy < archH) setBrass(x, hy, z, 0xc99f47);
        }
      }
    }
  };

  // Center panel along back (z=2), left & right wings angling forward to z=9
  paintPanel(0, 9, 9, 2, 3, false);     // Left wing
  paintPanel(9, 2, 27, 2, 5, true);     // Center arched panel
  paintPanel(27, 2, 36, 9, 3, false);   // Right wing

  // Brass carry handles projecting slightly on center panel flanks
  for (const hx of [13, 23]) {
    setBrass(hx, 19, 3, 0xd4aa52);
    setBrass(hx, 20, 3, 0xdcb45d);
    setBrass(hx + (hx === 13 ? 1 : -1), 20, 3, 0xd4aa52);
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
