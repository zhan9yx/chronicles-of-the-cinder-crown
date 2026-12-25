/**
 * @file src/content/packs/buildings_civic/la02_master_luthier_music_conservatory.js
 * Unified Gold-Standard Mastercraft Module - `c1_civic_master_luthier_music_conservatory` (制琴大师音乐学院).
 *
 * V3 Mastercraft 2-story classical civic landmark at 1/16m lattice (`GRADE = 14`, `minY = -0.875m`):
 * - 100% canonical semantic materials (0 `matte_voxel` ID 29, 0 undeclared kinetic material keys).
 * - Orthogonal face-tangent ashlar/plaster/tonewood/terracotta/silk palettes with alternating corner quoins.
 * - Classical arched entrance portico, recessed showroom windows with 2-vox golden concert-hall glowing panes
 *   behind 2-vox walnut mullions (carved after outer frames), scalloped burgundy-cream silk awnings, musicians'
 *   balcony, deep recessed pediment with sculpted gilt Apollo Lyre & laurel relief, rear ribbed octagonal
 *   acoustic apse & tonewood seasoning galleries, copper downspouts, exposed walnut eave rafters,
 *   articulated kinetic `conservatory_tuningfork_vane` & `conservatory_lyre_sign`, and frozen `frontageSpec`.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_master_luthier_music_conservatory';

const VS = 1 / 16;
const W = 200;
const H = 200;
const D = 176;

const A = 18;
const B = 182;
const C = 34;
const D_WALL = 144;
const MID = 100;
const GRADE = 14;
const PLATE = 132;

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
  storyHeightsMeters: Object.freeze([3.375, 3.8125]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0,
    z: (D_WALL - 89) * VS,
    widthMeters: 30 * VS,
    heightMeters: 44 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_luthier_atelier_gallery',
      name: '一层名琴工坊与陈列大厅',
      story: 1,
      floorY: 0,
      ceilingY: 3.375,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - 89) * VS,
        maxZ: (D_WALL - 5 - 89) * VS,
      }),
    }),
    Object.freeze({
      id: 'second_acoustic_recital_hall',
      name: '二层雅乐独奏与合奏共鸣厅',
      story: 2,
      floorY: 3.5625,
      ceilingY: 7.375,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C - 12 - 89) * VS,
        maxZ: (D_WALL - 5 - 89) * VS,
      }),
    }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.375 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.475 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.375 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9956, y: 0.9, z: 0.145 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9956, y: 0.9, z: -0.555 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9956, y: 0.9, z: 0.145 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1616, y: 0, z: -0.1325 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1616, y: 0, z: -0.8325 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1616, y: 0, z: -0.1325 }), yaw: 6.2832 }),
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
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.475]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.9956, 0.9, -0.555]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.1616, 0, -0.8325]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'conservatory_tuningfork_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 11.25, 3.8125]),
    amplitude: 3.1416,
    speed: 0.34,
  }),
  Object.freeze({
    node: 'conservatory_lyre_sign',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([4.8125, 3.0, 4.4375]),
    amplitude: 0.22,
    speed: 0.62,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.0625,
  depthM: 9.25,
  storeyHeightsM: Object.freeze([3.375, 3.8125]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.8125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'street_primary',
      planeCoordM: 4.1875,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.0625,
      flushFace: false,
      cornerType: 'classical_portico_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'alley_service',
      planeCoordM: -4.625,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.0625,
      flushFace: false,
      cornerType: 'octagonal_acoustic_apse',
    }),
    Object.freeze({
      side: 'left',
      kind: 'street_secondary',
      planeCoordM: -5.5313,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.25,
      flushFace: false,
      cornerType: 'classical_pilaster_bay',
    }),
    Object.freeze({
      side: 'right',
      kind: 'street_secondary',
      planeCoordM: 5.5313,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.25,
      flushFace: false,
      cornerType: 'classical_pilaster_bay',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'primary_conservatory_portico',
      at: Object.freeze([0, 0, 4.475]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: +(30 * VS).toFixed(5),
      clearHeightM: +(44 * VS).toFixed(5),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_conservatory_main',
      minX: -5.375,
      maxX: 5.375,
      minZ: -3.6875,
      maxZ: 3.6875,
      baseY: -0.875,
      topY: 0.0,
      profile: 'stepped_classical_plinth',
    }),
    Object.freeze({
      id: 'plinth_conservatory_apse',
      minX: -2.0,
      maxX: 2.0,
      minZ: -4.625,
      maxZ: -3.25,
      baseY: -0.875,
      topY: 0.0,
      profile: 'octagonal_apse_base',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'conservatory_granite_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_weathered_harbor_plinth',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([-0.875, 0.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ground_rusticated_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.25, 3.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_recital_lime_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_warm_ivory_lime_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([3.375, 7.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_luthier_awning_west', kind: 'awning', at: Object.freeze([-3.1875, 3.0625, 4.1875]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.8125 }),
    Object.freeze({ id: 'fix_luthier_awning_east', kind: 'awning', at: Object.freeze([3.1875, 3.0625, 4.1875]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.8125 }),
    Object.freeze({ id: 'fix_luthier_lyre_sign', kind: 'sign_bracket', at: Object.freeze([4.8125, 3.0, 4.4375]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.4375 }),
    Object.freeze({ id: 'fix_musicians_balcony_lamp_w', kind: 'lantern', at: Object.freeze([-1.625, 6.625, 4.125]), normal: Object.freeze([0, 0, 1]), clearanceM: 6.375 }),
    Object.freeze({ id: 'fix_musicians_balcony_lamp_e', kind: 'lantern', at: Object.freeze([1.625, 6.625, 4.125]), normal: Object.freeze([0, 0, 1]), clearanceM: 6.375 }),
  ]),
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: '制琴大师音乐学院',
  nameEn: 'Master Luthier Music Conservatory',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  hasKineticParts: true,
  kineticParts,
  interactionSockets,
  atomicSpec,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'master_luthier_music_conservatory',
  category: 'building',
  stories: 2,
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

// Draw outer classical frames FIRST, carve arched opening AFTER, then install 2-vox golden concert-hall
// luminous glazing behind 2-vox varnished tonewood mullions so glazing and mullions survive LOD downsampling.
function carveArchedWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, { showDisplay = false } = {}) {
  const wf = semanticWallFrame(g, face, plane, 'ashlar');
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);
  const halfW = Math.floor((u1 - u0) / 2);
  const archR = Math.min(halfW, 8);
  const springY = v1 - archR;

  // 1. Molded sill, corbel brackets, jamb pilasters & archivolt hood FIRST
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim, 'ashlar');
  wf(u0 - 2, v0 - 6, 0, u0 + 1, v0 - 4, 3, pal.stoneDark, 'ashlar');
  wf(u1 - 1, v0 - 6, 0, u1 + 2, v0 - 4, 3, pal.stoneDark, 'ashlar');
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.trim, 'ashlar');
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.trim, 'ashlar');
  for (let u = u0; u <= u1; u++) {
    const du = u - uMid;
    const rise = du * du <= archR * archR ? Math.round(Math.sqrt(archR * archR - du * du)) : 0;
    const topY = springY + rise;
    wf(u, topY + 1, 0, u, topY + 3, 4, pal.trim, 'ashlar');
  }
  wf(uMid - 1, v1 + 1, 1, uMid + 1, v1 + 4, 5, pal.gold, 'brass');

  // 2. Carve arched opening cleanly AFTER frames
  for (let u = u0; u <= u1; u++) {
    const du = u - uMid;
    const rise = du * du <= archR * archR ? Math.round(Math.sqrt(archR * archR - du * du)) : 0;
    const topY = springY + rise;
    if (isSide) {
      const xA = Math.min(plane - sign * 5, plane + sign * 2);
      const xB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(xA, v0, u, xB, topY, u);
    } else {
      const zA = Math.min(plane - sign * 5, plane + sign * 2);
      const zB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(u, v0, zA, u, topY, zB);
    }
    // 2-vox recessed golden recital-hall glowing glazing (d = -4..-3)
    wf(u, v0 + 1, -4, u, topY, -3, pal.windowGlow, 'emissive_lamp');
  }

  // 3. Recessed 2-vox varnished luthier-wood mullions & fanlight spokes (d = -2..-1)
  const vMid = Math.round((v0 + springY) / 2);
  wf(uMid, v0, -2, uMid + 1, v1 - 1, -1, pal.timber, 'timber');
  wf(u0, vMid, -2, u1, vMid + 1, -1, pal.timber, 'timber');
  wf(u0, springY, -2, u1, springY + 1, -1, pal.timber, 'timber');
  wf(u0, v0, -2, u1, v0 + 1, -1, pal.timber, 'timber');

  // Optional ground-floor luthier showcase pedestal & sculpted miniature violin/lute silhouette inside sill
  if (showDisplay) {
    wf(uMid - 5, v0 + 1, -2, uMid + 5, v0 + 4, -1, pal.timber, 'timber');
    wf(uMid - 3, v0 + 5, -2, uMid + 3, v0 + 11, -2, pal.mapleFloor, 'timber');
    wf(uMid - 1, v0 + 12, -2, uMid + 1, v0 + 17, -2, pal.gold, 'brass');
  }

  // 4. Register true glass pane
  const uCenter = (u0 + u1) / 2;
  const vCenter = (v0 + springY + archR * 0.5) / 2;
  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (springY + archR * 0.5 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa8c6cf);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa8c6cf);
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 1, u + 1, v + 4, d + 1, pal.iron, 'forged_metal');
  wf(u, v + 2, d, u, v + 4, d, pal.gold, 'brass');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.gold, 'brass');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'forged_metal');
}

function buildRoofDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const wf = semanticWallFrame(g, face, plane, 'plaster');
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const halfW = 8;
  const hDormer = 16;

  // Outer dormer cheek walls, trim jambs & sill FIRST
  wf(uCenter - halfW, yBase, -8, uCenter + halfW, yBase + hDormer, 4, pal.plasterZY, 'plaster');
  wf(uCenter - halfW - 1, yBase, 3, uCenter - halfW + 1, yBase + hDormer, 5, pal.trim, 'ashlar');
  wf(uCenter + halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + hDormer, 5, pal.trim, 'ashlar');
  wf(uCenter - halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + 1, 6, pal.trim, 'ashlar');

  // Carve opening AFTER frame
  if (isSide) {
    const xA = Math.min(plane - sign * 6, plane + sign * 5);
    const xB = Math.max(plane - sign * 6, plane + sign * 5);
    g.clearBox(xA, yBase + 2, uCenter - halfW + 3, xB, yBase + hDormer - 2, uCenter + halfW - 3);
  } else {
    const zA = Math.min(plane - sign * 6, plane + sign * 5);
    const zB = Math.max(plane - sign * 6, plane + sign * 5);
    g.clearBox(uCenter - halfW + 3, yBase + 2, zA, uCenter + halfW - 3, yBase + hDormer - 2, zB);
  }

  // 2-vox golden pane + 2-vox walnut mullions
  wf(uCenter - halfW + 3, yBase + 2, 0, uCenter + halfW - 3, yBase + hDormer - 2, 1, pal.windowGlow, 'emissive_lamp');
  wf(uCenter, yBase + 2, 2, uCenter + 1, yBase + hDormer - 2, 3, pal.timber, 'timber');
  wf(uCenter - halfW + 3, yBase + 8, 2, uCenter + halfW - 3, yBase + 9, 3, pal.timber, 'timber');

  // Verdigris copper pitched dormer hood with gilt ridge trim
  for (let i = 0; i <= 8; i++) {
    const w = Math.max(0, halfW + 2 - i);
    const col = i === 8 ? pal.gold : pal.copper;
    wf(uCenter - w, yBase + hDormer + i, -9, uCenter + w, yBase + hDormer + i, 6, col, i === 8 ? 'brass' : 'forged_metal');
  }

  const spanW = (halfW * 2 - 5) * VS;
  const spanH = (hDormer - 4) * VS;
  const vCenter = yBase + hDormer / 2;
  const depthPlane = plane + sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa8c6cf);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa8c6cf);
  }
}

function stampCornerQuoins(g, pal) {
  const corners = [
    [A, C, 1, 1],
    [B, C, -1, 1],
    [A, D_WALL, 1, -1],
    [B, D_WALL, -1, -1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let y = GRADE + 4; y <= PLATE - 8; y += 6) {
      const longX = ((y - GRADE) / 6) % 2 === 0;
      const lenX = longX ? 5 : 3;
      const lenZ = longX ? 3 : 5;
      const x0 = Math.min(cx - sx, cx + sx * lenX);
      const x1 = Math.max(cx - sx, cx + sx * lenX);
      const z0 = Math.min(cz - sz, cz + sz * lenZ);
      const z1 = Math.max(cz - sz, cz + sz * lenZ);
      g.box(x0, y, z0, x1, y + 4, z1, pal.trim, 'ashlar');
    }
  }
}

// Kinetic submesh builders (100% canonical semantic materials, zero undeclared keys)
function buildTuningForkVaneGrid(pal) {
  const sg = grid(14, 18, 6, VS);
  // Vertical brass stem & orb
  sg.box(6, 0, 2, 7, 8, 3, pal.gold, 'brass');
  sg.box(5, 3, 1, 8, 5, 4, pal.copper, 'forged_metal');
  // U-shaped tuning-fork prongs + wind arrow
  sg.box(3, 8, 2, 10, 9, 3, pal.gold, 'brass');
  sg.box(3, 9, 2, 4, 17, 3, pal.gold, 'brass');
  sg.box(9, 9, 2, 10, 17, 3, pal.gold, 'brass');
  sg.box(1, 5, 2, 12, 6, 3, pal.iron, 'forged_metal');
  return sg;
}

function buildLyreSignGrid(pal) {
  const sg = grid(4, 16, 14, VS);
  // Dark iron hanging rings & walnut frame
  sg.box(1, 14, 3, 2, 15, 4, pal.iron, 'forged_metal');
  sg.box(1, 14, 9, 2, 15, 10, pal.iron, 'forged_metal');
  sg.box(1, 1, 1, 2, 13, 12, pal.timber, 'timber');
  // Framed burgundy lacquer backing + gilt lyre motif
  sg.box(0, 2, 2, 3, 12, 11, pal.awningRed, 'timber');
  sg.box(0, 3, 4, 3, 5, 9, pal.gold, 'brass');
  sg.box(0, 6, 4, 3, 10, 5, pal.gold, 'brass');
  sg.box(0, 6, 8, 3, 10, 9, pal.gold, 'brass');
  sg.box(0, 10, 4, 3, 11, 9, pal.gold, 'brass');
  sg.box(0, 6, 6, 3, 9, 7, pal.trim, 'brass');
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

  const pal = {
    plinth: paint('ashlar', 0x766d62, { plane: 'xy', courseH: 8, blockW: 20, mortar: false, variance: 0.045 }),
    stone: paint('ashlar', 0xd1bfa0, { plane: 'xy', courseH: 8, blockW: 18, variance: 0.05 }),
    stoneZY: paint('ashlar', 0xd1bfa0, { plane: 'zy', courseH: 8, blockD: 18, variance: 0.05 }),
    stoneDark: paint('ashlar', 0xa69275, { plane: 'xy', courseH: 8, blockW: 18, mortar: false, variance: 0.045 }),
    trim: paint('ashlar', 0xf0e1c4, { plane: 'xy', courseH: 8, blockW: 20, mortar: false, variance: 0.035 }),
    plaster: paint('plaster', 0xe8d9be, { plane: 'xy', variance: 0.045 }),
    plasterZY: paint('plaster', 0xe8d9be, { plane: 'zy', variance: 0.045 }),
    tympanum: paint('plaster', 0xdfd0b4, { plane: 'xy', variance: 0.04 }),
    timber: paint('timber', 0x6b3f26, { plane: 'xy', plankW: 8, plankLen: 40, variance: 0.04 }),
    mapleFloor: 0xb6844d,
    walnutFloor: 0x7a4d2a,
    tileRed: paint('tile', 0x9b4b38, { courseH: 8, blockW: 18, variance: 0.055 }),
    tileGold: paint('tile', 0xc78946, { courseH: 8, blockW: 18, variance: 0.05 }),
    copper: paint('tile', 0x457b6d, { courseH: 8, blockW: 16, variance: 0.05 }),
    gold: 0xd9ab45,
    iron: 0x2c2e33,
    awningRed: 0x8f2834,
    awningCream: 0xf2e8d4,
    lamp: () => 0xffd782,
    windowGlow: (x, y) => ((y % 8 === 0) ? 0xefba5e : 0xfbdf98),
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotY = 0, tint = 0xa8c6cf) => {
    list.push({ gx, gy, gz, size: [w, h], rotY, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [w, h], tint, pin: 'top', amplitude });
  };

  // 1. Deep stone foundation & sloped plinth (gy = 0 .. GRADE) across full main hall footprint
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 4, D_WALL + 4, pal.plinth, 'stone');
  g.box(A - 2, GRADE - 3, C - 2, B + 2, GRADE, D_WALL + 2, pal.stoneDark, 'ashlar');
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 3, D_WALL + 1, pal.trim, 'ashlar');

  // 2. Main 2-story classical conservatory masonry shell (orthogonal XY/ZY plaster & rusticated ashlar)
  g.box(A, GRADE + 1, D_WALL - 4, B, PLATE, D_WALL, pal.plaster, 'plaster');
  g.box(A, GRADE + 1, C, B, PLATE, C + 4, pal.plaster, 'plaster');
  g.box(A, GRADE + 1, C, A + 4, PLATE, D_WALL, pal.plasterZY, 'plaster');
  g.box(B - 4, GRADE + 1, C, B, PLATE, D_WALL, pal.plasterZY, 'plaster');

  // Rusticated ashlar ground-floor exterior cladding
  g.box(A, GRADE + 4, D_WALL - 1, B, 67, D_WALL, pal.stone, 'ashlar');
  g.box(A, GRADE + 4, C, B, 67, C + 1, pal.stone, 'ashlar');
  g.box(A, GRADE + 4, C, A + 1, 67, D_WALL, pal.stoneZY, 'ashlar');
  g.box(B - 1, GRADE + 4, C, B, 67, D_WALL, pal.stoneZY, 'ashlar');

  // Alternating dressed-stone corner quoins
  stampCornerQuoins(g, pal);

  // 3. Real 2-story walkable interior: parquet floor, classical columns, staircase & open acoustic apse stage
  for (let x = A + 5; x <= B - 5; x += 8) {
    for (let z = C + 5; z <= D_WALL - 5; z += 8) {
      const col = (((x - A) / 8 + (z - C) / 8) & 1) === 0 ? pal.mapleFloor : pal.walnutFloor;
      g.box(x, GRADE, z, Math.min(B - 5, x + 7), GRADE, Math.min(D_WALL - 5, z + 7), col, 'timber');
    }
  }
  g.box(A + 5, 69, C + 5, B - 5, 71, D_WALL - 5, pal.mapleFloor, 'timber');
  g.clearBox(138, 69, 44, 170, 71, 68);

  // 4 slender classical interior columns
  for (const cx of [66, 134]) {
    for (const cz of [68, 110]) {
      g.box(cx - 2, GRADE + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.stone, 'ashlar');
      for (const yCap of [66, 128]) {
        g.box(cx - 3, yCap, cz - 3, cx + 3, yCap + 2, cz + 3, pal.trim, 'ashlar');
      }
    }
  }

  // Walkable grand oak staircase (F1 -> F2)
  for (let step = 0; step < 28; step++) {
    const sy = GRADE + 1 + step * 2;
    const sx = 167 - step;
    g.box(sx, sy, 48, sx + 2, sy + 1, 64, pal.timber, 'timber');
    if (step % 4 === 0) g.box(sx, sy + 2, 64, sx + 1, sy + 11, 65, pal.gold, 'brass');
    g.box(sx, sy + 11, 64, sx + 2, sy + 12, 65, pal.timber, 'timber');
  }

  // 4. Molded horizontal belt courses, dentil eaves cornice & exposed walnut rafter tails on ALL 4 faces
  const frontW = semanticWallFrame(g, 'front', D_WALL, 'ashlar');
  const rearW = semanticWallFrame(g, 'rear', C, 'ashlar');
  const leftW = semanticWallFrame(g, 'left', A, 'ashlar');
  const rightW = semanticWallFrame(g, 'right', B, 'ashlar');

  for (const [wf, u0, u1] of [
    [frontW, A - 2, B + 2],
    [rearW, A - 2, B + 2],
    [leftW, C - 2, D_WALL + 2],
    [rightW, C - 2, D_WALL + 2],
  ]) {
    wf(u0, 68, 0, u1, 69, 3, pal.stoneDark, 'ashlar');
    wf(u0, 70, 0, u1, 72, 5, pal.trim, 'ashlar');
    wf(u0, 128, 0, u1, 130, 3, pal.stoneDark, 'ashlar');
    wf(u0, 131, 0, u1, 133, 6, pal.trim, 'ashlar');
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      wf(u - 1, 125, 1, u + 1, 129, 4, pal.trim, 'ashlar');
      wf(u, 130, 3, u + 1, 132, 7, pal.timber, 'timber');
    }
  }

  // 5. FRONT FACADE (d = 144): classical arched portico, silk awnings, musicians' balcony, banners & lyre pediment
  for (const px of [24, 74, 126, 176]) {
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: 67, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: 73, spring: 127, half: 3, stone: pal.stone, trim: pal.trim });
    buildLantern(frontW, px, 56, 5, pal);
    buildLantern(frontW, px, 120, 5, pal);
  }

  // Grand central arched entrance portico (unobstructed doorway) + broad stepped marble entry & bronze bollards
  g.clearBox(85, GRADE + 1, D_WALL - 6, 115, 58, D_WALL + 4);
  archRing(frontW, { center: MID, spring: 43, radius: 15, thickness: 4, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.gold });
  g.box(78, 0, D_WALL + 1, 122, GRADE, D_WALL + 10, pal.plinth, 'stone');
  g.box(80, GRADE - 1, D_WALL + 1, 120, GRADE, D_WALL + 7, pal.trim, 'ashlar');
  for (const bx of [81, 119]) {
    g.box(bx - 1, GRADE + 1, D_WALL + 7, bx + 1, GRADE + 9, D_WALL + 9, pal.stoneDark, 'ashlar');
    g.box(bx - 1, GRADE + 10, D_WALL + 7, bx + 1, GRADE + 11, D_WALL + 9, pal.gold, 'brass');
  }

  // Flanking ground-floor arched luthier showroom windows with burgundy & cream silk awnings & scroll brackets
  for (const [u0, u1] of [[34, 64], [136, 166]]) {
    carveArchedWindow(g, 'front', D_WALL, u0, u1, 22, 58, pal, rawPanes, pushPane, { showDisplay: true });
    for (let dStep = 1; dStep <= 8; dStep++) {
      const ay = 66 - Math.floor(dStep * 0.65);
      for (let u = u0 - 3; u <= u1 + 3; u++) {
        const stripe = Math.floor((u - u0) / 4) % 2 === 0 ? pal.awningRed : pal.awningCream;
        frontW(u, ay, dStep, u, ay + 1, dStep, stripe, 'silk');
      }
    }
    // Scalloped front valance trim on awning lip
    for (let u = u0 - 3; u <= u1 + 3; u += 2) {
      const stripe = Math.floor((u - u0) / 4) % 2 === 0 ? pal.awningRed : pal.gold;
      frontW(u, 60, 8, u, 60, 8, stripe, stripe === pal.gold ? 'brass' : 'silk');
    }
    frontW(u0 - 3, 58, 1, u0 - 2, 65, 6, pal.iron, 'forged_metal');
    frontW(u1 + 2, 58, 1, u1 + 3, 65, 6, pal.iron, 'forged_metal');
  }

  // Scrolled iron arm bracket on front-right street pier holding kinetic `conservatory_lyre_sign`
  frontW(174, 68, 2, 178, 70, 12, pal.iron, 'forged_metal');
  frontW(175, 63, 2, 177, 68, 6, pal.gold, 'brass');

  // Story 2 Front: projecting musicians' open-air recital balcony with corbels + 3 tall arched windows
  frontW(72, 70, 1, 128, 73, 10, pal.trim, 'ashlar');
  for (const cx of [76, 88, 100, 112, 124]) {
    frontW(cx - 1, 64, 1, cx + 1, 69, 8, pal.stoneDark, 'ashlar');
  }
  frontW(73, 86, 9, 127, 88, 10, pal.trim, 'ashlar');
  for (let bx = 74; bx <= 126; bx += 5) {
    frontW(bx, 74, 9, bx + 1, 85, 10, pal.trim, 'ashlar');
  }
  frontW(73, 88, 9, 75, 90, 10, pal.gold, 'brass');
  frontW(125, 88, 9, 127, 90, 10, pal.gold, 'brass');

  carveArchedWindow(g, 'front', D_WALL, 84, 116, 78, 120, pal, rawPanes, pushPane);
  carveArchedWindow(g, 'front', D_WALL, 36, 62, 78, 118, pal, rawPanes, pushPane);
  carveArchedWindow(g, 'front', D_WALL, 138, 164, 78, 118, pal, rawPanes, pushPane);

  // 4 flowing concert banners hung from gilt crossbars on front piers
  const frontBannerCols = [0x8f2834, 0x2d4868, 0x2d4868, 0x8f2834];
  const frontBannerXs = [24, 74, 126, 176];
  for (let i = 0; i < frontBannerXs.length; i++) {
    const bx = frontBannerXs[i];
    frontW(bx - 5, 110, 2, bx + 5, 111, 8, pal.gold, 'brass');
    pushCloth(rawCloths, bx, 97, D_WALL + 8, 0.68, 1.8, frontBannerCols[i], 0.06);
  }

  // 6. REAR FACADE (c = 34): projecting octagonal acoustic apse, tonewood seasoning galleries & copper downspouts
  const apseCx = MID;
  const apseR = 28;
  for (let z = 14; z <= C; z++) {
    const dz = C - z;
    const halfSpan = Math.round(Math.sqrt(Math.max(0, apseR * apseR - dz * dz * 1.15)));
    if (halfSpan < 8) continue;
    const x0 = apseCx - halfSpan;
    const x1 = apseCx + halfSpan;
    g.box(x0 - 2, 0, z, x1 + 2, GRADE, z, pal.plinth, 'stone');
    g.box(x0, GRADE + 1, z, x1, PLATE, z, z <= 18 ? pal.stone : pal.plaster, z <= 18 ? 'ashlar' : 'plaster');
    if (halfSpan > 6 && z > 19) {
      g.clearBox(x0 + 5, GRADE + 1, z, x1 - 5, 68, z);
      g.clearBox(x0 + 5, 72, z, x1 - 5, PLATE - 2, z);
      g.box(x0 + 5, 69, z, x1 - 5, 73, z, pal.mapleFloor, 'timber');
    }
    g.box(x0 - 1, 69, z, x1 + 1, 72, z, pal.trim, 'ashlar');
    g.box(x0 - 1, 130, z, x1 + 1, 133, z, pal.trim, 'ashlar');
  }
  g.clearBox(76, GRADE + 1, C - 2, 124, 68, C + 6);
  g.clearBox(76, 74, C - 2, 124, PLATE - 4, C + 6);

  // Central apse arched acoustic windows (F1 & F2) with 2-vox golden glowing panes & walnut mullions
  for (const [v0, v1] of [[24, 56], [80, 118]]) {
    g.box(88, v0 - 2, 15, 112, v0 - 1, 18, pal.trim, 'ashlar');
    g.box(88, v1 + 1, 15, 112, v1 + 2, 18, pal.trim, 'ashlar');
    g.clearBox(90, v0, 14, 110, v1, 24);
    g.box(90, v0, 18, 110, v1, 19, pal.windowGlow, 'emissive_lamp');
    g.box(100, v0, 16, 101, v1, 17, pal.timber, 'timber');
    g.box(90, Math.round((v0 + v1) * 0.5), 16, 110, Math.round((v0 + v1) * 0.5) + 1, 17, pal.timber, 'timber');
    pushPane(rawPanes, 100, (v0 + v1) / 2, 17, 21 * VS, (v1 - v0 + 1) * VS, 0, 0xa8c6cf);
  }
  // Stepped half-dome copper-and-terracotta roof over acoustic apse (y = 134..158) + gilt finial
  for (let y = 134; y <= 158; y++) {
    const t = (y - 134) / 24;
    const rad = Math.max(4, Math.round(29 * Math.cos(t * Math.PI * 0.48)));
    for (let z = C - rad; z <= C; z++) {
      const dz = C - z;
      const halfSpan = Math.round(Math.sqrt(Math.max(0, rad * rad - dz * dz * 1.15)));
      if (halfSpan < 2) continue;
      const isBand = y % 6 === 0;
      const col = isBand ? pal.copper : pal.tileRed;
      const mat = isBand ? 'forged_metal' : 'tile';
      g.box(apseCx - halfSpan, y, z, apseCx + halfSpan, y, z, col, mat);
    }
  }
  g.box(apseCx - 1, 159, C - 4, apseCx + 1, 164, C - 2, pal.gold, 'brass');

  // Rear flanking piers, copper rainwater downspouts, tonewood seasoning galleries & glowing windows
  for (const px of [24, 64, 136, 176]) {
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: 67, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: 73, spring: 127, half: 3, stone: pal.stone, trim: pal.trim });
    rearW(px - 1, 129, 4, px + 1, 131, 9, pal.copper, 'forged_metal');
    if (px === 24 || px === 176) {
      const pipeU = px === 24 ? px - 4 : px + 4;
      rearW(pipeU - 1, GRADE + 1, 1, pipeU + 1, 130, 3, pal.copper, 'forged_metal');
      rearW(pipeU - 2, 127, 1, pipeU + 2, 131, 4, pal.gold, 'brass');
    }
    buildLantern(rearW, px, 120, 5, pal);
  }
  // Flanking tonewood seasoning timber balconies on Story 2
  for (const [gx0, gx1] of [[28, 60], [140, 172]]) {
    rearW(gx0, 69, 1, gx1, 72, 9, pal.timber, 'timber');
    for (const sx of [gx0 + 3, Math.round((gx0 + gx1) / 2), gx1 - 3]) {
      rearW(sx - 1, 61, 1, sx + 1, 68, 7, pal.timber, 'timber');
    }
    rearW(gx0, 84, 8, gx1, 86, 9, pal.timber, 'timber');
    for (let bx = gx0 + 2; bx <= gx1 - 2; bx += 5) {
      rearW(bx, 73, 8, bx + 1, 83, 9, pal.timber, 'timber');
    }
    carveArchedWindow(g, 'rear', C, gx0 + 4, gx1 - 4, 24, 56, pal, rawPanes, pushPane);
    carveArchedWindow(g, 'rear', C, gx0 + 4, gx1 - 4, 80, 118, pal, rawPanes, pushPane);
  }
  pushCloth(rawCloths, 44, 76, C - 9, 0.65, 1.4, 0xc78946, 0.055);
  pushCloth(rawCloths, 156, 76, C - 9, 0.65, 1.4, 0xc78946, 0.055);

  // 7. LEFT (a = 18) & RIGHT (b = 182) FACADES: 4 stepped piers + 6 continuous deep-recessed arched windows per side
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    for (const pz of [40, 72, 106, 138]) {
      steppedPier(wf, { center: pz, base: GRADE + 1, spring: 67, half: 3, stone: pal.stoneZY, trim: pal.trim });
      steppedPier(wf, { center: pz, base: 73, spring: 127, half: 3, stone: pal.stoneZY, trim: pal.trim });
      buildLantern(wf, pz, 56, 5, pal);
      buildLantern(wf, pz, 120, 5, pal);
    }
    for (const [u0, u1] of [[46, 66], [78, 100], [112, 132]]) {
      carveArchedWindow(g, face, plane, u0, u1, 22, 58, pal, rawPanes, pushPane);
      carveArchedWindow(g, face, plane, u0, u1, 78, 120, pal, rawPanes, pushPane);
    }
  }

  // 8. Pitched polychrome terracotta roof with front classical recessed pediment & sculpted gilt Apollo Lyre relief
  const ridgeY = 182;
  const halfSpanX = (B - A) / 2 + 5;
  for (let x = A - 5; x <= B + 5; x++) {
    const dx = Math.abs(x - MID);
    const roofY = PLATE + 2 + Math.round((1 - dx / halfSpanX) * (ridgeY - PLATE - 2));
    const isGoldStripe = Math.floor(dx / 10) % 2 === 1;
    const roofCol = isGoldStripe ? pal.tileGold : pal.tileRed;
    // Keep pitched roof tiles cleanly behind front tympanum relief plane (z <= D_WALL + 4)
    g.box(x, roofY - 2, C - 5, x, roofY, D_WALL + 4, roofCol, 'tile');
    if (x >= A && x <= B && roofY > PLATE + 2) {
      // Recessed tympanum face (z = D_WALL - 4 .. D_WALL - 1) so pediment relief projects cleanly!
      g.box(x, PLATE + 1, D_WALL - 4, x, roofY - 2, D_WALL - 1, pal.tympanum, 'plaster');
      g.box(x, PLATE + 1, C, x, roofY - 2, C + 4, pal.plaster, 'plaster');
      // Molded raking pediment cornice on front gable
      g.box(x, roofY - 3, D_WALL, x, roofY, D_WALL + 4, pal.trim, 'ashlar');
      if (dx % 6 === 0 && roofY > PLATE + 6) {
        g.box(x, roofY - 5, D_WALL, x + 1, roofY - 4, D_WALL + 3, pal.stoneDark, 'ashlar');
      }
    }
  }
  // Classical corner acroteria finials on front pediment corners
  for (const ax of [A - 2, B + 2]) {
    g.box(ax - 2, PLATE + 3, D_WALL + 1, ax + 2, PLATE + 9, D_WALL + 4, pal.trim, 'ashlar');
    g.box(ax - 1, PLATE + 10, D_WALL + 2, ax + 1, PLATE + 13, D_WALL + 4, pal.gold, 'brass');
  }
  // Copper roof ridge cresting & apex pedestal for kinetic tuning-fork weathervane
  g.box(MID - 2, ridgeY, C - 5, MID + 2, ridgeY + 3, D_WALL + 4, pal.copper, 'forged_metal');
  g.box(MID - 2, ridgeY + 3, D_WALL - 1, MID + 2, ridgeY + 6, D_WALL + 3, pal.trim, 'ashlar');

  // Sculpted classical gilt Apollo Lyre & Laurel relief inside front pediment tympanum (y = 139..170)
  frontW(MID - 10, 140, 0, MID + 10, 147, 3, pal.gold, 'brass');
  frontW(MID - 4, 142, 3, MID + 4, 145, 4, pal.copper, 'forged_metal');
  for (let dy = 0; dy <= 18; dy++) {
    const t = dy / 18;
    const armX = Math.round(9 + Math.sin(t * Math.PI) * 5);
    frontW(MID - armX - 1, 148 + dy, 0, MID - armX + 1, 148 + dy, 3, pal.gold, 'brass');
    frontW(MID + armX - 1, 148 + dy, 0, MID + armX + 1, 148 + dy, 3, pal.gold, 'brass');
  }
  frontW(MID - 14, 165, 0, MID + 14, 167, 4, pal.gold, 'brass');
  for (const sx of [-6, -3, 0, 3, 6]) {
    frontW(MID + sx, 148, 1, MID + sx, 164, 2, pal.trim, 'brass');
  }
  // Flanking scrolled copper laurel branches in pediment corners
  for (const s of [-1, 1]) {
    frontW(MID + s * 20, 141, 0, MID + s * 34, 143, 2, pal.copper, 'forged_metal');
    frontW(MID + s * 24, 144, 0, MID + s * 30, 146, 2, pal.gold, 'brass');
  }

  // Exposed interior timber acoustic arch ribs under Story 2 ceiling
  for (const rz of [54, 89, 124]) {
    for (let x = A + 6; x <= B - 6; x++) {
      const dx = Math.abs(x - MID);
      const archY = PLATE + 1 + Math.round((1 - (dx / (halfSpanX - 6)) ** 2) * 34);
      g.box(x, archY - 2, rz - 1, x, archY, rz + 1, pal.timber, 'timber');
    }
  }

  // 3 ornate copper-hooded roof dormers on Left and Right roof slopes (6 dormer glassPanes)
  for (const dz of [56, 89, 122]) {
    buildRoofDormer(g, 'left', A + 14, dz, 142, pal, rawPanes, pushPane);
    buildRoofDormer(g, 'right', B - 14, dz, 142, pal, rawPanes, pushPane);
  }

  // Exact occupied center for glassPanes, clothParts & kinetic submesh alignment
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

  const clothParts = rawCloths.map((c) => ({
    position: toLocal(c.gx, c.gy, c.gz),
    size: c.size,
    tint: c.tint,
    pin: c.pin,
    amplitude: c.amplitude,
  }));

  const yShift = -(GRADE * VS);
  const foundationMeta = {
    gradeCells: GRADE,
    minY: yShift,
    depthMeters: GRADE * VS,
    fullPerimeterGrounded: true,
  };
  const shellSpec = {
    stories: 2,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  };

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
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

  // Attach articulated kinetic submeshes (canonical semantic materials, zero undeclared keys)
  const vanePivot = toLocal(MID, ridgeY + 14, D_WALL + 1);
  const signPivot = toLocal(176, 60, D_WALL + 10);
  const subHandles = [
    attachKineticChild(handle, 'conservatory_tuningfork_vane', buildTuningForkVaneGrid(pal), vanePivot, ctx),
    attachKineticChild(handle, 'conservatory_lyre_sign', buildLyreSignGrid(pal), signPivot, ctx),
  ];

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
  handle.object3D.userData.frontageSpec = frontageSpec;

  const baseDispose = handle.dispose.bind(handle);
  handle.dispose = () => {
    for (const sh of subHandles) sh.dispose?.();
    baseDispose();
  };

  return handle;
}

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.8626, 12.9875, 10.05], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.3542, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-2.0178, 0, 0], yaw: 0, sizeM: [0.93, 3.7, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-2.3542, 0, 0], yaw: 0, sizeM: [0.93, 3.7, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.5, 1.15]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_guard_chamber', floorId: 0, kind: 'hall', x: -2.0178, z: 0, hx: 2.186, hz: 3.515, floorY: 0, ceiling: 3.35 },
        { roomId: 'f0_watch_alcove', floorId: 0, kind: 'storage', x: 2.226, z: 0, hx: 1.9778, hz: 3.515, floorY: 0, ceiling: 3.35 },
        { roomId: 'f1_upper_landing', floorId: 1, kind: 'storage', x: -2.0178, z: 0, hx: 2.186, hz: 3.515, floorY: 3.5, ceiling: 3.25 },
        { roomId: 'f1_lookout_bay', floorId: 1, kind: 'bedroom', x: 2.226, z: 0, hx: 1.9778, hz: 3.515, floorY: 3.5, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_guard_chamber', to: 'f0_watch_alcove', points: [[-0.9248, 0, 0], [1.2371, 0, 0]] },
        { id: 'door_plan_primary_f1', kind: 'doorway', from: 'f1_upper_landing', to: 'f1_lookout_bay', points: [[-0.9248, 3.5, 0], [1.2371, 3.5, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_guard_chamber', to: 'f1_upper_landing' },
      ],
      targets: [
        { id: 'target_f0_guard_chamber', kind: 'room', at: [-2.0178, 0, 0] },
        { id: 'target_f0_watch_alcove', kind: 'room', at: [2.226, 0, 0] },
        { id: 'target_f1_upper_landing', kind: 'room', at: [-2.0178, 3.5, 0] },
        { id: 'target_f1_lookout_bay', kind: 'room', at: [2.226, 3.5, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_guard_chamber' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.5, 1.15]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_guard_chamber', floorId: 0, kind: 'hall', x: -2.3542, z: 0, hx: 1.8497, hz: 3.515, floorY: 0, ceiling: 3.35 },
        { roomId: 'f0_watch_alcove', floorId: 0, kind: 'storage', x: 1.8897, z: 0, hx: 2.3142, hz: 3.515, floorY: 0, ceiling: 3.35 },
        { roomId: 'f1_upper_landing', floorId: 1, kind: 'storage', x: -2.3542, z: 0, hx: 1.8497, hz: 3.515, floorY: 3.5, ceiling: 3.25 },
        { roomId: 'f1_lookout_bay', floorId: 1, kind: 'bedroom', x: 1.8897, z: 0, hx: 2.3142, hz: 3.515, floorY: 3.5, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_guard_chamber', to: 'f0_watch_alcove', points: [[-1.4294, 0, 0], [0.7326, 0, 0]] },
        { id: 'door_plan_alt_f1', kind: 'doorway', from: 'f1_upper_landing', to: 'f1_lookout_bay', points: [[-1.4294, 3.5, 0], [0.7326, 3.5, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_guard_chamber', to: 'f1_upper_landing' },
      ],
      targets: [
        { id: 'target_f0_guard_chamber', kind: 'room', at: [-2.3542, 0, 0] },
        { id: 'target_f0_watch_alcove', kind: 'room', at: [1.8897, 0, 0] },
        { id: 'target_f1_upper_landing', kind: 'room', at: [-2.3542, 3.5, 0] },
        { id: 'target_f1_lookout_bay', kind: 'room', at: [1.8897, 3.5, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_guard_chamber' }],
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
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
