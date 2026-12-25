/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la11_living_bough_gatehouse.js
 * Unified Single Gold Version (Batch L2-Arch #19) — Whitebirch Sylvan Capital Core Plaza:
 * `c9_cap_wb_living_bough_gatehouse` (Living-Bough Pilgrim Arch Gatehouse / 翠枝迎客门)
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero non-canonical material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `foliage`, `silk`, `iron`,
 *   `forged_metal`, `brass`, `emissive_lamp`).
 * - Grounded mossy-limestone plinth (`minY === 0`), through-passage flagstone roadbed,
 *   orthogonal coursed Whitebirch pale limestone ashlar (`xy`/`zy`) on 1F, carved whitebirch
 *   timber-frame & plaster bays on 2F, true curved living-bough central through-passage
 *   archway wreathed in sculpted boughs/vines/blossoms, twin emerald-shingle watchtower spires
 *   with whitebirch hip ribs and gilt finials, and continuous solid-cribbed 22-step birch
 *   staircase (`rise=2, run=3, width=16`) connecting 1F (`y=14`) to 2F (`y=58`).
 * - Zero occluded `glassPanes`: exterior birch fretwork mullions strictly at `d = -1`,
 *   rectangular window panes strictly in open air at `d = -3.2` with warm interior glow at
 *   `d = -5`.
 * - Zero floating `clothParts`: 4 emerald-and-gold Whitebirch welcome banners anchored
 *   directly onto solid watchtower masonry piers (`bx = 48, 156`, front & rear) with dark
 *   `iron` bars stamped FIRST and contrasting `brass` suspension collars stamped LAST at
 *   `t = -0.4, 0, +0.4` (`pin gap === 0`).
 * - Full unified `interactionSockets`, `atomicSpec.ports`, `roomKit`, dry `fluidContainers`,
 *   and frozen 10-field pure-data `frontageSpec` across all 5 descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_wb_living_bough_gatehouse';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GX = 204;
const GY = 188;
const GZ = 152;

const GRADE = 14; // 1F standing surface y=15 -> 0.9375m, minY === 0
const PLAN_A = 24;
const PLAN_B = 180;
const PLAN_C = 24;
const PLAN_D = 128;
const PLAN_MID = 102;
const Z_MID = 76;
const TOWER_W_END = 72;
const TOWER_E_START = 132;
const FLOOR2 = 58; // GRADE(14) + 22 steps * rise 2 = 58
const PLATE = 112;
const ARCH_HALF = 20;

// Canonical semantic material keys (zero matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const r4 = (n) => Number(n.toFixed(4));
const FLOOR1_Y_M = r4((GRADE + 1) * VS); // 0.9375m
const FLOOR2_Y_M = r4((FLOOR2 + 1) * VS); // 3.6875m
const STORY1_H_M = r4((FLOOR2 - 2 - GRADE) * VS); // 2.625m
const STORY2_H_M = r4((PLATE - 2 - FLOOR2) * VS); // 3.25m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  grade: GRADE,
  plate: PLATE,
  style: 'whitebirch_living_bough_gatehouse',
  frontAxis: '+z',
  stories: 2,
  throughPassage: true,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.4375,
  depthM: 7.3125,
  storeyHeightsM: Object.freeze([STORY1_H_M, STORY2_H_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'living_bough_pilgrim_arch_facade', planeCoordM: 3.6563, normal: Object.freeze([0, 0, 1]), spanM: 10.4375, flushFace: false, cornerType: 'stepped_watchtower_corner' }),
    Object.freeze({ side: 'rear', kind: 'living_bough_rear_arch_facade', planeCoordM: -3.6563, normal: Object.freeze([0, 0, -1]), spanM: 10.4375, flushFace: false, cornerType: 'stepped_watchtower_corner' }),
    Object.freeze({ side: 'left', kind: 'west_watchtower_ivy_flank', planeCoordM: -5.2188, normal: Object.freeze([-1, 0, 0]), spanM: 7.3125, flushFace: false, cornerType: 'watchtower_flank' }),
    Object.freeze({ side: 'right', kind: 'east_watchtower_ivy_flank', planeCoordM: 5.2188, normal: Object.freeze([1, 0, 0]), spanM: 7.3125, flushFace: false, cornerType: 'watchtower_flank' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'living_bough_through_archway', at: Object.freeze([0, FLOOR1_Y_M, 3.5063]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4((ARCH_HALF * 2) * VS), clearHeightM: r4(40 * VS), thresholdY: FLOOR1_Y_M }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_living_bough_gatehouse', minX: -5.2188, maxX: 5.2188, minZ: -3.6563, maxZ: 3.6563, baseY: 0, topY: FLOOR1_Y_M, profile: 'whitebirch_mossy_limestone_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'mossy_limestone_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_whitebirch_moss_plinth', semanticMaterial: 'stone', yRangeM: Object.freeze([0, FLOOR1_Y_M]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'whitebirch_ashlar_base', coordMode: 'wall_uv', facadeKitId: 'facade_pale_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([FLOOR1_Y_M, FLOOR2_Y_M]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'birch_half_timber_gallery', coordMode: 'wall_uv', facadeKitId: 'facade_whitebirch_timber_plaster', semanticMaterial: 'timber', yRangeM: Object.freeze([FLOOR2_Y_M, r4(PLATE * VS)]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_front_vine_pediment_emblem', kind: 'heraldic_emblem', at: Object.freeze([0, 7.5, 3.4375]), normal: Object.freeze([0, 0, 1]), clearanceM: 6.5625 }),
    Object.freeze({ id: 'fix_rear_vine_pediment_emblem', kind: 'heraldic_emblem', at: Object.freeze([0, 7.5, -3.4375]), normal: Object.freeze([0, 0, -1]), clearanceM: 6.5625 }),
    Object.freeze({ id: 'fix_west_spire_finial', kind: 'spire_finial', at: Object.freeze([-3.375, 11.25, 0]), normal: Object.freeze([0, 1, 0]), clearanceM: 10.3125 }),
    Object.freeze({ id: 'fix_east_spire_finial', kind: 'spire_finial', at: Object.freeze([3.375, 11.25, 0]), normal: Object.freeze([0, 1, 0]), clearanceM: 10.3125 }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '翠枝迎客门',
  nameEn: 'Living-Bough Pilgrim Arch Gatehouse',
  category: 'building',
  capitalKey: 'whitebirch',
  throughPassage: true,
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  minY: 0,
  doorW: (ARCH_HALF * 2) * VS,
  doorH: 40 * VS,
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

function makeOrthogonalAshlar(hex, plane = 'xy', courseH = 8, blockW = 20) {
  const t0 = shiftHex(hex, -10);
  const t1 = shiftHex(hex, -3);
  const t2 = hex;
  const t3 = shiftHex(hex, 8);
  const mortar = shiftHex(hex, -18);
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

function createPalette(isFar) {
  const p = (kind, hex) => (!isFar ? paint(kind, hex) : hex);
  return {
    plinth: p('ashlar', 0x556056),
    plinthAlt: p('ashlar', 0x475148),
    socle: p('ashlar', 0x6c776b),
    paleXY: !isFar ? makeOrthogonalAshlar(0xe5e0d2, 'xy', 8, 20) : 0xe5e0d2,
    paleZY: !isFar ? makeOrthogonalAshlar(0xe5e0d2, 'zy', 8, 20) : 0xe5e0d2,
    paleStone: p('ashlar', 0xe5e0d2),
    paleAlt: p('ashlar', 0xd4cfc0),
    trim: p('ashlar', 0xf3efe4),
    trimHex: 0xf3efe4,
    birchBark: p('plaster', 0xdcd5c6),
    birchWood: p('timber', 0x8a6b46),
    birchHex: 0x8a6b46,
    timberDark: p('timber', 0x563d25),
    floor1: p('ashlar', 0xc9c4b6),
    floor2: p('timber', 0x9c7b54),
    roof: p('tile', 0x286a4f),
    roofAlt: p('tile', 0x1d523c),
    vine: p('thatch', 0x398247),
    vineBright: p('thatch', 0x58a660),
    blossom: p('silk', 0xf6e0a4),
    bronze: p('metal', 0xd4a644),
    bronzeHex: 0xd4a644,
    iron: p('metal', 0x2a2f34),
    lamp: 0xffdc78,
    cobble: p('ashlar', 0xbab6aa),
    cobbleAlt: p('ashlar', 0xa6a296),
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

function box(g, x0, y0, z0, x1, y1, z1, color, key = MAT_ASHLAR) {
  const ix0 = Math.max(0, Math.min(x0, x1) | 0);
  const ix1 = Math.min(GX - 1, Math.max(x0, x1) | 0);
  const iy0 = Math.max(0, Math.min(y0, y1) | 0);
  const iy1 = Math.min(GY - 1, Math.max(y0, y1) | 0);
  const iz0 = Math.max(0, Math.min(z0, z1) | 0);
  const iz1 = Math.min(GZ - 1, Math.max(z0, z1) | 0);
  g.box(ix0, iy0, iz0, ix1, iy1, iz1, color, key);
}

function stampBoughCurveZ(g, x0, y0, x1, y1, z0, z1, thick, color, key = MAT_TIMBER) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    box(g, cx - thick, cy - thick, z0, cx + thick, cy + thick, z1, color, key);
  }
}

function stampBoughCurveX(g, z0, y0, z1, y1, x0, x1, thick, color, key = MAT_FOLIAGE) {
  const steps = Math.max(Math.abs(z1 - z0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const cz = Math.round(z0 + (z1 - z0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    box(g, x0, cy - thick, cz - thick, x1, cy + thick, cz + thick, color, key);
  }
}

// Recessed sylvan window along Z-normal walls: exterior d = -1 mullions, open air glass at d = -3.2 (0 occluded!)
function carveSylvanWindowZ(g, { wx, wy, zWall, dirZ, halfW, height, PAL, panes, isFar, tint = 0xdcf0e6 }) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = zWall - dirZ; // d = -1
  const zGlass = zWall - dirZ * 3.2; // d = -3.2 open air behind mullions!
  const zGlow = zWall - dirZ * 5;
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;

  g.clearBox(wx - halfW, wy, zIn, wx + halfW, wy + height - 1, zOut);

  for (const s of [-1, 1]) {
    box(g, wx + s * halfW, wy - 1, Math.min(zIn, z2), wx + s * (halfW + 2), wy + height + 1, Math.max(zOut, z2), PAL.birchWood, MAT_TIMBER);
    box(g, wx + s * (halfW - 2), wy + height - 3, Math.min(zWall, z2), wx + s * (halfW - 1), wy + height - 1, Math.max(zWall, z2), PAL.trim, MAT_ASHLAR);
  }
  box(g, wx - halfW - 3, wy - 3, Math.min(z1, z3), wx + halfW + 3, wy - 1, Math.max(z1, z3), PAL.trim, MAT_ASHLAR);
  box(g, wx - halfW - 3, wy + height, Math.min(z1, z3), wx + halfW + 3, wy + height + 2, Math.max(z1, z3), PAL.birchWood, MAT_TIMBER);
  box(g, wx - halfW - 4, wy + height + 2, Math.min(z1, z4), wx + halfW + 4, wy + height + 3, Math.max(z1, z4), PAL.roof, MAT_TILE);
  box(g, wx - halfW - 3, wy + height + 1, Math.min(z3, z4), wx - halfW - 1, wy + height + 3, Math.max(z3, z4), PAL.vineBright, MAT_FOLIAGE);

  if (!isFar) {
    box(g, wx, wy, zMullion, wx, wy + height - 1, zMullion, PAL.birchWood, MAT_TIMBER);
    box(g, wx - halfW + 1, wy + Math.floor(height * 0.55), zMullion, wx + halfW - 1, wy + Math.floor(height * 0.55), zMullion, PAL.birchWood, MAT_TIMBER);
  }
  // Subtle warm interior header glow at d = -5
  box(g, wx - 2, wy + height - 2, zGlow, wx + 2, wy + height - 1, zGlow, PAL.lamp, MAT_LAMP);

  panes.push({
    gx: wx + 0.5,
    gy: wy + (height - 3) * 0.5 + 0.5,
    gz: zGlass + 0.5,
    rot: [0, dirZ > 0 ? 0 : r4(Math.PI), 0],
    size: [r4((halfW * 2 - 2) * VS), r4((height - 4) * VS)],
    tint,
  });
}

// Recessed sylvan window along X-normal walls: exterior d = -1 mullions, open air glass at d = -3.2 (0 occluded!)
function carveSylvanWindowX(g, { xWall, wy, wz, dirX, halfW, height, PAL, panes, isFar, blindInterior = false, tint = 0xdcf0e6 }) {
  const depthClear = blindInterior ? 2 : 4;
  const xIn = dirX > 0 ? xWall - depthClear : xWall;
  const xOut = dirX > 0 ? xWall : xWall + depthClear;
  const xMullion = xWall - dirX;
  const xGlass = xWall - dirX * 3.2;
  const xGlow = xWall - dirX * 5;
  const x1 = xWall + dirX;
  const x2 = xWall + dirX * 2;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;

  g.clearBox(xIn, wy, wz - halfW, xOut, wy + height - 1, wz + halfW);

  for (const s of [-1, 1]) {
    box(g, Math.min(xIn, x2), wy - 1, wz + s * halfW, Math.max(xOut, x2), wy + height + 1, wz + s * (halfW + 2), PAL.birchWood, MAT_TIMBER);
    box(g, Math.min(xWall, x2), wy + height - 3, wz + s * (halfW - 2), Math.max(xWall, x2), wy + height - 1, wz + s * (halfW - 1), PAL.trim, MAT_ASHLAR);
  }
  box(g, Math.min(x1, x3), wy - 3, wz - halfW - 3, Math.max(x1, x3), wy - 1, wz + halfW + 3, PAL.trim, MAT_ASHLAR);
  box(g, Math.min(x1, x3), wy + height, wz - halfW - 3, Math.max(x1, x3), wy + height + 2, wz + halfW + 3, PAL.birchWood, MAT_TIMBER);
  box(g, Math.min(x1, x4), wy + height + 2, wz - halfW - 4, Math.max(x1, x4), wy + height + 3, wz + halfW + 4, PAL.roof, MAT_TILE);
  box(g, Math.min(x3, x4), wy + height + 1, wz - halfW - 3, Math.max(x3, x4), wy + height + 3, wz - halfW - 1, PAL.vineBright, MAT_FOLIAGE);

  if (!isFar) {
    box(g, xMullion, wy, wz, xMullion, wy + height - 1, wz, PAL.birchWood, MAT_TIMBER);
    box(g, xMullion, wy + Math.floor(height * 0.55), wz - halfW + 1, xMullion, wy + Math.floor(height * 0.55), wz + halfW - 1, PAL.birchWood, MAT_TIMBER);
  }

  if (!blindInterior) {
    box(g, xGlow, wy + height - 2, wz - 2, xGlow, wy + height - 1, wz + 2, PAL.lamp, MAT_LAMP);
    panes.push({
      gx: xGlass + 0.5,
      gy: wy + (height - 3) * 0.5 + 0.5,
      gz: wz + 0.5,
      rot: [0, r4(dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5), 0],
      size: [r4((halfW * 2 - 2) * VS), r4((height - 4) * VS)],
      tint,
    });
  }
}

function stampVineGarlandPedimentZ(g, cx, yBase, zFace, dirZ, PAL) {
  const z1 = zFace + dirZ;
  const z2 = zFace + dirZ * 2;
  const z3 = zFace + dirZ * 3;
  for (let dx = -24; dx <= 24; dx += 1) {
    const h = Math.max(0, Math.round((24 - Math.abs(dx)) * 0.72));
    box(g, cx + dx, yBase, Math.min(zFace, z1), cx + dx, yBase + h, Math.max(zFace, z1), PAL.paleStone, MAT_ASHLAR);
    if (h >= 1) {
      box(g, cx + dx, yBase + h, Math.min(z1, z3), cx + dx, yBase + h + 2, Math.max(z1, z3), PAL.roof, MAT_TILE);
    }
  }
  for (const s of [-1, 1]) {
    stampBoughCurveZ(g, cx + s * 18, yBase + 1, cx + s * 2, yBase + 14, Math.min(z2, z3), Math.max(z2, z3), 1, PAL.birchWood, MAT_TIMBER);
    box(g, cx + s * 12, yBase + 5, Math.min(z2, z3), cx + s * 15, yBase + 8, Math.max(z2, z3), PAL.vineBright, MAT_FOLIAGE);
    box(g, cx + s * 7, yBase + 9, Math.min(z2, z3), cx + s * 10, yBase + 12, Math.max(z2, z3), PAL.vine, MAT_FOLIAGE);
    box(g, cx + s * 9, yBase + 7, Math.min(z3, z3 + dirZ), cx + s * 11, yBase + 9, Math.max(z3, z3 + dirZ), PAL.blossom, MAT_SILK);
  }
  box(g, cx - 4, yBase + 4, Math.min(z2, z3), cx + 4, yBase + 11, Math.max(z2, z3), PAL.vine, MAT_FOLIAGE);
  box(g, cx - 2, yBase + 6, Math.min(z3, z3 + dirZ), cx + 2, yBase + 9, Math.max(z3, z3 + dirZ), PAL.bronze, MAT_BRASS);
}

function stampWatchtowerSpire(g, x0, x1, z0, z1, yBase, PAL) {
  const cx = Math.floor((x0 + x1) * 0.5);
  const cz = Math.floor((z0 + z1) * 0.5);
  const halfX = Math.floor((x1 - x0) * 0.5) + 5;
  const halfZ = Math.floor((z1 - z0) * 0.5) + 5;
  const spireH = 54;

  for (let dy = 0; dy <= spireH; dy += 1) {
    const t = dy / spireH;
    const rx = Math.max(1, Math.round(halfX * (1 - t * 0.94)));
    const rz = Math.max(1, Math.round(halfZ * (1 - t * 0.94)));
    const ry = yBase + dy;
    const col = dy % 9 < 2 ? PAL.roofAlt : PAL.roof;
    box(g, cx - rx, ry, cz - rz, cx + rx, ry, cz - rz + 2, col, MAT_TILE);
    box(g, cx - rx, ry, cz + rz - 2, cx + rx, ry, cz + rz, col, MAT_TILE);
    box(g, cx - rx, ry, cz - rz, cx - rx + 2, ry, cz + rz, col, MAT_TILE);
    box(g, cx + rx - 2, ry, cz - rz, cx + rx, ry, cz + rz, col, MAT_TILE);
    if (dy % 2 === 0 && rx > 2 && rz > 2) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          box(g, cx + sx * rx, ry, cz + sz * rz, cx + sx * rx, ry, cz + sz * rz, PAL.birchWood, MAT_TIMBER);
        }
      }
    }
  }
  const tipY = yBase + spireH + 1;
  box(g, cx - 2, tipY, cz - 2, cx + 2, tipY + 2, cz + 2, PAL.bronze, MAT_BRASS);
  box(g, cx - 1, tipY + 3, cz - 1, cx + 1, tipY + 12, cz + 1, PAL.bronze, MAT_BRASS);
  box(g, cx - 3, tipY + 7, cz, cx + 3, tipY + 8, cz, PAL.bronze, MAT_BRASS);
  box(g, cx, tipY + 7, cz - 3, cx, tipY + 8, cz + 3, PAL.bronze, MAT_BRASS);
}

// Anchored watchtower pier banner: iron crossbar FIRST, brass collars LAST at t = -0.4, 0, +0.4
function mountGatehouseBanner(g, face, plane, uCenter, rodY, banW, banH, tint, PAL, clothRaw) {
  const wf = typedWallFrame(g, face, plane, MAT_IRON);
  const halfU = Math.ceil(banW * 0.5) + 1;
  const sign = face === 'rear' ? -1 : 1;
  // Iron bracket + rod FIRST
  wf(uCenter - 1, rodY - 1, 1, uCenter + 1, rodY + 1, 5, PAL.iron, MAT_IRON);
  wf(uCenter - halfU, rodY, 3, uCenter + halfU, rodY + 1, 5, PAL.iron, MAT_IRON);
  // Contrasting brass collars LAST at t = -0.4, 0, +0.4
  for (const t of [-0.4, 0, 0.4]) {
    const ux = Math.round(uCenter + t * banW);
    wf(ux, rodY - 1, 4, ux, rodY + 2, 5, PAL.bronze, MAT_BRASS);
  }
  const topY = rodY + 0.5;
  clothRaw.push({
    gx: uCenter + 0.5,
    gy: topY - banH * 0.5,
    gz: plane + sign * 5.0 + 0.5,
    rot: [0, face === 'rear' ? r4(Math.PI) : 0, 0],
    size: [r4(banW * VS), r4(banH * VS)],
    tint,
    pin: 'top',
    amplitude: 0.066,
  });
}

function measureOccupied(g) {
  let minX = g.dimX, maxX = -1;
  let minY = g.dimY, maxY = -1;
  let minZ = g.dimZ, maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z)) {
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
    minX, maxX, minY, maxY, minZ, maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const activeId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const isFar = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1;
  const PAL = createPalette(isFar);
  const g = grid(GX, GY, GZ, VS);

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const zMid = Z_MID;

  const panes = [];
  const clothRaw = [];

  // 1. Grounded Mossy-Limestone Plinth (`minY === 0`, y = 0..GRADE) & Flagstone Roadbed
  box(g, a - 4, 0, c - 4, b + 4, GRADE - 2, d + 4, PAL.plinth, MAT_STONE);
  box(g, a - 4, GRADE - 1, c - 4, b + 4, GRADE, d + 4, PAL.plinthAlt, MAT_STONE);
  if (!isFar) {
    for (let x = a - 4; x <= b + 4; x += 3) {
      const hS = 1 + Math.max(0, Math.round(Math.sin(x * 0.19) * 2));
      const hN = 1 + Math.max(0, Math.round(Math.cos(x * 0.16) * 2));
      box(g, x, 0, d + 4, x + 1, hS, d + 4, x % 6 === 0 ? PAL.vineBright : PAL.vine, MAT_FOLIAGE);
      box(g, x, 0, c - 4, x + 1, hN, c - 4, x % 6 === 0 ? PAL.vine : PAL.vineBright, MAT_FOLIAGE);
    }
    for (let z = c - 4; z <= d + 4; z += 3) {
      const hW = 1 + Math.max(0, Math.round(Math.sin(z * 0.17) * 2));
      const hE = 1 + Math.max(0, Math.round(Math.cos(z * 0.15) * 2));
      box(g, a - 4, 0, z, a - 4, hW, z + 1, PAL.vine, MAT_FOLIAGE);
      box(g, b + 4, 0, z, b + 4, hE, z + 1, PAL.vineBright, MAT_FOLIAGE);
    }
  }
  box(g, mid - ARCH_HALF - 4, GRADE - 1, c - 6, mid + ARCH_HALF + 4, GRADE, d + 6, PAL.cobble, MAT_STONE);
  box(g, mid - 12, GRADE, c - 6, mid + 12, GRADE, d + 6, PAL.cobbleAlt, MAT_STONE);
  // Subtle grounded entry ramp aprons on south & north road approaches
  box(g, mid - ARCH_HALF - 2, 0, d + 5, mid + ARCH_HALF + 2, GRADE - 2, d + 7, PAL.plinth, MAT_STONE);
  box(g, mid - ARCH_HALF - 2, 0, c - 7, mid + ARCH_HALF + 2, GRADE - 2, c - 5, PAL.plinth, MAT_STONE);
  box(g, a + 5, GRADE, c + 5, TOWER_W_END - 4, GRADE, d - 5, PAL.floor1, MAT_ASHLAR);
  box(g, TOWER_E_START + 4, GRADE, c + 5, b - 5, GRADE, d - 5, PAL.floor1, MAT_ASHLAR);

  // Perimeter structural masonry walls (5 vox thick, orthogonal XY/ZY ashlar)
  const buildWall = (x0, z0, x1, z1, isZWall) => {
    box(g, x0, GRADE + 1, z0, x1, GRADE + 13, z1, PAL.socle, MAT_STONE);
    box(g, x0, GRADE + 14, z0, x1, FLOOR2 - 1, z1, isZWall ? PAL.paleXY : PAL.paleZY, MAT_ASHLAR);
    box(g, x0, FLOOR2, z0, x1, PLATE, z1, PAL.birchBark, MAT_PLASTER);
  };
  buildWall(a, c, b, c + 4, true);
  buildWall(a, d - 4, b, d, true);
  buildWall(a, c, a + 4, d, false);
  buildWall(b - 4, c, b, d, false);

  // Internal dividing walls separating central through-passage from West & East 1F guard halls
  box(g, TOWER_W_END - 3, GRADE + 1, c + 4, TOWER_W_END, FLOOR2 - 2, d - 4, PAL.paleStone, MAT_ASHLAR);
  box(g, TOWER_E_START, GRADE + 1, c + 4, TOWER_E_START + 3, FLOOR2 - 2, d - 4, PAL.paleStone, MAT_ASHLAR);
  g.clearBox(TOWER_W_END - 4, GRADE + 1, zMid - 12, TOWER_W_END + 1, FLOOR2 - 3, zMid + 12);
  g.clearBox(TOWER_E_START - 1, GRADE + 1, zMid - 12, TOWER_E_START + 4, FLOOR2 - 3, zMid + 12);

  const wallF = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const wallR = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const wallL = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  const wallE = typedWallFrame(g, 'right', b, MAT_ASHLAR);

  // Projecting mossy-limestone water-table drip-ledge
  for (const frame of [wallF, wallR]) {
    frame(a, 26, 1, mid - ARCH_HALF - 7, 28, 3, PAL.trim, MAT_ASHLAR);
    frame(mid + ARCH_HALF + 7, 26, 1, b, 28, 3, PAL.trim, MAT_ASHLAR);
  }
  wallL(c, 26, 1, d, 28, 3, PAL.trim, MAT_ASHLAR);
  wallE(c, 26, 1, d, 28, 3, PAL.trim, MAT_ASHLAR);

  // 2. Twin Watchtower Stepped Pilasters, Birch Half-Timbering & Vine Corbels
  const zPiers = [a + 3, 48, TOWER_W_END + 2, TOWER_E_START - 2, 156, b - 3];
  const sidePiers = [c + 3, 48, zMid, 104, d - 3];

  for (const frame of [wallF, wallR]) {
    for (const u of zPiers) {
      steppedPier(frame, { center: u, base: GRADE + 1, spring: FLOOR2 - 1, half: 3, stone: PAL.trimHex, trim: PAL.birchHex });
      steppedPier(frame, { center: u, base: FLOOR2, spring: PLATE - 3, half: 2, stone: PAL.birchHex, trim: PAL.trimHex });
    }
    frame(a - 2, FLOOR2 - 2, 1, b + 2, FLOOR2 + 1, 3, PAL.birchWood, MAT_TIMBER);
    frame(a - 2, FLOOR2 + 1, 3, b + 2, FLOOR2 + 2, 4, PAL.trim, MAT_ASHLAR);
    frame(a - 2, PLATE - 6, 1, b + 2, PLATE, 3, PAL.birchWood, MAT_TIMBER);
    frame(a - 3, PLATE - 2, 2, b + 3, PLATE, 4, PAL.trim, MAT_ASHLAR);
    for (let u = a + 8; u <= b - 8; u += 10) {
      frame(u - 1, PLATE - 9, 1, u + 1, PLATE - 6, 3, PAL.birchWood, MAT_TIMBER);
      if (u % 20 === 12) {
        frame(u - 2, PLATE - 8, 3, u + 2, PLATE - 6, 4, PAL.vineBright, MAT_FOLIAGE);
      }
    }
  }

  for (const frame of [wallL, wallE]) {
    for (const u of sidePiers) {
      steppedPier(frame, { center: u, base: GRADE + 1, spring: FLOOR2 - 1, half: 3, stone: PAL.trimHex, trim: PAL.birchHex });
      steppedPier(frame, { center: u, base: FLOOR2, spring: PLATE - 3, half: 2, stone: PAL.birchHex, trim: PAL.trimHex });
    }
    frame(c - 2, FLOOR2 - 2, 1, d + 2, FLOOR2 + 1, 3, PAL.birchWood, MAT_TIMBER);
    frame(c - 2, FLOOR2 + 1, 3, d + 2, FLOOR2 + 2, 4, PAL.trim, MAT_ASHLAR);
    frame(c - 2, PLATE - 6, 1, d + 2, PLATE, 3, PAL.birchWood, MAT_TIMBER);
    frame(c - 3, PLATE - 2, 2, d + 3, PLATE, 4, PAL.trim, MAT_ASHLAR);
    for (let u = c + 8; u <= d - 8; u += 10) {
      frame(u - 1, PLATE - 9, 1, u + 1, PLATE - 6, 3, PAL.birchWood, MAT_TIMBER);
      if (u % 20 === 12) {
        frame(u - 2, PLATE - 8, 3, u + 2, PLATE - 6, 4, PAL.vineBright, MAT_FOLIAGE);
      }
    }
  }

  // Sculpted diagonal birch braces & climbing ivy vines across side watchtower bays
  for (const [xWall, dirX] of [[a, -1], [b, 1]]) {
    const x1 = xWall + dirX;
    const x2 = xWall + dirX * 2;
    for (const [z0, z1] of [[28, 46], [50, 74], [78, 102], [106, 124]]) {
      box(g, Math.min(x1, x2), 50, z0, Math.max(x1, x2), 52, z1, PAL.birchWood, MAT_TIMBER);
      box(g, Math.min(x1, x2), 97, z0, Math.max(x1, x2), 99, z1, PAL.birchWood, MAT_TIMBER);
    }
    stampBoughCurveX(g, 48, 28, 52, 56, Math.min(x1, x2), Math.max(x1, x2), 1, PAL.vine, MAT_FOLIAGE);
    stampBoughCurveX(g, 104, 28, 100, 56, Math.min(x1, x2), Math.max(x1, x2), 1, PAL.vineBright, MAT_FOLIAGE);
    box(g, Math.min(x2, x2 + dirX), 42, 49, Math.max(x2, x2 + dirX), 45, 51, PAL.blossom, MAT_SILK);
    box(g, Math.min(x2, x2 + dirX), 46, 101, Math.max(x2, x2 + dirX), 49, 103, PAL.blossom, MAT_SILK);
  }

  // 3. Central Through-Passage Curved Living-Bough Archway & Intertwined Bough Ribs
  const archSpring = GRADE + 22; // 36
  const archTopY = GRADE + 40; // 54 (cleanly below FLOOR2-2 = 56)
  for (const [frame, zWall, dirZ] of [[wallF, d, 1], [wallR, c, -1]]) {
    archRing(frame, {
      center: mid,
      spring: archSpring,
      radius: ARCH_HALF - 1,
      thickness: 4,
      depth: 5,
      stone: PAL.trimHex,
      joint: PAL.birchHex,
      key: PAL.bronzeHex,
    });
    const z1 = zWall + dirZ;
    const z3 = zWall + dirZ * 3;
    for (const s of [-1, 1]) {
      stampBoughCurveZ(g, mid + s * (ARCH_HALF + 5), GRADE + 4, mid + s * (ARCH_HALF + 2), archTopY - 4, Math.min(z1, z3), Math.max(z1, z3), 1, PAL.birchWood, MAT_TIMBER);
      stampBoughCurveZ(g, mid + s * (ARCH_HALF + 2), archTopY - 4, mid + s * 6, archTopY + 5, Math.min(z1, z3), Math.max(z1, z3), 1, PAL.vine, MAT_FOLIAGE);
      box(g, mid + s * 11, archTopY + 1, Math.min(z3, z3 + dirZ), mid + s * 13, archTopY + 3, Math.max(z3, z3 + dirZ), PAL.blossom, MAT_SILK);
      const lx = mid + s * (ARCH_HALF + 4);
      box(g, lx - 1, archTopY - 14, Math.min(z1, zWall + dirZ * 5), lx + 1, archTopY - 13, Math.max(z1, zWall + dirZ * 5), PAL.bronze, MAT_BRASS);
      box(g, lx - 1, archTopY - 19, Math.min(zWall + dirZ * 4, zWall + dirZ * 5), lx + 1, archTopY - 15, Math.max(zWall + dirZ * 4, zWall + dirZ * 5), PAL.lamp, MAT_LAMP);
    }
  }
  // True curved unobstructed central through-passage archway from Front (+z) to Rear (-z)
  g.clearBox(mid - ARCH_HALF, GRADE + 1, c - 6, mid + ARCH_HALF, archSpring, d + 6);
  for (let dx = -ARCH_HALF; dx <= ARCH_HALF; dx += 1) {
    const ry = archSpring + Math.floor(Math.sqrt(Math.max(0, (ARCH_HALF - 1) ** 2 - dx * dx)));
    g.clearBox(mid + dx, archSpring, c - 6, mid + dx, Math.min(archTopY, ry), d + 6);
  }
  if (!isFar) {
    for (const lz of [48, zMid, 104]) {
      box(g, mid - 1, FLOOR2 - 4, lz - 1, mid + 1, FLOOR2 - 3, lz + 1, PAL.lamp, MAT_LAMP);
    }
  }

  // 4. Four-Facade Openwork Fretwork Glazed Windows (0 occluded glass!)
  for (const [zWall, dirZ] of [[d, 1], [c, -1]]) {
    for (const wx of [37, 59, 145, 167]) {
      carveSylvanWindowZ(g, { wx, wy: 32, zWall, dirZ, halfW: 5, height: 17, PAL, panes, isFar });
      carveSylvanWindowZ(g, { wx, wy: 72, zWall, dirZ, halfW: 5, height: 20, PAL, panes, isFar, tint: 0xf2e4c2 });
    }
    for (const wx of [84, mid, 120]) {
      carveSylvanWindowZ(g, { wx, wy: 72, zWall, dirZ, halfW: 6, height: 22, PAL, panes, isFar, tint: 0xf4e6c4 });
    }
  }

  for (const [xWall, dirX] of [[a, -1], [b, 1]]) {
    for (const wz of [37, 62, 90, 115]) {
      const eastStairBacked = dirX === 1 && (wz === 62 || wz === 90);
      carveSylvanWindowX(g, { xWall, wy: 32, wz, dirX, halfW: 5, height: 17, PAL, panes, isFar, blindInterior: eastStairBacked });
      carveSylvanWindowX(g, { xWall, wy: 72, wz, dirX, halfW: 5, height: 20, PAL, panes, isFar, tint: 0xf2e4c2 });
    }
  }

  // 5. Twin Emerald-Shingle Watchtower Spires, Bridge Roof & Vine-Garland Pediments
  stampWatchtowerSpire(g, a, TOWER_W_END, c, d, PLATE + 1, PAL);
  stampWatchtowerSpire(g, TOWER_E_START, b, c, d, PLATE + 1, PAL);

  const bridgeHalfZ = Math.floor((d - c) / 2); // 52
  const bridgePitch = 0.56;
  for (let dz = -(bridgeHalfZ + 5); dz <= bridgeHalfZ + 5; dz += 1) {
    const gz = zMid + dz;
    const h = Math.round((bridgeHalfZ - Math.abs(dz)) * bridgePitch);
    const ry = PLATE + h;
    if (ry < PLATE - 4) continue;
    box(g, TOWER_W_END - 2, ry, gz, TOWER_E_START + 2, ry + 2, gz, Math.abs(dz) % 6 < 2 ? PAL.roofAlt : PAL.roof, MAT_TILE);
  }
  const bridgePeakY = PLATE + Math.round(bridgeHalfZ * bridgePitch);
  box(g, TOWER_W_END - 2, bridgePeakY + 1, zMid - 2, TOWER_E_START + 2, bridgePeakY + 4, zMid + 2, PAL.birchWood, MAT_TIMBER);
  box(g, mid - 2, bridgePeakY + 5, zMid - 2, mid + 2, bridgePeakY + 12, zMid + 2, PAL.bronze, MAT_BRASS);

  stampVineGarlandPedimentZ(g, mid, PLATE + 2, d, 1, PAL);
  stampVineGarlandPedimentZ(g, mid, PLATE + 2, c, -1, PAL);

  // 6. Emerald-and-Gold Whitebirch Welcome Banners anchored onto solid watchtower piers (bx = 48, 156 -> 0 floating!)
  for (const bx of [48, 156]) {
    mountGatehouseBanner(g, 'front', d, bx, 100, 8, 22, 0x1f6b4a, PAL, clothRaw);
    mountGatehouseBanner(g, 'rear', c, bx, 100, 8, 22, 0xd4a63a, PAL, clothRaw);
  }

  // 7. Continuous 2F Birch-Timber Deck & Solid-Cribbed Even-Aligned Birch Staircase (1F -> 2F)
  box(g, a + 5, FLOOR2 - 2, c + 5, b - 5, FLOOR2 - 1, d - 5, PAL.birchWood, MAT_TIMBER);
  box(g, a + 5, FLOOR2, c + 5, b - 5, FLOOR2, d - 5, PAL.floor2, MAT_TIMBER);

  const stairX0 = b - 20; // 160
  const stairX1 = b - 5; // 175 (width = 16, even-aligned)
  const stairStartZ = 42;
  const stepRise = 2;
  const stepRun = 3;
  const numSteps = (FLOOR2 - GRADE) / stepRise; // 22
  const stairEndZ = stairStartZ + numSteps * stepRun - 1; // 107

  g.clearBox(stairX0, FLOOR2 - 2, stairStartZ, stairX1, PLATE - 2, stairEndZ);
  g.clearBox(stairX0 - 12, GRADE + 1, c + 5, stairX1, FLOOR2 - 3, stairStartZ - 1);
  g.clearBox(stairX0 - 12, FLOOR2 + 1, stairEndZ + 1, stairX1, PLATE - 2, d - 5);

  for (let i = 0; i < numSteps; i += 1) {
    const ty = GRADE + (i + 1) * stepRise;
    const sz0 = stairStartZ + i * stepRun;
    const sz1 = sz0 + stepRun - 1;
    box(g, stairX0, GRADE + 1, sz0, stairX1, ty - 1, sz1, PAL.paleAlt, MAT_ASHLAR);
    box(g, stairX0, ty, sz0, stairX1, ty, sz1, PAL.birchWood, MAT_TIMBER);
    box(g, stairX0, ty, sz0, stairX1, ty, sz0, PAL.timberDark, MAT_TIMBER);
    g.clearBox(stairX0, ty + 1, sz0, stairX1, Math.min(PLATE - 2, ty + 46), sz1);
  }

  box(g, stairX0 - 1, FLOOR2 + 1, stairStartZ - 1, stairX0 - 1, FLOOR2 + 2, stairEndZ, PAL.timberDark, MAT_TIMBER);
  box(g, stairX0 - 1, FLOOR2 + 9, stairStartZ - 1, stairX0 - 1, FLOOR2 + 10, stairEndZ, PAL.timberDark, MAT_TIMBER);
  for (let z = stairStartZ; z <= stairEndZ; z += 8) {
    box(g, stairX0 - 1, FLOOR2 + 3, z, stairX0 - 1, FLOOR2 + 8, z + 1, PAL.birchWood, MAT_TIMBER);
  }
  box(g, stairX0 - 1, FLOOR2 + 1, stairStartZ - 1, stairX1, FLOOR2 + 2, stairStartZ - 1, PAL.timberDark, MAT_TIMBER);
  box(g, stairX0 - 1, FLOOR2 + 9, stairStartZ - 1, stairX1, FLOOR2 + 10, stairStartZ - 1, PAL.timberDark, MAT_TIMBER);

  if (!isFar) {
    box(g, a + 10, GRADE + 1, c + 12, a + 24, GRADE + 10, c + 24, PAL.birchWood, MAT_TIMBER);
    box(g, mid - 12, FLOOR2 + 1, zMid - 6, mid + 12, FLOOR2 + 11, zMid + 6, PAL.birchWood, MAT_TIMBER);
  }

  // Final clearance guarantee on central through-passage archway, guard-hall doors & stair landings
  g.clearBox(mid - ARCH_HALF + 1, GRADE + 1, c - 6, mid + ARCH_HALF - 1, archSpring, d + 6);
  g.clearBox(TOWER_W_END - 4, GRADE + 1, zMid - 12, TOWER_W_END + 1, FLOOR2 - 3, zMid + 12);
  g.clearBox(TOWER_E_START - 1, GRADE + 1, zMid - 12, TOWER_E_START + 4, FLOOR2 - 3, zMid + 12);
  g.clearBox(stairX0 - 12, GRADE + 1, c + 5, stairX1, FLOOR2 - 3, stairStartZ - 1);
  g.clearBox(stairX0 - 12, FLOOR2 + 1, stairEndZ + 1, stairX1, PLATE - 2, d - 5);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');
  const finishCtx = { ...ctx, inspectGrid: undefined };

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - occ.minY) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const floor1Y = ly(GRADE + 1);
  const floor2Y = ly(FLOOR2 + 1);

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xdcf0e6,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.066,
        phase: +(idx * 0.83).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    interiorMode: 'procedural',
    throughPassage: true,
    floors: Object.freeze([floor1Y, floor2Y]),
    storyHeightsMeters: Object.freeze([STORY1_H_M, STORY2_H_M]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'living_bough_through_passage_archway_1f',
        name: 'Living-Bough Through-Passage Archway',
        floor: 0,
        floorY: floor1Y,
        bounds: Object.freeze({ min: Object.freeze([lx(mid - ARCH_HALF), floor1Y, lz(c + 5)]), max: Object.freeze([lx(mid + ARCH_HALF), ly(archTopY), lz(d - 5)]) }),
      }),
      Object.freeze({
        id: 'west_watchtower_wayfinder_guard_hall_1f',
        name: 'West Watchtower Wayfinder Guard Hall',
        floor: 0,
        floorY: floor1Y,
        bounds: Object.freeze({ min: Object.freeze([lx(a + 5), floor1Y, lz(c + 5)]), max: Object.freeze([lx(TOWER_W_END - 4), ly(FLOOR2 - 3), lz(d - 5)]) }),
      }),
      Object.freeze({
        id: 'east_watchtower_pilgrim_tea_guard_hall_1f',
        name: 'East Watchtower Pilgrim Tea Guard Hall',
        floor: 0,
        floorY: floor1Y,
        bounds: Object.freeze({ min: Object.freeze([lx(TOWER_E_START + 4), floor1Y, lz(c + 5)]), max: Object.freeze([lx(b - 5), ly(FLOOR2 - 3), lz(d - 5)]) }),
      }),
      Object.freeze({
        id: 'overgate_welcome_bridge_gallery_2f',
        name: 'Over-Gate Welcome Bridge Gallery',
        floor: 1,
        floorY: floor2Y,
        bounds: Object.freeze({ min: Object.freeze([lx(a + 5), floor2Y, lz(c + 5)]), max: Object.freeze([lx(b - 5), ly(PLATE - 2), lz(d - 5)]) }),
      }),
    ]),
    portals: Object.freeze([
      Object.freeze({ id: 'pilgrim_arch_south', position: Object.freeze([lx(mid), floor1Y, lz(d)]), width: r4((ARCH_HALF * 2) * VS), height: r4((archTopY - GRADE) * VS), normal: Object.freeze([0, 0, 1]) }),
      Object.freeze({ id: 'pilgrim_arch_north', position: Object.freeze([lx(mid), floor1Y, lz(c)]), width: r4((ARCH_HALF * 2) * VS), height: r4((archTopY - GRADE) * VS), normal: Object.freeze([0, 0, -1]) }),
    ]),
    stairs: Object.freeze([
      Object.freeze({ id: 'east_watchtower_birch_stair', fromFloor: 0, toFloor: 1, start: Object.freeze([lx((stairX0 + stairX1) * 0.5), floor1Y, lz(stairStartZ)]), end: Object.freeze([lx((stairX0 + stairX1) * 0.5), floor2Y, lz(stairEndZ)]), width: r4(16 * VS) }),
    ]),
  });

  const foundationMeta = Object.freeze({
    gradeCells: GRADE,
    minY: 0,
    depthMeters: r4(GRADE * VS),
    fullPerimeterGrounded: true,
  });

  const handle = finish(activeId, g, finishCtx, {
    interiorMode: 'procedural',
    interiorMeta: builtInteriorMeta,
    facadePlan,
    frontageSpec,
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
  interiorMode: 'procedural',
  throughPassage: true,
  floors: Object.freeze([FLOOR1_Y_M, FLOOR2_Y_M]),
  storyHeightsMeters: Object.freeze([STORY1_H_M, STORY2_H_M]),
  rooms: Object.freeze([
    'living_bough_through_passage_archway_1f',
    'west_watchtower_wayfinder_guard_hall_1f',
    'east_watchtower_pilgrim_tea_guard_hall_1f',
    'overgate_welcome_bridge_gallery_2f',
  ]),
  plan: facadePlan,
});

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,11.375,7.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.334,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.002,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.334,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.002,"z":0,"hx":2.148,"hz":2.7287,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.168,"z":-1.2652,"hx":1.982,"hz":1.4635,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.168,"z":1.4835,"hx":1.982,"hz":1.2453,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.002,"z":0,"hx":2.148,"hz":2.7287,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.168,"z":0,"hx":1.982,"hz":2.7287,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.7132,0,-1.2652],[0.9788,0,-1.2652]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.168,0,-0.3871],[2.168,0,0.7363]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.7132,4.2,0],[0.9788,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.002,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.168,0,-1.2652]},{"id":"target_f0_armory_store","kind":"room","at":[2.168,0,1.4835]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.002,4.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.168,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.334,"z":0,"hx":1.816,"hz":2.7287,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":1.836,"z":-1.4835,"hx":2.314,"hz":1.2453,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":1.836,"z":1.2652,"hx":2.314,"hz":1.4635,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.334,"z":0,"hx":1.816,"hz":2.7287,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":1.836,"z":0,"hx":2.314,"hz":2.7287,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.2444,0,-1.4835],[0.4476,0,-1.4835]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[1.836,0,-0.7363],[1.836,0,0.3871]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-1.2444,4.2,0],[0.4476,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.334,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[1.836,0,-1.4835]},{"id":"target_f0_armory_store","kind":"room","at":[1.836,0,1.2652]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.334,4.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[1.836,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_Y_M, z: 4.4063 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_Y_M, z: 3.5063 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_Y_M, z: 4.4063 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0959, y: FLOOR1_Y_M, z: 0.2016 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0959, y: FLOOR1_Y_M, z: -0.5484 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0959, y: FLOOR1_Y_M, z: 0.2016 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0959, y: FLOOR1_Y_M, z: 0.0419 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0959, y: FLOOR1_Y_M, z: -0.6581 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0959, y: FLOOR1_Y_M, z: 0.0419 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.3375, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.3375, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.3375, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, FLOOR1_Y_M, 3.5063]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.0959, FLOOR1_Y_M, -0.5484]), domain: 'cooking' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.0959, FLOOR1_Y_M, -0.6581]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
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
