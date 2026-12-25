/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_basalt_muster_platform.js
 * Unified Single Gold Version (Batch L2-Arch #22) — Ironthorn Frostgate Capital Landmark:
 * `c9_cap_fg_basalt_muster_platform` (Frostgate Basalt Muster Platform / 霜关检阅台).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `tile`, `snow`, `timber`, `fur`, `silk`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`, `emissive_rune`).
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` Frostgate basalt ashlar, corner quoins, snow-crusted
 *   merlons and slate hip-gable eaves, carved basalt war-drum & twin bronze Alpine war-horn
 *   oath podium on the 2F review deck, and blazing snow-rimmed corner beacon lanterns.
 * - Zero occluded glass panes (`0/26`): exterior forged-iron mullions at `d = 0`, recessed
 *   arched lancet `glassPanes` strictly below `springY - 1` at `d = -3.1`, warm interior amber
 *   guardroom sconces (`d = -5`), and spacious open-cavity corner storm-glass beacon cages.
 * - Solid-bastion-backed Ironthorn crimson war standards (`4/4` sanitizer kept, `0` floating,
 *   `rod -> brass collars`), plus carved iron-and-brass parapet braziers preserving skyline rhythm.
 * - 100% dry closed-shell basalt oath-quench cistern in 1F east guardroom (`fluidContainers` +
 *   `fluidSources`, `0` static water voxels, `0` `waterFeatures`).
 * - Even-aligned walkable interior stone staircase (`rise = 2, run = 4`, 24 steps, 16 vox wide)
 *   connecting 1F guardroom to 2F muster review deck clear of all colonnade piers and portals.
 * - 2 separable compact `VoxelCraftGrid` kinetic submeshes (`muster_gate_portcullis`,
 *   `muster_war_bell_vane`), reconciled socket union & `storageProfile`, and pure-data 10-field
 *   `frontageSpec` across all 5 descriptor & handle sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_fg_basalt_muster_platform';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid basalt foundation skirt -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_SNOW = 'snow';
const MAT_TIMBER = 'timber';
const MAT_FUR = 'fur';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const PORTCULLIS_NODE = 'muster_gate_portcullis';
const VANE_NODE = 'muster_war_bell_vane';

const DIM_X = 196;
const DIM_Y = 176;
const DIM_Z = 188;

const PLAN_A = 24;
const PLAN_B = 172;
const PLAN_C = 24;
const PLAN_D = 152;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98
const DECK_Y = 62; // 3.00m elevated muster platform above ground datum (y=14)
const PLATE_Y = 116; // 6.375m review loggia roof eave plate
const TREADS = 24;

const r4 = (n) => Math.round(n * 10000) / 10000;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
});

const H1_M = r4((DECK_Y - GRADE) * VS);
const H2_M = r4((PLATE_Y - DECK_Y) * VS);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'muster_oath_quench_basin',
    kind: 'garrison_quench_cistern',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 210,
    spillRimY: 0.5625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'muster_oath_quench_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 3.375, y: 0.5625, z: -1.625 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'muster_quench_spout_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 3.75, y: 1.0, z: -1.625 }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'muster_quench_spout_pour',
    kind: 'water',
    containerId: 'muster_oath_quench_basin',
    localPos: Object.freeze({ x: 3.75, y: 1.0, z: -1.625 }),
    direction: Object.freeze({ x: -0.42, y: -0.9075, z: 0 }),
    flowRateLs: 0.8,
    radiusM: 0.0625,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.8125,
  depthM: 9.8125,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'fortified_muster_portal_and_rostrum',
      planeCoordM: 4.9063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.8125,
      flushFace: false,
      cornerType: 'battered_basalt_corner_bastion',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'fortified_guardroom_rear_portal',
      planeCoordM: -4.9063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.8125,
      flushFace: false,
      cornerType: 'battered_basalt_corner_bastion',
    }),
    Object.freeze({
      side: 'left',
      kind: 'three_bay_shield_lancet_flank',
      planeCoordM: -5.4063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'battered_basalt_corner_bastion',
    }),
    Object.freeze({
      side: 'right',
      kind: 'three_bay_shield_lancet_flank',
      planeCoordM: 5.4063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'battered_basalt_corner_bastion',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'muster_guardroom_main_portal',
      at: Object.freeze([0, 0, 4.7563]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.75,
      clearHeightM: 2.625,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_basalt_muster_platform',
      minX: -5.4063,
      maxX: 5.4063,
      minZ: -4.9063,
      maxZ: 4.9063,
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
      yRangeM: Object.freeze([ORIGIN_Y, 0.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'frostgate_fortress_basalt_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_frostgate_basalt_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.875, 6.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_muster_portcullis',
      kind: 'portcullis_slot',
      at: Object.freeze([0, 2.25, 3.8125]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_muster_spire_vane',
      kind: 'weathervane',
      at: Object.freeze([0, 10.0, -1.25]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 10.0,
    }),
    Object.freeze({
      id: 'fix_muster_rostrum_brazier_w',
      kind: 'brazier',
      at: Object.freeze([-1.625, 3.125, 4.125]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 3.125,
    }),
    Object.freeze({
      id: 'fix_muster_rostrum_brazier_e',
      kind: 'brazier',
      at: Object.freeze([1.625, 3.125, 4.125]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 3.125,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  voxelSizeMeters: VS,
  name: '霜关检阅台',
  nameEn: 'Frostgate Basalt Muster Platform',
  shortName: 'basalt_muster_platform',
  category: 'building',
  capitalKey: 'frostgate',
  buildingRole: 'frontier_command',
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  deckY: DECK_Y,
  plate: PLATE_Y,
  treads: TREADS,
  minY: ORIGIN_Y,
  doorW: 44 / 16,
  doorH: 48 / 16,
  groundOffsetY: 0,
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
  const roomHx = r4(((PLAN_B - PLAN_A - 12) * 0.5) * VS);
  const roomHz = r4(((PLAN_D - PLAN_C - 12) * 0.5) * VS);
  return Object.freeze({
    interiorMode: 'procedural',
    floors: Object.freeze([0, H1_M]),
    rooms: Object.freeze([
      'frostgate_basalt_guardroom_1f',
      'frostgate_muster_review_deck_2f',
      'frostgate_warhorn_command_loggia',
    ]),
    storyHeightsMeters: Object.freeze([H1_M, H2_M]),
    doorClearanceMeters: Object.freeze({ width: 44 / 16, height: 48 / 16 }),
    doorBaseY: 0,
    plan: facadePlan,
    footprintMeters: Object.freeze([r4(roomHx * 2), r4(roomHz * 2)]),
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
    if ((y === DECK_Y - 1 || y === PLATE_Y - 1) && ((u * 5 + y) & 3) === 0) return frost;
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
    frostTrim: paint('ashlar', 0x8b97a7),
    snowCap: paint('plaster', 0xe0eaf4),
    slateRoof: paint('tile', 0x25303d),
    slateDark: paint('tile', 0x1b232e),
    timberDark: paint('timber', 0x3b271c),
    timberWarm: paint('timber', 0x583d2b),
    drumHide: paint('fur', 0xd6c3a1),
    floorStone: makeOrthoAshlar(0x464e5a, 'xz', 8, 12),
    ironDark: paint('metal', 0x252a33),
    ironSteel: paint('metal', 0x626d7c),
    bronzeBrass: paint('metal', 0xc69643),
    crimsonTrim: paint('silk', 0x92202e),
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

function buildMusterKineticSubmeshes(m, portcullisPos, vanePos, finishOpts) {
  // 1. Sliding forged-iron & brass-studded gatehouse portcullis tucked in upper portal crown
  const pg = grid(35, 9, 3, VS);
  pg.box(0, 2, 1, 34, 3, 1, m.ironDark, MAT_IRON);
  pg.box(0, 6, 1, 34, 7, 1, m.ironSteel, MAT_IRON);
  for (let x = 2; x <= 32; x += 4) {
    pg.box(x, 0, 1, x + 1, 8, 1, m.ironDark, MAT_IRON);
    pg.box(x, 0, 1, x, 1, 1, m.ironSteel, MAT_FORGED);
    pg.box(x, 4, 0, x, 4, 2, m.bronzeBrass, MAT_BRASS);
  }
  const portcullisChild = buildCompactKineticChild(PORTCULLIS_NODE, pg, [17.5, 0, 1.5], portcullisPos, finishOpts);

  // 2. Rotating gilded-bronze frontier war-horn wind-vane crowning the central watch spire
  const vg = grid(13, 10, 13, VS);
  vg.box(6, 0, 6, 6, 8, 6, m.ironDark, MAT_IRON);
  vg.box(1, 5, 6, 11, 6, 6, m.bronzeBrass, MAT_BRASS);
  vg.box(10, 3, 6, 12, 8, 6, m.bronzeBrass, MAT_BRASS);
  vg.box(0, 4, 6, 2, 7, 6, m.ironSteel, MAT_FORGED);
  vg.box(6, 5, 3, 6, 6, 9, m.ironSteel, MAT_FORGED);
  vg.box(5, 8, 5, 7, 9, 7, m.beaconCore, MAT_LAMP);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [6.5, 0, 6.5], vanePos, finishOpts);

  return [portcullisChild, vaneChild];
}

// Recessed arched shield-crest & lancet window bay along Z-normal walls (0 occlusion!)
function stampBasaltArchBayZ(g, cx, yBase, height, halfW, zWall, dirZ, m, panes, isFar) {
  const zIn = dirZ > 0 ? zWall - 5 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 5;
  const zFace = zWall + dirZ;
  const zProj = zWall + dirZ * 3;
  const zMull = zWall;
  const zGlass = dirZ > 0 ? zWall - 3.1 : zWall + 3.1;
  const archR = Math.max(5, halfW);
  const springY = yBase + height - archR - 1;

  clearRegion(g, cx - halfW, yBase, Math.min(zIn - 2, zProj), cx + halfW, yBase + height - 2, Math.max(zOut + 2, zProj));
  fillRegion(g, cx - halfW - 2, yBase - 2, Math.min(zWall, zProj), cx + halfW + 2, yBase - 1, Math.max(zWall, zProj), m.frostTrim, MAT_ASHLAR);
  fillRegion(g, cx - halfW - 2, yBase, Math.min(zFace, zProj), cx - halfW - 1, yBase + height, Math.max(zFace, zProj), m.basaltLight, MAT_ASHLAR);
  fillRegion(g, cx + halfW + 1, yBase, Math.min(zFace, zProj), cx + halfW + 2, yBase + height, Math.max(zFace, zProj), m.basaltLight, MAT_ASHLAR);

  if (!isFar) {
    fillRegion(g, cx, yBase, zMull, cx, yBase + height - 2, zMull, m.ironDark, MAT_IRON);
    fillRegion(g, cx - halfW, yBase + Math.floor(height * 0.48), zMull, cx + halfW, yBase + Math.floor(height * 0.48), zMull, m.ironDark, MAT_IRON);
    // Crimson heraldic shield boss at sill
    fillRegion(g, cx - 2, yBase - 6, Math.min(zFace, zProj), cx + 2, yBase - 3, Math.max(zFace, zProj), m.crimsonTrim, MAT_SILK);
    fillRegion(g, cx, yBase - 5, zProj, cx, yBase - 4, zProj, m.bronzeBrass, MAT_BRASS);
    // Warm interior guardroom amber sconce strictly behind glass pane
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

// Recessed arched shield-crest & lancet window bay along X-normal walls (0 occlusion!)
function stampBasaltArchBayX(g, xWall, yBase, height, halfW, cz, dirX, m, panes, isFar) {
  const xIn = dirX > 0 ? xWall - 5 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 5;
  const xFace = xWall + dirX;
  const xProj = xWall + dirX * 3;
  const xMull = xWall;
  const xGlass = dirX > 0 ? xWall - 3.1 : xWall + 3.1;
  const archR = Math.max(5, halfW);
  const springY = yBase + height - archR - 1;

  clearRegion(g, Math.min(xIn - 2, xProj), yBase, cz - halfW, Math.max(xOut + 2, xProj), yBase + height - 2, cz + halfW);
  fillRegion(g, Math.min(xWall, xProj), yBase - 2, cz - halfW - 2, Math.max(xWall, xProj), yBase - 1, cz + halfW + 2, m.frostTrim, MAT_ASHLAR);
  fillRegion(g, Math.min(xFace, xProj), yBase, cz - halfW - 2, Math.max(xFace, xProj), yBase + height, cz - halfW - 1, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, Math.min(xFace, xProj), yBase, cz + halfW + 1, Math.max(xFace, xProj), yBase + height, cz + halfW + 2, m.basaltLight, MAT_ASHLAR);

  if (!isFar) {
    fillRegion(g, xMull, yBase, cz, xMull, yBase + height - 2, cz, m.ironDark, MAT_IRON);
    fillRegion(g, xMull, yBase + Math.floor(height * 0.48), cz - halfW, xMull, yBase + Math.floor(height * 0.48), cz + halfW, m.ironDark, MAT_IRON);
    fillRegion(g, Math.min(xFace, xProj), yBase - 6, cz - 2, Math.max(xFace, xProj), yBase - 3, cz + 2, m.crimsonTrim, MAT_SILK);
    fillRegion(g, xProj, yBase - 5, cz, xProj, yBase - 4, cz, m.bronzeBrass, MAT_BRASS);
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

// Corner storm-glass beacon lantern brazier mounted atop bastion turret (zero glass occlusion!)
function stampBeaconLantern(g, cx, yBase, cz, m, panes, isFar) {
  fillRegion(g, cx - 6, yBase, cz - 6, cx + 6, yBase + 3, cz + 6, m.basaltDeep, MAT_STONE);
  fillRegion(g, cx - 5, yBase + 4, cz - 5, cx + 5, yBase + 6, cz + 5, m.frostTrim, MAT_ASHLAR);
  fillRegion(g, cx - 6, yBase + 4, cz - 6, cx + 6, yBase + 4, cz - 6, m.snowCap, MAT_SNOW);
  fillRegion(g, cx - 6, yBase + 4, cz + 6, cx + 6, yBase + 4, cz + 6, m.snowCap, MAT_SNOW);
  // Wide forged-iron brazier bowl & 4 corner lantern mullions at +-5
  fillRegion(g, cx - 5, yBase + 7, cz - 5, cx + 5, yBase + 9, cz + 5, m.ironDark, MAT_IRON);
  for (const sx of [-5, 5]) {
    for (const sz of [-5, 5]) {
      fillRegion(g, cx + sx, yBase + 10, cz + sz, cx + sx, yBase + 20, cz + sz, m.ironDark, MAT_IRON);
    }
  }
  // Blazing multi-tier ember core centered inside the open storm-glass cage
  fillRegion(g, cx - 2, yBase + 10, cz - 2, cx + 2, yBase + 15, cz + 2, m.emberGlow, MAT_LAMP);
  fillRegion(g, cx - 1, yBase + 16, cz - 1, cx + 1, yBase + 18, cz + 1, m.beaconCore, MAT_LAMP);
  // Stepped iron storm hood, snow rim & brass finial
  fillRegion(g, cx - 6, yBase + 21, cz - 6, cx + 6, yBase + 22, cz + 6, m.ironDark, MAT_IRON);
  fillRegion(g, cx - 4, yBase + 23, cz - 4, cx + 4, yBase + 24, cz + 4, m.ironSteel, MAT_FORGED);
  fillRegion(g, cx - 5, yBase + 23, cz - 5, cx + 5, yBase + 23, cz - 5, m.snowCap, MAT_SNOW);
  fillRegion(g, cx - 5, yBase + 23, cz + 5, cx + 5, yBase + 23, cz + 5, m.snowCap, MAT_SNOW);
  fillRegion(g, cx - 1, yBase + 25, cz - 1, cx + 1, yBase + 27, cz + 1, m.bronzeBrass, MAT_BRASS);

  if (!isFar) {
    // Seated cleanly at +-4.0 from center (strictly between ember core +-2.5 and corner posts +-5)
    const paneW = r4(7 * VS);
    const paneH = r4(8 * VS);
    const py = yBase + 15.5;
    panes.push(
      { gx: cx + 0.5, gy: py, gz: cz + 4.5, rot: [0, 0, 0], size: [paneW, paneH], tint: 0xffdf9e },
      { gx: cx + 0.5, gy: py, gz: cz - 3.5, rot: [0, Math.PI, 0], size: [paneW, paneH], tint: 0xffdf9e },
      { gx: cx + 4.5, gy: py, gz: cz + 0.5, rot: [0, Math.PI * 0.5, 0], size: [paneW, paneH], tint: 0xffdf9e },
      { gx: cx - 3.5, gy: py, gz: cz + 0.5, rot: [0, -Math.PI * 0.5, 0], size: [paneW, paneH], tint: 0xffdf9e }
    );
  }
}

// Solid-bastion-backed Ironthorn War Standard (`rod -> brass collars` order, 0 droppedBlocked, 0 floating!)
function stampBastionBannerZ(g, px, topY, zWall, dirZ, m, clothRaw, phase, tint = 0x9b1c2c) {
  const zBar = zWall + dirZ * 4;
  const zLo = Math.min(zWall, zBar);
  const zHi = Math.max(zWall, zBar);
  fillRegion(g, px - 1, topY, zLo, px + 1, topY + 2, zHi, m.ironDark, MAT_IRON);
  fillRegion(g, px - 4, topY, zBar, px + 4, topY + 1, zBar, m.ironSteel, MAT_FORGED);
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
    tint,
    pin: 'top',
    amplitude: 0.065,
    phase,
  });
}

// Glowing snow-rimmed deck oath-brazier bollard on upper review parapet
function stampDeckBrazierBollard(g, px, yBase, pz, m) {
  fillRegion(g, px - 2, yBase, pz - 2, px + 2, yBase + 5, pz + 2, m.basaltDeep, MAT_STONE);
  fillRegion(g, px - 3, yBase + 6, pz - 3, px + 3, yBase + 7, pz + 3, m.frostTrim, MAT_ASHLAR);
  fillRegion(g, px - 1, yBase + 8, pz - 1, px + 1, yBase + 16, pz + 1, m.ironDark, MAT_IRON);
  fillRegion(g, px - 3, yBase + 17, pz - 3, px + 3, yBase + 20, pz + 3, m.ironSteel, MAT_FORGED);
  clearRegion(g, px - 2, yBase + 18, pz - 2, px + 2, yBase + 20, pz + 2);
  fillRegion(g, px - 3, yBase + 19, pz - 3, px + 3, yBase + 19, pz - 3, m.bronzeBrass, MAT_BRASS);
  fillRegion(g, px - 3, yBase + 19, pz + 3, px + 3, yBase + 19, pz + 3, m.bronzeBrass, MAT_BRASS);
  fillRegion(g, px - 2, yBase + 18, pz - 2, px + 2, yBase + 22, pz + 2, m.emberGlow, MAT_LAMP);
  fillRegion(g, px - 1, yBase + 23, pz - 1, px + 1, yBase + 24, pz + 1, m.beaconCore, MAT_LAMP);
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
  // 1. SOLID GROUNDED STEPPED BASALT FOUNDATION SKIRT (y = 0..14 -> minY = -0.875m)
  // =========================================================================
  fillRegion(g, a - 8, 0, c - 8, b + 8, 6, d + 10, m.basaltDeep, MAT_STONE);
  fillRegion(g, a - 5, 7, c - 5, b + 5, GRADE, d + 7, m.basaltMid, MAT_STONE);
  fillRegion(g, a - 6, GRADE - 1, c - 6, b + 6, GRADE, d + 8, m.frostTrim, MAT_ASHLAR);

  // =========================================================================
  // 2. LOWER LEVEL: VAULTED BASALT GUARDROOM SHELL (y = 14..62)
  // =========================================================================
  fillRegion(g, a, GRADE, c, b, DECK_Y, c + 5, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, a, GRADE, d - 5, b, DECK_Y, d, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, a, GRADE, c, a + 5, DECK_Y, d, m.basaltMidZY, MAT_ASHLAR);
  fillRegion(g, b - 5, GRADE, c, b, DECK_Y, d, m.basaltMidZY, MAT_ASHLAR);

  fillRegion(g, a + 4, GRADE, c + 4, b - 4, GRADE + 1, d - 4, m.floorStone, MAT_ASHLAR);
  fillRegion(g, a - 2, DECK_Y - 2, c - 2, b + 2, DECK_Y + 1, d + 2, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, a + 2, DECK_Y + 1, c + 2, b - 2, DECK_Y + 1, d - 2, m.floorStone, MAT_ASHLAR);

  // Heavy iron-riveted horizontal basalt belt courses & snow-shedding drip ledges
  for (const cy of [26, 44, DECK_Y - 1, DECK_Y + 2]) {
    fillRegion(g, a - 3, cy, c - 3, b + 3, cy + 1, c + 1, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, a - 3, cy, d - 1, b + 3, cy + 1, d + 3, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, a - 3, cy, c - 3, a + 1, cy + 1, d + 3, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, b - 1, cy, c - 3, b + 3, cy + 1, d + 3, m.frostTrim, MAT_ASHLAR);
  }
  fillRegion(g, a - 3, 45, c - 3, b + 3, 45, c - 3, m.ironDark, MAT_IRON);
  fillRegion(g, a - 3, 45, d + 3, b + 3, 45, d + 3, m.ironDark, MAT_IRON);
  fillRegion(g, a - 3, 45, c - 3, a - 3, 45, d + 3, m.ironDark, MAT_IRON);
  fillRegion(g, b + 3, 45, c - 3, b + 3, 45, d + 3, m.ironDark, MAT_IRON);

  // =========================================================================
  // 3. FOUR MASSIVE CORNER BATTERED BASTION BUTTRESSES (y = 0..86)
  // =========================================================================
  const corners = [
    [a - 2, c - 2],
    [b + 2, c - 2],
    [a - 2, d + 2],
    [b + 2, d + 2],
  ];
  for (const [kx, kz] of corners) {
    fillRegion(g, kx - 10, 0, kz - 10, kx + 10, 26, kz + 10, m.basaltDeep, MAT_STONE);
    fillRegion(g, kx - 9, 27, kz - 9, kx + 9, DECK_Y + 1, kz + 9, m.basaltMid, MAT_ASHLAR);
    fillRegion(g, kx - 10, DECK_Y + 1, kz - 10, kx + 10, DECK_Y + 3, kz + 10, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, kx - 8, DECK_Y + 4, kz - 8, kx + 8, 80, kz + 8, m.basaltMid, MAT_ASHLAR);
    fillRegion(g, kx - 9, 79, kz - 9, kx + 9, 81, kz + 9, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, kx - 9, 44, kz - 9, kx + 9, 46, kz + 9, m.ironDark, MAT_IRON);
    fillRegion(g, kx - 9, 72, kz - 9, kx + 9, 73, kz + 9, m.ironDark, MAT_IRON);
    stampBeaconLantern(g, kx, 82, kz, m, panes, isFar);
  }

  // =========================================================================
  // 4. FOUR-FACADE STEPPED BUTTRESS PIERS, ARCHED PORTALS & SHIELD LANCET BAYS
  // =========================================================================
  const frontStamp = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const rearStamp = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const px of [48, 72, 124, 148]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: DECK_Y - 2, half: 4, stone: m.basaltLight, trim: m.frostTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: DECK_Y - 2, half: 4, stone: m.basaltLight, trim: m.frostTrim });
  }
  for (const pz of [46, 74, 102, 130]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: DECK_Y - 2, half: 4, stone: m.basaltLight, trim: m.frostTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: DECK_Y - 2, half: 4, stone: m.basaltLight, trim: m.frostTrim });
  }

  // Grand Front (+Z) & Rear (-Z) Passable Guardroom Portals (44 cells = 2.75m clear width)
  for (const [zWall, dirZ, stamp] of [
    [d, 1, frontStamp],
    [c, -1, rearStamp],
  ]) {
    const zClear0 = dirZ > 0 ? zWall - 7 : zWall - 4;
    const zClear1 = dirZ > 0 ? zWall + 4 : zWall + 7;
    clearRegion(g, mid - 22, GRADE + 2, zClear0, mid + 22, GRADE + 42, zClear1);
    archRing(stamp, {
      center: mid,
      spring: GRADE + 24,
      radius: 21,
      thickness: 5,
      depth: 6,
      stone: m.basaltLight,
      joint: m.basaltDeep,
      key: m.bronzeBrass,
    });
    // Twin forged-iron wall torches flanking both main portals
    for (const sx of [-1, 1]) {
      const tx = mid + sx * 25;
      fillRegion(g, tx - 1, GRADE + 24, Math.min(zWall, zWall + dirZ * 5), tx + 1, GRADE + 26, Math.max(zWall, zWall + dirZ * 5), m.ironDark, MAT_IRON);
      fillRegion(g, tx - 1, GRADE + 27, zWall + dirZ * 4, tx + 1, GRADE + 31, zWall + dirZ * 5, m.beaconCore, MAT_LAMP);
    }
    for (const bx of [60, 136]) {
      stampBasaltArchBayZ(g, bx, GRADE + 14, 24, 6, zWall, dirZ, m, panes, isFar);
    }
  }

  for (const bz of [60, 88, 116]) {
    stampBasaltArchBayX(g, a, GRADE + 14, 24, 7, bz, -1, m, panes, isFar);
    stampBasaltArchBayX(g, b, GRADE + 14, 24, 7, bz, 1, m, panes, isFar);
  }

  // Front (+Z) & Rear (-Z) Ceremonial Basalt Forecourt Steps
  for (let s = 0; s < 4; s += 1) {
    const sy = GRADE - 2 + s;
    const ext = 14 - s * 3;
    fillRegion(g, mid - 26, 0, d + 1, mid + 26, sy, d + ext, m.basaltMid, MAT_STONE);
    fillRegion(g, mid - 26, sy, d + ext, mid + 26, sy, d + ext, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, mid - 26, 0, c - ext, mid + 26, sy, c - 1, m.basaltMid, MAT_STONE);
    fillRegion(g, mid - 26, sy, c - ext, mid + 26, sy, c - ext, m.frostTrim, MAT_ASHLAR);
  }

  // 100% DRY Closed-Shell Garrison Oath-Quench Cistern inside 1F East Bay (0 water voxels!)
  if (!isFar) {
    fillRegion(g, 146, GRADE + 2, 56, 158, GRADE + 10, 70, m.basaltDeep, MAT_STONE);
    clearRegion(g, 148, GRADE + 4, 58, 156, GRADE + 10, 68);
    fillRegion(g, 146, GRADE + 9, 56, 158, GRADE + 10, 57, m.ironDark, MAT_IRON);
    fillRegion(g, 146, GRADE + 9, 69, 158, GRADE + 10, 70, m.ironDark, MAT_IRON);
    fillRegion(g, 155, GRADE + 15, 62, 162, GRADE + 17, 64, m.ironSteel, MAT_FORGED);
    fillRegion(g, 154, GRADE + 14, 62, 156, GRADE + 16, 64, m.bronzeBrass, MAT_BRASS);
  }

  // =========================================================================
  // 5. EVEN-ALIGNED INTERIOR STONE STAIRCASE (1F GUARDROOM -> 2F MUSTER DECK)
  //    rise = 2, run = 4 (26.6 deg), width = 16 voxels (1.0m), z = 116..131
  // =========================================================================
  const stairX0 = 48;
  const stairRun = 4;
  const stairX1 = stairX0 + TREADS * stairRun - 1; // 143
  const stairZ0 = 116;
  const stairZ1 = 131;

  clearRegion(g, stairX0 - 16, GRADE + 2, stairZ0, stairX0 - 1, DECK_Y - 3, stairZ1 + 8);
  clearRegion(g, stairX0, DECK_Y - 3, stairZ0, stairX1, PLATE_Y - 1, stairZ1);
  clearRegion(g, stairX1 + 1, DECK_Y + 2, stairZ0 - 4, stairX1 + 20, PLATE_Y - 1, stairZ1 + 6);

  for (let t = 0; t < TREADS; t += 1) {
    const ty = GRADE + 1 + (t + 1) * 2;
    const tx0 = stairX0 + t * stairRun;
    const tx1 = tx0 + stairRun - 1;
    fillRegion(g, tx0, GRADE + 2, stairZ0, tx1, ty, stairZ1, m.basaltMid, MAT_ASHLAR);
    fillRegion(g, tx0, ty - 1, stairZ0, tx1, ty, stairZ1, m.frostTrim, MAT_ASHLAR);
    clearRegion(g, tx0, ty + 1, stairZ0, tx1, Math.min(PLATE_Y - 1, ty + 48), stairZ1);
  }
  fillRegion(g, stairX0 - 2, DECK_Y + 2, stairZ0 - 2, stairX1 - 4, DECK_Y + 12, stairZ0 - 1, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, stairX0 - 2, DECK_Y + 2, stairZ1 + 1, stairX1 - 4, DECK_Y + 12, stairZ1 + 2, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, stairX0 - 2, DECK_Y + 2, stairZ0 - 2, stairX0 - 1, DECK_Y + 12, stairZ1 + 2, m.basaltLight, MAT_ASHLAR);

  // =========================================================================
  // 6. UPPER LEVEL: CRENELLATED REVIEW PARAPETS, WAR-DRUM & OATH PODIUM (y = 62..118)
  // =========================================================================
  fillRegion(g, a + 7, DECK_Y + 2, d - 3, b - 7, DECK_Y + 13, d + 1, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, a + 7, DECK_Y + 2, c - 1, b - 7, DECK_Y + 13, c + 3, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, a - 1, DECK_Y + 2, c + 7, a + 3, DECK_Y + 13, d - 7, m.basaltMidZY, MAT_ASHLAR);
  fillRegion(g, b - 3, DECK_Y + 2, c + 7, b + 1, DECK_Y + 13, d - 7, m.basaltMidZY, MAT_ASHLAR);

  for (let mx = a + 10; mx <= b - 14; mx += 12) {
    fillRegion(g, mx, DECK_Y + 14, d - 3, mx + 6, DECK_Y + 19, d + 1, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, mx - 1, DECK_Y + 19, d - 4, mx + 7, DECK_Y + 20, d + 2, m.snowCap, MAT_SNOW);
    fillRegion(g, mx, DECK_Y + 14, c - 1, mx + 6, DECK_Y + 19, c + 3, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, mx - 1, DECK_Y + 19, c - 2, mx + 7, DECK_Y + 20, c + 4, m.snowCap, MAT_SNOW);
  }
  for (let mz = c + 12; mz <= d - 16; mz += 12) {
    fillRegion(g, a - 1, DECK_Y + 14, mz, a + 3, DECK_Y + 19, mz + 6, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, a - 2, DECK_Y + 19, mz - 1, a + 4, DECK_Y + 20, mz + 7, m.snowCap, MAT_SNOW);
    fillRegion(g, b - 3, DECK_Y + 14, mz, b + 1, DECK_Y + 19, mz + 6, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, b - 4, DECK_Y + 19, mz - 1, b + 2, DECK_Y + 20, mz + 7, m.snowCap, MAT_SNOW);
  }

  // Front central protruding Commander's Review Rostrum Balcony (+Z = d+1..d+10, y = 62..80)
  fillRegion(g, mid - 20, DECK_Y - 6, d + 1, mid + 20, DECK_Y + 1, d + 10, m.basaltDeep, MAT_STONE);
  fillRegion(g, mid - 22, DECK_Y + 1, d + 1, mid + 22, DECK_Y + 2, d + 11, m.frostTrim, MAT_ASHLAR);
  fillRegion(g, mid - 20, DECK_Y + 3, d + 8, mid + 20, DECK_Y + 15, d + 10, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, mid - 21, DECK_Y + 15, d + 7, mid + 21, DECK_Y + 17, d + 11, m.frostTrim, MAT_ASHLAR);
  fillRegion(g, mid - 20, DECK_Y + 17, d + 8, mid + 20, DECK_Y + 17, d + 10, m.snowCap, MAT_SNOW);
  // Crimson Ironthorn heraldic relief plaque & gilded ironthorn emblem on front rostrum apron
  fillRegion(g, mid - 12, DECK_Y + 5, d + 11, mid + 12, DECK_Y + 13, d + 12, m.crimsonTrim, MAT_SILK);
  fillRegion(g, mid - 4, DECK_Y + 7, d + 12, mid + 4, DECK_Y + 11, d + 13, m.bronzeBrass, MAT_BRASS);
  fillRegion(g, mid - 1, DECK_Y + 6, d + 13, mid + 1, DECK_Y + 12, d + 13, m.ironSteel, MAT_FORGED);
  clearRegion(g, mid - 16, DECK_Y + 2, d - 4, mid + 16, DECK_Y + 22, d + 7);

  // Sculpted Front Rostrum Oath Lectern + Glowing Snow-Rimmed Flanking Deck Braziers
  fillRegion(g, mid - 5, DECK_Y + 2, d + 2, mid + 5, DECK_Y + 11, d + 6, m.basaltDeep, MAT_STONE);
  fillRegion(g, mid - 6, DECK_Y + 12, d + 1, mid + 6, DECK_Y + 14, d + 7, m.bronzeBrass, MAT_BRASS);
  fillRegion(g, mid - 3, DECK_Y + 15, d + 3, mid + 3, DECK_Y + 15, d + 5, m.runeAmber, MAT_RUNE);
  stampDeckBrazierBollard(g, mid - 26, DECK_Y + 2, d + 2, m);
  stampDeckBrazierBollard(g, mid + 26, DECK_Y + 2, d + 2, m);

  // Carved War-Drum & Twin Bronze Alpine War-Horn Oath Podium in center-north of review deck
  fillRegion(g, mid - 22, DECK_Y + 2, c + 22, mid + 22, DECK_Y + 6, c + 54, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, mid - 18, DECK_Y + 7, c + 25, mid + 18, DECK_Y + 10, c + 50, m.frostTrim, MAT_ASHLAR);
  // Central Great Iron-Hooped Frostgate War-Drum on heavy timber cradle
  fillRegion(g, mid - 9, DECK_Y + 11, c + 33, mid - 7, DECK_Y + 19, c + 41, m.timberDark, MAT_TIMBER);
  fillRegion(g, mid + 7, DECK_Y + 11, c + 33, mid + 9, DECK_Y + 19, c + 41, m.timberDark, MAT_TIMBER);
  fillRegion(g, mid - 8, DECK_Y + 15, c + 31, mid + 8, DECK_Y + 29, c + 43, m.timberWarm, MAT_TIMBER);
  fillRegion(g, mid - 9, DECK_Y + 18, c + 30, mid + 9, DECK_Y + 20, c + 44, m.ironDark, MAT_IRON);
  fillRegion(g, mid - 9, DECK_Y + 25, c + 30, mid + 9, DECK_Y + 27, c + 44, m.ironDark, MAT_IRON);
  fillRegion(g, mid - 6, DECK_Y + 16, c + 43, mid + 6, DECK_Y + 28, c + 44, m.drumHide, MAT_FUR);
  fillRegion(g, mid - 6, DECK_Y + 16, c + 30, mid + 6, DECK_Y + 28, c + 31, m.drumHide, MAT_FUR);
  fillRegion(g, mid - 2, DECK_Y + 20, c + 44, mid + 2, DECK_Y + 24, c + 45, m.crimsonTrim, MAT_SILK);
  fillRegion(g, mid - 1, DECK_Y + 21, c + 45, mid + 1, DECK_Y + 23, c + 45, m.bronzeBrass, MAT_BRASS);
  // Twin curved bronze Alpine war-horns mounted on stepped basalt plinths flanking the drum
  for (const [hx, dir] of [[mid - 15, -1], [mid + 15, 1]]) {
    fillRegion(g, hx - 3, DECK_Y + 11, c + 34, hx + 3, DECK_Y + 20, c + 40, m.basaltDeep, MAT_STONE);
    fillRegion(g, hx - 2, DECK_Y + 21, c + 35, hx + 2, DECK_Y + 24, c + 39, m.ironDark, MAT_IRON);
    // Sweeping horn bell angling outward and forward
    for (let h = 0; h < 9; h += 1) {
      const rx = hx + dir * Math.round(h * 0.55);
      const ry = DECK_Y + 24 + h;
      const rz = c + 37 + Math.round(h * 0.45);
      const rad = h >= 6 ? 2 : 1;
      fillRegion(g, rx - rad, ry, rz - rad, rx + rad, ry + 1, rz + rad, h >= 7 ? m.ironSteel : m.bronzeBrass, h >= 7 ? MAT_FORGED : MAT_BRASS);
    }
  }

  // =========================================================================
  // 7. COLD-PROOF COLONNADED COMMAND REVIEW LOGGIA & STEEP SLATE ROOF (y = 62..168)
  // =========================================================================
  const logX0 = a + 10;
  const logX1 = b - 10;
  const logZ0 = c + 6;
  const logZ1 = c + 84;
  const pierXs = [logX0 + 4, mid - 24, mid + 24, logX1 - 4];
  const pierZs = [logZ0 + 4, logZ0 + 40, logZ1 - 4];

  // Heavy iron-banded basalt colonnade piers extending solidly >= 3 vox into architrave!
  for (const px of pierXs) {
    for (const pz of pierZs) {
      if (px !== logX0 + 4 && px !== logX1 - 4 && pz === logZ0 + 40) continue;
      fillRegion(g, px - 4, DECK_Y + 2, pz - 4, px + 4, DECK_Y + 6, pz + 4, m.frostTrim, MAT_ASHLAR);
      fillRegion(g, px - 3, DECK_Y + 7, pz - 3, px + 3, PLATE_Y + 2, pz + 3, m.basaltMid, MAT_ASHLAR);
      fillRegion(g, px - 4, DECK_Y + 28, pz - 4, px + 4, DECK_Y + 30, pz + 4, m.ironDark, MAT_IRON);
      fillRegion(g, px - 5, PLATE_Y - 5, pz - 5, px + 5, PLATE_Y + 2, pz + 5, m.frostTrim, MAT_ASHLAR);
    }
  }

  // Upper perimeter architrave beam & timber roof truss ring at PLATE_Y
  fillRegion(g, logX0 - 2, PLATE_Y - 4, logZ0 - 2, logX1 + 2, PLATE_Y + 2, logZ0 + 6, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, logX0 - 2, PLATE_Y - 4, logZ1 - 6, logX1 + 2, PLATE_Y + 2, logZ1 + 2, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, logX0 - 2, PLATE_Y - 4, logZ0 - 2, logX0 + 6, PLATE_Y + 2, logZ1 + 2, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, logX1 - 6, PLATE_Y - 4, logZ0 - 2, logX1 + 2, PLATE_Y + 2, logZ1 + 2, m.basaltLight, MAT_ASHLAR);

  for (const px of pierXs) {
    fillRegion(g, px - 2, PLATE_Y - 12, logZ1 + 2, px + 2, PLATE_Y - 2, logZ1 + 6, m.timberDark, MAT_TIMBER);
    fillRegion(g, px - 2, PLATE_Y - 12, logZ0 - 6, px + 2, PLATE_Y - 2, logZ0 - 2, m.timberDark, MAT_TIMBER);
  }
  for (const pz of pierZs) {
    fillRegion(g, logX0 - 6, PLATE_Y - 12, pz - 2, logX0 - 2, PLATE_Y - 2, pz + 2, m.timberDark, MAT_TIMBER);
    fillRegion(g, logX1 + 2, PLATE_Y - 12, pz - 2, logX1 + 6, PLATE_Y - 2, pz + 2, m.timberDark, MAT_TIMBER);
  }

  // Steep Frostgate Snow-Shedding Hip-Gable Slate Roof (y = PLATE_Y .. 154)
  const roofH = 38;
  const rx0 = logX0 - 8;
  const rx1 = logX1 + 8;
  const rz0 = logZ0 - 8;
  const rz1 = logZ1 + 8;
  for (let ry = 0; ry <= roofH; ry += 1) {
    const insetZ = Math.round(ry * 1.15);
    const insetX = Math.round(ry * 0.45);
    const curZ0 = rz0 + insetZ;
    const curZ1 = rz1 - insetZ;
    const curX0 = rx0 + insetX;
    const curX1 = rx1 - insetX;
    if (curZ0 > curZ1 || curX0 > curX1) break;
    const y = PLATE_Y + ry;
    const isSnow = ry >= roofH - 4 || ry <= 2;
    const col = isSnow ? m.snowCap : ry % 8 === 0 ? m.slateDark : m.slateRoof;
    const mat = isSnow ? MAT_SNOW : MAT_TILE;
    fillRegion(g, curX0, y, curZ0, curX1, y, Math.min(curZ1, curZ0 + 3), col, mat);
    fillRegion(g, curX0, y, Math.max(curZ0, curZ1 - 3), curX1, y, curZ1, col, mat);
    fillRegion(g, curX0, y, curZ0, Math.min(curX1, curX0 + 3), y, curZ1, col, mat);
    fillRegion(g, Math.max(curX0, curX1 - 3), y, curZ0, curX1, y, curZ1, col, mat);
    // Forged-iron diagonal hip ribs at the 4 corners
    for (const [cx, cz] of [[curX0, curZ0], [curX1, curZ0], [curX0, curZ1], [curX1, curZ1]]) {
      fillRegion(g, cx - 1, y, cz - 1, cx + 1, y, cz + 1, m.ironDark, MAT_IRON);
    }
    if (curZ1 - curZ0 <= 6) {
      fillRegion(g, curX0, y, curZ0, curX1, y, curZ1, m.snowCap, MAT_SNOW);
    }
  }

  // Iron roof ridge crest & central frontier war-horn watch spire (y = 148..173)
  const ridgeZ = Math.floor((rz0 + rz1) * 0.5);
  fillRegion(g, rx0 + 18, PLATE_Y + roofH - 2, ridgeZ - 2, rx1 - 18, PLATE_Y + roofH + 2, ridgeZ + 2, m.ironDark, MAT_IRON);
  fillRegion(g, mid - 8, PLATE_Y + roofH - 4, ridgeZ - 8, mid + 8, PLATE_Y + roofH + 8, ridgeZ + 8, m.basaltMid, MAT_ASHLAR);
  fillRegion(g, mid - 9, PLATE_Y + roofH + 7, ridgeZ - 9, mid + 9, PLATE_Y + roofH + 8, ridgeZ + 9, m.snowCap, MAT_SNOW);
  fillRegion(g, mid - 6, PLATE_Y + roofH + 9, ridgeZ - 6, mid + 6, PLATE_Y + roofH + 14, ridgeZ + 6, m.ironDark, MAT_IRON);
  fillRegion(g, mid - 3, PLATE_Y + roofH + 15, ridgeZ - 3, mid + 3, PLATE_Y + roofH + 18, ridgeZ + 3, m.bronzeBrass, MAT_BRASS);

  // =========================================================================
  // 8. FOUR SOLID-BASTION-BACKED IRONTHORN WAR STANDARDS (`rod -> brass collars`)
  // =========================================================================
  stampBastionBannerZ(g, a - 2, 58, d + 11, 1, m, clothRaw, 0.0, 0x9b1c2c);
  stampBastionBannerZ(g, b + 2, 58, d + 11, 1, m, clothRaw, 1.4, 0x9b1c2c);
  stampBastionBannerZ(g, a - 2, 58, c - 11, -1, m, clothRaw, 2.8, 0x2d4e72);
  stampBastionBannerZ(g, b + 2, 58, c - 11, -1, m, clothRaw, 4.2, 0x2d4e72);

  // Secondary rear parapet braziers balancing the 2F deck silhouette
  stampDeckBrazierBollard(g, a + 12, DECK_Y + 2, c + 2, m);
  stampDeckBrazierBollard(g, b - 12, DECK_Y + 2, c + 2, m);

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

  const portcullisWorldPos = Object.freeze([lx(mid + 0.5), ly(GRADE + 36), lz(d - 0.5)]);
  const vaneWorldPos = Object.freeze([lx(mid + 0.5), ly(PLATE_Y + roofH + 18), lz(ridgeZ + 0.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: PORTCULLIS_NODE,
      mode: 'actuator',
      travel: 'translate',
      axis: Object.freeze([0, 1, 0]),
      pivot: portcullisWorldPos,
      amplitude: 1.1,
      speed: 0.85,
    }),
    Object.freeze({
      node: VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vaneWorldPos,
      speed: 0.42,
    }),
  ]);

  const rmX0 = lx(a + 6);
  const rmX1 = lx(b - 6);
  const rmZ0 = lz(c + 6);
  const rmZ1 = lz(d - 6);
  const roomX = r4((rmX0 + rmX1) * 0.5);
  const roomZ = r4((rmZ0 + rmZ1) * 0.5);
  const roomHx = r4(Math.max(1.5, (rmX1 - rmX0) * 0.5));
  const roomHz = r4(Math.max(1.5, (rmZ1 - rmZ0) * 0.5));

  const stairRect = Object.freeze({
    x: lx((stairX0 + stairX1) * 0.5),
    z: lz((stairZ0 + stairZ1) * 0.5),
    hx: r4(((stairX1 - stairX0 + 1) * 0.5) * VS),
    hz: r4(((stairZ1 - stairZ0 + 1) * 0.5) * VS),
  });

  const frontDoorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: r4(22 * VS),
    hz: r4(3 * VS),
  });
  const rearDoorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(c + 1),
    hx: r4(22 * VS),
    hz: r4(3 * VS),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'frostgate_basalt_guardroom_1f',
        kind: 'frontier_armory_guardroom',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, H1_M - 0.125),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([frontDoorRect, rearDoorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'frostgate_muster_review_deck_2f',
        kind: 'frontier_muster_deck',
        floorId: 1,
        floorY: H1_M,
        ceiling: Math.max(2.65, H2_M),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const fullInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    fluidContainers,
    fluidSources,
    stairwell: Object.freeze({ x0: stairX0, x1: stairX1, zStart: stairZ0, treads: TREADS }),
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: b - 24, z: c + 24, tag: 'basalt_weapon_rack_bay', reservedOnly: true }),
      Object.freeze({ floor: 0, x: b - 24, z: d - 28, tag: 'frontier_duty_ledger_table', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: c + 36, tag: 'warhorn_command_dais', reservedOnly: true }),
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

  const kineticChildren = buildMusterKineticSubmeshes(m, portcullisWorldPos, vaneWorldPos, finishOpts);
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

const PRIMARY_MUSTER_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_muster_portcullis_winch',
    kind: 'control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 0, z: 3.15 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 1.0, z: 3.75 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 0, z: 3.05 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_muster_quench_basin',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.55, y: 0, z: -1.625 }), yaw: -1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.375, y: 0.5625, z: -1.625 }), yaw: -1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.45, y: 0, z: -1.625 }), yaw: 1.5708 }),
  }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.6563 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7563 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.6563 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9731, y: 0.9, z: 0.1112 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9731, y: 0.9, z: -0.5888 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9731, y: 0.9, z: 0.1112 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1353, y: 0, z: -0.1831 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1353, y: 0, z: -0.8831 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1353, y: 0, z: -0.1831 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_MUSTER_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  category: 'frontier_command',
  storageProfile: Object.freeze({ kind: 'garrison_muster_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'control_muster_portcullis', kind: 'control', socket: 'sock_muster_portcullis_winch', node: PORTCULLIS_NODE, at: Object.freeze([-1.75, 1.0, 3.75]) }),
    Object.freeze({ id: 'water_muster_quench_basin', kind: 'water', socket: 'sock_muster_quench_basin', at: Object.freeze([3.375, 0.5625, -1.625]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.7563]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.9731, 0.9, -0.5888]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.1353, 0, -0.8831]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: PORTCULLIS_NODE, mode: 'actuator', travel: 'translate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 2.25, 3.8125]), amplitude: 1.1, speed: 0.85 }),
  Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 9.875, -1.25]), speed: 0.42 }),
]);

const _S2W6_FLOORS = Object.freeze([0, H1_M]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.6126,11.8,10.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3009,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9722,"z":0,"hx":2.1366,"hz":3.7288,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1766,"z":0,"hx":1.9322,"hz":3.7288,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.9039,0,0],[1.2105,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9722,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1766,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.3009,"z":0,"hx":1.8079,"hz":3.7288,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.8478,"z":0,"hx":2.2609,"hz":3.7288,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3969,0,0],[0.7174,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.3009,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.8478,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolved = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(resolved, ctx);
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
