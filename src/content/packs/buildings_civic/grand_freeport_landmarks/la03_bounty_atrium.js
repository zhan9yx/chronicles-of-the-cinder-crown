/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_bounty_atrium.js
 * Skill 15 Mastercraft standalone building module for LA03 Grand Freeport Landmarks:
 * `c9_fpt_bounty_recruit_atrium` (悬赏招募中庭 / Bounty and Party Recruitment Atrium).
 *
 * Greysail Freeport harbor-grand architectural language:
 * - Salt-grey granite ashlar, forged blackiron brackets, blue-slate pitched courtyard
 *   cloister roofs sloping inward around all four wings, warm seasoned oak 2nd-floor
 *   timber gallery, hanging crimson and gold bounty pennants (`clothParts`), and recessed
 *   leaded mullion windows (`glassPanes`).
 * - Distinct two-story open-center courtyard cloister hall (`courtyard_atrium`) framing a
 *   carved stone tea-kiosk water basin cavity (`interiorMeta.waterCavities`), projecting
 *   stepped stone front entry portico with wrought-iron bounty crest, recessed carved wooden
 *   bounty-board niches on interior walls, carved SW corner staircase, and a rear scribe-wing
 *   hearth with a true continuous hollow chimney flue.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_bounty_recruit_atrium';

const VOXEL_SIZE = 1 / 16; // 0.0625m exact ceiling for building category
const DIM_X = 210;
const DIM_Y = 176;
const DIM_Z = 190;

export const facadePlan = Object.freeze({
  a: 14,
  b: 194,
  c: 16,
  d: 160,
  grade: 6,
  plate: 124,
});

const MID_X = 104;
const MID_Z = 88;
const FLOOR1_Y = facadePlan.grade; // 6 -> 0.375m
const FLOOR2_Y = 66; // 4.125m

// Open-sky central courtyard bounds inside the 4 perimeter cloister wings
const COURT_X0 = 58;
const COURT_X1 = 150;
const COURT_Z0 = 52;
const COURT_Z1 = 124;

// Carved stone tea-kiosk water basin cavity bounds (voxel space, never baked flat water)
const BASIN_CAVITY_VOX = Object.freeze({
  x0: 90,
  x1: 118,
  y0: 7,
  y1: 13,
  z0: 76,
  z1: 100,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center for deterministic world-space metadata conversion
// (occupied X spans 8..200 -> center 104.5; Z spans 10..183 -> center 97.0; Y starts at 0)
const META_CX = 104.5;
const META_CZ = 96.5;
const toMetaX = (vx) => r4((vx - META_CX) * VOXEL_SIZE);
const toMetaY = (vy) => r4(vy * VOXEL_SIZE);
const toMetaZ = (vz) => r4((vz - META_CZ) * VOXEL_SIZE);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 4 - FLOOR1_Y) * VOXEL_SIZE),
    r3((facadePlan.plate - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_open_courtyard',
      name: '露天茶亭水池中庭',
      floor: 1,
      openToSky: true,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({
        x0: COURT_X0,
        x1: COURT_X1,
        y0: FLOOR1_Y + 1,
        y1: facadePlan.plate,
        z0: COURT_Z0,
        z1: COURT_Z1,
      }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_south_vestibule',
      name: '南翼正门门廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 188, y0: 7, y1: 62, z0: 125, z1: 154 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_west_bounty_cloister',
      name: '西翼悬赏回廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 57, y0: 7, y1: 62, z0: 22, z1: 154 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_east_recruit_cloister',
      name: '东翼招募回廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 151, x1: 188, y0: 7, y1: 62, z0: 22, z1: 154 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_north_scribe_wing',
      name: '北翼书吏壁炉厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 188, y0: 7, y1: 62, z0: 22, z1: 51 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_timber_gallery',
      name: '二楼橡木招募回廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 188, y0: 67, y1: 123, z0: 22, z1: 154 }),
      courtyardVoidVoxels: Object.freeze({
        x0: COURT_X0,
        x1: COURT_X1,
        z0: COURT_Z0,
        z1: COURT_Z1,
      }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_sw_corner_f1_to_f2',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 21, x1: 55, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 103, z1: 152 }),
      direction: 'west_then_north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(46 * VOXEL_SIZE), // 2.875m >= 2.7m
      clearHeightMeters: r3(54 * VOXEL_SIZE), // 3.375m >= 3.3m
      boundsVoxels: Object.freeze({ x0: 81, x1: 126, y0: 7, y1: 60, z0: 154, z1: 161 }),
    }),
    Object.freeze({
      id: 'second_front_balcony_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 93, x1: 114, y0: 67, y1: 106, z0: 154, z1: 161 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'tea_kiosk_water_basin',
      min: Object.freeze([
        toMetaX(BASIN_CAVITY_VOX.x0),
        toMetaY(BASIN_CAVITY_VOX.y0),
        toMetaZ(BASIN_CAVITY_VOX.z0),
      ]),
      max: Object.freeze([
        toMetaX(BASIN_CAVITY_VOX.x1 + 1),
        toMetaY(BASIN_CAVITY_VOX.y1 + 1),
        toMetaZ(BASIN_CAVITY_VOX.z1 + 1),
      ]),
      surfaceY: toMetaY(BASIN_CAVITY_VOX.y1 - 1),
      boundsVoxels: BASIN_CAVITY_VOX,
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_scribe_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 98, x1: 110, y0: 7, y1: 28, z0: 14, z1: 25 }),
      shaftBoundsVoxels: Object.freeze({ x0: 101, x1: 107, y0: 16, y1: 166, z0: 12, z1: 16 }),
      hollow: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '悬赏招募中庭',
  nameEn: 'Bounty and Party Recruitment Atrium',
  lore: '四周环绕橡木回廊的敞亮石砌中庭，三面高墙钉满盖着火漆印的悬赏木牌，中央茶水石亭常聚满结伴组队的游侠。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  districtId: 'freeport_grand_adventurers_guild',
  paletteKey: 'citadel_granite_blackiron',
  silhouetteType: 'courtyard_atrium',
  stories: 2,
  footprintW: 12.6,
  footprintD: 11.4,
  wallHeightM: 7.5,
  doorClearWidthM: 2.7,
  doorClearHeightM: 3.3,
  voxelSizeMeters: VOXEL_SIZE,
  rarityTier: 3,
  familyId: 'fam_freeport_adventurers_guild',
  interactionPurpose: 'bounty_board_and_party_recruitment',
  serviceSocketIds: Object.freeze(['fp_srv_guild_bounty_board', 'fp_srv_guild_party_board']),
  arrivalSocketIds: Object.freeze([]),
  connectionPortIds: Object.freeze([]),
  exhibitDisplaySocketIds: Object.freeze(['fp_exh_guild_trophy_01']),
  tags: Object.freeze(['freeport', 'landmark', 'bounty_board', 'party', 'guild']),
});

function paintGraniteCourses(pal) {
  const stones = [pal.wallPrimary, pal.wallSecondary, pal.wallTertiary, pal.pilasterStone];
  return (x, y, z) => {
    const course = Math.floor(y / 12);
    if (y % 12 === 0) return pal.wallShadow;
    const block = Math.floor((x + z + (course % 2) * 11) / 24);
    return stones[((block * 3 + course * 5) % stones.length + stones.length) % stones.length];
  };
}

function paintOakPlanks(pal) {
  return (x, y, z) => {
    const band = Math.floor((x + z * 0) / 8);
    return band % 2 === 0 ? pal.timberPlank : pal.timberLight;
  };
}

function paintCourtyardFlags(pal) {
  return (x, y, z) => {
    const tx = Math.floor(x / 10);
    const tz = Math.floor(z / 10);
    if (x % 10 === 0 || z % 10 === 0) return pal.foundationA;
    return (tx + tz) % 2 === 0 ? pal.wallSecondary : pal.quoinLight;
  };
}

function buildPalette() {
  const pal = FREEPORT_DISTRICT_PALETTES.citadel_granite_blackiron;
  return {
    pal,
    plinthA: pal.foundationA,
    plinthB: pal.foundationB,
    plinthTrim: pal.foundationTrim,
    mossA: pal.tideMossA,
    mossB: pal.tideMossB,
    wallExt: paintGraniteCourses(pal),
    wallA: pal.wallPrimary,
    wallB: pal.wallSecondary,
    wallDeep: pal.wallTertiary,
    wallShadow: pal.wallShadow,
    quoinDark: pal.quoinDark,
    quoinLight: pal.quoinLight,
    pilaster: pal.pilasterStone,
    cornice: pal.corniceTrim,
    oakDark: pal.timberFrame,
    oakPlank: pal.timberPlank,
    oakLight: pal.timberLight,
    oakFloor: paintOakPlanks(pal),
    courtyardFlags: paintCourtyardFlags(pal),
    shutter: pal.shutterHex,
    roofSlate: pal.roofPrimary,
    roofSub: pal.roofSecondary,
    roofLight: pal.roofLight,
    roofDark: pal.roofDark,
    kioskTile: paint('tile', pal.roofPrimary),
    iron: pal.metalDark,
    bronze: pal.bronzeMid,
    bronzeCraft: paint('metal', pal.bronzeMid),
    gilt: pal.bronzeBright,
    verdigris: pal.verdigrisHex,
    crimson: pal.awningA,
    parchment: pal.awningB,
    bannerGold: pal.bannerAccent,
    flowerA: pal.flowerA,
    flowerB: pal.flowerB,
    lanternCore: pal.lanternCore,
    hearthEmber: 0xe86b2a,
  };
}

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clearWallRect(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
  const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2])
  );
}

/**
 * Carves a recessed leaded mullion window through the 6-voxel granite wall,
 * adding stepped sill, corbels, stone jambs, arch or cornice hood, forged blackiron
 * mullions, and a recessed glassPane entry.
 */
function carveMullionWindow(g, face, plane, stamp, P, opts, glassSpecs) {
  const { center, y0, height, halfW, transoms = [], hasArch = true } = opts;
  const y1 = y0 + height;
  const archR = Math.max(5, halfW);
  const spring = hasArch ? y1 - Math.floor(archR * 0.65) : y1;

  clearWallRect(g, face, plane, center - halfW, y0, -6, center + halfW, spring, 2);

  if (hasArch) {
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const top = spring + Math.round(Math.sqrt(Math.max(0, halfW * halfW - dx * dx)) * 0.72);
      clearWallRect(g, face, plane, center + dx, spring, -6, center + dx, top, 2);
    }
    archRing(stamp, {
      center,
      spring,
      radius: archR,
      thickness: 3,
      depth: 5,
      stone: P.pilaster,
      joint: P.quoinDark,
      key: P.cornice,
    });
  } else {
    stamp(center - halfW - 2, y1 + 1, -2, center + halfW + 2, y1 + 3, 2, P.cornice);
    stamp(center - halfW - 3, y1 + 4, 0, center + halfW + 3, y1 + 5, 3, P.pilaster);
  }

  // Deep chamfered stone sill and corbels
  stamp(center - halfW - 3, y0 - 3, -3, center + halfW + 3, y0 - 1, 3, P.cornice);
  stamp(center - halfW - 2, y0 - 5, 0, center - halfW, y0 - 4, 2, P.quoinLight);
  stamp(center + halfW, y0 - 5, 0, center + halfW + 2, y0 - 4, 2, P.quoinLight);

  // Projecting stone jambs
  for (const s of [-1, 1]) {
    stamp(center + s * (halfW + 1), y0, -1, center + s * (halfW + 2), spring, 2, P.pilaster);
  }

  // Forged blackiron mullions and transoms recessed at d = -2..-1
  const mullionTop = hasArch ? spring + Math.floor(archR * 0.6) : y1;
  stamp(center, y0, -2, center, mullionTop, -1, P.iron, 'forged_metal');
  if (halfW >= 7) {
    for (const dx of [-Math.floor(halfW * 0.5), Math.floor(halfW * 0.5)]) {
      stamp(center + dx, y0, -2, center + dx, spring, -1, P.iron, 'forged_metal');
    }
  }
  for (const ty of transoms) {
    stamp(center - halfW, ty, -2, center + halfW, ty + 1, -1, P.iron, 'forged_metal');
  }

  const paneH = (spring - y0 + (hasArch ? Math.floor(archR * 0.45) : 0)) * VOXEL_SIZE;
  const paneW = (halfW * 2 + 0.5) * VOXEL_SIZE;
  const midY = y0 + (spring - y0 + (hasArch ? Math.floor(archR * 0.45) : 0)) * 0.5;
  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: midY,
    d: -3.2,
    size: [r3(paneW), r3(paneH)],
    tint: 0x8cb4c9,
  });
}

function stampHarborLantern(g, x, y, z, P, dx = 0, dz = 0) {
  if (dz !== 0) {
    g.box(x, y + 6, Math.min(z, z + dz * 5), x, y + 7, Math.max(z, z + dz * 5), P.iron, 'forged_metal');
  }
  if (dx !== 0) {
    g.box(Math.min(x, x + dx * 5), y + 6, z, Math.max(x, x + dx * 5), y + 7, z, P.iron, 'forged_metal');
  }
  g.box(x - 1, y, z - 1, x + 1, y, z + 1, P.bronze, 'forged_metal');
  g.box(x - 1, y + 5, z - 1, x + 1, y + 5, z + 1, P.iron, 'forged_metal');
  g.box(x - 1, y + 1, z - 1, x + 1, y + 4, z + 1, P.lanternCore, 'emissive_lamp');
  g.box(x, y + 6, z, x, y + 7, z, P.gilt, 'forged_metal');
}

function stampFacadeMoldings(stamp, u0, u1, P) {
  // Ground plinth water-table cap
  stamp(u0, 6, 0, u1, 10, 2, P.plinthB);
  stamp(u0, 11, 0, u1, 13, 3, P.plinthTrim);

  // Story 2 granite stringcourse and dentil corbels
  stamp(u0, 61, 0, u1, 63, 2, P.pilaster);
  stamp(u0, 64, 0, u1, 66, 3, P.cornice);
  for (let u = u0 + 2; u <= u1 - 2; u += 10) {
    stamp(u, 58, 1, u + 1, 60, 2, P.quoinLight);
  }

  // Eaves granite cornice with forged blackiron and warm oak brackets
  stamp(u0, 118, 0, u1, 120, 2, P.pilaster);
  stamp(u0, 121, 0, u1, 124, 4, P.cornice);
  for (let u = u0 + 2; u <= u1 - 3; u += 10) {
    stamp(u, 113, 1, u + 1, 117, 2, P.iron, 'forged_metal');
    stamp(u, 116, 2, u + 1, 120, 4, P.oakPlank);
  }
}

function stampRusticatedBay(stamp, u0, u1, v0, v1, P) {
  if (u1 - u0 < 6 || v1 - v0 < 8) return;
  for (let v = v0; v <= v1; v += 8) {
    const hi = Math.min(v1, v + 2);
    stamp(u0, v, 0, u1, hi, 2, P.wallB);
  }
  for (let u = u0 + 4; u <= u1 - 4; u += 9) {
    stamp(u, v0, 0, u + 1, v1, 2, P.quoinLight);
  }
}

/**
 * Carves a recessed carved wooden bounty-board niche on an interior ground-floor wall,
 * complete with oak surround, recessed plank backing, parchment bounty notices, and crimson wax seals.
 */
function stampBountyBoardNiche(g, axis, wallInner, centerU, y0, halfW, height, P) {
  const y1 = y0 + height;
  if (axis === 'x') {
    // wallInner is X face; niche recesses away from interior (left wall recesses -X, right recesses +X)
    const dir = wallInner < MID_X ? -1 : 1;
    const xA = wallInner;
    const xB = wallInner + dir * 2;
    const xMin = Math.min(xA, xB);
    const xMax = Math.max(xA, xB);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    // Warm seasoned oak backboard at deepest recess
    g.box(xB, y0, centerU - halfW, xB, y1, centerU + halfW, P.oakPlank);
    // Carved dark oak surround frame projecting 1 voxel into cloister walk
    const xProj = wallInner - dir;
    g.box(xMin, y0 - 2, centerU - halfW - 2, xProj, y0 - 1, centerU + halfW + 2, P.oakDark);
    g.box(xMin, y1 + 1, centerU - halfW - 2, xProj, y1 + 3, centerU + halfW + 2, P.oakDark);
    g.box(xMin, y0, centerU - halfW - 2, xProj, y1, centerU - halfW - 1, P.oakDark);
    g.box(xMin, y0, centerU + halfW + 1, xProj, y1, centerU + halfW + 2, P.oakDark);
    // Forged iron canopy bar and parchment notices with crimson wax seals
    const xPaper = wallInner + dir;
    for (let u = centerU - halfW + 2; u <= centerU + halfW - 5; u += 6) {
      g.box(xPaper, y0 + 4, u, xPaper, y0 + 11, u + 3, P.parchment);
      g.set(xPaper, y0 + 10, u + 1, P.crimson);
      if (y1 - y0 >= 22) {
        g.box(xPaper, y0 + 14, u + 1, xPaper, y0 + 21, u + 4, P.parchment);
        g.set(xPaper, y0 + 20, u + 2, P.bannerGold);
      }
    }
    g.box(xProj, y1 + 4, centerU - halfW, xProj - dir, y1 + 5, centerU + halfW, P.iron, 'forged_metal');
  } else {
    // North interior wall at wallInner (recesses -Z into north wall)
    const dir = -1;
    const zA = wallInner;
    const zB = wallInner + dir * 2;
    const zMin = Math.min(zA, zB);
    const zMax = Math.max(zA, zB);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW, y0, zB, centerU + halfW, y1, zB, P.oakPlank);
    const zProj = wallInner - dir;
    g.box(centerU - halfW - 2, y0 - 2, zMin, centerU + halfW + 2, y0 - 1, zProj, P.oakDark);
    g.box(centerU - halfW - 2, y1 + 1, zMin, centerU + halfW + 2, y1 + 3, zProj, P.oakDark);
    g.box(centerU - halfW - 2, y0, zMin, centerU - halfW - 1, y1, zProj, P.oakDark);
    g.box(centerU + halfW + 1, y0, zMin, centerU + halfW + 2, y1, zProj, P.oakDark);
    const zPaper = wallInner + dir;
    for (let u = centerU - halfW + 2; u <= centerU + halfW - 5; u += 6) {
      g.box(u, y0 + 4, zPaper, u + 3, y0 + 11, zPaper, P.parchment);
      g.set(u + 1, y0 + 10, zPaper, P.crimson);
      if (y1 - y0 >= 22) {
        g.box(u + 1, y0 + 14, zPaper, u + 4, y0 + 21, zPaper, P.parchment);
        g.set(u + 2, y0 + 20, zPaper, P.bannerGold);
      }
    }
    g.box(centerU - halfW, y1 + 4, zProj, centerU + halfW, y1 + 5, zProj - dir, P.iron, 'forged_metal');
  }
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const P = buildPalette();
  const { a, b, c, d, grade, plate } = facadePlan;
  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID GROUNDED FOUNDATION (y = 0..grade)
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, grade - 2, d + 4, P.plinthA);
  g.box(a - 2, grade - 1, c - 2, b + 2, grade, d + 2, P.plinthTrim);
  // Subtle harbor tide moss accents along outer plinth base
  for (let x = a - 3; x <= b + 3; x += 22) {
    g.box(x, 0, d + 3, x + 4, 2, d + 4, P.mossA);
    g.box(x + 2, 0, c - 4, x + 6, 2, c - 3, P.mossB);
  }

  // Projecting front entry portico plinth + 6-step monumental granite stair
  const porticoZ = 176;
  g.box(68, 0, d, 140, grade, porticoZ, P.plinthB);
  for (let step = 0; step < 6; step += 1) {
    const zStep = porticoZ + 1 + step;
    const hStep = Math.max(0, grade - 1 - step);
    g.box(76, 0, zStep, 132, hStep, zStep, step % 2 === 0 ? P.plinthTrim : P.plinthB);
  }
  // Flanking stair cheek walls seated firmly to y = 0
  for (const [cx0, cx1] of [
    [68, 75],
    [133, 140],
  ]) {
    g.box(cx0, 0, porticoZ, cx1, grade + 8, porticoZ + 6, P.quoinDark);
    g.box(cx0 - 1, grade + 9, porticoZ - 1, cx1 + 1, grade + 11, porticoZ + 7, P.cornice);
  }

  // Ground courtyard granite flagstone paving
  g.box(COURT_X0, grade, COURT_Z0, COURT_X1, grade, COURT_Z1, P.courtyardFlags);

  // =========================================================================
  // 2. OUTER PERIMETER GRANITE SHELL + OPEN-CENTER 2-STORY INTERIOR
  // =========================================================================
  // 6-voxel thick perimeter ashlar walls (y = grade+1 .. plate)
  g.box(a, grade + 1, c, b, plate, c + 5, P.wallExt); // Rear (North)
  g.box(a, grade + 1, d - 5, b, plate, d, P.wallExt); // Front (South)
  g.box(a, grade + 1, c, a + 5, plate, d, P.wallExt); // Left (West)
  g.box(b - 5, grade + 1, c, b, plate, d, P.wallExt); // Right (East)

  // Warm oak-planked ground cloister floors around all 4 perimeter wings
  g.box(a + 6, grade, c + 6, b - 6, grade, COURT_Z0 - 1, P.oakFloor);
  g.box(a + 6, grade, COURT_Z1 + 1, b - 6, grade, d - 6, P.oakFloor);
  g.box(a + 6, grade, COURT_Z0, COURT_X0 - 1, grade, COURT_Z1, P.oakFloor);
  g.box(COURT_X1 + 1, grade, COURT_Z0, b - 6, grade, COURT_Z1, P.oakFloor);

  // Floor 2 structural timber ceiling beams and planked gallery deck around all 4 wings
  // (Leaving central courtyard x = COURT_X0..COURT_X1, z = COURT_Z0..COURT_Z1 completely open!)
  g.box(a + 6, FLOOR2_Y - 3, c + 6, b - 6, FLOOR2_Y - 1, COURT_Z0 - 1, P.oakDark);
  g.box(a + 6, FLOOR2_Y, c + 6, b - 6, FLOOR2_Y, COURT_Z0 - 1, P.oakFloor);
  g.box(a + 6, FLOOR2_Y - 3, COURT_Z1 + 1, b - 6, FLOOR2_Y - 1, d - 6, P.oakDark);
  g.box(a + 6, FLOOR2_Y, COURT_Z1 + 1, b - 6, FLOOR2_Y, d - 6, P.oakFloor);
  g.box(a + 6, FLOOR2_Y - 3, COURT_Z0, COURT_X0 - 1, FLOOR2_Y - 1, COURT_Z1, P.oakDark);
  g.box(a + 6, FLOOR2_Y, COURT_Z0, COURT_X0 - 1, FLOOR2_Y, COURT_Z1, P.oakFloor);
  g.box(COURT_X1 + 1, FLOOR2_Y - 3, COURT_Z0, b - 6, FLOOR2_Y - 1, COURT_Z1, P.oakDark);
  g.box(COURT_X1 + 1, FLOOR2_Y, COURT_Z0, b - 6, FLOOR2_Y, COURT_Z1, P.oakFloor);

  // Ground-floor cloister granite arcade piers & arches facing the open courtyard
  const northSouthPierXs = [COURT_X0, 81, MID_X, 127, COURT_X1];
  const eastWestPierZs = [COURT_Z0, 76, 100, COURT_Z1];
  for (const px of northSouthPierXs) {
    for (const pz of [COURT_Z0, COURT_Z1]) {
      g.box(px - 3, grade, pz - 3, px + 3, grade + 4, pz + 3, P.plinthTrim);
      g.box(px - 2, grade + 5, pz - 2, px + 2, 46, pz + 2, P.quoinLight);
      g.box(px - 3, 47, pz - 3, px + 3, 49, pz + 3, P.cornice);
    }
  }
  for (const pz of eastWestPierZs) {
    for (const px of [COURT_X0, COURT_X1]) {
      g.box(px - 3, grade, pz - 3, px + 3, grade + 4, pz + 3, P.plinthTrim);
      g.box(px - 2, grade + 5, pz - 2, px + 2, 46, pz + 2, P.quoinLight);
      g.box(px - 3, 47, pz - 3, px + 3, 49, pz + 3, P.cornice);
    }
  }
  // Spandrel beams & carved stone cloister arches above piers (y = 50..62)
  g.box(COURT_X0 - 2, 56, COURT_Z0 - 2, COURT_X1 + 2, 62, COURT_Z0 + 2, P.wallB);
  g.box(COURT_X0 - 2, 56, COURT_Z1 - 2, COURT_X1 + 2, 62, COURT_Z1 + 2, P.wallB);
  g.box(COURT_X0 - 2, 56, COURT_Z0 - 2, COURT_X0 + 2, 62, COURT_Z1 + 2, P.wallB);
  g.box(COURT_X1 - 2, 56, COURT_Z0 - 2, COURT_X1 + 2, 62, COURT_Z1 + 2, P.wallB);
  // Curved arch haunches along all 4 courtyard cloister spans
  for (let i = 0; i < northSouthPierXs.length - 1; i += 1) {
    const cx = Math.floor((northSouthPierXs[i] + northSouthPierXs[i + 1]) * 0.5);
    const halfSpan = Math.floor((northSouthPierXs[i + 1] - northSouthPierXs[i]) * 0.5) - 2;
    for (const pz of [COURT_Z0, COURT_Z1]) {
      for (let dx = -halfSpan; dx <= halfSpan; dx += 1) {
        const yArch = 48 + Math.round(Math.sqrt(Math.max(0, halfSpan * halfSpan - dx * dx)) * 0.65);
        g.box(cx + dx, yArch, pz - 2, cx + dx, 56, pz + 2, P.pilaster);
      }
    }
  }
  for (let i = 0; i < eastWestPierZs.length - 1; i += 1) {
    const cz = Math.floor((eastWestPierZs[i] + eastWestPierZs[i + 1]) * 0.5);
    const halfSpan = Math.floor((eastWestPierZs[i + 1] - eastWestPierZs[i]) * 0.5) - 2;
    for (const px of [COURT_X0, COURT_X1]) {
      for (let dz = -halfSpan; dz <= halfSpan; dz += 1) {
        const yArch = 48 + Math.round(Math.sqrt(Math.max(0, halfSpan * halfSpan - dz * dz)) * 0.65);
        g.box(px - 2, yArch, cz + dz, px + 2, 56, cz + dz, P.pilaster);
      }
    }
  }
  // Courtyard cornice stringcourse at Floor 2 deck
  g.box(COURT_X0 - 3, 63, COURT_Z0 - 3, COURT_X1 + 3, 66, COURT_Z0 + 2, P.cornice);
  g.box(COURT_X0 - 3, 63, COURT_Z1 - 2, COURT_X1 + 3, 66, COURT_Z1 + 3, P.cornice);
  g.box(COURT_X0 - 3, 63, COURT_Z0 - 3, COURT_X0 + 2, 66, COURT_Z1 + 3, P.cornice);
  g.box(COURT_X1 - 2, 63, COURT_Z0 - 3, COURT_X1 + 3, 66, COURT_Z1 + 3, P.cornice);

  // =========================================================================
  // 3. 2ND-FLOOR WARM SEASONED OAK TIMBER GALLERY OVERLOOKING COURTYARD
  // =========================================================================
  // Oak gallery columns, forged blackiron knee braces, and timber balustrade
  for (const px of northSouthPierXs) {
    for (const pz of [COURT_Z0, COURT_Z1]) {
      g.box(px - 1, FLOOR2_Y + 1, pz - 1, px + 1, plate - 2, pz + 1, P.oakDark);
      g.box(px - 2, plate - 5, pz - 2, px + 2, plate - 2, pz + 2, P.oakPlank);
      // Forged blackiron bracket straps at column capital
      g.box(px - 3, plate - 8, pz, px + 3, plate - 6, pz, P.iron, 'forged_metal');
    }
  }
  for (const pz of [76, 100]) {
    for (const px of [COURT_X0, COURT_X1]) {
      g.box(px - 1, FLOOR2_Y + 1, pz - 1, px + 1, plate - 2, pz + 1, P.oakDark);
      g.box(px - 2, plate - 5, pz - 2, px + 2, plate - 2, pz + 2, P.oakPlank);
      g.box(px, plate - 8, pz - 3, px, plate - 6, pz + 3, P.iron, 'forged_metal');
    }
  }
  // Top timber gallery plate beam around courtyard
  g.box(COURT_X0 - 2, plate - 3, COURT_Z0 - 2, COURT_X1 + 2, plate, COURT_Z0 + 1, P.oakDark);
  g.box(COURT_X0 - 2, plate - 3, COURT_Z1 - 1, COURT_X1 + 2, plate, COURT_Z1 + 2, P.oakDark);
  g.box(COURT_X0 - 2, plate - 3, COURT_Z0 - 2, COURT_X0 + 1, plate, COURT_Z1 + 2, P.oakDark);
  g.box(COURT_X1 - 1, plate - 3, COURT_Z0 - 2, COURT_X1 + 2, plate, COURT_Z1 + 2, P.oakDark);

  // Turned warm seasoned oak balustrade along all 4 courtyard gallery edges
  const railY0 = FLOOR2_Y + 2;
  const railY1 = FLOOR2_Y + 15;
  for (const pz of [COURT_Z0, COURT_Z1]) {
    g.box(COURT_X0, railY0, pz - 1, COURT_X1, railY0 + 1, pz + 1, P.oakDark);
    g.box(COURT_X0, railY1, pz - 1, COURT_X1, railY1 + 2, pz + 1, P.oakLight);
    for (let x = COURT_X0 + 4; x <= COURT_X1 - 4; x += 4) {
      g.box(x, railY0 + 2, pz, x + 1, railY1 - 1, pz, P.oakPlank);
    }
  }
  for (const px of [COURT_X0, COURT_X1]) {
    g.box(px - 1, railY0, COURT_Z0, px + 1, railY0 + 1, COURT_Z1, P.oakDark);
    g.box(px - 1, railY1, COURT_Z0, px + 1, railY1 + 2, COURT_Z1, P.oakLight);
    for (let z = COURT_Z0 + 4; z <= COURT_Z1 - 4; z += 4) {
      g.box(px, railY0 + 2, z, px, railY1 - 1, z + 1, P.oakPlank);
    }
  }

  // =========================================================================
  // 4. CARVED STONE TEA-KIOSK & RECESSED WATER BASIN CAVITY (NO FLAT WATER)
  // =========================================================================
  // Outer carved stepped stone basin curb (x = 85..123, z = 71..105, y = 7..14)
  g.box(85, grade + 1, 71, 123, 12, 105, P.quoinLight);
  g.box(84, 13, 70, 124, 14, 106, P.cornice);
  // Carve true empty recessed water basin cavity (x = 90..118, y = 7..14, z = 76..100)
  // Floor at y = 6 stays dark wet stone foundation; waterCavities handles live shader water
  g.clearBox(
    BASIN_CAVITY_VOX.x0,
    BASIN_CAVITY_VOX.y0,
    BASIN_CAVITY_VOX.z0,
    BASIN_CAVITY_VOX.x1,
    14,
    BASIN_CAVITY_VOX.z1
  );
  g.box(
    BASIN_CAVITY_VOX.x0,
    grade,
    BASIN_CAVITY_VOX.z0,
    BASIN_CAVITY_VOX.x1,
    grade,
    BASIN_CAVITY_VOX.z1,
    P.plinthA
  );
  // Bronze spout lions on east and west basin rim
  for (const sx of [89, 119]) {
    g.box(sx, 11, MID_Z - 2, sx, 14, MID_Z + 2, P.bronze, 'forged_metal');
    g.set(sx, 12, MID_Z, P.gilt, 'forged_metal');
  }

  // Four corner carved stone kiosk piers standing on basin corners (y = 15..45)
  for (const kx of [87, 121]) {
    for (const kz of [73, 103]) {
      g.box(kx - 2, 15, kz - 2, kx + 2, 17, kz + 2, P.pilaster);
      g.box(kx - 1, 18, kz - 1, kx + 1, 43, kz + 1, P.wallA);
      g.box(kx - 2, 44, kz - 2, kx + 2, 46, kz + 2, P.cornice);
      // Forged iron corner lantern bracket
      g.box(kx - 2, 41, kz, kx + 2, 42, kz, P.iron, 'forged_metal');
    }
  }
  // Tea-kiosk oak lintels and blue-slate pyramidal pavilion canopy (y = 47..63)
  g.box(84, 46, 70, 124, 48, 74, P.oakDark);
  g.box(84, 46, 102, 124, 48, 106, P.oakDark);
  g.box(84, 46, 70, 88, 48, 106, P.oakDark);
  g.box(120, 46, 70, 124, 48, 106, P.oakDark);
  for (let i = 0; i <= 14; i += 1) {
    const x0 = 83 + i;
    const x1 = 125 - i;
    const z0 = 69 + i;
    const z1 = 107 - i;
    if (x0 > x1 || z0 > z1) break;
    g.box(x0, 49 + i, z0, x1, 49 + i, z1, P.kioskTile);
    g.set(x0, 49 + i, z0, P.bronze, 'forged_metal');
    g.set(x1, 49 + i, z0, P.bronze, 'forged_metal');
    g.set(x0, 49 + i, z1, P.bronze, 'forged_metal');
    g.set(x1, 49 + i, z1, P.bronze, 'forged_metal');
  }
  // Hollow underside of kiosk roof + bronze finial + hanging courtyard lantern
  g.clearBox(89, 49, 75, 119, 55, 101);
  g.box(MID_X - 1, 64, MID_Z - 1, MID_X + 1, 66, MID_Z + 1, P.bronze, 'forged_metal');
  g.box(MID_X, 67, MID_Z, MID_X, 71, MID_Z, P.gilt, 'forged_metal');
  // Carved stone tea-bench & bronze tea urn on south courtyard curb
  g.box(94, grade + 1, 108, 114, grade + 6, 113, P.pilaster);
  g.box(93, grade + 7, 107, 115, grade + 8, 114, P.cornice);
  g.box(102, grade + 9, 109, 106, grade + 14, 112, P.bronzeCraft, 'forged_metal');
  g.box(103, grade + 15, 110, 105, grade + 16, 111, P.gilt, 'forged_metal');
  // Flanking courtyard stone planters with seasonal blossoms
  for (const px of [68, 140]) {
    g.box(px - 4, grade + 1, MID_Z - 4, px + 4, grade + 7, MID_Z + 4, P.quoinLight);
    g.box(px - 3, grade + 8, MID_Z - 3, px + 3, grade + 10, MID_Z + 3, P.mossB);
    g.box(px - 2, grade + 11, MID_Z - 2, px, grade + 12, MID_Z, P.flowerA);
    g.box(px + 1, grade + 11, MID_Z + 1, px + 2, grade + 12, MID_Z + 2, P.flowerB);
  }

  // =========================================================================
  // 5. CARVED SW CORNER STAIRCASE, INTERIOR BOUNTY NICHES & FURNISHINGS
  // =========================================================================
  // Clear Floor 2 stairwell opening in SW corner (x = 21..37, z = 101..152)
  g.clearBox(21, FLOOR2_Y - 3, 101, 37, FLOOR2_Y, 152);
  // Flight 1: climbing west along south wall (x = 55 down to 36, z = 138..152, y = 7..36)
  for (let s = 0; s < 15; s += 1) {
    const sx = 55 - s * 2;
    const sy = FLOOR1_Y + 2 + s * 2;
    g.box(sx - 1, FLOOR1_Y + 1, 138, sx, sy, 152, s % 2 === 0 ? P.oakPlank : P.oakLight);
  }
  // SW Corner Half-Landing (x = 21..35, z = 138..152, y = 36)
  g.box(21, FLOOR1_Y + 1, 138, 35, 36, 152, P.quoinDark);
  g.box(21, 36, 138, 35, 36, 152, P.oakFloor);
  // Flight 2: climbing north along west wall (z = 137 down to 107, x = 21..35, y = 37..66)
  for (let s = 0; s < 15; s += 1) {
    const sz = 137 - s * 2;
    const sy = 38 + s * 2;
    g.box(21, 36, sz - 1, 35, sy, sz, s % 2 === 0 ? P.oakPlank : P.oakLight);
  }
  // Oak stairwell safety rail on Floor 2 east side of stairwell
  g.box(38, FLOOR2_Y + 1, 101, 39, FLOOR2_Y + 15, 152, P.oakDark);
  g.clearBox(38, FLOOR2_Y + 3, 103, 39, FLOOR2_Y + 13, 150);
  for (let z = 105; z <= 149; z += 4) {
    g.box(38, FLOOR2_Y + 3, z, 38, FLOOR2_Y + 13, z + 1, P.oakPlank);
  }

  // Recessed carved wooden bounty-board niches on West, East, and North interior walls
  stampBountyBoardNiche(g, 'x', a + 5, 42, 16, 11, 24, P);
  stampBountyBoardNiche(g, 'x', a + 5, 82, 16, 11, 24, P);
  stampBountyBoardNiche(g, 'x', b - 5, 42, 16, 11, 24, P);
  stampBountyBoardNiche(g, 'x', b - 5, 88, 16, 11, 24, P);
  stampBountyBoardNiche(g, 'x', b - 5, 130, 16, 11, 24, P);
  stampBountyBoardNiche(g, 'z', c + 5, 58, 16, 12, 24, P);
  stampBountyBoardNiche(g, 'z', c + 5, 150, 16, 12, 24, P);

  // Carved oak guild clerk desk in East wing + recruitment table on Floor 2 South gallery
  g.box(164, grade + 1, 78, 174, grade + 14, 98, P.oakDark);
  g.box(163, grade + 15, 77, 175, grade + 16, 99, P.oakLight);
  g.box(167, grade + 17, 84, 171, grade + 17, 92, P.parchment);
  g.box(88, FLOOR2_Y + 1, 136, 120, FLOOR2_Y + 13, 146, P.oakDark);
  g.box(86, FLOOR2_Y + 14, 134, 122, FLOOR2_Y + 15, 148, P.oakLight);
  g.box(94, FLOOR2_Y + 16, 138, 114, FLOOR2_Y + 16, 144, P.parchment);

  // =========================================================================
  // 6. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF & FRONT PORTICO
  // =========================================================================
  const front = wallFrame(g, 'front', d);
  const rear = wallFrame(g, 'rear', c);
  const left = wallFrame(g, 'left', a);
  const right = wallFrame(g, 'right', b);

  // --- FRONT FACADE (+Z, d = 160) ---
  stampFacadeMoldings(front, a, b, P);
  for (const px of [a + 4, 44, 72, 136, 164, b - 4]) {
    g.box(px - 4, 0, d - 3, px + 4, grade, d + 4, P.plinthA);
    steppedPier(front, { center: px, base: grade, spring: 60, half: 3, stone: P.quoinLight, trim: P.cornice });
    steppedPier(front, { center: px, base: 66, spring: 120, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  // Clear monumental main south portal (46 voxels = 2.875m wide, 54 voxels = 3.375m high)
  g.clearBox(81, grade + 1, d - 6, 126, 60, d + 3);
  // Heavy carved granite portal jambs, lintel beam, and keystone block above clear opening
  front(78, grade + 1, -5, 80, 60, 2, P.pilaster);
  front(127, grade + 1, -5, 129, 60, 2, P.pilaster);
  front(77, 61, -5, 130, 63, 3, P.cornice);
  front(MID_X - 4, 61, -2, MID_X + 4, 65, 4, P.pilaster);
  // Clear Floor 2 central balcony doorway above main portico
  g.clearBox(93, FLOOR2_Y + 1, d - 6, 114, 106, d + 3);
  archRing(front, {
    center: MID_X,
    spring: 96,
    radius: 11,
    thickness: 3,
    depth: 5,
    stone: P.pilaster,
    joint: P.quoinDark,
    key: P.cornice,
  });

  // Front flanking mullion windows (Story 1 and Story 2)
  for (const wx of [30, 58, 150, 178]) {
    const hw = wx === 30 || wx === 178 ? 6 : 7;
    carveMullionWindow(g, 'front', d, front, P, {
      center: wx,
      y0: 19,
      height: 31,
      halfW: hw,
      transoms: [32],
      hasArch: true,
    }, glassSpecs);
    carveMullionWindow(g, 'front', d, front, P, {
      center: wx,
      y0: 73,
      height: 35,
      halfW: hw,
      transoms: [86, 98],
      hasArch: true,
    }, glassSpecs);
  }
  // Story 2 portico flanking lancets
  for (const wx of [81, 127]) {
    carveMullionWindow(g, 'front', d, front, P, {
      center: wx,
      y0: 75,
      height: 31,
      halfW: 5,
      transoms: [88],
      hasArch: true,
    }, glassSpecs);
  }

  // Projecting Stepped Stone Front Entry Portico (z = d..porticoZ = 160..176)
  const porticoFace = wallFrame(g, 'front', porticoZ);
  for (const px of [69, 78, 130, 139]) {
    steppedPier(porticoFace, { center: px, base: grade, spring: 46, half: 3, stone: P.quoinLight, trim: P.cornice });
    g.box(px - 2, 47, d, px + 2, 62, porticoZ, P.wallB);
  }
  archRing(porticoFace, {
    center: MID_X,
    spring: 39,
    radius: 23,
    thickness: 4,
    depth: 6,
    stone: P.pilaster,
    joint: P.quoinDark,
    key: P.cornice,
  });
  // Portico entablature, balcony floor, and stone-and-iron balustrade
  g.box(67, 61, d, 141, 66, porticoZ + 2, P.wallB);
  g.box(66, 66, d, 142, 68, porticoZ + 3, P.cornice);
  for (let x = 70; x <= 138; x += 4) {
    g.box(x, 69, porticoZ, x + 1, 78, porticoZ + 1, P.iron, 'forged_metal');
  }
  g.box(68, 79, porticoZ - 1, 140, 80, porticoZ + 2, P.cornice);

  // Carved Stepped Pediment & Wrought-Iron Bounty Crest above Portico Arch (y = 69..86)
  for (let step = 0; step < 5; step += 1) {
    const hw = 18 - step * 3;
    g.box(MID_X - hw, 69 + step * 3, porticoZ - 1, MID_X + hw, 71 + step * 3, porticoZ + 2, P.pilaster);
  }
  // Forged wrought-iron shield & crossed blades bounty crest + gilt guild seal
  g.box(MID_X - 7, 72, porticoZ + 2, MID_X + 7, 81, porticoZ + 3, P.iron, 'forged_metal');
  g.box(MID_X - 5, 74, porticoZ + 3, MID_X + 5, 79, porticoZ + 3, P.bronze, 'forged_metal');
  g.box(MID_X - 2, 75, porticoZ + 4, MID_X + 2, 78, porticoZ + 4, P.gilt, 'forged_metal');
  for (let i = -8; i <= 8; i += 1) {
    g.set(MID_X + i, 77 + Math.round(i * 0.6), porticoZ + 3, P.iron, 'forged_metal');
    g.set(MID_X + i, 77 - Math.round(i * 0.6), porticoZ + 3, P.iron, 'forged_metal');
  }
  // Flanking harbor lanterns on portico cheek piers
  stampHarborLantern(g, 71, 24, porticoZ + 5, P, 0, -1);
  stampHarborLantern(g, 137, 24, porticoZ + 5, P, 0, -1);

  // --- REAR FACADE (-Z, c = 16) ---
  stampFacadeMoldings(rear, a, b, P);
  for (const px of [a + 4, 44, 74, 134, 164, b - 4]) {
    g.box(px - 4, 0, c - 4, px + 4, grade, c + 3, P.plinthA);
    steppedPier(rear, { center: px, base: grade, spring: 60, half: 3, stone: P.quoinLight, trim: P.cornice });
    steppedPier(rear, { center: px, base: 66, spring: 120, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  for (const wx of [29, 59, 86, 122, 149, 179]) {
    const hw = wx === 86 || wx === 122 ? 5 : 7;
    carveMullionWindow(g, 'rear', c, rear, P, {
      center: wx,
      y0: 19,
      height: 31,
      halfW: hw,
      transoms: [32],
      hasArch: true,
    }, glassSpecs);
    carveMullionWindow(g, 'rear', c, rear, P, {
      center: wx,
      y0: 73,
      height: 35,
      halfW: hw,
      transoms: [86, 98],
      hasArch: true,
    }, glassSpecs);
  }

  // --- LEFT FACADE (-X, a = 14) ---
  stampFacadeMoldings(left, c, d, P);
  for (const pz of [c + 4, 46, 74, 102, 130, d - 4]) {
    g.box(a - 4, 0, pz - 4, a + 3, grade, pz + 4, P.plinthA);
    steppedPier(left, { center: pz, base: grade, spring: 60, half: 3, stone: P.quoinLight, trim: P.cornice });
    steppedPier(left, { center: pz, base: 66, spring: 120, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  for (const wz of [33, 60, 88, 116, 143]) {
    carveMullionWindow(g, 'left', a, left, P, {
      center: wz,
      y0: 19,
      height: 31,
      halfW: 6,
      transoms: [32],
      hasArch: true,
    }, glassSpecs);
    carveMullionWindow(g, 'left', a, left, P, {
      center: wz,
      y0: 73,
      height: 35,
      halfW: 6,
      transoms: [86, 98],
      hasArch: true,
    }, glassSpecs);
  }

  // --- RIGHT FACADE (+X, b = 194) ---
  stampFacadeMoldings(right, c, d, P);
  for (const pz of [c + 4, 46, 74, 102, 130, d - 4]) {
    g.box(b - 3, 0, pz - 4, b + 4, grade, pz + 4, P.plinthA);
    steppedPier(right, { center: pz, base: grade, spring: 60, half: 3, stone: P.quoinLight, trim: P.cornice });
    steppedPier(right, { center: pz, base: 66, spring: 120, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  for (const wz of [33, 60, 88, 116, 143]) {
    carveMullionWindow(g, 'right', b, right, P, {
      center: wz,
      y0: 19,
      height: 31,
      halfW: 6,
      transoms: [32],
      hasArch: true,
    }, glassSpecs);
    carveMullionWindow(g, 'right', b, right, P, {
      center: wz,
      y0: 73,
      height: 35,
      halfW: 6,
      transoms: [86, 98],
      hasArch: true,
    }, glassSpecs);
  }

  // Rusticated stone relief on corner bays
  stampRusticatedBay(front, a + 8, 22, 16, 56, P);
  stampRusticatedBay(front, 186, b - 8, 16, 56, P);

  // =========================================================================
  // 7. PITCHED BLUE-SLATE CLOISTER ROOFS SLOPING INWARD AROUND ALL 4 WINGS
  // =========================================================================
  const rx0 = a - 5; // 9
  const rx1 = b + 5; // 199
  const rz0 = c - 5; // 11
  const rz1 = d + 5; // 165
  const ix0 = COURT_X0 - 2; // 56
  const ix1 = COURT_X1 + 2; // 152
  const iz0 = COURT_Z0 - 2; // 50
  const iz1 = COURT_Z1 + 2; // 126

  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      // Leave central courtyard open to the sky!
      if (x > ix0 && x < ix1 && z > iz0 && z < iz1) continue;
      const dOut = Math.min(x - rx0, rx1 - x, z - rz0, rz1 - z);
      const dIn = Math.max(ix0 - x, x - ix1, iz0 - z, z - iz1);
      const rise = Math.min(26, Math.round(Math.min(dOut, dIn) * 1.15));
      const yTop = plate + rise;
      const isRidge = Math.abs(dOut - dIn) <= 1 && rise >= 18;
      const courseColor = Math.floor(rise / 4) % 2 === 0 ? P.roofSlate : P.roofSub;

      // Solid timber-dark roof soffit + blue-slate upper deck
      g.box(x, yTop - 2, z, x, yTop - 1, z, P.roofDark);
      g.set(x, yTop, z, courseColor);

      // Standing slate seam ribs spaced every 24 voxels
      if ((x % 24 === 0 || z % 24 === 0) && rise > 2 && !isRidge) {
        g.set(x, yTop + 1, z, P.roofLight);
      }

      // Forged bronze ridge crest along all 4 cloister wing ridges
      if (isRidge) {
        g.box(x, yTop + 1, z, x, yTop + 2, z, P.bronze, 'forged_metal');
        if ((x + z) % 14 === 0) {
          g.box(x, yTop + 3, z, x, yTop + 4, z, P.gilt, 'forged_metal');
        }
      }
    }
  }

  // Verdigris bronze gutter lining along inner courtyard eaves
  g.box(ix0, plate - 1, iz0, ix1, plate, iz0, P.verdigris, 'forged_metal');
  g.box(ix0, plate - 1, iz1, ix1, plate, iz1, P.verdigris, 'forged_metal');
  g.box(ix0, plate - 1, iz0, ix0, plate, iz1, P.verdigris, 'forged_metal');
  g.box(ix1, plate - 1, iz0, ix1, plate, iz1, P.verdigris, 'forged_metal');

  // =========================================================================
  // 8. REAR SCRIBE-WING HEARTH & TRUE CONTINUOUS HOLLOW CHIMNEY FLUE
  // =========================================================================
  // Stepped exterior granite chimney stack on North rear wall (x = 96..112, z = 10..20)
  g.box(96, 0, 10, 112, 64, 20, P.quoinDark);
  g.box(95, 64, 9, 113, 66, 21, P.cornice);
  g.box(97, 67, 10, 111, 122, 20, P.quoinLight);
  g.box(96, 122, 9, 112, 124, 21, P.cornice);
  // Relief stone courses on rear chimney face
  for (const cy of [24, 44, 84, 104]) {
    g.box(95, cy, 9, 113, cy + 2, 11, P.pilaster);
  }
  g.box(98, 125, 10, 110, 164, 19, P.wallB);
  g.box(97, 164, 9, 111, 166, 20, P.cornice);

  // Interior ground-floor scribe-wing stone hearth surround (x = 96..112, z = 20..27)
  g.box(96, grade + 1, 20, 112, 34, 27, P.quoinDark);
  g.box(94, 35, 20, 114, 38, 29, P.cornice);
  g.clearBox(99, grade + 1, 13, 109, 28, 28);
  g.box(99, grade + 1, 12, 109, 24, 13, P.iron, 'forged_metal');
  g.box(100, grade + 2, 16, 108, grade + 3, 21, P.iron, 'forged_metal');
  g.box(101, grade + 1, 17, 107, grade + 2, 20, P.hearthEmber, 'emissive_lamp');

  // TRUE HOLLOW VERTICAL CHIMNEY FLUE cleared from hearth throat (y = 16) to crown (y = 166)
  g.clearBox(101, 16, 12, 107, 166, 16);
  // Corner stone chimney crown piers and forged blackiron rain cap
  for (const cx of [98, 109]) {
    for (const cz of [10, 17]) {
      g.box(cx, 167, cz, cx + 1, 169, cz + 1, P.quoinDark);
    }
  }
  g.box(97, 170, 9, 111, 171, 20, P.iron, 'forged_metal');

  // =========================================================================
  // 9. FORGED BLACKIRON BANNER BRACKETS & DYNAMIC CLOTH / GLASS SURFACES
  // =========================================================================
  // Front portico crimson & gold bounty pennants
  for (const bx of [76, 132]) {
    porticoFace(bx - 4, 55, 2, bx + 4, 56, 6, P.iron, 'forged_metal');
    clothSpecs.push({
      pos: [bx + 0.5, 42, porticoZ + 6.5],
      size: [0.68, 1.85],
      tint: 0x7d2924,
      pin: 'top',
      amplitude: 0.055,
    });
  }
  // Upper front facade gold recruitment pennants
  for (const bx of [44, 164]) {
    front(bx - 4, 108, 2, bx + 4, 109, 6, P.bronze, 'forged_metal');
    clothSpecs.push({
      pos: [bx + 0.5, 95, d + 6.5],
      size: [0.64, 1.8],
      tint: 0xb8862d,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  // Interior courtyard hanging crimson & gold recruitment pennants facing the open courtyard
  for (const bx of [81, 127]) {
    g.box(bx - 3, 112, COURT_Z0 + 1, bx + 3, 113, COURT_Z0 + 5, P.iron, 'forged_metal');
    clothSpecs.push({
      pos: [bx + 0.5, 100, COURT_Z0 + 5.5],
      size: [0.58, 1.6],
      tint: bx === 81 ? 0x7d2924 : 0xb8862d,
      pin: 'top',
      amplitude: 0.045,
    });
  }
  // Side facade guild pennants
  left(MID_Z - 4, 108, 2, MID_Z + 4, 109, 6, P.iron, 'forged_metal');
  clothSpecs.push({
    pos: [a - 6.5, 95, MID_Z + 0.5],
    size: [0.62, 1.75],
    rotation: [0, Math.PI * 0.5, 0],
    tint: 0x7d2924,
    pin: 'top',
    amplitude: 0.06,
  });
  right(MID_Z - 4, 108, 2, MID_Z + 4, 109, 6, P.iron, 'forged_metal');
  clothSpecs.push({
    pos: [b + 6.5, 95, MID_Z + 0.5],
    size: [0.62, 1.75],
    rotation: [0, Math.PI * 0.5, 0],
    tint: 0xb8862d,
    pin: 'top',
    amplitude: 0.06,
  });

  // Compute exact world-space local mapping from occupied voxel bounds
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      +((x - cx) * VOXEL_SIZE).toFixed(4),
      +((y - minVY) * VOXEL_SIZE).toFixed(4),
      +((z - cz) * VOXEL_SIZE).toFixed(4),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: +(idx * 0.79).toFixed(3),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => +v.toFixed(4)));
      }
      return Object.freeze(part);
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

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.2188},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.3188},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.2188},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.0856,"y":0.9,"z":0.0437},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0856,"y":0.9,"z":-0.6563},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0856,"y":0.9,"z":0.0437},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2666,"y":0,"z":-0.2844},"yaw":3.1416},"contactLocal":{"position":{"x":1.2666,"y":0,"z":-0.9844},"yaw":3.1416},"exitLocal":{"position":{"x":1.2666,"y":0,"z":-0.2844},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.3188]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.0856,0.9,-0.6563]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2666,0,-0.9844],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.8626,11.55,11.7376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.567,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2002,"z":0,"hx":2.3836,"hz":4.1563,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.4236,"z":0,"hx":2.1602,"hz":4.1563,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.0084,0,0],[1.3435,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2002,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.4236,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.567,"z":0,"hx":2.0168,"hz":4.1563,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.0569,"z":0,"hx":2.5269,"hz":4.1563,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.5586,0,0],[0.7935,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.567,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.0569,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
