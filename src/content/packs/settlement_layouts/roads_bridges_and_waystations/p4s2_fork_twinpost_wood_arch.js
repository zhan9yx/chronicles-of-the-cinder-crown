/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_fork_twinpost_wood_arch.js
 * Phase 4 Upgrade: `c10_rdw_fork_twinpost_wood_arch` (三岔木牌坊 / Crossroad Twin-Post Timber Archway)
 *
 * Monumental three-bay crossroad ceremonial timber archway (paifang frontier gate):
 *  - Grounded on a walkable three-way flagstone crossroad plaza (y = 0..4, 0.40m walkable grade)
 *    with inlaid compass medallion, carriage wheel tracks, and flanking carved stone curbs.
 *  - Twin chamfered crimson-lacquered main columns anchored in stepped carved Sumeru pedestals
 *    with projecting front/rear stone drum buttresses (baogushi), guardian lion finials, diagonal
 *    timber brace struts (qiangzhu), and flanking cedar wing columns.
 *  - Carved timber tie-beams, pierced fretwork transoms, double-sided black-and-gold central
 *    inscribed plaque, multi-tiered dougong corbel clusters, and sweeping concave blue-grey
 *    clay-tile tiered roofs with green glazed drip-eaves, upturned corners, and bronze finials.
 *  - Flanking West carved stone waymarker stele and East glazed stone lantern pier (4 glassPanes
 *    + emissive_glow core), 4 fluttering silk road banners (clothParts), and 3 separable wind-driven
 *    kinetic submeshes (twin hanging red-silk crossroad lanterns + carved directional signboard).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_fork_twinpost_wood_arch';

const VS = 0.08;
const GRID_W = 152; // 12.16m
const GRID_H = 120; // 9.60m
const GRID_D = 96;  // 7.68m

const MID_X = 76;
const MID_Z = 48;

const EXT_X0 = 4;
const EXT_X1 = 148;
const EXT_Z0 = 6;
const EXT_Z1 = 90;

const GRADE = 0;
const PLAZA_TOP = 4; // 0.40m walkable
const TIE_Y = 54;    // 4.32m clear archway headroom
const PLATE_Y = 82;

const COL_W_X = 46;
const COL_E_X = 106;
const WING_W_X = 18;
const WING_E_X = 134;

const MAT_SOLID = 'default';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

const r3 = (n) => Number(n.toFixed(3));

export const facadePlan = Object.freeze({
  a: EXT_X0,
  b: EXT_X1,
  c: EXT_Z0,
  d: EXT_Z1,
  grade: PLAZA_TOP,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  name: '三岔木牌坊',
  nameZh: '三岔木牌坊',
  nameEn: 'Crossroad Twin-Post Timber Archway',
  lore: '矗立于官道三岔口的重檐双柱抱鼓石木牌坊，下承雕花须弥石座与斜撑戗柱，上叠层层斗拱飞檐与黑底金字地名题额，檐下悬防风红纱路灯与指路木牌，侧立指路石碑与青石路灯柱。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: r3((EXT_X1 - EXT_X0 + 1) * VS),
  footprintD: r3((EXT_Z1 - EXT_Z0 + 1) * VS),
  wallHeightM: r3(PLATE_Y * VS),
  totalHeightM: r3(114 * VS),
  roofStyle: 'tiered_upturned_paifang_eaves',
  massingTopology: 'twin_post_ceremonial_timber_archway',
  signatureFeature: 'dougong_corbels_upturned_eaves_drumstones_and_swaying_lanterns',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  tags: Object.freeze(['archway', 'paifang', 'crossroad', 'timber', 'waystation', 'landmark']),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((TIE_Y - PLAZA_TOP) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_arch_passage',
      name: '牌坊主通道石板广场',
      floor: 1,
      floorYMeters: r3((PLAZA_TOP + 1) * VS),
      boundsVoxels: Object.freeze({ x0: 54, x1: 98, y0: PLAZA_TOP + 1, y1: TIE_Y - 1, z0: 8, z1: 88 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_fork_plaza',
      name: '西侧三岔指路石坪',
      floor: 1,
      floorYMeters: r3((PLAZA_TOP + 1) * VS),
      boundsVoxels: Object.freeze({ x0: 6, x1: 42, y0: PLAZA_TOP + 1, y1: 48, z0: 14, z1: 82 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_fork_plaza',
      name: '东侧三岔灯柱石坪',
      floor: 1,
      floorYMeters: r3((PLAZA_TOP + 1) * VS),
      boundsVoxels: Object.freeze({ x0: 110, x1: 146, y0: PLAZA_TOP + 1, y1: 48, z0: 14, z1: 82 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'waystation_courier_chest',
    slots: 8,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'crossroad_stele_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 0.4, z: 2.8 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 0.4, z: 2.2 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 0.4, z: 3.1 }) }),
    }),
    Object.freeze({
      id: 'wayfarer_curb_seat_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 0.4, z: 2.8 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 0.64, z: 2.2 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 0.4, z: 3.0 }) }),
    }),
    Object.freeze({
      id: 'courier_pouch_chest_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 3.36, y: 0.4, z: -2.4 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 3.36, y: 0.88, z: -1.92 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 3.36, y: 0.4, z: -2.72 }) }),
    }),
    Object.freeze({
      id: 'arch_west_lantern_socket',
      part: 'arch_west_lantern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0.4, z: 0.8 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 3.84, z: 0.0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0.4, z: 1.2 }) }),
    }),
    Object.freeze({
      id: 'east_stone_lantern_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.4, z: 2.8 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 2.48, z: 1.92 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.4, z: 3.1 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'crossroad_stele_station',
      kind: 'station',
      domain: 'wayfinding',
      socket: 'crossroad_stele_socket',
      at: Object.freeze([-4.0, 0.4, 2.2]),
    }),
    Object.freeze({
      id: 'wayfarer_curb_seat',
      kind: 'seat',
      socket: 'wayfarer_curb_seat_socket',
      at: Object.freeze([-2.4, 0.64, 2.2]),
    }),
    Object.freeze({
      id: 'courier_pouch_chest',
      kind: 'storage',
      slots: 8,
      accepts: Object.freeze(['letter', 'map', 'ration', 'lantern_oil']),
      socket: 'courier_pouch_chest_socket',
      at: Object.freeze([3.36, 0.88, -1.92]),
    }),
    Object.freeze({
      id: 'arch_west_lantern_light',
      kind: 'light',
      node: 'arch_west_lantern',
      socket: 'arch_west_lantern_socket',
      at: Object.freeze([-1.6, 3.84, 0.0]),
    }),
    Object.freeze({
      id: 'east_stone_lantern_light',
      kind: 'light',
      socket: 'east_stone_lantern_socket',
      at: Object.freeze([4.0, 2.48, 1.92]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'arch_west_lantern',
    node: 'arch_west_lantern',
    label: '西侧防风红纱路灯',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.05,
    phase: 0.0,
    pivot: Object.freeze([-1.6, 4.32, 0.0]),
  }),
  Object.freeze({
    id: 'arch_east_lantern',
    node: 'arch_east_lantern',
    label: '东侧防风红纱路灯',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.05,
    phase: 1.3,
    pivot: Object.freeze([1.6, 4.32, 0.0]),
  }),
  Object.freeze({
    id: 'arch_fork_signboard',
    node: 'arch_fork_signboard',
    label: '三岔口悬垂木指路牌',
    mode: 'wind',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.11,
    speed: 0.85,
    phase: 0.6,
    pivot: Object.freeze([-3.52, 3.76, 0.0]),
  }),
]);

// =========================================================================
// Surface Palette (all integer hex values, immediately evaluated via paint)
// =========================================================================

const PAL = Object.freeze({
  plazaBase: 0x625f58,
  plazaLight: 0x857f73,
  plazaRut: 0x524e47,
  plinthDark: 0x585b5e,
  plinthStone: 0x7a7e82,
  carvedStone: 0x999d9f,
  carvedLight: 0xb6b8b6,
  lacquerRed: 0x8e2c24,
  lacquerBright: 0xaa392e,
  cedarDark: 0x4b3322,
  cedarMid: 0x6b4930,
  cedarWarm: 0x865d3d,
  beamOchre: 0xb4843a,
  beamGold: 0xd4a442,
  plaqueBlack: 0x242120,
  plaqueGold: 0xe6b94c,
  tileDark: 0x3b444f,
  tileMid: 0x505c6a,
  tileRidge: 0x677482,
  eaveGreen: 0x3f6e59,
  eaveGold: 0xc99a3b,
  iron: 0x383c42,
  bronze: 0x9e7a3c,
  bronzeBright: 0xc9a14e,
  lanternSilk: 0xc2352b,
  lanternGlow: 0xffc663,
  glassTint: 0xffe4a8,
  bannerCrimson: 0x9c2824,
  bannerIndigo: 0x2c4b6e,
});

const painterCache = new Map();
function getPainter(surface, hex) {
  const key = `${surface}_${hex}`;
  let fn = painterCache.get(key);
  if (!fn) {
    fn = paint(surface, hex);
    painterCache.set(key, fn);
  }
  return fn;
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = MAT_SOLID) {
  const xa = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  const fn = getPainter(surface, hex);
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const c = mat === MAT_GLOW ? hex : fn(x & ~1, y & ~1, z & ~1);
        g.set(x, y, z, c, mat);
      }
    }
  }
}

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

// Build separable kinetic child submesh strictly centered around local pivot (0, 0, 0) - ZERO double offset.
// Note: buildCraftAssetHandle centers tight X/Z on 0 and shifts tight minY to 0.
function buildKineticChild(name, gChild, offCellsX, offCellsY, offCellsZ, worldPos, lodLevel) {
  const childRes = buildCraftAssetHandle(`${entryId}_${name}`, gChild, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = childRes?.object3D?.buffers ?? [];
  const offX = offCellsX * VS;
  const offY = offCellsY * VS;
  const offZ = offCellsZ * VS;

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
// Architectural Sub-Assemblies
// =========================================================================

function addDrumStonePedestal(g, cx, cz) {
  // Stepped carved Sumeru stone pedestal (y = 5..15)
  fillBox(g, cx - 7, 5, cz - 9, cx + 7, 7, cz + 9, 'ashlar', PAL.plinthDark);
  fillBox(g, cx - 6, 8, cz - 8, cx + 6, 10, cz + 8, 'ashlar', PAL.plinthStone);
  fillBox(g, cx - 5, 11, cz - 7, cx + 5, 12, cz + 7, 'ashlar', PAL.carvedStone);
  fillBox(g, cx - 6, 13, cz - 8, cx + 6, 15, cz + 8, 'ashlar', PAL.carvedLight);

  // Projecting front (+Z) & rear (-Z) carved stone drum buttresses (baogushi)
  for (const s of [-1, 1]) {
    const za = Math.min(cz + s * 5, cz + s * 17);
    const zb = Math.max(cz + s * 5, cz + s * 17);
    fillBox(g, cx - 3, 5, za, cx + 3, 10, zb, 'ashlar', PAL.plinthStone);
    fillBox(g, cx - 4, 5, za, cx + 4, 6, zb + (s > 0 ? 1 : -1), 'ashlar', PAL.plinthDark);
    fillBox(g, cx - 2, 11, Math.min(cz + s * 4, cz + s * 12), cx + 2, 23, Math.max(cz + s * 4, cz + s * 12), 'ashlar', PAL.carvedStone);

    // Sculpted circular drum scroll at outer end
    const drumZ = cz + s * 13;
    const drumY = 16;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const d = Math.hypot(dz, dy);
        if (d <= 4.5) {
          fillBox(g, cx - 2, drumY + dy, drumZ + dz, cx + 2, drumY + dy, drumZ + dz, 'ashlar', d >= 3.2 ? PAL.carvedLight : PAL.plinthStone);
        }
      }
    }
    // Bronze boss on drum sides & seated guardian lion finial atop drum
    fillBox(g, cx - 3, drumY - 1, drumZ - 1, cx + 3, drumY + 1, drumZ + 1, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, cx - 2, 21, drumZ - 2, cx + 2, 24, drumZ + 2, 'ashlar', PAL.carvedLight);
    fillBox(g, cx - 1, 25, drumZ - 1, cx + 1, 26, drumZ + 1, 'ashlar', PAL.carvedStone);
  }
}

function addChamferedColumn(g, cx, cz, y0, y1, halfW, isMain) {
  const baseHex = isMain ? PAL.lacquerRed : PAL.cedarMid;
  const fluteHex = isMain ? PAL.lacquerBright : PAL.cedarWarm;
  fillBox(g, cx - halfW, y0, cz - (halfW - 1), cx + halfW, y1, cz + (halfW - 1), 'timber', baseHex);
  fillBox(g, cx - (halfW - 1), y0, cz - halfW, cx + (halfW - 1), y1, cz + halfW, 'timber', baseHex);
  fillBox(g, cx - 1, y0 + 2, cz - halfW, cx + 1, y1 - 2, cz + halfW, 'timber', fluteHex);
  fillBox(g, cx - halfW, y0 + 2, cz - 1, cx + halfW, y1 - 2, cz + 1, 'timber', fluteHex);

  const bands = isMain ? [19, 34, 49, 64, 76] : [17, 34, 51];
  for (const by of bands) {
    if (by < y0 + 1 || by > y1 - 2) continue;
    fillBox(g, cx - halfW - 1, by, cz - halfW, cx + halfW + 1, by + 1, cz + halfW, 'metal', PAL.iron, MAT_METAL);
    fillBox(g, cx - halfW, by, cz - halfW - 1, cx + halfW, by + 1, cz + halfW + 1, 'metal', PAL.iron, MAT_METAL);
    fillBox(g, cx - halfW - 1, by, cz, cx - halfW - 1, by + 1, cz, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, cx + halfW + 1, by, cz, cx + halfW + 1, by + 1, cz, 'metal', PAL.bronzeBright, MAT_METAL);
  }
}

function addDiagonalBraceStrut(g, cx, cz, sideZ, yTop, zFoot) {
  // Grounded stone shoe
  fillBox(g, cx - 3, 5, zFoot - 3, cx + 3, 8, zFoot + 3, 'ashlar', PAL.plinthDark);
  fillBox(g, cx - 2, 9, zFoot - 2, cx + 2, 12, zFoot + 2, 'ashlar', PAL.carvedLight);

  const yStart = 11;
  const zEnd = cz + sideZ * 3;
  const steps = yTop - yStart;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const y = yStart + i;
    const z = Math.round(zFoot + (zEnd - zFoot) * t);
    fillBox(g, cx - 2, y, z - 2, cx + 2, y, z + 2, 'timber', PAL.cedarDark);
    if (i % 12 === 5) {
      fillBox(g, cx - 2, y, z - 2, cx + 2, y + 1, z + 2, 'metal', PAL.iron, MAT_METAL);
    }
  }
  // Horizontal mortise tie-bar halfway up
  const midY = Math.round((yStart + yTop) * 0.52);
  const midZ = Math.round((zFoot + zEnd) * 0.5);
  fillBox(g, cx - 1, midY - 1, Math.min(cz, midZ), cx + 1, midY + 1, Math.max(cz, midZ), 'timber', PAL.cedarWarm);
  fillBox(g, cx - 2, midY, midZ - 1, cx + 2, midY, midZ + 1, 'metal', PAL.bronze, MAT_METAL);
}

function addDougongCluster(g, cx, cz, baseY, tiers) {
  for (let t = 0; t < tiers; t += 1) {
    const y0 = baseY + t * 3;
    const y1 = y0 + 2;
    const spreadX = 3 + t * 2;
    const spreadZ = 4 + t * 2;
    const armHex = t % 2 === 0 ? PAL.cedarDark : PAL.lacquerRed;
    fillBox(g, cx - spreadX, y0, cz - 2, cx + spreadX, y1, cz + 2, 'timber', armHex);
    fillBox(g, cx - 2, y0, cz - spreadZ, cx + 2, y1, cz + spreadZ, 'timber', armHex);
    for (const sx of [-1, 1]) {
      fillBox(g, cx + sx * spreadX - 1, y0 + 1, cz - 2, cx + sx * spreadX + 1, y1 + 1, cz + 2, 'timber', PAL.beamOchre);
    }
    for (const sz of [-1, 1]) {
      fillBox(g, cx - 2, y0 + 1, cz + sz * spreadZ - 1, cx + 2, y1 + 1, cz + sz * spreadZ + 1, 'timber', PAL.beamGold);
    }
  }
}

function addTieredUpturnedRoof(g, { x0, x1, z0, z1, baseY, rise, ridgeHalfX, addCrownFinials = false }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const halfW = (x1 - x0) * 0.5;
  const halfD = (z1 - z0) * 0.5;

  // Coffered timber eave purlins & underside rafters solidly tied to bracket tops
  fillBox(g, x0 + 3, baseY - 2, z0 + 3, x1 - 3, baseY, z1 - 3, 'timber', PAL.cedarDark);
  for (let rx = x0 + 4; rx <= x1 - 4; rx += 5) {
    fillBox(g, rx, baseY - 2, z0 + 1, rx + 1, baseY - 1, z1 - 1, 'timber', PAL.cedarWarm);
  }

  const tileMidFn = getPainter('tile', PAL.tileMid);
  const tileDarkFn = getPainter('tile', PAL.tileDark);
  const tileRidgeFn = getPainter('tile', PAL.tileRidge);
  const eaveGreenFn = getPainter('tile', PAL.eaveGreen);

  for (let z = z0; z <= z1; z += 1) {
    const vz = Math.abs(z - cz) / Math.max(1, halfD);
    for (let x = x0; x <= x1; x += 1) {
      const dx = Math.abs(x - cx);
      const vx = Math.max(0, (dx - ridgeHalfX) / Math.max(1, halfW - ridgeHalfX));
      const t = Math.max(vx, vz);
      const concave = Math.pow(Math.max(0, 1 - t), 1.35);
      const cornerFactor = Math.pow(Math.min(1, vx * 1.15), 2.1) * Math.pow(Math.min(1, vz * 1.15), 2.1);
      const eaveKick = Math.round(cornerFactor * 4.5 + Math.pow(t, 4) * 1.2);
      const topY = baseY + Math.round(rise * concave) + eaveKick;
      const isRib = (x - x0) % 4 === 0;
      const isEdge = x <= x0 + 1 || x >= x1 - 1 || z <= z0 + 1 || z >= z1 - 1;
      const isHip = Math.abs(vx - vz) < 0.09 && t > 0.18;

      const fn = isEdge ? eaveGreenFn : isHip ? tileRidgeFn : isRib ? tileDarkFn : tileMidFn;
      const yTop = topY + (isRib || isHip ? 1 : 0);
      const yBot = Math.max(baseY - 1, topY - 2);
      for (let y = yBot; y <= yTop; y += 1) {
        g.set(x, y, z, fn(x & ~1, y & ~1, z & ~1), MAT_SOLID);
      }
    }
  }

  // Main horizontal ridge beam
  const ridgeY = baseY + rise;
  const rx0 = Math.round(cx - ridgeHalfX);
  const rx1 = Math.round(cx + ridgeHalfX);
  fillBox(g, rx0, ridgeY, cz - 2, rx1, ridgeY + 2, cz + 2, 'tile', PAL.tileRidge);
  fillBox(g, rx0 + 1, ridgeY + 3, cz - 1, rx1 - 1, ridgeY + 3, cz + 1, 'ashlar', PAL.carvedLight);
  for (let bx = rx0 + 3; bx <= rx1 - 3; bx += 5) {
    fillBox(g, bx, ridgeY + 1, cz - 2, bx + 1, ridgeY + 2, cz + 2, 'metal', PAL.eaveGold, MAT_METAL);
  }

  // Corner upturned dragon-scroll eave finials
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ex = sx < 0 ? x0 : x1;
      const ez = sz < 0 ? z0 : z1;
      fillBox(g, ex - 1, baseY + 4, ez - 1, ex + 1, baseY + 7, ez + 1, 'metal', PAL.eaveGold, MAT_METAL);
      fillBox(g, ex, baseY + 8, ez, ex, baseY + 9, ez, 'metal', PAL.bronzeBright, MAT_METAL);
    }
  }

  if (addCrownFinials) {
    // Twin chiwen ridge-end finials
    for (const fx of [rx0, rx1]) {
      fillBox(g, fx - 2, ridgeY + 2, cz - 2, fx + 2, ridgeY + 6, cz + 2, 'metal', PAL.eaveGold, MAT_METAL);
      fillBox(g, fx - 1, ridgeY + 7, cz - 1, fx + 1, ridgeY + 9, cz + 1, 'metal', PAL.bronzeBright, MAT_METAL);
    }
    // Central flaming pearl crest
    fillBox(g, Math.round(cx) - 3, ridgeY + 3, cz - 2, Math.round(cx) + 3, ridgeY + 5, cz + 2, 'metal', PAL.eaveGold, MAT_METAL);
    fillBox(g, Math.round(cx) - 2, ridgeY + 6, cz - 1, Math.round(cx) + 2, ridgeY + 8, cz + 1, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, Math.round(cx) - 1, ridgeY + 9, cz - 1, Math.round(cx) + 1, ridgeY + 10, cz + 1, 'metal', PAL.bronzeBright, MAT_METAL);
  }
}

function addWaymarkerStele(g, cx, cz) {
  fillBox(g, cx - 5, 5, cz - 4, cx + 5, 8, cz + 4, 'ashlar', PAL.plinthDark);
  fillBox(g, cx - 4, 9, cz - 3, cx + 4, 11, cz + 3, 'ashlar', PAL.carvedLight);
  fillBox(g, cx - 3, 12, cz - 2, cx + 3, 32, cz + 2, 'ashlar', PAL.plinthStone);
  // Inscribed road-distance plaques on front & rear faces
  fillBox(g, cx - 2, 15, cz + 2, cx + 2, 29, cz + 2, 'timber', PAL.plaqueBlack);
  fillBox(g, cx - 2, 15, cz - 2, cx + 2, 29, cz - 2, 'timber', PAL.plaqueBlack);
  for (let gy = 17; gy <= 27; gy += 3) {
    fillBox(g, cx - 1, gy, cz + 2, cx + 1, gy, cz + 2, 'metal', PAL.plaqueGold, MAT_METAL);
    fillBox(g, cx - 1, gy, cz - 2, cx + 1, gy, cz - 2, 'metal', PAL.plaqueGold, MAT_METAL);
  }
  // Carved hipped stone cap & bronze finial
  fillBox(g, cx - 5, 33, cz - 4, cx + 5, 34, cz + 4, 'tile', PAL.tileDark);
  fillBox(g, cx - 4, 35, cz - 3, cx + 4, 36, cz + 3, 'ashlar', PAL.carvedLight);
  fillBox(g, cx - 2, 37, cz - 2, cx + 2, 38, cz + 2, 'tile', PAL.tileRidge);
  fillBox(g, cx - 1, 39, cz - 1, cx + 1, 40, cz + 1, 'metal', PAL.bronze, MAT_METAL);
}

function addStoneLanternPier(g, cx, cz, glassSpecs) {
  fillBox(g, cx - 5, 5, cz - 5, cx + 5, 8, cz + 5, 'ashlar', PAL.plinthDark);
  fillBox(g, cx - 4, 9, cz - 4, cx + 4, 11, cz + 4, 'ashlar', PAL.carvedStone);
  fillBox(g, cx - 3, 12, cz - 3, cx + 3, 24, cz + 3, 'ashlar', PAL.plinthStone);
  fillBox(g, cx - 4, 17, cz - 4, cx + 4, 18, cz + 4, 'ashlar', PAL.carvedLight);
  // Flared stone tray
  fillBox(g, cx - 5, 25, cz - 5, cx + 5, 27, cz + 5, 'ashlar', PAL.carvedLight);
  // Glowing lantern firebox (3x5x3 emissive_glow core) + forged iron corner mullions
  fillBox(g, cx - 1, 28, cz - 1, cx + 1, 32, cz + 1, 'metal', PAL.lanternGlow, MAT_GLOW);
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      fillBox(g, cx + dx, 28, cz + dz, cx + dx, 33, cz + dz, 'metal', PAL.iron, MAT_METAL);
    }
  }
  // Pagoda stone cap & bronze finial
  fillBox(g, cx - 5, 34, cz - 5, cx + 5, 35, cz + 5, 'tile', PAL.tileDark);
  fillBox(g, cx - 4, 36, cz - 4, cx + 4, 37, cz + 4, 'tile', PAL.tileMid);
  fillBox(g, cx - 2, 38, cz - 2, cx + 2, 39, cz + 2, 'ashlar', PAL.carvedLight);
  fillBox(g, cx - 1, 40, cz - 1, cx + 1, 42, cz + 1, 'metal', PAL.bronzeBright, MAT_METAL);

  // 4 glazed firebox panes around the stone lantern pier
  glassSpecs.push(
    { cellX: cx + 0.5, cellY: 30.5, cellZ: cz + 3.2, rot: [0, 0, 0], wCells: 5, hCells: 5, tint: PAL.glassTint },
    { cellX: cx + 0.5, cellY: 30.5, cellZ: cz - 2.2, rot: [0, 0, 0], wCells: 5, hCells: 5, tint: PAL.glassTint },
    { cellX: cx + 3.2, cellY: 30.5, cellZ: cz + 0.5, rot: [0, Math.PI * 0.5, 0], wCells: 5, hCells: 5, tint: PAL.glassTint },
    { cellX: cx - 2.2, cellY: 30.5, cellZ: cz + 0.5, rot: [0, Math.PI * 0.5, 0], wCells: 5, hCells: 5, tint: PAL.glassTint }
  );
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
  // 1. GROUNDED THREE-WAY CROSSROAD FLAGSTONE PLAZA (y = 0..4)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 2, EXT_Z1, 'ashlar', PAL.plazaBase);
  fillBox(g, EXT_X0 + 1, 3, EXT_Z0 + 1, EXT_X1 - 1, PLAZA_TOP, EXT_Z1 - 1, 'ashlar', PAL.plazaLight);

  // Darker stone carriage wheel ruts running N-S through main archway + E-W crossroad spurs
  for (const rx of [66, 86]) {
    fillBox(g, rx - 1, PLAZA_TOP, EXT_Z0 + 1, rx + 1, PLAZA_TOP, EXT_Z1 - 1, 'ashlar', PAL.plazaRut);
  }
  fillBox(g, EXT_X0 + 1, PLAZA_TOP, MID_Z - 3, EXT_X1 - 1, PLAZA_TOP, MID_Z + 3, 'ashlar', PAL.plazaRut);

  // Inlaid carved compass medallion at exact center of crossroad plaza
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 8.2) {
        const isRing = d >= 6.8 || d <= 2.4;
        const isAxis = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        const hex = isRing ? PAL.carvedLight : isAxis ? PAL.plinthDark : PAL.carvedStone;
        g.set(MID_X + dx, PLAZA_TOP, MID_Z + dz, getPainter('ashlar', hex)(MID_X + dx, PLAZA_TOP, MID_Z + dz), MAT_SOLID);
      }
    }
  }

  // Low perimeter stone curb wings flanking the East & West plaza edges
  for (const [cx0, cx1] of [[EXT_X0 + 1, 38], [114, EXT_X1 - 1]]) {
    fillBox(g, cx0, 5, EXT_Z0 + 1, cx1, 7, EXT_Z0 + 3, 'ashlar', PAL.plinthStone);
    fillBox(g, cx0, 5, EXT_Z1 - 3, cx1, 7, EXT_Z1 - 1, 'ashlar', PAL.plinthStone);
    for (const bx of [cx0 + 1, cx1 - 1]) {
      fillBox(g, bx - 1, 5, EXT_Z0 + 1, bx + 1, 11, EXT_Z0 + 3, 'ashlar', PAL.carvedLight);
      fillBox(g, bx - 1, 5, EXT_Z1 - 3, bx + 1, 11, EXT_Z1 - 1, 'ashlar', PAL.carvedLight);
    }
  }

  // -------------------------------------------------------------------------
  // 2. TWIN MAIN COLUMNS, DRUM BUTTRESSES, BRACE STRUTS & SIDE WING POSTS
  // -------------------------------------------------------------------------
  for (const cx of [COL_W_X, COL_E_X]) {
    addDrumStonePedestal(g, cx, MID_Z);
    addChamferedColumn(g, cx, MID_Z, 16, PLATE_Y, 4, true);
    addDiagonalBraceStrut(g, cx, MID_Z, 1, 56, MID_Z + 22);
    addDiagonalBraceStrut(g, cx, MID_Z, -1, 56, MID_Z - 22);
  }

  // Flanking secondary cedar wing posts (x = 18 & x = 134)
  for (const wx of [WING_W_X, WING_E_X]) {
    fillBox(g, wx - 5, 5, MID_Z - 6, wx + 5, 8, MID_Z + 6, 'ashlar', PAL.plinthDark);
    fillBox(g, wx - 4, 9, MID_Z - 5, wx + 4, 13, MID_Z + 5, 'ashlar', PAL.carvedLight);
    addChamferedColumn(g, wx, MID_Z, 14, 64, 3, false);
  }

  // -------------------------------------------------------------------------
  // 3. CARVED LINTELS, PIERCE FRETWORK, CENTRAL PLAQUE & DOUGONG CORBELS
  // -------------------------------------------------------------------------
  // Main bay lower tie-beam (y = 54..58) & upper architrave (y = 69..73)
  fillBox(g, COL_W_X - 4, TIE_Y, MID_Z - 3, COL_E_X + 4, TIE_Y + 4, MID_Z + 3, 'timber', PAL.cedarDark);
  fillBox(g, COL_W_X - 3, TIE_Y + 1, MID_Z - 4, COL_E_X + 3, TIE_Y + 3, MID_Z + 4, 'timber', PAL.beamOchre);
  fillBox(g, COL_W_X - 6, 69, MID_Z - 4, COL_E_X + 6, 73, MID_Z + 4, 'timber', PAL.lacquerRed);
  fillBox(g, COL_W_X - 5, 70, MID_Z - 5, COL_E_X + 5, 72, MID_Z + 5, 'timber', PAL.beamGold);

  // Pierced gilded fretwork transom between tie-beam and architrave (y = 59..68)
  for (let fx = COL_W_X + 6; fx <= COL_E_X - 6; fx += 5) {
    fillBox(g, fx, TIE_Y + 5, MID_Z - 1, fx + 1, 68, MID_Z + 1, 'timber', PAL.beamOchre);
  }
  fillBox(g, COL_W_X + 5, 63, MID_Z - 1, COL_E_X - 5, 64, MID_Z + 1, 'timber', PAL.beamGold);

  // Framed double-sided black-lacquer & gold-inscribed central crossroad plaque (x = 64..88, y = 59..72)
  fillBox(g, MID_X - 13, 59, MID_Z - 4, MID_X + 13, 72, MID_Z + 4, 'timber', PAL.beamGold);
  fillBox(g, MID_X - 11, 61, MID_Z - 5, MID_X + 11, 70, MID_Z + 5, 'timber', PAL.plaqueBlack);
  // Stylized gold calligraphy strokes on both front (+Z) and rear (-Z) plaque faces
  for (const gx of [MID_X - 8, MID_X - 3, MID_X + 2, MID_X + 7]) {
    fillBox(g, gx, 63, MID_Z + 5, gx + 1, 68, MID_Z + 5, 'metal', PAL.plaqueGold, MAT_METAL);
    fillBox(g, gx, 63, MID_Z - 5, gx + 1, 68, MID_Z - 5, 'metal', PAL.plaqueGold, MAT_METAL);
    fillBox(g, gx - 1, 65, MID_Z + 5, gx + 2, 66, MID_Z + 5, 'metal', PAL.plaqueGold, MAT_METAL);
    fillBox(g, gx - 1, 65, MID_Z - 5, gx + 2, 66, MID_Z - 5, 'metal', PAL.plaqueGold, MAT_METAL);
  }

  // Iron hanging brackets under main tie-beam for twin swaying red-silk lanterns (x = 56 & x = 96)
  for (const lx of [56, 96]) {
    fillBox(g, lx - 1, TIE_Y - 2, MID_Z - 1, lx + 1, TIE_Y, MID_Z + 1, 'metal', PAL.iron, MAT_METAL);
  }

  // Side bay tie-beams & fretwork (West x = 18..46, East x = 106..134, y = 47..59)
  for (const [bx0, bx1] of [[WING_W_X, COL_W_X], [COL_E_X, WING_E_X]]) {
    fillBox(g, bx0 - 2, 47, MID_Z - 3, bx1 + 2, 50, MID_Z + 3, 'timber', PAL.cedarDark);
    fillBox(g, bx0 - 2, 56, MID_Z - 3, bx1 + 2, 59, MID_Z + 3, 'timber', PAL.lacquerRed);
    fillBox(g, bx0, 52, MID_Z - 1, bx1, 53, MID_Z + 1, 'timber', PAL.beamOchre);
    for (let sx = bx0 + 5; sx <= bx1 - 5; sx += 5) {
      fillBox(g, sx, 51, MID_Z - 1, sx + 1, 55, MID_Z + 1, 'timber', PAL.cedarWarm);
    }
  }
  // Iron bracket under West side-bay beam for hanging directional signboard (x = 32)
  fillBox(g, 31, 45, MID_Z - 1, 33, 47, MID_Z + 1, 'metal', PAL.iron, MAT_METAL);

  // Dougong corbel bracket clusters beneath main & wing roofs
  for (const dx of [COL_W_X, MID_X - 14, MID_X, MID_X + 14, COL_E_X]) {
    addDougongCluster(g, dx, MID_Z, 74, 3);
  }
  for (const wx of [WING_W_X, 32, 120, WING_E_X]) {
    addDougongCluster(g, wx, MID_Z, 60, 2);
  }

  // -------------------------------------------------------------------------
  // 4. TIERED SWEEPING CONCAVE CLAY-TILE ROOFS (Main Crown + Flanking Wings)
  // -------------------------------------------------------------------------
  // Main central archway roof (x = 36..116, z = 34..62, y = 83..108)
  addTieredUpturnedRoof(g, {
    x0: 36,
    x1: 116,
    z0: 34,
    z1: 62,
    baseY: 83,
    rise: 20,
    ridgeHalfX: 28,
    addCrownFinials: true,
  });
  // West & East lower side-bay roofs (y = 66..81)
  addTieredUpturnedRoof(g, {
    x0: 8,
    x1: 44,
    z0: 37,
    z1: 59,
    baseY: 66,
    rise: 13,
    ridgeHalfX: 10,
    addCrownFinials: false,
  });
  addTieredUpturnedRoof(g, {
    x0: 108,
    x1: 144,
    z0: 37,
    z1: 59,
    baseY: 66,
    rise: 13,
    ridgeHalfX: 10,
    addCrownFinials: false,
  });

  // -------------------------------------------------------------------------
  // 5. CROSSROAD LANDMARKS: WEST WAYMARKER STELE, EAST LANTERN PIER & CHEST
  // -------------------------------------------------------------------------
  addWaymarkerStele(g, 26, 72);
  addStoneLanternPier(g, 126, 72, glassSpecs);

  // Rear-East courier pouch chest resting on plaza (storage socket)
  fillBox(g, 112, 5, 24, 124, 12, 32, 'timber', PAL.cedarDark);
  fillBox(g, 111, 12, 23, 125, 13, 33, 'timber', PAL.cedarWarm);
  fillBox(g, 116, 8, 23, 120, 10, 23, 'metal', PAL.bronzeBright, MAT_METAL);

  // Horizontal timber banner crossbars projecting on front/rear of wing columns for clothParts
  for (const wx of [WING_W_X, WING_E_X]) {
    fillBox(g, wx - 4, 44, MID_Z + 4, wx + 4, 45, MID_Z + 6, 'timber', PAL.cedarDark);
    fillBox(g, wx - 4, 44, MID_Z - 6, wx + 4, 45, MID_Z - 4, 'timber', PAL.cedarDark);
  }

  // -------------------------------------------------------------------------
  // 6. TIGHT BBOX MAPPER, CHANNEL REGISTRATION & FINISH HOOK
  // -------------------------------------------------------------------------
  const map = computeTightMapper(g);

  const glassPanes = glassSpecs.map((sp) => ({
    position: [map.toX(sp.cellX), map.toY(sp.cellY), map.toZ(sp.cellZ)],
    rotation: sp.rot,
    size: [+(sp.wCells * VS).toFixed(4), +(sp.hCells * VS).toFixed(4)],
    tint: sp.tint,
    opacity: 0.36,
  }));

  const clothParts = [
    {
      id: 'west_front_road_banner',
      position: [map.toX(WING_W_X + 0.5), map.toY(44), map.toZ(MID_Z + 5.5)],
      rotation: [0, 0, 0],
      size: [+(7 * VS).toFixed(4), +(22 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerCrimson,
    },
    {
      id: 'east_front_road_banner',
      position: [map.toX(WING_E_X + 0.5), map.toY(44), map.toZ(MID_Z + 5.5)],
      rotation: [0, 0, 0],
      size: [+(7 * VS).toFixed(4), +(22 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerCrimson,
    },
    {
      id: 'west_rear_waystation_pennant',
      position: [map.toX(WING_W_X + 0.5), map.toY(44), map.toZ(MID_Z - 4.5)],
      rotation: [0, 0, 0],
      size: [+(7 * VS).toFixed(4), +(22 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerIndigo,
    },
    {
      id: 'east_rear_waystation_pennant',
      position: [map.toX(WING_E_X + 0.5), map.toY(44), map.toZ(MID_Z - 4.5)],
      rotation: [0, 0, 0],
      size: [+(7 * VS).toFixed(4), +(22 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerIndigo,
    },
  ];

  // Build reusable red-silk hanging crossroad lantern submesh (top pivot at y = 13)
  const buildLanternGrid = () => {
    const gL = new VoxelCraftGrid(10, 16, 10, { voxelSizeMeters: VS });
    // Iron chain & suspension ring (y = 10..13)
    fillBox(gL, 4, 10, 4, 5, 13, 5, 'metal', PAL.iron, MAT_METAL);
    // Upper flared bronze canopy cap (y = 9)
    fillBox(gL, 2, 9, 2, 7, 9, 7, 'metal', PAL.bronzeBright, MAT_METAL);
    // Glowing warm-amber inner core (>= 2x2x2 emissive_glow) wrapped in crimson silk cage ribs
    fillBox(gL, 3, 4, 3, 6, 8, 6, 'metal', PAL.lanternGlow, MAT_GLOW);
    for (const rx of [2, 7]) {
      for (const rz of [2, 7]) {
        fillBox(gL, rx, 4, rz, rx, 8, rz, 'timber', PAL.lanternSilk);
      }
    }
    fillBox(gL, 2, 6, 2, 7, 6, 7, 'timber', PAL.lanternSilk);
    // Lower bronze collar & hanging crimson tassel (y = 1..3)
    fillBox(gL, 3, 3, 3, 6, 3, 6, 'metal', PAL.bronze, MAT_METAL);
    fillBox(gL, 4, 1, 4, 5, 2, 5, 'timber', PAL.lanternSilk);
    return gL;
  };

  // Hanging carved directional wooden signboard submesh (top pivot at y = 10)
  const gSign = new VoxelCraftGrid(20, 12, 6, { voxelSizeMeters: VS });
  // Twin iron suspension chains (y = 8..10)
  fillBox(gSign, 5, 8, 2, 5, 10, 3, 'metal', PAL.iron, MAT_METAL);
  fillBox(gSign, 14, 8, 2, 14, 10, 3, 'metal', PAL.iron, MAT_METAL);
  // Carved dark oak double-sided directional board with pointed arrow tip (y = 2..7)
  fillBox(gSign, 2, 2, 2, 16, 7, 3, 'timber', PAL.cedarDark);
  fillBox(gSign, 17, 3, 2, 18, 6, 3, 'timber', PAL.cedarDark);
  fillBox(gSign, 19, 4, 2, 19, 5, 3, 'timber', PAL.beamGold);
  // Gold-inscribed border & directional characters on both faces
  fillBox(gSign, 3, 3, 1, 15, 6, 1, 'timber', PAL.plaqueBlack);
  fillBox(gSign, 3, 3, 4, 15, 6, 4, 'timber', PAL.plaqueBlack);
  for (const sx of [5, 8, 11, 14]) {
    fillBox(gSign, sx, 4, 1, sx, 5, 1, 'metal', PAL.plaqueGold, MAT_METAL);
    fillBox(gSign, sx, 4, 4, sx, 5, 4, 'metal', PAL.plaqueGold, MAT_METAL);
  }

  const westLanternPos = [map.toX(56.5), map.toY(TIE_Y - 1), map.toZ(MID_Z + 0.5)];
  const eastLanternPos = [map.toX(96.5), map.toY(TIE_Y - 1), map.toZ(MID_Z + 0.5)];
  const signPos = [map.toX(32.5), map.toY(46), map.toZ(MID_Z + 0.5)];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: westLanternPos },
    { ...kineticParts[1], pivot: eastLanternPos },
    { ...kineticParts[2], pivot: signPos },
  ];

  ctx?.inspectGrid?.(g, 'root');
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
    kineticParts: runtimeKineticParts,
  });

  // Attach separable kinetic children with ZERO double offset
  const westLanternNode = buildKineticChild('arch_west_lantern', buildLanternGrid(), 0, 12.5, 0, westLanternPos, lodLevel);
  const eastLanternNode = buildKineticChild('arch_east_lantern', buildLanternGrid(), 0, 12.5, 0, eastLanternPos, lodLevel);
  const signNode = buildKineticChild('arch_fork_signboard', gSign, 0, 8.5, 0, signPos, lodLevel);

  if (handle?.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(westLanternNode, eastLanternNode, signNode);
    if (!handle.object3D.getObjectByName) {
      handle.object3D.getObjectByName = (targetName) =>
        handle.object3D.children.find((ch) => ch.name === targetName) ?? null;
    }
  }

  if (isFar && handle?.object3D?.buffers) {
    // Keep LOD1 cleanly lighter than LOD0 without altering groundOffsetY
    handle.groundOffsetY = 0;
  }

  return handle;
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};
