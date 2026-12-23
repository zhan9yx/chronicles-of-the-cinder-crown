/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_airship_bridge.js
 * Skill 15 Mastercraft standalone building module for LA03 Grand Freeport Landmarks:
 * c9_fpt_airship_mooring_bridge (飞艇云泊廊桥 / Airship Sky-Mooring Gantry Bridge).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_airship_mooring_bridge';

const VOXEL = 0.075;
const DIM_X = 216;
const DIM_Y = 200;
const DIM_Z = 176;

// Outer sea-stone plinth occupies X = 4..211 (15.60m) and Z = 4..171 (12.60m), grounded at Y = 0.
const MID_X = 108;
const MID_Z = 88;
const GRADE = 10;
const FLOOR2_Y = 62;
const FLOOR3_Y = 112;
const PLATE = 146;

const WEST_X0 = 18;
const WEST_X1 = 82;
const EAST_X0 = 134;
const EAST_X1 = 198;
const PIER_Z0 = 22;
const PIER_Z1 = 154;

const WEST_CX = 50;
const EAST_CX = 166;
const BRIDGE_CX = 108;

const local = (x, y, z) => [
  +((x - MID_X) * VOXEL).toFixed(4),
  +(y * VOXEL).toFixed(4),
  +((z - MID_Z) * VOXEL).toFixed(4),
];

export const facadePlan = Object.freeze({
  a: WEST_X0,
  b: EAST_X1,
  c: PIER_Z0,
  d: PIER_Z1,
  grade: GRADE,
  plate: PLATE,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - GRADE) * VOXEL).toFixed(4),
    +((FLOOR3_Y - FLOOR2_Y) * VOXEL).toFixed(4),
    +((PLATE - FLOOR3_Y) * VOXEL).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_cargo_passage',
      name: 'Arched Harbor Cargo Passage',
      story: 1,
      floorY: +(GRADE * VOXEL).toFixed(4),
      ceilingY: +((FLOOR2_Y - 3) * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 84, x1: 132, y0: GRADE, y1: FLOOR2_Y - 3, z0: 22, z1: 154 }),
    }),
    Object.freeze({
      id: 'west_baggage_customs_hall',
      name: 'West Pier Baggage and Customs Hall',
      story: 1,
      floorY: +(GRADE * VOXEL).toFixed(4),
      ceilingY: +((FLOOR2_Y - 3) * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 24, x1: 76, y0: GRADE, y1: FLOOR2_Y - 3, z0: 28, z1: 148 }),
    }),
    Object.freeze({
      id: 'east_winch_cargo_hall',
      name: 'East Pier Winch and Cargo Hall',
      story: 1,
      floorY: +(GRADE * VOXEL).toFixed(4),
      ceilingY: +((FLOOR2_Y - 3) * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 140, x1: 192, y0: GRADE, y1: FLOOR2_Y - 3, z0: 28, z1: 148 }),
    }),
    Object.freeze({
      id: 'second_passenger_concourse',
      name: 'Covered Timber-Truss Passenger Concourse',
      story: 2,
      floorY: +(FLOOR2_Y * VOXEL).toFixed(4),
      ceilingY: +((FLOOR3_Y - 3) * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 24, x1: 192, y0: FLOOR2_Y, y1: FLOOR3_Y - 3, z0: 36, z1: 140 }),
    }),
    Object.freeze({
      id: 'third_sky_mooring_deck',
      name: 'Cantilevered Sky-Mooring Boarding Deck',
      story: 3,
      floorY: +(FLOOR3_Y * VOXEL).toFixed(4),
      ceilingY: +(164 * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 82, x1: 134, y0: FLOOR3_Y, y1: 164, z0: 22, z1: 154 }),
    }),
    Object.freeze({
      id: 'west_dispatch_cabin',
      name: 'West Pier Sky-Dispatcher Control Cabin',
      story: 3,
      floorY: +(FLOOR3_Y * VOXEL).toFixed(4),
      ceilingY: +(PLATE * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 24, x1: 76, y0: FLOOR3_Y, y1: PLATE, z0: 28, z1: 148 }),
    }),
    Object.freeze({
      id: 'east_signal_winch_loft',
      name: 'East Pier Signal and Winch Loft',
      story: 3,
      floorY: +(FLOOR3_Y * VOXEL).toFixed(4),
      ceilingY: +(PLATE * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 140, x1: 192, y0: FLOOR3_Y, y1: PLATE, z0: 28, z1: 148 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_pier_lower_stair',
      kind: 'straight',
      fromStory: 1,
      toStory: 2,
      boundsVoxels: Object.freeze({ x0: 26, x1: 42, y0: GRADE, y1: FLOOR2_Y, z0: 30, z1: 82 }),
      direction: '+z',
    }),
    Object.freeze({
      id: 'west_pier_upper_stair',
      kind: 'straight',
      fromStory: 2,
      toStory: 3,
      boundsVoxels: Object.freeze({ x0: 26, x1: 42, y0: FLOOR2_Y, y1: FLOOR3_Y, z0: 94, z1: 144 }),
      direction: '+z',
    }),
    Object.freeze({
      id: 'east_pier_lower_stair',
      kind: 'straight',
      fromStory: 1,
      toStory: 2,
      boundsVoxels: Object.freeze({ x0: 174, x1: 190, y0: GRADE, y1: FLOOR2_Y, z0: 30, z1: 82 }),
      direction: '+z',
    }),
    Object.freeze({
      id: 'east_pier_upper_stair',
      kind: 'straight',
      fromStory: 2,
      toStory: 3,
      boundsVoxels: Object.freeze({ x0: 174, x1: 190, y0: FLOOR2_Y, y1: FLOOR3_Y, z0: 94, z1: 144 }),
      direction: '+z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_cargo_archway',
      face: 'front',
      story: 1,
      clearWidthMeters: +(44 * VOXEL).toFixed(4),
      clearHeightMeters: +(49 * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 86, x1: 130, y0: GRADE, y1: 59, z0: 146, z1: 158 }),
    }),
    Object.freeze({
      id: 'rear_cargo_archway',
      face: 'rear',
      story: 1,
      clearWidthMeters: +(44 * VOXEL).toFixed(4),
      clearHeightMeters: +(49 * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 86, x1: 130, y0: GRADE, y1: 59, z0: 18, z1: 30 }),
    }),
    Object.freeze({
      id: 'west_harbor_portal',
      face: 'left',
      story: 1,
      clearWidthMeters: +(24 * VOXEL).toFixed(4),
      clearHeightMeters: +(36 * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 16, x1: 24, y0: GRADE, y1: 46, z0: 76, z1: 100 }),
    }),
    Object.freeze({
      id: 'east_cargo_portal',
      face: 'right',
      story: 1,
      clearWidthMeters: +(24 * VOXEL).toFixed(4),
      clearHeightMeters: +(36 * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 192, x1: 200, y0: GRADE, y1: 46, z0: 76, z1: 100 }),
    }),
    Object.freeze({
      id: 'west_passage_arch',
      face: 'interior',
      story: 1,
      clearWidthMeters: +(22 * VOXEL).toFixed(4),
      clearHeightMeters: +(34 * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 76, x1: 84, y0: GRADE, y1: 44, z0: 77, z1: 99 }),
    }),
    Object.freeze({
      id: 'east_passage_arch',
      face: 'interior',
      story: 1,
      clearWidthMeters: +(22 * VOXEL).toFixed(4),
      clearHeightMeters: +(34 * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 132, x1: 140, y0: GRADE, y1: 44, z0: 77, z1: 99 }),
    }),
    Object.freeze({
      id: 'west_deck_exit',
      face: 'interior',
      story: 3,
      clearWidthMeters: +(18 * VOXEL).toFixed(4),
      clearHeightMeters: +(28 * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 76, x1: 84, y0: FLOOR3_Y, y1: 140, z0: 79, z1: 97 }),
    }),
    Object.freeze({
      id: 'east_deck_exit',
      face: 'interior',
      story: 3,
      clearWidthMeters: +(18 * VOXEL).toFixed(4),
      clearHeightMeters: +(28 * VOXEL).toFixed(4),
      boundsVoxels: Object.freeze({ x0: 132, x1: 140, y0: FLOOR3_Y, y1: 140, z0: 79, z1: 97 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '飞艇云泊廊桥',
  nameEn: 'Airship Sky-Mooring Gantry Bridge',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  districtId: 'freeport_lighthouse_sky_pier',
  paletteKey: 'harbor_limestone_bronze',
  silhouetteType: 'gantry_bridge',
  stories: 3,
  footprintW: 15.6,
  footprintD: 12.6,
  wallHeightM: 10.8,
  doorClearWidthM: 2.8,
  doorClearHeightM: 3.5,
  voxelSizeMeters: VOXEL,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.round(r * 1.4142);
}

function makePainters() {
  const pal = FREEPORT_DISTRICT_PALETTES.harbor_limestone_bronze;
  return {
    pal,
    seaStoneA: paint('ashlar', pal.foundationA),
    seaStoneB: paint('ashlar', pal.foundationB),
    seaTrim: pal.foundationTrim,
    mossA: pal.tideMossA,
    mossB: pal.tideMossB,
    wall: paint('ashlar', pal.wallPrimary),
    wallMid: paint('ashlar', pal.wallSecondary),
    wallShade: pal.wallTertiary,
    wallShadow: pal.wallShadow,
    plaster: paint('plaster', pal.wallPrimary),
    quoinDark: pal.quoinDark,
    quoinLight: pal.quoinLight,
    pilaster: pal.pilasterStone,
    cornice: pal.corniceTrim,
    timberDark: paint('timber', pal.timberFrame),
    timberPlank: paint('timber', pal.timberPlank),
    timberLight: paint('timber', pal.timberLight),
    timberFlat: pal.timberFrame,
    shutter: pal.shutterHex,
    slate: paint('tile', pal.roofPrimary),
    slateDark: paint('tile', pal.roofSecondary),
    slateLight: pal.roofLight,
    slateDeep: pal.roofDark,
    ridge: pal.roofRidge,
    iron: paint('metal', pal.metalDark),
    ironFlat: pal.metalDark,
    bronze: paint('metal', pal.bronzeMid),
    bronzeFlat: pal.bronzeMid,
    brass: pal.bronzeBright,
    verdigris: paint('metal', pal.verdigrisHex),
    verdigrisFlat: pal.verdigrisHex,
    awningA: pal.awningA,
    awningB: pal.awningB,
    banner: pal.bannerAccent,
    flowerA: pal.flowerA,
    flowerB: pal.flowerB,
    glow: pal.windowGlow,
    lantern: pal.lanternCore,
  };
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function drawStrut(g, x0, y0, z0, x1, y1, z1, r, color, mat = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(
      clamp(x - r, 0, DIM_X - 1),
      clamp(y - r, 0, DIM_Y - 1),
      clamp(z - r, 0, DIM_Z - 1),
      clamp(x + r, 0, DIM_X - 1),
      clamp(y + r, 0, DIM_Y - 1),
      clamp(z + r, 0, DIM_Z - 1),
      color,
      mat,
    );
  }
}

function drawLanternBracket(g, x, y, z, dx, dz, P) {
  const bx = x + dx * 5;
  const bz = z + dz * 5;
  g.box(Math.min(x, bx), y, Math.min(z, bz), Math.max(x, bx), y + 1, Math.max(z, bz), P.ironFlat, 'forged_metal');
  g.box(Math.min(x, bx), y - 3, Math.min(z, bz), Math.max(x, bx), y - 2, Math.max(z, bz), P.ironFlat, 'forged_metal');
  g.box(bx - 1, y - 6, bz - 1, bx + 1, y - 1, bz + 1, P.bronzeFlat, 'forged_metal');
  g.box(bx, y - 5, bz, bx, y - 2, bz, P.lantern, 'emissive_glass');
}

function buildGroundedSeawallPlinth(g, P) {
  // Full grounded harbor pier plinth from y = 0..GRADE-1 across exact footprint X = 4..211, Z = 4..171.
  g.box(4, 0, 4, 211, 5, 171, P.seaStoneA);
  g.box(8, 6, 8, 207, GRADE - 1, 167, P.seaStoneB);

  // Tide-moss horizontal accents along lower seawall footing (y = 0..4)
  for (let x = 4; x <= 211; x += 6) {
    const h = 2 + ((x * 7) % 3);
    g.box(x, 0, 4, Math.min(211, x + 3), h, 5, x % 12 === 0 ? P.mossA : P.mossB);
    g.box(x, 0, 170, Math.min(211, x + 3), h, 171, x % 12 === 0 ? P.mossB : P.mossA);
  }
  for (let z = 4; z <= 171; z += 6) {
    const h = 2 + ((z * 5) % 3);
    g.box(4, 0, z, 5, h, Math.min(171, z + 3), z % 12 === 0 ? P.mossA : P.mossB);
    g.box(210, 0, z, 211, h, Math.min(171, z + 3), z % 12 === 0 ? P.mossB : P.mossA);
  }

  // Stepped sea-stone coping trim along plinth perimeter
  g.box(6, 5, 6, 209, 6, 169, P.seaTrim);
  g.box(10, GRADE - 1, 10, 205, GRADE - 1, 165, P.quoinLight);

  // Raised stone wheel-curbs flanking the central harbor cargo passage (X = 82..134)
  g.box(82, GRADE - 1, 8, 86, GRADE + 1, 167, P.quoinDark);
  g.box(130, GRADE - 1, 8, 134, GRADE + 1, 167, P.quoinDark);

  // Cobblestone roadbed & central stone drainage strip along the passage
  for (let z = 10; z <= 165; z += 6) {
    g.box(87, GRADE - 1, z, 129, GRADE - 1, Math.min(165, z + 2), z % 12 === 0 ? P.wallShade : P.seaStoneB);
  }
  g.box(106, GRADE - 1, 10, 110, GRADE - 1, 165, P.quoinDark);

  // Wide stone entrance steps on West (-X) and East (+X) portals
  for (let s = 0; s < 4; s += 1) {
    const y = GRADE - 4 + s;
    g.box(8 + s * 2, y, 72, 18, y, 104, s % 2 === 0 ? P.seaTrim : P.quoinLight);
    g.box(198, y, 72, 208 - s * 2, y, 104, s % 2 === 0 ? P.seaTrim : P.quoinLight);
  }

  // Heavy bronze mooring bollards along the seawall apron corners
  for (const [bx, bz] of [[12, 12], [203, 12], [12, 163], [203, 163], [74, 163], [142, 163], [74, 12], [142, 12]]) {
    g.box(bx - 2, GRADE, bz - 2, bx + 2, GRADE + 4, bz + 2, P.ironFlat, 'forged_metal');
    g.box(bx - 3, GRADE + 5, bz - 3, bx + 3, GRADE + 6, bz + 3, P.bronzeFlat, 'forged_metal');
  }
}

function buildPierTowersAndPassage(g, P) {
  // Twin massive stone pier-towers: West (X = 18..82), East (X = 134..198), Z = 22..154, Y = GRADE..PLATE
  for (const [x0, x1] of [[WEST_X0, WEST_X1], [EAST_X0, EAST_X1]]) {
    // Solid outer shell then hollow out walkable 3-story interior chambers
    g.box(x0, GRADE, PIER_Z0, x1, PLATE, PIER_Z1, P.wall);

    // Lower rusticated sea-stone dado (Y = GRADE..26) with projecting water-table bevel
    g.box(x0 - 2, GRADE, PIER_Z0 - 2, x1 + 2, 24, PIER_Z1 + 2, P.seaStoneB);
    g.box(x0 - 1, 25, PIER_Z0 - 1, x1 + 1, 26, PIER_Z1 + 1, P.seaTrim);

    // Clear 3-story interiors
    g.clearBox(x0 + 6, GRADE, PIER_Z0 + 6, x1 - 6, FLOOR2_Y - 4, PIER_Z1 - 6);
    g.clearBox(x0 + 6, FLOOR2_Y, PIER_Z0 + 6, x1 - 6, FLOOR3_Y - 4, PIER_Z1 - 6);
    g.clearBox(x0 + 6, FLOOR3_Y, PIER_Z0 + 6, x1 - 6, PLATE - 3, PIER_Z1 - 6);

    // Interior story floors (stone flagstones ground, ship-oak planks 2nd & 3rd)
    g.box(x0 + 6, GRADE - 1, PIER_Z0 + 6, x1 - 6, GRADE - 1, PIER_Z1 - 6, P.pal.foundationB);
    g.box(x0 + 5, FLOOR2_Y - 3, PIER_Z0 + 5, x1 - 5, FLOOR2_Y - 1, PIER_Z1 - 5, P.pal.timberPlank);
    g.box(x0 + 5, FLOOR3_Y - 3, PIER_Z0 + 5, x1 - 5, FLOOR3_Y - 1, PIER_Z1 - 5, P.pal.timberPlank);

    // Interior timber ceiling beams on Story 1 & Story 2
    for (let z = PIER_Z0 + 16; z <= PIER_Z1 - 16; z += 16) {
      g.box(x0 + 6, FLOOR2_Y - 6, z - 1, x1 - 6, FLOOR2_Y - 4, z + 1, P.timberDark);
      g.box(x0 + 6, FLOOR3_Y - 6, z - 1, x1 - 6, FLOOR3_Y - 4, z + 1, P.timberDark);
    }

    // Horizontal stone string-courses & projecting cornices wrapping all 4 faces of each pier
    for (const [cy, ch, ext, col] of [
      [38, 2, 2, P.cornice],
      [59, 4, 3, P.quoinLight],
      [86, 2, 2, P.cornice],
      [108, 4, 4, P.quoinLight],
      [128, 2, 2, P.cornice],
      [142, 4, 3, P.cornice],
    ]) {
      g.box(x0 - ext, cy, PIER_Z0 - ext, x1 + ext, cy + ch - 1, PIER_Z1 + ext, col);
      // Re-clear interior where string course crosses wall band
      if (cy < FLOOR2_Y - 4) {
        g.clearBox(x0 + 6, cy, PIER_Z0 + 6, x1 - 6, Math.min(cy + ch - 1, FLOOR2_Y - 4), PIER_Z1 - 6);
      } else if (cy >= FLOOR2_Y && cy < FLOOR3_Y - 4) {
        g.clearBox(x0 + 6, cy, PIER_Z0 + 6, x1 - 6, Math.min(cy + ch - 1, FLOOR3_Y - 4), PIER_Z1 - 6);
      } else if (cy >= FLOOR3_Y && cy < PLATE - 3) {
        g.clearBox(x0 + 6, cy, PIER_Z0 + 6, x1 - 6, Math.min(cy + ch - 1, PLATE - 3), PIER_Z1 - 6);
      }
    }

    // Alternating deep-relief corner quoins on all 4 corners of each pier tower
    for (let y = 26; y <= PLATE - 4; y += 6) {
      const alt = ((y - 26) / 6) % 2 === 0;
      const qCol = alt ? P.quoinDark : P.quoinLight;
      const qLen = alt ? 8 : 5;
      for (const cx of [x0, x1]) {
        const sx = cx === x0 ? 1 : -1;
        for (const cz of [PIER_Z0, PIER_Z1]) {
          const sz = cz === PIER_Z0 ? 1 : -1;
          g.box(
            Math.min(cx - sx * 2, cx + sx * qLen), y, Math.min(cz - sz * 2, cz + sz * 4),
            Math.max(cx - sx * 2, cx + sx * qLen), y + 4, Math.max(cz - sz * 2, cz + sz * 4),
            qCol,
          );
          g.box(
            Math.min(cx - sx * 2, cx + sx * 4), y, Math.min(cz - sz * 2, cz + sz * qLen),
            Math.max(cx - sx * 2, cx + sx * 4), y + 4, Math.max(cz - sz * 2, cz + sz * qLen),
            qCol,
          );
        }
      }
    }
  }

  // Interior arched openings between ground cargo passage and West / East pier halls
  for (const [ax0, ax1] of [[76, 84], [132, 140]]) {
    g.clearBox(ax0, GRADE, 77, ax1, 36, 99);
    for (let dz = -11; dz <= 11; dz += 1) {
      const archH = Math.round(Math.sqrt(Math.max(0, 121 - dz * dz)) * 0.75);
      g.clearBox(ax0, 36, 88 + dz, ax1, 36 + archH, 88 + dz);
    }
  }

  // Exterior arched harbor portals on West (-X) and East (+X) pier faces
  for (const [px0, px1, face, plane] of [
    [14, 24, 'left', WEST_X0],
    [192, 202, 'right', EAST_X1],
  ]) {
    g.clearBox(px0, GRADE, 76, px1, 36, 100);
    for (let dz = -12; dz <= 12; dz += 1) {
      const archH = Math.round(Math.sqrt(Math.max(0, 144 - dz * dz)) * 0.85);
      g.clearBox(px0, 36, 88 + dz, px1, 36 + archH, 88 + dz);
    }
    const wf = wallFrame(g, face, plane);
    archRing(wf, {
      center: 88,
      spring: 36,
      radius: 12,
      thickness: 4,
      depth: 6,
      stone: P.pilaster,
      joint: P.quoinDark,
      key: P.cornice,
    });
  }

  // Ground cargo passage transverse stone vault arches supporting the 2nd-story bridge deck
  for (const [face, plane] of [['front', PIER_Z1], ['rear', PIER_Z0]]) {
    const wf = wallFrame(g, face, plane);
    archRing(wf, {
      center: BRIDGE_CX,
      spring: 37,
      radius: 22,
      thickness: 5,
      depth: 8,
      stone: P.pilaster,
      joint: P.quoinDark,
      key: P.bronzeFlat,
    });
    // Spandrel infill masonry above the arch ring up to FLOOR2_Y
    for (let dx = -27; dx <= 27; dx += 1) {
      const archTop = 37 + Math.round(Math.sqrt(Math.max(0, 27 * 27 - dx * dx)));
      if (archTop < FLOOR2_Y) {
        wf(BRIDGE_CX + dx, archTop, -6, BRIDGE_CX + dx, FLOOR2_Y - 1, 1, P.wallMid);
      }
    }
    // Carved bronze keystone emblem & flank medallions on the central arch spandrels
    wf(BRIDGE_CX - 2, 59, 2, BRIDGE_CX + 2, 65, 5, P.brass, 'forged_metal');
    for (const sx of [-1, 1]) {
      wf(BRIDGE_CX + sx * 22 - 3, 54, 1, BRIDGE_CX + sx * 22 + 3, 60, 3, P.bronzeFlat, 'forged_metal');
    }
  }

  // Interior stone rib-arches spanning the cargo passage ceiling (Z = 46, 74, 102, 130)
  for (const rz of [46, 74, 102, 130]) {
    for (let dx = -26; dx <= 26; dx += 1) {
      const rIn = 22;
      const archBot = 37 + Math.ceil(Math.sqrt(Math.max(0, rIn * rIn - dx * dx)));
      if (archBot <= FLOOR2_Y - 3) {
        g.box(BRIDGE_CX + dx, archBot, rz - 2, BRIDGE_CX + dx, FLOOR2_Y - 3, rz + 2, P.quoinDark);
      }
    }
    // Diagonal ship-oak knee braces from pier faces up to bridge soffit
    drawStrut(g, 82, 34, rz, 94, 57, rz, 1, P.timberDark);
    drawStrut(g, 134, 34, rz, 122, 57, rz, 1, P.timberDark);
  }

  // Heavy passage soffit beams & ceiling deck spanning X = 80..136, Z = 26..150
  g.box(80, FLOOR2_Y - 3, 26, 136, FLOOR2_Y - 1, 150, P.pal.timberPlank);
  for (let z = 32; z <= 144; z += 14) {
    g.box(82, FLOOR2_Y - 5, z - 1, 134, FLOOR2_Y - 4, z + 1, P.timberDark);
  }
}

function buildSecondStoryConcourse(g, P, glassPanes) {
  // Covered Timber-Truss Passenger Concourse spanning X = 78..138, Z = 30..146, Y = FLOOR2_Y..FLOOR3_Y
  // Open archway connections into West Pier and East Pier 2nd-floor halls
  g.clearBox(76, FLOOR2_Y, 44, 84, FLOOR3_Y - 8, 132);
  g.clearBox(132, FLOOR2_Y, 44, 140, FLOOR3_Y - 8, 132);

  // Front (+Z = 146) and Rear (-Z = 30) timber-truss concourse curtain walls with deep 3D framing
  for (const [zWall, dir] of [[146, 1], [30, -1]]) {
    // Low stone & timber wainscot dado (Y = FLOOR2_Y..74)
    g.box(82, FLOOR2_Y, zWall - 2, 134, 73, zWall + 2, P.wallMid);
    g.box(82, 74, zWall - 2 + (dir > 0 ? 0 : -2), 134, 75, zWall + 2 + (dir > 0 ? 2 : 0), P.timberDark);

    // Upper timber frieze & eaves beam (Y = 101..FLOOR3_Y-1)
    g.box(82, 101, zWall - 2, 134, FLOOR3_Y - 1, zWall + 2, P.timberDark);
    g.box(82, 104, zWall + dir * 2, 134, 107, zWall + dir * 4, P.cornice);

    // Vertical structural timber posts & diagonal X-bracing framing 3 panoramic window bays
    const postXs = [84, 100, 116, 132];
    for (const px of postXs) {
      g.box(px - 2, FLOOR2_Y, zWall - 2, px + 2, FLOOR3_Y - 1, zWall + 2, P.timberDark);
      g.box(px - 1, FLOOR2_Y + 2, zWall + dir * 2, px + 1, FLOOR3_Y - 2, zWall + dir * 4, P.ironFlat, 'forged_metal');
      // Diagonal knee-brace corbels projecting out to support 3rd-story cantilevered deck
      drawStrut(g, px, 96, zWall + dir * 2, px, FLOOR3_Y - 2, zWall + dir * 10, 1, P.timberDark);
    }

    // 3 panoramic glazed window bays between the posts (Y = 76..100)
    for (const [bx0, bx1] of [[86, 98], [102, 114], [118, 130]]) {
      const bMid = Math.round((bx0 + bx1) / 2);
      // Recessed mullions (bronze/oak)
      g.box(bMid, 76, zWall, bMid, 100, zWall + dir, P.bronzeFlat, 'forged_metal');
      g.box(bx0, 88, zWall, bx1, 88, zWall + dir, P.bronzeFlat, 'forged_metal');
      // Diagonal truss struts in lower dado under each bay
      drawStrut(g, bx0 + 1, FLOOR2_Y + 2, zWall + dir * 2, bMid, 72, zWall + dir * 2, 0, P.timberDark);
      drawStrut(g, bx1 - 1, FLOOR2_Y + 2, zWall + dir * 2, bMid, 72, zWall + dir * 2, 0, P.timberDark);
      // Window box with harbor flowers
      g.box(bx0 + 1, 72, zWall + dir * 3, bx1 - 1, 74, zWall + dir * 5, P.timberPlank);
      for (let fx = bx0 + 2; fx <= bx1 - 2; fx += 3) {
        g.set(fx, 75, zWall + dir * 4, fx % 6 === 0 ? P.flowerA : P.flowerB);
      }
      // Transparent glazed pane
      glassPanes.push({
        position: local(bMid, 88, zWall + dir * 0.5),
        rotation: [0, dir > 0 ? 0 : Math.PI, 0],
        size: [+((bx1 - bx0) * VOXEL).toFixed(4), +(24 * VOXEL).toFixed(4)],
        tint: 0xcbe8f0,
      });
    }
  }

  // Interior timber benches & brass departure boards along the 2nd-story concourse
  for (const bz of [40, 136]) {
    g.box(90, FLOOR2_Y, bz - 2, 126, FLOOR2_Y + 4, bz + 2, P.timberLight);
    g.box(92, FLOOR2_Y + 5, bz + (bz > 88 ? 1 : -1), 124, FLOOR2_Y + 9, bz + (bz > 88 ? 2 : -2), P.timberDark);
  }
  // Overhead timber king-post trusses inside the concourse ceiling
  for (let x = 86; x <= 130; x += 11) {
    g.box(x - 1, FLOOR3_Y - 5, 34, x + 1, FLOOR3_Y - 4, 142, P.timberDark);
  }
}

function buildInteriorStairsAndFurnishings(g, P) {
  // West Pier Staircase: Ground -> 2nd Floor (X = 26..40, Z = 30..82)
  for (let step = 0; step < 26; step += 1) {
    const sy = GRADE + step * 2;
    const sz = 30 + step * 2;
    g.box(26, sy, sz, 40, sy + 1, sz + 2, P.timberPlank);
    // Solid stair stringer / under-carriage so zero floating treads
    g.box(26, Math.max(GRADE, sy - 4), sz, 40, sy - 1, sz + 2, P.timberDark);
    // Handrail post every 4 steps
    if (step % 4 === 0) {
      g.box(40, sy + 2, sz, 41, sy + 11, sz + 1, P.bronzeFlat, 'forged_metal');
    }
  }
  // Stairwell opening in 2nd-floor slab (West Pier)
  g.clearBox(26, FLOOR2_Y - 3, 56, 41, FLOOR2_Y - 1, 86);

  // West Pier Upper Staircase: 2nd Floor -> 3rd Floor (X = 26..40, Z = 94..144)
  for (let step = 0; step < 25; step += 1) {
    const sy = FLOOR2_Y + step * 2;
    const sz = 94 + step * 2;
    g.box(26, sy, sz, 40, sy + 1, sz + 2, P.timberPlank);
    g.box(26, Math.max(FLOOR2_Y, sy - 4), sz, 40, sy - 1, sz + 2, P.timberDark);
    if (step % 4 === 0) {
      g.box(40, sy + 2, sz, 41, sy + 11, sz + 1, P.bronzeFlat, 'forged_metal');
    }
  }
  // Stairwell opening in 3rd-floor slab (West Pier)
  g.clearBox(26, FLOOR3_Y - 3, 118, 41, FLOOR3_Y - 1, 146);

  // East Pier Service Staircase: Ground -> 2nd Floor (X = 176..190, Z = 30..82)
  for (let step = 0; step < 26; step += 1) {
    const sy = GRADE + step * 2;
    const sz = 30 + step * 2;
    g.box(176, sy, sz, 190, sy + 1, sz + 2, P.timberPlank);
    g.box(176, Math.max(GRADE, sy - 4), sz, 190, sy - 1, sz + 2, P.timberDark);
    if (step % 4 === 0) {
      g.box(175, sy + 2, sz, 176, sy + 11, sz + 1, P.ironFlat, 'forged_metal');
    }
  }
  g.clearBox(175, FLOOR2_Y - 3, 56, 190, FLOOR2_Y - 1, 86);

  // East Pier Upper Staircase: 2nd Floor -> 3rd Floor (X = 176..190, Z = 94..144)
  for (let step = 0; step < 25; step += 1) {
    const sy = FLOOR2_Y + step * 2;
    const sz = 94 + step * 2;
    g.box(176, sy, sz, 190, sy + 1, sz + 2, P.timberPlank);
    g.box(176, Math.max(FLOOR2_Y, sy - 4), sz, 190, sy - 1, sz + 2, P.timberDark);
    if (step % 4 === 0) {
      g.box(175, sy + 2, sz, 176, sy + 11, sz + 1, P.ironFlat, 'forged_metal');
    }
  }
  g.clearBox(175, FLOOR3_Y - 3, 118, 190, FLOOR3_Y - 1, 146);

  // Ground West Customs Counter & Baggage Crates
  g.box(52, GRADE, 110, 72, GRADE + 10, 118, P.timberDark);
  g.box(51, GRADE + 11, 109, 73, GRADE + 12, 119, P.timberLight);
  g.box(58, GRADE + 13, 113, 64, GRADE + 16, 115, P.brass, 'forged_metal');
  g.box(48, GRADE, 34, 62, GRADE + 10, 46, P.timberPlank);
  g.box(64, GRADE, 36, 72, GRADE + 7, 44, P.timberLight);

  // Ground East Heavy Cargo Winch Drum
  g.box(144, GRADE, 112, 166, GRADE + 8, 134, P.ironFlat, 'forged_metal');
  g.box(148, GRADE + 9, 118, 162, GRADE + 18, 128, P.bronzeFlat, 'forged_metal');
}

function stampArchedWindow(g, face, plane, uCenter, yBase, halfW, straightH, P) {
  const wf = wallFrame(g, face, plane);
  // Clear recessed window embrasure into the pier wall
  for (let du = -halfW; du <= halfW; du += 1) {
    const archTop = yBase + straightH + Math.round(Math.sqrt(Math.max(0, halfW * halfW - du * du)) * 0.72);
    wf(uCenter + du, yBase, -5, uCenter + du, archTop, 2, P.wallShadow);
    // Warm glazed interior pane recessed at d = -4
    wf(uCenter + du, yBase + 1, -4, uCenter + du, archTop - 1, -4, du === 0 ? P.timberFlat : P.glow, du === 0 ? 1 : 'emissive_glass');
    // Hood mould & arch stone voussoirs projecting +2..+3
    wf(uCenter + du, archTop + 1, 0, uCenter + du, archTop + 3, 3, Math.abs(du) <= 1 ? P.cornice : P.quoinLight);
  }
  // Mullion transom bar at mid-height
  wf(uCenter - halfW, yBase + Math.round(straightH * 0.55), -3, uCenter + halfW, yBase + Math.round(straightH * 0.55) + 1, -2, P.timberFlat);
  // Deep projecting stone sill & brackets
  wf(uCenter - halfW - 3, yBase - 2, -1, uCenter + halfW + 3, yBase, 4, P.cornice);
  wf(uCenter - halfW - 2, yBase - 4, 1, uCenter - halfW, yBase - 3, 3, P.quoinDark);
  wf(uCenter + halfW, yBase - 4, 1, uCenter + halfW + 2, yBase - 3, 3, P.quoinDark);
  // Flanking louvered harbor shutters projecting +2
  for (const s of [-1, 1]) {
    const su0 = uCenter + s * (halfW + 1);
    const su1 = uCenter + s * (halfW + 5);
    wf(Math.min(su0, su1), yBase + 1, 1, Math.max(su0, su1), yBase + straightH + 1, 2, P.shutter);
    wf(Math.min(su0, su1), yBase + 4, 2, Math.max(su0, su1), yBase + 5, 3, P.ironFlat, 'forged_metal');
    wf(Math.min(su0, su1), yBase + straightH - 3, 2, Math.max(su0, su1), yBase + straightH - 2, 3, P.ironFlat, 'forged_metal');
  }
}

function buildFourSideArchitecturalRelief(g, P, clothParts) {
  // 1. Front (+Z = PIER_Z1) and Rear (-Z = PIER_Z0) Pier-Tower Facade Articulation
  for (const [face, plane, signZ] of [['front', PIER_Z1, 1], ['rear', PIER_Z0, -1]]) {
    const wf = wallFrame(g, face, plane);

    // Stepped pilasters framing each pier tower face
    for (const px of [30, 50, 70, 146, 166, 186]) {
      steppedPier(wf, { center: px, base: GRADE, spring: FLOOR2_Y - 3, half: 2, stone: P.pilaster, trim: P.cornice });
      steppedPier(wf, { center: px, base: FLOOR2_Y + 1, spring: FLOOR3_Y - 4, half: 2, stone: P.pilaster, trim: P.cornice });
      steppedPier(wf, { center: px, base: FLOOR3_Y + 1, spring: PLATE - 4, half: 2, stone: P.pilaster, trim: P.cornice });
    }

    // Arched windows with deep reveals, mullions & harbor shutters across all 3 stories
    for (const wx of [40, 60, 156, 176]) {
      stampArchedWindow(g, face, plane, wx, 28, 4, 14, P);
      stampArchedWindow(g, face, plane, wx, 68, 4, 16, P);
      stampArchedWindow(g, face, plane, wx, 118, 4, 14, P);
    }

    // Forged-iron tie-plates & lantern sconces on pier pilasters
    for (const lx of [30, 70, 146, 186]) {
      drawLanternBracket(g, lx, 52, plane + signZ * 2, 0, signZ, P);
      wf(lx - 1, 98, 2, lx + 1, 104, 4, P.ironFlat, 'forged_metal');
    }

    // Harbor signal pennants hanging from forged-bronze brackets flanking the central arch
    for (const [bx, tint, phase] of [
      [76, P.pal.bannerAccent, 0.3],
      [140, P.pal.awningA, 1.5],
    ]) {
      wf(bx - 1, 102, 2, bx + 1, 104, 10, P.bronzeFlat, 'forged_metal');
      wf(bx - 4, 103, 9, bx + 4, 104, 10, P.brass, 'forged_metal');
      clothParts.push({
        position: local(bx, 92, plane + signZ * 9.5),
        rotation: [0, signZ > 0 ? 0 : Math.PI, 0],
        size: [0.68, 1.55],
        tint,
        pin: 'top',
        amplitude: 0.08,
        phase: phase + (signZ > 0 ? 0 : 0.7),
      });
    }
  }

  // 2. Left (-X = WEST_X0) and Right (+X = EAST_X1) Full-Height Side Facades
  for (const [face, plane, signX] of [['left', WEST_X0, -1], ['right', EAST_X1, 1]]) {
    const wf = wallFrame(g, face, plane);

    // Heavy stepped buttresses dividing each side facade into 5 rich vertical bays
    for (const pz of [34, 58, 72, 104, 118, 142]) {
      steppedPier(wf, { center: pz, base: GRADE, spring: FLOOR2_Y - 3, half: 2, stone: P.pilaster, trim: P.cornice });
      steppedPier(wf, { center: pz, base: FLOOR2_Y + 1, spring: FLOOR3_Y - 4, half: 2, stone: P.pilaster, trim: P.cornice });
      steppedPier(wf, { center: pz, base: FLOOR3_Y + 1, spring: PLATE - 4, half: 2, stone: P.pilaster, trim: P.cornice });
    }

    // Story 1 flanking arched windows on either side of the central harbor portal
    for (const wz of [46, 130]) {
      stampArchedWindow(g, face, plane, wz, 28, 5, 14, P);
    }

    // Story 2 & Story 3 arched windows across all 3 main bays (Z = 46, 88, 130)
    for (const wz of [46, 88, 130]) {
      stampArchedWindow(g, face, plane, wz, 68, 5, 16, P);
      stampArchedWindow(g, face, plane, wz, 118, 5, 14, P);
    }

    // Side cantilevered stone balcony ledges under Story 2 & Story 3 center bay
    wf(74, 62, 1, 102, 65, 5, P.cornice);
    for (const cz of [76, 84, 92, 100]) {
      wf(cz - 1, 56, 1, cz + 1, 61, 4, P.quoinDark);
    }
    // Forged-iron Juliet balcony rail at Story 2 center bay
    wf(74, 72, 4, 102, 73, 5, P.bronzeFlat, 'forged_metal');
    for (let bz = 75; bz <= 101; bz += 4) {
      wf(bz, 66, 4, bz, 72, 5, P.ironFlat, 'forged_metal');
    }

    // Wall sconces flanking the ground harbor portal
    drawLanternBracket(g, plane + signX * 2, 46, 70, signX, 0, P);
    drawLanternBracket(g, plane + signX * 2, 46, 106, signX, 0, P);
  }

  // East Pier cargo hoist timber beam projecting from +X Story 3 above the cargo portal
  g.box(EAST_X1, 138, 86, EAST_X1 + 14, 141, 90, P.timberDark);
  drawStrut(g, EAST_X1 + 1, 128, 88, EAST_X1 + 11, 138, 88, 1, P.timberDark);
  g.box(EAST_X1 + 11, 134, 87, EAST_X1 + 13, 137, 89, P.bronzeFlat, 'forged_metal');
  g.box(EAST_X1 + 12, 124, 88, EAST_X1 + 12, 133, 88, P.ironFlat, 'forged_metal');
  g.box(EAST_X1 + 11, 122, 87, EAST_X1 + 13, 124, 89, P.brass, 'forged_metal');
}

function buildThirdStoryMooringDeckAndGantry(g, P, clothParts) {
  // 3rd-story open cantilevered sky-mooring boarding deck spanning central bridge X = 80..136, Z = 18..158
  g.box(80, FLOOR3_Y - 3, 18, 136, FLOOR3_Y - 1, 158, P.timberPlank);
  // Deck perimeter fascia beam & iron edge trim
  g.box(79, FLOOR3_Y - 4, 17, 137, FLOOR3_Y - 2, 19, P.timberDark);
  g.box(79, FLOOR3_Y - 4, 157, 137, FLOOR3_Y - 2, 159, P.timberDark);
  g.box(79, FLOOR3_Y - 1, 17, 137, FLOOR3_Y, 18, P.ironFlat, 'forged_metal');
  g.box(79, FLOOR3_Y - 1, 158, 137, FLOOR3_Y, 159, P.ironFlat, 'forged_metal');

  // Heavy diagonal timber-and-iron knee braces under the cantilevered Z overhangs (Z = 18..30 and 146..158)
  for (const bx of [84, 96, 108, 120, 132]) {
    drawStrut(g, bx, 96, 30, bx, FLOOR3_Y - 3, 19, 1, P.ironFlat, 'forged_metal');
    drawStrut(g, bx, 96, 146, bx, FLOOR3_Y - 3, 157, 1, P.ironFlat, 'forged_metal');
  }

  // Open deck exits from West Dispatch Cabin and East Signal Loft onto the Mooring Deck
  for (const [dx0, dx1] of [[76, 84], [132, 140]]) {
    g.clearBox(dx0, FLOOR3_Y, 79, dx1, 138, 97);
    g.box(dx0, 139, 77, dx1, 141, 99, P.timberDark);
  }

  // Perimeter iron-and-oak guardrails along front (+Z = 158) and rear (-Z = 18) of the mooring deck
  for (const rz of [18, 158]) {
    // Top bronze-capped oak rail and mid iron rail
    g.box(82, FLOOR3_Y + 12, rz - 1, 134, FLOOR3_Y + 13, rz + 1, P.timberLight);
    g.box(82, FLOOR3_Y + 6, rz, 134, FLOOR3_Y + 6, rz, P.ironFlat, 'forged_metal');
    for (let rx = 82; rx <= 134; rx += 6) {
      g.box(rx, FLOOR3_Y, rz - 1, rx + 1, FLOOR3_Y + 12, rz + 1, P.ironFlat, 'forged_metal');
    }
    // Tall bronze lantern stanchions at deck corners
    for (const lx of [84, 132]) {
      g.box(lx - 1, FLOOR3_Y, rz - 1, lx + 1, FLOOR3_Y + 20, rz + 1, P.bronzeFlat, 'forged_metal');
      g.box(lx - 2, FLOOR3_Y + 21, rz - 2, lx + 2, FLOOR3_Y + 25, rz + 2, P.lantern, 'emissive_glass');
      g.box(lx - 2, FLOOR3_Y + 26, rz - 2, lx + 2, FLOOR3_Y + 27, rz + 2, P.ironFlat, 'forged_metal');
    }
  }

  // Cantilevered Airship Boarding Gangplank Apron projecting forward (+Z = 158..170, X = 94..122)
  g.clearBox(96, FLOOR3_Y, 157, 120, FLOOR3_Y + 14, 159);
  g.box(94, FLOOR3_Y - 2, 158, 122, FLOOR3_Y - 1, 170, P.timberLight);
  g.box(94, FLOOR3_Y - 3, 158, 96, FLOOR3_Y - 1, 170, P.ironFlat, 'forged_metal');
  g.box(120, FLOOR3_Y - 3, 158, 122, FLOOR3_Y - 1, 170, P.ironFlat, 'forged_metal');
  // Twin heavy diagonal iron-and-oak truss struts anchoring the gangplank back into the front bridge wall
  drawStrut(g, 95, 88, 146, 95, FLOOR3_Y - 2, 169, 1, P.ironFlat, 'forged_metal');
  drawStrut(g, 121, 88, 146, 121, FLOOR3_Y - 2, 169, 1, P.ironFlat, 'forged_metal');
  drawStrut(g, 95, 98, 146, 108, FLOOR3_Y - 2, 166, 1, P.timberDark);
  drawStrut(g, 121, 98, 146, 108, FLOOR3_Y - 2, 166, 1, P.timberDark);
  // Gangplank side handrails
  for (const gx of [95, 121]) {
    g.box(gx, FLOOR3_Y + 11, 158, gx, FLOOR3_Y + 12, 170, P.bronzeFlat, 'forged_metal');
    for (const gz of [162, 166, 170]) {
      g.box(gx, FLOOR3_Y, gz, gx, FLOOR3_Y + 11, gz, P.ironFlat, 'forged_metal');
    }
  }

  // 4 Bronze Mooring Capstans with coiled hawser drums on the boarding deck
  for (const [cx, cz] of [[88, 30], [128, 30], [88, 146], [128, 146]]) {
    g.box(cx - 3, FLOOR3_Y, cz - 3, cx + 3, FLOOR3_Y + 2, cz + 3, P.ironFlat, 'forged_metal');
    g.box(cx - 2, FLOOR3_Y + 3, cz - 2, cx + 2, FLOOR3_Y + 9, cz + 2, P.bronzeFlat, 'forged_metal');
    g.box(cx - 3, FLOOR3_Y + 10, cz - 3, cx + 3, FLOOR3_Y + 11, cz + 3, P.brass, 'forged_metal');
    // Capstan turn-bars
    g.box(cx - 5, FLOOR3_Y + 8, cz, cx + 5, FLOOR3_Y + 8, cz, P.timberLight);
    g.box(cx, FLOOR3_Y + 8, cz - 5, cx, FLOOR3_Y + 8, cz + 5, P.timberLight);
  }

  // Forged Iron & Bronze Airship Crane Gantry rising on the central mooring deck (X = 112..132, Z = 60..116)
  // Twin A-frame gantry legs grounded solidly on the deck (Y = FLOOR3_Y..164)
  for (const gz of [64, 112]) {
    drawStrut(g, 114, FLOOR3_Y, gz, 122, 164, gz, 1, P.ironFlat, 'forged_metal');
    drawStrut(g, 130, FLOOR3_Y, gz, 122, 164, gz, 1, P.ironFlat, 'forged_metal');
    // Horizontal iron cross-ties on each A-frame
    g.box(116, 130, gz - 1, 128, 131, gz + 1, P.bronzeFlat, 'forged_metal');
    g.box(119, 148, gz - 1, 125, 149, gz + 1, P.bronzeFlat, 'forged_metal');
  }
  // Longitudinal overhead gantry truss bridge connecting the two A-frames (Z = 62..114, Y = 160..167)
  g.box(120, 160, 62, 124, 162, 114, P.ironFlat, 'forged_metal');
  g.box(120, 165, 62, 124, 167, 114, P.bronzeFlat, 'forged_metal');
  for (let z = 66; z <= 110; z += 11) {
    g.box(121, 162, z, 123, 165, z + 1, P.ironFlat, 'forged_metal');
    drawStrut(g, 122, 162, z, 122, 165, Math.min(112, z + 11), 0, P.ironFlat, 'forged_metal');
  }

  // Cantilevered Raking Crane Boom projecting upward and forward (+Z = 112..162, Y = 164..190)
  // Lower compression boom + upper tension tie-rod forming a true triangulated crane truss
  drawStrut(g, 122, 152, 112, 112, 186, 160, 1, P.ironFlat, 'forged_metal');
  drawStrut(g, 122, 167, 94, 112, 188, 160, 1, P.bronzeFlat, 'forged_metal');
  // Diagonal intermediate lattice struts between boom and tie-rod
  drawStrut(g, 119, 164, 128, 119, 174, 122, 0, P.ironFlat, 'forged_metal');
  drawStrut(g, 116, 174, 144, 116, 182, 140, 0, P.ironFlat, 'forged_metal');
  // Crane tip sheave housing, hanging chain, and bronze mooring lantern hook (solidly linked)
  g.box(110, 184, 158, 114, 189, 162, P.brass, 'forged_metal');
  g.box(112, 150, 160, 112, 184, 160, P.ironFlat, 'forged_metal');
  g.box(110, 146, 158, 114, 150, 162, P.bronzeFlat, 'forged_metal');
  g.box(111, 143, 159, 113, 145, 161, P.lantern, 'emissive_glass');

  // Directional Wind-Sock streaming off the crane gantry apex (+Z tip)
  g.box(112, 189, 160, 112, 195, 160, P.bronzeFlat, 'forged_metal');
  clothParts.push({
    position: local(120, 192, 160),
    rotation: [0, 0, 0],
    size: [1.15, 0.42],
    tint: P.pal.bannerAccent,
    pin: 'left',
    amplitude: 0.11,
    phase: 0.4,
  });
}

function buildRoofsCupolaAndSignals(g, P, glassPanes, clothParts) {
  // 1. West Pier Blue-Slate Pitched Hip Roof (X = 14..86, Z = 18..158, Y = PLATE..162)
  // Flat octagonal platform at top (Y = 160..162) to seat the Glazed Brass-Ribbed Dispatch Cupola
  for (let y = PLATE; y <= 161; y += 1) {
    const step = y - PLATE;
    const x0 = WEST_X0 - 4 + step;
    const x1 = WEST_X1 + 4 - step;
    const z0 = PIER_Z0 - 4 + step;
    const z1 = PIER_Z1 + 4 - step;
    if (x0 >= x1 || z0 >= z1) break;
    const isEave = step <= 1;
    const col = isEave ? P.slateDeep : (step % 4 === 0 ? P.slateDark : P.slate);
    g.box(x0, y, z0, x1, y, z1, col);
    if (step >= 2 && x1 - x0 > 12 && z1 - z0 > 12) {
      g.clearBox(x0 + 4, y, z0 + 4, x1 - 4, y, z1 - 4);
    }
  }
  // Solid roof cap deck under the West Cupola
  g.box(WEST_X0 + 10, 160, PIER_Z0 + 10, WEST_X1 - 10, 162, PIER_Z1 - 10, P.slateDark);

  // 2. Glazed Brass-Ribbed Sky-Dispatcher Control Cupola crowning the West Pier (center X = 50, Z = 88)
  const rCup = 18;
  // Octagonal stone & bronze dado (Y = 162..167)
  for (let y = 162; y <= 167; y += 1) {
    for (let dx = -rCup; dx <= rCup; dx += 1) {
      for (let dz = -rCup; dz <= rCup; dz += 1) {
        if (!inOctagon(dx, dz, rCup)) continue;
        if (y > 163 && inOctagon(dx, dz, rCup - 3)) continue;
        const col = y >= 166 ? P.bronzeFlat : P.quoinDark;
        const mat = y >= 166 ? 'forged_metal' : 1;
        g.set(WEST_CX + dx, y, MID_Z + dz, col, mat);
      }
    }
  }

  // 8 forged-brass corner mullions for the glazed dispatch cupola (Y = 168..182)
  const octC = Math.round(rCup * 0.4142);
  const octCorners = [
    [rCup, octC], [octC, rCup],
    [-octC, rCup], [-rCup, octC],
    [-rCup, -octC], [-octC, -rCup],
    [octC, -rCup], [rCup, -octC],
  ];
  for (const [cx, cz] of octCorners) {
    g.box(WEST_CX + cx - 1, 168, MID_Z + cz - 1, WEST_CX + cx + 1, 182, MID_Z + cz + 1, P.brass, 'forged_metal');
  }
  // Mid-height brass astragal ring (Y = 175) and cupola cornice ring (Y = 183..185)
  for (let dx = -rCup - 2; dx <= rCup + 2; dx += 1) {
    for (let dz = -rCup - 2; dz <= rCup + 2; dz += 1) {
      if (inOctagon(dx, dz, rCup) && !inOctagon(dx, dz, rCup - 2)) {
        g.set(WEST_CX + dx, 175, MID_Z + dz, P.brass, 'forged_metal');
      }
      if (inOctagon(dx, dz, rCup + 2) && !inOctagon(dx, dz, rCup - 3)) {
        g.box(WEST_CX + dx, 183, MID_Z + dz, WEST_CX + dx, 185, MID_Z + dz, P.bronzeFlat, 'forged_metal');
      }
    }
  }

  // 8 octagonal glassPanes around the West Sky-Dispatcher Cupola
  const cupFaceW = +(2 * octC * VOXEL).toFixed(4);
  const cupFaceH = +(15 * VOXEL).toFixed(4);
  for (let i = 0; i < 8; i += 1) {
    const theta = (i * Math.PI) / 4;
    const gx = WEST_CX + Math.sin(theta) * (rCup - 0.5);
    const gz = MID_Z + Math.cos(theta) * (rCup - 0.5);
    glassPanes.push({
      position: local(gx, 175, gz),
      rotation: [0, theta, 0],
      size: [cupFaceW, cupFaceH],
      tint: 0xd8f2f5,
    });
  }

  // Interior brass airship-telegraph console & warm glowing beacon lantern inside cupola
  g.box(WEST_CX - 5, 164, MID_Z - 5, WEST_CX + 5, 171, MID_Z + 5, P.bronzeFlat, 'forged_metal');
  g.box(WEST_CX - 3, 172, MID_Z - 3, WEST_CX + 3, 179, MID_Z + 3, P.lantern, 'emissive_glass');
  g.box(WEST_CX - 4, 175, MID_Z - 4, WEST_CX + 4, 176, MID_Z + 4, P.brass, 'forged_metal');

  // Ribbed verdigris-bronze cupola dome (Y = 186..193) and anemometer spire (Y = 194..198)
  for (let y = 186; y <= 193; y += 1) {
    const t = (y - 186) / 7;
    const rOut = Math.max(3, Math.round((rCup + 1) * Math.cos(t * Math.PI * 0.45)));
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      for (let dz = -rOut; dz <= rOut; dz += 1) {
        if (!inOctagon(dx, dz, rOut)) continue;
        const onRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        g.set(WEST_CX + dx, y, MID_Z + dz, onRib ? P.brass : P.verdigris, onRib ? 'forged_metal' : 1);
      }
    }
  }
  g.box(WEST_CX, 194, MID_Z, WEST_CX, 198, MID_Z, P.brass, 'forged_metal');
  g.box(WEST_CX - 5, 196, MID_Z, WEST_CX + 5, 196, MID_Z, P.bronzeFlat, 'forged_metal');
  g.box(WEST_CX, 196, MID_Z - 5, WEST_CX, 196, MID_Z + 5, P.bronzeFlat, 'forged_metal');

  // 3. East Pier Steep Blue-Slate Pitched Gable-Hip Roof (X = 130..202, Z = 18..158, Y = PLATE..174)
  for (let y = PLATE; y <= 174; y += 1) {
    const step = y - PLATE;
    const dxInset = Math.round(step * 1.15);
    const dzInset = Math.round(step * 0.55);
    const x0 = EAST_X0 - 4 + dxInset;
    const x1 = EAST_X1 + 4 - dxInset;
    const z0 = PIER_Z0 - 4 + dzInset;
    const z1 = PIER_Z1 + 4 - dzInset;
    if (x0 > x1 || z0 > z1) break;
    const col = step <= 1 ? P.slateDeep : (step % 4 === 0 ? P.slateDark : P.slate);
    g.box(x0, y, z0, x1, y, z1, col);
    if (step >= 2 && x1 - x0 > 8 && z1 - z0 > 8) {
      g.clearBox(x0 + 3, y, z0 + 3, x1 - 3, y, z1 - 3);
    }
  }
  // Bronze ridge beam & decorative ridge finials along East Pier roof crest (Y = 175..178)
  g.box(EAST_CX - 2, 174, 34, EAST_CX + 2, 176, 142, P.ridge, 'forged_metal');
  for (let rz = 38; rz <= 138; rz += 10) {
    g.box(EAST_CX - 1, 177, rz, EAST_CX + 1, 178, rz + 1, P.brass, 'forged_metal');
  }

  // East Pier Signal Mast & Directional Wind-Sock (center X = 166, Z = 88, Y = 176..196)
  g.box(EAST_CX - 1, 175, MID_Z - 1, EAST_CX + 1, 195, MID_Z + 1, P.timberDark);
  g.box(EAST_CX - 10, 188, MID_Z, EAST_CX + 10, 189, MID_Z, P.bronzeFlat, 'forged_metal');
  g.box(EAST_CX - 1, 196, MID_Z - 1, EAST_CX + 1, 197, MID_Z + 1, P.brass, 'forged_metal');
  clothParts.push({
    position: local(EAST_CX + 8, 193, MID_Z),
    rotation: [0, 0, 0],
    size: [1.05, 0.4],
    tint: P.pal.awningA,
    pin: 'left',
    amplitude: 0.1,
    phase: 1.9,
  });
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL);
  const P = makePainters();
  const glassPanes = [];
  const clothParts = [];

  buildGroundedSeawallPlinth(g, P);
  buildPierTowersAndPassage(g, P);
  buildSecondStoryConcourse(g, P, glassPanes);
  buildInteriorStairsAndFurnishings(g, P);
  buildFourSideArchitecturalRelief(g, P, clothParts);
  buildThirdStoryMooringDeckAndGantry(g, P, clothParts);
  buildRoofsCupolaAndSignals(g, P, glassPanes, clothParts);

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.75,"z":7.05},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.75,"z":6.15},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.75,"z":7.05},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.4107,"y":1.65,"z":-0.056},"yaw":3.1416},"contactLocal":{"position":{"x":-1.4107,"y":1.65,"z":-0.756},"yaw":3.1416},"exitLocal":{"position":{"x":-1.4107,"y":1.65,"z":-0.056},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.6459,"y":0.75,"z":-0.434},"yaw":3.1416},"contactLocal":{"position":{"x":1.6459,"y":0.75,"z":-1.134},"yaw":3.1416},"exitLocal":{"position":{"x":1.6459,"y":0.75,"z":-0.434},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.15,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.75,6.15]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.4107,1.65,-0.756]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.6459,0.75,-1.134],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.15,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16.475,15.725,13.4],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.3356,0.75,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.8591,0.75,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.3356,0.75,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.8591,"z":0,"hx":3.0974,"hz":4.788,"floorY":0.75,"ceiling":3.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":3.1374,"z":0,"hx":2.8191,"hz":4.788,"floorY":0.75,"ceiling":3.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.8591,"z":0,"hx":3.0974,"hz":4.788,"floorY":4.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":3.1374,"z":0,"hx":2.8191,"hz":4.788,"floorY":4.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3104,0.75,0],[1.7279,0.75,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.3104,4.75,0],[1.7279,4.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.8591,0.75,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[3.1374,0.75,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.8591,4.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[3.1374,4.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-3.3356,"z":0,"hx":2.6209,"hz":4.788,"floorY":0.75,"ceiling":3.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.6609,"z":0,"hx":3.2957,"hz":4.788,"floorY":0.75,"ceiling":3.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-3.3356,"z":0,"hx":2.6209,"hz":4.788,"floorY":4.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.6609,"z":0,"hx":3.2957,"hz":4.788,"floorY":4.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-2.0251,0.75,0],[1.013,0.75,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-2.0251,4.75,0],[1.013,4.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-3.3356,0.75,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.6609,0.75,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-3.3356,4.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.6609,4.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
