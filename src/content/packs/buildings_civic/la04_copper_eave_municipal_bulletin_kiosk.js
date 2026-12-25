/**
 * @file src/content/packs/buildings_civic/la04_copper_eave_municipal_bulletin_kiosk.js
 * Unified Gold-Standard Mastercraft Module - `c5_civ_copper_eave_municipal_bulletin_kiosk` (铜瓦飞檐市政布告阅报亭配街灯长凳).
 *
 * V3 Mastercraft walk-in municipal street shelter at 1/16m lattice (`GRADE = 14`, `minY = -0.875m`):
 * - 100% canonical semantic materials (0 `matte_voxel` ID 29, 0 undeclared kinetic material keys).
 * - Chamfered dressed granite plaza plinth with subtle ground-contact damp weathering, inlaid
 *   courtyard threshold steps, walk-in front & rear arched portals with brass keystones, carved
 *   oak showcase frames enclosing rich multi-toned pinned parchment notices, dark-ink headings,
 *   crimson & emerald wax seals, brass tacks, and warm under-hood reading light strips.
 * - Sweeping double-tier upturned flying-eave verdigris copper hip roof (`tile` + `forged_metal`
 *   + `brass` hip ridges), exposed carved oak rafters, warm hanging brass eaves-lanterns, glazed
 *   clerestory cupola with glowing interior beacon chandelier, sculpted oak-and-stone reading
 *   benches, fluted wrought-iron streetlamps, 4 municipal banners, and an articulated crowning
 *   kinetic `kiosk_cupola_weathervane` (`mode: 'rotate'`).
 * - Preserves all v1 `interactionSockets`, `atomicSpec` (strict 3-key whitelist), `roomKit`, and
 *   exports frozen pure-data `frontageSpec` (all 10 fields) across all descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_copper_eave_municipal_bulletin_kiosk';

const VS = 1 / 16;
const W = 144;
const H = 160;
const D = 144;

const A = 24;
const B = 120;
const C = 24;
const D_WALL = 120;
const MID = 72;
const GRADE = 14;
const PLATE = 76;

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
  storyHeightsMeters: Object.freeze([3.875]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 2 * VS,
    z: (D_WALL - MID) * VS,
    widthMeters: 24 * VS,
    heightMeters: 42 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'municipal_reading_shelter_hall',
      name: '市政布告阅报避雨亭内厅',
      story: 1,
      floorY: 2 * VS,
      ceilingY: (PLATE - GRADE) * VS,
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
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 4.5313 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 3.6313 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 4.5313 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.6806, y: 1.025, z: 0.2462 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.6806, y: 1.025, z: -0.4538 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.6806, y: 1.025, z: 0.2462 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.7941, y: 0.125, z: 0.0194 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.7941, y: 0.125, z: -0.6806 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.7941, y: 0.125, z: 0.0194 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.525, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.525, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.525, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0.125, 3.6313]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.6806, 1.025, -0.4538]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([0.7941, 0.125, -0.6806]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.525, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'kiosk_cupola_weathervane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 8.8125, 0]),
    speed: 0.36,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 7.5625,
  depthM: 7.5625,
  storeyHeightsM: Object.freeze([3.875]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.25,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'plaza_street_kiosk',
      planeCoordM: 3.7813,
      normal: Object.freeze([0, 0, 1]),
      spanM: 7.5625,
      flushFace: false,
      cornerType: 'freestanding_plaza_kiosk',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'plaza_street_kiosk',
      planeCoordM: -3.7813,
      normal: Object.freeze([0, 0, -1]),
      spanM: 7.5625,
      flushFace: false,
      cornerType: 'freestanding_plaza_kiosk',
    }),
    Object.freeze({
      side: 'left',
      kind: 'bench_reading_flank',
      planeCoordM: -3.7813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.5625,
      flushFace: false,
      cornerType: 'freestanding_plaza_kiosk',
    }),
    Object.freeze({
      side: 'right',
      kind: 'bench_reading_flank',
      planeCoordM: 3.7813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.5625,
      flushFace: false,
      cornerType: 'freestanding_plaza_kiosk',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'kiosk_south_walkin_portal',
      at: Object.freeze([0, 0.125, 3.6313]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(42 * VS).toFixed(4),
      thresholdY: 0.125,
    }),
    Object.freeze({
      socketId: 'sock_kiosk_rear_portal',
      portId: null,
      role: 'kiosk_north_walkin_portal',
      at: Object.freeze([0, 0.125, -3.6313]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(42 * VS).toFixed(4),
      thresholdY: 0.125,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_municipal_kiosk_plaza',
      minX: -3.75,
      maxX: 3.75,
      minZ: -3.75,
      maxZ: 3.75,
      baseY: -0.875,
      topY: 0.125,
      profile: 'chamfered_granite_plaza_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'chamfered_granite_plinth',
      coordMode: 'wall_uv',
      materialKey: 'stone',
      layerHint: 'dressed_plaza_granite',
    }),
    Object.freeze({
      zone: 'kiosk_wainscot_and_piers',
      coordMode: 'wall_uv',
      materialKey: 'ashlar',
      layerHint: 'warm_civic_limestone',
    }),
    Object.freeze({
      zone: 'kiosk_upper_plaster',
      coordMode: 'wall_uv',
      materialKey: 'plaster',
      layerHint: 'cream_civic_lime_plaster',
    }),
    Object.freeze({
      zone: 'flying_eave_copper_roof',
      coordMode: 'wall_triplanar',
      materialKey: 'tile',
      layerHint: 'verdigris_standing_seam_copper',
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_kiosk_streetlamp_sw', kind: 'streetlamp', at: Object.freeze([-3.4375, 3.4375, 3.4375]), normal: Object.freeze([0, 1, 0]), clearanceM: 3.0 }),
    Object.freeze({ id: 'fix_kiosk_streetlamp_se', kind: 'streetlamp', at: Object.freeze([3.4375, 3.4375, 3.4375]), normal: Object.freeze([0, 1, 0]), clearanceM: 3.0 }),
    Object.freeze({ id: 'fix_kiosk_eave_lantern_front_w', kind: 'lantern', at: Object.freeze([-1.0, 2.875, 3.3125]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.5 }),
    Object.freeze({ id: 'fix_kiosk_eave_lantern_front_e', kind: 'lantern', at: Object.freeze([1.0, 2.875, 3.3125]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.5 }),
    Object.freeze({ id: 'fix_kiosk_cupola_vane', kind: 'finial_vane', at: Object.freeze([0, 8.8125, 0]), normal: Object.freeze([0, 1, 0]), clearanceM: 8.5 }),
  ]),
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: '铜瓦飞檐市政布告阅报亭配街灯长凳',
  nameEn: 'Copper-Eave Municipal Bulletin Kiosk',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  hasKineticParts: true,
  kineticParts,
  interactionSockets,
  atomicSpec,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'copper_eave_municipal_bulletin_kiosk',
  category: 'building',
  stories: 1,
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

function carveBulletinCase(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, seed = 0) {
  const wf = semanticWallFrame(g, face, plane, 'ashlar');
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // 1. Deep molded stone reading sill & corbel brackets + carved oak outer frame first
  wf(u0 - 2, v0 - 3, -1, u1 + 2, v0 - 1, 5, pal.trim, 'ashlar');
  wf(u0 - 1, v0 - 6, 0, u0 + 1, v0 - 4, 4, pal.stoneDark, 'stone');
  wf(u1 - 1, v0 - 6, 0, u1 + 1, v0 - 4, 4, pal.stoneDark, 'stone');
  wf(u0 - 2, v0, -1, u0 - 1, v1 + 1, 3, pal.timberDark, 'timber');
  wf(u1 + 1, v0, -1, u1 + 2, v1 + 1, 3, pal.timberDark, 'timber');
  // Copper rain-hood drip cap with gilt header bar
  wf(u0 - 2, v1 + 1, -1, u1 + 2, v1 + 3, 5, pal.copper, 'forged_metal');
  wf(u0 - 1, v1 + 4, 0, u1 + 1, v1 + 4, 4, pal.gold, 'brass');

  // 2. Carve deep recessed showcase cavity cleanly
  if (isSide) {
    const xA = Math.min(plane - sign * 4, plane + sign * 2);
    const xB = Math.max(plane - sign * 4, plane + sign * 2);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 4, plane + sign * 2);
    const zB = Math.max(plane - sign * 4, plane + sign * 2);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // 3. Recessed cork/cedar bulletin pinboard backing (lower 65%) leaving upper clerestory open/see-through
  const uMid = Math.round((u0 + u1) / 2);
  const boardTop = v0 + 22;
  wf(u0, v0, -4, u1, boardTop, -4, pal.corkBoard, 'timber');
  // Warm reading lamp strip tucked neatly beneath the top rain hood
  wf(u0 + 2, v1, -1, u1 - 2, v1, -1, pal.lamp, 'emissive_lamp');

  // 4. Micro-voxel readable pinned parchment notices, ink headings, colored wax seals & brass tacks!
  const sheets = [
    { a: u0 + 2, b: uMid - 2, y0: v0 + 10, y1: boardTop - 2, col: pal.parchmentBright, seal: pal.sealRed },
    { a: uMid + 2, b: u1 - 2, y0: v0 + 11, y1: boardTop - 2, col: pal.parchmentWarm, seal: pal.sealEmerald },
    { a: u0 + 3, b: uMid - 2, y0: v0 + 2, y1: v0 + 8, col: pal.parchmentAged, seal: pal.sealGold },
    { a: uMid + 2, b: u1 - 3, y0: v0 + 2, y1: v0 + 9, col: pal.parchmentBright, seal: pal.sealRed },
  ];
  for (let i = 0; i < sheets.length; i++) {
    const s = sheets[i];
    if (s.b - s.a < 2 || s.y1 - s.y0 < 3) continue;
    const altCol = (i + seed) % 3 === 0 ? pal.parchmentBright : ((i + seed) % 3 === 1 ? pal.parchmentWarm : pal.parchmentAged);
    wf(s.a, s.y0, -3, s.b, s.y1, -3, altCol, 'plaster');
    // Dark ink proclamation title & fine body text bars
    if (s.b - s.a >= 4) {
      wf(s.a + 1, s.y1 - 2, -3, s.b - 1, s.y1 - 2, -3, pal.inkDark, 'plaster');
      if (s.y1 - s.y0 >= 6) {
        wf(s.a + 1, s.y1 - 4, -3, s.b - 2, s.y1 - 4, -3, pal.inkMid, 'plaster');
        wf(s.a + 1, s.y1 - 6, -3, s.b - 1, s.y1 - 6, -3, pal.inkMid, 'plaster');
      }
    }
    // Crisp wax seal & brass pin at top edge
    wf(s.b - 2, s.y0 + 1, -2, s.b - 1, s.y0 + 2, -2, s.seal, 'glaze');
    wf(Math.round((s.a + s.b) * 0.5), s.y1, -2, Math.round((s.a + s.b) * 0.5), s.y1, -2, pal.gold, 'brass');
  }

  // 5. Carved oak & brass central muntin + horizontal transom rail in front of pinboard
  wf(uMid, v0, -1, uMid, v1, 0, pal.timberDark, 'timber');
  wf(u0, boardTop + 1, -1, u1, boardTop + 1, 0, pal.gold, 'brass');

  // 6. Register true transparent weatherproof glass pane
  const uCenter = (u0 + u1) / 2;
  const vCenter = (v0 + v1) / 2;
  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (v1 - v0 + 1) * VS;
  const depthPlane = plane - sign * 1;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa8d0de);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa8d0de);
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 1, u + 1, v + 4, d + 1, pal.iron, 'iron');
  wf(u, v + 2, d, u, v + 4, d, pal.gold, 'brass');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.copper, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'iron');
}

function buildStreetlamp(g, lx, lz, pal) {
  g.box(lx - 3, 0, lz - 3, lx + 3, GRADE + 4, lz + 3, pal.plinth, 'stone');
  g.box(lx - 2, GRADE + 5, lz - 2, lx + 2, GRADE + 10, lz + 2, pal.iron, 'forged_metal');
  g.box(lx - 1, GRADE + 11, lz - 1, lx + 1, 64, lz + 1, pal.iron, 'iron');
  g.box(lx - 2, 42, lz - 2, lx + 2, 44, lz + 2, pal.gold, 'brass');
  g.box(lx - 3, 56, lz, lx + 3, 57, lz, pal.iron, 'iron');
  g.box(lx - 3, 64, lz - 3, lx + 3, 65, lz + 3, pal.iron, 'iron');
  g.box(lx - 2, 66, lz - 2, lx + 2, 71, lz + 2, pal.lamp, 'emissive_lamp');
  for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    g.box(lx + dx, 66, lz + dz, lx + dx, 71, lz + dz, pal.iron, 'iron');
  }
  g.box(lx - 3, 72, lz - 3, lx + 3, 73, lz + 3, pal.copper, 'forged_metal');
  g.box(lx - 2, 74, lz - 2, lx + 2, 74, lz + 2, pal.copperLight, 'forged_metal');
  g.box(lx - 1, 75, lz - 1, lx + 1, 77, lz + 1, pal.gold, 'brass');
}

function buildReadingBench(g, side, pal) {
  const isLeft = side === 'left';
  const bx0 = isLeft ? 13 : 123;
  const bx1 = isLeft ? 21 : 131;
  const z0 = 54;
  const z1 = 90;
  for (const lz of [z0 + 2, MID, z1 - 2]) {
    g.box(bx0, 0, lz - 2, bx1, GRADE + 6, lz + 2, pal.stoneDark, 'stone');
    g.box(bx0 - 1, GRADE + 5, lz - 2, bx1 + 1, GRADE + 6, lz + 2, pal.trim, 'ashlar');
  }
  // Slatted carved oak bench seat with subtle slat rhythm
  g.box(bx0, GRADE + 7, z0, bx1, GRADE + 8, z1, pal.timber, 'timber');
  const backX0 = isLeft ? bx1 - 1 : bx0;
  const backX1 = isLeft ? bx1 : bx0 + 1;
  g.box(backX0, GRADE + 9, z0, backX1, GRADE + 16, z1, pal.timber, 'timber');
  g.box(backX0, GRADE + 12, z0, backX1, GRADE + 12, z1, pal.timberDark, 'timber');
  g.box(backX0, GRADE + 17, z0 - 1, backX1, GRADE + 17, z1 + 1, pal.gold, 'brass');
  for (const az of [z0, z1]) {
    g.box(bx0, GRADE + 9, az, bx1, GRADE + 12, az, pal.iron, 'iron');
    g.box(bx0, GRADE + 13, az, bx1, GRADE + 13, az, pal.gold, 'brass');
  }
}

// Kinetic Submesh: Articulated Crowning Brass Civic Weathervane (compact canonical grid)
function buildCupolaWeathervaneGrid(pal) {
  const sg = grid(14, 14, 14, VS);
  const c = 7;
  sg.box(c - 1, 0, c - 1, c, 12, c, pal.gold, 'brass');
  sg.box(c - 2, 1, c - 2, c + 1, 3, c + 1, pal.gold, 'brass');
  // Cardinal crossbars & civic directional arrow banner
  sg.box(2, 5, c - 1, 12, 6, c, pal.iron, 'forged_metal');
  sg.box(c - 1, 5, 2, c, 6, 12, pal.iron, 'forged_metal');
  sg.box(2, 8, c - 1, 12, 10, c, pal.gold, 'brass');
  sg.box(10, 7, c - 1, 13, 11, c, pal.gold, 'brass');
  sg.box(1, 9, c - 1, 3, 12, c, pal.copperLight, 'forged_metal');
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

  // Rich orthogonal civic kiosk palettes (0 matte_voxel!)
  const plinthBase = paint('ashlar', 0x6f6b64, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.055 });
  const plinthDamp = paint('ashlar', 0x52514b, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.05 });
  const pal = {
    plinth: (x, y, z) => (y <= 6 + Math.round(Math.sin(x * 0.2 + z * 0.2) * 1.5) ? plinthDamp(x, y, z) : plinthBase(x, y, z)),
    plazaTop: paint('ashlar', 0x868178, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.05 }),
    stoneXY: paint('ashlar', 0xd1c3aa, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.055 }),
    stoneZY: paint('ashlar', 0xd1c3aa, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.055 }),
    stone: paint('ashlar', 0xd1c3aa, { courseH: 6, blockW: 14, variance: 0.05 }),
    stoneDark: paint('ashlar', 0x9e917b, { courseH: 6, blockW: 14, variance: 0.055 }),
    trim: paint('ashlar', 0xeee2ca, { courseH: 6, blockW: 14, variance: 0.04 }),
    plaster: paint('plaster', 0xe6dac2, { variance: 0.045 }),
    floorLight: paint('ashlar', 0xd7cbb5, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.04 }),
    floorDark: paint('ashlar', 0xa69b88, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.04 }),
    timber: paint('timber', 0x6c4328, { plankW: 6, variance: 0.055 }),
    timberDark: paint('timber', 0x4b2e1b, { plankW: 6, variance: 0.05 }),
    corkBoard: paint('timber', 0x7c5b3e, { plankW: 8, variance: 0.06 }),
    copperTile: paint('tile', 0x3a796b, { courseH: 5, blockW: 12, variance: 0.06 }),
    copperLightTile: paint('tile', 0x4f9484, { courseH: 5, blockW: 12, variance: 0.055 }),
    copperDarkTile: paint('tile', 0x2b5d52, { courseH: 5, blockW: 12, variance: 0.05 }),
    copper: paint('metal', 0x3b786a, { variance: 0.05 }),
    copperLight: paint('metal', 0x529484, { variance: 0.045 }),
    iron: paint('metal', 0x292d34, { variance: 0.04 }),
    gold: paint('metal', 0xd9aa42, { variance: 0.045 }),
    parchmentBright: 0xf6eed6,
    parchmentWarm: 0xe8d9b5,
    parchmentAged: 0xdcc69a,
    inkDark: 0x3b3127,
    inkMid: 0x645746,
    sealRed: 0xb22e36,
    sealEmerald: 0x2c6e54,
    sealGold: 0xc89832,
    lamp: 0xffd782,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotY = 0, tint = 0xa8d0de) => {
    list.push({ gx, gy, gz, size: [w, h], rotY, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [w, h], tint, pin: 'top', amplitude });
  };

  // 1. Chamfered granite stone plaza plinth & stepped kiosk terrace (gy = 0 .. GRADE + 2)
  g.box(12, 0, 12, 132, GRADE - 2, 132, pal.plinth, 'stone');
  g.box(13, GRADE - 1, 13, 131, GRADE, 131, pal.plazaTop, 'stone');
  // Dressed beveled coping curb around plaza edge
  g.box(12, GRADE - 1, 12, 132, GRADE, 14, pal.trim, 'ashlar');
  g.box(12, GRADE - 1, 130, 132, GRADE, 132, pal.trim, 'ashlar');
  g.box(12, GRADE - 1, 12, 14, GRADE, 132, pal.trim, 'ashlar');
  g.box(130, GRADE - 1, 12, 132, GRADE, 132, pal.trim, 'ashlar');
  // Raised chamfered kiosk terrace & inlaid stone checker floor at y = 16
  g.box(19, GRADE + 1, 19, 125, GRADE + 2, 125, pal.stoneDark, 'ashlar');
  g.box(18, GRADE + 1, 18, 126, GRADE + 1, 126, pal.trim, 'ashlar');
  // Front & rear portal stone entry threshold steps
  g.box(58, GRADE + 1, D_WALL + 1, 86, GRADE + 1, D_WALL + 8, pal.trim, 'ashlar');
  g.box(60, GRADE + 2, D_WALL + 1, 84, GRADE + 2, D_WALL + 5, pal.trim, 'ashlar');
  g.box(58, GRADE + 1, C - 8, 86, GRADE + 1, C - 1, pal.trim, 'ashlar');
  g.box(60, GRADE + 2, C - 5, 84, GRADE + 2, C - 1, pal.trim, 'ashlar');

  for (let x = A + 4; x <= B - 4; x += 8) {
    for (let z = C + 4; z <= D_WALL - 4; z += 8) {
      const col = (((x - A) / 8 + (z - C) / 8) & 1) === 0 ? pal.floorLight : pal.floorDark;
      g.box(x, GRADE + 2, z, Math.min(B - 4, x + 7), GRADE + 2, Math.min(D_WALL - 4, z + 7), col, 'stone');
    }
  }

  // 2. Kiosk masonry walls (hollow walk-in interior y = 17..74)
  g.box(A, GRADE + 2, C, B, PLATE, D_WALL, pal.plaster, 'plaster');
  g.clearBox(A + 5, GRADE + 3, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  // Lower rusticated dressed stone wainscot on all 4 facades
  g.box(A, GRADE + 3, D_WALL - 1, B, 34, D_WALL, pal.stoneXY, 'ashlar');
  g.box(A, GRADE + 3, C, B, 34, C + 1, pal.stoneXY, 'ashlar');
  g.box(A, GRADE + 3, C, A + 1, 34, D_WALL, pal.stoneZY, 'ashlar');
  g.box(B - 1, GRADE + 3, C, B, 34, D_WALL, pal.stoneZY, 'ashlar');

  // Interior coffered carved oak ceiling rafters & warm central pendant lantern
  g.box(A + 4, PLATE - 3, MID - 2, B - 4, PLATE - 1, MID + 2, pal.timberDark, 'timber');
  g.box(MID - 2, PLATE - 3, C + 4, MID + 2, PLATE - 1, D_WALL - 4, pal.timberDark, 'timber');
  g.box(MID - 2, PLATE - 9, MID - 2, MID + 2, PLATE - 5, MID + 2, pal.lamp, 'emissive_lamp');
  g.box(MID - 1, PLATE - 5, MID - 1, MID + 1, PLATE - 2, MID + 1, pal.gold, 'brass');

  // 3. Four-face stepped stone piers, carved oak corbel brackets, eaves cornice & lanterns
  const frontW = semanticWallFrame(g, 'front', D_WALL, 'ashlar');
  const rearW = semanticWallFrame(g, 'rear', C, 'ashlar');
  const leftW = semanticWallFrame(g, 'left', A, 'ashlar');
  const rightW = semanticWallFrame(g, 'right', B, 'ashlar');

  for (const wf of [frontW, rearW, leftW, rightW]) {
    for (const pu of [28, 56, 88, 116]) {
      steppedPier(wf, { center: pu, base: GRADE + 3, spring: 68, half: 3, stone: pal.stone, trim: pal.trim });
      for (let i = 0; i < 6; i++) {
        wf(pu - 1, 66 + i, 1, pu + 1, 67 + i, 3 + i, pal.timberDark, 'timber');
      }
      buildLantern(wf, pu, 60, 5, pal);
    }
    wf(A - 2, 71, 0, B + 2, 73, 3, pal.stoneDark, 'stone');
    wf(A - 3, 74, 0, B + 3, 76, 6, pal.trim, 'ashlar');
    // Exposed oak eave rafter tails beneath flying copper roof
    for (let u = A - 2; u <= B + 2; u += 6) {
      wf(u, 74, 4, u + 1, 76, 9, pal.timber, 'timber');
    }
  }

  // 4. FRONT (d = 120) & REAR (c = 24): unobstructed walk-in portals + flanking bulletin cases
  for (const [face, plane, wf, isFront] of [
    ['front', D_WALL, frontW, true],
    ['rear', C, rearW, false],
  ]) {
    const zClear0 = isFront ? D_WALL - 6 : C - 4;
    const zClear1 = isFront ? D_WALL + 4 : C + 6;
    g.clearBox(61, GRADE + 3, zClear0, 83, 58, zClear1);
    archRing(wf, { center: MID, spring: 48, radius: 11, thickness: 4, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.gold });
    carveBulletinCase(g, face, plane, 33, 51, 25, 58, pal, rawPanes, pushPane, isFront ? 0 : 1);
    carveBulletinCase(g, face, plane, 93, 111, 25, 58, pal, rawPanes, pushPane, isFront ? 2 : 0);
  }

  // 5. LEFT (a = 24) & RIGHT (b = 120): 3 deep recessed oak-framed bulletin & newspaper cases per side
  for (const [face, plane, seedBase] of [['left', A, 1], ['right', B, 2]]) {
    carveBulletinCase(g, face, plane, 33, 51, 25, 58, pal, rawPanes, pushPane, seedBase);
    carveBulletinCase(g, face, plane, 61, 83, 25, 58, pal, rawPanes, pushPane, seedBase + 1);
    carveBulletinCase(g, face, plane, 93, 111, 25, 58, pal, rawPanes, pushPane, seedBase + 2);
  }

  // 6. Outdoor Reading Benches & Twin Fluted Wrought-Iron Streetlamps
  buildReadingBench(g, 'left', pal);
  buildReadingBench(g, 'right', pal);
  buildStreetlamp(g, 17, 127, pal);
  buildStreetlamp(g, 127, 127, pal);

  // 7. 4 Flowing Municipal Banners mounted on gilded iron arms
  frontW(51, 66, 2, 61, 67, 8, pal.gold, 'brass');
  pushCloth(rawCloths, 56, 54, D_WALL + 8, 0.62, 1.55, 0x244c7a, 0.06);
  rearW(83, 66, 2, 93, 67, 8, pal.gold, 'brass');
  pushCloth(rawCloths, 88, 54, C - 8, 0.62, 1.55, 0x244c7a, 0.06);
  leftW(51, 66, 2, 61, 67, 8, pal.gold, 'brass');
  pushCloth(rawCloths, A - 8, 54, 56, 0.62, 1.55, 0x9b2e3b, 0.06);
  rightW(83, 66, 2, 93, 67, 8, pal.gold, 'brass');
  pushCloth(rawCloths, B + 8, 54, 88, 0.62, 1.55, 0x9b2e3b, 0.06);

  // 8. Sweeping Flying-Eave Verdigris Copper-Tile Hip Roof (y = 77..110) with upturned corners & standing seams
  for (let y = 77; y <= 110; y++) {
    const t = (y - 77) / 33;
    const kick = Math.pow(1 - t, 3) * 8;
    const half = Math.max(18, Math.round(52 - t * 34 + kick));
    const inner = Math.max(14, half - 4);
    for (let x = MID - half; x <= MID + half; x++) {
      const ax = Math.abs(x - MID);
      for (let z = MID - half; z <= MID + half; z++) {
        const az = Math.abs(z - MID);
        if (ax < inner && az < inner) continue;
        const cornerLift = t < 0.25 && ax > half - 10 && az > half - 10
          ? Math.round(((ax + az - (half - 10) * 2) / 20) * 4)
          : 0;
        const isHip = Math.abs(ax - az) <= 1;
        const isSeam = !isHip && ((ax > az ? z : x) % 6 === 0);
        const yy = Math.min(H - 1, y + cornerLift);
        if (isHip) {
          g.set(x, yy, z, pal.gold(x, yy, z), 'brass');
        } else if (isSeam) {
          g.set(x, yy, z, pal.copperDarkTile(x, yy, z), 'forged_metal');
        } else {
          const fn = y % 5 === 0 ? pal.copperLightTile : pal.copperTile;
          g.set(x, yy, z, fn(x, yy, z), 'tile');
        }
      }
    }
  }

  // 9. Four-Sided True Glass Clerestory Lantern Cupola (y = 111..130)
  const cHalf = 17;
  g.box(MID - cHalf - 1, 110, MID - cHalf - 1, MID + cHalf + 1, 112, MID + cHalf + 1, pal.trim, 'ashlar');
  g.clearBox(MID - cHalf + 2, 110, MID - cHalf + 2, MID + cHalf - 2, 112, MID + cHalf - 2);
  g.box(MID - cHalf - 1, 128, MID - cHalf - 1, MID + cHalf + 1, 130, MID + cHalf + 1, pal.trim, 'ashlar');
  g.clearBox(MID - cHalf + 2, 128, MID - cHalf + 2, MID + cHalf - 2, 130, MID + cHalf - 2);
  for (const [cx, cz] of [
    [MID - cHalf, MID - cHalf], [MID + cHalf, MID - cHalf],
    [MID - cHalf, MID + cHalf], [MID + cHalf, MID + cHalf],
    [MID, MID - cHalf], [MID, MID + cHalf],
    [MID - cHalf, MID], [MID + cHalf, MID],
  ]) {
    g.box(cx - 1, 112, cz - 1, cx + 1, 128, cz + 1, pal.iron, 'iron');
  }
  pushPane(rawPanes, MID, 120, MID + cHalf, 31 * VS, 16 * VS, 0, 0xb2d8e6);
  pushPane(rawPanes, MID, 120, MID - cHalf, 31 * VS, 16 * VS, 0, 0xb2d8e6);
  pushPane(rawPanes, MID - cHalf, 120, MID, 31 * VS, 16 * VS, Math.PI / 2, 0xb2d8e6);
  pushPane(rawPanes, MID + cHalf, 120, MID, 31 * VS, 16 * VS, Math.PI / 2, 0xb2d8e6);
  // Warm bronze cupola chandelier beacon
  g.box(MID - 3, 117, MID - 3, MID + 3, 123, MID + 3, pal.lamp, 'emissive_lamp');
  g.box(MID - 4, 116, MID - 4, MID + 4, 116, MID + 4, pal.gold, 'brass');
  g.box(MID - 4, 124, MID - 4, MID + 4, 124, MID + 4, pal.gold, 'brass');

  // 10. Upper Copper Spire Roof & Pedestal Base (kinetic `kiosk_cupola_weathervane` crowns y = 149..159)
  for (let y = 131; y <= 148; y++) {
    const t = (y - 131) / 17;
    const half = Math.max(1, Math.round(21 * (1 - t)));
    const inner = Math.max(0, half - 3);
    for (let x = MID - half; x <= MID + half; x++) {
      for (let z = MID - half; z <= MID + half; z++) {
        if (Math.abs(x - MID) < inner && Math.abs(z - MID) < inner) continue;
        const isHip = Math.abs(Math.abs(x - MID) - Math.abs(z - MID)) <= 1;
        g.set(x, y, z, isHip ? pal.gold(x, y, z) : pal.copperTile(x, y, z), isHip ? 'brass' : 'tile');
      }
    }
  }
  g.box(MID - 2, 148, MID - 2, MID + 2, 150, MID + 2, pal.gold, 'brass');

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
    stories: 1,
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

  // Attach crowning articulated kinetic brass weathervane (0 undeclared material keys!)
  const vanePivot = toLocal(MID, 156, MID);
  const subHandles = [
    attachKineticChild(handle, 'kiosk_cupola_weathervane', buildCupolaWeathervaneGrid(pal), vanePivot, ctx),
  ];
  if (handle.bounds?.max) {
    const vaneTopY = +(vanePivot[1] + 7 * VS).toFixed(5);
    if (vaneTopY > handle.bounds.max.y) {
      handle.bounds.max.y = vaneTopY;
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

const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [8.3626, 10.675, 8.3626], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-1.6093, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_guard_chamber', floorId: 0, kind: 'hall', x: -1.3794, z: 0, hx: 1.4944, hz: 2.8738, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_watch_alcove', floorId: 0, kind: 'storage', x: 1.5344, z: 0, hx: 1.3394, hz: 2.8738, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_guard_chamber', to: 'f0_watch_alcove', points: [[-0.6322, 0, 0], [0.8647, 0, 0]] },
      ],
      targets: [
        { id: 'target_f0_guard_chamber', kind: 'room', at: [-1.3794, 0, 0] },
        { id: 'target_f0_watch_alcove', kind: 'room', at: [1.5344, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_guard_chamber' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_guard_chamber', floorId: 0, kind: 'hall', x: -1.6093, z: 0, hx: 1.2645, hz: 2.8738, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_watch_alcove', floorId: 0, kind: 'storage', x: 1.3045, z: 0, hx: 1.5694, hz: 2.8738, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_guard_chamber', to: 'f0_watch_alcove', points: [[-0.977, 0, 0], [0.5198, 0, 0]] },
      ],
      targets: [
        { id: 'target_f0_guard_chamber', kind: 'room', at: [-1.6093, 0, 0] },
        { id: 'target_f0_watch_alcove', kind: 'room', at: [1.3045, 0, 0] },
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
      const validModes = new Set(['rotate', 'oscillate', 'slide', 'clock', 'gear', 'actuator', 'wind']);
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
export default build;
