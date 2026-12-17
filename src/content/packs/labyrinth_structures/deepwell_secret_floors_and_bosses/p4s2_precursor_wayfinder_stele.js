/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_precursor_wayfinder_stele.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_str_precursor_wayfinder_stele` (古先驱指路碑 / Precursor Delver Wayfinder Stele).
 *
 * Deepwell precursor astrolabe-pavilion & wayfinder stele architecture:
 * - Grounded stepped octagonal obsidian-slate and pale-marble dais with four cardinal approach
 *   stairs from y = 0 (`groundOffsetY = 0`), inlaid with an eight-point bronze compass rose.
 * - Twin dry-carved star-reflection spring basins flanking the central stele plinth, fed by two
 *   bronze spring spouts via strict v2 `waterLayout` (2 pools + 2 gentle pour cascades, zero
 *   baked static water voxels).
 * - Eight-pillar colonnade with four cardinal `archRing` portals, `steppedPier` pilasters, an
 *   openwork ribbed celestial dome with bronze latitude rings, 8 arched bronze-mullion starlight
 *   observation panes (`glassPanes`), and 8 deep-indigo heraldic star banners (`clothParts`).
 * - Central tapered basalt-and-bronze precursor stele featuring flush-connected exterior
 *   `emissive_rune` star-rune columns on all four faces, a crowned guiding crystal core
 *   (`emissive_rune` + `emissive_glow`), and four corner stone-and-bronze braziers with
 *   `emissive_glow` fire cores (`>= 2x2x2`, zero detached voxels).
 * - Three separable pivot-centered kinetic sub-meshes (zero double-offset): orbiting bronze
 *   armillary ring, front `+Z` star-chart astrolabe dial wheel, and dome-crown celestial compass
 *   pointer needle.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_precursor_wayfinder_stele';

const VS = 0.08; // 12.5 voxels/m
const W = 140; // 11.20m
const H = 112; // 8.96m
const D = 140; // 11.20m

const A = 20;
const B = 120;
const C = 20;
const D_WALL = 120;
const MID_X = 70;
const MID_Z = 70;

const FLOOR_Y = 10; // 0.80m walkable octagonal dais deck
const PLATE_Y = 60; // 4.80m colonnade entablature plate
const OCULUS_Y = 90; // 7.20m openwork dome oculus ring

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = 70;
const CZ = 70;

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
        x0: A + 4,
        x1: B - 4,
        y0: FLOOR_Y + 1,
        y1: PLATE_Y - 2,
        z0: C + 4,
        z1: D_WALL - 4,
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_cardinal_portal',
      face: '+z',
      x0: MID_X - 11,
      x1: MID_X + 11,
      y0: FLOOR_Y,
      y1: FLOOR_Y + 34,
      z: D_WALL - 4,
      widthMeters: r3(22 * VS),
      heightMeters: r3(34 * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
    Object.freeze({
      id: 'north_cardinal_portal',
      face: '-z',
      x0: MID_X - 11,
      x1: MID_X + 11,
      y0: FLOOR_Y,
      y1: FLOOR_Y + 34,
      z: C + 4,
      widthMeters: r3(22 * VS),
      heightMeters: r3(34 * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_star_chart_dial',
    role: 'control',
    label: '转动碑面青铜星图方位转轮校准深井捷径方位角',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 92) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, 34, 80) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 96) }),
  }),
  Object.freeze({
    id: 'sock_stele_inscription',
    role: 'text',
    label: '研读碑阴避毒捷径方位角与安全水源深度铭文',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 48) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, 28, 59) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 44) }),
  }),
  Object.freeze({
    id: 'sock_celestial_survey_station',
    role: 'station',
    label: '使用先驱星盘浑天仪进行深层地穴方位测绘',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 90) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, 71, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 95) }),
  }),
  Object.freeze({
    id: 'sock_star_reflection_pool',
    role: 'water',
    label: '于星影映水圣泉环渠汲取清冽暗泉并观星定北',
    approachLocal: Object.freeze({ position: staticPos(32, FLOOR_Y, MID_Z) }),
    contactLocal: Object.freeze({ position: staticPos(44, FLOOR_Y, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(28, FLOOR_Y, MID_Z) }),
  }),
  Object.freeze({
    id: 'sock_delver_supply_cache',
    role: 'storage',
    label: '开启拓荒团防水青铜补给暗匣取用探险物资',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 50) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 6, 56) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 46) }),
  }),
  Object.freeze({
    id: 'sock_wayfinder_beacon',
    role: 'light',
    label: '唤醒先驱指引晶核与四角玄武星火盆',
    approachLocal: Object.freeze({ position: staticPos(40, FLOOR_Y, 102) }),
    contactLocal: Object.freeze({ position: staticPos(34, FLOOR_Y + 15, 106) }),
    exitLocal: Object.freeze({ position: staticPos(44, FLOOR_Y, 106) }),
  }),
  Object.freeze({
    id: 'sock_offering_display_plinth',
    role: 'display',
    label: '于碑前青铜供台摆放星象罗盘或拓荒信物',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 90) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 11, 83) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 94) }),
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
    pivot: staticVec3(MID_X, 71, MID_Z),
  }),
  Object.freeze({
    id: DIAL_NODE,
    node: DIAL_NODE,
    label: '碑面星图方位转轮',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.36,
    phase: 0.4,
    pivot: staticVec3(MID_X, 34, 80),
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
    pivot: staticVec3(MID_X, 98, MID_Z),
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
      at: staticVec3(MID_X, 34, 80),
    }),
    Object.freeze({
      id: 'port_stele_inscription',
      kind: 'text',
      socket: 'sock_stele_inscription',
      at: staticVec3(MID_X, 28, 59),
    }),
    Object.freeze({
      id: 'port_celestial_survey_station',
      kind: 'station',
      domain: 'astronomy',
      socket: 'sock_celestial_survey_station',
      node: RING_NODE,
      at: staticVec3(MID_X, 71, MID_Z),
    }),
    Object.freeze({
      id: 'port_star_reflection_pool',
      kind: 'water',
      socket: 'sock_star_reflection_pool',
      at: staticVec3(44, FLOOR_Y, MID_Z),
    }),
    Object.freeze({
      id: 'port_delver_supply_cache',
      kind: 'storage',
      socket: 'sock_delver_supply_cache',
      at: staticVec3(MID_X, FLOOR_Y + 6, 56),
      slots: 12,
      accepts: Object.freeze(['compasses', 'survey_maps', 'crystal_shards', 'water_flasks']),
    }),
    Object.freeze({
      id: 'port_wayfinder_beacon',
      kind: 'light',
      socket: 'sock_wayfinder_beacon',
      at: staticVec3(34, FLOOR_Y + 15, 106),
    }),
    Object.freeze({
      id: 'port_offering_display_plinth',
      kind: 'display',
      socket: 'sock_offering_display_plinth',
      at: staticVec3(MID_X, FLOOR_Y + 11, 83),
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
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(22 * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint functions (>= 6 distinct colors)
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
  // Grounded octagonal stepped podium (y = 0..10)
  fillOctagon(g, MID_X, MID_Z, 0, 2, 54, P.basaltDeep);
  fillOctagon(g, MID_X, MID_Z, 3, 5, 51, P.basaltMid);
  fillOctagon(g, MID_X, MID_Z, 6, 8, 48, P.marbleShadow);
  fillOctagon(g, MID_X, MID_Z, 9, FLOOR_Y, 46, P.marbleMid);

  // Octagonal deck paving border & 8-point bronze compass inlay at y = FLOOR_Y
  for (let z = MID_Z - 44; z <= MID_Z + 44; z++) {
    const dz = Math.abs(z - MID_Z);
    for (let x = MID_X - 44; x <= MID_X + 44; x++) {
      const dx = Math.abs(x - MID_X);
      if (dx + dz > 62) continue;
      const dist = Math.hypot(dx, dz);
      if (dist >= 37 && dist <= 39) {
        setCell(g, x, FLOOR_Y, z, P.bronzeMid);
      } else if (dist >= 23 && dist <= 25) {
        setCell(g, x, FLOOR_Y, z, P.slateAzure);
      } else if (dx <= 1 || dz <= 1 || Math.abs(dx - dz) <= 1) {
        if (dist > 14 && dist < 41) {
          setCell(g, x, FLOOR_Y, z, (dx + dz) % 3 === 0 ? P.bronzeBright : P.bronzeMid);
        }
      } else if ((x + z) % 8 === 0 || (x - z + 200) % 8 === 0) {
        setCell(g, x, FLOOR_Y, z, P.marbleLight);
      }
    }
  }

  // Four cardinal stepped stairs grounded solidly to y = 0
  // +Z Grand Front Stair (wider, ceremonial)
  for (let step = 0; step < 5; step++) {
    const yTop = FLOOR_Y - step * 2;
    const z0 = D_WALL - 2 + step * 2;
    const z1 = z0 + 2;
    fillBox(g, MID_X - 13, 0, z0, MID_X + 13, yTop, z1, step % 2 === 0 ? P.marbleMid : P.basaltMid);
    fillBox(g, MID_X - 15, 0, z0, MID_X - 14, yTop + 3, z1, P.basaltLight);
    fillBox(g, MID_X + 14, 0, z0, MID_X + 15, yTop + 3, z1, P.basaltLight);
    setCell(g, MID_X - 14, yTop + 4, z0 + 1, P.bronzeBright);
    setCell(g, MID_X + 14, yTop + 4, z0 + 1, P.bronzeBright);
  }
  // -Z Rear Stair
  for (let step = 0; step < 5; step++) {
    const yTop = FLOOR_Y - step * 2;
    const z1 = C + 2 - step * 2;
    const z0 = z1 - 2;
    fillBox(g, MID_X - 10, 0, z0, MID_X + 10, yTop, z1, step % 2 === 0 ? P.marbleMid : P.basaltMid);
    fillBox(g, MID_X - 12, 0, z0, MID_X - 11, yTop + 2, z1, P.basaltLight);
    fillBox(g, MID_X + 11, 0, z0, MID_X + 12, yTop + 2, z1, P.basaltLight);
  }
  // -X West Stair
  for (let step = 0; step < 5; step++) {
    const yTop = FLOOR_Y - step * 2;
    const x1 = A + 2 - step * 2;
    const x0 = x1 - 2;
    fillBox(g, x0, 0, MID_Z - 10, x1, yTop, MID_Z + 10, step % 2 === 0 ? P.marbleMid : P.basaltMid);
    fillBox(g, x0, 0, MID_Z - 12, x1, yTop + 2, MID_Z - 11, P.basaltLight);
    fillBox(g, x0, 0, MID_Z + 11, x1, yTop + 2, MID_Z + 12, P.basaltLight);
  }
  // +X East Stair
  for (let step = 0; step < 5; step++) {
    const yTop = FLOOR_Y - step * 2;
    const x0 = B - 2 + step * 2;
    const x1 = x0 + 2;
    fillBox(g, x0, 0, MID_Z - 10, x1, yTop, MID_Z + 10, step % 2 === 0 ? P.marbleMid : P.basaltMid);
    fillBox(g, x0, 0, MID_Z - 12, x1, yTop + 2, MID_Z - 11, P.basaltLight);
    fillBox(g, x0, 0, MID_Z + 11, x1, yTop + 2, MID_Z + 12, P.basaltLight);
  }

  // Twin dry-carved Star-Reflection Spring Basins (West & East of central stele)
  // Zero baked static water voxels; dry obsidian basin floor at y = 5, rim at y = 10..11
  const basins = [
    { x0: 36, x1: 52, z0: 56, z1: 84 },
    { x0: 88, x1: 104, z0: 56, z1: 84 },
  ];
  for (const b of basins) {
    fillBox(g, b.x0 - 2, FLOOR_Y, b.z0 - 2, b.x1 + 2, FLOOR_Y + 1, b.z1 + 2, P.basaltLight);
    fillBox(g, b.x0 - 1, FLOOR_Y + 1, b.z0 - 1, b.x1 + 1, FLOOR_Y + 1, b.z1 + 1, P.bronzeMid);
    g.clearBox(b.x0, 6, b.z0, b.x1, FLOOR_Y + 2, b.z1);
    fillBox(g, b.x0, 4, b.z0, b.x1, 5, b.z1, P.slateInlay);
    const bx = Math.round((b.x0 + b.x1) * 0.5);
    const bz = Math.round((b.z0 + b.z1) * 0.5);
    fillBox(g, bx - 1, 5, bz - 5, bx + 1, 5, bz + 5, P.bronzeDark);
    fillBox(g, bx - 4, 5, bz - 1, bx + 4, 5, bz + 1, P.bronzeDark);
  }
}

function buildCornerBraziers(g) {
  const corners = [
    [34, 34],
    [106, 34],
    [34, 106],
    [106, 106],
  ];
  for (const [bx, bz] of corners) {
    fillBox(g, bx - 3, FLOOR_Y, bz - 3, bx + 3, FLOOR_Y + 2, bz + 3, P.basaltDeep);
    fillBox(g, bx - 2, FLOOR_Y + 3, bz - 2, bx + 2, FLOOR_Y + 11, bz + 2, P.basaltLight);
    fillBox(g, bx - 3, FLOOR_Y + 12, bz - 3, bx + 3, FLOOR_Y + 13, bz + 3, P.bronzeMid);
    fillBox(g, bx - 3, FLOOR_Y + 14, bz - 3, bx + 3, FLOOR_Y + 15, bz + 3, P.bronzeDark);
    g.clearBox(bx - 1, FLOOR_Y + 15, bz - 1, bx + 1, FLOOR_Y + 16, bz + 1);
    // Flush-connected 3x3x3 emissive_glow fire core seated directly on bowl floor (y = 24..26)
    fillBox(g, bx - 1, FLOOR_Y + 14, bz - 1, bx + 1, FLOOR_Y + 16, bz + 1, P.fireAmber, 'emissive_glow');
  }
}

function buildColonnadeAndDome(g) {
  const pierCenters = [
    [MID_X - 16, D_WALL - 4],
    [MID_X + 16, D_WALL - 4],
    [MID_X - 16, C + 4],
    [MID_X + 16, C + 4],
    [A + 4, MID_Z - 16],
    [A + 4, MID_Z + 16],
    [B - 4, MID_Z - 16],
    [B - 4, MID_Z + 16],
  ];

  for (const [px, pz] of pierCenters) {
    fillBox(g, px - 4, FLOOR_Y, pz - 4, px + 4, FLOOR_Y + 4, pz + 4, P.basaltDeep);
    fillBox(g, px - 3, FLOOR_Y + 5, pz - 3, px + 3, FLOOR_Y + 7, pz + 3, P.bronzeMid);
    fillBox(g, px - 3, FLOOR_Y + 8, pz - 3, px + 3, PLATE_Y - 6, pz + 3, P.marbleLight);
    for (let y = FLOOR_Y + 8; y <= PLATE_Y - 6; y++) {
      setCell(g, px - 3, y, pz - 3, P.bronzeDark);
      setCell(g, px + 3, y, pz - 3, P.bronzeDark);
      setCell(g, px - 3, y, pz + 3, P.bronzeDark);
      setCell(g, px + 3, y, pz + 3, P.bronzeDark);
    }
    fillBox(g, px - 4, PLATE_Y - 5, pz - 4, px + 4, PLATE_Y - 3, pz + 4, P.bronzeMid);
    fillBox(g, px - 4, PLATE_Y - 2, pz - 4, px + 4, PLATE_Y, pz + 4, P.marbleIvory);
  }

  // Four cardinal arched portals using wallFrame + archRing + steppedPier
  const faces = [
    { face: 'front', plane: D_WALL - 4, axis: 'z', z0: D_WALL - 6, z1: D_WALL - 2 },
    { face: 'rear', plane: C + 4, axis: 'z', z0: C + 2, z1: C + 6 },
    { face: 'left', plane: A + 4, axis: 'x', x0: A + 2, x1: A + 6 },
    { face: 'right', plane: B - 4, axis: 'x', x0: B - 6, x1: B - 2 },
  ];
  for (const f of faces) {
    const frame = wallFrame(g, f.face, f.plane);
    steppedPier(frame, {
      center: MID_X - 16,
      base: FLOOR_Y + 1,
      spring: FLOOR_Y + 34,
      half: 4,
      stone: P.marbleLight,
      trim: P.bronzeMid,
    });
    steppedPier(frame, {
      center: MID_X + 16,
      base: FLOOR_Y + 1,
      spring: FLOOR_Y + 34,
      half: 4,
      stone: P.marbleLight,
      trim: P.bronzeMid,
    });
    archRing(frame, {
      center: MID_X,
      spring: FLOOR_Y + 34,
      radius: 13,
      thickness: 4,
      depth: 3,
      stone: P.marbleIvory,
      joint: P.bronzeMid,
      key: P.bronzeBright,
    });

    // Spandrel infill & bronze pediment crest above each cardinal arch
    if (f.axis === 'z') {
      for (let u = MID_X - 16; u <= MID_X + 16; u++) {
        for (let v = FLOOR_Y + 36; v <= PLATE_Y; v++) {
          if (Math.hypot(u - MID_X, v - (FLOOR_Y + 34)) >= 16.5) {
            fillBox(g, u, v, f.z0, u, v, f.z1, v >= PLATE_Y - 2 ? P.bronzeMid : P.basaltMid);
          }
        }
      }
      for (let h = 0; h < 7; h++) {
        const halfW = 14 - h * 2;
        fillBox(g, MID_X - halfW, PLATE_Y + 1 + h, f.z0, MID_X + halfW, PLATE_Y + 1 + h, f.z1, h === 6 ? P.bronzeBright : P.slateInlay);
        fillBox(g, MID_X - halfW, PLATE_Y + 1 + h, f.z0, MID_X - halfW, PLATE_Y + 1 + h, f.z1, P.bronzeBright);
        fillBox(g, MID_X + halfW, PLATE_Y + 1 + h, f.z0, MID_X + halfW, PLATE_Y + 1 + h, f.z1, P.bronzeBright);
      }
    } else {
      for (let u = MID_Z - 16; u <= MID_Z + 16; u++) {
        for (let v = FLOOR_Y + 36; v <= PLATE_Y; v++) {
          if (Math.hypot(u - MID_Z, v - (FLOOR_Y + 34)) >= 16.5) {
            fillBox(g, f.x0, v, u, f.x1, v, u, v >= PLATE_Y - 2 ? P.bronzeMid : P.basaltMid);
          }
        }
      }
      for (let h = 0; h < 7; h++) {
        const halfW = 14 - h * 2;
        fillBox(g, f.x0, PLATE_Y + 1 + h, MID_Z - halfW, f.x1, PLATE_Y + 1 + h, MID_Z + halfW, h === 6 ? P.bronzeBright : P.slateInlay);
        fillBox(g, f.x0, PLATE_Y + 1 + h, MID_Z - halfW, f.x1, PLATE_Y + 1 + h, MID_Z - halfW, P.bronzeBright);
        fillBox(g, f.x0, PLATE_Y + 1 + h, MID_Z + halfW, f.x1, PLATE_Y + 1 + h, MID_Z + halfW, P.bronzeBright);
      }
    }
  }

  // Diagonal low balustrade walls & arched starlight window frames connecting adjacent piers
  const diagBays = [
    { x0: A + 4, z0: MID_Z - 16, x1: MID_X - 16, z1: C + 4 },
    { x0: B - 4, z0: MID_Z - 16, x1: MID_X + 16, z1: C + 4 },
    { x0: A + 4, z0: MID_Z + 16, x1: MID_X - 16, z1: D_WALL - 4 },
    { x0: B - 4, z0: MID_Z + 16, x1: MID_X + 16, z1: D_WALL - 4 },
  ];
  for (const bay of diagBays) {
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round(bay.x0 + (bay.x1 - bay.x0) * t);
      const z = Math.round(bay.z0 + (bay.z1 - bay.z0) * t);
      fillBox(g, x - 1, FLOOR_Y, z - 1, x + 1, FLOOR_Y + 10, z + 1, P.basaltMid);
      fillBox(g, x - 1, FLOOR_Y + 11, z - 1, x + 1, FLOOR_Y + 12, z + 1, P.marbleLight);
      fillBox(g, x - 2, PLATE_Y - 4, z - 2, x + 2, PLATE_Y, z + 2, P.basaltMid);
      fillBox(g, x - 2, PLATE_Y - 1, z - 2, x + 2, PLATE_Y, z + 2, P.bronzeMid);
      if (i === 16) {
        fillBox(g, x - 1, FLOOR_Y + 12, z - 1, x + 1, PLATE_Y - 4, z + 1, P.bronzeDark);
      }
      fillBox(g, x - 1, FLOOR_Y + 29, z - 1, x + 1, FLOOR_Y + 30, z + 1, P.bronzeDark);
    }
  }

  // Openwork Ribbed Celestial Dome (y = PLATE_Y .. OCULUS_Y)
  const rPier = Math.hypot(16, D_WALL - 4 - MID_Z);
  for (let a = 0; a < 200; a++) {
    const ang = (a / 200) * Math.PI * 2;
    const rx = Math.round(MID_X + Math.cos(ang) * rPier);
    const rz = Math.round(MID_Z + Math.sin(ang) * rPier);
    fillBox(g, rx - 1, PLATE_Y - 1, rz - 1, rx + 1, PLATE_Y + 3, rz + 1, P.marbleMid);
    setCell(g, rx, PLATE_Y + 4, rz, P.bronzeBright);
  }

  for (const [px, pz] of pierCenters) {
    const dx0 = px - MID_X;
    const dz0 = pz - MID_Z;
    const r0 = Math.hypot(dx0, dz0);
    const ux = dx0 / r0;
    const uz = dz0 / r0;
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const theta = t * (Math.PI * 0.5);
      const r = 12 + (r0 - 12) * Math.cos(theta);
      const y = Math.round(PLATE_Y + (OCULUS_Y - PLATE_Y) * Math.sin(theta));
      const rx = Math.round(MID_X + ux * r);
      const rz = Math.round(MID_Z + uz * r);
      fillBox(g, rx - 1, y - 1, rz - 1, rx + 1, y + 1, rz + 1, i % 4 === 0 ? P.bronzeMid : P.marbleLight);
    }
  }

  const latRings = [
    { t: 0.34, col: P.bronzeMid },
    { t: 0.68, col: P.bronzeBright },
  ];
  for (const lr of latRings) {
    const theta = lr.t * (Math.PI * 0.5);
    const rLat = 12 + (rPier - 12) * Math.cos(theta);
    const yLat = Math.round(PLATE_Y + (OCULUS_Y - PLATE_Y) * Math.sin(theta));
    for (let a = 0; a < 180; a++) {
      const ang = (a / 180) * Math.PI * 2;
      const rx = Math.round(MID_X + Math.cos(ang) * rLat);
      const rz = Math.round(MID_Z + Math.sin(ang) * rLat);
      fillBox(g, rx - 1, yLat - 1, rz - 1, rx + 1, yLat + 1, rz + 1, lr.col);
    }
  }

  for (let a = 0; a < 120; a++) {
    const ang = (a / 120) * Math.PI * 2;
    const rx = Math.round(MID_X + Math.cos(ang) * 12);
    const rz = Math.round(MID_Z + Math.sin(ang) * 12);
    fillBox(g, rx - 1, OCULUS_Y, rz - 1, rx + 1, OCULUS_Y + 2, rz + 1, P.bronzeMid);
    setCell(g, rx, OCULUS_Y + 3, rz, P.bronzeBright);
  }
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [dx, dz] of dirs) {
    for (let s = 0; s <= 12; s++) {
      const r = 12 - s;
      const y = OCULUS_Y + 2 + Math.round((s / 12) * 4);
      const rx = MID_X + dx * r;
      const rz = MID_Z + dz * r;
      fillBox(g, rx, y, rz, rx, y + 1, rz, P.bronzeBright);
    }
  }
  fillBox(g, MID_X - 1, OCULUS_Y + 4, MID_Z - 1, MID_X + 1, OCULUS_Y + 7, MID_Z + 1, P.bronzeDark);
}

function buildCentralStele(g) {
  fillBox(g, MID_X - 11, FLOOR_Y, MID_Z - 11, MID_X + 11, FLOOR_Y + 3, MID_Z + 11, P.basaltDeep);
  fillBox(g, MID_X - 9, FLOOR_Y + 4, MID_Z - 9, MID_X + 9, FLOOR_Y + 7, MID_Z + 9, P.basaltMid);
  fillBox(g, MID_X - 8, FLOOR_Y + 8, MID_Z - 8, MID_X + 8, FLOOR_Y + 10, MID_Z + 8, P.bronzeMid);

  // Front (+Z) bronze offering shelf & compass plinth
  fillBox(g, MID_X - 5, FLOOR_Y + 1, MID_Z + 11, MID_X + 5, FLOOR_Y + 9, MID_Z + 14, P.basaltMid);
  fillBox(g, MID_X - 6, FLOOR_Y + 10, MID_Z + 10, MID_X + 6, FLOOR_Y + 11, MID_Z + 15, P.bronzeBright);

  // Rear (-Z) waterproof bronze supply cache box recessed on rear plinth
  fillBox(g, MID_X - 5, FLOOR_Y + 1, MID_Z - 14, MID_X + 5, FLOOR_Y + 8, MID_Z - 11, P.bronzeDark);
  fillBox(g, MID_X - 4, FLOOR_Y + 9, MID_Z - 13, MID_X + 4, FLOOR_Y + 9, MID_Z - 11, P.bronzeBright);

  // Twin bronze spring spouts jutting West (-X) and East (+X) toward the dry-carved basins
  fillBox(g, MID_X - 14, FLOOR_Y + 5, MID_Z - 1, MID_X - 9, FLOOR_Y + 7, MID_Z + 1, P.bronzeMid);
  fillBox(g, MID_X - 15, FLOOR_Y + 5, MID_Z - 1, MID_X - 14, FLOOR_Y + 6, MID_Z + 1, P.patinaTeal);
  fillBox(g, MID_X + 9, FLOOR_Y + 5, MID_Z - 1, MID_X + 14, FLOOR_Y + 7, MID_Z + 1, P.bronzeMid);
  fillBox(g, MID_X + 14, FLOOR_Y + 5, MID_Z - 1, MID_X + 15, FLOOR_Y + 6, MID_Z + 1, P.patinaTeal);

  // Tapered central precursor basalt-and-bronze stele shaft (y = 21..66)
  for (let y = 21; y <= 66; y++) {
    const t = (y - 21) / 45;
    const half = t < 0.45 ? 7 : t < 0.8 ? 6 : 5;
    fillBox(g, MID_X - half, y, MID_Z - half, MID_X + half, y, MID_Z + half, y % 8 === 0 ? P.bronzeMid : P.basaltDeep);
    setCell(g, MID_X - half, y, MID_Z - half, P.bronzeBright);
    setCell(g, MID_X + half, y, MID_Z - half, P.bronzeBright);
    setCell(g, MID_X - half, y, MID_Z + half, P.bronzeBright);
    setCell(g, MID_X + half, y, MID_Z + half, P.bronzeBright);
  }

  // Front (+Z) spindle housing for the kinetic star-chart dial wheel
  fillBox(g, MID_X - 2, 32, MID_Z + 7, MID_X + 2, 36, MID_Z + 9, P.bronzeDark);
  fillBox(g, MID_X - 1, 33, MID_Z + 9, MID_X + 1, 35, MID_Z + 10, P.bronzeBright);

  // Exterior flush-connected emissive_rune star-rune columns on all 4 stele faces (y = 44..62)
  for (let y = 44; y <= 62; y += 6) {
    const half = y - 21 < 20 ? 7 : y - 21 < 36 ? 6 : 5;
    fillBox(g, MID_X - 1, y, MID_Z + half - 1, MID_X + 1, y + 2, MID_Z + half, P.runeCyan, 'emissive_rune');
    fillBox(g, MID_X - 1, y, MID_Z - half, MID_X + 1, y + 2, MID_Z - half + 1, P.runeCyan, 'emissive_rune');
    fillBox(g, MID_X - half, y, MID_Z - 1, MID_X - half + 1, y + 2, MID_Z + 1, P.runeCyan, 'emissive_rune');
    fillBox(g, MID_X + half - 1, y, MID_Z - 1, MID_X + half, y + 2, MID_Z + 1, P.runeCyan, 'emissive_rune');
  }

  // Bronze crystal cradle crown (y = 66..68) + Guiding Crystal Core (y = 68..75)
  fillBox(g, MID_X - 6, 66, MID_Z - 6, MID_X + 6, 67, MID_Z + 6, P.bronzeMid);
  fillBox(g, MID_X - 4, 68, MID_Z - 4, MID_X + 4, 68, MID_Z + 4, P.bronzeBright);
  const prongs = [
    [-4, -4],
    [4, -4],
    [-4, 4],
    [4, 4],
  ];
  for (const [dx, dz] of prongs) {
    fillBox(g, MID_X + dx, 68, MID_Z + dz, MID_X + dx, 73, MID_Z + dz, P.bronzeBright);
  }
  fillBox(g, MID_X - 2, 68, MID_Z - 2, MID_X + 2, 73, MID_Z + 2, P.runeCyan, 'emissive_rune');
  fillBox(g, MID_X - 1, 74, MID_Z - 1, MID_X + 1, 75, MID_Z + 1, P.fireAmber, 'emissive_glow');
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
  const sg = new VoxelCraftGrid(32, 8, 32, { voxelSizeMeters: VS });
  const c = 16;
  const rOut = 14;
  const rIn = 11.5;
  for (let z = 1; z < 31; z++) {
    for (let x = 1; x < 31; x++) {
      const d = Math.hypot(x - c, z - c);
      if (d >= rIn && d <= rOut) {
        setCell(sg, x, 3, z, P.bronzeMid);
        setCell(sg, x, 4, z, d > 13 ? P.bronzeBright : P.bronzeDark);
      }
    }
  }
  const lugs = [
    [c, 2],
    [c, 30],
    [2, c],
    [30, c],
  ];
  for (const [lx, lz] of lugs) {
    fillBox(sg, lx - 1, 2, lz - 1, lx + 1, 5, lz + 1, P.bronzeBright);
    setCell(sg, lx, 4, lz, P.patinaTeal);
  }
  return sg;
}

function buildStarChartDialGrid() {
  const sg = new VoxelCraftGrid(18, 18, 4, { voxelSizeMeters: VS });
  const c = 9;
  for (let y = 1; y < 17; y++) {
    for (let x = 1; x < 17; x++) {
      const d = Math.hypot(x - c, y - c);
      if (d >= 6.2 && d <= 8.0) {
        setCell(sg, x, y, 1, P.bronzeMid);
        setCell(sg, x, y, 2, P.bronzeBright);
      } else if (d <= 2.4) {
        setCell(sg, x, y, 1, P.bronzeDark);
        setCell(sg, x, y, 2, P.patinaTeal);
      } else if (d < 6.2 && (Math.abs(x - c) <= 0 || Math.abs(y - c) <= 0 || Math.abs(Math.abs(x - c) - Math.abs(y - c)) <= 0)) {
        setCell(sg, x, y, 1, P.bronzeDark);
        setCell(sg, x, y, 2, P.bronzeMid);
      }
    }
  }
  setCell(sg, c, 16, 3, P.bronzeBright);
  setCell(sg, c, 2, 3, P.bronzeBright);
  setCell(sg, 2, c, 3, P.bronzeBright);
  setCell(sg, 16, c, 3, P.bronzeBright);
  return sg;
}

function buildCompassNeedleGrid() {
  const sg = new VoxelCraftGrid(24, 6, 10, { voxelSizeMeters: VS });
  fillBox(sg, 10, 1, 3, 13, 4, 6, P.bronzeDark);
  fillBox(sg, 11, 2, 4, 12, 4, 5, P.bronzeBright);
  fillBox(sg, 3, 2, 4, 20, 3, 5, P.bronzeMid);
  fillBox(sg, 19, 2, 3, 21, 3, 6, P.bronzeBright);
  fillBox(sg, 21, 2, 4, 23, 3, 5, P.patinaTeal);
  fillBox(sg, 1, 1, 3, 3, 4, 6, P.bronzeDark);
  fillBox(sg, 2, 2, 4, 2, 3, 5, P.bronzeBright);
  return sg;
}

export function build(id = entryId, ctx = {}) {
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
    { id: 'pane_nw_1', x: 30, y: 36, z: 45, rotY: r4(Math.PI * 0.25) },
    { id: 'pane_nw_2', x: 45, y: 36, z: 30, rotY: r4(Math.PI * 0.25) },
    { id: 'pane_ne_1', x: 110, y: 36, z: 45, rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_ne_2', x: 95, y: 36, z: 30, rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_sw_1', x: 30, y: 36, z: 95, rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_sw_2', x: 45, y: 36, z: 110, rotY: r4(-Math.PI * 0.25) },
    { id: 'pane_se_1', x: 110, y: 36, z: 95, rotY: r4(Math.PI * 0.25) },
    { id: 'pane_se_2', x: 95, y: 36, z: 110, rotY: r4(Math.PI * 0.25) },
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
  const clothSpecs = [
    { id: 'banner_s_west', x: MID_X - 16, y: 52, z: D_WALL, rotY: 0, phase: 0.0 },
    { id: 'banner_s_east', x: MID_X + 16, y: 52, z: D_WALL, rotY: 0, phase: 0.6 },
    { id: 'banner_n_west', x: MID_X - 16, y: 52, z: C, rotY: r4(Math.PI), phase: 1.1 },
    { id: 'banner_n_east', x: MID_X + 16, y: 52, z: C, rotY: r4(Math.PI), phase: 1.7 },
    { id: 'banner_w_north', x: A, y: 52, z: MID_Z - 16, rotY: r4(-Math.PI * 0.5), phase: 0.3 },
    { id: 'banner_w_south', x: A, y: 52, z: MID_Z + 16, rotY: r4(-Math.PI * 0.5), phase: 0.9 },
    { id: 'banner_e_north', x: B, y: 52, z: MID_Z - 16, rotY: r4(Math.PI * 0.5), phase: 1.4 },
    { id: 'banner_e_south', x: B, y: 52, z: MID_Z + 16, rotY: r4(Math.PI * 0.5), phase: 2.0 },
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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'star_reflection_pool_west',
        outlineXZ: Object.freeze([
          Object.freeze([toX(36.5), toZ(56.5)]),
          Object.freeze([toX(51.5), toZ(56.5)]),
          Object.freeze([toX(51.5), toZ(83.5)]),
          Object.freeze([toX(36.5), toZ(83.5)]),
        ]),
        bottomY: toY(6),
        levelY: toY(9.4),
        rimY: toY(11),
        waveM: 0.014,
      }),
      Object.freeze({
        id: 'star_reflection_pool_east',
        outlineXZ: Object.freeze([
          Object.freeze([toX(88.5), toZ(56.5)]),
          Object.freeze([toX(103.5), toZ(56.5)]),
          Object.freeze([toX(103.5), toZ(83.5)]),
          Object.freeze([toX(88.5), toZ(83.5)]),
        ]),
        bottomY: toY(6),
        levelY: toY(9.4),
        rimY: toY(11),
        waveM: 0.014,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'stele_spring_pour_west',
        kind: 'pour',
        source: Object.freeze([toX(55), toY(15.5), toZ(MID_Z)]),
        receiver: 'star_reflection_pool_west',
        landingXZ: Object.freeze([toX(48), toZ(MID_Z)]),
        widthM: 0.16,
      }),
      Object.freeze({
        id: 'stele_spring_pour_east',
        kind: 'pour',
        source: Object.freeze([toX(85), toY(15.5), toZ(MID_Z)]),
        receiver: 'star_reflection_pool_east',
        landingXZ: Object.freeze([toX(92), toZ(MID_Z)]),
        widthM: 0.16,
      }),
    ]),
  });

  const pivotRing = Object.freeze([toX(MID_X), toY(71), toZ(MID_Z)]);
  const pivotDial = Object.freeze([toX(MID_X), toY(34), toZ(80)]);
  const pivotNeedle = Object.freeze([toX(MID_X), toY(98), toZ(MID_Z)]);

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
    waterLayout,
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
