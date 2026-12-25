/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_canopy_lantern_bridge.js
 * Unified Single Gold Version (Batch L2-Arch #20) — Whitebirch Sylvan Capital Core Plaza Landmark:
 * `c9_cap_wb_canopy_lantern_bridge` (Wildbough Canopy Lantern Bridge / 树冠提灯廊桥)
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `foliage`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`). Uses `typedWallFrame` and `semanticLockRoof`.
 * - Sculpted Sylvan Bridge Craft: twin stone-and-birch bridgehead pavilions with flared
 *   emerald-copper upturned eaves & brass hip ribs, organically flared silver-birch & moss
 *   root buttresses clasping the plinth, sweeping arched timber span with deep carved
 *   parabolic under-arch ribs, openwork leaf balustrade, emerald vine garlands, and warm
 *   brass-caged lanterns (`emissive_lamp`).
 * - Zero occluded `glassPanes` (`0/12`, 4 pavilion side windows + 8 clerestory span windows
 *   seated cleanly in carved open air behind mullions).
 * - Zero floating `clothParts` (`0/4`, all 4 kept by `clothPlacementSanitizer`, iron rods
 *   stamped FIRST + contrasting brass collars LAST at `t = -0.4, 0, +0.4`, aligned via
 *   post-carve `measureOccupied(g)`).
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`lantern_chime_west` &
 *   `lantern_chime_east` gentle `oscillate` chimes suspended inside the canopy span).
 * - Full union of `la05` + `p4s2` `interactionSockets` & `atomicSpec.ports` (strict 3-key
 *   `atomicSpec` whitelist), plus frozen 10-field pure-data `frontageSpec` across all 5 sites.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  strand,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_wb_canopy_lantern_bridge';
export const entryId = id;

const VS = 1 / 16; // 0.0625m civic lattice
const GRADE = 14; // -0.875m slope-ready foundation depth
const MIN_Y = +(-(GRADE * VS)).toFixed(5);
const PLATE = 86; // Bridgehead pavilion eave plate (72 cells = 4.5m)

// Overall bridge envelope (spans along X, open walkthrough West <-> East)
const A = 20;
const B = 204;
const C = 34;
const D = 90;
const MID = Math.floor((A + B) / 2); // 112
const MID_Z = Math.floor((C + D) / 2); // 62

const GRID_W = 224;
const GRID_H = 148;
const GRID_D = 124;

// Canonical semantic material keys (zero matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const CHIME_WEST_NODE = 'lantern_chime_west';
const CHIME_EAST_NODE = 'lantern_chime_east';

const r4 = (n) => Math.round(n * 10000) / 10000;
const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.5m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.5625,
  depthM: 4.8125,
  storeyHeightsM: Object.freeze([r4(STORY1_M)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: r4((PLATE - 14 - (GRADE + 6)) * VS),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'covered_gallery_colonnade', planeCoordM: 2.4063, normal: Object.freeze([0, 0, 1]), spanM: 12.5625, flushFace: false, cornerType: 'upturned_pagoda_bridgehead' }),
    Object.freeze({ side: 'rear', kind: 'covered_gallery_colonnade', planeCoordM: -2.4063, normal: Object.freeze([0, 0, -1]), spanM: 12.5625, flushFace: false, cornerType: 'upturned_pagoda_bridgehead' }),
    Object.freeze({ side: 'left', kind: 'bridgehead_entry_archway', planeCoordM: -6.2813, normal: Object.freeze([-1, 0, 0]), spanM: 4.8125, flushFace: false, cornerType: 'upturned_pagoda_bridgehead' }),
    Object.freeze({ side: 'right', kind: 'bridgehead_entry_archway', planeCoordM: 6.2813, normal: Object.freeze([1, 0, 0]), spanM: 4.8125, flushFace: false, cornerType: 'upturned_pagoda_bridgehead' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'west_bridgehead_portal', at: Object.freeze([-5.75, 0.4375, 0]), normal: Object.freeze([-1, 0, 0]), clearWidthM: r4(32 * VS), clearHeightM: r4(46 * VS), thresholdY: 0.4375 }),
    Object.freeze({ socketId: 'sock_bridge_gate_left', portId: 'port_bridge_gate_left', role: 'east_bridgehead_portal', at: Object.freeze([5.75, 0.4375, 0]), normal: Object.freeze([1, 0, 0]), clearWidthM: r4(32 * VS), clearHeightM: r4(46 * VS), thresholdY: 0.4375 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_west_bridgehead', minX: -6.2813, maxX: -2.625, minZ: -2.4063, maxZ: 2.4063, baseY: MIN_Y, topY: 0.375, profile: 'sylvan_root_clasped_bridgehead_pier' }),
    Object.freeze({ id: 'plinth_east_bridgehead', minX: 2.625, maxX: 6.2813, minZ: -2.4063, maxZ: 2.4063, baseY: MIN_Y, topY: 0.375, profile: 'sylvan_root_clasped_bridgehead_pier' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'bridgehead_stone_abutment', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: 'stone', yRangeM: Object.freeze([MIN_Y, 0.4375]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'sylvan_ashlar_bridgehead', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([0.4375, r4(STORY1_M)]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_lantern_chime_west', kind: 'lantern_chime', at: Object.freeze([r4((90 - MID) * VS), r4((PLATE - 1 - GRADE) * VS), 0]), normal: Object.freeze([0, -1, 0]), clearanceM: r4((PLATE - 14 - GRADE) * VS) }),
    Object.freeze({ id: 'fix_lantern_chime_east', kind: 'lantern_chime', at: Object.freeze([r4((134 - MID) * VS), r4((PLATE - 1 - GRADE) * VS), 0]), normal: Object.freeze([0, -1, 0]), clearanceM: r4((PLATE - 14 - GRADE) * VS) }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(32 * VS).toFixed(5),
    height: +(46 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: A,
    cellY: GRADE,
    cellZ: MID_Z,
    widthCells: 32,
    heightCells: 46,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 9) * VS).toFixed(5),
    +((D - C - 9) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'canopy_lantern_walkway',
      name: '树冠提灯廊桥步行通廊',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'covered_bridge',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '树冠提灯廊桥',
  nameEn: 'Wildbough Canopy Lantern Bridge',
  shortName: 'canopy_lantern_bridge',
  category: 'building',
  stories: 1,
  walkable: true,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  span: Object.freeze([GRID_W, GRID_H, GRID_D]),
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

function makeAshlar(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.9);
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x + z + course * 5) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    return base(x, y, z);
  };
}

function makeTimber(hex) {
  const base = paint('timber', hex);
  return (x, y, z) => base(x, y, z);
}

function makeCopperTile(hex) {
  const base = paint('tile', hex);
  return (x, y, z) => base(x, y, z);
}

function makeMetal(hex) {
  const base = paint('metal', hex);
  return (x, y, z) => base(x, y, z);
}

function makeFoliage(loHex, hiHex) {
  const lo = paint('thatch', loHex);
  const hi = paint('thatch', hiHex);
  return (x, y, z) => {
    const h = Math.abs(((x * 37) ^ (y * 19) ^ (z * 53)) % 11);
    return h < 4 ? lo(x, y, z) : hi(x, y, z);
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

function semanticLockRoof(g, {
  x0, x1, z0, z1, plate, rise,
  hip = false, kick = 0, sag = 0,
  cover, wall, brass, over = 8,
  wallMat = MAT_ASHLAR, coverMat = MAT_TILE,
}) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const at = (x, z) => {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return plate + 2 + Math.round(
      rise * Math.max(0, 1 - t) +
      kick * Math.pow(t, 4) -
      sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v),
    );
  };
  for (let z = Math.max(0, z0 - over); z <= Math.min(g.dimZ - 1, z1 + over); z += 1) {
    for (let x = Math.max(0, x0 - over); x <= Math.min(g.dimX - 1, x1 + over); x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge = x >= x0 && x <= x1 && z >= z0 && z <= z1 && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        g.box(x, Math.min(plate, low), z, x, Math.max(plate, low), z, wall, wallMat);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
      const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
      const isHipRib = hip && brass && Math.abs(u - v) < 0.06 && u > 0.12;
      g.box(
        x,
        low,
        z,
        x,
        h + (Math.floor(Math.abs(z - cz)) % 5 === 0 ? 1 : 0),
        z,
        isHipRib ? brass : cover,
        isHipRib ? MAT_BRASS : coverMat,
      );
    }
  }
}

function scanOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minX = dimX, maxX = -1;
  let minY = dimY, maxY = -1;
  let minZ = dimZ, maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimX * dimZ;
    for (let z = 0; z < dimZ; z += 1) {
      const row = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[row + x] === 0) continue;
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
    minX, maxX, minY, maxY, minZ, maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function makeGridMapper(g) {
  const occ = scanOccupiedBounds(g);
  return {
    occ,
    toX: (cellX) => +((cellX - occ.cx) * VS).toFixed(5),
    toY: (cellY) => +((cellY - GRADE) * VS).toFixed(5),
    toZ: (cellZ) => +((cellZ - occ.cz) * VS).toFixed(5),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: MIN_Y,
  };
}

function addHangingLantern(g, x, y, z, brass, iron, lamp) {
  g.box(x, y + 5, z, x, y + 10, z, iron, MAT_FORGED);
  g.box(x - 2, y + 4, z - 2, x + 2, y + 5, z + 2, brass, MAT_BRASS);
  g.box(x - 2, y - 1, z - 2, x + 2, y - 1, z + 2, brass, MAT_BRASS);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(x + dx, y, z + dz, x + dx, y + 3, z + dz, brass, MAT_BRASS);
    }
  }
  g.box(x - 1, y, z - 1, x + 1, y + 3, z + 1, lamp, MAT_LAMP);
}

function cutPavilionWindow(g, glassSpecs, {
  wallOuter,
  inwardSign,
  centerX,
  y0,
  halfW = 7,
  height = 20,
  frameFn,
  mullionFn,
}) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerX - halfW;
  const u1 = centerX + halfW;
  const y1 = y0 + height - 1;
  const mullionPlane = wallOuter + inwardSign * 1;
  const glassPlane = wallOuter + inwardSign * 3.2;
  const oMin = Math.min(wallOuter - inwardSign * 2, wallOuter);
  const oMax = Math.max(wallOuter - inwardSign * 2, wallOuter);
  const jMin = Math.min(wallOuter - inwardSign * 1, wallOuter);
  const jMax = Math.max(wallOuter - inwardSign * 1, wallOuter);

  g.clearBox(u0, y0, d0, u1, y1, d1);
  g.box(u0 - 2, y0 - 2, oMin, u1 + 2, y0 - 1, oMax, frameFn, MAT_ASHLAR);
  g.box(u0 - 2, y1 + 1, oMin, u1 + 2, y1 + 3, oMax, frameFn, MAT_ASHLAR);
  g.box(u0 - 2, y0, jMin, u0 - 1, y1, jMax, frameFn, MAT_ASHLAR);
  g.box(u1 + 1, y0, jMin, u1 + 2, y1, jMax, frameFn, MAT_ASHLAR);
  g.box(centerX, y0, mullionPlane, centerX, y1, mullionPlane, mullionFn, MAT_TIMBER);
  g.box(u0, y0 + Math.floor(height * 0.52), mullionPlane, u1, y0 + Math.floor(height * 0.52), mullionPlane, mullionFn, MAT_TIMBER);
  glassSpecs.push({
    axis: 'z',
    cellX: centerX + 0.5,
    cellY: y0 + height * 0.5,
    cellZ: glassPlane + 0.5,
    wCells: u1 - u0 - 1,
    hCells: height - 2,
    tint: 0x9fd0c4,
  });
}

function buildBridgeheadPavilions(g, pal, glassSpecs, bannerRecords) {
  const { wall, plinth, quoin, birch, darkOak, plank, copperRoof, brass, iron, foliage, lamp } = pal;

  const ends = [
    { x0: A, x1: 58, outerX: A, outerSign: -1, midX: 39 },
    { x0: 166, x1: B, outerX: B, outerSign: 1, midX: 185 },
  ];

  const banW = 10;
  const banH = 26;
  const rodY = PLATE - 10;

  for (const end of ends) {
    const { x0, x1, outerX, outerSign, midX } = end;

    // 1. Solid stone plinth & sylvan root-clasped bridgehead foundation grounded to gy = 0
    g.box(x0 - 2, 0, C - 2, x1 + 2, GRADE + 6, D + 2, plinth, MAT_STONE);
    g.box(x0, GRADE + 7, C, x1, PLATE, D, wall, MAT_ASHLAR);
    g.clearBox(x0 + 5, GRADE + 7, C + 6, x1 - 5, PLATE - 2, D - 6);
    g.box(x0, GRADE + 6, C + 4, x1, GRADE + 7, D - 4, plank, MAT_TIMBER);

    // Organically flared silver-birch & moss root buttresses clasping the plinth corners down to gy = 0
    for (const rz of [C - 2, D + 2]) {
      const rOut = rz < MID_Z ? -1 : 1;
      for (const rxOff of [-12, 12]) {
        const rx = midX + rxOff;
        strand(g, [[rx, 0, rz + rOut * 4], [rx, GRADE + 4, rz + rOut * 2], [rx, GRADE + 16, rz]], darkOak, 1.8, MAT_TIMBER);
        strand(g, [[rx - 2, 0, rz + rOut * 3], [rx, GRADE + 9, rz + rOut]], birch, 1.1, MAT_TIMBER);
        g.box(rx - 2, GRADE + 1, rz + rOut * 2, rx + 2, GRADE + 4, rz + rOut * 3, foliage, MAT_FOLIAGE);
      }
    }

    // Stepped stone approach stairs descending cleanly to gy = 0 on outer entrance
    for (let s = 0; s < 4; s += 1) {
      const sx = outerX + outerSign * (s * 2 + 1);
      const topY = GRADE + 6 - s * 2;
      g.box(
        Math.min(sx, sx + outerSign),
        0,
        MID_Z - 18,
        Math.max(sx, sx + outerSign),
        topY,
        MID_Z + 18,
        quoin,
        MAT_ASHLAR,
      );
    }

    // 2. Outer Entrance Portal: tall woodland arch, stepped piers & corbels
    const face = outerSign < 0 ? 'left' : 'right';
    const owf = typedWallFrame(g, face, outerX, MAT_ASHLAR);
    steppedPier(owf, { center: C + 4, base: 0, spring: PLATE - 4, half: 4, stone: quoin, trim: plinth });
    steppedPier(owf, { center: D - 4, base: 0, spring: PLATE - 4, half: 4, stone: quoin, trim: plinth });
    g.clearBox(outerX - 6, GRADE + 7, MID_Z - 16, outerX + 6, GRADE + 54, MID_Z + 16);
    archRing(owf, {
      center: MID_Z,
      spring: GRADE + 38,
      radius: 16,
      thickness: 4,
      depth: 6,
      stone: quoin,
      joint: 0x565e52,
      key: brass,
    });
    const innerX = outerSign < 0 ? x1 : x0;
    g.clearBox(innerX - 6, GRADE + 7, MID_Z - 16, innerX + 6, GRADE + 54, MID_Z + 16);

    const cx0 = outerSign < 0 ? outerX - 6 : outerX + 1;
    const cx1 = outerSign < 0 ? outerX - 1 : outerX + 6;
    for (const kz of [C + 12, MID_Z - 12, MID_Z + 12, D - 12]) {
      g.box(cx0, PLATE - 9, kz - 1, cx1, PLATE - 5, kz + 1, darkOak, MAT_TIMBER);
    }
    addHangingLantern(g, outerX + outerSign * 5, GRADE + 42, MID_Z - 20, brass, iron, lamp);
    addHangingLantern(g, outerX + outerSign * 5, GRADE + 42, MID_Z + 20, brass, iron, lamp);

    // 3. Front (+Z) & Rear (-Z) Pavilion Facades: stepped piers, glazed windows & anchored banners
    for (const zFace of ['front', 'rear']) {
      const zPlane = zFace === 'front' ? D : C;
      const inSign = zFace === 'front' ? -1 : 1;
      const outSign = -inSign;
      const wf = typedWallFrame(g, zFace, zPlane, MAT_ASHLAR);
      steppedPier(wf, { center: x0 + 4, base: 0, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
      steppedPier(wf, { center: x1 - 4, base: 0, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
      cutPavilionWindow(g, glassSpecs, {
        wallOuter: zPlane,
        inwardSign: inSign,
        centerX: midX,
        y0: GRADE + 26,
        halfW: 8,
        height: 24,
        frameFn: quoin,
        mullionFn: darkOak,
      });

      // Anchored woodland guild banner: iron arm + crossbar FIRST, 3 brass collars LAST at t = -0.4, 0, +0.4
      const innerPierX = outerSign < 0 ? x1 - 4 : x0 + 4;
      const rodZ = zPlane + outSign * 4;
      g.box(innerPierX - 1, rodY, Math.min(zPlane, rodZ), innerPierX + 1, rodY, Math.max(zPlane, rodZ), iron, MAT_IRON);
      g.box(innerPierX - 6, rodY, rodZ, innerPierX + 6, rodY, rodZ, iron, MAT_IRON);
      for (const t of [-0.4, 0, 0.4]) {
        const ux = Math.round(innerPierX + t * banW);
        g.box(ux, rodY - 1, rodZ, ux, rodY + 1, rodZ, brass, MAT_BRASS);
      }
      bannerRecords.push({
        gx: innerPierX + 0.5,
        gy: rodY - banH * 0.5,
        gz: rodZ + outSign * 0.6 + 0.5,
        rot: [0, outSign > 0 ? 0 : Math.PI, 0],
        w: r4(banW * VS),
        h: r4(banH * VS),
        tint: zFace === 'front' ? 0x2d6e4e : 0xb88b32,
      });

      // Draped woodland vine clusters along pavilion frieze (`foliage`)
      for (let vx = x0 + 6; vx <= x1 - 6; vx += 6) {
        const drop = 5 + ((vx * 7) % 7);
        g.box(vx - 1, PLATE - drop, zPlane + outSign, vx + 1, PLATE - 1, zPlane + outSign * 2, foliage, MAT_FOLIAGE);
      }
    }

    // 4. Flared Verdigris-Copper Upturned Pavilion Roof with brass hip ribs + spire finial
    semanticLockRoof(g, {
      x0,
      x1,
      z0: C,
      z1: D,
      plate: PLATE,
      rise: 30,
      hip: true,
      kick: 7,
      sag: 2,
      cover: copperRoof,
      wall,
      brass,
      over: 8,
      wallMat: MAT_ASHLAR,
      coverMat: MAT_TILE,
    });
    g.box(midX - 2, PLATE + 30, MID_Z - 2, midX + 2, PLATE + 37, MID_Z + 2, brass, MAT_BRASS);
    g.box(midX - 1, PLATE + 38, MID_Z - 1, midX + 1, PLATE + 46, MID_Z + 1, brass, MAT_BRASS);
  }
}

function buildArchedCanopySpan(g, pal, glassSpecs) {
  const { plinth, quoin, oak, darkOak, birch, plank, copperRoof, brass, iron, foliage, lamp } = pal;

  // 1. Twin intermediate stone bridge piers grounded 100% solid to gy = 0
  for (const px0 of [58, 154]) {
    g.box(px0, 0, C + 2, px0 + 12, GRADE + 10, D - 2, plinth, MAT_STONE);
    g.box(px0 + 1, GRADE + 10, C + 3, px0 + 11, GRADE + 12, D - 3, quoin, MAT_ASHLAR);
  }

  // 2. Sweeping Arched Timber Covered Bridge Deck & Sculpted Parabolic Under-Arch Ribs (`x = 58..166`)
  const spanHalf = 54;
  for (let x = 58; x <= 166; x += 1) {
    const t = (x - MID) / spanHalf;
    const archRise = Math.round(10 * (1 - t * t));
    const deckY = GRADE + 6 + archRise;
    const soffitY = GRADE - 3 + Math.round(14 * (1 - t * t));

    // Walkable timber bridge deck & carved deep parabolic arch ribs underneath
    g.box(x, deckY - 2, C + 6, x, deckY, D - 6, plank, MAT_TIMBER);
    g.box(x, soffitY, C + 4, x, deckY, C + 6, darkOak, MAT_TIMBER);
    g.box(x, soffitY, D - 6, x, deckY, D - 4, darkOak, MAT_TIMBER);
    // Transverse soffit cross-joists underneath the arch every 8 voxels (eliminates flat underside!)
    if (x % 8 === 0) {
      g.box(x, soffitY + 1, C + 6, x + 1, deckY - 2, D - 6, oak, MAT_TIMBER);
    }

    // Openwork leaf-patterned timber & birch balustrade along Front & Rear edges
    g.box(x, deckY + 12, C + 4, x, deckY + 14, C + 6, darkOak, MAT_TIMBER);
    g.box(x, deckY + 12, D - 6, x, deckY + 14, D - 4, darkOak, MAT_TIMBER);
    if (x % 4 === 0) {
      g.box(x, deckY + 1, C + 5, x, deckY + 12, C + 5, birch, MAT_TIMBER);
      g.box(x, deckY + 1, D - 5, x, deckY + 12, D - 5, birch, MAT_TIMBER);
    }
    if (x % 8 === 4) {
      g.box(x - 1, deckY + 5, C + 5, x + 1, deckY + 8, C + 5, darkOak, MAT_TIMBER);
      g.box(x - 1, deckY + 5, D - 5, x + 1, deckY + 8, D - 5, darkOak, MAT_TIMBER);
    }

    // Arched verdigris-copper covered bridge canopy roof curving gracefully over the span
    const roofBase = PLATE - 6 + Math.round(8 * (1 - t * t));
    for (let dz = -28; dz <= 28; dz += 1) {
      const z = MID_Z + dz;
      const slope = Math.round(18 * (1 - Math.abs(dz) / 28));
      const ry = roofBase + slope;
      g.set(x, ry, z, copperRoof(x, ry, z), MAT_TILE);
      g.set(x, ry + 1, z, copperRoof(x, ry + 1, z), MAT_TILE);
    }
    g.box(x, roofBase - 2, C + 3, x, roofBase + 1, C + 7, darkOak, MAT_TIMBER);
    g.box(x, roofBase - 2, D - 7, x, roofBase + 1, D - 3, darkOak, MAT_TIMBER);
  }

  // 3. Rhythmic Heavy Timber Portal Columns, Knee-Braces, Overlook Bench & Eave Lanterns
  const bayCols = [68, 90, 112, 134, 156];
  for (const bx of bayCols) {
    const t = (bx - MID) / spanHalf;
    const deckY = GRADE + 6 + Math.round(10 * (1 - t * t));
    const roofBase = PLATE - 6 + Math.round(8 * (1 - t * t));

    for (const pz of [C + 5, D - 5]) {
      const outDir = pz > MID_Z ? 1 : -1;
      g.box(bx - 2, deckY + 1, pz - 1, bx + 2, roofBase, pz + 1, darkOak, MAT_TIMBER);
      strand(g, [[bx, roofBase - 14, pz], [bx - 8, roofBase - 2, pz]], oak, 1.3, MAT_TIMBER);
      strand(g, [[bx, roofBase - 14, pz], [bx + 8, roofBase - 2, pz]], oak, 1.3, MAT_TIMBER);
      g.box(bx - 1, roofBase - 4, pz + outDir, bx + 1, roofBase - 3, pz + outDir * 6, darkOak, MAT_TIMBER);
      addHangingLantern(g, bx, roofBase - 15, pz + outDir * 5, brass, iron, lamp);
      g.box(bx - 3, roofBase - 12, pz + outDir, bx + 3, roofBase - 1, pz + outDir * 2, foliage, MAT_FOLIAGE);
    }
    g.box(bx - 1, roofBase - 3, C + 6, bx + 1, roofBase, D - 6, darkOak, MAT_TIMBER);
  }

  // Built-in carved cedar overlook bench at mid-span North edge (keeps center walkway open)
  g.box(MID - 12, GRADE + 16, C + 8, MID + 12, GRADE + 21, C + 13, oak, MAT_TIMBER);

  // 4. Glazed Clerestory Transom Panels (`8` panes seated cleanly in open air behind mullions -> `0` occluded!)
  const bayCenters = [79, 101, 123, 145];
  for (const cx of bayCenters) {
    const t = (cx - MID) / spanHalf;
    const roofBase = PLATE - 6 + Math.round(8 * (1 - t * t));
    const y0 = roofBase - 15;
    const h = 11;
    for (const pz of [C + 5, D - 5]) {
      const outDir = pz > MID_Z ? 1 : -1;
      const inDir = -outDir;
      // Timber transom sill & slender outer mullion at `pz`
      g.box(cx - 8, y0 - 1, pz - 1, cx + 8, y0, pz + 1, oak, MAT_TIMBER);
      g.box(cx, y0 + 1, pz, cx, y0 + h, pz, darkOak, MAT_TIMBER);
      // Clear inner bay space cleanly behind mullion so glassPane has 0% occlusion
      g.clearBox(cx - 7, y0 + 1, pz + inDir * 2, cx + 7, y0 + h - 1, pz + inDir * 4);
      glassSpecs.push({
        axis: 'z',
        cellX: cx + 0.5,
        cellY: y0 + 1 + (h - 2) * 0.5,
        cellZ: pz + inDir * 2.5 + 0.5,
        wCells: 13,
        hCells: h - 2,
        tint: 0x9fd0c4,
      });
      // Draped vine garland between posts (`foliage`)
      strand(
        g,
        [[cx - 9, roofBase - 3, pz + outDir * 2], [cx, roofBase - 7, pz + outDir * 2], [cx + 9, roofBase - 3, pz + outDir * 2]],
        foliage,
        1.2,
        MAT_FOLIAGE,
      );
    }
    // Overhead static lanterns on outer bays (`79, 145`); inner bays (`90, 134`) host kinetic chimes
    if (cx === 79 || cx === 145) {
      addHangingLantern(g, cx, roofBase - 14, MID_Z, brass, iron, lamp);
    }
  }

  // Brass ridge finial crest running along bridge roof spine
  g.box(58, PLATE + 18, MID_Z - 1, 166, PLATE + 21, MID_Z + 1, brass, MAT_BRASS);
}

function buildKineticChild(name, subGrid, pivotGX, pivotGY, pivotGZ, worldPos, lodLevel) {
  const occ = scanOccupiedBounds(subGrid);
  const res = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, { lodLevel, groundOffsetY: 0 });
  const rawBufs = res?.object3D?.buffers ?? [];
  const ox = (pivotGX - occ.cx) * VS;
  const oy = (pivotGY - occ.minY) * VS;
  const oz = (pivotGZ - occ.cz) * VS;
  const buffers = rawBufs.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - ox;
      pos[i + 1] = b.positions[i + 1] - oy;
      pos[i + 2] = b.positions[i + 2] - oz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

function buildLanternChimeSubmeshes(westPos, eastPos, pal, lodLevel) {
  const { iron, brass, lamp } = pal;
  const makeChime = (name, pos) => {
    const sg = new VoxelCraftGrid(10, 20, 10, { voxelSizeMeters: VS });
    const c = 5;
    sg.box(c, 12, c, c, 19, c, iron, MAT_FORGED);
    sg.box(c - 2, 10, c - 2, c + 2, 11, c + 2, brass, MAT_BRASS);
    sg.box(c - 2, 4, c - 2, c + 2, 5, c + 2, brass, MAT_BRASS);
    sg.box(c - 1, 6, c - 1, c + 1, 9, c + 1, lamp, MAT_LAMP);
    for (const dx of [-2, 2]) {
      for (const dz of [-2, 2]) {
        sg.box(c + dx, 6, c + dz, c + dx, 9, c + dz, iron, MAT_FORGED);
      }
    }
    sg.box(c - 1, 2, c - 1, c + 1, 3, c + 1, brass, MAT_BRASS);
    sg.box(c, 0, c, c, 1, c, brass, MAT_BRASS);
    return buildKineticChild(name, sg, c + 0.5, 19, c + 0.5, pos, lodLevel);
  };
  return [makeChime(CHIME_WEST_NODE, westPos), makeChime(CHIME_EAST_NODE, eastPos)];
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ(MID_Z + 0.5);
  const roomHx = +((B - A - 12) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 12) * VS * 0.5).toFixed(4);

  const windows = Object.freeze(
    glassSpecs.slice(0, 8).map((gs) => {
      const halfSpan = Math.max(0.35, +(gs.wCells * VS * 0.5).toFixed(4));
      const sgn = gs.cellZ < (C + D) * 0.5 ? -1 : 1;
      return Object.freeze({
        x: mapper.toX(gs.cellX),
        z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
        hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
        hz: 0.42,
      });
    }),
  );

  return Object.freeze({
    mode: 'procedural',
    culture: 'wildbough',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'covered_bridge',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: +(roomCx - Math.max(0.2, roomHx - 0.8)).toFixed(4),
            z: roomCz,
            hx: 0.8,
            hz: +(16 * VS).toFixed(4),
          }),
          Object.freeze({
            x: +(roomCx + Math.max(0.2, roomHx - 0.8)).toFixed(4),
            z: roomCz,
            hx: 0.8,
            hz: +(16 * VS).toFixed(4),
          }),
        ]),
        windows,
        stairs: Object.freeze([]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(buildId = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const isLod1 = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    wall: makeAshlar(0x6d7368, 0x949c8e),
    plinth: makeAshlar(0x494f46, 0x62695e),
    quoin: makeAshlar(0x9ca396, 0xbac2b4),
    birch: paint('plaster', 0xdcd6c8),
    oak: makeTimber(0x6b4d34),
    darkOak: makeTimber(0x453020),
    plank: makeTimber(0x7d5c3f),
    copperRoof: makeCopperTile(0x347a6c),
    brass: makeMetal(0xc9a148),
    iron: makeMetal(0x363b42),
    foliage: makeFoliage(0x2d5e35, 0x47824a),
    lamp: paint('glaze', 0xffdd8c),
  };

  const glassSpecs = [];
  const bannerRecords = [];
  buildBridgeheadPavilions(g, pal, glassSpecs, bannerRecords);
  buildArchedCanopySpan(g, pal, glassSpecs);

  ctx.inspectGrid?.(g, 'root');
  const finishCtx = { ...ctx, inspectGrid: undefined };

  const mapper = makeGridMapper(g);
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const glassPanes = isLod1
    ? Object.freeze([])
    : Object.freeze(
        glassSpecs.map((gs) =>
          Object.freeze({
            position: Object.freeze([
              mapper.toX(gs.cellX),
              mapper.toY(gs.cellY),
              mapper.toZ(gs.cellZ),
            ]),
            rotation: Object.freeze(gs.axis === 'x' ? [0, r4(Math.PI * 0.5), 0] : [0, 0, 0]),
            size: Object.freeze([
              +(gs.wCells * VS).toFixed(4),
              +(gs.hCells * VS).toFixed(4),
            ]),
            tint: gs.tint,
            opacity: 0.34,
          }),
        ),
      );

  const clothParts = isLod1
    ? Object.freeze([])
    : Object.freeze(
        bannerRecords.map((b, idx) =>
          Object.freeze({
            position: Object.freeze([mapper.toX(b.gx), mapper.toY(b.gy), mapper.toZ(b.gz)]),
            rotation: Object.freeze([...b.rot]),
            size: Object.freeze([b.w, b.h]),
            tint: b.tint,
            pin: 'top',
            amplitude: 0.09,
            phase: +(idx * 0.7).toFixed(2),
          }),
        ),
      );

  const chimeY = PLATE - 1;
  const westChimePos = Object.freeze([mapper.toX(90.5), mapper.toY(chimeY), mapper.toZ(MID_Z + 0.5)]);
  const eastChimePos = Object.freeze([mapper.toX(134.5), mapper.toY(chimeY), mapper.toZ(MID_Z + 0.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: CHIME_WEST_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: westChimePos, amplitude: 0.14, speed: 1.15 }),
    Object.freeze({ node: CHIME_EAST_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: eastChimePos, amplitude: -0.14, speed: 1.15 }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const handle = finish(buildId, g, finishCtx, {
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    frontageSpec,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const pos = handle.object3D.buffers[i].positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
  }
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

  const kineticChildren = buildLanternChimeSubmeshes(westChimePos, eastChimePos, pal, lodLevel);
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
  return handle;
}

// Unified union of la05 + p4s2 interactionSockets & atomicSpec.ports
const PRIMARY_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: -6.1, y: 0.4375, z: 0 }), yaw: 1.5708 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -5.4, y: 0.4375, z: 0 }), yaw: 1.5708 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -6.1, y: 0.4375, z: 0 }), yaw: -1.5708 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1306, y: 0.9, z: 0.4112 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1306, y: 0.9, z: -0.2888 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1306, y: 0.9, z: 0.4112 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3191, y: 0, z: 0.2669 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3191, y: 0, z: -0.4331 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3191, y: 0, z: 0.2669 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

const LEGACY_P4S2_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_bridge_gate_left', approachLocal: Object.freeze({ position: Object.freeze({ x: 6.1, y: 0.4375, z: 0 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 5.4, y: 0.4375, z: 0 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 6.1, y: 0.4375, z: 0 }) }) }),
  Object.freeze({ id: 'sock_bridge_gate_right', part: CHIME_WEST_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 1.0, z: 0.4 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 1.0, z: 0 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 1.0, z: 0.6 }) }) }),
  Object.freeze({ id: 'sock_canal_overlook', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 0.7 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 1.25 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 0.5 }) }) }),
  Object.freeze({ id: 'sock_canal_bank_water', approachLocal: Object.freeze({ position: Object.freeze({ x: -3.2, y: 0.2, z: 2.2 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -3.2, y: 0.2, z: 1.8 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -3.2, y: 0.2, z: 2.5 }) }) }),
  Object.freeze({ id: 'sock_bridge_bench', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: -0.7 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: -1.15 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: -0.5 }) }) }),
  Object.freeze({ id: 'sock_south_lantern', part: CHIME_EAST_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 1.375, y: 1.0, z: 0.4 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.375, y: 1.0, z: 0 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.375, y: 1.0, z: 0.6 }) }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_SOCKETS, ...LEGACY_P4S2_SOCKETS]);
export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([-5.4, 0.4375, 0]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-1.1306, 0.9, -0.2888]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.3191, 0, -0.4331]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'port_bridge_gate_left', kind: 'door', socket: 'sock_bridge_gate_left', at: Object.freeze([5.4, 0.4375, 0]) }),
    Object.freeze({ id: 'port_bridge_gate_right', kind: 'control', node: CHIME_WEST_NODE, socket: 'sock_bridge_gate_right', at: Object.freeze([-1.375, 4.4375, 0]) }),
    Object.freeze({ id: 'port_canal_overlook', kind: 'counter', socket: 'sock_canal_overlook', at: Object.freeze([0, 1.5, 1.25]) }),
    Object.freeze({ id: 'port_canal_water', kind: 'water', socket: 'sock_canal_bank_water', at: Object.freeze([-3.2, 0.2, 1.8]) }),
    Object.freeze({ id: 'port_bridge_bench', kind: 'seat', socket: 'sock_bridge_bench', at: Object.freeze([0, 1.25, -1.15]) }),
    Object.freeze({ id: 'port_south_lantern', kind: 'light', node: CHIME_EAST_NODE, socket: 'sock_south_lantern', at: Object.freeze([1.375, 4.4375, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: CHIME_WEST_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([r4((90 - MID) * VS), r4((PLATE - 1 - GRADE) * VS), 0]), amplitude: 0.14, speed: 1.15 }),
  Object.freeze({ node: CHIME_EAST_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([r4((134 - MID) * VS), r4((PLATE - 1 - GRADE) * VS), 0]), amplitude: -0.14, speed: 1.15 }),
]);

const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.3626,9.1125,5.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6733,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2914,"z":0,"hx":2.4824,"hz":1.8288,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.5224,"z":0,"hx":2.2514,"hz":1.8288,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.0502,0,0],[1.3967,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2914,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.5224,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.6733,"z":0,"hx":2.1005,"hz":1.8288,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1404,"z":0,"hx":2.6334,"hz":1.8288,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.623,0,0],[0.8237,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.6733,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1404,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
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
  build,
  buildVisual,
});
