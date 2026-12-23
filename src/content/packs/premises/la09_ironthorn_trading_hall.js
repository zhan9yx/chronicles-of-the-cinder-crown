/**
 * @file src/content/packs/premises/la09_ironthorn_trading_hall.js
 * Skill 15 Mastercraft standalone building module for LA09 Premises (Seat 10):
 * `c1_prem_ironthorn_fur_armory_trading_hall` (铁荆厚松木皮毛军械商行 / Ironthorn Fur Armory Trading Hall).
 *
 * Northern T-wing black-basalt and heavy red-pine log/timber fur and armory trading hall:
 * - Grounded black-basalt foundation pad and stepped plinth from y = 0 to grade with
 *   basalt cellar vents, front entry steps, side timber fur/weapon yard aprons, and bollards.
 * - Heavy dressed black-basalt lower dado, alternating corner quoins, stepped pilasters,
 *   and thick horizontal red-pine log courses with notched corner crowns on 1F.
 * - Jetty-corbelled heavy red-pine timber-framed 2F loft with diagonal bracing, vertical
 *   board-and-batten relief, and steep snow-shedding intersecting T-wing slate gable roofs
 *   with dormers and forged-iron finials.
 * - Narrow windproof deeply recessed mullion windows (`glassPanes`) with beveled basalt
 *   sills, storm lintels, and iron-strapped pine shutters on all four facades.
 * - Crossed forged-iron halberd hanging signboard mounted on an ironthorn scroll bracket
 *   at the front T-wing corner, plus wool banner pennants (`clothParts`).
 * - Stone hearth on the north wall with a TRUE hollow unobstructed vertical chimney flue
 *   rising straight through the chimney crown (zero baked static fire or smoke).
 * - Walkable 2-story interior: ground fur and armory showroom with trading counter, weapon
 *   racks, draped pelt racks, and front vestibule; east pine staircase; and 2F merchant
 *   loft with accounting desk, pelt archive bay, and fur bale storage.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_ironthorn_fur_armory_trading_hall';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 215; // 13.4375m (~13.44m)
const DIM_Y = 169; // 10.5625m (~10.56m)
const DIM_Z = 150; // 9.375m

export const facadePlan = Object.freeze({
  a: 16,
  b: 198,
  c: 16,
  d: 126,
  grade: 10,
  plate: 108,
});

// T-wing coordinates:
// Main East-West bar: x = 16..198, z = 16..88
// Projecting South-facing central T-stem: x = 66..148, z = 88..126
const MAIN_Z1 = 88;
const STEM_X0 = 66;
const STEM_X1 = 148;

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
      id: 'ground_fur_armory_showroom',
      name: '一楼皮毛与军械正厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 192, y0: 11, y1: 59, z0: 22, z1: 82 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_front_trading_vestibule',
      name: '一楼南翼前厅展陈区',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 72, x1: 142, y0: 11, y1: 59, z0: 83, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_merchant_loft',
      name: '二楼商行掌柜阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 192, y0: 63, y1: 107, z0: 22, z1: 82 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_front_pelt_archive_bay',
      name: '二楼南翼皮毛货栈阁间',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 72, x1: 142, y0: 63, y1: 107, z0: 83, z1: 120 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 168, x1: 190, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 28, z1: 80 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_front_trading_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(27 * VOXEL_SIZE),
      clearHeightMeters: r3(44 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 94, x1: 120, y0: 11, y1: 54, z0: 120, z1: 132 }),
    }),
    Object.freeze({
      id: 'rear_cargo_loading_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 148, x1: 171, y0: 11, y1: 52, z0: 12, z1: 22 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_hearth_chimney_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 42, x1: 64, y0: 11, y1: 38, z0: 14, z1: 30 }),
      boundsVoxels: Object.freeze({ x0: 50, x1: 56, y0: 16, y1: 168, z0: 14, z1: 20 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铁荆厚松木皮毛军械商行',
  nameZh: '铁荆厚松木皮毛军械商行',
  nameEn: 'Ironthorn Fur Armory Trading Hall',
  lore: '坐落于北境商道的T翼双层黑玄武岩隅石与厚红松原木皮毛军械商行，立面设防风深凹窄格棂窗与交叉锻铁戟悬招，北墙筑有贯通烟囱顶冠的真实中空石壁炉烟道，内含皮毛军械正厅与二楼掌柜阁楼。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  premisesCategory: 'fur_armory_trading_hall',
  polityId: 'ironthorn_march',
  stories: 2,
  footprintW: r4(DIM_X * VOXEL_SIZE),
  footprintD: r4(DIM_Z * VOXEL_SIZE),
  wallHeightM: r4(DIM_Y * VOXEL_SIZE),
  roofStyle: 'intersecting_steep_gable',
  massingTopology: 'T_wing',
  wingSide: 'center',
  signatureFeature: 'crossed_iron_halberd_sign_and_basalt_quoin_red_pine_logs',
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
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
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

// Narrow windproof deep-recessed mullion window (1F basalt & red-pine log wall)
function addWindproofMullionWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 3, v1, u1] : [u1, v1, plane + sign * 3];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Deeply recessed warm amber glass at d = -5 (windproof deep reveal)
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, 'emissive_glass');

  // Heavy pine inner frame and iron-reinforced narrow cross-mullions at d = -4..-2
  const vMid = Math.round((vBase + v1) * 0.5);
  const vUpper = Math.round(vBase + height * 0.72);
  stamp(u0, vBase, -4, u0 + 1, v1, -1, P.pineDarkFlat);
  stamp(u1 - 1, vBase, -4, u1, v1, -1, P.pineDarkFlat);
  stamp(u0, vBase, -4, u1, vBase + 1, -1, P.pineDarkFlat);
  stamp(u0, v1 - 1, -4, u1, v1, -1, P.pineDarkFlat);
  stamp(uCenter, vBase, -4, uCenter, v1, -2, P.iron, 'forged_metal');
  stamp(u0 + 1, vMid, -4, u1 - 1, vMid, -2, P.iron, 'forged_metal');
  stamp(u0 + 1, vUpper, -4, u1 - 1, vUpper, -3, P.pineDarkFlat);

  // Thick beveled basalt jambs, projecting stone sill, and heavy timber storm hood
  stamp(u0 - 3, vBase, -2, u0 - 1, v1, 3, P.basaltQuoin);
  stamp(u1 + 1, vBase, -2, u1 + 3, v1, 3, P.basaltQuoin);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 4, P.basaltLight);
  stamp(u0 - 3, vBase - 5, 1, u0 - 1, vBase - 3, 3, P.basaltMidFlat);
  stamp(u1 + 1, vBase - 5, 1, u1 + 3, vBase - 3, 3, P.basaltMidFlat);

  // Storm-hood red-pine lintel with iron bracket straps and keystone
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 3, 4, P.pineDarkFlat);
  stamp(u0 - 3, v1 + 4, 1, u1 + 3, v1 + 5, 3, P.basaltLight);
  stamp(uCenter - 2, v1 + 1, 2, uCenter + 2, v1 + 5, 5, P.basaltAccent);
  stamp(u0 - 2, v1 + 1, 4, u0 - 1, v1 + 3, 5, P.iron, 'forged_metal');
  stamp(u1 + 1, v1 + 1, 4, u1 + 2, v1 + 3, 5, P.iron, 'forged_metal');

  // Heavy iron-strapped storm shutters folded open alongside the jambs
  const shutterW = 4;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 3 - shutterW : u1 + 4;
    const su1 = dir < 0 ? u0 - 4 : u1 + 3 + shutterW;
    stamp(su0, vBase + 1, 1, su1, v1 - 1, 2, P.shutterPine);
    stamp(su0, vBase + 3, 3, su1, vBase + 4, 3, P.iron, 'forged_metal');
    stamp(su0, v1 - 4, 3, su1, v1 - 3, 3, P.iron, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -3.2,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffd996,
  });
}

// 2F narrow northern loft casement window with iron-bound shutters & timber storm gablet
function addUpperLoftWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 3, v1, u1] : [u1, v1, plane + sign * 3];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Recessed warm loft glass at d = -5
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, 'emissive_glass');

  // Narrow cross-mullions at d = -4..-2
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, -4, uCenter, v1, -2, P.iron, 'forged_metal');
  stamp(u0, vMid, -4, u1, vMid, -2, P.iron, 'forged_metal');

  // Heavy red-pine surround, corbelled sill & pitched timber rain hood
  stamp(u0 - 2, vBase, -2, u0, v1, 3, P.pineDarkFlat);
  stamp(u1, vBase, -2, u1 + 2, v1, 3, P.pineDarkFlat);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 4, P.pineLightFlat);
  stamp(u0 - 2, vBase - 5, 1, u0, vBase - 3, 3, P.pineDarkFlat);
  stamp(u1, vBase - 5, 1, u1 + 2, vBase - 3, 3, P.pineDarkFlat);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 4, P.pineDarkFlat);
  stamp(u0 - 2, v1 + 3, 1, u1 + 2, v1 + 4, 3, P.slateRoofFlat);

  // Flanking pine storm shutters with iron hinge bands
  const shutterW = 4;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 2, P.shutterPine);
    stamp(su0, vBase + 2, 3, su1, vBase + 3, 3, P.iron, 'forged_metal');
    stamp(su0, v1 - 3, 3, su1, v1 - 2, 3, P.iron, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffd584,
  });
}

// Heavy alternating black-basalt corner quoins
function addBasaltCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 9 : 6;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(
      Math.min(ua, ub),
      y,
      1,
      Math.max(ua, ub),
      y + 3,
      longCourse ? 4 : 3,
      longCourse ? P.basaltQuoin : P.basaltMidFlat
    );
  }
}

// Heavy horizontal red-pine log courses with deep 2-voxel chinked seam relief (y = 24..57)
function addRedPineLogCourses(stamp, u0, u1, y0, y1, P) {
  for (let y = y0; y <= y1 - 4; y += 5) {
    const alt = Math.floor((y - y0) / 5) % 2 === 0;
    // Projecting rounded log belly at d = 1..2; recessed chinked mortar/bark groove at y+4 stays at d = 0
    stamp(u0 + 2, y, 1, u1 - 2, y + 2, 2, alt ? P.redPineWall : P.redPineRich);
    stamp(u0 + 2, y + 3, 1, u1 - 2, y + 3, 1, P.pineDarkFlat);
  }
  // Vertical forged-iron tie-rods and log-wall tension plates every 22 voxels
  for (let u = u0 + 18; u <= u1 - 18; u += 22) {
    stamp(u, y0, 2, u + 1, y1, 3, P.pineDarkFlat);
    stamp(u - 1, y0 + 10, 3, u + 2, y0 + 12, 4, P.iron, 'forged_metal');
    stamp(u - 1, y1 - 10, 3, u + 2, y1 - 8, 4, P.iron, 'forged_metal');
  }
}

// Projecting heavy red-pine timber frame & northern diagonal bracing on 2F (y = 64..103)
function addNorthernTimberFrame(stamp, u0, u1, y0, y1, studStep, P) {
  const yMid = Math.round((y0 + y1) * 0.5);
  // Sill, mid-girt, and wall-plate beams projecting d = 3
  stamp(u0, y0, 1, u1, y0 + 2, 3, P.pineDarkFlat);
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 3, P.pineDarkFlat);
  stamp(u0, y1 - 2, 1, u1, y1, 3, P.pineDarkFlat);

  // Vertical board-and-batten rib relief across the red-pine cladding (d = 1..2 every 5 voxels)
  for (let u = u0 + 4; u <= u1 - 4; u += 5) {
    stamp(u, y0 + 3, 1, u + 1, y1 - 3, 2, P.redPineRich);
  }

  // Heavy structural vertical timber posts (d = 1..3)
  const studs = [];
  for (let u = u0 + 2; u <= u1 - 2; u += studStep) {
    studs.push(u);
    stamp(u - 1, y0, 1, u + 1, y1, 3, P.pineDarkFlat);
  }
  if (studs[studs.length - 1] < u1 - 5) {
    stamp(u1 - 2, y0, 1, u1, y1, 3, P.pineDarkFlat);
  }

  // Diagonal timber knee braces in lower 2F bays
  for (let idx = 0; idx < studs.length - 1; idx += 1) {
    const sa = studs[idx];
    const sb = studs[idx + 1];
    const span = sb - sa;
    if (span < 8) continue;
    const diagH = yMid - y0 - 2;
    const steps = Math.min(span - 2, diagH);
    const dir = idx % 2 === 0 ? 1 : -1;
    for (let s = 0; s <= steps; s += 2) {
      const su =
        dir > 0
          ? sa + 1 + Math.round((s / steps) * (span - 3))
          : sb - 1 - Math.round((s / steps) * (span - 3));
      const sv = y0 + 2 + Math.round((s / steps) * (diagH - 2));
      stamp(Math.max(u0, su - 1), sv, 1, Math.min(u1, su + 1), Math.min(yMid, sv + 1), 3, P.pineDarkFlat);
    }
  }
}

// Heavy red-pine jetty bressummer cornice with carved corbels & iron bolts
function addPineJettyCornice(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.basaltLight);
  stamp(u0, y + 2, 1, u1, y + 4, 4, P.pineDarkFlat);
  stamp(u0, y + 5, 1, u1, y + 5, 3, P.pineLightFlat);
  for (let u = u0 + 3; u <= u1 - 3; u += 7) {
    stamp(u - 1, y - 3, 1, u + 1, y + 1, 4, P.pineDarkFlat);
    stamp(u, y - 4, 1, u, y - 2, 3, P.pineLightFlat);
    stamp(u, y + 3, 4, u, y + 3, 4, P.iron, 'forged_metal');
  }
}

// Blind basalt relieving arch with ironthorn crest shield for solid 1F bays
function addBasaltBlindArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 3, P.basaltQuoin);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 3, P.basaltQuoin);
  stamp(u0 - 3, vBase - 2, 1, u1 + 3, vBase - 1, 4, P.basaltLight);
  for (let v = vBase + 4; v <= v1 - 4; v += 5) {
    stamp(u0, v, 1, u1, v + 1, 2, P.pineDarkFlat);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 3, 2, uCenter + 2, vm + 3, 4, P.iron, 'forged_metal');
  stamp(uCenter - 1, vm - 2, 4, uCenter + 1, vm + 2, 5, P.brass, 'forged_metal');
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.basaltQuoin,
      joint: P.mortarDark,
      key: P.basaltAccent,
    });
  }
}

// Iron-bound armory supply crate (grounded at baseY)
function addArmoryCrate(g, x0, baseY, z0, w, h, d, P) {
  clampBox(g, x0, baseY, z0, x0 + w, baseY + h, z0 + d, P.cratePine);
  clampBox(g, x0, baseY, z0, x0 + w, baseY + 1, z0 + d, P.pineDarkFlat);
  clampBox(g, x0, baseY + h - 1, z0, x0 + w, baseY + h, z0 + d, P.pineDarkFlat);
  clampBox(g, x0, baseY, z0, x0 + 1, baseY + h, z0 + 1, P.iron, 'forged_metal');
  clampBox(g, x0 + w - 1, baseY, z0, x0 + w, baseY + h, z0 + 1, P.iron, 'forged_metal');
  clampBox(g, x0, baseY, z0 + d - 1, x0 + 1, baseY + h, z0 + d, P.iron, 'forged_metal');
  clampBox(g, x0 + w - 1, baseY, z0 + d - 1, x0 + w, baseY + h, z0 + d, P.iron, 'forged_metal');
}

// Iron-hooped northern oil/salt barrel (grounded at baseY)
function addIronBarrel(g, cx, baseY, cz, r, h, P) {
  clampBox(g, cx - r, baseY, cz - r, cx + r, baseY + h, cz + r, P.barrelWood);
  for (const dx of [-r, r]) {
    for (const dz of [-r, r]) {
      g.clearBox(cx + dx, baseY, cz + dz, cx + dx, baseY + h, cz + dz);
    }
  }
  clampBox(g, cx - r, baseY + 2, cz - r + 1, cx + r, baseY + 3, cz + r - 1, P.iron, 'forged_metal');
  clampBox(g, cx - r + 1, baseY + 2, cz - r, cx + r - 1, baseY + 3, cz + r, P.iron, 'forged_metal');
  clampBox(g, cx - r, baseY + h - 3, cz - r + 1, cx + r, baseY + h - 2, cz + r - 1, P.iron, 'forged_metal');
  clampBox(g, cx - r + 1, baseY + h - 3, cz - r, cx + r - 1, baseY + h - 2, cz + r, P.iron, 'forged_metal');
}

// Timber fur-drying and pelt display rack (grounded at baseY)
function addPeltRack(g, x0, baseY, z0, width, P) {
  clampBox(g, x0, baseY, z0 - 2, x0 + 2, baseY + 22, z0 + 2, P.pineDarkFlat);
  clampBox(g, x0 + width - 2, baseY, z0 - 2, x0 + width, baseY + 22, z0 + 2, P.pineDarkFlat);
  clampBox(g, x0 - 2, baseY + 19, z0 - 1, x0 + width + 2, baseY + 21, z0 + 1, P.pineLightFlat);
  // Three draped northern furs (wolf grey, snow pelt, auburn fox)
  const peltW = Math.max(4, Math.floor((width - 8) / 3));
  const pelts = [P.furWolf, P.furSnow, P.furFox];
  for (let i = 0; i < 3; i += 1) {
    const px = x0 + 3 + i * (peltW + 1);
    clampBox(g, px, baseY + 6, z0 - 2, px + peltW - 1, baseY + 20, z0 + 2, pelts[i]);
  }
}

// Armory standing polearm and shield rack (grounded at baseY)
function addWeaponRack(g, x0, baseY, z0, width, P) {
  clampBox(g, x0, baseY, z0, x0 + width, baseY + 2, z0 + 5, P.pineDarkFlat);
  clampBox(g, x0, baseY + 2, z0, x0 + 1, baseY + 22, z0 + 2, P.pineDarkFlat);
  clampBox(g, x0 + width - 1, baseY + 2, z0, x0 + width, baseY + 22, z0 + 2, P.pineDarkFlat);
  clampBox(g, x0, baseY + 14, z0 + 1, x0 + width, baseY + 15, z0 + 2, P.pineLightFlat);
  // Standing iron halberds and broadswords
  for (let sx = x0 + 4; sx <= x0 + width - 4; sx += 5) {
    clampBox(g, sx, baseY + 3, z0 + 2, sx, baseY + 24, z0 + 2, P.pineLightFlat);
    clampBox(g, sx - 1, baseY + 21, z0 + 2, sx + 1, baseY + 27, z0 + 2, P.steelBright, 'forged_metal');
  }
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    // Black basalt masonry and quoins
    basaltDeep: coarsePaint('ashlar', 0x262930, 4),
    basaltWall: coarsePaint('ashlar', 0x343942, 4),
    basaltMidFlat: 0x3b414c,
    basaltQuoin: 0x525a68,
    basaltLight: 0x6c7584,
    basaltAccent: 0x8a93a3,
    cobbleApron: coarsePaint('ashlar', 0x4b515c, 4),
    mortarDark: 0x1e2126,
    sootLining: 0x1b1d20,
    // Heavy northern red-pine logs & timber
    redPineWall: coarsePaint('timber', 0x7c4128, 4),
    redPineRich: coarsePaint('timber', 0x8f4c2f, 4),
    redPineLoft: coarsePaint('timber', 0x6d3b26, 4),
    pineDarkFlat: 0x3b2217,
    pineLightFlat: 0xa4623d,
    pinePlank: coarsePaint('timber', 0x8c5534, 4),
    cratePine: coarsePaint('timber', 0xa67448, 4),
    barrelWood: 0x593420,
    shutterPine: 0x2f3b33,
    // Steep snow-shedding slate-shingle roof
    slateRoof: coarsePaint('tile', 0x2c333d, 4),
    slateRoofAlt: coarsePaint('tile', 0x3a4350, 4),
    slateRoofFlat: 0x333b47,
    slateRidge: 0x1f242c,
    // Armory metals & ironthorn trim
    iron: 0x252a31,
    ironMid: 0x444c57,
    steelBright: 0x9aa6b4,
    brass: 0xc5933c,
    brassBright: 0xdfb156,
    // Furs, pelts, wool banners & trade goods
    furWolf: 0x787c82,
    furSnow: 0xe6e3dc,
    furFox: 0xb6592d,
    furBear: 0x452d21,
    bannerCrimson: 0x8f2428,
    bannerForest: 0x274d3b,
    parchment: 0xe2d2ad,
    leatherDark: 0x542c1d,
    // Warm recessed windows & lanterns (zero fire or smoke in chimney)
    windowGlow: 0xffd27d,
    lanternGlow: 0xffe4a0,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED BLACK-BASALT FOUNDATION PAD & T-WING PLINTH (y = 0..10)
  // =========================================================================
  // Full grounded basalt apron covering entire footprint (x = 0..214, z = 0..149)
  clampBox(g, 0, 0, 0, DIM_X - 1, 2, DIM_Z - 1, P.basaltDeep);
  // Raised northern cobble trade apron
  clampBox(g, 4, 2, 4, DIM_X - 5, 5, DIM_Z - 5, P.cobbleApron);
  // Heavy black-basalt plinth directly beneath the T-wing footprint (y = 0..10)
  clampBox(g, a - 4, 0, c - 4, b + 4, grade, MAIN_Z1 + 4, P.basaltWall);
  clampBox(g, STEM_X0 - 4, 0, MAIN_Z1, STEM_X1 + 4, grade, d + 4, P.basaltWall);

  // Front T-stem grand basalt entry steps (x = 84..130, z = 127..146)
  clampBox(g, 84, 0, d + 1, 130, grade, 134, P.basaltWall);
  clampBox(g, 86, 0, 135, 128, 7, 140, P.basaltQuoin);
  clampBox(g, 88, 0, 141, 126, 4, 146, P.cobbleApron);
  // Flanking basalt step cheek walls with ironthorn finials
  for (const cx of [82, 132]) {
    clampBox(g, cx - 2, 2, d + 1, cx + 2, 13, 144, P.basaltQuoin);
    clampBox(g, cx - 1, 14, 141, cx + 1, 16, 143, P.iron, 'forged_metal');
  }

  // Side recessed courtyard aprons on left and right of T-stem (y = 0..7)
  clampBox(g, a - 2, 0, MAIN_Z1 + 2, STEM_X0 - 4, 7, d, P.cobbleApron);
  clampBox(g, STEM_X1 + 4, 0, MAIN_Z1 + 2, b + 2, 7, d, P.cobbleApron);

  // Corner black-basalt bollards with iron caps
  for (const [bx, bz] of [
    [10, 142],
    [60, 142],
    [154, 142],
    [204, 142],
    [10, 10],
    [204, 10],
  ]) {
    clampBox(g, bx - 2, 2, bz - 2, bx + 2, 11, bz + 2, P.basaltQuoin);
    clampBox(g, bx - 1, 12, bz - 1, bx + 1, 14, bz + 1, P.iron, 'forged_metal');
  }

  // Iron-grated basalt cellar vents in the plinth skirt
  for (const ax of [38, 86, 128, 178]) {
    g.clearBox(ax - 5, 2, c - 4, ax + 5, 7, c);
    clampBox(g, ax - 6, 7, c - 4, ax + 6, 8, c, P.basaltLight);
    clampBox(g, ax - 2, 2, c - 3, ax - 2, 7, c - 3, P.iron, 'forged_metal');
    clampBox(g, ax + 2, 2, c - 3, ax + 2, 7, c - 3, P.iron, 'forged_metal');
  }
  for (const az of [36, 68]) {
    g.clearBox(a - 4, 2, az - 5, a, 7, az + 5);
    clampBox(g, a - 4, 7, az - 6, a, 8, az + 6, P.basaltLight);
    clampBox(g, a - 3, 2, az, a - 3, 7, az, P.iron, 'forged_metal');
    g.clearBox(b, 2, az - 5, b + 4, 7, az + 5);
    clampBox(g, b, 7, az - 6, b + 4, 8, az + 6, P.basaltLight);
    clampBox(g, b + 3, 2, az, b + 3, 7, az, P.iron, 'forged_metal');
  }

  // =========================================================================
  // 2. T-WING TWO-STORY SHELL: BASALT DADO + RED-PINE LOGS (1F) & TIMBER (2F)
  // =========================================================================
  // 1F Lower black-basalt dado shell (y = 10..23)
  clampBox(g, a, grade, c, b, 23, MAIN_Z1, P.basaltWall);
  clampBox(g, STEM_X0, grade, MAIN_Z1, STEM_X1, 23, d, P.basaltWall);
  // 1F Heavy red-pine log exterior shell (y = 24..61)
  clampBox(g, a, 24, c, b, FLOOR2_Y - 1, MAIN_Z1, P.redPineWall);
  clampBox(g, STEM_X0, 24, MAIN_Z1, STEM_X1, FLOOR2_Y - 1, d, P.redPineWall);
  // 2F Heavy red-pine loft exterior shell (y = 62..108)
  clampBox(g, a, FLOOR2_Y, c, b, plate, MAIN_Z1, P.redPineLoft);
  clampBox(g, STEM_X0, FLOOR2_Y, MAIN_Z1, STEM_X1, plate, d, P.redPineLoft);

  // Carve walkable 1F interior (wall thickness = 6 voxels)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, MAIN_Z1 - 6);
  g.clearBox(STEM_X0 + 6, grade + 1, MAIN_Z1 - 6, STEM_X1 - 6, FLOOR2_Y - 3, d - 6);
  // Carve walkable 2F interior
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, MAIN_Z1 - 6);
  g.clearBox(STEM_X0 + 6, FLOOR2_Y + 1, MAIN_Z1 - 6, STEM_X1 - 6, plate - 1, d - 6);

  // 1F Floor finish: basalt flagstones and heavy red-pine planks
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      if (z > MAIN_Z1 - 6 && (x < STEM_X0 + 6 || x > STEM_X1 - 6)) continue;
      const alt = (Math.floor(x / 8) + Math.floor(z / 8)) % 2 === 0;
      const xMax = z > MAIN_Z1 - 6 ? STEM_X1 - 6 : b - 6;
      const zMax = x < STEM_X0 + 6 || x > STEM_X1 - 6 ? MAIN_Z1 - 6 : d - 6;
      clampBox(
        g,
        x,
        grade,
        z,
        Math.min(xMax, x + 7),
        grade,
        Math.min(zMax, z + 7),
        alt ? P.cobbleApron : P.pinePlank
      );
    }
  }

  // 2F Structural red-pine floor slab (y = 60..62) & exposed interior beams
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, MAIN_Z1 - 6, P.pinePlank);
  clampBox(g, STEM_X0 + 6, FLOOR2_Y - 2, MAIN_Z1 - 6, STEM_X1 - 6, FLOOR2_Y, d - 6, P.pinePlank);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    const zEnd = bx >= STEM_X0 + 6 && bx <= STEM_X1 - 6 ? d - 6 : MAIN_Z1 - 6;
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, zEnd, P.pineDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, zEnd, P.pineDarkFlat);
  }
  // Interior 1F structural red-pine posts on basalt plinth blocks
  for (const [px, pz] of [
    [76, 78],
    [138, 78],
    [76, 48],
    [138, 48],
  ]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 4, pz + 2, P.basaltQuoin);
    clampBox(g, px - 1, grade + 5, pz - 1, px + 1, FLOOR2_Y - 3, pz + 1, P.pineDarkFlat);
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF ON T-WING FACADES
  // =========================================================================
  const fFrontStem = wallFrame(g, 'front', d);
  const fFrontLeft = wallFrame(g, 'front', MAIN_Z1);
  const fFrontRight = wallFrame(g, 'front', MAIN_Z1);
  const fRear = wallFrame(g, 'rear', c);
  const fLeftMain = wallFrame(g, 'left', a);
  const fLeftStem = wallFrame(g, 'left', STEM_X0);
  const fRightMain = wallFrame(g, 'right', b);
  const fRightStem = wallFrame(g, 'right', STEM_X1);

  const segments = [
    [fFrontStem, STEM_X0, STEM_X1],
    [fFrontLeft, a, STEM_X0],
    [fFrontRight, STEM_X1, b],
    [fRear, a, b],
    [fLeftMain, c, MAIN_Z1],
    [fLeftStem, MAIN_Z1, d],
    [fRightMain, c, MAIN_Z1],
    [fRightStem, MAIN_Z1, d],
  ];

  for (const [stamp, u0, u1] of segments) {
    // Heavy black-basalt base coping & water-table molding (y = 10..23)
    stamp(u0, grade, 1, u1, grade + 4, 3, P.basaltWall);
    stamp(u0, grade + 5, 1, u1, grade + 6, 4, P.basaltLight);
    stamp(u0, 22, 1, u1, 23, 3, P.basaltLight);
    // Horizontal red-pine log courses with deep chinked seams (y = 24..57)
    addRedPineLogCourses(stamp, u0, u1, 24, 57, P);
    // Heavy carved red-pine jetty cornice between 1F and 2F (y = 58..63)
    addPineJettyCornice(stamp, u0, u1, 58, P);
    // 2F Northern timber frame, board-and-batten ribs & diagonal braces (y = 64..103)
    addNorthernTimberFrame(stamp, u0, u1, 64, 103, 12, P);
    // Corbelled upper eave cornice (y = 103..107)
    addPineJettyCornice(stamp, u0, u1, 103, P);
    // Massive alternating black-basalt corner quoins on 1F (y = 16..56)
    addBasaltCornerQuoins(stamp, u0, 1, grade + 6, 56, P);
    addBasaltCornerQuoins(stamp, u1, -1, grade + 6, 56, P);
  }

  // --- FRONT (SOUTH) CENTRAL T-STEM (z = 126, x = 66..148) ---
  for (const px of [78, 136]) {
    steppedPier(fFrontStem, {
      center: px,
      base: grade,
      spring: 57,
      half: 3,
      stone: P.basaltQuoin,
      trim: P.basaltMidFlat,
    });
  }
  // Grand northern trading hall entrance portal (clear x = 94..120, y = 11..54)
  g.clearBox(94, grade + 1, d - 6, 120, 54, d + 5);
  archRing(fFrontStem, {
    center: 107,
    spring: 40,
    radius: 13,
    thickness: 3,
    depth: 5,
    stone: P.basaltQuoin,
    joint: P.mortarDark,
    key: P.basaltAccent,
  });
  fFrontStem(91, grade + 1, -2, 93, 54, 4, P.basaltQuoin);
  fFrontStem(121, grade + 1, -2, 123, 54, 4, P.basaltQuoin);
  // Heavy iron-studded open red-pine double door leaves tucked inside the portal
  clampBox(g, 94, grade + 1, d - 5, 95, 44, d - 1, P.pineDarkFlat);
  clampBox(g, 119, grade + 1, d - 5, 120, 44, d - 1, P.pineDarkFlat);
  // Flanking forged-iron entrance lanterns
  addWallLantern(g, 89, 53, d + 5, P.brass, P.iron, P.lanternGlow);
  addWallLantern(g, 125, 53, d + 5, P.brass, P.iron, P.lanternGlow);
  // 2F narrow windproof loft casement windows on front T-stem
  addUpperLoftWindow(g, fFrontStem, 'front', d, 88, 72, 6, 22, P, glassSpecs);
  addUpperLoftWindow(g, fFrontStem, 'front', d, 126, 72, 6, 22, P, glassSpecs);

  // --- FRONT (SOUTH) LEFT & RIGHT RECESSED WINGS (z = 88) ---
  steppedPier(fFrontLeft, {
    center: 26,
    base: grade,
    spring: 57,
    half: 3,
    stone: P.basaltQuoin,
    trim: P.basaltMidFlat,
  });
  addWindproofMullionWindow(g, fFrontLeft, 'front', MAIN_Z1, 45, 22, 7, 26, P, glassSpecs);
  addUpperLoftWindow(g, fFrontLeft, 'front', MAIN_Z1, 45, 72, 6, 22, P, glassSpecs);

  steppedPier(fFrontRight, {
    center: 188,
    base: grade,
    spring: 57,
    half: 3,
    stone: P.basaltQuoin,
    trim: P.basaltMidFlat,
  });
  addWindproofMullionWindow(g, fFrontRight, 'front', MAIN_Z1, 170, 22, 7, 26, P, glassSpecs);
  addUpperLoftWindow(g, fFrontRight, 'front', MAIN_Z1, 170, 72, 6, 22, P, glassSpecs);

  // --- LEFT (WEST) MAIN WALL (x = 16, z = 16..88) & T-STEM LEFT WALL (x = 66, z = 88..126) ---
  for (const pz of [26, 52, 78]) {
    steppedPier(fLeftMain, {
      center: pz,
      base: grade,
      spring: 57,
      half: 3,
      stone: P.basaltQuoin,
      trim: P.basaltMidFlat,
    });
  }
  addWindproofMullionWindow(g, fLeftMain, 'left', a, 39, 22, 6, 26, P, glassSpecs);
  addWindproofMullionWindow(g, fLeftMain, 'left', a, 65, 22, 6, 26, P, glassSpecs);
  addUpperLoftWindow(g, fLeftMain, 'left', a, 39, 72, 6, 22, P, glassSpecs);
  addUpperLoftWindow(g, fLeftMain, 'left', a, 65, 72, 6, 22, P, glassSpecs);

  addWindproofMullionWindow(g, fLeftStem, 'left', STEM_X0, 107, 22, 6, 26, P, glassSpecs);
  addUpperLoftWindow(g, fLeftStem, 'left', STEM_X0, 107, 72, 5, 22, P, glassSpecs);

  // --- RIGHT (EAST) MAIN WALL (x = 198, z = 16..88) & T-STEM RIGHT WALL (x = 148, z = 88..126) ---
  for (const pz of [26, 52, 78]) {
    steppedPier(fRightMain, {
      center: pz,
      base: grade,
      spring: 57,
      half: 3,
      stone: P.basaltQuoin,
      trim: P.basaltMidFlat,
    });
  }
  addWindproofMullionWindow(g, fRightMain, 'right', b, 39, 22, 6, 26, P, glassSpecs);
  addBasaltBlindArch(fRightMain, 65, 22, 6, 26, P);
  addUpperLoftWindow(g, fRightMain, 'right', b, 39, 72, 6, 22, P, glassSpecs);
  addUpperLoftWindow(g, fRightMain, 'right', b, 65, 72, 6, 22, P, glassSpecs);

  addWindproofMullionWindow(g, fRightStem, 'right', STEM_X1, 107, 22, 6, 26, P, glassSpecs);
  addUpperLoftWindow(g, fRightStem, 'right', STEM_X1, 107, 72, 5, 22, P, glassSpecs);

  // --- REAR (NORTH) WALL (z = 16, x = 16..198) ---
  for (const px of [28, 78, 130, 186]) {
    steppedPier(fRear, {
      center: px,
      base: grade,
      spring: 57,
      half: 3,
      stone: P.basaltQuoin,
      trim: P.basaltMidFlat,
    });
  }
  // Rear cargo loading portal (clear x = 148..171, y = 11..52)
  g.clearBox(148, grade + 1, c - 4, 171, 52, c + 6);
  archRing(fRear, {
    center: 160,
    spring: 40,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.basaltQuoin,
    joint: P.mortarDark,
    key: P.basaltAccent,
  });
  addWindproofMullionWindow(g, fRear, 'rear', c, 104, 22, 7, 26, P, glassSpecs);
  addBasaltBlindArch(fRear, 34, 22, 5, 24, P);
  addUpperLoftWindow(g, fRear, 'rear', c, 104, 72, 6, 22, P, glassSpecs);
  addUpperLoftWindow(g, fRear, 'rear', c, 160, 72, 6, 22, P, glassSpecs);
  addUpperLoftWindow(g, fRear, 'rear', c, 34, 72, 5, 22, P, glassSpecs);

  // =========================================================================
  // 4. CROSSED IRON HALBERD HANGING SIGNBOARD (FRONT T-WING CORNER SIGNATURE)
  // =========================================================================
  // Mounted prominently at the front-east corner of the T-stem (x = 148, z = 126, y = 58..88)
  // Heavy ironthorn wall anchor plate bolted into basalt quoins and corner post
  clampBox(g, STEM_X1 + 1, 60, d - 2, STEM_X1 + 2, 86, d + 2, P.iron, 'forged_metal');
  // Projecting forged-iron horizontal arm extending east into front courtyard (x = 149..180)
  clampBox(g, STEM_X1 + 2, 83, d - 1, STEM_X1 + 32, 85, d + 1, P.iron, 'forged_metal');
  // Ironthorn diagonal forged scroll brace supporting the arm from below
  for (let s = 0; s <= 18; s += 1) {
    const sx = STEM_X1 + 2 + s;
    const sy = 65 + s;
    clampBox(g, sx, sy, d, sx + 1, sy + 1, d, P.iron, 'forged_metal');
  }
  // Thorned iron spear finial at outer tip of bracket
  clampBox(g, STEM_X1 + 33, 83, d, STEM_X1 + 36, 84, d, P.steelBright, 'forged_metal');
  clampBox(g, STEM_X1 + 29, 86, d, STEM_X1 + 31, 88, d, P.iron, 'forged_metal');
  // Twin forged suspension chains
  for (const cx of [STEM_X1 + 11, STEM_X1 + 25]) {
    clampBox(g, cx, 78, d, cx, 82, d, P.iron, 'forged_metal');
  }
  // Iron-framed dark red-pine trading hall plaque (x = 155..177, y = 60..77)
  clampBox(g, STEM_X1 + 7, 60, d - 1, STEM_X1 + 29, 77, d + 1, P.iron, 'forged_metal');
  clampBox(g, STEM_X1 + 9, 62, d, STEM_X1 + 27, 75, d, P.pineDarkFlat);
  // Sculpted 3D Crossed Iron Halberds proud on both front and back faces of signboard
  const hcx = STEM_X1 + 18;
  const hcy = 68;
  for (let s = -6; s <= 6; s += 1) {
    // Diagonal halberd shaft 1 (bottom-left to top-right)
    clampBox(g, hcx + s, hcy + s, d - 2, hcx + s, hcy + s, d + 2, P.steelBright, 'forged_metal');
    // Diagonal halberd shaft 2 (top-left to bottom-right)
    clampBox(g, hcx + s, hcy - s, d - 2, hcx + s, hcy - s, d + 2, P.steelBright, 'forged_metal');
  }
  // Crescent halberd axe blades & rear spikes at upper-left and upper-right ends
  clampBox(g, hcx - 8, hcy + 3, d - 2, hcx - 6, hcy + 6, d + 2, P.steelBright, 'forged_metal');
  clampBox(g, hcx + 6, hcy + 3, d - 2, hcx + 8, hcy + 6, d + 2, P.steelBright, 'forged_metal');
  // Brass ironthorn ring medallion at the halberd crossing center
  clampBox(g, hcx - 2, hcy - 2, d - 2, hcx + 2, hcy + 2, d + 2, P.brassBright, 'forged_metal');
  clampBox(g, hcx - 1, hcy - 1, d - 2, hcx + 1, hcy + 1, d + 2, P.iron, 'forged_metal');
  // Hanging corner lantern beneath the signboard bracket
  addWallLantern(g, STEM_X1 + 4, 62, d + 4, P.brass, P.iron, P.lanternGlow);

  // =========================================================================
  // 5. EXTERIOR NORTHERN COURTYARD FUR RACKS, ARMORY CRATES & BARRELS
  // =========================================================================
  // Left recessed courtyard fur-drying rack and weapon crates (grounded on apron y = 8)
  addPeltRack(g, 24, 8, 108, 28, P);
  addArmoryCrate(g, 22, 8, 91, 11, 9, 9, P);
  addArmoryCrate(g, 35, 8, 91, 10, 8, 9, P);
  addIronBarrel(g, 53, 8, 96, 4, 10, P);

  // Right recessed courtyard armory supply crates, barrels & covered trade bench
  addArmoryCrate(g, 156, 8, 91, 12, 9, 9, P);
  addArmoryCrate(g, 158, 17, 92, 8, 7, 8, P);
  addIronBarrel(g, 176, 8, 96, 4, 10, P);
  addIronBarrel(g, 186, 8, 96, 4, 10, P);
  addPeltRack(g, 162, 8, 112, 26, P);

  // =========================================================================
  // 6. WALKABLE 2-STORY INTERIOR: SHOWROOM, ARMORY RACKS, HEARTH & 2F LOFT
  // =========================================================================
  // 1F Heavy red-pine trading counter (x = 76..138, z = 54..62)
  clampBox(g, 76, grade + 1, 54, 138, grade + 12, 61, P.pineDarkFlat);
  clampBox(g, 75, grade + 13, 53, 139, grade + 14, 62, P.pinePlank);
  // Brass trading scale, parchment ledger, and bundled fur sample on counter
  clampBox(g, 92, grade + 15, 56, 96, grade + 15, 59, P.brass, 'forged_metal');
  clampBox(g, 94, grade + 16, 57, 94, grade + 20, 57, P.brass, 'forged_metal');
  clampBox(g, 90, grade + 20, 57, 98, grade + 20, 57, P.brassBright, 'forged_metal');
  clampBox(g, 106, grade + 15, 55, 115, grade + 15, 60, P.parchment);
  clampBox(g, 122, grade + 15, 55, 132, grade + 18, 60, P.furFox);

  // 1F Armory weapon racks along north and east showroom walls
  addWeaponRack(g, 74, grade + 1, 24, 34, P);
  addWeaponRack(g, 112, grade + 1, 24, 30, P);

  // 1F Interior fur & pelt display racks in west showroom and front vestibule
  addPeltRack(g, 28, grade + 1, 58, 32, P);
  addPeltRack(g, 76, grade + 1, 96, 22, P);
  // Armor display stand in front vestibule right side (x = 126..134, z = 96..104)
  clampBox(g, 128, grade + 1, 98, 132, grade + 3, 102, P.pineDarkFlat);
  clampBox(g, 130, grade + 4, 100, 130, grade + 20, 100, P.pineLightFlat);
  clampBox(g, 127, grade + 11, 99, 133, grade + 18, 101, P.ironMid, 'forged_metal');
  clampBox(g, 128, grade + 19, 99, 132, grade + 22, 101, P.steelBright, 'forged_metal');

  // Interior red-pine timber staircase along east wall (x = 170..190, z = 28..80, y = 10..62)
  g.clearBox(168, FLOOR2_Y - 2, 26, 191, FLOOR2_Y + 1, 78);
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 78 - s * 2;
    clampBox(g, 170, FLOOR1_Y + 1, sz - 1, 190, sy, sz, P.pinePlank);
    // Open west-side pine handrail & balusters
    clampBox(g, 169, sy + 1, sz, 170, sy + 10, sz, P.pineDarkFlat);
    clampBox(g, 169, sy + 10, sz - 1, 170, sy + 11, sz + 1, P.pineLightFlat);
  }
  // 2F stairwell balustrade
  clampBox(g, 167, FLOOR2_Y + 1, 26, 168, FLOOR2_Y + 12, 78, P.pineDarkFlat);
  for (let z = 30; z <= 74; z += 6) {
    g.clearBox(167, FLOOR2_Y + 3, z, 168, FLOOR2_Y + 10, z + 3);
  }

  // North stone hearth & chimney breast with TRUE HOLLOW UNOBSTRUCTED FLUE
  // (flue: x = 50..56, z = 14..20, y = 16..168; ZERO baked static fire or smoke!)
  clampBox(g, 42, grade + 1, 12, 64, 38, 28, P.basaltWall);
  // Carve deep soot-lined firebox opening facing south into showroom
  g.clearBox(47, grade + 2, 18, 59, 30, 30);
  // Clean basalt hearth curb and unlit iron grate (strictly NO fire/embers/smoke)
  clampBox(g, 44, grade + 1, 28, 62, grade + 2, 31, P.basaltLight);
  clampBox(g, 49, grade + 2, 22, 57, grade + 2, 25, P.iron, 'forged_metal');
  // Heavy basalt mantel shelf
  clampBox(g, 40, 32, 19, 66, 35, 30, P.basaltLight);
  // Rising basalt chimney stack straight through 2F and main roof to y = 165
  clampBox(g, 46, 38, 10, 60, 162, 24, P.basaltWall);
  // Corbelled basalt chimney crown at y = 161..166
  clampBox(g, 44, 161, 8, 62, 164, 26, P.basaltQuoin);
  clampBox(g, 45, 165, 9, 61, 166, 25, P.slateRidge);
  // Carve TRUE unobstructed hollow flue straight through chimney crown to open sky
  g.clearBox(50, 16, 14, 56, 168, 20);

  // 2F Merchant loft desk, iron strongbox, fur bale stacks & armory chests
  clampBox(g, 92, FLOOR2_Y + 1, 44, 122, FLOOR2_Y + 9, 60, P.pineDarkFlat);
  g.clearBox(95, FLOOR2_Y + 1, 47, 119, FLOOR2_Y + 7, 57);
  clampBox(g, 98, FLOOR2_Y + 10, 48, 114, FLOOR2_Y + 10, 56, P.parchment);
  // Iron strongbox beside desk
  clampBox(g, 126, FLOOR2_Y + 1, 46, 136, FLOOR2_Y + 8, 54, P.iron, 'forged_metal');
  clampBox(g, 127, FLOOR2_Y + 8, 47, 135, FLOOR2_Y + 9, 53, P.brass, 'forged_metal');
  // Stacked fur bales in front T-stem 2F pelt archive bay
  clampBox(g, 78, FLOOR2_Y + 1, 96, 94, FLOOR2_Y + 8, 110, P.furBear);
  clampBox(g, 80, FLOOR2_Y + 9, 98, 92, FLOOR2_Y + 14, 108, P.furWolf);
  clampBox(g, 118, FLOOR2_Y + 1, 96, 134, FLOOR2_Y + 8, 110, P.furSnow);
  addArmoryCrate(g, 30, FLOOR2_Y + 1, 56, 12, 10, 10, P);
  addArmoryCrate(g, 44, FLOOR2_Y + 1, 58, 10, 9, 10, P);

  // =========================================================================
  // 7. INTERSECTING STEEP NORTHERN SLATE T-WING GABLE ROOFS, DORMERS & FINIALS
  // =========================================================================
  const over = 7;
  // Exposed heavy red-pine rafter tails under eaves
  for (let x = a - over + 4; x <= b + over - 4; x += 6) {
    clampBox(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c, P.pineDarkFlat);
    const zSouth = x >= STEM_X0 && x <= STEM_X1 ? d : MAIN_Z1;
    clampBox(g, x, plate - 2, zSouth, x + 1, plate - 1, zSouth + over - 1, P.pineDarkFlat);
  }
  for (let z = c - over + 4; z <= d + over - 4; z += 6) {
    const xWest = z <= MAIN_Z1 ? a : STEM_X0;
    const xEast = z <= MAIN_Z1 ? b : STEM_X1;
    clampBox(g, xWest - over + 1, plate - 2, z, xWest, plate - 1, z + 1, P.pineDarkFlat);
    clampBox(g, xEast, plate - 2, z, xEast + over - 1, plate - 1, z + 1, P.pineDarkFlat);
  }

  // Main East-West steep pitched gable roof (x = a-over..b+over, z = c-over..MAIN_Z1+over)
  const mainCz = (c + MAIN_Z1) * 0.5; // 52
  const mainHalfZ = (MAIN_Z1 - c) * 0.5 + over; // 43
  const mainRise = 48; // peaks at y = 108 + 48 = 156
  for (let z = c - over; z <= MAIN_Z1 + over; z += 1) {
    const v = Math.abs(z - mainCz) / mainHalfZ;
    const h = plate + Math.round(mainRise * Math.max(0, 1 - v));
    const rib = Math.floor(Math.abs(z - mainCz) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.slateRoof : P.slateRoofAlt;
    // Fill east and west red-pine gable end walls cleanly
    if (z >= c && z <= MAIN_Z1) {
      clampBox(g, a, plate, z, a + 5, Math.max(plate, h - 2), z, P.redPineLoft);
      clampBox(g, b - 5, plate, z, b, Math.max(plate, h - 2), z, P.redPineLoft);
      if (Math.abs(z - mainCz) <= 1 || Math.abs(z - mainCz) === 14) {
        clampBox(g, a - 2, plate, z, a, Math.max(plate, h - 2), z, P.pineDarkFlat);
        clampBox(g, b, plate, z, b + 2, Math.max(plate, h - 2), z, P.pineDarkFlat);
      }
    }
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h + rib, z, col);
    // Heavy carved timber bargeboards at east and west gable verges
    clampBox(g, a - over, Math.max(plate, h - 3), z, a - over + 1, h + 1, z, P.pineDarkFlat);
    clampBox(g, b + over - 1, Math.max(plate, h - 3), z, b + over, h + 1, z, P.pineDarkFlat);
  }
  // Main roof ridge beam & forged-iron ridge cresting
  clampBox(g, a - over, 156, mainCz - 2, b + over, 158, mainCz + 2, P.slateRidge);
  clampBox(g, a - over + 1, 159, mainCz, b + over - 1, 159, mainCz, P.iron, 'forged_metal');

  // Intersecting North-South steep gable roof over central T-stem (x = STEM_X0-over..STEM_X1+over, z = mainCz..d+over)
  const stemCx = (STEM_X0 + STEM_X1) * 0.5; // 107
  const stemHalfX = (STEM_X1 - STEM_X0) * 0.5 + over; // 48
  const stemRise = 46; // peaks at y = 108 + 46 = 154
  for (let x = STEM_X0 - over; x <= STEM_X1 + over; x += 1) {
    const u = Math.abs(x - stemCx) / stemHalfX;
    const h = plate + Math.round(stemRise * Math.max(0, 1 - u));
    const rib = Math.floor(Math.abs(x - stemCx) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.slateRoof : P.slateRoofAlt;
    // Fill front street-facing red-pine gable at z = d-5..d
    if (x >= STEM_X0 && x <= STEM_X1) {
      clampBox(g, x, plate, d - 5, x, Math.max(plate, h - 2), d, P.redPineLoft);
      if (Math.abs(x - stemCx) <= 1 || Math.abs(x - stemCx) === 15) {
        clampBox(g, x, plate, d, x, Math.max(plate, h - 2), d + 2, P.pineDarkFlat);
      }
    }
    clampBox(g, x, Math.max(plate, h - 2), mainCz, x, h + rib, d + over, col);
    // Front bargeboard fascia
    clampBox(g, x, Math.max(plate, h - 3), d + over - 1, x, h + 1, d + over, P.pineDarkFlat);
  }
  // T-stem roof ridge crest
  clampBox(g, stemCx - 2, 154, mainCz, stemCx + 2, 156, d + over, P.slateRidge);
  // Front gable iron-rimmed attic roundel window
  clampBox(g, stemCx - 4, 122, d - 2, stemCx + 4, 130, d + 2, P.iron, 'forged_metal');
  clampBox(g, stemCx - 2, 124, d - 1, stemCx + 2, 128, d + 1, P.windowGlow, 'emissive_glass');

  // Forged-iron northern spire finials reaching y = 168 (DIM_Y - 1)
  clampBox(g, stemCx, 156, d + 4, stemCx, 168, d + 4, P.iron, 'forged_metal');
  clampBox(g, stemCx - 5, 162, d + 4, stemCx + 5, 163, d + 4, P.brassBright, 'forged_metal');
  clampBox(g, stemCx - 1, 166, d + 3, stemCx + 1, 167, d + 5, P.steelBright, 'forged_metal');
  for (const fx of [a - 4, b + 4]) {
    clampBox(g, fx, 158, mainCz, fx, 166, mainCz, P.iron, 'forged_metal');
    clampBox(g, fx - 1, 165, mainCz - 1, fx + 1, 166, mainCz + 1, P.brass, 'forged_metal');
  }

  // Symmetric south-facing gabled dormers flanking the T-stem on the main roof
  for (const dcx of [42, 172]) {
    clampBox(g, dcx - 10, 110, 66, dcx + 10, 128, 88, P.redPineLoft);
    clampBox(g, dcx - 10, 110, 87, dcx - 8, 128, 89, P.pineDarkFlat);
    clampBox(g, dcx + 8, 110, 87, dcx + 10, 128, 89, P.pineDarkFlat);
    clampBox(g, dcx - 6, 114, 86, dcx + 6, 124, 87, P.windowGlow, 'emissive_glass');
    clampBox(g, dcx, 114, 87, dcx, 124, 88, P.iron, 'forged_metal');
    clampBox(g, dcx - 6, 119, 87, dcx + 6, 119, 88, P.iron, 'forged_metal');
    for (let x = dcx - 12; x <= dcx + 12; x += 1) {
      const du = Math.abs(x - dcx) / 12;
      const dh = 127 + Math.round(10 * Math.max(0, 1 - du));
      clampBox(g, x, dh - 2, 64, x, dh, 92, P.slateRoof);
    }
    clampBox(g, dcx - 1, 137, 64, dcx + 1, 138, 92, P.slateRidge);
  }

  // Re-assert clear portals and TRUE hollow unobstructed chimney flue after roof construction
  g.clearBox(94, grade + 1, d - 6, 120, 54, d + 5);
  g.clearBox(148, grade + 1, c - 4, 171, 52, c + 6);
  g.clearBox(50, 16, 14, 56, 168, 20);

  // =========================================================================
  // 8. NORTHERN WOOL BANNERS & WEATHER-CURTAIN AWNINGS (`clothParts`)
  // =========================================================================
  // Flanking vertical ironthorn guild banners on front T-stem facade
  for (const [bx, tint] of [
    [76, P.bannerCrimson],
    [138, P.bannerForest],
  ]) {
    clampBox(g, bx - 4, 96, d + 2, bx + 4, 97, d + 5, P.iron, 'forged_metal');
    clothSpecs.push({
      pos: [bx, 82, d + 4.5],
      size: [0.46, 1.55],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.04,
    });
  }
  // Heavy weather-shield canvas awning strips over left & right recessed 1F windows
  for (const wx of [45, 170]) {
    clampBox(g, wx - 11, 54, MAIN_Z1 + 1, wx + 11, 55, MAIN_Z1 + 2, P.pineDarkFlat);
    for (let i = 0; i < 3; i += 1) {
      clothSpecs.push({
        pos: [wx - 7.5 + i * 7.5, 53.5, MAIN_Z1 + 6.2],
        size: [0.48, 0.82],
        rotation: [0.45, 0, 0],
        tint: i % 2 === 0 ? P.bannerCrimson : P.leatherDark,
        pin: 'top',
        amplitude: 0.032,
      });
    }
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
        phase: r3(idx * 0.71),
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


export const kineticParts = [];

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'trading_hall_entrance_threshold',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.7 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'trading_hall',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'trading_hall_station',
      kind: 'station',
      domain: 'trade',
      socket: 'trading_hall_entrance_threshold',
      at: Object.freeze([0, 0, 3.8]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.44,10.57,9.38],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_fur_armory_showroom","floorId":0,"floorY":0,"ceiling":3.5,"kind":"showroom","x":0,"z":0,"hx":5,"hz":3}],"connectors":[],"targets":[{"id":"target_trading_hall_counter","kind":"trade","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_fur_armory_showroom"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_fur_armory_showroom","floorId":0,"floorY":0,"ceiling":3.5,"kind":"showroom","x":-2.2625,"z":0,"hx":2.7375,"hz":3},{"roomId":"ground_fur_armory_showroom_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.8625,"z":0,"hx":2.1375,"hz":3}],"connectors":[{"id":"door_alt_ground_fur_armory_showroom_alcove","kind":"doorway","from":"ground_fur_armory_showroom","to":"ground_fur_armory_showroom_alcove","points":[[-0.62,0,0],[1.58,0,0]]}],"targets":[{"id":"target_trading_hall_counter","kind":"trade","at":[-2.2625,0,0]},{"id":"ground_fur_armory_showroom_alcove_target","kind":"room","at":[2.8625,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_fur_armory_showroom"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10, 12, -12, 14, -14];
      outer: for (const s of candidates) {
        for (const dy of [0, 1, -1, 2, -2]) {
          for (const du of [0, 1, -1, 2, -2, 3, -3]) {
            const tx = px + (nX * s + cosY * du) * vs;
            const ty = py + dy * vs;
            const tz = pz + (nZ * s - sinY * du) * vs;
            const r = paneOcc(tx, ty, tz, w, h, cosY, sinY);
            if (r < bestRatio) {
              bestRatio = r;
              bestPos = [r4(tx), r4(ty), r4(tz)];
              if (bestRatio <= 0.04) break outer;
            }
          }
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
