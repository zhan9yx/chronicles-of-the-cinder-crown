/**
 * @file src/content/packs/premises/la09_karst_wharf_post.js
 * Skill 15 Mastercraft standalone building module for LA09 Premises (Seat 8):
 * `c1_prem_karst_wharf_subterranean_post` (暗河石阶矿灯商贸栈房 / Karst Wharf Subterranean Post).
 *
 * Subterranean karst-river L-wing limestone and riveted brass-pilaster dock trading post:
 * - Grounded mossy carved karst rock plinth from y = 0 to grade with arched drainage sluices,
 *   stepped stone wharf landing descending to the dark-river quay, mooring bollards, and
 *   wharf-side magic-ore crates and reagent barrels.
 * - Heavy dressed karst-limestone ground floor with alternating corner quoins, riveted brass
 *   stepped pilasters, and deeply recessed amber miner-lamp crystal display windows (`glassPanes`).
 * - Second-story riveted brass-ribbed karst vault and expedition office with iron-shuttered
 *   amber windows, intersecting slate-and-copper-seam gable roofs, lantern dormer, and hollow-flue
 *   limestone chimney.
 * - Corner-mounted forged-iron clockwork miner-lantern hanging bracket signboard overlooking the
 *   stepped wharf landing.
 * - True 2-story walkable interior: wharf trading floor with brass-trimmed counter and crystal
 *   shelves, west timber-and-iron staircase, and upper expedition office and east relic vault.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_karst_wharf_subterranean_post';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 201; // 12.5625m
const DIM_Y = 137; // 8.5625m
const DIM_Z = 140; // 8.75m

export const facadePlan = Object.freeze({
  a: 16,
  b: 184,
  c: 14,
  d: 118,
  grade: 10,
  plate: 94,
});

// L-wing inner corner coordinates (right/east wing projects forward to z = 118)
const WING_X0 = 100;
const MAIN_Z1 = 84;

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 54; // 3.375m (slab y = 52..54, clear 1F height y = 11..51 = 2.5625m)
const PLATE_Y = facadePlan.plate; // 94 -> 5.875m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_wharf_trading_hall',
      name: '一楼暗河渡口商贸正厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 178, y0: 11, y1: 51, z0: 20, z1: 78 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_east_crystal_gallery',
      name: '一楼东翼矿灯晶石展厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 106, x1: 178, y0: 11, y1: 51, z0: 79, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_expedition_office',
      name: '二楼勘探商栈账房与测绘室',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 178, y0: 55, y1: 93, z0: 20, z1: 78 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_east_relic_vault',
      name: '二楼东翼黄铜密库与矿晶储藏间',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 106, x1: 178, y0: 55, y1: 93, z0: 79, z1: 112 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_west',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 24, x1: 44, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 26, z1: 72 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_wharf_landing_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(26 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 58, x1: 83, y0: 11, y1: 48, z0: 78, z1: 90 }),
    }),
    Object.freeze({
      id: 'rear_tunnel_freight_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 52, x1: 75, y0: 11, y1: 46, z0: 10, z1: 20 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_wharf_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 132, x1: 150, y0: 11, y1: 34, z0: 14, z1: 28 }),
      boundsVoxels: Object.freeze({ x0: 138, x1: 144, y0: 16, y1: 132, z0: 12, z1: 18 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '暗河石阶矿灯商贸栈房',
  nameZh: '暗河石阶矿灯商贸栈房',
  nameEn: 'Karst Wharf Subterranean Post',
  lore: '依托地下暗河渡口岩阶建造的L翼钟乳石灰岩厚壁商贸栈房，铆接黄铜壁柱与青苔岩基抗潮稳固，内凹琥珀矿灯晶石橱窗透出暖金光泽，檐悬发条矿灯锻铁招牌，石阶渡口旁陈列魔石矿箱。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  premisesCategory: 'subterranean_river_post',
  polityId: 'neutral_clockwork_relic_expedition',
  stories: 2,
  footprintW: 12.5625,
  footprintD: 8.75,
  wallHeightM: 8.5625,
  roofStyle: 'intersecting_gable',
  massingTopology: 'L_wing',
  wingSide: 'right',
  signatureFeature: 'iron_miner_lantern_bracket_sign_and_riveted_brass_pilasters',
  voxelSizeMeters: VOXEL_SIZE,
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

const COARSE_MAT_MAP = new WeakMap();
const HEX_MAT_MAP = new Map([
  [0x5c5b52, 'ashlar'], [0xb2ad9a, 'ashlar'], [0x999584, 'ashlar'],
  [0xc9c3ae, 'ashlar'], [0x454742, 'ashlar'], [0x434d52, 'stone'],
  [0x58656b, 'stone'], [0x355936, 'foliage'], [0x558546, 'foliage'],
  [0x436e42, 'foliage'], [0xb38436, 'brass'], [0xc99944, 'brass'],
  [0xe3b85d, 'brass'], [0x9e5c3b, 'brass'], [0x4d877a, 'brass'],
  [0x2c3238, 'forged_metal'], [0x4c5661, 'forged_metal'],
  [0x3e2d22, 'timber'], [0x6b4a30, 'timber'], [0x5c3e26, 'timber'],
  [0x243038, 'tile'], [0xffc65c, 'emissive_rune'], [0xffa733, 'emissive_rune'],
  [0x4fd4d9, 'emissive_rune'], [0x9c6ade, 'emissive_rune'],
  [0xff6b26, 'emissive_rune'], [0xd9a838, 'brass'], [0xe6d6b0, 'fabric'],
]);

function resolveMat(color, mat) {
  if (mat !== 1 && mat !== undefined && mat !== null) return mat;
  if (typeof color === 'function' && COARSE_MAT_MAP.has(color)) return COARSE_MAT_MAP.get(color);
  if (typeof color === 'number' && HEX_MAT_MAP.has(color)) return HEX_MAT_MAP.get(color);
  return 'ashlar';
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, resolveMat(color, mat));
}

// Coarse-quantized painter keeps rich architectural tonal variation while allowing greedy meshing
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  const out = (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
  COARSE_MAT_MAP.set(out, kind);
  return out;
}

function semanticWallFrame(g, face, plane) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key) => wf(u0, v0, d0, u1, v1, d1, color, resolveMat(color, key));
}

function addMinerWallLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.ironForged, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.brassAged, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, P.amberLampGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, P.ironForged, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, P.brassBright, 'forged_metal');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, P.brassAged, 'forged_metal');
}

// Riveted brass pilaster wrapping a stepped karst pier
function addRivetedBrassPilaster(stamp, center, base, top, half, P) {
  steppedPier(stamp, {
    center,
    base,
    spring: top,
    half,
    stone: P.karstQuoinLight,
    trim: P.karstDarkFlat,
  });
  // Vertical riveted brass plate strip along the pier face (d = half..half+1)
  stamp(center - 1, base + 4, half, center + 1, top - 3, half + 1, P.brassAged, 'forged_metal');
  // Periodic brass collar straps & bright rivets
  for (let y = base + 8; y <= top - 6; y += 8) {
    stamp(center - half, y, half, center + half, y + 1, half + 1, P.brassRiveted, 'forged_metal');
    stamp(center, y, half + 1, center, y + 1, half + 2, P.brassBright, 'forged_metal');
  }
  // Riveted brass capital band
  stamp(center - half - 1, top - 2, half, center + half + 1, top - 1, half + 2, P.brassBright, 'forged_metal');
}

// Recessed amber miner-lamp crystal display window (1F karst limestone)
function addCrystalDisplayWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Recessed warm amber miner-lamp backlit glass at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.amberLampGlow, 'emissive_glass');

  // Heavy forged-iron & brass cross-mullion grid at d = -3..-1
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0, vBase, -3, u0 + 1, v1, -1, P.ironForged, 'forged_metal');
  stamp(u1 - 1, vBase, -3, u1, v1, -1, P.ironForged, 'forged_metal');
  stamp(u0, vBase, -3, u1, vBase + 1, -1, P.ironForged, 'forged_metal');
  stamp(u0, v1 - 1, -3, u1, v1, -1, P.ironForged, 'forged_metal');
  stamp(uCenter - 1, vBase, -3, uCenter + 1, v1, -1, P.brassAged, 'forged_metal');
  stamp(u0, vMid - 1, -3, u1, vMid + 1, -1, P.brassAged, 'forged_metal');
  if (halfW >= 10) {
    const q = Math.round(halfW * 0.5);
    stamp(uCenter - q, vBase, -3, uCenter - q, v1, -2, P.ironForged, 'forged_metal');
    stamp(uCenter + q, vBase, -3, uCenter + q, v1, -2, P.ironForged, 'forged_metal');
  }

  // Carved karst-limestone jambs, projecting stone display sill & corbels
  stamp(u0 - 3, vBase, -2, u0 - 1, v1, 2, P.karstQuoinLight);
  stamp(u1 + 1, vBase, -2, u1 + 3, v1, 2, P.karstQuoinLight);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.karstQuoinLight);
  stamp(u0 - 3, vBase - 5, 1, u0 - 1, vBase - 3, 2, P.karstDarkFlat);
  stamp(u1 + 1, vBase - 5, 1, u1 + 3, vBase - 3, 2, P.karstDarkFlat);
  stamp(uCenter - 1, vBase - 5, 1, uCenter + 1, vBase - 3, 2, P.karstDarkFlat);

  // Riveted brass & karst-limestone hood lintel
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 3, P.brassAged, 'forged_metal');
  stamp(u0 - 3, v1 + 3, 1, u1 + 3, v1 + 4, 2, P.karstQuoinLight);
  stamp(uCenter - 2, v1 + 1, 2, uCenter + 2, v1 + 4, 4, P.brassBright, 'forged_metal');

  // Raw mineral crystal clusters displayed on the recessed outer sill shelf
  stamp(u0 + 3, vBase + 1, -3, u0 + 5, vBase + 4, -2, P.crystalCyan, 'emissive_glass');
  stamp(u1 - 5, vBase + 1, -3, u1 - 3, vBase + 5, -2, P.crystalAmber, 'emissive_glass');

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffc864,
  });
}

// 2F riveted brass-framed vault casement window with iron-strapped shutters
function addUpperVaultWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Warm amber backlit casement glass at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.amberLampGlow, 'emissive_glass');

  // Cross-mullions at d = -3..-2
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, -3, uCenter, v1, -2, P.ironForged, 'forged_metal');
  stamp(u0, vMid, -3, u1, vMid, -2, P.ironForged, 'forged_metal');

  // Projecting riveted brass & stone surround
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.karstQuoinLight);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.karstQuoinLight);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.brassAged, 'forged_metal');
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.karstQuoinMid);

  // Hanging moss & copper drip-box below sill
  stamp(u0 - 2, vBase - 4, 1, u1 + 2, vBase - 2, 3, P.copperPipe, 'forged_metal');
  stamp(u0 - 1, vBase - 1, 2, u1 + 1, vBase, 4, P.mossBright);

  // Flanking dark ironwood & brass-strapped shutters
  const shutterW = 4;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.timberIronwood);
    stamp(su0, vBase, 2, su0, v1, 2, P.verdigrisPatina);
    stamp(su1, vBase, 2, su1, v1, 2, P.verdigrisPatina);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.timberCedar);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.brassBright, 'forged_metal');
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.brassBright, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffd27a,
  });
}

// Alternating karst limestone corner quoins
function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 8 : 5;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, longCourse ? 3 : 2, longCourse ? P.karstQuoinLight : P.karstQuoinMid);
  }
}

// Second-story riveted brass-pilaster & karst-limestone panel grid (y = 56..89)
function addUpperBrassFrameBand(stamp, u0, u1, y0, y1, studStep, P) {
  const yMid = Math.round((y0 + y1) * 0.5);
  // Horizontal riveted brass rails & stone courses
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.brassAged, 'forged_metal');
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 2, P.karstQuoinMid);
  stamp(u0, yMid, 2, u1, yMid, 3, P.brassRiveted, 'forged_metal');
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.brassAged, 'forged_metal');

  // Vertical riveted brass pilasters
  const studs = [];
  for (let u = u0 + 2; u <= u1 - 2; u += studStep) {
    studs.push(u);
    stamp(u - 1, y0, 1, u + 1, y1, 2, P.brassAged, 'forged_metal');
    for (let ry = y0 + 4; ry <= y1 - 4; ry += 7) {
      stamp(u, ry, 2, u, ry + 1, 3, P.brassBright, 'forged_metal');
    }
  }
  if (studs[studs.length - 1] < u1 - 5) {
    stamp(u1 - 2, y0, 1, u1, y1, 2, P.brassAged, 'forged_metal');
  }

  // Recessed slate-limestone relief panels & diagonal copper tension struts
  for (let idx = 0; idx < studs.length - 1; idx += 1) {
    const sa = studs[idx];
    const sb = studs[idx + 1];
    const span = sb - sa;
    if (span < 8) continue;
    const diagH = yMid - y0 - 2;
    const steps = Math.min(span - 2, diagH);
    const dir = idx % 2 === 0 ? 1 : -1;
    for (let s = 0; s <= steps; s += 2) {
      const su = dir > 0 ? sa + 1 + Math.round((s / steps) * (span - 3)) : sb - 1 - Math.round((s / steps) * (span - 3));
      const sv = y0 + 2 + Math.round((s / steps) * (diagH - 2));
      stamp(Math.max(u0, su - 1), sv, 1, Math.min(u1, su + 1), Math.min(yMid, sv + 1), 2, P.copperPipe, 'forged_metal');
    }
  }
}

// Heavy karst stone & riveted brass corbel cornice
function addBrassStoneCornice(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.karstQuoinLight);
  stamp(u0, y + 2, 1, u1, y + 3, 3, P.brassAged, 'forged_metal');
  stamp(u0, y + 4, 1, u1, y + 4, 2, P.karstAccentCream);
  for (let u = u0 + 3; u <= u1 - 3; u += 7) {
    stamp(u - 1, y - 3, 1, u + 1, y + 1, 3, P.karstDarkFlat);
    stamp(u, y - 4, 1, u, y - 2, 2, P.brassBright, 'forged_metal');
  }
}

// Blind karst relieving arch with brass gear & crystal medallion for solid 1F bays
function addBlindKarstArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.karstQuoinLight);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.karstQuoinLight);
  stamp(u0 - 3, vBase - 2, 1, u1 + 3, vBase - 1, 3, P.karstQuoinLight);
  for (let v = vBase + 4; v <= v1 - 4; v += 5) {
    stamp(u0, v, 1, u1, v + 1, 2, P.karstDarkFlat);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.brassAged, 'forged_metal');
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.crystalAmber, 'emissive_glass');
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.karstQuoinLight,
      joint: P.karstMortar,
      key: P.brassBright,
    });
  }
}

// Wharf-side magic-ore crate with glowing mineral shards (grounded at baseY)
function addOreCrate(g, x0, baseY, z0, w, h, d, P, crystalColor) {
  clampBox(g, x0, baseY, z0, x0 + w, baseY + h, z0 + d, P.crateWood);
  // Iron corner straps
  clampBox(g, x0, baseY, z0, x0 + w, baseY + 1, z0 + d, P.ironForged, 'forged_metal');
  clampBox(g, x0, baseY + h - 1, z0, x0 + w, baseY + h, z0 + d, P.ironForged, 'forged_metal');
  clampBox(g, x0, baseY, z0, x0 + 1, baseY + h, z0 + 1, P.ironForged, 'forged_metal');
  clampBox(g, x0 + w - 1, baseY, z0, x0 + w, baseY + h, z0 + 1, P.ironForged, 'forged_metal');
  clampBox(g, x0, baseY, z0 + d - 1, x0 + 1, baseY + h, z0 + d, P.ironForged, 'forged_metal');
  clampBox(g, x0 + w - 1, baseY, z0 + d - 1, x0 + w, baseY + h, z0 + d, P.ironForged, 'forged_metal');
  // Glowing ore crystals mounded on top
  if (crystalColor) {
    clampBox(g, x0 + 2, baseY + h, z0 + 2, x0 + w - 2, baseY + h + 2, z0 + d - 2, crystalColor, 'emissive_glass');
  }
}

// Brass-hooped subterranean reagent barrel (grounded at baseY)
function addReagentBarrel(g, cx, baseY, cz, r, h, P) {
  clampBox(g, cx - r, baseY, cz - r, cx + r, baseY + h, cz + r, P.barrelStave);
  for (const dx of [-r, r]) {
    for (const dz of [-r, r]) {
      g.clearBox(cx + dx, baseY, cz + dz, cx + dx, baseY + h, cz + dz);
    }
  }
  clampBox(g, cx - r, baseY + 2, cz - r + 1, cx + r, baseY + 3, cz + r - 1, P.brassAged, 'forged_metal');
  clampBox(g, cx - r + 1, baseY + 2, cz - r, cx + r - 1, baseY + 3, cz + r, P.brassAged, 'forged_metal');
  clampBox(g, cx - r, baseY + h - 3, cz - r + 1, cx + r, baseY + h - 2, cz + r - 1, P.brassAged, 'forged_metal');
  clampBox(g, cx - r + 1, baseY + h - 3, cz - r, cx + r - 1, baseY + h - 2, cz + r, P.brassAged, 'forged_metal');
  clampBox(g, cx - r + 2, baseY + h, cz - r + 2, cx + r - 2, baseY + h + 1, cz + r - 2, P.verdigrisPatina);
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthWetBasalt: coarsePaint('ashlar', 0x3b4448, 4),
    plinthKarstRock: coarsePaint('ashlar', 0x56605e, 4),
    wharfFlagstone: coarsePaint('ashlar', 0x727a76, 4),
    karstWall: coarsePaint('ashlar', 0x8a8779, 4),
    karstDarkFlat: 0x5c5b52,
    karstQuoinLight: 0xb2ad9a,
    karstQuoinMid: 0x999584,
    karstAccentCream: 0xc9c3ae,
    karstMortar: 0x454742,
    upperKarstPlaster: coarsePaint('plaster', 0xbab49e, 5),
    slatePanelDark: 0x434d52,
    slatePanelMid: 0x58656b,
    mossDeep: 0x355936,
    mossBright: 0x558546,
    mossDamp: 0x436e42,
    brassAged: 0xb38436,
    brassRiveted: 0xc99944,
    brassBright: 0xe3b85d,
    copperPipe: 0x9e5c3b,
    verdigrisPatina: 0x4d877a,
    ironForged: 0x2c3238,
    ironHighlight: 0x4c5661,
    timberIronwood: 0x3e2d22,
    timberCedar: 0x6b4a30,
    timberPlank: coarsePaint('timber', 0x87603e, 4),
    crateWood: coarsePaint('timber', 0x9e7548, 4),
    barrelStave: 0x5c3e26,
    roofSlate: coarsePaint('tile', 0x35434c, 4),
    roofSlateAlt: coarsePaint('tile', 0x465863, 4),
    roofRidge: 0x243038,
    amberLampGlow: 0xffc65c,
    crystalAmber: 0xffa733,
    crystalCyan: 0x4fd4d9,
    crystalViolet: 0x9c6ade,
    hearthEmber: 0xff6b26,
    oreGold: 0xd9a838,
    parchmentLedger: 0xe6d6b0,
  };

  const glassSpecs = [];

  // =========================================================================
  // 1. MOSSY CARVED ROCK PLINTH & STEPPED STONE WHARF LANDING (y = 0..10)
  // =========================================================================
  // Grounded subterranean karst foundation pad (x = 0..200, z = 0..139, y = 0..2)
  clampBox(g, 0, 0, 0, 200, 2, 139, P.plinthWetBasalt);
  // Raised carved wharf quay apron around perimeter
  clampBox(g, 4, 2, 4, 196, 4, 134, P.wharfFlagstone);
  // Solid karst rock plinth beneath the L-wing footprint (y = 0..10)
  clampBox(g, a - 4, 0, c - 4, b + 4, grade, MAIN_Z1 + 4, P.plinthKarstRock);
  clampBox(g, WING_X0 - 4, 0, MAIN_Z1, b + 4, grade, d + 4, P.plinthKarstRock);

  // Front-left stepped stone wharf landing descending to the dark-river quay (x = 16..99, z = 85..136)
  clampBox(g, a, 0, MAIN_Z1 + 1, WING_X0 - 1, grade, 114, P.wharfFlagstone);
  clampBox(g, a + 2, 0, 115, WING_X0 - 2, 8, 121, P.plinthKarstRock);
  clampBox(g, a + 4, 0, 122, WING_X0 - 4, 6, 128, P.wharfFlagstone);
  clampBox(g, a + 6, 0, 129, WING_X0 - 6, 4, 135, P.plinthKarstRock);

  // Front-right east L-wing stone wharf steps (x = 116..170, z = 119..135)
  clampBox(g, 116, 0, 119, 170, 7, 125, P.plinthKarstRock);
  clampBox(g, 118, 0, 126, 168, 4, 132, P.wharfFlagstone);

  // Mossy damp karst rock ledges & creeping subterranean moss clusters along plinth perimeter
  for (const [mx0, mx1, mz0, mz1] of [
    [6, 15, 22, 42],
    [6, 14, 64, 88],
    [186, 194, 30, 54],
    [186, 194, 86, 112],
    [24, 48, 6, 12],
    [122, 158, 6, 12],
    [102, 114, 120, 132],
    [172, 188, 120, 132],
  ]) {
    clampBox(g, mx0, 2, mz0, mx1, 5, mz1, P.mossDeep);
    clampBox(g, mx0 + 2, 5, mz0 + 2, mx1 - 2, 6, mz1 - 2, P.mossBright);
  }
  // Low stone retaining balustrade with moss patches along west wharf edge (x = 14..18, z = 86..126)
  clampBox(g, 14, grade, 86, 18, grade + 5, 114, P.plinthKarstRock);
  clampBox(g, 14, grade + 5, 86, 18, grade + 6, 114, P.karstQuoinLight);
  clampBox(g, 14, grade + 5, 92, 18, grade + 6, 102, P.mossDamp);

  // Iron-capped carved stone wharf mooring bollards flanking the stepped landing
  for (const [bx, bz] of [[18, 132], [96, 132], [112, 132], [176, 132], [10, 10], [190, 10]]) {
    clampBox(g, bx - 2, 2, bz - 2, bx + 2, 11, bz + 2, P.karstQuoinMid);
    clampBox(g, bx - 2, 11, bz - 2, bx + 2, 12, bz + 2, P.ironForged, 'forged_metal');
    clampBox(g, bx - 1, 13, bz - 1, bx + 1, 14, bz + 1, P.brassAged, 'forged_metal');
  }

  // Carved arched subterranean drainage sluices with iron grates in plinth skirt
  for (const ax of [38, 86, 124, 164]) {
    g.clearBox(ax - 5, 2, c - 4, ax + 5, 7, c);
    clampBox(g, ax - 6, 7, c - 4, ax + 6, 8, c, P.karstQuoinLight);
    clampBox(g, ax - 2, 2, c - 3, ax - 2, 7, c - 3, P.ironForged, 'forged_metal');
    clampBox(g, ax + 2, 2, c - 3, ax + 2, 7, c - 3, P.ironForged, 'forged_metal');
  }
  for (const az of [34, 66, 98]) {
    g.clearBox(b, 2, az - 5, b + 4, 7, az + 5);
    clampBox(g, b, 7, az - 6, b + 4, 8, az + 6, P.karstQuoinLight);
    clampBox(g, b + 3, 2, az, b + 3, 7, az, P.ironForged, 'forged_metal');
  }

  // =========================================================================
  // 2. L-WING TWO-STORY SHELL: 1F KARST LIMESTONE + 2F BRASS-FRAMED VAULT
  // =========================================================================
  // 1F Dressed karst-limestone exterior shell (y = 10..53)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, MAIN_Z1, P.karstWall);
  clampBox(g, WING_X0, grade, MAIN_Z1, b, FLOOR2_Y - 1, d, P.karstWall);
  // 2F Pale cavern limestone & vault plaster shell (y = 54..94)
  clampBox(g, a, FLOOR2_Y, c, b, plate, MAIN_Z1, P.upperKarstPlaster);
  clampBox(g, WING_X0, FLOOR2_Y, MAIN_Z1, b, plate, d, P.upperKarstPlaster);

  // Carve walkable 1F interior (wall thickness = 6 voxels)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, MAIN_Z1 - 6);
  g.clearBox(WING_X0 + 6, grade + 1, MAIN_Z1 - 6, b - 6, FLOOR2_Y - 3, d - 6);
  // Carve walkable 2F interior
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, MAIN_Z1 - 6);
  g.clearBox(WING_X0 + 6, FLOOR2_Y + 1, MAIN_Z1 - 6, b - 6, plate - 1, d - 6);

  // 1F Floor finish: karst flagstone & dark ironwood checker
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      if (x < WING_X0 + 6 && z > MAIN_Z1 - 6) continue;
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      const xMax = b - 6;
      const zMax = x < WING_X0 + 6 ? MAIN_Z1 - 6 : d - 6;
      clampBox(g, x, grade, z, Math.min(xMax, x + 7), grade, Math.min(zMax, z + 7), alt ? P.wharfFlagstone : P.timberPlank);
    }
  }

  // 2F Structural ironwood floor slab (y = 52..54) & exposed ceiling beams
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, MAIN_Z1 - 6, P.timberPlank);
  clampBox(g, WING_X0 + 6, FLOOR2_Y - 2, MAIN_Z1 - 6, b - 6, FLOOR2_Y, d - 6, P.timberPlank);
  for (let bx = a + 18; bx <= b - 18; bx += 20) {
    const zEnd = bx >= WING_X0 + 6 ? d - 6 : MAIN_Z1 - 6;
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, zEnd, P.timberIronwood);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, zEnd, P.timberIronwood);
  }
  // Interior 1F brass-collared karst support columns
  for (const [px, pz] of [[108, 72], [108, 46], [64, 46]]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 3, pz + 2, P.karstQuoinMid);
    clampBox(g, px - 1, grade + 4, pz - 1, px + 1, FLOOR2_Y - 3, pz + 1, P.timberIronwood);
    clampBox(g, px - 2, FLOOR2_Y - 6, pz - 2, px + 2, FLOOR2_Y - 4, pz + 2, P.brassAged, 'forged_metal');
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF ON L-WING FACADES
  // =========================================================================
  const fFrontWing = semanticWallFrame(g, 'front', d);
  const fFrontMain = semanticWallFrame(g, 'front', MAIN_Z1);
  const fRear = semanticWallFrame(g, 'rear', c);
  const fRight = semanticWallFrame(g, 'right', b);
  const fLeftMain = semanticWallFrame(g, 'left', a);
  const fLeftWing = semanticWallFrame(g, 'left', WING_X0);

  const segments = [
    [fFrontWing, WING_X0, b],
    [fFrontMain, a, WING_X0],
    [fRear, a, b],
    [fRight, c, d],
    [fLeftMain, c, MAIN_Z1],
    [fLeftWing, MAIN_Z1, d],
  ];

  for (const [stamp, u0, u1] of segments) {
    // Mossy rock plinth coping & carved dado band (y = 10..17)
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthKarstRock);
    stamp(u0, grade + 4, 1, u1, grade + 5, 3, P.karstQuoinLight);
    // Scattered damp moss along the dado coping
    for (let mu = u0 + 6; mu <= u1 - 8; mu += 18) {
      stamp(mu, grade + 3, 2, mu + 5, grade + 5, 3, P.mossDamp);
    }
    // Mid-1F riveted brass & limestone belt course (y = 31..32)
    stamp(u0, 31, 1, u1, 32, 2, P.karstQuoinMid);
    // Heavy stone & riveted brass corbel cornice between 1F and 2F (y = 50..54)
    addBrassStoneCornice(stamp, u0, u1, 50, P);
    // 2F riveted brass pilasters, horizontal rails & copper diagonal struts (y = 56..89)
    addUpperBrassFrameBand(stamp, u0, u1, 56, 89, 12, P);
    // Upper corbelled stone & brass eave cornice (y = 89..93)
    addBrassStoneCornice(stamp, u0, u1, 89, P);
    // Alternating karst limestone corner quoins on 1F (y = 16..48)
    addCornerQuoins(stamp, u0, 1, grade + 6, 48, P);
    addCornerQuoins(stamp, u1, -1, grade + 6, 48, P);
  }

  // --- FRONT (SOUTH) EAST L-WING (z = 118, x = 100..184) ---
  for (const px of [110, 174]) {
    addRivetedBrassPilaster(fFrontWing, px, grade, 49, 3, P);
  }
  // Wide recessed amber miner-lamp crystal display window (x = 128..156, y = 18..42)
  addCrystalDisplayWindow(g, fFrontWing, 'front', d, 142, 18, 14, 24, P, glassSpecs);
  // 2F brass-framed vault windows on east L-wing front
  addUpperVaultWindow(g, fFrontWing, 'front', d, 126, 62, 7, 20, P, glassSpecs);
  addUpperVaultWindow(g, fFrontWing, 'front', d, 158, 62, 7, 20, P, glassSpecs);

  // --- FRONT (SOUTH) MAIN HALL (z = 84, x = 16..100) ---
  for (const px of [24, 52, 92]) {
    addRivetedBrassPilaster(fFrontMain, px, grade, 49, 3, P);
  }
  // Main wharf landing arched entrance portal (clear x = 58..83, y = 11..48)
  g.clearBox(58, grade + 1, MAIN_Z1 - 6, 83, 48, MAIN_Z1 + 5);
  archRing(fFrontMain, {
    center: 71,
    spring: 35,
    radius: 13,
    thickness: 3,
    depth: 5,
    stone: P.karstQuoinLight,
    joint: P.karstMortar,
    key: P.brassBright,
  });
  fFrontMain(55, grade + 1, -2, 57, 48, 3, P.karstQuoinLight);
  fFrontMain(84, grade + 1, -2, 86, 48, 3, P.karstQuoinLight);
  // Open iron-strapped ironwood double door leaves tucked inside
  clampBox(g, 58, grade + 1, MAIN_Z1 - 5, 59, 40, MAIN_Z1 - 1, P.timberIronwood);
  clampBox(g, 82, grade + 1, MAIN_Z1 - 5, 83, 40, MAIN_Z1 - 1, P.timberIronwood);
  // Flanking brass miner wall lanterns
  addMinerWallLantern(g, 54, 46, MAIN_Z1 + 5, P);
  addMinerWallLantern(g, 87, 46, MAIN_Z1 + 5, P);
  // Front-left crystal display window (x = 30..46, y = 18..42)
  addCrystalDisplayWindow(g, fFrontMain, 'front', MAIN_Z1, 38, 18, 8, 24, P, glassSpecs);
  // 2F vault windows on front main hall
  addUpperVaultWindow(g, fFrontMain, 'front', MAIN_Z1, 38, 62, 7, 20, P, glassSpecs);
  addUpperVaultWindow(g, fFrontMain, 'front', MAIN_Z1, 71, 62, 8, 20, P, glassSpecs);

  // --- LEFT (WEST) INNER WING WALL (x = 100, z = 84..118) ---
  // Recessed crystal display window facing the stepped wharf landing
  addCrystalDisplayWindow(g, fLeftWing, 'left', WING_X0, 101, 18, 8, 24, P, glassSpecs);
  addUpperVaultWindow(g, fLeftWing, 'left', WING_X0, 101, 62, 6, 20, P, glassSpecs);

  // --- LEFT (WEST) MAIN WALL (x = 16, z = 14..84) ---
  for (const pz of [24, 50, 74]) {
    addRivetedBrassPilaster(fLeftMain, pz, grade, 49, 3, P);
  }
  addCrystalDisplayWindow(g, fLeftMain, 'left', a, 37, 18, 7, 23, P, glassSpecs);
  addBlindKarstArch(fLeftMain, 62, 18, 6, 23, P);
  addUpperVaultWindow(g, fLeftMain, 'left', a, 37, 62, 6, 20, P, glassSpecs);
  addUpperVaultWindow(g, fLeftMain, 'left', a, 62, 62, 6, 20, P, glassSpecs);

  // --- RIGHT (EAST) KARST CHANNEL WALL (x = 184, z = 14..118) ---
  for (const pz of [24, 54, 84, 108]) {
    addRivetedBrassPilaster(fRight, pz, grade, 49, 3, P);
  }
  addCrystalDisplayWindow(g, fRight, 'right', b, 39, 18, 8, 23, P, glassSpecs);
  addCrystalDisplayWindow(g, fRight, 'right', b, 69, 18, 8, 23, P, glassSpecs);
  addCrystalDisplayWindow(g, fRight, 'right', b, 96, 18, 7, 23, P, glassSpecs);
  addUpperVaultWindow(g, fRight, 'right', b, 39, 62, 7, 20, P, glassSpecs);
  addUpperVaultWindow(g, fRight, 'right', b, 69, 62, 7, 20, P, glassSpecs);
  addUpperVaultWindow(g, fRight, 'right', b, 96, 62, 6, 20, P, glassSpecs);

  // --- REAR (NORTH) SUBTERRANEAN TUNNEL WALL (z = 14, x = 16..184) ---
  for (const px of [26, 86, 122, 174]) {
    addRivetedBrassPilaster(fRear, px, grade, 49, 3, P);
  }
  // Rear tunnel freight loading door (clear x = 52..75, y = 11..46)
  g.clearBox(52, grade + 1, c - 4, 75, 46, c + 6);
  archRing(fRear, {
    center: 64,
    spring: 35,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.karstQuoinLight,
    joint: P.karstMortar,
    key: P.brassBright,
  });
  addCrystalDisplayWindow(g, fRear, 'rear', c, 104, 18, 9, 23, P, glassSpecs);
  addBlindKarstArch(fRear, 160, 18, 6, 22, P);
  addUpperVaultWindow(g, fRear, 'rear', c, 64, 62, 7, 20, P, glassSpecs);
  addUpperVaultWindow(g, fRear, 'rear', c, 104, 62, 7, 20, P, glassSpecs);
  addUpperVaultWindow(g, fRear, 'rear', c, 160, 62, 6, 20, P, glassSpecs);

  // =========================================================================
  // 4. FORGED-IRON MINER-LANTERN BRACKET SIGNBOARD (CORNER SIGNATURE)
  // =========================================================================
  // Mounted at the L-wing front-west corner (x = 100, z = 118, y = 52..82) projecting west over the landing
  clampBox(g, WING_X0 - 2, 54, d - 2, WING_X0 - 1, 78, d + 2, P.ironForged, 'forged_metal');
  // Horizontal projecting forged-iron bracket arm extending west (x = 70..99)
  clampBox(g, WING_X0 - 30, 76, d - 1, WING_X0 - 2, 78, d + 1, P.ironForged, 'forged_metal');
  // Diagonal forged-iron scroll brace from lower wall anchor
  for (let s = 0; s <= 16; s += 1) {
    const sx = WING_X0 - 2 - s;
    const sy = 60 + s;
    clampBox(g, sx - 1, sy, d, sx, sy + 1, d, P.ironForged, 'forged_metal');
  }
  // Ornate brass finial tip at outer west end of bracket
  clampBox(g, WING_X0 - 34, 76, d, WING_X0 - 31, 77, d, P.brassBright, 'forged_metal');
  clampBox(g, WING_X0 - 29, 79, d, WING_X0 - 27, 81, d, P.ironForged, 'forged_metal');
  // Twin iron suspension chains down to signboard frame
  for (const cx of [WING_X0 - 24, WING_X0 - 10]) {
    clampBox(g, cx, 71, d, cx, 75, d, P.ironForged, 'forged_metal');
  }
  // Forged-iron & dark ironwood signboard frame (x = 73..93, y = 54..70)
  clampBox(g, WING_X0 - 27, 54, d - 1, WING_X0 - 7, 70, d + 1, P.ironForged, 'forged_metal');
  clampBox(g, WING_X0 - 25, 56, d, WING_X0 - 9, 68, d, P.timberIronwood);
  // Sculpted 3D Brass & Glowing Amber Miner-Lantern Emblem proud on both signboard faces
  const lcx = WING_X0 - 17;
  // Lantern hanging ring & dome cap
  clampBox(g, lcx - 1, 66, d - 2, lcx + 1, 67, d + 2, P.brassBright, 'forged_metal');
  clampBox(g, lcx - 4, 64, d - 2, lcx + 4, 65, d + 2, P.brassAged, 'forged_metal');
  // Glowing amber miner-lantern core with iron cage bars
  clampBox(g, lcx - 3, 59, d - 2, lcx + 3, 63, d + 2, P.amberLampGlow, 'emissive_glass');
  clampBox(g, lcx - 3, 59, d - 2, lcx - 3, 63, d + 2, P.ironHighlight, 'forged_metal');
  clampBox(g, lcx + 3, 59, d - 2, lcx + 3, 63, d + 2, P.ironHighlight, 'forged_metal');
  clampBox(g, lcx, 59, d - 2, lcx, 63, d + 2, P.ironForged, 'forged_metal');
  // Lantern brass base & clockwork gear accent
  clampBox(g, lcx - 4, 57, d - 2, lcx + 4, 58, d + 2, P.brassBright, 'forged_metal');
  // Hanging corner miner lantern beneath the bracket
  addMinerWallLantern(g, WING_X0 - 4, 56, d + 4, P);

  // =========================================================================
  // 5. WHARF ORE CRATES, CRYSTAL CHESTS & COPPER DRAINAGE PIPES
  // =========================================================================
  // Copper condensation pipes running vertically along inner corner
  clampBox(g, WING_X0 - 3, grade + 1, MAIN_Z1 + 1, WING_X0 - 2, plate - 2, MAIN_Z1 + 2, P.copperPipe, 'forged_metal');
  for (let py = grade + 10; py <= plate - 10; py += 16) {
    clampBox(g, WING_X0 - 4, py, MAIN_Z1 + 1, WING_X0 - 1, py + 1, MAIN_Z1 + 3, P.brassAged, 'forged_metal');
  }

  // Wharf-side magic-ore crates & reagent barrels grounded on the stepped landing & east wing apron
  addOreCrate(g, 22, grade + 1, MAIN_Z1 + 2, 10, 8, 9, P, P.crystalCyan);
  addOreCrate(g, 24, grade + 1, MAIN_Z1 + 13, 9, 8, 9, P, P.crystalAmber);
  addReagentBarrel(g, 42, grade + 1, MAIN_Z1 + 6, 4, 9, P);
  addOreCrate(g, 104, grade + 1, d + 2, 10, 8, 8, P, P.crystalViolet);
  addReagentBarrel(g, 174, grade + 1, d + 5, 4, 9, P);
  addOreCrate(g, 160, grade + 1, d + 2, 9, 8, 8, P, P.oreGold);

  // Wharf-side weighing & assay bench along inner east-wing wall (x = 92..99, z = 92..112)
  clampBox(g, WING_X0 - 8, grade + 1, 92, WING_X0 - 1, grade + 6, 112, P.timberCedar);
  clampBox(g, WING_X0 - 6, grade + 7, 94, WING_X0 - 2, grade + 10, 99, P.crystalCyan, 'emissive_glass');
  clampBox(g, WING_X0 - 6, grade + 7, 101, WING_X0 - 2, grade + 10, 106, P.crystalAmber, 'emissive_glass');
  clampBox(g, WING_X0 - 6, grade + 7, 108, WING_X0 - 2, grade + 9, 111, P.oreGold);

  // =========================================================================
  // 6. WALKABLE 2-STORY INTERIOR: TRADING FLOOR, STAIRS, HEARTH & UPPER VAULT
  // =========================================================================
  // 1F L-shaped brass-trimmed trading counter (x = 112..166, z = 44..52 & return x = 112..119, z = 52..72)
  clampBox(g, 112, grade + 1, 44, 166, grade + 11, 51, P.timberIronwood);
  clampBox(g, 111, grade + 12, 43, 167, grade + 13, 52, P.timberPlank);
  clampBox(g, 111, grade + 11, 52, 167, grade + 12, 52, P.brassAged, 'forged_metal');
  clampBox(g, 112, grade + 1, 51, 119, grade + 11, 72, P.timberIronwood);
  clampBox(g, 111, grade + 12, 51, 120, grade + 13, 73, P.timberPlank);
  // Brass miner assay scale & glowing amber counter lamp
  clampBox(g, 134, grade + 14, 46, 138, grade + 14, 49, P.brassAged, 'forged_metal');
  clampBox(g, 136, grade + 15, 47, 136, grade + 19, 47, P.brassBright, 'forged_metal');
  clampBox(g, 132, grade + 19, 47, 140, grade + 19, 47, P.brassBright, 'forged_metal');
  clampBox(g, 146, grade + 14, 46, 152, grade + 14, 50, P.parchmentLedger);
  clampBox(g, 124, grade + 14, 46, 127, grade + 18, 49, P.amberLampGlow, 'emissive_glass');

  // 1F Stocked crystal & miner-lamp shelves along north wall (x = 80..124, z = 20..27)
  clampBox(g, 80, grade + 1, 20, 124, grade + 32, 26, P.timberIronwood);
  for (const sy of [grade + 9, grade + 17, grade + 25]) {
    g.clearBox(82, sy - 6, 22, 122, sy - 1, 27);
    clampBox(g, 84, sy - 6, 22, 93, sy - 3, 25, P.crystalAmber, 'emissive_glass');
    clampBox(g, 97, sy - 6, 22, 106, sy - 3, 25, P.crystalCyan, 'emissive_glass');
    clampBox(g, 110, sy - 6, 22, 120, sy - 3, 25, P.oreGold);
  }
  // 1F East-wing crystal showcase table (x = 126..158, z = 90..102)
  clampBox(g, 126, grade + 1, 90, 158, grade + 8, 102, P.timberCedar);
  g.clearBox(129, grade + 1, 93, 155, grade + 6, 99);
  clampBox(g, 130, grade + 9, 93, 138, grade + 12, 99, P.crystalCyan, 'emissive_glass');
  clampBox(g, 142, grade + 9, 93, 154, grade + 12, 99, P.crystalViolet, 'emissive_glass');

  // Interior timber-and-iron staircase along west wall (x = 24..44, z = 26..72, y = 10..54)
  g.clearBox(23, FLOOR2_Y - 2, 24, 46, FLOOR2_Y + 1, 72);
  const stairSteps = 22;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 70 - s * 2;
    clampBox(g, 24, FLOOR1_Y + 1, sz - 1, 44, sy, sz, P.timberPlank);
    // East-side forged-iron & brass stair handrail
    clampBox(g, 44, sy + 1, sz, 45, sy + 9, sz, P.ironForged, 'forged_metal');
    clampBox(g, 44, sy + 9, sz - 1, 45, sy + 10, sz + 1, P.brassAged, 'forged_metal');
  }
  // 2F stairwell balustrade
  clampBox(g, 45, FLOOR2_Y + 1, 24, 46, FLOOR2_Y + 11, 72, P.ironForged, 'forged_metal');
  for (let z = 28; z <= 68; z += 6) {
    g.clearBox(45, FLOOR2_Y + 3, z, 46, FLOOR2_Y + 9, z + 3);
  }
  clampBox(g, 45, FLOOR2_Y + 11, 24, 46, FLOOR2_Y + 12, 72, P.brassAged, 'forged_metal');

  // North karst stone hearth & chimney breast with TRUE HOLLOW FLUE (x = 138..144, z = 12..18, y = 16..132)
  clampBox(g, 132, grade + 1, 10, 150, 34, 26, P.plinthKarstRock);
  g.clearBox(136, grade + 2, 18, 146, 26, 28);
  clampBox(g, 137, grade + 2, 19, 145, grade + 4, 23, P.hearthEmber, 'emissive_glass');
  clampBox(g, 130, 29, 17, 152, 32, 28, P.karstQuoinLight);
  clampBox(g, 134, 34, 9, 148, 128, 21, P.plinthKarstRock);
  clampBox(g, 132, 127, 7, 150, 130, 23, P.karstQuoinLight);
  clampBox(g, 133, 131, 8, 149, 132, 22, P.brassAged, 'forged_metal');
  g.clearBox(138, 16, 12, 144, 134, 18);

  // 2F Expedition office chart desk & East-wing brass-banded relic vault safe
  clampBox(g, 64, FLOOR2_Y + 1, 42, 92, FLOOR2_Y + 8, 58, P.timberIronwood);
  g.clearBox(67, FLOOR2_Y + 1, 45, 89, FLOOR2_Y + 6, 55);
  clampBox(g, 70, FLOOR2_Y + 9, 46, 84, FLOOR2_Y + 9, 54, P.parchmentLedger);
  clampBox(g, 85, FLOOR2_Y + 9, 45, 88, FLOOR2_Y + 13, 48, P.amberLampGlow, 'emissive_glass');
  // East-wing reinforced brass-and-iron relic vault cabinet
  clampBox(g, 152, FLOOR2_Y + 1, 88, 172, FLOOR2_Y + 24, 108, P.ironForged, 'forged_metal');
  clampBox(g, 151, FLOOR2_Y + 4, 90, 152, FLOOR2_Y + 21, 106, P.brassAged, 'forged_metal');
  clampBox(g, 150, FLOOR2_Y + 11, 96, 151, FLOOR2_Y + 15, 100, P.brassBright, 'forged_metal');
  addOreCrate(g, 116, FLOOR2_Y + 1, 92, 11, 9, 10, P, P.crystalAmber);
  addOreCrate(g, 130, FLOOR2_Y + 1, 94, 10, 8, 9, P, P.crystalCyan);

  // =========================================================================
  // 7. INTERSECTING SLATE & COPPER-SEAM L-WING GABLE ROOFS & BEACON CUPOLA
  // =========================================================================
  const over = 6;
  // Exposed dark ironwood rafter tails under eaves
  for (let x = a - over + 4; x <= b + over - 4; x += 6) {
    clampBox(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c, P.timberIronwood);
    const zSouth = x >= WING_X0 ? d : MAIN_Z1;
    clampBox(g, x, plate - 2, zSouth, x + 1, plate - 1, zSouth + over - 1, P.timberIronwood);
  }
  for (let z = c - over + 4; z <= d + over - 4; z += 6) {
    clampBox(g, b, plate - 2, z, b + over - 1, plate - 1, z + 1, P.timberIronwood);
    const xWest = z <= MAIN_Z1 ? a : WING_X0;
    clampBox(g, xWest - over + 1, plate - 2, z, xWest, plate - 1, z + 1, P.timberIronwood);
  }

  // Main East-West pitched slate roof with standing-seam copper ribs (x = a-over..b+over, z = c-over..MAIN_Z1+over)
  const mainCz = (c + MAIN_Z1) * 0.5; // 49
  const mainHalfZ = (MAIN_Z1 - c) * 0.5 + over; // 41
  const mainRise = 32; // peaks at y = 94 + 32 = 126
  for (let z = c - over; z <= MAIN_Z1 + over; z += 1) {
    const v = Math.abs(z - mainCz) / mainHalfZ;
    const h = plate + Math.round(mainRise * Math.max(0, 1 - v));
    const rib = Math.floor(Math.abs(z - mainCz) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.roofSlate : P.roofSlateAlt;
    // Fill east and west gable end walls cleanly
    if (z >= c && z <= MAIN_Z1) {
      clampBox(g, a, plate, z, a + 5, Math.max(plate, h - 2), z, P.upperKarstPlaster);
      clampBox(g, b - 5, plate, z, b, Math.max(plate, h - 2), z, P.upperKarstPlaster);
      if (Math.abs(z - mainCz) <= 1) {
        clampBox(g, a - 2, plate, z, a, Math.max(plate, h - 2), z, P.brassAged, 'forged_metal');
        clampBox(g, b, plate, z, b + 2, Math.max(plate, h - 2), z, P.brassAged, 'forged_metal');
      }
    }
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h + rib, z, col);
    // Riveted brass-trimmed gable bargeboards
    clampBox(g, a - over, Math.max(plate, h - 3), z, a - over + 1, h + 1, z, P.ironForged, 'forged_metal');
    clampBox(g, b + over - 1, Math.max(plate, h - 3), z, b + over, h + 1, z, P.ironForged, 'forged_metal');
  }
  // Main roof ridge crest & copper-brass spine
  clampBox(g, a - over, 126, mainCz - 2, b + over, 128, mainCz + 2, P.roofRidge);
  clampBox(g, a - over + 1, 129, mainCz, b + over - 1, 129, mainCz, P.brassBright, 'forged_metal');

  // Intersecting North-South pitched gable roof over East L-Wing (x = WING_X0-over..b+over, z = mainCz..d+over)
  const wingCx = (WING_X0 + b) * 0.5; // 142
  const wingHalfX = (b - WING_X0) * 0.5 + over; // 48
  const wingRise = 30; // peaks at y = 94 + 30 = 124
  for (let x = WING_X0 - over; x <= b + over; x += 1) {
    const u = Math.abs(x - wingCx) / wingHalfX;
    const h = plate + Math.round(wingRise * Math.max(0, 1 - u));
    const rib = Math.floor(Math.abs(x - wingCx) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.roofSlate : P.roofSlateAlt;
    // Fill front south-facing gable wall at z = d-5..d
    if (x >= WING_X0 && x <= b) {
      clampBox(g, x, plate, d - 5, x, Math.max(plate, h - 2), d, P.upperKarstPlaster);
      if (Math.abs(x - wingCx) <= 1 || Math.abs(x - wingCx) === 16) {
        clampBox(g, x, plate, d, x, Math.max(plate, h - 2), d + 2, P.brassAged, 'forged_metal');
      }
    }
    clampBox(g, x, Math.max(plate, h - 2), mainCz, x, h + rib, d + over, col);
    clampBox(g, x, Math.max(plate, h - 3), d + over - 1, x, h + 1, d + over, P.ironForged, 'forged_metal');
  }
  // East L-wing roof ridge crest
  clampBox(g, wingCx - 2, 124, mainCz, wingCx + 2, 126, d + over, P.roofRidge);
  // Front gable glowing amber miner's oculus window
  clampBox(g, wingCx - 4, 104, d - 2, wingCx + 4, 112, d + 2, P.brassAged, 'forged_metal');
  clampBox(g, wingCx - 2, 106, d - 1, wingCx + 2, 110, d + 1, P.amberLampGlow, 'emissive_glass');

  // Brass & amber-beacon miner spire on front East L-wing gable peak (reaching y = 136 -> 8.5625m)
  clampBox(g, wingCx, 126, d + 3, wingCx, 136, d + 3, P.ironForged, 'forged_metal');
  clampBox(g, wingCx - 2, 129, d + 1, wingCx + 2, 133, d + 5, P.amberLampGlow, 'emissive_glass');
  clampBox(g, wingCx - 3, 128, d, wingCx + 3, 129, d + 6, P.brassAged, 'forged_metal');
  clampBox(g, wingCx - 3, 133, d, wingCx + 3, 134, d + 6, P.brassBright, 'forged_metal');
  clampBox(g, wingCx - 1, 135, d + 2, wingCx + 1, 136, d + 4, P.brassBright, 'forged_metal');

  // South-facing amber-lit miner's attic dormer on the west main roof (x = 46..70, z = 62..86)
  clampBox(g, 48, 96, 64, 68, 114, 84, P.upperKarstPlaster);
  clampBox(g, 48, 96, 83, 50, 114, 85, P.brassAged, 'forged_metal');
  clampBox(g, 66, 96, 83, 68, 114, 85, P.brassAged, 'forged_metal');
  clampBox(g, 52, 100, 82, 64, 110, 83, P.amberLampGlow, 'emissive_glass');
  clampBox(g, 58, 100, 83, 58, 110, 84, P.ironForged, 'forged_metal');
  clampBox(g, 52, 105, 83, 64, 105, 84, P.ironForged, 'forged_metal');
  for (let x = 45; x <= 71; x += 1) {
    const du = Math.abs(x - 58) / 13;
    const dh = 112 + Math.round(9 * Math.max(0, 1 - du));
    clampBox(g, x, dh - 2, 62, x, dh, 88, P.roofSlate);
  }
  clampBox(g, 57, 121, 62, 59, 122, 88, P.roofRidge);

  // Re-assert clear portals and hollow chimney flue after roof construction
  g.clearBox(58, grade + 1, MAIN_Z1 - 6, 83, 48, MAIN_Z1 + 5);
  g.clearBox(52, grade + 1, c - 4, 75, 46, c + 6);
  g.clearBox(138, 16, 12, 144, 134, 18);

  // =========================================================================
  // 8. LOCAL WORLD-SPACE MAPPING FOR `glassPanes`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, r4(Math.PI * 0.5), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.clothParts = clothParts;
  h.roomKit = roomKit;
  return h;
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_karst_wharf_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
  Object.freeze({
    id: 'sock_karst_wharf_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'karst_wharf_post_station',
      kind: 'station',
      domain: 'wharf_post',
      socket: 'sock_karst_wharf_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const clothParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9.5,10],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_wharf_trading_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3,"floorY":0,"ceiling":3.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_wharf_trading_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_wharf_trading_hall","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":3,"floorY":0,"ceiling":3.5},{"roomId":"ground_wharf_trading_hall_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3}],"connectors":[{"id":"door_alt_ground_wharf_trading_hall_alcove","kind":"doorway","from":"ground_wharf_trading_hall","to":"ground_wharf_trading_hall_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"ground_wharf_trading_hall_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_wharf_trading_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
function __arch46OrigBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
