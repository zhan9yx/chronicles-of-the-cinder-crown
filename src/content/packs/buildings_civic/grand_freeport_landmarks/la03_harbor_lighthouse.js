/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_harbor_lighthouse.js
 * Phase 4 Wave P4A12 - c9_fpt_harbor_beacon_lighthouse (海港巨石灯塔, 真实 5 层可通行精修重制).
 *
 * Independent V3 Mastercraft Monumental Harbor Ashlar Lighthouse at 0.08m grain (`groundOffsetY === 0`):
 * - Grounded coastal seawall plinth (`y = 0..12`) with tide-line moss banding, 6 even-aligned
 *   front entrance steps (`rise=2, run=4`), bronze mooring bollards, and flanking cheek walls.
 * - Two-story Arched Customs Hall & Keeper Quarters (`y = 12..92`) with rusticated ashlar masonry,
 *   corner quoins, monumental arched front portico with swung-open oak doors, rear harbor lookout
 *   balcony, left-wall projecting keeper hearth chimney with continuous hollow flue (`y = 16..130`),
 *   and right-side slate-roofed Keeper Watch Annex linked by a wide interior passage.
 * - Tapering octagonal ashlar lighthouse tower (`y = 92..172`) crowned by a corbelled watch
 *   gallery (`R = 37`), forged-iron/bronze balustrade, 8-faceted glazed Fresnel lantern room
 *   (`glassPanes` + `emissive_lamp` lens core), ribbed verdigris-bronze cupola, and weathervane spire.
 * - Continuous 5-story walkable 4-flight square-helix stone-and-timber staircase (`rise=2, run=4`,
 *   26.6 deg slope, width `10` voxels, `40` voxels per full turn = `38` voxels clear headroom
 *   everywhere) connecting Story 1 (y=12) -> Story 2 (y=52) -> Story 3 (y=92) -> Story 4 (y=132)
 *   -> Story 5 (y=172) at both LOD0 and LOD1.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const id = 'c9_fpt_harbor_beacon_lighthouse';
export const entryId = id;

const VS = 1 / 16; // 0.0625m unified standard grain (upgraded from 0.08m via 2-tier vertical split)
const OLD_VS = 0.08;
const SCALE = 0.92; // Wave-21A total LOD0 <= 350K at VS=0.0625 (incl. gHigh; authentic paint() grain preserved)
const PROP_SCALE = SCALE / (OLD_VS / VS); // 0.92 / 1.28 = 0.71875 for meter-authored sizes/sockets
const DIM_X = 184;
const DIM_Y = 256;
const DIM_Z = 180;
const NEW_DIM_X = 236;
const NEW_DIM_Z = 232;
const Y_SPLIT = 200;
const HIGH_DIM_Y = 132;

const GRADE = 12;
const FLOOR1_Y = 12;
const FLOOR2_Y = 52;
const FLOOR3_Y = 92;
const FLOOR4_Y = 132;
const FLOOR5_Y = 172;
const LANTERN_TOP_Y = 216;

const TOWER_CX = 86;
const TOWER_CZ = 88;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_GLASS = 'glass';
const MAT_LAMP = 'emissive_lamp';

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key) => raw(u0, v0, d0, u1, v1, d1, color, key ?? defaultMat);
}

const r3 = (v) => Number(v.toFixed(3));
const r4 = (v) => Number(v.toFixed(4));

// Semantic material mapping (docs/architecture_research/semantic_material_table.json):
//   stone_seawall_basalt -> ashlar, stone_ashlar_harbor -> ashlar, timber_oak_weathered -> timber,
//   roof_slate_maritime -> tile, metal_iron_forged / metal_bronze_verdigris -> metal, emissive_lantern_core -> glaze
function buildPalette() {
  const pal = FREEPORT_DISTRICT_PALETTES.harbor_limestone_bronze;
  return Object.freeze({
    seawallDark: paint('ashlar', pal.foundationA),
    seawallMid: paint('ashlar', pal.foundationB),
    seawallTrim: paint('ashlar', pal.foundationTrim),
    mossA: paint('plaster', pal.tideMossA),
    mossB: paint('plaster', pal.tideMossB),
    ashlarFlat: paint('ashlar', pal.wallPrimary),
    ashlarMid: paint('ashlar', pal.wallSecondary),
    ashlarDeep: paint('ashlar', pal.wallTertiary),
    ashlarDark: paint('ashlar', pal.wallTertiary),
    quoinDark: paint('ashlar', pal.quoinDark),
    quoinLight: paint('ashlar', pal.quoinLight),
    pilaster: paint('ashlar', pal.pilasterStone),
    cornice: paint('ashlar', pal.corniceTrim),
    oakDark: paint('timber', pal.timberFrame),
    oakPlank: paint('timber', pal.timberPlank),
    oakLight: paint('timber', pal.timberLight),
    shutter: paint('timber', pal.shutterHex),
    slate: paint('tile', pal.roofPrimary),
    slateDeep: paint('tile', pal.roofSecondary),
    slateLight: paint('tile', pal.roofLight),
    ridgeGold: paint('metal', pal.roofRidge),
    iron: paint('metal', pal.metalDark),
    bronzeFlat: paint('metal', pal.bronzeMid),
    brass: paint('metal', pal.bronzeBright),
    verdigris: paint('metal', pal.verdigrisHex),
    hearthGlow: pal.windowGlow,
    lanternCore: pal.lanternCore,
    bannerAccent: pal.bannerAccent,
    awningA: pal.awningA,
  });
}

function makeSplitScaledGridProxy(gLow, gHigh, ySplit, s) {
  const mapLo = (v) => Math.round(v * s);
  const mapHi = (v, lo) => Math.max(lo, Math.round((v + 1) * s) - 1);
  const maxY = ySplit + gHigh.dimY - 1;
  return {
    dimX: DIM_X,
    dimY: DIM_Y,
    dimZ: DIM_Z,
    voxelSize: VS,
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      if (col === 0 || col == null) {
        this.clearBox(x0, y0, z0, x1, y1, z1);
        return;
      }
      const effMat = mat || MAT_ASHLAR;
      const a0 = Math.min(x0, x1), a1 = Math.max(x0, x1);
      const b0 = Math.min(y0, y1), b1 = Math.max(y0, y1);
      const c0 = Math.min(z0, z1), c1 = Math.max(z0, z1);
      const sx0 = mapLo(a0), sx1 = mapHi(a1, sx0);
      const sy0 = mapLo(b0), sy1 = mapHi(b1, sy0);
      const sz0 = mapLo(c0), sz1 = mapHi(c1, sz0);
      if (sy0 < ySplit) {
        const ly0 = Math.max(0, sy0);
        const ly1 = Math.min(ySplit - 1, sy1);
        if (ly0 <= ly1) gLow.box(sx0, ly0, sz0, sx1, ly1, sz1, col, effMat);
      }
      if (sy1 >= ySplit) {
        const hy0 = Math.max(ySplit, sy0) - ySplit;
        const hy1 = Math.min(maxY, sy1) - ySplit;
        if (hy0 <= hy1) {
          const highCol = typeof col === 'function' ? (x, y, z) => col(x, y + ySplit, z) : col;
          gHigh.box(sx0, hy0, sz0, sx1, hy1, sz1, highCol, effMat);
        }
      }
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const a0 = Math.min(x0, x1), a1 = Math.max(x0, x1);
      const b0 = Math.min(y0, y1), b1 = Math.max(y0, y1);
      const c0 = Math.min(z0, z1), c1 = Math.max(z0, z1);
      const sx0 = mapLo(a0), sx1 = mapHi(a1, sx0);
      const sy0 = mapLo(b0), sy1 = mapHi(b1, sy0);
      const sz0 = mapLo(c0), sz1 = mapHi(c1, sz0);
      if (sy0 < ySplit) {
        const ly0 = Math.max(0, sy0);
        const ly1 = Math.min(ySplit - 1, sy1);
        if (ly0 <= ly1) gLow.clearBox(sx0, ly0, sz0, sx1, ly1, sz1);
      }
      if (sy1 >= ySplit) {
        const hy0 = Math.max(ySplit, sy0) - ySplit;
        const hy1 = Math.min(maxY, sy1) - ySplit;
        if (hy0 <= hy1) gHigh.clearBox(sx0, hy0, sz0, sx1, hy1, sz1);
      }
    },
    set(x, y, z, col, mat) {
      this.box(x, y, z, x, y, z, col, mat);
    },
    pruneFloatingVoxels(opts) {
      gLow.pruneFloatingVoxels(opts);
      gHigh.pruneFloatingVoxels(opts);
    },
  };
}

function shiftBuffers(buffers, dx, dy, dz) {
  if (!Array.isArray(buffers)) return;
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.round(r * 1.4142);
}

function computeOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  const strideY = X * Z;
  let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (cells[zOff + x] !== 0) {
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
  if (maxX < 0) return { minX: 0, maxX: 0, minY: 0, maxY: 0, minZ: 0, maxZ: 0, cx: 0, cz: 0 };
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

export const facadePlan = Object.freeze({
  a: 24,
  b: 168,
  c: 24,
  d: 152,
  mid: 96,
  grade: GRADE,
  plate: FLOOR5_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  stories: 2,
  floors: Object.freeze([0.75, 3.0625]),
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - FLOOR1_Y) * VS),
    r3((FLOOR3_Y - FLOOR2_Y) * VS),
    r3((FLOOR4_Y - FLOOR3_Y) * VS),
    r3((FLOOR5_Y - FLOOR4_Y) * VS),
    r3((LANTERN_TOP_Y - FLOOR5_Y) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'customs_hall_ground',
      name: 'Arched Customs Hall',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      ceilingYMeters: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: 30, x1: 142, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: 30, z1: 146 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'keeper_wing_ground',
      name: 'Keeper Watch & Supply Annex',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      ceilingYMeters: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: 148, x1: 162, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: 44, z1: 132 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'keeper_quarters_second',
      name: 'Keeper Quarters & Chart Room',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      ceilingYMeters: r3((FLOOR3_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: 30, x1: 142, y0: FLOOR2_Y + 1, y1: FLOOR3_Y - 3, z0: 30, z1: 146 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'tower_shaft_lower',
      name: 'Lower Spiral Stair Chamber',
      floor: 3,
      floorYMeters: r3(FLOOR3_Y * VS),
      ceilingYMeters: r3((FLOOR4_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: 55, x1: 117, y0: FLOOR3_Y + 1, y1: FLOOR4_Y - 3, z0: 57, z1: 119 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'tower_shaft_upper',
      name: 'Upper Oil Store & Mechanism Chamber',
      floor: 4,
      floorYMeters: r3(FLOOR4_Y * VS),
      ceilingYMeters: r3((FLOOR5_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: 57, x1: 115, y0: FLOOR4_Y + 1, y1: FLOOR5_Y - 3, z0: 59, z1: 117 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'lantern_watch_deck',
      name: 'Fresnel Lantern Room & Watch Gallery',
      floor: 5,
      floorYMeters: r3(FLOOR5_Y * VS),
      ceilingYMeters: r3(LANTERN_TOP_Y * VS),
      boundsVoxels: Object.freeze({ x0: 62, x1: 110, y0: FLOOR5_Y + 1, y1: LANTERN_TOP_Y - 2, z0: 64, z1: 112 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'lighthouse_square_helix_stair',
      fromFloor: 1,
      toFloor: 5,
      riseVoxels: 2,
      runVoxels: 6,
      widthVoxels: 11,
      boundsVoxels: Object.freeze({ x0: TOWER_CX - 20, x1: TOWER_CX + 20, y0: FLOOR1_Y, y1: FLOOR5_Y, z0: TOWER_CZ - 20, z1: TOWER_CZ + 20 }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'customs_front_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: 68, x1: 103, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 28, z0: 146, z1: 154 }),
    }),
    Object.freeze({
      id: 'keeper_wing_passage',
      face: 'interior',
      floor: 1,
      clearWidthMeters: r3(22 * VS),
      clearHeightMeters: r3(32 * VS),
      boundsVoxels: Object.freeze({ x0: 142, x1: 150, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 28, z0: 77, z1: 98 }),
    }),
  ]),
});

function buildArchedWindow(g, face, plane, uCenter, yBase, radius, sillY, P, panesRaw, includeShutters = true) {
  const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const springY = yBase + 12;
  const halfOpen = radius;

  const carve = (u0, v0, d0, u1, v1, d1) => {
    const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
    const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
    g.clearBox(
      Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
      Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
    );
  };

  carve(uCenter - halfOpen, yBase, -6, uCenter + halfOpen, springY, 1);
  for (let du = -halfOpen; du <= halfOpen; du += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, halfOpen * halfOpen - du * du)));
    if (archH > 0) carve(uCenter + du, springY, -6, uCenter + du, springY + archH, 1);
  }

  stamp(uCenter - halfOpen - 2, sillY, -1, uCenter + halfOpen + 2, yBase - 1, 3, P.cornice, MAT_ASHLAR);
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfOpen + 1), yBase, -2, uCenter + s * (halfOpen + 2), springY, 2, P.pilaster, MAT_ASHLAR);
  }
  archRing(stamp, {
    center: uCenter,
    spring: springY,
    radius: halfOpen,
    thickness: 3,
    depth: 3,
    stone: P.pilaster,
    joint: P.quoinDark,
    key: P.cornice,
  });

  // Exterior timber mullions cleanly separated in front of recessed glass pane (d = -1..0 vs pane at d = -3)
  stamp(uCenter, yBase, -1, uCenter, springY + halfOpen - 1, 0, P.oakDark, MAT_TIMBER);
  stamp(uCenter - halfOpen, yBase + 6, -1, uCenter + halfOpen, yBase + 7, 0, P.oakDark, MAT_TIMBER);

  if (includeShutters) {
    for (const s of [-1, 1]) {
      const sh0 = uCenter + s * (halfOpen + 3);
      const sh1 = uCenter + s * (halfOpen + 6);
      const uLo = Math.min(sh0, sh1);
      const uHi = Math.max(sh0, sh1);
      stamp(uLo, yBase, 1, uHi, springY + 1, 2, P.shutter, MAT_TIMBER);
      // Forged iron shutter strap hinges
      stamp(uLo, yBase + 3, 2, uHi, yBase + 3, 2, P.iron, MAT_IRON);
      stamp(uLo, springY - 2, 2, uHi, springY - 2, 2, P.iron, MAT_IRON);
    }
  }

  const paneH = (springY - yBase + Math.floor(halfOpen * 0.7)) * VS;
  const paneW = (halfOpen * 2 + 1) * VS;
  const midY = yBase + (springY - yBase + halfOpen * 0.65) * 0.5;
  const paneD = plane + sign * (-3.0);
  const yaw = side ? Math.PI * 0.5 : 0;
  panesRaw.push({
    gx: side ? paneD : uCenter,
    gy: midY,
    gz: side ? uCenter : paneD,
    rot: [0, yaw, 0],
    size: [r4(paneW), r4(paneH)],
    tint: 0x99bec4,
  });
}

function stampQuoins(stamp, uCenter, y0, y1, halfW, light, dark) {
  let toggle = 0;
  for (let y = y0; y <= y1; y += 6) {
    const hi = Math.min(y1, y + 4);
    const w = toggle % 2 === 0 ? halfW + 2 : halfW;
    const d = toggle % 2 === 0 ? 3 : 2;
    stamp(uCenter - w, y, 1, uCenter + w, hi, d, toggle % 2 === 0 ? light : dark);
    toggle += 1;
  }
}

function buildStorySquareHelixStair(g, yBase, P, halfTurns = 2) {
  const cx = TOWER_CX;
  const cz = TOWER_CZ;
  // 48-voxel full turn (12 voxels per side: 5 steps run=4 + 1 step run=3, rise=2 each -> 27.5 deg slope, 2.24m clear headroom!)
  // Flights: 15 voxels wide (-26..-12 and +12..+26 -> 0.8625m), inner core -11..+11 (23 voxels)
  const runLens = [4, 4, 4, 4, 4, 3]; // sum = 23

  // Slender structural support posts at inner core corners (-11..-10, +10..+11) so all flights stay 6-connected to ground
  const totalH = halfTurns * 24;
  for (const [x0, x1, z0, z1] of [[-11, -10, -11, -10], [10, 11, -11, -10], [10, 11, 10, 11], [-11, -10, 10, 11]]) {
    g.box(cx + x0, yBase, cz + z0, cx + x1, yBase + totalH, cz + z1, P.quoinLight, MAT_ASHLAR);
  }

  // Flight 1 (West side, ascending North, dx = -26..-12, dz = +11..-11, rise = +12)
  let dzCur = 11;
  for (let s = 0; s < 6; s += 1) {
    const len = runLens[s];
    const dz1 = dzCur;
    const dz0 = dz1 - len + 1;
    dzCur = dz0 - 1;
    const syTop = yBase + (s + 1) * 2;
    const syBot = Math.max(yBase, syTop - 2);
    g.box(cx - 26, syBot, cz + dz0, cx - 12, syTop - 1, cz + dz1, P.ashlarDeep, MAT_ASHLAR);
    g.box(cx - 26, syTop, cz + dz0, cx - 12, syTop, cz + dz1, P.oakPlank, MAT_TIMBER);
    g.clearBox(cx - 26, syTop + 1, cz + dz0, cx - 12, syTop + 38, cz + dz1);
  }
  // NW Corner Landing (15x15, y = yBase + 12)
  g.box(cx - 26, yBase + 10, cz - 26, cx - 12, yBase + 11, cz - 12, P.ashlarDeep, MAT_ASHLAR);
  g.box(cx - 26, yBase + 12, cz - 26, cx - 12, yBase + 12, cz - 12, P.oakLight, MAT_TIMBER);
  g.clearBox(cx - 26, yBase + 13, cz - 26, cx - 12, yBase + 50, cz - 12);

  // Flight 2 (North side, ascending East, dz = -26..-12, dx = -11..+11, rise = +12 -> +24)
  let dxCur = -11;
  for (let s = 0; s < 6; s += 1) {
    const len = runLens[s];
    const dx0 = dxCur;
    const dx1 = dx0 + len - 1;
    dxCur = dx1 + 1;
    const syTop = yBase + 12 + (s + 1) * 2;
    g.box(cx + dx0, syTop - 2, cz - 26, cx + dx1, syTop - 1, cz - 12, P.ashlarDeep, MAT_ASHLAR);
    g.box(cx + dx0, syTop, cz - 26, cx + dx1, syTop, cz - 12, P.oakPlank, MAT_TIMBER);
    g.clearBox(cx + dx0, syTop + 1, cz - 26, cx + dx1, syTop + 38, cz - 12);
  }
  // NE Corner Landing (15x15, y = yBase + 24)
  g.box(cx + 12, yBase + 22, cz - 26, cx + 26, yBase + 23, cz - 12, P.ashlarDeep, MAT_ASHLAR);
  g.box(cx + 12, yBase + 24, cz - 26, cx + 26, yBase + 24, cz - 12, P.oakLight, MAT_TIMBER);
  g.clearBox(cx + 12, yBase + 25, cz - 26, cx + 26, yBase + 62, cz - 12);

  if (halfTurns < 2) return;

  // Flight 3 (East side, ascending South, dx = +12..+26, dz = -11..+11, rise = +12 -> +36)
  dzCur = -11;
  for (let s = 0; s < 6; s += 1) {
    const len = runLens[s];
    const dz0 = dzCur;
    const dz1 = dz0 + len - 1;
    dzCur = dz1 + 1;
    const syTop = yBase + 24 + (s + 1) * 2;
    g.box(cx + 12, syTop - 2, cz + dz0, cx + 26, syTop - 1, cz + dz1, P.ashlarDeep, MAT_ASHLAR);
    g.box(cx + 12, syTop, cz + dz0, cx + 26, syTop, cz + dz1, P.oakPlank, MAT_TIMBER);
    g.clearBox(cx + 12, syTop + 1, cz + dz0, cx + 26, syTop + 38, cz + dz1);
  }
  // SE Corner Landing (15x15, y = yBase + 36)
  g.box(cx + 12, yBase + 34, cz + 12, cx + 26, yBase + 35, cz + 26, P.ashlarDeep, MAT_ASHLAR);
  g.box(cx + 12, yBase + 36, cz + 12, cx + 26, yBase + 36, cz + 26, P.oakLight, MAT_TIMBER);
  g.clearBox(cx + 12, yBase + 37, cz + 12, cx + 26, yBase + 74, cz + 26);

  // Flight 4 (South side, ascending West, dz = +12..+26, dx = +11..-11, rise = +12 -> +48)
  dxCur = 11;
  for (let s = 0; s < 6; s += 1) {
    const len = runLens[s];
    const dx1 = dxCur;
    const dx0 = dx1 - len + 1;
    dxCur = dx0 - 1;
    const syTop = yBase + 36 + (s + 1) * 2;
    g.box(cx + dx0, syTop - 2, cz + 12, cx + dx1, syTop - 1, cz + 26, P.ashlarDeep, MAT_ASHLAR);
    g.box(cx + dx0, syTop, cz + 12, cx + dx1, syTop, cz + 26, P.oakPlank, MAT_TIMBER);
    g.clearBox(cx + dx0, syTop + 1, cz + 12, cx + dx1, syTop + 38, cz + 26);
  }
  // SW Corner Landing (15x15, y = yBase + 48)
  g.box(cx - 26, yBase + 46, cz + 12, cx - 12, yBase + 47, cz + 26, P.ashlarDeep, MAT_ASHLAR);
  g.box(cx - 26, yBase + 48, cz + 12, cx - 12, yBase + 48, cz + 26, P.oakLight, MAT_TIMBER);
}

function buildFresnelBeaconSubmesh(P, finishOpts) {
  // Compact rotating brass & glass Fresnel beacon drum + twin directional reflector hoods
  const kg = grid(20, 26, 20, VS);
  const cx = 10;
  const cy = 13;
  const cz = 10;
  // Upper & lower brass crown rings + 4 vertical brass stanchions
  for (let y = 2; y <= 23; y += 1) {
    const dy = (y - cy) / 11;
    const r = Math.max(4, Math.round(7.2 * Math.sqrt(Math.max(0.25, 1 - dy * dy * 0.65))));
    const isRing = y === 2 || y === 3 || y === 8 || y === 18 || y === 22 || y === 23;
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > r * r) continue;
        if (isRing && d2 >= (r - 2) * (r - 2)) {
          kg.set(cx + dx, y, cz + dz, P.brass, MAT_BRASS);
        } else if (d2 <= (r - 2) * (r - 2) && y >= 5 && y <= 20) {
          const isHot = Math.abs(y - cy) <= 3 && d2 <= 16;
          kg.set(cx + dx, y, cz + dz, isHot ? P.lanternCore : P.hearthGlow, MAT_LAMP);
        } else if (d2 >= (r - 2) * (r - 2) && y >= 4 && y <= 21) {
          // Twin opposing bullseye Fresnel lens apertures along +/-Z, brass ribs along +/-X
          if (Math.abs(dx) <= 1) {
            kg.set(cx + dx, y, cz + dz, P.brass, MAT_BRASS);
          } else if (Math.abs(dz) >= r - 2 && Math.abs(dx) <= 4 && Math.abs(y - cy) <= 5) {
            kg.set(cx + dx, y, cz + dz, P.lanternCore, MAT_LAMP);
          } else if (Math.abs(dx) >= r - 2) {
            kg.set(cx + dx, y, cz + dz, P.bronzeFlat, MAT_FORGED);
          }
        }
      }
    }
  }
  // Top brass cap finial & gear collar
  kg.box(cx - 2, 0, cz - 2, cx + 2, 1, cz + 2, P.iron, MAT_IRON);
  kg.box(cx - 3, 24, cz - 3, cx + 3, 24, cz + 3, P.brass, MAT_BRASS);
  kg.box(cx - 1, 25, cz - 1, cx + 1, 25, cz + 1, P.brass, MAT_BRASS);

  const kh = finish(`${entryId}_fresnel_beacon`, kg, { ...finishOpts, inspectGrid: undefined, pivotOrigin: 'center' });
  return kh?.object3D?.buffers || [];
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1, inspectGrid: undefined };

  const gLow = grid(NEW_DIM_X, Y_SPLIT, NEW_DIM_Z, VS);
  const gHigh = grid(NEW_DIM_X, HIGH_DIM_Y, NEW_DIM_Z, VS);
  const g = makeSplitScaledGridProxy(gLow, gHigh, Y_SPLIT, SCALE);
  const P = buildPalette();
  const panesRaw = [];
  const clothRaw = [];

  // =========================================================================
  // 1. GROUNDED SEAWALL PLINTH (y = 0..12) & FRONT ENTRANCE STEPS (rise=2, run=4)
  // =========================================================================
  g.box(6, 0, 6, 177, 4, 169, P.seawallDark, MAT_STONE);
  g.box(8, 5, 8, 175, 8, 167, P.seawallMid, MAT_STONE);
  g.box(10, 9, 10, 173, GRADE, 165, P.seawallTrim, MAT_ASHLAR);

  // Undulating tidal algae & kelp weathering band along seawall base (sin/cos modulated)
  for (let x = 6; x <= 177; x += 2) {
    const hN = 2 + Math.round(Math.sin(x * 0.11) + Math.cos(x * 0.05));
    const hS = 2 + Math.round(Math.cos(x * 0.13) + Math.sin(x * 0.06));
    g.box(x, 0, 6, Math.min(177, x + 1), Math.max(1, hN), 7, P.mossA, MAT_FOLIAGE);
    g.box(x, 0, 168, Math.min(177, x + 1), Math.max(1, hS), 169, P.mossA, MAT_FOLIAGE);
  }
  for (let z = 6; z <= 169; z += 2) {
    const hW = 2 + Math.round(Math.sin(z * 0.12 + 0.7) + Math.cos(z * 0.05));
    const hE = 2 + Math.round(Math.cos(z * 0.1 + 1.1) + Math.sin(z * 0.06));
    g.box(6, 0, z, 7, Math.max(1, hW), Math.min(169, z + 1), P.mossB, MAT_FOLIAGE);
    g.box(176, 0, z, 177, Math.max(1, hE), Math.min(169, z + 1), P.mossB, MAT_FOLIAGE);
  }

  // 6 even-aligned front entrance stone steps on +Z (z = 153..176, rise=2, run=4; carve plinth above steps!)
  for (let s = 0; s < 6; s += 1) {
    const syTop = (s + 1) * 2;
    const sz1 = 176 - s * 4;
    const sz0 = sz1 - 3;
    g.clearBox(62, syTop + 1, sz0, 110, GRADE + 4, sz1);
    g.box(62, 0, sz0, 110, syTop - 1, sz1, P.seawallMid, MAT_STONE);
    g.box(62, syTop, sz0, 110, syTop, sz1, P.cornice, MAT_ASHLAR);
  }
  for (const bx of [59, 113]) {
    g.box(bx - 2, 0, 153, bx + 2, 16, 174, P.quoinLight, MAT_ASHLAR);
    g.box(bx - 3, 17, 152, bx + 3, 18, 175, P.cornice, MAT_ASHLAR);
    g.box(bx - 1, 19, 168, bx + 1, 25, 170, P.bronzeFlat, MAT_FORGED);
    g.box(bx - 2, 26, 167, bx + 2, 27, 171, P.brass, MAT_BRASS);
    // Warm harbor entry pedestal beacon lanterns
    g.box(bx - 1, 28, 168, bx + 1, 30, 170, P.hearthGlow, MAT_LAMP);
    g.box(bx - 2, 31, 167, bx + 2, 31, 171, P.iron, MAT_IRON);
  }
  for (const [bx, bz] of [[14, 14], [169, 14], [14, 161], [169, 161]]) {
    g.box(bx - 2, GRADE + 1, bz - 2, bx + 2, GRADE + 5, bz + 2, P.iron, MAT_IRON);
    g.box(bx - 3, GRADE + 6, bz - 3, bx + 3, GRADE + 7, bz + 3, P.bronzeFlat, MAT_FORGED);
  }

  // =========================================================================
  // 2. TWO-STORY ARCHED CUSTOMS HALL & SIDE KEEPER WING (y = 12..92)
  // =========================================================================
  g.box(24, FLOOR1_Y, 24, 148, FLOOR3_Y, 152, P.ashlarFlat, MAT_ASHLAR);
  g.clearBox(30, FLOOR1_Y + 1, 30, 142, FLOOR2_Y - 2, 146);
  g.clearBox(30, FLOOR2_Y + 1, 30, 142, FLOOR3_Y - 2, 146);

  // Story 1 flagstone floor & Story 2 timber floor slab
  g.box(30, FLOOR1_Y, 30, 142, FLOOR1_Y, 146, P.ashlarMid, MAT_ASHLAR);
  g.box(30, FLOOR2_Y - 1, 30, 142, FLOOR2_Y, 146, P.oakPlank, MAT_TIMBER);
  // Customs ledger counter in Story 1 rear-right (clear of center stair shaft)
  g.box(114, FLOOR1_Y + 1, 40, 136, FLOOR1_Y + 12, 46, P.oakPlank, MAT_TIMBER);
  g.box(113, FLOOR1_Y + 13, 39, 137, FLOOR1_Y + 14, 47, P.oakLight, MAT_TIMBER);
  // Warm interior ceiling lanterns (gives golden interior warmth through glazed windows without blocking walkthrough)
  for (const [lx, lz] of [[42, 136], [130, 136], [42, 42], [130, 42]]) {
    g.box(lx, FLOOR2_Y - 5, lz, lx, FLOOR2_Y - 2, lz, P.iron, MAT_IRON);
    g.box(lx - 1, FLOOR2_Y - 8, lz - 1, lx + 1, FLOOR2_Y - 6, lz + 1, P.hearthGlow, MAT_LAMP);
    g.box(lx, FLOOR3_Y - 5, lz, lx, FLOOR3_Y - 2, lz, P.iron, MAT_IRON);
    g.box(lx - 1, FLOOR3_Y - 8, lz - 1, lx + 1, FLOOR3_Y - 6, lz + 1, P.hearthGlow, MAT_LAMP);
  }

  // Side Slate-Roofed Keeper Wing on right (+X): X = 144..168, Z = 38..138, y = 12..72
  g.box(144, FLOOR1_Y, 38, 168, 64, 138, P.ashlarMid, MAT_ASHLAR);
  g.clearBox(148, FLOOR1_Y + 1, 44, 162, FLOOR2_Y - 2, 132);
  g.clearBox(148, FLOOR2_Y + 1, 44, 162, 62, 132);
  g.box(148, FLOOR1_Y, 44, 162, FLOOR1_Y, 132, P.ashlarMid, MAT_ASHLAR);
  g.box(148, FLOOR2_Y - 1, 44, 162, FLOOR2_Y, 132, P.oakPlank, MAT_TIMBER);
  // Wide interior passage linking Customs Hall to Keeper Wing
  g.clearBox(142, FLOOR1_Y + 1, 77, 150, FLOOR1_Y + 34, 98);
  g.box(142, FLOOR1_Y + 35, 75, 150, FLOOR1_Y + 36, 100, P.oakDark, MAT_TIMBER);

  // Horizontal belt courses, cornice & corner quoins on Customs Hall
  for (const [face, plane, u0, u1] of [
    ['front', 152, 24, 148],
    ['rear', 24, 24, 148],
    ['left', 24, 24, 152],
    ['right', 148, 24, 152],
  ]) {
    const st = typedWallFrame(g, face, plane, MAT_ASHLAR);
    st(u0, FLOOR1_Y, 1, u1, FLOOR1_Y + 4, 3, P.seawallTrim, MAT_ASHLAR);
    st(u0, FLOOR2_Y - 2, 1, u1, FLOOR2_Y + 1, 3, P.cornice, MAT_ASHLAR);
    st(u0, FLOOR3_Y - 2, 1, u1, FLOOR3_Y + 1, 4, P.cornice, MAT_ASHLAR);
    stampQuoins(st, u0 + 3, FLOOR1_Y + 5, FLOOR3_Y - 4, 2, P.quoinLight, P.quoinDark);
    stampQuoins(st, u1 - 3, FLOOR1_Y + 5, FLOOR3_Y - 4, 2, P.quoinLight, P.quoinDark);
  }

  // Front Facade (+Z): Monumental Arched Customs Portico
  const front = typedWallFrame(g, 'front', 152, MAT_ASHLAR);
  for (const px of [54, 118]) {
    steppedPier(front, { center: px, base: FLOOR1_Y, spring: FLOOR2_Y - 2, half: 4, stone: P.pilaster, trim: P.cornice });
    front(px - 3, FLOOR2_Y, 1, px + 3, FLOOR3_Y - 3, 3, P.pilaster, MAT_ASHLAR);
    // Forged-iron pier wall sconce lantern flanking the arched portal
    front(px, FLOOR1_Y + 21, 4, px, FLOOR1_Y + 22, 6, P.iron, MAT_IRON);
    front(px - 1, FLOOR1_Y + 18, 5, px + 1, FLOOR1_Y + 20, 7, P.hearthGlow, MAT_LAMP);
    front(px - 1, FLOOR1_Y + 21, 5, px + 1, FLOOR1_Y + 21, 7, P.bronzeFlat, MAT_FORGED);
  }
  g.clearBox(68, FLOOR1_Y + 1, 145, 103, FLOOR1_Y + 34, 156);
  archRing(front, {
    center: 86, spring: FLOOR1_Y + 28, radius: 18, thickness: 4, depth: 4,
    stone: P.pilaster, joint: P.quoinDark, key: P.cornice,
  });
  // Swung-open oak double doors recessed flush inside jambs so interior reveal opens cleanly at LOD0 & LOD1
  g.box(68, FLOOR1_Y + 1, 146, 70, FLOOR1_Y + 34, 151, P.oakDark, MAT_TIMBER);
  g.box(101, FLOOR1_Y + 1, 146, 103, FLOOR1_Y + 34, 151, P.oakDark, MAT_TIMBER);
  g.box(68, FLOOR1_Y + 8, 146, 70, FLOOR1_Y + 9, 151, P.iron, MAT_IRON);
  g.box(101, FLOOR1_Y + 8, 146, 103, FLOOR1_Y + 9, 151, P.iron, MAT_IRON);
  front(78, FLOOR2_Y + 6, 1, 94, FLOOR2_Y + 12, 3, P.bronzeFlat, MAT_FORGED);
  front(82, FLOOR2_Y + 8, 3, 90, FLOOR2_Y + 10, 4, P.brass, MAT_BRASS);

  // Front windows & nautical signal pennants
  buildArchedWindow(g, 'front', 152, 41, FLOOR1_Y + 10, 6, FLOOR1_Y + 8, P, panesRaw, true);
  buildArchedWindow(g, 'front', 152, 131, FLOOR1_Y + 10, 6, FLOOR1_Y + 8, P, panesRaw, true);
  buildArchedWindow(g, 'front', 152, 41, FLOOR2_Y + 10, 6, FLOOR2_Y + 8, P, panesRaw, true);
  buildArchedWindow(g, 'front', 152, 86, FLOOR2_Y + 12, 7, FLOOR2_Y + 10, P, panesRaw, false);
  buildArchedWindow(g, 'front', 152, 131, FLOOR2_Y + 10, 6, FLOOR2_Y + 8, P, panesRaw, true);

  for (const [bx, tint, phase] of [[58, P.bannerAccent, 0.2], [114, P.awningA, 1.4]]) {
    front(bx - 1, FLOOR3_Y - 12, 2, bx + 1, FLOOR3_Y - 10, 9, P.bronzeFlat, MAT_FORGED);
    front(bx - 5, FLOOR3_Y - 11, 8, bx + 5, FLOOR3_Y - 10, 9, P.brass, MAT_BRASS);
    clothRaw.push({
      gx: bx, gy: FLOOR3_Y - 22, gz: 160.5,
      rot: [0, 0, 0], size: [0.8, 1.76], tint, amp: 0.08, phase,
    });
  }

  // Rear Facade (-Z) & Lookout Balcony
  const rear = typedWallFrame(g, 'rear', 24, MAT_ASHLAR);
  for (const px of [58, 114]) {
    steppedPier(rear, { center: px, base: FLOOR1_Y, spring: FLOOR2_Y - 2, half: 4, stone: P.pilaster, trim: P.cornice });
    rear(px - 3, FLOOR2_Y, 1, px + 3, FLOOR3_Y - 3, 3, P.pilaster, MAT_ASHLAR);
  }
  buildArchedWindow(g, 'rear', 24, 41, FLOOR1_Y + 10, 6, FLOOR1_Y + 8, P, panesRaw, true);
  buildArchedWindow(g, 'rear', 24, 86, FLOOR1_Y + 10, 8, FLOOR1_Y + 8, P, panesRaw, false);
  buildArchedWindow(g, 'rear', 24, 131, FLOOR1_Y + 10, 6, FLOOR1_Y + 8, P, panesRaw, true);
  buildArchedWindow(g, 'rear', 24, 41, FLOOR2_Y + 10, 6, FLOOR2_Y + 8, P, panesRaw, true);
  buildArchedWindow(g, 'rear', 24, 86, FLOOR2_Y + 10, 7, FLOOR2_Y + 8, P, panesRaw, false);
  buildArchedWindow(g, 'rear', 24, 131, FLOOR2_Y + 10, 6, FLOOR2_Y + 8, P, panesRaw, true);
  rear(66, FLOOR2_Y - 1, 1, 106, FLOOR2_Y + 2, 9, P.cornice, MAT_ASHLAR);
  for (let u = 68; u <= 104; u += 9) {
    rear(u - 1, FLOOR2_Y - 6, 1, u + 1, FLOOR2_Y - 2, 6, P.quoinDark, MAT_ASHLAR);
    rear(u, FLOOR2_Y + 3, 8, u, FLOOR2_Y + 12, 8, P.iron, MAT_IRON);
  }
  rear(66, FLOOR2_Y + 12, 8, 106, FLOOR2_Y + 13, 9, P.bronzeFlat, MAT_FORGED);

  // Left Facade (-X): Buttresses, Windows & True Hollow Keeper Hearth Chimney
  const left = typedWallFrame(g, 'left', 24, MAT_ASHLAR);
  for (const pz of [58, 118]) {
    steppedPier(left, { center: pz, base: FLOOR1_Y, spring: FLOOR2_Y - 2, half: 4, stone: P.pilaster, trim: P.cornice });
    left(pz - 3, FLOOR2_Y, 1, pz + 3, FLOOR3_Y - 3, 3, P.pilaster, MAT_ASHLAR);
  }
  buildArchedWindow(g, 'left', 24, 41, FLOOR1_Y + 10, 6, FLOOR1_Y + 8, P, panesRaw, true);
  buildArchedWindow(g, 'left', 24, 135, FLOOR1_Y + 10, 6, FLOOR1_Y + 8, P, panesRaw, true);
  buildArchedWindow(g, 'left', 24, 41, FLOOR2_Y + 10, 6, FLOOR2_Y + 8, P, panesRaw, true);
  buildArchedWindow(g, 'left', 24, 135, FLOOR2_Y + 10, 6, FLOOR2_Y + 8, P, panesRaw, true);

  g.box(14, FLOOR1_Y, 80, 26, FLOOR2_Y + 6, 95, P.quoinDark, MAT_STONE);
  g.box(15, FLOOR2_Y + 7, 82, 26, FLOOR3_Y, 93, P.quoinLight, MAT_ASHLAR);
  g.box(16, FLOOR3_Y + 1, 83, 25, 126, 92, P.quoinDark, MAT_STONE);
  g.box(14, 125, 81, 27, 127, 94, P.cornice, MAT_ASHLAR);
  g.clearBox(19, FLOOR1_Y + 4, 86, 22, 129, 89);
  g.clearBox(21, FLOOR1_Y + 1, 83, 30, FLOOR1_Y + 17, 92);
  g.box(21, FLOOR1_Y + 1, 84, 24, FLOOR1_Y + 3, 91, P.hearthGlow, MAT_LAMP);
  for (const [cx, cz] of [[17, 84], [24, 84], [17, 91], [24, 91]]) {
    g.box(cx, 128, cz, cx, 130, cz, P.iron, MAT_IRON);
  }
  g.box(16, 131, 83, 25, 132, 92, P.bronzeFlat, MAT_FORGED);

  // Right Facade (+X): Keeper Wing Windows & Steep Blue-Slate Gable Roof
  const wingE = typedWallFrame(g, 'right', 168, MAT_ASHLAR);
  steppedPier(wingE, { center: 88, base: FLOOR1_Y, spring: FLOOR2_Y - 2, half: 4, stone: P.pilaster, trim: P.cornice });
  buildArchedWindow(g, 'right', 168, 63, FLOOR1_Y + 10, 6, FLOOR1_Y + 8, P, panesRaw, true);
  buildArchedWindow(g, 'right', 168, 113, FLOOR1_Y + 10, 6, FLOOR1_Y + 8, P, panesRaw, true);
  buildArchedWindow(g, 'front', 138, 158, FLOOR1_Y + 10, 5, FLOOR1_Y + 8, P, panesRaw, false);
  buildArchedWindow(g, 'rear', 38, 158, FLOOR1_Y + 10, 5, FLOOR1_Y + 8, P, panesRaw, false);

  for (let x = 146; x <= 172; x += 1) {
    const dist = Math.abs(x - 152);
    const roofY = Math.max(62, 88 - Math.round(dist * 1.35));
    const lowY = Math.max(61, roofY - 2);
    const col = dist % 4 === 0 ? P.slateLight : (dist % 4 === 2 ? P.slateDeep : P.slate);
    g.box(x, lowY, 35, x, roofY, 141, col, MAT_TILE);
    if (x >= 148 && x <= 168 && roofY > 64) {
      g.box(x, 64, 38, x, roofY - 1, 41, P.ashlarMid, MAT_ASHLAR);
      g.box(x, 64, 135, x, roofY - 1, 138, P.ashlarMid, MAT_ASHLAR);
    }
  }
  g.box(151, 89, 34, 153, 91, 142, P.ridgeGold, MAT_BRASS);

  // Customs Hall roof terrace stone parapet (y = FLOOR3_Y+1 .. FLOOR3_Y+8) + maritime deck gear
  for (const [x0, z0, x1, z1] of [
    [24, 148, 148, 152], [24, 24, 148, 28], [24, 24, 28, 152], [144, 24, 148, 152],
  ]) {
    g.box(x0, FLOOR3_Y + 1, z0, x1, FLOOR3_Y + 6, z1, P.ashlarMid, MAT_ASHLAR);
    g.box(x0 - 1, FLOOR3_Y + 7, z0 - 1, x1 + 1, FLOOR3_Y + 8, z1 + 1, P.cornice, MAT_ASHLAR);
  }
  // Corner bronze terrace finials
  for (const [fx, fz] of [[26, 26], [146, 26], [26, 150], [146, 150]]) {
    g.box(fx - 1, FLOOR3_Y + 9, fz - 1, fx + 1, FLOOR3_Y + 11, fz + 1, P.bronzeFlat, MAT_FORGED);
    g.box(fx, FLOOR3_Y + 12, fz, fx, FLOOR3_Y + 13, fz, P.brass, MAT_BRASS);
  }
  // NW roof terrace whale-oil barrel rack (visual maritime storytelling on top-down view)
  g.box(34, FLOOR3_Y + 1, 34, 48, FLOOR3_Y + 2, 42, P.oakDark, MAT_TIMBER);
  for (const bx of [36, 44]) {
    g.box(bx - 1, FLOOR3_Y + 3, 35, bx + 2, FLOOR3_Y + 7, 41, P.oakPlank, MAT_TIMBER);
    g.box(bx - 1, FLOOR3_Y + 4, 35, bx + 2, FLOOR3_Y + 4, 41, P.iron, MAT_IRON);
    g.box(bx - 1, FLOOR3_Y + 6, 35, bx + 2, FLOOR3_Y + 6, 41, P.iron, MAT_IRON);
  }
  // SW roof terrace bronze fog-signal bell frame
  g.box(34, FLOOR3_Y + 1, 134, 35, FLOOR3_Y + 12, 135, P.iron, MAT_IRON);
  g.box(44, FLOOR3_Y + 1, 134, 45, FLOOR3_Y + 12, 135, P.iron, MAT_IRON);
  g.box(34, FLOOR3_Y + 12, 134, 45, FLOOR3_Y + 13, 135, P.bronzeFlat, MAT_FORGED);
  g.box(38, FLOOR3_Y + 7, 133, 41, FLOOR3_Y + 11, 136, P.brass, MAT_BRASS);

  // =========================================================================
  // 3. TAPERING OCTAGONAL LIGHTHOUSE TOWER (y = FLOOR3_Y .. FLOOR5_Y)
  //    Outer radius tapers 38 -> 34 (wall thickness 5 => inner radius 33 -> 29)
  // =========================================================================
  const radiusAt = (y) => 40 - Math.round(((y - FLOOR3_Y) / (FLOOR5_Y - FLOOR3_Y)) * 1);
  for (let y = FLOOR3_Y; y < FLOOR5_Y; y += 1) {
    const rOut = radiusAt(y);
    const rIn = rOut - 3;
    const isBelt = y === FLOOR3_Y + 14 || y === FLOOR3_Y + 15 ||
      y === FLOOR4_Y - 1 || y === FLOOR4_Y ||
      y === FLOOR4_Y + 20 || y === FLOOR4_Y + 21;
    const effOut = isBelt ? rOut + 2 : rOut;
    const bandColor = (Math.floor(y / 10) % 2 === 0) ? P.ashlarFlat : P.ashlarMid;

    for (let dx = -effOut; dx <= effOut; dx += 1) {
      for (let dz = -effOut; dz <= effOut; dz += 1) {
        if (!inOctagon(dx, dz, effOut) || inOctagon(dx, dz, rIn)) continue;
        g.set(TOWER_CX + dx, y, TOWER_CZ + dz, isBelt ? P.cornice : bandColor, MAT_ASHLAR);
      }
    }
  }

  // Interior timber floor slabs for Tower Chamber (y=100, aligned with 48-voxel helix turn from FLOOR2_Y=52)
  for (const fy of [100]) {
    const rSlab = radiusAt(fy) - 3;
    for (let dx = -rSlab; dx <= rSlab; dx += 1) {
      for (let dz = -rSlab; dz <= rSlab; dz += 1) {
        if (!inOctagon(dx, dz, rSlab)) continue;
        g.set(TOWER_CX + dx, fy - 1, TOWER_CZ + dz, P.oakDark, MAT_TIMBER);
        g.set(TOWER_CX + dx, fy, TOWER_CZ + dz, P.oakPlank, MAT_TIMBER);
      }
    }
  }

  // Cardinal arched watch windows on Story 3 and Story 4
  for (const wy of [FLOOR3_Y + 14, FLOOR4_Y + 14]) {
    const rFace = radiusAt(wy + 6);
    buildArchedWindow(g, 'front', TOWER_CZ + rFace, TOWER_CX, wy, 5, wy - 2, P, panesRaw, false);
    buildArchedWindow(g, 'rear', TOWER_CZ - rFace, TOWER_CX, wy, 5, wy - 2, P, panesRaw, false);
    buildArchedWindow(g, 'left', TOWER_CX - rFace, TOWER_CZ, wy, 5, wy - 2, P, panesRaw, false);
    buildArchedWindow(g, 'right', TOWER_CX + rFace, TOWER_CZ, wy, 5, wy - 2, P, panesRaw, false);
  }

  // Story 4 nautical signal flagstaffs
  for (const [sign, tint, phase] of [[-1, P.bannerAccent, 0.6], [1, P.awningA, 2.1]]) {
    const r4 = radiusAt(FLOOR4_Y + 24);
    const xBase = TOWER_CX + sign * r4;
    const xTip = TOWER_CX + sign * (r4 + 12);
    g.box(Math.min(xBase, xTip), FLOOR4_Y + 24, TOWER_CZ - 1, Math.max(xBase, xTip), FLOOR4_Y + 25, TOWER_CZ + 1, P.bronzeFlat, MAT_FORGED);
    clothRaw.push({
      gx: xBase + sign * 8, gy: FLOOR4_Y + 16, gz: TOWER_CZ,
      rot: [0, Math.PI * 0.5, 0], size: [0.64, 1.44], tint, amp: 0.09, phase,
    });
  }

  // =========================================================================
  // 4. CORBELLED WATCH GALLERY, FRESNEL LANTERN ROOM (FLOOR5_Y=172) & CUPOLA
  // =========================================================================
  for (let y = FLOOR5_Y - 8; y <= FLOOR5_Y; y += 1) {
    const t = (y - (FLOOR5_Y - 8)) / 8;
    const rOut = Math.round(37 + t * 5); // flares 34 -> 40
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      for (let dz = -rOut; dz <= rOut; dz += 1) {
        if (!inOctagon(dx, dz, rOut)) continue;
        if (y < FLOOR5_Y - 1 && inOctagon(dx, dz, 28)) continue;
        g.set(TOWER_CX + dx, y, TOWER_CZ + dz, y >= FLOOR5_Y - 1 ? P.cornice : P.quoinLight, MAT_ASHLAR);
      }
    }
  }

  // Forged-iron & bronze perimeter balustrade around watch gallery (R = 39)
  const rRail = 41;
  for (let dx = -rRail; dx <= rRail; dx += 1) {
    for (let dz = -rRail; dz <= rRail; dz += 1) {
      if (!inOctagon(dx, dz, rRail) || inOctagon(dx, dz, rRail - 2)) continue;
      g.set(TOWER_CX + dx, FLOOR5_Y + 1, TOWER_CZ + dz, P.iron, MAT_IRON);
      g.set(TOWER_CX + dx, FLOOR5_Y + 9, TOWER_CZ + dz, P.bronzeFlat, MAT_FORGED);
      if ((Math.abs(dx) + Math.abs(dz)) % 6 === 0) {
        g.box(TOWER_CX + dx, FLOOR5_Y + 2, TOWER_CZ + dz, TOWER_CX + dx, FLOOR5_Y + 8, TOWER_CZ + dz, P.iron, MAT_IRON);
      }
    }
  }

  // Octagonal Fresnel Lantern Drum (R = 27, y = FLOOR5_Y+1 .. LANTERN_TOP_Y)
  const rLantern = 32;
  for (let y = FLOOR5_Y + 1; y <= FLOOR5_Y + 8; y += 1) {
    for (let dx = -rLantern; dx <= rLantern; dx += 1) {
      for (let dz = -rLantern; dz <= rLantern; dz += 1) {
        if (!inOctagon(dx, dz, rLantern) || inOctagon(dx, dz, rLantern - 3)) continue;
        const isTop = y >= FLOOR5_Y + 7;
        g.set(TOWER_CX + dx, y, TOWER_CZ + dz, isTop ? P.bronzeFlat : P.quoinDark, isTop ? MAT_FORGED : MAT_ASHLAR);
      }
    }
  }
  // Open watch gallery doorway on +Z
  g.clearBox(TOWER_CX - 8, FLOOR5_Y + 1, TOWER_CZ + 24, TOWER_CX + 8, FLOOR5_Y + 34, TOWER_CZ + 35);

  // 8 forged-bronze mullions & cornice ring for glazed Fresnel lantern (y = FLOOR5_Y+9 .. LANTERN_TOP_Y)
  const octCorner = Math.round(rLantern * 0.4142);
  const corners = [
    [rLantern, octCorner], [octCorner, rLantern],
    [-octCorner, rLantern], [-rLantern, octCorner],
    [-rLantern, -octCorner], [-octCorner, -rLantern],
    [octCorner, -rLantern], [rLantern, -octCorner],
  ];
  for (const [cx, cz] of corners) {
    g.box(TOWER_CX + cx - 1, FLOOR5_Y + 9, TOWER_CZ + cz - 1, TOWER_CX + cx + 1, LANTERN_TOP_Y, TOWER_CZ + cz + 1, P.bronzeFlat, MAT_FORGED);
  }
  for (let dx = -rLantern - 2; dx <= rLantern + 2; dx += 1) {
    for (let dz = -rLantern - 2; dz <= rLantern + 2; dz += 1) {
      if (inOctagon(dx, dz, rLantern + 2) && !inOctagon(dx, dz, rLantern - 3)) {
        g.box(TOWER_CX + dx, LANTERN_TOP_Y + 1, TOWER_CZ + dz, TOWER_CX + dx, LANTERN_TOP_Y + 3, TOWER_CZ + dz, P.bronzeFlat, MAT_FORGED);
      }
    }
  }

  // 8 multi-faceted Fresnel lantern glassPanes
  const faceW = r4(2 * octCorner * VS);
  const faceH = r4((LANTERN_TOP_Y - (FLOOR5_Y + 9)) * VS);
  const lanternMidY = (FLOOR5_Y + 9 + LANTERN_TOP_Y) * 0.5;
  for (let i = 0; i < 8; i += 1) {
    const theta = (i * Math.PI) / 4;
    panesRaw.push({
      gx: TOWER_CX + Math.sin(theta) * (rLantern - 0.5),
      gy: lanternMidY,
      gz: TOWER_CZ + Math.cos(theta) * (rLantern - 0.5),
      rot: [0, theta, 0],
      size: [faceW, faceH],
      tint: 0xd9f0f2,
    });
  }

  // Ribbed Verdigris-Bronze Cupola (y = LANTERN_TOP_Y+4 .. 239) & Spire (240..253)
  const cupBase = LANTERN_TOP_Y + 3;
  for (let y = cupBase; y <= cupBase + 19; y += 1) {
    const t = (y - cupBase) / 19;
    const rOut = Math.max(4, Math.round(33 * Math.cos(t * Math.PI * 0.46)));
    const rIn = Math.max(0, rOut - 3);
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      for (let dz = -rOut; dz <= rOut; dz += 1) {
        if (!inOctagon(dx, dz, rOut)) continue;
        if (rIn > 0 && inOctagon(dx, dz, rIn)) continue;
        const onRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        g.set(TOWER_CX + dx, y, TOWER_CZ + dz, onRib ? P.brass : P.verdigris, onRib ? MAT_BRASS : MAT_TILE);
      }
    }
  }
  const spireBase = cupBase + 20;
  g.box(TOWER_CX - 3, spireBase, TOWER_CZ - 3, TOWER_CX + 3, spireBase + 3, TOWER_CZ + 3, P.brass, MAT_BRASS);
  g.box(TOWER_CX, spireBase + 4, TOWER_CZ, TOWER_CX, Math.min(DIM_Y - 2, spireBase + 13), TOWER_CZ, P.bronzeFlat, MAT_FORGED);
  g.box(TOWER_CX - 6, spireBase + 8, TOWER_CZ, TOWER_CX + 6, spireBase + 8, TOWER_CZ, P.brass, MAT_BRASS);
  g.box(TOWER_CX, spireBase + 8, TOWER_CZ - 5, TOWER_CX, spireBase + 8, TOWER_CZ + 5, P.brass, MAT_BRASS);

  // =========================================================================
  // 5. CONTINUOUS WALKABLE STAIRCASES (1F->2F West-wall L-stair + 2F->3F->5F 48-voxel-pitch helix)
  //    Carved AFTER floor slabs so every stairwell opening & headroom is 100% clear!
  // =========================================================================
  // 1F (FLOOR1_Y=12) -> 2F (FLOOR2_Y=52): L-shaped rise=2, run=4 oak stair along West wall (x=30..49, width=20 -> 1.15m)
  // Flight 1A north (14 steps: z=118..63, y=14..40), NW landing (x=30..49, z=43..62, y=40), Flight 1B east (6 steps: x=50..73, y=42..52)
  g.clearBox(30, FLOOR2_Y - 2, 43, 49, FLOOR2_Y + 1, 126);
  g.clearBox(50, FLOOR2_Y - 2, 43, 73, FLOOR2_Y + 1, 62);
  for (let s = 0; s < 14; s += 1) {
    const zHi = 118 - s * 4;
    const zLo = zHi - 3;
    const yTop = FLOOR1_Y + (s + 1) * 2;
    const yBot = Math.max(FLOOR1_Y, yTop - 3);
    g.box(30, yBot, zLo, 49, yTop - 1, zHi, P.ashlarDeep, MAT_ASHLAR);
    g.box(30, yTop, zLo, 49, yTop, zHi, P.oakPlank, MAT_TIMBER);
    g.clearBox(30, yTop + 1, zLo, 49, Math.min(FLOOR3_Y - 3, yTop + 36), zHi);
  }
  g.box(30, 36, 43, 49, 39, 62, P.ashlarDeep, MAT_ASHLAR);
  g.box(30, 40, 43, 49, 40, 62, P.oakLight, MAT_TIMBER);
  g.clearBox(30, 41, 43, 49, FLOOR3_Y - 3, 62);
  for (let s = 0; s < 6; s += 1) {
    const xLo = 50 + s * 4;
    const xHi = xLo + 3;
    const yTop = 40 + (s + 1) * 2;
    g.box(xLo, yTop - 3, 43, xHi, yTop - 1, 62, P.ashlarDeep, MAT_ASHLAR);
    g.box(xLo, yTop, 43, xHi, yTop, 62, P.oakPlank, MAT_TIMBER);
    g.clearBox(xLo, yTop + 1, 43, xHi, FLOOR3_Y - 3, 62);
  }

  // Cut tower stairwell shaft through Story 3 roof/chamber (FLOOR3_Y=92, chamber=100) and Watch Gallery (FLOOR5_Y=172)
  for (const fy of [FLOOR3_Y, 100, FLOOR5_Y]) {
    g.clearBox(TOWER_CX - 26, fy - 2, TOWER_CZ - 26, TOWER_CX + 26, fy + 1, TOWER_CZ + 26);
  }
  // Clear core air inside tower shaft (above FLOOR2_Y)
  g.clearBox(TOWER_CX - 11, FLOOR2_Y + 1, TOWER_CZ - 11, TOWER_CX + 11, FLOOR5_Y - 1, TOWER_CZ + 11);

  // Build 2.5 continuous 48-voxel-pitch square-helix turns: 52->100->148->172 (2.24m clear headroom at LOD0 & LOD1!)
  buildStorySquareHelixStair(g, FLOOR2_Y, P, 2);
  buildStorySquareHelixStair(g, FLOOR2_Y + 48, P, 2);
  buildStorySquareHelixStair(g, FLOOR2_Y + 96, P, 1);

  // Central ashlar & bronze newel column inside stairwell core supporting rotating 5F Fresnel beacon pedestal
  g.box(TOWER_CX - 4, FLOOR1_Y, TOWER_CZ - 4, TOWER_CX + 4, FLOOR5_Y, TOWER_CZ + 4, P.ashlarDark, MAT_ASHLAR);
  g.box(TOWER_CX - 6, FLOOR5_Y - 1, TOWER_CZ - 6, TOWER_CX + 6, FLOOR5_Y, TOWER_CZ + 6, P.bronzeFlat, MAT_FORGED);
  g.box(TOWER_CX - 6, FLOOR5_Y + 1, TOWER_CZ - 6, TOWER_CX + 6, FLOOR5_Y + 10, TOWER_CZ + 6, P.bronzeFlat, MAT_FORGED);
  g.box(TOWER_CX - 3, FLOOR5_Y + 11, TOWER_CZ - 3, TOWER_CX + 3, FLOOR5_Y + 12, TOWER_CZ + 3, P.brass, MAT_BRASS);

  // Ensure unobstructed 2F bottom approach to SW helix landing & 5F top arrival (NE corner -> Watch Gallery)
  g.clearBox(TOWER_CX - 28, FLOOR2_Y + 1, TOWER_CZ + 12, TOWER_CX - 12, FLOOR2_Y + 34, TOWER_CZ + 40);
  g.clearBox(TOWER_CX + 12, FLOOR5_Y + 1, TOWER_CZ - 26, TOWER_CX + 26, FLOOR5_Y + 36, TOWER_CZ - 12);
  // Ensure 1F front portal & Keeper Wing passage remain 100% unobstructed
  g.clearBox(68, FLOOR1_Y + 1, 145, 103, FLOOR1_Y + 34, 156);
  g.clearBox(142, FLOOR1_Y + 1, 77, 150, FLOOR1_Y + 34, 98);

  // =========================================================================
  // 6. GROUNDING PRUNE & EXACT BOUNDS ALIGNMENT (groundOffsetY === 0)
  // =========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  const occLow = computeOccupiedBounds(gLow);
  const occHigh = computeOccupiedBounds(gHigh);
  const hasHigh = occHigh.maxY >= occHigh.minY;
  const occ = {
    minX: hasHigh ? Math.min(occLow.minX, occHigh.minX) : occLow.minX,
    maxX: hasHigh ? Math.max(occLow.maxX, occHigh.maxX) : occLow.maxX,
    minY: occLow.minY,
    maxY: hasHigh ? Y_SPLIT + occHigh.maxY : occLow.maxY,
    minZ: hasHigh ? Math.min(occLow.minZ, occHigh.minZ) : occLow.minZ,
    maxZ: hasHigh ? Math.max(occLow.maxZ, occHigh.maxZ) : occLow.maxZ,
  };
  occ.cx = (occ.minX + occ.maxX + 1) * 0.5;
  occ.cz = (occ.minZ + occ.maxZ + 1) * 0.5;

  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx * SCALE - occ.cx) * VS),
      r4((gy * SCALE - occ.minY) * VS),
      r4((gz * SCALE - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([r4(p.size[0] * PROP_SCALE), r4(p.size[1] * PROP_SCALE)]),
        tint: p.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: toLocal(cp.gx, cp.gy, cp.gz),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([r4(cp.size[0] * PROP_SCALE), r4(cp.size[1] * PROP_SCALE)]),
        tint: cp.tint,
        pin: 'top',
        amplitude: cp.amp,
        phase: cp.phase ?? r3(idx * 0.8),
      }),
    ),
  );

  const mergedDimY = hasHigh ? (Y_SPLIT + occHigh.maxY + 1) : gLow.dimY;
  const makeMergedInspectGrid = () => {
    const dimX = NEW_DIM_X;
    const dimY = mergedDimY;
    const dimZ = NEW_DIM_Z;
    const cells = new Uint32Array(dimX * dimY * dimZ);
    const sliceLen = dimX * dimZ;
    const mergedKeys = Array.isArray(gLow.materialKeys) ? [...gLow.materialKeys] : [];
    const keyIndex = new Map(mergedKeys.map((k, idx) => [k, idx + 1]));
    const lowCopyY = Math.min(Y_SPLIT, gLow.dimY);
    cells.set(gLow.cells.subarray(0, lowCopyY * sliceLen), 0);
    if (hasHigh) {
      const highCopyLen = (occHigh.maxY + 1) * sliceLen;
      const highKeys = Array.isArray(gHigh.materialKeys) ? gHigh.materialKeys : [];
      const remap = new Uint8Array(highKeys.length + 1);
      for (let i = 0; i < highKeys.length; i += 1) {
        const k = highKeys[i];
        let id = keyIndex.get(k);
        if (!id) {
          mergedKeys.push(k);
          id = mergedKeys.length;
          keyIndex.set(k, id);
        }
        remap[i + 1] = id;
      }
      const dstOff = Y_SPLIT * sliceLen;
      const src = gHigh.cells;
      for (let i = 0; i < highCopyLen; i += 1) {
        const v = src[i];
        if (v !== 0) {
          const oldId = (v >>> 24) & 0xff;
          const newId = remap[oldId] || oldId;
          cells[dstOff + i] = ((newId << 24) | (v & 0x00ffffff)) >>> 0;
        }
      }
    }
    const mkView = (dx, dy, dz, arr, vs) => ({
      dimX: dx,
      dimY: dy,
      dimZ: dz,
      voxelSizeMeters: vs,
      cells: arr,
      materialKeys: mergedKeys,
      inBounds(x, y, z) { return x >= 0 && x < dx && y >= 0 && y < dy && z >= 0 && z < dz; },
      get(x, y, z) {
        if (x < 0 || x >= dx || y < 0 || y >= dy || z < 0 || z >= dz) return 0;
        return arr[(y * dz + z) * dx + x];
      },
      isSolid(x, y, z) { return this.get(x, y, z) !== 0 ? 1 : 0; },
      downsample(step = 2) {
        const s = Math.max(1, Math.min(8, Math.floor(step) || 1));
        if (s === 1) return this;
        const nx = Math.max(2, Math.ceil(dx / s));
        const ny = Math.max(2, Math.ceil(dy / s));
        const nz = Math.max(2, Math.ceil(dz / s));
        const out = new Uint32Array(nx * ny * nz);
        const thresh = Math.max(1, Math.floor(s * s * s * 0.28));
        for (let y = 0; y < ny; y += 1) {
          for (let z = 0; z < nz; z += 1) {
            for (let x = 0; x < nx; x += 1) {
              let best = 0;
              let cnt = 0;
              for (let oy = 0; oy < s; oy += 1) {
                const sy = y * s + oy;
                if (sy >= dy) continue;
                for (let oz = 0; oz < s; oz += 1) {
                  const sz = z * s + oz;
                  if (sz >= dz) continue;
                  const row = (sy * dz + sz) * dx;
                  for (let ox = 0; ox < s; ox += 1) {
                    const sx = x * s + ox;
                    if (sx >= dx) continue;
                    const v = arr[row + sx];
                    if (v !== 0) {
                      cnt += 1;
                      if (best === 0 || (oy === 0 && oz === 0)) best = v;
                    }
                  }
                }
              }
              if (cnt >= thresh) out[(y * nz + z) * nx + x] = best;
            }
          }
        }
        return mkView(nx, ny, nz, out, vs * s);
      },
    });
    return mkView(dimX, dimY, dimZ, cells, VS);
  };

  let gInspect = null;
  if (typeof ctx.inspectGrid === 'function' || finishOpts.lodStep > 1) {
    gInspect = makeMergedInspectGrid();
    ctx.inspectGrid?.(gInspect, 'root');
  }

  const hLow = finish(entryId, gLow, finishOpts, {
    interiorMeta,
    interiorMode: 'procedural',
    facadePlan,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  if (hasHigh) {
    const hHigh = finish(entryId, gHigh, { ...finishOpts, inspectGrid: undefined });
    shiftBuffers(
      hLow.object3D?.buffers,
      (occLow.cx - occ.cx) * VS,
      (occLow.minY - occ.minY) * VS,
      (occLow.cz - occ.cz) * VS,
    );
    shiftBuffers(
      hHigh.object3D?.buffers,
      (occHigh.cx - occ.cx) * VS,
      (Y_SPLIT + occHigh.minY - occ.minY) * VS,
      (occHigh.cz - occ.cz) * VS,
    );
    if (Array.isArray(hLow.object3D?.buffers) && Array.isArray(hHigh.object3D?.buffers)) {
      hLow.object3D.buffers.push(...hHigh.object3D.buffers);
    }
    let bHalfW = r4((occ.maxX - occ.minX + 1) * VS * 0.5);
    let bTotalH = r4((occ.maxY - occ.minY + 1) * VS);
    let bHalfD = r4((occ.maxZ - occ.minZ + 1) * VS * 0.5);
    if (finishOpts.lodStep > 1 && gInspect) {
      const ds = gInspect.downsample(finishOpts.lodStep);
      const cellM = ds.voxelSizeMeters;
      let loX = ds.dimX, hiX = -1, loY = ds.dimY, hiY = -1, loZ = ds.dimZ, hiZ = -1;
      for (let i = 0; i < ds.cells.length; i += 1) {
        if (!ds.cells[i]) continue;
        const x = i % ds.dimX;
        const z = Math.floor(i / ds.dimX) % ds.dimZ;
        const y = Math.floor(i / (ds.dimX * ds.dimZ));
        if (x < loX) loX = x; if (x > hiX) hiX = x;
        if (y < loY) loY = y; if (y > hiY) hiY = y;
        if (z < loZ) loZ = z; if (z > hiZ) hiZ = z;
      }
      if (hiX >= loX) {
        bHalfW = r4((hiX - loX + 1) * cellM * 0.5);
        bTotalH = r4((hiY - loY + 1) * cellM);
        bHalfD = r4((hiZ - loZ + 1) * cellM * 0.5);
      }
    }
    const mergedBounds = {
      min: { x: -bHalfW, y: 0, z: -bHalfD },
      max: { x: bHalfW, y: bTotalH, z: bHalfD },
    };
    hLow.bounds = mergedBounds;
    if (hLow.object3D) {
      hLow.object3D.bounds = mergedBounds;
    }
    if (hLow.stats && hHigh.stats) {
      const mergedStats = Object.freeze({
        ...hLow.stats,
        vertexCount: (hLow.stats.vertexCount || 0) + (hHigh.stats.vertexCount || 0),
        triangleCount: (hLow.stats.triangleCount || 0) + (hHigh.stats.triangleCount || 0),
        solidVoxels: (typeof hLow.stats.solidVoxels === 'number' && typeof hHigh.stats.solidVoxels === 'number')
          ? hLow.stats.solidVoxels + hHigh.stats.solidVoxels
          : hLow.stats.solidVoxels,
        distinctColorCount: (typeof hLow.stats.distinctColorCount === 'number' && typeof hHigh.stats.distinctColorCount === 'number')
          ? Math.max(hLow.stats.distinctColorCount, hHigh.stats.distinctColorCount)
          : hLow.stats.distinctColorCount,
      });
      hLow.stats = mergedStats;
      if (hLow.object3D) hLow.object3D.stats = mergedStats;
    }
    if (typeof hLow.vertexCount === 'number' && typeof hHigh.vertexCount === 'number') {
      hLow.vertexCount += hHigh.vertexCount;
    }
    if (typeof hLow.triCount === 'number' && typeof hHigh.triCount === 'number') {
      hLow.triCount += hHigh.triCount;
    }
  }

  // Mount rotating Fresnel beacon kinetic submesh aligned cleanly to tower axis & seated onto bronze pedestal
  const beaconPivot = toLocal(TOWER_CX + 0.5, FLOOR5_Y + 20.5, TOWER_CZ + 0.5);
  const beaconBuffers = buildFresnelBeaconSubmesh(P, finishOpts);
  if (hLow.object3D) {
    if (!Array.isArray(hLow.object3D.children)) hLow.object3D.children = [];
    hLow.object3D.children.push({
      name: 'lighthouse_fresnel_beacon',
      position: [...beaconPivot],
      buffers: beaconBuffers,
    });
  }
  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: 'lighthouse_fresnel_beacon',
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: beaconPivot,
      speed: 0.48,
    }),
  ]);
  const helixStair = Object.freeze({
    x: toLocal(TOWER_CX, FLOOR1_Y, TOWER_CZ)[0],
    z: toLocal(TOWER_CX, FLOOR1_Y, TOWER_CZ)[2],
    hx: r4(10 * VS * SCALE),
    hz: r4(10 * VS * SCALE),
    approach: Object.freeze({
      x: toLocal(TOWER_CX, FLOOR1_Y, TOWER_CZ + 18)[0],
      z: toLocal(TOWER_CX, FLOOR1_Y, TOWER_CZ + 18)[2],
    }),
  });
  const makeOctagon = (cx, cz, hx, hz, cut) => Object.freeze([
    Object.freeze([r4(cx - hx + cut), r4(cz - hz)]),
    Object.freeze([r4(cx + hx - cut), r4(cz - hz)]),
    Object.freeze([r4(cx + hx), r4(cz - hz + cut)]),
    Object.freeze([r4(cx + hx), r4(cz + hz - cut)]),
    Object.freeze([r4(cx + hx - cut), r4(cz + hz)]),
    Object.freeze([r4(cx - hx + cut), r4(cz + hz)]),
    Object.freeze([r4(cx - hx), r4(cz + hz - cut)]),
    Object.freeze([r4(cx - hx), r4(cz - hz + cut)]),
  ]);
  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze(
      interiorMeta.rooms.map((rm) => {
        const bv = rm.boundsVoxels;
        const cPos = toLocal((bv.x0 + bv.x1) * 0.5, bv.y0, (bv.z0 + bv.z1) * 0.5);
        const fId = Math.max(0, (rm.floor || 1) - 1);
        const fY = r3((bv.y0 - 1 - GRADE) * VS * SCALE);
        const ceil = r3((bv.y1 - bv.y0 + 1) * VS * SCALE);
        const hx = r4(((bv.x1 - bv.x0) * 0.5) * VS * SCALE);
        const hz = r4(((bv.z1 - bv.z0) * 0.5) * VS * SCALE);
        const isGroundMain = rm.id === 'customs_hall_ground';
        const isAnnex = rm.id === 'keeper_wing_ground';
        const isDrum = rm.id === 'tower_shaft_lower' || rm.id === 'tower_shaft_upper' || rm.id === 'lantern_watch_deck';
        return Object.freeze({
          id: rm.id,
          kind: rm.id,
          floorId: fId,
          floorY: fY,
          ceiling: ceil,
          x: cPos[0],
          z: cPos[2],
          hx,
          hz,
          ...(isDrum ? { polygon: makeOctagon(cPos[0], cPos[2], hx, hz, r4(Math.min(hx, hz) * 0.3)) } : {}),
          doors: isGroundMain
            ? Object.freeze([Object.freeze({
              x: toLocal(TOWER_CX, FLOOR1_Y, 140)[0],
              z: toLocal(TOWER_CX, FLOOR1_Y, 140)[2],
              hx: r4(16 * VS * SCALE),
              hz: r4(6 * VS * SCALE),
            })])
            : isAnnex
              ? Object.freeze([Object.freeze({
                x: toLocal(155, FLOOR1_Y, 88)[0],
                z: toLocal(155, FLOOR1_Y, 88)[2],
                hx: r4(5 * VS * SCALE),
                hz: r4(10 * VS * SCALE),
              })])
              : Object.freeze([]),
          stairs: isAnnex ? Object.freeze([]) : Object.freeze([helixStair]),
        });
      })
    ),
  });

  hLow.kineticParts = runtimeKineticParts;
  hLow.shellSpec = shellSpec;
  hLow.interiorMeta = Object.freeze({ ...interiorMeta, shellSpec });
  return hLow;
}

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.875,
  depthM: 9.8125,
  storeyHeightsM: Object.freeze([2.0, 2.0, 2.0, 4.0, 2.75]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'harbor_quay_primary',
      planeCoordM: 4.9063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.875,
      flushFace: false,
      cornerType: 'seawall_quoin_return',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'seaward_breakwater',
      planeCoordM: -4.9063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.875,
      flushFace: false,
      cornerType: 'seawall_quoin_return',
    }),
    Object.freeze({
      side: 'left',
      kind: 'freestanding_side',
      planeCoordM: -4.9375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'hearth_chimney_flank',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freestanding_side',
      planeCoordM: 4.9375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'keeper_wing_gable',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'primary_customs_portal',
      at: Object.freeze([0, 0, 4.8112]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.07,
      clearHeightM: 2.45,
      thresholdY: 0.75,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_lighthouse_seawall',
      minX: -4.9375,
      maxX: 4.9375,
      minZ: -4.9063,
      maxZ: 4.9063,
      baseY: 0.0,
      topY: 0.75,
      profile: 'stepped_harbor_seawall_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'seawall_tidal_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_weathered_harbor_plinth',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'customs_hall_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.75, 4.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'octagonal_beacon_drum',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([4.75, 10.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_lighthouse_portico_lantern_w', kind: 'lantern', at: Object.freeze([-1.95, 2.05, 3.85]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.3 }),
    Object.freeze({ id: 'fix_lighthouse_portico_lantern_e', kind: 'lantern', at: Object.freeze([1.27, 2.05, 3.85]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.3 }),
    Object.freeze({ id: 'fix_lighthouse_pennant_w', kind: 'banner_bracket', at: Object.freeze([-1.95, 3.74, 4.15]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.625 }),
    Object.freeze({ id: 'fix_lighthouse_pennant_e', kind: 'banner_bracket', at: Object.freeze([1.27, 3.74, 4.15]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.625 }),
    Object.freeze({ id: 'fix_lighthouse_fresnel_beacon', kind: 'beacon_optic', at: Object.freeze([-0.34, 11.24, -0.02]), normal: Object.freeze([0, 1, 0]), clearanceM: 10.5 }),
  ]),
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: '海港巨石灯塔',
  nameEn: 'Monumental Harbor Ashlar Lighthouse',
  category: 'complex',
  voxelSizeMeters: VS,
  frontageSpec,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0.75, 3.0625]);
const _ROOMKIT_STATUS = 'enterable';

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'seawall_basalt_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.9375, y: 0, z: -4.9063 }),
      max: Object.freeze({ x: 4.9375, y: 0.12, z: 4.9063 }),
    }),
  }),
  Object.freeze({
    id: `${entryId}_col_roof`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 1,
    revision: 1,
    tag: 'beacon_tower_crown',
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.9375, y: 5.75, z: -4.9063 }),
      max: Object.freeze({ x: 4.9375, y: 14.5625, z: 4.9063 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.75 }),
    Object.freeze({ floorId: 1, topY: 3.0625 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: 'south_customs_portal', kind: 'street', at: Object.freeze([-0.03125, 0.1875, 4.6875]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: 'stair_nw_landing', kind: 'decorative', at: Object.freeze([-2.84375, 2.375, -1.9375]) }),
    Object.freeze({ id: 'upper_lantern_landing', kind: 'decorative', at: Object.freeze([0.5, 10.0, -1.25]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'lighthouse_seawall_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'seawall_plinth_seats',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.625, 0.25, -4.625]),
            Object.freeze([4.75, 0.25, 4.375]),
            Object.freeze([-2, 0.25, 4.75]),
          ]),
        }),
      ]),
    }),
  ]),
});

const _LIGHTHOUSE_ROOMS = [
  { roomId: 'f0_customs_hall', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.3, hz: 3.2, floorY: 0.75, ceiling: 2.2 },
  { roomId: 'f1_keeper_quarters', floorId: 1, kind: 'office', x: -0.3, z: -0.2, hx: 3.0, hz: 3.1, floorY: 3.0625, ceiling: 2.2 },
];
const _LIGHTHOUSE_TARGETS = [
  { id: 'target_f0_customs_hall', kind: 'room', at: [0.28125, 0.75, -0.0625] },
  { id: 'target_f1_keeper_quarters', kind: 'room', at: [-0.28125, 3.0625, 0.4375] },
];
const _LIGHTHOUSE_CONNECTORS = [
  { id: 'stair_f0_f1', kind: 'stair', from: 'f0_customs_hall', to: 'f1_keeper_quarters' },
];
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.875, 14.5625, 9.8126], options: ['plan_primary'] },
    { id: 'finish_trim', kind: 'wall', at: [0.28125, 0.75, -0.0625], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_f1', kind: 'stair', at: [-1.85, 0.75, -0.325], yaw: 0, sizeM: [3.2, 3.0, 5.2], options: ['stair_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_f0_f1_flight', kind: 'stair', widthM: 0.9, points: [[-0.9, 0, 1.925], [-0.9, 1.625, -1.925], [0.9, 2.3125, -1.925]] },
    { id: 'plan_primary', kind: 'plan', use: 'landmark', rooms: _LIGHTHOUSE_ROOMS, connectors: _LIGHTHOUSE_CONNECTORS, targets: _LIGHTHOUSE_TARGETS, parts: [{ id: 'finish_trim', roomId: 'f0_customs_hall' }] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.458},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.8112},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.458},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0377,"y":0,"z":-0.1988},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0377,"y":0,"z":-0.7379},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0377,"y":0,"z":-0.1988},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0377,"y":0,"z":-0.3823},"yaw":3.1416},"contactLocal":{"position":{"x":1.0377,"y":0,"z":-0.8854},"yaw":3.1416},"exitLocal":{"position":{"x":1.0377,"y":0,"z":-0.3823},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.0063,"z":0.4672},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.0063,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.0063,"z":0.4672},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.8112]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0377,0,-0.7379],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0377,0,-0.8854],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.0063,0]}]});
export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'lighthouse_fresnel_beacon',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.345, 11.2413, -0.0288]),
    speed: 0.48,
  }),
]);
function __m18RawBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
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
    handle.architecture = architecture;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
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
  }
  return handle;
}
export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
export const buildVisual = build;

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
const VOXEL = 0.0625;
export const spec = Object.freeze({
  id: entryId,
  name: '海港巨石灯塔',
  nameEn: 'Monumental Harbor Ashlar Lighthouse',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  districtId: 'freeport_lighthouse_sky_pier',
  paletteKey: 'harbor_limestone_bronze',
  silhouetteType: 'lighthouse_tower',
  stories: 5,
  footprintW: 13.8,
  footprintD: 13.2,
  wallHeightM: 15.6,
  doorClearWidthM: 2.7,
  doorClearHeightM: 3.4,
  voxelSizeMeters: VOXEL,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  frontageSpec,
});

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});

// --- Pure-JS contact sanitizer (BLD-UNI-MERGE18-INLINE) ---
function __m18SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.voxelSizeMeters || handle?.spec?.voxelSizeMeters || 0.0625);
  const invVs = 1 / vs;
  const root = handle.object3D || handle.group || handle.mesh || handle;
  const solidCells = new Set();
  const seen = new Set();
  const readV3 = (v, fb = [0, 0, 0]) => Array.isArray(v) ? [Number(v[0]||0), Number(v[1]||0), Number(v[2]||0)] : (v && typeof v === 'object' && 'x' in v ? [Number(v.x||0), Number(v.y||0), Number(v.z||0)] : fb);
  const collectGeoms = (node) => {
    const out = [];
    const pushBuf = (buf, matKey) => {
      if (!buf || !buf.positions) return;
      out.push({ positions: buf.positions, indices: buf.indices || null, materialKey: String(matKey || buf.materialKey || '') });
    };
    if (node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      pushBuf({ positions: node.geometry.attributes.position.array, indices: node.geometry.index ? node.geometry.index.array : null }, node.materialKey || node.material?.name || node.userData?.materialKey || '');
    }
    if (Array.isArray(node.buffers)) { for (const b of node.buffers) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.parts)) { for (const b of node.parts) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.materialBuffers)) { for (const b of node.materialBuffers) pushBuf(b, b.materialKey || ''); }
    if (node.userData && Array.isArray(node.userData.buffers)) { for (const b of node.userData.buffers) pushBuf(b, b.materialKey || ''); }
    return out;
  };
  const stamp = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readV3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    for (const g of collectGeoms(node)) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions, idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t*3]) : t*3;
        const i1 = idx ? Number(idx[t*3+1]) : t*3+1;
        const i2 = idx ? Number(idx[t*3+2]) : t*3+2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0*3]+nx, y0 = p[i0*3+1]+ny, z0 = p[i0*3+2]+nz;
        const x1 = p[i1*3]+nx, y1 = p[i1*3+1]+ny, z1 = p[i1*3+2]+nz;
        const x2 = p[i2*3]+nx, y2 = p[i2*3+1]+ny, z2 = p[i2*3+2]+nz;
        const pts = [[x0,y0,z0],[x1,y1,z1],[x2,y2,z2],[(x0+x1+x2)/3,(y0+y1+y2)/3,(z0+z1+z2)/3]];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px+py+pz)) continue;
          solidCells.add(`${Math.floor(px*invVs)},${Math.floor(py*invVs)},${Math.floor(pz*invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) { for (const ch of node.children) stamp(ch, nx, ny, nz, depth+1); }
  };
  stamp(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;
  const hasCell = (x, y, z) => solidCells.has(`${Math.floor(x*invVs)},${Math.floor(y*invVs)},${Math.floor(z*invVs)}`);
  const paneOccl = (pane, px, py, pz) => {
    const [w, h] = pane.size;
    const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu+0.5)/5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv+0.5)/5 - 0.5) * h * 0.72;
        if (hasCell(px + u*cosY, py + v, pz - u*sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const nearestSolid = (x, y, z, maxR = 18) => {
    const ix = Math.floor(x*invVs), iy = Math.floor(y*invVs), iz = Math.floor(z*invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return [ix, iy, iz, 0];
    for (let r = 1; r <= maxR; r += 1) {
      let best = null, bestD = 1e9;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix+dx},${iy+dy},${iz+dz}`)) {
              const d = Math.hypot(dx, dy, dz);
              if (d < bestD) { bestD = d; best = [ix+dx, iy+dy, iz+dz, d]; }
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  };

  // Sanitize glassPanes
  const gps = handle.glassPanes || handle.surfaces?.glassPanes;
  if (Array.isArray(gps)) {
    const kept = [];
    for (const pane of gps) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) { kept.push(pane); continue; }
      const [px, py, pz] = pane.position;
      if (paneOccl(pane, px, py, pz) <= 0.1) { kept.push(pane); continue; }
      const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
      const nx = Math.sin(rotY), nz = Math.cos(rotY);
      let fixed = null;
      for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
        const tx = px + nx * s * vs, tz = pz + nz * s * vs;
        if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
      }
      if (!fixed) {
        for (const sy of [1, 2, 3, 4, -1, -2, -3, -4]) {
          const ty = py + sy * vs;
          if (paneOccl(pane, px, ty, pz) <= 0.1) { fixed = { ...pane, position: [px, +ty.toFixed(4), pz] }; break; }
        }
      }
      if (!fixed) {
        for (const sx of [1, -1, 2, -2]) {
          for (const sz of [1, -1, 2, -2]) {
            const tx = px + sx*vs, tz = pz + sz*vs;
            if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
          }
          if (fixed) break;
        }
      }
      if (fixed) kept.push(fixed);
      else if (handle.surfaces && handle.surfaces.glassPanes === gps) { /* drop deeply embedded phantom pane */ }
    }
    if (Array.isArray(handle.glassPanes)) handle.glassPanes = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.glassPanes)) handle.surfaces.glassPanes = kept;
  }

  // Sanitize clothParts
  const cps = handle.clothParts || handle.surfaces?.clothParts;
  if (Array.isArray(cps)) {
    const kept = [];
    for (const part of cps) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) { kept.push(part); continue; }
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      const rotY = Array.isArray(part.rotation) ? Number(part.rotation[1]||0) : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI*0.5 : 0));
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const getPinPts = (cx, cy, cz) => {
        const pts = [];
        for (let i = 0; i < 3; i += 1) {
          const t = (i - 1) * 0.4;
          if (pin === 'bottom') pts.push([cx + t*w*cosY, cy - h*0.5, cz - t*w*sinY]);
          else if (pin === 'left') pts.push([cx - w*0.5*cosY, cy + t*h, cz + w*0.5*sinY]);
          else if (pin === 'right') pts.push([cx + w*0.5*cosY, cy + t*h, cz - w*0.5*sinY]);
          else pts.push([cx + t*w*cosY, cy + h*0.5, cz - t*w*sinY]);
        }
        return pts;
      };
      const maxGap = (cx, cy, cz) => {
        let mg = 0;
        for (const [qx, qy, qz] of getPinPts(cx, cy, cz)) {
          const ns = nearestSolid(qx, qy, qz, 6);
          const d = ns ? ns[3] : 7;
          if (d > mg) mg = d;
        }
        return mg;
      };
      if (maxGap(px, py, pz) <= 2.0) { kept.push(part); continue; }
      const midPin = getPinPts(px, py, pz)[1];
      const ns = nearestSolid(midPin[0], midPin[1], midPin[2], 32);
      if (ns) {
        const tx = (ns[0] + 0.5) * vs, ty = (ns[1] + 0.5) * vs, tz = (ns[2] + 0.5) * vs;
        const dx = tx - midPin[0], dy = ty - midPin[1], dz = tz - midPin[2];
        kept.push({ ...part, position: [+(px+dx).toFixed(4), +(py+dy).toFixed(4), +(pz+dz).toFixed(4)] });
      }
    }
    if (Array.isArray(handle.clothParts)) handle.clothParts = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.clothParts)) handle.surfaces.clothParts = kept;
  }
  return handle;
}

