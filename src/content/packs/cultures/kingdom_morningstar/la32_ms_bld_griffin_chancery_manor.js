/**
 * @file src/content/packs/cultures/kingdom_morningstar/la32_ms_bld_griffin_chancery_manor.js
 * Unified Single Gold Version (Batch L2-Arch #29) — Dawncrest Civic Landmark:
 * `c3_ms_bld_griffin_chancery_manor` (狮鹫纹章政务庄园 / Morningstar Griffin Chancery Manor).
 *
 * Craft & Engineering Guarantees (`0.0625m` Teardown/SoD Parity):
 * - Zero `matte_voxel` (ID 29): 100% canonical semantic materials (`stone`, `ashlar`, `plaster`,
 *   `timber`, `tile`, `foliage`, `forged_metal`, `iron`, `brass`, `emissive_lamp`).
 * - Replaced legacy `lockRoof()` with explicit semantic royal-blue glazed tile pitched roof loops,
 *   crimson ridge cresting, exposed dark-oak rafter tails, and front/rear mansard dormers carved
 *   cleanly after roof assembly.
 * - Dual unobstructed walk-through portals on South (+Z) heraldic gatehouse portico (with gilded
 *   Griffin Shield Crest & 2F stone balustrade balcony) and North (-Z) arched garden entrance,
 *   paired with continuous 1F -> 2F oak staircase, West grand hearth with continuous hollow vertical
 *   through-flue, East cloistered archive wing, and 100% dry closed-shell SE forecourt fountain basin
 *   (`fluidContainers` + `fluidSources`, 0 baked water voxels).
 * - Zero occluded glazing (`plane + 0.5 + sign * -3.0`), zero floating/reoriented/shifted/dropped
 *   cloth (4 crimson & azure banners mounted on solid window-free corner piers with forged-iron
 *   crossbars and contrasting brass collars at `t = -0.4, 0, +0.4`).
 * - Two separable canonical-material kinetic submeshes (`chancery_griffin_weathervane` rotating
 *   without `amplitude`, `chancery_portico_lantern` oscillating) with exact voxel offsets.
 * - Reconciled 6-socket `interactionSockets`, `atomicSpec`, `roomKit`, `fluidContainers`,
 *   `fluidSources`, and frozen 10-field `frontageSpec` exposed on all 5 canonical sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_ms_bld_griffin_chancery_manor';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const DIM_X = 204;
const DIM_Y = 184;
const DIM_Z = 172;
const GRADE = 16;
const ORIGIN_Y = 0;

const A = 32;
const B = 156;
const C = 30;
const D = 120;
const MID_X = 94;
const MID_Z = 75;
const FLOOR1 = 21; // 1.3125m above minY=0 (0.3125m above grade)
const FLOOR2 = 66; // 4.125m above minY=0
const PLATE = 104; // 6.5m above minY=0
const RISE = 36;
const RIDGE_Y = PLATE + RISE; // 140

const DOOR_HALF = 16; // 33 vox = 2.0625m clear width
const DOOR_H = 38; // 38 vox = 2.375m clear height

// Occupied envelope: X = 15..188 (174 vox = 10.875m, cx = 102.0), Z = 20..147 (128 vox = 8.0m, cz = 84.0)
const REF_CX = 102.0;
const REF_CZ = 84.0;
const r3 = (n) => +n.toFixed(3);
const r4 = (n) => +n.toFixed(4);
const toX = (vx) => r4((vx - REF_CX) * VS);
const toY = (vy) => r4(vy * VS);
const toZ = (vz) => r4((vz - REF_CZ) * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const VANE_NODE = 'chancery_griffin_weathervane';
const LANTERN_NODE = 'chancery_portico_lantern';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

// 100% Dry-masonry sculpted white-stone courtyard fountain basin in SE forecourt (x = 164..182, z = 98..116)
const COURTYARD_FOUNTAIN_BASIN = Object.freeze({
  id: 'chancery_courtyard_fountain_basin',
  kind: 'dry_masonry_ornamental_fountain',
  floorY: toY(GRADE + 4),
  rimY: toY(GRADE + 10),
  waterLevelY: toY(GRADE + 8),
  centerMeters: Object.freeze([toX(173), toY(GRADE + 7), toZ(107)]),
  sizeMeters: Object.freeze([0.875, 0.375, 0.875]),
  boundsMeters: Object.freeze({
    minX: toX(166),
    maxX: toX(180),
    minY: toY(GRADE + 4),
    maxY: toY(GRADE + 10),
    minZ: toZ(100),
    maxZ: toZ(114),
  }),
  bakedWaterVoxels: 0,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'chancery_courtyard_fountain_basin',
    kind: 'dry_masonry_ornamental_fountain',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 811,
    spillRimY: toY(GRADE + 10),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'chancery_courtyard_fountain_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toX(173), y: toY(GRADE + 10), z: toZ(107) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.44,
      }),
      Object.freeze({
        id: 'chancery_courtyard_fountain_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toX(173), y: toY(GRADE + 18), z: toZ(107) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'chancery_courtyard_fountain_spout',
    kind: 'fountain_spout',
    fluidKind: 'water',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: toX(173), y: toY(GRADE + 18), z: toZ(107) }),
    direction: Object.freeze({ x: 0, y: 1, z: 0 }),
    targetContainerId: 'chancery_courtyard_fountain_basin',
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(MID_X + 0.5), toY(RIDGE_Y + 4), toZ(MID_Z + 0.5)]),
    speed: 0.35,
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(MID_X + 0.5), toY(FLOOR2 - 2), toZ(D + 14.5)]),
    amplitude: 0.1,
    speed: 0.8,
  }),
]);

function makeSocket(sockId, approach, contact, exit, part = null) {
  const rec = {
    id: sockId,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const interactionSockets = Object.freeze([
  makeSocket('sock_chancery_front_portal', [toX(MID_X + 0.5), toY(FLOOR1), toZ(D + 26)], [toX(MID_X + 0.5), toY(FLOOR1), toZ(D + 2)], [toX(MID_X + 0.5), toY(FLOOR1), toZ(D - 10)]),
  makeSocket('sock_chancery_rear_portal', [toX(MID_X + 0.5), toY(FLOOR1), toZ(C - 12)], [toX(MID_X + 0.5), toY(FLOOR1), toZ(C - 2)], [toX(MID_X + 0.5), toY(FLOOR1), toZ(C + 10)]),
  makeSocket('sock_chancery_weathervane', [toX(MID_X + 0.5), toY(FLOOR2), toZ(MID_Z + 10)], [toX(MID_X + 0.5), toY(RIDGE_Y + 9), toZ(MID_Z + 0.5)], [toX(MID_X + 0.5), toY(FLOOR2), toZ(MID_Z + 14)], VANE_NODE),
  makeSocket('sock_chancery_portico_lantern', [toX(MID_X + 0.5), toY(FLOOR1), toZ(D + 22)], [toX(MID_X + 0.5), toY(FLOOR2 - 7), toZ(D + 14.5)], [toX(MID_X + 0.5), toY(FLOOR1), toZ(D + 24)], LANTERN_NODE),
  makeSocket('sock_chancery_courtyard_fountain', [toX(173), toY(GRADE + 2), toZ(122)], [toX(173), toY(GRADE + 10), toZ(114)], [toX(173), toY(GRADE + 2), toZ(126)]),
  makeSocket('sock_chancery_heraldic_plaque', [toX(MID_X + 0.5), toY(FLOOR1), toZ(D + 26)], [toX(MID_X + 0.5), toY(FLOOR2 + 4), toZ(D + 20)], [toX(MID_X + 0.5), toY(FLOOR1), toZ(D + 28)]),
]);

export const furnishingMeta = Object.freeze({
  category: 'griffin_chancery_manor',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'chancery_front_portal', kind: 'door', socket: 'sock_chancery_front_portal', at: Object.freeze([toX(MID_X + 0.5), toY(FLOOR1), toZ(D + 0.5)]) }),
    Object.freeze({ id: 'chancery_rear_portal', kind: 'door', socket: 'sock_chancery_rear_portal', at: Object.freeze([toX(MID_X + 0.5), toY(FLOOR1), toZ(C + 0.5)]) }),
    Object.freeze({ id: 'chancery_weathervane_spin', kind: 'control', node: VANE_NODE, socket: 'sock_chancery_weathervane', at: Object.freeze([toX(MID_X + 0.5), toY(RIDGE_Y + 9), toZ(MID_Z + 0.5)]) }),
    Object.freeze({ id: 'chancery_portico_lantern_light', kind: 'light', node: LANTERN_NODE, socket: 'sock_chancery_portico_lantern', at: Object.freeze([toX(MID_X + 0.5), toY(FLOOR2 - 7), toZ(D + 14.5)]) }),
    Object.freeze({ id: 'chancery_courtyard_fountain', kind: 'water', socket: 'sock_chancery_courtyard_fountain', at: Object.freeze([toX(173), toY(GRADE + 9), toZ(107)]) }),
    Object.freeze({ id: 'chancery_heraldic_crest_plaque', kind: 'text', socket: 'sock_chancery_heraldic_plaque', at: Object.freeze([toX(MID_X + 0.5), toY(FLOOR2 + 4), toZ(D + 20)]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.875,
  depthM: 8.0,
  storeyHeightsM: Object.freeze([r3((FLOOR2 - FLOOR1) * VS), r3((PLATE - FLOOR2) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'heraldic_gatehouse_portico_and_balcony_facade',
      planeCoordM: 4.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.875,
      flushFace: false,
      cornerType: 'morningstar_white_ashlar_quoin_and_half_timber',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'garden_arch_portal_and_dormer_facade',
      planeCoordM: -4.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.875,
      flushFace: false,
      cornerType: 'morningstar_white_ashlar_quoin_and_half_timber',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_great_hall_chimney_and_shuttered_elevation',
      planeCoordM: -5.4375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.0,
      flushFace: false,
      cornerType: 'morningstar_white_ashlar_quoin_and_half_timber',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_archive_wing_and_fountain_forecourt_elevation',
      planeCoordM: 5.4375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.0,
      flushFace: false,
      cornerType: 'morningstar_white_ashlar_quoin_and_half_timber',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_chancery_front_portal',
      portId: 'chancery_front_portal',
      role: 'south_heraldic_portico_portal',
      at: Object.freeze([toX(MID_X + 0.5), toY(FLOOR1), toZ(D + 0.5)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4((DOOR_HALF * 2 + 1) * VS),
      clearHeightM: r4(DOOR_H * VS),
      thresholdY: toY(FLOOR1),
    }),
    Object.freeze({
      socketId: 'sock_chancery_rear_portal',
      portId: 'chancery_rear_portal',
      role: 'north_garden_portal',
      at: Object.freeze([toX(MID_X + 0.5), toY(FLOOR1), toZ(C + 0.5)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: r4((DOOR_HALF * 2 + 1) * VS),
      clearHeightM: r4(DOOR_H * VS),
      thresholdY: toY(FLOOR1),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_morningstar_griffin_chancery_manor',
      minX: -5.4375,
      maxX: 5.4375,
      minZ: -4.0,
      maxZ: 4.0,
      baseY: 0,
      topY: toY(FLOOR1),
      profile: 'granite_courtyard_terrace_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'morningstar_white_ashlar_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_morningstar_white_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([toY(FLOOR1), toY(FLOOR2)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ivory_plaster_half_timber_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_morningstar_ivory_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([toY(FLOOR2), toY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_portico_lantern_west',
      kind: 'wrought_iron_portico_lantern',
      at: Object.freeze([toX(MID_X - 18), toY(FLOOR2 - 6), toZ(D + 15)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_portico_lantern_east',
      kind: 'wrought_iron_portico_lantern',
      at: Object.freeze([toX(MID_X + 18), toY(FLOOR2 - 6), toZ(D + 15)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_griffin_shield_crest',
      kind: 'gilded_griffin_heraldic_crest',
      at: Object.freeze([toX(MID_X + 0.5), toY(FLOOR2 + 4), toZ(D + 20)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 3.0625,
    }),
  ]),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_chancery_great_hall_hearth',
      roomId: 'chancery_reception_hall_1f',
      positionMeters: Object.freeze([toX(26), toY(FLOOR1 + 6), toZ(70)]),
      flueExitMeters: Object.freeze([toX(26), toY(152), toZ(70)]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '狮鹫纹章政务庄园',
  nameZh: '狮鹫纹章政务庄园',
  nameEn: 'Morningstar Griffin Chancery Manor',
  lore: '晨星王国白石双翼政务庄园，门楼拱券高悬鎏金狮鹫纹章徽盾与皇家旗幡，南北双向礼仪大门畅通直入，绛红脊饰配深蓝瓦折坡陡顶立有鎏金狮鹫风向标，西壁大厅壁炉贯通垂直石烟囱，东侧回廊档案厅前设干砌雕石喷泉池。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'griffin_chancery_manor',
  massingTopology: 'jettied_upper',
  stories: 2,
  floors: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  span: Object.freeze([174, 155, 128]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  doorClearWidthM: r4((DOOR_HALF * 2 + 1) * VS),
  waterBasin: COURTYARD_FOUNTAIN_BASIN,
  fluidContainers,
  fluidSources,
  facilities: FACILITIES,
  frontageSpec,
  tags: Object.freeze(['culture', 'morningstar', 'kingdom_morningstar', 'building', 'jettied_upper', 'chancery_manor']),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  polityId: spec.polityId,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: Object.freeze([toY(FLOOR1), toY(FLOOR2)]),
  walkable: true,
  storyHeightsMeters: Object.freeze([r4((FLOOR2 - FLOOR1) * VS), r4((PLATE - FLOOR2) * VS)]),
  doorBaseY: toY(FLOOR1),
  doorClearanceMeters: Object.freeze({ width: r4((DOOR_HALF * 2 + 1) * VS), height: r4(DOOR_H * VS) }),
  waterBasins: Object.freeze([COURTYARD_FOUNTAIN_BASIN]),
  fluidContainers,
  fluidSources,
  facilities: FACILITIES,
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR1,
    floor2: FLOOR2,
    plate: PLATE,
    rise: RISE,
    doorHalf: DOOR_HALF,
    doorH: DOOR_H,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'chancery_reception_hall_1f',
      name: '一层狮鹫政务正厅与档案廊',
      floor: 1,
      boundsMeters: Object.freeze({ minX: toX(A + 5), maxX: toX(B - 5), minY: toY(FLOOR1), maxY: toY(FLOOR2), minZ: toZ(C + 5), maxZ: toZ(D - 5) }),
      features: Object.freeze(['西墙贯通烟道大厅壁炉', '绛红皇家地毯与政务议事长案', '东翼档案卷宗回廊', '实心橡木礼仪楼梯']),
    }),
    Object.freeze({
      id: 'privy_council_chamber_2f',
      name: '二层枢密议事阁与纹章露台',
      floor: 2,
      boundsMeters: Object.freeze({ minX: toX(A + 5), maxX: toX(B - 5), minY: toY(FLOOR2), maxY: toY(PLATE), minZ: toZ(C + 5), maxZ: toZ(D - 5) }),
      features: Object.freeze(['门楼狮鹫徽盾观景阳台', '枢密圆桌与档案柜']),
    }),
  ]),
});

const COL = Object.freeze({
  plinthStone: 0x625c54,
  quoin: 0x8e867a,
  ashlar: 0xd8cec0,
  plaster: 0xeae3d5,
  cobble: 0x767068,
  darkOak: 0x483020,
  floorOak: 0x705030,
  royalBlueRoof: 0x264178,
  royalBlueDark: 0x1a2e58,
  crimsonTrim: 0x8e282e,
  azureShutter: 0x243f82,
  gildedGold: 0xd8a838,
  gildedBright: 0xebc052,
  iron: 0x2e3440,
  brick: 0x824434,
  foliage: 0x467432,
  foliageLight: 0x5c8f43,
  lanternGlow: 0xffd27a,
  hearthGlow: 0xff7e28,
});

function orthoPaint(kind, base, plane, stepU = 1, stepV = 1) {
  const fn = paint(kind, base, { plane });
  return (x, y, z) => {
    if (plane === 'xy') return fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, z & ~3);
    if (plane === 'zy') return fn(x & ~3, Math.floor(y / stepV) * stepV, Math.floor(z / stepU) * stepU);
    return fn(Math.floor(x / stepU) * stepU, y & ~3, Math.floor(z / stepV) * stepV);
  };
}

function buildPainters() {
  const roofA = orthoPaint('tile', COL.royalBlueRoof, 'xz', 2, 2);
  const roofB = orthoPaint('tile', COL.royalBlueDark, 'xz', 2, 2);
  return {
    plinthXY: orthoPaint('ashlar', COL.plinthStone, 'xy', 1, 1),
    plinthZY: orthoPaint('ashlar', COL.plinthStone, 'zy', 1, 1),
    cobbleXZ: orthoPaint('ashlar', COL.cobble, 'xz', 2, 2),
    quoinXY: orthoPaint('ashlar', COL.quoin, 'xy', 1, 1),
    quoinZY: orthoPaint('ashlar', COL.quoin, 'zy', 1, 1),
    ashlarXY: orthoPaint('ashlar', COL.ashlar, 'xy', 1, 1),
    ashlarZY: orthoPaint('ashlar', COL.ashlar, 'zy', 1, 1),
    plasterXY: orthoPaint('plaster', COL.plaster, 'xy', 1, 1),
    plasterZY: orthoPaint('plaster', COL.plaster, 'zy', 1, 1),
    darkOak: orthoPaint('timber', COL.darkOak, 'xy', 2, 2),
    floorOakXZ: orthoPaint('timber', COL.floorOak, 'xz', 2, 2),
    azureShutter: orthoPaint('timber', COL.azureShutter, 'xy', 2, 2),
    crimsonTile: orthoPaint('tile', COL.crimsonTrim, 'xz', 2, 2),
    brickZY: orthoPaint('ashlar', COL.brick, 'zy', 1, 1),
    foliage: (x, y, z) => ((x + y + z) % 3 === 0 ? COL.foliageLight : COL.foliage),
    royalRoof: (x, y, z) => (Math.floor(y / 3) % 2 === 0 ? roofA(x, y, z) : roofB(x, y, z)),
    royalRoofDark: roofB,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colOrFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  g.box(xa, ya, za, xb, yb, zb, colOrFn, mat);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      clearBox(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function addManorWindow(g, face, plane, u0, u1, y0, y1, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const quoin = side ? P.quoinZY : P.quoinXY;
  const uCenter = Math.floor((u0 + u1) * 0.5);

  // 1. Stone sill, header, oak jambs & royal-azure louvered shutters FIRST
  stamp(u0 - 2, y0 - 2, -2, u1 + 2, y0 - 1, 3, quoin, MAT_ASHLAR);
  stamp(u0 - 2, y1 + 1, -2, u1 + 2, y1 + 2, 3, quoin, MAT_ASHLAR);
  stamp(u0 - 1, y0, -2, u0, y1, 1, P.darkOak, MAT_TIMBER);
  stamp(u1, y0, -2, u1 + 1, y1, 1, P.darkOak, MAT_TIMBER);
  stamp(u0 - 4, y0, 1, u0 - 2, y1, 2, P.azureShutter, MAT_TIMBER);
  stamp(u1 + 2, y0, 1, u1 + 4, y1, 2, P.azureShutter, MAT_TIMBER);

  // 2. Carve deep unobstructed aperture AFTER outer surround
  const c0 = side ? [plane + sign * -8, y0, u0 + 1] : [u0 + 1, y0, plane + sign * -8];
  const c1 = side ? [plane + sign * 2, y1, u1 - 1] : [u1 - 1, y1, plane + sign * 2];
  clearBox(g, c0[0], c0[1], c0[2], c1[0], c1[1], c1[2]);

  // 3. Exterior dark-oak cross mullion at d = -1..0
  const yMid = Math.floor((y0 + y1) * 0.5);
  stamp(uCenter, y0, -1, uCenter, y1, 0, P.darkOak, MAT_TIMBER);
  stamp(u0 + 1, yMid, -1, u1 - 1, yMid, 0, P.darkOak, MAT_TIMBER);

  // 4. Translucent glass pane cleanly inside open reveal at d = -3.0 with +0.5 center offset
  glassSpecs.push({
    face,
    plane,
    u: (u0 + u1 + 1) * 0.5,
    v: (y0 + y1 + 1) * 0.5,
    d: -3.0,
    size: [r4((u1 - u0 - 2) * VS), r4((y1 - y0 - 1) * VS)],
    tint: 0xdce8f4,
    opacity: 0.42,
  });
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, COL.iron, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, COL.iron, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, COL.iron, MAT_IRON);
  // Contrasting brass collars at t = -0.4, 0, +0.4 guarantee 0.00 vox cloth pin gap
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, COL.gildedGold, MAT_BRASS);
  }
}

function drawCourtyardLantern(g, cx, topY, cz) {
  fillBox(g, cx, topY - 2, cz, cx, topY, cz, COL.iron, MAT_IRON);
  fillBox(g, cx - 2, topY - 3, cz - 2, cx + 2, topY - 3, cz + 2, COL.iron, MAT_IRON);
  fillBox(g, cx - 1, topY - 7, cz - 1, cx + 1, topY - 4, cz + 1, COL.lanternGlow, MAT_LAMP);
  fillBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 8, cz + 2, COL.iron, MAT_IRON);
}

// Separable canonical-material kinetic submeshes
function buildWeathervaneSubGrid() {
  const sg = new VoxelCraftGrid(14, 10, 4, { voxelSizeMeters: VS });
  sg.box(6, 0, 1, 7, 9, 2, COL.iron, MAT_IRON);
  sg.box(1, 5, 1, 12, 6, 2, COL.gildedBright, MAT_BRASS);
  sg.box(9, 4, 1, 13, 7, 2, COL.gildedGold, MAT_BRASS);
  sg.box(0, 4, 1, 3, 7, 2, COL.crimsonTrim, MAT_TILE);
  return sg;
}

function buildPorticoLanternSubGrid() {
  const sg = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
  sg.box(2, 7, 2, 3, 9, 3, COL.iron, MAT_IRON);
  sg.box(1, 6, 1, 4, 6, 4, COL.iron, MAT_METAL);
  sg.box(1, 2, 1, 4, 5, 4, COL.lanternGlow, MAT_LAMP);
  for (const dx of [1, 4]) {
    for (const dz of [1, 4]) {
      sg.box(dx, 2, dz, dx, 5, dz, COL.iron, MAT_IRON);
    }
  }
  sg.box(1, 1, 1, 4, 1, 4, COL.gildedGold, MAT_BRASS);
  sg.box(2, 0, 2, 3, 0, 3, COL.gildedGold, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, centerWorldMeters, pivotMeters, voxelOffset, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'center',
  });
  const [cx, cy, cz] = centerWorldMeters;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += cx;
      pos[i + 1] += cy;
      pos[i + 2] += cz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + cx);
      buf.bounds.min.y = r4(buf.bounds.min.y + cy);
      buf.bounds.min.z = r4(buf.bounds.min.z + cz);
      buf.bounds.max.x = r4(buf.bounds.max.x + cx);
      buf.bounds.max.y = r4(buf.bounds.max.y + cy);
      buf.bounds.max.z = r4(buf.bounds.max.z + cz);
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: subHandle.bounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, pivot: pivotMeters },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = buildPainters();
  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GRANITE FOUNDATION TERRACE & WHITE-STONE CHANCERY MANOR SHELL
  // =========================================================================
  fillBox(g, 16, 0, 20, 186, GRADE - 1, 146, P.plinthXY, MAT_STONE);
  fillBox(g, 16, 0, 20, 20, GRADE - 1, 146, P.plinthZY, MAT_STONE);
  fillBox(g, 182, 0, 20, 186, GRADE - 1, 146, P.plinthZY, MAT_STONE);
  clearBox(g, 24, 3, 28, 178, GRADE - 3, 138);
  fillBox(g, 18, GRADE, 22, 184, GRADE + 1, 144, P.cobbleXZ, MAT_ASHLAR);
  fillBox(g, A - 4, GRADE + 1, C - 4, B + 4, FLOOR1 - 1, D + 4, P.quoinXY, MAT_ASHLAR);
  fillBox(g, A + 4, FLOOR1 - 1, C + 4, B - 4, FLOOR1 - 1, D - 4, P.floorOakXZ, MAT_TIMBER);

  // 1F Warm-White Dressed Ashlar Masonry (orthogonal xy/zy skins)
  fillBox(g, A, FLOOR1, C, B, FLOOR2 - 1, C + 4, P.ashlarXY, MAT_ASHLAR);
  fillBox(g, A, FLOOR1, D - 4, B, FLOOR2 - 1, D, P.ashlarXY, MAT_ASHLAR);
  fillBox(g, A, FLOOR1, C, A + 4, FLOOR2 - 1, D, P.ashlarZY, MAT_ASHLAR);
  fillBox(g, B - 4, FLOOR1, C, B, FLOOR2 - 1, D, P.ashlarZY, MAT_ASHLAR);

  // 2F Ivory Plaster Half-Timber Council Hall (orthogonal xy/zy skins)
  fillBox(g, A, FLOOR2, C, B, PLATE, C + 4, P.plasterXY, MAT_PLASTER);
  fillBox(g, A, FLOOR2, D - 4, B, PLATE, D, P.plasterXY, MAT_PLASTER);
  fillBox(g, A, FLOOR2, C, A + 4, PLATE, D, P.plasterZY, MAT_PLASTER);
  fillBox(g, B - 4, FLOOR2, C, B, PLATE, D, P.plasterZY, MAT_PLASTER);
  fillBox(g, A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D - 5, P.floorOakXZ, MAT_TIMBER);

  // Horizontal Molded Quoin Stringcourses & Dark-Oak Timber Belt Mouldings
  for (const [cy, ch, col, mat] of [
    [FLOOR2 - 2, 3, P.quoinXY, MAT_ASHLAR],
    [FLOOR2 + 1, 2, P.darkOak, MAT_TIMBER],
    [PLATE - 3, 3, P.darkOak, MAT_TIMBER],
  ]) {
    fillBox(g, A - 2, cy, C - 2, B + 2, cy + ch - 1, C + 1, col, mat);
    fillBox(g, A - 2, cy, D - 1, B + 2, cy + ch - 1, D + 2, col, mat);
    fillBox(g, A - 2, cy, C - 2, A + 1, cy + ch - 1, D + 2, col, mat);
    fillBox(g, B - 1, cy, C - 2, B + 2, cy + ch - 1, D + 2, col, mat);
  }

  // Half-Timber 2F Vertical Studs & Eave Corbel Brackets
  for (let x = A + 6; x <= B - 6; x += 14) {
    fillBox(g, x, FLOOR2 + 2, D, x + 1, PLATE - 3, D + 1, P.darkOak, MAT_TIMBER);
    fillBox(g, x, FLOOR2 + 2, C - 1, x + 1, PLATE - 3, C, P.darkOak, MAT_TIMBER);
    fillBox(g, x, PLATE - 5, D + 1, x + 1, PLATE - 3, D + 3, P.darkOak, MAT_TIMBER);
    fillBox(g, x, PLATE - 5, C - 3, x + 1, PLATE - 3, C - 1, P.darkOak, MAT_TIMBER);
  }
  for (let z = C + 8; z <= D - 8; z += 14) {
    fillBox(g, A - 1, FLOOR2 + 2, z, A, PLATE - 3, z + 1, P.darkOak, MAT_TIMBER);
    fillBox(g, B, FLOOR2 + 2, z, B + 1, PLATE - 3, z + 1, P.darkOak, MAT_TIMBER);
  }

  // Stepped Stone Buttresses on all 4 facades (corner piers widened to support heraldic banners)
  const frontStamp = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);
  for (const bx of [A + 7, MID_X - 24, MID_X + 24, B - 7]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: P.quoinXY, trim: P.ashlarXY });
    steppedPier(rearStamp, { center: bx, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: P.quoinXY, trim: P.ashlarXY });
  }
  for (const bz of [C + 10, MID_Z, D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: P.quoinZY, trim: P.ashlarZY });
    steppedPier(rightStamp, { center: bz, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: P.quoinZY, trim: P.ashlarZY });
  }

  // =========================================================================
  // 2. SOUTH (+Z) HERALDIC GATEHOUSE PORTICO & NORTH (-Z) GARDEN PORTAL
  // =========================================================================
  // Carve BOTH South (+Z) and North (-Z) unobstructed walk-through portals
  clearBox(g, MID_X - DOOR_HALF, FLOOR1, D - 6, MID_X + DOOR_HALF, FLOOR1 + DOOR_H, D + 4);
  clearBox(g, MID_X - DOOR_HALF, FLOOR1, C - 4, MID_X + DOOR_HALF, FLOOR1 + DOOR_H, C + 6);

  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1 + DOOR_H - 13,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: P.quoinXY,
    joint: P.plinthXY,
    key: COL.gildedGold,
  });
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1 + DOOR_H - 13,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: P.quoinXY,
    joint: P.plinthXY,
    key: COL.gildedGold,
  });

  // North (-Z) Garden Portal Stone Canopy Hood & Approach Steps
  fillBox(g, MID_X - 20, GRADE + 1, C - 8, MID_X + 20, FLOOR1 - 1, C - 1, P.quoinXY, MAT_ASHLAR);
  fillBox(g, MID_X - 18, GRADE + 1, C - 10, MID_X + 18, FLOOR1 - 3, C - 9, P.ashlarXY, MAT_ASHLAR);
  fillBox(g, MID_X - 20, FLOOR2 - 3, C - 6, MID_X + 20, FLOOR2, C - 1, P.quoinXY, MAT_ASHLAR);
  fillBox(g, MID_X - 20, FLOOR2 + 1, C - 6, MID_X + 20, FLOOR2 + 2, C - 1, P.royalRoofDark, MAT_TILE);

  // Projecting South White-Stone Gatehouse Portico (z = D+1..D+18) + Grand Approach Steps
  fillBox(g, MID_X - 24, GRADE + 1, D + 1, MID_X + 24, FLOOR1 - 1, D + 18, P.quoinXY, MAT_ASHLAR);
  for (let s = 0; s < 3; s += 1) {
    fillBox(g, MID_X - 20, GRADE + 1, D + 19 + s * 2, MID_X + 20, FLOOR1 - 1 - s, D + 20 + s * 2, P.ashlarXY, MAT_ASHLAR);
  }
  for (const px of [MID_X - 22, MID_X + 22]) {
    fillBox(g, px - 2, FLOOR1, D + 13, px + 2, FLOOR2 - 2, D + 17, P.ashlarXY, MAT_ASHLAR);
    fillBox(g, px - 3, FLOOR1, D + 12, px + 3, FLOOR1 + 4, D + 18, P.quoinXY, MAT_ASHLAR);
    fillBox(g, px - 3, FLOOR2 - 4, D + 12, px + 3, FLOOR2 - 1, D + 18, P.quoinXY, MAT_ASHLAR);
  }
  // Portico Entablature, 2F Stone Balcony Balustrade & Gilded Griffin Heraldic Shield Crest
  fillBox(g, MID_X - 24, FLOOR2 - 2, D + 1, MID_X + 24, FLOOR2 + 1, D + 18, P.ashlarXY, MAT_ASHLAR);
  fillBox(g, MID_X - 24, FLOOR2 + 2, D + 16, MID_X + 24, FLOOR2 + 11, D + 18, P.quoinXY, MAT_ASHLAR);
  for (let bx = MID_X - 20; bx <= MID_X + 20; bx += 6) {
    clearBox(g, bx, FLOOR2 + 3, D + 16, bx + 2, FLOOR2 + 9, D + 18);
  }
  // Sculpted Gilded-Gold & Crimson Griffin Heraldic Shield centered on Portico Entablature
  fillBox(g, MID_X - 7, FLOOR2 - 3, D + 18, MID_X + 7, FLOOR2 + 11, D + 19, COL.gildedGold, MAT_BRASS);
  fillBox(g, MID_X - 5, FLOOR2 - 1, D + 19, MID_X + 5, FLOOR2 + 9, D + 20, P.crimsonTile, MAT_TILE);
  fillBox(g, MID_X - 3, FLOOR2 + 1, D + 20, MID_X + 3, FLOOR2 + 7, D + 20, COL.gildedBright, MAT_BRASS);
  // Flanking wrought-iron portico lanterns (central hanging lantern is separable kinetic child LANTERN_NODE)
  drawCourtyardLantern(g, MID_X - 18, FLOOR2 - 3, D + 15);
  drawCourtyardLantern(g, MID_X + 18, FLOOR2 - 3, D + 15);

  // 4 Morningstar Royal Crimson & Azure Heraldic Banners anchored on solid window-free corner piers
  // Corner piers at x = 39 (A..A+13) and x = 149 (B-13..B); banner width = 0.50m (8 vox <= 14 vox solid pier)
  const banW = 0.5;
  const banH = 1.125;
  const banRodY = FLOOR2 - 2; // 64 -> hangs y = 46..64 (+2.875m..+4.0m), 100% solid pier backing
  for (const [bId, face, plane, bCx, outD, rotY, tint, phase] of [
    ['chancery_banner_sw', 'front', D, 39, 3, 0, COL.crimsonTrim, 0.25],
    ['chancery_banner_se', 'front', D, 149, 3, 0, COL.azureShutter, 1.35],
    ['chancery_banner_nw', 'rear', C, 39, 3, Math.PI, COL.azureShutter, 2.45],
    ['chancery_banner_ne', 'rear', C, 149, 3, Math.PI, COL.crimsonTrim, 3.55],
  ]) {
    addBannerMount(g, face, plane, bCx, banRodY, 4, outD);
    const sign = face === 'rear' ? -1 : 1;
    const barZ = plane + sign * (outD + 1) + 0.5;
    clothSpecs.push({
      id: bId,
      pos: [bCx + 0.5, banRodY + 0.5 - (banH * 0.5) / VS, barZ],
      rotation: [0, rotY, 0],
      size: [banW, banH],
      tint,
      pin: 'top',
      amplitude: 0.06,
      phase,
    });
  }

  // =========================================================================
  // 3. WEST (-X) CHANCERY GREAT-HALL FIREPLACE & TRUE VERTICAL STONE CHIMNEY
  // =========================================================================
  fillBox(g, 17, 0, 58, A + 2, FLOOR1 + 26, 82, P.ashlarZY, MAT_ASHLAR);
  fillBox(g, 16, FLOOR1, 57, A + 2, FLOOR1 + 5, 83, P.quoinZY, MAT_ASHLAR);
  fillBox(g, 19, FLOOR1 + 27, 60, A, FLOOR2 + 16, 80, P.brickZY, MAT_ASHLAR);
  fillBox(g, 20, FLOOR2 + 17, 63, 31, 152, 77, P.ashlarZY, MAT_ASHLAR);
  fillBox(g, 19, 151, 62, 32, 154, 78, P.quoinZY, MAT_ASHLAR);
  clearBox(g, 23, FLOOR1 + 5, 64, A + 6, FLOOR1 + 19, 76);
  fillBox(g, 23, FLOOR1 + 4, 65, 34, FLOOR1 + 6, 75, COL.hearthGlow, MAT_LAMP);
  // True uninterrupted hollow vertical through-flue straight out open chimney crown
  clearBox(g, 23, FLOOR1 + 7, 67, 29, 156, 73);

  // =========================================================================
  // 4. EAST (+X) ARCHIVE ARCADE WING & DRY COURTYARD FOUNTAIN BASIN (0 WATER)
  // =========================================================================
  const ex0 = B + 1;
  const ex1 = 186;
  const ez0 = 34;
  const ez1 = 92;
  fillBox(g, ex0, FLOOR1, ez0, ex1, FLOOR2 + 2, ez1, P.ashlarZY, MAT_ASHLAR);
  clearBox(g, B - 4, FLOOR1, ez0 + 6, ex1 - 5, FLOOR2 - 4, ez1 - 6);
  // Pitched royal-blue glazed tile roof with crimson ridge over East Archive Wing
  for (let dz = 0; dz <= 29; dz += 1) {
    const ry = FLOOR2 + 2 + Math.floor(dz / 2);
    fillBox(g, B, ry, ez0 - 2 + dz, ex1 + 2, ry + 2, ez0 - 2 + dz, P.royalRoof, MAT_TILE);
    fillBox(g, B, ry, ez1 + 2 - dz, ex1 + 2, ry + 2, ez1 + 2 - dz, P.royalRoof, MAT_TILE);
  }
  fillBox(g, B, FLOOR2 + 17, Math.floor((ez0 + ez1) / 2) - 1, ex1 + 2, FLOOR2 + 19, Math.floor((ez0 + ez1) / 2) + 1, P.crimsonTile, MAT_TILE);
  addManorWindow(g, 'right', ex1, ez0 + 16, ez1 - 16, FLOOR1 + 14, FLOOR1 + 34, P, glassSpecs);

  // 100% Dry Sculpted White-Stone Courtyard Fountain Basin in SE Forecourt (0 baked water voxels)
  fillBox(g, 164, GRADE + 1, 98, 182, GRADE + 10, 116, P.ashlarXY, MAT_ASHLAR);
  fillBox(g, 163, GRADE + 9, 97, 183, GRADE + 10, 117, P.quoinXY, MAT_ASHLAR);
  clearBox(g, 166, GRADE + 4, 100, 180, GRADE + 12, 114);
  fillBox(g, 171, GRADE + 4, 105, 175, GRADE + 15, 109, P.quoinXY, MAT_ASHLAR);
  fillBox(g, 172, GRADE + 16, 106, 174, GRADE + 18, 108, COL.gildedGold, MAT_BRASS);

  // Trimmed courtyard boxwood hedges flanking forecourt (`MAT_FOLIAGE`)
  fillBox(g, A - 12, GRADE + 2, D + 4, A - 4, GRADE + 10, D + 14, P.foliage, MAT_FOLIAGE);
  fillBox(g, A - 12, GRADE + 2, C - 10, A - 4, GRADE + 9, C - 2, P.foliage, MAT_FOLIAGE);

  // =========================================================================
  // 5. EXPLICIT SEMANTIC ROYAL-BLUE HIPPED ROOF & MANSARD DORMERS (ZERO lockRoof)
  // =========================================================================
  const over = 6;
  const rx0 = A - over;
  const rx1 = B + over;
  const rz0 = C - over;
  const rz1 = D + over;
  const halfZ = (rz1 - rz0) * 0.5;
  for (let y = PLATE - 1; y <= RIDGE_Y; y += 1) {
    const t = Math.max(0, (y - PLATE) / RISE);
    const insetZ = Math.round(t * (halfZ - 2));
    const insetX = Math.round(t * 26);
    const xa = rx0 + insetX;
    const xb = rx1 - insetX;
    const za = rz0 + insetZ;
    const zb = rz1 - insetZ;
    if (xa >= xb || za >= zb) break;
    fillBox(g, xa, y, za, xb, y, za + 3, P.royalRoof, MAT_TILE);
    fillBox(g, xa, y, zb - 3, xb, y, zb, P.royalRoof, MAT_TILE);
    fillBox(g, xa, y, za, xa + 3, y, zb, P.royalRoof, MAT_TILE);
    fillBox(g, xb - 3, y, za, xb, y, zb, P.royalRoof, MAT_TILE);
  }
  // Crimson ridge cresting & stationary weathervane pedestal (weathervane attached as separable kinetic child)
  fillBox(g, MID_X - 38, RIDGE_Y, MID_Z - 2, MID_X + 38, RIDGE_Y + 3, MID_Z + 2, P.crimsonTile, MAT_TILE);
  fillBox(g, MID_X - 1, RIDGE_Y + 3, MID_Z - 1, MID_X + 1, RIDGE_Y + 5, MID_Z + 1, COL.iron, MAT_IRON);

  // Exposed dark-oak rafter tails under main eaves
  for (let x = A; x <= B; x += 10) {
    fillBox(g, x, PLATE - 3, D + 1, x + 1, PLATE - 1, D + over - 1, P.darkOak, MAT_TIMBER);
    fillBox(g, x, PLATE - 3, C - over + 1, x + 1, PLATE - 1, C - 1, P.darkOak, MAT_TIMBER);
  }
  for (let z = C; z <= D; z += 10) {
    fillBox(g, A - over + 1, PLATE - 3, z, A - 1, PLATE - 1, z + 1, P.darkOak, MAT_TIMBER);
    fillBox(g, B + 1, PLATE - 3, z, B + over - 1, PLATE - 1, z + 1, P.darkOak, MAT_TIMBER);
  }

  // Front & Rear Mansard Dormers (explicit semantic roof + deep cavity clear AFTER roof assembly)
  for (const [face, dz0, dz1, dWall] of [
    ['front', D - 14, D + 4, D + 4],
    ['rear', C - 4, C + 14, C - 4],
  ]) {
    fillBox(g, MID_X - 12, PLATE - 1, dz0, MID_X + 12, PLATE + 17, dz1, P.plasterXY, MAT_PLASTER);
    clearBox(g, MID_X - 8, PLATE, dz0 - 2, MID_X + 8, PLATE + 14, dz1 + 2);
    // Re-close dormer face wall before window carving
    if (face === 'front') {
      fillBox(g, MID_X - 12, PLATE - 1, dWall - 3, MID_X + 12, PLATE + 17, dWall, P.plasterXY, MAT_PLASTER);
    } else {
      fillBox(g, MID_X - 12, PLATE - 1, dWall, MID_X + 12, PLATE + 17, dWall + 3, P.plasterXY, MAT_PLASTER);
    }
    // Semantic pitched dormer gable roof
    for (let dy = 0; dy <= 10; dy += 1) {
      const halfX = Math.max(1, Math.round((1 - dy / 10) * 14));
      fillBox(g, MID_X - halfX, PLATE + 18 + dy, dz0 - 2, MID_X + halfX, PLATE + 18 + dy, dz1 + 2, P.royalRoofDark, MAT_TILE);
    }
    fillBox(g, MID_X - 1, PLATE + 28, dz0 - 2, MID_X + 1, PLATE + 29, dz1 + 2, P.crimsonTile, MAT_TILE);
    addManorWindow(g, face, dWall, MID_X - 6, MID_X + 6, PLATE + 2, PLATE + 14, P, glassSpecs);
  }

  // =========================================================================
  // 6. RECESSED ZERO-OCCLUSION WINDOWS & 2-STORY WALKABLE CHANCERY INTERIOR
  // =========================================================================
  // South (+Z) 1F & 2F windows (positioned cleanly between corner banner piers and central portico)
  addManorWindow(g, 'front', D, 52, 64, FLOOR1 + 14, FLOOR1 + 36, P, glassSpecs);
  addManorWindow(g, 'front', D, 124, 136, FLOOR1 + 14, FLOOR1 + 36, P, glassSpecs);
  addManorWindow(g, 'front', D, 52, 64, FLOOR2 + 8, FLOOR2 + 28, P, glassSpecs);
  addManorWindow(g, 'front', D, MID_X - 8, MID_X + 8, FLOOR2 + 8, FLOOR2 + 28, P, glassSpecs);
  addManorWindow(g, 'front', D, 124, 136, FLOOR2 + 8, FLOOR2 + 28, P, glassSpecs);

  // North (-Z) 1F & 2F windows
  addManorWindow(g, 'rear', C, 52, 64, FLOOR1 + 14, FLOOR1 + 36, P, glassSpecs);
  addManorWindow(g, 'rear', C, 124, 136, FLOOR1 + 14, FLOOR1 + 36, P, glassSpecs);
  addManorWindow(g, 'rear', C, 52, 64, FLOOR2 + 8, FLOOR2 + 28, P, glassSpecs);
  addManorWindow(g, 'rear', C, MID_X - 8, MID_X + 8, FLOOR2 + 8, FLOOR2 + 28, P, glassSpecs);
  addManorWindow(g, 'rear', C, 124, 136, FLOOR2 + 8, FLOOR2 + 28, P, glassSpecs);

  // West (-X) 1F & 2F windows (flanking hearth stack z = 57..83)
  addManorWindow(g, 'left', A, C + 10, C + 24, FLOOR1 + 14, FLOOR1 + 36, P, glassSpecs);
  addManorWindow(g, 'left', A, D - 24, D - 10, FLOOR1 + 14, FLOOR1 + 36, P, glassSpecs);
  addManorWindow(g, 'left', A, C + 10, C + 24, FLOOR2 + 8, FLOOR2 + 28, P, glassSpecs);
  addManorWindow(g, 'left', A, D - 24, D - 10, FLOOR2 + 8, FLOOR2 + 28, P, glassSpecs);

  // East (+X) 2F windows above Archive Wing
  addManorWindow(g, 'right', B, C + 12, C + 26, FLOOR2 + 8, FLOOR2 + 28, P, glassSpecs);
  addManorWindow(g, 'right', B, D - 26, D - 12, FLOOR2 + 8, FLOOR2 + 28, P, glassSpecs);

  // 1F Interior Royal Crimson Carpet Runner, Council Table & Continuous 15-Step Oak Staircase
  fillBox(g, MID_X - 8, FLOOR1 - 1, C + 6, MID_X + 8, FLOOR1 - 1, D - 6, P.crimsonTile, MAT_TILE);
  fillBox(g, MID_X - 14, FLOOR1, C + 32, MID_X + 14, FLOOR1 + 10, C + 48, P.darkOak, MAT_TIMBER);
  fillBox(g, MID_X - 12, FLOOR1 + 10, C + 34, MID_X + 12, FLOOR1 + 11, C + 46, COL.gildedGold, MAT_BRASS);

  // Inset staircase 4 vox inward from East wall so East 2F windows remain 100% clear
  const stX0 = B - 24;
  const stX1 = B - 10;
  clearBox(g, stX0 - 1, FLOOR2 - 1, C + 40, stX1 + 1, FLOOR2 + 2, D - 10);
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1 + Math.floor(((i + 1) * (FLOOR2 - FLOOR1)) / 15);
    const sz0 = D - 14 - i * 2;
    fillBox(g, stX0, FLOOR1, sz0, stX1, sy - 1, sz0 + 1, P.darkOak, MAT_TIMBER);
    fillBox(g, stX0, sy, sz0, stX1, sy, sz0 + 1, P.floorOakXZ, MAT_TIMBER);
  }
  drawCourtyardLantern(g, MID_X, PLATE - 4, MID_Z);
  drawCourtyardLantern(g, MID_X, FLOOR2 - 4, MID_Z);

  // Final safety re-clear on BOTH portals, chimney flue & dry fountain cavity
  clearBox(g, MID_X - DOOR_HALF, FLOOR1, D - 6, MID_X + DOOR_HALF, FLOOR1 + DOOR_H, D + 4);
  clearBox(g, MID_X - DOOR_HALF, FLOOR1, C - 4, MID_X + DOOR_HALF, FLOOR1 + DOOR_H, C + 6);
  clearBox(g, 23, FLOOR1 + 7, 67, 29, 156, 73);
  clearBox(g, 166, GRADE + 4, 100, 180, GRADE + 12, 114);
  fillBox(g, 171, GRADE + 4, 105, 175, GRADE + 15, 109, P.quoinXY, MAT_ASHLAR);
  fillBox(g, 172, GRADE + 16, 106, 174, GRADE + 18, 108, COL.gildedGold, MAT_BRASS);

  // Post-sculpt occupied bounds alignment
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (vx, vy, vz) =>
    Object.freeze([
      r4((vx - cx) * VS),
      r4((vy - minVY) * VS),
      r4((vz - cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : gs.face === 'left' ? -Math.PI * 0.5 : 0;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
        opacity: gs.opacity,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  effectiveCtx.inspectGrid?.(g, 'root');
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
  });

  // Attach separable canonical-material kinetic submeshes
  attachKineticChild(
    h,
    VANE_NODE,
    buildWeathervaneSubGrid(),
    local(MID_X + 0.5, RIDGE_Y + 9, MID_Z + 0.5),
    local(MID_X + 0.5, RIDGE_Y + 4, MID_Z + 0.5),
    [MID_X - 6, RIDGE_Y + 4, MID_Z - 1],
    effectiveCtx,
  );
  attachKineticChild(
    h,
    LANTERN_NODE,
    buildPorticoLanternSubGrid(),
    local(MID_X + 0.5, FLOOR2 - 7, D + 14.5),
    local(MID_X + 0.5, FLOOR2 - 2, D + 14.5),
    [MID_X - 2, FLOOR2 - 12, D + 12],
    effectiveCtx,
  );

  // Sync overall max.y to include weathervane tip
  const vaneMaxY = r4((RIDGE_Y + 14 - minVY) * VS);
  if (h.bounds.max.y < vaneMaxY) {
    h.bounds.max.y = vaneMaxY;
    h.object3D.bounds = h.bounds;
  }

  h.groundOffsetY = 0;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.glassPanes = glassPanes;
  h.clothParts = clothParts;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.roomKit = roomKit;
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec, accentHex: shadeColorHex(COL.gildedGold, 1.04) };
  }
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.875, 9.6875, 8.0], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 1.3125, 0], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-2.0, 1.3125, 0], yaw: 0, sizeM: [0.99, 3.85, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [2.0, 1.3125, 0], yaw: 0, sizeM: [0.99, 3.85, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, -1.14], [0, 2.8125, 1.14]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_foyer_hall', floorId: 0, kind: 'hall', x: -2.0, z: 0, hx: 2.2, hz: 2.6, floorY: 1.3125, ceiling: 2.8125 },
        { roomId: 'f0_archive_wing', floorId: 0, kind: 'office', x: 2.2, z: 0, hx: 2.0, hz: 2.6, floorY: 1.3125, ceiling: 2.8125 },
        { roomId: 'f1_council_chamber', floorId: 1, kind: 'hall', x: 0, z: 0, hx: 3.6, hz: 2.6, floorY: 4.125, ceiling: 2.375 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_foyer_hall', to: 'f0_archive_wing', points: [[-0.5, 1.3125, 0], [0.8, 1.3125, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_foyer_hall', to: 'f1_council_chamber' },
      ],
      targets: [
        { id: 'target_f0_foyer_hall', kind: 'room', at: [-2.0, 1.3125, 0] },
        { id: 'target_f0_archive_wing', kind: 'room', at: [2.2, 1.3125, 0] },
        { id: 'target_f1_council_chamber', kind: 'room', at: [0, 4.125, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_foyer_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, -1.14], [0, 2.8125, 1.14]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_foyer_hall', floorId: 0, kind: 'hall', x: 2.0, z: 0, hx: 2.2, hz: 2.6, floorY: 1.3125, ceiling: 2.8125 },
        { roomId: 'f0_archive_wing', floorId: 0, kind: 'office', x: -2.2, z: 0, hx: 2.0, hz: 2.6, floorY: 1.3125, ceiling: 2.8125 },
        { roomId: 'f1_council_chamber', floorId: 1, kind: 'hall', x: 0, z: 0, hx: 3.6, hz: 2.6, floorY: 4.125, ceiling: 2.375 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_foyer_hall', to: 'f0_archive_wing', points: [[0.5, 1.3125, 0], [-0.8, 1.3125, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_foyer_hall', to: 'f1_council_chamber' },
      ],
      targets: [
        { id: 'target_f0_foyer_hall', kind: 'room', at: [2.0, 1.3125, 0] },
        { id: 'target_f0_archive_wing', kind: 'room', at: [-2.2, 1.3125, 0] },
        { id: 'target_f1_council_chamber', kind: 'room', at: [0, 4.125, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_foyer_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
