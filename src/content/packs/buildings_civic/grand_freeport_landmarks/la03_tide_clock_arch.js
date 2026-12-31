/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_tide_clock_arch.js
 * Unified Single Gold Version (Batch L2-Arch #12) — Greyharbor Freeport Core Landmark:
 * `c9_fpt_bronze_tide_clock_arch` (青铜潮汐钟拱 / Bronze Tide-Clock Harbor Archway).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `iron`, `forged_metal`, `brass`,
 *   `foliage`, `emissive_lamp`).
 * - Fixes the legacy `stamp(..., 0)` pitch-black solid alcove plug bug so all 4 ground-floor
 *   arched harbor lantern alcoves open cleanly around their glowing bronze whale-oil lanterns.
 * - Fixes all `8/16` negative-normal occluded `glassPanes` -> `0/16` via post-carve
 *   `measureOccupied(g)` with `+0.5` centering and open-air glazing behind exterior bronze mullions.
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`tide_clock_hand_south`,
 *   `tide_clock_hand_north`, `harbor_tide_bell`) centered strictly on their local pivots.
 * - Full union of `la03` + `p4s2` `interactionSockets` (8) and `atomicSpec.ports` (8), with
 *   reconciled `furnishingMeta.storageProfile.slots = 36` (`24 + 12`) and 10-field pure-data
 *   `frontageSpec` exported across all 5 descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const id = 'c9_fpt_bronze_tide_clock_arch';
export const entryId = id;

const VOXEL_M = 1 / 16;
const DIM_X = 210;
const DIM_Y = 180;
const DIM_Z = 172;

const PLINTH_X0 = 4;
const PLINTH_X1 = 205;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 167;
const ORIGIN_X = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 105
const ORIGIN_Z = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 86

const GRADE = 8;
const FLOOR2_Y = 76;
const PLATE = 128;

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

const HAND_SOUTH_NODE = 'tide_clock_hand_south';
const HAND_NORTH_NODE = 'tide_clock_hand_north';
const TIDE_BELL_NODE = 'harbor_tide_bell';

const r4 = (n) => Math.round(n * 10000) / 10000;
function localPos(x, y, z) {
  return [r4((x - ORIGIN_X) * VOXEL_M), r4(y * VOXEL_M), r4((z - ORIGIN_Z) * VOXEL_M)];
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      // Translate face-local clear to real g.clearBox (never stamp solid black colorHex=0!)
      const ua = Math.min(u0, u1), ub = Math.max(u0, u1);
      const va = Math.min(v0, v1), vb = Math.max(v0, v1);
      const da = Math.min(d0, d1), db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

export const facadePlan = Object.freeze({
  a: 14,
  b: 196,
  c: 22,
  d: 150,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = r4((FLOOR2_Y - GRADE) * VOXEL_M);
const STORY2_M = r4((PLATE - FLOOR2_Y) * VOXEL_M);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: Object.freeze([0.5625, 4.8125]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  rooms: Object.freeze([
    Object.freeze({ id: 'central_harbor_archway_passage', name: 'Central Through-Archway Harbor Passage', floor: 0, boundsVoxels: Object.freeze({ x0: 78, y0: 6, z0: 22, x1: 132, y1: 67, z1: 150 }) }),
    Object.freeze({ id: 'west_customs_guard_hall', name: 'West Customs Guard and Stair Hall', floor: 0, boundsVoxels: Object.freeze({ x0: 20, y0: 9, z0: 28, x1: 72, y1: 71, z1: 144 }) }),
    Object.freeze({ id: 'east_harbormaster_customs_room', name: 'East Harbormaster Customs Inspection Room', floor: 0, boundsVoxels: Object.freeze({ x0: 138, y0: 9, z0: 28, x1: 190, y1: 71, z1: 144 }) }),
    Object.freeze({ id: 'clockwork_gear_gallery', name: 'Upper Clockwork Gear-Room Gallery', floor: 1, boundsVoxels: Object.freeze({ x0: 20, y0: 77, z0: 28, x1: 190, y1: 127, z1: 144 }) }),
  ]),
  stairs: Object.freeze([
    Object.freeze({ id: 'west_pier_clockwork_stair', fromFloor: 0, toFloor: 1, boundsVoxels: Object.freeze({ x0: 21, y0: 9, z0: 42, x1: 43, y1: 76, z1: 128 }), direction: '-z' }),
  ]),
  doors: Object.freeze([
    Object.freeze({ id: 'front_harbor_triumphal_arch', face: 'front', floor: 0, clearWidthMeters: r4(55 * VOXEL_M), clearHeightMeters: r4(62 * VOXEL_M), boundsVoxels: Object.freeze({ x0: 78, y0: 6, z0: 144, x1: 132, y1: 67, z1: 156 }) }),
    Object.freeze({ id: 'rear_harbor_triumphal_arch', face: 'rear', floor: 0, clearWidthMeters: r4(55 * VOXEL_M), clearHeightMeters: r4(62 * VOXEL_M), boundsVoxels: Object.freeze({ x0: 78, y0: 6, z0: 16, x1: 132, y1: 67, z1: 28 }) }),
    Object.freeze({ id: 'west_pier_customs_arch', face: 'interior', floor: 0, clearWidthMeters: r4(25 * VOXEL_M), clearHeightMeters: r4(42 * VOXEL_M), boundsVoxels: Object.freeze({ x0: 72, y0: 9, z0: 74, x1: 78, y1: 50, z1: 98 }) }),
    Object.freeze({ id: 'east_pier_customs_arch', face: 'interior', floor: 0, clearWidthMeters: r4(25 * VOXEL_M), clearHeightMeters: r4(42 * VOXEL_M), boundsVoxels: Object.freeze({ x0: 132, y0: 9, z0: 74, x1: 138, y1: 50, z1: 98 }) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.625,
  depthM: 10.25,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.875,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'harbor_triumphal_archway', planeCoordM: 5.125, normal: Object.freeze([0, 0, 1]), spanM: 12.625, flushFace: false, cornerType: 'quoined_clock_bastion' }),
    Object.freeze({ side: 'rear', kind: 'harbor_triumphal_archway', planeCoordM: -5.125, normal: Object.freeze([0, 0, -1]), spanM: 12.625, flushFace: false, cornerType: 'quoined_clock_bastion' }),
    Object.freeze({ side: 'left', kind: 'customs_arcade_flank', planeCoordM: -6.3125, normal: Object.freeze([-1, 0, 0]), spanM: 10.25, flushFace: false, cornerType: 'three_bay_customs_flank' }),
    Object.freeze({ side: 'right', kind: 'customs_arcade_flank', planeCoordM: 6.3125, normal: Object.freeze([1, 0, 0]), spanM: 10.25, flushFace: false, cornerType: 'three_bay_customs_flank' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'central_harbor_archway', at: Object.freeze([0, 0, 4.975]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(55 * VOXEL_M), clearHeightM: r4(62 * VOXEL_M), thresholdY: r4(6 * VOXEL_M) }),
    Object.freeze({ socketId: 'harbor_arch_beacon_socket', portId: 'harbor_arch_whale_oil_light', role: 'archway_approach_beacon', at: Object.freeze(localPos(105, GRADE, 150)), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(55 * VOXEL_M), clearHeightM: r4(62 * VOXEL_M), thresholdY: r4(6 * VOXEL_M) }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_bronze_tide_clock_arch', minX: -6.3125, maxX: 6.3125, minZ: -5.125, maxZ: 5.125, baseY: 0, topY: r4(GRADE * VOXEL_M), profile: 'harbor_quay_thoroughfare_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'quay_basalt_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: 'stone', yRangeM: Object.freeze([0, 0.5]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'arch_limestone_ashlar', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([0.5, 8.0]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_tide_clock_dial_south', kind: 'clock_dial', at: Object.freeze(localPos(105, 101, 154)), normal: Object.freeze([0, 0, 1]), clearanceM: 6.3125 }),
    Object.freeze({ id: 'fix_tide_clock_dial_north', kind: 'clock_dial', at: Object.freeze(localPos(105, 101, 18)), normal: Object.freeze([0, 0, -1]), clearanceM: 6.3125 }),
    Object.freeze({ id: 'fix_harbor_tide_bell', kind: 'bell_yoke', at: Object.freeze(localPos(105, 159, 86)), normal: Object.freeze([0, -1, 0]), clearanceM: 9.9375 }),
    Object.freeze({ id: 'fix_alcove_lantern_sw', kind: 'lantern', at: Object.freeze(localPos(46, 33, 150)), normal: Object.freeze([0, 0, 1]), clearanceM: 2.0625 }),
    Object.freeze({ id: 'fix_alcove_lantern_se', kind: 'lantern', at: Object.freeze(localPos(164, 33, 150)), normal: Object.freeze([0, 0, 1]), clearanceM: 2.0625 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '青铜潮汐钟拱',
  nameEn: 'Bronze Tide-Clock Harbor Archway',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  districtId: 'freeport_lighthouse_sky_pier',
  paletteKey: 'harbor_limestone_bronze',
  silhouetteType: 'clock_archway',
  stories: 2,
  footprintW: 12.6,
  footprintD: 10.2,
  wallHeightM: 7.8,
  doorClearWidthM: 3.0,
  doorClearHeightM: 3.6,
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

export const fluidContainers = Object.freeze([]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeBroadAshlar(hex, courseH = 7, blockW = 18) {
  const t0 = shiftHex(hex, -13);
  const t1 = shiftHex(hex, -4);
  const t2 = hex;
  const t3 = shiftHex(hex, 9);
  const mortar = shiftHex(hex, -22);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const blk = Math.floor((x + z + (cy & 1) * Math.floor(blockW * 0.5)) / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function makePainters() {
  const pal = FREEPORT_DISTRICT_PALETTES.harbor_limestone_bronze;
  return {
    pal,
    plinthDark: makeBroadAshlar(pal.foundationA, 6, 16),
    plinthMid: makeBroadAshlar(pal.foundationB, 6, 16),
    plinthTrim: pal.foundationTrim,
    mossA: pal.tideMossA,
    mossB: pal.tideMossB,
    wall: makeBroadAshlar(pal.wallPrimary, 7, 18),
    wallMid: makeBroadAshlar(pal.wallSecondary, 7, 18),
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
    plankLight: pal.timberLight,
    shutter: pal.shutterHex,
    roof: paint('tile', pal.roofPrimary),
    roofSub: pal.roofSecondary,
    roofLight: pal.roofLight,
    roofDark: pal.roofDark,
    ridge: pal.roofRidge,
    iron: pal.metalDark,
    bronze: paint('metal', pal.bronzeMid),
    bronzeSolid: pal.bronzeMid,
    gilt: pal.bronzeBright,
    verdigris: paint('tile', pal.verdigrisHex),
    verdigrisLight: shiftHex(pal.verdigrisHex, 16),
    verdigrisSolid: pal.verdigrisHex,
    awningTeal: pal.awningA,
    awningIvory: pal.awningB,
    bannerRed: pal.bannerAccent,
    glow: pal.windowGlow,
    lamp: pal.lanternCore,
  };
}

function stampRusticatedCourse(stamp, u0, u1, y0, y1, P) {
  for (let y = y0; y <= y1; y += 7) {
    const top = Math.min(y1, y + 5);
    const col = Math.floor((y - y0) / 7) % 2 === 0 ? P.wall : P.wallMid;
    stamp(u0, y + 1, 1, u1, top, 2, col, MAT_ASHLAR);
  }
}

function stampQuoins(g, cx, cz, sx, sz, y0, y1, P) {
  for (let y = y0; y <= y1; y += 6) {
    const idx = Math.floor((y - y0) / 6);
    const longX = idx % 2 === 0;
    const lenX = longX ? 9 : 5;
    const lenZ = longX ? 5 : 9;
    const xA = sx < 0 ? cx - 2 : cx - lenX + 1;
    const xB = sx < 0 ? cx + lenX - 1 : cx + 2;
    const zA = sz < 0 ? cz - 2 : cz - lenZ + 1;
    const zB = sz < 0 ? cz + lenZ - 1 : cz + 2;
    const col = idx % 2 === 0 ? P.quoinLight : P.quoinDark;
    g.box(xA, y, zA, xB, Math.min(y1, y + 4), zB, col, MAT_ASHLAR);
  }
}

function stampGlazedWindow(g, face, plane, uCenter, yBase, height, halfW, isSide, sign, P, panesRaw) {
  const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
  if (isSide) {
    const x0 = Math.min(plane - sign * 6, plane + sign * 2);
    const x1 = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(x0, yBase, uCenter - halfW, x1, yBase + height, uCenter + halfW);
  } else {
    const z0 = Math.min(plane - sign * 6, plane + sign * 2);
    const z1 = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(uCenter - halfW, yBase, z0, uCenter + halfW, yBase + height, z1);
  }

  // Molded stone sill and twin bracket corbels
  stamp(uCenter - halfW - 3, yBase - 3, -2, uCenter + halfW + 3, yBase - 1, 4, P.cornice, MAT_ASHLAR);
  for (const du of [-halfW - 1, halfW + 1]) {
    stamp(uCenter + du - 1, yBase - 6, 1, uCenter + du + 1, yBase - 4, 3, P.quoinLight, MAT_ASHLAR);
  }

  // Jambs, stepped hood lintel, and bronze keystone
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfW + 1), yBase, -3, uCenter + s * (halfW + 2), yBase + height + 1, 3, P.pilaster, MAT_ASHLAR);
  }
  stamp(uCenter - halfW - 3, yBase + height + 1, -2, uCenter + halfW + 3, yBase + height + 3, 4, P.cornice, MAT_ASHLAR);
  stamp(uCenter - halfW - 1, yBase + height + 4, 0, uCenter + halfW + 1, yBase + height + 5, 3, P.quoinLight, MAT_ASHLAR);
  stamp(uCenter - 2, yBase + height + 1, 2, uCenter + 2, yBase + height + 5, 5, P.bronzeSolid, MAT_BRASS);

  // Exterior bronze mullions strictly at d = -1..0 so d = -3.5 interior air is 100% unobstructed on all 4 faces!
  for (let du = -halfW + 3; du <= halfW - 3; du += 4) {
    stamp(uCenter + du, yBase, -1, uCenter + du, yBase + height, 0, P.bronzeSolid, MAT_FORGED);
  }
  for (const dy of [Math.floor(height * 0.35), Math.floor(height * 0.7)]) {
    stamp(uCenter - halfW, yBase + dy, -1, uCenter + halfW, yBase + dy, 0, P.gilt, MAT_BRASS);
  }

  const wM = r4((halfW * 2 - 1) * VOXEL_M);
  const hM = r4((height - 1) * VOXEL_M);
  const yMid = yBase + height * 0.5;
  if (isSide) {
    panesRaw.push({
      gx: plane - sign * 3.5,
      gy: yMid,
      gz: uCenter,
      rotation: [0, Math.PI * 0.5, 0],
      size: [wM, hM],
      tint: 0x7daeb8,
    });
  } else {
    panesRaw.push({
      gx: uCenter,
      gy: yMid,
      gz: plane - sign * 3.5,
      rotation: [0, 0, 0],
      size: [wM, hM],
      tint: 0x7daeb8,
    });
  }
}

function stampLanternAlcove(g, face, plane, uCenter, yBase, P) {
  const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
  const halfW = 7;
  const height = 28;
  // Cleanly CARVE arched recessed stone niche (`col === 0` routes to g.clearBox — zero black voxel plug!)
  for (let du = -halfW; du <= halfW; du += 1) {
    const archTop = yBase + height - 6 + Math.round(Math.sqrt(Math.max(0, halfW * halfW - du * du)));
    stamp(uCenter + du, yBase, -3, uCenter + du, archTop, 2, 0);
  }
  // Niche backplate in dressed dark limestone shadow
  stamp(uCenter - halfW, yBase, -4, uCenter + halfW, yBase + height, -4, P.wallShadow, MAT_STONE);
  // Projecting stone sill and corbel apron
  stamp(uCenter - halfW - 3, yBase - 3, -2, uCenter + halfW + 3, yBase - 1, 4, P.cornice, MAT_ASHLAR);
  stamp(uCenter - halfW - 1, yBase - 6, 1, uCenter + halfW + 1, yBase - 4, 3, P.quoinDark, MAT_STONE);
  // Fluted side piers and molded arch hood
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfW + 1), yBase, -2, uCenter + s * (halfW + 3), yBase + height - 4, 3, P.pilaster, MAT_ASHLAR);
  }
  archRing(stamp, {
    center: uCenter,
    spring: yBase + height - 6,
    radius: halfW + 1,
    thickness: 3,
    depth: 3,
    stone: P.cornice,
    joint: P.quoinDark,
    key: P.gilt,
  });

  // Suspended windproof bronze whale-oil harbor lantern cleanly visible inside the open alcove!
  stamp(uCenter, yBase + 19, -2, uCenter, yBase + height - 1, -1, P.iron, MAT_IRON);
  stamp(uCenter - 4, yBase + 17, -3, uCenter + 4, yBase + 19, 1, P.bronzeSolid, MAT_FORGED);
  stamp(uCenter - 3, yBase + 20, -2, uCenter + 3, yBase + 21, 0, P.verdigrisSolid, MAT_TILE);
  stamp(uCenter - 3, yBase + 7, -2, uCenter + 3, yBase + 16, 0, P.lamp, MAT_LAMP);
  for (const s of [-3, 3]) {
    stamp(uCenter + s, yBase + 7, -3, uCenter + s, yBase + 16, 1, P.iron, MAT_FORGED);
  }
  stamp(uCenter - 4, yBase + 5, -3, uCenter + 4, yBase + 6, 1, P.bronzeSolid, MAT_FORGED);
  stamp(uCenter - 2, yBase + 3, -2, uCenter + 2, yBase + 4, 0, P.gilt, MAT_BRASS);
}

function stampWallLantern(g, face, plane, uCenter, yBase, P) {
  const stamp = typedWallFrame(g, face, plane, MAT_FORGED);
  stamp(uCenter - 1, yBase + 8, 1, uCenter + 1, yBase + 10, 6, P.iron, MAT_IRON);
  stamp(uCenter, yBase + 5, 1, uCenter, yBase + 7, 4, P.iron, MAT_IRON);
  stamp(uCenter - 3, yBase + 7, 4, uCenter + 3, yBase + 8, 8, P.bronzeSolid, MAT_BRASS);
  stamp(uCenter - 2, yBase + 2, 5, uCenter + 2, yBase + 6, 7, P.lamp, MAT_LAMP);
  stamp(uCenter - 3, yBase, 4, uCenter + 3, yBase + 1, 8, P.iron, MAT_FORGED);
}

function stampTideClockDial(g, face, plane, uCenter, yCenter, P) {
  const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
  const outerR = 21;
  const bezelR = 19;
  const dialR = 16;

  // Sculpted square-to-round stone clock surround frame with verdigris spandrels
  stamp(uCenter - outerR - 3, yCenter - outerR - 2, 0, uCenter + outerR + 3, yCenter + outerR + 2, 2, P.pilaster, MAT_ASHLAR);
  stamp(uCenter - outerR - 4, yCenter - outerR - 4, 0, uCenter + outerR + 4, yCenter - outerR - 2, 4, P.cornice, MAT_ASHLAR);
  stamp(uCenter - outerR - 4, yCenter + outerR + 2, 0, uCenter + outerR + 4, yCenter + outerR + 4, 5, P.cornice, MAT_ASHLAR);

  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      stamp(uCenter + sx * 17 - 2, yCenter + sy * 17 - 2, 2, uCenter + sx * 17 + 2, yCenter + sy * 17 + 2, 4, P.verdigrisSolid, MAT_TILE);
      stamp(uCenter + sx * 17 - 1, yCenter + sy * 17 - 1, 4, uCenter + sx * 17 + 1, yCenter + sy * 17 + 1, 5, P.gilt, MAT_BRASS);
    }
  }

  for (let dy = -outerR; dy <= outerR; dy += 1) {
    for (let du = -outerR; du <= outerR; du += 1) {
      const r = Math.hypot(du, dy);
      if (r > outerR) continue;
      const angle = Math.atan2(dy, du);
      if (r >= bezelR - 0.5) {
        const tooth = Math.cos(angle * 16) > 0.25;
        stamp(uCenter + du, yCenter + dy, 1, uCenter + du, yCenter + dy, tooth ? 5 : 3, tooth ? P.gilt : P.bronze, tooth ? MAT_BRASS : MAT_FORGED);
      } else if (r >= dialR) {
        const hourBoss = Math.cos(angle * 12) > 0.72;
        stamp(uCenter + du, yCenter + dy, 0, uCenter + du, yCenter + dy, hourBoss ? 4 : 2, hourBoss ? P.gilt : P.verdigrisSolid, hourBoss ? MAT_BRASS : MAT_TILE);
      } else {
        stamp(uCenter + du, yCenter + dy, -2, uCenter + du, yCenter + dy, 0, P.roofDark, MAT_STONE);
        if (Math.abs(r - 10.5) < 1.0) {
          stamp(uCenter + du, yCenter + dy, 0, uCenter + du, yCenter + dy, 1, P.bronzeSolid, MAT_FORGED);
        } else if (Math.abs(r - 6.0) < 0.85 && dy > 0) {
          stamp(uCenter + du, yCenter + dy, 0, uCenter + du, yCenter + dy, 1, P.glow, MAT_LAMP);
        }
      }
    }
  }

  // Cardinal tide-stage glowing markers (High, Ebb, Low, Flood)
  for (const [du, dy] of [[0, 14], [14, 0], [0, -14], [-14, 0]]) {
    stamp(uCenter + du - 1, yCenter + dy - 1, 1, uCenter + du + 1, yCenter + dy + 1, 2, P.lamp, MAT_LAMP);
  }
  // Fixed secondary ebb-index hand (10 o'clock) + central hub collar; live rotating main pointer is a kinetic child mesh!
  for (let i = 0; i <= 10; i += 1) {
    const mx = Math.round(-i * 0.75);
    const my = Math.round(i * 0.65);
    stamp(uCenter + mx, yCenter + my, 1, uCenter + mx + 1, yCenter + my + 1, 2, P.bronzeSolid, MAT_FORGED);
  }
  stamp(uCenter - 2, yCenter - 2, 1, uCenter + 2, yCenter + 2, 3, P.gilt, MAT_BRASS);
}

function stampInteriorGear(g, gx, gy, gz, radius, halfThick, P) {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > radius) continue;
      const angle = Math.atan2(dy, dx);
      const isRim = r >= radius - 3;
      const isTooth = r >= radius - 1.5 && Math.cos(angle * 12) < 0;
      if (isTooth) continue;
      const isHub = r <= 3.5;
      const isSpoke = !isRim && !isHub && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
      if (isRim || isHub || isSpoke) {
        g.box(gx + dx, gy + dy, gz - halfThick, gx + dx, gy + dy, gz + halfThick, isHub ? P.gilt : P.bronzeSolid, isHub ? MAT_BRASS : MAT_FORGED);
      }
    }
  }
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

function shiftBuffersToPivot(buffers, dx, dy, dz) {
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
  return buffers;
}

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffersToPivot(bufs, (occ.cx - pivotVox[0]) * VOXEL_M, (occ.minY - pivotVox[1]) * VOXEL_M, (occ.cz - pivotVox[2]) * VOXEL_M);
  return {
    name: childName,
    type: 'Group',
    position: [...worldPos],
    buffers: bufs,
    children: [],
  };
}

function buildTideClockKineticSubmeshes(P, southPos, northPos, bellPos, finishOpts) {
  const buildHandGrid = () => {
    const hg = grid(8, 22, 2, VOXEL_M);
    hg.box(1, 3, 0, 6, 7, 1, P.gilt, MAT_BRASS);
    hg.box(3, 0, 0, 4, 2, 1, P.bronzeSolid, MAT_FORGED);
    hg.box(3, 8, 0, 4, 19, 1, P.gilt, MAT_BRASS);
    hg.box(1, 16, 0, 6, 17, 1, P.gilt, MAT_BRASS);
    hg.box(2, 18, 0, 5, 19, 1, P.bronzeSolid, MAT_FORGED);
    hg.box(3, 20, 0, 4, 21, 1, P.gilt, MAT_BRASS);
    return hg;
  };
  const handSouth = buildCompactKineticChild(HAND_SOUTH_NODE, buildHandGrid(), [4, 5, 1], southPos, finishOpts);
  const handNorth = buildCompactKineticChild(HAND_NORTH_NODE, buildHandGrid(), [4, 5, 1], northPos, finishOpts);

  // Monumental bronze harbor tide bell suspended inside rooftop belfry (pivot at top yoke y=16)
  const bg = grid(16, 17, 16, VOXEL_M);
  bg.box(6, 13, 6, 9, 16, 9, P.iron, MAT_IRON);
  bg.box(4, 10, 4, 11, 13, 11, P.bronzeSolid, MAT_FORGED);
  bg.box(2, 5, 2, 13, 10, 13, P.bronzeSolid, MAT_FORGED);
  bg.box(1, 2, 1, 14, 5, 14, P.gilt, MAT_BRASS);
  bg.clearBox(4, 2, 4, 11, 8, 11);
  bg.box(7, 0, 7, 8, 8, 8, P.iron, MAT_IRON);
  const tideBell = buildCompactKineticChild(TIDE_BELL_NODE, bg, [8, 16, 8], bellPos, finishOpts);

  return [handSouth, handNorth, tideBell];
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_M);
  const P = makePainters();
  const panesRaw = [];
  const clothRaw = [];

  const { a, b, c, d, grade, plate } = facadePlan;
  const cx = Math.round((a + b) * 0.5); // 105
  const cz = Math.round((c + d) * 0.5); // 86

  const archX0 = 78;
  const archX1 = 132;
  const archSpringY = 40;
  const archRadius = 27;

  // 1. Grounded Quay Plinth & Harbor Thoroughfare Deck (y = 0..grade)
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, 3, PLINTH_Z1, P.plinthDark, MAT_STONE);
  g.box(PLINTH_X0 + 2, 4, PLINTH_Z0 + 2, PLINTH_X1 - 2, 5, PLINTH_Z1 - 2, P.plinthMid, MAT_STONE);
  g.box(a - 5, 6, c - 5, archX0, grade, d + 5, P.plinthTrim, MAT_ASHLAR);
  g.box(archX1, 6, c - 5, b + 5, grade, d + 5, P.plinthTrim, MAT_ASHLAR);

  for (let z = PLINTH_Z0 + 2; z <= PLINTH_Z1 - 2; z += 6) {
    g.box(archX0 + 1, 5, z, archX1 - 1, 5, Math.min(PLINTH_Z1 - 2, z + 4), z % 12 === 0 ? P.wallMid : P.plinthTrim, MAT_ASHLAR);
  }
  for (const gx of [86, 124]) {
    g.box(gx - 1, 5, c - 4, gx + 1, 5, d + 4, P.iron, MAT_IRON);
  }
  for (const bz of [PLINTH_Z0 + 6, PLINTH_Z1 - 6]) {
    for (const bx of [archX0 - 4, archX1 + 4]) {
      g.box(bx - 2, 6, bz - 2, bx + 2, 13, bz + 2, P.iron, MAT_IRON);
      g.box(bx - 3, 14, bz - 3, bx + 3, 15, bz + 3, P.bronzeSolid, MAT_BRASS);
    }
  }
  for (let x = PLINTH_X0; x <= PLINTH_X1; x += 13) {
    g.box(x, 0, PLINTH_Z0, Math.min(PLINTH_X1, x + 5), 2, PLINTH_Z0 + 1, x % 26 === 0 ? P.mossA : P.mossB, MAT_FOLIAGE);
    g.box(x, 0, PLINTH_Z1 - 1, Math.min(PLINTH_X1, x + 5), 2, PLINTH_Z1, x % 26 === 0 ? P.mossB : P.mossA, MAT_FOLIAGE);
  }
  for (let z = PLINTH_Z0; z <= PLINTH_Z1; z += 13) {
    g.box(PLINTH_X0, 0, z, PLINTH_X0 + 1, 2, Math.min(PLINTH_Z1, z + 5), P.mossA, MAT_FOLIAGE);
    g.box(PLINTH_X1 - 1, 0, z, PLINTH_X1, 2, Math.min(PLINTH_Z1, z + 5), P.mossB, MAT_FOLIAGE);
  }

  // 2. Main Limestone Ashlar Masonry Shell (y = grade+1..plate)
  g.box(a, grade + 1, c, archX0, plate, d, P.wall, MAT_ASHLAR);
  g.box(archX1, grade + 1, c, b, plate, d, P.wall, MAT_ASHLAR);
  g.box(archX0, archSpringY, c, archX1, plate, d, P.wall, MAT_ASHLAR);

  // Carve true vaulted central through-archway
  g.clearBox(archX0 + 1, 6, c - 1, archX1 - 1, archSpringY, d + 1);
  for (let dx = -archRadius + 1; dx <= archRadius - 1; dx += 1) {
    const topY = archSpringY + Math.floor(Math.sqrt(archRadius * archRadius - dx * dx));
    g.clearBox(cx + dx, archSpringY, c - 1, cx + dx, topY, d + 1);
  }

  // Coffered stone & bronze transverse arch ribs inside through-archway barrel vault
  for (const rz of [c + 6, c + 34, cz, d - 34, d - 6]) {
    for (let dx = -archRadius; dx <= archRadius; dx += 1) {
      const yInner = archSpringY + Math.floor(Math.sqrt(archRadius * archRadius - dx * dx));
      g.box(cx + dx, yInner - 1, rz - 2, cx + dx, yInner + 1, rz + 2, P.cornice, MAT_ASHLAR);
    }
    if (rz !== cz) {
      g.box(archX0, 6, rz - 2, archX0 + 2, archSpringY, rz + 2, P.pilaster, MAT_ASHLAR);
      g.box(archX1 - 2, 6, rz - 2, archX1, archSpringY, rz + 2, P.pilaster, MAT_ASHLAR);
    }
    g.box(archX0, archSpringY - 2, rz - 3, archX0 + 3, archSpringY, rz + 3, P.bronzeSolid, MAT_FORGED);
    g.box(archX1 - 3, archSpringY - 2, rz - 3, archX1, archSpringY, rz + 3, P.bronzeSolid, MAT_FORGED);
  }
  for (const lz of [c + 34, cz, d - 34]) {
    g.box(cx, 62, lz, cx, 67, lz, P.iron, MAT_IRON);
    g.box(cx - 3, 60, lz - 3, cx + 3, 61, lz + 3, P.bronzeSolid, MAT_BRASS);
    g.box(cx - 2, 55, lz - 2, cx + 2, 59, lz + 2, P.lamp, MAT_LAMP);
    g.box(cx - 3, 54, lz - 3, cx + 3, 54, lz + 3, P.iron, MAT_FORGED);
  }

  // Carve true 2-story walkable interiors
  g.clearBox(a + 6, grade + 1, c + 6, archX0 - 6, FLOOR2_Y - 5, d - 6);
  g.clearBox(archX1 + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 5, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  g.box(a + 6, grade, c + 6, archX0 - 6, grade, d - 6, P.plinthTrim, MAT_ASHLAR);
  g.box(archX1 + 6, grade, c + 6, b - 6, grade, d - 6, P.plinthTrim, MAT_ASHLAR);

  g.box(a + 6, FLOOR2_Y - 1, c + 6, b - 6, FLOOR2_Y, d - 6, P.plank, MAT_TIMBER);
  for (let z = c + 10; z <= d - 10; z += 12) {
    g.box(a + 6, FLOOR2_Y - 4, z - 1, archX0 - 6, FLOOR2_Y - 2, z + 1, P.oakFlat, MAT_TIMBER);
    g.box(archX1 + 6, FLOOR2_Y - 4, z - 1, b - 6, FLOOR2_Y - 2, z + 1, P.oakFlat, MAT_TIMBER);
  }
  g.clearBox(20, FLOOR2_Y - 5, 28, 37, FLOOR2_Y + 1, 108);
  g.clearBox(38, FLOOR2_Y - 5, 28, 89, FLOOR2_Y + 1, 45);
  g.clearBox(173, FLOOR2_Y - 5, 28, 190, FLOOR2_Y + 1, 108);
  g.clearBox(121, FLOOR2_Y - 5, 28, 172, FLOOR2_Y + 1, 45);

  for (const dxDoor of [archX0 - 6, archX1]) {
    g.clearBox(dxDoor, grade + 1, cz - 12, dxDoor + 6, 42, cz + 12);
    for (let dz = -12; dz <= 12; dz += 1) {
      const topY = 42 + Math.floor(Math.sqrt(144 - dz * dz) * 0.72);
      g.clearBox(dxDoor, 42, cz + dz, dxDoor + 6, topY, cz + dz);
    }
    g.box(dxDoor, grade, cz - 12, dxDoor + 6, grade, cz + 12, P.bronzeSolid, MAT_FORGED);
    g.box(dxDoor, grade + 1, cz - 13, dxDoor + 6, 44, cz - 13, P.oakFlat, MAT_TIMBER);
    g.box(dxDoor, grade + 1, cz + 13, dxDoor + 6, 44, cz + 13, P.oakFlat, MAT_TIMBER);
  }

  // 3. Wrap-Around Stone Architecture: Quoins, Belt Course, and Heavy Dentil Cornice
  for (const [qx, sx] of [[a, -1], [b, 1]]) {
    for (const [qz, sz] of [[c, -1], [d, 1]]) {
      stampQuoins(g, qx, qz, sx, sz, grade + 1, plate - 4, P);
    }
  }

  g.box(a - 3, 72, c - 3, b + 3, 73, d + 3, P.quoinLight, MAT_ASHLAR);
  g.box(a - 4, 74, c - 4, b + 4, 76, d + 4, P.cornice, MAT_ASHLAR);
  g.box(a - 3, 77, c - 3, b + 3, 77, d + 3, P.bronzeSolid, MAT_BRASS);
  g.clearBox(a + 6, 72, c + 6, b - 6, 77, d - 6);
  g.box(a + 6, 75, c + 6, b - 6, 76, d - 6, P.plank, MAT_TIMBER);
  g.clearBox(20, 72, 28, 37, 77, 108);
  g.clearBox(38, 72, 28, 89, 77, 45);
  g.clearBox(173, 72, 28, 190, 77, 108);
  g.clearBox(121, 72, 28, 172, 77, 45);

  g.box(a - 3, 123, c - 3, b + 3, 124, d + 3, P.quoinLight, MAT_ASHLAR);
  g.box(a - 5, 125, c - 5, b + 5, 127, d + 5, P.cornice, MAT_ASHLAR);
  g.box(a - 6, 128, c - 6, b + 6, 128, d + 6, P.cornice, MAT_ASHLAR);
  g.clearBox(a + 6, 123, c + 6, b - 6, 127, d - 6);
  for (let x = a - 2; x <= b + 2; x += 6) {
    g.box(x, 121, d + 1, x + 2, 124, d + 4, P.cornice, MAT_ASHLAR);
    g.box(x, 121, c - 4, x + 2, 124, c - 1, P.cornice, MAT_ASHLAR);
  }
  for (let z = c - 2; z <= d + 2; z += 6) {
    g.box(a - 4, 121, z, a - 1, 124, z + 2, P.cornice, MAT_ASHLAR);
    g.box(b + 1, 121, z, b + 4, 124, z + 2, P.cornice, MAT_ASHLAR);
  }

  // 4. Front (z = d) and Rear (z = c) Monumental Clock-Archway Facades
  for (const [face, plane, sign] of [['front', d, 1], ['rear', c, -1]]) {
    const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);

    stampRusticatedCourse(stamp, a + 4, archX0 - 4, grade + 2, 70, P);
    stampRusticatedCourse(stamp, archX1 + 4, b - 4, grade + 2, 70, P);
    stampRusticatedCourse(stamp, a + 4, 78, 79, 120, P);
    stampRusticatedCourse(stamp, 132, b - 4, 79, 120, P);

    for (const px of [archX0 - 3, archX1 + 3]) {
      steppedPier(stamp, { center: px, base: grade, spring: archSpringY, half: 4, stone: P.pilaster, trim: P.cornice });
      steppedPier(stamp, { center: px, base: 77, spring: 122, half: 4, stone: P.pilaster, trim: P.cornice });
    }
    for (const px of [a + 8, b - 8]) {
      steppedPier(stamp, { center: px, base: grade, spring: 71, half: 3, stone: P.pilaster, trim: P.cornice });
      steppedPier(stamp, { center: px, base: 77, spring: 122, half: 3, stone: P.pilaster, trim: P.cornice });
    }

    archRing(stamp, { center: cx, spring: archSpringY, radius: archRadius, thickness: 6, depth: 5, stone: P.cornice, joint: P.quoinDark, key: P.gilt });

    for (const sx of [-1, 1]) {
      const mx = cx + sx * 24;
      stamp(mx - 4, 58, 1, mx + 4, 66, 2, P.verdigrisSolid, MAT_TILE);
      stamp(mx - 2, 60, 2, mx + 2, 64, 4, P.gilt, MAT_BRASS);
    }

    // Open recessed whale-oil lantern alcoves (zero pitch-black solid plugs!)
    stampLanternAlcove(g, face, plane, 46, 22, P);
    stampLanternAlcove(g, face, plane, 164, 22, P);

    // Glazed 2nd-floor clock-chamber windows
    stampGlazedWindow(g, face, plane, 46, 86, 26, 9, false, sign, P, panesRaw);
    stampGlazedWindow(g, face, plane, 164, 86, 26, 9, false, sign, P, panesRaw);

    // Giant recessed bronze geared tidal clock dial (live rotating pointer is a kinetic child!)
    stampTideClockDial(g, face, plane, cx, 101, P);

    // Nautical banners hung from bronze crossbars at exact topY = 114 (maxGap === 0)
    const bannerXs = [28, 64, 146, 182];
    const bannerTints = [P.pal.awningA, P.bannerRed, P.bannerRed, P.pal.awningA];
    for (let i = 0; i < bannerXs.length; i += 1) {
      const bx = bannerXs[i];
      stamp(bx - 5, 113, 1, bx + 5, 115, 6, P.gilt, MAT_BRASS);
      stamp(bx - 6, 113, 5, bx - 6, 115, 6, P.bronzeSolid, MAT_FORGED);
      stamp(bx + 6, 113, 5, bx + 6, 115, 6, P.bronzeSolid, MAT_FORGED);
      clothRaw.push({
        gx: bx,
        gy: 96.5,
        gz: plane + sign * 5.5,
        rotation: [0, sign > 0 ? 0 : Math.PI, 0],
        size: [0.62, 2.2],
        tint: bannerTints[i],
        pin: 'top',
        amplitude: 0.06,
        phase: i * 0.85 + (sign > 0 ? 0 : 1.4),
      });
    }
  }

  // 5. Left (x = a) and Right (x = b) Side Facades: 3-Bay Customs Arcade & Clock Windows
  const sideBays = [46, cz, 126];
  const sidePiers = [c + 6, 66, 106, d - 6];
  for (const [face, plane, sign] of [['left', a, -1], ['right', b, 1]]) {
    const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
    stampRusticatedCourse(stamp, c + 4, d - 4, grade + 2, 70, P);
    stampRusticatedCourse(stamp, c + 4, d - 4, 79, 120, P);

    for (const pz of sidePiers) {
      steppedPier(stamp, { center: pz, base: grade, spring: 71, half: 3, stone: P.pilaster, trim: P.cornice });
      steppedPier(stamp, { center: pz, base: 77, spring: 122, half: 3, stone: P.pilaster, trim: P.cornice });
    }
    for (const bz of sideBays) {
      stampGlazedWindow(g, face, plane, bz, 22, 28, 9, true, sign, P, panesRaw);
      archRing(stamp, { center: bz, spring: 48, radius: 10, thickness: 3, depth: 3, stone: P.cornice, joint: P.quoinDark, key: P.gilt });
      stampGlazedWindow(g, face, plane, bz, 86, 26, 8, true, sign, P, panesRaw);
    }
    for (const lz of [66, 106]) {
      stampWallLantern(g, face, plane, lz, 58, P);
    }
  }

  // 6. Walkable 2-Story Interior Craftsmanship: Symmetrical West & East L-Shaped Staircases (pure rise=2, run=4, width=18)
  // West Stair: Flight 1A north (21 steps: z=129..46, y=10..50), NW landing (x=20..37, z=28..45, y=50), Flight 1B east (13 steps: x=38..89, y=52..76)
  g.clearBox(20, grade + 1, 28, 37, plate - 2, 130);
  g.clearBox(38, 50, 28, 89, plate - 2, 45);
  for (let s = 0; s < 21; s += 1) {
    const zHi = 129 - s * 4;
    const zLo = zHi - 3;
    const yTop = grade + (s + 1) * 2;
    const yBot = Math.max(grade + 1, yTop - 4);
    g.box(20, yBot, zLo, 37, yTop - 1, zHi, s % 2 === 0 ? P.wallMid : P.plinthTrim, MAT_ASHLAR);
    g.box(20, yTop, zLo, 37, yTop, zHi, P.plankLight, MAT_TIMBER);
  }
  g.box(20, 46, 28, 37, 49, 45, P.wallMid, MAT_ASHLAR);
  g.box(20, 50, 28, 37, 50, 45, P.plankLight, MAT_TIMBER);
  for (let s = 0; s < 13; s += 1) {
    const xLo = 38 + s * 4;
    const xHi = xLo + 3;
    const yTop = 50 + (s + 1) * 2;
    g.box(xLo, yTop - 4, 28, xHi, yTop - 1, 45, s % 2 === 0 ? P.wallMid : P.plinthTrim, MAT_ASHLAR);
    g.box(xLo, yTop, 28, xHi, yTop, 45, P.plankLight, MAT_TIMBER);
  }
  g.box(38, FLOOR2_Y + 1, 46, 39, FLOOR2_Y + 13, 108, P.oakFlat, MAT_TIMBER);
  for (let z = 50; z <= 104; z += 6) {
    g.clearBox(38, FLOOR2_Y + 3, z, 39, FLOOR2_Y + 10, z + 3);
  }
  // East Stair: Flight 2A north (21 steps: z=129..46, x=173..190, y=10..50), NE landing (x=173..190, z=28..45, y=50), Flight 2B west (13 steps: x=172..121, y=52..76)
  g.clearBox(173, grade + 1, 28, 190, plate - 2, 130);
  g.clearBox(121, 50, 28, 172, plate - 2, 45);
  for (let s = 0; s < 21; s += 1) {
    const zHi = 129 - s * 4;
    const zLo = zHi - 3;
    const yTop = grade + (s + 1) * 2;
    const yBot = Math.max(grade + 1, yTop - 4);
    g.box(173, yBot, zLo, 190, yTop - 1, zHi, s % 2 === 0 ? P.wallMid : P.plinthTrim, MAT_ASHLAR);
    g.box(173, yTop, zLo, 190, yTop, zHi, P.plankLight, MAT_TIMBER);
  }
  g.box(173, 46, 28, 190, 49, 45, P.wallMid, MAT_ASHLAR);
  g.box(173, 50, 28, 190, 50, 45, P.plankLight, MAT_TIMBER);
  for (let s = 0; s < 13; s += 1) {
    const xHi = 172 - s * 4;
    const xLo = xHi - 3;
    const yTop = 50 + (s + 1) * 2;
    g.box(xLo, yTop - 4, 28, xHi, yTop - 1, 45, s % 2 === 0 ? P.wallMid : P.plinthTrim, MAT_ASHLAR);
    g.box(xLo, yTop, 28, xHi, yTop, 45, P.plankLight, MAT_TIMBER);
  }
  g.box(171, FLOOR2_Y + 1, 46, 172, FLOOR2_Y + 13, 108, P.oakFlat, MAT_TIMBER);
  for (let z = 50; z <= 104; z += 6) {
    g.clearBox(171, FLOOR2_Y + 3, z, 172, FLOOR2_Y + 10, z + 3);
  }

  g.box(50, grade + 1, 48, 64, grade + 12, 68, P.oakFlat, MAT_TIMBER);
  g.box(49, grade + 13, 47, 65, grade + 14, 69, P.plankLight, MAT_TIMBER);
  g.box(152, grade + 1, 52, 166, grade + 12, 118, P.oakFlat, MAT_TIMBER);
  g.box(151, grade + 13, 51, 167, grade + 14, 119, P.plankLight, MAT_TIMBER);
  g.box(148, grade + 1, 34, 158, grade + 10, 44, P.iron, MAT_IRON);
  g.box(148, grade + 5, 34, 158, grade + 6, 44, P.gilt, MAT_BRASS);

  // 2nd-floor Spanning Clockwork Gear-Room Gallery (overhead drive shaft keeps north/south walkthrough aisles clear)
  g.box(cx - 2, 108, c + 5, cx + 2, 112, d - 5, P.bronzeSolid, MAT_FORGED);
  stampInteriorGear(g, cx, 101, cz - 18, 16, 2, P);
  stampInteriorGear(g, cx, 101, cz + 18, 16, 2, P);
  stampInteriorGear(g, cx - 22, 96, cz, 12, 2, P);
  stampInteriorGear(g, cx + 22, 96, cz, 12, 2, P);
  for (const gz of [cz - 26, cz + 26]) {
    g.box(cx - 16, FLOOR2_Y + 1, gz - 2, cx - 12, 116, gz + 2, P.oakFlat, MAT_TIMBER);
    g.box(cx + 12, FLOOR2_Y + 1, gz - 2, cx + 16, 116, gz + 2, P.oakFlat, MAT_TIMBER);
    g.box(cx - 18, 114, gz - 2, cx + 18, 118, gz + 2, P.oakFlat, MAT_TIMBER);
  }
  g.box(152, FLOOR2_Y + 1, 70, 174, FLOOR2_Y + 11, 102, P.oakFlat, MAT_TIMBER);
  g.box(151, FLOOR2_Y + 12, 69, 175, FLOOR2_Y + 13, 103, P.awningIvory, MAT_PLASTER);

  for (const [lx, ly, lz] of [[56, 62, cz], [164, 62, cz], [68, 118, cz], [142, 118, cz]]) {
    g.box(lx, ly + 4, lz, lx, ly + 8, lz, P.iron, MAT_IRON);
    g.box(lx - 3, ly + 2, lz - 3, lx + 3, ly + 3, lz + 3, P.bronzeSolid, MAT_BRASS);
    g.box(lx - 2, ly, lz - 2, lx + 2, ly + 2, lz + 2, P.lamp, MAT_LAMP);
  }

  // 7. Blue-Slate Hipped Flanking Pavilion Roofs (solid canonical MAT_TILE + MAT_FORGED hip ribs)
  const roofH = 23;
  for (const [rx0, rx1] of [[a - 5, archX0 + 2], [archX1 - 2, b + 5]]) {
    const rz0 = c - 5;
    const rz1 = d + 5;
    for (let dy = 0; dy <= roofH; dy += 1) {
      const ix = Math.round(dy * 1.15);
      const iz = Math.round(dy * 1.7);
      const x0 = rx0 + ix;
      const x1 = rx1 - ix;
      const z0 = rz0 + iz;
      const z1 = rz1 - iz;
      if (x0 >= x1 || z0 >= z1) break;
      const y = plate + 1 + dy;
      g.box(x0, y, z0, x1, y, z1, dy % 3 === 0 ? P.roofSub : P.roof, MAT_TILE);
      if (dy > 1 && x1 - x0 > 10 && z1 - z0 > 10) {
        g.clearBox(x0 + 4, y, z0 + 4, x1 - 4, y, z1 - 4);
      }
      g.box(x0, y, z0, x0 + 2, y + 1, z0 + 2, P.ridge, MAT_FORGED);
      g.box(x1 - 2, y, z0, x1, y + 1, z0 + 2, P.ridge, MAT_FORGED);
      g.box(x0, y, z1 - 2, x0 + 2, y + 1, z1, P.ridge, MAT_FORGED);
      g.box(x1 - 2, y, z1 - 2, x1, y + 1, z1, P.ridge, MAT_FORGED);
    }
    const rcx = Math.round((rx0 + rx1) * 0.5);
    g.box(rcx - 2, plate + roofH + 1, cz - 24, rcx + 2, plate + roofH + 2, cz + 24, P.gilt, MAT_BRASS);
    for (const fz of [cz - 22, cz + 22]) {
      g.box(rcx - 1, plate + roofH + 3, fz - 1, rcx + 1, plate + roofH + 7, fz + 1, P.verdigrisSolid, MAT_TILE);
      g.box(rcx, plate + roofH + 8, fz, rcx, plate + roofH + 10, fz, P.gilt, MAT_BRASS);
    }
  }

  // 8. Central Clock Attic Parapet, Open 4-Arched Belfry & Verdigris Dome
  g.box(archX0 - 2, plate + 1, c - 2, archX1 + 2, plate + 10, d + 2, P.wallMid, MAT_ASHLAR);
  g.clearBox(archX0 + 4, plate + 1, c + 4, archX1 - 4, plate + 8, d - 4);
  g.box(archX0 - 4, plate + 11, c - 4, archX1 + 4, plate + 13, d + 4, P.cornice, MAT_ASHLAR);
  g.box(archX0 - 2, plate + 14, c - 2, archX1 + 2, plate + 14, d + 2, P.verdigris, MAT_TILE);

  for (const pz of [c - 3, d + 1]) {
    for (let dy = 0; dy <= 8; dy += 1) {
      const hw = 24 - dy * 2;
      g.box(cx - hw, plate + 1 + dy, pz, cx + hw, plate + 1 + dy, pz + 2, dy === 8 ? P.gilt : P.cornice, dy === 8 ? MAT_BRASS : MAT_ASHLAR);
    }
    g.box(cx - 5, plate + 2, pz - 1, cx + 5, plate + 6, pz + 3, P.bronzeSolid, MAT_BRASS);
  }
  for (const ux of [archX0 + 2, archX1 - 2]) {
    for (const uz of [c + 2, d - 2]) {
      g.box(ux - 2, plate + 15, uz - 2, ux + 2, plate + 19, uz + 2, P.pilaster, MAT_ASHLAR);
      g.box(ux - 1, plate + 20, uz - 1, ux + 1, plate + 22, uz + 1, P.gilt, MAT_BRASS);
    }
  }

  const bx0 = cx - 18;
  const bx1 = cx + 18;
  const bz0 = cz - 18;
  const bz1 = cz + 18;
  g.box(bx0 - 2, 141, bz0 - 2, bx1 + 2, 144, bz1 + 2, P.cornice, MAT_ASHLAR);
  for (const [px0, px1] of [[bx0, bx0 + 6], [bx1 - 6, bx1]]) {
    for (const [pz0, pz1] of [[bz0, bz0 + 6], [bz1 - 6, bz1]]) {
      g.box(px0, 145, pz0, px1, 161, pz1, P.pilaster, MAT_ASHLAR);
      g.box(px0 - 1, 145, pz0 - 1, px1 + 1, 147, pz1 + 1, P.bronzeSolid, MAT_FORGED);
      g.box(px0 - 1, 159, pz0 - 1, px1 + 1, 161, pz1 + 1, P.gilt, MAT_BRASS);
    }
  }
  g.box(bx0 - 2, 161, bz0 - 2, bx1 + 2, 163, bz1 + 2, P.cornice, MAT_ASHLAR);
  g.clearBox(bx0 + 4, 145, bz0 + 4, bx1 - 4, 160, bz1 - 4);
  // Belfry oak bell-yoke beam supporting separable kinetic `harbor_tide_bell`
  g.box(bx0 + 4, 159, cz - 2, bx1 - 4, 161, cz + 2, P.oakFlat, MAT_TIMBER);

  // Verdigris copper dome with 4 sweeping gilt-bronze ribs (100% canonical MAT_TILE / MAT_BRASS)
  for (let dy = 0; dy <= 8; dy += 1) {
    const r = Math.max(2, Math.round(18 * Math.cos((dy / 8) * Math.PI * 0.46)));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.3) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          g.box(cx + dx, 164 + dy, cz + dz, cx + dx, 164 + dy, cz + dz, isRib ? P.gilt : (dy % 3 === 0 ? P.verdigrisLight : P.verdigris), isRib ? MAT_BRASS : MAT_TILE);
        }
      }
    }
  }
  // Sea-Compass Finial Mast & 4 Cardinal Compass Arms
  g.box(cx - 1, 172, cz - 1, cx + 1, 177, cz + 1, P.gilt, MAT_BRASS);
  g.box(cx - 9, 175, cz, cx + 9, 175, cz, P.bronzeSolid, MAT_FORGED);
  g.box(cx, 175, cz - 9, cx, 175, cz + 9, P.bronzeSolid, MAT_FORGED);
  g.box(cx - 1, 177, cz - 1, cx + 1, 178, cz + 1, P.lamp, MAT_LAMP);

  // Post-carve tight occupied bounds measurement with +0.5 centering (0.0000m pivot parity!)
  const occ = measureOccupied(g);
  const mX = (vx) => r4((vx + 0.5 - occ.cx) * VOXEL_M);
  const mY = (vy) => r4((vy - occ.minY) * VOXEL_M);
  const mZ = (vz) => r4((vz + 0.5 - occ.cz) * VOXEL_M);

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
    clothRaw.map((cItem) =>
      Object.freeze({
        position: Object.freeze([mX(cItem.gx), mY(cItem.gy), mZ(cItem.gz)]),
        rotation: Object.freeze([...cItem.rotation]),
        size: Object.freeze([...cItem.size]),
        tint: cItem.tint,
        pin: cItem.pin,
        amplitude: cItem.amplitude,
        phase: cItem.phase,
      })
    )
  );

  const handSouthPos = Object.freeze([mX(cx), mY(101), mZ(d + 4)]);
  const handNorthPos = Object.freeze([mX(cx), mY(101), mZ(c - 4)]);
  const bellWorldPos = Object.freeze([mX(cx), mY(159), mZ(cz)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: HAND_SOUTH_NODE, mode: 'clock', periodHours: 12, axis: Object.freeze([0, 0, -1]), pivot: handSouthPos, speed: 0.25 }),
    Object.freeze({ node: HAND_NORTH_NODE, mode: 'clock', periodHours: 12, axis: Object.freeze([0, 0, 1]), pivot: handNorthPos, speed: 0.25 }),
    Object.freeze({ node: TIDE_BELL_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: bellWorldPos, amplitude: 0.22, speed: 1.35 }),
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
    groundOffsetY: 0,
  });

  const kineticChildren = buildTideClockKineticSubmeshes(P, handSouthPos, handNorthPos, bellWorldPos, finishOpts);
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(...kineticChildren);
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = (name) => {
      if (handle.object3D.name === name) return handle.object3D;
      return handle.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  handle.kineticParts = runtimeKineticParts;
  handle.frontageSpec = frontageSpec;
  handle.moduleMeta = moduleMeta;
  handle.spec = spec;
  handle.fluidContainers = fluidContainers;
  handle.groundOffsetY = 0;

  return handle;
}

// Unified union of primary p4s2 + legacy la03 sockets and atomicSpec ports (reconciled storage slots: 24 + 12 = 36!)
const PRIMARY_TIDE_SOCKETS = Object.freeze([
  Object.freeze({ id: 'east_customs_desk_socket', approachLocal: Object.freeze({ position: Object.freeze({ x: 2.5, y: 0.5, z: 0 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 3.125, y: 1.3125, z: 0 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 2.3125, y: 0.5, z: 0 }) }) }),
  Object.freeze({ id: 'customs_strongbox_socket', approachLocal: Object.freeze({ position: Object.freeze({ x: 3.8125, y: 0.5, z: -1.875 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 4.1875, y: 1.0, z: -2.6875 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 3.6875, y: 0.5, z: -1.75 }) }) }),
  Object.freeze({ id: 'tide_clock_regulator_socket', part: HAND_SOUTH_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.75, z: 1.5 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 5.6875, z: 2.375 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.75, z: 1.125 }) }) }),
  Object.freeze({ id: 'harbor_arch_beacon_socket', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 4.625 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.5, z: 0 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 4.875 }) }) }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.875 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.975 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.875 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1362, y: 0.9, z: 0.085 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1362, y: 0.9, z: -0.615 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1362, y: 0.9, z: 0.085 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0, z: -0.2225 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0, z: -0.9225 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0, z: -0.2225 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_TIDE_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'customs_strongbox', slots: 36 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'harbormaster_customs_station', kind: 'station', domain: 'trade', socket: 'east_customs_desk_socket', at: Object.freeze([3.125, 1.3125, 0]) }),
    Object.freeze({ id: 'customs_strongbox_storage', kind: 'storage', slots: 24, accepts: Object.freeze(['manifest', 'coin', 'chart', 'spice']), socket: 'customs_strongbox_socket', at: Object.freeze([4.1875, 1.0, -2.6875]) }),
    Object.freeze({ id: 'tide_clock_regulator_station', kind: 'station', domain: 'crafting', node: HAND_SOUTH_NODE, socket: 'tide_clock_regulator_socket', at: Object.freeze([0, 5.6875, 2.375]) }),
    Object.freeze({ id: 'harbor_arch_whale_oil_light', kind: 'light', socket: 'harbor_arch_beacon_socket', at: Object.freeze([0, 3.5, 0]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.975]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-1.1362, 0.9, -0.615]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.3256, 0, -0.9225]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: HAND_SOUTH_NODE, mode: 'clock', periodHours: 12, axis: Object.freeze([0, 0, -1]), pivot: Object.freeze([0, 6.3125, 4.25]), speed: 0.25 }),
  Object.freeze({ node: HAND_NORTH_NODE, mode: 'clock', periodHours: 12, axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([0, 6.3125, -4.25]), speed: 0.25 }),
  Object.freeze({ node: TIDE_BELL_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, 9.9375, 0]), amplitude: 0.22, speed: 1.35 }),
]);

const _S2W6_FLOORS = Object.freeze([0.5625, 4.8125]);

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'quay_arch_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -6.3125, y: 0, z: -5.125 }),
      max: Object.freeze({ x: 6.3125, y: 0.18, z: 5.125 }),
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
    tag: 'clock_arch_belfry_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -6.3125, y: 8.0, z: -5.125 }),
      max: Object.freeze({ x: 6.3125, y: 11.1875, z: 5.125 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.5625 }),
    Object.freeze({ floorId: 1, topY: 4.8125 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: 'south_arch_entry', kind: 'street', at: Object.freeze([-0.03125, 0.25, 5.03125]) }),
    Object.freeze({ id: 'north_arch_entry', kind: 'street', at: Object.freeze([-0.03125, 0.25, -5.03125]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: 'central_thoroughfare', kind: 'decorative', at: Object.freeze([0.03125, 0.375, -0.03125]) }),
    Object.freeze({ id: 'stair_nw_landing', kind: 'decorative', at: Object.freeze([-4.59375, 3.1875, -2.78125]) }),
    Object.freeze({ id: 'stair_ne_landing', kind: 'decorative', at: Object.freeze([4.59375, 3.1875, -2.78125]) }),
    Object.freeze({ id: 'east_understair_nook', kind: 'decorative', at: Object.freeze([5.03125, 0.5625, -1.59375]) }),
    Object.freeze({ id: 'east_strongbox_top', kind: 'decorative', at: Object.freeze([3.0, 1.1875, -2.90625]) }),
    Object.freeze({ id: 'west_desk_top', kind: 'decorative', at: Object.freeze([-2.96875, 1.4375, -1.71875]) }),
    Object.freeze({ id: 'east_desk_top', kind: 'decorative', at: Object.freeze([3.4, 1.4375, -0.03125]) }),
    Object.freeze({ id: 'f1_chart_table_top', kind: 'decorative', at: Object.freeze([3.65625, 5.625, 0.03125]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'tide_arch_plinth_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'west_and_east_plinth_seats',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-5.875, 0.375, -4.3125]),
            Object.freeze([5.75, 0.375, 4.3125]),
          ]),
        }),
        Object.freeze({
          id: 'north_and_south_plinth_seats',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([2, 0.375, -4.6875]),
            Object.freeze([2, 0.375, 4.6875]),
          ]),
        }),
      ]),
    }),
  ]),
});

const _TIDE_ROOMS = [
  { roomId: 'f0_west_guard_hall', floorId: 0, kind: 'hall', x: -3.55, z: 0, hx: 1.5, hz: 3.75, floorY: 0.5625, ceiling: 4.0 },
  { roomId: 'f0_east_customs_hall', floorId: 0, kind: 'office', x: 3.6, z: 0, hx: 1.5, hz: 3.75, floorY: 0.5625, ceiling: 4.0 },
  { roomId: 'f1_clockwork_gallery', floorId: 1, kind: 'workshop', x: 0, z: 0, hx: 5.1, hz: 3.75, floorY: 4.8125, ceiling: 3.0 },
];
const _TIDE_TARGETS = [
  { id: 'target_f0_west_guard_hall', kind: 'room', at: [-3.53125, 0.5625, 0.03125] },
  { id: 'target_f0_east_customs_hall', kind: 'room', at: [3.5, 0.5625, 3.0] },
  { id: 'target_f1_clockwork_gallery', kind: 'room', at: [0.28125, 4.8125, 0.03125] },
];
const _TIDE_CONNECTORS = [
  { id: 'stair_f0_f1', kind: 'stair', from: 'f0_west_guard_hall', to: 'f1_clockwork_gallery' },
  { id: 'stair_f0_f1_east', kind: 'stair', from: 'f0_east_customs_hall', to: 'f1_clockwork_gallery' },
];
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.625, 11.1875, 10.25], options: ['plan_primary'] },
    { id: 'finish_trim', kind: 'wall', at: [-3.53125, 0.5625, 0.03125], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_f1', kind: 'stair', at: [-2.6, 0.5625, 0.15], yaw: 0, sizeM: [5.2, 4.8, 7.2], options: ['stair_f0_f1_flight'] },
    { id: 'stair_f0_f1_east', kind: 'stair', at: [2.6, 0.5625, 0.15], yaw: 0, sizeM: [5.2, 4.8, 7.2], options: ['stair_f0_f1_east_flight'] },
  ],
  variants: [
    { id: 'stair_f0_f1_flight', kind: 'stair', widthM: 0.9, points: [[-1.9, 0, 3.0], [-1.9, 2.625, -3.0], [1.9, 4.25, -3.0]] },
    { id: 'stair_f0_f1_east_flight', kind: 'stair', widthM: 0.9, points: [[1.9, 0, 3.0], [1.9, 2.625, -3.0], [-1.9, 4.25, -3.0]] },
    { id: 'plan_primary', kind: 'plan', use: 'landmark', rooms: _TIDE_ROOMS, connectors: _TIDE_CONNECTORS, targets: _TIDE_TARGETS, parts: [{ id: 'finish_trim', roomId: 'f0_west_guard_hall' }] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(ctx);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.architecture = architecture;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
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
  build,
  buildVisual,
});
