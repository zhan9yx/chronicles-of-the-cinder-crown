/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_waterwheel_smithy.js
 * Skill 15 Mastercraft standalone building module for LA03 Grand Freeport Landmarks:
 * `c9_fpt_waterwheel_master_smithy` (水轮大匠铁坊 / Waterwheel Master Blacksmith Forge).
 *
 * Greysail Grand Freeport artisan-row masterwork smithy featuring a deeply carved
 * timber-and-iron overshot waterwheel along the west flank above a recessed stone
 * millrace flume cavity (waterCavities), twin towering firebrick blast-furnace chimneys
 * with true hollow vertical flue shafts from hearth to crown (flueChannels), a pitched
 * terracotta monitor roof with vented ridge louvers, an open arched front anvil porch
 * (>= 2.6m x 3.3m), mullioned workshop windows (glassPanes), guild smithy pennants
 * (clothParts), and a true two-story walkable interior.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const id = 'c9_fpt_waterwheel_master_smithy';
export const entryId = id;

const VOXEL_M = 1 / 16;
const DIM_X = 212;
const DIM_Y = 180;
const DIM_Z = 182;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
}

// Fixed outer plinth bounds X=4..207, Z=4..177 guarantee exact bottom-center pivot at (106, 0, 91).
const PLINTH_X0 = 4;
const PLINTH_X1 = 207;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 177;
const ORIGIN_X = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 106
const ORIGIN_Z = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 91

const GRADE = 8;
const FLOOR2_Y = 72;
const PLATE = 124;

// Main building wall planes (leaves west flank X=4..31 for waterwheel & millrace flume,
// rear Z=4..27 for blast-furnace chimneys, front Z=153..177 for arched anvil porch).
const A = 32;
const B = 196;
const C = 28;
const D = 152;
const MAIN_CX = 114;
const MAIN_CZ = 90;

// Overshot waterwheel center on west flank
const WHEEL_CY = 46;
const WHEEL_CZ = 90;
const WHEEL_R_OUTER = 31;
const WHEEL_R_INNER = 23;
const WHEEL_R_HUB = 7;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  grade: GRADE,
  plate: PLATE,
});

const round4 = (n) => Math.round(n * 10000) / 10000;

function localPos(x, y, z) {
  return [
    round4((x - ORIGIN_X) * VOXEL_M),
    round4(y * VOXEL_M),
    round4((z - ORIGIN_Z) * VOXEL_M),
  ];
}

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: Object.freeze([0.5625, 4.5]),
  storyHeightsMeters: Object.freeze([
    round4((FLOOR2_Y - GRADE) * VOXEL_M),
    round4((PLATE - FLOOR2_Y) * VOXEL_M),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_forge_hall',
      name: 'Master Blast-Furnace Forge Hall',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 38, y0: 9, z0: 34, x1: 190, y1: 67, z1: 146 }),
    }),
    Object.freeze({
      id: 'armor_finishing_loft',
      name: 'West Armor-Finishing Workshop',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 38, y0: 72, z0: 34, x1: 103, y1: 123, z1: 146 }),
    }),
    Object.freeze({
      id: 'luthier_craft_loft',
      name: 'East Luthier and Inlay Loft',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 108, y0: 72, z0: 34, x1: 190, y1: 123, z1: 146 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_workshop_stair',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 166, y0: 9, z0: 84, x1: 189, y1: 72, z1: 142 }),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_anvil_porch_arch',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(45 * VOXEL_M),
      clearHeightMeters: round4(56 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 92, y0: 9, z0: 152, x1: 136, y1: 64, z1: 175 }),
    }),
    Object.freeze({
      id: 'front_forge_portal',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(45 * VOXEL_M),
      clearHeightMeters: round4(56 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 92, y0: 9, z0: 146, x1: 136, y1: 64, z1: 154 }),
    }),
    Object.freeze({
      id: 'rear_coal_yard_door',
      face: 'rear',
      floor: 0,
      clearWidthMeters: round4(25 * VOXEL_M),
      clearHeightMeters: round4(44 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 102, y0: 9, z0: 24, x1: 126, y1: 52, z1: 34 }),
    }),
    Object.freeze({
      id: 'loft_partition_arch',
      face: 'interior',
      floor: 1,
      clearWidthMeters: round4(25 * VOXEL_M),
      clearHeightMeters: round4(42 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 103, y0: 72, z0: 114, x1: 108, y1: 113, z1: 138 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'west_tailrace_millrace_flume',
      kind: 'millrace_flume',
      bedY: round4(4 * VOXEL_M),
      lipY: round4(11 * VOXEL_M),
      surfaceY: round4(8.5 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 8, y0: 4, z0: 28, x1: 27, y1: 11, z1: 152 }),
      min: Object.freeze(localPos(8, 4, 28)),
      max: Object.freeze(localPos(28, 12, 153)),
    }),
    Object.freeze({
      id: 'west_headrace_aqueduct_spout',
      kind: 'headrace_spout',
      bedY: round4(82 * VOXEL_M),
      lipY: round4(86 * VOXEL_M),
      surfaceY: round4(84.5 * VOXEL_M),
      spoutTipPos: Object.freeze(localPos(18, 82, 86)),
      boundsVoxels: Object.freeze({ x0: 15, y0: 82, z0: 26, x1: 21, y1: 86, z1: 86 }),
      min: Object.freeze(localPos(15, 82, 26)),
      max: Object.freeze(localPos(22, 87, 87)),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_blast_furnace_flue',
      boundsVoxels: Object.freeze({ x0: 73, y0: 14, z0: 23, x1: 79, y1: 178, z1: 29 }),
      hearthFloors: Object.freeze([0]),
    }),
    Object.freeze({
      id: 'east_blast_furnace_flue',
      boundsVoxels: Object.freeze({ x0: 145, y0: 14, z0: 23, x1: 151, y1: 178, z1: 29 }),
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.75,
  depthM: 10.875,
  storeyHeightsM: Object.freeze([
    round4((FLOOR2_Y - GRADE) * VOXEL_M),
    round4((PLATE - FLOOR2_Y) * VOXEL_M),
  ]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'artisan_row_primary',
      planeCoordM: 5.4375,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.75,
      flushFace: false,
      cornerType: 'arched_anvil_porch',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'coal_yard_service',
      planeCoordM: -5.4375,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.75,
      flushFace: false,
      cornerType: 'twin_blast_chimney_rear',
    }),
    Object.freeze({
      side: 'left',
      kind: 'millrace_canal_flank',
      planeCoordM: -6.375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.875,
      flushFace: false,
      cornerType: 'overshot_waterwheel_flume',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freestanding_side',
      planeCoordM: 6.375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.875,
      flushFace: false,
      cornerType: 'quoined_arcade_flank',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_smithy_door',
      portId: 'port_smithy_door',
      role: 'primary_forge_portal',
      at: Object.freeze(localPos(MAIN_CX, GRADE + 1, D)),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: round4(45 * VOXEL_M),
      clearHeightM: round4(56 * VOXEL_M),
      thresholdY: round4(GRADE * VOXEL_M),
    }),
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: null,
      role: 'legacy_front_threshold',
      at: Object.freeze([0, 0, 5.35]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: round4(45 * VOXEL_M),
      clearHeightM: round4(56 * VOXEL_M),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_waterwheel_smithy_full',
      minX: -6.375,
      maxX: 6.375,
      minZ: -5.4375,
      maxZ: 5.4375,
      baseY: 0.0,
      topY: round4(GRADE * VOXEL_M),
      profile: 'stepped_harbor_millrace_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'forge_rusticated_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.5, 4.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'loft_half_timber_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_warm_ivory_lime_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([4.5, 7.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'millrace_basalt_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_weathered_harbor_plinth',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_smithy_porch_lantern_w', kind: 'lantern', at: Object.freeze(localPos(88, 52, 177)), normal: Object.freeze([0, 0, 1]), clearanceM: 2.75 }),
    Object.freeze({ id: 'fix_smithy_porch_lantern_e', kind: 'lantern', at: Object.freeze(localPos(140, 52, 177)), normal: Object.freeze([0, 0, 1]), clearanceM: 2.75 }),
    Object.freeze({ id: 'fix_smithy_guild_sign', kind: 'sign_bracket', at: Object.freeze(localPos(164, 54, 173)), normal: Object.freeze([0, 0, 1]), clearanceM: 2.85 }),
    Object.freeze({ id: 'fix_smithy_waterwheel_rotor', kind: 'hydro_rotor', at: Object.freeze(localPos(18, WHEEL_CY, WHEEL_CZ)), normal: Object.freeze([-1, 0, 0]), clearanceM: 0.9 }),
    Object.freeze({ id: 'fix_smithy_hoist_pulley', kind: 'hoist_beam', at: Object.freeze(localPos(114, 136, 161)), normal: Object.freeze([0, 0, 1]), clearanceM: 8.0 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '水轮大匠铁坊',
  nameEn: 'Waterwheel Master Blacksmith Forge',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  districtId: 'freeport_artisan_masterwork_row',
  paletteKey: 'artisan_terracotta_glass',
  silhouetteType: 'waterwheel_forge',
  stories: 2,
  footprintW: 12.6,
  footprintD: 10.8,
  wallHeightM: 7.8,
  doorClearWidthM: 2.6,
  doorClearHeightM: 3.3,
  voxelSizeMeters: VOXEL_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VOXEL_M,
  frontageSpec,
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Broad-course ashlar painter: crisp masonry coursing that greedy-meshes cleanly
function makeBroadAshlarPainter(hex) {
  const tones = [shiftHex(hex, -14), hex, shiftHex(hex, 10)];
  return (x, y, z) => {
    const course = Math.floor(y / 8);
    const block = Math.floor((x + z + (course % 2) * 10) / 20);
    return tones[((block * 3 + course) % 3 + 3) % 3];
  };
}

// Warm kiln-fired firebrick painter for blast-furnace chimneys
function makeFirebrickPainter(baseHex, sootHex) {
  const a = shiftHex(baseHex, -12);
  const b = baseHex;
  const c = shiftHex(baseHex, 14);
  return (x, y, z) => {
    if (y > 162 && ((x + z + y) % 5 === 0)) return sootHex;
    const course = Math.floor(y / 4);
    const brick = Math.floor((x + z + (course % 2) * 4) / 8);
    const idx = ((brick * 5 + course) % 3 + 3) % 3;
    return idx === 0 ? a : idx === 1 ? b : c;
  };
}

// Terracotta roof tile painter with clean horizontal rows
function makeTerracottaPainter(hex) {
  const dark = shiftHex(hex, -14);
  const mid = hex;
  const light = shiftHex(hex, 12);
  return (x, y, _z) => {
    const row = Math.floor(y / 3) % 2;
    const col = Math.floor((x + row * 4) / 8) % 3;
    return col === 0 ? dark : col === 1 ? mid : light;
  };
}

function makePainters() {
  const pal = FREEPORT_DISTRICT_PALETTES.artisan_terracotta_glass;
  return {
    pal,
    plinthDark: makeBroadAshlarPainter(pal.foundationA),
    plinthMid: makeBroadAshlarPainter(pal.foundationB),
    plinthTrim: pal.foundationTrim,
    mossA: pal.tideMossA,
    mossB: pal.tideMossB,
    wall: makeBroadAshlarPainter(pal.wallPrimary),
    wallMid: makeBroadAshlarPainter(pal.wallSecondary),
    wallShade: pal.wallTertiary,
    wallShadow: pal.wallShadow,
    plaster: paint('plaster', pal.wallPrimary),
    quoinDark: pal.quoinDark,
    quoinLight: pal.quoinLight,
    pilaster: pal.pilasterStone,
    cornice: pal.corniceTrim,
    oak: paint('timber', pal.timberFrame),
    oakFlat: pal.timberFrame,
    plank: paint('timber', pal.timberPlank),
    plankFlat: pal.timberPlank,
    plankLight: pal.timberLight,
    shutter: pal.shutterHex,
    roof: makeTerracottaPainter(pal.roofPrimary),
    roofSub: pal.roofSecondary,
    roofLight: pal.roofLight,
    roofDark: pal.roofDark,
    ridge: pal.roofRidge,
    firebrick: makeFirebrickPainter(pal.roofPrimary, pal.roofDark),
    firebrickDark: pal.roofSecondary,
    iron: pal.metalDark,
    ironGrain: paint('metal', pal.metalDark),
    bronze: pal.bronzeMid,
    bronzeBright: pal.bronzeBright,
    verdigris: pal.verdigrisHex,
    bannerRed: pal.bannerAccent,
    bannerPlum: pal.awningA,
    bannerIvory: pal.awningB,
    emberGlow: pal.windowGlow,
    lanternGlow: pal.lanternCore,
  };
}

function stampRusticatedCourse(stamp, u0, u1, y0, y1, P) {
  for (let y = y0; y <= y1; y += 8) {
    const top = Math.min(y1, y + 6);
    const col = ((y - y0) / 8) % 2 === 0 ? P.wall : P.wallMid;
    stamp(u0, y + 1, 1, u1, top, 2, col, MAT_ASHLAR);
  }
}

function stampHalfTimberPanel(stamp, u0, u1, y0, y1, P) {
  // Heavy ship-oak posts, horizontal girts, and stepped diagonal braces projecting +2 voxels
  stamp(u0, y0, 0, u0 + 3, y1, 2, P.oakFlat, MAT_TIMBER);
  stamp(u1 - 3, y0, 0, u1, y1, 2, P.oakFlat, MAT_TIMBER);
  stamp(u0, y0, 0, u1, y0 + 3, 2, P.oakFlat, MAT_TIMBER);
  stamp(u0, y1 - 3, 0, u1, y1, 2, P.oakFlat, MAT_TIMBER);
  const yMid = Math.floor((y0 + y1) * 0.5);
  stamp(u0, yMid - 1, 0, u1, yMid + 1, 2, P.oakFlat, MAT_TIMBER);
  const spanU = u1 - u0;
  const spanY = yMid - y0;
  const steps = Math.max(4, Math.min(10, Math.floor(spanU / 3)));
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const bu = Math.round(u0 + 3 + t * Math.max(1, spanU * 0.42 - 3));
    const by = Math.round(y0 + 3 + t * Math.max(1, spanY - 4));
    stamp(bu - 1, by - 1, 1, bu + 1, by + 1, 2, P.oakFlat, MAT_TIMBER);
    const buR = Math.round(u1 - 3 - t * Math.max(1, spanU * 0.42 - 3));
    stamp(buR - 1, by - 1, 1, buR + 1, by + 1, 2, P.oakFlat, MAT_TIMBER);
  }
}

function stampQuoins(g, cx, cz, sx, sz, y0, y1, P) {
  for (let y = y0; y <= y1; y += 6) {
    const idx = Math.floor((y - y0) / 6);
    const longX = idx % 2 === 0;
    const lenX = longX ? 8 : 5;
    const lenZ = longX ? 5 : 8;
    const xA = sx < 0 ? cx - 2 : cx - lenX + 1;
    const xB = sx < 0 ? cx + lenX - 1 : cx + 2;
    const zA = sz < 0 ? cz - 2 : cz - lenZ + 1;
    const zB = sz < 0 ? cz + lenZ - 1 : cz + 2;
    const col = idx % 2 === 0 ? P.quoinLight : P.quoinDark;
    g.box(xA, y, zA, xB, Math.min(y1, y + 4), zB, col, MAT_ASHLAR);
  }
}

function stampWallLantern(g, x, y, z, dirX, dirZ, P) {
  const bx0 = Math.min(x, x + dirX * 5);
  const bx1 = Math.max(x, x + dirX * 5);
  const bz0 = Math.min(z, z + dirZ * 5);
  const bz1 = Math.max(z, z + dirZ * 5);
  g.box(bx0, y + 5, bz0, bx1, y + 6, bz1, P.iron, MAT_IRON);
  g.box(x - 2, y + 3, z - 2, x + 2, y + 4, z + 2, P.iron, MAT_IRON);
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, P.lanternGlow, MAT_LAMP);
  g.box(x - 2, y - 1, z - 2, x + 2, y - 1, z + 2, P.bronze, MAT_FORGED);
}

function stampWorkshopWindow(g, face, plane, uCenter, yBase, height, halfW, isSide, sign, P, panesRaw) {
  const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
  // Clear through 6-voxel wall thickness
  if (isSide) {
    const x0 = Math.min(plane - sign * 6, plane + sign * 2);
    const x1 = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(x0, yBase, uCenter - halfW, x1, yBase + height, uCenter + halfW);
  } else {
    const z0 = Math.min(plane - sign * 6, plane + sign * 2);
    const z1 = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(uCenter - halfW, yBase, z0, uCenter + halfW, yBase + height, z1);
  }

  // Projecting stone sill + twin corbel brackets
  stamp(uCenter - halfW - 3, yBase - 3, -2, uCenter + halfW + 3, yBase - 1, 4, P.cornice, MAT_ASHLAR);
  for (const du of [-halfW - 1, halfW + 1]) {
    stamp(uCenter + du - 1, yBase - 6, 1, uCenter + du + 1, yBase - 4, 3, P.quoinLight, MAT_ASHLAR);
  }

  // Heavy timber jambs + molded stone lintel hood
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfW + 1), yBase, -3, uCenter + s * (halfW + 2), yBase + height + 1, 3, P.oakFlat, MAT_TIMBER);
  }
  stamp(uCenter - halfW - 3, yBase + height + 1, -2, uCenter + halfW + 3, yBase + height + 3, 4, P.cornice, MAT_ASHLAR);
  stamp(uCenter - halfW - 1, yBase + height + 4, 0, uCenter + halfW + 1, yBase + height + 5, 3, P.quoinLight, MAT_ASHLAR);

  // Exterior forged-iron workshop mullions cleanly separated at d = -1..0 (glass sits in open air at d = -3.5)
  for (let du = -halfW + 3; du <= halfW - 3; du += 4) {
    stamp(uCenter + du, yBase, -1, uCenter + du, yBase + height, 0, P.iron, MAT_IRON);
  }
  for (const dy of [Math.floor(height * 0.35), Math.floor(height * 0.7)]) {
    stamp(uCenter - halfW, yBase + dy, -1, uCenter + halfW, yBase + dy, 0, P.bronze, MAT_FORGED);
  }

  const wM = round4((halfW * 2 + 1) * VOXEL_M);
  const hM = round4((height + 1) * VOXEL_M);
  const yMid = yBase + height * 0.5;
  const paneD = plane - sign * 3.5;
  panesRaw.push({
    gx: isSide ? paneD : uCenter,
    gy: yMid,
    gz: isSide ? uCenter : paneD,
    rotation: isSide ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    size: [wM, hM],
    tint: 0x9ab8b5,
  });
}

function stampBlastChimney(g, cx, cz, P) {
  g.box(cx - 9, 0, cz - 8, cx + 9, GRADE, cz + 8, P.plinthDark, MAT_STONE);
  g.box(cx - 9, GRADE + 1, cz - 8, cx + 9, 72, cz + 8, P.firebrick, MAT_ASHLAR);
  g.box(cx - 10, 72, cz - 9, cx + 10, 74, cz + 9, P.cornice, MAT_ASHLAR);
  g.box(cx - 8, 75, cz - 7, cx + 8, 128, cz + 7, P.firebrick, MAT_ASHLAR);
  g.box(cx - 9, 127, cz - 8, cx + 9, 129, cz + 8, P.cornice, MAT_ASHLAR);
  g.box(cx - 7, 130, cz - 6, cx + 7, 171, cz + 6, P.firebrick, MAT_ASHLAR);
  g.box(cx - 9, 172, cz - 8, cx + 9, 174, cz + 8, P.cornice, MAT_ASHLAR);
  g.box(cx - 8, 175, cz - 7, cx + 8, 176, cz + 7, P.quoinDark, MAT_STONE);
  for (const by of [36, 56, 92, 112, 144, 160]) {
    const hw = by < 72 ? 10 : by < 128 ? 9 : 8;
    const hd = by < 72 ? 9 : by < 128 ? 8 : 7;
    g.box(cx - hw, by, cz - hd, cx + hw, by + 1, cz + hd, P.iron, MAT_IRON);
    g.box(cx - hw, by - 1, cz - hd, cx - hw + 1, by + 2, cz - hd + 1, P.bronze, MAT_FORGED);
    g.box(cx + hw - 1, by - 1, cz - hd, cx + hw, by + 2, cz - hd + 1, P.bronze, MAT_FORGED);
  }
  for (const sx of [-6, 6]) {
    for (const sz of [-5, 5]) {
      g.box(cx + sx, 177, cz + sz, cx + sx, 178, cz + sz, P.iron, MAT_IRON);
    }
  }
  g.clearBox(cx - 3, 14, cz - 3, cx + 3, 178, cz + 3);
  g.clearBox(cx - 5, GRADE + 4, cz + 2, cx + 5, GRADE + 26, cz + 12);
  g.box(cx - 6, GRADE + 1, cz - 4, cx + 6, GRADE + 5, cz + 10, P.quoinDark, MAT_STONE);
  g.box(cx - 4, GRADE + 6, cz - 2, cx + 4, GRADE + 7, cz + 6, P.emberGlow, MAT_LAMP);
  for (let i = 0; i < 4; i += 1) {
    const y0 = 34 + i * 8;
    const y1 = Math.min(66, y0 + 7);
    const zOut = cz + 14 - i * 2;
    g.box(cx - 8 + i, y0, cz + 6, cx + 8 - i, y1, zOut, i % 2 === 0 ? P.quoinDark : P.firebrickDark, MAT_ASHLAR);
  }
  g.clearBox(cx - 3, 14, cz - 3, cx + 3, 178, cz + 3);
}

function buildWaterwheelAndMillrace(g, P) {
  // 1. 100% DRY Recessed Stone Millrace Flume Cavity along the West Flank (X=4..31, Z=26..154)
  g.box(PLINTH_X0, 0, 26, A, 3, 154, P.plinthDark, MAT_STONE);
  g.box(PLINTH_X0, 0, 26, 7, 11, 154, P.plinthMid, MAT_STONE);
  g.box(PLINTH_X0, 11, 26, 7, 12, 154, P.plinthTrim, MAT_ASHLAR);
  g.box(28, 0, 26, A, 12, 154, P.plinthDark, MAT_STONE);
  // Clear recessed tailrace flume cavity (X=8..27, Y=4..14, Z=28..152) — strictly ZERO static water voxels!
  g.clearBox(8, 4, 28, 27, 14, 152);
  for (const sz of [26, 152]) {
    g.box(PLINTH_X0, 0, sz, A, 18, sz + 2, P.plinthMid, MAT_STONE);
    g.clearBox(10, 4, sz, 25, 13, sz + 2);
    for (let x = 12; x <= 23; x += 3) {
      g.box(x, 4, sz + 1, x, 13, sz + 1, P.iron, MAT_IRON);
    }
  }
  for (let z = 34; z <= 146; z += 14) {
    g.box(7, 4, z, 8, 6, z + 3, z % 28 === 0 ? P.mossA : P.mossB, MAT_FOLIAGE);
    g.box(27, 4, z + 4, 28, 6, z + 7, z % 28 === 0 ? P.mossB : P.mossA, MAT_FOLIAGE);
  }

  // 2. Grounded Stone Outer Pillow-Block Pier & Wall Bearing Housing for Kinetic Waterwheel Axle
  g.box(4, 0, 81, 10, 14, 99, P.plinthDark, MAT_STONE);
  g.box(4, 15, 83, 10, 42, 97, P.quoinDark, MAT_ASHLAR);
  g.box(4, 43, 84, 10, 50, 96, P.quoinLight, MAT_ASHLAR);
  g.box(5, 42, 86, 10, 51, 94, P.bronze, MAT_FORGED);
  g.box(6, 51, 88, 9, 52, 92, P.bronzeBright, MAT_BRASS);

  g.box(27, 12, 84, 34, 54, 96, P.quoinDark, MAT_ASHLAR);
  g.box(26, 42, 86, 38, 51, 94, P.iron, MAT_IRON);
  g.box(27, 43, 87, 37, 50, 93, P.bronze, MAT_FORGED);

  // Stationary bearing axle journals entering pillow-block & west forge wall (rotating wheel spans X=11..25)
  g.box(6, 44, 88, 10, 48, 92, P.iron, MAT_IRON);
  g.box(26, 44, 88, 44, 48, 92, P.iron, MAT_IRON);
  g.box(26, 45, 89, 45, 47, 91, P.bronze, MAT_FORGED);

  // 3. Elevated Stone-and-Timber Headrace Aqueduct Spout feeding top of kinetic wheel (Z=26..86, Y=80..86)
  for (const pz of [34, 52]) {
    g.box(12, 0, pz, 24, 14, pz + 7, P.plinthDark, MAT_STONE);
    g.box(13, 15, pz + 1, 23, 79, pz + 6, P.quoinDark, MAT_ASHLAR);
    g.box(12, 76, pz, 24, 79, pz + 7, P.cornice, MAT_ASHLAR);
    g.box(24, 48, pz + 2, A, 54, pz + 5, P.quoinLight, MAT_ASHLAR);
    g.box(24, 74, pz + 1, A, 79, pz + 6, P.quoinLight, MAT_ASHLAR);
  }
  g.box(13, 79, 26, 23, 81, 85, P.oakFlat, MAT_TIMBER);
  g.box(14, 82, 26, 14, 86, 86, P.plankFlat, MAT_TIMBER);
  g.box(22, 82, 26, 22, 86, 86, P.plankFlat, MAT_TIMBER);
  g.clearBox(15, 82, 26, 21, 87, 86);
  for (let z = 30; z <= 82; z += 10) {
    g.box(13, 80, z, 23, 81, z + 1, P.iron, MAT_IRON);
    g.box(13, 82, z, 13, 86, z + 1, P.iron, MAT_IRON);
    g.box(23, 82, z, 23, 86, z + 1, P.iron, MAT_IRON);
  }
  g.box(14, 80, 84, 22, 81, 86, P.bronze, MAT_FORGED);
  for (let i = 0; i <= 12; i += 1) {
    const bx = 22 + Math.round((i / 12) * 10);
    const by = 79 - i;
    g.box(bx - 1, by - 1, 76, bx + 1, by + 1, 80, P.oakFlat, MAT_TIMBER);
  }
}

function buildSmithyKineticSubmeshes(P, finishOpts) {
  const opts = { ...finishOpts, inspectGrid: undefined, pivotOrigin: 'center' };

  // 1. `smithy_waterwheel`: Deeply carved 16-bucket timber-and-iron overshot waterwheel rotor
  const wg = grid(18, 66, 66, VOXEL_M);
  const wcx = 9;
  const wcy = 33;
  const wcz = 33;
  for (let dy = -WHEEL_R_OUTER; dy <= WHEEL_R_OUTER; dy += 1) {
    for (let dz = -WHEEL_R_OUTER; dz <= WHEEL_R_OUTER; dz += 1) {
      const r = Math.hypot(dy, dz);
      const y = wcy + dy;
      const z = wcz + dz;
      if (r <= WHEEL_R_HUB) {
        const isRim = r >= WHEEL_R_HUB - 1.5;
        wg.box(2, y, z, 15, y, z, isRim ? P.iron : P.oakFlat, isRim ? MAT_IRON : MAT_TIMBER);
        continue;
      }
      if (r >= WHEEL_R_INNER && r <= WHEEL_R_OUTER) {
        const isTire = r >= WHEEL_R_OUTER - 1.2;
        const isInnerBand = r <= WHEEL_R_INNER + 1.2;
        const mat = isTire ? MAT_IRON : isInnerBand ? MAT_FORGED : MAT_TIMBER;
        const col = isTire ? P.iron : isInnerBand ? P.bronze : P.oakFlat;
        wg.box(2, y, z, 4, y, z, col, mat);
        wg.box(13, y, z, 15, y, z, col, mat);
        if (r <= WHEEL_R_INNER + 1.6) {
          wg.box(5, y, z, 12, y, z, P.plankFlat, MAT_TIMBER);
        }
      }
    }
  }
  const numBuckets = 16;
  for (let i = 0; i < numBuckets; i += 1) {
    const baseAngle = (i / numBuckets) * Math.PI * 2;
    for (let step = 0; step <= 7; step += 1) {
      const r = WHEEL_R_INNER + 1 + step;
      const ang = baseAngle + step * 0.032;
      const by = Math.round(wcy + Math.sin(ang) * r);
      const bz = Math.round(wcz + Math.cos(ang) * r);
      wg.box(5, by, bz, 12, by, bz, step === 7 ? P.iron : P.plankLight, step === 7 ? MAT_IRON : MAT_TIMBER);
    }
    const ry = Math.round(wcy + Math.sin(baseAngle) * 27);
    const rz = Math.round(wcz + Math.cos(baseAngle) * 27);
    wg.set(1, ry, rz, P.bronzeBright, MAT_BRASS);
    wg.set(16, ry, rz, P.bronzeBright, MAT_BRASS);
  }
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    for (let r = WHEEL_R_HUB; r <= WHEEL_R_INNER; r += 1) {
      const sy = Math.round(wcy + Math.sin(ang) * r);
      const sz = Math.round(wcz + Math.cos(ang) * r);
      wg.box(6, sy - 1, sz - 1, 11, sy + 1, sz + 1, r % 6 === 0 ? P.iron : P.oakFlat, r % 6 === 0 ? MAT_IRON : MAT_TIMBER);
    }
  }
  wg.box(1, wcy - 2, wcz - 2, 16, wcy + 2, wcz + 2, P.iron, MAT_IRON);
  const wheelHandle = finish(`${entryId}_waterwheel`, wg, opts);

  // 2. `smithy_trip_hammer`: Waterwheel-driven heavy forge trip-hammer beam & iron head
  const hg = grid(30, 14, 10, VOXEL_M);
  hg.box(1, 5, 3, 25, 8, 6, P.oakFlat, MAT_TIMBER);
  hg.box(3, 3, 2, 6, 10, 7, P.bronze, MAT_FORGED);
  hg.box(20, 1, 2, 28, 11, 7, P.iron, MAT_IRON);
  hg.box(21, 1, 2, 27, 3, 7, P.bronzeBright, MAT_BRASS);
  const hammerHandle = finish(`${entryId}_trip_hammer`, hg, opts);

  // 3. `smithy_door_left`: Heavy iron-studded ship-oak forge portal door leaf (hinged open flat inside jamb)
  const dg = grid(6, 52, 16, VOXEL_M);
  dg.box(2, 1, 2, 4, 50, 13, P.oak, MAT_TIMBER);
  for (const hy of [10, 26, 42]) {
    dg.box(1, hy, 2, 5, hy + 1, 13, P.iron, MAT_IRON);
  }
  dg.box(4, 22, 4, 5, 25, 5, P.bronzeBright, MAT_BRASS);
  const doorHandle = finish(`${entryId}_door_left`, dg, opts);

  // 4. `smithy_guild_sign`: Forged-iron & gilded hanging hammer-and-anvil smithy guild sign
  const sg = grid(14, 14, 4, VOXEL_M);
  sg.box(2, 11, 1, 11, 12, 2, P.iron, MAT_IRON);
  sg.box(2, 2, 1, 11, 10, 2, P.oakFlat, MAT_TIMBER);
  sg.box(4, 4, 0, 9, 8, 3, P.bronzeBright, MAT_BRASS);
  sg.box(5, 5, 0, 8, 6, 3, P.iron, MAT_IRON);
  const signHandle = finish(`${entryId}_guild_sign`, sg, opts);

  return {
    wheelBuffers: wheelHandle?.object3D?.buffers || [],
    hammerBuffers: hammerHandle?.object3D?.buffers || [],
    doorBuffers: doorHandle?.object3D?.buffers || [],
    signBuffers: signHandle?.object3D?.buffers || [],
  };
}

function measureOccupied(g) {
  let minX = g.dimX, maxX = -1, minY = g.dimY, maxY = -1, minZ = g.dimZ, maxZ = -1;
  const cells = g.cells;
  const sy = g.dimX * g.dimZ;
  const sz = g.dimX;
  for (let y = 0; y < g.dimY; y += 1) {
    const by = y * sy;
    for (let z = 0; z < g.dimZ; z += 1) {
      const bz = by + z * sz;
      for (let x = 0; x < g.dimX; x += 1) {
        if (!cells[bz + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function _s2w6BaseBuild(idOrCtx = {}, maybeCtx) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {});
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_M);
  const P = makePainters();
  const panesRaw = [];
  const clothRaw = [];

  // 1. Solid Grounded Coastal Stone Foundation Plinth (y = 0..GRADE, X=4..207, Z=4..177)
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, 3, PLINTH_Z1, P.plinthDark, MAT_STONE);
  g.box(PLINTH_X0 + 2, 4, PLINTH_Z0 + 2, PLINTH_X1 - 2, GRADE - 1, PLINTH_Z1 - 2, P.plinthMid, MAT_STONE);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D + 2, P.plinthTrim, MAT_ASHLAR);
  // Subtle coastal tide-moss accents along foundation base
  for (let x = A; x <= B; x += 22) {
    g.box(x, 1, PLINTH_Z0, x + 5, 3, PLINTH_Z0 + 1, x % 44 === 0 ? P.mossA : P.mossB, MAT_FOLIAGE);
    g.box(x + 6, 1, PLINTH_Z1 - 1, x + 11, 3, PLINTH_Z1, x % 44 === 0 ? P.mossB : P.mossA, MAT_FOLIAGE);
  }

  // 2. Main 2-Story Structural Masonry Shell (X=A..B, Z=C..D, Y=GRADE+1..PLATE)
  g.box(A, GRADE + 1, C, B, PLATE, D, P.wall, MAT_ASHLAR);
  g.clearBox(A + 6, GRADE + 1, C + 6, B - 6, PLATE - 1, D - 6);

  // Ground-floor forge hall flagstone paving (y = GRADE)
  for (let z = C + 6; z <= D - 6; z += 12) {
    for (let x = A + 6; x <= B - 6; x += 12) {
      const col = ((Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0) ? P.plinthDark : P.plinthMid;
      g.box(x, GRADE, z, Math.min(B - 6, x + 11), GRADE, Math.min(D - 6, z + 11), col, MAT_STONE);
    }
  }

  // Corner stone quoins on all 4 main building corners
  stampQuoins(g, A, C, -1, -1, GRADE + 1, PLATE - 4, P);
  stampQuoins(g, B, C, 1, -1, GRADE + 1, PLATE - 4, P);
  stampQuoins(g, A, D, -1, 1, GRADE + 1, PLATE - 4, P);
  stampQuoins(g, B, D, 1, 1, GRADE + 1, PLATE - 4, P);

  // Horizontal stringcourse belt at 2nd floor (y = 69..73) & eaves cornice with corbels (y = 119..124)
  g.box(A - 3, 69, C - 3, B + 3, 71, D + 3, P.quoinLight, MAT_ASHLAR);
  g.box(A - 4, 71, C - 4, B + 4, 72, D + 4, P.cornice, MAT_ASHLAR);
  g.box(A - 3, 120, C - 3, B + 3, 122, D + 3, P.quoinLight, MAT_ASHLAR);
  g.box(A - 5, 122, C - 5, B + 5, 124, D + 5, P.cornice, MAT_ASHLAR);
  g.clearBox(A + 6, 68, C + 6, B - 6, 73, D - 6);
  g.clearBox(A + 6, 119, C + 6, B - 6, 123, D - 6);

  // Eaves corbel brackets around all 4 main walls (y = 116..121)
  for (let x = A + 6; x <= B - 6; x += 12) {
    g.box(x - 1, 116, D + 1, x + 1, 121, D + 4, P.oakFlat, MAT_TIMBER);
    g.box(x - 1, 116, C - 4, x + 1, 121, C - 1, P.oakFlat, MAT_TIMBER);
  }
  for (let z = C + 6; z <= D - 6; z += 12) {
    g.box(A - 4, 116, z - 1, A - 1, 121, z + 1, P.oakFlat, MAT_TIMBER);
    g.box(B + 1, 116, z - 1, B + 4, 121, z + 1, P.oakFlat, MAT_TIMBER);
  }

  // Wall frames for all 4 facades (typed!)
  const fFront = typedWallFrame(g, 'front', D, MAT_ASHLAR);
  const fRear = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const fLeft = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const fRight = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  // Ground-story rusticated stone coursing on all 4 facades
  stampRusticatedCourse(fFront, A + 8, B - 8, GRADE + 2, 66, P);
  stampRusticatedCourse(fRear, A + 8, B - 8, GRADE + 2, 66, P);
  stampRusticatedCourse(fLeft, C + 8, D - 8, GRADE + 2, 66, P);
  stampRusticatedCourse(fRight, C + 8, D - 8, GRADE + 2, 66, P);

  // 3. Front Facade & Open Arched Front Anvil Porch (>= 2.6m x 3.3m clear entrance)
  g.box(66, 0, D, 162, GRADE, 175, P.plinthMid, MAT_STONE);
  g.box(66, GRADE, D, 162, GRADE, 175, P.plinthTrim, MAT_ASHLAR);
  for (let s = 0; s < 3; s += 1) {
    g.box(86, 4 + s * 2, 177 - s, 142, 5 + s * 2, 177 - s, P.plinthTrim, MAT_ASHLAR);
  }

  const fPorch = typedWallFrame(g, 'front', 173, MAT_ASHLAR);
  for (const px of [70, 90, 138, 158]) {
    steppedPier(fPorch, { center: px, base: GRADE + 1, spring: 46, half: 3, stone: P.pilaster, trim: P.cornice });
    g.box(px - 3, 47, 169, px + 3, 68, 174, P.pilaster, MAT_ASHLAR);
    g.box(px - 4, 65, 168, px + 4, 68, 175, P.cornice, MAT_ASHLAR);
  }
  archRing(fPorch, { center: MAIN_CX, spring: 44, radius: 22, thickness: 5, depth: 5, stone: P.quoinLight, joint: P.wallShadow, key: P.cornice });
  for (const ax of [80, 148]) {
    archRing(fPorch, { center: ax, spring: 44, radius: 7, thickness: 3, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
  }
  for (const px of [70, 158]) {
    g.box(px - 2, 62, D, px + 2, 68, 173, P.oakFlat, MAT_TIMBER);
    for (let i = 0; i <= 8; i += 1) {
      g.box(px - 1, 52 + i, 169 - i, px + 1, 54 + i, 171 - i, P.oakFlat, MAT_TIMBER);
      g.box(px - 1, 52 + i, D + 1 + i, px + 1, 54 + i, D + 3 + i, P.oakFlat, MAT_TIMBER);
    }
  }
  // Wrought-iron hanging guild-sign scroll bracket projecting East from right porch pier (`smithy_guild_sign`)
  g.box(159, 60, 172, 171, 61, 174, P.iron, MAT_IRON);
  g.box(160, 56, 173, 164, 59, 173, P.bronze, MAT_FORGED);

  g.box(66, 65, 169, 162, 69, 175, P.oakFlat, MAT_TIMBER);
  g.box(106, 66, 175, 122, 72, 176, P.iron, MAT_IRON);
  g.box(109, 68, 176, 119, 70, 176, P.bronzeBright, MAT_BRASS);

  for (let i = 0; i <= 12; i += 1) {
    const rz = 177 - i * 2;
    const ry = 69 + i;
    g.box(64, ry, Math.max(D, rz - 1), 164, ry + 1, rz, P.roof, MAT_TILE);
  }
  g.box(64, 81, D, 164, 82, D + 2, P.bronze, MAT_FORGED);

  // Under-porch master display anvil (west side) and 100% DRY closed-shell stone quenching trough (east side)
  g.box(77, GRADE + 1, 160, 83, GRADE + 8, 165, P.oak, MAT_TIMBER);
  g.box(77, GRADE + 3, 160, 83, GRADE + 4, 165, P.iron, MAT_IRON);
  g.box(76, GRADE + 9, 161, 84, GRADE + 13, 164, P.iron, MAT_IRON);
  g.box(74, GRADE + 12, 162, 86, GRADE + 13, 163, P.iron, MAT_IRON);
  g.box(144, GRADE + 1, 159, 152, GRADE + 10, 166, P.quoinDark, MAT_STONE);
  g.clearBox(146, GRADE + 5, 161, 150, GRADE + 10, 164);

  // Main front wall arched forge portal (X=92..136, Y=9..64, Z=146..154)
  g.clearBox(92, GRADE + 1, D - 6, 136, 64, D + 3);
  archRing(fFront, { center: MAIN_CX, spring: 44, radius: 22, thickness: 4, depth: 5, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
  // Pinned-open right ship-oak door leaf (left door leaf is kinetic `smithy_door_left`!)
  g.box(138, GRADE + 1, D - 16, 140, 58, D - 5, P.oak, MAT_TIMBER);
  for (const hy of [18, 34, 50]) {
    g.box(137, hy, D - 15, 141, hy + 1, D - 6, P.iron, MAT_IRON);
  }

  // Front flanking ground-floor bays (X=50 and X=178)
  for (const bx of [50, 178]) {
    steppedPier(fFront, { center: bx - 13, base: GRADE + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    steppedPier(fFront, { center: bx + 13, base: GRADE + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    archRing(fFront, { center: bx, spring: 44, radius: 10, thickness: 4, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
    stampWorkshopWindow(g, 'front', D, bx, 20, 26, 7, false, 1, P, panesRaw);
    stampWallLantern(g, bx, 56, D + 5, 0, -1, P);
  }
  for (const lx of [88, 140]) {
    stampWallLantern(g, lx, 52, 177, 0, -1, P);
  }

  // Front 2nd-story half-timber workshop panels & 5 tall mullioned windows
  stampHalfTimberPanel(fFront, A + 6, 70, 74, 118, P);
  stampHalfTimberPanel(fFront, 72, 102, 83, 118, P);
  stampHalfTimberPanel(fFront, 102, 126, 83, 118, P);
  stampHalfTimberPanel(fFront, 126, 156, 83, 118, P);
  stampHalfTimberPanel(fFront, 158, B - 6, 74, 118, P);
  for (const wx of [50, 86, 114, 142, 178]) {
    const wy = wx === 50 || wx === 178 ? 82 : 88;
    const wh = wx === 50 || wx === 178 ? 26 : 22;
    stampWorkshopWindow(g, 'front', D, wx, wy, wh, 6, false, 1, P, panesRaw);
  }

  // Guild Smithy Pennants (clothParts) with bars seated flush at exact cloth top-edge (`0.0` vox gap!)
  const pennantSpecs = [
    { x: 70, y: 49, z: 176, tint: P.bannerRed, size: [0.62, 2.0] },
    { x: 158, y: 49, z: 176, tint: P.bannerRed, size: [0.62, 2.0] },
    { x: 64, y: 100, z: D + 4, tint: P.verdigris, size: [0.58, 1.75] },
    { x: 164, y: 100, z: D + 4, tint: P.verdigris, size: [0.58, 1.75] },
  ];
  for (let i = 0; i < pennantSpecs.length; i += 1) {
    const ps = pennantSpecs[i];
    const barY = Math.round(ps.y + (ps.size[1] * 0.5) / VOXEL_M);
    g.box(ps.x - 5, barY, ps.z - 2, ps.x + 5, barY + 1, ps.z, P.bronze, MAT_FORGED);
    g.box(ps.x - 1, barY, ps.z - 4, ps.x + 1, barY + 1, ps.z, P.iron, MAT_IRON);
    clothRaw.push({
      gx: ps.x,
      gy: ps.y,
      gz: ps.z,
      size: ps.size,
      tint: ps.tint,
      pin: 'top',
      amplitude: 0.065,
      phase: i * 1.1,
    });
  }

  // 4. Right (East) Facade: 3-Bay Stone Arcade + Heavy Half-Timber Upper Workshop + Buttresses
  const sideBays = [52, 90, 128];
  const sidePiers = [35, 71, 109, 145];
  for (const pz of sidePiers) {
    steppedPier(fRight, { center: pz, base: GRADE + 1, spring: 46, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  for (const bz of sideBays) {
    archRing(fRight, { center: bz, spring: 46, radius: 13, thickness: 4, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
    stampWorkshopWindow(g, 'right', B, bz, 20, 26, 8, true, 1, P, panesRaw);
    stampWallLantern(g, B + 5, 58, bz, -1, 0, P);
  }
  stampHalfTimberPanel(fRight, 34, 70, 74, 118, P);
  stampHalfTimberPanel(fRight, 72, 108, 74, 118, P);
  stampHalfTimberPanel(fRight, 110, 146, 74, 118, P);
  for (const bz of sideBays) {
    stampWorkshopWindow(g, 'right', B, bz, 84, 24, 8, true, 1, P, panesRaw);
  }

  // 5. Left (West) Facade: Flanking Stone Bays, Half-Timber Upper Workshop, plus Dry Millrace & Headrace Spout
  for (const pz of [35, 145]) {
    steppedPier(fLeft, { center: pz, base: GRADE + 1, spring: 46, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  for (const bz of [50, 130]) {
    archRing(fLeft, { center: bz, spring: 46, radius: 10, thickness: 4, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
    stampWorkshopWindow(g, 'left', A, bz, 22, 24, 6, true, -1, P, panesRaw);
  }
  stampHalfTimberPanel(fLeft, 34, 70, 74, 118, P);
  stampHalfTimberPanel(fLeft, 72, 108, 74, 118, P);
  stampHalfTimberPanel(fLeft, 110, 146, 74, 118, P);
  for (const bz of sideBays) {
    stampWorkshopWindow(g, 'left', A, bz, 88, 22, 7, true, -1, P, panesRaw);
  }
  stampWallLantern(g, A - 5, 58, 130, 1, 0, P);

  buildWaterwheelAndMillrace(g, P);

  // 6. Rear (North) Facade: Twin Towering Blast-Furnace Chimneys + Coal Yard Arch + Upper Windows
  g.clearBox(102, GRADE + 1, C - 4, 126, 52, C + 6);
  steppedPier(fRear, { center: 98, base: GRADE + 1, spring: 40, half: 3, stone: P.quoinLight, trim: P.cornice });
  steppedPier(fRear, { center: 130, base: GRADE + 1, spring: 40, half: 3, stone: P.quoinLight, trim: P.cornice });
  archRing(fRear, { center: MAIN_CX, spring: 40, radius: 12, thickness: 4, depth: 4, stone: P.quoinLight, joint: P.wallShadow, key: P.cornice });
  stampWallLantern(g, MAIN_CX, 58, C - 5, 0, 1, P);

  for (const bx of [50, 178]) {
    steppedPier(fRear, { center: bx - 12, base: GRADE + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    steppedPier(fRear, { center: bx + 12, base: GRADE + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    archRing(fRear, { center: bx, spring: 44, radius: 9, thickness: 3, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
    stampWorkshopWindow(g, 'rear', C, bx, 20, 24, 6, false, -1, P, panesRaw);
  }
  stampHalfTimberPanel(fRear, A + 6, 66, 74, 118, P);
  stampHalfTimberPanel(fRear, 86, 138, 74, 118, P);
  stampHalfTimberPanel(fRear, 158, B - 6, 74, 118, P);
  for (const wx of [50, 102, 126, 178]) {
    stampWorkshopWindow(g, 'rear', C, wx, 84, 24, 6, false, -1, P, panesRaw);
  }

  // 7. True 2-Story Walkable Interior
  g.box(111, GRADE + 1, 88, 117, GRADE + 9, 94, P.oak, MAT_TIMBER);
  g.box(111, GRADE + 4, 88, 117, GRADE + 5, 94, P.iron, MAT_IRON);
  g.box(109, GRADE + 10, 89, 119, GRADE + 14, 93, P.iron, MAT_IRON);
  g.box(107, GRADE + 13, 90, 121, GRADE + 14, 92, P.bronze, MAT_FORGED);

  // Interior waterwheel bevel-gear & bellows cam shaft on west wall (X=38..48, Z=78..102)
  g.box(38, 36, 82, 43, 56, 98, P.oakFlat, MAT_TIMBER);
  g.box(44, 42, 85, 47, 50, 95, P.bronze, MAT_FORGED);
  // Ground bellows anvil-block & fulcrum post supporting kinetic `smithy_trip_hammer`
  g.box(40, GRADE + 1, 62, 46, GRADE + 14, 74, P.oak, MAT_TIMBER);
  g.box(64, GRADE + 1, 63, 72, GRADE + 9, 73, P.quoinDark, MAT_STONE);
  g.box(65, GRADE + 10, 64, 71, GRADE + 12, 72, P.iron, MAT_IRON);

  // East wall tool & ingot storage bench (X=178..189, Z=46..78)
  g.box(178, GRADE + 1, 46, 189, GRADE + 13, 78, P.oak, MAT_TIMBER);
  g.box(177, GRADE + 14, 45, 190, GRADE + 15, 79, P.plankLight, MAT_TIMBER);

  // Second-Floor Ship-Oak Joist Slab (y = 68..71) with central forge-vent atrium & east stairwell cutout
  g.box(A + 6, 68, C + 6, B - 6, 70, D - 6, P.oakFlat, MAT_TIMBER);
  g.box(A + 6, 71, C + 6, B - 6, 71, D - 6, P.plank, MAT_TIMBER);
  g.clearBox(96, 68, 78, 132, 71, 110);
  for (let x = 95; x <= 133; x += 6) {
    g.box(x, FLOOR2_Y, 77, x, FLOOR2_Y + 13, 77, P.iron, MAT_IRON);
    g.box(x, FLOOR2_Y, 111, x, FLOOR2_Y + 13, 111, P.iron, MAT_IRON);
  }
  for (let z = 77; z <= 111; z += 6) {
    g.box(95, FLOOR2_Y, z, 95, FLOOR2_Y + 13, z, P.iron, MAT_IRON);
    g.box(133, FLOOR2_Y, z, 133, FLOOR2_Y + 13, z, P.iron, MAT_IRON);
  }
  g.box(95, FLOOR2_Y + 14, 77, 133, FLOOR2_Y + 15, 77, P.plankLight, MAT_TIMBER);
  g.box(95, FLOOR2_Y + 14, 111, 133, FLOOR2_Y + 15, 111, P.plankLight, MAT_TIMBER);
  g.box(95, FLOOR2_Y + 14, 77, 95, FLOOR2_Y + 15, 111, P.plankLight, MAT_TIMBER);
  g.box(133, FLOOR2_Y + 14, 77, 133, FLOOR2_Y + 15, 111, P.plankLight, MAT_TIMBER);

  // Carved East Ship-Oak L-Shaped Staircase (26.6 deg rise=2, run=4, 32 steps from GRADE=8 to FLOOR2_Y=72)
  // Flight 1 (16 steps North along East wall): x=172..189, z=137..74, y=8..40
  // Mid-Landing (NE corner): x=170..189, z=54..73, y=38..40
  // Flight 2 (16 steps West along North gallery): x=169..106, z=54..71, y=40..72
  g.clearBox(166, 68, 54, 189, 71, 137);
  g.clearBox(110, 68, 54, 169, 71, 73);
  for (let i = 0; i < 16; i += 1) {
    const sy = GRADE + (i + 1) * 2;
    const sz1 = 137 - i * 4;
    const sz0 = sz1 - 3;
    g.box(172, GRADE + 1, sz0, 189, sy, sz1, i % 2 === 0 ? P.oakFlat : P.plankFlat, MAT_TIMBER);
  }
  g.box(170, 38, 54, 189, 40, 73, P.plankFlat, MAT_TIMBER);
  g.box(170, GRADE + 1, 54, 173, 37, 57, P.oakFlat, MAT_TIMBER);
  g.box(186, GRADE + 1, 54, 189, 37, 57, P.oakFlat, MAT_TIMBER);
  for (let i = 0; i < 16; i += 1) {
    const sy = 40 + (i + 1) * 2;
    const sx1 = 169 - i * 4;
    const sx0 = sx1 - 3;
    g.box(sx0, Math.max(40, sy - 4), 54, sx1, Math.min(FLOOR2_Y - 1, sy), 73, i % 2 === 0 ? P.oakFlat : P.plankFlat, MAT_TIMBER);
  }
  // Keep stairwell headroom completely clear up to 2nd floor
  g.clearBox(171, 41, 54, 189, FLOOR2_Y + 26, 73);
  g.clearBox(108, 68, 54, 170, FLOOR2_Y + 26, 73);
  // Restore landing & top steps cleanly after headroom clear
  g.box(170, 38, 54, 189, 40, 73, P.plankFlat, MAT_TIMBER);
  for (let i = 0; i < 16; i += 1) {
    const sy = 40 + (i + 1) * 2;
    const sx1 = 169 - i * 4;
    const sx0 = sx1 - 3;
    g.box(sx0, Math.max(40, sy - 4), 54, sx1, Math.min(FLOOR2_Y - 1, sy), 73, i % 2 === 0 ? P.oakFlat : P.plankFlat, MAT_TIMBER);
  }

  // Second-Floor Half-Timber Partition
  g.box(104, FLOOR2_Y, 112, 107, PLATE - 2, D - 6, P.plaster, MAT_PLASTER);
  g.clearBox(103, FLOOR2_Y, 116, 108, FLOOR2_Y + 42, 138);
  g.box(103, FLOOR2_Y, 114, 108, FLOOR2_Y + 44, 115, P.oakFlat, MAT_TIMBER);
  g.box(103, FLOOR2_Y, 139, 108, FLOOR2_Y + 44, 140, P.oakFlat, MAT_TIMBER);
  g.box(103, FLOOR2_Y + 43, 114, 108, FLOOR2_Y + 45, 140, P.oakFlat, MAT_TIMBER);

  g.box(46, FLOOR2_Y, 54, 62, FLOOR2_Y + 11, 78, P.oak, MAT_TIMBER);
  g.box(45, FLOOR2_Y + 12, 53, 63, FLOOR2_Y + 13, 79, P.plankLight, MAT_TIMBER);
  g.box(144, FLOOR2_Y, 118, 162, FLOOR2_Y + 11, 136, P.oak, MAT_TIMBER);
  g.box(143, FLOOR2_Y + 12, 117, 163, FLOOR2_Y + 13, 137, P.plankLight, MAT_TIMBER);

  for (const [lx, ly, lz] of [[MAIN_CX, 58, 122], [74, 116, 94], [154, 116, 94]]) {
    g.box(lx, ly + 4, lz, lx, ly + 8, lz, P.iron, MAT_IRON);
    g.box(lx - 3, ly + 2, lz - 3, lx + 3, ly + 3, lz + 3, P.bronze, MAT_FORGED);
    g.box(lx - 2, ly, lz - 2, lx + 2, ly + 2, lz + 2, P.lanternGlow, MAT_LAMP);
  }

  // 8. Pitched Terracotta Gable Roof + Monitor Roof with Vented Ridge Louvers
  const rx0 = A - 6;
  const rx1 = B + 6;
  const rz0 = C - 6;
  const rz1 = D + 6;
  const gableRise = 26;

  for (let dy = 0; dy <= gableRise; dy += 1) {
    const insetZ = Math.round((dy / gableRise) * (MAIN_CZ - rz0 - 12));
    const z0 = rz0 + insetZ;
    const z1 = rz1 - insetZ;
    if (z0 >= z1) break;
    const y = PLATE + 1 + dy;
    g.box(rx0, y, z0, rx1, y + 1, z0 + 5, P.roof, MAT_TILE);
    g.box(rx0, y, z1 - 5, rx1, y + 1, z1, P.roof, MAT_TILE);
    const gz0 = Math.max(C, z0 + 3);
    const gz1 = Math.min(D, z1 - 3);
    if (gz0 < gz1) {
      g.box(A, y, gz0, A + 5, y, gz1, P.plaster, MAT_PLASTER);
      g.box(B - 5, y, gz0, B, y, gz1, P.plaster, MAT_PLASTER);
      g.box(rx0, y, z0, rx0 + 2, y + 1, z0 + 4, P.oakFlat, MAT_TIMBER);
      g.box(rx0, y, z1 - 4, rx0 + 2, y + 1, z1, P.oakFlat, MAT_TIMBER);
      g.box(rx1 - 2, y, z0, rx1, y + 1, z0 + 4, P.oakFlat, MAT_TIMBER);
      g.box(rx1 - 2, y, z1 - 4, rx1, y + 1, z1, P.oakFlat, MAT_TIMBER);
    }
    if (dy % 5 === 0 && gz0 + 4 < gz1 - 4) {
      for (const tx of [60, 88, 114, 140, 168]) {
        g.box(tx - 1, y, gz0 + 2, tx + 1, y + 1, gz0 + 5, P.oakFlat, MAT_TIMBER);
        g.box(tx - 1, y, gz1 - 5, tx + 1, y + 1, gz1 - 2, P.oakFlat, MAT_TIMBER);
      }
    }
  }
  for (const gx of [A - 1, B + 1]) {
    g.box(gx, PLATE + 1, MAIN_CZ - 2, gx, PLATE + gableRise - 2, MAIN_CZ + 2, P.oakFlat, MAT_TIMBER);
    g.box(gx, PLATE + 8, MAIN_CZ - 16, gx, PLATE + 10, MAIN_CZ + 16, P.oakFlat, MAT_TIMBER);
    g.box(gx, PLATE + 12, MAIN_CZ - 5, gx, PLATE + 18, MAIN_CZ + 5, P.iron, MAT_IRON);
  }

  // Front Roof Hoist Dormer above Anvil Porch
  g.box(96, PLATE + 1, 136, 132, 140, 154, P.plaster, MAT_PLASTER);
  g.clearBox(100, PLATE + 1, 134, 128, 138, 152);
  for (let dy = 0; dy <= 10; dy += 1) {
    const ix = Math.round(dy * 1.8);
    g.box(94 + ix, 140 + dy, 134, 134 - ix, 141 + dy, 156, P.roof, MAT_TILE);
  }
  g.clearBox(106, PLATE + 3, 150, 122, 138, 156);
  g.box(104, PLATE + 2, 153, 105, 139, 155, P.oakFlat, MAT_TIMBER);
  g.box(123, PLATE + 2, 153, 124, 139, 155, P.oakFlat, MAT_TIMBER);
  g.box(113, 138, 146, 115, 140, 163, P.oakFlat, MAT_TIMBER);
  g.box(113, 134, 160, 115, 137, 162, P.iron, MAT_IRON);
  g.box(114, 135, 161, 114, 136, 161, P.bronzeBright, MAT_BRASS);

  // Raised Terracotta Clerestory Monitor Roof with Vented Ridge Louvers
  const mx0 = 54;
  const mx1 = 174;
  const mz0 = 74;
  const mz1 = 106;
  g.box(mx0, 146, mz0, mx1, 148, mz1, P.oakFlat, MAT_TIMBER);
  g.clearBox(mx0 + 3, 144, mz0 + 3, mx1 - 3, 158, mz1 - 3);
  for (let x = mx0; x <= mx1; x += 12) {
    g.box(x, 149, mz0, x + 2, 156, mz0 + 2, P.oakFlat, MAT_TIMBER);
    g.box(x, 149, mz1 - 2, x + 2, 156, mz1, P.oakFlat, MAT_TIMBER);
  }
  for (let ly = 150; ly <= 155; ly += 2) {
    g.box(mx0 + 2, ly, mz0 + 1, mx1 - 2, ly, mz0 + 1, P.iron, MAT_IRON);
    g.box(mx0 + 2, ly, mz1 - 1, mx1 - 2, ly, mz1 - 1, P.iron, MAT_IRON);
  }
  // Monitor end walls with glazed clerestory slits (glass cleanly recessed 2 vox inside clear air!)
  for (const [mx, inDir] of [[mx0, 1], [mx1, -1]]) {
    g.box(mx, 149, mz0, mx, 156, mz1, P.oakFlat, MAT_TIMBER);
    g.clearBox(mx, 150, mz0 + 5, mx, 155, mz1 - 5);
    g.box(mx, 150, MAIN_CZ, mx, 155, MAIN_CZ, P.iron, MAT_IRON);
    panesRaw.push({
      gx: mx + inDir * 4,
      gy: 152.5,
      gz: MAIN_CZ,
      rotation: [0, Math.PI * 0.5, 0],
      size: [round4(18 * VOXEL_M), round4(4.5 * VOXEL_M)],
      tint: 0xa4c7c2,
    });
  }
  for (let dy = 0; dy <= 7; dy += 1) {
    const iz = dy * 2;
    g.box(mx0 - 3, 156 + dy, mz0 - 2 + iz, mx1 + 3, 157 + dy, mz1 + 2 - iz, dy % 2 === 0 ? P.roof : P.roofSub, MAT_TILE);
  }
  g.box(mx0 - 2, 164, MAIN_CZ - 1, mx1 + 2, 165, MAIN_CZ + 1, P.verdigris, MAT_TILE);
  for (const fx of [mx0 + 2, mx1 - 2]) {
    g.box(fx - 1, 166, MAIN_CZ - 1, fx + 1, 168, MAIN_CZ + 1, P.bronzeBright, MAT_BRASS);
    g.box(fx, 169, MAIN_CZ, fx, 171, MAIN_CZ, P.bronzeBright, MAT_BRASS);
  }

  // 9. Twin Towering Firebrick Blast-Furnace Chimneys
  stampBlastChimney(g, 76, 26, P);
  stampBlastChimney(g, 148, 26, P);

  // Measure tight occupied bounds strictly AFTER all carvings & relief additions
  const occ = measureOccupied(g);
  const mX = (vx) => round4((vx + 0.5 - occ.cx) * VOXEL_M);
  const mY = (vy) => round4((vy - occ.minY) * VOXEL_M);
  const mZ = (vz) => round4((vz + 0.5 - occ.cz) * VOXEL_M);

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([mX(p.gx), mY(p.gy), mZ(p.gz)]),
        rotation: Object.freeze([...p.rotation]),
        size: Object.freeze([...p.size]),
        tint: p.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((c) =>
      Object.freeze({
        position: Object.freeze([mX(c.gx), mY(c.gy), mZ(c.gz)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([...c.size]),
        tint: c.tint,
        pin: c.pin || 'top',
        amplitude: c.amplitude ?? 0.065,
        phase: c.phase ?? 0,
      })
    )
  );

  const wheelPivot = Object.freeze([mX(18), mY(WHEEL_CY), mZ(WHEEL_CZ)]);
  const hammerPivot = Object.freeze([mX(54), mY(GRADE + 16), mZ(68)]);
  const doorPivot = Object.freeze([mX(89), mY(GRADE + 29), mZ(D - 10.5)]);
  const signPivot = Object.freeze([mX(165), mY(53), mZ(173)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      id: 'smithy_waterwheel',
      node: 'smithy_waterwheel',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: wheelPivot,
      speed: 0.55,
    }),
    Object.freeze({
      id: 'smithy_trip_hammer',
      node: 'smithy_trip_hammer',
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: hammerPivot,
      amplitude: 0.35,
      speed: 1.6,
    }),
    Object.freeze({
      id: 'smithy_door_left',
      node: 'smithy_door_left',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: doorPivot,
      amplitude: 0.95,
      speed: 0.95,
    }),
    Object.freeze({
      id: 'smithy_guild_sign',
      node: 'smithy_guild_sign',
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: signPivot,
      amplitude: 0.14,
      speed: 1.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const finishOpts = { ...ctx, inspectGrid: undefined };
  const handle = finish(entryId, g, finishOpts, {
    facadePlan,
    interiorMeta,
    frontageSpec,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
    hydroRotors,
    groundOffsetY: 0,
  });

  const { wheelBuffers, hammerBuffers, doorBuffers, signBuffers } = buildSmithyKineticSubmeshes(P, finishOpts);
  const buildMeshChildren = (childName, buffers) => (buffers || []).map((b) => {
    const pos = b?.positions;
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    if (pos && pos.length >= 3) {
      for (let i = 0; i < pos.length; i += 3) {
        const x = pos[i], y = pos[i + 1], z = pos[i + 2];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
    const hasBounds = Number.isFinite(minX) && minX < maxX && minY < maxY && minZ < maxZ;
    return {
      name: b.name || b.materialKey || childName,
      type: 'Mesh',
      isObject3D: true,
      isMesh: true,
      materialKey: b.materialKey,
      geometry: {
        attributes: {
          position: { array: pos, count: pos ? pos.length / 3 : 0, itemSize: 3 },
        },
        ...(hasBounds ? {
          boundingBox: {
            min: { x: minX, y: minY, z: minZ },
            max: { x: maxX, y: maxY, z: maxZ },
            isEmpty: () => false,
          },
          computeBoundingBox() {},
        } : {}),
      },
    };
  });
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(
      { name: 'smithy_waterwheel', type: 'Group', position: [...wheelPivot], buffers: wheelBuffers, children: buildMeshChildren('smithy_waterwheel', wheelBuffers) },
      { name: 'smithy_trip_hammer', type: 'Group', position: [...hammerPivot], buffers: hammerBuffers, children: buildMeshChildren('smithy_trip_hammer', hammerBuffers) },
      { name: 'smithy_door_left', type: 'Group', position: [...doorPivot], buffers: doorBuffers, children: buildMeshChildren('smithy_door_left', doorBuffers) },
      { name: 'smithy_guild_sign', type: 'Group', position: [...signPivot], buffers: signBuffers, children: buildMeshChildren('smithy_guild_sign', signBuffers) },
    );
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  handle.kineticParts = runtimeKineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.hydroRotors = hydroRotors;
  handle.frontageSpec = frontageSpec;
  handle.moduleMeta = moduleMeta;
  handle.spec = spec;
  return handle;
}

// Pure-data dry closed-shell fluid vessels & hydro-rotor metadata (ZERO static water voxels!)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'millrace_canal_pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 8400,
    spillRimY: round4(11 * VOXEL_M),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'millrace_canal_pool_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: round4((18 - ORIGIN_X) * VOXEL_M), y: round4(11 * VOXEL_M), z: round4((90 - ORIGIN_Z) * VOXEL_M) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.62,
      }),
      Object.freeze({
        id: 'millrace_canal_pool_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: round4((18 - ORIGIN_X) * VOXEL_M), y: round4(12 * VOXEL_M), z: round4((28 - ORIGIN_Z) * VOXEL_M) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.2,
      }),
    ]),
  }),
  Object.freeze({
    id: 'quench_trough_pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 420,
    spillRimY: round4(18 * VOXEL_M),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'quench_trough_pool_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: round4((148 - ORIGIN_X) * VOXEL_M), y: round4(18 * VOXEL_M), z: round4((162.5 - ORIGIN_Z) * VOXEL_M) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'quench_trough_pool_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: round4((148 - ORIGIN_X) * VOXEL_M), y: round4(19 * VOXEL_M), z: round4((160.5 - ORIGIN_Z) * VOXEL_M) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'millrace_canal_pool_source',
    kind: 'channel_inlet',
    flowRateLs: 18,
    localPos: Object.freeze({ x: round4((18 - ORIGIN_X) * VOXEL_M), y: round4(83 * VOXEL_M), z: round4((86 - ORIGIN_Z) * VOXEL_M) }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.2,
  }),
]);

export const hydroRotors = Object.freeze([
  Object.freeze({
    id: 'waterwheel_master_smithy_hydro_rotor',
    pivot: Object.freeze({
      x: round4((18 + 0.5 - ORIGIN_X) * VOXEL_M),
      y: round4(WHEEL_CY * VOXEL_M),
      z: round4((WHEEL_CZ + 0.5 - ORIGIN_Z) * VOXEL_M),
    }),
    axis: Object.freeze({ x: 1, y: 0, z: 0 }),
    bladeRadiusM: round4(WHEEL_R_OUTER * VOXEL_M),
    bucketCount: 16,
  }),
]);

function makeSmithySocket(sid, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id: sid,
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: cx, y: cy, z: cz }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ex, y: ey, z: ez }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

const PRIMARY_SMITHY_SOCKETS = Object.freeze([
  makeSmithySocket('sock_smithy_door', 0.5, 0.5625, 5.4, 0.5, 0.5625, 4.1, 0.5, 0.5625, 5.6, 'smithy_door_left'),
  makeSmithySocket('sock_trip_hammer', -2.5, 0.5625, -1.0, -3.1, 0.5625, -1.4, -2.3, 0.5625, -0.8, 'smithy_trip_hammer'),
  makeSmithySocket('sock_master_anvil', 0.5, 0.5625, 0.9, 0.5, 0.5625, 0.1, 0.5, 0.5625, 1.2),
  makeSmithySocket('sock_ingot_rack', 4.1, 0.5625, -1.6, 4.6, 0.5625, -1.8, 3.9, 0.5625, -1.4),
  makeSmithySocket('sock_quench_trough', 2.6, 0.5625, 5.1, 2.6, 0.5625, 4.6, 2.6, 0.5625, 5.3),
  makeSmithySocket('sock_forge_hearth', -1.8, 0.5625, -2.9, -1.8, 0.5625, -3.6, -1.8, 0.5625, -2.7),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.25 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.35 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.25 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.3387, y: 0, z: -0.075 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.3387, y: 0, z: -0.825 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.3387, y: 0, z: -0.075 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3387, y: 0, z: -0.29 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3387, y: 0, z: -0.99 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3387, y: 0, z: -0.29 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_SMITHY_SOCKETS, ...LEGACY_V1_SOCKETS]);
export const furnishingMeta = Object.freeze({ storageProfile: Object.freeze({ slots: 32 }), interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_smithy_door', kind: 'door', socket: 'sock_smithy_door', node: 'smithy_door_left', at: Object.freeze([-1.0313, 2.3125, 3.1875]) }),
    Object.freeze({ id: 'port_trip_hammer', kind: 'control', socket: 'sock_trip_hammer', node: 'smithy_trip_hammer', at: Object.freeze([-3.2188, 1.5, -1.4063]) }),
    Object.freeze({ id: 'port_master_anvil', kind: 'counter', socket: 'sock_master_anvil', at: Object.freeze([0.5, 1.25, 0.0]) }),
    Object.freeze({ id: 'port_ingot_rack', kind: 'storage', socket: 'sock_ingot_rack', at: Object.freeze([4.8, 1.1, -1.8]), accepts: Object.freeze(['ingot', 'ore', 'weapon', 'armor']), slots: 20 }),
    Object.freeze({ id: 'port_quench_trough', kind: 'water', socket: 'sock_quench_trough', at: Object.freeze([2.625, 1.125, 4.4688]) }),
    Object.freeze({ id: 'port_forge_hearth', kind: 'light', socket: 'sock_forge_hearth', at: Object.freeze([-1.875, 1.0, -4.0625]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 5.35]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.3387, 0, -0.825]), domain: 'smithing' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.3387, 0, -0.99]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'smithy_waterwheel', node: 'smithy_waterwheel', mode: 'rotate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([-5.4688, 2.875, -0.0313]), speed: 0.55 }),
  Object.freeze({ id: 'smithy_trip_hammer', node: 'smithy_trip_hammer', mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([-3.2188, 1.5, -1.4063]), amplitude: 0.35, speed: 1.6 }),
  Object.freeze({ id: 'smithy_door_left', node: 'smithy_door_left', mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([-1.0313, 2.3125, 3.1875]), amplitude: 0.95, speed: 0.95 }),
  Object.freeze({ id: 'smithy_guild_sign', node: 'smithy_guild_sign', mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([3.7188, 3.3125, 5.1563]), amplitude: 0.14, speed: 1.1 }),
]);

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
      min: Object.freeze({ x: -6.375, y: 0, z: -5.5 }),
      max: Object.freeze({ x: 6.375, y: 0.1875, z: 5.5 }),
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
    tag: 'smithy_gable_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -6.375, y: 8.2, z: -5.5 }),
      max: Object.freeze({ x: 6.375, y: 11.125, z: 5.5 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.5625 }),
    Object.freeze({ floorId: 1, topY: 4.5 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'north_smithy_portal',
      kind: 'street',
      at: Object.freeze([-0.03125, 0.25, -5.40625]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: 'north_plinth_apron', kind: 'decorative', at: Object.freeze([-0.03125, 0.5, -4.71875]) }),
    Object.freeze({ id: 'west_millrace_channel', kind: 'decorative', at: Object.freeze([-5.53125, 0.25, 0.84375]) }),
    Object.freeze({ id: 'east_stair_landing', kind: 'decorative', at: Object.freeze([4.46875, 2.5625, -1.46875]) }),
    Object.freeze({ id: 'loft_west_bench_top', kind: 'decorative', at: Object.freeze([-3.21875, 5.375, -1.59375]) }),
    Object.freeze({ id: 'loft_south_bench_top', kind: 'decorative', at: Object.freeze([2.96875, 5.375, 2.21875]) }),
    Object.freeze({ id: 'loft_east_railing_niche', kind: 'decorative', at: Object.freeze([2.84375, 4.5, 0.09375]) }),
    Object.freeze({ id: 'attic_truss_deck', kind: 'decorative', at: Object.freeze([0.53125, 7.8125, -0.09375]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'smithy_plinth_masonry_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'perimeter_wall_seats',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-6.3125, 0.25, -3.9375]),
            Object.freeze([6.0625, 0.25, 5.0625]),
            Object.freeze([-5.9375, 0.25, -5.0625]),
          ]),
        }),
      ]),
    }),
  ]),
});

const _S2W6_FLOORS = Object.freeze([0.5625, 4.5]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.75, 11.1875, 11.0], options: ['plan_primary'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.0, 0.5625, 0.0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_f1', kind: 'stair', at: [0, 0, 0], yaw: 0, sizeM: [11.0, 5.5, 8.0], options: ['stair_f0_f1_flight'] },
  ],
  variants: [
    {
      id: 'stair_f0_f1_flight',
      kind: 'stair',
      widthM: 1.2,
      points: [
        [4.15625, 0.5625, 3.0],
        [4.15625, 2.5625, -1.46875],
        [0.21875, 4.5, -1.46875],
      ],
    },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'f0_forge_hall', floorId: 0, kind: 'workshop', x: 0.53125, z: 0.78125, hx: 4.55, hz: 4.45, floorY: 0.5625, ceiling: 3.8 },
        { roomId: 'f1_luthier_loft', floorId: 1, kind: 'workshop', x: 0.53125, z: -0.09375, hx: 4.55, hz: 3.25, floorY: 4.5, ceiling: 3.2 },
      ],
      connectors: [
        { id: 'stair_f0_f1', kind: 'stair', from: 'f0_forge_hall', to: 'f1_luthier_loft' },
      ],
      targets: [
        { id: 'target_f0_forge_hall', kind: 'room', at: [0.53125, 0.5625, 0.78125] },
        { id: 'target_f1_luthier_loft', kind: 'room', at: [0.21875, 4.5, -1.28125] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_forge_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.architecture = architecture;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    handle.hydroRotors = hydroRotors;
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
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  hydroRotors,
  build,
  buildVisual,
});
