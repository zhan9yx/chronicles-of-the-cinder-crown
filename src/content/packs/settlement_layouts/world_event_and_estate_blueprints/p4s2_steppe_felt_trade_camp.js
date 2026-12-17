/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4s2_steppe_felt_trade_camp.js
 * Phase 4 (Wave P4B03 Seat neon03) Complex Building Upgrade:
 * `c9_blp_steppe_felt_trade_camp` - Steppe Felt Trade Camp (草原毡帐贸营).
 *
 * Architectural & Engineering Guarantees:
 *  - Multi-yurt nomadic caravan trade compound grounded flush at y = 0 (`bufMinY === 0`, `groundOffsetY === 0`):
 *    tamped-earth & river-cobble plinth with +Z/-Z stepped approaches and stone hitching posts,
 *    4-facade timber-and-felt caravan trade stockade with geometric steppe frieze bands and windbreak glass windows,
 *    grand central domed Chief's felt yurt with open carved-timber lattice skylight crown (`toono`),
 *    circular woven rug, stone-ringed glowing hearth pit, tea & barter tables,
 *    twin East & West merchant side yurts (pelt/fur stall & saddle/tack hall),
 *    and carved river-stone horse-watering trough with WaterLayout v2 (`readWaterLayout` PASS).
 *  - Two separable movable child submeshes (`steppe_caravan_gate_bar` actuator,
 *    `steppe_crown_wind_spinner` rotate) with strictly local vertices around pivot (zero double offset),
 *    `position`/`pivot`/`rotation`/`isBone`, and `buf.name = buf.materialKey`.
 *  - Top-level lazy static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `waterLayout`,
 *    `atomicSpec`, `furnishingMeta`, `kineticParts`, `build`) passing `readAtomicSpec(entry)` without calling `build()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_blp_steppe_felt_trade_camp';

// Exact grid lattice & even-aligned architectural datums
const VS = 0.08; // 0.08m voxel scale (12.5 cells/m)
const GRID_W = 180; // 14.40m X
const GRID_H = 128; // 10.24m Y
const GRID_D = 148; // 11.84m Z

// Perimeter caravan trade compound envelope (even-aligned for clean LOD1 downsampling)
const PLAN_A = 16;
const PLAN_B = 164;
const PLAN_C = 20;
const PLAN_D = 128;
const MID_X = 90;
const MID_Z = 74;
const WALL_T = 4;

// Outer complex footprint extremes (strictly occupied by plinth & steps -> exact tight bbox)
// X spans 6..174 (center = 90.5), Z spans 6..142 (center = 74.5), Y spans 0..113
const EXT_X0 = 6;
const EXT_X1 = 174;
const EXT_Z0 = 6;
const EXT_Z1 = 142;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 90.5
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 74.5

// Vertical levels (all even-aligned, bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = 6; // 0.48m tamped-earth & cobble compound deck
const PLATE = 52; // 4.16m perimeter trade pavilion eave plate (3.68m clear height)

// Horse-watering stone trough cavity in South-East court (strictly inside compound)
const TROUGH_X0 = 122;
const TROUGH_X1 = 144;
const TROUGH_Z0 = 104;
const TROUGH_Z1 = 116;

// Material keys
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

// Named kinetic child nodes
const GATE_BAR_NODE = 'steppe_caravan_gate_bar';
const CROWN_SPINNER_NODE = 'steppe_crown_wind_spinner';

// Static coordinate helpers aligned with exact occupied bbox center
const toStaticX = (gx) => +((gx - STATIC_CX) * VS).toFixed(4);
const toStaticY = (gy) => +(gy * VS).toFixed(4);
const toStaticZ = (gz) => +((gz - STATIC_CZ) * VS).toFixed(4);

// Palette hex constants (distinctColorCount >> 6, zero colorHex=0)
const PAL = Object.freeze({
  plinthEarth: 0x7c7161,
  riverStone: 0x9b9282,
  stoneDark: 0x6b6458,
  feltCream: 0xefe5d2,
  feltWarm: 0xdccdb3,
  feltBrown: 0x8b6745,
  crimson: 0xa82e34,
  turquoise: 0x388b8c,
  saffron: 0xdca436,
  rugRed: 0x9e322c,
  rugBlue: 0x2e5d76,
  timberDark: 0x563922,
  timberLight: 0x865d3a,
  peltTan: 0xc29258,
  peltDark: 0x6d4227,
  iron: 0x343940,
  bronze: 0xa27c3d,
  emberGlow: 0xff7b29,
  lampGlow: 0xffd572,
  windbreakGlass: 0xc6dde2,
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

const STORY1_M = +((PLATE - FLOOR1_TOP) * VS).toFixed(4); // 3.68m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(24 * VS).toFixed(4), // 1.92m
    height: +(34 * VS).toFixed(4), // 2.72m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: 24,
    heightCells: 34,
  }),
  footprintMeters: Object.freeze([
    +((EXT_X1 - EXT_X0 + 1) * VS).toFixed(4),
    +((EXT_Z1 - EXT_Z0 + 1) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_chief_yurt_council_hall',
      name: '主毡帐圆形议事与茶酒交易大厅',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: +((104 - FLOOR1_TOP) * VS).toFixed(4),
      kind: 'steppe_chief_yurt',
    }),
    Object.freeze({
      id: 'west_pelt_and_fur_yurt',
      name: '西翼毛皮毡货库房毡帐',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: +((78 - FLOOR1_TOP) * VS).toFixed(4),
      kind: 'pelt_trade_yurt',
    }),
    Object.freeze({
      id: 'east_saddle_and_caravan_yurt',
      name: '东翼马鞍皮具与商队补给毡帐',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: +((78 - FLOOR1_TOP) * VS).toFixed(4),
      kind: 'saddle_trade_yurt',
    }),
    Object.freeze({
      id: 'caravan_courtyard_and_stalls',
      name: '商队围廊交易庭院与饮马石槽',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'caravan_trade_court',
    }),
  ]),
});

// WaterLayout v2 for the river-stone caravan horse-watering trough
function createWaterLayout(toX, toZ) {
  const px0 = toX(TROUGH_X0 + 2);
  const px1 = toX(TROUGH_X1 - 1);
  const pz0 = toZ(TROUGH_Z0 + 2);
  const pz1 = toZ(TROUGH_Z1 - 1);
  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'caravan_horse_watering_trough',
        outlineXZ: Object.freeze([
          Object.freeze([px0, pz0]),
          Object.freeze([px0, pz1]),
          Object.freeze([px1, pz1]),
          Object.freeze([px1, pz0]),
        ]),
        bottomY: toStaticY(FLOOR1_TOP + 2), // 0.64m
        levelY: toStaticY(FLOOR1_TOP + 5), // 0.88m
        rimY: toStaticY(FLOOR1_TOP + 7), // 1.04m
        waveM: 0.015,
      }),
    ]),
    flows: Object.freeze([]),
  });
}

export const waterLayout = createWaterLayout(toStaticX, toStaticZ);

// Top-level lazy static kineticParts (pivots re-synced in build() to tight bbox)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: GATE_BAR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toStaticX(96), toStaticY(17), toStaticZ(PLAN_D + 3)]),
    angleRad: 1.25,
    speed: 1.2,
  }),
  Object.freeze({
    node: CROWN_SPINNER_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(112), toStaticZ(MID_Z + 0.5)]),
    speed: 0.75,
  }),
]);

// Top-level lazy static furnishingMeta (strictly aligned with atomicSpec sockets)
export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'caravan_chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'caravan_gate_bar_socket',
      part: GATE_BAR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(104), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(103), y: toStaticY(17), z: toStaticZ(PLAN_D + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(104), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D + 10) }) }),
    }),
    Object.freeze({
      id: 'chief_yurt_barter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X - 12), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X - 16), y: toStaticY(FLOOR1_TOP + 8), z: toStaticZ(MID_Z + 12) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X - 10), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z + 14) }) }),
    }),
    Object.freeze({
      id: 'caravan_cargo_storage_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(48), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(38), y: toStaticY(FLOOR1_TOP + 7), z: toStaticZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(52), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'yurt_hearth_light_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP + 4), z: toStaticZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z + 12) }) }),
    }),
    Object.freeze({
      id: 'horse_trough_water_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(133), y: toStaticY(FLOOR1_TOP), z: toStaticZ(100) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(133), y: toStaticY(FLOOR1_TOP + 6), z: toStaticZ(110) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(133), y: toStaticY(FLOOR1_TOP), z: toStaticZ(98) }) }),
    }),
  ]),
});

// Top-level lazy static atomicSpec v1 (passes readAtomicSpec without calling build())
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'caravan_gate_actuator',
      kind: 'station',
      domain: 'trade',
      node: GATE_BAR_NODE,
      socket: 'caravan_gate_bar_socket',
      at: Object.freeze([toStaticX(103), toStaticY(17), toStaticZ(PLAN_D + 3)]),
    }),
    Object.freeze({
      id: 'chief_yurt_barter_station',
      kind: 'station',
      domain: 'trade',
      socket: 'chief_yurt_barter_socket',
      at: Object.freeze([toStaticX(MID_X - 16), toStaticY(FLOOR1_TOP + 8), toStaticZ(MID_Z + 12)]),
    }),
    Object.freeze({
      id: 'caravan_cargo_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['pelt', 'saddle', 'spice', 'supply']),
      socket: 'caravan_cargo_storage_socket',
      at: Object.freeze([toStaticX(38), toStaticY(FLOOR1_TOP + 7), toStaticZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'yurt_hearth_light',
      kind: 'light',
      socket: 'yurt_hearth_light_socket',
      at: Object.freeze([toStaticX(MID_X), toStaticY(FLOOR1_TOP + 4), toStaticZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'horse_trough_water_station',
      kind: 'station',
      domain: 'water',
      socket: 'horse_trough_water_socket',
      at: Object.freeze([toStaticX(133), toStaticY(FLOOR1_TOP + 6), toStaticZ(110)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'steppe_felt_trade_camp',
  name: '草原毡帐贸营',
  nameEn: 'Steppe Felt Trade Camp',
  category: 'complex',
  stories: 1,
  floors: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: 0,
  groundOffsetY: 0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  facadePlan,
  interiorMeta,
  waterLayout,
  palette: PAL,
});

// Helper: clamp & fill box with immediate color function or integer hex
function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const isFn = typeof colorOrFn === 'function';
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const hex = isFn ? colorOrFn(x, y, z) : colorOrFn;
        if (mat) g.set(x, y, z, hex, mat);
        else g.set(x, y, z, hex);
      }
    }
  }
}

// Helper: bronze camp oil lantern with >= 2x2x2 emissive_glow core seated flush against wall/post
function placeCampLantern(g, x, y, z, ironFn, bronzeFn, glowHex) {
  fillBox(g, x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, ironFn, MAT_METAL);
  fillBox(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, glowHex, MAT_GLOW);
  fillBox(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, bronzeFn, MAT_METAL);
}

// Helper: recessed timber-framed windbreak trade window along Z-wall
function carveTradeWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, timberFn, crimsonFn, saffronFn, glassSpecs, isLod1 } = opts;
  const zIn0 = dirZ > 0 ? zWall - WALL_T - 1 : zWall - 1;
  const zIn1 = dirZ > 0 ? zWall + 1 : zWall + WALL_T + 1;
  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  // Carved timber frame with crimson lintel & saffron sill trim
  fillBox(g, wx - halfW - 2, wy - 2, zWall, wx + halfW + 2, wy - 1, zWall + dirZ * 2, timberFn);
  fillBox(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height, zWall + dirZ, timberFn);
  fillBox(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height, zWall + dirZ, timberFn);
  fillBox(g, wx - halfW - 2, wy + height + 1, zWall, wx + halfW + 2, wy + height + 2, zWall + dirZ * 2, crimsonFn);
  fillBox(g, wx - halfW - 1, wy + height + 3, zWall, wx + halfW + 1, wy + height + 3, zWall + dirZ * 2, saffronFn);

  if (!isLod1) {
    fillBox(g, wx, wy, zWall, wx, wy + height, zWall, timberFn);
    fillBox(g, wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zWall, timberFn);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5,
    cellZ: zWall - dirZ * 1.2,
    wCells: Math.max(2, halfW * 2 - 1),
    hCells: Math.max(2, height - 1),
    rot: [0, dirZ > 0 ? 0 : +Math.PI.toFixed(6), 0],
    tint: PAL.windbreakGlass,
  });
}

// Helper: recessed timber-framed windbreak trade window along X-wall
function carveTradeWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, timberFn, crimsonFn, saffronFn, glassSpecs, isLod1 } = opts;
  const xIn0 = dirX > 0 ? xWall - WALL_T - 1 : xWall - 1;
  const xIn1 = dirX > 0 ? xWall + 1 : xWall + WALL_T + 1;
  g.clearBox(xIn0, wy, wz - halfD, xIn1, wy + height, wz + halfD);

  fillBox(g, xWall, wy - 2, wz - halfD - 2, xWall + dirX * 2, wy - 1, wz + halfD + 2, timberFn);
  fillBox(g, xWall, wy, wz - halfD - 2, xWall + dirX, wy + height, wz - halfD - 1, timberFn);
  fillBox(g, xWall, wy, wz + halfD + 1, xWall + dirX, wy + height, wz + halfD + 2, timberFn);
  fillBox(g, xWall, wy + height + 1, wz - halfD - 2, xWall + dirX * 2, wy + height + 2, wz + halfD + 2, crimsonFn);
  fillBox(g, xWall, wy + height + 3, wz - halfD - 1, xWall + dirX * 2, wy + height + 3, wz + halfD + 1, saffronFn);

  if (!isLod1) {
    fillBox(g, xWall, wy, wz, xWall, wy + height, wz, timberFn);
    fillBox(g, xWall, wy + Math.floor(height * 0.5), wz - halfD, xWall, wy + Math.floor(height * 0.5), wz + halfD, timberFn);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.2,
    cellY: wy + height * 0.5,
    cellZ: wz + 0.5,
    wCells: Math.max(2, halfD * 2 - 1),
    hCells: Math.max(2, height - 1),
    rot: [0, dirX > 0 ? +(Math.PI * 0.5).toFixed(6) : -(Math.PI * 0.5).toFixed(6), 0],
    tint: PAL.windbreakGlass,
  });
}

// Helper: solid conical-domed nomadic felt yurt with geometric bands & open lattice skylight crown
function buildFeltYurt(g, cx, cz, radius, wallH, domeH, fns, hasTopFinialMast = false) {
  const baseY = FLOOR1_TOP + 1;
  const eaveY = baseY + wallH;
  const topY = eaveY + domeH;

  // Stone ring skirt + cylindrical thick felt wall (3 cells thick for solid LOD1 stability)
  for (let x = cx - radius - 1; x <= cx + radius + 1; x += 1) {
    const dx = x - cx;
    for (let z = cz - radius - 1; z <= cz + radius + 1; z += 1) {
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      if (r >= radius - 2.6 && r <= radius + 0.5) {
        for (let y = baseY; y <= eaveY; y += 1) {
          const ang = Math.atan2(dz, dx);
          const zig = Math.abs(((Math.round(ang * 10) + y) & 3) - 1);
          let colFn = fns.feltCream;
          if (y <= baseY + 2) colFn = fns.feltBrown;
          else if (y === eaveY - 4 || y === eaveY - 3) colFn = zig === 0 ? fns.turquoise : fns.crimson;
          else if (y === eaveY - 2) colFn = fns.saffron;
          else if (y === eaveY) colFn = fns.timberDark;
          g.set(x, y, z, colFn(x, y, z));
        }
      }
    }
  }

  // Thick solid conical-domed felt roof (3 cells radial shell thickness -> zero gaps!)
  const crownR = Math.max(5, Math.round(radius * 0.24));
  for (let y = eaveY + 1; y <= topY; y += 1) {
    const t = (y - eaveY) / domeH;
    const rad = Math.max(crownR, Math.round(radius * Math.pow(1 - t * 0.78, 0.86)));
    const inner = Math.max(crownR - 1, rad - 3.2);
    for (let x = cx - rad - 1; x <= cx + rad + 1; x += 1) {
      const dx = x - cx;
      for (let z = cz - rad - 1; z <= cz + rad + 1; z += 1) {
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > rad + 0.5 || r < inner) continue;
        const isBand = (y === eaveY + 2 || y === eaveY + 3 || y === topY - 1);
        const colFn = isBand ? fns.crimson : (y % 6 === 0 ? fns.feltWarm : fns.feltCream);
        g.set(x, y, z, colFn(x, y, z));
      }
    }
  }

  // Carved timber lattice smoke-hole crown ring (`toono`, open to sky!)
  for (let x = cx - crownR - 2; x <= cx + crownR + 2; x += 1) {
    const dx = x - cx;
    for (let z = cz - crownR - 2; z <= cz + crownR + 2; z += 1) {
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      if (r >= crownR - 1.2 && r <= crownR + 1.5) {
        fillBox(g, x, topY, z, x, topY + 4, z, fns.timberDark);
        g.set(x, topY + 5, z, fns.saffron(x, topY + 5, z));
      }
    }
  }
  // Crossed arched wooden crown ribs spanning the skylight opening
  fillBox(g, cx - crownR, topY + 4, cz - 1, cx + crownR, topY + 5, cz + 1, fns.timberLight);
  fillBox(g, cx - 1, topY + 4, cz - crownR, cx + 1, topY + 5, cz + crownR, fns.timberLight);
  // Central bronze finial mast supporting the kinetic wind-spinner on Chief's Yurt
  if (hasTopFinialMast) {
    fillBox(g, cx - 1, topY + 6, cz - 1, cx + 1, topY + 9, cz + 1, fns.bronze, MAT_METAL);
  }
}

// Compute exact non-empty tight bounding box center of a VoxelCraftGrid
function computeTightMapper(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const strideY = g.dimX * g.dimZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const zOff = yOff + z * g.dimX;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[zOff + x] !== 0) {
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
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx,
    cz,
    toX: (gx) => +((gx - cx) * VS).toFixed(4),
    toY: (gy) => +(gy * VS).toFixed(4),
    toZ: (gz) => +((gz - cz) * VS).toFixed(4),
  };
}

// Build a separable kinetic child submesh whose vertices are strictly LOCAL around (0,0,0)
// and whose world placement is given solely by `position`/`pivot` (ZERO double offset!).
function buildLocalKineticChild(name, subGrid, worldPivot, lodLevel) {
  const subHandle = buildCraftAssetHandle(name, subGrid, {
    lodLevel,
    pivotOrigin: 'center',
  });
  const rawBufs = subHandle.object3D?.buffers ?? [];
  let bMinX = Infinity;
  let bMaxX = -Infinity;
  let bMinY = Infinity;
  let bMaxY = -Infinity;
  let bMinZ = Infinity;
  let bMaxZ = -Infinity;
  for (const buf of rawBufs) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < bMinX) bMinX = pos[i];
      if (pos[i] > bMaxX) bMaxX = pos[i];
      if (pos[i + 1] < bMinY) bMinY = pos[i + 1];
      if (pos[i + 1] > bMaxY) bMaxY = pos[i + 1];
      if (pos[i + 2] < bMinZ) bMinZ = pos[i + 2];
      if (pos[i + 2] > bMaxZ) bMaxZ = pos[i + 2];
    }
  }
  const midX = Number.isFinite(bMinX) ? (bMinX + bMaxX) * 0.5 : 0;
  const midY = Number.isFinite(bMinY) ? (bMinY + bMaxY) * 0.5 : 0;
  const midZ = Number.isFinite(bMinZ) ? (bMinZ + bMaxZ) * 0.5 : 0;

  const localBufs = rawBufs.map((buf) => {
    const src = buf.positions;
    const centered = new Float32Array(src.length);
    for (let i = 0; i < src.length; i += 3) {
      centered[i] = +(src[i] - midX).toFixed(5);
      centered[i + 1] = +(src[i + 1] - midY).toFixed(5);
      centered[i + 2] = +(src[i + 2] - midZ).toFixed(5);
    }
    return {
      ...buf,
      name: buf.materialKey || 'default',
      positions: centered,
    };
  });

  const px = worldPivot[0];
  const py = worldPivot[1];
  const pz = worldPivot[2];
  return {
    isGroup: true,
    isBone: true,
    type: 'Group',
    name,
    position: { x: px, y: py, z: pz },
    pivot: { x: px, y: py, z: pz },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers: localBufs,
    children: [],
    userData: {
      kineticNode: name,
      pivotLocal: worldPivot,
    },
  };
}

function sculptCamp(g, glassSpecs, isLod1) {
  const fns = {
    plinthEarth: paint('ashlar', PAL.plinthEarth),
    riverStone: paint('ashlar', PAL.riverStone),
    stoneDark: paint('ashlar', PAL.stoneDark),
    feltCream: paint('plaster', PAL.feltCream),
    feltWarm: paint('plaster', PAL.feltWarm),
    feltBrown: paint('plaster', PAL.feltBrown),
    crimson: paint('plaster', PAL.crimson),
    turquoise: paint('plaster', PAL.turquoise),
    saffron: paint('plaster', PAL.saffron),
    rugRed: paint('plaster', PAL.rugRed),
    rugBlue: paint('plaster', PAL.rugBlue),
    timberDark: paint('timber', PAL.timberDark),
    timberLight: paint('timber', PAL.timberLight),
    peltTan: paint('plaster', PAL.peltTan),
    peltDark: paint('plaster', PAL.peltDark),
    iron: paint('metal', PAL.iron),
    bronze: paint('metal', PAL.bronze),
  };

  // =========================================================================
  // 1. GROUNDED TAMPED-EARTH & RIVER-COBBLE COMPOUND PLINTH (y = 0..6)
  // =========================================================================
  fillBox(g, EXT_X0, 0, 14, EXT_X1, FLOOR1_TOP - 1, 134, fns.plinthEarth);
  fillBox(g, EXT_X0 + 1, FLOOR1_TOP, 15, EXT_X1 - 1, FLOOR1_TOP, 133, fns.riverStone);
  // River-stone perimeter curb
  fillBox(g, EXT_X0, FLOOR1_TOP, 14, EXT_X1, FLOOR1_TOP, 15, fns.stoneDark);
  fillBox(g, EXT_X0, FLOOR1_TOP, 133, EXT_X1, FLOOR1_TOP, 134, fns.stoneDark);
  fillBox(g, EXT_X0, FLOOR1_TOP, 14, EXT_X0 + 1, FLOOR1_TOP, 134, fns.stoneDark);
  fillBox(g, EXT_X1 - 1, FLOOR1_TOP, 14, EXT_X1, FLOOR1_TOP, 134, fns.stoneDark);

  // Broad +Z & -Z stepped caravan entry ramps (grounding EXT_Z0 = 6 and EXT_Z1 = 142!)
  fillBox(g, 74, 0, 135, 106, 5, 137, fns.riverStone);
  fillBox(g, 74, 0, 138, 106, 3, 140, fns.riverStone);
  fillBox(g, 74, 0, 141, 106, 1, 142, fns.riverStone);
  fillBox(g, 70, 0, 135, 73, 7, 142, fns.stoneDark);
  fillBox(g, 107, 0, 135, 110, 7, 142, fns.stoneDark);

  fillBox(g, 76, 0, 11, 104, 5, 13, fns.riverStone);
  fillBox(g, 76, 0, 8, 104, 3, 10, fns.riverStone);
  fillBox(g, 76, 0, 6, 104, 1, 7, fns.riverStone);
  fillBox(g, 72, 0, 6, 75, 7, 13, fns.stoneDark);
  fillBox(g, 105, 0, 6, 108, 7, 13, fns.stoneDark);

  // Grounded River-Stone Hitching Posts (系马石桩) with Bronze Tie-Rings flanking +Z approach
  for (const hx of [58, 122]) {
    fillBox(g, hx - 2, 0, 135, hx + 2, FLOOR1_TOP + 10, 139, fns.stoneDark);
    fillBox(g, hx - 1, FLOOR1_TOP + 11, 136, hx + 1, FLOOR1_TOP + 13, 138, fns.bronze, MAT_METAL);
  }

  // =========================================================================
  // 2. 4-FACADE PERIMETER CARAVAN TRADE ENCLOSURE WALLS & TIMBER EAVES
  // =========================================================================
  // Perimeter walls (thickness 4, y = 7..PLATE)
  fillBox(g, PLAN_A, FLOOR1_TOP + 1, PLAN_D - WALL_T + 1, PLAN_B, PLATE, PLAN_D, fns.feltWarm);
  fillBox(g, PLAN_A, FLOOR1_TOP + 1, PLAN_C, PLAN_B, PLATE, PLAN_C + WALL_T - 1, fns.feltWarm);
  fillBox(g, PLAN_A, FLOOR1_TOP + 1, PLAN_C, PLAN_A + WALL_T - 1, PLATE, PLAN_D, fns.feltWarm);
  fillBox(g, PLAN_B - WALL_T + 1, FLOOR1_TOP + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, fns.feltWarm);

  // Geometric steppe crimson, turquoise & saffron painted frieze bands on all 4 facades
  for (const [y0, y1, fn] of [
    [FLOOR1_TOP + 1, FLOOR1_TOP + 4, fns.stoneDark],
    [38, 40, fns.crimson],
    [41, 42, fns.turquoise],
    [43, 43, fns.saffron],
  ]) {
    fillBox(g, PLAN_A - 1, y0, PLAN_D, PLAN_B + 1, y1, PLAN_D + 1, fn);
    fillBox(g, PLAN_A - 1, y0, PLAN_C - 1, PLAN_B + 1, y1, PLAN_C, fn);
    fillBox(g, PLAN_A - 1, y0, PLAN_C - 1, PLAN_A, y1, PLAN_D + 1, fn);
    fillBox(g, PLAN_B, y0, PLAN_C - 1, PLAN_B + 1, y1, PLAN_D + 1, fn);
  }
  // Projecting dark-timber perimeter eaves & roof coping along all 4 walls (y = PLATE-2..PLATE+2)
  fillBox(g, PLAN_A - 3, PLATE - 2, PLAN_D - WALL_T - 1, PLAN_B + 3, PLATE + 1, PLAN_D + 3, fns.timberDark);
  fillBox(g, PLAN_A - 3, PLATE - 2, PLAN_C - 3, PLAN_B + 3, PLATE + 1, PLAN_C + WALL_T + 1, fns.timberDark);
  fillBox(g, PLAN_A - 3, PLATE - 2, PLAN_C - 3, PLAN_A + WALL_T + 1, PLATE + 1, PLAN_D + 3, fns.timberDark);
  fillBox(g, PLAN_B - WALL_T - 1, PLATE - 2, PLAN_C - 3, PLAN_B + 3, PLATE + 1, PLAN_D + 3, fns.timberDark);
  fillBox(g, PLAN_A - 2, PLATE + 2, PLAN_D - 1, PLAN_B + 2, PLATE + 2, PLAN_D + 2, fns.saffron);
  fillBox(g, PLAN_A - 2, PLATE + 2, PLAN_C - 2, PLAN_B + 2, PLATE + 2, PLAN_C + 1, fns.saffron);
  fillBox(g, PLAN_A - 2, PLATE + 2, PLAN_C - 2, PLAN_A + 1, PLATE + 2, PLAN_D + 2, fns.saffron);
  fillBox(g, PLAN_B - 1, PLATE + 2, PLAN_C - 2, PLAN_B + 2, PLATE + 2, PLAN_D + 2, fns.saffron);

  // Heavy Timber Corner & Bay Buttress Piers along all 4 perimeter facades
  for (const px of [PLAN_A, 50, 74, 106, 130, PLAN_B]) {
    fillBox(g, px - 2, FLOOR1_TOP + 1, PLAN_D - 1, px + 2, PLATE + 2, PLAN_D + 3, fns.timberDark);
    fillBox(g, px - 2, FLOOR1_TOP + 1, PLAN_C - 3, px + 2, PLATE + 2, PLAN_C + 1, fns.timberDark);
  }
  for (const pz of [PLAN_C, 54, 94, PLAN_D]) {
    fillBox(g, PLAN_A - 3, FLOOR1_TOP + 1, pz - 2, PLAN_A + 1, PLATE + 2, pz + 2, fns.timberDark);
    fillBox(g, PLAN_B - 1, FLOOR1_TOP + 1, pz - 2, PLAN_B + 3, PLATE + 2, pz + 2, fns.timberDark);
  }

  // =========================================================================
  // 3. GRAND +Z CARAVAN GATE ARCHWAY & -Z REAR POSTERN GATE
  // =========================================================================
  // +Z Main Caravan Gate Archway (x = 78..102, y = 7..40, clear width 2.00m, height 2.72m)
  g.clearBox(78, FLOOR1_TOP + 1, PLAN_D - WALL_T - 2, 102, 36, PLAN_D + 4);
  for (let x = 78; x <= 102; x += 1) {
    const dx = Math.abs(x - MID_X);
    const archY = 36 + Math.round(Math.sqrt(Math.max(0, 144 - dx * dx)) * 0.4);
    g.clearBox(x, 36, PLAN_D - WALL_T - 2, x, archY, PLAN_D + 4);
  }
  // Carved crimson & saffron stepped nomad gatehouse arch gable over +Z entrance
  fillBox(g, 74, 43, PLAN_D - 1, 106, 56, PLAN_D + 4, fns.timberDark);
  fillBox(g, 76, 45, PLAN_D + 4, 104, 54, PLAN_D + 4, fns.crimson);
  fillBox(g, 82, 47, PLAN_D + 5, 98, 52, PLAN_D + 5, fns.saffron);
  fillBox(g, 86, 48, PLAN_D + 5, 94, 51, PLAN_D + 5, fns.turquoise);
  // Gable roof cap over gatehouse
  for (let s = 0; s < 5; s += 1) {
    fillBox(g, 72 + s * 3, 57 + s, PLAN_D - 2, 108 - s * 3, 57 + s, PLAN_D + 5, fns.timberLight);
  }
  // Pivot bracket for kinetic caravan gate boom bar on East gate pier (x = 103, y = 14..20, z = PLAN_D+2..3)
  fillBox(g, 102, 14, PLAN_D + 1, 105, 20, PLAN_D + 3, fns.iron, MAT_METAL);

  // -Z Rear Caravan Postern Gate (x = 80..100, y = 7..36)
  g.clearBox(80, FLOOR1_TOP + 1, PLAN_C - 4, 100, 34, PLAN_C + WALL_T + 2);
  for (let x = 80; x <= 100; x += 1) {
    const dx = Math.abs(x - MID_X);
    const archY = 34 + Math.round(Math.sqrt(Math.max(0, 100 - dx * dx)) * 0.35);
    g.clearBox(x, 34, PLAN_C - 4, x, archY, PLAN_C + WALL_T + 2);
  }
  fillBox(g, 76, 40, PLAN_C - 4, 104, 46, PLAN_C + 1, fns.crimson);
  fillBox(g, 82, 41, PLAN_C - 5, 98, 45, PLAN_C - 4, fns.saffron);

  // =========================================================================
  // 4. GRAND CENTRAL DOMED CHIEF'S FELT YURT (cx=90, cz=74, r=28, y=7..113)
  // =========================================================================
  buildFeltYurt(g, MID_X, MID_Z, 28, 42, 48, fns, true);

  // Wide arched timber portals on +Z and -Z of Central Chief's Yurt (clear >= 2.24m!)
  g.clearBox(MID_X - 10, FLOOR1_TOP + 1, MID_Z + 22, MID_X + 10, FLOOR1_TOP + 29, MID_Z + 32);
  fillBox(g, MID_X - 12, FLOOR1_TOP + 1, MID_Z + 27, MID_X - 11, FLOOR1_TOP + 30, MID_Z + 30, fns.timberDark);
  fillBox(g, MID_X + 11, FLOOR1_TOP + 1, MID_Z + 27, MID_X + 12, FLOOR1_TOP + 30, MID_Z + 30, fns.timberDark);
  fillBox(g, MID_X - 13, FLOOR1_TOP + 30, MID_Z + 27, MID_X + 13, FLOOR1_TOP + 32, MID_Z + 31, fns.crimson);
  fillBox(g, MID_X - 11, FLOOR1_TOP + 33, MID_Z + 28, MID_X + 11, FLOOR1_TOP + 33, MID_Z + 31, fns.saffron);

  g.clearBox(MID_X - 9, FLOOR1_TOP + 1, MID_Z - 32, MID_X + 9, FLOOR1_TOP + 28, MID_Z - 22);
  fillBox(g, MID_X - 11, FLOOR1_TOP + 1, MID_Z - 30, MID_X - 10, FLOOR1_TOP + 29, MID_Z - 27, fns.timberDark);
  fillBox(g, MID_X + 10, FLOOR1_TOP + 1, MID_Z - 30, MID_X + 11, FLOOR1_TOP + 29, MID_Z - 27, fns.timberDark);
  fillBox(g, MID_X - 12, FLOOR1_TOP + 29, MID_Z - 31, MID_X + 12, FLOOR1_TOP + 31, MID_Z - 27, fns.crimson);

  // Circular Woven Felt Rug Floor inside Chief's Yurt (y = FLOOR1_TOP)
  for (let x = MID_X - 24; x <= MID_X + 24; x += 1) {
    const dx = x - MID_X;
    for (let z = MID_Z - 24; z <= MID_Z + 24; z += 1) {
      const dz = z - MID_Z;
      const r = Math.hypot(dx, dz);
      if (r > 24) continue;
      const fn = r < 11 ? fns.rugRed : (r < 18 ? fns.rugBlue : fns.feltBrown);
      g.set(x, FLOOR1_TOP, z, fn(x, FLOOR1_TOP, z));
    }
  }

  // Central Stone-Ringed Hearth Pit with glowing ember bed (emissive_glow >= 3x3x3)
  for (let x = MID_X - 6; x <= MID_X + 6; x += 1) {
    const dx = x - MID_X;
    for (let z = MID_Z - 6; z <= MID_Z + 6; z += 1) {
      const dz = z - MID_Z;
      const r = Math.hypot(dx, dz);
      if (r >= 4.0 && r <= 6.2) {
        fillBox(g, x, FLOOR1_TOP + 1, z, x, FLOOR1_TOP + 3, z, fns.stoneDark);
      }
    }
  }
  fillBox(g, MID_X - 2, FLOOR1_TOP + 1, MID_Z - 2, MID_X + 2, FLOOR1_TOP + 3, MID_Z + 2, PAL.emberGlow, MAT_GLOW);
  // Forged-iron kettle tripod posts seated on stone ring
  fillBox(g, MID_X - 4, FLOOR1_TOP + 4, MID_Z, MID_X - 4, FLOOR1_TOP + 10, MID_Z, fns.iron, MAT_METAL);
  fillBox(g, MID_X + 4, FLOOR1_TOP + 4, MID_Z, MID_X + 4, FLOOR1_TOP + 10, MID_Z, fns.iron, MAT_METAL);
  fillBox(g, MID_X - 4, FLOOR1_TOP + 10, MID_Z, MID_X + 4, FLOOR1_TOP + 10, MID_Z, fns.iron, MAT_METAL);
  fillBox(g, MID_X - 2, FLOOR1_TOP + 7, MID_Z - 2, MID_X + 2, FLOOR1_TOP + 9, MID_Z + 2, fns.bronze, MAT_METAL);

  // Low Steppe Tea & Barter Tables inside Chief's Yurt
  for (const [tx, tz] of [
    [MID_X - 18, MID_Z + 8],
    [MID_X + 12, MID_Z + 8],
    [MID_X - 18, MID_Z - 14],
    [MID_X + 12, MID_Z - 14],
  ]) {
    fillBox(g, tx, FLOOR1_TOP + 1, tz, tx + 6, FLOOR1_TOP + 6, tz + 8, fns.timberDark);
    fillBox(g, tx + 1, FLOOR1_TOP + 7, tz + 1, tx + 5, FLOOR1_TOP + 7, tz + 7, fns.saffron);
  }

  // =========================================================================
  // 5. TWIN MERCHANT SIDE YURTS (West: cx=42, East: cx=138, cz=74, r=18)
  // =========================================================================
  buildFeltYurt(g, 42, MID_Z, 18, 34, 30, fns, false);
  buildFeltYurt(g, 138, MID_Z, 18, 34, 30, fns, false);

  // Wide interior passage portals connecting West & East yurts to the central compound court
  g.clearBox(56, FLOOR1_TOP + 1, MID_Z - 8, 66, FLOOR1_TOP + 27, MID_Z + 8);
  g.clearBox(114, FLOOR1_TOP + 1, MID_Z - 8, 124, FLOOR1_TOP + 27, MID_Z + 8);
  // Carved timber lintels over side yurt portals
  fillBox(g, 58, FLOOR1_TOP + 28, MID_Z - 9, 61, FLOOR1_TOP + 30, MID_Z + 9, fns.crimson);
  fillBox(g, 119, FLOOR1_TOP + 28, MID_Z - 9, 122, FLOOR1_TOP + 30, MID_Z + 9, fns.crimson);

  // West Yurt: Fur & Pelt Caravan Cargo Chests (storageProfile socket)
  fillBox(g, 32, FLOOR1_TOP + 1, MID_Z - 6, 42, FLOOR1_TOP + 7, MID_Z + 6, fns.timberDark);
  fillBox(g, 33, FLOOR1_TOP + 8, MID_Z - 5, 41, FLOOR1_TOP + 10, MID_Z, fns.peltTan);
  fillBox(g, 33, FLOOR1_TOP + 8, MID_Z + 1, 41, FLOOR1_TOP + 10, MID_Z + 5, fns.peltDark);
  fillBox(g, 32, FLOOR1_TOP + 4, MID_Z - 6, 42, FLOOR1_TOP + 4, MID_Z + 6, fns.bronze, MAT_METAL);

  // East Yurt: Saddle & Horse-Tack Display Bench
  fillBox(g, 138, FLOOR1_TOP + 1, MID_Z - 6, 148, FLOOR1_TOP + 7, MID_Z + 6, fns.timberLight);
  fillBox(g, 140, FLOOR1_TOP + 8, MID_Z - 4, 146, FLOOR1_TOP + 11, MID_Z + 4, fns.peltDark);
  fillBox(g, 141, FLOOR1_TOP + 10, MID_Z - 2, 145, FLOOR1_TOP + 12, MID_Z + 2, fns.saffron);

  // =========================================================================
  // 6. CARAVAN COURTYARD: HORSE-WATERING STONE TROUGH (WaterLayout v2) & STALLS
  // =========================================================================
  // Dry-carved river-stone horse watering trough (x = 122..144, z = 104..116, y = 7..13)
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 1, TROUGH_Z0, TROUGH_X1, FLOOR1_TOP + 7, TROUGH_Z1, fns.stoneDark);
  g.clearBox(TROUGH_X0 + 2, FLOOR1_TOP + 3, TROUGH_Z0 + 2, TROUGH_X1 - 2, FLOOR1_TOP + 8, TROUGH_Z1 - 2);
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 7, TROUGH_Z0, TROUGH_X1, FLOOR1_TOP + 7, TROUGH_Z0 + 1, fns.riverStone);
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 7, TROUGH_Z1 - 1, TROUGH_X1, FLOOR1_TOP + 7, TROUGH_Z1, fns.riverStone);
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 7, TROUGH_Z0, TROUGH_X0 + 1, FLOOR1_TOP + 7, TROUGH_Z1, fns.riverStone);
  fillBox(g, TROUGH_X1 - 1, FLOOR1_TOP + 7, TROUGH_Z0, TROUGH_X1, FLOOR1_TOP + 7, TROUGH_Z1, fns.riverStone);

  // South-West Courtyard Fur & Pelt Barter Stall (x = 32..56, z = 104..116)
  fillBox(g, 32, FLOOR1_TOP + 1, 104, 56, FLOOR1_TOP + 9, 114, fns.timberDark);
  fillBox(g, 34, FLOOR1_TOP + 10, 105, 43, FLOOR1_TOP + 13, 113, fns.peltTan);
  fillBox(g, 45, FLOOR1_TOP + 10, 105, 54, FLOOR1_TOP + 13, 113, fns.peltDark);
  // Exterior South facade fur & saddle display counters flanking +Z gate
  for (const [rx0, rx1] of [[24, 44], [136, 156]]) {
    fillBox(g, rx0, FLOOR1_TOP + 1, PLAN_D + 1, rx1, FLOOR1_TOP + 8, PLAN_D + 5, fns.timberDark);
    fillBox(g, rx0 + 2, FLOOR1_TOP + 9, PLAN_D + 2, rx0 + 9, FLOOR1_TOP + 11, PLAN_D + 4, fns.peltTan);
    fillBox(g, rx1 - 9, FLOOR1_TOP + 9, PLAN_D + 2, rx1 - 2, FLOOR1_TOP + 11, PLAN_D + 4, fns.peltDark);
  }

  // =========================================================================
  // 7. 4-FACADE WINDBREAK GLASS TRADE WINDOWS (12 glassPanes)
  // =========================================================================
  for (const wx of [34, 62, 118, 146]) {
    carveTradeWindowZ(g, {
      zWall: PLAN_D, wx, wy: FLOOR1_TOP + 14, dirZ: 1, halfW: 6, height: 14,
      timberFn: fns.timberDark, crimsonFn: fns.crimson, saffronFn: fns.saffron, glassSpecs, isLod1,
    });
    carveTradeWindowZ(g, {
      zWall: PLAN_C, wx, wy: FLOOR1_TOP + 14, dirZ: -1, halfW: 6, height: 14,
      timberFn: fns.timberDark, crimsonFn: fns.crimson, saffronFn: fns.saffron, glassSpecs, isLod1,
    });
  }
  for (const wz of [38, 110]) {
    carveTradeWindowX(g, {
      xWall: PLAN_A, wy: FLOOR1_TOP + 14, wz, dirX: -1, halfD: 6, height: 14,
      timberFn: fns.timberDark, crimsonFn: fns.crimson, saffronFn: fns.saffron, glassSpecs, isLod1,
    });
    carveTradeWindowX(g, {
      xWall: PLAN_B, wy: FLOOR1_TOP + 14, wz, dirX: 1, halfD: 6, height: 14,
      timberFn: fns.timberDark, crimsonFn: fns.crimson, saffronFn: fns.saffron, glassSpecs, isLod1,
    });
  }

  // =========================================================================
  // 8. BRONZE NIGHT CAMP LANTERNS (emissive_glow >= 2x2x2) & BANNER ARMS
  // =========================================================================
  // Flanking +Z and -Z caravan gates (flush against gate piers)
  placeCampLantern(g, 74, 34, PLAN_D + 4, fns.iron, fns.bronze, PAL.lampGlow);
  placeCampLantern(g, 106, 34, PLAN_D + 4, fns.iron, fns.bronze, PAL.lampGlow);
  placeCampLantern(g, 74, 34, PLAN_C - 4, fns.iron, fns.bronze, PAL.lampGlow);
  placeCampLantern(g, 106, 34, PLAN_C - 4, fns.iron, fns.bronze, PAL.lampGlow);
  // East & West perimeter bay lanterns (flush-seated on walls via forged-iron bracket arms)
  fillBox(g, PLAN_A - 3, 37, MID_Z - 1, PLAN_A, 38, MID_Z + 1, fns.iron, MAT_METAL);
  placeCampLantern(g, PLAN_A - 2, 34, MID_Z, fns.iron, fns.bronze, PAL.lampGlow);
  fillBox(g, PLAN_B, 37, MID_Z - 1, PLAN_B + 3, 38, MID_Z + 1, fns.iron, MAT_METAL);
  placeCampLantern(g, PLAN_B + 2, 34, MID_Z, fns.iron, fns.bronze, PAL.lampGlow);

  // Solid timber banner cross-arms anchoring all 10 clothParts
  for (const bx of [50, 74, 106, 130]) {
    fillBox(g, bx - 4, 48, PLAN_D + 2, bx + 4, 49, PLAN_D + 5, fns.timberLight);
  }
  for (const bx of [50, 130]) {
    fillBox(g, bx - 4, 48, PLAN_C - 5, bx + 4, 49, PLAN_C - 2, fns.timberLight);
  }
  for (const bz of [54, 94]) {
    fillBox(g, PLAN_A - 5, 48, bz - 4, PLAN_A - 2, 49, bz + 4, fns.timberLight);
    fillBox(g, PLAN_B + 2, 48, bz - 4, PLAN_B + 5, 49, bz + 4, fns.timberLight);
  }

  // Final pass guaranteeing +Z and -Z main gates stay 100% unobstructed
  g.clearBox(78, FLOOR1_TOP + 1, PLAN_D - WALL_T - 2, 102, 36, PLAN_D + 4);
  g.clearBox(80, FLOOR1_TOP + 1, PLAN_C - 4, 100, 34, PLAN_C + WALL_T + 2);
}

// Kinetic Child 1: Iron-bound timber caravan gate toll boom bar (strictly local grid)
function sculptGateBarGrid() {
  const bg = new VoxelCraftGrid(18, 6, 6, { voxelSizeMeters: VS });
  const oak = paint('timber', PAL.timberLight);
  const crimson = paint('plaster', PAL.crimson);
  const iron = paint('metal', PAL.iron);
  const brass = paint('metal', PAL.bronze);
  fillBox(bg, 1, 2, 2, 16, 3, 3, oak);
  fillBox(bg, 4, 2, 2, 7, 3, 3, crimson);
  fillBox(bg, 10, 2, 2, 13, 3, 3, crimson);
  fillBox(bg, 13, 1, 1, 16, 4, 4, iron, MAT_METAL);
  fillBox(bg, 1, 2, 2, 2, 3, 3, brass, MAT_METAL);
  return bg;
}

// Kinetic Child 2: Gilded bronze steppe crown wind-spinner finial (strictly local grid)
function sculptCrownSpinnerGrid() {
  const sg = new VoxelCraftGrid(14, 10, 14, { voxelSizeMeters: VS });
  const bronze = paint('metal', PAL.bronze);
  const saffron = paint('plaster', PAL.saffron);
  const crimson = paint('plaster', PAL.crimson);
  // Central vertical spindle & crossed nomad wind-vane arms
  fillBox(sg, 6, 1, 6, 7, 8, 7, bronze, MAT_METAL);
  fillBox(sg, 1, 4, 6, 12, 5, 7, bronze, MAT_METAL);
  fillBox(sg, 6, 4, 1, 7, 5, 12, bronze, MAT_METAL);
  fillBox(sg, 1, 3, 6, 3, 6, 7, crimson);
  fillBox(sg, 10, 3, 6, 12, 6, 7, saffron);
  fillBox(sg, 6, 3, 1, 7, 6, 3, saffron);
  fillBox(sg, 6, 3, 10, 7, 6, 12, crimson);
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];
  sculptCamp(g, glassSpecs, isLod1);

  effectiveCtx.inspectGrid?.(g, 'root');

  // Align all overlays, waterLayout & movable children strictly to the actual tight bbox center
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

  const clothRaw = [
    // 4 Front (+Z) caravan banners & felt tapestries
    { gx: 50, gy: 48, gz: PLAN_D + 5, size: [0.76, 1.75], rot: [0, 0, 0], tint: PAL.crimson, phase: 0.2 },
    { gx: 74, gy: 48, gz: PLAN_D + 5, size: [0.72, 1.85], rot: [0, 0, 0], tint: PAL.saffron, phase: 0.8 },
    { gx: 106, gy: 48, gz: PLAN_D + 5, size: [0.72, 1.85], rot: [0, 0, 0], tint: PAL.saffron, phase: 1.4 },
    { gx: 130, gy: 48, gz: PLAN_D + 5, size: [0.76, 1.75], rot: [0, 0, 0], tint: PAL.crimson, phase: 2.0 },
    // 2 Rear (-Z) caravan banners
    { gx: 50, gy: 48, gz: PLAN_C - 5, size: [0.74, 1.70], rot: [0, +Math.PI.toFixed(6), 0], tint: PAL.turquoise, phase: 0.5 },
    { gx: 130, gy: 48, gz: PLAN_C - 5, size: [0.74, 1.70], rot: [0, +Math.PI.toFixed(6), 0], tint: PAL.turquoise, phase: 1.7 },
    // 2 West (-X) & 2 East (+X) felt banners
    { gx: PLAN_A - 5, gy: 48, gz: 54, size: [0.72, 1.65], rot: [0, -(Math.PI * 0.5).toFixed(6), 0], tint: PAL.crimson, phase: 0.4 },
    { gx: PLAN_A - 5, gy: 48, gz: 94, size: [0.72, 1.65], rot: [0, -(Math.PI * 0.5).toFixed(6), 0], tint: PAL.saffron, phase: 1.2 },
    { gx: PLAN_B + 5, gy: 48, gz: 54, size: [0.72, 1.65], rot: [0, +(Math.PI * 0.5).toFixed(6), 0], tint: PAL.saffron, phase: 0.9 },
    { gx: PLAN_B + 5, gy: 48, gz: 94, size: [0.72, 1.65], rot: [0, +(Math.PI * 0.5).toFixed(6), 0], tint: PAL.crimson, phase: 1.9 },
  ];

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.13,
        phase: cp.phase,
      }),
    ),
  );

  const builtWaterLayout = createWaterLayout(mapper.toX, mapper.toZ);

  const gateBarPivot = Object.freeze([mapper.toX(96), mapper.toY(17), mapper.toZ(PLAN_D + 3)]);
  const spinnerPivot = Object.freeze([mapper.toX(MID_X + 0.5), mapper.toY(112), mapper.toZ(MID_Z + 0.5)]);
  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gateBarPivot }),
    Object.freeze({ ...kineticParts[1], pivot: spinnerPivot }),
  ]);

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
    waterLayout: builtWaterLayout,
  });

  // Tag root buffers with buf.name = buf.materialKey
  for (const buf of handle.object3D?.buffers ?? []) {
    if (buf?.materialKey && !buf.name) buf.name = buf.materialKey;
  }

  // Attach the 2 real separable movable child submeshes (strictly local vertices -> ZERO double offset)
  const gateBarChild = buildLocalKineticChild(GATE_BAR_NODE, sculptGateBarGrid(), gateBarPivot, lodLevel);
  const spinnerChild = buildLocalKineticChild(CROWN_SPINNER_NODE, sculptCrownSpinnerGrid(), spinnerPivot, lodLevel);

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(gateBarChild, spinnerChild);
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
  handle.waterLayout = builtWaterLayout;
  return handle;
}
