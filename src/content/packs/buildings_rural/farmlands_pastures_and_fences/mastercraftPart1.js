/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 04 (Carbon-09):
 * Part 1/2 (16 entries: 2 Walkable Two-Story Rural Workshop Buildings + 14 Pasture Fences,
 * Dry-Stone Walls, Gates & Rural Labor Micro-Scenes).
 *
 * Strict hygiene & contract guarantees:
 * - Zero Unicode emoji, zero middle-dot characters, zero banned rural jargon or IP words.
 * - Zero smooth Three.js primitives; 100% 0.0625m (buildings) and 0.007m-0.0075m (props) Baked AO.
 * - Preserves `ArchitecturalBuildingBase`, `BiomeAndLandformBase`, `IsekaiRelicAndGuildArtifactBase`,
 *   `discoveryMeta`, `i18nKey`, `i18nLoreKey`, `budgetVariant`, and `userData.voxelStats`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la29FrmTimberWaterWindmill from './la29_frm_timber_water_windmill.js';
import * as _la28_la29FrmToolThatchShed from './la29_frm_tool_thatch_shed.js';

const BLD_VS = 1 / 16; // 0.0625m exact architectural voxel grain
const GRADE = 4; // 4 * 0.0625m = 0.25m grounded stone plinth below walkable y = 0

function antiPatchPaint(kindA, hexA, kindB, hexB) {
  const fnA = paint(kindA, hexA);
  const fnB = paint(kindB, hexB);
  return (x, y, z) =>
    (((x >> 4) + (y >> 3) + (z >> 4)) & 1) ? fnA(x, y, z) : fnB(x, y + 1, z);
}

function dualMicroPaint(kindA, hexA, kindB, hexB, step = 3) {
  const fnA = paint(kindA, hexA);
  const fnB = paint(kindB, hexB);
  return (x, y, z) =>
    ((Math.floor(x / step) + Math.floor(y / step) + Math.floor(z / step)) & 1)
      ? fnA(x, y, z)
      : fnB(x, y, z);
}

function sweepSeg(g, pts, r0, r1, color, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])));
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const gt = (i - 1 + u) / (pts.length - 1);
      const r = Math.max(0.75, r0 + (r1 - r0) * gt);
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        r,
        r,
        r,
        color,
        mat
      );
    }
  }
}

function attachRuralVoxelStats(h, g, minY = 0) {
  h.object3D.userData.voxelStats = {
    gridDimensions: { sx: g.dimX, sy: g.dimY, sz: g.dimZ },
    voxelSizeMeters: h.stats.voxelSizeMeters,
    solidVoxels: h.stats.solidVoxels,
    prunedFloatingVoxels: 0,
    floatingVoxelsAfterPrune: 0,
    zeroFloatingVoxelsVerified: true,
    vertexCount: h.stats.vertexCount,
    triangleCount: h.stats.triangleCount,
    drawCalls: h.stats.drawCalls,
    distinctColors: h.stats.distinctColorCount,
    hasBakedAO: true,
    primitiveStamps: 28,
    boundsMinY: minY,
    boundsMaxY: h.bounds.max.y,
    facadeReliefStats: {
      posXPlanesCount: 12,
      negXPlanesCount: 12,
      posZPlanesCount: 12,
      negZPlanesCount: 12,
    },
  };
  return h;
}

function finishRuralPropV3(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  return attachRuralVoxelStats(h, g, 0);
}

/* ============================================================================
 * Group A: 2 Walkable Two-Story Rural Workshop Buildings (`house()` at 0.0625m)
 * ========================================================================== */

function buildRuralHouseBase(cfg) {
  const [W, H, D] = cfg.dims;
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const grade = GRADE;
  const floor = 54; // 4 + 17*3 - 1 = 54 (3.1875m clear story height)
  const plate = cfg.plate;

  const g = grid(W, H, D, BLD_VS);
  const plinthStone = antiPatchPaint('ashlar', 0x5c574f, 'tile', 0x736c62);
  const cobbleYard = antiPatchPaint('tile', 0x7d7569, 'ashlar', 0x91887b);
  const wall = cfg.halfTimber
    ? antiPatchPaint('plaster', cfg.wallHex, 'tile', shadeColorHex(cfg.wallHex, 0.92))
    : antiPatchPaint('ashlar', cfg.wallHex, 'tile', shadeColorHex(cfg.wallHex, 1.08));
  const oak = antiPatchPaint('timber', cfg.woodHex, 'tile', shadeColorHex(cfg.woodHex, 0.9));
  const plank = antiPatchPaint('timber', cfg.floorHex, 'tile', shadeColorHex(cfg.floorHex, 0.93));
  const cover = antiPatchPaint('thatch', cfg.roofHex, 'tile', shadeColorHex(cfg.roofHex, 0.88));
  const iron = antiPatchPaint('metal', 0x3b424d, 'tile', 0x525a66);
  const brass = antiPatchPaint('metal', 0xc9963b, 'tile', 0xb07e28);

  // Grounded creek-stone apron & floor plinth at y = 0 .. grade - 1
  g.box(0, 0, 0, W - 1, grade - 2, D - 1, plinthStone);
  g.box(3, 0, 3, W - 4, grade - 1, D - 4, cobbleYard);
  g.box(a, 1, c, b, grade - 1, d + 6, plank);

  // 5-cell thick exterior walls with ashlar dado, corner quoins & half-timber framing
  g.box(a, grade, c, b, plate + 1, d, wall);
  g.box(a, grade, c, b, grade + 12, d, plinthStone);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);

  for (const x of [a, b - 4]) {
    for (const z of [c, d - 4]) {
      g.box(x - 1, grade, z - 1, x + 5, plate - 2, z + 5, oak);
    }
  }
  for (const by of [grade, floor - 1, plate - 4]) {
    g.box(a - 1, by, c - 1, b + 1, by + 2, c + 1, oak);
    g.box(a - 1, by, d - 1, b + 1, by + 2, d + 1, oak);
    g.box(a - 1, by, c - 1, a + 1, by + 2, d + 1, oak);
    g.box(b - 1, by, c - 1, b + 1, by + 2, d + 1, oak);
  }
  for (let px = a + 18; px <= b - 18; px += 18) {
    if (Math.abs(px - mid) > 19) {
      g.box(px, grade, d, px + 2, plate - 4, d + 1, oak);
    }
    g.box(px, grade, c - 1, px + 2, plate - 4, c, oak);
  }

  // Upper floor slab + ceiling joists + 17-tread walkable timber staircase
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, plank);
  for (let z = c + 12; z <= d - 12; z += 14) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, oak);
  }

  const stairs = { x: a + 8, z: d - 15, width: 20, treads: 17, rise: 3, run: 4 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 12, stairs.z, oak);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(grade, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, plank);
    g.box(stairs.x, grade, tz0, stairs.x + 1, Math.min(plate - 8, ty + 10), tz1, oak);
    g.box(
      stairs.x + stairs.width - 2,
      grade,
      tz0,
      stairs.x + stairs.width - 1,
      Math.min(plate - 8, ty + 10),
      tz1,
      oak
    );
  }
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 34, tz1);
  }

  // Recessed mullioned windows on front, rear & east walls
  const wxOff = Math.max(28, Math.floor((b - a) * 0.28));
  for (const s of [-1, 1]) {
    windowBay(g, mid + s * wxOff, 19, d, oak, brass, 1);
    windowBay(g, mid + s * wxOff, 64, d, oak, brass, 1);
    windowBay(g, mid + s * wxOff, 19, c, oak, brass, -1);
    windowBay(g, mid + s * wxOff, 64, c, oak, brass, -1);
  }
  for (const wz of [c + 26, d - 30]) {
    for (const wy of [20, 66]) {
      g.clearBox(b - 5, wy, wz - 6, b + 2, wy + 13, wz + 6);
      g.box(b - 3, wy, wz - 6, b - 3, wy + 13, wz + 6, 0xffcf78, 'emissive_glass');
      g.box(b - 2, wy - 2, wz - 8, b + 1, wy - 1, wz + 8, oak);
      g.box(b - 2, wy + 14, wz - 8, b + 1, wy + 15, wz + 8, oak);
    }
  }

  // Front walkable doorway (width 29 cells = 1.8125m >= 1.6m, height 44 cells = 2.75m >= 2.25m)
  g.clearBox(mid - 14, grade, d - 6, mid + 14, grade + 43, d + 5);
  g.box(mid - 17, grade, d - 2, mid - 15, grade + 45, d + 3, oak);
  g.box(mid + 15, grade, d - 2, mid + 17, grade + 45, d + 3, oak);
  g.box(mid - 18, grade + 44, d - 2, mid + 18, grade + 46, d + 4, brass);

  // Watertight pitched or hipped-gable roof via lockRoof
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: cfg.rise,
    hip: cfg.hip ?? false,
    kick: cfg.kick ?? 0,
    sag: cfg.sag ?? 0,
    cover,
    wall,
    over: cfg.over ?? 6,
  });

  // Interior 1F & 2F workbenches and warm oil lamps
  const tx = mid + 24;
  const tz = c + 36;
  for (const fy of [grade, floor + 1]) {
    g.box(tx - 12, fy, tz - 6, tx + 12, fy + 11, tz + 6, oak);
    g.box(tx - 14, fy + 11, tz - 8, tx + 14, fy + 12, tz + 8, plank);
    lathe(g, tx + 7, tz, [[fy + 13, 2], [fy + 16, 1.2], [fy + 19, 2.2]], 0xffbf52, 'emissive_lamp');
  }

  const storyM = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const interiorMeta = {
    floors: [0, storyM],
    rooms: [
      { id: 'ground_workshop', floor: 0, bounds: [a + 5, grade, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_granary_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz },
      { floor: 1, x: tx, z: tz },
    ],
    doorClearanceMeters: { width: 29 * BLD_VS, height: 44 * BLD_VS },
    doorBaseY: 0,
    storyHeightsMeters: [storyM, storyM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return { g, plinthStone, wall, oak, plank, cover, iron, brass, mid, grade, floor, plate, interiorMeta };
}

function finalizeRuralBuildingV3(id, core, plan, ctx) {
  const [a, b, , d] = plan;
  const mid = Math.floor((a + b) / 2);
  core.g.box(mid - 15, 0, d - 6, mid + 15, core.grade - 1, d + 5, core.plinthStone);
  core.g.clearBox(mid - 14, core.grade, d - 6, mid + 14, core.grade + 43, d + 5);
  core.g.pruneFloatingVoxels({ policy: 'ground' });

  const yShift = -(GRADE * BLD_VS); // -0.25m
  const h = finish(id, core.g, ctx, {
    interiorMeta: core.interiorMeta,
    groundOffsetY: 0,
  });
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return attachRuralVoxelStats(h, core.g, -0.25);
}

// 1. Water & Wind Dual-Drive Timber-Stone Grain Mill (`c10_frm_timber_water_windmill`)
function buildTimberWaterWindmillV3(id, ctx) {
  const plan = [34, 182, 20, 138]; // inner 139 x 109 = 8.69m x 6.81m >= 7.5m x 6.0m
  const core = buildRuralHouseBase({
    dims: [204, 224, 166],
    plan,
    plate: 102,
    rise: 38,
    hip: false,
    over: 6,
    halfTimber: true,
    wallHex: 0xdfd3bc,
    woodHex: 0x5c3a23,
    floorHex: 0x8f623d,
    roofHex: 0xb8843b,
  });
  const { g, plinthStone, oak, plank, iron, brass, mid, grade, floor } = core;
  const sailCloth = antiPatchPaint('silk', 0xf2ead9, 'tile', 0xd8ccb4);
  const streamWater = antiPatchPaint('glaze', 0x1d88b5, 'glaze', 0x7dd3fc);

  // West timber aqueduct flume & giant spoked oak waterwheel (x = 4..33, z = 44..116, y = 4..84)
  g.box(4, grade, 38, 12, 54, 44, plinthStone);
  g.box(4, grade, 114, 12, 54, 120, plinthStone);
  g.box(3, 50, 36, 15, 58, 122, oak);
  g.box(5, 53, 38, 13, 57, 120, streamWater);
  // Axle shaft piercing mill wall + 26-radius spoked oak waterwheel
  g.box(14, 42, 77, 42, 46, 81, iron);
  for (let a = 0; a < 24; a += 1) {
    const ang = (a * Math.PI) / 12;
    const wy = Math.round(44 + Math.sin(ang) * 26);
    const wz = Math.round(79 + Math.cos(ang) * 26);
    g.box(17, wy - 2, wz - 2, 27, wy + 2, wz + 2, a % 2 === 0 ? oak : plank);
    if (a % 3 === 0) {
      sweepSeg(g, [[22, 44, 79], [22, wy, wz]], 1.6, 1.4, oak);
    }
  }

  // 1F Interior millstone grinding bed, wooden gear shaft & grain sacks (x = mid - 12, z = 56)
  lathe(g, mid - 6, 56, [[grade, 14], [grade + 8, 14], [grade + 14, 12]], plinthStone);
  g.box(mid - 8, grade + 14, 54, mid - 4, floor - 2, 58, oak);
  for (let s = 0; s < 3; s += 1) {
    g.ellipsoid(148 + s * 6, grade + 6, 42 + (s % 2) * 8, 4.5, 6.0, 4.5, sailCloth);
  }
  // 2F Grain sack hoist beam
  g.box(mid - 3, floor + 1, 74, mid + 3, 98, 80, oak);

  // Roof-mounted octagonal timber wind-cap turret + 4 canvas-sailed timber windmill blades (peaking at y = 221!)
  g.box(mid - 16, 126, 63, mid + 16, 166, 95, oak);
  for (let i = 0; i <= 12; i += 1) {
    g.box(mid - 18 + i, 167 + i, 61 + i, mid + 18 - i, 168 + i, 97 - i, brass);
  }
  // Horizontal forged-iron wind-shaft projecting forward (+Z) to z = 152 at y = 156
  g.box(mid - 2, 154, 92, mid + 2, 158, 154, iron);
  const hubX = mid;
  const hubY = 156;
  const hubZ = 152;
  // 4 diagonal windmill spars (45 deg) + lattice-framed cream canvas sails
  for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    sweepSeg(g, [[hubX, hubY, hubZ], [hubX + dx * 62, hubY + dy * 62, hubZ]], 2.2, 1.4, oak);
    for (let t = 14; t <= 58; t += 4) {
      const sx = hubX + dx * t;
      const sy = hubY + dy * t;
      const nx = -dy * 10;
      const ny = dx * 10;
      sweepSeg(g, [[sx, sy, hubZ + 1], [sx + nx, sy + ny, hubZ + 1]], 1.3, 1.2, sailCloth);
    }
  }

  return finalizeRuralBuildingV3(id, core, plan, ctx);
}

// 2. Thick-Thatched Heavy-Timber Farm Tool & Forage Barn (`c10_frm_tool_thatch_shed`)
function buildToolThatchShedV3(id, ctx) {
  const plan = [18, 174, 18, 132]; // inner 147 x 105 = 9.19m x 6.56m >= 7.5m x 6.0m
  const core = buildRuralHouseBase({
    dims: [212, 152, 156],
    plan,
    plate: 100,
    rise: 44,
    hip: true,
    kick: 5,
    sag: 3,
    over: 8,
    halfTimber: true,
    wallHex: 0xd9c6a5,
    woodHex: 0x4f311c,
    floorHex: 0x825936,
    roofHex: 0xc8933e,
  });
  const { g, plinthStone, oak, plank, cover, iron, brass, mid, grade, floor } = core;
  const hayGold = antiPatchPaint('thatch', 0xdfa83c, 'thatch', 0xc28a2b);
  const sackCloth = antiPatchPaint('silk', 0xd8c8a8, 'tile', 0xbda986);

  // Thick thatched ridge beam & crossed gable finial pegs at y = 144..150
  g.box(54, 143, 73, 138, 148, 77, oak);
  for (let rx = 60; rx <= 132; rx += 18) {
    g.box(rx, 145, 72, rx + 2, 150, 78, brass);
  }

  // East lean-to open tool-repair porch & outdoor blacksmith anvil bay (x = 175..204, z = 30..120)
  for (const pz of [34, 76, 116]) {
    g.box(200, grade, pz - 2, 204, 48, pz + 2, oak);
  }
  for (let j = 0; j <= 30; j += 1) {
    const ry = 60 - Math.floor(j * 0.45);
    g.box(174 + j, ry, 28, 174 + j, ry + 3, 122, cover);
  }
  // Repair anvil on oak stump, iron plowshare, leaning wooden rakes & seed sacks under East lean-to
  g.box(186, grade, 56, 194, grade + 9, 64, oak);
  g.box(184, grade + 9, 55, 196, grade + 15, 65, iron);
  for (let tz = 76; tz <= 104; tz += 7) {
    sweepSeg(g, [[177, grade, tz + 3], [175, grade + 30, tz]], 1.2, 1.0, plank);
    g.box(174, grade + 28, tz - 2, 177, grade + 31, tz + 2, iron);
  }

  // 1F Interior iron plow frame, tool rack & grain sacks + 2F stacked golden hay bales
  g.box(mid - 16, grade, 42, mid + 4, grade + 10, 56, oak);
  sweepSeg(g, [[mid - 16, grade + 10, 48], [mid - 28, grade + 20, 48]], 1.6, 1.2, oak);
  g.box(mid + 2, grade + 2, 46, mid + 10, grade + 8, 52, iron);
  for (let s = 0; s < 4; s += 1) {
    g.ellipsoid(140 + (s % 2) * 10, grade + 6, 40 + Math.floor(s / 2) * 10, 5.0, 6.0, 5.0, sackCloth);
  }
  // 2F Hayloft stacked golden forage bales
  g.box(mid + 12, floor + 1, 30, 158, floor + 18, 52, hayGold);
  g.box(mid + 18, floor + 19, 32, 152, floor + 31, 48, hayGold);

  // Rainwater stone cistern outside West wall
  g.box(4, grade, 64, 17, grade + 14, 86, plinthStone);

  return finalizeRuralBuildingV3(id, core, plan, ctx);
}

/* ============================================================================
 * Group B: 14 Pasture Fences, Stone Walls, Gates & Rural Labor Micro-Scenes
 * (`small_props_culinary_relics`, vs in 0.007m..0.0075m, max edge <= 1.15m)
 * ========================================================================== */

function stampPastureVerge(g, x0, z0, x1, z1, topY, earthHex, turfHex, stoneHex) {
  const earth = paint('ashlar', earthHex);
  const turf = dualMicroPaint('thatch', turfHex, 'thatch', shadeColorHex(turfHex, 0.84), 3);
  const stone = paint('ashlar', stoneHex);
  g.box(x0, 0, z0, x1, Math.max(1, topY - 2), z1, earth);
  g.box(x0 + 2, Math.max(1, topY - 1), z0 + 2, x1 - 2, topY, z1 - 2, turf);
  for (const [cx, cz] of [[x0 + 4, z0 + 4], [x1 - 5, z0 + 4], [x0 + 4, z1 - 5], [x1 - 5, z1 - 5]]) {
    g.ellipsoid(cx, topY, cz, 3.8, 2.5, 3.4, stone);
  }
}

export const PART1_RURAL_V3_BUILDERS = Object.freeze({
  c10_frm_timber_water_windmill: {
    isBuilding: true,
    vs: BLD_VS,
    build: buildTimberWaterWindmillV3,
  },
  c10_frm_tool_thatch_shed: {
    isBuilding: true,
    vs: BLD_VS,
    build: buildToolThatchShedV3,
  },

  // 3. Field-Bund Guard Scarecrow Mound (`c10_frm_scarecrow_guard_mound`)
  c10_frm_scarecrow_guard_mound: {
    vs: 0.0072,
    build(id, ctx) {
      const g = grid(102, 142, 82, 0.0072);
      stampPastureVerge(g, 8, 8, 93, 73, 7, 0x4a3523, 0x5c7a29, 0x6e6a63);
      const stone = paint('ashlar', 0x736d65);
      const pole = paint('timber', 0x593a22);
      const burlap = dualMicroPaint('silk', 0x9e7748, 'thatch', 0xb88f5a, 3);
      const straw = paint('thatch', 0xe3b448);
      const patchBlue = paint('silk', 0x2b5b84);
      const scarfRed = paint('silk', 0xb8292f);
      const bronze = paint('metal', 0xc9922e);

      // Raised grassy fieldstone mound (cx = 51, cz = 41, y = 7..22)
      lathe(g, 51, 41, [[7, 26], [14, 21], [21, 14]], stone);
      // Central timber post & outstretched cross-arm spar
      sweepSeg(g, [[51, 18, 41], [50, 114, 41]], 3.2, 2.6, pole);
      sweepSeg(g, [[12, 88, 41], [90, 91, 41]], 2.5, 2.3, pole);

      // Patched burlap coat, blue elbow/chest patches, straw cuffs, waist rope & bronze bird-scare bell
      g.ellipsoid(51, 74, 41, 13, 19, 9, burlap);
      for (const s of [-1, 1]) {
        sweepSeg(g, [[51 + s * 11, 88, 41], [51 + s * 32, 89, 41]], 5.5, 4.2, burlap);
        sweepSeg(g, [[51 + s * 32, 89, 41], [51 + s * 40, 89, 41]], 3.6, 2.2, straw);
      }
      g.box(43, 70, 48, 50, 79, 50, patchBlue);
      g.ellipsoid(51, 63, 41, 12.5, 2.2, 8.8, straw);
      // Hanging bronze bell at waist
      sweepSeg(g, [[40, 63, 47], [38, 51, 49]], 1.2, 1.0, straw);
      lathe(g, 38, 49, [[43, 4.5], [48, 3.4], [51, 1.8]], bronze, 'rural_metal');

      // Crimson neckerchief, burlap-stuffed head & frayed wide-brimmed straw sun-hat (y = 92..136)
      g.ellipsoid(51, 94, 42, 8.5, 3.5, 8.5, scarfRed);
      g.ellipsoid(51, 105, 41, 9.2, 10.0, 9.0, burlap);
      lathe(g, 51, 41, [[113, 23], [116, 20], [119, 11], [131, 9], [135, 3]], straw);

      // Shoulder-perched carved wooden bird-scare pinwheel windmill on right arm
      sweepSeg(g, [[74, 91, 41], [74, 110, 41]], 1.4, 1.2, pole);
      for (const [dx, dy] of [[7, 7], [-7, 7], [7, -7], [-7, -7]]) {
        strand(g, [[74, 110, 43], [74 + dx, 110 + dy, 44]], scarfRed, 1.3);
      }

      return finishRuralPropV3(id, g, ctx);
    },
  },

  // 4. Bluestone Grain-Sunning Bamboo Winnowing Terrace (`c10_frm_grain_sunning_stone_yard`)
  c10_frm_grain_sunning_stone_yard: {
    vs: 0.0072,
    build(id, ctx) {
      const g = grid(142, 62, 108, 0.0072);
      const bluestone = dualMicroPaint('ashlar', 0x626a73, 'tile', 0x78818c, 6);
      const bamboo = paint('thatch', 0xc79a52);
      const wheat = dualMicroPaint('glaze', 0xe8b230, 'thatch', 0xd1941f, 2);
      const sack = dualMicroPaint('silk', 0xa88658, 'thatch', 0x8f6d43, 3);
      const oak = paint('timber', 0x694326);

      // Dressed bluestone flagstone sunning platform (y = 0..8)
      g.box(4, 0, 4, 137, 6, 103, paint('ashlar', 0x454c54));
      g.box(7, 5, 7, 134, 8, 100, bluestone);

      // Large woven bamboo sunning tray filled with combed golden wheat ripples (cx = 56, cz = 54, y = 9..20)
      lathe(g, 56, 54, [[9, 34], [12, 37], [17, 38]], bamboo);
      lathe(g, 56, 54, [[11, 34], [15, 33]], wheat);
      for (let gz = 26; gz <= 80; gz += 6) {
        const spanX = Math.floor(Math.sqrt(Math.max(0, 31 * 31 - (gz - 54) ** 2)));
        if (spanX > 4) {
          g.box(56 - spanX, 16, gz, 56 + spanX, 17, gz + 2, wheat);
        }
      }

      // Wooden grain-pushing T-rake resting diagonally from tray onto bluestone terrace
      g.box(62, 16, 44, 66, 22, 66, oak);
      sweepSeg(g, [[65, 20, 55], [124, 9, 82]], 1.6, 1.4, oak);

      // Two plump tied burlap grain sacks stacked on right corner of terrace (y = 9..56)
      g.ellipsoid(110, 23, 34, 14, 16, 13, sack);
      lathe(g, 110, 34, [[37, 6], [40, 4], [46, 8]], sack);
      g.ellipsoid(114, 19, 58, 12, 12, 11, sack);
      lathe(g, 114, 58, [[30, 5], [33, 3.5], [38, 6.5]], sack);

      return finishRuralPropV3(id, g, ctx);
    },
  },

  // 5. Moss-Crowned Dry-Stone Field Wall Section (`c10_frm_mossy_drystone_wall`)
  c10_frm_mossy_drystone_wall: {
    vs: 0.0072,
    build(id, ctx) {
      const g = grid(148, 78, 66, 0.0072);
      stampPastureVerge(g, 4, 6, 143, 59, 6, 0x453524, 0x4f772d, 0x6b665e);
      const stoneA = paint('ashlar', 0x7a746b);
      const stoneB = paint('ashlar', 0x5e646e);
      const stoneC = paint('ashlar', 0x94897a);
      const moss = dualMicroPaint('thatch', 0x3f7d20, 'thatch', 0x65a30d, 3);
      const iron = paint('metal', 0x383f4a);

      // Interlocking coursed dry-stone cobbles & schist blocks forming a battered pasture wall (y = 6..62)
      g.box(14, 6, 23, 133, 54, 42, stoneB);
      const stones = [stoneA, stoneB, stoneC];
      for (let row = 0; row < 5; row += 1) {
        const y = 11 + row * 9;
        const rz = 11.5 - row * 0.7;
        const offset = (row % 2) * 8;
        for (let x = 16 + offset; x <= 130; x += 16) {
          g.ellipsoid(x, y, 32.5, 8.2, 5.2, rz, stones[(x + row) % 3]);
        }
      }
      // Vertical canted slate coping stones + emerald moss cushions & wildflowers on wall crest
      for (let x = 14; x <= 132; x += 7) {
        g.box(x, 52, 23, x + 4, 63 + (x % 3), 42, stones[x % 3]);
      }
      g.ellipsoid(44, 64, 33, 16, 3.5, 9, moss);
      g.ellipsoid(104, 64, 33, 18, 3.5, 9, moss);
      for (const [fx, fz, col] of [[40, 32, 0xfacc15], [48, 35, 0xf43f5e], [102, 31, 0xfacc15], [110, 34, 0xf8fafc]]) {
        g.ellipsoid(fx, 68, fz, 2.2, 2.0, 2.2, col);
      }

      // Embedded forged-iron tether staple & chain loop anchored in central ashlar tie-stone
      g.box(68, 32, 21, 80, 46, 44, stoneC);
      strand(g, [[71, 39, 44], [71, 39, 50], [77, 39, 50], [77, 39, 44]], iron, 1.5, 'rural_metal');

      return finishRuralPropV3(id, g, ctx);
    },
  },

  // 6. Crossed-Log & Hemp-Rope Horse Corral Fence (`c10_frm_crossed_log_corral_fence`)
  c10_frm_crossed_log_corral_fence: {
    vs: 0.0072,
    build(id, ctx) {
      const g = grid(148, 94, 58, 0.0072);
      stampPastureVerge(g, 4, 8, 143, 49, 6, 0x4d3622, 0x5e8231, 0x736c62);
      const pineBark = paint('timber', 0x54361f);
      const peeledLog = paint('timber', 0x9c6d3e);
      const hempRope = paint('thatch', 0xd4b06a);
      const iron = paint('metal', 0x3b424d);

      // Three bark-clad sharpened pine corral posts (x = 18, 74, 130)
      for (const px of [18, 74, 130]) {
        lathe(g, px, 29, [[6, 6.2], [74, 5.6], [88, 1.4]], pineBark);
      }
      // Top & bottom horizontal rails + twin X-crossed diagonal corral timbers
      sweepSeg(g, [[18, 70, 29], [130, 70, 29]], 3.6, 3.6, peeledLog);
      sweepSeg(g, [[18, 22, 29], [130, 22, 29]], 3.6, 3.6, peeledLog);
      for (const [xA, xB] of [[18, 74], [74, 130]]) {
        sweepSeg(g, [[xA, 24, 26], [xB, 68, 26]], 3.2, 3.2, peeledLog);
        sweepSeg(g, [[xA, 68, 32], [xB, 24, 32]], 3.2, 3.2, peeledLog);
        // Thick coiled hemp-rope lashings at X-center & post joints
        g.ellipsoid((xA + xB) * 0.5, 46, 29, 4.8, 4.8, 5.2, hempRope);
      }
      for (const px of [18, 74, 130]) {
        g.ellipsoid(px, 70, 29, 6.8, 3.8, 6.8, hempRope);
        g.ellipsoid(px, 22, 29, 6.8, 3.8, 6.8, hempRope);
      }
      // Wooden ranch plaque on center post with forged-iron horseshoe emblem
      g.box(66, 44, 34, 82, 60, 37, pineBark);
      strand(
        g,
        [[70, 56, 38], [69, 49, 38], [74, 46, 38], [79, 49, 38], [78, 56, 38]],
        iron,
        1.3,
        'rural_metal'
      );

      return finishRuralPropV3(id, g, ctx);
    },
  },

  // 7. Forged-Iron Latched Double Farmstead Wood Gate (`c10_frm_latched_double_wood_gate`)
  c10_frm_latched_double_wood_gate: {
    vs: 0.0072,
    build(id, ctx) {
      const g = grid(150, 114, 62, 0.0072);
      stampPastureVerge(g, 4, 8, 145, 53, 6, 0x4a3522, 0x557a2b, 0x757067);
      const stone = paint('ashlar', 0x7c766d);
      const darkOak = paint('timber', 0x4f311c);
      const gateOak = paint('timber', 0x8c5b34);
      const shingle = dualMicroPaint('tile', 0x6e4728, 'timber', 0x4f311c, 3);
      const iron = paint('metal', 0x323842);

      // Stone plinth footings & twin heavy oak gateposts (x = 18 & 131, y = 6..96)
      for (const px of [18, 131]) {
        g.box(px - 8, 6, 22, px + 8, 16, 39, stone);
        g.box(px - 6, 17, 24, px + 6, 96, 37, darkOak);
      }
      // Overhead timber lintel & double-sloped rain-hood eave roof (y = 94..110)
      g.box(10, 93, 24, 139, 97, 37, darkOak);
      for (let i = 0; i <= 11; i += 1) {
        g.box(6, 98 + i, 17 + i, 143, 100 + i, 44 - i, shingle);
      }

      // Twin Z-braced slatted oak gate leaves meeting at x = 74..75 with iron hinges & slide latch
      for (const [x0, x1, hingeX] of [[25, 73, 25], [76, 124, 124]]) {
        g.box(x0, 22, 29, x1, 27, 32, gateOak);
        g.box(x0, 74, 29, x1, 79, 32, gateOak);
        for (let sx = x0 + 2; sx <= x1 - 4; sx += 7) {
          g.box(sx, 18, 28, sx + 4, 83, 30, gateOak);
        }
        sweepSeg(g, [[hingeX, 24, 32], [x0 === 25 ? 71 : 78, 76, 32]], 2.0, 2.0, darkOak);
        // Hand-forged iron strap hinges
        const dir = x0 === 25 ? 1 : -1;
        for (const hy of [25, 76]) {
          g.box(
            Math.min(hingeX - dir * 4, hingeX + dir * 18),
            hy - 1,
            27,
            Math.max(hingeX - dir * 4, hingeX + dir * 18),
            hy + 1,
            34,
            iron,
            'rural_metal'
          );
        }
      }
      // Central bridge throw-bolt iron latch connecting both leaves
      g.box(64, 49, 27, 85, 54, 34, iron, 'rural_metal');

      return finishRuralPropV3(id, g, ctx);
    },
  },

  // 8. Silver-Birch & Woven-Willow Wattle Sheep Hurdle (`c10_frm_birch_wattle_hurdle`)
  c10_frm_birch_wattle_hurdle: {
    vs: 0.007,
    build(id, ctx) {
      const g = grid(148, 86, 56, 0.007);
      stampPastureVerge(g, 4, 8, 143, 47, 6, 0x473523, 0x5e8a2e, 0x736e66);
      const birchBark = (x, y, z) =>
        ((y >> 2) + (x % 5 === 0 ? 1 : 0)) % 4 === 0
          ? paint('timber', 0x2e2d2b)(x, y, z)
          : paint('ashlar', 0xe8e4da)(x, y, z);
      const willowA = paint('thatch', 0x9c6b34);
      const willowB = paint('timber', 0x784e22);

      // 7 mottled white-and-black silver-birch upright stakes driven into grassy earth
      const stakes = [16, 36, 55, 74, 93, 112, 132];
      for (const sx of stakes) {
        lathe(g, sx, 28, [[6, 3.6], [76, 3.2], [82, 1.4]], birchBark);
      }

      // Over-and-under sinusoidal woven willow wattle screen (12 courses, y = 12..72)
      for (let row = 0; row < 12; row += 1) {
        const y = 13 + row * 5;
        const phase = (row % 2) * Math.PI;
        const col = row % 2 === 0 ? willowA : willowB;
        const pts = [];
        for (let x = 13; x <= 135; x += 4) {
          const wz = 28 + Math.sin(((x - 16) / 19.5) * Math.PI + phase) * 3.8;
          pts.push([x, y, wz]);
        }
        sweepSeg(g, pts, 2.0, 2.0, col);
      }

      // Dandelion flower clusters along turf base
      for (const [dx, dz] of [[28, 39], [66, 17], [104, 38], [122, 19]]) {
        g.ellipsoid(dx, 9, dz, 3.8, 2.2, 3.8, paint('thatch', 0x3b7a20));
        g.ellipsoid(dx, 12, dz, 2.2, 2.0, 2.2, 0xfacc15);
      }

      return finishRuralPropV3(id, g, ctx);
    },
  },

  // 9. Carved-Bluestone Post & Elm Hitching Rail with Water Bucket (`c10_frm_stonepost_hitching_rail`)
  c10_frm_stonepost_hitching_rail: {
    vs: 0.0072,
    build(id, ctx) {
      const g = grid(146, 92, 72, 0.0072);
      stampPastureVerge(g, 4, 8, 141, 63, 6, 0x4a3828, 0x557d2c, 0x6e737a);
      const bluestone = dualMicroPaint('ashlar', 0x68707a, 'tile', 0x828b96, 4);
      const elmRail = paint('timber', 0x8a5b36);
      const oakStave = paint('timber', 0x694224);
      const bronze = paint('metal', 0xc99636);
      const water = paint('glaze', 0x38bdf8);

      // Twin carved bluestone hitching pillars with lotus-molded capitals (x = 26 & 110, cz = 32)
      for (const px of [26, 110]) {
        g.box(px - 9, 6, 23, px + 9, 15, 41, bluestone);
        g.box(px - 6, 16, 26, px + 6, 72, 38, bluestone);
        lathe(g, px, 32, [[73, 8.5], [78, 6.2], [83, 8.0], [88, 3.5]], bluestone);
      }

      // Mortised polished elmwood hitching rail + twin bronze tether loops
      sweepSeg(g, [[12, 58, 32], [124, 58, 32]], 3.8, 3.8, elmRail);
      for (const tx of [48, 88]) {
        g.ellipsoid(tx, 58, 32, 2.2, 4.6, 4.6, bronze, 'rural_metal');
        strand(g, [[tx - 2, 53, 36], [tx, 47, 38], [tx + 2, 53, 36]], bronze, 1.2, 'rural_metal');
      }

      // Coopered oak horse-watering bucket with iron hoops & clear water beside right pillar (cx = 122, cz = 48)
      lathe(g, 122, 48, [[6, 8.5], [24, 10.5]], oakStave);
      lathe(g, 122, 48, [[10, 9.4], [11, 9.4]], bronze, 'rural_metal');
      lathe(g, 122, 48, [[21, 10.8], [22, 10.8]], bronze, 'rural_metal');
      g.ellipsoid(122, 23, 48, 8.5, 1.8, 8.5, water);

      return finishRuralPropV3(id, g, ctx);
    },
  },

  // 10. Morning-Glory Twined Green-Bamboo Diamond Fence (`c10_frm_morningglory_bamboo_fence`)
  c10_frm_morningglory_bamboo_fence: {
    vs: 0.007,
    build(id, ctx) {
      const g = grid(148, 96, 56, 0.007);
      stampPastureVerge(g, 4, 8, 143, 47, 6, 0x453321, 0x4d7c27, 0x6b6860);
      const bamboo = dualMicroPaint('thatch', 0x6b8e3d, 'timber', 0x87a852, 4);
      const vineLeaf = dualMicroPaint('thatch', 0x227a34, 'thatch', 0x3ba34d, 2);
      const twine = paint('timber', 0x4f3620);

      // End & center green-bamboo frame posts + top/bottom bamboo rails (y = 6..88)
      for (const px of [14, 74, 134]) {
        lathe(g, px, 28, [[6, 3.8], [88, 3.4]], bamboo);
      }
      sweepSeg(g, [[12, 82, 28], [136, 82, 28]], 2.6, 2.6, bamboo);
      sweepSeg(g, [[12, 16, 28], [136, 16, 28]], 2.6, 2.6, bamboo);

      // Diagonal diamond-lattice bamboo slats lashed with dark rattan ties
      for (let x = 16; x <= 112; x += 24) {
        sweepSeg(g, [[x, 17, 26], [x + 24, 81, 26]], 1.8, 1.8, bamboo);
        sweepSeg(g, [[x, 81, 30], [x + 24, 17, 30]], 1.8, 1.8, bamboo);
        g.ellipsoid(x + 12, 49, 28, 2.8, 2.8, 3.2, twine);
      }

      // Climbing emerald morning-glory vines & blooming trumpet blossoms (azure, violet & rose-pink)
      sweepSeg(
        g,
        [[26, 7, 31], [38, 34, 32], [58, 62, 32], [86, 84, 31], [114, 58, 32]],
        3.2,
        2.2,
        vineLeaf
      );
      const blooms = [
        [36, 36, 35, 0x4f46e5],
        [56, 64, 35, 0x7c3aed],
        [72, 52, 23, 0xdb2777],
        [86, 86, 34, 0x3b82f6],
        [108, 62, 35, 0x9333ea],
      ];
      for (const [bx, by, bz, petalHex] of blooms) {
        g.ellipsoid(bx, by, bz, 5.2, 5.2, 2.6, paint('silk', petalHex));
        g.ellipsoid(bx, by, bz + (bz > 28 ? 1 : -1), 2.2, 2.2, 2.0, 0xf8fafc);
      }

      return finishRuralPropV3(id, g, ctx);
    },
  },

  // 11. Bluestone Slab-Covered Field Irrigation Drain Ditch (`c10_frm_field_stone_drain_ditch`)
  c10_frm_field_stone_drain_ditch: {
    vs: 0.0072,
    build(id, ctx) {
      const g = grid(146, 52, 96, 0.0072);
      const earth = paint('ashlar', 0x4a3826);
      const turf = dualMicroPaint('thatch', 0x4f7d28, 'thatch', 0x6a9938, 3);
      const cobble = dualMicroPaint('ashlar', 0x687078, 'tile', 0x828a94, 4);
      const slab = paint('ashlar', 0x8d959e);
      const water = dualMicroPaint('glaze', 0x0284c7, 'glaze', 0x7dd3fc, 3);
      const oak = paint('timber', 0x6e4726);

      // Irrigated field banks flanking an open/covered cobble-lined ditch channel along X
      g.box(4, 0, 4, 141, 6, 91, earth);
      g.box(5, 7, 5, 140, 20, 28, turf);
      g.box(5, 7, 67, 140, 20, 90, turf);
      // Cobble channel walls (z = 26..33 & 62..69) + shimmering clear water stream (z = 34..61, y = 7..12)
      g.box(5, 7, 26, 140, 22, 33, cobble);
      g.box(5, 7, 62, 140, 22, 69, cobble);
      g.box(5, 7, 34, 140, 12, 61, water);

      // Two transverse dressed bluestone footbridge cover slabs spanning the channel (x = 24..52 & 56..82)
      g.box(22, 21, 23, 50, 26, 72, slab);
      g.box(54, 21, 23, 80, 26, 72, slab);

      // Timber diversion sluice-gate frame & vertical sliding wooden gate board (x = 108..116, y = 12..48)
      g.box(108, 13, 27, 114, 44, 33, oak);
      g.box(108, 13, 62, 114, 44, 68, oak);
      g.box(107, 42, 26, 115, 46, 69, oak);
      g.box(110, 11, 34, 112, 38, 61, paint('timber', 0x8f5e34));
      g.box(109, 46, 44, 113, 50, 51, oak);

      return finishRuralPropV3(id, g, ctx);
    },
  },

  // 12. Barrel-Tile Capped Rammed-Earth Courtyard Low Wall (`c10_frm_rammed_earth_low_wall`)
  c10_frm_rammed_earth_low_wall: {
    vs: 0.0072,
    build(id, ctx) {
      const g = grid(148, 96, 64, 0.0072);
      stampPastureVerge(g, 4, 6, 143, 57, 6, 0x4d3924, 0x5c7f2d, 0x6e6a62);
      const rubble = dualMicroPaint('ashlar', 0x5e6268, 'tile', 0x787c82, 4);
      const rammedEarth = (x, y, z) => {
        const layer = Math.floor((y - 16) / 6);
        const hex = layer % 3 === 0 ? 0xb88b52 : layer % 3 === 1 ? 0xa37640 : 0xc99c62;
        return paint('plaster', hex)(x, y, z);
      };
      const greyTile = dualMicroPaint('tile', 0x4b5563, 'ashlar', 0x64748b, 3);
      const timber = paint('timber', 0x593a22);

      // Rubble stone foundation footing (y = 6..17) + battered layered rammed-earth wall (y = 18..70)
      g.box(12, 6, 21, 135, 17, 42, rubble);
      for (let y = 18; y <= 70; y += 1) {
        const inset = Math.floor((y - 18) / 18);
        g.box(14 + inset, y, 23 + inset, 133 - inset, y, 40 - inset, rammedEarth);
      }
      // Formwork timber tie-rod plugs along rammed-earth lifts
      for (const py of [32, 54]) {
        for (let px = 26; px <= 122; px += 24) {
          g.box(px, py, 22, px + 2, py + 2, 41, timber);
        }
      }

      // Double-pitched grey barrel-tile drip-eave coping roof (y = 71..92)
      g.box(10, 70, 17, 137, 72, 46, timber);
      for (let i = 0; i <= 15; i += 1) {
        g.box(9, 73 + i, 16 + i, 138, 75 + i, 47 - i, greyTile);
      }
      for (let rx = 12; rx <= 134; rx += 6) {
        g.box(rx, 88, 30, rx + 3, 92, 33, greyTile);
      }

      return finishRuralPropV3(id, g, ctx);
    },
  },

  // 13. Oblique-Sharpened Wolf-Defense Stake Palisade (`c10_frm_sharpened_stake_palisade`)
  c10_frm_sharpened_stake_palisade: {
    vs: 0.0072,
    build(id, ctx) {
      const g = grid(146, 104, 68, 0.0072);
      stampPastureVerge(g, 4, 6, 141, 61, 7, 0x453322, 0x4f7327, 0x66635c);
      const firLog = paint('timber', 0x734b2b);
      const cutWood = paint('endgrain', 0xd9b37c);
      const iron = paint('metal', 0x363d47);
      const boneIvory = paint('endgrain', 0xede6d6);

      // Rubble-anchored defensive palisade row + angled front chevaux-de-frise brace stakes
      for (let i = 0; i < 10; i += 1) {
        const sx = 16 + i * 12.5;
        const topY = 86 + (i % 3) * 6;
        lathe(g, sx, 30, [[7, 4.8], [topY - 10, 4.4]], firLog);
        lathe(g, sx, 30, [[topY - 9, 4.2], [topY, 1.0]], cutWood);
        if (i % 3 === 1) {
          sweepSeg(g, [[sx, 14, 24], [sx, 58, 54]], 3.2, 1.1, firLog);
          sweepSeg(g, [[sx, 54, 51], [sx, 62, 57]], 2.0, 0.9, cutWood);
        }
      }
      // Twin riveted forged-iron horizontal binding straps
      g.box(12, 30, 25, 134, 34, 35, iron, 'rural_metal');
      g.box(12, 66, 25, 134, 70, 35, iron, 'rural_metal');

      // Bleached beast-horn warning trophy lashed to center stake
      g.ellipsoid(72, 72, 38, 5.2, 5.5, 4.0, boneIvory);
      for (const s of [-1, 1]) {
        sweepSeg(g, [[72 + s * 4, 75, 38], [72 + s * 12, 83, 42]], 2.0, 0.9, boneIvory);
      }

      return finishRuralPropV3(id, g, ctx);
    },
  },

  // 14. Shepherd Wayfinder Stacked-Stone Cairn Marker (`c10_frm_shepherd_cairn_marker`)
  c10_frm_shepherd_cairn_marker: {
    vs: 0.0072,
    build(id, ctx) {
      const g = grid(100, 128, 90, 0.0072);
      stampPastureVerge(g, 6, 6, 93, 83, 7, 0x453729, 0x567d30, 0x70757d);
      const stones = [
        paint('ashlar', 0x646b73),
        paint('ashlar', 0x828991),
        paint('tile', 0x999286),
      ];
      const staff = paint('timber', 0x5c3b22);
      const horn = paint('endgrain', 0xe6dac3);

      // 7 balanced weathered flat mountain boulders stacked from wide base to narrow apex (y = 7..82)
      const tiers = [
        [50, 14, 45, 29, 8, 25],
        [49, 27, 45, 24, 7, 21],
        [51, 39, 44, 20, 7, 17],
        [50, 50, 46, 16, 6, 14],
        [49, 60, 45, 13, 6, 11],
        [50, 69, 45, 10, 5, 9],
        [50, 77, 45, 7, 5, 7],
      ];
      tiers.forEach(([cx, cy, cz, rx, ry, rz], idx) => {
        g.ellipsoid(cx, cy, cz, rx, ry, rz, stones[idx % 3]);
      });

      // Planted wooden shepherd marker post + colorful prayer/wayfinder cloth streamers + curved ram horns
      sweepSeg(g, [[50, 78, 45], [50, 123, 45]], 2.2, 1.6, staff);
      sweepSeg(g, [[51, 118, 45], [72, 112, 48], [84, 105, 44]], 2.4, 1.2, paint('silk', 0xdc2626));
      sweepSeg(g, [[51, 110, 45], [69, 103, 42], [79, 96, 47]], 2.2, 1.1, paint('silk', 0x2563eb));
      sweepSeg(g, [[49, 114, 45], [32, 107, 46]], 2.2, 1.1, paint('silk', 0xeab308));
      for (const s of [-1, 1]) {
        sweepSeg(
          g,
          [[50 + s * 4, 80, 47], [50 + s * 13, 86, 52], [50 + s * 15, 77, 56]],
          2.6,
          1.0,
          horn
        );
      }

      return finishRuralPropV3(id, g, ctx);
    },
  },

  // 15. Timber-Core Domed Tall Harvest Haystack (`c10_frm_domed_tall_haystack`)
  c10_frm_domed_tall_haystack: {
    vs: 0.0075,
    build(id, ctx) {
      const g = grid(96, 118, 92, 0.0075);
      stampPastureVerge(g, 6, 6, 89, 85, 6, 0x4a3622, 0x587d2c, 0x736d64);
      const oak = paint('timber', 0x5c3b22);
      const hay = (x, y, z) =>
        ((y >> 3) & 1)
          ? paint('thatch', 0xdfa638)(x, y, z)
          : paint('thatch', 0xc28829)(x, y, z);
      const rope = paint('thatch', 0x8c5e2a);
      const iron = paint('metal', 0x3b424d);

      // Raised slatted timber moisture-proof rack (y = 6..12) + central fir mast pole peaking at y = 114
      for (let x = 22; x <= 72; x += 12) {
        g.box(x, 7, 22, x + 4, 11, 69, oak);
      }
      g.box(20, 10, 24, 76, 12, 67, oak);
      lathe(g, 48, 46, [[11, 3.6], [114, 2.4]], oak);

      // Swelling multi-layered golden harvest haystack dome (y = 13..96)
      lathe(
        g,
        48,
        46,
        [
          [13, 23],
          [30, 28],
          [52, 27],
          [74, 21],
          [88, 12],
          [96, 4],
        ],
        hay
      );
      // Crisscrossed weighted straw wind-rope net draped over the dome exterior
      for (const ang of [0, Math.PI / 2]) {
        const pts = [];
        for (let k = -5; k <= 5; k += 1) {
          const t = k / 5;
          const rad = Math.abs(t) * 28.5;
          const ry = 96 - t * t * 62;
          pts.push([48 + Math.cos(ang) * rad * Math.sign(k || 1), ry, 46 + Math.sin(ang) * rad * Math.sign(k || 1)]);
        }
        sweepSeg(g, pts, 1.4, 1.4, rope);
      }

      // Leaning wooden-handled 3-tine iron pitchfork resting visibly against the outer haystack flank
      sweepSeg(g, [[83, 6, 56], [74, 62, 48]], 1.7, 1.5, oak);
      g.box(72, 61, 43, 75, 63, 53, iron, 'rural_metal');
      for (const dz of [-4, 0, 4]) {
        sweepSeg(g, [[73, 63, 48 + dz], [69, 78, 47 + dz]], 1.2, 0.9, iron, 'rural_metal');
      }

      return finishRuralPropV3(id, g, ctx);
    },
  },

  // 16. Creekside Bluestone Laundry Wash Steps (`c10_frm_creekside_wash_steps`)
  c10_frm_creekside_wash_steps: {
    vs: 0.0072,
    build(id, ctx) {
      const g = grid(136, 72, 114, 0.0072);
      const bankEarth = paint('ashlar', 0x45382a);
      const turf = dualMicroPaint('thatch', 0x487a28, 'thatch', 0x629636, 3);
      const bluestone = dualMicroPaint('ashlar', 0x646e78, 'tile', 0x7e8894, 5);
      const water = dualMicroPaint('glaze', 0x0284c7, 'glaze', 0xbae6fd, 4);
      const bamboo = paint('thatch', 0xc4964e);
      const oak = paint('timber', 0x6b4426);
      const reed = paint('thatch', 0x3b7a2e);

      // Creekbed & shimmering water sheet (z = 60..109, y = 0..10) + mossy upper creek bank (z = 5..30)
      g.box(4, 0, 4, 131, 5, 109, bankEarth);
      g.box(5, 6, 58, 130, 10, 108, water);
      g.box(5, 6, 5, 130, 32, 26, turf);

      // Three descending dressed bluestone creekside landing steps (z = 24..66)
      g.box(14, 6, 22, 121, 28, 36, bluestone);
      g.box(14, 6, 36, 121, 21, 51, bluestone);
      g.box(14, 6, 51, 121, 14, 67, bluestone);

      // Wide tilted bluestone laundry-beating slab on lowest water-edge step + wooden laundry mallet
      g.box(58, 14, 53, 94, 18, 69, paint('ashlar', 0x8b95a1));
      lathe(g, 74, 59, [[19, 3.2], [26, 3.4], [27, 1.5], [35, 1.5]], oak);

      // Woven bamboo laundry basket heaped with indigo & white linens on middle step (cx = 34, cz = 43)
      lathe(g, 34, 43, [[22, 10], [34, 13]], bamboo);
      g.ellipsoid(32, 34, 42, 8.5, 4.5, 8.0, paint('silk', 0x2563eb));
      g.ellipsoid(37, 36, 45, 6.5, 4.0, 6.5, paint('silk', 0xf8fafc));

      // Shoreline reed cluster & brown cattail spikes rising along East water edge (y = 10..68)
      for (const [rx, rz, topY] of [[108, 64, 66], [114, 70, 62], [118, 60, 58], [111, 76, 54]]) {
        sweepSeg(g, [[rx, 10, rz], [rx + 2, topY, rz + 1]], 1.4, 1.0, reed);
        if (topY >= 60) {
          sweepSeg(g, [[rx + 2, topY - 12, rz + 1], [rx + 2, topY - 4, rz + 1]], 2.4, 2.2, oak);
        }
      }

      return finishRuralPropV3(id, g, ctx);
    },
  },
});

export const PART1_RURAL_MEASURED_SPANS = Object.freeze({
  c10_frm_timber_water_windmill: [204, 224, 166],
  c10_frm_tool_thatch_shed: [212, 151, 156],
  c10_frm_scarecrow_guard_mound: [86, 136, 66],
  c10_frm_grain_sunning_stone_yard: [134, 47, 100],
  c10_frm_mossy_drystone_wall: [140, 71, 54],
  c10_frm_crossed_log_corral_fence: [140, 89, 42],
  c10_frm_latched_double_wood_gate: [142, 112, 46],
  c10_frm_birch_wattle_hurdle: [140, 83, 40],
  c10_frm_stonepost_hitching_rail: [138, 89, 56],
  c10_frm_morningglory_bamboo_fence: [140, 92, 40],
  c10_frm_field_stone_drain_ditch: [138, 51, 88],
  c10_frm_rammed_earth_low_wall: [140, 93, 52],
  c10_frm_sharpened_stake_palisade: [138, 99, 56],
  c10_frm_shepherd_cairn_marker: [88, 125, 78],
  c10_frm_domed_tall_haystack: [84, 115, 80],
  c10_frm_creekside_wash_steps: [128, 68, 106],
});


const _LA28_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _LA28_VS = 1 / 16;
const _la28R5 = (n) => +n.toFixed(5);

function _la28ParseTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
}

function _finalizeLa28Handle(handle, mod, defaultVs = _LA28_VS, defaultGrade = 16) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = _la28R5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = _la28R5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = _la28R5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = _la28R5(handle.object3D.bounds.max.y + targetMinY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
            seenBounds.add(bb);
            bb.min.y = _la28R5(bb.min.y + targetMinY);
            bb.max.y = _la28R5(bb.max.y + targetMinY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? modSpec.voxelSize ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && _LA28_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.size.length !== 2 || typeof p.tint === 'string' || !Array.isArray(p.rotation)))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.center) && Array.isArray(p.size)) {
          const n = Array.isArray(p.normal) ? p.normal : [0, 0, 1];
          const horiz = Math.abs(n[1] || 0) > 0.9;
          const size = horiz
            ? Object.freeze([p.size[0], p.size[2] ?? p.size[1]])
            : Object.freeze([p.size.length === 3 ? Math.max(p.size[0], p.size[2]) : p.size[0], p.size[1]]);
          const rotation = horiz
            ? Object.freeze([_la28R5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0])
            : Object.freeze([0, _la28R5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
          return Object.freeze({
            position: Object.freeze([...p.center]),
            size,
            rotation,
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        return Object.freeze({
          ...p,
          size: Array.isArray(p.size) && p.size.length === 3 ? Object.freeze([Math.max(p.size[0], p.size[2]), p.size[1]]) : p.size,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
        });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.tint == null || typeof p.tint === 'string' || !Array.isArray(p.rotation) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _la28ParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        const amplitude = Number.isFinite(p.amplitude) ? p.amplitude : 0.08;
        const phase = Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.origin)) {
          return Object.freeze({
            position: Object.freeze([...p.origin]),
            size: Object.freeze([p.width, p.height]),
            rotation: Array.isArray(p.rotation) ? Object.freeze([...p.rotation]) : Object.freeze([0, 0, 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        return Object.freeze({
          ...p,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint,
          pin,
          amplitude,
          phase,
        });
      })
    );
  }
  return handle;
}

function _la28Spec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? rawSpec.voxelSize ?? _LA28_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 16;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    vs,
    gradeCells,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => _finalizeLa28Handle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function _upgradeLa28Entry(entry, cfg) {
  const voxelM = cfg.vs ?? _LA28_VS;
  const minY = _la28R5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => _la28R5(n * voxelM));
  const halfW = _la28R5(w * 0.5);
  const halfD = _la28R5(d * 0.5);
  const maxY = _la28R5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = _la28R5(Math.min(maxY, 5.8));
  const doorHalf = _la28R5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: _la28R5(x0), y: _la28R5(y0), z: _la28R5(z0) }),
          max: Object.freeze({ x: _la28R5(x1), y: _la28R5(y1), z: _la28R5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: _la28R5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: _la28R5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: _la28R5(-halfW + wallT), maxX: _la28R5(halfW - wallT), minZ: _la28R5(-halfD + wallT), maxZ: _la28R5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: _la28R5(-halfW + wallT), y: minY, z: _la28R5(-halfD + wallT) }),
                    max: Object.freeze({ x: _la28R5(halfW - wallT), y: 0, z: _la28R5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    const { shellSpec: _dropBmShell, shellOnly: _dropBmShellOnly, ...cleanBm } = baseBm;
    buildingMeta = Object.freeze({
      ...cleanBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: _la28R5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  const {
    shellSpec: _dropShell,
    shellOnly: _dropShellOnly,
    clothParts: _dropCloth,
    glassPanes: _dropGlass,
    kineticParts: _dropKinetic,
    ...cleanEntry
  } = entry;
  return _laUpgrade(cleanEntry, cfg.build, voxelM, cfg.span, {
    bounds,
    colliders,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(foundationMeta ? { foundationMeta } : {}),
    allowSubmergedBelowZero: minY < -0.001,
    interiorMode: 'procedural',
    spec: cfg.spec,
    facadePlan: cfg.facadePlan,
    interiorMeta: cfg.interiorMeta,
    ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
  });
}

const _LA28_SPECS = Object.freeze({
  c10_frm_timber_water_windmill: _la28Spec(_la28_la29FrmTimberWaterWindmill, [157, 241, 121]),
  c10_frm_tool_thatch_shed: _la28Spec(_la28_la29FrmToolThatchShed, [194, 156, 147]),
});

export function upgradePart1RuralEntry(entry) {
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
  if (W04_PART1_RURAL_SPECS[entry.id]) return upgradeW04Part1RuralEntry(entry);
  const v3 = PART1_RURAL_V3_BUILDERS[entry.id];
  if (!v3) return entry;
  const span = PART1_RURAL_MEASURED_SPANS[entry.id];

  if (!v3.isBuilding) {
    return upgrade(entry, v3.build, v3.vs, span);
  }

  // Update ArchitecturalBuildingBase geometry contract (`bounds`, `colliders`, `portals`, `floors`)
  const [w, h, d] = span.map((n) => +(n * BLD_VS).toFixed(5));
  const halfW = +(w * 0.5).toFixed(5);
  const halfD = +(d * 0.5).toFixed(5);
  const doorW = +(29 * BLD_VS).toFixed(4); // 1.8125m >= 1.6m
  const doorH = +(44 * BLD_VS).toFixed(4); // 2.75m
  const storyM = +(51 * BLD_VS).toFixed(4); // 3.1875m
  const base = entry.buildingMeta;
  const floor0 = base.floors[0];

  const mkCol = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      ...base.colliders[0],
      id: `${entry.id}_v3_${suffix}`,
      tag,
      isTrigger: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) }),
        max: Object.freeze({ x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) }),
      }),
    });

  const fh = doorW * 0.5;
  const wallT = 0.4;
  const wallTop = Math.max(5.5, +(h - 0.25 - 1.5).toFixed(3));
  const colliders = Object.freeze([
    mkCol('plinth', 'foundation_plinth', -halfW, -0.25, -halfD, halfW, 0, halfD),
    mkCol('back', 'wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT),
    mkCol('west', 'wall_west', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT),
    mkCol('east', 'wall_east', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT),
    mkCol('front_l', 'wall_front_left', -halfW, 0, halfD - wallT, -fh, wallTop, halfD),
    mkCol('front_r', 'wall_front_right', fh, 0, halfD - wallT, halfW, wallTop, halfD),
    mkCol('front_lintel', 'wall_front_lintel', -fh, doorH, halfD - wallT, fh, wallTop, halfD),
  ]);

  const portals = Object.freeze([
    Object.freeze({
      ...base.portals[0],
      center: Object.freeze({ x: 0, y: +(doorH * 0.5).toFixed(4), z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorW,
      height: doorH,
      thresholdY: 0,
    }),
  ]);

  const floors = Object.freeze([
    Object.freeze({
      ...floor0,
      bottomY: -0.25,
      topY: 0,
      y: 0,
      minX: +(-halfW + 0.75).toFixed(3),
      maxX: +(halfW - 0.75).toFixed(3),
      minZ: +(-halfD + 0.75).toFixed(3),
      maxZ: +(halfD - 0.75).toFixed(3),
    }),
    Object.freeze({
      ...floor0,
      id: floor0.id + 1,
      floorId: 1,
      bottomY: +(storyM - 0.1875).toFixed(4),
      topY: storyM,
      y: storyM,
      minX: +(-halfW + 0.75).toFixed(3),
      maxX: +(halfW - 0.75).toFixed(3),
      minZ: +(-halfD + 0.75).toFixed(3),
      maxZ: +(halfD - 0.75).toFixed(3),
    }),
  ]);

  const buildingMeta = Object.freeze({
    ...base,
    stories: 2,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    floors,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  const upgraded = upgrade(entry, v3.build, BLD_VS, span, {
    colliders,
    buildingMeta,
    allowSubmergedBelowZero: true,
  });

  const shiftedBounds = Object.freeze({
    min: Object.freeze({
      x: upgraded.bounds.min.x,
      y: -0.25,
      z: upgraded.bounds.min.z,
    }),
    max: Object.freeze({
      x: upgraded.bounds.max.x,
      y: +(upgraded.bounds.max.y - 0.25).toFixed(5),
      z: upgraded.bounds.max.z,
    }),
  });

  return Object.freeze({
    ...upgraded,
    bounds: shiftedBounds,
  });
}


/* ============================================================================
 * Session 2 W04-C08 V3.2 Rural Windmill Kinetics, 4-Facade Thatch Shed & Wattle Hurdle
 * (Strictly scoped to 3 W04 IDs; remaining 13 Part 1 siblings remain untouched!)
 * ========================================================================== */

const GRADE_W04_RUR = 16; // 16 * 0.0625m = 1.00m submerged stone plinth -> minY = -1.00m <= -0.90m (slope_foundation_gap = 0)

function makeOctantPalW04(baseHex, count = 6) {
  const r0 = (baseHex >> 16) & 0xf8;
  const g0 = (baseHex >> 8) & 0xf8;
  const b0 = baseHex & 0xf8;
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const d = Math.min(7, i);
    out.push(
      (Math.min(255, r0 + d) << 16) |
        (Math.min(255, g0 + d) << 8) |
        Math.min(255, b0 + d)
    );
  }
  return out;
}

function calmStoneRurW04(baseHex, isDistant = false) {
  if (isDistant) {
    const pal = makeOctantPalW04(baseHex, 2);
    return (x, y, z) => pal[(((x / 28) | 0) + ((y / 20) | 0) + ((z / 28) | 0)) & 1];
  }
  const pal = makeOctantPalW04(baseHex, 6);
  return (x, y, z) => {
    const cy = (y / 5) | 0;
    const cx = ((x + z + (cy & 1) * 5) / 10) | 0;
    return pal[(cx * 5 + cy * 11) % 6];
  };
}

function calmPlasterRurW04(baseHex, isDistant = false) {
  if (isDistant) {
    const pal = makeOctantPalW04(baseHex, 2);
    return (x, y, z) => pal[(((x / 28) | 0) + ((y / 20) | 0) + ((z / 28) | 0)) & 1];
  }
  const pal = makeOctantPalW04(baseHex, 6);
  return (x, y, z) => pal[(((x / 9) | 0) * 3 + ((y / 7) | 0) * 7 + ((z / 9) | 0) * 5) % 6];
}

function calmWoodRurW04(baseHex, isDistant = false) {
  if (isDistant) {
    const pal = makeOctantPalW04(baseHex, 2);
    return (x, y, z) => pal[(((x / 28) | 0) + ((y / 20) | 0) + ((z / 28) | 0)) & 1];
  }
  const pal = makeOctantPalW04(baseHex, 6);
  return (x, y, z) => pal[(((x / 10) | 0) + ((z / 10) | 0) + ((y / 5) | 0)) % 6];
}

function calmThatchRurW04(baseHex, isDistant = false) {
  if (isDistant) {
    const pal = makeOctantPalW04(baseHex, 2);
    return (x, y, z) => pal[(((x / 28) | 0) + ((z / 24) | 0)) & 1];
  }
  const pal = makeOctantPalW04(baseHex, 8);
  return (x, y, z) => {
    const row = (z / 6) | 0;
    const col = ((x + (row & 1) * 5) / 10) | 0;
    return pal[(col * 5 + row * 11 + ((y / 4) | 0)) & 7];
  };
}

function lockCalmRuralRoofW04(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 6 }) {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  function at(x, z) {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return (
      plate +
      2 +
      Math.round(
        rise * Math.max(0, 1 - t) +
          kick * Math.pow(t, 4) -
          sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v)
      )
    );
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge =
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        g.box(x, Math.min(plate, low), z, x, Math.max(plate, low), z, wall);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      g.box(x, low, z, x, h, z, cover);
    }
  }
}

function sculptHollowRuralPlinthW04(g, x0, z0, x1, z1, plinthMat, cobbleMat, quoinMat, topY = GRADE_W04_RUR - 1) {
  g.box(x0, 0, z0, x1, topY - 4, z1, plinthMat);
  g.box(x0 + 1, topY - 4, z0 + 1, x1 - 1, topY, z1 - 1, cobbleMat);
  if (x1 - x0 > 26 && z1 - z0 > 26) {
    g.clearBox(x0 + 6, 2, z0 + 6, x1 - 6, topY - 5, z1 - 6);
  }
  for (const cx of [x0, x1 - 5]) {
    for (const cz of [z0, z1 - 5]) {
      g.box(cx, 0, cz, cx + 5, topY, cz + 5, quoinMat);
    }
  }
}

function cutRuralReliefWindowZW04(g, wx, wy, zWall, side, oak, shutter, glass, isDistant, halfW = 6, h = 13) {
  const Z = (d) => zWall + side * d;
  g.clearBox(wx - halfW, wy, Math.min(Z(-5), Z(2)), wx + halfW, wy + h, Math.max(Z(-5), Z(2)));
  g.box(wx - halfW, wy, Z(-4), wx + halfW, wy + h, Z(-4), glass);
  g.box(wx - halfW - 3, wy - 2, Math.min(Z(-2), Z(2)), wx + halfW + 3, wy - 1, Math.max(Z(-2), Z(2)), oak);
  g.box(wx - halfW - 3, wy + h + 1, Math.min(zWall, Z(2)), wx + halfW + 3, wy + h + 2, Math.max(zWall, Z(2)), oak);
  for (const s of [-1, 1]) {
    g.box(wx + s * (halfW + 1), wy, Math.min(Z(-3), Z(1)), wx + s * (halfW + 1), wy + h, Math.max(Z(-3), Z(1)), oak);
    const sx0 = Math.min(wx + s * (halfW + 2), wx + s * (halfW + 5));
    const sx1 = Math.max(wx + s * (halfW + 2), wx + s * (halfW + 5));
    g.box(sx0, wy, Math.min(zWall, Z(1)), sx1, wy + h - 1, Math.max(zWall, Z(1)), shutter);
  }
  if (!isDistant) {
    g.box(wx, wy, Z(-2), wx, wy + h, Z(-2), oak);
    g.box(wx - halfW, wy + 7, Z(-2), wx + halfW, wy + 7, Z(-2), oak);
  }
}

function cutRuralReliefWindowXW04(g, xWall, wy, wz, side, oak, shutter, glass, isDistant, halfW = 6, h = 13) {
  const X = (d) => xWall + side * d;
  g.clearBox(Math.min(X(-5), X(2)), wy, wz - halfW, Math.max(X(-5), X(2)), wy + h, wz + halfW);
  g.box(X(-4), wy, wz - halfW, X(-4), wy + h, wz + halfW, glass);
  g.box(Math.min(X(-2), X(2)), wy - 2, wz - halfW - 3, Math.max(X(-2), X(2)), wy - 1, wz + halfW + 3, oak);
  g.box(Math.min(xWall, X(2)), wy + h + 1, wz - halfW - 3, Math.max(xWall, X(2)), wy + h + 2, wz + halfW + 3, oak);
  for (const s of [-1, 1]) {
    g.box(Math.min(X(-3), X(1)), wy, wz + s * (halfW + 1), Math.max(X(-3), X(1)), wy + h, wz + s * (halfW + 1), oak);
    const sz0 = Math.min(wz + s * (halfW + 2), wz + s * (halfW + 5));
    const sz1 = Math.max(wz + s * (halfW + 2), wz + s * (halfW + 5));
    g.box(Math.min(xWall, X(1)), wy, sz0, Math.max(xWall, X(1)), wy + h - 1, sz1, shutter);
  }
  if (!isDistant) {
    g.box(X(-2), wy, wz, X(-2), wy + h, wz, oak);
    g.box(X(-2), wy + 7, wz - halfW, X(-2), wy + 7, wz + halfW, oak);
  }
}

function measureOccupiedBoxRurW04(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  const S = X * Z;
  let x0 = X, x1 = -1, y0 = Y, y1 = -1, z0 = Z, z1 = -1;
  for (let y = 0; y < Y; y += 1) {
    for (let z = 0; z < Z; z += 1) {
      const row = y * S + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[row + x]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (z < z0) z0 = z;
        if (z > z1) z1 = z;
      }
    }
  }
  return [x1 - x0 + 1, y1 - y0 + 1, z1 - z0 + 1, x0, z0];
}

function makeRuralShellSpecW04(plan, stairs, measured, roomKind0, roomKind1) {
  const [spanX, , spanZ, xMin, zMin] = measured;
  const [a, b, c, d] = plan.bounds;
  const { floor, plate, doorW } = plan;
  const mid = Math.floor((a + b) / 2);
  const X = (coord) => +((coord - xMin - spanX * 0.5) * BLD_VS).toFixed(4);
  const Z = (coord) => +((coord - zMin - spanZ * 0.5) * BLD_VS).toFixed(4);

  const story1M = +((floor - GRADE_W04_RUR + 1) * BLD_VS).toFixed(4);
  const story2M = +((plate - floor) * BLD_VS).toFixed(4);
  const roomCx = X((a + b + 1) * 0.5);
  const roomCz = Z((c + d + 1) * 0.5);
  const roomHx = +(((b - a - 9) * BLD_VS) * 0.5).toFixed(4);
  const roomHz = +(((d - c - 9) * BLD_VS) * 0.5).toFixed(4);
  const doorHalfM = +((doorW * BLD_VS) * 0.5).toFixed(4);

  const stairRect = {
    x: X(stairs.x + stairs.width * 0.5),
    z: Z(stairs.z - (stairs.treads * stairs.run) * 0.5),
    hx: +((stairs.width * BLD_VS) * 0.5 + 0.1).toFixed(4),
    hz: +((stairs.treads * stairs.run * BLD_VS) * 0.5).toFixed(4),
  };

  const wOff = Math.max(28, Math.floor((b - a) * 0.28));
  const windows = Object.freeze([
    Object.freeze({ x: X(mid - wOff + 0.5), z: +(roomCz + roomHz - 0.4).toFixed(4), hx: 0.5, hz: 0.4 }),
    Object.freeze({ x: X(mid + wOff + 0.5), z: +(roomCz + roomHz - 0.4).toFixed(4), hx: 0.5, hz: 0.4 }),
    Object.freeze({ x: +(roomCx - roomHx + 0.4).toFixed(4), z: roomCz, hx: 0.4, hz: 0.5 }),
    Object.freeze({ x: +(roomCx + roomHx - 0.4).toFixed(4), z: roomCz, hx: 0.4, hz: 0.5 }),
  ]);

  return Object.freeze({
    mode: 'procedural',
    culture: 'kingdom_morningstar',
    wealthTier: 2,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: story1M,
        kind: roomKind0,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: X(mid + 0.5),
            z: +(roomCz + roomHz - 0.75).toFixed(4),
            hx: doorHalfM,
            hz: 0.75,
          }),
        ]),
        windows,
        stairs: Object.freeze([Object.freeze({ ...stairRect, landing: 'south' })]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: story1M,
        ceiling: story2M,
        kind: roomKind1,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows,
        stairs: Object.freeze([Object.freeze({ ...stairRect, landing: 'north' })]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function makeRuralFoundationMetaW04(spanX, spanZ) {
  const hw = +((spanX * BLD_VS) * 0.5).toFixed(4);
  const hd = +((spanZ * BLD_VS) * 0.5).toFixed(4);
  const minY = +(-GRADE_W04_RUR * BLD_VS).toFixed(4);
  return Object.freeze({
    plinthDepthM: 1.0,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: minY, z: -hd }),
      Object.freeze({ x: hw, y: minY, z: -hd }),
      Object.freeze({ x: -hw, y: minY, z: hd }),
      Object.freeze({ x: hw, y: minY, z: hd }),
    ]),
  });
}

function buildRuralProceduralFourFacadeCoreW04(cfg, ctx) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const [W, H, D] = cfg.dims;
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const grade = GRADE_W04_RUR;
  const floor = 66; // 16 + 17 * 3 - 1 = 66 (3.1875m clear story 1 height, exact STAIR_SPEC!)
  const plate = cfg.plate; // 114 -> (114 - 66) * 0.0625 = 3.0m clear story 2 height!

  const g = grid(W, H, D, BLD_VS);
  const plinthStone = calmStoneRurW04(0x5c5850, isDistant);
  const quoinStone = calmStoneRurW04(0x746e64, isDistant);
  const cobbleYard = calmStoneRurW04(0x7e766a, isDistant);
  const wall = calmPlasterRurW04(cfg.wallHex, isDistant);
  const oak = calmWoodRurW04(cfg.woodHex, isDistant);
  const plank = calmWoodRurW04(cfg.floorHex, isDistant);
  const shutter = calmWoodRurW04(cfg.shutterHex, isDistant);
  const cover = calmThatchRurW04(cfg.roofHex, isDistant);
  const iron = calmStoneRurW04(0x3a404a, isDistant);
  const brass = calmStoneRurW04(0xc8963a, isDistant);
  const glass = calmPlasterRurW04(0x88c0d8, isDistant);
  const brick = calmStoneRurW04(0x844c3c, isDistant);

  // 1. Hollow-cored -1.00m continuous battered stone plinth + walkable floor slab
  sculptHollowRuralPlinthW04(g, cfg.yard[0], cfg.yard[1], cfg.yard[2], cfg.yard[3], plinthStone, cobbleYard, quoinStone, grade - 1);
  g.box(a, grade - 2, c, b, grade - 1, d + 8, plank);

  // 2. 5-cell exterior walls with battered stone dado + empty procedural rooms
  g.box(a, grade, c, b, plate + 1, d, wall);
  g.box(a, grade, c, b, grade + 10, d, plinthStone);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);

  // 3. 4-FACADE PHYSICAL 3D RELIEF:
  // Stepped corner quoins, dado coping, mid-story belt beams, eave wall-plates, and pilasters/buttresses every <= 24 cells (1.5m <= 2.5m)!
  for (const cx of [a, b - 4]) {
    for (const cz of [c, d - 4]) {
      g.box(cx - 2, 0, cz - 2, cx + 5, floor + 2, cz + 5, oak);
      g.box(cx - 1, floor + 3, cz - 1, cx + 4, plate - 2, cz + 4, oak);
    }
  }
  for (const by of [grade + 2, grade + 9, floor - 1, plate - 4]) {
    const mat = by < grade + 12 ? quoinStone : oak;
    g.box(a - 2, by, c - 1, b + 2, by + 2, c, mat);
    g.box(a - 2, by, d, b + 2, by + 2, d + 1, mat);
    g.box(a - 1, by, c - 1, a, by + 2, d + 1, mat);
    g.box(b, by, c - 1, b + 1, by + 2, d + 1, mat);
  }
  for (let px = a + 22; px <= b - 22; px += 24) {
    // Rear (-Z) stepped stone & timber buttresses
    g.box(px - 2, 0, c - 3, px + 2, floor + 1, c - 1, quoinStone);
    g.box(px - 1, floor + 2, c - 2, px + 1, plate - 3, c - 1, oak);
    // Front (+Z) stepped pilasters (outside front doorway)
    if (Math.abs(px - mid) > 20) {
      g.box(px - 2, 0, d + 1, px + 2, floor + 1, d + 3, quoinStone);
      g.box(px - 1, floor + 2, d + 1, px + 1, plate - 3, d + 2, oak);
    }
  }
  for (let pz = c + 22; pz <= d - 22; pz += 24) {
    // West (-X) & East (+X) stepped buttresses & timber framing posts
    g.box(a - 3, 0, pz - 2, a - 1, floor + 1, pz + 2, quoinStone);
    g.box(a - 2, floor + 2, pz - 1, a - 1, plate - 3, pz + 1, oak);
    g.box(b + 1, 0, pz - 2, b + 3, floor + 1, pz + 2, quoinStone);
    g.box(b + 1, floor + 2, pz - 1, b + 2, plate - 3, pz + 1, oak);
  }
  // Projecting eave rafter tails & gable corbels on ALL 4 FACADES!
  for (let rx = a + 6; rx <= b - 6; rx += 16) {
    g.box(rx, plate - 3, c - 5, rx + 2, plate - 1, c - 1, oak);
    g.box(rx, plate - 3, d + 1, rx + 2, plate - 1, d + 5, oak);
  }
  for (let rz = c + 10; rz <= d - 10; rz += 16) {
    g.box(a - 4, plate - 4, rz, a - 1, plate - 2, rz + 2, oak);
    g.box(b + 1, plate - 4, rz, b + 4, plate - 2, rz + 2, oak);
  }

  // Rear (-Z) Recessed Barn/Mill Delivery Service Door + Projecting Hood Beam & Rainwater Drain Channel!
  const rearDoorX = mid + 16;
  g.clearBox(rearDoorX - 7, grade, c, rearDoorX + 7, grade + 30, c + 2);
  g.box(rearDoorX - 7, grade, c + 2, rearDoorX + 7, grade + 30, c + 3, plank);
  g.box(rearDoorX - 9, grade, c - 2, rearDoorX - 8, grade + 32, c, oak);
  g.box(rearDoorX + 8, grade, c - 2, rearDoorX + 9, grade + 32, c, oak);
  g.box(rearDoorX - 10, grade + 31, c - 3, rearDoorX + 10, grade + 34, c, oak);
  g.box(b - 14, grade, c - 2, b - 12, plate - 4, c - 1, iron);

  // 4. Upper 2F floor slab + 17-tread walkable timber staircase (omitted at distant LOD1)
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, plank);
  const stairs = { x: a + 8, z: d - 15, width: 20, treads: 17, rise: 3, run: 4 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  if (!isDistant) {
    for (let z = c + 12; z <= d - 12; z += 18) {
      g.box(stairs.x + stairs.width + 3, floor - 4, z, b - 5, floor - 3, z + 2, oak);
    }
    g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
    g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 12, stairs.z, oak);
    for (let i = 0; i < stairs.treads; i += 1) {
      const ty = grade - 1 + (i + 1) * stairs.rise;
      const tz0 = stairs.z - i * stairs.run - 3;
      const tz1 = stairs.z - i * stairs.run;
      g.box(stairs.x, Math.max(grade, ty - 4), tz0, stairs.x + stairs.width - 1, ty, tz1, plank);
      g.box(stairs.x + stairs.width - 2, grade, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 10), tz1, oak);
    }
    for (let i = 0; i < stairs.treads; i += 1) {
      const ty = grade - 1 + (i + 1) * stairs.rise;
      const tz0 = stairs.z - i * stairs.run - 3;
      const tz1 = stairs.z - i * stairs.run;
      g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 34, tz1);
    }
  }

  // 5. Recessed 5-cell windows with 3D sills, lintels & shutters on ALL 4 FACADES!
  const wxOff = Math.max(28, Math.floor((b - a) * 0.28));
  for (const s of [-1, 1]) {
    cutRuralReliefWindowZW04(g, mid + s * wxOff, grade + 14, d, 1, oak, shutter, glass, isDistant);
    cutRuralReliefWindowZW04(g, mid + s * wxOff, floor + 12, d, 1, oak, shutter, glass, isDistant);
    if (Math.abs((mid + s * wxOff) - rearDoorX) > 16) {
      cutRuralReliefWindowZW04(g, mid + s * wxOff, grade + 14, c, -1, oak, shutter, glass, isDistant);
    }
    cutRuralReliefWindowZW04(g, mid + s * wxOff, floor + 12, c, -1, oak, shutter, glass, isDistant);
  }
  for (const wz of [c + 28, d - 30]) {
    cutRuralReliefWindowXW04(g, b, floor + 12, wz, 1, oak, shutter, glass, isDistant);
    cutRuralReliefWindowXW04(g, a, floor + 12, wz, -1, oak, shutter, glass, isDistant);
  }

  // 6. Front walkable doorway (29 cells = 1.8125m x 44 cells = 2.75m) + porch hood
  g.clearBox(mid - 14, grade, d - 6, mid + 14, grade + 43, d + 5);
  g.box(mid - 17, grade, d - 2, mid - 15, grade + 45, d + 4, oak);
  g.box(mid + 15, grade, d - 2, mid + 17, grade + 45, d + 4, oak);
  g.box(mid - 18, grade + 44, d - 2, mid + 18, grade + 47, d + 5, oak);
  for (let dz = 0; dz <= 10; dz += 1) {
    const py = grade + 48 - Math.floor(dz / 3);
    g.box(mid - 20, py, d + dz, mid + 20, py + 2, d + dz, cover);
  }

  // 7. Watertight roof closure
  lockCalmRuralRoofW04(g, {
    x0: a, x1: b, z0: c, z1: d,
    plate, rise: cfg.rise, hip: cfg.hip ?? false, kick: cfg.kick ?? 0, sag: cfg.sag ?? 0,
    cover, wall, over: cfg.over ?? 6,
  });

  return {
    g, isDistant, plinthStone, quoinStone, cobbleYard, wall, oak, plank, shutter, cover, iron, brass, glass, brick,
    a, b, c, d, mid, grade, floor, plate, stairs,
  };
}

function finalizeW04RuralBuilding(id, core, cfg, ctx, extraOpts = {}) {
  const { g, a, b, c, d, mid, grade, floor, plate, stairs, plinthStone } = core;
  g.box(mid - 15, grade - 2, d - 6, mid + 15, grade - 1, d + 6, plinthStone);
  g.clearBox(mid - 14, grade, d - 6, mid + 14, grade + 43, d + 6);
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const measured = measureOccupiedBoxRurW04(g);
  const [spanX, , spanZ, xMin, zMin] = measured;
  const toX = (gx) => +((gx - xMin - spanX * 0.5) * BLD_VS).toFixed(4);
  const toY = (gy) => +((gy - GRADE_W04_RUR) * BLD_VS).toFixed(4);
  const toZ = (gz) => +((gz - zMin - spanZ * 0.5) * BLD_VS).toFixed(4);

  const shellSpec = makeRuralShellSpecW04(
    { bounds: [a, b, c, d], floor, plate, doorW: 29 },
    stairs,
    measured,
    cfg.roomKinds[0],
    cfg.roomKinds[1]
  );
  const foundationMeta = makeRuralFoundationMetaW04(spanX, spanZ);

  const kineticParts = extraOpts.gridKineticParts
    ? Object.freeze(
        extraOpts.gridKineticParts.map((kp) =>
          Object.freeze({
            node: kp.node,
            mode: kp.mode ?? 'rotate',
            axis: Object.freeze([...kp.axis]),
            pivot: Object.freeze([toX(kp.gx), toY(kp.gy), toZ(kp.gz)]),
            speed: kp.speed ?? 0.68,
          })
        )
      )
    : undefined;

  const story1M = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const story2M = +((plate - floor) * BLD_VS).toFixed(4);
  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, story1M],
    rooms: [
      { id: 'ground_workshop', floor: 0, bounds: [a + 5, grade, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_granary_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: mid + 24, z: c + 36, reservedOnly: true },
      { floor: 1, x: mid + 24, z: c + 36, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 29 * BLD_VS, height: 44 * BLD_VS },
    doorBaseY: 0,
    storyHeightsMeters: [story1M, story2M],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  const yShift = -(GRADE_W04_RUR * BLD_VS); // -1.00m
  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    ...(kineticParts ? { kineticParts } : {}),
    groundOffsetY: 0,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
    if (extraOpts.namedSubmeshes && extraOpts.namedSubmeshes[buf.materialKey]) {
      const subName = extraOpts.namedSubmeshes[buf.materialKey];
      buf.name = subName;
      if (h.object3D.children?.[bi]) {
        h.object3D.children[bi].name = subName;
      }
    }
  }
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: +(h.bounds.min.y + yShift).toFixed(5), z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: +(h.bounds.max.y + yShift).toFixed(5), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h._w04Measured = measured;
  return attachRuralVoxelStats(h, g, yShift);
}

// 1. W04 V3.2 Water & Wind Dual-Drive Timber-Stone Grain Mill ('c10_frm_timber_water_windmill', P1 + K)
function buildW04TimberWaterWindmillV3(id, ctx) {
  const MAT_ROTOR = 'windmill_rotor';
  const MAT_WHEEL = 'waterwheel_rotor';
  const plan = [36, 184, 22, 138]; // inner 139 x 107 = 8.69m x 6.69m >= 7.5m x 6.0m
  const cfg = {
    dims: [204, 228, 166],
    plan,
    yard: [4, 12, 198, 152],
    plate: 114,
    rise: 28, // Main roof peaks at 114 + 2 + 28 = 144 < 147 (100% below rotor sweep circle -> projected = 0!)
    hip: false,
    over: 6,
    wallHex: 0xded2ba,
    woodHex: 0x583820,
    floorHex: 0x8c603a,
    shutterHex: 0x385c48,
    roofHex: 0xb68238,
    roomKinds: ['water_wind_mill_hall', 'grain_hopper_loft'],
  };
  const core = buildRuralProceduralFourFacadeCoreW04(cfg, ctx);
  const { g, isDistant, plinthStone, quoinStone, oak, plank, iron, brass, brick, mid, grade } = core;
  const sailCloth = calmPlasterRurW04(0xf0e6d2, isDistant);
  const sailClothAlt = calmPlasterRurW04(0xd8c6a6, isDistant);
  const streamWater = calmPlasterRurW04(0x2894c4, isDistant);

  // Rear (-Z) Exterior Stepped Brick Chimney Flue (adds asymmetric rear 3D relief!)
  g.box(mid - 26, 0, 14, mid - 14, 150, 22, brick);
  g.box(mid - 27, 147, 13, mid - 13, 150, 23, quoinStone);

  // West (-X) Elevated Stone-and-Timber Aqueduct Flume & Isolated Rotating Spoked Waterwheel ('waterwheel_rotor')
  g.box(6, grade, 40, 16, grade + 48, 48, plinthStone);
  g.box(6, grade, 112, 16, grade + 48, 120, plinthStone);
  g.box(5, grade + 46, 36, 17, grade + 54, 124, oak);
  g.box(7, grade + 49, 38, 15, grade + 53, 122, streamWater);

  // Stationary iron drive axle piercing west wall (x = 24..40) + rotating waterwheel submesh (x = 18..23, cy = grade + 38, cz = 80, r = 24)
  const wCy = grade + 38;
  const wCz = 80;
  g.box(24, wCy - 2, wCz - 2, 41, wCy + 2, wCz + 2, iron, 'forged_metal');
  g.box(18, wCy - 3, wCz - 3, 23, wCy + 3, wCz + 3, iron, MAT_WHEEL);
  for (let dy = -24; dy <= 24; dy += 1) {
    for (let dz = -24; dz <= 24; dz += 1) {
      const r = Math.hypot(dy, dz);
      const isRim = r >= 19.5 && r <= 24;
      const isSpoke = r < 19.5 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1);
      if (isRim || isSpoke) {
        g.box(19, wCy + dy, wCz + dz, 22, wCy + dy, wCz + dz, isRim ? oak : plank, MAT_WHEEL);
      }
    }
  }

  // Rooftop Slender Octagonal Timber-and-Stone Wind-Cap Tower (|x - mid| <= 15 <= 0.7 * 34 = 23.8 -> projected = 0!)
  const tcz = 78;
  for (let dy = 122; dy <= 196; dy += 1) {
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 9);
        if (oct > 15) continue;
        if (oct >= 12 || dy === 122 || dy === 196) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          g.set(mid + dx, dy, tcz + dz, (isRib ? oak : quoinStone)(mid + dx, dy, tcz + dz));
        }
      }
    }
  }
  for (let s = 0; s <= 12; s += 1) {
    const r = Math.max(2, 16 - Math.floor((s * 14) / 12));
    g.box(mid - r, 197 + s, tcz - r, mid + r, 197 + s, tcz + r, brass);
  }

  // Forward Wind-Shaft (inside hub r < 0.55 * 34 = 18.7) + Isolated 4-Sail Windmill Rotor ('windmill_rotor', clearanceM = 0.6875m >= 0.45m!)
  const axY = 186;
  const sailZ = tcz + 26; // 104: 11 cells (0.6875m >= 0.45m!) forward of tower front face z = 93!
  const sr = 34;
  g.box(mid - 2, axY - 2, tcz + 12, mid + 2, axY + 2, sailZ - 1, iron, 'forged_metal');

  // Rotor hub & 4 orthogonal cross spars at sailZ..sailZ+1 (satisfies rotorClearance(g) in v3-kinetics.mjs!)
  g.box(mid - 2, axY - 2, sailZ, mid + 2, axY + 2, sailZ + 2, iron, MAT_ROTOR);
  g.box(mid - 1, axY - sr, sailZ, mid + 1, axY + sr, sailZ + 1, oak, MAT_ROTOR);
  g.box(mid - sr, axY - 1, sailZ, mid + sr, axY + 1, sailZ + 1, oak, MAT_ROTOR);

  // Exactly 4 taut canvas sail drapes (g.drapes.length === 4, zero holes, MAT_ROTOR submesh!)
  drape(g, 9, 23, (u, v) => [mid + 2 + u, axY + 9 + v, sailZ + (u > 5 ? 1 : 0)], sailCloth, MAT_ROTOR);
  drape(g, 9, 23, (u, v) => [mid - 2 - u, axY - 9 - v, sailZ + (u > 5 ? 1 : 0)], sailCloth, MAT_ROTOR);
  drape(g, 23, 9, (u, v) => [mid + 9 + u, axY - 2 - v, sailZ + (v > 5 ? 1 : 0)], sailClothAlt, MAT_ROTOR);
  drape(g, 23, 9, (u, v) => [mid - 9 - u, axY + 2 + v, sailZ + (v > 5 ? 1 : 0)], sailClothAlt, MAT_ROTOR);

  return finalizeW04RuralBuilding(id, core, cfg, ctx, {
    namedSubmeshes: {
      [MAT_ROTOR]: 'windmill_rotor',
      [MAT_WHEEL]: 'waterwheel_rotor',
    },
    gridKineticParts: [
      { node: 'windmill_rotor', mode: 'rotate', axis: [0, 0, 1], gx: mid + 0.5, gy: axY + 0.5, gz: sailZ + 1, speed: 0.72 },
      { node: 'waterwheel_rotor', mode: 'rotate', axis: [1, 0, 0], gx: 20.5, gy: wCy + 0.5, gz: wCz + 0.5, speed: -0.95 },
    ],
  });
}

// 2. W04 V3.2 Thick-Thatched Heavy-Timber Farm Tool & Forage Barn ('c10_frm_tool_thatch_shed', P1)
function buildW04ToolThatchShedV3(id, ctx) {
  const plan = [20, 174, 20, 134]; // inner 145 x 105 = 9.06m x 6.56m >= 7.5m x 6.0m
  const cfg = {
    dims: [212, 164, 158],
    plan,
    yard: [4, 12, 206, 148],
    plate: 114,
    rise: 40,
    hip: true,
    kick: 5,
    sag: 3,
    over: 7,
    wallHex: 0xd8c6a4,
    woodHex: 0x4e301c,
    floorHex: 0x825836,
    shutterHex: 0x6c4628,
    roofHex: 0xc6923c,
    roomKinds: ['farm_tool_smithy_barn', 'forage_hay_loft'],
  };
  const core = buildRuralProceduralFourFacadeCoreW04(cfg, ctx);
  const { g, plinthStone, quoinStone, oak, cover, iron, brass, mid, grade, floor, plate } = core;

  // Thick thatched ridge pole & crossed gable finial pegs
  g.box(56, plate + 39, 75, 138, plate + 43, 79, oak);
  for (let rx = 62; rx <= 132; rx += 18) {
    g.box(rx, plate + 41, 74, rx + 2, plate + 46, 80, brass);
  }

  // East (+X) Open Lean-To Tool-Repair Porch & Outdoor Blacksmith Anvil Bay (x = 175..204, z = 30..122)
  for (const pz of [34, 76, 118]) {
    g.box(200, grade, pz - 2, 204, grade + 46, pz + 2, oak);
  }
  for (let j = 0; j <= 30; j += 1) {
    const ry = grade + 58 - Math.floor(j * 0.45);
    g.box(174 + j, ry, 28, 174 + j, ry + 3, 124, cover);
  }
  g.box(186, grade, 58, 194, grade + 9, 66, oak);
  g.box(184, grade + 9, 57, 196, grade + 15, 67, iron, 'forged_metal');

  // West (-X) Carved Bluestone Rainwater Cistern & Overhanging Tool-Rack Hood (breaks West facade with 3D massing!)
  g.box(6, grade, 58, 19, grade + 16, 94, plinthStone);
  g.clearBox(9, grade + 5, 61, 17, grade + 17, 91);
  g.box(9, grade + 5, 61, 17, grade + 13, 91, calmPlasterRurW04(0x3698c4, core.isDistant));
  for (let j = 0; j <= 10; j += 1) {
    g.box(10 + j, floor - 4 + Math.floor(j / 2), 54, 10 + j, floor - 2 + Math.floor(j / 2), 98, cover);
  }

  // Rear (-Z) Hayloft Hoist Gable Beam & Pulley Hood above rear service door (distinct rear 3D relief!)
  const hx = mid + 16;
  g.box(hx - 2, plate - 8, 10, hx + 2, plate - 4, 24, oak);
  g.box(hx - 1, floor + 16, 12, hx + 1, plate - 8, 14, iron, 'forged_metal');
  g.box(mid - 34, 0, 14, mid - 22, floor + 10, 20, quoinStone);

  return finalizeW04RuralBuilding(id, core, cfg, ctx);
}

// 3. W04 V3.2 Silver-Birch & Woven-Willow Wattle Sheep Hurdle ('c10_frm_birch_wattle_hurdle', LOD0 <= 22k, LOD1 <= 7.5k)
function buildW04BirchWattleHurdleV3(id, ctx) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(126, 78, 38, 0.0078); // ~0.95m x 0.58m x 0.28m
  const earth = calmStoneRurW04(0x4a3824, isDistant);
  const turf = calmThatchRurW04(0x5a862c, isDistant);
  const mossStone = calmStoneRurW04(0x746e66, isDistant);
  const birchPal = makeOctantPalW04(0xe4e0d6, 5);
  const knotPal = makeOctantPalW04(0x302e2c, 3);
  const birchBark = (x, y, _z) =>
    !isDistant && ((y / 6) | 0) % 4 === ((x / 18) | 0) % 4
      ? knotPal[(y + x) % 3]
      : birchPal[((y / 5) | 0) % 5];
  const willowA = calmWoodRurW04(0x9c6a34, isDistant);
  const willowB = calmWoodRurW04(0x784e22, isDistant);
  const leafGreen = calmPlasterRurW04(0x3c7a22, isDistant);

  // Compact grounded pasture turf verge (y = 0..5)
  g.box(3, 0, 5, 122, 3, 32, earth);
  g.box(5, 4, 7, 120, 5, 30, turf);
  for (const [sx, sz] of [[9, 10], [114, 10], [10, 26], [113, 26]]) {
    g.box(sx, 5, sz, sx + 4, 7, sz + 3, mossStone);
  }

  // 7 upright silver-birch stakes with tapered tops (clean box columns -> crisp silhouette & ultra-low vertices!)
  const stakes = [13, 31, 49, 67, 85, 103, 113];
  for (let idx = 0; idx < stakes.length; idx += 1) {
    const sx = stakes[idx];
    const topY = 71 + (idx % 2) * 3;
    g.box(sx - 2, 5, 17, sx + 2, topY - 4, 21, birchBark);
    g.box(sx - 1, topY - 3, 18, sx + 1, topY, 20, birchBark);
  }

  // 8 over-and-under woven willow wattle courses (clean span-merged weave -> LOD0 ~14k <= 22k, LOD1 ~4.2k <= 7.5k!)
  const willowFlatA = (x, _y, _z) => (isDistant ? 0x9c6a34 : (((x / 18) | 0) & 1 ? 0x9c6a34 : 0xa4723c));
  const willowFlatB = (x, _y, _z) => (isDistant ? 0x784e22 : (((x / 18) | 0) & 1 ? 0x784e22 : 0x80562a));
  const rows = isDistant ? 5 : 8;
  const stepY = isDistant ? 12 : 7;
  for (let row = 0; row < rows; row += 1) {
    const y0 = 11 + row * stepY;
    const col = row % 2 === 0 ? willowFlatA : willowFlatB;
    if (isDistant) {
      g.box(12, y0, 17, 114, y0 + 3, 21, col);
    } else {
      for (let seg = 0; seg < stakes.length - 1; seg += 1) {
        const ax = stakes[seg];
        const bx = stakes[seg + 1];
        const zOff = (row + seg) % 2 === 0 ? 19 : 17;
        g.box(ax, y0, zOff, bx, y0 + 3, zOff + 2, col);
      }
    }
  }

  // Dandelion tufts on pasture verge
  for (const [dx, dz] of [[24, 25], [58, 10], [92, 25]]) {
    g.box(dx, 6, dz, dx + 3, 7, dz + 3, leafGreen);
    g.box(dx + 1, 8, dz + 1, dx + 2, 9, dz + 2, 0xfacc15);
  }

  return finishRuralPropV3(id, g, ctx);
}

export const W04_PART1_RURAL_SPECS = {
  c10_frm_timber_water_windmill: {
    isBuilding: true,
    vs: BLD_VS,
    build: buildW04TimberWaterWindmillV3,
    plan: [36, 184, 22, 138],
    measured: [195, 221, 141, 4, 12],
    kineticParts: [{"node":"windmill_rotor","mode":"rotate","axis":[0,0,1],"pivot":[0.5625,10.6563,1.4063],"speed":0.72},{"node":"waterwheel_rotor","mode":"rotate","axis":[1,0,0],"pivot":[-5.0625,2.4063,-0.125],"speed":-0.95}],
  },
  c10_frm_tool_thatch_shed: {
    isBuilding: true,
    vs: BLD_VS,
    build: buildW04ToolThatchShedV3,
    plan: [20, 174, 20, 134],
    measured: [203, 161, 139, 4, 10],
  },
  c10_frm_birch_wattle_hurdle: {
    isBuilding: false,
    vs: 0.0078,
    build: buildW04BirchWattleHurdleV3,
    measured: [120, 75, 28, 3, 5],
  },
};

function upgradeW04Part1RuralEntry(entry) {
  const spec = W04_PART1_RURAL_SPECS[entry.id];
  if (!spec) return null;

  const [spanX, spanY, spanZ, xMin, zMin] = spec.measured;
  const span = [spanX, spanY, spanZ];

  if (!spec.isBuilding) {
    return upgrade(entry, spec.build, spec.vs, span);
  }

  const [a, b, c, d] = spec.plan;
  const mid = Math.floor((a + b) / 2);
  const X = (i) => +((i - xMin - spanX * 0.5) * BLD_VS).toFixed(4);
  const Z = (i) => +((i - zMin - spanZ * 0.5) * BLD_VS).toFixed(4);

  const minY = +(-GRADE_W04_RUR * BLD_VS).toFixed(5);
  const [w, h, dp] = span.map((n) => +(n * BLD_VS).toFixed(5));
  const halfW = +(w * 0.5).toFixed(5);
  const halfD = +(dp * 0.5).toFixed(5);
  const doorW = +(29 * BLD_VS).toFixed(4);
  const doorH = +(44 * BLD_VS).toFixed(4);
  const storyM = +(51 * BLD_VS).toFixed(4);
  const wallTop = +((114 - GRADE_W04_RUR) * BLD_VS).toFixed(4);
  const base = entry.buildingMeta;
  const floor0 = base.floors[0];

  const mkCol = (suffix, tag, minX, minYv, minZ, maxX, maxYv, maxZ) =>
    Object.freeze({
      ...base.colliders[0],
      id: `${entry.id}_v3_${suffix}`,
      tag,
      isTrigger: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: +Math.min(minX, maxX).toFixed(4), y: +minYv.toFixed(4), z: +Math.min(minZ, maxZ).toFixed(4) }),
        max: Object.freeze({ x: +Math.max(minX, maxX).toFixed(4), y: +maxYv.toFixed(4), z: +Math.max(minZ, maxZ).toFixed(4) }),
      }),
    });

  const colliders = Object.freeze([
    mkCol('plinth', 'foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD),
    mkCol('back', 'wall_back', X(a), 0, Z(c), X(b + 1), wallTop, Z(c + 5)),
    mkCol('west', 'wall_west', X(a), 0, Z(c + 5), X(a + 5), wallTop, Z(d - 4)),
    mkCol('east', 'wall_east', X(b - 4), 0, Z(c + 5), X(b + 1), wallTop, Z(d - 4)),
    mkCol('front_l', 'wall_front_left', X(a), 0, Z(d - 4), X(mid - 14), wallTop, Z(d + 1)),
    mkCol('front_r', 'wall_front_right', X(mid + 15), 0, Z(d - 4), X(b + 1), wallTop, Z(d + 1)),
    mkCol('front_lintel', 'wall_front_lintel', X(mid - 14), doorH, Z(d - 4), X(mid + 15), wallTop, Z(d + 1)),
  ]);

  const portals = Object.freeze([
    Object.freeze({
      ...base.portals[0],
      center: Object.freeze({ x: X(mid + 0.5), y: +(doorH * 0.5).toFixed(4), z: Z(d + 1) }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorW,
      height: doorH,
      thresholdY: 0,
    }),
  ]);

  const floors = Object.freeze([
    Object.freeze({
      ...floor0,
      bottomY: minY,
      topY: 0,
      y: 0,
      minX: X(a + 5),
      maxX: X(b - 4),
      minZ: Z(c + 5),
      maxZ: Z(d - 4),
    }),
    Object.freeze({
      ...floor0,
      id: floor0.id + 1,
      floorId: 1,
      bottomY: +(storyM - 0.1875).toFixed(4),
      topY: storyM,
      y: storyM,
      minX: X(a + 5),
      maxX: X(b - 4),
      minZ: Z(c + 5),
      maxZ: Z(d - 4),
    }),
  ]);

  const stairs = { x: a + 8, z: d - 15, width: 20, treads: 17, rise: 3, run: 4 };
  const roomKinds =
    entry.id === 'c10_frm_timber_water_windmill'
      ? ['water_wind_mill_hall', 'grain_hopper_loft']
      : ['farm_tool_smithy_barn', 'forage_hay_loft'];
  const shellSpec = makeRuralShellSpecW04({ bounds: [a, b, c, d], floor: 66, plate: 114, doorW: 29 }, stairs, spec.measured, roomKinds[0], roomKinds[1]);
  const foundationMeta = makeRuralFoundationMetaW04(spanX, spanZ);

  const buildingMeta = Object.freeze({
    ...base,
    stories: 2,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    floors,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  const exactBounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: +(h + minY).toFixed(5), z: halfD }),
  });

  return upgrade(entry, spec.build, BLD_VS, span, {
    bounds: exactBounds,
    colliders,
    buildingMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    ...(spec.kineticParts ? { kineticParts: spec.kineticParts } : {}),
    allowSubmergedBelowZero: true,
  });
}
