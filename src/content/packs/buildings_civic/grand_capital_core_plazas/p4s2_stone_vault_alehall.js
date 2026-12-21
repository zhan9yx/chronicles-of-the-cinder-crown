/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_stone_vault_alehall.js
 * Session 2 Unified Variant B (VS = 0.0625m) Building Upgrade:
 * `c9_cap_iv_stone_vault_alehall` - Vaulted Granite Mountain Alehall (石穹麦酒厅).
 *
 * Architectural & Engineering Guarantees:
 *  - Two-story Ironvein granite & hammered-copper barrel-vaulted mountain alehall grounded
 *    flush at y = 0 (`bufMinY === 0`, `groundOffsetY === 0` on both LOD0 and LOD1):
 *    heavy stepped granite plinth with +Z ceremonial entry steps, four-sided stepped corner
 *    and bay bastion piers (`ArchitecturalRelief.steppedPier`), corbeled granite-and-copper
 *    beltcourses, +Z arched triumphal portal (`ArchitecturalRelief.archRing`) crowned with
 *    a copper-hooped oak cask relief emblem, West cask-unloading porch with sloped barrel
 *    roll-ramp, copper rain canopy and oak ale barrels, East hammered-copper brew-kettle
 *    condenser annex with vertical steam riser, North projecting battered granite hearth
 *    and iron-banded chimney stack containing a genuine continuous hollow smoke flue,
 *    solid overlapping ribbed granite-and-copper barrel-vaulted roof with verdigris ridge
 *    cresting and brass finials, amber mullioned tavern windows (`glassPanes`), Ironvein
 *    crimson and gold banners (`clothParts`), and walkable 1F Alehall & Taproom + 2F Ringed
 *    Oak-Balustrade Mezzanine Gallery connected by a continuous 1:2 switchback oak staircase.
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
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_iv_stone_vault_alehall';

// Exact grid lattice scaled S = 1.28 from 0.08m -> 0.0625m (1/16m)
const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const GRID_W = 208; // 13.00m X
const GRID_H = 176; // 11.00m Y
const GRID_D = 186; // 11.625m Z

// Main granite alehall outer envelope
const PLAN_A = sc(28); // 36
const PLAN_B = sc(132); // 169
const PLAN_C = sc(24); // 31
const PLAN_D = sc(112); // 143
const MID_X = sc(80); // 102
const MID_Z = sc(68); // 87
const WALL_T = sc(4); // 5

// Outer occupied footprint extremes (strictly occupied by porch/annex/chimney/steps)
const EXT_X0 = sc(12); // 15
const EXT_X1 = sc(148); // 189
const EXT_Z0 = sc(12); // 15
const EXT_Z1 = sc(126); // 161
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5;
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5;

// Vertical levels (bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = sc(6); // 8 (0.50m dressed granite flagstone alehall floor)
const FLOOR2_SLAB_Y0 = sc(44); // 56
const FLOOR2_SLAB_Y1 = sc(45); // 58
const FLOOR2_TOP = sc(46); // 59 (3.6875m 2F ringed oak-balustrade mezzanine gallery)
const PLATE = sc(84); // 108 (6.75m barrel-vault springing eave plate)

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
  plinthTrim: 0x4b4752,
  graniteMain: 0x544f57,
  graniteAccent: 0x676069,
  graniteWarm: 0x615960,
  quoin: 0x7b7278,
  quoinLight: 0x8d848a,
  pilaster: 0x5f5860,
  flagstone: 0x48444b,
  timberDark: 0x3b261c,
  oak: 0x64422e,
  oakWarm: 0x744d34,
  oakBarrel: 0x825735,
  plank: 0x9b6d46,
  copper: 0xb65d34,
  copperRoof: 0x8d452a,
  copperAlt: 0xa65435,
  copperPatina: 0x697c6e,
  brass: 0xcf913d,
  brassLight: 0xdfa64f,
  verdigris: 0x4f8e7a,
  ironDark: 0x31363c,
  ironTrim: 0x454b54,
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

const STORY1_M = +((FLOOR2_SLAB_Y0 - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(sc(24) * VS).toFixed(4),
    height: +(sc(32) * VS).toFixed(4),
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: sc(24),
    heightCells: sc(32),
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
      bounds: Object.freeze([toStaticX(sc(34)), toStaticZ(sc(30)), toStaticX(sc(56)), toStaticZ(sc(50))]),
      tag: 'copper_ale_taproom_bar',
    }),
    Object.freeze({
      id: 'central_feast_tables_zone',
      floor: 0,
      bounds: Object.freeze([toStaticX(sc(56)), toStaticZ(sc(52)), toStaticX(sc(102)), toStaticZ(sc(94))]),
      tag: 'long_oak_feast_tables',
    }),
    Object.freeze({
      id: 'mezzanine_west_booth_zone',
      floor: 1,
      bounds: Object.freeze([toStaticX(sc(34)), toStaticZ(sc(36)), toStaticX(sc(52)), toStaticZ(sc(96))]),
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
    pivot: Object.freeze([toStaticX(PLAN_A), toStaticY(FLOOR1_TOP + 1), toStaticZ(MID_Z + sc(8))]),
    angleRad: 1.48,
    speed: 1.4,
  }),
  Object.freeze({
    node: BARLEY_SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toStaticX(sc(104.5)), toStaticY(sc(40)), toStaticZ(PLAN_D + sc(6.5))]),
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
        position: Object.freeze({ x: toStaticX(PLAN_A - sc(10)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PLAN_A - sc(2)), y: toStaticY(FLOOR1_TOP + sc(12)), z: toStaticZ(MID_Z) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PLAN_A - sc(12)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z) }),
      }),
    }),
    Object.freeze({
      id: 'taproom_bar_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(46)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(sc(56)) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(46)), y: toStaticY(FLOOR1_TOP + sc(10)), z: toStaticZ(sc(48)) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(46)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(sc(58)) }),
      }),
    }),
    Object.freeze({
      id: 'north_hearth_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(sc(42)) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP + sc(8)), z: toStaticZ(sc(28)) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(sc(44)) }),
      }),
    }),
    Object.freeze({
      id: 'mezzanine_cask_storage_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(48)), y: toStaticY(FLOOR2_TOP), z: toStaticZ(sc(68)) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(40)), y: toStaticY(FLOOR2_TOP + sc(8)), z: toStaticZ(sc(68)) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(50)), y: toStaticY(FLOOR2_TOP), z: toStaticZ(sc(68)) }),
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
      at: Object.freeze([toStaticX(PLAN_A), toStaticY(FLOOR1_TOP + sc(12)), toStaticZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'copper_brewery_taproom_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'taproom_bar_socket',
      at: Object.freeze([toStaticX(sc(46)), toStaticY(FLOOR1_TOP + sc(10)), toStaticZ(sc(48))]),
    }),
    Object.freeze({
      id: 'north_hearth_fire_light',
      kind: 'light',
      socket: 'north_hearth_socket',
      at: Object.freeze([toStaticX(MID_X), toStaticY(FLOOR1_TOP + sc(8)), toStaticZ(sc(24))]),
    }),
    Object.freeze({
      id: 'mezzanine_ale_cask_storage',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['ale', 'barley', 'meat', 'bread']),
      socket: 'mezzanine_cask_storage_socket',
      at: Object.freeze([toStaticX(sc(40)), toStaticY(FLOOR2_TOP + sc(8)), toStaticZ(sc(68))]),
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

function getQuantizedPainter(surface, hex) {
  const fn = getPainter(surface, hex);
  return (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = null) {
  const fn = getPainter(surface, hex);
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const quant = surface === 'ashlar' || surface === 'timber';
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const c = quant ? fn(x & ~1, y & ~1, z & ~1) : fn(x, y, z);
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
  const pMain = getPainter('ashlar', PAL.graniteMain);
  const pAcc = getPainter('ashlar', PAL.graniteAccent);
  const pWarm = getPainter('ashlar', PAL.graniteWarm);
  for (let y = ya; y <= yb; y += 1) {
    const course = Math.floor(y / 8);
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const block = Math.floor((x + z + (course & 1) * 6) / 13);
        const mod = (course + block) & 3;
        const fn = mod === 0 ? pAcc : (mod === 2 ? pWarm : pMain);
        g.set(x, y, z, fn(x & ~1, y & ~1, z & ~1));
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
  const rad = sc(4);
  const halfL = sc(5);
  fillBox(g, cx - sc(3), baseY, cz - sc(3), cx + sc(3), baseY + 1, cz + sc(3), 'ashlar', PAL.plinthMid);
  for (let l = -halfL; l <= halfL; l += 1) {
    const bulge = 1 - 0.14 * ((l / halfL) * (l / halfL));
    const r = rad * bulge;
    const isHoop = Math.abs(l) === sc(3) || Math.abs(l) === sc(1);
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
  fillBox(g, wx, wy, wz, wx + dx * 4, wy + 1, wz + dz * 4, 'metal', PAL.ironDark, MAT_METAL);
  const lx = wx + dx * 4;
  const lz = wz + dz * 4;
  fillBox(g, lx - 1, wy - 5, lz - 1, lx + 1, wy - 5, lz + 1, 'metal', PAL.ironTrim, MAT_METAL);
  fillBox(g, lx - 1, wy - 1, lz - 1, lx + 1, wy, lz + 1, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, lx - 1, wy - 4, lz - 1, lx + 1, wy - 2, lz + 1, 'metal', PAL.amberGlow, MAT_GLOW);
}

// Recessed amber tavern window on Z-facing wall (South +Z or North -Z)
function stampWindowZ(g, cx, y0, zWall, dirZ, halfW, h, glassSpecs, isFar) {
  const zOut = zWall + dirZ;
  const zIn = zWall - dirZ * (WALL_T - 1);
  fillBox(g, cx - halfW - 3, y0 - 2, zWall, cx + halfW + 3, y0 + h + 2, zOut + dirZ, 'ashlar', PAL.quoin);
  clearBox(g, cx - halfW, y0, Math.min(zIn, zOut + dirZ), cx + halfW, y0 + h - 1, Math.max(zIn, zOut + dirZ));
  fillBox(g, cx - halfW - 4, y0 - 3, zWall, cx + halfW + 4, y0 - 1, zOut + dirZ * 3, 'ashlar', PAL.quoinLight);
  fillBox(g, cx - halfW - 4, y0 + h + 1, zWall, cx + halfW + 4, y0 + h + 3, zOut + dirZ * 3, 'metal', PAL.copperRoof, MAT_METAL);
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
  fillBox(g, xWall, y0 - 2, cz - halfW - 3, xOut + dirX, y0 + h + 2, cz + halfW + 3, 'ashlar', PAL.quoin);
  clearBox(g, Math.min(xIn, xOut + dirX), y0, cz - halfW, Math.max(xIn, xOut + dirX), y0 + h - 1, cz + halfW);
  fillBox(g, xWall, y0 - 3, cz - halfW - 4, xOut + dirX * 3, y0 - 1, cz + halfW + 4, 'ashlar', PAL.quoinLight);
  fillBox(g, xWall, y0 + h + 1, cz - halfW - 4, xOut + dirX * 3, y0 + h + 3, cz + halfW + 4, 'metal', PAL.copperRoof, MAT_METAL);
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED HEAVY GRANITE PLINTH & CEREMONIAL +Z STEPS (y = 0..FLOOR1_TOP)
  // -------------------------------------------------------------------------
  fillBox(g, PLAN_A - 5, GRADE, PLAN_C - 5, PLAN_B + 5, 4, PLAN_D + 5, 'ashlar', PAL.plinthDark);
  fillBox(g, PLAN_A - 3, 5, PLAN_C - 3, PLAN_B + 3, FLOOR1_TOP, PLAN_D + 3, 'ashlar', PAL.plinthMid);
  // Interior dressed granite flagstone floor
  fillBox(g, PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR1_TOP, PLAN_D - WALL_T, 'ashlar', PAL.flagstone);

  // Front (+Z) ceremonial granite approach steps ascending from y = 0 to FLOOR1_TOP = 8
  fillBox(g, MID_X - sc(18), GRADE, PLAN_D + 1, MID_X + sc(18), 2, EXT_Z1, 'ashlar', PAL.plinthDark);
  fillBox(g, MID_X - sc(16), 3, PLAN_D + 1, MID_X + sc(16), 5, PLAN_D + sc(10), 'ashlar', PAL.quoin);
  fillBox(g, MID_X - sc(14), 6, PLAN_D + 1, MID_X + sc(14), FLOOR1_TOP, PLAN_D + sc(6), 'ashlar', PAL.quoinLight);
  // Flanking low granite cheek walls with copper capstones beside the steps
  for (const sx of [MID_X - sc(18), MID_X + sc(15)]) {
    fillBox(g, sx, GRADE, PLAN_D + 1, sx + 4, sc(11), PLAN_D + sc(12), 'ashlar', PAL.plinthTrim);
    fillBox(g, sx, sc(12), PLAN_D + 1, sx + 4, sc(13), PLAN_D + sc(12), 'metal', PAL.copper, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 2. TWO-STORY HOLLOW GRANITE SHELL, 2F MEZZANINE & 1:2 SWITCHBACK STAIR
  // -------------------------------------------------------------------------
  stampGraniteWall(g, PLAN_A, FLOOR1_TOP + 1, PLAN_C, PLAN_B, PLATE, PLAN_D);
  // Carve completely unobstructed interior volume
  clearBox(g, PLAN_A + WALL_T, FLOOR1_TOP + 1, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE - 1, PLAN_D - WALL_T);

  // 2F Oak-Plank Ringed Mezzanine Slab (y = FLOOR2_SLAB_Y0..FLOOR2_TOP)
  fillBox(g, PLAN_A + WALL_T, FLOOR2_SLAB_Y0, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_TOP, PLAN_D - WALL_T, 'timber', PAL.plank);
  // Heavy dark oak mezzanine support beams along underside
  for (let bz = PLAN_C + sc(10); bz <= PLAN_D - sc(10); bz += sc(14)) {
    fillBox(g, PLAN_A + WALL_T, FLOOR2_SLAB_Y0 - 2, bz, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, bz + 2, 'timber', PAL.timberDark);
  }

  // Carve double-height central alehall nave well
  const nwX0 = sc(56);
  const nwX1 = sc(102);
  const nwZ0 = sc(44);
  const nwZ1 = sc(90);
  clearBox(g, nwX0, FLOOR2_SLAB_Y0 - 2, nwZ0, nwX1, FLOOR2_TOP + 2, nwZ1);
  // Oak mezzanine balustrade posts & top handrail overlooking central nave
  fillBox(g, nwX0 - 2, FLOOR2_TOP + 8, nwZ0 - 2, nwX1 + 2, FLOOR2_TOP + 9, nwZ0 - 1, 'timber', PAL.timberDark);
  fillBox(g, nwX0 - 2, FLOOR2_TOP + 8, nwZ1 + 1, nwX1 + 2, FLOOR2_TOP + 9, nwZ1 + 2, 'timber', PAL.timberDark);
  fillBox(g, nwX0 - 2, FLOOR2_TOP + 8, nwZ0 - 2, nwX0 - 1, FLOOR2_TOP + 9, nwZ1 + 2, 'timber', PAL.timberDark);
  fillBox(g, nwX1 + 1, FLOOR2_TOP + 8, nwZ0 - 2, nwX1 + 2, FLOOR2_TOP + 9, nwZ1 + 2, 'timber', PAL.timberDark);
  for (let bx = nwX0 - 2; bx <= nwX1 + 2; bx += 10) {
    fillBox(g, bx, FLOOR2_TOP + 1, nwZ0 - 2, bx + 1, FLOOR2_TOP + 7, nwZ0 - 1, 'timber', PAL.oakWarm);
    fillBox(g, bx, FLOOR2_TOP + 1, nwZ1 + 1, bx + 1, FLOOR2_TOP + 7, nwZ1 + 2, 'timber', PAL.oakWarm);
  }
  for (let bz = nwZ0 - 2; bz <= nwZ1 + 2; bz += 10) {
    fillBox(g, nwX0 - 2, FLOOR2_TOP + 1, bz, nwX0 - 1, FLOOR2_TOP + 7, bz + 1, 'timber', PAL.oakWarm);
    fillBox(g, nwX1 + 1, FLOOR2_TOP + 1, bz, nwX1 + 2, FLOOR2_TOP + 7, bz + 1, 'timber', PAL.oakWarm);
  }

  // CARVE 2F STAIRWELL CUTOUT FIRST (East-North bay: x = 137..161, z = 36..109, exit z >= 110)
  const stX0 = sc(107); // 137
  const stMidX = sc(117); // 150
  const stX1 = sc(126); // 161
  const stZ0 = sc(28); // 36
  const stZ1 = sc(85); // 109
  clearBox(g, stX0, FLOOR2_SLAB_Y0 - 2, stZ0, stX1, FLOOR2_TOP + 36, stZ1);

  // Continuous 1:2 Switchback Oak Staircase (rise = 1 cell, run = 2 cells, FLOOR1_TOP=8 -> FLOOR2_TOP=59)
  // Flight 1: East strip, rises 26 cells (y = 9..34) going North (-Z) from z = 109 to z = 58
  const midLandY = FLOOR1_TOP + 26; // 34
  for (let s = 0; s < 26; s += 1) {
    const sy = FLOOR1_TOP + 1 + s; // 9..34
    const sz1 = stZ1 - s * 2;
    const sz0 = sz1 - 1;
    fillBox(g, stMidX, FLOOR1_TOP + 1, sz0, stX1, sy, sz1, 'timber', PAL.oak);
    fillBox(g, stMidX, sy, sz0, stX1, sy, sz1, 'timber', PAL.plank);
  }
  // Generous Mid-landing at y = 34 (z = 36..57), solidly grounded
  fillBox(g, stX0, FLOOR1_TOP + 1, stZ0, stX1, midLandY - 1, 57, 'ashlar', PAL.plinthMid);
  fillBox(g, stX0, midLandY, stZ0, stX1, midLandY, 57, 'timber', PAL.plank);

  // Flight 2: West strip, rises 25 cells (y = 35..59) going South (+Z) from z = 58 to z = 107
  for (let s = 0; s < 25; s += 1) {
    const sy = midLandY + 1 + s; // 35..59
    const sz0 = 58 + s * 2;
    const sz1 = sz0 + 1;
    fillBox(g, stX0, FLOOR1_TOP + 1, sz0, stMidX - 1, sy, sz1, 'timber', PAL.oak);
    fillBox(g, stX0, sy, sz0, stMidX - 1, sy, sz1, 'timber', PAL.plank);
  }
  // Top transition bridge at y = 59 (z = 108..109) linking cleanly to 2F floor at z >= 110
  fillBox(g, stX0, FLOOR1_TOP + 1, 108, stMidX - 1, FLOOR2_TOP - 1, 109, 'timber', PAL.oak);
  fillBox(g, stX0, FLOOR2_TOP, 108, stMidX - 1, FLOOR2_TOP, 109, 'timber', PAL.plank);

  // -------------------------------------------------------------------------
  // 3. INTERIOR 1F TAPROOM BAR, MASH TUNS & FEAST TABLES (wide clear aisles)
  // -------------------------------------------------------------------------
  fillBox(g, sc(34), FLOOR1_TOP + 1, sc(44), sc(54), FLOOR1_TOP + sc(10), sc(47), 'timber', PAL.oak);
  fillBox(g, sc(34), FLOOR1_TOP + sc(11), sc(43), sc(55), FLOOR1_TOP + sc(12), sc(48), 'metal', PAL.copper, MAT_METAL);
  for (const bx of [sc(39), sc(49)]) {
    fillBox(g, bx - sc(3), FLOOR1_TOP + 1, sc(31), bx + sc(3), FLOOR1_TOP + sc(16), sc(37), 'metal', PAL.copper, MAT_METAL);
    fillBox(g, bx - sc(3), FLOOR1_TOP + sc(6), sc(31), bx + sc(3), FLOOR1_TOP + sc(7), sc(37), 'metal', PAL.brass, MAT_METAL);
    fillBox(g, bx - sc(3), FLOOR1_TOP + sc(14), sc(31), bx + sc(3), FLOOR1_TOP + sc(15), sc(37), 'metal', PAL.brassLight, MAT_METAL);
  }
  for (const tx of [sc(64), sc(92)]) {
    fillBox(g, tx - sc(5), FLOOR1_TOP + 1, sc(66), tx - sc(3), FLOOR1_TOP + sc(8), sc(68), 'timber', PAL.timberDark);
    fillBox(g, tx - sc(5), FLOOR1_TOP + 1, sc(80), tx - sc(3), FLOOR1_TOP + sc(8), sc(82), 'timber', PAL.timberDark);
    fillBox(g, tx + sc(3), FLOOR1_TOP + 1, sc(66), tx + sc(5), FLOOR1_TOP + sc(8), sc(68), 'timber', PAL.timberDark);
    fillBox(g, tx + sc(3), FLOOR1_TOP + 1, sc(80), tx + sc(5), FLOOR1_TOP + sc(8), sc(82), 'timber', PAL.timberDark);
    fillBox(g, tx - sc(6), FLOOR1_TOP + sc(9), sc(64), tx + sc(6), FLOOR1_TOP + sc(10), sc(84), 'timber', PAL.oakWarm);
  }
  // 2F Mezzanine West oak cask storage rack
  fillBox(g, sc(34), FLOOR2_TOP + 1, sc(58), sc(40), FLOOR2_TOP + sc(12), sc(78), 'timber', PAL.timberDark);
  stampAleBarrel(g, sc(37), FLOOR2_TOP + 1, sc(64), true);
  stampAleBarrel(g, sc(37), FLOOR2_TOP + 1, sc(74), true);

  // -------------------------------------------------------------------------
  // 4. FOUR-SIDED ARCHITECTURAL RELIEF, PORTALS, WINDOWS & BANNERS
  // -------------------------------------------------------------------------
  // Exterior-only mid-belt granite & copper cornice
  fillBox(g, PLAN_A - 3, sc(44), PLAN_C - 3, PLAN_B + 3, sc(46), PLAN_C, 'ashlar', PAL.quoin);
  fillBox(g, PLAN_A - 3, sc(44), PLAN_D, PLAN_B + 3, sc(46), PLAN_D + 3, 'ashlar', PAL.quoin);
  fillBox(g, PLAN_A - 3, sc(44), PLAN_C - 3, PLAN_A, sc(46), PLAN_D + 3, 'ashlar', PAL.quoin);
  fillBox(g, PLAN_B, sc(44), PLAN_C - 3, PLAN_B + 3, sc(46), PLAN_D + 3, 'ashlar', PAL.quoin);
  fillBox(g, PLAN_A - 3, sc(47), PLAN_C - 3, PLAN_B + 3, sc(47) + 1, PLAN_C, 'metal', PAL.copper, MAT_METAL);
  fillBox(g, PLAN_A - 3, sc(47), PLAN_D, PLAN_B + 3, sc(47) + 1, PLAN_D + 3, 'metal', PAL.copper, MAT_METAL);
  fillBox(g, PLAN_A - 3, sc(47), PLAN_C - 3, PLAN_A, sc(47) + 1, PLAN_D + 3, 'metal', PAL.copper, MAT_METAL);
  fillBox(g, PLAN_B, sc(47), PLAN_C - 3, PLAN_B + 3, sc(47) + 1, PLAN_D + 3, 'metal', PAL.copper, MAT_METAL);

  fillBox(g, PLAN_A - 4, PLATE - 4, PLAN_C - 4, PLAN_B + 4, PLATE - 1, PLAN_D + 4, 'ashlar', PAL.quoinLight);
  fillBox(g, PLAN_A - 4, PLATE, PLAN_C - 4, PLAN_B + 4, PLATE, PLAN_D + 4, 'metal', PAL.verdigris, MAT_METAL);
  clearBox(g, PLAN_A + WALL_T, PLATE - 4, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE, PLAN_D - WALL_T);

  // ArchitecturalRelief: stepped bastion piers on all 4 facades
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);

  const pPierStone = getQuantizedPainter('ashlar', PAL.plinthMid);
  const pPierTrim = getQuantizedPainter('ashlar', PAL.quoinLight);
  const pUpperStone = getQuantizedPainter('ashlar', PAL.graniteAccent);
  const pCopperTrim = getPainter('metal', PAL.copper);

  for (const px of [PLAN_A + 5, sc(60), sc(100), PLAN_B - 5]) {
    for (const stamp of [frontStamp, rearStamp]) {
      steppedPier(stamp, { center: px, base: GRADE, spring: FLOOR2_TOP + 2, half: 3, stone: pPierStone, trim: pPierTrim });
      steppedPier(stamp, { center: px, base: FLOOR2_TOP + 3, spring: PLATE - 4, half: 2, stone: pUpperStone, trim: pCopperTrim });
    }
    for (const ry of [sc(28), sc(60)]) {
      fillBox(g, px - 4, ry, PLAN_D + 1, px + 4, ry + 1, PLAN_D + 4, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, px - 4, ry, PLAN_C - 4, px + 4, ry + 1, PLAN_C - 1, 'metal', PAL.ironDark, MAT_METAL);
    }
  }
  for (const pz of [PLAN_C + 5, MID_Z - sc(16), MID_Z + sc(16), PLAN_D - 5]) {
    for (const stamp of [leftStamp, rightStamp]) {
      steppedPier(stamp, { center: pz, base: GRADE, spring: FLOOR2_TOP + 2, half: 3, stone: pPierStone, trim: pPierTrim });
      steppedPier(stamp, { center: pz, base: FLOOR2_TOP + 3, spring: PLATE - 4, half: 2, stone: pUpperStone, trim: pCopperTrim });
    }
  }

  // --- SOUTH (+Z) MAIN ENTRANCE PORTAL & RELIEF EMBLEM ---
  const portalR = sc(12); // 15
  const portalSpring = sc(26); // 33
  clearBox(g, MID_X - portalR, FLOOR1_TOP + 1, PLAN_D - 6, MID_X + portalR, portalSpring, PLAN_D + 5);
  for (let dx = -portalR; dx <= portalR; dx += 1) {
    const arcY = Math.floor(Math.sqrt(Math.max(0, portalR * portalR - dx * dx)));
    clearBox(g, MID_X + dx, portalSpring, PLAN_D - 6, MID_X + dx, portalSpring + arcY, PLAN_D + 5);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: portalSpring,
    radius: portalR,
    thickness: 4,
    depth: 4,
    stone: getQuantizedPainter('ashlar', PAL.quoin),
    joint: getQuantizedPainter('ashlar', PAL.plinthMid),
    key: getPainter('metal', PAL.brassLight),
  });
  fillBox(g, MID_X - portalR - 4, FLOOR1_TOP + 1, PLAN_D, MID_X - portalR - 1, portalSpring, PLAN_D + 4, 'ashlar', PAL.quoin);
  fillBox(g, MID_X + portalR + 1, FLOOR1_TOP + 1, PLAN_D, MID_X + portalR + 4, portalSpring, PLAN_D + 4, 'ashlar', PAL.quoin);

  // Sculpted copper-hooped oak cask relief emblem crowning the +Z portal
  fillBox(g, MID_X - sc(11), sc(52), PLAN_D, MID_X + sc(11), sc(68), PLAN_D + 3, 'ashlar', PAL.plinthTrim);
  fillBox(g, MID_X - sc(8), sc(55), PLAN_D + 1, MID_X + sc(8), sc(65), PLAN_D + 5, 'timber', PAL.oakBarrel);
  for (const hx of [MID_X - sc(5), MID_X - 2, MID_X + 2, MID_X + sc(5)]) {
    fillBox(g, hx, sc(55), PLAN_D + 2, hx + 1, sc(65), PLAN_D + 6, 'metal', PAL.copper, MAT_METAL);
  }
  fillBox(g, MID_X - sc(12), sc(69), PLAN_D, MID_X + sc(12), sc(71), PLAN_D + 5, 'metal', PAL.copperRoof, MAT_METAL);

  for (const wx of [sc(45), sc(115)]) {
    stampWindowZ(g, wx, sc(17), PLAN_D, 1, sc(6), sc(18), glassSpecs, isFar);
    stampWindowZ(g, wx, sc(54), PLAN_D, 1, sc(6), sc(16), glassSpecs, isFar);
  }

  // Banner brackets on South piers
  for (const bx of [sc(60), sc(100)]) {
    fillBox(g, bx - 4, sc(76), PLAN_D, bx + 4, sc(77), PLAN_D + 5, 'metal', PAL.ironDark, MAT_METAL);
  }

  // Wall-mounted entrance lanterns flanking the +Z portal
  stampWallLantern(g, sc(60), sc(32), PLAN_D, 0, 1);
  stampWallLantern(g, sc(100), sc(32), PLAN_D, 0, 1);

  // Cantilevered forged-iron tavern sign bracket beside +Z portal
  fillBox(g, sc(103), sc(40), PLAN_D, sc(105), sc(42), PLAN_D + sc(9), 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, sc(103), sc(36), PLAN_D, sc(105), sc(40), PLAN_D + 4, 'metal', PAL.ironDark, MAT_METAL);

  // --- NORTH (-Z) WINDOWS & BANNER BRACKETS ---
  for (const wx of [sc(45), sc(115)]) {
    stampWindowZ(g, wx, sc(17), PLAN_C, -1, sc(6), sc(18), glassSpecs, isFar);
    stampWindowZ(g, wx, sc(54), PLAN_C, -1, sc(6), sc(16), glassSpecs, isFar);
  }
  for (const bx of [sc(60), sc(100)]) {
    fillBox(g, bx - 4, sc(76), PLAN_C - 5, bx + 4, sc(77), PLAN_C, 'metal', PAL.ironDark, MAT_METAL);
  }

  // --- WEST (-X) SIDE CASK PORTAL & WINDOWS ---
  const caskR = sc(8); // 10
  clearBox(g, PLAN_A - 4, FLOOR1_TOP + 1, MID_Z - caskR, PLAN_A + WALL_T + 2, portalSpring, MID_Z + caskR);
  for (let dz = -caskR; dz <= caskR; dz += 1) {
    const arcY = Math.floor(Math.sqrt(Math.max(0, caskR * caskR - dz * dz)));
    clearBox(g, PLAN_A - 4, portalSpring, MID_Z + dz, PLAN_A + WALL_T + 2, portalSpring + arcY, MID_Z + dz);
  }
  archRing(leftStamp, {
    center: MID_Z,
    spring: portalSpring,
    radius: caskR,
    thickness: 3,
    depth: 3,
    stone: getQuantizedPainter('ashlar', PAL.quoin),
    joint: getQuantizedPainter('ashlar', PAL.plinthMid),
    key: getPainter('metal', PAL.brass),
  });
  for (const wz of [sc(40), sc(96)]) {
    stampWindowX(g, PLAN_A, -1, sc(17), wz, sc(5), sc(16), glassSpecs, isFar);
    stampWindowX(g, PLAN_A, -1, sc(54), wz, sc(5), sc(16), glassSpecs, isFar);
  }
  stampWindowX(g, PLAN_A, -1, sc(54), MID_Z, sc(6), sc(16), glassSpecs, isFar);

  // --- EAST (+X) BREWERY WINDOWS ---
  for (const wz of [sc(40), sc(96)]) {
    stampWindowX(g, PLAN_B, 1, sc(17), wz, sc(5), sc(16), glassSpecs, isFar);
    stampWindowX(g, PLAN_B, 1, sc(54), wz, sc(5), sc(16), glassSpecs, isFar);
  }
  stampWindowX(g, PLAN_B, 1, sc(54), MID_Z, sc(6), sc(16), glassSpecs, isFar);

  // -------------------------------------------------------------------------
  // 5. WEST (-X) CASK UNLOADING PORCH, ROLL-RAMP & ALE BARRELS
  // -------------------------------------------------------------------------
  const rampSteps = sc(16); // 20
  for (let rx = 0; rx < rampSteps; rx += 1) {
    const ry = Math.max(1, FLOOR1_TOP - Math.floor((rx * FLOOR1_TOP) / rampSteps));
    fillBox(g, PLAN_A - 1 - rx, GRADE, MID_Z - sc(11), PLAN_A - 1 - rx, ry, MID_Z + sc(11), 'ashlar', PAL.quoin);
  }
  for (const pz of [MID_Z - sc(13), MID_Z + sc(13)]) {
    fillBox(g, EXT_X0, GRADE, pz - 3, EXT_X0 + 5, sc(8), pz + 3, 'ashlar', PAL.plinthDark);
    fillBox(g, EXT_X0 + 1, sc(8) + 1, pz - 1, EXT_X0 + 4, sc(41), pz + 1, 'timber', PAL.timberDark);
  }
  for (let step = 0; step < rampSteps; step += 1) {
    const cy = sc(46) - Math.floor(step * 0.42);
    fillBox(g, PLAN_A - 1 - step, cy, MID_Z - sc(15), PLAN_A - 1 - step, cy + 2, MID_Z + sc(15), 'metal', PAL.copperRoof, MAT_METAL);
  }
  fillBox(g, PLAN_A - 1, sc(45), MID_Z - sc(15), PLAN_A, sc(48), MID_Z + sc(15), 'metal', PAL.copperRoof, MAT_METAL);

  fillBox(g, sc(14), GRADE, MID_Z - sc(26), sc(25), 4, MID_Z - sc(15), 'ashlar', PAL.plinthDark);
  fillBox(g, sc(14), GRADE, MID_Z + sc(15), sc(25), 4, MID_Z + sc(26), 'ashlar', PAL.plinthDark);
  stampAleBarrel(g, sc(19), 5, MID_Z - sc(20), false);
  stampAleBarrel(g, sc(19), 5, MID_Z + sc(20), false);
  stampWallLantern(g, PLAN_A, sc(32), MID_Z + sc(13), -1, 0);

  // -------------------------------------------------------------------------
  // 6. EAST (+X) COPPER BREW-KETTLE VAT & CONDENSER ANNEX
  // -------------------------------------------------------------------------
  fillBox(g, PLAN_B, GRADE, MID_Z - sc(12), EXT_X1, sc(14), MID_Z + sc(12), 'ashlar', PAL.plinthDark);
  fillBox(g, PLAN_B + 1, sc(15), MID_Z - sc(11), EXT_X1 - 1, sc(17), MID_Z + sc(11), 'ashlar', PAL.quoin);
  const kcx = PLAN_B + sc(9);
  const kettleH = sc(24);
  const kettleTopR = sc(7);
  for (let dy = 0; dy <= kettleH; dy += 1) {
    const r = dy > sc(16) ? Math.max(4, kettleTopR - Math.floor((dy - sc(16)) * 0.65)) : kettleTopR;
    const isBand = dy === sc(5) || dy === sc(13);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          const x = kcx + dx;
          const y = sc(18) + dy;
          const z = MID_Z + dz;
          g.set(x, y, z, getPainter('metal', isBand ? PAL.brass : PAL.copper)(x, y, z), MAT_METAL);
        }
      }
    }
  }
  fillBox(g, EXT_X1 - 3, sc(7), MID_Z - 3, EXT_X1 - 1, sc(10), MID_Z + 3, 'metal', PAL.hearthGlow, MAT_GLOW);
  fillBox(g, kcx - 3, sc(42), MID_Z - 3, kcx + 3, sc(86), MID_Z + 3, 'metal', PAL.copper, MAT_METAL);
  fillBox(g, kcx - 4, sc(86), MID_Z - 4, kcx + 4, sc(89), MID_Z + 4, 'metal', PAL.brassLight, MAT_METAL);
  for (const by of [sc(54), sc(72)]) {
    fillBox(g, PLAN_B, by, MID_Z - 3, kcx - 3, by + 2, MID_Z + 3, 'metal', PAL.ironDark, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 7. SOLID RIBBED GRANITE & HAMMERED-COPPER BARREL-VAULTED ROOF
  // -------------------------------------------------------------------------
  const vaultHalfZ = Math.floor((PLAN_D - PLAN_C) * 0.5) + 5;
  const vaultH = sc(36); // 46
  for (let dy = 0; dy <= vaultH; dy += 1) {
    const t = dy / vaultH;
    const halfZ = Math.max(5, Math.round(vaultHalfZ * Math.cos(t * Math.PI * 0.485)));
    const y = PLATE + 1 + dy;
    const z0 = MID_Z - halfZ;
    const z1 = MID_Z + halfZ;
    const isRidge = dy >= vaultH - 4;
    for (let x = PLAN_A - 4; x <= PLAN_B + 4; x += 1) {
      const isRib = (x - PLAN_A) % sc(20) <= 4 || x <= PLAN_A + 2 || x >= PLAN_B - 2;
      const hex = isRidge
        ? PAL.verdigris
        : isRib
          ? PAL.quoin
          : dy % 6 === 0
            ? PAL.copperPatina
            : dy % 4 === 0
              ? PAL.copperAlt
              : PAL.copperRoof;
      const surf = isRib ? 'ashlar' : 'metal';
      const mat = isRib ? null : MAT_METAL;
      const thick = isRib ? 7 : 6;
      fillBox(g, x, y, z0, x, y, Math.min(z1, z0 + thick), surf, hex, mat);
      fillBox(g, x, y, Math.max(z0, z1 - thick), x, y, z1, surf, hex, mat);
      if ((x >= PLAN_A && x <= PLAN_A + 3) || (x >= PLAN_B - 3 && x <= PLAN_B)) {
        fillBox(g, x, y, z0 + 4, x, y, z1 - 4, 'ashlar', PAL.graniteMain);
      }
    }
  }
  fillBox(g, PLAN_A - 4, PLATE + vaultH, MID_Z - 5, PLAN_B + 4, PLATE + vaultH + 3, MID_Z + 5, 'metal', PAL.verdigris, MAT_METAL);
  for (let fx = PLAN_A + 5; fx <= PLAN_B - 5; fx += sc(20)) {
    fillBox(g, fx - 2, PLATE + vaultH + 4, MID_Z - 2, fx + 2, PLATE + vaultH + 7, MID_Z + 2, 'metal', PAL.brassLight, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 8. PROJECTING NORTH HEARTH & CONTINUOUS HOLLOW SMOKE FLUE
  // -------------------------------------------------------------------------
  const chimTop = sc(132); // 169
  fillBox(g, MID_X - sc(12), GRADE, EXT_Z0, MID_X + sc(12), sc(52), PLAN_C + 5, 'ashlar', PAL.quoin);
  fillBox(g, MID_X - sc(9), sc(52) + 1, EXT_Z0 + 3, MID_X + sc(9), sc(128), PLAN_C + 5, 'ashlar', PAL.graniteAccent);
  fillBox(g, MID_X - sc(11), sc(128), EXT_Z0, MID_X + sc(11), chimTop, PLAN_C + 6, 'ashlar', PAL.quoinLight);
  for (const cy of [sc(70), sc(92), sc(114), sc(126)]) {
    fillBox(g, MID_X - sc(10), cy, EXT_Z0 + 1, MID_X + sc(10), cy + 2, PLAN_C + 5, 'metal', PAL.ironDark, MAT_METAL);
  }
  clearBox(g, MID_X - sc(7), FLOOR1_TOP + 1, EXT_Z0 + 6, MID_X + sc(7), sc(24), PLAN_C + 6);
  fillBox(g, MID_X - sc(5), FLOOR1_TOP + 1, EXT_Z0 + 7, MID_X + sc(5), FLOOR1_TOP + 5, EXT_Z0 + 13, 'metal', PAL.hearthGlow, MAT_GLOW);
  clearBox(g, MID_X - 4, sc(18), EXT_Z0 + 6, MID_X + 4, chimTop, EXT_Z0 + 12);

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
      position: Object.freeze([mapper.toX(sc(60.5)), mapper.toY(sc(66)), mapper.toZ(PLAN_D + sc(4.2))]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(sc(7) * VS).toFixed(4), +(sc(18) * VS).toFixed(4)]),
      tint: PAL.crimsonBanner,
      pin: 'top',
      amplitude: 0.055,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(sc(100.5)), mapper.toY(sc(66)), mapper.toZ(PLAN_D + sc(4.2))]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(sc(7) * VS).toFixed(4), +(sc(18) * VS).toFixed(4)]),
      tint: PAL.goldBanner,
      pin: 'top',
      amplitude: 0.055,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(sc(60.5)), mapper.toY(sc(66)), mapper.toZ(PLAN_C - sc(3.6))]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(sc(7) * VS).toFixed(4), +(sc(18) * VS).toFixed(4)]),
      tint: PAL.crimsonBanner,
      pin: 'top',
      amplitude: 0.05,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(sc(100.5)), mapper.toY(sc(66)), mapper.toZ(PLAN_C - sc(3.6))]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(sc(7) * VS).toFixed(4), +(sc(18) * VS).toFixed(4)]),
      tint: PAL.crimsonBanner,
      pin: 'top',
      amplitude: 0.05,
      phase: 1.5,
    }),
  ]);

  // Child 1: `alehall_cask_hatch` (scaled S = 1.28)
  const gHatch = new VoxelCraftGrid(sc(6), sc(22), sc(16), { voxelSizeMeters: VS });
  fillBox(gHatch, 1, 0, 0, sc(3), sc(19), sc(13), 'timber', PAL.oak);
  for (const hy of [sc(3), sc(10), sc(16)]) {
    fillBox(gHatch, 0, hy, 0, sc(4), hy + 1, sc(13), 'metal', PAL.ironDark, MAT_METAL);
  }
  fillBox(gHatch, 0, sc(9), sc(10), sc(4), sc(11), sc(12), 'metal', PAL.brass, MAT_METAL);
  const hatchWorldPos = Object.freeze([
    mapper.toX(PLAN_A),
    mapper.toY(FLOOR1_TOP + 1),
    mapper.toZ(MID_Z + caskR),
  ]);
  const hatchChild = buildKineticChild(CASK_HATCH_NODE, gHatch, sc(2), 0, sc(14), hatchWorldPos, lodLevel);

  // Child 2: `alehall_barley_signboard` (scaled S = 1.28)
  const gSign = new VoxelCraftGrid(sc(6), sc(14), sc(14), { voxelSizeMeters: VS });
  fillBox(gSign, sc(2), sc(11), sc(3), sc(3), sc(13), sc(4), 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gSign, sc(2), sc(11), sc(9), sc(3), sc(13), sc(10), 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gSign, sc(2), sc(2), sc(1), sc(3), sc(10), sc(12), 'timber', PAL.oak);
  fillBox(gSign, 1, 1, 1, sc(4), 2, sc(12), 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gSign, 1, sc(10), 1, sc(4), sc(10) + 1, sc(12), 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gSign, 1, sc(4), sc(4), sc(4), sc(8), sc(9), 'metal', PAL.brass, MAT_METAL);
  fillBox(gSign, sc(2), 0, sc(6), sc(3), 1, sc(7), 'metal', PAL.amberGlow, MAT_GLOW);
  const signWorldPos = Object.freeze([
    mapper.toX(sc(104.5)),
    mapper.toY(sc(40)),
    mapper.toZ(PLAN_D + sc(6.5)),
  ]);
  const signChild = buildKineticChild(BARLEY_SIGN_NODE, gSign, sc(2.5), sc(13), sc(6.5), signWorldPos, lodLevel);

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.125,10.625,9.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.509,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.152,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.509,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.152,"z":0,"hx":2.3105,"hz":3.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.3305,"z":-1.6315,"hx":2.132,"hz":1.8935,"floorY":0,"ceiling":4.02},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.3305,"z":1.9135,"hx":2.132,"hz":1.6115,"floorY":0,"ceiling":4.02},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.152,"z":0,"hx":2.3105,"hz":3.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.3305,"z":0,"hx":2.132,"hz":3.525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-0.7657,0,-1.6315],[1.0513,0,-1.6315]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.3305,0,-0.4954],[2.3305,0,0.9466]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-0.7657,4.2,0],[1.0513,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.152,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.3305,0,-1.6315]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.3305,0,1.9135]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.152,4.2,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.3305,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.509,"z":0,"hx":1.9535,"hz":3.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":1.9735,"z":-1.9135,"hx":2.489,"hz":1.6115,"floorY":0,"ceiling":4.02},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":1.9735,"z":1.6315,"hx":2.489,"hz":1.8935,"floorY":0,"ceiling":4.02},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.509,"z":0,"hx":1.9535,"hz":3.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":1.9735,"z":0,"hx":2.489,"hz":3.525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.3369,0,-1.9135],[0.4801,0,-1.9135]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[1.9735,0,-0.9466],[1.9735,0,0.4954]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.3369,4.2,0],[0.4801,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.509,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[1.9735,0,-1.9135]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[1.9735,0,1.6315]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.509,4.2,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[1.9735,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
