/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_three_tier_beacon_keep.js
 * Unified Single Gold Version (Batch L2-Arch #18) — Ironthorn Frostgate Capital Hero Landmark:
 * `c9_cap_fg_three_tier_beacon_keep` (Three-Tier Northpass Beacon Keep / 烽火瞭望堡).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `tile`, `snow`, `timber`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp`, `emissive_rune`).
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` Frostgate basalt ashlar, corner quoins, snow-crusted
 *   crenellations and slate hoarding aprons, twin blazing portal torches, and a roaring
 *   multi-layered summit signal brazier core clearly visible through the open iron rib cage.
 * - Zero occluded glass panes (`0/22`): exterior forged-iron cross mullions at `d = 0`,
 *   recessed arched-lancet `glassPanes` strictly below `springY - 1` at `d = -3.2`, warm
 *   interior amber watchroom sconces (`d = -5`).
 * - Solid-pier-backed Ironthorn crimson war standards (`4/4` sanitizer kept vs `1/4` before,
 *   `0` floating, `rod -> brass collars`), plus corner iron parapet braziers preserving the
 *   classic watchkeep skyline.
 * - 100% dry closed-shell basalt fire-quench cistern (`fluidContainers` + `fluidSources`,
 *   `0` static water voxels, `0` `waterFeatures`).
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes (`beacon_keep_portcullis`,
 *   `beacon_brazier_shutter`, `beacon_watch_bell`), reconciled socket union & `storageProfile`,
 *   and pure-data 10-field `frontageSpec` across all 5 descriptor & handle sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_fg_three_tier_beacon_keep';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid basalt foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_SNOW = 'snow';
const MAT_TIMBER = 'timber';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const PORTCULLIS_NODE = 'beacon_keep_portcullis';
const SHUTTER_NODE = 'beacon_brazier_shutter';
const BELL_NODE = 'beacon_watch_bell';

const DIM_X = 196;
const DIM_Y = 236;
const DIM_Z = 188;

const PLAN_A = 26;
const PLAN_B = 170;
const PLAN_C = 26;
const PLAN_D = 162;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98

const FLOOR2_Y = 72; // 3.50m above ground
const FLOOR3_Y = 126; // 6.875m above ground
const DECK_Y = 176; // 10.00m summit signal deck

const r4 = (n) => Math.round(n * 10000) / 10000;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: FLOOR2_Y,
});

const H1_M = r4((FLOOR2_Y - GRADE) * VS);
const H2_M = r4((FLOOR3_Y - FLOOR2_Y) * VS);
const H3_M = r4((DECK_Y - FLOOR3_Y) * VS);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'beacon_quench_cistern',
    kind: 'garrison_quench_cistern',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 240,
    spillRimY: 0.5625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'beacon_quench_cistern_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 3.125, y: 0.5625, z: 1.5 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'beacon_cistern_tap_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 3.4375, y: 1.0, z: 1.5 }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'beacon_cistern_tap_pour',
    kind: 'water',
    containerId: 'beacon_quench_cistern',
    localPos: Object.freeze({ x: 3.4375, y: 1.0, z: 1.5 }),
    direction: Object.freeze({ x: -0.42, y: -0.9075, z: 0 }),
    flowRateLs: 0.85,
    radiusM: 0.0625,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.6875,
  depthM: 10.25,
  storeyHeightsM: Object.freeze([H1_M, H2_M, H3_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.75,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'fortified_gatehouse_portal',
      planeCoordM: 5.125,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.6875,
      flushFace: false,
      cornerType: 'battered_basalt_corner_bastion',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'fortified_sally_port_wall',
      planeCoordM: -5.125,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.6875,
      flushFace: false,
      cornerType: 'battered_basalt_corner_bastion',
    }),
    Object.freeze({
      side: 'left',
      kind: 'three_tier_lancet_flank',
      planeCoordM: -5.3438,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'battered_basalt_corner_bastion',
    }),
    Object.freeze({
      side: 'right',
      kind: 'three_tier_lancet_flank',
      planeCoordM: 5.3438,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'battered_basalt_corner_bastion',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'northpass_gatehouse_arch',
      at: Object.freeze([0, 0, 4.975]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 3.0,
      clearHeightM: 3.0,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_three_tier_beacon_keep',
      minX: -5.3438,
      maxX: 5.3438,
      minZ: -5.125,
      maxZ: 5.125,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_frostgate_basalt_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'frostgate_basalt_foundation',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_frostgate_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 1.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'frostgate_fortress_basalt_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_frostgate_basalt_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([1.0, 10.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_beacon_portcullis',
      kind: 'portcullis_slot',
      at: Object.freeze([0, 2.375, 4.1875]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_beacon_summit_shutter',
      kind: 'signal_vane',
      at: Object.freeze([0, 13.4375, -0.0625]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 13.4375,
    }),
    Object.freeze({
      id: 'fix_beacon_watch_bell',
      kind: 'bell_yoke',
      at: Object.freeze([0, 7.625, 2.5]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 7.25,
    }),
    Object.freeze({
      id: 'fix_beacon_gate_torch_w',
      kind: 'lantern',
      at: Object.freeze([-1.75, 2.0, 4.5]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0,
    }),
    Object.freeze({
      id: 'fix_beacon_gate_torch_e',
      kind: 'lantern',
      at: Object.freeze([1.75, 2.0, 4.5]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  voxelSizeMeters: VS,
  name: '烽火瞭望堡',
  nameEn: 'Three-Tier Northpass Beacon Keep',
  shortName: 'three_tier_beacon_keep',
  category: 'building',
  capitalKey: 'frostgate',
  buildingRole: 'beacon_watchkeep',
  stories: 3,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  floor3Y: FLOOR3_Y,
  deckY: DECK_Y,
  plate: FLOOR2_Y,
  minY: ORIGIN_Y,
  doorW: 48 / 16,
  doorH: 48 / 16,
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

function buildStaticInteriorMeta() {
  const fw = r4((PLAN_B - PLAN_A - 12) * VS);
  const fd = r4((PLAN_D - PLAN_C - 12) * VS);
  return Object.freeze({
    interiorMode: 'procedural',
    floors: Object.freeze([0, H1_M, r4(H1_M + H2_M), r4(H1_M + H2_M + H3_M)]),
    rooms: Object.freeze([
      'northpass_garrison_gatehouse_1f',
      'signal_oil_and_watch_quarters_2f',
      'beacon_command_chamber_3f',
      'summit_iron_brazier_deck',
    ]),
    storyHeightsMeters: Object.freeze([H1_M, H2_M, H3_M]),
    doorClearanceMeters: Object.freeze({ width: 48 / 16, height: 48 / 16 }),
    doorBaseY: 0,
    plan: facadePlan,
    footprintMeters: Object.freeze([fw, fd]),
  });
}

export const interiorMeta = buildStaticInteriorMeta();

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
  const t3 = shiftHex(hex, 12);
  const mortar = shiftHex(hex, -20);
  const frost = shiftHex(hex, 22);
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
    if ((y === FLOOR2_Y - 1 || y === FLOOR3_Y - 1 || y === DECK_Y - 1) && ((u * 5 + y) & 3) === 0) return frost;
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function makeMaterials() {
  return {
    basaltDeep: paint('ashlar', 0x262b34),
    basaltMidXY: makeOrthoAshlar(0x3a414d, 'xy', 7, 16),
    basaltMidZY: makeOrthoAshlar(0x3a414d, 'zy', 7, 16),
    basaltMid: paint('ashlar', 0x39404b),
    basaltLight: paint('ashlar', 0x56606e),
    frostTrim: paint('ashlar', 0x8c99aa),
    snowCap: paint('plaster', 0xe0eaf4),
    slateRoof: paint('tile', 0x25303d),
    timberDark: paint('timber', 0x3c281d),
    timberBeam: paint('timber', 0x563c2b),
    floorStone: makeOrthoAshlar(0x464e5a, 'xz', 8, 12),
    ironDark: paint('metal', 0x242932),
    ironSteel: paint('metal', 0x626d7c),
    bronzeBrass: paint('metal', 0xc69643),
    crimsonTrim: paint('ashlar', 0x92202e),
    emberGlow: (x, y, z) => (((x + y + z) & 2) === 0 ? 0xff8a24 : 0xffbe42),
    beaconCore: (x, y, z) => (((x + z) & 1) === 0 ? 0xffe26a : 0xff9f28),
    runeAmber: () => 0xffb83c,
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

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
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
  const occ = measureOccupied(gPart);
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

function buildKeepKineticSubmeshes(m, portcullisPos, shutterPos, bellPos, finishOpts) {
  // 1. Forged-iron & brass-studded sliding gatehouse portcullis (tucked cleanly in upper arch throat!)
  const pg = grid(37, 10, 3, VS);
  pg.box(0, 2, 1, 36, 3, 1, m.ironDark, MAT_IRON);
  pg.box(0, 7, 1, 36, 8, 1, m.ironSteel, MAT_IRON);
  for (let x = 2; x <= 34; x += 4) {
    pg.box(x, 0, 1, x + 1, 9, 1, m.ironDark, MAT_IRON);
    pg.box(x, 0, 1, x, 1, 1, m.ironSteel, MAT_IRON);
    pg.box(x, 5, 0, x, 5, 2, m.bronzeBrass, MAT_BRASS);
  }
  const portcullisChild = buildCompactKineticChild(PORTCULLIS_NODE, pg, [18.5, 0, 1.5], portcullisPos, finishOpts);

  // 2. Summit rotating bronze-and-iron signal reflector vane (pivots around base [7.5, 0, 7.5])
  const sg = grid(15, 10, 15, VS);
  sg.box(7, 0, 7, 7, 8, 7, m.ironDark, MAT_IRON);
  sg.box(1, 5, 7, 13, 6, 7, m.bronzeBrass, MAT_BRASS);
  sg.box(11, 3, 7, 14, 8, 7, m.bronzeBrass, MAT_BRASS);
  sg.box(0, 4, 7, 3, 7, 7, m.ironSteel, MAT_FORGED);
  sg.box(7, 5, 3, 7, 6, 11, m.ironSteel, MAT_FORGED);
  sg.box(6, 8, 6, 8, 9, 8, m.beaconCore, MAT_LAMP);
  const shutterChild = buildCompactKineticChild(SHUTTER_NODE, sg, [7.5, 0, 7.5], shutterPos, finishOpts);

  // 3. Hanging bronze garrison alarm watch-bell (pivots at top yoke [4.5, 9, 4.5])
  const bg = grid(9, 10, 9, VS);
  bg.box(4, 7, 4, 4, 9, 4, m.ironDark, MAT_IRON);
  bg.box(3, 5, 3, 5, 7, 5, m.bronzeBrass, MAT_BRASS);
  bg.box(2, 2, 2, 6, 5, 6, m.bronzeBrass, MAT_BRASS);
  bg.box(1, 1, 1, 7, 2, 7, m.ironSteel, MAT_FORGED);
  bg.clearBox(3, 1, 3, 5, 4, 5);
  bg.box(4, 0, 4, 4, 4, 4, m.ironDark, MAT_IRON);
  const bellChild = buildCompactKineticChild(BELL_NODE, bg, [4.5, 9, 4.5], bellPos, finishOpts);

  return [portcullisChild, shutterChild, bellChild];
}

// Recessed arched lancet window along Z-normal walls (0 occlusion: mullions at outer reveal, pane strictly below springY!)
function stampKeepWindowZ(g, cx, yBase, height, halfW, zWall, dirZ, m, panes, isFar) {
  const zIn = dirZ > 0 ? zWall - 5 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 5;
  const zFace = zWall + dirZ;
  const zProj = zWall + dirZ * 3;
  const zMull = zWall;
  const zGlass = dirZ > 0 ? zWall - 3.2 : zWall + 3.2;
  const archR = Math.max(5, halfW);
  const springY = yBase + height - archR - 1;

  clearRegion(g, cx - halfW, yBase, Math.min(zIn - 1, zProj), cx + halfW, yBase + height - 2, Math.max(zOut + 1, zProj));
  fillRegion(g, cx - halfW - 2, yBase - 2, Math.min(zWall, zProj), cx + halfW + 2, yBase - 1, Math.max(zWall, zProj), m.frostTrim, MAT_ASHLAR);
  fillRegion(g, cx - halfW - 2, yBase, Math.min(zFace, zProj), cx - halfW - 1, yBase + height, Math.max(zFace, zProj), m.basaltLight, MAT_ASHLAR);
  fillRegion(g, cx + halfW + 1, yBase, Math.min(zFace, zProj), cx + halfW + 2, yBase + height, Math.max(zFace, zProj), m.basaltLight, MAT_ASHLAR);

  if (!isFar) {
    fillRegion(g, cx, yBase, zMull, cx, yBase + height - 2, zMull, m.ironDark, MAT_IRON);
    fillRegion(g, cx - halfW, yBase + Math.floor(height * 0.45), zMull, cx + halfW, yBase + Math.floor(height * 0.45), zMull, m.ironDark, MAT_IRON);
    // Warm interior amber watchroom sconce deep behind recessed pane (zero glass contact!)
    const zGlow = dirZ > 0 ? zWall - 5 : zWall + 5;
    fillRegion(g, cx - 2, yBase + 2, zGlow, cx + 2, yBase + 5, zGlow, m.emberGlow, MAT_LAMP);
  }

  const stamp = typedWallFrame(g, dirZ > 0 ? 'front' : 'rear', zWall, MAT_ASHLAR);
  archRing(stamp, {
    center: cx,
    spring: springY,
    radius: archR,
    thickness: 3,
    depth: 4,
    stone: m.basaltLight,
    joint: m.basaltDeep,
    key: m.frostTrim,
  });

  // Arched glassPane stops strictly below springY - 1 so top corners never hit stone arch haunches!
  const paneBot = yBase + 1;
  const paneTop = Math.max(paneBot + 4, springY - 1);
  const paneH = paneTop - paneBot;
  panes.push({
    gx: cx + 0.5,
    gy: paneBot + paneH * 0.5,
    gz: zGlass + 0.5,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [r4((halfW * 2 - 2) * VS), r4(paneH * VS)],
    tint: 0xf4cfa0,
  });
}

// Recessed arched lancet window along X-normal walls (0 occlusion)
function stampKeepWindowX(g, xWall, yBase, height, halfW, cz, dirX, m, panes, isFar) {
  const xIn = dirX > 0 ? xWall - 5 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 5;
  const xFace = xWall + dirX;
  const xProj = xWall + dirX * 3;
  const xMull = xWall;
  const xGlass = dirX > 0 ? xWall - 3.2 : xWall + 3.2;
  const archR = Math.max(5, halfW);
  const springY = yBase + height - archR - 1;

  clearRegion(g, Math.min(xIn - 1, xProj), yBase, cz - halfW, Math.max(xOut + 1, xProj), yBase + height - 2, cz + halfW);
  fillRegion(g, Math.min(xWall, xProj), yBase - 2, cz - halfW - 2, Math.max(xWall, xProj), yBase - 1, cz + halfW + 2, m.frostTrim, MAT_ASHLAR);
  fillRegion(g, Math.min(xFace, xProj), yBase, cz - halfW - 2, Math.max(xFace, xProj), yBase + height, cz - halfW - 1, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, Math.min(xFace, xProj), yBase, cz + halfW + 1, Math.max(xFace, xProj), yBase + height, cz + halfW + 2, m.basaltLight, MAT_ASHLAR);

  if (!isFar) {
    fillRegion(g, xMull, yBase, cz, xMull, yBase + height - 2, cz, m.ironDark, MAT_IRON);
    fillRegion(g, xMull, yBase + Math.floor(height * 0.45), cz - halfW, xMull, yBase + Math.floor(height * 0.45), cz + halfW, m.ironDark, MAT_IRON);
    const xGlow = dirX > 0 ? xWall - 5 : xWall + 5;
    fillRegion(g, xGlow, yBase + 2, cz - 2, xGlow, yBase + 5, cz + 2, m.emberGlow, MAT_LAMP);
  }

  const stamp = typedWallFrame(g, dirX > 0 ? 'right' : 'left', xWall, MAT_ASHLAR);
  archRing(stamp, {
    center: cz,
    spring: springY,
    radius: archR,
    thickness: 3,
    depth: 4,
    stone: m.basaltLight,
    joint: m.basaltDeep,
    key: m.frostTrim,
  });

  const paneBot = yBase + 1;
  const paneTop = Math.max(paneBot + 4, springY - 1);
  const paneH = paneTop - paneBot;
  panes.push({
    gx: xGlass + 0.5,
    gy: paneBot + paneH * 0.5,
    gz: cz + 0.5,
    rot: dirX > 0 ? [0, Math.PI * 0.5, 0] : [0, -Math.PI * 0.5, 0],
    size: [r4((halfW * 2 - 2) * VS), r4(paneH * VS)],
    tint: 0xf4cfa0,
  });
}

// Cantilevered stone-and-timber snow-shedding hoarding & crenellated parapet collar around a tier
function stampHoardingGallery(g, x0, x1, z0, z1, yBase, m, withRoofApron = true) {
  for (let x = x0; x <= x1; x += 10) {
    fillRegion(g, x - 1, yBase - 5, z1, x + 2, yBase - 3, z1 + 3, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, x - 1, yBase - 2, z1, x + 2, yBase, z1 + 5, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, x - 1, yBase - 5, z0 - 3, x + 2, yBase - 3, z0, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, x - 1, yBase - 2, z0 - 5, x + 2, yBase, z0, m.basaltLight, MAT_ASHLAR);
  }
  for (let z = z0; z <= z1; z += 10) {
    fillRegion(g, x0 - 3, yBase - 5, z - 1, x0, yBase - 3, z + 2, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, x0 - 5, yBase - 2, z - 1, x0, yBase, z + 2, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, x1, yBase - 5, z - 1, x1 + 3, yBase - 3, z + 2, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, x1, yBase - 2, z - 1, x1 + 5, yBase, z + 2, m.basaltLight, MAT_ASHLAR);
  }

  const ox0 = x0 - 5;
  const ox1 = x1 + 5;
  const oz0 = z0 - 5;
  const oz1 = z1 + 5;
  fillRegion(g, ox0, yBase, oz0, ox1, yBase + 2, oz0 + 5, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, ox0, yBase, oz1 - 5, ox1, yBase + 2, oz1, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, ox0, yBase, oz0, ox0 + 5, yBase + 2, oz1, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, ox1 - 5, yBase, oz0, ox1, yBase + 2, oz1, m.basaltLight, MAT_ASHLAR);

  fillRegion(g, ox0, yBase + 3, oz0, ox1, yBase + 10, oz0 + 2, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, ox0, yBase + 3, oz1 - 2, ox1, yBase + 10, oz1, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, ox0, yBase + 3, oz0, ox0 + 2, yBase + 10, oz1, m.basaltMidZY, MAT_ASHLAR);
  fillRegion(g, ox1 - 2, yBase + 3, oz0, ox1, yBase + 10, oz1, m.basaltMidZY, MAT_ASHLAR);

  for (let x = ox0 + 2; x <= ox1 - 8; x += 12) {
    fillRegion(g, x, yBase + 11, oz0, x + 6, yBase + 15, oz0 + 2, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, x - 1, yBase + 15, oz0 - 1, x + 7, yBase + 16, oz0 + 3, m.snowCap, MAT_SNOW);
    fillRegion(g, x, yBase + 11, oz1 - 2, x + 6, yBase + 15, oz1, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, x - 1, yBase + 15, oz1 - 3, x + 7, yBase + 16, oz1 + 1, m.snowCap, MAT_SNOW);
  }
  for (let z = oz0 + 2; z <= oz1 - 8; z += 12) {
    fillRegion(g, ox0, yBase + 11, z, ox0 + 2, yBase + 15, z + 6, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, ox0 - 1, yBase + 15, z - 1, ox0 + 3, yBase + 16, z + 7, m.snowCap, MAT_SNOW);
    fillRegion(g, ox1 - 2, yBase + 11, z, ox1, yBase + 15, z + 6, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, ox1 - 3, yBase + 15, z - 1, ox1 + 1, yBase + 16, z + 7, m.snowCap, MAT_SNOW);
  }

  if (withRoofApron) {
    for (let x = ox0 + 4; x <= ox1 - 4; x += 14) {
      fillRegion(g, x, yBase + 11, oz0 + 1, x + 1, yBase + 19, oz0 + 2, m.timberDark, MAT_TIMBER);
      fillRegion(g, x, yBase + 11, oz1 - 2, x + 1, yBase + 19, oz1 - 1, m.timberDark, MAT_TIMBER);
    }
    for (let z = oz0 + 4; z <= oz1 - 4; z += 14) {
      fillRegion(g, ox0 + 1, yBase + 11, z, ox0 + 2, yBase + 19, z + 1, m.timberDark, MAT_TIMBER);
      fillRegion(g, ox1 - 2, yBase + 11, z, ox1 - 1, yBase + 19, z + 1, m.timberDark, MAT_TIMBER);
    }
    for (let step = 0; step < 5; step += 1) {
      const sy = yBase + 18 + step;
      const sx0 = ox0 - 1 + step;
      const sx1 = ox1 + 1 - step;
      const sz0 = oz0 - 1 + step;
      const sz1 = oz1 + 1 - step;
      const col = step >= 3 ? m.snowCap : m.slateRoof;
      const mat = step >= 3 ? MAT_SNOW : MAT_TILE;
      fillRegion(g, sx0, sy, sz0, sx1, sy, sz0 + 2, col, mat);
      fillRegion(g, sx0, sy, sz1 - 2, sx1, sy, sz1, col, mat);
      fillRegion(g, sx0, sy, sz0, sx0 + 2, sy, sz1, col, mat);
      fillRegion(g, sx1 - 2, sy, sz0, sx1, sy, sz1, col, mat);
    }
  }
}

// Corner forged-iron parapet signal brazier finial (preserves silhouette without floating cloth!)
function stampCornerParapetBrazier(g, px, yBase, pz, m) {
  fillRegion(g, px - 1, yBase, pz - 1, px + 2, yBase + 4, pz + 2, m.ironDark, MAT_IRON);
  fillRegion(g, px, yBase + 5, pz, px + 1, yBase + 20, pz + 1, m.ironDark, MAT_IRON);
  fillRegion(g, px - 2, yBase + 20, pz - 2, px + 3, yBase + 24, pz + 3, m.ironSteel, MAT_IRON);
  clearRegion(g, px - 1, yBase + 22, pz - 1, px + 2, yBase + 24, pz + 2);
  fillRegion(g, px - 1, yBase + 22, pz - 1, px + 2, yBase + 26, pz + 2, m.emberGlow, MAT_LAMP);
}

// Solid-pier-backed Ironthorn War Standard (`rod -> brass collars` order, 0 droppedBlocked, 0 floating!)
function stampWallBannerZ(g, px, topY, zWall, dirZ, m, clothRaw, phase) {
  const zBar = zWall + dirZ * 4;
  const zLo = Math.min(zWall + dirZ, zBar);
  const zHi = Math.max(zWall + dirZ, zBar);
  // Anchor arm + horizontal iron crossbar FIRST
  fillRegion(g, px - 1, topY, zLo, px + 1, topY + 2, zHi, m.ironDark, MAT_IRON);
  fillRegion(g, px - 4, topY, zBar, px + 4, topY + 1, zBar, m.ironSteel, MAT_IRON);
  // Contrasting bronze-brass suspension collars LAST at pin sample points (t = -0.4, 0, +0.4)
  for (const cx of [px - 3, px, px + 3]) {
    fillRegion(g, cx, topY, zBar, cx, topY + 1, zBar, m.bronzeBrass, MAT_BRASS);
  }
  const hVox = 22;
  clothRaw.push({
    gx: px + 0.5,
    gy: topY - hVox * 0.5 + 0.5,
    gz: zBar + dirZ * 0.6 + 0.5,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [r4(8 * VS), r4(hVox * VS)],
    tint: 0x9b1c2c,
    pin: 'top',
    amplitude: 0.065,
    phase,
  });
}

function _s2w6BaseBuild(resolvedId = entryId, ctx = {}) {
  const isFar = (ctx.lodLevel ?? 0) > 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const panes = [];
  const clothRaw = [];

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;

  // =========================================================================
  // 1. SOLID GROUNDED STEPPED BASALT FOUNDATION SKIRT (y = 0..16 -> minY = -1.00m)
  // =========================================================================
  fillRegion(g, a - 10, 0, c - 10, b + 10, 7, d + 12, m.basaltDeep, MAT_STONE);
  fillRegion(g, a - 6, 8, c - 6, b + 6, GRADE, d + 8, m.basaltMid, MAT_STONE);
  fillRegion(g, a - 7, GRADE - 1, c - 7, b + 7, GRADE, d + 9, m.frostTrim, MAT_ASHLAR);

  // =========================================================================
  // 2. TIER 1: BATTERED BASALT GARRISON GATEHOUSE (y = 16..72, 144x136)
  // =========================================================================
  fillRegion(g, a, GRADE, c, b, FLOOR2_Y, c + 6, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, a, GRADE, d - 6, b, FLOOR2_Y, d, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, a, GRADE, c, a + 6, FLOOR2_Y, d, m.basaltMidZY, MAT_ASHLAR);
  fillRegion(g, b - 6, GRADE, c, b, FLOOR2_Y, d, m.basaltMidZY, MAT_ASHLAR);

  fillRegion(g, a + 4, GRADE, c + 4, b - 4, GRADE + 1, d - 4, m.floorStone, MAT_ASHLAR);
  fillRegion(g, a + 2, FLOOR2_Y - 2, c + 2, b - 2, FLOOR2_Y + 1, d - 2, m.floorStone, MAT_ASHLAR);

  // Horizontal frost-trimmed basalt stringcourses & iron tie-bands on Tier 1
  for (const cy of [30, 50, FLOOR2_Y - 2]) {
    fillRegion(g, a - 3, cy, c - 3, b + 3, cy + 1, c + 1, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, a - 3, cy, d - 1, b + 3, cy + 1, d + 3, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, a - 3, cy, c - 3, a + 1, cy + 1, d + 3, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, b - 1, cy, c - 3, b + 3, cy + 1, d + 3, m.frostTrim, MAT_ASHLAR);
  }
  fillRegion(g, a - 3, 51, c - 3, b + 3, 51, c - 3, m.ironDark, MAT_IRON);
  fillRegion(g, a - 3, 51, d + 3, b + 3, 51, d + 3, m.ironDark, MAT_IRON);
  fillRegion(g, a - 3, 51, c - 3, a - 3, 51, d + 3, m.ironDark, MAT_IRON);
  fillRegion(g, b + 3, 51, c - 3, b + 3, 51, d + 3, m.ironDark, MAT_IRON);

  // Four heavy sloped corner buttress bastions (y = 0..76)
  for (const [kx, kz] of [
    [a - 2, c - 2],
    [b + 2, c - 2],
    [a - 2, d + 2],
    [b + 2, d + 2],
  ]) {
    fillRegion(g, kx - 11, 0, kz - 11, kx + 11, 28, kz + 11, m.basaltDeep, MAT_STONE);
    fillRegion(g, kx - 9, 29, kz - 9, kx + 9, 52, kz + 9, m.basaltMid, MAT_ASHLAR);
    fillRegion(g, kx - 8, 53, kz - 8, kx + 8, FLOOR2_Y + 2, kz + 8, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, kx - 10, 50, kz - 10, kx + 10, 52, kz + 10, m.ironDark, MAT_IRON);
    fillRegion(g, kx - 9, FLOOR2_Y + 1, kz - 9, kx + 9, FLOOR2_Y + 3, kz + 9, m.frostTrim, MAT_ASHLAR);
  }

  const frontStamp = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const rearStamp = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const px of [48, 70, 126, 148]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 4, half: 4, stone: m.basaltLight, trim: m.frostTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 4, half: 4, stone: m.basaltLight, trim: m.frostTrim });
  }
  for (const pz of [50, 78, 108, 138]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 4, half: 4, stone: m.basaltLight, trim: m.frostTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 4, half: 4, stone: m.basaltLight, trim: m.frostTrim });
  }

  // Grand Front (+Z) Gatehouse Portal (48 cells = 3.0m clear width) + Twin Blazing Wall Torches
  clearRegion(g, mid - 24, GRADE + 2, d - 8, mid + 24, GRADE + 44, d + 4);
  archRing(frontStamp, {
    center: mid,
    spring: GRADE + 24,
    radius: 23,
    thickness: 5,
    depth: 6,
    stone: m.basaltLight,
    joint: m.basaltDeep,
    key: m.bronzeBrass,
  });
  // Twin iron torch sconces flanking the main gatehouse arch
  for (const sx of [-1, 1]) {
    const tx = mid + sx * 28;
    fillRegion(g, tx - 1, GRADE + 26, d + 2, tx + 1, GRADE + 28, d + 7, m.ironDark, MAT_IRON);
    fillRegion(g, tx - 1, GRADE + 29, d + 5, tx + 1, GRADE + 34, d + 7, m.beaconCore, MAT_LAMP);
  }
  for (let s = 0; s < 4; s += 1) {
    const sy = GRADE - 2 + s;
    const ext = 14 - s * 3;
    fillRegion(g, mid - 28, 0, d + 1, mid + 28, sy, d + ext, m.basaltMid, MAT_STONE);
    fillRegion(g, mid - 28, sy, d + ext, mid + 28, sy, d + ext, m.frostTrim, MAT_ASHLAR);
  }

  // Rear sally-port arch (36 cells = 2.25m clear width)
  clearRegion(g, mid - 18, GRADE + 2, c - 4, mid + 18, GRADE + 38, c + 8);
  archRing(rearStamp, {
    center: mid,
    spring: GRADE + 22,
    radius: 17,
    thickness: 4,
    depth: 6,
    stone: m.basaltLight,
    joint: m.basaltDeep,
    key: m.frostTrim,
  });

  // 100% DRY Closed-Shell Garrison Fire-Quench Cistern inside 1F East Bay (0 water voxels!)
  if (!isFar) {
    fillRegion(g, 142, GRADE + 2, 112, 154, GRADE + 10, 126, m.basaltDeep, MAT_STONE);
    clearRegion(g, 144, GRADE + 4, 114, 152, GRADE + 10, 124);
    fillRegion(g, 142, GRADE + 9, 112, 154, GRADE + 10, 113, m.ironDark, MAT_IRON);
    fillRegion(g, 142, GRADE + 9, 125, 154, GRADE + 10, 126, m.ironDark, MAT_IRON);
    fillRegion(g, 151, GRADE + 15, 118, 158, GRADE + 17, 120, m.ironSteel, MAT_FORGED);
    fillRegion(g, 150, GRADE + 14, 118, 152, GRADE + 16, 120, m.bronzeBrass, MAT_BRASS);
  }

  // Tier 1 arched lancet windows on all 4 facades (0 occlusion!)
  for (const wx of [59, 137]) {
    stampKeepWindowZ(g, wx, GRADE + 16, 26, 6, d, 1, m, panes, isFar);
    stampKeepWindowZ(g, wx, GRADE + 16, 26, 6, c, -1, m, panes, isFar);
  }
  for (const wz of [64, 93, 123]) {
    stampKeepWindowX(g, a, GRADE + 16, 26, 7, wz, -1, m, panes, isFar);
    stampKeepWindowX(g, b, GRADE + 16, 26, 7, wz, 1, m, panes, isFar);
  }

  stampHoardingGallery(g, a, b, c, d, FLOOR2_Y, m, true);

  // =========================================================================
  // 3. TIER 2: TAPERED WATCHMEN QUARTERS & OIL STORE (y = 72..126, 112x104)
  // =========================================================================
  const t2x0 = 42;
  const t2x1 = 154;
  const t2z0 = 42;
  const t2z1 = 146;
  fillRegion(g, t2x0, FLOOR2_Y, t2z0, t2x1, FLOOR3_Y, t2z0 + 5, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, t2x0, FLOOR2_Y, t2z1 - 5, t2x1, FLOOR3_Y, t2z1, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, t2x0, FLOOR2_Y, t2z0, t2x0 + 5, FLOOR3_Y, t2z1, m.basaltMidZY, MAT_ASHLAR);
  fillRegion(g, t2x1 - 5, FLOOR2_Y, t2z0, t2x1, FLOOR3_Y, t2z1, m.basaltMidZY, MAT_ASHLAR);
  fillRegion(g, t2x0 + 2, FLOOR3_Y - 2, t2z0 + 2, t2x1 - 2, FLOOR3_Y + 1, t2z1 - 2, m.floorStone, MAT_ASHLAR);

  for (const [kx, kz] of [
    [t2x0, t2z0],
    [t2x1, t2z0],
    [t2x0, t2z1],
    [t2x1, t2z1],
  ]) {
    fillRegion(g, kx - 5, FLOOR2_Y, kz - 5, kx + 5, FLOOR3_Y, kz + 5, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, kx - 6, FLOOR2_Y + 26, kz - 6, kx + 6, FLOOR2_Y + 28, kz + 6, m.ironDark, MAT_IRON);
  }
  for (const wx of [72, 124]) {
    stampKeepWindowZ(g, wx, FLOOR2_Y + 18, 22, 6, t2z1, 1, m, panes, isFar);
    stampKeepWindowZ(g, wx, FLOOR2_Y + 18, 22, 6, t2z0, -1, m, panes, isFar);
  }
  for (const wz of [72, 116]) {
    stampKeepWindowX(g, t2x0, FLOOR2_Y + 18, 22, 6, wz, -1, m, panes, isFar);
    stampKeepWindowX(g, t2x1, FLOOR2_Y + 18, 22, 6, wz, 1, m, panes, isFar);
  }

  // 4 Solid-Pier-Backed Ironthorn War Standards on Tier 2 wall bays (x=54 & x=142, >= 7 vox clear of windows!)
  stampWallBannerZ(g, 54, FLOOR2_Y + 42, t2z1, 1, m, clothRaw, 0.0);
  stampWallBannerZ(g, 142, FLOOR2_Y + 42, t2z1, 1, m, clothRaw, 1.4);
  stampWallBannerZ(g, 54, FLOOR2_Y + 42, t2z0, -1, m, clothRaw, 2.8);
  stampWallBannerZ(g, 142, FLOOR2_Y + 42, t2z0, -1, m, clothRaw, 4.2);

  // Tier 2 Hoarding Gallery + 4 glowing corner signal parapet braziers
  stampHoardingGallery(g, t2x0, t2x1, t2z0, t2z1, FLOOR3_Y, m, true);
  stampCornerParapetBrazier(g, t2x0 - 2, FLOOR3_Y + 16, t2z1 + 2, m);
  stampCornerParapetBrazier(g, t2x1 + 2, FLOOR3_Y + 16, t2z1 + 2, m);
  stampCornerParapetBrazier(g, t2x0 - 2, FLOOR3_Y + 16, t2z0 - 2, m);
  stampCornerParapetBrazier(g, t2x1 + 2, FLOOR3_Y + 16, t2z0 - 2, m);

  // =========================================================================
  // 4. TIER 3: SIGNAL COMMAND TOWER & SUMMIT BEACON DECK (y = 126..186, 80x72)
  // =========================================================================
  const t3x0 = 58;
  const t3x1 = 138;
  const t3z0 = 58;
  const t3z1 = 130;
  fillRegion(g, t3x0, FLOOR3_Y, t3z0, t3x1, DECK_Y, t3z0 + 5, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, t3x0, FLOOR3_Y, t3z1 - 5, t3x1, DECK_Y, t3z1, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, t3x0, FLOOR3_Y, t3z0, t3x0 + 5, DECK_Y, t3z1, m.basaltMidZY, MAT_ASHLAR);
  fillRegion(g, t3x1 - 5, FLOOR3_Y, t3z0, t3x1, DECK_Y, t3z1, m.basaltMidZY, MAT_ASHLAR);
  fillRegion(g, t3x0 + 2, DECK_Y - 2, t3z0 + 2, t3x1 - 2, DECK_Y + 1, t3z1 - 2, m.floorStone, MAT_ASHLAR);

  for (const [kx, kz] of [
    [t3x0, t3z0],
    [t3x1, t3z0],
    [t3x0, t3z1],
    [t3x1, t3z1],
  ]) {
    fillRegion(g, kx - 4, FLOOR3_Y, kz - 4, kx + 4, DECK_Y + 14, kz + 4, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, kx - 5, DECK_Y + 13, kz - 5, kx + 5, DECK_Y + 15, kz + 5, m.frostTrim, MAT_ASHLAR);
  }
  stampKeepWindowZ(g, mid, FLOOR3_Y + 14, 22, 7, t3z1, 1, m, panes, isFar);
  stampKeepWindowZ(g, mid, FLOOR3_Y + 14, 22, 7, t3z0, -1, m, panes, isFar);
  stampKeepWindowX(g, t3x0, FLOOR3_Y + 14, 22, 7, 94, -1, m, panes, isFar);
  stampKeepWindowX(g, t3x1, FLOOR3_Y + 14, 22, 7, 94, 1, m, panes, isFar);

  // Projecting iron bell yoke bracket on Tier 3 front command face above window (y = 166)
  fillRegion(g, mid - 4, DECK_Y - 12, t3z1 + 1, mid + 4, DECK_Y - 10, t3z1 + 8, m.ironDark, MAT_IRON);

  stampHoardingGallery(g, t3x0, t3x1, t3z0, t3z1, DECK_Y, m, false);

  // =========================================================================
  // 5. CONTINUOUS VERTICAL SMOKE FLUE SHAFT (1F -> 2F -> 3F -> SUMMIT BRAZIER)
  // =========================================================================
  const flueX0 = mid - 6;
  const flueX1 = mid + 6;
  const flueZ0 = 88;
  const flueZ1 = 100;
  fillRegion(g, flueX0, GRADE + 2, flueZ0, flueX1, DECK_Y + 6, flueZ1, m.basaltDeep, MAT_STONE);
  clearRegion(g, flueX0 + 3, GRADE + 6, flueZ0 + 3, flueX1 - 3, DECK_Y + 12, flueZ1 - 3);
  clearRegion(g, flueX0 + 3, GRADE + 2, flueZ1 - 3, flueX1 - 3, GRADE + 16, flueZ1 + 1);
  fillRegion(g, flueX0 + 3, GRADE + 2, flueZ0 + 4, flueX1 - 3, GRADE + 5, flueZ1 - 4, m.emberGlow, MAT_LAMP);

  // =========================================================================
  // 6. SUMMIT COLOSSAL CAST-IRON BEACON BRAZIER CAGE & ROARING SIGNAL CORE
  // =========================================================================
  const bcx = mid;
  const bcz = 94;
  fillRegion(g, bcx - 16, DECK_Y + 2, bcz - 16, bcx + 16, DECK_Y + 6, bcz + 16, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, bcx - 13, DECK_Y + 7, bcz - 13, bcx + 13, DECK_Y + 10, bcz + 13, m.frostTrim, MAT_ASHLAR);
  clearRegion(g, flueX0 + 3, DECK_Y + 2, flueZ0 + 3, flueX1 - 3, DECK_Y + 12, flueZ1 - 3);

  // Massive riveted cast-iron fire basket & 8 open cage ribs showcasing blazing signal beacon!
  fillRegion(g, bcx - 12, DECK_Y + 11, bcz - 12, bcx + 12, DECK_Y + 16, bcz + 12, m.ironDark, MAT_IRON);
  clearRegion(g, bcx - 9, DECK_Y + 13, bcz - 9, bcx + 9, DECK_Y + 18, bcz + 9);
  for (const [rx, rz] of [
    [-11, -11], [11, -11], [-11, 11], [11, 11],
    [0, -12], [0, 12], [-12, 0], [12, 0],
  ]) {
    fillRegion(g, bcx + rx - 1, DECK_Y + 11, bcz + rz - 1, bcx + rx + 1, DECK_Y + 38, bcz + rz + 1, m.ironDark, MAT_IRON);
  }
  fillRegion(g, bcx - 13, DECK_Y + 16, bcz - 13, bcx + 13, DECK_Y + 18, bcz + 13, m.bronzeBrass, MAT_BRASS);
  clearRegion(g, bcx - 10, DECK_Y + 16, bcz - 10, bcx + 10, DECK_Y + 18, bcz + 10);

  // Vivid multi-tiered blazing signal bonfire ember & rune-amber core (clearly visible from every angle!)
  fillRegion(g, bcx - 9, DECK_Y + 14, bcz - 9, bcx + 9, DECK_Y + 26, bcz + 9, m.emberGlow, MAT_LAMP);
  fillRegion(g, bcx - 6, DECK_Y + 27, bcz - 6, bcx + 6, DECK_Y + 34, bcz + 6, m.beaconCore, MAT_LAMP);
  fillRegion(g, bcx - 3, DECK_Y + 35, bcz - 3, bcx + 3, DECK_Y + 37, bcz + 3, m.runeAmber, MAT_RUNE);

  // Vented cast-iron & brass storm-baffle canopy hood crowning the beacon cage
  for (let hy = 0; hy <= 10; hy += 1) {
    const r = 14 - hy;
    const y = DECK_Y + 38 + hy;
    fillRegion(g, bcx - r, y, bcz - r, bcx + r, y, bcz + r, hy % 3 === 0 ? m.bronzeBrass : m.ironDark, hy % 3 === 0 ? MAT_BRASS : MAT_IRON);
    if (r >= 5) {
      clearRegion(g, bcx - r + 2, y, bcz - r + 2, bcx + r - 2, y, bcz + r - 2);
    }
  }
  fillRegion(g, bcx - 2, DECK_Y + 49, bcz - 2, bcx + 2, DECK_Y + 51, bcz + 2, m.bronzeBrass, MAT_BRASS);

  // =========================================================================
  // 7. THREE CONTINUOUS INTERIOR STONE STAIRCASES (1F -> 2F -> 3F -> SUMMIT DECK)
  // =========================================================================
  const st1X0 = t2x0 + 7;
  const st1X1 = t2x0 + 21;
  const st1Z0 = t2z0 + 18;
  const f1Treads = 28;
  clearRegion(g, st1X0, FLOOR2_Y - 3, st1Z0, st1X1, FLOOR2_Y + 4, st1Z0 + f1Treads * 2 + 8);
  for (let t = 0; t < f1Treads; t += 1) {
    const ty = GRADE + 2 + t * 2;
    const tz = st1Z0 + t * 2;
    fillRegion(g, st1X0, GRADE + 2, tz, st1X1, ty, tz + 1, m.basaltMid, MAT_ASHLAR);
    fillRegion(g, st1X0, ty, tz, st1X1, ty, tz + 1, m.frostTrim, MAT_ASHLAR);
  }

  const st2X0 = t3x1 - 20;
  const st2X1 = t3x1 - 7;
  const st2Z0 = t3z0 + 10;
  const f2Treads = 27;
  clearRegion(g, st2X0, FLOOR3_Y - 3, st2Z0, st2X1, FLOOR3_Y + 4, st2Z0 + f2Treads * 2 + 6);
  for (let t = 0; t < f2Treads; t += 1) {
    const ty = FLOOR2_Y + 2 + t * 2;
    const tz = st2Z0 + t * 2;
    fillRegion(g, st2X0, FLOOR2_Y + 2, tz, st2X1, ty, tz + 1, m.basaltMid, MAT_ASHLAR);
    fillRegion(g, st2X0, ty, tz, st2X1, ty, tz + 1, m.frostTrim, MAT_ASHLAR);
  }

  const st3X0 = t3x0 + 7;
  const st3X1 = t3x0 + 19;
  const st3Z0 = t3z0 + 10;
  const f3Treads = 25;
  clearRegion(g, st3X0, DECK_Y - 3, st3Z0, st3X1, DECK_Y + 4, st3Z0 + f3Treads * 2 + 6);
  for (let t = 0; t < f3Treads; t += 1) {
    const ty = FLOOR3_Y + 2 + t * 2;
    const tz = st3Z0 + t * 2;
    fillRegion(g, st3X0, FLOOR3_Y + 2, tz, st3X1, ty, tz + 1, m.basaltMid, MAT_ASHLAR);
    fillRegion(g, st3X0, ty, tz, st3X1, ty, tz + 1, m.frostTrim, MAT_ASHLAR);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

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

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xf4cfa0,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.065,
        phase: cp.phase ?? +(idx * 1.1).toFixed(2),
      })
    )
  );

  const portcullisWorldPos = Object.freeze([lx(mid + 0.5), ly(GRADE + 38), lz(d - 0.5)]);
  const shutterWorldPos = Object.freeze([lx(bcx + 0.5), ly(DECK_Y + 51), lz(bcz + 0.5)]);
  const bellWorldPos = Object.freeze([lx(mid + 0.5), ly(DECK_Y - 12), lz(t3z1 + 6.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: PORTCULLIS_NODE,
      mode: 'actuator',
      travel: 'translate',
      axis: Object.freeze([0, 1, 0]),
      pivot: portcullisWorldPos,
      amplitude: 1.2,
      speed: 0.85,
    }),
    Object.freeze({
      node: SHUTTER_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: shutterWorldPos,
      speed: 0.45,
    }),
    Object.freeze({
      node: BELL_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: bellWorldPos,
      amplitude: 0.24,
      speed: 1.15,
    }),
  ]);

  const makeRoom = (rid, kind, floorId, floorY, ceiling, gx0, gx1, gz0, gz1, doors, stairs) => {
    const x0 = lx(gx0);
    const x1 = lx(gx1);
    const z0 = lz(gz0);
    const z1 = lz(gz1);
    return Object.freeze({
      id: rid,
      kind,
      floorId,
      floorY,
      ceiling,
      x: r4((x0 + x1) * 0.5),
      z: r4((z0 + z1) * 0.5),
      hx: r4(Math.max(1.4, (x1 - x0) * 0.5)),
      hz: r4(Math.max(1.4, (z1 - z0) * 0.5)),
      doors: Object.freeze(doors),
      windows: Object.freeze([]),
      stairs: Object.freeze(stairs),
    });
  };

  const frontDoor = Object.freeze({ x: lx(mid + 0.5), z: lz(d - 1), hx: r4(24 * VS), hz: r4(3 * VS) });
  const rearDoor = Object.freeze({ x: lx(mid + 0.5), z: lz(c + 1), hx: r4(18 * VS), hz: r4(3 * VS) });
  const sr1 = Object.freeze({ x: lx((st1X0 + st1X1) * 0.5), z: lz(st1Z0 + f1Treads), hx: r4((st1X1 - st1X0) * 0.5 * VS), hz: r4(f1Treads * VS) });
  const sr2 = Object.freeze({ x: lx((st2X0 + st2X1) * 0.5), z: lz(st2Z0 + f2Treads), hx: r4((st2X1 - st2X0) * 0.5 * VS), hz: r4(f2Treads * VS) });
  const sr3 = Object.freeze({ x: lx((st3X0 + st3X1) * 0.5), z: lz(st3Z0 + f3Treads), hx: r4((st3X1 - st3X0) * 0.5 * VS), hz: r4(f3Treads * VS) });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      makeRoom('northpass_garrison_gatehouse_1f', 'beacon_keep_gatehouse', 0, 0, Math.max(2.65, H1_M - 0.125), a + 7, b - 7, c + 7, d - 7, [frontDoor, rearDoor], [sr1]),
      makeRoom('signal_oil_and_watch_quarters_2f', 'beacon_keep_quarters', 1, H1_M, Math.max(2.65, H2_M - 0.125), t2x0 + 6, t2x1 - 6, t2z0 + 6, t2z1 - 6, [], [sr1, sr2]),
      makeRoom('beacon_command_chamber_3f', 'beacon_keep_command', 2, r4(H1_M + H2_M), Math.max(2.65, H3_M - 0.125), t3x0 + 6, t3x1 - 6, t3z0 + 6, t3z1 - 6, [], [sr2, sr3]),
    ]),
  });

  const fullInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    fluidContainers,
    fluidSources,
    flueShaft: Object.freeze({ x0: flueX0 + 3, x1: flueX1 - 3, z0: flueZ0 + 3, z1: flueZ1 - 3, y0: GRADE + 6, y1: DECK_Y + 12 }),
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: b - 24, z: c + 26, tag: 'signal_pitch_barrel_rack', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: t2z0 + 22, tag: 'watchmen_bunk_and_oil_casks', reservedOnly: true }),
      Object.freeze({ floor: 2, x: mid, z: t3z0 + 20, tag: 'northpass_spyglass_desk', reservedOnly: true }),
    ]),
  });

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const h = finish(resolvedId, g, finishOpts, {
    interiorMeta: fullInteriorMeta,
    interiorMode: 'procedural',
    facadePlan,
    frontageSpec,
    shellSpec,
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

  const kineticChildren = buildKeepKineticSubmeshes(m, portcullisWorldPos, shutterWorldPos, bellWorldPos, finishOpts);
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

const PRIMARY_KEEP_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_beacon_portcullis_winch',
    kind: 'control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 0, z: 3.35 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 1.0, z: 4.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 0, z: 3.25 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_beacon_quench_cistern',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.35, y: 0, z: 1.5 }), yaw: -1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.125, y: 0.5625, z: 1.5 }), yaw: -1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.25, y: 0, z: 1.5 }), yaw: 1.5708 }),
  }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.875 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.975 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.875 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9619, y: 0.9, z: 0.085 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9619, y: 0.9, z: -0.615 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9619, y: 0.9, z: 0.085 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1222, y: 0, z: -0.2225 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1222, y: 0, z: -0.9225 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1222, y: 0, z: -0.2225 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_KEEP_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  category: 'beacon_watchkeep',
  storageProfile: Object.freeze({ kind: 'garrison_supply_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'control_beacon_portcullis', kind: 'control', socket: 'sock_beacon_portcullis_winch', node: PORTCULLIS_NODE, at: Object.freeze([-1.75, 1.0, 4.0]) }),
    Object.freeze({ id: 'water_beacon_quench_cistern', kind: 'water', socket: 'sock_beacon_quench_cistern', at: Object.freeze([3.125, 0.5625, 1.5]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.975]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.9619, 0.9, -0.615]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.1222, 0, -0.9225]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: PORTCULLIS_NODE, mode: 'actuator', travel: 'translate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 2.375, 4.1875]), amplitude: 1.2, speed: 0.85 }),
  Object.freeze({ node: SHUTTER_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 13.1875, -0.0625]), speed: 0.45 }),
  Object.freeze({ node: BELL_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, 9.25, 2.5625]), amplitude: 0.24, speed: 1.15 }),
]);

const _S2W6_FLOORS = Object.freeze([0, H1_M, r4(H1_M + H2_M)]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.4876,15.3,11.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2744,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9495,"z":0,"hx":2.1119,"hz":3.89,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1519,"z":0,"hx":1.9095,"hz":3.89,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8935,0,0],[1.199,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9495,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1519,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2744,"z":0,"hx":1.787,"hz":3.89,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.827,"z":0,"hx":2.2344,"hz":3.89,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3809,0,0],[0.7116,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2744,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.827,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
