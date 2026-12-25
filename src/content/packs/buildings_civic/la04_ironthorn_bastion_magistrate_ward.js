/**
 * @file src/content/packs/buildings_civic/la04_ironthorn_bastion_magistrate_ward.js
 * Unified Single Gold Version (Batch L2-Arch #9 Deep-Polish):
 * `c1_civic_ironthorn_bastion_magistrate_ward` - 铁棘堡垒政务厅
 * (Ironthorn Bastion Magistrate Ward).
 *
 * Craft & Engineering Guarantees (`VS = 0.0625m`, `minY === 0`):
 *  1. ZERO `matte_voxel` (ID 29) & ZERO undeclared material keys across root grid,
 *     `semanticWallFrame` (`steppedPier`/`archRing`), `semanticLockRoof`, and two real
 *     separable kinetic child submeshes (`magistrate_ward_iron_gate`, `magistrate_ward_civic_bell`)
 *     built in compact `VoxelCraftGrid`s using canonical keys (`stone`, `ashlar`, `timber`,
 *     `tile`, `forged_metal`, `brass`, `emissive_lamp`).
 *  2. Authoritative fortified civic courthouse grounded flush at `minY === 0`:
 *     chamfered dark basalt plinth, orthogonal iron-banded granite ashlar courses, twin
 *     octagonal corner bastion turrets with ironthorn merlons & slate spires, sculpted
 *     judicial stone portico (entablature cornice, bronze Magistrate Edict Plaque, stone
 *     balcony balustrade, deep vaulted arch with raised iron portcullis teeth), roof civic
 *     belfry cupola with cast-bronze bell, side gable attic lancet vents, Scales-of-Justice
 *     gable crest, rear bartizan & true hollow chimney flue, 20 unoccluded glass panes, and
 *     6 flush-anchored heraldic banners.
 *  3. Pure-data `frontageSpec` (all 10 V5-07 fields) exported cleanly outside `atomicSpec`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_ironthorn_bastion_magistrate_ward';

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

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 0; // Flush ground seating at minY === 0 (total height = 11.75m -> 0% bounds drift)
const FLOOR_1 = 8; // +0.50m stepped chamfered dark basalt plinth top
const FLOOR_2 = 64; // +4.00m Story 2 floor (Story 1 clear = 3.3125m)
const PLATE = 116; // +7.25m crenellated eave wall plate (Story 2 clear = 3.0625m)

const PLAN_A = 34;
const PLAN_B = 190;
const PLAN_C = 34;
const PLAN_D = 144;
const PLAN_MID = 112;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  floor1: FLOOR_1,
  floor2: FLOOR_2,
  plate: PLATE,
  stories: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  storyHeightsMeters: Object.freeze([
    +((FLOOR_2 - FLOOR_1) * VS).toFixed(4),
    +((PLATE - FLOOR_2) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    face: 'front',
    x: PLAN_MID,
    y: FLOOR_1,
    z: PLAN_D,
    widthMeters: +(24 * VS).toFixed(4),
    heightMeters: +(36 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'magistrate_arraignment_hall',
      name: '一层审讯立案大厅与典狱值守廊',
      story: 1,
      floorY: +(FLOOR_1 * VS).toFixed(4),
      ceilingY: +((FLOOR_2 - 3) * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'magistrate_office_archives',
      name: '二层治安官署与卷宗档案厅',
      story: 2,
      floorY: +(FLOOR_2 * VS).toFixed(4),
      ceilingY: +((PLATE - 3) * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.4375,
  depthM: 10.25,
  storeyHeightsM: Object.freeze([3.5, 3.25]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.25,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'fortified_judicial_portico',
      planeCoordM: 5.125,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.4375,
      flushFace: false,
      cornerType: 'octagonal_bastion_turret',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'escort_gate_and_bartizan',
      planeCoordM: -5.125,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.4375,
      flushFace: false,
      cornerType: 'stepped_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'barred_bastion_flank',
      planeCoordM: -6.2188,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'octagonal_bastion_turret',
    }),
    Object.freeze({
      side: 'right',
      kind: 'barred_bastion_flank',
      planeCoordM: 6.2188,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'octagonal_bastion_turret',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'primary_judicial_portal_south',
      at: Object.freeze([0, 0, 4.975]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.5,
      clearHeightM: 2.25,
      thresholdY: 0.5,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_ironthorn_bastion_basalt',
      minX: -6.2188,
      maxX: 6.2188,
      minZ: -5.125,
      maxZ: 5.125,
      baseY: 0.0,
      topY: 0.5,
      profile: 'chamfered_basalt_fortress_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'bastion_basalt_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'bastion_iron_banded_granite',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.875, 7.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'bastion_northern_slate_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([7.25, 11.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_portico_sconce_w', kind: 'iron_sconce', at: Object.freeze([-1.0, 2.0, 3.8125]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.0 }),
    Object.freeze({ id: 'fix_portico_sconce_e', kind: 'iron_sconce', at: Object.freeze([1.0, 2.0, 3.8125]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.0 }),
    Object.freeze({ id: 'fix_edict_plaque', kind: 'plaque', at: Object.freeze([0, 3.125, 3.625]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.125 }),
    Object.freeze({ id: 'fix_scales_gable_crest', kind: 'gable_crest', at: Object.freeze([0, 8.25, 2.75]), normal: Object.freeze([0, 0, 1]), clearanceM: 8.25 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铁棘堡垒政务厅',
  nameEn: 'Ironthorn Bastion Magistrate Ward',
  shortName: 'ironthorn_bastion_magistrate_ward',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: '铁棘堡垒政务厅',
  nameEn: 'Ironthorn Bastion Magistrate Ward',
  craftTier: MASTER,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const fluidContainers = Object.freeze([]);

function measureOccupiedCenter(g) {
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  let minX = dimX, maxX = -1, minZ = dimZ, maxZ = -1;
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

function carveBarredArchWindow(g, face, plane, uCenter, yBase, halfW, height, mat, glassList, localFn) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, 'ashlar');
  const pt = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);

  const rectH = height - halfW;
  const p0 = pt(uCenter - halfW, yBase, -6);
  const p1 = pt(uCenter + halfW, yBase + rectH, 3);
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );
  // Semicircular arch head cutout + dressed stone voussoir hood
  for (let dy = 0; dy <= halfW; dy += 1) {
    const span = Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy)));
    if (span > 0) {
      const q0 = pt(uCenter - span, yBase + rectH + dy, -6);
      const q1 = pt(uCenter + span, yBase + rectH + dy, 3);
      g.clearBox(
        Math.min(q0[0], q1[0]), Math.min(q0[1], q1[1]), Math.min(q0[2], q1[2]),
        Math.max(q0[0], q1[0]), Math.max(q0[1], q1[1]), Math.max(q0[2], q1[2]),
      );
    }
    stamp(uCenter - span - 2, yBase + rectH + dy, 0, uCenter - span - 1, yBase + rectH + dy, 3, mat.trim, 'ashlar');
    stamp(uCenter + span + 1, yBase + rectH + dy, 0, uCenter + span + 2, yBase + rectH + dy, 3, mat.trim, 'ashlar');
  }
  // Carved keystone cap at arch crown
  stamp(uCenter - 1, yBase + height, 0, uCenter + 1, yBase + height + 2, 4, mat.trim, 'ashlar');

  // Heavy bevelled sill ledge & recessed dark stone jambs
  stamp(uCenter - halfW - 2, yBase - 2, -2, uCenter + halfW + 2, yBase - 1, 3, mat.trim, 'ashlar');
  stamp(uCenter - halfW - 1, yBase, -3, uCenter - halfW - 1, yBase + rectH, 2, mat.stoneDark, 'stone');
  stamp(uCenter + halfW + 1, yBase, -3, uCenter + halfW + 1, yBase + rectH, 2, mat.stoneDark, 'stone');

  // Deeply recessed warm layered candlelit interior backing (d = -4..-3, strictly behind glass at d = -1!)
  const glowFn = (_x, y, _z) => {
    const t = (y - yBase) / Math.max(1, rectH);
    if (t > 0.72) return mat.winGlowDeep;
    if (t > 0.35) return mat.winGlowAmber;
    return mat.lampGlow;
  };
  stamp(uCenter - halfW + 1, yBase + 1, -4, uCenter + halfW - 1, yBase + rectH, -3, glowFn, 'emissive_lamp');

  // Forged-iron security grille bars positioned at d = +1 (strictly in front of glass at d = -1 so 0% occlusion!)
  for (let bu = -halfW + 2; bu <= halfW - 2; bu += 3) {
    stamp(uCenter + bu, yBase, 1, uCenter + bu, yBase + rectH + Math.floor(halfW * 0.5), 1, mat.iron, 'forged_metal');
  }
  const midY = yBase + Math.floor(rectH * 0.5);
  stamp(uCenter - halfW, midY, 1, uCenter + halfW, midY, 1, mat.iron, 'forged_metal');

  const gp = pt(uCenter, yBase + height * 0.44, -1);
  glassList.push({
    voxel: [gp[0], gp[1], gp[2]],
    size: [+((halfW * 2 - 1) * VS).toFixed(4), +((rectH - 1) * VS).toFixed(4)],
    rotation: [0, side ? +(Math.PI * 0.5).toFixed(6) : 0, 0],
    tint: 0x8ea8b8,
  });
}

function addLantern(g, face, plane, u, y, mat) {
  const stamp = semanticWallFrame(g, face, plane, 'forged_metal');
  stamp(u, y + 3, 1, u, y + 4, 4, mat.iron, 'forged_metal');
  stamp(u - 1, y, 3, u + 1, y + 2, 5, mat.lampGlow, 'emissive_lamp');
  stamp(u - 1, y + 3, 3, u + 1, y + 3, 5, mat.iron, 'forged_metal');
  stamp(u - 1, y - 1, 3, u + 1, y - 1, 5, mat.iron, 'forged_metal');
}

function buildInteriorStair(g, x0, x1, zStart, zEnd, yFrom, yTo, mat) {
  const steps = Math.max(10, Math.floor((yTo - yFrom) / 2));
  const dir = zEnd >= zStart ? 1 : -1;
  const spanZ = Math.abs(zEnd - zStart);
  for (let i = 0; i < steps; i += 1) {
    const za = Math.round(zStart + dir * spanZ * (i / steps));
    const zb = Math.round(zStart + dir * spanZ * ((i + 1) / steps));
    const yTop = yFrom + Math.round((yTo - yFrom) * ((i + 1) / steps));
    g.box(x0, Math.max(yFrom, yTop - 3), Math.min(za, zb), x1, yTop, Math.max(za, zb), mat.stoneInterior, 'stone');
  }
}

function fillOctagonLayer(g, cx, cz, y0, y1, radius, color, matKey = 'ashlar') {
  const cut = Math.floor(radius * 0.42);
  for (let dz = -radius; dz <= radius; dz += 1) {
    const span = Math.min(radius, radius + cut - Math.abs(dz));
    if (span >= 0) {
      g.box(cx - span, y0, cz + dz, cx + span, y1, cz + dz, color, matKey);
    }
  }
}

function clearOctagonLayer(g, cx, cz, y0, y1, radius) {
  const cut = Math.floor(radius * 0.42);
  for (let dz = -radius; dz <= radius; dz += 1) {
    const span = Math.min(radius, radius + cut - Math.abs(dz));
    if (span >= 0) {
      g.clearBox(cx - span, y0, cz + dz, cx + span, y1, cz + dz);
    }
  }
}

function buildOctagonalBastionTurret(g, cx, cz, mat) {
  // Chamfered dark basalt plinth flush on Y = 0
  fillOctagonLayer(g, cx, cz, 0, 5, 21, mat.plinth, 'stone');
  fillOctagonLayer(g, cx, cz, 6, FLOOR_1 + 4, 18, mat.stoneDark, 'stone');

  // Main octagonal granite turret shaft (gy = FLOOR_1+4..132)
  fillOctagonLayer(g, cx, cz, FLOOR_1 + 4, 132, 16, mat.stoneTurret, 'ashlar');
  clearOctagonLayer(g, cx, cz, FLOOR_1 + 1, 128, 12);

  // Forged-iron structural strapping bands + dressed granite belt courses
  for (const ty of [FLOOR_1 + 4, 38, FLOOR_2, 90, PLATE, 130]) {
    const isIronBand = ty === 38 || ty === 90;
    fillOctagonLayer(g, cx, cz, ty - 1, ty + (isIronBand ? 0 : 1), 17, isIronBand ? mat.iron : mat.trim, isIronBand ? 'forged_metal' : 'ashlar');
  }
  // Turret arrow-slit observation embrasures with warm interior glow
  for (const sy of [FLOOR_1 + 14, FLOOR_2 + 14]) {
    g.clearBox(cx - 1, sy, cz + 12, cx + 1, sy + 12, cz + 18);
    g.box(cx - 1, sy + 2, cz + 12, cx + 1, sy + 10, cz + 13, mat.winGlowAmber, 'emissive_lamp');
  }

  // Crenellated turret parapet merlons + forged-ironthorn spikes (gy = 132..144)
  fillOctagonLayer(g, cx, cz, 132, 142, 17, mat.stoneDark, 'stone');
  clearOctagonLayer(g, cx, cz, 132, 144, 13);
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const mx = cx + Math.round(Math.cos(ang) * 15);
    const mz = cz + Math.round(Math.sin(ang) * 15);
    g.clearBox(mx - 2, 138, mz - 2, mx + 2, 144, mz + 2);
    const sx = cx + Math.round(Math.cos(ang + Math.PI / 8) * 15);
    const sz = cz + Math.round(Math.sin(ang + Math.PI / 8) * 15);
    g.box(sx, 142, sz, sx, 147, sz, mat.iron, 'forged_metal');
  }

  // Steep Octagonal Slate Cap (gy = 140..176) + Forged-Iron & Bronze Thorn Finial (peaks at 187 -> 11.75m)
  for (let dy = 0; dy <= 36; dy += 1) {
    const r = Math.max(1, Math.round(14 - dy * 0.37));
    fillOctagonLayer(g, cx, cz, 140 + dy, 140 + dy, r, mat.roofSlate, 'tile');
  }
  g.box(cx - 1, 176, cz - 1, cx + 1, 187, cz + 1, mat.iron, 'forged_metal');
  g.box(cx - 3, 181, cz, cx + 3, 181, cz, mat.bronze, 'brass');
  g.box(cx, 181, cz - 3, cx, 181, cz + 3, mat.bronze, 'brass');
}

function addDormer(g, cx, zFront, yBase, mat, glassList, localFn, facingSign) {
  const zBack = zFront - facingSign * 14;
  const zMin = Math.min(zFront, zBack);
  const zMax = Math.max(zFront, zBack);
  g.box(cx - 8, yBase, zMin, cx - 7, yBase + 16, zMax, mat.stoneInterior, 'ashlar');
  g.box(cx + 7, yBase, zMin, cx + 8, yBase + 16, zMax, mat.stoneInterior, 'ashlar');
  g.box(cx - 8, yBase, zFront, cx + 8, yBase + 16, zFront + facingSign, mat.trim, 'ashlar');
  // Clear entire dormer window opening cleanly so glass pane sits in pure empty air (0% occlusion!)
  const cz0 = Math.min(zFront - facingSign * 5, zFront + facingSign * 3);
  const cz1 = Math.max(zFront - facingSign * 5, zFront + facingSign * 3);
  g.clearBox(cx - 5, yBase + 3, cz0, cx + 5, yBase + 13, cz1);
  // Warm interior glow strictly recessed behind glass pane
  g.box(cx - 4, yBase + 4, zFront - facingSign * 4, cx + 4, yBase + 12, zFront - facingSign * 4, mat.winGlowAmber, 'emissive_lamp');
  // Exterior iron mullion bar strictly in front of glass pane
  g.box(cx, yBase + 3, zFront + facingSign * 2, cx, yBase + 13, zFront + facingSign * 2, mat.iron, 'forged_metal');
  for (let dx = -10; dx <= 10; dx += 1) {
    const ry = yBase + 16 + Math.max(0, 10 - Math.abs(dx));
    g.box(cx + dx, ry, zMin - 1, cx + dx, ry + 1, zMax + 2, mat.roofSlate, 'tile');
  }
  glassList.push({
    voxel: [cx, yBase + 8, zFront - facingSign * 1],
    size: [+(8 * VS).toFixed(4), +(8 * VS).toFixed(4)],
    rotation: [0, 0, 0],
    tint: 0x8ea8b8,
  });
}

function buildSideGableVent(g, face, plane, cz, yBase, mat) {
  const stamp = semanticWallFrame(g, face, plane, 'ashlar');
  for (let dy = 0; dy <= 16; dy += 1) {
    const span = dy <= 10 ? 5 : Math.max(1, 5 - Math.floor((dy - 10) * 0.8));
    stamp(cz - span, yBase + dy, -1, cz + span, yBase + dy, -1, mat.winGlowAmber, 'emissive_lamp');
    stamp(cz - span - 2, yBase + dy, 0, cz - span - 1, yBase + dy, 2, mat.trim, 'ashlar');
    stamp(cz + span + 1, yBase + dy, 0, cz + span + 2, yBase + dy, 2, mat.trim, 'ashlar');
  }
  stamp(cz - 6, yBase - 2, 0, cz + 6, yBase - 1, 3, mat.trim, 'ashlar');
  stamp(cz, yBase, 1, cz, yBase + 15, 1, mat.iron, 'forged_metal');
  stamp(cz - 5, yBase + 8, 1, cz + 5, yBase + 8, 1, mat.iron, 'forged_metal');
}

function buildIronGateChild(pivotWorld, mat, ctx, lodLevel) {
  const name = 'magistrate_ward_iron_gate';
  const gg = grid(26, 12, 4, VS);
  // Heavy horizontal forged-iron crossbars + bronze rivet bosses
  gg.box(1, 9, 1, 24, 10, 2, mat.iron, 'forged_metal');
  gg.box(1, 4, 1, 24, 5, 2, mat.iron, 'forged_metal');
  for (let gx = 2; gx <= 23; gx += 3) {
    gg.box(gx, 2, 1, gx + 1, 11, 2, mat.ironMid, 'forged_metal');
    gg.box(gx, 0, 1, gx, 2, 2, mat.iron, 'forged_metal');
    if (gx % 6 === 2) {
      gg.set(gx, 9, 2, mat.bronze, 'brass');
    }
  }
  ctx.inspectGrid?.(gg, name);
  const gh = finish(name, gg, { lodLevel });
  const childObj = gh.object3D;
  childObj.name = name;
  const [px, py, pz] = pivotWorld;
  childObj.position = _makeVec3(+px.toFixed(4), +py.toFixed(4), +pz.toFixed(4));
  childObj.quaternion = _makeQuat(0, 0, 0, 1);
  childObj.updateMatrix = () => {};
  return childObj;
}

function buildCivicBellChild(pivotWorld, mat, ctx, lodLevel) {
  const name = 'magistrate_ward_civic_bell';
  const bg = grid(12, 12, 12, VS);
  const c = 6;
  bg.box(c - 1, 9, c - 1, c + 1, 11, c + 1, mat.iron, 'forged_metal');
  bg.box(c - 2, 6, c - 2, c + 2, 8, c + 2, mat.bronze, 'brass');
  bg.box(c - 3, 2, c - 3, c + 3, 5, c + 3, mat.bronze, 'brass');
  bg.clearBox(c - 1, 2, c - 1, c + 1, 4, c + 1);
  bg.box(c, 1, c, c, 4, c, mat.iron, 'forged_metal');

  ctx.inspectGrid?.(bg, name);
  const bh = finish(name, bg, { lodLevel });
  const childObj = bh.object3D;
  childObj.name = name;
  const [px, py, pz] = pivotWorld;
  // Shift local Y so top yoke hangs directly from pivotWorld
  for (const buf of childObj.buffers || []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let k = 1; k < pos.length; k += 3) pos[k] -= 11 * VS;
  }
  childObj.position = _makeVec3(+px.toFixed(4), +py.toFixed(4), +pz.toFixed(4));
  childObj.quaternion = _makeQuat(0, 0, 0, 1);
  childObj.updateMatrix = () => {};
  return childObj;
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const g = grid(224, 196, 188, VS);

  // Rich orthogonal iron-banded northern bastion palette (0 matte_voxel, <= 335k LOD0)
  const mat = {
    plinth: isHighDetail ? paint('ashlar', 0x444952, { courseH: 6, blockW: 16, mortar: false, variance: 0.065 }) : 0x444952,
    stoneXY: isHighDetail ? paint('ashlar', 0x848990, { plane: 'xy', courseH: 7, blockW: 16, mortar: true, variance: 0.07 }) : 0x848990,
    stoneZY: isHighDetail ? paint('ashlar', 0x848990, { plane: 'zy', courseH: 7, blockW: 16, mortar: true, variance: 0.07 }) : 0x848990,
    stoneTurret: isHighDetail ? paint('ashlar', 0x7e848d, { courseH: 7, blockW: 16, mortar: false, variance: 0.065 }) : 0x7e848d,
    stoneInterior: 0x7c8086,
    stoneDark: isHighDetail ? paint('ashlar', 0x575d66, { courseH: 8, blockW: 18, mortar: false, variance: 0.06 }) : 0x575d66,
    trim: isHighDetail ? paint('ashlar', 0xc2beb4, { courseH: 8, blockW: 18, mortar: false, variance: 0.045 }) : 0xc2beb4,
    floorStone: isHighDetail ? paint('ashlar', 0x767a80, { plane: 'xz', blockW: 16, blockD: 16, mortar: false, variance: 0.04 }) : 0x767a80,
    floorWood: isHighDetail ? paint('timber', 0x6b4b32, { plankW: 10, plankLen: 36, variance: 0.04 }) : 0x6b4b32,
    timberDark: isHighDetail ? paint('timber', 0x3e2a1d, { plankW: 10, plankLen: 36, variance: 0.04 }) : 0x3e2a1d,
    roofSlate: isHighDetail ? paint('tile', 0x283645, { courseH: 8, blockW: 16, mortar: false, variance: 0.06 }) : 0x283645,
    iron: isHighDetail ? paint('metal', 0x24282f) : 0x24282f,
    ironMid: isHighDetail ? paint('metal', 0x3d4550) : 0x3d4550,
    bronze: isHighDetail ? paint('metal', 0xc99a40) : 0xc99a40,
    lampGlow: shadeColorHex(0xffd682, 1.0),
    winGlowAmber: shadeColorHex(0xe59b3c, 1.0),
    winGlowDeep: shadeColorHex(0x9e5e24, 1.0),
  };

  // 1. CHAMFERED DARK BASALT PLINTH GROUNDED FLUSH AT Y = 0
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 4, PLAN_D + 6, mat.plinth, 'stone');
  g.box(PLAN_A - 3, 4, PLAN_C - 3, PLAN_B + 3, FLOOR_1, PLAN_D + 3, mat.stoneDark, 'stone');
  // Front judicial portico & steps solid footing flush at Y = 0
  g.box(78, 0, PLAN_D, 146, 4, 177, mat.plinth, 'stone');
  g.box(82, 4, PLAN_D, 142, FLOOR_1, 172, mat.stoneDark, 'stone');
  g.box(102, 0, 22, 122, FLOOR_1, PLAN_C, mat.plinth, 'stone');

  // 2. MAIN 2-STORY FORTRESS SHELL WITH ORTHOGONAL GRANITE ASHLAR SKINS
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.stoneInterior, 'ashlar');
  g.box(PLAN_A, FLOOR_1, PLAN_D - 1, PLAN_B, PLATE, PLAN_D, mat.stoneXY, 'ashlar');
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_B, PLATE, PLAN_C + 1, mat.stoneXY, 'ashlar');
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_A + 1, PLATE, PLAN_D, mat.stoneZY, 'ashlar');
  g.box(PLAN_B - 1, FLOOR_1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.stoneZY, 'ashlar');

  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 3, PLAN_D - 4);

  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone, 'stone');
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood, 'timber');

  for (const cx of [80, 144]) {
    for (const cz of [64, 114]) {
      g.box(cx - 2, FLOOR_1 + 1, cz - 2, cx + 2, FLOOR_2 - 3, cz + 2, mat.stoneDark, 'stone');
      g.box(cx - 2, FLOOR_2 + 1, cz - 2, cx + 2, PLATE - 3, cz + 2, mat.stoneDark, 'stone');
    }
  }
  for (let bx = PLAN_A + 16; bx <= PLAN_B - 16; bx += 22) {
    g.box(bx - 1, FLOOR_2 - 3, PLAN_C + 4, bx + 1, FLOOR_2 - 2, PLAN_D - 4, mat.timberDark, 'timber');
    g.box(bx - 1, PLATE - 3, PLAN_C + 4, bx + 1, PLATE - 2, PLAN_D - 4, mat.timberDark, 'timber');
  }
  g.clearBox(46, FLOOR_2 - 2, 54, 62, FLOOR_2, 108);
  buildInteriorStair(g, 47, 60, 104, 58, FLOOR_1 + 1, FLOOR_2, mat);

  // 3. IRON-BANDED ASHLAR COURSES, BELT CORBELS & CRENELLATED IRONTHORN PARAPET
  const frontW = semanticWallFrame(g, 'front', PLAN_D, 'ashlar');
  const rearW = semanticWallFrame(g, 'rear', PLAN_C, 'ashlar');
  const leftW = semanticWallFrame(g, 'left', PLAN_A, 'ashlar');
  const rightW = semanticWallFrame(g, 'right', PLAN_B, 'ashlar');

  const bands = [
    [frontW, PLAN_A, PLAN_B],
    [rearW, PLAN_A, PLAN_B],
    [leftW, PLAN_C, PLAN_D],
    [rightW, PLAN_C, PLAN_D],
  ];
  for (const [w, u0, u1] of bands) {
    w(u0 - 1, FLOOR_1, 0, u1 + 1, FLOOR_1 + 4, 3, mat.trim, 'ashlar');
    w(u0, FLOOR_1 + 5, 0, u1, FLOOR_1 + 6, 2, mat.iron, 'forged_metal');
    // Iron-banded mid-story tie straps with bronze bolt bosses
    w(u0, 36, 0, u1, 37, 2, mat.iron, 'forged_metal');
    w(u0, 38, 0, u1, 39, 2, mat.trim, 'ashlar');
    w(u0 - 1, FLOOR_2 - 2, 0, u1 + 1, FLOOR_2 + 2, 4, mat.trim, 'ashlar');
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      w(u - 1, FLOOR_2 - 6, 1, u + 1, FLOOR_2 - 3, 3, mat.stoneDark, 'stone');
    }
    w(u0, 90, 0, u1, 91, 2, mat.iron, 'forged_metal');
    w(u0, 92, 0, u1, 93, 2, mat.trim, 'ashlar');
    // Machicolated eaves cornice + crenellated parapet battlements
    w(u0 - 1, PLATE - 4, 0, u1 + 1, PLATE + 1, 4, mat.trim, 'ashlar');
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      w(u - 1, PLATE - 8, 1, u + 1, PLATE - 5, 4, mat.stoneDark, 'stone');
    }
    for (let u = u0 + 2; u <= u1 - 6; u += 10) {
      w(u, PLATE + 2, 0, u + 5, PLATE + 9, 3, mat.stoneDark, 'stone');
      w(u + 2, PLATE + 10, 1, u + 3, PLATE + 13, 2, mat.iron, 'forged_metal');
    }
  }

  // 4. TWIN FRONT OCTAGONAL BASTION TURRETS (LEFT & RIGHT)
  buildOctagonalBastionTurret(g, PLAN_A, PLAN_D, mat);
  buildOctagonalBastionTurret(g, PLAN_B, PLAN_D, mat);

  // 5. FRONT FACADE: DEEP VAULTED JUDICIAL PORTICO, EDICT PLAQUE, BALUSTRADE & SCALES GABLE
  for (const x of [62, 88, 136, 162]) {
    steppedPier(frontW, { center: x, base: FLOOR_1, spring: FLOOR_2 - 4, half: 3, stone: mat.stoneXY, trim: mat.trim });
    frontW(x - 2, FLOOR_2 + 3, 0, x + 2, PLATE - 5, 3, mat.trim, 'ashlar');
  }
  // Projecting fortified judicial gatehouse portico (z = PLAN_D..158, x = 86..138)
  g.box(86, FLOOR_1, PLAN_D, 138, FLOOR_2 + 2, 158, mat.stoneXY, 'ashlar');
  g.clearBox(PLAN_MID - 12, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 12, FLOOR_1 + 37, 162);
  // Deep vaulted portico ceiling arch ribs & dressed stone threshold paving
  g.box(PLAN_MID - 12, FLOOR_1, PLAN_D - 4, PLAN_MID + 12, FLOOR_1, 160, mat.floorStone, 'stone');
  const porticoW = semanticWallFrame(g, 'front', 158, 'ashlar');
  steppedPier(porticoW, { center: 93, base: FLOOR_1, spring: FLOOR_1 + 30, half: 3, stone: mat.stoneDark, trim: mat.trim });
  steppedPier(porticoW, { center: 131, base: FLOOR_1, spring: FLOOR_1 + 30, half: 3, stone: mat.stoneDark, trim: mat.trim });
  archRing(porticoW, { center: PLAN_MID, spring: FLOOR_1 + 26, radius: 12, thickness: 4, depth: 5, stone: mat.trim, joint: mat.stoneDark, key: mat.bronze });

  // Sculpted portico frieze, projecting dentil cornice, bronze Magistrate Edict Plaque & balcony balustrade
  // (Eliminates the blank grey portico wall completely!)
  g.box(85, FLOOR_2 - 1, PLAN_D, 139, FLOOR_2 + 3, 160, mat.trim, 'ashlar');
  for (let px = 88; px <= 136; px += 6) {
    g.box(px, FLOOR_2 - 4, 158, px + 2, FLOOR_2 - 2, 160, mat.stoneDark, 'stone');
  }
  // Bronze Magistrate Edict Plaque & ironthorn seal frame centered directly above the portico arch
  g.box(PLAN_MID - 11, FLOOR_1 + 42, 158, PLAN_MID + 11, FLOOR_2 - 5, 160, mat.iron, 'forged_metal');
  g.box(PLAN_MID - 9, FLOOR_1 + 43, 159, PLAN_MID + 9, FLOOR_2 - 6, 161, mat.bronze, 'brass');
  g.box(PLAN_MID - 6, FLOOR_1 + 45, 161, PLAN_MID + 6, FLOOR_1 + 46, 161, mat.iron, 'forged_metal');
  // Crenellated stone portico balcony balustrade atop portico deck (y = FLOOR_2+4..FLOOR_2+10)
  for (let bx = 86; bx <= 136; bx += 8) {
    g.box(bx, FLOOR_2 + 4, 157, bx + 4, FLOOR_2 + 9, 159, mat.stoneDark, 'stone');
    g.box(bx + 1, FLOOR_2 + 10, 158, bx + 2, FLOOR_2 + 12, 158, mat.iron, 'forged_metal');
  }
  for (const sx of [86, 136]) {
    g.box(sx, FLOOR_2 + 4, PLAN_D + 2, sx + 2, FLOOR_2 + 8, 157, mat.stoneDark, 'stone');
  }

  // Monumental descending judicial entrance steps from FLOOR_1 (y=8) flush down to street grade (y=0)
  for (let s = 0; s < 4; s += 1) {
    g.box(94 - s * 2, 0, 159 + s * 4, 130 + s * 2, FLOOR_1 - s * 2, 163 + s * 4, s === 0 ? mat.trim : mat.plinth, s === 0 ? 'ashlar' : 'stone');
  }
  // Flanking stone step cheek plinths
  g.box(88, 0, 158, 92, FLOOR_1 + 4, 170, mat.stoneDark, 'stone');
  g.box(132, 0, 158, 136, FLOOR_1 + 4, 170, mat.stoneDark, 'stone');

  // Front Scales-of-Justice Wrought-Iron Gable Pediment (x = 94..130, y = 117..150)
  for (let dx = -18; dx <= 18; dx += 1) {
    const gh = PLATE + 2 + Math.max(0, 30 - Math.round(Math.abs(dx) * 1.55));
    g.box(PLAN_MID + dx, PLATE + 1, PLAN_D - 1, PLAN_MID + dx, gh, PLAN_D + 3, mat.stoneXY, 'ashlar');
    g.box(PLAN_MID + dx, gh, PLAN_D, PLAN_MID + dx, gh + 2, PLAN_D + 4, mat.trim, 'ashlar');
  }
  g.box(PLAN_MID - 1, PLATE + 6, PLAN_D + 4, PLAN_MID + 1, PLATE + 26, PLAN_D + 5, mat.iron, 'forged_metal');
  g.box(PLAN_MID - 11, PLATE + 22, PLAN_D + 4, PLAN_MID + 11, PLATE + 23, PLAN_D + 5, mat.bronze, 'brass');
  for (const sx of [-9, 9]) {
    g.box(PLAN_MID + sx, PLATE + 14, PLAN_D + 4, PLAN_MID + sx, PLATE + 21, PLAN_D + 5, mat.iron, 'forged_metal');
    g.box(PLAN_MID + sx - 3, PLATE + 12, PLAN_D + 4, PLAN_MID + sx + 3, PLATE + 14, PLAN_D + 6, mat.bronze, 'brass');
  }

  // Wrought-iron banner crossbars flush onto the 4 front stepped piers & 2 side piers
  for (const bx of [62, 88, 136, 162]) {
    g.box(bx - 4, PLATE - 6, PLAN_D + 3, bx + 4, PLATE - 5, PLAN_D + 7, mat.iron, 'forged_metal');
  }
  g.box(PLAN_A - 6, PLATE - 4, 72, PLAN_A, PLATE - 3, 80, mat.iron, 'forged_metal');
  g.box(PLAN_B, PLATE - 4, 72, PLAN_B + 6, PLATE - 3, 80, mat.iron, 'forged_metal');

  // Bracketed forged-iron sconces flanking portico & walls
  addLantern(g, 'front', 158, 96, 30, mat);
  addLantern(g, 'front', 158, 128, 30, mat);
  addLantern(g, 'front', PLAN_D, 75, 38, mat);
  addLantern(g, 'front', PLAN_D, 149, 38, mat);

  // 6. REAR FACADE: PRISONER ESCORT GATE, BARTIZAN, TRUE HOLLOW CHIMNEY FLUE & DOWNSPOUTS
  for (const x of [48, 86, 138, 178]) {
    steppedPier(rearW, { center: x, base: FLOOR_1, spring: FLOOR_2 - 4, half: 3, stone: mat.stoneXY, trim: mat.trim });
    rearW(x - 2, FLOOR_2 + 3, 0, x + 2, PLATE - 5, 3, mat.trim, 'ashlar');
  }
  g.clearBox(149, FLOOR_1 + 1, PLAN_C - 5, 167, FLOOR_1 + 30, PLAN_C + 5);
  archRing(rearW, { center: 158, spring: FLOOR_1 + 21, radius: 9, thickness: 3, depth: 5, stone: mat.stoneXY, joint: mat.stoneDark, key: mat.trim });
  g.box(144, 0, PLAN_C - 6, 147, FLOOR_1 + 11, PLAN_C - 3, mat.stoneDark, 'stone');
  g.box(169, 0, PLAN_C - 6, 172, FLOOR_1 + 11, PLAN_C - 3, mat.stoneDark, 'stone');

  // Cantilevered Guard Watch Bartizan on Story 2 Rear-West
  for (let k = 0; k < 8; k += 1) {
    g.box(56 + Math.floor(k * 0.5), FLOOR_2 - 12 + k, PLAN_C - 2 - k * 2, 78 - Math.floor(k * 0.5), FLOOR_2 - 11 + k, PLAN_C, mat.trim, 'ashlar');
  }
  g.box(54, FLOOR_2 - 4, 18, 80, PLATE + 8, PLAN_C + 1, mat.stoneXY, 'ashlar');
  g.clearBox(58, FLOOR_2, 22, 76, PLATE + 4, PLAN_C + 4);
  g.box(53, PLATE + 6, 17, 81, PLATE + 9, PLAN_C + 1, mat.trim, 'ashlar');
  for (let dy = 0; dy <= 14; dy += 1) {
    const r = Math.max(0, 14 - dy);
    g.box(67 - r, PLATE + 10 + dy, 17 + Math.floor(dy * 0.6), 67 + r, PLATE + 10 + dy, PLAN_C + 1, mat.roofSlate, 'tile');
  }

  // Rear Stone Hearth & Chimney Stack with TRUE HOLLOW FLUE
  g.box(103, FLOOR_1, 23, 121, 178, PLAN_C + 1, mat.stoneDark, 'stone');
  g.box(101, 174, 21, 123, 176, PLAN_C + 2, mat.trim, 'ashlar');
  g.box(102, 177, 22, 122, 180, PLAN_C + 1, mat.stoneXY, 'ashlar');
  g.clearBox(107, FLOOR_1 + 2, 26, 117, FLOOR_1 + 20, PLAN_C + 5);
  g.clearBox(109, FLOOR_1 + 16, 27, 115, 182, 31);

  for (const dx of [PLAN_A + 3, PLAN_B - 3]) {
    g.box(dx - 1, FLOOR_1 + 2, PLAN_C - 3, dx + 1, PLATE - 2, PLAN_C - 1, mat.iron, 'forged_metal');
    g.box(dx - 2, PLATE - 3, PLAN_C - 4, dx + 2, PLATE, PLAN_C - 1, mat.iron, 'forged_metal');
    g.box(dx - 2, 0, PLAN_C - 5, dx + 2, FLOOR_1 + 2, PLAN_C - 1, mat.trim, 'ashlar');
  }
  addLantern(g, 'rear', PLAN_C, 144, 34, mat);
  addLantern(g, 'rear', PLAN_C, 172, 34, mat);

  // 7. LEFT & RIGHT FACADES: STEPPED PILASTERS & BARRED ARCH WINDOWS
  for (const bz of [48, 76, 104, 124]) {
    steppedPier(leftW, { center: bz, base: FLOOR_1, spring: FLOOR_2 - 4, half: 3, stone: mat.stoneZY, trim: mat.trim });
    leftW(bz - 2, FLOOR_2 + 3, 0, bz + 2, PLATE - 5, 3, mat.trim, 'ashlar');
    steppedPier(rightW, { center: bz, base: FLOOR_1, spring: FLOOR_2 - 4, half: 3, stone: mat.stoneZY, trim: mat.trim });
    rightW(bz - 2, FLOOR_2 + 3, 0, bz + 2, PLATE - 5, 3, mat.trim, 'ashlar');
  }
  addLantern(g, 'left', PLAN_A, 62, 38, mat);
  addLantern(g, 'left', PLAN_A, 114, 38, mat);
  addLantern(g, 'right', PLAN_B, 62, 38, mat);
  addLantern(g, 'right', PLAN_B, 114, 38, mat);

  // 8. MAIN PITCHED SLATE ROOF, SIDE GABLE VENTS, IRON CRESTING & CIVIC BELFRY CUPOLA
  const RIDGE_Z = Math.round((PLAN_C + PLAN_D) / 2); // 89
  semanticLockRoof(g, {
    x0: PLAN_A + 2,
    x1: PLAN_B - 2,
    z0: PLAN_C + 2,
    z1: PLAN_D - 2,
    plate: PLATE + 2,
    rise: 46,
    hip: false,
    kick: 2,
    sag: 0,
    cover: mat.roofSlate,
    wall: mat.stoneZY,
    over: 5,
  }, 'tile', 'ashlar');

  // Dress left & right upper side gables with arched attic louver windows (eliminates blank grey triangles!)
  if (isHighDetail) {
    buildSideGableVent(g, 'left', PLAN_A + 2, RIDGE_Z, PLATE + 14, mat);
    buildSideGableVent(g, 'right', PLAN_B - 2, RIDGE_Z, PLATE + 14, mat);
  }

  const ridgeTopY = PLATE + 48; // 164
  g.box(PLAN_A, ridgeTopY, RIDGE_Z - 1, PLAN_B, ridgeTopY + 3, RIDGE_Z + 1, mat.iron, 'forged_metal');
  for (let fx = PLAN_A + 10; fx <= PLAN_B - 10; fx += 18) {
    if (Math.abs(fx - PLAN_MID) < 12) continue;
    g.box(fx, ridgeTopY + 3, RIDGE_Z, fx, ridgeTopY + 9, RIDGE_Z, mat.iron, 'forged_metal');
  }

  // Central Stone-and-Iron Civic Watch Belfry Cupola astride ridge (housing kinetic bronze bell)
  const bellBaseY = ridgeTopY - 2; // 162
  g.box(PLAN_MID - 9, bellBaseY, RIDGE_Z - 9, PLAN_MID + 9, bellBaseY + 3, RIDGE_Z + 9, mat.trim, 'ashlar');
  for (const [cx0, cz0] of [
    [PLAN_MID - 8, RIDGE_Z - 8], [PLAN_MID + 6, RIDGE_Z - 8],
    [PLAN_MID - 8, RIDGE_Z + 6], [PLAN_MID + 6, RIDGE_Z + 6],
  ]) {
    g.box(cx0, bellBaseY + 3, cz0, cx0 + 2, bellBaseY + 16, cz0 + 2, mat.plinth, 'stone');
  }
  const bellPivotY = bellBaseY + 15; // 177
  g.box(PLAN_MID - 8, bellPivotY, RIDGE_Z - 1, PLAN_MID + 8, bellPivotY + 1, RIDGE_Z + 1, mat.iron, 'forged_metal');
  for (let cy = 0; cy <= 6; cy += 1) {
    const r = 9 - cy;
    g.box(PLAN_MID - r, bellBaseY + 16 + cy, RIDGE_Z - r, PLAN_MID + r, bellBaseY + 17 + cy, RIDGE_Z + r, mat.roofSlate, 'tile');
  }
  g.box(PLAN_MID, bellBaseY + 23, RIDGE_Z, PLAN_MID, bellBaseY + 25, RIDGE_Z, mat.bronze, 'brass');
  g.clearBox(109, FLOOR_1 + 16, 27, 115, 182, 31);

  // 9. CARVE ALL 20 UNOCCLUDED GLASS WINDOWS + DORMERS FIRST, THEN MEASURE EXACT FINAL OCCUPIED CENTER
  const rawGlassSpecs = [];
  const noopLocal = () => [0, 0, 0];

  for (const wx of [75, 149]) {
    carveBarredArchWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 12, 5, 22, mat, rawGlassSpecs, noopLocal);
    carveBarredArchWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 10, 5, 24, mat, rawGlassSpecs, noopLocal);
  }
  carveBarredArchWindow(g, 'front', PLAN_D, PLAN_MID, FLOOR_2 + 10, 6, 24, mat, rawGlassSpecs, noopLocal);

  carveBarredArchWindow(g, 'rear', PLAN_C, 67, FLOOR_1 + 12, 5, 22, mat, rawGlassSpecs, noopLocal);
  carveBarredArchWindow(g, 'rear', 18, 67, FLOOR_2 + 12, 5, 20, mat, rawGlassSpecs, noopLocal);
  carveBarredArchWindow(g, 'rear', PLAN_C, 158, FLOOR_2 + 10, 5, 24, mat, rawGlassSpecs, noopLocal);

  for (const wz of [62, 90]) {
    carveBarredArchWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 12, 5, 22, mat, rawGlassSpecs, noopLocal);
    carveBarredArchWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 10, 5, 24, mat, rawGlassSpecs, noopLocal);
    carveBarredArchWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 12, 5, 22, mat, rawGlassSpecs, noopLocal);
    carveBarredArchWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 10, 5, 24, mat, rawGlassSpecs, noopLocal);
  }

  addDormer(g, 74, PLAN_D - 8, PLATE + 8, mat, rawGlassSpecs, noopLocal, 1);
  addDormer(g, 150, PLAN_D - 8, PLATE + 8, mat, rawGlassSpecs, noopLocal, 1);
  addDormer(g, 74, PLAN_C + 8, PLATE + 8, mat, rawGlassSpecs, noopLocal, -1);
  addDormer(g, 150, PLAN_C + 8, PLATE + 8, mat, rawGlassSpecs, noopLocal, -1);

  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    +(((gx + 0.5) - occ.cx) * VS).toFixed(4),
    +((gy + 0.5) * VS).toFixed(4),
    +(((gz + 0.5) - occ.cz) * VS).toFixed(4),
  ];

  const glassPanes = rawGlassSpecs.map((s) => ({
    position: local(s.voxel[0], s.voxel[1], s.voxel[2]),
    size: s.size,
    rotation: s.rotation,
    tint: s.tint,
  }));
  const clothParts = [];

  // 6 Balanced Heraldic Banners hung flush from pier iron crossbars (top pin at y = PLATE - 6)
  for (const bx of [62, 88, 136, 162]) {
    const hM = 1.9;
    clothParts.push({
      position: [local(bx, PLATE - 6, PLAN_D + 6)[0], +((PLATE - 6) * VS - hM * 0.5).toFixed(4), local(bx, PLATE - 6, PLAN_D + 6)[2]],
      rotation: [0, 0, 0],
      size: [0.65, hM],
      tint: bx === 88 || bx === 136 ? 0x2a3b52 : 0x7d2624,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  for (const [bx, rotY] of [[PLAN_A - 4, Math.PI * 0.5], [PLAN_B + 4, Math.PI * 0.5]]) {
    const hM = 1.7;
    clothParts.push({
      position: [local(bx, PLATE - 4, 76)[0], +((PLATE - 4) * VS - hM * 0.5).toFixed(4), local(bx, PLATE - 4, 76)[2]],
      rotation: [0, +rotY.toFixed(6), 0],
      size: [0.6, hM],
      tint: 0x2a3b52,
      pin: 'top',
      amplitude: 0.06,
    });
  }

  // 10. FINALIZE HANDLE + REAL SEPARABLE KINETIC SUBMESHES (PORTCULLIS GATE & CIVIC BELL)
  const gatePivot = Object.freeze(local(PLAN_MID, FLOOR_1 + 37, 155));
  const bellPivot = Object.freeze(local(PLAN_MID, bellPivotY, RIDGE_Z));

  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      node: 'magistrate_ward_iron_gate',
      mode: 'actuator',
      travel: 'slide',
      axis: Object.freeze([0, 1, 0]),
      pivot: gatePivot,
      amplitude: 1.8,
      speed: 0.35,
    }),
    Object.freeze({
      node: 'magistrate_ward_civic_bell',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: bellPivot,
      amplitude: 0.42,
      speed: 0.65,
    }),
  ]);

  const foundationMeta = Object.freeze({
    gradeVoxels: 0,
    depthMeters: 0,
    minY: 0,
    slopeSkirt: false,
    solidFootings: true,
    bastionTurretFootings: true,
  });

  const shellSpec = Object.freeze({
    id,
    category: 'building',
    stories: 2,
    voxelSizeMeters: VS,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  });

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    craftTier: MASTER,
    interiorMode: 'procedural',
    spec,
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    frontageSpec,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
    groundOffsetY: 0,
  });

  const gateChild = buildIronGateChild(gatePivot, mat, ctx, lodLevel);
  const bellChild = buildCivicBellChild(bellPivot, mat, ctx, lodLevel);
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(gateChild, bellChild);
  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = (name) => handle.object3D.children.find((ch) => ch?.name === name) ?? null;
  }

  handle.groundOffsetY = 0;
  handle.frontageSpec = frontageSpec;
  handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  return handle;
}

export const interactionSockets = Object.freeze([
  {"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.975},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":3.1416}},
  {"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.1194,"y":0.9,"z":0.085},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1194,"y":0.9,"z":-0.615},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1194,"y":0.9,"z":0.085},"yaw":6.2832}},
  {"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3059,"y":0,"z":-0.2225},"yaw":3.1416},"contactLocal":{"position":{"x":1.3059,"y":0,"z":-0.9225},"yaw":3.1416},"exitLocal":{"position":{"x":1.3059,"y":0,"z":-0.2225},"yaw":6.2832}},
  {"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.975]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-1.1194, 0.9, -0.615]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.3059, 0, -0.9225]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'magistrate_ward_iron_gate',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 2.8125, 3.4375]),
    amplitude: 1.8,
    speed: 0.35,
  }),
  Object.freeze({
    node: 'magistrate_ward_civic_bell',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 11.0625, -0.6875]),
    amplitude: 0.42,
    speed: 0.65,
  }),
]);

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.2376,12.55,11.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6468,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.2686,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.6468,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2686,"z":0,"hx":2.4577,"hz":3.895,"floorY":0,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.4977,"z":0,"hx":2.2286,"hz":3.895,"floorY":0,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.2686,"z":0,"hx":2.4577,"hz":3.895,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.4977,"z":0,"hx":2.2286,"hz":3.895,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.0398,0,0],[1.3834,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.0398,3.5,0],[1.3834,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2686,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.4977,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.2686,3.5,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.4977,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.6468,"z":0,"hx":2.0795,"hz":3.895,"floorY":0,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1196,"z":0,"hx":2.6068,"hz":3.895,"floorY":0,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.6468,"z":0,"hx":2.0795,"hz":3.895,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.1196,"z":0,"hx":2.6068,"hz":3.895,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.607,0,0],[0.8162,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.607,3.5,0],[0.8162,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.6468,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1196,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.6468,3.5,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.1196,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const buildId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(buildId, ctx);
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
    handle.fluidContainers = fluidContainers;
    if (handle.object3D) {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
  }
  return handle;
}
export const buildVisual = build;
