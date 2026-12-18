/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_fork_twinpost_wood_arch.js
 * Session 5 Unified Variant B Upgrade (0.0625m): `c10_rdw_fork_twinpost_wood_arch` (三岔木牌坊 / Crossroad Twin-Post Timber Archway)
 *
 * Monumental three-bay crossroad ceremonial timber archway (paifang frontier gate):
 *  - Grounded on a walkable three-way flagstone crossroad plaza (y = 0..5, 0.375m walkable grade)
 *    with inlaid compass medallion, carriage wheel tracks, damp plinth drainage seams, and carved stone curbs.
 *  - Twin chamfered crimson-lacquered main columns anchored in stepped carved Sumeru pedestals
 *    (`steppedPier` relief) with projecting front/rear stone drum buttresses (baogushi), guardian lion
 *    finials, diagonal timber brace struts (qiangzhu), and flanking cedar wing columns.
 *  - Carved timber tie-beams, diagonal wood brackets (queti), pierced fretwork transoms, decorative
 *    `archRing` timber archivolts, double-sided black-and-gold central inscribed plaque, multi-tiered
 *    dougong corbel clusters, exposed `endgrain` rafter tails, and sweeping concave blue-grey clay-tile
 *    tiered roofs with green glazed drip-eaves, upturned corners, and bronze finials.
 *  - Flanking West carved stone waymarker stele and East glazed stone lantern pier (4 glassPanes
 *    + emissive_glow core), 4 fluttering silk road banners (clothParts), and 3 separable wind-driven
 *    kinetic submeshes (twin hanging red-silk crossroad lanterns + carved directional signboard).
 */

import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_fork_twinpost_wood_arch';

const VS = 0.0625; // 1/16m (scaled 1.28x from 0.08m)
const GRID_W = 195; // 12.1875m
const GRID_H = 154; // 9.625m
const GRID_D = 123; // 7.6875m

const MID_X = 97;
const MID_Z = 61;

const EXT_X0 = 5;
const EXT_X1 = 190;
const EXT_Z0 = 7;
const EXT_Z1 = 115;

const GRADE = 0;
const PLAZA_TOP = 5; // 0.375m walkable
const TIE_Y = 69;    // 4.3125m clear archway headroom
const PLATE_Y = 105; // 6.5625m

const COL_W_X = 59;
const COL_E_X = 135;
const WING_W_X = 23;
const WING_E_X = 171;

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
  totalHeightM: r3(146 * VS),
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
      boundsVoxels: Object.freeze({ x0: 69, x1: 125, y0: PLAZA_TOP + 1, y1: TIE_Y - 1, z0: 10, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_fork_plaza',
      name: '西侧三岔指路石坪',
      floor: 1,
      floorYMeters: r3((PLAZA_TOP + 1) * VS),
      boundsVoxels: Object.freeze({ x0: 8, x1: 54, y0: PLAZA_TOP + 1, y1: 61, z0: 18, z1: 105 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_fork_plaza',
      name: '东侧三岔灯柱石坪',
      floor: 1,
      floorYMeters: r3((PLAZA_TOP + 1) * VS),
      boundsVoxels: Object.freeze({ x0: 140, x1: 186, y0: PLAZA_TOP + 1, y1: 61, z0: 18, z1: 105 }),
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
// Surface Palette (all integer hex values, evaluated via paint())
// =========================================================================

const PAL = Object.freeze({
  plazaBase: 0x625f58,
  plazaLight: 0x857f73,
  plazaRut: 0x524e47,
  plinthDamp: 0x494f4d,
  plinthDark: 0x585b5e,
  plinthStone: 0x7a7e82,
  carvedStone: 0x999d9f,
  carvedLight: 0xb6b8b6,
  mortarDark: 0x45484b,
  lacquerRed: 0x8e2c24,
  lacquerBright: 0xaa392e,
  cedarDark: 0x4b3322,
  cedarMid: 0x6b4930,
  cedarWarm: 0x865d3d,
  cedarEndgrain: 0x9b6d46,
  beamOchre: 0xb4843a,
  beamGold: 0xd4a442,
  plaqueBlack: 0x242120,
  plaqueGold: 0xe6b94c,
  tileDark: 0x3b444f,
  tileMid: 0x505c6a,
  tileRidge: 0x677482,
  eaveGreen: 0x3f6e59,
  eaveGlaze: 0x4a8268,
  eaveGold: 0xc99a3b,
  iron: 0x383c42,
  ironDark: 0x2a2e33,
  bronze: 0x9e7a3c,
  bronzeBright: 0xc9a14e,
  bronzePatina: 0x597a6b,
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
// Architectural Sub-Assemblies (0.0625m + ArchitecturalRelief + paint())
// =========================================================================

function addDrumStonePedestal(g, cx, cz) {
  // Damp lower plinth course & stepped carved Sumeru stone pedestal (y = 6..20)
  fillBox(g, cx - 9, 6, cz - 12, cx + 9, 8, cz + 12, 'ashlar', PAL.plinthDamp);
  fillBox(g, cx - 8, 9, cz - 11, cx + 8, 10, cz + 11, 'ashlar', PAL.plinthDark);
  fillBox(g, cx - 7, 11, cz - 10, cx + 7, 13, cz + 10, 'ashlar', PAL.plinthStone);
  fillBox(g, cx - 6, 14, cz - 9, cx + 6, 16, cz + 9, 'ashlar', PAL.carvedStone);
  fillBox(g, cx - 8, 17, cz - 10, cx + 8, 20, cz + 10, 'ashlar', PAL.carvedLight);

  // ArchitecturalRelief steppedPier pilasters on front/rear faces of the Sumeru base
  const stonePaint = getPainter('ashlar', PAL.carvedStone);
  const trimPaint = getPainter('ashlar', PAL.carvedLight);
  const fFront = wallFrame(g, 'front', cz + 8);
  const fRear = wallFrame(g, 'rear', cz - 8);
  steppedPier(fFront, { center: cx, base: 6, spring: 21, half: 4, stone: stonePaint, trim: trimPaint });
  steppedPier(fRear, { center: cx, base: 6, spring: 21, half: 4, stone: stonePaint, trim: trimPaint });

  // Projecting front (+Z) & rear (-Z) carved stone drum buttresses (baogushi)
  for (const s of [-1, 1]) {
    const za = Math.min(cz + s * 6, cz + s * 22);
    const zb = Math.max(cz + s * 6, cz + s * 22);
    fillBox(g, cx - 5, 6, za, cx + 5, 8, zb + (s > 0 ? 1 : -1), 'ashlar', PAL.plinthDamp);
    fillBox(g, cx - 4, 9, za, cx + 4, 13, zb, 'ashlar', PAL.plinthStone);
    fillBox(
      g,
      cx - 3,
      14,
      Math.min(cz + s * 5, cz + s * 15),
      cx + 3,
      29,
      Math.max(cz + s * 5, cz + s * 15),
      'ashlar',
      PAL.carvedStone
    );

    // Sculpted circular drum scroll at outer end
    const drumZ = cz + s * 17;
    const drumY = 20;
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const d = Math.hypot(dz, dy);
        if (d <= 5.8) {
          const hex = d >= 4.2 ? PAL.carvedLight : d >= 2.2 ? PAL.plinthStone : PAL.carvedStone;
          fillBox(g, cx - 3, drumY + dy, drumZ + dz, cx + 3, drumY + dy, drumZ + dz, 'ashlar', hex);
        }
      }
    }
    // Bronze boss with patina rim on drum sides & seated guardian lion finial atop drum
    fillBox(g, cx - 4, drumY - 2, drumZ - 2, cx + 4, drumY + 2, drumZ + 2, 'metal', PAL.bronzePatina, MAT_METAL);
    fillBox(g, cx - 4, drumY - 1, drumZ - 1, cx + 4, drumY + 1, drumZ + 1, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, cx - 3, 27, drumZ - 3, cx + 3, 31, drumZ + 3, 'ashlar', PAL.carvedLight);
    fillBox(g, cx - 2, 32, drumZ - 2, cx + 2, 34, drumZ + 2, 'ashlar', PAL.carvedStone);
  }
}

function addChamferedColumn(g, cx, cz, y0, y1, halfW, isMain) {
  const baseHex = isMain ? PAL.lacquerRed : PAL.cedarMid;
  const fluteHex = isMain ? PAL.lacquerBright : PAL.cedarWarm;
  fillBox(g, cx - halfW, y0, cz - (halfW - 1), cx + halfW, y1, cz + (halfW - 1), 'timber', baseHex);
  fillBox(g, cx - (halfW - 1), y0, cz - halfW, cx + (halfW - 1), y1, cz + halfW, 'timber', baseHex);
  fillBox(g, cx - 1, y0 + 2, cz - halfW, cx + 1, y1 - 2, cz + halfW, 'timber', fluteHex);
  fillBox(g, cx - halfW, y0 + 2, cz - 1, cx + halfW, y1 - 2, cz + 1, 'timber', fluteHex);

  // Forged iron column hoops with bronze rivet studs
  const bands = isMain ? [24, 44, 63, 82, 97] : [22, 44, 65];
  for (const by of bands) {
    if (by < y0 + 1 || by > y1 - 3) continue;
    fillBox(g, cx - halfW - 1, by, cz - halfW, cx + halfW + 1, by + 2, cz + halfW, 'metal', PAL.iron, MAT_METAL);
    fillBox(g, cx - halfW, by, cz - halfW - 1, cx + halfW, by + 2, cz + halfW + 1, 'metal', PAL.iron, MAT_METAL);
    fillBox(g, cx - halfW - 1, by + 1, cz, cx - halfW - 1, by + 1, cz, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, cx + halfW + 1, by + 1, cz, cx + halfW + 1, by + 1, cz, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, cx, by + 1, cz - halfW - 1, cx, by + 1, cz - halfW - 1, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, cx, by + 1, cz + halfW + 1, cx, by + 1, cz + halfW + 1, 'metal', PAL.bronzeBright, MAT_METAL);
  }
}

function addDiagonalBraceStrut(g, cx, cz, sideZ, yTop, zFoot) {
  // Grounded damp stone shoe
  fillBox(g, cx - 4, 6, zFoot - 4, cx + 4, 8, zFoot + 4, 'ashlar', PAL.plinthDamp);
  fillBox(g, cx - 4, 9, zFoot - 4, cx + 4, 11, zFoot + 4, 'ashlar', PAL.plinthDark);
  fillBox(g, cx - 3, 12, zFoot - 3, cx + 3, 15, zFoot + 3, 'ashlar', PAL.carvedLight);

  const yStart = 14;
  const zEnd = cz + sideZ * 4;
  const steps = yTop - yStart;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const y = yStart + i;
    const z = Math.round(zFoot + (zEnd - zFoot) * t);
    fillBox(g, cx - 2, y, z - 2, cx + 2, y, z + 2, 'timber', PAL.cedarDark);
    if (i % 15 === 6) {
      fillBox(g, cx - 3, y, z - 3, cx + 3, y + 1, z + 3, 'metal', PAL.iron, MAT_METAL);
    }
  }
  // Horizontal mortise tie-bar halfway up with exposed endgrain tenon & bronze strap
  const midY = Math.round((yStart + yTop) * 0.52);
  const midZ = Math.round((zFoot + zEnd) * 0.5);
  fillBox(g, cx - 2, midY - 1, Math.min(cz, midZ), cx + 2, midY + 1, Math.max(cz, midZ), 'timber', PAL.cedarWarm);
  fillBox(g, cx - 2, midY - 1, midZ + sideZ * 2, cx + 2, midY + 1, midZ + sideZ * 3, 'endgrain', PAL.cedarEndgrain);
  fillBox(g, cx - 3, midY, midZ - 1, cx + 3, midY + 1, midZ + 1, 'metal', PAL.bronze, MAT_METAL);
}

// Carved diagonal wooden knee-bracket (queti) tucked cleanly beneath tie-beam corners
function addQuetiBracket(g, colX, dirX, beamBottomY, cz, span, drop) {
  const fFront = wallFrame(g, 'front', cz + 2);
  const fRear = wallFrame(g, 'rear', cz - 2);
  const goldPaint = getPainter('timber', PAL.beamGold);
  const ochrePaint = getPainter('timber', PAL.beamOchre);
  const darkPaint = getPainter('timber', PAL.cedarDark);
  for (let step = 0; step < 4; step += 1) {
    const w = Math.max(2, Math.round(span * (1 - step * 0.22)));
    const yTop = beamBottomY - 1 - step * Math.max(2, Math.round(drop / 4));
    const yBot = Math.max(beamBottomY - drop, yTop - 2);
    const u0 = dirX > 0 ? colX + 5 : colX - 5 - w;
    const u1 = dirX > 0 ? colX + 5 + w : colX - 5;
    fillBox(g, u0, yBot, cz - 2, u1, yTop, cz + 2, 'timber', step % 2 === 0 ? PAL.cedarDark : PAL.beamOchre);
    fFront(u0, yBot, 1, u1, yTop, 1, step === 0 ? goldPaint : step % 2 === 0 ? darkPaint : ochrePaint);
    fRear(u0, yBot, 1, u1, yTop, 1, step === 0 ? goldPaint : step % 2 === 0 ? darkPaint : ochrePaint);
  }
}

function addDougongCluster(g, cx, cz, baseY, tiers) {
  for (let t = 0; t < tiers; t += 1) {
    const y0 = baseY + t * 4;
    const y1 = y0 + 3;
    const spreadX = 4 + t * 3;
    const spreadZ = 5 + t * 3;
    const armHex = t % 2 === 0 ? PAL.cedarDark : PAL.lacquerRed;
    fillBox(g, cx - spreadX, y0, cz - 2, cx + spreadX, y1, cz + 2, 'timber', armHex);
    fillBox(g, cx - 2, y0, cz - spreadZ, cx + 2, y1, cz + spreadZ, 'timber', armHex);
    for (const sx of [-1, 1]) {
      fillBox(g, cx + sx * spreadX - 1, y0 + 1, cz - 2, cx + sx * spreadX + 1, y1 + 1, cz + 2, 'timber', PAL.beamOchre);
      fillBox(g, cx + sx * (spreadX + 1), y0 + 1, cz - 1, cx + sx * (spreadX + 1), y1, cz + 1, 'endgrain', PAL.cedarEndgrain);
    }
    for (const sz of [-1, 1]) {
      fillBox(g, cx - 2, y0 + 1, cz + sz * spreadZ - 1, cx + 2, y1 + 1, cz + sz * spreadZ + 1, 'timber', PAL.beamGold);
      fillBox(g, cx - 1, y0 + 1, cz + sz * (spreadZ + 1), cx + 1, y1, cz + sz * (spreadZ + 1), 'endgrain', PAL.cedarEndgrain);
    }
  }
}

function addTieredUpturnedRoof(g, { x0, x1, z0, z1, baseY, rise, ridgeHalfX, addCrownFinials = false }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const halfW = (x1 - x0) * 0.5;
  const halfD = (z1 - z0) * 0.5;

  // Coffered timber eave purlins & underside rafters with exposed endgrain rafter tails
  fillBox(g, x0 + 4, baseY - 3, z0 + 4, x1 - 4, baseY, z1 - 4, 'timber', PAL.cedarDark);
  for (let rx = x0 + 4; rx <= x1 - 4; rx += 5) {
    fillBox(g, rx, baseY - 3, z0 + 1, rx + 1, baseY - 1, z1 - 1, 'timber', PAL.cedarWarm);
    fillBox(g, rx, baseY - 3, z0, rx + 1, baseY - 1, z0, 'endgrain', PAL.cedarEndgrain);
    fillBox(g, rx, baseY - 3, z1, rx + 1, baseY - 1, z1, 'endgrain', PAL.cedarEndgrain);
  }

  const tileMidFn = getPainter('tile', PAL.tileMid);
  const tileDarkFn = getPainter('tile', PAL.tileDark);
  const tileRidgeFn = getPainter('tile', PAL.tileRidge);
  const eaveGreenFn = getPainter('glaze', PAL.eaveGlaze);

  for (let z = z0; z <= z1; z += 1) {
    const vz = Math.abs(z - cz) / Math.max(1, halfD);
    for (let x = x0; x <= x1; x += 1) {
      const dx = Math.abs(x - cx);
      const vx = Math.max(0, (dx - ridgeHalfX) / Math.max(1, halfW - ridgeHalfX));
      const t = Math.max(vx, vz);
      const concave = Math.pow(Math.max(0, 1 - t), 1.35);
      const cornerFactor = Math.pow(Math.min(1, vx * 1.15), 2.1) * Math.pow(Math.min(1, vz * 1.15), 2.1);
      const eaveKick = Math.round(cornerFactor * 5.8 + Math.pow(t, 4) * 1.5);
      const topY = baseY + Math.round(rise * concave) + eaveKick;
      const isRib = (x - x0) % 5 === 0;
      const isEdge = x <= x0 + 2 || x >= x1 - 2 || z <= z0 + 2 || z >= z1 - 2;
      const isHip = Math.abs(vx - vz) < 0.09 && t > 0.18;

      const fn = isEdge ? eaveGreenFn : isHip ? tileRidgeFn : isRib ? tileDarkFn : tileMidFn;
      const yTop = topY + (isRib || isHip ? 1 : 0);
      const yBot = Math.max(baseY - 1, topY - 2);
      for (let y = yBot; y <= yTop; y += 1) {
        g.set(x, y, z, fn(x & ~1, y & ~1, z & ~1), MAT_SOLID);
      }
    }
  }

  // Main horizontal ridge beam with carved stone crest & gilded medallions
  const ridgeY = baseY + rise;
  const rx0 = Math.round(cx - ridgeHalfX);
  const rx1 = Math.round(cx + ridgeHalfX);
  fillBox(g, rx0, ridgeY, cz - 2, rx1, ridgeY + 3, cz + 2, 'tile', PAL.tileRidge);
  fillBox(g, rx0 + 1, ridgeY + 4, cz - 1, rx1 - 1, ridgeY + 4, cz + 1, 'ashlar', PAL.carvedLight);
  for (let bx = rx0 + 4; bx <= rx1 - 4; bx += 6) {
    fillBox(g, bx, ridgeY + 1, cz - 2, bx + 1, ridgeY + 3, cz + 2, 'metal', PAL.eaveGold, MAT_METAL);
  }

  // Corner upturned dragon-scroll eave finials
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ex = sx < 0 ? x0 : x1;
      const ez = sz < 0 ? z0 : z1;
      fillBox(g, ex - 1, baseY + 5, ez - 1, ex + 1, baseY + 9, ez + 1, 'metal', PAL.eaveGold, MAT_METAL);
      fillBox(g, ex, baseY + 10, ez, ex, baseY + 12, ez, 'metal', PAL.bronzeBright, MAT_METAL);
    }
  }

  if (addCrownFinials) {
    // Twin chiwen ridge-end finials
    for (const fx of [rx0, rx1]) {
      fillBox(g, fx - 2, ridgeY + 3, cz - 2, fx + 2, ridgeY + 8, cz + 2, 'metal', PAL.eaveGold, MAT_METAL);
      fillBox(g, fx - 1, ridgeY + 9, cz - 1, fx + 1, ridgeY + 11, cz + 1, 'metal', PAL.bronzeBright, MAT_METAL);
    }
    // Central flaming pearl crest (peaks at y = 145 -> 146 * 0.0625 = 9.125m)
    fillBox(g, Math.round(cx) - 4, ridgeY + 4, cz - 2, Math.round(cx) + 4, ridgeY + 7, cz + 2, 'metal', PAL.eaveGold, MAT_METAL);
    fillBox(g, Math.round(cx) - 2, ridgeY + 8, cz - 1, Math.round(cx) + 2, ridgeY + 10, cz + 1, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, Math.round(cx) - 1, ridgeY + 11, cz - 1, Math.round(cx) + 1, ridgeY + 13, cz + 1, 'metal', PAL.bronzeBright, MAT_METAL);
  }
}

function addWaymarkerStele(g, cx, cz) {
  fillBox(g, cx - 6, 6, cz - 5, cx + 6, 8, cz + 5, 'ashlar', PAL.plinthDamp);
  fillBox(g, cx - 6, 9, cz - 5, cx + 6, 10, cz + 5, 'ashlar', PAL.plinthDark);
  fillBox(g, cx - 5, 11, cz - 4, cx + 5, 14, cz + 4, 'ashlar', PAL.carvedLight);
  fillBox(g, cx - 4, 15, cz - 3, cx + 4, 41, cz + 3, 'ashlar', PAL.plinthStone);
  // Inscribed road-distance plaques on front & rear faces
  fillBox(g, cx - 3, 19, cz + 3, cx + 3, 37, cz + 3, 'timber', PAL.plaqueBlack);
  fillBox(g, cx - 3, 19, cz - 3, cx + 3, 37, cz - 3, 'timber', PAL.plaqueBlack);
  for (let gy = 22; gy <= 34; gy += 4) {
    fillBox(g, cx - 1, gy, cz + 3, cx + 1, gy + 1, cz + 3, 'metal', PAL.plaqueGold, MAT_METAL);
    fillBox(g, cx - 1, gy, cz - 3, cx + 1, gy + 1, cz - 3, 'metal', PAL.plaqueGold, MAT_METAL);
  }
  // Carved hipped stone cap & bronze finial
  fillBox(g, cx - 6, 42, cz - 5, cx + 6, 44, cz + 5, 'tile', PAL.tileDark);
  fillBox(g, cx - 5, 45, cz - 4, cx + 5, 46, cz + 4, 'ashlar', PAL.carvedLight);
  fillBox(g, cx - 3, 47, cz - 3, cx + 3, 49, cz + 3, 'tile', PAL.tileRidge);
  fillBox(g, cx - 1, 50, cz - 1, cx + 1, 51, cz + 1, 'metal', PAL.bronze, MAT_METAL);
}

function addStoneLanternPier(g, cx, cz, glassSpecs) {
  fillBox(g, cx - 6, 6, cz - 6, cx + 6, 8, cz + 6, 'ashlar', PAL.plinthDamp);
  fillBox(g, cx - 6, 9, cz - 6, cx + 6, 10, cz + 6, 'ashlar', PAL.plinthDark);
  fillBox(g, cx - 5, 11, cz - 5, cx + 5, 14, cz + 5, 'ashlar', PAL.carvedStone);
  fillBox(g, cx - 4, 15, cz - 4, cx + 4, 31, cz + 4, 'ashlar', PAL.plinthStone);
  fillBox(g, cx - 5, 22, cz - 5, cx + 5, 23, cz + 5, 'ashlar', PAL.carvedLight);
  // Flared stone tray
  fillBox(g, cx - 6, 32, cz - 6, cx + 6, 35, cz + 6, 'ashlar', PAL.carvedLight);
  // Glowing lantern firebox (emissive_glow core) + forged iron corner mullions
  fillBox(g, cx - 2, 36, cz - 2, cx + 2, 41, cz + 2, 'metal', PAL.lanternGlow, MAT_GLOW);
  for (const dx of [-4, 4]) {
    for (const dz of [-4, 4]) {
      fillBox(g, cx + dx, 36, cz + dz, cx + dx, 42, cz + dz, 'metal', PAL.iron, MAT_METAL);
    }
  }
  // Pagoda stone cap & bronze finial
  fillBox(g, cx - 6, 43, cz - 6, cx + 6, 45, cz + 6, 'tile', PAL.tileDark);
  fillBox(g, cx - 5, 46, cz - 5, cx + 5, 47, cz + 5, 'tile', PAL.tileMid);
  fillBox(g, cx - 3, 48, cz - 3, cx + 3, 50, cz + 3, 'ashlar', PAL.carvedLight);
  fillBox(g, cx - 1, 51, cz - 1, cx + 1, 54, cz + 1, 'metal', PAL.bronzeBright, MAT_METAL);

  // 4 glazed firebox panes around the stone lantern pier
  glassSpecs.push(
    { cellX: cx + 0.5, cellY: 39.0, cellZ: cz + 4.2, rot: [0, 0, 0], wCells: 6.4, hCells: 6.4, tint: PAL.glassTint },
    { cellX: cx + 0.5, cellY: 39.0, cellZ: cz - 3.2, rot: [0, 0, 0], wCells: 6.4, hCells: 6.4, tint: PAL.glassTint },
    { cellX: cx + 4.2, cellY: 39.0, cellZ: cz + 0.5, rot: [0, Math.PI * 0.5, 0], wCells: 6.4, hCells: 6.4, tint: PAL.glassTint },
    { cellX: cx - 3.2, cellY: 39.0, cellZ: cz + 0.5, rot: [0, Math.PI * 0.5, 0], wCells: 6.4, hCells: 6.4, tint: PAL.glassTint }
  );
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
  // 1. GROUNDED THREE-WAY CROSSROAD FLAGSTONE PLAZA (y = 0..5)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 2, EXT_Z1, 'ashlar', PAL.plazaBase);
  fillBox(g, EXT_X0 + 1, 3, EXT_Z0 + 1, EXT_X1 - 1, PLAZA_TOP, EXT_Z1 - 1, 'ashlar', PAL.plazaLight);

  // Darker stone carriage wheel ruts running N-S through main archway + E-W crossroad spurs
  for (const rx of [84, 110]) {
    fillBox(g, rx - 1, PLAZA_TOP, EXT_Z0 + 1, rx + 1, PLAZA_TOP, EXT_Z1 - 1, 'ashlar', PAL.plazaRut);
  }
  fillBox(g, EXT_X0 + 1, PLAZA_TOP, MID_Z - 4, EXT_X1 - 1, PLAZA_TOP, MID_Z + 4, 'ashlar', PAL.plazaRut);

  // Inlaid carved compass medallion at exact center of crossroad plaza
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 10.5) {
        const isRing = d >= 8.6 || d <= 3.0;
        const isAxis = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        const hex = isRing ? PAL.carvedLight : isAxis ? PAL.plinthDark : PAL.carvedStone;
        g.set(MID_X + dx, PLAZA_TOP, MID_Z + dz, getPainter('ashlar', hex)(MID_X + dx, PLAZA_TOP, MID_Z + dz), MAT_SOLID);
      }
    }
  }

  // Low perimeter stone curb wings flanking the East & West plaza edges
  for (const [cx0, cx1] of [
    [EXT_X0 + 1, 49],
    [146, EXT_X1 - 1],
  ]) {
    fillBox(g, cx0, 6, EXT_Z0 + 1, cx1, 9, EXT_Z0 + 4, 'ashlar', PAL.plinthStone);
    fillBox(g, cx0, 6, EXT_Z1 - 4, cx1, 9, EXT_Z1 - 1, 'ashlar', PAL.plinthStone);
    for (const bx of [cx0 + 2, cx1 - 2]) {
      fillBox(g, bx - 1, 6, EXT_Z0 + 1, bx + 1, 14, EXT_Z0 + 4, 'ashlar', PAL.carvedLight);
      fillBox(g, bx - 1, 6, EXT_Z1 - 4, bx + 1, 14, EXT_Z1 - 1, 'ashlar', PAL.carvedLight);
    }
  }

  // -------------------------------------------------------------------------
  // 2. TWIN MAIN COLUMNS, DRUM BUTTRESSES, BRACE STRUTS & SIDE WING POSTS
  // -------------------------------------------------------------------------
  for (const cx of [COL_W_X, COL_E_X]) {
    addDrumStonePedestal(g, cx, MID_Z);
    addChamferedColumn(g, cx, MID_Z, 21, PLATE_Y, 5, true);
    addDiagonalBraceStrut(g, cx, MID_Z, 1, 72, MID_Z + 28);
    addDiagonalBraceStrut(g, cx, MID_Z, -1, 72, MID_Z - 28);
  }

  // Flanking secondary cedar wing posts (x = 23 & x = 171) with steppedPier stone plinths
  const wingStone = getPainter('ashlar', PAL.plinthStone);
  const wingTrim = getPainter('ashlar', PAL.carvedLight);
  const fWingFront = wallFrame(g, 'front', MID_Z + 5);
  const fWingRear = wallFrame(g, 'rear', MID_Z - 5);
  for (const wx of [WING_W_X, WING_E_X]) {
    fillBox(g, wx - 6, 6, MID_Z - 8, wx + 6, 8, MID_Z + 8, 'ashlar', PAL.plinthDamp);
    fillBox(g, wx - 6, 9, MID_Z - 7, wx + 6, 10, MID_Z + 7, 'ashlar', PAL.plinthDark);
    fillBox(g, wx - 5, 11, MID_Z - 6, wx + 5, 17, MID_Z + 6, 'ashlar', PAL.carvedLight);
    steppedPier(fWingFront, { center: wx, base: 6, spring: 20, half: 3, stone: wingStone, trim: wingTrim });
    steppedPier(fWingRear, { center: wx, base: 6, spring: 20, half: 3, stone: wingStone, trim: wingTrim });
    addChamferedColumn(g, wx, MID_Z, 18, 82, 4, false);
  }

  // -------------------------------------------------------------------------
  // 3. CARVED LINTELS, QUETI BRACKETS, ARCH RINGS, PLAQUE & DOUGONG CORBELS
  // -------------------------------------------------------------------------
  // Main bay lower tie-beam (y = 69..74) & upper architrave (y = 88..94)
  fillBox(g, COL_W_X - 5, TIE_Y, MID_Z - 4, COL_E_X + 5, TIE_Y + 5, MID_Z + 4, 'timber', PAL.cedarDark);
  fillBox(g, COL_W_X - 4, TIE_Y + 1, MID_Z - 5, COL_E_X + 4, TIE_Y + 4, MID_Z + 5, 'timber', PAL.beamOchre);
  fillBox(g, COL_W_X - 6, TIE_Y + 1, MID_Z - 2, COL_W_X - 6, TIE_Y + 4, MID_Z + 2, 'endgrain', PAL.cedarEndgrain);
  fillBox(g, COL_E_X + 6, TIE_Y + 1, MID_Z - 2, COL_E_X + 6, TIE_Y + 4, MID_Z + 2, 'endgrain', PAL.cedarEndgrain);

  fillBox(g, COL_W_X - 8, 88, MID_Z - 5, COL_E_X + 8, 94, MID_Z + 5, 'timber', PAL.lacquerRed);
  fillBox(g, COL_W_X - 6, 89, MID_Z - 6, COL_E_X + 6, 93, MID_Z + 6, 'timber', PAL.beamGold);

  // Carved queti knee-brackets tucked under main tie-beam ends (leaving center passage wide open)
  addQuetiBracket(g, COL_W_X, 1, TIE_Y, MID_Z, 10, 10);
  addQuetiBracket(g, COL_E_X, -1, TIE_Y, MID_Z, 10, 10);

  // Pierced gilded fretwork transom between tie-beam and architrave (y = 75..87)
  for (let fx = COL_W_X + 8; fx <= COL_E_X - 8; fx += 6) {
    fillBox(g, fx, TIE_Y + 6, MID_Z - 1, fx + 1, 87, MID_Z + 1, 'timber', PAL.beamOchre);
  }
  fillBox(g, COL_W_X + 6, 80, MID_Z - 2, COL_E_X - 6, 82, MID_Z + 2, 'timber', PAL.beamGold);

  // ArchitecturalRelief archRing timber archivolts on front & rear faces of central transom and side bays
  const archBeamPaint = getPainter('timber', PAL.beamOchre);
  const archJointPaint = getPainter('timber', PAL.cedarDark);
  const archKeyPaint = getPainter('metal', PAL.beamGold);
  const fBeamFront = wallFrame(g, 'front', MID_Z + 2);
  const fBeamRear = wallFrame(g, 'rear', MID_Z - 2);
  // Central gilded crest arch framing the upper transom
  archRing(fBeamFront, {
    center: MID_X,
    spring: 74,
    radius: 15,
    thickness: 2,
    depth: 2,
    stone: archBeamPaint,
    joint: archJointPaint,
    key: archKeyPaint,
  });
  archRing(fBeamRear, {
    center: MID_X,
    spring: 74,
    radius: 15,
    thickness: 2,
    depth: 2,
    stone: archBeamPaint,
    joint: archJointPaint,
    key: archKeyPaint,
  });

  // Framed double-sided black-lacquer & gold-inscribed central crossroad plaque (x = 80..114, y = 75..92)
  fillBox(g, MID_X - 17, 75, MID_Z - 5, MID_X + 17, 92, MID_Z + 5, 'timber', PAL.beamGold);
  fillBox(g, MID_X - 14, 78, MID_Z - 6, MID_X + 14, 89, MID_Z + 6, 'timber', PAL.plaqueBlack);
  // Stylized gold calligraphy strokes on both front (+Z) and rear (-Z) plaque faces
  for (const gx of [MID_X - 10, MID_X - 4, MID_X + 3, MID_X + 9]) {
    fillBox(g, gx, 80, MID_Z + 6, gx + 1, 87, MID_Z + 6, 'metal', PAL.plaqueGold, MAT_METAL);
    fillBox(g, gx, 80, MID_Z - 6, gx + 1, 87, MID_Z - 6, 'metal', PAL.plaqueGold, MAT_METAL);
    fillBox(g, gx - 1, 83, MID_Z + 6, gx + 2, 84, MID_Z + 6, 'metal', PAL.plaqueGold, MAT_METAL);
    fillBox(g, gx - 1, 83, MID_Z - 6, gx + 2, 84, MID_Z - 6, 'metal', PAL.plaqueGold, MAT_METAL);
  }

  // Iron hanging brackets under main tie-beam for twin swaying red-silk lanterns (x = 72 & x = 123)
  for (const lx of [72, 123]) {
    fillBox(g, lx - 1, TIE_Y - 3, MID_Z - 1, lx + 1, TIE_Y, MID_Z + 1, 'metal', PAL.iron, MAT_METAL);
  }

  // Side bay tie-beams, queti brackets, archRing spandrels & fretwork (West x = 23..59, East x = 135..171, y = 60..76)
  for (const [bx0, bx1] of [
    [WING_W_X, COL_W_X],
    [COL_E_X, WING_E_X],
  ]) {
    const midBay = Math.round((bx0 + bx1) * 0.5);
    fillBox(g, bx0 - 3, 60, MID_Z - 4, bx1 + 3, 64, MID_Z + 4, 'timber', PAL.cedarDark);
    fillBox(g, bx0 - 3, 72, MID_Z - 4, bx1 + 3, 76, MID_Z + 4, 'timber', PAL.lacquerRed);
    fillBox(g, bx0, 67, MID_Z - 1, bx1, 68, MID_Z + 1, 'timber', PAL.beamOchre);
    for (let sx = bx0 + 6; sx <= bx1 - 6; sx += 6) {
      fillBox(g, sx, 65, MID_Z - 1, sx + 1, 71, MID_Z + 1, 'timber', PAL.cedarWarm);
    }
    // Side-bay decorative archRing (open underneath at y = 62)
    archRing(fBeamFront, {
      center: midBay,
      spring: 62,
      radius: 9,
      thickness: 2,
      depth: 2,
      stone: archBeamPaint,
      joint: archJointPaint,
      key: archKeyPaint,
    });
    archRing(fBeamRear, {
      center: midBay,
      spring: 62,
      radius: 9,
      thickness: 2,
      depth: 2,
      stone: archBeamPaint,
      joint: archJointPaint,
      key: archKeyPaint,
    });
  }
  addQuetiBracket(g, WING_W_X, 1, 60, MID_Z, 7, 7);
  addQuetiBracket(g, WING_E_X, -1, 60, MID_Z, 7, 7);

  // Iron bracket under West side-bay beam for hanging directional signboard (x = 41)
  fillBox(g, 40, 58, MID_Z - 1, 42, 60, MID_Z + 1, 'metal', PAL.iron, MAT_METAL);

  // Dougong corbel bracket clusters beneath main & wing roofs
  for (const dx of [COL_W_X, MID_X - 18, MID_X, MID_X + 18, COL_E_X]) {
    addDougongCluster(g, dx, MID_Z, 95, 3);
  }
  for (const wx of [WING_W_X, 41, 153, WING_E_X]) {
    addDougongCluster(g, wx, MID_Z, 77, 2);
  }

  // -------------------------------------------------------------------------
  // 4. TIERED SWEEPING CONCAVE CLAY-TILE ROOFS (Main Crown + Flanking Wings)
  // -------------------------------------------------------------------------
  // Main central archway roof (x = 46..148, z = 43..79, y = 107..145)
  addTieredUpturnedRoof(g, {
    x0: 46,
    x1: 148,
    z0: 43,
    z1: 79,
    baseY: 107,
    rise: 25,
    ridgeHalfX: 36,
    addCrownFinials: true,
  });
  // West & East lower side-bay roofs (y = 85..104)
  addTieredUpturnedRoof(g, {
    x0: 10,
    x1: 56,
    z0: 47,
    z1: 75,
    baseY: 85,
    rise: 16,
    ridgeHalfX: 13,
    addCrownFinials: false,
  });
  addTieredUpturnedRoof(g, {
    x0: 138,
    x1: 184,
    z0: 47,
    z1: 75,
    baseY: 85,
    rise: 16,
    ridgeHalfX: 13,
    addCrownFinials: false,
  });

  // -------------------------------------------------------------------------
  // 5. CROSSROAD LANDMARKS: WEST WAYMARKER STELE, EAST LANTERN PIER & CHEST
  // -------------------------------------------------------------------------
  addWaymarkerStele(g, 33, 92);
  addStoneLanternPier(g, 161, 92, glassSpecs);

  // Rear-East courier pouch chest resting on plaza (storage socket)
  fillBox(g, 143, 6, 30, 159, 15, 41, 'timber', PAL.cedarDark);
  fillBox(g, 142, 15, 29, 160, 17, 42, 'timber', PAL.cedarWarm);
  fillBox(g, 149, 10, 29, 153, 13, 29, 'metal', PAL.bronzeBright, MAT_METAL);

  // Horizontal timber banner crossbars projecting on front/rear of wing columns for clothParts
  for (const wx of [WING_W_X, WING_E_X]) {
    fillBox(g, wx - 5, 56, MID_Z + 5, wx + 5, 58, MID_Z + 8, 'timber', PAL.cedarDark);
    fillBox(g, wx - 5, 56, MID_Z - 8, wx + 5, 58, MID_Z - 5, 'timber', PAL.cedarDark);
    fillBox(g, wx - 6, 56, MID_Z + 6, wx - 6, 58, MID_Z + 7, 'endgrain', PAL.cedarEndgrain);
    fillBox(g, wx + 6, 56, MID_Z + 6, wx + 6, 58, MID_Z + 7, 'endgrain', PAL.cedarEndgrain);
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
      position: [map.toX(WING_W_X + 0.5), map.toY(56), map.toZ(MID_Z + 7.0)],
      rotation: [0, 0, 0],
      size: [+(9 * VS).toFixed(4), +(28 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerCrimson,
    },
    {
      id: 'east_front_road_banner',
      position: [map.toX(WING_E_X + 0.5), map.toY(56), map.toZ(MID_Z + 7.0)],
      rotation: [0, 0, 0],
      size: [+(9 * VS).toFixed(4), +(28 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerCrimson,
    },
    {
      id: 'west_rear_waystation_pennant',
      position: [map.toX(WING_W_X + 0.5), map.toY(56), map.toZ(MID_Z - 6.0)],
      rotation: [0, 0, 0],
      size: [+(9 * VS).toFixed(4), +(28 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerIndigo,
    },
    {
      id: 'east_rear_waystation_pennant',
      position: [map.toX(WING_E_X + 0.5), map.toY(56), map.toZ(MID_Z - 6.0)],
      rotation: [0, 0, 0],
      size: [+(9 * VS).toFixed(4), +(28 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerIndigo,
    },
  ];

  // Build reusable red-silk hanging crossroad lantern submesh (scaled 1.28x, top pivot at y = 17)
  const buildLanternGrid = () => {
    const gL = new VoxelCraftGrid(13, 20, 13, { voxelSizeMeters: VS });
    // Iron chain & suspension ring (y = 13..17)
    fillBox(gL, 5, 13, 5, 7, 17, 7, 'metal', PAL.iron, MAT_METAL);
    // Upper flared bronze canopy cap (y = 11..12)
    fillBox(gL, 3, 11, 3, 9, 12, 9, 'metal', PAL.bronzeBright, MAT_METAL);
    // Glowing warm-amber inner core wrapped in crimson silk cage ribs
    fillBox(gL, 4, 5, 4, 8, 10, 8, 'metal', PAL.lanternGlow, MAT_GLOW);
    for (const rx of [3, 9]) {
      for (const rz of [3, 9]) {
        fillBox(gL, rx, 5, rz, rx, 10, rz, 'silk', PAL.lanternSilk);
      }
    }
    fillBox(gL, 3, 7, 3, 9, 8, 9, 'silk', PAL.lanternSilk);
    // Lower bronze collar & hanging crimson tassel (y = 1..4)
    fillBox(gL, 4, 4, 4, 8, 4, 8, 'metal', PAL.bronze, MAT_METAL);
    fillBox(gL, 5, 1, 5, 7, 3, 7, 'silk', PAL.lanternSilk);
    return gL;
  };

  // Hanging carved directional wooden signboard submesh (scaled 1.28x, top pivot at y = 13)
  const gSign = new VoxelCraftGrid(26, 15, 8, { voxelSizeMeters: VS });
  // Twin iron suspension chains (y = 10..13)
  fillBox(gSign, 6, 10, 3, 7, 13, 4, 'metal', PAL.iron, MAT_METAL);
  fillBox(gSign, 18, 10, 3, 19, 13, 4, 'metal', PAL.iron, MAT_METAL);
  // Carved dark oak double-sided directional board with pointed arrow tip (y = 2..9)
  fillBox(gSign, 2, 2, 3, 20, 9, 4, 'timber', PAL.cedarDark);
  fillBox(gSign, 21, 3, 3, 23, 8, 4, 'timber', PAL.cedarDark);
  fillBox(gSign, 24, 5, 3, 25, 6, 4, 'metal', PAL.beamGold, MAT_METAL);
  // Gold-inscribed border & directional characters on both faces
  fillBox(gSign, 4, 4, 2, 19, 7, 2, 'timber', PAL.plaqueBlack);
  fillBox(gSign, 4, 4, 5, 19, 7, 5, 'timber', PAL.plaqueBlack);
  for (const sx of [6, 10, 14, 17]) {
    fillBox(gSign, sx, 5, 2, sx + 1, 6, 2, 'metal', PAL.plaqueGold, MAT_METAL);
    fillBox(gSign, sx, 5, 5, sx + 1, 6, 5, 'metal', PAL.plaqueGold, MAT_METAL);
  }

  const westLanternPos = [map.toX(72.5), map.toY(TIE_Y - 1), map.toZ(MID_Z + 0.5)];
  const eastLanternPos = [map.toX(123.5), map.toY(TIE_Y - 1), map.toZ(MID_Z + 0.5)];
  const signPos = [map.toX(41.5), map.toY(59), map.toZ(MID_Z + 0.5)];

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
  const westLanternNode = buildKineticChild('arch_west_lantern', buildLanternGrid(), 0, 16.0, 0, westLanternPos, lodLevel);
  const eastLanternNode = buildKineticChild('arch_east_lantern', buildLanternGrid(), 0, 16.0, 0, eastLanternPos, lodLevel);
  const signNode = buildKineticChild('arch_fork_signboard', gSign, 0, 11.0, 0, signPos, lodLevel);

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.75,9.125,6.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.7,"hz":2.75,"floorY":0,"ceiling":7.7562}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
