import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_forged_iron_scroll_balustrade';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '锻铁卷草阁楼楼梯扶手';
export const displayNameEn = 'Forged-Iron Scrollwork Stair Balustrade';

const PACK_ID = 'pack_furnishings_int_d04_room_customizer_arch_parts';
const MATERIAL_KEYS = Object.freeze(['ashlar', 'timber', 'forged_metal', 'brass']);
const MAT_PRIORITY = Object.freeze({ brass: 4, forged_metal: 3, ashlar: 2, timber: 1 });

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['manor_hall', 'guild_hall', 'smithy']),
  cultures: Object.freeze(['ironvein', 'morningstar']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'railing',
  surfaceSlots: Object.freeze(['loft_edge', 'floor_edge']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer', 'balustrade', 'ironvein', 'morningstar', 'floor',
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

  const setAshlar = (x, y, z, base = 0x71757c) => {
    const mortar = y % 3 === 0;
    const n = 0.9 + hash3(x, y, z, 2) * 0.2;
    g.set(x, y, z, shade(mortar ? 0x52565c : base, n), 'ashlar');
  };

  const setTimber = (x, y, z, base = 0x5b3b24) => {
    const n = 0.92 + hash3(x, y, z, 7) * 0.16;
    g.set(x, y, z, shade(base, n), 'timber');
  };

  const setForged = (x, y, z, base = 0x2c3138) => {
    const n = 0.88 + hash3(x, y, z, 13) * 0.24;
    g.set(x, y, z, shade(base, n), 'forged_metal');
  };

  const setBrass = (x, y, z, base = 0xd2a74e) => {
    const n = 0.9 + hash3(x, y, z, 23) * 0.2;
    g.set(x, y, z, shade(base, n), 'brass');
  };

  // Twin carved ashlar end piers (x=0..4 and x=27..31) with stepped plinths at y=0..1 and timber/brass caps
  for (const xStart of [0, 27]) {
    for (let x = xStart; x <= xStart + 4; x += 1) {
      for (let z = 0; z < D; z += 1) {
        setAshlar(x, 0, z, 0x5f636a);
        setAshlar(x, 1, z, 0x6c7078);
      }
    }
    for (let y = 2; y <= 13; y += 1) {
      for (let x = xStart; x <= xStart + 4; x += 1) {
        for (let z = 0; z <= 4; z += 1) {
          const isCorner = (x === xStart || x === xStart + 4) && (z === 0 || z === 4);
          if (y >= 4 && y <= 11 && isCorner) continue;
          setAshlar(x, y, z, 0x767a82);
        }
      }
    }
    // Molded walnut pier cap (y=14) + domed brass finial (y=15..16)
    for (let x = xStart; x <= xStart + 4; x += 1) {
      for (let z = 0; z <= 4; z += 1) {
        setTimber(x, 14, z, 0x563720);
      }
    }
    const fcx = xStart + 2;
    for (let x = fcx - 1; x <= fcx + 1; x += 1) {
      for (let z = 1; z <= 3; z += 1) {
        setBrass(x, 15, z, 0xd0a44b);
      }
    }
    setBrass(fcx, 16, 2, 0xe4be68);
  }

  // Grounded stone curb shoe-rail (x=5..26, y=0..1) + iron lower bar (y=2)
  for (let x = 5; x <= 26; x += 1) {
    for (let z = 1; z <= 4; z += 1) {
      setAshlar(x, 0, z, 0x646870);
      if (z === 2 || z === 3) setForged(x, 1, z, 0x2c3037);
    }
  }

  // Molded dark walnut top handrail (x=5..26, y=12..13, z=1..4) with iron under-rail (y=11)
  for (let x = 5; x <= 26; x += 1) {
    for (let z = 1; z <= 4; z += 1) {
      if (z === 2 || z === 3) {
        setForged(x, 11, z, 0x333840);
        setTimber(x, 12, z, 0x6d472b);
        setTimber(x, 13, z, 0x7c5333);
      } else {
        setTimber(x, 12, z, 0x53351f);
      }
    }
  }

  // 3 wrought forged-metal S/C-scrollwork baluster bays (strictly 6-connected!)
  const paintScrollBay = (cx) => {
    // Vertical center spindle connecting rail to shoe
    for (let y = 1; y <= 11; y += 1) {
      setForged(cx, y, 2, 0x343a42);
      setForged(cx, y, 3, 0x2d323a);
    }
    // Brass center collar clasp around spindle
    setBrass(cx, 6, 1, 0xd8b158);
    setBrass(cx, 6, 2, 0xc99f46);
    setBrass(cx, 6, 3, 0xc99f46);
    setBrass(cx, 6, 4, 0xd8b158);

    // Parametric S-scroll curls flanking center spindle
    const paintCurve = (pts) => {
      let px = null, py = null;
      for (const [x, y] of pts) {
        if (px !== null && px !== x && py !== y) {
          setForged(px, y, 2, 0x383e47);
          setForged(px, y, 3, 0x31363f);
        }
        setForged(x, y, 2, 0x3e4550);
        setForged(x, y, 3, 0x343a43);
        px = x;
        py = y;
      }
    };

    // Upper-left & lower-right opposing C-scrolls
    paintCurve([
      [cx, 10], [cx - 1, 10], [cx - 2, 9], [cx - 2, 8], [cx - 1, 7], [cx, 6],
    ]);
    paintCurve([
      [cx, 2], [cx + 1, 2], [cx + 2, 3], [cx + 2, 4], [cx + 1, 5], [cx, 6],
    ]);
    // Mirror balance scrolls for rich wrought-iron silhouette
    paintCurve([
      [cx, 10], [cx + 1, 10], [cx + 2, 9], [cx + 2, 8], [cx + 1, 7], [cx, 6],
    ]);
    paintCurve([
      [cx, 2], [cx - 1, 2], [cx - 2, 3], [cx - 2, 4], [cx - 1, 5], [cx, 6],
    ]);

    // Brass collar clasps where scrolls kiss the spindle & outer bends
    setBrass(cx - 2, 8, 2, 0xcda148);
    setBrass(cx + 2, 4, 3, 0xcda148);
  };

  for (const cx of [8, 16, 23]) {
    paintScrollBay(cx);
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
