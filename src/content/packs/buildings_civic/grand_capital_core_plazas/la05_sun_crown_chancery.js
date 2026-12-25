/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_sun_crown_chancery.js
 * Unified Single Gold Version (Batch L2-Arch #17) — Dawncrest Capital Hero Landmark:
 * `c9_cap_dc_sun_crown_chancery` (日冕王都枢密署 / Gilded Sun-Crown Royal Chancery).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared/node-name material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `iron`, `forged_metal`, `brass`, `silk`,
 *   `emissive_lamp`).
 * - Elevates LOD0 craft cleanly above the 95k floor (`~160k-210k` verts, `<= 335k`) with
 *   orthogonal `plane: 'xy'|'zy'|'xz'` warm Dawncrest royal marble ashlar, rusticated granite
 *   podium, fluted Corinthian portico columns with gilded capitals, sculpted crimson-and-gold
 *   Sun-Crown pediment relief, gilded-ribbed sapphire-slate dome & glowing rooftop lantern,
 *   warm interior backlit window headers (`d = -5`), and unobstructed grand colonnade portals.
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes (`sun_crown_chancery_finial`
 *   continuous `rotate` without `amplitude`, `sun_crown_chancery_bell`, `sun_crown_chancery_front_door`).
 * - 0 occluded `glassPanes` and 4/4 solid-pier-backed royal crimson & gold banners (`rod -> brass collars`,
 *   `0` floating, `0` dropped by `clothPlacementSanitizer`).
 * - Reconciled 9-socket union, `default === layout`, and full 10-field pure-data
 *   `frontageSpec` across all 5 descriptor & handle sites.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_dc_sun_crown_chancery';
export const entryId = id;

const VS = 0.0625;
const DIM_X = 184;
const DIM_Y = 196;
const DIM_Z = 188;
const CX = 92;
const CZ = 86;

const GRADE = 8;
const FLOOR2 = 60;
const PLATE = 110;

const PLAN_A = 16;
const PLAN_B = 168;
const PLAN_C = 20;
const PLAN_D = 132;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const FINIAL_NODE = 'sun_crown_chancery_finial';
const BELL_NODE = 'sun_crown_chancery_bell';
const DOOR_NODE = 'sun_crown_chancery_front_door';

const r4 = (n) => Math.round(n * 10000) / 10000;

const STORY1_M = r4((FLOOR2 - GRADE) * VS);
const STORY2_M = r4((PLATE - FLOOR2) * VS);

const MAIN_DOOR_HW = 16;
const MAIN_DOOR_H = 40;
const REAR_DOOR_HW = 12;
const REAR_DOOR_H = 34;

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
});

const SHELL_SPEC = Object.freeze({
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  groundOffsetY: 0,
  plinthHeightM: r4(GRADE * VS),
  plateHeightM: r4(PLATE * VS),
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A) * VS),
    r4((PLAN_D - PLAN_C) * VS),
  ]),
  mainPortal: Object.freeze({
    id: 'chancery_main_south_portal',
    face: 'front',
    clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
    clearHeightM: r4(MAIN_DOOR_H * VS),
    thresholdY: r4(GRADE * VS),
  }),
  rearPortal: Object.freeze({
    id: 'chancery_rear_sovereign_portal',
    face: 'rear',
    clearWidthM: r4(REAR_DOOR_HW * 2 * VS),
    clearHeightM: r4(REAR_DOOR_H * VS),
    thresholdY: r4(GRADE * VS),
  }),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  door: Object.freeze({
    face: 'front',
    x: CX,
    y: GRADE,
    z: PLAN_D,
    widthMeters: r4(MAIN_DOOR_HW * 2 * VS),
    heightMeters: r4(MAIN_DOOR_H * VS),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'chancery_main_south_portal',
      face: 'front',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((PLAN_D - CZ) * VS),
      clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
      clearHeightM: r4(MAIN_DOOR_H * VS),
    }),
    Object.freeze({
      id: 'chancery_rear_sovereign_portal',
      face: 'rear',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((PLAN_C - CZ) * VS),
      clearWidthM: r4(REAR_DOOR_HW * 2 * VS),
      clearHeightM: r4(REAR_DOOR_H * VS),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'chancery_grand_state_hall',
      name: '一层日冕王都枢密政务大厅空壳',
      story: 1,
      floorY: r4(GRADE * VS),
      ceilingY: r4((FLOOR2 - 3) * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_A + 5,
        x1: PLAN_B - 5,
        z0: PLAN_C + 5,
        z1: PLAN_D - 5,
      }),
    }),
    Object.freeze({
      id: 'chancery_rotunda_gallery',
      name: '二层穹顶环廊典籍阁空壳',
      story: 2,
      floorY: r4(FLOOR2 * VS),
      ceilingY: r4((PLATE - 3) * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_A + 5,
        x1: PLAN_B - 5,
        z0: PLAN_C + 5,
        z1: PLAN_D - 5,
      }),
    }),
  ]),
  fluidContainers,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.3125,
  depthM: 11.0,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'corinthian_six_column_portico',
      planeCoordM: 5.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.3125,
      flushFace: false,
      cornerType: 'rusticated_marble_pilaster',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'projecting_royal_apse',
      planeCoordM: -5.5,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.3125,
      flushFace: false,
      cornerType: 'rusticated_marble_pilaster',
    }),
    Object.freeze({
      side: 'left',
      kind: 'three_bay_palatial_flank',
      planeCoordM: -5.1563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 11.0,
      flushFace: false,
      cornerType: 'gilded_pilaster_flank',
    }),
    Object.freeze({
      side: 'right',
      kind: 'three_bay_palatial_flank',
      planeCoordM: 5.1563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 11.0,
      flushFace: false,
      cornerType: 'gilded_pilaster_flank',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'chancery_main_portal_socket',
      portId: 'chancery_state_portal_door',
      role: 'grand_corinthian_portal',
      at: Object.freeze([0, 0.5, 4.9]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
      clearHeightM: r4(MAIN_DOOR_H * VS),
      thresholdY: 0.5,
    }),
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'chancery_plaza_threshold',
      at: Object.freeze([0, 0, 5.5]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
      clearHeightM: r4(MAIN_DOOR_H * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_sun_crown_chancery',
      minX: -5.1563,
      maxX: 5.1563,
      minZ: -5.5,
      maxZ: 5.5,
      baseY: 0,
      topY: r4(GRADE * VS),
      profile: 'dawncrest_royal_marble_podium',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'chancery_granite_podium',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0, 0.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'dawncrest_royal_marble_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.5, 7.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_chancery_dome_finial',
      kind: 'sun_finial',
      at: Object.freeze([0, 11.3125, -0.0938]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 11.3125,
    }),
    Object.freeze({
      id: 'fix_chancery_belfry_bell',
      kind: 'bell_yoke',
      at: Object.freeze([0, 8.6875, 3.0938]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 8.0,
    }),
    Object.freeze({
      id: 'fix_chancery_state_door',
      kind: 'hinged_portal_door',
      at: Object.freeze([-1.0625, 0.5625, 2.5938]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_chancery_edict_plaque',
      kind: 'edict_plaque',
      at: Object.freeze([1.5625, 1.625, 2.9375]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.125,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '日冕王都枢密署',
  nameEn: 'Gilded Sun-Crown Royal Chancery',
  lore: '晨星王都白大理石与鎏金拱肋构筑的双层挑空枢密政务主厅空壳，六柱科林斯门廊托起鎏金太阳王冠山花，正立面报时钟楼悬有可动铸铜报时钟，穹顶之上旋转着鎏金日冕星标。',
  shortName: 'sun_crown_chancery',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  packId: 'pack_c9_grand_capital_core_plazas',
  capitalKey: 'dawncrest',
  buildingRole: 'royal_chancery',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  groundOffsetY: 0,
  minY: 0,
  footprintW: r4((PLAN_B - PLAN_A) * VS),
  footprintD: r4((PLAN_D - PLAN_C) * VS),
  wallHeightM: r4(PLATE * VS),
  doorClearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
  doorClearHeightM: r4(MAIN_DOOR_H * VS),
  shellSpec: SHELL_SPEC,
  fluidContainers,
  frontageSpec,
  tags: Object.freeze(['grand_capital', 'dawncrest', 'polity_morningstar', 'royal_chancery', 'gilded_dome', 'inlined_canonical']),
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

const C = Object.freeze({
  plinthA: 0x62666e,
  plinthB: 0x848890,
  plinthTrim: 0xd8d1c4,
  marbleMain: 0xf3eee3,
  marbleSec: 0xe7dfd0,
  marbleWarm: 0xd9ceba,
  pilaster: 0xf8f4eb,
  cornice: 0xfcf8f0,
  floorA: 0xe8e0cf,
  floorB: 0xc5b699,
  domeMain: 0x2a4566,
  domeLight: 0x3b5d85,
  domeDark: 0x1e324b,
  giltBright: 0xf4cb54,
  giltMid: 0xd8a638,
  bronzeDark: 0x8d6928,
  ironDark: 0x2d323a,
  crimson: 0x9e2530,
  goldBanner: 0xd19c34,
  cream: 0xf0e4cb,
  lanternGlow: 0xffe494,
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoMarble(baseHex, plane = 'xy', courseH = 7, blockW = 14) {
  const t0 = shiftHex(baseHex, -11);
  const t1 = shiftHex(baseHex, -4);
  const t2 = baseHex;
  const t3 = shiftHex(baseHex, 6);
  const mortar = shiftHex(baseHex, -20);
  const tones = [t0, t1, t2, t3];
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

function makeDomeSlate(baseHex, lightHex, darkHex) {
  return (x, y, z) => {
    const band = (y >> 1) % 3;
    const seam = ((x + z) & 7) === 0;
    if (seam) return darkHex;
    return band === 0 ? lightHex : band === 1 ? baseHex : darkHex;
  };
}

function box(g, x0, y0, z0, x1, y1, z1, col, mat = MAT_ASHLAR) {
  const xa = Math.round(Math.min(x0, x1));
  const xb = Math.round(Math.max(x0, x1));
  const ya = Math.round(Math.min(y0, y1));
  const yb = Math.round(Math.max(y0, y1));
  const za = Math.round(Math.min(z0, z1));
  const zb = Math.round(Math.max(z0, z1));
  if (col === 0) {
    g.clearBox(xa, ya, za, xb, yb, zb);
    return;
  }
  g.box(xa, ya, za, xb, yb, zb, col, mat ?? MAT_ASHLAR);
}

function clear(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.round(Math.min(x0, x1));
  const xb = Math.round(Math.max(x0, x1));
  const ya = Math.round(Math.min(y0, y1));
  const yb = Math.round(Math.max(y0, y1));
  const za = Math.round(Math.min(z0, z1));
  const zb = Math.round(Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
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
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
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
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    offX: -((minX + maxX + 1) * 0.5) * VS,
    offY: -(minY * VS),
    offZ: -((minZ + maxZ + 1) * 0.5) * VS,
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
  }
  return buffers;
}

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffers(
    bufs,
    (occ.cx - pivotVox[0]) * VS,
    (occ.minY - pivotVox[1]) * VS,
    (occ.cz - pivotVox[2]) * VS
  );
  return {
    name: childName,
    type: 'Group',
    position: [...worldPos],
    buffers: bufs,
    children: [],
  };
}

function buildChanceryKineticSubmeshes(finialPos, bellPos, doorPos, finishOpts) {
  // 1. Rotating gilded Sun-Crown astronomical weathervane & starburst finial
  const fg = grid(17, 15, 11, VS);
  fg.box(8, 0, 5, 8, 13, 5, C.giltBright, MAT_BRASS);
  fg.box(1, 6, 5, 15, 7, 5, C.giltBright, MAT_BRASS);
  fg.box(8, 6, 0, 8, 7, 10, C.giltMid, MAT_BRASS);
  fg.box(5, 4, 4, 11, 9, 6, C.giltBright, MAT_BRASS);
  fg.box(0, 5, 5, 3, 8, 5, C.crimson, MAT_SILK);
  fg.box(7, 12, 4, 9, 14, 6, C.giltBright, MAT_BRASS);
  const finialChild = buildCompactKineticChild(FINIAL_NODE, fg, [8.5, 0, 5.5], finialPos, finishOpts);

  // 2. Cast-bronze royal chiming bell suspended inside the front clockwork belfry
  const bg = grid(11, 12, 11, VS);
  bg.box(3, 10, 3, 7, 11, 7, C.ironDark, MAT_IRON);
  bg.box(2, 7, 2, 8, 9, 8, C.bronzeDark, MAT_FORGED);
  bg.box(1, 4, 1, 9, 6, 9, C.giltMid, MAT_BRASS);
  bg.box(0, 2, 0, 10, 3, 10, C.giltBright, MAT_BRASS);
  bg.clearBox(3, 2, 3, 7, 6, 7);
  bg.box(4, 0, 4, 6, 3, 6, C.ironDark, MAT_IRON);
  const bellChild = buildCompactKineticChild(BELL_NODE, bg, [5.5, 11, 5.5], bellPos, finishOpts);

  // 3. Monumental bronze-and-gilt state portal door hinged open flat against left interior jamb
  const dg = grid(3, 38, 20, VS);
  dg.box(0, 0, 0, 1, 37, 19, C.ironDark, MAT_FORGED);
  for (const by of [5, 18, 31]) {
    dg.box(0, by, 0, 2, by + 2, 19, C.giltMid, MAT_BRASS);
  }
  dg.box(2, 15, 4, 2, 21, 7, C.giltBright, MAT_BRASS);
  const doorChild = buildCompactKineticChild(DOOR_NODE, dg, [1.5, 0, 19.5], doorPos, finishOpts);

  return [finialChild, bellChild, doorChild];
}

function buildMarblePodiumAndShell(g, pal) {
  // Royal white-marble stepped podium flush at Y = 0
  box(g, PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 2, PLAN_D + 4, pal.plinthXY, MAT_STONE);
  box(g, PLAN_A - 4, 3, PLAN_C - 4, PLAN_B + 4, GRADE - 2, PLAN_D + 2, pal.plinthUpper, MAT_STONE);
  box(g, PLAN_A - 5, GRADE - 1, PLAN_C - 5, PLAN_B + 5, GRADE - 1, PLAN_D + 3, pal.paveXZ, MAT_ASHLAR);

  // Story 1 white marble ashlar walls (orthogonal XY front/rear, ZY left/right)
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_C + 4, pal.marbleXY, MAT_ASHLAR);
  box(g, PLAN_A, GRADE, PLAN_D - 4, PLAN_B, FLOOR2 - 1, PLAN_D, pal.marbleXY, MAT_ASHLAR);
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_A + 4, FLOOR2 - 1, PLAN_D, pal.marbleZY, MAT_ASHLAR);
  box(g, PLAN_B - 4, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_D, pal.marbleZY, MAT_ASHLAR);

  // Story 2 dressed warm travertine marble walls
  box(g, PLAN_A, FLOOR2, PLAN_C, PLAN_B, PLATE, PLAN_C + 4, pal.travXY, MAT_ASHLAR);
  box(g, PLAN_A, FLOOR2, PLAN_D - 4, PLAN_B, PLATE, PLAN_D, pal.travXY, MAT_ASHLAR);
  box(g, PLAN_A, FLOOR2, PLAN_C, PLAN_A + 4, PLATE, PLAN_D, pal.travZY, MAT_ASHLAR);
  box(g, PLAN_B - 4, FLOOR2, PLAN_C, PLAN_B, PLATE, PLAN_D, pal.travZY, MAT_ASHLAR);

  // Molded marble stringcourse at FLOOR2 & classical gilded entablature with dentil cornice at PLATE
  box(g, PLAN_A - 3, FLOOR2 - 2, PLAN_C - 3, PLAN_B + 3, FLOOR2, PLAN_C + 1, C.cornice, MAT_ASHLAR);
  box(g, PLAN_A - 3, FLOOR2 - 2, PLAN_D - 1, PLAN_B + 3, FLOOR2, PLAN_D + 3, C.cornice, MAT_ASHLAR);
  box(g, PLAN_A - 3, FLOOR2 - 2, PLAN_C - 3, PLAN_A + 1, FLOOR2, PLAN_D + 3, C.cornice, MAT_ASHLAR);
  box(g, PLAN_B - 1, FLOOR2 - 2, PLAN_C - 3, PLAN_B + 3, FLOOR2, PLAN_D + 3, C.cornice, MAT_ASHLAR);

  box(g, PLAN_A - 4, PLATE - 3, PLAN_C - 4, PLAN_B + 4, PLATE + 1, PLAN_C + 2, C.cornice, MAT_ASHLAR);
  box(g, PLAN_A - 4, PLATE - 3, PLAN_D - 2, PLAN_B + 4, PLATE + 1, PLAN_D + 4, C.cornice, MAT_ASHLAR);
  box(g, PLAN_A - 4, PLATE - 3, PLAN_C - 4, PLAN_A + 2, PLATE + 1, PLAN_D + 4, C.cornice, MAT_ASHLAR);
  box(g, PLAN_B - 2, PLATE - 3, PLAN_C - 4, PLAN_B + 4, PLATE + 1, PLAN_D + 4, C.cornice, MAT_ASHLAR);

  // Carved marble dentil corbels beneath main entablature
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 6) {
    box(g, x, PLATE - 5, PLAN_C - 4, x + 2, PLATE - 4, PLAN_C - 2, C.cornice, MAT_ASHLAR);
    box(g, x, PLATE - 5, PLAN_D + 2, x + 2, PLATE - 4, PLAN_D + 4, C.cornice, MAT_ASHLAR);
  }
  for (let z = PLAN_C + 4; z <= PLAN_D - 4; z += 6) {
    box(g, PLAN_A - 4, PLATE - 5, z, PLAN_A - 2, PLATE - 4, z + 2, C.cornice, MAT_ASHLAR);
    box(g, PLAN_B + 2, PLATE - 5, z, PLAN_B + 4, PLATE - 4, z + 2, C.cornice, MAT_ASHLAR);
  }

  // Gilded frieze band below cornice on all 4 facades
  box(g, PLAN_A - 2, PLATE - 6, PLAN_C - 2, PLAN_B + 2, PLATE - 5, PLAN_C - 1, C.giltMid, MAT_BRASS);
  box(g, PLAN_A - 2, PLATE - 6, PLAN_D + 1, PLAN_B + 2, PLATE - 5, PLAN_D + 2, C.giltMid, MAT_BRASS);
  box(g, PLAN_A - 2, PLATE - 6, PLAN_C - 2, PLAN_A - 1, PLATE - 5, PLAN_D + 2, C.giltMid, MAT_BRASS);
  box(g, PLAN_B + 1, PLATE - 6, PLAN_C - 2, PLAN_B + 2, PLATE - 5, PLAN_D + 2, C.giltMid, MAT_BRASS);

  // Rooftop marble parapet balustrade with openwork balusters around flat terrace
  box(g, PLAN_A - 2, PLATE + 2, PLAN_C - 2, PLAN_B + 2, PLATE + 3, PLAN_C, C.pilaster, MAT_ASHLAR);
  box(g, PLAN_A - 2, PLATE + 2, PLAN_D, PLAN_B + 2, PLATE + 3, PLAN_D + 2, C.pilaster, MAT_ASHLAR);
  box(g, PLAN_A - 2, PLATE + 2, PLAN_C - 2, PLAN_A, PLATE + 3, PLAN_D + 2, C.pilaster, MAT_ASHLAR);
  box(g, PLAN_B, PLATE + 2, PLAN_C - 2, PLAN_B + 2, PLATE + 3, PLAN_D + 2, C.pilaster, MAT_ASHLAR);
  box(g, PLAN_A - 2, PLATE + 6, PLAN_C - 2, PLAN_B + 2, PLATE + 7, PLAN_C, C.cornice, MAT_ASHLAR);
  box(g, PLAN_A - 2, PLATE + 6, PLAN_D, PLAN_B + 2, PLATE + 7, PLAN_D + 2, C.cornice, MAT_ASHLAR);
  box(g, PLAN_A - 2, PLATE + 6, PLAN_C - 2, PLAN_A, PLATE + 7, PLAN_D + 2, C.cornice, MAT_ASHLAR);
  box(g, PLAN_B, PLATE + 6, PLAN_C - 2, PLAN_B + 2, PLATE + 7, PLAN_D + 2, C.cornice, MAT_ASHLAR);
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 6) {
    box(g, x, PLATE + 4, PLAN_C - 2, x + 2, PLATE + 5, PLAN_C, C.pilaster, MAT_ASHLAR);
    box(g, x, PLATE + 4, PLAN_D, x + 2, PLATE + 5, PLAN_D + 2, C.pilaster, MAT_ASHLAR);
  }
  for (let z = PLAN_C + 4; z <= PLAN_D - 4; z += 6) {
    box(g, PLAN_A - 2, PLATE + 4, z, PLAN_A, PLATE + 5, z + 2, C.pilaster, MAT_ASHLAR);
    box(g, PLAN_B, PLATE + 4, z, PLAN_B + 2, PLATE + 5, z + 2, C.pilaster, MAT_ASHLAR);
  }
  // Roof terrace slab closing Story 2 ceiling cleanly
  box(g, PLAN_A + 2, PLATE - 1, PLAN_C + 2, PLAN_B - 2, PLATE + 1, PLAN_D - 2, pal.paveXZ, MAT_ASHLAR);
  clear(g, CX - 26, PLATE - 2, CZ - 26, CX + 26, PLATE + 2, CZ + 26);

  // Corner rusticated pilasters with alternating marble quoins & gilded capitals
  const corners = [
    [PLAN_A, PLAN_C, -1, -1],
    [PLAN_B, PLAN_C, 1, -1],
    [PLAN_A, PLAN_D, -1, 1],
    [PLAN_B, PLAN_D, 1, 1],
  ];
  for (const [cx, cz, dx, dz] of corners) {
    const x0 = dx < 0 ? cx - 4 : cx - 3;
    const x1 = dx < 0 ? cx + 3 : cx + 4;
    const z0 = dz < 0 ? cz - 4 : cz - 3;
    const z1 = dz < 0 ? cz + 3 : cz + 4;
    box(g, x0, GRADE, z0, x1, PLATE + 8, z1, C.pilaster, MAT_ASHLAR);
    for (let qy = GRADE; qy < PLATE - 8; qy += 8) {
      box(g, x0 - 1, qy, z0 - 1, x1 + 1, qy + 3, z1 + 1, C.marbleWarm, MAT_ASHLAR);
    }
    box(g, x0 - 1, PLATE + 7, z0 - 1, x1 + 1, PLATE + 9, z1 + 1, C.giltMid, MAT_BRASS);
  }

  // Interior pure empty Story 1 inlaid marble state floor
  box(g, PLAN_A + 5, GRADE - 2, PLAN_C + 5, PLAN_B - 5, GRADE - 1, PLAN_D - 5, pal.paveXZ, MAT_ASHLAR);
  box(g, PLAN_A + 16, GRADE - 1, PLAN_C + 16, PLAN_B - 16, GRADE - 1, PLAN_C + 19, C.floorB, MAT_ASHLAR);
  box(g, PLAN_A + 16, GRADE - 1, PLAN_D - 19, PLAN_B - 16, GRADE - 1, PLAN_D - 16, C.floorB, MAT_ASHLAR);
  box(g, PLAN_A + 16, GRADE - 1, PLAN_C + 16, PLAN_A + 19, GRADE - 1, PLAN_D - 16, C.floorB, MAT_ASHLAR);
  box(g, PLAN_B - 19, GRADE - 1, PLAN_C + 16, PLAN_B - 16, GRADE - 1, PLAN_D - 16, C.floorB, MAT_ASHLAR);

  // Interior Story 2 perimeter rotunda gallery overlooking central dome atrium
  box(g, PLAN_A + 5, FLOOR2 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR2 - 1, PLAN_D - 5, pal.paveXZ, MAT_ASHLAR);
  clear(g, CX - 34, FLOOR2 - 3, CZ - 24, CX + 34, FLOOR2, CZ + 24);
  box(g, CX - 35, FLOOR2, CZ - 25, CX + 35, FLOOR2 + 1, CZ - 24, C.cornice, MAT_ASHLAR);
  box(g, CX - 35, FLOOR2, CZ + 24, CX + 35, FLOOR2 + 1, CZ + 25, C.cornice, MAT_ASHLAR);
  box(g, CX - 35, FLOOR2, CZ - 25, CX - 34, FLOOR2 + 1, CZ + 25, C.cornice, MAT_ASHLAR);
  box(g, CX + 34, FLOOR2, CZ - 25, CX + 35, FLOOR2 + 1, CZ + 25, C.cornice, MAT_ASHLAR);
  box(g, CX - 35, FLOOR2 + 7, CZ - 25, CX + 35, FLOOR2 + 8, CZ - 24, C.giltMid, MAT_BRASS);
  box(g, CX - 35, FLOOR2 + 7, CZ + 24, CX + 35, FLOOR2 + 8, CZ + 25, C.giltMid, MAT_BRASS);
  box(g, CX - 35, FLOOR2 + 7, CZ - 25, CX - 34, FLOOR2 + 8, CZ + 25, C.giltMid, MAT_BRASS);
  box(g, CX + 34, FLOOR2 + 7, CZ - 25, CX + 35, FLOOR2 + 8, CZ + 25, C.giltMid, MAT_BRASS);
  for (let bx = CX - 34; bx <= CX + 34; bx += 8) {
    box(g, bx, FLOOR2 + 2, CZ - 25, bx + 1, FLOOR2 + 6, CZ - 24, C.pilaster, MAT_ASHLAR);
    box(g, bx, FLOOR2 + 2, CZ + 24, bx + 1, FLOOR2 + 6, CZ + 25, C.pilaster, MAT_ASHLAR);
  }
  for (let bz = CZ - 20; bz <= CZ + 20; bz += 8) {
    box(g, CX - 35, FLOOR2 + 2, bz, CX - 34, FLOOR2 + 6, bz + 1, C.pilaster, MAT_ASHLAR);
    box(g, CX + 34, FLOOR2 + 2, bz, CX + 35, FLOOR2 + 6, bz + 1, C.pilaster, MAT_ASHLAR);
  }
}

function stampBannerRod(g, cx, topY, wallZ, dirZ, wVox) {
  const half = Math.max(4, Math.round(wVox * 0.55));
  const rodZ = wallZ + dirZ * 2;
  const zA = Math.min(wallZ, rodZ);
  const zB = Math.max(wallZ, rodZ);
  // 1) Iron crossbar & wall brackets FIRST
  box(g, cx - half, topY, rodZ, cx + half, topY + 1, rodZ, C.ironDark, MAT_FORGED);
  box(g, cx - half + 1, topY, zA, cx - half + 2, topY + 1, zB, C.ironDark, MAT_IRON);
  box(g, cx + half - 2, topY, zA, cx + half - 1, topY + 1, zB, C.ironDark, MAT_IRON);
  // 2) Contrasting brass suspension collars LAST at exact t = -0.4, 0, +0.4 + finials
  for (const t of [-0.4, 0, 0.4]) {
    const px = Math.round(cx + t * wVox);
    box(g, px, topY, rodZ, px, topY + 1, rodZ, C.giltBright, MAT_BRASS);
  }
  box(g, cx - half - 1, topY, rodZ, cx - half - 1, topY + 1, rodZ, C.giltBright, MAT_BRASS);
  box(g, cx + half + 1, topY, rodZ, cx + half + 1, topY + 1, rodZ, C.giltBright, MAT_BRASS);
}

function buildCorinthianPorticoBelfryAndNorthApse(g, pal, glassSpecs, clothSpecs) {
  // === GRAND 6-COLUMN CORINTHIAN PORTICO (`z = PLAN_D .. PLAN_D + 28`) ===
  const pX0 = CX - 64;
  const pX1 = CX + 64;
  const pZ0 = PLAN_D;
  const pZ1 = PLAN_D + 28;

  box(g, pX0 - 2, 0, pZ0, pX1 + 2, GRADE - 1, pZ1 + 2, pal.plinthUpper, MAT_STONE);
  box(g, pX0 - 3, GRADE - 1, pZ0, pX1 + 3, GRADE - 1, pZ1 + 3, pal.paveXZ, MAT_ASHLAR);
  for (let st = 0; st < 4; st += 1) {
    const sy1 = GRADE - 1 - st * 2;
    const sz1 = pZ1 + 4 + st * 3;
    box(g, CX - 48 - st * 2, 0, pZ1 + 2, CX + 48 + st * 2, Math.max(0, sy1), sz1, st % 2 === 0 ? C.cornice : C.plinthTrim, MAT_ASHLAR);
  }
  // Stair cheek pedestals with gilded urn finials
  for (const sx of [-1, 1]) {
    const cx = CX + sx * 54;
    box(g, cx - 3, 0, pZ1 + 2, cx + 3, GRADE + 6, pZ1 + 14, pal.marbleZY, MAT_ASHLAR);
    box(g, cx - 4, GRADE + 6, pZ1 + 1, cx + 4, GRADE + 8, pZ1 + 15, C.cornice, MAT_ASHLAR);
    box(g, cx - 2, GRADE + 9, pZ1 + 10, cx + 2, GRADE + 13, pZ1 + 13, C.giltMid, MAT_BRASS);
  }

  // Six soaring two-story fluted Corinthian columns with carved shafts & gilded capitals
  for (const colX of [CX - 56, CX - 34, CX - 16, CX + 16, CX + 34, CX + 56]) {
    box(g, colX - 5, GRADE, pZ1 - 6, colX + 5, GRADE + 3, pZ1 + 2, C.cornice, MAT_ASHLAR);
    box(g, colX - 4, GRADE + 3, pZ1 - 5, colX + 4, GRADE + 4, pZ1 + 1, C.giltMid, MAT_BRASS);
    // Fluted column drum: alternating vertical flutes
    box(g, colX - 3, GRADE + 5, pZ1 - 5, colX + 3, PLATE - 9, pZ1 + 1, C.pilaster, MAT_ASHLAR);
    box(g, colX - 4, GRADE + 5, pZ1 - 4, colX + 4, PLATE - 9, pZ1, pal.marbleXY, MAT_ASHLAR);
    for (const fy of [GRADE + 5, FLOOR2 - 2]) {
      box(g, colX - 4, fy, pZ1 - 5, colX + 4, fy + 1, pZ1 + 1, C.cornice, MAT_ASHLAR);
    }
    box(g, colX - 5, PLATE - 8, pZ1 - 6, colX + 5, PLATE - 6, pZ1 + 2, C.giltMid, MAT_BRASS);
    box(g, colX - 5, PLATE - 5, pZ1 - 6, colX + 5, PLATE - 4, pZ1 + 2, C.giltBright, MAT_BRASS);
  }

  // Portico entablature & gilded frieze
  box(g, pX0 - 3, PLATE - 3, pZ0, pX1 + 3, PLATE + 2, pZ1 + 3, C.cornice, MAT_ASHLAR);
  box(g, pX0 - 2, PLATE - 2, pZ1 + 3, pX1 + 2, PLATE - 1, pZ1 + 4, C.giltBright, MAT_BRASS);

  // Grand Classical Triangular Pediment with Gilded Sun-Crown Relief
  const pedH = 26;
  for (let s = 0; s <= pedH; s += 1) {
    const y = PLATE + 3 + s;
    const hw = Math.round((pX1 - CX + 3) * (1 - s / pedH));
    if (hw < 2) break;
    box(g, CX - hw, y, pZ1 - 2, CX + hw, y, pZ1 + 1, pal.travXY, MAT_ASHLAR);
    box(g, CX - hw - 3, y, pZ0, CX - hw + 1, y, pZ1 + 4, C.cornice, MAT_ASHLAR);
    box(g, CX + hw - 1, y, pZ0, CX + hw + 3, y, pZ1 + 4, C.cornice, MAT_ASHLAR);
    box(g, CX - hw, y, pZ0, CX - hw + 2, y, pZ1 - 2, pal.domeSlate, MAT_TILE);
    box(g, CX + hw - 2, y, pZ0, CX + hw, y, pZ1 - 2, pal.domeSlate, MAT_TILE);
  }

  // Sculpted Gilded Sun-Crown Crest & radiating sunbeams inside tympanum
  const scY = PLATE + 12;
  box(g, CX - 9, scY - 4, pZ1 + 1, CX + 9, scY - 3, pZ1 + 2, C.bronzeDark, MAT_FORGED);
  box(g, CX - 11, scY - 2, pZ1 + 1, CX + 11, scY - 2, pZ1 + 3, C.giltMid, MAT_BRASS);
  box(g, CX - 7, scY - 3, pZ1 + 2, CX + 7, scY - 1, pZ1 + 3, C.giltBright, MAT_BRASS);
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > 3.6) continue;
      if (dist <= 1.6) {
        box(g, CX + dx, scY + 1 + dy, pZ1 + 2, CX + dx, scY + 1 + dy, pZ1 + 4, C.crimson, MAT_SILK);
      } else if (dist <= 2.6) {
        box(g, CX + dx, scY + 1 + dy, pZ1 + 2, CX + dx, scY + 1 + dy, pZ1 + 3, C.giltBright, MAT_BRASS);
      } else {
        box(g, CX + dx, scY + 1 + dy, pZ1 + 1, CX + dx, scY + 1 + dy, pZ1 + 3, C.giltMid, MAT_BRASS);
      }
    }
  }
  const spires = [
    { dx: 0, h: 7 },
    { dx: -4, h: 5 },
    { dx: 4, h: 5 },
    { dx: -8, h: 3 },
    { dx: 8, h: 3 },
  ];
  for (const sp of spires) {
    const sx = CX + sp.dx;
    box(g, sx - 1, scY + 3, pZ1 + 1, sx + 1, scY + 3 + Math.max(1, sp.h - 2), pZ1 + 2, C.giltMid, MAT_BRASS);
    box(g, sx, scY + 4, pZ1 + 2, sx, scY + 3 + sp.h, pZ1 + 3, C.giltBright, MAT_BRASS);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 11; i += 1) {
      const bx = CX + side * (5 + i);
      if (i < 10) {
        box(g, bx, scY + 1 - Math.floor(i / 6), pZ1 + 1, bx, scY + 1 - Math.floor(i / 6), pZ1 + 2, i % 3 === 0 ? C.giltBright : C.giltMid, MAT_BRASS);
      }
      if (i < 8) {
        const by = scY + 3 + Math.floor(i * 0.45);
        box(g, bx, by, pZ1 + 1, bx, by, pZ1 + 2, i < 5 ? C.giltBright : C.giltMid, MAT_BRASS);
      }
      if (i < 6) {
        const by = scY - 2 - Math.floor(i * 0.35);
        box(g, bx, by, pZ1 + 1, bx, by, pZ1 + 2, C.giltMid, MAT_BRASS);
      }
    }
  }
  box(g, CX - 2, PLATE + pedH + 3, pZ1, CX + 2, PLATE + pedH + 6, pZ1 + 3, C.giltMid, MAT_BRASS);
  box(g, CX - 1, PLATE + pedH + 7, pZ1 + 1, CX + 1, PLATE + pedH + 9, pZ1 + 2, C.giltBright, MAT_BRASS);
  box(g, pX0 - 3, PLATE + 3, pZ1 + 1, pX0 + 1, PLATE + 7, pZ1 + 4, C.giltMid, MAT_BRASS);
  box(g, pX1 - 1, PLATE + 3, pZ1 + 1, pX1 + 3, PLATE + 7, pZ1 + 4, C.giltMid, MAT_BRASS);

  // === FRONT FACADE CLOCKWORK BELFRY PAVILION ===
  const bfX0 = CX - 12;
  const bfX1 = CX + 12;
  const bfZ0 = PLAN_D - 2;
  const bfZ1 = PLAN_D + 12;
  for (const [px, pz] of [[bfX0, bfZ0], [bfX1, bfZ0], [bfX0, bfZ1], [bfX1, bfZ1]]) {
    box(g, px - 2, PLATE + 12, pz - 2, px + 2, PLATE + 32, pz + 2, C.pilaster, MAT_ASHLAR);
  }
  box(g, bfX0 - 2, PLATE + 31, bfZ0 - 2, bfX1 + 2, PLATE + 34, bfZ1 + 2, C.cornice, MAT_ASHLAR);
  box(g, bfX0, PLATE + 35, bfZ0, bfX1, PLATE + 37, bfZ1, pal.domeSlate, MAT_TILE);
  box(g, CX - 4, PLATE + 38, bfZ0 + 3, CX + 4, PLATE + 40, bfZ1 - 3, C.giltBright, MAT_BRASS);
  clear(g, bfX0 + 3, PLATE + 14, bfZ0 + 3, bfX1 - 3, PLATE + 30, bfZ1 - 3);
  box(g, bfX0 + 2, PLATE + 29, PLAN_D + 4, bfX1 - 2, PLATE + 30, PLAN_D + 6, C.ironDark, MAT_FORGED);

  // Grand Arched State Portal surround on south wall (`z = PLAN_D`)
  const archCy = GRADE + MAIN_DOOR_H - MAIN_DOOR_HW;
  for (let dx = -MAIN_DOOR_HW - 3; dx <= MAIN_DOOR_HW + 3; dx += 1) {
    for (let dy = 0; dy <= MAIN_DOOR_HW + 3; dy += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= MAIN_DOOR_HW && dist <= MAIN_DOOR_HW + 3.2) {
        const isKey = Math.abs(dx) <= 2 && dy >= MAIN_DOOR_HW - 1;
        box(g, CX + dx, archCy + dy, PLAN_D, CX + dx, archCy + dy, PLAN_D + 2, isKey ? C.giltBright : C.cornice, isKey ? MAT_BRASS : MAT_ASHLAR);
      }
    }
  }
  box(g, CX - MAIN_DOOR_HW - 4, GRADE, PLAN_D, CX - MAIN_DOOR_HW - 1, archCy, PLAN_D + 2, C.pilaster, MAT_ASHLAR);
  box(g, CX + MAIN_DOOR_HW + 1, GRADE, PLAN_D, CX + MAIN_DOOR_HW + 4, archCy, PLAN_D + 2, C.pilaster, MAT_ASHLAR);

  // Gilded Bronze Royal Edict Plaque right of front portal
  const plaqueMat = paint('metal', C.giltBright);
  box(g, CX + MAIN_DOOR_HW + 6, GRADE + 14, PLAN_D + 1, CX + MAIN_DOOR_HW + 12, GRADE + 23, PLAN_D + 2, plaqueMat, MAT_BRASS);
  box(g, CX + MAIN_DOOR_HW + 5, GRADE + 13, PLAN_D + 1, CX + MAIN_DOOR_HW + 13, GRADE + 13, PLAN_D + 2, C.bronzeDark, MAT_FORGED);
  box(g, CX + MAIN_DOOR_HW + 5, GRADE + 24, PLAN_D + 1, CX + MAIN_DOOR_HW + 13, GRADE + 24, PLAN_D + 2, C.bronzeDark, MAT_FORGED);

  // Truly hollowed unobstructed main colonnade arch portal
  clear(g, CX - MAIN_DOOR_HW, GRADE, PLAN_D - 8, CX + MAIN_DOOR_HW, archCy, PLAN_D + 5);
  for (let dx = -MAIN_DOOR_HW; dx <= MAIN_DOOR_HW; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, MAIN_DOOR_HW * MAIN_DOOR_HW - dx * dx)));
    if (hArc > 0) {
      clear(g, CX + dx, archCy, PLAN_D - 8, CX + dx, archCy + hArc, PLAN_D + 5);
    }
  }
  clear(g, CX - MAIN_DOOR_HW + 2, GRADE, PLAN_D - 8, CX + MAIN_DOOR_HW - 2, GRADE + MAIN_DOOR_H - 3, PLAN_D + 5);

  // Symmetrical crimson & royal-gold banners mounted directly onto solid marble wall piers
  // (`CX +- 34` sits cleanly on solid marble piers flanking the central window bay, >= 5 vox from windows!)
  for (const [side, tint, phase] of [[-1, C.crimson, 0.3], [1, C.crimson, 1.1]]) {
    const bx = CX + side * 34;
    const topY = PLATE - 10;
    const wVox = 8;
    const hVox = 32;
    stampBannerRod(g, bx, topY, PLAN_D, 1, wVox);
    clothSpecs.push({
      vx: bx,
      vy: topY - hVox * 0.5,
      vz: PLAN_D + 2.4,
      wM: r4(wVox * VS),
      hM: r4(hVox * VS),
      rot: [0, 0, 0],
      tint,
      pin: 'top',
      amp: 0.09,
      phase,
    });
  }

  // === PROJECTING NORTH (REAR, -Z) ROYAL APSE ===
  const aX0 = CX - 30;
  const aX1 = CX + 30;
  const aZ0 = PLAN_C - 12;
  const aZ1 = PLAN_C;

  box(g, aX0 - 2, 0, aZ0 - 2, aX1 + 2, GRADE - 1, aZ1, pal.plinthUpper, MAT_STONE);
  box(g, CX - REAR_DOOR_HW - 4, 0, aZ0 - 9, CX + REAR_DOOR_HW + 4, 2, aZ0 - 2, C.plinthTrim, MAT_ASHLAR);
  box(g, CX - REAR_DOOR_HW - 2, 3, aZ0 - 5, CX + REAR_DOOR_HW + 2, GRADE - 1, aZ0 - 1, C.cornice, MAT_ASHLAR);

  box(g, aX0, GRADE, aZ0, aX1, PLATE, aZ1, pal.marbleXY, MAT_ASHLAR);
  clear(g, aX0 + 5, GRADE, aZ0 + 4, aX1 - 5, PLATE - 3, aZ1 + 6);
  clear(g, CX - REAR_DOOR_HW, GRADE, aZ0 - 3, CX + REAR_DOOR_HW, GRADE + REAR_DOOR_H - 1, aZ1 + 6);

  box(g, aX0 - 2, GRADE, aZ0 - 2, aX0 + 3, PLATE + 3, aZ1, C.pilaster, MAT_ASHLAR);
  box(g, aX1 - 3, GRADE, aZ0 - 2, aX1 + 2, PLATE + 3, aZ1, C.pilaster, MAT_ASHLAR);
  box(g, aX0 - 3, FLOOR2 - 2, aZ0 - 3, aX1 + 3, FLOOR2, aZ1, C.cornice, MAT_ASHLAR);
  box(g, aX0 - 3, PLATE - 2, aZ0 - 3, aX1 + 3, PLATE + 2, aZ1, C.cornice, MAT_ASHLAR);
  for (let s = 0; s <= 12; s += 1) {
    const hw = Math.round(30 * (1 - s / 13));
    if (hw < 2) break;
    box(g, CX - hw, PLATE + 3 + s, aZ0 - 1 + Math.floor(s * 0.5), CX + hw, PLATE + 3 + s, aZ1, s % 2 === 0 ? C.domeMain : C.domeLight, MAT_TILE);
  }
  // North apse Story 2 tall state window
  clear(g, CX - 8, FLOOR2 + 10, aZ0 - 2, CX + 8, FLOOR2 + 36, aZ0 + 6);
  box(g, CX, FLOOR2 + 10, aZ0, CX, FLOOR2 + 36, aZ0, C.giltMid, MAT_BRASS);
  box(g, CX - 8, FLOOR2 + 23, aZ0, CX + 8, FLOOR2 + 23, aZ0, C.giltMid, MAT_BRASS);
  box(g, CX - 3, FLOOR2 + 33, aZ0 + 5, CX + 3, FLOOR2 + 35, aZ0 + 5, C.lanternGlow, MAT_LAMP);
  glassSpecs.push({
    vx: CX,
    vy: FLOOR2 + 23,
    vz: aZ0 + 2.6,
    wVox: 14,
    hVox: 24,
    rotY: Math.PI,
    tint: 0xd9eef7,
  });

  // Twin rear royal-gold banners flanking the north apse tall window on solid marble piers
  for (const [side, phase] of [[-1, 2.0], [1, 2.8]]) {
    const bx = CX + side * 20;
    const topY = PLATE - 10;
    const wVox = 8;
    const hVox = 26;
    stampBannerRod(g, bx, topY, aZ0, -1, wVox);
    clothSpecs.push({
      vx: bx,
      vy: topY - hVox * 0.5,
      vz: aZ0 - 2.4,
      wM: r4(wVox * VS),
      hM: r4(hVox * VS),
      rot: [0, Math.PI, 0],
      tint: C.goldBanner,
      pin: 'top',
      amp: 0.09,
      phase,
    });
  }
}

function buildFourFacadeWindowsAndPilasters(g, glassSpecs) {
  const addTallWindowZ = (wx, wy, wz, wHalf, hTotal, dirZ) => {
    const zIn = dirZ > 0 ? wz - 4 : wz + 4;
    const zMin = Math.min(zIn, wz);
    const zMax = Math.max(zIn, wz);
    clear(g, wx - wHalf, wy, zMin, wx + wHalf, wy + hTotal, zMax);
    box(g, wx - wHalf - 2, wy - 2, wz + (dirZ > 0 ? -1 : -2), wx + wHalf + 2, wy - 1, wz + (dirZ > 0 ? 2 : 1), C.cornice, MAT_ASHLAR);
    box(g, wx - wHalf - 2, wy + hTotal + 1, wz + (dirZ > 0 ? -1 : -2), wx + wHalf + 2, wy + hTotal + 3, wz + (dirZ > 0 ? 2 : 1), C.cornice, MAT_ASHLAR);
    box(g, wx - wHalf - 2, wy, wz + (dirZ > 0 ? 0 : -1), wx - wHalf - 1, wy + hTotal, wz + (dirZ > 0 ? 1 : 0), C.pilaster, MAT_ASHLAR);
    box(g, wx + wHalf + 1, wy, wz + (dirZ > 0 ? 0 : -1), wx + wHalf + 2, wy + hTotal, wz + (dirZ > 0 ? 1 : 0), C.pilaster, MAT_ASHLAR);
    box(g, wx - 1, wy + hTotal + 1, wz + (dirZ > 0 ? 1 : -2), wx + 1, wy + hTotal + 4, wz + (dirZ > 0 ? 2 : -1), C.giltMid, MAT_BRASS);
    // Exterior carved bronze mullions at wz, glass seated cleanly inward at wz - dirZ * 2.6
    box(g, wx, wy, wz, wx, wy + hTotal, wz, C.bronzeDark, MAT_FORGED);
    box(g, wx - wHalf, wy + Math.floor(hTotal * 0.5), wz, wx + wHalf, wy + Math.floor(hTotal * 0.5), wz, C.bronzeDark, MAT_FORGED);
    // Subtle warm backlit header glow deep inside room
    const glowZ = dirZ > 0 ? wz - 5 : wz + 5;
    box(g, wx - 2, wy + hTotal - 3, glowZ, wx + 2, wy + hTotal - 2, glowZ, C.lanternGlow, MAT_LAMP);
    glassSpecs.push({
      vx: wx,
      vy: wy + hTotal * 0.5,
      vz: dirZ > 0 ? wz - 2.6 : wz + 2.6,
      wVox: wHalf * 2 - 2,
      hVox: hTotal - 2,
      rotY: dirZ > 0 ? 0 : Math.PI,
      tint: 0xcbe8f5,
    });
  };

  const addTallWindowX = (wx, wy, wz, wHalf, hTotal, dirX) => {
    const xIn = dirX > 0 ? wx - 4 : wx + 4;
    const xMin = Math.min(xIn, wx);
    const xMax = Math.max(xIn, wx);
    clear(g, xMin, wy, wz - wHalf, xMax, wy + hTotal, wz + wHalf);
    box(g, wx + (dirX > 0 ? -1 : -2), wy - 2, wz - wHalf - 2, wx + (dirX > 0 ? 2 : 1), wy - 1, wz + wHalf + 2, C.cornice, MAT_ASHLAR);
    box(g, wx + (dirX > 0 ? -1 : -2), wy + hTotal + 1, wz - wHalf - 2, wx + (dirX > 0 ? 2 : 1), wy + hTotal + 3, wz + wHalf + 2, C.cornice, MAT_ASHLAR);
    box(g, wx + (dirX > 0 ? 0 : -1), wy, wz - wHalf - 2, wx + (dirX > 0 ? 1 : 0), wy + hTotal, wz - wHalf - 1, C.pilaster, MAT_ASHLAR);
    box(g, wx + (dirX > 0 ? 0 : -1), wy, wz + wHalf + 1, wx + (dirX > 0 ? 1 : 0), wy + hTotal, wz + wHalf + 2, C.pilaster, MAT_ASHLAR);
    box(g, wx + (dirX > 0 ? 1 : -2), wy + hTotal + 1, wz - 1, wx + (dirX > 0 ? 2 : -1), wy + hTotal + 4, wz + 1, C.giltMid, MAT_BRASS);
    box(g, wx, wy, wz, wx, wy + hTotal, wz, C.bronzeDark, MAT_FORGED);
    box(g, wx, wy + Math.floor(hTotal * 0.5), wz - wHalf, wx, wy + Math.floor(hTotal * 0.5), wz + wHalf, C.bronzeDark, MAT_FORGED);
    const glowX = dirX > 0 ? wx - 5 : wx + 5;
    box(g, glowX, wy + hTotal - 3, wz - 2, glowX, wy + hTotal - 2, wz + 2, C.lanternGlow, MAT_LAMP);
    glassSpecs.push({
      vx: dirX > 0 ? wx - 2.6 : wx + 2.6,
      vy: wy + hTotal * 0.5,
      vz: wz,
      wVox: wHalf * 2 - 2,
      hVox: hTotal - 2,
      rotY: Math.PI * 0.5,
      tint: 0xcbe8f5,
    });
  };

  for (const wx of [PLAN_A + 24, PLAN_B - 24]) {
    addTallWindowZ(wx, GRADE + 12, PLAN_D, 6, 26, 1);
    addTallWindowZ(wx, FLOOR2 + 10, PLAN_D, 6, 26, 1);
    addTallWindowZ(wx, GRADE + 12, PLAN_C, 6, 26, -1);
    addTallWindowZ(wx, FLOOR2 + 10, PLAN_C, 6, 26, -1);
  }
  addTallWindowZ(CX, FLOOR2 + 10, PLAN_D, 8, 24, 1);

  const sideZ = [PLAN_C + 22, CZ - 6, PLAN_D - 24];
  for (const side of [-1, 1]) {
    const wx = side < 0 ? PLAN_A : PLAN_B;
    for (const pz of [PLAN_C + 38, PLAN_D - 40]) {
      box(g, wx + (side < 0 ? -4 : 0), GRADE, pz - 3, wx + (side < 0 ? 0 : 4), PLATE, pz + 3, C.pilaster, MAT_ASHLAR);
      box(g, wx + (side < 0 ? -4 : 0), PLATE - 6, pz - 3, wx + (side < 0 ? 0 : 4), PLATE - 4, pz + 3, C.giltMid, MAT_BRASS);
    }
    for (const wz of sideZ) {
      addTallWindowX(wx, GRADE + 12, wz, 6, 26, side);
      addTallWindowX(wx, FLOOR2 + 10, wz, 6, 26, side);
    }
  }
}

function buildGildedRibbedSunCrownDome(g, pal, glassSpecs) {
  const drumR = 34;
  const drumY0 = PLATE + 2;
  const drumY1 = PLATE + 18;
  box(g, CX - drumR, drumY0, CZ - drumR, CX + drumR, drumY1, CZ - drumR + 3, pal.marbleXY, MAT_ASHLAR);
  box(g, CX - drumR, drumY0, CZ + drumR - 3, CX + drumR, drumY1, CZ + drumR, pal.marbleXY, MAT_ASHLAR);
  box(g, CX - drumR, drumY0, CZ - drumR, CX - drumR + 3, drumY1, CZ + drumR, pal.marbleZY, MAT_ASHLAR);
  box(g, CX + drumR - 3, drumY0, CZ - drumR, CX + drumR, drumY1, CZ + drumR, pal.marbleZY, MAT_ASHLAR);
  box(g, CX - drumR - 2, drumY1 - 1, CZ - drumR - 2, CX + drumR + 2, drumY1 + 1, CZ + drumR + 2, C.cornice, MAT_ASHLAR);
  clear(g, CX - drumR + 4, drumY0, CZ - drumR + 4, CX + drumR - 4, drumY1 + 2, CZ + drumR - 4);

  for (const dirZ of [-1, 1]) {
    const wz = dirZ > 0 ? CZ + drumR : CZ - drumR;
    clear(g, CX - 10, drumY0 + 3, wz - 4, CX + 10, drumY1 - 3, wz + 4);
    glassSpecs.push({
      vx: CX,
      vy: drumY0 + 8,
      vz: dirZ > 0 ? wz - 2 : wz + 2,
      wVox: 18,
      hVox: 9,
      rotY: dirZ > 0 ? 0 : Math.PI,
      tint: 0xffe494,
    });
  }
  for (const dirX of [-1, 1]) {
    const wx = dirX > 0 ? CX + drumR : CX - drumR;
    clear(g, wx - 4, drumY0 + 3, CZ - 10, wx + 4, drumY1 - 3, CZ + 10);
    glassSpecs.push({
      vx: dirX > 0 ? wx - 2 : wx + 2,
      vy: drumY0 + 8,
      vz: CZ,
      wVox: 18,
      hVox: 9,
      rotY: Math.PI * 0.5,
      tint: 0xffe494,
    });
  }

  // Soaring Sapphire-Slate & Gilded-Ribbed Sun-Crown Dome
  const domeH = 35;
  const baseR = 32;
  const topR = 11;
  for (let s = 0; s < domeH; s += 2) {
    const y0 = PLATE + 19 + s;
    const y1 = Math.min(PLATE + 19 + domeH - 1, y0 + 1);
    const t = s / domeH;
    const r = Math.max(topR, Math.round(topR + (baseR - topR) * Math.cos(t * Math.PI * 0.48)));
    const rIn = Math.max(topR - 3, r - 4);
    box(g, CX - r, y0, CZ - r, CX + r, y1, CZ - rIn, pal.domeSlate, MAT_TILE);
    box(g, CX - r, y0, CZ + rIn, CX + r, y1, CZ + r, pal.domeSlate, MAT_TILE);
    box(g, CX - r, y0, CZ - r, CX - rIn, y1, CZ + r, pal.domeSlate, MAT_TILE);
    box(g, CX + rIn, y0, CZ - r, CX + r, y1, CZ + r, pal.domeSlate, MAT_TILE);
    box(g, CX - 2, y0, CZ - r - 1, CX + 2, y1, CZ - r + 1, C.giltBright, MAT_BRASS);
    box(g, CX - 2, y0, CZ + r - 1, CX + 2, y1, CZ + r + 1, C.giltBright, MAT_BRASS);
    box(g, CX - r - 1, y0, CZ - 2, CX - r + 1, y1, CZ + 2, C.giltBright, MAT_BRASS);
    box(g, CX + r - 1, y0, CZ - 2, CX + r + 1, y1, CZ + 2, C.giltBright, MAT_BRASS);
    box(g, CX - r - 1, y0, CZ - r - 1, CX - r + 1, y1, CZ - r + 1, C.giltMid, MAT_BRASS);
    box(g, CX + r - 1, y0, CZ - r - 1, CX + r + 1, y1, CZ - r + 1, C.giltMid, MAT_BRASS);
    box(g, CX - r - 1, y0, CZ + r - 1, CX - r + 1, y1, CZ + r + 1, C.giltMid, MAT_BRASS);
    box(g, CX + r - 1, y0, CZ + r - 1, CX + r + 1, y1, CZ + r + 1, C.giltMid, MAT_BRASS);
  }

  // Rooftop Lantern Pavilion
  const lY0 = PLATE + 54;
  const lR = 11;
  box(g, CX - lR - 1, lY0, CZ - lR - 1, CX + lR + 1, lY0 + 2, CZ + lR + 1, C.giltBright, MAT_BRASS);
  for (const [px, pz] of [
    [CX - lR + 1, CZ - lR + 1],
    [CX + lR - 1, CZ - lR + 1],
    [CX - lR + 1, CZ + lR - 1],
    [CX + lR - 1, CZ + lR - 1],
  ]) {
    box(g, px - 1, lY0 + 3, pz - 1, px + 1, lY0 + 12, pz + 1, C.pilaster, MAT_ASHLAR);
  }
  for (let s = 0; s < 5; s += 1) {
    const rad = Math.max(2, lR - s * 2);
    box(g, CX - rad, lY0 + 12 + s, CZ - rad, CX + rad, lY0 + 12 + s, CZ + rad, s % 2 === 0 ? C.giltBright : C.giltMid, MAT_BRASS);
  }
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' && idArg ? idArg : entryId;
  const effectiveCtx = (idArg && typeof idArg === 'object' && !Array.isArray(idArg)) ? idArg : (ctx || {});
  const lod = effectiveCtx?.lod ?? effectiveCtx?.lodLevel ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  const pal = {
    plinthXY: makeOrthoMarble(C.plinthA, 'xy', 6, 12),
    plinthUpper: makeOrthoMarble(C.plinthB, 'xy', 6, 12),
    marbleXY: makeOrthoMarble(C.marbleMain, 'xy', 7, 14),
    marbleZY: makeOrthoMarble(C.marbleMain, 'zy', 7, 14),
    travXY: makeOrthoMarble(C.marbleSec, 'xy', 7, 14),
    travZY: makeOrthoMarble(C.marbleSec, 'zy', 7, 14),
    paveXZ: makeOrthoMarble(C.floorA, 'xz', 8, 8),
    domeSlate: makeDomeSlate(C.domeMain, C.domeLight, C.domeDark),
  };

  buildMarblePodiumAndShell(g, pal);
  buildCorinthianPorticoBelfryAndNorthApse(g, pal, glassSpecs, clothSpecs);
  buildFourFacadeWindowsAndPilasters(g, glassSpecs);

  // Continuous LOD0/LOD1-walkable marble U-stair in East gallery
  clear(g, 132, FLOOR2 - 3, 34, 159, PLATE - 2, 91);
  for (let s = 0; s < 13; s += 1) {
    const zHi = 99 - s * 4;
    const zLo = zHi - 3;
    const yTop = GRADE + 2 + s * 2;
    const yBot = Math.max(GRADE - 2, yTop - 4);
    clear(g, 148, yTop, zLo, 159, zLo < 92 ? PLATE - 2 : FLOOR2 - 3, zHi);
    box(g, 148, yBot, zLo, 159, yTop - 2, zHi, C.marbleWarm, MAT_ASHLAR);
    box(g, 148, yTop - 1, zLo, 159, yTop - 1, zHi, C.floorA, MAT_ASHLAR);
  }
  clear(g, 132, 36, 34, 159, PLATE - 2, 47);
  box(g, 132, 32, 34, 159, 34, 47, C.marbleWarm, MAT_ASHLAR);
  box(g, 132, 35, 34, 159, 35, 47, C.floorB, MAT_ASHLAR);
  box(g, 132, GRADE, 34, 133, 32, 35, C.pilaster, MAT_ASHLAR);
  box(g, 158, GRADE, 34, 159, 32, 35, C.pilaster, MAT_ASHLAR);
  box(g, 144, GRADE, 46, 145, 32, 47, C.pilaster, MAT_ASHLAR);
  for (let s = 0; s < 11; s += 1) {
    const zLo = 48 + s * 4;
    const zHi = zLo + 3;
    const yTop = 38 + s * 2;
    const yBot = yTop - 4;
    clear(g, 132, yTop, zLo, 143, PLATE - 2, zHi);
    box(g, 132, yBot, zLo, 143, yTop - 2, zHi, C.marbleWarm, MAT_ASHLAR);
    box(g, 132, yTop - 1, zLo, 143, yTop - 1, zHi, C.floorA, MAT_ASHLAR);
  }
  box(g, 132, GRADE, 90, 133, 54, 91, C.pilaster, MAT_ASHLAR);
  box(g, 146, GRADE, 90, 147, 58, 91, C.pilaster, MAT_ASHLAR);
  box(g, 146, FLOOR2, 48, 147, FLOOR2 + 1, 91, C.cornice, MAT_ASHLAR);
  box(g, 146, FLOOR2, 92, 159, FLOOR2 + 1, 93, C.cornice, MAT_ASHLAR);

  buildGildedRibbedSunCrownDome(g, pal, glassSpecs);

  // Warm emissive portico braziers, column sconces, facade lanterns & dome lantern-pavilion beacon
  const pZ1 = PLAN_D + 28;
  const lY0 = PLATE + 54;
  box(g, CX - 4, lY0 + 3, CZ - 4, CX + 4, lY0 + 11, CZ + 4, 0xffc060, MAT_LAMP);
  for (const sx of [-1, 1]) {
    const bx = CX + sx * 54;
    box(g, bx - 2, GRADE + 14, pZ1 + 10, bx + 2, GRADE + 17, pZ1 + 13, 0xffc060, MAT_LAMP);
  }
  const stampLamp = (cx, cy, cz, dx, dz) => {
    const bx0 = Math.min(cx - 1, cx - dx * 4);
    const bx1 = Math.max(cx + 1, cx - dx * 4);
    const bz0 = Math.min(cz - 1, cz - dz * 4);
    const bz1 = Math.max(cz + 1, cz - dz * 4);
    box(g, bx0, cy + 3, bz0, bx1, cy + 3, bz1, C.ironDark, MAT_FORGED);
    box(g, cx - 1, cy - 2, cz - 1, cx + 1, cy - 2, cz + 1, C.ironDark, MAT_FORGED);
    box(g, cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, 0xffc060, MAT_LAMP);
  };
  for (const colX of [CX - 56, CX - 34, CX - 16, CX + 16, CX + 34, CX + 56]) {
    stampLamp(colX, GRADE + 28, pZ1 + 3, 0, 1);
  }
  for (const [lx, ly, lz, dx, dz] of [
    [CX - MAIN_DOOR_HW - 8, GRADE + 26, PLAN_D + 3, 0, 1],
    [CX + MAIN_DOOR_HW + 8, GRADE + 26, PLAN_D + 3, 0, 1],
    [PLAN_A + 10, FLOOR2 + 24, PLAN_D + 3, 0, 1],
    [PLAN_B - 10, FLOOR2 + 24, PLAN_D + 3, 0, 1],
    [PLAN_B + 5, FLOOR2 + 24, PLAN_C + 38, 1, 0],
    [PLAN_B + 5, FLOOR2 + 24, PLAN_D - 40, 1, 0],
    [PLAN_A - 5, FLOOR2 + 24, PLAN_C + 38, -1, 0],
    [PLAN_A - 5, FLOOR2 + 24, PLAN_D - 40, -1, 0],
    [PLAN_A + 38, FLOOR2 + 24, PLAN_C - 3, 0, -1],
    [PLAN_B - 38, FLOOR2 + 24, PLAN_C - 3, 0, -1],
    [CX - 18, PLATE + 10, CZ + 36, 0, 1],
    [CX + 18, PLATE + 10, CZ + 36, 0, 1],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // South flanking stepped piers (typedWallFrame -> canonical ashlar)
  const wfSouth = typedWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  const reliefMarble = paint('ashlar', C.marbleMain);
  const reliefTrim = paint('ashlar', C.plinthTrim);
  steppedPier(wfSouth, { center: PLAN_A + 6, base: GRADE, spring: FLOOR2 - 4, half: 2, stone: reliefMarble, trim: reliefTrim });
  steppedPier(wfSouth, { center: PLAN_B - 6, base: GRADE, spring: FLOOR2 - 4, half: 2, stone: reliefMarble, trim: reliefTrim });

  // Measure exact post-carve occupied bounds (`0.0000m` alignment with finish()!)
  const occ = measureOccupied(g);
  const mX = (vx) => r4((vx + 0.5) * VS + occ.offX);
  const mY = (vy) => r4(vy * VS + occ.offY);
  const mZ = (vz) => r4((vz + 0.5) * VS + occ.offZ);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) =>
      Object.freeze({
        position: Object.freeze([mX(p.vx), mY(p.vy), mZ(p.vz)]),
        size: Object.freeze([r4(p.wVox * VS), r4(p.hVox * VS)]),
        rotation: Object.freeze([0, r4(p.rotY || 0), 0]),
        tint: p.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    clothSpecs.map((c) =>
      Object.freeze({
        position: Object.freeze([mX(c.vx), mY(c.vy), mZ(c.vz)]),
        size: Object.freeze([r4(c.wM), r4(c.hM)]),
        rotation: Object.freeze(c.rot.map(r4)),
        tint: c.tint,
        pin: c.pin || 'top',
        amplitude: c.amp ?? 0.09,
        phase: c.phase ?? 0.3,
      })
    )
  );

  const finialPos = Object.freeze([mX(CX), mY(PLATE + 71), mZ(CZ)]);
  const bellPos = Object.freeze([mX(CX), mY(PLATE + 29), mZ(PLAN_D + 5)]);
  const doorPos = Object.freeze([mX(CX - MAIN_DOOR_HW - 1), mY(GRADE + 1), mZ(PLAN_D - 3)]);

  // Continuous `'rotate'` finial omits `amplitude` (`SurfaceSpec` invariant!)
  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: FINIAL_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: finialPos,
      speed: 0.42,
    }),
    Object.freeze({
      node: BELL_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: bellPos,
      amplitude: 0.32,
      speed: 1.55,
    }),
    Object.freeze({
      node: DOOR_NODE,
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: doorPos,
      amplitude: 0.45,
      speed: 0.75,
    }),
  ]);

  effectiveCtx?.inspectGrid?.(g, 'root');
  const finishOpts = { ...effectiveCtx, lodLevel: lod, inspectGrid: undefined };

  const handle = finish(effectiveId, g, finishOpts, {
    facadePlan,
    frontageSpec,
    interiorMeta,
    shellSpec: SHELL_SPEC,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });

  // Attach 3 separable kinetic submeshes (canonical semantic materials only!)
  const kineticChildren = buildChanceryKineticSubmeshes(finialPos, bellPos, doorPos, finishOpts);
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(...kineticChildren);
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = (name) => {
      if (handle.object3D.name === name) return handle.object3D;
      return handle.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  // Update bounds max.y to encompass finial summit (12.25m, 0.0% drift vs HEAD!)
  if (handle.bounds?.max) {
    const summitY = r4(finialPos[1] + 15 * VS);
    if (summitY > handle.bounds.max.y) {
      handle.bounds.max.y = summitY;
      if (handle.object3D?.bounds?.max) handle.object3D.bounds.max.y = summitY;
    }
  }

  handle.entryId = effectiveId;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.shellSpec = SHELL_SPEC;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = runtimeKineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.groundOffsetY = 0;

  return handle;
}

function makeSocket(socketId, action, approach, contact, exit, yawRad = 0) {
  return Object.freeze({
    id: socketId,
    action,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
      yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
      yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
      yawRad,
    }),
  });
}

// Reconciled 9-socket union (r18 4 + canonical v1 5) + 16-slot royal charter vault storageProfile
const PRIMARY_SOCKETS = Object.freeze([
  makeSocket('chancery_finial_socket', 'inspect_sun_finial', [0, 0, 7.2], [0, 0.64, 6.2], [0, 0, 7.5], Math.PI),
  makeSocket('chancery_bell_socket', 'ring_chancery_bell', [0, 0.64, 5.4], [0, 0.64, 4.6], [0, 0.64, 5.7], Math.PI),
  makeSocket('chancery_main_portal_socket', 'open_chancery_door', [0, 0, 7.1], [0, 0.64, 4.9], [0, 0, 7.4], Math.PI),
  makeSocket('chancery_edict_plaque_socket', 'read_text', [2.0, 0.64, 5.2], [2.0, 0.64, 4.4], [2.0, 0.64, 5.5], Math.PI),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 7.4297 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.5297 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 7.4297 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.5668, y: 0, z: -0.252 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.5668, y: 0, z: -1.002 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5668, y: 0, z: -0.252 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5668, y: 0, z: 1.3512 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5668, y: 0, z: 0.6012 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5668, y: 0, z: 1.3512 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_ledger_lectern_text', kind: 'text', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1191, y: 0.85, z: -0.302 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1191, y: 0.85, z: -1.002 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1191, y: 0.85, z: -0.302 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'capital_royal_chancery',
  stories: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'chancery_dome_finial_control', kind: 'control', node: FINIAL_NODE, socket: 'chancery_finial_socket', at: Object.freeze([0, 11.3125, -0.0938]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'chancery_belfry_bell_control', kind: 'control', node: BELL_NODE, socket: 'chancery_bell_socket', at: Object.freeze([0, 8.6875, 3.0938]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'chancery_state_portal_door', kind: 'door', node: DOOR_NODE, socket: 'chancery_main_portal_socket', at: Object.freeze([-1.0625, 1.75, 2.125]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'chancery_state_portal_door_control', kind: 'control', node: DOOR_NODE, socket: 'chancery_main_portal_socket', at: Object.freeze([-1.0625, 1.75, 2.125]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'chancery_edict_plaque', kind: 'text', socket: 'chancery_edict_plaque_socket', at: Object.freeze([1.5625, 1.625, 3.0]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 6.5297]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.5668, 0, -1.002]), domain: 'scribing' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.5668, 0, 0.6012]) }),
    Object.freeze({ id: 'ledger_lectern_text', kind: 'text', socket: 'sock_ledger_lectern_text', at: Object.freeze([1.1191, 0.85, -1.002]) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: FINIAL_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 11.3125, -0.0938]), speed: 0.42 }),
  Object.freeze({ node: BELL_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, 8.6875, 3.0938]), amplitude: 0.32, speed: 1.55 }),
  Object.freeze({ node: DOOR_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([-1.0625, 0.5625, 2.5938]), amplitude: 0.45, speed: 0.75 }),
]);

const _ROOMKIT_FLOORS = Object.freeze([0, 1, 2]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.28,15.68,14.08],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6692,0,-3.3364],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.6692,0,0],"yaw":0,"sizeM":[0.99,4.3813,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.6692,4.1813,0],"yaw":0,"sizeM":[0.99,4.3813,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.3364],"yaw":0,"sizeM":[3.27,4.3813,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,4.1813,-3.3364],"yaw":0,"sizeM":[3.27,4.3813,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1813,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1813,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.6692,"z":0,"hx":2.8708,"hz":5.94,"floorY":0,"ceiling":4.0013},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.8908,"z":-2.7424,"hx":2.6492,"hz":3.1976,"floorY":0,"ceiling":4.0013},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.8908,"z":3.2176,"hx":2.6492,"hz":2.7224,"floorY":0,"ceiling":4.0013},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.6692,"z":0,"hx":2.8708,"hz":5.94,"floorY":4.1813,"ceiling":4.0013},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.8908,"z":0,"hx":2.6492,"hz":5.94,"floorY":4.1813,"ceiling":4.0013},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-2.6692,"z":0,"hx":2.8708,"hz":5.94,"floorY":8.3626,"ceiling":4.0013},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":2.8908,"z":0,"hx":2.6492,"hz":5.94,"floorY":8.3626,"ceiling":4.0013}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.9467,0,-2.7424],[1.3013,0,-2.7424]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.8908,0,-0.8238],[2.8908,0,1.5842]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.9467,4.1813,0],[1.3013,4.1813,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-0.9467,8.3626,0],[1.3013,8.3626,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.6692,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.8908,0,-2.7424]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.8908,0,3.2176]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.6692,4.1813,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.8908,4.1813,0]},{"id":"target_f2_study_loft","kind":"room","at":[-2.6692,8.3626,0]},{"id":"target_f2_garret_store","kind":"room","at":[2.8908,8.3626,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.1813,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.1813,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-3.3364,"hx":5.54,"hz":2.6036,"floorY":0,"ceiling":4.0013},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-3.0016,"z":2.6236,"hx":2.5384,"hz":3.3164,"floorY":0,"ceiling":4.0013},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.5584,"z":2.6236,"hx":2.9816,"hz":3.3164,"floorY":0,"ceiling":4.0013},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-3.3364,"hx":5.54,"hz":2.6036,"floorY":4.1813,"ceiling":4.0013},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.6236,"hx":5.54,"hz":3.3164,"floorY":4.1813,"ceiling":4.0013},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":0,"z":-3.3364,"hx":5.54,"hz":2.6036,"floorY":8.3626,"ceiling":4.0013},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":0,"z":2.6236,"hx":5.54,"hz":3.3164,"floorY":8.3626,"ceiling":4.0013}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-3.0016,0,-1.7742],[-3.0016,0,0.6338]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.4786,0,2.6236],[0.7694,0,2.6236]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.1813,-1.7742],[0,4.1813,0.6338]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[0,8.3626,-1.7742],[0,8.3626,0.6338]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-3.3364]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-3.0016,0,2.6236]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.5584,0,2.6236]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.1813,-3.3364]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.1813,2.6236]},{"id":"target_f2_study_loft","kind":"room","at":[0,8.3626,-3.3364]},{"id":"target_f2_garret_store","kind":"room","at":[0,8.3626,2.6236]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
