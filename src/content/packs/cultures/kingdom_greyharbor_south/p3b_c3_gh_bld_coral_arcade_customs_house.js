/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/p3b_c3_gh_bld_coral_arcade_customs_house.js
 * Phase 3 (S2_PHASE3) Wave P3B11 Seat 3 (`neon03`) Dedicated Rework Module:
 * `c3_gh_bld_coral_arcade_customs_house` (珊瑚拱廊港务税关署 / Greyharbor Coral-Stone Arcade Maritime Customs House)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected`: Continuous 1:2 L-shaped teak staircase (rise=1, run=2, width 1.20m)
 *     connects 1F Tariff Counter Hall (0.16m) flush to 2F Maritime Chart Archive Hall & Harbor-View
 *     Terrace (3.20m) with unobstructed stairwell headroom >= 2.7m; South main customs portal (1.92m
 *     wide x 2.56m tall), East quay cargo door (1.28m x 2.40m), and 2F terrace doorway (1.28m x 2.08m)
 *     all carved cleanly via `g.clearBox` with zero glass in passage.
 *  2. Greyharbor Heritage & Nighttime Glow: Preserves coral-limestone L-wing stonework, SE projecting
 *     double-arch coral arcade, sea-blue glazed-tile hipped roof, NE brass-dial harbor clock & signal-
 *     bell tower, East quay teak-and-bronze steelyard cargo crane, and West verdigris-trimmed chimney
 *     with continuous vertical hollow flue; adds warm nighttime arcade lanterns, 4-sided illuminated
 *     clock dials, interior brass chandelier, and warming hearth embers (`emissive_lamp`).
 *  3. Real Named Movable Child Meshes & Top-Level AtomicSpec: Belfry bronze harbor signal bell
 *     (`customs_harbor_signal_bell`, `hinge`) and spire gilded brass weathervane
 *     (`customs_clocktower_weathervane`, `spin`) resolvable via `handle.object3D.getObjectByName` with
 *     real geometry buffers; top-level static `entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `atomicSpec`, `furnishingMeta`, `kineticParts`, `fluidContainers`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), East quay dry-masonry cargo
 *     quarantine basin (`fluidContainers`, zero baked water voxels), 3 rod-anchored wind-swaying
 *     port banners/pennants (`clothParts`), zero external IP names, zero emoji.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_gh_bld_coral_arcade_customs_house';

const OLD_VS = 0.08;
const VS = 0.0625;
const SCALE = OLD_VS / VS; // 1.28x native fine grid scale
const W = 168;
const H = 148;
const D = 144;
const FINE_W = Math.round(W * SCALE); // 215
const FINE_H = Math.round(H * SCALE); // 189
const FINE_D = Math.round(D * SCALE); // 184

const A = 16;
const B = 136;
const C = 16;
const D_WALL = 100;
const WALL_T = 4;
const MID_X = 76;

const FLOOR1_TOP = 2; // 0.16m
const FL2_SLAB = 38;
const FL2_TOP = 40; // 3.20m
const PLATE_Y = 74; // 5.92m
const RIDGE_Y = 98; // 7.84m

// SW L-wing ground-floor setback (x = 16..46, z = 78..100)
const SW_RECESS_X = 46;
const SW_RECESS_Z = 78;

// South main customs portal under SE arcade (24 vox = 1.92m wide, 32 vox = 2.56m tall)
const DOOR_X0 = 72;
const DOOR_X1 = 96;
const DOOR_Y1 = FLOOR1_TOP + 32;

// West chimney stack & continuous vertical hollow flue
const CHIM_X0 = 8;
const CHIM_X1 = 15;
const CHIM_Z0 = 44;
const CHIM_Z1 = 58;
const FLUE_X0 = 10;
const FLUE_X1 = 13;
const FLUE_Z0 = 48;
const FLUE_Z1 = 54;
const CHIM_TOP_Y = 114;

// East quay dry-masonry cargo quarantine stone basin (zero baked water voxels)
const BASIN_X0 = 140;
const BASIN_X1 = 156;
const BASIN_Z0 = 76;
const BASIN_Z1 = 98;
const BASIN_FLOOR_Y = FLOOR1_TOP;
const BASIN_RIM_Y = FLOOR1_TOP + 6;

// Symmetric seawall courtyard footprint x = 8..160, z = 12..132 -> nominal center (84.5, 72.5)
const NOMINAL_CX = 84.5;
const NOMINAL_CZ = 72.5;

function toM(cells) {
  return +(cells * OLD_VS).toFixed(4);
}
function lx(gx) {
  return +((gx - NOMINAL_CX) * OLD_VS).toFixed(4);
}
function ly(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function lz(gz) {
  return +((gz - NOMINAL_CZ) * OLD_VS).toFixed(4);
}

function createScaledGrid(fg, s) {
  const sc0 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round(v * s)));
  const sc1 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round((v + 1) * s) - 1));
  const norm = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const p0 = sc0(lo, lim);
    const p1 = Math.max(p0, sc1(hi, lim));
    return [p0, p1];
  };
  return {
    box(x0, y0, z0, x1, y1, z1, color, key) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, color, key);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
  };
}

const BELL_NODE = 'customs_harbor_signal_bell';
const VANE_NODE = 'customs_clocktower_weathervane';

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'east_cargo_quarantine_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 759,
    spillRimY: ly(BASIN_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_cargo_quarantine_basin_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: lx((BASIN_X0 + BASIN_X1) * 0.5), y: ly(BASIN_RIM_Y), z: lz((BASIN_Z0 + BASIN_Z1) * 0.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.52,
      }),
      Object.freeze({
        id: 'east_cargo_quarantine_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: lx(BASIN_X0 + 2), y: ly(BASIN_RIM_Y), z: lz(87) }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.08,
      }),
      Object.freeze({
        id: 'east_cargo_quarantine_basin_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: lx(BASIN_X1 - 2), y: ly(BASIN_FLOOR_Y + 1), z: lz(87) }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.08,
      }),
    ]),
  }),
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: 0,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  name: '珊瑚拱廊港务税关署',
  nameEn: 'Greyharbor Coral-Stone Arcade Maritime Customs House',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'maritime_customs_house',
  massingTopology: 'L_wing',
  defaultConditionGrade: 'coastal_salt_weathered',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([A, B, C, D_WALL]),
  grade: 0,
  plate: PLATE_Y,
  span: Object.freeze([W, H, D]),
  primaryWidthM: toM(B - A),
  primaryDepthM: toM(D_WALL - C),
  primaryWallHeightM: toM(PLATE_Y),
  doorClearWidthM: toM(DOOR_X1 - DOOR_X0),
  doorClearHeightM: toM(DOOR_Y1 - FLOOR1_TOP),
  fluidContainers,
  tags: Object.freeze(['building', 'customs_house', 'coral_arcade', 'L_wing', 'kingdom_greyharbor_south']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  walkable: true,
  plan: Object.freeze({
    minX: lx(A + WALL_T),
    maxX: lx(B - WALL_T),
    minZ: lz(C + WALL_T),
    maxZ: lz(D_WALL - WALL_T),
    a: A,
    b: B,
    c: C,
    d: D_WALL,
    mid: MID_X,
    grade: 0,
    plate: PLATE_Y,
  }),
  storyHeightsMeters: Object.freeze([
    toM(FL2_SLAB - FLOOR1_TOP),
    toM(PLATE_Y - FL2_TOP),
  ]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_arcade_portal',
      face: 'south',
      center: Object.freeze([lx((DOOR_X0 + DOOR_X1) * 0.5), ly(FLOOR1_TOP), lz(D_WALL)]),
      clearWidthM: toM(DOOR_X1 - DOOR_X0),
      clearHeightM: toM(DOOR_Y1 - FLOOR1_TOP),
    }),
    Object.freeze({
      id: 'east_quay_cargo_door',
      face: 'east',
      center: Object.freeze([lx(B), ly(FLOOR1_TOP), lz(60)]),
      clearWidthM: toM(16),
      clearHeightM: toM(30),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_tariff_counter_hall',
      name: '香料海贸报关大厅',
      kind: 'maritime_tariff_hall',
      floor: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(FL2_SLAB),
      passable: true,
    }),
    Object.freeze({
      id: 'upper_chart_archive_hall',
      name: '二层关税账房与港务海图厅',
      kind: 'harbor_chart_archive',
      floor: 2,
      floorY: ly(FL2_TOP),
      ceilingY: ly(PLATE_Y),
      passable: true,
    }),
  ]),
  fluidContainers,
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_duty_officer_hearth',
        kind: 'customs_warming_fireplace',
        floor: 2,
        continuousFlue: true,
        position: Object.freeze([lx(15), ly(FL2_TOP + 4), lz(51)]),
        flueBounds: Object.freeze({
          minX: lx(FLUE_X0),
          maxX: lx(FLUE_X1 + 1),
          minZ: lz(FLUE_Z0),
          maxZ: lz(FLUE_Z1 + 1),
          minY: ly(FL2_TOP + 3),
          maxY: ly(CHIM_TOP_Y),
        }),
        openToSky: true,
      }),
    ]),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BELL_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([lx(121.5), ly(114), lz(31.5)]),
    amplitude: 0.14,
    speed: 0.68,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([lx(121.5), ly(135), lz(31.5)]),
    speed: 0.32,
  }),
]);

function makeSocket(id, approach, contact, exit, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_customs_south_portal',
      [lx(84), ly(FLOOR1_TOP), lz(114)],
      [lx(84), ly(FLOOR1_TOP), lz(D_WALL)],
      [lx(84), ly(FLOOR1_TOP), lz(120)],
    ),
    makeSocket(
      'sock_customs_tariff_counter',
      [lx(86), ly(FLOOR1_TOP), lz(78)],
      [lx(86), ly(FLOOR1_TOP + 10), lz(68)],
      [lx(86), ly(FLOOR1_TOP), lz(82)],
    ),
    makeSocket(
      'sock_customs_harbor_bell',
      [lx(121), ly(FL2_TOP), lz(44)],
      [lx(121.5), ly(108), lz(31.5)],
      [lx(121), ly(FL2_TOP), lz(48)],
      BELL_NODE,
    ),
    makeSocket(
      'sock_customs_quarantine_basin',
      [lx(148), ly(FLOOR1_TOP), lz(104)],
      [lx(148), ly(BASIN_RIM_Y), lz(87)],
      [lx(148), ly(FLOOR1_TOP), lz(108)],
    ),
    makeSocket(
      'sock_customs_charter_board',
      [lx(32), ly(FLOOR1_TOP), lz(88)],
      [lx(32), ly(FLOOR1_TOP + 16), lz(SW_RECESS_Z + 2)],
      [lx(32), ly(FLOOR1_TOP), lz(92)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'customs_south_main_portal',
      kind: 'door',
      socket: 'sock_customs_south_portal',
      at: Object.freeze([lx(84), ly(FLOOR1_TOP), lz(D_WALL)]),
    }),
    Object.freeze({
      id: 'customs_tariff_desk',
      kind: 'counter',
      socket: 'sock_customs_tariff_counter',
      at: Object.freeze([lx(86), ly(FLOOR1_TOP + 10), lz(68)]),
    }),
    Object.freeze({
      id: 'customs_signal_bell_pull',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_customs_harbor_bell',
      at: Object.freeze([lx(121.5), ly(108), lz(31.5)]),
    }),
    Object.freeze({
      id: 'customs_quarantine_water',
      kind: 'water',
      socket: 'sock_customs_quarantine_basin',
      at: Object.freeze([lx(148), ly(BASIN_RIM_Y - 1), lz(87)]),
    }),
    Object.freeze({
      id: 'customs_harbor_charter',
      kind: 'text',
      socket: 'sock_customs_charter_board',
      at: Object.freeze([lx(32), ly(FLOOR1_TOP + 16), lz(SW_RECESS_Z + 2)]),
    }),
  ]),
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  seawall: 0x555e61,
  coping: 0xc9c0af,
  coralWall: 0xdfd7c7,
  coralUpper: 0xebe4d6,
  coralQuoin: 0xb8ae9c,
  mosaicA: 0xcfc5b3,
  mosaicB: 0xb2a590,
  roofBlueA: 0x2a5c78,
  roofBlueB: 0x367394,
  roofBlueDark: 0x1f4860,
  verdigris: 0x2d7c74,
  terracotta: 0xb86446,
  teak: 0x633f27,
  teakDark: 0x452a19,
  teakLight: 0x7e5335,
  brass: 0xd6a342,
  iron: 0x293038,
  lampGlow: 0xffcb6b,
  emberGlow: 0xff7524,
  bannerAzure: 0x1d4e78,
  bannerGold: 0xe3b84f,
});

function blockTone(base, x, y, z, amp = 0.045, sx = 8, sy = 5, sz = 8) {
  const bx = Math.floor(x / sx);
  const by = Math.floor(y / sy);
  const bz = Math.floor(z / sz);
  const h = (((bx * 374761393) ^ (by * 668265263) ^ (bz * 2147483647)) >>> 0) % 5;
  return shadeColorHex(base, 1 + (h - 2) * (amp * 0.5));
}

function fillFn(g, x0, y0, z0, x1, y1, z1, fn, mat = null) {
  g.box(x0, y0, z0, x1, y1, z1, fn, mat);
}

const sCoral = paint('ashlar', PAL.coralWall);
const sCoralUpper = paint('plaster', PAL.coralUpper);
const sQuoin = paint('ashlar', PAL.coralQuoin);
const sTeak = paint('timber', PAL.teak);
const sTeakDark = paint('timber', PAL.teakDark);
const sVerdigris = paint('metal', PAL.verdigris);
const sSeawall = paint('ashlar', PAL.seawall);
const sMosaicA = paint('ashlar', PAL.mosaicA);
const sMosaicB = paint('ashlar', PAL.mosaicB);
const sRoofDark = paint('tile', PAL.roofBlueDark);
const sRoofA = paint('tile', PAL.roofBlueA);
const sRoofB = paint('tile', PAL.roofBlueB);
const mosaicFn = (x, y, z) => ((Math.floor(x / 8) + Math.floor(z / 8)) % 2 === 0 ? sMosaicA(x, y, z) : sMosaicB(x, y, z));
const roofGlazeFn = (x, y, z) => {
  const band = Math.floor(y / 6);
  return band % 3 === 0 ? sRoofDark(x, y, z) : band % 3 === 1 ? sRoofA(x, y, z) : sRoofB(x, y, z);
};

function measureOccupied(fg) {
  const fw = fg.dimX;
  const fd = fg.dimZ;
  let minX = fw;
  let maxX = -1;
  let minZ = fd;
  let maxZ = -1;
  for (let i = 0; i < fg.cells.length; i += 1) {
    if (!fg.cells[i]) continue;
    const x = i % fw;
    const z = Math.floor(i / fw) % fd;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function addCoastalWindow(g, face, cPos, y0, y1, halfW, rawPanes) {
  const plane = face === 'south' ? D_WALL : face === 'north' ? C : face === 'west' ? A : B;
  const dir = face === 'south' || face === 'east' ? 1 : -1;
  const yMid = Math.floor((y0 + y1) / 2);

  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? D_WALL - WALL_T + 1 : C;
    const zOut = face === 'south' ? D_WALL : C + WALL_T - 1;
    const zMid = face === 'south' ? D_WALL - 1 : C + 1;
    const s0 = Math.min(zIn, plane + dir * 2);
    const s1 = Math.max(zOut, plane + dir * 2);
    g.clearBox(cPos - halfW, y0, zIn, cPos + halfW, y1, zOut);
    g.box(cPos - halfW - 2, y0 - 2, s0, cPos + halfW + 2, y0 - 1, s1, PAL.coralQuoin);
    g.box(cPos - halfW - 2, y1 + 1, s0, cPos + halfW + 2, y1 + 2, s1, PAL.verdigris);
    g.box(cPos, y0 - 1, zMid, cPos, y1 + 1, zMid, PAL.teakDark);
    g.box(cPos - halfW - 1, yMid, zMid, cPos + halfW + 1, yMid, zMid, PAL.teakDark);
    // Hinged teak shutters anchored solidly to wall exterior
    const shZ = plane + dir;
    g.box(cPos - halfW - 5, y0, Math.min(plane, shZ), cPos - halfW - 2, y1, Math.max(plane, shZ), PAL.teak);
    g.box(cPos + halfW + 2, y0, Math.min(plane, shZ), cPos + halfW + 5, y1, Math.max(plane, shZ), PAL.teak);
    rawPanes.push({
      gx: cPos + 0.5,
      gy: (y0 + y1) * 0.5,
      gz: zMid + 0.5,
      rot: [0, face === 'south' ? 0 : Math.PI, 0],
      size: [toM(halfW * 2), toM(y1 - y0)],
      tint: 0xffd78a,
    });
  } else {
    const xIn = face === 'east' ? B - WALL_T + 1 : A;
    const xOut = face === 'east' ? B : A + WALL_T - 1;
    const xMid = face === 'east' ? B - 1 : A + 1;
    const s0 = Math.min(xIn, plane + dir * 2);
    const s1 = Math.max(xOut, plane + dir * 2);
    g.clearBox(xIn, y0, cPos - halfW, xOut, y1, cPos + halfW);
    g.box(s0, y0 - 2, cPos - halfW - 2, s1, y0 - 1, cPos + halfW + 2, PAL.coralQuoin);
    g.box(s0, y1 + 1, cPos - halfW - 2, s1, y1 + 2, cPos + halfW + 2, PAL.verdigris);
    g.box(xMid, y0 - 1, cPos, xMid, y1 + 1, cPos, PAL.teakDark);
    g.box(xMid, yMid, cPos - halfW - 1, xMid, yMid, cPos + halfW + 1, PAL.teakDark);
    const shX = plane + dir;
    g.box(Math.min(plane, shX), y0, cPos - halfW - 5, Math.max(plane, shX), y1, cPos - halfW - 2, PAL.teak);
    g.box(Math.min(plane, shX), y0, cPos + halfW + 2, Math.max(plane, shX), y1, cPos + halfW + 5, PAL.teak);
    rawPanes.push({
      gx: xMid + 0.5,
      gy: (y0 + y1) * 0.5,
      gz: cPos + 0.5,
      rot: [0, face === 'east' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [toM(halfW * 2), toM(y1 - y0)],
      tint: 0xffd78a,
    });
  }
}

function buildPlinthAndQuay(g) {
  // Flush coastal seawall courtyard slab seated at y = 0..1 (x = 8..160, z = 12..132)
  g.box(8, 0, 12, 160, 0, 132, paint('ashlar', PAL.seawall));
  fillFn(g, 10, 1, 14, 158, 1, 130, mosaicFn);
  // Coral coping apron rim around seawall perimeter
  g.box(8, 1, 12, 160, 1, 13, PAL.coping);
  g.box(8, 1, 131, 160, 1, 132, PAL.coping);
  g.box(8, 1, 12, 9, 1, 132, PAL.coping);
  g.box(159, 1, 12, 160, 1, 132, PAL.coping);
}

function buildWallsArcadeQuayAndChimney(g, rawPanes, rawCloths) {
  // 1. Ground-floor L-wing coral-limestone walls (SW setback x = 16..46, z = 78..100)
  fillFn(g, A, FLOOR1_TOP, C, B, FL2_SLAB - 1, C + WALL_T - 1, sCoral);
  fillFn(g, B - WALL_T + 1, FLOOR1_TOP, C, B, FL2_SLAB - 1, D_WALL, sCoral);
  fillFn(g, A, FLOOR1_TOP, C, A + WALL_T - 1, FL2_SLAB - 1, SW_RECESS_Z, sCoral);
  fillFn(g, A, FLOOR1_TOP, SW_RECESS_Z - WALL_T + 1, SW_RECESS_X, FL2_SLAB - 1, SW_RECESS_Z, sCoral);
  fillFn(g, SW_RECESS_X - WALL_T + 1, FLOOR1_TOP, SW_RECESS_Z, SW_RECESS_X, FL2_SLAB - 1, D_WALL, sCoral);
  fillFn(g, SW_RECESS_X, FLOOR1_TOP, D_WALL - WALL_T + 1, B, FL2_SLAB - 1, D_WALL, sCoral);

  // Curved coral corbel supporting cantilevered SW 2F corner
  fillFn(g, A, FL2_SLAB - 7, D_WALL - 5, A + 6, FL2_SLAB - 1, D_WALL, sQuoin);
  fillFn(g, A, FL2_SLAB - 4, SW_RECESS_Z, A + 5, FL2_SLAB - 1, D_WALL, sQuoin);
  // Corner stone pier grounding SW cantilevered corner cleanly
  fillFn(g, A, FLOOR1_TOP, D_WALL - 4, A + 4, FL2_SLAB - 1, D_WALL, sQuoin);

  // SW Harbor-Charter Bronze Signboard & Warm Hanging Brass Lantern inside recessed loggia
  g.box(24, FLOOR1_TOP + 10, SW_RECESS_Z + 1, 40, FLOOR1_TOP + 24, SW_RECESS_Z + 2, PAL.teakDark);
  g.box(26, FLOOR1_TOP + 12, SW_RECESS_Z + 2, 38, FLOOR1_TOP + 22, SW_RECESS_Z + 2, PAL.brass, MAT_METAL);
  g.box(28, FL2_SLAB - 8, 88, 29, FL2_SLAB - 1, 89, PAL.iron, MAT_METAL);
  g.box(27, FL2_SLAB - 12, 87, 30, FL2_SLAB - 8, 90, PAL.brass, MAT_METAL);
  g.box(28, FL2_SLAB - 11, 88, 29, FL2_SLAB - 9, 89, PAL.lampGlow, MAT_LAMP);

  // 2. Full-footprint 2F coral-limestone walls (Maritime Chart Archive Hall)
  fillFn(g, A, FL2_SLAB, C, B, PLATE_Y, D_WALL, sCoralUpper);
  g.clearBox(A + WALL_T, FL2_TOP, C + WALL_T, B - WALL_T, PLATE_Y + 2, D_WALL - WALL_T);

  // Corner quoins & verdigris-glazed tile belt courses
  for (const [qx, qz] of [[A - 1, C - 1], [B - 3, C - 1], [B - 3, D_WALL - 3]]) {
    fillFn(g, qx, FLOOR1_TOP, qz, qx + 4, PLATE_Y, qz + 4, sQuoin);
  }
  fillFn(g, A - 1, FL2_SLAB, D_WALL - 3, A + 3, PLATE_Y, D_WALL + 1, sQuoin);
  for (const by of [FL2_SLAB - 1, PLATE_Y - 2]) {
    fillFn(g, A - 2, by, C - 2, B + 2, by + 1, C, sVerdigris);
    fillFn(g, A - 2, by, D_WALL, B + 2, by + 1, D_WALL + 2, sVerdigris);
    fillFn(g, A - 2, by, C - 2, A, by + 1, D_WALL + 2, sVerdigris);
    fillFn(g, B, by, C - 2, B + 2, by + 1, D_WALL + 2, sVerdigris);
  }

  // Stepped coral buttress pilasters & corbels on North/West/East facades
  for (const bx of [A + 12, A + 38, A + 64, B - 36, B - 12]) {
    fillFn(g, bx - 1, FLOOR1_TOP, C - 3, bx + 1, PLATE_Y - 2, C - 1, sQuoin);
  }
  for (const wz of [24, 68]) {
    fillFn(g, A - 3, FLOOR1_TOP, wz - 1, A - 1, PLATE_Y - 2, wz + 1, sQuoin);
  }

  // 3. Cleanly Carved Portals (ZERO glass in passage!)
  // South Main Customs Portal (1.92m wide x 2.56m tall)
  g.clearBox(DOOR_X0, FLOOR1_TOP, D_WALL - WALL_T - 1, DOOR_X1, DOOR_Y1, D_WALL + 2);
  fillFn(g, DOOR_X0 - 2, FLOOR1_TOP, D_WALL - 1, DOOR_X0 - 1, DOOR_Y1 + 1, D_WALL + 1, sQuoin);
  fillFn(g, DOOR_X1 + 1, FLOOR1_TOP, D_WALL - 1, DOOR_X1 + 2, DOOR_Y1 + 1, D_WALL + 1, sQuoin);
  g.box(DOOR_X0 - 3, DOOR_Y1 + 1, D_WALL - 1, DOOR_X1 + 3, DOOR_Y1 + 3, D_WALL + 2, PAL.brass, MAT_METAL);

  // East Quay Cargo Inspection Door (1.28m wide x 2.40m tall)
  g.clearBox(B - WALL_T - 1, FLOOR1_TOP, 52, B + 2, FLOOR1_TOP + 30, 68);
  fillFn(g, B - 1, FLOOR1_TOP, 50, B + 1, FLOOR1_TOP + 31, 51, sQuoin);
  fillFn(g, B - 1, FLOOR1_TOP, 69, B + 1, FLOOR1_TOP + 31, 70, sQuoin);

  // 2F Harbor-View Terrace Doorway (1.28m wide x 2.08m tall)
  g.clearBox(84, FL2_TOP, D_WALL - WALL_T - 1, 100, FL2_TOP + 26, D_WALL + 2);

  // 4. Shuttered Coastal Windows across all 4 facades (warm nighttime interior window glow tint)
  addCoastalWindow(g, 'south', 118, FLOOR1_TOP + 12, FLOOR1_TOP + 28, 5, rawPanes);
  addCoastalWindow(g, 'south', 34, FL2_TOP + 8, FL2_TOP + 24, 5, rawPanes);
  addCoastalWindow(g, 'south', 64, FL2_TOP + 8, FL2_TOP + 24, 5, rawPanes);
  addCoastalWindow(g, 'south', 118, FL2_TOP + 8, FL2_TOP + 24, 5, rawPanes);

  addCoastalWindow(g, 'north', 40, FLOOR1_TOP + 12, FLOOR1_TOP + 28, 5, rawPanes);
  addCoastalWindow(g, 'north', 76, FLOOR1_TOP + 12, FLOOR1_TOP + 28, 5, rawPanes);
  addCoastalWindow(g, 'north', 112, FLOOR1_TOP + 12, FLOOR1_TOP + 28, 5, rawPanes);
  addCoastalWindow(g, 'north', 40, FL2_TOP + 8, FL2_TOP + 24, 5, rawPanes);
  addCoastalWindow(g, 'north', 76, FL2_TOP + 8, FL2_TOP + 24, 5, rawPanes);
  addCoastalWindow(g, 'north', 112, FL2_TOP + 8, FL2_TOP + 24, 5, rawPanes);

  addCoastalWindow(g, 'west', 30, FLOOR1_TOP + 12, FLOOR1_TOP + 28, 4, rawPanes);
  addCoastalWindow(g, 'west', 30, FL2_TOP + 8, FL2_TOP + 24, 4, rawPanes);
  addCoastalWindow(g, 'west', 82, FL2_TOP + 8, FL2_TOP + 24, 5, rawPanes);

  addCoastalWindow(g, 'east', 32, FLOOR1_TOP + 12, FLOOR1_TOP + 28, 5, rawPanes);
  addCoastalWindow(g, 'east', 84, FLOOR1_TOP + 12, FLOOR1_TOP + 28, 5, rawPanes);
  addCoastalWindow(g, 'east', 32, FL2_TOP + 8, FL2_TOP + 24, 5, rawPanes);
  addCoastalWindow(g, 'east', 60, FL2_TOP + 8, FL2_TOP + 24, 5, rawPanes);
  addCoastalWindow(g, 'east', 84, FL2_TOP + 8, FL2_TOP + 24, 5, rawPanes);

  // 5. SE Projecting Double-Arch Sun-Shaded Coral Arcade & 2F Harbor-View Terrace (x = 60..136, z = 101..122)
  for (const px of [60, 96, 130]) {
    fillFn(g, px, FLOOR1_TOP, 117, px + 5, FL2_SLAB, 122, sCoral);
    fillFn(g, px - 1, FLOOR1_TOP, 116, px + 6, FLOOR1_TOP + 3, 123, sQuoin);
    fillFn(g, px + 1, FL2_SLAB - 3, D_WALL + 1, px + 4, FL2_SLAB, 117, sQuoin);
  }
  fillFn(g, 60, FL2_SLAB - 2, 117, 136, FL2_SLAB, 122, sCoralUpper);
  for (const [ax0, ax1] of [[66, 95], [102, 129]]) {
    const spanW = ax1 - ax0;
    for (let x = ax0; x <= ax1; x += 1) {
      const u = ((x - ax0) / spanW) * 2 - 1;
      const drop = Math.round(u * u * 5);
      if (drop > 0) {
        fillFn(g, x, FL2_SLAB - 2 - drop, 118, x, FL2_SLAB - 2, 122, sQuoin);
      }
    }
  }
  // 2F Harbor-View Terrace deck (walkable top = FL2_TOP = 40 = 3.20m) & carved balustrade
  fillFn(g, 60, FL2_SLAB, D_WALL + 1, 136, FL2_TOP - 1, 122, mosaicFn);
  fillFn(g, 60, FL2_TOP, 120, 136, FL2_TOP + 7, 122, sQuoin);
  fillFn(g, 60, FL2_TOP, D_WALL + 1, 62, FL2_TOP + 7, 122, sQuoin);
  fillFn(g, 134, FL2_TOP, D_WALL + 1, 136, FL2_TOP + 7, 122, sQuoin);
  for (let x = 66; x <= 128; x += 7) {
    g.clearBox(x, FL2_TOP + 2, 120, x + 2, FL2_TOP + 5, 122);
  }
  fillFn(g, 59, FL2_TOP + 8, 119, 137, FL2_TOP + 8, 123, sVerdigris);

  // Warm Nighttime Hanging Arcade Lanterns under SE double arches
  for (const lxPos of [80, 115]) {
    g.box(lxPos, FL2_SLAB - 6, 110, lxPos + 1, FL2_SLAB - 1, 111, PAL.iron, MAT_METAL);
    g.box(lxPos - 1, FL2_SLAB - 10, 109, lxPos + 2, FL2_SLAB - 6, 112, PAL.brass, MAT_METAL);
    g.box(lxPos, FL2_SLAB - 9, 110, lxPos + 1, FL2_SLAB - 7, 111, PAL.lampGlow, MAT_LAMP);
  }

  // 2 Greyharbor Azure-and-Gold Port Banners suspended from forged-iron arcade rods (`clothParts`, `pin: 'top'`)
  for (const [bx, amp, freq, phase] of [[80, 0.085, 1.85, 0.3], [115, 0.092, 2.05, 1.9]]) {
    g.box(bx - 4, FL2_SLAB - 1, 122, bx + 4, FL2_SLAB - 1, 124, PAL.iron, MAT_METAL);
    rawCloths.push({
      gx: bx + 0.5,
      gy: FL2_SLAB - 9,
      gz: 124.4,
      rot: [0, 0, 0],
      size: [toM(9), toM(15)],
      tint: PAL.bannerAzure,
      pin: 'top',
      amplitude: amp,
      frequency: freq,
      phase,
    });
  }

  // 6. West Duty-Officer Warming Hearth & True Continuous Vertical Hollow Chimney Flue
  fillFn(g, CHIM_X0, FLOOR1_TOP, CHIM_Z0, CHIM_X1, FL2_TOP + 10, CHIM_Z1, sCoral);
  fillFn(g, CHIM_X0 + 1, FL2_TOP + 11, CHIM_Z0 + 1, CHIM_X1, CHIM_TOP_Y, CHIM_Z1 - 1, sCoralUpper);
  for (const cy of [FL2_SLAB - 1, PLATE_Y - 2, CHIM_TOP_Y - 3]) {
    fillFn(g, CHIM_X0 - 1, cy, CHIM_Z0 - 1, CHIM_X1, cy + 1, CHIM_Z1 + 1, sVerdigris);
  }
  // 2F Interior warming fireplace opening facing East (+X) with glowing embers
  g.clearBox(FLUE_X0, FL2_TOP + 1, CHIM_Z0 + 3, A + WALL_T + 1, FL2_TOP + 14, CHIM_Z1 - 3);
  g.box(FLUE_X0 + 1, FL2_TOP + 1, CHIM_Z0 + 4, FLUE_X0 + 2, FL2_TOP + 2, CHIM_Z1 - 4, PAL.emberGlow, MAT_LAMP);
  // True continuous vertical hollow flue straight out chimney crown
  g.clearBox(FLUE_X0, FL2_TOP + 3, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);

  // 7. East Cargo-Weighing Quay: Teak & Bronze Steelyard Cargo Crane + Dry-Masonry Quarantine Basin
  fillFn(g, B + 1, FLOOR1_TOP + 32, 41, 152, FLOOR1_TOP + 34, 44, sTeakDark);
  for (let k = 0; k < 8; k += 1) {
    fillFn(g, B + 1 + k, FLOOR1_TOP + 24 + k, 42, B + 2 + k, FLOOR1_TOP + 25 + k, 43, sTeak);
  }
  g.box(148, FLOOR1_TOP + 16, 42, 149, FLOOR1_TOP + 32, 43, PAL.iron, MAT_METAL);
  g.box(144, FLOOR1_TOP + 14, 41, 153, FLOOR1_TOP + 16, 44, PAL.brass, MAT_METAL);
  fillFn(g, 144, FLOOR1_TOP, 39, 152, FLOOR1_TOP + 7, 46, sTeak);

  // Dry-Masonry Cargo Quarantine Stone Basin (zero baked water voxels)
  fillFn(g, BASIN_X0, FLOOR1_TOP, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, sCoral);
  g.clearBox(BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 2, BASIN_Z1 - 2);
  g.box(BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z0, PAL.verdigris);
  g.box(BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, PAL.verdigris);
  g.box(BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0, BASIN_X0, BASIN_RIM_Y, BASIN_Z1, PAL.verdigris);
  g.box(BASIN_X1, BASIN_RIM_Y, BASIN_Z0, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1, PAL.verdigris);
}

function buildSeaBlueRoofAndClocktower(g, rawCloths) {
  const over = 5;
  const rx0 = A - over;
  const rx1 = B + over;
  const rz0 = C - over;
  const rz1 = D_WALL + over;
  const halfZ = (rz1 - rz0) * 0.5;
  const zCenter = Math.round((rz0 + rz1) * 0.5);
  const rise = RIDGE_Y - PLATE_Y;

  // Sea-blue glazed-tile hipped roof
  for (let y = PLATE_Y - 1; y <= RIDGE_Y; y += 1) {
    const t = Math.max(0, (y - PLATE_Y) / rise);
    const insetZ = Math.round(t * (halfZ - 3));
    const insetX = Math.round(t * 20);
    const xa = rx0 + insetX;
    const xb = rx1 - insetX;
    const za = rz0 + insetZ;
    const zb = rz1 - insetZ;
    if (xa >= xb || za >= zb) break;
    fillFn(g, xa, y, za, xb, y, za + 3, roofGlazeFn);
    fillFn(g, xa, y, zb - 3, xb, y, zb, roofGlazeFn);
    fillFn(g, xa, y, za, xa + 3, y, zb, roofGlazeFn);
    fillFn(g, xb - 3, y, za, xb, y, zb, roofGlazeFn);
  }
  g.box(rx0 + 18, RIDGE_Y - 1, zCenter - 2, rx1 - 18, RIDGE_Y + 1, zCenter + 2, PAL.terracotta);

  // Exposed teak rafter tails under all four eaves
  for (let x = A; x <= B; x += 8) {
    fillFn(g, x, PLATE_Y - 3, D_WALL + 1, x + 1, PLATE_Y - 2, D_WALL + over - 1, sTeakDark);
    fillFn(g, x, PLATE_Y - 3, C - over + 1, x + 1, PLATE_Y - 2, C - 1, sTeakDark);
  }
  for (let z = C; z <= D_WALL; z += 8) {
    fillFn(g, A - over + 1, PLATE_Y - 3, z, A - 1, PLATE_Y - 2, z + 1, sTeakDark);
    fillFn(g, B + 1, PLATE_Y - 3, z, B + over - 1, PLATE_Y - 2, z + 1, sTeakDark);
  }

  // NE Harbor-Signal Brass Clock & Bell Tower (x = 108..134, z = 18..44, y = PLATE_Y..140)
  const tx0 = 108;
  const tx1 = 134;
  const tz0 = 18;
  const tz1 = 44;
  const tcx = 121;
  const tcz = 31;
  fillFn(g, tx0, PLATE_Y, tz0, tx1, 102, tz1, sCoralUpper);
  g.clearBox(tx0 + 3, PLATE_Y + 1, tz0 + 3, tx1 - 3, 100, tz1 - 3);
  fillFn(g, tx0 - 1, 100, tz0 - 1, tx1 + 1, 102, tz1 + 1, sVerdigris);

  // 4-sided illuminated brass harbor clock dials (y = 88..98)
  g.box(tcx - 4, 88, tz1 - 1, tcx + 4, 96, tz1 + 1, PAL.brass, MAT_METAL);
  g.box(tcx - 2, 90, tz1, tcx + 2, 94, tz1 + 1, PAL.lampGlow, MAT_LAMP);
  g.box(tcx - 4, 88, tz0 - 1, tcx + 4, 96, tz0 + 1, PAL.brass, MAT_METAL);
  g.box(tcx - 2, 90, tz0 - 1, tcx + 2, 94, tz0, PAL.lampGlow, MAT_LAMP);
  g.box(tx1 - 1, 88, tcz - 4, tx1 + 1, 96, tcz + 4, PAL.brass, MAT_METAL);
  g.box(tx1, 90, tcz - 2, tx1 + 1, 94, tcz + 2, PAL.lampGlow, MAT_LAMP);
  g.box(tx0 - 1, 88, tcz - 4, tx0 + 1, 96, tcz + 4, PAL.brass, MAT_METAL);
  g.box(tx0 - 1, 90, tcz - 2, tx0, 94, tcz + 2, PAL.lampGlow, MAT_LAMP);

  // Open arched belfry stage (y = 103..115) with real named movable bronze signal bell (`BELL_NODE`)
  for (const px of [tx0 + 1, tx1 - 3]) {
    for (const pz of [tz0 + 1, tz1 - 3]) {
      fillFn(g, px, 103, pz, px + 2, 114, pz + 2, sQuoin);
    }
  }
  fillFn(g, tx0, 114, tz0, tx1, 116, tz1, sVerdigris);
  // Belfry timber cross-beam & hanging movable bronze signal bell (`BELL_NODE`)
  g.box(tx0 + 2, 113, tcz, tx1 - 2, 114, tcz + 1, PAL.teakDark);
  g.box(tcx, 111, tcz, tcx + 1, 112, tcz + 1, PAL.iron, BELL_NODE);
  g.box(tcx - 2, 107, tcz - 2, tcx + 2, 110, tcz + 2, PAL.brass, BELL_NODE);
  g.box(tcx - 3, 105, tcz - 3, tcx + 3, 106, tcz + 3, PAL.brass, BELL_NODE);
  g.box(tcx, 104, tcz, tcx, 104, tcz, PAL.iron, BELL_NODE);

  // Sea-blue glazed pyramidal spire + spire shaft + real named movable brass weathervane (`VANE_NODE`)
  for (let k = 0; k < 8; k += 1) {
    fillFn(g, tx0 + k * 2, 117 + k, tz0 + k * 2, tx1 - k * 2, 117 + k, tz1 - k * 2, roofGlazeFn);
  }
  g.box(tcx, 125, tcz, tcx, 134, tcz, PAL.iron, MAT_METAL);
  g.box(tcx, 135, tcz, tcx, 138, tcz, PAL.brass, VANE_NODE);
  g.box(tcx - 4, 136, tcz, tcx + 4, 137, tcz, PAL.brass, VANE_NODE);
  g.box(tcx - 5, 135, tcz, tcx - 4, 138, tcz, PAL.verdigris, VANE_NODE);

  // Belfry flagpole & Harbor Wind Pennant (`clothParts`, `pin: 'left'`)
  g.box(tx1, 114, tcz, tx1 + 2, 114, tcz, PAL.iron, MAT_METAL);
  g.box(tx1 + 2, 106, tcz, tx1 + 2, 114, tcz, PAL.iron, MAT_METAL);
  rawCloths.push({
    gx: tx1 + 6.5,
    gy: 110,
    gz: tcz + 0.5,
    rot: [0, 0, 0],
    size: [toM(9), toM(5)],
    tint: PAL.bannerGold,
    pin: 'left',
    amplitude: 0.11,
    frequency: 2.25,
    phase: 0.9,
  });
}

function buildWalkableInteriorAndStaircase(g) {
  // 1. 2F Teak Floor Slab (y = 38..39, walkable top = FL2_TOP = 40 = 3.20m)
  fillFn(g, A + WALL_T, FL2_SLAB, C + WALL_T, B - WALL_T, FL2_TOP - 1, D_WALL - WALL_T, sTeak);
  // Carve generous L-shaped stairwell opening in NW quadrant (Flight 1 + NW landing + Flight 2)
  g.clearBox(20, FL2_SLAB, 20, 75, FL2_TOP + 2, 35);
  g.clearBox(20, FL2_SLAB, 36, 35, FL2_TOP + 2, 71);

  // 2. Continuous 1:2 L-Shaped Teak Staircase (1F 0.16m -> 2F 3.20m, width 1.20m)
  // Flight 1 (ascending West -X along z = 21..35): 20 steps (x = 74..35, y_top = 2..21)
  for (let i = 0; i < 20; i += 1) {
    const sx1 = 74 - i * 2;
    const sx0 = sx1 - 1;
    const syTop = FLOOR1_TOP + i;
    fillFn(g, sx0, 0, 21, sx1, syTop - 1, 35, sTeakDark);
    fillFn(g, sx0, syTop, 21, sx1, syTop, 35, sTeak);
  }
  // NW Corner Mid-Landing (x = 20..34, z = 21..35, walkable top = 22)
  fillFn(g, 20, 0, 21, 34, 20, 35, sTeakDark);
  fillFn(g, 20, 21, 21, 34, 21, 35, sTeak);

  // Flight 2 (ascending South +Z along West wall x = 20..34): 18 steps (z = 36..71, y_top = 22..39)
  for (let i = 0; i < 18; i += 1) {
    const sz0 = 36 + i * 2;
    const syTop = 22 + i;
    fillFn(g, 20, 0, sz0, 34, syTop - 1, sz0 + 1, sTeakDark);
    fillFn(g, 20, syTop, sz0, 34, syTop, sz0 + 1, sTeak);
  }

  // Protective teak stairwell balustrade on 2F (leaving z = 72..94 arrival wide open!)
  g.box(36, FL2_TOP, 36, 37, FL2_TOP + 8, 71, PAL.teakDark);
  g.box(36, FL2_TOP, 36, 75, FL2_TOP + 8, 37, PAL.teakDark);

  // 3. 1F Carved Teak Tariff & Stamp Counter + Brass Ledger Scale + Spice Crates
  fillFn(g, 64, FLOOR1_TOP, 60, 108, FLOOR1_TOP + 10, 68, sTeakDark);
  g.box(63, FLOOR1_TOP + 11, 59, 109, FLOOR1_TOP + 12, 69, PAL.teakLight);
  g.box(84, FLOOR1_TOP + 13, 62, 89, FLOOR1_TOP + 17, 65, PAL.brass, MAT_METAL);
  fillFn(g, 114, FLOOR1_TOP, 26, 126, FLOOR1_TOP + 9, 38, sTeak);
  g.box(102, FLOOR1_TOP, 26, 112, FLOOR1_TOP + 7, 35, PAL.terracotta);

  // Warm 1F Interior Brass Hanging Chandelier
  g.box(84, FL2_SLAB - 10, 52, 86, FL2_SLAB - 1, 54, PAL.iron, MAT_METAL);
  g.box(81, FL2_SLAB - 12, 49, 89, FL2_SLAB - 10, 57, PAL.brass, MAT_METAL);
  g.box(84, FL2_SLAB - 9, 52, 86, FL2_SLAB - 8, 54, PAL.lampGlow, MAT_LAMP);

  // 4. 2F Maritime Chart Archive Drafting Table & Warm Reading Lamp
  fillFn(g, 66, FL2_TOP, 48, 98, FL2_TOP + 9, 64, sTeak);
  g.box(70, FL2_TOP + 10, 51, 94, FL2_TOP + 11, 61, PAL.coralUpper);
  g.box(72, FL2_TOP + 12, 53, 73, FL2_TOP + 15, 54, PAL.brass, MAT_METAL);
  g.box(72, FL2_TOP + 15, 53, 73, FL2_TOP + 16, 54, PAL.lampGlow, MAT_LAMP);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const fg = new VoxelCraftGrid(FINE_W, FINE_H, FINE_D, { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);
  const rawPanes = [];
  const rawCloths = [];

  buildPlinthAndQuay(g);
  buildWallsArcadeQuayAndChimney(g, rawPanes, rawCloths);
  buildSeaBlueRoofAndClocktower(g, rawCloths);
  buildWalkableInteriorAndStaircase(g);

  // Native 6.25cm ArchitecturalRelief & coastal masonry detailing
  const fA = Math.round(A * SCALE); // 20
  const fB = Math.round((B + 1) * SCALE) - 1; // 174
  const fC = Math.round(C * SCALE); // 20
  const fDWall = Math.round((D_WALL + 1) * SCALE) - 1; // 128
  const fMidX = Math.round(MID_X * SCALE); // 97
  const fPlate = Math.round(PLATE_Y * SCALE); // 95
  const fChimZ = Math.round(((CHIM_Z0 + CHIM_Z1) * 0.5) * SCALE); // 65

  // South facade: corner coral piers + main customs portal voussoir arch
  const southFrame = wallFrame(fg, 'front', fDWall);
  steppedPier(southFrame, { center: Math.round(SW_RECESS_X * SCALE) + 3, base: 2, spring: fPlate - 4, half: 3, stone: sQuoin, trim: sVerdigris });
  steppedPier(southFrame, { center: fB - 4, base: 2, spring: fPlate - 4, half: 3, stone: sQuoin, trim: sVerdigris });
  archRing(southFrame, { center: Math.round(((DOOR_X0 + DOOR_X1) * 0.5) * SCALE), spring: 46, radius: 15, thickness: 3, depth: 3, stone: sQuoin, joint: sSeawall });

  // North facade: corner coral piers + harbor-facing stone arch
  const northFrame = wallFrame(fg, 'rear', fC);
  steppedPier(northFrame, { center: fA + 4, base: 2, spring: fPlate - 4, half: 3, stone: sQuoin, trim: sVerdigris });
  steppedPier(northFrame, { center: fB - 4, base: 2, spring: fPlate - 4, half: 3, stone: sQuoin, trim: sVerdigris });
  archRing(northFrame, { center: fMidX, spring: 44, radius: 11, thickness: 2, depth: 2, stone: sQuoin, joint: sSeawall });

  // West facade: verdigris-trimmed chimney stepped buttress & relief arch
  const westFrame = wallFrame(fg, 'left', fA);
  steppedPier(westFrame, { center: fChimZ, base: 2, spring: 68, half: 4, stone: sQuoin, trim: sVerdigris });
  archRing(westFrame, { center: fChimZ, spring: 108, radius: 6, thickness: 2, depth: 2, stone: sQuoin, joint: sVerdigris });

  // East quay facade: corner piers & cargo doorway stone arch
  const eastFrame = wallFrame(fg, 'right', fB);
  steppedPier(eastFrame, { center: fC + 8, base: 2, spring: fPlate - 4, half: 2, stone: sQuoin, trim: sVerdigris });
  steppedPier(eastFrame, { center: fDWall - 8, base: 2, spring: fPlate - 4, half: 2, stone: sQuoin, trim: sVerdigris });
  archRing(eastFrame, { center: Math.round(60 * SCALE), spring: 42, radius: 10, thickness: 2, depth: 2, stone: sQuoin, joint: sSeawall });

  // Fine 6.25cm eave dentil cornice along North & South facades
  for (let fx = fA + 2; fx <= fB - 2; fx += 7) {
    fg.box(fx, fPlate - 2, fC - 2, fx + 2, fPlate, fC - 1, sQuoin);
    fg.box(fx, fPlate - 2, fDWall + 1, fx + 2, fPlate, fDWall + 2, sQuoin);
  }

  // Re-clear South customs portal & West chimney flue
  g.clearBox(DOOR_X0, FLOOR1_TOP + 1, D_WALL - 6, DOOR_X1, DOOR_Y1, D_WALL + 6);
  g.clearBox(FLUE_X0, 12, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);

  ctx.inspectGrid?.(fg, 'root');

  const occ = measureOccupied(fg);
  const bx = (gx) => +((gx * SCALE - occ.cx) * VS).toFixed(4);
  const bz = (gz) => +((gz * SCALE - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([bx(p.gx), ly(p.gy), bz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffd78a,
      })
    )
  );

  const clothParts = Object.freeze(
    rawCloths.map((cp) =>
      Object.freeze({
        position: Object.freeze([bx(cp.gx), ly(cp.gy), bz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin === 'left' ? 'left' : 'top',
        amplitude: cp.amplitude,
        frequency: cp.frequency,
        phase: cp.phase,
      })
    )
  );

  const handle = finish(id, fg, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
  });

  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    const children = handle.object3D.children || [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && buf.materialKey) {
        buf.name = buf.materialKey;
        if (children[i]) {
          children[i].name = buf.materialKey;
        }
      }
    }
    handle.object3D.getObjectByName = (name) => {
      const list = handle.object3D.children || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i] && list[i].name === name) return list[i];
      }
      return null;
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.paletteAccentHex = shadeColorHex(PAL.roofBlueA, 1.0);

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.375,11.125,9.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.859,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.452,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.859,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.452,"z":0,"hx":2.6355,"hz":3.775,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.6555,"z":-1.7465,"hx":2.432,"hz":2.0285,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.6555,"z":2.0485,"hx":2.432,"hz":1.7265,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.452,"z":0,"hx":2.6355,"hz":3.775,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.6555,"z":0,"hx":2.432,"hz":3.775,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.8707,0,-1.7465],[1.1963,0,-1.7465]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.6555,0,-0.5294],[2.6555,0,1.0126]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.8707,4.2,0],[1.1963,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.452,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.6555,0,-1.7465]},{"id":"target_f0_goods_vault","kind":"room","at":[2.6555,0,2.0485]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.452,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.6555,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.859,"z":0,"hx":2.2285,"hz":3.775,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.2485,"z":-2.0485,"hx":2.839,"hz":1.7265,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.2485,"z":1.7465,"hx":2.839,"hz":2.0285,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.859,"z":0,"hx":2.2285,"hz":3.775,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.2485,"z":0,"hx":2.839,"hz":3.775,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.5219,0,-2.0485],[0.5451,0,-2.0485]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.2485,0,-1.0126],[2.2485,0,0.5294]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.5219,4.2,0],[0.5451,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.859,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.2485,0,-2.0485]},{"id":"target_f0_goods_vault","kind":"room","at":[2.2485,0,1.7465]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.859,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.2485,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
