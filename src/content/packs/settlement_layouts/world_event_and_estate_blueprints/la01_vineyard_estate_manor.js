/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_vineyard_estate_manor.js
 * Unified Single Gold Version (Batch L2-Arch #37) — Vineyard Estate Manor:
 * `c9_blp_vineyard_estate_manor` (葡萄园庄园主宅 / Vineyard Estate Manor).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `foliage`, `silk`, `fabric`, `iron`,
 *   `forged_metal`, `brass`, `emissive_lamp`, plus `bark` -> `timber` for gnarled vine stems).
 * - Orthogonal face-tangent ashlar wainscot/plinth, warm lime plaster, oak half-timbering, slate
 *   roofing, firebrick hearth chimney (`tile`), and verdant grapevine pergola (`foliage`) tuned
 *   for >= 85% LOD0 retention, <= 5 MB strict Atlas GLB, and true LOD1 downsampling.
 * - Slope-ready solid 0.875m foundation plinth (`GRADE = 14`, `ORIGIN_Y = -0.875m` with
 *   single-shift guard) preserving all 5 iconic estate elevations:
 *   1. East Grapevine Pergola Terrace: 3-tier stepped stone column plinths, heavy oak posts with
 *      4-way diagonal knee-braces, gnarled vine stems, lush vine foliage canopy, hanging purple/ruby
 *      grape clusters, and dry-carved oak screw winepress + dry must-guiding stone trough.
 *   2. Rear Hillside Semi-Subterranean Cellar Portal & Dual Wagon Ruts: stepped stone buttress
 *      piers + radial `archRing` housing recessed iron-strapped double oak doors, high iron cellar
 *      ventilation grilles, eave gutter + downspout into a strictly DRY stone catch-basin, and
 *      dual depressed basalt wagon wheel ruts.
 *   3. Separated Master Portico & East-Front Barrel-Rolling Stone Ramp: 2-column cut-stone front
 *      portico with pedestrian steps & estate lantern, separated from the east-front inclined stone
 *      barrel ramp with raised curbs & oak anti-slip transverse ribs.
 *   4. West Gable Elevation: protruding battered stone hearth & red-brick chimney buttress piercing
 *      the ridge, 1F window + herb planter box (strictly below sill), 2F sun-hood casement, 2F
 *      cantilevered oriel bay window, corbelled oak joist belt course, and gable vergeboards.
 *   5. Walkable 2-Story Estate Interior with Even-Aligned 27-Step L-Shaped Oak Staircase (`rise=2,
 *      run=4`), dining hall, winery barrel cellar, and patrician 2F bedroom suite.
 * - Zero occluded glass across all 14 windows/oriel/dormers (`+0.5 + sign * d` offset), zero
 *   floating/dropped/shifted/declipped cloth across 4 solid-pier burgundy/gold estate banners
 *   (`<= 0xf0` RGB channels), and zero static water voxels.
 * - Reconciled 6-socket / 6-port union (`la01 + p4b`), `storageProfile` (`slots: 12`), `roomKit`,
 *   and frozen 10-field `frontageSpec` on all 5 required sites (never attached onto `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_blp_vineyard_estate_manor';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft grain
const GRADE = 14; // 0.875m solid cut-stone foundation skirt -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_SILK = 'silk';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 254;
const DIM_Y = 198;
const DIM_Z = 200;

const PLAN_A = 24;
const PLAN_B = 176;
const PLAN_C = 30;
const PLAN_D = 156;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 100
const TREADS = 27;
const PLATE = 114;
const RISE = 34;
const OVER = 5;
const FLOOR2 = GRADE - 1 + TREADS * 2; // 67 (+3.3125m slab top -> 3.375m upper floor)
const UPPER_M = Number(((TREADS * 2) * VS).toFixed(4)); // 3.375m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center: X = 12..244 (233 vox -> cx = 128.5), Z = 8..184 (177 vox -> cz = 96.5)
const NOM_CX = 128.5;
const NOM_CZ = 96.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const STORY1_M = UPPER_M; // 3.375m
const STORY2_M = r4((PLATE - FLOOR2) * VS); // 2.9375m

const PAL = Object.freeze({
  wallHex: 0xe5dbc7,
  wallShade: 0xd0c5af,
  plinthHex: 0x56514b,
  plinthDark: 0x45403b,
  rutStone: 0x3c3834,
  wainscotHex: 0x787065,
  wainscotDark: 0x676056,
  quoinHex: 0x918778,
  quoinLight: 0xa29889,
  timberHex: 0x4b3322,
  plankHex: 0x8a613d,
  floor1Hex: 0x734e31,
  floor2Hex: 0x7c5536,
  roofHex: 0x3b4a5c,
  roofAlt: 0x2f3c4b,
  shutterHex: 0x2e5747,
  brickHex: 0x864737,
  brickDark: 0x6f392c,
  cobbleA: 0x635d56,
  cobbleB: 0x544f49,
  iron: 0x333942,
  brass: 0xc79a45,
  foliageA: 0x2f5a2c,
  foliageB: 0x457435,
  grapeDark: 0x58183a,
  grapeRuby: 0x7b2450,
  herbBloom: 0xd85d72,
  bannerBurgundy: 0x7b2338, // RGB <= 0xf0
  bannerGold: 0xc89b3c, // RGB <= 0xf0
  windowGlow: 0xffd682,
  hearthGlow: 0xff6826,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 14.5625,
  depthM: 11.0625,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.75,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'cut_stone_master_portico_and_east_barrel_ramp',
      planeCoordM: 5.5313,
      normal: Object.freeze([0, 0, 1]),
      spanM: 14.5625,
      flushFace: false,
      cornerType: 'dressed_stone_quoins',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'semi_subterranean_cellar_arch_and_wagon_ruts',
      planeCoordM: -5.5313,
      normal: Object.freeze([0, 0, -1]),
      spanM: 14.5625,
      flushFace: false,
      cornerType: 'dressed_stone_quoins',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_battered_hearth_chimney_and_oriel_gable',
      planeCoordM: -7.2813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 11.0625,
      flushFace: false,
      cornerType: 'battered_hearth_chimney',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_grapevine_pergola_and_winepress_terrace',
      planeCoordM: 7.2813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 11.0625,
      flushFace: false,
      cornerType: 'vineyard_arbor_terrace',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_master_portico_portal',
      at: Object.freeze([nomX(PLAN_MID), 0, nomZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(30 * VS),
      clearHeightM: r4(45 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_vineyard_estate_manor',
      minX: -7.2813,
      maxX: 7.2813,
      minZ: -5.5313,
      maxZ: 5.5313,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_estate_stone_plinth_with_pergola_and_cellar_apron',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'manor_cut_stone_plinth_and_wainscot',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, 1.0625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'manor_warm_lime_plaster_facades',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([1.0625, nomY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_portico_estate_lantern',
      kind: 'pedestal_lantern',
      at: Object.freeze([nomX(76), nomY(GRADE + 20), nomZ(176)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: nomY(GRADE + 17),
    }),
    Object.freeze({
      id: 'fix_east_loft_hoist_jib',
      kind: 'hoist_beam',
      at: Object.freeze([nomX(PLAN_B + 9), nomY(FLOOR2 + 27), nomZ(67)]),
      normal: Object.freeze([1, 0, 0]),
      clearanceM: nomY(FLOOR2 + 19),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '葡萄园庄园主宅',
  nameEn: 'Vineyard Estate Manor',
  category: 'building',
  isW01: true,
  isHouse: true,
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([12, 8]),
  span: Object.freeze([233, 165, 177]),
  minY: ORIGIN_Y,
  doorW: r4(30 * VS),
  doorH: r4(45 * VS),
  groundOffsetY: 0,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const kineticParts = Object.freeze([]);

function makeSocket(sid, approach, contact, exit, extra = {}) {
  return Object.freeze({
    id: sid,
    ...extra,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  });
}

export const interactionSockets = Object.freeze([
  makeSocket(
    'sock_main_threshold_door',
    [nomX(PLAN_MID), 0, nomZ(180)],
    [nomX(PLAN_MID), 0, nomZ(PLAN_D)],
    [nomX(PLAN_MID), 0, nomZ(180)],
    { kind: 'door' },
  ),
  makeSocket(
    'vineyard_manor_cellar_station',
    [nomX(148), 0, nomZ(110)],
    [nomX(148), 0, nomZ(92)],
    [nomX(148), 0, nomZ(114)],
    { kind: 'station' },
  ),
  makeSocket(
    'sock_primary_work_station',
    [nomX(194), 0, nomZ(82)],
    [nomX(206), 0, nomZ(72)],
    [nomX(194), 0, nomZ(86)],
    { kind: 'station' },
  ),
  makeSocket(
    'sock_service_counter',
    [nomX(96), 0, nomZ(116)],
    [nomX(96), 0, nomZ(104)],
    [nomX(96), 0, nomZ(118)],
    { kind: 'counter' },
  ),
  makeSocket(
    'sock_supply_storage_chest',
    [nomX(144), 0, nomZ(68)],
    [nomX(144), 0, nomZ(56)],
    [nomX(144), 0, nomZ(70)],
    { kind: 'storage' },
  ),
  makeSocket(
    'sock_hearth_lantern_light',
    [nomX(44), nomY(GRADE + 18), nomZ(92)],
    [nomX(30), nomY(GRADE + 18), nomZ(92)],
    [nomX(48), nomY(GRADE + 18), nomZ(92)],
    { kind: 'light' },
  ),
]);

export const furnishingMeta = Object.freeze({
  category: 'vineyard_estate_manor',
  storageProfile: Object.freeze({
    kind: 'cellar_supply_chest',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([nomX(PLAN_MID), 0, nomZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'vineyard_estate_rest',
      kind: 'station',
      domain: 'rest',
      socket: 'vineyard_manor_cellar_station',
      at: Object.freeze([nomX(148), 0, nomZ(92)]),
    }),
    Object.freeze({
      id: 'primary_work_station',
      kind: 'station',
      socket: 'sock_primary_work_station',
      at: Object.freeze([nomX(206), 0, nomZ(72)]),
      domain: 'cooking',
    }),
    Object.freeze({
      id: 'service_counter',
      kind: 'counter',
      socket: 'sock_service_counter',
      at: Object.freeze([nomX(96), 0, nomZ(104)]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      accepts: Object.freeze(['goods', 'supplies']),
      slots: 12,
      at: Object.freeze([nomX(144), 0, nomZ(56)]),
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([nomX(30), nomY(GRADE + 18), nomZ(92)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters (step = 2 / 6x12-8x16 micro-grain)
// =========================================================================

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function makeManorPainters() {
  const wainBrush = paint('ashlar', PAL.wainscotHex);
  const plinthBrush = paint('ashlar', PAL.plinthHex);
  const plasterBrush = paint('plaster', PAL.wallHex);
  const roofBrush = paint('tile', PAL.roofHex);
  const brickBrush = paint('ashlar', PAL.brickHex);

  const makeAshlar = (plane, hexA, hexB, brush, blockW = 18, courseH = 8) => (x, y, z) => {
    const u = plane === 'xy' ? x : plane === 'zy' ? z : x;
    const v = plane === 'xz' ? z : y;
    const cy = Math.floor(v / courseH);
    const shift = (cy & 1) * (blockW >> 1);
    const cx = Math.floor((u + shift) / blockW);
    const base = ((cx + cy) & 1) === 0 ? hexA : hexB;
    const damp = plane !== 'xz' && y <= GRADE + 10 ? 0.91 + 0.09 * Math.max(0, (y - GRADE) / 10) : 1.0;
    const micro = 0.95 + (Math.round(hash3(cx, cy, plane === 'xy' ? 7 : 19) * 3) / 3) * 0.1;
    if ((cx + cy) % 8 === 0) return shadeColorHex(brush(cx * 3, cy * 2, 0), damp * 0.96);
    return shadeColorHex(base, micro * damp);
  };

  const makePlaster = (plane, hexA, hexB, band = 20) => (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const bu = Math.floor(u / band);
    const by = Math.floor(y / band);
    const base = ((bu + by) & 1) === 0 ? hexA : hexB;
    const micro = 0.97 + hash3(bu, by, plane === 'xy' ? 23 : 41) * 0.06;
    if ((bu + by) % 5 === 0) return shadeColorHex(plasterBrush(bu * 3, by * 3, 0), micro);
    return shadeColorHex(base, micro);
  };

  return {
    plinthXY: makeAshlar('xy', PAL.plinthHex, PAL.plinthDark, plinthBrush, 18, 8),
    plinthZY: makeAshlar('zy', PAL.plinthHex, PAL.plinthDark, plinthBrush, 18, 8),
    cobbleXZ: makeAshlar('xz', PAL.cobbleA, PAL.cobbleB, plinthBrush, 12, 12),
    rutStone: (x, y, z) => shadeColorHex(PAL.rutStone, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.09),
    wainscotXY: makeAshlar('xy', PAL.wainscotHex, PAL.wainscotDark, wainBrush, 18, 8),
    wainscotZY: makeAshlar('zy', PAL.wainscotHex, PAL.wainscotDark, wainBrush, 18, 8),
    quoin: (x, y, z) => shadeColorHex(PAL.quoinHex, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.1),
    wallXY: makePlaster('xy', PAL.wallHex, PAL.wallShade, 20),
    wallZY: makePlaster('zy', PAL.wallHex, PAL.wallShade, 20),
    timber: (x, y, z) => shadeColorHex(PAL.timberHex, 0.94 + hash3(x >> 3, y >> 3, z >> 3) * 0.11),
    plank: (x, y, z) => shadeColorHex(PAL.plankHex, 0.94 + hash3(x >> 3, y >> 3, z >> 3) * 0.11),
    floor1: (x, y, z) => {
      const px = Math.floor(x / 8);
      const pz = Math.floor(z / 18);
      const base = ((px + pz) & 1) === 0 ? PAL.floor1Hex : PAL.plankHex;
      return shadeColorHex(base, 0.95 + hash3(px, 0, pz) * 0.09);
    },
    floor2: (x, y, z) => {
      const px = Math.floor(x / 8);
      const pz = Math.floor(z / 18);
      const base = ((px + pz) & 1) === 0 ? PAL.floor2Hex : PAL.plankHex;
      return shadeColorHex(base, 0.95 + hash3(px, 0, pz) * 0.09);
    },
    roof: (x, y, z) => {
      const course = Math.floor(y / 6);
      const col = Math.floor((x - PLAN_A) / 16);
      const base = ((course + col) & 1) === 0 ? PAL.roofHex : PAL.roofAlt;
      if ((course + col) % 7 === 0) return shadeColorHex(roofBrush(col * 2, course * 2, 0), 0.96);
      return shadeColorHex(base, 0.94 + hash3(col, course, 17) * 0.1);
    },
    roofAlt: (x, y, z) => shadeColorHex(PAL.roofAlt, 0.94 + hash3(x >> 3, y >> 2, z >> 3) * 0.1),
    shutter: (x, y, z) => shadeColorHex(PAL.shutterHex, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    brick: (x, y, z) => {
      const cy = Math.floor(y / 6);
      const cx = Math.floor((z + (cy & 1) * 5) / 10);
      const base = ((cx + cy) & 1) === 0 ? PAL.brickHex : PAL.brickDark;
      if ((cx + cy) % 6 === 0) return shadeColorHex(brickBrush(cx * 2, cy * 2, 0), 0.97);
      return shadeColorHex(base, 0.94 + hash3(cx, cy, 37) * 0.11);
    },
    iron: (x, y, z) => shadeColorHex(PAL.iron, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    brass: (x, y, z) => shadeColorHex(PAL.brass, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    foliageA: (x, y, z) => shadeColorHex(PAL.foliageA, 0.93 + hash3(x >> 2, y >> 2, z >> 2) * 0.14),
    foliageB: (x, y, z) => shadeColorHex(PAL.foliageB, 0.93 + hash3(x >> 2, y >> 2, z >> 2) * 0.14),
    grapeDark: PAL.grapeDark,
    grapeRuby: PAL.grapeRuby,
    herbBloom: PAL.herbBloom,
    windowGlow: PAL.windowGlow,
    hearthGlow: PAL.hearthGlow,
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function clearWall(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
  const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2]),
  );
}

function roofHeightAt(x, z, x0, x1, z0, z1, plate, rise, hip = false, kick = 3) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
  const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
  const t = hip ? Math.max(u, v) : v;
  return plate + 2 + Math.round(rise * Math.max(0, 1 - t) + kick * Math.pow(t, 4));
}

function sculptManorRoof(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 3, cover, wall, over = 5, recordSeams = true }) {
  const at = (x, z) => roofHeightAt(x, z, x0, x1, z0, z1, plate, rise, hip, kick);
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge =
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        for (let y = Math.min(plate - 2, low); y <= Math.max(plate + 1, low); y += 1) {
          g.set(x, y, z, typeof wall === 'function' ? wall(x, y, z) : wall, MAT_PLASTER);
        }
        if (recordSeams) {
          (g.roofSeams ??= []).push([x, z, plate, h]);
        }
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, typeof cover === 'function' ? cover(x, y, z) : cover, MAT_TILE);
      }
    }
  }
}

function carveManorWindow(g, face, plane, center, sillY, halfW, height, m, glassSpecs, tint = 0xd7eef6, withShutters = true) {
  const topY = sillY + height;
  const stampStone = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const stampTimber = semanticWallFrame(g, face, plane, MAT_TIMBER);

  // Projecting dressed-stone sill (+3 proud), corbel blocks, jambs & arched stone lintel
  stampStone(center - halfW - 3, sillY - 2, -1, center + halfW + 3, sillY - 1, 3, m.quoin, MAT_ASHLAR);
  for (const s of [-1, 1]) {
    const cu = center + s * (halfW - 1);
    stampStone(cu - 1, sillY - 4, 1, cu + 1, sillY - 3, 2, m.wainscotXY, MAT_ASHLAR);
    const ju = center + s * (halfW + 1);
    stampTimber(ju, sillY, 0, ju, topY, 2, m.timber, MAT_TIMBER);
  }
  stampStone(center - halfW - 2, topY + 1, 0, center + halfW + 2, topY + 3, 2, m.quoin, MAT_ASHLAR);

  // Clear full window recess strictly AFTER outer frame (d = -5..+2)
  clearWall(g, face, plane, center - halfW, sillY, -5, center + halfW, topY, 2);

  // Warm interior backing glow at d = -5 (strictly behind glass at d = -2.6)
  stampStone(center - halfW + 1, sillY + 1, -5, center + halfW - 1, topY - 1, -5, m.windowGlow, MAT_LAMP);

  // Flush dark-oak cruciform mullion at d = 0 (strictly proud of glass at d = -2.6)
  stampTimber(center, sillY, 0, center, topY, 0, m.timber, MAT_TIMBER);
  const barY = sillY + Math.floor(height * 0.52);
  stampTimber(center - halfW, barY, 0, center + halfW, barY, 0, m.timber, MAT_TIMBER);

  if (withShutters) {
    stampTimber(center - halfW - 6, sillY, 1, center - halfW - 2, topY - 1, 2, m.shutter, MAT_TIMBER);
    stampTimber(center + halfW + 2, sillY, 1, center + halfW + 6, topY - 1, 2, m.shutter, MAT_TIMBER);
  }

  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: sillY + height * 0.5,
    d: -2.6,
    size: [r4(halfW * 2 * VS), r4((height - 1) * VS)],
    tint,
  });
}

function carveIronGrilleVent(g, face, plane, center, sillY, halfW, height, m) {
  const stampStone = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const stampIron = semanticWallFrame(g, face, plane, MAT_FORGED);

  stampStone(center - halfW - 2, sillY - 2, 0, center + halfW + 2, sillY - 1, 3, m.quoin, MAT_ASHLAR);
  stampStone(center - halfW - 3, sillY + height + 1, 0, center + halfW + 3, sillY + height + 3, 3, m.quoin, MAT_ASHLAR);
  stampStone(center - halfW - 2, sillY, 0, center - halfW - 1, sillY + height, 2, m.wainscotXY, MAT_ASHLAR);
  stampStone(center + halfW + 1, sillY, 0, center + halfW + 2, sillY + height, 2, m.wainscotXY, MAT_ASHLAR);

  clearWall(g, face, plane, center - halfW, sillY, -5, center + halfW, sillY + height, 1);
  for (let du = -halfW + 2; du <= halfW - 2; du += 4) {
    stampIron(center + du, sillY, -1, center + du, sillY + height, -1, m.iron, MAT_FORGED);
  }
  const midBar = sillY + Math.floor(height * 0.5);
  stampIron(center - halfW, midBar, -1, center + halfW, midBar, -1, m.iron, MAT_FORGED);
}

function stampDormerOpenZ(g, cx, plate, zEdge, side, m, glassSpecs, tint = 0xd7eef6) {
  const face = side > 0 ? 'front' : 'rear';
  const zIn = zEdge - side * 18;
  const zOut = zEdge - side * 5;
  const za = Math.min(zIn, zOut);
  const zb = Math.max(zIn, zOut);
  g.box(cx - 9, plate + 6, za, cx + 9, plate + 20, zb, m.wallXY, MAT_PLASTER);
  g.box(cx - 10, plate + 6, Math.min(zOut, zOut + side), cx - 8, plate + 19, Math.max(zOut, zOut + side), m.timber, MAT_TIMBER);
  g.box(cx + 8, plate + 6, Math.min(zOut, zOut + side), cx + 10, plate + 19, Math.max(zOut, zOut + side), m.timber, MAT_TIMBER);
  for (let r = 0; r <= 7; r += 1) {
    g.box(cx - 11 + r, plate + 20 + r, za - 1, cx + 11 - r, plate + 21 + r, zb + 2, m.roofAlt, MAT_TILE);
  }
  // Clear dormer cavity strictly AFTER shell & roof
  clearWall(g, face, zOut, cx - 5, plate + 9, -5, cx + 5, plate + 17, 2);
  const dStamp = semanticWallFrame(g, face, zOut, MAT_TIMBER);
  dStamp(cx - 4, plate + 10, -5, cx + 4, plate + 16, -5, m.windowGlow, MAT_LAMP);
  dStamp(cx, plate + 9, 0, cx, plate + 17, 0, m.timber, MAT_TIMBER);
  dStamp(cx - 5, plate + 13, 0, cx + 5, plate + 13, 0, m.timber, MAT_TIMBER);
  glassSpecs.push({
    face,
    plane: zOut,
    u: cx + 0.5,
    v: plate + 13.0,
    d: -2.4,
    size: [r4(10 * VS), r4(8 * VS)],
    tint,
  });
}

function stampEstateLantern(g, lx, ly, lz, m) {
  g.box(lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, m.iron, MAT_FORGED);
  g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 5, lz + 1, m.windowGlow, MAT_LAMP);
  g.box(lx - 2, ly + 6, lz - 2, lx + 2, ly + 6, lz + 2, m.brass, MAT_BRASS);
  g.box(lx, ly + 7, lz, lx, ly + 8, lz, m.iron, MAT_FORGED);
}

function stampHangingGrapeCluster(g, gx, topY, gz, drop, m, alt = false) {
  g.set(gx, topY + 1, gz, m.timber(gx, topY + 1, gz), MAT_TIMBER);
  const upperCol = alt ? m.grapeDark : m.grapeRuby;
  const lowerCol = alt ? m.grapeRuby : m.grapeDark;
  g.box(gx - 1, topY - 1, gz - 1, gx + 1, topY, gz + 1, upperCol, MAT_FOLIAGE);
  g.box(gx - 2, topY - 4, gz - 1, gx + 1, topY - 2, gz + 1, lowerCol, MAT_FOLIAGE);
  g.box(gx - 1, topY - drop + 1, gz - 1, gx, topY - 5, gz, upperCol, MAT_FOLIAGE);
  g.set(gx, topY - drop, gz, lowerCol, MAT_FOLIAGE);
}

function stampTimberStrand(g, pts, colFn, radius = 0) {
  strand(g, pts, colFn, radius, MAT_TIMBER);
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const W = g.dimX;
  const D = g.dimZ;
  const WD = W * D;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const y = Math.floor(i / WD);
    const rem = i - y * WD;
    const z = Math.floor(rem / W);
    const x = rem - z * W;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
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
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.5625,10.3125,11.0625],"options":["plan_primary","plan_alt"]},{"id":"manor_stair","kind":"stair","at":[-1.5,0,0],"yaw":0,"sizeM":[1.8,6.5,4],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[-1.5,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]},{"id":"manor_stair_alt","kind":"stair","at":[1.5,0,0],"yaw":0,"sizeM":[1.8,6.5,4],"options":["stair_oak_alt"]},{"id":"finish_trim_alt","kind":"wall","at":[1.75,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"manor_hearth_dining_room","floorId":0,"kind":"hall","x":-1.75,"z":0,"hx":2.75,"hz":3.5,"floorY":0,"ceiling":3.125},{"roomId":"vintner_barrel_cellar_hall","floorId":0,"kind":"hall","x":2.75,"z":0,"hx":1.75,"hz":3.5,"floorY":0,"ceiling":3.125},{"roomId":"patrician_vineyard_suite","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.5,"hz":3.5,"floorY":3.375,"ceiling":2.75}],"connectors":[{"id":"dining_to_cellar_door","kind":"door","from":"manor_hearth_dining_room","to":"vintner_barrel_cellar_hall","points":[[0.5,0,0],[2,0,0]]},{"id":"manor_stair","kind":"stair","from":"manor_hearth_dining_room","to":"patrician_vineyard_suite"}],"targets":[{"id":"dining_focus","kind":"room","at":[-1.75,0,0]},{"id":"cellar_focus","kind":"room","at":[2.75,0,0]},{"id":"suite_focus","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"finish_trim","roomId":"manor_hearth_dining_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"manor_hearth_dining_room","floorId":0,"kind":"hall","x":1.75,"z":0,"hx":2.75,"hz":3.5,"floorY":0,"ceiling":3.125},{"roomId":"vintner_barrel_cellar_hall","floorId":0,"kind":"hall","x":-2.75,"z":0,"hx":1.75,"hz":3.5,"floorY":0,"ceiling":3.125},{"roomId":"patrician_vineyard_suite","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.5,"hz":3.5,"floorY":3.375,"ceiling":2.75}],"connectors":[{"id":"dining_to_cellar_door_alt","kind":"door","from":"manor_hearth_dining_room","to":"vintner_barrel_cellar_hall","points":[[-0.5,0,0],[-2,0,0]]},{"id":"manor_stair_alt","kind":"stair","from":"manor_hearth_dining_room","to":"patrician_vineyard_suite"}],"targets":[{"id":"dining_focus","kind":"room","at":[1.75,0,0]},{"id":"cellar_focus","kind":"room","at":[-2.75,0,0]},{"id":"suite_focus","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"finish_trim_alt","roomId":"manor_hearth_dining_room"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[0,0,-1.5],[0,3.375,1.5]]},{"id":"trim_stone","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":0.75,"points":[[0,0,-1.5],[0,3.375,1.5]]}]};

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, UPPER_M]),
  rooms: Object.freeze(['vintner_barrel_cellar_hall', 'manor_hearth_dining_room', 'patrician_vineyard_suite']),
  doorClearanceMeters: Object.freeze({ width: r4(30 * VS), height: r4(45 * VS) }),
  doorBaseY: 0,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  plan: facadePlan,
  footprintMeters: Object.freeze([r4((PLAN_B - PLAN_A - 9) * VS), r4((PLAN_D - PLAN_C - 9) * VS)]),
});

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeManorPainters();

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;

  const stairRise = 2;
  const stairRun = 4;
  const stairWidth = 16;
  const floor2 = FLOOR2; // 67
  const doorHalf = 15;
  const doorTopY = GRADE + 44; // 58
  const glassSpecs = [];
  const clothSpecs = [];
  const glassTint = 0xd7eef6;

  /* ==========================================================================
   * 1. Deepened Grounded Foundation Plinths (y = 0..13, minY = -0.875m)
   * ======================================================================== */
  g.box(a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinthXY, MAT_STONE);
  g.clearBox(a + 8, 3, c + 8, b - 8, GRADE - 3, d - 8);
  g.box(a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1, MAT_TIMBER);

  // West stone hearth buttress foundation pad
  g.box(12, 0, 76, a - 4, GRADE - 1, 108, m.plinthZY, MAT_STONE);

  // Rear hillside cellar apron & dual wagon-rut service lane (z = 8..26, x = 38..164)
  g.box(38, 0, 8, 164, GRADE - 1, c - 4, m.cobbleXZ, MAT_STONE);
  g.clearBox(44, 3, 12, 96, GRADE - 5, c - 6);

  // East stepped grapevine pergola & winepress terrace foundation (x = 177..244, z = 46..152)
  g.box(b + 1, 0, 46, 244, GRADE - 1, 152, m.cobbleXZ, MAT_STONE);
  g.clearBox(b + 10, 3, 54, 236, GRADE - 3, 144);

  // Front master portico base & separated pedestrian stairs (x = 74..124, z = 157..184)
  g.box(74, 0, d + 1, 124, GRADE - 1, 174, m.cobbleXZ, MAT_STONE);
  g.clearBox(80, 3, d + 5, 118, GRADE - 3, 170);
  g.box(78, 0, 175, 116, 10, 177, m.quoin, MAT_ASHLAR);
  g.box(78, 0, 178, 116, 7, 180, m.quoin, MAT_ASHLAR);
  g.box(78, 0, 181, 116, 4, 184, m.quoin, MAT_ASHLAR);
  g.box(74, 0, 174, 78, GRADE + 4, 182, m.wainscotXY, MAT_ASHLAR);
  g.box(117, 0, 174, 121, GRADE + 2, 181, m.wainscotXY, MAT_ASHLAR);

  // Separated East-Front Gentle Barrel-Rolling Stone Ramp (x = 126..196, z = 157..176)
  for (let x = 126; x <= 196; x += 1) {
    const t = Math.max(0, Math.min(1, (x - 126) / 50));
    const surfY = Math.min(GRADE - 1, 4 + Math.round(t * (GRADE - 5)));
    g.box(x, 0, d + 1, x, surfY, 176, m.cobbleXZ, MAT_STONE);
    if (surfY >= 8 && x >= 146 && x <= 190) {
      g.clearBox(x, 3, d + 4, x, surfY - 3, 172);
    }
    if (x >= 128 && x <= 194) {
      g.box(x, surfY + 1, 161, x, surfY + 3, 162, m.wainscotXY, MAT_ASHLAR);
      g.box(x, surfY + 1, 175, x, surfY + 3, 176, m.wainscotXY, MAT_ASHLAR);
    }
    if (x >= 132 && x <= 176 && (x - 132) % 9 === 0) {
      g.box(x, surfY + 1, 163, x + 1, surfY + 1, 174, m.timber, MAT_TIMBER);
    }
  }
  g.box(b + 1, 0, 152, 198, GRADE - 1, 162, m.cobbleXZ, MAT_STONE);
  g.box(195, GRADE, 152, 198, GRADE + 4, 176, m.wainscotZY, MAT_ASHLAR);
  g.box(125, 0, 174, 127, 13, 176, m.iron, MAT_FORGED);

  /* ==========================================================================
   * 2. Main Two-Story Structural Envelope & Architectural Relief Skeleton
   * ======================================================================== */
  g.box(a, GRADE, c, b, GRADE + 16, c + 4, m.wainscotXY, MAT_ASHLAR);
  g.box(a, GRADE + 17, c, b, PLATE, c + 4, m.wallXY, MAT_PLASTER);
  g.box(a, GRADE, d - 4, b, GRADE + 16, d, m.wainscotXY, MAT_ASHLAR);
  g.box(a, GRADE + 17, d - 4, b, PLATE, d, m.wallXY, MAT_PLASTER);
  g.box(a, GRADE, c, a + 4, GRADE + 16, d, m.wainscotZY, MAT_ASHLAR);
  g.box(a, GRADE + 17, c, a + 4, PLATE, d, m.wallZY, MAT_PLASTER);
  g.box(b - 4, GRADE, c, b, GRADE + 16, d, m.wainscotZY, MAT_ASHLAR);
  g.box(b - 4, GRADE + 17, c, b, PLATE, d, m.wallZY, MAT_PLASTER);

  // Projecting ground plinth water-table (+2 cells proud)
  g.box(a - 2, GRADE, c - 2, b + 2, GRADE + 4, c - 1, m.plinthXY, MAT_STONE);
  g.box(a - 2, GRADE, d + 1, b + 2, GRADE + 4, d + 2, m.plinthXY, MAT_STONE);
  g.box(a - 2, GRADE, c - 2, a - 1, GRADE + 4, d + 2, m.plinthZY, MAT_STONE);
  g.box(b + 1, GRADE, c - 2, b + 2, GRADE + 4, d + 2, m.plinthZY, MAT_STONE);

  // Projecting dressed-stone wainscot drip-cap stringcourse
  g.box(a - 2, GRADE + 15, c - 2, b + 2, GRADE + 17, c - 1, m.quoin, MAT_ASHLAR);
  g.box(a - 2, GRADE + 15, d + 1, b + 2, GRADE + 17, d + 2, m.quoin, MAT_ASHLAR);
  g.box(a - 2, GRADE + 15, c - 2, a - 1, GRADE + 17, d + 2, m.quoin, MAT_ASHLAR);
  g.box(b + 1, GRADE + 15, c - 2, b + 2, GRADE + 17, d + 2, m.quoin, MAT_ASHLAR);

  // Layer-dividing corbelled oak joist belt course
  g.box(a - 2, floor2 - 2, c - 2, b + 2, floor2 + 1, c - 1, m.timber, MAT_TIMBER);
  g.box(a - 2, floor2 - 2, d + 1, b + 2, floor2 + 1, d + 2, m.timber, MAT_TIMBER);
  g.box(a - 3, floor2 - 2, c - 2, a - 1, floor2 + 1, d + 2, m.timber, MAT_TIMBER);
  g.box(b + 1, floor2 - 2, c - 2, b + 2, floor2 + 1, d + 2, m.timber, MAT_TIMBER);

  for (let x = a + 10; x <= b - 10; x += 22) {
    g.box(x - 1, floor2 - 5, c - 3, x + 1, floor2 - 2, c - 1, m.timber, MAT_TIMBER);
    if (Math.abs(x - mid) > 22) {
      g.box(x - 1, floor2 - 5, d + 1, x + 1, floor2 - 2, d + 3, m.timber, MAT_TIMBER);
    }
  }
  for (let z = c + 10; z <= d - 10; z += 18) {
    g.box(a - 4, floor2 - 5, z - 1, a - 1, floor2 - 2, z + 1, m.timber, MAT_TIMBER);
    g.box(b + 1, floor2 - 5, z - 1, b + 3, floor2 - 2, z + 1, m.timber, MAT_TIMBER);
  }

  // Eave wall-plate frieze & stepped rafter corbels
  g.box(a - 2, PLATE - 7, c - 2, b + 2, PLATE - 4, c - 1, m.timber, MAT_TIMBER);
  g.box(a - 2, PLATE - 7, d + 1, b + 2, PLATE - 4, d + 2, m.timber, MAT_TIMBER);
  g.box(a - 2, PLATE - 7, c - 2, a - 1, PLATE - 4, d + 2, m.timber, MAT_TIMBER);
  g.box(b + 1, PLATE - 7, c - 2, b + 2, PLATE - 4, d + 2, m.timber, MAT_TIMBER);
  for (let x = a + 10; x <= b - 10; x += 22) {
    g.box(x - 1, PLATE - 4, c - 3, x + 1, PLATE - 1, c - 1, m.timber, MAT_TIMBER);
    g.box(x - 1, PLATE - 4, d + 1, x + 1, PLATE - 1, d + 3, m.timber, MAT_TIMBER);
  }

  // Clean dressed-stone corner quoin piers (+2 cells proud on all 4 corners)
  for (const [xLo, xHi, zLo, zHi] of [
    [a - 2, a + 4, c - 2, c + 4],
    [b - 4, b + 2, c - 2, c + 4],
    [a - 2, a + 4, d - 4, d + 2],
    [b - 4, b + 2, d - 4, d + 2],
  ]) {
    g.box(xLo, GRADE, zLo, xHi, PLATE - 4, zHi, m.quoin, MAT_ASHLAR);
  }

  // Structural half-timber bay posts & upper diagonal braces
  for (const bx of [36, 66, 134, 164]) {
    g.box(bx - 1, GRADE + 18, d + 1, bx + 1, PLATE - 4, d + 2, m.timber, MAT_TIMBER);
    stampTimberStrand(g, [[bx - 1, PLATE - 14, d + 2], [bx - 8, PLATE - 6, d + 2]], m.timber);
    stampTimberStrand(g, [[bx + 1, PLATE - 14, d + 2], [bx + 8, PLATE - 6, d + 2]], m.timber);
  }
  for (const bx of [36, 66, 94, 146, 168]) {
    g.box(bx - 1, floor2 + 2, c - 2, bx + 1, PLATE - 4, c - 1, m.timber, MAT_TIMBER);
  }
  for (const bz of [44, 72, 112, 142]) {
    g.box(a - 2, GRADE + 18, bz - 1, a - 1, PLATE - 4, bz + 1, m.timber, MAT_TIMBER);
  }
  for (const bz of [48, 82, 96, 112, 144]) {
    g.box(b + 1, floor2 + 2, bz - 1, b + 2, PLATE - 4, bz + 1, m.timber, MAT_TIMBER);
  }
  stampTimberStrand(g, [[b + 2, PLATE - 15, 83], [b + 2, PLATE - 7, 94]], m.timber);
  stampTimberStrand(g, [[b + 2, PLATE - 15, 111], [b + 2, PLATE - 7, 98]], m.timber);

  /* ==========================================================================
   * 3. 2F Floor Slab, Even-Aligned 27-Step L-Shaped Staircase & Interior Props
   * ======================================================================== */
  g.box(a + 5, floor2 - 1, c + 5, b - 5, floor2, d - 5, m.floor2, MAT_TIMBER);

  const sx = a + 10; // 34..49
  const sz = 123;
  const midY = GRADE - 1 + 14 * stairRise; // 41
  const stairEndZ = 52;
  const stairs = { x: sx, z: sz, width: stairWidth, treads: TREADS, rise: stairRise, run: stairRun };

  // Flight 1A: ascending North (-Z) from z = 123 to z = 68 (14 steps)
  for (let s = 0; s < 14; s += 1) {
    const syTop = GRADE - 1 + (s + 1) * stairRise;
    const sz1 = sz - s * stairRun;
    const sz0 = sz1 - (stairRun - 1);
    g.box(sx, GRADE, sz0, sx + stairWidth - 1, syTop - 2, sz1, m.timber, MAT_TIMBER);
    g.box(sx, syTop - 1, sz0, sx + stairWidth - 1, syTop, sz1, m.plank, MAT_TIMBER);
    g.clearBox(sx, syTop + 1, sz0, sx + stairWidth - 1, Math.min(PLATE - 1, syTop + 46), sz1);
  }
  g.clearBox(sx, GRADE, sz + 1, sx + 36, floor2 - 3, d - 6);

  // NW Mid-Landing (x = 34..51, z = 52..67, top at midY = 41)
  g.box(sx, GRADE, 52, sx + stairWidth + 1, midY - 2, 67, m.timber, MAT_TIMBER);
  g.box(sx, midY - 1, 52, sx + stairWidth + 1, midY, 67, m.plank, MAT_TIMBER);
  g.clearBox(sx, midY + 1, 52, sx + stairWidth + 1, PLATE - 1, 67);

  // Flight 1B: ascending East (+X) from x = 52 to x = 103 (13 steps -> floor2 = 67)
  for (let s = 0; s < 13; s += 1) {
    const syTop = midY + (s + 1) * stairRise;
    const sx0 = sx + stairWidth + 2 + s * stairRun;
    const sx1 = sx0 + (stairRun - 1);
    g.box(sx0, GRADE, 52, sx1, syTop - 2, 67, m.timber, MAT_TIMBER);
    g.box(sx0, syTop - 1, 52, sx1, syTop, 67, m.plank, MAT_TIMBER);
    g.clearBox(sx0, syTop + 1, 52, sx1, PLATE - 1, 67);
  }
  g.clearBox(104, floor2 + 1, 48, 134, PLATE - 1, 72);
  // 2F stairwell guardrails
  g.box(sx + stairWidth, floor2 + 1, 68, sx + stairWidth + 1, floor2 + 12, 114, m.timber, MAT_TIMBER);
  g.box(sx + stairWidth, floor2 + 1, 68, 99, floor2 + 12, 69, m.timber, MAT_TIMBER);

  // Walk-through interior partition separating Dining Hall & Winery Barrel Cellar
  const partX = mid + 24; // 124
  g.box(partX, GRADE, c + 6, partX + 2, floor2 - 2, d - 34, m.wallZY, MAT_PLASTER);
  const intArchZ = Math.round((c + 6 + d - 34) * 0.5);
  g.clearBox(partX, GRADE, intArchZ - 12, partX + 2, GRADE + 38, intArchZ + 12);
  g.box(partX, GRADE + 39, intArchZ - 13, partX + 2, GRADE + 41, intArchZ + 13, m.timber, MAT_TIMBER);

  // Interior Estate Furnishings: 1F Dining Table, Wine Cask Rack, Cellar Supply Chest, 2F Patrician Bed
  g.box(78, GRADE, 96, 112, GRADE + 10, 108, m.timber, MAT_TIMBER);
  g.box(76, GRADE + 10, 94, 114, GRADE + 11, 110, m.plank, MAT_TIMBER);
  g.box(138, GRADE, 50, 152, GRADE + 9, 60, m.timber, MAT_TIMBER);
  g.box(138, GRADE + 4, 50, 152, GRADE + 5, 60, m.iron, MAT_FORGED);
  g.box(144, GRADE + 5, 60, 146, GRADE + 7, 61, m.brass, MAT_BRASS);
  for (const bz of [48, 66, 84]) {
    g.box(156, GRADE, bz - 4, 166, GRADE + 10, bz + 4, m.plank, MAT_TIMBER);
    g.box(156, GRADE + 3, bz - 4, 166, GRADE + 4, bz + 4, m.iron, MAT_FORGED);
    g.box(156, GRADE + 8, bz - 4, 166, GRADE + 9, bz + 4, m.iron, MAT_FORGED);
  }
  // 2F Patrician Vineyard Canopy Bed (East wing)
  g.box(134, floor2 + 1, 50, 162, floor2 + 8, 72, m.timber, MAT_TIMBER);
  g.box(136, floor2 + 8, 52, 160, floor2 + 11, 70, PAL.bannerBurgundy, MAT_SILK);
  g.box(152, floor2 + 11, 54, 159, floor2 + 13, 68, PAL.wallHex, MAT_FABRIC);

  /* ==========================================================================
   * 4. Watertight Pitched Gable Manor Roof (hip: false) + Front Dormers
   * ======================================================================== */
  sculptManorRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate: PLATE,
    rise: RISE,
    hip: false,
    kick: 3,
    cover: m.roof,
    wall: m.wallZY,
    over: OVER,
    recordSeams: true,
  });
  const czMain = Math.round((c + d) * 0.5); // 93
  const ridgeTop = PLATE + 2 + RISE; // 150
  g.box(a - OVER - 1, ridgeTop - 1, czMain - 1, b + OVER + 1, ridgeTop + 1, czMain + 1, m.timber, MAT_TIMBER);

  // Two front pitched dormers carved strictly AFTER roof loop
  stampDormerOpenZ(g, 60, PLATE, d, 1, m, glassSpecs, glassTint);
  stampDormerOpenZ(g, 140, PLATE, d, 1, m, glassSpecs, glassTint);

  /* ==========================================================================
   * 5. Front Facade (z = d = 156): Master Stone-Column Portico & Glazed Windows
   * ======================================================================== */
  const frontWall = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  steppedPier(frontWall, { center: 78, base: GRADE, spring: 56, half: 3, stone: m.wainscotXY, trim: m.quoin });
  steppedPier(frontWall, { center: 122, base: GRADE, spring: 56, half: 3, stone: m.wainscotXY, trim: m.quoin });

  for (const colX of [80, 120]) {
    g.box(colX - 3, GRADE, 167, colX + 3, GRADE + 4, 173, m.quoin, MAT_ASHLAR);
    g.box(colX - 2, GRADE + 5, 168, colX + 2, 54, 172, m.wainscotXY, MAT_ASHLAR);
    g.box(colX - 3, 55, 167, colX + 3, 58, 173, m.quoin, MAT_ASHLAR);
    g.box(colX - 2, 59, d + 1, colX + 2, 62, 173, m.timber, MAT_TIMBER);
  }
  g.box(76, 59, d + 1, 124, 62, 173, m.quoin, MAT_ASHLAR);
  for (let r = 0; r <= 9; r += 1) {
    g.box(75 + r * 2, 63 + r, d + 1, 125 - r * 2, 64 + r, 174, r === 0 ? m.timber : m.roofAlt, r === 0 ? MAT_TIMBER : MAT_TILE);
  }
  g.box(97, 64, 174, 103, 69, 175, m.quoin, MAT_ASHLAR);
  g.box(99, 65, 175, 101, 67, 176, m.grapeRuby, MAT_FOLIAGE);

  // Asymmetric West-Front porch stone lantern pier + wrought-iron manor signboard
  g.box(74, GRADE + 5, 174, 78, GRADE + 16, 178, m.quoin, MAT_ASHLAR);
  stampEstateLantern(g, 76, GRADE + 17, 176, m);
  g.box(72, GRADE + 34, d + 1, 73, GRADE + 36, d + 12, m.iron, MAT_FORGED);
  g.box(72, GRADE + 24, d + 4, 73, GRADE + 33, d + 11, m.plank, MAT_TIMBER);

  // Front 1F & 2F open casement windows (#3..#7)
  const y1Win = GRADE + 19; // 33
  const y2Win = floor2 + 9; // 76
  carveManorWindow(g, 'front', d, 50, y1Win, 7, 16, m, glassSpecs, glassTint);
  carveManorWindow(g, 'front', d, 150, y1Win, 7, 16, m, glassSpecs, glassTint);
  carveManorWindow(g, 'front', d, 48, y2Win, 7, 16, m, glassSpecs, glassTint);
  carveManorWindow(g, 'front', d, 100, y2Win + 1, 8, 17, m, glassSpecs, glassTint);
  carveManorWindow(g, 'front', d, 152, y2Win, 7, 16, m, glassSpecs, glassTint);

  // Forged-iron Juliette balcony railing outside central 2F salon window
  g.box(88, 73, d + 1, 112, 74, d + 4, m.quoin, MAT_ASHLAR);
  g.box(89, 81, d + 4, 111, 81, d + 4, m.iron, MAT_FORGED);
  for (let rx = 89; rx <= 111; rx += 4) {
    g.box(rx, 75, d + 4, rx, 81, d + 4, m.iron, MAT_FORGED);
  }
  g.box(89, 75, d + 1, 89, 81, d + 4, m.iron, MAT_FORGED);
  g.box(111, 75, d + 1, 111, 81, d + 4, m.iron, MAT_FORGED);

  // Front eave forged-iron gutter & West-Front downspout
  g.box(a - 3, PLATE - 3, d + 3, b + 3, PLATE - 2, d + 3, m.iron, MAT_FORGED);
  g.box(30, GRADE + 2, d + 2, 31, PLATE - 3, d + 3, m.iron, MAT_FORGED);

  // 4 Burgundy & Estate-Gold Heraldic Banners strictly on solid window-free 2F wall piers
  // Front solid piers between windows (48 [35..61], 100 [86..114], 152 [139..165]) -> x = 73, 127
  // Rear solid piers between windows (48 [35..61], 124 [111..137]) -> x = 76, 98
  const banW = r4(8 * VS); // 0.50m
  const banH = r4(20 * VS); // 1.25m
  const bannerDefs = [
    { gx: 73, rodY: PLATE - 10, wallZ: d, dir: 1, tint: PAL.bannerBurgundy },
    { gx: 127, rodY: PLATE - 10, wallZ: d, dir: 1, tint: PAL.bannerBurgundy },
    { gx: 76, rodY: PLATE - 10, wallZ: c, dir: -1, tint: PAL.bannerGold },
    { gx: 98, rodY: PLATE - 10, wallZ: c, dir: -1, tint: PAL.bannerGold },
  ];
  bannerDefs.forEach((bd, idx) => {
    const barZ = bd.wallZ + bd.dir * 1;
    const backingOuterZ = bd.dir > 0 ? bd.wallZ + 1 : bd.wallZ;
    g.box(bd.gx - 4, bd.rodY, barZ, bd.gx + 4, bd.rodY + 1, barZ, m.iron, MAT_FORGED);
    for (const dx of [-3, 0, 3]) {
      g.box(bd.gx + dx, bd.rodY, barZ, bd.gx + dx, bd.rodY + 1, barZ, m.brass, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [bd.gx + 0.5, bd.rodY - (banH * 0.5) / VS, backingOuterZ + bd.dir * 0.72],
      rotation: [0, bd.dir > 0 ? 0 : Math.PI, 0],
      size: [banW, banH],
      tint: bd.tint,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.055,
      phase: r3(idx * 0.8 + 0.25),
    });
  });

  /* ==========================================================================
   * 6. Rear Hillside Facade (z = c = 30): Semi-Subterranean Cellar Portal,
   *    Dual Wagon Wheel Ruts, Iron Vents & Dry Stone Catch-Basin
   * ======================================================================== */
  const rearWall = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);

  for (let z = 12; z <= c - 1; z += 1) {
    const drop = z < 20 ? Math.round(((z - 12) / 8) * 4) : 4;
    const topY = GRADE - 1 - drop;
    g.clearBox(104, topY + 1, z, 144, GRADE + 6, z);
    g.box(104, 8, z, 144, topY, z, m.quoin, MAT_ASHLAR);
  }
  for (const wx of [100, 145]) {
    g.box(wx, 9, 13, wx + 3, GRADE + 10, c - 1, m.wainscotZY, MAT_ASHLAR);
    g.box(wx - 1, GRADE + 11, 15, wx + 4, GRADE + 12, c - 1, m.quoin, MAT_ASHLAR);
  }

  steppedPier(rearWall, { center: 102, base: 10, spring: 36, half: 4, stone: m.wainscotXY, trim: m.quoin });
  steppedPier(rearWall, { center: 146, base: 10, spring: 36, half: 4, stone: m.wainscotXY, trim: m.quoin });

  for (let dx = -16; dx <= 16; dx += 1) {
    const archTop = 36 + Math.floor(Math.sqrt(Math.max(0, 17 * 17 - dx * dx)));
    g.clearBox(124 + dx, 10, c - 3, 124 + dx, archTop, c + 2);
    g.box(124 + dx, 10, c + 2, 124 + dx, archTop, c + 3, dx === 0 ? m.iron : m.plank, dx === 0 ? MAT_FORGED : MAT_TIMBER);
  }
  archRing(rearWall, {
    center: 124,
    spring: 36,
    radius: 17,
    thickness: 5,
    depth: 5,
    stone: m.wainscotXY,
    joint: m.plinthXY,
    key: m.quoin,
  });

  for (const hy of [16, 27, 38]) {
    g.box(109, hy, c + 1, 122, hy + 1, c + 1, m.iron, MAT_FORGED);
    g.box(126, hy, c + 1, 139, hy + 1, c + 1, m.iron, MAT_FORGED);
  }
  g.box(121, 23, c, 121, 25, c + 1, m.brass, MAT_BRASS);
  g.box(127, 23, c, 127, 25, c + 1, m.brass, MAT_BRASS);
  for (let r = 0; r <= 4; r += 1) {
    g.box(100 + r * 3, 58 + r, c - 5 + r, 148 - r * 3, 59 + r, c - 1, m.quoin, MAT_ASHLAR);
  }

  // Dual depressed stone wagon wheel ruts curving into cellar portal
  for (const rz of [11, 19]) {
    g.clearBox(42, GRADE - 2, rz, 116, GRADE, rz + 2);
    g.box(42, GRADE - 3, rz, 116, GRADE - 3, rz + 2, m.rutStone, MAT_STONE);
    g.box(42, GRADE, rz - 1, 116, GRADE, rz - 1, m.quoin, MAT_ASHLAR);
    g.box(42, GRADE, rz + 3, 116, GRADE, rz + 3, m.quoin, MAT_ASHLAR);
  }
  for (const rx of [113, 133]) {
    g.clearBox(rx, GRADE - 2, 11, rx + 2, GRADE, 19);
    g.box(rx, GRADE - 3, 11, rx + 2, GRADE - 3, 19, m.rutStone, MAT_STONE);
  }
  g.box(96, GRADE, 13, 98, GRADE + 8, 15, m.quoin, MAT_ASHLAR);
  g.box(151, GRADE, 18, 160, GRADE + 3, 25, m.timber, MAT_TIMBER);

  // Stepped stone rear buttress
  g.box(64, GRADE, c - 5, 68, GRADE + 26, c - 1, m.wainscotXY, MAT_ASHLAR);
  g.box(64, GRADE + 27, c - 5, 68, GRADE + 28, c - 1, m.quoin, MAT_ASHLAR);
  g.box(65, GRADE + 29, c - 3, 67, floor2 - 3, c - 1, m.wainscotXY, MAT_ASHLAR);

  // Rear 1F glazed dining window (#8) + two high forged-iron fermentation grilles
  carveManorWindow(g, 'rear', c, 48, y1Win, 7, 16, m, glassSpecs, glassTint);
  carveIronGrilleVent(g, 'rear', c, 80, GRADE + 26, 6, 12, m);
  carveIronGrilleVent(g, 'rear', c, 162, GRADE + 26, 5, 12, m);

  // Rear 2F glazed casement windows (#9, #10) + shuttered winery loft vent bay
  carveManorWindow(g, 'rear', c, 48, y2Win, 7, 16, m, glassSpecs, glassTint);
  carveManorWindow(g, 'rear', c, 124, y2Win, 7, 16, m, glassSpecs, glassTint);
  g.box(153, y2Win - 2, c - 3, 167, y2Win - 1, c, m.quoin, MAT_ASHLAR);
  g.box(153, y2Win + 16, c - 3, 167, y2Win + 18, c, m.quoin, MAT_ASHLAR);
  g.box(154, y2Win, c - 2, 155, y2Win + 15, c - 1, m.timber, MAT_TIMBER);
  g.box(165, y2Win, c - 2, 166, y2Win + 15, c - 1, m.timber, MAT_TIMBER);
  for (let ly = y2Win + 2; ly <= y2Win + 14; ly += 4) {
    g.box(156, ly, c - 2, 164, ly, c - 1, m.shutter, MAT_TIMBER);
  }

  // Rear eave forged-iron gutter, collector hopper, downspout & strictly DRY stone catch-basin
  g.box(a - 3, PLATE - 3, c - 3, b + 3, PLATE - 2, c - 3, m.iron, MAT_FORGED);
  g.box(90, PLATE - 9, c - 4, 94, PLATE - 4, c - 2, m.iron, MAT_FORGED);
  g.box(91, GRADE + 3, c - 3, 93, PLATE - 10, c - 2, m.iron, MAT_FORGED);
  for (const cy of [30, 56, 82]) {
    g.box(90, cy, c - 3, 94, cy, c - 1, m.iron, MAT_FORGED);
  }
  g.box(91, GRADE + 2, c - 5, 93, GRADE + 4, c - 3, m.iron, MAT_FORGED);
  g.box(88, GRADE, c - 9, 96, GRADE + 3, c - 2, m.quoin, MAT_ASHLAR);
  g.clearBox(90, GRADE + 2, c - 7, 94, GRADE + 4, c - 4);
  g.box(90, GRADE + 1, c - 7, 94, GRADE + 1, c - 4, m.plinthXY, MAT_STONE);

  /* ==========================================================================
   * 7. West Gable Elevation (x = a = 24): Battered Stone Hearth & Brick Chimney,
   *    Herb Planter Window, 2F Oriel Bay Window & Vergeboards
   * ======================================================================== */
  g.box(14, GRADE, 78, a - 1, GRADE + 28, 106, m.wainscotZY, MAT_ASHLAR);
  g.box(14, GRADE + 29, 78, a - 1, GRADE + 31, 106, m.quoin, MAT_ASHLAR);
  g.box(16, GRADE + 32, 80, a - 1, floor2 - 2, 104, m.brick, MAT_TILE);
  g.box(16, floor2 - 1, 80, a - 1, floor2 + 1, 104, m.quoin, MAT_ASHLAR);
  g.box(18, floor2 + 2, 84, a + 1, ridgeTop + 10, 100, m.brick, MAT_TILE);
  g.box(18, floor2 + 2, 84, 20, ridgeTop + 8, 86, m.quoin, MAT_ASHLAR);
  g.box(18, floor2 + 2, 98, 20, ridgeTop + 8, 100, m.quoin, MAT_ASHLAR);
  g.box(16, ridgeTop + 9, 82, a + 2, ridgeTop + 11, 102, m.quoin, MAT_ASHLAR);
  g.box(19, ridgeTop + 12, 87, 22, ridgeTop + 14, 90, m.roofAlt, MAT_TILE);
  g.box(19, ridgeTop + 12, 94, 22, ridgeTop + 14, 97, m.roofAlt, MAT_TILE);

  // Interior 1F hearth firebox recessed inside thick West chimney wall
  g.box(a + 1, GRADE, 82, a + 4, GRADE + 22, 102, m.brick, MAT_TILE);
  g.clearBox(a - 2, GRADE + 2, 86, a + 5, GRADE + 15, 98);
  g.box(a - 1, GRADE + 2, 88, a + 1, GRADE + 4, 96, m.hearthGlow, MAT_LAMP);
  g.box(a + 1, GRADE + 17, 81, a + 5, GRADE + 19, 103, m.timber, MAT_TIMBER);

  // West 1F South glazed dining window (#11) + herb planter strictly below sill (`<= y1Win - 1`)
  carveManorWindow(g, 'left', a, 128, y1Win, 7, 16, m, glassSpecs, glassTint);
  g.box(a - 4, y1Win - 6, 119, a - 1, y1Win - 4, 137, m.plank, MAT_TIMBER);
  g.box(a - 3, y1Win - 3, 120, a - 2, y1Win - 2, 136, m.foliageA, MAT_FOLIAGE);
  for (let hz = 122; hz <= 134; hz += 6) {
    g.box(a - 3, y1Win - 1, hz, a - 2, y1Win - 1, hz + 1, m.herbBloom, MAT_FOLIAGE);
  }
  carveIronGrilleVent(g, 'left', a, 56, GRADE + 22, 6, 13, m);

  // West 2F North glazed casement (#12) with projecting angled timber sun-hood louvers
  carveManorWindow(g, 'left', a, 56, y2Win, 7, 16, m, glassSpecs, glassTint);
  g.box(a - 5, y2Win + 18, 44, a - 1, y2Win + 20, 68, m.timber, MAT_TIMBER);
  g.box(a - 6, y2Win + 17, 43, a - 4, y2Win + 18, 69, m.roofAlt, MAT_TILE);
  for (const lz of [46, 66]) {
    stampTimberStrand(g, [[a - 1, y2Win + 12, lz], [a - 5, y2Win + 17, lz]], m.timber);
  }
  for (const ly of [y2Win + 13, y2Win + 15]) {
    g.box(a - 4, ly, 46, a - 3, ly, 66, m.shutter, MAT_TIMBER);
  }

  // West 2F South Cantilevered Oriel Bay Window (x = 17..23, z = 116..140, glassPane #13)
  for (const cz of [118, 128, 138]) {
    g.box(a - 4, floor2 - 1, cz - 1, a - 1, floor2 + 2, cz + 1, m.timber, MAT_TIMBER);
    g.box(a - 7, floor2 + 2, cz - 1, a - 1, floor2 + 4, cz + 1, m.timber, MAT_TIMBER);
  }
  g.box(17, floor2 + 4, 116, a - 1, floor2 + 6, 140, m.quoin, MAT_ASHLAR);
  g.box(17, floor2 + 7, 116, a - 1, floor2 + 29, 140, m.wallZY, MAT_PLASTER);
  g.box(17, floor2 + 7, 116, 18, floor2 + 29, 118, m.timber, MAT_TIMBER);
  g.box(17, floor2 + 7, 138, 18, floor2 + 29, 140, m.timber, MAT_TIMBER);
  g.box(16, floor2 + 8, 115, 19, floor2 + 9, 141, m.quoin, MAT_ASHLAR);
  for (let r = 0; r <= 5; r += 1) {
    g.box(16 + r, floor2 + 30 + r, 115 + r, a - 1, floor2 + 31 + r, 141 - r, m.roofAlt, MAT_TILE);
  }
  // Carve full oriel bay cavity strictly AFTER framing & hood
  g.clearBox(16, floor2 + 10, 121, a + 5, floor2 + 25, 135);
  g.box(a + 2, floor2 + 11, 122, a + 2, floor2 + 24, 134, m.windowGlow, MAT_LAMP);
  g.box(17, floor2 + 10, 128, 17, floor2 + 25, 128, m.timber, MAT_TIMBER);
  g.box(17, floor2 + 17, 121, 17, floor2 + 17, 135, m.timber, MAT_TIMBER);
  glassSpecs.push({
    face: 'left',
    plane: 17,
    u: 128.5,
    v: floor2 + 17.5,
    d: -2.4,
    size: [r4(14 * VS), r4(14 * VS)],
    tint: glassTint,
  });

  // Gable Vergeboards & Stepped Timber Vergeboard Brackets on West & East gables
  for (const [gxEdge, dirX] of [[a, -1], [b, 1]]) {
    for (let z = c - OVER; z <= d + OVER; z += 1) {
      const h = roofHeightAt(gxEdge, z, a, b, c, d, PLATE, RISE, false, 3);
      g.box(Math.min(gxEdge + dirX, gxEdge + dirX * 4), h - 3, z, Math.max(gxEdge + dirX, gxEdge + dirX * 4), h, z, m.timber, MAT_TIMBER);
    }
    for (const bz of [c + 2, 60, czMain, 126, d - 2]) {
      const h = Math.min(PLATE + 10, roofHeightAt(gxEdge, bz, a, b, c, d, PLATE, RISE, false, 3));
      const baseB = bz === czMain ? ridgeTop - 14 : PLATE - 10;
      const topB = bz === czMain ? ridgeTop - 3 : h - 3;
      g.box(Math.min(gxEdge + dirX, gxEdge + dirX * 2), baseB, bz - 1, Math.max(gxEdge + dirX, gxEdge + dirX * 2), topB, bz + 1, m.timber, MAT_TIMBER);
      g.box(Math.min(gxEdge + dirX * 3, gxEdge + dirX * 4), baseB + 4, bz - 1, Math.max(gxEdge + dirX * 3, gxEdge + dirX * 4), topB, bz + 1, m.timber, MAT_TIMBER);
    }
  }

  /* ==========================================================================
   * 8. East Winery & Grapevine Pergola Elevation (x = b = 176):
   *    Stepped Plinth Columns, Diagonal Braces, Dry Oak Winepress & Must Trough
   * ======================================================================== */
  g.box(b + 1, GRADE, 46, 244, GRADE + 5, 48, m.wainscotXY, MAT_ASHLAR);
  g.box(242, GRADE, 46, 244, GRADE + 5, 148, m.wainscotZY, MAT_ASHLAR);
  g.box(241, GRADE + 6, 46, 244, GRADE + 6, 148, m.quoin, MAT_ASHLAR);

  g.box(b + 1, GRADE, 31, b + 5, GRADE + 28, 36, m.wainscotZY, MAT_ASHLAR);
  g.box(b + 1, GRADE + 29, 31, b + 5, GRADE + 30, 36, m.quoin, MAT_ASHLAR);
  carveIronGrilleVent(g, 'right', b, 41, GRADE + 21, 3, 11, m);

  // Arched East Cellar-to-Terrace Walk-Through Doorway
  g.clearBox(b - 5, GRADE, 98, b + 3, GRADE + 34, 114);
  g.box(b - 4, GRADE - 1, 97, b + 4, GRADE - 1, 115, m.quoin, MAT_ASHLAR);
  g.box(b + 1, GRADE, 95, b + 3, GRADE + 35, 97, m.quoin, MAT_ASHLAR);
  g.box(b + 1, GRADE, 115, b + 3, GRADE + 35, 117, m.quoin, MAT_ASHLAR);
  g.box(b - 4, GRADE + 35, 94, b + 4, GRADE + 38, 118, m.quoin, MAT_ASHLAR);

  // Winepress Unloading Hatch & Inclined Oak Chute
  g.clearBox(b - 5, GRADE + 10, 61, b + 3, GRADE + 26, 73);
  g.box(b + 1, GRADE + 6, 57, b + 4, GRADE + 28, 60, m.quoin, MAT_ASHLAR);
  g.box(b + 1, GRADE + 6, 74, b + 4, GRADE + 28, 77, m.quoin, MAT_ASHLAR);
  g.box(b - 4, GRADE + 27, 56, b + 5, GRADE + 31, 78, m.quoin, MAT_ASHLAR);
  g.box(b + 1, GRADE + 32, 57, b + 4, GRADE + 33, 77, m.roofAlt, MAT_TILE);
  for (let dx = -4; dx <= 10; dx += 1) {
    const chuteY = GRADE + 9 + Math.max(0, Math.round((dx + 4) * 0.45));
    g.box(b + dx, chuteY, 61, b + dx, chuteY + 1, 73, m.plank, MAT_TIMBER);
    g.box(b + dx, chuteY + 2, 60, b + dx, chuteY + 4, 61, m.timber, MAT_TIMBER);
    g.box(b + dx, chuteY + 2, 73, b + dx, chuteY + 4, 74, m.timber, MAT_TIMBER);
  }
  g.box(b + 5, GRADE + 16, 62, b + 5, GRADE + 24, 72, m.plank, MAT_TIMBER);
  g.box(b + 5, GRADE + 18, 61, b + 6, GRADE + 18, 73, m.iron, MAT_FORGED);
  g.box(b + 5, GRADE + 23, 61, b + 6, GRADE + 23, 73, m.iron, MAT_FORGED);

  // Outdoor Fixed Stone-Pedestal Oak Screw Winepress & Strictly DRY Stone Must-Guiding Trough
  g.box(196, GRADE, 56, 218, GRADE + 6, 78, m.quoin, MAT_ASHLAR);
  g.clearBox(198, GRADE + 5, 58, 216, GRADE + 6, 76);
  g.box(b + 1, GRADE, 80, 197, GRADE + 5, 86, m.quoin, MAT_ASHLAR);
  g.clearBox(b - 4, GRADE + 3, 82, 197, GRADE + 6, 84);
  g.box(b - 4, GRADE + 2, 82, 197, GRADE + 2, 84, m.plinthXY, MAT_STONE); // dry carved stone channel floor
  g.box(200, GRADE + 5, 60, 214, GRADE + 18, 74, m.plank, MAT_TIMBER);
  g.box(199, GRADE + 8, 59, 215, GRADE + 9, 75, m.iron, MAT_FORGED);
  g.box(199, GRADE + 15, 59, 215, GRADE + 16, 75, m.iron, MAT_FORGED);
  g.box(197, GRADE + 6, 65, 199, GRADE + 32, 69, m.timber, MAT_TIMBER);
  g.box(215, GRADE + 6, 65, 217, GRADE + 32, 69, m.timber, MAT_TIMBER);
  g.box(196, GRADE + 29, 64, 218, GRADE + 32, 70, m.timber, MAT_TIMBER);
  g.box(206, GRADE + 19, 66, 208, GRADE + 37, 68, m.iron, MAT_FORGED);
  g.box(201, GRADE + 24, 66, 216, GRADE + 25, 68, m.timber, MAT_TIMBER);

  // Grapevine Pergola Columns with 3-Tier Stepped Stone Plinths & 4-Way Diagonal Knee-Braces
  const pergolaXs = [208, 236];
  const pergolaZs = [49, 86, 118, 144];
  const beamY = GRADE + 41; // 55

  for (const pz of pergolaZs) {
    g.box(b + 1, beamY - 12, pz - 1, b + 3, beamY - 9, pz + 4, m.quoin, MAT_ASHLAR);
    stampTimberStrand(g, [[b + 2, beamY - 9, pz + 1], [b + 11, beamY, pz + 1]], m.timber, 1);
    g.box(b + 1, beamY + 1, pz, 240, beamY + 3, pz + 3, m.timber, MAT_TIMBER);
  }

  for (const px of pergolaXs) {
    g.box(px, beamY, 48, px + 3, beamY + 2, 148, m.timber, MAT_TIMBER);
    for (const postZ of pergolaZs) {
      g.box(px - 3, GRADE, postZ - 3, px + 6, GRADE + 2, postZ + 6, m.quoin, MAT_ASHLAR);
      g.box(px - 2, GRADE + 3, postZ - 2, px + 5, GRADE + 6, postZ + 5, m.wainscotXY, MAT_ASHLAR);
      g.box(px - 1, GRADE + 7, postZ - 1, px + 4, GRADE + 8, postZ + 4, m.quoin, MAT_ASHLAR);
      g.box(px - 1, GRADE + 9, postZ - 1, px + 4, GRADE + 9, postZ + 4, m.iron, MAT_FORGED);
      g.box(px, GRADE + 10, postZ, px + 3, beamY, postZ + 3, m.timber, MAT_TIMBER);

      if (postZ > 52) stampTimberStrand(g, [[px + 1, beamY - 10, postZ], [px + 1, beamY, postZ - 10]], m.timber, 1);
      if (postZ < 140) stampTimberStrand(g, [[px + 2, beamY - 10, postZ + 3], [px + 2, beamY, postZ + 13]], m.timber, 1);
      stampTimberStrand(g, [[px, beamY - 10, postZ + 1], [px - 9, beamY + 1, postZ + 1]], m.timber, 1);
      if (px < 230) stampTimberStrand(g, [[px + 3, beamY - 10, postZ + 2], [px + 12, beamY + 1, postZ + 2]], m.timber, 1);
    }
  }

  // Pergola rafters, gnarled climbing vine stems, lush foliage canopy (`MAT_FOLIAGE`) & hanging purple grapes
  for (let gz = 54; gz <= 144; gz += 12) {
    g.box(b + 2, beamY + 4, gz, 240, beamY + 5, gz + 1, m.plank, MAT_TIMBER);
  }
  stampTimberStrand(g, [[235, GRADE + 9, 85], [236, GRADE + 24, 89], [239, beamY + 4, 87]], m.plank, 1);
  stampTimberStrand(g, [[207, GRADE + 9, 117], [208, GRADE + 25, 121], [211, beamY + 4, 119]], m.plank, 1);

  // Organic layered grapevine mats weaving over rafters + draping tendrils & hanging grape clusters
  for (let vx = 185; vx <= 237; vx += 10) {
    for (let vz = 54; vz <= 142; vz += 11) {
      const h = ((vx * 7 + vz * 13) % 11);
      if (h < 2) continue; // natural dappled sunlight gaps between vines
      const ox = (h % 3) - 1;
      const oz = ((vx + vz) % 3) - 1;
      const rx = 5 + (h % 3);
      const rz = 5 + ((h >> 1) % 3);
      const topH = 2 + (h % 3);
      const colLeaf = (h & 1) === 0 ? m.foliageA : m.foliageB;
      g.box(vx + ox - rx, beamY + 5, vz + oz - rz, vx + ox + rx, beamY + 5 + topH, vz + oz + rz, colLeaf, MAT_FOLIAGE);
      if (h >= 7) {
        g.box(vx + ox - 3, beamY + 6 + topH, vz + oz - 3, vx + ox + 3, beamY + 7 + topH, vz + oz + 3, m.foliageB, MAT_FOLIAGE);
      }
      // Draping vine fringes along outer pergola edges
      if (vx >= 232 || vz <= 58 || vz >= 138) {
        const drape = 3 + (h % 4);
        g.box(vx + ox - 2, beamY + 5 - drape, vz + oz - 2, vx + ox + 2, beamY + 4, vz + oz + 2, m.foliageA, MAT_FOLIAGE);
      }
    }
  }
  for (let vx = 190; vx <= 234; vx += 14) {
    for (let vz = 60; vz <= 136; vz += 18) {
      const drop = 6 + ((vx + vz) % 3);
      stampHangingGrapeCluster(g, vx, beamY + 4, vz, drop, m, ((vx + vz) & 4) !== 0);
    }
  }

  // East 2F Facade: Glazed Manor Suite Window (#14), Barrel-Crest Relief, Loft Hoist & North Louver
  carveManorWindow(g, 'right', b, 128, y2Win, 7, 16, m, glassSpecs, glassTint);

  g.box(b + 1, y2Win + 1, 100, b + 3, y2Win + 15, 109, m.quoin, MAT_ASHLAR);
  g.box(b + 2, y2Win + 3, 102, b + 3, y2Win + 13, 107, m.plank, MAT_TIMBER);
  g.box(b + 3, y2Win + 5, 102, b + 3, y2Win + 5, 107, m.iron, MAT_FORGED);
  g.box(b + 3, y2Win + 11, 102, b + 3, y2Win + 11, 107, m.iron, MAT_FORGED);

  g.box(b + 1, floor2 + 5, 59, b + 3, floor2 + 6, 75, m.quoin, MAT_ASHLAR);
  g.box(b + 1, floor2 + 7, 60, b + 2, floor2 + 25, 61, m.timber, MAT_TIMBER);
  g.box(b + 1, floor2 + 7, 73, b + 2, floor2 + 25, 74, m.timber, MAT_TIMBER);
  g.box(b + 1, floor2 + 7, 62, b + 1, floor2 + 24, 72, m.plank, MAT_TIMBER);
  g.box(b + 2, floor2 + 11, 61, b + 2, floor2 + 11, 66, m.iron, MAT_FORGED);
  g.box(b + 2, floor2 + 20, 68, b + 2, floor2 + 20, 73, m.iron, MAT_FORGED);
  g.box(b - 2, floor2 + 27, 66, b + 10, floor2 + 29, 68, m.timber, MAT_TIMBER);
  stampTimberStrand(g, [[b + 2, floor2 + 22, 67], [b + 7, floor2 + 27, 67]], m.timber);
  g.box(b + 9, floor2 + 19, 67, b + 9, floor2 + 27, 67, m.iron, MAT_FORGED);

  g.box(b + 1, y2Win - 1, 33, b + 3, y2Win, 43, m.quoin, MAT_ASHLAR);
  g.box(b + 1, y2Win + 14, 33, b + 3, y2Win + 15, 43, m.quoin, MAT_ASHLAR);
  for (let ly = y2Win + 2; ly <= y2Win + 12; ly += 4) {
    g.box(b + 1, ly, 35, b + 2, ly, 41, m.shutter, MAT_TIMBER);
  }

  /* ==========================================================================
   * 9. Final Door/Stairwell Clearance Locks, Connectivity Prune & Handle Build
   * ======================================================================== */
  g.box(mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE - 1, d + 4, m.cobbleXZ, MAT_STONE);
  g.clearBox(mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 4);

  for (let s = 0; s < 14; s += 1) {
    const syTop = GRADE - 1 + (s + 1) * stairRise;
    const sz1 = sz - s * stairRun;
    const sz0 = sz1 - (stairRun - 1);
    g.clearBox(sx, syTop + 1, sz0, sx + stairWidth - 1, Math.min(PLATE - 1, syTop + 46), sz1);
  }
  g.clearBox(sx, midY + 1, 52, sx + stairWidth + 1, PLATE - 1, 67);
  for (let s = 0; s < 13; s += 1) {
    const syTop = midY + (s + 1) * stairRise;
    const sx0 = sx + stairWidth + 2 + s * stairRun;
    const sx1 = sx0 + (stairRun - 1);
    g.clearBox(sx0, syTop + 1, 52, sx1, PLATE - 1, 67);
  }
  g.clearBox(104, floor2 + 1, 48, 134, PLATE - 1, 72);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: Object.freeze([lx(vx), ly(gs.v), lz(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const ceil1 = r4((floor2 - 2 - GRADE) * VS);
  const ceil2 = r4((PLATE - floor2 - 1) * VS);
  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = r4((rx0 + rx1) * 0.5);
  const roomZ = r4((rz0 + rz1) * 0.5);
  const roomHx = r4(Math.max(1.5, (rx1 - rx0) * 0.5));
  const roomHz = r4(Math.max(1.5, (rz1 - rz0) * 0.5));

  const stairRect = Object.freeze({
    x: r4((sx + stairWidth * 0.5 - occ.cx) * VS),
    z: r4(((stairEndZ + sz) * 0.5 - occ.cz) * VS),
    hx: r4(stairWidth * 0.5 * VS),
    hz: r4((TREADS * 2) * VS),
  });

  const mainDoorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: r4(15 * VS),
    hz: r4(3 * VS),
  });

  const eastTerraceDoorRect = Object.freeze({
    x: lx(b - 1),
    z: lz(106),
    hx: r4(3 * VS),
    hz: r4(8 * VS),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall_1f',
        kind: 'blueprint_ground_hall',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([mainDoorRect, eastTerraceDoorRect]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_gallery_2f',
        kind: 'blueprint_upper_loft',
        floorId: 1,
        floorY: UPPER_M,
        ceiling: Math.max(2.65, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: partX + 20, z: 54, tag: 'wine_barrel_cellar', reservedOnly: true }),
      Object.freeze({ floor: 0, x: a + 52, z: 82, tag: 'manor_dining_hall', reservedOnly: true }),
      Object.freeze({ floor: 1, x: partX + 18, z: 56, tag: 'lord_canopy_bedchamber', reservedOnly: true }),
    ]),
  });

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Single-shift slope-ready plinth (guards against h.bounds === h.object3D.bounds alias)
  if (Array.isArray(h.object3D?.buffers)) {
    for (const buf of h.object3D.buffers) {
      if (buf?.positions) {
        for (let i = 1; i < buf.positions.length; i += 3) {
          buf.positions[i] += ORIGIN_Y;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
        buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
      }
    }
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  if (h.object3D) {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.groundOffsetY = 0;
  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = builtInteriorMeta;
  h.clothParts = clothParts;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
const _ROOMKIT_STATUS = 'enterable';
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => (s?.id === 'finish_trim' || s?.id === 'finish_trim_alt') && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.spec = spec;
    handle.moduleMeta = moduleMeta;
    handle.frontageSpec = frontageSpec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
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
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
