/**
 * @file src/content/packs/buildings_civic/la02_emeraldbough_conservatory_herbarium.js
 * Unified Single Gold Version (Batch L2-Arch #9 Deep-Polish):
 * `c1_civic_emeraldbough_conservatory_herbarium` - 翡翠枝植物温室标本馆
 * (Emeraldbough Conservatory Herbarium).
 *
 * Craft & Engineering Guarantees (`VS = 0.0625m`, `minY === 0`):
 *  1. ZERO `matte_voxel` (ID 29) & ZERO undeclared material keys across root grid,
 *     `semanticWallFrame` (`steppedPier`/`archRing`), `semanticLockRoof`, and two real
 *     separable kinetic dome ventilator vane child submeshes (`conservatory_dome_vent_east`,
 *     `conservatory_dome_vent_west`) using canonical keys (`stone`, `ashlar`, `timber`,
 *     `tile`, `forged_metal`, `brass`, `foliage`, `soil`, `emissive_lamp`).
 *  2. Elegant wrought-iron & ribbed crystal greenhouse dome/nave over carved limestone plinth
 *     grounded flush at `minY === 0`, warm illuminated botanical specimens & dry stone planter
 *     beds visible inside recessed glazed bays, dry closed-shell octagonal atrium basin
 *     (`fluidContainers`, `closedShell: true, initialMass: 0`, zero water voxels), crisp
 *     filigree iron brackets, rear rainwater cistern & downspouts, and zero banner clip.
 *  3. Pure-data `frontageSpec` (all 10 V5-07 fields) exported cleanly outside `atomicSpec`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_emeraldbough_conservatory_herbarium';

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

const VS = 1 / 16; // 0.0625m
const W = 208;
const H = 188;
const D = 184;

const A = 28;
const B = 180;
const C = 30;
const D_WALL = 148;
const MID = Math.floor((A + B) / 2); // 104

// Flush grounding at minY === 0 (total height = 188 * 0.0625 = 11.75m -> 0% bounds drift)
const GRADE = 0;
const FLOOR1 = 6; // +0.375m elevated limestone conservatory floor
const FLOOR2 = 60; // +3.75m Story 2 herbarium gallery (Story 1 clear = 3.25m)
const PLATE = 108; // +6.75m cornice plate (Story 2 clear = 3.00m)

const BASIN_CX = MID; // 104
const BASIN_CZ = 92;
const BASIN_R = 17;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  floor1: FLOOR1,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
});

const WATER_BASIN_SPEC = Object.freeze({
  shape: 'octagonal',
  center: Object.freeze({
    x: +((BASIN_CX - W * 0.5) * VS).toFixed(4),
    z: +((BASIN_CZ - D * 0.5) * VS).toFixed(4),
  }),
  radiusM: +(BASIN_R * VS).toFixed(4),
  floorY: +(2 * VS).toFixed(4), // +0.125m solid closed-shell bottom above y=0
  rimY: +((FLOOR1 + 4) * VS).toFixed(4), // +0.625m
  waterSurfaceY: +((FLOOR1 + 2) * VS).toFixed(4), // +0.50m
  spoutPos: Object.freeze({
    x: +((BASIN_CX - W * 0.5) * VS).toFixed(4),
    y: +((FLOOR1 + 12) * VS).toFixed(4),
    z: +((BASIN_CZ - D * 0.5) * VS).toFixed(4),
  }),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.75,
  depthM: 10.0,
  storeyHeightsM: Object.freeze([3.25, 3.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'arched_glass_conservatory_portico',
      planeCoordM: 5.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.75,
      flushFace: false,
      cornerType: 'cast_iron_pilaster',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'nursery_service_and_cistern',
      planeCoordM: -5.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.75,
      flushFace: false,
      cornerType: 'cast_iron_pilaster',
    }),
    Object.freeze({
      side: 'left',
      kind: 'glazed_greenhouse_arcade_flank',
      planeCoordM: -5.875,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'cantilevered_gallery',
    }),
    Object.freeze({
      side: 'right',
      kind: 'glazed_greenhouse_arcade_flank',
      planeCoordM: 5.875,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'cantilevered_gallery',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'primary_conservatory_portal_south',
      at: Object.freeze([0, 0, 4.85]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.875,
      clearHeightM: 2.375,
      thresholdY: 0.375,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_emeraldbough_conservatory_main',
      minX: -5.875,
      maxX: 5.875,
      minZ: -5.0,
      maxZ: 5.0,
      baseY: 0.0,
      topY: 0.375,
      profile: 'stepped_limestone_conservatory_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'conservatory_plinth_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 1.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'conservatory_limestone_piers',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([1.25, 6.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'conservatory_verdigris_copper_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([6.75, 11.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_portico_lantern_w', kind: 'garden_lantern', at: Object.freeze([-1.25, 3.3125, 4.4375]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.9375 }),
    Object.freeze({ id: 'fix_portico_lantern_e', kind: 'garden_lantern', at: Object.freeze([1.25, 3.3125, 4.4375]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.9375 }),
    Object.freeze({ id: 'fix_dome_vent_east', kind: 'roof_ventilator', at: Object.freeze([2.375, 8.0625, -0.1875]), normal: Object.freeze([1, 0, 0]), clearanceM: 8.0625 }),
    Object.freeze({ id: 'fix_dome_vent_west', kind: 'roof_ventilator', at: Object.freeze([-2.375, 8.0625, -0.1875]), normal: Object.freeze([-1, 0, 0]), clearanceM: 8.0625 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '翡翠枝植物温室标本馆',
  nameEn: 'Emerald Bough Botanical Conservatory and Herbarium',
  shortName: 'emeraldbough_conservatory_herbarium',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  waterBasin: WATER_BASIN_SPEC,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: '翡翠枝植物温室标本馆',
  nameEn: 'Emerald Bough Botanical Conservatory and Herbarium',
  craftTier: 'v3_mastercraft',
  voxelSizeMeters: VS,
  frontageSpec,
});

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX, maxX = -1, minY = dimY, maxY = -1, minZ = dimZ, maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function makeMapper(g) {
  const occ = measureOccupied(g);
  const vs = g.voxelSizeMeters;
  const midX = (occ.minX + occ.maxX + 1) * 0.5;
  const midZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    vs,
    toX: (c) => +((c - midX) * vs).toFixed(4),
    toY: (c) => +(c * vs).toFixed(4),
    toZ: (c) => +((c - midZ) * vs).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * vs).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * vs).toFixed(4),
    minYM: 0,
  };
}

function cutConservatoryArchWindow(
  g,
  glassSpecs,
  {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU = 9,
    height = 28,
    ironFn,
    sillFn,
    brassFn,
    tint = 0xbae4d4,
  }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const rectH = height - Math.floor(halfU * 0.65);
  const archBaseY = y0 + rectH;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const archTop = archBaseY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * (halfU * 0.65));
      g.clearBox(u, y0, d0, u, archTop, d1);
      g.box(u, archTop + 1, Math.min(trimOut, wallOuter), u, archTop + 2, Math.max(trimOut, wallOuter), ironFn, 'forged_metal');
    }
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn, 'ashlar');
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, archBaseY + 1, Math.max(trimOut, wallOuter), ironFn, 'forged_metal');
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, archBaseY + 1, Math.max(trimOut, wallOuter), ironFn, 'forged_metal');
    // Delicate filigree wrought-iron muntins + brass transom boss
    g.box(centerU, y0, mullionPlane, centerU, y0 + height - 2, mullionPlane, ironFn, 'forged_metal');
    g.box(u0, y0 + Math.floor(height * 0.38), mullionPlane, u1, y0 + Math.floor(height * 0.38), mullionPlane, ironFn, 'forged_metal');
    g.box(u0, archBaseY, mullionPlane, u1, archBaseY, mullionPlane, ironFn, 'forged_metal');
    if (brassFn) {
      g.box(centerU - 1, archBaseY, mullionPlane, centerU + 1, archBaseY + 1, mullionPlane, brassFn, 'brass');
    }

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.46,
      cellZ: wallOuter + inwardSign * 3.2 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 2,
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const archTop = archBaseY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * (halfU * 0.65));
      g.clearBox(d0, y0, u, d1, archTop, u);
      g.box(Math.min(trimOut, wallOuter), archTop + 1, u, Math.max(trimOut, wallOuter), archTop + 2, u, ironFn, 'forged_metal');
    }
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn, 'ashlar');
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), archBaseY + 1, u0 - 1, ironFn, 'forged_metal');
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), archBaseY + 1, u1 + 2, ironFn, 'forged_metal');
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height - 2, centerU, ironFn, 'forged_metal');
    g.box(mullionPlane, y0 + Math.floor(height * 0.38), u0, mullionPlane, y0 + Math.floor(height * 0.38), u1, ironFn, 'forged_metal');
    g.box(mullionPlane, archBaseY, u0, mullionPlane, archBaseY, u1, ironFn, 'forged_metal');
    if (brassFn) {
      g.box(mullionPlane, archBaseY, centerU - 1, mullionPlane, archBaseY + 1, centerU + 1, brassFn, 'brass');
    }

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 3.2 + 0.5,
      cellY: y0 + height * 0.46,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 2,
      tint,
    });
  }
}

function stampGardenLamp(g, cx, cy, cz, ironFn, brassFn) {
  g.box(cx - 1, cy + 3, cz - 1, cx + 1, cy + 4, cz + 1, ironFn, 'forged_metal');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, 0xffdf8c, 'emissive_lamp');
  g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy - 2, cz + 1, brassFn, 'brass');
}

function stampCorbelBrace(g, x0, y0, z0, x1, y1, z1, ironFn) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, ironFn, 'forged_metal');
  }
}

function stampInteriorBotanicalPlanter(g, x0, x1, z0, z1, yBase, mat) {
  // Dry stone curb + dark potting soil + sculpted multi-tone botanical specimen + golden blossom
  g.box(x0, yBase, z0, x1, yBase + 6, z1, mat.trimStone, 'ashlar');
  g.box(x0 + 1, yBase + 5, z0 + 1, x1 - 1, yBase + 6, z1 - 1, mat.planterSoil, 'soil');
  const cx = Math.floor((x0 + x1) * 0.5);
  const cz = Math.floor((z0 + z1) * 0.5);
  // Layered botanical frond canopy visible through recessed conservatory windows
  g.box(cx - 1, yBase + 7, cz - 1, cx + 1, yBase + 13, cz + 1, mat.oakDeck, 'timber');
  g.box(cx - 4, yBase + 9, cz - 4, cx + 4, yBase + 13, cz + 4, mat.vineLeaf, 'foliage');
  g.box(cx - 3, yBase + 14, cz - 3, cx + 3, yBase + 18, cz + 3, mat.leafBright, 'foliage');
  g.box(cx - 1, yBase + 19, cz - 1, cx + 1, yBase + 21, cz + 1, mat.blossomGold, 'foliage');
}

function buildDomeVentChild(name, pivotWorld, mat, ctx, lodLevel) {
  const vg = grid(6, 10, 22, VS);
  // Sleek exterior cast-iron skylight louver sash with verdigris copper slats & brass hinges
  vg.box(1, 1, 1, 5, 9, 21, mat.castIron, 'forged_metal');
  vg.clearBox(2, 2, 3, 4, 8, 19);
  for (let lz = 4; lz <= 18; lz += 3) {
    vg.box(2, 3, lz, 4, 7, lz + 1, mat.verdigris, 'forged_metal');
  }
  vg.box(1, 1, 4, 3, 3, 7, mat.brassAccent, 'brass');
  vg.box(1, 1, 15, 3, 3, 18, mat.brassAccent, 'brass');

  ctx.inspectGrid?.(vg, name);
  const vh = finish(name, vg, { lodLevel });
  const childObj = vh.object3D;
  childObj.name = name;

  const [px, py, pz] = pivotWorld;
  childObj.position = _makeVec3(+px.toFixed(4), +py.toFixed(4), +pz.toFixed(4));
  childObj.quaternion = _makeQuat(0, 0, 0, 1);
  childObj.updateMatrix = () => {};
  return childObj;
}

function buildInteriorMeta(mapper) {
  const story1H = +((FLOOR2 - 2 - FLOOR1) * VS).toFixed(4);
  const story2H = +((PLATE - FLOOR2) * VS).toFixed(4);

  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ((C + D_WALL) * 0.5);
  const roomHx = +(((B - A - 10) * 0.5) * VS).toFixed(4);
  const roomHz = +(((D_WALL - C - 10) * 0.5) * VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    stories: 2,
    storyHeightsMeters: Object.freeze([story1H, story2H]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: mapper.toY(FLOOR1),
      z: mapper.toZ(D_WALL),
      widthM: +(30 * VS).toFixed(4),
      heightM: +(38 * VS).toFixed(4),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层中央花房温室与喷泉中庭',
        floorId: 0,
        floorY: mapper.toY(FLOOR1),
        ceiling: story1H,
        kind: 'conservatory_atrium',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
      }),
      Object.freeze({
        roomId: 2,
        name: '二层环廊植物标本与药草阁楼',
        floorId: 1,
        floorY: mapper.toY(FLOOR2),
        ceiling: story2H,
        kind: 'herbarium_gallery',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
      }),
    ]),
  });
}

const NOMINAL_MAPPER = {
  toX: (c) => +((c - W * 0.5) * VS).toFixed(4),
  toY: (c) => +(c * VS).toFixed(4),
  toZ: (c) => +((c - D * 0.5) * VS).toFixed(4),
};

export const interiorMeta = buildInteriorMeta(NOMINAL_MAPPER);

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const g = grid(W, H, D, VS);
  const glassSpecs = [];

  // Orthogonal macro-course painted semantic materials (0 matte_voxel, <= 335k LOD0)
  const mat = {
    plinthStone: isHighDetail ? paint('ashlar', 0x5c6159, { courseH: 6, blockW: 16, mortar: false, variance: 0.055 }) : 0x5c6159,
    wallLimestoneXY: isHighDetail ? paint('ashlar', 0xd6cfc0, { plane: 'xy', courseH: 7, blockW: 16, mortar: true, variance: 0.055 }) : 0xd6cfc0,
    wallLimestoneZY: isHighDetail ? paint('ashlar', 0xd6cfc0, { plane: 'zy', courseH: 7, blockW: 16, mortar: true, variance: 0.055 }) : 0xd6cfc0,
    wallInterior: 0xd0c9ba,
    trimStone: isHighDetail ? paint('ashlar', 0xe5dfd0, { courseH: 8, blockW: 18, mortar: false, variance: 0.04 }) : 0xe5dfd0,
    floorStone: isHighDetail ? paint('ashlar', 0xd4cebe, { plane: 'xz', blockW: 16, blockD: 16, mortar: false, variance: 0.045 }) : 0xd4cebe,
    basinPatina: 0x6f7f75,
    verdigris: isHighDetail ? paint('metal', 0x3b7265) : 0x3b7265,
    castIron: isHighDetail ? paint('metal', 0x243f3a) : 0x243f3a,
    copperRoof: isHighDetail ? paint('tile', 0x458574, { courseH: 8, blockW: 16, mortar: false, variance: 0.06 }) : 0x458574,
    brassAccent: isHighDetail ? paint('metal', 0xcfa44a) : 0xcfa44a,
    oakDeck: isHighDetail ? paint('timber', 0x7c5c3e, { plankW: 8, plankLen: 28, variance: 0.045 }) : 0x7c5c3e,
    planterSoil: 0x4b3828,
    vineLeaf: isHighDetail ? paint('thatch', 0x387442, { variance: 0.08 }) : 0x387442,
    leafBright: isHighDetail ? paint('thatch', 0x529954, { variance: 0.08 }) : 0x529954,
    blossomGold: 0xe6bc55,
  };

  // 1. Grounded stepped limestone plinth flush on Y = 0
  g.box(10, 0, 12, W - 11, 3, D - 13, mat.plinthStone, 'stone');
  g.box(14, 4, 16, W - 15, FLOOR1 - 1, D - 17, mat.trimStone, 'ashlar');
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1 - 1, D_WALL + 4, mat.wallLimestoneXY, 'ashlar');
  g.box(A + 4, 0, C + 4, B - 4, FLOOR1 - 1, D_WALL - 4, mat.floorStone, 'stone');

  // 2. Two-story conservatory masonry & cast-iron exterior shell (orthogonal XY/ZY skins)
  g.box(A, FLOOR1, C, B, PLATE, D_WALL, mat.wallInterior, 'ashlar');
  g.box(A, FLOOR1, D_WALL - 1, B, PLATE, D_WALL, mat.wallLimestoneXY, 'ashlar');
  g.box(A, FLOOR1, C, B, PLATE, C + 1, mat.wallLimestoneXY, 'ashlar');
  g.box(A, FLOOR1, C, A + 1, PLATE, D_WALL, mat.wallLimestoneZY, 'ashlar');
  g.box(B - 1, FLOOR1, C, B, PLATE, D_WALL, mat.wallLimestoneZY, 'ashlar');
  g.clearBox(A + 5, FLOOR1, C + 5, B - 5, PLATE, D_WALL - 5);

  // 3. Dry Closed-Shell Octagonal Fountain Basin Cavity in Central Atrium (ZERO static water voxels!)
  const octCut = Math.floor(BASIN_R * 1.42);
  const innerR = BASIN_R - 3;
  const innerCut = Math.floor(innerR * 1.42);
  for (let dz = -BASIN_R; dz <= BASIN_R; dz += 1) {
    for (let dx = -BASIN_R; dx <= BASIN_R; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const man = ax + az;
      if (man > octCut) continue;
      const x = BASIN_CX + dx;
      const z = BASIN_CZ + dz;
      g.box(x, 0, z, x, 2, z, mat.basinPatina, 'stone');
      if (ax <= innerR && az <= innerR && man <= innerCut) {
        g.clearBox(x, 3, z, x, FLOOR1 + 4, z);
      } else {
        g.box(x, 3, z, x, FLOOR1 + 4, z, mat.trimStone, 'ashlar');
      }
    }
  }
  // Sculpted dry fountain spout pedestal & bronze bowl finial inside the empty cavity
  g.box(BASIN_CX - 3, 2, BASIN_CZ - 3, BASIN_CX + 3, FLOOR1 + 5, BASIN_CZ + 3, mat.trimStone, 'ashlar');
  g.box(BASIN_CX - 5, FLOOR1 + 6, BASIN_CZ - 5, BASIN_CX + 5, FLOOR1 + 7, BASIN_CZ + 5, mat.wallInterior, 'ashlar');
  g.box(BASIN_CX - 2, FLOOR1 + 8, BASIN_CZ - 2, BASIN_CX + 2, FLOOR1 + 12, BASIN_CZ + 2, mat.verdigris, 'forged_metal');
  g.box(BASIN_CX - 1, FLOOR1 + 13, BASIN_CZ - 1, BASIN_CX + 1, FLOOR1 + 14, BASIN_CZ + 1, mat.brassAccent, 'brass');

  // 3b. Warm Illuminated Botanical Specimens & Dry Stone Planter Beds inside Perimeter Bays
  // Positioned cleanly in corner conservatory alcoves (100% clear of main portal walkway, basin & stairs)
  if (isHighDetail) {
    stampInteriorBotanicalPlanter(g, A + 8, A + 24, D_WALL - 24, D_WALL - 8, FLOOR1, mat);
    stampInteriorBotanicalPlanter(g, B - 24, B - 8, D_WALL - 24, D_WALL - 8, FLOOR1, mat);
    stampInteriorBotanicalPlanter(g, B - 24, B - 8, C + 8, C + 24, FLOOR1, mat);
    // Warm suspended interior brass greenhouse chandeliers illuminating botanical specimens through the arched glass
    for (const [lx, lz] of [[A + 20, D_WALL - 20], [B - 20, D_WALL - 20], [A + 30, C + 30], [B - 20, C + 30]]) {
      g.box(lx, FLOOR2 - 12, lz, lx, FLOOR2 - 3, lz, mat.castIron, 'forged_metal');
      g.box(lx - 2, FLOOR2 - 16, lz - 2, lx + 2, FLOOR2 - 13, lz + 2, 0xffe49a, 'emissive_lamp');
      g.box(lx - 1, FLOOR2 - 17, lz - 1, lx + 1, FLOOR2 - 17, lz + 1, mat.brassAccent, 'brass');
    }
  }

  // 4. Story 2 wrap-around herbarium gallery slab + central atrium skylight opening
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D_WALL - 5, mat.oakDeck, 'timber');
  g.clearBox(MID - 24, FLOOR2 - 2, BASIN_CZ - 22, MID + 24, FLOOR2 + 1, BASIN_CZ + 22);
  // Cast-iron interior atrium balustrade
  for (const bx of [MID - 25, MID + 25]) {
    g.box(bx, FLOOR2, BASIN_CZ - 23, bx, FLOOR2 + 8, BASIN_CZ + 23, mat.castIron, 'forged_metal');
    g.clearBox(bx, FLOOR2 + 1, BASIN_CZ - 21, bx, FLOOR2 + 6, BASIN_CZ + 21);
    for (let z = BASIN_CZ - 20; z <= BASIN_CZ + 20; z += 5) {
      g.box(bx, FLOOR2, z, bx, FLOOR2 + 7, z, mat.verdigris, 'forged_metal');
    }
  }
  for (const bz of [BASIN_CZ - 23, BASIN_CZ + 23]) {
    g.box(MID - 25, FLOOR2, bz, MID + 25, FLOOR2 + 8, bz, mat.castIron, 'forged_metal');
    g.clearBox(MID - 23, FLOOR2 + 1, bz, MID + 23, FLOOR2 + 6, bz);
    for (let x = MID - 22; x <= MID + 22; x += 5) {
      g.box(x, FLOOR2, bz, x, FLOOR2 + 7, bz, mat.verdigris, 'forged_metal');
    }
  }
  // Interior cast-iron structural columns supporting Story 2 & dome ring + Story 2 warm hanging lamps
  for (const cx of [MID - 26, MID + 26]) {
    for (const cz of [BASIN_CZ - 24, BASIN_CZ + 24]) {
      g.box(cx - 2, FLOOR1, cz - 2, cx + 2, PLATE, cz + 2, mat.verdigris, 'forged_metal');
      g.box(cx - 3, FLOOR1, cz - 3, cx + 3, FLOOR1 + 4, cz + 3, mat.trimStone, 'ashlar');
      if (isHighDetail) {
        g.box(cx - 1, PLATE - 16, cz - 1, cx + 1, PLATE - 13, cz + 1, 0xffe49a, 'emissive_lamp');
      }
    }
  }
  // Interior 1:2 L-shaped oak staircase climbing from Floor 1 to Floor 2 along west-north gallery
  g.clearBox(A + 6, FLOOR2 - 2, C + 6, A + 19, FLOOR2 + 1, C + 57);
  g.clearBox(A + 19, FLOOR2 - 2, C + 6, A + 70, FLOOR2 + 1, C + 19);
  const f1Steps = 27;
  const midY = FLOOR1 + f1Steps; // 33
  const f2Steps = FLOOR2 - 1 - midY; // 26
  for (let s = 0; s < f1Steps; s += 1) {
    const sy = FLOOR1 + s;
    const sz1 = C + 72 - s * 2;
    g.box(A + 6, FLOOR1, sz1 - 1, A + 18, sy, sz1, mat.oakDeck, 'timber');
  }
  g.box(A + 6, FLOOR1, C + 6, A + 18, midY, C + 18, mat.oakDeck, 'timber');
  for (let s = 0; s < f2Steps; s += 1) {
    const sy = midY + 1 + s;
    const sx0 = A + 19 + s * 2;
    g.box(sx0, sy - 2, C + 6, sx0 + 1, sy, C + 18, mat.oakDeck, 'timber');
  }

  // 5. Four-sided ArchitecturalRelief (`steppedPier` & `archRing`) via semanticWallFrame
  const frontWall = semanticWallFrame(g, 'front', D_WALL, 'ashlar');
  const rearWall = semanticWallFrame(g, 'rear', C, 'ashlar');
  const leftWall = semanticWallFrame(g, 'left', A, 'ashlar');
  const rightWall = semanticWallFrame(g, 'right', B, 'ashlar');

  for (const px of [A + 4, A + 32, MID - 22, MID + 22, B - 32, B - 4]) {
    steppedPier(frontWall, { center: px, base: FLOOR1, spring: FLOOR2 - 3, half: 3, stone: mat.wallLimestoneXY, trim: mat.trimStone });
  }
  for (const px of [A + 4, A + 36, A + 74, B - 74, B - 36, B - 4]) {
    steppedPier(rearWall, { center: px, base: FLOOR1, spring: FLOOR2 - 3, half: 3, stone: mat.wallLimestoneXY, trim: mat.trimStone });
  }
  for (const pz of [C + 4, C + 32, C + 60, C + 88, D_WALL - 4]) {
    steppedPier(leftWall, { center: pz, base: FLOOR1, spring: FLOOR2 - 3, half: 3, stone: mat.wallLimestoneZY, trim: mat.trimStone });
    steppedPier(rightWall, { center: pz, base: FLOOR1, spring: FLOOR2 - 3, half: 3, stone: mat.wallLimestoneZY, trim: mat.trimStone });
  }

  // 6. Front facade: cast-iron arched glass entrance portico, flanking dry stone planters & vine pillars
  g.clearBox(MID - 15, FLOOR1, D_WALL - 6, MID + 15, FLOOR1 + 38, D_WALL + 4);
  archRing(semanticWallFrame(g, 'front', D_WALL, 'forged_metal'), {
    center: MID,
    spring: FLOOR1 + 23,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: mat.verdigris,
    joint: mat.castIron,
    key: mat.brassAccent,
  });
  // Welcoming stone entrance steps descending smoothly from FLOOR1 (y=6) to street grade (y=0)
  for (let s = 0; s < 3; s += 1) {
    g.box(MID - 20 - s * 2, 0, D_WALL + 1, MID + 20 + s * 2, FLOOR1 - 1 - s * 2, D_WALL + 8 + s * 4, s === 0 ? mat.trimStone : mat.plinthStone, s === 0 ? 'ashlar' : 'stone');
  }
  // Projecting cast-iron entrance portico with filigree brackets
  for (const sx of [-20, 20]) {
    g.box(MID + sx - 3, 0, D_WALL + 9, MID + sx + 3, FLOOR1 + 4, D_WALL + 15, mat.trimStone, 'ashlar');
    g.box(MID + sx - 2, FLOOR1 + 5, D_WALL + 10, MID + sx + 2, FLOOR2 - 2, D_WALL + 14, mat.verdigris, 'forged_metal');
    stampCorbelBrace(g, MID + sx, FLOOR2 - 12, D_WALL + 12, MID + sx, FLOOR2 - 3, D_WALL + 3, mat.castIron);
  }
  g.box(MID - 24, FLOOR2 - 4, D_WALL + 1, MID + 24, FLOOR2 - 1, D_WALL + 16, mat.copperRoof, 'tile');
  g.box(MID - 22, FLOOR2, D_WALL + 14, MID + 22, FLOOR2 + 3, D_WALL + 16, mat.brassAccent, 'brass');
  // Central brass botanical crest medallion on portico fascia
  g.box(MID - 4, FLOOR2 - 1, D_WALL + 16, MID + 4, FLOOR2 + 4, D_WALL + 17, mat.brassAccent, 'brass');

  // Twin flanking raised dry stone flower planters & vine-draped columns grounded to y = 0
  for (const [px0, px1, colX] of [
    [A + 2, MID - 26, A + 14],
    [MID + 26, B - 2, B - 14],
  ]) {
    g.box(px0, 0, D_WALL + 1, px1, FLOOR1 + 6, D_WALL + 13, mat.wallLimestoneXY, 'ashlar');
    g.box(px0 - 1, FLOOR1 + 6, D_WALL + 1, px1 + 1, FLOOR1 + 7, D_WALL + 14, mat.trimStone, 'ashlar');
    g.box(px0 + 2, FLOOR1 + 4, D_WALL + 3, px1 - 2, FLOOR1 + 6, D_WALL + 11, mat.planterSoil, 'soil');
    g.box(px0 + 4, FLOOR1 + 7, D_WALL + 5, px1 - 4, FLOOR1 + 9, D_WALL + 9, mat.vineLeaf, 'foliage');
    g.box(colX - 2, FLOOR1 + 6, D_WALL + 8, colX + 2, FLOOR2 - 2, D_WALL + 12, mat.trimStone, 'ashlar');
    for (let vy = FLOOR1 + 7; vy <= FLOOR2 - 4; vy += 5) {
      const vx = colX + ((vy & 1) ? 2 : -2);
      g.box(vx - 1, vy, D_WALL + 7, vx + 1, vy + 2, D_WALL + 13, (vy % 10 === 0) ? mat.leafBright : mat.vineLeaf, 'foliage');
    }
  }

  // 7. Story 2 cantilevered wrap-around sky-lit botanical gallery + filigree iron brackets
  const out = 8;
  g.box(A - out, FLOOR2 - 2, C - 2, A - 1, FLOOR2, D_WALL + out, mat.castIron, 'forged_metal');
  g.box(B + 1, FLOOR2 - 2, C - 2, B + out, FLOOR2, D_WALL + out, mat.castIron, 'forged_metal');
  g.box(A, FLOOR2 - 2, D_WALL + 1, B, FLOOR2, D_WALL + out, mat.castIron, 'forged_metal');
  g.box(A, FLOOR2 - 2, C - 2, B, FLOOR2, C - 1, mat.castIron, 'forged_metal');
  g.box(A - out, FLOOR2 + 9, D_WALL + out - 1, B + out, FLOOR2 + 10, D_WALL + out, mat.verdigris, 'forged_metal');
  for (let x = A - out; x <= B + out; x += 6) {
    g.box(x, FLOOR2 + 1, D_WALL + out - 1, x + 1, FLOOR2 + 9, D_WALL + out, mat.castIron, 'forged_metal');
  }
  for (const sideX of [A - out, B + out - 1]) {
    g.box(sideX, FLOOR2 + 9, C - 2, sideX + 1, FLOOR2 + 10, D_WALL + out, mat.verdigris, 'forged_metal');
    for (let z = C; z <= D_WALL + out; z += 6) {
      g.box(sideX, FLOOR2 + 1, z, sideX + 1, FLOOR2 + 9, z + 1, mat.castIron, 'forged_metal');
    }
  }
  for (const px of [A - out + 1, A + 32, MID - 22, MID + 22, B - 32, B + out - 2]) {
    g.box(px - 1, FLOOR2 + 1, D_WALL + out - 2, px + 1, PLATE, D_WALL + out, mat.verdigris, 'forged_metal');
    stampCorbelBrace(g, px, FLOOR2 - 10, D_WALL + 1, px, FLOOR2 - 2, D_WALL + out - 1, mat.castIron);
    g.box(px - 2, PLATE - 3, D_WALL + out - 2, px + 2, PLATE, D_WALL + out + 2, mat.copperRoof, 'tile');
  }
  for (const pz of [C + 10, C + 44, C + 78, D_WALL - 10]) {
    g.box(A - out, FLOOR2 + 1, pz - 1, A - out + 2, PLATE, pz + 1, mat.verdigris, 'forged_metal');
    stampCorbelBrace(g, A - 1, FLOOR2 - 10, pz, A - out + 1, FLOOR2 - 2, pz, mat.castIron);
    g.box(A - out - 2, PLATE - 3, pz - 2, A - out + 2, PLATE, pz + 2, mat.copperRoof, 'tile');

    g.box(B + out - 2, FLOOR2 + 1, pz - 1, B + out, PLATE, pz + 1, mat.verdigris, 'forged_metal');
    stampCorbelBrace(g, B + 1, FLOOR2 - 10, pz, B + out - 1, FLOOR2 - 2, pz, mat.castIron);
    g.box(B + out - 2, PLATE - 3, pz - 2, B + out + 2, PLATE, pz + 2, mat.copperRoof, 'tile');
  }
  // Projecting verdigris-copper gallery cornice at PLATE around all 4 sides
  g.box(A - out - 3, PLATE - 1, C - 5, B + out + 3, PLATE + 2, D_WALL + out + 3, mat.copperRoof, 'tile');
  g.clearBox(A + 4, PLATE - 1, C + 4, B - 4, PLATE + 2, D_WALL - 4);

  // 8. Rear facade: gardener's nursery door, dry rainwater cistern + copper downspouts, potting canopy
  g.clearBox(48, FLOOR1, C - 4, 68, FLOOR1 + 30, C + 7);
  g.box(45, FLOOR1, C - 2, 47, FLOOR1 + 32, C + 1, mat.castIron, 'forged_metal');
  g.box(69, FLOOR1, C - 2, 71, FLOOR1 + 32, C + 1, mat.castIron, 'forged_metal');
  g.box(44, FLOOR1 + 31, C - 4, 72, FLOOR1 + 34, C + 1, mat.verdigris, 'forged_metal');
  for (let s = 0; s < 3; s += 1) {
    g.box(46, 0, C - 3 - s * 3, 70, FLOOR1 - 1 - s * 2, C - 1 - s * 3, s === 0 ? mat.trimStone : mat.plinthStone, s === 0 ? 'ashlar' : 'stone');
  }
  // Dry stone rainwater cistern tank + verdigris copper downspouts
  g.box(80, 0, 16, 112, FLOOR1 + 16, C, mat.wallLimestoneXY, 'ashlar');
  g.box(79, FLOOR1 + 16, 15, 113, FLOOR1 + 18, C, mat.trimStone, 'ashlar');
  g.clearBox(84, FLOOR1 + 4, 20, 108, FLOOR1 + 19, C - 2);
  for (const dx of [85, 107]) {
    g.box(dx - 1, FLOOR1 + 16, C - 3, dx + 1, PLATE, C - 1, mat.copperRoof, 'tile');
    g.box(dx - 1, FLOOR1 + 16, C - 6, dx + 1, FLOOR1 + 18, C - 2, mat.brassAccent, 'brass');
  }
  // Projecting nursery potting rack & sloped copper rain canopy
  for (const rx of [124, 144, 164]) {
    g.box(rx - 1, 0, 16, rx + 1, FLOOR2 - 6, 18, mat.castIron, 'forged_metal');
    stampCorbelBrace(g, rx, FLOOR2 - 14, C - 1, rx, FLOOR2 - 7, 18, mat.castIron);
  }
  g.box(122, FLOOR1 + 10, 17, 166, FLOOR1 + 12, C - 1, mat.oakDeck, 'timber');
  for (let dz = 0; dz <= 14; dz += 1) {
    const ry = FLOOR2 - 8 + Math.round((dz / 14) * 6);
    g.box(121, ry, 15 + dz, 167, ry + 1, 15 + dz, mat.copperRoof, 'tile');
  }
  for (const rx of [A + 12, A + 42, MID, B - 42, B - 12]) {
    g.box(rx - 2, FLOOR2, C - 3, rx + 2, PLATE, C, mat.verdigris, 'forged_metal');
  }
  g.box(A - 3, FLOOR2 - 2, C - 4, B + 3, FLOOR2 + 1, C, mat.copperRoof, 'tile');

  // 9. Cut 31 wall-level arched conservatory glass bays (all translucent, ZERO opaque wall-windows!)
  for (const wx of [A + 16, A + 44, B - 44, B - 16]) {
    cutConservatoryArchWindow(g, glassSpecs, {
      axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: wx,
      y0: FLOOR1 + 12, halfU: 8, height: 32, ironFn: mat.verdigris, sillFn: mat.trimStone, brassFn: mat.brassAccent,
    });
  }
  for (const wx of [A + 16, A + 46, MID, B - 46, B - 16]) {
    cutConservatoryArchWindow(g, glassSpecs, {
      axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: wx,
      y0: FLOOR2 + 8, halfU: wx === MID ? 12 : 9, height: 30, ironFn: mat.verdigris, sillFn: mat.trimStone, brassFn: mat.brassAccent,
    });
  }
  for (const wx of [A + 18, B - 22]) {
    cutConservatoryArchWindow(g, glassSpecs, {
      axis: 'z', wallOuter: C, inwardSign: 1, centerU: wx,
      y0: FLOOR1 + 14, halfU: 8, height: 28, ironFn: mat.castIron, sillFn: mat.trimStone, brassFn: mat.brassAccent,
    });
  }
  for (const wx of [A + 22, A + 56, B - 56, B - 22]) {
    cutConservatoryArchWindow(g, glassSpecs, {
      axis: 'z', wallOuter: C, inwardSign: 1, centerU: wx,
      y0: FLOOR2 + 8, halfU: 9, height: 28, ironFn: mat.verdigris, sillFn: mat.trimStone, brassFn: mat.brassAccent,
    });
  }
  for (const wz of [C + 18, C + 46, C + 74, D_WALL - 18]) {
    for (const storyY of [FLOOR1 + 12, FLOOR2 + 8]) {
      cutConservatoryArchWindow(g, glassSpecs, {
        axis: 'x', wallOuter: A, inwardSign: 1, centerU: wz,
        y0: storyY, halfU: 8, height: storyY === FLOOR1 + 12 ? 32 : 30,
        ironFn: mat.verdigris, sillFn: mat.trimStone, brassFn: mat.brassAccent,
      });
      cutConservatoryArchWindow(g, glassSpecs, {
        axis: 'x', wallOuter: B, inwardSign: -1, centerU: wz,
        y0: storyY, halfU: 8, height: storyY === FLOOR1 + 12 ? 32 : 30,
        ironFn: mat.verdigris, sillFn: mat.trimStone, brassFn: mat.brassAccent,
      });
    }
  }

  // 10. Lower copper hip roof skirt + towering continuous ribbed cast-iron crystal dome & cupola
  semanticLockRoof(g, {
    x0: A - 4,
    x1: B + 4,
    z0: C - 2,
    z1: D_WALL + 4,
    plate: PLATE,
    rise: 22,
    hip: true,
    kick: 2,
    sag: 0,
    cover: mat.copperRoof,
    wall: mat.wallLimestoneXY,
    over: 6,
  }, 'tile', 'ashlar');

  const domeCx = MID;
  const domeCz = Math.floor((C + D_WALL) * 0.5);
  const domeR = 42;
  const domeBaseY = PLATE + 10;
  const domeH = 44;

  // Clerestory glazed drum base with 4 skylight bays
  g.box(domeCx - 38, domeBaseY, domeCz - 30, domeCx + 38, domeBaseY + 14, domeCz + 30, mat.verdigris, 'forged_metal');
  g.clearBox(domeCx - 34, domeBaseY, domeCz - 26, domeCx + 34, domeBaseY + 14, domeCz + 26);

  cutConservatoryArchWindow(g, glassSpecs, {
    axis: 'z', wallOuter: domeCz + 30, inwardSign: -1, centerU: domeCx,
    y0: domeBaseY + 2, halfU: 16, height: 11, ironFn: mat.castIron, sillFn: mat.copperRoof, tint: 0xd0f0e4,
  });
  cutConservatoryArchWindow(g, glassSpecs, {
    axis: 'z', wallOuter: domeCz - 30, inwardSign: 1, centerU: domeCx,
    y0: domeBaseY + 2, halfU: 16, height: 11, ironFn: mat.castIron, sillFn: mat.copperRoof, tint: 0xd0f0e4,
  });
  cutConservatoryArchWindow(g, glassSpecs, {
    axis: 'x', wallOuter: domeCx - 38, inwardSign: 1, centerU: domeCz,
    y0: domeBaseY + 2, halfU: 14, height: 11, ironFn: mat.castIron, sillFn: mat.copperRoof, tint: 0xd0f0e4,
  });
  cutConservatoryArchWindow(g, glassSpecs, {
    axis: 'x', wallOuter: domeCx + 38, inwardSign: -1, centerU: domeCz,
    y0: domeBaseY + 2, halfU: 14, height: 11, ironFn: mat.castIron, sillFn: mat.copperRoof, tint: 0xd0f0e4,
  });

  // Smooth continuous 8-rib cast-iron arched dome vault + 5 horizontal purlin rings
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    const r = Math.max(4, Math.round(domeR * Math.cos(t * Math.PI * 0.48)));
    const y = domeBaseY + 14 + dy;
    const isRing = dy === 0 || dy === 11 || dy === 22 || dy === 33 || dy === domeH;
    const steps = isRing ? 64 : 8;
    for (let i = 0; i < steps; i += 1) {
      const ang = (i / steps) * Math.PI * 2;
      const rx = domeCx + Math.round(Math.cos(ang) * r);
      const rz = domeCz + Math.round(Math.sin(ang) * (r * 0.78));
      const isRib = !isRing || (i % 8 === 0);
      g.box(rx - 1, y, rz - 1, rx + 1, y, rz + 1, isRib ? mat.castIron : mat.verdigris, 'forged_metal');
    }
  }
  // Glowing botanical glass cupola lantern + brass finial spire atop the dome (peaks at y = 187 -> 11.75m)
  const capY = domeBaseY + 14 + domeH;
  g.box(domeCx - 6, capY, domeCz - 6, domeCx + 6, capY + 2, domeCz + 6, mat.copperRoof, 'tile');
  g.box(domeCx - 4, capY + 3, domeCz - 4, domeCx + 4, capY + 8, domeCz + 4, 0xffe49a, 'emissive_lamp');
  for (const sx of [-4, 4]) {
    for (const sz of [-4, 4]) {
      g.box(domeCx + sx, capY + 3, domeCz + sz, domeCx + sx, capY + 8, domeCz + sz, mat.castIron, 'forged_metal');
    }
  }
  g.box(domeCx - 5, capY + 9, domeCz - 5, domeCx + 5, capY + 11, domeCz + 5, mat.copperRoof, 'tile');
  g.box(domeCx - 2, capY + 12, domeCz - 2, domeCx + 2, capY + 16, domeCz + 2, mat.brassAccent, 'brass');
  g.box(domeCx, capY + 17, domeCz, domeCx, capY + 21, domeCz, mat.brassAccent, 'brass');

  // Side copper-roofed skylight dormers with brass finials
  for (const dz of [C + 36, D_WALL - 36]) {
    for (const side of [-1, 1]) {
      const dx = side < 0 ? A + 4 : B - 4;
      g.box(dx - 5, PLATE + 5, dz - 8, dx + 5, PLATE + 17, dz + 8, mat.verdigris, 'forged_metal');
      g.clearBox(dx - 6, PLATE + 7, dz - 5, dx + 6, PLATE + 14, dz + 5);
      g.box(dx - 7, PLATE + 16, dz - 10, dx + 7, PLATE + 19, dz + 10, mat.copperRoof, 'tile');
      g.box(dx, PLATE + 20, dz, dx, PLATE + 22, dz, mat.brassAccent, 'brass');
    }
  }

  // 11. Warm garden lamps (`emissive_lamp`) + cleanly bracketed botanical guild banners (`clothParts`)
  for (const lx of [MID - 20, MID + 20]) {
    stampGardenLamp(g, lx, FLOOR2 - 7, D_WALL + 15, mat.castIron, mat.brassAccent);
    stampGardenLamp(g, lx, PLATE - 7, D_WALL + 10, mat.castIron, mat.brassAccent);
  }
  for (const lz of [C + 44, C + 78]) {
    stampGardenLamp(g, A - 10, PLATE - 7, lz, mat.castIron, mat.brassAccent);
    stampGardenLamp(g, B + 10, PLATE - 7, lz, mat.castIron, mat.brassAccent);
  }

  const bannerAnchors = [
    { x: A + 31, y: PLATE - 4, z: D_WALL + 10, tint: 0x2e6f4e, w: 0.72, h: 1.95, phase: 0.3 },
    { x: B - 31, y: PLATE - 4, z: D_WALL + 10, tint: 0x2e6f4e, w: 0.72, h: 1.95, phase: 1.1 },
    { x: A + 14, y: FLOOR2 - 5, z: D_WALL + 14, tint: 0xb88b32, w: 0.62, h: 1.8, phase: 2.0 },
    { x: B - 14, y: FLOOR2 - 5, z: D_WALL + 14, tint: 0xb88b32, w: 0.62, h: 1.8, phase: 2.8 },
  ];
  for (const b of bannerAnchors) {
    g.box(b.x - 4, b.y, b.z - 3, b.x + 4, b.y + 1, b.z + 1, mat.castIron, 'forged_metal');
  }

  // 12. Materialize exact coordinates for glassPanes, clothParts, interiorMeta, shellSpec & kinetic vents
  const mapper = makeMapper(g);

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(s.cellX), mapper.toY(s.cellY), mapper.toZ(s.cellZ)]),
        size: Object.freeze([+(s.wCells * VS).toFixed(4), +(s.hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, s.axis === 'x' ? +(Math.PI * 0.5).toFixed(6) : 0, 0]),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(b.x), mapper.toY(b.y) - b.h * 0.5, mapper.toZ(b.z + 0.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([b.w, b.h]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);

  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: 0,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: 0, z: -hd }),
      Object.freeze({ x: hw, y: 0, z: -hd }),
      Object.freeze({ x: -hw, y: 0, z: hd }),
      Object.freeze({ x: hw, y: 0, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'morningstar',
    wealthTier: 4,
    rooms: resolvedInteriorMeta.rooms,
  });

  const eastVentPivot = Object.freeze([mapper.toX(domeCx + 42), mapper.toY(domeBaseY + 7), mapper.toZ(domeCz)]);
  const westVentPivot = Object.freeze([mapper.toX(domeCx - 42), mapper.toY(domeBaseY + 7), mapper.toZ(domeCz)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      node: 'conservatory_dome_vent_east',
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: eastVentPivot,
      amplitude: 0.32,
      speed: 0.45,
      phase: 0,
    }),
    Object.freeze({
      node: 'conservatory_dome_vent_west',
      mode: 'oscillate',
      axis: Object.freeze([0, 0, -1]),
      pivot: westVentPivot,
      amplitude: 0.32,
      speed: 0.45,
      phase: 0.8,
    }),
  ]);

  const h = finish(id, g, { ...ctx, lodLevel }, {
    interiorMode: 'procedural',
    spec,
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    frontageSpec,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
    waterBasin: WATER_BASIN_SPEC,
    groundOffsetY: 0,
  });

  const eastVentChild = buildDomeVentChild('conservatory_dome_vent_east', eastVentPivot, mat, ctx, lodLevel);
  const westVentChild = buildDomeVentChild('conservatory_dome_vent_west', westVentPivot, mat, ctx, lodLevel);
  if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
  h.object3D.children.push(eastVentChild, westVentChild);
  if (typeof h.object3D.getObjectByName !== 'function') {
    h.object3D.getObjectByName = (name) => h.object3D.children.find((ch) => ch?.name === name) ?? null;
  }

  h.groundOffsetY = 0;
  h.frontageSpec = frontageSpec;
  h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  return h;
}

// Preserved canonical v1 exports + unified kinetic dome vent controls
export const interactionSockets = Object.freeze([
  {"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.75},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.85},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.75},"yaw":3.1416}},
  {"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.3312,"y":0.9,"z":-0.1625},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3312,"y":0.9,"z":-0.8625},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3312,"y":0.9,"z":-0.1625},"yaw":6.2832}},
  {"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.5531,"y":0,"z":-0.5},"yaw":3.1416},"contactLocal":{"position":{"x":1.5531,"y":0,"z":-1.2},"yaw":3.1416},"exitLocal":{"position":{"x":1.5531,"y":0,"z":-0.5},"yaw":6.2832}},
  {"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.4625},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":-0.1875},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.4625},"yaw":3.1416}},
  {"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.65},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.8},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.65},"yaw":6.2832}},
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.85]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-1.3312, 0.9, -0.8625]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.5531, 0, -1.2]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, -0.1875]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([0, 0.6, 3.8]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'conservatory_dome_vent_east',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([2.4375, 7.8125, -0.1875]),
    amplitude: 0.32,
    speed: 0.45,
    phase: 0,
  }),
  Object.freeze({
    node: 'conservatory_dome_vent_west',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, -1]),
    pivot: Object.freeze([-2.4375, 7.8125, -0.1875]),
    amplitude: 0.32,
    speed: 0.45,
    phase: 0.8,
  }),
]);

export const colliders = Object.freeze([
  Object.freeze({
    id: 'c1_civic_emeraldbough_conservatory_herbarium_col_plinth',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.875, y: 0.0, z: -5.0 }),
      max: Object.freeze({ x: 5.875, y: 0.3125, z: 5.0 }),
    }),
  }),
  Object.freeze({
    id: 'c1_civic_emeraldbough_conservatory_herbarium_col_dome',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 1,
    revision: 1,
    tag: 'crystal_conservatory_dome',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.875, y: 6.75, z: -5.0 }),
      max: Object.freeze({ x: 5.875, y: 11.75, z: 5.0 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({
      id: 5090,
      domainId: 0,
      floorId: 0,
      ownerId: 509,
      bottomY: 0,
      topY: 0.375,
      y: 0.375,
      minX: -4.4375,
      maxX: 4.4375,
      minZ: -3.5625,
      maxZ: 3.1875,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 5091,
      domainId: 0,
      floorId: 1,
      ownerId: 509,
      bottomY: 3.625,
      topY: 3.75,
      y: 3.75,
      minX: -4.4375,
      maxX: 4.4375,
      minZ: -3.5625,
      maxZ: 3.1875,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_conservatory_approach',
      kind: 'street',
      at: Object.freeze([0.03125, 0.375, 4.53125]),
    }),
  ]),
  targets: Object.freeze([]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'plinth_superstructure_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'west_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.625, 0.5, -2.5]),
            Object.freeze([-4.625, 0.5, 0.0]),
            Object.freeze([-4.625, 0.5, 2.5]),
          ]),
        }),
        Object.freeze({
          id: 'east_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([4.625, 0.5, -2.5]),
            Object.freeze([4.625, 0.5, 2.5]),
          ]),
        }),
        Object.freeze({
          id: 'rear_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.0, 0.5, -3.75]),
            Object.freeze([4.0, 0.5, -3.75]),
          ]),
        }),
      ]),
    }),
  ]),
});

const _S2W6_FLOORS = Object.freeze([0.375, 3.75]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.55, 12.55, 10.8], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.5, 0.375, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_to_f1', kind: 'stair', at: [-2.0, 0.375, -1.0], yaw: 0, sizeM: [5.5, 3.5, 5.5], options: ['conservatory_l_stair'] },
  ],
  variants: [
    {
      id: 'conservatory_l_stair',
      kind: 'stair',
      widthM: 0.875,
      points: [[-1.875, 0, 2.125], [-1.875, 1.75, -2.0], [2.0, 3.375, -2.0]],
    },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_conservatory_atrium', floorId: 0, kind: 'hall', x: 0, z: -0.1875, hx: 4.4375, hz: 3.375, floorY: 0.375, ceiling: 3.25 },
        { roomId: 'f1_herbarium_gallery', floorId: 1, kind: 'hall', x: 0, z: -0.1875, hx: 4.4375, hz: 3.375, floorY: 3.75, ceiling: 3.0 },
      ],
      connectors: [
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'f0_conservatory_atrium', to: 'f1_herbarium_gallery' },
      ],
      targets: [
        { id: 'target_f0_atrium', kind: 'room', at: [0, 0.375, 2.25] },
        { id: 'target_f1_north_gallery', kind: 'room', at: [0, 3.75, -2.5] },
        { id: 'target_f1_south_gallery', kind: 'room', at: [0, 3.75, 2.5] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_conservatory_atrium' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_conservatory_atrium', floorId: 0, kind: 'hall', x: 0, z: -0.1875, hx: 4.4375, hz: 3.375, floorY: 0.375, ceiling: 3.25 },
        { roomId: 'f1_herbarium_gallery', floorId: 1, kind: 'hall', x: 0, z: -0.1875, hx: 4.4375, hz: 3.375, floorY: 3.75, ceiling: 3.0 },
      ],
      connectors: [
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'f0_conservatory_atrium', to: 'f1_herbarium_gallery' },
      ],
      targets: [
        { id: 'target_f0_atrium', kind: 'room', at: [0, 0.375, 2.25] },
        { id: 'target_f1_north_gallery', kind: 'room', at: [0, 3.75, -2.5] },
        { id: 'target_f1_south_gallery', kind: 'room', at: [0, 3.75, 2.5] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_conservatory_atrium' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c1_civic_emeraldbough_conservatory_herbarium_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 240,
    spillRimY: 0.625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'c1_civic_emeraldbough_conservatory_herbarium_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.625, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.0625,
      }),
    ]),
  }),
]);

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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors: _S2W6_FLOORS, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.architecture = architecture;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    if (handle.object3D) {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
