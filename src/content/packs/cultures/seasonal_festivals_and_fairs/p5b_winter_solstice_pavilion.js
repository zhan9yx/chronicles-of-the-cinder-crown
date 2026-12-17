/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p5b_winter_solstice_pavilion.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c8_seasonal_festivals_and_fairs`:
 * `c8_fest_winter_solstice_pavilion` (冬至暖炉亭 / Winter Solstice Hearth Pavilion).
 *
 * Pure deterministic hard-voxel architecture (zero fluid channels, zero cloth channels, zero hybrid flora):
 * - Grounded stepped frost-granite and bluestone octagonal podium (`groundOffsetY = 0`) with four
 *   unobstructed cardinal stepped approaches (`rise = 2`, `run = 3`, `width = 22` voxels) ensuring
 *   seamless walkable access from ground grade to `FLOOR_Y = 8`.
 * - Four stout red-brick corner piers with granite quoins and four crimson-lacquered cardinal
 *   `archRing` portals (`steppedPier` + `archRing` on all four facades), connected by diagonal
 *   warming-bench bays with frosted leaded-glass wind screens (`glassPanes`, 8 panes), sculpted
 *   hard-voxel evergreen pine-bough and holly-berry garlands, carved crimson-and-gold solstice
 *   hanging plaques, and frost icicles under the snow-draped eaves.
 * - Two-tier snow-dusted cerulean-slate octagonal heavy-eave roof with an illuminated octagonal
 *   clerestory star-lantern drum (`emissive_glow` visible on all four sides at night) and a
 *   hammered-copper smoke-vent cupola tower.
 * - Central octagonal bluestone-and-copper solstice hearth with blazing `emissive_glow` ember bed,
 *   flanking west and east cast-iron charcoal braziers, and four cardinal stair-pillar brass
 *   lanterns (`>= 2x2x2` flush-connected, zero detached voxels).
 * - Three separable pivot-centered kinetic sub-meshes (`position: {x, y, z}` object, zero
 *   double-offset): copper cupola star weathervane, suspended bronze solstice blessing bell, and
 *   central hearth draft damper handwheel.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_winter_solstice_pavilion';

const VS = 0.08; // 12.5 voxels/m
const W = 136; // 10.88m
const H = 112; // 8.96m
const D = 136; // 10.88m

const A = 20;
const B = 116;
const C = 20;
const D_WALL = 116;
const MID_X = 68;
const MID_Z = 68;

const FLOOR_Y = 8; // 0.64m walkable octagonal dais deck
const PLATE_Y = 54; // 4.32m lower heavy-eave plate
const DRUM_Y = 66; // 5.28m illuminated clerestory lantern drum base
const UPPER_EAVE_Y = 74; // 5.92m upper snow-dusted roof eave
const CUPOLA_Y = 88; // 7.04m hammered-copper smoke-vent cupola base

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = 68;
const CZ = 68;

const VANE_NODE = 'copper_chimney_vane';
const BELL_NODE = 'solstice_prayer_bell';
const DAMPER_NODE = 'hearth_damper_wheel';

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
  floors: Object.freeze([r3(FLOOR_Y * VS)]),
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'solstice_hearth_rotunda',
      name: '冬至围炉暖厅',
      floor: 0,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({
        x0: A + 6,
        x1: B - 6,
        y0: FLOOR_Y + 1,
        y1: PLATE_Y - 2,
        z0: C + 6,
        z1: D_WALL - 6,
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_cardinal_arch',
      face: '+z',
      x0: MID_X - 12,
      x1: MID_X + 12,
      y0: FLOOR_Y,
      y1: FLOOR_Y + 34,
      z: D_WALL - 4,
      widthMeters: r3(24 * VS),
      heightMeters: r3(34 * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
    Object.freeze({
      id: 'north_cardinal_arch',
      face: '-z',
      x0: MID_X - 12,
      x1: MID_X + 12,
      y0: FLOOR_Y,
      y1: FLOOR_Y + 34,
      z: C + 4,
      widthMeters: r3(24 * VS),
      heightMeters: r3(34 * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_hearth_damper',
    role: 'control',
    label: '旋转中央红铜暖炉风门手轮调节炉火旺度',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 84) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, 26, 77) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 88) }),
  }),
  Object.freeze({
    id: 'sock_solstice_bell',
    role: 'control',
    label: '敲响冬至檐下青铜祈福钟迎雪祈安',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 108) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, 42, D_WALL - 4) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 114) }),
  }),
  Object.freeze({
    id: 'sock_winter_hearth_light',
    role: 'light',
    label: '添旺中央冬至炭炉与东西两侧铁炭盆',
    approachLocal: Object.freeze({ position: staticPos(50, FLOOR_Y, MID_Z) }),
    contactLocal: Object.freeze({ position: staticPos(42, FLOOR_Y + 9, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(54, FLOOR_Y, MID_Z) }),
  }),
  Object.freeze({
    id: 'sock_hearth_fuel_chest',
    role: 'storage',
    label: '开启防潮松木炭匣取用冬至松炭与引火枝',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 50) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 5, 56) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 46) }),
  }),
  Object.freeze({
    id: 'sock_warming_bench',
    role: 'seat',
    label: '落座亭畔暖炉松木长凳围炉烤火取暖',
    approachLocal: Object.freeze({ position: staticPos(44, FLOOR_Y, 92) }),
    contactLocal: Object.freeze({ position: staticPos(38, FLOOR_Y + 6, 98) }),
    exitLocal: Object.freeze({ position: staticPos(48, FLOOR_Y, 88) }),
  }),
  Object.freeze({
    id: 'sock_mulled_spice_station',
    role: 'station',
    label: '借东侧铁炭盆温热冬至香料红酒与热汤',
    approachLocal: Object.freeze({ position: staticPos(86, FLOOR_Y, MID_Z) }),
    contactLocal: Object.freeze({ position: staticPos(94, FLOOR_Y + 9, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(82, FLOOR_Y, MID_Z) }),
  }),
  Object.freeze({
    id: 'sock_solstice_plaque',
    role: 'text',
    label: '阅览正门雕木冬至暖炉会节庆铭牌',
    approachLocal: Object.freeze({ position: staticPos(MID_X - 18, FLOOR_Y, D_WALL + 4) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X - 16, FLOOR_Y + 22, D_WALL - 2) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X - 20, FLOOR_Y, D_WALL + 8) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'festival_winter_solstice_pavilion',
  variantId: 'p5b_winter_solstice_pavilion',
  storageProfile: Object.freeze({
    kind: 'solstice_charcoal_fuel_chest',
    slots: 12,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '红铜排烟顶塔星纹风向标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.72,
    phase: 0.0,
    pivot: staticVec3(MID_X, 104, MID_Z),
  }),
  Object.freeze({
    id: BELL_NODE,
    node: BELL_NODE,
    label: '正门拱顶青铜冬至祈福钟',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    range: Object.freeze([-0.32, 0.32]),
    speed: 1.15,
    phase: 0.3,
    pivot: staticVec3(MID_X, 46, D_WALL - 4),
  }),
  Object.freeze({
    id: DAMPER_NODE,
    node: DAMPER_NODE,
    label: '中央暖炉铸铁风门调节手轮',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.85,
    phase: 0.1,
    pivot: staticVec3(MID_X, 26, 77),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_hearth_damper',
      kind: 'control',
      socket: 'sock_hearth_damper',
      node: DAMPER_NODE,
      at: staticVec3(MID_X, 26, 77),
    }),
    Object.freeze({
      id: 'port_solstice_bell',
      kind: 'control',
      socket: 'sock_solstice_bell',
      node: BELL_NODE,
      at: staticVec3(MID_X, 46, D_WALL - 4),
    }),
    Object.freeze({
      id: 'port_winter_hearth_light',
      kind: 'light',
      socket: 'sock_winter_hearth_light',
      at: staticVec3(42, FLOOR_Y + 9, MID_Z),
    }),
    Object.freeze({
      id: 'port_hearth_fuel_chest',
      kind: 'storage',
      socket: 'sock_hearth_fuel_chest',
      at: staticVec3(MID_X, FLOOR_Y + 5, 56),
      slots: 12,
      accepts: Object.freeze(['charcoal', 'firewood', 'pine_kindling', 'tinderbox']),
    }),
    Object.freeze({
      id: 'port_warming_bench',
      kind: 'seat',
      socket: 'sock_warming_bench',
      at: staticVec3(38, FLOOR_Y + 6, 98),
    }),
    Object.freeze({
      id: 'port_mulled_spice_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_mulled_spice_station',
      at: staticVec3(94, FLOOR_Y + 9, MID_Z),
    }),
    Object.freeze({
      id: 'port_solstice_plaque',
      kind: 'text',
      socket: 'sock_solstice_plaque',
      at: staticVec3(MID_X - 16, FLOOR_Y + 22, D_WALL - 2),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '冬至暖炉亭',
  nameEn: 'Winter Solstice Hearth Pavilion',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'festival_winter_solstice_pavilion',
  variantId: 'p5b_winter_solstice_pavilion',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(24 * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  graniteDark: paint('ashlar', 0x3b424d),
  graniteMid: paint('ashlar', 0x5c6675),
  graniteLight: paint('ashlar', 0x8691a0),
  brickDeep: paint('ashlar', 0x7c342b),
  brickWarm: paint('ashlar', 0xa24739),
  hearthStone: paint('ashlar', 0x4b4642),
  slateDeep: paint('tile', 0x2c3f55),
  slateMid: paint('tile', 0x3e5874),
  snowWhite: paint('plaster', 0xeaf2fa),
  snowShadow: paint('plaster', 0xcad8e8),
  iceCyan: paint('plaster', 0x9fd2ea),
  crimsonTimber: paint('timber', 0x822626),
  pineTimber: paint('timber', 0x6e4a2e),
  darkTimber: paint('timber', 0x452f1e),
  evergreenPine: paint('timber', 0x265434),
  hollyBerry: paint('plaster', 0xc92a2a),
  copperMid: paint('metal', 0xb6663c),
  copperBright: paint('metal', 0xda8b56),
  copperPatina: paint('metal', 0x488278),
  brassGold: paint('metal', 0xd8ad4e),
  ironDark: paint('metal', 0x2d3036),
  emberOrange: paint('glaze', 0xff7b24),
  lanternGold: paint('glaze', 0xffd166),
});

function evalColor(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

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
  if (maxX < minX) {
    return { minX: 0, maxX: gx - 1, minY: 0, maxY: gy - 1, minZ: 0, maxZ: gz - 1, cx: gx / 2, cz: gz / 2 };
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

function setCell(g, x, y, z, color, mat = null) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = evalColor(color, ix, iy, iz);
  if (mat) {
    g.set(ix, iy, iz, col, mat);
  } else {
    g.set(ix, iy, iz, col);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, color, mat = null) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  if (mat) {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  } else {
    g.box(ax, ay, az, bx, by, bz, color);
  }
}

function fillOctagon(g, cx, cz, y0, y1, radius, color) {
  const cut = Math.round(radius * 1.42);
  for (let y = y0; y <= y1; y++) {
    for (let z = cz - radius; z <= cz + radius; z++) {
      const dz = Math.abs(z - cz);
      for (let x = cx - radius; x <= cx + radius; x++) {
        const dx = Math.abs(x - cx);
        if (dx + dz <= cut) {
          setCell(g, x, y, z, color);
        }
      }
    }
  }
}

function addLanternPost(g, px, py, pz) {
  // Grounded stone-and-iron cheek post topped with 2x2x2 flush-connected emissive_glow lantern
  fillBox(g, px - 1, py, pz - 1, px + 1, py + 4, pz + 1, P.graniteLight);
  fillBox(g, px - 1, py + 5, pz - 1, px + 1, py + 5, pz + 1, P.ironDark);
  fillBox(g, px - 1, py + 6, pz - 1, px, py + 7, pz, P.lanternGold, 'emissive_glow');
  fillBox(g, px, py + 6, pz, px + 1, py + 7, pz + 1, P.lanternGold, 'emissive_glow');
  fillBox(g, px - 1, py + 8, pz - 1, px + 1, py + 8, pz + 1, P.copperMid);
  setCell(g, px, py + 9, pz, P.brassGold);
}

function buildPodiumAndStairs(g) {
  // Grounded octagonal frost-granite & bluestone podium (y = 0..FLOOR_Y)
  fillOctagon(g, MID_X, MID_Z, 0, 2, 52, P.graniteDark);
  fillOctagon(g, MID_X, MID_Z, 3, 5, 50, P.graniteMid);
  fillOctagon(g, MID_X, MID_Z, 6, FLOOR_Y, 48, P.graniteLight);

  // Decorative winter hearthstone floor paving & brass ring inlay at y = FLOOR_Y
  for (let z = MID_Z - 46; z <= MID_Z + 46; z++) {
    const dz = Math.abs(z - MID_Z);
    for (let x = MID_X - 46; x <= MID_X + 46; x++) {
      const dx = Math.abs(x - MID_X);
      if (dx + dz > 64) continue;
      const dist = Math.hypot(dx, dz);
      if (dist >= 43 && dist <= 46) {
        setCell(g, x, FLOOR_Y, z, (x + z) % 5 === 0 ? P.snowWhite : P.graniteDark);
      } else if (dist >= 28 && dist <= 30) {
        setCell(g, x, FLOOR_Y, z, P.brassGold);
      } else if (dist <= 16) {
        setCell(g, x, FLOOR_Y, z, (x + z) % 2 === 0 ? P.hearthStone : P.brickDeep);
      } else if ((x + z) % 6 === 0) {
        setCell(g, x, FLOOR_Y, z, P.graniteMid);
      }
    }
  }

  // Four wide continuous cardinal stairs (rise = 2, run = 3, width = 22 voxels) grounded to y = 0
  // Ensures zero levels_disconnected from y = 0 to y = FLOOR_Y (8)
  for (let step = 0; step < 4; step++) {
    const yTop = FLOOR_Y - step * 2;
    const off0 = step * 3;
    const off1 = off0 + 2;

    // +Z Front Stair
    const fz0 = D_WALL - 2 + off0;
    const fz1 = D_WALL - 2 + off1;
    fillBox(g, MID_X - 11, 0, fz0, MID_X + 11, yTop, fz1, step % 2 === 0 ? P.graniteLight : P.graniteMid);
    fillBox(g, MID_X - 13, 0, fz0, MID_X - 12, yTop + 3, fz1, P.brickDeep);
    fillBox(g, MID_X + 12, 0, fz0, MID_X + 13, yTop + 3, fz1, P.brickDeep);

    // -Z Rear Stair
    const rz1 = C + 2 - off0;
    const rz0 = C + 2 - off1;
    fillBox(g, MID_X - 11, 0, rz0, MID_X + 11, yTop, rz1, step % 2 === 0 ? P.graniteLight : P.graniteMid);
    fillBox(g, MID_X - 13, 0, rz0, MID_X - 12, yTop + 3, rz1, P.brickDeep);
    fillBox(g, MID_X + 12, 0, rz0, MID_X + 13, yTop + 3, rz1, P.brickDeep);

    // -X West Stair
    const wx1 = A + 2 - off0;
    const wx0 = A + 2 - off1;
    fillBox(g, wx0, 0, MID_Z - 11, wx1, yTop, MID_Z + 11, step % 2 === 0 ? P.graniteLight : P.graniteMid);
    fillBox(g, wx0, 0, MID_Z - 13, wx1, yTop + 3, MID_Z - 12, P.brickDeep);
    fillBox(g, wx0, 0, MID_Z + 12, wx1, yTop + 3, MID_Z + 13, P.brickDeep);

    // +X East Stair
    const ex0 = B - 2 + off0;
    const ex1 = B - 2 + off1;
    fillBox(g, ex0, 0, MID_Z - 11, ex1, yTop, MID_Z + 11, step % 2 === 0 ? P.graniteLight : P.graniteMid);
    fillBox(g, ex0, 0, MID_Z - 13, ex1, yTop + 3, MID_Z - 12, P.brickDeep);
    fillBox(g, ex0, 0, MID_Z + 12, ex1, yTop + 3, MID_Z + 13, P.brickDeep);
  }

  // Four glowing brass-and-copper stair-cheek lantern posts (visible on Front, Back, AND Side/Night)
  addLanternPost(g, MID_X - 13, 6, D_WALL + 5);
  addLanternPost(g, MID_X + 13, 6, D_WALL + 5);
  addLanternPost(g, MID_X - 13, 6, C - 5);
  addLanternPost(g, MID_X + 13, 6, C - 5);
  addLanternPost(g, A - 5, 6, MID_Z - 13);
  addLanternPost(g, B + 5, 6, MID_Z + 13);
}

function buildHearthAndBraziers(g) {
  // Central Octagonal Bluestone & Hammered-Copper Sacred Winter Hearth (x = 58..78, z = 58..78)
  fillOctagon(g, MID_X, MID_Z, FLOOR_Y, FLOOR_Y + 4, 11, P.hearthStone);
  fillOctagon(g, MID_X, MID_Z, FLOOR_Y + 5, FLOOR_Y + 6, 10, P.brickWarm);

  // 4 corner hearth piers rising around the open fire chamber (y = 14..23)
  const hCorners = [
    [-7, -7],
    [7, -7],
    [-7, 7],
    [7, 7],
  ];
  for (const [dx, dz] of hCorners) {
    fillBox(g, MID_X + dx - 1, FLOOR_Y + 5, MID_Z + dz - 1, MID_X + dx + 1, FLOOR_Y + 15, MID_Z + dz + 1, P.brickDeep);
    fillBox(g, MID_X + dx - 1, FLOOR_Y + 14, MID_Z + dz - 1, MID_X + dx + 1, FLOOR_Y + 15, MID_Z + dz + 1, P.brassGold);
  }

  // Glowing 6x4x6 hearth ember bed seated flush on hearth deck (y = 14..18, zero detached cells)
  fillBox(g, MID_X - 4, FLOOR_Y + 5, MID_Z - 4, MID_X + 4, FLOOR_Y + 6, MID_Z + 4, P.ironDark);
  fillBox(g, MID_X - 3, FLOOR_Y + 7, MID_Z - 3, MID_X + 3, FLOOR_Y + 10, MID_Z + 3, P.emberOrange, 'emissive_glow');
  fillBox(g, MID_X - 2, FLOOR_Y + 11, MID_Z - 2, MID_X + 2, FLOOR_Y + 12, MID_Z + 2, P.lanternGold, 'emissive_glow');

  // Hammered-copper tapered flue hood rising smoothly from y = 23 up into the cupola (y = 88)
  for (let y = FLOOR_Y + 15; y <= PLATE_Y + 4; y++) {
    const t = (y - (FLOOR_Y + 15)) / (PLATE_Y + 4 - (FLOOR_Y + 15));
    const r = Math.max(5, Math.round(10 - t * 5));
    fillOctagon(g, MID_X, MID_Z, y, y, r, y % 5 === 0 ? P.brassGold : P.copperMid);
  }
  // Hollow vertical flue core inside upper chimney shaft (y = 26..88)
  fillBox(g, MID_X - 5, PLATE_Y + 4, MID_Z - 5, MID_X + 5, CUPOLA_Y, MID_Z + 5, P.copperMid);
  g.clearBox(MID_X - 2, FLOOR_Y + 18, MID_Z - 2, MID_X + 2, CUPOLA_Y, MID_Z + 2);

  // Front (+Z) damper spindle mount on hearth hood at (MID_X, 26, 75..76)
  fillBox(g, MID_X - 2, 24, MID_Z + 6, MID_X + 2, 28, MID_Z + 8, P.ironDark);

  // Rear (-Z) waterproof pine-charcoal fuel chest behind central hearth (x = 63..73, z = 53..57)
  fillBox(g, MID_X - 5, FLOOR_Y + 1, MID_Z - 15, MID_X + 5, FLOOR_Y + 6, MID_Z - 11, P.pineTimber);
  fillBox(g, MID_X - 5, FLOOR_Y + 7, MID_Z - 15, MID_X + 5, FLOOR_Y + 7, MID_Z - 11, P.darkTimber);
  fillBox(g, MID_X - 1, FLOOR_Y + 4, MID_Z - 15, MID_X + 1, FLOOR_Y + 6, MID_Z - 15, P.brassGold);

  // Flanking Twin Cast-Iron Charcoal Braziers (West x = 42, East x = 94, z = MID_Z)
  for (const bx of [42, 94]) {
    fillBox(g, bx - 3, FLOOR_Y + 1, MID_Z - 3, bx + 3, FLOOR_Y + 2, MID_Z + 3, P.hearthStone);
    fillBox(g, bx - 2, FLOOR_Y + 3, MID_Z - 2, bx + 2, FLOOR_Y + 6, MID_Z + 2, P.ironDark);
    fillBox(g, bx - 3, FLOOR_Y + 7, MID_Z - 3, bx + 3, FLOOR_Y + 9, MID_Z + 3, P.ironDark);
    fillBox(g, bx - 3, FLOOR_Y + 8, MID_Z - 3, bx + 3, FLOOR_Y + 8, MID_Z + 3, P.copperBright);
    g.clearBox(bx - 2, FLOOR_Y + 9, MID_Z - 2, bx + 2, FLOOR_Y + 10, MID_Z + 2);
    // Flush-connected 3x3x3 blazing coal bed
    fillBox(g, bx - 1, FLOOR_Y + 8, MID_Z - 1, bx + 1, FLOOR_Y + 10, MID_Z + 1, P.emberOrange, 'emissive_glow');
  }
}

function buildPavilionStructureAndRoof(g) {
  // Eight main colonnade piers: 4 crimson-lacquered portal pairs + 4 stout red-brick corner piers
  const portalPiers = [
    [MID_X - 16, D_WALL - 4],
    [MID_X + 16, D_WALL - 4],
    [MID_X - 16, C + 4],
    [MID_X + 16, C + 4],
    [A + 4, MID_Z - 16],
    [A + 4, MID_Z + 16],
    [B - 4, MID_Z - 16],
    [B - 4, MID_Z + 16],
  ];

  for (const [px, pz] of portalPiers) {
    // Frost-granite plinth
    fillBox(g, px - 4, FLOOR_Y, pz - 4, px + 4, FLOOR_Y + 4, pz + 4, P.graniteDark);
    fillBox(g, px - 3, FLOOR_Y + 5, pz - 3, px + 3, FLOOR_Y + 6, pz + 3, P.brassGold);
    // Red-brick & crimson timber composite pier shaft (y = 15..49)
    fillBox(g, px - 3, FLOOR_Y + 7, pz - 3, px + 3, PLATE_Y - 5, pz + 3, P.brickWarm);
    for (let y = FLOOR_Y + 7; y <= PLATE_Y - 5; y++) {
      // Corner granite quoins alternating every 4 voxels
      const quoin = Math.floor(y / 4) % 2 === 0 ? P.graniteLight : P.crimsonTimber;
      setCell(g, px - 3, y, pz - 3, quoin);
      setCell(g, px + 3, y, pz - 3, quoin);
      setCell(g, px - 3, y, pz + 3, quoin);
      setCell(g, px + 3, y, pz + 3, quoin);
    }
    // Bracket capital & carved timber corbel (y = 50..54)
    fillBox(g, px - 4, PLATE_Y - 4, pz - 4, px + 4, PLATE_Y - 2, pz + 4, P.crimsonTimber);
    fillBox(g, px - 4, PLATE_Y - 1, pz - 4, px + 4, PLATE_Y, pz + 4, P.brassGold);
  }

  // Four cardinal arched portals using wallFrame + steppedPier + archRing
  const faces = [
    { face: 'front', plane: D_WALL - 4, axis: 'z', z0: D_WALL - 6, z1: D_WALL - 2, dir: 1 },
    { face: 'rear', plane: C + 4, axis: 'z', z0: C + 2, z1: C + 6, dir: -1 },
    { face: 'left', plane: A + 4, axis: 'x', x0: A + 2, x1: A + 6, dir: -1 },
    { face: 'right', plane: B - 4, axis: 'x', x0: B - 6, x1: B - 2, dir: 1 },
  ];
  for (const f of faces) {
    const frame = wallFrame(g, f.face, f.plane);
    steppedPier(frame, {
      center: MID_X - 16,
      base: FLOOR_Y + 1,
      spring: FLOOR_Y + 32,
      half: 4,
      stone: P.brickWarm,
      trim: P.graniteLight,
    });
    steppedPier(frame, {
      center: MID_X + 16,
      base: FLOOR_Y + 1,
      spring: FLOOR_Y + 32,
      half: 4,
      stone: P.brickWarm,
      trim: P.graniteLight,
    });
    archRing(frame, {
      center: MID_X,
      spring: FLOOR_Y + 32,
      radius: 13,
      thickness: 4,
      depth: 3,
      stone: P.crimsonTimber,
      joint: P.graniteLight,
      key: P.brassGold,
    });

    // Spandrel masonry & sculpted evergreen pine-bough + holly-berry garland along each portal lintel
    if (f.axis === 'z') {
      const zOut = f.dir > 0 ? f.z1 + 1 : f.z0 - 1;
      for (let u = MID_X - 16; u <= MID_X + 16; u++) {
        for (let v = FLOOR_Y + 34; v <= PLATE_Y; v++) {
          if (Math.hypot(u - MID_X, v - (FLOOR_Y + 32)) >= 16.5) {
            fillBox(g, u, v, f.z0, u, v, f.z1, v >= PLATE_Y - 2 ? P.crimsonTimber : P.brickDeep);
          }
        }
        // Sculpted hard-voxel pine-bough & holly-berry festive garland across eave lintel
        const swagY = PLATE_Y - 3 - Math.round(Math.sin(((u - (MID_X - 16)) / 32) * Math.PI) * 3);
        fillBox(g, u, swagY - 1, zOut, u, swagY, zOut, P.evergreenPine);
        if (Math.abs(u - MID_X) % 5 === 0) {
          setCell(g, u, swagY - 1, zOut, P.hollyBerry);
        }
      }
      // Two sculpted hard-voxel crimson-and-gold solstice hanging plaques flanking each cardinal arch
      for (const side of [-14, 14]) {
        fillBox(g, MID_X + side - 1, PLATE_Y - 16, zOut, MID_X + side + 1, PLATE_Y - 3, zOut, P.crimsonTimber);
        fillBox(g, MID_X + side - 1, PLATE_Y - 16, zOut, MID_X + side + 1, PLATE_Y - 15, zOut, P.brassGold);
        setCell(g, MID_X + side, PLATE_Y - 10, zOut, P.brassGold);
      }
    } else {
      const xOut = f.dir > 0 ? f.x1 + 1 : f.x0 - 1;
      for (let u = MID_Z - 16; u <= MID_Z + 16; u++) {
        for (let v = FLOOR_Y + 34; v <= PLATE_Y; v++) {
          if (Math.hypot(u - MID_Z, v - (FLOOR_Y + 32)) >= 16.5) {
            fillBox(g, f.x0, v, u, f.x1, v, u, v >= PLATE_Y - 2 ? P.crimsonTimber : P.brickDeep);
          }
        }
        const swagY = PLATE_Y - 3 - Math.round(Math.sin(((u - (MID_Z - 16)) / 32) * Math.PI) * 3);
        fillBox(g, xOut, swagY - 1, u, xOut, swagY, u, P.evergreenPine);
        if (Math.abs(u - MID_Z) % 5 === 0) {
          setCell(g, xOut, swagY - 1, u, P.hollyBerry);
        }
      }
      for (const side of [-14, 14]) {
        fillBox(g, xOut, PLATE_Y - 16, MID_Z + side - 1, xOut, PLATE_Y - 3, MID_Z + side + 1, P.crimsonTimber);
        fillBox(g, xOut, PLATE_Y - 16, MID_Z + side - 1, xOut, PLATE_Y - 15, MID_Z + side + 1, P.brassGold);
        setCell(g, xOut, PLATE_Y - 10, MID_Z + side, P.brassGold);
      }
    }
  }

  // Four diagonal bays: low brick knee-walls, interior pine warming benches, and timber window mullions
  const diagBays = [
    { x0: A + 4, z0: MID_Z - 16, x1: MID_X - 16, z1: C + 4, inX: 1, inZ: 1 },
    { x0: B - 4, z0: MID_Z - 16, x1: MID_X + 16, z1: C + 4, inX: -1, inZ: 1 },
    { x0: A + 4, z0: MID_Z + 16, x1: MID_X - 16, z1: D_WALL - 4, inX: 1, inZ: -1 },
    { x0: B - 4, z0: MID_Z + 16, x1: MID_X + 16, z1: D_WALL - 4, inX: -1, inZ: -1 },
  ];
  for (const bay of diagBays) {
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round(bay.x0 + (bay.x1 - bay.x0) * t);
      const z = Math.round(bay.z0 + (bay.z1 - bay.z0) * t);
      // Lower brick knee wall (y = FLOOR_Y..20)
      fillBox(g, x - 1, FLOOR_Y, z - 1, x + 1, FLOOR_Y + 10, z + 1, P.brickDeep);
      fillBox(g, x - 1, FLOOR_Y + 11, z - 1, x + 1, FLOOR_Y + 12, z + 1, P.graniteLight);
      // Interior pine warming bench seated against knee wall (y = FLOOR_Y..14)
      if (i >= 5 && i <= 27) {
        const bx = x + bay.inX * 3;
        const bz = z + bay.inZ * 3;
        fillBox(g, bx - 1, FLOOR_Y + 5, bz - 1, bx + 1, FLOOR_Y + 6, bz + 1, P.pineTimber);
        if (i === 7 || i === 16 || i === 25) {
          fillBox(g, bx - 1, FLOOR_Y, bz - 1, bx + 1, FLOOR_Y + 4, bz + 1, P.darkTimber);
        }
      }
      // Upper eave beam (y = PLATE_Y - 4..PLATE_Y)
      fillBox(g, x - 2, PLATE_Y - 4, z - 2, x + 2, PLATE_Y, z + 2, P.crimsonTimber);
      // Central timber mullion splitting each diagonal bay into 2 frosted leaded-glass panes
      if (i === 16) {
        fillBox(g, x - 1, FLOOR_Y + 12, z - 1, x + 1, PLATE_Y - 4, z + 1, P.darkTimber);
      }
      // Horizontal transom rail
      fillBox(g, x - 1, FLOOR_Y + 26, z - 1, x + 1, FLOOR_Y + 27, z + 1, P.darkTimber);
    }
  }

  // Lower Heavy-Eave Snow-Dusted Cerulean-Slate Octagonal Roof (y = PLATE_Y..DRUM_Y)
  for (let h = 0; h <= DRUM_Y - PLATE_Y; h++) {
    const y = PLATE_Y + h;
    const r = Math.round(52 - h * 1.45);
    const cutOut = Math.round(r * 1.42);
    for (let z = MID_Z - r; z <= MID_Z + r; z++) {
      const dz = Math.abs(z - MID_Z);
      for (let x = MID_X - r; x <= MID_X + r; x++) {
        const dx = Math.abs(x - MID_X);
        if (dx + dz <= cutOut) {
          const isRidge = Math.abs(dx - dz) <= 1 || dx <= 1 || dz <= 1;
          const isSnow = h <= 1 || h >= DRUM_Y - PLATE_Y - 2;
          const col = isRidge ? P.brassGold : isSnow ? P.snowWhite : Math.floor(h / 2) % 2 === 0 ? P.slateDeep : P.slateMid;
          setCell(g, x, y, z, col);
        }
      }
    }
  }
  // Sculpted pure-voxel frost icicles hanging flush under the lower snow eave edge (y = PLATE_Y - 3..PLATE_Y - 1)
  for (let u = MID_X - 24; u <= MID_X + 24; u += 6) {
    const len = 2 + (Math.abs(u) % 3);
    fillBox(g, u, PLATE_Y - len, D_WALL + 2, u, PLATE_Y, D_WALL + 2, P.iceCyan);
    fillBox(g, u, PLATE_Y - len, C - 2, u, PLATE_Y, C - 2, P.iceCyan);
    fillBox(g, A - 2, PLATE_Y - len, u, A - 2, PLATE_Y, u, P.iceCyan);
    fillBox(g, B + 2, PLATE_Y - len, u, B + 2, PLATE_Y, u, P.iceCyan);
  }

  // Illuminated Octagonal Clerestory Star-Lantern Drum (y = DRUM_Y..UPPER_EAVE_Y)
  // Solid timber-and-copper drum ring with flush-connected emissive_glow windows on all 4 sides
  for (let y = DRUM_Y; y <= UPPER_EAVE_Y; y++) {
    const r = 30;
    const cut = Math.round(r * 1.42);
    for (let z = MID_Z - r; z <= MID_Z + r; z++) {
      const dz = Math.abs(z - MID_Z);
      for (let x = MID_X - r; x <= MID_X + r; x++) {
        const dx = Math.abs(x - MID_X);
        const m = dx + dz;
        if (m <= cut && (m >= cut - 3 || dx >= r - 2 || dz >= r - 2)) {
          const isWindowY = y >= DRUM_Y + 2 && y <= UPPER_EAVE_Y - 2;
          const isCardinalWindow =
            (dz >= r - 2 && Math.abs(dx) <= 10 && Math.abs(dx) % 5 !== 0) ||
            (dx >= r - 2 && Math.abs(dz) <= 10 && Math.abs(dz) % 5 !== 0);
          if (isWindowY && isCardinalWindow) {
            setCell(g, x, y, z, P.lanternGold, 'emissive_glow');
          } else {
            setCell(g, x, y, z, y === DRUM_Y || y === UPPER_EAVE_Y ? P.brassGold : P.crimsonTimber);
          }
        }
      }
    }
  }

  // Upper Snow-Dusted Cerulean-Slate Pyramid Roof (y = UPPER_EAVE_Y..CUPOLA_Y)
  for (let h = 0; h <= CUPOLA_Y - UPPER_EAVE_Y; h++) {
    const y = UPPER_EAVE_Y + h;
    const r = Math.max(8, Math.round(35 - h * 1.9));
    const cut = Math.round(r * 1.42);
    for (let z = MID_Z - r; z <= MID_Z + r; z++) {
      const dz = Math.abs(z - MID_Z);
      for (let x = MID_X - r; x <= MID_X + r; x++) {
        const dx = Math.abs(x - MID_X);
        if (dx + dz <= cut) {
          const isRidge = Math.abs(dx - dz) <= 1 || dx <= 1 || dz <= 1;
          const col = isRidge ? P.brassGold : h <= 2 || h >= CUPOLA_Y - UPPER_EAVE_Y - 3 ? P.snowWhite : Math.floor(h / 2) % 2 === 0 ? P.slateDeep : P.slateMid;
          setCell(g, x, y, z, col);
        }
      }
    }
  }

  // Hammered-Copper Smoke-Vent Cupola Tower (y = CUPOLA_Y..103)
  fillOctagon(g, MID_X, MID_Z, CUPOLA_Y, CUPOLA_Y + 2, 10, P.copperMid);
  // 4 corner copper cupola struts framing glowing hearth smoke-vent core
  const cStruts = [
    [-6, -6],
    [6, -6],
    [-6, 6],
    [6, 6],
    [0, -7],
    [0, 7],
    [-7, 0],
    [7, 0],
  ];
  for (const [dx, dz] of cStruts) {
    fillBox(g, MID_X + dx - 1, CUPOLA_Y + 2, MID_Z + dz - 1, MID_X + dx + 1, CUPOLA_Y + 10, MID_Z + dz + 1, P.copperBright);
  }
  // Glowing hearth-flue warm lantern beacon inside cupola (flush-connected to cupola floor, visible 360 deg at night!)
  fillBox(g, MID_X - 3, CUPOLA_Y + 2, MID_Z - 3, MID_X + 3, CUPOLA_Y + 8, MID_Z + 3, P.emberOrange, 'emissive_glow');
  // Copper cupola pagoda cap & finial post (y = 98..103)
  for (let h = 0; h < 6; h++) {
    const r = Math.max(2, 9 - h);
    fillOctagon(g, MID_X, MID_Z, CUPOLA_Y + 10 + h, CUPOLA_Y + 10 + h, r, h % 2 === 0 ? P.copperPatina : P.copperBright);
  }
  fillBox(g, MID_X - 1, CUPOLA_Y + 14, MID_Z - 1, MID_X + 1, CUPOLA_Y + 16, MID_Z + 1, P.brassGold);
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.62,
    metalness: 0.48,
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
    if (!buf.materialKey) buf.materialKey = 'standard';
    buf.name = buf.materialKey;
  }
  return {
    name,
    isBone: true,
    position: { x: pivotObj.x, y: pivotObj.y, z: pivotObj.z },
    pivot: [pivotObj.x, pivotObj.y, pivotObj.z],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function buildWeathervaneGrid() {
  const sg = new VoxelCraftGrid(20, 8, 6, { voxelSizeMeters: VS });
  // Vertical spindle
  fillBox(sg, 9, 0, 2, 10, 6, 3, P.brassGold);
  // Horizontal arrow shaft
  fillBox(sg, 2, 4, 2, 17, 5, 3, P.copperBright);
  // Arrowhead at +X
  fillBox(sg, 16, 3, 2, 18, 6, 3, P.brassGold);
  fillBox(sg, 18, 4, 2, 19, 5, 3, P.brassGold);
  // Solstice crescent tail fin at -X
  fillBox(sg, 1, 2, 2, 3, 7, 3, P.copperMid);
  fillBox(sg, 0, 3, 2, 1, 6, 3, P.copperPatina);
  return sg;
}

function buildSolsticeBellGrid() {
  const sg = new VoxelCraftGrid(10, 12, 10, { voxelSizeMeters: VS });
  // Top hanging yoke
  fillBox(sg, 4, 9, 4, 5, 11, 5, P.ironDark);
  // Bell crown
  fillBox(sg, 3, 7, 3, 6, 8, 6, P.brassGold);
  // Bell waist
  fillBox(sg, 2, 4, 2, 7, 6, 7, P.copperBright);
  // Flared sound bow rim
  fillBox(sg, 1, 2, 1, 8, 3, 8, P.brassGold);
  // Clapper ball beneath rim
  fillBox(sg, 4, 0, 4, 5, 1, 5, P.ironDark);
  return sg;
}

function buildDamperWheelGrid() {
  const sg = new VoxelCraftGrid(12, 12, 3, { voxelSizeMeters: VS });
  const c = 5.5;
  for (let y = 0; y < 12; y++) {
    for (let x = 0; x < 12; x++) {
      const d = Math.hypot(x - c, y - c);
      if ((d >= 4.0 && d <= 5.4) || d <= 1.8 || (d < 4.5 && (Math.abs(x - c) <= 0.8 || Math.abs(y - c) <= 0.8))) {
        fillBox(sg, x, y, 0, x, y, 2, d <= 2.0 ? P.ironDark : P.brassGold);
      }
    }
  }
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);

  buildPodiumAndStairs(g);
  buildHearthAndBraziers(g);
  buildPavilionStructureAndRoof(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 8 frosted leaded-glass wind-screen panes across the 4 diagonal bays
  const glassSpecs = [
    { id: 'pane_nw_1', x: 30, y: 34, z: 44, rotY: r4(Math.PI * 0.25) },
    { id: 'pane_nw_2', x: 44, y: 34, z: 30, rotY: r4(Math.PI * 0.25) },
    { id: 'pane_ne_1', x: 106, y: 34, z: 44, rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_ne_2', x: 92, y: 34, z: 30, rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_sw_1', x: 30, y: 34, z: 92, rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_sw_2', x: 44, y: 34, z: 106, rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_se_1', x: 106, y: 34, z: 92, rotY: r4(Math.PI * 0.25) },
    { id: 'pane_se_2', x: 92, y: 34, z: 106, rotY: r4(Math.PI * 0.25) },
  ];
  const glassPanes = Object.freeze(
    glassSpecs.map((gp) =>
      Object.freeze({
        id: gp.id,
        position: Object.freeze([toX(gp.x), toY(gp.y), toZ(gp.z)]),
        size: Object.freeze([0.88, 1.92]),
        rotation: Object.freeze([0, gp.rotY, 0]),
        tint: 0xd6efff,
        opacity: 0.44,
      })
    )
  );

  const pivotVaneObj = { x: toX(MID_X), y: toY(104), z: toZ(MID_Z) };
  const pivotBellObj = { x: toX(MID_X), y: toY(46), z: toZ(D_WALL - 4) };
  const pivotDamperObj = { x: toX(MID_X), y: toY(26), z: toZ(77) };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([pivotVaneObj.x, pivotVaneObj.y, pivotVaneObj.z]) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze([pivotBellObj.x, pivotBellObj.y, pivotBellObj.z]) }),
    Object.freeze({ ...kineticParts[2], pivot: Object.freeze([pivotDamperObj.x, pivotDamperObj.y, pivotDamperObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.72,
    metalness: 0.36,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const vaneNode = buildKineticSubNode(VANE_NODE, buildWeathervaneGrid(), pivotVaneObj, lodLevel, {
    alignY: 'bottom',
  });
  const bellNode = buildKineticSubNode(BELL_NODE, buildSolsticeBellGrid(), pivotBellObj, lodLevel, {
    alignY: 'top',
  });
  const damperNode = buildKineticSubNode(DAMPER_NODE, buildDamperWheelGrid(), pivotDamperObj, lodLevel, {
    alignY: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    vaneNode,
    bellNode,
    damperNode,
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
