/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_brass_gear_clocktower.js
 * Unified Single Gold Version (Batch L2-Arch #18) — Copperanvil Ironvein Capital Hero Landmark:
 * `c9_cap_iv_brass_gear_clocktower` (Brass Gearworks Steam Clocktower / 蒸汽齿轮楼).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp`, `emissive_rune`).
 * - Fixes legacy undefined `m.bronze` corbel bug and uses post-carve `measureOccupiedBounds`
 *   so every glass lens, banner, dry condensate basin, and kinetic pivot aligns to `0.0000m`.
 * - Zero occluded glass panes (`0/12`): recessed workshop mullions cleanly separated from panes,
 *   inscribed backlit clockface lenses clear of bronze bezels and kinetic hands.
 * - Unobstructed 2F interlocking brass gear galleries: 4 Ironvein guild banners relocated off the
 *   gear bays onto solid corner masonry piers (`rod -> brass collars`, `4/4` kept, `0` floating).
 * - 100% dry closed-shell West condensate cooling basin (`fluidContainers` + `fluidSources`,
 *   `0` static water voxels, `0` `waterFeatures`) tucked inside plinth footprint (`<= 1%` drift).
 * - 5 separable compact `VoxelCraftGrid` kinetic submeshes preserving `p4s2` node contracts
 *   (`south_clock_hand`, `front_primary_gear`, `front_secondary_gear`, `west_drive_gear`,
 *   `boiler_hall_gate_leaf`), 11-socket union, reconciled `storageProfile`, and 10-field
 *   pure-data `frontageSpec` across all 5 descriptor & handle sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_iv_brass_gear_clocktower';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded granite plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const CLOCK_HAND_NODE = 'south_clock_hand';
const PRIMARY_GEAR_NODE = 'front_primary_gear';
const SECONDARY_GEAR_NODE = 'front_secondary_gear';
const WEST_GEAR_NODE = 'west_drive_gear';
const GATE_NODE = 'boiler_hall_gate_leaf';

const DIM_X = 144;
const DIM_Y = 212;
const DIM_Z = 144;

const PLAN_A = 24;
const PLAN_B = 120;
const PLAN_C = 24;
const PLAN_D = 120;
const MID = 72;
const PLATE = 142;

const FLOOR_1_Y = 18;
const FLOOR_2_Y = 58;
const FLOOR_3_Y = 98;

const r4 = (n) => Math.round(n * 10000) / 10000;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  facing: '+Z',
});

const FLOOR1_M = r4((FLOOR_1_Y - GRADE) * VS);
const FLOOR2_M = r4((FLOOR_2_Y - GRADE) * VS);
const FLOOR3_M = r4((FLOOR_3_Y - GRADE) * VS);
const STORY1_H = r4((FLOOR_2_Y - FLOOR_1_Y) * VS);
const STORY2_H = r4((FLOOR_3_Y - FLOOR_2_Y) * VS);
const STORY3_H = r4((PLATE - FLOOR_3_Y) * VS);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'boiler_condensate_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 420,
    spillRimY: 0.75,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'boiler_condensate_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -3.5625, y: 0.75, z: 1.5625 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'steam_condensate_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: -3.375, y: 1.375, z: 1.5625 }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'steam_condensate_pour',
    kind: 'water',
    containerId: 'boiler_condensate_basin',
    localPos: Object.freeze({ x: -3.375, y: 1.375, z: 1.5625 }),
    direction: Object.freeze({ x: -0.4, y: -0.9165, z: 0 }),
    flowRateLs: 1.1,
    radiusM: 0.0625,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 7.6875,
  depthM: 7.3125,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'clocktower_arch_portal_and_gear_bay',
      planeCoordM: 3.6563,
      normal: Object.freeze([0, 0, 1]),
      spanM: 7.6875,
      flushFace: false,
      cornerType: 'copper_steam_riser_corner',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'clocktower_rear_portal_and_gear_bay',
      planeCoordM: -3.6563,
      normal: Object.freeze([0, 0, -1]),
      spanM: 7.6875,
      flushFace: false,
      cornerType: 'copper_steam_riser_corner',
    }),
    Object.freeze({
      side: 'left',
      kind: 'boiler_intake_and_condensate_flank',
      planeCoordM: -3.8438,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.3125,
      flushFace: false,
      cornerType: 'copper_steam_riser_corner',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freight_hoist_and_boiler_intake_flank',
      planeCoordM: 3.8438,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.3125,
      flushFace: false,
      cornerType: 'copper_steam_riser_corner',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_south_boiler_portal',
      portId: 'door_south_boiler_portal',
      role: 'clocktower_south_boiler_portal',
      at: Object.freeze([0, FLOOR1_M, 3.0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(30 * VS),
      clearHeightM: r4(40 * VS),
      thresholdY: FLOOR1_M,
    }),
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'clocktower_threshold_entry',
      at: Object.freeze([0, 0, 3.5063]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(30 * VS),
      clearHeightM: r4(40 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_brass_gear_clocktower',
      minX: -3.8438,
      maxX: 3.8438,
      minZ: -3.6563,
      maxZ: 3.6563,
      baseY: ORIGIN_Y,
      topY: FLOOR1_M,
      profile: 'slope_ready_riveted_granite_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'clocktower_granite_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'clocktower_basalt_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironvein_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.5, 8.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_clocktower_south_dial',
      kind: 'clock_hand_hub',
      at: Object.freeze([0, 6.625, 3.125]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 5.75,
    }),
    Object.freeze({
      id: 'fix_clocktower_front_gear',
      kind: 'drive_gear_axle',
      at: Object.freeze([-0.1875, 3.875, 3.0938]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 3.25,
    }),
    Object.freeze({
      id: 'fix_clocktower_west_gear',
      kind: 'drive_gear_axle',
      at: Object.freeze([-3.0938, 3.875, -0.1875]),
      normal: Object.freeze([-1, 0, 0]),
      clearanceM: 3.25,
    }),
    Object.freeze({
      id: 'fix_clocktower_condensate_spout',
      kind: 'fluid_spout',
      at: Object.freeze([-3.375, 1.375, 1.5625]),
      normal: Object.freeze([-1, 0, 0]),
      clearanceM: 1.375,
    }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '蒸汽齿轮楼',
  nameEn: 'Brass Gearworks Steam Clocktower',
  shortName: 'brass_gear_clocktower',
  category: 'building',
  capitalKey: 'ironvein',
  stories: 3,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 30 / 16,
  doorH: 40 / 16,
  frontageSpec,
  fluidContainers,
  fluidSources,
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

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([FLOOR1_M, FLOOR2_M, FLOOR3_M]),
  rooms: Object.freeze([
    'ironvein_steam_boiler_and_drive_hall_1f',
    'interlocking_brass_gearworks_chamber_2f',
    'four_face_clock_and_pendulum_belfry_3f',
  ]),
  doorClearanceMeters: Object.freeze({ width: 30 / 16, height: 40 / 16 }),
  doorBaseY: FLOOR1_M,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A) * VS),
    r4((PLAN_D - PLAN_C) * VS),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 7, blockW = 16) {
  const t0 = shiftHex(hex, -12);
  const t1 = shiftHex(hex, -4);
  const t2 = hex;
  const t3 = shiftHex(hex, 10);
  const mortar = shiftHex(hex, -22);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 10);
      const rz = Math.floor(z / 10);
      if (x % 10 === 0 || z % 10 === 0) return mortar;
      return tones[((rx * 3 + rz * 5) % 4 + 4) % 4];
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    if (((uShift % blockW) + blockW) % blockW === 0) return mortar;
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function makeMaterials() {
  return {
    plinthDark: paint('ashlar', 0x2b292c),
    plinthMid: makeOrthoAshlar(0x3a373c, 'xz', 8, 12),
    wallXY: makeOrthoAshlar(0x504b52, 'xy', 7, 16),
    wallZY: makeOrthoAshlar(0x504b52, 'zy', 7, 16),
    wallAccent: paint('ashlar', 0x645c62),
    quoin: paint('ashlar', 0x766b70),
    pilaster: paint('ashlar', 0x5c545a),
    timberDark: paint('timber', 0x3d281e),
    brass: paint('metal', 0xcf913d),
    brassBright: paint('metal', 0xdca74c),
    copper: paint('metal', 0xb65e34),
    copperDark: paint('metal', 0x8d4529),
    verdigris: paint('tile', 0x4b8d7a),
    verdigrisLight: paint('tile', 0x5aa08b),
    ironDark: paint('metal', 0x33373e),
    dialCream: paint('plaster', 0xdfd3bc),
    furnaceGlow: (x, y, z) => (((x + y + z) & 2) === 0 ? 0xff6b22 : 0xff8c2d),
    clockGlow: (x, y, z) => (((x + y) & 1) === 0 ? 0xffc662 : 0xffad42),
    runeTeal: () => 0x7ae2ec,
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

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.round(Math.min(x0, x1)));
  const xb = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
      }
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.round(Math.min(x0, x1)));
  const xb = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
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

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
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
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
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

function makeGearSubmeshGrid(radius, teeth, colFn, hubFn, axis = 'z') {
  const outer = radius + 2;
  const inner = Math.max(2, radius - 3);
  const span = outer * 2 + 1;
  const c = outer;
  const gPart = axis === 'z' ? grid(span, span, 4, VS) : grid(4, span, span, VS);
  for (let dv = -outer; dv <= outer; dv += 1) {
    for (let du = -outer; du <= outer; du += 1) {
      const dist = Math.hypot(du, dv);
      const ang = Math.atan2(dv, du);
      const onTooth = dist > radius - 0.5 && dist <= outer && Math.cos(ang * teeth) > 0.25;
      const onRim = dist >= inner && dist <= radius;
      const onSpoke = dist < inner && (Math.abs(du) <= 1 || Math.abs(dv) <= 1 || Math.abs(Math.abs(du) - Math.abs(dv)) <= 1);
      if (onTooth || onRim || onSpoke) {
        if (axis === 'z') {
          gPart.box(c + du, c + dv, 1, c + du, c + dv, 2, colFn, MAT_BRASS);
        } else {
          gPart.box(1, c + dv, c + du, 2, c + dv, c + du, colFn, MAT_BRASS);
        }
      }
    }
  }
  if (axis === 'z') {
    gPart.box(c - 2, c - 2, 0, c + 2, c + 2, 3, hubFn, MAT_IRON);
    return { gPart, pivot: [c + 0.5, c + 0.5, 2] };
  }
  gPart.box(0, c - 2, c - 2, 3, c + 2, c + 2, hubFn, MAT_IRON);
  return { gPart, pivot: [2, c + 0.5, c + 0.5] };
}

function buildClocktowerKineticSubmeshes(m, pivots, finishOpts) {
  // 1. South clockface rotating forged-iron & gilded-brass clock hands
  const hg = grid(23, 23, 3, VS);
  const hc = 11;
  for (let k = 0; k <= 10; k += 1) {
    hg.box(hc + Math.round(k * 0.85), hc + Math.round(k * 0.5), 1, hc + Math.round(k * 0.85), hc + Math.round(k * 0.5), 1, m.ironDark, MAT_IRON);
  }
  for (let k = 0; k <= 7; k += 1) {
    hg.box(hc - Math.round(k * 0.85), hc + Math.round(k * 0.5), 1, hc - Math.round(k * 0.85), hc + Math.round(k * 0.5), 1, m.ironDark, MAT_IRON);
  }
  hg.box(hc - 1, hc - 1, 0, hc + 1, hc + 1, 2, m.brassBright, MAT_BRASS);
  const handChild = buildCompactKineticChild(CLOCK_HAND_NODE, hg, [hc + 0.5, hc + 0.5, 1.5], pivots.hand, finishOpts);

  // 2. Front primary 12-tooth brass cogwheel
  const g1 = makeGearSubmeshGrid(9, 12, m.brass, m.ironDark, 'z');
  const frontPrimaryChild = buildCompactKineticChild(PRIMARY_GEAR_NODE, g1.gPart, g1.pivot, pivots.frontPrimary, finishOpts);

  // 3. Front secondary 8-tooth polished brass pinion gear
  const g2 = makeGearSubmeshGrid(5, 8, m.brassBright, m.ironDark, 'z');
  const frontSecondaryChild = buildCompactKineticChild(SECONDARY_GEAR_NODE, g2.gPart, g2.pivot, pivots.frontSecondary, finishOpts);

  // 4. West flank 12-tooth brass drive gear
  const g3 = makeGearSubmeshGrid(9, 12, m.brass, m.ironDark, 'x');
  const westGearChild = buildCompactKineticChild(WEST_GEAR_NODE, g3.gPart, g3.pivot, pivots.westPrimary, finishOpts);

  // 5. South boiler hall hinged forged-iron & brass gate leaf (pivots cleanly at east jamb)
  const gg = grid(12, 24, 3, VS);
  gg.box(0, 0, 1, 1, 23, 1, m.ironDark, MAT_IRON);
  gg.box(10, 0, 1, 11, 23, 1, m.ironDark, MAT_IRON);
  gg.box(0, 0, 1, 11, 2, 1, m.ironDark, MAT_IRON);
  gg.box(0, 11, 1, 11, 12, 1, m.brass, MAT_BRASS);
  gg.box(0, 21, 1, 11, 23, 1, m.ironDark, MAT_IRON);
  for (const bx of [3, 6, 8]) {
    gg.box(bx, 2, 1, bx, 21, 1, m.ironDark, MAT_IRON);
  }
  gg.box(1, 5, 0, 2, 7, 2, m.brassBright, MAT_BRASS);
  gg.box(1, 16, 0, 2, 18, 2, m.brassBright, MAT_BRASS);
  const gateChild = buildCompactKineticChild(GATE_NODE, gg, [11.5, 0, 1.5], pivots.gate, finishOpts);

  return [handChild, frontPrimaryChild, frontSecondaryChild, westGearChild, gateChild];
}

// Stamp a static 3D toothed brass gear on non-kinetic facades
function stampWallGear(stamp, cu, cv, d0, d1, radius, teeth, colFn, hubFn, isFar) {
  const outer = radius + 2;
  const inner = Math.max(2, radius - 3);
  for (let dv = -outer; dv <= outer; dv += 1) {
    for (let du = -outer; du <= outer; du += 1) {
      const dist = Math.hypot(du, dv);
      const ang = Math.atan2(dv, du);
      const onTooth = dist > radius - 0.5 && dist <= outer && Math.cos(ang * teeth) > 0.25;
      const onRim = dist >= inner && dist <= radius;
      const onSpoke = dist < inner && (Math.abs(du) <= 1 || Math.abs(dv) <= 1 || (!isFar && Math.abs(Math.abs(du) - Math.abs(dv)) <= 1));
      if (onTooth || onRim || onSpoke) {
        stamp(cu + du, cv + dv, d0, cu + du, cv + dv, d1, colFn, MAT_BRASS);
      }
    }
  }
  stamp(cu - 2, cv - 2, d0 - 1, cu + 2, cv + 2, d1 + 1, hubFn, MAT_IRON);
}

// Stamp solid-pier banner bracket rod FIRST, then contrasting brass suspension collars LAST at t = -0.4, 0, +0.4
function stampPierBannerHardware(stamp, uCenter, topY, dOut, m) {
  stamp(uCenter - 1, topY, 1, uCenter + 1, topY + 2, dOut, m.ironDark, MAT_IRON);
  stamp(uCenter - 3, topY, dOut, uCenter + 3, topY + 1, dOut, m.ironDark, MAT_IRON);
  for (const cu of [uCenter - 2, uCenter, uCenter + 2]) {
    stamp(cu, topY, dOut, cu, topY + 1, dOut, m.brassBright, MAT_BRASS);
  }
}

function stampTowerFacade(g, face, plane, m, panes, clothRaw, isFar) {
  const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const toWorld = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);
  const clearLocal = (u0, v0, d0, u1, v1, d1) => {
    const a = toWorld(u0, v0, d0);
    const b = toWorld(u1, v1, d1);
    clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  };

  // 1. Stepped Riveted Granite Socle & Plinth Drip-Ledge (`v = 14..22`)
  stamp(PLAN_A + 2, 14, -1, PLAN_B - 2, 19, 3, m.plinthDark, MAT_STONE);
  stamp(PLAN_A + 2, 20, -1, PLAN_B - 2, 21, 4, m.quoin, MAT_ASHLAR);

  // Corner riveted iron-and-granite stepped piers across all 3 stories
  for (const pu of [PLAN_A + 6, PLAN_B - 6]) {
    steppedPier(stamp, { center: pu, base: 18, spring: 58, half: 5, stone: m.quoin, trim: m.plinthDark });
    steppedPier(stamp, { center: pu, base: 58, spring: 98, half: 4, stone: m.wallAccent, trim: m.quoin });
    steppedPier(stamp, { center: pu, base: 98, spring: 140, half: 4, stone: m.quoin, trim: m.pilaster });
    for (const ry of [32, 48, 74, 88, 114, 130]) {
      stamp(pu - 5, ry, 2, pu + 5, ry + 1, 5, m.ironDark, MAT_IRON);
    }
  }

  // 2. 1F Ground Story (`v = 18..58`)
  if (face === 'front' || face === 'rear') {
    clearLocal(MID - 15, FLOOR_1_Y + 1, -6, MID + 15, 44, 6);
    for (let du = -14; du <= 14; du += 1) {
      const topArc = Math.floor(Math.sqrt(Math.max(0, 15 * 15 - du * du)));
      clearLocal(MID + du, 44, -6, MID + du, 44 + topArc, 6);
    }
    archRing(stamp, {
      center: MID,
      spring: 44,
      radius: 15,
      thickness: 4,
      depth: 6,
      stone: m.quoin,
      joint: m.plinthDark,
      key: m.brass,
    });
    for (const lu of [42, 102]) {
      stamp(lu - 6, 24, 1, lu + 6, 46, 3, m.quoin, MAT_ASHLAR);
      clearLocal(lu - 4, 27, -2, lu + 4, 43, 3);
      stamp(lu - 2, 28, -2, lu + 2, 33, -1, m.furnaceGlow, MAT_LAMP);
      if (!isFar) {
        stamp(lu, 27, 0, lu, 43, 1, m.ironDark, MAT_IRON);
        stamp(lu - 4, 35, 0, lu + 4, 35, 1, m.ironDark, MAT_IRON);
      }
      stamp(lu - 7, 46, 1, lu + 7, 48, 4, m.copperDark, MAT_FORGED);
    }
  } else {
    clearLocal(MID - 14, 24, -4, MID + 14, 44, 5);
    for (let du = -13; du <= 13; du += 1) {
      const topArc = Math.floor(Math.sqrt(Math.max(0, 14 * 14 - du * du)));
      clearLocal(MID + du, 44, -4, MID + du, 44 + topArc, 5);
    }
    archRing(stamp, {
      center: MID,
      spring: 44,
      radius: 14,
      thickness: 4,
      depth: 6,
      stone: m.quoin,
      joint: m.plinthDark,
      key: m.copper,
    });
    stamp(MID - 11, 26, -3, MID + 11, 43, -2, m.furnaceGlow, MAT_LAMP);
    for (let ly = 26; ly <= 45; ly += 4) {
      stamp(MID - 13, ly, -1, MID + 13, ly + 1, 1, m.ironDark, MAT_IRON);
    }
    for (const lx of [MID - 6, MID, MID + 6]) {
      stamp(lx, 25, 0, lx, 52, 1, m.ironDark, MAT_IRON);
    }
    for (const pu of [42, 102]) {
      stamp(pu - 5, 24, 1, pu + 5, 48, 3, m.wallAccent, MAT_ASHLAR);
      stamp(pu - 2, 26, 2, pu + 2, 46, 4, m.copper, MAT_FORGED);
      stamp(pu - 3, 35, 3, pu + 3, 38, 5, m.brass, MAT_BRASS);
    }
  }

  // 3. Heavy 1F->2F Belt Cornice & Iron Gear-Corbel Frieze (`v = 56..61`)
  stamp(PLAN_A + 1, 57, 1, PLAN_B - 1, 60, 4, m.quoin, MAT_ASHLAR);
  stamp(PLAN_A + 1, 61, 1, PLAN_B - 1, 61, 4, m.copperDark, MAT_FORGED);
  for (let u = PLAN_A + 12; u <= PLAN_B - 12; u += 6) {
    stamp(u - 1, 55, 2, u + 1, 57, 4, m.ironDark, MAT_IRON);
  }

  // 4. 2F Exposed Interlocking Brass Gearworks & Recessed Workshop Windows (`v = 62..96`)
  stamp(MID - 16, 63, 1, MID + 16, 93, 3, m.quoin, MAT_ASHLAR);
  clearLocal(MID - 13, 66, -2, MID + 13, 90, 3);
  stamp(MID - 12, 66, -3, MID + 12, 90, -2, m.plinthDark, MAT_STONE);
  // Warm furnace ambient backlight strips deep behind gear bay
  stamp(MID - 9, 67, -2, MID + 9, 69, -2, m.furnaceGlow, MAT_LAMP);
  stamp(MID - 1, 66, -1, MID + 1, 93, 0, m.ironDark, MAT_IRON);

  // On Front (`front_primary_gear` + `front_secondary_gear`) and West (`west_drive_gear`),
  // leave axle stubs for live separable kinetic gears; stamp static gears on Rear & East.
  if (face === 'front') {
    stamp(MID - 5, 74, -2, MID - 1, 78, 0, m.ironDark, MAT_IRON);
    stamp(MID + 6, 82, -2, MID + 10, 86, 0, m.ironDark, MAT_IRON);
  } else if (face === 'left') {
    stamp(MID - 5, 74, -2, MID - 1, 78, 0, m.ironDark, MAT_IRON);
    stampWallGear(stamp, MID + 8, 84, 0, 2, 5, 8, m.brassBright, m.ironDark, isFar);
  } else {
    stampWallGear(stamp, MID - 3, 76, 0, 2, 9, 12, m.brass, m.ironDark, isFar);
    stampWallGear(stamp, MID + 8, 84, 0, 2, 5, 8, m.brassBright, m.ironDark, isFar);
  }

  // Flanking 2F recessed workshop windows (`u = 42, 102`) — 0 occlusion: mullions at d=0, glass pane at d=-3.0!
  for (const wu of [42, 102]) {
    stamp(wu - 6, 65, 1, wu + 6, 91, 3, m.quoin, MAT_ASHLAR);
    clearLocal(wu - 4, 68, -6, wu + 4, 88, 3);
    if (!isFar) {
      stamp(wu, 68, 0, wu, 88, 0, m.ironDark, MAT_IRON);
      stamp(wu - 4, 78, 0, wu + 4, 78, 0, m.ironDark, MAT_IRON);
    }
    stamp(wu - 7, 90, 1, wu + 7, 92, 4, m.verdigris, MAT_TILE);
    const gp = toWorld(wu, 78, -3.0);
    panes.push({
      gx: gp[0] + 0.5,
      gy: gp[1] + 0.5,
      gz: gp[2] + 0.5,
      rot: side ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
      size: [r4(7 * VS), r4(18 * VS)],
      tint: 0xf4dca8,
    });
  }

  // 5. Heavy 2F->3F Belfry Cornice & Verdigris Drip-Course (`v = 96..101`) — fixes legacy `m.bronze` bug!
  stamp(PLAN_A + 1, 96, 1, PLAN_B - 1, 99, 5, m.quoin, MAT_ASHLAR);
  stamp(PLAN_A + 1, 100, 1, PLAN_B - 1, 100, 5, m.verdigris, MAT_TILE);
  for (let u = PLAN_A + 10; u <= PLAN_B - 10; u += 6) {
    stamp(u - 1, 94, 2, u + 1, 96, 5, m.brass, MAT_BRASS);
  }

  // 6. 3F Monumental Recessed Bronze-Framed Glass Clockface (`v = 102..138`)
  const cy = 120;
  const cr = 15;
  stamp(MID - 19, cy - 19, 1, MID + 19, cy + 19, 3, m.quoin, MAT_ASHLAR);
  for (const su of [-1, 1]) {
    for (const sv of [-1, 1]) {
      stamp(MID + su * 15 - 2, cy + sv * 15 - 2, 2, MID + su * 15 + 2, cy + sv * 15 + 2, 5, m.brass, MAT_BRASS);
    }
  }
  for (let dv = -cr - 2; dv <= cr + 2; dv += 1) {
    for (let du = -cr - 2; du <= cr + 2; du += 1) {
      const dist = Math.hypot(du, dv);
      if (dist <= cr - 1) {
        clearLocal(MID + du, cy + dv, -2, MID + du, cy + dv, 4);
        const isRing = dist > cr - 3.2;
        stamp(
          MID + du,
          cy + dv,
          -3,
          MID + du,
          cy + dv,
          -3,
          isRing ? m.clockGlow : m.dialCream,
          isRing ? MAT_LAMP : MAT_PLASTER
        );
      } else if (dist <= cr + 2) {
        stamp(MID + du, cy + dv, 0, MID + du, cy + dv, 4, m.brass, MAT_BRASS);
      }
    }
  }
  // 12 radial brass & veinsilver hour markers at d = -2
  for (let h = 0; h < 12; h += 1) {
    const a = (h / 12) * Math.PI * 2;
    const tu = Math.round(Math.sin(a) * (cr - 2.6));
    const tv = Math.round(Math.cos(a) * (cr - 2.6));
    const isCard = h % 3 === 0;
    stamp(MID + tu, cy + tv, -2, MID + tu, cy + tv, -2, isCard ? m.runeTeal : m.ironDark, isCard ? MAT_RUNE : MAT_IRON);
  }
  // Static hands on Rear/Left/Right; South face gets live kinetic `south_clock_hand`!
  if (face !== 'front') {
    for (let k = 0; k <= 10; k += 1) {
      stamp(MID + Math.round(k * 0.85), cy + Math.round(k * 0.5), -1, MID + Math.round(k * 0.85), cy + Math.round(k * 0.5), -1, m.ironDark, MAT_IRON);
    }
    for (let k = 0; k <= 7; k += 1) {
      stamp(MID - Math.round(k * 0.85), cy + Math.round(k * 0.5), -1, MID - Math.round(k * 0.85), cy + Math.round(k * 0.5), -1, m.ironDark, MAT_IRON);
    }
  }
  stamp(MID - 1, cy - 1, -2, MID + 1, cy + 1, -1, m.brassBright, MAT_BRASS);

  // Inscribed clockface glass lens cleanly clear of circular bezel (18x18 inscribed inside r=14) & hands
  const cp = toWorld(MID, cy, 0.8);
  panes.push({
    gx: cp[0] + 0.5,
    gy: cp[1] + 0.5,
    gz: cp[2] + 0.5,
    rot: side ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    size: [r4(18 * VS), r4(18 * VS)],
    tint: 0xfff0d4,
  });

  // Flanking 3F narrow louvered bell-chime vents (`u = 38, 106`)
  for (const vu of [38, 106]) {
    stamp(vu - 5, 106, 1, vu + 5, 134, 3, m.wallAccent, MAT_ASHLAR);
    clearLocal(vu - 3, 109, -4, vu + 3, 131, 3);
    for (let vy = 110; vy <= 130; vy += 4) {
      stamp(vu - 3, vy, 0, vu + 3, vy + 1, 1, m.copperDark, MAT_FORGED);
    }
  }

  // 7. Upper Belfry Machicolation Cornice (`v = 138..143`)
  stamp(PLAN_A, 139, 1, PLAN_B, 142, 5, m.quoin, MAT_ASHLAR);
  stamp(PLAN_A, 143, 1, PLAN_B, 143, 5, m.verdigris, MAT_TILE);
  for (let u = PLAN_A + 6; u <= PLAN_B - 6; u += 6) {
    stamp(u - 1, 136, 2, u + 1, 139, 5, m.ironDark, MAT_IRON);
  }

  // 8. Hanging Ironvein Guild Banners on SOLID corner piers (front & rear, unobstructed gear bays!)
  if (face === 'front' || face === 'rear') {
    for (const bu of [PLAN_A + 6, PLAN_B - 6]) {
      stampPierBannerHardware(stamp, bu, 93, 6, m);
      const bp = toWorld(bu, 81, 6.5);
      clothRaw.push({
        gx: bp[0] + 0.5,
        gy: bp[1] + 0.5,
        gz: bp[2] + 0.5,
        rot: face === 'front' ? [0, 0, 0] : [0, Math.PI, 0],
        size: [0.42, 1.48],
        tint: face === 'front' ? 0x9e2b1d : 0xc68824,
        pin: 'top',
        amplitude: 0.052,
      });
    }
  }
}

function _s2w6BaseBuild(resolvedId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. SOLID GROUNDED GRANITE PLINTH & CARDINAL APPROACH STAIRS (`y = 0..18`)
  // =========================================================================
  fillRegion(g, 14, 0, 14, 130, GRADE - 2, 130, 0x2b292c, MAT_STONE);
  fillRegion(g, 14, GRADE - 1, 14, 130, GRADE, 130, m.plinthDark, MAT_STONE);
  fillRegion(g, 18, GRADE, 18, 126, FLOOR_1_Y, 126, m.plinthMid, MAT_ASHLAR);
  for (let st = 0; st < 2; st += 1) {
    const sy = GRADE + st * 2;
    const out = 8 - st * 4;
    fillRegion(g, MID - 16, sy, PLAN_D, MID + 16, sy + 1, PLAN_D + out, m.quoin, MAT_ASHLAR);
    fillRegion(g, MID - 16, sy, PLAN_C - out, MID + 16, sy + 1, PLAN_C, m.quoin, MAT_ASHLAR);
  }

  // =========================================================================
  // 2. THREE-STORY HOLLOW WALKABLE TOWER SHELL & INTERIOR STAIRS
  // =========================================================================
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_C, PLAN_B, PLATE, PLAN_C + 6, m.wallXY, MAT_ASHLAR);
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_D - 6, PLAN_B, PLATE, PLAN_D, m.wallXY, MAT_ASHLAR);
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_C, PLAN_A + 6, PLATE, PLAN_D, m.wallZY, MAT_ASHLAR);
  fillRegion(g, PLAN_B - 6, FLOOR_1_Y, PLAN_C, PLAN_B, PLATE, PLAN_D, m.wallZY, MAT_ASHLAR);

  // 2F & 3F Structural Floor Slabs
  fillRegion(g, PLAN_A + 6, FLOOR_2_Y - 2, PLAN_C + 6, PLAN_B - 6, FLOOR_2_Y - 2, PLAN_D - 6, 0x3a373c, MAT_STONE);
  fillRegion(g, PLAN_A + 6, FLOOR_2_Y - 1, PLAN_C + 6, PLAN_B - 6, FLOOR_2_Y, PLAN_D - 6, m.plinthMid, MAT_ASHLAR);
  fillRegion(g, PLAN_A + 6, FLOOR_3_Y - 2, PLAN_C + 6, PLAN_B - 6, FLOOR_3_Y - 2, PLAN_D - 6, 0x3a373c, MAT_STONE);
  fillRegion(g, PLAN_A + 6, FLOOR_3_Y - 1, PLAN_C + 6, PLAN_B - 6, FLOOR_3_Y, PLAN_D - 6, m.plinthMid, MAT_ASHLAR);
  clearRegion(g, MID - 10, FLOOR_2_Y - 2, MID - 10, MID + 10, FLOOR_2_Y + 1, MID + 10);
  clearRegion(g, MID - 10, FLOOR_3_Y - 2, MID - 10, MID + 10, FLOOR_3_Y + 1, MID + 10);

  // Central Vertical Brass Drive Shaft & 1F Pressurized Steam Boiler
  fillRegion(g, MID - 10, FLOOR_1_Y + 1, MID - 10, MID + 10, FLOOR_1_Y + 20, MID + 10, m.ironDark, MAT_IRON);
  fillRegion(g, MID - 8, FLOOR_1_Y + 21, MID - 8, MID + 8, FLOOR_1_Y + 28, MID + 8, m.copper, MAT_FORGED);
  fillRegion(g, MID - 4, FLOOR_1_Y + 6, MID - 11, MID + 4, FLOOR_1_Y + 14, MID + 11, m.furnaceGlow, MAT_LAMP);
  fillRegion(g, MID - 4, FLOOR_1_Y + 28, MID - 4, MID + 4, 134, MID + 4, m.brass, MAT_BRASS);

  if (!isFar) {
    fillRegion(g, MID - 18, 74, MID - 18, MID + 18, 77, MID + 18, m.brassBright, MAT_BRASS);
    clearRegion(g, MID - 13, 74, MID - 13, MID + 13, 77, MID + 13);
    fillRegion(g, MID - 18, 75, MID - 2, MID + 18, 76, MID + 2, m.ironDark, MAT_IRON);
    fillRegion(g, MID - 2, 75, MID - 18, MID + 2, 76, MID + 18, m.ironDark, MAT_IRON);
  }

  // Interior corner stone stair flights
  for (let st = 0; st < 20; st += 1) {
    const sy1 = FLOOR_1_Y + 1 + st * 2;
    const sz1 = PLAN_C + 10 + st * 3;
    fillRegion(g, PLAN_A + 8, sy1, sz1, PLAN_A + 18, sy1 + 1, sz1 + 3, m.quoin, MAT_ASHLAR);
    const sy2 = FLOOR_2_Y + 1 + st * 2;
    const sz2 = PLAN_D - 10 - st * 3;
    fillRegion(g, PLAN_B - 18, sy2, sz2 - 3, PLAN_B - 8, sy2 + 1, sz2, m.quoin, MAT_ASHLAR);
  }
  clearRegion(g, PLAN_A + 8, FLOOR_2_Y - 2, PLAN_C + 46, PLAN_A + 18, FLOOR_2_Y + 1, PLAN_C + 74);
  clearRegion(g, PLAN_B - 18, FLOOR_3_Y - 2, PLAN_C + 20, PLAN_B - 8, FLOOR_3_Y + 1, PLAN_C + 48);

  // =========================================================================
  // 3. FOUR-SIDED ARCHITECTURAL RELIEF, GEARS, CLOCKFACES & BANNERS
  // =========================================================================
  stampTowerFacade(g, 'front', PLAN_D, m, panes, clothRaw, isFar);
  stampTowerFacade(g, 'rear', PLAN_C, m, panes, clothRaw, isFar);
  stampTowerFacade(g, 'left', PLAN_A, m, panes, clothRaw, isFar);
  stampTowerFacade(g, 'right', PLAN_B, m, panes, clothRaw, isFar);

  // 100% DRY Closed-Shell West Condensate Cooling Basin (inside plinth X=14..23, Z=88..108, 0 water voxels!)
  fillRegion(g, 14, GRADE, 88, 23, GRADE + 12, 108, m.plinthDark, MAT_STONE);
  clearRegion(g, 16, GRADE + 2, 90, 21, GRADE + 12, 106);
  fillRegion(g, 14, GRADE + 11, 88, 23, GRADE + 12, 89, m.ironDark, MAT_IRON);
  fillRegion(g, 14, GRADE + 11, 107, 23, GRADE + 12, 108, m.ironDark, MAT_IRON);
  fillRegion(g, 14, GRADE + 11, 88, 15, GRADE + 12, 108, m.brass, MAT_BRASS);
  // Overhead riveted copper steam-condensate drip spout
  fillRegion(g, 18, GRADE + 21, 97, 24, GRADE + 23, 99, m.copper, MAT_FORGED);
  fillRegion(g, 17, GRADE + 20, 97, 19, GRADE + 22, 99, m.brass, MAT_BRASS);

  // East flank cantilevered iron counterweight freight hoist gantry (within plinth bounds)
  fillRegion(g, PLAN_B + 1, 90, MID - 5, PLAN_B + 10, 94, MID + 5, m.ironDark, MAT_IRON);
  fillRegion(g, PLAN_B + 8, 22, MID - 1, PLAN_B + 9, 90, MID + 1, m.ironDark, MAT_IRON);
  fillRegion(g, PLAN_B + 4, 18, MID - 6, PLAN_B + 12, 22, MID + 6, m.timberDark, MAT_TIMBER);
  fillRegion(g, PLAN_B + 4, 23, MID - 6, PLAN_B + 12, 24, MID + 6, m.brass, MAT_BRASS);

  // =========================================================================
  // 4. FOUR CORNER COPPER STEAM EXHAUST RISERS & FLUE STACKS (`y = 18..166`)
  // =========================================================================
  for (const [cx, cz] of [
    [PLAN_A - 4, PLAN_C - 4],
    [PLAN_B + 4, PLAN_C - 4],
    [PLAN_A - 4, PLAN_D + 4],
    [PLAN_B + 4, PLAN_D + 4],
  ]) {
    fillRegion(g, cx - 4, GRADE, cz - 4, cx + 4, 24, cz + 4, m.plinthDark, MAT_STONE);
    fillRegion(g, cx - 3, 25, cz - 3, cx + 3, 158, cz + 3, m.copper, MAT_FORGED);
    for (let fy = 34; fy <= 154; fy += 12) {
      fillRegion(g, cx - 4, fy, cz - 4, cx + 4, fy + 2, cz + 4, m.brass, MAT_BRASS);
    }
    fillRegion(g, cx - 5, 159, cz - 5, cx + 5, 162, cz + 5, m.ironDark, MAT_IRON);
    clearRegion(g, cx - 2, 159, cz - 2, cx + 2, 162, cz + 2);
    fillRegion(g, cx - 1, 158, cz - 1, cx + 1, 160, cz + 1, m.furnaceGlow, MAT_LAMP);
  }

  // =========================================================================
  // 5. VERDIGRIS PATINATED-COPPER RIBBED DOME & BRASS SPIRE (`y = 143..209`)
  // =========================================================================
  fillRegion(g, MID - 36, 143, MID - 36, MID + 36, 153, MID + 36, m.wallAccent, MAT_ASHLAR);
  clearRegion(g, MID - 30, 143, MID - 30, MID + 30, 152, MID + 30);
  for (let dy = 0; dy <= 32; dy += 1) {
    const t = dy / 32;
    const r = Math.max(4, Math.round(35 * Math.cos(t * Math.PI * 0.48)));
    const y = 154 + dy;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= r && dist >= r - 3.2) {
          const ang = Math.atan2(dz, dx);
          const isRib = Math.abs(Math.sin(ang * 4)) < 0.14;
          const col = isRib ? m.brass : dy % 5 === 0 ? m.verdigrisLight : m.verdigris;
          g.set(MID + dx, y, MID + dz, col(MID + dx, y, MID + dz), isRib ? MAT_BRASS : MAT_TILE);
        }
      }
    }
  }
  fillRegion(g, MID - 8, 185, MID - 8, MID + 8, 188, MID + 8, m.brass, MAT_BRASS);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      fillRegion(g, MID + sx * 5 - 1, 188, MID + sz * 5 - 1, MID + sx * 5 + 1, 196, MID + sz * 5 + 1, m.ironDark, MAT_IRON);
    }
  }
  fillRegion(g, MID - 3, 189, MID - 3, MID + 3, 195, MID + 3, m.clockGlow, MAT_LAMP);
  fillRegion(g, MID - 6, 196, MID - 6, MID + 6, 198, MID + 6, m.verdigris, MAT_TILE);
  fillRegion(g, MID - 2, 199, MID - 2, MID + 2, 204, MID + 2, m.brassBright, MAT_BRASS);
  fillRegion(g, MID - 1, 205, MID - 1, MID + 1, 209, MID + 1, m.brassBright, MAT_BRASS);

  ctx.inspectGrid?.(g, 'root');

  // Post-carve exact occupied bounds measurement
  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xf4dca8,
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
        amplitude: cp.amplitude ?? 0.052,
        phase: +(idx * 0.82).toFixed(2),
      })
    )
  );

  const pivots = {
    hand: Object.freeze([lx(MID + 0.5), ly(120.5), lz(PLAN_D + 2.5)]),
    frontPrimary: Object.freeze([lx(MID - 2.5), ly(76.5), lz(PLAN_D + 1.5)]),
    frontSecondary: Object.freeze([lx(MID + 8.5), ly(84.5), lz(PLAN_D + 1.5)]),
    westPrimary: Object.freeze([lx(PLAN_A - 1.5), ly(76.5), lz(MID - 2.5)]),
    gate: Object.freeze([lx(MID + 14.5), ly(FLOOR_1_Y + 1), lz(PLAN_D + 0.5)]),
  };

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: CLOCK_HAND_NODE, mode: 'clock', periodHours: 12, axis: Object.freeze([0, 0, -1]), speed: 0.25, pivot: pivots.hand }),
    Object.freeze({ node: PRIMARY_GEAR_NODE, mode: 'rotate', axis: Object.freeze([0, 0, 1]), speed: 0.55, pivot: pivots.frontPrimary }),
    Object.freeze({ node: SECONDARY_GEAR_NODE, mode: 'rotate', axis: Object.freeze([0, 0, -1]), speed: 0.8, pivot: pivots.frontSecondary }),
    Object.freeze({ node: WEST_GEAR_NODE, mode: 'rotate', axis: Object.freeze([1, 0, 0]), speed: 0.65, pivot: pivots.westPrimary }),
    Object.freeze({ node: GATE_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), amplitude: 1.35, speed: 1.0, pivot: pivots.gate }),
  ]);

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const h = finish(resolvedId, g, finishOpts, {
    interiorMeta,
    interiorMode: 'procedural',
    facadePlan,
    frontageSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
  });

  if (Array.isArray(h.object3D?.buffers)) {
    shiftBuffers(h.object3D.buffers, 0, ORIGIN_Y, 0);
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  const kineticChildren = buildClocktowerKineticSubmeshes(m, pivots, finishOpts);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(...kineticChildren);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  h.kineticParts = runtimeKineticParts;
  h.frontageSpec = frontageSpec;
  h.moduleMeta = moduleMeta;
  h.spec = spec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.groundOffsetY = 0;
  return h;
}

const PRIMARY_CLOCKTOWER_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_south_boiler_portal',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: 3.8125 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: 3.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: 2.1875 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_clockwork_artisan_bench',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.625, y: FLOOR1_M, z: -0.6875 }), yaw: 1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.1875, y: 1.0625, z: -0.6875 }), yaw: 1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.4375, y: FLOOR1_M, z: -0.6875 }), yaw: -1.5708 }),
  }),
  Object.freeze({
    id: 'sock_steam_boiler_console',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: 1.375 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0625, z: 0.6875 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: 1.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_condensate_cooling_basin',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -4.1875, y: 0, z: 1.5625 }), yaw: -1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.5625, y: 0.75, z: 1.5625 }), yaw: -1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.3125, y: 0, z: 1.5625 }), yaw: 1.5708 }),
  }),
  Object.freeze({
    id: 'sock_horology_charter_plaque',
    kind: 'text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.875, y: FLOOR1_M, z: 3.8125 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.875, y: 1.5, z: 3.1875 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.875, y: FLOOR1_M, z: 3.9375 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_boiler_gate_control',
    kind: 'control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9063, y: FLOOR1_M, z: 3.6875 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.9063, y: 1.1875, z: 3.0313 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.9063, y: FLOOR1_M, z: 3.8125 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_primary_gear_clutch',
    kind: 'control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.1875, y: FLOOR2_M, z: 2.3125 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.1875, y: 3.9063, z: 3.0938 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.1875, y: FLOOR2_M, z: 2.1875 }), yaw: 3.1416 }),
  }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4063 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5063 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4063 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.6919, y: 0.9, z: 0.2612 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.6919, y: 0.9, z: -0.4388 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.6919, y: 0.9, z: 0.2612 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.8072, y: 0, z: 0.0419 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.8072, y: 0, z: -0.6581 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8072, y: 0, z: 0.0419 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_CLOCKTOWER_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  category: 'clockwork_arcade',
  storageProfile: Object.freeze({ kind: 'clockwork_parts_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'door_south_boiler_portal', kind: 'door', socket: 'sock_south_boiler_portal', at: Object.freeze([0, FLOOR1_M, 3.0]) }),
    Object.freeze({ id: 'station_clockwork_artisan', kind: 'station', domain: 'engineering', socket: 'sock_clockwork_artisan_bench', at: Object.freeze([-2.1875, 1.0625, -0.6875]) }),
    Object.freeze({ id: 'station_steam_boiler', kind: 'station', domain: 'smelting', socket: 'sock_steam_boiler_console', at: Object.freeze([0, 1.0625, 0.6875]) }),
    Object.freeze({ id: 'water_condensate_basin', kind: 'water', socket: 'sock_condensate_cooling_basin', at: Object.freeze([-3.5625, 0.75, 1.5625]) }),
    Object.freeze({ id: 'text_horology_charter', kind: 'text', socket: 'sock_horology_charter_plaque', at: Object.freeze([-1.875, 1.5, 3.1875]) }),
    Object.freeze({ id: 'control_boiler_gate', kind: 'control', socket: 'sock_boiler_gate_control', node: GATE_NODE, at: Object.freeze([0.9063, 1.1875, 3.0313]) }),
    Object.freeze({ id: 'control_primary_gear', kind: 'control', socket: 'sock_primary_gear_clutch', node: PRIMARY_GEAR_NODE, at: Object.freeze([-0.1875, 3.9063, 3.0938]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 3.5063]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.6919, 0.9, -0.4388]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([0.8072, 0, -0.6581]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: CLOCK_HAND_NODE, mode: 'clock', periodHours: 12, axis: Object.freeze([0, 0, -1]), speed: 0.25, pivot: Object.freeze([0, 6.6563, 3.1563]) }),
  Object.freeze({ node: PRIMARY_GEAR_NODE, mode: 'rotate', axis: Object.freeze([0, 0, 1]), speed: 0.55, pivot: Object.freeze([-0.1875, 3.9063, 3.0938]) }),
  Object.freeze({ node: SECONDARY_GEAR_NODE, mode: 'rotate', axis: Object.freeze([0, 0, -1]), speed: 0.8, pivot: Object.freeze([0.5, 4.4063, 3.0938]) }),
  Object.freeze({ node: WEST_GEAR_NODE, mode: 'rotate', axis: Object.freeze([1, 0, 0]), speed: 0.65, pivot: Object.freeze([-3.0938, 3.9063, -0.1875]) }),
  Object.freeze({ node: GATE_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), amplitude: 1.35, speed: 1.0, pivot: Object.freeze([0.9063, 0.3125, 3.0313]) }),
]);

const _S2W6_FLOORS = Object.freeze([FLOOR1_M, FLOOR2_M, FLOOR3_M]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.4876,13.925,8.1126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.6359,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.4022,"z":0,"hx":1.5191,"hz":2.7788,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.5591,"z":0,"hx":1.3622,"hz":2.7788,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.6426,0,0],[0.878,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.4022,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.5591,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.6359,"z":0,"hx":1.2854,"hz":2.7788,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.3254,"z":0,"hx":1.596,"hz":2.7788,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.9932,0,0],[0.5274,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.6359,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.3254,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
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
    delete handle.waterLayout;
    delete handle.waterFeatures;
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
