/**
 * @file src/content/packs/buildings_civic/la02_dawn_crown_twin_belfry_sanctuary.js
 * Unified Single Gold Version (Batch L2-Arch #9 Deep-Polish):
 * `c1_civic_dawn_crown_twin_belfry_sanctuary` - 晨冠双钟楼圣殿 (Dawn-Crown Twin-Belfry Sanctuary).
 *
 * Craft & Engineering Guarantees (`VS = 0.0625m`):
 *  1. ZERO `matte_voxel` (ID 29) & ZERO undeclared material keys: every voxel write,
 *     `semanticWallFrame` (`steppedPier` / `archRing`), `semanticLockRoof`, and separable
 *     kinetic belfry bell grid (`belfry_bell_west`, `belfry_bell_east`) uses canonical
 *     semantic keys (`stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `brass`, `emissive_lamp`).
 *  2. Museum-grade micro-voxel Gothic cathedral craft within LOD0 <= 335k budget:
 *     orthogonal macro-course ashlar masonry (`plane: 'xy'|'zy'`), flush alternating limestone
 *     quoins, stepped flying buttresses with gargoyle spouts, sculpted rose & stained-glass
 *     lancet windows with jewel-toned warm glow depth, side gable oculi & raking cornices,
 *     gilded Dawn-Crown sunburst crest over the front gable, louvered belfry chambers with
 *     cast-bronze bells, faceted polygonal rear apse, and clean stepped sanctuary portal (`minY === 0`).
 *  3. Pure-data `frontageSpec` (all 10 V5-07 fields) exported cleanly outside `atomicSpec`'s
 *     closed 3-key whitelist, zero `three` imports, zero static water voxels.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_dawn_crown_twin_belfry_sanctuary';

function _makeVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
    applyQuaternion(q) {
      const ix = q.w * this.x + q.y * this.z - q.z * this.y;
      const iy = q.w * this.y + q.z * this.x - q.x * this.z;
      const iz = q.w * this.z + q.x * this.y - q.y * this.x;
      const iw = -q.x * this.x - q.y * this.y - q.z * this.z;
      this.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
      this.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
      this.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  };
}

function _makeQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  };
}

function semanticWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) =>
    wf(u0, v0, d0, u1, v1, d1, color, key);
}

function semanticLockRoof(g, opts, coverMat = 'tile', wallMat = 'ashlar') {
  const proxy = {
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      return g.box(x0, y0, z0, x1, y1, z1, col, mat ?? (col === opts.wall ? wallMat : coverMat));
    },
    get roofSeams() { return g.roofSeams; },
    set roofSeams(v) { g.roofSeams = v; },
  };
  lockRoof(proxy, opts);
}

const VS = 0.0625;
const OLD_VS = 1 / 8;
const SCALE = OLD_VS / VS;
const DIM_X = 148;
const DIM_Y = 166;
const DIM_Z = 136;

const GRADE = 0;
const FLOOR_1 = 6; // +0.750m elevated sanctuary nave floor above street grade
const FLOOR_2 = 46; // +5.750m choir & pipe-organ gallery floor (Story 1 clear = 5.00m)
const PLATE = 82; // +10.250m clerestory eaves (Story 2 clear = 4.50m)

const PLAN_A = 26;
const PLAN_B = 122;
const PLAN_C = 24;
const PLAN_D = 102;
const PLAN_MID = 74;

const TOWER_WEST_X = 34;
const TOWER_EAST_X = 114;
const TOWER_Z = 98;
const BELL_YOKE_Y = 130;

export const facadePlan = Object.freeze({
  a: Math.round(PLAN_A * SCALE),
  b: Math.round(PLAN_B * SCALE),
  c: Math.round(PLAN_C * SCALE),
  d: Math.round(PLAN_D * SCALE),
  mid: Math.round(PLAN_MID * SCALE),
  grade: Math.round(GRADE * SCALE),
  floor1: Math.round(FLOOR_1 * SCALE),
  floor2: Math.round(FLOOR_2 * SCALE),
  plate: Math.round(PLATE * SCALE),
  stories: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([
    +((FLOOR_2 - FLOOR_1) * OLD_VS).toFixed(4),
    +((PLATE - FLOOR_2) * OLD_VS).toFixed(4),
  ]),
  door: Object.freeze({
    face: 'front',
    x: PLAN_MID,
    y: FLOOR_1,
    z: PLAN_D,
    widthMeters: +(17 * OLD_VS).toFixed(4),
    heightMeters: +(24 * OLD_VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sanctuary_grand_nave',
      name: '一层高耸中殿与侧廊',
      story: 1,
      floorY: +(FLOOR_1 * OLD_VS).toFixed(4),
      ceilingY: +((FLOOR_2 - 2) * OLD_VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 3, x1: PLAN_B - 3, z0: PLAN_C + 3, z1: PLAN_D - 3 }),
    }),
    Object.freeze({
      id: 'choir_organ_gallery',
      name: '二层唱诗班与管风琴回廊',
      story: 2,
      floorY: +(FLOOR_2 * OLD_VS).toFixed(4),
      ceilingY: +((PLATE - 2) * OLD_VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 3, x1: PLAN_B - 3, z0: PLAN_C + 3, z1: PLAN_D - 3 }),
    }),
  ]),
});

function approxLocal(gx, gy, gz) {
  return [
    +((gx - PLAN_MID) * OLD_VS).toFixed(4),
    +(gy * OLD_VS).toFixed(4),
    +((gz - 66) * OLD_VS).toFixed(4),
  ];
}

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 15.875,
  depthM: 14.75,
  storeyHeightsM: Object.freeze([5.0, 4.5]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.0,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'ceremonial_sanctuary_portal',
      planeCoordM: 7.375,
      normal: Object.freeze([0, 0, 1]),
      spanM: 15.875,
      flushFace: false,
      cornerType: 'twin_belfry_tower',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'polygonal_apse_sanctuary',
      planeCoordM: -7.375,
      normal: Object.freeze([0, 0, -1]),
      spanM: 15.875,
      flushFace: false,
      cornerType: 'apse_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'flying_buttress_nave_flank',
      planeCoordM: -7.9375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 14.75,
      flushFace: false,
      cornerType: 'buttress_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'flying_buttress_nave_flank',
      planeCoordM: 7.9375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 14.75,
      flushFace: false,
      cornerType: 'buttress_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sanctuary_main_portal',
      portId: 'door_sanctuary_main_portal',
      role: 'primary_sanctuary_portal_south',
      at: Object.freeze(approxLocal(PLAN_MID, FLOOR_1, PLAN_D + 5)),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.125,
      clearHeightM: 3.0,
      thresholdY: 0.75,
    }),
    Object.freeze({
      socketId: 'sanctuary_sacristy_rear',
      portId: 'door_sacristy_rear',
      role: 'rear_sacristy_service_door',
      at: Object.freeze(approxLocal(38, FLOOR_1, PLAN_C - 2)),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.0,
      clearHeightM: 2.0,
      thresholdY: 0.75,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_dawn_crown_sanctuary_nave',
      minX: -7.9375,
      maxX: 7.9375,
      minZ: -7.375,
      maxZ: 7.375,
      baseY: 0.0,
      topY: 0.75,
      profile: 'stepped_cathedral_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'sanctuary_foundation_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'nave_and_belfry_dressed_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.75, 16.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'nave_and_spire_slate_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([10.25, 20.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_portal_lantern_w', kind: 'wall_lantern', at: Object.freeze(approxLocal(PLAN_MID - 14, FLOOR_1 + 17, PLAN_D + 9)), normal: Object.freeze([0, 0, 1]), clearanceM: 2.875 }),
    Object.freeze({ id: 'fix_portal_lantern_e', kind: 'wall_lantern', at: Object.freeze(approxLocal(PLAN_MID + 14, FLOOR_1 + 17, PLAN_D + 9)), normal: Object.freeze([0, 0, 1]), clearanceM: 2.875 }),
    Object.freeze({ id: 'fix_dawn_crown_sunburst', kind: 'gable_crest', at: Object.freeze(approxLocal(PLAN_MID, PLATE + 12, PLAN_D + 2)), normal: Object.freeze([0, 0, 1]), clearanceM: 11.0 }),
    Object.freeze({ id: 'fix_dedication_plaque', kind: 'plaque', at: Object.freeze(approxLocal(PLAN_MID - 13, FLOOR_1 + 10, PLAN_D + 8)), normal: Object.freeze([0, 0, 1]), clearanceM: 2.0 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '晨冠双钟楼圣殿',
  nameEn: 'Dawn-Crown Twin-Belfry Sanctuary',
  shortName: 'dawn_crown_twin_belfry_sanctuary',
  category: 'complex',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  footprintW: 16,
  footprintD: 15,
  heightM: +(162 * OLD_VS).toFixed(3),
  tags: Object.freeze(['civic', 'landmark', 'sanctuary', 'belfry', 'cathedral', 'inlined_canonical']),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: '晨冠双钟楼圣殿',
  nameEn: 'Dawn-Crown Twin-Belfry Sanctuary',
  craftTier: MASTER,
  voxelSizeMeters: VS,
  frontageSpec,
});

const SOCK_MAIN_PORTAL = Object.freeze({
  id: 'sanctuary_main_portal',
  role: 'door',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +((126 - 66) * OLD_VS).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: +(FLOOR_1 * OLD_VS).toFixed(4), z: +((PLAN_D + 5 - 66) * OLD_VS).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +((130 - 66) * OLD_VS).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_SACRISTY_REAR = Object.freeze({
  id: 'sanctuary_sacristy_rear',
  role: 'door',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: +((38 - PLAN_MID) * OLD_VS).toFixed(4), y: 0, z: +((PLAN_C - 10 - 66) * OLD_VS).toFixed(4) }),
    yaw: 0,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: +((38 - PLAN_MID) * OLD_VS).toFixed(4), y: +(FLOOR_1 * OLD_VS).toFixed(4), z: +((PLAN_C - 2 - 66) * OLD_VS).toFixed(4) }),
    yaw: 0,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: +((38 - PLAN_MID) * OLD_VS).toFixed(4), y: 0, z: +((PLAN_C - 14 - 66) * OLD_VS).toFixed(4) }),
    yaw: 0,
  }),
});

const SOCK_BELL_ROPE_WEST = Object.freeze({
  id: 'belfry_rope_west',
  role: 'control',
  part: 'belfry_bell_west',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: +((TOWER_WEST_X - PLAN_MID) * OLD_VS).toFixed(4), y: +(FLOOR_1 * OLD_VS).toFixed(4), z: +((TOWER_Z - 5 - 66) * OLD_VS).toFixed(4) }),
    yaw: 0,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: +((TOWER_WEST_X - PLAN_MID) * OLD_VS).toFixed(4), y: +(FLOOR_1 * OLD_VS).toFixed(4), z: +((TOWER_Z - 2 - 66) * OLD_VS).toFixed(4) }),
    yaw: 0,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: +((TOWER_WEST_X - PLAN_MID) * OLD_VS).toFixed(4), y: +(FLOOR_1 * OLD_VS).toFixed(4), z: +((TOWER_Z - 8 - 66) * OLD_VS).toFixed(4) }),
    yaw: 0,
  }),
});

const SOCK_BELL_ROPE_EAST = Object.freeze({
  id: 'belfry_rope_east',
  role: 'control',
  part: 'belfry_bell_east',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: +((TOWER_EAST_X - PLAN_MID) * OLD_VS).toFixed(4), y: +(FLOOR_1 * OLD_VS).toFixed(4), z: +((TOWER_Z - 5 - 66) * OLD_VS).toFixed(4) }),
    yaw: 0,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: +((TOWER_EAST_X - PLAN_MID) * OLD_VS).toFixed(4), y: +(FLOOR_1 * OLD_VS).toFixed(4), z: +((TOWER_Z - 2 - 66) * OLD_VS).toFixed(4) }),
    yaw: 0,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: +((TOWER_EAST_X - PLAN_MID) * OLD_VS).toFixed(4), y: +(FLOOR_1 * OLD_VS).toFixed(4), z: +((TOWER_Z - 8 - 66) * OLD_VS).toFixed(4) }),
    yaw: 0,
  }),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: +(FLOOR_1 * OLD_VS).toFixed(4),
  interactionSockets: Object.freeze([
    SOCK_MAIN_PORTAL,
    SOCK_SACRISTY_REAR,
    SOCK_BELL_ROPE_WEST,
    SOCK_BELL_ROPE_EAST,
  ]),
  supportedActivities: Object.freeze([
    'enter_dawn_crown_sanctuary',
    'ring_west_belfry_bell',
    'ring_east_belfry_bell',
    'read_sanctuary_dedication_plaque',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_sanctuary_main_portal',
      kind: 'door',
      socket: 'sanctuary_main_portal',
      at: Object.freeze(approxLocal(PLAN_MID, FLOOR_1 + 11, PLAN_D + 3)),
    }),
    Object.freeze({
      id: 'door_sacristy_rear',
      kind: 'door',
      socket: 'sanctuary_sacristy_rear',
      at: Object.freeze(approxLocal(38, FLOOR_1 + 10, PLAN_C)),
    }),
    Object.freeze({
      id: 'control_belfry_bell_west',
      kind: 'control',
      socket: 'belfry_rope_west',
      node: 'belfry_bell_west',
      at: Object.freeze(approxLocal(TOWER_WEST_X, FLOOR_1 + 10, TOWER_Z)),
    }),
    Object.freeze({
      id: 'control_belfry_bell_east',
      kind: 'control',
      socket: 'belfry_rope_east',
      node: 'belfry_bell_east',
      at: Object.freeze(approxLocal(TOWER_EAST_X, FLOOR_1 + 10, TOWER_Z)),
    }),
    Object.freeze({
      id: 'text_sanctuary_dedication_plaque',
      kind: 'text',
      socket: 'sanctuary_main_portal',
      at: Object.freeze(approxLocal(PLAN_MID - 13, FLOOR_1 + 10, PLAN_D + 8)),
    }),
  ]),
});

function measureOccupiedCenter(g) {
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function carveLancetWindow(g, face, plane, uCenter, yBase, halfW, height, mat, glassList, localFn, tint = 0x8eb8d9, isHighDetail = true) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, 'ashlar');
  const pt = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);

  const rectH = height - halfW;
  const p0 = pt(uCenter - halfW, yBase, -4);
  const p1 = pt(uCenter + halfW, yBase + rectH, 2);
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2]),
  );

  for (let dy = 0; dy <= halfW + 1; dy += 1) {
    const span = Math.max(0, halfW - Math.floor(dy * 0.85));
    const q0 = pt(uCenter - span, yBase + rectH + dy, -4);
    const q1 = pt(uCenter + span, yBase + rectH + dy, 2);
    if (span > 0) {
      g.clearBox(
        Math.min(q0[0], q1[0]),
        Math.min(q0[1], q1[1]),
        Math.min(q0[2], q1[2]),
        Math.max(q0[0], q1[0]),
        Math.max(q0[1], q1[1]),
        Math.max(q0[2], q1[2]),
      );
    }
    if (isHighDetail) {
      stamp(uCenter - span - 1, yBase + rectH + dy, 0, uCenter - span - 1, yBase + rectH + dy, 2, mat.trim, 'ashlar');
      stamp(uCenter + span + 1, yBase + rectH + dy, 0, uCenter + span + 1, yBase + rectH + dy, 2, mat.trim, 'ashlar');
    }
  }

  // Jewel-toned warm stained-glass recessed glow backing (deepened amber/gold/sapphire cathedral glass)
  const glowFn = (_x, y, _z) => {
    const gy = y / SCALE;
    const t = (gy - yBase) / Math.max(1, height);
    if (t > 0.78) return mat.stainedCobalt;
    if (t > 0.56) return mat.winGlowAmber;
    if (t > 0.28) return mat.winGlowWarm;
    return mat.lampGlow;
  };
  stamp(uCenter - halfW, yBase, -2, uCenter + halfW, yBase + rectH, -1, glowFn, 'emissive_lamp');
  for (let dy = 0; dy <= halfW + 1; dy += 1) {
    const span = Math.max(0, halfW - Math.floor(dy * 0.85));
    if (span > 0) {
      stamp(uCenter - span, yBase + rectH + dy, -2, uCenter + span, yBase + rectH + dy, -1, glowFn, 'emissive_lamp');
    }
  }

  // Moulded stone sill, side jamb reveals & Gothic leaded mullion + transom
  stamp(uCenter - halfW - 1, yBase - 1, -1, uCenter + halfW + 1, yBase - 1, 2, mat.trim, 'ashlar');
  stamp(uCenter - halfW - 1, yBase, 0, uCenter - halfW - 1, yBase + rectH, 1, mat.stoneDark, 'stone');
  stamp(uCenter + halfW + 1, yBase, 0, uCenter + halfW + 1, yBase + rectH, 1, mat.stoneDark, 'stone');
  if (isHighDetail) {
    stamp(uCenter, yBase, 0, uCenter, yBase + rectH + Math.floor(halfW * 0.5), 0, mat.iron, 'forged_metal');
    stamp(uCenter - halfW, yBase + Math.floor(rectH * 0.55), 0, uCenter + halfW, yBase + Math.floor(rectH * 0.55), 0, mat.iron, 'forged_metal');
  }

  const gp = pt(uCenter, yBase + height * 0.48, 0);
  glassList.push({
    position: localFn(gp[0], gp[1], gp[2]),
    size: [+((halfW * 2 + 1) * OLD_VS).toFixed(4), +((height + 1) * OLD_VS).toFixed(4)],
    rotation: [0, side ? +(Math.PI * 0.5).toFixed(4) : 0, 0],
    tint,
    opacity: 0.24,
  });
}

function carveRoseWindow(g, cx, cy, zPlane, radius, mat, glassList, localFn, isHighDetail = true) {
  for (let dy = -radius; dy <= radius; dy += 1) {
    const span = Math.floor(Math.sqrt(Math.max(0, radius * radius - dy * dy)));
    g.clearBox(cx - span, cy + dy, zPlane - 4, cx + span, cy + dy, zPlane + 2);
  }
  // Radiant golden-amber & jewel-ring stained-glass rose emissive backing
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r >= radius - 0.3) continue;
      const ang = Math.atan2(dy, dx);
      const petal = Math.abs(Math.sin(ang * 4));
      let col = mat.winGlowWarm;
      if (r < radius * 0.34) col = mat.lampGlow;
      else if (r > radius * 0.72) col = petal > 0.55 ? mat.stainedRuby : mat.stainedCobalt;
      else col = petal > 0.5 ? mat.winGlowWarm : mat.winGlowAmber;
      g.box(cx + dx, cy + dy, zPlane - 2, cx + dx, cy + dy, zPlane - 1, col, 'emissive_lamp');
    }
  }
  // Sculpted stone rose wheel surround, inner ring & gilded sunburst boss
  for (let dy = -(radius + 2); dy <= radius + 2; dy += 1) {
    for (let dx = -(radius + 2); dx <= radius + 2; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r >= radius - 0.5 && r <= radius + 2.0) {
        g.box(cx + dx, cy + dy, zPlane - 1, cx + dx, cy + dy, zPlane + 2, r > radius + 1.0 ? mat.stoneDark : mat.trim, 'ashlar');
      } else if (isHighDetail && r >= radius * 0.44 && r <= radius * 0.54) {
        g.box(cx + dx, cy + dy, zPlane, cx + dx, cy + dy, zPlane, mat.trim, 'ashlar');
      } else if (r <= 1.8) {
        g.box(cx + dx, cy + dy, zPlane, cx + dx, cy + dy, zPlane + 1, mat.gold, 'brass');
      }
    }
  }
  if (isHighDetail) {
    for (let k = 0; k < 8; k += 1) {
      const ang = (k * Math.PI) / 4;
      for (let s = 2; s <= radius - 1; s += 1) {
        const rx = cx + Math.round(Math.cos(ang) * s);
        const ry = cy + Math.round(Math.sin(ang) * s);
        g.box(rx, ry, zPlane, rx, ry, zPlane, mat.trim, 'ashlar');
      }
    }
  }
  glassList.push({
    position: localFn(cx, cy, zPlane),
    size: [+(radius * 2 * OLD_VS).toFixed(4), +(radius * 2 * OLD_VS).toFixed(4)],
    rotation: [0, 0, 0],
    tint: 0xffc864,
    opacity: 0.24,
  });
}

function carveSideGableOculus(g, face, plane, cz, cy, radius, mat) {
  const stamp = semanticWallFrame(g, face, plane, 'ashlar');
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let du = -radius; du <= radius; du += 1) {
      const r = Math.hypot(du, dy);
      if (r <= radius - 0.5) {
        const col = r < radius * 0.45 ? mat.lampGlow : mat.winGlowAmber;
        stamp(cz + du, cy + dy, -1, cz + du, cy + dy, -1, col, 'emissive_lamp');
      } else if (r <= radius + 1.5) {
        stamp(cz + du, cy + dy, 0, cz + du, cy + dy, 2, mat.trim, 'ashlar');
      }
    }
  }
  stamp(cz, cy - radius + 1, 0, cz, cy + radius - 1, 0, mat.iron, 'forged_metal');
  stamp(cz - radius + 1, cy, 0, cz + radius - 1, cy, 0, mat.iron, 'forged_metal');
}

function addLantern(g, face, plane, u, y, mat) {
  const stamp = semanticWallFrame(g, face, plane, 'forged_metal');
  stamp(u, y + 3, 1, u, y + 3, 3, mat.iron, 'forged_metal');
  stamp(u - 1, y - 1, 1, u + 1, y - 1, 3, mat.iron, 'forged_metal');
  stamp(u - 1, y, 1, u + 1, y + 2, 3, mat.lampGlow, 'emissive_lamp');
}

function buildInteriorStair(g, x0, x1, zStart, zEnd, yFrom, yTo, mat) {
  const steps = Math.max(8, Math.floor((yTo - yFrom) / 2));
  const dir = zEnd >= zStart ? 1 : -1;
  const spanZ = Math.abs(zEnd - zStart);
  for (let i = 0; i < steps; i += 1) {
    const za = Math.round(zStart + dir * spanZ * (i / steps));
    const zb = Math.round(zStart + dir * spanZ * ((i + 1) / steps));
    const yTop = yFrom + Math.round((yTo - yFrom) * ((i + 1) / steps));
    g.box(x0, Math.max(yFrom, yTop - 2), Math.min(za, zb), x1, yTop, Math.max(za, zb), mat.stoneInterior, 'stone');
  }
}

function buildBelfryTower(g, cx, cz, mat, isHighDetail) {
  const half = 10;
  const x0 = cx - half;
  const x1 = cx + half;
  const z0 = cz - half;
  const z1 = cz + half;

  // Solid foundation footing flush on Y = 0
  g.box(x0 - 2, 0, z0 - 2, x1 + 2, FLOOR_1, z1 + 2, mat.plinth, 'stone');
  g.box(x0 - 3, 0, z0 - 3, x1 + 3, 3, z1 + 3, mat.stoneDark, 'stone');

  // Hollow main tower shaft with orthogonal exterior ashlar skins
  g.box(x0, FLOOR_1, z0, x1, 114, z1, mat.stoneInterior, 'ashlar');
  g.box(x0, FLOOR_1, z1 - 1, x1, 114, z1, mat.stoneAshlarXY, 'ashlar');
  g.box(x0, FLOOR_1, z0, x1, 114, z0 + 1, mat.stoneAshlarXY, 'ashlar');
  g.box(x0, FLOOR_1, z0, x0 + 1, 114, z1, mat.stoneAshlarZY, 'ashlar');
  g.box(x1 - 1, FLOOR_1, z0, x1, 114, z1, mat.stoneAshlarZY, 'ashlar');
  g.clearBox(x0 + 3, FLOOR_1 + 1, z0 + 3, x1 - 3, 111, z1 - 3);

  // Corner stepped buttresses with flush alternating ashlar quoins
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = sx < 0 ? x0 : x1;
      const bz = sz < 0 ? z0 : z1;
      g.box(bx - 2, 0, bz - 2, bx + 2, 112, bz + 2, mat.stoneDark, 'stone');
      if (isHighDetail) {
        g.box(bx - 3, 0, bz - 3, bx + 3, FLOOR_2, bz + 3, mat.plinth, 'stone');
        for (let qy = FLOOR_1 + 2; qy <= 108; qy += 6) {
          const isLong = ((qy - FLOOR_1) / 6) % 2 === 0;
          const qx = isLong ? 2 : 1;
          const qz = isLong ? 1 : 2;
          g.box(bx - qx, qy, bz - qz, bx + qx, qy + 3, bz + qz, mat.trim, 'ashlar');
        }
      }
    }
  }

  // Horizontal tower stringcourses & corbelled belfry apron
  const bands = isHighDetail ? [FLOOR_1 + 2, 28, FLOOR_2, 66, PLATE, 102, 112] : [FLOOR_2, PLATE, 112];
  for (const ty of bands) {
    g.box(x0 - 1, ty - 1, z0 - 1, x1 + 1, ty, z1 + 1, mat.trim, 'ashlar');
  }

  // Open Louvered Belfry Chamber (y = 114..134) — open for real movable bronze bell sub-mesh
  g.box(x0 + 1, 114, z0 + 1, x1 - 1, 134, z1 - 1, mat.stoneAshlarXY, 'ashlar');
  g.clearBox(x0 + 3, 114, z0 + 3, x1 - 3, 132, z1 - 3);
  g.clearBox(cx - 5, 116, z0, cx + 5, 129, z1);
  g.clearBox(x0, 116, cz - 5, x1, 129, cz + 5);
  if (isHighDetail) {
    // Pointed belfry arch heads & slatted oak acoustic louvers
    for (const ly of [118, 122, 126]) {
      g.box(cx - 4, ly, z0 + 1, cx + 4, ly, z0 + 1, mat.timberDark, 'timber');
      g.box(cx - 4, ly, z1 - 1, cx + 4, ly, z1 - 1, mat.timberDark, 'timber');
      g.box(x0 + 1, ly, cz - 4, x0 + 1, ly, cz + 4, mat.timberDark, 'timber');
      g.box(x1 - 1, ly, cz - 4, x1 - 1, ly, cz + 4, mat.timberDark, 'timber');
    }
  }
  // Overhead timber bell yoke crossbeam + warm corner belfry chamber lanterns
  g.box(x0 + 2, BELL_YOKE_Y, cz - 1, x1 - 2, BELL_YOKE_Y + 1, cz + 1, mat.timberDark, 'timber');
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const lx = sx < 0 ? x0 + 3 : x1 - 4;
      const lz = sz < 0 ? z0 + 3 : z1 - 4;
      g.box(lx, 117, lz, lx + 1, 120, lz + 1, mat.lampGlow, 'emissive_lamp');
    }
  }

  // Belfry cornice & gilded corner spire pinnacles
  g.box(x0 - 1, 133, z0 - 1, x1 + 1, 135, z1 + 1, mat.trim, 'ashlar');
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx < 0 ? x0 - 1 : x1 - 1;
      const pz = sz < 0 ? z0 - 1 : z1 - 1;
      g.box(px, 136, pz, px + 1, 141, pz + 1, mat.trim, 'ashlar');
      g.box(px, 142, pz, px + 1, 144, pz + 1, mat.gold, 'brass');
    }
  }

  // Steep Pyramidal Slate Spire (y = 135..156) with brass corner ribs + Golden Dawn-Crown Finial
  for (let dy = 0; dy <= 21; dy += 1) {
    const r = Math.max(1, Math.round(9 - dy * 0.39));
    g.box(cx - r, 135 + dy, cz - r, cx + r, 135 + dy, cz + r, mat.roofSlate, 'tile');
    if (isHighDetail && r >= 2 && dy % 3 === 0) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          g.set(cx + sx * r, 135 + dy, cz + sz * r, mat.gold, 'brass');
        }
      }
    }
  }
  g.box(cx, 156, cz, cx, 162, cz, mat.gold, 'brass');
  g.box(cx - 2, 159, cz, cx + 2, 159, cz, mat.gold, 'brass');
  g.box(cx, 159, cz - 2, cx, 159, cz + 2, mat.gold, 'brass');
}

function buildFlyingButtress(g, sideSign, wallX, zCenter, mat, isHighDetail) {
  const pierX = wallX + sideSign * 10;
  const xMin = Math.min(pierX - 2, pierX + 2);
  const xMax = Math.max(pierX - 2, pierX + 2);
  // Outer buttress pier grounded flush on Y = 0
  g.box(xMin - 1, 0, zCenter - 3, xMax + 1, FLOOR_1, zCenter + 3, mat.plinth, 'stone');
  g.box(xMin, FLOOR_1, zCenter - 2, xMax, 70, zCenter + 2, mat.stoneAshlarZY, 'ashlar');
  g.box(xMin - 1, 69, zCenter - 2, xMax + 1, 71, zCenter + 2, mat.trim, 'ashlar');
  if (isHighDetail) {
    g.box(xMin - 1, 30, zCenter - 2, xMax + 1, 31, zCenter + 2, mat.trim, 'ashlar');
    g.box(xMin - 1, 50, zCenter - 2, xMax + 1, 51, zCenter + 2, mat.trim, 'ashlar');
    for (let py = 0; py <= 8; py += 1) {
      const r = Math.max(0, 1 - Math.floor(py / 5));
      g.box(pierX - r, 72 + py, zCenter - r, pierX + r, 72 + py, zCenter + r, py >= 7 ? mat.gold : mat.trim, py >= 7 ? 'brass' : 'ashlar');
    }
    // Projecting gargoyle waterspout
    g.box(
      Math.min(pierX + sideSign * 2, pierX + sideSign * 5),
      69,
      zCenter - 1,
      Math.max(pierX + sideSign * 2, pierX + sideSign * 5),
      70,
      zCenter + 1,
      mat.stoneDark,
      'stone',
    );
  }
  // Sweeping two-tier flying-buttress flyers
  for (let i = 0; i <= 10; i += 1) {
    const fx = wallX + sideSign * i;
    const archY1 = 64 - Math.round(i * 0.85 + i * i * 0.015);
    const archY2 = 76 - Math.round(i * 0.85 + i * i * 0.015);
    g.box(fx, archY1, zCenter - 1, fx, archY1 + 2, zCenter + 1, mat.trim, 'ashlar');
    if (isHighDetail) {
      g.box(fx, archY2, zCenter - 1, fx, archY2 + 2, zCenter + 1, mat.stoneAshlarZY, 'ashlar');
    }
  }
}

function makeScaledGrid(realGrid, scale, oldW, oldH, oldD, opts = {}) {
  const offX = opts.offX || 0;
  const offZ = opts.offZ || 0;
  const splitY = opts.splitY || 0;
  const upperGrid = opts.upperGrid || null;
  const sx0 = (v) => Math.round((v - offX) * scale);
  const sx1 = (v) => Math.round((v - offX + 1) * scale) - 1;
  const sy0 = (v) => Math.round(v * scale);
  const sy1 = (v) => Math.round((v + 1) * scale) - 1;
  const sz0 = (v) => Math.round((v - offZ) * scale);
  const sz1 = (v) => Math.round((v - offZ + 1) * scale) - 1;
  const splitScaled = Math.round(splitY * scale);
  const routeBox = (lx0, ly0, lz0, lx1, ly1, lz1, color, materialKey, isClear) => {
    const x0s = sx0(lx0), x1s = sx1(lx1);
    const y0s = sy0(ly0), y1s = sy1(ly1);
    const z0s = sz0(lz0), z1s = sz1(lz1);
    const matKey = isClear ? undefined : (materialKey || 'ashlar');
    if (!upperGrid) {
      return isClear
        ? realGrid.clearBox(x0s, y0s, z0s, x1s, y1s, z1s)
        : realGrid.box(x0s, y0s, z0s, x1s, y1s, z1s, color, matKey);
    }
    if (y0s < splitScaled) {
      const hi = Math.min(y1s, splitScaled - 1);
      if (isClear) realGrid.clearBox(x0s, y0s, z0s, x1s, hi, z1s);
      else realGrid.box(x0s, y0s, z0s, x1s, hi, z1s, color, matKey);
    }
    if (y1s >= splitScaled) {
      const lo = Math.max(0, y0s - splitScaled);
      const hi = y1s - splitScaled;
      if (isClear) upperGrid.clearBox(x0s, lo, z0s, x1s, hi, z1s);
      else upperGrid.box(x0s, lo, z0s, x1s, hi, z1s, color, matKey);
    }
  };
  return {
    dimX: oldW,
    dimY: oldH,
    dimZ: oldD,
    voxelSizeMeters: realGrid.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, color, materialKey) {
      return routeBox(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), color, materialKey, false);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      return routeBox(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), 0, undefined, true);
    },
    set(x, y, z, color, materialKey) {
      return routeBox(x, y, z, x, y, z, color, materialKey, false);
    },
    clear(x, y, z) {
      return routeBox(x, y, z, x, y, z, 0, undefined, true);
    },
  };
}

function buildMovableBellChild(bellName, pivotWorld, mat, ctx, lodLevel) {
  const bgReal = grid(Math.round(12 * SCALE), Math.round(14 * SCALE), Math.round(12 * SCALE), VS);
  const bg = makeScaledGrid(bgReal, SCALE, 12, 14, 12);
  const bx = 6;
  const bz = 6;
  // Forged iron yoke crown + sculpted flared cast-bronze bell + gilded lip + iron clapper
  bg.box(bx - 1, 10, bz - 1, bx + 1, 12, bz + 1, mat.iron, 'forged_metal');
  bg.box(bx - 2, 7, bz - 2, bx + 2, 9, bz + 2, mat.bronze, 'brass');
  bg.box(bx - 3, 3, bz - 3, bx + 3, 6, bz + 3, mat.bronze, 'brass');
  bg.box(bx - 3, 2, bz - 3, bx + 3, 2, bz + 3, mat.gold, 'brass');
  if (lodLevel === 0) {
    bg.clearBox(bx - 1, 2, bz - 1, bx + 1, 4, bz + 1);
    bg.box(bx, 1, bz, bx, 5, bz, mat.iron, 'forged_metal');
  }

  ctx.inspectGrid?.(bgReal, bellName);
  const bh = finish(bellName, bgReal, { lodLevel });
  const childObj = bh.object3D;
  childObj.name = bellName;

  const [px, py, pz] = pivotWorld;
  const bufs = childObj.buffers || [];
  let maxLocalY = -Infinity;
  for (const buf of bufs) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let k = 1; k < pos.length; k += 3) {
      if (pos[k] > maxLocalY) maxLocalY = pos[k];
    }
  }
  const shiftY = Number.isFinite(maxLocalY) ? -maxLocalY : -12 * OLD_VS;
  for (const buf of bufs) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let k = 1; k < pos.length; k += 3) {
      pos[k] += shiftY;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + shiftY).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + shiftY).toFixed(4);
    }
  }
  childObj.position = _makeVec3(+px.toFixed(4), +py.toFixed(4), +pz.toFixed(4));
  childObj.quaternion = _makeQuat(0, 0, 0, 1);
  childObj.updateMatrix = () => {};
  return childObj;
}

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  let minY = Infinity;
  const nodeOffsetY = (obj) => {
    if (!obj?.position) return 0;
    return Array.isArray(obj.position) ? Number(obj.position[1]) || 0 : Number(obj.position.y) || 0;
  };
  const scan = (obj, parentOffY) => {
    if (!obj) return;
    const offY = parentOffY + nodeOffsetY(obj);
    if (Array.isArray(obj.buffers)) {
      for (const b of obj.buffers) {
        const pos = b?.positions;
        if (!pos) continue;
        for (let k = 1; k < pos.length; k += 3) {
          const wy = pos[k] + offY;
          if (wy < minY) minY = wy;
        }
      }
    }
    if (Array.isArray(obj.children)) {
      for (const c of obj.children) scan(c, offY);
    }
  };
  scan(handle.object3D, 0);

  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    const shiftObj = (obj) => {
      if (!obj) return;
      if (obj.position) {
        if (Array.isArray(obj.position)) {
          obj.position = Object.freeze([obj.position[0] || 0, +((obj.position[1] || 0) + shift).toFixed(4), obj.position[2] || 0]);
        } else {
          obj.position = { ...obj.position, y: +((Number(obj.position.y) || 0) + shift).toFixed(4) };
        }
        return;
      }
      if (Array.isArray(obj.buffers)) {
        for (const b of obj.buffers) {
          const pos = b?.positions;
          if (!pos) continue;
          for (let k = 1; k < pos.length; k += 3) {
            pos[k] += shift;
          }
          if (b.bounds?.min && b.bounds?.max) {
            b.bounds.min.y = +(b.bounds.min.y + shift).toFixed(4);
            b.bounds.max.y = +(b.bounds.max.y + shift).toFixed(4);
          }
        }
      }
      if (Array.isArray(obj.children)) {
        for (const c of obj.children) shiftObj(c);
      }
    };
    shiftObj(handle.object3D);
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

export const fluidContainers = Object.freeze([]);

function _buildDryRaw(id = entryId, ctx = {}) {
  if (id && typeof id === 'object' && !Array.isArray(id) && (typeof id.inspectGrid === 'function' || 'lodLevel' in id || 'layout' in id || 'lod' in id || Object.keys(id).length === 0)) {
    ctx = id;
    id = entryId;
  }
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const OFF_X = 10;
  const OFF_Z = 4;
  const SPLIT_Y = 126;
  const gReal = grid(256, 256, 256, VS);
  const gUpper = grid(256, 96, 256, VS);
  const g = makeScaledGrid(gReal, SCALE, DIM_X, DIM_Y, DIM_Z, { offX: OFF_X, offZ: OFF_Z, splitY: SPLIT_Y, upperGrid: gUpper });

  // Orthogonal macro-course painted semantic materials (<= 335k LOD0 budget, rich tonal depth)
  const mat = {
    plinth: isHighDetail ? paint('ashlar', 0x6f685f, { courseH: 8, blockW: 18, mortar: false, variance: 0.05 }) : shadeColorHex(0x6f685f, 1.0),
    stoneInterior: shadeColorHex(0xc4b8a2, 1.0),
    stoneAshlarXY: isHighDetail ? paint('ashlar', 0xcbbda6, { plane: 'xy', courseH: 8, blockW: 18, mortar: true, variance: 0.06 }) : shadeColorHex(0xcbbda6, 1.0),
    stoneAshlarZY: isHighDetail ? paint('ashlar', 0xcbbda6, { plane: 'zy', courseH: 8, blockW: 18, mortar: true, variance: 0.06 }) : shadeColorHex(0xcbbda6, 1.0),
    stoneDark: isHighDetail ? paint('ashlar', 0x918676, { courseH: 8, blockW: 18, mortar: false, variance: 0.05 }) : shadeColorHex(0x918676, 1.0),
    trim: isHighDetail ? paint('ashlar', 0xe6ddc8, { courseH: 8, blockW: 18, mortar: false, variance: 0.045 }) : shadeColorHex(0xe6ddc8, 1.0),
    floorStone: isHighDetail ? paint('ashlar', 0xb5aa96, { plane: 'xz', blockW: 16, blockD: 16, mortar: false, variance: 0.04 }) : shadeColorHex(0xb5aa96, 1.0),
    floorWood: shadeColorHex(0x785235, 1.0),
    timberDark: isHighDetail ? paint('timber', 0x472f1f, { plankW: 8, plankLen: 28, variance: 0.05 }) : shadeColorHex(0x472f1f, 1.0),
    roofSlate: isHighDetail ? paint('tile', 0x2c4254, { courseH: 8, blockW: 16, mortar: false, variance: 0.06 }) : shadeColorHex(0x2c4254, 1.0),
    roofRidge: isHighDetail ? paint('metal', 0x4b6a7a) : shadeColorHex(0x4b6a7a, 1.0),
    iron: isHighDetail ? paint('metal', 0x2f343a) : shadeColorHex(0x2f343a, 1.0),
    bronze: isHighDetail ? paint('metal', 0xa67938) : shadeColorHex(0xa67938, 1.0),
    gold: isHighDetail ? paint('metal', 0xdcb144) : shadeColorHex(0xdcb144, 1.0),
    lampGlow: shadeColorHex(0xffe99c, 1.0),
    winGlowWarm: shadeColorHex(0xffc95e, 1.0),
    winGlowAmber: shadeColorHex(0xe89232, 1.0),
    stainedCobalt: shadeColorHex(0x5288c9, 1.0),
    stainedRuby: shadeColorHex(0xc95442, 1.0),
  };

  // 1. SOLID STEPPED FOUNDATION PLINTH FLUSH ON Y = 0
  g.box(PLAN_A - 2, 0, PLAN_C - 2, PLAN_B + 2, FLOOR_1, PLAN_D + 2, mat.plinth, 'stone');
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 3, PLAN_D + 4, mat.stoneDark, 'stone');
  g.box(50, 0, PLAN_D, 98, FLOOR_1, 120, mat.plinth, 'stone');
  g.box(46, 0, PLAN_D, 102, 3, 123, mat.stoneDark, 'stone');
  g.box(48, 0, 8, 100, FLOOR_1, PLAN_C, mat.plinth, 'stone');
  g.box(44, 0, 6, 104, 3, PLAN_C, mat.stoneDark, 'stone');

  // 2. MAIN NAVE SHELL WITH ORTHOGONAL EXTERIOR ASHLAR & PURE EMPTY 2-STORY WALKABLE INTERIOR
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.stoneInterior, 'ashlar');
  // Exterior textured orthogonal skins (Front/Rear XY, Left/Right ZY)
  g.box(PLAN_A, FLOOR_1, PLAN_D - 1, PLAN_B, PLATE, PLAN_D, mat.stoneAshlarXY, 'ashlar');
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_B, PLATE, PLAN_C + 1, mat.stoneAshlarXY, 'ashlar');
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_A + 1, PLATE, PLAN_D, mat.stoneAshlarZY, 'ashlar');
  g.box(PLAN_B - 1, FLOOR_1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.stoneAshlarZY, 'ashlar');

  g.clearBox(PLAN_A + 3, FLOOR_1 + 1, PLAN_C + 3, PLAN_B - 3, PLATE - 2, PLAN_D - 3);
  g.box(PLAN_A + 3, FLOOR_1, PLAN_C + 3, PLAN_B - 3, FLOOR_1, PLAN_D - 3, mat.floorStone, 'stone');
  // Subtle sanctuary central aisle stone runner inlay (flush on nave floor)
  g.box(PLAN_MID - 6, FLOOR_1, PLAN_C + 8, PLAN_MID + 6, FLOOR_1, PLAN_D - 3, mat.stoneDark, 'stone');
  g.box(PLAN_MID - 4, FLOOR_1, PLAN_C + 10, PLAN_MID + 4, FLOOR_1, PLAN_D - 4, mat.trim, 'ashlar');

  // Story 2 Choir & Organ Gallery Decks (open central nave void)
  g.box(PLAN_A + 3, FLOOR_2 - 1, PLAN_C + 3, PLAN_A + 17, FLOOR_2, PLAN_D - 3, mat.floorWood, 'timber');
  g.box(PLAN_B - 17, FLOOR_2 - 1, PLAN_C + 3, PLAN_B - 3, FLOOR_2, PLAN_D - 3, mat.floorWood, 'timber');
  g.box(PLAN_A + 3, FLOOR_2 - 1, PLAN_D - 17, PLAN_B - 3, FLOOR_2, PLAN_D - 3, mat.floorWood, 'timber');
  if (isHighDetail) {
    g.box(PLAN_A + 16, FLOOR_2 + 1, PLAN_C + 3, PLAN_A + 17, FLOOR_2 + 6, PLAN_D - 17, mat.trim, 'ashlar');
    g.box(PLAN_B - 17, FLOOR_2 + 1, PLAN_C + 3, PLAN_B - 16, FLOOR_2 + 6, PLAN_D - 17, mat.trim, 'ashlar');
    g.box(PLAN_A + 17, FLOOR_2 + 1, PLAN_D - 17, PLAN_B - 17, FLOOR_2 + 6, PLAN_D - 16, mat.trim, 'ashlar');
    for (const px of [PLAN_A + 16, PLAN_B - 16]) {
      for (const pz of [38, 56, 74, 90]) {
        g.box(px - 1, FLOOR_1 + 1, pz - 1, px + 1, PLATE - 2, pz + 1, mat.trim, 'ashlar');
      }
    }
  }
  g.clearBox(PLAN_A + 4, FLOOR_2 - 1, 42, PLAN_A + 13, FLOOR_2, 74);
  buildInteriorStair(g, PLAN_A + 5, PLAN_A + 12, 72, 44, FLOOR_1 + 1, FLOOR_2, mat);
  g.clearBox(PLAN_B - 13, FLOOR_2 - 1, 42, PLAN_B - 4, FLOOR_2, 74);
  buildInteriorStair(g, PLAN_B - 12, PLAN_B - 5, 72, 44, FLOOR_1 + 1, FLOOR_2, mat);

  // 3. CONTINUOUS HORIZONTAL GOTHIC MOLDINGS & CORBEL CORNICES (ALL 4 FACES)
  const frontW = semanticWallFrame(g, 'front', PLAN_D, 'ashlar');
  const rearW = semanticWallFrame(g, 'rear', PLAN_C, 'ashlar');
  const leftW = semanticWallFrame(g, 'left', PLAN_A, 'ashlar');
  const rightW = semanticWallFrame(g, 'right', PLAN_B, 'ashlar');

  const wallBands = [
    [frontW, PLAN_A, PLAN_B],
    [rearW, PLAN_A, PLAN_B],
    [leftW, PLAN_C, PLAN_D],
    [rightW, PLAN_C, PLAN_D],
  ];
  for (const [w, u0, u1] of wallBands) {
    w(u0 - 1, FLOOR_1, 0, u1 + 1, FLOOR_1 + 1, 2, mat.trim, 'ashlar');
    w(u0 - 1, FLOOR_2 - 1, 0, u1 + 1, FLOOR_2, 2, mat.trim, 'ashlar');
    w(u0 - 1, PLATE - 2, 0, u1 + 1, PLATE, 3, mat.trim, 'ashlar');
    if (isHighDetail) {
      w(u0, 27, 0, u1, 28, 1, mat.trim, 'ashlar');
      w(u0, 64, 0, u1, 65, 1, mat.trim, 'ashlar');
      for (let u = u0 + 4; u <= u1 - 4; u += 8) {
        w(u - 1, FLOOR_2 - 3, 1, u, FLOOR_2 - 2, 2, mat.stoneDark, 'stone');
        w(u - 1, PLATE - 4, 1, u, PLATE - 3, 2, mat.stoneDark, 'stone');
      }
    }
  }

  // 4. TWIN DAWN-CROWN BELFRY TOWERS (LEFT & RIGHT FRONT CORNERS)
  buildBelfryTower(g, TOWER_WEST_X, TOWER_Z, mat, isHighDetail);
  buildBelfryTower(g, TOWER_EAST_X, TOWER_Z, mat, isHighDetail);

  // 5. FRONT FACADE: RECESSED TRIPLE GOTHIC PORTAL, CEREMONIAL STEPS, SUN-CROWN CREST & PLAQUE
  const portalTiers = isHighDetail ? 3 : 2;
  for (let tier = 0; tier < portalTiers; tier += 1) {
    const zp = PLAN_D + tier * 2;
    const fw = semanticWallFrame(g, 'front', zp, 'ashlar');
    const r = 9 + tier * 2;
    const springY = FLOOR_1 + 16 + tier;
    steppedPier(fw, { center: PLAN_MID - r - 2, base: FLOOR_1, spring: springY, half: 2, stone: mat.stoneAshlarXY, trim: mat.trim });
    steppedPier(fw, { center: PLAN_MID + r + 2, base: FLOOR_1, spring: springY, half: 2, stone: mat.stoneAshlarXY, trim: mat.trim });
    archRing(fw, { center: PLAN_MID, spring: springY, radius: r, thickness: 2, depth: 2, stone: mat.stoneAshlarXY, joint: mat.stoneDark, key: mat.trim });
  }
  // Unobstructed main sanctuary doorway (17 voxels = 2.125m wide, 24 voxels = 3.00m high, zero glass/blockers)
  g.clearBox(PLAN_MID - 8, FLOOR_1 + 1, PLAN_D - 4, PLAN_MID + 8, FLOOR_1 + 24, PLAN_D + 9);

  // Gabled hood pediment over triple portal with gilded finial crocket
  for (let dx = -14; dx <= 14; dx += 1) {
    const py = FLOOR_1 + 27 + Math.max(0, 14 - Math.abs(dx));
    g.box(PLAN_MID + dx, py, PLAN_D + 4, PLAN_MID + dx, py + 1, PLAN_D + 7, mat.trim, 'ashlar');
  }
  g.box(PLAN_MID - 1, FLOOR_1 + 41, PLAN_D + 5, PLAN_MID + 1, FLOOR_1 + 45, PLAN_D + 7, mat.gold, 'brass');

  // Ceremonial front stone steps descending cleanly from FLOOR_1 (y = 6) to street grade (y = 0)
  for (let s = 0; s < 5; s += 1) {
    const stepTop = Math.max(1, FLOOR_1 - s);
    g.box(58 - s * 2, 0, PLAN_D + 8 + s * 2, 90 + s * 2, stepTop, PLAN_D + 10 + s * 2, mat.trim, 'ashlar');
  }
  // Flanking step cheek curbs
  g.box(54, 0, PLAN_D + 8, 57, FLOOR_1 + 1, PLAN_D + 18, mat.stoneDark, 'stone');
  g.box(91, 0, PLAN_D + 8, 94, FLOOR_1 + 1, PLAN_D + 18, mat.stoneDark, 'stone');

  // Bronze sanctuary dedication plaque flanking left portal pier
  g.box(PLAN_MID - 14, FLOOR_1 + 8, PLAN_D + 7, PLAN_MID - 11, FLOOR_1 + 13, PLAN_D + 8, mat.bronze, 'brass');

  // Gilded Dawn-Crown Sunburst Crest crowning the central front cornice above the Grand Rose Window
  if (isHighDetail) {
    for (const x of [52, 58, 90, 96]) {
      frontW(x, FLOOR_2 + 2, 0, x + 1, PLATE - 3, 2, mat.trim, 'ashlar');
    }
    // Sculpted limestone parapet gablet + radiating gilded sun-crown crest
    for (let dx = -12; dx <= 12; dx += 1) {
      const gh = PLATE + 1 + Math.max(0, 10 - Math.round(Math.abs(dx) * 0.85));
      g.box(PLAN_MID + dx, PLATE, PLAN_D - 1, PLAN_MID + dx, gh, PLAN_D + 2, mat.stoneAshlarXY, 'ashlar');
      g.box(PLAN_MID + dx, gh, PLAN_D, PLAN_MID + dx, gh + 1, PLAN_D + 3, mat.trim, 'ashlar');
    }
    // Central gilded Dawn-Crown sun disc & rays
    g.box(PLAN_MID - 2, PLATE + 3, PLAN_D + 2, PLAN_MID + 2, PLATE + 7, PLAN_D + 3, mat.gold, 'brass');
    g.box(PLAN_MID - 1, PLATE + 4, PLAN_D + 3, PLAN_MID + 1, PLATE + 6, PLAN_D + 3, mat.lampGlow, 'emissive_lamp');
    for (const [rx, ry] of [[-5, 5], [5, 5], [-4, 9], [4, 9], [0, 10], [0, 11], [0, 12]]) {
      g.box(PLAN_MID + rx, PLATE + ry, PLAN_D + 2, PLAN_MID + rx, PLATE + ry, PLAN_D + 3, mat.gold, 'brass');
    }
    // Clean wrought-iron banner crossbars centered strictly on solid tower pier masonry (zero window or corner overlap)
    for (const bx of [28, 40, 108, 120]) {
      g.box(bx - 2, 76, 109, bx + 2, 77, 111, mat.iron, 'forged_metal');
    }
  }
  // Warm flanking portal lanterns & upper vestibule lantern (clear of doorway)
  addLantern(g, 'front', PLAN_D + 7, PLAN_MID - 14, FLOOR_1 + 17, mat);
  addLantern(g, 'front', PLAN_D + 7, PLAN_MID + 14, FLOOR_1 + 17, mat);
  g.box(PLAN_MID - 2, FLOOR_1 + 26, PLAN_D - 8, PLAN_MID + 2, FLOOR_1 + 29, PLAN_D - 5, mat.lampGlow, 'emissive_lamp');
  g.box(PLAN_MID - 1, FLOOR_1 + 30, PLAN_D - 7, PLAN_MID + 1, FLOOR_2 - 2, PLAN_D - 6, mat.iron, 'forged_metal');
  g.box(PLAN_MID - 10, FLOOR_1 + 12, PLAN_D - 5, PLAN_MID - 9, FLOOR_1 + 16, PLAN_D - 4, mat.winGlowWarm, 'emissive_lamp');
  g.box(PLAN_MID + 9, FLOOR_1 + 12, PLAN_D - 5, PLAN_MID + 10, FLOOR_1 + 16, PLAN_D - 4, mat.winGlowWarm, 'emissive_lamp');

  // 6. REAR FACADE: POLYGONAL APSE, RADIAL BUTTRESSES & SACRISTY DOOR
  for (let z = 10; z <= PLAN_C; z += 1) {
    const t = Math.max(0, (PLAN_C - z) / 14);
    const halfW = Math.round(24 - t * 10);
    g.box(PLAN_MID - halfW, FLOOR_1, z, PLAN_MID + halfW, PLATE - 4, z, mat.stoneAshlarXY, 'ashlar');
    if (z > 13) {
      g.clearBox(PLAN_MID - halfW + 3, FLOOR_1 + 1, z, PLAN_MID + halfW - 3, PLATE - 7, z);
    }
  }
  // Horizontal apse stringcourses for architectural continuity
  for (const ay of [FLOOR_2 - 1, PLATE - 5]) {
    for (let z = 9; z <= PLAN_C; z += 1) {
      const t = Math.max(0, (PLAN_C - z) / 15);
      const halfW = Math.round(25 - t * 10);
      g.box(PLAN_MID - halfW, ay, z, PLAN_MID + halfW, ay + 1, z, mat.trim, 'ashlar');
    }
  }
  g.clearBox(PLAN_MID - 16, FLOOR_1 + 1, PLAN_C - 3, PLAN_MID + 16, FLOOR_2 + 14, PLAN_C + 4);
  for (const [bx, bz] of [[52, 20], [62, 13], [74, 9], [86, 13], [96, 20]]) {
    g.box(bx - 2, 0, bz - 2, bx + 2, PLATE - 2, bz + 2, mat.trim, 'ashlar');
    if (isHighDetail) {
      g.box(bx - 1, PLATE - 1, bz - 1, bx + 1, PLATE + 5, bz + 1, mat.trim, 'ashlar');
      g.box(bx, PLATE + 6, bz, bx, PLATE + 8, bz, mat.gold, 'brass');
    }
  }
  // Faceted conical slate roof over polygonal apse + gilded apse cross finial
  for (let dy = 0; dy <= 22; dy += 1) {
    const zBack = 8 + Math.floor(dy * 0.72);
    const halfW = Math.max(2, Math.round(25 - dy * 1.05));
    if (zBack <= PLAN_C + 2) {
      g.box(PLAN_MID - halfW, PLATE - 4 + dy, zBack, PLAN_MID + halfW, PLATE - 3 + dy, PLAN_C + 2, mat.roofSlate, 'tile');
    }
  }
  g.box(PLAN_MID, PLATE + 19, PLAN_C - 1, PLAN_MID, PLATE + 25, PLAN_C - 1, mat.gold, 'brass');
  g.box(PLAN_MID - 1, PLATE + 22, PLAN_C - 1, PLAN_MID + 1, PLATE + 22, PLAN_C - 1, mat.gold, 'brass');

  // Rear sacristy service doorway (x = 34..42, y = FLOOR_1+1..FLOOR_1+17) + warm recessed transom lantern
  g.clearBox(34, FLOOR_1 + 1, PLAN_C - 4, 42, FLOOR_1 + 17, PLAN_C + 4);
  archRing(rearW, { center: 38, spring: FLOOR_1 + 12, radius: 5, thickness: 2, depth: 3, stone: mat.stoneAshlarXY, joint: mat.stoneDark, key: mat.trim });
  g.box(36, FLOOR_1 + 19, PLAN_C + 4, 40, FLOOR_1 + 21, PLAN_C + 6, mat.lampGlow, 'emissive_lamp');

  // 7. LEFT & RIGHT FACADES: FLYING BUTTRESSES & SIDE-AISLE LEAN-TO ROOFS
  const buttressZs = [34, 52, 70, 88];
  for (const bz of buttressZs) {
    steppedPier(leftW, { center: bz, base: FLOOR_1, spring: FLOOR_2 - 2, half: 2, stone: mat.stoneAshlarZY, trim: mat.trim });
    steppedPier(rightW, { center: bz, base: FLOOR_1, spring: FLOOR_2 - 2, half: 2, stone: mat.stoneAshlarZY, trim: mat.trim });
    buildFlyingButtress(g, -1, PLAN_A, bz, mat, isHighDetail);
    buildFlyingButtress(g, 1, PLAN_B, bz, mat, isHighDetail);
  }
  for (let dx = 0; dx <= 8; dx += 1) {
    const ry = 48 - Math.floor(dx * 0.75);
    g.box(PLAN_A - dx, ry, 30, PLAN_A - dx, ry + 1, 90, mat.roofSlate, 'tile');
    g.box(PLAN_B + dx, ry, 30, PLAN_B + dx, ry + 1, 90, mat.roofSlate, 'tile');
  }

  // 8. MAIN PITCHED NAVE ROOF, SIDE GABLE OCULI & GILDED RIDGE CREST
  semanticLockRoof(gReal, {
    x0: Math.round((PLAN_A - OFF_X) * SCALE),
    x1: Math.round((PLAN_B - OFF_X + 1) * SCALE) - 1,
    z0: Math.round((PLAN_C - OFF_Z) * SCALE),
    z1: Math.round((PLAN_D - OFF_Z + 1) * SCALE) - 1,
    plate: Math.round(PLATE * SCALE),
    rise: Math.round(34 * SCALE),
    hip: false,
    kick: Math.round(2 * SCALE),
    sag: 0,
    cover: mat.roofSlate,
    wall: mat.stoneAshlarZY,
    over: Math.round(4 * SCALE),
  }, 'tile', 'ashlar');

  // Dress the left & right side gables with recessed Gothic oculus windows & vertical pilasters (no blank gables!)
  const ridgeZ = Math.round((PLAN_C + PLAN_D) / 2);
  const ridgeY = PLATE + 34 + 2;
  if (isHighDetail) {
    carveSideGableOculus(g, 'left', PLAN_A, ridgeZ, PLATE + 14, 6, mat);
    carveSideGableOculus(g, 'right', PLAN_B, ridgeZ, PLATE + 14, 6, mat);
    // Flanking gable blind pilasters
    for (const gz of [ridgeZ - 14, ridgeZ + 14]) {
      leftW(gz, PLATE + 2, 0, gz + 1, PLATE + 18, 1, mat.trim, 'ashlar');
      rightW(gz, PLATE + 2, 0, gz + 1, PLATE + 18, 1, mat.trim, 'ashlar');
    }
  }
  // Lead roof ridge beam + ornate gilded Dawn-Crown ridge cresting
  g.box(PLAN_A - 2, ridgeY - 1, ridgeZ - 1, PLAN_B + 2, ridgeY + 2, ridgeZ + 1, mat.roofRidge, 'forged_metal');
  if (isHighDetail) {
    for (let rx = PLAN_A + 6; rx <= PLAN_B - 6; rx += 12) {
      g.box(rx, ridgeY + 2, ridgeZ, rx + 1, ridgeY + 7, ridgeZ, mat.gold, 'brass');
      g.box(rx - 1, ridgeY + 5, ridgeZ, rx + 2, ridgeY + 5, ridgeZ, mat.gold, 'brass');
    }
  }

  // 9. COMPUTE OCCUPIED CENTER & CARVE ALL GLASS WINDOWS + BANNERS
  const occRaw = measureOccupiedCenter(gReal);
  const occ = { cx: occRaw.cx / SCALE + OFF_X, cz: occRaw.cz / SCALE + OFF_Z };
  const local = (gx, gy, gz) => [
    +((gx - occ.cx) * OLD_VS).toFixed(4),
    +(gy * OLD_VS).toFixed(4),
    +((gz - occ.cz) * OLD_VS).toFixed(4),
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front Grand Rose Window + Twin Belfry Lancets
  carveRoseWindow(g, PLAN_MID, 64, PLAN_D, 10, mat, glassPanes, local, isHighDetail);
  for (const tx of [TOWER_WEST_X, TOWER_EAST_X]) {
    carveLancetWindow(g, 'front', TOWER_Z + 10, tx, FLOOR_1 + 10, 2, 16, mat, glassPanes, local, 0xd4b276, isHighDetail);
    carveLancetWindow(g, 'front', TOWER_Z + 10, tx, FLOOR_2 + 6, 2, 18, mat, glassPanes, local, 0x8eb8d9, isHighDetail);
    carveLancetWindow(g, 'front', TOWER_Z + 10, tx, PLATE + 5, 2, 14, mat, glassPanes, local, 0xd4b276, isHighDetail);
  }

  // Left & Right Side-Aisle & Clerestory Pointed Lancets
  for (const wz of [43, 61, 79]) {
    carveLancetWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 10, 3, 16, mat, glassPanes, local, 0x8eb8d9, isHighDetail);
    carveLancetWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 8, 3, 18, mat, glassPanes, local, 0xd4b276, isHighDetail);
    carveLancetWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 10, 3, 16, mat, glassPanes, local, 0x8eb8d9, isHighDetail);
    carveLancetWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 8, 3, 18, mat, glassPanes, local, 0xd4b276, isHighDetail);
  }

  // Rear Apse & Flank Lancets
  carveLancetWindow(g, 'rear', PLAN_C, 38, FLOOR_2 + 8, 3, 18, mat, glassPanes, local, 0x8eb8d9, isHighDetail);
  carveLancetWindow(g, 'rear', PLAN_C, 110, FLOOR_1 + 10, 3, 16, mat, glassPanes, local, 0x8eb8d9, isHighDetail);
  carveLancetWindow(g, 'rear', PLAN_C, 110, FLOOR_2 + 8, 3, 18, mat, glassPanes, local, 0xd4b276, isHighDetail);
  for (const ax of [67, 74, 81]) {
    const az = ax === 74 ? 10 : 14;
    carveLancetWindow(g, 'rear', az, ax, FLOOR_2 + 5, 2, 18, mat, glassPanes, local, 0xe0b25c, isHighDetail);
  }

  // 6 Wind-Driven Sanctuary Banners anchored strictly to solid pier crossbars (zero window or corner overlap)
  for (const bx of [28, 40, 108, 120]) {
    clothParts.push({
      position: local(bx, 68, 110),
      size: [0.58, 2.0],
      rotation: [0, 0, 0],
      tint: bx === 40 || bx === 108 ? 0xd4a437 : 0xe8dfd0,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  // Side flank banners hung cleanly from forged-iron brackets on left/right center piers
  g.box(PLAN_A - 4, 82, 58, PLAN_A, 83, 64, mat.iron, 'forged_metal');
  g.box(PLAN_B, 82, 58, PLAN_B + 4, 83, 64, mat.iron, 'forged_metal');
  clothParts.push({
    position: local(PLAN_A - 3, 74, 61),
    size: [0.7, 1.9],
    rotation: [0, +(Math.PI * 0.5).toFixed(4), 0],
    tint: 0xd4a437,
    pin: 'top',
    amplitude: 0.06,
  });
  clothParts.push({
    position: local(PLAN_B + 3, 74, 61),
    size: [0.7, 1.9],
    rotation: [0, +(Math.PI * 0.5).toFixed(4), 0],
    tint: 0xd4a437,
    pin: 'top',
    amplitude: 0.06,
  });

  // 10. REAL MOVABLE BELFRY BELLS + KINETIC PARTS + FINAL HANDLE
  const westBellPivot = Object.freeze(local(TOWER_WEST_X + 0.5, BELL_YOKE_Y, TOWER_Z + 0.5));
  const eastBellPivot = Object.freeze(local(TOWER_EAST_X + 0.5, BELL_YOKE_Y, TOWER_Z + 0.5));

  const kineticParts = [
    {
      node: 'belfry_bell_west',
      mode: 'oscillate',
      axis: [0, 0, 1],
      pivot: westBellPivot,
      amplitude: 0.42,
      speed: 3.4558,
      phase: 0,
    },
    {
      node: 'belfry_bell_east',
      mode: 'oscillate',
      axis: [0, 0, 1],
      pivot: eastBellPivot,
      amplitude: 0.42,
      speed: 3.4558,
      phase: +Math.PI.toFixed(4),
    },
  ];

  const shellSpec = Object.freeze({
    id,
    category: 'complex',
    stories: 2,
    floors: 2,
    voxelSizeMeters: VS,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  });

  ctx.inspectGrid?.(gReal, 'root');
  const handle = finish(id, gReal, { ...ctx, lodLevel }, {
    craftTier: MASTER,
    interiorMode: 'procedural',
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    frontageSpec,
    shellSpec,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });

  // Mount 0.0625m upper belfry spires (y >= 15.75m) cleanly onto handle.object3D
  const upperOcc = measureOccupiedCenter(gUpper);
  if (upperOcc.cx >= 0) {
    ctx.inspectGrid?.(gUpper, `${id}_upper_spires`);
    const uh = finish(`${id}_upper_spires`, gUpper, { lodLevel });
    const uObj = uh.object3D;
    uObj.name = `${id}_upper_spires`;
    const dxU = +((upperOcc.cx - occRaw.cx) * VS).toFixed(4);
    const dzU = +((upperOcc.cz - occRaw.cz) * VS).toFixed(4);
    const dyU = +(SPLIT_Y * OLD_VS).toFixed(4);
    for (const b of uObj.buffers || []) {
      const p = b.positions;
      if (!p) continue;
      for (let i = 0; i < p.length; i += 3) {
        p[i] += dxU;
        p[i + 1] += dyU;
        p[i + 2] += dzU;
      }
    }
    if (!Array.isArray(handle.object3D.buffers)) handle.object3D.buffers = [];
    for (const b of uObj.buffers || []) handle.object3D.buffers.push(b);
  }

  // Mount real named movable belfry bell child meshes into handle.object3D.children
  const westBellChild = buildMovableBellChild('belfry_bell_west', westBellPivot, mat, ctx, lodLevel);
  const eastBellChild = buildMovableBellChild('belfry_bell_east', eastBellPivot, mat, ctx, lodLevel);
  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(westBellChild, eastBellChild);
  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = (targetName) => {
      const search = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        if (Array.isArray(node.children)) {
          for (const c of node.children) {
            const hit = search(c);
            if (hit) return hit;
          }
        }
        return null;
      };
      return search(handle.object3D);
    };
  }

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.frontageSpec = frontageSpec;
  if (handle.object3D) {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  handle.shellSpec = shellSpec;
  handle.glassPanes = glassPanes;
  handle.clothParts = clothParts;
  handle.kineticParts = kineticParts;
  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1, 2, 3]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.375,15.75,14.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.172,0,-3.524],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.172,0,0],"yaw":0,"sizeM":[0.99,3.35,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-3.172,3.15,0],"yaw":0,"sizeM":[0.99,3.35,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_primary_f2_f3","kind":"stair","at":[-3.172,6.3,0],"yaw":0,"sizeM":[0.99,3.35,3.27],"options":["stair_plan_primary_f2_f3_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.524],"yaw":0,"sizeM":[3.27,3.35,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,3.15,-3.524],"yaw":0,"sizeM":[3.27,3.35,0.99],"options":["stair_plan_alt_f1_f2_flight"]},{"id":"stair_plan_alt_f2_f3","kind":"stair","at":[0,6.3,-3.524],"yaw":0,"sizeM":[3.27,3.35,0.99],"options":["stair_plan_alt_f2_f3_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.15,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.15,1.14]]},{"id":"stair_plan_primary_f2_f3_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.15,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-3.172,"z":0,"hx":3.4155,"hz":6.275,"floorY":0,"ceiling":2.97},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":3.4355,"z":0,"hx":3.152,"hz":6.275,"floorY":0,"ceiling":2.97},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-3.172,"z":0,"hx":3.4155,"hz":6.275,"floorY":3.15,"ceiling":2.97},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":3.4355,"z":0,"hx":3.152,"hz":6.275,"floorY":3.15,"ceiling":2.97},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":-3.172,"z":0,"hx":3.4155,"hz":6.275,"floorY":6.3,"ceiling":2.97},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":3.4355,"z":0,"hx":3.152,"hz":6.275,"floorY":6.3,"ceiling":2.97},{"roomId":"f3_dome_gallery","floorId":3,"kind":"observatory","x":-3.172,"z":0,"hx":3.4155,"hz":6.275,"floorY":9.45,"ceiling":2.97},{"roomId":"f3_instrument_bay","floorId":3,"kind":"storage","x":3.4355,"z":0,"hx":3.152,"hz":6.275,"floorY":9.45,"ceiling":2.97}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-1.1227,0,0],[1.5443,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-1.1227,3.15,0],[1.5443,3.15,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[-1.1227,6.3,0],[1.5443,6.3,0]]},{"id":"door_plan_primary_f3_0_1","kind":"doorway","from":"f3_dome_gallery","to":"f3_instrument_bay","points":[[-1.1227,9.45,0],[1.5443,9.45,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"},{"id":"stair_plan_primary_f2_f3","kind":"stair","from":"f2_dome_gallery","to":"f3_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-3.172,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[3.4355,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-3.172,3.15,0]},{"id":"target_f1_chart_room","kind":"room","at":[3.4355,3.15,0]},{"id":"target_f2_dome_gallery","kind":"room","at":[-3.172,6.3,0]},{"id":"target_f2_instrument_bay","kind":"room","at":[3.4355,6.3,0]},{"id":"target_f3_dome_gallery","kind":"room","at":[-3.172,9.45,0]},{"id":"target_f3_instrument_bay","kind":"room","at":[3.4355,9.45,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.15,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.15,0]]},{"id":"stair_plan_alt_f2_f3_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.15,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":0,"z":-3.524,"hx":6.5875,"hz":2.751,"floorY":0,"ceiling":2.97},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":0,"z":2.771,"hx":6.5875,"hz":3.504,"floorY":0,"ceiling":2.97},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":0,"z":-3.524,"hx":6.5875,"hz":2.751,"floorY":3.15,"ceiling":2.97},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":0,"z":2.771,"hx":6.5875,"hz":3.504,"floorY":3.15,"ceiling":2.97},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":0,"z":-3.524,"hx":6.5875,"hz":2.751,"floorY":6.3,"ceiling":2.97},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":0,"z":2.771,"hx":6.5875,"hz":3.504,"floorY":6.3,"ceiling":2.97},{"roomId":"f3_dome_gallery","floorId":3,"kind":"observatory","x":0,"z":-3.524,"hx":6.5875,"hz":2.751,"floorY":9.45,"ceiling":2.97},{"roomId":"f3_instrument_bay","floorId":3,"kind":"storage","x":0,"z":2.771,"hx":6.5875,"hz":3.504,"floorY":9.45,"ceiling":2.97}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[0,0,-1.8734],[0,0,0.6686]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[0,3.15,-1.8734],[0,3.15,0.6686]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[0,6.3,-1.8734],[0,6.3,0.6686]]},{"id":"door_plan_alt_f3_0_1","kind":"doorway","from":"f3_dome_gallery","to":"f3_instrument_bay","points":[[0,9.45,-1.8734],[0,9.45,0.6686]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"},{"id":"stair_plan_alt_f2_f3","kind":"stair","from":"f2_dome_gallery","to":"f3_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[0,0,-3.524]},{"id":"target_f0_archive_study","kind":"room","at":[0,0,2.771]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[0,3.15,-3.524]},{"id":"target_f1_chart_room","kind":"room","at":[0,3.15,2.771]},{"id":"target_f2_dome_gallery","kind":"room","at":[0,6.3,-3.524]},{"id":"target_f2_instrument_bay","kind":"room","at":[0,6.3,2.771]},{"id":"target_f3_dome_gallery","kind":"room","at":[0,9.45,-3.524]},{"id":"target_f3_instrument_bay","kind":"room","at":[0,9.45,2.771]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function __m18RawBuild(...args) {
  const ctxIdx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? 0 : (args[1] && typeof args[1] === 'object' ? 1 : -1);
  const ctx = ctxIdx >= 0 ? args[ctxIdx] : {};
  const _origInspect = typeof ctx?.inspectGrid === 'function' ? ctx.inspectGrid : null;
  const _rootGrids = [];
  const _wrappedArgs = args.slice();
  if (_origInspect && ctxIdx >= 0) {
    _wrappedArgs[ctxIdx] = {
      ...ctx,
      inspectGrid: (g, k = 'root') => {
        if (k === 'root' && g) _rootGrids.push(g);
        else _origInspect(g, k);
      },
    };
  }
  const handle = _buildRoomKitBase(..._wrappedArgs);
  if (_origInspect && _rootGrids.length > 0) {
    let best = _rootGrids[0];
    let bestVol = (best.dimX || best.sx || best.width || 0) * (best.dimY || best.sy || best.height || 0) * (best.dimZ || best.sz || best.depth || 0);
    for (let i = 1; i < _rootGrids.length; i++) {
      const cand = _rootGrids[i];
      const vol = (cand.dimX || cand.sx || cand.width || 0) * (cand.dimY || cand.sy || cand.height || 0) * (cand.dimZ || cand.sz || cand.depth || 0);
      if (vol > bestVol) { best = cand; bestVol = vol; }
    }
    _origInspect(best, 'root');
    let pIdx = 1;
    for (const g of _rootGrids) {
      if (g !== best) _origInspect(g, `part_${pIdx++}`);
    }
  }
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
    handle.frontageSpec = frontageSpec;
    if (handle.object3D) {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
export const buildVisual = build;

export const kineticParts = Object.freeze([
  Object.freeze({ node: 'belfry_bell_west', mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([-5, 16.25, 4.1875]), amplitude: 0.42, speed: 3.4558, phase: 0 }),
  Object.freeze({ node: 'belfry_bell_east', mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([5, 16.25, 4.1875]), amplitude: 0.42, speed: 3.4558, phase: 3.1416 }),
]);

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const interactionSockets = Object.freeze([
  {"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":7.7813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":6.8813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":7.7813},"yaw":3.1416}},
  {"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.5832,"y":0,"z":-0.3047},"yaw":3.1416},"contactLocal":{"position":{"x":-1.5832,"y":0,"z":-1.0547},"yaw":3.1416},"exitLocal":{"position":{"x":-1.5832,"y":0,"z":-0.3047},"yaw":6.2832}},
  {"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.5832,"y":0,"z":1.3828},"yaw":3.1416},"contactLocal":{"position":{"x":1.5832,"y":0,"z":0.6328},"yaw":3.1416},"exitLocal":{"position":{"x":1.5832,"y":0,"z":1.3828},"yaw":6.2832}},
  {"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":1.1309,"y":0.85,"z":-0.3547},"yaw":3.1416},"contactLocal":{"position":{"x":1.1309,"y":0.85,"z":-1.0547},"yaw":3.1416},"exitLocal":{"position":{"x":1.1309,"y":0.85,"z":-0.3547},"yaw":6.2832}},
  {"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},
]);

// --- Pure-JS contact sanitizer (BLD-UNI-MERGE18-INLINE) ---
function __m18SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.voxelSizeMeters || handle?.spec?.voxelSizeMeters || 0.0625);
  const invVs = 1 / vs;
  const root = handle.object3D || handle.group || handle.mesh || handle;
  const solidCells = new Set();
  const seen = new Set();
  const readV3 = (v, fb = [0, 0, 0]) => Array.isArray(v) ? [Number(v[0]||0), Number(v[1]||0), Number(v[2]||0)] : (v && typeof v === 'object' && 'x' in v ? [Number(v.x||0), Number(v.y||0), Number(v.z||0)] : fb);
  const collectGeoms = (node) => {
    const out = [];
    const pushBuf = (buf, matKey) => {
      if (!buf || !buf.positions) return;
      out.push({ positions: buf.positions, indices: buf.indices || null, materialKey: String(matKey || buf.materialKey || '') });
    };
    if (node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      pushBuf({ positions: node.geometry.attributes.position.array, indices: node.geometry.index ? node.geometry.index.array : null }, node.materialKey || node.material?.name || node.userData?.materialKey || '');
    }
    if (Array.isArray(node.buffers)) { for (const b of node.buffers) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.parts)) { for (const b of node.parts) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.materialBuffers)) { for (const b of node.materialBuffers) pushBuf(b, b.materialKey || ''); }
    if (node.userData && Array.isArray(node.userData.buffers)) { for (const b of node.userData.buffers) pushBuf(b, b.materialKey || ''); }
    return out;
  };
  const stamp = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readV3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    for (const g of collectGeoms(node)) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions, idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t*3]) : t*3;
        const i1 = idx ? Number(idx[t*3+1]) : t*3+1;
        const i2 = idx ? Number(idx[t*3+2]) : t*3+2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0*3]+nx, y0 = p[i0*3+1]+ny, z0 = p[i0*3+2]+nz;
        const x1 = p[i1*3]+nx, y1 = p[i1*3+1]+ny, z1 = p[i1*3+2]+nz;
        const x2 = p[i2*3]+nx, y2 = p[i2*3+1]+ny, z2 = p[i2*3+2]+nz;
        const pts = [[x0,y0,z0],[x1,y1,z1],[x2,y2,z2],[(x0+x1+x2)/3,(y0+y1+y2)/3,(z0+z1+z2)/3]];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px+py+pz)) continue;
          solidCells.add(`${Math.floor(px*invVs)},${Math.floor(py*invVs)},${Math.floor(pz*invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) { for (const ch of node.children) stamp(ch, nx, ny, nz, depth+1); }
  };
  stamp(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;
  const hasCell = (x, y, z) => solidCells.has(`${Math.floor(x*invVs)},${Math.floor(y*invVs)},${Math.floor(z*invVs)}`);
  const paneOccl = (pane, px, py, pz) => {
    const [w, h] = pane.size;
    const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu+0.5)/5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv+0.5)/5 - 0.5) * h * 0.72;
        if (hasCell(px + u*cosY, py + v, pz - u*sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const nearestSolid = (x, y, z, maxR = 18) => {
    const ix = Math.floor(x*invVs), iy = Math.floor(y*invVs), iz = Math.floor(z*invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return [ix, iy, iz, 0];
    for (let r = 1; r <= maxR; r += 1) {
      let best = null, bestD = 1e9;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix+dx},${iy+dy},${iz+dz}`)) {
              const d = Math.hypot(dx, dy, dz);
              if (d < bestD) { bestD = d; best = [ix+dx, iy+dy, iz+dz, d]; }
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  };

  const gps = handle.glassPanes || handle.surfaces?.glassPanes;
  if (Array.isArray(gps)) {
    const kept = [];
    for (const pane of gps) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) { kept.push(pane); continue; }
      const [px, py, pz] = pane.position;
      if (paneOccl(pane, px, py, pz) <= 0.1) { kept.push(pane); continue; }
      const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
      const nx = Math.sin(rotY), nz = Math.cos(rotY);
      let fixed = null;
      for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
        const tx = px + nx * s * vs, tz = pz + nz * s * vs;
        if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
      }
      if (!fixed) {
        for (const sy of [1, 2, 3, 4, -1, -2, -3, -4]) {
          const ty = py + sy * vs;
          if (paneOccl(pane, px, ty, pz) <= 0.1) { fixed = { ...pane, position: [px, +ty.toFixed(4), pz] }; break; }
        }
      }
      if (fixed) kept.push(fixed);
      else if (handle.surfaces && handle.surfaces.glassPanes === gps) { /* drop embedded phantom */ }
    }
    if (Array.isArray(handle.glassPanes)) handle.glassPanes = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.glassPanes)) handle.surfaces.glassPanes = kept;
  }

  const cps = handle.clothParts || handle.surfaces?.clothParts;
  if (Array.isArray(cps)) {
    const kept = [];
    for (const part of cps) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) { kept.push(part); continue; }
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      const rotY = Array.isArray(part.rotation) ? Number(part.rotation[1]||0) : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI*0.5 : 0));
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const getPinPts = (cx, cy, cz) => {
        const pts = [];
        for (let i = 0; i < 3; i += 1) {
          const t = (i - 1) * 0.4;
          if (pin === 'bottom') pts.push([cx + t*w*cosY, cy - h*0.5, cz - t*w*sinY]);
          else if (pin === 'left') pts.push([cx - w*0.5*cosY, cy + t*h, cz + w*0.5*sinY]);
          else if (pin === 'right') pts.push([cx + w*0.5*cosY, cy + t*h, cz - w*0.5*sinY]);
          else pts.push([cx + t*w*cosY, cy + h*0.5, cz - t*w*sinY]);
        }
        return pts;
      };
      const maxGap = (cx, cy, cz) => {
        let mg = 0;
        for (const [qx, qy, qz] of getPinPts(cx, cy, cz)) {
          const ns = nearestSolid(qx, qy, qz, 6);
          const d = ns ? ns[3] : 7;
          if (d > mg) mg = d;
        }
        return mg;
      };
      if (maxGap(px, py, pz) <= 2.0) { kept.push(part); continue; }
      const midPin = getPinPts(px, py, pz)[1];
      const ns = nearestSolid(midPin[0], midPin[1], midPin[2], 32);
      if (ns) {
        const tx = (ns[0] + 0.5) * vs, ty = (ns[1] + 0.5) * vs, tz = (ns[2] + 0.5) * vs;
        const dx = tx - midPin[0], dy = ty - midPin[1], dz = tz - midPin[2];
        kept.push({ ...part, position: [+(px+dx).toFixed(4), +(py+dy).toFixed(4), +(pz+dz).toFixed(4)] });
      }
    }
    if (Array.isArray(handle.clothParts)) handle.clothParts = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.clothParts)) handle.surfaces.clothParts = kept;
  }
  return handle;
}
