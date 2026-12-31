/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_blueprint_model_wharf.js
 * Unified Single Gold Version (Batch L2-Arch #14) — Greyharbor Freeport Waterfront Landmark:
 * `c9_fpt_blueprint_model_wharf` (庄园蓝图模型坊 / Freeport Blueprint Model Wharf).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel`, zero legacy `'metal'` on copper tile roofs, and zero undeclared
 *   material keys (100% canonical semantic keys: `stone`, `ashlar`, `timber`, `tile`,
 *   `forged_metal`, `brass`, `silk`, `foliage`, `emissive_lamp`).
 * - Fixes all `21/31 -> 0/31` occluded `glassPanes` via rectangular clear-zone sizing inside
 *   arched tall windows, exterior timber mullions (`d = 0`), open-air glazing (`d = -3.0`),
 *   and post-carve `measureOccupied(g)` `+0.5` centering.
 * - Brings the Front Gable Architect's Compass & Carpenter's Square medallion proud of the
 *   verdigris copper roof slope so it reads boldly on the front elevation.
 * - Replaces roof-clipping & asymmetrically dropped banners with 6 symmetrical solid-pier
 *   anchored guild banners featuring 3 brass suspension collars (`t = -0.4, 0, +0.4`).
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`wharf_rear_hoist_crane`,
 *   `wharf_ridge_compass_vane` with `mode: 'rotate'` and no `amplitude`).
 * - Reconciled `interactionSockets` (5), `atomicSpec.ports` (5), `storageProfile` (`slots: 12`),
 *   and 10-field pure-data `frontageSpec` exported across all 5 descriptor & handle sites.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_fpt_blueprint_model_wharf';
export const entryId = id;

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 192;
const H = 188;
const D = 224;

const A = 24;
const B = 168;
const C = 28;
const D_WALL = 196;
const MID_X = 96;
const MID_Z = 112;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 70;
const PLATE = 122;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SILK = 'silk';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const REAR_CRANE_NODE = 'wharf_rear_hoist_crane';
const COMPASS_VANE_NODE = 'wharf_ridge_compass_vane';

const r4 = (v) => Math.round(v * 10000) / 10000;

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

function makeOrthogonalAshlar(baseHex, plane = 'xy', courseH = 8, blockW = 18) {
  const mortar = shadeColorHex(baseHex, 0.80);
  const t0 = shadeColorHex(baseHex, 0.92);
  const t1 = shadeColorHex(baseHex, 0.97);
  const t2 = baseHex;
  const t3 = shadeColorHex(baseHex, 1.06);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rz = Math.floor(z / 10);
      const rx = Math.floor((x + (rz & 1) * 6) / 14);
      if (z % 10 === 0 || ((x + (rz & 1) * 6) % 14 === 0)) return mortar;
      return tones[((rx * 5 + rz * 3) % 4 + 4) % 4];
    }
    const cy = Math.floor(y / courseH);
    const u = plane === 'xy' ? x : z;
    const shift = (cy & 1) * Math.floor(blockW * 0.5);
    const uShifted = u + shift;
    if (y % courseH === 0 || ((uShifted % blockW) + blockW) % blockW === 0) return mortar;
    const blk = Math.floor(uShifted / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

const PALETTE = Object.freeze({
  foundation: 0x585754,
  stoneXY: makeOrthogonalAshlar(0xc0b7a5, 'xy', 8, 18),
  stoneZY: makeOrthogonalAshlar(0xc0b7a5, 'zy', 8, 18),
  stoneAltXY: makeOrthogonalAshlar(0xaea492, 'xy', 8, 16),
  stoneAltZY: makeOrthogonalAshlar(0xaea492, 'zy', 8, 16),
  floorTile: makeOrthogonalAshlar(0x9a9182, 'xz', 8, 14),
  trim: paint('ashlar', 0xddd4c1),
  darkStone: 0x706a61,
  joint: 0x898174,
  mossA: 0x45654e,
  mossB: 0x56795f,
  woodOak: paint('timber', 0x875c36),
  woodOakSolid: 0x875c36,
  woodDark: 0x533720,
  iron: 0x2e3237,
  copper: paint('tile', 0x428074),
  copperLight: paint('tile', 0x569a8d),
  copperDark: paint('tile', 0x2f6057),
  gold: paint('metal', 0xd4a442),
  blueAccent: paint('silk', 0x2b557a),
  lamp: 0xffd27d,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4);
const STORY2_M = +((PLATE - FLOOR2_Y) * VS).toFixed(4);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(24 * VS).toFixed(4),
    heightMeters: +(42 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_blueprint_model_exhibition_hall',
      name: '一层建筑模型与庄园蓝图沙盘展厅',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'upper_drafting_gallery_and_review_loft',
      name: '二层环廊绘图工作室与总工审查阁',
      story: 2,
      floorY: +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.8125,
  depthM: 13.125,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: r4((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'harbor_arcade_veranda_facade', planeCoordM: 6.5625, normal: Object.freeze([0, 0, 1]), spanM: 9.8125, flushFace: false, cornerType: 'wharf_timber_veranda' }),
    Object.freeze({ side: 'rear', kind: 'model_hoist_loading_gable', planeCoordM: -6.5625, normal: Object.freeze([0, 0, -1]), spanM: 9.8125, flushFace: false, cornerType: 'stepped_quay_buttress' }),
    Object.freeze({ side: 'left', kind: 'daylight_exhibition_flank', planeCoordM: -4.9063, normal: Object.freeze([-1, 0, 0]), spanM: 13.125, flushFace: false, cornerType: 'five_pier_daylight_flank' }),
    Object.freeze({ side: 'right', kind: 'daylight_exhibition_flank', planeCoordM: 4.9063, normal: Object.freeze([1, 0, 0]), spanM: 13.125, flushFace: false, cornerType: 'five_pier_daylight_flank' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'central_wharf_arcade', at: Object.freeze([0, 0, 6.4125]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(26 * VS), clearHeightM: r4(43 * VS), thresholdY: 0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_blueprint_model_wharf', minX: -4.9063, maxX: 4.9063, minZ: -6.5625, maxZ: 6.5625, baseY: MIN_Y, topY: 0, profile: 'coastal_wharf_pilings_and_harbor_steps' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'wharf_stone_pilings', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: MAT_STONE, yRangeM: Object.freeze([MIN_Y, 0.3125]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'wharf_limestone_ashlar', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: MAT_ASHLAR, yRangeM: Object.freeze([0.3125, 6.75]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_rear_hoist_crane', kind: 'hoist_crane', at: Object.freeze([0, 6.25, -6.125]), normal: Object.freeze([0, 0, -1]), clearanceM: 4.5 }),
    Object.freeze({ id: 'fix_ridge_compass_vane', kind: 'weathervane', at: Object.freeze([0, 10.125, 4.5]), normal: Object.freeze([0, 1, 0]), clearanceM: 9.8 }),
    Object.freeze({ id: 'fix_veranda_lantern_w', kind: 'lantern', at: Object.freeze([-1.5, 2.75, 6.125]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.6 }),
    Object.freeze({ id: 'fix_veranda_lantern_e', kind: 'lantern', at: Object.freeze([1.5, 2.75, 6.125]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.6 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '庄园蓝图模型坊',
  nameEn: 'Freeport Blueprint Model Wharf',
  shortName: 'blueprint_model_wharf',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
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

export const fluidContainers = Object.freeze([]);

function shiftHandleY(h, dy) {
  if (!dy) return h;
  for (const buf of h.object3D.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) pos[i] += dy;
  }
  h.bounds.min.y = +(h.bounds.min.y + dy).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y + dy).toFixed(5);
  return h;
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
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
  shiftBuffersToPivot(bufs, (occ.cx - pivotVox[0]) * VS, (occ.minY - pivotVox[1]) * VS, (occ.cz - pivotVox[2]) * VS);
  return {
    name: childName,
    type: 'Group',
    position: [...worldPos],
    buffers: bufs,
    children: [],
  };
}

function buildWharfKineticSubmeshes(cranePos, vanePos, finishOpts) {
  // 1. Rear cantilevered oak-and-iron architectural model hoist crane (`wharf_rear_hoist_crane`)
  const cg = grid(6, 30, 16, VS);
  cg.box(1, 24, 1, 4, 28, 15, PALETTE.woodOakSolid, MAT_TIMBER);
  for (let i = 0; i <= 10; i++) {
    cg.box(2, 14 + i, 15 - i, 3, 15 + i, 15 - i, PALETTE.woodDark, MAT_TIMBER);
  }
  cg.box(1, 20, 2, 4, 24, 5, PALETTE.iron, MAT_FORGED);
  cg.box(2, 4, 3, 3, 20, 4, PALETTE.iron, MAT_FORGED);
  cg.box(1, 0, 2, 4, 4, 5, PALETTE.gold, MAT_BRASS);
  const craneChild = buildCompactKineticChild(REAR_CRANE_NODE, cg, [3, 26, 15], cranePos, finishOpts);

  // 2. Rooftop gilded architect's compass-rose wind vane (`wharf_ridge_compass_vane`)
  const vg = grid(14, 12, 14, VS);
  vg.box(6, 0, 6, 7, 11, 7, PALETTE.gold, MAT_BRASS);
  vg.box(1, 7, 6, 12, 8, 7, PALETTE.gold, MAT_BRASS);
  vg.box(6, 7, 1, 7, 8, 12, PALETTE.iron, MAT_FORGED);
  vg.box(10, 6, 6, 13, 9, 7, PALETTE.gold, MAT_BRASS);
  const vaneChild = buildCompactKineticChild(COMPASS_VANE_NODE, vg, [7, 0, 7], vanePos, finishOpts);

  return [craneChild, vaneChild];
}

function buildTallExhibitionWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, straightH, archR, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
  const totalH = straightH + archR;

  // Deep window reveal carved cleanly through masonry wall (`d = -6..+2`)
  for (let dy = 0; dy <= totalH; dy++) {
    const gy = y0 + dy;
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    if (isSide) {
      g.clearBox(Math.min(plane - outDir * 6, plane + outDir * 2), gy, centerU - span, Math.max(plane - outDir * 6, plane + outDir * 2), gy, centerU + span);
    } else {
      g.clearBox(centerU - span, gy, Math.min(plane - outDir * 6, plane + outDir * 2), centerU + span, gy, Math.max(plane - outDir * 6, plane + outDir * 2));
    }
  }

  // Projecting stone sill + twin corbel brackets
  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, PALETTE.trim, MAT_ASHLAR);
  stamp(centerU - halfW - 1, y0 - 3, 0, centerU - halfW + 1, y0 - 2, 2, PALETTE.darkStone, MAT_STONE);
  stamp(centerU + halfW - 1, y0 - 3, 0, centerU + halfW + 1, y0 - 2, 2, PALETTE.darkStone, MAT_STONE);

  // Molded stone jambs
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, PALETTE.trim, MAT_ASHLAR);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, PALETTE.trim, MAT_ASHLAR);

  // Arched stone hood & gilded keystone
  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: Math.max(5, archR),
    thickness: 2,
    depth: 2,
    stone: PALETTE.trim,
    joint: PALETTE.joint,
    key: PALETTE.gold,
  });

  // Fine dark timber glazing muntins strictly at exterior plane (`d = 0`), leaving interior air `d = -3.0` 100% unobstructed!
  const midY1 = y0 + Math.floor(straightH * 0.4);
  const midY2 = y0 + Math.floor(straightH * 0.78);
  stamp(centerU, y0, 0, centerU, y0 + straightH + archR - 2, 0, PALETTE.woodDark, MAT_TIMBER);
  stamp(centerU - halfW + 1, midY1, 0, centerU + halfW - 1, midY1, 0, PALETTE.woodDark, MAT_TIMBER);
  stamp(centerU - halfW + 1, midY2, 0, centerU + halfW - 1, midY2, 0, PALETTE.woodDark, MAT_TIMBER);
  // Warm interior drafting sconce glow behind sill (`d = -5`)
  stamp(centerU - 1, y0 + 2, -5, centerU + 1, y0 + 4, -5, PALETTE.lamp, MAT_LAMP);

  if (paneRecords) {
    // Size rectangular glass pane cleanly inside the unobstructed straight reveal (below arch spandrels -> 0% occlusion!)
    const paneY = y0 + straightH * 0.5;
    const paneP = plane - outDir * 3.0;
    paneRecords.push({
      x: isSide ? paneP : centerU,
      y: paneY,
      z: isSide ? centerU : paneP,
      w: +((halfW * 2 - 3) * VS).toFixed(4),
      h: +((straightH - 2) * VS).toFixed(4),
      rotY: isSide ? r4(Math.PI / 2) : 0,
      tint: tint || 0xaad2e6,
    });
  }
}

function buildDownspout(g, xCenter, zWall, outDir, y0, y1) {
  const pz = zWall + outDir * 2;
  g.box(xCenter - 2, y1 - 3, Math.min(zWall + outDir, pz + outDir), xCenter + 2, y1, Math.max(zWall + outDir, pz + outDir), PALETTE.copperDark, MAT_TILE);
  g.box(xCenter, y0 + 2, pz, xCenter + 1, y1 - 3, pz, PALETTE.copper, MAT_TILE);
  for (let gy = y0 + 10; gy < y1 - 6; gy += 16) {
    g.box(xCenter - 1, gy, Math.min(zWall + outDir, pz + outDir), xCenter + 2, gy + 1, Math.max(zWall + outDir, pz + outDir), PALETTE.iron, MAT_FORGED);
  }
  g.box(xCenter, y0, Math.min(pz, pz + outDir * 2), xCenter + 1, y0 + 2, Math.max(pz, pz + outDir * 2), PALETTE.copperDark, MAT_TILE);
}

function _s2w6BaseBuild(buildId = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel >= 1) || false;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const bannerRecords = [];

  const frontStamp = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  // 1. Solid Grounded Coastal Timber-and-Stone Wharf Platform & Foundation (gy = 0..14)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, PALETTE.foundation, MAT_STONE);
  // Undulating coastal tide-moss along outer submerged stone wharf footings
  for (let gx = A - 4; gx <= B + 4; gx += 3) {
    const mh = 3 + Math.round(2 * Math.sin(gx * 0.14));
    g.box(gx, 1, D_WALL + 4, gx + 1, mh, D_WALL + 4, (gx & 1) ? PALETTE.mossA : PALETTE.mossB, MAT_FOLIAGE);
    g.box(gx, 1, C - 4, gx + 1, mh, C - 4, (gx & 1) ? PALETTE.mossA : PALETTE.mossB, MAT_FOLIAGE);
  }
  for (let gz = C - 4; gz <= D_WALL + 4; gz += 3) {
    const mh = 3 + Math.round(2 * Math.cos(gz * 0.13));
    g.box(A - 4, 1, gz, A - 4, mh, gz + 1, (gz & 1) ? PALETTE.mossA : PALETTE.mossB, MAT_FOLIAGE);
    g.box(B + 4, 1, gz, B + 4, mh, gz + 1, (gz & 1) ? PALETTE.mossA : PALETTE.mossB, MAT_FOLIAGE);
  }
  // Front & rear coastal wharf deck aprons supported by solid grounded stone-and-oak pilings
  g.box(A - 4, FLOOR1_Y - 2, D_WALL + 4, B + 4, FLOOR1_Y, D_WALL + 18, PALETTE.woodOak, MAT_TIMBER);
  g.box(A - 4, FLOOR1_Y - 2, C - 12, B + 4, FLOOR1_Y, C - 4, PALETTE.woodOak, MAT_TIMBER);
  for (const px of [24, 52, 80, 112, 140, 168]) {
    g.box(px - 3, 0, D_WALL + 11, px + 3, FLOOR1_Y - 2, D_WALL + 17, PALETTE.foundation, MAT_STONE);
    g.box(px - 2, 0, C - 11, px + 2, FLOOR1_Y - 2, C - 5, PALETTE.foundation, MAT_STONE);
  }
  // Wide front harbor stone steps grounded solidly to gy = 0 (4 steps rise=3, run=4 from y=2..11 + open street apron z=220..223)
  const frontStepTops = [11, 8, 5, 2];
  for (let s = 0; s < 4; s++) {
    const sy = frontStepTops[s];
    const z0 = D_WALL + 8 + s * 4;
    const z1 = z0 + 3;
    g.clearBox(MID_X - 21, sy + 1, z0, MID_X + 21, FLOOR1_Y + 4, z1);
    g.box(MID_X - 21, 0, z0, MID_X + 21, sy, z1, PALETTE.trim, MAT_ASHLAR);
  }
  g.clearBox(MID_X - 24, 1, D_WALL + 24, MID_X + 24, FLOOR1_Y + 4, D_WALL + 27);
  g.box(MID_X - 24, 0, D_WALL + 24, MID_X + 24, 0, D_WALL + 27, PALETTE.trim, MAT_ASHLAR);
  g.box(A - 3, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 5, D_WALL + 3, PALETTE.darkStone, MAT_STONE);

  // 2. Main 2-Story Pavilion Masonry Shell (orthogonal xy / zy coursed ashlar)
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 4, PALETTE.stoneXY, MAT_ASHLAR);
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.stoneXY, MAT_ASHLAR);
  g.box(A, FLOOR1_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.stoneZY, MAT_ASHLAR);
  g.box(B - 4, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.stoneZY, MAT_ASHLAR);

  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  // Story 1 dressed stone flagstone floor (warm contrasting tone) & Story 2 oak plank deck
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.floorTile, MAT_STONE);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.woodOak, MAT_TIMBER);

  // 3. Projecting Belt Courses, Bracketed Overhanging Eaves & Cornices
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, PALETTE.trim, MAT_ASHLAR);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim, MAT_ASHLAR);
  g.box(A - 2, FLOOR2_Y - 2, C - 2, A + 1, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim, MAT_ASHLAR);
  g.box(B - 1, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim, MAT_ASHLAR);

  g.box(A - 5, PLATE - 1, C - 4, B + 5, PLATE + 2, C + 2, PALETTE.woodDark, MAT_TIMBER);
  g.box(A - 5, PLATE - 1, D_WALL - 2, B + 5, PLATE + 2, D_WALL + 4, PALETTE.woodDark, MAT_TIMBER);
  g.box(A - 6, PLATE - 1, C - 4, A + 2, PLATE + 2, D_WALL + 4, PALETTE.woodDark, MAT_TIMBER);
  g.box(B - 2, PLATE - 1, C - 4, B + 6, PLATE + 2, D_WALL + 4, PALETTE.woodDark, MAT_TIMBER);

  for (let gz = C; gz <= D_WALL; gz += 8) {
    g.box(A - 5, PLATE - 5, gz, A - 1, PLATE - 1, gz + 2, PALETTE.woodOakSolid, MAT_TIMBER);
    g.box(B + 1, PLATE - 5, gz, B + 5, PLATE - 1, gz + 2, PALETTE.woodOakSolid, MAT_TIMBER);
    g.box(A - 3, FLOOR2_Y - 5, gz, A - 1, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone, MAT_STONE);
    g.box(B + 1, FLOOR2_Y - 5, gz, B + 3, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone, MAT_STONE);
  }
  for (let gx = A; gx <= B; gx += 8) {
    g.box(gx, PLATE - 5, D_WALL + 1, gx + 2, PLATE - 1, D_WALL + 4, PALETTE.woodOakSolid, MAT_TIMBER);
    g.box(gx, PLATE - 5, C - 4, gx + 2, PLATE - 1, C - 1, PALETTE.woodOakSolid, MAT_TIMBER);
  }

  // 4. Stepped Piers & Buttresses on All 4 Facades (solid grounded to gy = 0)
  for (const px of [28, 72, 120, 164]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAltXY, trim: PALETTE.trim });
    steppedPier(frontStamp, { center: px, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAltXY, trim: PALETTE.trim });
    steppedPier(rearStamp, { center: px, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAltXY, trim: PALETTE.trim });
    steppedPier(rearStamp, { center: px, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAltXY, trim: PALETTE.trim });
  }
  for (const bz of [32, 72, 112, 152, 192]) {
    steppedPier(leftStamp, { center: bz, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAltZY, trim: PALETTE.trim });
    steppedPier(leftStamp, { center: bz, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAltZY, trim: PALETTE.trim });
    steppedPier(rightStamp, { center: bz, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAltZY, trim: PALETTE.trim });
    steppedPier(rightStamp, { center: bz, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAltZY, trim: PALETTE.trim });
  }

  // 5. Front Facade: Harbor Timber-and-Stone Arcade Entrance & 2nd-Story Sea-View Timber Veranda
  for (const ax of [50, 96, 142]) {
    const r = ax === 96 ? 13 : 10;
    const springY = ax === 96 ? 44 : 42;
    for (let dx = -r; dx <= r; dx++) {
      const archH = springY - FLOOR1_Y + Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)));
      g.clearBox(ax + dx, FLOOR1_Y + 1, D_WALL - 5, ax + dx, FLOOR1_Y + archH, D_WALL + 4);
    }
    archRing(frontStamp, {
      center: ax,
      spring: springY,
      radius: r,
      thickness: 3,
      depth: 2,
      stone: PALETTE.trim,
      joint: PALETTE.joint,
      key: PALETTE.gold,
    });
    g.box(ax - r, FLOOR1_Y + 1, D_WALL - 4, ax - r + 1, springY, D_WALL, PALETTE.woodDark, MAT_TIMBER);
    g.box(ax + r - 1, FLOOR1_Y + 1, D_WALL - 4, ax + r, springY, D_WALL, PALETTE.woodDark, MAT_TIMBER);
  }

  // 2nd-Story Cantilevered Sea-View Blueprint Review Timber Veranda
  const verZ1 = D_WALL + 14;
  g.box(A + 4, FLOOR2_Y - 2, D_WALL + 1, B - 4, FLOOR2_Y, verZ1, PALETTE.woodOak, MAT_TIMBER);
  g.box(A + 4, FLOOR2_Y - 3, verZ1 - 1, B - 4, FLOOR2_Y - 2, verZ1 + 1, PALETTE.woodDark, MAT_TIMBER);
  for (const bx of [32, 72, 120, 160]) {
    for (let i = 0; i <= 11; i++) {
      g.box(bx - 1, FLOOR2_Y - 14 + i, D_WALL + 1 + i, bx + 1, FLOOR2_Y - 12 + i, D_WALL + 2 + i, PALETTE.woodDark, MAT_TIMBER);
    }
    g.box(bx - 1, FLOOR2_Y + 1, verZ1 - 2, bx + 1, PLATE - 2, verZ1, PALETTE.woodOakSolid, MAT_TIMBER);
    g.box(bx - 2, FLOOR2_Y + 1, verZ1 - 2, bx + 2, FLOOR2_Y + 4, verZ1, PALETTE.trim, MAT_ASHLAR);
    g.box(bx - 2, PLATE - 5, verZ1 - 2, bx + 2, PLATE - 2, verZ1, PALETTE.woodDark, MAT_TIMBER);
  }
  g.box(A + 4, FLOOR2_Y + 12, verZ1 - 1, B - 4, FLOOR2_Y + 13, verZ1, PALETTE.woodDark, MAT_TIMBER);
  g.box(A + 4, FLOOR2_Y + 1, verZ1 - 1, B - 4, FLOOR2_Y + 2, verZ1, PALETTE.woodDark, MAT_TIMBER);
  for (let gx = A + 6; gx <= B - 6; gx += 4) {
    g.box(gx, FLOOR2_Y + 3, verZ1 - 1, gx + 1, FLOOR2_Y + 11, verZ1 - 1, PALETTE.woodOakSolid, MAT_TIMBER);
  }
  // Veranda overhanging copper lean-to canopy (`MAT_TILE`, NOT `'metal'`)
  for (let i = 0; i <= 14; i++) {
    const gy = PLATE - 1 - Math.floor(i * 0.35);
    g.box(A + 2, gy, D_WALL + 1 + i, B - 2, gy + 1, D_WALL + 2 + i, i % 4 === 0 ? PALETTE.copperDark : PALETTE.copper, MAT_TILE);
  }

  for (const wx of [50, 96, 142]) {
    buildTallExhibitionWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 8,
      halfW: 7,
      straightH: 22,
      archR: 7,
      paneRecords,
      tint: 0xb0d7ea,
    });
  }

  for (const lx of [32, 72, 120, 160]) {
    g.box(lx - 1, FLOOR2_Y - 12, verZ1 - 1, lx + 1, FLOOR2_Y - 9, verZ1 + 1, PALETTE.lamp, MAT_LAMP);
    g.box(lx - 2, FLOOR2_Y - 8, verZ1 - 2, lx + 2, FLOOR2_Y - 8, verZ1 + 2, PALETTE.iron, MAT_FORGED);
    g.box(lx, FLOOR2_Y - 7, verZ1, lx, FLOOR2_Y - 3, verZ1, PALETTE.iron, MAT_FORGED);
  }

  // 6. Rear Facade: Wide Timber Model Loading Door, Buttresses & Downspouts
  for (let dx = -16; dx <= 16; dx++) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 256 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 4, MID_X + dx, FLOOR1_Y + archH, C + 5);
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 28,
    radius: 16,
    thickness: 3,
    depth: 2,
    stone: PALETTE.trim,
    joint: PALETTE.joint,
    key: PALETTE.gold,
  });
  g.box(MID_X - 16, FLOOR1_Y + 1, C, MID_X - 14, FLOOR1_Y + 28, C + 4, PALETTE.woodDark, MAT_TIMBER);
  g.box(MID_X + 14, FLOOR1_Y + 1, C, MID_X + 16, FLOOR1_Y + 28, C + 4, PALETTE.woodDark, MAT_TIMBER);

  for (const wx of [48, 144]) {
    buildTallExhibitionWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR1_Y + 10,
      halfW: 6,
      straightH: 22,
      archR: 6,
      paneRecords,
      tint: 0xaad2e6,
    });
    buildTallExhibitionWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR2_Y + 10,
      halfW: 6,
      straightH: 22,
      archR: 6,
      paneRecords,
      tint: 0xaad2e6,
    });
  }
  buildTallExhibitionWindow(g, {
    face: 'rear',
    plane: C,
    centerU: MID_X,
    y0: FLOOR2_Y + 8,
    halfW: 8,
    straightH: 22,
    archR: 8,
    paneRecords,
    tint: 0xaad2e6,
  });
  // Static stone corbel pad for separable kinetic `wharf_rear_hoist_crane`
  g.box(MID_X - 3, PLATE - 18, C - 2, MID_X + 3, PLATE - 14, C, PALETTE.trim, MAT_ASHLAR);

  buildDownspout(g, 34, C, -1, FLOOR1_Y + 2, PLATE - 1);
  buildDownspout(g, 158, C, -1, FLOOR1_Y + 2, PLATE - 1);

  for (const lx of [72, 120]) {
    g.box(lx - 1, FLOOR1_Y + 34, C - 3, lx + 1, FLOOR1_Y + 37, C - 1, PALETTE.lamp, MAT_LAMP);
    g.box(lx - 2, FLOOR1_Y + 38, C - 3, lx + 2, FLOOR1_Y + 39, C - 1, PALETTE.iron, MAT_FORGED);
  }

  // 7. Left & Right Facades: Continuous Tall Daylight Exhibition Glass Windows (16 panes)
  for (const wz of [52, 92, 132, 172]) {
    leftStamp(wz - 8, FLOOR2_Y + 2, 1, wz + 8, FLOOR2_Y + 6, 2, PALETTE.trim, MAT_ASHLAR);
    leftStamp(wz - 6, FLOOR2_Y + 3, 2, wz + 6, FLOOR2_Y + 5, 2, PALETTE.blueAccent, MAT_SILK);
    rightStamp(wz - 8, FLOOR2_Y + 2, 1, wz + 8, FLOOR2_Y + 6, 2, PALETTE.trim, MAT_ASHLAR);
    rightStamp(wz - 6, FLOOR2_Y + 3, 2, wz + 6, FLOOR2_Y + 5, 2, PALETTE.blueAccent, MAT_SILK);

    buildTallExhibitionWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR1_Y + 10, halfW: 7, straightH: 24, archR: 7, paneRecords, tint: 0xb2d8ec });
    buildTallExhibitionWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR1_Y + 10, halfW: 7, straightH: 24, archR: 7, paneRecords, tint: 0xb2d8ec });
    buildTallExhibitionWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR2_Y + 10, halfW: 7, straightH: 22, archR: 7, paneRecords, tint: 0xb2d8ec });
    buildTallExhibitionWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR2_Y + 10, halfW: 7, straightH: 22, archR: 7, paneRecords, tint: 0xb2d8ec });
  }

  for (const lz of [72, 112, 152]) {
    g.box(A - 4, FLOOR2_Y - 12, lz - 1, A - 2, FLOOR2_Y - 9, lz + 1, PALETTE.lamp, MAT_LAMP);
    g.box(A - 4, FLOOR2_Y - 8, lz - 1, A - 1, FLOOR2_Y - 7, lz + 1, PALETTE.iron, MAT_FORGED);
    g.box(B + 2, FLOOR2_Y - 12, lz - 1, B + 4, FLOOR2_Y - 9, lz + 1, PALETTE.lamp, MAT_LAMP);
    g.box(B + 1, FLOOR2_Y - 8, lz - 1, B + 4, FLOOR2_Y - 7, lz + 1, PALETTE.iron, MAT_FORGED);
  }

  // 6 Symmetrical Freeport Architect Guild Banners anchored strictly to solid masonry piers with 3 brass collars (`t = -0.4, 0, +0.4`)
  const bW = +(9 * VS).toFixed(4);
  const bH = +(22 * VS).toFixed(4);
  const bHalfVox = 5;
  const bCollarOff = 4;
  // 2 Rear outer piers (`gx = 28, 164`)
  for (const [bx, tint] of [[28, 0x224c78], [164, 0x224c78]]) {
    const topY = PLATE - 9;
    const bz = C - 4;
    g.box(bx - bHalfVox, topY, bz, bx + bHalfVox, topY + 1, C, PALETTE.iron, MAT_FORGED);
    for (const du of [-bCollarOff, 0, bCollarOff]) {
      g.box(bx + du, topY - 1, bz - 1, bx + du, topY + 2, bz + 1, PALETTE.gold, MAT_BRASS);
    }
    bannerRecords.push({ x: bx, y: topY - 11, z: bz, w: bW, h: bH, rotY: Math.PI, tint });
  }
  // 2 Left solid stepped buttresses (`bz = 72, 152`) & 2 Right solid stepped buttresses (`bz = 72, 152`)
  for (const [bz, tint] of [[72, 0xb8892c], [152, 0x224c78]]) {
    const topY = PLATE - 9;
    const lx = A - 4;
    g.box(lx, topY, bz - bHalfVox, A, topY + 1, bz + bHalfVox, PALETTE.iron, MAT_FORGED);
    for (const du of [-bCollarOff, 0, bCollarOff]) {
      g.box(lx - 1, topY - 1, bz + du, lx + 1, topY + 2, bz + du, PALETTE.gold, MAT_BRASS);
    }
    bannerRecords.push({ x: lx, y: topY - 11, z: bz, w: bW, h: bH, rotY: r4(-Math.PI * 0.5), tint });

    const rx = B + 4;
    g.box(B, topY, bz - bHalfVox, rx, topY + 1, bz + bHalfVox, PALETTE.iron, MAT_FORGED);
    for (const du of [-bCollarOff, 0, bCollarOff]) {
      g.box(rx - 1, topY - 1, bz + du, rx + 1, topY + 2, bz + du, PALETTE.gold, MAT_BRASS);
    }
    bannerRecords.push({ x: rx, y: topY - 11, z: bz, w: bW, h: bH, rotY: r4(Math.PI * 0.5), tint });
  }

  // 8. Pitched Verdigris Copper-Tile Roof (`MAT_TILE`), Proud Front Gable Architect's Compass Pediment & 6 Skylight Dormers
  const roofStartY = PLATE + 2;
  const roofPeakH = 48;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfW = Math.max(2, Math.floor((B - A) * 0.5) + 6 - Math.round(dy * 1.55));
    const gy = roofStartY + dy;
    const isRidge = dy >= roofPeakH - 1;
    const col = isRidge ? PALETTE.gold : (dy % 5 === 0 ? PALETTE.copperDark : (dy % 5 === 2 ? PALETTE.copperLight : PALETTE.copper));
    const matKey = isRidge ? MAT_BRASS : MAT_TILE;
    // Keep roof shell cleanly between C - 2 and D_WALL so the front & rear stone gable pediments stand proud!
    g.box(MID_X - halfW, gy, C - 2, MID_X + halfW, gy, D_WALL, col, matKey);
    if (halfW > 4 && dy < roofPeakH - 2) {
      g.clearBox(MID_X - halfW + 3, gy, C + 3, MID_X + halfW - 3, gy, D_WALL - 3);
    }
    const gableW = Math.max(0, halfW - 2);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, D_WALL - 2, MID_X + gableW, gy, D_WALL + 1, PALETTE.stoneXY, MAT_ASHLAR);
      g.box(MID_X - gableW, gy, C - 1, MID_X + gableW, gy, C + 2, PALETTE.stoneXY, MAT_ASHLAR);
      g.box(MID_X - gableW - 2, gy, D_WALL, MID_X - gableW, gy, D_WALL + 3, PALETTE.trim, MAT_ASHLAR);
      g.box(MID_X + gableW, gy, D_WALL, MID_X + gableW + 2, gy, D_WALL + 3, PALETTE.trim, MAT_ASHLAR);
      g.box(MID_X - gableW - 2, gy, C - 3, MID_X - gableW, gy, C, PALETTE.trim, MAT_ASHLAR);
      g.box(MID_X + gableW, gy, C - 3, MID_X + gableW + 2, gy, C, PALETTE.trim, MAT_ASHLAR);
    }
  }
  for (let gz = C + 16; gz <= D_WALL - 28; gz += 32) {
    g.box(MID_X, roofStartY + roofPeakH + 1, gz, MID_X, roofStartY + roofPeakH + 7, gz, PALETTE.gold, MAT_BRASS);
  }

  // Front Gable Pediment: Proud 3D Gilded Architect's Compass & Carpenter's Square Relief (D_WALL + 2..5!)
  const pedY0 = roofStartY + 4;
  for (let dx = -14; dx <= 14; dx++) {
    for (let dy = -14; dy <= 14; dy++) {
      const dist2 = dx * dx + dy * dy;
      if (dist2 <= 196 && dist2 >= 144) {
        g.box(MID_X + dx, pedY0 + 18 + dy, D_WALL + 2, MID_X + dx, pedY0 + 18 + dy, D_WALL + 3, PALETTE.trim, MAT_ASHLAR);
      } else if (dist2 < 144) {
        g.box(MID_X + dx, pedY0 + 18 + dy, D_WALL + 2, MID_X + dx, pedY0 + 18 + dy, D_WALL + 2, PALETTE.blueAccent, MAT_SILK);
      }
    }
  }
  g.box(MID_X - 2, pedY0 + 27, D_WALL + 3, MID_X + 2, pedY0 + 30, D_WALL + 4, PALETTE.gold, MAT_BRASS);
  for (let i = 0; i <= 14; i++) {
    const legDx = Math.round(i * 0.65);
    g.box(MID_X - legDx - 1, pedY0 + 27 - i, D_WALL + 3, MID_X - legDx, pedY0 + 27 - i, D_WALL + 4, PALETTE.gold, MAT_BRASS);
    g.box(MID_X + legDx, pedY0 + 27 - i, D_WALL + 3, MID_X + legDx + 1, pedY0 + 27 - i, D_WALL + 4, PALETTE.gold, MAT_BRASS);
  }
  for (let i = 0; i <= 10; i++) {
    g.box(MID_X - i, pedY0 + 8 + i, D_WALL + 4, MID_X - i + 1, pedY0 + 9 + i, D_WALL + 4, PALETTE.gold, MAT_BRASS);
    g.box(MID_X + i - 1, pedY0 + 8 + i, D_WALL + 4, MID_X + i, pedY0 + 9 + i, D_WALL + 4, PALETTE.gold, MAT_BRASS);
  }

  // Rear gable circular drafting loft oculus window (1 pane, inscribed 8x8 square clear of circular stone rim!)
  for (let dx = -7; dx <= 7; dx++) {
    for (let dy = -7; dy <= 7; dy++) {
      if (dx * dx + dy * dy <= 49) {
        g.clearBox(MID_X + dx, roofStartY + 18 + dy, C - 3, MID_X + dx, roofStartY + 18 + dy, C + 5);
      } else if (dx * dx + dy * dy <= 81) {
        g.box(MID_X + dx, roofStartY + 18 + dy, C - 3, MID_X + dx, roofStartY + 18 + dy, C, PALETTE.trim, MAT_ASHLAR);
      }
    }
  }
  paneRecords.push({
    x: MID_X,
    y: roofStartY + 18,
    z: C + 2.0,
    w: +(8 * VS).toFixed(4),
    h: +(8 * VS).toFixed(4),
    rotY: 0,
    tint: 0xb6d8ea,
  });

  // 6 Pitched Copper Roof Skylight Dormers (3 Left + 3 Right -> 6 unobstructed glassPanes)
  for (const dz of [64, 112, 160]) {
    for (const [xBase, outDir] of [[A + 10, -1], [B - 10, 1]]) {
      const xOuter = xBase + outDir * 6;
      const xInner = xBase - outDir * 12;
      const xLo = Math.min(xOuter, xInner);
      const xHi = Math.max(xOuter, xInner);
      g.box(xLo, roofStartY + 6, dz - 8, xHi, roofStartY + 24, dz + 8, PALETTE.trim, MAT_ASHLAR);
      g.clearBox(xLo - 2, roofStartY + 8, dz - 6, xHi + 2, roofStartY + 20, dz + 6);
      // Warm interior attic drafting glow inside dormer
      g.box(xBase - outDir * 4, roofStartY + 9, dz - 2, xBase - outDir * 4, roofStartY + 12, dz + 2, PALETTE.lamp, MAT_LAMP);
      for (let dy = 0; dy <= 8; dy++) {
        g.box(xLo - 1, roofStartY + 24 + dy, dz - 9 + dy, xHi + 1, roofStartY + 24 + dy, dz + 9 - dy, PALETTE.copper, MAT_TILE);
      }
      paneRecords.push({
        x: xOuter - outDir * 2.5,
        y: roofStartY + 14,
        z: dz,
        w: +(9 * VS).toFixed(4),
        h: +(9 * VS).toFixed(4),
        rotY: r4(Math.PI / 2),
        tint: 0xb8dcf0,
      });
    }
  }

  // 9. True 2-Story Walkable Interior (Warm wainscoting, blueprint model tables, chandeliers)
  for (const cz of [68, 112, 156]) {
    g.box(64, FLOOR1_Y + 1, cz - 2, 68, PLATE - 2, cz + 2, PALETTE.woodOakSolid, MAT_TIMBER);
    g.box(124, FLOOR1_Y + 1, cz - 2, 128, PLATE - 2, cz + 2, PALETTE.woodOakSolid, MAT_TIMBER);
    g.box(A + 4, PLATE - 4, cz - 1, B - 4, PLATE - 1, cz + 1, PALETTE.woodDark, MAT_TIMBER);
  }
  for (const mz of [64, 112, 160]) {
    if (mz === 160) {
      g.box(34, FLOOR1_Y + 1, 158, 54, FLOOR1_Y + 10, 178, PALETTE.woodOakSolid, MAT_TIMBER);
      g.box(36, FLOOR1_Y + 11, 160, 52, FLOOR1_Y + 11, 176, PALETTE.blueAccent, MAT_SILK);
      g.box(42, FLOOR1_Y + 12, 165, 46, FLOOR1_Y + 18, 171, PALETTE.trim, MAT_ASHLAR);
    }

    g.box(138, FLOOR1_Y + 1, mz - 10, 158, FLOOR1_Y + 10, mz + 10, PALETTE.woodOakSolid, MAT_TIMBER);
    g.box(140, FLOOR1_Y + 11, mz - 8, 156, FLOOR1_Y + 11, mz + 8, PALETTE.blueAccent, MAT_SILK);
    g.box(146, FLOOR1_Y + 12, mz - 3, 150, FLOOR1_Y + 17, mz + 3, PALETTE.gold, MAT_BRASS);
  }

  // Story 1 -> Story 2 open walkable L-shaped staircase along West wall (rise=2, run=4, width=18 -> 26.6 deg, LOD0 & LOD1 walkable)
  // Flight 1A north (22 steps: z=140..53, y=16..58), NW landing (x=30..47, z=35..52, y=58), Flight 1B east (6 steps: x=48..71, y=60..70)
  g.clearBox(30, FLOOR2_Y - 1, 35, 47, FLOOR2_Y + 1, 118);
  g.clearBox(48, FLOOR2_Y - 1, 35, 71, FLOOR2_Y + 1, 52);
  for (let s = 0; s < 22; s++) {
    const zHi = 140 - s * 4;
    const zLo = zHi - 3;
    const yTop = FLOOR1_Y + (s + 1) * 2;
    const yBot = Math.max(FLOOR1_Y + 1, yTop - 4);
    g.box(30, yBot, zLo, 47, yTop, zHi, PALETTE.woodOakSolid, MAT_TIMBER);
  }
  g.box(30, 54, 35, 47, 58, 52, PALETTE.woodOakSolid, MAT_TIMBER);
  for (let s = 0; s < 6; s++) {
    const xLo = 48 + s * 4;
    const xHi = xLo + 3;
    const yTop = 58 + (s + 1) * 2;
    g.box(xLo, yTop - 4, 35, xHi, yTop, 52, PALETTE.woodOakSolid, MAT_TIMBER);
  }
  g.box(48, FLOOR2_Y + 1, 53, 49, FLOOR2_Y + 11, 118, PALETTE.woodDark, MAT_TIMBER);

  // Story 2 Drafting Studio Tables & Chief Architect's Review Desk
  for (const dz of [56, 128, 168]) {
    g.box(144, FLOOR2_Y + 1, dz - 8, 158, FLOOR2_Y + 9, dz + 8, PALETTE.woodOakSolid, MAT_TIMBER);
    g.box(146, FLOOR2_Y + 10, dz - 6, 156, FLOOR2_Y + 10, dz + 6, PALETTE.trim, MAT_ASHLAR);
  }
  g.box(80, FLOOR2_Y + 1, 156, 112, FLOOR2_Y + 9, 172, PALETTE.woodDark, MAT_TIMBER);
  g.box(84, FLOOR2_Y + 10, 158, 108, FLOOR2_Y + 10, 170, PALETTE.blueAccent, MAT_SILK);

  // Interior warm chandeliers on both stories
  for (const cz of [72, 112, 152]) {
    g.box(MID_X, FLOOR2_Y - 10, cz, MID_X, FLOOR2_Y - 2, cz, PALETTE.iron, MAT_FORGED);
    g.box(MID_X - 2, FLOOR2_Y - 12, cz - 2, MID_X + 2, FLOOR2_Y - 10, cz + 2, PALETTE.lamp, MAT_LAMP);
    g.box(MID_X, PLATE - 12, cz, MID_X, PLATE - 2, cz, PALETTE.iron, MAT_FORGED);
    g.box(MID_X - 2, PLATE - 14, cz - 2, MID_X + 2, PLATE - 12, cz + 2, PALETTE.lamp, MAT_LAMP);
  }

  // Post-carve occupied mesh center with exact +0.5 centering!
  const occ = measureOccupied(g);
  const toLocal = (gx, gy, gz) => [
    +((gx + 0.5 - occ.cx) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz + 0.5 - occ.cz) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : Object.freeze(
        paneRecords.map((p) =>
          Object.freeze({
            position: Object.freeze(toLocal(p.x, p.y, p.z)),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([0, p.rotY || 0, 0]),
            tint: p.tint,
          })
        )
      );

  const clothParts = isLod1
    ? []
    : Object.freeze(
        bannerRecords.map((b, idx) =>
          Object.freeze({
            position: Object.freeze(toLocal(b.x, b.y, b.z)),
            rotation: Object.freeze([0, b.rotY || 0, 0]),
            size: Object.freeze([b.w, b.h]),
            tint: b.tint,
            pin: 'top',
            amplitude: 0.055,
            phase: idx * 0.7,
          })
        )
      );

  const craneWorldPos = Object.freeze(toLocal(MID_X, PLATE - 2, C));
  const vaneWorldPos = Object.freeze(toLocal(MID_X, roofStartY + roofPeakH + 1, D_WALL - 14));

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: REAR_CRANE_NODE, mode: 'oscillate', axis: Object.freeze([0, 1, 0]), pivot: craneWorldPos, amplitude: 0.24, speed: 0.75 }),
    Object.freeze({ node: COMPASS_VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: vaneWorldPos, speed: 0.55 }),
  ]);

  const shellSpec = Object.freeze({
    id: buildId,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'coastal_wharf_pilings_and_harbor_steps',
  });

  ctx.inspectGrid?.(g, 'root');
  const finishOpts = { ...ctx, inspectGrid: undefined };

  const handle = finish(buildId, g, finishOpts, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    frontageSpec,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  shiftHandleY(handle, MIN_Y);

  const kineticChildren = buildWharfKineticSubmeshes(craneWorldPos, vaneWorldPos, finishOpts);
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

  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 7.3125 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.4125 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 7.3125 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0303, y: 0, z: -0.2344 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0303, y: 0, z: -0.9844 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0303, y: 0, z: -0.2344 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0303, y: 0, z: 1.3406 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0303, y: 0, z: 0.5906 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0303, y: 0, z: 1.3406 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0303, y: 0, z: -0.4812 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0303, y: 0, z: -1.1812 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0303, y: 0, z: -0.4812 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  groundOffsetY: 0,
  storageProfile: Object.freeze({ kind: 'blueprint_plan_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 6.4125]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.0303, 0, -0.9844]), domain: 'carpentry' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.0303, 0, 0.5906]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.0303, 0, -1.1812]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: REAR_CRANE_NODE, mode: 'oscillate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 6.625, -5.625]), amplitude: 0.24, speed: 0.75 }),
  Object.freeze({ node: COMPASS_VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 9.9375, 4.0]), speed: 0.55 }),
]);

const _S2W6_FLOORS = Object.freeze([0.0625, 3.5625]);

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'wharf_piling_deck',
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.9063, y: -0.875, z: -6.5 }),
      max: Object.freeze({ x: 4.9063, y: -0.05, z: 6.5 }),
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
    tag: 'verdigris_gable_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.9063, y: 6.75, z: -6.5 }),
      max: Object.freeze({ x: 4.9063, y: 10.375, z: 6.5 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.0625 }),
    Object.freeze({ floorId: 1, topY: 3.5625 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: 'north_model_loading_entry', kind: 'street', at: Object.freeze([0, 0.0625, -6.46875]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: 'stair_nw_landing', kind: 'decorative', at: Object.freeze([-3.4375, 2.8125, -4.46875]) }),
    Object.freeze({ id: 'south_wharf_apron', kind: 'decorative', at: Object.freeze([0, 0.0625, 4.15625]) }),
    Object.freeze({ id: 'south_wharf_apron_w', kind: 'decorative', at: Object.freeze([-3.125, 0.0625, 4.96875]) }),
    Object.freeze({ id: 'south_wharf_apron_e', kind: 'decorative', at: Object.freeze([3.0, 0.0625, 4.9375]) }),
    Object.freeze({ id: 'f1_desk_ne_top', kind: 'decorative', at: Object.freeze([3.4375, 4.1875, -3.96875]) }),
    Object.freeze({ id: 'f1_desk_e_top', kind: 'decorative', at: Object.freeze([3.4375, 4.1875, 0.53125]) }),
    Object.freeze({ id: 'f1_desk_se_top', kind: 'decorative', at: Object.freeze([3.4375, 4.1875, 3.03125]) }),
    Object.freeze({ id: 'f1_chief_desk_top', kind: 'decorative', at: Object.freeze([0, 4.1875, 2.78125]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'wharf_pilings_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'wharf_piling_footings',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.625, -0.625, -6.4375]),
            Object.freeze([4.75, -0.625, 4.8125]),
            Object.freeze([1, -0.625, 5.9375]),
          ]),
        }),
      ]),
    }),
  ]),
});

const _WHARF_ROOMS = [
  { roomId: 'f0_west_aisle', floorId: 0, kind: 'hall', x: -2.8, z: -1.6, hx: 1.2, hz: 3.9, floorY: 0.0625, ceiling: 3.35 },
  { roomId: 'f0_north_nave', floorId: 0, kind: 'workshop', x: 0, z: -1.85, hx: 1.75, hz: 1.25, floorY: 0.0625, ceiling: 3.35 },
  { roomId: 'f0_south_nave', floorId: 0, kind: 'workshop', x: 0, z: 0.9, hx: 1.75, hz: 1.25, floorY: 0.0625, ceiling: 3.35 },
  { roomId: 'f0_ne_bay', floorId: 0, kind: 'storage', x: 2.95, z: -1.85, hx: 0.95, hz: 1.1, floorY: 0.0625, ceiling: 3.35 },
  { roomId: 'f0_se_bay', floorId: 0, kind: 'storage', x: 2.95, z: 0.9, hx: 0.95, hz: 1.1, floorY: 0.0625, ceiling: 3.35 },
  { roomId: 'f1_drafting_studio', floorId: 1, kind: 'workshop', x: 0, z: -0.5, hx: 3.9, hz: 4.7, floorY: 3.5625, ceiling: 3.0 },
];
const _WHARF_TARGETS = [
  { id: 'target_f0_west_aisle', kind: 'room', at: [-3.875, 0.0625, 1.53125] },
  { id: 'target_f0_north_nave', kind: 'room', at: [0, 0.0625, -1.84375] },
  { id: 'target_f0_south_nave', kind: 'room', at: [0, 0.0625, 0.90625] },
  { id: 'target_f0_ne_bay', kind: 'room', at: [2.9375, 0.0625, -1.84375] },
  { id: 'target_f0_se_bay', kind: 'room', at: [2.9375, 0.0625, 0.90625] },
  { id: 'target_f1_drafting_studio', kind: 'room', at: [2.0, 3.5625, 3.5] },
  { id: 'target_f1_north_bay', kind: 'room', at: [0, 3.5625, -1.84375] },
  { id: 'target_f1_south_bay', kind: 'room', at: [0, 3.5625, 0.90625] },
];
const _WHARF_CONNECTORS = [
  { id: 'door_f0_west_nnave', kind: 'doorway', from: 'f0_west_aisle', to: 'f0_north_nave', points: [[-2.0, 0.0625, -1.85], [-1.0, 0.0625, -1.85]] },
  { id: 'door_f0_nnave_snave', kind: 'doorway', from: 'f0_north_nave', to: 'f0_south_nave', points: [[0, 0.0625, -1.0], [0, 0.0625, 0.1]] },
  { id: 'door_f0_nnave_ne', kind: 'doorway', from: 'f0_north_nave', to: 'f0_ne_bay', points: [[1.2, 0.0625, -1.85], [2.4, 0.0625, -1.85]] },
  { id: 'door_f0_snave_se', kind: 'doorway', from: 'f0_south_nave', to: 'f0_se_bay', points: [[1.2, 0.0625, 0.9], [2.4, 0.0625, 0.9]] },
  { id: 'stair_f0_f1', kind: 'stair', from: 'f0_west_aisle', to: 'f1_drafting_studio' },
];
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.8126, 10.375, 13.0], options: ['plan_primary'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.8, 0.0625, -1.6], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_f1', kind: 'stair', at: [-2.425, 0.0625, -1.45], yaw: 0, sizeM: [3.2, 4.1, 7.6], options: ['stair_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[-1.025, 0, 3.2], [-1.025, 2.75, -3.2], [1.025, 3.5, -3.2]] },
    { id: 'plan_primary', kind: 'plan', use: 'landmark', rooms: _WHARF_ROOMS, connectors: _WHARF_CONNECTORS, targets: _WHARF_TARGETS, parts: [{ id: 'finish_trim', roomId: 'f0_west_aisle' }] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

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
    const floors = _S2W6_FLOORS;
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
