/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_rebraced_granary.js
 * Skill 15 Mastercraft standalone building module for LA08 World Event and Estate Blueprints:
 * `c9_blp_rebraced_timber_granary` (新梁加固谷仓 / Rebraced Timber Granary).
 *
 * Postwar reconstructed agricultural granary architecture:
 * - Solid grounded stone plinth apron from y = 0 to grade with stepped buttress footings,
 *   raking shore padstones, and wide front loading dock steps.
 * - Soot-scarred old ashlar lower stone walls braced externally by fresh honey-pine
 *   diagonal timber struts, knee braces, bolted iron tie straps, and full-height external
 *   structural truss frames on all four facades.
 * - Two-tone newly laid terracotta barrel-tile gable roof with ridge cap crest, finials,
 *   and a projecting south cross-gable hoist dormer with cantilevered timber hoist beam,
 *   iron pulley wheel, and suspended hemp rope.
 * - Shuttered ventilation louvers and warm recessed windows on all four facades (`glassPanes`),
 *   plus exterior burlap grain sacks, iron-hooped wooden bushel measures filled with golden
 *   wheat, and a burlap loading canopy (`clothParts`) flanking the front loading doorway.
 * - True 2-story walkable interior: ground stone-flagged grain hall with timber columns,
 *   grain cribs, and rear yard portal; sturdy east honey-pine staircase; and 2nd-floor
 *   ventilated drying loft opening onto the south hoist doors.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_blp_rebraced_timber_granary';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 186; // 11.625m
const DIM_Y = 164; // 10.25m
const DIM_Z = 152; // 9.5m

export const facadePlan = Object.freeze({
  a: 18,
  b: 168,
  c: 18,
  d: 112,
  grade: 12,
  plate: 108,
});

const FLOOR1_Y = facadePlan.grade; // 12 -> 0.75m
const FLOOR2_Y = 64; // 4.0m (slab y = 62..64, clear 1F height y = 13..61 = 3.0625m)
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
      id: 'ground_grain_hall',
      name: '一楼石基储粮主厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 162, y0: 13, y1: 61, z0: 24, z1: 106 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_drying_loft',
      name: '二楼新梁通风晒粮阁',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 162, y0: 65, y1: 107, z0: 24, z1: 106 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 140, x1: 160, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 32, z1: 88 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_loading_doorway',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(32 * VOXEL_SIZE),
      clearHeightMeters: r3(45 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 77, x1: 108, y0: 13, y1: 57, z0: 106, z1: 118 }),
    }),
    Object.freeze({
      id: 'rear_yard_portal',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 81, x1: 104, y0: 13, y1: 52, z0: 14, z1: 24 }),
    }),
    Object.freeze({
      id: 'second_hoist_doors',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 79, x1: 106, y0: 65, y1: 100, z0: 106, z1: 118 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '新梁加固谷仓',
  nameZh: '新梁加固谷仓',
  nameEn: 'Rebraced Timber Granary',
  lore: '焦痕未褪的老石墙上架起崭新松木斜撑桁架，屋脊换铺双色新陶瓦，仓门外堆满秋收新装麻袋与木斗。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_morningstar',
  stories: 2,
  footprintW: 11.625,
  footprintD: 9.5,
  wallHeightM: 10.25,
  roofStyle: 'gable_with_hoist_dormer',
  massingTopology: 'rebraced_timber_granary',
  signatureFeature: 'pine_rebracing_truss_and_harvest_sacks',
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

function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function drawStrut(g, x0, y0, z0, x1, y1, z1, r, color, mat = 1) {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0))));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    clampBox(g, cx - r, cy - r, cz - r, cx + r, cy + r, cz + r, color, mat);
  }
}

function addLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, bronze, 'forged_metal');
}

// Recessed ventilation louver & shuttered window bay for dry grain airflow and strong facade relief
function addLouverWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, lit = true) {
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

  // Back backing: warm interior glow for lit bays or deep shaded louver backing
  if (lit) {
    stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');
  } else {
    stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.sootChar);
  }

  // Deep recessed horizontal ventilation louver slats
  for (let v = vBase + 2; v <= v1 - 2; v += 3) {
    stamp(u0 + 1, v, -3, u1 - 1, v, -1, P.timberCharred);
  }
  // Central vertical mullion post
  stamp(uCenter, vBase, -3, uCenter, v1, -1, P.pineBeam);

  // Projecting fresh honey-pine surround frame & sill with stone corbels
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.pineFresh);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.pineFresh);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.stoneTrim);
  stamp(u0 - 2, vBase - 4, 1, u0, vBase - 3, 2, P.stoneTrim);
  stamp(u1, vBase - 4, 1, u1 + 2, vBase - 3, 2, P.stoneTrim);

  // Heavy pine lintel or relieving arch above the bay
  if (vBase < 50 && halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 1,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.stoneTrim,
      joint: P.sootAsh,
      key: P.terracottaWarm,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 3, P.pineBeam);
    stamp(u0 - 2, v1 + 4, 1, u1 + 2, v1 + 4, 2, P.terracottaWarm);
  }

  // Flanking slatted wooden shutters with forged-iron strap hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterPine);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterPine);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterPine);
    }
    stamp(dir < 0 ? su1 - 2 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 2, vBase + 4, 3, P.iron, 'forged_metal');
    stamp(dir < 0 ? su1 - 2 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 2, v1 - 3, 3, P.iron, 'forged_metal');
  }

  if (lit) {
    glassSpecs.push({
      face,
      plane,
      u: uCenter,
      v: vBase + height * 0.5,
      d: -2.4,
      size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
      tint: 0xffe2a2,
    });
  }
}

// Diagonal fresh honey-pine timber X-brace / chevron truss frame stamped onto an upper wall bay
function addTimberTrussBay(stamp, u0, u1, v0, v1, P) {
  const um = Math.round((u0 + u1) * 0.5);
  const vm = Math.round((v0 + v1) * 0.5);
  // Outer vertical posts and horizontal rails protruding d = 1..3
  stamp(u0, v0, 1, u0 + 2, v1, 3, P.pineBeam);
  stamp(u1 - 2, v0, 1, u1, v1, 3, P.pineBeam);
  stamp(u0, v0, 1, u1, v0 + 2, 3, P.pineFresh);
  stamp(u0, v1 - 2, 1, u1, v1, 3, P.pineFresh);
  // Mid transom rail
  stamp(u0 + 2, vm - 1, 1, u1 - 2, vm + 1, 2, P.pineWarm);
  // Diagonal braces from bottom corners to upper center (chevron A-truss)
  const steps = Math.max(1, v1 - v0);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const v = Math.round(v0 + (v1 - v0) * t);
    const uL = Math.round(u0 + 2 + (um - (u0 + 2)) * t);
    const uR = Math.round(u1 - 2 - (u1 - 2 - um) * t);
    stamp(uL - 1, v, 1, uL + 1, v, 3, P.pineFresh);
    stamp(uR - 1, v, 1, uR + 1, v, 3, P.pineFresh);
  }
  // Forged iron gusset plate at apex
  stamp(um - 2, v1 - 4, 2, um + 2, v1 - 1, 4, P.iron, 'forged_metal');
}

// External diagonal honey-pine raking shore buttress anchored in ground padstone
function addRakingTimberShore(g, face, plane, uCenter, P) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const pt = (u, y, d) => (side ? [plane + sign * d, y, u] : [u, y, plane + sign * d]);

  // Grounded stone footing pad at d = 11..17, y = 0..8
  const [px0, py0, pz0] = pt(uCenter - 3, 0, 10);
  const [px1, py1, pz1] = pt(uCenter + 3, 7, 16);
  clampBox(g, px0, py0, pz0, px1, py1, pz1, P.plinthDarkFlat);
  const [tx0, ty0, tz0] = pt(uCenter - 3, 8, 11);
  const [tx1, ty1, tz1] = pt(uCenter + 3, 10, 15);
  clampBox(g, tx0, ty0, tz0, tx1, ty1, tz1, P.stoneTrim);

  // Heavy diagonal honey-pine shore timber rising from padstone (y=10, d=13) to wall collar (y=62, d=2)
  const [sx0, sy0, sz0] = pt(uCenter, 10, 13);
  const [sx1, sy1, sz1] = pt(uCenter, 62, 2);
  drawStrut(g, sx0, sy0, sz0, sx1, sy1, sz1, 2, P.pineFresh);

  // Secondary lower horizontal tie-beam & inner knee brace connecting shore back to stone wall
  const [hx0, hy0, hz0] = pt(uCenter - 1, 32, 1);
  const [hx1, hy1, hz1] = pt(uCenter + 1, 35, 9);
  clampBox(g, hx0, hy0, hz0, hx1, hy1, hz1, P.pineBeam);
  const [kx0, ky0, kz0] = pt(uCenter, 42, 2);
  const [kx1, ky1, kz1] = pt(uCenter, 56, 5);
  drawStrut(g, kx0, ky0, kz0, kx1, ky1, kz1, 1, P.pineWarm);

  // Forged iron strap bracket & bolts at the wall collar head (y = 58..63) and footing shoe (y = 10..13)
  const [bx0, by0, bz0] = pt(uCenter - 3, 58, 1);
  const [bx1, by1, bz1] = pt(uCenter + 3, 63, 4);
  clampBox(g, bx0, by0, bz0, bx1, by1, bz1, P.iron, 'forged_metal');
  const [fx0, fy0, fz0] = pt(uCenter - 2, 10, 11);
  const [fx1, fy1, fz1] = pt(uCenter + 2, 13, 15);
  clampBox(g, fx0, fy0, fz0, fx1, fy1, fz1, P.iron, 'forged_metal');
}

// Plump harvest burlap grain sack (upright or leaning/stacked) with tied hemp neck
function addGrainSack(g, cx, baseY, cz, rx, ry, rz, P, openTop = false) {
  g.ellipsoid(cx, baseY + ry, cz, rx, ry, rz, P.burlapA);
  // Mid-belly stitched seam band
  clampBox(g, cx - rx + 1, baseY + ry, cz - rz, cx + rx - 1, baseY + ry, cz + rz, P.burlapB);
  if (openTop) {
    // Rolled sack rim with mounded golden wheat grain
    g.ellipsoid(cx, baseY + ry * 2 - 1, cz, rx - 1, 2, rz - 1, P.grainGold);
    g.ellipsoid(cx, baseY + ry * 2, cz, rx - 2, 1, rz - 2, P.grainBright);
  } else {
    // Tied neck with hemp twine and flared ear
    clampBox(g, cx - 2, baseY + ry * 2 - 1, cz - 2, cx + 2, baseY + ry * 2, cz + 2, P.hempRope);
    clampBox(g, cx - 3, baseY + ry * 2 + 1, cz - 2, cx + 3, baseY + ry * 2 + 2, cz + 2, P.burlapB);
  }
}

// Iron-hooped wooden bushel measure filled with golden autumn grain
function addWoodenBushel(g, cx, baseY, cz, radius, height, P) {
  for (let y = baseY; y <= baseY + height; y += 1) {
    const isHoop = y === baseY + 2 || y === baseY + height - 2;
    const r = radius + (isHoop ? 0.5 : 0);
    g.ellipsoid(cx, y, cz, r, 0.6, r, isHoop ? P.iron : P.pineWarm, isHoop ? 'forged_metal' : 1);
  }
  // Rim handles on left/right
  clampBox(g, cx - radius - 2, baseY + height - 1, cz - 1, cx - radius, baseY + height, cz + 1, P.pineBeam);
  clampBox(g, cx + radius, baseY + height - 1, cz - 1, cx + radius + 2, baseY + height, cz + 1, P.pineBeam);
  // Heaped golden wheat grain inside
  g.ellipsoid(cx, baseY + height + 1, cz, radius - 1, 2, radius - 1, P.grainGold);
  g.ellipsoid(cx, baseY + height + 2, cz, Math.max(1, radius - 2), 1, Math.max(1, radius - 2), P.grainBright);
}

function addTimberRingBeam(stamp, u0, u1, y, P, brackets = true) {
  stamp(u0, y, 1, u1, y + 1, 3, P.pineBeam);
  stamp(u0, y + 2, 1, u1, y + 4, 4, P.pineFresh);
  stamp(u0, y + 5, 1, u1, y + 5, 3, P.pineWarm);
  if (brackets) {
    for (let u = u0 + 4; u <= u1 - 4; u += 10) {
      stamp(u, y - 3, 1, u + 2, y - 1, 3, P.pineBeam);
      stamp(u, y + 2, 4, u + 2, y + 3, 5, P.iron, 'forged_metal');
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.stoneTrim);
  }
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x4a4742, 8),
    plinthDarkFlat: 0x4a4742,
    plinthStone: coarsePaint('ashlar', 0x67625a, 8),
    stoneOld: coarsePaint('ashlar', 0x867f73, 6),
    stoneTrim: 0x9e9585,
    stoneFloor: coarsePaint('ashlar', 0x7a7469, 8),
    sootChar: 0x2f2c29,
    sootAsh: 0x45403a,
    sootMid: 0x5c554c,
    plasterWarm: coarsePaint('plaster', 0xe2d6be, 8),
    plasterShade: 0xcabca1,
    pineFresh: 0xd4a45e,
    pineWarm: 0xbc8847,
    pineBeam: 0x996934,
    pinePlank: coarsePaint('timber', 0xc49250, 8),
    timberCharred: 0x4d3a2a,
    shutterPine: 0x8b5d33,
    shutterDark: 0x5b3b20,
    terracottaBright: 0xc96540,
    terracottaWarm: 0xb65232,
    terracottaDeep: 0x8c3c24,
    terracottaRidge: 0x77321e,
    burlapA: 0xc2a878,
    burlapB: 0xa68c5d,
    hempRope: 0x866d42,
    grainGold: 0xe6bc4e,
    grainBright: 0xf4d472,
    windowGlow: 0xffd578,
    lanternGlow: 0xffe59b,
    iron: 0x353b42,
    bronze: 0xc29242,
    bannerAmber: 0xc8742a,
    bannerCream: 0xefe5cf,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED STONE PLINTH, LOADING DOCK & FOOTING APRON (y = 0..12)
  // =========================================================================
  // Broad solid foundation skirt reaching x = 2..183, z = 2..149 (minY = 0)
  clampBox(g, 6, 0, 6, 180, 4, 120, P.plinthDark);
  clampBox(g, 12, 4, 12, 174, grade, 118, P.plinthStone);
  // Side stone drainage aprons & buttress pad ledges reaching x = 2 and x = 183
  clampBox(g, 2, 0, 14, 12, 5, 112, P.plinthDark);
  clampBox(g, 174, 0, 14, 183, 5, 112, P.plinthDark);
  // North rear yard stone apron reaching z = 2
  clampBox(g, 16, 0, 2, 170, 5, 14, P.plinthDark);
  clampBox(g, 74, 0, 2, 112, 10, 18, P.plinthStone);
  clampBox(g, 76, 0, 2, 110, 6, 8, P.stoneFloor);

  // South front harvest loading platform & stepped cart ramp reaching z = 149
  clampBox(g, 34, 0, 112, 152, 5, 146, P.plinthDark);
  clampBox(g, 38, 5, 112, 148, 12, 138, P.plinthStone);
  // Central loading steps descending to z = 149
  clampBox(g, 72, 0, 138, 114, 9, 142, P.stoneFloor);
  clampBox(g, 74, 0, 143, 112, 6, 146, P.stoneFloor);
  clampBox(g, 76, 0, 147, 110, 3, 149, P.stoneFloor);
  // Heavy stone cheek curbs flanking the loading steps
  for (const cx of [70, 113]) {
    clampBox(g, cx, 4, 134, cx + 3, 14, 147, P.stoneTrim);
  }

  // Carved drainage arches in the plinth skirt on east/west/north
  for (const az of [36, 65, 94]) {
    g.clearBox(4, 2, az - 6, 13, 8, az + 6);
    clampBox(g, 9, 8, az - 7, 13, 10, az + 7, P.stoneTrim);
    g.clearBox(173, 2, az - 6, 182, 8, az + 6);
    clampBox(g, 173, 8, az - 7, 177, 10, az + 7, P.stoneTrim);
  }

  // =========================================================================
  // 2. MAIN TWO-STORY SHELL: SOOT-SCARRED LOWER STONE + UPPER TIMBER LOFT
  // =========================================================================
  // Lower 1F old ashlar stone shell (y = 12..62)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 2, d, P.stoneOld);
  // Upper 2F lime-plastered timber-framed drying loft shell (y = 63..108)
  clampBox(g, a, FLOOR2_Y - 1, c, b, plate, d, P.plasterWarm);

  // Organic postwar soot-scorch patches across the lower old stone courses (y = 14..58)
  const scorchPatches = [
    // Front soot scars flanking loading doorway
    [28, 16, d - 1, 52, 44, d, P.sootAsh],
    [34, 20, d - 1, 46, 36, d, P.sootChar],
    [130, 16, d - 1, 158, 46, d, P.sootAsh],
    [138, 22, d - 1, 150, 38, d, P.sootChar],
    // Rear soot scars
    [30, 16, c, 58, 48, c + 1, P.sootAsh],
    [38, 22, c, 50, 38, c + 1, P.sootChar],
    [122, 16, c, 156, 44, c + 1, P.sootAsh],
    [132, 20, c, 146, 34, c + 1, P.sootChar],
    // West & East soot scars
    [a, 16, 30, a + 1, 48, 56, P.sootAsh],
    [a, 22, 36, a + 1, 38, 48, P.sootChar],
    [a, 16, 76, a + 1, 44, 100, P.sootMid],
    [b - 1, 16, 32, b, 46, 58, P.sootAsh],
    [b - 1, 20, 38, b, 36, 50, P.sootChar],
    [b - 1, 16, 74, b, 42, 98, P.sootMid],
  ];
  for (const [x0, y0, z0, x1, y1, z1, col] of scorchPatches) {
    clampBox(g, x0, y0, z0, x1, y1, z1, col);
  }

  // Carve 1F walkable interior (x = 24..162, y = 13..61, z = 24..106)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  // Carve 2F walkable interior (x = 24..162, y = 65..107, z = 24..106)
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  // 1F stone-flagged floor & 2F honey-pine plank floor slab (y = 62..64)
  clampBox(g, a + 6, grade, c + 6, b - 6, grade, d - 6, P.stoneFloor);
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.pinePlank);

  // Heavy fresh honey-pine interior ceiling joists & support posts
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.pineBeam);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.pineBeam);
  }
  for (const px of [58, 126]) {
    for (const pz of [46, 82]) {
      clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 3, pz + 2, P.stoneTrim);
      clampBox(g, px - 1, grade + 4, pz - 1, px + 1, FLOOR2_Y - 4, pz + 1, P.pineBeam);
      // Interior diagonal knee braces at post tops
      clampBox(g, px - 4, FLOOR2_Y - 7, pz - 1, px + 4, FLOOR2_Y - 5, pz + 1, P.pineFresh);
    }
  }

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF, TIMBER TRUSSES & RAKING SHORES
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Horizontal plinth courses, mid-story timber ring beams, upper eave cornice & corner quoins
  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    // Rusticated stone dado & drip ledge (y = 12..18)
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthStone);
    stamp(u0, grade + 4, 1, u1, grade + 5, 3, P.stoneTrim);
    // Mid-1F horizontal stone relief band (y = 36..38)
    stamp(u0, 36, 1, u1, 37, 2, P.stoneTrim);
    // Heavy fresh honey-pine ring-beam collar at 1F/2F transition (y = 59..64)
    addTimberRingBeam(stamp, u0, u1, 59, P, true);
    // Upper 2F eave wall-plate beam with brackets (y = 102..107)
    addTimberRingBeam(stamp, u0, u1, 102, P, true);
    // Corner stone quoins on lower 1F & heavy corner pine posts on upper 2F
    addCornerQuoins(stamp, u0, 1, grade + 6, 58, P);
    addCornerQuoins(stamp, u1, -1, grade + 6, 58, P);
    stamp(u0, 65, 1, u0 + 3, 102, 3, P.pineBeam);
    stamp(u1 - 3, 65, 1, u1, 102, 3, P.pineBeam);
  }

  // --- FRONT (SOUTH) FACADE ---
  for (const px of [28, 68, 118, 158]) {
    steppedPier(fFront, { center: px, base: grade, spring: 58, half: 3, stone: P.stoneTrim, trim: P.plinthDarkFlat });
  }
  // External honey-pine raking shores bracing the fire-scarred stone lower front wall
  for (const sx of [32, 154]) {
    addRakingTimberShore(g, 'front', d, sx, P);
  }
  // Main 1F wide grain loading doorway (clear x = 77..108, y = 13..57, z = 106..118)
  g.clearBox(77, grade + 1, d - 6, 108, 57, d + 6);
  archRing(fFront, {
    center: 93,
    spring: 42,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: P.stoneTrim,
    joint: P.sootChar,
    key: P.terracottaWarm,
  });
  // Fresh pine timber reinforcing posts framing the loading doorway
  fFront(73, grade + 1, -2, 76, 58, 3, P.pineBeam);
  fFront(109, grade + 1, -2, 112, 58, 3, P.pineBeam);
  fFront(73, 55, -2, 112, 58, 4, P.pineFresh);
  // Open hinged double barn-door leaves pinned outward beside doorway
  fFront(62, grade + 2, 2, 72, 54, 3, P.shutterPine);
  fFront(113, grade + 2, 2, 123, 54, 3, P.shutterPine);
  for (const dy of [20, 46]) {
    fFront(63, dy, 3, 73, dy + 1, 4, P.iron, 'forged_metal');
    fFront(112, dy, 3, 122, dy + 1, 4, P.iron, 'forged_metal');
  }
  // Flanking 1F louvered ventilation windows on Front
  for (const wx of [48, 138]) {
    addLouverWindowBay(g, fFront, 'front', d, wx, 24, 7, 24, P, glassSpecs, true);
  }
  // Upper 2F Front: external honey-pine chevron truss bays + central 2F hoist loft doors
  addTimberTrussBay(fFront, 22, 66, 65, 102, P);
  addTimberTrussBay(fFront, 120, 164, 65, 102, P);
  for (const wx of [44, 142]) {
    addLouverWindowBay(g, fFront, 'front', d, wx, 72, 6, 22, P, glassSpecs, true);
  }
  // 2F Hoist Loft Loading Doors (clear x = 79..106, y = 65..100)
  g.clearBox(79, FLOOR2_Y + 1, d - 6, 106, 100, d + 4);
  fFront(75, FLOOR2_Y + 1, -2, 78, 101, 3, P.pineBeam);
  fFront(107, FLOOR2_Y + 1, -2, 110, 101, 3, P.pineBeam);
  fFront(75, 99, -2, 110, 102, 4, P.pineFresh);
  // Timber safety guardrail across bottom of 2F hoist opening
  fFront(78, FLOOR2_Y + 2, 1, 107, FLOOR2_Y + 4, 2, P.pineFresh);
  fFront(78, FLOOR2_Y + 10, 1, 107, FLOOR2_Y + 11, 2, P.pineFresh);
  for (let gx = 82; gx <= 104; gx += 6) {
    fFront(gx, FLOOR2_Y + 2, 1, gx + 1, FLOOR2_Y + 10, 2, P.pineWarm);
  }

  // --- REAR (NORTH) FACADE ---
  for (const px of [28, 66, 120, 158]) {
    steppedPier(fRear, { center: px, base: grade, spring: 58, half: 3, stone: P.stoneTrim, trim: P.plinthDarkFlat });
  }
  for (const sx of [48, 138]) {
    addRakingTimberShore(g, 'rear', c, sx, P);
  }
  // Rear yard portal (clear x = 81..104, y = 13..52)
  g.clearBox(81, grade + 1, c - 4, 104, 52, c + 6);
  archRing(fRear, {
    center: 93,
    spring: 40,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.stoneTrim,
    joint: P.sootChar,
    key: P.terracottaWarm,
  });
  fRear(78, grade + 1, -2, 80, 54, 3, P.pineBeam);
  fRear(105, grade + 1, -2, 107, 54, 3, P.pineBeam);
  // Rear 1F ventilation louvers & 2F full-width honey-pine truss frames with windows
  addLouverWindowBay(g, fRear, 'rear', c, 46, 24, 6, 22, P, glassSpecs, false);
  addLouverWindowBay(g, fRear, 'rear', c, 140, 24, 6, 22, P, glassSpecs, false);
  addTimberTrussBay(fRear, 22, 68, 65, 102, P);
  addTimberTrussBay(fRear, 70, 116, 65, 102, P);
  addTimberTrussBay(fRear, 118, 164, 65, 102, P);
  for (const wx of [45, 93, 141]) {
    addLouverWindowBay(g, fRear, 'rear', c, wx, 72, 6, 22, P, glassSpecs, wx === 93);
  }

  // --- LEFT (WEST) FACADE ---
  for (const pz of [28, 65, 102]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 58, half: 3, stone: P.stoneTrim, trim: P.plinthDarkFlat });
  }
  for (const sz of [46, 84]) {
    addRakingTimberShore(g, 'left', a, sz, P);
  }
  addTimberTrussBay(fLeft, 22, 64, 65, 102, P);
  addTimberTrussBay(fLeft, 66, 108, 65, 102, P);
  for (const wz of [44, 86]) {
    addLouverWindowBay(g, fLeft, 'left', a, wz, 24, 6, 22, P, glassSpecs, wz === 44);
    addLouverWindowBay(g, fLeft, 'left', a, wz, 72, 6, 22, P, glassSpecs, true);
  }

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [28, 65, 102]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 58, half: 3, stone: P.stoneTrim, trim: P.plinthDarkFlat });
  }
  for (const sz of [46, 84]) {
    addRakingTimberShore(g, 'right', b, sz, P);
  }
  addTimberTrussBay(fRight, 22, 64, 65, 102, P);
  addTimberTrussBay(fRight, 66, 108, 65, 102, P);
  for (const wz of [44, 86]) {
    addLouverWindowBay(g, fRight, 'right', b, wz, 24, 6, 22, P, glassSpecs, wz === 86);
    addLouverWindowBay(g, fRight, 'right', b, wz, 72, 6, 22, P, glassSpecs, true);
  }

  // =========================================================================
  // 4. TWO-TONE NEW TERRACOTTA GABLE ROOF & SOUTH GABLE HOIST DORMER
  // =========================================================================
  const over = 8;
  const rx0 = a - over;
  const rx1 = b + over;
  const rz0 = c - over;
  const rz1 = d + over;
  const rcz = Math.round((c + d) * 0.5); // 65
  const halfSpanZ = (d - c) * 0.5 + over; // 55
  const roofRise = 48; // peak at y = 108 + 48 = 156, ridge crest to y = 162

  // Exposed honey-pine rafter tails under north & south eaves
  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, plate - 2, rz0 + 1, x + 1, plate - 1, c, P.pineBeam);
    clampBox(g, x, plate - 2, d, x + 1, plate - 1, rz1 - 1, P.pineBeam);
  }

  // West & East stone-and-pine gable walls with exposed fresh honey-pine king-post trusses
  for (let z = c; z <= d; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    clampBox(g, a, plate, z, a + 4, h - 1, z, P.plasterWarm);
    clampBox(g, b - 4, plate, z, b, h - 1, z, P.plasterWarm);
  }
  // Exposed exterior king-post timber trusses on both West & East gables
  for (const gx of [a - 2, b + 1]) {
    clampBox(g, gx, plate, c + 4, gx + 1, plate + 2, d - 4, P.pineBeam);
    clampBox(g, gx, plate + 2, rcz - 2, gx + 1, plate + roofRise - 4, rcz + 2, P.pineFresh);
    drawStrut(g, gx, plate + 12, rcz, gx, plate + 30, rcz - 18, 1, P.pineFresh);
    drawStrut(g, gx, plate + 12, rcz, gx, plate + 30, rcz + 18, 1, P.pineFresh);
    // Small triangular gable vent louver
    clampBox(g, gx, plate + 20, rcz - 6, gx + 1, plate + 28, rcz + 6, P.timberCharred);
  }

  // Main pitched two-tone newly laid terracotta roof (ridge along X)
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    for (let x = rx0; x <= rx1; x += 1) {
      const rib = Math.floor(x / 5) % 2 === 0 ? 1 : 0;
      const band = Math.floor(Math.abs(z - rcz) / 8) % 2 === 0;
      const tileCol = band ? (rib ? P.terracottaBright : P.terracottaWarm) : (rib ? P.terracottaWarm : P.terracottaDeep);
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, tileCol);
    }
  }
  // Bargeboards along West & East gable eaves
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    clampBox(g, rx0, h - 3, z, rx0 + 2, h + 1, z, P.pineFresh);
    clampBox(g, rx1 - 2, h - 3, z, rx1, h + 1, z, P.pineFresh);
  }

  // Prominent terracotta ridge cap crest & forged-bronze roof finials (y = 155..162)
  clampBox(g, rx0 - 1, 155, rcz - 2, rx1 + 1, 158, rcz + 2, P.terracottaRidge);
  clampBox(g, rx0 + 2, 159, rcz - 1, rx1 - 2, 159, rcz + 1, P.bronze, 'forged_metal');
  for (const fx of [rx0 + 4, 93, rx1 - 4]) {
    clampBox(g, fx - 1, 159, rcz - 1, fx + 1, 161, rcz + 1, P.iron, 'forged_metal');
    clampBox(g, fx, 162, rcz, fx, 162, rcz, P.bronze, 'forged_metal');
  }

  // South Cross-Gable Hoist Dormer (x = 70..116, z = 100..124, peak y = 144)
  const dcx = 93;
  const dHalfX = 24;
  for (let x = dcx - dHalfX; x <= dcx + dHalfX; x += 1) {
    const u = Math.abs(x - dcx) / dHalfX;
    const dh = 108 + Math.round(35 * Math.max(0, 1 - u));
    // Dormer gable face at z = d..d+2
    if (Math.abs(x - dcx) <= 20) {
      clampBox(g, x, 104, d, x, dh - 2, d + 2, P.plasterWarm);
    }
    // Two-tone terracotta dormer roof extending south to z = 124
    const rib = Math.floor(x / 5) % 2 === 0 ? 1 : 0;
    const col = rib ? P.terracottaBright : P.terracottaWarm;
    clampBox(g, x, dh - 2, 92, x, dh + rib, 124, col);
    // Fresh honey-pine front gable bargeboard
    clampBox(g, x, dh - 3, 123, x, dh + 1, 125, P.pineFresh);
  }
  // Dormer ridge cap & heavy cantilevered honey-pine gable hoist beam (z = 100..136)
  clampBox(g, dcx - 2, 143, 92, dcx + 2, 145, 125, P.terracottaRidge);
  clampBox(g, dcx - 2, 134, 102, dcx + 2, 138, 136, P.pineFresh);
  // Diagonal hoist beam brace anchored into gable face
  drawStrut(g, dcx, 120, d + 2, dcx, 135, 130, 1, P.pineBeam);
  // Forged iron pulley wheel & bracket at tip of hoist beam (z = 132..135)
  clampBox(g, dcx - 2, 130, 132, dcx + 2, 134, 135, P.iron, 'forged_metal');
  clampBox(g, dcx - 1, 127, 133, dcx + 1, 130, 134, P.bronze, 'forged_metal');
  // Hanging hemp hoist rope descending toward loading bay (y = 84..127) with iron cargo hook
  clampBox(g, dcx, 86, 133, dcx, 127, 133, P.hempRope);
  clampBox(g, dcx - 1, 83, 132, dcx + 1, 86, 134, P.iron, 'forged_metal');

  // =========================================================================
  // 5. HARVEST BURLAP GRAIN SACKS, WOODEN BUSHEL MEASURES & LOADING PROPS
  // =========================================================================
  // Left harvest stack cluster outside loading doorway (x = 42..68, z = 118..136, y = 13..)
  // Timber pallet planks keeping grain dry off stone deck
  clampBox(g, 42, 13, 118, 68, 14, 136, P.pineBeam);
  addGrainSack(g, 48, 15, 123, 5, 5, 4, P, false);
  addGrainSack(g, 58, 15, 122, 5, 5, 4, P, false);
  addGrainSack(g, 52, 15, 131, 5, 4, 4, P, true); // Open sack brimming with golden wheat
  addGrainSack(g, 62, 15, 130, 4, 5, 4, P, false);
  addGrainSack(g, 53, 24, 124, 5, 4, 4, P, false); // Second-tier stacked sack
  // Wooden bushel measures filled with golden grain next to left stack
  addWoodenBushel(g, 45, 15, 133, 4, 7, P);
  addWoodenBushel(g, 66, 13, 139, 3, 6, P);

  // Right harvest stack cluster outside loading doorway (x = 118..146, z = 118..136, y = 13..)
  clampBox(g, 118, 13, 118, 144, 14, 136, P.pineBeam);
  addGrainSack(g, 124, 15, 123, 5, 5, 4, P, false);
  addGrainSack(g, 135, 15, 123, 5, 5, 4, P, false);
  addGrainSack(g, 129, 15, 131, 5, 4, 4, P, false);
  addGrainSack(g, 139, 15, 131, 4, 5, 4, P, true); // Open sack showing golden harvest wheat
  addGrainSack(g, 130, 24, 124, 5, 4, 4, P, false);
  addWoodenBushel(g, 120, 15, 132, 4, 7, P);
  addWoodenBushel(g, 145, 13, 126, 3, 6, P);

  // Hanging warm iron-and-bronze lanterns flanking the main loading doorway & 2F hoist loft
  addLantern(g, 71, 57, d + 4, P.bronze, P.iron, P.lanternGlow);
  addLantern(g, 115, 57, d + 4, P.bronze, P.iron, P.lanternGlow);
  addLantern(g, 75, 102, d + 4, P.bronze, P.iron, P.lanternGlow);
  addLantern(g, 111, 102, d + 4, P.bronze, P.iron, P.lanternGlow);

  // =========================================================================
  // 6. WALKABLE INTERIOR STAIRCASE & GRANARY FURNISHINGS
  // =========================================================================
  // Cut clean stairwell opening in 2F floor slab along East wall (x = 140..160, z = 32..86)
  g.clearBox(140, FLOOR2_Y - 2, 32, 160, FLOOR2_Y + 1, 86);
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 84 - s * 2;
    clampBox(g, 142, FLOOR1_Y + 1, sz - 1, 160, sy, sz, P.pinePlank);
    clampBox(g, 141, sy + 1, sz, 142, sy + 11, sz, P.pineBeam);
    clampBox(g, 141, sy + 11, sz - 1, 142, sy + 12, sz + 1, P.pineFresh);
  }
  // 2F stairwell safety balustrade
  clampBox(g, 139, FLOOR2_Y + 1, 32, 140, FLOOR2_Y + 12, 86, P.pineBeam);
  for (let z = 36; z <= 82; z += 6) {
    g.clearBox(139, FLOOR2_Y + 3, z, 140, FLOOR2_Y + 10, z + 3);
  }

  // 1F Interior slatted grain storage bins along West wall + central tally table
  clampBox(g, 28, grade + 1, 34, 46, grade + 14, 58, P.pineWarm);
  clampBox(g, 30, grade + 13, 36, 44, grade + 15, 56, P.grainGold);
  clampBox(g, 28, grade + 1, 66, 46, grade + 14, 92, P.pineWarm);
  clampBox(g, 30, grade + 13, 68, 44, grade + 15, 90, P.grainBright);
  // Central grain weighing table
  clampBox(g, 82, grade + 1, 56, 104, grade + 9, 72, P.pineBeam);
  g.clearBox(85, grade + 1, 59, 101, grade + 7, 69);
  addWoodenBushel(g, 93, grade + 10, 64, 3, 5, P);

  // 2F Interior drying loft grain cribs & stacked sacks
  clampBox(g, 28, FLOOR2_Y + 1, 32, 54, FLOOR2_Y + 10, 56, P.pineFresh);
  clampBox(g, 30, FLOOR2_Y + 9, 34, 52, FLOOR2_Y + 11, 54, P.grainGold);
  addGrainSack(g, 38, FLOOR2_Y + 1, 78, 5, 5, 4, P, false);
  addGrainSack(g, 48, FLOOR2_Y + 1, 82, 5, 5, 4, P, true);

  // Re-assert clear 1F main loading doorway, rear yard portal, and 2F hoist opening
  g.clearBox(77, grade + 1, d - 6, 108, 57, d + 6);
  g.clearBox(81, grade + 1, c - 4, 104, 52, c + 6);
  g.clearBox(79, FLOOR2_Y + 1, d - 6, 106, 100, d + 4);

  // =========================================================================
  // 7. BURLAP LOADING AWNINGS & HARVEST GUILD PENNANT (`clothParts`)
  // =========================================================================
  // Sloped burlap rain/sun tarps sheltering the exterior grain sack stacks
  for (const ax of [55, 131]) {
    clothSpecs.push({
      pos: [ax, 58, d + 7],
      size: [1.85, 0.95],
      rotation: [0.46, 0, 0],
      tint: P.burlapA,
      pin: 'top',
      amplitude: 0.035,
    });
  }
  // Harvest guild cloth banner hanging under the 2F hoist gable
  clothSpecs.push({
    pos: [93, 114, d + 4.2],
    size: [0.72, 1.05],
    tint: P.bannerAmber,
    pin: 'top',
    amplitude: 0.055,
  });
  // Peak wind pennant flying from the central roof ridge finial
  clothSpecs.push({
    pos: [99.5, 160.5, rcz],
    size: [0.88, 0.36],
    tint: P.bannerCream,
    pin: 'left',
    amplitude: 0.065,
  });

  // =========================================================================
  // 8. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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
        phase: r3(idx * 0.83),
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
    kineticParts,
    groundOffsetY: 0,
  });
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.roomKit = roomKit;
  h.kineticParts = kineticParts;
  return h;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'grain_tally_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 0.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 1.25 }) }),
  }),
  Object.freeze({
    id: 'hoist_loft_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.0, z: 0.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.0, z: -0.6875 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.0, z: 0.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'grain_tally_port',
      kind: 'station',
      domain: 'granary_logistics',
      socket: 'grain_tally_station',
      at: Object.freeze([0, 0.75, 0.25]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,12,10],"options":["plan_primary","plan_alt"]},{"id":"stair_f1_to_f2","kind":"stair","at":[2,0.75,-0.6875],"yaw":0,"sizeM":[4,7,2],"options":["pine_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.75,-0.6875],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_pine","trim_weathered"]},{"id":"stair_f1_to_f2_alt","kind":"stair","at":[2,0.75,0.6875],"yaw":0,"sizeM":[4,7,2],"options":["pine_stair_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_grain_hall","floorId":0,"kind":"storage","x":0,"z":-0.6875,"hx":4.3125,"hz":2.5625,"floorY":0.75,"ceiling":3.0625},{"roomId":"second_drying_loft","floorId":1,"kind":"storage","x":0,"z":-0.6875,"hx":4.3125,"hz":2.5625,"floorY":4,"ceiling":2.6875}],"connectors":[{"id":"stair_f1_to_f2","kind":"stair","from":"ground_grain_hall","to":"second_drying_loft"}],"targets":[{"id":"grain_hall_focus","kind":"room","at":[0,0.75,-0.6875]},{"id":"drying_loft_focus","kind":"room","at":[0,4,-0.6875]}],"parts":[{"id":"finish_trim","roomId":"ground_grain_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_grain_hall","floorId":0,"kind":"storage","x":0,"z":0.6875,"hx":4.3125,"hz":2.5625,"floorY":0.75,"ceiling":3.0625},{"roomId":"second_drying_loft","floorId":1,"kind":"storage","x":0,"z":0.6875,"hx":4.3125,"hz":2.5625,"floorY":4,"ceiling":2.6875}],"connectors":[{"id":"stair_f1_to_f2_alt","kind":"stair","from":"ground_grain_hall","to":"second_drying_loft"}],"targets":[{"id":"grain_hall_focus","kind":"room","at":[0,0.75,0.6875]},{"id":"drying_loft_focus","kind":"room","at":[0,4,0.6875]}],"parts":[{"id":"finish_trim","roomId":"ground_grain_hall"}]},{"id":"pine_stair","kind":"stair","widthM":1.15,"points":[[-1.2,0,0],[1.2,3.25,0]]},{"id":"trim_pine","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"pine_stair_alt","kind":"stair","widthM":1.15,"points":[[-1.2,0,0],[1.2,3.25,0]]}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  atomicSpec,
  interactionSockets,
  furnishingMeta,
  roomKit,
  kineticParts,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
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
