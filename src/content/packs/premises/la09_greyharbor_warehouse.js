/**
 * @file src/content/packs/premises/la09_greyharbor_warehouse.js
 * Skill 15 Mastercraft standalone building module for LA09 Premises (Seat 6):
 * `c1_prem_greyharbor_teak_fish_warehouse` (灰港柚木海产盐藏大货仓 / Greyharbor Teak Fish Warehouse).
 *
 * Greyharbor South Wharf T-gable weathered teak and ashlar stone harbor fish warehouse:
 * - Grounded coastal granite quay plinth from y = 0 to grade with tidal-line masonry,
 *   sloped cobble cart ramp, timber mooring bollards, and wall-side salt-cured fish casks.
 * - Heavy dressed ashlar stone ground floor with alternating corner quoins, stepped stone
 *   pilasters, wide arched cart loading portal, and coastal windows with slatted storm shutters.
 * - Weathered tung-oil teak upper storage loft with projecting jetty corbels, timber bracing,
 *   board-and-batten relief, slatted coastal storm shutters, and steep T-gable slate roof
 *   topped with a ventilated ridge cupola and maritime weathervane.
 * - Blue-and-white striped sailcloth awnings (`clothParts`) on forged-iron brackets, a corner
 *   forged-iron anchor signboard, and a projecting front gable hoist beam with pulley and cargo.
 * - True 2-story walkable interior: ground salt-curing barrel floor, wide central cart loading
 *   bay, west timber warehouse staircase, and upper dried-fish storage loft with hoist deck.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_greyharbor_teak_fish_warehouse';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 206; // 12.875m
const DIM_Y = 164; // 10.25m
const DIM_Z = 144; // 9.0m

export const facadePlan = Object.freeze({
  a: 16,
  b: 190,
  c: 16,
  d: 124,
  grade: 10,
  plate: 106,
});

// T-gable massing coordinates: transverse hall (z = 16..90) + central front T-stem (x = 58..148, z = 90..124)
const STEM_X0 = 58;
const STEM_X1 = 148;
const MAIN_Z1 = 90;

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 62; // 3.875m (slab y = 60..62, clear 1F height y = 11..59 = 3.0625m)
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
      id: 'ground_salt_curing_floor',
      name: '一楼海产盐藏主货厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 184, y0: 11, y1: 59, z0: 22, z1: 84 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_cart_loading_bay',
      name: '一楼平板车装卸通道',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 64, x1: 142, y0: 11, y1: 59, z0: 85, z1: 118 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_dried_fish_loft',
      name: '二楼海产干货储藏阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 184, y0: 63, y1: 105, z0: 22, z1: 84 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_hoist_receiving_deck',
      name: '二楼山墙吊梁起货平台',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 64, x1: 142, y0: 63, y1: 105, z0: 85, z1: 118 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_west',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 24, x1: 44, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 28, z1: 82 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_cart_loading_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(38 * VOXEL_SIZE),
      clearHeightMeters: r3(45 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 84, x1: 121, y0: 11, y1: 55, z0: 118, z1: 129 }),
    }),
    Object.freeze({
      id: 'rear_dock_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(26 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 90, x1: 115, y0: 11, y1: 52, z0: 12, z1: 22 }),
    }),
    Object.freeze({
      id: 'front_loft_hoist_hatch',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(32 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 92, x1: 113, y0: 66, y1: 97, z0: 118, z1: 128 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '灰港柚木海产盐藏大货仓',
  nameZh: '灰港柚木海产盐藏大货仓',
  nameEn: 'Greyharbor Teak Fish Warehouse',
  lore: '灰港南岸码头区涂刷防潮桐油的T字山墙柚木条石大货仓，宽阔拱门可容渔获平板车直入盐藏主厅，外立面设防风木百叶窗、蓝白船帆条纹雨棚、山墙吊梁滑轮与锻铁锚形悬招，门旁堆列盐渍海产木桶。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  premisesCategory: 'harbor_fish_warehouse',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: 12.875,
  footprintD: 9.0,
  wallHeightM: 10.25,
  roofStyle: 't_gable',
  massingTopology: 'T_junction',
  wingSide: 'both',
  signatureFeature: 'forged_iron_anchor_sign_sailcloth_awning_and_gable_hoist_beam',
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

function addHarborLantern(g, cx, topY, cz, brass, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, brass, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, brass, 'forged_metal');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, brass, 'forged_metal');
}

// Recessed 1F ashlar harbor window with heavy teak lintel and slatted coastal storm shutters
function addGroundShutterWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Recessed warm lantern-lit interior glass at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');

  // Heavy teak cross-mullions at d = -3..-1
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0, vBase, -3, u0 + 1, v1, -1, P.teakDarkFlat);
  stamp(u1 - 1, vBase, -3, u1, v1, -1, P.teakDarkFlat);
  stamp(u0, vBase, -3, u1, vBase + 1, -1, P.teakDarkFlat);
  stamp(u0, v1 - 1, -3, u1, v1, -1, P.teakDarkFlat);
  stamp(uCenter - 1, vBase, -3, uCenter + 1, v1, -1, P.teakDarkFlat);
  stamp(u0, vMid - 1, -3, u1, vMid + 1, -1, P.teakDarkFlat);

  // Dressed ashlar stone jambs, projecting stone sill & corbel brackets
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.quoinLight);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.quoinLight);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.quoinLight);
  stamp(u0 - 3, vBase - 5, 1, u0 - 1, vBase - 3, 2, P.stoneDarkFlat);
  stamp(u1 + 1, vBase - 5, 1, u1 + 3, vBase - 3, 2, P.stoneDarkFlat);

  // Heavy weathered teak lintel beam & stone hood keystone
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 3, 3, P.teakDarkFlat);
  stamp(uCenter - 2, v1 + 2, 2, uCenter + 2, v1 + 5, 4, P.quoinAccent);

  // Flanking slatted coastal storm shutters with forged-iron strap hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterSeaBlue);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterSeaBlue);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterSeaBlue);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterSeaBlue);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterSeaBlue);
    }
    stamp(dir < 0 ? su1 - 2 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 2, vBase + 4, 3, P.iron, 'forged_metal');
    stamp(dir < 0 ? su1 - 2 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 2, v1 - 3, 3, P.iron, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.5,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffdf9e,
  });
}

// 2F weathered teak loft casement window with slatted coastal storm shutters
function addLoftShutterWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Warm backlit glass at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');

  // Teak mullions at d = -3..-2
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, -3, uCenter, v1, -2, P.teakDarkFlat);
  stamp(u0, vMid, -3, u1, vMid, -2, P.teakDarkFlat);

  // Projecting dark teak casing, drip hood & sill
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.teakDarkFlat);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.teakDarkFlat);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.teakDarkFlat);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.teakLightFlat);
  stamp(u0 - 2, vBase - 4, 1, u0, vBase - 3, 2, P.teakDarkFlat);
  stamp(u1, vBase - 4, 1, u1 + 2, vBase - 3, 2, P.teakDarkFlat);

  // Flanking slatted coastal storm shutters
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterSeaBlue);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterSeaBlue);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterSeaBlue);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterSeaBlue);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterSeaBlue);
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

// Heavy alternating coastal ashlar corner quoins
function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, longCourse ? 3 : 2, longCourse ? P.quoinLight : P.quoinMid);
  }
}

// Weathered teak board-and-batten timber framing & diagonal wind braces on 2F (y = 63..102)
function addTeakLoftFraming(stamp, u0, u1, y0, y1, studStep, P) {
  const yMid = Math.round((y0 + y1) * 0.5);
  // Horizontal sill, belt rail, and wall-plate beams projecting d = 2
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.teakDarkFlat);
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 2, P.teakDarkFlat);
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.teakDarkFlat);

  // Fine horizontal clapboard weatherboard grooves between timber rails for deep coastal texture
  for (let y = y0 + 5; y <= y1 - 4; y += 5) {
    if (Math.abs(y - yMid) <= 2) continue;
    stamp(u0 + 2, y, 1, u1 - 2, y + 1, 1, P.teakLightFlat);
  }

  // Vertical teak structural battens / studs
  const studs = [];
  for (let u = u0 + 2; u <= u1 - 2; u += studStep) {
    studs.push(u);
    stamp(u - 1, y0, 1, u + 1, y1, 2, P.teakDarkFlat);
  }
  if (studs.length > 0 && studs[studs.length - 1] < u1 - 5) {
    stamp(u1 - 2, y0, 1, u1, y1, 2, P.teakDarkFlat);
  }

  // Diagonal wind braces in lower 2F loft panels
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
      stamp(Math.max(u0, su - 1), sv, 1, Math.min(u1, su + 1), Math.min(yMid, sv + 1), 2, P.teakDarkFlat);
    }
  }
}

// Heavy projecting teak jetty cornice with carved timber corbels
function addTeakJettyCornice(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.quoinLight);
  stamp(u0, y + 2, 1, u1, y + 4, 3, P.teakDarkFlat);
  stamp(u0, y + 5, 1, u1, y + 5, 2, P.teakLightFlat);
  for (let u = u0 + 3; u <= u1 - 3; u += 7) {
    stamp(u - 1, y - 3, 1, u + 1, y + 1, 3, P.teakDarkFlat);
    stamp(u, y - 4, 1, u, y - 2, 2, P.teakLightFlat);
  }
}

// Blind ashlar relieving arch with forged-iron mooring ring medallion on solid 1F bays
function addBlindHarborArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.quoinLight);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.quoinLight);
  stamp(u0 - 3, vBase - 2, 1, u1 + 3, vBase - 1, 3, P.quoinLight);
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 2, P.stoneDarkFlat);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.quoinAccent);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.iron, 'forged_metal');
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

// Slatted wooden fish shipping crate grounded at baseY
function addFishCrate(g, x0, baseY, z0, w, h, d, P) {
  clampBox(g, x0, baseY, z0, x0 + w, baseY + h, z0 + d, P.crateWood);
  clampBox(g, x0, baseY, z0, x0 + w, baseY + 1, z0 + d, P.teakDarkFlat);
  clampBox(g, x0, baseY + h - 1, z0, x0 + w, baseY + h, z0 + d, P.teakDarkFlat);
  clampBox(g, x0, baseY, z0, x0 + 1, baseY + h, z0 + 1, P.teakDarkFlat);
  clampBox(g, x0 + w - 1, baseY, z0, x0 + w, baseY + h, z0 + 1, P.teakDarkFlat);
  clampBox(g, x0, baseY, z0 + d - 1, x0 + 1, baseY + h, z0 + d, P.teakDarkFlat);
  clampBox(g, x0 + w - 1, baseY, z0 + d - 1, x0 + w, baseY + h, z0 + d, P.teakDarkFlat);
}

// Oak salt-cured fish barrel with forged-iron hoops and sea-salt / silver-fish top
function addSaltFishBarrel(g, cx, baseY, cz, r, h, P, withFish = false) {
  clampBox(g, cx - r, baseY, cz - r, cx + r, baseY + h, cz + r, P.barrelWood);
  for (const dx of [-r, r]) {
    for (const dz of [-r, r]) {
      g.clearBox(cx + dx, baseY, cz + dz, cx + dx, baseY + h, cz + dz);
    }
  }
  // Forged-iron hoops
  clampBox(g, cx - r, baseY + 2, cz - r + 1, cx + r, baseY + 3, cz + r - 1, P.iron, 'forged_metal');
  clampBox(g, cx - r + 1, baseY + 2, cz - r, cx + r - 1, baseY + 3, cz + r, P.iron, 'forged_metal');
  clampBox(g, cx - r, baseY + h - 3, cz - r + 1, cx + r, baseY + h - 2, cz + r - 1, P.iron, 'forged_metal');
  clampBox(g, cx - r + 1, baseY + h - 3, cz - r, cx + r - 1, baseY + h - 2, cz + r, P.iron, 'forged_metal');
  // Coarse sea-salt mound and optional salted silver fish peeking out
  clampBox(g, cx - r + 2, baseY + h, cz - r + 2, cx + r - 2, baseY + h + 1, cz + r - 2, P.sailWhite);
  if (withFish) {
    clampBox(g, cx - 1, baseY + h + 1, cz - 2, cx + 1, baseY + h + 2, cz + 2, P.fishSilver);
  }
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    quayDark: coarsePaint('ashlar', 0x3b434b, 4),
    quayStone: coarsePaint('ashlar', 0x57616b, 4),
    cobbleApron: coarsePaint('ashlar', 0x737b82, 4),
    ashlarWall: coarsePaint('ashlar', 0x848b90, 4),
    stoneDarkFlat: 0x515961,
    quoinLight: 0xa6adb2,
    quoinMid: 0x8d959c,
    quoinAccent: 0xc2c8cc,
    mortarJoint: 0x424a52,
    teakSiding: coarsePaint('timber', 0x704a2d, 4),
    teakDark: coarsePaint('timber', 0x422a19, 4),
    teakDarkFlat: 0x422a19,
    teakLight: coarsePaint('timber', 0x8f623d, 4),
    teakLightFlat: 0x8f623d,
    teakPlank: coarsePaint('timber', 0x9b6f47, 4),
    crateWood: coarsePaint('timber', 0xb38958, 4),
    barrelWood: 0x694529,
    roofSlate: coarsePaint('tile', 0x384654, 4),
    roofSlateAlt: coarsePaint('tile', 0x495a6b, 4),
    roofRidge: 0x28323d,
    shutterSeaBlue: 0x2c5c7a,
    shutterDark: 0x1d3f54,
    sailBlue: 0x245582,
    sailWhite: 0xf3eee1,
    iron: 0x2b3138,
    ironHighlight: 0x4f5864,
    brass: 0xcfa044,
    brassBright: 0xe3ba5a,
    ropeHemp: 0xc7a872,
    fishSilver: 0x8ea7ba,
    brineBlue: 0x4a7b8c,
    windowGlow: 0xffd984,
    lanternGlow: 0xffe6a3,
    parchment: 0xe8d9b5,
    netMoss: 0x4c6b50,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED COASTAL QUAY PLINTH, CART RAMP & MOORING BOLLARDS (y = 0..10)
  // =========================================================================
  // Full harbor quay foundation pad grounding the entire footprint (x = 0..205, z = 0..143)
  clampBox(g, 0, 0, 0, 205, 2, 143, P.quayDark);
  // Raised cobble wharf apron around perimeter
  clampBox(g, 4, 2, 6, 201, 5, 139, P.cobbleApron);
  // Solid dressed stone plinth directly beneath the T-gable footprint (y = 0..10)
  clampBox(g, a - 4, 0, c - 4, b + 4, grade, MAIN_Z1 + 4, P.quayStone);
  clampBox(g, STEM_X0 - 4, 0, MAIN_Z1, STEM_X1 + 4, grade, d + 4, P.quayStone);

  // Front west & east wharf loading terraces flanking the central T-stem
  clampBox(g, a - 2, 0, MAIN_Z1 + 1, STEM_X0 - 5, grade - 1, d - 2, P.cobbleApron);
  clampBox(g, STEM_X1 + 5, 0, MAIN_Z1 + 1, b + 2, grade - 1, d - 2, P.cobbleApron);
  // Stone quay steps down from flanking terraces
  clampBox(g, a + 2, 0, d - 1, STEM_X0 - 8, 6, d + 6, P.quayStone);
  clampBox(g, STEM_X1 + 8, 0, d - 1, b - 2, 6, d + 6, P.quayStone);

  // Wide sloped cobble cart loading ramp centered on the arched portal (x = 80..126, z = 124..141)
  for (let rz = 0; rz <= 16; rz += 1) {
    const ry = Math.max(3, grade - Math.floor((rz * (grade - 3)) / 16));
    clampBox(g, 80, 0, d + rz, 126, ry, d + rz, P.cobbleApron);
    // Raised stone wheel-guard curbs along ramp edges
    clampBox(g, 78, 0, d + rz, 80, ry + 2, d + rz, P.quoinMid);
    clampBox(g, 126, 0, d + rz, 128, ry + 2, d + rz, P.quoinMid);
  }

  // Heavy weathered teak wharf mooring bollards with coiled hemp rope
  for (const [bx, bz] of [[10, 136], [62, 138], [144, 138], [196, 136], [10, 12], [196, 12]]) {
    clampBox(g, bx - 2, 2, bz - 2, bx + 2, 12, bz + 2, P.teakDarkFlat);
    clampBox(g, bx - 3, 5, bz - 3, bx + 3, 7, bz + 3, P.ropeHemp);
    clampBox(g, bx - 2, 13, bz - 2, bx + 2, 13, bz + 2, P.iron, 'forged_metal');
  }

  // Arched tidal drainage & cellar vents in the stone plinth skirt
  for (const ax of [38, 76, 130, 168]) {
    g.clearBox(ax - 5, 2, c - 4, ax + 5, 7, c);
    clampBox(g, ax - 6, 7, c - 4, ax + 6, 8, c, P.quoinLight);
    clampBox(g, ax, 2, c - 3, ax, 7, c - 3, P.iron, 'forged_metal');
  }
  for (const az of [36, 70]) {
    g.clearBox(a - 4, 2, az - 5, a, 7, az + 5);
    clampBox(g, a - 4, 7, az - 6, a, 8, az + 6, P.quoinLight);
    clampBox(g, a - 3, 2, az, a - 3, 7, az, P.iron, 'forged_metal');
    g.clearBox(b, 2, az - 5, b + 4, 7, az + 5);
    clampBox(g, b, 7, az - 6, b + 4, 8, az + 6, P.quoinLight);
    clampBox(g, b + 3, 2, az, b + 3, 7, az, P.iron, 'forged_metal');
  }

  // =========================================================================
  // 2. T-GABLE TWO-STORY SHELL: 1F ASHLAR STONE + 2F WEATHERED TEAK LOFT
  // =========================================================================
  // 1F Ashlar stone exterior shell (y = 10..61)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, MAIN_Z1, P.ashlarWall);
  clampBox(g, STEM_X0, grade, MAIN_Z1, STEM_X1, FLOOR2_Y - 1, d, P.ashlarWall);
  // 2F Weathered tung-oil teak loft exterior shell (y = 62..106)
  clampBox(g, a, FLOOR2_Y, c, b, plate, MAIN_Z1, P.teakSiding);
  clampBox(g, STEM_X0, FLOOR2_Y, MAIN_Z1, STEM_X1, plate, d, P.teakSiding);

  // Carve walkable 1F interior (wall thickness = 6 voxels)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, MAIN_Z1 - 6);
  g.clearBox(STEM_X0 + 6, grade + 1, MAIN_Z1 - 6, STEM_X1 - 6, FLOOR2_Y - 3, d - 6);
  // Carve walkable 2F storage loft interior
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, MAIN_Z1 - 6);
  g.clearBox(STEM_X0 + 6, FLOOR2_Y + 1, MAIN_Z1 - 6, STEM_X1 - 6, plate - 1, d - 6);

  // 1F Floor finish: heavy harbor flagstone & drainage channel down the cart bay
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      if (z > MAIN_Z1 - 6 && (x < STEM_X0 + 6 || x > STEM_X1 - 6)) continue;
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      const xMax = z > MAIN_Z1 - 6 ? STEM_X1 - 6 : b - 6;
      const zMax = x < STEM_X0 + 6 || x > STEM_X1 - 6 ? MAIN_Z1 - 6 : d - 6;
      clampBox(g, x, grade, z, Math.min(xMax, x + 7), grade, Math.min(zMax, z + 7), alt ? P.cobbleApron : P.quayStone);
    }
  }
  // Timber cart wheel tracks on the central loading floor
  clampBox(g, 92, grade, 50, 95, grade, d - 6, P.teakDarkFlat);
  clampBox(g, 111, grade, 50, 114, grade, d - 6, P.teakDarkFlat);

  // 2F Structural heavy teak floor slab (y = 60..62) & exposed ceiling beams
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, MAIN_Z1 - 6, P.teakPlank);
  clampBox(g, STEM_X0 + 6, FLOOR2_Y - 2, MAIN_Z1 - 6, STEM_X1 - 6, FLOOR2_Y, d - 6, P.teakPlank);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    const zEnd = bx >= STEM_X0 + 6 && bx <= STEM_X1 - 6 ? d - 6 : MAIN_Z1 - 6;
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, zEnd, P.teakDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, zEnd, P.teakDarkFlat);
  }
  // Heavy 1F interior timber columns supporting the loft floor
  for (const [px, pz] of [[72, 54], [72, 82], [134, 54], [134, 82]]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 3, pz + 2, P.quoinMid);
    clampBox(g, px - 1, grade + 4, pz - 1, px + 1, FLOOR2_Y - 3, pz + 1, P.teakDarkFlat);
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF ON T-GABLE FACADES
  // =========================================================================
  const fFrontStem = wallFrame(g, 'front', d);
  const fFrontWest = wallFrame(g, 'front', MAIN_Z1);
  const fFrontEast = wallFrame(g, 'front', MAIN_Z1);
  const fRear = wallFrame(g, 'rear', c);
  const fLeftMain = wallFrame(g, 'left', a);
  const fLeftStem = wallFrame(g, 'left', STEM_X0);
  const fRightMain = wallFrame(g, 'right', b);
  const fRightStem = wallFrame(g, 'right', STEM_X1);

  const segments = [
    [fFrontStem, STEM_X0, STEM_X1],
    [fFrontWest, a, STEM_X0],
    [fFrontEast, STEM_X1, b],
    [fRear, a, b],
    [fLeftMain, c, MAIN_Z1],
    [fLeftStem, MAIN_Z1, d],
    [fRightMain, c, MAIN_Z1],
    [fRightStem, MAIN_Z1, d],
  ];

  for (const [stamp, u0, u1] of segments) {
    // Ground stone plinth coping & lower dado course (y = 10..17)
    stamp(u0, grade, 1, u1, grade + 3, 2, P.quayStone);
    stamp(u0, grade + 4, 1, u1, grade + 5, 3, P.quoinLight);
    // Mid-1F rusticated stone stringcourse (y = 34..35)
    stamp(u0, 34, 1, u1, 35, 2, P.quoinMid);
    // Heavy teak jetty bressummer cornice between 1F stone and 2F teak loft (y = 58..63)
    addTeakJettyCornice(stamp, u0, u1, 58, P);
    // 2F weathered teak framing, battens, clapboard grooves & diagonal wind braces (y = 64..101)
    addTeakLoftFraming(stamp, u0, u1, 64, 101, 12, P);
    // Corbelled upper eave cornice (y = 101..105)
    addTeakJettyCornice(stamp, u0, u1, 101, P);
    // Heavy alternating ashlar corner quoins on 1F (y = 16..56)
    addCornerQuoins(stamp, u0, 1, grade + 6, 56, P);
    addCornerQuoins(stamp, u1, -1, grade + 6, 56, P);
  }

  // --- FRONT (SOUTH) CENTRAL T-STEM (z = 124, x = 58..148) ---
  for (const px of [72, 134]) {
    steppedPier(fFrontStem, { center: px, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  // Wide arched cart loading portal (clear x = 84..121, y = 11..55)
  g.clearBox(84, grade + 1, d - 6, 121, 55, d + 5);
  archRing(fFrontStem, {
    center: 103,
    spring: 38,
    radius: 19,
    thickness: 4,
    depth: 5,
    stone: P.quoinLight,
    joint: P.mortarJoint,
    key: P.quoinAccent,
  });
  fFrontStem(80, grade + 1, -2, 83, 44, 3, P.quoinLight);
  fFrontStem(122, grade + 1, -2, 125, 44, 3, P.quoinLight);
  // Heavy iron-banded teak double warehouse doors folded open inside portal jambs
  clampBox(g, 84, grade + 1, d - 5, 86, 44, d - 1, P.teakDarkFlat);
  clampBox(g, 119, grade + 1, d - 5, 121, 44, d - 1, P.teakDarkFlat);
  clampBox(g, 84, 24, d - 4, 86, 25, d, P.iron, 'forged_metal');
  clampBox(g, 119, 24, d - 4, 121, 25, d, P.iron, 'forged_metal');
  // Flanking brass harbor entrance lanterns
  addHarborLantern(g, 77, 52, d + 5, P.brass, P.iron, P.lanternGlow);
  addHarborLantern(g, 129, 52, d + 5, P.brass, P.iron, P.lanternGlow);

  // 2F Front loft hoist loading hatch (clear x = 92..113, y = 66..97) directly under gable hoist beam
  g.clearBox(92, 66, d - 6, 113, 97, d + 4);
  fFrontStem(89, 65, -2, 91, 98, 3, P.teakDarkFlat);
  fFrontStem(114, 65, -2, 116, 98, 3, P.teakDarkFlat);
  fFrontStem(88, 98, -2, 117, 100, 3, P.teakDarkFlat);
  fFrontStem(89, 64, -2, 116, 65, 3, P.teakLightFlat);
  // Open outward-swung teak hoist hatch shutters flanking the loft doorway
  for (const dir of [-1, 1]) {
    const hx0 = dir < 0 ? 79 : 117;
    const hx1 = dir < 0 ? 88 : 126;
    fFrontStem(hx0, 66, 1, hx1, 97, 2, P.shutterSeaBlue);
    fFrontStem(hx0, 66, 2, hx1, 67, 3, P.teakDarkFlat);
    fFrontStem(hx0, 96, 2, hx1, 97, 3, P.teakDarkFlat);
    fFrontStem(hx0, 81, 2, hx1, 82, 3, P.iron, 'forged_metal');
    fFrontStem(hx0, 71, 2, hx1, 72, 3, P.iron, 'forged_metal');
    fFrontStem(hx0, 91, 2, hx1, 92, 3, P.iron, 'forged_metal');
  }
  // Safety rope bar across lower loft hatch threshold
  clampBox(g, 92, 74, d - 1, 113, 75, d, P.teakLightFlat);

  // --- FRONT (SOUTH) WEST & EAST CROSS-WINGS (z = 90, x = 16..58 and x = 148..190) ---
  addGroundShutterWindow(g, fFrontWest, 'front', MAIN_Z1, 37, 20, 7, 26, P, glassSpecs);
  addLoftShutterWindow(g, fFrontWest, 'front', MAIN_Z1, 37, 71, 6, 21, P, glassSpecs);
  addGroundShutterWindow(g, fFrontEast, 'front', MAIN_Z1, 169, 20, 7, 26, P, glassSpecs);
  addLoftShutterWindow(g, fFrontEast, 'front', MAIN_Z1, 169, 71, 6, 21, P, glassSpecs);

  // --- LEFT (WEST) MAIN GABLE WALL (x = 16, z = 16..90) & T-STEM WEST WALL (x = 58, z = 90..124) ---
  for (const pz of [24, 53, 82]) {
    steppedPier(fLeftMain, { center: pz, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  addGroundShutterWindow(g, fLeftMain, 'left', a, 38, 20, 7, 26, P, glassSpecs);
  addBlindHarborArch(fLeftMain, 68, 20, 7, 26, P);
  addLoftShutterWindow(g, fLeftMain, 'left', a, 38, 71, 6, 21, P, glassSpecs);
  addLoftShutterWindow(g, fLeftMain, 'left', a, 68, 71, 6, 21, P, glassSpecs);
  // T-stem west side wall windows
  addGroundShutterWindow(g, fLeftStem, 'left', STEM_X0, 107, 20, 6, 26, P, glassSpecs);
  addLoftShutterWindow(g, fLeftStem, 'left', STEM_X0, 107, 71, 6, 21, P, glassSpecs);

  // --- RIGHT (EAST) MAIN GABLE WALL (x = 190, z = 16..90) & T-STEM EAST WALL (x = 148, z = 90..124) ---
  for (const pz of [24, 53, 82]) {
    steppedPier(fRightMain, { center: pz, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  addBlindHarborArch(fRightMain, 38, 20, 7, 26, P);
  addGroundShutterWindow(g, fRightMain, 'right', b, 68, 20, 7, 26, P, glassSpecs);
  addLoftShutterWindow(g, fRightMain, 'right', b, 38, 71, 6, 21, P, glassSpecs);
  addLoftShutterWindow(g, fRightMain, 'right', b, 68, 71, 6, 21, P, glassSpecs);
  // T-stem east side wall windows
  addGroundShutterWindow(g, fRightStem, 'right', STEM_X1, 107, 20, 6, 26, P, glassSpecs);
  addLoftShutterWindow(g, fRightStem, 'right', STEM_X1, 107, 71, 6, 21, P, glassSpecs);

  // --- REAR (NORTH) HARBOR ALLEY WALL (z = 16, x = 16..190) ---
  for (const px of [28, 72, 134, 178]) {
    steppedPier(fRear, { center: px, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  // Rear dockside service door (clear x = 90..115, y = 11..52)
  g.clearBox(90, grade + 1, c - 4, 115, 52, c + 6);
  archRing(fRear, {
    center: 103,
    spring: 39,
    radius: 13,
    thickness: 3,
    depth: 4,
    stone: P.quoinLight,
    joint: P.mortarJoint,
    key: P.quoinAccent,
  });
  addGroundShutterWindow(g, fRear, 'rear', c, 50, 20, 8, 26, P, glassSpecs);
  addGroundShutterWindow(g, fRear, 'rear', c, 156, 20, 8, 26, P, glassSpecs);
  addLoftShutterWindow(g, fRear, 'rear', c, 50, 71, 7, 21, P, glassSpecs);
  addLoftShutterWindow(g, fRear, 'rear', c, 103, 71, 8, 21, P, glassSpecs);
  addLoftShutterWindow(g, fRear, 'rear', c, 156, 71, 7, 21, P, glassSpecs);

  // =========================================================================
  // 4. FORGED IRON ANCHOR HANGING SIGNBOARD (CORNER SIGNATURE)
  // =========================================================================
  // Mounted prominently at the T-stem front-east corner (x = 148..178, y = 58..88, z = 124)
  clampBox(g, STEM_X1 + 1, 60, d - 2, STEM_X1 + 2, 84, d + 2, P.iron, 'forged_metal');
  // Horizontal forged-iron bracket arm extending east over the wharf terrace
  clampBox(g, STEM_X1 + 2, 82, d - 1, STEM_X1 + 29, 84, d + 1, P.iron, 'forged_metal');
  // Forged-iron diagonal scroll strut
  for (let s = 0; s <= 16; s += 1) {
    clampBox(g, STEM_X1 + 2 + s, 65 + s, d, STEM_X1 + 3 + s, 66 + s, d, P.iron, 'forged_metal');
  }
  // Brass maritime spear finial at outer tip
  clampBox(g, STEM_X1 + 30, 82, d, STEM_X1 + 33, 83, d, P.brass, 'forged_metal');
  clampBox(g, STEM_X1 + 27, 85, d, STEM_X1 + 29, 87, d, P.iron, 'forged_metal');
  // Twin iron hanging chains
  for (const cx of [STEM_X1 + 9, STEM_X1 + 23]) {
    clampBox(g, cx, 77, d, cx, 81, d, P.iron, 'forged_metal');
  }
  // Framed weathered-teak signboard panel (x = 154..174, y = 59..76)
  clampBox(g, STEM_X1 + 6, 59, d - 1, STEM_X1 + 26, 76, d + 1, P.iron, 'forged_metal');
  clampBox(g, STEM_X1 + 8, 61, d, STEM_X1 + 24, 74, d, P.teakDarkFlat);
  // Sculpted 3D Forged-Iron & Brass Maritime Anchor Emblem proud on both sides of the signboard
  const acx = STEM_X1 + 16;
  // Anchor ring at top
  clampBox(g, acx - 1, 72, d - 2, acx + 1, 73, d + 2, P.brassBright, 'forged_metal');
  // Anchor central shank
  clampBox(g, acx, 63, d - 2, acx, 72, d + 2, P.ironHighlight, 'forged_metal');
  // Anchor crossbar stock
  clampBox(g, acx - 4, 70, d - 2, acx + 4, 70, d + 2, P.brass, 'forged_metal');
  // Curved anchor crown & flukes
  clampBox(g, acx - 3, 62, d - 2, acx + 3, 63, d + 2, P.ironHighlight, 'forged_metal');
  clampBox(g, acx - 5, 64, d - 2, acx - 3, 66, d + 2, P.ironHighlight, 'forged_metal');
  clampBox(g, acx + 3, 64, d - 2, acx + 5, 66, d + 2, P.ironHighlight, 'forged_metal');
  clampBox(g, acx - 5, 66, d - 2, acx - 4, 67, d + 2, P.brassBright, 'forged_metal');
  clampBox(g, acx + 4, 66, d - 2, acx + 5, 67, d + 2, P.brassBright, 'forged_metal');
  // Hanging harbor lantern beneath the anchor signboard bracket
  addHarborLantern(g, STEM_X1 + 4, 62, d + 4, P.brass, P.iron, P.lanternGlow);

  // =========================================================================
  // 5. AWNING STRUCTURAL BRACKETS & WALL-SIDE SALT-CURED FISH CASKS / CRATES
  // =========================================================================
  // Forged-iron awning frame bars over front-west cross-wing window (z = 90..103)
  for (const ax of [22, 37, 52]) {
    clampBox(g, ax, 53, MAIN_Z1 + 1, ax, 55, MAIN_Z1 + 12, P.iron, 'forged_metal');
    clampBox(g, ax, 48, MAIN_Z1 + 1, ax, 52, MAIN_Z1 + 2, P.iron, 'forged_metal');
  }
  clampBox(g, 21, 54, MAIN_Z1 + 1, 53, 55, MAIN_Z1 + 2, P.teakDarkFlat);
  clampBox(g, 21, 50, MAIN_Z1 + 12, 53, 51, MAIN_Z1 + 13, P.iron, 'forged_metal');

  // Forged-iron awning frame bars over front-east cross-wing window (z = 90..103)
  for (const ax of [154, 169, 184]) {
    clampBox(g, ax, 53, MAIN_Z1 + 1, ax, 55, MAIN_Z1 + 12, P.iron, 'forged_metal');
    clampBox(g, ax, 48, MAIN_Z1 + 1, ax, 52, MAIN_Z1 + 2, P.iron, 'forged_metal');
  }
  clampBox(g, 153, 54, MAIN_Z1 + 1, 185, 55, MAIN_Z1 + 2, P.teakDarkFlat);
  clampBox(g, 153, 50, MAIN_Z1 + 12, 185, 51, MAIN_Z1 + 13, P.iron, 'forged_metal');

  // Wall-side oak salt-cured fish barrels & shipping crates grounded on the wharf apron
  addSaltFishBarrel(g, 26, grade, MAIN_Z1 + 6, 4, 10, P, true);
  addSaltFishBarrel(g, 37, grade, MAIN_Z1 + 6, 4, 10, P, false);
  addSaltFishBarrel(g, 47, grade, MAIN_Z1 + 7, 4, 10, P, true);
  addFishCrate(g, 22, grade, MAIN_Z1 + 15, 11, 9, 9, P);
  addFishCrate(g, 24, grade + 9, MAIN_Z1 + 16, 8, 7, 7, P);

  addSaltFishBarrel(g, 158, grade, MAIN_Z1 + 6, 4, 10, P, true);
  addSaltFishBarrel(g, 169, grade, MAIN_Z1 + 6, 4, 10, P, false);
  addSaltFishBarrel(g, 180, grade, MAIN_Z1 + 6, 4, 10, P, true);
  addFishCrate(g, 174, grade, MAIN_Z1 + 15, 11, 9, 9, P);

  // Flanking casks directly beside the wide arched cart loading portal
  addSaltFishBarrel(g, 68, grade + 1, d + 5, 4, 10, P, true);
  addSaltFishBarrel(g, 138, grade + 1, d + 5, 4, 10, P, true);

  // Draped fishing net accent hanging on the west wharf terrace rail
  clampBox(g, 48, grade, 108, 52, grade + 8, 120, P.teakLightFlat);
  clampBox(g, 47, grade + 3, 110, 53, grade + 9, 118, P.netMoss);

  // =========================================================================
  // 6. WALKABLE 2-STORY INTERIOR: SALT-CURING FLOOR, CART, STAIRS & LOFT
  // =========================================================================
  // 1F Rows of salt-curing fish barrels & brine vats in east & west wings (leaving wide central cart aisle)
  for (const bx of [150, 162, 174]) {
    addSaltFishBarrel(g, bx, grade + 1, 32, 4, 11, P, true);
    addSaltFishBarrel(g, bx, grade + 1, 46, 4, 11, P, false);
    addSaltFishBarrel(g, bx, grade + 1, 74, 4, 11, P, true);
  }
  // Open brine curing tank along north-east wall
  clampBox(g, 124, grade + 1, 24, 142, grade + 10, 38, P.teakDarkFlat);
  g.clearBox(126, grade + 3, 26, 140, grade + 10, 36);
  clampBox(g, 126, grade + 3, 26, 140, grade + 7, 36, P.brineBlue);

  // Salting & weighing tally workbench along north-west wall
  clampBox(g, 52, grade + 1, 24, 84, grade + 11, 34, P.teakDarkFlat);
  clampBox(g, 51, grade + 12, 23, 85, grade + 13, 35, P.teakPlank);
  clampBox(g, 58, grade + 14, 26, 66, grade + 15, 32, P.parchment);
  clampBox(g, 72, grade + 14, 27, 78, grade + 16, 31, P.fishSilver);

  // Wooden flatbed fish handcart parked to the side of the central loading bay (x = 122..138, z = 88..112)
  clampBox(g, 124, grade + 4, 92, 136, grade + 6, 110, P.crateWood);
  clampBox(g, 123, grade + 1, 96, 124, grade + 5, 100, P.teakDarkFlat);
  clampBox(g, 136, grade + 1, 96, 137, grade + 5, 100, P.teakDarkFlat);
  clampBox(g, 123, grade + 1, 104, 124, grade + 5, 108, P.teakDarkFlat);
  clampBox(g, 136, grade + 1, 104, 137, grade + 5, 108, P.teakDarkFlat);
  addFishCrate(g, 126, grade + 7, 94, 8, 7, 7, P);
  addFishCrate(g, 126, grade + 7, 102, 8, 7, 7, P);

  // Heavy interior timber warehouse staircase along west wall (x = 24..44, z = 28..82, y = 10..62)
  g.clearBox(23, FLOOR2_Y - 2, 28, 45, FLOOR2_Y + 1, 80);
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 80 - s * 2;
    clampBox(g, 24, FLOOR1_Y + 1, sz - 1, 44, sy, sz, P.teakPlank);
    // Open east-side timber handrail & posts
    clampBox(g, 43, sy + 1, sz, 44, sy + 10, sz, P.teakDarkFlat);
    clampBox(g, 43, sy + 10, sz - 1, 44, sy + 11, sz + 1, P.teakLightFlat);
  }
  // 2F stairwell balustrade
  clampBox(g, 45, FLOOR2_Y + 1, 28, 46, FLOOR2_Y + 12, 80, P.teakDarkFlat);
  for (let z = 32; z <= 76; z += 6) {
    g.clearBox(45, FLOOR2_Y + 3, z, 46, FLOOR2_Y + 10, z + 3);
  }

  // 2F Dried-fish storage loft furnishings: stacked crates, salt barrels & hanging fish drying racks
  addFishCrate(g, 146, FLOOR2_Y + 1, 28, 12, 10, 10, P);
  addFishCrate(g, 160, FLOOR2_Y + 1, 28, 12, 10, 10, P);
  addFishCrate(g, 150, FLOOR2_Y + 11, 29, 10, 9, 9, P);
  addSaltFishBarrel(g, 174, FLOOR2_Y + 1, 66, 4, 10, P, false);
  addSaltFishBarrel(g, 162, FLOOR2_Y + 1, 66, 4, 10, P, false);
  // Overhead timber drying rack in 2F loft (x = 74..128, z = 44..48)
  clampBox(g, 74, FLOOR2_Y + 1, 46, 76, FLOOR2_Y + 26, 47, P.teakDarkFlat);
  clampBox(g, 126, FLOOR2_Y + 1, 46, 128, FLOOR2_Y + 26, 47, P.teakDarkFlat);
  clampBox(g, 74, FLOOR2_Y + 24, 46, 128, FLOOR2_Y + 25, 47, P.teakLightFlat);
  for (let fx = 82; fx <= 120; fx += 8) {
    clampBox(g, fx, FLOOR2_Y + 18, 46, fx + 2, FLOOR2_Y + 23, 47, P.fishSilver);
  }

  // =========================================================================
  // 7. INTERSECTING STEEP T-GABLE SLATE ROOFS, HOIST BEAM & RIDGE CUPOLA
  // =========================================================================
  const over = 7;
  // Exposed dark teak rafter tails under all eaves
  for (let x = a - over + 4; x <= b + over - 4; x += 6) {
    clampBox(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c, P.teakDarkFlat);
    const zSouth = x >= STEM_X0 && x <= STEM_X1 ? d : MAIN_Z1;
    clampBox(g, x, plate - 2, zSouth, x + 1, plate - 1, zSouth + over - 1, P.teakDarkFlat);
  }
  for (let z = c - over + 4; z <= d + over - 4; z += 6) {
    const xWest = z <= MAIN_Z1 ? a : STEM_X0;
    const xEast = z <= MAIN_Z1 ? b : STEM_X1;
    clampBox(g, xWest - over + 1, plate - 2, z, xWest, plate - 1, z + 1, P.teakDarkFlat);
    clampBox(g, xEast, plate - 2, z, xEast + over - 1, plate - 1, z + 1, P.teakDarkFlat);
  }

  // Main East-West pitched gable roof (x = a-over..b+over, z = c-over..MAIN_Z1+over)
  const mainCz = (c + MAIN_Z1) * 0.5; // 53
  const mainHalfZ = (MAIN_Z1 - c) * 0.5 + over; // 44
  const mainRise = 44; // peaks at y = 106 + 44 = 150
  for (let z = c - over; z <= MAIN_Z1 + over; z += 1) {
    const v = Math.abs(z - mainCz) / mainHalfZ;
    const h = plate + Math.round(mainRise * Math.max(0, 1 - v));
    const rib = Math.floor(Math.abs(z - mainCz) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.roofSlate : P.roofSlateAlt;
    // Fill east and west teak gable end walls cleanly at x = a..a+5 and x = b-5..b
    if (z >= c && z <= MAIN_Z1) {
      clampBox(g, a, plate, z, a + 5, Math.max(plate, h - 2), z, P.teakSiding);
      clampBox(g, b - 5, plate, z, b, Math.max(plate, h - 2), z, P.teakSiding);
      if (Math.abs(z - mainCz) <= 1 || Math.abs(z - mainCz) === 14) {
        clampBox(g, a - 2, plate, z, a, Math.max(plate, h - 2), z, P.teakDarkFlat);
        clampBox(g, b, plate, z, b + 2, Math.max(plate, h - 2), z, P.teakDarkFlat);
      }
    }
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h + rib, z, col);
    // Decorative teak bargeboards at east and west gable verges
    clampBox(g, a - over, Math.max(plate, h - 3), z, a - over + 1, h + 1, z, P.teakDarkFlat);
    clampBox(g, b + over - 1, Math.max(plate, h - 3), z, b + over, h + 1, z, P.teakDarkFlat);
  }
  // Main roof slate ridge crest & brass cap
  clampBox(g, a - over, 150, mainCz - 2, b + over, 152, mainCz + 2, P.roofRidge);
  clampBox(g, a - over + 1, 153, mainCz, b + over - 1, 153, mainCz, P.brass, 'forged_metal');

  // Intersecting North-South pitched gable roof over central T-stem (x = STEM_X0-over..STEM_X1+over, z = mainCz..d+over)
  const stemCx = (STEM_X0 + STEM_X1) * 0.5; // 103
  const stemHalfX = (STEM_X1 - STEM_X0) * 0.5 + over; // 52
  const stemRise = 44; // peaks at y = 150
  for (let x = STEM_X0 - over; x <= STEM_X1 + over; x += 1) {
    const u = Math.abs(x - stemCx) / stemHalfX;
    const h = plate + Math.round(stemRise * Math.max(0, 1 - u));
    const rib = Math.floor(Math.abs(x - stemCx) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.roofSlate : P.roofSlateAlt;
    // Fill front harbor-facing teak gable wall at z = d-5..d
    if (x >= STEM_X0 && x <= STEM_X1) {
      clampBox(g, x, plate, d - 5, x, Math.max(plate, h - 2), d, P.teakSiding);
      if (Math.abs(x - stemCx) <= 1 || Math.abs(x - stemCx) === 16) {
        clampBox(g, x, plate, d, x, Math.max(plate, h - 2), d + 2, P.teakDarkFlat);
      }
    }
    clampBox(g, x, Math.max(plate, h - 2), mainCz, x, h + rib, d + over, col);
    // Front gable bargeboard fascia
    clampBox(g, x, Math.max(plate, h - 3), d + over - 1, x, h + 1, d + over, P.teakDarkFlat);
  }
  // T-stem roof ridge crest
  clampBox(g, stemCx - 2, 150, mainCz, stemCx + 2, 152, d + over, P.roofRidge);

  // Ventilated maritime ridge louver cupola at the T-intersection (x = 93..113, z = 45..61, y = 148..162)
  clampBox(g, 93, 146, 45, 113, 156, 61, P.teakDarkFlat);
  for (let ly = 149; ly <= 154; ly += 2) {
    clampBox(g, 95, ly, 44, 111, ly, 62, P.shutterSeaBlue);
    clampBox(g, 92, ly, 47, 114, ly, 59, P.shutterSeaBlue);
  }
  clampBox(g, 91, 156, 43, 115, 157, 63, P.roofRidge);
  clampBox(g, 95, 158, 47, 111, 159, 59, P.roofSlate);
  clampBox(g, 99, 160, 50, 107, 160, 56, P.roofRidge);
  // Brass harbor weathervane spire reaching y = 163
  clampBox(g, stemCx, 160, mainCz, stemCx, 163, mainCz, P.iron, 'forged_metal');
  clampBox(g, stemCx - 5, 162, mainCz, stemCx + 5, 162, mainCz, P.brassBright, 'forged_metal');

  // --- PROJECTING FRONT GABLE HOIST BEAM, PULLEY & CARGO HOOK ---
  // Heavy dark teak cathead hoist beam jutting out from the T-stem front gable (x = 101..105, y = 132..136, z = 118..141)
  clampBox(g, stemCx - 2, 132, d - 6, stemCx + 2, 136, d + 17, P.teakDarkFlat);
  // Forged-iron collar bands & cap on hoist beam
  clampBox(g, stemCx - 3, 131, d + 2, stemCx + 3, 137, d + 4, P.iron, 'forged_metal');
  clampBox(g, stemCx - 3, 131, d + 15, stemCx + 3, 137, d + 17, P.iron, 'forged_metal');
  // Diagonal teak knee brace supporting hoist beam from gable wall
  for (let s = 0; s <= 12; s += 1) {
    clampBox(g, stemCx - 1, 120 + s, d + s, stemCx + 1, 122 + s, d + 2 + s, P.teakDarkFlat);
  }
  // Small pitched protective hood roof over the hoist beam tip
  for (let hx = -6; hx <= 6; hx += 1) {
    const hh = 141 - Math.floor(Math.abs(hx) * 0.6);
    clampBox(g, stemCx + hx, hh, d + 1, stemCx + hx, hh + 1, d + 18, P.roofSlate);
  }
  // Forged-iron pulley wheel block under the hoist beam tip (z = d + 14 = 138)
  clampBox(g, stemCx - 2, 126, d + 13, stemCx + 2, 131, d + 15, P.iron, 'forged_metal');
  clampBox(g, stemCx - 1, 127, d + 14, stemCx + 1, 129, d + 14, P.brass, 'forged_metal');
  // Taut hemp hoist rope & suspended forged-iron hook + fish crate hanging in front of loft hatch
  clampBox(g, stemCx, 102, d + 14, stemCx, 126, d + 14, P.ropeHemp);
  clampBox(g, stemCx - 1, 99, d + 13, stemCx + 1, 102, d + 15, P.iron, 'forged_metal');
  addFishCrate(g, stemCx - 4, 90, d + 10, 8, 8, 8, P);

  // Gable attic circular porthole vents on east & west gables
  for (const gx of [a, b]) {
    const dir = gx === a ? -1 : 1;
    clampBox(g, gx + dir * 1, 118, mainCz - 4, gx + dir * 2, 126, mainCz + 4, P.teakDarkFlat);
    clampBox(g, gx + dir * 1, 120, mainCz - 2, gx + dir * 1, 124, mainCz + 2, P.windowGlow, 'emissive_glass');
  }

  // Re-assert clear portals and loft hoist hatch after roof & trim construction
  g.clearBox(84, grade + 1, d - 6, 121, 55, d + 5);
  g.clearBox(90, grade + 1, c - 4, 115, 52, c + 6);
  g.clearBox(92, 66, d - 6, 113, 97, d + 4);

  // =========================================================================
  // 8. BLUE-AND-WHITE STRIPED SAILCLOTH AWNINGS (`clothParts`)
  // =========================================================================
  // Front-West cross-wing blue-and-white striped sailcloth awning (5 alternating stripes)
  for (let i = 0; i < 5; i += 1) {
    const sx = 24 + i * 6.5;
    clothSpecs.push({
      pos: [sx, 53.5, MAIN_Z1 + 6.8],
      size: [0.42, 0.88],
      rotation: [0.46, 0, 0],
      tint: i % 2 === 0 ? P.sailBlue : P.sailWhite,
      pin: 'top',
      amplitude: 0.04,
    });
  }
  // Front-East cross-wing blue-and-white striped sailcloth awning (5 alternating stripes)
  for (let i = 0; i < 5; i += 1) {
    const sx = 156 + i * 6.5;
    clothSpecs.push({
      pos: [sx, 53.5, MAIN_Z1 + 6.8],
      size: [0.42, 0.88],
      rotation: [0.46, 0, 0],
      tint: i % 2 === 0 ? P.sailBlue : P.sailWhite,
      pin: 'top',
      amplitude: 0.04,
    });
  }
  // West dockside sailcloth awning over 1F coastal shutter window (4 stripes)
  for (let i = 0; i < 4; i += 1) {
    const sz = 28 + i * 6.6;
    clothSpecs.push({
      pos: [a - 6.2, 53.5, sz],
      size: [0.42, 0.84],
      rotation: [0, -Math.PI * 0.5, 0.44],
      tint: i % 2 === 0 ? P.sailBlue : P.sailWhite,
      pin: 'top',
      amplitude: 0.04,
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
        phase: r3(idx * 0.71),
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
    id: 'sock_warehouse_loading_bay',
    role: 'enter_fish_warehouse',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 2.875 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7 }) }),
  }),
  Object.freeze({
    id: 'sock_warehouse_cargo_storage',
    role: 'access_salt_fish_store',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0.625, z: -0.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 1.0, z: -0.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0.625, z: 0.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([12.875, 9.0]),
  heightM: 10.25,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'warehouse_main_door',
      kind: 'door',
      socket: 'sock_warehouse_loading_bay',
      at: Object.freeze([0, 0.625, 2.875]),
    }),
    Object.freeze({
      id: 'warehouse_salt_cargo',
      kind: 'cargo',
      socket: 'sock_warehouse_cargo_storage',
      at: Object.freeze([-3.0, 1.0, -0.8]),
      clearanceM: Object.freeze([0.8, 0.8, 0.8]),
      accepts: Object.freeze(['cargo_crate', 'grain_sack', 'wine_barrel']),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.875,10.25,9],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.625,2.875],"yaw":0,"sizeM":[2.2,2.6,0.5],"options":["cargo_arch"]},{"id":"curing_to_loft_stairs","kind":"stair","at":[2.5,0.625,-1],"yaw":0,"sizeM":[1.6,3.8,4.2],"options":["warehouse_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.625,-1.125],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"curing_to_loft_stairs_alt","kind":"stair","at":[2.5,0.625,1],"yaw":0,"sizeM":[1.6,3.8,4.2],"options":["warehouse_stair_alt"]},{"id":"entry_door_alt","kind":"door","at":[0,0.625,-2.875],"yaw":3.1416,"sizeM":[2.2,2.6,0.5],"options":["cargo_arch_alt"]},{"id":"finish_trim_alt","kind":"wall","at":[0,0.625,1.125],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_salt_curing_floor","floorId":0,"kind":"hall","x":0,"z":-1.125,"hx":5.0625,"hz":1.9375,"floorY":0.625,"ceiling":3},{"roomId":"ground_cart_loading_bay","floorId":0,"kind":"bay","x":0,"z":1.875,"hx":2.4375,"hz":1,"floorY":0.625,"ceiling":3},{"roomId":"second_dried_fish_loft","floorId":1,"kind":"loft","x":0,"z":-1.125,"hx":5.0625,"hz":1.9375,"floorY":3.875,"ceiling":2.625},{"roomId":"second_hoist_receiving_deck","floorId":1,"kind":"deck","x":0,"z":1.875,"hx":2.4375,"hz":1,"floorY":3.875,"ceiling":2.625}],"connectors":[{"id":"curing_to_bay","kind":"door","from":"ground_salt_curing_floor","to":"ground_cart_loading_bay","points":[[0,0.625,0.6],[0,0.625,1.3]]},{"id":"loft_to_deck","kind":"door","from":"second_dried_fish_loft","to":"second_hoist_receiving_deck","points":[[0,3.875,0.6],[0,3.875,1.3]]},{"id":"curing_to_loft_stairs","kind":"stair","from":"ground_salt_curing_floor","to":"second_dried_fish_loft"}],"targets":[{"id":"curing_target","kind":"room","at":[0,0.625,-1.125]},{"id":"bay_target","kind":"room","at":[0,0.625,1.875]},{"id":"loft_target","kind":"room","at":[0,3.875,-1.125]},{"id":"deck_target","kind":"room","at":[0,3.875,1.875]}],"parts":[{"id":"entry_door","roomId":"ground_cart_loading_bay"},{"id":"finish_trim","roomId":"ground_salt_curing_floor"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_salt_curing_floor","floorId":0,"kind":"hall","x":0,"z":1.125,"hx":5.0625,"hz":1.9375,"floorY":0.625,"ceiling":3},{"roomId":"ground_cart_loading_bay","floorId":0,"kind":"bay","x":0,"z":-1.875,"hx":2.4375,"hz":1,"floorY":0.625,"ceiling":3},{"roomId":"second_dried_fish_loft","floorId":1,"kind":"loft","x":0,"z":1.125,"hx":5.0625,"hz":1.9375,"floorY":3.875,"ceiling":2.625},{"roomId":"second_hoist_receiving_deck","floorId":1,"kind":"deck","x":0,"z":-1.875,"hx":2.4375,"hz":1,"floorY":3.875,"ceiling":2.625}],"connectors":[{"id":"curing_to_bay_alt","kind":"door","from":"ground_salt_curing_floor","to":"ground_cart_loading_bay","points":[[0,0.625,-0.6],[0,0.625,-1.3]]},{"id":"loft_to_deck_alt","kind":"door","from":"second_dried_fish_loft","to":"second_hoist_receiving_deck","points":[[0,3.875,-0.6],[0,3.875,-1.3]]},{"id":"curing_to_loft_stairs_alt","kind":"stair","from":"ground_salt_curing_floor","to":"second_dried_fish_loft"}],"targets":[{"id":"curing_target","kind":"room","at":[0,0.625,1.125]},{"id":"bay_target","kind":"room","at":[0,0.625,-1.875]},{"id":"loft_target","kind":"room","at":[0,3.875,1.125]},{"id":"deck_target","kind":"room","at":[0,3.875,-1.875]}],"parts":[{"id":"entry_door_alt","roomId":"ground_cart_loading_bay"},{"id":"finish_trim_alt","roomId":"ground_salt_curing_floor"}]},{"id":"cargo_arch","kind":"door","frame":"stone_arch","sizeM":[2.2,2.6,0.5]},{"id":"warehouse_stair","kind":"stair","widthM":1,"points":[[0,0,1.3],[0,3.25,-1.3]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"warehouse_stair_alt","kind":"stair","widthM":1,"points":[[0,0,-1.3],[0,3.25,1.3]]},{"id":"cargo_arch_alt","kind":"door","frame":"stone_arch","sizeM":[2.2,2.6,0.5]}]};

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
