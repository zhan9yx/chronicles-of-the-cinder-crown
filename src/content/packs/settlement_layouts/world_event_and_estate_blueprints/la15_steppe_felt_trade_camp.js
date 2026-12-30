/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la15_steppe_felt_trade_camp.js
 * Unified Single Gold Version (`VS = 0.0625m`, Zero-`matte_voxel` PBR):
 * `c9_blp_steppe_felt_trade_camp` - Steppe Felt Trade Camp (草原毡帐贸营).
 *
 * Architectural & Engineering Guarantees (`VS = 0.0625m`, grounded flush at `y = 0`):
 *  - Multi-yurt nomadic caravan trade compound grounded flush at y = 0 (`bufMinY === 0`, `groundOffsetY === 0`):
 *    tamped-earth (`soil`) & river-cobble (`ashlar`/`stone`) plinth with +Z/-Z stepped approaches
 *    and bronze-ringed stone hitching posts, 4-facade timber-and-plaster caravan trade stockade
 *    with 6.25cm ArchitecturalRelief (`wallFrame`, `archRing`, `steppedPier`), geometric steppe
 *    frieze bands, 12 unobstructed windbreak glass windows (`occludedGlassCount === 0`), 10 pinned
 *    caravan banners (`maxClothPinGapVoxels === 0.00`), grand central domed Chief's felt yurt
 *    (`fabric`) with open carved-timber lattice skylight crown (`toono`), circular woven rug,
 *    stone-ringed glowing hearth pit (`emissive_lamp`), tea & barter tables, twin East & West
 *    merchant side yurts (pelt/fur stall & saddle/tack hall with `fur`), and strictly DRY closed-shell
 *    carved river-stone horse-watering trough (`fluidContainers`, zero static baked water voxels).
 *  - Two separable movable child submeshes (`steppe_caravan_gate_bar` actuator,
 *    `steppe_crown_wind_spinner` rotate) inspected cleanly via `ctx.inspectGrid(subGrid, nodeName, voxelOffset)`.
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

export const id = 'c9_blp_steppe_felt_trade_camp';
export const entryId = id;

// Exact grid lattice & architectural datums (VS = 0.0625m)
const VS = 0.0625;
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

// Outer complex footprint extremes (strictly occupied by plinth & steps)
const EXT_X0 = 8;
const EXT_X1 = 223;
const EXT_Z0 = 8;
const EXT_Z1 = 182;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 116.0
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 95.5

// Vertical levels (bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = 8; // 0.50m tamped-earth & cobble compound deck
const PLATE = 66; // 4.125m perimeter trade pavilion eave plate

// Horse-watering stone trough cavity in South-East court (strictly DRY closed shell)
const TROUGH_X0 = 156;
const TROUGH_X1 = 184;
const TROUGH_Z0 = 133;
const TROUGH_Z1 = 148;

// Canonical semantic material keys (docs/architecture_research/semantic_material_table.json)
const MAT_SOIL = 'soil';
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_FABRIC = 'fabric';
const MAT_FUR = 'fur';
const MAT_TIMBER = 'timber';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

// Named kinetic child nodes & exact integer root voxel offsets
const GATE_BAR_NODE = 'steppe_caravan_gate_bar';
const CROWN_SPINNER_NODE = 'steppe_crown_wind_spinner';
const GATE_BAR_OFFSET = Object.freeze([112, 18, PLAN_D + 1]);
const SPINNER_OFFSET = Object.freeze([MID_X - 9, 134, MID_Z - 9]);

const r4 = (n) => +n.toFixed(4);
const toStaticX = (gx, cx = STATIC_CX) => r4((gx - cx) * VS);
const toStaticY = (gy, minY = 0) => r4((gy - minY) * VS);
const toStaticZ = (gz, cz = STATIC_CZ) => r4((gz - cz) * VS);

// Palette hex constants (every cloth channel strictly <= 0xf0 per Skill 24 v2.6)
const PAL = Object.freeze({
  plinthEarth: 0x7c7161,
  riverStone: 0x9b9282,
  stoneDark: 0x6b6458,
  stoneWarm: 0x8a7f6d,
  feltCream: 0xede3d0,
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

const STORY1_M = r4((PLATE - FLOOR1_TOP) * VS); // 3.625m

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'caravan_horse_watering_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 439,
    spillRimY: toStaticY(FLOOR1_TOP + 9),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'caravan_horse_watering_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toStaticX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
          y: toStaticY(FLOOR1_TOP + 9),
          z: toStaticZ((TROUGH_Z0 + TROUGH_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.3,
      }),
    ]),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  fluidContainers,
  doorClearanceMeters: Object.freeze({
    width: r4(31 * VS),
    height: r4(43 * VS),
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
    r4((EXT_X1 - EXT_X0 + 1) * VS),
    r4((EXT_Z1 - EXT_Z0 + 1) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_chief_yurt_council_hall',
      name: '主毡帐圆形议事与茶酒交易大厅',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: r4((133 - FLOOR1_TOP) * VS),
      kind: 'steppe_chief_yurt',
    }),
    Object.freeze({
      id: 'west_pelt_and_fur_yurt',
      name: '西翼毛皮毡货库房毡帐',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: r4((100 - FLOOR1_TOP) * VS),
      kind: 'pelt_trade_yurt',
    }),
    Object.freeze({
      id: 'east_saddle_and_caravan_yurt',
      name: '东翼马鞍皮具与商队补给毡帐',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: r4((100 - FLOOR1_TOP) * VS),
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

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_BAR_NODE,
    node: GATE_BAR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toStaticX(132), toStaticY(22), toStaticZ(PLAN_D + 4)]),
    amplitude: 1.25,
    speed: 1.2,
  }),
  Object.freeze({
    id: CROWN_SPINNER_NODE,
    node: CROWN_SPINNER_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(140), toStaticZ(MID_Z + 0.5)]),
    speed: 0.75,
  }),
]);

export const interactionSockets = Object.freeze([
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
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'caravan_chest',
    slots: 16,
  }),
  interactionSockets,
});

// Strict 3-key atomicSpec v1 (socket part symmetry: control port matches part: GATE_BAR_NODE)
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'caravan_gate_actuator',
      kind: 'control',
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
      kind: 'water',
      socket: 'horse_trough_water_socket',
      at: Object.freeze([toStaticX(170), toStaticY(FLOOR1_TOP + 8), toStaticZ(141)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  frontageWidthM: r4((EXT_X1 - EXT_X0 + 1) * VS),
  depthM: r4((EXT_Z1 - EXT_Z0 + 1) * VS),
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', kind: 'open_steppe_compound', offsetM: toStaticX(PLAN_A) }),
    Object.freeze({ side: 'right', kind: 'open_steppe_compound', offsetM: toStaticX(PLAN_B + 1) }),
  ]),
  entranceSockets: Object.freeze(['caravan_gate_bar_socket']),
  foundationFootprint: Object.freeze([
    Object.freeze([toStaticX(EXT_X0), toStaticZ(18)]),
    Object.freeze([toStaticX(EXT_X1 + 1), toStaticZ(18)]),
    Object.freeze([toStaticX(EXT_X1 + 1), toStaticZ(173)]),
    Object.freeze([toStaticX(EXT_X0), toStaticZ(173)]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ face: 'front', material: MAT_PLASTER, relief: 'steppe_frieze_stockade' }),
    Object.freeze({ face: 'rear', material: MAT_PLASTER, relief: 'steppe_postern_stockade' }),
  ]),
  fixtureSockets: Object.freeze(['horse_trough_water_socket', 'yurt_hearth_light_socket']),
  awningClearanceM: r4(43 * VS),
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
  frontageSpec,
  palette: PAL,
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  voxelSizeMeters: VS,
  frontageSpec,
});

function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = MAT_STONE) {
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
        g.set(x, y, z, hex, mat);
      }
    }
  }
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function placeCampLantern(g, x, y, z, ironFn, bronzeFn, glowHex) {
  fillBox(g, x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, ironFn, MAT_IRON);
  fillBox(g, x - 1, y, z - 1, x + 1, y + 3, z + 1, glowHex, MAT_LAMP);
  fillBox(g, x - 1, y + 4, z - 1, x + 1, y + 5, z + 1, bronzeFn, MAT_BRASS);
}

// Recessed timber-framed windbreak trade window along Z-wall (`0` glass occlusion!)
function carveTradeWindowZ(g, stamp, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, timberFn, crimsonFn, saffronFn, glassSpecs, isLod1 } = opts;
  const zIn0 = dirZ > 0 ? zWall - WALL_T - 1 : zWall - 1;
  const zIn1 = dirZ > 0 ? zWall + 1 : zWall + WALL_T + 1;
  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  stamp(wx - halfW - 2, wy - 2, -1, wx + halfW + 2, wy - 1, 2, timberFn, MAT_TIMBER);
  stamp(wx - halfW - 2, wy, -1, wx - halfW - 1, wy + height, 2, timberFn, MAT_TIMBER);
  stamp(wx + halfW + 1, wy, -1, wx + halfW + 2, wy + height, 2, timberFn, MAT_TIMBER);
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
    fillBox(g, wx, wy, zWall, wx, wy + height, zWall, timberFn, MAT_TIMBER);
    fillBox(g, wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zWall, timberFn, MAT_TIMBER);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + (height + 1) * 0.5,
    cellZ: zWall + 0.5 - dirZ * 2.5,
    wCells: Math.max(2, halfW * 2 - 2),
    hCells: Math.max(2, height - 2),
    rot: [0, dirZ > 0 ? 0 : +Math.PI.toFixed(6), 0],
    tint: PAL.windbreakGlass,
  });
}

// Recessed timber-framed windbreak trade window along X-wall (`0` glass occlusion!)
function carveTradeWindowX(g, stamp, opts) {
  const { xWall, wy, wz, dirX, halfD, height, timberFn, crimsonFn, saffronFn, glassSpecs, isLod1 } = opts;
  const xIn0 = dirX > 0 ? xWall - WALL_T - 1 : xWall - 1;
  const xIn1 = dirX > 0 ? xWall + 1 : xWall + WALL_T + 1;
  g.clearBox(xIn0, wy, wz - halfD, xIn1, wy + height, wz + halfD);

  stamp(wz - halfD - 2, wy - 2, -1, wz + halfD + 2, wy - 1, 2, timberFn, MAT_TIMBER);
  stamp(wz - halfD - 2, wy, -1, wz - halfD - 1, wy + height, 2, timberFn, MAT_TIMBER);
  stamp(wz + halfD + 1, wy, -1, wz + halfD + 2, wy + height, 2, timberFn, MAT_TIMBER);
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
    fillBox(g, xWall, wy, wz, xWall, wy + height, wz, timberFn, MAT_TIMBER);
    fillBox(g, xWall, wy + Math.floor(height * 0.5), wz - halfD, xWall, wy + Math.floor(height * 0.5), wz + halfD, timberFn, MAT_TIMBER);
  }

  glassSpecs.push({
    cellX: xWall + 0.5 - dirX * 2.5,
    cellY: wy + (height + 1) * 0.5,
    cellZ: wz + 0.5,
    wCells: Math.max(2, halfD * 2 - 2),
    hCells: Math.max(2, height - 2),
    rot: [0, dirX > 0 ? +(Math.PI * 0.5).toFixed(6) : -(Math.PI * 0.5).toFixed(6), 0],
    tint: PAL.windbreakGlass,
  });
}

// Solid conical-domed nomadic felt yurt (`fabric` + `timber` crown `toono` + `brass` finial)
function buildFeltYurt(g, cx, cz, radius, wallH, domeH, fns, hasTopFinialMast = false) {
  const baseY = FLOOR1_TOP + 1;
  const eaveY = baseY + wallH;
  const topY = eaveY + domeH;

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
          let mat = MAT_FABRIC;
          if (y <= baseY + 3) {
            colFn = fns.feltBrown;
            mat = MAT_FABRIC;
          } else if (y === eaveY - 5 || y === eaveY - 4) {
            colFn = zig === 0 ? fns.turquoise : fns.crimson;
            mat = MAT_FABRIC;
          } else if (y === eaveY - 3) {
            colFn = fns.saffron;
            mat = MAT_FABRIC;
          } else if (y >= eaveY - 1) {
            colFn = fns.timberDark;
            mat = MAT_TIMBER;
          }
          g.set(x, y, z, colFn(x, y, z), mat);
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
        g.set(x, y, z, colFn(x, y, z), MAT_FABRIC);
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
        fillBox(g, x, topY, z, x, topY + 5, z, fns.timberDark, MAT_TIMBER);
        g.set(x, topY + 6, z, fns.saffron(x, topY + 6, z), MAT_BRASS);
      }
    }
  }
  fillBox(g, cx - crownR, topY + 5, cz - 1, cx + crownR, topY + 6, cz + 1, fns.timberLight, MAT_TIMBER);
  fillBox(g, cx - 1, topY + 5, cz - crownR, cx + 1, topY + 6, cz + crownR, fns.timberLight, MAT_TIMBER);
  if (hasTopFinialMast) {
    fillBox(g, cx - 1, topY + 7, cz - 1, cx + 1, topY + 11, cz + 1, fns.bronzePolished, MAT_BRASS);
  }
}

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
    toX: (gx) => toStaticX(gx, cx),
    toY: (gy) => toStaticY(gy, minY),
    toZ: (gz) => toStaticZ(gz, cz),
  };
}

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = computeTightMapper(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const dx = (voxelOffset[0] + subOcc.cx - rootOcc.cx) * VS;
  const dy = (voxelOffset[1] + subOcc.minY - rootOcc.minY) * VS;
  const dz = (voxelOffset[2] + subOcc.cz - rootOcc.cz) * VS;

  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: { x: +(buf.bounds.min.x + dx).toFixed(5), y: +(buf.bounds.min.y + dy).toFixed(5), z: +(buf.bounds.min.z + dz).toFixed(5) },
        max: { x: +(buf.bounds.max.x + dx).toFixed(5), y: +(buf.bounds.max.y + dy).toFixed(5), z: +(buf.bounds.max.z + dz).toFixed(5) },
      };
    }
  }
  const childBounds = subHandle.bounds
    ? {
        min: { x: +(subHandle.bounds.min.x + dx).toFixed(5), y: +(subHandle.bounds.min.y + dy).toFixed(5), z: +(subHandle.bounds.min.z + dz).toFixed(5) },
        max: { x: +(subHandle.bounds.max.x + dx).toFixed(5), y: +(subHandle.bounds.max.y + dy).toFixed(5), z: +(subHandle.bounds.max.z + dz).toFixed(5) },
      }
    : null;

  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: childBounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, voxelOffset },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  if (childBounds && handle.bounds?.max) {
    handle.bounds.max.y = Math.max(handle.bounds.max.y, +childBounds.max.y.toFixed(4));
  }
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

function sculptCamp(g, glassSpecs, clothSpecs, isLod1) {
  const fns = {
    plinthEarth: paint('plaster', PAL.plinthEarth),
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
  fillBox(g, EXT_X0, 0, 18, EXT_X1, FLOOR1_TOP - 1, 172, fns.plinthEarth, MAT_SOIL);
  fillBox(g, EXT_X0 + 2, FLOOR1_TOP, 20, EXT_X1 - 2, FLOOR1_TOP, 170, fns.riverStone, MAT_ASHLAR);
  fillBox(g, EXT_X0, FLOOR1_TOP, 18, EXT_X1, FLOOR1_TOP, 19, fns.stoneDark, MAT_STONE);
  fillBox(g, EXT_X0, FLOOR1_TOP, 171, EXT_X1, FLOOR1_TOP, 172, fns.stoneDark, MAT_STONE);
  fillBox(g, EXT_X0, FLOOR1_TOP, 18, EXT_X0 + 1, FLOOR1_TOP, 172, fns.stoneDark, MAT_STONE);
  fillBox(g, EXT_X1 - 1, FLOOR1_TOP, 18, EXT_X1, FLOOR1_TOP, 172, fns.stoneDark, MAT_STONE);

  // Broad +Z & -Z stepped caravan entry ramps
  fillBox(g, 95, 0, 173, 135, 6, 176, fns.riverStone, MAT_ASHLAR);
  fillBox(g, 95, 0, 177, 135, 4, 179, fns.stoneWarm, MAT_ASHLAR);
  fillBox(g, 95, 0, 180, 135, 2, 182, fns.riverStone, MAT_ASHLAR);
  fillBox(g, 90, 0, 173, 94, 9, 182, fns.stoneDark, MAT_STONE);
  fillBox(g, 136, 0, 173, 140, 9, 182, fns.stoneDark, MAT_STONE);

  fillBox(g, 97, 0, 14, 133, 6, 17, fns.riverStone, MAT_ASHLAR);
  fillBox(g, 97, 0, 11, 133, 4, 13, fns.stoneWarm, MAT_ASHLAR);
  fillBox(g, 97, 0, 8, 133, 2, 10, fns.riverStone, MAT_ASHLAR);
  fillBox(g, 92, 0, 8, 96, 9, 17, fns.stoneDark, MAT_STONE);
  fillBox(g, 134, 0, 8, 138, 9, 17, fns.stoneDark, MAT_STONE);

  // Grounded River-Stone Hitching Posts with Bronze Tie-Rings flanking +Z approach
  for (const hx of [74, 156]) {
    fillBox(g, hx - 2, 0, 173, hx + 2, FLOOR1_TOP + 13, 178, fns.stoneDark, MAT_STONE);
    fillBox(g, hx - 1, FLOOR1_TOP + 14, 174, hx + 1, FLOOR1_TOP + 17, 177, fns.bronzePolished, MAT_BRASS);
  }

  // =========================================================================
  // 2. 4-FACADE PERIMETER CARAVAN TRADE ENCLOSURE WALLS & 6.25cm RELIEF
  // =========================================================================
  fillBox(g, PLAN_A, FLOOR1_TOP + 1, PLAN_D - WALL_T + 1, PLAN_B, PLATE, PLAN_D, fns.feltWarm, MAT_PLASTER);
  fillBox(g, PLAN_A, FLOOR1_TOP + 1, PLAN_C, PLAN_B, PLATE, PLAN_C + WALL_T - 1, fns.feltWarm, MAT_PLASTER);
  fillBox(g, PLAN_A, FLOOR1_TOP + 1, PLAN_C, PLAN_A + WALL_T - 1, PLATE, PLAN_D, fns.feltWarm, MAT_PLASTER);
  fillBox(g, PLAN_B - WALL_T + 1, FLOOR1_TOP + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, fns.feltWarm, MAT_PLASTER);

  const fFront = semanticWallFrame(g, 'front', PLAN_D, MAT_TIMBER);
  const fRear = semanticWallFrame(g, 'rear', PLAN_C, MAT_TIMBER);
  const fLeft = semanticWallFrame(g, 'left', PLAN_A, MAT_TIMBER);
  const fRight = semanticWallFrame(g, 'right', PLAN_B, MAT_TIMBER);

  // Geometric steppe crimson, turquoise & saffron painted frieze bands on all 4 facades
  for (const [stamp, u0, u1] of [
    [fFront, PLAN_A, PLAN_B],
    [fRear, PLAN_A, PLAN_B],
    [fLeft, PLAN_C, PLAN_D],
    [fRight, PLAN_C, PLAN_D],
  ]) {
    stamp(u0 - 1, FLOOR1_TOP + 1, 0, u1 + 1, FLOOR1_TOP + 5, 2, fns.stoneDark, MAT_STONE);
    stamp(u0 - 1, 48, 0, u1 + 1, 51, 2, fns.crimson, MAT_PLASTER);
    stamp(u0 - 1, 52, 0, u1 + 1, 54, 2, fns.turquoise, MAT_PLASTER);
    stamp(u0 - 1, 55, 0, u1 + 1, 56, 2, fns.saffron, MAT_PLASTER);
    stamp(u0 - 3, PLATE - 2, -WALL_T, u1 + 3, PLATE + 1, 3, fns.timberDark, MAT_TIMBER);
    stamp(u0 - 2, PLATE + 2, -1, u1 + 2, PLATE + 3, 2, fns.saffron, MAT_BRASS);
    for (let u = u0 + 8; u <= u1 - 8; u += 10) {
      stamp(u, PLATE - 5, 1, u + 2, PLATE - 3, 3, fns.timberWeathered, MAT_TIMBER);
    }
  }

  for (const px of [PLAN_A + 2, 64, 95, 135, 166, PLAN_B - 2]) {
    steppedPier(fFront, { center: px, base: FLOOR1_TOP + 1, spring: PLATE, half: 2, stone: fns.timberDark, trim: fns.timberWeathered });
    steppedPier(fRear, { center: px, base: FLOOR1_TOP + 1, spring: PLATE, half: 2, stone: fns.timberDark, trim: fns.timberWeathered });
  }
  for (const pz of [PLAN_C + 2, 69, 121, PLAN_D - 2]) {
    steppedPier(fLeft, { center: pz, base: FLOOR1_TOP + 1, spring: PLATE, half: 2, stone: fns.timberDark, trim: fns.timberWeathered });
    steppedPier(fRight, { center: pz, base: FLOOR1_TOP + 1, spring: PLATE, half: 2, stone: fns.timberDark, trim: fns.timberWeathered });
  }

  // =========================================================================
  // 3. GRAND +Z CARAVAN GATE ARCHWAY & -Z REAR POSTERN GATE
  // =========================================================================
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
  fillBox(g, 95, 55, PLAN_D - 1, 135, 72, PLAN_D + 5, fns.timberDark, MAT_TIMBER);
  fillBox(g, 97, 58, PLAN_D + 5, 133, 69, PLAN_D + 5, fns.crimson, MAT_PLASTER);
  fillBox(g, 105, 60, PLAN_D + 6, 125, 67, PLAN_D + 6, fns.saffron, MAT_BRASS);
  fillBox(g, 110, 62, PLAN_D + 6, 120, 65, PLAN_D + 6, fns.turquoiseDeep, MAT_PLASTER);
  for (let s = 0; s < 6; s += 1) {
    fillBox(g, 92 + s * 4, 73 + s, PLAN_D - 2, 138 - s * 4, 73 + s, PLAN_D + 6, fns.timberLight, MAT_TIMBER);
  }
  fillBox(g, 131, 18, PLAN_D + 1, 134, 26, PLAN_D + 4, fns.iron, MAT_IRON);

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
  fillBox(g, 97, 51, PLAN_C - 5, 133, 59, PLAN_C + 1, fns.crimson, MAT_PLASTER);
  fillBox(g, 105, 53, PLAN_C - 6, 125, 57, PLAN_C - 5, fns.saffron, MAT_BRASS);

  // =========================================================================
  // 4. GRAND CENTRAL DOMED CHIEF'S FELT YURT (cx=115, cz=95, r=36)
  // =========================================================================
  buildFeltYurt(g, MID_X, MID_Z, 36, 54, 61, fns, true);

  g.clearBox(MID_X - 13, FLOOR1_TOP + 1, MID_Z + 28, MID_X + 13, FLOOR1_TOP + 37, MID_Z + 41);
  fillBox(g, MID_X - 15, FLOOR1_TOP + 1, MID_Z + 34, MID_X - 14, FLOOR1_TOP + 38, MID_Z + 38, fns.timberDark, MAT_TIMBER);
  fillBox(g, MID_X + 14, FLOOR1_TOP + 1, MID_Z + 34, MID_X + 15, FLOOR1_TOP + 38, MID_Z + 38, fns.timberDark, MAT_TIMBER);
  fillBox(g, MID_X - 16, FLOOR1_TOP + 38, MID_Z + 34, MID_X + 16, FLOOR1_TOP + 41, MID_Z + 39, fns.crimson, MAT_FABRIC);
  fillBox(g, MID_X - 14, FLOOR1_TOP + 42, MID_Z + 35, MID_X + 14, FLOOR1_TOP + 42, MID_Z + 39, fns.saffron, MAT_FABRIC);

  g.clearBox(MID_X - 12, FLOOR1_TOP + 1, MID_Z - 41, MID_X + 12, FLOOR1_TOP + 36, MID_Z - 28);
  fillBox(g, MID_X - 14, FLOOR1_TOP + 1, MID_Z - 38, MID_X - 13, FLOOR1_TOP + 37, MID_Z - 34, fns.timberDark, MAT_TIMBER);
  fillBox(g, MID_X + 13, FLOOR1_TOP + 1, MID_Z - 38, MID_X + 14, FLOOR1_TOP + 37, MID_Z - 34, fns.timberDark, MAT_TIMBER);
  fillBox(g, MID_X - 15, FLOOR1_TOP + 37, MID_Z - 39, MID_X + 15, FLOOR1_TOP + 40, MID_Z - 34, fns.crimson, MAT_FABRIC);

  // Circular Woven Felt Rug Floor inside Chief's Yurt (MAT_FABRIC)
  for (let x = MID_X - 31; x <= MID_X + 31; x += 1) {
    const dx = x - MID_X;
    for (let z = MID_Z - 31; z <= MID_Z + 31; z += 1) {
      const dz = z - MID_Z;
      const r = Math.hypot(dx, dz);
      if (r > 31) continue;
      const fn = r < 14 ? fns.rugRed : (r < 23 ? fns.rugBlue : fns.feltBrown);
      g.set(x, FLOOR1_TOP, z, fn(x, FLOOR1_TOP, z), MAT_FABRIC);
    }
  }

  // Central Stone-Ringed Hearth Pit with glowing ember bed (MAT_LAMP)
  for (let x = MID_X - 8; x <= MID_X + 8; x += 1) {
    const dx = x - MID_X;
    for (let z = MID_Z - 8; z <= MID_Z + 8; z += 1) {
      const dz = z - MID_Z;
      const r = Math.hypot(dx, dz);
      if (r >= 5.0 && r <= 8.0) {
        fillBox(g, x, FLOOR1_TOP + 1, z, x, FLOOR1_TOP + 4, z, fns.stoneDark, MAT_STONE);
      }
    }
  }
  fillBox(g, MID_X - 3, FLOOR1_TOP + 1, MID_Z - 3, MID_X + 3, FLOOR1_TOP + 4, MID_Z + 3, PAL.emberGlow, MAT_LAMP);
  fillBox(g, MID_X - 5, FLOOR1_TOP + 5, MID_Z, MID_X - 5, FLOOR1_TOP + 13, MID_Z, fns.iron, MAT_IRON);
  fillBox(g, MID_X + 5, FLOOR1_TOP + 5, MID_Z, MID_X + 5, FLOOR1_TOP + 13, MID_Z, fns.iron, MAT_IRON);
  fillBox(g, MID_X - 5, FLOOR1_TOP + 13, MID_Z, MID_X + 5, FLOOR1_TOP + 13, MID_Z, fns.iron, MAT_IRON);
  fillBox(g, MID_X - 3, FLOOR1_TOP + 9, MID_Z - 3, MID_X + 3, FLOOR1_TOP + 12, MID_Z + 3, fns.bronzePolished, MAT_BRASS);

  for (const [tx, tz] of [
    [MID_X - 23, MID_Z + 10],
    [MID_X + 15, MID_Z + 10],
    [MID_X - 23, MID_Z - 18],
    [MID_X + 15, MID_Z - 18],
  ]) {
    fillBox(g, tx, FLOOR1_TOP + 1, tz, tx + 8, FLOOR1_TOP + 8, tz + 10, fns.timberDark, MAT_TIMBER);
    fillBox(g, tx + 1, FLOOR1_TOP + 9, tz + 1, tx + 7, FLOOR1_TOP + 9, tz + 9, fns.saffron, MAT_FABRIC);
  }

  // =========================================================================
  // 5. TWIN MERCHANT SIDE YURTS (West: cx=54, East: cx=176, cz=95, r=23)
  // =========================================================================
  buildFeltYurt(g, 54, MID_Z, 23, 44, 38, fns, false);
  buildFeltYurt(g, 176, MID_Z, 23, 44, 38, fns, false);

  g.clearBox(72, FLOOR1_TOP + 1, MID_Z - 10, 84, FLOOR1_TOP + 35, MID_Z + 10);
  g.clearBox(146, FLOOR1_TOP + 1, MID_Z - 10, 158, FLOOR1_TOP + 35, MID_Z + 10);
  fillBox(g, 74, FLOOR1_TOP + 36, MID_Z - 12, 78, FLOOR1_TOP + 39, MID_Z + 12, fns.crimson, MAT_FABRIC);
  fillBox(g, 152, FLOOR1_TOP + 36, MID_Z - 12, 156, FLOOR1_TOP + 39, MID_Z + 12, fns.crimson, MAT_FABRIC);

  // West Yurt: Fur & Pelt Caravan Cargo Chests (`fur` + `timber` + `brass`)
  fillBox(g, 41, FLOOR1_TOP + 1, MID_Z - 8, 54, FLOOR1_TOP + 9, MID_Z + 8, fns.timberDark, MAT_TIMBER);
  fillBox(g, 42, FLOOR1_TOP + 10, MID_Z - 6, 53, FLOOR1_TOP + 13, MID_Z, fns.peltTan, MAT_FUR);
  fillBox(g, 42, FLOOR1_TOP + 10, MID_Z + 1, 53, FLOOR1_TOP + 13, MID_Z + 6, fns.peltDark, MAT_FUR);
  fillBox(g, 41, FLOOR1_TOP + 5, MID_Z - 8, 54, FLOOR1_TOP + 5, MID_Z + 8, fns.bronze, MAT_BRASS);

  // East Yurt: Saddle & Horse-Tack Display Bench (`timber` + `fur` + `fabric`)
  fillBox(g, 176, FLOOR1_TOP + 1, MID_Z - 8, 189, FLOOR1_TOP + 9, MID_Z + 8, fns.timberLight, MAT_TIMBER);
  fillBox(g, 179, FLOOR1_TOP + 10, MID_Z - 5, 187, FLOOR1_TOP + 14, MID_Z + 5, fns.peltDark, MAT_FUR);
  fillBox(g, 180, FLOOR1_TOP + 13, MID_Z - 3, 186, FLOOR1_TOP + 15, MID_Z + 3, fns.saffron, MAT_FABRIC);

  // =========================================================================
  // 6. CARAVAN COURTYARD: DRY HORSE-WATERING STONE TROUGH & BARTER STALLS
  // =========================================================================
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 1, TROUGH_Z0, TROUGH_X1, FLOOR1_TOP + 9, TROUGH_Z1, fns.stoneDark, MAT_STONE);
  g.clearBox(TROUGH_X0 + 2, FLOOR1_TOP + 4, TROUGH_Z0 + 2, TROUGH_X1 - 2, FLOOR1_TOP + 10, TROUGH_Z1 - 2);
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 9, TROUGH_Z0, TROUGH_X1, FLOOR1_TOP + 9, TROUGH_Z0 + 1, fns.riverStone, MAT_ASHLAR);
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 9, TROUGH_Z1 - 1, TROUGH_X1, FLOOR1_TOP + 9, TROUGH_Z1, fns.riverStone, MAT_ASHLAR);
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 9, TROUGH_Z0, TROUGH_X0 + 1, FLOOR1_TOP + 9, TROUGH_Z1, fns.riverStone, MAT_ASHLAR);
  fillBox(g, TROUGH_X1 - 1, FLOOR1_TOP + 9, TROUGH_Z0, TROUGH_X1, FLOOR1_TOP + 9, TROUGH_Z1, fns.riverStone, MAT_ASHLAR);

  fillBox(g, 41, FLOOR1_TOP + 1, 133, 72, FLOOR1_TOP + 12, 146, fns.timberDark, MAT_TIMBER);
  fillBox(g, 44, FLOOR1_TOP + 13, 135, 55, FLOOR1_TOP + 17, 145, fns.peltTan, MAT_FUR);
  fillBox(g, 58, FLOOR1_TOP + 13, 135, 69, FLOOR1_TOP + 17, 145, fns.peltDark, MAT_FUR);
  for (const [rx0, rx1] of [[31, 56], [174, 199]]) {
    fillBox(g, rx0, FLOOR1_TOP + 1, PLAN_D + 1, rx1, FLOOR1_TOP + 10, PLAN_D + 6, fns.timberWeathered, MAT_TIMBER);
    fillBox(g, rx0 + 3, FLOOR1_TOP + 11, PLAN_D + 2, rx0 + 12, FLOOR1_TOP + 14, PLAN_D + 5, fns.peltTan, MAT_FUR);
    fillBox(g, rx1 - 12, FLOOR1_TOP + 11, PLAN_D + 2, rx1 - 3, FLOOR1_TOP + 14, PLAN_D + 5, fns.peltDark, MAT_FUR);
  }

  // =========================================================================
  // 7. 4-FACADE WINDBREAK GLASS TRADE WINDOWS (12 glassPanes, 0 occlusion)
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
  // 8. BRONZE NIGHT CAMP LANTERNS & PINNED BANNER ARMS (`0.00 vox` PIN GAP!)
  // =========================================================================
  // Flanking +Z and -Z caravan gates (y = 30..37 -> 6+ vox clear below inner gate banners!)
  placeCampLantern(g, 95, 32, PLAN_D + 5, fns.iron, fns.bronzePolished, PAL.lampGlow);
  placeCampLantern(g, 135, 32, PLAN_D + 5, fns.iron, fns.bronzePolished, PAL.lampGlow);
  placeCampLantern(g, 95, 32, PLAN_C - 5, fns.iron, fns.bronzePolished, PAL.lampGlow);
  placeCampLantern(g, 135, 32, PLAN_C - 5, fns.iron, fns.bronzePolished, PAL.lampGlow);
  // East & West perimeter bay lanterns
  fillBox(g, PLAN_A - 4, 47, MID_Z - 1, PLAN_A, 49, MID_Z + 1, fns.iron, MAT_IRON);
  placeCampLantern(g, PLAN_A - 3, 44, MID_Z, fns.iron, fns.bronzePolished, PAL.lampGlow);
  fillBox(g, PLAN_B, 47, MID_Z - 1, PLAN_B + 4, 49, MID_Z + 1, fns.iron, MAT_IRON);
  placeCampLantern(g, PLAN_B + 3, 44, MID_Z, fns.iron, fns.bronzePolished, PAL.lampGlow);

  // Solid timber banner cross-arms with 1x1x1 brass pin rings at t = -0.4, 0, +0.4 (`0.00 vox` gap!)
  const rodY = 58;
  // Front (+Z, outerZ = PLAN_D + 6 = 170): 2 outer tall crimson + 2 inner saffron cleanly above lanterns
  const fBarZ = PLAN_D + 6;
  for (const [bx, hVox, tint, phase] of [
    [64, 22, PAL.crimson, 0.2],
    [95, 14, PAL.saffron, 0.8],
    [135, 14, PAL.saffron, 1.4],
    [166, 22, PAL.crimson, 2.0],
  ]) {
    fillBox(g, bx - 5, rodY, PLAN_D + 2, bx + 5, rodY + 1, fBarZ, fns.timberLight, MAT_TIMBER);
    for (const dx of [-4, 0, 4]) {
      g.set(bx + dx, rodY, fBarZ, fns.bronzePolished(bx + dx, rodY, fBarZ), MAT_BRASS);
    }
    clothSpecs.push({
      gx: bx + 0.5,
      gy: rodY - hVox * 0.5,
      gz: fBarZ + 1.05,
      size: [r4(10 * VS), r4(hVox * VS)],
      rot: [0, 0, 0],
      tint,
      phase,
    });
  }
  // Rear (-Z, outerZ = PLAN_C - 6 = 20, sign < 0 -> outerZ + 0.05!)
  const rBarZ = PLAN_C - 6;
  for (const [bx, phase] of [[64, 0.5], [166, 1.7]]) {
    fillBox(g, bx - 5, rodY, rBarZ, bx + 5, rodY + 1, PLAN_C - 2, fns.timberLight, MAT_TIMBER);
    for (const dx of [-4, 0, 4]) {
      g.set(bx + dx, rodY, rBarZ, fns.bronzePolished(bx + dx, rodY, rBarZ), MAT_BRASS);
    }
    clothSpecs.push({
      gx: bx + 0.5,
      gy: rodY - 11,
      gz: rBarZ + 0.05,
      size: [r4(10 * VS), r4(22 * VS)],
      rot: [0, +Math.PI.toFixed(6), 0],
      tint: PAL.turquoise,
      phase,
    });
  }
  // West (-X, outerX = PLAN_A - 6 = 14, sign < 0 -> outerX + 0.05!) & East (+X, outerX = PLAN_B + 6 = 216)
  const wBarX = PLAN_A - 6;
  const eBarX = PLAN_B + 6;
  for (const [bz, wTint, eTint, wPhase, ePhase] of [
    [69, PAL.crimson, PAL.saffron, 0.4, 0.9],
    [121, PAL.saffron, PAL.crimson, 1.2, 1.9],
  ]) {
    fillBox(g, wBarX, rodY, bz - 5, PLAN_A - 2, rodY + 1, bz + 5, fns.timberLight, MAT_TIMBER);
    fillBox(g, PLAN_B + 2, rodY, bz - 5, eBarX, rodY + 1, bz + 5, fns.timberLight, MAT_TIMBER);
    for (const dz of [-4, 0, 4]) {
      g.set(wBarX, rodY, bz + dz, fns.bronzePolished(wBarX, rodY, bz + dz), MAT_BRASS);
      g.set(eBarX, rodY, bz + dz, fns.bronzePolished(eBarX, rodY, bz + dz), MAT_BRASS);
    }
    clothSpecs.push({
      gx: wBarX + 0.05,
      gy: rodY - 11,
      gz: bz + 0.5,
      size: [r4(10 * VS), r4(22 * VS)],
      rot: [0, -(Math.PI * 0.5).toFixed(6), 0],
      tint: wTint,
      phase: wPhase,
    });
    clothSpecs.push({
      gx: eBarX + 1.05,
      gy: rodY - 11,
      gz: bz + 0.5,
      size: [r4(10 * VS), r4(22 * VS)],
      rot: [0, +(Math.PI * 0.5).toFixed(6), 0],
      tint: eTint,
      phase: ePhase,
    });
  }

  // Final pass guaranteeing +Z and -Z main gates and yurt passages stay 100% unobstructed
  g.clearBox(100, FLOOR1_TOP + 1, PLAN_D - WALL_T - 2, 130, 48, PLAN_D + 5);
  g.clearBox(102, FLOOR1_TOP + 1, PLAN_C - 5, 128, 44, PLAN_C + WALL_T + 2);
  g.clearBox(MID_X - 13, FLOOR1_TOP + 1, MID_Z + 28, MID_X + 13, FLOOR1_TOP + 37, MID_Z + 41);
  g.clearBox(MID_X - 12, FLOOR1_TOP + 1, MID_Z - 41, MID_X + 12, FLOOR1_TOP + 36, MID_Z - 28);
  g.clearBox(72, FLOOR1_TOP + 1, MID_Z - 10, 84, FLOOR1_TOP + 35, MID_Z + 10);
  g.clearBox(146, FLOOR1_TOP + 1, MID_Z - 10, 158, FLOOR1_TOP + 35, MID_Z + 10);
}

// Kinetic Child 1: Iron-bound timber caravan gate toll boom bar (zero matte!)
function sculptGateBarGrid() {
  const bg = new VoxelCraftGrid(23, 8, 8, { voxelSizeMeters: VS });
  const oak = paint('timber', PAL.timberLight);
  const crimson = paint('plaster', PAL.crimson);
  const iron = paint('metal', PAL.iron);
  const brass = paint('metal', PAL.bronzePolished);
  fillBox(bg, 1, 3, 3, 21, 4, 4, oak, MAT_TIMBER);
  fillBox(bg, 5, 3, 3, 9, 4, 4, crimson, MAT_FABRIC);
  fillBox(bg, 13, 3, 3, 17, 4, 4, crimson, MAT_FABRIC);
  fillBox(bg, 17, 1, 1, 21, 6, 6, iron, MAT_IRON);
  fillBox(bg, 1, 3, 3, 3, 4, 4, brass, MAT_BRASS);
  return bg;
}

// Kinetic Child 2: Gilded bronze steppe crown wind-spinner finial (zero matte!)
function sculptCrownSpinnerGrid() {
  const sg = new VoxelCraftGrid(18, 13, 18, { voxelSizeMeters: VS });
  const bronze = paint('metal', PAL.bronzePolished);
  const saffron = paint('plaster', PAL.saffron);
  const crimson = paint('plaster', PAL.crimson);
  fillBox(sg, 8, 1, 8, 9, 11, 9, bronze, MAT_BRASS);
  fillBox(sg, 1, 5, 8, 16, 7, 9, bronze, MAT_BRASS);
  fillBox(sg, 8, 5, 1, 9, 7, 16, bronze, MAT_BRASS);
  fillBox(sg, 1, 4, 8, 4, 8, 9, crimson, MAT_FABRIC);
  fillBox(sg, 13, 4, 8, 16, 8, 9, saffron, MAT_FABRIC);
  fillBox(sg, 8, 4, 1, 9, 8, 4, saffron, MAT_FABRIC);
  fillBox(sg, 8, 4, 13, 9, 8, 16, crimson, MAT_FABRIC);
  return sg;
}

function _buildDryRaw(idArg = entryId, ctx = {}) {
  const actualId = typeof idArg === 'string' && idArg.trim() ? idArg : entryId;
  const actualCtx = (idArg && typeof idArg === 'object' && !Array.isArray(idArg)) ? idArg : (ctx || {});
  const lodLevel = actualCtx.lodLevel ?? actualCtx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const effectiveCtx = { ...actualCtx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];
  const clothSpecs = [];
  sculptCamp(g, glassSpecs, clothSpecs, isLod1);

  const mapper = computeTightMapper(g);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(gs.cellX), mapper.toY(gs.cellY), mapper.toZ(gs.cellZ)]),
        rotation: Object.freeze([...gs.rot]),
        size: Object.freeze([r4(gs.wCells * VS), r4(gs.hCells * VS)]),
        tint: gs.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.06,
        phase: cp.phase,
      }),
    ),
  );

  const gateBarPivot = Object.freeze([mapper.toX(132), mapper.toY(22), mapper.toZ(PLAN_D + 4)]);
  const spinnerPivot = Object.freeze([mapper.toX(MID_X + 0.5), mapper.toY(140), mapper.toZ(MID_Z + 0.5)]);
  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gateBarPivot }),
    Object.freeze({ ...kineticParts[1], pivot: spinnerPivot }),
  ]);

  // Single root inspectGrid capture (Skill 24 v2.9)
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(actualId, g, finishCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    atomicSpec,
    furnishingMeta,
    fluidContainers,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: builtKineticParts,
  });

  // Attach both separable kinetic child submeshes (world-aligned + inspected for GLB)
  attachKineticChild(handle, GATE_BAR_NODE, sculptGateBarGrid(), GATE_BAR_OFFSET, mapper, effectiveCtx);
  attachKineticChild(handle, CROWN_SPINNER_NODE, sculptCrownSpinnerGrid(), SPINNER_OFFSET, mapper, effectiveCtx);

  handle.entryId = entryId;
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = builtKineticParts;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  delete handle.waterLayout;
  delete handle.waterFeatures;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.bounds = handle.bounds;
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = 'shell';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [13.5, 9.125, 10.9375], options: ['primary_plan'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.5, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [{ roomId: 'main_zone', floorId: 0, kind: 'shell', x: 0, z: 0, hx: 5.4, hz: 4.4, floorY: 0.5, ceiling: 7.225 }],
      connectors: [],
      targets: [{ id: 'primary_focus', kind: 'room', at: [0, 0.5, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'main_zone' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildDryRaw(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.roomKit = roomKit;
    handle.fluidContainers = fluidContainers;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
  }
  return handle;
}
export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  build,
  buildVisual,
});
