/**
 * @file src/content/packs/premises/la09_bridgehead_shop.js
 * Skill 15 Mastercraft standalone building module for LA09 Premises (Seat 2):
 * `c1_prem_bridgehead_stone_general_shop` (桥头青石临街百货铺 / Bridgehead Stone General Shop).
 *
 * Morningstar bridgehead L-wing corner bluestone and half-timber general shop:
 * - Grounded bluestone bridgehead plinth from y = 0 to grade with arched cellar vents,
 *   corner stone entry steps, cobble market apron, and wall-side trade crates and salt barrels.
 * - Heavy dressed bluestone ground floor with alternating corner quoins, stepped pilasters,
 *   and deeply recessed cross-mullion shopfront display windows (`glassPanes`).
 * - Jetty-corbelled half-timbered upper story with dark oak framing, diagonal braces,
 *   casement windows with shutters, and intersecting steep slate gable roofs with dormer
 *   and hollow-flue stone chimney.
 * - Red-and-white striped storefront awnings (`clothParts`) on forged-iron brackets and a
 *   corner-mounted forged-iron balance-scale hanging signboard.
 * - True 2-story walkable interior: ground sales hall with shop counter, wall shelves, and
 *   corner display alcove; east timber staircase; and second-floor merchant quarters and
 *   wing storeroom.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_bridgehead_stone_general_shop';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 212; // 13.25m
const DIM_Y = 166; // 10.375m
const DIM_Z = 153; // 9.5625m

export const facadePlan = Object.freeze({
  a: 18,
  b: 194,
  c: 16,
  d: 128,
  grade: 10,
  plate: 108,
});

// L-wing inner corner coordinates (left/west wing projects forward to z = 128)
const WING_X1 = 106;
const MAIN_Z1 = 96;

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 62; // 3.875m (slab y = 60..62, clear 1F height y = 11..59 = 3.0625m)
const PLATE_Y = facadePlan.plate; // 108 -> 6.75m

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
      id: 'ground_shop_sales_hall',
      name: '一楼青石百货营业正厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 188, y0: 11, y1: 59, z0: 22, z1: 90 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_corner_display_alcove',
      name: '一楼转角橱窗展陈翼厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 100, y0: 11, y1: 59, z0: 91, z1: 122 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_merchant_quarters',
      name: '二楼掌柜账房与起居厅',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 188, y0: 63, y1: 107, z0: 22, z1: 90 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_wing_storeroom',
      name: '二楼西翼干货储备仓',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 100, y0: 63, y1: 107, z0: 91, z1: 122 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 164, x1: 186, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 30, z1: 84 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_corner_shop_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(44 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 118, x1: 145, y0: 11, y1: 54, z0: 90, z1: 102 }),
    }),
    Object.freeze({
      id: 'rear_alley_loading_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 146, x1: 169, y0: 11, y1: 52, z0: 12, z1: 22 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_shop_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 44, x1: 62, y0: 11, y1: 36, z0: 16, z1: 30 }),
      boundsVoxels: Object.freeze({ x0: 50, x1: 56, y0: 16, y1: 162, z0: 14, z1: 20 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '桥头青石临街百货铺',
  nameZh: '桥头青石临街百货铺',
  nameEn: 'Bridgehead Stone General Shop',
  lore: '坐落于晨星王都石拱桥头的L翼转角青石半木百货商铺，外立面砌筑交错隅石与内凹十字棂玻璃橱窗，檐下张设红白条纹遮阳布棚与锻铁天平悬招，门侧紧贴墙根摆放杂货木箱与盐桶。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  premisesCategory: 'street_general_shop',
  polityId: 'kingdom_morningstar',
  stories: 2,
  footprintW: 13.25,
  footprintD: 9.5625,
  wallHeightM: 10.375,
  roofStyle: 'intersecting_gable',
  massingTopology: 'L_wing',
  wingSide: 'left',
  signatureFeature: 'forged_iron_balance_scale_sign_and_striped_awning',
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Coarse-quantized painter keeps rich architectural tonal variation while allowing greedy meshing
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addWallLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, bronze, 'forged_metal');
}

// Recessed cross-mullion shopfront display window (1F bluestone)
function addShopfrontDisplayWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Recessed warm interior display glow at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');

  // Heavy dark-oak cross-mullion shopfront grid at d = -3..-2
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0, vBase, -3, u0 + 1, v1, -1, P.timberDarkFlat);
  stamp(u1 - 1, vBase, -3, u1, v1, -1, P.timberDarkFlat);
  stamp(u0, vBase, -3, u1, vBase + 1, -1, P.timberDarkFlat);
  stamp(u0, v1 - 1, -3, u1, v1, -1, P.timberDarkFlat);
  // Central vertical and horizontal cross-mullions
  stamp(uCenter - 1, vBase, -3, uCenter + 1, v1, -1, P.timberDarkFlat);
  stamp(u0, vMid - 1, -3, u1, vMid + 1, -1, P.timberDarkFlat);
  // Secondary mullion bars for wide display bays
  if (halfW >= 12) {
    const q = Math.round(halfW * 0.5);
    stamp(uCenter - q, vBase, -3, uCenter - q, v1, -2, P.timberDarkFlat);
    stamp(uCenter + q, vBase, -3, uCenter + q, v1, -2, P.timberDarkFlat);
  }

  // Carved bluestone jambs, projecting stone display sill & corbels
  stamp(u0 - 3, vBase, -2, u0 - 1, v1, 2, P.quoinLight);
  stamp(u1 + 1, vBase, -2, u1 + 3, v1, 2, P.quoinLight);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.quoinLight);
  stamp(u0 - 3, vBase - 5, 1, u0 - 1, vBase - 3, 2, P.bluestoneDarkFlat);
  stamp(u1 + 1, vBase - 5, 1, u1 + 3, vBase - 3, 2, P.bluestoneDarkFlat);
  stamp(uCenter - 1, vBase - 5, 1, uCenter + 1, vBase - 3, 2, P.bluestoneDarkFlat);

  // Molded timber & stone lintel hood
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 3, P.timberDarkFlat);
  stamp(u0 - 3, v1 + 3, 1, u1 + 3, v1 + 4, 2, P.quoinLight);
  stamp(uCenter - 2, v1 + 1, 2, uCenter + 2, v1 + 4, 4, P.quoinAccent);

  // Subtle decorative display goods silhouettes on the recessed outer sill shelf
  stamp(u0 + 3, vBase + 1, -3, u0 + 6, vBase + 4, -2, P.goodsCrimson);
  stamp(u1 - 6, vBase + 1, -3, u1 - 3, vBase + 5, -2, P.goodsCobalt);

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.5,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe6b0,
  });
}

// 2F half-timber casement window with cross-mullions, shutters & flower box
function addUpperCasementWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Warm backlit casement glass at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');

  // Cross-mullions at d = -3..-2
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, -3, uCenter, v1, -2, P.timberDarkFlat);
  stamp(u0, vMid, -3, u1, vMid, -2, P.timberDarkFlat);

  // Projecting oak window surround & sill
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.timberDarkFlat);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.timberDarkFlat);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.timberDarkFlat);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.timberLightFlat);

  // Timber flower box with foliage & crimson/gold blossoms
  stamp(u0 - 2, vBase - 5, 1, u1 + 2, vBase - 2, 4, P.terracottaFlat);
  stamp(u0 - 1, vBase - 1, 2, u1 + 1, vBase + 1, 4, P.foliageA);
  stamp(uCenter - 2, vBase, 3, uCenter - 1, vBase + 1, 4, P.awningRed);
  stamp(uCenter + 1, vBase, 3, uCenter + 2, vBase + 1, 4, P.brass);

  // Flanking louvered timber shutters with iron hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterGreen);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterGreen);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterGreen);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterGreen);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterGreen);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, 'forged_metal');
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe09c,
  });
}

// Heavy alternating bluestone corner quoins
function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 8 : 5;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, longCourse ? 3 : 2, longCourse ? P.quoinLight : P.quoinMid);
  }
}

// Projecting half-timber grid & diagonal bracing on 2F (y = 63..105)
function addHalfTimberBand(stamp, u0, u1, y0, y1, studStep, P) {
  const yMid = Math.round((y0 + y1) * 0.5);
  // Horizontal sill, mid-rail, and wall-plate beams projecting d = 2
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.timberDarkFlat);
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 2, P.timberDarkFlat);
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.timberDarkFlat);

  // Vertical timber studs
  const studs = [];
  for (let u = u0 + 2; u <= u1 - 2; u += studStep) {
    studs.push(u);
    stamp(u - 1, y0, 1, u + 1, y1, 2, P.timberDarkFlat);
  }
  if (studs[studs.length - 1] < u1 - 5) {
    stamp(u1 - 2, y0, 1, u1, y1, 2, P.timberDarkFlat);
  }

  // Diagonal knee braces in lower half-timber zone (y0..yMid) for authentic medieval relief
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
      stamp(Math.max(u0, su - 1), sv, 1, Math.min(u1, su + 1), Math.min(yMid, sv + 1), 2, P.timberDarkFlat);
    }
  }
}

// Jetty bressummer cornice with carved oak corbels between 1F bluestone and 2F half-timber
function addJettyCornice(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.quoinLight);
  stamp(u0, y + 2, 1, u1, y + 4, 3, P.timberDarkFlat);
  stamp(u0, y + 5, 1, u1, y + 5, 2, P.timberLightFlat);
  for (let u = u0 + 3; u <= u1 - 3; u += 7) {
    stamp(u - 1, y - 3, 1, u + 1, y + 1, 3, P.timberDarkFlat);
    stamp(u, y - 4, 1, u, y - 2, 2, P.timberLightFlat);
  }
}

// Blind bluestone relieving arch with bronze trade medallion for solid 1F bays
function addBlindStoneArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.quoinLight);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.quoinLight);
  stamp(u0 - 3, vBase - 2, 1, u1 + 3, vBase - 1, 3, P.quoinLight);
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 2, P.bluestoneDarkFlat);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.quoinAccent);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.brass, 'forged_metal');
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.quoinLight,
      joint: P.mortarJoint,
      key: P.quoinAccent,
    });
  }
}

// Wall-side wooden trade crate (grounded at baseY)
function addTradeCrate(g, x0, baseY, z0, w, h, d, P) {
  clampBox(g, x0, baseY, z0, x0 + w, baseY + h, z0 + d, P.crateWood);
  // Corner framing battens
  clampBox(g, x0, baseY, z0, x0 + w, baseY + 1, z0 + d, P.timberDarkFlat);
  clampBox(g, x0, baseY + h - 1, z0, x0 + w, baseY + h, z0 + d, P.timberDarkFlat);
  clampBox(g, x0, baseY, z0, x0 + 1, baseY + h, z0 + 1, P.timberDarkFlat);
  clampBox(g, x0 + w - 1, baseY, z0, x0 + w, baseY + h, z0 + 1, P.timberDarkFlat);
  clampBox(g, x0, baseY, z0 + d - 1, x0 + 1, baseY + h, z0 + d, P.timberDarkFlat);
  clampBox(g, x0 + w - 1, baseY, z0 + d - 1, x0 + w, baseY + h, z0 + d, P.timberDarkFlat);
}

// Wall-side oak salt barrel with forged-iron hoops (grounded at baseY)
function addSaltBarrel(g, cx, baseY, cz, r, h, P) {
  clampBox(g, cx - r, baseY, cz - r, cx + r, baseY + h, cz + r, P.barrelWood);
  // Trim outer vertical corners slightly for cylindrical barrel feel
  for (const dx of [-r, r]) {
    for (const dz of [-r, r]) {
      g.clearBox(cx + dx, baseY, cz + dz, cx + dx, baseY + h, cz + dz);
    }
  }
  // Iron barrel hoops
  clampBox(g, cx - r, baseY + 2, cz - r + 1, cx + r, baseY + 3, cz + r - 1, P.iron, 'forged_metal');
  clampBox(g, cx - r + 1, baseY + 2, cz - r, cx + r - 1, baseY + 3, cz + r, P.iron, 'forged_metal');
  clampBox(g, cx - r, baseY + h - 3, cz - r + 1, cx + r, baseY + h - 2, cz + r - 1, P.iron, 'forged_metal');
  clampBox(g, cx - r + 1, baseY + h - 3, cz - r, cx + r - 1, baseY + h - 2, cz + r, P.iron, 'forged_metal');
  // White salt mound peeking at top of open barrel
  clampBox(g, cx - r + 2, baseY + h, cz - r + 2, cx + r - 2, baseY + h + 1, cz + r - 2, P.awningWhite);
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x454d56, 4),
    plinthStone: coarsePaint('ashlar', 0x5c6672, 4),
    cobbleApron: coarsePaint('ashlar', 0x7a818a, 4),
    bluestoneWall: coarsePaint('ashlar', 0x677585, 4),
    bluestoneDarkFlat: 0x4d5866,
    quoinLight: 0x9aa5b1,
    quoinMid: 0x828e9c,
    quoinAccent: 0xb7c0c8,
    mortarJoint: 0x414a54,
    plasterWarm: coarsePaint('plaster', 0xede4d0, 5),
    plasterBright: 0xf4eee0,
    timberDark: coarsePaint('timber', 0x463020, 4),
    timberDarkFlat: 0x463020,
    timberLight: coarsePaint('timber', 0x7b5535, 4),
    timberLightFlat: 0x7b5535,
    timberPlank: coarsePaint('timber', 0x966c44, 4),
    crateWood: coarsePaint('timber', 0xb08451, 4),
    barrelWood: 0x6b472b,
    slateRoof: coarsePaint('tile', 0x3f4a59, 4),
    slateRoofAlt: coarsePaint('tile', 0x515f71, 4),
    slateRidge: 0x2c3440,
    shutterGreen: 0x2d5e49,
    shutterDark: 0x1e4031,
    awningRed: 0xb8292f,
    awningWhite: 0xf5efe2,
    terracottaFlat: 0xb8593c,
    iron: 0x2d333b,
    ironHighlight: 0x4b5460,
    brass: 0xcfa044,
    brassBright: 0xe3ba5a,
    windowGlow: 0xffda86,
    lanternGlow: 0xffe6a3,
    hearthGlow: 0xff6e2c,
    foliageA: 0x3b7039,
    foliageB: 0x5e944e,
    goodsCrimson: 0xa63434,
    goodsCobalt: 0x345c8a,
    goodsOchre: 0xd49c3d,
    goodsEmerald: 0x397856,
    parchment: 0xe8d9b5,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED BLUESTONE BRIDGEHEAD PLINTH & COBBLE MARKET APRON (y = 0..10)
  // =========================================================================
  // Full bridgehead foundation pad grounding the entire footprint (x = 0..211, z = 0..152)
  clampBox(g, 0, 0, 0, 211, 2, 152, P.plinthDark);
  // Raised cobble sidewalk / market apron around perimeter
  clampBox(g, 4, 2, 6, 207, 5, 146, P.cobbleApron);
  // Solid bluestone plinth directly beneath the L-wing footprint (y = 0..10)
  clampBox(g, a - 4, 0, c - 4, b + 4, grade, MAIN_Z1 + 4, P.plinthStone);
  clampBox(g, a - 4, 0, MAIN_Z1, WING_X1 + 4, grade, d + 4, P.plinthStone);
  // Front-right corner market terrace & bridgehead stone steps (x = 107..196, z = 97..146)
  clampBox(g, WING_X1 + 1, 0, MAIN_Z1 + 1, b + 2, grade, 128, P.cobbleApron);
  clampBox(g, WING_X1 + 4, 0, 129, b - 2, 7, 136, P.plinthStone);
  clampBox(g, WING_X1 + 6, 0, 137, b - 4, 4, 144, P.cobbleApron);
  // West L-wing streetfront stone steps (x = 34..92, z = 129..146)
  clampBox(g, 34, 0, 129, 92, 7, 135, P.plinthStone);
  clampBox(g, 36, 0, 136, 90, 4, 142, P.cobbleApron);

  // Corner bridgehead stone bollards flanking the market steps
  for (const [bx, bz] of [[10, 144], [102, 144], [198, 144], [10, 12], [200, 12]]) {
    clampBox(g, bx - 2, 2, bz - 2, bx + 2, 11, bz + 2, P.quoinMid);
    clampBox(g, bx - 1, 12, bz - 1, bx + 1, 13, bz + 1, P.quoinLight);
  }

  // Carved blind cellar vent arches in the plinth skirt
  for (const ax of [42, 82, 132, 172]) {
    g.clearBox(ax - 5, 2, c - 4, ax + 5, 7, c);
    clampBox(g, ax - 6, 7, c - 4, ax + 6, 8, c, P.quoinLight);
    clampBox(g, ax, 2, c - 3, ax, 7, c - 3, P.iron, 'forged_metal');
  }
  for (const az of [38, 72, 108]) {
    g.clearBox(a - 4, 2, az - 5, a, 7, az + 5);
    clampBox(g, a - 4, 7, az - 6, a, 8, az + 6, P.quoinLight);
    clampBox(g, a - 3, 2, az, a - 3, 7, az, P.iron, 'forged_metal');
  }

  // =========================================================================
  // 2. L-WING TWO-STORY SHELL: 1F BLUESTONE + 2F HALF-TIMBER PLASTER
  // =========================================================================
  // 1F Bluestone exterior shell (y = 10..61)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, MAIN_Z1, P.bluestoneWall);
  clampBox(g, a, grade, MAIN_Z1, WING_X1, FLOOR2_Y - 1, d, P.bluestoneWall);
  // 2F Warm plaster exterior shell (y = 62..108)
  clampBox(g, a, FLOOR2_Y, c, b, plate, MAIN_Z1, P.plasterWarm);
  clampBox(g, a, FLOOR2_Y, MAIN_Z1, WING_X1, plate, d, P.plasterWarm);

  // Carve walkable 1F interior (wall thickness = 6 voxels)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, MAIN_Z1 - 6);
  g.clearBox(a + 6, grade + 1, MAIN_Z1 - 6, WING_X1 - 6, FLOOR2_Y - 3, d - 6);
  // Carve walkable 2F interior
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, MAIN_Z1 - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, MAIN_Z1 - 6, WING_X1 - 6, plate - 1, d - 6);

  // 1F Floor finish: bluestone & warm timber shop checker
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      if (x > WING_X1 - 6 && z > MAIN_Z1 - 6) continue;
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      const xMax = z > MAIN_Z1 - 6 ? WING_X1 - 6 : b - 6;
      const zMax = x > WING_X1 - 6 ? MAIN_Z1 - 6 : d - 6;
      clampBox(g, x, grade, z, Math.min(xMax, x + 7), grade, Math.min(zMax, z + 7), alt ? P.cobbleApron : P.timberPlank);
    }
  }

  // 2F Structural oak floor slab (y = 60..62) & exposed interior ceiling beams
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, MAIN_Z1 - 6, P.timberPlank);
  clampBox(g, a + 6, FLOOR2_Y - 2, MAIN_Z1 - 6, WING_X1 - 6, FLOOR2_Y, d - 6, P.timberPlank);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    const zEnd = bx <= WING_X1 - 6 ? d - 6 : MAIN_Z1 - 6;
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, zEnd, P.timberDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, zEnd, P.timberDarkFlat);
  }
  // Interior 1F oak structural posts supporting the L-wing intersection
  for (const [px, pz] of [[96, 86], [96, 54], [142, 54]]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 3, pz + 2, P.quoinMid);
    clampBox(g, px - 1, grade + 4, pz - 1, px + 1, FLOOR2_Y - 3, pz + 1, P.timberDarkFlat);
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF ON L-WING FACADES
  // =========================================================================
  const fFrontWing = wallFrame(g, 'front', d);
  const fFrontMain = wallFrame(g, 'front', MAIN_Z1);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRightMain = wallFrame(g, 'right', b);
  const fRightWing = wallFrame(g, 'right', WING_X1);

  // Continuous plinth dado bands, jetty corbel cornices, eave cornices, corner quoins, and 2F half-timbering
  const segments = [
    [fFrontWing, a, WING_X1],
    [fFrontMain, WING_X1, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRightMain, c, MAIN_Z1],
    [fRightWing, MAIN_Z1, d],
  ];

  for (const [stamp, u0, u1] of segments) {
    // Ground plinth coping & lower dado stone course (y = 10..18)
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthStone);
    stamp(u0, grade + 4, 1, u1, grade + 5, 3, P.quoinLight);
    // Mid-1F rusticated bluestone string band (y = 33..34)
    stamp(u0, 33, 1, u1, 34, 2, P.quoinMid);
    // Heavy carved oak jetty bressummer cornice between 1F and 2F (y = 58..63)
    addJettyCornice(stamp, u0, u1, 58, P);
    // 2F half-timber studs, horizontal rails & diagonal bracing (y = 64..103)
    addHalfTimberBand(stamp, u0, u1, 64, 103, 12, P);
    // Corbelled upper eave cornice (y = 103..107)
    addJettyCornice(stamp, u0, u1, 103, P);
    // Heavy alternating bluestone corner quoins on 1F (y = 16..56)
    addCornerQuoins(stamp, u0, 1, grade + 6, 56, P);
    addCornerQuoins(stamp, u1, -1, grade + 6, 56, P);
  }

  // --- FRONT (SOUTH) WEST L-WING (z = 128, x = 18..106) ---
  for (const px of [28, 96]) {
    steppedPier(fFrontWing, { center: px, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.bluestoneDarkFlat });
  }
  // Wide recessed cross-mullion shopfront display window (x = 46..78, y = 20..48)
  addShopfrontDisplayWindow(g, fFrontWing, 'front', d, 62, 20, 16, 28, P, glassSpecs);
  // 2F casement windows on west L-wing front
  addUpperCasementWindow(g, fFrontWing, 'front', d, 44, 72, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fFrontWing, 'front', d, 80, 72, 7, 22, P, glassSpecs);

  // --- FRONT (SOUTH) MAIN HALL (z = 96, x = 106..194) ---
  for (const px of [112, 150, 186]) {
    steppedPier(fFrontMain, { center: px, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.bluestoneDarkFlat });
  }
  // Main corner shop entrance portal (clear x = 118..145, y = 11..54)
  g.clearBox(118, grade + 1, MAIN_Z1 - 6, 145, 54, MAIN_Z1 + 5);
  archRing(fFrontMain, {
    center: 132,
    spring: 40,
    radius: 14,
    thickness: 3,
    depth: 5,
    stone: P.quoinLight,
    joint: P.mortarJoint,
    key: P.quoinAccent,
  });
  fFrontMain(115, grade + 1, -2, 117, 54, 3, P.quoinLight);
  fFrontMain(146, grade + 1, -2, 148, 54, 3, P.quoinLight);
  // Recessed oak double door jambs & open door leaves tucked inside
  clampBox(g, 118, grade + 1, MAIN_Z1 - 5, 119, 44, MAIN_Z1 - 1, P.timberDarkFlat);
  clampBox(g, 144, grade + 1, MAIN_Z1 - 5, 145, 44, MAIN_Z1 - 1, P.timberDarkFlat);
  // Flanking brass entrance lanterns
  addWallLantern(g, 114, 52, MAIN_Z1 + 5, P.brass, P.iron, P.lanternGlow);
  addWallLantern(g, 149, 52, MAIN_Z1 + 5, P.brass, P.iron, P.lanternGlow);
  // Front-right shopfront display window (x = 158..180, y = 20..48)
  addShopfrontDisplayWindow(g, fFrontMain, 'front', MAIN_Z1, 169, 20, 10, 28, P, glassSpecs);
  // 2F casement windows on front main hall
  addUpperCasementWindow(g, fFrontMain, 'front', MAIN_Z1, 132, 72, 8, 22, P, glassSpecs);
  addUpperCasementWindow(g, fFrontMain, 'front', MAIN_Z1, 169, 72, 8, 22, P, glassSpecs);

  // --- RIGHT (EAST) INNER WING WALL (x = 106, z = 96..128) ---
  // Corner display window facing the market terrace
  addShopfrontDisplayWindow(g, fRightWing, 'right', WING_X1, 112, 20, 8, 28, P, glassSpecs);
  addUpperCasementWindow(g, fRightWing, 'right', WING_X1, 112, 72, 6, 22, P, glassSpecs);

  // --- RIGHT (EAST) MAIN WALL (x = 194, z = 16..96) ---
  for (const pz of [26, 56, 86]) {
    steppedPier(fRightMain, { center: pz, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.bluestoneDarkFlat });
  }
  addShopfrontDisplayWindow(g, fRightMain, 'right', b, 41, 20, 8, 26, P, glassSpecs);
  addBlindStoneArch(fRightMain, 71, 20, 7, 26, P);
  addUpperCasementWindow(g, fRightMain, 'right', b, 41, 72, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRightMain, 'right', b, 71, 72, 7, 22, P, glassSpecs);

  // --- LEFT (WEST) BRIDGEHEAD STREET WALL (x = 18, z = 16..128) ---
  for (const pz of [26, 58, 90, 120]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.bluestoneDarkFlat });
  }
  addShopfrontDisplayWindow(g, fLeft, 'left', a, 42, 20, 9, 26, P, glassSpecs);
  addShopfrontDisplayWindow(g, fLeft, 'left', a, 74, 20, 9, 26, P, glassSpecs);
  addShopfrontDisplayWindow(g, fLeft, 'left', a, 106, 20, 9, 26, P, glassSpecs);
  addUpperCasementWindow(g, fLeft, 'left', a, 42, 72, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fLeft, 'left', a, 74, 72, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fLeft, 'left', a, 106, 72, 7, 22, P, glassSpecs);

  // --- REAR (NORTH) ALLEY WALL (z = 16, x = 18..194) ---
  for (const px of [28, 74, 128, 184]) {
    steppedPier(fRear, { center: px, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.bluestoneDarkFlat });
  }
  // Rear delivery/loading door (clear x = 146..169, y = 11..52)
  g.clearBox(146, grade + 1, c - 4, 169, 52, c + 6);
  archRing(fRear, {
    center: 158,
    spring: 40,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.quoinLight,
    joint: P.mortarJoint,
    key: P.quoinAccent,
  });
  addShopfrontDisplayWindow(g, fRear, 'rear', c, 101, 20, 10, 26, P, glassSpecs);
  addBlindStoneArch(fRear, 36, 20, 5, 24, P);
  addUpperCasementWindow(g, fRear, 'rear', c, 101, 72, 8, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRear, 'rear', c, 158, 72, 8, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRear, 'rear', c, 36, 72, 6, 22, P, glassSpecs);

  // =========================================================================
  // 4. FORGED IRON BALANCE-SCALE HANGING SIGNBOARD (CORNER SIGNATURE)
  // =========================================================================
  // Mounted prominently at the L-wing front-east corner (x = 106, z = 128, y = 58..88)
  // Wall anchor plate & vertical iron spine bolted into the corner quoins
  clampBox(g, WING_X1 + 1, 60, d - 2, WING_X1 + 2, 84, d + 2, P.iron, 'forged_metal');
  // Horizontal projecting forged-iron bracket arm extending east into the corner plaza (x = 107..136)
  clampBox(g, WING_X1 + 2, 82, d - 1, WING_X1 + 30, 84, d + 1, P.iron, 'forged_metal');
  // Forged-iron diagonal scroll brace supporting the arm from below
  for (let s = 0; s <= 18; s += 1) {
    const sx = WING_X1 + 2 + s;
    const sy = 64 + s;
    clampBox(g, sx, sy, d, sx + 1, sy + 1, d, P.iron, 'forged_metal');
  }
  // Ornate scrolled spear tip at outer end of bracket
  clampBox(g, WING_X1 + 31, 82, d, WING_X1 + 34, 83, d, P.brass, 'forged_metal');
  clampBox(g, WING_X1 + 28, 85, d, WING_X1 + 30, 87, d, P.iron, 'forged_metal');
  // Twin iron suspension rings & chains hanging down to the signboard frame
  for (const cx of [WING_X1 + 10, WING_X1 + 24]) {
    clampBox(g, cx, 77, d, cx, 81, d, P.iron, 'forged_metal');
  }
  // Carved oak & forged-iron signboard frame (x = 113..133, y = 60..76, z = d-1..d+1)
  clampBox(g, WING_X1 + 7, 60, d - 1, WING_X1 + 27, 76, d + 1, P.iron, 'forged_metal');
  clampBox(g, WING_X1 + 9, 62, d, WING_X1 + 25, 74, d, P.timberDarkFlat);
  // Sculpted 3D Brass Balance-Scale Emblem proud on both front and back faces of the signboard
  const scx = WING_X1 + 17;
  // Scale base & central pillar
  clampBox(g, scx - 3, 63, d - 2, scx + 3, 64, d + 2, P.brass, 'forged_metal');
  clampBox(g, scx, 64, d - 2, scx, 73, d + 2, P.brass, 'forged_metal');
  // Balance crossbar beam
  clampBox(g, scx - 6, 72, d - 2, scx + 6, 72, d + 2, P.brassBright, 'forged_metal');
  // Twin hanging pan chains & weighing pans
  for (const dir of [-1, 1]) {
    const px = scx + dir * 5;
    clampBox(g, px, 68, d - 2, px, 71, d + 2, P.ironHighlight, 'forged_metal');
    clampBox(g, px - 2, 66, d - 2, px + 2, 67, d + 2, P.brassBright, 'forged_metal');
  }
  // Corner hanging lantern under the signboard bracket
  addWallLantern(g, WING_X1 + 4, 62, d + 4, P.brass, P.iron, P.lanternGlow);

  // =========================================================================
  // 5. AWNING STRUCTURAL BRACKETS & WALL-SIDE TRADE CRATES / SALT BARRELS
  // =========================================================================
  // Forged-iron awning frame bars over front L-wing display window (z = 128..142, y = 51..57)
  for (const ax of [36, 62, 88]) {
    clampBox(g, ax, 54, d + 1, ax, 56, d + 13, P.iron, 'forged_metal');
    clampBox(g, ax, 49, d + 1, ax, 53, d + 2, P.iron, 'forged_metal');
  }
  clampBox(g, 35, 55, d + 1, 89, 56, d + 2, P.timberDarkFlat);
  clampBox(g, 35, 51, d + 13, 89, 52, d + 14, P.iron, 'forged_metal');

  // Forged-iron awning frame bars over front-right main display window (z = 96..109, y = 51..57)
  for (const ax of [154, 169, 184]) {
    clampBox(g, ax, 54, MAIN_Z1 + 1, ax, 56, MAIN_Z1 + 12, P.iron, 'forged_metal');
  }
  clampBox(g, 153, 55, MAIN_Z1 + 1, 185, 56, MAIN_Z1 + 2, P.timberDarkFlat);

  // Wall-side merchant crates & salt barrels grounded on the plinth apron
  addTradeCrate(g, 22, grade + 1, d + 1, 10, 9, 9, P);
  addTradeCrate(g, 24, grade + 10, d + 2, 7, 7, 7, P);
  addSaltBarrel(g, 97, grade + 1, d + 5, 4, 10, P);
  addTradeCrate(g, 154, grade + 1, MAIN_Z1 + 1, 11, 9, 9, P);
  addSaltBarrel(g, 173, grade + 1, MAIN_Z1 + 5, 4, 10, P);
  addSaltBarrel(g, 183, grade + 1, MAIN_Z1 + 5, 4, 10, P);
  addTradeCrate(g, 182, grade + 1, MAIN_Z1 + 13, 9, 8, 9, P);
  // Street-side goods bench along inner L-wing corner wall
  clampBox(g, WING_X1 + 1, grade + 1, 102, WING_X1 + 8, grade + 6, 122, P.timberLightFlat);
  clampBox(g, WING_X1 + 2, grade + 7, 104, WING_X1 + 6, grade + 10, 109, P.goodsCrimson);
  clampBox(g, WING_X1 + 2, grade + 7, 111, WING_X1 + 6, grade + 10, 115, P.goodsOchre);
  clampBox(g, WING_X1 + 2, grade + 7, 117, WING_X1 + 6, grade + 10, 121, P.goodsEmerald);

  // =========================================================================
  // 6. WALKABLE INTERIOR: SHOP COUNTER, SHELVES, HEARTH, STAIRS & 2F ROOMS
  // =========================================================================
  // 1F L-shaped oak general shop counter (x = 34..92, z = 44..52 & return x = 86..92, z = 52..74)
  clampBox(g, 34, grade + 1, 44, 92, grade + 12, 51, P.timberDarkFlat);
  clampBox(g, 33, grade + 13, 43, 93, grade + 14, 52, P.timberPlank);
  clampBox(g, 85, grade + 1, 51, 92, grade + 12, 74, P.timberDarkFlat);
  clampBox(g, 84, grade + 13, 51, 93, grade + 14, 75, P.timberPlank);
  // Brass counter balance scale & open parchment ledger on shop counter
  clampBox(g, 58, grade + 15, 46, 62, grade + 15, 49, P.brass, 'forged_metal');
  clampBox(g, 60, grade + 16, 47, 60, grade + 20, 47, P.brass, 'forged_metal');
  clampBox(g, 56, grade + 20, 47, 64, grade + 20, 47, P.brassBright, 'forged_metal');
  clampBox(g, 70, grade + 15, 45, 78, grade + 15, 50, P.parchment);

  // 1F Wall-mounted stocked merchandise shelves along north wall (x = 70..136, z = 22..29)
  clampBox(g, 70, grade + 1, 22, 136, grade + 36, 28, P.timberDarkFlat);
  for (const sy of [grade + 9, grade + 18, grade + 27]) {
    g.clearBox(72, sy - 6, 24, 134, sy - 1, 29);
    // Stocked trade goods: cloth bolts, spice jars, pottery
    clampBox(g, 74, sy - 6, 24, 84, sy - 3, 27, P.goodsCrimson);
    clampBox(g, 88, sy - 6, 24, 98, sy - 2, 27, P.goodsCobalt);
    clampBox(g, 102, sy - 6, 24, 114, sy - 3, 27, P.goodsOchre);
    clampBox(g, 118, sy - 6, 24, 132, sy - 2, 27, P.goodsEmerald);
  }
  // 1F Corner display showroom table inside west L-wing (x = 46..78, z = 100..112)
  clampBox(g, 46, grade + 1, 100, 78, grade + 9, 112, P.timberLightFlat);
  g.clearBox(49, grade + 1, 103, 75, grade + 7, 109);
  clampBox(g, 50, grade + 10, 102, 58, grade + 13, 108, P.goodsCrimson);
  clampBox(g, 62, grade + 10, 103, 74, grade + 12, 110, P.parchment);

  // Interior timber staircase along east wall (x = 166..186, z = 30..84, y = 10..62)
  g.clearBox(164, FLOOR2_Y - 2, 28, 187, FLOOR2_Y + 1, 82);
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - s * 2;
    clampBox(g, 166, FLOOR1_Y + 1, sz - 1, 186, sy, sz, P.timberPlank);
    // Open west-side oak handrail & balusters
    clampBox(g, 165, sy + 1, sz, 166, sy + 10, sz, P.timberDarkFlat);
    clampBox(g, 165, sy + 10, sz - 1, 166, sy + 11, sz + 1, P.timberLightFlat);
  }
  // 2F stairwell balustrade
  clampBox(g, 163, FLOOR2_Y + 1, 28, 164, FLOOR2_Y + 12, 82, P.timberDarkFlat);
  for (let z = 32; z <= 78; z += 6) {
    g.clearBox(163, FLOOR2_Y + 3, z, 164, FLOOR2_Y + 10, z + 3);
  }

  // North stone hearth & chimney breast with TRUE HOLLOW FLUE (x = 50..56, z = 14..20, y = 16..162)
  clampBox(g, 44, grade + 1, 12, 62, 36, 28, P.plinthStone);
  g.clearBox(48, grade + 2, 20, 58, 28, 30);
  clampBox(g, 49, grade + 2, 21, 57, grade + 4, 25, P.hearthGlow, 'emissive_glass');
  clampBox(g, 42, 31, 19, 64, 34, 30, P.quoinLight);
  clampBox(g, 46, 36, 11, 60, 158, 23, P.plinthStone);
  clampBox(g, 44, 157, 9, 62, 160, 25, P.quoinLight);
  clampBox(g, 45, 161, 10, 61, 162, 24, P.slateRidge);
  g.clearBox(50, 16, 14, 56, 164, 20);

  // 2F Merchant accounting desk, ledger & upper storeroom crates
  clampBox(g, 112, FLOOR2_Y + 1, 46, 140, FLOOR2_Y + 9, 62, P.timberDarkFlat);
  g.clearBox(115, FLOOR2_Y + 1, 49, 137, FLOOR2_Y + 7, 59);
  clampBox(g, 118, FLOOR2_Y + 10, 50, 132, FLOOR2_Y + 10, 58, P.parchment);
  addTradeCrate(g, 30, FLOOR2_Y + 1, 96, 12, 10, 10, P);
  addTradeCrate(g, 44, FLOOR2_Y + 1, 98, 10, 9, 10, P);
  addTradeCrate(g, 32, FLOOR2_Y + 11, 97, 9, 8, 9, P);

  // =========================================================================
  // 7. INTERSECTING STEEP SLATE L-WING GABLE ROOFS, DORMER & WEATHERVANE
  // =========================================================================
  const over = 7;
  // Exposed oak rafter tails under eaves
  for (let x = a - over + 4; x <= b + over - 4; x += 6) {
    clampBox(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c, P.timberDarkFlat);
    const zSouth = x <= WING_X1 ? d : MAIN_Z1;
    clampBox(g, x, plate - 2, zSouth, x + 1, plate - 1, zSouth + over - 1, P.timberDarkFlat);
  }
  for (let z = c - over + 4; z <= d + over - 4; z += 6) {
    clampBox(g, a - over + 1, plate - 2, z, a, plate - 1, z + 1, P.timberDarkFlat);
    const xEast = z <= MAIN_Z1 ? b : WING_X1;
    clampBox(g, xEast, plate - 2, z, xEast + over - 1, plate - 1, z + 1, P.timberDarkFlat);
  }

  // Main East-West pitched gable roof (x = a-over..b+over, z = c-over..MAIN_Z1+over)
  const mainCz = (c + MAIN_Z1) * 0.5; // 56
  const mainHalfZ = (MAIN_Z1 - c) * 0.5 + over; // 47
  const mainRise = 44; // peaks at y = 108 + 44 = 152
  for (let z = c - over; z <= MAIN_Z1 + over; z += 1) {
    const v = Math.abs(z - mainCz) / mainHalfZ;
    const h = plate + Math.round(mainRise * Math.max(0, 1 - v));
    const rib = Math.floor(Math.abs(z - mainCz) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.slateRoof : P.slateRoofAlt;
    // Fill gable end walls cleanly at x = a..a+5 and x = b-5..b
    if (z >= c && z <= MAIN_Z1) {
      clampBox(g, a, plate, z, a + 5, Math.max(plate, h - 2), z, P.plasterWarm);
      clampBox(g, b - 5, plate, z, b, Math.max(plate, h - 2), z, P.plasterWarm);
      // Half-timber gable king-post & collar beam relief
      if (Math.abs(z - mainCz) <= 1) {
        clampBox(g, a - 2, plate, z, a, Math.max(plate, h - 2), z, P.timberDarkFlat);
        clampBox(g, b, plate, z, b + 2, Math.max(plate, h - 2), z, P.timberDarkFlat);
      }
    }
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h + rib, z, col);
    // Decorative bargeboards at east and west gable verges
    clampBox(g, a - over, Math.max(plate, h - 3), z, a - over + 1, h + 1, z, P.timberDarkFlat);
    clampBox(g, b + over - 1, Math.max(plate, h - 3), z, b + over, h + 1, z, P.timberDarkFlat);
  }
  // Main roof slate ridge crest & brass finials
  clampBox(g, a - over, 152, mainCz - 2, b + over, 154, mainCz + 2, P.slateRidge);
  clampBox(g, a - over + 1, 155, mainCz, b + over - 1, 155, mainCz, P.brass, 'forged_metal');

  // Intersecting North-South pitched gable roof over West L-Wing (x = a-over..WING_X1+over, z = mainCz..d+over)
  const wingCx = (a + WING_X1) * 0.5; // 62
  const wingHalfX = (WING_X1 - a) * 0.5 + over; // 51
  const wingRise = 42; // peaks at y = 150
  for (let x = a - over; x <= WING_X1 + over; x += 1) {
    const u = Math.abs(x - wingCx) / wingHalfX;
    const h = plate + Math.round(wingRise * Math.max(0, 1 - u));
    const rib = Math.floor(Math.abs(x - wingCx) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.slateRoof : P.slateRoofAlt;
    // Fill front street-facing half-timber gable at z = d-5..d
    if (x >= a && x <= WING_X1) {
      clampBox(g, x, plate, d - 5, x, Math.max(plate, h - 2), d, P.plasterWarm);
      if (Math.abs(x - wingCx) <= 1 || Math.abs(x - wingCx) === 16) {
        clampBox(g, x, plate, d, x, Math.max(plate, h - 2), d + 2, P.timberDarkFlat);
      }
    }
    // Sweep roof from main ridge (z = mainCz) forward to front eave (z = d + over)
    clampBox(g, x, Math.max(plate, h - 2), mainCz, x, h + rib, d + over, col);
    // Front bargeboard fascia
    clampBox(g, x, Math.max(plate, h - 3), d + over - 1, x, h + 1, d + over, P.timberDarkFlat);
  }
  // West L-wing roof ridge crest
  clampBox(g, wingCx - 2, 150, mainCz, wingCx + 2, 152, d + over, P.slateRidge);
  // Front gable decorative attic roundel window
  clampBox(g, wingCx - 4, 122, d - 2, wingCx + 4, 130, d + 2, P.timberDarkFlat);
  clampBox(g, wingCx - 2, 124, d - 1, wingCx + 2, 128, d + 1, P.windowGlow, 'emissive_glass');

  // Forged-iron & brass merchant weathervane spire on front L-wing gable peak (reaching y = 165)
  clampBox(g, wingCx, 152, d + 4, wingCx, 165, d + 4, P.iron, 'forged_metal');
  clampBox(g, wingCx - 6, 161, d + 4, wingCx + 6, 162, d + 4, P.brassBright, 'forged_metal');
  clampBox(g, wingCx - 1, 164, d + 3, wingCx + 1, 165, d + 5, P.brass, 'forged_metal');

  // South-facing gabled attic dormer on the east main roof (x = 142..168, z = 72..98)
  clampBox(g, 144, 110, 74, 166, 130, 96, P.plasterWarm);
  clampBox(g, 144, 110, 95, 146, 130, 97, P.timberDarkFlat);
  clampBox(g, 164, 110, 95, 166, 130, 97, P.timberDarkFlat);
  clampBox(g, 148, 114, 94, 162, 126, 95, P.windowGlow, 'emissive_glass');
  clampBox(g, 155, 114, 95, 155, 126, 96, P.timberDarkFlat);
  clampBox(g, 148, 120, 95, 162, 120, 96, P.timberDarkFlat);
  for (let x = 141; x <= 169; x += 1) {
    const du = Math.abs(x - 155) / 14;
    const dh = 128 + Math.round(11 * Math.max(0, 1 - du));
    clampBox(g, x, dh - 2, 72, x, dh, 100, P.slateRoof);
  }
  clampBox(g, 154, 139, 72, 156, 140, 100, P.slateRidge);

  // Re-assert clear portals and hollow chimney flue after roof construction
  g.clearBox(118, grade + 1, MAIN_Z1 - 6, 145, 54, MAIN_Z1 + 5);
  g.clearBox(146, grade + 1, c - 4, 169, 52, c + 6);
  g.clearBox(50, 16, 14, 56, 164, 20);

  // =========================================================================
  // 8. RED-AND-WHITE STRIPED STOREFRONT AWNINGS (`clothParts`)
  // =========================================================================
  // Front West L-wing wide red-and-white striped awning (6 alternating cloth stripes)
  for (let i = 0; i < 6; i += 1) {
    const sx = 39 + i * 9.2;
    clothSpecs.push({
      pos: [sx, 54.5, d + 7.5],
      size: [0.58, 0.96],
      rotation: [0.46, 0, 0],
      tint: i % 2 === 0 ? P.awningRed : P.awningWhite,
      pin: 'top',
      amplitude: 0.035,
    });
  }
  // Front-Right Main Shopfront red-and-white striped awning (4 alternating stripes)
  for (let i = 0; i < 4; i += 1) {
    const sx = 156 + i * 8.6;
    clothSpecs.push({
      pos: [sx, 54.5, MAIN_Z1 + 6.8],
      size: [0.54, 0.88],
      rotation: [0.46, 0, 0],
      tint: i % 2 === 0 ? P.awningRed : P.awningWhite,
      pin: 'top',
      amplitude: 0.035,
    });
  }
  // West Bridgehead Street-side striped awning over corner display window (4 stripes)
  for (let i = 0; i < 4; i += 1) {
    const sz = 94 + i * 8.2;
    clothSpecs.push({
      pos: [a - 6.5, 54.5, sz],
      size: [0.52, 0.86],
      rotation: [0, -Math.PI * 0.5, 0.44],
      tint: i % 2 === 0 ? P.awningRed : P.awningWhite,
      pin: 'top',
      amplitude: 0.035,
    });
  }

  // =========================================================================
  // 9. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.73),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  const handle = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  handle.kineticParts = kineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_bridgehead_shop_entry',
    role: 'enter_general_shop',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0, z: 3.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0.625, z: 1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0, z: 3.7 }) }),
  }),
  Object.freeze({
    id: 'sock_bridgehead_shop_counter',
    role: 'trade_general_goods',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0.625, z: 0.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 1.4, z: -0.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0.625, z: 0.8 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([13.25, 9.5625]),
  heightM: 10.375,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bridgehead_shop_door',
      kind: 'door',
      socket: 'sock_bridgehead_shop_entry',
      at: Object.freeze([1.5, 0.625, 1.5]),
    }),
    Object.freeze({
      id: 'bridgehead_shop_counter',
      kind: 'counter',
      socket: 'sock_bridgehead_shop_counter',
      at: Object.freeze([1.5, 1.4, -0.6]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.25,10.375,9.5625],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[1.5,0.625,1.125],"yaw":0,"sizeM":[1.6,2.3,0.5],"options":["shop_door"]},{"id":"shop_to_quarters_stairs","kind":"stair","at":[2.5,0.625,-1],"yaw":0,"sizeM":[1.6,3.8,4.4],"options":["shop_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.625,-1],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"shop_to_quarters_stairs_alt","kind":"stair","at":[-2.5,0.625,-1],"yaw":0,"sizeM":[1.6,3.8,4.4],"options":["shop_stair_alt"]},{"id":"entry_door_alt","kind":"door","at":[-1.5,0.625,1.125],"yaw":0,"sizeM":[1.6,2.3,0.5],"options":["shop_door_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_shop_sales_hall","floorId":0,"kind":"hall","x":0,"z":-1,"hx":5.125,"hz":2.125,"floorY":0.625,"ceiling":3},{"roomId":"ground_corner_display_alcove","floorId":0,"kind":"alcove","x":-2.75,"z":2.125,"hx":2.375,"hz":1,"floorY":0.625,"ceiling":3},{"roomId":"second_merchant_quarters","floorId":1,"kind":"quarters","x":0,"z":-1,"hx":5.125,"hz":2.125,"floorY":3.875,"ceiling":2.75},{"roomId":"second_wing_storeroom","floorId":1,"kind":"storeroom","x":-2.75,"z":2.125,"hx":2.375,"hz":1,"floorY":3.875,"ceiling":2.75}],"connectors":[{"id":"sales_to_alcove","kind":"door","from":"ground_shop_sales_hall","to":"ground_corner_display_alcove","points":[[-2.75,0.625,0.8],[-2.75,0.625,1.5]]},{"id":"quarters_to_storeroom","kind":"door","from":"second_merchant_quarters","to":"second_wing_storeroom","points":[[-2.75,3.875,0.8],[-2.75,3.875,1.5]]},{"id":"shop_to_quarters_stairs","kind":"stair","from":"ground_shop_sales_hall","to":"second_merchant_quarters"}],"targets":[{"id":"sales_target","kind":"room","at":[0,0.625,-1]},{"id":"alcove_target","kind":"room","at":[-2.75,0.625,2.125]},{"id":"quarters_target","kind":"room","at":[0,3.875,-1]},{"id":"storeroom_target","kind":"room","at":[-2.75,3.875,2.125]}],"parts":[{"id":"entry_door","roomId":"ground_shop_sales_hall"},{"id":"finish_trim","roomId":"ground_shop_sales_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_shop_sales_hall","floorId":0,"kind":"hall","x":0,"z":-1,"hx":5.125,"hz":2.125,"floorY":0.625,"ceiling":3},{"roomId":"ground_corner_display_alcove","floorId":0,"kind":"alcove","x":2.75,"z":2.125,"hx":2.375,"hz":1,"floorY":0.625,"ceiling":3},{"roomId":"second_merchant_quarters","floorId":1,"kind":"quarters","x":0,"z":-1,"hx":5.125,"hz":2.125,"floorY":3.875,"ceiling":2.75},{"roomId":"second_wing_storeroom","floorId":1,"kind":"storeroom","x":2.75,"z":2.125,"hx":2.375,"hz":1,"floorY":3.875,"ceiling":2.75}],"connectors":[{"id":"sales_to_alcove_alt","kind":"door","from":"ground_shop_sales_hall","to":"ground_corner_display_alcove","points":[[2.75,0.625,0.8],[2.75,0.625,1.5]]},{"id":"quarters_to_storeroom_alt","kind":"door","from":"second_merchant_quarters","to":"second_wing_storeroom","points":[[2.75,3.875,0.8],[2.75,3.875,1.5]]},{"id":"shop_to_quarters_stairs_alt","kind":"stair","from":"ground_shop_sales_hall","to":"second_merchant_quarters"}],"targets":[{"id":"sales_target","kind":"room","at":[0,0.625,-1]},{"id":"alcove_target","kind":"room","at":[2.75,0.625,2.125]},{"id":"quarters_target","kind":"room","at":[0,3.875,-1]},{"id":"storeroom_target","kind":"room","at":[2.75,3.875,2.125]}],"parts":[{"id":"entry_door_alt","roomId":"ground_shop_sales_hall"},{"id":"finish_trim","roomId":"ground_shop_sales_hall"}]},{"id":"shop_door","kind":"door","frame":"timber_arch","sizeM":[1.6,2.3,0.5]},{"id":"shop_stair","kind":"stair","widthM":1,"points":[[0,0,1.4],[0,3.25,-1.4]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"shop_stair_alt","kind":"stair","widthM":1,"points":[[0,0,1.4],[0,3.25,-1.4]]},{"id":"shop_door_alt","kind":"door","frame":"timber_arch","sizeM":[1.6,2.3,0.5]}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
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
