/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p4s2_icecavern_stove_felt_tent.js
 * Session 5 Unified Variant B Upgrade (0.0625m) for `pack_c11_deepwell_traps_puzzles_and_camps`:
 * `c11_trp_icecavern_stove_felt_tent` (冰窟暖炉毡帐 / Ice Cavern Stove Felt Shelter).
 *
 * Deepwell ice-cavern expedition shelter architecture:
 * - Solid grounded frost-resistant slate-ashlar plinth with damp frost-line footing, stepped
 *   windbreak buttress piers (`steppedPier`), guy-post anchor blocks with taut guy-ropes, and
 *   stepped front approach facing +Z from y = 0 (`groundOffsetY = 0`).
 * - Multi-layer quilted wool-felt main tent with heavy larch timber ribs, ironthorn crimson felt
 *   bands, projecting front windbreak snow-vestibule with carved frost-stone & timber `archRing`
 *   portals, West split-firewood and coal shelter, East ice-pick gear rack and heated snow-melt
 *   stone basin, and Rear buttressed fur-drying windbreak wall.
 * - Dry-carved east snow-melt stone basin and insulated copper boiler spout driven by strict v2
 *   `waterLayout` (2 pools + 1 warm meltwater pour flow, zero baked static water voxels).
 * - Walkable single-story interior (`icecavern_stove_camp_hall`) with central masonry hearth pad,
 *   cast-iron heating stove (`emissive_glow` ember core + continuous insulated chimney flue with
 *   stepped corbelled collar rings through the ridge), twin fur-lined larch sleeping bunks,
 *   hot-drink ration counter, expedition logbook stand, iron-bound supply chest, low warming
 *   benches, and flush-connected ridge lantern.
 * - Eight frost-trimmed double-frame observation windows (`glassPanes`), eight heavy felt door
 *   curtains and ironthorn wind-pennants (`clothParts`), flush-connected storm lanterns
 *   (`emissive_glow`) and frost-ward arch rune (`emissive_rune`), plus 3 separable kinetic
 *   sub-meshes (zero double-offset): rotary forged-iron chimney wind-cowl turbine, hinged
 *   insulated vestibule door leaf, and swaying brass vestibule wind-lantern.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_icecavern_stove_felt_tent';

const VS = 0.0625; // 1/16m (scaled 1.28x from 0.08m)
const W = 180; // 11.25m
const H = 134; // 8.375m
const D = 164; // 10.25m

const A = 31;
const B = 149;
const C = 23;
const D_WALL = 123;
const MID_X = 90;
const MID_Z = 73;

const FLOOR_Y = 13; // 0.8125m grounded frost-stone plinth
const PLATE_Y = 72; // 4.50m eave plate
const RIDGE_Y = 105; // 6.5625m ridge crest
const VEST_Z1 = 143; // front snow-vestibule outer face

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = 90;
const CZ = 86;

const TURBINE_NODE = 'icecavern_chimney_turbine';
const DOOR_NODE = 'icecavern_vestibule_door';
const LANTERN_NODE = 'icecavern_wind_lantern';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'icecavern_stove_camp_hall',
      name: '中央铸铁暖炉取暖与毛皮休整主帐厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({
        x0: A + 5,
        x1: B - 5,
        y0: FLOOR_Y + 1,
        y1: PLATE_Y - 3,
        z0: C + 5,
        z1: D_WALL - 5,
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_vestibule_portal',
      face: '+z',
      x0: MID_X - 13,
      x1: MID_X + 13,
      y0: FLOOR_Y,
      y1: FLOOR_Y + 38,
      z: VEST_Z1,
      widthMeters: r3(26 * VS),
      heightMeters: r3(38 * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_vestibule_door',
    role: 'door',
    label: '推开加厚防风门廊木门进入暖炉毡帐',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, VEST_Z1 + 8) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 15, D_WALL) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, D_WALL - 10) }),
  }),
  Object.freeze({
    id: 'sock_cast_iron_stove',
    role: 'station',
    label: '在中央铸铁暖炉旁烤火并熬煮热饮',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + 15) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 13, MID_Z + 8) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + 20) }),
  }),
  Object.freeze({
    id: 'sock_fur_sleeping_bunk',
    role: 'rest',
    label: '在厚毛皮远征睡铺上歇息恢复体温',
    approachLocal: Object.freeze({ position: staticPos(61, FLOOR_Y, 46) }),
    contactLocal: Object.freeze({ position: staticPos(49, FLOOR_Y + 9, 46) }),
    exitLocal: Object.freeze({ position: staticPos(64, FLOOR_Y, 54) }),
  }),
  Object.freeze({
    id: 'sock_expedition_supply_chest',
    role: 'storage',
    label: '开启铁箍远征干粮与柴炭补给箱',
    approachLocal: Object.freeze({ position: staticPos(118, FLOOR_Y, 95) }),
    contactLocal: Object.freeze({ position: staticPos(128, FLOOR_Y + 8, 95) }),
    exitLocal: Object.freeze({ position: staticPos(113, FLOOR_Y, 90) }),
  }),
  Object.freeze({
    id: 'sock_snowmelt_warm_basin',
    role: 'water',
    label: '于东侧融雪温水石盆舀取温热饮水',
    approachLocal: Object.freeze({ position: staticPos(161, 3, 120) }),
    contactLocal: Object.freeze({ position: staticPos(160, 14, 100) }),
    exitLocal: Object.freeze({ position: staticPos(161, 3, 125) }),
  }),
  Object.freeze({
    id: 'sock_frost_ward_lanterns',
    role: 'light',
    label: '添油拨亮防风暖橙营灯与御寒符文核心',
    approachLocal: Object.freeze({ position: staticPos(MID_X - 18, FLOOR_Y, VEST_Z1 + 5) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X - 18, FLOOR_Y + 23, VEST_Z1 + 1) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X - 20, FLOOR_Y, VEST_Z1 + 10) }),
  }),
  Object.freeze({
    id: 'sock_expedition_logbook',
    role: 'text',
    label: '翻阅冰窟深井层深勘探与补给日志',
    approachLocal: Object.freeze({ position: staticPos(120, FLOOR_Y, 54) }),
    contactLocal: Object.freeze({ position: staticPos(120, FLOOR_Y + 15, 41) }),
    exitLocal: Object.freeze({ position: staticPos(115, FLOOR_Y, 59) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_icecavern_shelter',
  variantId: 'p4s2_icecavern_stove_felt_tent',
  storageProfile: Object.freeze({
    kind: 'expedition_camp_supply_chest',
    slots: 16,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: TURBINE_NODE,
    node: TURBINE_NODE,
    label: '屋脊烟囱锻铁防风旋转排烟帽',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 1.35,
    phase: 0.0,
    pivot: staticVec3(MID_X, 122, MID_Z),
  }),
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    label: '前门廊加厚包铁毛毡保温木门',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    range: Object.freeze([0, 1.4]),
    speed: 2.2,
    phase: 0.0,
    pivot: staticVec3(MID_X + 12.5, FLOOR_Y, D_WALL + 0.5),
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    label: '门廊拱顶悬挂黄铜防风摇曳营灯',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.75,
    phase: 0.4,
    pivot: staticVec3(MID_X, FLOOR_Y + 43, VEST_Z1 - 5),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_vestibule_door',
      kind: 'door',
      socket: 'sock_vestibule_door',
      node: DOOR_NODE,
      at: staticVec3(MID_X + 12.5, FLOOR_Y, D_WALL + 0.5),
    }),
    Object.freeze({
      id: 'port_cast_iron_stove',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_cast_iron_stove',
      at: staticVec3(MID_X, FLOOR_Y + 13, MID_Z + 8),
    }),
    Object.freeze({
      id: 'port_fur_sleeping_bunk',
      kind: 'rest',
      socket: 'sock_fur_sleeping_bunk',
      at: staticVec3(49, FLOOR_Y + 9, 46),
    }),
    Object.freeze({
      id: 'port_expedition_supply_chest',
      kind: 'storage',
      socket: 'sock_expedition_supply_chest',
      at: staticVec3(128, FLOOR_Y + 8, 95),
      slots: 16,
      accepts: Object.freeze(['dried_rations', 'firewood', 'coal_chunks', 'cold_gear']),
    }),
    Object.freeze({
      id: 'port_snowmelt_warm_basin',
      kind: 'water',
      socket: 'sock_snowmelt_warm_basin',
      at: staticVec3(160, 14, 100),
    }),
    Object.freeze({
      id: 'port_frost_ward_lanterns',
      kind: 'light',
      socket: 'sock_frost_ward_lanterns',
      node: LANTERN_NODE,
      at: staticVec3(MID_X, FLOOR_Y + 38, VEST_Z1 - 5),
    }),
    Object.freeze({
      id: 'port_expedition_logbook',
      kind: 'text',
      socket: 'sock_expedition_logbook',
      at: staticVec3(120, FLOOR_Y + 15, 41),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '冰窟暖炉毡帐',
  nameEn: 'Ice Cavern Stove Felt Shelter',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'deepwell_icecavern_shelter',
  variantId: 'p4s2_icecavern_stove_felt_tent',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(26 * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  const cells = g.cells;
  const strideY = g._strideY ?? gx * gz;
  const strideZ = g._strideZ ?? gx;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let y = 0; y < gy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < gz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < gx; x += 1) {
        if (cells[zOff + x] !== 0) {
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
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel, opts = {}) {
  const { alignY = 'bottom', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] -= ox;
      pos[i + 1] -= oy;
      pos[i + 2] -= oz;
    }
    buf.name = buf.materialKey || name;
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function addLanternBracket(g, x, y, z, dxWall, dzWall, ironDark, brassTrim, emberGlow) {
  // Flush-connected wrought-iron bracket arm into the wall
  const x0 = Math.min(x, x + dxWall);
  const x1 = Math.max(x, x + dxWall);
  const z0 = Math.min(z, z + dzWall);
  const z1 = Math.max(z, z + dzWall);
  g.box(x0, y + 4, z0, x1, y + 5, z1, ironDark);
  // Top brass cap and bottom iron base
  g.box(x - 1, y + 3, z - 1, x + 2, y + 3, z + 2, brassTrim);
  g.box(x - 1, y - 2, z - 1, x + 2, y - 1, z + 2, ironDark);
  // Corner iron cage bars connecting cap to base
  g.box(x - 1, y - 1, z - 1, x - 1, y + 3, z - 1, ironDark);
  g.box(x + 2, y - 1, z + 2, x + 2, y + 3, z + 2, ironDark);
  // >= 2x2x2 warm-amber emissive_glow core flush-connected inside cage
  g.box(x, y, z, x + 1, y + 2, z + 1, emberGlow, 'emissive_glow');
}

function addGuyRope(g, x0, y0, z0, x1, y1, z1, ropeCol, ironCol) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x, y, z, x, y, z, i === 0 || i === steps ? ironCol : ropeCol);
  }
}

function carveDoubleFrameWindowZ(g, wx, wy, zWall, dirZ, halfW, height, pal, windowDefs, id) {
  const zIn0 = dirZ > 0 ? zWall - 4 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 4;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const zOut3 = zWall + dirZ * 3;

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  // Frost-stone sill, rime lip & larch corbels
  g.box(wx - halfW - 3, wy - 3, zWall, wx + halfW + 3, wy - 1, zOut3, pal.frostTrim);
  g.box(wx - halfW - 2, wy - 1, zOut2, wx + halfW + 2, wy - 1, zOut3, pal.iceRime);
  g.box(wx - halfW - 2, wy - 6, zWall, wx - halfW, wy - 4, zOut2, pal.timberDark);
  g.box(wx + halfW, wy - 6, zWall, wx + halfW + 2, wy - 4, zOut2, pal.timberDark);

  // Outer larch jambs & snow-shedding hood lintel
  g.box(wx - halfW - 3, wy, zWall, wx - halfW - 1, wy + height + 1, zOut2, pal.timberDark);
  g.box(wx + halfW + 1, wy, zWall, wx + halfW + 3, wy + height + 1, zOut2, pal.timberDark);
  g.box(wx - halfW - 3, wy + height + 1, zWall, wx + halfW + 3, wy + height + 3, zOut3, pal.timberDark);
  g.box(wx - halfW - 4, wy + height + 4, zWall, wx + halfW + 4, wy + height + 4, zOut3, pal.feltCrimson);

  // Center timber mullion cross + iron corner brackets
  g.box(wx, wy, zWall, wx, wy + height, zOut1, pal.timberMid);
  g.box(wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.timberMid);
  g.box(wx - halfW - 2, wy + height + 1, zOut3, wx - halfW - 1, wy + height + 2, zOut3, pal.ironDark);
  g.box(wx + halfW + 1, wy + height + 1, zOut3, wx + halfW + 2, wy + height + 2, zOut3, pal.ironDark);

  windowDefs.push({
    id,
    axis: 'z',
    x0: wx - halfW + 1,
    x1: wx + halfW - 1,
    y0: wy + 1,
    y1: wy + height - 1,
    z0: zWall - dirZ,
    z1: zWall - dirZ,
  });
}

function carveDoubleFrameWindowX(g, wz, wy, xWall, dirX, halfW, height, pal, windowDefs, id) {
  const xIn0 = dirX > 0 ? xWall - 4 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 4;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const xOut3 = xWall + dirX * 3;

  g.clearBox(xIn0, wy, wz - halfW, xIn1, wy + height, wz + halfW);

  // Frost-stone sill, rime lip & larch corbels
  g.box(xWall, wy - 3, wz - halfW - 3, xOut3, wy - 1, wz + halfW + 3, pal.frostTrim);
  g.box(xOut2, wy - 1, wz - halfW - 2, xOut3, wy - 1, wz + halfW + 2, pal.iceRime);
  g.box(xWall, wy - 6, wz - halfW - 2, xOut2, wy - 4, wz - halfW, pal.timberDark);
  g.box(xWall, wy - 6, wz + halfW, xOut2, wy - 4, wz + halfW + 2, pal.timberDark);

  // Outer larch jambs & hood lintel
  g.box(xWall, wy, wz - halfW - 3, xOut2, wy + height + 1, wz - halfW - 1, pal.timberDark);
  g.box(xWall, wy, wz + halfW + 1, xOut2, wy + height + 1, wz + halfW + 3, pal.timberDark);
  g.box(xWall, wy + height + 1, wz - halfW - 3, xOut3, wy + height + 3, wz + halfW + 3, pal.timberDark);
  g.box(xWall, wy + height + 4, wz - halfW - 4, xOut3, wy + height + 4, wz + halfW + 4, pal.feltCrimson);

  // Center timber mullion cross + iron corner brackets
  g.box(xWall, wy, wz, xOut1, wy + height, wz, pal.timberMid);
  g.box(xWall, wy + Math.floor(height * 0.5), wz - halfW, xOut1, wy + Math.floor(height * 0.5), wz + halfW, pal.timberMid);
  g.box(xOut3, wy + height + 1, wz - halfW - 2, xOut3, wy + height + 2, wz - halfW - 1, pal.ironDark);
  g.box(xOut3, wy + height + 1, wz + halfW + 1, xOut3, wy + height + 2, wz + halfW + 2, pal.ironDark);

  windowDefs.push({
    id,
    axis: 'x',
    x0: xWall - dirX,
    x1: xWall - dirX,
    y0: wy + 1,
    y1: wy + height - 1,
    z0: wz - halfW + 1,
    z1: wz + halfW - 1,
  });
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "snowmelt_hot_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 879,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "snowmelt_hot_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.375,
          y: 1.1875,
          z: 0.5,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3,
      }),
      Object.freeze({
        id: "snowmelt_hot_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.375,
          y: 1.3375,
          z: -0.2875,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: "boiler_spout_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 25,
    spillRimY: 1.7,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "boiler_spout_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.0625,
          y: 1.7,
          z: 0.5,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "boiler_spout_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.0625,
          y: 1.85,
          z: 0.525,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "snowmelt_hot_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 4.375,
      y: 1.4375,
      z: 0.5,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Immediate integer-evaluated painted surface palette (all via paint(), high tonal richness)
  const frostDamp = paint('ashlar', 0x2f3b47);
  const frostStoneDark = paint('ashlar', 0x3b4856);
  const frostStoneWall = paint('ashlar', 0x58697c);
  const frostTrim = paint('ashlar', 0x8b9eb0);
  const iceRime = paint('glaze', 0xbdd4e4);
  const snowCap = paint('plaster', 0xdde7ef);
  const timberDark = paint('timber', 0x553925);
  const timberMid = paint('timber', 0x805a39);
  const timberFloor = paint('timber', 0x6c4c33);
  const timberEndgrain = paint('endgrain', 0x946b45);
  const feltCream = paint('fur', 0xd8ccb8);
  const feltQuilt = paint('fur', 0xc9baa2);
  const feltRoof = paint('fur', 0xc2b39b);
  const feltCrimson = paint('silk', 0x82302b);
  const feltOchre = paint('silk', 0xb68942);
  const ropeHempen = paint('thatch', 0x9c8259);
  const furPelt = paint('fur', 0x6a4a33);
  const ironDark = paint('metal', 0x2d323a);
  const copperPipe = paint('metal', 0xa8643c);
  const brassTrim = paint('metal', 0xc49444);
  const glazeMug = paint('glaze', 0x4c7d8e);
  const emberGlow = 0xff9a36;
  const frostRune = 0x5ce0ff;

  const pal = {
    frostDamp,
    frostStoneDark,
    frostStoneWall,
    frostTrim,
    iceRime,
    snowCap,
    timberDark,
    timberMid,
    timberFloor,
    timberEndgrain,
    feltCream,
    feltQuilt,
    feltRoof,
    feltCrimson,
    feltOchre,
    ropeHempen,
    furPelt,
    ironDark,
    copperPipe,
    brassTrim,
    glazeMug,
  };

  const windowDefs = [];

  // 1. Solid Grounded Frost-Resistant Stone Ring Plinth & Damp Footings (y = 0..FLOOR_Y-1)
  g.box(A - 5, 0, C - 5, B + 5, 2, D_WALL + 5, frostDamp);
  g.box(A - 5, 3, C - 5, B + 5, 4, D_WALL + 5, frostStoneDark);
  g.box(A - 3, 5, C - 3, B + 3, FLOOR_Y - 2, D_WALL + 3, frostStoneWall);
  g.box(A - 4, FLOOR_Y - 1, C - 4, B + 4, FLOOR_Y - 1, D_WALL + 4, frostTrim);
  // Warm planked larch interior floor flush at y = FLOOR_Y - 1
  g.box(A + 4, FLOOR_Y - 1, C + 4, B - 4, FLOOR_Y - 1, D_WALL - 4, timberFloor);

  // Projecting Front Snow-Vestibule Plinth & Stepped Frost-Stone Approach (+Z)
  g.box(MID_X - 24, 0, D_WALL, MID_X + 24, 2, VEST_Z1 + 4, frostDamp);
  g.box(MID_X - 24, 3, D_WALL, MID_X + 24, 4, VEST_Z1 + 4, frostStoneDark);
  g.box(MID_X - 23, 5, D_WALL, MID_X + 23, FLOOR_Y - 1, VEST_Z1 + 3, frostStoneWall);
  g.box(MID_X - 20, FLOOR_Y - 1, D_WALL - 1, MID_X + 20, FLOOR_Y - 1, VEST_Z1 + 1, timberFloor);

  // Smooth frost-stone entrance steps down to y = 0 (z = 147..158)
  for (let s = 0; s < 6; s += 1) {
    const stepTop = FLOOR_Y - 2 - s * 2;
    const z0 = VEST_Z1 + 4 + s * 2;
    const z1 = z0 + 1;
    g.box(MID_X - 17, 0, z0, MID_X + 17, Math.max(0, stepTop), z1, s % 2 === 0 ? frostTrim : frostStoneWall);
  }
  // Cheek walls flanking the front steps with frost-rime capstones
  g.box(MID_X - 20, 0, VEST_Z1 + 4, MID_X - 18, FLOOR_Y + 3, VEST_Z1 + 15, frostStoneDark);
  g.box(MID_X + 18, 0, VEST_Z1 + 4, MID_X + 20, FLOOR_Y + 3, VEST_Z1 + 15, frostStoneDark);
  g.box(MID_X - 20, FLOOR_Y + 4, VEST_Z1 + 4, MID_X - 18, FLOOR_Y + 4, VEST_Z1 + 15, iceRime);
  g.box(MID_X + 18, FLOOR_Y + 4, VEST_Z1 + 4, MID_X + 20, FLOOR_Y + 4, VEST_Z1 + 15, iceRime);

  // 2. Main Felt Tent Walls (Multi-layer Quilted Wool Felt + Frost-Stone Dado + Larch Timber Ribs)
  const WALL_T = 4;
  // Frost-stone lower windbreak dado (y = FLOOR_Y..FLOOR_Y+11)
  g.box(A, FLOOR_Y, C, B, FLOOR_Y + 11, C + WALL_T, frostStoneWall);
  g.box(A, FLOOR_Y, D_WALL - WALL_T, B, FLOOR_Y + 11, D_WALL, frostStoneWall);
  g.box(A, FLOOR_Y, C, A + WALL_T, FLOOR_Y + 11, D_WALL, frostStoneWall);
  g.box(B - WALL_T, FLOOR_Y, C, B, FLOOR_Y + 11, D_WALL, frostStoneWall);
  // Frost-trim & rime molding band
  g.box(A - 1, FLOOR_Y + 12, C - 1, B + 1, FLOOR_Y + 14, C + WALL_T, frostTrim);
  g.box(A - 1, FLOOR_Y + 12, D_WALL - WALL_T, B + 1, FLOOR_Y + 14, D_WALL + 1, frostTrim);
  g.box(A - 1, FLOOR_Y + 12, C - 1, A + WALL_T, FLOOR_Y + 14, D_WALL + 1, frostTrim);
  g.box(B - WALL_T, FLOOR_Y + 12, C - 1, B + 1, FLOOR_Y + 14, D_WALL + 1, frostTrim);

  // Thick quilted wool-felt upper walls (y = FLOOR_Y+15..PLATE_Y)
  g.box(A, FLOOR_Y + 15, C, B, PLATE_Y, C + WALL_T, feltCream);
  g.box(A, FLOOR_Y + 15, D_WALL - WALL_T, B, PLATE_Y, D_WALL, feltCream);
  g.box(A, FLOOR_Y + 15, C, A + WALL_T, PLATE_Y, D_WALL, feltCream);
  g.box(B - WALL_T, FLOOR_Y + 15, C, B, PLATE_Y, D_WALL, feltCream);

  // Horizontal quilted felt seam relief bands so every wall face has crisp tactile texture
  for (let fy = FLOOR_Y + 24; fy <= PLATE_Y - 12; fy += 10) {
    g.box(A - 1, fy, C - 1, B + 1, fy + 1, C, feltQuilt);
    g.box(A - 1, fy, D_WALL, B + 1, fy + 1, D_WALL + 1, feltQuilt);
    g.box(A - 1, fy, C - 1, A, fy + 1, D_WALL + 1, feltQuilt);
    g.box(B, fy, C - 1, B + 1, fy + 1, D_WALL + 1, feltQuilt);
  }

  // Ironthorn crimson & ochre stitched decorative felt bands (lower & upper belt)
  g.box(A - 1, FLOOR_Y + 15, C - 1, B + 1, FLOOR_Y + 19, C, feltCrimson);
  g.box(A - 1, FLOOR_Y + 15, D_WALL, B + 1, FLOOR_Y + 19, D_WALL + 1, feltCrimson);
  g.box(A - 1, FLOOR_Y + 15, C - 1, A, FLOOR_Y + 19, D_WALL + 1, feltCrimson);
  g.box(B, FLOOR_Y + 15, C - 1, B + 1, FLOOR_Y + 19, D_WALL + 1, feltCrimson);
  g.box(A - 1, FLOOR_Y + 20, C - 1, B + 1, FLOOR_Y + 20, C, feltOchre);
  g.box(A - 1, FLOOR_Y + 20, D_WALL, B + 1, FLOOR_Y + 20, D_WALL + 1, feltOchre);

  g.box(A - 1, PLATE_Y - 6, C - 1, B + 1, PLATE_Y - 2, C, feltCrimson);
  g.box(A - 1, PLATE_Y - 6, D_WALL, B + 1, PLATE_Y - 2, D_WALL + 1, feltCrimson);
  g.box(A - 1, PLATE_Y - 6, C - 1, A, PLATE_Y - 2, D_WALL + 1, feltCrimson);
  g.box(B, PLATE_Y - 6, C - 1, B + 1, PLATE_Y - 2, D_WALL + 1, feltCrimson);

  // Heavy Larch Timber Corner Posts, Vertical Structural Tent Ribs & Forged Iron Tie-Rings (4 facades)
  const ribXs = [A, A + 28, MID_X - 26, MID_X + 26, B - 28, B];
  for (const rx of ribXs) {
    g.box(rx - 1, FLOOR_Y, C - 2, rx + 1, PLATE_Y, C + 1, timberDark);
    g.box(rx - 1, FLOOR_Y, D_WALL - 1, rx + 1, PLATE_Y, D_WALL + 2, timberDark);
    // Iron tie-rings strapped to rib bases
    g.box(rx - 1, FLOOR_Y + 14, C - 2, rx + 1, FLOOR_Y + 16, C - 2, ironDark);
    g.box(rx - 1, FLOOR_Y + 14, D_WALL + 2, rx + 1, FLOOR_Y + 16, D_WALL + 2, ironDark);
  }
  const ribZs = [C, C + 25, MID_Z, D_WALL - 25, D_WALL];
  for (const rz of ribZs) {
    g.box(A - 2, FLOOR_Y, rz - 1, A + 1, PLATE_Y, rz + 1, timberDark);
    g.box(B - 1, FLOOR_Y, rz - 1, B + 2, PLATE_Y, rz + 1, timberDark);
    g.box(A - 2, FLOOR_Y + 14, rz - 1, A - 2, FLOOR_Y + 16, rz + 1, ironDark);
    g.box(B + 2, FLOOR_Y + 14, rz - 1, B + 2, FLOOR_Y + 16, rz + 1, ironDark);
  }

  // Grounded Larch Guy-Rope Anchor Stakes & Taut Press-Felt Guy-Ropes at 4 outer corners
  const stakeCorners = [
    [A - 8, C - 8, A - 2, C - 2],
    [B + 8, C - 8, B + 2, C - 2],
    [A - 8, D_WALL + 8, A - 2, D_WALL + 2],
    [B + 8, D_WALL + 8, B + 2, D_WALL + 2],
  ];
  for (const [sx, sz, ax, az] of stakeCorners) {
    g.box(sx - 3, 0, sz - 3, sx + 3, 5, sz + 3, frostDamp);
    g.box(sx - 1, 5, sz - 1, sx + 1, 18, sz + 1, timberDark);
    g.box(sx - 1, 18, sz - 1, sx + 1, 18, sz + 1, timberEndgrain);
    g.box(sx - 2, 15, sz - 2, sx + 2, 16, sz + 2, ironDark);
    // Taut guy-rope from iron stake collar up to eave corner ring
    addGuyRope(g, sx, 16, sz, ax, PLATE_Y - 3, az, ropeHempen, ironDark);
  }

  // ArchitecturalRelief Stepped Frost-Stone Windbreak Buttress Piers on Rear, Front, West & East
  const rearFrame = wallFrame(g, 'rear', C);
  steppedPier(rearFrame, {
    center: MID_X - 31,
    base: 0,
    spring: FLOOR_Y + 33,
    half: 4,
    stone: frostStoneWall,
    trim: frostTrim,
  });
  steppedPier(rearFrame, {
    center: MID_X + 31,
    base: 0,
    spring: FLOOR_Y + 33,
    half: 4,
    stone: frostStoneWall,
    trim: frostTrim,
  });

  const frontMainFrame = wallFrame(g, 'front', D_WALL);
  steppedPier(frontMainFrame, {
    center: A + 5,
    base: 0,
    spring: FLOOR_Y + 30,
    half: 3,
    stone: frostStoneWall,
    trim: frostTrim,
  });
  steppedPier(frontMainFrame, {
    center: B - 5,
    base: 0,
    spring: FLOOR_Y + 30,
    half: 3,
    stone: frostStoneWall,
    trim: frostTrim,
  });

  const westFrame = wallFrame(g, 'left', A);
  steppedPier(westFrame, {
    center: C + 7,
    base: 0,
    spring: FLOOR_Y + 26,
    half: 3,
    stone: frostStoneWall,
    trim: frostTrim,
  });
  steppedPier(westFrame, {
    center: D_WALL - 7,
    base: 0,
    spring: FLOOR_Y + 26,
    half: 3,
    stone: frostStoneWall,
    trim: frostTrim,
  });

  const eastFrame = wallFrame(g, 'right', B);
  steppedPier(eastFrame, {
    center: C + 7,
    base: 0,
    spring: FLOOR_Y + 26,
    half: 3,
    stone: frostStoneWall,
    trim: frostTrim,
  });
  steppedPier(eastFrame, {
    center: D_WALL - 7,
    base: 0,
    spring: FLOOR_Y + 26,
    half: 3,
    stone: frostStoneWall,
    trim: frostTrim,
  });

  // 3. Steep High-Ridge Snow-Shedding Felt Roof with Heavy Larch Collar & Ridgepole
  const halfSpanZ = Math.floor((D_WALL - C) / 2) + 5; // 55
  for (let dz = 0; dz <= halfSpanZ; dz += 1) {
    const rise = Math.round(((halfSpanZ - dz) / halfSpanZ) * (RIDGE_Y - PLATE_Y));
    const ry = PLATE_Y + rise;
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    const roofCol = dz % 8 === 0 ? timberDark : dz < 9 ? snowCap : dz % 4 === 0 ? feltQuilt : feltRoof;
    if (zN >= C - 5) {
      g.box(A - 5, ry, zN, B + 5, ry + 3, zN, roofCol);
    }
    if (zS <= D_WALL + 5) {
      g.box(A - 5, ry, zS, B + 5, ry + 3, zS, roofCol);
    }
  }
  // Fill East & West Gable Triangles (thick wool felt + larch bargeboards)
  for (let gy = PLATE_Y; gy <= RIDGE_Y; gy += 1) {
    const frac = (RIDGE_Y - gy) / (RIDGE_Y - PLATE_Y);
    const span = Math.max(1, Math.round(frac * (D_WALL - C) * 0.5));
    const z0 = MID_Z - span;
    const z1 = MID_Z + span;
    const gCol = gy % 10 === 0 ? timberMid : feltCream;
    g.box(A, gy, z0, A + 3, gy, z1, gCol);
    g.box(B - 3, gy, z0, B, gy, z1, gCol);
  }
  // Heavy Larch Ridge Beam & Projecting Ridgepole Endgrain Finials
  g.box(A - 9, RIDGE_Y, MID_Z - 3, B + 9, RIDGE_Y + 4, MID_Z + 3, timberDark);
  g.box(A - 10, RIDGE_Y + 1, MID_Z - 2, A - 8, RIDGE_Y + 5, MID_Z + 2, brassTrim);
  g.box(B + 8, RIDGE_Y + 1, MID_Z - 2, B + 10, RIDGE_Y + 5, MID_Z + 2, brassTrim);
  g.box(A - 10, RIDGE_Y + 1, MID_Z - 1, A - 10, RIDGE_Y + 3, MID_Z + 1, timberEndgrain);
  g.box(B + 10, RIDGE_Y + 1, MID_Z - 1, B + 10, RIDGE_Y + 3, MID_Z + 1, timberEndgrain);
  // Interior Larch Tie-Beams spanning West-East at PLATE_Y - 3 (flanking chimney)
  for (const bz of [C + 20, MID_Z - 18, MID_Z + 18, D_WALL - 20]) {
    g.box(A + 3, PLATE_Y - 3, bz - 1, B - 3, PLATE_Y, bz + 1, timberDark);
  }

  // 4. Projecting Front Windbreak Snow-Vestibule (+Z, z = D_WALL..VEST_Z1)
  const vX0 = MID_X - 22;
  const vX1 = MID_X + 22;
  // Vestibule side walls & front portal jambs
  g.box(vX0, FLOOR_Y, D_WALL, vX0 + 4, FLOOR_Y + 49, VEST_Z1, timberDark);
  g.box(vX1 - 4, FLOOR_Y, D_WALL, vX1, FLOOR_Y + 49, VEST_Z1, timberDark);
  g.box(vX0 + 1, FLOOR_Y + 13, D_WALL + 3, vX0 + 3, FLOOR_Y + 44, VEST_Z1 - 3, feltCream);
  g.box(vX1 - 3, FLOOR_Y + 13, D_WALL + 3, vX1 - 1, FLOOR_Y + 44, VEST_Z1 - 3, feltCream);
  // Front portal wall & header above wide clear doorway
  g.box(vX0, FLOOR_Y, VEST_Z1 - 3, MID_X - 14, FLOOR_Y + 49, VEST_Z1, timberDark);
  g.box(MID_X + 14, FLOOR_Y, VEST_Z1 - 3, vX1, FLOOR_Y + 49, VEST_Z1, timberDark);
  g.box(vX0, FLOOR_Y + 40, VEST_Z1 - 4, vX1, FLOOR_Y + 50, VEST_Z1, timberDark);
  g.box(vX0 - 1, FLOOR_Y + 44, VEST_Z1, vX1 + 1, FLOOR_Y + 46, VEST_Z1 + 1, feltCrimson);

  // Carved Frost-Stone & Brass Arch Relief on the Front Vestibule Portal
  const vestFrame = wallFrame(g, 'front', VEST_Z1 + 1);
  archRing(vestFrame, {
    center: MID_X,
    spring: FLOOR_Y + 31,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: frostTrim,
    joint: frostStoneDark,
    key: brassTrim,
  });

  // Sloped Vestibule Snow-Shedding Roof (pitched along X from center ridge)
  for (let dx = 0; dx <= 24; dx += 1) {
    const rise = Math.round(((24 - dx) / 24) * 15);
    const ry = FLOOR_Y + 47 + rise;
    const col = dx < 5 ? snowCap : dx % 6 === 0 ? timberDark : feltRoof;
    g.box(MID_X - dx, ry, D_WALL - 3, MID_X - dx, ry + 3, VEST_Z1 + 4, col);
    g.box(MID_X + dx, ry, D_WALL - 3, MID_X + dx, ry + 3, VEST_Z1 + 4, col);
  }
  // Fill Vestibule Front Gable Triangle
  for (let gy = FLOOR_Y + 49; gy <= FLOOR_Y + 62; gy += 1) {
    const span = Math.max(1, Math.round(((FLOOR_Y + 62 - gy) / 14) * 22));
    g.box(MID_X - span, gy, VEST_Z1 - 3, MID_X + span, gy, VEST_Z1, feltCream);
  }

  // Engraved Frost-Ward Rune Core (>= 2x2x2 emissive_rune) recessed into vestibule arch gable
  g.box(MID_X - 4, FLOOR_Y + 49, VEST_Z1 - 1, MID_X + 4, FLOOR_Y + 56, VEST_Z1 + 1, frostStoneDark);
  g.box(MID_X - 2, FLOOR_Y + 51, VEST_Z1, MID_X + 2, FLOOR_Y + 54, VEST_Z1 + 1, frostRune, 'emissive_rune');

  // Clear Main Entry Passageway & Vestibule Interior (100% unobstructed, 1.625m wide x 2.375m high)
  g.clearBox(MID_X - 13, FLOOR_Y, D_WALL - 8, MID_X + 13, FLOOR_Y + 38, VEST_Z1 + 3);
  // Heavy inner doorway timber lintel, jamb trim & inner carved timber archRing
  g.box(MID_X - 15, FLOOR_Y, D_WALL - 4, MID_X - 14, FLOOR_Y + 40, D_WALL + 1, timberMid);
  g.box(MID_X + 14, FLOOR_Y, D_WALL - 4, MID_X + 15, FLOOR_Y + 40, D_WALL + 1, timberMid);
  g.box(MID_X - 15, FLOOR_Y + 40, D_WALL - 4, MID_X + 15, FLOOR_Y + 42, D_WALL + 1, timberDark);
  const innerDoorFrame = wallFrame(g, 'front', D_WALL + 1);
  archRing(innerDoorFrame, {
    center: MID_X,
    spring: FLOOR_Y + 29,
    radius: 13,
    thickness: 2,
    depth: 2,
    stone: timberMid,
    joint: timberDark,
    key: brassTrim,
  });

  // 5. Eight Frost-Trimmed Double-Frame Observation Windows Across All 4 Facades
  // Front facade flanking vestibule (2)
  carveDoubleFrameWindowZ(g, A + 18, FLOOR_Y + 23, D_WALL, 1, 6, 15, pal, windowDefs, 'win_front_w');
  carveDoubleFrameWindowZ(g, B - 18, FLOOR_Y + 23, D_WALL, 1, 6, 15, pal, windowDefs, 'win_front_e');
  // Rear facade (2)
  carveDoubleFrameWindowZ(g, A + 28, FLOOR_Y + 23, C, -1, 6, 15, pal, windowDefs, 'win_rear_w');
  carveDoubleFrameWindowZ(g, B - 28, FLOOR_Y + 23, C, -1, 6, 15, pal, windowDefs, 'win_rear_e');
  // West facade above firewood shelter (2)
  carveDoubleFrameWindowX(g, C + 31, FLOOR_Y + 31, A, -1, 6, 14, pal, windowDefs, 'win_west_n');
  carveDoubleFrameWindowX(g, D_WALL - 31, FLOOR_Y + 31, A, -1, 6, 14, pal, windowDefs, 'win_west_s');
  // East facade above gear rack & snow-melt basin (2)
  carveDoubleFrameWindowX(g, C + 31, FLOOR_Y + 31, B, 1, 6, 14, pal, windowDefs, 'win_east_n');
  carveDoubleFrameWindowX(g, D_WALL - 31, FLOOR_Y + 31, B, 1, 6, 14, pal, windowDefs, 'win_east_s');

  // 6. Exterior West (-X): Grounded Split-Firewood & Coal Lean-To Shelter (x = 10..30, z = 36..108)
  g.box(10, 0, 36, A - 1, 2, 108, frostDamp);
  g.box(10, 3, 36, A - 1, 5, 108, frostStoneDark);
  g.box(12, 6, 37, A - 1, 6, 106, timberFloor);
  // Corner timber posts
  for (const pz of [38, 72, 105]) {
    g.box(12, 6, pz - 1, 14, 28, pz + 1, timberDark);
  }
  // Sloped lean-to felt snow-roof connected to West wall
  for (let dx = 0; dx <= 20; dx += 1) {
    const ry = 27 + Math.round((dx / 20) * 10);
    const col = dx > 14 ? snowCap : dx % 5 === 0 ? timberDark : feltRoof;
    g.box(10 + dx, ry, 35, 10 + dx, ry + 2, 109, col);
  }
  // Stacked split larch firewood logs with endgrain faces (North bay z = 42..68)
  for (let ly = 8; ly <= 22; ly += 3) {
    for (let lz = 44; lz <= 66; lz += 4) {
      g.box(15, ly, lz, A - 2, ly + 1, lz + 2, (ly + lz) % 2 === 0 ? timberMid : timberDark);
      g.box(15, ly, lz, 15, ly + 1, lz + 2, timberEndgrain);
    }
  }
  // Iron-banded black coal bin (South bay z = 77..101)
  g.box(15, 8, 77, A - 2, 18, 101, timberDark);
  g.clearBox(18, 10, 79, A - 4, 19, 99);
  g.box(18, 10, 79, A - 4, 15, 99, ironDark);

  // 7. Exterior East (+X): Expedition Ice-Pick Gear Rack & Dry-Carved Heated Snow-Melt Stone Basin
  // North East Bay: Ice-pick & climbing rope rack (x = B+1..169, z = 33..64)
  g.box(B + 1, 0, 33, 169, 2, 64, frostDamp);
  g.box(B + 1, 3, 33, 169, 5, 64, frostStoneDark);
  g.box(B + 3, 6, 36, B + 15, 26, 38, timberDark);
  g.box(B + 3, 6, 59, B + 15, 26, 61, timberDark);
  g.box(B + 3, 20, 36, B + 15, 23, 61, timberMid);
  // Hanging forged-iron ice picks & snowshoes
  for (const gz of [42, 50, 56]) {
    g.box(B + 8, 10, gz, B + 9, 22, gz, timberMid);
    g.box(B + 6, 20, gz - 1, B + 12, 22, gz + 1, ironDark);
  }

  // South East Bay: Dry-Carved Heated Snow-Melt Stone Basin (x = B+3..172, z = 74..113)
  // Grounded stone plinth & thick basin rim walls (zero static water voxels inside cavity!)
  g.box(B + 3, 0, 74, 172, 2, 113, frostDamp);
  g.box(B + 3, 3, 74, 172, 6, 113, frostStoneDark);
  g.box(B + 3, 7, 74, 172, 18, 113, frostStoneWall);
  g.box(B + 3, 18, 74, 172, 19, 113, frostTrim);
  // Carve dry interior cavity (x = B+6..168, y = 9..19, z = 78..109)
  g.clearBox(B + 6, 9, 78, 168, 19, 109);
  // Copper-lined basin bottom at y = 8
  g.box(B + 6, 8, 78, 168, 8, 109, copperPipe);

  // Insulated copper boiler feed pipe & dry-carved spout trough from stove wall to basin (y = 22..28)
  g.box(B, 22, 90, B + 12, 27, 97, frostStoneWall);
  g.clearBox(B + 3, 24, 91, B + 12, 28, 96);
  g.box(B, 23, 92, B + 4, 26, 95, copperPipe);
  g.box(B + 3, 23, 91, B + 12, 23, 96, copperPipe);

  // Rear (-Z) Fur-Pelt Drying Frame grounded at z = 14..19
  g.box(MID_X - 15, 0, 14, MID_X + 15, 5, 19, frostStoneDark);
  g.box(MID_X - 13, 6, 15, MID_X - 11, 31, 17, timberDark);
  g.box(MID_X + 11, 6, 15, MID_X + 13, 31, 17, timberDark);
  g.box(MID_X - 14, 29, 15, MID_X + 14, 31, 17, timberMid);
  g.box(MID_X - 9, 14, 15, MID_X + 9, 28, 17, furPelt);

  // 8. Walkable Interior Furnishings & Central Cast-Iron Heating Stove
  // Central masonry hearth pad
  g.box(MID_X - 13, FLOOR_Y - 1, MID_Z - 13, MID_X + 13, FLOOR_Y, MID_Z + 13, frostStoneDark);
  g.box(MID_X - 12, FLOOR_Y, MID_Z - 12, MID_X + 12, FLOOR_Y, MID_Z + 12, frostTrim);

  // Central Cast-Iron Heating Stove (x = MID_X-8..MID_X+8, z = MID_Z-8..MID_Z+8, y = FLOOR_Y+1..FLOOR_Y+31)
  g.box(MID_X - 8, FLOOR_Y + 1, MID_Z - 8, MID_X + 8, FLOOR_Y + 4, MID_Z + 8, ironDark);
  g.box(MID_X - 6, FLOOR_Y + 5, MID_Z - 6, MID_X + 6, FLOOR_Y + 27, MID_Z + 6, ironDark);
  g.box(MID_X - 8, FLOOR_Y + 27, MID_Z - 8, MID_X + 8, FLOOR_Y + 29, MID_Z + 8, brassTrim);
  // Recessed glowing ember firebox on +Z face with >= 2x2x2 emissive_glow core
  g.clearBox(MID_X - 4, FLOOR_Y + 8, MID_Z + 4, MID_X + 4, FLOOR_Y + 17, MID_Z + 6);
  g.box(MID_X - 3, FLOOR_Y + 9, MID_Z + 3, MID_X + 3, FLOOR_Y + 14, MID_Z + 5, emberGlow, 'emissive_glow');
  // Iron grate bars in front of ember firebox
  g.box(MID_X - 2, FLOOR_Y + 8, MID_Z + 6, MID_X - 1, FLOOR_Y + 17, MID_Z + 6, ironDark);
  g.box(MID_X + 1, FLOOR_Y + 8, MID_Z + 6, MID_X + 2, FLOOR_Y + 17, MID_Z + 6, ironDark);
  // Side copper snow-melt boiler tank & pipe running east toward the exterior spout
  g.box(MID_X + 8, FLOOR_Y + 13, MID_Z - 4, MID_X + 13, FLOOR_Y + 26, MID_Z + 4, copperPipe);
  g.box(MID_X + 13, FLOOR_Y + 15, MID_Z + 1, B - 3, FLOOR_Y + 17, MID_Z + 3, copperPipe);
  // Brass kettle seated atop stove plate
  g.box(MID_X - 4, FLOOR_Y + 30, MID_Z - 3, MID_X + 1, FLOOR_Y + 36, MID_Z + 3, brassTrim);

  // Continuous Insulated Cast-Iron Chimney Flue from Stove Top through Ridge Collar to y = 121
  g.box(MID_X - 4, FLOOR_Y + 29, MID_Z - 4, MID_X + 4, 121, MID_Z + 4, ironDark);
  // Stepped corbelled draft collar rings along chimney flue (6.25cm layered relief)
  g.box(MID_X - 5, FLOOR_Y + 44, MID_Z - 5, MID_X + 5, FLOOR_Y + 46, MID_Z + 5, brassTrim);
  g.box(MID_X - 6, RIDGE_Y + 1, MID_Z - 6, MID_X + 6, RIDGE_Y + 4, MID_Z + 6, frostStoneDark);
  g.box(MID_X - 5, RIDGE_Y + 5, MID_Z - 5, MID_X + 5, RIDGE_Y + 8, MID_Z + 5, frostTrim);
  g.box(MID_X - 5, 114, MID_Z - 5, MID_X + 5, 115, MID_Z + 5, ironDark);
  g.box(MID_X - 5, 118, MID_Z - 5, MID_X + 5, 121, MID_Z + 5, brassTrim);

  // Interior Flush-Connected Hanging Ridge Lantern (iron rod all the way to ridge beam, ZERO detached cells)
  g.box(MID_X, FLOOR_Y + 49, MID_Z + 20, MID_X, RIDGE_Y, MID_Z + 20, ironDark);
  g.box(MID_X - 3, FLOOR_Y + 47, MID_Z + 18, MID_X + 3, FLOOR_Y + 49, MID_Z + 23, brassTrim);
  g.box(MID_X - 1, FLOOR_Y + 43, MID_Z + 19, MID_X + 1, FLOOR_Y + 46, MID_Z + 22, emberGlow, 'emissive_glow');
  g.box(MID_X - 3, FLOOR_Y + 41, MID_Z + 18, MID_X + 3, FLOOR_Y + 42, MID_Z + 23, ironDark);

  // Twin Fur-Lined Expedition Sleeping Bunks along West interior wall (x = 38..56)
  for (const bz0 of [31, 79]) {
    const bz1 = bz0 + 28;
    g.box(38, FLOOR_Y, bz0, 56, FLOOR_Y + 5, bz1, timberDark);
    g.box(40, FLOOR_Y + 6, bz0 + 1, 55, FLOOR_Y + 9, bz1 - 1, feltCream);
    g.box(40, FLOOR_Y + 10, bz0 + 3, 55, FLOOR_Y + 12, bz1 - 6, furPelt);
    // Bolstered head pillow
    g.box(41, FLOOR_Y + 10, bz1 - 5, 54, FLOOR_Y + 13, bz1 - 1, feltCrimson);
  }

  // Hot-Drink & Ration Prep Counter + Expedition Logbook Stand along Rear-East interior (x = 108..138, z = 31..46)
  g.box(108, FLOOR_Y, 31, 138, FLOOR_Y + 13, 46, timberMid);
  g.box(106, FLOOR_Y + 14, 29, 140, FLOOR_Y + 15, 47, timberDark);
  // Brass tea kettle, glazed mugs, and open expedition logbook
  g.box(128, FLOOR_Y + 16, 35, 133, FLOOR_Y + 22, 40, brassTrim);
  g.box(110, FLOOR_Y + 16, 36, 113, FLOOR_Y + 19, 39, glazeMug);
  g.box(118, FLOOR_Y + 16, 36, 124, FLOOR_Y + 18, 44, feltCream);

  // Iron-Bound Expedition Supply & Firewood Chest (East-South interior, x = 120..138, z = 87..102)
  g.box(120, FLOOR_Y, 87, 138, FLOOR_Y + 10, 102, timberDark);
  g.box(120, FLOOR_Y + 11, 87, 138, FLOOR_Y + 13, 102, timberMid);
  g.box(120, FLOOR_Y + 3, 87, 138, FLOOR_Y + 4, 102, ironDark);
  g.box(127, FLOOR_Y + 8, 86, 132, FLOOR_Y + 11, 87, brassTrim);

  // Low Timber Warming Benches flanking the central stove
  g.box(64, FLOOR_Y, MID_Z - 9, 70, FLOOR_Y + 6, MID_Z + 9, timberMid);
  g.box(109, FLOOR_Y, MID_Z - 9, 115, FLOOR_Y + 6, MID_Z + 9, timberMid);

  // 9. Exterior Warm-Amber Storm Lanterns (`emissive_glow` >= 2x2x2, flush-connected brackets)
  addLanternBracket(g, MID_X - 18, FLOOR_Y + 28, VEST_Z1 + 3, 0, -3, ironDark, brassTrim, emberGlow);
  addLanternBracket(g, MID_X + 18, FLOOR_Y + 28, VEST_Z1 + 3, 0, -3, ironDark, brassTrim, emberGlow);
  addLanternBracket(g, MID_X, FLOOR_Y + 33, C - 3, 0, 3, ironDark, brassTrim, emberGlow);
  addLanternBracket(g, A - 3, FLOOR_Y + 36, MID_Z, 3, 0, ironDark, brassTrim, emberGlow);
  addLanternBracket(g, B + 3, FLOOR_Y + 36, MID_Z, -3, 0, ironDark, brassTrim, emberGlow);

  // Measure actual occupied bounds for exact channel & kinetic alignment
  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 10. Eight Frost-Trimmed Observation Window Glass Panes (positive 2-tuple size)
  const glassPanes = Object.freeze(
    windowDefs.map((w) => {
      const mx = (w.x0 + w.x1 + 1) * 0.5;
      const my = (w.y0 + w.y1 + 1) * 0.5;
      const mz = (w.z0 + w.z1 + 1) * 0.5;
      const widthM = r4((w.axis === 'z' ? w.x1 - w.x0 + 1 : w.z1 - w.z0 + 1) * VS);
      const heightM = r4((w.y1 - w.y0 + 1) * VS);
      return Object.freeze({
        id: w.id,
        position: Object.freeze([toX(mx), toY(my), toZ(mz)]),
        size: Object.freeze([widthM, heightM]),
        rotation: Object.freeze([0, w.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xd8ebf7,
        opacity: 0.44,
      });
    })
  );

  // 11. Eight Heavy Cold-Weather Felt Door Curtains & Expedition Wind Pennants (clothParts)
  const clothSpecs = [
    { id: 'vestibule_curtain_w', x: MID_X - 7.0, y: FLOOR_Y + 38, z: VEST_Z1 + 0.8, w: 0.56, h: 1.85, tint: 0x82302b, rotY: 0, pin: 'top', phase: 0.0 },
    { id: 'vestibule_curtain_e', x: MID_X + 7.0, y: FLOOR_Y + 38, z: VEST_Z1 + 0.8, w: 0.56, h: 1.85, tint: 0x82302b, rotY: 0, pin: 'top', phase: 0.7 },
    { id: 'front_felt_banner_w', x: A + 18, y: PLATE_Y - 5, z: D_WALL + 1.8, w: 0.62, h: 1.25, tint: 0xd8ccb8, rotY: 0, pin: 'top', phase: 1.2 },
    { id: 'front_felt_banner_e', x: B - 18, y: PLATE_Y - 5, z: D_WALL + 1.8, w: 0.62, h: 1.25, tint: 0xd8ccb8, rotY: 0, pin: 'top', phase: 1.9 },
    { id: 'rear_wind_skirt_w', x: A + 28, y: PLATE_Y - 5, z: C - 1.8, w: 0.64, h: 1.35, tint: 0x82302b, rotY: 0, pin: 'top', phase: 0.4 },
    { id: 'rear_wind_skirt_e', x: B - 28, y: PLATE_Y - 5, z: C - 1.8, w: 0.64, h: 1.35, tint: 0x82302b, rotY: 0, pin: 'top', phase: 1.5 },
    { id: 'ridge_pennant_w', x: A - 8, y: RIDGE_Y + 3, z: MID_Z, w: 0.88, h: 0.44, tint: 0xc49444, rotY: 0, pin: 'left', phase: 0.5 },
    { id: 'ridge_pennant_e', x: B + 8, y: RIDGE_Y + 3, z: MID_Z, w: 0.88, h: 0.44, tint: 0x82302b, rotY: 0, pin: 'left', phase: 1.8 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        id: cp.id,
        position: Object.freeze([
          toX(cp.x),
          r4(cp.pin === 'top' ? toY(cp.y) - cp.h * 0.5 : toY(cp.y)),
          toZ(cp.z),
        ]),
        size: Object.freeze([cp.w, cp.h]),
        rotation: Object.freeze([0, cp.rotY, 0]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: 0.09,
        phase: cp.phase,
      })
    )
  );

  // 12. Strict v2 waterLayout inside the dry-carved East heated snow-melt basin & boiler spout
  

  // 13. Build 3 Separable Kinetic Sub-Meshes (zero double-offset, scaled 1.28x, worldMinY >= 0)
  // Sub-mesh A: Rotary Forged-Iron & Brass Chimney Wind-Cowl Turbine (seated atop flue at y = 122)
  const turbineGrid = new VoxelCraftGrid(15, 10, 15, { voxelSizeMeters: VS });
  turbineGrid.box(5, 0, 5, 9, 8, 9, ironDark);
  turbineGrid.box(4, 8, 4, 10, 9, 10, brassTrim);
  // 4 curved radial wind-vanes around turbine rotor
  turbineGrid.box(1, 3, 6, 13, 6, 8, ironDark);
  turbineGrid.box(6, 3, 1, 8, 6, 13, ironDark);
  turbineGrid.box(1, 4, 5, 3, 5, 5, brassTrim);
  turbineGrid.box(11, 4, 9, 13, 5, 9, brassTrim);
  turbineGrid.box(9, 4, 1, 9, 5, 3, brassTrim);
  turbineGrid.box(5, 4, 11, 5, 5, 13, brassTrim);
  const turbinePivot = Object.freeze([toX(MID_X + 0.5), toY(122), toZ(MID_Z + 0.5)]);

  // Sub-mesh B: Hinged Insulated Larch-and-Felt Vestibule Door Leaf (pivoted at right jamb, localMinY === 0)
  const doorGrid = new VoxelCraftGrid(23, 36, 4, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 22, 35, 3, timberDark);
  doorGrid.box(3, 3, 1, 19, 32, 3, feltCrimson);
  // Crossed iron strap hinges & brass ring handle
  doorGrid.box(0, 6, 0, 22, 8, 3, ironDark);
  doorGrid.box(0, 26, 0, 22, 28, 3, ironDark);
  doorGrid.box(3, 15, 3, 5, 19, 3, brassTrim);
  const doorPivot = Object.freeze([toX(MID_X + 12.5), toY(FLOOR_Y), toZ(D_WALL + 0.5)]);

  // Sub-mesh C: Swaying Brass Vestibule Arch Storm Lantern (top-pivoted under arch, worldMinY >= 2.8m)
  const lanternGrid = new VoxelCraftGrid(8, 13, 8, { voxelSizeMeters: VS });
  lanternGrid.box(3, 9, 3, 4, 12, 4, ironDark);
  lanternGrid.box(1, 8, 1, 6, 8, 6, brassTrim);
  lanternGrid.box(2, 4, 2, 5, 7, 5, emberGlow, 'emissive_glow');
  lanternGrid.box(1, 1, 1, 6, 3, 6, ironDark);
  lanternGrid.box(3, 0, 3, 4, 0, 4, brassTrim);
  const lanternPivot = Object.freeze([toX(MID_X + 0.5), toY(FLOOR_Y + 43), toZ(VEST_Z1 - 5)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: turbinePivot }),
    Object.freeze({ ...kineticParts[1], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[2], pivot: lanternPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.82,
    metalness: 0.2,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
  });

  const turbineNode = buildKineticSubNode(TURBINE_NODE, turbineGrid, turbinePivot, lodLevel, {
    alignY: 'bottom',
  });
  const doorNode = buildKineticSubNode(DOOR_NODE, doorGrid, doorPivot, lodLevel, {
    alignX: 'right',
    alignY: 'bottom',
  });
  const lanternNode = buildKineticSubNode(LANTERN_NODE, lanternGrid, lanternPivot, lodLevel, {
    alignY: 'top',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    turbineNode,
    doorNode,
    lanternNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    const found = handle.object3D.children.find((c) => c?.name === targetName);
    if (found) return found;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,7.625,9.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.1,"hz":3.7,"floorY":0,"ceiling":6.4813}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
export const buildVisual = build;
