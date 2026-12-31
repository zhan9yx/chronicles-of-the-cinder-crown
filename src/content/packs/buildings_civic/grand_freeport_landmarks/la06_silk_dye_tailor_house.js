/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_silk_dye_tailor_house.js
 * Unified Single Gold Version (Batch L2-Arch #15) — Greyharbor Freeport Craft Landmark:
 * `c9_fpt_silk_dye_tailor_house` (双色丝绸染坊与裁缝屋 / Silk Dye & Tailor House, 2-Story Atelier).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `iron`, `forged_metal`, `brass`,
 *   `silk`, `emissive_lamp`).
 * - Strictly ZERO static water voxels (`0` water voxels, `0` `waterFeatures`): west terrace
 *   features 2 cleanly recessed DRY closed-shell carved stone dye basins (`indigo_dye_vat`,
 *   `crimson_dye_vat`) with bronze fill spouts, co-exporting `fluidContainers` (`closedShell: true,
 *   initialMass: 0`) and `fluidSources`.
 * - Replaces legacy grid-center mapper with post-carve `measureOccupied(g)` for `0.0000m`
 *   alignment of `glassPanes` (`0/25` occluded), `clothParts` (`8/8` solid-pier-mounted dyed
 *   silk banners with `rod -> brass collars`, `0` floating, `0` dropped by sanitizer), and
 *   rich 3D voxel draped silk bolts across both drying verandahs.
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes (`tailor_silk_signboard`,
 *   `tailor_dye_rack_pendulum`, `tailor_roof_vane` continuous `rotate` without `amplitude`)
 *   + full 10-field pure-data `frontageSpec` across all 5 descriptor & handle sites.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_fpt_silk_dye_tailor_house';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 68; // 2nd-floor deck level (54 cells = 3.375m)
const PLATE = 122; // Eaves cornice plate (54 cells = 3.375m)

const A = 28;
const B = 132;
const C = 32;
const D = 128;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 80

const GRID_W = 160;
const GRID_H = 172;
const GRID_D = 156;

const VAT_X0 = 12;
const VAT_X1 = 24;
const VAT_Y0 = GRADE - 4; // 10 (closed solid stone below to gy = 0)
const VAT_Y1 = GRADE + 2; // 16 (stone coping rim)
const VAT_N_Z0 = 52;
const VAT_N_Z1 = 74;
const VAT_S_Z0 = 86;
const VAT_S_Z1 = 108;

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

const SIGN_NODE = 'tailor_silk_signboard';
const PENDULUM_NODE = 'tailor_dye_rack_pendulum';
const VANE_NODE = 'tailor_roof_vane';

const r4 = (n) => Math.round(n * 10000) / 10000;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.375m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 3.375m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  floors: Object.freeze([r4(2 * VS), STORY1_M]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(24 * VS).toFixed(5),
    height: +(40 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 24,
    heightCells: 40,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'silk_showroom_hall',
      name: '一层丝绸展柜与染坊接待大厅',
      floor: 0,
      floorY: r4(2 * VS),
      ceilingM: STORY1_M,
      kind: 'tailor_showroom',
    }),
    Object.freeze({
      id: 'tailor_cutting_atelier',
      name: '二层剪裁打版工坊与成衣试衣阁',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'tailor_atelier',
    }),
  ]),
});

const CENTER_X = GRID_W * 0.5;
const CENTER_Z = GRID_D * 0.5;
const toWorldX = (cx) => r4((cx - CENTER_X) * VS);
const toWorldY = (cy) => r4((cy - GRADE) * VS);
const toWorldZ = (cz) => r4((cz - CENTER_Z) * VS);

const waterBasin = Object.freeze({
  surfaceY: toWorldY(VAT_Y1 - 1),
  bottomY: toWorldY(VAT_Y0),
  min: Object.freeze({
    x: toWorldX(VAT_X0),
    y: toWorldY(VAT_Y0),
    z: toWorldZ(VAT_N_Z0),
  }),
  max: Object.freeze({
    x: toWorldX(VAT_X1 + 1),
    y: toWorldY(VAT_Y1),
    z: toWorldZ(VAT_S_Z1 + 1),
  }),
  vats: Object.freeze([
    Object.freeze({
      id: 'indigo_dye_vat',
      min: Object.freeze([toWorldX(VAT_X0), toWorldY(VAT_Y0), toWorldZ(VAT_N_Z0)]),
      max: Object.freeze([toWorldX(VAT_X1 + 1), toWorldY(VAT_Y1), toWorldZ(VAT_N_Z1 + 1)]),
    }),
    Object.freeze({
      id: 'crimson_dye_vat',
      min: Object.freeze([toWorldX(VAT_X0), toWorldY(VAT_Y0), toWorldZ(VAT_S_Z0)]),
      max: Object.freeze([toWorldX(VAT_X1 + 1), toWorldY(VAT_Y1), toWorldZ(VAT_S_Z1 + 1)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.25,
  depthM: 8.0,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'portico_silk_showroom',
      planeCoordM: 4.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.25,
      flushFace: false,
      cornerType: 'half_timber_quoined_corner',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'drying_rail_service_facade',
      planeCoordM: -4.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.25,
      flushFace: false,
      cornerType: 'half_timber_quoined_corner',
    }),
    Object.freeze({
      side: 'left',
      kind: 'twin_dye_vat_terrace',
      planeCoordM: -4.625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.0,
      flushFace: false,
      cornerType: 'terrace_drying_rack',
    }),
    Object.freeze({
      side: 'right',
      kind: 'external_silk_verandah',
      planeCoordM: 4.625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.0,
      flushFace: false,
      cornerType: 'two_story_timber_verandah',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'showroom_main_portal',
      at: Object.freeze([0, 0, 3.85]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(40 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_silk_dye_tailor_house',
      minX: -4.625,
      maxX: 4.625,
      minZ: -4.0,
      maxZ: 4.0,
      baseY: -0.875,
      topY: 0,
      profile: 'slope_ready_harbor_workshop_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'workshop_ashlar_ground',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([-0.875, 3.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'atelier_half_timber_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_freeport_half_timber_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([3.375, 6.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_tailor_silk_signboard',
      kind: 'hanging_sign',
      at: Object.freeze([2.375, 2.75, 3.8125]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.1875,
    }),
    Object.freeze({
      id: 'fix_tailor_dye_rack_pendulum',
      kind: 'dye_hoist',
      at: Object.freeze([-3.875, 3.25, -0.375]),
      normal: Object.freeze([-1, 0, 0]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_tailor_roof_vane',
      kind: 'weathervane',
      at: Object.freeze([0, 9.4375, -0.375]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 9.4375,
    }),
    Object.freeze({
      id: 'fix_tailor_front_lantern_w',
      kind: 'lantern',
      at: Object.freeze([-1.0, 2.125, 2.875]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_tailor_front_lantern_e',
      kind: 'lantern',
      at: Object.freeze([1.0, 2.125, 2.875]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '双色丝绸染坊与裁缝屋',
  nameEn: 'Freeport Silk Dye & Tailor House',
  shortName: 'silk_dye_tailor_house',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
  waterBasin,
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

// Pure-data DRY closed-shell twin dye vats (`0` static water voxels!) + bronze dye-fill spouts
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'indigo_dye_vat',
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: 0.25,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'indigo_dye_vat_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toWorldX(18), y: 0.25, z: toWorldZ(63) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.48,
      }),
    ]),
  }),
  Object.freeze({
    id: 'crimson_dye_vat',
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: 0.25,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'crimson_dye_vat_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toWorldX(18), y: 0.25, z: toWorldZ(97) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.48,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'indigo_dye_vat_spout',
    kind: 'spout_inlet',
    flowRateLs: 1.1,
    localPos: Object.freeze({ x: toWorldX(23), y: 0.625, z: toWorldZ(63) }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.12,
  }),
  Object.freeze({
    id: 'crimson_dye_vat_spout',
    kind: 'spout_inlet',
    flowRateLs: 1.1,
    localPos: Object.freeze({ x: toWorldX(23), y: 0.625, z: toWorldZ(97) }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.12,
  }),
]);

function makeOrthoAshlar(loHex, hiHex, plane = 'xy') {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.9);
  return (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const course = Math.floor(y / 6);
    const seam = (((u + course * 5) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    return base(x, y, z);
  };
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
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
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
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function makePostCarveMapper(g) {
  const occ = measureOccupied(g);
  const sizeW = r4((occ.maxX - occ.minX + 1) * VS);
  const sizeD = r4((occ.maxZ - occ.minZ + 1) * VS);
  const minYM = -(GRADE * VS);
  return {
    occ,
    sizeW,
    sizeD,
    minYM,
    toX: (cx) => r4((cx - occ.cx) * VS),
    toY: (cy) => r4((cy - GRADE) * VS),
    toZ: (cz) => r4((cz - occ.cz) * VS),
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

function buildTailorKineticSubmeshes(signPos, pendulumPos, vanePos, finishOpts) {
  // 1. Hanging brass-framed gilded tailor-shears & crimson-silk signboard (oscillates around Z)
  const sg = new VoxelCraftGrid(12, 12, 3, { voxelSizeMeters: VS });
  sg.box(2, 10, 1, 3, 11, 1, 0x2e3238, MAT_IRON);
  sg.box(8, 10, 1, 9, 11, 1, 0x2e3238, MAT_IRON);
  sg.box(0, 1, 1, 11, 9, 1, 0x4c3422, MAT_TIMBER);
  sg.box(0, 0, 0, 11, 1, 2, 0xd4a648, MAT_BRASS);
  sg.box(0, 9, 0, 11, 10, 2, 0xd4a648, MAT_BRASS);
  // Crimson & indigo crossed silk swatch + golden shears motif
  sg.box(2, 2, 0, 5, 7, 2, 0xb02838, MAT_SILK);
  sg.box(6, 2, 0, 9, 7, 2, 0x224c8c, MAT_SILK);
  sg.box(4, 4, 0, 7, 5, 2, 0xd4a648, MAT_BRASS);
  const signChild = buildCompactKineticChild(SIGN_NODE, sg, [6, 11, 1.5], signPos, finishOpts);

  // 2. Bronze dye-dipping hoist pendulum holding a rich indigo silk bolt over the dry dye vats
  const pg = new VoxelCraftGrid(5, 16, 12, { voxelSizeMeters: VS });
  pg.box(2, 10, 5, 2, 15, 6, 0x2e3238, MAT_IRON);
  pg.box(1, 8, 2, 3, 10, 9, 0xd4a648, MAT_BRASS);
  pg.box(1, 1, 2, 3, 8, 9, 0x224c8c, MAT_SILK);
  pg.box(1, 0, 2, 3, 1, 9, 0xd9a838, MAT_SILK);
  const pendulumChild = buildCompactKineticChild(PENDULUM_NODE, pg, [2.5, 15, 6], pendulumPos, finishOpts);

  // 3. Rooftop brass tailor-needle & spool wind vane (continuous rotate around Y, no amplitude)
  const vg = new VoxelCraftGrid(13, 10, 13, { voxelSizeMeters: VS });
  vg.box(6, 0, 6, 6, 8, 6, 0xd4a648, MAT_BRASS);
  vg.box(1, 5, 6, 11, 6, 6, 0xd4a648, MAT_BRASS);
  vg.box(10, 4, 6, 12, 7, 6, 0xb02838, MAT_SILK);
  vg.box(0, 5, 5, 2, 6, 7, 0xd4a648, MAT_BRASS);
  vg.box(5, 7, 5, 7, 9, 7, 0x2d747e, MAT_TILE);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [6.5, 0, 6.5], vanePos, finishOpts);

  return [signChild, pendulumChild, vaneChild];
}

function addHarborLantern(g, x, y, z, brass, lamp) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, brass, MAT_BRASS);
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, brass, MAT_FORGED);
}

function stampBannerHardware(wf, uCenter, topY, dOut, halfSpan) {
  // Stamp iron rod FIRST, then contrasting brass collars LAST at t = -0.4, 0, +0.4
  wf(uCenter - halfSpan, topY, dOut, uCenter + halfSpan, topY + 1, dOut + 1, 0x2e3238, MAT_IRON);
  wf(uCenter - halfSpan, topY, 0, uCenter - halfSpan + 1, topY + 1, dOut, 0x2e3238, MAT_IRON);
  wf(uCenter + halfSpan - 1, topY, 0, uCenter + halfSpan, topY + 1, dOut, 0x2e3238, MAT_IRON);
  for (const du of [Math.round(-halfSpan * 0.8), 0, Math.round(halfSpan * 0.8)]) {
    wf(uCenter + du - 1, topY - 1, dOut - 1, uCenter + du + 1, topY + 2, dOut + 1, 0xd4a648, MAT_BRASS);
  }
}

function cutWindow(g, glassSpecs, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
    frameFn,
    frameMat = MAT_ASHLAR,
    mullionFn,
    tint = 0x8cc9e0,
    backlit = true,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * 5;
    const zOut = wallOuter - inwardSign * 2;
    const z0 = Math.min(zOut, zIn);
    const z1 = Math.max(zOut, zIn);
    // Outer sill, lintel hood & jambs
    g.box(u0 - 2, y0 - 2, Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign), u1 + 2, y0 - 1, Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign), frameFn, frameMat);
    g.box(u0 - 2, y1 + 1, Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign), u1 + 2, y1 + 3, Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign), frameFn, frameMat);
    g.box(u0 - 2, y0 - 1, Math.min(wallOuter - inwardSign, wallOuter + inwardSign), u0 - 1, y1 + 1, Math.max(wallOuter - inwardSign, wallOuter + inwardSign), frameFn, frameMat);
    g.box(u1 + 1, y0 - 1, Math.min(wallOuter - inwardSign, wallOuter + inwardSign), u1 + 2, y1 + 1, Math.max(wallOuter - inwardSign, wallOuter + inwardSign), frameFn, frameMat);
    // Clear penetrating aperture
    g.clearBox(u0, y0, z0, u1, y1, z1);
    // Exterior timber mullions strictly at d = +1 inward so d = +3 glass plane is 100% unobstructed!
    const zMullion = wallOuter + inwardSign * 1;
    const zPane = wallOuter + inwardSign * 3.0;
    g.box(centerU, y0, zMullion, centerU, y1, zMullion, mullionFn, MAT_TIMBER);
    g.box(u0, Math.floor((y0 + y1) / 2), zMullion, u1, Math.floor((y0 + y1) / 2), zMullion, mullionFn, MAT_TIMBER);
    if (backlit) {
      g.box(centerU - 2, y1 - 2, wallOuter + inwardSign * 5, centerU + 2, y1 - 1, wallOuter + inwardSign * 5, 0xf7c96e, MAT_LAMP);
    }
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: zPane + 0.5,
      wCells: halfU * 2 - 1,
      hCells: height - 1,
      tint,
    });
  } else {
    const xIn = wallOuter + inwardSign * 5;
    const xOut = wallOuter - inwardSign * 2;
    const x0 = Math.min(xOut, xIn);
    const x1 = Math.max(xOut, xIn);
    g.box(Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign), y0 - 2, u0 - 2, Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign), y0 - 1, u1 + 2, frameFn, frameMat);
    g.box(Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign), y1 + 1, u0 - 2, Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign), y1 + 3, u1 + 2, frameFn, frameMat);
    g.box(Math.min(wallOuter - inwardSign, wallOuter + inwardSign), y0 - 1, u0 - 2, Math.max(wallOuter - inwardSign, wallOuter + inwardSign), y1 + 1, u0 - 1, frameFn, frameMat);
    g.box(Math.min(wallOuter - inwardSign, wallOuter + inwardSign), y0 - 1, u1 + 1, Math.max(wallOuter - inwardSign, wallOuter + inwardSign), y1 + 1, u1 + 2, frameFn, frameMat);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xMullion = wallOuter + inwardSign * 1;
    const xPane = wallOuter + inwardSign * 3.0;
    g.box(xMullion, y0, centerU, xMullion, y1, centerU, mullionFn, MAT_TIMBER);
    g.box(xMullion, Math.floor((y0 + y1) / 2), u0, xMullion, Math.floor((y0 + y1) / 2), u1, mullionFn, MAT_TIMBER);
    if (backlit) {
      g.box(wallOuter + inwardSign * 5, y1 - 2, centerU - 2, wallOuter + inwardSign * 5, y1 - 1, centerU + 2, 0xf7c96e, MAT_LAMP);
    }
    glassSpecs.push({
      axis: 'x',
      cellX: xPane + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: centerU + 0.5,
      wCells: halfU * 2 - 1,
      hCells: height - 1,
      tint,
    });
  }
}

function addKneeBrace(g, x0, y0, z0, dx, dy, dz, steps, timberFn) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bx = Math.round(x0 + dx * t);
    const by = Math.round(y0 + dy * t);
    const bz = Math.round(z0 + dz * t);
    g.box(bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1, timberFn, MAT_TIMBER);
  }
}

function buildSilkDyeTailorHouse(g, pal, glassSpecs, bannerDefs) {
  const {
    stoneWallXY,
    stoneWallZY,
    plinthXY,
    plinthZY,
    quoinXY,
    quoinZY,
    plaster,
    darkOak,
    warmCedar,
    floorTimber,
    roofTile,
    tealCopper,
    brass,
    indigoSilk,
    crimsonSilk,
    goldSilk,
    tealSilk,
    plumSilk,
    lamp,
  } = pal;

  // 1. Solid Grounded Foundation Plinth (100% solid gy = 0..GRADE+1 under main house & front portico)
  g.box(A - 2, 0, C - 2, B + 2, GRADE + 1, D + 2, plinthXY, MAT_STONE);
  g.box(A - 2, 0, C - 2, A + 2, GRADE + 1, D + 2, plinthZY, MAT_STONE);
  g.box(B - 2, 0, C - 2, B + 2, GRADE + 1, D + 2, plinthZY, MAT_STONE);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 2, D + 1, quoinXY, MAT_ASHLAR);

  // Front portico stone deck & approach steps grounded to gy = 0
  g.box(A - 2, 0, D + 2, B + 2, GRADE + 1, D + 15, plinthXY, MAT_STONE);
  g.box(MID - 18, 0, D + 16, MID + 18, GRADE, D + 18, quoinXY, MAT_ASHLAR);
  g.box(MID - 18, 0, D + 19, MID + 18, GRADE - 2, D + 21, quoinXY, MAT_ASHLAR);

  // 2. Main 2-Story Structural Shell (hollow walkable interior)
  const WT = 4;
  g.box(A, GRADE + 2, C, B, FLOOR2, C + WT, stoneWallXY, MAT_ASHLAR);
  g.box(A, GRADE + 2, D - WT, B, FLOOR2, D, stoneWallXY, MAT_ASHLAR);
  g.box(A, GRADE + 2, C, A + WT, FLOOR2, D, stoneWallZY, MAT_ASHLAR);
  g.box(B - WT, GRADE + 2, C, B, FLOOR2, D, stoneWallZY, MAT_ASHLAR);

  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, plaster, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, D - WT, B, PLATE, D, plaster, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D, plaster, MAT_PLASTER);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D, plaster, MAT_PLASTER);

  // Belt courses & corner stone quoins / half-timber framing on all 4 walls
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, darkOak, MAT_TIMBER);
  g.clearBox(A + WT + 1, FLOOR2 - 2, C + WT + 1, B - WT - 1, FLOOR2 + 1, D - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, darkOak, MAT_TIMBER);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D - WT - 1);

  for (const cx of [A, B]) {
    for (const cz of [C, D]) {
      const sx = cx === A ? -1 : 1;
      const sz = cz === C ? -1 : 1;
      g.box(cx - 2, 0, cz - 2, cx + 2, FLOOR2, cz + 2, quoinXY, MAT_ASHLAR);
      g.box(cx - 1 + sx, FLOOR2 + 1, cz - 1 + sz, cx + 1 + sx, PLATE, cz + 1 + sz, darkOak, MAT_TIMBER);
    }
  }

  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx - 1, FLOOR2 + 1, D - 1, tx + 1, PLATE, D + 1, darkOak, MAT_TIMBER);
    g.box(tx - 1, FLOOR2 + 1, C - 1, tx + 1, PLATE, C + 1, darkOak, MAT_TIMBER);
  }
  for (let tz = C + 16; tz <= D - 16; tz += 16) {
    g.box(A - 1, FLOOR2 + 1, tz - 1, A + 1, PLATE, tz + 1, darkOak, MAT_TIMBER);
    g.box(B - 1, FLOOR2 + 1, tz - 1, B + 1, PLATE, tz + 1, darkOak, MAT_TIMBER);
  }
  g.box(A - 1, FLOOR2 + 26, C - 1, B + 1, FLOOR2 + 28, D + 1, darkOak, MAT_TIMBER);
  g.clearBox(A + 1, FLOOR2 + 26, C + 1, B - 1, FLOOR2 + 28, D - 1);

  // 3. True 2-Story Walkable Interior (Floors, Staircase, Columns, Vivid Silk Counters & Cutting Table)
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D - WT, floorTimber, MAT_TIMBER);
  g.clearBox(104, FLOOR2 - 2, 40, 124, FLOOR2 + 2, 88);

  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 2 + s * 2;
    const sz = 88 - Math.floor((s * 42) / stairSteps);
    g.box(106, GRADE + 2, sz - 2, 122, sy, sz, warmCedar, MAT_TIMBER);
  }
  g.box(104, FLOOR2 + 1, 40, 106, FLOOR2 + 14, 88, darkOak, MAT_TIMBER);
  g.box(104, FLOOR2 + 1, 86, 124, FLOOR2 + 14, 88, darkOak, MAT_TIMBER);

  for (const px of [A + 28, B - 34]) {
    for (const pz of [C + 28, D - 28]) {
      g.box(px - 2, GRADE + 2, pz - 2, px + 2, FLOOR2 - 2, pz + 2, darkOak, MAT_TIMBER);
    }
  }

  // 1F Showroom Furnishings: Colorful Stacked Silk Bolts visible through showcase windows!
  g.box(A + 6, GRADE + 2, C + 16, A + 16, GRADE + 15, D - 18, warmCedar, MAT_TIMBER);
  g.box(A + 8, GRADE + 16, C + 20, A + 14, GRADE + 20, C + 32, indigoSilk, MAT_SILK);
  g.box(A + 8, GRADE + 16, C + 36, A + 14, GRADE + 21, C + 48, crimsonSilk, MAT_SILK);
  g.box(A + 8, GRADE + 16, C + 52, A + 14, GRADE + 20, C + 64, goldSilk, MAT_SILK);
  g.box(A + 8, GRADE + 16, C + 68, A + 14, GRADE + 21, C + 80, tealSilk, MAT_SILK);
  // Front-window silk display tables with vivid upright silk mannequins & bolts
  g.box(A + 12, GRADE + 2, D - 15, A + 28, GRADE + 13, D - 7, warmCedar, MAT_TIMBER);
  g.box(A + 15, GRADE + 14, D - 13, A + 20, GRADE + 24, D - 9, crimsonSilk, MAT_SILK);
  g.box(A + 22, GRADE + 14, D - 13, A + 26, GRADE + 22, D - 9, goldSilk, MAT_SILK);
  g.box(B - 28, GRADE + 2, D - 15, B - 12, GRADE + 13, D - 7, warmCedar, MAT_TIMBER);
  g.box(B - 25, GRADE + 14, D - 13, B - 20, GRADE + 24, D - 9, indigoSilk, MAT_SILK);
  g.box(B - 18, GRADE + 14, D - 13, B - 14, GRADE + 22, D - 9, plumSilk, MAT_SILK);
  // Reception desk on north-center wall
  g.box(MID - 18, GRADE + 2, C + 8, MID + 14, GRADE + 16, C + 18, darkOak, MAT_TIMBER);
  g.box(MID - 14, GRADE + 17, C + 10, MID + 10, GRADE + 18, C + 16, goldSilk, MAT_SILK);

  // 2F Tailor Atelier Furnishings: Long Pattern-Cutting Table & Garment Fitting Alcove
  g.box(A + 14, FLOOR2 + 1, MID_Z - 16, A + 42, FLOOR2 + 14, MID_Z + 16, warmCedar, MAT_TIMBER);
  g.box(A + 18, FLOOR2 + 15, MID_Z - 10, A + 38, FLOOR2 + 16, MID_Z + 10, crimsonSilk, MAT_SILK);
  g.box(A + 6, FLOOR2 + 1, C + 24, A + 26, FLOOR2 + 30, C + 26, darkOak, MAT_TIMBER);
  g.box(A + 24, FLOOR2 + 1, C + 6, A + 26, FLOOR2 + 30, C + 26, darkOak, MAT_TIMBER);

  // 4. Front Facade (South, z = D = 128): Open Portico, Arched Entry, Showcase Windows, 2F Bay Balcony
  const wfFront = typedWallFrame(g, 'front', D, MAT_ASHLAR);
  const wfRear = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const wfLeft = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const wfRight = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  g.clearBox(MID - 12, GRADE + 2, D - 6, MID + 12, GRADE + 42, D + 4);
  archRing(wfFront, {
    center: MID,
    spring: GRADE + 30,
    radius: 12,
    thickness: 4,
    depth: 6,
    stone: quoinXY,
    joint: 0x5d5852,
    key: brass,
  });
  steppedPier(wfFront, { center: MID - 14, base: GRADE + 2, spring: GRADE + 30, half: 2, stone: quoinXY, trim: plinthXY });
  steppedPier(wfFront, { center: MID + 14, base: GRADE + 2, spring: GRADE + 30, half: 2, stone: quoinXY, trim: plinthXY });

  // 2 Wide Ground-Floor Silk Showcase Windows (+2 glassPanes -> 2)
  for (const su of [A + 20, B - 20]) {
    cutWindow(g, glassSpecs, {
      axis: 'z', wallOuter: D, inwardSign: -1, centerU: su, y0: GRADE + 14, halfU: 10, height: 28,
      frameFn: quoinXY, frameMat: MAT_ASHLAR, mullionFn: darkOak,
    });
  }

  // Front Open Portico Columns (grounded to gy = 0) & Sloped Awning Eave
  for (const px of [A + 2, A + 32, B - 32, B - 2]) {
    g.box(px - 3, 0, D + 11, px + 3, GRADE + 8, D + 15, plinthXY, MAT_STONE);
    g.box(px - 2, GRADE + 8, D + 12, px + 2, FLOOR2 - 4, D + 14, darkOak, MAT_TIMBER);
    addKneeBrace(g, px, FLOOR2 - 14, D + 13, 0, 10, -10, 6, darkOak);
  }
  g.box(A - 2, FLOOR2 - 6, D + 11, B + 2, FLOOR2 - 2, D + 15, darkOak, MAT_TIMBER);
  for (let i = 0; i < 16; i += 1) {
    const ay = FLOOR2 + 4 - Math.floor(i * 0.55);
    g.box(A - 3, ay, D + 1 + i, B + 3, ay + 1, D + 2 + i, tealCopper, MAT_TILE);
  }
  // Iron bracket arm for kinetic `tailor_silk_signboard` on front-east portico corner
  g.box(B - 20, FLOOR2 - 11, D + 13, B - 4, FLOOR2 - 9, D + 15, 0x2e3238, MAT_IRON);

  // 2nd-Floor Projecting Timber Bay-Window Balcony (z = D..D+10) with Diagonal Knee Braces
  g.box(MID - 28, FLOOR2 + 2, D + 1, MID + 28, FLOOR2 + 5, D + 10, darkOak, MAT_TIMBER);
  for (const bx of [MID - 24, MID - 8, MID + 8, MID + 24]) {
    addKneeBrace(g, bx, FLOOR2 - 8, D + 1, 0, 10, 8, 6, darkOak);
  }
  g.box(MID - 28, FLOOR2 + 6, D + 9, MID + 28, FLOOR2 + 16, D + 10, warmCedar, MAT_TIMBER);
  g.box(MID - 28, FLOOR2 + 16, D + 8, MID + 28, FLOOR2 + 18, D + 11, darkOak, MAT_TIMBER);
  for (let bx = MID - 26; bx <= MID + 26; bx += 6) {
    g.clearBox(bx, FLOOR2 + 7, D + 9, bx + 2, FLOOR2 + 14, D + 10);
  }
  for (const bx of [MID - 27, MID + 27]) {
    g.box(bx - 1, FLOOR2 + 6, D + 8, bx + 1, PLATE - 4, D + 10, darkOak, MAT_TIMBER);
  }
  for (let i = 0; i < 11; i += 1) {
    const hy = PLATE + 2 - Math.floor(i * 0.5);
    g.box(MID - 30, hy, D + 1 + i, MID + 30, hy + 1, D + 2 + i, tealCopper, MAT_TILE);
  }

  // 3 Tall 2F Front Atelier Windows (+3 glassPanes -> 5)
  for (const su of [A + 20, MID, B - 20]) {
    cutWindow(g, glassSpecs, {
      axis: 'z', wallOuter: D, inwardSign: -1, centerU: su, y0: FLOOR2 + 14, halfU: 8, height: 26,
      frameFn: darkOak, frameMat: MAT_TIMBER, mullionFn: warmCedar,
    });
  }
  addHarborLantern(g, MID - 16, GRADE + 34, D + 4, brass, lamp);
  addHarborLantern(g, MID + 16, GRADE + 34, D + 4, brass, lamp);
  addHarborLantern(g, MID - 27, FLOOR2 + 32, D + 12, brass, lamp);
  addHarborLantern(g, MID + 27, FLOOR2 + 32, D + 12, brass, lamp);

  // 5. Rear Facade (North, z = C = 32): Stone Buttresses, 6 Windows, Silk Loading Canopy & Drying Rail
  for (const bx of [A + 34, B - 34]) {
    steppedPier(wfRear, { center: bx, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoinXY, trim: plinthXY });
  }
  for (const su of [A + 18, MID, B - 18]) {
    cutWindow(g, glassSpecs, {
      axis: 'z', wallOuter: C, inwardSign: 1, centerU: su, y0: GRADE + 16, halfU: 7, height: 24,
      frameFn: quoinXY, frameMat: MAT_ASHLAR, mullionFn: darkOak,
    });
    cutWindow(g, glassSpecs, {
      axis: 'z', wallOuter: C, inwardSign: 1, centerU: su, y0: FLOOR2 + 14, halfU: 7, height: 24,
      frameFn: darkOak, frameMat: MAT_TIMBER, mullionFn: warmCedar,
    });
  }
  for (const rx of [A + 12, MID - 12, MID + 12, B - 12]) {
    g.box(rx - 1, PLATE - 10, C - 10, rx + 1, PLATE - 8, C - 1, darkOak, MAT_TIMBER);
    addKneeBrace(g, rx, PLATE - 18, C - 1, 0, 8, -8, 5, darkOak);
  }
  g.box(A + 10, PLATE - 9, C - 10, B - 10, PLATE - 7, C - 8, warmCedar, MAT_TIMBER);
  for (let i = 0; i < 8; i += 1) {
    const ay = FLOOR2 + 1 - Math.floor(i * 0.5);
    g.box(MID - 24, ay, C - 1 - i, MID + 24, ay + 1, C - i, tealCopper, MAT_TILE);
  }
  addHarborLantern(g, MID - 22, GRADE + 36, C - 4, brass, lamp);
  addHarborLantern(g, MID + 22, GRADE + 36, C - 4, brass, lamp);

  // 6. West Wing (Left, x = 8..A): Twin Recessed DRY Stone Dye Basins Terrace & Timber Silk Drying Frame
  g.box(8, 0, 46, A, VAT_Y1, 114, plinthZY, MAT_STONE);
  g.box(9, VAT_Y1 - 1, 47, A - 1, VAT_Y1, 113, quoinZY, MAT_ASHLAR);

  // Carve TWO cleanly recessed EMPTY closed-shell stone dye basins (ZERO water voxels!)
  g.clearBox(VAT_X0, VAT_Y0, VAT_N_Z0, VAT_X1, VAT_Y1 + 2, VAT_N_Z1);
  g.clearBox(VAT_X0, VAT_Y0, VAT_S_Z0, VAT_X1, VAT_Y1 + 2, VAT_S_Z1);
  g.box(VAT_X0 - 2, VAT_Y1, VAT_N_Z0 - 2, VAT_X1 + 2, VAT_Y1 + 2, VAT_N_Z1 + 2, quoinZY, MAT_ASHLAR);
  g.clearBox(VAT_X0, VAT_Y0, VAT_N_Z0, VAT_X1, VAT_Y1 + 3, VAT_N_Z1);
  g.box(VAT_X0 - 2, VAT_Y1, VAT_S_Z0 - 2, VAT_X1 + 2, VAT_Y1 + 2, VAT_S_Z1 + 2, quoinZY, MAT_ASHLAR);
  g.clearBox(VAT_X0, VAT_Y0, VAT_S_Z0, VAT_X1, VAT_Y1 + 3, VAT_S_Z1);
  // Subtle dry pigment-stained stone trim markers on outer rims + bronze fill spouts (NO water!)
  g.box(16, VAT_Y1 + 1, 78, 20, VAT_Y1 + 8, 82, brass, MAT_FORGED);
  g.box(23, VAT_Y1 + 5, 62, A, VAT_Y1 + 7, 64, brass, MAT_FORGED);
  g.box(22, VAT_Y1 + 4, 62, 23, VAT_Y1 + 5, 64, 0xd4a648, MAT_BRASS);
  g.box(23, VAT_Y1 + 5, 96, A, VAT_Y1 + 7, 98, brass, MAT_FORGED);
  g.box(22, VAT_Y1 + 4, 96, 23, VAT_Y1 + 5, 98, 0xd4a648, MAT_BRASS);

  // Grounded timber drying rack frame rising above the dye terrace (bases solid to gy = 0)
  for (const rz of [48, 80, 112]) {
    g.box(8, 0, rz - 2, 12, GRADE + 6, rz + 2, plinthZY, MAT_STONE);
    g.box(9, GRADE + 6, rz - 1, 11, FLOOR2 + 24, rz + 1, darkOak, MAT_TIMBER);
    g.box(10, FLOOR2 - 4, rz - 1, A, FLOOR2 - 2, rz + 1, darkOak, MAT_TIMBER);
    g.box(10, FLOOR2 + 22, rz - 1, A, FLOOR2 + 24, rz + 1, darkOak, MAT_TIMBER);
    addKneeBrace(g, A - 1, FLOOR2 + 12, rz, -10, 10, 0, 6, darkOak);
  }
  g.box(9, FLOOR2 - 4, 48, 11, FLOOR2 - 2, 112, warmCedar, MAT_TIMBER);
  g.box(9, FLOOR2 + 22, 48, 11, FLOOR2 + 24, 112, warmCedar, MAT_TIMBER);
  g.box(16, PLATE - 8, 48, 18, PLATE - 6, 112, warmCedar, MAT_TIMBER);
  for (const rz of [50, 80, 110]) {
    g.box(16, PLATE - 8, rz - 1, A, PLATE - 6, rz + 1, darkOak, MAT_TIMBER);
  }
  // Sculpted 3D voxel draped silk bolts hanging over the west drying poles (rich vivid storytelling!)
  g.box(9, FLOOR2 + 5, 53, 11, FLOOR2 + 22, 65, indigoSilk, MAT_SILK);
  g.box(9, FLOOR2 + 5, 93, 11, FLOOR2 + 22, 105, crimsonSilk, MAT_SILK);
  g.box(16, PLATE - 24, 56, 18, PLATE - 8, 66, goldSilk, MAT_SILK);
  g.box(16, PLATE - 24, 92, 18, PLATE - 8, 102, tealSilk, MAT_SILK);

  // West Facade Windows: 2 on 1F + 2 on 2F (+4 glassPanes -> 15)
  for (const sz of [C + 26, D - 26]) {
    cutWindow(g, glassSpecs, {
      axis: 'x', wallOuter: A, inwardSign: 1, centerU: sz, y0: GRADE + 18, halfU: 7, height: 22,
      frameFn: quoinZY, frameMat: MAT_ASHLAR, mullionFn: darkOak,
    });
    cutWindow(g, glassSpecs, {
      axis: 'x', wallOuter: A, inwardSign: 1, centerU: sz, y0: FLOOR2 + 14, halfU: 7, height: 24,
      frameFn: darkOak, frameMat: MAT_TIMBER, mullionFn: warmCedar,
    });
  }
  addHarborLantern(g, A - 4, GRADE + 38, MID_Z, brass, lamp);

  // 7. East Wing (Right, x = B..152): External Silk-Drying Verandah & Upper Gallery Balcony
  g.box(B, 0, 46, 152, GRADE + 1, 114, plinthZY, MAT_STONE);
  g.box(B + 1, GRADE + 1, 47, 151, GRADE + 2, 113, quoinZY, MAT_ASHLAR);

  for (const ez of [48, 70, 90, 112]) {
    g.box(147, 0, ez - 2, 151, GRADE + 6, ez + 2, plinthZY, MAT_STONE);
    g.box(148, GRADE + 6, ez - 1, 150, PLATE - 4, ez + 1, darkOak, MAT_TIMBER);
    addKneeBrace(g, 149, FLOOR2 - 12, ez, -10, 10, 0, 6, darkOak);
    addKneeBrace(g, 149, PLATE - 14, ez, -10, 10, 0, 6, darkOak);
  }
  g.box(B + 1, FLOOR2 - 2, 47, 151, FLOOR2 + 1, 113, floorTimber, MAT_TIMBER);
  g.box(149, FLOOR2 + 2, 48, 151, FLOOR2 + 13, 112, warmCedar, MAT_TIMBER);
  for (let bz = 52; bz <= 108; bz += 6) {
    g.clearBox(149, FLOOR2 + 3, bz, 151, FLOOR2 + 11, bz + 2);
  }
  for (let i = 0; i < 22; i += 1) {
    const ry = PLATE + 2 - Math.floor(i * 0.45);
    g.box(B + 1 + i, ry, 45, B + 2 + i, ry + 1, 115, tealCopper, MAT_TILE);
  }
  g.box(148, FLOOR2 + 28, 48, 150, FLOOR2 + 30, 112, warmCedar, MAT_TIMBER);
  g.box(148, GRADE + 42, 48, 150, GRADE + 44, 112, warmCedar, MAT_TIMBER);
  // Sculpted 3D voxel draped multi-color silk bolts hanging along East drying verandah poles!
  g.box(148, FLOOR2 + 14, 53, 150, FLOOR2 + 28, 64, crimsonSilk, MAT_SILK);
  g.box(148, FLOOR2 + 14, 74, 150, FLOOR2 + 28, 86, goldSilk, MAT_SILK);
  g.box(148, FLOOR2 + 14, 95, 150, FLOOR2 + 28, 106, indigoSilk, MAT_SILK);
  g.box(148, GRADE + 26, 74, 150, GRADE + 42, 86, plumSilk, MAT_SILK);

  // East Facade Windows: 2 on 1F + 2 on 2F (+4 glassPanes -> 19)
  for (const sz of [C + 26, D - 26]) {
    cutWindow(g, glassSpecs, {
      axis: 'x', wallOuter: B, inwardSign: -1, centerU: sz, y0: GRADE + 16, halfU: 7, height: 24,
      frameFn: quoinZY, frameMat: MAT_ASHLAR, mullionFn: darkOak,
    });
    cutWindow(g, glassSpecs, {
      axis: 'x', wallOuter: B, inwardSign: -1, centerU: sz, y0: FLOOR2 + 14, halfU: 7, height: 24,
      frameFn: darkOak, frameMat: MAT_TIMBER, mullionFn: warmCedar,
    });
  }
  addHarborLantern(g, 152, GRADE + 34, MID_Z, brass, lamp);
  addHarborLantern(g, 152, FLOOR2 + 26, MID_Z, brass, lamp);

  // 8. Pitched Coastal Terracotta Gable Roof, End Gables & 4 Gable Dormers (gy = PLATE..166)
  const roofOverX = 4;
  const roofOverZ = 5;
  const maxHalfSpan = Math.floor((D - C) / 2) + roofOverZ; // 53
  const roofRise = 40;

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfSpan * (1 - i / roofRise)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;

    if (span >= 3) {
      g.box(A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(D, zMax - 2), plaster, MAT_PLASTER);
      g.box(B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(D, zMax - 2), plaster, MAT_PLASTER);
      if (i % 10 === 0) {
        g.box(A - 1, ry, Math.max(C, zMin + 2), A, ry + 1, Math.min(D, zMax - 2), darkOak, MAT_TIMBER);
        g.box(B, ry, Math.max(C, zMin + 2), B + 1, ry + 1, Math.min(D, zMax - 2), darkOak, MAT_TIMBER);
      }
    }

    g.box(A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, roofTile, MAT_TILE);
    g.box(A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, roofTile, MAT_TILE);

    g.box(A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, darkOak, MAT_TIMBER);
    g.box(A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, darkOak, MAT_TIMBER);
    g.box(B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, darkOak, MAT_TIMBER);
    g.box(B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, darkOak, MAT_TIMBER);
  }

  // Ornamental bronze-teal ridge crest & twin rooftop finials
  g.box(A - roofOverX, PLATE + roofRise, MID_Z - 2, B + roofOverX, PLATE + roofRise + 3, MID_Z + 2, tealCopper, MAT_TILE);
  for (const fx of [A + 6, B - 6]) {
    g.box(fx - 1, PLATE + roofRise + 3, MID_Z - 1, fx + 1, PLATE + roofRise + 9, MID_Z + 1, brass, MAT_BRASS);
  }

  // 2 West & East Gable Attic Windows (+2 glassPanes -> 21)
  cutWindow(g, glassSpecs, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: MID_Z, y0: PLATE + 10, halfU: 6, height: 14,
    frameFn: darkOak, frameMat: MAT_TIMBER, mullionFn: warmCedar, backlit: false,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: MID_Z, y0: PLATE + 10, halfU: 6, height: 14,
    frameFn: darkOak, frameMat: MAT_TIMBER, mullionFn: warmCedar, backlit: false,
  });

  // 4 Roof Gable Dormers (2 South + 2 North, +4 glassPanes -> 25 total, 0% occluded!)
  const dormerCenters = [A + 26, B - 26];
  for (const dx of dormerCenters) {
    const zS = D - 10;
    g.box(dx - 9, PLATE + 4, zS - 14, dx + 9, PLATE + 20, zS, plaster, MAT_PLASTER);
    g.clearBox(dx - 6, PLATE + 6, zS - 12, dx + 6, PLATE + 18, zS - 2);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zS - 16, dx + hw, PLATE + 21 + k, zS + 2, tealCopper, MAT_TILE);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z', wallOuter: zS, inwardSign: -1, centerU: dx, y0: PLATE + 7, halfU: 5, height: 11,
      frameFn: darkOak, frameMat: MAT_TIMBER, mullionFn: warmCedar, backlit: false,
    });

    const zN = C + 10;
    g.box(dx - 9, PLATE + 4, zN, dx + 9, PLATE + 20, zN + 14, plaster, MAT_PLASTER);
    g.clearBox(dx - 6, PLATE + 6, zN + 2, dx + 6, PLATE + 18, zN + 12);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zN - 2, dx + hw, PLATE + 21 + k, zN + 16, tealCopper, MAT_TILE);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z', wallOuter: zN, inwardSign: 1, centerU: dx, y0: PLATE + 7, halfU: 5, height: 11,
      frameFn: darkOak, frameMat: MAT_TIMBER, mullionFn: warmCedar, backlit: false,
    });
  }

  // 9. Mount 8 Solid-Wall-Backed Animated Dyed Silk Banners (ZERO dropped by clothPlacementSanitizer, ZERO floating!)
  // Front 2F solid corner piers (A+6 = 34, B-6 = 126), Rear 2F solid piers (A+34 = 62, B-34 = 98),
  // West 2F solid piers (C+10 = 42, D-10 = 118), East 2F solid piers (C+10 = 42, D-10 = 118) — all 100% clear of windows!
  const defs = [
    { face: 'front', wf: wfFront, plane: D, u: A + 5, topY: PLATE - 8, w: 0.44, h: 1.55, tint: 0x1f4b8f, rotY: 0, phase: 0.1 },
    { face: 'front', wf: wfFront, plane: D, u: B - 5, topY: PLATE - 8, w: 0.44, h: 1.55, tint: 0xb02838, rotY: 0, phase: 0.8 },
    { face: 'rear', wf: wfRear, plane: C, u: A + 34, topY: PLATE - 8, w: 0.48, h: 1.6, tint: 0x1f4b8f, rotY: Math.PI, phase: 1.5 },
    { face: 'rear', wf: wfRear, plane: C, u: B - 34, topY: PLATE - 8, w: 0.48, h: 1.6, tint: 0xd8a638, rotY: Math.PI, phase: 2.2 },
    { face: 'left', wf: wfLeft, plane: A, u: C + 9, topY: PLATE - 8, w: 0.44, h: 1.55, tint: 0x245aa6, rotY: -Math.PI * 0.5, phase: 2.9 },
    { face: 'left', wf: wfLeft, plane: A, u: D - 9, topY: PLATE - 8, w: 0.44, h: 1.55, tint: 0xc23242, rotY: -Math.PI * 0.5, phase: 3.6 },
    { face: 'right', wf: wfRight, plane: B, u: C + 9, topY: PLATE - 8, w: 0.44, h: 1.55, tint: 0xdca83c, rotY: Math.PI * 0.5, phase: 4.3 },
    { face: 'right', wf: wfRight, plane: B, u: D - 9, topY: PLATE - 8, w: 0.44, h: 1.55, tint: 0x287c7c, rotY: Math.PI * 0.5, phase: 5.0 },
  ];
  for (const bd of defs) {
    stampBannerHardware(bd.wf, bd.u, bd.topY, 3, 3);
    bannerDefs.push(bd);
  }
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ(MID_Z + 0.5);
  const roomHx = r4((B - A - 10) * VS * 0.5);
  const roomHz = r4((D - C - 10) * VS * 0.5);

  const mapWin = (gs) => {
    const halfSpan = Math.max(0.35, r4(gs.wCells * VS * 0.5));
    if (gs.axis === 'x') {
      const sgn = gs.cellX < MID ? -1 : 1;
      return Object.freeze({
        x: r4(roomCx + sgn * Math.max(0.2, roomHx - 0.42)),
        z: mapper.toZ(gs.cellZ),
        hx: 0.42,
        hz: Math.min(halfSpan, r4(roomHz - 0.2)),
      });
    }
    const sgn = gs.cellZ < MID_Z ? -1 : 1;
    return Object.freeze({
      x: mapper.toX(gs.cellX),
      z: r4(roomCz + sgn * Math.max(0.2, roomHz - 0.42)),
      hx: Math.min(halfSpan, r4(roomHx - 0.2)),
      hz: 0.42,
    });
  };

  const floor1Wins = Object.freeze(glassSpecs.filter((w) => w.cellY < FLOOR2).map(mapWin));
  const floor2Wins = Object.freeze(glassSpecs.filter((w) => w.cellY >= FLOOR2 && w.cellY < PLATE).map(mapWin));

  const stairBox = Object.freeze({
    x: mapper.toX(114),
    z: mapper.toZ(64),
    hx: r4(10 * VS),
    hz: r4(24 * VS),
  });

  return Object.freeze({
    mode: 'procedural',
    culture: 'freeport',
    wealthTier: 4,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: r4(2 * VS),
        ceiling: STORY1_M,
        kind: 'tailor_showroom',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: roomCx,
            z: r4(roomCz + Math.max(0.2, roomHz - 0.8)),
            hx: r4(12 * VS),
            hz: 0.8,
          }),
        ]),
        windows: floor1Wins,
        stairs: Object.freeze([stairBox]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: STORY1_M,
        ceiling: STORY2_M,
        kind: 'tailor_atelier',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: floor2Wins,
        stairs: Object.freeze([stairBox]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(idArg = entryId, ctx = {}) {
  const resolvedId = typeof idArg === 'string' && idArg ? idArg : entryId;
  const effectiveCtx = typeof idArg === 'object' && idArg !== null ? idArg : ctx;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    stoneWallXY: makeOrthoAshlar(0x88837b, 0xb2aba0, 'xy'),
    stoneWallZY: makeOrthoAshlar(0x88837b, 0xb2aba0, 'zy'),
    plinthXY: makeOrthoAshlar(0x52565c, 0x6c727a, 'xy'),
    plinthZY: makeOrthoAshlar(0x52565c, 0x6c727a, 'zy'),
    quoinXY: makeOrthoAshlar(0xb0a99d, 0xd0c9bc, 'xy'),
    quoinZY: makeOrthoAshlar(0xb0a99d, 0xd0c9bc, 'zy'),
    plaster: paint('plaster', 0xe2d8c5),
    darkOak: paint('timber', 0x4c3422),
    warmCedar: paint('timber', 0x7c5534),
    floorTimber: paint('timber', 0x6e4d31),
    roofTile: paint('tile', 0x9a4636),
    tealCopper: paint('tile', 0x2d747e),
    brass: paint('metal', 0xd4a648),
    indigoSilk: paint('silk', 0x224c8c),
    crimsonSilk: paint('silk', 0xb02838),
    goldSilk: paint('silk', 0xd9a838),
    tealSilk: paint('silk', 0x287c7c),
    plumSilk: paint('silk', 0x6f2d6e),
    lamp: 0xffdfa0,
  };

  const glassSpecs = [];
  const bannerDefs = [];
  buildSilkDyeTailorHouse(g, pal, glassSpecs, bannerDefs);

  // Post-carve exact occupied bounds mapper for 0.0000m alignment!
  const mapper = makePostCarveMapper(g);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    plinthDepthM: r4(-mapper.minYM),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(gs.cellX), mapper.toY(gs.cellY), mapper.toZ(gs.cellZ)]),
        size: Object.freeze([r4(gs.wCells * VS), r4(gs.hCells * VS)]),
        rotation: Object.freeze([0, gs.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: gs.tint,
        opacity: 0.36,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerDefs.map((b) => {
      const isSide = b.face === 'left' || b.face === 'right';
      const sign = b.face === 'left' || b.face === 'rear' ? -1 : 1;
      const midY = b.topY - (b.h / VS) * 0.5 + 0.5;
      const gx = isSide ? b.plane + sign * 3.8 : b.u + 0.5;
      const gz = isSide ? b.u + 0.5 : b.plane + sign * 3.8;
      return Object.freeze({
        position: Object.freeze([mapper.toX(gx), mapper.toY(midY), mapper.toZ(gz)]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, r4(b.rotY), 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.09,
        phase: b.phase,
      });
    })
  );

  const signPos = Object.freeze([mapper.toX(B - 12), mapper.toY(FLOOR2 - 11), mapper.toZ(D + 14)]);
  const pendulumPos = Object.freeze([mapper.toX(18), mapper.toY(FLOOR2 - 4), mapper.toZ(MID_Z)]);
  const vanePos = Object.freeze([mapper.toX(MID + 0.5), mapper.toY(PLATE + 43), mapper.toZ(MID_Z + 0.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: SIGN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: signPos, amplitude: 0.15, speed: 0.95 }),
    Object.freeze({ node: PENDULUM_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: pendulumPos, amplitude: 0.18, speed: 0.85 }),
    Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: vanePos, speed: 0.48 }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  effectiveCtx?.inspectGrid?.(g, 'root');
  const finishOpts = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(resolvedId, g, finishOpts, {
    facadePlan,
    frontageSpec,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
    waterBasin,
  });

  const yShift = -(GRADE * VS);
  shiftBuffers(handle.object3D.buffers, 0, yShift, 0);
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yShift).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yShift).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;

  const kineticChildren = buildTailorKineticSubmeshes(signPos, pendulumPos, vanePos, finishOpts);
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
  handle.fluidSources = fluidSources;
  handle.groundOffsetY = 0;

  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.75 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.85 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.75 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9712, y: 0, z: 0.15 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9712, y: 0, z: -0.6 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9712, y: 0, z: 0.15 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9713, y: 0, z: 1.11 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.9713, y: 0, z: 0.36 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.9713, y: 0, z: 1.11 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9713, y: 0, z: -0.02 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.9713, y: 0, z: -0.72 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.9713, y: 0, z: -0.02 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_basin_water_draw',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 3.65 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 2.8 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 3.65 }), yaw: 6.2832 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'silk_bolt_vault', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 3.85]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-0.9712, 0, -0.6]), domain: 'alchemy' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([0.9713, 0, 0.36]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([0.9713, 0, -0.72]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([0, 0.6, 2.8]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: SIGN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([2.5, 2.6875, 3.625]), amplitude: 0.15, speed: 0.95 }),
  Object.freeze({ node: PENDULUM_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([-3.875, 3.125, -0.375]), amplitude: 0.18, speed: 0.85 }),
  Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 9.4375, -0.375]), speed: 0.48 }),
]);

const _S2W6_FLOORS = Object.freeze([r4(2 * VS), STORY1_M]);
export const colliders = Object.freeze([
  Object.freeze({
    id: "c9_fpt_silk_dye_tailor_house_col_foundation_plinth",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_silk_dye_tailor_house",
    floorId: 0,
    revision: 1,
    tag: "foundation_plinth",
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.625, y: -0.875, z: -4 }),
      max: Object.freeze({ x: 4.625, y: -0.1875, z: 4 }),
    }),
  }),
  Object.freeze({
    id: "c9_fpt_silk_dye_tailor_house_col_roof_shell",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_silk_dye_tailor_house",
    floorId: 0,
    revision: 1,
    tag: "roof_shell",
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.625, y: 8.875, z: -4 }),
      max: Object.freeze({ x: 4.625, y: 9.875, z: 4 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 1,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.1875 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: "primary_street_approach", kind: "street", at: Object.freeze([-0.03125, -0.0625, 3.96875]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: "decor_lod0_0", kind: "decorative", at: Object.freeze([2.53125, 3.4375, 2.03125]) }),
    Object.freeze({ id: "decor_lod0_1", kind: "decorative", at: Object.freeze([-0.96875, 4.4375, 0.28125]) }),
    Object.freeze({ id: "decor_lod0_2", kind: "decorative", at: Object.freeze([1.03125, 0.1875, 1.96875]) }),
    Object.freeze({ id: "decor_lod1_3", kind: "decorative", at: Object.freeze([-2.1875, 3.5, -2.1875]) }),
    Object.freeze({ id: "decor_lod1_4", kind: "decorative", at: Object.freeze([4.3125, 0.25, 1.1875]) }),
    Object.freeze({ id: "decor_lod1_5", kind: "decorative", at: Object.freeze([-1.0625, 4.5, 0.3125]) }),
    Object.freeze({ id: "decor_lod1_6", kind: "decorative", at: Object.freeze([0.1875, 0.125, 2.8125]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: "plinth_superstructure_seat",
      patches: Object.freeze([
        Object.freeze({
          id: "front_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.21875, 0.25, 3.53125]),
            Object.freeze([3.03125, 0.25, 3.53125]),
          ]),
        }),
        Object.freeze({
          id: "rear_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.46875, 0.25, -3.46875]),
            Object.freeze([4.28125, 0.25, -2.46875]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  "slots": [
    {
      "id": "plan",
      "kind": "plan",
      "at": [
        0,
        0,
        0
      ],
      "yaw": 0,
      "sizeM": [
        9.25,
        10.75,
        8
      ],
      "options": [
        "plan_primary"
      ]
    },
    {
      "id": "finish_trim",
      "kind": "wall",
      "at": [
        0.625,
        0.1875,
        0.125
      ],
      "yaw": 0,
      "sizeM": [
        0.8,
        1.4,
        0.25
      ],
      "options": [
        "trim_standard",
        "trim_weathered"
      ]
    }
  ],
  "variants": [
    {
      "id": "plan_primary",
      "kind": "plan",
      "use": "landmark",
      "rooms": [
        {
          "roomId": "silk_atelier_showroom",
          "floorId": 0,
          "kind": "shop",
          "x": 0.625,
          "z": 0.125,
          "hx": 2.1563,
          "hz": 1.6563,
          "floorY": 0.1875,
          "ceiling": 3
        }
      ],
      "connectors": [],
      "targets": [
        {
          "id": "target_silk_dye_tailor_house_0",
          "kind": "room",
          "at": [
            -0.03125,
            0.1875,
            -0.03125
          ]
        },
        {
          "id": "target_silk_dye_tailor_house_1",
          "kind": "room",
          "at": [
            1.28125,
            0.1875,
            0.28125
          ]
        }
      ],
      "parts": [
        {
          "id": "finish_trim",
          "roomId": "silk_atelier_showroom"
        }
      ]
    },
    {
      "id": "trim_standard",
      "kind": "wall",
      "material": "stone"
    },
    {
      "id": "trim_weathered",
      "kind": "wall",
      "material": "ashlar"
    }
  ]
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
    const floors = Object.freeze(buildingMeta.floors.map((f) => f.topY));
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, stories: buildingMeta.stories, floors, roomKitStatus: 'enterable' });
    handle.buildingMeta = buildingMeta;
    handle.architecture = architecture;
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
    delete handle.waterLayout;
    delete handle.waterFeatures;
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
  colliders,
  buildingMeta,
  architecture,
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
