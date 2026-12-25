/**
 * @file src/content/packs/buildings_civic/la02_astral_orrery_alchemical_spire.js
 * Unified Gold-Standard Mastercraft Module - `c1_civic_astral_orrery_alchemical_spire` (星象浑天炼金高塔).
 *
 * V3 Mastercraft 4-story Gothic-astronomical observatory spire at 1/16m lattice (`GRADE = 14`, `minY = -0.875m`):
 * - 100% canonical semantic materials (0 `matte_voxel` ID 29, 0 undeclared kinetic material keys).
 * - Orthogonal face-tangent ashlar relief, coursed basalt plinth with subtle damp weathering, stepped
 *   4-story buttress piers, continuous molded stringcourses with brass astral trim, recessed pointed
 *   Gothic lancet windows with warm candlelit amber interior glow behind dark-iron mullions, 3 cantilevered
 *   stargazing balconies, hollow-flue alchemical distillation chimney with brass tension hoops, patinated
 *   verdigris-copper & slate octagonal observatory dome with 4 gabled ocular dormers.
 * - Two articulated pure-data kinetic submeshes built on compact canonical grids:
 *   `orrery_spire_brass_ring` (`mode: 'rotate'`) crowning the spire and `orrery_spire_dome_shutter`
 *   (`mode: 'oscillate'`) mounted on the upper front observatory dome slope.
 * - Preserves all v1 `interactionSockets`, `atomicSpec` (strict 3-key whitelist), `roomKit`, and
 *   exports frozen pure-data `frontageSpec` (all 10 fields) across all descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_astral_orrery_alchemical_spire';

const VS = 1 / 16;
const W = 160;
const H = 256;
const D = 160;

const A = 24;
const B = 136;
const C = 24;
const D_WALL = 136;
const MID = 80;
const GRADE = 14;
const PLATE = 190;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([2.625, 2.625, 2.625, 2.5625]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0,
    z: (D_WALL - MID) * VS,
    widthMeters: 24 * VS,
    heightMeters: 36 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_astral_reception_hall',
      name: '一层星象迎宾与药剂接待厅',
      story: 1,
      floorY: 0,
      ceilingY: 2.625,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - MID) * VS,
        maxZ: (D_WALL - 5 - MID) * VS,
      }),
    }),
    Object.freeze({
      id: 'second_alchemical_distillation_chamber',
      name: '二层炼金蒸馏与药草密室',
      story: 2,
      floorY: 2.8125,
      ceilingY: 5.4375,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - MID) * VS,
        maxZ: (D_WALL - 5 - MID) * VS,
      }),
    }),
    Object.freeze({
      id: 'third_star_chart_archive_instrument_room',
      name: '三层星图档案与黄铜仪器室',
      story: 3,
      floorY: 5.625,
      ceilingY: 8.25,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - MID) * VS,
        maxZ: (D_WALL - 5 - MID) * VS,
      }),
    }),
    Object.freeze({
      id: 'fourth_octagonal_orrery_observatory_dome',
      name: '四层顶层八角观星浑天仪穹顶厅',
      story: 4,
      floorY: 8.4375,
      ceilingY: 11.0,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - MID) * VS,
        maxZ: (D_WALL - 5 - MID) * VS,
      }),
    }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8438 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9438 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8438 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.8859, y: 0, z: 0.1359 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.8859, y: 0, z: -0.6141 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.8859, y: 0, z: 0.1359 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.8859, y: 0, z: 1.1184 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.8859, y: 0, z: 0.3684 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8859, y: 0, z: 1.1184 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.8859, y: 0, z: -0.0369 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.8859, y: 0, z: -0.7369 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8859, y: 0, z: -0.0369 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 3.9438]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-0.8859, 0, -0.6141]), domain: 'alchemy' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([0.8859, 0, 0.3684]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([0.8859, 0, -0.7369]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'orrery_spire_brass_ring',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.21875, 14.3125, 0]),
    speed: 0.42,
  }),
  Object.freeze({
    node: 'orrery_spire_dome_shutter',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0.21875, 13.0, 1.8125]),
    amplitude: 0.32,
    speed: 0.35,
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'astral_pennant_west',
    position: Object.freeze([-1.0313, 8.125, 3.9375]),
    rotation: Object.freeze([0, 0, 0]),
    size: Object.freeze([0.45, 1.35]),
    tint: 0x2a4578,
    pin: 'top',
    amplitude: 0.08,
    phase: 0.2,
  }),
  Object.freeze({
    id: 'astral_pennant_east',
    position: Object.freeze([1.4688, 8.125, 3.9375]),
    rotation: Object.freeze([0, 0, 0]),
    size: Object.freeze([0.45, 1.35]),
    tint: 0x9b7838,
    pin: 'top',
    amplitude: 0.08,
    phase: 1.4,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 8.4375,
  depthM: 8.1875,
  storeyHeightsM: Object.freeze([2.625, 2.625, 2.625, 2.5625]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.6875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'civic_tower_plaza_front',
      planeCoordM: 3.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 7.0,
      flushFace: false,
      cornerType: 'buttressed_observatory_tower',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'civic_tower_rear_court',
      planeCoordM: -3.5,
      normal: Object.freeze([0, 0, -1]),
      spanM: 7.0,
      flushFace: false,
      cornerType: 'buttressed_observatory_tower',
    }),
    Object.freeze({
      side: 'left',
      kind: 'chimney_flank',
      planeCoordM: -4.3125,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.0,
      flushFace: false,
      cornerType: 'distillation_flue_projection',
    }),
    Object.freeze({
      side: 'right',
      kind: 'balcony_flank',
      planeCoordM: 4.0625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.0,
      flushFace: false,
      cornerType: 'stargazing_balcony_flank',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'observatory_main_portal',
      at: Object.freeze([0, 0, 3.9438]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(34 * VS).toFixed(4),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_orrery_tower_base',
      minX: -3.8125,
      maxX: 3.8125,
      minZ: -3.8125,
      maxZ: 4.0625,
      baseY: -0.875,
      topY: 0,
      profile: 'stepped_basalt_observatory_plinth',
    }),
    Object.freeze({
      id: 'plinth_alchemical_chimney_base',
      minX: -4.3125,
      maxX: -3.5,
      minZ: -0.75,
      maxZ: 0.75,
      baseY: -0.875,
      topY: 0,
      profile: 'buttressed_flue_footing',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'basalt_observatory_plinth',
      coordMode: 'wall_uv',
      materialKey: 'stone',
      layerHint: 'dressed_basalt_plinth',
    }),
    Object.freeze({
      zone: 'lower_tower_ashlar',
      coordMode: 'wall_uv',
      materialKey: 'ashlar',
      layerHint: 'blue_grey_limestone_ashlar',
    }),
    Object.freeze({
      zone: 'upper_observatory_ashlar',
      coordMode: 'wall_uv',
      materialKey: 'ashlar',
      layerHint: 'pale_dressed_observatory_ashlar',
    }),
    Object.freeze({
      zone: 'octagonal_dome_roof',
      coordMode: 'wall_triplanar',
      materialKey: 'tile',
      layerHint: 'slate_and_verdigris_copper_dome',
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_portal_lantern_west', kind: 'lantern', at: Object.freeze([-1.0313, 1.875, 3.8125]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.75 }),
    Object.freeze({ id: 'fix_portal_lantern_east', kind: 'lantern', at: Object.freeze([1.4688, 1.875, 3.8125]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.75 }),
    Object.freeze({ id: 'fix_astral_pennant_west', kind: 'banner_arm', at: Object.freeze([-1.0313, 8.8, 3.9375]), normal: Object.freeze([0, 0, 1]), clearanceM: 7.45 }),
    Object.freeze({ id: 'fix_astral_pennant_east', kind: 'banner_arm', at: Object.freeze([1.4688, 8.8, 3.9375]), normal: Object.freeze([0, 0, 1]), clearanceM: 7.45 }),
    Object.freeze({ id: 'fix_spire_orrery_ring', kind: 'kinetic_finial', at: Object.freeze([0.21875, 14.3125, 0]), normal: Object.freeze([0, 1, 0]), clearanceM: 13.8 }),
    Object.freeze({ id: 'fix_dome_shutter_hood', kind: 'kinetic_shutter', at: Object.freeze([0.21875, 13.0, 1.8125]), normal: Object.freeze([0, 0.35, 0.93]), clearanceM: 12.6 }),
  ]),
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: '星象浑天炼金高塔',
  nameEn: 'Astral Orrery Alchemical Spire',
  category: 'building',
  stories: 4,
  voxelSizeMeters: VS,
  hasKineticParts: true,
  kineticParts,
  interactionSockets,
  atomicSpec,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'astral_orrery_alchemical_spire',
  category: 'building',
  stories: 4,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  frontageSpec,
});

function semanticWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => {
    wf(u0, v0, d0, u1, v1, d1, color, key ?? defaultMat);
  };
}

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let maxX = -1;
  let minY = Y;
  let maxY = -1;
  let minZ = Z;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y++) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z++) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x++) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function carveLancetWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, warmGlow = true) {
  const wf = semanticWallFrame(g, face, plane, 'ashlar');
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);
  const halfW = Math.floor((u1 - u0) / 2);
  const springY = v1 - Math.min(6, Math.max(3, Math.floor(halfW * 0.7)));

  // 1. Draw outer Gothic stone sill, corbel brackets & jamb shafts first
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trimFlat, 'ashlar');
  wf(u0 - 2, v0 - 5, 0, u0, v0 - 4, 3, pal.stoneDarkFlat, 'stone');
  wf(u1, v0 - 5, 0, u1 + 2, v0 - 4, 3, pal.stoneDarkFlat, 'stone');
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.trimFlat, 'ashlar');
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.trimFlat, 'ashlar');

  // 2. Carve pointed Gothic lancet opening cleanly through wall
  for (let u = u0; u <= u1; u++) {
    const du = Math.abs(u - uMid);
    const archRise = Math.round((1 - du / Math.max(1, halfW + 1)) * (v1 - springY));
    const topY = springY + archRise;
    if (isSide) {
      const xA = Math.min(plane - sign * 5, plane + sign * 2);
      const xB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(xA, v0, u, xB, topY, u);
    } else {
      const zA = Math.min(plane - sign * 5, plane + sign * 2);
      const zB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(u, v0, zA, u, topY, zB);
    }
    // Pointed stone hood molding over arch
    wf(u, topY + 1, 0, u, topY + 2, 4, pal.trimFlat, 'ashlar');
  }
  // Gilded brass finial keystone at pointed apex
  wf(uMid - 1, v1 + 2, 1, uMid + 1, v1 + 4, 5, pal.brass, 'brass');

  // 3. Recessed warm backlit stained-glass / candlelit interior glazing behind crisp iron/brass mullions
  if (warmGlow) {
    for (let u = u0 + 1; u <= u1 - 1; u++) {
      const du = Math.abs(u - uMid);
      const archRise = Math.round((1 - du / Math.max(1, halfW + 1)) * (v1 - springY));
      const topY = Math.max(v0 + 2, springY + archRise - 1);
      // Warm amber candlelit lower panes + celestial azure-gold rosette upper apex
      wf(u, v0 + 1, -4, u, Math.min(springY - 1, topY), -4, du <= 2 ? pal.candleCore : pal.candleEdge, 'emissive_lamp');
      if (topY >= springY) {
        wf(u, springY, -4, u, topY, -4, du <= 1 ? pal.astralGlow : pal.stainedIndigo, du <= 1 ? 'emissive_lamp' : 'glaze');
      }
    }
  }

  // 4. Crisp 2-vox dark forged-iron & brass Gothic tracery mullions cleanly in front of recessed glow
  const vMid = Math.round((v0 + springY) / 2);
  wf(uMid, v0, -2, uMid, v1 - 1, -1, pal.iron, 'iron');
  wf(u0, vMid, -2, u1, vMid, -1, pal.iron, 'iron');
  wf(u0, springY, -2, u1, springY, -1, pal.brassFlat, 'brass');
  wf(u0, v0, -2, u1, v0, -1, pal.iron, 'iron');

  // 5. Register true transparent glass pane
  const uCenter = (u0 + u1) / 2;
  const vCenter = (v0 + springY + 2) / 2;
  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (springY + 2 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0x8bb6d4);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0x8bb6d4);
  }
}

function buildStarLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 1, u + 1, v + 4, d + 1, pal.brassFlat, 'brass');
  wf(u, v + 2, d, u, v + 4, d, pal.brassFlat, 'brass');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.brassFlat, 'brass');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'iron');
}

function buildStargazingBalcony(wf, u0, u1, yFloor, pal) {
  // Projecting stone deck & stepped corbel brackets
  wf(u0, yFloor, 1, u1, yFloor + 3, 9, pal.trimFlat, 'ashlar');
  for (let u = u0 + 3; u <= u1 - 3; u += 10) {
    wf(u - 1, yFloor - 5, 1, u + 1, yFloor - 1, 7, pal.stoneDarkFlat, 'stone');
    wf(u - 1, yFloor - 3, 4, u + 1, yFloor - 1, 8, pal.trimFlat, 'ashlar');
  }
  // Wrought-iron balustrade with gilded brass handrail & astral corner finials
  wf(u0 + 1, yFloor + 14, 8, u1 - 1, yFloor + 15, 9, pal.brass, 'brass');
  wf(u0 + 1, yFloor + 4, 8, u0 + 2, yFloor + 16, 9, pal.iron, 'iron');
  wf(u1 - 2, yFloor + 4, 8, u1 - 1, yFloor + 16, 9, pal.iron, 'iron');
  wf(u0 + 1, yFloor + 16, 8, u0 + 2, yFloor + 18, 9, pal.brass, 'brass');
  wf(u1 - 2, yFloor + 16, 8, u1 - 1, yFloor + 18, 9, pal.brass, 'brass');
  for (let u = u0 + 5; u <= u1 - 5; u += 4) {
    wf(u, yFloor + 4, 8, u, yFloor + 13, 8, pal.iron, 'iron');
  }
  for (const uSide of [u0 + 1, u1 - 1]) {
    wf(uSide, yFloor + 14, 1, uSide, yFloor + 15, 8, pal.brass, 'brass');
    wf(uSide, yFloor + 4, 4, uSide, yFloor + 13, 4, pal.iron, 'iron');
  }
}

function buildDomeDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const wf = semanticWallFrame(g, face, plane, 'ashlar');
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const halfW = 8;
  const hDormer = 16;

  wf(uCenter - halfW, yBase, -8, uCenter + halfW, yBase + hDormer, 4, pal.stoneFlat, 'ashlar');
  wf(uCenter - halfW - 1, yBase, 3, uCenter - halfW + 1, yBase + hDormer, 5, pal.trimFlat, 'ashlar');
  wf(uCenter + halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + hDormer, 5, pal.trimFlat, 'ashlar');

  if (isSide) {
    const xA = Math.min(plane - sign * 7, plane + sign * 5);
    const xB = Math.max(plane - sign * 7, plane + sign * 5);
    g.clearBox(xA, yBase + 2, uCenter - halfW + 3, xB, yBase + hDormer - 2, uCenter + halfW - 3);
  } else {
    const zA = Math.min(plane - sign * 7, plane + sign * 5);
    const zB = Math.max(plane - sign * 7, plane + sign * 5);
    g.clearBox(uCenter - halfW + 3, yBase + 2, zA, uCenter + halfW - 3, yBase + hDormer - 2, zB);
  }

  // Warm observatory candlelit dormer backdrop behind brass cross mullions
  wf(uCenter - halfW + 3, yBase + 3, 0, uCenter + halfW - 3, yBase + hDormer - 3, 0, pal.candleCore, 'emissive_lamp');
  wf(uCenter, yBase + 2, 2, uCenter, yBase + hDormer - 2, 3, pal.brassFlat, 'brass');
  wf(uCenter - halfW + 3, yBase + 8, 2, uCenter + halfW - 3, yBase + 8, 3, pal.brassFlat, 'brass');
  wf(uCenter - halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + 1, 6, pal.trimFlat, 'ashlar');

  for (let i = 0; i <= 7; i++) {
    const w = Math.max(0, halfW + 2 - i);
    wf(uCenter - w, yBase + hDormer + i, -9, uCenter + w, yBase + hDormer + i, 6, i === 7 ? pal.brassFlat : pal.copper, i === 7 ? 'brass' : 'forged_metal');
  }

  const spanW = (halfW * 2 - 5) * VS;
  const spanH = (hDormer - 4) * VS;
  const vCenter = yBase + hDormer / 2;
  const depthPlane = plane + sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0x99c6e4);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0x99c6e4);
  }
}

// Kinetic Submesh #1: Articulated Crowning Brass Armillary Orrery Rings (compact canonical grid)
function buildOrreryRingsGrid(pal) {
  const sg = grid(24, 24, 24, VS);
  const c = 12;
  const rOuter = 9;
  const rInner = 6;
  // Central brass spindle shaft + celestial star core
  sg.box(c - 1, 0, c - 1, c, 23, c, pal.brass, 'brass');
  sg.box(c - 2, c - 2, c - 2, c + 1, c + 1, c + 1, pal.lamp, 'emissive_lamp');
  // Intersecting meridian, equatorial, and tilted ecliptic armillary rings
  for (let deg = 0; deg < 360; deg += 6) {
    const a = (deg * Math.PI) / 180;
    const ca = Math.round(Math.cos(a) * rOuter);
    const sa = Math.round(Math.sin(a) * rOuter);
    // Equatorial brass ring (X-Z)
    sg.box(c + ca, c - 1, c + sa, c + ca, c, c + sa, pal.brass, 'brass');
    // Meridian ring 1 (X-Y)
    sg.set(c + ca, c + sa, c, pal.brassHi, 'brass');
    // Meridian ring 2 (Z-Y)
    sg.set(c, c + sa, c + ca, pal.brassHi, 'brass');
    // Inner tilted ecliptic bronze ring
    const ci = Math.round(Math.cos(a) * rInner);
    const si = Math.round(Math.sin(a) * rInner);
    sg.set(c + ci, c + Math.round(si * 0.55), c + si, pal.bronze, 'forged_metal');
  }
  // Cardinal planetary nodes on outer equatorial ring
  for (const [dx, dz] of [[rOuter, 0], [-rOuter, 0], [0, rOuter], [0, -rOuter]]) {
    sg.box(c + dx - 1, c - 1, c + dz - 1, c + dx + 1, c + 1, c + dz + 1, pal.brassHi, 'brass');
  }
  return sg;
}

// Kinetic Submesh #2: Articulated Observatory Dome Shutter Hood (compact canonical grid)
function buildDomeShutterGrid(pal) {
  const sg = grid(20, 14, 10, VS);
  // Transverse gilded hinge bar
  sg.box(1, 0, 4, 18, 1, 5, pal.brass, 'brass');
  // Stepped verdigris-copper curved shutter leaves
  sg.box(2, 2, 4, 17, 6, 6, pal.copper, 'forged_metal');
  sg.box(3, 6, 2, 16, 10, 5, pal.copperLight, 'forged_metal');
  sg.box(4, 10, 1, 15, 12, 4, pal.copper, 'forged_metal');
  // Brass stiffening ribs & iron drive rack
  sg.box(2, 1, 2, 3, 12, 6, pal.brass, 'brass');
  sg.box(16, 1, 2, 17, 12, 6, pal.brass, 'brass');
  sg.box(9, 1, 5, 10, 9, 7, pal.iron, 'iron');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivot, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, pivot);
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = pivot;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D.buffers,
    bounds: subHandle.bounds,
    children: subHandle.object3D.children ?? [],
    userData: { kineticNode: nodeName, pivot },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  return subHandle;
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Orthogonal macro-course paint brushes keeping LOD0 <= 335k verts with rich micro-voxel relief & 0 matte_voxel!
  const plinthBase = paint('ashlar', 0x565b68, { plane: 'xy', courseH: 10, blockW: 22, variance: 0.05 });
  const plinthDamp = paint('ashlar', 0x414750, { plane: 'xy', courseH: 10, blockW: 22, variance: 0.05 });
  const pal = {
    plinth: (x, y, z) => (y <= 6 + Math.round(Math.sin(x * 0.18 + z * 0.18) * 1.5) ? plinthDamp(x, y, z) : plinthBase(x, y, z)),
    plinthFlat: 0x545966,
    stoneXY: paint('ashlar', 0x8b909e, { plane: 'xy', courseH: 10, blockW: 22, variance: 0.055 }),
    stoneZY: paint('ashlar', 0x8b909e, { plane: 'zy', courseH: 10, blockD: 22, variance: 0.055 }),
    stoneFlat: 0x8d92a0,
    stoneLightXY: paint('ashlar', 0xb2b6c2, { plane: 'xy', courseH: 10, blockW: 22, variance: 0.05 }),
    stoneLightZY: paint('ashlar', 0xb2b6c2, { plane: 'zy', courseH: 10, blockD: 22, variance: 0.05 }),
    stoneLightFlat: 0xb0b5c0,
    stoneDark: paint('ashlar', 0x646976, { plane: 'xy', courseH: 10, blockW: 22, variance: 0.05 }),
    stoneDarkFlat: 0x646976,
    trimFlat: 0xdad5c7,
    floorStone: 0xb5b0a4,
    floorSlate: 0x6b7182,
    timber: 0x5a3c29,
    slateDomeA: 0x2b394a,
    slateDomeB: 0x2b394a,
    copper: 0x3b786e,
    copperLight: 0x4d9286,
    brass: paint('metal', 0xd4a442, { variance: 0.045 }),
    brassHi: 0xebd078,
    brassFlat: 0xcfa042,
    bronze: 0x8b6736,
    iron: 0x272b33,
    lamp: 0xffdc85,
    candleCore: 0xffd072,
    candleEdge: 0xd99242,
    astralGlow: 0x9ce2ff,
    stainedIndigo: 0x2f4d7a,
  };

  const rawPanes = [];
  const pushPane = (list, gx, gy, gz, w, h, rotY = 0, tint = 0x8bb6d4) => {
    list.push({ gx, gy, gz, size: [w, h], rotY, tint });
  };

  // 1. Solid deep basalt foundation & stepped plinth (gy = 0 .. GRADE)
  g.box(A - 5, 0, C - 5, B + 5, 4, D_WALL + 5, pal.plinthFlat, 'stone');
  g.box(A - 5, 5, C - 5, B + 5, GRADE - 4, D_WALL + 5, pal.plinth, 'stone');
  g.box(A - 3, GRADE - 3, C - 3, B + 3, GRADE, D_WALL + 3, pal.stoneDarkFlat, 'stone');
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 3, D_WALL + 1, pal.trimFlat, 'ashlar');

  // 2. Main 4-story masonry tower shell (solid interior lining + orthogonal macro-course exterior skins)
  g.box(A, GRADE + 1, C, B, PLATE, D_WALL, pal.stoneFlat, 'ashlar');
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, 56, D_WALL - 5);
  g.clearBox(A + 5, 60, C + 5, B - 5, 101, D_WALL - 5);
  g.clearBox(A + 5, 105, C + 5, B - 5, 146, D_WALL - 5);
  g.clearBox(A + 5, 150, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Exterior orthogonal ashlar dressing: Stories 1-2 darker blue-grey, Stories 3-4 lighter dressed limestone
  g.box(A, GRADE + 4, D_WALL - 1, B, 105, D_WALL, pal.stoneXY, 'ashlar');
  g.box(A, GRADE + 4, C, B, 105, C + 1, pal.stoneXY, 'ashlar');
  g.box(A, GRADE + 4, C, A + 1, 105, D_WALL, pal.stoneZY, 'ashlar');
  g.box(B - 1, GRADE + 4, C, B, 105, D_WALL, pal.stoneZY, 'ashlar');

  g.box(A, 106, D_WALL - 1, B, PLATE - 5, D_WALL, pal.stoneLightXY, 'ashlar');
  g.box(A, 106, C, B, PLATE - 5, C + 1, pal.stoneLightXY, 'ashlar');
  g.box(A, 106, C, A + 1, PLATE - 5, D_WALL, pal.stoneLightZY, 'ashlar');
  g.box(B - 1, 106, C, B, PLATE - 5, D_WALL, pal.stoneLightZY, 'ashlar');

  // 3. Real 4-story walkable floor slabs, structural columns, and sequential staircases
  for (let x = A + 5; x <= B - 5; x += 8) {
    for (let z = C + 5; z <= D_WALL - 5; z += 8) {
      const col = (((x - A) / 8 + (z - C) / 8) & 1) === 0 ? pal.floorStone : pal.floorSlate;
      g.box(x, GRADE, z, Math.min(B - 5, x + 7), GRADE, Math.min(D_WALL - 5, z + 7), col, 'stone');
    }
  }
  g.box(A + 5, 57, C + 5, B - 5, 59, D_WALL - 5, pal.floorStone, 'stone');
  g.clearBox(112, 57, 42, 128, 59, 92);

  g.box(A + 5, 102, C + 5, B - 5, 104, D_WALL - 5, pal.floorStone, 'stone');
  g.clearBox(42, 102, 32, 92, 104, 48);

  g.box(A + 5, 147, C + 5, B - 5, 149, D_WALL - 5, pal.floorSlate, 'stone');
  g.clearBox(32, 147, 66, 48, 149, 116);

  for (const cx of [58, 102]) {
    for (const cz of [58, 102]) {
      g.box(cx - 2, GRADE + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.stoneDarkFlat, 'stone');
      for (const yCap of [54, 99, 144, 186]) {
        g.box(cx - 3, yCap, cz - 3, cx + 3, yCap + 2, cz + 3, pal.trimFlat, 'ashlar');
      }
    }
  }

  for (let s = 0; s < 22; s++) {
    const sy = GRADE + 1 + s * 2;
    const sz = 88 - s * 2;
    g.box(114, sy, sz - 1, 126, sy + 1, sz, pal.timber, 'timber');
    if (s % 4 === 0) g.box(114, sy + 2, sz, 115, sy + 10, sz, pal.iron, 'iron');
  }
  for (let s = 0; s < 22; s++) {
    const sy = 60 + s * 2;
    const sx = 88 - s * 2;
    g.box(sx - 1, sy, 34, sx, sy + 1, 46, pal.timber, 'timber');
    if (s % 4 === 0) g.box(sx, sy + 2, 46, sx, sy + 10, 47, pal.iron, 'iron');
  }
  for (let s = 0; s < 22; s++) {
    const sy = 105 + s * 2;
    const sz = 68 + s * 2;
    g.box(34, sy, sz, 46, sy + 1, sz + 1, pal.timber, 'timber');
    if (s % 4 === 0) g.box(46, sy + 2, sz, 47, sy + 10, sz, pal.iron, 'iron');
  }

  // 4. Continuous story belt stringcourses, brass astral rings, stepped piers & corbelled cornice
  const frontW = semanticWallFrame(g, 'front', D_WALL, 'ashlar');
  const rearW = semanticWallFrame(g, 'rear', C, 'ashlar');
  const leftW = semanticWallFrame(g, 'left', A, 'ashlar');
  const rightW = semanticWallFrame(g, 'right', B, 'ashlar');

  for (const wf of [frontW, rearW, leftW, rightW]) {
    for (const yBelt of [56, 101, 146]) {
      wf(A - 2, yBelt, 0, B + 2, yBelt + 1, 3, pal.stoneDarkFlat, 'stone');
      wf(A - 2, yBelt + 2, 0, B + 2, yBelt + 3, 5, pal.trimFlat, 'ashlar');
      wf(A - 1, yBelt + 4, 1, B + 1, yBelt + 4, 4, pal.brassFlat, 'brass');
    }
    wf(A - 3, 186, 0, B + 3, 187, 3, pal.stoneDarkFlat, 'stone');
    wf(A - 3, 188, 0, B + 3, 190, 6, pal.trimFlat, 'ashlar');
    for (let u = A + 2; u <= B - 2; u += 8) {
      wf(u - 1, 182, 1, u + 1, 186, 4, pal.trimFlat, 'ashlar');
    }
    for (const pu of [28, 60, 100, 132]) {
      steppedPier(wf, { center: pu, base: GRADE + 1, spring: 55, half: 3, stone: pal.stoneDarkFlat, trim: pal.trimFlat });
      steppedPier(wf, { center: pu, base: 61, spring: 100, half: 3, stone: pal.stoneFlat, trim: pal.trimFlat });
      steppedPier(wf, { center: pu, base: 106, spring: 145, half: 3, stone: pal.stoneFlat, trim: pal.trimFlat });
      steppedPier(wf, { center: pu, base: 151, spring: 185, half: 3, stone: pal.stoneLightFlat, trim: pal.trimFlat });
      buildStarLantern(wf, pu, 179, 5, pal);
    }
  }

  // 5. FRONT FACADE (d = 136): Gothic arched entrance portico, threshold steps, 2F balcony, 4-story lancets
  g.clearBox(68, GRADE + 1, D_WALL - 6, 92, 48, D_WALL + 4);
  archRing(frontW, { center: MID, spring: 36, radius: 12, thickness: 4, depth: 5, stone: pal.stoneLightFlat, joint: pal.stoneDarkFlat, key: pal.brassFlat });
  // Dressed stone entrance threshold & stepped landing
  g.box(64, 0, D_WALL + 1, 96, GRADE, D_WALL + 9, pal.plinth, 'stone');
  g.box(66, GRADE - 1, D_WALL + 1, 94, GRADE, D_WALL + 6, pal.trimFlat, 'ashlar');
  g.box(68, GRADE, D_WALL + 1, 92, GRADE, D_WALL + 4, pal.floorStone, 'stone');
  // Brass celestial observatory dedication plaque beside portal
  frontW(57, 26, 3, 63, 33, 4, pal.brass, 'brass');
  buildStarLantern(frontW, 60, 44, 5, pal);
  buildStarLantern(frontW, 100, 44, 5, pal);
  // Wrought-iron banner bracket arms on Story 3 flanking piers (clear of lancets!)
  for (const pu of [60, 100]) {
    frontW(pu - 4, 154, 2, pu + 4, 155, 9, pal.iron, 'iron');
    frontW(pu - 1, 148, 2, pu + 1, 154, 4, pal.brassFlat, 'brass');
  }

  carveLancetWindow(g, 'front', D_WALL, 36, 52, 22, 48, pal, rawPanes, pushPane, true);
  carveLancetWindow(g, 'front', D_WALL, 108, 124, 22, 48, pal, rawPanes, pushPane, true);
  buildStargazingBalcony(frontW, 56, 104, 57, pal);
  carveLancetWindow(g, 'front', D_WALL, 36, 52, 66, 94, pal, rawPanes, pushPane, true);
  carveLancetWindow(g, 'front', D_WALL, 68, 92, 66, 95, pal, rawPanes, pushPane, true);
  carveLancetWindow(g, 'front', D_WALL, 108, 124, 66, 94, pal, rawPanes, pushPane, true);
  for (const [v0, v1] of [[111, 139], [155, 180]]) {
    carveLancetWindow(g, 'front', D_WALL, 36, 52, v0, v1, pal, rawPanes, pushPane, true);
    carveLancetWindow(g, 'front', D_WALL, 68, 92, v0, v1, pal, rawPanes, pushPane, true);
    carveLancetWindow(g, 'front', D_WALL, 108, 124, v0, v1, pal, rawPanes, pushPane, true);
  }

  // 6. REAR FACADE (c = 24): 4-story lancets + Story 3 telescope balcony
  buildStargazingBalcony(rearW, 56, 104, 102, pal);
  for (const [v0, v1] of [[22, 48], [66, 94], [111, 139], [155, 180]]) {
    carveLancetWindow(g, 'rear', C, 36, 52, v0, v1, pal, rawPanes, pushPane, true);
    carveLancetWindow(g, 'rear', C, 68, 92, v0, v1, pal, rawPanes, pushPane, true);
    carveLancetWindow(g, 'rear', C, 108, 124, v0, v1, pal, rawPanes, pushPane, true);
  }

  // 7. LEFT FACADE (a = 24): Attached alchemical distillation chimney with TRUE HOLLOW FLUE BORE + flanking lancets
  g.box(11, 0, 68, A, 60, 92, pal.plinth, 'stone');
  g.box(12, 61, 70, A, 148, 90, pal.stoneDark, 'stone');
  g.box(13, 149, 72, A, 214, 88, pal.stoneZY, 'ashlar');
  g.box(11, 213, 70, A + 1, 216, 90, pal.trimFlat, 'ashlar');
  for (const yb of [60, 105, 150, 190]) {
    g.box(11, yb, 69, A, yb + 2, 91, pal.brassFlat, 'brass');
  }
  g.clearBox(16, 20, 76, 20, 217, 84);
  g.clearBox(20, GRADE + 2, 76, A + 6, 34, 84);
  g.clearBox(20, 64, 76, A + 6, 78, 84);

  for (const [v0, v1] of [[22, 48], [66, 94], [111, 139], [155, 180]]) {
    carveLancetWindow(g, 'left', A, 36, 52, v0, v1, pal, rawPanes, pushPane, true);
    carveLancetWindow(g, 'left', A, 108, 124, v0, v1, pal, rawPanes, pushPane, true);
  }

  // 8. RIGHT FACADE (b = 136): Story 2 & Story 3 stargazing balconies + 4-story lancet bays
  buildStargazingBalcony(rightW, 56, 104, 57, pal);
  buildStargazingBalcony(rightW, 56, 104, 102, pal);
  for (const [v0, v1] of [[22, 48], [66, 94], [111, 139], [155, 180]]) {
    carveLancetWindow(g, 'right', B, 36, 52, v0, v1, pal, rawPanes, pushPane, true);
    carveLancetWindow(g, 'right', B, 68, 92, v0, v1, pal, rawPanes, pushPane, true);
    carveLancetWindow(g, 'right', B, 108, 124, v0, v1, pal, rawPanes, pushPane, true);
  }

  // 9. Octagonal patinated copper-and-slate observatory dome (y = 191..232) + 4 ocular dormers
  for (let y = 191; y <= 232; y++) {
    const t = (y - 191) / 41;
    const rad = Math.max(6, Math.round(56 * Math.cos(t * Math.PI * 0.47)));
    const oct = Math.round(rad * 1.414);
    for (let x = MID - rad; x <= MID + rad; x++) {
      for (let z = MID - rad; z <= MID + rad; z++) {
        const ax = Math.abs(x - MID);
        const az = Math.abs(z - MID);
        if (ax + az > oct) continue;
        const isShell = ax >= rad - 3 || az >= rad - 3 || ax + az >= oct - 3 || y >= 229;
        if (!isShell) continue;
        const isRib = Math.abs(ax - az) <= 1 || ax <= 1 || az <= 1;
        const isBand = y === 193 || y === 212 || y === 228;
        if (isBand) {
          g.set(x, y, z, pal.brassFlat, 'brass');
        } else if (isRib) {
          g.set(x, y, z, pal.copper, 'forged_metal');
        } else {
          g.set(x, y, z, pal.slateDomeA, 'tile');
        }
      }
    }
  }

  buildDomeDormer(g, 'front', D_WALL - 6, MID, 195, pal, rawPanes, pushPane);
  buildDomeDormer(g, 'rear', C + 6, MID, 195, pal, rawPanes, pushPane);
  buildDomeDormer(g, 'left', A + 6, MID, 195, pal, rawPanes, pushPane);
  buildDomeDormer(g, 'right', B - 6, MID, 195, pal, rawPanes, pushPane);

  // 10. Crowning Brass Pedestal Base (kinetic `orrery_spire_brass_ring` attaches cleanly atop y = 235)
  g.box(MID - 6, 230, MID - 6, MID + 6, 234, MID + 6, pal.brass, 'brass');
  g.box(MID - 4, 234, MID - 4, MID + 4, 236, MID + 4, pal.copperLight, 'forged_metal');

  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) / 2;
  const centerZ = (occ.minZ + occ.maxZ + 1) / 2;
  const toLocal = (gx, gy, gz) => [
    +((gx - centerX) * VS).toFixed(5),
    +((gy - GRADE) * VS).toFixed(5),
    +((gz - centerZ) * VS).toFixed(5),
  ];

  const glassPanes = rawPanes.map((p) => ({
    position: toLocal(p.gx, p.gy, p.gz),
    size: p.size,
    rotationY: p.rotY,
    tint: p.tint,
  }));

  const resolvedClothParts = Object.freeze([
    Object.freeze({
      id: 'astral_pennant_west',
      position: Object.freeze(toLocal(60, 144, D_WALL + 8)),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.45, 1.35]),
      tint: 0x2a4578,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      id: 'astral_pennant_east',
      position: Object.freeze(toLocal(100, 144, D_WALL + 8)),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.45, 1.35]),
      tint: 0x9b7838,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.4,
    }),
  ]);

  const yShift = -(GRADE * VS);
  const foundationMeta = {
    gradeCells: GRADE,
    minY: yShift,
    depthMeters: GRADE * VS,
    fullPerimeterGrounded: true,
  };
  const shellSpec = {
    stories: 4,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    hollowChimneyFlue: true,
  };

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts: resolvedClothParts,
    kineticParts,
    frontageSpec,
    moduleMeta,
    spec,
    groundOffsetY: yShift,
  });

  // Shift generated vertex buffers and bounds by -GRADE/16 (-0.875m) so grade sits at y = 0
  for (const buf of handle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
  }
  if (handle.bounds?.min && handle.bounds?.max) {
    handle.bounds.min.y = +(handle.bounds.min.y + yShift).toFixed(5);
    handle.bounds.max.y = +(handle.bounds.max.y + yShift).toFixed(5);
    handle.object3D.bounds = handle.bounds;
  }

  // Attach articulated kinetic submeshes (100% canonical semantic materials, zero undeclared keys)
  const orreryPivot = toLocal(MID, 245, MID);
  const shutterPivot = toLocal(MID, 219, MID + 24);
  const subHandles = [
    attachKineticChild(handle, 'orrery_spire_brass_ring', buildOrreryRingsGrid(pal), orreryPivot, ctx),
    attachKineticChild(handle, 'orrery_spire_dome_shutter', buildDomeShutterGrid(pal), shutterPivot, ctx),
  ];

  // Expand handle bounds cleanly to include crowning kinetic orrery spire
  if (handle.bounds?.max) {
    const spireTopY = +(orreryPivot[1] + 12 * VS).toFixed(5);
    if (spireTopY > handle.bounds.max.y) {
      handle.bounds.max.y = spireTopY;
      handle.object3D.bounds = handle.bounds;
    }
  }

  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const ch of node.children ?? []) {
          const hit = walk(ch);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    };
  }

  const baseDispose = handle.dispose?.bind(handle) ?? (() => {});
  handle.dispose = () => {
    for (const sh of subHandles) sh.dispose?.();
    baseDispose();
  };

  return handle;
}

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.2376, 16.675, 8.9876], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-1.7956, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-1.539, 0, 0], yaw: 0, sizeM: [0.93, 2.95, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-1.7956, 0, 0], yaw: 0, sizeM: [0.93, 2.95, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 2.75, 1.15]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_lab_hall', floorId: 0, kind: 'hall', x: -1.539, z: 0, hx: 1.6673, hz: 3.1113, floorY: 0, ceiling: 2.6 },
        { roomId: 'f0_reagent_vault', floorId: 0, kind: 'storage', x: 1.7073, z: 0, hx: 1.499, hz: 3.1113, floorY: 0, ceiling: 2.6 },
        { roomId: 'f1_observatory_loft', floorId: 1, kind: 'storage', x: -1.539, z: 0, hx: 1.6673, hz: 3.1113, floorY: 2.75, ceiling: 3.25 },
        { roomId: 'f1_study_chamber', floorId: 1, kind: 'bedroom', x: 1.7073, z: 0, hx: 1.499, hz: 3.1113, floorY: 2.75, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_lab_hall', to: 'f0_reagent_vault', points: [[-0.7053, 0, 0], [0.9578, 0, 0]] },
        { id: 'door_plan_primary_f1', kind: 'doorway', from: 'f1_observatory_loft', to: 'f1_study_chamber', points: [[-0.7053, 2.75, 0], [0.9578, 2.75, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_lab_hall', to: 'f1_observatory_loft' },
      ],
      targets: [
        { id: 'target_f0_lab_hall', kind: 'room', at: [-1.539, 0, 0] },
        { id: 'target_f0_reagent_vault', kind: 'room', at: [1.7073, 0, 0] },
        { id: 'target_f1_observatory_loft', kind: 'room', at: [-1.539, 2.75, 0] },
        { id: 'target_f1_study_chamber', kind: 'room', at: [1.7073, 2.75, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_lab_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 2.75, 1.15]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_lab_hall', floorId: 0, kind: 'hall', x: -1.7956, z: 0, hx: 1.4108, hz: 3.1113, floorY: 0, ceiling: 2.6 },
        { roomId: 'f0_reagent_vault', floorId: 0, kind: 'storage', x: 1.4508, z: 0, hx: 1.7556, hz: 3.1113, floorY: 0, ceiling: 2.6 },
        { roomId: 'f1_observatory_loft', floorId: 1, kind: 'storage', x: -1.7956, z: 0, hx: 1.4108, hz: 3.1113, floorY: 2.75, ceiling: 3.25 },
        { roomId: 'f1_study_chamber', floorId: 1, kind: 'bedroom', x: 1.4508, z: 0, hx: 1.7556, hz: 3.1113, floorY: 2.75, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_lab_hall', to: 'f0_reagent_vault', points: [[-1.0902, 0, 0], [0.573, 0, 0]] },
        { id: 'door_plan_alt_f1', kind: 'doorway', from: 'f1_observatory_loft', to: 'f1_study_chamber', points: [[-1.0902, 2.75, 0], [0.573, 2.75, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_lab_hall', to: 'f1_observatory_loft' },
      ],
      targets: [
        { id: 'target_f0_lab_hall', kind: 'room', at: [-1.7956, 0, 0] },
        { id: 'target_f0_reagent_vault', kind: 'room', at: [1.4508, 0, 0] },
        { id: 'target_f1_observatory_loft', kind: 'room', at: [-1.7956, 2.75, 0] },
        { id: 'target_f1_study_chamber', kind: 'room', at: [1.4508, 2.75, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_lab_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const id = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(id, ctx);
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
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    if (handle.object3D?.userData) {
      handle.object3D.userData.frontageSpec = frontageSpec;
    }
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : [0, 1.5, 0];
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (gp.axis === 'x' ? Math.PI / 2 : 0);
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : [0, yaw, 0];
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [0.5, 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : 0x8ea4a8;
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : [0, 2.0, 0];
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (cp.axis === 'x' ? Math.PI / 2 : 0);
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : [0, yaw, 0];
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [0.45, 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : 0x8b3a2e;
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'slide', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
    if (!Array.isArray(handle.clothParts) || !handle.clothParts.length) handle.clothParts = clothParts;
  }
  return handle;
}
export const buildVisual = build;
export default build;
