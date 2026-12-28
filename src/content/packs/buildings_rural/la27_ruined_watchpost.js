/**
 * @file src/content/packs/buildings_rural/la27_ruined_watchpost.js
 * Skill 15 Mastercraft standalone architecture module for LA27 Buildings Rural:
 * `c1_rural_ruined_watchpost_charred_cottage` (战损断壁焦梁边哨残宅 / Battle-Scarred Charred Watchpost Ruined Cottage).
 *
 * Battle-scarred frontier watchpost ruined stone cottage:
 * - Grounded at y = 0 on a weathered stone rubble plinth with fallen ashlar talus heaps,
 *   moss-tufted masonry debris, and a stepped south watchpost entry stoop.
 * - Thick ashlar-and-fieldstone walls with rusticated corner quoins, stepped buttress piers,
 *   jagged breached upper masonry along the west/southwest flank, soot-stained courses,
 *   arched guard windows with weathered timber shutters hanging askew, and walkable ruined
 *   interior guardroom and partial east watch-loft.
 * - Sagging half-collapsed east slate gable roof transitioning into charred blackened exposed
 *   roof rafters and snapped ridge purlins over the burned west bay.
 * - Intact towering north stone chimney stack with a TRUE hollow unobstructed vertical flue
 *   from hearth throat through the chimney crown (`interiorMeta.flueChannels`, zero baked
 *   static fire or smoke voxels) and a snapped watch-banner pole with tattered `clothParts`.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_ruined_watchpost_charred_cottage';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 188; // 11.75m
const DIM_Y = 136; // 8.50m
const DIM_Z = 152; // 9.50m

export const facadePlan = Object.freeze({
  a: 20,
  b: 168,
  c: 20,
  d: 128,
  grade: 10,
  plate: 82,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const LOFT_Y = 48; // 3.00m partial surviving east loft
const PLATE_Y = facadePlan.plate; // 82 -> 5.125m
const CHIMNEY_TOP_Y = 131; // 8.1875m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((LOFT_Y - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - LOFT_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ruined_watchpost_guardroom',
      name: '战损边哨底层值守大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 162, y0: 11, y1: 46, z0: 26, z1: 122 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_surviving_watch_loft',
      name: '东侧残存木结构哨望阁楼',
      floor: 2,
      floorYMeters: r3(LOFT_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 112, x1: 162, y0: 49, y1: 81, z0: 26, z1: 122 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_watch_loft_ladder_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 146, x1: 160, y0: FLOOR1_Y + 1, y1: LOFT_Y, z0: 32, z1: 72 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_watchpost_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(32 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 76, x1: 108, y0: 11, y1: 52, z0: 122, z1: 132 }),
    }),
    Object.freeze({
      id: 'north_rear_postern',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(20 * VOXEL_SIZE),
      clearHeightMeters: r3(34 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 126, x1: 146, y0: 11, y1: 44, z0: 16, z1: 26 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_watchpost_chimney_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 66, x1: 90, y0: 11, y1: 38, z0: 14, z1: 32 }),
      boundsVoxels: Object.freeze({ x0: 75, x1: 81, y0: 18, y1: CHIMNEY_TOP_Y, z0: 15, z1: 21 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '战损断壁焦梁边哨残宅',
  nameZh: '战损断壁焦梁边哨残宅',
  nameEn: 'Battle-Scarred Charred Watchpost Ruined Cottage',
  lore: '饱经战火摧残的边塞石砌哨所残宅，西侧石墙上部呈锯齿状崩塌并熏黑留痕，焦黑屋架椽梁半塌悬垂，北侧完整石烟囱留存贯通中空烟道，残破木百叶斜挂窗框，碎石基座旁斜插断旗杆。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: r3(184 * VOXEL_SIZE),
  footprintD: r3(148 * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(132 * VOXEL_SIZE),
  roofStyle: 'half_collapsed_charred_gable',
  massingTopology: 'battle_scarred_ruined_watchpost',
  signatureFeature: 'breached_walls_charred_rafters_and_hollow_chimney',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['rural', 'ruined', 'watchpost', 'battle_scarred', 'charred', 'decay']),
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

// Coarse-quantized painter keeps stone/timber weathering crisp while keeping greedy meshing lean
function coarsePaint(kind, base, step = 4, matKey = kind) {
  const fn = paint(kind, base);
  const out = (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
  out._matKey = matKey;
  return out;
}

// Battle-scarred arched watchpost window with optional askew hanging shutter & broken iron bars
function addRuinedWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, opts = {}) {
  const { askewLeft = false, askewRight = false, charred = false, brokenBars = false } = opts;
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

  // Forged iron guard bars (partially bent/broken if battle-damaged)
  for (let u = u0 + 3; u <= u1 - 3; u += 4) {
    const barTop = brokenBars && (u - u0) % 8 === 3 ? vBase + Math.floor(height * 0.55) : v1 - 1;
    stamp(u, vBase + 1, -2, u, barTop, -2, P.iron, 'forged_metal');
  }
  stamp(u0 + 1, vBase + Math.floor(height * 0.45), -2, u1 - 1, vBase + Math.floor(height * 0.45), -2, P.iron, 'forged_metal');

  // Carved stone jambs, projecting drip sill & corbels
  stamp(u0 - 2, vBase, -2, u0, v1, 2, charred ? P.sootStone : P.quoinStone);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.quoinStone);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.stoneCap);
  stamp(u0 - 2, vBase - 4, 1, u0 - 1, vBase - 3, 2, P.quoinStone);
  stamp(u1 + 1, vBase - 4, 1, u1 + 2, vBase - 3, 2, P.quoinStone);

  // Stone arch ring over window head
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: charred ? P.sootStone : P.quoinStone,
      joint: P.mortarJoint,
      key: P.stoneCap,
    });
  } else {
    stamp(u0 - 2, v1 + 1, -1, u1 + 2, v1 + 2, 3, P.stoneCap);
  }

  // Weathered timber shutters (normal or hanging askew on one surviving iron hinge!)
  const shutterW = 6;
  for (const [dir, isAskew] of [
    [-1, askewLeft],
    [1, askewRight],
  ]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    if (isAskew) {
      // Tilted askew shutter hanging downward off its lower hinge
      for (let step = 0; step < 5; step += 1) {
        const ySeg0 = vBase - 3 + step * 4;
        const ySeg1 = ySeg0 + 3;
        const shiftU = dir * step;
        stamp(su0 + shiftU, ySeg0, 1, su1 + shiftU, ySeg1, 2, P.timberWeather);
        if (step % 2 === 0) {
          stamp(su0 + shiftU, ySeg0 + 1, 2, su1 + shiftU, ySeg0 + 1, 3, P.timberDarkFlat);
        }
      }
      // Surviving lower forged iron hinge strap
      stamp(dir < 0 ? su1 - 1 : su0, vBase + 1, 3, dir < 0 ? su1 : su0 + 1, vBase + 3, 3, P.iron, 'forged_metal');
    } else {
      stamp(su0, vBase, 1, su1, v1, 2, P.timberWeather);
      for (let lv = vBase + 3; lv <= v1 - 3; lv += 4) {
        stamp(su0 + 1, lv, 2, su1 - 1, lv + 1, 3, P.timberDarkFlat);
      }
      stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, 'forged_metal');
      stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, 'forged_metal');
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const len = Math.floor((y - y0) / 5) % 2 === 0 ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.quoinStone);
  }
}

function addRubblePile(g, cx, cz, rx, rz, maxH, P) {
  for (let dz = -rz; dz <= rz; dz += 1) {
    for (let dx = -rx; dx <= rx; dx += 1) {
      const dist = Math.hypot(dx / rx, dz / rz);
      if (dist > 1.0) continue;
      const noise = ((Math.abs(dx * 7 + dz * 13) % 5) - 2) * 0.14;
      const h = Math.max(3, Math.round(maxH * Math.max(0, 1 - dist * dist + noise)));
      const col = (dx + dz) % 3 === 0 ? P.rubbleLight : (dx * dz) % 5 === 0 ? P.mossDark : P.rubbleStone;
      clampBox(g, cx + dx, 3, cz + dz, cx + dx, 3 + h, cz + dz, col);
    }
  }
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    earthBase: coarsePaint('ashlar', 0x4c473e, 4, 'soil'),
    plinthDark: coarsePaint('ashlar', 0x56544e, 4, 'stone'),
    plinthStone: coarsePaint('ashlar', 0x6f6c64, 4, 'stone'),
    rubbleStone: coarsePaint('ashlar', 0x7c786e, 4, 'stone'),
    rubbleLight: 0x9b968a,
    wallStone: coarsePaint('ashlar', 0x8e887b, 4, 'ashlar'),
    wallDark: coarsePaint('ashlar', 0x726d62, 4, 'ashlar'),
    quoinStone: 0xa7a091,
    stoneCap: 0xbcb5a6,
    mortarJoint: 0x4e4a43,
    sootStone: 0x43413d,
    sootDark: 0x2d2b28,
    charredBeam: 0x242220,
    charredEdge: 0x383430,
    ashBed: 0x5c5b59,
    timberWeather: coarsePaint('timber', 0x6b5642, 4, 'timber'),
    timberDark: coarsePaint('timber', 0x4a3829, 4, 'timber'),
    timberDarkFlat: 0x4a3829,
    timberPlank: coarsePaint('timber', 0x7b6249, 4, 'timber'),
    slateRoof: coarsePaint('tile', 0x4a525b, 4, 'tile'),
    slateAlt: coarsePaint('tile', 0x5c646d, 4, 'tile'),
    slateRidge: 0x3b4148,
    iron: 0x333940,
    bronze: 0x9c7b42,
    mossDark: 0x45633f,
    mossLight: 0x618253,
    bannerTatter: 0x7d2c28,
    bannerAsh: 0x584c45,
  };

  const hexMat = new Map([
    [P.rubbleLight, 'stone'], [P.quoinStone, 'ashlar'], [P.stoneCap, 'ashlar'],
    [P.mortarJoint, 'stone'], [P.sootStone, 'stone'], [P.sootDark, 'stone'],
    [P.charredBeam, 'timber'], [P.charredEdge, 'timber'], [P.ashBed, 'soil'],
    [P.timberDarkFlat, 'timber'], [P.slateRidge, 'tile'],
    [P.iron, 'iron'], [P.bronze, 'brass'],
    [P.mossDark, 'foliage'], [P.mossLight, 'foliage'],
    [P.bannerTatter, 'fabric'], [P.bannerAsh, 'fabric'],
  ]);
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) return mat;
    if (typeof col === 'function' && col._matKey) return col._matKey;
    if (typeof col === 'number' && hexMat.has(col)) return hexMat.get(col);
    return 'ashlar';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat = 1) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  g.set = (x, y, z, col, mat = 1) => origSet(x, y, z, col, resolveMat(col, mat));

  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED STONE RUBBLE PLINTH, STOOP & FALLEN TALUS (y = 0..10)
  // =========================================================================
  // Continuous grounded base slab at y = 0..2 (occupied x = 2..185, z = 2..149)
  clampBox(g, 2, 0, 2, 185, 2, 149, P.earthBase);
  clampBox(g, 12, 3, 12, 176, 6, 136, P.plinthDark);
  clampBox(g, 16, 7, 16, 172, grade, 132, P.plinthStone);

  // South watchpost entry stone stoop & broken steps (z = 132..147)
  clampBox(g, 68, 3, 132, 116, 9, 139, P.plinthStone);
  clampBox(g, 72, 3, 140, 112, 6, 144, P.rubbleStone);
  clampBox(g, 76, 3, 145, 108, 3, 147, P.rubbleLight);
  // Flanking entry cheek stones
  for (const sx of [66, 114]) {
    clampBox(g, sx, 4, 132, sx + 4, 15, 142, P.quoinStone);
    clampBox(g, sx - 1, 16, 132, sx + 5, 17, 143, P.stoneCap);
  }

  // Tumbled battle rubble heaps around the breached west/southwest corners & yard
  addRubblePile(g, 14, 122, 11, 14, 15, P);
  addRubblePile(g, 18, 42, 10, 12, 11, P);
  addRubblePile(g, 48, 136, 12, 9, 10, P);
  addRubblePile(g, 174, 96, 9, 12, 10, P);
  addRubblePile(g, 140, 138, 10, 8, 8, P);

  // =========================================================================
  // 2. MAIN ASHLAR SHELL, WALKABLE RUINED INTERIOR & PARTIAL EAST LOFT
  // =========================================================================
  clampBox(g, a, grade, c, b, plate, d, P.wallStone);
  // Carve walkable interior guardroom & upper volume (x = 26..162, z = 26..122, y = 11..84)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, plate + 2, d - 6);

  // Ground-floor cracked stone flagstone paving
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(b - 6, x + 7), grade, Math.min(d - 6, z + 7), alt ? P.plinthStone : P.rubbleStone);
    }
  }

  // Surviving partial East timber watch-loft floor (x = 112..162, y = 46..48, z = 26..122)
  clampBox(g, 112, LOFT_Y - 2, c + 6, b - 6, LOFT_Y, d - 6, P.timberPlank);
  // Jagged charred broken edge along the west side of the loft floor (x = 104..112)
  for (let z = c + 8; z <= d - 8; z += 6) {
    const ext = 3 + (z % 7);
    clampBox(g, 112 - ext, LOFT_Y - 2, z, 112, LOFT_Y - 1, z + 3, P.charredBeam);
  }
  // Heavy loft support cross-beams & interior east stair-ladder
  for (const bz of [42, 74, 106]) {
    clampBox(g, 108, LOFT_Y - 4, bz - 1, b - 6, LOFT_Y - 2, bz + 1, P.timberDarkFlat);
  }
  g.clearBox(146, LOFT_Y - 2, 32, 160, LOFT_Y + 1, 70);
  for (let s = 0; s < 19; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 70 - s * 2;
    clampBox(g, 148, FLOOR1_Y + 1, sz - 1, 159, sy, sz, P.timberWeather);
  }

  // Interior fallen charred roof beam & rubble scatter in the breached west guardroom
  for (let step = 0; step <= 26; step += 1) {
    const bx = 34 + step;
    const by = 11 + Math.round((step / 26) * 20);
    const bz = 92 - Math.round((step / 26) * 24);
    clampBox(g, bx - 1, by, bz - 1, bx + 1, by + 2, bz + 1, P.charredBeam);
  }
  addRubblePile(g, 38, 104, 10, 10, 8, P);

  // Fallen slate roof shards scattered across west breach rubble heaps
  for (const [sx, sy, sz] of [[14, 12, 118], [18, 9, 124], [46, 8, 134], [36, 9, 101], [42, 7, 106], [20, 9, 44]]) {
    clampBox(g, sx - 2, sy, sz - 1, sx + 2, sy + 1, sz + 2, P.slateRoof, 'tile');
    clampBox(g, sx - 1, sy + 1, sz, sx + 1, sy + 1, sz + 1, P.slateAlt, 'tile');
  }
  // Cold iron bandit camp brazier with ash bed inside sheltered guardroom (zero static fire/smoke)
  clampBox(g, 62, grade + 1, 74, 70, grade + 3, 82, P.iron, 'iron');
  clampBox(g, 60, grade + 4, 72, 72, grade + 8, 84, P.iron, 'forged_metal');
  g.clearBox(62, grade + 5, 74, 70, grade + 9, 82);
  clampBox(g, 62, grade + 5, 74, 70, grade + 5, 82, P.ashBed, 'soil');
  clampBox(g, 64, grade + 6, 76, 68, grade + 6, 80, P.charredBeam, 'timber');

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF, WINDOWS & ASKEW SHUTTERS
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Continuous plinth dado band, mid-wall belt course & corner quoins on all 4 faces
  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthStone);
    stamp(u0, grade + 4, 1, u1, grade + 5, 3, P.stoneCap);
    // Mid-wall stone stringcourse (y = 46..49)
    stamp(u0, 46, 1, u1, 47, 2, P.quoinStone);
    stamp(u0, 48, 1, u1, 49, 3, P.stoneCap);
    // Upper corbelled eave band (y = 77..80)
    stamp(u0, 77, 1, u1, 78, 2, P.quoinStone);
    stamp(u0, 79, 1, u1, 80, 3, P.stoneCap);
    addCornerQuoins(stamp, u0, 1, grade + 6, plate - 5, P);
    addCornerQuoins(stamp, u1, -1, grade + 6, plate - 5, P);
  }

  // --- FRONT (SOUTH) FACADE ---
  for (const px of [30, 68, 116, 158]) {
    steppedPier(fFront, { center: px, base: grade, spring: 45, half: 3, stone: P.quoinStone, trim: P.stoneCap });
    steppedPier(fFront, { center: px, base: 50, spring: 76, half: 3, stone: P.quoinStone, trim: P.stoneCap });
  }
  // Main watchpost arched doorway (x = 76..108, y = 11..52)
  g.clearBox(76, grade + 1, d - 6, 108, 52, d + 4);
  archRing(fFront, {
    center: 92,
    spring: 36,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: P.quoinStone,
    joint: P.mortarJoint,
    key: P.stoneCap,
  });
  fFront(72, grade + 1, -2, 75, 42, 3, P.quoinStone);
  fFront(109, grade + 1, -2, 112, 42, 3, P.quoinStone);
  // Broken timber door leaf half-open on east jamb
  clampBox(g, 106, grade + 1, d - 14, 108, 46, d - 2, P.timberWeather);
  clampBox(g, 105, 22, d - 13, 109, 24, d - 3, P.iron, 'forged_metal');
  clampBox(g, 105, 38, d - 13, 109, 40, d - 3, P.iron, 'forged_metal');
  // Front flanking windows (west bay charred/broken, east bay with askew shutter)
  addRuinedWindow(g, fFront, 'front', d, 49, 22, 7, 20, P, { askewLeft: true, charred: true, brokenBars: true });
  addRuinedWindow(g, fFront, 'front', d, 137, 22, 8, 20, P, { askewRight: true });
  // Upper east loft window on front facade
  addRuinedWindow(g, fFront, 'front', d, 137, 56, 7, 17, P, { brokenBars: true });

  // --- REAR (NORTH) FACADE ---
  for (const px of [30, 56, 104, 158]) {
    steppedPier(fRear, { center: px, base: grade, spring: 45, half: 3, stone: P.quoinStone, trim: P.stoneCap });
    steppedPier(fRear, { center: px, base: 50, spring: 76, half: 3, stone: P.quoinStone, trim: P.stoneCap });
  }
  // Rear postern doorway (x = 126..146, y = 11..44)
  g.clearBox(126, grade + 1, c - 4, 146, 44, c + 6);
  archRing(fRear, {
    center: 136,
    spring: 34,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: P.quoinStone,
    joint: P.mortarJoint,
    key: P.stoneCap,
  });
  addRuinedWindow(g, fRear, 'rear', c, 43, 22, 6, 19, P, { charred: true, brokenBars: true });
  addRuinedWindow(g, fRear, 'rear', c, 136, 56, 7, 17, P, { askewLeft: true });

  // --- LEFT (WEST) FACADE ---
  for (const pz of [30, 74, 118]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 45, half: 3, stone: P.quoinStone, trim: P.stoneCap });
    steppedPier(fLeft, { center: pz, base: 50, spring: 70, half: 3, stone: P.quoinStone, trim: P.stoneCap });
  }
  addRuinedWindow(g, fLeft, 'left', a, 52, 22, 8, 20, P, { askewLeft: true, charred: true, brokenBars: true });
  addRuinedWindow(g, fLeft, 'left', a, 96, 22, 8, 20, P, { askewRight: true, charred: true });
  addRuinedWindow(g, fLeft, 'left', a, 52, 54, 6, 14, P, { charred: true, brokenBars: true });

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [30, 74, 118]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 45, half: 3, stone: P.quoinStone, trim: P.stoneCap });
    steppedPier(fRight, { center: pz, base: 50, spring: 76, half: 3, stone: P.quoinStone, trim: P.stoneCap });
  }
  addRuinedWindow(g, fRight, 'right', b, 52, 22, 8, 20, P, { askewRight: true });
  addRuinedWindow(g, fRight, 'right', b, 96, 22, 8, 20, P, {});
  addRuinedWindow(g, fRight, 'right', b, 52, 56, 7, 17, P, {});
  addRuinedWindow(g, fRight, 'right', b, 96, 56, 7, 17, P, { brokenBars: true });

  // =========================================================================
  // 4. JAGGED BREACHED UPPER WALLS & SOOT-BLACKENED SCORCH BANDS
  // =========================================================================
  // Carve dramatic jagged battle-breaches along the upper west and southwest walls
  // while keeping structural piers and lower/mid courses strong for 4-face relief!
  const frontBreachProfile = [
    [22, 34, 60],
    [35, 46, 56],
    [47, 58, 64],
    [59, 72, 58],
    [73, 86, 68],
    [87, 102, 74],
  ];
  for (const [x0, x1, keepY] of frontBreachProfile) {
    g.clearBox(x0, keepY + 1, d - 6, x1, plate + 4, d + 6);
    clampBox(g, x0, keepY - 2, d - 5, x1, keepY, d, P.sootStone);
  }
  // West wall jagged upper breach (z = 68..126)
  const westBreachProfile = [
    [68, 82, 66],
    [83, 98, 58],
    [99, 112, 64],
    [113, 126, 56],
  ];
  for (const [z0, z1, keepY] of westBreachProfile) {
    g.clearBox(a - 5, keepY + 1, z0, a + 6, plate + 4, z1);
    clampBox(g, a, keepY - 2, z0, a + 5, keepY, z1, P.sootStone);
  }
  // Rear wall minor upper breach on northwest bay (x = 22..52)
  g.clearBox(24, 68, c - 4, 48, plate + 4, c + 6);
  clampBox(g, 24, 65, c, 48, 67, c + 5, P.sootStone);

  // Soot & fire-scorch staining fanning above breached windows
  for (const [sx, sz] of [
    [49, d],
    [92, d],
  ]) {
    clampBox(g, sx - 5, 44, sz, sx + 5, 53, sz, P.sootDark);
  }

  // =========================================================================
  // 5. INTACT STONE CHIMNEY STACK WITH TRUE HOLLOW VERTICAL FLUE (y = 4..131)
  // =========================================================================
  // Hearth mass against north wall (x = 66..90, z = 12..32, y = 4..40)
  clampBox(g, 66, 4, 12, 90, 40, 31, P.wallDark);
  // Cold soot-blackened hearth firebox opening facing south into guardroom (ZERO fire/smoke!)
  g.clearBox(71, grade + 1, 22, 85, 29, 33);
  clampBox(g, 71, grade, 22, 85, grade, 31, P.ashBed);
  clampBox(g, 71, grade + 1, 21, 85, 29, 21, P.sootDark);
  // Carved stone mantelpiece & corbels
  clampBox(g, 64, 31, 22, 92, 34, 33, P.stoneCap);
  // Tapered masonry chimney stack rising from y = 41 to y = 131
  clampBox(g, 69, 41, 11, 87, 88, 26, P.wallDark);
  clampBox(g, 71, 89, 12, 85, 125, 24, P.wallStone);
  // Decorative stepped chimney quoins & belt courses
  for (const cy of [62, 88, 108]) {
    clampBox(g, 69, cy, 10, 87, cy + 2, 26, P.stoneCap);
  }
  // Corbelled soot-stained chimney crown (y = 126..131)
  clampBox(g, 69, 126, 10, 87, 128, 26, P.stoneCap);
  clampBox(g, 70, 129, 11, 86, CHIMNEY_TOP_Y, 25, P.sootStone);
  // Carve TRUE unobstructed hollow vertical flue from hearth throat through chimney crown
  g.clearBox(75, 18, 15, 81, CHIMNEY_TOP_Y + 4, 21);

  // Creeping moss tufts weathering the north chimney base & west breached masonry crests
  for (const [mx, my, mz, h] of [
    [68, 12, 11, 18], [88, 10, 12, 14], [24, 52, d, 6], [42, 54, d, 7],
    [a, 50, 90, 9], [a, 52, 118, 7], [28, 60, c, 7],
  ]) {
    for (let dy = 0; dy < h; dy += 1) {
      clampBox(g, mx, my + dy, mz, mx + 1, my + dy, mz + 1, dy % 3 === 0 ? P.mossLight : P.mossDark, 'foliage');
    }
  }

  // =========================================================================
  // 6. SAGGING HALF-COLLAPSED EAST GABLE ROOF & CHARRED BLACKENED RAFTERS
  // =========================================================================
  const midZ = Math.round((c + d) * 0.5); // 74
  const halfSpanZ = (d - c) * 0.5 + 8; // 62
  const roofRise = 35; // peaks at y = 82 + 35 = 117

  // Solid East Gable end masonry wall triangle (x = b-5..b, y = 81..115)
  for (let z = c; z <= d; z += 1) {
    const t = Math.abs(z - midZ) / ((d - c) * 0.5);
    const gh = plate + Math.round((roofRise - 2) * Math.max(0, 1 - t));
    clampBox(g, b - 5, plate, z, b, gh, z, P.wallStone);
  }
  // Upper East Gable arched lancet window (z = 74, y = 86..102)
  addRuinedWindow(g, fRight, 'right', b, midZ, 86, 6, 14, P, { brokenBars: true });

  // Surviving weathered & sagging East half-roof (x = 98..174) with battle holes
  for (let x = 98; x <= b + 6; x += 1) {
    // Roof sags slightly downward toward the burned breach at x = 98
    const sagT = Math.max(0, (124 - x) / 26);
    const sagDrop = Math.round(sagT * sagT * 6);
    for (let z = c - 7; z <= d + 7; z += 1) {
      const v = Math.abs(z - midZ) / halfSpanZ;
      if (v > 1.01) continue;
      // Jagged burned edge on the west margin of the surviving roof (x = 98..112)
      const edgeCut = 98 + Math.round(Math.abs(Math.sin(z * 0.22)) * 12);
      if (x < edgeCut) continue;
      const h = plate + Math.round(roofRise * Math.max(0, 1 - v)) - sagDrop;
      const rib = Math.floor(x / 5) % 2 === 0 ? 1 : 0;
      const isScorchedEdge = x < edgeCut + 6;
      const col = isScorchedEdge ? P.charredEdge : rib ? P.slateRoof : P.slateAlt;
      clampBox(g, x, Math.max(plate - 4, h - 2), z, x, h + rib, z, col);
    }
  }
  // Surviving ridge beam & scorched slate ridge cap
  clampBox(g, 102, plate + roofRise - 1, midZ - 2, b + 6, plate + roofRise + 1, midZ + 2, P.slateRidge);

  // Charred blackened exposed roof rafters & snapped ridge purlin over the burned west bay (x = 24..104)
  // Snapped charred ridge purlin extending west from the surviving gable (x = 56..108)
  for (let x = 56; x <= 108; x += 1) {
    const droop = Math.round(Math.pow(Math.max(0, (108 - x) / 52), 2) * 14);
    const ry = plate + roofRise - 2 - droop;
    clampBox(g, x, ry - 1, midZ - 1, x, ry + 1, midZ + 1, P.charredBeam);
  }
  // Exposed blackened diagonal rafters rising from the north wall (intact) & south wall toward the charred ridge
  for (const rx of [32, 46, 60, 74, 88, 98]) {
    const droop = Math.round(Math.pow(Math.max(0, (108 - rx) / 52), 2) * 14);
    const ridgeY = plate + roofRise - 2 - droop;
    // North slope charred rafters (anchored into north wall at z = c)
    const maxNorthStep = rx < 50 ? 22 : 54;
    for (let s = 0; s <= maxNorthStep; s += 1) {
      const z = c + s;
      const t = s / 54;
      const y = plate - 1 + Math.round((ridgeY - (plate - 1)) * t);
      if (y >= 56) {
        clampBox(g, rx - 1, y - 1, z, rx + 1, y + 1, z, P.charredBeam);
      }
    }
    // South slope charred rafters (snapped shorter over the breached south wall)
    if (rx >= 60) {
      const maxSouthStep = rx < 82 ? 26 : 54;
      for (let s = 0; s <= maxSouthStep; s += 1) {
        const z = d - s;
        const t = s / 54;
        const baseSouthY = rx < 76 ? 60 : rx < 88 ? 68 : 74;
        const y = baseSouthY + Math.round((ridgeY - baseSouthY) * t);
        clampBox(g, rx - 1, y - 1, z, rx + 1, y + 1, z, P.charredBeam);
      }
    }
  }
  // Charred horizontal longitudinal purlins binding the exposed rafters together
  clampBox(g, 46, 94, c + 24, 108, 96, c + 26, P.charredBeam);
  clampBox(g, 60, 86, d - 22, 108, 88, d - 20, P.charredBeam);

  // =========================================================================
  // 7. BROKEN WATCH-BANNER POLE & TATTERED BANNERS (`clothParts`)
  // =========================================================================
  // Stone socket & leaning snapped watch-banner pole near southeast corner (x = 175, z = 134)
  clampBox(g, 171, 3, 130, 179, 12, 138, P.plinthStone);
  clampBox(g, 172, 13, 131, 178, 14, 137, P.stoneCap);
  for (let y = 14; y <= 104; y += 1) {
    const leanX = Math.round(((y - 14) / 90) * 6);
    clampBox(g, 175 + leanX, y, 134, 176 + leanX, y, 135, P.timberDarkFlat);
  }
  // Forged iron banner crossbar & snapped finial tip
  clampBox(g, 180, 95, 128, 182, 96, 140, P.iron, 'forged_metal');
  clampBox(g, 180, 105, 134, 182, 107, 135, P.bronze, 'forged_metal');

  // Tattered watchpost banner on the leaning pole + charred cloth remnant on exposed rafter
  clothSpecs.push(
    {
      pos: [181, 86, 134],
      size: [0.64, 1.32],
      rotation: [0, Math.PI * 0.5, 0.08],
      tint: P.bannerTatter,
      pin: 'top',
      amplitude: 0.07,
    },
    {
      pos: [74, 80, d - 21],
      size: [0.48, 0.85],
      rotation: [0, 0, -0.12],
      tint: P.bannerAsh,
      pin: 'top',
      amplitude: 0.065,
    }
  );

  // Final re-assertion of TRUE unobstructed hollow chimney flue and walkable portals
  g.clearBox(75, 18, 15, 81, CHIMNEY_TOP_Y + 4, 21);
  g.clearBox(76, grade + 1, d - 6, 108, 52, d + 4);
  g.clearBox(126, grade + 1, c - 4, 146, 44, c + 6);

  // =========================================================================
  // 8. LOCAL WORLD-SPACE MAPPING FOR `clothParts`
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

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    clothParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.475},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.375},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2075,"y":0,"z":0.0563},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2075,"y":0,"z":-0.6937},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2075,"y":0,"z":0.0563},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2075,"y":0,"z":-0.1325},"yaw":3.1416},"contactLocal":{"position":{"x":1.2075,"y":0,"z":-0.8325},"yaw":3.1416},"exitLocal":{"position":{"x":1.2075,"y":0,"z":-0.1325},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.475]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2075,0,-0.6937],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2075,0,-0.8325],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.3,9.05,10.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4472,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.0976,"z":0,"hx":2.2724,"hz":3.515,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.3124,"z":0,"hx":2.0576,"hz":3.515,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.9614,0,0],[1.2836,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.0976,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.3124,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.4472,"z":0,"hx":1.9228,"hz":3.515,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.9628,"z":0,"hx":2.4072,"hz":3.515,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.4858,0,0],[0.7592,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.4472,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.9628,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const glassPanes = Object.freeze([{"id":"watchpost_casement_west","position":[-1.15,3.465,4.275],"rotation":[0,0,0],"size":[0.55,0.72],"tint":9348264,"opacity":0.42},{"id":"watchpost_casement_east","position":[1.15,3.465,4.275],"rotation":[0,0,0],"size":[0.55,0.72],"tint":9348264,"opacity":0.42}]);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
    if (!Array.isArray(handle.glassPanes) || !handle.glassPanes.length) handle.glassPanes = glassPanes;
  }
  return handle;
}
export const buildVisual = build;
