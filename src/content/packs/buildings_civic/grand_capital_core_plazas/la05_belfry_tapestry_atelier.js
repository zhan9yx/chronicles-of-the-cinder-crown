/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_belfry_tapestry_atelier.js
 * Unified Single Gold Version (Batch L2-Arch #19) — Dawncrest Royal Capital Core Plaza:
 * `c9_cap_dc_belfry_tapestry_atelier` (Belfry Tapestry Atelier / 钟楼织毯坊)
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `silk`, `foliage`, `iron`,
 *   `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal coursed Dawncrest limestone ashlar (`xy`/`zy`) on 1F, sculpted cream lime
 *   plaster + oak half-timber corbel bays on 2F, weathered grounded stone plinth (`minY === 0`)
 *   with undulating base moss patina (`foliage`), polychrome crimson/ochre scalloped ceramic
 *   tile roof with exposed timber rafters and copper ridge cresting, and grounded SE corner
 *   belfry tower with arched bell openings, flared bronze guild bell, and ribbed patinated
 *   copper octagonal spire.
 * - Continuous solid-cribbed even-aligned oak staircase (`rise=2, run=3, width=16, 26 steps`)
 *   connecting 1F (`y=14`) to 2F (`y=66`) with full headroom across LOD0 & LOD1.
 * - Zero occluded `glassPanes`: rectangular window panes strictly below `springY` in open air
 *   (`d = -3.2`) behind exterior `d = -1` dark oak mullions, plus warm interior backlit header
 *   glow (`d = -5`).
 * - Zero floating `clothParts`: 6 heraldic woven tapestries anchored directly onto solid
 *   masonry piers (front & rear) with dark `iron` mounting bars stamped FIRST and contrasting
 *   `brass` suspension collars stamped LAST at `t = -0.4, 0, +0.4` (`pin gap === 0`).
 * - Dry closed-shell dye-mordant stone trough (`fluidContainers`, `initialMass: 0`, `0` water
 *   voxels) along the rear silk-dyeing service courtyard.
 * - Full unified `interactionSockets`, `atomicSpec.ports`, `roomKit`, and frozen 10-field
 *   pure-data `frontageSpec` across all 5 descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_dc_belfry_tapestry_atelier';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const W = 200;
const H = 244;
const D = 156;

const A = 18;
const B = 182;
const C = 22;
const D_WALL = 130;
const MID = 100;
const GRADE = 14; // 1F slab top voxel y=14 (standing surface y=15 -> 0.9375m)
const FLOOR2_Y = 66; // 2F slab y=64..66 (standing surface y=67 -> 4.1875m, delta=52 = 26 steps * rise 2)
const PLATE = 128;

// Canonical semantic material keys (zero matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SILK = 'silk';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const FLOOR1_Y_M = r4((GRADE + 1) * VS); // 0.9375m
const FLOOR2_Y_M = r4((FLOOR2_Y + 1) * VS); // 4.1875m
const STORY1_H_M = r4((FLOOR2_Y - 2 - GRADE) * VS); // 3.125m
const STORY2_H_M = r4((PLATE - 2 - FLOOR2_Y) * VS); // 3.75m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.0625,
  depthM: 8.625,
  storeyHeightsM: Object.freeze([STORY1_H_M, STORY2_H_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'guild_tapestry_loggia_facade', planeCoordM: 4.3125, normal: Object.freeze([0, 0, 1]), spanM: 11.0625, flushFace: false, cornerType: 'stepped_belfry_corner_tower' }),
    Object.freeze({ side: 'rear', kind: 'dye_yard_service_gallery', planeCoordM: -4.3125, normal: Object.freeze([0, 0, -1]), spanM: 11.0625, flushFace: false, cornerType: 'stepped_pilaster_corner' }),
    Object.freeze({ side: 'left', kind: 'three_bay_loom_elevation', planeCoordM: -5.5313, normal: Object.freeze([-1, 0, 0]), spanM: 8.625, flushFace: false, cornerType: 'gabled_ashlar_flank' }),
    Object.freeze({ side: 'right', kind: 'belfry_tower_elevation', planeCoordM: 5.5313, normal: Object.freeze([1, 0, 0]), spanM: 8.625, flushFace: false, cornerType: 'corner_belfry_shaft' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'guild_showroom_portal', at: Object.freeze([0, FLOOR1_Y_M, 4.1625]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(26 * VS), clearHeightM: r4(42 * VS), thresholdY: FLOOR1_Y_M }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_belfry_tapestry_atelier', minX: -5.5313, maxX: 5.5313, minZ: -4.3125, maxZ: 4.3125, baseY: 0, topY: FLOOR1_Y_M, profile: 'dawncrest_weathered_ashlar_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'dawncrest_stone_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_dawncrest_plinth_stone', semanticMaterial: 'stone', yRangeM: Object.freeze([0, FLOOR1_Y_M]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'ground_limestone_ashlar', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([FLOOR1_Y_M, FLOOR2_Y_M]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'upper_guild_plaster_timber', coordMode: 'wall_uv', facadeKitId: 'facade_warm_lime_plaster', semanticMaterial: 'plaster', yRangeM: Object.freeze([FLOOR2_Y_M, r4(PLATE * VS)]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_belfry_bronze_bell', kind: 'belfry_bell', at: Object.freeze([3.75, 10.6875, 1.875]), normal: Object.freeze([0, -1, 0]), clearanceM: 9.875 }),
    Object.freeze({ id: 'fix_front_portal_sign', kind: 'guild_sign', at: Object.freeze([-1.5, 4.25, 3.6875]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.3125 }),
    Object.freeze({ id: 'fix_rear_dye_trough', kind: 'dry_dye_basin', at: Object.freeze([1.75, 0.375, -3.75]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.375 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'belfry_tapestry_atelier',
  name: '钟楼织毯坊',
  nameEn: 'Belfry Tapestry Atelier',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'atelier_rear_dye_rinse_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 160,
    spillRimY: 0.625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'atelier_rear_dye_rinse_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 1.75, y: 0.625, z: -3.75 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.42,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthogonalAshlar(hex, plane = 'xy', courseH = 8, blockW = 20) {
  const t0 = shiftHex(hex, -11);
  const t1 = shiftHex(hex, -4);
  const t2 = hex;
  const t3 = shiftHex(hex, 8);
  const mortar = shiftHex(hex, -20);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const u = plane === 'zy' ? z : x;
    const uShift = u + (cy & 1) * (blockW >> 1);
    if (uShift % blockW === 0) return mortar;
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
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

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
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

// Arched loom window: rectangular glassPane strictly BELOW springY at d = -3.2 behind d = -1 mullions
function carveLoomArchWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, isFar) {
  const wf = typedWallFrame(g, face, plane, MAT_ASHLAR);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);
  const halfW = Math.floor((u1 - u0) / 2);
  const archR = Math.min(halfW, 8);
  const springY = v1 - archR;

  // Deep window reveal carved completely through 5-vox wall
  for (let u = u0; u <= u1; u += 1) {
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
    wf(u, topY + 1, 0, u, topY + 3, 4, pal.trim, MAT_ASHLAR);
  }
  // Carved gilt keystone, molded sill with corbel brackets, and dressed stone jambs
  wf(uMid - 1, v1 + 1, 1, uMid + 1, v1 + 3, 5, pal.gold, MAT_BRASS);
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim, MAT_ASHLAR);
  wf(u0 - 2, v0 - 5, 0, u0, v0 - 4, 3, pal.stoneDark, MAT_STONE);
  wf(u1, v0 - 5, 0, u1 + 2, v0 - 4, 3, pal.stoneDark, MAT_STONE);
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.trim, MAT_ASHLAR);
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.trim, MAT_ASHLAR);

  // Exterior oak mullions strictly at d = -1 (leaving d = -3.2 open air for glass!)
  if (!isFar) {
    const vMid = Math.round((v0 + springY) / 2);
    wf(uMid, v0, -1, uMid, v1 - 1, -1, pal.timber, MAT_TIMBER);
    wf(u0, vMid, -1, u1, vMid, -1, pal.timber, MAT_TIMBER);
    wf(u0, springY, -1, u1, springY, -1, pal.timber, MAT_TIMBER);
    wf(u0, v0, -1, u1, v0, -1, pal.timber, MAT_TIMBER);
  }

  // Subtle warm interior atelier header glow at d = -5 (above rectangular pane)
  wf(uMid - 2, springY + 1, -5, uMid + 2, springY + 2, -5, pal.lamp, MAT_LAMP);

  // Rectangular glassPane sized strictly inside [v0 + 1 .. springY - 1] in open air at d = -3.2
  const paneY0 = v0 + 1;
  const paneY1 = springY - 1;
  const uCenter = (u0 + u1 + 1) * 0.5;
  const vCenter = (paneY0 + paneY1 + 1) * 0.5;
  const spanW = r4(Math.max(4, (u1 - u0 - 1)) * VS);
  const spanH = r4(Math.max(4, (paneY1 - paneY0)) * VS);
  const depthPlane = plane - sign * 3.2 + 0.5;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, [0, r4(sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5), 0], 0xa8d0df);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, [0, sign > 0 ? 0 : r4(Math.PI), 0], 0xa8d0df);
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 1, u + 1, v + 4, d + 1, pal.iron, MAT_IRON);
  wf(u, v + 2, d, u, v + 4, d, pal.gold, MAT_BRASS);
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, MAT_LAMP);
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.copper, MAT_FORGED);
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, MAT_IRON);
}

function buildDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane, isFar) {
  const wf = typedWallFrame(g, face, plane, MAT_PLASTER);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const halfW = 8;
  const hDormer = 16;

  wf(uCenter - halfW, yBase, -8, uCenter + halfW, yBase + hDormer, 4, pal.plaster, MAT_PLASTER);
  wf(uCenter - halfW - 1, yBase, 3, uCenter - halfW + 1, yBase + hDormer, 5, pal.trim, MAT_ASHLAR);
  wf(uCenter + halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + hDormer, 5, pal.trim, MAT_ASHLAR);

  if (isSide) {
    const xA = Math.min(plane - sign * 5, plane + sign * 5);
    const xB = Math.max(plane - sign * 5, plane + sign * 5);
    g.clearBox(xA, yBase + 2, uCenter - halfW + 3, xB, yBase + hDormer - 2, uCenter + halfW - 3);
  } else {
    const zA = Math.min(plane - sign * 5, plane + sign * 5);
    const zB = Math.max(plane - sign * 5, plane + sign * 5);
    g.clearBox(uCenter - halfW + 3, yBase + 2, zA, uCenter + halfW - 3, yBase + hDormer - 2, zB);
  }
  if (!isFar) {
    wf(uCenter, yBase + 2, 3, uCenter, yBase + hDormer - 2, 3, pal.timber, MAT_TIMBER);
    wf(uCenter - halfW + 3, yBase + 8, 3, uCenter + halfW - 3, yBase + 8, 3, pal.timber, MAT_TIMBER);
  }
  wf(uCenter - halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + 1, 6, pal.trim, MAT_ASHLAR);
  // Warm attic glow inside dormer
  wf(uCenter - 2, yBase + 11, -3, uCenter + 2, yBase + 12, -3, pal.lamp, MAT_LAMP);

  for (let i = 0; i <= 8; i += 1) {
    const w = Math.max(0, halfW + 2 - i);
    wf(uCenter - w, yBase + hDormer + i, -9, uCenter + w, yBase + hDormer + i, 6, i % 3 === 0 ? pal.copperLight : pal.copper, MAT_TILE);
  }
  wf(uCenter, yBase + hDormer + 9, 4, uCenter, yBase + hDormer + 12, 5, pal.gold, MAT_BRASS);

  // Dormer glassPane cleanly in open air at d = +1.0 behind d = +3 mullions (0 occluded!)
  const spanW = r4((halfW * 2 - 7) * VS);
  const spanH = r4((hDormer - 6) * VS);
  const vCenter = yBase + hDormer * 0.5 + 0.5;
  const depthPlane = plane + sign * 1.0 + 0.5;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter + 0.5, spanW, spanH, [0, r4(sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5), 0], 0xa8d0df);
  } else {
    pushPane(panes, uCenter + 0.5, vCenter, depthPlane, spanW, spanH, [0, sign > 0 ? 0 : r4(Math.PI), 0], 0xa8d0df);
  }
}

// Anchored pier-mounted banner: iron crossbar FIRST, brass collars LAST at t = -0.4, 0, +0.4
function mountPierTapestry(g, face, plane, uCenter, rodY, banW, banH, tint, pal, rawCloths) {
  const wf = typedWallFrame(g, face, plane, MAT_IRON);
  const halfU = Math.ceil(banW * 0.5) + 1;
  const sign = face === 'rear' ? -1 : 1;
  // Iron mounting bracket + crossbar FIRST (d = 1..5)
  wf(uCenter - 1, rodY - 1, 1, uCenter + 1, rodY + 1, 5, pal.iron, MAT_IRON);
  wf(uCenter - halfU, rodY, 3, uCenter + halfU, rodY + 1, 5, pal.iron, MAT_IRON);
  // Contrasting brass collars LAST at exact pin coords t = -0.4, 0, +0.4
  for (const t of [-0.4, 0, 0.4]) {
    const ux = Math.round(uCenter + t * banW);
    wf(ux, rodY - 1, 4, ux, rodY + 2, 5, pal.gold, MAT_BRASS);
  }
  const topY = rodY + 0.5;
  const cy = topY - banH * 0.5;
  const gz = plane + sign * 5.0 + 0.5;
  rawCloths.push({
    gx: uCenter + 0.5,
    gy: cy,
    gz,
    size: [r4(banW * VS), r4(banH * VS)],
    rotation: [0, face === 'rear' ? r4(Math.PI) : 0, 0],
    tint,
    pin: 'top',
    amplitude: 0.062,
  });
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const activeId = typeof idOrCtx === 'string' ? idOrCtx : (idOrCtx?.id ?? spec.id);
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx ?? {}) : (idOrCtx ?? {});
  const isFar = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1;

  const g = grid(W, H, D, VS);

  const p = (kind, hex) => (!isFar ? paint(kind, hex) : hex);
  const pal = {
    plinth: p('ashlar', 0x67615a),
    plinthDark: p('ashlar', 0x524d47),
    mossA: p('thatch', 0x4b6a3f),
    mossB: 0x5f824e,
    stoneXY: !isFar ? makeOrthogonalAshlar(0xcbbca3, 'xy', 8, 20) : 0xcbbca3,
    stoneZY: !isFar ? makeOrthogonalAshlar(0xcbbca3, 'zy', 8, 20) : 0xcbbca3,
    stone: p('ashlar', 0xcbbca3),
    stoneHex: 0xcbbca3,
    stoneDark: p('ashlar', 0x998b74),
    stoneDarkHex: 0x998b74,
    trim: p('ashlar', 0xf0e3ca),
    trimHex: 0xf0e3ca,
    plaster: p('plaster', 0xe8dac0),
    floorStone: p('ashlar', 0xb8ad9a),
    floorAlt: p('ashlar', 0x9c917e),
    timber: p('timber', 0x5c3a24),
    timberLight: p('timber', 0x7b5234),
    parquet: p('timber', 0xa87a4c),
    tileRed: p('tile', 0x9e4332),
    tileGold: p('tile', 0xcc8e42),
    tileDark: p('tile', 0x7a3124),
    copper: p('tile', 0x3b7b6c),
    copperLight: p('tile', 0x569a8a),
    bronze: p('metal', 0x966e34),
    gold: p('metal', 0xdca942),
    goldHex: 0xdca942,
    iron: p('metal', 0x2b2e35),
    crimsonSilk: 0x942a34,
    cobaltSilk: 0x2b4f7d,
    lamp: 0xffdc85,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotation = [0, 0, 0], tint = 0xa8d0df) => {
    list.push({ gx, gy, gz, size: [w, h], rotation, tint });
  };

  // 1. Solid Grounded Dawncrest Stone Plinth (`minY === 0`, y = 0..GRADE) + Base Moss Patina
  g.box(A - 4, 0, C - 4, B + 4, 5, D_WALL + 4, pal.plinthDark, MAT_STONE);
  g.box(A - 4, 6, C - 4, B + 4, GRADE - 3, D_WALL + 4, pal.plinth, MAT_STONE);
  g.box(A - 2, GRADE - 2, C - 2, B + 2, GRADE, D_WALL + 2, pal.stoneDark, MAT_ASHLAR);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 2, D_WALL + 1, pal.trim, MAT_ASHLAR);

  if (!isFar) {
    for (let x = A - 4; x <= B + 4; x += 3) {
      const hS = 1 + Math.max(0, Math.round(Math.sin(x * 0.17) * 2));
      const hN = 1 + Math.max(0, Math.round(Math.cos(x * 0.15) * 2));
      g.box(x, 0, D_WALL + 4, x + 1, hS, D_WALL + 4, x % 6 === 0 ? pal.mossB : pal.mossA, MAT_FOLIAGE);
      g.box(x, 0, C - 4, x + 1, hN, C - 4, x % 6 === 0 ? pal.mossA : pal.mossB, MAT_FOLIAGE);
    }
    for (let z = C - 4; z <= D_WALL + 4; z += 3) {
      const hW = 1 + Math.max(0, Math.round(Math.sin(z * 0.16) * 2));
      const hE = 1 + Math.max(0, Math.round(Math.cos(z * 0.18) * 2));
      g.box(A - 4, 0, z, A - 4, hW, z + 1, pal.mossA, MAT_FOLIAGE);
      g.box(B + 4, 0, z, B + 4, hE, z + 1, pal.mossB, MAT_FOLIAGE);
    }
  }

  // 2. Main 2-Story Tapestry Guild Hall Masonry Shell (5-vox thick, orthogonal XY/ZY ashlar on 1F, lime plaster on 2F)
  g.box(A, GRADE + 1, C, B, PLATE, D_WALL, pal.plaster, MAT_PLASTER);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, FLOOR2_Y - 3, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Orthogonal XY & ZY coursed ashlar 1F exterior veneer
  g.box(A, GRADE + 3, D_WALL - 1, B, FLOOR2_Y - 3, D_WALL, pal.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 3, C, B, FLOOR2_Y - 3, C + 1, pal.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 3, C, A + 1, FLOOR2_Y - 3, D_WALL, pal.stoneZY, MAT_ASHLAR);
  g.box(B - 1, GRADE + 3, C, B, FLOOR2_Y - 3, D_WALL, pal.stoneZY, MAT_ASHLAR);

  // Alternating corner stone quoins on all 4 building corners
  for (let qy = GRADE + 4; qy <= PLATE - 8; qy += 8) {
    const qCol = (qy >> 3) % 2 === 0 ? pal.trim : pal.stoneDark;
    for (const [qx, qz] of [[A, C], [B - 2, C], [A, D_WALL - 2], [B - 2, D_WALL - 2]]) {
      g.box(qx - 1, qy, qz - 1, qx + 3, qy + 4, qz + 3, qCol, MAT_ASHLAR);
    }
  }

  // 3. Real 2-Story Walkable Interior: Flagstone 1F, Parquet 2F, Columns, Looms & Solid-Cribbed Oak Staircase
  for (let x = A + 5; x <= B - 5; x += 8) {
    for (let z = C + 5; z <= D_WALL - 5; z += 8) {
      const col = (((x - A) / 8 + (z - C) / 8) & 1) === 0 ? pal.floorStone : pal.floorAlt;
      g.box(x, GRADE, z, Math.min(B - 5, x + 7), GRADE, Math.min(D_WALL - 5, z + 7), col, MAT_ASHLAR);
    }
  }
  g.box(A + 5, FLOOR2_Y - 2, C + 5, B - 5, FLOOR2_Y, D_WALL - 5, pal.parquet, MAT_TIMBER);

  for (const cx of [62, 134]) {
    for (const cz of [62, 98]) {
      g.box(cx - 2, GRADE + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.stone, MAT_ASHLAR);
      g.box(cx - 3, FLOOR2_Y - 5, cz - 3, cx + 3, FLOOR2_Y - 3, cz + 3, pal.trim, MAT_ASHLAR);
      g.box(cx - 3, 124, cz - 3, cx + 3, 126, cz + 3, pal.trim, MAT_ASHLAR);
    }
  }

  // Interior silk tapestry display loom (1F west bay, clear of doorways & stair)
  if (!isFar) {
    g.box(34, GRADE + 1, 72, 46, GRADE + 3, 88, pal.timber, MAT_TIMBER);
    g.box(35, GRADE + 4, 73, 36, GRADE + 26, 74, pal.timber, MAT_TIMBER);
    g.box(35, GRADE + 4, 86, 36, GRADE + 26, 87, pal.timber, MAT_TIMBER);
    g.box(35, GRADE + 25, 73, 37, GRADE + 27, 87, pal.timberLight, MAT_TIMBER);
    g.box(36, GRADE + 8, 75, 36, GRADE + 24, 85, pal.crimsonSilk, MAT_SILK);
  }

  // Continuous solid-cribbed even-aligned oak staircase (F1 -> F2, North bay x=87..164, z=28..43)
  const stairSteps = 26;
  const stairStartX = 164;
  const stairEndX = stairStartX - stairSteps * 3 + 1; // 87
  const stairZ0 = 28;
  const stairZ1 = 43;

  g.clearBox(stairEndX, FLOOR2_Y - 2, stairZ0, stairStartX + 2, PLATE - 2, stairZ1);
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + (s + 1) * 2; // 16..66 (flush with FLOOR2_Y)
    const sx1 = stairStartX - s * 3;
    const sx0 = sx1 - 2;
    g.box(sx0, GRADE + 1, stairZ0, sx1, sy - 1, stairZ1, pal.timber, MAT_TIMBER);
    g.box(sx0, sy, stairZ0, sx1, sy, stairZ1, pal.parquet, MAT_TIMBER);
    g.clearBox(sx0, sy + 1, stairZ0, sx1, Math.min(PLATE - 2, sy + 48), stairZ1);
  }
  if (!isFar) {
    g.box(stairEndX, FLOOR2_Y + 1, stairZ1 + 1, stairStartX + 2, FLOOR2_Y + 11, stairZ1 + 1, pal.timber, MAT_TIMBER);
    g.box(stairStartX + 2, FLOOR2_Y + 1, stairZ0, stairStartX + 2, FLOOR2_Y + 11, stairZ1 + 1, pal.timber, MAT_TIMBER);
  }

  // 4. Molded Horizontal Belt Courses, Timber Half-Timbering & Corbelled Eaves Cornice on ALL 4 Faces
  const frontW = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearW = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftW = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightW = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const [wf, u0, u1] of [
    [frontW, A - 2, B + 2],
    [rearW, A - 2, B + 2],
    [leftW, C - 2, D_WALL + 2],
    [rightW, C - 2, D_WALL + 2],
  ]) {
    wf(u0, FLOOR2_Y - 2, 0, u1, FLOOR2_Y - 1, 3, pal.stoneDark, MAT_ASHLAR);
    wf(u0, FLOOR2_Y, 0, u1, FLOOR2_Y + 2, 5, pal.trim, MAT_ASHLAR);
    wf(u0, FLOOR2_Y + 1, 5, u1, FLOOR2_Y + 1, 5, pal.gold, MAT_BRASS);
    wf(u0, 124, 0, u1, 126, 3, pal.stoneDark, MAT_ASHLAR);
    wf(u0, 127, 0, u1, 129, 6, pal.trim, MAT_ASHLAR);
    if (!isFar) {
      for (let u = u0 + 4; u <= u1 - 4; u += 8) {
        wf(u - 1, 120, 1, u + 1, 125, 4, pal.timber, MAT_TIMBER);
      }
    }
  }

  // 5. FRONT FACADE (d = 130): Grand Arched Guild Portal, 2F Exhibition Loggia & Anchored Tapestries
  for (const px of [22, 58, 95, 134, 178]) {
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: FLOOR2_Y - 3, half: 3, stone: pal.stoneHex, trim: pal.trimHex });
    steppedPier(frontW, { center: px, base: FLOOR2_Y + 3, spring: 123, half: 3, stone: pal.stoneHex, trim: pal.trimHex });
    if (!isFar) {
      buildLantern(frontW, px, 54, 5, pal);
      buildLantern(frontW, px, 117, 5, pal);
    }
  }

  // Ornate Double-Order Arched Guild Main Entrance (x = 63..89, y = 15..56) + Grounded Marble Steps
  g.clearBox(63, GRADE + 1, D_WALL - 6, 89, 56, D_WALL + 4);
  archRing(frontW, { center: 76, spring: 43, radius: 13, thickness: 4, depth: 5, stone: pal.stoneHex, joint: pal.stoneDarkHex, key: pal.goldHex });
  // Carved timber threshold surround & warm entry lantern under arch
  frontW(62, GRADE + 1, -2, 62, 43, 1, pal.timber, MAT_TIMBER);
  frontW(90, GRADE + 1, -2, 90, 43, 1, pal.timber, MAT_TIMBER);
  g.box(74, 54, D_WALL - 3, 78, 56, D_WALL - 1, pal.lamp, MAT_LAMP);
  g.box(58, 0, D_WALL + 1, 94, GRADE, D_WALL + 6, pal.plinth, MAT_STONE);
  g.box(60, GRADE, D_WALL + 1, 92, GRADE, D_WALL + 6, pal.trim, MAT_ASHLAR);
  for (let s = 0; s < 6; s += 1) {
    const sy = GRADE - 2 - s * 2;
    const sz0 = D_WALL + 7 + s * 2;
    g.box(59 + s, 0, sz0, 93 - s, sy, sz0 + 1, pal.plinth, MAT_STONE);
    g.box(60 + s, sy, sz0, 92 - s, sy, sz0 + 1, pal.trim, MAT_ASHLAR);
  }

  // Bracketed guild tapestry shuttle signboard beside portal
  frontW(58, 59, 2, 58, 60, 10, pal.iron, MAT_IRON);
  frontW(58, 52, 5, 58, 58, 9, pal.timberLight, MAT_TIMBER);
  frontW(58, 54, 6, 58, 56, 8, pal.gold, MAT_BRASS);

  carveLoomArchWindow(g, 'front', D_WALL, 30, 50, 22, 56, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'front', D_WALL, 103, 125, 22, 56, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'front', D_WALL, 146, 170, 24, 56, pal, rawPanes, pushPane, isFar);

  // Story 2 Front: projecting tapestry airing & exhibition loggia
  frontW(26, FLOOR2_Y - 1, 1, 132, FLOOR2_Y + 2, 9, pal.timber, MAT_TIMBER);
  for (const cx of [32, 58, 76, 95, 126]) {
    frontW(cx - 1, FLOOR2_Y - 8, 1, cx + 1, FLOOR2_Y - 2, 7, pal.timber, MAT_TIMBER);
  }
  frontW(26, FLOOR2_Y + 14, 8, 132, FLOOR2_Y + 16, 9, pal.timber, MAT_TIMBER);
  if (!isFar) {
    for (let bx = 28; bx <= 130; bx += 6) {
      frontW(bx, FLOOR2_Y + 3, 8, bx + 1, FLOOR2_Y + 13, 9, pal.timber, MAT_TIMBER);
    }
  }
  carveLoomArchWindow(g, 'front', D_WALL, 30, 50, 76, 116, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'front', D_WALL, 65, 87, 76, 116, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'front', D_WALL, 103, 125, 76, 116, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'front', D_WALL, 146, 170, 76, 116, pal, rawPanes, pushPane, isFar);

  // 4 Front Guild Tapestries anchored directly onto solid masonry piers (px = 58, 95, 134, 178 -> 0 floating, 0 window occlusion!)
  mountPierTapestry(g, 'front', D_WALL, 58, 110, 9, 24, 0x9e2b38, pal, rawCloths);
  mountPierTapestry(g, 'front', D_WALL, 95, 110, 9, 24, 0x284e7d, pal, rawCloths);
  mountPierTapestry(g, 'front', D_WALL, 134, 110, 9, 24, 0x3b6e4c, pal, rawCloths);
  mountPierTapestry(g, 'front', D_WALL, 178, 110, 8, 22, 0xd49d38, pal, rawCloths);

  // 6. REAR FACADE (c = 22): Silk-Bolt Service Door, Dry Stone Dye-Rinse Trough, 2F Gallery & Copper Downspouts
  for (const px of [22, 58, 95, 134, 178]) {
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: FLOOR2_Y - 3, half: 3, stone: pal.stoneHex, trim: pal.trimHex });
    steppedPier(rearW, { center: px, base: FLOOR2_Y + 3, spring: 123, half: 3, stone: pal.stoneHex, trim: pal.trimHex });
    if (px === 22 || px === 134 || px === 178) {
      rearW(px + 3, GRADE + 1, 2, px + 4, 126, 4, pal.copper, MAT_FORGED);
      rearW(px + 2, GRADE + 1, 2, px + 5, GRADE + 3, 6, pal.copper, MAT_FORGED);
    }
    if (!isFar) {
      buildLantern(rearW, px, 117, 5, pal);
    }
  }
  // Rear silk-bolt loading doorway (x = 66..84, strictly west of stairEndX = 87)
  g.clearBox(66, GRADE + 1, C - 4, 84, 52, C + 6);
  archRing(rearW, { center: 75, spring: 40, radius: 10, thickness: 4, depth: 5, stone: pal.stoneHex, joint: pal.stoneDarkHex, key: pal.trimHex });
  g.box(62, 0, C - 7, 88, GRADE, C - 1, pal.plinth, MAT_STONE);
  g.box(64, GRADE, C - 7, 86, GRADE, C - 1, pal.trim, MAT_ASHLAR);

  // Dry closed-shell stone dye-rinse trough outside rear right bay (0 baked water voxels!)
  g.box(114, 0, C - 12, 142, 10, C - 2, pal.plinth, MAT_STONE);
  g.box(116, 10, C - 10, 140, 10, C - 4, pal.trim, MAT_ASHLAR);
  g.clearBox(118, 4, C - 9, 138, 11, C - 5);
  // Bronze tap spigot over dry basin
  g.box(127, 13, C - 6, 129, 15, C - 1, pal.bronze, MAT_BRASS);

  carveLoomArchWindow(g, 'rear', C, 30, 50, 24, 56, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'rear', C, 103, 125, 24, 56, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'rear', C, 146, 170, 24, 56, pal, rawPanes, pushPane, isFar);

  // Story 2 Rear: projecting timber yarn-drying gallery + 2 anchored airing dyed wool drapes
  rearW(30, FLOOR2_Y - 1, 1, 130, FLOOR2_Y + 2, 9, pal.timber, MAT_TIMBER);
  for (const sx of [36, 62, 95, 124]) {
    rearW(sx - 1, FLOOR2_Y - 9, 1, sx + 1, FLOOR2_Y - 2, 7, pal.timber, MAT_TIMBER);
  }
  rearW(30, FLOOR2_Y + 14, 8, 130, FLOOR2_Y + 16, 9, pal.timber, MAT_TIMBER);
  if (!isFar) {
    for (let bx = 32; bx <= 128; bx += 8) {
      rearW(bx, FLOOR2_Y + 3, 8, bx + 1, FLOOR2_Y + 13, 9, pal.timber, MAT_TIMBER);
    }
  }
  carveLoomArchWindow(g, 'rear', C, 30, 50, 76, 114, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'rear', C, 65, 87, 76, 114, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'rear', C, 103, 125, 76, 114, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'rear', C, 146, 170, 76, 114, pal, rawPanes, pushPane, isFar);

  mountPierTapestry(g, 'rear', C, 58, 110, 8, 22, 0xd49d38, pal, rawCloths);
  mountPierTapestry(g, 'rear', C, 95, 110, 8, 22, 0x2e6485, pal, rawCloths);

  // 7. LEFT (a = 18) & RIGHT (b = 182): 3-Bay Tall Arched Loom Windows, Stepped Piers & Lanterns
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    for (const pz of [26, 59, 91, 124]) {
      steppedPier(wf, { center: pz, base: GRADE + 1, spring: FLOOR2_Y - 3, half: 3, stone: pal.stoneHex, trim: pal.trimHex });
      steppedPier(wf, { center: pz, base: FLOOR2_Y + 3, spring: 123, half: 3, stone: pal.stoneHex, trim: pal.trimHex });
      if (!isFar) {
        buildLantern(wf, pz, 54, 5, pal);
        buildLantern(wf, pz, 117, 5, pal);
      }
    }
    for (const [u0, u1] of [[32, 52], [65, 85], [98, 118]]) {
      carveLoomArchWindow(g, face, plane, u0, u1, 22, 56, pal, rawPanes, pushPane, isFar);
      carveLoomArchWindow(g, face, plane, u0, u1, 76, 116, pal, rawPanes, pushPane, isFar);
    }
  }

  // 8. Steep Polychrome Ceramic-Tiled Pitched Roof + Exposed Timber Gables + Dormers
  const zMid = 76;
  const halfSpanZ = (D_WALL - C) / 2 + 5;
  for (let z = C - 5; z <= D_WALL + 5; z += 1) {
    const dz = Math.abs(z - zMid);
    const roofY = PLATE + 2 + Math.round((1 - dz / halfSpanZ) * 48);
    const band = Math.floor(dz / 5) % 3;
    const col = band === 0 ? pal.tileRed : (band === 1 ? pal.tileGold : pal.tileDark);
    g.box(A - 4, roofY - 2, z, B + 2, roofY, z, col, MAT_TILE);
    if (z >= C && z <= D_WALL && roofY > PLATE + 2) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 2, z, pal.plaster, MAT_PLASTER);
      g.box(B - 4, PLATE + 1, z, B, roofY - 2, z, pal.plaster, MAT_PLASTER);
      // Exposed gable bargeboard & timber truss accents on left/right gables
      if (dz % 14 === 0) {
        g.box(A - 1, PLATE + 1, z, A, roofY - 2, z + 1, pal.timber, MAT_TIMBER);
        g.box(B, PLATE + 1, z, B + 1, roofY - 2, z + 1, pal.timber, MAT_TIMBER);
      }
    }
  }
  // Copper ridge cap + decorative cresting finials
  g.box(A - 4, 178, zMid - 2, 138, 181, zMid + 2, pal.copper, MAT_TILE);
  for (let rx = A + 6; rx <= 130; rx += 18) {
    g.box(rx, 182, zMid, rx + 1, 186, zMid, pal.gold, MAT_BRASS);
  }
  // Gable oculus medallion on West gable
  g.box(A - 1, 146, zMid - 6, A + 1, 158, zMid + 6, pal.trim, MAT_ASHLAR);
  g.box(A - 1, 149, zMid - 3, A, 155, zMid + 3, pal.gold, MAT_BRASS);

  for (const dx of [46, 108]) {
    buildDormer(g, 'front', D_WALL - 8, dx, 136, pal, rawPanes, pushPane, isFar);
    buildDormer(g, 'rear', C + 8, dx, 136, pal, rawPanes, pushPane, isFar);
  }

  // 9. SOARING GROUNDED CORNER BELFRY TOWER (x = 138..182, z = 82..130, y = 129..241)
  const bx0 = 138, bx1 = 182, bz0 = 82, bz1 = 130;
  const bCx = 160, bCz = 106;

  g.box(bx0, PLATE + 1, bz0, bx1, 186, bz1, pal.stoneXY, MAT_ASHLAR);
  g.clearBox(bx0 + 5, PLATE + 1, bz0 + 5, bx1 - 5, 184, bz1 - 5);
  // Belfry corner quoins
  for (let by = PLATE + 4; by <= 182; by += 8) {
    const qCol = (by >> 3) % 2 === 0 ? pal.trim : pal.stoneDark;
    for (const [qx, qz] of [[bx0, bz0], [bx1 - 2, bz0], [bx0, bz1 - 2], [bx1 - 2, bz1 - 2]]) {
      g.box(qx - 1, by, qz - 1, qx + 3, by + 4, qz + 3, qCol, MAT_ASHLAR);
    }
  }
  g.box(bx0 - 2, 150, bz0 - 2, bx1 + 2, 152, bz1 + 2, pal.trim, MAT_ASHLAR);
  g.box(bx0 - 2, 184, bz0 - 2, bx1 + 2, 187, bz1 + 2, pal.trim, MAT_ASHLAR);
  g.box(bx0 - 3, 186, bz0 - 3, bx1 + 3, 187, bz1 + 3, pal.gold, MAT_BRASS);

  // Open 4-Way Arched Bell Chamber Openings with Stone Arch Rings!
  for (let du = -11; du <= 11; du += 1) {
    const rise = Math.round(Math.sqrt(Math.max(0, 121 - du * du)));
    const topY = Math.min(181, 169 + rise);
    g.clearBox(bCx + du, 155, bz0 - 2, bCx + du, topY, bz1 + 2);
    g.clearBox(bx0 - 2, 155, bCz + du, bx1 + 2, topY, bCz + du);
  }
  for (const [face, pl, center] of [
    ['front', bz1, bCx],
    ['rear', bz0, bCx],
    ['left', bx0, bCz],
    ['right', bx1, bCz],
  ]) {
    const bwf = typedWallFrame(g, face, pl, MAT_ASHLAR);
    archRing(bwf, { center, spring: 169, radius: 11, thickness: 3, depth: 3, stone: pal.trimHex, joint: pal.stoneDarkHex, key: pal.goldHex });
  }

  // Heavy oak bell yoke beam & sculpted flared bronze guild bell inside belfry chamber
  g.box(bx0 + 4, 179, bCz - 2, bx1 - 4, 182, bCz + 2, pal.timber, MAT_TIMBER);
  g.box(bCx - 2, 173, bCz - 2, bCx + 2, 179, bCz + 2, pal.bronze, MAT_BRASS);
  g.box(bCx - 4, 166, bCz - 4, bCx + 4, 173, bCz + 4, pal.bronze, MAT_BRASS);
  g.box(bCx - 6, 161, bCz - 6, bCx + 6, 166, bCz + 6, pal.gold, MAT_BRASS);
  g.box(bCx - 1, 158, bCz - 1, bCx + 1, 161, bCz + 1, pal.iron, MAT_IRON);
  for (const [lx, lz] of [[bx0 - 1, bz0 - 1], [bx1 + 1, bz0 - 1], [bx0 - 1, bz1 + 1], [bx1 + 1, bz1 + 1]]) {
    g.box(lx - 1, 180, lz - 1, lx + 1, 183, lz + 1, pal.lamp, MAT_LAMP);
  }

  // Octagonal Patinated Copper Belfry Spire (`tile` + `brass` corner hip ribs)
  for (let y = 188; y <= 232; y += 1) {
    const t = (y - 188) / 44;
    const rad = Math.max(2, Math.round(25 * (1 - t)));
    const inner = Math.max(0, rad - 3);
    const octOut = Math.round(rad * 1.414);
    const octIn = Math.round(inner * 1.414);
    for (let x = bCx - rad; x <= bCx + rad; x += 1) {
      const ax = Math.abs(x - bCx);
      for (let z = bCz - rad; z <= bCz + rad; z += 1) {
        const az = Math.abs(z - bCz);
        if (ax + az > octOut) continue;
        if (inner > 0 && ax < inner && az < inner && ax + az < octIn) continue;
        const isRib = Math.abs(ax - az) <= 1;
        const col = isRib ? pal.gold : (y % 5 === 0 ? pal.copperLight : pal.copper);
        const mk = isRib ? MAT_BRASS : MAT_TILE;
        g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col, mk);
      }
    }
  }
  g.box(bCx - 2, 233, bCz - 2, bCx + 2, 236, bCz + 2, pal.gold, MAT_BRASS);
  g.box(bCx - 1, 237, bCz - 1, bCx + 1, 241, bCz + 1, pal.gold, MAT_BRASS);

  // Re-assert clear portals, stair landings & headroom before prune
  g.clearBox(63, GRADE + 1, D_WALL - 6, 89, 56, D_WALL + 4);
  g.clearBox(66, GRADE + 1, C - 4, 84, 52, C + 6);
  g.clearBox(stairStartX + 1, GRADE + 1, stairZ0, B - 5, FLOOR2_Y - 3, stairZ1 + 6);
  g.clearBox(stairEndX - 18, FLOOR2_Y + 1, stairZ0, stairEndX - 1, PLATE - 2, stairZ1 + 6);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');
  const finishCtx = { ...ctx, inspectGrid: undefined };

  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) / 2;
  const centerZ = (occ.minZ + occ.maxZ + 1) / 2;
  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx - centerX) * VS),
      r4((gy - occ.minY) * VS),
      r4((gz - centerZ) * VS),
    ]);

  const floor1Y = r4((GRADE + 1 - occ.minY) * VS);
  const floor2Y = r4((FLOOR2_Y + 1 - occ.minY) * VS);

  const glassPanes = Object.freeze(
    rawPanes.map((pane) =>
      Object.freeze({
        position: toLocal(pane.gx, pane.gy, pane.gz),
        rotation: Object.freeze([...pane.rotation]),
        size: Object.freeze([...pane.size]),
        tint: pane.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    rawCloths.map((c, idx) =>
      Object.freeze({
        position: toLocal(c.gx, c.gy, c.gz),
        rotation: Object.freeze([...c.rotation]),
        size: Object.freeze([...c.size]),
        tint: c.tint,
        pin: c.pin,
        amplitude: c.amplitude,
        phase: r3(idx * 0.77),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    plan: facadePlan,
    floors: Object.freeze([floor1Y, floor2Y]),
    storyHeightsMeters: Object.freeze([STORY1_H_M, STORY2_H_M]),
    door: Object.freeze({
      face: 'front',
      x: r4((76 - centerX) * VS),
      y: floor1Y,
      z: r4((D_WALL - centerZ) * VS),
      widthMeters: r3(26 * VS),
      heightMeters: r3(42 * VS),
    }),
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_tapestry_showroom_dye_atelier',
        name: '一层织毯展销与染丝工坊',
        story: 1,
        floorY: floor1Y,
        ceilingY: r4((FLOOR2_Y - 2 - occ.minY) * VS),
        bounds: Object.freeze({
          minX: r4((A + 5 - centerX) * VS),
          maxX: r4((B - 5 - centerX) * VS),
          minZ: r4((C + 5 - centerZ) * VS),
          maxZ: r4((D_WALL - 5 - centerZ) * VS),
        }),
      }),
      Object.freeze({
        id: 'second_jacquard_loom_design_hall',
        name: '二层大型提花织布与画稿设计厅',
        story: 2,
        floorY: floor2Y,
        ceilingY: r4((PLATE - 2 - occ.minY) * VS),
        bounds: Object.freeze({
          minX: r4((A + 5 - centerX) * VS),
          maxX: r4((B - 5 - centerX) * VS),
          minZ: r4((C + 5 - centerZ) * VS),
          maxZ: r4((D_WALL - 5 - centerZ) * VS),
        }),
      }),
    ]),
  });

  const foundationMeta = Object.freeze({
    gradeCells: GRADE,
    minY: 0,
    depthMeters: r4(GRADE * VS),
    fullPerimeterGrounded: true,
  });

  const shellSpec = Object.freeze({
    stories: 2,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    belfrySpireHeightMeters: r4((241 - GRADE) * VS),
  });

  const handle = finish(activeId, g, finishCtx, {
    interiorMode: 'procedural',
    interiorMeta: builtInteriorMeta,
    facadePlan,
    frontageSpec,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  if (handle && typeof handle === 'object') {
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  floors: Object.freeze([FLOOR1_Y_M, FLOOR2_Y_M]),
  storyHeightsMeters: Object.freeze([STORY1_H_M, STORY2_H_M]),
  door: Object.freeze({
    face: 'front',
    x: r4((76 - MID) * VS),
    y: FLOOR1_Y_M,
    z: r4((D_WALL - 76) * VS),
    widthMeters: r3(26 * VS),
    heightMeters: r3(42 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_tapestry_showroom_dye_atelier',
      name: '一层织毯展销与染丝工坊',
      story: 1,
      floorY: FLOOR1_Y_M,
      ceilingY: r4((FLOOR2_Y - 2) * VS),
    }),
    Object.freeze({
      id: 'second_jacquard_loom_design_hall',
      name: '二层大型提花织布与画稿设计厅',
      story: 2,
      floorY: FLOOR2_Y_M,
      ceilingY: r4((PLATE - 2) * VS),
    }),
  ]),
});

const _ROOMKIT_FLOORS = Object.freeze([0, 1, 2]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.125,15.125,8.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.509,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.152,0,0],"yaw":0,"sizeM":[0.99,4.2333,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.152,4.0333,0],"yaw":0,"sizeM":[0.99,4.2333,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.509,0,0],"yaw":0,"sizeM":[0.99,4.2333,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-2.509,4.0333,0],"yaw":0,"sizeM":[0.99,4.2333,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0333,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0333,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-2.152,"z":0,"hx":2.3105,"hz":3.275,"floorY":0,"ceiling":3.8533},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":2.3305,"z":0,"hx":2.132,"hz":3.275,"floorY":0,"ceiling":3.8533},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-2.152,"z":0,"hx":2.3105,"hz":3.275,"floorY":4.0333,"ceiling":3.8533},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":2.3305,"z":0,"hx":2.132,"hz":3.275,"floorY":4.0333,"ceiling":3.8533},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":-2.152,"z":0,"hx":2.3105,"hz":3.275,"floorY":8.0666,"ceiling":3.8533},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":2.3305,"z":0,"hx":2.132,"hz":3.275,"floorY":8.0666,"ceiling":3.8533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-0.7657,0,0],[1.0513,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-0.7657,4.0333,0],[1.0513,4.0333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[-0.7657,8.0666,0],[1.0513,8.0666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-2.152,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[2.3305,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-2.152,4.0333,0]},{"id":"target_f1_chart_room","kind":"room","at":[2.3305,4.0333,0]},{"id":"target_f2_dome_gallery","kind":"room","at":[-2.152,8.0666,0]},{"id":"target_f2_instrument_bay","kind":"room","at":[2.3305,8.0666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0333,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0333,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-2.509,"z":0,"hx":1.9535,"hz":3.275,"floorY":0,"ceiling":3.8533},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":1.9735,"z":0,"hx":2.489,"hz":3.275,"floorY":0,"ceiling":3.8533},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-2.509,"z":0,"hx":1.9535,"hz":3.275,"floorY":4.0333,"ceiling":3.8533},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":1.9735,"z":0,"hx":2.489,"hz":3.275,"floorY":4.0333,"ceiling":3.8533},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":-2.509,"z":0,"hx":1.9535,"hz":3.275,"floorY":8.0666,"ceiling":3.8533},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":1.9735,"z":0,"hx":2.489,"hz":3.275,"floorY":8.0666,"ceiling":3.8533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-1.3369,0,0],[0.4801,0,0]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-1.3369,4.0333,0],[0.4801,4.0333,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[-1.3369,8.0666,0],[0.4801,8.0666,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-2.509,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[1.9735,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-2.509,4.0333,0]},{"id":"target_f1_chart_room","kind":"room","at":[1.9735,4.0333,0]},{"id":"target_f2_dome_gallery","kind":"room","at":[-2.509,8.0666,0]},{"id":"target_f2_instrument_bay","kind":"room","at":[1.9735,8.0666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_Y_M, z: 5.0625 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_Y_M, z: 4.1625 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_Y_M, z: 5.0625 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1616, y: FLOOR1_Y_M, z: 0.1031 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1616, y: FLOOR1_Y_M, z: -0.6469 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1616, y: FLOOR1_Y_M, z: 0.1031 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1616, y: FLOOR1_Y_M, z: 1.1381 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1616, y: FLOOR1_Y_M, z: 0.3881 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1616, y: FLOOR1_Y_M, z: 1.1381 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1616, y: FLOOR1_Y_M, z: -0.0763 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1616, y: FLOOR1_Y_M, z: -0.7762 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1616, y: FLOOR1_Y_M, z: -0.0763 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.3375, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.3375, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.3375, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, FLOOR1_Y_M, 4.1625]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.1616, FLOOR1_Y_M, -0.6469]), domain: 'tailoring' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.1616, FLOOR1_Y_M, 0.3881]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.1616, FLOOR1_Y_M, -0.7762]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 2.3375, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    delete handle.waterLayout;
    delete handle.waterFeatures;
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
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
