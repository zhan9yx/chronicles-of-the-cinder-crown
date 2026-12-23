/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la15_steppe_felt_trade_camp.js
 * Wave U1F19 Slot 5 Unified Variant B In-Place Mastercraft Upgrade:
 * `c9_blp_steppe_felt_trade_camp` - Steppe Felt Trade Camp (草原毡帐贸营).
 *
 * Architectural & Engineering Guarantees (`VS = 0.0625m`, grounded flush at `y = 0`):
 *  - Multi-yurt nomadic caravan trade compound grounded flush at y = 0 (`bufMinY === 0`, `groundOffsetY === 0`):
 *    tamped-earth & river-cobble plinth with +Z/-Z stepped approaches and stone hitching posts,
 *    4-facade timber-and-felt caravan trade stockade with 6.25cm ArchitecturalRelief
 *    (`wallFrame`, `archRing`, `steppedPier`), geometric steppe frieze bands and windbreak glass windows,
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
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_steppe_felt_trade_camp';

// Exact grid lattice & architectural datums (VS = 0.0625m, scaled S = 1.28 from 0.08m)
const VS = 0.0625; // 1/16m voxel scale (16 cells/m)
const GRID_W = 232; // 14.50m X
const GRID_H = 166; // 10.375m Y
const GRID_D = 192; // 12.00m Z

// Perimeter caravan trade compound envelope
const PLAN_A = 20;
const PLAN_B = 210;
const PLAN_C = 26;
const PLAN_D = 164;
const MID_X = 115;
const MID_Z = 95;
const WALL_T = 5;

// Outer complex footprint extremes (strictly occupied by plinth & steps -> exact tight bbox)
// X spans 8..223 (13.50m), Z spans 8..182 (10.9375m), Y spans 0..136 (8.5625m)
const EXT_X0 = 8;
const EXT_X1 = 223;
const EXT_Z0 = 8;
const EXT_Z1 = 182;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 116.0
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 95.5

// Vertical levels (bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = 8; // 0.50m tamped-earth & cobble compound deck
const PLATE = 66; // 4.125m perimeter trade pavilion eave plate (3.625m clear height)

// Horse-watering stone trough cavity in South-East court (strictly inside compound)
const TROUGH_X0 = 156;
const TROUGH_X1 = 184;
const TROUGH_Z0 = 133;
const TROUGH_Z1 = 148;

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
  stoneWarm: 0x8a7f6d,
  feltCream: 0xefe5d2,
  feltWarm: 0xdccdb3,
  feltOchre: 0xcab693,
  feltBrown: 0x8b6745,
  crimson: 0xa82e34,
  turquoise: 0x388b8c,
  turquoiseDeep: 0x296a6d,
  saffron: 0xdca436,
  rugRed: 0x9e322c,
  rugBlue: 0x2e5d76,
  timberDark: 0x563922,
  timberLight: 0x865d3a,
  timberWeathered: 0x6e4f34,
  peltTan: 0xc29258,
  peltDark: 0x6d4227,
  iron: 0x343940,
  bronze: 0xa27c3d,
  bronzePolished: 0xc99c4a,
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

const STORY1_M = +((PLATE - FLOOR1_TOP) * VS).toFixed(4); // 3.625m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(31 * VS).toFixed(4), // 1.9375m
    height: +(43 * VS).toFixed(4), // 2.6875m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: 31,
    heightCells: 43,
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
      ceilingM: +((133 - FLOOR1_TOP) * VS).toFixed(4),
      kind: 'steppe_chief_yurt',
    }),
    Object.freeze({
      id: 'west_pelt_and_fur_yurt',
      name: '西翼毛皮毡货库房毡帐',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: +((100 - FLOOR1_TOP) * VS).toFixed(4),
      kind: 'pelt_trade_yurt',
    }),
    Object.freeze({
      id: 'east_saddle_and_caravan_yurt',
      name: '东翼马鞍皮具与商队补给毡帐',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: +((100 - FLOOR1_TOP) * VS).toFixed(4),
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
        bottomY: toStaticY(FLOOR1_TOP + 3), // 0.6875m
        levelY: toStaticY(FLOOR1_TOP + 6), // 0.875m
        rimY: toStaticY(FLOOR1_TOP + 9), // 1.0625m
        waveM: 0.015,
      }),
    ]),
    flows: Object.freeze([]),
  });
}



// Top-level lazy static kineticParts (pivots re-synced in build() to tight bbox)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: GATE_BAR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toStaticX(123), toStaticY(22), toStaticZ(PLAN_D + 4)]),
    angleRad: 1.25,
    speed: 1.2,
  }),
  Object.freeze({
    node: CROWN_SPINNER_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(140), toStaticZ(MID_Z + 0.5)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(133), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(132), y: toStaticY(22), z: toStaticZ(PLAN_D + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(133), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D + 13) }) }),
    }),
    Object.freeze({
      id: 'chief_yurt_barter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X - 15), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z + 15) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X - 20), y: toStaticY(FLOOR1_TOP + 10), z: toStaticZ(MID_Z + 15) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X - 13), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z + 18) }) }),
    }),
    Object.freeze({
      id: 'caravan_cargo_storage_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(61), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(49), y: toStaticY(FLOOR1_TOP + 9), z: toStaticZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(67), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'yurt_hearth_light_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP + 5), z: toStaticZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z + 15) }) }),
    }),
    Object.freeze({
      id: 'horse_trough_water_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(170), y: toStaticY(FLOOR1_TOP), z: toStaticZ(128) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(170), y: toStaticY(FLOOR1_TOP + 8), z: toStaticZ(141) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(170), y: toStaticY(FLOOR1_TOP), z: toStaticZ(125) }) }),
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
      at: Object.freeze([toStaticX(132), toStaticY(22), toStaticZ(PLAN_D + 4)]),
    }),
    Object.freeze({
      id: 'chief_yurt_barter_station',
      kind: 'station',
      domain: 'trade',
      socket: 'chief_yurt_barter_socket',
      at: Object.freeze([toStaticX(MID_X - 20), toStaticY(FLOOR1_TOP + 10), toStaticZ(MID_Z + 15)]),
    }),
    Object.freeze({
      id: 'caravan_cargo_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['pelt', 'saddle', 'spice', 'supply']),
      socket: 'caravan_cargo_storage_socket',
      at: Object.freeze([toStaticX(49), toStaticY(FLOOR1_TOP + 9), toStaticZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'yurt_hearth_light',
      kind: 'light',
      socket: 'yurt_hearth_light_socket',
      at: Object.freeze([toStaticX(MID_X), toStaticY(FLOOR1_TOP + 5), toStaticZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'horse_trough_water_station',
      kind: 'station',
      domain: 'water',
      socket: 'horse_trough_water_socket',
      at: Object.freeze([toStaticX(170), toStaticY(FLOOR1_TOP + 8), toStaticZ(141)]),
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
  fillBox(g, x - 1, y, z - 1, x + 1, y + 3, z + 1, glowHex, MAT_GLOW);
  fillBox(g, x - 1, y + 4, z - 1, x + 1, y + 5, z + 1, bronzeFn, MAT_METAL);
}

// Helper: recessed timber-framed windbreak trade window along Z-wall with 6.25cm archRing
function carveTradeWindowZ(g, stamp, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, timberFn, crimsonFn, saffronFn, glassSpecs, isLod1 } = opts;
  const zIn0 = dirZ > 0 ? zWall - WALL_T - 1 : zWall - 1;
  const zIn1 = dirZ > 0 ? zWall + 1 : zWall + WALL_T + 1;
  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  stamp(wx - halfW - 2, wy - 2, -1, wx + halfW + 2, wy - 1, 2, timberFn);
  stamp(wx - halfW - 2, wy, -1, wx - halfW - 1, wy + height, 2, timberFn);
  stamp(wx + halfW + 1, wy, -1, wx + halfW + 2, wy + height, 2, timberFn);
  archRing(stamp, {
    center: wx,
    spring: wy + height - 2,
    radius: halfW,
    thickness: 2,
    depth: 3,
    stone: crimsonFn,
    joint: timberFn,
    key: saffronFn,
  });

  if (!isLod1) {
    fillBox(g, wx, wy, zWall, wx, wy + height, zWall, timberFn);
    fillBox(g, wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zWall, timberFn);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5,
    cellZ: zWall - dirZ * 1.5,
    wCells: Math.max(2, halfW * 2 - 1),
    hCells: Math.max(2, height - 1),
    rot: [0, dirZ > 0 ? 0 : +Math.PI.toFixed(6), 0],
    tint: PAL.windbreakGlass,
  });
}

// Helper: recessed timber-framed windbreak trade window along X-wall with 6.25cm archRing
function carveTradeWindowX(g, stamp, opts) {
  const { xWall, wy, wz, dirX, halfD, height, timberFn, crimsonFn, saffronFn, glassSpecs, isLod1 } = opts;
  const xIn0 = dirX > 0 ? xWall - WALL_T - 1 : xWall - 1;
  const xIn1 = dirX > 0 ? xWall + 1 : xWall + WALL_T + 1;
  g.clearBox(xIn0, wy, wz - halfD, xIn1, wy + height, wz + halfD);

  stamp(wz - halfD - 2, wy - 2, -1, wz + halfD + 2, wy - 1, 2, timberFn);
  stamp(wz - halfD - 2, wy, -1, wz - halfD - 1, wy + height, 2, timberFn);
  stamp(wz + halfD + 1, wy, -1, wz + halfD + 2, wy + height, 2, timberFn);
  archRing(stamp, {
    center: wz,
    spring: wy + height - 2,
    radius: halfD,
    thickness: 2,
    depth: 3,
    stone: crimsonFn,
    joint: timberFn,
    key: saffronFn,
  });

  if (!isLod1) {
    fillBox(g, xWall, wy, wz, xWall, wy + height, wz, timberFn);
    fillBox(g, xWall, wy + Math.floor(height * 0.5), wz - halfD, xWall, wy + Math.floor(height * 0.5), wz + halfD, timberFn);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.5,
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

  // Stone ring skirt + cylindrical thick felt wall (4 cells thick for solid LOD1 stability)
  for (let x = cx - radius - 1; x <= cx + radius + 1; x += 1) {
    const dx = x - cx;
    for (let z = cz - radius - 1; z <= cz + radius + 1; z += 1) {
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      if (r >= radius - 3.2 && r <= radius + 0.5) {
        for (let y = baseY; y <= eaveY; y += 1) {
          const ang = Math.atan2(dz, dx);
          const zig = Math.abs(((Math.round(ang * 10) + y) & 3) - 1);
          let colFn = fns.feltCream;
          if (y <= baseY + 3) colFn = fns.feltBrown;
          else if (y === eaveY - 5 || y === eaveY - 4) colFn = zig === 0 ? fns.turquoise : fns.crimson;
          else if (y === eaveY - 3) colFn = fns.saffron;
          else if (y >= eaveY - 1) colFn = fns.timberDark;
          g.set(x, y, z, colFn(x, y, z));
        }
      }
    }
  }

  // Thick solid conical-domed felt roof (3.8 cells radial shell thickness -> zero gaps!)
  const crownR = Math.max(6, Math.round(radius * 0.24));
  for (let y = eaveY + 1; y <= topY; y += 1) {
    const t = (y - eaveY) / domeH;
    const rad = Math.max(crownR, Math.round(radius * Math.pow(1 - t * 0.78, 0.86)));
    const inner = Math.max(crownR - 1, rad - 3.8);
    for (let x = cx - rad - 1; x <= cx + rad + 1; x += 1) {
      const dx = x - cx;
      for (let z = cz - rad - 1; z <= cz + rad + 1; z += 1) {
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > rad + 0.5 || r < inner) continue;
        const isBand = (y === eaveY + 2 || y === eaveY + 3 || y === topY - 1);
        const colFn = isBand ? fns.crimson : (y % 7 === 0 ? fns.feltOchre : (y % 7 === 3 ? fns.feltWarm : fns.feltCream));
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
      if (r >= crownR - 1.4 && r <= crownR + 1.8) {
        fillBox(g, x, topY, z, x, topY + 5, z, fns.timberDark);
        g.set(x, topY + 6, z, fns.saffron(x, topY + 6, z));
      }
    }
  }
  // Crossed arched wooden crown ribs spanning the skylight opening
  fillBox(g, cx - crownR, topY + 5, cz - 1, cx + crownR, topY + 6, cz + 1, fns.timberLight);
  fillBox(g, cx - 1, topY + 5, cz - crownR, cx + 1, topY + 6, cz + crownR, fns.timberLight);
  // Central bronze finial mast supporting the kinetic wind-spinner on Chief's Yurt
  if (hasTopFinialMast) {
    fillBox(g, cx - 1, topY + 7, cz - 1, cx + 1, topY + 11, cz + 1, fns.bronzePolished, MAT_METAL);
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
    stoneWarm: paint('ashlar', PAL.stoneWarm),
    feltCream: paint('plaster', PAL.feltCream),
    feltWarm: paint('plaster', PAL.feltWarm),
    feltOchre: paint('plaster', PAL.feltOchre),
    feltBrown: paint('plaster', PAL.feltBrown),
    crimson: paint('plaster', PAL.crimson),
    turquoise: paint('plaster', PAL.turquoise),
    turquoiseDeep: paint('plaster', PAL.turquoiseDeep),
    saffron: paint('plaster', PAL.saffron),
    rugRed: paint('plaster', PAL.rugRed),
    rugBlue: paint('plaster', PAL.rugBlue),
    timberDark: paint('timber', PAL.timberDark),
    timberLight: paint('timber', PAL.timberLight),
    timberWeathered: paint('timber', PAL.timberWeathered),
    peltTan: paint('plaster', PAL.peltTan),
    peltDark: paint('plaster', PAL.peltDark),
    iron: paint('metal', PAL.iron),
    bronze: paint('metal', PAL.bronze),
    bronzePolished: paint('metal', PAL.bronzePolished),
  };

  // =========================================================================
  // 1. GROUNDED TAMPED-EARTH & RIVER-COBBLE COMPOUND PLINTH (y = 0..8)
  // =========================================================================
  fillBox(g, EXT_X0, 0, 18, EXT_X1, FLOOR1_TOP - 1, 172, fns.plinthEarth);
  fillBox(g, EXT_X0 + 2, FLOOR1_TOP, 20, EXT_X1 - 2, FLOOR1_TOP, 170, fns.riverStone);
  // River-stone perimeter curb
  fillBox(g, EXT_X0, FLOOR1_TOP, 18, EXT_X1, FLOOR1_TOP, 19, fns.stoneDark);
  fillBox(g, EXT_X0, FLOOR1_TOP, 171, EXT_X1, FLOOR1_TOP, 172, fns.stoneDark);
  fillBox(g, EXT_X0, FLOOR1_TOP, 18, EXT_X0 + 1, FLOOR1_TOP, 172, fns.stoneDark);
  fillBox(g, EXT_X1 - 1, FLOOR1_TOP, 18, EXT_X1, FLOOR1_TOP, 172, fns.stoneDark);

  // Broad +Z & -Z stepped caravan entry ramps (grounding EXT_Z0 = 8 and EXT_Z1 = 182)
  fillBox(g, 95, 0, 173, 135, 6, 176, fns.riverStone);
  fillBox(g, 95, 0, 177, 135, 4, 179, fns.stoneWarm);
  fillBox(g, 95, 0, 180, 135, 2, 182, fns.riverStone);
  fillBox(g, 90, 0, 173, 94, 9, 182, fns.stoneDark);
  fillBox(g, 136, 0, 173, 140, 9, 182, fns.stoneDark);

  fillBox(g, 97, 0, 14, 133, 6, 17, fns.riverStone);
  fillBox(g, 97, 0, 11, 133, 4, 13, fns.stoneWarm);
  fillBox(g, 97, 0, 8, 133, 2, 10, fns.riverStone);
  fillBox(g, 92, 0, 8, 96, 9, 17, fns.stoneDark);
  fillBox(g, 134, 0, 8, 138, 9, 17, fns.stoneDark);

  // Grounded River-Stone Hitching Posts with Bronze Tie-Rings flanking +Z approach
  for (const hx of [74, 156]) {
    fillBox(g, hx - 2, 0, 173, hx + 2, FLOOR1_TOP + 13, 178, fns.stoneDark);
    fillBox(g, hx - 1, FLOOR1_TOP + 14, 174, hx + 1, FLOOR1_TOP + 17, 177, fns.bronzePolished, MAT_METAL);
  }

  // =========================================================================
  // 2. 4-FACADE PERIMETER CARAVAN TRADE ENCLOSURE WALLS & 6.25cm RELIEF
  // =========================================================================
  // Perimeter walls (thickness 5, y = 9..PLATE)
  fillBox(g, PLAN_A, FLOOR1_TOP + 1, PLAN_D - WALL_T + 1, PLAN_B, PLATE, PLAN_D, fns.feltWarm);
  fillBox(g, PLAN_A, FLOOR1_TOP + 1, PLAN_C, PLAN_B, PLATE, PLAN_C + WALL_T - 1, fns.feltWarm);
  fillBox(g, PLAN_A, FLOOR1_TOP + 1, PLAN_C, PLAN_A + WALL_T - 1, PLATE, PLAN_D, fns.feltWarm);
  fillBox(g, PLAN_B - WALL_T + 1, FLOOR1_TOP + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, fns.feltWarm);

  const fFront = wallFrame(g, 'front', PLAN_D);
  const fRear = wallFrame(g, 'rear', PLAN_C);
  const fLeft = wallFrame(g, 'left', PLAN_A);
  const fRight = wallFrame(g, 'right', PLAN_B);

  // Geometric steppe crimson, turquoise & saffron painted frieze bands on all 4 facades via wallFrame
  for (const [stamp, u0, u1] of [
    [fFront, PLAN_A, PLAN_B],
    [fRear, PLAN_A, PLAN_B],
    [fLeft, PLAN_C, PLAN_D],
    [fRight, PLAN_C, PLAN_D],
  ]) {
    stamp(u0 - 1, FLOOR1_TOP + 1, 0, u1 + 1, FLOOR1_TOP + 5, 2, fns.stoneDark);
    stamp(u0 - 1, 48, 0, u1 + 1, 51, 2, fns.crimson);
    stamp(u0 - 1, 52, 0, u1 + 1, 54, 2, fns.turquoise);
    stamp(u0 - 1, 55, 0, u1 + 1, 56, 2, fns.saffron);
    // Projecting dark-timber perimeter eaves & saffron roof coping
    stamp(u0 - 3, PLATE - 2, -WALL_T, u1 + 3, PLATE + 1, 3, fns.timberDark);
    stamp(u0 - 2, PLATE + 2, -1, u1 + 2, PLATE + 3, 2, fns.saffron);
    // 6.25cm timber eave corbel brackets along all 4 walls
    for (let u = u0 + 8; u <= u1 - 8; u += 10) {
      stamp(u, PLATE - 5, 1, u + 2, PLATE - 3, 3, fns.timberWeathered);
    }
  }

  // Heavy Stepped Timber & Stone Bay Buttress Piers along all 4 perimeter facades via steppedPier
  for (const px of [PLAN_A + 2, 64, 95, 135, 166, PLAN_B - 2]) {
    steppedPier(fFront, { center: px, base: FLOOR1_TOP + 1, spring: PLATE, half: 2, stone: fns.timberDark, trim: fns.timberWeathered });
    steppedPier(fRear, { center: px, base: FLOOR1_TOP + 1, spring: PLATE, half: 2, stone: fns.timberDark, trim: fns.timberWeathered });
  }
  for (const pz of [PLAN_C + 2, 69, 121, PLAN_D - 2]) {
    steppedPier(fLeft, { center: pz, base: FLOOR1_TOP + 1, spring: PLATE, half: 2, stone: fns.timberDark, trim: fns.timberWeathered });
    steppedPier(fRight, { center: pz, base: FLOOR1_TOP + 1, spring: PLATE, half: 2, stone: fns.timberDark, trim: fns.timberWeathered });
  }

  // =========================================================================
  // 3. GRAND +Z CARAVAN GATE ARCHWAY & -Z REAR POSTERN GATE (6.25cm archRing)
  // =========================================================================
  // +Z Main Caravan Gate Archway (x = 100..130, y = 9..51 -> clear 1.9375m x 2.6875m)
  archRing(fFront, {
    center: MID_X,
    spring: 36,
    radius: 15,
    thickness: 4,
    depth: 4,
    stone: fns.timberDark,
    joint: fns.crimson,
    key: fns.saffron,
  });
  g.clearBox(100, FLOOR1_TOP + 1, PLAN_D - WALL_T - 2, 130, 48, PLAN_D + 5);
  for (let x = 100; x <= 130; x += 1) {
    const dx = Math.abs(x - MID_X);
    const archY = 46 + Math.round(Math.sqrt(Math.max(0, 225 - dx * dx)) * 0.38);
    g.clearBox(x, 46, PLAN_D - WALL_T - 2, x, archY, PLAN_D + 5);
  }
  // Carved crimson & saffron stepped nomad gatehouse arch gable over +Z entrance
  fillBox(g, 95, 55, PLAN_D - 1, 135, 72, PLAN_D + 5, fns.timberDark);
  fillBox(g, 97, 58, PLAN_D + 5, 133, 69, PLAN_D + 5, fns.crimson);
  fillBox(g, 105, 60, PLAN_D + 6, 125, 67, PLAN_D + 6, fns.saffron);
  fillBox(g, 110, 62, PLAN_D + 6, 120, 65, PLAN_D + 6, fns.turquoiseDeep);
  // Gable roof cap over gatehouse
  for (let s = 0; s < 6; s += 1) {
    fillBox(g, 92 + s * 4, 73 + s, PLAN_D - 2, 138 - s * 4, 73 + s, PLAN_D + 6, fns.timberLight);
  }
  // Pivot bracket for kinetic caravan gate boom bar on East gate pier
  fillBox(g, 131, 18, PLAN_D + 1, 134, 26, PLAN_D + 4, fns.iron, MAT_METAL);

  // -Z Rear Caravan Postern Gate (x = 102..128, y = 9..46)
  archRing(fRear, {
    center: MID_X,
    spring: 34,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: fns.timberDark,
    joint: fns.crimson,
    key: fns.saffron,
  });
  g.clearBox(102, FLOOR1_TOP + 1, PLAN_C - 5, 128, 44, PLAN_C + WALL_T + 2);
  for (let x = 102; x <= 128; x += 1) {
    const dx = Math.abs(x - MID_X);
    const archY = 43 + Math.round(Math.sqrt(Math.max(0, 169 - dx * dx)) * 0.35);
    g.clearBox(x, 43, PLAN_C - 5, x, archY, PLAN_C + WALL_T + 2);
  }
  fillBox(g, 97, 51, PLAN_C - 5, 133, 59, PLAN_C + 1, fns.crimson);
  fillBox(g, 105, 53, PLAN_C - 6, 125, 57, PLAN_C - 5, fns.saffron);

  // =========================================================================
  // 4. GRAND CENTRAL DOMED CHIEF'S FELT YURT (cx=115, cz=95, r=36, y=9..135)
  // =========================================================================
  buildFeltYurt(g, MID_X, MID_Z, 36, 54, 61, fns, true);

  // Wide arched timber portals on +Z and -Z of Central Chief's Yurt (unobstructed walkways!)
  g.clearBox(MID_X - 13, FLOOR1_TOP + 1, MID_Z + 28, MID_X + 13, FLOOR1_TOP + 37, MID_Z + 41);
  fillBox(g, MID_X - 15, FLOOR1_TOP + 1, MID_Z + 34, MID_X - 14, FLOOR1_TOP + 38, MID_Z + 38, fns.timberDark);
  fillBox(g, MID_X + 14, FLOOR1_TOP + 1, MID_Z + 34, MID_X + 15, FLOOR1_TOP + 38, MID_Z + 38, fns.timberDark);
  fillBox(g, MID_X - 16, FLOOR1_TOP + 38, MID_Z + 34, MID_X + 16, FLOOR1_TOP + 41, MID_Z + 39, fns.crimson);
  fillBox(g, MID_X - 14, FLOOR1_TOP + 42, MID_Z + 35, MID_X + 14, FLOOR1_TOP + 42, MID_Z + 39, fns.saffron);

  g.clearBox(MID_X - 12, FLOOR1_TOP + 1, MID_Z - 41, MID_X + 12, FLOOR1_TOP + 36, MID_Z - 28);
  fillBox(g, MID_X - 14, FLOOR1_TOP + 1, MID_Z - 38, MID_X - 13, FLOOR1_TOP + 37, MID_Z - 34, fns.timberDark);
  fillBox(g, MID_X + 13, FLOOR1_TOP + 1, MID_Z - 38, MID_X + 14, FLOOR1_TOP + 37, MID_Z - 34, fns.timberDark);
  fillBox(g, MID_X - 15, FLOOR1_TOP + 37, MID_Z - 39, MID_X + 15, FLOOR1_TOP + 40, MID_Z - 34, fns.crimson);

  // Circular Woven Felt Rug Floor inside Chief's Yurt (y = FLOOR1_TOP)
  for (let x = MID_X - 31; x <= MID_X + 31; x += 1) {
    const dx = x - MID_X;
    for (let z = MID_Z - 31; z <= MID_Z + 31; z += 1) {
      const dz = z - MID_Z;
      const r = Math.hypot(dx, dz);
      if (r > 31) continue;
      const fn = r < 14 ? fns.rugRed : (r < 23 ? fns.rugBlue : fns.feltBrown);
      g.set(x, FLOOR1_TOP, z, fn(x, FLOOR1_TOP, z));
    }
  }

  // Central Stone-Ringed Hearth Pit with glowing ember bed (emissive_glow)
  for (let x = MID_X - 8; x <= MID_X + 8; x += 1) {
    const dx = x - MID_X;
    for (let z = MID_Z - 8; z <= MID_Z + 8; z += 1) {
      const dz = z - MID_Z;
      const r = Math.hypot(dx, dz);
      if (r >= 5.0 && r <= 8.0) {
        fillBox(g, x, FLOOR1_TOP + 1, z, x, FLOOR1_TOP + 4, z, fns.stoneDark);
      }
    }
  }
  fillBox(g, MID_X - 3, FLOOR1_TOP + 1, MID_Z - 3, MID_X + 3, FLOOR1_TOP + 4, MID_Z + 3, PAL.emberGlow, MAT_GLOW);
  // Forged-iron kettle tripod posts seated on stone ring
  fillBox(g, MID_X - 5, FLOOR1_TOP + 5, MID_Z, MID_X - 5, FLOOR1_TOP + 13, MID_Z, fns.iron, MAT_METAL);
  fillBox(g, MID_X + 5, FLOOR1_TOP + 5, MID_Z, MID_X + 5, FLOOR1_TOP + 13, MID_Z, fns.iron, MAT_METAL);
  fillBox(g, MID_X - 5, FLOOR1_TOP + 13, MID_Z, MID_X + 5, FLOOR1_TOP + 13, MID_Z, fns.iron, MAT_METAL);
  fillBox(g, MID_X - 3, FLOOR1_TOP + 9, MID_Z - 3, MID_X + 3, FLOOR1_TOP + 12, MID_Z + 3, fns.bronzePolished, MAT_METAL);

  // Low Steppe Tea & Barter Tables inside Chief's Yurt
  for (const [tx, tz] of [
    [MID_X - 23, MID_Z + 10],
    [MID_X + 15, MID_Z + 10],
    [MID_X - 23, MID_Z - 18],
    [MID_X + 15, MID_Z - 18],
  ]) {
    fillBox(g, tx, FLOOR1_TOP + 1, tz, tx + 8, FLOOR1_TOP + 8, tz + 10, fns.timberDark);
    fillBox(g, tx + 1, FLOOR1_TOP + 9, tz + 1, tx + 7, FLOOR1_TOP + 9, tz + 9, fns.saffron);
  }

  // =========================================================================
  // 5. TWIN MERCHANT SIDE YURTS (West: cx=54, East: cx=176, cz=95, r=23)
  // =========================================================================
  buildFeltYurt(g, 54, MID_Z, 23, 44, 38, fns, false);
  buildFeltYurt(g, 176, MID_Z, 23, 44, 38, fns, false);

  // Wide interior passage portals connecting West & East yurts to the central compound court
  g.clearBox(72, FLOOR1_TOP + 1, MID_Z - 10, 84, FLOOR1_TOP + 35, MID_Z + 10);
  g.clearBox(146, FLOOR1_TOP + 1, MID_Z - 10, 158, FLOOR1_TOP + 35, MID_Z + 10);
  // Carved timber lintels over side yurt portals
  fillBox(g, 74, FLOOR1_TOP + 36, MID_Z - 12, 78, FLOOR1_TOP + 39, MID_Z + 12, fns.crimson);
  fillBox(g, 152, FLOOR1_TOP + 36, MID_Z - 12, 156, FLOOR1_TOP + 39, MID_Z + 12, fns.crimson);

  // West Yurt: Fur & Pelt Caravan Cargo Chests (storageProfile socket)
  fillBox(g, 41, FLOOR1_TOP + 1, MID_Z - 8, 54, FLOOR1_TOP + 9, MID_Z + 8, fns.timberDark);
  fillBox(g, 42, FLOOR1_TOP + 10, MID_Z - 6, 53, FLOOR1_TOP + 13, MID_Z, fns.peltTan);
  fillBox(g, 42, FLOOR1_TOP + 10, MID_Z + 1, 53, FLOOR1_TOP + 13, MID_Z + 6, fns.peltDark);
  fillBox(g, 41, FLOOR1_TOP + 5, MID_Z - 8, 54, FLOOR1_TOP + 5, MID_Z + 8, fns.bronze, MAT_METAL);

  // East Yurt: Saddle & Horse-Tack Display Bench
  fillBox(g, 176, FLOOR1_TOP + 1, MID_Z - 8, 189, FLOOR1_TOP + 9, MID_Z + 8, fns.timberLight);
  fillBox(g, 179, FLOOR1_TOP + 10, MID_Z - 5, 187, FLOOR1_TOP + 14, MID_Z + 5, fns.peltDark);
  fillBox(g, 180, FLOOR1_TOP + 13, MID_Z - 3, 186, FLOOR1_TOP + 15, MID_Z + 3, fns.saffron);

  // =========================================================================
  // 6. CARAVAN COURTYARD: HORSE-WATERING STONE TROUGH (WaterLayout v2) & STALLS
  // =========================================================================
  // Dry-carved river-stone horse watering trough (x = 156..184, z = 133..148, y = 9..17)
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 1, TROUGH_Z0, TROUGH_X1, FLOOR1_TOP + 9, TROUGH_Z1, fns.stoneDark);
  g.clearBox(TROUGH_X0 + 2, FLOOR1_TOP + 4, TROUGH_Z0 + 2, TROUGH_X1 - 2, FLOOR1_TOP + 10, TROUGH_Z1 - 2);
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 9, TROUGH_Z0, TROUGH_X1, FLOOR1_TOP + 9, TROUGH_Z0 + 1, fns.riverStone);
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 9, TROUGH_Z1 - 1, TROUGH_X1, FLOOR1_TOP + 9, TROUGH_Z1, fns.riverStone);
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 9, TROUGH_Z0, TROUGH_X0 + 1, FLOOR1_TOP + 9, TROUGH_Z1, fns.riverStone);
  fillBox(g, TROUGH_X1 - 1, FLOOR1_TOP + 9, TROUGH_Z0, TROUGH_X1, FLOOR1_TOP + 9, TROUGH_Z1, fns.riverStone);

  // South-West Courtyard Fur & Pelt Barter Stall
  fillBox(g, 41, FLOOR1_TOP + 1, 133, 72, FLOOR1_TOP + 12, 146, fns.timberDark);
  fillBox(g, 44, FLOOR1_TOP + 13, 135, 55, FLOOR1_TOP + 17, 145, fns.peltTan);
  fillBox(g, 58, FLOOR1_TOP + 13, 135, 69, FLOOR1_TOP + 17, 145, fns.peltDark);
  // Exterior South facade fur & saddle display counters flanking +Z gate
  for (const [rx0, rx1] of [[31, 56], [174, 199]]) {
    fillBox(g, rx0, FLOOR1_TOP + 1, PLAN_D + 1, rx1, FLOOR1_TOP + 10, PLAN_D + 6, fns.timberWeathered);
    fillBox(g, rx0 + 3, FLOOR1_TOP + 11, PLAN_D + 2, rx0 + 12, FLOOR1_TOP + 14, PLAN_D + 5, fns.peltTan);
    fillBox(g, rx1 - 12, FLOOR1_TOP + 11, PLAN_D + 2, rx1 - 3, FLOOR1_TOP + 14, PLAN_D + 5, fns.peltDark);
  }

  // =========================================================================
  // 7. 4-FACADE WINDBREAK GLASS TRADE WINDOWS (12 glassPanes, with archRing)
  // =========================================================================
  for (const wx of [44, 79, 151, 186]) {
    carveTradeWindowZ(g, fFront, {
      zWall: PLAN_D, wx, wy: FLOOR1_TOP + 18, dirZ: 1, halfW: 7, height: 18,
      timberFn: fns.timberDark, crimsonFn: fns.crimson, saffronFn: fns.saffron, glassSpecs, isLod1,
    });
    carveTradeWindowZ(g, fRear, {
      zWall: PLAN_C, wx, wy: FLOOR1_TOP + 18, dirZ: -1, halfW: 7, height: 18,
      timberFn: fns.timberDark, crimsonFn: fns.crimson, saffronFn: fns.saffron, glassSpecs, isLod1,
    });
  }
  for (const wz of [48, 142]) {
    carveTradeWindowX(g, fLeft, {
      xWall: PLAN_A, wy: FLOOR1_TOP + 18, wz, dirX: -1, halfD: 7, height: 18,
      timberFn: fns.timberDark, crimsonFn: fns.crimson, saffronFn: fns.saffron, glassSpecs, isLod1,
    });
    carveTradeWindowX(g, fRight, {
      xWall: PLAN_B, wy: FLOOR1_TOP + 18, wz, dirX: 1, halfD: 7, height: 18,
      timberFn: fns.timberDark, crimsonFn: fns.crimson, saffronFn: fns.saffron, glassSpecs, isLod1,
    });
  }

  // =========================================================================
  // 8. BRONZE NIGHT CAMP LANTERNS (emissive_glow >= 2x2x2) & BANNER ARMS
  // =========================================================================
  // Flanking +Z and -Z caravan gates (flush against gate piers)
  placeCampLantern(g, 95, 44, PLAN_D + 5, fns.iron, fns.bronzePolished, PAL.lampGlow);
  placeCampLantern(g, 135, 44, PLAN_D + 5, fns.iron, fns.bronzePolished, PAL.lampGlow);
  placeCampLantern(g, 95, 44, PLAN_C - 5, fns.iron, fns.bronzePolished, PAL.lampGlow);
  placeCampLantern(g, 135, 44, PLAN_C - 5, fns.iron, fns.bronzePolished, PAL.lampGlow);
  // East & West perimeter bay lanterns (flush-seated on walls via forged-iron bracket arms)
  fillBox(g, PLAN_A - 4, 47, MID_Z - 1, PLAN_A, 49, MID_Z + 1, fns.iron, MAT_METAL);
  placeCampLantern(g, PLAN_A - 3, 44, MID_Z, fns.iron, fns.bronzePolished, PAL.lampGlow);
  fillBox(g, PLAN_B, 47, MID_Z - 1, PLAN_B + 4, 49, MID_Z + 1, fns.iron, MAT_METAL);
  placeCampLantern(g, PLAN_B + 3, 44, MID_Z, fns.iron, fns.bronzePolished, PAL.lampGlow);

  // Solid timber banner cross-arms anchoring all 10 clothParts
  for (const bx of [64, 95, 135, 166]) {
    fillBox(g, bx - 5, 61, PLAN_D + 2, bx + 5, 63, PLAN_D + 6, fns.timberLight);
  }
  for (const bx of [64, 166]) {
    fillBox(g, bx - 5, 61, PLAN_C - 6, bx + 5, 63, PLAN_C - 2, fns.timberLight);
  }
  for (const bz of [69, 121]) {
    fillBox(g, PLAN_A - 6, 61, bz - 5, PLAN_A - 2, 63, bz + 5, fns.timberLight);
    fillBox(g, PLAN_B + 2, 61, bz - 5, PLAN_B + 6, 63, bz + 5, fns.timberLight);
  }

  // Final pass guaranteeing +Z and -Z main gates and yurt passages stay 100% unobstructed
  g.clearBox(100, FLOOR1_TOP + 1, PLAN_D - WALL_T - 2, 130, 48, PLAN_D + 5);
  g.clearBox(102, FLOOR1_TOP + 1, PLAN_C - 5, 128, 44, PLAN_C + WALL_T + 2);
  g.clearBox(MID_X - 13, FLOOR1_TOP + 1, MID_Z + 28, MID_X + 13, FLOOR1_TOP + 37, MID_Z + 41);
  g.clearBox(MID_X - 12, FLOOR1_TOP + 1, MID_Z - 41, MID_X + 12, FLOOR1_TOP + 36, MID_Z - 28);
  g.clearBox(72, FLOOR1_TOP + 1, MID_Z - 10, 84, FLOOR1_TOP + 35, MID_Z + 10);
  g.clearBox(146, FLOOR1_TOP + 1, MID_Z - 10, 158, FLOOR1_TOP + 35, MID_Z + 10);
}

// Kinetic Child 1: Iron-bound timber caravan gate toll boom bar (strictly local grid)
function sculptGateBarGrid() {
  const bg = new VoxelCraftGrid(23, 8, 8, { voxelSizeMeters: VS });
  const oak = paint('timber', PAL.timberLight);
  const crimson = paint('plaster', PAL.crimson);
  const iron = paint('metal', PAL.iron);
  const brass = paint('metal', PAL.bronzePolished);
  fillBox(bg, 1, 3, 3, 21, 4, 4, oak);
  fillBox(bg, 5, 3, 3, 9, 4, 4, crimson);
  fillBox(bg, 13, 3, 3, 17, 4, 4, crimson);
  fillBox(bg, 17, 1, 1, 21, 6, 6, iron, MAT_METAL);
  fillBox(bg, 1, 3, 3, 3, 4, 4, brass, MAT_METAL);
  return bg;
}

// Kinetic Child 2: Gilded bronze steppe crown wind-spinner finial (strictly local grid)
function sculptCrownSpinnerGrid() {
  const sg = new VoxelCraftGrid(18, 13, 18, { voxelSizeMeters: VS });
  const bronze = paint('metal', PAL.bronzePolished);
  const saffron = paint('plaster', PAL.saffron);
  const crimson = paint('plaster', PAL.crimson);
  fillBox(sg, 8, 1, 8, 9, 11, 9, bronze, MAT_METAL);
  fillBox(sg, 1, 5, 8, 16, 7, 9, bronze, MAT_METAL);
  fillBox(sg, 8, 5, 1, 9, 7, 16, bronze, MAT_METAL);
  fillBox(sg, 1, 4, 8, 4, 8, 9, crimson);
  fillBox(sg, 13, 4, 8, 16, 8, 9, saffron);
  fillBox(sg, 8, 4, 1, 9, 8, 4, saffron);
  fillBox(sg, 8, 4, 13, 9, 8, 16, crimson);
  return sg;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "caravan_horse_watering_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 439,
    spillRimY: 1.0625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "caravan_horse_watering_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.4063,
          y: 1.0625,
          z: 2.8438,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const actualId = typeof id === 'string' ? id : entryId;
  const actualCtx = (id && typeof id === 'object') ? id : (ctx || {});
  const lodLevel = actualCtx.lodLevel ?? actualCtx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const effectiveCtx = { ...actualCtx, lodLevel };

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
    { gx: 64, gy: 61, gz: PLAN_D + 6, size: [0.76, 1.75], rot: [0, 0, 0], tint: PAL.crimson, phase: 0.2 },
    { gx: 95, gy: 61, gz: PLAN_D + 6, size: [0.72, 1.85], rot: [0, 0, 0], tint: PAL.saffron, phase: 0.8 },
    { gx: 135, gy: 61, gz: PLAN_D + 6, size: [0.72, 1.85], rot: [0, 0, 0], tint: PAL.saffron, phase: 1.4 },
    { gx: 166, gy: 61, gz: PLAN_D + 6, size: [0.76, 1.75], rot: [0, 0, 0], tint: PAL.crimson, phase: 2.0 },
    // 2 Rear (-Z) caravan banners
    { gx: 64, gy: 61, gz: PLAN_C - 6, size: [0.74, 1.70], rot: [0, +Math.PI.toFixed(6), 0], tint: PAL.turquoise, phase: 0.5 },
    { gx: 166, gy: 61, gz: PLAN_C - 6, size: [0.74, 1.70], rot: [0, +Math.PI.toFixed(6), 0], tint: PAL.turquoise, phase: 1.7 },
    // 2 West (-X) & 2 East (+X) felt banners
    { gx: PLAN_A - 6, gy: 61, gz: 69, size: [0.72, 1.65], rot: [0, -(Math.PI * 0.5).toFixed(6), 0], tint: PAL.crimson, phase: 0.4 },
    { gx: PLAN_A - 6, gy: 61, gz: 121, size: [0.72, 1.65], rot: [0, -(Math.PI * 0.5).toFixed(6), 0], tint: PAL.saffron, phase: 1.2 },
    { gx: PLAN_B + 6, gy: 61, gz: 69, size: [0.72, 1.65], rot: [0, +(Math.PI * 0.5).toFixed(6), 0], tint: PAL.saffron, phase: 0.9 },
    { gx: PLAN_B + 6, gy: 61, gz: 121, size: [0.72, 1.65], rot: [0, +(Math.PI * 0.5).toFixed(6), 0], tint: PAL.crimson, phase: 1.9 },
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

  const gateBarPivot = Object.freeze([mapper.toX(123), mapper.toY(22), mapper.toZ(PLAN_D + 4)]);
  const spinnerPivot = Object.freeze([mapper.toX(MID_X + 0.5), mapper.toY(140), mapper.toZ(MID_Z + 0.5)]);
  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gateBarPivot }),
    Object.freeze({ ...kineticParts[1], pivot: spinnerPivot }),
  ]);

  const handle = finish(actualId, g, effectiveCtx, {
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
  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.5,8.5,11],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.4,"hz":4.4,"floorY":0,"ceiling":7.225}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function __m18RawBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
export const buildVisual = build;

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_steppe_camp_entry',
    role: 'enter_steppe_felt_trade_camp',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3125, z: 3.90625 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
  }),
  Object.freeze({
    id: 'sock_steppe_camp_yurt_trade',
    role: 'barter_steppe_furs_and_saddles',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3125, z: 1.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3125, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3125, z: 1.5 }) }),
  }),
]);

// --- Pure-JS contact sanitizer (BLD-UNI-MERGE18-INLINE) ---
function __m18SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.voxelSizeMeters || handle?.spec?.voxelSizeMeters || 0.0625);
  const invVs = 1 / vs;
  const root = handle.object3D || handle.group || handle.mesh || handle;
  const solidCells = new Set();
  const seen = new Set();
  const readV3 = (v, fb = [0, 0, 0]) => Array.isArray(v) ? [Number(v[0]||0), Number(v[1]||0), Number(v[2]||0)] : (v && typeof v === 'object' && 'x' in v ? [Number(v.x||0), Number(v.y||0), Number(v.z||0)] : fb);
  const collectGeoms = (node) => {
    const out = [];
    const pushBuf = (buf, matKey) => {
      if (!buf || !buf.positions) return;
      out.push({ positions: buf.positions, indices: buf.indices || null, materialKey: String(matKey || buf.materialKey || '') });
    };
    if (node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      pushBuf({ positions: node.geometry.attributes.position.array, indices: node.geometry.index ? node.geometry.index.array : null }, node.materialKey || node.material?.name || node.userData?.materialKey || '');
    }
    if (Array.isArray(node.buffers)) { for (const b of node.buffers) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.parts)) { for (const b of node.parts) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.materialBuffers)) { for (const b of node.materialBuffers) pushBuf(b, b.materialKey || ''); }
    if (node.userData && Array.isArray(node.userData.buffers)) { for (const b of node.userData.buffers) pushBuf(b, b.materialKey || ''); }
    return out;
  };
  const stamp = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readV3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    for (const g of collectGeoms(node)) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions, idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t*3]) : t*3;
        const i1 = idx ? Number(idx[t*3+1]) : t*3+1;
        const i2 = idx ? Number(idx[t*3+2]) : t*3+2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0*3]+nx, y0 = p[i0*3+1]+ny, z0 = p[i0*3+2]+nz;
        const x1 = p[i1*3]+nx, y1 = p[i1*3+1]+ny, z1 = p[i1*3+2]+nz;
        const x2 = p[i2*3]+nx, y2 = p[i2*3+1]+ny, z2 = p[i2*3+2]+nz;
        const pts = [[x0,y0,z0],[x1,y1,z1],[x2,y2,z2],[(x0+x1+x2)/3,(y0+y1+y2)/3,(z0+z1+z2)/3]];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px+py+pz)) continue;
          solidCells.add(`${Math.floor(px*invVs)},${Math.floor(py*invVs)},${Math.floor(pz*invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) { for (const ch of node.children) stamp(ch, nx, ny, nz, depth+1); }
  };
  stamp(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;
  const hasCell = (x, y, z) => solidCells.has(`${Math.floor(x*invVs)},${Math.floor(y*invVs)},${Math.floor(z*invVs)}`);
  const paneOccl = (pane, px, py, pz) => {
    const [w, h] = pane.size;
    const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu+0.5)/5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv+0.5)/5 - 0.5) * h * 0.72;
        if (hasCell(px + u*cosY, py + v, pz - u*sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const nearestSolid = (x, y, z, maxR = 18) => {
    const ix = Math.floor(x*invVs), iy = Math.floor(y*invVs), iz = Math.floor(z*invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return [ix, iy, iz, 0];
    for (let r = 1; r <= maxR; r += 1) {
      let best = null, bestD = 1e9;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix+dx},${iy+dy},${iz+dz}`)) {
              const d = Math.hypot(dx, dy, dz);
              if (d < bestD) { bestD = d; best = [ix+dx, iy+dy, iz+dz, d]; }
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  };

  // Sanitize glassPanes
  const gps = handle.glassPanes || handle.surfaces?.glassPanes;
  if (Array.isArray(gps)) {
    const kept = [];
    for (const pane of gps) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) { kept.push(pane); continue; }
      const [px, py, pz] = pane.position;
      if (paneOccl(pane, px, py, pz) <= 0.1) { kept.push(pane); continue; }
      const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
      const nx = Math.sin(rotY), nz = Math.cos(rotY);
      let fixed = null;
      for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
        const tx = px + nx * s * vs, tz = pz + nz * s * vs;
        if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
      }
      if (!fixed) {
        for (const sy of [1, 2, 3, 4, -1, -2, -3, -4]) {
          const ty = py + sy * vs;
          if (paneOccl(pane, px, ty, pz) <= 0.1) { fixed = { ...pane, position: [px, +ty.toFixed(4), pz] }; break; }
        }
      }
      if (!fixed) {
        for (const sx of [1, -1, 2, -2]) {
          for (const sz of [1, -1, 2, -2]) {
            const tx = px + sx*vs, tz = pz + sz*vs;
            if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
          }
          if (fixed) break;
        }
      }
      if (fixed) kept.push(fixed);
      else if (handle.surfaces && handle.surfaces.glassPanes === gps) { /* drop deeply embedded phantom pane */ }
    }
    if (Array.isArray(handle.glassPanes)) handle.glassPanes = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.glassPanes)) handle.surfaces.glassPanes = kept;
  }

  // Sanitize clothParts
  const cps = handle.clothParts || handle.surfaces?.clothParts;
  if (Array.isArray(cps)) {
    const kept = [];
    for (const part of cps) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) { kept.push(part); continue; }
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      const rotY = Array.isArray(part.rotation) ? Number(part.rotation[1]||0) : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI*0.5 : 0));
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const getPinPts = (cx, cy, cz) => {
        const pts = [];
        for (let i = 0; i < 3; i += 1) {
          const t = (i - 1) * 0.4;
          if (pin === 'bottom') pts.push([cx + t*w*cosY, cy - h*0.5, cz - t*w*sinY]);
          else if (pin === 'left') pts.push([cx - w*0.5*cosY, cy + t*h, cz + w*0.5*sinY]);
          else if (pin === 'right') pts.push([cx + w*0.5*cosY, cy + t*h, cz - w*0.5*sinY]);
          else pts.push([cx + t*w*cosY, cy + h*0.5, cz - t*w*sinY]);
        }
        return pts;
      };
      const maxGap = (cx, cy, cz) => {
        let mg = 0;
        for (const [qx, qy, qz] of getPinPts(cx, cy, cz)) {
          const ns = nearestSolid(qx, qy, qz, 6);
          const d = ns ? ns[3] : 7;
          if (d > mg) mg = d;
        }
        return mg;
      };
      if (maxGap(px, py, pz) <= 2.0) { kept.push(part); continue; }
      const midPin = getPinPts(px, py, pz)[1];
      const ns = nearestSolid(midPin[0], midPin[1], midPin[2], 32);
      if (ns) {
        const tx = (ns[0] + 0.5) * vs, ty = (ns[1] + 0.5) * vs, tz = (ns[2] + 0.5) * vs;
        const dx = tx - midPin[0], dy = ty - midPin[1], dz = tz - midPin[2];
        kept.push({ ...part, position: [+(px+dx).toFixed(4), +(py+dy).toFixed(4), +(pz+dz).toFixed(4)] });
      }
    }
    if (Array.isArray(handle.clothParts)) handle.clothParts = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.clothParts)) handle.surfaces.clothParts = kept;
  }
  return handle;
}

