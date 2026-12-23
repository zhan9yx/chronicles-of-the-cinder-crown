/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p5b_winter_solstice_pavilion.js
 * Unified Variant B (VS = 0.0625m) Precision-Sculpted Pure-Hard-Voxel upgrade module:
 * `c8_fest_winter_solstice_pavilion` (冬至暖炉亭 / Winter Solstice Hearth Pavilion).
 *
 * In-place 6.25cm upgrade preserving 100% of original octagonal podium, four cardinal
 * stepped approaches, crimson-lacquered archRing portals, diagonal warming-bench bays,
 * 8 frosted glassPanes, snow-dusted two-tier cerulean-slate octagonal roof, glowing
 * clerestory lantern drum, hammered-copper smoke-vent cupola, central solstice hearth,
 * flanking twin cast-iron braziers, 3 separable pivot-centered kinetic sub-meshes
 * (`copper_chimney_vane`, `solstice_prayer_bell`, `hearth_damper_wheel`), and all exports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_winter_solstice_pavilion';

const VS = 0.0625; // 16 voxels/m unified Variant B precision
const S = 1.28;
const sc = (n) => Math.round(n * S);

const W = sc(136); // 174 (10.875m)
const H = sc(112); // 143 (8.9375m)
const D = sc(136); // 174 (10.875m)

const A = sc(20); // 26
const B = sc(116); // 148
const C = sc(20); // 26
const D_WALL = sc(116); // 148
const MID_X = sc(68); // 87
const MID_Z = sc(68); // 87

const FLOOR_Y = sc(8); // 10 (0.625m walkable octagonal dais deck)
const PLATE_Y = sc(54); // 69 (4.3125m lower heavy-eave plate)
const DRUM_Y = sc(66); // 84 (5.25m illuminated clerestory lantern drum base)
const UPPER_EAVE_Y = sc(74); // 95 (5.9375m upper snow-dusted roof eave)
const CUPOLA_Y = sc(88); // 113 (7.0625m hammered-copper smoke-vent cupola base)

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = MID_X;
const CZ = MID_Z;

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
        x0: A + sc(6),
        x1: B - sc(6),
        y0: FLOOR_Y + 1,
        y1: PLATE_Y - 2,
        z0: C + sc(6),
        z1: D_WALL - sc(6),
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_cardinal_arch',
      face: '+z',
      x0: MID_X - sc(12),
      x1: MID_X + sc(12),
      y0: FLOOR_Y,
      y1: FLOOR_Y + sc(34),
      z: D_WALL - sc(4),
      widthMeters: r3(sc(24) * VS),
      heightMeters: r3(sc(34) * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
    Object.freeze({
      id: 'north_cardinal_arch',
      face: '-z',
      x0: MID_X - sc(12),
      x1: MID_X + sc(12),
      y0: FLOOR_Y,
      y1: FLOOR_Y + sc(34),
      z: C + sc(4),
      widthMeters: r3(sc(24) * VS),
      heightMeters: r3(sc(34) * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_hearth_damper',
    role: 'control',
    label: '旋转中央红铜暖炉风门手轮调节炉火旺度',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, sc(84)) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, sc(26), sc(77)) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, sc(88)) }),
  }),
  Object.freeze({
    id: 'sock_solstice_bell',
    role: 'control',
    label: '敲响冬至檐下青铜祈福钟迎雪祈安',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, sc(108)) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, sc(42), D_WALL - sc(4)) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, sc(114)) }),
  }),
  Object.freeze({
    id: 'sock_winter_hearth_light',
    role: 'light',
    label: '添旺中央冬至炭炉与东西两侧铁炭盆',
    approachLocal: Object.freeze({ position: staticPos(sc(50), FLOOR_Y, MID_Z) }),
    contactLocal: Object.freeze({ position: staticPos(sc(42), FLOOR_Y + sc(9), MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(sc(54), FLOOR_Y, MID_Z) }),
  }),
  Object.freeze({
    id: 'sock_hearth_fuel_chest',
    role: 'storage',
    label: '开启防潮松木炭匣取用冬至松炭与引火枝',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, sc(50)) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + sc(5), sc(56)) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, sc(46)) }),
  }),
  Object.freeze({
    id: 'sock_warming_bench',
    role: 'seat',
    label: '落座亭畔暖炉松木长凳围炉烤火取暖',
    approachLocal: Object.freeze({ position: staticPos(sc(44), FLOOR_Y, sc(92)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(38), FLOOR_Y + sc(6), sc(98)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(48), FLOOR_Y, sc(88)) }),
  }),
  Object.freeze({
    id: 'sock_mulled_spice_station',
    role: 'station',
    label: '借东侧铁炭盆温热冬至香料红酒与热汤',
    approachLocal: Object.freeze({ position: staticPos(sc(86), FLOOR_Y, MID_Z) }),
    contactLocal: Object.freeze({ position: staticPos(sc(94), FLOOR_Y + sc(9), MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(sc(82), FLOOR_Y, MID_Z) }),
  }),
  Object.freeze({
    id: 'sock_solstice_plaque',
    role: 'text',
    label: '阅览正门雕木冬至暖炉会节庆铭牌',
    approachLocal: Object.freeze({ position: staticPos(MID_X - sc(18), FLOOR_Y, D_WALL + sc(4)) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X - sc(16), FLOOR_Y + sc(22), D_WALL - sc(2)) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X - sc(20), FLOOR_Y, D_WALL + sc(8)) }),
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
    pivot: staticVec3(MID_X, sc(104), MID_Z),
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
    pivot: staticVec3(MID_X, sc(46), D_WALL - sc(4)),
  }),
  Object.freeze({
    id: DAMPER_NODE,
    node: DAMPER_NODE,
    label: '中央暖炉铸铁风门调节手轮',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.85,
    phase: 0.1,
    pivot: staticVec3(MID_X, sc(26), sc(77)),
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
      at: staticVec3(MID_X, sc(26), sc(77)),
    }),
    Object.freeze({
      id: 'port_solstice_bell',
      kind: 'control',
      socket: 'sock_solstice_bell',
      node: BELL_NODE,
      at: staticVec3(MID_X, sc(46), D_WALL - sc(4)),
    }),
    Object.freeze({
      id: 'port_winter_hearth_light',
      kind: 'light',
      socket: 'sock_winter_hearth_light',
      at: staticVec3(sc(42), FLOOR_Y + sc(9), MID_Z),
    }),
    Object.freeze({
      id: 'port_hearth_fuel_chest',
      kind: 'storage',
      socket: 'sock_hearth_fuel_chest',
      at: staticVec3(MID_X, FLOOR_Y + sc(5), sc(56)),
      slots: 12,
      accepts: Object.freeze(['charcoal', 'firewood', 'pine_kindling', 'tinderbox']),
    }),
    Object.freeze({
      id: 'port_warming_bench',
      kind: 'seat',
      socket: 'sock_warming_bench',
      at: staticVec3(sc(38), FLOOR_Y + sc(6), sc(98)),
    }),
    Object.freeze({
      id: 'port_mulled_spice_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_mulled_spice_station',
      at: staticVec3(sc(94), FLOOR_Y + sc(9), MID_Z),
    }),
    Object.freeze({
      id: 'port_solstice_plaque',
      kind: 'text',
      socket: 'sock_solstice_plaque',
      at: staticVec3(MID_X - sc(16), FLOOR_Y + sc(22), D_WALL - sc(2)),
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
  doorClearWidthM: r3(sc(24) * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function q2Weather(baseFn, dampH = 18) {
  return (x, y, z) => {
    const hex = typeof baseFn === 'function' ? baseFn(x, y, z) : baseFn;
    const by = y >> 2;
    const damp = y < dampH ? -0.06 * (1 - (by * 4) / dampH) : 0;
    const drift = (((((x >> 3) * 3 + by * 5 + (z >> 3) * 7) % 5) - 2) * 0.01);
    return shadeColorHex(hex, 1 + damp + drift);
  };
}

// Evaluated surface paint palette with 2x2 elevation weathering
const P = Object.freeze({
  graniteDark: q2Weather(paint('ashlar', 0x3b424d), 16),
  graniteMid: q2Weather(paint('ashlar', 0x5c6675), 14),
  graniteLight: q2Weather(paint('ashlar', 0x8691a0), 12),
  brickDeep: q2Weather(paint('ashlar', 0x7c342b), 16),
  brickWarm: q2Weather(paint('ashlar', 0xa24739), 16),
  hearthStone: q2Weather(paint('ashlar', 0x4b4642), 14),
  slateDeep: q2Weather(paint('tile', 0x2c3f55), 10),
  slateMid: q2Weather(paint('tile', 0x3e5874), 10),
  snowWhite: q2Weather(paint('plaster', 0xeaf2fa), 8),
  snowShadow: q2Weather(paint('plaster', 0xcad8e8), 8),
  iceCyan: q2Weather(paint('plaster', 0x9fd2ea), 8),
  crimsonTimber: q2Weather(paint('timber', 0x822626), 14),
  pineTimber: q2Weather(paint('timber', 0x6e4a2e), 14),
  darkTimber: q2Weather(paint('timber', 0x452f1e), 14),
  evergreenPine: q2Weather(paint('timber', 0x265434), 10),
  hollyBerry: q2Weather(paint('plaster', 0xc92a2a), 8),
  copperMid: q2Weather(paint('metal', 0xb6663c), 12),
  copperBright: q2Weather(paint('metal', 0xda8b56), 12),
  copperPatina: q2Weather(paint('metal', 0x488278), 12),
  brassGold: q2Weather(paint('metal', 0xd8ad4e), 10),
  ironDark: q2Weather(paint('metal', 0x2d3036), 12),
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
  // Grounded stone-and-iron cheek post topped with flush-connected emissive_glow lantern
  fillBox(g, px - 2, py, pz - 2, px + 2, py + 5, pz + 2, P.graniteLight);
  fillBox(g, px - 2, py + 6, pz - 2, px + 2, py + 6, pz + 2, P.ironDark);
  fillBox(g, px - 1, py + 7, pz - 1, px + 1, py + 9, pz + 1, P.lanternGold, 'emissive_glow');
  fillBox(g, px - 2, py + 10, pz - 2, px + 2, py + 10, pz + 2, P.copperMid);
  fillBox(g, px, py + 11, pz, px, py + 12, pz, P.brassGold);
}

function buildPodiumAndStairs(g) {
  // Grounded octagonal frost-granite & bluestone podium (y = 0..FLOOR_Y)
  fillOctagon(g, MID_X, MID_Z, 0, 3, sc(52), P.graniteDark);
  fillOctagon(g, MID_X, MID_Z, 4, 6, sc(50), P.graniteMid);
  fillOctagon(g, MID_X, MID_Z, 7, FLOOR_Y, sc(48), P.graniteLight);

  // Decorative winter hearthstone floor paving & brass ring inlay at y = FLOOR_Y
  const rPave = sc(46);
  const cutPave = Math.round(rPave * 1.42);
  for (let z = MID_Z - rPave; z <= MID_Z + rPave; z++) {
    const dz = Math.abs(z - MID_Z);
    for (let x = MID_X - rPave; x <= MID_X + rPave; x++) {
      const dx = Math.abs(x - MID_X);
      if (dx + dz > cutPave) continue;
      const dist = Math.hypot(dx, dz);
      if (dist >= sc(43) && dist <= rPave) {
        setCell(g, x, FLOOR_Y, z, ((x >> 1) + (z >> 1)) % 5 === 0 ? P.snowWhite : P.graniteDark);
      } else if (dist >= sc(28) && dist <= sc(30)) {
        setCell(g, x, FLOOR_Y, z, P.brassGold);
      } else if (dist <= sc(16)) {
        setCell(g, x, FLOOR_Y, z, ((x >> 1) + (z >> 1)) % 2 === 0 ? P.hearthStone : P.brickDeep);
      } else if (((x >> 1) + (z >> 1)) % 6 === 0) {
        setCell(g, x, FLOOR_Y, z, P.graniteMid);
      }
    }
  }

  // Four wide continuous cardinal stairs (5 steps, rise = 2, run = 3, width = 28 voxels) grounded to y = 0
  const halfW = sc(11);
  for (let step = 0; step < 5; step++) {
    const yTop = FLOOR_Y - step * 2;
    const off0 = step * 3;
    const off1 = off0 + 2;

    // +Z Front Stair
    const fz0 = D_WALL - 3 + off0;
    const fz1 = D_WALL - 3 + off1;
    fillBox(g, MID_X - halfW, 0, fz0, MID_X + halfW, yTop, fz1, step % 2 === 0 ? P.graniteLight : P.graniteMid);
    fillBox(g, MID_X - halfW - 3, 0, fz0, MID_X - halfW - 1, yTop + 4, fz1, P.brickDeep);
    fillBox(g, MID_X + halfW + 1, 0, fz0, MID_X + halfW + 3, yTop + 4, fz1, P.brickDeep);

    // -Z Rear Stair
    const rz1 = C + 3 - off0;
    const rz0 = C + 3 - off1;
    fillBox(g, MID_X - halfW, 0, rz0, MID_X + halfW, yTop, rz1, step % 2 === 0 ? P.graniteLight : P.graniteMid);
    fillBox(g, MID_X - halfW - 3, 0, rz0, MID_X - halfW - 1, yTop + 4, rz1, P.brickDeep);
    fillBox(g, MID_X + halfW + 1, 0, rz0, MID_X + halfW + 3, yTop + 4, rz1, P.brickDeep);

    // -X West Stair
    const wx1 = A + 3 - off0;
    const wx0 = A + 3 - off1;
    fillBox(g, wx0, 0, MID_Z - halfW, wx1, yTop, MID_Z + halfW, step % 2 === 0 ? P.graniteLight : P.graniteMid);
    fillBox(g, wx0, 0, MID_Z - halfW - 3, wx1, yTop + 4, MID_Z - halfW - 1, P.brickDeep);
    fillBox(g, wx0, 0, MID_Z + halfW + 1, wx1, yTop + 4, MID_Z + halfW + 3, P.brickDeep);

    // +X East Stair
    const ex0 = B - 3 + off0;
    const ex1 = B - 3 + off1;
    fillBox(g, ex0, 0, MID_Z - halfW, ex1, yTop, MID_Z + halfW, step % 2 === 0 ? P.graniteLight : P.graniteMid);
    fillBox(g, ex0, 0, MID_Z - halfW - 3, ex1, yTop + 4, MID_Z - halfW - 1, P.brickDeep);
    fillBox(g, ex0, 0, MID_Z + halfW + 1, ex1, yTop + 4, MID_Z + halfW + 3, P.brickDeep);
  }

  // Six glowing brass-and-copper stair-cheek lantern posts
  const lpY = sc(6);
  addLanternPost(g, MID_X - halfW - 2, lpY, D_WALL + sc(5));
  addLanternPost(g, MID_X + halfW + 2, lpY, D_WALL + sc(5));
  addLanternPost(g, MID_X - halfW - 2, lpY, C - sc(5));
  addLanternPost(g, MID_X + halfW + 2, lpY, C - sc(5));
  addLanternPost(g, A - sc(5), lpY, MID_Z - halfW - 2);
  addLanternPost(g, B + sc(5), lpY, MID_Z + halfW + 2);
}

function buildHearthAndBraziers(g) {
  // Central Octagonal Bluestone & Hammered-Copper Sacred Winter Hearth
  fillOctagon(g, MID_X, MID_Z, FLOOR_Y, FLOOR_Y + sc(4), sc(11), P.hearthStone);
  fillOctagon(g, MID_X, MID_Z, FLOOR_Y + sc(5), FLOOR_Y + sc(6), sc(10), P.brickWarm);

  // 4 corner hearth piers rising around the open fire chamber
  const hOff = sc(7);
  for (const [dx, dz] of [[-hOff, -hOff], [hOff, -hOff], [-hOff, hOff], [hOff, hOff]]) {
    fillBox(g, MID_X + dx - 1, FLOOR_Y + sc(5), MID_Z + dz - 1, MID_X + dx + 1, FLOOR_Y + sc(15), MID_Z + dz + 1, P.brickDeep);
    fillBox(g, MID_X + dx - 1, FLOOR_Y + sc(14), MID_Z + dz - 1, MID_X + dx + 1, FLOOR_Y + sc(15), MID_Z + dz + 1, P.brassGold);
  }

  // Glowing hearth ember bed seated flush on hearth deck
  fillBox(g, MID_X - 5, FLOOR_Y + sc(5), MID_Z - 5, MID_X + 5, FLOOR_Y + sc(6), MID_Z + 5, P.ironDark);
  fillBox(g, MID_X - 4, FLOOR_Y + sc(7), MID_Z - 4, MID_X + 4, FLOOR_Y + sc(10), MID_Z + 4, P.emberOrange, 'emissive_glow');
  fillBox(g, MID_X - 3, FLOOR_Y + sc(11), MID_Z - 3, MID_X + 3, FLOOR_Y + sc(12), MID_Z + 3, P.lanternGold, 'emissive_glow');

  // Hammered-copper tapered flue hood rising smoothly into cupola
  const hoodY0 = FLOOR_Y + sc(15);
  const hoodY1 = PLATE_Y + sc(4);
  for (let y = hoodY0; y <= hoodY1; y++) {
    const t = (y - hoodY0) / (hoodY1 - hoodY0);
    const r = Math.max(sc(5), Math.round(sc(10) - t * sc(5)));
    fillOctagon(g, MID_X, MID_Z, y, y, r, y % 6 === 0 ? P.brassGold : P.copperMid);
  }
  fillBox(g, MID_X - sc(5), hoodY1, MID_Z - sc(5), MID_X + sc(5), CUPOLA_Y, MID_Z + sc(5), P.copperMid);
  g.clearBox(MID_X - 3, FLOOR_Y + sc(18), MID_Z - 3, MID_X + 3, CUPOLA_Y, MID_Z + 3);

  // Front (+Z) damper spindle mount on hearth hood
  fillBox(g, MID_X - 3, sc(24), MID_Z + sc(6), MID_X + 3, sc(28), MID_Z + sc(8), P.ironDark);

  // Rear (-Z) waterproof pine-charcoal fuel chest behind central hearth
  fillBox(g, MID_X - sc(5), FLOOR_Y + 1, MID_Z - sc(15), MID_X + sc(5), FLOOR_Y + sc(6), MID_Z - sc(11), P.pineTimber);
  fillBox(g, MID_X - sc(5), FLOOR_Y + sc(7), MID_Z - sc(15), MID_X + sc(5), FLOOR_Y + sc(7), MID_Z - sc(11), P.darkTimber);
  fillBox(g, MID_X - 2, FLOOR_Y + sc(4), MID_Z - sc(15), MID_X + 2, FLOOR_Y + sc(6), MID_Z - sc(15), P.brassGold);

  // Flanking Twin Cast-Iron Charcoal Braziers (West & East)
  for (const bx of [sc(42), sc(94)]) {
    fillBox(g, bx - 4, FLOOR_Y + 1, MID_Z - 4, bx + 4, FLOOR_Y + 3, MID_Z + 4, P.hearthStone);
    fillBox(g, bx - 3, FLOOR_Y + 4, MID_Z - 3, bx + 3, FLOOR_Y + sc(6), MID_Z + 3, P.ironDark);
    fillBox(g, bx - 4, FLOOR_Y + sc(7), MID_Z - 4, bx + 4, FLOOR_Y + sc(9), MID_Z + 4, P.ironDark);
    fillBox(g, bx - 4, FLOOR_Y + sc(8), MID_Z - 4, bx + 4, FLOOR_Y + sc(8), MID_Z + 4, P.copperBright);
    g.clearBox(bx - 3, FLOOR_Y + sc(9), MID_Z - 3, bx + 3, FLOOR_Y + sc(10), MID_Z + 3);
    fillBox(g, bx - 2, FLOOR_Y + sc(8), MID_Z - 2, bx + 2, FLOOR_Y + sc(10), MID_Z + 2, P.emberOrange, 'emissive_glow');
  }
}

function buildPavilionStructureAndRoof(g) {
  const pOff = sc(16);
  const wIn = sc(4);
  const portalPiers = [
    [MID_X - pOff, D_WALL - wIn],
    [MID_X + pOff, D_WALL - wIn],
    [MID_X - pOff, C + wIn],
    [MID_X + pOff, C + wIn],
    [A + wIn, MID_Z - pOff],
    [A + wIn, MID_Z + pOff],
    [B - wIn, MID_Z - pOff],
    [B - wIn, MID_Z + pOff],
  ];

  for (const [px, pz] of portalPiers) {
    // Frost-granite stepped plinth
    fillBox(g, px - 5, FLOOR_Y, pz - 5, px + 5, FLOOR_Y + 5, pz + 5, P.graniteDark);
    fillBox(g, px - 4, FLOOR_Y + 6, pz - 4, px + 4, FLOOR_Y + 8, pz + 4, P.brassGold);
    // Red-brick & crimson timber composite pier shaft
    fillBox(g, px - 4, FLOOR_Y + 9, pz - 4, px + 4, PLATE_Y - 6, pz + 4, P.brickWarm);
    for (let y = FLOOR_Y + 9; y <= PLATE_Y - 6; y++) {
      const quoin = Math.floor(y / 5) % 2 === 0 ? P.graniteLight : P.crimsonTimber;
      setCell(g, px - 4, y, pz - 4, quoin);
      setCell(g, px + 4, y, pz - 4, quoin);
      setCell(g, px - 4, y, pz + 4, quoin);
      setCell(g, px + 4, y, pz + 4, quoin);
    }
    // Bracket capital & carved timber corbel
    fillBox(g, px - 5, PLATE_Y - 5, pz - 5, px + 5, PLATE_Y - 3, pz + 5, P.crimsonTimber);
    fillBox(g, px - 5, PLATE_Y - 2, pz - 5, px + 5, PLATE_Y, pz + 5, P.brassGold);
  }

  // Four cardinal arched portals using wallFrame + steppedPier + archRing
  const faces = [
    { face: 'front', plane: D_WALL - wIn, axis: 'z', z0: D_WALL - wIn - 3, z1: D_WALL - wIn + 3, dir: 1 },
    { face: 'rear', plane: C + wIn, axis: 'z', z0: C + wIn - 3, z1: C + wIn + 3, dir: -1 },
    { face: 'left', plane: A + wIn, axis: 'x', x0: A + wIn - 3, x1: A + wIn + 3, dir: -1 },
    { face: 'right', plane: B - wIn, axis: 'x', x0: B - wIn - 3, x1: B - wIn + 3, dir: 1 },
  ];
  const archSpring = FLOOR_Y + sc(32);
  const archR = sc(13);
  for (const f of faces) {
    const frame = wallFrame(g, f.face, f.plane);
    steppedPier(frame, {
      center: MID_X - pOff,
      base: FLOOR_Y + 1,
      spring: archSpring,
      half: 5,
      stone: P.brickWarm,
      trim: P.graniteLight,
    });
    steppedPier(frame, {
      center: MID_X + pOff,
      base: FLOOR_Y + 1,
      spring: archSpring,
      half: 5,
      stone: P.brickWarm,
      trim: P.graniteLight,
    });
    archRing(frame, {
      center: MID_X,
      spring: archSpring,
      radius: archR,
      thickness: 5,
      depth: 4,
      stone: P.crimsonTimber,
      joint: P.graniteLight,
      key: P.brassGold,
    });

    // Spandrel masonry & sculpted evergreen pine-bough + holly-berry garland
    if (f.axis === 'z') {
      const zOut = f.dir > 0 ? f.z1 + 1 : f.z0 - 1;
      for (let u = MID_X - pOff; u <= MID_X + pOff; u++) {
        for (let v = archSpring + 2; v <= PLATE_Y; v++) {
          if (Math.hypot(u - MID_X, v - archSpring) >= archR + 4.5) {
            fillBox(g, u, v, f.z0, u, v, f.z1, v >= PLATE_Y - 3 ? P.crimsonTimber : P.brickDeep);
          }
        }
        const swagY = PLATE_Y - 4 - Math.round(Math.sin(((u - (MID_X - pOff)) / (pOff * 2)) * Math.PI) * 4);
        fillBox(g, u, swagY - 1, zOut, u, swagY, zOut, P.evergreenPine);
        if (Math.abs(u - MID_X) % 6 === 0) {
          setCell(g, u, swagY - 1, zOut, P.hollyBerry);
        }
      }
      for (const side of [-sc(14), sc(14)]) {
        fillBox(g, MID_X + side - 1, PLATE_Y - sc(16), zOut, MID_X + side + 1, PLATE_Y - 4, zOut, P.crimsonTimber);
        fillBox(g, MID_X + side - 1, PLATE_Y - sc(16), zOut, MID_X + side + 1, PLATE_Y - sc(15), zOut, P.brassGold);
        setCell(g, MID_X + side, PLATE_Y - sc(10), zOut, P.brassGold);
      }
    } else {
      const xOut = f.dir > 0 ? f.x1 + 1 : f.x0 - 1;
      for (let u = MID_Z - pOff; u <= MID_Z + pOff; u++) {
        for (let v = archSpring + 2; v <= PLATE_Y; v++) {
          if (Math.hypot(u - MID_Z, v - archSpring) >= archR + 4.5) {
            fillBox(g, f.x0, v, u, f.x1, v, u, v >= PLATE_Y - 3 ? P.crimsonTimber : P.brickDeep);
          }
        }
        const swagY = PLATE_Y - 4 - Math.round(Math.sin(((u - (MID_Z - pOff)) / (pOff * 2)) * Math.PI) * 4);
        fillBox(g, xOut, swagY - 1, u, xOut, swagY, u, P.evergreenPine);
        if (Math.abs(u - MID_Z) % 6 === 0) {
          setCell(g, xOut, swagY - 1, u, P.hollyBerry);
        }
      }
      for (const side of [-sc(14), sc(14)]) {
        fillBox(g, xOut, PLATE_Y - sc(16), MID_Z + side - 1, xOut, PLATE_Y - 4, MID_Z + side + 1, P.crimsonTimber);
        fillBox(g, xOut, PLATE_Y - sc(16), MID_Z + side - 1, xOut, PLATE_Y - sc(15), MID_Z + side + 1, P.brassGold);
        setCell(g, xOut, PLATE_Y - sc(10), MID_Z + side, P.brassGold);
      }
    }
  }

  // Four diagonal bays: low brick knee-walls, interior pine warming benches, timber window mullions
  const diagBays = [
    { x0: A + wIn, z0: MID_Z - pOff, x1: MID_X - pOff, z1: C + wIn, inX: 1, inZ: 1 },
    { x0: B - wIn, z0: MID_Z - pOff, x1: MID_X + pOff, z1: C + wIn, inX: -1, inZ: 1 },
    { x0: A + wIn, z0: MID_Z + pOff, x1: MID_X - pOff, z1: D_WALL - wIn, inX: 1, inZ: -1 },
    { x0: B - wIn, z0: MID_Z + pOff, x1: MID_X + pOff, z1: D_WALL - wIn, inX: -1, inZ: -1 },
  ];
  for (const bay of diagBays) {
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round(bay.x0 + (bay.x1 - bay.x0) * t);
      const z = Math.round(bay.z0 + (bay.z1 - bay.z0) * t);
      fillBox(g, x - 1, FLOOR_Y, z - 1, x + 1, FLOOR_Y + sc(10), z + 1, P.brickDeep);
      fillBox(g, x - 1, FLOOR_Y + sc(11), z - 1, x + 1, FLOOR_Y + sc(12), z + 1, P.graniteLight);
      if (i >= 6 && i <= 34) {
        const bx = x + bay.inX * 4;
        const bz = z + bay.inZ * 4;
        fillBox(g, bx - 1, FLOOR_Y + sc(5), bz - 1, bx + 1, FLOOR_Y + sc(6), bz + 1, P.pineTimber);
        if (i === 9 || i === 20 || i === 31) {
          fillBox(g, bx - 1, FLOOR_Y, bz - 1, bx + 1, FLOOR_Y + sc(4), bz + 1, P.darkTimber);
        }
      }
      fillBox(g, x - 2, PLATE_Y - 5, z - 2, x + 2, PLATE_Y, z + 2, P.crimsonTimber);
      if (i === 20) {
        fillBox(g, x - 1, FLOOR_Y + sc(12), z - 1, x + 1, PLATE_Y - 5, z + 1, P.darkTimber);
      }
      fillBox(g, x - 1, FLOOR_Y + sc(26), z - 1, x + 1, FLOOR_Y + sc(27), z + 1, P.darkTimber);
    }
  }

  // Lower Heavy-Eave Snow-Dusted Cerulean-Slate Octagonal Roof (y = PLATE_Y..DRUM_Y)
  const lowerH = DRUM_Y - PLATE_Y;
  for (let h = 0; h <= lowerH; h++) {
    const y = PLATE_Y + h;
    const r = Math.round(sc(52) - h * 1.45);
    const cutOut = Math.round(r * 1.42);
    for (let z = MID_Z - r; z <= MID_Z + r; z++) {
      const dz = Math.abs(z - MID_Z);
      for (let x = MID_X - r; x <= MID_X + r; x++) {
        const dx = Math.abs(x - MID_X);
        if (dx + dz <= cutOut) {
          const isRidge = Math.abs(dx - dz) <= 1 || dx <= 1 || dz <= 1;
          const isSnow = h <= 2 || h >= lowerH - 3;
          const col = isRidge ? P.brassGold : isSnow ? P.snowWhite : Math.floor(h / 2) % 2 === 0 ? P.slateDeep : P.slateMid;
          setCell(g, x, y, z, col);
        }
      }
    }
  }
  // Exposed eave rafter tails + sculpted frost icicles under the lower snow eave edge
  for (let u = MID_X - sc(24); u <= MID_X + sc(24); u += 7) {
    const len = 3 + (Math.abs(u) % 3);
    fillBox(g, u, PLATE_Y - len, D_WALL + 3, u, PLATE_Y, D_WALL + 3, P.iceCyan);
    fillBox(g, u, PLATE_Y - len, C - 3, u, PLATE_Y, C - 3, P.iceCyan);
    fillBox(g, A - 3, PLATE_Y - len, u, A - 3, PLATE_Y, u, P.iceCyan);
    fillBox(g, B + 3, PLATE_Y - len, u, B + 3, PLATE_Y, u, P.iceCyan);
  }

  // Illuminated Octagonal Clerestory Star-Lantern Drum (y = DRUM_Y..UPPER_EAVE_Y)
  const drumR = sc(30);
  const drumCut = Math.round(drumR * 1.42);
  for (let y = DRUM_Y; y <= UPPER_EAVE_Y; y++) {
    for (let z = MID_Z - drumR; z <= MID_Z + drumR; z++) {
      const dz = Math.abs(z - MID_Z);
      for (let x = MID_X - drumR; x <= MID_X + drumR; x++) {
        const dx = Math.abs(x - MID_X);
        const m = dx + dz;
        if (m <= drumCut && (m >= drumCut - 4 || dx >= drumR - 3 || dz >= drumR - 3)) {
          const isWindowY = y >= DRUM_Y + 3 && y <= UPPER_EAVE_Y - 3;
          const isCardinalWindow =
            (dz >= drumR - 3 && Math.abs(dx) <= sc(10) && Math.abs(dx) % 6 !== 0) ||
            (dx >= drumR - 3 && Math.abs(dz) <= sc(10) && Math.abs(dz) % 6 !== 0);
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
  const upperH = CUPOLA_Y - UPPER_EAVE_Y;
  for (let h = 0; h <= upperH; h++) {
    const y = UPPER_EAVE_Y + h;
    const r = Math.max(sc(8), Math.round(sc(35) - h * 1.9));
    const cut = Math.round(r * 1.42);
    for (let z = MID_Z - r; z <= MID_Z + r; z++) {
      const dz = Math.abs(z - MID_Z);
      for (let x = MID_X - r; x <= MID_X + r; x++) {
        const dx = Math.abs(x - MID_X);
        if (dx + dz <= cut) {
          const isRidge = Math.abs(dx - dz) <= 1 || dx <= 1 || dz <= 1;
          const col = isRidge ? P.brassGold : h <= 3 || h >= upperH - 4 ? P.snowWhite : Math.floor(h / 2) % 2 === 0 ? P.slateDeep : P.slateMid;
          setCell(g, x, y, z, col);
        }
      }
    }
  }

  // Hammered-Copper Smoke-Vent Cupola Tower
  fillOctagon(g, MID_X, MID_Z, CUPOLA_Y, CUPOLA_Y + 3, sc(10), P.copperMid);
  const cOff = sc(6);
  const cMid = sc(7);
  const cStruts = [
    [-cOff, -cOff],
    [cOff, -cOff],
    [-cOff, cOff],
    [cOff, cOff],
    [0, -cMid],
    [0, cMid],
    [-cMid, 0],
    [cMid, 0],
  ];
  for (const [dx, dz] of cStruts) {
    fillBox(g, MID_X + dx - 1, CUPOLA_Y + 3, MID_Z + dz - 1, MID_X + dx + 1, CUPOLA_Y + sc(10), MID_Z + dz + 1, P.copperBright);
  }
  fillBox(g, MID_X - 4, CUPOLA_Y + 3, MID_Z - 4, MID_X + 4, CUPOLA_Y + sc(8), MID_Z + 4, P.emberOrange, 'emissive_glow');
  for (let h = 0; h < 8; h++) {
    const r = Math.max(3, sc(9) - h);
    fillOctagon(g, MID_X, MID_Z, CUPOLA_Y + sc(10) + h, CUPOLA_Y + sc(10) + h, r, h % 2 === 0 ? P.copperPatina : P.copperBright);
  }
  fillBox(g, MID_X - 1, CUPOLA_Y + sc(14), MID_Z - 1, MID_X + 1, CUPOLA_Y + sc(16), MID_Z + 1, P.brassGold);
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
  const sg = new VoxelCraftGrid(sc(20), sc(8), sc(6), { voxelSizeMeters: VS });
  fillBox(sg, sc(9), 0, sc(2), sc(10), sc(6), sc(3), P.brassGold);
  fillBox(sg, sc(2), sc(4), sc(2), sc(17), sc(5), sc(3), P.copperBright);
  fillBox(sg, sc(16), sc(3), sc(2), sc(18), sc(6), sc(3), P.brassGold);
  fillBox(sg, sc(18), sc(4), sc(2), sc(19), sc(5), sc(3), P.brassGold);
  fillBox(sg, sc(1), sc(2), sc(2), sc(3), sc(7), sc(3), P.copperMid);
  fillBox(sg, 0, sc(3), sc(2), sc(1), sc(6), sc(3), P.copperPatina);
  return sg;
}

function buildSolsticeBellGrid() {
  const sg = new VoxelCraftGrid(sc(10), sc(12), sc(10), { voxelSizeMeters: VS });
  fillBox(sg, sc(4), sc(9), sc(4), sc(5), sc(11), sc(5), P.ironDark);
  fillBox(sg, sc(3), sc(7), sc(3), sc(6), sc(8), sc(6), P.brassGold);
  fillBox(sg, sc(2), sc(4), sc(2), sc(7), sc(6), sc(7), P.copperBright);
  fillBox(sg, sc(1), sc(2), sc(1), sc(8), sc(3), sc(8), P.brassGold);
  fillBox(sg, sc(4), 0, sc(4), sc(5), sc(1), sc(5), P.ironDark);
  return sg;
}

function buildDamperWheelGrid() {
  const dim = sc(12);
  const sg = new VoxelCraftGrid(dim, dim, sc(3), { voxelSizeMeters: VS });
  const c = (dim - 1) * 0.5;
  for (let y = 0; y < dim; y++) {
    for (let x = 0; x < dim; x++) {
      const d = Math.hypot(x - c, y - c);
      if ((d >= 5.0 && d <= 6.8) || d <= 2.2 || (d < 5.8 && (Math.abs(x - c) <= 1.0 || Math.abs(y - c) <= 1.0))) {
        fillBox(sg, x, y, 0, x, y, sc(3) - 1, d <= 2.5 ? P.ironDark : P.brassGold);
      }
    }
  }
  return sg;
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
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
    { id: 'pane_nw_1', x: sc(30), y: sc(34), z: sc(44), rotY: r4(Math.PI * 0.25) },
    { id: 'pane_nw_2', x: sc(44), y: sc(34), z: sc(30), rotY: r4(Math.PI * 0.25) },
    { id: 'pane_ne_1', x: sc(106), y: sc(34), z: sc(44), rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_ne_2', x: sc(92), y: sc(34), z: sc(30), rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_sw_1', x: sc(30), y: sc(34), z: sc(92), rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_sw_2', x: sc(44), y: sc(34), z: sc(106), rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_se_1', x: sc(106), y: sc(34), z: sc(92), rotY: r4(Math.PI * 0.25) },
    { id: 'pane_se_2', x: sc(92), y: sc(34), z: sc(106), rotY: r4(Math.PI * 0.25) },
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

  const pivotVaneObj = { x: toX(MID_X), y: toY(sc(104)), z: toZ(MID_Z) };
  const pivotBellObj = { x: toX(MID_X), y: toY(sc(46)), z: toZ(D_WALL - sc(4)) };
  const pivotDamperObj = { x: toX(MID_X), y: toY(sc(26)), z: toZ(sc(77)) };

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0.625]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0.625,0],"yaw":0,"sizeM":[9.125,7.75,9.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.65,"hz":3.65,"floorY":0,"ceiling":6.5875}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"ne_mulled_wine_stone_trough","closedShell":true,"initialMass":0,"capacityL":110,"spillRimY":0.625,"allowedKinds":["water"],"ports":[{"id":"solstice_trough_open_top","kind":"open_top","localPos":{"x":2.125,"y":0.625,"z":-2.3125},"normal":{"x":0,"y":1,"z":0},"radiusM":0.3125}]}]);

export function build(...args) {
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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
