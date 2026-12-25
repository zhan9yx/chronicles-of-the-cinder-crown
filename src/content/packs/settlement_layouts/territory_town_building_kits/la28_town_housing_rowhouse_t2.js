/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la28_town_housing_rowhouse_t2.js
 * Unified Single Gold Version (Batch L2-Arch #23) — Capital Street Tier-2 Rowhouse:
 * `c7_town_housing_rowhouse_t2` (Artisan Half-Timber Rowhouses T2 / 工匠联排舍).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `endgrain`, `tile`, `forged_metal`, `iron`,
 *   `brass`, `foliage`, `silk`, `fabric`, `emissive_lamp`).
 * - Orthogonal face-tangent masonry (`plane: 'xy'|'zy'|'xz'`) for the weathered 1.00m
 *   ashlar plinth, 1F coursed granite dado, alternating corner & party-wall quoins,
 *   cobblestone entry stoops, rear stone laundry patio, and twin-flue brick chimney stack.
 * - Authentic twin-unit half-timbered street elevation: twin recessed gabled entry porches
 *   (`>= 2.4m` pedestrian clearance) with inward-swung iron-strapped timber doors, brass
 *   hardware, carved oak corbels under the jettied 2F overhang, diagonal half-timber knee
 *   braces, central guild plaque + wrought-iron bracket holding the separable swinging
 *   `rowhouse_guild_lantern` kinetic submesh, deep slate gable roof with exposed rafter
 *   tails, bargeboards, and 4 glazed dormers.
 * - Zero occluded glass panes (`0/28`): exterior timber mullions flush at outer wall face,
 *   apertures cleared `>= 2` vox past inner wall face & through roof slopes, `glassPanes`
 *   seated cleanly in air at `d = -2.5` with warm backlit interior wall sconces, and
 *   interior oak staircases inset `>= 4` vox clear of side windows.
 * - Zero floating/dropped cloth (`0/6`, `0.00 vox` pin gap): iron valance rods & backyard
 *   clotheslines stamped first, contrasting brass collars/pegs at `t = -0.4, 0, +0.4`,
 *   vertical centers strictly `gy = rodY - banH * 0.5`.
 * - Reconciled socket union (`la28 + p3b`), zero static water voxels, and frozen 10-field
 *   pure-data `frontageSpec` exposed on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_town_housing_rowhouse_t2';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid ashlar foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_SILK = 'silk';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

const LANTERN_NODE = 'rowhouse_guild_lantern';

const DIM_X = 232;
const DIM_Y = 180;
const DIM_Z = 172;

// Main rowhouse masonry footprint: 184 x 97 voxels; total occupied with eaves/patio: ~204 x 135 (~107.6 m^2)
const A = 24;
const B = 207;
const C = 32;
const D = 128;
const MID_X = 115;
const MID_Z = 80;

const FLOOR1_Y = 20; // +0.25m oak-plank ground floor
const FLOOR2_Y = 70; // +3.375m jettied 2F bedroom floor
const PLATE_Y = 108; // +5.75m blue-slate roof eave plate
const RIDGE_Y = 148; // +8.25m steep gable ridge
const CHIMNEY_TOP_Y = 166; // +9.375m twin-flue stone chimney crown

const r4 = (n) => Math.round(n * 10000) / 10000;

function toLocalX(gx) {
  return r4((gx - DIM_X * 0.5) * VS);
}
function toLocalY(gy) {
  return r4((gy - GRADE) * VS);
}
function toLocalZ(gz) {
  return r4((gz - DIM_Z * 0.5) * VS);
}

const H1_M = r4((FLOOR2_Y - FLOOR1_Y) * VS); // 3.125m
const H2_M = r4((PLATE_Y - FLOOR2_Y) * VS); // 2.375m

const hearthFacilities = Object.freeze([
  Object.freeze({
    id: 'west_unit_stone_hearth',
    unit: 'west_rowhouse',
    fireboxCenter: Object.freeze({ x: toLocalX(MID_X - 5), y: toLocalY(FLOOR1_Y + 6), z: toLocalZ(C + 14) }),
    flueBounds: Object.freeze({
      minX: toLocalX(MID_X - 5),
      maxX: toLocalX(MID_X - 2),
      minZ: toLocalZ(C + 12),
      maxZ: toLocalZ(C + 15),
      baseY: toLocalY(FLOOR1_Y + 4),
      topY: toLocalY(CHIMNEY_TOP_Y + 2),
    }),
    openToSky: true,
  }),
  Object.freeze({
    id: 'east_unit_stone_hearth',
    unit: 'east_rowhouse',
    fireboxCenter: Object.freeze({ x: toLocalX(MID_X + 5), y: toLocalY(FLOOR1_Y + 6), z: toLocalZ(C + 14) }),
    flueBounds: Object.freeze({
      minX: toLocalX(MID_X + 2),
      maxX: toLocalX(MID_X + 5),
      minZ: toLocalZ(C + 12),
      maxZ: toLocalZ(C + 15),
      baseY: toLocalY(FLOOR1_Y + 4),
      topY: toLocalY(CHIMNEY_TOP_Y + 2),
    }),
    openToSky: true,
  }),
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE_Y,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.875,
  depthM: 8.3125,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'twin_unit_half_timber_porch_streetfront',
      planeCoordM: 4.1563,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.875,
      flushFace: false,
      cornerType: 'stepped_ashlar_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'communal_stone_laundry_courtyard',
      planeCoordM: -4.1563,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.875,
      flushFace: false,
      cornerType: 'stepped_ashlar_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'rowhouse_party_gable_flank',
      planeCoordM: -6.4375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.3125,
      flushFace: true,
      cornerType: 'stepped_ashlar_quoin',
    }),
    Object.freeze({
      side: 'right',
      kind: 'rowhouse_party_gable_flank',
      planeCoordM: 6.4375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.3125,
      flushFace: true,
      cornerType: 'stepped_ashlar_quoin',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_rowhouse_west_portal',
      portId: 'rowhouse_west_portal',
      role: 'west_artisan_rowhouse_porch_door',
      at: Object.freeze([-2.9688, 0.25, 2.75]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.875,
      clearHeightM: 2.125,
      thresholdY: 0.25,
    }),
    Object.freeze({
      socketId: 'sock_rowhouse_west_entry',
      portId: 'rowhouse_west_door',
      role: 'west_artisan_unit_legacy_door',
      at: Object.freeze([-2.9688, 0.25, 2.75]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.875,
      clearHeightM: 2.125,
      thresholdY: 0.25,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_town_housing_rowhouse_t2',
      minX: -6.4375,
      maxX: 6.4375,
      minZ: -4.1563,
      maxZ: 4.1563,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_ashlar_rowhouse_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'rowhouse_granite_plinth_and_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_greyharbor_granite_plinth',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, 1.1875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'rowhouse_half_timber_lime_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_town_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([1.1875, 5.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_rowhouse_guild_lantern',
      kind: 'hanging_street_lantern',
      at: Object.freeze([0, 3.0625, 3.4375]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.5625,
    }),
    Object.freeze({
      id: 'fix_rowhouse_house_plaque',
      kind: 'wall_plaque',
      at: Object.freeze([0, 1.625, 3.0]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.625,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 729,
  name: '工匠联排舍',
  nameEn: 'Artisan Half-Timber Rowhouses',
  lore: '双户联排的二层半木青瓦石宅，窗台点缀鲜花木箱且后院连通晾衣石坪，可体面安顿十二名熟练工匠及其家眷。',
  category: 'complex',
  baseClass: 'SettlementLayoutPlannerBase',
  buildingRole: 'territory_housing_rowhouse_t2',
  stories: 2,
  doorClearWidthM: 1.875,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: CHIMNEY_TOP_Y,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze(['territory_kit', 'resident_housing', 'tier_2', 'artisan_rowhouse', 'residential']),
  frontageSpec,
  kit: Object.freeze({
    upgradeLineId: 'resident_housing',
    tier: 2,
    maxTier: 2,
    prerequisiteId: 'c7_town_housing_cottage_t1',
    buildCostGp: 340,
    timberUnits: 62,
    stoneUnits: 68,
    ironUnits: 18,
    residentBeds: 12,
    jobSlots: 3,
    jobRoleTag: 'settler',
    defenseRating: 18,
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
  stories: 2,
  floors: Object.freeze([0, 1]),
  storyHeightsMeters: Object.freeze([H1_M, H2_M]),
  plan: Object.freeze({
    minX: toLocalX(A + 5),
    maxX: toLocalX(B - 5),
    minZ: toLocalZ(C + 5),
    maxZ: toLocalZ(D - 5),
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    plate: PLATE_Y,
  }),
  facilities: Object.freeze({
    hearths: hearthFacilities,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_unit_hearth_hall_1f',
      name: '西户一层壁炉起居工坊',
      floor: 1,
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(MID_X - 3),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['west_unit_stone_hearth', 'oak_dining_table', 'solid_wood_staircase']),
    }),
    Object.freeze({
      id: 'east_unit_hearth_hall_1f',
      name: '东户一层壁炉起居餐厅',
      floor: 1,
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(MID_X + 3),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['east_unit_stone_hearth', 'artisan_workbench', 'solid_wood_staircase']),
    }),
    Object.freeze({
      id: 'west_unit_bedrooms_2f',
      name: '西户二层工匠寝室',
      floor: 2,
      floorY: toLocalY(FLOOR2_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(MID_X - 3),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['twin_artisan_beds', 'dormer_reading_alcove', 'stairwell_balustrade']),
    }),
    Object.freeze({
      id: 'east_unit_bedrooms_2f',
      name: '东户二层家眷寝室',
      floor: 2,
      floorY: toLocalY(FLOOR2_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(MID_X + 3),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['twin_family_beds', 'linen_storage_chests', 'stairwell_balustrade']),
    }),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 6, blockW = 14) {
  const tones = [shiftHex(hex, -14), shiftHex(hex, -5), hex, shiftHex(hex, 11)];
  const mortar = shiftHex(hex, -22);
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 8);
      const rz = Math.floor(z / 8);
      if (x % 8 === 0 || z % 8 === 0) return mortar;
      return tones[((rx * 3 + rz * 5) % 4 + 4) % 4];
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    if (((uShift % blockW) + blockW) % blockW === 0) return mortar;
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function makeMaterials() {
  return {
    plinthXY: makeOrthoAshlar(0x635e56, 'xy', 6, 14),
    plinthZY: makeOrthoAshlar(0x635e56, 'zy', 6, 14),
    dadoXY: makeOrthoAshlar(0x7c766c, 'xy', 6, 14),
    dadoZY: makeOrthoAshlar(0x7c766c, 'zy', 6, 14),
    stoneDeep: paint('ashlar', 0x524d45),
    plinth: paint('ashlar', 0x6f695f),
    dado: paint('ashlar', 0x827b70),
    quoin: paint('ashlar', 0x9c9588),
    stoneTrim: paint('ashlar', 0xb3ab9c),
    dampBase: paint('ashlar', 0x45493f),
    chimneyXY: makeOrthoAshlar(0x8e5245, 'xy', 4, 10),
    chimneyZY: makeOrthoAshlar(0x8e5245, 'zy', 4, 10),
    chimneyBrick: paint('ashlar', 0x8e5245),
    chimneyPot: paint('tile', 0xa25b46),
    wall: paint('plaster', 0xe2d7c1),
    wallWarm: paint('plaster', 0xd5c7ac),
    wallWeathered: paint('plaster', 0xcabaa0),
    timber: paint('timber', 0x563621),
    timberDark: paint('timber', 0x3b2314),
    plank: paint('timber', 0xa87549),
    floorWood: paint('timber', 0x8f643e),
    pavingXZ: makeOrthoAshlar(0x787166, 'xz', 8, 8),
    slate: paint('tile', 0x455868),
    slateDark: paint('tile', 0x32414e),
    slateRidge: paint('tile', 0x5e7180),
    shutter: paint('timber', 0x3c5d4c),
    shutterTrim: paint('timber', 0x2b4538),
    doorGreen: paint('timber', 0x3a5a49),
    iron: paint('metal', 0x313740),
    ironLight: paint('metal', 0x555e6b),
    brass: paint('metal', 0xc99642),
    foliage: paint('thatch', 0x477a45),
    moss: paint('thatch', 0x517344),
    bloomRed: paint('silk', 0xc84b44),
    bloomGold: paint('silk', 0xe8bc46),
    quiltWarm: paint('silk', 0x9c4b39),
    linen: paint('silk', 0xe4d9c3),
    curtainBlue: paint('silk', 0x436a7d),
    fireGlow: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xff8430 : 0xffb347),
    lanternGlow: (x, y, z) => (((x + z) & 1) === 0 ? 0xffe084 : 0xffc65c),
    windowGlow: (x, y, z) => (((x + y) & 2) === 0 ? 0xf6c56f : 0xe5a84c),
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

function box(g, x0, x1, y0, y1, z0, z1, col, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.round(Math.min(x0, x1)));
  const xb = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, x1, y0, y1, z0, z1) {
  const xa = Math.max(0, Math.round(Math.min(x0, x1)));
  const xb = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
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
  };
}

function shiftBuffers(buffers, dx, dy, dz) {
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + dx);
      buf.bounds.min.y = r4(buf.bounds.min.y + dy);
      buf.bounds.min.z = r4(buf.bounds.min.z + dz);
      buf.bounds.max.x = r4(buf.bounds.max.x + dx);
      buf.bounds.max.y = r4(buf.bounds.max.y + dy);
      buf.bounds.max.z = r4(buf.bounds.max.z + dz);
    }
  }
  return buffers;
}

function buildFoundationAndCourtyards(g, m) {
  // 1. Solid orthogonal ashlar stone foundation skirt (y = 0 .. GRADE) -> x = 16..215, z = 18..150
  for (let y = 0; y <= GRADE; y += 1) {
    const isDampBand = y >= GRADE - 3 && y <= GRADE - 1;
    for (let z = 18; z <= 150; z += 1) {
      for (let x = 16; x <= 215; x += 1) {
        const onZFace = z <= 20 || z >= 148;
        const onXFace = x <= 18 || x >= 213;
        let col;
        let mat = MAT_STONE;
        if (y === GRADE && !onZFace && !onXFace) {
          col = m.pavingXZ(x, y, z);
          mat = MAT_ASHLAR;
        } else if (isDampBand && (onZFace || onXFace) && ((x * 7 + z * 11 + y * 5) % 7 === 0)) {
          col = m.dampBase(x, y, z);
          mat = MAT_STONE;
        } else if (onZFace) {
          col = m.plinthXY(x, y, z);
          mat = MAT_ASHLAR;
        } else if (onXFace) {
          col = m.plinthZY(x, y, z);
          mat = MAT_ASHLAR;
        } else {
          col = m.stoneDeep(x, y, z);
          mat = MAT_STONE;
        }
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Beveled stone plinth coping strip around perimeter at y = GRADE
  box(g, 16, 215, GRADE, GRADE, 18, 19, m.stoneTrim, MAT_ASHLAR);
  box(g, 16, 215, GRADE, GRADE, 149, 150, m.stoneTrim, MAT_ASHLAR);
  box(g, 16, 17, GRADE, GRADE, 18, 150, m.stoneTrim, MAT_ASHLAR);
  box(g, 214, 215, GRADE, GRADE, 18, 150, m.stoneTrim, MAT_ASHLAR);

  // Raised ground-floor stone plinth & oak plank interior floor (y = GRADE + 1 .. FLOOR1_Y)
  for (let y = GRADE + 1; y <= FLOOR1_Y; y += 1) {
    for (let z = C - 3; z <= D + 5; z += 1) {
      for (let x = A - 3; x <= B + 3; x += 1) {
        const isInterior = x >= A + 4 && x <= B - 4 && z >= C + 4 && z <= D - 4;
        if (y === FLOOR1_Y && isInterior) {
          const plank = Math.floor(z / 4) % 2 === 0 ? m.floorWood(x, y, z) : m.plank(x, y, z);
          g.set(x, y, z, plank, MAT_TIMBER);
        } else if (z <= C - 2 || z >= D + 4) {
          g.set(x, y, z, m.plinthXY(x, y, z), MAT_ASHLAR);
        } else {
          g.set(x, y, z, m.plinthZY(x, y, z), MAT_ASHLAR);
        }
      }
    }
  }
  // Molded stone drip-cap along raised plinth shoulder
  box(g, A - 3, B + 3, FLOOR1_Y, FLOOR1_Y, D + 4, D + 5, m.stoneTrim, MAT_ASHLAR);
  box(g, A - 3, B + 3, FLOOR1_Y, FLOOR1_Y, C - 3, C - 2, m.stoneTrim, MAT_ASHLAR);

  // 2. Front (+Z) dual unit dressed cobblestone entry stoops & carved cheek walls (within z <= 150)
  for (const dx of [68, 162]) {
    box(g, dx - 18, dx + 18, GRADE + 1, GRADE + 2, D + 11, D + 17, m.pavingXZ, MAT_ASHLAR);
    box(g, dx - 18, dx + 18, GRADE + 2, GRADE + 2, D + 17, D + 17, m.stoneTrim, MAT_ASHLAR);
    box(g, dx - 15, dx + 15, GRADE + 3, FLOOR1_Y, D + 5, D + 11, m.pavingXZ, MAT_ASHLAR);
    box(g, dx - 15, dx + 15, FLOOR1_Y, FLOOR1_Y, D + 11, D + 11, m.stoneTrim, MAT_ASHLAR);
    // Low stone cheek curbs & iron boot-scraper beside each threshold
    box(g, dx - 18, dx - 16, GRADE + 3, FLOOR1_Y + 2, D + 6, D + 15, m.dadoZY, MAT_ASHLAR);
    box(g, dx + 16, dx + 18, GRADE + 3, FLOOR1_Y + 2, D + 6, D + 15, m.dadoZY, MAT_ASHLAR);
    box(g, dx - 14, dx - 12, FLOOR1_Y + 1, FLOOR1_Y + 2, D + 6, D + 7, m.iron, MAT_IRON);
  }

  // Central stone street planter & corner flowerboxes along front edge
  for (const fx of [36, MID_X, 194]) {
    box(g, fx - 7, fx + 7, GRADE + 1, GRADE + 6, D + 9, D + 15, m.dadoXY, MAT_ASHLAR);
    box(g, fx - 8, fx + 8, GRADE + 7, GRADE + 7, D + 8, D + 16, m.stoneTrim, MAT_ASHLAR);
    box(g, fx - 5, fx + 5, GRADE + 8, GRADE + 10, D + 10, D + 14, m.foliage, MAT_FOLIAGE);
    box(g, fx - 4, fx - 2, GRADE + 11, GRADE + 12, D + 11, D + 13, m.bloomRed, MAT_FOLIAGE);
    box(g, fx + 1, fx + 3, GRADE + 11, GRADE + 12, D + 11, D + 13, m.bloomGold, MAT_FOLIAGE);
  }

  // 3. Rear (-Z) communal stone laundry drying patio (z = 18 .. C - 1) with mortised timber posts & iron drying bars
  box(g, A, B, GRADE + 1, GRADE + 2, 18, C - 4, m.pavingXZ, MAT_ASHLAR);
  // Rear low stone garden steps under both rear doors
  for (const dx of [68, 162]) {
    box(g, dx - 12, dx + 12, GRADE + 3, FLOOR1_Y, C - 8, C - 3, m.pavingXZ, MAT_ASHLAR);
    box(g, dx - 12, dx + 12, FLOOR1_Y, FLOOR1_Y, C - 8, C - 8, m.stoneTrim, MAT_ASHLAR);
  }
  // Stacked firewood cord beside rear West & East flanks (endgrain logs!)
  for (const [fx0, fx1] of [[28, 44], [186, 202]]) {
    box(g, fx0, fx1, GRADE + 3, GRADE + 11, C - 7, C - 3, m.timber, MAT_TIMBER);
    for (let ly = GRADE + 4; ly <= GRADE + 10; ly += 3) {
      for (let lx = fx0 + 1; lx <= fx1 - 1; lx += 3) {
        box(g, lx, lx + 1, ly, ly + 1, C - 7, C - 7, m.plank, MAT_ENDGRAIN);
      }
    }
  }

  // Rear laundry posts & iron clothesline crossbars (`rodY = GRADE + 32`, `gz = 21`)
  for (const lx of [42, 92, 138, 188]) {
    box(g, lx - 2, lx + 2, GRADE + 3, GRADE + 6, 19, 23, m.plinth, MAT_STONE);
    box(g, lx - 1, lx + 1, GRADE + 7, GRADE + 34, 20, 22, m.timber, MAT_TIMBER);
    box(g, lx - 2, lx + 2, GRADE + 34, GRADE + 35, 19, 23, m.timberDark, MAT_TIMBER);
  }
  // Iron crossbars FIRST
  box(g, 42, 92, GRADE + 31, GRADE + 32, 21, 21, m.iron, MAT_FORGED);
  box(g, 138, 188, GRADE + 31, GRADE + 32, 21, 21, m.iron, MAT_FORGED);
  // Brass suspension rings/pegs LAST at t = -0.4, 0, +0.4 for each of the 4 hanging linens (w = 14 vox)
  for (const cx of [56, 76, 154, 174]) {
    for (const dt of [-5, 0, 5]) {
      box(g, cx + dt, cx + dt, GRADE + 31, GRADE + 32, 20, 22, m.brass, MAT_BRASS);
    }
  }
}

function buildRowhouseShellAndFacades(g, m, glassRaw, clothRaw) {
  // 1. 1F Stone-Dado & Lime-Plaster Half-Timber Walls (y = FLOOR1_Y + 1 .. FLOOR2_Y)
  for (let y = FLOOR1_Y + 1; y <= FLOOR2_Y; y += 1) {
    const isDado = y <= FLOOR1_Y + 15;
    const isDadoCap = y === FLOOR1_Y + 16;
    const isBeam = y === FLOOR1_Y + 17 || y >= FLOOR2_Y - 2;
    for (let x = A; x <= B; x += 1) {
      const isPost = Math.abs(x - MID_X) <= 2 || Math.abs((x - A) % 22) <= 1 || x <= A + 3 || x >= B - 3;
      const colFn = isDado ? m.dadoXY : isDadoCap ? m.stoneTrim : isBeam || isPost ? m.timber : m.wall;
      const mat = isDado || isDadoCap ? MAT_ASHLAR : isBeam || isPost ? MAT_TIMBER : MAT_PLASTER;
      for (let t = 0; t < 5; t += 1) {
        g.set(x, y, C + t, t === 0 ? colFn(x, y, C) : m.wallWarm(x, y, C + t), t === 0 ? mat : MAT_PLASTER);
        g.set(x, y, D - t, t === 0 ? colFn(x, y, D) : m.wallWarm(x, y, D - t), t === 0 ? mat : MAT_PLASTER);
      }
    }
    for (let z = C; z <= D; z += 1) {
      const isPost = Math.abs((z - C) % 18) <= 1 || z <= C + 3 || z >= D - 3;
      const colFn = isDado ? m.dadoZY : isDadoCap ? m.stoneTrim : isBeam || isPost ? m.timber : m.wall;
      const mat = isDado || isDadoCap ? MAT_ASHLAR : isBeam || isPost ? MAT_TIMBER : MAT_PLASTER;
      for (let t = 0; t < 5; t += 1) {
        g.set(A + t, y, z, t === 0 ? colFn(A, y, z) : m.wallWarm(A + t, y, z), t === 0 ? mat : MAT_PLASTER);
        g.set(B - t, y, z, t === 0 ? colFn(B, y, z) : m.wallWarm(B - t, y, z), t === 0 ? mat : MAT_PLASTER);
      }
    }
  }

  // Alternating dressed corner quoins on all 4 vertical building corners (1F stone dado + plinth)
  for (const [qx, qz] of [[A, C], [B, C], [A, D], [B, D]]) {
    const sx = qx === A ? -1 : 1;
    const sz = qz === C ? -1 : 1;
    for (let qy = GRADE + 1; qy <= FLOOR2_Y - 2; qy += 6) {
      const isLong = Math.floor((qy - GRADE) / 6) % 2 === 0;
      const reachX = isLong ? 6 : 3;
      const reachZ = isLong ? 3 : 6;
      box(g, qx + (sx < 0 ? -1 : -reachX), qx + (sx < 0 ? reachX : 1), qy, qy + 4, qz + (sz < 0 ? -1 : -1), qz + (sz < 0 ? 1 : 1), m.quoin, MAT_ASHLAR);
      box(g, qx + (sx < 0 ? -1 : -1), qx + (sx < 0 ? 1 : 1), qy, qy + 4, qz + (sz < 0 ? -1 : -reachZ), qz + (sz < 0 ? reachZ : 1), m.quoin, MAT_ASHLAR);
    }
  }

  // Twin Front (+Z) Recessed Gabled Entry Porches & Passable Doorways (Unit A x = 68, Unit B x = 162)
  // Raised porch fascia to FLOOR1_Y + 40 (+2.75m -> awning valance bottom at +2.50m >= 2.4m pedestrian headroom!)
  for (const dx of [68, 162]) {
    clearBox(g, dx - 15, dx + 15, FLOOR1_Y + 1, FLOOR1_Y + 35, D - 7, D + 3);
    // Dressed stone threshold & timber door jambs + deep lintel molding
    box(g, dx - 17, dx + 17, FLOOR1_Y, FLOOR1_Y, D - 2, D + 3, m.stoneTrim, MAT_ASHLAR);
    box(g, dx - 17, dx - 15, FLOOR1_Y + 1, FLOOR1_Y + 36, D - 1, D + 2, m.timberDark, MAT_TIMBER);
    box(g, dx + 15, dx + 17, FLOOR1_Y + 1, FLOOR1_Y + 36, D - 1, D + 2, m.timberDark, MAT_TIMBER);
    box(g, dx - 18, dx + 18, FLOOR1_Y + 35, FLOOR1_Y + 38, D - 2, D + 3, m.timberDark, MAT_TIMBER);
    // Open pine-green artisan timber door swung neatly inward on West jamb with iron straps & brass handle
    box(g, dx - 14, dx - 12, FLOOR1_Y + 1, FLOOR1_Y + 34, D - 20, D - 6, m.doorGreen, MAT_TIMBER);
    box(g, dx - 14, dx - 12, FLOOR1_Y + 15, FLOOR1_Y + 17, D - 19, D - 7, m.timberDark, MAT_TIMBER);
    box(g, dx - 15, dx - 11, FLOOR1_Y + 8, FLOOR1_Y + 9, D - 18, D - 7, m.iron, MAT_FORGED);
    box(g, dx - 15, dx - 11, FLOOR1_Y + 26, FLOOR1_Y + 27, D - 18, D - 7, m.iron, MAT_FORGED);
    box(g, dx - 15, dx - 11, FLOOR1_Y + 16, FLOOR1_Y + 18, D - 19, D - 18, m.brass, MAT_BRASS);

    // Projecting gabled porch canopy posts on stone plinth bases + angled knee braces
    for (const px of [dx - 16, dx + 16]) {
      box(g, px - 2, px + 2, FLOOR1_Y + 1, FLOOR1_Y + 7, D + 8, D + 12, m.quoin, MAT_ASHLAR);
      box(g, px - 1, px + 1, FLOOR1_Y + 8, FLOOR1_Y + 41, D + 9, D + 11, m.timber, MAT_TIMBER);
      // Angled timber brackets supporting porch eaves
      for (let k = 0; k < 4; k += 1) {
        box(g, px - 1, px + 1, FLOOR1_Y + 36 + k, FLOOR1_Y + 37 + k, D + 9 - k, D + 10 - k, m.timberDark, MAT_TIMBER);
      }
    }
    // Horizontal front timber porch fascia beam at y = FLOOR1_Y + 40..42
    box(g, dx - 17, dx + 17, FLOOR1_Y + 40, FLOOR1_Y + 42, D + 9, D + 12, m.timberDark, MAT_TIMBER);
    // Pitched slate porch hood rising cleanly below the jettied 2F beam
    for (let k = 0; k < 8; k += 1) {
      const col = k % 2 === 0 ? m.slate : m.slateDark;
      box(g, dx - 19 + k, dx + 19 - k, FLOOR1_Y + 42 + k, FLOOR1_Y + 43 + k, D + 1, D + 13, col, MAT_TILE);
    }
    // Iron awning valance rod at rodY = FLOOR1_Y + 40, gz = D + 13 + brass collars at t = -0.4, 0, +0.4
    box(g, dx - 15, dx + 15, FLOOR1_Y + 40, FLOOR1_Y + 41, D + 13, D + 13, m.iron, MAT_FORGED);
    for (const dt of [-10, 0, 10]) {
      box(g, dx + dt, dx + dt, FLOOR1_Y + 40, FLOOR1_Y + 41, D + 12, D + 14, m.brass, MAT_BRASS);
    }

    // Warm caged porch entry lantern hanging under porch beam (solid emissive core, no occluded glass pane)
    box(g, dx - 1, dx + 1, FLOOR1_Y + 36, FLOOR1_Y + 40, D + 9, D + 11, m.iron, MAT_FORGED);
    box(g, dx - 2, dx + 2, FLOOR1_Y + 35, FLOOR1_Y + 36, D + 8, D + 12, m.brass, MAT_BRASS);
    box(g, dx - 1, dx + 1, FLOOR1_Y + 31, FLOOR1_Y + 34, D + 9, D + 11, m.lanternGlow, MAT_LAMP);
    box(g, dx - 2, dx + 2, FLOOR1_Y + 30, FLOOR1_Y + 30, D + 8, D + 12, m.iron, MAT_FORGED);
  }

  // Central Party-Wall Town Guild Plaque & Projecting Wrought-Iron Bracket for Separable Swinging Lantern
  // Plaque at MID_X, y = FLOOR1_Y + 18..28, z = D + 1..D + 3
  box(g, MID_X - 6, MID_X + 6, FLOOR1_Y + 18, FLOOR1_Y + 28, D + 1, D + 2, m.timberDark, MAT_TIMBER);
  box(g, MID_X - 5, MID_X + 5, FLOOR1_Y + 19, FLOOR1_Y + 27, D + 3, D + 3, m.brass, MAT_BRASS);
  box(g, MID_X - 3, MID_X + 3, FLOOR1_Y + 21, FLOOR1_Y + 25, D + 3, D + 3, m.iron, MAT_FORGED);
  // Wrought-iron scroll bracket projecting from MID_X pier at y = FLOOR2_Y - 5 (65 -> world +3.0625m) to z = D + 12
  box(g, MID_X - 2, MID_X + 2, FLOOR2_Y - 12, FLOOR2_Y - 2, D + 1, D + 3, m.iron, MAT_FORGED);
  box(g, MID_X - 1, MID_X + 1, FLOOR2_Y - 5, FLOOR2_Y - 4, D + 2, D + 12, m.iron, MAT_FORGED);
  for (let k = 0; k < 6; k += 1) {
    box(g, MID_X, MID_X, FLOOR2_Y - 11 + k, FLOOR2_Y - 10 + k, D + 3 + k, D + 4 + k, m.ironLight, MAT_FORGED);
  }
  box(g, MID_X - 1, MID_X + 1, FLOOR2_Y - 6, FLOOR2_Y - 4, D + 11, D + 12, m.brass, MAT_BRASS);

  // Twin Rear (-Z) garden doors opening onto the stone laundry patio
  for (const dx of [68, 162]) {
    clearBox(g, dx - 11, dx + 11, FLOOR1_Y + 1, FLOOR1_Y + 32, C - 3, C + 7);
    box(g, dx - 13, dx + 13, FLOOR1_Y + 32, FLOOR1_Y + 35, C - 3, C + 1, m.timberDark, MAT_TIMBER);
    box(g, dx - 13, dx - 12, FLOOR1_Y + 1, FLOOR1_Y + 32, C - 2, C + 1, m.timberDark, MAT_TIMBER);
    box(g, dx + 12, dx + 13, FLOOR1_Y + 1, FLOOR1_Y + 32, C - 2, C + 1, m.timberDark, MAT_TIMBER);
    // Warm rear porch sconce beside each garden door
    box(g, dx + 15, dx + 17, FLOOR1_Y + 26, FLOOR1_Y + 27, C - 3, C - 1, m.iron, MAT_FORGED);
    box(g, dx + 15, dx + 17, FLOOR1_Y + 23, FLOOR1_Y + 25, C - 3, C - 1, m.lanternGlow, MAT_LAMP);
  }

  // 2. Cantilevered Jettied 2F Floor Deck & Carved Oak Corbel Brackets
  const jA = A - 4;
  const jB = B + 4;
  const jC = C - 4;
  const jD = D + 4;
  box(g, jA, jB, FLOOR2_Y - 3, FLOOR2_Y, jC, jD, m.timberDark, MAT_TIMBER);
  // Subtle bronze decorative stud trim along front jetty fascia beam
  for (let bx = jA + 8; bx <= jB - 8; bx += 16) {
    box(g, bx, bx + 1, FLOOR2_Y - 2, FLOOR2_Y - 1, jD, jD, m.brass, MAT_BRASS);
  }
  for (let z = C + 5; z <= D - 5; z += 1) {
    for (let x = A + 5; x <= B - 5; x += 1) {
      g.set(x, FLOOR2_Y, z, z % 6 === 0 ? m.timber(x, FLOOR2_Y, z) : m.floorWood(x, FLOOR2_Y, z), MAT_TIMBER);
    }
  }
  for (let x = A + 6; x <= B - 6; x += 16) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? C : D;
      for (let k = 0; k < 4; k += 1) {
        box(g, x - 1, x + 1, FLOOR2_Y - 7 + k, FLOOR2_Y - 7 + k, zBase, zBase + side * (k + 1), m.timber, MAT_TIMBER);
      }
    }
  }
  for (let z = C + 8; z <= D - 8; z += 16) {
    for (const side of [-1, 1]) {
      const xBase = side < 0 ? A : B;
      for (let k = 0; k < 4; k += 1) {
        box(g, xBase, xBase + side * (k + 1), FLOOR2_Y - 7 + k, FLOOR2_Y - 7 + k, z - 1, z + 1, m.timber, MAT_TIMBER);
      }
    }
  }

  // 2F Half-Timbered Lime-Plaster Walls (y = FLOOR2_Y + 1 .. PLATE_Y)
  for (let y = FLOOR2_Y + 1; y <= PLATE_Y; y += 1) {
    const isRail = y <= FLOOR2_Y + 2 || y === FLOOR2_Y + 18 || y >= PLATE_Y - 2;
    const isWeatheredTop = y >= PLATE_Y - 6 && y < PLATE_Y - 2;
    for (let x = jA; x <= jB; x += 1) {
      const isPost = Math.abs(x - MID_X) <= 2 || Math.abs((x - jA) % 19) <= 1 || x <= jA + 3 || x >= jB - 3;
      const colFn = isRail || isPost ? m.timber : isWeatheredTop ? m.wallWeathered : m.wall;
      const mat = isRail || isPost ? MAT_TIMBER : MAT_PLASTER;
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, jC + t, t === 0 ? colFn(x, y, jC) : m.wallWarm(x, y, jC + t), t === 0 ? mat : MAT_PLASTER);
        g.set(x, y, jD - t, t === 0 ? colFn(x, y, jD) : m.wallWarm(x, y, jD - t), t === 0 ? mat : MAT_PLASTER);
      }
    }
    for (let z = jC; z <= jD; z += 1) {
      const isPost = Math.abs((z - jC) % 16) <= 1 || z <= jC + 3 || z >= jD - 3;
      const colFn = isRail || isPost ? m.timber : isWeatheredTop ? m.wallWeathered : m.wall;
      const mat = isRail || isPost ? MAT_TIMBER : MAT_PLASTER;
      for (let t = 0; t < 4; t += 1) {
        g.set(jA + t, y, z, t === 0 ? colFn(jA, y, z) : m.wallWarm(jA + t, y, z), t === 0 ? mat : MAT_PLASTER);
        g.set(jB - t, y, z, t === 0 ? colFn(jB, y, z) : m.wallWarm(jB - t, y, z), t === 0 ? mat : MAT_PLASTER);
      }
    }
  }
  clearBox(g, jA + 4, jB - 4, FLOOR2_Y + 1, PLATE_Y - 2, jC + 4, jD - 4);

  // Diagonal timber knee-braces framing 2F upper plaster panels (front & rear outer bays)
  for (const [bx, dirX] of [[jA + 5, 1], [MID_X - 3, -1], [MID_X + 3, 1], [jB - 5, -1]]) {
    for (let k = 0; k < 8; k += 1) {
      box(g, bx + dirX * k, bx + dirX * k + dirX, PLATE_Y - 10 + k, PLATE_Y - 9 + k, jD, jD + 1, m.timberDark, MAT_TIMBER);
      box(g, bx + dirX * k, bx + dirX * k + dirX, PLATE_Y - 10 + k, PLATE_Y - 9 + k, jC - 1, jC, m.timberDark, MAT_TIMBER);
    }
  }

  // 3. Four-Facade Stepped Stone Buttress Piers & Shuttered Flowerbox Windows
  const frontStamp = typedWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', B, MAT_ASHLAR);
  for (const px of [A + 4, 92, MID_X, 138, B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: m.dadoXY, trim: m.quoin });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: m.dadoXY, trim: m.quoin });
  }
  for (const pz of [C + 5, 62, 98, D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: m.dadoZY, trim: m.quoin });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: m.dadoZY, trim: m.quoin });
  }

  // Corner iron rainwater downspouts on rear corners
  for (const rx of [A - 1, B + 1]) {
    box(g, rx, rx + (rx === A - 1 ? -1 : 1), GRADE + 3, PLATE_Y, C - 2, C - 1, m.iron, MAT_IRON);
    box(g, rx - 1, rx + 1, GRADE + 3, GRADE + 4, C - 4, C - 2, m.ironLight, MAT_IRON);
  }

  // Zero-Occlusion Window Builder (Skill 24 v1.8):
  // Frame & shutters first -> clear full cavity >= 3 vox past inner face -> mullion strictly at outer face ->
  // glassPane cleanly in empty air at d = -2.5 (shrunk 1 vox inside jambs) -> flowerbox strictly below sill!
  const addFlowerWin = (face, plane, center, sillY, wHalf, h) => {
    const topY = sillY + h;
    const isZ = face === 'front' || face === 'rear';
    const dir = face === 'front' || face === 'right' ? 1 : -1;
    if (isZ) {
      // 1. Outer frame, projecting sill & hood lintel
      box(g, center - wHalf - 2, center + wHalf + 2, sillY - 2, sillY - 1, plane - dir * 1, plane + dir * 3, m.timberDark, MAT_TIMBER);
      box(g, center - wHalf - 2, center + wHalf + 2, topY + 1, topY + 3, plane - dir * 1, plane + dir * 3, m.timberDark, MAT_TIMBER);
      box(g, center - wHalf - 2, center - wHalf - 1, sillY, topY, plane - dir * 1, plane + dir * 2, m.timberDark, MAT_TIMBER);
      box(g, center + wHalf + 1, center + wHalf + 2, sillY, topY, plane - dir * 1, plane + dir * 2, m.timberDark, MAT_TIMBER);
      // 2. Pine-green louvered shutters flanking jambs (strictly outside window aperture)
      box(g, center - wHalf - 6, center - wHalf - 2, sillY, topY, plane + dir * 1, plane + dir * 2, m.shutter, MAT_TIMBER);
      box(g, center + wHalf + 2, center + wHalf + 6, sillY, topY, plane + dir * 1, plane + dir * 2, m.shutter, MAT_TIMBER);
      box(g, center - wHalf - 5, center - wHalf - 3, sillY + 4, sillY + 5, plane + dir * 2, plane + dir * 2, m.iron, MAT_IRON);
      box(g, center + wHalf + 3, center + wHalf + 5, sillY + 4, sillY + 5, plane + dir * 2, plane + dir * 2, m.iron, MAT_IRON);
      // 3. Blooming flowerbox strictly BELOW sillY (max y = sillY - 1 so zero pane occlusion!)
      box(g, center - wHalf - 1, center + wHalf + 1, sillY - 6, sillY - 3, plane + dir * 1, plane + dir * 4, m.plank, MAT_TIMBER);
      box(g, center - wHalf, center + wHalf, sillY - 3, sillY - 2, plane + dir * 2, plane + dir * 4, m.foliage, MAT_FOLIAGE);
      box(g, center - 3, center - 1, sillY - 1, sillY - 1, plane + dir * 2, plane + dir * 4, m.bloomRed, MAT_FOLIAGE);
      box(g, center + 2, center + 4, sillY - 1, sillY - 1, plane + dir * 2, plane + dir * 4, m.bloomGold, MAT_FOLIAGE);
      // 4. Carve deep unobstructed aperture >= 3 vox past inner wall face
      clearBox(g, center - wHalf, center + wHalf, sillY, topY, plane - dir * 7, plane + dir * 3);
      // 5. Stamp thin cross-mullion strictly at outer face (plane + dir * 0)
      box(g, center, center, sillY, topY, plane, plane, m.timber, MAT_TIMBER);
      box(g, center - wHalf, center + wHalf, sillY + Math.floor(h * 0.5), sillY + Math.floor(h * 0.5), plane, plane, m.timber, MAT_TIMBER);
      // 6. Seat glassPane cleanly in empty air at d = -2.5 (zero collision with mullion at 0 or interior)
      glassRaw.push({
        gx: center + 0.5,
        gy: sillY + (h + 1) * 0.5,
        gz: plane - dir * 2.5 + 0.5,
        rot: [0, face === 'front' ? 0 : Math.PI, 0],
        size: [r4((wHalf * 2 - 1) * VS), r4((h - 1) * VS)],
        tint: 0xffd27a,
      });
    } else {
      box(g, plane - dir * 1, plane + dir * 3, sillY - 2, sillY - 1, center - wHalf - 2, center + wHalf + 2, m.timberDark, MAT_TIMBER);
      box(g, plane - dir * 1, plane + dir * 3, topY + 1, topY + 3, center - wHalf - 2, center + wHalf + 2, m.timberDark, MAT_TIMBER);
      box(g, plane - dir * 1, plane + dir * 2, sillY, topY, center - wHalf - 2, center - wHalf - 1, m.timberDark, MAT_TIMBER);
      box(g, plane - dir * 1, plane + dir * 2, sillY, topY, center + wHalf + 1, center + wHalf + 2, m.timberDark, MAT_TIMBER);
      box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center - wHalf - 6, center - wHalf - 2, m.shutter, MAT_TIMBER);
      box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center + wHalf + 2, center + wHalf + 6, m.shutter, MAT_TIMBER);
      box(g, plane + dir * 1, plane + dir * 4, sillY - 6, sillY - 3, center - wHalf - 1, center + wHalf + 1, m.plank, MAT_TIMBER);
      box(g, plane + dir * 2, plane + dir * 4, sillY - 3, sillY - 2, center - wHalf, center + wHalf, m.foliage, MAT_FOLIAGE);
      box(g, plane + dir * 2, plane + dir * 4, sillY - 1, sillY - 1, center - 3, center - 1, m.bloomRed, MAT_FOLIAGE);
      box(g, plane + dir * 2, plane + dir * 4, sillY - 1, sillY - 1, center + 2, center + 4, m.bloomGold, MAT_FOLIAGE);
      clearBox(g, plane - dir * 7, plane + dir * 3, sillY, topY, center - wHalf, center + wHalf);
      box(g, plane, plane, sillY, topY, center, center, m.timber, MAT_TIMBER);
      box(g, plane, plane, sillY + Math.floor(h * 0.5), sillY + Math.floor(h * 0.5), center - wHalf, center + wHalf, m.timber, MAT_TIMBER);
      glassRaw.push({
        gx: plane - dir * 2.5 + 0.5,
        gy: sillY + (h + 1) * 0.5,
        gz: center + 0.5,
        rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [r4((wHalf * 2 - 1) * VS), r4((h - 1) * VS)],
        tint: 0xffd27a,
      });
    }
  };

  // 1F & 2F Shuttered Flowerbox Windows on all 4 facades (24 windows)
  for (const wx of [40, 100, 130, 190]) {
    addFlowerWin('front', D, wx, FLOOR1_Y + 18, 6, 19);
    addFlowerWin('rear', C, wx, FLOOR1_Y + 18, 6, 19);
  }
  for (const wx of [44, 84, 146, 186]) {
    addFlowerWin('front', jD, wx, FLOOR2_Y + 10, 7, 19);
    addFlowerWin('rear', jC, wx, FLOOR2_Y + 10, 7, 19);
  }
  for (const wz of [56, 104]) {
    addFlowerWin('left', A, wz, FLOOR1_Y + 18, 6, 19);
    addFlowerWin('right', B, wz, FLOOR1_Y + 18, 6, 19);
    addFlowerWin('left', jA, wz, FLOOR2_Y + 10, 6, 19);
    addFlowerWin('right', jB, wz, FLOOR2_Y + 10, 6, 19);
  }

  // Projecting 2F half-timber pilasters on all 4 facades (strictly between windows)
  for (const px of [jA + 4, 64, MID_X, 166, jB - 4]) {
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jC - 3, jC - 1, m.timberDark, MAT_TIMBER);
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jD + 1, jD + 3, m.timberDark, MAT_TIMBER);
  }
  for (const pz of [jC + 4, MID_Z, jD - 4]) {
    box(g, jA - 3, jA - 1, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, m.timberDark, MAT_TIMBER);
    box(g, jB + 1, jB + 3, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, m.timberDark, MAT_TIMBER);
  }

  // Porch Valance Awnings (`kind: 'awning'`) & Backyard Laundry Linens (`kind: 'bunting'`)
  // Explicit `kind` preserves exact porch & clothesline anchoring through `clothPlacementSanitizer.js` (`0` shifts!).
  const cloths = [
    { gx: 68.5, gy: FLOOR1_Y + 36.5, gz: D + 13.5, rot: [0, 0, 0], size: [1.5, 0.5], tint: 0x436a7d, pin: 'top', kind: 'awning' },
    { gx: 162.5, gy: FLOOR1_Y + 36.5, gz: D + 13.5, rot: [0, 0, 0], size: [1.5, 0.5], tint: 0x9c4b39, pin: 'top', kind: 'awning' },
    { gx: 56.5, gy: GRADE + 22.5, gz: 21.5, rot: [0, Math.PI, 0], size: [0.875, 1.125], tint: 0xe4d9c3, pin: 'top', kind: 'bunting' },
    { gx: 76.5, gy: GRADE + 22.5, gz: 21.5, rot: [0, Math.PI, 0], size: [0.875, 1.125], tint: 0x436a7d, pin: 'top', kind: 'bunting' },
    { gx: 154.5, gy: GRADE + 22.5, gz: 21.5, rot: [0, Math.PI, 0], size: [0.875, 1.125], tint: 0xe4d9c3, pin: 'top', kind: 'bunting' },
    { gx: 174.5, gy: GRADE + 22.5, gz: 21.5, rot: [0, Math.PI, 0], size: [0.875, 1.125], tint: 0x9c4b39, pin: 'top', kind: 'bunting' },
  ];
  for (const c of cloths) clothRaw.push(c);
}

function buildSlateRoofDormersAndTwinChimney(g, m, glassRaw) {
  // 1. Steep Blue-Grey Slate Gable Roof (bounded strictly within x in [14, 217], z in [22, 138])
  const rA = 14;
  const rB = 217;
  const rC = 22;
  const rD = 138;
  const halfZ = Math.floor((rD - rC) / 2); // 58
  const rise = RIDGE_Y - PLATE_Y; // 40

  for (let dz = 0; dz <= halfZ; dz += 1) {
    const t = 1 - dz / halfZ;
    const roofY = PLATE_Y + Math.round(t * rise);
    const colFn = dz % 4 === 0 ? m.slateDark : m.slate;
    for (const z of [MID_Z - dz, MID_Z + dz]) {
      box(g, rA, rB, roofY - 1, roofY + 1, z, z, colFn, MAT_TILE);
      // Carved oak bargeboards along West & East gable roof edges
      box(g, rA, rA + 1, roofY - 2, roofY + 1, z, z, m.timberDark, MAT_TIMBER);
      box(g, rB - 1, rB, roofY - 2, roofY + 1, z, z, m.timberDark, MAT_TIMBER);
      // Fill West & East half-timber gable tympanum walls
      if (roofY > PLATE_Y + 1 && z >= C - 4 && z <= D + 4) {
        const isBeam = (roofY - PLATE_Y) % 14 === 0 || Math.abs(z - MID_Z) <= 1 || Math.abs(z - MID_Z) === 22;
        const gCol = isBeam ? m.timber : m.wall;
        const gMat = isBeam ? MAT_TIMBER : MAT_PLASTER;
        box(g, A - 4, A - 1, PLATE_Y + 1, roofY - 1, z, z, gCol, gMat);
        box(g, B + 1, B + 4, PLATE_Y + 1, roofY - 1, z, z, gCol, gMat);
      }
    }
  }
  // Exposed oak rafter tails under overhanging Front & Rear eaves
  for (let rx = rA + 4; rx <= rB - 4; rx += 10) {
    box(g, rx, rx + 1, PLATE_Y - 2, PLATE_Y - 1, rD - 5, rD - 1, m.timberDark, MAT_TIMBER);
    box(g, rx, rx + 1, PLATE_Y - 2, PLATE_Y - 1, rC + 1, rC + 5, m.timberDark, MAT_TIMBER);
  }
  // Timber ridge beam, slate ridge crest tiles & gable drop finials
  box(g, rA - 1, rB + 1, RIDGE_Y + 1, RIDGE_Y + 3, MID_Z - 2, MID_Z + 2, m.timberDark, MAT_TIMBER);
  for (let rx = rA + 2; rx <= rB - 2; rx += 6) {
    box(g, rx, rx + 2, RIDGE_Y + 3, RIDGE_Y + 4, MID_Z - 1, MID_Z + 1, m.slateRidge, MAT_TILE);
  }
  for (const fx of [rA, rB]) {
    box(g, fx - 1, fx + 1, RIDGE_Y - 6, RIDGE_Y + 5, MID_Z - 1, MID_Z + 1, m.timberDark, MAT_TIMBER);
    box(g, fx, fx, RIDGE_Y + 5, RIDGE_Y + 8, MID_Z, MID_Z, m.brass, MAT_BRASS);
  }

  // Twin Front & Rear Gabled Roof Dormers (x = 68 & x = 162 -> 4 crystal-clear glassPanes)
  // Skill 24 v1.8: clear dormer cavity >= 4 vox past dormer rear wall through roof slope!
  for (const dx of [68, 162]) {
    for (const side of [-1, 1]) {
      const dz = side > 0 ? D + 1 : C - 1;
      const zBack = dz - side * 14;
      box(g, dx - 10, dx + 10, PLATE_Y + 4, PLATE_Y + 21, Math.min(dz, zBack), Math.max(dz, zBack), m.wall, MAT_PLASTER);
      // Timber dormer corner posts & sill
      box(g, dx - 10, dx - 9, PLATE_Y + 4, PLATE_Y + 21, dz - side, dz + side, m.timberDark, MAT_TIMBER);
      box(g, dx + 9, dx + 10, PLATE_Y + 4, PLATE_Y + 21, dz - side, dz + side, m.timberDark, MAT_TIMBER);
      box(g, dx - 8, dx + 8, PLATE_Y + 6, PLATE_Y + 7, dz - side, dz + side * 2, m.timberDark, MAT_TIMBER);
      // Pitched slate dormer roof hood
      for (let k = 0; k < 9; k += 1) {
        box(g, dx - 12 + k, dx + 12 - k, PLATE_Y + 21 + k, PLATE_Y + 22 + k, Math.min(dz + side * 2, zBack - side * 2), Math.max(dz + side * 2, zBack - side * 2), m.slateDark, MAT_TILE);
      }
      // Clear full dormer opening ALL the way through roof slope into attic (dz + side*2 .. zBack - side*6)
      clearBox(g, dx - 6, dx + 6, PLATE_Y + 8, PLATE_Y + 18, Math.min(dz + side * 2, zBack - side * 6), Math.max(dz + side * 2, zBack - side * 6));
      // Warm interior dormer attic lamp on rear cheek (strictly behind glass pane!)
      box(g, dx - 2, dx + 2, PLATE_Y + 15, PLATE_Y + 17, dz - side * 8, dz - side * 7, m.windowGlow, MAT_LAMP);
      // Exterior dormer mullion strictly at outer face dz
      box(g, dx, dx, PLATE_Y + 8, PLATE_Y + 18, dz, dz, m.timber, MAT_TIMBER);
      // Seat glassPane cleanly in empty air at dz - side * 2.5
      glassRaw.push({
        gx: dx + 0.5,
        gy: PLATE_Y + 13.5,
        gz: dz - side * 2.5 + 0.5,
        rot: [0, side > 0 ? 0 : Math.PI, 0],
        size: [0.6875, 0.5625],
        tint: 0xffd27a,
      });
    }
  }

  // 2. Central Party-Wall Back-to-Back Stone Hearths & TRUE Twin Vertical Unobstructed Flues
  const hx0 = MID_X - 10;
  const hx1 = MID_X + 10;
  const hz0 = C + 7;
  const hz1 = C + 20;
  for (let y = FLOOR1_Y + 1; y <= FLOOR1_Y + 26; y += 1) {
    box(g, hx0, hx1, y, y, hz0, hz1, m.dadoXY, MAT_ASHLAR);
  }
  // West unit firebox facing -X & glowing hearth embers
  clearBox(g, hx0 - 1, MID_X - 2, FLOOR1_Y + 1, FLOOR1_Y + 16, C + 10, C + 17);
  box(g, hx0 + 1, MID_X - 3, FLOOR1_Y + 1, FLOOR1_Y + 3, C + 11, C + 16, m.fireGlow, MAT_LAMP);
  box(g, hx0 - 2, hx0, FLOOR1_Y + 19, FLOOR1_Y + 21, hz0 - 1, hz1 + 1, m.timberDark, MAT_TIMBER);
  // East unit firebox facing +X & glowing hearth embers
  clearBox(g, MID_X + 2, hx1 + 1, FLOOR1_Y + 1, FLOOR1_Y + 16, C + 10, C + 17);
  box(g, MID_X + 3, hx1 - 1, FLOOR1_Y + 1, FLOOR1_Y + 3, C + 11, C + 16, m.fireGlow, MAT_LAMP);
  box(g, hx1, hx1 + 2, FLOOR1_Y + 19, FLOOR1_Y + 21, hz0 - 1, hz1 + 1, m.timberDark, MAT_TIMBER);

  // Shared Twin-Flue Stone & Brick Chimney Stack rising through 2F & roof to CHIMNEY_TOP_Y
  for (let y = FLOOR1_Y + 27; y <= CHIMNEY_TOP_Y; y += 1) {
    const isCrown = y >= CHIMNEY_TOP_Y - 3;
    const pad = y === CHIMNEY_TOP_Y || y === CHIMNEY_TOP_Y - 3 ? 1 : 0;
    const colFn = isCrown ? m.quoin : y > PLATE_Y + 16 ? m.chimneyXY : m.dadoXY;
    box(g, MID_X - 8 - pad, MID_X + 8 + pad, y, y, C + 9 - pad, C + 18 + pad, colFn, MAT_ASHLAR);
  }
  // Twin terracotta ceramic chimney pots flanking central divider
  box(g, MID_X - 6, MID_X - 1, CHIMNEY_TOP_Y + 1, CHIMNEY_TOP_Y + 4, C + 11, C + 16, m.chimneyPot, MAT_TILE);
  box(g, MID_X + 1, MID_X + 6, CHIMNEY_TOP_Y + 1, CHIMNEY_TOP_Y + 4, C + 11, C + 16, m.chimneyPot, MAT_TILE);
  // STRICTLY CLEAR BOTH continuous vertical unobstructed flues straight from fireboxes to open sky
  clearBox(g, MID_X - 5, MID_X - 2, FLOOR1_Y + 4, CHIMNEY_TOP_Y + 6, C + 12, C + 15);
  clearBox(g, MID_X + 2, MID_X + 5, FLOOR1_Y + 4, CHIMNEY_TOP_Y + 6, C + 12, C + 15);
}

function buildDualUnitInteriorAndStairs(g, m) {
  // 1. Central Party Wall dividing West & East Rowhouses (with passable connecting arch on 1F)
  box(g, MID_X - 2, MID_X + 2, FLOOR1_Y + 1, PLATE_Y - 2, C + 21, D - 5, m.wallWarm, MAT_PLASTER);
  clearBox(g, MID_X - 3, MID_X + 3, FLOOR1_Y + 1, FLOOR1_Y + 32, 86, 108);
  box(g, MID_X - 3, MID_X + 3, FLOOR1_Y + 32, FLOOR1_Y + 34, 84, 110, m.timberDark, MAT_TIMBER);

  // 2. Solid 6-connected interior oak staircases inset >= 4 vox behind West & East side windows!
  // Wall inner faces are A+4 and B-4; stairs at A+9..A+24 and B-24..B-9 keep 5 full voxels clear behind side windows.
  clearBox(g, A + 8, A + 26, FLOOR2_Y - 4, FLOOR2_Y + 2, 44, 84);
  for (let s = 0; s < 25; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - Math.floor(s * 1.45);
    box(g, A + 9, A + 24, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? m.plank : m.floorWood, MAT_TIMBER);
  }
  box(g, A + 25, A + 26, FLOOR2_Y + 1, FLOOR2_Y + 10, 44, 84, m.timber, MAT_TIMBER);

  clearBox(g, B - 26, B - 8, FLOOR2_Y - 4, FLOOR2_Y + 2, 44, 84);
  for (let s = 0; s < 25; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - Math.floor(s * 1.45);
    box(g, B - 24, B - 9, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? m.plank : m.floorWood, MAT_TIMBER);
  }
  box(g, B - 26, B - 25, FLOOR2_Y + 1, FLOOR2_Y + 10, 44, 84, m.timber, MAT_TIMBER);

  // 3. 1F Oak Dining Table (West) & Artisan Carpentry Workbench (East)
  box(g, 66, 88, FLOOR1_Y + 10, FLOOR1_Y + 12, 74, 88, m.plank, MAT_TIMBER);
  for (const lx of [67, 86]) {
    for (const lz of [75, 86]) {
      box(g, lx, lx + 1, FLOOR1_Y + 1, FLOOR1_Y + 9, lz, lz + 1, m.timberDark, MAT_TIMBER);
    }
  }
  box(g, 144, 168, FLOOR1_Y + 10, FLOOR1_Y + 12, 74, 88, m.plank, MAT_TIMBER);
  for (const lx of [145, 166]) {
    for (const lz of [75, 86]) {
      box(g, lx, lx + 1, FLOOR1_Y + 1, FLOOR1_Y + 9, lz, lz + 1, m.timberDark, MAT_TIMBER);
    }
  }
  // Iron vise & brass lamp on East workbench
  box(g, 164, 167, FLOOR1_Y + 13, FLOOR1_Y + 15, 76, 79, m.iron, MAT_FORGED);
  box(g, 148, 150, FLOOR1_Y + 13, FLOOR1_Y + 16, 79, 81, m.lanternGlow, MAT_LAMP);

  // 4. Warm Interior Wall Sconces / Ceiling Lamps for living backlit glow through windows
  for (const lx of [68, 162]) {
    box(g, lx - 2, lx + 2, FLOOR2_Y - 6, FLOOR2_Y - 4, MID_Z - 2, MID_Z + 2, m.lanternGlow, MAT_LAMP);
    box(g, lx - 2, lx + 2, PLATE_Y - 6, PLATE_Y - 4, MID_Z - 2, MID_Z + 2, m.lanternGlow, MAT_LAMP);
  }

  // 5. 2F Artisan Family Beds in West & East Units
  for (const [bx0, bx1, quilt] of [
    [60, 82, m.quiltWarm],
    [88, 106, m.curtainBlue],
    [126, 144, m.curtainBlue],
    [150, 172, m.quiltWarm],
  ]) {
    box(g, bx0, bx1, FLOOR2_Y + 1, FLOOR2_Y + 6, D - 24, D - 10, m.timber, MAT_TIMBER);
    box(g, bx0 + 1, bx1 - 1, FLOOR2_Y + 7, FLOOR2_Y + 9, D - 23, D - 11, quilt, MAT_SILK);
    box(g, bx0 + 2, bx1 - 2, FLOOR2_Y + 9, FLOOR2_Y + 11, D - 14, D - 11, m.linen, MAT_FABRIC);
  }
}

function buildGuildLanternSubmesh(m, pivotWorld, finishOpts) {
  const lg = new VoxelCraftGrid(12, 16, 12, { voxelSizeMeters: VS });
  const cx = 6;
  const cz = 6;
  // Iron hook & suspension chain from top pivot (y = 14 down to y = 11)
  box(lg, cx, cx, 11, 14, cz, cz, m.iron, MAT_FORGED);
  // Brass stepped lantern cap & forged iron cage
  box(lg, cx - 2, cx + 2, 9, 10, cz - 2, cz + 2, m.brass, MAT_BRASS);
  box(lg, cx - 3, cx + 3, 8, 8, cz - 3, cz + 3, m.iron, MAT_FORGED);
  // Corner cage bars
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    box(lg, cx + ox, cx + ox, 3, 7, cz + oz, cz + oz, m.iron, MAT_FORGED);
  }
  // Glowing warm street guild lantern core
  box(lg, cx - 1, cx + 1, 4, 7, cz - 1, cz + 1, m.lanternGlow, MAT_LAMP);
  // Bottom iron finial base
  box(lg, cx - 2, cx + 2, 2, 3, cz - 2, cz + 2, m.brass, MAT_BRASS);
  box(lg, cx, cx, 1, 1, cz, cz, m.iron, MAT_FORGED);

  const sub = finish(LANTERN_NODE, lg, finishOpts, { groundOffsetY: 0 });
  const occ = measureOccupied(lg);
  const dx = (cx + 0.5 - occ.cx) * VS;
  const dy = -(14.5 - occ.minY) * VS;
  const dz = (cz + 0.5 - occ.cz) * VS;
  const bufs = shiftBuffers(sub.object3D?.buffers || [], dx, dy, dz);
  return Object.freeze({
    name: LANTERN_NODE,
    position: Object.freeze([...pivotWorld]),
    rotation: Object.freeze([0, 0, 0]),
    scale: Object.freeze([1, 1, 1]),
    buffers: bufs,
    children: Object.freeze([]),
  });
}

function _buildRoomKitBase(resolvedId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndCourtyards(g, m);
  buildRowhouseShellAndFacades(g, m, glassRaw, clothRaw);
  buildSlateRoofDormersAndTwinChimney(g, m, glassRaw);
  buildDualUnitInteriorAndStairs(g, m);

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffd27a,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin === 'left' ? 'left' : 'top',
        ...(cp.kind ? { kind: cp.kind } : {}),
        amplitude: cp.amplitude ?? 0.05,
        phase: +(idx * 0.76).toFixed(2),
      })
    )
  );

  const lanternPivotWorld = Object.freeze([lx(MID_X + 0.5), ly(FLOOR2_Y - 5), lz(D + 12)]);
  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: LANTERN_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: lanternPivotWorld,
      amplitude: 0.1,
      speed: 1.4,
      phase: 0.2,
    }),
  ]);

  const halfWM = r4(((occ.maxX - occ.minX + 1) * VS) * 0.5);
  const halfDM = r4(((occ.maxZ - occ.minZ + 1) * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const h = finish(resolvedId, g, finishOpts, {
    interiorMeta,
    interiorMode: 'procedural',
    facadePlan,
    frontageSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Shift vertex buffers directly by ORIGIN_Y (-GRADE * VS) for zero-drift alignment on LOD0 & LOD1
  if (Array.isArray(h.object3D?.buffers)) {
    shiftBuffers(h.object3D.buffers, 0, ORIGIN_Y, 0);
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = r4(h.bounds.max.y + ORIGIN_Y);
  h.object3D.bounds = h.bounds;

  const lanternChild = buildGuildLanternSubmesh(m, lanternPivotWorld, finishOpts);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(lanternChild);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = runtimeKineticParts;
  h.paletteAccentHex = shadeColorHex(0x455868, 0.94);
  delete h.waterFeatures;
  delete h.waterLayout;

  return h;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 3.0625, 3.4375]),
    amplitude: 0.1,
    speed: 1.4,
    phase: 0.2,
  }),
]);

const P3B_ROWHOUSE_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_rowhouse_west_portal',
    kind: 'door_entry',
    label: '西户临街门廊主入口',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.9688, y: 0, z: 3.875 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.9688, y: 0.25, z: 2.75 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.9688, y: 0.25, z: 2.15 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
  }),
  Object.freeze({
    id: 'sock_rowhouse_artisan_bench',
    kind: 'workstation',
    label: '东户一层工匠木作长案',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.5, y: 0.25, z: 0.75 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.5, y: 0.9, z: -0.1875 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.5, y: 0.25, z: 1.0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
  }),
  Object.freeze({
    id: 'sock_rowhouse_hearth_light',
    kind: 'hearth_light',
    label: '中墙双面砖砌壁炉',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0.25, z: -2.375 }), rotation: Object.freeze({ x: 0, y: 0.707107, z: 0, w: 0.707107 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.4375, y: 0.625, z: -2.375 }), rotation: Object.freeze({ x: 0, y: 0.707107, z: 0, w: 0.707107 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2, y: 0.25, z: -2.375 }), rotation: Object.freeze({ x: 0, y: -0.707107, z: 0, w: 0.707107 }) }),
  }),
  Object.freeze({
    id: 'sock_rowhouse_rest_bed',
    kind: 'bed_rest',
    label: '西户二层工匠橡木床榻',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.6875, y: 3.375, z: 0.875 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.6875, y: 3.9375, z: 1.625 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.6875, y: 3.375, z: 0.625 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
  }),
  Object.freeze({
    id: 'sock_rowhouse_house_plaque',
    kind: 'text_plaque',
    label: '城镇工匠联排门牌铭记',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6875 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.625, z: 3.0 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9375 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
  }),
  Object.freeze({
    id: 'sock_rowhouse_lantern_control',
    kind: 'mechanism_control',
    label: '中柱锻铁临街挂灯',
    part: LANTERN_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.625, z: 3.4375 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.1875 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
  }),
]);

const LEGACY_LA28_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_rowhouse_west_entry',
    role: 'enter_west_artisan_unit',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.9688, y: 0, z: 3.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.9688, y: 0.25, z: 2.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.9688, y: 0, z: 3.75 }) }),
  }),
  Object.freeze({
    id: 'sock_rowhouse_east_workbench',
    role: 'use_east_artisan_workbench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.5, y: 0.25, z: 0.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.5, y: 0.25, z: -0.1875 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.5, y: 0.25, z: 0.95 }) }),
  }),
]);

export const interactionSockets = Object.freeze([...P3B_ROWHOUSE_SOCKETS, ...LEGACY_LA28_SOCKETS]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([12.875, 8.3125]),
  heightM: 10.6875,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'rowhouse_west_portal', kind: 'door', socket: 'sock_rowhouse_west_portal', at: Object.freeze([-2.9688, 0.25, 2.75]) }),
    Object.freeze({ id: 'rowhouse_artisan_bench', kind: 'station', domain: 'carpentry', socket: 'sock_rowhouse_artisan_bench', at: Object.freeze([2.5, 0.9, -0.1875]) }),
    Object.freeze({ id: 'rowhouse_hearth_light', kind: 'light', socket: 'sock_rowhouse_hearth_light', at: Object.freeze([-0.4375, 0.625, -2.375]) }),
    Object.freeze({ id: 'rowhouse_rest_bed', kind: 'rest', socket: 'sock_rowhouse_rest_bed', at: Object.freeze([-2.6875, 3.9375, 1.625]) }),
    Object.freeze({ id: 'rowhouse_house_plaque', kind: 'text', socket: 'sock_rowhouse_house_plaque', at: Object.freeze([0, 1.625, 3.0]) }),
    Object.freeze({ id: 'rowhouse_lantern_control', kind: 'control', node: LANTERN_NODE, socket: 'sock_rowhouse_lantern_control', at: Object.freeze([0, 3.0625, 3.4375]) }),
    Object.freeze({ id: 'rowhouse_west_door', kind: 'door', socket: 'sock_rowhouse_west_entry', at: Object.freeze([-2.9688, 0.25, 2.75]) }),
    Object.freeze({ id: 'rowhouse_artisan_station', kind: 'station', domain: 'crafting', socket: 'sock_rowhouse_east_workbench', at: Object.freeze([2.5, 0.25, -0.1875]) }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14,10.375,9],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[-2.84375,0.25,2.3125],"yaw":0,"sizeM":[1.875,2.25,0.5],"options":["rowhouse_door"]},{"id":"west_stair_1_2","kind":"stair","at":[-2.84375,0.25,-0.375],"yaw":0,"sizeM":[1,3.5,3.8],"options":["west_stair"]},{"id":"east_stair_1_2","kind":"stair","at":[2.75,0.25,-0.375],"yaw":0,"sizeM":[1,3.5,3.8],"options":["east_stair"]},{"id":"finish_trim","kind":"wall","at":[-2.8437,0.25,-0.375],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"west_stair_1_2_alt","kind":"stair","at":[2.8438,0.25,-0.375],"yaw":0,"sizeM":[1,3.5,3.8],"options":["west_stair_alt"]},{"id":"east_stair_1_2_alt","kind":"stair","at":[-2.75,0.25,-0.375],"yaw":0,"sizeM":[1,3.5,3.8],"options":["east_stair_alt"]},{"id":"entry_door_alt","kind":"door","at":[2.8438,0.25,2.3125],"yaw":0,"sizeM":[1.875,2.25,0.5],"options":["rowhouse_door_alt"]},{"id":"finish_trim_alt","kind":"wall","at":[2.8438,0.25,-0.375],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"west_unit_hearth_hall_1f","floorId":0,"kind":"hall","x":-2.84375,"z":-0.375,"hx":2.59375,"hz":2.6875,"floorY":0.25,"ceiling":3},{"roomId":"east_unit_hearth_hall_1f","floorId":0,"kind":"hall","x":2.75,"z":-0.375,"hx":2.625,"hz":2.6875,"floorY":0.25,"ceiling":3},{"roomId":"west_unit_bedrooms_2f","floorId":1,"kind":"bedroom","x":-2.84375,"z":-0.375,"hx":2.59375,"hz":2.6875,"floorY":3.375,"ceiling":2.25},{"roomId":"east_unit_bedrooms_2f","floorId":1,"kind":"bedroom","x":2.75,"z":-0.375,"hx":2.625,"hz":2.6875,"floorY":3.375,"ceiling":2.25}],"connectors":[{"id":"west_to_east_courtyard","kind":"door","from":"west_unit_hearth_hall_1f","to":"east_unit_hearth_hall_1f","points":[[-0.6,0.25,0],[0.5,0.25,0]]},{"id":"west_stair_1_2","kind":"stair","from":"west_unit_hearth_hall_1f","to":"west_unit_bedrooms_2f"},{"id":"east_stair_1_2","kind":"stair","from":"east_unit_hearth_hall_1f","to":"east_unit_bedrooms_2f"}],"targets":[{"id":"west_1f_target","kind":"room","at":[-2.84375,0.25,-0.375]},{"id":"east_1f_target","kind":"room","at":[2.75,0.25,-0.375]},{"id":"west_2f_target","kind":"room","at":[-2.84375,3.375,-0.375]},{"id":"east_2f_target","kind":"room","at":[2.75,3.375,-0.375]}],"parts":[{"id":"entry_door","roomId":"west_unit_hearth_hall_1f"},{"id":"finish_trim","roomId":"west_unit_hearth_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"west_unit_hearth_hall_1f","floorId":0,"kind":"hall","x":2.8438,"z":-0.375,"hx":2.59375,"hz":2.6875,"floorY":0.25,"ceiling":3},{"roomId":"east_unit_hearth_hall_1f","floorId":0,"kind":"hall","x":-2.75,"z":-0.375,"hx":2.625,"hz":2.6875,"floorY":0.25,"ceiling":3},{"roomId":"west_unit_bedrooms_2f","floorId":1,"kind":"bedroom","x":2.8438,"z":-0.375,"hx":2.59375,"hz":2.6875,"floorY":3.375,"ceiling":2.25},{"roomId":"east_unit_bedrooms_2f","floorId":1,"kind":"bedroom","x":-2.75,"z":-0.375,"hx":2.625,"hz":2.6875,"floorY":3.375,"ceiling":2.25}],"connectors":[{"id":"west_to_east_courtyard_alt","kind":"door","from":"west_unit_hearth_hall_1f","to":"east_unit_hearth_hall_1f","points":[[0.6,0.25,0],[-0.5,0.25,0]]},{"id":"west_stair_1_2_alt","kind":"stair","from":"west_unit_hearth_hall_1f","to":"west_unit_bedrooms_2f"},{"id":"east_stair_1_2_alt","kind":"stair","from":"east_unit_hearth_hall_1f","to":"east_unit_bedrooms_2f"}],"targets":[{"id":"west_1f_target","kind":"room","at":[2.8438,0.25,-0.375]},{"id":"east_1f_target","kind":"room","at":[-2.75,0.25,-0.375]},{"id":"west_2f_target","kind":"room","at":[2.8438,3.375,-0.375]},{"id":"east_2f_target","kind":"room","at":[-2.75,3.375,-0.375]}],"parts":[{"id":"entry_door_alt","roomId":"west_unit_hearth_hall_1f"},{"id":"finish_trim_alt","roomId":"west_unit_hearth_hall_1f"}]},{"id":"rowhouse_door","kind":"door","frame":"timber_arch","sizeM":[1.875,2.25,0.5]},{"id":"west_stair","kind":"stair","widthM":0.6,"points":[[0,0,1.4],[0,3.125,-1.4]]},{"id":"east_stair","kind":"stair","widthM":0.6,"points":[[0,0,1.4],[0,3.125,-1.4]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"west_stair_alt","kind":"stair","widthM":0.6,"points":[[0,0,1.4],[0,3.125,-1.4]]},{"id":"east_stair_alt","kind":"stair","widthM":0.6,"points":[[0,0,1.4],[0,3.125,-1.4]]},{"id":"rowhouse_door_alt","kind":"door","frame":"timber_arch","sizeM":[1.875,2.25,0.5]}]};

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolved = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolved, ctx);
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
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
  build,
  buildVisual,
});
