/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la21_shop_hundred_herb_apothecary.js
 * Unified Single Gold Version (Batch L2-Arch #26) — Cross-Capital Commercial Street Building:
 * `c8_shop_hundred_herb_apothecary` (百草药房与炼药室 / Hundred-Herb Apothecary and Alchemy Room).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero non-canonical material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `endgrain`, `tile`, `foliage`, `soil`, `glaze`,
 *   `silk`, `fabric`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Deep botanical storefront craft at `0.0625m` (`GRADE = 16`, slope-ready `ORIGIN_Y = -1.0m`):
 *   orthogonal mossy ashlar ground-floor masonry, vine-draped camphorwood rain porch, sculpted
 *   terracotta herb planter boxes with calendula & lavender blooms, cantilevered forged-iron &
 *   gilded-brass mortar-and-pestle guild signboard, deeply recessed ground-floor potion-shelf
 *   display bay windows gleaming with emerald/ruby/amber/sapphire glaze elixirs, jettied 2F
 *   half-timbered herb-drying loft, celadon glazed-tile roof with 4 genuinely carved skylight
 *   dormers, West brick-and-stone decoction alembic furnace with continuous hollow flue, and
 *   a 100% dry closed-shell stone herb-rinsing basin (`0` water voxels, `fluidContainers`).
 * - Zero occluded glass (`0` occluded): flush camphorwood mullions at `d = 0`, deep recessed
 *   apertures & dormers cleared `>= 3` vox past inner wall / dormer rear wall, `glassPanes`
 *   seated cleanly at `d = -2.2..-2.8`.
 * - Zero floating/shifted/dropped cloth (`0` dropped, `0` shifted, `0` floating): ground-floor
 *   botanical striped storefront awnings explicitly tagged `kind: 'awning'`, and upper pier
 *   guild banners mounted on forged-iron crossbars stamped FIRST with brass collars LAST
 *   (`gy = rodY - banH * 0.5`).
 * - Reconciled `la21 + p3b` 8-socket / 8-port union with exact `storageProfile.slots === 36`
 *   (`20 + 16`), `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_shop_hundred_herb_apothecary';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 1.00m slope-ready mossy ashlar plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

// Canonical semantic material keys
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_SOIL = 'soil';
const MAT_GLAZE = 'glaze';
const MAT_SILK = 'silk';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 204;
const DIM_Y = 182;
const DIM_Z = 176;

const PLAN_A = 28; // West wall (x = 12..27 reserved for decoction furnace & chimney stack)
const PLAN_B = 172; // East wall (144 voxels = 9.0m wide apothecary shop)
const PLAN_C = 24; // North rear wall
const PLAN_D = 140; // South front wall (116 voxels = 7.25m deep)
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 100
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 82

const TREADS = 25;
const STAIR_RISE = 2;
const STAIR_RUN = 2.5;
const STAIR_WIDTH = 16;
const FLOOR2_Y = 67; // solid 64..67, top surface at y=68 -> +3.25m (even voxel layer for LOD0/LOD1 parity)
const PLATE = 114;

const r4 = (n) => Number(n.toFixed(4));

const UPPER_METERS = r4((FLOOR2_Y + 1 - GRADE) * VS); // 3.25m
const STORY2_METERS = r4((PLATE - FLOOR2_Y - 1) * VS); // 2.875m

const DOOR_HALF = 14; // 28 voxels = 1.75m clear front apothecary portal
const DOOR_H = 40; // 40 voxels = 2.5m clear front portal height

// Occupied footprint center for static metadata alignment (X: 12..183 -> cx = 98; Z: 15..171 -> cz = 93.5)
const STATIC_CX = 98.0;
const STATIC_CZ = 93.5;
const toLocalX = (gx) => r4((gx - STATIC_CX) * VS);
const toLocalY = (gy) => r4((gy - GRADE) * VS);
const toLocalZ = (gz) => r4((gz - STATIC_CZ) * VS);

function makePose(gx, gy, gz, yawRad = 0) {
  const half = yawRad * 0.5;
  return Object.freeze({
    position: Object.freeze({ x: toLocalX(gx), y: toLocalY(gy), z: toLocalZ(gz) }),
    rotation: Object.freeze({ x: 0, y: +Math.sin(half).toFixed(6), z: 0, w: +Math.cos(half).toFixed(6) }),
  });
}

// Dry closed-shell stone herb-rinsing basin inside 1F near West decoction alcove (0 static water voxels!)
const BASIN_X0 = 36;
const BASIN_X1 = 50;
const BASIN_Z0 = 56;
const BASIN_Z1 = 68;
const BASIN_FLOOR_Y = GRADE + 4;
const BASIN_RIM_Y = GRADE + 12;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'herb_rinsing_stone_basin',
    kind: 'dry_masonry_herb_rinsing_basin',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 190,
    spillRimY: toLocalY(BASIN_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'herb_rinsing_stone_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toLocalX((BASIN_X0 + BASIN_X1) * 0.5),
          y: toLocalY(BASIN_RIM_Y),
          z: toLocalZ((BASIN_Z0 + BASIN_Z1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
    ]),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.75,
  depthM: 9.8125,
  storeyHeightsM: Object.freeze([UPPER_METERS, STORY2_METERS]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'apothecary_vine_porch_and_potion_display_front',
      planeCoordM: 4.9063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.75,
      flushFace: false,
      cornerType: 'mossy_ashlar_stepped_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_decoction_yard_and_herb_coldframe_rear',
      planeCoordM: -4.9063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.75,
      flushFace: false,
      cornerType: 'mossy_ashlar_stepped_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_alembic_furnace_chimney_flank',
      planeCoordM: -5.375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'stone_chimney_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_display_bay_and_drying_gable_flank',
      planeCoordM: 5.375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'jettied_half_timber_corner',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'door_south_apothecary_shop',
      portId: 'door_south_apothecary_shop',
      role: 'apothecary_main_street_entrance',
      at: Object.freeze([toLocalX(PLAN_MID), 0.0625, toLocalZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.75,
      clearHeightM: 2.5,
      thresholdY: 0.0625,
    }),
    Object.freeze({
      socketId: 'door_north_decoction_yard',
      portId: 'door_north_decoction_yard',
      role: 'apothecary_rear_service_door',
      at: Object.freeze([toLocalX(132), 0.0625, toLocalZ(PLAN_C)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.25,
      clearHeightM: 2.25,
      thresholdY: 0.0625,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_hundred_herb_apothecary',
      minX: -5.375,
      maxX: 5.375,
      minZ: -4.9063,
      maxZ: 4.9063,
      baseY: ORIGIN_Y,
      topY: 0.0625,
      profile: 'slope_ready_mossy_ashlar_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'apothecary_mossy_ashlar_ground',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_mossy_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, UPPER_METERS]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'apothecary_parchment_half_timber_loft',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([UPPER_METERS, 6.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_apothecary_mortar_sign',
      kind: 'hanging_guild_sign',
      at: Object.freeze([toLocalX(136), toLocalY(GRADE + 32), toLocalZ(PLAN_D + 19)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0,
    }),
    Object.freeze({
      id: 'fix_apothecary_herb_rinsing_basin',
      kind: 'dry_stone_basin',
      at: Object.freeze([toLocalX(43), toLocalY(BASIN_RIM_Y), toLocalZ(62)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 0.75,
    }),
  ]),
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

export const spec = Object.freeze({
  id: entryId,
  name: '百草药房与炼药室',
  nameZh: '百草药房与炼药室',
  nameEn: 'Hundred-Herb Apothecary and Alchemy Room',
  lore: '苔石基座与樟木半木立面的临街百草药铺：藤蔓门廊下高悬锻铁研钵招牌，条纹帆布遮阳棚掩映发光彩色药瓶橱窗与草药花箱；一层设百草樟木药斗墙、抓药柜台、干砌净草石槽与贯通烟道炼药蒸馏炉，实木楼梯直通二层晾药阁楼。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  buildingRole: 'premises_apothecary_lab',
  premisesCategory: 'apothecary_lab',
  polityId: 'kingdom_morningstar',
  tier: 1,
  stories: 2,
  isW01: true,
  isHouse: true,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([10, 14]),
  span: Object.freeze([180, 174, 152]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
  fluidContainers,
  frontageSpec,
  chimneyFlue: Object.freeze({
    continuousHollowFlue: true,
    hearthOpeningFloorY: 0.125,
    chimneyCrownY: 9.75,
  }),
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'apothecary_dispensary_and_alembic_1f',
    'botanical_vine_front_porch_1f',
    'herb_drying_and_maceration_loft_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  fluidContainers,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A - 8) * VS),
    r4((PLAN_D - PLAN_C - 8) * VS),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 8, blockW = 16) {
  const basePaint = paint('ashlar', hex);
  const mortar = shiftHex(hex, -18);
  const mossTint = 0x516854;
  return (x, y, z) => {
    const qy = (y >> 1) << 1;
    if (plane === 'xz') {
      if (x % 8 === 0 || z % 8 === 0) return mortar;
      return basePaint(x, qy, z);
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    const blk = Math.floor(uShift / blockW);
    if (y <= GRADE + 10 && (((blk * 5 + cy * 3) & 7) === 0)) return mossTint;
    const c = basePaint(x, qy, z);
    if (y <= GRADE + 14) return shiftHex(c, -8);
    if (((blk * 3 + cy * 5) & 3) === 0) return shiftHex(c, 8);
    return c;
  };
}

function makeOrthoPlaster(hex, plane) {
  const basePaint = paint('plaster', hex);
  return (x, y, z) => {
    const qy = (y >> 2) << 2;
    const u = plane === 'xy' ? x : z;
    const c = basePaint(u & ~3, qy, (plane === 'xy' ? z : x) & ~3);
    if (y >= PLATE - 6) return shiftHex(c, -9);
    return c;
  };
}

function checkerTile(colA, colB, tile = 8) {
  return (x, y, z) => ((Math.floor(x / tile) + Math.floor(z / tile)) & 1) === 0 ? colA : colB;
}

function createPalette() {
  return {
    plinthDark: paint('ashlar', 0x434d46),
    plinthMid: makeOrthoAshlar(0x5a665d, 'xy', 7, 14),
    stoneXY: makeOrthoAshlar(0x788479, 'xy', 8, 16),
    stoneZY: makeOrthoAshlar(0x788479, 'zy', 8, 16),
    stoneTrim: paint('ashlar', 0x9ea89c),
    chimneySoot: paint('ashlar', 0x353936),
    furnaceBrick: makeOrthoAshlar(0x944f38, 'zy', 5, 10),

    plasterXY: makeOrthoPlaster(0xeae3d1, 'xy'),
    plasterZY: makeOrthoPlaster(0xeae3d1, 'zy'),
    camphorDark: paint('timber', 0x4b3521),
    camphorMid: paint('timber', 0x6c4f33),
    camphorLight: paint('timber', 0x98744e),
    floorTile: checkerTile(0xb09470, 0x876e50, 8),
    plankLoft: paint('timber', 0x8c6b47),

    roofCeladon: paint('tile', 0x426955),
    roofDark: paint('tile', 0x2d4b3c),
    shutterGreen: paint('timber', 0x376a52),
    awningGreenHex: 0x3d7455,
    awningCreamHex: 0xf1ebd8,

    vineDark: paint('fur', 0x2f5f2e),
    herbGreen: paint('fur', 0x4f914a),
    calendula: paint('silk', 0xe6a636),
    lavender: paint('silk', 0x8d5fc0),
    planterClay: paint('ashlar', 0x9e563a),
    soilDark: paint('fur', 0x483526),

    elixirEmerald: paint('glaze', 0x49c67d),
    elixirRuby: paint('glaze', 0xd64348),
    elixirSapphire: paint('glaze', 0x4384d6),
    elixirAmber: paint('glaze', 0xeab039),
    jarPorcelain: paint('glaze', 0xe8ece5),

    ironDark: paint('metal', 0x2a302d),
    ironMid: paint('metal', 0x4a544f),
    brassGold: paint('metal', 0xd8a84a),
    copperKettle: paint('metal', 0xbe703f),
    amberGlow: 0xffe280,
    emeraldGlow: 0x8cf2b5,
    hearthEmber: 0xee6c2b,
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1);
      const ub = Math.max(u0, u1);
      const va = Math.min(v0, v1);
      const vb = Math.max(v0, v1);
      const da = Math.min(d0, d1);
      const db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function measureOccupied(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minVX) minVX = x;
    if (x > maxVX) maxVX = x;
    if (y < minVY) minVY = y;
    if (y > maxVY) maxVY = y;
    if (z < minVZ) minVZ = z;
    if (z > maxVZ) maxVZ = z;
  }
  return {
    minVX,
    minVY,
    minVZ,
    maxVX,
    maxVY,
    maxVZ,
    cx: (minVX + maxVX + 1) * 0.5,
    cz: (minVZ + maxVZ + 1) * 0.5,
    span: [maxVX - minVX + 1, maxVY - minVY + 1, maxVZ - minVZ + 1],
  };
}

function addWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 3, y + 1, z + dz * 3, P.ironDark, MAT_IRON);
  const lx = x + dx * 3;
  const lz = z + dz * 3;
  g.box(lx - 1, y - 4, lz - 1, lx + 1, y - 1, lz + 1, P.amberGlow, MAT_LAMP);
  g.box(lx - 1, y - 5, lz - 1, lx + 1, y - 5, lz + 1, P.brassGold, MAT_BRASS);
}

function addHerbPlanterBox(g, x0, y0, z0, x1, z1, P) {
  g.box(x0, y0, z0, x1, y0 + 5, z1, P.planterClay, MAT_ASHLAR);
  g.box(x0, y0 + 5, z0, x1, y0 + 6, z1, P.camphorDark, MAT_TIMBER);
  g.box(x0 + 1, y0 + 5, z0 + 1, x1 - 1, y0 + 6, z1 - 1, P.soilDark, MAT_SOIL);
  g.box(x0 + 1, y0 + 6, z0 + 1, x1 - 1, y0 + 9, z1 - 1, P.herbGreen, MAT_FOLIAGE);
  for (let x = x0 + 2; x <= x1 - 2; x += 4) {
    const flower = (x >> 2) % 2 === 0 ? P.calendula : P.lavender;
    g.box(x, y0 + 9, z0 + 1, x + 1, y0 + 10, z1 - 1, flower, MAT_FOLIAGE);
  }
}

function addDisplayBayWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, clothRaw, withStripedAwning = false) {
  const stamp = typedWallFrame(g, face, wallPos, MAT_TIMBER);
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const yTop = yBot + height;
  const wallT = 7;

  // Clear deep apothecary display cavity (>= 2 vox past inner wall face!)
  if (!side) {
    const z0 = dir > 0 ? wallPos - wallT : wallPos - 2;
    const z1 = dir > 0 ? wallPos + 2 : wallPos + wallT;
    g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, yTop - 1, z1);
  } else {
    const x0 = dir > 0 ? wallPos - wallT : wallPos - 2;
    const x1 = dir > 0 ? wallPos + 2 : wallPos + wallT;
    g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, yTop - 1, centerU + halfW - 1);
  }

  // Projecting stone sill + corbels + deep camphorwood storefront bay frame
  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 4, P.stoneTrim, MAT_ASHLAR);
  stamp(centerU - halfW - 1, yBot - 5, 0, centerU - halfW + 1, yBot - 2, 3, P.plinthMid, MAT_STONE);
  stamp(centerU + halfW - 1, yBot - 5, 0, centerU + halfW + 1, yBot - 2, 3, P.plinthMid, MAT_STONE);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 4, P.camphorDark, MAT_TIMBER);
  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, yTop, 3, P.camphorDark, MAT_TIMBER);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, yTop, 3, P.camphorDark, MAT_TIMBER);

  // Sloped striped botanical green-and-cream wooden awning canopy over 1F South display windows
  if (withStripedAwning && !side && dir > 0) {
    for (let dz = 1; dz <= 8; dz += 1) {
      const ay = yTop + 6 - Math.floor(dz * 0.55);
      for (let x = centerU - halfW - 2; x <= centerU + halfW + 2; x += 1) {
        const stripe = Math.floor((x - (centerU - halfW - 2)) / 3) % 2 === 0;
        g.set(x, ay, wallPos + dz, stripe ? P.awningGreenHex : P.awningCreamHex, MAT_FABRIC);
      }
    }
    // Iron awning support rods & valance cloth (`kind: 'awning'`)
    g.box(centerU - halfW - 2, yTop + 1, wallPos + 8, centerU + halfW + 2, yTop + 2, wallPos + 8, P.ironDark, MAT_IRON);
    g.box(centerU - halfW - 1, yTop + 1, wallPos, centerU - halfW - 1, yTop + 2, wallPos + 8, P.ironDark, MAT_IRON);
    g.box(centerU + halfW + 1, yTop + 1, wallPos, centerU + halfW + 1, yTop + 2, wallPos + 8, P.ironDark, MAT_IRON);
    const valH = 0.3125;
    clothRaw.push({
      gx: centerU + 0.5,
      gy: yTop + 1 - (valH / VS) * 0.5 + 0.5,
      gz: wallPos + 8.5,
      rot: [0, 0, 0],
      size: [r4((halfW * 2 + 2) * VS), valH],
      tint: P.awningGreenHex,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.035,
      phase: centerU < PLAN_MID ? 0.4 : 1.3,
    });
  } else {
    stamp(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 3, P.roofDark, MAT_TILE);
  }

  // Flush camphorwood mullions strictly at outer wall plane (d = 0)
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stamp(centerU - Math.floor(halfW * 0.42), yBot + 1, 0, centerU - Math.floor(halfW * 0.42), yTop - 1, 0, P.camphorDark, MAT_TIMBER);
  stamp(centerU + Math.floor(halfW * 0.42), yBot + 1, 0, centerU + Math.floor(halfW * 0.42), yTop - 1, 0, P.camphorDark, MAT_TIMBER);
  stamp(centerU - halfW + 1, yMid, 0, centerU + halfW - 1, yMid, 0, P.camphorDark, MAT_TIMBER);

  // Interior apothecary display shelves seated cleanly at d = -5..-6 behind recessed glass at d = -2.6!
  const bottleColors = [P.elixirEmerald, P.elixirRuby, P.elixirAmber, P.elixirSapphire, P.jarPorcelain];
  for (const shelfY of [yBot + 2, yMid + 1]) {
    stamp(centerU - halfW + 2, shelfY, -6, centerU + halfW - 2, shelfY, -4, P.camphorLight, MAT_TIMBER);
    let idx = 0;
    for (let u = centerU - halfW + 3; u <= centerU + halfW - 4; u += 4) {
      const col = bottleColors[idx % bottleColors.length];
      stamp(u, shelfY + 1, -5, u + 1, shelfY + 5, -4, col, MAT_GLAZE);
      stamp(u, shelfY + 6, -5, u, shelfY + 6, -4, P.brassGold, MAT_BRASS);
      idx += 1;
    }
  }
  // Subtle warm apothecary showcase backlight behind the top shelf (d = -7)
  stamp(centerU - 3, yTop - 4, -7, centerU + 3, yTop - 2, -7, P.amberGlow, MAT_LAMP);

  // Lush botanical herb planter box perched beneath display window sill
  stamp(centerU - halfW + 2, yBot - 5, 1, centerU + halfW - 2, yBot - 2, 4, P.planterClay, MAT_ASHLAR);
  stamp(centerU - halfW + 3, yBot - 2, 2, centerU + halfW - 3, yBot, 4, P.herbGreen, MAT_FOLIAGE);
  stamp(centerU - halfW + 4, yBot, 2, centerU - halfW + 6, yBot + 1, 3, P.calendula, MAT_FOLIAGE);
  stamp(centerU + halfW - 6, yBot, 2, centerU + halfW - 4, yBot + 1, 3, P.lavender, MAT_FOLIAGE);

  // Crystal-clear glassPane seated cleanly at d = -2.4 between flush mullions (0) and display shelves (-4..-6)
  if (!side) {
    panes.push({
      gx: centerU + 0.5,
      gy: (yBot + yTop + 1) * 0.5,
      gz: wallPos - dir * 2.4 + 0.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [r4(((halfW * 2) - 2) * VS), r4((height - 2) * VS)],
      tint: 0xa6e6ce,
    });
  } else {
    panes.push({
      gx: wallPos - dir * 2.4 + 0.5,
      gy: (yBot + yTop + 1) * 0.5,
      gz: centerU + 0.5,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [r4(((halfW * 2) - 2) * VS), r4((height - 2) * VS)],
      tint: 0xa6e6ce,
    });
  }
}

function addUpperWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, opts = {}) {
  const { shutters = true, flowerBox = true } = opts;
  const stamp = typedWallFrame(g, face, wallPos, MAT_TIMBER);
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const yTop = yBot + height;
  const wallT = 7;

  if (!side) {
    const z0 = dir > 0 ? wallPos - wallT : wallPos - 2;
    const z1 = dir > 0 ? wallPos + 2 : wallPos + wallT;
    g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, yTop - 1, z1);
  } else {
    const x0 = dir > 0 ? wallPos - wallT : wallPos - 2;
    const x1 = dir > 0 ? wallPos + 2 : wallPos + wallT;
    g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, yTop - 1, centerU + halfW - 1);
  }

  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.camphorMid, MAT_TIMBER);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.camphorDark, MAT_TIMBER);
  stamp(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 2, P.roofDark, MAT_TILE);
  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, yTop, 2, P.camphorDark, MAT_TIMBER);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, yTop, 2, P.camphorDark, MAT_TIMBER);
  // Flush mullions at d = 0, warm loft glow at d = -5
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stamp(centerU, yBot + 1, 0, centerU, yTop - 1, 0, P.camphorDark, MAT_TIMBER);
  stamp(centerU - halfW + 1, yMid, 0, centerU + halfW - 1, yMid, 0, P.camphorDark, MAT_TIMBER);
  stamp(centerU - 2, yBot + 2, -5, centerU + 2, yBot + 5, -5, P.amberGlow, MAT_LAMP);

  if (shutters) {
    const shW = Math.max(4, Math.floor(halfW * 0.65));
    stamp(centerU - halfW - shW - 1, yBot + 1, 1, centerU - halfW - 2, yTop - 1, 2, P.shutterGreen, MAT_TIMBER);
    stamp(centerU + halfW + 2, yBot + 1, 1, centerU + halfW + shW + 1, yTop - 1, 2, P.shutterGreen, MAT_TIMBER);
    stamp(centerU - halfW - shW - 1, yBot + 3, 2, centerU - halfW - 2, yBot + 4, 3, P.ironDark, MAT_IRON);
    stamp(centerU + halfW + 2, yBot + 3, 2, centerU + halfW + shW + 1, yBot + 4, 3, P.ironDark, MAT_IRON);
  }

  if (flowerBox) {
    stamp(centerU - halfW + 1, yBot - 4, 1, centerU + halfW - 1, yBot - 1, 4, P.planterClay, MAT_ASHLAR);
    stamp(centerU - halfW + 2, yBot - 1, 2, centerU + halfW - 2, yBot + 1, 4, P.herbGreen, MAT_FOLIAGE);
    stamp(centerU - halfW + 3, yBot + 1, 3, centerU - halfW + 5, yBot + 2, 4, P.calendula, MAT_FOLIAGE);
    stamp(centerU + halfW - 5, yBot + 1, 3, centerU + halfW - 3, yBot + 2, 4, P.lavender, MAT_FOLIAGE);
  }

  if (!side) {
    panes.push({
      gx: centerU + 0.5,
      gy: (yBot + yTop + 1) * 0.5,
      gz: wallPos - dir * 2.8 + 0.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [r4(((halfW * 2) - 2) * VS), r4((height - 2) * VS)],
      tint: 0xf4dca0,
    });
  } else {
    panes.push({
      gx: wallPos - dir * 2.8 + 0.5,
      gy: (yBot + yTop + 1) * 0.5,
      gz: centerU + 0.5,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [r4(((halfW * 2) - 2) * VS), r4((height - 2) * VS)],
      tint: 0xf4dca0,
    });
  }
}

function addDiagonalBraceZ(g, x0, y0, x1, y1, z0, z1, col) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x - 1, y - 1, z0, x + 1, y + 1, z1, col, MAT_TIMBER);
  }
}

function addDiagonalBraceX(g, x0, x1, y0, z0, y1, z1, col) {
  const steps = Math.max(Math.abs(z1 - z0), Math.abs(y1 - y0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const z = Math.round(z0 + (z1 - z0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x0, y - 1, z - 1, x1, y + 1, z + 1, col, MAT_TIMBER);
  }
}

function addDormerZ(g, panes, cx, zWall, zOut, yBase, wHalf, h, P) {
  const zFace = zWall + zOut * 6;
  const zBack = zWall - zOut * 16;
  const zMin = Math.min(zFace, zBack);
  const zMax = Math.max(zFace, zBack);

  g.box(cx - wHalf, yBase, zMin, cx - wHalf + 2, yBase + h, zMax, P.plasterZY, MAT_PLASTER);
  g.box(cx + wHalf - 2, yBase, zMin, cx + wHalf, yBase + h, zMax, P.plasterZY, MAT_PLASTER);
  g.box(cx - wHalf, yBase, zFace - zOut, cx + wHalf, yBase + h, zFace, P.plasterXY, MAT_PLASTER);
  g.box(cx - wHalf - 1, yBase, zFace - zOut, cx - wHalf + 1, yBase + h + 1, zFace + zOut, P.camphorDark, MAT_TIMBER);
  g.box(cx + wHalf - 1, yBase, zFace - zOut, cx + wHalf + 1, yBase + h + 1, zFace + zOut, P.camphorDark, MAT_TIMBER);
  g.box(cx - wHalf - 1, yBase + h - 1, zFace - zOut, cx + wHalf + 1, yBase + h + 1, zFace + zOut, P.camphorDark, MAT_TIMBER);

  // Clear dormer cavity >= 4 vox past dormer rear wall into roof slope (0 occluded glass!)
  const clearMin = Math.min(zMin - 4, zFace - zOut * 12);
  const clearMax = Math.max(zMax + 4, zFace + zOut * 2);
  g.clearBox(cx - wHalf + 3, yBase + 3, clearMin, cx + wHalf - 3, yBase + h - 2, clearMax);
  // Warm loft interior glow behind recessed glass
  g.box(cx - 3, yBase + 4, zFace - zOut * 6, cx + 3, yBase + h - 4, zFace - zOut * 6, P.amberGlow, MAT_LAMP);
  // Flush camphorwood mullions at zFace
  g.box(cx, yBase + 3, zFace, cx, yBase + h - 2, zFace, P.camphorDark, MAT_TIMBER);
  g.box(cx - wHalf + 3, yBase + Math.floor(h * 0.5), zFace, cx + wHalf - 3, yBase + Math.floor(h * 0.5), zFace, P.camphorDark, MAT_TIMBER);
  g.box(cx - wHalf - 1, yBase + 1, zFace, cx + wHalf + 1, yBase + 2, zFace + zOut * 2, P.camphorMid, MAT_TIMBER);

  const dRise = wHalf + 3;
  const zRoofMin = Math.min(zFace + zOut * 3, zBack);
  const zRoofMax = Math.max(zFace + zOut * 3, zBack);
  for (let dy = 0; dy <= dRise; dy += 1) {
    const span = Math.max(0, wHalf + 3 - dy);
    const y = yBase + h + dy;
    g.box(cx - span, y, zRoofMin, cx - span + 1, y, zRoofMax, P.roofCeladon, MAT_TILE);
    g.box(cx + span - 1, y, zRoofMin, cx + span, y, zRoofMax, P.roofCeladon, MAT_TILE);
    if (span > 2) {
      g.box(cx - span + 2, y, zFace - zOut, cx + span - 2, y, zFace, P.plasterXY, MAT_PLASTER);
    }
  }
  g.box(cx, yBase + h + dRise, zFace + zOut * 2, cx, yBase + h + dRise + 4, zFace + zOut * 2, P.ironDark, MAT_FORGED);

  panes.push({
    gx: cx + 0.5,
    gy: yBase + 3 + (h - 5) * 0.5 + 0.5,
    gz: zFace - zOut * 2.6 + 0.5,
    rot: [0, zOut > 0 ? 0 : Math.PI, 0],
    size: [r4((wHalf * 2 - 6) * VS), r4((h - 5) * VS)],
    tint: 0xf4dca0,
  });
}

function addPierBannerZ(g, cx, wallZ, outDir, rodY, banW, banH, tint, P, clothRaw, phase) {
  const halfW = Math.round((banW / VS) * 0.5);
  const rodZ = wallZ + outDir * 3;
  const zMin = Math.min(wallZ, rodZ);
  const zMax = Math.max(wallZ, rodZ);
  g.box(cx - halfW - 1, rodY, rodZ, cx + halfW + 1, rodY + 1, rodZ, P.ironDark, MAT_IRON);
  g.box(cx - halfW + 1, rodY, zMin, cx - halfW + 2, rodY + 1, zMax, P.ironMid, MAT_FORGED);
  g.box(cx + halfW - 2, rodY, zMin, cx + halfW - 1, rodY + 1, zMax, P.ironMid, MAT_FORGED);
  for (const t of [-0.4, 0, 0.4]) {
    const px = Math.round(cx + t * (banW / VS));
    g.box(px, rodY - 1, rodZ, px, rodY + 1, rodZ, P.brassGold, MAT_BRASS);
  }
  clothRaw.push({
    gx: cx + 0.5,
    gy: rodY - (banH / VS) * 0.5 + 0.5,
    gz: rodZ + 0.5,
    rot: outDir > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [banW, banH],
    tint,
    pin: 'top',
    amplitude: 0.065,
    phase,
  });
}

function addPierBannerX(g, cz, wallX, outDir, rodY, banW, banH, tint, P, clothRaw, phase) {
  const halfW = Math.round((banW / VS) * 0.5);
  const rodX = wallX + outDir * 3;
  const xMin = Math.min(wallX, rodX);
  const xMax = Math.max(wallX, rodX);
  g.box(rodX, rodY, cz - halfW - 1, rodX, rodY + 1, cz + halfW + 1, P.ironDark, MAT_IRON);
  g.box(xMin, rodY, cz - halfW + 1, xMax, rodY + 1, cz - halfW + 2, P.ironMid, MAT_FORGED);
  g.box(xMin, rodY, cz + halfW - 2, xMax, rodY + 1, cz + halfW - 1, P.ironMid, MAT_FORGED);
  for (const t of [-0.4, 0, 0.4]) {
    const pz = Math.round(cz + t * (banW / VS));
    g.box(rodX, rodY - 1, pz, rodX, rodY + 1, pz, P.brassGold, MAT_BRASS);
  }
  clothRaw.push({
    gx: rodX + 0.5,
    gy: rodY - (banH / VS) * 0.5 + 0.5,
    gz: cz + 0.5,
    rot: [0, outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
    size: [banW, banH],
    tint,
    pin: 'top',
    amplitude: 0.065,
    phase,
  });
}

function _buildBase(resolvedId = entryId, ctx = {}) {
  const P = createPalette();
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const a = PLAN_A; // 28
  const b = PLAN_B; // 172
  const c = PLAN_C; // 24
  const d = PLAN_D; // 140
  const mid = PLAN_MID; // 100
  const zMid = Z_MID; // 82

  const panes = [];
  const clothRaw = [];

  const stampFront1 = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const stampRear1 = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const stampLeft1 = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  const stampRight1 = typedWallFrame(g, 'right', b, MAT_ASHLAR);

  // =========================================================================
  // 1. DEEP SLOPE-READY MOSSY-ASHLAR PLINTH (y = 0..GRADE+11 -> minY = -1.0m)
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, 6, d + 4, P.plinthDark, MAT_STONE);
  g.box(a - 2, 7, c - 2, b + 2, GRADE + 9, d + 2, P.plinthMid, MAT_STONE);
  g.box(a - 3, GRADE + 10, c - 3, b + 3, GRADE + 11, d + 3, P.stoneTrim, MAT_ASHLAR);

  // Walkable 1F checkerboard tiled dispensary floor (solid up to GRADE-1=15, top surface at GRADE=16 -> 0.0m LOD0/LOD1 parity)
  g.clearBox(a + 4, GRADE, c + 4, b - 4, FLOOR2_Y - 2, d - 4);
  g.box(a + 4, GRADE - 2, c + 4, b - 4, GRADE - 1, d - 4, P.floorTile, MAT_ASHLAR);

  // =========================================================================
  // 2. GROUND FLOOR ORTHOGONAL MOSSY-ASHLAR WALLS & STEPPED BUTTRESSES
  // =========================================================================
  g.box(a, GRADE + 12, c, b, FLOOR2_Y - 3, c + 4, P.stoneXY, MAT_ASHLAR);
  g.box(a, GRADE + 12, d - 4, b, FLOOR2_Y - 3, d, P.stoneXY, MAT_ASHLAR);
  g.box(a, GRADE + 12, c, a + 4, FLOOR2_Y - 3, d, P.stoneZY, MAT_ASHLAR);
  g.box(b - 4, GRADE + 12, c, b, FLOOR2_Y - 3, d, P.stoneZY, MAT_ASHLAR);

  stampFront1(a - 1, GRADE + 13, 1, b + 1, GRADE + 14, 2, P.stoneTrim, MAT_ASHLAR);
  stampRear1(a - 1, GRADE + 13, 1, b + 1, GRADE + 14, 2, P.stoneTrim, MAT_ASHLAR);
  stampRight1(c - 1, GRADE + 13, 1, d + 1, GRADE + 14, 2, P.stoneTrim, MAT_ASHLAR);
  stampLeft1(c - 1, GRADE + 13, 1, d + 1, GRADE + 14, 2, P.stoneTrim, MAT_ASHLAR);

  const pierCfg = (center) => ({
    center,
    base: 0,
    spring: FLOOR2_Y - 4,
    half: 3,
    stone: P.stoneXY,
    trim: P.stoneTrim,
  });
  steppedPier(stampFront1, pierCfg(a + 2));
  steppedPier(stampFront1, pierCfg(b - 2));
  steppedPier(stampRear1, pierCfg(a + 2));
  steppedPier(stampRear1, pierCfg(mid - 38));
  steppedPier(stampRear1, pierCfg(mid + 38));
  steppedPier(stampRear1, pierCfg(b - 2));
  steppedPier(stampRight1, pierCfg(c + 2));
  steppedPier(stampRight1, pierCfg(zMid - 30));
  steppedPier(stampRight1, pierCfg(zMid + 30));
  steppedPier(stampRight1, pierCfg(d - 2));
  steppedPier(stampLeft1, pierCfg(c + 4));
  steppedPier(stampLeft1, pierCfg(d - 4));

  // =========================================================================
  // 3. JETTY BRESSUMMER & CARVED CAMPHORWOOD CORBELS (y = FLOOR2_Y-8..FLOOR2_Y+1)
  // =========================================================================
  const jA = a;
  const jB = b + 3;
  const jC = c - 3;
  const jD = d + 3;
  g.box(jA - 1, FLOOR2_Y - 3, jC - 1, jB + 1, FLOOR2_Y, jD + 1, P.camphorDark, MAT_TIMBER);
  g.clearBox(a + 4, FLOOR2_Y + 1, c + 4, b - 4, PLATE, d - 4);
  g.box(a + 4, FLOOR2_Y, c + 4, b - 4, FLOOR2_Y, d - 4, P.plankLoft, MAT_TIMBER);

  for (let x = a + 12; x <= b - 12; x += 16) {
    const zEnd = (x >= b - 26) ? c + 4 : d - 4;
    if (zEnd > c + 4) g.box(x - 1, FLOOR2_Y - 4, c + 4, x + 1, FLOOR2_Y - 2, zEnd, P.camphorDark, MAT_TIMBER);
  }
  for (let x = a + 6; x <= b - 4; x += 12) {
    stampFront1(x - 1, FLOOR2_Y - 8, 0, x + 1, FLOOR2_Y - 2, 2, P.camphorMid, MAT_TIMBER);
    stampFront1(x - 1, FLOOR2_Y - 5, 2, x + 1, FLOOR2_Y - 2, 4, P.camphorDark, MAT_ENDGRAIN);
    stampRear1(x - 1, FLOOR2_Y - 8, 0, x + 1, FLOOR2_Y - 2, 2, P.camphorMid, MAT_TIMBER);
    stampRear1(x - 1, FLOOR2_Y - 5, 2, x + 1, FLOOR2_Y - 2, 4, P.camphorDark, MAT_ENDGRAIN);
  }
  for (let z = c + 8; z <= d - 8; z += 12) {
    stampRight1(z - 1, FLOOR2_Y - 8, 0, z + 1, FLOOR2_Y - 2, 2, P.camphorMid, MAT_TIMBER);
    stampRight1(z - 1, FLOOR2_Y - 5, 2, z + 1, FLOOR2_Y - 2, 4, P.camphorDark, MAT_ENDGRAIN);
  }
  for (const z of [c + 12, c + 24, d - 24, d - 12]) {
    stampLeft1(z - 1, FLOOR2_Y - 7, 0, z + 1, FLOOR2_Y - 2, 3, P.camphorDark, MAT_ENDGRAIN);
  }

  // =========================================================================
  // 4. SECOND FLOOR JETTIED HALF-TIMBERED HERB-DRYING LOFT (y = 68..114)
  // =========================================================================
  g.box(jA, FLOOR2_Y + 2, jC, jB, PLATE, jC + 4, P.plasterXY, MAT_PLASTER);
  g.box(jA, FLOOR2_Y + 2, jD - 4, jB, PLATE, jD, P.plasterXY, MAT_PLASTER);
  g.box(jA, FLOOR2_Y + 2, jC, jA + 4, PLATE, jD, P.plasterZY, MAT_PLASTER);
  g.box(jB - 4, FLOOR2_Y + 2, jC, jB, PLATE, jD, P.plasterZY, MAT_PLASTER);

  const stampFront2 = typedWallFrame(g, 'front', jD, MAT_TIMBER);
  const stampRear2 = typedWallFrame(g, 'rear', jC, MAT_TIMBER);
  const stampRight2 = typedWallFrame(g, 'right', jB, MAT_TIMBER);
  const stampLeft2 = typedWallFrame(g, 'left', jA, MAT_TIMBER);

  for (let u = jA + 2; u <= jB - 2; u += 18) {
    stampFront2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.camphorDark, MAT_TIMBER);
    stampRear2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.camphorDark, MAT_TIMBER);
  }
  stampFront2(jB - 3, FLOOR2_Y + 2, 0, jB - 1, PLATE, 2, P.camphorDark, MAT_TIMBER);
  stampRear2(jB - 3, FLOOR2_Y + 2, 0, jB - 1, PLATE, 2, P.camphorDark, MAT_TIMBER);
  for (let u = jC + 2; u <= jD - 2; u += 18) {
    stampRight2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.camphorDark, MAT_TIMBER);
    stampLeft2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.camphorDark, MAT_TIMBER);
  }
  stampRight2(jD - 3, FLOOR2_Y + 2, 0, jD - 1, PLATE, 2, P.camphorDark, MAT_TIMBER);
  stampLeft2(jD - 3, FLOOR2_Y + 2, 0, jD - 1, PLATE, 2, P.camphorDark, MAT_TIMBER);

  const midRailY = FLOOR2_Y + 24;
  for (const ry of [FLOOR2_Y + 11, midRailY, PLATE - 3]) {
    stampFront2(jA, ry, 0, jB, ry + 2, 2, P.camphorDark, MAT_TIMBER);
    stampRear2(jA, ry, 0, jB, ry + 2, 2, P.camphorDark, MAT_TIMBER);
    stampRight2(jC, ry, 0, jD, ry + 2, 2, P.camphorDark, MAT_TIMBER);
    stampLeft2(jC, ry, 0, jD, ry + 2, 2, P.camphorDark, MAT_TIMBER);
  }

  addDiagonalBraceZ(g, jA + 4, FLOOR2_Y + 4, jA + 20, midRailY, jD, jD + 2, P.camphorDark);
  addDiagonalBraceZ(g, jB - 4, FLOOR2_Y + 4, jB - 20, midRailY, jD, jD + 2, P.camphorDark);
  addDiagonalBraceZ(g, jA + 4, FLOOR2_Y + 4, jA + 20, midRailY, jC - 2, jC, P.camphorDark);
  addDiagonalBraceZ(g, jB - 4, FLOOR2_Y + 4, jB - 20, midRailY, jC - 2, jC, P.camphorDark);
  addDiagonalBraceX(g, jB, jB + 2, FLOOR2_Y + 4, jC + 4, midRailY, jC + 20, P.camphorDark);
  addDiagonalBraceX(g, jB, jB + 2, FLOOR2_Y + 4, jD - 4, midRailY, jD - 20, P.camphorDark);
  addDiagonalBraceX(g, jA - 2, jA, FLOOR2_Y + 4, jC + 4, midRailY, jC + 20, P.camphorDark);
  addDiagonalBraceX(g, jA - 2, jA, FLOOR2_Y + 4, jD - 4, midRailY, jD - 20, P.camphorDark);

  g.box(jA - 2, PLATE - 2, jC - 2, jB + 2, PLATE + 1, jD + 2, P.camphorDark, MAT_TIMBER);
  g.clearBox(a + 4, PLATE - 2, c + 4, b - 4, PLATE + 1, d - 4);

  // =========================================================================
  // 5. CELADON GLAZED-TILE GABLE ROOF, 4 CARVED DORMERS & HERB DRYING RAIL
  // =========================================================================
  const roofRise = 38;
  const halfRoofZ = Math.floor((jD - jC) * 0.5) + 8;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const zSpan = Math.max(1, Math.round(halfRoofZ * (1 - dy / roofRise)));
    const y = PLATE + dy;
    const zNorth = zMid - zSpan;
    const zSouth = zMid + zSpan;
    const roofCol = dy % 4 === 0 ? P.roofDark : P.roofCeladon;
    g.box(jA - 7, y, zNorth, jB + 7, y, zNorth + 2, roofCol, MAT_TILE);
    g.box(jA - 7, y, zSouth - 2, jB + 7, y, zSouth, roofCol, MAT_TILE);

    if (zSpan > 4) {
      const gz0 = Math.max(jC, zNorth + 2);
      const gz1 = Math.min(jD, zSouth - 2);
      g.box(jA, y, gz0, jA + 4, y, gz1, P.plasterZY, MAT_PLASTER);
      g.box(jB - 4, y, gz0, jB, y, gz1, P.plasterZY, MAT_PLASTER);
      g.box(jA - 7, y, zNorth, jA - 5, y + 1, zNorth + 2, P.camphorDark, MAT_TIMBER);
      g.box(jA - 7, y, zSouth - 2, jA - 5, y + 1, zSouth, P.camphorDark, MAT_TIMBER);
      g.box(jB + 5, y, zNorth, jB + 7, y + 1, zNorth + 2, P.camphorDark, MAT_TIMBER);
      g.box(jB + 5, y, zSouth - 2, jB + 7, y + 1, zSouth, P.camphorDark, MAT_TIMBER);
    }
  }
  g.box(jA - 8, PLATE + roofRise, zMid - 2, jB + 8, PLATE + roofRise + 3, zMid + 2, P.camphorDark, MAT_TIMBER);
  g.box(jA - 7, PLATE + roofRise + 2, zMid - 1, jB + 7, PLATE + roofRise + 4, zMid + 1, P.roofDark, MAT_TILE);
  g.box(jB + 6, PLATE + roofRise + 4, zMid, jB + 6, PLATE + roofRise + 10, zMid, P.ironDark, MAT_FORGED);
  g.box(jB + 5, PLATE + roofRise + 7, zMid - 1, jB + 7, PLATE + roofRise + 8, zMid + 1, P.brassGold, MAT_BRASS);

  for (const gx of [jA - 1, jB + 1]) {
    g.box(gx - 1, PLATE + 2, zMid - 2, gx + 1, PLATE + roofRise - 1, zMid + 2, P.camphorDark, MAT_TIMBER);
    addDiagonalBraceX(g, gx - 1, gx + 1, PLATE + 4, zMid, PLATE + 20, zMid - 18, P.camphorDark);
    addDiagonalBraceX(g, gx - 1, gx + 1, PLATE + 4, zMid, PLATE + 20, zMid + 18, P.camphorDark);
  }
  for (let x = jA - 4; x <= jB + 4; x += 8) {
    g.box(x, PLATE - 2, jD + 2, x + 1, PLATE, jD + 8, P.camphorDark, MAT_ENDGRAIN);
    g.box(x, PLATE - 2, jC - 8, x + 1, PLATE, jC - 2, P.camphorDark, MAT_ENDGRAIN);
  }
  // East gable ventilated herb-loft shutter & hanging dried herb bundles
  g.box(jB - 1, PLATE + 6, zMid - 8, jB + 2, PLATE + 20, zMid + 8, P.shutterGreen, MAT_TIMBER);
  g.box(jB, PLATE + 23, zMid - 12, jB + 6, PLATE + 24, zMid + 12, P.camphorDark, MAT_TIMBER);
  for (let hz = zMid - 9; hz <= zMid + 9; hz += 6) {
    g.box(jB + 4, PLATE + 16, hz, jB + 5, PLATE + 22, hz + 1, hz % 12 === 0 ? P.lavender : P.herbGreen, MAT_FOLIAGE);
  }

  addDormerZ(g, panes, mid - 32, jD - 6, 1, PLATE + 8, 10, 14, P);
  addDormerZ(g, panes, mid + 32, jD - 6, 1, PLATE + 8, 10, 14, P);
  addDormerZ(g, panes, mid - 32, jC + 6, -1, PLATE + 8, 10, 14, P);
  addDormerZ(g, panes, mid + 32, jC + 6, -1, PLATE + 8, 10, 14, P);

  // =========================================================================
  // 6. WEST-WING DECOCTION ALEMBIC FURNACE & CONTINUOUS HOLLOW CHIMNEY FLUE
  // =========================================================================
  const chZ0 = zMid - 13;
  const chZ1 = zMid + 13;
  const chimneyTopY = 172;

  g.box(12, 0, chZ0 - 2, a + 4, GRADE + 10, chZ1 + 2, P.plinthDark, MAT_STONE);
  g.box(14, GRADE + 11, chZ0, a + 4, FLOOR2_Y - 2, chZ1, P.stoneZY, MAT_ASHLAR);
  g.box(13, GRADE + 26, chZ0 - 1, a + 2, GRADE + 28, chZ1 + 1, P.stoneTrim, MAT_ASHLAR);
  for (let s = 0; s < 5; s += 1) {
    g.box(14 + s, FLOOR2_Y - 2 + s * 2, chZ0 + s, a + 2, FLOOR2_Y + s * 2, chZ1 - s, P.stoneTrim, MAT_ASHLAR);
  }
  g.box(18, FLOOR2_Y + 8, chZ0 + 5, a + 2, PLATE + 14, chZ1 - 5, P.stoneZY, MAT_ASHLAR);
  g.box(17, FLOOR2_Y + 34, chZ0 + 4, a + 2, FLOOR2_Y + 36, chZ1 - 4, P.stoneTrim, MAT_ASHLAR);
  g.box(20, PLATE + 15, chZ0 + 6, a + 1, chimneyTopY - 4, chZ1 - 6, P.stoneTrim, MAT_ASHLAR);
  g.box(18, chimneyTopY - 4, chZ0 + 4, a + 3, chimneyTopY - 1, chZ1 - 4, P.stoneTrim, MAT_ASHLAR);
  g.box(19, chimneyTopY, chZ0 + 5, a + 2, chimneyTopY + 1, chZ1 - 5, P.plinthMid, MAT_STONE);

  // TRUE CONTINUOUS HOLLOW FLUE SHAFT from 1F decoction furnace straight out chimney crown
  const flueX0 = 21;
  const flueX1 = 26;
  const flueZ0 = zMid - 3;
  const flueZ1 = zMid + 3;
  g.clearBox(flueX0, GRADE + 14, flueZ0, flueX1, chimneyTopY + 2, flueZ1);
  g.box(19, GRADE + 2, zMid - 7, 20, GRADE + 18, zMid + 7, P.chimneySoot, MAT_STONE);
  g.clearBox(21, GRADE + 2, zMid - 7, a + 5, GRADE + 20, zMid + 7);
  // 1F Brick Decoction Stove, Glowing Slow-Fire Embers & Copper Alembic Distillation Kettle
  g.box(a + 3, GRADE, zMid - 10, a + 11, GRADE + 10, zMid + 10, P.furnaceBrick, MAT_ASHLAR);
  g.clearBox(a + 5, GRADE + 1, zMid - 4, a + 12, GRADE + 8, zMid + 4);
  g.box(22, GRADE + 1, zMid - 4, a + 7, GRADE + 4, zMid + 4, P.hearthEmber, MAT_LAMP);
  g.box(a + 4, GRADE + 11, zMid - 4, a + 10, GRADE + 17, zMid + 4, P.copperKettle, MAT_BRASS);
  g.box(a + 6, GRADE + 18, zMid - 2, a + 8, GRADE + 22, zMid + 2, P.brassGold, MAT_BRASS);
  g.box(a + 6, GRADE + 21, zMid + 2, a + 7, GRADE + 22, zMid + 9, P.brassGold, MAT_BRASS);
  g.box(a + 3, GRADE + 21, zMid - 12, a + 8, GRADE + 24, zMid + 12, P.camphorDark, MAT_TIMBER);

  // Dry Closed-Shell Stone Herb-Rinsing Basin (100% dry, 0 static water voxels!)
  g.box(BASIN_X0, GRADE, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, P.stoneXY, MAT_ASHLAR);
  g.box(BASIN_X0, BASIN_RIM_Y, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, P.stoneTrim, MAT_ASHLAR);
  g.clearBox(BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 1, BASIN_Z1 - 2);

  // =========================================================================
  // 7. VINE-DRAPED FRONT PORCH, HERB BOXES & HANGING MORTAR-AND-PESTLE SIGN
  // =========================================================================
  g.clearBox(mid - DOOR_HALF, GRADE, d - 6, mid + DOOR_HALF - 1, GRADE + DOOR_H, d + 4);
  archRing(stampFront1, {
    center: mid,
    spring: GRADE + DOOR_H - 12,
    radius: DOOR_HALF,
    thickness: 4,
    depth: 4,
    stone: P.stoneTrim,
    joint: P.plinthMid,
    key: P.brassGold,
  });
  g.box(mid - DOOR_HALF - 2, GRADE, d - 4, mid - DOOR_HALF - 1, GRADE + DOOR_H, d + 1, P.camphorDark, MAT_TIMBER);
  g.box(mid + DOOR_HALF, GRADE, d - 4, mid + DOOR_HALF + 1, GRADE + DOOR_H, d + 1, P.camphorDark, MAT_TIMBER);
  g.box(mid - DOOR_HALF - 3, GRADE + DOOR_H, d - 4, mid + DOOR_HALF + 2, GRADE + DOOR_H + 3, d + 2, P.camphorDark, MAT_TIMBER);

  // Rear North Decoction Service Door (`door_north_decoction_yard`, east of stairwell)
  g.clearBox(122, GRADE, c - 4, 142, GRADE + 36, c + 6);
  archRing(stampRear1, {
    center: 132,
    spring: GRADE + 28,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.camphorDark,
    key: P.brassGold,
  });

  const pX0 = mid - 26;
  const pX1 = mid + 26;
  const pZ1 = d + 19;
  g.box(pX0 - 2, 0, d + 1, pX1 + 2, GRADE - 1, pZ1 + 2, P.plinthMid, MAT_STONE);
  g.box(mid - 18, 0, pZ1 + 3, mid + 18, GRADE - 3, pZ1 + 6, P.stoneTrim, MAT_ASHLAR);
  g.box(mid - 20, 0, pZ1 + 7, mid + 20, GRADE - 5, pZ1 + 10, P.stoneXY, MAT_ASHLAR);

  for (const px of [pX0 + 2, pX1 - 2]) {
    g.box(px - 2, GRADE, pZ1 - 2, px + 2, GRADE + 8, pZ1 + 2, P.stoneTrim, MAT_ASHLAR);
    g.box(px - 1, GRADE + 9, pZ1 - 1, px + 1, GRADE + 42, pZ1 + 1, P.camphorDark, MAT_TIMBER);
    addDiagonalBraceZ(g, px, GRADE + 34, px + (px < mid ? 7 : -7), GRADE + 41, pZ1 - 1, pZ1 + 1, P.camphorMid);
    g.box(px - 2, GRADE + 14, pZ1 - 1, px - 2, GRADE + 36, pZ1 + 1, P.vineDark, MAT_FOLIAGE);
    g.box(px + 2, GRADE + 20, pZ1 - 1, px + 2, GRADE + 38, pZ1 + 1, P.herbGreen, MAT_FOLIAGE);
  }
  g.box(pX0, GRADE + 41, pZ1 - 2, pX1, GRADE + 44, pZ1 + 2, P.camphorDark, MAT_TIMBER);
  // Sloping celadon-tile porch rain canopy + front porch awning valance (`kind: 'awning'`)
  for (let dz = 0; dz <= 22; dz += 1) {
    const ry = GRADE + 42 + Math.round((22 - dz) * 0.45);
    g.box(pX0 - 3, ry, d + dz, pX1 + 3, ry + 1, d + dz, dz % 4 === 0 ? P.roofDark : P.roofCeladon, MAT_TILE);
  }
  // Porch awning bar + cloth valance (`kind: 'awning'`)
  g.box(pX0 + 2, GRADE + 41, pZ1 + 2, pX1 - 2, GRADE + 42, pZ1 + 2, P.ironDark, MAT_IRON);
  clothRaw.push({
    gx: mid + 0.5,
    gy: GRADE + 41 - (0.3125 / VS) * 0.5 + 0.5,
    gz: pZ1 + 2.5,
    rot: [0, 0, 0],
    size: [2.75, 0.3125],
    tint: P.awningCreamHex,
    pin: 'top',
    kind: 'awning',
    amplitude: 0.035,
    phase: 0.2,
  });

  // Lush botanical herb planter boxes flanking porch entrance
  addHerbPlanterBox(g, pX0 - 16, GRADE + 1, d + 4, pX0 - 2, d + 12, P);
  addHerbPlanterBox(g, pX1 + 2, GRADE + 1, d + 4, pX1 + 16, d + 12, P);

  // Cantilevered Forged-Iron Mortar-and-Pestle Guild Signboard on right porch post
  const signX = pX1 + 2;
  const signY = GRADE + 41;
  const signZ = pZ1;
  g.box(signX, signY, signZ, signX + 16, signY + 1, signZ, P.ironDark, MAT_FORGED);
  g.box(signX, signY - 6, signZ, signX + 1, signY, signZ, P.ironDark, MAT_FORGED);
  for (let i = 0; i <= 6; i += 1) {
    g.set(signX + i, signY - 6 + i, signZ, P.ironMid(signX + i, signY - 6 + i, signZ), MAT_FORGED);
  }
  g.box(signX + 5, signY - 3, signZ, signX + 5, signY, signZ, P.brassGold, MAT_BRASS);
  g.box(signX + 13, signY - 3, signZ, signX + 13, signY, signZ, P.brassGold, MAT_BRASS);
  g.box(signX + 4, signY - 14, signZ - 1, signX + 14, signY - 4, signZ + 1, P.shutterGreen, MAT_TIMBER);
  g.box(signX + 3, signY - 15, signZ, signX + 15, signY - 14, signZ, P.ironDark, MAT_IRON);
  g.box(signX + 3, signY - 4, signZ, signX + 15, signY - 3, signZ, P.ironDark, MAT_IRON);
  // Crisp gilded-brass mortar bowl + angled pestle emblem
  g.box(signX + 6, signY - 12, signZ - 1, signX + 12, signY - 9, signZ + 1, P.brassGold, MAT_BRASS);
  g.box(signX + 7, signY - 13, signZ - 1, signX + 11, signY - 12, signZ + 1, P.brassGold, MAT_BRASS);
  g.box(signX + 10, signY - 8, signZ - 1, signX + 12, signY - 6, signZ + 1, P.brassGold, MAT_BRASS);
  g.box(signX + 15, signY - 1, signZ, signX + 16, signY + 2, signZ, P.brassGold, MAT_BRASS);

  addWallLantern(g, mid - DOOR_HALF - 4, GRADE + 30, d + 1, 0, 1, P);
  addWallLantern(g, mid + DOOR_HALF + 4, GRADE + 30, d + 1, 0, 1, P);
  addWallLantern(g, pX0 + 2, GRADE + 34, pZ1 + 2, 0, 1, P);
  addWallLantern(g, pX1 - 2, GRADE + 34, pZ1 + 2, 0, 1, P);

  // Rear herb-garden cold-frame awning & planter bed
  g.box(mid - 22, 0, c - 9, mid + 10, GRADE, c - 1, P.plinthMid, MAT_STONE);
  addHerbPlanterBox(g, mid - 20, GRADE + 1, c - 8, mid + 8, c - 2, P);
  for (let dz = 0; dz <= 10; dz += 1) {
    const ry = GRADE + 33 + Math.round((10 - dz) * 0.45);
    g.box(mid - 22, ry, c - dz, mid + 10, ry + 1, c - dz, dz % 3 === 0 ? P.roofDark : P.roofCeladon, MAT_TILE);
  }
  addWallLantern(g, mid + 10, GRADE + 26, c - 1, 0, -1, P);

  // =========================================================================
  // 8. DEEP POTION DISPLAY BAY WINDOWS & UPPER SHUTTERED WINDOWS (4 FACADES)
  // =========================================================================
  addDisplayBayWindow(g, 'front', d, a + 24, GRADE + 16, 12, 22, P, panes, clothRaw, true);
  addDisplayBayWindow(g, 'front', d, b - 24, GRADE + 16, 12, 22, P, panes, clothRaw, true);
  addUpperWindow(g, 'front', jD, a + 26, FLOOR2_Y + 14, 8, 18, P, panes);
  addUpperWindow(g, 'front', jD, mid, FLOOR2_Y + 14, 9, 18, P, panes);
  addUpperWindow(g, 'front', jD, b - 26, FLOOR2_Y + 14, 8, 18, P, panes);

  addUpperWindow(g, 'rear', c, a + 26, GRADE + 18, 8, 18, P, panes, { shutters: true, flowerBox: false });
  addUpperWindow(g, 'rear', c, b - 20, GRADE + 18, 6, 16, P, panes, { shutters: true, flowerBox: false });
  addUpperWindow(g, 'rear', jC, a + 26, FLOOR2_Y + 14, 8, 18, P, panes);
  addUpperWindow(g, 'rear', jC, mid, FLOOR2_Y + 14, 8, 18, P, panes);
  addUpperWindow(g, 'rear', jC, b - 26, FLOOR2_Y + 14, 8, 18, P, panes);

  addDisplayBayWindow(g, 'right', b, zMid, GRADE + 16, 12, 22, P, panes, clothRaw, false);
  addUpperWindow(g, 'right', jB, zMid - 26, FLOOR2_Y + 14, 8, 18, P, panes);
  addUpperWindow(g, 'right', jB, zMid + 26, FLOOR2_Y + 14, 8, 18, P, panes);

  addUpperWindow(g, 'left', a, c + 22, GRADE + 18, 6, 16, P, panes, { shutters: true, flowerBox: false });
  addUpperWindow(g, 'left', a, d - 22, GRADE + 18, 6, 16, P, panes, { shutters: true, flowerBox: false });
  addUpperWindow(g, 'left', jA, c + 22, FLOOR2_Y + 14, 6, 16, P, panes);
  addUpperWindow(g, 'left', jA, d - 22, FLOOR2_Y + 14, 6, 16, P, panes);

  // =========================================================================
  // 9. WALKABLE 1F DISPENSARY (HUNDRED-DRAWER CABINET, COUNTER) & 25-TREAD STAIR
  // =========================================================================
  g.box(a + 22, GRADE, c + 5, mid + 16, GRADE + 38, c + 11, P.camphorDark, MAT_TIMBER);
  for (let cy = GRADE + 4; cy <= GRADE + 34; cy += 6) {
    for (let cx = a + 25; cx <= mid + 12; cx += 8) {
      g.box(cx, cy, c + 11, cx + 5, cy + 4, c + 12, P.camphorMid, MAT_TIMBER);
      g.set(cx + 2, cy + 2, c + 12, P.brassGold(cx + 2, cy + 2, c + 12), MAT_BRASS);
    }
  }
  g.box(a + 28, GRADE, c + 24, mid + 16, GRADE + 14, c + 30, P.camphorMid, MAT_TIMBER);
  g.box(a + 27, GRADE + 14, c + 23, mid + 17, GRADE + 15, c + 31, P.camphorLight, MAT_TIMBER);
  g.box(mid - 4, GRADE + 16, c + 26, mid + 4, GRADE + 21, c + 28, P.brassGold, MAT_BRASS);

  // Solid 25-tread camphorwood staircase along East interior wall ascending South -> North (2.5 vox/step, even tops)
  const stairX0 = b - 22;
  const stairX1 = stairX0 + STAIR_WIDTH - 1;
  const stairStartZ = 114;
  const stairEndZ = 53;

  g.clearBox(stairX0 - 1, FLOOR2_Y - 3, stairEndZ, stairX1 + 2, FLOOR2_Y + 18, stairStartZ + 2);
  // Solid landing fascia at north stairwell lip (z = stairEndZ - 5 .. stairEndZ - 1) so top treads have no undercut overhang
  g.box(stairX0 - 1, FLOOR2_Y - 5, stairEndZ - 5, stairX1 + 1, FLOOR2_Y, stairEndZ - 1, P.camphorDark, MAT_TIMBER);
  let curStairZ = stairStartZ;
  for (let i = 0; i < TREADS; i += 1) {
    const topVox = GRADE + 1 + i * STAIR_RISE; // solid top voxel 17, 19, ..., 65 -> top surface 18, 20, ..., 66 (even!)
    const run = i % 2 === 0 ? 2 : 3;
    const tz0 = curStairZ - run + 1;
    g.box(stairX0, GRADE, tz0, stairX1, topVox, curStairZ, P.camphorMid, MAT_TIMBER);
    g.box(stairX0, topVox, tz0, stairX1, topVox, curStairZ, P.camphorLight, MAT_TIMBER);
    curStairZ -= run;
  }
  g.box(stairX0 - 2, FLOOR2_Y + 12, stairEndZ, stairX0 - 1, FLOOR2_Y + 14, stairStartZ, P.camphorDark, MAT_TIMBER);
  for (let bz = stairEndZ + 2; bz <= stairStartZ - 2; bz += 6) {
    g.box(stairX0 - 2, FLOOR2_Y + 1, bz, stairX0 - 1, FLOOR2_Y + 12, bz, P.camphorMid, MAT_TIMBER);
  }

  // 2F Herb-drying loft overhead hanging beams with dried sage & lavender bundles (kept >= 2.0m above 2F floor)
  for (const bx of [a + 28, mid - 12, mid + 20]) {
    g.box(bx, PLATE - 6, c + 10, bx + 2, PLATE - 4, d - 10, P.camphorDark, MAT_TIMBER);
    for (let hz = c + 20; hz <= d - 20; hz += 16) {
      g.box(bx, PLATE - 11, hz, bx + 2, PLATE - 7, hz + 2, hz % 32 === 0 ? P.lavender : P.herbGreen, MAT_FOLIAGE);
    }
  }

  // =========================================================================
  // 10. PIER-MOUNTED 2F BOTANICAL GUILD BANNERS (iron rod FIRST, brass collars LAST)
  // =========================================================================
  // Solid half-timber wall bays flanking 2F windows (jA+10 = 38, jB-10 = 165, East pier zMid)
  addPierBannerZ(g, jA + 8, jD, 1, FLOOR2_Y + 41, 0.56, 1.38, P.awningGreenHex, P, clothRaw, 0.6);
  addPierBannerZ(g, jB - 8, jD, 1, FLOOR2_Y + 41, 0.56, 1.38, 0xe0a23a, P, clothRaw, 1.4);
  addPierBannerX(g, zMid, jB, 1, FLOOR2_Y + 41, 0.56, 1.38, P.awningGreenHex, P, clothRaw, 2.2);

  // Final re-clear pass on front/rear doorways & hollow chimney flue
  g.clearBox(mid - DOOR_HALF, GRADE, d - 6, mid + DOOR_HALF - 1, GRADE + DOOR_H, d + 4);
  g.clearBox(122, GRADE, c - 4, 142, GRADE + 36, c + 6);
  g.clearBox(flueX0, GRADE + 14, flueZ0, flueX1, chimneyTopY + 2, flueZ1);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 5);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 5);
  const roomX = r4((rx0 + rx1) * 0.5);
  const roomZ = r4((rz0 + rz1) * 0.5);
  const roomHx = r4(Math.max(1.5, (rx1 - rx0) * 0.5));
  const roomHz = r4(Math.max(1.5, (rz1 - rz0) * 0.5));

  const stairRect = Object.freeze({
    x: r4((((stairX0 + stairX1) * 0.5 - occ.cx) * VS)),
    z: r4((((stairEndZ + stairStartZ) * 0.5 - occ.cz) * VS)),
    hx: r4((STAIR_WIDTH * 0.5 * VS)),
    hz: r4(((TREADS * STAIR_RUN * 0.5) * VS)),
  });

  const doorFront = Object.freeze({
    x: lx(mid),
    z: lz(d - 1),
    hx: r4(DOOR_HALF * VS),
    hz: r4(3 * VS),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'apothecary_dispensary_and_alembic_1f',
        kind: 'premises_apothecary_ground',
        floorId: 0,
        floorY: 0,
        ceiling: UPPER_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorFront]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'herb_drying_and_maceration_loft_2f',
        kind: 'premises_apothecary_loft',
        floorId: 1,
        floorY: UPPER_METERS,
        ceiling: STORY2_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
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

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze(p.rot.map(r4)),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xa6e6ce,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze((cp.rot || [0, 0, 0]).map(r4)),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        ...(cp.kind ? { kind: cp.kind } : {}),
        amplitude: cp.amplitude ?? 0.055,
        phase: cp.phase ?? +(idx * 0.67).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    chimneyFlue: Object.freeze({
      continuousHollowFlue: true,
      flueCenterX: lx((flueX0 + flueX1) * 0.5),
      flueCenterZ: lz(zMid),
      hearthFloorY: ly(GRADE + 2),
      chimneyCrownY: ly(chimneyTopY),
    }),
  });

  const h = finish(resolvedId, g, { ...ctx, inspectGrid: undefined }, {
    spec,
    facadePlan,
    frontageSpec,
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
  });

  // Shift vertex Y buffers directly by ORIGIN_Y (-1.0m) for zero-drift slope-ready grounding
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

  h.groundOffsetY = 0;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const kineticParts = Object.freeze([]);

// Reconciled union of la21 primary sockets + p3b legacy sockets (8 total)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'apothecary_counter_threshold',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.9 }) }),
  }),
  Object.freeze({
    id: 'door_south_apothecary_shop',
    kind: 'door',
    label: '百草药铺正门',
    approachLocal: makePose(PLAN_MID, GRADE + 1, PLAN_D + 12, Math.PI),
    contactLocal: makePose(PLAN_MID, GRADE + 1, PLAN_D, Math.PI),
    exitLocal: makePose(PLAN_MID, GRADE + 1, PLAN_D - 10, 0),
  }),
  Object.freeze({
    id: 'door_north_decoction_yard',
    kind: 'door',
    label: '后坊炮制侧门',
    approachLocal: makePose(132, GRADE + 1, PLAN_C - 8, 0),
    contactLocal: makePose(132, GRADE + 1, PLAN_C, 0),
    exitLocal: makePose(132, GRADE + 1, PLAN_C + 8, Math.PI),
  }),
  Object.freeze({
    id: 'storage_hundred_herb_drawers',
    kind: 'storage',
    label: '百草樟木药斗墙',
    approachLocal: makePose(PLAN_MID - 12, GRADE + 1, PLAN_C + 18, Math.PI),
    contactLocal: makePose(PLAN_MID - 12, GRADE + 18, PLAN_C + 11, Math.PI),
    exitLocal: makePose(PLAN_MID - 12, GRADE + 1, PLAN_C + 22, 0),
  }),
  Object.freeze({
    id: 'storage_loft_drying_racks',
    kind: 'storage',
    label: '二层干草药罐架',
    approachLocal: makePose(PLAN_MID + 20, FLOOR2_Y + 1, Z_MID, Math.PI * 0.5),
    contactLocal: makePose(PLAN_MID + 30, FLOOR2_Y + 14, Z_MID, Math.PI * 0.5),
    exitLocal: makePose(PLAN_MID + 14, FLOOR2_Y + 1, Z_MID, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_alembic_decoction',
    kind: 'station',
    label: '炼药蒸馏炉与研钵台',
    approachLocal: makePose(PLAN_A + 20, GRADE + 1, Z_MID, -Math.PI * 0.5),
    contactLocal: makePose(PLAN_A + 11, GRADE + 14, Z_MID, -Math.PI * 0.5),
    exitLocal: makePose(PLAN_A + 26, GRADE + 1, Z_MID, Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'text_herb_formulary_ledger',
    kind: 'text',
    label: '抓药方剂典册柜台',
    approachLocal: makePose(PLAN_MID - 4, GRADE + 1, PLAN_C + 36, Math.PI),
    contactLocal: makePose(PLAN_MID - 4, GRADE + 16, PLAN_C + 28, Math.PI),
    exitLocal: makePose(PLAN_MID - 4, GRADE + 1, PLAN_C + 40, 0),
  }),
  Object.freeze({
    id: 'light_showcase_apothecary_lamps',
    kind: 'light',
    label: '药铺橱窗暖灯与门廊吊灯',
    approachLocal: makePose(PLAN_A + 24, GRADE + 1, PLAN_D + 12, Math.PI),
    contactLocal: makePose(PLAN_A + 24, GRADE + 28, PLAN_D + 2, Math.PI),
    exitLocal: makePose(PLAN_A + 24, GRADE + 1, PLAN_D + 16, 0),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'apothecary_shop',
  style: 'hundred_herb_apothecary_shop',
  storageProfile: Object.freeze({
    kind: 'apothecary_herb_cabinet',
    slots: 36,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'apothecary_station',
      kind: 'station',
      domain: 'alchemy',
      socket: 'apothecary_counter_threshold',
      at: Object.freeze([0, 0, 3.2]),
    }),
    Object.freeze({
      id: 'door_south_apothecary_shop',
      kind: 'door',
      socket: 'door_south_apothecary_shop',
      at: Object.freeze([toLocalX(PLAN_MID), toLocalY(GRADE + 1), toLocalZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'door_north_decoction_yard',
      kind: 'door',
      socket: 'door_north_decoction_yard',
      at: Object.freeze([toLocalX(132), toLocalY(GRADE + 1), toLocalZ(PLAN_C)]),
    }),
    Object.freeze({
      id: 'storage_hundred_herb_drawers',
      kind: 'storage',
      socket: 'storage_hundred_herb_drawers',
      slots: 20,
      accepts: Object.freeze(['herb', 'reagent', 'powder', 'potion']),
      at: Object.freeze([toLocalX(PLAN_MID - 12), toLocalY(GRADE + 18), toLocalZ(PLAN_C + 11)]),
    }),
    Object.freeze({
      id: 'storage_loft_drying_racks',
      kind: 'storage',
      socket: 'storage_loft_drying_racks',
      slots: 16,
      accepts: Object.freeze(['dried_herb', 'tincture', 'elixir', 'jar']),
      at: Object.freeze([toLocalX(PLAN_MID + 30), toLocalY(FLOOR2_Y + 14), toLocalZ(Z_MID)]),
    }),
    Object.freeze({
      id: 'station_alembic_decoction',
      kind: 'station',
      domain: 'alchemy',
      socket: 'station_alembic_decoction',
      at: Object.freeze([toLocalX(PLAN_A + 11), toLocalY(GRADE + 14), toLocalZ(Z_MID)]),
    }),
    Object.freeze({
      id: 'text_herb_formulary_ledger',
      kind: 'text',
      socket: 'text_herb_formulary_ledger',
      at: Object.freeze([toLocalX(PLAN_MID - 4), toLocalY(GRADE + 16), toLocalZ(PLAN_C + 28)]),
    }),
    Object.freeze({
      id: 'light_showcase_apothecary_lamps',
      kind: 'light',
      socket: 'light_showcase_apothecary_lamps',
      at: Object.freeze([toLocalX(PLAN_A + 24), toLocalY(GRADE + 28), toLocalZ(PLAN_D + 2)]),
    }),
  ]),
});

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.375, y: -1, z: -4.9063 }),
      max: Object.freeze({ x: 5.375, y: -0.25, z: 4.9063 }),
    }),
  }),
  Object.freeze({
    id: `${entryId}_col_roof`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 1,
    revision: 1,
    tag: 'celadon_tile_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.125, y: 6.25, z: -4.25 }),
      max: Object.freeze({ x: 5.125, y: 9.875, z: 4.25 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({
      id: 98211,
      domainId: 0,
      floorId: 0,
      ownerId: 9821,
      bottomY: -1,
      topY: 0,
      y: 0,
      minX: -4.125,
      maxX: 4.375,
      minZ: -4.0,
      maxZ: 2.75,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 98212,
      domainId: 0,
      floorId: 1,
      ownerId: 9821,
      bottomY: 3.0,
      topY: 3.25,
      y: 3.25,
      minX: -4.125,
      maxX: 4.375,
      minZ: -4.0,
      maxZ: 2.75,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_porch_street',
      kind: 'street',
      at: Object.freeze([0.125, -0.25, 4.75]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({
      id: 'dispensary_counter_top',
      kind: 'decorative',
      at: Object.freeze([-0.4375, 1.0, -2.5]),
    }),
    Object.freeze({
      id: 'front_porch_step_deck',
      kind: 'decorative',
      at: Object.freeze([1.1563, 0, 4.3125]),
    }),
    Object.freeze({
      id: 'nw_herb_cabinet_niche',
      kind: 'decorative',
      at: Object.freeze([-3.0313, 0, -2.5625]),
    }),
    Object.freeze({
      id: 'se_loft_stair_corner_lod1',
      kind: 'decorative',
      at: Object.freeze([4.1875, 3.25, 2.625]),
    }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'plinth_superstructure_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'north_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.5, 0, -4.125]),
            Object.freeze([-1.0, 0, -4.125]),
            Object.freeze([4.0, 0, -4.125]),
          ]),
        }),
        Object.freeze({
          id: 'south_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.5, 0, 2.875]),
            Object.freeze([3.5, 0, 2.875]),
          ]),
        }),
        Object.freeze({
          id: 'east_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([4.5, 0, -2.5]),
            Object.freeze([4.5, 0, 1.5]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan_slot', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.75, 10.875, 9.8125], options: ['plan_primary', 'plan_alt'] },
    { id: 'apothecary_loft_stair', kind: 'stair', at: [3.6875, 0, -0.625], yaw: 0, sizeM: [1.5, 3.75, 6.5], options: ['stair_camphor'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'apothecary_dispensary_and_alembic_1f', floorId: 0, floorY: 0, ceiling: 3.25, kind: 'shop', x: 0.125, z: -0.625, hx: 4.125, hz: 3.25 },
        { roomId: 'herb_drying_and_maceration_loft_2f', floorId: 1, floorY: 3.25, ceiling: 2.875, kind: 'workshop', x: 0.125, z: -0.625, hx: 4.125, hz: 3.25 },
      ],
      connectors: [
        { id: 'apothecary_loft_stair', kind: 'stair', from: 'apothecary_dispensary_and_alembic_1f', to: 'herb_drying_and_maceration_loft_2f' },
      ],
      targets: [
        { id: 'target_apothecary_counter', kind: 'alchemy', at: [0.125, 0, 0] },
        { id: 'target_herb_loft', kind: 'room', at: [0.125, 3.25, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'apothecary_dispensary_and_alembic_1f' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'apothecary_dispensary_and_alembic_1f', floorId: 0, floorY: 0, ceiling: 3.25, kind: 'shop', x: -1.75, z: -0.625, hx: 2.25, hz: 3.25 },
        { roomId: 'apothecary_dispensary_and_alembic_1f_alcove', floorId: 0, floorY: 0, ceiling: 3.25, kind: 'alcove', x: 2.375, z: -0.625, hx: 1.875, hz: 3.25 },
        { roomId: 'herb_drying_and_maceration_loft_2f', floorId: 1, floorY: 3.25, ceiling: 2.875, kind: 'workshop', x: 0.125, z: -0.625, hx: 4.125, hz: 3.25 },
      ],
      connectors: [
        { id: 'door_alt_apothecary_dispensary_and_alembic_1f_alcove', kind: 'doorway', from: 'apothecary_dispensary_and_alembic_1f', to: 'apothecary_dispensary_and_alembic_1f_alcove', points: [[-0.5, 0, 0], [1.25, 0, 0]] },
        { id: 'apothecary_loft_stair', kind: 'stair', from: 'apothecary_dispensary_and_alembic_1f_alcove', to: 'herb_drying_and_maceration_loft_2f' },
      ],
      targets: [
        { id: 'target_apothecary_counter', kind: 'alchemy', at: [-1.75, 0, 0] },
        { id: 'apothecary_dispensary_and_alembic_1f_alcove_target', kind: 'room', at: [2.0, 0, 0] },
        { id: 'target_herb_loft', kind: 'room', at: [0.125, 3.25, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'apothecary_dispensary_and_alembic_1f' }],
    },
    { id: 'stair_camphor', kind: 'stair', widthM: 1.0, points: [[0, 0, 2.25], [0, 3.25, -2.5]] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

const _ROOMKIT_FLOORS = Object.freeze([0, UPPER_METERS]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolved = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildBase(resolved, ctx);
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
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
    handle.architecture = architecture;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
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
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  build,
  buildVisual,
});
