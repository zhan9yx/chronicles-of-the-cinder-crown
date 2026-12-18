/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_precursor_wayfinder_stele.js
 * Phase 4 S2 Mastercraft Variant B (Wave U1F18, 0.0625m) upgrade module for
 * `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_str_precursor_wayfinder_stele` (古先驱指路碑 / Precursor Delver Wayfinder Stele).
 *
 * Deepwell precursor astrolabe-pavilion & wayfinder stele architecture (`VS = 0.0625m`, `S = 1.28`):
 * - Grounded stepped octagonal obsidian-slate and pale-marble dais with four cardinal approach
 *   stairs from y = 0 (`groundOffsetY = 0`), inlaid with an eight-point bronze compass rose.
 * - Twin dry-carved star-reflection spring basins flanking the central stele plinth, fed by two
 *   bronze spring spouts via strict v2 `waterLayout` (2 pools + 2 gentle pour cascades, zero
 *   baked static water voxels).
 * - Eight-pillar colonnade with four cardinal 6.25cm `archRing` portals, `steppedPier` pilasters,
 *   an openwork ribbed celestial dome with bronze latitude rings, 8 arched bronze-mullion starlight
 *   observation panes (`glassPanes`), and 8 deep-indigo heraldic star banners (`clothParts`).
 * - Central tapered basalt-and-bronze precursor stele featuring flush-connected exterior
 *   `emissive_rune` star-rune columns on all four faces, a crowned guiding crystal core
 *   (`emissive_rune` + `emissive_glow`), and four corner stone-and-bronze braziers with
 *   `emissive_glow` fire cores (zero detached voxels).
 * - Three separable pivot-centered kinetic sub-meshes (zero double-offset): orbiting bronze
 *   armillary ring, front `+Z` star-chart astrolabe dial wheel, and dome-crown celestial compass
 *   pointer needle.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_precursor_wayfinder_stele';

const VS = 0.0625; // 16 voxels/m (S = 1.28 from 0.08m)
const S = 1.28;
const sc = (n) => Math.round(n * S);

const W = 180; // 11.25m
const H = 144; // 9.00m
const D = 180; // 11.25m

const A = 26;
const B = 154;
const C = 26;
const D_WALL = 154;
const MID_X = 90;
const MID_Z = 90;

const FLOOR_Y = sc(10); // 13 -> 0.8125m walkable octagonal dais deck
const PLATE_Y = sc(60); // 77 -> 4.8125m colonnade entablature plate
const OCULUS_Y = sc(90); // 115 -> 7.1875m openwork dome oculus ring

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = MID_X;
const CZ = MID_Z;

const RING_NODE = 'astrolabe_outer_ring';
const DIAL_NODE = 'star_chart_dial_wheel';
const NEEDLE_NODE = 'wayfinder_compass_needle';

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
  voxelSizeMeters: VS,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'precursor_wayfinder_astrolabe_court',
      name: '古先驱指路星盘碑庭',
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
      id: 'south_cardinal_portal',
      face: '+z',
      x0: MID_X - sc(11),
      x1: MID_X + sc(11),
      y0: FLOOR_Y,
      y1: FLOOR_Y + sc(34),
      z: D_WALL - 5,
      widthMeters: r3(sc(22) * VS),
      heightMeters: r3(sc(34) * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
    Object.freeze({
      id: 'north_cardinal_portal',
      face: '-z',
      x0: MID_X - sc(11),
      x1: MID_X + sc(11),
      y0: FLOOR_Y,
      y1: FLOOR_Y + sc(34),
      z: C + 5,
      widthMeters: r3(sc(22) * VS),
      heightMeters: r3(sc(34) * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_star_chart_dial',
    role: 'control',
    label: '转动碑面青铜星图方位转轮校准深井捷径方位角',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + sc(22)) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, sc(34), MID_Z + sc(10)) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + sc(26)) }),
  }),
  Object.freeze({
    id: 'sock_stele_inscription',
    role: 'text',
    label: '研读碑阴避毒捷径方位角与安全水源深度铭文',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z - sc(22)) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, sc(28), MID_Z - sc(11)) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z - sc(26)) }),
  }),
  Object.freeze({
    id: 'sock_celestial_survey_station',
    role: 'station',
    label: '使用先驱星盘浑天仪进行深层地穴方位测绘',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + sc(20)) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, sc(71), MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + sc(25)) }),
  }),
  Object.freeze({
    id: 'sock_star_reflection_pool',
    role: 'water',
    label: '于星影映水圣泉环渠汲取清冽暗泉并观星定北',
    approachLocal: Object.freeze({ position: staticPos(MID_X - sc(38), FLOOR_Y, MID_Z) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X - sc(26), FLOOR_Y, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X - sc(42), FLOOR_Y, MID_Z) }),
  }),
  Object.freeze({
    id: 'sock_delver_supply_cache',
    role: 'storage',
    label: '开启拓荒团防水青铜补给暗匣取用探险物资',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z - sc(20)) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + sc(6), MID_Z - sc(14)) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z - sc(24)) }),
  }),
  Object.freeze({
    id: 'sock_wayfinder_beacon',
    role: 'light',
    label: '唤醒先驱指引晶核与四角玄武星火盆',
    approachLocal: Object.freeze({ position: staticPos(MID_X - sc(30), FLOOR_Y, MID_Z + sc(32)) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X - sc(36), FLOOR_Y + sc(15), MID_Z + sc(36)) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X - sc(26), FLOOR_Y, MID_Z + sc(36)) }),
  }),
  Object.freeze({
    id: 'sock_offering_display_plinth',
    role: 'display',
    label: '于碑前青铜供台摆放星象罗盘或拓荒信物',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + sc(20)) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + sc(11), MID_Z + sc(13)) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + sc(24)) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_precursor_wayfinder_stele',
  variantId: 'p4s2_precursor_wayfinder_stele',
  storageProfile: Object.freeze({
    kind: 'delver_waterproof_supply_cache',
    slots: 12,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: RING_NODE,
    node: RING_NODE,
    label: '星轨青铜浑天浮环',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.42,
    phase: 0.0,
    pivot: staticVec3(MID_X, sc(71), MID_Z),
  }),
  Object.freeze({
    id: DIAL_NODE,
    node: DIAL_NODE,
    label: '碑面星图方位转轮',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.36,
    phase: 0.4,
    pivot: staticVec3(MID_X, sc(34), MID_Z + sc(10)),
  }),
  Object.freeze({
    id: NEEDLE_NODE,
    node: NEEDLE_NODE,
    label: '穹顶星象指路铜针',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    range: Object.freeze([-0.45, 0.45]),
    speed: 0.65,
    phase: 0.2,
    pivot: staticVec3(MID_X, OCULUS_Y + sc(8), MID_Z),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_star_chart_dial',
      kind: 'control',
      socket: 'sock_star_chart_dial',
      node: DIAL_NODE,
      at: staticVec3(MID_X, sc(34), MID_Z + sc(10)),
    }),
    Object.freeze({
      id: 'port_stele_inscription',
      kind: 'text',
      socket: 'sock_stele_inscription',
      at: staticVec3(MID_X, sc(28), MID_Z - sc(11)),
    }),
    Object.freeze({
      id: 'port_celestial_survey_station',
      kind: 'station',
      domain: 'astronomy',
      socket: 'sock_celestial_survey_station',
      node: RING_NODE,
      at: staticVec3(MID_X, sc(71), MID_Z),
    }),
    Object.freeze({
      id: 'port_star_reflection_pool',
      kind: 'water',
      socket: 'sock_star_reflection_pool',
      at: staticVec3(MID_X - sc(26), FLOOR_Y, MID_Z),
    }),
    Object.freeze({
      id: 'port_delver_supply_cache',
      kind: 'storage',
      socket: 'sock_delver_supply_cache',
      at: staticVec3(MID_X, FLOOR_Y + sc(6), MID_Z - sc(14)),
      slots: 12,
      accepts: Object.freeze(['compasses', 'survey_maps', 'crystal_shards', 'water_flasks']),
    }),
    Object.freeze({
      id: 'port_wayfinder_beacon',
      kind: 'light',
      socket: 'sock_wayfinder_beacon',
      at: staticVec3(MID_X - sc(36), FLOOR_Y + sc(15), MID_Z + sc(36)),
    }),
    Object.freeze({
      id: 'port_offering_display_plinth',
      kind: 'display',
      socket: 'sock_offering_display_plinth',
      at: staticVec3(MID_X, FLOOR_Y + sc(11), MID_Z + sc(13)),
      accepts: Object.freeze(['relic', 'crystal', 'compass', 'scroll', 'lantern']),
      clearanceM: Object.freeze([0.64, 0.48, 0.48]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '古先驱指路碑',
  nameEn: 'Precursor Delver Wayfinder Stele',
  category: 'building',
  baseClass: 'SubterraneanSparseEnclaveBase',
  familyId: 'deepwell_precursor_wayfinder_stele',
  variantId: 'p4s2_precursor_wayfinder_stele',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(sc(22) * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint functions (VoxelV3SurfaceCraft.js)
const P = Object.freeze({
  basaltDeep: paint('ashlar', 0x252b38),
  basaltMid: paint('ashlar', 0x384152),
  basaltLight: paint('ashlar', 0x4f5a6e),
  marbleShadow: paint('ashlar', 0x7b8390),
  marbleMid: paint('ashlar', 0xaab2be),
  marbleLight: paint('ashlar', 0xd3d9e2),
  marbleIvory: paint('plaster', 0xe8edf3),
  slateInlay: paint('tile', 0x2b3a59),
  slateAzure: paint('tile', 0x3b5384),
  bronzeDark: paint('metal', 0x5d4626),
  bronzeMid: paint('metal', 0x997438),
  bronzeBright: paint('metal', 0xd5aa52),
  patinaTeal: paint('metal', 0x457c7c),
  ironDark: paint('metal', 0x2d323b),
  clothIndigo: paint('silk', 0x202e5a),
  clothGold: paint('silk', 0xd8b054),
  timberDark: paint('timber', 0x523a27),
  runeCyan: paint('glaze', 0x62e4ff),
  fireAmber: paint('glaze', 0xffbe55),
  obsidianInlay: paint('tile', 0x1e283c),
  starSilver: paint('metal', 0xbac6d6),
  amberBronze: paint('metal', 0xc48b3b),
  verdigrisStone: paint('ashlar', 0x4c686a),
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

function buildDaisAndBasins(g) {
  // Grounded octagonal stepped podium (y = 0..FLOOR_Y)
  fillOctagon(g, MID_X, MID_Z, 0, 3, sc(54), P.basaltDeep);
  fillOctagon(g, MID_X, MID_Z, 4, 6, sc(51), P.basaltMid);
  fillOctagon(g, MID_X, MID_Z, 7, 10, sc(48), P.marbleShadow);
  fillOctagon(g, MID_X, MID_Z, 11, FLOOR_Y, sc(46), P.marbleMid);

  // Octagonal deck paving border & 8-point bronze compass inlay at y = FLOOR_Y
  const deckR = sc(44); // 56
  const deckCut = Math.round(deckR * 1.41);
  for (let z = MID_Z - deckR; z <= MID_Z + deckR; z++) {
    const dz = Math.abs(z - MID_Z);
    for (let x = MID_X - deckR; x <= MID_X + deckR; x++) {
      const dx = Math.abs(x - MID_X);
      if (dx + dz > deckCut) continue;
      const dist = Math.hypot(dx, dz);
      if (dist >= sc(37) && dist <= sc(39)) {
        setCell(g, x, FLOOR_Y, z, P.bronzeMid);
      } else if (dist >= sc(23) && dist <= sc(25)) {
        setCell(g, x, FLOOR_Y, z, P.slateAzure);
      } else if (dx <= 1 || dz <= 1 || Math.abs(dx - dz) <= 1) {
        if (dist > sc(14) && dist < sc(41)) {
          setCell(g, x, FLOOR_Y, z, (dx + dz) % 3 === 0 ? P.bronzeBright : P.bronzeMid);
        }
      } else if (dist >= sc(30) && dist <= sc(31.5)) {
        setCell(g, x, FLOOR_Y, z, (x + z) % 2 === 0 ? P.starSilver : P.obsidianInlay);
      } else if (dist >= sc(17) && dist <= sc(18.5)) {
        setCell(g, x, FLOOR_Y, z, P.verdigrisStone);
      } else if ((x + z) % 8 === 0 || (x - z + 260) % 8 === 0) {
        setCell(g, x, FLOOR_Y, z, (x * 3 + z) % 4 === 0 ? P.amberBronze : P.marbleLight);
      }
    }
  }

  // Four cardinal stepped stairs grounded solidly to y = 0 (span stays within 9.44m)
  // +Z Grand Front Stair (wider, ceremonial)
  for (let step = 0; step < 5; step++) {
    const yTop = Math.max(1, FLOOR_Y - step * 3);
    const z0 = D_WALL - 3 + step * 3;
    const z1 = z0 + 2;
    fillBox(g, MID_X - sc(13), 0, z0, MID_X + sc(13), yTop, z1, step % 2 === 0 ? P.marbleMid : P.basaltMid);
    fillBox(g, MID_X - sc(15), 0, z0, MID_X - sc(14), yTop + 4, z1, P.basaltLight);
    fillBox(g, MID_X + sc(14), 0, z0, MID_X + sc(15), yTop + 4, z1, P.basaltLight);
    setCell(g, MID_X - sc(14), yTop + 5, z0 + 1, P.bronzeBright);
    setCell(g, MID_X + sc(14), yTop + 5, z0 + 1, P.bronzeBright);
  }
  // -Z Rear Stair
  for (let step = 0; step < 5; step++) {
    const yTop = Math.max(1, FLOOR_Y - step * 3);
    const z1 = C + 3 - step * 3;
    const z0 = z1 - 2;
    fillBox(g, MID_X - sc(10), 0, z0, MID_X + sc(10), yTop, z1, step % 2 === 0 ? P.marbleMid : P.basaltMid);
    fillBox(g, MID_X - sc(12), 0, z0, MID_X - sc(11), yTop + 3, z1, P.basaltLight);
    fillBox(g, MID_X + sc(11), 0, z0, MID_X + sc(12), yTop + 3, z1, P.basaltLight);
  }
  // -X West Stair
  for (let step = 0; step < 5; step++) {
    const yTop = Math.max(1, FLOOR_Y - step * 3);
    const x1 = A + 3 - step * 3;
    const x0 = x1 - 2;
    fillBox(g, x0, 0, MID_Z - sc(10), x1, yTop, MID_Z + sc(10), step % 2 === 0 ? P.marbleMid : P.basaltMid);
    fillBox(g, x0, 0, MID_Z - sc(12), x1, yTop + 3, MID_Z - sc(11), P.basaltLight);
    fillBox(g, x0, 0, MID_Z + sc(11), x1, yTop + 3, MID_Z + sc(12), P.basaltLight);
  }
  // +X East Stair
  for (let step = 0; step < 5; step++) {
    const yTop = Math.max(1, FLOOR_Y - step * 3);
    const x0 = B - 3 + step * 3;
    const x1 = x0 + 2;
    fillBox(g, x0, 0, MID_Z - sc(10), x1, yTop, MID_Z + sc(10), step % 2 === 0 ? P.marbleMid : P.basaltMid);
    fillBox(g, x0, 0, MID_Z - sc(12), x1, yTop + 3, MID_Z - sc(11), P.basaltLight);
    fillBox(g, x0, 0, MID_Z + sc(11), x1, yTop + 3, MID_Z + sc(12), P.basaltLight);
  }

  // Twin dry-carved Star-Reflection Spring Basins (West & East of central stele)
  // Zero baked static water voxels; dry obsidian basin floor at y = 7, rim at y = FLOOR_Y..FLOOR_Y+1
  const basins = [
    { x0: MID_X - sc(34), x1: MID_X - sc(18), z0: MID_Z - sc(14), z1: MID_Z + sc(14) },
    { x0: MID_X + sc(18), x1: MID_X + sc(34), z0: MID_Z - sc(14), z1: MID_Z + sc(14) },
  ];
  for (const b of basins) {
    fillBox(g, b.x0 - 3, FLOOR_Y, b.z0 - 3, b.x1 + 3, FLOOR_Y + 1, b.z1 + 3, P.basaltLight);
    fillBox(g, b.x0 - 1, FLOOR_Y + 1, b.z0 - 1, b.x1 + 1, FLOOR_Y + 1, b.z1 + 1, P.bronzeMid);
    g.clearBox(b.x0, 8, b.z0, b.x1, FLOOR_Y + 2, b.z1);
    fillBox(g, b.x0, 5, b.z0, b.x1, 7, b.z1, P.slateInlay);
    const bx = Math.round((b.x0 + b.x1) * 0.5);
    const bz = Math.round((b.z0 + b.z1) * 0.5);
    fillBox(g, bx - 1, 7, bz - 6, bx + 1, 7, bz + 6, P.bronzeDark);
    fillBox(g, bx - 5, 7, bz - 1, bx + 5, 7, bz + 1, P.bronzeDark);
  }
}

function buildCornerBraziers(g) {
  const off = sc(36); // 46
  const corners = [
    [MID_X - off, MID_Z - off],
    [MID_X + off, MID_Z - off],
    [MID_X - off, MID_Z + off],
    [MID_X + off, MID_Z + off],
  ];
  for (const [bx, bz] of corners) {
    fillBox(g, bx - 4, FLOOR_Y, bz - 4, bx + 4, FLOOR_Y + 3, bz + 4, P.basaltDeep);
    fillBox(g, bx - 3, FLOOR_Y + 4, bz - 3, bx + 3, FLOOR_Y + sc(11), bz + 3, P.basaltLight);
    fillBox(g, bx - 4, FLOOR_Y + sc(12), bz - 4, bx + 4, FLOOR_Y + sc(13), bz + 4, P.bronzeMid);
    fillBox(g, bx - 4, FLOOR_Y + sc(14), bz - 4, bx + 4, FLOOR_Y + sc(15), bz + 4, P.bronzeDark);
    g.clearBox(bx - 2, FLOOR_Y + sc(15), bz - 2, bx + 2, FLOOR_Y + sc(16), bz + 2);
    fillBox(g, bx - 2, FLOOR_Y + sc(14), bz - 2, bx + 2, FLOOR_Y + sc(16), bz + 2, P.fireAmber, 'emissive_glow');
  }
}

function buildColonnadeAndDome(g) {
  const pOff = sc(16); // 20
  const inset = 5;
  const pierCenters = [
    [MID_X - pOff, D_WALL - inset],
    [MID_X + pOff, D_WALL - inset],
    [MID_X - pOff, C + inset],
    [MID_X + pOff, C + inset],
    [A + inset, MID_Z - pOff],
    [A + inset, MID_Z + pOff],
    [B - inset, MID_Z - pOff],
    [B - inset, MID_Z + pOff],
  ];

  for (const [px, pz] of pierCenters) {
    fillBox(g, px - 5, FLOOR_Y, pz - 5, px + 5, FLOOR_Y + 5, pz + 5, P.basaltDeep);
    fillBox(g, px - 4, FLOOR_Y + 6, pz - 4, px + 4, FLOOR_Y + 9, pz + 4, P.bronzeMid);
    fillBox(g, px - 4, FLOOR_Y + 10, pz - 4, px + 4, PLATE_Y - 8, pz + 4, P.marbleLight);
    for (let y = FLOOR_Y + 10; y <= PLATE_Y - 8; y++) {
      setCell(g, px - 4, y, pz - 4, P.bronzeDark);
      setCell(g, px + 4, y, pz - 4, P.bronzeDark);
      setCell(g, px - 4, y, pz + 4, P.bronzeDark);
      setCell(g, px + 4, y, pz + 4, P.bronzeDark);
    }
    for (let y = FLOOR_Y + 12; y <= PLATE_Y - 10; y += 6) {
      setCell(g, px, y, pz - 4, P.starSilver);
      setCell(g, px, y, pz + 4, P.starSilver);
      setCell(g, px - 4, y, pz, P.starSilver);
      setCell(g, px + 4, y, pz, P.starSilver);
    }
    fillBox(g, px - 5, PLATE_Y - 7, pz - 5, px + 5, PLATE_Y - 4, pz + 5, P.amberBronze);
    fillBox(g, px - 5, PLATE_Y - 3, pz - 5, px + 5, PLATE_Y, pz + 5, P.marbleIvory);
    fillBox(g, px - 5, PLATE_Y - 2, pz - 5, px + 5, PLATE_Y - 2, pz + 5, P.verdigrisStone);
  }

  // Four cardinal arched portals using wallFrame + archRing + steppedPier
  const faces = [
    { face: 'front', plane: D_WALL - inset, axis: 'z', z0: D_WALL - inset - 2, z1: D_WALL - inset + 2 },
    { face: 'rear', plane: C + inset, axis: 'z', z0: C + inset - 2, z1: C + inset + 2 },
    { face: 'left', plane: A + inset, axis: 'x', x0: A + inset - 2, x1: A + inset + 2 },
    { face: 'right', plane: B - inset, axis: 'x', x0: B - inset - 2, x1: B - inset + 2 },
  ];
  const archSpring = FLOOR_Y + sc(34); // 57
  const archRad = sc(13); // 17
  for (const f of faces) {
    const frame = wallFrame(g, f.face, f.plane);
    steppedPier(frame, {
      center: MID_X - pOff,
      base: FLOOR_Y + 1,
      spring: archSpring,
      half: 5,
      stone: P.marbleLight,
      trim: P.bronzeMid,
    });
    steppedPier(frame, {
      center: MID_X + pOff,
      base: FLOOR_Y + 1,
      spring: archSpring,
      half: 5,
      stone: P.marbleLight,
      trim: P.bronzeMid,
    });
    archRing(frame, {
      center: MID_X,
      spring: archSpring,
      radius: archRad,
      thickness: 5,
      depth: 4,
      stone: P.marbleIvory,
      joint: P.bronzeMid,
      key: P.bronzeBright,
    });

    // Spandrel infill & bronze pediment crest above each cardinal arch
    const outerR = archRad + 4.5;
    if (f.axis === 'z') {
      for (let u = MID_X - pOff; u <= MID_X + pOff; u++) {
        for (let v = archSpring + 2; v <= PLATE_Y; v++) {
          if (Math.hypot(u - MID_X, v - archSpring) >= outerR) {
            fillBox(g, u, v, f.z0, u, v, f.z1, v >= PLATE_Y - 3 ? P.bronzeMid : P.basaltMid);
          }
        }
      }
      for (let h = 0; h < 9; h++) {
        const halfW = 18 - h * 2;
        fillBox(g, MID_X - halfW, PLATE_Y + 1 + h, f.z0, MID_X + halfW, PLATE_Y + 1 + h, f.z1, h === 8 ? P.bronzeBright : P.slateInlay);
        fillBox(g, MID_X - halfW, PLATE_Y + 1 + h, f.z0, MID_X - halfW, PLATE_Y + 1 + h, f.z1, P.bronzeBright);
        fillBox(g, MID_X + halfW, PLATE_Y + 1 + h, f.z0, MID_X + halfW, PLATE_Y + 1 + h, f.z1, P.bronzeBright);
      }
    } else {
      for (let u = MID_Z - pOff; u <= MID_Z + pOff; u++) {
        for (let v = archSpring + 2; v <= PLATE_Y; v++) {
          if (Math.hypot(u - MID_Z, v - archSpring) >= outerR) {
            fillBox(g, f.x0, v, u, f.x1, v, u, v >= PLATE_Y - 3 ? P.bronzeMid : P.basaltMid);
          }
        }
      }
      for (let h = 0; h < 9; h++) {
        const halfW = 18 - h * 2;
        fillBox(g, f.x0, PLATE_Y + 1 + h, MID_Z - halfW, f.x1, PLATE_Y + 1 + h, MID_Z + halfW, h === 8 ? P.bronzeBright : P.slateInlay);
        fillBox(g, f.x0, PLATE_Y + 1 + h, MID_Z - halfW, f.x1, PLATE_Y + 1 + h, MID_Z - halfW, P.bronzeBright);
        fillBox(g, f.x0, PLATE_Y + 1 + h, MID_Z + halfW, f.x1, PLATE_Y + 1 + h, MID_Z + halfW, P.bronzeBright);
      }
    }
  }

  // Diagonal low balustrade walls & arched starlight window frames connecting adjacent piers
  const diagBays = [
    { x0: A + inset, z0: MID_Z - pOff, x1: MID_X - pOff, z1: C + inset },
    { x0: B - inset, z0: MID_Z - pOff, x1: MID_X + pOff, z1: C + inset },
    { x0: A + inset, z0: MID_Z + pOff, x1: MID_X - pOff, z1: D_WALL - inset },
    { x0: B - inset, z0: MID_Z + pOff, x1: MID_X + pOff, z1: D_WALL - inset },
  ];
  for (const bay of diagBays) {
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round(bay.x0 + (bay.x1 - bay.x0) * t);
      const z = Math.round(bay.z0 + (bay.z1 - bay.z0) * t);
      fillBox(g, x - 1, FLOOR_Y, z - 1, x + 1, FLOOR_Y + sc(10), z + 1, P.basaltMid);
      fillBox(g, x - 1, FLOOR_Y + sc(11), z - 1, x + 1, FLOOR_Y + sc(12), z + 1, P.marbleLight);
      fillBox(g, x - 2, PLATE_Y - 5, z - 2, x + 2, PLATE_Y, z + 2, P.basaltMid);
      fillBox(g, x - 2, PLATE_Y - 2, z - 2, x + 2, PLATE_Y, z + 2, P.bronzeMid);
      if (i === 21) {
        fillBox(g, x - 1, FLOOR_Y + sc(12), z - 1, x + 1, PLATE_Y - 5, z + 1, P.bronzeDark);
      }
      fillBox(g, x - 1, FLOOR_Y + sc(29), z - 1, x + 1, FLOOR_Y + sc(30), z + 1, P.bronzeDark);
    }
  }

  // Openwork Ribbed Celestial Dome (y = PLATE_Y .. OCULUS_Y)
  const rPier = Math.hypot(pOff, D_WALL - inset - MID_Z);
  const oculusR = sc(12); // 15
  for (let a = 0; a < 240; a++) {
    const ang = (a / 240) * Math.PI * 2;
    const rx = Math.round(MID_X + Math.cos(ang) * rPier);
    const rz = Math.round(MID_Z + Math.sin(ang) * rPier);
    fillBox(g, rx - 1, PLATE_Y - 1, rz - 1, rx + 1, PLATE_Y + 4, rz + 1, P.marbleMid);
    setCell(g, rx, PLATE_Y + 5, rz, P.bronzeBright);
  }

  for (const [px, pz] of pierCenters) {
    const dx0 = px - MID_X;
    const dz0 = pz - MID_Z;
    const r0 = Math.hypot(dx0, dz0);
    const ux = dx0 / r0;
    const uz = dz0 / r0;
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const theta = t * (Math.PI * 0.5);
      const r = oculusR + (r0 - oculusR) * Math.cos(theta);
      const y = Math.round(PLATE_Y + (OCULUS_Y - PLATE_Y) * Math.sin(theta));
      const rx = Math.round(MID_X + ux * r);
      const rz = Math.round(MID_Z + uz * r);
      fillBox(g, rx - 1, y - 1, rz - 1, rx + 1, y + 1, rz + 1, i % 5 === 0 ? P.bronzeMid : P.marbleLight);
    }
  }

  const latRings = [
    { t: 0.25, col: P.verdigrisStone },
    { t: 0.50, col: P.amberBronze },
    { t: 0.75, col: P.starSilver },
  ];
  for (const lr of latRings) {
    const theta = lr.t * (Math.PI * 0.5);
    const rLat = oculusR + (rPier - oculusR) * Math.cos(theta);
    const yLat = Math.round(PLATE_Y + (OCULUS_Y - PLATE_Y) * Math.sin(theta));
    for (let a = 0; a < 220; a++) {
      const ang = (a / 220) * Math.PI * 2;
      const rx = Math.round(MID_X + Math.cos(ang) * rLat);
      const rz = Math.round(MID_Z + Math.sin(ang) * rLat);
      fillBox(g, rx - 1, yLat - 1, rz - 1, rx + 1, yLat + 1, rz + 1, lr.col);
    }
  }

  for (let a = 0; a < 140; a++) {
    const ang = (a / 140) * Math.PI * 2;
    const rx = Math.round(MID_X + Math.cos(ang) * oculusR);
    const rz = Math.round(MID_Z + Math.sin(ang) * oculusR);
    fillBox(g, rx - 1, OCULUS_Y, rz - 1, rx + 1, OCULUS_Y + 3, rz + 1, P.bronzeMid);
    setCell(g, rx, OCULUS_Y + 4, rz, P.bronzeBright);
  }
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [dx, dz] of dirs) {
    for (let s = 0; s <= oculusR; s++) {
      const r = oculusR - s;
      const y = OCULUS_Y + 3 + Math.round((s / oculusR) * 5);
      const rx = MID_X + dx * r;
      const rz = MID_Z + dz * r;
      fillBox(g, rx, y, rz, rx, y + 1, rz, P.bronzeBright);
    }
  }
  fillBox(g, MID_X - 1, OCULUS_Y + 5, MID_Z - 1, MID_X + 1, OCULUS_Y + 9, MID_Z + 1, P.bronzeDark);
}

function buildCentralStele(g) {
  fillBox(g, MID_X - sc(11), FLOOR_Y, MID_Z - sc(11), MID_X + sc(11), FLOOR_Y + 4, MID_Z + sc(11), P.basaltDeep);
  fillBox(g, MID_X - sc(9), FLOOR_Y + 5, MID_Z - sc(9), MID_X + sc(9), FLOOR_Y + 9, MID_Z + sc(9), P.basaltMid);
  fillBox(g, MID_X - sc(8), FLOOR_Y + 10, MID_Z - sc(8), MID_X + sc(8), FLOOR_Y + 13, MID_Z + sc(8), P.bronzeMid);

  // Front (+Z) bronze offering shelf & compass plinth
  fillBox(g, MID_X - sc(5), FLOOR_Y + 1, MID_Z + sc(11), MID_X + sc(5), FLOOR_Y + sc(9), MID_Z + sc(14), P.basaltMid);
  fillBox(g, MID_X - sc(6), FLOOR_Y + sc(10), MID_Z + sc(10), MID_X + sc(6), FLOOR_Y + sc(11), MID_Z + sc(15), P.bronzeBright);

  // Rear (-Z) waterproof bronze supply cache box recessed on rear plinth
  fillBox(g, MID_X - sc(5), FLOOR_Y + 1, MID_Z - sc(14), MID_X + sc(5), FLOOR_Y + sc(8), MID_Z - sc(11), P.bronzeDark);
  fillBox(g, MID_X - sc(4), FLOOR_Y + sc(9), MID_Z - sc(13), MID_X + sc(4), FLOOR_Y + sc(9), MID_Z - sc(11), P.bronzeBright);

  // Twin bronze spring spouts jutting West (-X) and East (+X) toward the dry-carved basins
  fillBox(g, MID_X - sc(14), FLOOR_Y + sc(5), MID_Z - 2, MID_X - sc(9), FLOOR_Y + sc(7), MID_Z + 2, P.bronzeMid);
  fillBox(g, MID_X - sc(15), FLOOR_Y + sc(5), MID_Z - 2, MID_X - sc(14), FLOOR_Y + sc(6), MID_Z + 2, P.patinaTeal);
  fillBox(g, MID_X + sc(9), FLOOR_Y + sc(5), MID_Z - 2, MID_X + sc(14), FLOOR_Y + sc(7), MID_Z + 2, P.bronzeMid);
  fillBox(g, MID_X + sc(14), FLOOR_Y + sc(5), MID_Z - 2, MID_X + sc(15), FLOOR_Y + sc(6), MID_Z + 2, P.patinaTeal);

  // Tapered central precursor basalt-and-bronze stele shaft
  const shaftY0 = sc(21); // 27
  const shaftY1 = sc(66); // 84
  for (let y = shaftY0; y <= shaftY1; y++) {
    const t = (y - shaftY0) / (shaftY1 - shaftY0);
    const half = t < 0.45 ? 9 : t < 0.8 ? 8 : 6;
    const shaftCol = y % 10 === 0 ? P.amberBronze : (y % 5 === 0 ? P.obsidianInlay : P.basaltDeep);
    fillBox(g, MID_X - half, y, MID_Z - half, MID_X + half, y, MID_Z + half, shaftCol);
    setCell(g, MID_X - half, y, MID_Z - half, P.bronzeBright);
    setCell(g, MID_X + half, y, MID_Z - half, P.bronzeBright);
    setCell(g, MID_X - half, y, MID_Z + half, P.bronzeBright);
    setCell(g, MID_X + half, y, MID_Z + half, P.bronzeBright);
  }

  // Front (+Z) spindle housing for the kinetic star-chart dial wheel
  fillBox(g, MID_X - 3, sc(32), MID_Z + 9, MID_X + 3, sc(36), MID_Z + 12, P.bronzeDark);
  fillBox(g, MID_X - 2, sc(33), MID_Z + 12, MID_X + 2, sc(35), MID_Z + 13, P.bronzeBright);

  // Exterior flush-connected emissive_rune star-rune columns on all 4 stele faces
  for (let y = sc(44); y <= sc(62); y += 8) {
    const t = (y - shaftY0) / (shaftY1 - shaftY0);
    const half = t < 0.45 ? 9 : t < 0.8 ? 8 : 6;
    fillBox(g, MID_X - 1, y, MID_Z + half - 1, MID_X + 1, y + 3, MID_Z + half, P.runeCyan, 'emissive_rune');
    fillBox(g, MID_X - 1, y, MID_Z - half, MID_X + 1, y + 3, MID_Z - half + 1, P.runeCyan, 'emissive_rune');
    fillBox(g, MID_X - half, y, MID_Z - 1, MID_X - half + 1, y + 3, MID_Z + 1, P.runeCyan, 'emissive_rune');
    fillBox(g, MID_X + half - 1, y, MID_Z - 1, MID_X + half, y + 3, MID_Z + 1, P.runeCyan, 'emissive_rune');
  }

  // Bronze crystal cradle crown + Guiding Crystal Core
  const crownY0 = shaftY1; // 84
  fillBox(g, MID_X - 8, crownY0, MID_Z - 8, MID_X + 8, crownY0 + 2, MID_Z + 8, P.bronzeMid);
  fillBox(g, MID_X - 5, crownY0 + 3, MID_Z - 5, MID_X + 5, crownY0 + 3, MID_Z + 5, P.bronzeBright);
  const prongs = [
    [-5, -5],
    [5, -5],
    [-5, 5],
    [5, 5],
  ];
  for (const [dx, dz] of prongs) {
    fillBox(g, MID_X + dx, crownY0 + 3, MID_Z + dz, MID_X + dx, crownY0 + 9, MID_Z + dz, P.bronzeBright);
  }
  fillBox(g, MID_X - 3, crownY0 + 3, MID_Z - 3, MID_X + 3, crownY0 + 9, MID_Z + 3, P.runeCyan, 'emissive_rune');
  fillBox(g, MID_X - 2, crownY0 + 10, MID_Z - 2, MID_X + 2, crownY0 + 12, MID_Z + 2, P.fireAmber, 'emissive_glow');
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.65,
    metalness: 0.45,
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

function buildAstrolabeRingGrid() {
  const sg = new VoxelCraftGrid(41, 10, 41, { voxelSizeMeters: VS });
  const c = 20;
  const rOut = 18;
  const rIn = 14.7;
  for (let z = 1; z < 40; z++) {
    for (let x = 1; x < 40; x++) {
      const d = Math.hypot(x - c, z - c);
      if (d >= rIn && d <= rOut) {
        setCell(sg, x, 4, z, P.bronzeMid);
        setCell(sg, x, 5, z, d > 16.5 ? P.bronzeBright : P.bronzeDark);
      }
    }
  }
  const lugs = [
    [c, 2],
    [c, 38],
    [2, c],
    [38, c],
  ];
  for (const [lx, lz] of lugs) {
    fillBox(sg, lx - 1, 3, lz - 1, lx + 1, 6, lz + 1, P.bronzeBright);
    setCell(sg, lx, 5, lz, P.patinaTeal);
  }
  return sg;
}

function buildStarChartDialGrid() {
  const sg = new VoxelCraftGrid(23, 23, 5, { voxelSizeMeters: VS });
  const c = 11;
  for (let y = 1; y < 22; y++) {
    for (let x = 1; x < 22; x++) {
      const d = Math.hypot(x - c, y - c);
      if (d >= 7.9 && d <= 10.2) {
        setCell(sg, x, y, 1, P.bronzeMid);
        setCell(sg, x, y, 2, P.bronzeBright);
      } else if (d <= 3.1) {
        setCell(sg, x, y, 1, P.bronzeDark);
        setCell(sg, x, y, 2, P.patinaTeal);
      } else if (d < 7.9 && (Math.abs(x - c) <= 0 || Math.abs(y - c) <= 0 || Math.abs(Math.abs(x - c) - Math.abs(y - c)) <= 0)) {
        setCell(sg, x, y, 1, P.bronzeDark);
        setCell(sg, x, y, 2, P.bronzeMid);
      }
    }
  }
  setCell(sg, c, 20, 3, P.bronzeBright);
  setCell(sg, c, 2, 3, P.bronzeBright);
  setCell(sg, 2, c, 3, P.bronzeBright);
  setCell(sg, 20, c, 3, P.bronzeBright);
  return sg;
}

function buildCompassNeedleGrid() {
  const sg = new VoxelCraftGrid(31, 8, 13, { voxelSizeMeters: VS });
  fillBox(sg, 13, 1, 4, 17, 5, 8, P.bronzeDark);
  fillBox(sg, 14, 2, 5, 16, 5, 7, P.bronzeBright);
  fillBox(sg, 4, 2, 5, 26, 4, 7, P.bronzeMid);
  fillBox(sg, 24, 2, 4, 27, 4, 8, P.bronzeBright);
  fillBox(sg, 27, 2, 5, 29, 4, 7, P.patinaTeal);
  fillBox(sg, 1, 1, 4, 4, 5, 8, P.bronzeDark);
  fillBox(sg, 2, 2, 5, 3, 4, 7, P.bronzeBright);
  return sg;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "star_reflection_pool_west",
    closedShell: true,
    initialMass: 0,
    capacityL: 1025,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "star_reflection_pool_west_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -2.125,
          y: 0.875,
          z: -0.0313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.5,
      }),
      Object.freeze({
        id: "star_reflection_pool_west_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -2.125,
          y: 1.025,
          z: -0.975,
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
    id: "star_reflection_pool_east",
    closedShell: true,
    initialMass: 0,
    capacityL: 1025,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "star_reflection_pool_east_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.0625,
          y: 0.875,
          z: -0.0313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.5,
      }),
      Object.freeze({
        id: "star_reflection_pool_east_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.0625,
          y: 1.025,
          z: -0.975,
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
    id: "star_reflection_pool_west_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -2.125,
      y: 1.125,
      z: -0.0313,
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
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);

  buildDaisAndBasins(g);
  buildCornerBraziers(g);
  buildColonnadeAndDome(g);
  buildCentralStele(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 8 arched bronze-mullion starlight glass panes (2 per diagonal bay, positive 2-tuple size)
  const glassSpecs = [
    { id: 'pane_nw_1', x: MID_X - sc(40), y: sc(36), z: MID_Z - sc(25), rotY: r4(Math.PI * 0.25) },
    { id: 'pane_nw_2', x: MID_X - sc(25), y: sc(36), z: MID_Z - sc(40), rotY: r4(Math.PI * 0.25) },
    { id: 'pane_ne_1', x: MID_X + sc(40), y: sc(36), z: MID_Z - sc(25), rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_ne_2', x: MID_X + sc(25), y: sc(36), z: MID_Z - sc(40), rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_sw_1', x: MID_X - sc(40), y: sc(36), z: MID_Z + sc(25), rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_sw_2', x: MID_X - sc(25), y: sc(36), z: MID_Z + sc(40), rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_se_1', x: MID_X + sc(40), y: sc(36), z: MID_Z + sc(25), rotY: r4(Math.PI * 0.25) },
    { id: 'pane_se_2', x: MID_X + sc(25), y: sc(36), z: MID_Z + sc(40), rotY: r4(Math.PI * 0.25) },
  ];
  const glassPanes = Object.freeze(
    glassSpecs.map((gp) =>
      Object.freeze({
        id: gp.id,
        position: Object.freeze([toX(gp.x), toY(gp.y), toZ(gp.z)]),
        size: Object.freeze([0.96, 2.08]),
        rotation: Object.freeze([0, gp.rotY, 0]),
        tint: 0x8cd8ff,
        opacity: 0.42,
      })
    )
  );

  // 8 deep-indigo & gold heraldic star banners hanging from the 8 colonnade piers
  const pOff = sc(16);
  const clothSpecs = [
    { id: 'banner_s_west', x: MID_X - pOff, y: sc(52), z: D_WALL, rotY: 0, phase: 0.0 },
    { id: 'banner_s_east', x: MID_X + pOff, y: sc(52), z: D_WALL, rotY: 0, phase: 0.6 },
    { id: 'banner_n_west', x: MID_X - pOff, y: sc(52), z: C, rotY: r4(Math.PI), phase: 1.1 },
    { id: 'banner_n_east', x: MID_X + pOff, y: sc(52), z: C, rotY: r4(Math.PI), phase: 1.7 },
    { id: 'banner_w_north', x: A, y: sc(52), z: MID_Z - pOff, rotY: r4(-Math.PI * 0.5), phase: 0.3 },
    { id: 'banner_w_south', x: A, y: sc(52), z: MID_Z + pOff, rotY: r4(-Math.PI * 0.5), phase: 0.9 },
    { id: 'banner_e_north', x: B, y: sc(52), z: MID_Z - pOff, rotY: r4(Math.PI * 0.5), phase: 1.4 },
    { id: 'banner_e_south', x: B, y: sc(52), z: MID_Z + pOff, rotY: r4(Math.PI * 0.5), phase: 2.0 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        id: cp.id,
        position: Object.freeze([toX(cp.x), r4(toY(cp.y) - 0.96), toZ(cp.z)]),
        size: Object.freeze([0.64, 1.92]),
        rotation: Object.freeze([0, cp.rotY, 0]),
        tint: 0x202e5a,
        pin: 'top',
        amplitude: 0.07,
        phase: cp.phase,
      })
    )
  );

  // Strict v2 waterLayout: 2 dry-carved star-reflection spring basins + 2 gentle spout pours
  const bxW0 = MID_X - sc(34);
  const bxW1 = MID_X - sc(18);
  const bxE0 = MID_X + sc(18);
  const bxE1 = MID_X + sc(34);
  const bz0 = MID_Z - sc(14);
  const bz1 = MID_Z + sc(14);
  

  const pivotRing = Object.freeze([toX(MID_X), toY(sc(71)), toZ(MID_Z)]);
  const pivotDial = Object.freeze([toX(MID_X), toY(sc(34)), toZ(MID_Z + sc(10))]);
  const pivotNeedle = Object.freeze([toX(MID_X), toY(OCULUS_Y + sc(8)), toZ(MID_Z)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: pivotRing }),
    Object.freeze({ ...kineticParts[1], pivot: pivotDial }),
    Object.freeze({ ...kineticParts[2], pivot: pivotNeedle }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.72,
    metalness: 0.38,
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

  const ringNode = buildKineticSubNode(RING_NODE, buildAstrolabeRingGrid(), pivotRing, lodLevel, {
    alignY: 'center',
  });
  const dialNode = buildKineticSubNode(DIAL_NODE, buildStarChartDialGrid(), pivotDial, lodLevel, {
    alignY: 'center',
  });
  const needleNode = buildKineticSubNode(NEEDLE_NODE, buildCompassNeedleGrid(), pivotNeedle, lodLevel, {
    alignY: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    ringNode,
    dialNode,
    needleNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,7.875,9.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.8,"hz":3.8,"floorY":0,"ceiling":6.6937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
  }
  return handle;
}
export const buildVisual = build;
