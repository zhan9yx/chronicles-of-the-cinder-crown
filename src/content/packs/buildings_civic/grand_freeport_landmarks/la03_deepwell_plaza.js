/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_deepwell_plaza.js
 * Skill 15 Mastercraft Standalone Landmark Module:
 * `c9_fpt_deepwell_collar_plaza` (深井主井石坛 / Monumental Deepwell Collar Plaza)
 *
 * Greysail Grand Freeport (LA03) fortified wellhead complex framing an open central
 * octagonal deepwell descent shaft, 4 stepped corner commemorative obelisk pylons with
 * forged iron brazier cages, 4 cardinal monumental triumphal arch portals (>= 3.0m x 3.6m),
 * 3-story walkable perimeter galleries with staircases, recessed iron-mullioned lantern
 * windows (glassPanes), hanging expedition banners (clothParts), ceremonial recessed
 * stone drainage catch basins (waterCavities), and an overhead iron-timber winch truss
 * bridge spanning the shaft.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_deepwell_collar_plaza';

const VOXEL_SIZE = 0.075;
const DIM_X = 224;
const DIM_Y = 208;
const DIM_Z = 216;

const CX = 112;
const CZ = 108;

const A = 12;
const B = 212;
const C = 12;
const D = 204;
const GRADE = 10;
const PLATE = 146;

const FLOOR1_Y = 64;
const FLOOR2_Y = 106;
const SHAFT_RADIUS = 36;
const COLLAR_OUTER_R = 45;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  grade: GRADE,
  plate: PLATE,
});

const round4 = (n) => Math.round(n * 10000) / 10000;

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Broad-course ashlar painter: crisp horizontal coursing that merges cleanly in greedy meshing
function makeBroadAshlarPainter(hex) {
  const tones = [shiftHex(hex, -14), hex, shiftHex(hex, 10)];
  return (x, y, z) => {
    const course = Math.floor(y / 16);
    const block = Math.floor((x + z + (course % 2) * 14) / 38);
    return tones[((block * 3 + course) % 3 + 3) % 3];
  };
}

// Wide timber deck plank painter (runs along X, merges cleanly across long strips)
function makePlankPainter(hex) {
  const a = shiftHex(hex, -10);
  const b = hex;
  const c = shiftHex(hex, 10);
  return (_x, _y, z) => {
    const strip = Math.floor(z / 16) % 3;
    return strip === 0 ? a : strip === 1 ? b : c;
  };
}

// Clean banded slate roof course painter
function makeSlatePainter(hex) {
  const dark = shiftHex(hex, -12);
  const mid = hex;
  const light = shiftHex(hex, 12);
  return (_x, y, _z) => {
    const band = Math.floor(y / 12) % 3;
    return band === 0 ? dark : band === 1 ? mid : light;
  };
}

function createPalettePainters() {
  const pal = FREEPORT_DISTRICT_PALETTES.citadel_granite_blackiron;
  return {
    pal,
    basaltDark: makeBroadAshlarPainter(pal.foundationA),
    basaltMid: makeBroadAshlarPainter(pal.foundationB),
    basaltTrim: pal.foundationTrim,
    mossA: pal.tideMossA,
    mossB: pal.tideMossB,
    wallA: makeBroadAshlarPainter(pal.wallPrimary),
    wallB: makeBroadAshlarPainter(pal.wallSecondary),
    wallC: makeBroadAshlarPainter(pal.wallTertiary),
    wallShadow: pal.wallShadow,
    quoinDark: pal.quoinDark,
    quoinLight: pal.quoinLight,
    pilaster: pal.pilasterStone,
    cornice: pal.corniceTrim,
    oak: pal.timberFrame,
    plank: makePlankPainter(pal.timberPlank),
    plankLight: makePlankPainter(pal.timberLight),
    slate: makeSlatePainter(pal.roofPrimary),
    slateDark: pal.roofSecondary,
    slateLight: pal.roofLight,
    slateDeep: pal.roofDark,
    shutter: pal.shutterHex,
    iron: paint('metal', pal.metalDark),
    ironFlat: pal.metalDark,
    bronze: paint('metal', pal.bronzeMid),
    bronzeFlat: pal.bronzeMid,
    gilt: pal.bronzeBright,
    verdigris: pal.verdigrisHex,
    ridge: pal.roofRidge,
    bannerRed: pal.awningA,
    bannerGold: pal.bannerAccent,
    bannerIvory: pal.awningB,
    lanternGlow: pal.lanternCore,
    emberGlow: pal.windowGlow,
  };
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, Math.floor((ax + az) * 0.70710678));
}

function toWorldX(vx) {
  return round4((vx - (CX + 0.5)) * VOXEL_SIZE);
}

function toWorldY(vy) {
  return round4(vy * VOXEL_SIZE);
}

function toWorldZ(vz) {
  return round4((vz - (CZ + 0.5)) * VOXEL_SIZE);
}

const WATER_CAVITIES_VOX = Object.freeze([
  Object.freeze({ id: 'nw_collar_catch_basin', x0: 5, x1: 11, y0: 5, y1: 9, z0: 42, z1: 66 }),
  Object.freeze({ id: 'sw_collar_catch_basin', x0: 5, x1: 11, y0: 5, y1: 9, z0: 150, z1: 174 }),
  Object.freeze({ id: 'ne_collar_catch_basin', x0: 213, x1: 219, y0: 5, y1: 9, z0: 42, z1: 66 }),
  Object.freeze({ id: 'se_collar_catch_basin', x0: 213, x1: 219, y0: 5, y1: 9, z0: 150, z1: 174 }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    round4((FLOOR1_Y - GRADE) * VOXEL_SIZE),
    round4((FLOOR2_Y - FLOOR1_Y) * VOXEL_SIZE),
    round4((PLATE - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 'deepwell_collar_ground_gallery',
      floorId: 0,
      floorY: toWorldY(GRADE),
      ceilingY: toWorldY(FLOOR1_Y - 2),
      kind: 'wellhead_dispatch_gallery',
      x: 0,
      z: 0,
      hx: round4((B - A - 12) * 0.5 * VOXEL_SIZE),
      hz: round4((D - C - 12) * 0.5 * VOXEL_SIZE),
      centralVoidRadiusM: round4(SHAFT_RADIUS * VOXEL_SIZE),
    }),
    Object.freeze({
      roomId: 'deepwell_mid_dispatch_gallery',
      floorId: 1,
      floorY: toWorldY(FLOOR1_Y),
      ceilingY: toWorldY(FLOOR2_Y - 2),
      kind: 'expedition_staging_gallery',
      x: 0,
      z: 0,
      hx: round4((B - A - 12) * 0.5 * VOXEL_SIZE),
      hz: round4((D - C - 12) * 0.5 * VOXEL_SIZE),
      centralVoidRadiusM: round4(SHAFT_RADIUS * VOXEL_SIZE),
    }),
    Object.freeze({
      roomId: 'deepwell_upper_winch_gallery',
      floorId: 2,
      floorY: toWorldY(FLOOR2_Y),
      ceilingY: toWorldY(PLATE - 2),
      kind: 'winch_observation_gallery',
      x: 0,
      z: 0,
      hx: round4((B - A - 12) * 0.5 * VOXEL_SIZE),
      hz: round4((D - C - 12) * 0.5 * VOXEL_SIZE),
      centralVoidRadiusM: round4(SHAFT_RADIUS * VOXEL_SIZE),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_nw_0_to_1',
      fromFloor: 0,
      toFloor: 1,
      fromY: toWorldY(GRADE),
      toY: toWorldY(FLOOR1_Y),
      x: toWorldX(42),
      z: toWorldZ(48),
      widthM: round4(14 * VOXEL_SIZE),
      runM: round4(54 * VOXEL_SIZE),
      direction: '+x',
    }),
    Object.freeze({
      id: 'stair_se_0_to_1',
      fromFloor: 0,
      toFloor: 1,
      fromY: toWorldY(GRADE),
      toY: toWorldY(FLOOR1_Y),
      x: toWorldX(182),
      z: toWorldZ(168),
      widthM: round4(14 * VOXEL_SIZE),
      runM: round4(54 * VOXEL_SIZE),
      direction: '-x',
    }),
    Object.freeze({
      id: 'stair_ne_1_to_2',
      fromFloor: 1,
      toFloor: 2,
      fromY: toWorldY(FLOOR1_Y),
      toY: toWorldY(FLOOR2_Y),
      x: toWorldX(182),
      z: toWorldZ(48),
      widthM: round4(14 * VOXEL_SIZE),
      runM: round4(42 * VOXEL_SIZE),
      direction: '-x',
    }),
    Object.freeze({
      id: 'stair_sw_1_to_2',
      fromFloor: 1,
      toFloor: 2,
      fromY: toWorldY(FLOOR1_Y),
      toY: toWorldY(FLOOR2_Y),
      x: toWorldX(42),
      z: toWorldZ(168),
      widthM: round4(14 * VOXEL_SIZE),
      runM: round4(42 * VOXEL_SIZE),
      direction: '+x',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'portal_south',
      face: 'front',
      x: 0,
      y: toWorldY(GRADE),
      z: toWorldZ(D),
      clearWidthM: round4(42 * VOXEL_SIZE),
      clearHeightM: round4(52 * VOXEL_SIZE),
    }),
    Object.freeze({
      id: 'portal_north',
      face: 'rear',
      x: 0,
      y: toWorldY(GRADE),
      z: toWorldZ(C),
      clearWidthM: round4(42 * VOXEL_SIZE),
      clearHeightM: round4(52 * VOXEL_SIZE),
    }),
    Object.freeze({
      id: 'portal_west',
      face: 'left',
      x: toWorldX(A),
      y: toWorldY(GRADE),
      z: 0,
      clearWidthM: round4(42 * VOXEL_SIZE),
      clearHeightM: round4(52 * VOXEL_SIZE),
    }),
    Object.freeze({
      id: 'portal_east',
      face: 'right',
      x: toWorldX(B),
      y: toWorldY(GRADE),
      z: 0,
      clearWidthM: round4(42 * VOXEL_SIZE),
      clearHeightM: round4(52 * VOXEL_SIZE),
    }),
  ]),
  shaftMeta: Object.freeze({
    shape: 'octagonal',
    centerX: 0,
    centerZ: 0,
    clearRadiusM: round4(SHAFT_RADIUS * VOXEL_SIZE),
    clearDiameterM: round4(SHAFT_RADIUS * 2 * VOXEL_SIZE),
    collarOuterRadiusM: round4(COLLAR_OUTER_R * VOXEL_SIZE),
    openFromY: 0,
    openToRoofOculusY: toWorldY(166),
    winchBridgeDeckY: toWorldY(154),
    winchHookY: toWorldY(128),
  }),
  waterCavities: Object.freeze(
    WATER_CAVITIES_VOX.map((cav) =>
      Object.freeze({
        id: cav.id,
        min: Object.freeze([toWorldX(cav.x0), toWorldY(cav.y0), toWorldZ(cav.z0)]),
        max: Object.freeze([toWorldX(cav.x1 + 1), toWorldY(cav.y1 + 1), toWorldZ(cav.z1 + 1)]),
        surfaceY: toWorldY(cav.y1 - 0.5),
      })
    )
  ),
});

export const spec = Object.freeze({
  id: entryId,
  name: '深井主井石坛',
  nameEn: 'Monumental Deepwell Collar Plaza',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  districtId: 'freeport_deepwell_monument_plaza',
  paletteKey: 'citadel_granite_blackiron',
  silhouetteType: 'deepwell_collar',
  stories: 3,
  footprintW: 16.2,
  footprintD: 15.6,
  wallHeightM: 10.2,
  doorClearWidthM: 3.0,
  doorClearHeightM: 3.6,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  facadePlan,
  interiorMeta,
});

function buildPlinthAndDrainageBasins(g, P) {
  // Grounded stepped basalt-granite foundation plinth from y=0 to GRADE
  g.box(4, 0, 4, 220, 4, 212, P.basaltDark);
  g.box(7, 5, 7, 217, 8, 209, P.basaltMid);
  g.box(10, 9, 10, 214, GRADE, 206, P.basaltTrim);

  // Outer foundation buttress toes & moss accents seated at y=0
  for (let x = 8; x <= 216; x += 16) {
    g.box(x - 2, 0, 4, x + 2, 6, 6, P.quoinDark);
    g.box(x - 2, 0, 210, x + 2, 6, 212, P.quoinDark);
    if (x % 32 === 8) {
      g.box(x - 1, 0, 4, x + 1, 2, 4, P.mossA);
      g.box(x - 1, 0, 212, x + 1, 2, 212, P.mossB);
    }
  }
  for (let z = 8; z <= 208; z += 16) {
    g.box(4, 0, z - 2, 6, 6, z + 2, P.quoinDark);
    g.box(218, 0, z - 2, 220, 6, z + 2, P.quoinDark);
    if (z % 32 === 8) {
      g.box(4, 0, z - 1, 4, 2, z + 1, P.mossB);
      g.box(220, 0, z - 1, 220, 2, z + 1, P.mossA);
    }
  }

  // Ceremonial recessed stone rainwater catch basins (clean carved air cavities only)
  for (const cav of WATER_CAVITIES_VOX) {
    g.box(cav.x0 - 1, 0, cav.z0 - 1, cav.x1 + 1, cav.y1, cav.z1 + 1, P.basaltMid);
    g.box(cav.x0 - 1, cav.y1, cav.z0 - 1, cav.x1 + 1, cav.y1 + 1, cav.z1 + 1, P.basaltTrim);
    g.clearBox(cav.x0, cav.y0, cav.z0, cav.x1, cav.y1 + 1, cav.z1);
    for (let z = cav.z0 + 3; z <= cav.z1 - 3; z += 5) {
      g.box(cav.x0, cav.y0, z, cav.x1, cav.y0, z, P.ironFlat, 'metal');
    }
  }
}

function buildPerimeterWallsAndFloors(g, P) {
  const WT = 5;
  // Ground tier (basalt-granite lower wall)
  g.box(A, GRADE, C, B, FLOOR1_Y - 1, C + WT, P.wallC);
  g.box(A, GRADE, D - WT, B, FLOOR1_Y - 1, D, P.wallC);
  g.box(A, GRADE, C, A + WT, FLOOR1_Y - 1, D, P.wallC);
  g.box(B - WT, GRADE, C, B, FLOOR1_Y - 1, D, P.wallC);

  // Mid tier (dispatch gallery granite ashlar)
  g.box(A, FLOOR1_Y, C, B, FLOOR2_Y - 1, C + WT, P.wallB);
  g.box(A, FLOOR1_Y, D - WT, B, FLOOR2_Y - 1, D, P.wallB);
  g.box(A, FLOOR1_Y, C, A + WT, FLOOR2_Y - 1, D, P.wallB);
  g.box(B - WT, FLOOR1_Y, C, B, FLOOR2_Y - 1, D, P.wallB);

  // Upper tier (observation gallery lighter dressed granite)
  g.box(A, FLOOR2_Y, C, B, PLATE, C + WT, P.wallA);
  g.box(A, FLOOR2_Y, D - WT, B, PLATE, D, P.wallA);
  g.box(A, FLOOR2_Y, C, A + WT, PLATE, D, P.wallA);
  g.box(B - WT, FLOOR2_Y, C, B, PLATE, D, P.wallA);

  // Interior floor slabs for Floor 1 and Floor 2 (timber plank decks on heavy oak joists)
  g.box(A + WT + 1, FLOOR1_Y - 2, C + WT + 1, B - WT - 1, FLOOR1_Y - 1, D - WT - 1, P.oak);
  g.box(A + WT + 1, FLOOR1_Y, C + WT + 1, B - WT - 1, FLOOR1_Y, D - WT - 1, P.plank);

  g.box(A + WT + 1, FLOOR2_Y - 2, C + WT + 1, B - WT - 1, FLOOR2_Y - 1, D - WT - 1, P.oak);
  g.box(A + WT + 1, FLOOR2_Y, C + WT + 1, B - WT - 1, FLOOR2_Y, D - WT - 1, P.plankLight);

  // Ground floor stone paving with cardinal inlay walkways
  g.box(A + WT + 1, GRADE, C + WT + 1, B - WT - 1, GRADE, D - WT - 1, P.wallShadow);
  g.box(CX - 22, GRADE, C + WT + 1, CX + 22, GRADE, D - WT - 1, P.basaltTrim);
  g.box(A + WT + 1, GRADE, CZ - 22, B - WT - 1, GRADE, CZ + 22, P.basaltTrim);
}

function carveCentralOctagonalShaftAndCollar(g, P) {
  for (let z = CZ - COLLAR_OUTER_R - 4; z <= CZ + COLLAR_OUTER_R + 4; z += 1) {
    for (let x = CX - COLLAR_OUTER_R - 4; x <= CX + COLLAR_OUTER_R + 4; x += 1) {
      const dist = octDist(x - CX, z - CZ);
      if (dist < SHAFT_RADIUS) {
        g.clearBox(x, 0, z, x, DIM_Y - 1, z);
        continue;
      }
      if (dist <= COLLAR_OUTER_R) {
        const angle = Math.atan2(z - CZ, x - CX);
        const wedge = Math.abs(Math.sin(angle * 8)) < 0.08;
        const collarTop = dist <= SHAFT_RADIUS + 4 ? GRADE + 13 : GRADE + 5;
        g.box(x, 0, z, x, collarTop, z, wedge ? P.quoinDark : dist <= SHAFT_RADIUS + 3 ? P.basaltTrim : P.basaltMid);
        if (dist === SHAFT_RADIUS + 4) {
          g.box(x, GRADE + 9, z, x, GRADE + 11, z, P.bronzeFlat, 'metal');
        }
      }
      if (dist >= SHAFT_RADIUS && dist <= SHAFT_RADIUS + 2) {
        const isPost = (Math.abs(x - CX) + Math.abs(z - CZ)) % 12 === 0;
        const railH1 = FLOOR1_Y + (isPost ? 14 : 11);
        const railH2 = FLOOR2_Y + (isPost ? 14 : 11);
        if (dist === SHAFT_RADIUS || isPost) {
          g.box(x, FLOOR1_Y + 1, z, x, FLOOR1_Y + 3, z, P.basaltTrim);
          g.box(x, FLOOR2_Y + 1, z, x, FLOOR2_Y + 3, z, P.basaltTrim);
          if (isPost) {
            g.box(x, FLOOR1_Y + 4, z, x, railH1, z, P.pilaster);
            g.box(x, FLOOR2_Y + 4, z, x, railH2, z, P.pilaster);
          } else {
            g.box(x, FLOOR1_Y + 11, z, x, FLOOR1_Y + 12, z, P.ironFlat, 'metal');
            g.box(x, FLOOR2_Y + 11, z, x, FLOOR2_Y + 12, z, P.ironFlat, 'metal');
          }
        }
      }
    }
  }

  // 4 diagonal octagonal collar piers supporting upper galleries
  const diag = Math.round(COLLAR_OUTER_R * 0.78);
  const shaftPiers = [
    [CX - diag, CZ - diag],
    [CX + diag, CZ - diag],
    [CX - diag, CZ + diag],
    [CX + diag, CZ + diag],
  ];
  for (const [px, pz] of shaftPiers) {
    g.box(px - 4, 0, pz - 4, px + 4, PLATE - 2, pz + 4, P.quoinLight);
    g.box(px - 5, GRADE, pz - 5, px + 5, GRADE + 6, pz + 5, P.basaltTrim);
    g.box(px - 5, FLOOR1_Y - 3, pz - 5, px + 5, FLOOR1_Y + 1, pz + 5, P.cornice);
    g.box(px - 5, FLOOR2_Y - 3, pz - 5, px + 5, FLOOR2_Y + 1, pz + 5, P.cornice);
    g.box(px - 5, PLATE - 4, pz - 5, px + 5, PLATE, pz + 5, P.cornice);
  }
}

function buildInteriorStaircases(g, P) {
  const buildFlight = (startX, zCenter, dirX, yStart, yEnd) => {
    const steps = Math.floor((yEnd - yStart) / 2);
    const halfW = 6;
    const xLo = Math.min(startX, startX + dirX * (steps * 2 + 4));
    const xHi = Math.max(startX, startX + dirX * (steps * 2 + 4));
    g.clearBox(xLo, yEnd - 2, zCenter - halfW - 1, xHi, yEnd + 2, zCenter + halfW + 1);
    for (let s = 0; s < steps; s += 1) {
      const sx0 = startX + dirX * (s * 2);
      const sx1 = sx0 + dirX;
      const sy = yStart + s * 2;
      g.box(
        Math.min(sx0, sx1),
        Math.max(yStart, sy - 4),
        zCenter - halfW,
        Math.max(sx0, sx1),
        sy + 1,
        zCenter + halfW,
        P.basaltMid
      );
      g.box(
        Math.min(sx0, sx1),
        sy + 2,
        zCenter - halfW,
        Math.max(sx0, sx1),
        sy + 2,
        zCenter + halfW,
        P.basaltTrim
      );
      g.box(Math.min(sx0, sx1), sy + 3, zCenter - halfW, Math.max(sx0, sx1), sy + 10, zCenter - halfW, P.ironFlat, 'metal');
      g.box(Math.min(sx0, sx1), sy + 3, zCenter + halfW, Math.max(sx0, sx1), sy + 10, zCenter + halfW, P.ironFlat, 'metal');
    }
  };

  buildFlight(36, 44, 1, GRADE, FLOOR1_Y);
  buildFlight(188, 172, -1, GRADE, FLOOR1_Y);
  buildFlight(188, 44, -1, FLOOR1_Y, FLOOR2_Y);
  buildFlight(36, 172, 1, FLOOR1_Y, FLOOR2_Y);
}

function buildCornerObeliskPylons(g, P) {
  const corners = [
    [A + 6, C + 6],
    [B - 6, C + 6],
    [A + 6, D - 6],
    [B - 6, D - 6],
  ];

  for (const [px, pz] of corners) {
    // Solid base seated to y = 0
    g.box(px - 14, 0, pz - 14, px + 14, GRADE + 4, pz + 14, P.basaltDark);
    g.box(px - 12, GRADE + 5, pz - 12, px + 12, FLOOR1_Y - 1, pz + 12, P.quoinDark);

    for (let y = GRADE + 6; y < FLOOR1_Y - 2; y += 8) {
      g.box(px - 13, y, pz - 13, px + 13, y + 3, pz + 13, P.quoinLight);
    }

    // Mid-tier commemorative obelisk shaft
    g.box(px - 13, FLOOR1_Y - 1, pz - 13, px + 13, FLOOR1_Y + 2, pz + 13, P.cornice);
    g.box(px - 11, FLOOR1_Y + 3, pz - 11, px + 11, 118, pz + 11, P.wallB);

    // Recessed expedition stela plaques on all 4 faces
    g.clearBox(px - 5, FLOOR1_Y + 10, pz - 11, px + 5, 108, pz - 10);
    g.clearBox(px - 5, FLOOR1_Y + 10, pz + 10, px + 5, 108, pz + 11);
    g.clearBox(px - 11, FLOOR1_Y + 10, pz - 5, px - 10, 108, pz + 5);
    g.clearBox(px + 10, FLOOR1_Y + 10, pz - 5, px + 11, 108, pz + 5);

    for (let y = FLOOR1_Y + 16; y <= 104; y += 12) {
      g.box(px - 9, y, pz - 9, px + 9, y + 1, pz + 9, P.bronze, 'metal');
    }

    // Upper stepped obelisk taper
    g.box(px - 12, 118, pz - 12, px + 12, 121, pz + 12, P.cornice);
    g.box(px - 10, 122, pz - 10, px + 10, 146, pz + 10, P.wallA);
    g.box(px - 11, 145, pz - 11, px + 11, 148, pz + 11, P.cornice);
    g.box(px - 8, 149, pz - 8, px + 8, 168, pz + 8, P.pilaster);
    g.box(px - 9, 160, pz - 9, px + 9, 162, pz + 9, P.verdigris);

    // Corbeled stone brazier deck
    g.box(px - 10, 169, pz - 10, px + 10, 172, pz + 10, P.basaltTrim);
    g.box(px - 11, 173, pz - 11, px + 11, 176, pz + 11, P.cornice);

    // Forged blackiron brazier bowl & cage
    g.box(px - 7, 177, pz - 7, px + 7, 179, pz + 7, P.iron, 'metal');
    g.box(px - 6, 180, pz - 6, px + 6, 182, pz + 6, P.bronze, 'metal');
    g.box(px - 4, 181, pz - 4, px + 4, 188, pz + 4, P.emberGlow, 'emissive_lamp');
    g.box(px - 2, 189, pz - 2, px + 2, 192, pz + 2, P.lanternGlow, 'emissive_lamp');
    for (const sx of [-6, 6]) {
      for (const sz of [-6, 6]) {
        g.box(px + sx, 180, pz + sz, px + sx, 195, pz + sz, P.ironFlat, 'metal');
      }
    }
    g.box(px - 6, 194, pz - 6, px + 6, 195, pz - 6, P.ironFlat, 'metal');
    g.box(px - 6, 194, pz + 6, px + 6, 195, pz + 6, P.ironFlat, 'metal');
    g.box(px - 6, 194, pz - 6, px - 6, 195, pz + 6, P.ironFlat, 'metal');
    g.box(px + 6, 194, pz - 6, px + 6, 195, pz + 6, P.ironFlat, 'metal');
    g.box(px - 3, 196, pz - 3, px + 3, 198, pz + 3, P.bronzeFlat, 'metal');
    g.box(px - 1, 199, pz - 1, px + 1, 203, pz + 1, P.gilt, 'metal');
  }
}

function buildFourCardinalsAndRelief(g, P) {
  const glassSpecs = [];
  const clothSpecs = [];

  const faces = [
    { face: 'front', plane: D, uMin: A, uMax: B, uMid: CX, isSide: false, sign: 1 },
    { face: 'rear', plane: C, uMin: A, uMax: B, uMid: CX, isSide: false, sign: -1 },
    { face: 'left', plane: A, uMin: C, uMax: D, uMid: CZ, isSide: true, sign: -1 },
    { face: 'right', plane: B, uMin: C, uMax: D, uMid: CZ, isSide: true, sign: 1 },
  ];

  for (const f of faces) {
    const stamp = wallFrame(g, f.face, f.plane);
    const { uMin, uMax, uMid } = f;

    // 1. Projecting belt courses, molded sills, dentil friezes, and cornice bands
    stamp(uMin, GRADE, 0, uMax, GRADE + 2, 3, P.basaltTrim);
    stamp(uMin, 34, 0, uMax, 36, 2, P.quoinLight);
    stamp(uMin, FLOOR1_Y - 3, 0, uMax, FLOOR1_Y, 3, P.cornice);
    stamp(uMin, 84, 0, uMax, 85, 2, P.quoinLight);
    stamp(uMin, FLOOR2_Y - 3, 0, uMax, FLOOR2_Y, 3, P.cornice);
    stamp(uMin, 126, 0, uMax, 127, 2, P.quoinLight);
    stamp(uMin, PLATE - 5, 0, uMax, PLATE - 4, 2, P.basaltTrim);
    stamp(uMin, PLATE - 2, 0, uMax, PLATE, 4, P.cornice);
    for (let u = uMin + 4; u <= uMax - 4; u += 6) {
      stamp(u, PLATE - 4, 2, u + 2, PLATE - 3, 3, P.pilaster);
    }

    for (let y = GRADE + 6; y <= PLATE - 8; y += 10) {
      stamp(uMin + 14, y, 0, uMax - 14, y + 1, 2, P.wallShadow);
    }

    // 2. Cardinal Monumental Triumphal Arch Portal (>= 3.0m x 3.6m clear)
    const portalHalf = 21;
    const portalSpring = 46;
    const carvePortal = (u0, v0, d0, u1, v1, d1) => {
      const a0 = f.isSide ? [f.plane + f.sign * d0, v0, u0] : [u0, v0, f.plane + f.sign * d0];
      const b0 = f.isSide ? [f.plane + f.sign * d1, v1, u1] : [u1, v1, f.plane + f.sign * d1];
      g.clearBox(
        Math.min(a0[0], b0[0]),
        Math.min(a0[1], b0[1]),
        Math.min(a0[2], b0[2]),
        Math.max(a0[0], b0[0]),
        Math.max(a0[1], b0[1]),
        Math.max(a0[2], b0[2])
      );
    };

    carvePortal(uMid - portalHalf, GRADE + 1, -8, uMid + portalHalf, portalSpring, 4);
    for (let du = -portalHalf; du <= portalHalf; du += 1) {
      const archH = Math.floor(Math.sqrt(Math.max(0, portalHalf * portalHalf - du * du)));
      carvePortal(uMid + du, portalSpring, -8, uMid + du, portalSpring + archH, 4);
    }

    steppedPier(stamp, {
      center: uMid - portalHalf - 5,
      base: GRADE,
      spring: portalSpring + 2,
      half: 4,
      stone: P.quoinLight,
      trim: P.cornice,
    });
    steppedPier(stamp, {
      center: uMid + portalHalf + 5,
      base: GRADE,
      spring: portalSpring + 2,
      half: 4,
      stone: P.quoinLight,
      trim: P.cornice,
    });

    archRing(stamp, {
      center: uMid,
      spring: portalSpring,
      radius: portalHalf,
      thickness: 6,
      depth: 5,
      stone: P.pilaster,
      joint: P.quoinDark,
      key: P.cornice,
    });

    for (let du = -portalHalf + 5; du <= portalHalf - 5; du += 6) {
      const archTop = portalSpring + Math.floor(Math.sqrt(Math.max(0, portalHalf * portalHalf - du * du)));
      stamp(uMid + du, archTop - 4, -2, uMid + du + 1, archTop, -1, P.ironFlat, 'metal');
    }
    stamp(uMid - 28, 72, 0, uMid + 28, 76, 4, P.cornice);
    stamp(uMid - 24, 77, 0, uMid + 24, 82, 3, P.basaltTrim);
    stamp(uMid - 10, 77, 3, uMid + 10, 81, 4, P.bronze, 'metal');

    // Upper triumphal gallery triple-arcade loggia
    for (const offset of [-18, 0, 18]) {
      const wu = uMid + offset;
      carvePortal(wu - 5, 112, -5, wu + 5, 134, 2);
      stamp(wu - 6, 110, -2, wu + 6, 111, 3, P.cornice);
      stamp(wu - 6, 135, -1, wu + 6, 137, 3, P.pilaster);
      stamp(wu, 112, -2, wu, 134, -2, P.ironFlat, 'metal');
      stamp(wu - 5, 123, -2, wu + 5, 123, -2, P.ironFlat, 'metal');
      glassSpecs.push({
        face: f.face,
        isSide: f.isSide,
        plane: f.plane,
        sign: f.sign,
        u: wu,
        y0: 112,
        wCells: 10,
        hCells: 22,
        tint: 0x9fc2d4,
      });
    }
    for (const offset of [-16, 0, 16]) {
      const nu = uMid + offset;
      stamp(nu - 6, 86, 0, nu + 6, 100, 1, P.wallShadow);
      stamp(nu - 7, 86, 1, nu - 6, 100, 3, P.pilaster);
      stamp(nu + 6, 86, 1, nu + 7, 100, 3, P.pilaster);
      stamp(nu - 7, 100, 1, nu + 7, 101, 3, P.cornice);
      stamp(nu - 2, 90, 1, nu + 2, 96, 2, P.verdigris);
    }

    // Flanking iron portal sconces
    for (const sideS of [-1, 1]) {
      const lu = uMid + sideS * (portalHalf + 11);
      stamp(lu - 1, 38, 1, lu + 1, 40, 4, P.ironFlat, 'metal');
      stamp(lu - 2, 41, 2, lu + 2, 46, 5, P.lanternGlow, 'emissive_lamp');
      stamp(lu - 2, 47, 2, lu + 2, 48, 5, P.bronzeFlat, 'metal');
    }

    // Hanging expedition banners flanking each cardinal portal
    for (const sideS of [-1, 1]) {
      const bu = uMid + sideS * (portalHalf + 11);
      stamp(bu - 5, 102, 1, bu + 5, 103, 5, P.ironFlat, 'metal');
      stamp(bu - 6, 101, 4, bu - 5, 104, 5, P.bronzeFlat, 'metal');
      stamp(bu + 5, 101, 4, bu + 6, 104, 5, P.bronzeFlat, 'metal');
      clothSpecs.push({
        face: f.face,
        isSide: f.isSide,
        plane: f.plane,
        sign: f.sign,
        u: bu,
        yCenter: 80,
        dOut: 4.5,
        wCells: 10,
        hCells: 42,
        tint: sideS < 0 ? P.bannerRed : P.bannerGold,
      });
    }

    // 3. Flanking Buttressed Gallery Bays
    const bayOffsets = f.isSide ? [-56, -38, 38, 56] : [-60, -40, 40, 60];
    const pierOffsets = f.isSide ? [-66, -47, -29, 29, 47, 66] : [-70, -50, -30, 30, 50, 70];

    for (const po of pierOffsets) {
      const pu = uMid + po;
      steppedPier(stamp, {
        center: pu,
        base: GRADE,
        spring: FLOOR1_Y - 2,
        half: 3,
        stone: P.quoinDark,
        trim: P.basaltTrim,
      });
      steppedPier(stamp, {
        center: pu,
        base: FLOOR1_Y,
        spring: FLOOR2_Y - 2,
        half: 3,
        stone: P.quoinLight,
        trim: P.cornice,
      });
      steppedPier(stamp, {
        center: pu,
        base: FLOOR2_Y,
        spring: PLATE - 3,
        half: 2,
        stone: P.pilaster,
        trim: P.cornice,
      });
    }

    for (const bo of bayOffsets) {
      const bu = uMid + bo;
      const tiers = [
        { y0: 20, h: 28, w: 10, tint: 0xe6b86a },
        { y0: 70, h: 24, w: 10, tint: 0x9fc2d4 },
        { y0: 112, h: 22, w: 10, tint: 0x9fc2d4 },
      ];
      for (const tier of tiers) {
        const hw = Math.floor(tier.w / 2);
        carvePortal(bu - hw, tier.y0, -6, bu + hw, tier.y0 + tier.h, 2);
        stamp(bu - hw - 2, tier.y0 - 2, -1, bu + hw + 2, tier.y0 - 1, 3, P.cornice);
        stamp(bu - hw - 2, tier.y0 + tier.h + 1, -1, bu + hw + 2, tier.y0 + tier.h + 2, 3, P.pilaster);
        stamp(bu - hw - 1, tier.y0, 0, bu - hw - 1, tier.y0 + tier.h, 2, P.quoinLight);
        stamp(bu + hw + 1, tier.y0, 0, bu + hw + 1, tier.y0 + tier.h, 2, P.quoinLight);
        stamp(bu, tier.y0, -2, bu, tier.y0 + tier.h, -2, P.ironFlat, 'metal');
        stamp(bu - hw, tier.y0 + Math.floor(tier.h * 0.5), -2, bu + hw, tier.y0 + Math.floor(tier.h * 0.5), -2, P.ironFlat, 'metal');
        glassSpecs.push({
          face: f.face,
          isSide: f.isSide,
          plane: f.plane,
          sign: f.sign,
          u: bu,
          y0: tier.y0,
          wCells: tier.w,
          hCells: tier.h,
          tint: tier.tint,
        });
      }
    }
  }

  return { glassSpecs, clothSpecs };
}

function buildPerimeterSlateRoofAndParapet(g, P) {
  // Crenelated stone parapet wall around the perimeter
  for (let x = A; x <= B; x += 1) {
    const merlon = Math.floor((x - A) / 8) % 2 === 0;
    const h = PLATE + (merlon ? 11 : 6);
    g.box(x, PLATE + 1, C, x, h, C + 3, P.wallA);
    g.box(x, PLATE + 1, D - 3, x, h, D, P.wallA);
    if (merlon) {
      g.box(x, h + 1, C - 1, x, h + 1, C + 4, P.cornice);
      g.box(x, h + 1, D - 4, x, h + 1, D + 1, P.cornice);
    }
  }
  for (let z = C; z <= D; z += 1) {
    const merlon = Math.floor((z - C) / 8) % 2 === 0;
    const h = PLATE + (merlon ? 11 : 6);
    g.box(A, PLATE + 1, z, A + 3, h, z, P.wallA);
    g.box(B - 3, PLATE + 1, z, B, h, z, P.wallA);
    if (merlon) {
      g.box(A - 1, h + 1, z, A + 4, h + 1, z, P.cornice);
      g.box(B - 4, h + 1, z, B + 1, h + 1, z, P.cornice);
    }
  }

  // Stepped slate-blue perimeter ring roof framing the open central octagonal skylight oculus
  for (let z = C + 4; z <= D - 4; z += 1) {
    for (let x = A + 4; x <= B - 4; x += 1) {
      const dist = octDist(x - CX, z - CZ);
      if (dist < SHAFT_RADIUS + 4) continue;
      const edgeDist = Math.min(x - (A + 4), B - 4 - x, z - (C + 4), D - 4 - z);
      const innerDist = dist - (SHAFT_RADIUS + 4);
      // Quantize slope in 2-voxel steps so greedy meshing merges broad slate terraces cleanly
      const rise = Math.min(20, Math.floor(Math.min(edgeDist, innerDist) / 3) * 2);
      const yTop = PLATE + 2 + rise;
      g.box(x, PLATE, z, x, yTop - 2, z, P.oak);
      g.box(x, yTop - 1, z, x, yTop, z, P.slate);
      if (rise >= 18) {
        g.box(x, yTop + 1, z, x, yTop + 2, z, P.ridge, 'metal');
      }
    }
  }

  // Verdigris bronze oculus curb ring crowning the open central shaft at roof level
  for (let z = CZ - SHAFT_RADIUS - 8; z <= CZ + SHAFT_RADIUS + 8; z += 1) {
    for (let x = CX - SHAFT_RADIUS - 8; x <= CX + SHAFT_RADIUS + 8; x += 1) {
      const dist = octDist(x - CX, z - CZ);
      if (dist >= SHAFT_RADIUS + 2 && dist <= SHAFT_RADIUS + 6) {
        g.box(
          x,
          PLATE,
          z,
          x,
          PLATE + 6,
          z,
          dist === SHAFT_RADIUS + 2 ? P.bronzeFlat : P.verdigris,
          dist === SHAFT_RADIUS + 2 ? 'metal' : 1
        );
      }
    }
  }
}

function buildOverheadWinchTrussBridge(g, P) {
  const x0 = CX - 56;
  const x1 = CX + 56;
  const z0 = CZ - 10;
  const z1 = CZ + 10;
  const yDeck = PLATE + 8;
  const yTop = PLATE + 34;

  for (const sx of [x0, x1]) {
    g.box(sx - 5, FLOOR2_Y, z0 - 2, sx + 5, yDeck, z1 + 2, P.basaltMid);
    g.box(sx - 6, yDeck - 2, z0 - 3, sx + 6, yDeck + 1, z1 + 3, P.cornice);
    g.box(sx - 3, yDeck + 2, z0, sx + 3, yTop + 4, z0 + 2, P.iron, 'metal');
    g.box(sx - 3, yDeck + 2, z1 - 2, sx + 3, yTop + 4, z1, P.iron, 'metal');
    g.box(sx - 3, yTop + 2, z0, sx + 3, yTop + 5, z1, P.bronze, 'metal');
  }

  g.box(x0, yDeck, z0, x1, yDeck + 2, z0 + 2, P.ironFlat, 'metal');
  g.box(x0, yDeck, z1 - 2, x1, yDeck + 2, z1, P.ironFlat, 'metal');
  g.box(x0, yTop, z0, x1, yTop + 2, z0 + 2, P.ironFlat, 'metal');
  g.box(x0, yTop, z1 - 2, x1, yTop + 2, z1, P.ironFlat, 'metal');

  g.box(x0 + 4, yDeck, z0 + 3, CX - 10, yDeck + 1, z1 - 3, P.plank);
  g.box(CX + 10, yDeck, z0 + 3, x1 - 4, yDeck + 1, z1 - 3, P.plank);
  g.box(x0 + 4, yDeck - 2, z0 + 2, x1 - 4, yDeck - 1, z0 + 4, P.oak);
  g.box(x0 + 4, yDeck - 2, z1 - 4, x1 - 4, yDeck - 1, z1 - 2, P.oak);

  const span = x1 - x0;
  const bays = 8;
  const bayW = span / bays;
  for (let i = 0; i < bays; i += 1) {
    const bx0 = Math.round(x0 + i * bayW);
    const bx1 = Math.round(x0 + (i + 1) * bayW);
    g.box(bx0 - 1, yDeck, z0, bx0 + 1, yTop, z0 + 1, P.ironFlat, 'metal');
    g.box(bx0 - 1, yDeck, z1 - 1, bx0 + 1, yTop, z1, P.ironFlat, 'metal');
    g.box(bx0 - 1, yTop, z0, bx0 + 1, yTop + 1, z1, P.ironFlat, 'metal');
    const steps = 16;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const dx = Math.round(bx0 + (bx1 - bx0) * t);
      const dy = Math.round(i % 2 === 0 ? yDeck + (yTop - yDeck) * t : yTop - (yTop - yDeck) * t);
      g.box(dx, dy, z0, dx + 1, dy + 1, z0 + 1, P.ironFlat, 'metal');
      g.box(dx, dy, z1 - 1, dx + 1, dy + 1, z1, P.ironFlat, 'metal');
    }
  }

  g.box(CX - 14, yTop + 2, z0 - 1, CX + 14, yTop + 12, z1 + 1, P.verdigris);
  g.box(CX - 15, yTop + 12, z0 - 2, CX + 15, yTop + 14, z1 + 2, P.slateDark);
  g.box(CX - 10, yTop + 15, z0 + 1, CX + 10, yTop + 17, z1 - 1, P.bronze, 'metal');
  g.box(CX - 26, yDeck + 4, z0 + 3, CX - 18, yDeck + 12, z1 - 3, P.bronze, 'metal');
  g.box(CX + 18, yDeck + 4, z0 + 3, CX + 26, yDeck + 12, z1 - 3, P.bronze, 'metal');
  g.box(CX - 6, yDeck + 12, CZ - 2, CX + 6, yDeck + 22, CZ + 2, P.gilt, 'metal');
  g.box(CX - 1, 128, CZ - 1, CX + 1, yDeck + 12, CZ + 1, P.ironFlat, 'metal');
  g.box(CX - 5, 124, CZ - 5, CX + 5, 127, CZ + 5, P.bronzeFlat, 'metal');
  g.box(CX - 2, 122, CZ - 2, CX + 2, 125, CZ + 2, P.lanternGlow, 'emissive_lamp');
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
      const row = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[row + x] !== 0) {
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
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const P = createPalettePainters();

  buildPlinthAndDrainageBasins(g, P);
  buildPerimeterWallsAndFloors(g, P);
  carveCentralOctagonalShaftAndCollar(g, P);
  buildInteriorStaircases(g, P);
  buildCornerObeliskPylons(g, P);
  const { glassSpecs, clothSpecs } = buildFourCardinalsAndRelief(g, P);
  buildPerimeterSlateRoofAndParapet(g, P);
  buildOverheadWinchTrussBridge(g, P);

  const occ = measureOccupiedBounds(g);
  const offX = -((occ.minX + occ.maxX + 1) * 0.5) * VOXEL_SIZE;
  const offY = -(occ.minY * VOXEL_SIZE);
  const offZ = -((occ.minZ + occ.maxZ + 1) * 0.5) * VOXEL_SIZE;

  const mX = (vx) => round4(vx * VOXEL_SIZE + offX);
  const mY = (vy) => round4(vy * VOXEL_SIZE + offY);
  const mZ = (vz) => round4(vz * VOXEL_SIZE + offZ);

  const glassPanes = Object.freeze(
    glassSpecs.map((w) => {
      const size = Object.freeze([round4(w.wCells * VOXEL_SIZE), round4(w.hCells * VOXEL_SIZE)]);
      const gy = mY(w.y0 + w.hCells * 0.5 + 0.5);
      if (!w.isSide) {
        return Object.freeze({
          position: Object.freeze([mX(w.u + 0.5), gy, mZ(w.plane - w.sign * 2.5 + 0.5)]),
          size,
          tint: w.tint,
        });
      }
      return Object.freeze({
        position: Object.freeze([mX(w.plane - w.sign * 2.5 + 0.5), gy, mZ(w.u + 0.5)]),
        rotation: Object.freeze([0, round4(Math.PI * 0.5), 0]),
        size,
        tint: w.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((c) => {
      const size = Object.freeze([round4(c.wCells * VOXEL_SIZE), round4(c.hCells * VOXEL_SIZE)]);
      const gy = mY(c.yCenter);
      if (!c.isSide) {
        return Object.freeze({
          position: Object.freeze([mX(c.u + 0.5), gy, mZ(c.plane + c.sign * c.dOut + 0.5)]),
          size,
          tint: c.tint,
          pin: 'top',
          amplitude: 0.08,
        });
      }
      return Object.freeze({
        position: Object.freeze([mX(c.plane + c.sign * c.dOut + 0.5), gy, mZ(c.u + 0.5)]),
        rotation: Object.freeze([0, round4(Math.PI * 0.5), 0]),
        size,
        tint: c.tint,
        pin: 'top',
        amplitude: 0.08,
      });
    })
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.75,"z":8.5875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.75,"z":7.6875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.75,"z":8.5875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-2.4675,"y":0.75,"z":-0.9375},"yaw":3.1416},"contactLocal":{"position":{"x":-2.4675,"y":0.75,"z":-1.6875},"yaw":3.1416},"exitLocal":{"position":{"x":-2.4675,"y":0.75,"z":-0.9375},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":2.4675,"y":0.75,"z":1.7625},"yaw":3.1416},"contactLocal":{"position":{"x":2.4675,"y":0.75,"z":1.0125},"yaw":3.1416},"exitLocal":{"position":{"x":2.4675,"y":0.75,"z":1.7625},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":1.7625,"y":1.6,"z":-0.9875},"yaw":3.1416},"contactLocal":{"position":{"x":1.7625,"y":1.6,"z":-1.6875},"yaw":3.1416},"exitLocal":{"position":{"x":1.7625,"y":1.6,"z":-0.9875},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.15,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":1.35,"z":7.4875},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":1.35,"z":6.6375},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":1.35,"z":7.4875},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.75,7.6875]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-2.4675,0.75,-1.6875],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[2.4675,0.75,1.0125]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[1.7625,1.6,-1.6875]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.15,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,1.35,6.6375]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[17.075,16.1,16.475],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.4633,0.75,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.9685,0.75,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.4633,0.75,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.9685,"z":0,"hx":3.216,"hz":5.9565,"floorY":0.75,"ceiling":3.85},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":3.256,"z":0,"hx":2.9286,"hz":5.9565,"floorY":0.75,"ceiling":3.85},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-2.9685,"z":0,"hx":3.216,"hz":5.9565,"floorY":4.75,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":3.256,"z":0,"hx":2.9286,"hz":5.9565,"floorY":4.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.3605,0.75,0],[1.7917,0.75,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.3605,4.75,0],[1.7917,4.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.9685,0.75,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[3.256,0.75,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-2.9685,4.75,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[3.256,4.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-3.4633,"z":0,"hx":2.7212,"hz":5.9565,"floorY":0.75,"ceiling":3.85},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.7612,"z":0,"hx":3.4233,"hz":5.9565,"floorY":0.75,"ceiling":3.85},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-3.4633,"z":0,"hx":2.7212,"hz":5.9565,"floorY":4.75,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":2.7612,"z":0,"hx":3.4233,"hz":5.9565,"floorY":4.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-2.1027,0.75,0],[1.0496,0.75,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-2.1027,4.75,0],[1.0496,4.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-3.4633,0.75,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.7612,0.75,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-3.4633,4.75,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[2.7612,4.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
