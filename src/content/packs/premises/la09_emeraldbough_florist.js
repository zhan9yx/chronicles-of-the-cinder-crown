/**
 * @file src/content/packs/premises/la09_emeraldbough_florist.js
 * Skill 15 Mastercraft standalone building module for LA09 Premises (Seat 9):
 * `c1_prem_emeraldbough_silk_florist_pavilion` (翠环曲木花艺锦衣雅轩 / Emeraldbough Silk Florist Pavilion).
 *
 * Concord of the Emerald Bough T-wing pale travertine and curved ash-wood bentwood pavilion:
 * - Grounded travertine plinth from y = 0 to grade with arched garden cellar grilles,
 *   flanking forecourt terraces, stone entry steps, and tiered florist flower buckets.
 * - Pale travertine ground floor with alternating travertine quoins, curved ash-wood bentwood
 *   pilasters and arch ribs, and deeply recessed ornate floral lattice glass windows (`glassPanes`).
 * - Curved ash-wood bentwood upper atelier story with carved eaves corbels, floral lattice
 *   casement windows with sage shutters, planter boxes, and intersecting emerald-tiled pavilion
 *   roofs crowned by a glazed botanical skylight lantern.
 * - Emerald-and-ivory striped boutique awnings (`clothParts`) on curved bentwood and forged-iron
 *   brackets, plus a corner-mounted forged-iron flower-branch hanging signboard.
 * - True 2-story walkable interior: ground floral and silk showroom with curved counter, silk bolt
 *   racks, and botanical display island; east ash-wood staircase; and second-floor silk tailoring
 *   atelier and botanical conservatory room.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_emeraldbough_silk_florist_pavilion';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 187; // 11.6875m (~11.69m)
const DIM_Y = 166; // 10.375m
const DIM_Z = 147; // 9.1875m (~9.19m)

export const facadePlan = Object.freeze({
  a: 16,
  b: 170,
  c: 16,
  d: 126,
  grade: 10,
  plate: 106,
});

// T-wing coordinates:
// Main transverse hall: x = 16..170, z = 16..88
// Central south-projecting pavilion wing: x = 56..130, z = 88..126
const WING_X0 = 56;
const WING_X1 = 130;
const MAIN_Z1 = 88;

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 60; // 3.75m (slab y = 58..60, clear 1F height y = 11..57 = 2.9375m)
const PLATE_Y = facadePlan.plate; // 106 -> 6.625m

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
      id: 'ground_floral_silk_showroom',
      name: '一楼花艺锦衣正厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 164, y0: 11, y1: 57, z0: 22, z1: 82 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_pavilion_display_bay',
      name: '一楼南翼曲木花艺展厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 62, x1: 124, y0: 11, y1: 57, z0: 83, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_silk_atelier_hall',
      name: '二楼裁锦绘样工坊正厅',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 164, y0: 61, y1: 105, z0: 22, z1: 82 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_botanical_conservatory_bay',
      name: '二楼南翼花艺调香雅室',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 62, x1: 124, y0: 61, y1: 105, z0: 83, z1: 120 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 142, x1: 162, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 28, z1: 78 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_pavilion_entrance',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(32 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 77, x1: 108, y0: 11, y1: 52, z0: 120, z1: 130 }),
    }),
    Object.freeze({
      id: 'rear_garden_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 120, x1: 143, y0: 11, y1: 50, z0: 12, z1: 22 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 34, x1: 52, y0: 11, y1: 36, z0: 16, z1: 30 }),
      boundsVoxels: Object.freeze({ x0: 40, x1: 46, y0: 16, y1: 158, z0: 14, z1: 20 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '翠环曲木花艺锦衣雅轩',
  nameZh: '翠环曲木花艺锦衣雅轩',
  nameEn: 'Emeraldbough Silk Florist Pavilion',
  lore: '翠环林地匠人以浅色石灰华与曲木白蜡木营造的T翼双层花艺锦衣雅轩，立面排布雕花檐托、曲木壁柱、内凹花格玻璃橱窗与盛放花箱，翠绿象牙双色精品雨棚下悬花枝锻铁招牌与分层鲜花木桶。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  premisesCategory: 'street_general_shop',
  polityId: 'concord_emerald_bough',
  stories: 2,
  footprintW: 11.6875,
  footprintD: 9.1875,
  wallHeightM: 10.375,
  roofStyle: 'skylight_pavilion',
  massingTopology: 'T_junction',
  wingSide: 'both',
  signatureFeature: 'forged_iron_flower_branch_sign_and_emerald_ivory_awning',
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

// Coarse-quantized painter keeps natural architectural tonal variation while enabling greedy meshing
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

// Recessed ornate floral lattice glass display window (1F travertine and bentwood)
function addFloralLatticeWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, bloomColor) {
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

  // Warm sunlit showroom glass backing at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');

  // Curved ash-wood outer frame & ornate floral lattice mullions at d = -3..-1
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0, vBase, -3, u0 + 1, v1, -1, P.ashDarkFlat);
  stamp(u1 - 1, vBase, -3, u1, v1, -1, P.ashDarkFlat);
  stamp(u0, vBase, -3, u1, vBase + 1, -1, P.ashDarkFlat);
  stamp(u0, v1 - 1, -3, u1, v1, -1, P.ashDarkFlat);

  // Central cross-mullions + arched upper floral tracery ribs
  stamp(uCenter - 1, vBase, -3, uCenter + 1, v1, -1, P.ashMidFlat);
  stamp(u0, vMid - 1, -3, u1, vMid + 1, -1, P.ashMidFlat);
  // Floral rosette diamond lattice bars in upper and lower lights
  const q = Math.max(3, Math.round(halfW * 0.5));
  stamp(uCenter - q, vBase, -3, uCenter - q, v1, -2, P.ashDarkFlat);
  stamp(uCenter + q, vBase, -3, uCenter + q, v1, -2, P.ashDarkFlat);
  // Central brass floral boss at mullion intersection
  stamp(uCenter - 2, vMid - 2, -2, uCenter + 2, vMid + 2, -1, P.brass, 'forged_metal');
  // Curved corner spandrel tracery in top corners of window
  stamp(u0 + 2, v1 - 4, -3, u0 + 4, v1 - 2, -2, P.ashLightFlat);
  stamp(u1 - 4, v1 - 4, -3, u1 - 2, v1 - 2, -2, P.ashLightFlat);

  // Carved travertine jambs & bentwood arched hood lintel
  stamp(u0 - 3, vBase, -2, u0 - 1, v1, 2, P.travertineLight);
  stamp(u1 + 1, vBase, -2, u1 + 3, v1, 2, P.travertineLight);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.travertineLight);
  // Carved eaves-style corbels under window sill
  stamp(u0 - 3, vBase - 5, 1, u0 - 1, vBase - 3, 3, P.ashDarkFlat);
  stamp(u1 + 1, vBase - 5, 1, u1 + 3, vBase - 3, 3, P.ashDarkFlat);
  stamp(uCenter - 1, vBase - 5, 1, uCenter + 1, vBase - 3, 3, P.ashDarkFlat);

  // Curved bentwood hood & travertine keystone
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 3, P.ashDarkFlat);
  stamp(u0 - 3, v1 + 3, 1, u1 + 3, v1 + 4, 3, P.ashLightFlat);
  stamp(uCenter - 2, v1 + 1, 2, uCenter + 2, v1 + 4, 4, P.travertineAccent);

  // Lush planter box beneath 1F display window with foliage and floral clusters
  stamp(u0 - 2, vBase - 5, 2, u1 + 2, vBase - 2, 5, P.planterWood);
  stamp(u0 - 1, vBase - 1, 2, u1 + 1, vBase + 1, 5, P.foliageA);
  stamp(u0 + 2, vBase, 3, u0 + 5, vBase + 2, 5, bloomColor);
  stamp(uCenter - 2, vBase + 1, 3, uCenter + 2, vBase + 2, 5, P.bloomIvory);
  stamp(u1 - 5, vBase, 3, u1 - 2, vBase + 2, 5, bloomColor);

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.5,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xdff5e2,
  });
}

// 2F curved bentwood casement window with floral lattice, sage shutters & overflowing planter box
function addAtelierCasementWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, bloomColor) {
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

  // Backlit atelier glass at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');

  // Delicate ash-wood floral lattice mullions at d = -3..-2
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, -3, uCenter, v1, -2, P.ashDarkFlat);
  stamp(u0, vMid, -3, u1, vMid, -2, P.ashDarkFlat);
  stamp(uCenter - 1, vMid - 1, -2, uCenter + 1, vMid + 1, -2, P.brass, 'forged_metal');

  // Curved bentwood window surround, arched brow & sill
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.ashDarkFlat);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.ashDarkFlat);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.ashDarkFlat);
  stamp(u0 - 1, v1 + 3, 1, u1 + 1, v1 + 4, 3, P.ashLightFlat);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.ashLightFlat);

  // Terracotta planter box with greenery & flowers
  stamp(u0 - 2, vBase - 5, 1, u1 + 2, vBase - 2, 4, P.terracottaFlat);
  stamp(u0 - 1, vBase - 1, 2, u1 + 1, vBase + 1, 4, P.foliageB);
  stamp(uCenter - 3, vBase, 3, uCenter - 1, vBase + 2, 4, bloomColor);
  stamp(uCenter + 1, vBase, 3, uCenter + 3, vBase + 2, 4, P.bloomGold);

  // Flanking louvered sage-emerald shutters with brass hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDeep);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterSage);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterSage);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterSage);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterSage);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterSage);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.brass, 'forged_metal');
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.brass, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xfff0c8,
  });
}

// Alternating pale travertine corner quoins
function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, longCourse ? 3 : 2, longCourse ? P.travertineLight : P.travertineMid);
  }
}

// Curved ash-wood bentwood rib framing & graceful arched braces on 2F (y = 62..101)
function addBentwoodFraming(stamp, u0, u1, y0, y1, studStep, P) {
  const yMid = Math.round((y0 + y1) * 0.5);
  // Horizontal sill, waist rail, and upper frieze beams projecting d = 2..3
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.ashDarkFlat);
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 2, P.ashMidFlat);
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.ashDarkFlat);

  // Vertical curved ash-wood pilasters
  const studs = [];
  for (let u = u0 + 2; u <= u1 - 2; u += studStep) {
    studs.push(u);
    stamp(u - 1, y0, 1, u + 1, y1, 2, P.ashDarkFlat);
    stamp(u, y0 + 2, 2, u, y1 - 2, 3, P.ashLightFlat);
  }
  if (studs[studs.length - 1] < u1 - 5) {
    stamp(u1 - 2, y0, 1, u1, y1, 2, P.ashDarkFlat);
  }

  // Curved bentwood arch spandrels between adjacent vertical studs (upper & lower bands)
  for (let idx = 0; idx < studs.length - 1; idx += 1) {
    const sa = studs[idx];
    const sb = studs[idx + 1];
    const span = sb - sa;
    if (span < 8) continue;
    const midU = Math.round((sa + sb) * 0.5);
    const halfSpan = Math.max(2, Math.floor((span - 2) * 0.5));
    // Graceful bentwood curve under the top rail
    for (let du = -halfSpan; du <= halfSpan; du += 1) {
      const t = du / halfSpan;
      const archY = Math.round(y1 - 3 - (1 - t * t) * 4);
      stamp(midU + du, archY, 1, midU + du, archY + 1, 2, P.ashLightFlat);
    }
    // Lower X-lattice bentwood brace in waist zone (y0..yMid)
    const diagH = yMid - y0 - 2;
    const steps = Math.min(span - 2, diagH);
    const dir = idx % 2 === 0 ? 1 : -1;
    for (let s = 0; s <= steps; s += 2) {
      const su = dir > 0 ? sa + 1 + Math.round((s / steps) * (span - 3)) : sb - 1 - Math.round((s / steps) * (span - 3));
      const sv = y0 + 2 + Math.round((s / steps) * (diagH - 2));
      stamp(Math.max(u0, su - 1), sv, 1, Math.min(u1, su + 1), Math.min(yMid, sv + 1), 2, P.ashMidFlat);
    }
  }
}

// Carved ash-wood bentwood cornice with stepped scroll corbels
function addCarvedEavesCornice(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.travertineLight);
  stamp(u0, y + 2, 1, u1, y + 4, 3, P.ashDarkFlat);
  stamp(u0, y + 5, 1, u1, y + 5, 3, P.ashLightFlat);
  for (let u = u0 + 3; u <= u1 - 3; u += 6) {
    // Stepped curved scroll corbel bracket
    stamp(u - 1, y - 4, 1, u + 1, y + 1, 3, P.ashDarkFlat);
    stamp(u, y - 5, 1, u, y - 2, 2, P.ashLightFlat);
    stamp(u, y, 3, u, y + 2, 4, P.ashLightFlat);
  }
}

// Blind arched botanical niche with carved floral medallion for solid travertine bays
function addBotanicalNiche(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.travertineLight);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.travertineLight);
  stamp(u0 - 3, vBase - 2, 1, u1 + 3, vBase - 1, 3, P.travertineLight);
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 2, P.travertineShadow);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.shutterSage);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.brass, 'forged_metal');
  if (halfW >= 5) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.travertineLight,
      joint: P.travertineJoint,
      key: P.travertineAccent,
    });
  }
}

// Tiered florist flower bucket stand grounded on the forecourt terrace
function addFloristFlowerBucket(g, cx, baseY, cz, r, h, bloomColor, P) {
  clampBox(g, cx - r, baseY, cz - r, cx + r, baseY + h, cz + r, P.planterWood);
  for (const dx of [-r, r]) {
    for (const dz of [-r, r]) {
      g.clearBox(cx + dx, baseY, cz + dz, cx + dx, baseY + h, cz + dz);
    }
  }
  // Brass bucket bands
  clampBox(g, cx - r, baseY + 2, cz - r + 1, cx + r, baseY + 2, cz + r - 1, P.brass, 'forged_metal');
  clampBox(g, cx - r + 1, baseY + 2, cz - r, cx + r - 1, baseY + 2, cz + r, P.brass, 'forged_metal');
  clampBox(g, cx - r, baseY + h - 2, cz - r + 1, cx + r, baseY + h - 2, cz + r - 1, P.brass, 'forged_metal');
  // Lush green stems & overflowing bouquet crown
  clampBox(g, cx - r, baseY + h + 1, cz - r, cx + r, baseY + h + 3, cz + r, P.foliageA);
  clampBox(g, cx - r + 1, baseY + h + 3, cz - r + 1, cx + r - 1, baseY + h + 5, cz + r - 1, bloomColor);
  clampBox(g, cx, baseY + h + 5, cz, cx, baseY + h + 6, cz, P.bloomIvory);
}

// Freestanding stone and ash-wood terrace planter box
function addTerracePlanter(g, x0, baseY, z0, w, h, d, bloomA, bloomB, P) {
  clampBox(g, x0, baseY, z0, x0 + w, baseY + h, z0 + d, P.travertineLight);
  clampBox(g, x0 + 1, baseY + 2, z0 + 1, x0 + w - 1, baseY + h - 1, z0 + d - 1, P.planterWood);
  clampBox(g, x0, baseY + h, z0, x0 + w, baseY + h, z0 + d, P.travertineAccent);
  clampBox(g, x0 + 1, baseY + h + 1, z0 + 1, x0 + w - 1, baseY + h + 3, z0 + d - 1, P.foliageB);
  const mx = x0 + Math.floor(w * 0.5);
  const mz = z0 + Math.floor(d * 0.5);
  clampBox(g, x0 + 2, baseY + h + 3, z0 + 2, mx - 1, baseY + h + 5, z0 + d - 2, bloomA);
  clampBox(g, mx + 1, baseY + h + 3, z0 + 2, x0 + w - 2, baseY + h + 5, z0 + d - 2, bloomB);
  clampBox(g, mx, baseY + h + 4, mz, mx, baseY + h + 6, mz, P.bloomIvory);
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'florist_pavilion_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 3.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'florist_silk_trade',
      kind: 'station',
      domain: 'trade',
      socket: 'florist_pavilion_station',
      at: Object.freeze([0, 0.625, 3.25]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.6876,10.375,9.1876],"options":["plan_primary","plan_alt"]},{"id":"stair_f1_to_f2_east","kind":"stair","at":[3.5,0.625,-0.75],"yaw":0,"sizeM":[1.5,3.5,4],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[0,0.625,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]},{"id":"stair_f1_to_f2_east_alt","kind":"stair","at":[3.5,0.625,0.75],"yaw":0,"sizeM":[1.5,3.5,4],"options":["stair_oak_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_floral_silk_showroom","floorId":0,"kind":"hall","x":0,"z":-1,"hx":4.4375,"hz":1.875,"floorY":0.625,"ceiling":2.875},{"roomId":"ground_pavilion_display_bay","floorId":0,"kind":"gallery","x":0,"z":2.0313,"hx":1.9375,"hz":1.1563,"floorY":0.625,"ceiling":2.875},{"roomId":"second_silk_atelier_hall","floorId":1,"kind":"gallery","x":0,"z":-1,"hx":4.4375,"hz":1.875,"floorY":3.75,"ceiling":2.75},{"roomId":"second_botanical_conservatory_bay","floorId":1,"kind":"gallery","x":0,"z":2.0313,"hx":1.9375,"hz":1.1563,"floorY":3.75,"ceiling":2.75}],"connectors":[{"id":"f1_bay_arch","kind":"archway","from":"ground_floral_silk_showroom","to":"ground_pavilion_display_bay","points":[[0,0.625,0.5],[0,0.625,1.25]]},{"id":"f2_bay_arch","kind":"archway","from":"second_silk_atelier_hall","to":"second_botanical_conservatory_bay","points":[[0,3.75,0.5],[0,3.75,1.25]]},{"id":"stair_f1_to_f2_east","kind":"stair","from":"ground_floral_silk_showroom","to":"second_silk_atelier_hall"}],"targets":[{"id":"f1_showroom_focus","kind":"room","at":[0,0.625,-1]},{"id":"f1_bay_focus","kind":"room","at":[0,0.625,2.0313]},{"id":"f2_atelier_focus","kind":"room","at":[0,3.75,-1]},{"id":"f2_conservatory_focus","kind":"room","at":[0,3.75,2.0313]}],"parts":[{"id":"finish_trim","roomId":"ground_floral_silk_showroom"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_floral_silk_showroom","floorId":0,"kind":"hall","x":0,"z":1,"hx":4.4375,"hz":1.875,"floorY":0.625,"ceiling":2.875},{"roomId":"ground_pavilion_display_bay","floorId":0,"kind":"gallery","x":0,"z":-2.0313,"hx":1.9375,"hz":1.1563,"floorY":0.625,"ceiling":2.875},{"roomId":"second_silk_atelier_hall","floorId":1,"kind":"gallery","x":0,"z":1,"hx":4.4375,"hz":1.875,"floorY":3.75,"ceiling":2.75},{"roomId":"second_botanical_conservatory_bay","floorId":1,"kind":"gallery","x":0,"z":-2.0313,"hx":1.9375,"hz":1.1563,"floorY":3.75,"ceiling":2.75}],"connectors":[{"id":"f1_bay_arch_alt","kind":"archway","from":"ground_floral_silk_showroom","to":"ground_pavilion_display_bay","points":[[0,0.625,-0.5],[0,0.625,-1.25]]},{"id":"f2_bay_arch_alt","kind":"archway","from":"second_silk_atelier_hall","to":"second_botanical_conservatory_bay","points":[[0,3.75,-0.5],[0,3.75,-1.25]]},{"id":"stair_f1_to_f2_east_alt","kind":"stair","from":"ground_floral_silk_showroom","to":"second_silk_atelier_hall"}],"targets":[{"id":"f1_showroom_focus","kind":"room","at":[0,0.625,1]},{"id":"f1_bay_focus","kind":"room","at":[0,0.625,-2.0313]},{"id":"f2_atelier_focus","kind":"room","at":[0,3.75,1]},{"id":"f2_conservatory_focus","kind":"room","at":[0,3.75,-2.0313]}],"parts":[{"id":"finish_trim","roomId":"ground_floral_silk_showroom"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[0,0,1.25],[0,3.125,-1.25]]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":0.75,"points":[[0,0,-1.25],[0,3.125,1.25]]}]};

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x9b9282, 4),
    plinthStone: coarsePaint('ashlar', 0xc2b7a3, 4),
    courtyardPaver: coarsePaint('ashlar', 0xd8ceb8, 4),
    travertineWall: coarsePaint('ashlar', 0xe6dcc8, 4),
    travertineShadow: 0xbcb19b,
    travertineMid: 0xd4c8b2,
    travertineLight: 0xf1eadb,
    travertineAccent: 0xf8f3e8,
    travertineJoint: 0x9c917e,
    plasterIvory: coarsePaint('plaster', 0xf3ede0, 5),
    ashDark: coarsePaint('timber', 0x73593e, 4),
    ashDarkFlat: 0x73593e,
    ashMidFlat: 0x9b7e5c,
    ashLightFlat: 0xc8ae89,
    ashPlank: coarsePaint('timber', 0xb89a72, 4),
    planterWood: coarsePaint('timber', 0x85603e, 4),
    terracottaFlat: 0xc26a4a,
    emeraldRoof: coarsePaint('tile', 0x22664e, 4),
    emeraldRoofAlt: coarsePaint('tile', 0x2e7d61, 4),
    emeraldRidge: 0x164736,
    shutterSage: 0x458066,
    shutterDeep: 0x26523f,
    awningEmerald: 0x1f6e52,
    awningIvory: 0xf6f0e1,
    iron: 0x2a3136,
    ironHighlight: 0x4b575e,
    brass: 0xd4a64a,
    brassBright: 0xebca6e,
    copperLeaf: 0x5c9e78,
    windowGlow: 0xffe4a0,
    skylightGlow: 0xdcf4e8,
    lanternGlow: 0xffe9ad,
    hearthGlow: 0xff7a36,
    foliageA: 0x2e6b3c,
    foliageB: 0x4d9455,
    bloomRose: 0xd6516b,
    bloomGold: 0xeab63e,
    bloomLavender: 0x986ec4,
    bloomIvory: 0xfaf5e8,
    silkEmerald: 0x278763,
    silkCrimson: 0xb8354c,
    silkGold: 0xdca43a,
    silkAzure: 0x3b76a8,
    parchment: 0xefe3c8,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED TRAVERTINE PLINTH & BOTANICAL FORECOURT TERRACES (y = 0..10)
  // =========================================================================
  // Full grounded base slab from y = 0 (x = 0..186, z = 0..146)
  clampBox(g, 0, 0, 0, DIM_X - 1, 2, DIM_Z - 1, P.plinthDark);
  // Perimeter travertine garden walkway apron
  clampBox(g, 4, 2, 4, DIM_X - 5, 5, DIM_Z - 5, P.courtyardPaver);
  // Solid travertine plinth under the T-wing footprint (y = 0..10)
  clampBox(g, a - 4, 0, c - 4, b + 4, grade, MAIN_Z1 + 4, P.plinthStone);
  clampBox(g, WING_X0 - 4, 0, MAIN_Z1, WING_X1 + 4, grade, d + 4, P.plinthStone);

  // Flanking front-west and front-east botanical forecourt terraces (y = 0..8)
  clampBox(g, a - 2, 0, MAIN_Z1 + 1, WING_X0 - 1, grade - 1, d + 2, P.courtyardPaver);
  clampBox(g, WING_X1 + 1, 0, MAIN_Z1 + 1, b + 2, grade - 1, d + 2, P.courtyardPaver);

  // Curved-step travertine grand entry stairs at south pavilion portal (x = 70..116, z = 127..143)
  clampBox(g, 70, 0, 127, 116, 8, 133, P.plinthStone);
  clampBox(g, 73, 0, 134, 113, 6, 138, P.courtyardPaver);
  clampBox(g, 76, 0, 139, 110, 4, 143, P.travertineLight);

  // Flanking terrace garden steps down to street apron
  clampBox(g, 24, 0, d + 3, 48, 6, d + 9, P.plinthStone);
  clampBox(g, 26, 0, d + 10, 46, 4, d + 14, P.courtyardPaver);
  clampBox(g, 138, 0, d + 3, 162, 6, d + 9, P.plinthStone);
  clampBox(g, 140, 0, d + 10, 160, 4, d + 14, P.courtyardPaver);

  // Carved travertine garden bollards with brass finial caps around forecourt corners
  for (const [bx, bz] of [[12, 138], [66, 141], [120, 141], [174, 138], [12, 12], [174, 12]]) {
    clampBox(g, bx - 2, 2, bz - 2, bx + 2, 11, bz + 2, P.travertineLight);
    clampBox(g, bx - 1, 12, bz - 1, bx + 1, 13, bz + 1, P.brass, 'forged_metal');
  }

  // Carved arched plinth cellar grilles along rear and side skirts
  for (const ax of [36, 74, 112, 150]) {
    g.clearBox(ax - 5, 2, c - 4, ax + 5, 7, c);
    clampBox(g, ax - 6, 7, c - 4, ax + 6, 8, c, P.travertineLight);
    clampBox(g, ax, 2, c - 3, ax, 7, c - 3, P.iron, 'forged_metal');
  }
  for (const az of [36, 66]) {
    g.clearBox(a - 4, 2, az - 5, a, 7, az + 5);
    clampBox(g, a - 4, 7, az - 6, a, 8, az + 6, P.travertineLight);
    clampBox(g, a - 3, 2, az, a - 3, 7, az, P.iron, 'forged_metal');
    g.clearBox(b, 2, az - 5, b + 4, 7, az + 5);
    clampBox(g, b, 7, az - 6, b + 4, 8, az + 6, P.travertineLight);
    clampBox(g, b + 3, 2, az, b + 3, 7, az, P.iron, 'forged_metal');
  }

  // =========================================================================
  // 2. T-WING TWO-STORY SHELL: 1F PALE TRAVERTINE + 2F BENTWOOD PAVILION
  // =========================================================================
  // 1F Pale travertine exterior shell (y = 10..59)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, MAIN_Z1, P.travertineWall);
  clampBox(g, WING_X0, grade, MAIN_Z1, WING_X1, FLOOR2_Y - 1, d, P.travertineWall);

  // 2F Ivory plaster & bentwood atelier shell (y = 60..106)
  clampBox(g, a, FLOOR2_Y, c, b, plate, MAIN_Z1, P.plasterIvory);
  clampBox(g, WING_X0, FLOOR2_Y, MAIN_Z1, WING_X1, plate, d, P.plasterIvory);

  // Carve walkable 1F interior (wall thickness = 6 voxels)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, MAIN_Z1 - 6);
  g.clearBox(WING_X0 + 6, grade + 1, MAIN_Z1 - 6, WING_X1 - 6, FLOOR2_Y - 3, d - 6);

  // Carve walkable 2F interior
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, MAIN_Z1 - 6);
  g.clearBox(WING_X0 + 6, FLOOR2_Y + 1, MAIN_Z1 - 6, WING_X1 - 6, plate - 1, d - 6);

  // 1F Floor finish: pale travertine and ash-wood inlay parquet
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      if (z > MAIN_Z1 - 6 && (x < WING_X0 + 6 || x > WING_X1 - 6)) continue;
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      const xMax = z > MAIN_Z1 - 6 ? WING_X1 - 6 : b - 6;
      const zMax = (x < WING_X0 + 6 || x > WING_X1 - 6) ? MAIN_Z1 - 6 : d - 6;
      clampBox(g, x, grade, z, Math.min(xMax, x + 7), grade, Math.min(zMax, z + 7), alt ? P.travertineLight : P.ashPlank);
    }
  }

  // 2F Structural ash-wood floor slab (y = 58..60) & curved ceiling tie beams
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, MAIN_Z1 - 6, P.ashPlank);
  clampBox(g, WING_X0 + 6, FLOOR2_Y - 2, MAIN_Z1 - 6, WING_X1 - 6, FLOOR2_Y, d - 6, P.ashPlank);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    const zEnd = (bx >= WING_X0 + 6 && bx <= WING_X1 - 6) ? d - 6 : MAIN_Z1 - 6;
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, zEnd, P.ashDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, zEnd, P.ashDarkFlat);
  }

  // Interior 1F travertine-based ash-wood columns framing the T-wing junction
  for (const [px, pz] of [[68, 80], [118, 80], [68, 48], [118, 48]]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 3, pz + 2, P.travertineLight);
    clampBox(g, px - 1, grade + 4, pz - 1, px + 1, FLOOR2_Y - 3, pz + 1, P.ashMidFlat);
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF ON T-WING FACADES
  // =========================================================================
  const fFrontPavilion = wallFrame(g, 'front', d);
  const fFrontMain = wallFrame(g, 'front', MAIN_Z1);
  const fRear = wallFrame(g, 'rear', c);
  const fLeftMain = wallFrame(g, 'left', a);
  const fLeftWing = wallFrame(g, 'left', WING_X0);
  const fRightMain = wallFrame(g, 'right', b);
  const fRightWing = wallFrame(g, 'right', WING_X1);

  const segments = [
    [fFrontPavilion, WING_X0, WING_X1],
    [fFrontMain, a, WING_X0],
    [fFrontMain, WING_X1, b],
    [fRear, a, b],
    [fLeftMain, c, MAIN_Z1],
    [fLeftWing, MAIN_Z1, d],
    [fRightMain, c, MAIN_Z1],
    [fRightWing, MAIN_Z1, d],
  ];

  for (const [stamp, u0, u1] of segments) {
    // Travertine plinth coping & molded dado base (y = 10..17)
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthStone);
    stamp(u0, grade + 4, 1, u1, grade + 5, 3, P.travertineLight);
    // Mid-1F travertine stringcourse band (y = 32..33)
    stamp(u0, 32, 1, u1, 33, 2, P.travertineLight);
    // Carved ash-wood bentwood stringcourse cornice between 1F and 2F (y = 56..61)
    addCarvedEavesCornice(stamp, u0, u1, 56, P);
    // 2F Curved ash-wood bentwood pilasters, arched spandrels & braces (y = 62..100)
    addBentwoodFraming(stamp, u0, u1, 62, 100, 11, P);
    // Carved upper eaves cornice with scroll corbels (y = 101..105)
    addCarvedEavesCornice(stamp, u0, u1, 101, P);
    // Pale travertine alternating corner quoins on 1F (y = 16..54)
    addCornerQuoins(stamp, u0, 1, grade + 6, 54, P);
    addCornerQuoins(stamp, u1, -1, grade + 6, 54, P);
  }

  // --- FRONT (SOUTH) CENTRAL T-WING PAVILION (z = 126, x = 56..130) ---
  for (const px of [64, 122]) {
    steppedPier(fFrontPavilion, { center: px, base: grade, spring: 55, half: 3, stone: P.travertineLight, trim: P.ashDarkFlat });
  }
  // Main pavilion arched entrance portal (clear x = 77..108, y = 11..52)
  g.clearBox(77, grade + 1, d - 6, 108, 52, d + 5);
  archRing(fFrontPavilion, {
    center: 93,
    spring: 38,
    radius: 16,
    thickness: 3,
    depth: 5,
    stone: P.travertineLight,
    joint: P.travertineJoint,
    key: P.travertineAccent,
  });
  // Curved bentwood outer portal arch surround
  fFrontPavilion(74, grade + 1, -2, 76, 52, 3, P.ashDarkFlat);
  fFrontPavilion(109, grade + 1, -2, 111, 52, 3, P.ashDarkFlat);
  // Open double glazed ash-wood doors folded cleanly inside portal jambs
  clampBox(g, 77, grade + 1, d - 5, 78, 44, d - 1, P.ashMidFlat);
  clampBox(g, 107, grade + 1, d - 5, 108, 44, d - 1, P.ashMidFlat);
  // Flanking brass botanical wall lanterns
  addWallLantern(g, 72, 50, d + 5, P.brass, P.iron, P.lanternGlow);
  addWallLantern(g, 113, 50, d + 5, P.brass, P.iron, P.lanternGlow);
  // 2F Atelier casement windows on central pavilion front
  addAtelierCasementWindow(g, fFrontPavilion, 'front', d, 75, 70, 7, 21, P, glassSpecs, P.bloomRose);
  addAtelierCasementWindow(g, fFrontPavilion, 'front', d, 111, 70, 7, 21, P, glassSpecs, P.bloomLavender);

  // --- FRONT (SOUTH) FLANKING WEST & EAST MAIN HALL BAYS (z = 88, x = 16..56 & 130..170) ---
  steppedPier(fFrontMain, { center: 22, base: grade, spring: 55, half: 3, stone: P.travertineLight, trim: P.ashDarkFlat });
  steppedPier(fFrontMain, { center: 164, base: grade, spring: 55, half: 3, stone: P.travertineLight, trim: P.ashDarkFlat });
  addFloralLatticeWindow(g, fFrontMain, 'front', MAIN_Z1, 38, 20, 10, 27, P, glassSpecs, P.bloomRose);
  addFloralLatticeWindow(g, fFrontMain, 'front', MAIN_Z1, 148, 20, 10, 27, P, glassSpecs, P.bloomGold);
  addAtelierCasementWindow(g, fFrontMain, 'front', MAIN_Z1, 38, 70, 7, 21, P, glassSpecs, P.bloomGold);
  addAtelierCasementWindow(g, fFrontMain, 'front', MAIN_Z1, 148, 70, 7, 21, P, glassSpecs, P.bloomRose);

  // --- LEFT (WEST) PAVILION WING WALL (x = 56, z = 88..126) & WEST MAIN WALL (x = 16, z = 16..88) ---
  addFloralLatticeWindow(g, fLeftWing, 'left', WING_X0, 107, 20, 9, 27, P, glassSpecs, P.bloomLavender);
  addAtelierCasementWindow(g, fLeftWing, 'left', WING_X0, 107, 70, 6, 21, P, glassSpecs, P.bloomRose);

  for (const pz of [24, 52, 80]) {
    steppedPier(fLeftMain, { center: pz, base: grade, spring: 55, half: 3, stone: P.travertineLight, trim: P.ashDarkFlat });
  }
  addFloralLatticeWindow(g, fLeftMain, 'left', a, 38, 20, 8, 26, P, glassSpecs, P.bloomGold);
  addFloralLatticeWindow(g, fLeftMain, 'left', a, 66, 20, 8, 26, P, glassSpecs, P.bloomRose);
  addAtelierCasementWindow(g, fLeftMain, 'left', a, 38, 70, 6, 21, P, glassSpecs, P.bloomLavender);
  addAtelierCasementWindow(g, fLeftMain, 'left', a, 66, 70, 6, 21, P, glassSpecs, P.bloomGold);

  // --- RIGHT (EAST) PAVILION WING WALL (x = 130, z = 88..126) & EAST MAIN WALL (x = 170, z = 16..88) ---
  addFloralLatticeWindow(g, fRightWing, 'right', WING_X1, 107, 20, 9, 27, P, glassSpecs, P.bloomRose);
  addAtelierCasementWindow(g, fRightWing, 'right', WING_X1, 107, 70, 6, 21, P, glassSpecs, P.bloomGold);

  for (const pz of [24, 52, 80]) {
    steppedPier(fRightMain, { center: pz, base: grade, spring: 55, half: 3, stone: P.travertineLight, trim: P.ashDarkFlat });
  }
  addFloralLatticeWindow(g, fRightMain, 'right', b, 38, 20, 8, 26, P, glassSpecs, P.bloomLavender);
  addBotanicalNiche(fRightMain, 66, 20, 7, 26, P);
  addAtelierCasementWindow(g, fRightMain, 'right', b, 38, 70, 6, 21, P, glassSpecs, P.bloomRose);
  addAtelierCasementWindow(g, fRightMain, 'right', b, 66, 70, 6, 21, P, glassSpecs, P.bloomLavender);

  // --- REAR (NORTH) GARDEN WALL (z = 16, x = 16..170) ---
  for (const px of [24, 62, 108, 160]) {
    steppedPier(fRear, { center: px, base: grade, spring: 55, half: 3, stone: P.travertineLight, trim: P.ashDarkFlat });
  }
  // Rear garden service door (clear x = 120..143, y = 11..50)
  g.clearBox(120, grade + 1, c - 4, 143, 50, c + 6);
  archRing(fRear, {
    center: 132,
    spring: 38,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.travertineLight,
    joint: P.travertineJoint,
    key: P.travertineAccent,
  });
  addFloralLatticeWindow(g, fRear, 'rear', c, 85, 20, 11, 26, P, glassSpecs, P.bloomRose);
  addBotanicalNiche(fRear, 42, 20, 6, 24, P);
  addAtelierCasementWindow(g, fRear, 'rear', c, 42, 70, 6, 21, P, glassSpecs, P.bloomGold);
  addAtelierCasementWindow(g, fRear, 'rear', c, 85, 70, 8, 21, P, glassSpecs, P.bloomLavender);
  addAtelierCasementWindow(g, fRear, 'rear', c, 132, 70, 7, 21, P, glassSpecs, P.bloomRose);

  // =========================================================================
  // 4. FORGED IRON FLOWER-BRANCH HANGING SIGNBOARD (SIGNATURE EMBLEM)
  // =========================================================================
  // Mounted prominently at the front-east corner of the T-wing pavilion (x = 130, z = 126, y = 56..86)
  clampBox(g, WING_X1 + 1, 58, d - 2, WING_X1 + 2, 82, d + 2, P.iron, 'forged_metal');
  // Curved forged-iron projecting bracket arm (x = 131..160)
  clampBox(g, WING_X1 + 2, 80, d - 1, WING_X1 + 29, 82, d + 1, P.iron, 'forged_metal');
  // Forged-iron botanical scroll brace supporting the bracket from below
  for (let s = 0; s <= 17; s += 1) {
    const sx = WING_X1 + 2 + s;
    const sy = 62 + s;
    clampBox(g, sx, sy, d, sx + 1, sy + 1, d, P.iron, 'forged_metal');
  }
  // Forged-iron leaf curl & brass bud tip at outer end of bracket
  clampBox(g, WING_X1 + 30, 80, d, WING_X1 + 33, 81, d, P.brassBright, 'forged_metal');
  clampBox(g, WING_X1 + 27, 83, d, WING_X1 + 29, 85, d, P.copperLeaf, 'forged_metal');
  // Twin iron hanging chains
  for (const cx of [WING_X1 + 10, WING_X1 + 24]) {
    clampBox(g, cx, 75, d, cx, 79, d, P.iron, 'forged_metal');
  }
  // Ornate forged-iron & emerald signboard frame (x = 137..157, y = 58..74)
  clampBox(g, WING_X1 + 7, 58, d - 1, WING_X1 + 27, 74, d + 1, P.iron, 'forged_metal');
  clampBox(g, WING_X1 + 9, 60, d, WING_X1 + 25, 72, d, P.awningEmerald);
  // Sculpted 3D Flowering Branch Emblem proud on both faces of the signboard
  const scx = WING_X1 + 17;
  // Curved diagonal iron & brass branch stem
  for (let s = -5; s <= 5; s += 1) {
    clampBox(g, scx + s, 65 + Math.round(s * 0.5), d - 2, scx + s, 66 + Math.round(s * 0.5), d + 2, P.brass, 'forged_metal');
  }
  // Copper-emerald leaves along branch
  clampBox(g, scx - 4, 65, d - 2, scx - 2, 67, d + 2, P.copperLeaf, 'forged_metal');
  clampBox(g, scx + 2, 64, d - 2, scx + 4, 66, d + 2, P.copperLeaf, 'forged_metal');
  // Three blooming blossoms (rose & ivory-gold petals)
  clampBox(g, scx - 5, 62, d - 2, scx - 3, 64, d + 2, P.bloomRose);
  clampBox(g, scx - 1, 67, d - 2, scx + 1, 69, d + 2, P.bloomGold);
  clampBox(g, scx + 4, 68, d - 2, scx + 6, 70, d + 2, P.bloomRose);
  // Hanging corner lantern under the signboard bracket
  addWallLantern(g, WING_X1 + 4, 60, d + 4, P.brass, P.iron, P.lanternGlow);

  // =========================================================================
  // 5. AWNING BRACKETS, TERRACE PLANTERS & TIERED FLORIST BUCKETS
  // =========================================================================
  // Curved bentwood & iron awning frame over west front display window (x = 22..54, z = 88..101)
  for (const ax of [24, 38, 52]) {
    clampBox(g, ax, 52, MAIN_Z1 + 1, ax, 54, MAIN_Z1 + 12, P.iron, 'forged_metal');
    clampBox(g, ax, 48, MAIN_Z1 + 1, ax, 51, MAIN_Z1 + 2, P.ashDarkFlat);
  }
  clampBox(g, 23, 53, MAIN_Z1 + 1, 53, 54, MAIN_Z1 + 2, P.ashDarkFlat);

  // Curved bentwood & iron awning frame over east front display window (x = 132..164, z = 88..101)
  for (const ax of [134, 148, 162]) {
    clampBox(g, ax, 52, MAIN_Z1 + 1, ax, 54, MAIN_Z1 + 12, P.iron, 'forged_metal');
    clampBox(g, ax, 48, MAIN_Z1 + 1, ax, 51, MAIN_Z1 + 2, P.ashDarkFlat);
  }
  clampBox(g, 133, 53, MAIN_Z1 + 1, 163, 54, MAIN_Z1 + 2, P.ashDarkFlat);

  // Boutique awning canopy brackets over front pavilion portal (x = 68..118, z = 126..139)
  for (const ax of [70, 93, 116]) {
    clampBox(g, ax, 53, d + 1, ax, 55, d + 12, P.iron, 'forged_metal');
  }
  clampBox(g, 69, 54, d + 1, 117, 55, d + 2, P.ashDarkFlat);

  // Terrace planter boxes & tiered florist flower buckets grounded on forecourt terraces (y = 9)
  addTerracePlanter(g, 18, grade, 114, 16, 6, 8, P.bloomRose, P.bloomGold, P);
  addTerracePlanter(g, 152, grade, 114, 16, 6, 8, P.bloomLavender, P.bloomRose, P);
  // Tiered wooden florist display stands with fresh flower buckets
  clampBox(g, 22, grade, 94, 48, grade + 4, 102, P.ashMidFlat);
  clampBox(g, 24, grade + 5, 94, 46, grade + 8, 98, P.ashLightFlat);
  addFloristFlowerBucket(g, 28, grade + 5, 100, 3, 6, P.bloomRose, P);
  addFloristFlowerBucket(g, 38, grade + 5, 100, 3, 6, P.bloomGold, P);
  addFloristFlowerBucket(g, 33, grade + 9, 96, 3, 6, P.bloomLavender, P);

  clampBox(g, 138, grade, 94, 164, grade + 4, 102, P.ashMidFlat);
  clampBox(g, 140, grade + 5, 94, 162, grade + 8, 98, P.ashLightFlat);
  addFloristFlowerBucket(g, 144, grade + 5, 100, 3, 6, P.bloomGold, P);
  addFloristFlowerBucket(g, 154, grade + 5, 100, 3, 6, P.bloomRose, P);
  addFloristFlowerBucket(g, 149, grade + 9, 96, 3, 6, P.bloomIvory, P);

  // Flanking floral urns beside main pavilion portal
  addFloristFlowerBucket(g, 64, grade + 1, d + 4, 3, 7, P.bloomRose, P);
  addFloristFlowerBucket(g, 122, grade + 1, d + 4, 3, 7, P.bloomLavender, P);

  // =========================================================================
  // 6. WALKABLE INTERIOR: FLORAL & SILK SHOWROOM, ATELIER, HEARTH & STAIRS
  // =========================================================================
  // 1F Curved ash-wood florist & silk sales counter (x = 34..84, z = 44..52)
  clampBox(g, 34, grade + 1, 44, 84, grade + 12, 51, P.ashDarkFlat);
  clampBox(g, 33, grade + 13, 43, 85, grade + 14, 52, P.travertineLight);
  // Silk sample bolts & bouquet vase on counter
  clampBox(g, 42, grade + 15, 45, 50, grade + 18, 49, P.silkEmerald);
  clampBox(g, 54, grade + 15, 45, 62, grade + 18, 49, P.silkCrimson);
  clampBox(g, 68, grade + 15, 46, 72, grade + 20, 49, P.terracottaFlat);
  clampBox(g, 67, grade + 21, 45, 73, grade + 24, 50, P.bloomRose);

  // 1F Wall-mounted silk bolt & botanical display shelves along north wall (x = 64..114, z = 22..29)
  clampBox(g, 64, grade + 1, 22, 114, grade + 34, 28, P.ashDarkFlat);
  for (const sy of [grade + 9, grade + 18, grade + 27]) {
    g.clearBox(66, sy - 6, 24, 112, sy - 1, 29);
    clampBox(g, 68, sy - 6, 24, 77, sy - 3, 27, P.silkEmerald);
    clampBox(g, 80, sy - 6, 24, 89, sy - 2, 27, P.silkGold);
    clampBox(g, 92, sy - 6, 24, 100, sy - 3, 27, P.silkCrimson);
    clampBox(g, 103, sy - 6, 24, 111, sy - 2, 27, P.silkAzure);
  }

  // 1F Central south pavilion floral arrangement island table (x = 78..108, z = 94..108)
  clampBox(g, 78, grade + 1, 94, 108, grade + 9, 108, P.ashMidFlat);
  g.clearBox(81, grade + 1, 97, 105, grade + 7, 105);
  clampBox(g, 82, grade + 10, 96, 88, grade + 14, 102, P.foliageB);
  clampBox(g, 83, grade + 14, 97, 87, grade + 16, 101, P.bloomRose);
  clampBox(g, 94, grade + 10, 97, 104, grade + 12, 105, P.silkGold);

  // Interior ash-wood staircase along east wall (x = 144..162, z = 28..78, y = 10..60)
  g.clearBox(142, FLOOR2_Y - 2, 26, 163, FLOOR2_Y + 1, 78);
  const stairSteps = 25;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 76 - s * 2;
    clampBox(g, 144, FLOOR1_Y + 1, sz - 1, 162, sy, sz, P.ashPlank);
    clampBox(g, 143, sy + 1, sz, 144, sy + 10, sz, P.ashDarkFlat);
    clampBox(g, 143, sy + 10, sz - 1, 144, sy + 11, sz + 1, P.ashLightFlat);
  }
  // 2F Stairwell balustrade
  clampBox(g, 141, FLOOR2_Y + 1, 26, 142, FLOOR2_Y + 12, 78, P.ashDarkFlat);
  for (let z = 30; z <= 74; z += 6) {
    g.clearBox(141, FLOOR2_Y + 3, z, 142, FLOOR2_Y + 10, z + 3);
  }

  // West-north travertine hearth & chimney breast with TRUE HOLLOW FLUE (x = 40..46, z = 14..20, y = 16..158)
  clampBox(g, 34, grade + 1, 12, 52, 36, 28, P.plinthStone);
  g.clearBox(38, grade + 2, 20, 48, 28, 30);
  clampBox(g, 39, grade + 2, 21, 47, grade + 4, 25, P.hearthGlow, 'emissive_glass');
  clampBox(g, 32, 31, 19, 54, 34, 30, P.travertineLight);
  clampBox(g, 36, 36, 11, 50, 154, 23, P.plinthStone);
  clampBox(g, 34, 153, 9, 52, 156, 25, P.travertineLight);
  clampBox(g, 35, 157, 10, 51, 158, 24, P.emeraldRidge);
  g.clearBox(40, 16, 14, 46, 160, 20);

  // 2F Silk tailoring atelier cutting table, draped silk bolts & botanical pressing desk
  clampBox(g, 74, FLOOR2_Y + 1, 40, 112, FLOOR2_Y + 9, 58, P.ashMidFlat);
  g.clearBox(77, FLOOR2_Y + 1, 43, 109, FLOOR2_Y + 7, 55);
  clampBox(g, 78, FLOOR2_Y + 10, 44, 96, FLOOR2_Y + 11, 54, P.silkEmerald);
  clampBox(g, 99, FLOOR2_Y + 10, 44, 108, FLOOR2_Y + 11, 54, P.parchment);
  // 2F South conservatory bay botanical worktable
  clampBox(g, 78, FLOOR2_Y + 1, 96, 108, FLOOR2_Y + 8, 108, P.ashLightFlat);
  clampBox(g, 82, FLOOR2_Y + 9, 98, 90, FLOOR2_Y + 13, 104, P.foliageB);
  clampBox(g, 96, FLOOR2_Y + 9, 99, 104, FLOOR2_Y + 12, 105, P.bloomGold);

  // =========================================================================
  // 7. INTERSECTING EMERALD-TILED T-WING PAVILION ROOFS & SKYLIGHT LANTERN
  // =========================================================================
  const over = 7;
  // Carved ash-wood exposed rafter tails under eaves
  for (let x = a - over + 4; x <= b + over - 4; x += 6) {
    clampBox(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c, P.ashDarkFlat);
    const zSouth = (x >= WING_X0 && x <= WING_X1) ? d : MAIN_Z1;
    clampBox(g, x, plate - 2, zSouth, x + 1, plate - 1, zSouth + over - 1, P.ashDarkFlat);
  }
  for (let z = c - over + 4; z <= d + over - 4; z += 6) {
    const xWest = z <= MAIN_Z1 ? a : WING_X0;
    const xEast = z <= MAIN_Z1 ? b : WING_X1;
    clampBox(g, xWest - over + 1, plate - 2, z, xWest, plate - 1, z + 1, P.ashDarkFlat);
    clampBox(g, xEast, plate - 2, z, xEast + over - 1, plate - 1, z + 1, P.ashDarkFlat);
  }

  // Main East-West curved pavilion gable roof (x = a-over..b+over, z = c-over..MAIN_Z1+over)
  const mainCz = (c + MAIN_Z1) * 0.5; // 52
  const mainHalfZ = (MAIN_Z1 - c) * 0.5 + over; // 43
  const mainRise = 40; // peaks at y = 146
  for (let z = c - over; z <= MAIN_Z1 + over; z += 1) {
    const v = Math.abs(z - mainCz) / mainHalfZ;
    // Gentle concave bentwood pavilion sweep with upturned eave kick
    const kick = Math.round(3 * Math.pow(Math.min(1, v), 4));
    const h = plate + Math.round(mainRise * Math.max(0, 1 - v)) + kick;
    const rib = Math.floor(Math.abs(z - mainCz) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.emeraldRoof : P.emeraldRoofAlt;
    if (z >= c && z <= MAIN_Z1) {
      clampBox(g, a, plate, z, a + 5, Math.max(plate, h - 2), z, P.plasterIvory);
      clampBox(g, b - 5, plate, z, b, Math.max(plate, h - 2), z, P.plasterIvory);
      if (Math.abs(z - mainCz) <= 1 || Math.abs(z - mainCz) === 14) {
        clampBox(g, a - 2, plate, z, a, Math.max(plate, h - 2), z, P.ashDarkFlat);
        clampBox(g, b, plate, z, b + 2, Math.max(plate, h - 2), z, P.ashDarkFlat);
      }
    }
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h + rib, z, col);
    // Curved ash-wood bargeboards on east and west gable verges
    clampBox(g, a - over, Math.max(plate, h - 3), z, a - over + 1, h + 1, z, P.ashLightFlat);
    clampBox(g, b + over - 1, Math.max(plate, h - 3), z, b + over, h + 1, z, P.ashLightFlat);
  }
  // Main roof emerald ridge & brass crest rail
  clampBox(g, a - over, 146, mainCz - 2, b + over, 148, mainCz + 2, P.emeraldRidge);
  clampBox(g, a - over + 1, 149, mainCz, b + over - 1, 149, mainCz, P.brass, 'forged_metal');

  // Intersecting North-South curved pavilion gable roof over Central South T-Wing (x = WING_X0-over..WING_X1+over, z = mainCz..d+over)
  const wingCx = (WING_X0 + WING_X1) * 0.5; // 93
  const wingHalfX = (WING_X1 - WING_X0) * 0.5 + over; // 44
  const wingRise = 38; // peaks at y = 144
  for (let x = WING_X0 - over; x <= WING_X1 + over; x += 1) {
    const u = Math.abs(x - wingCx) / wingHalfX;
    const kick = Math.round(3 * Math.pow(Math.min(1, u), 4));
    const h = plate + Math.round(wingRise * Math.max(0, 1 - u)) + kick;
    const rib = Math.floor(Math.abs(x - wingCx) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.emeraldRoof : P.emeraldRoofAlt;
    if (x >= WING_X0 && x <= WING_X1) {
      clampBox(g, x, plate, d - 5, x, Math.max(plate, h - 2), d, P.plasterIvory);
      if (Math.abs(x - wingCx) <= 1 || Math.abs(x - wingCx) === 15) {
        clampBox(g, x, plate, d, x, Math.max(plate, h - 2), d + 2, P.ashDarkFlat);
      }
    }
    clampBox(g, x, Math.max(plate, h - 2), mainCz, x, h + rib, d + over, col);
    clampBox(g, x, Math.max(plate, h - 3), d + over - 1, x, h + 1, d + over, P.ashLightFlat);
  }
  // South T-wing roof ridge crest & decorative circular floral attic rose window
  clampBox(g, wingCx - 2, 144, mainCz, wingCx + 2, 146, d + over, P.emeraldRidge);
  clampBox(g, wingCx - 5, 118, d - 2, wingCx + 5, 128, d + 2, P.ashDarkFlat);
  clampBox(g, wingCx - 3, 120, d - 1, wingCx + 3, 126, d + 1, P.skylightGlow, 'emissive_glass');
  clampBox(g, wingCx, 120, d, wingCx, 126, d + 2, P.brass, 'forged_metal');
  clampBox(g, wingCx - 3, 123, d, wingCx + 3, 123, d + 2, P.brass, 'forged_metal');

  // Glazed botanical skylight lantern cupola crowning the T-wing roof intersection (x = 76..110, z = 40..64, y = 144..165)
  clampBox(g, 78, 140, 42, 108, 154, 62, P.ashDarkFlat);
  clampBox(g, 81, 144, 41, 105, 152, 63, P.skylightGlow, 'emissive_glass');
  clampBox(g, 77, 144, 45, 109, 152, 59, P.skylightGlow, 'emissive_glass');
  for (const mx of [85, 93, 101]) {
    clampBox(g, mx, 143, 41, mx, 153, 63, P.ashLightFlat);
  }
  for (let dz = 0; dz <= 12; dz += 1) {
    const sh = 154 + Math.round(7 * (1 - dz / 12));
    clampBox(g, 76, sh - 1, mainCz - dz, 110, sh, mainCz + dz, P.emeraldRoof);
  }
  clampBox(g, 76, 161, mainCz - 1, 110, 162, mainCz + 1, P.emeraldRidge);
  // Central brass botanical finial spire reaching y = 165
  clampBox(g, wingCx, 161, mainCz, wingCx, 165, mainCz, P.brassBright, 'forged_metal');
  clampBox(g, wingCx - 2, 163, mainCz, wingCx + 2, 163, mainCz, P.brass, 'forged_metal');

  // Re-assert clear portals and hollow chimney flue after roof construction
  g.clearBox(77, grade + 1, d - 6, 108, 52, d + 5);
  g.clearBox(120, grade + 1, c - 4, 143, 50, c + 6);
  g.clearBox(40, 16, 14, 46, 160, 20);

  // =========================================================================
  // 8. EMERALD-AND-IVORY STRIPED BOUTIQUE AWNINGS (`clothParts`)
  // =========================================================================
  // Central South T-wing pavilion entrance emerald-and-ivory striped canopy (6 stripes)
  for (let i = 0; i < 6; i += 1) {
    const sx = 72.5 + i * 8.2;
    clothSpecs.push({
      pos: [sx, 53.5, d + 7.2],
      size: [0.52, 0.9],
      rotation: [0.46, 0, 0],
      tint: i % 2 === 0 ? P.awningEmerald : P.awningIvory,
      pin: 'top',
      amplitude: 0.032,
    });
  }
  // West main bay storefront emerald-and-ivory striped awning (4 stripes)
  for (let i = 0; i < 4; i += 1) {
    const sx = 25.5 + i * 8.4;
    clothSpecs.push({
      pos: [sx, 52.5, MAIN_Z1 + 6.8],
      size: [0.53, 0.88],
      rotation: [0.46, 0, 0],
      tint: i % 2 === 0 ? P.awningEmerald : P.awningIvory,
      pin: 'top',
      amplitude: 0.032,
    });
  }
  // East main bay storefront emerald-and-ivory striped awning (4 stripes)
  for (let i = 0; i < 4; i += 1) {
    const sx = 135.5 + i * 8.4;
    clothSpecs.push({
      pos: [sx, 52.5, MAIN_Z1 + 6.8],
      size: [0.53, 0.88],
      rotation: [0.46, 0, 0],
      tint: i % 2 === 0 ? P.awningEmerald : P.awningIvory,
      pin: 'top',
      amplitude: 0.032,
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

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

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
