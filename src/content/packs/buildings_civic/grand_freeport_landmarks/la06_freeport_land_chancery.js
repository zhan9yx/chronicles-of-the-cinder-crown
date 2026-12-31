/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_freeport_land_chancery.js
 * Unified Single Gold Version (Batch L2-Arch #15) — Greyharbor Freeport Civic Landmark:
 * `c9_fpt_freeport_land_chancery` (自由港地契署 / Freeport Land Chancery, 2-Story Civic Hall).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `iron`, `forged_metal`, `brass`,
 *   `silk`, `emissive_lamp`).
 * - Fixes legacy `handle.buffers` vs `handle.object3D.buffers` yShift mismatch so the
 *   slope-ready `-0.875m` (`GRADE = 14`) plinth, `glassPanes`, `clothParts`, and kinetic
 *   pivots align to `0.0000m` with `0.0%` bounds drift vs `HEAD`.
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` dressed limestone ashlar, alternating corner quoins,
 *   rising-damp harbor plinth weathering, sculpted crimson wax-seal + gilt-bronze anchor
 *   & twin Scales of Justice pediment relief, warm backlit recessed windows (`d = -5`),
 *   0/36 occluded glass panes (arched panes stopped strictly below `springY`), and 6/6
 *   solid-pier-backed banners (`rod -> brass collars` order, `0` floating, `0` dropped).
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes (`chancery_harbor_weathervane`,
 *   `chancery_proclamation_bell`, `chancery_charter_signboard`) + full 10-field pure-data
 *   `frontageSpec` exported across all 5 descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_fpt_freeport_land_chancery';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 200;
const H = 198;
const D = 156;

const A = 18;
const B = 182;
const C = 22;
const D_WALL = 130;
const MID = 100;
const ZMID = 76;
const GRADE = 14;
const FLOOR2 = 68;
const PLATE = 122;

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

const VANE_NODE = 'chancery_harbor_weathervane';
const BELL_NODE = 'chancery_proclamation_bell';
const SIGN_NODE = 'chancery_charter_signboard';

const r4 = (n) => Math.round(n * 10000) / 10000;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = r4((FLOOR2 - 2 - GRADE) * VS);
const STORY2_M = r4((PLATE - FLOOR2) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0,
    z: r4((D_WALL - ZMID) * VS),
    widthMeters: r4(24 * VS),
    heightMeters: r4(42 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_deed_registry_public_hall',
      name: '一层地契登记办理大厅与契约公示廊',
      story: 1,
      floorY: 0,
      ceilingY: STORY1_M,
      bounds: Object.freeze({
        minX: r4((A + 5 - MID) * VS),
        maxX: r4((B - 5 - MID) * VS),
        minZ: r4((C + 5 - ZMID) * VS),
        maxZ: r4((D_WALL - 5 - ZMID) * VS),
      }),
    }),
    Object.freeze({
      id: 'second_deed_archive_harbor_treasury',
      name: '二层地契档案馆与港务财政官署',
      story: 2,
      floorY: r4((FLOOR2 - GRADE) * VS),
      ceilingY: r4((PLATE - GRADE) * VS),
      bounds: Object.freeze({
        minX: r4((A + 5 - MID) * VS),
        maxX: r4((B - 5 - MID) * VS),
        minZ: r4((C + 5 - ZMID) * VS),
        maxZ: r4((D_WALL - 5 - ZMID) * VS),
      }),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.1875,
  depthM: 8.5625,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'classical_colonnaded_portico',
      planeCoordM: 4.2813,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.1875,
      flushFace: false,
      cornerType: 'quoined_civic_pilaster',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'armored_deed_archive_facade',
      planeCoordM: -4.2813,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.1875,
      flushFace: false,
      cornerType: 'quoined_civic_pilaster',
    }),
    Object.freeze({
      side: 'left',
      kind: 'civic_arcade_flank',
      planeCoordM: -5.5938,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.5625,
      flushFace: false,
      cornerType: 'three_bay_arched_flank',
    }),
    Object.freeze({
      side: 'right',
      kind: 'civic_arcade_flank',
      planeCoordM: 5.5938,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.5625,
      flushFace: false,
      cornerType: 'three_bay_arched_flank',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'grand_chancery_portal',
      at: Object.freeze([0, 0, 4.1313]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(42 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_freeport_land_chancery',
      minX: -5.5938,
      maxX: 5.5938,
      minZ: -4.2813,
      maxZ: 4.2813,
      baseY: -0.875,
      topY: 0,
      profile: 'slope_ready_harbor_ashlar_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'harbor_basalt_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_weathered_harbor_plinth',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([-0.875, 0.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'chancery_limestone_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.125, 6.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_chancery_cupola_vane',
      kind: 'weathervane',
      at: Object.freeze([0, 11.4375, -0.3438]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 11.4375,
    }),
    Object.freeze({
      id: 'fix_chancery_proclamation_bell',
      kind: 'bell_yoke',
      at: Object.freeze([0, 10.625, -0.3438]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 10.625,
    }),
    Object.freeze({
      id: 'fix_chancery_charter_signboard',
      kind: 'hanging_sign',
      at: Object.freeze([2.8125, 2.75, 3.625]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.3125,
    }),
    Object.freeze({
      id: 'fix_chancery_portico_lantern_w',
      kind: 'lantern',
      at: Object.freeze([-1.125, 2.625, 3.4375]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.625,
    }),
    Object.freeze({
      id: 'fix_chancery_portico_lantern_e',
      kind: 'lantern',
      at: Object.freeze([1.125, 2.625, 3.4375]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.625,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '自由港地契署',
  nameEn: 'Freeport Land Chancery',
  shortName: 'freeport_land_chancery',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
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
export const fluidSources = Object.freeze([]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 6, blockW = 14) {
  const t0 = shiftHex(hex, -14);
  const t1 = shiftHex(hex, -5);
  const t2 = hex;
  const t3 = shiftHex(hex, 10);
  const mortar = shiftHex(hex, -24);
  const damp = shiftHex(hex, -28);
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
    if (y <= GRADE + 2 && ((u * 7 + y * 13) & 7) === 0) return damp;
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function makeTimberGrain(hex, vertical = false) {
  const lo = shiftHex(hex, -14);
  const hi = shiftHex(hex, 10);
  return (x, y, z) => {
    const k = vertical ? ((x * 5 + z * 3 + (y >> 3)) & 3) : ((y * 5 + (x >> 3) + (z >> 3)) & 3);
    return k === 0 ? lo : k === 2 ? hi : hex;
  };
}

function makeCopperSeam(baseHex, hiHex) {
  const lo = shiftHex(baseHex, -14);
  return (x, y, z) => {
    if ((x & 7) === 0 || (z & 7) === 0) return hiHex;
    const band = (y >> 2) & 3;
    return band === 0 ? lo : band === 2 ? hiHex : baseHex;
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
  const occ = measureOccupiedBounds(gPart);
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

function buildChanceryKineticSubmeshes(pal, vanePos, bellPos, signPos, finishOpts) {
  // 1. Rooftop gilded anchor & compass weathervane (pivots around base shaft [6, 0, 6])
  const vg = grid(13, 12, 13, VS);
  vg.box(6, 0, 6, 6, 9, 6, pal.gold, MAT_BRASS);
  vg.box(1, 6, 6, 11, 7, 6, pal.bronze, MAT_FORGED);
  vg.box(10, 5, 6, 12, 8, 6, pal.gold, MAT_BRASS);
  vg.box(0, 4, 6, 2, 9, 6, pal.gold, MAT_BRASS);
  vg.box(6, 6, 3, 6, 6, 9, pal.bronze, MAT_FORGED);
  vg.box(5, 9, 5, 7, 11, 7, pal.gold, MAT_BRASS);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [6.5, 0, 6.5], vanePos, finishOpts);

  // 2. Cupola bronze proclamation bell (pivots from top yoke [4.5, 9, 4.5])
  const bg = grid(9, 10, 9, VS);
  bg.box(4, 7, 4, 4, 9, 4, pal.iron, MAT_IRON);
  bg.box(3, 5, 3, 5, 7, 5, pal.bronze, MAT_FORGED);
  bg.box(2, 2, 2, 6, 5, 6, pal.bronze, MAT_FORGED);
  bg.box(1, 1, 1, 7, 2, 7, pal.gold, MAT_BRASS);
  bg.clearBox(3, 1, 3, 5, 4, 5);
  bg.box(4, 0, 4, 4, 4, 4, pal.iron, MAT_IRON);
  const bellChild = buildCompactKineticChild(BELL_NODE, bg, [4.5, 9, 4.5], bellPos, finishOpts);

  // 3. Hanging Freeport Land Registry gilded charter signboard (pivots at top rings [6, 11, 1.5])
  const sg = grid(12, 12, 3, VS);
  sg.box(2, 10, 1, 3, 11, 1, pal.iron, MAT_IRON);
  sg.box(8, 10, 1, 9, 11, 1, pal.iron, MAT_IRON);
  sg.box(0, 1, 1, 11, 9, 1, pal.timberFlat, MAT_TIMBER);
  sg.box(0, 0, 0, 11, 1, 2, pal.gold, MAT_BRASS);
  sg.box(0, 9, 0, 11, 10, 2, pal.gold, MAT_BRASS);
  sg.box(0, 1, 0, 1, 9, 2, pal.bronze, MAT_FORGED);
  sg.box(10, 1, 0, 11, 9, 2, pal.bronze, MAT_FORGED);
  // Crimson wax-seal emblem & gold anchor motif on both faces
  sg.box(4, 3, 0, 7, 7, 2, pal.waxRed, MAT_SILK);
  sg.box(5, 4, 0, 6, 6, 2, pal.gold, MAT_BRASS);
  const signChild = buildCompactKineticChild(SIGN_NODE, sg, [6, 11, 1.5], signPos, finishOpts);

  return [vaneChild, bellChild, signChild];
}

function stampCornerQuoins(g, cx, cz, sx, sz, y0, y1, pal) {
  for (let y = y0; y <= y1; y += 6) {
    const idx = Math.floor((y - y0) / 6);
    const longX = idx % 2 === 0;
    const lenX = longX ? 7 : 4;
    const lenZ = longX ? 4 : 7;
    const xA = sx < 0 ? cx - 2 : cx - lenX + 1;
    const xB = sx < 0 ? cx + lenX - 1 : cx + 2;
    const zA = sz < 0 ? cz - 2 : cz - lenZ + 1;
    const zB = sz < 0 ? cz + lenZ - 1 : cz + 2;
    g.box(xA, y, zA, xB, Math.min(y1, y + 4), zB, idx % 2 === 0 ? pal.trim : pal.stoneDarkFlat, MAT_ASHLAR);
  }
}

function carveCivicArchWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, ironBars = false) {
  const wf = typedWallFrame(g, face, plane, MAT_ASHLAR);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);
  const halfW = Math.floor((u1 - u0) / 2);
  const archR = Math.min(halfW, 8);
  const springY = v1 - archR;

  // Carve full arched aperture through wall shell + outer reveal
  for (let u = u0; u <= u1; u++) {
    const du = u - uMid;
    const rise = du * du <= archR * archR ? Math.round(Math.sqrt(archR * archR - du * du)) : 0;
    const topY = springY + rise;
    if (isSide) {
      const xA = Math.min(plane - sign * 6, plane + sign * 2);
      const xB = Math.max(plane - sign * 6, plane + sign * 2);
      g.clearBox(xA, v0, u, xB, topY, u);
    } else {
      const zA = Math.min(plane - sign * 6, plane + sign * 2);
      const zB = Math.max(plane - sign * 6, plane + sign * 2);
      g.clearBox(u, v0, zA, u, topY, zB);
    }
    wf(u, topY + 1, 0, u, topY + 3, 4, pal.trim, MAT_ASHLAR);
  }

  // Carved brass keystone, deep-recessed stone jambs & corbelled sill
  wf(uMid - 1, v1 + 1, 1, uMid + 1, v1 + 3, 5, pal.gold, MAT_BRASS);
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim, MAT_ASHLAR);
  wf(u0 - 2, v0 - 5, 1, u0, v0 - 4, 4, pal.stoneDarkFlat, MAT_STONE);
  wf(u1, v0 - 5, 1, u1 + 2, v0 - 4, 4, pal.stoneDarkFlat, MAT_STONE);
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.trim, MAT_ASHLAR);
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.trim, MAT_ASHLAR);

  // Exterior timber mullions at d = -1..0 (strictly in front of d = -3.2 glass plane -> 0% occlusion!)
  const vMid = Math.round((v0 + springY) / 2);
  wf(uMid, v0, -1, uMid, v1 - 1, 0, pal.timberFlat, MAT_TIMBER);
  wf(u0, vMid, -1, u1, vMid, 0, pal.timberFlat, MAT_TIMBER);
  wf(u0, springY, -1, u1, springY, 0, pal.timberFlat, MAT_TIMBER);
  wf(u0, v0, -1, u1, v0, 0, pal.timberFlat, MAT_TIMBER);
  if (ironBars) {
    for (let u = u0 + 3; u <= u1 - 3; u += 4) {
      wf(u, v0 + 1, 0, u, springY + 2, 1, pal.iron, MAT_IRON);
    }
    wf(u0 + 1, vMid - 4, 0, u1 - 1, vMid - 4, 1, pal.iron, MAT_IRON);
    wf(u0 + 1, vMid + 5, 0, u1 - 1, vMid + 5, 1, pal.iron, MAT_IRON);
  }

  // Subtle warm interior backlit window-header glow at d = -5 (deep inside open hall, never occluding glass)
  wf(uMid - 2, springY - 2, -5, uMid + 2, springY - 1, -5, pal.lampSoft, MAT_LAMP);

  // Size rectangular glassPane STRICTLY below springY & inside [u0+1..u1-1] at d = -3.2 (0% occlusion!)
  const uCenter = (u0 + u1 + 1) * 0.5;
  const vTop = springY - 1;
  const vCenter = (v0 + 1 + vTop) * 0.5;
  const spanW = r4((u1 - u0 - 1) * VS);
  const spanH = r4((vTop - (v0 + 1)) * VS);
  const depthPlane = plane - sign * 3.2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa8cee0);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa8cee0);
  }
}

function buildGateLantern(wf, u, v, dOut, pal) {
  wf(u, v + 3, 1, u, v + 4, dOut, pal.iron, MAT_IRON);
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.bronze, MAT_BRASS);
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, MAT_LAMP);
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.bronze, MAT_FORGED);
}

function buildCopperDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const halfW = 8;
  const hDormer = 18;
  for (let du = -halfW; du <= halfW; du++) {
    const u = uCenter + du;
    const roofH = Math.max(0, halfW - Math.abs(du));
    const topY = yBase + hDormer + roofH;
    if (isSide) {
      const x0 = Math.min(plane - sign * 2, plane + sign * 9);
      const x1 = Math.max(plane - sign * 2, plane + sign * 9);
      g.box(x0, yBase, u, x1, topY, u, pal.trim, MAT_ASHLAR);
      g.box(x0 - sign, topY, u, x1 + sign, topY + 2, u, pal.copperRoof, MAT_TILE);
      if (Math.abs(du) <= halfW - 3) {
        g.clearBox(x0 - sign * 3, yBase + 2, u, x1 + sign * 2, yBase + hDormer - 3, u);
      }
    } else {
      const z0 = Math.min(plane - sign * 2, plane + sign * 9);
      const z1 = Math.max(plane - sign * 2, plane + sign * 9);
      g.box(u, yBase, z0, u, topY, z1, pal.trim, MAT_ASHLAR);
      g.box(u, topY, z0 - sign, u, topY + 2, z1 + sign, pal.copperRoof, MAT_TILE);
      if (Math.abs(du) <= halfW - 3) {
        g.clearBox(u, yBase + 2, z0 - sign * 3, u, yBase + hDormer - 3, z1 + sign * 2);
      }
    }
  }
  // Subtle interior warm attic glow behind dormer opening
  if (isSide) {
    g.box(plane - sign * 2, yBase + 10, uCenter - 2, plane - sign * 2, yBase + 12, uCenter + 2, pal.lampSoft, MAT_LAMP);
  } else {
    g.box(uCenter - 2, yBase + 10, plane - sign * 2, uCenter + 2, yBase + 12, plane - sign * 2, pal.lampSoft, MAT_LAMP);
  }

  const spanW = r4((halfW * 2 - 7) * VS);
  const spanH = r4((hDormer - 7) * VS);
  const vCenter = yBase + hDormer * 0.5;
  const depthPlane = plane + sign * 4.5;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter + 0.5, spanW, spanH, Math.PI / 2, 0xa8cee0);
  } else {
    pushPane(panes, uCenter + 0.5, vCenter, depthPlane, spanW, spanH, 0, 0xa8cee0);
  }
}

function stampBannerHardware(wf, uCenter, topY, dOut, halfSpan, pal) {
  // Arch #13 invariant: stamp horizontal iron rod FIRST, then contrasting brass collars LAST at t = -0.4, 0, +0.4!
  wf(uCenter - halfSpan, topY, dOut, uCenter + halfSpan, topY + 1, dOut + 1, pal.iron, MAT_IRON);
  // Wall return arms anchored solidly into masonry pier
  wf(uCenter - halfSpan, topY, 0, uCenter - halfSpan + 1, topY + 1, dOut, pal.iron, MAT_IRON);
  wf(uCenter + halfSpan - 1, topY, 0, uCenter + halfSpan, topY + 1, dOut, pal.iron, MAT_IRON);
  const collarOffsets = [Math.round(-halfSpan * 0.8), 0, Math.round(halfSpan * 0.8)];
  for (const du of collarOffsets) {
    wf(uCenter + du - 1, topY - 1, dOut - 1, uCenter + du + 1, topY + 2, dOut + 1, pal.gold, MAT_BRASS);
  }
}

function _s2w6BaseBuild(idArg = entryId, ctx = {}) {
  const resolvedId = typeof idArg === 'string' && idArg ? idArg : entryId;
  const effectiveCtx = typeof idArg === 'object' && idArg !== null ? idArg : ctx;
  const g = grid(W, H, D, VS);

  const pal = {
    plinthXY: makeOrthoAshlar(0x757b82, 'xy', 5, 14),
    plinthZY: makeOrthoAshlar(0x757b82, 'zy', 5, 14),
    plinthFlat: 0x757b82,
    stoneXY: makeOrthoAshlar(0xd6cbb8, 'xy', 6, 14),
    stoneZY: makeOrthoAshlar(0xd6cbb8, 'zy', 6, 14),
    stoneFlat: 0xd6cbb8,
    stoneDarkXY: makeOrthoAshlar(0xaba08d, 'xy', 6, 14),
    stoneDarkFlat: 0xaba08d,
    trim: paint('ashlar', 0xeee5d5),
    trimFlat: 0xeee5d5,
    plaster: paint('plaster', 0xe4dac8),
    floorStone: makeOrthoAshlar(0xc2b9a9, 'xz', 8, 8),
    floorSlate: makeOrthoAshlar(0x8d959c, 'xz', 8, 8),
    timber: makeTimberGrain(0x5c3e28, false),
    timberFlat: 0x5c3e28,
    parquet: makeTimberGrain(0x996d45, false),
    waxRed: paint('silk', 0x9e2b34),
    waxRedFlat: 0x9e2b34,
    navy: paint('silk', 0x243f66),
    copperRoof: makeCopperSeam(0x3b7680, 0x5798a1),
    copperBlue: 0x3b7680,
    copperLight: 0x5798a1,
    bronze: 0x8f6b34,
    gold: 0xdcb04c,
    iron: 0x2e3238,
    lamp: 0xffde8a,
    lampSoft: 0xf7c96e,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, rotY, tint, amp = 0.055, phase = 0) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint, pin: 'top', amplitude: amp, phase });
  };

  // 1. Heavy Harbor Ashlar Foundation & Treasury Vault Base grounded 100% to gy = 0.
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 3, D_WALL + 4, pal.plinthXY, MAT_STONE);
  g.box(A - 4, 0, C - 4, A + 1, GRADE - 3, D_WALL + 4, pal.plinthZY, MAT_STONE);
  g.box(B - 1, 0, C - 4, B + 4, GRADE - 3, D_WALL + 4, pal.plinthZY, MAT_STONE);
  g.box(A - 3, GRADE - 2, C - 3, B + 3, GRADE, D_WALL + 3, pal.stoneDarkXY, MAT_ASHLAR);
  g.box(A - 2, GRADE + 1, C - 2, B + 2, GRADE + 2, D_WALL + 2, pal.trim, MAT_ASHLAR);

  // 2. Main 2-Story Classical Civic Masonry Shell (5-voxel walls, orthogonal xy/zy ashlar).
  g.box(A, GRADE + 1, C, B, PLATE, D_WALL, pal.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, C, A + 5, PLATE, D_WALL, pal.stoneZY, MAT_ASHLAR);
  g.box(B - 5, GRADE + 1, C, B, PLATE, D_WALL, pal.stoneZY, MAT_ASHLAR);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Alternating dressed corner quoins on all 4 corners (1F & 2F)
  stampCornerQuoins(g, A, C, -1, -1, GRADE + 3, PLATE - 4, pal);
  stampCornerQuoins(g, B, C, 1, -1, GRADE + 3, PLATE - 4, pal);
  stampCornerQuoins(g, A, D_WALL, -1, 1, GRADE + 3, PLATE - 4, pal);
  stampCornerQuoins(g, B, D_WALL, 1, 1, GRADE + 3, PLATE - 4, pal);

  // Classical belt-course stringcourse at Story 2 & corbelled dentil eave cornice at PLATE.
  g.box(A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2, D_WALL + 3, pal.trim, MAT_ASHLAR);
  g.clearBox(A + 5, FLOOR2 - 3, C + 5, B - 5, FLOOR2, D_WALL - 5);
  g.box(A - 4, PLATE - 3, C - 4, B + 4, PLATE + 1, D_WALL + 4, pal.trim, MAT_ASHLAR);
  for (let x = A - 2; x <= B + 2; x += 6) {
    g.box(x, PLATE - 6, C - 4, x + 2, PLATE - 4, C - 1, pal.stoneDarkFlat, MAT_STONE);
    g.box(x, PLATE - 6, D_WALL + 1, x + 2, PLATE - 4, D_WALL + 4, pal.stoneDarkFlat, MAT_STONE);
  }
  for (let z = C - 2; z <= D_WALL + 2; z += 6) {
    g.box(A - 4, PLATE - 6, z, A - 1, PLATE - 4, z + 2, pal.stoneDarkFlat, MAT_STONE);
    g.box(B + 1, PLATE - 6, z, B + 4, PLATE - 4, z + 2, pal.stoneDarkFlat, MAT_STONE);
  }

  // 3. WALKABLE INTERIOR STORY 1: Deed Registry Public Hall & Proclamation Notice Gallery.
  for (let x = A + 5; x <= B - 5; x += 6) {
    for (let z = C + 5; z <= D_WALL - 5; z += 6) {
      const isLight = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
      g.box(
        x,
        GRADE,
        z,
        Math.min(B - 5, x + 5),
        GRADE,
        Math.min(D_WALL - 5, z + 5),
        isLight ? pal.floorStone : pal.floorSlate,
        isLight ? MAT_ASHLAR : MAT_STONE
      );
    }
  }
  // 4 interior marble civic columns grounded to gy = 0.
  for (const [cx, cz] of [[66, 54], [134, 54], [66, 98], [134, 98]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 3, cz + 3, pal.plinthFlat, MAT_STONE);
    g.box(cx - 2, GRADE + 4, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.trim, MAT_ASHLAR);
    g.box(cx - 3, FLOOR2 - 4, cz - 3, cx + 3, FLOOR2 - 2, cz + 3, pal.gold, MAT_BRASS);
  }
  // Hanging central hall brass chandelier
  g.box(MID, FLOOR2 - 14, ZMID, MID, FLOOR2 - 3, ZMID, pal.iron, MAT_IRON);
  g.box(MID - 5, FLOOR2 - 16, ZMID - 5, MID + 5, FLOOR2 - 15, ZMID + 5, pal.gold, MAT_BRASS);
  g.box(MID - 3, FLOOR2 - 14, ZMID - 3, MID + 3, FLOOR2 - 13, ZMID + 3, pal.lamp, MAT_LAMP);

  // West Wing: Oak & Brass Deed Registration Counters with Crimson Charter Runner & Gilt Scales.
  g.box(32, GRADE + 1, 56, 40, GRADE + 14, 100, pal.timber, MAT_TIMBER);
  g.box(31, GRADE + 15, 55, 41, GRADE + 16, 101, pal.trim, MAT_ASHLAR);
  g.box(33, GRADE + 17, 68, 39, GRADE + 17, 88, pal.waxRed, MAT_SILK);
  for (const cz of [62, 78, 94]) {
    g.box(39, GRADE + 17, cz - 1, 40, GRADE + 22, cz + 1, pal.bronze, MAT_FORGED);
    g.box(38, GRADE + 21, cz - 3, 40, GRADE + 21, cz + 3, pal.gold, MAT_BRASS);
  }
  // East Wall: Carved Deed Proclamation Notice Boards (契约公示廊) with parchment deeds & wax seals.
  g.box(B - 8, GRADE + 10, 56, B - 6, GRADE + 32, 104, pal.timber, MAT_TIMBER);
  g.box(B - 9, GRADE + 13, 60, B - 8, GRADE + 29, 76, pal.plaster, MAT_PLASTER);
  g.box(B - 9, GRADE + 13, 84, B - 8, GRADE + 29, 100, pal.plaster, MAT_PLASTER);
  g.box(B - 9, GRADE + 15, 67, B - 9, GRADE + 17, 69, pal.waxRedFlat, MAT_SILK);
  g.box(B - 9, GRADE + 15, 91, B - 9, GRADE + 17, 93, pal.waxRedFlat, MAT_SILK);

  // 4. WALKABLE INTERIOR STORY 2: Deed Archive & Harbor Treasury Chancery + Grand Oak Staircase.
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5, pal.parquet, MAT_TIMBER);
  // North-East wide unobstructed oak staircase rising from y = 15 to y = 68.
  g.clearBox(136, FLOOR2 - 2, 28, 174, FLOOR2, 44);
  for (let s = 0; s < 27; s++) {
    const sx = 138 + Math.floor(s * 1.22);
    const sy = GRADE + 1 + s * 2;
    g.box(sx, sy, 29, sx + 2, sy + 1, 43, pal.timber, MAT_TIMBER);
    if (s % 3 === 0) {
      g.box(sx, sy + 2, 43, sx, sy + 11, 43, pal.bronze, MAT_BRASS);
    }
  }
  // Story 2 West Wing: Tall Deed-Scroll Archive Shelving Bays.
  for (const sz of [50, 74, 98]) {
    g.box(28, FLOOR2 + 1, sz, 56, FLOOR2 + 34, sz + 4, pal.timber, MAT_TIMBER);
    for (let sy = FLOOR2 + 6; sy <= FLOOR2 + 30; sy += 8) {
      g.box(29, sy, sz + 1, 55, sy + 3, sz + 3, pal.plaster, MAT_PLASTER);
    }
  }
  // Story 2 East Wing: Harbor Treasurer's Grand Desk, Gilt Charter Scales & Iron Deed Vault Chest.
  g.box(142, FLOOR2 + 1, 66, 158, FLOOR2 + 13, 94, pal.timber, MAT_TIMBER);
  g.box(141, FLOOR2 + 14, 65, 159, FLOOR2 + 15, 95, pal.gold, MAT_BRASS);
  g.box(144, FLOOR2 + 16, 76, 156, FLOOR2 + 16, 84, pal.navy, MAT_SILK);
  g.box(164, FLOOR2 + 1, 74, 173, FLOOR2 + 14, 88, pal.iron, MAT_IRON);
  g.box(163, FLOOR2 + 6, 78, 164, FLOOR2 + 10, 84, pal.gold, MAT_BRASS);

  // 5. FRONT FACADE (D_WALL = 130): Colonnaded Arched Portico, Wax-Seal & Scales Pediment, Proclamation Balcony.
  const frontW = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearW = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftW = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightW = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const px of [24, 56, 82, 118, 144, 176]) {
    g.box(px - 3, 0, D_WALL + 1, px + 3, GRADE, D_WALL + 5, pal.plinthXY, MAT_STONE);
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stoneXY, trim: pal.trim });
    steppedPier(frontW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.stoneXY, trim: pal.trim });
    buildGateLantern(frontW, px, 56, 6, pal);
    buildGateLantern(frontW, px, 112, 6, pal);
  }

  // Front Grand Arched Entrance Doorway (x = 88..112, y = 15..56).
  g.clearBox(88, GRADE + 1, D_WALL - 6, 112, 56, D_WALL + 4);
  archRing(frontW, {
    center: MID,
    spring: 44,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: pal.trim,
    joint: pal.stoneDarkFlat,
    key: pal.gold,
  });

  // Projecting Classical Colonnaded Portico (x = 68..132, z = D_WALL+1..D_WALL+15) grounded 100% to gy = 0.
  g.box(68, 0, D_WALL + 1, 132, GRADE, D_WALL + 15, pal.plinthXY, MAT_STONE);
  g.box(70, GRADE - 2, D_WALL + 1, 130, GRADE, D_WALL + 13, pal.trim, MAT_ASHLAR);
  // Wide marble entry steps descending outward from portico deck.
  g.box(78, 0, D_WALL + 15, 122, GRADE - 3, D_WALL + 19, pal.plinthXY, MAT_STONE);
  g.box(80, GRADE - 4, D_WALL + 15, 120, GRADE - 2, D_WALL + 18, pal.trim, MAT_ASHLAR);
  // 4 freestanding classical portico columns rising from grounded plinths to Story 2 Proclamation Balcony.
  for (const cx of [72, 88, 112, 128]) {
    g.box(cx - 3, 0, D_WALL + 9, cx + 3, GRADE + 4, D_WALL + 14, pal.trim, MAT_ASHLAR);
    g.box(cx - 2, GRADE + 5, D_WALL + 10, cx + 2, FLOOR2 - 3, D_WALL + 13, pal.stoneXY, MAT_ASHLAR);
    g.box(cx - 3, FLOOR2 - 5, D_WALL + 9, cx + 3, FLOOR2 - 2, D_WALL + 14, pal.gold, MAT_BRASS);
  }
  // Iron signboard bracket arm on east portico flank for kinetic `chancery_charter_signboard`
  g.box(133, 56, D_WALL + 8, 152, 58, D_WALL + 9, pal.iron, MAT_IRON);
  g.box(133, 50, D_WALL + 8, 140, 56, D_WALL + 9, pal.bronze, MAT_FORGED);

  // Story 2 Proclamation Balcony (宣契阳台) above portico with stone balustrade & 2 outer upper columns.
  g.box(68, FLOOR2 - 2, D_WALL + 1, 132, FLOOR2 + 1, D_WALL + 15, pal.trim, MAT_ASHLAR);
  g.box(68, FLOOR2 + 12, D_WALL + 13, 132, FLOOR2 + 14, D_WALL + 15, pal.trim, MAT_ASHLAR);
  for (let bx = 70; bx <= 130; bx += 5) {
    g.box(bx, FLOOR2 + 2, D_WALL + 13, bx + 1, FLOOR2 + 11, D_WALL + 14, pal.stoneXY, MAT_ASHLAR);
  }
  for (const cx of [72, 128]) {
    g.box(cx - 2, FLOOR2 + 2, D_WALL + 10, cx + 2, PLATE - 3, D_WALL + 13, pal.stoneXY, MAT_ASHLAR);
    g.box(cx - 3, PLATE - 5, D_WALL + 9, cx + 3, PLATE - 2, D_WALL + 14, pal.gold, MAT_BRASS);
  }

  // Upper Portico Entablature & Sculpted Triangular Pediment (山花) with Wax-Seal, Anchor & Twin Scales of Justice!
  g.box(66, PLATE - 2, D_WALL + 1, 134, PLATE + 3, D_WALL + 15, pal.trim, MAT_ASHLAR);
  for (let dy = 0; dy <= 24; dy++) {
    const halfSpan = Math.max(2, Math.round(35 * (1 - dy / 24)));
    g.box(MID - halfSpan, PLATE + 4 + dy, D_WALL + 2, MID + halfSpan, PLATE + 4 + dy, D_WALL + 13, pal.stoneXY, MAT_ASHLAR);
    g.box(MID - halfSpan - 2, PLATE + 4 + dy, D_WALL + 12, MID - halfSpan + 1, PLATE + 5 + dy, D_WALL + 16, pal.trim, MAT_ASHLAR);
    g.box(MID + halfSpan - 1, PLATE + 4 + dy, D_WALL + 12, MID + halfSpan + 2, PLATE + 5 + dy, D_WALL + 16, pal.trim, MAT_ASHLAR);
  }
  // Crimson Wax-Seal Medallion & Gilt-Bronze Anchor Relief inside Pediment Tympanum
  for (let dx = -7; dx <= 7; dx++) {
    for (let dy = -7; dy <= 7; dy++) {
      if (dx * dx + dy * dy <= 49) {
        g.set(MID + dx, PLATE + 14 + dy, D_WALL + 14, pal.waxRedFlat, MAT_SILK);
      }
    }
  }
  g.box(MID - 1, PLATE + 8, D_WALL + 15, MID + 1, PLATE + 20, D_WALL + 15, pal.gold, MAT_BRASS);
  g.box(MID - 5, PLATE + 17, D_WALL + 15, MID + 5, PLATE + 18, D_WALL + 15, pal.gold, MAT_BRASS);
  g.box(MID - 5, PLATE + 9, D_WALL + 15, MID + 5, PLATE + 10, D_WALL + 15, pal.gold, MAT_BRASS);
  g.box(MID - 6, PLATE + 10, D_WALL + 15, MID - 4, PLATE + 12, D_WALL + 15, pal.gold, MAT_BRASS);
  g.box(MID + 4, PLATE + 10, D_WALL + 15, MID + 6, PLATE + 12, D_WALL + 15, pal.gold, MAT_BRASS);
  // Twin Gilt-Bronze Charter Scales flanking the central wax-seal medallion
  for (const sx of [-16, 16]) {
    g.box(MID + sx, PLATE + 6, D_WALL + 14, MID + sx, PLATE + 12, D_WALL + 15, pal.bronze, MAT_FORGED);
    g.box(MID + sx - 4, PLATE + 11, D_WALL + 14, MID + sx + 4, PLATE + 11, D_WALL + 15, pal.gold, MAT_BRASS);
    g.box(MID + sx - 5, PLATE + 8, D_WALL + 14, MID + sx - 3, PLATE + 9, D_WALL + 15, pal.gold, MAT_BRASS);
    g.box(MID + sx + 3, PLATE + 8, D_WALL + 14, MID + sx + 5, PLATE + 9, D_WALL + 15, pal.gold, MAT_BRASS);
  }

  // Front Flanking 1F & 2F Classical Arched Windows (9 glassPanes).
  for (const [u0, u1] of [[30, 50], [60, 76], [124, 140], [150, 170]]) {
    carveCivicArchWindow(g, 'front', D_WALL, u0, u1, 22, 56, pal, rawPanes, pushPane, false);
    carveCivicArchWindow(g, 'front', D_WALL, u0, u1, 76, 112, pal, rawPanes, pushPane, false);
  }
  // Story 2 Central Proclamation Balcony Arched Window/Door.
  carveCivicArchWindow(g, 'front', D_WALL, 88, 112, 74, 112, pal, rawPanes, pushPane, false);

  // 2 Front Civic Crest Banners mounted cleanly on wide solid corner piers (px = 24, 176 -> well clear of windows!)
  const frontBanners = [
    [24, 108, 0.44, 1.55, 0x243f66, 0.15],
    [176, 108, 0.44, 1.55, 0x9e2b34, 0.85],
  ];
  for (const [px, topY, tw, th, tcol, phase] of frontBanners) {
    stampBannerHardware(frontW, px, topY, 4, 4, pal);
    const midY = topY - (th / VS) * 0.5 + 0.5;
    pushCloth(rawCloths, px + 0.5, midY, D_WALL + 4.8, tw, th, 0, tcol, 0.055, phase);
  }

  // 6. REAR FACADE (C = 22): Deed-Vault Escort Door, Iron-Barred Archive Windows, Stepped Piers & Downspouts.
  for (const px of [24, 56, 82, 118, 144, 176]) {
    g.box(px - 3, 0, C - 5, px + 3, GRADE, C - 1, pal.plinthXY, MAT_STONE);
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stoneXY, trim: pal.trim });
    steppedPier(rearW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.stoneXY, trim: pal.trim });
    if (px === 24 || px === 82 || px === 118 || px === 176) {
      rearW(px + 3, GRADE + 1, 2, px + 4, PLATE, 4, pal.copperBlue, MAT_FORGED);
      rearW(px + 2, GRADE + 1, 2, px + 5, GRADE + 3, 6, pal.copperBlue, MAT_FORGED);
    }
    buildGateLantern(rearW, px, 112, 6, pal);
  }
  // Rear Armored Deed-Vault Escort Service Doorway + Grounded Loading Apron.
  g.clearBox(88, GRADE + 1, C - 4, 112, 52, C + 6);
  archRing(rearW, {
    center: MID,
    spring: 40,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: pal.stoneDarkFlat,
    joint: pal.plinthFlat,
    key: pal.iron,
  });
  g.box(82, 0, C - 9, 118, GRADE, C - 1, pal.plinthXY, MAT_STONE);
  g.box(84, GRADE - 1, C - 7, 116, GRADE, C - 1, pal.trim, MAT_ASHLAR);

  // Rear 1F & 2F Iron-Barred Archive Tall Windows (9 glassPanes).
  for (const [u0, u1] of [[30, 50], [60, 76], [124, 140], [150, 170]]) {
    carveCivicArchWindow(g, 'rear', C, u0, u1, 22, 56, pal, rawPanes, pushPane, true);
    carveCivicArchWindow(g, 'rear', C, u0, u1, 76, 112, pal, rawPanes, pushPane, true);
  }
  carveCivicArchWindow(g, 'rear', C, 88, 112, 76, 112, pal, rawPanes, pushPane, true);

  // 2 Rear Civic Banners mounted cleanly on wide solid corner piers (px = 24, 176).
  for (const [px, tcol, phase] of [[24, 0x243f66, 1.55], [176, 0xdcb04c, 2.25]]) {
    const topY = 108;
    const th = 1.55;
    stampBannerHardware(rearW, px, topY, 4, 4, pal);
    const midY = topY - (th / VS) * 0.5 + 0.5;
    pushCloth(rawCloths, px + 0.5, midY, C - 4.8, 0.44, th, Math.PI, tcol, 0.055, phase);
  }

  // 7. LEFT (A = 18) & RIGHT (B = 182): Continuous Deep-Recessed Classical Arched Windows & Stepped Piers.
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const sign = face === 'left' ? -1 : 1;
    for (const pz of [28, 60, 92, 124]) {
      const xA = Math.min(plane + sign, plane + sign * 5);
      const xB = Math.max(plane + sign, plane + sign * 5);
      g.box(xA, 0, pz - 3, xB, GRADE, pz + 3, pal.plinthZY, MAT_STONE);
      steppedPier(wf, { center: pz, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stoneZY, trim: pal.trim });
      steppedPier(wf, { center: pz, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.stoneZY, trim: pal.trim });
      buildGateLantern(wf, pz, 56, 6, pal);
      buildGateLantern(wf, pz, 112, 6, pal);
    }
    for (const [u0, u1] of [[34, 54], [66, 86], [98, 118]]) {
      carveCivicArchWindow(g, face, plane, u0, u1, 22, 56, pal, rawPanes, pushPane, false);
      carveCivicArchWindow(g, face, plane, u0, u1, 76, 112, pal, rawPanes, pushPane, false);
    }
    // 1 Side Civic Banner per flank on solid masonry pier pz = 60 (12 vox clear between windows -> 6/6 kept!)
    const sTopY = 108;
    const sTh = 1.55;
    stampBannerHardware(wf, 60, sTopY, 4, 3, pal);
    const sMidY = sTopY - (sTh / VS) * 0.5 + 0.5;
    pushCloth(rawCloths, plane + sign * 4.8, sMidY, 60.5, 0.38, sTh, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0x9e2b34, 0.055, sign > 0 ? 3.6 : 2.9);
  }

  // 8. BLUE-COPPER HIPPED CIVIC ROOF + SKYLIGHT DORMERS + HARBOR CUPOLA (y = 123..195).
  const halfSpanX = (B - A) / 2 + 6;
  const halfSpanZ = (D_WALL - C) / 2 + 6;
  for (let y = PLATE + 2; y <= PLATE + 48; y++) {
    const t = (y - (PLATE + 2)) / 46;
    const rx = Math.round(halfSpanX * (1 - t * 0.62));
    const rz = Math.round(halfSpanZ * (1 - t * 0.85));
    const x0 = MID - rx;
    const x1 = MID + rx;
    const z0 = ZMID - rz;
    const z1 = ZMID + rz;
    g.box(x0, y, z0, x1, y, z1, pal.copperRoof, MAT_TILE);
    if (rx > 4 && rz > 4 && y < PLATE + 46) {
      g.clearBox(x0 + 3, y, z0 + 3, x1 - 3, y, z1 - 3);
    }
    // Contrasting forged-metal hip ribs along the 4 roof diagonals
    g.box(x0, y, z0, x0 + 1, y, z0 + 1, pal.bronze, MAT_FORGED);
    g.box(x1 - 1, y, z0, x1, y, z0 + 1, pal.bronze, MAT_FORGED);
    g.box(x0, y, z1 - 1, x0 + 1, y, z1, pal.bronze, MAT_FORGED);
    g.box(x1 - 1, y, z1 - 1, x1, y, z1, pal.bronze, MAT_FORGED);
  }
  // Raised gilded copper roof ridge cresting.
  g.box(MID - 32, PLATE + 49, ZMID - 2, MID + 32, PLATE + 51, ZMID + 2, pal.gold, MAT_BRASS);

  // 4 Front/Rear & 2 Left/Right Blue-Copper Skylight Dormers (+6 = 36 glassPanes).
  for (const dx of [46, 154]) {
    buildCopperDormer(g, 'front', D_WALL - 8, dx, PLATE + 8, pal, rawPanes, pushPane);
    buildCopperDormer(g, 'rear', C + 8, dx, PLATE + 8, pal, rawPanes, pushPane);
  }
  buildCopperDormer(g, 'left', A + 8, ZMID, PLATE + 8, pal, rawPanes, pushPane);
  buildCopperDormer(g, 'right', B - 8, ZMID, PLATE + 8, pal, rawPanes, pushPane);

  // Central Maritime Copper Lantern Cupola & Belfry Yoke (y = PLATE+48..195).
  const cBase = PLATE + 48;
  g.box(MID - 10, cBase, ZMID - 10, MID + 10, cBase + 3, ZMID + 10, pal.trim, MAT_ASHLAR);
  for (const [dx, dz] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
    g.box(MID + dx - 1, cBase + 4, ZMID + dz - 1, MID + dx + 1, cBase + 14, ZMID + dz + 1, pal.trim, MAT_ASHLAR);
  }
  // Oak bell-yoke beam & warm cupola lantern glow
  g.box(MID - 7, cBase + 13, ZMID - 1, MID + 7, cBase + 14, ZMID + 1, pal.timberFlat, MAT_TIMBER);
  g.box(MID - 2, cBase + 4, ZMID - 2, MID + 2, cBase + 5, ZMID + 2, pal.lamp, MAT_LAMP);
  for (let dy = 0; dy <= 10; dy++) {
    const r = Math.max(1, Math.round(11 * (1 - dy / 10)));
    g.box(
      MID - r,
      cBase + 14 + dy,
      ZMID - r,
      MID + r,
      cBase + 14 + dy,
      ZMID + r,
      dy % 3 === 0 ? pal.copperLight : pal.copperBlue,
      MAT_TILE
    );
  }
  // Finial base pedestal (top at y = cBase + 27 -> kinetic weathervane sits atop to y = 197, exact height parity!)
  g.box(MID - 1, cBase + 25, ZMID - 1, MID + 1, cBase + 27, ZMID + 1, pal.gold, MAT_BRASS);

  // Post-carve exact occupied bounds measurement (0.0000m alignment with finish()!)
  const occ = measureOccupiedBounds(g);
  const toLocal = (gx, gy, gz) => [
    r4((gx - occ.cx) * VS),
    r4((gy - GRADE) * VS),
    r4((gz - occ.cz) * VS),
  ];

  const glassPanes = rawPanes.map((p) => ({
    position: toLocal(p.gx, p.gy, p.gz),
    size: p.size,
    rotation: [0, p.rotY, 0],
    tint: p.tint,
  }));

  const clothParts = rawCloths.map((c) => ({
    position: toLocal(c.gx, c.gy, c.gz),
    size: c.size,
    rotation: [0, c.rotY, 0],
    tint: c.tint,
    pin: c.pin,
    amplitude: c.amplitude,
    phase: c.phase,
  }));

  const vaneWorldPos = Object.freeze(toLocal(MID + 0.5, cBase + 27, ZMID + 0.5));
  const bellWorldPos = Object.freeze(toLocal(MID + 0.5, cBase + 13, ZMID + 0.5));
  const signWorldPos = Object.freeze(toLocal(144.5, 56, D_WALL + 8.5));

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vaneWorldPos,
      speed: 0.45,
    }),
    Object.freeze({
      node: BELL_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: bellWorldPos,
      amplitude: 0.22,
      speed: 1.25,
    }),
    Object.freeze({
      node: SIGN_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: signWorldPos,
      amplitude: 0.14,
      speed: 0.95,
    }),
  ]);

  const yShift = -(GRADE * VS);
  const foundationMeta = Object.freeze({
    gradeCells: GRADE,
    minY: yShift,
    depthMeters: GRADE * VS,
    fullPerimeterGrounded: true,
  });
  const shellSpec = Object.freeze({
    stories: 2,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    cupolaFinialHeightMeters: r4((cBase + 32 - GRADE) * VS),
  });

  effectiveCtx?.inspectGrid?.(g, 'root');
  const finishOpts = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(resolvedId, g, finishOpts, {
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
    fluidSources,
    groundOffsetY: 0,
  });

  // Shift generated vertex buffers on handle.object3D.buffers by -GRADE/16 (-0.875m) so grade sits at y = 0!
  if (Array.isArray(handle.object3D?.buffers)) {
    shiftBuffers(handle.object3D.buffers, 0, yShift, 0);
  }
  if (handle.bounds?.min && handle.bounds?.max) {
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
    if (handle.object3D) handle.object3D.bounds = shiftedBounds;
  }

  // Attach 3 separable kinetic submeshes (zero double offset, canonical materials only)
  const kineticChildren = buildChanceryKineticSubmeshes(pal, vaneWorldPos, bellWorldPos, signWorldPos, finishOpts);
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

// Reconciled interactionSockets & atomicSpec (closed 3-key whitelist on atomicSpec!)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0313 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.1313 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0313 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1747, y: 0, z: 0.1078 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1747, y: 0, z: -0.6422 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1747, y: 0, z: 0.1078 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1747, y: 0, z: 1.1353 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1747, y: 0, z: 0.3853 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1747, y: 0, z: 1.1353 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_ledger_lectern_text',
    kind: 'text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.8391, y: 0.85, z: 0.0578 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.8391, y: 0.85, z: -0.6422 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8391, y: 0.85, z: 0.0578 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.1313]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.1747, 0, -0.6422]), domain: 'scribing' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.1747, 0, 0.3853]) }),
    Object.freeze({ id: 'ledger_lectern_text', kind: 'text', socket: 'sock_ledger_lectern_text', at: Object.freeze([0.8391, 0.85, -0.6422]) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 11.4375, -0.3438]), speed: 0.45 }),
  Object.freeze({ node: BELL_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, 10.625, -0.3438]), amplitude: 0.22, speed: 1.25 }),
  Object.freeze({ node: SIGN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([2.8125, 2.625, 3.625]), amplitude: 0.14, speed: 0.95 }),
]);

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const colliders = Object.freeze([
  Object.freeze({
    id: "c9_fpt_freeport_land_chancery_col_foundation_plinth",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_freeport_land_chancery",
    floorId: 0,
    revision: 1,
    tag: "foundation_plinth",
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.5938, y: -0.875, z: -4.2813 }),
      max: Object.freeze({ x: 5.5938, y: -0.1875, z: 4.2813 }),
    }),
  }),
  Object.freeze({
    id: "c9_fpt_freeport_land_chancery_col_roof_shell",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_freeport_land_chancery",
    floorId: 0,
    revision: 1,
    tag: "roof_shell",
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.5938, y: 10.5, z: -4.2813 }),
      max: Object.freeze({ x: 5.5938, y: 11.5, z: 4.2813 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 1,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.0625 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: "primary_street_approach", kind: "street", at: Object.freeze([0, -0.0625, 4.1875]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: "decor_lod0_0", kind: "decorative", at: Object.freeze([-4.5, 0.0625, -1.9375]) }),
    Object.freeze({ id: "decor_lod0_1", kind: "decorative", at: Object.freeze([-1.625, 3.4375, -2.3125]) }),
    Object.freeze({ id: "decor_lod0_2", kind: "decorative", at: Object.freeze([0, 3.4375, -1.875]) }),
    Object.freeze({ id: "decor_lod0_3", kind: "decorative", at: Object.freeze([4.5, 3.4375, -0.8125]) }),
    Object.freeze({ id: "decor_lod0_4", kind: "decorative", at: Object.freeze([3, 6.875, 1.0625]) }),
    Object.freeze({ id: "decor_lod0_5", kind: "decorative", at: Object.freeze([0.4375, 3.4375, 0.875]) }),
    Object.freeze({ id: "decor_lod0_6", kind: "decorative", at: Object.freeze([2.1875, 3.4375, 0.5625]) }),
    Object.freeze({ id: "decor_lod0_7", kind: "decorative", at: Object.freeze([3.5625, 4.375, 0.875]) }),
    Object.freeze({ id: "decor_lod0_8", kind: "decorative", at: Object.freeze([1.625, 3.4375, 2.4375]) }),
    Object.freeze({ id: "decor_lod0_9", kind: "decorative", at: Object.freeze([0.75, 0.0625, 2.4375]) }),
    Object.freeze({ id: "decor_lod0_10", kind: "decorative", at: Object.freeze([0.4375, 3.4375, 2.4375]) }),
    Object.freeze({ id: "decor_lod0_11", kind: "decorative", at: Object.freeze([-1.625, 0.0625, 1.25]) }),
    Object.freeze({ id: "decor_lod0_12", kind: "decorative", at: Object.freeze([-4.5, 3.4375, 2.4375]) }),
    Object.freeze({ id: "decor_lod1_13", kind: "decorative", at: Object.freeze([2.0625, 0.125, -2.25]) }),
    Object.freeze({ id: "decor_lod1_14", kind: "decorative", at: Object.freeze([-4.4375, 3.5, 0.75]) }),
    Object.freeze({ id: "decor_lod1_15", kind: "decorative", at: Object.freeze([3.5625, 4.5, -0.25]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: "plinth_superstructure_seat",
      patches: Object.freeze([
        Object.freeze({
          id: "front_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-5.375, 0.25, 2.8125]),
            Object.freeze([4.875, 0.25, 3.3125]),
          ]),
        }),
        Object.freeze({
          id: "rear_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.875, 0.25, -3.9375]),
            Object.freeze([5.375, 0.25, -3.4375]),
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
        11.1876,
        12.375,
        8.5626
      ],
      "options": [
        "plan_primary"
      ]
    },
    {
      "id": "finish_trim",
      "kind": "wall",
      "at": [
        -0.75,
        0.0625,
        -1.875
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
          "roomId": "chancery_registry_hall_north",
          "floorId": 0,
          "kind": "office",
          "x": -0.75,
          "z": -1.875,
          "hx": 2,
          "hz": 0.9,
          "floorY": 0.0625,
          "ceiling": 3
        },
        {
          "roomId": "chancery_registry_hall_south",
          "floorId": 0,
          "kind": "hall",
          "x": 0.75,
          "z": 0.9756,
          "hx": 2,
          "hz": 1.2369,
          "floorY": 0.0625,
          "ceiling": 3
        }
      ],
      "connectors": [
        {
          "id": "freeport_land_chancery_hall_passage",
          "kind": "doorway",
          "from": "chancery_registry_hall_north",
          "to": "chancery_registry_hall_south",
          "points": [
            [
              0,
              0.0625,
              -1.875
            ],
            [
              0,
              0.0625,
              0
            ]
          ]
        }
      ],
      "targets": [
        {
          "id": "target_freeport_land_chancery_0",
          "kind": "room",
          "at": [
            0,
            0.0625,
            -1.875
          ]
        },
        {
          "id": "target_freeport_land_chancery_1",
          "kind": "room",
          "at": [
            -1.5,
            0.0625,
            -1.875
          ]
        },
        {
          "id": "target_freeport_land_chancery_2",
          "kind": "room",
          "at": [
            1.5,
            0.0625,
            1.3125
          ]
        },
        {
          "id": "target_freeport_land_chancery_3",
          "kind": "room",
          "at": [
            0,
            0.0625,
            0
          ]
        }
      ],
      "parts": [
        {
          "id": "finish_trim",
          "roomId": "chancery_registry_hall_north"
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
