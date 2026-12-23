/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_market_arcade.js
 * Standalone Skill 15 Mastercraft building module for LA03 Grand Freeport Landmarks:
 * `c9_fpt_skylit_market_arcade` (采光拱廊商街 / Skylit Colonnade Market Arcade).
 *
 * Greysail Freeport harbor-grand two-story skylit colonnade arcade with dual-end
 * monumental triple-arched triumphal entryways (front and rear >= 3.0m x 3.5m clear
 * drive-through promenade), rhythmic stepped stone arcade piers along east/west
 * elevations, terracotta mansard side roofs, full-length pitched glass-and-iron
 * skylight vault along the central spine (glassPanes), oak shopfront awnings and
 * hanging merchant banners (clothParts), projecting bronze sign brackets, walkable
 * 2-story interior with flanking merchant alcoves, loggia walkways, end-wing stairs,
 * and recessed bronze-grated rainwater drainage channels (waterCavities).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_skylit_market_arcade';

const VS = 0.075;
const DIM_X = 224;
const DIM_Y = 168;
const DIM_Z = 176;

const CX = 112;
const CZ = 88;

// Main exterior wall box (inclusive voxel coordinates)
const A = 12;
const B = 211;
const C = 12;
const D = 163;
const GRADE = 8;
const FLOOR2 = 62;
const PLATE = 116;

// Central nave and promenade geometry
const NAVE_HALF_W = 30;
const PORTAL_HALF_W = 22; // 45 vox = 3.375m clear width (>= 3.0m)
const PORTAL_SPRING_Y = GRADE + 28; // y = 36
const PORTAL_ARCH_R = 22; // crown at y = 58 -> clear height 50 vox = 3.75m (>= 3.5m)

// East/West rhythmic bay layout along Z (5 bays between 6 piers)
const SIDE_PIER_Z = Object.freeze([16, 44, 72, 104, 132, 160]);
const SIDE_BAY_Z = Object.freeze([30, 58, 88, 118, 146]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  grade: GRADE,
  plate: PLATE,
});

const r4 = (n) => Number(n.toFixed(4));

function toWorldX(vx) {
  return r4((vx - (CX - 0.5)) * VS);
}

function toWorldY(vy) {
  return r4(vy * VS);
}

function toWorldZ(vz) {
  return r4((vz - (CZ - 0.5)) * VS);
}

// Recessed stone rainwater drainage channels flanking the central carriageway
const DRAIN_CAVITIES_VOX = Object.freeze([
  Object.freeze({
    id: 'promenade_west_rain_channel',
    x0: CX - 20,
    x1: CX - 17,
    y0: 5,
    y1: 7,
    z0: C + 4,
    z1: D - 4,
  }),
  Object.freeze({
    id: 'promenade_east_rain_channel',
    x0: CX + 17,
    x1: CX + 20,
    y0: 5,
    y1: 7,
    z0: C + 4,
    z1: D - 4,
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r4((FLOOR2 - GRADE) * VS),
    r4((PLATE - FLOOR2) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 'central_skylit_promenade',
      floorId: 0,
      kind: 'covered_market_promenade',
      floorY: toWorldY(GRADE),
      ceilingY: toWorldY(156),
      x: 0,
      z: 0,
      hx: r4(NAVE_HALF_W * VS),
      hz: r4(((D - C) * 0.5) * VS),
    }),
    Object.freeze({
      roomId: 'west_ground_shop_alcoves',
      floorId: 0,
      kind: 'merchant_shop_row',
      floorY: toWorldY(GRADE),
      ceilingY: toWorldY(FLOOR2 - 2),
      x: toWorldX(Math.round((A + 6 + (CX - NAVE_HALF_W - 4)) * 0.5)),
      z: 0,
      hx: r4(((CX - NAVE_HALF_W - 4 - (A + 6)) * 0.5) * VS),
      hz: r4(((D - C - 12) * 0.5) * VS),
    }),
    Object.freeze({
      roomId: 'east_ground_shop_alcoves',
      floorId: 0,
      kind: 'merchant_shop_row',
      floorY: toWorldY(GRADE),
      ceilingY: toWorldY(FLOOR2 - 2),
      x: toWorldX(Math.round((CX + NAVE_HALF_W + 4 + (B - 6)) * 0.5)),
      z: 0,
      hx: r4(((B - 6 - (CX + NAVE_HALF_W + 4)) * 0.5) * VS),
      hz: r4(((D - C - 12) * 0.5) * VS),
    }),
    Object.freeze({
      roomId: 'west_merchant_loggia',
      floorId: 1,
      kind: 'mezzanine_loggia_walkway',
      floorY: toWorldY(FLOOR2),
      ceilingY: toWorldY(PLATE - 2),
      x: toWorldX(Math.round((A + 6 + (CX - NAVE_HALF_W)) * 0.5)),
      z: 0,
      hx: r4(((CX - NAVE_HALF_W - (A + 6)) * 0.5) * VS),
      hz: r4(((D - C - 12) * 0.5) * VS),
    }),
    Object.freeze({
      roomId: 'east_merchant_loggia',
      floorId: 1,
      kind: 'mezzanine_loggia_walkway',
      floorY: toWorldY(FLOOR2),
      ceilingY: toWorldY(PLATE - 2),
      x: toWorldX(Math.round((CX + NAVE_HALF_W + (B - 6)) * 0.5)),
      z: 0,
      hx: r4(((B - 6 - (CX + NAVE_HALF_W)) * 0.5) * VS),
      hz: r4(((D - C - 12) * 0.5) * VS),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_nw_wing_0_to_1',
      fromFloor: 0,
      toFloor: 1,
      fromY: toWorldY(GRADE),
      toY: toWorldY(FLOOR2),
      x: toWorldX(A + 16),
      z: toWorldZ(C + 36),
      widthM: r4(12 * VS),
      runM: r4(44 * VS),
      direction: '+z',
    }),
    Object.freeze({
      id: 'stair_se_wing_0_to_1',
      fromFloor: 0,
      toFloor: 1,
      fromY: toWorldY(GRADE),
      toY: toWorldY(FLOOR2),
      x: toWorldX(B - 16),
      z: toWorldZ(D - 36),
      widthM: r4(12 * VS),
      runM: r4(44 * VS),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_triumphal_promenade_arch',
      face: 'front',
      x: 0,
      y: toWorldY(GRADE),
      z: toWorldZ(D),
      clearWidthM: r4((PORTAL_HALF_W * 2 + 1) * VS),
      clearHeightM: r4((PORTAL_SPRING_Y + PORTAL_ARCH_R - GRADE) * VS),
    }),
    Object.freeze({
      id: 'north_triumphal_promenade_arch',
      face: 'rear',
      x: 0,
      y: toWorldY(GRADE),
      z: toWorldZ(C),
      clearWidthM: r4((PORTAL_HALF_W * 2 + 1) * VS),
      clearHeightM: r4((PORTAL_SPRING_Y + PORTAL_ARCH_R - GRADE) * VS),
    }),
  ]),
  waterCavities: Object.freeze(
    DRAIN_CAVITIES_VOX.map((cav) =>
      Object.freeze({
        id: cav.id,
        kind: 'bronze_grated_rainwater_channel',
        min: Object.freeze([toWorldX(cav.x0), toWorldY(cav.y0), toWorldZ(cav.z0)]),
        max: Object.freeze([toWorldX(cav.x1 + 1), toWorldY(cav.y1 + 1), toWorldZ(cav.z1 + 1)]),
        surfaceY: toWorldY(cav.y1 - 0.5),
      })
    )
  ),
});

export const spec = Object.freeze({
  id: entryId,
  name: '采光拱廊商街',
  nameEn: 'Skylit Colonnade Market Arcade',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  districtId: 'freeport_royal_auction_promenade',
  paletteKey: 'promenade_sandstone_gilt',
  silhouetteType: 'colonnade_arcade',
  stories: 2,
  footprintW: 16.2,
  footprintD: 12.6,
  wallHeightM: 8.4,
  doorClearWidthM: 3.0,
  doorClearHeightM: 3.5,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Broad-course sandstone ashlar painter for greedy-friendly wall planes
function makeAshlarCoursePainter(hex) {
  const tones = [shiftHex(hex, -14), hex, shiftHex(hex, 10)];
  return (x, y, z) => {
    const course = Math.floor(y / 8);
    const block = Math.floor((x + z + (course % 2) * 10) / 20);
    return tones[((block * 3 + course) % 3 + 3) % 3];
  };
}

// Banded terracotta tile roof painter
function makeTerracottaPainter(base, alt) {
  const light = shiftHex(base, 12);
  return (_x, y, _z) => {
    const band = Math.floor(y / 3) % 3;
    return band === 0 ? alt : band === 1 ? base : light;
  };
}

// Promenade flagstone paving painter
function makePavingPainter(base, accent) {
  const mid = shiftHex(base, -10);
  return (x, _y, z) => {
    const tx = Math.floor(x / 8);
    const tz = Math.floor(z / 8);
    if ((tx + tz) % 4 === 0) return accent;
    return (tx + tz) % 2 === 0 ? base : mid;
  };
}

function createMaterials() {
  const pal = FREEPORT_DISTRICT_PALETTES.promenade_sandstone_gilt;
  return {
    pal,
    plinthA: pal.foundationA,
    plinthB: pal.foundationB,
    plinthTrim: pal.foundationTrim,
    mossA: pal.tideMossA,
    mossB: pal.tideMossB,
    wallMain: makeAshlarCoursePainter(pal.wallPrimary),
    wallMainFlat: pal.wallPrimary,
    wallWarm: pal.wallSecondary,
    wallDeep: pal.wallTertiary,
    wallShadow: pal.wallShadow,
    quoinDark: pal.quoinDark,
    quoinLight: pal.quoinLight,
    pilaster: pal.pilasterStone,
    cornice: pal.corniceTrim,
    oakDark: pal.timberFrame,
    oakPlank: pal.timberPlank,
    oakLight: pal.timberLight,
    shutter: pal.shutterHex,
    roofMain: makeTerracottaPainter(pal.roofPrimary, pal.roofSecondary),
    roofFlat: pal.roofPrimary,
    roofSub: pal.roofSecondary,
    roofLight: pal.roofLight,
    roofDark: pal.roofDark,
    ridge: pal.roofRidge,
    iron: pal.metalDark,
    bronze: pal.bronzeMid,
    gilt: pal.bronzeBright,
    verdigris: pal.verdigrisHex,
    awningRed: pal.awningA,
    awningCream: pal.awningB,
    bannerBlue: pal.bannerAccent,
    flowerRed: pal.flowerA,
    flowerGold: pal.flowerB,
    windowGlow: pal.windowGlow,
    lanternCore: pal.lanternCore,
    paving: makePavingPainter(pal.wallSecondary, pal.foundationTrim),
    slateChannel: 0x45494d,
    // Surface-crafted painters for focal architectural trim
    pilasterCraft: paint('plaster', pal.pilasterStone),
    bronzeCraft: paint('metal', pal.bronzeMid),
  };
}

/**
 * 1. Grounded Foundation Plinth, Stepped Approaches & Recessed Rainwater Drainage Channels
 */
function buildFoundationAndDrainage(g, m) {
  // Solid grounded base from y = 0 to y = GRADE (8) under entire footprint + portico aprons
  g.box(A - 4, 0, C - 4, B + 4, 3, D + 4, m.plinthA);
  g.box(A - 2, 4, C - 2, B + 2, GRADE - 1, D + 2, m.plinthB);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D + 2, m.paving);

  // Outer perimeter plinth bevel cap & mossy stone base course
  g.box(A - 4, 3, C - 4, B + 4, 3, C - 3, m.plinthTrim);
  g.box(A - 4, 3, D + 3, B + 4, 3, D + 4, m.plinthTrim);
  g.box(A - 4, 3, C - 4, A - 3, 3, D + 4, m.plinthTrim);
  g.box(B + 3, 3, C - 4, B + 4, 3, D + 4, m.plinthTrim);

  // Subtle moss tufts along lower plinth joints for Freeport harbor authenticity
  for (let x = A; x <= B; x += 28) {
    g.box(x, 0, C - 4, x + 3, 1, C - 4, m.mossA);
    g.box(x + 12, 0, D + 4, x + 15, 1, D + 4, m.mossB);
  }

  // Front (+Z) and Rear (-Z) grand stepped promenade approaches (seated solidly to y = 0)
  for (const dir of [-1, 1]) {
    const zBase = dir > 0 ? D + 2 : C - 2;
    for (let step = 0; step < 3; step++) {
      const z0 = dir > 0 ? zBase + 1 + step * 3 : zBase - 3 - step * 3;
      const z1 = dir > 0 ? zBase + 3 + step * 3 : zBase - 1 - step * 3;
      const topY = GRADE - 1 - step * 2;
      g.box(CX - 34, 0, z0, CX + 34, topY, z1, step === 0 ? m.plinthTrim : m.plinthB);
      // Flanking step cheek blocks
      for (const sx of [-1, 1]) {
        g.box(CX + sx * 35, 0, z0, CX + sx * 39, GRADE, z1, m.pilaster);
        g.box(CX + sx * 35, GRADE + 1, z0, CX + sx * 39, GRADE + 1, z1, m.cornice);
      }
    }
  }

  // Central promenade decorative sandstone & gilt-bronze runner borders
  g.box(CX - 23, GRADE, C, CX - 22, GRADE, D, m.quoinDark);
  g.box(CX + 22, GRADE, C, CX + 23, GRADE, D, m.quoinDark);
  g.box(CX - 2, GRADE, C, CX + 2, GRADE, D, m.pilaster);
  for (let z = C + 8; z <= D - 8; z += 16) {
    g.box(CX - 5, GRADE, z - 1, CX + 5, GRADE, z + 1, m.quoinLight);
    g.box(CX - 1, GRADE, z, CX + 1, GRADE, z, m.bronze);
  }

  // Carve recessed rainwater drainage channels (clean open stone cavities, zero baked water planes)
  for (const cav of DRAIN_CAVITIES_VOX) {
    // Stone trough walls and dark slate bed at y = cav.y0 - 1
    g.box(cav.x0 - 1, cav.y0 - 1, cav.z0 - 1, cav.x1 + 1, GRADE, cav.z1 + 1, m.slateChannel);
    // Carve clean interior cavity (y0..y1) and top opening at y = GRADE
    g.clearBox(cav.x0, cav.y0, cav.z0, cav.x1, GRADE, cav.z1);
    // Bronze curb lips along east/west edges of the trench
    g.box(cav.x0 - 1, GRADE, cav.z0, cav.x0 - 1, GRADE, cav.z1, m.bronze);
    g.box(cav.x1 + 1, GRADE, cav.z0, cav.x1 + 1, GRADE, cav.z1, m.bronze);
    // Slotted bronze grate cross-bars at y = GRADE every 6 voxels so walkways stay walkable
    for (let z = cav.z0 + 2; z <= cav.z1 - 2; z += 6) {
      g.box(cav.x0, GRADE, z, cav.x1, GRADE, z + 1, m.gilt);
    }
  }
}

/**
 * 2. Exterior Perimeter Shell, Corner Quoins, Belt Course & Entablature
 */
function buildPerimeterShell(g, m) {
  const wallThick = 5;

  // Front (+Z) and Rear (-Z) main walls (y = GRADE + 1 .. PLATE)
  g.box(A, GRADE + 1, D - wallThick + 1, B, PLATE, D, m.wallMain);
  g.box(A, GRADE + 1, C, B, PLATE, C + wallThick - 1, m.wallMain);

  // Left (-X) and Right (+X) main walls (y = GRADE + 1 .. PLATE)
  g.box(A, GRADE + 1, C, A + wallThick - 1, PLATE, D, m.wallMain);
  g.box(B - wallThick + 1, GRADE + 1, C, B, PLATE, D, m.wallMain);

  // Corner rusticated quoins at all 4 exterior corners (alternating proud stone blocks)
  const corners = [
    [A, C, -1, -1],
    [B, C, 1, -1],
    [A, D, -1, 1],
    [B, D, 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    // Grounded corner plinth reinforcement to y = 0
    g.box(cx - 2, 0, cz - 2, cx + 2, GRADE + 2, cz + 2, m.quoinDark);
    for (let y = GRADE + 3; y <= PLATE - 6; y += 6) {
      const longX = ((y - GRADE) / 6) % 2 === 0;
      const dx = longX ? 6 : 4;
      const dz = longX ? 4 : 6;
      const col = longX ? m.quoinLight : m.quoinDark;
      g.box(
        sx < 0 ? cx - 2 : cx - dx,
        y,
        sz < 0 ? cz - 2 : cz - dz,
        sx < 0 ? cx + dx : cx + 2,
        y + 4,
        sz < 0 ? cz + dz : cz + 2,
        col
      );
    }
  }

  // Continuous 2nd-story projecting belt course with dentil blocks (y = FLOOR2 - 3 .. FLOOR2 + 2)
  const beltY0 = FLOOR2 - 3;
  const beltY1 = FLOOR2 + 2;
  g.box(A - 3, beltY0 + 2, C - 3, B + 3, beltY1, C + 1, m.cornice);
  g.box(A - 3, beltY0 + 2, D - 1, B + 3, beltY1, D + 3, m.cornice);
  g.box(A - 3, beltY0 + 2, C - 3, A + 1, beltY1, D + 3, m.cornice);
  g.box(B - 1, beltY0 + 2, C - 3, B + 3, beltY1, D + 3, m.cornice);

  // Gilt-bronze stringcourse inlay along mid-belt
  g.box(A - 3, FLOOR2, C - 3, B + 3, FLOOR2, C - 3, m.gilt);
  g.box(A - 3, FLOOR2, D + 3, B + 3, FLOOR2, D + 3, m.gilt);
  g.box(A - 3, FLOOR2, C - 3, A - 3, FLOOR2, D + 3, m.gilt);
  g.box(B + 3, FLOOR2, C - 3, B + 3, FLOOR2, D + 3, m.gilt);

  // Dentil brackets under belt course every 6 voxels
  for (let x = A; x <= B; x += 6) {
    g.box(x, beltY0, C - 2, x + 2, beltY0 + 1, C, m.pilaster);
    g.box(x, beltY0, D, x + 2, beltY0 + 1, D + 2, m.pilaster);
  }
  for (let z = C; z <= D; z += 6) {
    g.box(A - 2, beltY0, z, A, beltY0 + 1, z + 2, m.pilaster);
    g.box(B, beltY0, z, B + 2, beltY0 + 1, z + 2, m.pilaster);
  }

  // Crowning grand entablature & eaves cornice (y = PLATE - 6 .. PLATE + 2)
  g.box(A - 2, PLATE - 6, C - 2, B + 2, PLATE - 5, C + 1, m.pilaster);
  g.box(A - 2, PLATE - 6, D - 1, B + 2, PLATE - 5, D + 2, m.pilaster);
  g.box(A - 2, PLATE - 6, C - 2, A + 1, PLATE - 5, D + 2, m.pilaster);
  g.box(B - 1, PLATE - 6, C - 2, B + 2, PLATE - 5, D + 2, m.pilaster);

  // Recessed dark frieze band with gilt-bronze triglyph bosses
  g.box(A - 1, PLATE - 4, C - 1, B + 1, PLATE - 2, C + 1, m.wallDeep);
  g.box(A - 1, PLATE - 4, D - 1, B + 1, PLATE - 2, D + 1, m.wallDeep);
  g.box(A - 1, PLATE - 4, C - 1, A + 1, PLATE - 2, D + 1, m.wallDeep);
  g.box(B - 1, PLATE - 4, C - 1, B + 1, PLATE - 2, D + 1, m.wallDeep);

  for (let x = A + 4; x <= B - 4; x += 8) {
    g.box(x, PLATE - 4, C - 3, x + 2, PLATE - 2, C - 1, m.bronze);
    g.box(x, PLATE - 4, D + 1, x + 2, PLATE - 2, D + 3, m.bronze);
  }
  for (let z = C + 4; z <= D - 4; z += 8) {
    g.box(A - 3, PLATE - 4, z, A - 1, PLATE - 2, z + 2, m.bronze);
    g.box(B + 1, PLATE - 4, z, B + 3, PLATE - 2, z + 2, m.bronze);
  }

  // Deep overhanging stone cornice crown
  g.box(A - 4, PLATE - 1, C - 4, B + 4, PLATE + 1, C + 1, m.cornice);
  g.box(A - 4, PLATE - 1, D - 1, B + 4, PLATE + 1, D + 4, m.cornice);
  g.box(A - 4, PLATE - 1, C - 4, A + 1, PLATE + 1, D + 4, m.cornice);
  g.box(B - 1, PLATE - 1, C - 4, B + 4, PLATE + 1, D + 4, m.cornice);
  // Gilt drip edge
  g.box(A - 4, PLATE + 2, C - 4, B + 4, PLATE + 2, C - 3, m.gilt);
  g.box(A - 4, PLATE + 2, D + 3, B + 4, PLATE + 2, D + 4, m.gilt);
  g.box(A - 4, PLATE + 2, C - 4, A - 3, PLATE + 2, D + 4, m.gilt);
  g.box(B + 3, PLATE + 2, C - 4, B + 4, PLATE + 2, D + 4, m.gilt);
}

/**
 * 3. Front & Rear Monumental Triple-Arched Triumphal Entryways & Upper Clerestory Lunettes
 */
function buildTriumphalEndFacades(g, m, glassSpecs, clothSpecs) {
  for (const face of ['front', 'rear']) {
    const plane = face === 'front' ? D : C;
    const sign = face === 'front' ? 1 : -1;
    const stamp = wallFrame(g, face, plane);

    // Carve central drive-through triumphal archway (>= 3.375m wide x 3.75m tall clear)
    for (let dx = -PORTAL_HALF_W; dx <= PORTAL_HALF_W; dx++) {
      const archH = Math.round(Math.sqrt(Math.max(0, PORTAL_ARCH_R * PORTAL_ARCH_R - dx * dx)));
      const topY = PORTAL_SPRING_Y + archH;
      g.clearBox(CX + dx, GRADE + 1, plane - 5, CX + dx, topY, plane + 5);
    }

    // Monumental central archRing with deep stone voussoirs and gilt-bronze keystone
    archRing(stamp, {
      center: CX,
      spring: PORTAL_SPRING_Y,
      radius: PORTAL_ARCH_R,
      thickness: 6,
      depth: 5,
      stone: m.pilasterCraft,
      joint: m.quoinDark,
      key: m.gilt,
    });

    // Flanking pedestrian side arches at CX - 64 and CX + 64
    const sideArchR = 13;
    const sideSpring = GRADE + 26;
    for (const sx of [-1, 1]) {
      const acx = CX + sx * 60;
      for (let dx = -sideArchR; dx <= sideArchR; dx++) {
        const ah = Math.round(Math.sqrt(Math.max(0, sideArchR * sideArchR - dx * dx)));
        g.clearBox(acx + dx, GRADE + 1, plane - 5, acx + dx, sideSpring + ah, plane + 5);
      }
      archRing(stamp, {
        center: acx,
        spring: sideSpring,
        radius: sideArchR,
        thickness: 4,
        depth: 4,
        stone: m.pilaster,
        joint: m.quoinDark,
        key: m.bronze,
      });

      // Decorative recessed spandrel medallions above side arches
      stamp(acx - 16, sideSpring + sideArchR + 5, 1, acx + 16, sideSpring + sideArchR + 8, 2, m.cornice);
      stamp(acx - 3, sideSpring + sideArchR + 2, 1, acx + 3, sideSpring + sideArchR + 6, 3, m.gilt);
    }

    // 4 Monumental Ground-Story Stepped Piers framing the triple arches (seated solidly to y = 0)
    const pierCenters = [CX - 86, CX - 34, CX + 34, CX + 86];
    for (const pcx of pierCenters) {
      // Solid pier footing to y = 0
      g.box(pcx - 5, 0, plane + sign * 2 - 4, pcx + 5, GRADE, plane + sign * 2 + 4, m.plinthA);
      steppedPier(stamp, {
        center: pcx,
        base: GRADE,
        spring: FLOOR2 - 4,
        half: 4,
        stone: m.pilasterCraft,
        trim: m.cornice,
      });
      // Vertical fluted bronze inlay strip down center of each pier
      stamp(pcx - 1, GRADE + 8, 5, pcx + 1, FLOOR2 - 10, 5, m.bronze);

      // 2nd-Story coupled stepped piers rising to the main entablature
      steppedPier(stamp, {
        center: pcx,
        base: FLOOR2 + 2,
        spring: PLATE - 6,
        half: 3,
        stone: m.pilaster,
        trim: m.cornice,
      });
      // Gilt capital collar and glowing wall sconce lantern on lower pier
      stamp(pcx - 4, PLATE - 8, 1, pcx + 4, PLATE - 7, 4, m.gilt);
      stamp(pcx - 1, GRADE + 28, 5, pcx + 1, GRADE + 30, 8, m.iron);
      stamp(pcx - 1, GRADE + 24, 7, pcx + 1, GRADE + 27, 9, m.lanternCore, 'emissive_lantern');
    }

    // 2nd-Story Central Grand Clerestory Arch Window (y = FLOOR2 + 6 .. PLATE - 8)
    const upperArchR = 20;
    const upperSpring = FLOOR2 + 24;
    for (let dx = -upperArchR; dx <= upperArchR; dx++) {
      const ah = Math.round(Math.sqrt(Math.max(0, upperArchR * upperArchR - dx * dx)));
      g.clearBox(CX + dx, FLOOR2 + 8, plane - 5, CX + dx, upperSpring + ah, plane + 3);
    }
    archRing(stamp, {
      center: CX,
      spring: upperSpring,
      radius: upperArchR,
      thickness: 4,
      depth: 4,
      stone: m.pilaster,
      joint: m.quoinDark,
      key: m.gilt,
    });
    // Ornamental stone balustrade across bottom of central 2nd-floor arch
    stamp(CX - upperArchR, FLOOR2 + 3, 0, CX + upperArchR, FLOOR2 + 9, 2, m.cornice);
    for (let x = CX - upperArchR + 3; x <= CX + upperArchR - 3; x += 5) {
      g.clearBox(x, FLOOR2 + 4, plane - 2, x + 1, FLOOR2 + 7, plane + 3);
    }
    // Forged-iron & gilt mullions inside central clerestory arch
    stamp(CX - 1, FLOOR2 + 9, -2, CX + 1, upperSpring + upperArchR - 1, -1, m.bronze);
    for (const mx of [-10, 10]) {
      stamp(CX + mx, FLOOR2 + 9, -2, CX + mx, upperSpring + 14, -1, m.iron);
    }
    stamp(CX - upperArchR + 2, upperSpring, -2, CX + upperArchR - 2, upperSpring + 1, -1, m.bronze);
    // Live glass pane for the central 2nd-story clerestory window
    glassSpecs.push({
      vx: CX,
      vy: FLOOR2 + 24,
      vz: plane - sign * 2,
      wVox: upperArchR * 2 - 2,
      hVox: 30,
      rotX: 0,
      rotY: face === 'front' ? 0 : Math.PI,
      rotZ: 0,
      tint: 0xd9ecff,
    });

    // 2nd-Story Flanking Merchant Mezzanine Windows (at CX - 64 and CX + 64)
    for (const sx of [-1, 1]) {
      const wcx = CX + sx * 60;
      const wHalf = 11;
      const wy0 = FLOOR2 + 12;
      const wy1 = PLATE - 14;

      // Clear recessed window opening
      g.clearBox(wcx - wHalf, wy0, plane - 5, wcx + wHalf, wy1, plane + 2);
      // Molded stone sill + corbel brackets
      stamp(wcx - wHalf - 3, wy0 - 3, 0, wcx + wHalf + 3, wy0 - 1, 4, m.cornice);
      stamp(wcx - wHalf - 2, wy0 - 6, 1, wcx - wHalf, wy0 - 4, 3, m.pilaster);
      stamp(wcx + wHalf, wy0 - 6, 1, wcx + wHalf + 2, wy0 - 4, 3, m.pilaster);
      // Flower planter accents on sills
      stamp(wcx - 7, wy0, 1, wcx + 7, wy0 + 1, 3, m.oakDark);
      stamp(wcx - 5, wy0 + 2, 2, wcx - 2, wy0 + 2, 2, m.flowerRed);
      stamp(wcx + 2, wy0 + 2, 2, wcx + 5, wy0 + 2, 2, m.flowerGold);

      // Stone pediment hood & bronze keystone over mezzanine window
      stamp(wcx - wHalf - 3, wy1 + 1, 0, wcx + wHalf + 3, wy1 + 3, 4, m.cornice);
      stamp(wcx - wHalf + 2, wy1 + 4, 1, wcx + wHalf - 2, wy1 + 5, 3, m.pilaster);
      stamp(wcx - 2, wy1 + 1, 2, wcx + 2, wy1 + 5, 4, m.gilt);

      // Flanking timber shutters with iron hinges
      for (const shDir of [-1, 1]) {
        const sx0 = shDir < 0 ? wcx - wHalf - 6 : wcx + wHalf + 1;
        const sx1 = shDir < 0 ? wcx - wHalf - 1 : wcx + wHalf + 6;
        stamp(sx0, wy0, 1, sx1, wy1, 2, m.shutter);
        stamp(sx0, wy0 + 4, 2, sx1, wy0 + 5, 3, m.oakDark);
        stamp(sx0, wy1 - 5, 2, sx1, wy1 - 4, 3, m.oakDark);
      }

      // Interior timber mullion cross
      stamp(wcx, wy0, -2, wcx, wy1, -1, m.oakDark);
      stamp(wcx - wHalf, Math.round((wy0 + wy1) * 0.5), -2, wcx + wHalf, Math.round((wy0 + wy1) * 0.5), -1, m.oakDark);

      glassSpecs.push({
        vx: wcx,
        vy: (wy0 + wy1) * 0.5,
        vz: plane - sign * 2,
        wVox: wHalf * 2,
        hVox: wy1 - wy0,
        rotX: 0,
        rotY: face === 'front' ? 0 : Math.PI,
        rotZ: 0,
        tint: 0xffe4ad,
      });
    }

    // Hanging Grand Guild/Market Banners flanking the central triumphal arch (clothParts)
    for (const sx of [-1, 1]) {
      const bx = CX + sx * 34;
      // Projecting bronze banner crossbar
      stamp(bx - 5, FLOOR2 + 34, 4, bx + 5, FLOOR2 + 35, 8, m.bronze);
      stamp(bx - 6, FLOOR2 + 34, 8, bx - 6, FLOOR2 + 35, 8, m.gilt);
      stamp(bx + 6, FLOOR2 + 34, 8, bx + 6, FLOOR2 + 35, 8, m.gilt);
      clothSpecs.push({
        vx: bx,
        vy: FLOOR2 + 20,
        vz: plane + sign * 8.5,
        wM: 0.72,
        hM: 1.95,
        rot: [0, face === 'front' ? 0 : Math.PI, 0],
        tint: sx < 0 ? m.awningRed : m.bannerBlue,
        pin: 'top',
        amp: 0.08,
      });
    }
  }
}

/**
 * 4. East & West Elevations: Rhythmic Stepped Stone Arcade Piers, Shopfronts, Awnings, Sign Brackets & Mezzanine Windows
 */
function buildSideArcadeElevations(g, m, glassSpecs, clothSpecs) {
  for (const face of ['left', 'right']) {
    const plane = face === 'left' ? A : B;
    const sign = face === 'left' ? -1 : 1;
    const stamp = wallFrame(g, face, plane);
    const rotY = face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;

    // 6 Rhythmic Stepped Stone Arcade Piers along Z (seated solidly to y = 0)
    for (const pz of SIDE_PIER_Z) {
      g.box(plane + sign * 2 - 4, 0, pz - 4, plane + sign * 2 + 4, GRADE, pz + 4, m.plinthA);
      steppedPier(stamp, {
        center: pz,
        base: GRADE,
        spring: FLOOR2 - 4,
        half: 3,
        stone: m.pilaster,
        trim: m.cornice,
      });
      // 2nd-story pilaster aligned above pier
      steppedPier(stamp, {
        center: pz,
        base: FLOOR2 + 2,
        spring: PLATE - 6,
        half: 3,
        stone: m.pilaster,
        trim: m.cornice,
      });
      // Vertical bronze inlay strip
      stamp(pz, GRADE + 10, 4, pz, FLOOR2 - 10, 4, m.bronze);

      // Projecting wrought-iron & bronze merchant sign bracket + hanging lantern on alternating piers
      const bracketY = GRADE + 34;
      stamp(pz - 1, bracketY, 3, pz + 1, bracketY + 1, 10, m.iron);
      stamp(pz, bracketY - 3, 4, pz, bracketY - 1, 7, m.bronze);
      stamp(pz - 1, bracketY - 5, 8, pz + 1, bracketY - 1, 10, m.lanternCore, 'emissive_lantern');
      stamp(pz - 1, bracketY - 6, 8, pz + 1, bracketY - 6, 10, m.gilt);
    }

    // 5 Merchant Shopfront & Mezzanine Bays along Z
    for (let bi = 0; bi < SIDE_BAY_Z.length; bi++) {
      const bz = SIDE_BAY_Z[bi];

      // Ground-floor arched shopfront bay (radius 9, clear glazed vitrine or arched side entry on center bay)
      const isCenterBay = bi === 2;
      const archR = 9;
      const springY = GRADE + 24;
      const openBottomY = isCenterBay ? GRADE + 1 : GRADE + 11;

      for (let dz = -archR; dz <= archR; dz++) {
        const ah = Math.round(Math.sqrt(Math.max(0, archR * archR - dz * dz)));
        g.clearBox(plane - 5, openBottomY, bz + dz, plane + 5, springY + ah, bz + dz);
      }

      archRing(stamp, {
        center: bz,
        spring: springY,
        radius: archR,
        thickness: 3,
        depth: 4,
        stone: m.pilaster,
        joint: m.quoinDark,
        key: m.bronze,
      });

      if (!isCenterBay) {
        // Carved oak shopfront sill & wainscoting below display window
        stamp(bz - archR - 1, GRADE + 1, -2, bz + archR + 1, GRADE + 10, 1, m.oakPlank);
        stamp(bz - archR - 2, GRADE + 9, 0, bz + archR + 2, GRADE + 10, 3, m.oakDark);
        // Oak vitrine mullions
        stamp(bz - 3, openBottomY, -1, bz - 3, springY + 6, 0, m.oakDark);
        stamp(bz + 3, openBottomY, -1, bz + 3, springY + 6, 0, m.oakDark);
        stamp(bz - archR, GRADE + 22, -1, bz + archR, GRADE + 22, 0, m.oakDark);

        // Display window glassPane
        glassSpecs.push({
          vx: plane - sign * 2,
          vy: (openBottomY + springY + 6) * 0.5,
          vz: bz,
          wVox: archR * 2 - 1,
          hVox: springY + 6 - openBottomY,
          rotX: 0,
          rotY,
          rotZ: 0,
          tint: 0xffe8b5,
        });

        // Oak shopfront awning frame + sloped cloth awning (clothParts)
        const awnY = springY + archR + 4;
        stamp(bz - archR - 2, awnY, 1, bz + archR + 2, awnY + 1, 4, m.oakDark);
        for (const az of [bz - archR - 1, bz + archR + 1]) {
          stamp(az, awnY - 3, 2, az, awnY - 1, 7, m.oakLight);
        }
        clothSpecs.push({
          vx: plane + sign * 5.2,
          vy: awnY - 1.4,
          vz: bz,
          wM: r4((archR * 2 + 2) * VS),
          hM: 0.78,
          rot: [0, rotY, -0.52],
          tint: bi % 2 === 0 ? m.awningRed : m.awningCream,
          pin: 'top',
          amp: 0.04,
        });
      } else {
        // Center bay: arched side pedestrian arcade entry with bronze transom grille
        stamp(bz - archR, springY, -1, bz + archR, springY + 1, 0, m.bronze);
        stamp(bz, springY, -1, bz, springY + archR - 1, 0, m.gilt);
      }

      // 2nd-Floor Merchant Mezzanine Window in every side bay
      const wy0 = FLOOR2 + 12;
      const wy1 = PLATE - 14;
      const wHalf = 8;
      g.clearBox(plane - 5, wy0, bz - wHalf, plane + 5, wy1, bz + wHalf);

      // Molded sill with brackets + lintel pediment
      stamp(bz - wHalf - 2, wy0 - 3, 0, bz + wHalf + 2, wy0 - 1, 4, m.cornice);
      stamp(bz - wHalf - 1, wy0 - 5, 1, bz - wHalf + 1, wy0 - 4, 3, m.pilaster);
      stamp(bz + wHalf - 1, wy0 - 5, 1, bz + wHalf + 1, wy0 - 4, 3, m.pilaster);
      stamp(bz - wHalf - 2, wy1 + 1, 0, bz + wHalf + 2, wy1 + 3, 4, m.cornice);
      stamp(bz - 2, wy1 + 1, 2, bz + 2, wy1 + 5, 4, m.gilt);

      // Dark shutters flanking mezzanine window
      for (const sd of [-1, 1]) {
        const z0 = sd < 0 ? bz - wHalf - 4 : bz + wHalf + 1;
        const z1 = sd < 0 ? bz - wHalf - 1 : bz + wHalf + 4;
        stamp(z0, wy0, 1, z1, wy1, 2, m.shutter);
      }

      // Window mullions & glassPane
      stamp(bz, wy0, -2, bz, wy1, -1, m.oakDark);
      stamp(bz - wHalf, Math.round((wy0 + wy1) * 0.5), -2, bz + wHalf, Math.round((wy0 + wy1) * 0.5), -1, m.oakDark);

      glassSpecs.push({
        vx: plane - sign * 2,
        vy: (wy0 + wy1) * 0.5,
        vz: bz,
        wVox: wHalf * 2,
        hVox: wy1 - wy0,
        rotX: 0,
        rotY,
        rotZ: 0,
        tint: 0xffe4ad,
      });
    }
  }
}

/**
 * 5. True 2-Story Walkable Interior: Colonnade Piers, Shop Alcoves, 2nd-Floor Loggia & End-Wing Stairs
 */
function buildWalkableInterior(g, m) {
  const innerX0 = A + 5;
  const innerX1 = B - 5;
  const innerZ0 = C + 5;
  const innerZ1 = D - 5;
  const westColX = CX - NAVE_HALF_W;
  const eastColX = CX + NAVE_HALF_W;

  // 2nd-Floor Merchant Loggia Slabs (West & East wings + Front/Rear transverse gallery bridges)
  g.box(innerX0, FLOOR2 - 2, innerZ0, westColX + 2, FLOOR2, innerZ1, m.oakPlank);
  g.box(eastColX - 2, FLOOR2 - 2, innerZ0, innerX1, FLOOR2, innerZ1, m.oakPlank);
  // Front & rear transverse loggia bridges overlooking the central promenade
  g.box(westColX, FLOOR2 - 2, innerZ0, eastColX, FLOOR2, innerZ0 + 10, m.oakPlank);
  g.box(westColX, FLOOR2 - 2, innerZ1 - 10, eastColX, FLOOR2, innerZ1, m.oakPlank);

  // Stone cornice trim facing the open central skylit atrium
  g.box(westColX + 2, FLOOR2 - 2, innerZ0 + 10, westColX + 3, FLOOR2 + 1, innerZ1 - 10, m.cornice);
  g.box(eastColX - 3, FLOOR2 - 2, innerZ0 + 10, eastColX - 2, FLOOR2 + 1, innerZ1 - 10, m.cornice);
  g.box(westColX + 2, FLOOR2 - 2, innerZ0 + 10, eastColX - 2, FLOOR2 + 1, innerZ0 + 11, m.cornice);
  g.box(westColX + 2, FLOOR2 - 2, innerZ1 - 11, eastColX - 2, FLOOR2 + 1, innerZ1 - 10, m.cornice);

  // 2nd-Floor Atrium Balustrade (stone rail + bronze balusters)
  const railY = FLOOR2 + 12;
  g.box(westColX + 1, railY, innerZ0 + 10, westColX + 3, railY + 1, innerZ1 - 10, m.cornice);
  g.box(eastColX - 3, railY, innerZ0 + 10, eastColX - 1, railY + 1, innerZ1 - 10, m.cornice);
  g.box(westColX + 1, railY, innerZ0 + 10, eastColX - 1, railY + 1, innerZ0 + 12, m.cornice);
  g.box(westColX + 1, railY, innerZ1 - 12, eastColX - 1, railY + 1, innerZ1 - 10, m.cornice);

  for (let z = innerZ0 + 14; z <= innerZ1 - 14; z += 5) {
    g.box(westColX + 2, FLOOR2 + 2, z, westColX + 2, railY - 1, z + 1, m.bronze);
    g.box(eastColX - 2, FLOOR2 + 2, z, eastColX - 2, railY - 1, z + 1, m.bronze);
  }
  for (let x = westColX + 6; x <= eastColX - 6; x += 5) {
    g.box(x, FLOOR2 + 2, innerZ0 + 11, x + 1, railY - 1, innerZ0 + 11, m.bronze);
    g.box(x, FLOOR2 + 2, innerZ1 - 11, x + 1, railY - 1, innerZ1 - 11, m.bronze);
  }

  // Interior Double-Row Carved Stone Colonnade Piers (ground & 2nd floor, supporting skylight spine)
  for (const colX of [westColX, eastColX]) {
    for (const pz of SIDE_PIER_Z) {
      // Ground-floor pier seated solidly to y = 0
      g.box(colX - 3, 0, pz - 3, colX + 3, GRADE + 4, pz + 3, m.quoinDark);
      g.box(colX - 2, GRADE + 5, pz - 2, colX + 2, FLOOR2 - 5, pz + 2, m.pilaster);
      g.box(colX - 3, FLOOR2 - 4, pz - 3, colX + 3, FLOOR2 - 2, pz + 3, m.cornice);

      // Hanging promenade glass palace lantern on inner face of pier
      const inSign = colX < CX ? 1 : -1;
      g.box(colX + inSign * 3, GRADE + 34, pz, colX + inSign * 6, GRADE + 35, pz, m.bronze);
      g.box(colX + inSign * 5, GRADE + 29, pz - 1, colX + inSign * 7, GRADE + 33, pz + 1, m.lanternCore, 'emissive_lantern');

      // 2nd-floor slender colonnade shaft rising to skylight cornice (y = PLATE + 6)
      g.box(colX - 2, FLOOR2 + 1, pz - 2, colX + 2, PLATE + 4, pz + 2, m.pilaster);
      g.box(colX - 3, PLATE + 5, pz - 3, colX + 3, PLATE + 7, pz + 3, m.cornice);
    }

    // Longitudinal arcade spandrel beam connecting interior colonnade piers at both stories
    g.box(colX - 2, FLOOR2 - 7, innerZ0, colX + 2, FLOOR2 - 3, innerZ1, m.wallWarm);
    g.box(colX - 2, PLATE - 2, innerZ0, colX + 2, PLATE + 6, innerZ1, m.cornice);
  }

  // Ground-Floor Flanking Merchant Shop Alcove Counters (tucked cleanly against outer walls, leaving wide walkways)
  for (const bz of [SIDE_BAY_Z[1], SIDE_BAY_Z[3]]) {
    // West shop oak counter & back shelf
    g.box(innerX0 + 1, GRADE + 1, bz - 9, innerX0 + 7, GRADE + 11, bz + 9, m.oakPlank);
    g.box(innerX0 + 1, GRADE + 12, bz - 10, innerX0 + 8, GRADE + 12, bz + 10, m.oakLight);
    // East shop oak counter & back shelf
    g.box(innerX1 - 7, GRADE + 1, bz - 9, innerX1 - 1, GRADE + 11, bz + 9, m.oakPlank);
    g.box(innerX1 - 8, GRADE + 12, bz - 10, innerX1 - 1, GRADE + 12, bz + 10, m.oakLight);
  }

  // End-Wing Walkable Staircases (NW wing ascending +Z, SE wing ascending -Z)
  const stairRise = FLOOR2 - GRADE; // 54 vox
  const steps = 18;
  const stepH = stairRise / steps; // 3 vox per step
  const stepD = 2;

  // NW Staircase (x = innerX0 + 2 .. innerX0 + 14, z = innerZ0 + 10 .. innerZ0 + 46)
  const nwX0 = innerX0 + 2;
  const nwX1 = innerX0 + 14;
  const nwZStart = innerZ0 + 10;
  // Clear stairwell opening in 2nd-floor slab
  g.clearBox(nwX0, FLOOR2 - 2, nwZStart, nwX1, FLOOR2 + 16, nwZStart + steps * stepD + 6);
  for (let i = 0; i < steps; i++) {
    const sy = Math.round(GRADE + (i + 1) * stepH);
    const sz0 = nwZStart + i * stepD;
    const sz1 = sz0 + stepD - 1;
    g.box(nwX0, GRADE + 1, sz0, nwX1, sy, sz1, i % 2 === 0 ? m.wallWarm : m.pilaster);
    // Oak handrail along inner edge
    g.box(nwX1, sy + 1, sz0, nwX1, sy + 9, sz1, m.oakDark);
  }

  // SE Staircase (x = innerX1 - 14 .. innerX1 - 2, z = innerZ1 - 10 descending to innerZ1 - 46)
  const seX0 = innerX1 - 14;
  const seX1 = innerX1 - 2;
  const seZStart = innerZ1 - 10;
  g.clearBox(seX0, FLOOR2 - 2, seZStart - steps * stepD - 6, seX1, FLOOR2 + 16, seZStart);
  for (let i = 0; i < steps; i++) {
    const sy = Math.round(GRADE + (i + 1) * stepH);
    const sz1 = seZStart - i * stepD;
    const sz0 = sz1 - stepD + 1;
    g.box(seX0, GRADE + 1, sz0, seX1, sy, sz1, i % 2 === 0 ? m.wallWarm : m.pilaster);
    g.box(seX0, sy + 1, sz0, seX0, sy + 9, sz1, m.oakDark);
  }
}

/**
 * 6. Terracotta Mansard Side Roofs & Full-Length Pitched Glass-and-Iron Skylight Vault
 */
function buildMansardAndSkylightRoof(g, m, glassSpecs) {
  const westColX = CX - NAVE_HALF_W;
  const eastColX = CX + NAVE_HALF_W;

  // A. Terracotta Mansard Side Roofs over West (A-3 .. westColX) and East (eastColX .. B+3) wings
  const mansardH = 22;
  for (let dy = 0; dy <= mansardH; dy++) {
    const y = PLATE + 2 + dy;
    // Steep lower mansard slope (dy <= 14), gentler upper cap (dy > 14)
    const inset = dy <= 14 ? Math.floor(dy * 0.45) : 6 + Math.floor((dy - 14) * 1.1);
    const z0 = C - 3 + Math.min(inset, 8);
    const z1 = D + 3 - Math.min(inset, 8);

    // West wing mansard shell
    const wx0 = A - 3 + inset;
    const wx1 = westColX + 1;
    if (wx0 <= wx1) {
      g.box(wx0, y, z0, wx0 + 2, y, z1, m.roofMain);
      g.box(wx0, y, z0, wx1, y, z0 + 2, m.roofMain);
      g.box(wx0, y, z1 - 2, wx1, y, z1, m.roofMain);
      if (dy === mansardH) {
        g.box(wx0, y, z0, wx1, y, z1, m.roofSub);
      }
    }

    // East wing mansard shell
    const ex0 = eastColX - 1;
    const ex1 = B + 3 - inset;
    if (ex0 <= ex1) {
      g.box(ex1 - 2, y, z0, ex1, y, z1, m.roofMain);
      g.box(ex0, y, z0, ex1, y, z0 + 2, m.roofMain);
      g.box(ex0, y, z1 - 2, ex1, y, z1, m.roofMain);
      if (dy === mansardH) {
        g.box(ex0, y, z0, ex1, y, z1, m.roofSub);
      }
    }
  }

  // Gilt-bronze mansard ridge cresting & decorative dormer-style oculi along west/east mansards
  const ridgeY = PLATE + 2 + mansardH + 1;
  g.box(A + 12, ridgeY, C + 6, westColX, ridgeY + 1, C + 7, m.gilt);
  g.box(A + 12, ridgeY, D - 7, westColX, ridgeY + 1, D - 6, m.gilt);
  g.box(eastColX, ridgeY, C + 6, B - 12, ridgeY + 1, C + 7, m.gilt);
  g.box(eastColX, ridgeY, D - 7, B - 12, ridgeY + 1, D - 6, m.gilt);
  for (let z = C + 10; z <= D - 10; z += 12) {
    g.box(A + 12, ridgeY, z, A + 13, ridgeY + 2, z + 1, m.gilt);
    g.box(B - 13, ridgeY, z, B - 12, ridgeY + 2, z + 1, m.gilt);
  }

  // Mansard terracotta dormer hoods over bays 1, 2, 3 on east & west slopes
  for (const bz of [SIDE_BAY_Z[1], SIDE_BAY_Z[2], SIDE_BAY_Z[3]]) {
    for (const sx of [-1, 1]) {
      const dxBase = sx < 0 ? A + 1 : B - 1;
      const x0 = sx < 0 ? dxBase : dxBase - 6;
      const x1 = sx < 0 ? dxBase + 6 : dxBase;
      g.box(x0, PLATE + 4, bz - 5, x1, PLATE + 15, bz + 5, m.pilaster);
      g.clearBox(x0 - 1, PLATE + 6, bz - 3, x1 + 1, PLATE + 13, bz + 3);
      g.box(x0 - 1, PLATE + 15, bz - 6, x1 + 1, PLATE + 17, bz + 6, m.cornice);
      g.box(x0, PLATE + 18, bz - 3, x1, PLATE + 19, bz + 3, m.gilt);
      // Warm dormer glow core
      g.box(sx < 0 ? x0 + 3 : x1 - 3, PLATE + 6, bz - 2, sx < 0 ? x0 + 3 : x1 - 3, PLATE + 12, bz + 2, m.windowGlow, 'emissive_glass');
    }
  }

  // B. Central Elevated Skylight Clerestory Curb & Pitched Glass-and-Iron Skylight Vault
  // Clerestory base curb rising above mansard decks (y = PLATE + 6 .. PLATE + 16)
  const curbTopY = PLATE + 16; // y = 132
  const skyHalfW = NAVE_HALF_W + 2; // 32 vox
  const skyZ0 = C + 2;
  const skyZ1 = D - 2;

  // Longitudinal skylight curb beams on west and east edges of central nave
  g.box(CX - skyHalfW, PLATE + 6, skyZ0, CX - skyHalfW + 3, curbTopY, skyZ1, m.pilaster);
  g.box(CX + skyHalfW - 3, PLATE + 6, skyZ0, CX + skyHalfW, curbTopY, skyZ1, m.pilaster);
  g.box(CX - skyHalfW - 1, curbTopY, skyZ0, CX - skyHalfW + 3, curbTopY + 1, skyZ1, m.cornice);
  g.box(CX + skyHalfW - 3, curbTopY, skyZ0, CX + skyHalfW + 1, curbTopY + 1, skyZ1, m.cornice);

  // Pitched Skylight Ribs (iron & gilt-bronze gable trusses every 14 voxels along Z)
  const skyRise = 26; // ridge at y = 132 + 26 = 158 (11.85m)
  const ridgeTopY = curbTopY + skyRise;
  const slopeAngle = Math.atan2(skyRise, skyHalfW); // ~0.682 rad (~39 deg)

  const trussZList = [];
  for (let z = skyZ0; z <= skyZ1; z += 14) trussZList.push(z);
  if (trussZList[trussZList.length - 1] < skyZ1 - 4) trussZList.push(skyZ1);

  for (const tz of trussZList) {
    const isEndGable = tz === skyZ0 || tz === skyZ1;
    const halfThick = isEndGable ? 2 : 1;
    for (let dx = -skyHalfW; dx <= skyHalfW; dx++) {
      const ySlope = curbTopY + Math.round(skyRise * (1 - Math.abs(dx) / skyHalfW));
      // Forged-iron structural rafter + gilt-bronze outer rib cap
      g.box(CX + dx, ySlope - 1, tz - halfThick, CX + dx, ySlope, tz + halfThick, m.iron);
      g.set(CX + dx, ySlope + 1, tz, m.gilt);
    }
    // Interior iron tie-rod and king-post truss strut
    g.box(CX - skyHalfW + 3, curbTopY + 2, tz, CX + skyHalfW - 3, curbTopY + 2, tz, m.iron);
    g.box(CX, curbTopY + 3, tz, CX, ridgeTopY - 1, tz, m.bronze);

    // Monumental Front & Rear Skylight Gable Tympanum Framing
    if (isEndGable) {
      // Ornamental pediment arch + gilt sun-wheel emblem in gable peak
      for (let dx = -12; dx <= 12; dx++) {
        const yArch = curbTopY + 6 + Math.round(Math.sqrt(Math.max(0, 144 - dx * dx)) * 0.9);
        g.box(CX + dx, yArch, tz - 1, CX + dx, yArch + 1, tz + 1, m.gilt);
      }
      g.box(CX - 3, curbTopY + 11, tz - 2, CX + 3, curbTopY + 15, tz + 2, m.lanternCore, 'emissive_lantern');
      // End gable finial spire (rising to y = 166)
      g.box(CX - 2, ridgeTopY + 1, tz - 2, CX + 2, ridgeTopY + 3, tz + 2, m.bronze);
      g.box(CX - 1, ridgeTopY + 4, tz - 1, CX + 1, ridgeTopY + 6, tz + 1, m.gilt);
      g.set(CX, ridgeTopY + 7, tz, m.lanternCore, 'emissive_lantern');
    }
  }

  // Full-length skylight longitudinal purlins & gilt-bronze ridge lantern spine
  g.box(CX - 2, ridgeTopY, skyZ0, CX + 2, ridgeTopY + 2, skyZ1, m.bronze);
  g.box(CX - 1, ridgeTopY + 3, skyZ0, CX + 1, ridgeTopY + 3, skyZ1, m.gilt);
  for (const sx of [-1, 1]) {
    const px = CX + sx * Math.round(skyHalfW * 0.5);
    const py = curbTopY + Math.round(skyRise * 0.5);
    g.box(px, py - 1, skyZ0, px, py, skyZ1, m.iron);
  }
  // Decorative ridge cresting spikes along the full spine
  for (let z = skyZ0 + 8; z <= skyZ1 - 8; z += 12) {
    g.box(CX, ridgeTopY + 4, z, CX, ridgeTopY + 5, z, m.gilt);
  }

  // Pitched Skylight Glass Panes spanning between the trusses on both West & East slopes
  const slopeLenVox = Math.hypot(skyHalfW, skyRise); // ~41.2 vox
  const paneMidY = curbTopY + skyRise * 0.5 + 0.4;
  for (let i = 0; i < trussZList.length - 1; i++) {
    const zMid = (trussZList[i] + trussZList[i + 1]) * 0.5;
    const bayLenVox = trussZList[i + 1] - trussZList[i] - 2;
    if (bayLenVox < 4) continue;
    // West slope glass pane (facing -X and +Y)
    glassSpecs.push({
      vx: CX - skyHalfW * 0.5,
      vy: paneMidY,
      vz: zMid,
      wVox: bayLenVox,
      hVox: slopeLenVox - 2,
      rotX: 0,
      rotY: -Math.PI * 0.5,
      rotZ: Math.PI * 0.5 - slopeAngle,
      tint: 0xd8f0ff,
    });
    // East slope glass pane (facing +X and +Y)
    glassSpecs.push({
      vx: CX + skyHalfW * 0.5,
      vy: paneMidY,
      vz: zMid,
      wVox: bayLenVox,
      hVox: slopeLenVox - 2,
      rotX: 0,
      rotY: Math.PI * 0.5,
      rotZ: -(Math.PI * 0.5 - slopeAngle),
      tint: 0xd8f0ff,
    });
  }
}

function measureOffsets(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const sy = g.dimX * g.dimZ;
  const sz = g.dimX;
  for (let y = 0; y < g.dimY; y++) {
    const by = y * sy;
    for (let z = 0; z < g.dimZ; z++) {
      const bz = by + z * sz;
      for (let x = 0; x < g.dimX; x++) {
        if (!cells[bz + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  const offX = -((minX + maxX + 1) * 0.5) * VS;
  const offY = -(minY * VS);
  const offZ = -((minZ + maxZ + 1) * 0.5) * VS;
  return { offX, offY, offZ };
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = createMaterials();
  const glassSpecs = [];
  const clothSpecs = [];

  buildFoundationAndDrainage(g, m);
  buildPerimeterShell(g, m);
  buildTriumphalEndFacades(g, m, glassSpecs, clothSpecs);
  buildSideArcadeElevations(g, m, glassSpecs, clothSpecs);
  buildWalkableInterior(g, m);
  buildMansardAndSkylightRoof(g, m, glassSpecs);

  const { offX, offY, offZ } = measureOffsets(g);
  const mX = (vx) => r4((vx + 0.5) * VS + offX);
  const mY = (vy) => r4(vy * VS + offY);
  const mZ = (vz) => r4((vz + 0.5) * VS + offZ);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) => {
      const item = {
        position: Object.freeze([mX(p.vx), mY(p.vy), mZ(p.vz)]),
        size: Object.freeze([r4(p.wVox * VS), r4(p.hVox * VS)]),
        tint: p.tint,
      };
      if (p.rotX || p.rotY || p.rotZ) {
        item.rotation = Object.freeze([r4(p.rotX || 0), r4(p.rotY || 0), r4(p.rotZ || 0)]);
      }
      return Object.freeze(item);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((c) =>
      Object.freeze({
        position: Object.freeze([mX(c.vx), mY(c.vy), mZ(c.vz)]),
        size: Object.freeze([r4(c.wM), r4(c.hM)]),
        rotation: Object.freeze(c.rot.map(r4)),
        tint: c.tint,
        pin: c.pin || 'top',
        amplitude: c.amp ?? 0.06,
      })
    )
  );

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.6,"z":7.275},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.6,"z":6.375},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.6,"z":7.275},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.675,"y":1.5,"z":-0.4325},"yaw":3.1416},"contactLocal":{"position":{"x":-0.675,"y":1.5,"z":-1.1325},"yaw":3.1416},"exitLocal":{"position":{"x":-0.675,"y":1.5,"z":-0.4325},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.7875,"y":0.6,"z":-0.9987},"yaw":3.1416},"contactLocal":{"position":{"x":0.7875,"y":0.6,"z":-1.6987},"yaw":3.1416},"exitLocal":{"position":{"x":0.7875,"y":0.6,"z":-0.9987},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.6,6.375]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.675,1.5,-1.1325]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.7875,0.6,-1.6987],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[17.45,13.25,13.85],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.5431,0.5,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.0369,0.5,0],"yaw":0,"sizeM":[0.93,4.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.5431,0.5,0],"yaw":0,"sizeM":[0.93,4.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-3.0369,"z":0,"hx":3.2901,"hz":4.959,"floorY":0.5,"ceiling":4.1},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":3.3301,"z":0,"hx":2.997,"hz":4.959,"floorY":0.5,"ceiling":4.1},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-3.0369,"z":0,"hx":3.2901,"hz":4.959,"floorY":4.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":3.3301,"z":0,"hx":2.997,"hz":4.959,"floorY":4.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3919,0.5,0],[1.8316,0.5,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.3919,4.75,0],[1.8316,4.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-3.0369,0.5,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[3.3301,0.5,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-3.0369,4.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[3.3301,4.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-3.5431,"z":0,"hx":2.7839,"hz":4.959,"floorY":0.5,"ceiling":4.1},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.8239,"z":0,"hx":3.5031,"hz":4.959,"floorY":0.5,"ceiling":4.1},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-3.5431,"z":0,"hx":2.7839,"hz":4.959,"floorY":4.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.8239,"z":0,"hx":3.5031,"hz":4.959,"floorY":4.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-2.1511,0.5,0],[1.0724,0.5,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-2.1511,4.75,0],[1.0724,4.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-3.5431,0.5,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.8239,0.5,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-3.5431,4.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.8239,4.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
  }
  return handle;
}
export const buildVisual = build;
