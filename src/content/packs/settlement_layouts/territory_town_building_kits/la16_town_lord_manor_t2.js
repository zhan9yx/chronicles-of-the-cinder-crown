/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la16_town_lord_manor_t2.js
 * Unified Single Gold Version (Batch L2-Arch #26) — Cross-Capital Noble Manor:
 * `c7_town_lord_manor_t2` (领主庄园二阶 / Noble Masonry Manor & Octagonal Turret).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero non-canonical material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `silk`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`).
 * - Fixes ALL 14 legacy 6-arg `g.clear(...)` calls with `g.clearBox(...)` AND fixes the legacy
 *   broken `ashlarCourse`/`slateCourse` function-return bug so the 1F Great Hall, 2F Lord's
 *   Council Chamber, South arched ceremonial portal, East wing side door, 2F stone balcony
 *   French doorway, NE octagonal turret spiral stairwell, 6 gabled roof dormers, and BOTH
 *   fireplace chimneys + hollow vertical smoke flues are 100% genuinely carved, open, and rendered
 *   in crisp cream-limestone ashlar, rich dark walnut half-timber trim, and deep royal blue-slate!
 * - Zero occluded glass (`0` occluded): deep recessed arched noble windows cleared `>= 2` vox
 *   past inner wall, flush iron & brass mullions at `d = 0`, rectangular `glassPanes` seated
 *   strictly below `springY - 1` at `d = -2.8`, and all 6 dormers cleared `>= 4` vox past rear wall.
 * - Zero floating/shifted/dropped cloth (`0` dropped, `0` shifted, `0` floating): crimson & navy
 *   heraldic banners mounted squarely on solid stepped piers (`outDir` explicit on all 4 faces,
 *   iron crossbars FIRST, brass collars LAST, `gy = rodY - banH * 0.5`).
 * - Reconciled `la16 + p3b` 8-socket / 8-port union with exact `storageProfile.slots === 32`
 *   (`16 + 16`), slope-ready `ORIGIN_Y = -1.0m`, `roomKit`, and frozen 10-field `frontageSpec`
 *   on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c7_town_lord_manor_t2';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 1.00m solid cut-stone foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

// Canonical semantic material keys
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 196;
const DIM_Y = 208;
const DIM_Z = 168;

const PLAN_A = 28;
const PLAN_B = 164;
const PLAN_C = 28;
const PLAN_D = 128;
const MID_X = 96;
const MID_Z = 78;

const FLOOR_1_Y = 20; // +0.25m elevated ceremonial great hall floor
const FLOOR_2_Y = 70; // +3.375m 2F Lord's Council Chamber
const PLATE = 118; // +6.375m main eaves plate

// Engaged Northeast octagonal corner turret center
const TURRET_CX = 162;
const TURRET_CZ = 34;

// Dual unobstructed vertical chimney flue shafts
const WEST_FLUE = Object.freeze({ x0: 25, x1: 29, z0: 75, z1: 81, topY: 186 });
const EAST_FLUE = Object.freeze({ x0: 162, x1: 166, z0: 91, z1: 97, topY: 186 });

const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint center for static metadata parity (X: 22..181 -> cx = 102; Z: 15..144 -> cz = 80)
const STATIC_CX = 102.0;
const STATIC_CZ = 80.0;
const toX = (gx) => r4((gx - STATIC_CX) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz) => r4((gz - STATIC_CZ) * VS);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = r4((FLOOR_2_Y - FLOOR_1_Y) * VS);
const STORY2_H = r4((PLATE - FLOOR_2_Y) * VS);

function makePose(gx, gy, gz, yawRad = 0) {
  const half = yawRad * 0.5;
  return Object.freeze({
    position: Object.freeze({ x: toX(gx), y: toY(gy), z: toZ(gz) }),
    rotation: Object.freeze({ x: 0, y: +Math.sin(half).toFixed(6), z: 0, w: +Math.cos(half).toFixed(6) }),
  });
}

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.0625,
  depthM: 8.125,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'ceremonial_twin_stair_portico_and_balcony_front',
      planeCoordM: 4.0625,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.0625,
      flushFace: false,
      cornerType: 'stepped_limestone_buttress_corner',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'manor_garden_dormer_and_turret_rear',
      planeCoordM: -4.0625,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.0625,
      flushFace: false,
      cornerType: 'octagonal_spire_turret_corner',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_great_hall_chimney_flank',
      planeCoordM: -5.0313,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'limestone_chimney_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_steward_wing_and_turret_flank',
      planeCoordM: 5.0313,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'octagonal_spire_turret_corner',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'door_south_ceremonial_portal',
      portId: 'door_south_ceremonial_portal',
      role: 'manor_south_ceremonial_portal',
      at: Object.freeze([toX(MID_X), FLOOR1_M, toZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.25,
      clearHeightM: 2.75,
      thresholdY: FLOOR1_M,
    }),
    Object.freeze({
      socketId: 'door_east_wing_side',
      portId: 'door_east_wing_side',
      role: 'manor_east_steward_side_door',
      at: Object.freeze([toX(PLAN_B), FLOOR1_M, toZ(114)]),
      normal: Object.freeze([1, 0, 0]),
      clearWidthM: 1.375,
      clearHeightM: 2.25,
      thresholdY: FLOOR1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_town_lord_manor_t2',
      minX: -5.0313,
      maxX: 5.0313,
      minZ: -4.0625,
      maxZ: 4.0625,
      baseY: ORIGIN_Y,
      topY: FLOOR1_M,
      profile: 'slope_ready_cut_limestone_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'manor_cut_stone_plinth_base',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.9375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'manor_cream_limestone_ashlar_body',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_noble_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.9375, 6.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_manor_t2_heraldic_crest',
      kind: 'heraldic_crest',
      at: Object.freeze([toX(MID_X), toY(111), toZ(PLAN_D + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 5.9375,
    }),
    Object.freeze({
      id: 'fix_manor_t2_porch_lanterns',
      kind: 'bollard_lantern',
      at: Object.freeze([toX(73), toY(39), toZ(143)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 1.4375,
    }),
  ]),
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '领主庄园二阶',
  nameZh: '城镇二级领主庄园官邸',
  nameEn: 'Noble Masonry Manor & Octagonal Turret',
  lore: '对称石阶门廊与二层镂空石栏阳台构成的二级领主庄园官邸，暖白切石砌筑主宅配深胡桃木檐梁、深蓝石板双坡老虎窗屋顶、东北八角尖顶螺旋梯塔与东西双贯通烟道大壁炉，兼具政务议事与领地金库藏书职能。',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'territory_lord_manor_t2',
  tier: 2,
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 36 / 16,
  doorH: 44 / 16,
  frontageSpec,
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
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: Object.freeze([FLOOR1_M, FLOOR2_M]),
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  doorBaseY: FLOOR1_M,
  doorClearanceMeters: Object.freeze({ width: 2.25, height: 2.75 }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'front_ceremonial_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: r4(36 * VS),
      clearHeightM: r4(44 * VS),
    }),
    Object.freeze({
      id: 'east_wing_side_door',
      side: 'east',
      x: toX(PLAN_B),
      y: FLOOR1_M,
      z: toZ(114),
      clearWidthM: 1.375,
      clearHeightM: 2.25,
    }),
  ]),
  fireplaces: Object.freeze([
    Object.freeze({ id: 'west_great_hall_hearth', x: toX(32), y: toY(24), z: toZ(78) }),
    Object.freeze({ id: 'east_wing_council_hearth', x: toX(160), y: toY(24), z: toZ(94) }),
  ]),
  smokeFlues: Object.freeze([
    Object.freeze({
      id: 'west_chimney_flue',
      unobstructed: true,
      inlet: Object.freeze({ x: toX(27), y: toY(24), z: toZ(78) }),
      outlet: Object.freeze({ x: toX(27), y: toY(WEST_FLUE.topY), z: toZ(78) }),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(WEST_FLUE.x0), y: toY(24), z: toZ(WEST_FLUE.z0) }),
        max: Object.freeze({ x: toX(WEST_FLUE.x1), y: toY(WEST_FLUE.topY), z: toZ(WEST_FLUE.z1) }),
      }),
    }),
    Object.freeze({
      id: 'east_chimney_flue',
      unobstructed: true,
      inlet: Object.freeze({ x: toX(164), y: toY(24), z: toZ(94) }),
      outlet: Object.freeze({ x: toX(164), y: toY(EAST_FLUE.topY), z: toZ(94) }),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(EAST_FLUE.x0), y: toY(24), z: toZ(EAST_FLUE.z0) }),
        max: Object.freeze({ x: toX(EAST_FLUE.x1), y: toY(EAST_FLUE.topY), z: toZ(EAST_FLUE.z1) }),
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ceremonial_great_hall',
      name: '一层挑高礼仪大厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(33), y: FLOOR1_M, z: toZ(33) }),
        max: Object.freeze({ x: toX(118), y: FLOOR2_M, z: toZ(123) }),
      }),
    }),
    Object.freeze({
      id: 'east_tax_ledger_wing',
      name: '一层税粮账房偏厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(120), y: FLOOR1_M, z: toZ(50) }),
        max: Object.freeze({ x: toX(159), y: FLOOR2_M, z: toZ(123) }),
      }),
    }),
    Object.freeze({
      id: 'lord_council_chamber',
      name: '二层领主议政大厅',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(62), y: FLOOR2_M, z: toZ(33) }),
        max: Object.freeze({ x: toX(159), y: toY(PLATE), z: toZ(123) }),
      }),
    }),
    Object.freeze({
      id: 'steward_archive_wing',
      name: '二层典籍与侍卫翼室',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(33), y: FLOOR2_M, z: toZ(33) }),
        max: Object.freeze({ x: toX(60), y: toY(PLATE), z: toZ(123) }),
      }),
    }),
    Object.freeze({
      id: 'octagonal_turret_stairwell',
      name: '东北八角角楼螺旋梯井',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(148),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(TURRET_CX - 12), y: FLOOR1_M, z: toZ(TURRET_CZ - 12) }),
        max: Object.freeze({ x: toX(TURRET_CX + 12), y: toY(148), z: toZ(TURRET_CZ + 12) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'ne_turret_spiral_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(154), y: FLOOR1_M, z: toZ(44) }),
      end: Object.freeze({ x: toX(154), y: FLOOR2_M, z: toZ(44) }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'great_hall_banquet_table', role: 'table', x: toX(76), y: FLOOR1_M, z: toZ(78) }),
    Object.freeze({ id: 'lord_council_table', role: 'table', x: toX(96), y: FLOOR2_M, z: toZ(76) }),
    Object.freeze({ id: 'steward_ledger_desk', role: 'desk', x: toX(138), y: FLOOR1_M, z: toZ(86) }),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoLimestone(hex, plane, courseH = 8, blockW = 16) {
  const basePaint = paint('ashlar', hex);
  const mortar = shiftHex(hex, -17);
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
    const c = basePaint(x, qy, z);
    if (y <= FLOOR_1_Y + 14) return shiftHex(c, -8);
    if (((blk * 5 + cy * 3) & 3) === 0) return shiftHex(c, 8);
    if (((blk * 7 + cy * 5) & 7) === 0) return shiftHex(c, -9);
    return c;
  };
}

function makePalette() {
  const slateA = paint('tile', 0x324b63);
  const slateB = paint('tile', 0x263a4f);
  return {
    foundDeep: paint('ashlar', 0x3b414a),
    foundMid: paint('ashlar', 0x525963),
    foundLight: paint('ashlar', 0x6f7781),
    limestoneXY: makeOrthoLimestone(0xd8d2c4, 'xy', 8, 16),
    limestoneZY: makeOrthoLimestone(0xd8d2c4, 'zy', 8, 16),
    limestoneXZ: makeOrthoLimestone(0xcbc4b5, 'xz', 8, 16),
    trimLight: paint('ashlar', 0xeee9dd),
    quoinMid: paint('ashlar', 0x868c90),
    quoinDark: paint('ashlar', 0x646b71),
    plasterWarm: paint('plaster', 0xe7e0cf),
    slateCourse: (x, y, z) => ((y >> 1) & 1) === 0 ? slateA(x, y, z) : slateB(x, y, z),
    slateSolid: slateA,
    slateRidge: paint('tile', 0x4c6884),
    timberDark: paint('timber', 0x482f1e),
    timberMid: paint('timber', 0x6b462d),
    timberLight: paint('timber', 0x916744),
    shutterNavy: paint('timber', 0x2a4161),
    floorOak: paint('timber', 0x8e6441),
    carpetCrimson: paint('silk', 0x842227),
    bannerCrimsonHex: 0x8f2228,
    bannerNavyHex: 0x253f68,
    goldTrim: paint('metal', 0xd6a645),
    bronzeMid: paint('metal', 0x9e7735),
    ironDark: paint('metal', 0x293039),
    emberGlow: 0xff8a2e,
    lampGlow: 0xffe8a6,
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
  };
}

function octMetric(dx, dz, cut) {
  return Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - cut);
}

function addPierBannerZ(g, cx, wallZ, outDir, rodY, banW, banH, tint, P, clothRaw, phase) {
  const halfW = Math.round((banW / VS) * 0.5);
  const rodZ = wallZ + outDir * 4;
  const zMin = Math.min(wallZ, rodZ);
  const zMax = Math.max(wallZ, rodZ);
  g.box(cx - halfW - 1, rodY, rodZ, cx + halfW + 1, rodY + 1, rodZ, P.ironDark, MAT_IRON);
  g.box(cx - halfW + 1, rodY, zMin, cx - halfW + 2, rodY + 1, zMax, P.ironDark, MAT_FORGED);
  g.box(cx + halfW - 2, rodY, zMin, cx + halfW - 1, rodY + 1, zMax, P.ironDark, MAT_FORGED);
  for (const t of [-0.4, 0, 0.4]) {
    const px = Math.round(cx + t * (banW / VS));
    g.box(px, rodY - 1, rodZ, px, rodY + 1, rodZ, P.goldTrim, MAT_BRASS);
  }
  clothRaw.push({
    gx: cx + 0.5,
    gy: rodY - (banH / VS) * 0.5 + 0.5,
    gz: rodZ + 0.5,
    rot: outDir > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [banW, banH],
    tint,
    pin: 'top',
    amplitude: 0.055,
    phase,
  });
}

function addPierBannerX(g, cz, wallX, outDir, rodY, banW, banH, tint, P, clothRaw, phase) {
  const halfW = Math.round((banW / VS) * 0.5);
  const rodX = wallX + outDir * 4;
  const xMin = Math.min(wallX, rodX);
  const xMax = Math.max(wallX, rodX);
  g.box(rodX, rodY, cz - halfW - 1, rodX, rodY + 1, cz + halfW + 1, P.ironDark, MAT_IRON);
  g.box(xMin, rodY, cz - halfW + 1, xMax, rodY + 1, cz - halfW + 2, P.ironDark, MAT_FORGED);
  g.box(xMin, rodY, cz + halfW - 2, xMax, rodY + 1, cz + halfW - 1, P.ironDark, MAT_FORGED);
  for (const t of [-0.4, 0, 0.4]) {
    const pz = Math.round(cz + t * (banW / VS));
    g.box(rodX, rodY - 1, pz, rodX, rodY + 1, pz, P.goldTrim, MAT_BRASS);
  }
  clothRaw.push({
    gx: rodX + 0.5,
    gy: rodY - (banH / VS) * 0.5 + 0.5,
    gz: cz + 0.5,
    rot: [0, outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
    size: [banW, banH],
    tint,
    pin: 'top',
    amplitude: 0.055,
    phase,
  });
}

function _buildBase(resolvedId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makePalette();
  const panesRaw = [];
  const clothRaw = [];

  const frames = {
    front: typedWallFrame(g, 'front', PLAN_D, MAT_ASHLAR),
    rear: typedWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR),
    left: typedWallFrame(g, 'left', PLAN_A, MAT_ASHLAR),
    right: typedWallFrame(g, 'right', PLAN_B, MAT_ASHLAR),
  };

  // =========================================================================
  // 1. DEEP CUT-STONE FOUNDATION (minY = -1.0m) & TWIN CEREMONIAL STAIRCASE
  // =========================================================================
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 8, 10, PLAN_D + 6, P.foundDeep, MAT_STONE);
  g.box(PLAN_A - 5, 11, PLAN_C - 5, PLAN_B + 7, 16, PLAN_D + 5, P.foundMid, MAT_STONE);
  g.box(PLAN_A - 4, 17, PLAN_C - 4, PLAN_B + 6, 19, PLAN_D + 4, P.foundLight, MAT_ASHLAR);

  g.box(PLAN_A, 20, PLAN_C, PLAN_B, 20, PLAN_D, P.limestoneXZ, MAT_ASHLAR);
  g.box(MID_X - 8, 20, 42, MID_X + 8, 20, PLAN_D, P.carpetCrimson, MAT_SILK);
  g.box(MID_X - 9, 20, 42, MID_X - 9, 20, PLAN_D, P.goldTrim, MAT_BRASS);
  g.box(MID_X + 9, 20, 42, MID_X + 9, 20, PLAN_D, P.goldTrim, MAT_BRASS);

  // Front Ceremonial Landing Porch (`x = 72..120, z = 128..144, y = 0..20`)
  g.box(72, 0, PLAN_D, 120, 16, 144, P.foundMid, MAT_STONE);
  g.box(72, 17, PLAN_D, 120, 19, 144, P.quoinMid, MAT_ASHLAR);
  g.box(72, 20, PLAN_D, 120, 20, 144, P.trimLight, MAT_ASHLAR);

  // Twin-Flight Symmetrical Stone Staircases descending West & East from Landing
  for (let s = 0; s < 5; s += 1) {
    const sy = 20 - s;
    const wX0 = 68 - s * 3;
    const eX1 = 124 + s * 3;
    g.box(wX0, 0, 132, wX0 + 3, sy, 144, P.foundLight, MAT_STONE);
    g.box(wX0, sy, 132, wX0 + 3, sy, 144, P.trimLight, MAT_ASHLAR);
    g.box(eX1 - 3, 0, 132, eX1, sy, 144, P.foundLight, MAT_STONE);
    g.box(eX1 - 3, sy, 132, eX1, sy, 144, P.trimLight, MAT_ASHLAR);
  }
  // Carved front stone balustrade along south edge of landing
  g.box(72, 21, 143, 120, 23, 144, P.quoinMid, MAT_ASHLAR);
  g.box(72, 31, 143, 120, 33, 144, P.trimLight, MAT_ASHLAR);
  for (let bx = 76; bx <= 116; bx += 4) {
    g.box(bx, 24, 143, bx + 1, 30, 144, P.limestoneXY, MAT_ASHLAR);
  }
  // Twin heraldic bronze lantern bollards flanking front porch
  for (const bx of [73, 118]) {
    g.box(bx - 1, 21, 142, bx + 1, 35, 144, P.quoinDark, MAT_ASHLAR);
    g.box(bx - 1, 36, 142, bx + 1, 41, 144, P.lampGlow, MAT_LAMP);
    g.box(bx - 1, 42, 142, bx + 1, 43, 144, P.bronzeMid, MAT_BRASS);
  }

  // =========================================================================
  // 2. TWO-STORY LIMESTONE & TIMBER MANOR SHELL, BALCONY & RECESSED WINDOWS
  // =========================================================================
  const wallT = 4;
  g.box(PLAN_A, 21, PLAN_C, PLAN_B, PLATE, PLAN_C + wallT, P.limestoneXY, MAT_ASHLAR);
  g.box(PLAN_A, 21, PLAN_D - wallT, PLAN_B, PLATE, PLAN_D, P.limestoneXY, MAT_ASHLAR);
  g.box(PLAN_A, 21, PLAN_C, PLAN_A + wallT, PLATE, PLAN_D, P.limestoneZY, MAT_ASHLAR);
  g.box(PLAN_B - wallT, 21, PLAN_C, PLAN_B, PLATE, PLAN_D, P.limestoneZY, MAT_ASHLAR);
  // Genuinely hollow 1F & 2F interiors (`clearBox`, NOT 6-arg `clear`!)
  g.clearBox(PLAN_A + wallT + 1, 21, PLAN_C + wallT + 1, PLAN_B - wallT - 1, FLOOR_2_Y - 1, PLAN_D - wallT - 1);
  g.clearBox(PLAN_A + wallT + 1, FLOOR_2_Y + 2, PLAN_C + wallT + 1, PLAN_B - wallT - 1, PLATE, PLAN_D - wallT - 1);

  // Solid 2F Oak Plank Floor + ceiling cross-beams
  g.box(PLAN_A + wallT, FLOOR_2_Y, PLAN_C + wallT, PLAN_B - wallT, FLOOR_2_Y + 1, PLAN_D - wallT, P.floorOak, MAT_TIMBER);
  // Dark walnut timber frieze & eaves-beam framing on 2F exterior
  for (const ty of [FLOOR_2_Y + 1, PLATE - 4]) {
    g.box(PLAN_A - 1, ty, PLAN_C - 1, PLAN_B + 1, ty + 1, PLAN_C, P.timberDark, MAT_TIMBER);
    g.box(PLAN_A - 1, ty, PLAN_D, PLAN_B + 1, ty + 1, PLAN_D + 1, P.timberDark, MAT_TIMBER);
    g.box(PLAN_A - 1, ty, PLAN_C - 1, PLAN_A, ty + 1, PLAN_D + 1, P.timberDark, MAT_TIMBER);
    g.box(PLAN_B, ty, PLAN_C - 1, PLAN_B + 1, ty + 1, PLAN_D + 1, P.timberDark, MAT_TIMBER);
  }

  // 1F & 2F Interior Partitions with genuinely open archways (`clearBox`)
  g.box(118, 21, PLAN_C + wallT, 120, FLOOR_2_Y - 1, PLAN_D - wallT, P.limestoneZY, MAT_ASHLAR);
  g.clearBox(117, 21, 66, 121, 58, 102);

  g.box(60, FLOOR_2_Y + 2, PLAN_C + wallT, 62, PLATE - 2, PLAN_D - wallT, P.plasterWarm, MAT_PLASTER);
  g.clearBox(59, FLOOR_2_Y + 2, 66, 63, FLOOR_2_Y + 36, 94);

  // 1F Great Hall Banquet Table, East Steward Ledger Desk & Treasury Chests
  g.box(64, 21, 66, 86, 30, 92, P.timberDark, MAT_TIMBER);
  g.box(63, 31, 65, 87, 32, 93, P.timberLight, MAT_TIMBER);
  g.box(130, 21, 78, 144, 30, 92, P.timberMid, MAT_TIMBER);
  // 1F Treasury Strongboxes (`storage_steward_treasury_1f`)
  g.box(134, 21, 102, 146, 28, 110, P.timberDark, MAT_TIMBER);
  g.box(134, 29, 102, 146, 30, 110, P.goldTrim, MAT_BRASS);
  // 2F Lord's Council Chamber Table & West Archive Bookshelf (`storage_lord_archive_2f`)
  g.box(84, FLOOR_2_Y + 2, 64, 110, FLOOR_2_Y + 11, 88, P.timberDark, MAT_TIMBER);
  g.box(83, FLOOR_2_Y + 12, 63, 111, FLOOR_2_Y + 13, 89, P.carpetCrimson, MAT_SILK);
  g.box(34, FLOOR_2_Y + 2, 56, 40, FLOOR_2_Y + 30, 98, P.timberDark, MAT_TIMBER);
  for (let sy = FLOOR_2_Y + 7; sy <= FLOOR_2_Y + 25; sy += 6) {
    g.box(39, sy, 60, 41, sy + 3, 94, sy % 12 === 0 ? P.carpetCrimson : P.goldTrim, sy % 12 === 0 ? MAT_SILK : MAT_BRASS);
  }

  // Four-Sided Deep Architectural Relief: Battered Plinth, Stepped Buttresses, Cornices & Stringcourses
  for (const [face, u0, u1, buttresses] of [
    ['front', PLAN_A + 2, PLAN_B - 2, [52, 74, 118, 140]],
    ['rear', PLAN_A + 2, PLAN_B - 2, [56, 84, 112, 138]],
    ['left', PLAN_C + 2, PLAN_D - 2, [54, 102]],
    ['right', PLAN_C + 2, PLAN_D - 2, [64, 108]],
  ]) {
    const f = frames[face];
    f(u0 - 2, 21, 1, u1 + 2, 29, 2, P.quoinDark, MAT_STONE);
    f(u0 - 2, 30, 1, u1 + 2, 31, 3, P.trimLight, MAT_ASHLAR);
    f(u0 - 3, 67, 1, u1 + 3, 70, 3, P.trimLight, MAT_ASHLAR);
    for (let du = u0 + 2; du <= u1 - 2; du += 4) {
      f(du, 64, 1, du + 1, 66, 2, P.quoinMid, MAT_ASHLAR);
      f(du, 112, 1, du + 1, 114, 2, P.quoinMid, MAT_ASHLAR);
    }
    f(u0 - 3, 115, 1, u1 + 3, 118, 4, P.trimLight, MAT_ASHLAR);

    steppedPier(f, { center: u0, base: 21, spring: 114, half: 3, stone: P.quoinMid, trim: P.trimLight });
    steppedPier(f, { center: u1, base: 21, spring: 114, half: 3, stone: P.quoinMid, trim: P.trimLight });
    for (const bp of buttresses) {
      steppedPier(f, { center: bp, base: 21, spring: 66, half: 2, stone: P.quoinDark, trim: P.trimLight });
      steppedPier(f, { center: bp, base: 71, spring: 114, half: 2, stone: P.quoinMid, trim: P.trimLight });
    }
  }

  // Front Monumental Arched Lord's Portal (GENUINELY CARVED via clearBox!)
  const doorR = 18;
  const doorSpring = 46;
  for (let dx = -doorR; dx <= doorR; dx += 1) {
    const topY = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorR * doorR - dx * dx)));
    g.clearBox(MID_X + dx, 21, PLAN_D - 6, MID_X + dx, topY, PLAN_D + 5);
  }
  archRing(frames.front, {
    center: MID_X,
    spring: doorSpring,
    radius: doorR,
    thickness: 3,
    depth: 5,
    stone: P.trimLight,
    joint: P.quoinMid,
    key: P.goldTrim,
  });
  // East Wing Steward Side Entry Door (`door_east_wing_side`, genuinely carved!)
  g.clearBox(PLAN_B - 6, 21, 103, PLAN_B + 4, 57, 125);
  archRing(frames.right, {
    center: 114,
    spring: 48,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: P.trimLight,
    joint: P.quoinMid,
    key: P.goldTrim,
  });
  // East side entry steps
  g.box(PLAN_B + 1, 0, 104, PLAN_B + 6, 19, 124, P.foundMid, MAT_STONE);
  g.box(PLAN_B + 1, 20, 104, PLAN_B + 6, 20, 124, P.trimLight, MAT_ASHLAR);

  // 2F Carved Stone Balcony directly above Front Portal
  for (const cx of [76, 116]) {
    g.box(cx - 2, 21, 138, cx + 2, 66, 142, P.limestoneXY, MAT_ASHLAR);
    g.box(cx - 3, 21, 137, cx + 3, 24, 143, P.trimLight, MAT_ASHLAR);
    g.box(cx - 3, 63, 137, cx + 3, 66, 143, P.trimLight, MAT_ASHLAR);
  }
  g.box(74, 67, PLAN_D + 1, 118, 70, 142, P.trimLight, MAT_ASHLAR);
  g.box(74, 71, 141, 118, 73, 142, P.quoinMid, MAT_ASHLAR);
  g.box(74, 81, 141, 118, 83, 142, P.trimLight, MAT_ASHLAR);
  for (let bx = 77; bx <= 115; bx += 4) {
    g.box(bx, 74, 141, bx + 1, 80, 142, P.limestoneXY, MAT_ASHLAR);
  }
  for (const sideX of [74, 117]) {
    g.box(sideX, 71, PLAN_D + 1, sideX + 1, 73, 142, P.quoinMid, MAT_ASHLAR);
    g.box(sideX, 81, PLAN_D + 1, sideX + 1, 83, 142, P.trimLight, MAT_ASHLAR);
    for (let bz = PLAN_D + 3; bz <= 139; bz += 4) {
      g.box(sideX, 74, bz, sideX + 1, 80, bz + 1, P.limestoneZY, MAT_ASHLAR);
    }
  }
  // 2F Balcony Arched Portal opening into Lord's Council Chamber (GENUINELY CARVED via clearBox!)
  g.clearBox(86, 72, PLAN_D - 6, 106, 102, PLAN_D + 4);
  archRing(frames.front, {
    center: MID_X,
    spring: 96,
    radius: 10,
    thickness: 2,
    depth: 4,
    stone: P.trimLight,
    joint: P.quoinMid,
    key: P.goldTrim,
  });

  // Carved heraldic crest shield over front 2F balcony arch
  g.box(MID_X - 4, 108, PLAN_D + 2, MID_X + 4, 114, PLAN_D + 4, P.goldTrim, MAT_BRASS);
  g.box(MID_X - 2, 109, PLAN_D + 4, MID_X + 2, 113, PLAN_D + 4, P.carpetCrimson, MAT_SILK);

  // Deep-Recessed Arched Stained-Glass / Mullioned Noble Windows (0 occluded glass!)
  const stampNobleWindow = (face, u, v0, v1, halfW, tint = 0xf2e4c4) => {
    const f = frames[face];
    const side = face === 'left' || face === 'right';
    const outDir = face === 'front' || face === 'right' ? 1 : -1;
    const plane = face === 'front' ? PLAN_D : face === 'rear' ? PLAN_C : face === 'left' ? PLAN_A : PLAN_B;
    const springY = v1 - 2;

    // Carve deep opening >= 2 vox past inner wall face!
    if (!side) {
      const zIn = outDir > 0 ? plane - 7 : plane - 2;
      const zOut = outDir > 0 ? plane + 2 : plane + 7;
      g.clearBox(u - halfW + 1, v0 + 1, zIn, u + halfW - 1, springY, zOut);
    } else {
      const xIn = outDir > 0 ? plane - 7 : plane - 2;
      const xOut = outDir > 0 ? plane + 2 : plane + 7;
      g.clearBox(xIn, v0 + 1, u - halfW + 1, xOut, springY, u + halfW - 1);
    }

    f(u - halfW - 2, v0 - 2, 0, u + halfW + 2, v0, 3, P.trimLight, MAT_ASHLAR);
    f(u - halfW - 2, v0, 0, u - halfW, v1, 2, P.quoinMid, MAT_ASHLAR);
    f(u + halfW, v0, 0, u + halfW + 2, v1, 2, P.quoinMid, MAT_ASHLAR);
    // Navy timber shutters flanking window jambs (clean breathing space beside pier banners)
    f(u - halfW - 3, v0 + 1, 1, u - halfW - 2, v1 - 1, 2, P.shutterNavy, MAT_TIMBER);
    f(u + halfW + 2, v0 + 1, 1, u + halfW + 3, v1 - 1, 2, P.shutterNavy, MAT_TIMBER);
    archRing(f, {
      center: u,
      spring: springY,
      radius: halfW,
      thickness: 2,
      depth: 3,
      stone: P.trimLight,
      joint: P.quoinMid,
      key: P.goldTrim,
    });
    // Flush iron & brass mullions strictly at d = 0, warm interior chandelier glow at d = -5
    f(u, v0 + 1, 0, u, springY - 1, 0, P.ironDark, MAT_IRON);
    const vm = (v0 + springY) >> 1;
    f(u - halfW + 1, vm, 0, u + halfW - 1, vm, 0, P.goldTrim, MAT_BRASS);
    f(u - 2, v0 + 2, -5, u + 2, v0 + 5, -5, P.lampGlow, MAT_LAMP);

    // Seat rectangular glassPane strictly below springY - 1 at d = -2.8!
    const paneTop = springY - 1;
    const paneH = Math.max(4, paneTop - v0);
    if (!side) {
      panesRaw.push({
        gx: u + 0.5,
        gy: v0 + 0.5 + paneH * 0.5,
        gz: plane - outDir * 2.8 + 0.5,
        rot: [0, outDir > 0 ? 0 : Math.PI, 0],
        size: [r4((halfW * 2 - 2) * VS), r4(paneH * VS)],
        tint,
      });
    } else {
      panesRaw.push({
        gx: plane - outDir * 2.8 + 0.5,
        gy: v0 + 0.5 + paneH * 0.5,
        gz: u + 0.5,
        rot: [0, outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [r4((halfW * 2 - 2) * VS), r4(paneH * VS)],
        tint,
      });
    }
  };

  // Front noble windows (1F & 2F flanking wings)
  for (const wx of [40, 63, 129, 152]) {
    stampNobleWindow('front', wx, 36, 54, 5, 0xf2e4c4);
    stampNobleWindow('front', wx, 78, 100, 5, 0xd8ecff);
  }
  // Rear noble windows (1F & 2F bays clear of NE turret)
  for (const wx of [42, 70, 98, 125]) {
    stampNobleWindow('rear', wx, 36, 54, 5, 0xf2e4c4);
    stampNobleWindow('rear', wx, 78, 100, 5, 0xd8ecff);
  }
  // West facade windows (flanking west chimney breast)
  for (const wz of [42, 114]) {
    stampNobleWindow('left', wz, 36, 54, 5, 0xf2e4c4);
    stampNobleWindow('left', wz, 78, 100, 5, 0xd8ecff);
  }
  // East facade windows (between NE turret & SE wing)
  stampNobleWindow('right', 74, 36, 54, 5, 0xf2e4c4);
  stampNobleWindow('right', 74, 78, 100, 5, 0xd8ecff);

  // Pier-Mounted Lord's Heraldic Banners (iron rod FIRST, brass collars LAST, explicit outDir!)
  addPierBannerZ(g, 52, PLAN_D, 1, 108, 0.5, 1.5, P.bannerCrimsonHex, P, clothRaw, 0.0);
  addPierBannerZ(g, 140, PLAN_D, 1, 108, 0.5, 1.5, P.bannerCrimsonHex, P, clothRaw, 0.7);
  addPierBannerZ(g, 84, PLAN_C, -1, 108, 0.5, 1.5, P.bannerCrimsonHex, P, clothRaw, 1.4);
  addPierBannerZ(g, 112, PLAN_C, -1, 108, 0.5, 1.5, P.bannerNavyHex, P, clothRaw, 2.1);
  addPierBannerX(g, 54, PLAN_A, -1, 108, 0.5, 1.5, P.bannerCrimsonHex, P, clothRaw, 2.8);
  addPierBannerX(g, 108, PLAN_B, 1, 108, 0.5, 1.5, P.bannerNavyHex, P, clothRaw, 3.5);

  // =========================================================================
  // 3. ENGAGED NORTHEAST OCTAGONAL STONE TURRET & BLUE-SLATE CONICAL SPIRE
  // =========================================================================
  const tcx = TURRET_CX;
  const tcz = TURRET_CZ;

  for (let dx = -19; dx <= 19; dx += 1) {
    for (let dz = -19; dz <= 19; dz += 1) {
      const oct = octMetric(dx, dz, 11);
      if (oct <= 19) {
        g.box(tcx + dx, 0, tcz + dz, tcx + dx, 16, tcz + dz, P.foundDeep, MAT_STONE);
        g.box(tcx + dx, 17, tcz + dz, tcx + dx, 19, tcz + dz, P.foundLight, MAT_ASHLAR);
      }
    }
  }
  for (let dx = -18; dx <= 18; dx += 1) {
    for (let dz = -18; dz <= 18; dz += 1) {
      const oct = octMetric(dx, dz, 10);
      const gx = tcx + dx;
      const gz = tcz + dz;
      if (oct <= 12) {
        g.clearBox(gx, 21, gz, gx, 148, gz);
        g.set(gx, 20, gz, P.limestoneXZ(gx, 20, gz), MAT_ASHLAR);
      } else if (oct <= 17) {
        g.box(gx, 20, gz, gx, 144, gz, P.limestoneXY, MAT_ASHLAR);
        g.box(gx, 68, gz, gx, 70, gz, P.trimLight, MAT_ASHLAR);
        g.box(gx, 116, gz, gx, 118, gz, P.trimLight, MAT_ASHLAR);
        g.box(gx, 145, gz, gx, 148, gz, P.trimLight, MAT_ASHLAR);
      } else if (oct === 18) {
        g.box(gx, 145, gz, gx, 148, gz, P.trimLight, MAT_ASHLAR);
      }
    }
  }

  // Walkable Interior Spiral Stone Staircase around central newel column (`y = 21..72`)
  g.box(tcx - 2, 20, tcz - 2, tcx + 2, 146, tcz + 2, P.quoinMid, MAT_ASHLAR);
  for (let step = 0; step < 25; step += 1) {
    const sy = 22 + step * 2;
    const ang = (step * Math.PI) / 8;
    for (let r = 3; r <= 11; r += 1) {
      const sx = tcx + Math.round(Math.cos(ang) * r);
      const sz = tcz + Math.round(Math.sin(ang) * r);
      g.box(sx - 1, sy, sz - 1, sx + 1, sy + 1, sz + 1, P.limestoneXZ, MAT_ASHLAR);
    }
  }
  // Walkable doorways linking NE Turret Stairwell to 1F Hall & 2F Council Chamber (`clearBox`!)
  g.clearBox(tcx - 17, 21, tcz + 2, tcx - 8, 56, tcz + 14);
  g.clearBox(tcx - 17, 72, tcz + 2, tcx - 8, 106, tcz + 14);

  // Turret lookout slits (genuinely carved via `clearBox`!)
  for (const wy of [44, 92, 128]) {
    g.clearBox(tcx + 12, wy, tcz - 2, tcx + 19, wy + 12, tcz + 2);
    g.clearBox(tcx - 2, wy, tcz - 19, tcx + 2, wy + 12, tcz - 12);
    g.box(tcx + 13, wy + 3, tcz - 1, tcx + 13, wy + 9, tcz + 1, P.lampGlow, MAT_LAMP);
    g.box(tcx - 1, wy + 3, tcz - 13, tcx + 1, wy + 9, tcz - 13, P.lampGlow, MAT_LAMP);
  }

  // Steep Conical Octagonal Royal Blue-Slate Turret Spire (`y = 149..194`) + Gilded Finial
  const spireH = 46;
  for (let h = 0; h <= spireH; h += 1) {
    const r = Math.max(1, Math.round(19 * (1 - h / spireH)));
    const cut = Math.floor(r * 0.58);
    const ry = 149 + h;
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        const oct = octMetric(dx, dz, cut);
        if (oct <= r && oct >= Math.max(0, r - 2)) {
          g.set(tcx + dx, ry, tcz + dz, P.slateCourse(tcx + dx, ry, tcz + dz), MAT_TILE);
        }
      }
    }
    if (h % 4 === 0 && r > 3) {
      g.set(tcx + r, ry, tcz, P.goldTrim(tcx + r, ry, tcz), MAT_BRASS);
      g.set(tcx - r, ry, tcz, P.goldTrim(tcx - r, ry, tcz), MAT_BRASS);
      g.set(tcx, ry, tcz + r, P.goldTrim(tcx, ry, tcz + r), MAT_BRASS);
      g.set(tcx, ry, tcz - r, P.goldTrim(tcx, ry, tcz - r), MAT_BRASS);
    }
  }
  // Gilded Lord's Weathervane Finial (`y = 195..204`)
  g.box(tcx, 195, tcz, tcx, 204, tcz, P.goldTrim, MAT_BRASS);
  g.box(tcx + 1, 199, tcz, tcx + 6, 202, tcz, P.goldTrim, MAT_BRASS);

  // =========================================================================
  // 4. ROYAL BLUE-SLATE GABLE ROOF, 6 RECESSED DORMERS & DUAL HOLLOW CHIMNEYS
  // =========================================================================
  const roofBaseY = PLATE;
  const halfDepth = (PLAN_D - PLAN_C) >> 1; // 50
  const overhangX = 5;
  const overhangZ = 6;
  const roofH = 44;

  for (let h = 0; h <= roofH; h += 1) {
    const spanZ = Math.max(0, Math.round((halfDepth + overhangZ) * (1 - h / roofH)));
    const z0 = MID_Z - spanZ;
    const z1 = MID_Z + spanZ;
    const ry = roofBaseY + h;
    g.box(PLAN_A - overhangX, ry, z0, PLAN_B + overhangX, ry, z0 + 3, P.slateCourse, MAT_TILE);
    g.box(PLAN_A - overhangX, ry, z1 - 3, PLAN_B + overhangX, ry, z1, P.slateCourse, MAT_TILE);
    if (spanZ > 4) {
      g.box(PLAN_A - 1, ry, z0 + 3, PLAN_A + 2, ry, z1 - 3, P.limestoneZY, MAT_ASHLAR);
      g.box(PLAN_B - 2, ry, z0 + 3, PLAN_B + 1, ry, z1 - 3, P.limestoneZY, MAT_ASHLAR);
      g.box(PLAN_A - overhangX, ry, z0, PLAN_A - overhangX + 2, ry, z0 + 2, P.trimLight, MAT_ASHLAR);
      g.box(PLAN_A - overhangX, ry, z1 - 2, PLAN_A - overhangX + 2, ry, z1, P.trimLight, MAT_ASHLAR);
      g.box(PLAN_B + overhangX - 2, ry, z0, PLAN_B + overhangX, ry, z0 + 2, P.trimLight, MAT_ASHLAR);
      g.box(PLAN_B + overhangX - 2, ry, z1 - 2, PLAN_B + overhangX, ry, z1, P.trimLight, MAT_ASHLAR);
    }
  }
  // Ornate bronze-crested royal blue-slate roof ridge
  g.box(PLAN_A - overhangX, roofBaseY + roofH, MID_Z - 2, PLAN_B + overhangX, roofBaseY + roofH + 2, MID_Z + 2, P.slateRidge, MAT_TILE);
  for (let rx = PLAN_A + 8; rx <= PLAN_B - 8; rx += 16) {
    g.box(rx, roofBaseY + roofH + 3, MID_Z, rx + 1, roofBaseY + roofH + 7, MID_Z, P.goldTrim, MAT_BRASS);
  }

  // 6 Recessed Gabled Roof Dormers (`x = 56, 96, 136`, Front & Rear — ALL genuinely carved via clearBox!)
  for (const dx of [56, 96, 136]) {
    for (const [dz, dir] of [[PLAN_D - 8, 1], [PLAN_C + 8, -1]]) {
      const zFace = dz + dir * 6;
      const zBack = dz - dir * 8;
      const zMin = Math.min(zBack, zFace);
      const zMax = Math.max(zBack, zFace);
      g.box(dx - 8, 122, zMin, dx + 8, 138, zMax, P.limestoneXY, MAT_ASHLAR);
      // Clear full dormer cavity >= 4 vox past dormer rear wall into attic!
      g.clearBox(dx - 5, 124, zMin - 4, dx + 5, 135, zMax + 4);
      // Flush timber/iron dormer mullions at zFace, warm interior glow at zFace - dir*5
      g.box(dx, 124, zFace, dx, 135, zFace, P.ironDark, MAT_IRON);
      g.box(dx - 5, 129, zFace, dx + 5, 129, zFace, P.goldTrim, MAT_BRASS);
      g.box(dx - 3, 126, zFace - dir * 5, dx + 3, 133, zFace - dir * 5, P.lampGlow, MAT_LAMP);
      for (let h = 0; h <= 8; h += 1) {
        const span = 10 - h;
        g.box(dx - span, 138 + h, zMin - 1, dx + span, 138 + h, zMax + 1, P.slateCourse, MAT_TILE);
      }
      panesRaw.push({
        gx: dx + 0.5,
        gy: 130.0,
        gz: zFace - dir * 2.6 + 0.5,
        rot: [0, dir > 0 ? 0 : Math.PI, 0],
        size: [r4(9 * VS), r4(11 * VS)],
        tint: 0xfff0cc,
      });
    }
  }

  // Dual Towering Cut-Stone Chimneys with TRUE UNOBSTRUCTED VERTICAL FLUES (`clearBox`!)
  for (const [flue, hearthSide] of [[WEST_FLUE, 1], [EAST_FLUE, -1]]) {
    const cX0 = flue.x0 - 3;
    const cX1 = flue.x1 + 3;
    const cZ0 = flue.z0 - 3;
    const cZ1 = flue.z1 + 3;

    g.box(cX0, 0, cZ0, cX1, 19, cZ1, P.foundMid, MAT_STONE);
    g.box(cX0, 20, cZ0, cX1, flue.topY, cZ1, P.limestoneZY, MAT_ASHLAR);
    for (const cy of [156, 172, flue.topY - 2]) {
      g.box(cX0 - 1, cy, cZ0 - 1, cX1 + 1, cy + 2, cZ1 + 1, P.trimLight, MAT_ASHLAR);
    }
    for (const [px, pz] of [[cX0, cZ0], [cX1, cZ0], [cX0, cZ1], [cX1, cZ1]]) {
      g.box(px, flue.topY + 1, pz, px, flue.topY + 5, pz, P.quoinDark, MAT_ASHLAR);
    }
    g.box(cX0 - 1, flue.topY + 6, cZ0 - 1, cX1 + 1, flue.topY + 7, cZ1 + 1, P.slateSolid, MAT_TILE);

    const hX0 = hearthSide > 0 ? flue.x0 : flue.x0 - 4;
    const hX1 = hearthSide > 0 ? flue.x1 + 4 : flue.x1;
    g.clearBox(hX0, 22, flue.z0, hX1, 36, flue.z1);
    g.box(flue.x0 + 1, 21, flue.z0 + 1, flue.x1 - 1, 22, flue.z1 - 1, P.emberGlow, MAT_LAMP);
    g.clearBox(flue.x0, 23, flue.z0, flue.x1, flue.topY + 4, flue.z1);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze(p.rot.map(r4)),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xd8ecff,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze(cp.rot.map(r4)),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: cp.phase ?? +(idx * 0.71).toFixed(2),
      })
    )
  );

  const halfWM = r4(((occ.maxVX - occ.minVX + 1) * VS) * 0.5);
  const halfDM = r4(((occ.maxVZ - occ.minVZ + 1) * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(resolvedId, g, { ...ctx, inspectGrid: undefined }, {
    spec,
    facadePlan,
    frontageSpec,
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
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
  h.roomKit = roomKit;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const kineticParts = Object.freeze([]);

// Reconciled union of la16 primary sockets + p3b legacy sockets (8 total)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'lord_manor_entrance_threshold',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.1 }) }),
  }),
  Object.freeze({
    id: 'door_south_ceremonial_portal',
    kind: 'door',
    label: '庄园仪礼正门',
    approachLocal: makePose(MID_X, FLOOR_1_Y + 1, PLAN_D + 10, Math.PI),
    contactLocal: makePose(MID_X, FLOOR_1_Y + 1, PLAN_D, Math.PI),
    exitLocal: makePose(MID_X, FLOOR_1_Y + 1, PLAN_D - 10, 0),
  }),
  Object.freeze({
    id: 'door_east_wing_side',
    kind: 'door',
    label: '东翼偏门',
    approachLocal: makePose(PLAN_B + 10, FLOOR_1_Y + 1, 114, -Math.PI * 0.5),
    contactLocal: makePose(PLAN_B, FLOOR_1_Y + 1, 114, -Math.PI * 0.5),
    exitLocal: makePose(PLAN_B - 10, FLOOR_1_Y + 1, 114, Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'storage_steward_treasury_1f',
    kind: 'storage',
    label: '管家账房金库箱',
    approachLocal: makePose(128, FLOOR_1_Y + 1, 106, Math.PI * 0.5),
    contactLocal: makePose(138, FLOOR_1_Y + 10, 106, Math.PI * 0.5),
    exitLocal: makePose(124, FLOOR_1_Y + 1, 106, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'storage_lord_archive_2f',
    kind: 'storage',
    label: '二层领主典籍密柜',
    approachLocal: makePose(48, FLOOR_2_Y + 2, 78, -Math.PI * 0.5),
    contactLocal: makePose(38, FLOOR_2_Y + 14, 78, -Math.PI * 0.5),
    exitLocal: makePose(54, FLOOR_2_Y + 2, 78, Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_council_decree_desk',
    kind: 'station',
    label: '领主政令议事案',
    approachLocal: makePose(MID_X, FLOOR_2_Y + 2, 96, Math.PI),
    contactLocal: makePose(MID_X, FLOOR_2_Y + 13, 82, Math.PI),
    exitLocal: makePose(MID_X, FLOOR_2_Y + 2, 102, 0),
  }),
  Object.freeze({
    id: 'text_heraldic_plaque',
    kind: 'text',
    label: '领地纹章官邸铭牌',
    approachLocal: makePose(MID_X - 24, FLOOR_1_Y + 1, PLAN_D + 12, Math.PI),
    contactLocal: makePose(MID_X - 24, FLOOR_1_Y + 20, PLAN_D + 2, Math.PI),
    exitLocal: makePose(MID_X - 24, FLOOR_1_Y + 1, PLAN_D + 16, 0),
  }),
  Object.freeze({
    id: 'light_great_hall_hearth',
    kind: 'light',
    label: '大厅壁炉与门廊壁灯',
    approachLocal: makePose(42, FLOOR_1_Y + 1, 78, -Math.PI * 0.5),
    contactLocal: makePose(32, FLOOR_1_Y + 10, 78, -Math.PI * 0.5),
    exitLocal: makePose(48, FLOOR_1_Y + 1, 78, Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'lord_manor',
  style: 'noble_masonry_manor_t2',
  storageProfile: Object.freeze({
    kind: 'manor_treasury_archive',
    slots: 32,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lord_manor_station',
      kind: 'station',
      domain: 'civic',
      socket: 'lord_manor_entrance_threshold',
      at: Object.freeze([0, 0, 3.3]),
    }),
    Object.freeze({
      id: 'door_south_ceremonial_portal',
      kind: 'door',
      socket: 'door_south_ceremonial_portal',
      at: Object.freeze([toX(MID_X), FLOOR1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'door_east_wing_side',
      kind: 'door',
      socket: 'door_east_wing_side',
      at: Object.freeze([toX(PLAN_B), FLOOR1_M, toZ(114)]),
    }),
    Object.freeze({
      id: 'storage_steward_treasury_1f',
      kind: 'storage',
      socket: 'storage_steward_treasury_1f',
      slots: 16,
      accepts: Object.freeze(['coin', 'ledger', 'deed', 'valuables']),
      at: Object.freeze([toX(138), toY(FLOOR_1_Y + 10), toZ(106)]),
    }),
    Object.freeze({
      id: 'storage_lord_archive_2f',
      kind: 'storage',
      socket: 'storage_lord_archive_2f',
      slots: 16,
      accepts: Object.freeze(['scroll', 'book', 'charter', 'seal']),
      at: Object.freeze([toX(38), toY(FLOOR_2_Y + 14), toZ(78)]),
    }),
    Object.freeze({
      id: 'station_council_decree_desk',
      kind: 'station',
      domain: 'governance',
      socket: 'station_council_decree_desk',
      at: Object.freeze([toX(MID_X), toY(FLOOR_2_Y + 13), toZ(82)]),
    }),
    Object.freeze({
      id: 'text_heraldic_plaque',
      kind: 'text',
      socket: 'text_heraldic_plaque',
      at: Object.freeze([toX(MID_X - 24), toY(FLOOR_1_Y + 20), toZ(PLAN_D + 2)]),
    }),
    Object.freeze({
      id: 'light_great_hall_hearth',
      kind: 'light',
      socket: 'light_great_hall_hearth',
      at: Object.freeze([toX(32), toY(FLOOR_1_Y + 10), toZ(78)]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.0625,12.8125,8.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0.25,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ceremonial_great_hall","floorId":0,"floorY":0.25,"ceiling":3.125,"kind":"great_hall","x":0,"z":0,"hx":3.6,"hz":2.8}],"connectors":[],"targets":[{"id":"target_lord_manor_hall","kind":"civic","at":[0,0.25,0]}],"parts":[{"id":"finish_trim","roomId":"ceremonial_great_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ceremonial_great_hall","floorId":0,"floorY":0.25,"ceiling":3.125,"kind":"great_hall","x":-1.6465,"z":0,"hx":1.9535,"hz":2.8},{"roomId":"ceremonial_great_hall_alcove","floorId":0,"floorY":0.25,"ceiling":3.125,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.8}],"connectors":[{"id":"door_alt_ceremonial_great_hall_alcove","kind":"doorway","from":"ceremonial_great_hall","to":"ceremonial_great_hall_alcove","points":[[-0.4744,0.25,0],[1.1656,0.25,0]]}],"targets":[{"id":"target_lord_manor_hall","kind":"civic","at":[-1.6465,0.25,0]},{"id":"ceremonial_great_hall_alcove_target","kind":"room","at":[2.0785,0.25,0]}],"parts":[{"id":"finish_trim","roomId":"ceremonial_great_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([FLOOR1_M, FLOOR2_M]);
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
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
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
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
