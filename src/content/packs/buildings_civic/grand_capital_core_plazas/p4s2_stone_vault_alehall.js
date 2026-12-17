/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_stone_vault_alehall.js
 * Phase 4 (Wave P4B06 Seat neon03) Building Upgrade:
 * `c9_cap_iv_stone_vault_alehall` - Vaulted Granite Mountain Alehall (石穹麦酒厅).
 *
 * Architectural & Engineering Guarantees:
 *  - Two-story Ironvein granite & hammered-copper barrel-vaulted mountain alehall grounded
 *    flush at y = 0 (`bufMinY === 0`, `groundOffsetY === 0` on both LOD0 and LOD1):
 *    heavy stepped granite plinth with +Z ceremonial entry steps, four-sided stepped corner
 *    and bay bastion piers, corbeled granite-and-copper beltcourses, +Z arched triumphal
 *    portal crowned with a copper-hooped oak cask relief emblem, West cask-unloading porch
 *    with sloped barrel roll-ramp, copper rain canopy and oak ale barrels, East hammered-copper
 *    brew-kettle condenser annex with vertical steam riser, North projecting battered granite
 *    hearth and iron-banded chimney stack containing a genuine continuous hollow smoke flue
 *    to y = 132, solid overlapping ribbed granite-and-copper barrel-vaulted roof with
 *    verdigris ridge cresting and brass finials, amber mullioned tavern windows (`glassPanes`),
 *    Ironvein crimson and gold banners (`clothParts`), and walkable 1F Alehall & Taproom +
 *    2F Ringed Oak-Balustrade Mezzanine Gallery connected by a wide 1:2 switchback oak
 *    staircase (`levels_disconnected = false`, `detached_cells = 0`).
 *  - Two separable movable child submeshes (`alehall_cask_hatch` actuator,
 *    `alehall_barley_signboard` oscillate) with strictly local vertices around pivot (zero
 *    double offset), `position`/`pivot`/`rotation`/`isBone`, and `buf.name = buf.materialKey`.
 *  - Top-level lazy static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *    `atomicSpec`, `furnishingMeta`, `kineticParts`, `build`) passing `readAtomicSpec(entry)`
 *    without calling `build()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_iv_stone_vault_alehall';

// Exact grid lattice & even-aligned architectural datums
const VS = 0.08; // 0.08m voxel scale (12.5 cells/m)
const GRID_W = 160; // 12.80m X
const GRID_H = 136; // 10.88m Y
const GRID_D = 144; // 11.52m Z

// Main granite alehall outer envelope (even-aligned for clean LOD1 downsampling)
const PLAN_A = 28;
const PLAN_B = 132;
const PLAN_C = 24;
const PLAN_D = 112;
const MID_X = 80;
const MID_Z = 68;
const WALL_T = 4;

// Outer occupied footprint extremes (strictly occupied by porch/annex/chimney/steps)
// X spans 12..148 (center = 80.5), Z spans 12..126 (center = 69.5), Y spans 0..132
const EXT_X0 = 12;
const EXT_X1 = 148;
const EXT_Z0 = 12;
const EXT_Z1 = 126;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 80.5
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 69.5

// Vertical levels (all even-aligned, bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = 6; // 0.48m dressed granite flagstone alehall floor
const FLOOR2_SLAB_Y0 = 44;
const FLOOR2_SLAB_Y1 = 45;
const FLOOR2_TOP = 46; // 3.68m 2F ringed oak-balustrade mezzanine gallery (3.04m clear 1F)
const PLATE = 84; // 6.72m barrel-vault springing eave plate (3.04m clear 2F)

// Material keys
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

// Named kinetic child nodes
const CASK_HATCH_NODE = 'alehall_cask_hatch';
const BARLEY_SIGN_NODE = 'alehall_barley_signboard';

// Static coordinate helpers aligned with exact occupied bbox center
const toStaticX = (gx) => +((gx - STATIC_CX) * VS).toFixed(4);
const toStaticY = (gy) => +(gy * VS).toFixed(4);
const toStaticZ = (gz) => +((gz - STATIC_CZ) * VS).toFixed(4);

// Palette hex constants (distinctColorCount >> 6, zero colorHex=0)
const PAL = Object.freeze({
  plinthDark: 0x2c2a30,
  plinthMid: 0x3d3a42,
  graniteMain: 0x544f57,
  graniteAccent: 0x676069,
  quoin: 0x7b7278,
  pilaster: 0x5f5860,
  flagstone: 0x48444b,
  timberDark: 0x3b261c,
  oak: 0x64422e,
  oakBarrel: 0x825735,
  plank: 0x9b6d46,
  copper: 0xb65d34,
  copperRoof: 0x8d452a,
  copperAlt: 0xa65435,
  brass: 0xcf913d,
  verdigris: 0x4f8e7a,
  ironDark: 0x31363c,
  crimsonBanner: 0x9e301f,
  goldBanner: 0xd68938,
  amberGlow: 0xffa63c,
  hearthGlow: 0xff6224,
  warmGlass: 0xffd28a,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2_SLAB_Y0 - FLOOR1_TOP) * VS).toFixed(4); // 3.04m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.04m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(24 * VS).toFixed(4), // 1.92m
    height: +(32 * VS).toFixed(4), // 2.56m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: 24,
    heightCells: 32,
  }),
  footprintMeters: Object.freeze([
    +((EXT_X1 - EXT_X0 + 1) * VS).toFixed(4),
    +((EXT_Z1 - EXT_Z0 + 1) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'vaulted_granite_alehall_nave_1f',
      name: '一层石穹挑高麦酒主厅与北壁壁炉',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'alehall_main_nave',
    }),
    Object.freeze({
      id: 'copper_brewery_taproom_bar_1f',
      name: '一层紫铜酿酒釜与橡木吧台区',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'brewery_taproom',
    }),
    Object.freeze({
      id: 'ringed_oak_mezzanine_gallery_2f',
      name: '二层环形橡木栏杆宴饮夹层廊',
      floor: 1,
      floorY: toStaticY(FLOOR2_TOP),
      ceilingM: STORY2_M,
      kind: 'mezzanine_feast_gallery',
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({
      id: 'taproom_bar_zone',
      floor: 0,
      bounds: Object.freeze([toStaticX(34), toStaticZ(30), toStaticX(56), toStaticZ(50)]),
      tag: 'copper_ale_taproom_bar',
    }),
    Object.freeze({
      id: 'central_feast_tables_zone',
      floor: 0,
      bounds: Object.freeze([toStaticX(56), toStaticZ(52), toStaticX(102), toStaticZ(94)]),
      tag: 'long_oak_feast_tables',
    }),
    Object.freeze({
      id: 'mezzanine_west_booth_zone',
      floor: 1,
      bounds: Object.freeze([toStaticX(34), toStaticZ(36), toStaticX(52), toStaticZ(96)]),
      tag: 'mezzanine_feast_booths',
    }),
  ]),
});

// Top-level lazy static kineticParts (pivots re-synced in build() to tight bbox)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: CASK_HATCH_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(PLAN_A), toStaticY(FLOOR1_TOP + 1), toStaticZ(MID_Z + 8)]),
    angleRad: 1.48,
    speed: 1.4,
  }),
  Object.freeze({
    node: BARLEY_SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toStaticX(104.5), toStaticY(40), toStaticZ(PLAN_D + 6.5)]),
    amplitude: 0.14,
    speed: 1.1,
  }),
]);

// Top-level lazy static furnishingMeta (strictly aligned with atomicSpec sockets)
export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'ale_cask_rack',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'cask_hatch_socket',
      part: CASK_HATCH_NODE,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PLAN_A - 10), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PLAN_A - 2), y: toStaticY(FLOOR1_TOP + 12), z: toStaticZ(MID_Z) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PLAN_A - 12), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z) }),
      }),
    }),
    Object.freeze({
      id: 'taproom_bar_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(46), y: toStaticY(FLOOR1_TOP), z: toStaticZ(56) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(46), y: toStaticY(FLOOR1_TOP + 10), z: toStaticZ(48) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(46), y: toStaticY(FLOOR1_TOP), z: toStaticZ(58) }),
      }),
    }),
    Object.freeze({
      id: 'north_hearth_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(42) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP + 8), z: toStaticZ(28) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(44) }),
      }),
    }),
    Object.freeze({
      id: 'mezzanine_cask_storage_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(48), y: toStaticY(FLOOR2_TOP), z: toStaticZ(68) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(40), y: toStaticY(FLOOR2_TOP + 8), z: toStaticZ(68) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(50), y: toStaticY(FLOOR2_TOP), z: toStaticZ(68) }),
      }),
    }),
  ]),
});

// Top-level lazy static atomicSpec v1 (passes readAtomicSpec without calling build())
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cask_hatch_station',
      kind: 'station',
      domain: 'trade',
      node: CASK_HATCH_NODE,
      socket: 'cask_hatch_socket',
      at: Object.freeze([toStaticX(PLAN_A), toStaticY(FLOOR1_TOP + 12), toStaticZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'copper_brewery_taproom_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'taproom_bar_socket',
      at: Object.freeze([toStaticX(46), toStaticY(FLOOR1_TOP + 10), toStaticZ(48)]),
    }),
    Object.freeze({
      id: 'north_hearth_fire_light',
      kind: 'light',
      socket: 'north_hearth_socket',
      at: Object.freeze([toStaticX(MID_X), toStaticY(FLOOR1_TOP + 8), toStaticZ(24)]),
    }),
    Object.freeze({
      id: 'mezzanine_ale_cask_storage',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['ale', 'barley', 'meat', 'bread']),
      socket: 'mezzanine_cask_storage_socket',
      at: Object.freeze([toStaticX(40), toStaticY(FLOOR2_TOP + 8), toStaticZ(68)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'cap_iv_stone_vault_alehall',
  name: '石穹麦酒厅',
  nameEn: 'Vaulted Granite Mountain Alehall',
  category: 'building',
  capitalKey: 'ironvein',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: 0,
  groundOffsetY: 0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  facadePlan,
  interiorMeta,
  palette: PAL,
});

// =========================================================================
// Helper builders (all paint() calls evaluate immediate integer hex colors)
// =========================================================================

const PAINTER_CACHE = new Map();
function getPainter(surface, hex) {
  const key = `${surface}:${hex}`;
  let fn = PAINTER_CACHE.get(key);
  if (!fn) {
    fn = paint(surface, hex);
    PAINTER_CACHE.set(key, fn);
  }
  return fn;
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = null) {
  const fn = getPainter(surface, hex);
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const c = (surface === "ashlar" || surface === "timber") ? fn(x & ~1, y & ~1, z & ~1) : fn(x, y, z);
        if (mat) g.set(x, y, z, c, mat);
        else g.set(x, y, z, c);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function stampGraniteWall(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    const course = Math.floor(y / 6);
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const block = Math.floor((x + z + (course & 1) * 5) / 10);
        const hex = ((course + block) & 3) === 0 ? PAL.graniteAccent : PAL.graniteMain;
        g.set(x, y, z, getPainter('ashlar', hex)(x & ~1, y & ~1, z & ~1));
      }
    }
  }
}

// Compute actual tight bounding box mapper from populated grid cells
function computeTightMapper(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return {
    toX: (gx) => +((gx - cx) * VS).toFixed(4),
    toY: (gy) => +((gy - minY) * VS).toFixed(4),
    toZ: (gz) => +((gz - cz) * VS).toFixed(4),
  };
}

// Copper-hooped oak ale barrel grounded on stone chocks
function stampAleBarrel(g, cx, baseY, cz, alongX) {
  const rad = 4;
  const halfL = 5;
  // Grounded stone cradle chocks under barrel (zero detached cells)
  fillBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 1, cz + 3, 'ashlar', PAL.plinthMid);
  for (let l = -halfL; l <= halfL; l += 1) {
    const bulge = 1 - 0.14 * ((l / halfL) * (l / halfL));
    const r = rad * bulge;
    const isHoop = Math.abs(l) === 3 || Math.abs(l) === 1;
    for (let dy = -rad; dy <= rad; dy += 1) {
      for (let dt = -rad; dt <= rad; dt += 1) {
        if (dy * dy + dt * dt <= r * r) {
          const x = alongX ? cx + l : cx + dt;
          const y = baseY + rad + dy + 1;
          const z = alongX ? cz + dt : cz + l;
          if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
            const hex = isHoop ? PAL.copper : PAL.oakBarrel;
            const surf = isHoop ? 'metal' : 'timber';
            const col = getPainter(surf, hex)(x, y, z);
            if (isHoop) g.set(x, y, z, col, MAT_METAL);
            else g.set(x, y, z, col);
          }
        }
      }
    }
  }
}

// Wall-mounted forged-iron lantern strictly overlapping wall (zero detached cells, >=2x2x2 glow)
function stampWallLantern(g, wx, wy, wz, dx, dz) {
  fillBox(g, wx, wy, wz, wx + dx * 3, wy + 1, wz + dz * 3, 'metal', PAL.ironDark, MAT_METAL);
  const lx = wx + dx * 3;
  const lz = wz + dz * 3;
  fillBox(g, lx - 1, wy - 4, lz - 1, lx + 1, wy - 4, lz + 1, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, lx - 1, wy - 1, lz - 1, lx + 1, wy, lz + 1, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, lx - 1, wy - 3, lz - 1, lx, wy - 2, lz, 'metal', PAL.amberGlow, MAT_GLOW);
}

// Recessed amber tavern window on Z-facing wall (South +Z or North -Z)
function stampWindowZ(g, cx, y0, zWall, dirZ, halfW, h, glassSpecs, isFar) {
  const zOut = zWall + dirZ;
  const zIn = zWall - dirZ * (WALL_T - 1);
  fillBox(g, cx - halfW - 2, y0 - 2, zWall, cx + halfW + 2, y0 + h + 1, zOut + dirZ, 'ashlar', PAL.quoin);
  clearBox(g, cx - halfW, y0, Math.min(zIn, zOut + dirZ), cx + halfW, y0 + h - 1, Math.max(zIn, zOut + dirZ));
  fillBox(g, cx - halfW - 3, y0 - 2, zWall, cx + halfW + 3, y0 - 1, zOut + dirZ * 2, 'ashlar', PAL.pilaster);
  fillBox(g, cx - halfW - 3, y0 + h + 1, zWall, cx + halfW + 3, y0 + h + 2, zOut + dirZ * 2, 'metal', PAL.copperRoof, MAT_METAL);
  if (!isFar) {
    fillBox(g, cx, y0, zWall - dirZ, cx, y0 + h - 1, zWall - dirZ, 'timber', PAL.timberDark);
    const midY = y0 + Math.floor(h * 0.52);
    fillBox(g, cx - halfW, midY, zWall - dirZ, cx + halfW, midY, zWall - dirZ, 'timber', PAL.timberDark);
  }
  glassSpecs.push({
    cellX: cx + 0.5,
    cellY: y0 + h * 0.5,
    cellZ: zWall - dirZ * 0.5 + 0.5,
    rot: [0, 0, 0],
    wCells: halfW * 2,
    hCells: h,
    tint: PAL.warmGlass,
  });
}

// Recessed amber tavern window on X-facing wall (West -X or East +X)
function stampWindowX(g, xWall, dirX, y0, cz, halfW, h, glassSpecs, isFar) {
  const xOut = xWall + dirX;
  const xIn = xWall - dirX * (WALL_T - 1);
  fillBox(g, xWall, y0 - 2, cz - halfW - 2, xOut + dirX, y0 + h + 1, cz + halfW + 2, 'ashlar', PAL.quoin);
  clearBox(g, Math.min(xIn, xOut + dirX), y0, cz - halfW, Math.max(xIn, xOut + dirX), y0 + h - 1, cz + halfW);
  fillBox(g, xWall, y0 - 2, cz - halfW - 3, xOut + dirX * 2, y0 - 1, cz + halfW + 3, 'ashlar', PAL.pilaster);
  fillBox(g, xWall, y0 + h + 1, cz - halfW - 3, xOut + dirX * 2, y0 + h + 2, cz + halfW + 3, 'metal', PAL.copperRoof, MAT_METAL);
  if (!isFar) {
    fillBox(g, xWall - dirX, y0, cz, xWall - dirX, y0 + h - 1, cz, 'timber', PAL.timberDark);
    const midY = y0 + Math.floor(h * 0.52);
    fillBox(g, xWall - dirX, midY, cz - halfW, xWall - dirX, midY, cz + halfW, 'timber', PAL.timberDark);
  }
  glassSpecs.push({
    cellX: xWall - dirX * 0.5 + 0.5,
    cellY: y0 + h * 0.5,
    cellZ: cz + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    wCells: halfW * 2,
    hCells: h,
    tint: PAL.warmGlass,
  });
}

// Stepped granite bastion pier on Z-facing facade
function stampPierZ(g, cx, zWall, dirZ) {
  fillBox(g, cx - 3, GRADE, zWall, cx + 3, 18, zWall + dirZ * 3, 'ashlar', PAL.plinthDark);
  fillBox(g, cx - 3, 19, zWall, cx + 3, FLOOR2_TOP + 2, zWall + dirZ * 2, 'ashlar', PAL.quoin);
  fillBox(g, cx - 2, FLOOR2_TOP + 3, zWall, cx + 2, PLATE, zWall + dirZ * 2, 'ashlar', PAL.graniteAccent);
  for (const ry of [28, 60]) {
    fillBox(g, cx - 3, ry, zWall + dirZ, cx + 3, ry + 1, zWall + dirZ * 3, 'metal', PAL.ironDark, MAT_METAL);
  }
}

// Stepped granite bastion pier on X-facing facade
function stampPierX(g, xWall, dirX, cz) {
  fillBox(g, xWall, GRADE, cz - 3, xWall + dirX * 3, 18, cz + 3, 'ashlar', PAL.plinthDark);
  fillBox(g, xWall, 19, cz - 3, xWall + dirX * 2, FLOOR2_TOP + 2, cz + 3, 'ashlar', PAL.quoin);
  fillBox(g, xWall, FLOOR2_TOP + 3, cz - 2, xWall + dirX * 2, PLATE, cz + 2, 'ashlar', PAL.graniteAccent);
}

// Build a separable kinetic child submesh with strictly local vertices around (0, 0, 0)
function buildKineticChild(name, gChild, pivotGX, pivotGY, pivotGZ, worldPos, lodLevel) {
  const childRes = buildCraftAssetHandle(`${entryId}_${name}`, gChild, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = childRes?.object3D?.buffers ?? [];
  const offX = +(pivotGX * VS);
  const offY = +(pivotGY * VS);
  const offZ = +(pivotGZ * VS);

  // Recenter child vertices strictly around local hinge/pivot (0, 0, 0) - zero double offset
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - offX;
      pos[i + 1] = b.positions[i + 1] - offY;
      pos[i + 2] = b.positions[i + 2] - offZ;
    }
    return {
      ...b,
      name: b.materialKey,
      positions: pos,
    };
  });

  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

// =========================================================================
// Main Lazy Builder
// =========================================================================

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED HEAVY GRANITE PLINTH & CEREMONIAL +Z STEPS (y = 0..6)
  // -------------------------------------------------------------------------
  fillBox(g, PLAN_A - 4, GRADE, PLAN_C - 4, PLAN_B + 4, 3, PLAN_D + 4, 'ashlar', PAL.plinthDark);
  fillBox(g, PLAN_A - 2, 4, PLAN_C - 2, PLAN_B + 2, FLOOR1_TOP, PLAN_D + 2, 'ashlar', PAL.plinthMid);
  // Interior dressed granite flagstone floor
  fillBox(g, PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR1_TOP, PLAN_D - WALL_T, 'ashlar', PAL.flagstone);

  // Front (+Z) ceremonial granite approach steps ascending from y = 0 to FLOOR1_TOP = 6
  // Occupies z = 113..126 cleanly defining EXT_Z1 = 126
  fillBox(g, MID_X - 18, GRADE, PLAN_D + 1, MID_X + 18, 1, EXT_Z1, 'ashlar', PAL.plinthDark);
  fillBox(g, MID_X - 16, 2, PLAN_D + 1, MID_X + 16, 3, PLAN_D + 10, 'ashlar', PAL.quoin);
  fillBox(g, MID_X - 14, 4, PLAN_D + 1, MID_X + 14, FLOOR1_TOP, PLAN_D + 6, 'ashlar', PAL.quoin);
  // Flanking low granite cheek walls with copper capstones beside the steps
  for (const sx of [MID_X - 18, MID_X + 15]) {
    fillBox(g, sx, GRADE, PLAN_D + 1, sx + 3, 11, PLAN_D + 12, 'ashlar', PAL.plinthMid);
    fillBox(g, sx, 12, PLAN_D + 1, sx + 3, 13, PLAN_D + 12, 'metal', PAL.copper, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 2. TWO-STORY HOLLOW GRANITE SHELL, 2F MEZZANINE & 1:2 SWITCHBACK STAIR
  // -------------------------------------------------------------------------
  stampGraniteWall(g, PLAN_A, FLOOR1_TOP + 1, PLAN_C, PLAN_B, PLATE, PLAN_D);
  // Carve completely unobstructed interior volume
  clearBox(g, PLAN_A + WALL_T, FLOOR1_TOP + 1, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE - 1, PLAN_D - WALL_T);

  // 2F Oak-Plank Ringed Mezzanine Slab (y = 44..46, top walking surface = 46)
  fillBox(g, PLAN_A + WALL_T, FLOOR2_SLAB_Y0, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_TOP, PLAN_D - WALL_T, 'timber', PAL.plank);
  // Heavy dark oak mezzanine support beams along underside (y = 43)
  for (let bz = PLAN_C + 10; bz <= PLAN_D - 10; bz += 14) {
    fillBox(g, PLAN_A + WALL_T, FLOOR2_SLAB_Y0 - 1, bz, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, bz + 1, 'timber', PAL.timberDark);
  }

  // Carve double-height central alehall nave well (x = 56..102, z = 44..90)
  clearBox(g, 56, FLOOR2_SLAB_Y0 - 1, 44, 102, FLOOR2_TOP + 1, 90);
  // Oak mezzanine balustrade posts & top handrail overlooking central nave
  for (let bx = 54; bx <= 104; bx += 2) {
    fillBox(g, bx, FLOOR2_TOP + 6, 42, bx + 1, FLOOR2_TOP + 7, 43, 'timber', PAL.timberDark);
    fillBox(g, bx, FLOOR2_TOP + 6, 91, bx + 1, FLOOR2_TOP + 7, 92, 'timber', PAL.timberDark);
  }
  for (let bz = 42; bz <= 92; bz += 2) {
    fillBox(g, 54, FLOOR2_TOP + 6, bz, 55, FLOOR2_TOP + 7, bz + 1, 'timber', PAL.timberDark);
    fillBox(g, 103, FLOOR2_TOP + 6, bz, 104, FLOOR2_TOP + 7, bz + 1, 'timber', PAL.timberDark);
  }
  for (let bx = 54; bx <= 104; bx += 8) {
    fillBox(g, bx, FLOOR2_TOP + 1, 42, bx + 1, FLOOR2_TOP + 6, 43, 'timber', PAL.oak);
    fillBox(g, bx, FLOOR2_TOP + 1, 91, bx + 1, FLOOR2_TOP + 6, 92, 'timber', PAL.oak);
  }
  for (let bz = 42; bz <= 92; bz += 8) {
    fillBox(g, 54, FLOOR2_TOP + 1, bz, 55, FLOOR2_TOP + 6, bz + 1, 'timber', PAL.oak);
    fillBox(g, 103, FLOOR2_TOP + 1, bz, 104, FLOOR2_TOP + 6, bz + 1, 'timber', PAL.oak);
  }

  // CARVE 2F STAIRWELL CUTOUT FIRST (East-North bay: x = 107..126, z = 28..85, exit z >= 86!)
  clearBox(g, 107, FLOOR2_SLAB_Y0 - 1, 28, 126, FLOOR2_TOP + 30, 85);

  // Continuous 1:2 Switchback Oak Staircase (rise = 1 cell, run = 2 cells, 10 cells wide per flight)
  // Flight 1: East strip (x = 117..126), rises 20 cells (y = 7..26) going North (-Z) from z = 85 to z = 46
  for (let s = 0; s < 20; s += 1) {
    const sy = FLOOR1_TOP + 1 + s; // 7..26
    const sz1 = 85 - s * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 117, FLOOR1_TOP + 1, sz0, 126, sy, sz1, 'timber', PAL.oak);
    fillBox(g, 117, sy, sz0, 126, sy, sz1, 'timber', PAL.plank);
  }
  // Generous 18-cell-deep Mid-landing at y = 26 (x = 107..126, z = 28..45), solidly grounded
  fillBox(g, 107, FLOOR1_TOP + 1, 28, 126, 25, 45, 'ashlar', PAL.plinthMid);
  fillBox(g, 107, 26, 28, 126, 26, 45, 'timber', PAL.plank);

  // Flight 2: West strip (x = 107..116), rises 20 cells (y = 27..46) going South (+Z) from z = 46 to z = 85
  for (let s = 0; s < 20; s += 1) {
    const sy = 27 + s; // 27..46
    const sz0 = 46 + s * 2;
    const sz1 = sz0 + 1;
    fillBox(g, 107, FLOOR1_TOP + 1, sz0, 116, sy, sz1, 'timber', PAL.oak);
    fillBox(g, 107, sy, sz0, 116, sy, sz1, 'timber', PAL.plank);
  }

  // -------------------------------------------------------------------------
  // 3. INTERIOR 1F TAPROOM BAR, MASH TUNS & FEAST TABLES (wide clear aisles)
  // -------------------------------------------------------------------------
  fillBox(g, 34, FLOOR1_TOP + 1, 44, 54, FLOOR1_TOP + 10, 47, 'timber', PAL.oak);
  fillBox(g, 34, FLOOR1_TOP + 11, 43, 55, FLOOR1_TOP + 12, 48, 'metal', PAL.copper, MAT_METAL);
  for (const bx of [39, 49]) {
    fillBox(g, bx - 3, FLOOR1_TOP + 1, 31, bx + 3, FLOOR1_TOP + 16, 37, 'metal', PAL.copper, MAT_METAL);
    fillBox(g, bx - 3, FLOOR1_TOP + 6, 31, bx + 3, FLOOR1_TOP + 7, 37, 'metal', PAL.brass, MAT_METAL);
    fillBox(g, bx - 3, FLOOR1_TOP + 14, 31, bx + 3, FLOOR1_TOP + 15, 37, 'metal', PAL.brass, MAT_METAL);
  }
  for (const tx of [64, 92]) {
    fillBox(g, tx - 5, FLOOR1_TOP + 1, 66, tx - 3, FLOOR1_TOP + 8, 68, 'timber', PAL.timberDark);
    fillBox(g, tx - 5, FLOOR1_TOP + 1, 80, tx - 3, FLOOR1_TOP + 8, 82, 'timber', PAL.timberDark);
    fillBox(g, tx + 3, FLOOR1_TOP + 1, 66, tx + 5, FLOOR1_TOP + 8, 68, 'timber', PAL.timberDark);
    fillBox(g, tx + 3, FLOOR1_TOP + 1, 80, tx + 5, FLOOR1_TOP + 8, 82, 'timber', PAL.timberDark);
    fillBox(g, tx - 6, FLOOR1_TOP + 9, 64, tx + 6, FLOOR1_TOP + 10, 84, 'timber', PAL.oak);
  }
  // 2F Mezzanine West oak cask storage rack (x = 34..40, z = 58..78)
  fillBox(g, 34, FLOOR2_TOP + 1, 58, 40, FLOOR2_TOP + 12, 78, 'timber', PAL.timberDark);
  stampAleBarrel(g, 37, FLOOR2_TOP + 1, 64, true);
  stampAleBarrel(g, 37, FLOOR2_TOP + 1, 74, true);

  // -------------------------------------------------------------------------
  // 4. FOUR-SIDED ARCHITECTURAL RELIEF, PORTALS, WINDOWS & BANNERS
  // -------------------------------------------------------------------------
  // Exterior-only mid-belt granite & copper cornice (preserves interior 2F balustrade & stairwell)
  fillBox(g, PLAN_A - 2, 44, PLAN_C - 2, PLAN_B + 2, 46, PLAN_C, 'ashlar', PAL.quoin);
  fillBox(g, PLAN_A - 2, 44, PLAN_D, PLAN_B + 2, 46, PLAN_D + 2, 'ashlar', PAL.quoin);
  fillBox(g, PLAN_A - 2, 44, PLAN_C - 2, PLAN_A, 46, PLAN_D + 2, 'ashlar', PAL.quoin);
  fillBox(g, PLAN_B, 44, PLAN_C - 2, PLAN_B + 2, 46, PLAN_D + 2, 'ashlar', PAL.quoin);
  fillBox(g, PLAN_A - 2, 47, PLAN_C - 2, PLAN_B + 2, 47, PLAN_C, 'metal', PAL.copper, MAT_METAL);
  fillBox(g, PLAN_A - 2, 47, PLAN_D, PLAN_B + 2, 47, PLAN_D + 2, 'metal', PAL.copper, MAT_METAL);
  fillBox(g, PLAN_A - 2, 47, PLAN_C - 2, PLAN_A, 47, PLAN_D + 2, 'metal', PAL.copper, MAT_METAL);
  fillBox(g, PLAN_B, 47, PLAN_C - 2, PLAN_B + 2, 47, PLAN_D + 2, 'metal', PAL.copper, MAT_METAL);

  fillBox(g, PLAN_A - 3, 81, PLAN_C - 3, PLAN_B + 3, 83, PLAN_D + 3, 'ashlar', PAL.quoin);
  fillBox(g, PLAN_A - 3, 84, PLAN_C - 3, PLAN_B + 3, 84, PLAN_D + 3, 'metal', PAL.verdigris, MAT_METAL);
  clearBox(g, PLAN_A + WALL_T, 81, PLAN_C + WALL_T, PLAN_B - WALL_T, 84, PLAN_D - WALL_T);



  // Stepped bastion piers on all 4 facades
  for (const px of [PLAN_A + 4, 60, 100, PLAN_B - 4]) {
    stampPierZ(g, px, PLAN_D, 1);
    stampPierZ(g, px, PLAN_C, -1);
  }
  for (const pz of [PLAN_C + 4, MID_Z - 16, MID_Z + 16, PLAN_D - 4]) {
    stampPierX(g, PLAN_A, -1, pz);
    stampPierX(g, PLAN_B, 1, pz);
  }

  // --- SOUTH (+Z) MAIN ENTRANCE PORTAL & RELIEF EMBLEM ---
  clearBox(g, MID_X - 12, FLOOR1_TOP + 1, PLAN_D - 5, MID_X + 12, 26, PLAN_D + 4);
  for (let dx = -12; dx <= 12; dx += 1) {
    const arcY = Math.floor(Math.sqrt(Math.max(0, 12 * 12 - dx * dx)));
    clearBox(g, MID_X + dx, 26, PLAN_D - 5, MID_X + dx, 26 + arcY, PLAN_D + 4);
  }
  for (let dx = -15; dx <= 15; dx += 1) {
    const outerY = Math.floor(Math.sqrt(Math.max(0, 15 * 15 - dx * dx)));
    const innerY = Math.abs(dx) <= 12 ? Math.floor(Math.sqrt(Math.max(0, 12 * 12 - dx * dx))) : -1;
    for (let dy = Math.max(0, innerY + 1); dy <= outerY; dy += 1) {
      const isKey = Math.abs(dx) <= 2 && dy >= outerY - 3;
      const hex = isKey ? PAL.brass : (Math.abs(dx) & 2) === 0 ? PAL.quoin : PAL.plinthMid;
      fillBox(g, MID_X + dx, 26 + dy, PLAN_D, MID_X + dx, 26 + dy, PLAN_D + 3, isKey ? 'metal' : 'ashlar', hex, isKey ? MAT_METAL : null);
    }
  }
  fillBox(g, MID_X - 15, FLOOR1_TOP + 1, PLAN_D, MID_X - 13, 26, PLAN_D + 3, 'ashlar', PAL.quoin);
  fillBox(g, MID_X + 13, FLOOR1_TOP + 1, PLAN_D, MID_X + 15, 26, PLAN_D + 3, 'ashlar', PAL.quoin);

  // Sculpted copper-hooped oak cask relief emblem crowning the +Z portal (y = 52..68)
  fillBox(g, MID_X - 11, 52, PLAN_D, MID_X + 11, 68, PLAN_D + 2, 'ashlar', PAL.plinthMid);
  fillBox(g, MID_X - 8, 55, PLAN_D + 1, MID_X + 8, 65, PLAN_D + 4, 'timber', PAL.oakBarrel);
  for (const hx of [MID_X - 5, MID_X - 1, MID_X + 1, MID_X + 5]) {
    fillBox(g, hx, 55, PLAN_D + 2, hx, 65, PLAN_D + 5, 'metal', PAL.copper, MAT_METAL);
  }
  fillBox(g, MID_X - 12, 69, PLAN_D, MID_X + 12, 71, PLAN_D + 4, 'metal', PAL.copperRoof, MAT_METAL);

  for (const wx of [45, 115]) {
    stampWindowZ(g, wx, 17, PLAN_D, 1, 6, 18, glassSpecs, isFar);
    stampWindowZ(g, wx, 54, PLAN_D, 1, 6, 16, glassSpecs, isFar);
  }

  // Banner brackets on South piers (x = 60, 100)
  for (const bx of [60, 100]) {
    fillBox(g, bx - 3, 76, PLAN_D, bx + 3, 77, PLAN_D + 4, 'metal', PAL.ironDark, MAT_METAL);
  }

  // Wall-mounted entrance lanterns flanking the +Z portal (strictly overlapping wall)
  stampWallLantern(g, 60, 32, PLAN_D, 0, 1);
  stampWallLantern(g, 100, 32, PLAN_D, 0, 1);

  // Cantilevered forged-iron tavern sign bracket beside +Z portal (x = 103..105, y = 40..42, z = 112..121)
  fillBox(g, 103, 40, PLAN_D, 105, 42, PLAN_D + 9, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 103, 36, PLAN_D, 105, 40, PLAN_D + 3, 'metal', PAL.ironDark, MAT_METAL);

  // --- NORTH (-Z) WINDOWS & BANNER BRACKETS ---
  for (const wx of [45, 115]) {
    stampWindowZ(g, wx, 17, PLAN_C, -1, 6, 18, glassSpecs, isFar);
    stampWindowZ(g, wx, 54, PLAN_C, -1, 6, 16, glassSpecs, isFar);
  }
  for (const bx of [60, 100]) {
    fillBox(g, bx - 3, 76, PLAN_C - 4, bx + 3, 77, PLAN_C, 'metal', PAL.ironDark, MAT_METAL);
  }

  // --- WEST (-X) SIDE CASK PORTAL & WINDOWS ---
  clearBox(g, PLAN_A - 3, FLOOR1_TOP + 1, MID_Z - 8, PLAN_A + WALL_T + 2, 26, MID_Z + 8);
  for (let dz = -8; dz <= 8; dz += 1) {
    const arcY = Math.floor(Math.sqrt(Math.max(0, 8 * 8 - dz * dz)));
    clearBox(g, PLAN_A - 3, 26, MID_Z + dz, PLAN_A + WALL_T + 2, 26 + arcY, MID_Z + dz);
  }
  for (const wz of [40, 96]) {
    stampWindowX(g, PLAN_A, -1, 17, wz, 5, 16, glassSpecs, isFar);
    stampWindowX(g, PLAN_A, -1, 54, wz, 5, 16, glassSpecs, isFar);
  }
  stampWindowX(g, PLAN_A, -1, 54, MID_Z, 6, 16, glassSpecs, isFar);

  // --- EAST (+X) BREWERY WINDOWS ---
  for (const wz of [40, 96]) {
    stampWindowX(g, PLAN_B, 1, 17, wz, 5, 16, glassSpecs, isFar);
    stampWindowX(g, PLAN_B, 1, 54, wz, 5, 16, glassSpecs, isFar);
  }
  stampWindowX(g, PLAN_B, 1, 54, MID_Z, 6, 16, glassSpecs, isFar);

  // -------------------------------------------------------------------------
  // 5. WEST (-X) CASK UNLOADING PORCH, ROLL-RAMP & ALE BARRELS (x = 12..27)
  // -------------------------------------------------------------------------
  for (let rx = 0; rx < 16; rx += 1) {
    const ry = Math.max(1, FLOOR1_TOP - Math.floor(rx * 0.35));
    fillBox(g, PLAN_A - 1 - rx, GRADE, MID_Z - 11, PLAN_A - 1 - rx, ry, MID_Z + 11, 'ashlar', PAL.quoin);
  }
  for (const pz of [MID_Z - 13, MID_Z + 13]) {
    fillBox(g, EXT_X0, GRADE, pz - 2, EXT_X0 + 4, 8, pz + 2, 'ashlar', PAL.plinthDark);
    fillBox(g, EXT_X0 + 1, 9, pz - 1, EXT_X0 + 3, 41, pz + 1, 'timber', PAL.timberDark);
  }
  for (let step = 0; step < 16; step += 1) {
    const cy = 46 - Math.floor(step * 0.42);
    fillBox(g, PLAN_A - 1 - step, cy, MID_Z - 15, PLAN_A - 1 - step, cy + 2, MID_Z + 15, 'metal', PAL.copperRoof, MAT_METAL);
  }
  // Connect canopy back to main West wall at x = PLAN_A
  fillBox(g, PLAN_A - 1, 45, MID_Z - 15, PLAN_A, 48, MID_Z + 15, 'metal', PAL.copperRoof, MAT_METAL);

  fillBox(g, 14, GRADE, MID_Z - 26, 25, 3, MID_Z - 15, 'ashlar', PAL.plinthDark);
  fillBox(g, 14, GRADE, MID_Z + 15, 25, 3, MID_Z + 26, 'ashlar', PAL.plinthDark);
  stampAleBarrel(g, 19, 4, MID_Z - 20, false);
  stampAleBarrel(g, 19, 4, MID_Z + 20, false);
  stampWallLantern(g, PLAN_A, 32, MID_Z + 13, -1, 0);

  // -------------------------------------------------------------------------
  // 6. EAST (+X) COPPER BREW-KETTLE VAT & CONDENSER ANNEX (x = 133..148)
  // -------------------------------------------------------------------------
  fillBox(g, PLAN_B, GRADE, MID_Z - 12, EXT_X1, 14, MID_Z + 12, 'ashlar', PAL.plinthDark);
  fillBox(g, PLAN_B + 1, 15, MID_Z - 11, EXT_X1 - 1, 17, MID_Z + 11, 'ashlar', PAL.quoin);
  const kcx = PLAN_B + 9;
  for (let dy = 0; dy <= 24; dy += 1) {
    const r = dy > 16 ? Math.max(3, 7 - (dy - 16)) : 7;
    const isBand = dy === 5 || dy === 13;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          const x = kcx + dx;
          const y = 18 + dy;
          const z = MID_Z + dz;
          g.set(x, y, z, getPainter('metal', isBand ? PAL.brass : PAL.copper)(x, y, z), MAT_METAL);
        }
      }
    }
  }
  fillBox(g, EXT_X1 - 2, 7, MID_Z - 2, EXT_X1 - 1, 10, MID_Z + 2, 'metal', PAL.hearthGlow, MAT_GLOW);
  fillBox(g, kcx - 2, 42, MID_Z - 2, kcx + 2, 86, MID_Z + 2, 'metal', PAL.copper, MAT_METAL);
  fillBox(g, kcx - 3, 86, MID_Z - 3, kcx + 3, 89, MID_Z + 3, 'metal', PAL.brass, MAT_METAL);
  for (const by of [54, 72]) {
    fillBox(g, PLAN_B, by, MID_Z - 2, kcx - 2, by + 1, MID_Z + 2, 'metal', PAL.ironDark, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 7. SOLID RIBBED GRANITE & HAMMERED-COPPER BARREL-VAULTED ROOF (y = 85..122)
  // -------------------------------------------------------------------------
  const vaultHalfZ = Math.floor((PLAN_D - PLAN_C) * 0.5) + 4; // 48 cells
  const vaultH = 36;
  for (let dy = 0; dy <= vaultH; dy += 1) {
    const t = dy / vaultH;
    const halfZ = Math.max(4, Math.round(vaultHalfZ * Math.cos(t * Math.PI * 0.485)));
    const y = PLATE + 1 + dy;
    const z0 = MID_Z - halfZ;
    const z1 = MID_Z + halfZ;
    const isRidge = dy >= vaultH - 3;
    for (let x = PLAN_A - 3; x <= PLAN_B + 3; x += 1) {
      const isRib = (x - PLAN_A) % 20 <= 3 || x <= PLAN_A + 1 || x >= PLAN_B - 1;
      const hex = isRidge
        ? PAL.verdigris
        : isRib
          ? PAL.quoin
          : dy % 4 === 0
            ? PAL.copperAlt
            : PAL.copperRoof;
      const surf = isRib ? 'ashlar' : 'metal';
      const mat = isRib ? null : MAT_METAL;
      const thick = isRib ? 6 : 5;
      fillBox(g, x, y, z0, x, y, Math.min(z1, z0 + thick), surf, hex, mat);
      fillBox(g, x, y, Math.max(z0, z1 - thick), x, y, z1, surf, hex, mat);
      if ((x >= PLAN_A && x <= PLAN_A + 2) || (x >= PLAN_B - 2 && x <= PLAN_B)) {
        fillBox(g, x, y, z0 + 3, x, y, z1 - 3, 'ashlar', PAL.graniteMain);
      }
    }
  }
  fillBox(g, PLAN_A - 3, PLATE + vaultH, MID_Z - 4, PLAN_B + 3, PLATE + vaultH + 2, MID_Z + 4, 'metal', PAL.verdigris, MAT_METAL);
  for (let fx = PLAN_A + 4; fx <= PLAN_B - 4; fx += 20) {
    fillBox(g, fx - 1, PLATE + vaultH + 3, MID_Z - 1, fx + 1, PLATE + vaultH + 5, MID_Z + 1, 'metal', PAL.brass, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 8. PROJECTING NORTH HEARTH & CONTINUOUS HOLLOW SMOKE FLUE (y = 0..132)
  // -------------------------------------------------------------------------
  fillBox(g, MID_X - 12, GRADE, EXT_Z0, MID_X + 12, 52, PLAN_C + 4, 'ashlar', PAL.quoin);
  fillBox(g, MID_X - 9, 53, EXT_Z0 + 2, MID_X + 9, 128, PLAN_C + 4, 'ashlar', PAL.graniteAccent);
  fillBox(g, MID_X - 11, 128, EXT_Z0, MID_X + 11, 132, PLAN_C + 5, 'ashlar', PAL.quoin);
  for (const cy of [70, 92, 114, 126]) {
    fillBox(g, MID_X - 10, cy, EXT_Z0 + 1, MID_X + 10, cy + 1, PLAN_C + 4, 'metal', PAL.ironDark, MAT_METAL);
  }
  clearBox(g, MID_X - 7, FLOOR1_TOP + 1, EXT_Z0 + 5, MID_X + 7, 24, PLAN_C + 5);
  fillBox(g, MID_X - 5, FLOOR1_TOP + 1, EXT_Z0 + 6, MID_X + 5, FLOOR1_TOP + 4, EXT_Z0 + 10, 'metal', PAL.hearthGlow, MAT_GLOW);
  clearBox(g, MID_X - 3, 18, EXT_Z0 + 5, MID_X + 3, 132, EXT_Z0 + 9);

  // Required inspection hook BEFORE meshWithBakedAO
  effectiveCtx.inspectGrid?.(g, 'root');

  // -------------------------------------------------------------------------
  // 9. TIGHT-BBOX ALIGNED OVERLAYS & SEPARABLE KINETIC CHILDREN
  // -------------------------------------------------------------------------
  const mapper = computeTightMapper(g);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(gs.cellX), mapper.toY(gs.cellY), mapper.toZ(gs.cellZ)]),
        rotation: Object.freeze([...gs.rot]),
        size: Object.freeze([+(gs.wCells * VS).toFixed(4), +(gs.hCells * VS).toFixed(4)]),
        tint: gs.tint,
      }),
    ),
  );

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(60.5), mapper.toY(66), mapper.toZ(PLAN_D + 4.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      tint: PAL.crimsonBanner,
      pin: 'top',
      amplitude: 0.055,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(100.5), mapper.toY(66), mapper.toZ(PLAN_D + 4.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      tint: PAL.goldBanner,
      pin: 'top',
      amplitude: 0.055,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(60.5), mapper.toY(66), mapper.toZ(PLAN_C - 3.6)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      tint: PAL.crimsonBanner,
      pin: 'top',
      amplitude: 0.05,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(100.5), mapper.toY(66), mapper.toZ(PLAN_C - 3.6)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      tint: PAL.crimsonBanner,
      pin: 'top',
      amplitude: 0.05,
      phase: 1.5,
    }),
  ]);

  // Child 1: `alehall_cask_hatch` (actuator, rotate around Y hinge at south jamb of West cask portal)
  const gHatch = new VoxelCraftGrid(6, 22, 16, { voxelSizeMeters: VS });
  fillBox(gHatch, 1, 0, 0, 3, 19, 13, 'timber', PAL.oak);
  for (const hy of [3, 10, 16]) {
    fillBox(gHatch, 0, hy, 0, 4, hy + 1, 13, 'metal', PAL.ironDark, MAT_METAL);
  }
  fillBox(gHatch, 0, 9, 10, 4, 11, 12, 'metal', PAL.brass, MAT_METAL);
  const hatchWorldPos = Object.freeze([
    mapper.toX(PLAN_A),
    mapper.toY(FLOOR1_TOP + 1),
    mapper.toZ(MID_Z + 8),
  ]);
  const hatchChild = buildKineticChild(CASK_HATCH_NODE, gHatch, 2, 0, 14, hatchWorldPos, lodLevel);

  // Child 2: `alehall_barley_signboard` (oscillate around Z from cantilevered iron bracket on +Z facade)
  const gSign = new VoxelCraftGrid(6, 14, 14, { voxelSizeMeters: VS });
  fillBox(gSign, 2, 11, 3, 3, 13, 4, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gSign, 2, 11, 9, 3, 13, 10, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gSign, 2, 2, 1, 3, 10, 12, 'timber', PAL.oak);
  fillBox(gSign, 1, 1, 1, 4, 1, 12, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gSign, 1, 10, 1, 4, 10, 12, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gSign, 1, 4, 4, 4, 8, 9, 'metal', PAL.brass, MAT_METAL);
  fillBox(gSign, 2, 0, 6, 3, 1, 7, 'metal', PAL.amberGlow, MAT_GLOW);
  const signWorldPos = Object.freeze([
    mapper.toX(104.5),
    mapper.toY(40),
    mapper.toZ(PLAN_D + 6.5),
  ]);
  const signChild = buildKineticChild(BARLEY_SIGN_NODE, gSign, 2.5, 13, 6.5, signWorldPos, lodLevel);

  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: hatchWorldPos }),
    Object.freeze({ ...kineticParts[1], pivot: signWorldPos }),
  ]);

  // -------------------------------------------------------------------------
  // 10. FINALIZE STATIC MESH & ATTACH KINETIC CHILDREN + METADATA
  // -------------------------------------------------------------------------
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: builtKineticParts,
  });

  for (const buf of handle.object3D?.buffers ?? []) {
    if (buf?.materialKey && !buf.name) buf.name = buf.materialKey;
  }

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(hatchChild, signChild);
    const origGet = handle.object3D.getObjectByName;
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of this.children || []) {
        if (ch?.name === targetName) return ch;
      }
      return typeof origGet === 'function' ? origGet.call(this, targetName) : undefined;
    };
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = builtKineticParts;
  return handle;
}
