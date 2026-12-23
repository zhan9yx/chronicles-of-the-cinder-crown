/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_adventurers_guild.js
 * Skill 15 Mastercraft standalone landmark module for LA03 Grand Freeport Landmarks:
 * `c9_fpt_grand_adventurers_guild` (冒险者总公会 - Three-Story Grand Adventurers Guild).
 *
 * Greysail Freeport harbor-grand architectural language:
 * - Salt-grey granite ashlar, forged blackiron and bronze, slate-blue stepped gables,
 *   warm ship-oak trusses, crimson and gold guild banners (`clothParts`), and recessed
 *   leaded lancet windows (`glassPanes`).
 * - Distinct twin-gable 3-story silhouette with projecting monumental stone entrance
 *   portico, cantilevered bronze trophy-horn pediment, asymmetric NE stepped watch-belfry
 *   tower, deep rear supply courtyard arcade, walkable 3-story interior with carved
 *   staircases, and a true continuous hollow chimney flue from ground hearth to roof crown.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_grand_adventurers_guild';

const VOXEL_SIZE = 0.075;
const DIM_X = 224;
const DIM_Y = 212;
const DIM_Z = 192;

export const facadePlan = Object.freeze({
  a: 16,
  b: 207,
  c: 22,
  d: 162,
  grade: 6,
  plate: 152,
});

const FLOOR1_Y = facadePlan.grade; // 6 -> 0.45m
const FLOOR2_Y = 60; // 4.50m
const FLOOR3_Y = 110; // 8.25m

const r3 = (n) => Number(n.toFixed(3));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 4 - FLOOR1_Y) * VOXEL_SIZE),
    r3((FLOOR3_Y - 4 - FLOOR2_Y) * VOXEL_SIZE),
    r3((facadePlan.plate - FLOOR3_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_grand_hall',
      name: '冒险者大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 201, y0: 7, y1: 56, z0: 78, z1: 156 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_service_hall',
      name: '后勤补给厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 201, y0: 7, y1: 56, z0: 28, z1: 72 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_map_gallery',
      name: '二楼舆图长廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 201, y0: 61, y1: 106, z0: 28, z1: 156 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'third_council_loft',
      name: '三楼议事桁架阁',
      floor: 3,
      floorYMeters: r3(FLOOR3_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 201, y0: 111, y1: 152, z0: 28, z1: 156 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_west',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 34, x1: 52, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 34, z1: 87 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'stair_f2_to_f3_east',
      fromFloor: 2,
      toFloor: 3,
      boundsVoxels: Object.freeze({ x0: 154, x1: 172, y0: FLOOR2_Y, y1: FLOOR3_Y, z0: 36, z1: 85 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(40 * VOXEL_SIZE),
      clearHeightMeters: r3(50 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 92, x1: 131, y0: 7, y1: 56, z0: 156, z1: 163 }),
    }),
    Object.freeze({
      id: 'rear_supply_portal',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(27 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 76, x1: 102, y0: 7, y1: 48, z0: 21, z1: 28 }),
    }),
    Object.freeze({
      id: 'second_balcony_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(21 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 102, x1: 122, y0: 61, y1: 98, z0: 156, z1: 163 }),
    }),
    Object.freeze({
      id: 'third_belfry_door',
      face: 'interior_ne',
      floor: 3,
      clearWidthMeters: r3(15 * VOXEL_SIZE),
      clearHeightMeters: r3(32 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 176, x1: 190, y0: 111, y1: 142, z0: 53, z1: 60 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_hearth_main_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 16, x1: 31, y0: 7, y1: 28, z0: 86, z1: 96 }),
      shaftBoundsVoxels: Object.freeze({ x0: 16, x1: 21, y0: 16, y1: 201, z0: 88, z1: 94 }),
      hollow: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '冒险者总公会',
  nameEn: 'Three-Story Grand Adventurers Guild',
  lore: '坐落上阶西翼的三层黑铁橡木拱顶总公会，门楣高悬巨兽骨角徽记，二楼舆图长桌终日铺展诸邦讨伐与护航契书。',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  districtId: 'freeport_grand_adventurers_guild',
  paletteKey: 'citadel_granite_blackiron',
  silhouetteType: 'twin_gable_guildhall',
  stories: 3,
  footprintW: 16.2,
  footprintD: 13.8,
  wallHeightM: 11.4,
  doorClearWidthM: 2.8,
  doorClearHeightM: 3.6,
  voxelSizeMeters: VOXEL_SIZE,
  rarityTier: 4,
  familyId: 'fam_freeport_adventurers_guild',
  interactionPurpose: 'guild_registry_and_apex_hunt_briefing',
  serviceSocketIds: Object.freeze(['fp_srv_guild_hunt_briefing']),
  arrivalSocketIds: Object.freeze([]),
  connectionPortIds: Object.freeze(['fp_road_north_imperial']),
  exhibitDisplaySocketIds: Object.freeze(['fp_exh_guild_trophy_01']),
  tags: Object.freeze(['freeport', 'landmark', 'guildhall', 'adventurers', 'hunt']),
});

function paintGraniteCourses(pal) {
  const stones = [pal.wallPrimary, pal.wallSecondary, pal.wallTertiary, pal.pilasterStone];
  return (x, y, z) => {
    const course = Math.floor(y / 14);
    if (y % 14 === 0) return pal.wallShadow;
    const block = Math.floor((x + z + (course % 2) * 12) / 26);
    return stones[((block * 3 + course * 5) % stones.length + stones.length) % stones.length];
  };
}

function paintOakPlanks(pal) {
  return (x, y, z) => {
    const band = Math.floor(x / 8);
    return band % 2 === 0 ? pal.timberPlank : pal.timberLight;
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
    wallInt: pal.wallSecondary,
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
    shutter: pal.shutterHex,
    roofSlate: pal.roofPrimary,
    roofSub: pal.roofSecondary,
    roofLight: pal.roofLight,
    roofDark: pal.roofDark,
    spireTile: paint('tile', pal.roofPrimary),
    iron: pal.metalDark,
    bronze: pal.bronzeMid,
    bronzeCraft: paint('metal', pal.bronzeMid),
    gilt: pal.bronzeBright,
    verdigris: pal.verdigrisHex,
    crimson: pal.awningA,
    bannerGold: pal.bannerAccent,
    lanternCore: pal.lanternCore,
    hearthEmber: 0xe86b2a,
    mossAccent: pal.flowerB,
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
 * Carves a recessed leaded lancet window cleanly through the 6-voxel perimeter wall,
 * adds stepped sill, stone jambs, pointed/arched hood-mold, iron mullions, and records
 * a thin glassPane descriptor inside the recess.
 */
function carveLancetWindow(g, face, plane, stamp, P, opts, glassSpecs) {
  const { center, y0, height, halfW, transoms = [], hasArch = true } = opts;
  const y1 = y0 + height;
  const archR = Math.max(5, halfW);
  const spring = hasArch ? y1 - Math.floor(archR * 0.65) : y1;

  // Clear full window opening cleanly through the 6-voxel wall (d = -6..+2)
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

  // Deep chamfered stone sill and under-sill corbels
  stamp(center - halfW - 3, y0 - 3, -3, center + halfW + 3, y0 - 1, 3, P.cornice);
  stamp(center - halfW - 2, y0 - 5, 0, center - halfW, y0 - 4, 2, P.quoinLight);
  stamp(center + halfW, y0 - 5, 0, center + halfW + 2, y0 - 4, 2, P.quoinLight);

  // Projecting stone jambs
  for (const s of [-1, 1]) {
    stamp(center + s * (halfW + 1), y0, -1, center + s * (halfW + 2), spring, 2, P.pilaster);
  }

  // Forged blackiron mullions and horizontal transoms recessed at d = -2..-1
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

  // Record recessed glass pane behind mullions (at d = -3.2)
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
    tint: 0x8db6ca,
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

/**
 * Stamps horizontal stringcourses, corbel tables, and ship-oak eaves brackets
 * on a facade wall so every elevation has authentic 3D architectural relief.
 */
function stampFacadeMoldings(stamp, u0, u1, P) {
  // Base plinth water-table cap
  stamp(u0, 6, 0, u1, 10, 2, P.plinthB);
  stamp(u0, 11, 0, u1, 13, 3, P.plinthTrim);

  // Story 2 stone stringcourse + dentil corbels
  stamp(u0, 56, 0, u1, 58, 2, P.pilaster);
  stamp(u0, 59, 0, u1, 61, 3, P.cornice);
  for (let u = u0 + 2; u <= u1 - 2; u += 12) {
    stamp(u, 53, 1, u + 1, 55, 2, P.quoinLight);
  }

  // Story 3 stone stringcourse + corbels
  stamp(u0, 106, 0, u1, 108, 2, P.pilaster);
  stamp(u0, 109, 0, u1, 111, 3, P.cornice);
  for (let u = u0 + 3; u <= u1 - 3; u += 14) {
    stamp(u, 103, 1, u + 1, 105, 2, P.quoinLight);
  }

  // Eaves corbel table + warm ship-oak brackets + granite cornice
  stamp(u0, 146, 0, u1, 148, 2, P.pilaster);
  stamp(u0, 149, 0, u1, 152, 4, P.cornice);
  for (let u = u0 + 2; u <= u1 - 3; u += 14) {
    stamp(u, 141, 1, u + 1, 145, 2, P.oakDark);
    stamp(u, 144, 2, u + 1, 148, 4, P.oakPlank);
  }
}

/**
 * Stamps rusticated stone bands and vertical pilaster ribs in solid wall zones
 * to eliminate flat blank spans while maintaining Greysail granite masonry rhythm.
 */
function stampRusticatedBay(stamp, u0, u1, v0, v1, P) {
  if (u1 - u0 < 6 || v1 - v0 < 8) return;
  for (let v = v0; v <= v1; v += 9) {
    const hi = Math.min(v1, v + 2);
    stamp(u0, v, 0, u1, hi, 2, P.wallB);
  }
  for (let u = u0 + 4; u <= u1 - 4; u += 10) {
    stamp(u, v0, 0, u + 1, v1, 2, P.quoinLight);
  }
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const P = buildPalette();
  const { a, b, c, d, grade, plate } = facadePlan;
  const midX = 112;
  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID GROUNDED FOUNDATION (y = 0..grade)
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, grade - 2, d + 4, P.plinthA);
  g.box(a - 2, grade - 1, c - 2, b + 2, grade, d + 2, P.plinthTrim);

  // Projecting front portico plinth + 6-step monumental stone stair
  g.box(72, 0, d, 152, grade, 181, P.plinthB);
  for (let step = 0; step < 6; step += 1) {
    const zStep = 181 + step;
    const hStep = Math.max(0, grade - 1 - step);
    g.box(80, 0, zStep, 144, hStep, zStep, step % 2 === 0 ? P.plinthTrim : P.plinthB);
  }
  // Flanking stair cheek walls seated to y = 0
  for (const sx of [72, 146]) {
    g.box(sx, 0, 180, sx + 6, grade + 5, 187, P.quoinDark);
    g.box(sx - 1, grade + 6, 179, sx + 7, grade + 7, 188, P.cornice);
    g.box(sx + 1, grade + 8, 183, sx + 5, grade + 11, 186, P.iron, 'forged_metal');
    g.box(sx + 2, grade + 12, 184, sx + 4, grade + 14, 185, P.lanternCore, 'emissive_lamp');
  }

  // Rear supply courtyard arcade plinth seated to y = 0
  g.box(20, 0, 6, 172, grade - 1, c, P.plinthA);
  g.box(22, grade, 8, 170, grade, c, P.plinthTrim);

  // NE watch-belfry tower extra-deep foundation seated to y = 0
  g.box(170, 0, 18, b + 5, grade, 62, P.plinthA);

  // Harbor tide-moss skirt along grounded base (y = 0..2)
  for (let x = a - 4; x <= b + 4; x += 8) {
    g.box(x, 0, d + 4, Math.min(b + 4, x + 3), 1 + (x % 2), d + 4, x % 16 === 0 ? P.mossA : P.mossB);
    g.box(x, 0, c - 4, Math.min(b + 4, x + 3), 1 + ((x + 1) % 2), c - 4, x % 16 === 0 ? P.mossB : P.mossA);
  }
  for (let z = c - 4; z <= d + 4; z += 8) {
    g.box(a - 4, 0, z, a - 4, 1 + (z % 2), Math.min(d + 4, z + 3), z % 16 === 0 ? P.mossA : P.mossB);
    g.box(b + 4, 0, z, b + 4, 1 + ((z + 1) % 2), Math.min(d + 4, z + 3), z % 16 === 0 ? P.mossB : P.mossA);
  }

  // =========================================================================
  // 2. MAIN 3-STORY GRANITE SHELL & WALKABLE INTERIOR SLABS
  // =========================================================================
  // Outer skin in coursed granite ashlar + inner skin in clean dressed stone lining
  // Front (+Z)
  g.box(a, grade + 1, d - 2, b, plate, d, P.wallExt);
  g.box(a, grade + 1, d - 5, b, plate, d - 3, P.wallInt);
  // Rear (-Z)
  g.box(a, grade + 1, c, b, plate, c + 2, P.wallExt);
  g.box(a, grade + 1, c + 3, b, plate, c + 5, P.wallInt);
  // Left (-X)
  g.box(a, grade + 1, c, a + 2, plate, d, P.wallExt);
  g.box(a + 3, grade + 1, c, a + 5, plate, d, P.wallInt);
  // Right (+X)
  g.box(b - 2, grade + 1, c, b, plate, d, P.wallExt);
  g.box(b - 5, grade + 1, c, b - 3, plate, d, P.wallInt);

  // Interior stone floor paving (Floor 1 at y = grade)
  g.box(a + 6, grade, c + 6, b - 6, grade, d - 6, P.wallShadow);
  for (let x = a + 14; x <= b - 14; x += 18) {
    g.box(x, grade, c + 8, x + 1, grade, d - 8, P.plinthTrim);
  }

  // Floor 2 ship-oak slab (clean oak ceiling underside + wide-plank walkable top)
  g.box(a + 6, FLOOR2_Y - 3, c + 6, b - 6, FLOOR2_Y - 1, d - 6, P.oakPlank);
  g.box(a + 6, FLOOR2_Y, c + 6, b - 6, FLOOR2_Y, d - 6, P.oakFloor);
  for (let z = c + 20; z <= d - 20; z += 28) {
    g.box(a + 6, FLOOR2_Y - 5, z, b - 6, FLOOR2_Y - 4, z + 2, P.oakDark);
  }

  // Floor 3 ship-oak slab (clean oak ceiling underside + wide-plank walkable top)
  g.box(a + 6, FLOOR3_Y - 3, c + 6, b - 6, FLOOR3_Y - 1, d - 6, P.oakPlank);
  g.box(a + 6, FLOOR3_Y, c + 6, b - 6, FLOOR3_Y, d - 6, P.oakFloor);
  for (let z = c + 20; z <= d - 20; z += 28) {
    g.box(a + 6, FLOOR3_Y - 5, z, b - 6, FLOOR3_Y - 4, z + 2, P.oakDark);
  }

  // Ground-floor interior colonnade separating Grand Hall and Rear Service Hall (z = 73..77)
  g.box(a + 6, grade + 1, 73, b - 6, FLOOR2_Y - 4, 77, P.wallB);
  for (const [ax0, ax1] of [
    [30, 68],
    [84, 140],
    [156, 194],
  ]) {
    const ac = Math.floor((ax0 + ax1) * 0.5);
    const ar = Math.floor((ax1 - ax0) * 0.5);
    g.clearBox(ax0, grade + 1, 72, ax1, 36, 78);
    for (let dx = -ar; dx <= ar; dx += 1) {
      const top = 36 + Math.round(Math.sqrt(Math.max(0, ar * ar - dx * dx)) * 0.55);
      g.clearBox(ac + dx, 36, 72, ac + dx, Math.min(48, top), 78);
    }
  }

  // Compact Ground-floor oak quest reception counter (leaves >3.5m clear walkways all around)
  g.box(96, grade + 1, 90, 128, grade + 12, 95, P.oakDark);
  g.box(95, grade + 13, 89, 129, grade + 14, 96, P.oakLight);
  g.box(108, grade + 15, 92, 116, grade + 16, 94, P.bronze, 'forged_metal');

  // Compact Floor 2 carved oak map-table pedestal (wide walkable gallery perimeter)
  g.box(96, FLOOR2_Y + 1, 86, 128, FLOOR2_Y + 9, 104, P.oakDark);
  g.box(94, FLOOR2_Y + 10, 84, 130, FLOOR2_Y + 12, 106, P.oakLight);
  g.box(98, FLOOR2_Y + 13, 88, 126, FLOOR2_Y + 13, 102, P.cornice);
  g.box(110, FLOOR2_Y + 13, 93, 114, FLOOR2_Y + 14, 97, P.gilt, 'forged_metal');

  // Interior Staircase 1 -> 2 (West-North flight, rises northward from z = 87 to z = 34)
  g.clearBox(33, FLOOR2_Y - 5, 33, 53, FLOOR2_Y + 2, 90);
  for (let i = 0; i < 27; i += 1) {
    const sy = grade + 1 + i * 2;
    const sz = 87 - i * 2;
    g.box(35, Math.max(grade + 1, sy - 3), sz - 1, 51, Math.min(FLOOR2_Y, sy + 1), sz, P.oakPlank);
    g.box(34, Math.max(grade + 1, sy - 4), sz - 1, 35, Math.min(FLOOR2_Y + 10, sy + 10), sz, P.oakDark);
    g.box(51, Math.max(grade + 1, sy - 4), sz - 1, 52, Math.min(FLOOR2_Y + 10, sy + 10), sz, P.oakDark);
  }
  g.box(52, FLOOR2_Y + 1, 33, 53, FLOOR2_Y + 12, 90, P.oakDark);
  g.box(33, FLOOR2_Y + 1, 90, 53, FLOOR2_Y + 12, 91, P.oakDark);

  // Interior Staircase 2 -> 3 (East-North flight, rises northward from z = 85 to z = 36)
  g.clearBox(153, FLOOR3_Y - 5, 35, 173, FLOOR3_Y + 2, 88);
  for (let i = 0; i < 25; i += 1) {
    const sy = FLOOR2_Y + 1 + i * 2;
    const sz = 85 - i * 2;
    g.box(155, Math.max(FLOOR2_Y + 1, sy - 3), sz - 1, 171, Math.min(FLOOR3_Y, sy + 1), sz, P.oakPlank);
    g.box(154, Math.max(FLOOR2_Y + 1, sy - 4), sz - 1, 155, Math.min(FLOOR3_Y + 10, sy + 10), sz, P.oakDark);
    g.box(171, Math.max(FLOOR2_Y + 1, sy - 4), sz - 1, 172, Math.min(FLOOR3_Y + 10, sy + 10), sz, P.oakDark);
  }
  g.box(153, FLOOR3_Y + 1, 35, 154, FLOOR3_Y + 12, 88, P.oakDark);
  g.box(153, FLOOR3_Y + 1, 88, 173, FLOOR3_Y + 12, 89, P.oakDark);

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF & RECESSED LANCET WINDOWS
  // =========================================================================
  const front = wallFrame(g, 'front', d);
  const rear = wallFrame(g, 'rear', c);
  const left = wallFrame(g, 'left', a);
  const right = wallFrame(g, 'right', b);

  // --- FRONT FACADE (+Z, d = 162) ---
  stampFacadeMoldings(front, a, b, P);
  for (const px of [a + 4, 53, 80, 144, 171, b - 4]) {
    g.box(px - 5, 0, d - 3, px + 5, grade, d + 5, P.plinthA);
    steppedPier(front, { center: px, base: grade, spring: 56, half: 4, stone: P.quoinLight, trim: P.cornice });
    steppedPier(front, { center: px, base: 60, spring: 106, half: 3, stone: P.pilaster, trim: P.cornice });
    steppedPier(front, { center: px, base: 110, spring: 148, half: 3, stone: P.pilaster, trim: P.cornice });
  }

  for (const wx of [36, 66, 158, 188]) {
    carveLancetWindow(g, 'front', d, front, P, {
      center: wx,
      y0: 18,
      height: 30,
      halfW: 7,
      transoms: [29, 39],
      hasArch: true,
    }, glassSpecs);
  }

  // Front 2-story recessed map-hall lancet bays
  for (const wx of [36, 66, 158, 188]) {
    front(wx - 9, 64, 0, wx - 8, 142, 2, P.pilaster);
    front(wx + 8, 64, 0, wx + 9, 142, 2, P.pilaster);
    carveLancetWindow(g, 'front', d, front, P, {
      center: wx,
      y0: 66,
      height: 34,
      halfW: 7,
      transoms: [78, 90],
      hasArch: false,
    }, glassSpecs);
    front(wx - 7, 102, -1, wx + 7, 111, 1, P.quoinDark);
    front(wx - 5, 104, 1, wx + 5, 109, 2, P.bronze, 'forged_metal');
    carveLancetWindow(g, 'front', d, front, P, {
      center: wx,
      y0: 114,
      height: 28,
      halfW: 7,
      transoms: [125],
      hasArch: true,
    }, glassSpecs);
  }

  // Front central 3rd-floor grand council lancet triptych
  carveLancetWindow(g, 'front', d, front, P, {
    center: midX,
    y0: 114,
    height: 30,
    halfW: 11,
    transoms: [124, 134],
    hasArch: true,
  }, glassSpecs);
  for (const sx of [92, 132]) {
    carveLancetWindow(g, 'front', d, front, P, {
      center: sx,
      y0: 116,
      height: 24,
      halfW: 5,
      transoms: [126],
      hasArch: true,
    }, glassSpecs);
  }
  for (const sx of [90, 134]) {
    carveLancetWindow(g, 'front', d, front, P, {
      center: sx,
      y0: 68,
      height: 28,
      halfW: 6,
      transoms: [79],
      hasArch: true,
    }, glassSpecs);
  }
  // Clear Floor 2 balcony doorway (x = 102..122, y = 61..98)
  g.clearBox(102, FLOOR2_Y + 1, d - 6, 122, 98, d + 2);
  archRing(front, {
    center: midX,
    spring: 90,
    radius: 10,
    thickness: 3,
    depth: 5,
    stone: P.pilaster,
    joint: P.quoinDark,
    key: P.cornice,
  });

  // Main South Portal (clear >= 2.8m wide x 3.6m high -> 40x50 voxels = 3.00m x 3.75m)
  g.clearBox(92, grade + 1, d - 7, 131, 56, d + 3);
  archRing(front, {
    center: midX,
    spring: 38,
    radius: 20,
    thickness: 4,
    depth: 6,
    stone: P.pilaster,
    joint: P.quoinDark,
    key: P.cornice,
  });
  // Swung-open oak double door leaves inside the jambs
  g.box(89, grade + 1, d - 16, 91, 50, d - 6, P.oakDark);
  g.box(132, grade + 1, d - 16, 134, 50, d - 6, P.oakDark);
  for (const hy of [16, 30, 44]) {
    g.box(88, hy, d - 15, 91, hy + 1, d - 7, P.iron, 'forged_metal');
    g.box(132, hy, d - 15, 135, hy + 1, d - 7, P.iron, 'forged_metal');
  }

  // --- PROJECTING MONUMENTAL STONE ENTRANCE PORTICO & BRONZE TROPHY-HORN PEDIMENT ---
  const porticoZ = 178;
  const porticoFace = wallFrame(g, 'front', porticoZ);
  for (const px of [80, 96, 128, 144]) {
    g.box(px - 4, 0, porticoZ - 4, px + 4, grade, porticoZ + 4, P.plinthA);
    steppedPier(porticoFace, { center: px, base: grade, spring: 38, half: 4, stone: P.quoinLight, trim: P.cornice });
    g.box(px - 3, 40, d, px + 3, 58, porticoZ + 2, P.wallB);
  }
  archRing(porticoFace, {
    center: midX,
    spring: 36,
    radius: 14,
    thickness: 4,
    depth: 6,
    stone: P.pilaster,
    joint: P.quoinDark,
    key: P.gilt,
  });
  for (const sx of [88, 136]) {
    archRing(porticoFace, {
      center: sx,
      spring: 34,
      radius: 6,
      thickness: 3,
      depth: 5,
      stone: P.pilaster,
      joint: P.quoinDark,
      key: P.cornice,
    });
  }
  g.box(74, 55, d, 150, 60, porticoZ + 4, P.wallB);
  g.box(72, 59, d, 152, 61, porticoZ + 6, P.cornice);
  for (let x = 75; x <= 149; x += 6) {
    g.box(x, 62, porticoZ + 2, x + 2, 71, porticoZ + 4, P.pilaster);
  }
  g.box(74, 72, porticoZ + 1, 150, 74, porticoZ + 5, P.cornice);
  for (const bx of [75, 147]) {
    g.box(bx, 62, d, bx + 2, 73, porticoZ + 4, P.pilaster);
  }

  // Cantilevered Bronze Trophy-Horn Pediment above main portal (y = 60..88, z = 180..186)
  for (let i = 0; i <= 18; i += 1) {
    const hw = 24 - Math.floor(i * 1.25);
    if (hw < 2) break;
    g.box(midX - hw, 61 + i, porticoZ + 3, midX + hw, 61 + i, porticoZ + 5, i % 3 === 0 ? P.quoinDark : P.wallShadow);
    g.box(midX - hw - 2, 61 + i, porticoZ + 4, midX - hw, 62 + i, porticoZ + 7, P.cornice);
    g.box(midX + hw, 61 + i, porticoZ + 4, midX + hw + 2, 62 + i, porticoZ + 7, P.cornice);
  }
  g.box(midX - 2, 79, porticoZ + 4, midX + 2, 85, porticoZ + 7, P.iron, 'forged_metal');
  g.box(midX - 1, 86, porticoZ + 5, midX + 1, 89, porticoZ + 6, P.gilt, 'forged_metal');
  g.box(midX - 6, 64, porticoZ + 5, midX + 6, 74, porticoZ + 6, P.crimson);
  g.box(midX - 4, 66, porticoZ + 6, midX + 4, 72, porticoZ + 7, P.gilt, 'forged_metal');
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [midX + s * 4, 68, porticoZ + 6],
        [midX + s * 11, 65, porticoZ + 7],
        [midX + s * 19, 69, porticoZ + 8],
        [midX + s * 25, 76, porticoZ + 8],
        [midX + s * 22, 83, porticoZ + 7],
      ],
      P.bronzeCraft,
      1.6,
      'forged_metal'
    );
    strand(
      g,
      [
        [midX + s * 22, 83, porticoZ + 7],
        [midX + s * 18, 86, porticoZ + 6],
      ],
      P.gilt,
      1.0,
      'forged_metal'
    );
  }
  stampHarborLantern(g, 96, 32, porticoZ + 5, P, 0, -1);
  stampHarborLantern(g, 128, 32, porticoZ + 5, P, 0, -1);

  // --- REAR FACADE (-Z, c = 22) & DEEP REAR SUPPLY COURTYARD ARCADE ---
  stampFacadeMoldings(rear, a, b, P);
  for (const px of [a + 4, 58, 92, 126, 160, 174, b - 4]) {
    g.box(px - 4, 0, c - 4, px + 4, grade, c + 3, P.plinthA);
    steppedPier(rear, { center: px, base: grade, spring: 56, half: 3, stone: P.quoinLight, trim: P.cornice });
    steppedPier(rear, { center: px, base: 60, spring: 106, half: 3, stone: P.pilaster, trim: P.cornice });
    steppedPier(rear, { center: px, base: 110, spring: 148, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  g.clearBox(76, grade + 1, c - 2, 102, 48, c + 7);
  archRing(rear, {
    center: 89,
    spring: 36,
    radius: 13,
    thickness: 3,
    depth: 5,
    stone: P.pilaster,
    joint: P.quoinDark,
    key: P.cornice,
  });
  for (const wx of [39, 143]) {
    carveLancetWindow(g, 'rear', c, rear, P, {
      center: wx,
      y0: 18,
      height: 28,
      halfW: 7,
      transoms: [30],
      hasArch: true,
    }, glassSpecs);
  }
  for (const wx of [39, 75, 109, 143]) {
    carveLancetWindow(g, 'rear', c, rear, P, {
      center: wx,
      y0: 66,
      height: 32,
      halfW: 7,
      transoms: [78, 90],
      hasArch: true,
    }, glassSpecs);
    carveLancetWindow(g, 'rear', c, rear, P, {
      center: wx,
      y0: 115,
      height: 27,
      halfW: 7,
      transoms: [126],
      hasArch: true,
    }, glassSpecs);
  }
  carveLancetWindow(g, 'rear', c, rear, P, {
    center: 109,
    y0: 18,
    height: 28,
    halfW: 6,
    transoms: [30],
    hasArch: true,
  }, glassSpecs);

  // Deep Rear Supply Courtyard Arcade (z = 10..22, x = 24..166)
  const arcadeZ = 10;
  const arcadeFace = wallFrame(g, 'rear', arcadeZ);
  const arcadePiers = [28, 62, 96, 130, 164];
  for (const px of arcadePiers) {
    g.box(px - 4, 0, arcadeZ - 3, px + 4, grade, arcadeZ + 4, P.plinthA);
    steppedPier(arcadeFace, { center: px, base: grade, spring: 36, half: 3, stone: P.quoinLight, trim: P.cornice });
    g.box(px - 2, 38, arcadeZ, px + 2, 55, c, P.wallB);
  }
  for (let i = 0; i < arcadePiers.length - 1; i += 1) {
    const cx = Math.floor((arcadePiers[i] + arcadePiers[i + 1]) * 0.5);
    archRing(arcadeFace, {
      center: cx,
      spring: 34,
      radius: 13,
      thickness: 3,
      depth: 5,
      stone: P.pilaster,
      joint: P.quoinDark,
      key: P.cornice,
    });
  }
  g.box(24, 52, arcadeZ - 2, 168, 57, c, P.wallB);
  g.box(23, 58, arcadeZ - 3, 169, 59, c, P.cornice);
  for (let x = 26; x <= 166; x += 6) {
    g.box(x, 60, arcadeZ - 1, x + 1, 69, arcadeZ + 1, P.oakDark);
  }
  g.box(24, 70, arcadeZ - 2, 168, 71, arcadeZ + 1, P.oakPlank);
  stampHarborLantern(g, 96, 30, arcadeZ - 4, P, 0, 1);

  // --- LEFT FACADE (-X, a = 16) ---
  stampFacadeMoldings(left, c, d, P);
  for (const pz of [c + 4, 56, 78, 104, 130, d - 4]) {
    g.box(a - 4, 0, pz - 4, a + 3, grade, pz + 4, P.plinthA);
    steppedPier(left, { center: pz, base: grade, spring: 56, half: 3, stone: P.quoinLight, trim: P.cornice });
    steppedPier(left, { center: pz, base: 60, spring: 106, half: 3, stone: P.pilaster, trim: P.cornice });
    steppedPier(left, { center: pz, base: 110, spring: 148, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  for (const wz of [41, 67, 117, 144]) {
    carveLancetWindow(g, 'left', a, left, P, {
      center: wz,
      y0: 18,
      height: 29,
      halfW: 6,
      transoms: [30],
      hasArch: true,
    }, glassSpecs);
    carveLancetWindow(g, 'left', a, left, P, {
      center: wz,
      y0: 66,
      height: 33,
      halfW: 6,
      transoms: [78, 90],
      hasArch: false,
    }, glassSpecs);
    left(wz - 6, 101, -1, wz + 6, 110, 2, P.quoinDark);
    carveLancetWindow(g, 'left', a, left, P, {
      center: wz,
      y0: 115,
      height: 27,
      halfW: 6,
      transoms: [126],
      hasArch: true,
    }, glassSpecs);
  }

  // --- RIGHT FACADE (+X, b = 207) ---
  stampFacadeMoldings(right, c, d, P);
  for (const pz of [c + 4, 58, 88, 118, 144, d - 4]) {
    g.box(b - 3, 0, pz - 4, b + 4, grade, pz + 4, P.plinthA);
    steppedPier(right, { center: pz, base: grade, spring: 56, half: 3, stone: P.quoinLight, trim: P.cornice });
    steppedPier(right, { center: pz, base: 60, spring: 106, half: 3, stone: P.pilaster, trim: P.cornice });
    steppedPier(right, { center: pz, base: 110, spring: 148, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  for (const wz of [73, 103, 131, 151]) {
    const hw = wz === 151 ? 5 : 7;
    carveLancetWindow(g, 'right', b, right, P, {
      center: wz,
      y0: 18,
      height: 29,
      halfW: hw,
      transoms: [30],
      hasArch: true,
    }, glassSpecs);
    carveLancetWindow(g, 'right', b, right, P, {
      center: wz,
      y0: 66,
      height: 33,
      halfW: hw,
      transoms: [78, 90],
      hasArch: false,
    }, glassSpecs);
    right(wz - hw, 101, -1, wz + hw, 110, 2, P.quoinDark);
    carveLancetWindow(g, 'right', b, right, P, {
      center: wz,
      y0: 115,
      height: 27,
      halfW: hw,
      transoms: [126],
      hasArch: true,
    }, glassSpecs);
  }
  for (const [wy, wh] of [
    [20, 26],
    [68, 30],
    [116, 26],
  ]) {
    carveLancetWindow(g, 'right', b, right, P, {
      center: 40,
      y0: wy,
      height: wh,
      halfW: 5,
      transoms: [wy + 12],
      hasArch: true,
    }, glassSpecs);
    carveLancetWindow(g, 'rear', c, rear, P, {
      center: 190,
      y0: wy,
      height: wh,
      halfW: 5,
      transoms: [wy + 12],
      hasArch: true,
    }, glassSpecs);
  }

  stampRusticatedBay(front, a + 8, 26, 15, 52, P);
  stampRusticatedBay(front, 198, b - 8, 15, 52, P);
  stampRusticatedBay(rear, 165, 182, 15, 52, P);
  stampRusticatedBay(rear, 165, 182, 63, 102, P);
  stampRusticatedBay(rear, 165, 182, 113, 144, P);

  // =========================================================================
  // 4. TWIN-GABLE SLATE-BLUE ROOF, STEPPED GABLES & SHIP-OAK TRUSSES
  // =========================================================================
  const westRidgeX = 64;
  const eastRidgeX = 160;
  const roofMaxY = 188;
  const roofRise = roofMaxY - plate; // 36 voxels

  // Build both parallel pitched slate-blue roofs with clean coursed bands for high greedy compression
  for (let x = a - 6; x <= b + 6; x += 1) {
    const isWest = x <= midX;
    const rx = isWest ? westRidgeX : eastRidgeX;
    const span = isWest
      ? (x <= westRidgeX ? westRidgeX - (a - 6) : midX - westRidgeX)
      : (x <= eastRidgeX ? eastRidgeX - midX : b + 6 - eastRidgeX);
    const dist = Math.abs(x - rx) / Math.max(1, span);
    const yTop = plate + Math.round(roofRise * (1 - dist));
    const courseColor = Math.floor(Math.abs(x - rx) / 10) % 2 === 0 ? P.roofSlate : P.roofSub;
    // Solid roof soffit underside + coursed slate upper deck
    g.box(x, yTop - 2, c - 6, x, yTop - 1, d + 6, P.roofDark);
    g.box(x, yTop, c - 6, x, yTop, d + 6, courseColor);
    // Standing slate seam ribs spaced every 32 voxels along Z
    for (let z = c - 4; z <= d + 4; z += 32) {
      g.box(x, yTop + 1, z, x, yTop + 1, z + 1, P.roofLight);
    }
  }

  // Central verdigris bronze-lined valley gutter between the two gables
  g.box(midX - 2, plate - 1, c - 6, midX + 2, plate + 1, d + 6, P.verdigris, 'forged_metal');

  // Forged bronze roof ridge crests along both twin ridges
  for (const rx of [westRidgeX, eastRidgeX]) {
    g.box(rx - 1, roofMaxY + 1, c - 4, rx + 1, roofMaxY + 3, d + 4, P.bronze, 'forged_metal');
    for (let z = c; z <= d; z += 16) {
      g.box(rx, roofMaxY + 4, z, rx, roofMaxY + 6, z + 1, P.gilt, 'forged_metal');
    }
  }

  // Warm ship-oak interior king-post trusses inside Floor 3 council loft
  for (let z = c + 18; z <= d - 18; z += 26) {
    for (const [x0, rx, x1] of [
      [a + 6, westRidgeX, midX - 2],
      [midX + 2, eastRidgeX, b - 6],
    ]) {
      g.box(x0, plate - 2, z, x1, plate, z + 2, P.oakDark);
      g.box(rx - 1, plate, z, rx + 1, roofMaxY - 3, z + 2, P.oakDark);
      g.box(rx - 18, plate + 16, z, rx + 18, plate + 18, z + 2, P.oakPlank);
      strand(g, [[rx - 1, plate + 2, z + 1], [rx - 16, plate + 16, z + 1]], P.oakPlank, 1);
      strand(g, [[rx + 1, plate + 2, z + 1], [rx + 16, plate + 16, z + 1]], P.oakPlank, 1);
    }
  }

  // Twin Stepped Harbor Gables on Front (z = d-4..d+1) and Rear (z = c-1..c+4)
  for (const [gz0, gz1, gFace, gPlane] of [
    [d - 4, d + 1, 'front', d],
    [c - 1, c + 4, 'rear', c],
  ]) {
    const gStamp = wallFrame(g, gFace, gPlane);
    for (const [x0, rx, x1] of [
      [a, westRidgeX, midX],
      [midX, eastRidgeX, b],
    ]) {
      for (let x = x0; x <= x1; x += 1) {
        const halfSpan = Math.max(1, (x1 - x0) * 0.5);
        const dist = Math.abs(x - rx) / halfSpan;
        const stepLevel = Math.floor((1 - dist) * 5);
        const stepTop = plate + 6 + stepLevel * 7;
        g.box(x, plate, gz0, x, Math.min(194, stepTop), gz1, P.wallExt);
        g.box(x, Math.min(195, stepTop + 1), gz0 - 1, x, Math.min(196, stepTop + 2), gz1 + 1, P.cornice);
      }
      g.box(rx - 2, 195, gz0, rx + 2, 199, gz1, P.iron, 'forged_metal');
      g.box(rx - 1, 200, gz0 + 1, rx + 1, 203, gz1 - 1, P.gilt, 'forged_metal');

      if (!(gFace === 'rear' && rx === eastRidgeX)) {
        carveLancetWindow(g, gFace, gPlane, gStamp, P, {
          center: rx,
          y0: plate + 5,
          height: 22,
          halfW: 6,
          transoms: [plate + 15],
          hasArch: true,
        }, glassSpecs);
      }
    }
  }

  // =========================================================================
  // 5. TRUE HOLLOW CHIMNEY FLUE (Ground Hearth -> Roof Ridge Crown at y = 200)
  // =========================================================================
  g.box(10, 0, 82, 22, 58, 100, P.quoinDark);
  g.box(9, 58, 81, 23, 60, 101, P.cornice);
  g.box(11, 61, 83, 22, 108, 99, P.quoinLight);
  g.box(10, 108, 82, 23, 110, 100, P.cornice);
  g.box(12, 111, 84, 22, 152, 98, P.wallB);
  // Chimney stone relief bands on west face
  for (const cy of [24, 42, 76, 94, 126, 140]) {
    g.box(9, cy, 83, 11, cy + 2, 99, P.pilaster);
  }
  g.box(13, 153, 85, 24, 198, 97, P.quoinLight);
  g.box(12, 198, 84, 25, 200, 98, P.cornice);

  // Interior ground-floor grand stone hearth surround (x = 22..32, z = 82..100)
  g.box(22, grade + 1, 82, 32, 34, 100, P.quoinDark);
  g.box(22, 35, 80, 34, 38, 102, P.cornice);
  g.clearBox(17, grade + 1, 86, 33, 28, 96);
  g.box(16, grade + 1, 86, 17, 24, 96, P.iron, 'forged_metal');
  g.box(21, grade + 2, 87, 25, grade + 3, 95, P.iron, 'forged_metal');
  g.box(20, grade + 1, 88, 24, grade + 2, 94, P.hearthEmber, 'emissive_lamp');

  // TRUE HOLLOW VERTICAL CHIMNEY FLUE cleared cleanly from hearth throat (y = 16) to crown (y = 201)
  g.clearBox(16, 16, 88, 21, 201, 94);
  for (const cx of [14, 22]) {
    for (const cz of [86, 95]) {
      g.box(cx, 201, cz, cx + 1, 203, cz + 1, P.quoinDark);
    }
  }
  g.box(13, 204, 85, 24, 205, 97, P.iron, 'forged_metal');

  // =========================================================================
  // 6. ASYMMETRIC NORTH-EAST STEPPED WATCH-BELFRY TOWER (x = 172..207, z = 22..58)
  // =========================================================================
  const tx0 = 172;
  const tx1 = b; // 207
  const tz0 = c; // 22
  const tz1 = 58;
  const tcx = Math.floor((tx0 + tx1) * 0.5); // 189
  const tcz = Math.floor((tz0 + tz1) * 0.5); // 40

  g.box(tx0, FLOOR3_Y + 1, tz0, tx0 + 3, plate, tz1, P.wallB);
  g.box(tx0, FLOOR3_Y + 1, tz1 - 3, tx1, plate, tz1, P.wallB);
  g.clearBox(176, FLOOR3_Y + 1, tz1 - 4, 190, 142, tz1 + 2);

  g.box(tx0, plate, tz0, tx1, 177, tz1, P.wallExt);
  g.clearBox(tx0 + 5, plate + 1, tz0 + 5, tx1 - 5, 176, tz1 - 5);
  g.box(tx0 + 4, plate, tz0 + 4, tx1 - 4, plate + 2, tz1 - 4, P.oakPlank);
  for (const bx of [tx0 - 1, tx1 - 3]) {
    for (const bz of [tz0 - 1, tz1 - 3]) {
      g.box(bx, plate, bz, bx + 4, 176, bz + 4, P.quoinLight);
    }
  }
  g.clearBox(tcx - 7, 156, tz0 - 2, tcx + 7, 172, tz1 + 2);
  g.clearBox(tx0 - 2, 156, tcz - 7, tx1 + 2, 172, tcz + 7);
  // Hanging bronze guild bell inside open belfry
  g.box(tx0 + 4, 173, tcz - 1, tx1 - 4, 174, tcz + 1, P.oakDark);
  g.box(tcx - 1, 169, tcz - 1, tcx + 1, 173, tcz + 1, P.iron, 'forged_metal');
  g.box(tcx - 4, 162, tcz - 4, tcx + 4, 168, tcz + 4, P.bronze, 'forged_metal');
  g.box(tcx - 5, 160, tcz - 5, tcx + 5, 162, tcz + 5, P.gilt, 'forged_metal');
  g.clearBox(tcx - 3, 160, tcz - 3, tcx + 3, 165, tcz + 3);
  g.box(tcx, 159, tcz, tcx, 164, tcz, P.iron, 'forged_metal');

  // Corbeled belfry parapet & crenellations
  g.box(tx0 - 2, 176, tz0 - 2, tx1 + 2, 178, tz1 + 2, P.cornice);
  for (let x = tx0 - 2; x <= tx1 + 2; x += 6) {
    g.box(x, 179, tz0 - 2, Math.min(tx1 + 2, x + 2), 182, tz0, P.pilaster);
    g.box(x, 179, tz1, Math.min(tx1 + 2, x + 2), 182, tz1 + 2, P.pilaster);
  }
  for (let z = tz0 - 2; z <= tz1 + 2; z += 6) {
    g.box(tx0 - 2, 179, z, tx0, 182, Math.min(tz1 + 2, z + 2), P.pilaster);
    g.box(tx1, 179, z, tx1 + 2, 182, Math.min(tz1 + 2, z + 2), P.pilaster);
  }
  // Steep pyramidal slate-blue spirelet (y = 180..203)
  for (let i = 0; i <= 23; i += 1) {
    const inset = Math.floor(i * 0.72);
    const sx0 = tx0 + inset;
    const sx1 = tx1 - inset;
    const sz0 = tz0 + inset;
    const sz1 = tz1 - inset;
    if (sx0 > sx1 || sz0 > sz1) break;
    g.box(sx0, 180 + i, sz0, sx1, 180 + i, sz1, P.spireTile);
    g.set(sx0, 180 + i, sz0, P.bronze, 'forged_metal');
    g.set(sx1, 180 + i, sz0, P.bronze, 'forged_metal');
    g.set(sx0, 180 + i, sz1, P.bronze, 'forged_metal');
    g.set(sx1, 180 + i, sz1, P.bronze, 'forged_metal');
  }
  g.box(tcx, 203, tcz, tcx, 210, tcz, P.iron, 'forged_metal');
  g.box(tcx - 5, 207, tcz, tcx + 5, 207, tcz, P.gilt, 'forged_metal');
  g.box(tcx, 207, tcz - 4, tcx, 207, tcz + 4, P.gilt, 'forged_metal');

  // =========================================================================
  // 7. FORGED BANNER BRACKETS & DYNAMIC CLOTH / GLASS SURFACES
  // =========================================================================
  for (const bx of [80, 144]) {
    porticoFace(bx - 5, 51, 3, bx + 5, 52, 7, P.iron, 'forged_metal');
    clothSpecs.push({
      pos: [bx + 0.5, 36, porticoZ + 7.5],
      size: [0.84, 2.25],
      tint: 0x8c2521,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  for (const bx of [53, 171]) {
    front(bx - 5, 98, 2, bx + 5, 99, 7, P.bronze, 'forged_metal');
    clothSpecs.push({
      pos: [bx + 0.5, 82, d + 7.5],
      size: [0.78, 2.35],
      tint: 0xb8862d,
      pin: 'top',
      amplitude: 0.065,
    });
  }
  right(tcz - 4, 150, 2, tcz + 4, 151, 7, P.iron, 'forged_metal');
  clothSpecs.push({
    pos: [b + 7.5, 136, tcz + 0.5],
    size: [0.68, 2.0],
    rotation: [0, Math.PI * 0.5, 0],
    tint: 0x8c2521,
    pin: 'top',
    amplitude: 0.07,
  });
  rear(tcx - 4, 150, 2, tcx + 4, 151, 7, P.iron, 'forged_metal');
  clothSpecs.push({
    pos: [tcx + 0.5, 136, c - 7.5],
    size: [0.68, 2.0],
    tint: 0xb8862d,
    pin: 'top',
    amplitude: 0.07,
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
        phase: +(idx * 0.83).toFixed(3),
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":7.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":6.75},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":7.65},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.6222,"y":0,"z":-0.285},"yaw":3.1416},"contactLocal":{"position":{"x":-1.6222,"y":0,"z":-1.035},"yaw":3.1416},"exitLocal":{"position":{"x":-1.6222,"y":0,"z":-0.285},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.6222,"y":0,"z":1.371},"yaw":3.1416},"contactLocal":{"position":{"x":1.6222,"y":0,"z":0.621},"yaw":3.1416},"exitLocal":{"position":{"x":1.6222,"y":0,"z":1.371},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":1.1588,"y":0.85,"z":-0.335},"yaw":3.1416},"contactLocal":{"position":{"x":1.1588,"y":0.85,"z":-1.035},"yaw":3.1416},"exitLocal":{"position":{"x":1.1588,"y":0.85,"z":-0.335},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,6.75]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.6222,0,-1.035],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.6222,0,0.621]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[1.1588,0.85,-1.035]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16.25,16.625,14.6],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.2878,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.8181,"z":0,"hx":3.0529,"hz":5.244,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":3.0929,"z":0,"hx":2.7781,"hz":5.244,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.2916,0,0],[1.7039,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.8181,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[3.0929,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-3.2878,"z":0,"hx":2.5833,"hz":5.244,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.6233,"z":0,"hx":3.2478,"hz":5.244,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.9961,0,0],[0.9994,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-3.2878,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.6233,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
