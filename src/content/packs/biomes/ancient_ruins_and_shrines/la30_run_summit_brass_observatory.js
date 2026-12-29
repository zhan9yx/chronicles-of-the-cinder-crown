/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/la30_run_summit_brass_observatory.js
 * LA30 Seat 7 / 10: c10_run_summit_brass_observatory
 * Summit Tarnished-Brass Observatory Ruin (峰顶黄铜星象台遗迹 / 黄铜观星台)
 *
 * Voxel V3 Mastercraft standalone module (1/16m = 0.0625m):
 * - Deep hollow weathered highland granite slope plinth (-1.0m below grade, zero-drift
 *   LOD0/LOD1 Y-alignment) supporting an octagonal star-slate compass apron with radial
 *   tarnished-brass lines and a broad South ceremonial approach stair
 * - Octagonal white-granite observatory drum with vaulted North-South and East-West
 *   walkthrough passages, engaged Doric pilasters, recessed diagonal zodiac niches with
 *   brass plaques, frosted lancet glass slits, and an East exterior stone staircase
 * - Astronomer's warming hearth inside the West wall buttress with a continuous
 *   unobstructed vertical hollow through-flue rising cleanly out its stone chimney crown
 * - Upper star-deck with zodiac degree parapet, everlasting astral braziers, tattered
 *   observatory banners, a dry-masonry star-reflection stone mirror basin (zero baked
 *   water voxels), and partially collapsed verdigris-copper observatory dome ribs
 * - Colossal tarnished-brass and verdigris-bronze 3-ring armillary sphere and polar
 *   sighting telescope mounted on a stepped equatorial pedestal
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_run_summit_brass_observatory';

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.0m solid subterranean highland granite plinth
const ORIGIN_Y = -(GRADE * VS); // -1.0m

const GX = 176;
const GY = 188;
const GZ = 176;

const CX = 88;
const CZ = 84;
const HALF_X = GX * 0.5;
const HALF_Z = GZ * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const PLAN_A = 32;
const PLAN_B = 144;
const PLAN_C = 28;
const PLAN_D = 140;
const DECK_Y = 74; // upper observatory star-deck (+3.625m)
const PLATE_Y = 82;

// West astronomer's warming hearth & continuous vertical hollow flue
const CHIM_X0 = 26;
const CHIM_X1 = 38;
const CHIM_Z0 = 78;
const CHIM_Z1 = 90;
const FLUE_X0 = 30;
const FLUE_X1 = 34;
const FLUE_Z0 = 82;
const FLUE_Z1 = 86;
const CHIM_TOP_Y = 114;

// Upper deck dry-masonry star-reflection stone mirror basin (zero baked water voxels)
const BASIN_X0 = 70;
const BASIN_X1 = 106;
const BASIN_Z0 = 96;
const BASIN_Z1 = 116;
const BASIN_FLOOR_Y = DECK_Y + 1; // 75 -> +3.6875m
const BASIN_RIM_Y = DECK_Y + 6; // 80 -> +4.0m
const BASIN_WATER_Y = DECK_Y + 4; // 78 -> +3.875m

// Colossal Armillary Sphere center on North-Center of upper deck
const ARM_X = CX;
const ARM_Z = 66;
const ARM_Y = 132;
const ARM_R = 30;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  name: '峰顶黄铜星象台遗迹',
  nameEn: 'Summit Tarnished-Brass Observatory Ruin',
  buildingRole: 'summit_brass_observatory',
  massingTopology: 'octagonal_observatory_ruin',
  defaultConditionGrade: 'ancient_weathered_ruin',
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  span: Object.freeze([GX, GY, GZ]),
  minY: ORIGIN_Y,
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.625,
  waterBasin: Object.freeze({
    id: 'star_reflection_mirror_basin',
    kind: 'astronomical_reflection_pool',
    dryMasonryBakedWaterVoxels: 0,
    floorY: toY(BASIN_FLOOR_Y),
    rimY: toY(BASIN_RIM_Y),
    waterLevelY: toY(BASIN_WATER_Y),
    bounds: Object.freeze({
      minX: toX(BASIN_X0 + 2),
      maxX: toX(BASIN_X1 - 2),
      minZ: toZ(BASIN_Z0 + 2),
      maxZ: toZ(BASIN_Z1 - 2),
    }),
  }),
  tags: Object.freeze(['ancient_ruins', 'observatory', 'brass_astrolabe', 'highland_peak']),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    +((DECK_Y - (GRADE + 4)) * VS).toFixed(4),
    +((156 - DECK_Y) * VS).toFixed(4),
  ]),
  entrances: Object.freeze([
    Object.freeze({ id: 'south_vaulted_arch', face: 'south', center: Object.freeze([toX(CX), toY(GRADE + 4), toZ(PLAN_D)]), clearWidthM: 2.0, clearHeightM: 2.625 }),
    Object.freeze({ id: 'north_vaulted_arch', face: 'north', center: Object.freeze([toX(CX), toY(GRADE + 4), toZ(PLAN_C)]), clearWidthM: 2.0, clearHeightM: 2.625 }),
    Object.freeze({ id: 'east_vaulted_arch', face: 'east', center: Object.freeze([toX(PLAN_B), toY(GRADE + 4), toZ(CZ)]), clearWidthM: 1.75, clearHeightM: 2.375 }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'lower_astronomer_vault',
      name: '星象观测石室',
      kind: 'observatory_lower_vault',
      floor: 0,
      floorY: toY(GRADE + 4),
      ceilingY: toY(DECK_Y - 2),
    }),
    Object.freeze({
      id: 'upper_armillary_star_deck',
      name: '峰顶浑天观星台',
      kind: 'open_air_observatory_deck',
      floor: 1,
      floorY: toY(DECK_Y),
      ceilingY: toY(156),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_exterior_stone_stair',
      fromFloor: 0,
      toFloor: 1,
      treads: 18,
      start: Object.freeze({ x: toX(144), y: toY(GRADE + 4), z: toZ(114) }),
      end: Object.freeze({ x: toX(144), y: toY(DECK_Y), z: toZ(54) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'lower_star_chart_table', floor: 0, x: toX(CX), y: toY(GRADE + 4), z: toZ(CZ), tag: 'stone_star_chart_table' }),
    Object.freeze({ id: 'upper_armillary_pedestal', floor: 1, x: toX(ARM_X), y: toY(DECK_Y), z: toZ(ARM_Z), tag: 'colossal_brass_armillary' }),
    Object.freeze({ id: 'upper_reflection_basin', floor: 1, x: toX(CX), y: toY(DECK_Y), z: toZ(106), tag: 'star_reflection_mirror_basin' }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_astronomer_warming_hearth',
        kind: 'ruin_stone_hearth',
        floor: 0,
        continuousFlue: true,
        position: Object.freeze([toX(36), toY(GRADE + 6), toZ(CZ)]),
        flueBounds: Object.freeze({
          minX: toX(FLUE_X0),
          maxX: toX(FLUE_X1 + 1),
          minZ: toZ(FLUE_Z0),
          maxZ: toZ(FLUE_Z1 + 1),
          minY: toY(GRADE + 12),
          maxY: toY(CHIM_TOP_Y),
        }),
        flueTopY: toY(CHIM_TOP_Y),
      }),
    ]),
  }),
  waterBasins: Object.freeze([
    Object.freeze({
      id: 'star_reflection_mirror_basin',
      kind: 'astronomical_reflection_pool',
      floorY: toY(BASIN_FLOOR_Y),
      rimY: toY(BASIN_RIM_Y),
      waterLevelY: toY(BASIN_WATER_Y),
      bounds: Object.freeze({
        minX: toX(BASIN_X0 + 2),
        maxX: toX(BASIN_X1 - 2),
        minZ: toZ(BASIN_Z0 + 2),
        maxZ: toZ(BASIN_Z1 - 2),
      }),
    }),
  ]),
});

const PAL = Object.freeze({
  graniteDark: 0x6b7078,
  graniteBase: 0x7c8086,
  graniteMid: 0xa9a398,
  graniteWhite: 0xd6d1c6,
  graniteTrim: 0xe3dfd5,
  starSlate: 0x3f4c5c,
  starSlateLight: 0x526174,
  moss: 0x45693e,
  lichen: 0x9ba462,
  brass: 0xd6a23e,
  brassDark: 0x9e7427,
  verdigris: 0x4b8e7b,
  verdigrisDark: 0x366b5c,
  copper: 0xa85f3c,
  iron: 0x2a3038,
  starGlow: 0xffd26e,
  emberGlow: 0xff7024,
  bannerIndigo: 0x2f436b,
  bannerGold: 0xd8a845,
});

function blockTone(base, x, y, z, amp = 0.05, sx = 10, sy = 6, sz = 10) {
  const bx = Math.floor(x / sx);
  const by = Math.floor(y / sy);
  const bz = Math.floor(z / sz);
  const h = (((bx * 374761393) ^ (by * 668265263) ^ (bz * 2147483647)) >>> 0) % 5;
  const delta = (h - 2) * (amp * 0.5);
  return shadeColorHex(base, 1 + delta);
}

// Semantic material surface craft (1-voxel native sampling):
// stone_masonry: granite*, starSlate*; foliage_moss: moss, lichen; forged_metal: brass*, verdigris*, copper, iron
const SURF = Object.freeze({
  graniteDark: paint('ashlar', PAL.graniteDark),
  graniteBase: paint('ashlar', PAL.graniteBase),
  graniteMid: paint('ashlar', PAL.graniteMid),
  graniteWhite: paint('ashlar', PAL.graniteWhite),
  graniteTrim: paint('ashlar', PAL.graniteTrim),
  starSlate: paint('tile', PAL.starSlate),
  starSlateLight: paint('tile', PAL.starSlateLight),
  moss: paint('fur', PAL.moss),
  lichen: paint('fur', PAL.lichen),
  brass: paint('metal', PAL.brass),
  brassDark: paint('metal', PAL.brassDark),
  verdigris: paint('metal', PAL.verdigris),
  verdigrisDark: paint('metal', PAL.verdigrisDark),
  copper: paint('metal', PAL.copper),
  iron: paint('metal', PAL.iron),
});

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_MOSS = 'foliage';

function inferSurfMat(colOrFn) {
  if (colOrFn === SURF.graniteDark || colOrFn === SURF.graniteBase) return MAT_STONE;
  if (colOrFn === SURF.starSlate || colOrFn === SURF.starSlateLight) return MAT_TILE;
  if (colOrFn === SURF.moss) return MAT_MOSS;
  if (colOrFn === SURF.brass || colOrFn === SURF.brassDark || colOrFn === SURF.verdigris || colOrFn === SURF.verdigrisDark || colOrFn === SURF.copper) return 'brass';
  if (colOrFn === SURF.iron) return 'iron';
  return MAT_ASHLAR;
}

function setVox(g, x, y, z, col, mat = null) {
  if (x < 0 || x >= GX || y < 0 || y >= GY || z < 0 || z >= GZ) return;
  g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col, mat ?? inferSurfMat(col));
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colOrFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(GX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(GY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(GZ - 1, Math.max(z0, z1));
  const isFn = typeof colOrFn === 'function';
  const resolvedMat = mat ?? inferSurfMat(colOrFn);
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, isFn ? colOrFn(x, y, z) : colOrFn, resolvedMat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(GX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(GY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(GZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function octDist(x, z, cx = CX, cz = CZ) {
  const dx = Math.abs(x - cx);
  const dz = Math.abs(z - cz);
  return Math.max(dx, dz, (dx + dz) * 0.72);
}

function stoneFn(base, sx = 10, sy = 6, sz = 10) {
  return (x, y, z) => blockTone(base, x, y, z, 0.055, sx, sy, sz);
}

const sGraniteDark = SURF.graniteDark;
const sGraniteBase = SURF.graniteBase;
const sGraniteMid = SURF.graniteMid;
const sGraniteWhite = SURF.graniteWhite;
const sSlate = SURF.starSlate;
const sMoss = SURF.moss;

function slateDeckFn(x, z) {
  const tx = Math.floor(x / 10);
  const tz = Math.floor(z / 10);
  return (tx + tz) % 2 === 0 ? SURF.starSlate(x, 20, z) : SURF.starSlateLight(x, 20, z);
}

function buildSubterraneanPlinthAndLowerTerrace(g) {
  // Deep highland granite octagonal foundation (y = 0..GRADE+3) with clean rectangular hollow cavity
  for (let z = 12; z <= 156; z += 1) {
    for (let x = 16; x <= 160; x += 1) {
      const oct = octDist(x, z);
      if (oct > 72) continue;
      for (let y = 0; y <= GRADE + 3; y += 1) {
        if (y === GRADE + 3) {
          setVox(g, x, y, z, oct >= 69 ? SURF.graniteMid : slateDeckFn(x, z));
        } else if (y >= GRADE) {
          setVox(g, x, y, z, SURF.graniteBase);
        } else {
          setVox(g, x, y, z, y < 6 ? SURF.graniteDark : SURF.graniteBase);
        }
      }
    }
  }
  clearBox(g, 42, 3, 40, 134, GRADE - 2, 128);

  // Broad South Ceremonial Approach Terrace & Stepped Staircase (x = 58..118, z = 148..170)
  fillBox(g, 58, 0, 146, 118, GRADE + 3, 158, sGraniteBase);
  fillBox(g, 60, GRADE + 3, 146, 116, GRADE + 3, 156, (x, _y, z) => slateDeckFn(x, z));
  for (let s = 0; s < 3; s += 1) {
    fillBox(g, 62, 0, 159 + s * 4, 114, GRADE - s * 4, 162 + s * 4, sGraniteMid);
  }
  // Cheek-wall entrance piers with everlasting astral braziers
  for (const bx of [61, 115]) {
    fillBox(g, bx - 3, GRADE + 4, 152, bx + 3, GRADE + 16, 158, sGraniteWhite);
    fillBox(g, bx - 4, GRADE + 17, 151, bx + 4, GRADE + 19, 159, SURF.verdigris, MAT_METAL);
    fillBox(g, bx - 2, GRADE + 20, 153, bx + 2, GRADE + 23, 157, PAL.starGlow, MAT_LAMP);
  }

  // Radial tarnished-brass star-compass inlays on lower octagonal apron
  for (let i = 0; i < 8; i += 1) {
    const rad = (i * Math.PI) / 4;
    for (let r = 56; r <= 68; r += 1) {
      const ix = Math.round(CX + Math.cos(rad) * r);
      const iz = Math.round(CZ + Math.sin(rad) * r);
      setVox(g, ix, GRADE + 3, iz, SURF.brass, MAT_METAL);
    }
  }
}

function buildOctagonalDrumHearthAndStair(g, glassList) {
  const floorY = GRADE + 4; // 20
  // Octagonal white-granite observatory drum (rOuter = 54, rInner = 42, y = 20..DECK_Y)
  for (let y = floorY; y <= DECK_Y; y += 1) {
    const isBand = y <= floorY + 4 || (y >= 46 && y <= 49) || y >= DECK_Y - 3;
    const rOut = isBand ? 56 : 54;
    for (let z = CZ - rOut; z <= CZ + rOut; z += 1) {
      for (let x = CX - rOut; x <= CX + rOut; x += 1) {
        const oct = octDist(x, z);
        if (oct > rOut) continue;
        // Solid upper star-deck floor slab at y = DECK_Y - 2 .. DECK_Y
        if (y >= DECK_Y - 2) {
          setVox(g, x, y, z, y === DECK_Y ? (oct >= 52 ? SURF.graniteWhite : slateDeckFn(x, z)) : SURF.graniteMid);
          continue;
        }
        if (oct < 42) continue;
        setVox(g, x, y, z, isBand ? SURF.graniteMid : sGraniteWhite(x, y, z));
      }
    }
  }

  // 8 bold engaged Doric granite pilasters around octagonal drum + 4 recessed diagonal zodiac niches
  for (let k = 0; k < 8; k += 1) {
    const ang = ((k + 0.5) * Math.PI) / 4;
    const px = Math.round(CX + Math.cos(ang) * 56);
    const pz = Math.round(CZ + Math.sin(ang) * 56);
    fillBox(g, px - 3, floorY, pz - 3, px + 3, DECK_Y, pz + 3, sGraniteWhite);
    fillBox(g, px - 4, floorY, pz - 4, px + 4, floorY + 4, pz + 4, sGraniteMid);
    fillBox(g, px - 4, DECK_Y - 4, pz - 4, px + 4, DECK_Y, pz + 4, SURF.graniteTrim);
  }
  for (let k = 0; k < 4; k += 1) {
    const diag = Math.PI * 0.25 + k * (Math.PI * 0.5);
    const nx = Math.round(CX + Math.cos(diag) * 52);
    const nz = Math.round(CZ + Math.sin(diag) * 52);
    clearBox(g, nx - 4, floorY + 10, nz - 4, nx + 4, floorY + 38, nz + 4);
    const mx = Math.round(CX + Math.cos(diag) * 48);
    const mz = Math.round(CZ + Math.sin(diag) * 48);
    fillBox(g, mx - 2, floorY + 22, mz - 2, mx + 2, floorY + 30, mz + 2, SURF.brass, MAT_METAL);
    glassList.push({
      center: [toX(nx), toY(floorY + 24), toZ(nz)],
      size: [0.5, 1.5, 0.04],
      normal: [+Math.cos(diag).toFixed(4), 0, +Math.sin(diag).toFixed(4)],
      tint: 0xd0e4f5,
      opacity: 0.38,
    });
  }

  // Carve North-South & East vaulted Gothic-arched walkthrough passages
  const archTop = floorY + 42;
  for (let y = floorY; y <= archTop; y += 1) {
    const dy = Math.max(0, y - (archTop - 16));
    const halfNS = Math.max(0, Math.round(16 * Math.sqrt(Math.max(0, 1 - (dy / 16) * (dy / 16)))));
    if (halfNS > 0) {
      clearBox(g, CX - halfNS, y, 22, CX + halfNS, y, 146);
    }
    const halfE = Math.max(0, Math.round(13 * Math.sqrt(Math.max(0, 1 - (dy / 16) * (dy / 16)))));
    if (halfE > 0) {
      clearBox(g, CX + 20, y, CZ - halfE, 152, y, CZ + halfE);
    }
  }
  // ArchitecturalRelief cardinal drum portal arches & engaged stepped piers
  const matFrame = (face, plane) => {
    const wf = wallFrame(g, face, plane);
    return (u0, v0, d0, u1, v1, d1, c, k) => wf(u0, v0, d0, u1, v1, d1, c, k ?? inferSurfMat(c));
  };
  const southFrame = matFrame('front', CZ + 54);
  const northFrame = matFrame('rear', CZ - 54);
  const eastFrame = matFrame('right', CX + 54);
  const westFrame = matFrame('left', CX - 54);
  archRing(southFrame, { center: CX, spring: archTop - 16, radius: 16, thickness: 3, depth: 4, stone: SURF.graniteTrim, joint: SURF.graniteDark, key: SURF.brass });
  archRing(northFrame, { center: CX, spring: archTop - 16, radius: 16, thickness: 3, depth: 4, stone: SURF.graniteTrim, joint: SURF.graniteDark, key: SURF.brass });
  archRing(eastFrame, { center: CZ, spring: archTop - 16, radius: 13, thickness: 3, depth: 4, stone: SURF.graniteTrim, joint: SURF.graniteDark, key: SURF.verdigris });
  for (const u of [CX - 22, CX + 22]) {
    steppedPier(southFrame, { center: u, base: floorY, spring: DECK_Y - 4, half: 3, stone: SURF.graniteMid, trim: SURF.graniteDark });
    steppedPier(northFrame, { center: u, base: floorY, spring: DECK_Y - 4, half: 3, stone: SURF.graniteMid, trim: SURF.graniteDark });
  }
  for (const u of [CZ - 20, CZ + 20]) {
    steppedPier(eastFrame, { center: u, base: floorY, spring: DECK_Y - 4, half: 3, stone: SURF.graniteMid, trim: SURF.graniteDark });
    steppedPier(westFrame, { center: u, base: floorY, spring: DECK_Y - 4, half: 3, stone: SURF.graniteMid, trim: SURF.graniteDark });
  }

  // Molded stone archivolts framing South & North entrances
  fillBox(g, CX - 19, floorY, 138, CX - 16, archTop - 10, 142, sGraniteMid);
  fillBox(g, CX + 16, floorY, 138, CX + 19, archTop - 10, 142, sGraniteMid);
  fillBox(g, CX - 19, floorY, 26, CX - 16, archTop - 10, 30, sGraniteMid);
  fillBox(g, CX + 16, floorY, 26, CX + 19, archTop - 10, 30, sGraniteMid);

  // Lower vault central stone star-chart table & glowing brass astrolabe globe
  fillBox(g, CX - 8, floorY, CZ - 8, CX + 8, floorY + 12, CZ + 8, sGraniteMid);
  fillBox(g, CX - 10, floorY + 13, CZ - 10, CX + 10, floorY + 15, CZ + 10, sSlate);
  fillBox(g, CX - 3, floorY + 16, CZ - 3, CX + 3, floorY + 21, CZ + 3, SURF.brass, MAT_METAL);
  fillBox(g, CX - 1, floorY + 18, CZ - 1, CX + 1, floorY + 20, CZ + 1, PAL.starGlow, MAT_LAMP);

  // West Astronomer's Warming Hearth Buttress & TRUE Continuous Hollow Chimney Flue
  fillBox(g, CHIM_X0, GRADE, CHIM_Z0, CHIM_X1, CHIM_TOP_Y, CHIM_Z1, sGraniteMid);
  fillBox(g, CHIM_X0 - 1, CHIM_TOP_Y - 4, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP_Y - 2, CHIM_Z1 + 1, SURF.graniteTrim);
  fillBox(g, CHIM_X0 - 1, CHIM_TOP_Y - 1, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP_Y, CHIM_Z1 + 1, sGraniteWhite);
  // Interior firebox opening facing East (+X) into lower vault + glowing ember bed
  clearBox(g, FLUE_X0, floorY + 2, CHIM_Z0 + 3, CHIM_X1 + 6, floorY + 18, CHIM_Z1 - 3);
  fillBox(g, FLUE_X0 + 1, floorY + 2, CHIM_Z0 + 4, FLUE_X1 + 2, floorY + 3, CHIM_Z1 - 4, PAL.emberGlow, MAT_LAMP);
  // CRITICAL: Unobstructed vertical hollow through-flue straight out stone chimney crown!
  clearBox(g, FLUE_X0, floorY + 6, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);

  // East Exterior Stepped Stone Staircase ascending from lower terrace (z=116, y=20) to upper deck (z=56, y=74)
  const treads = 18;
  for (let i = 0; i < treads; i += 1) {
    const ty = floorY + Math.round(((i + 1) * (DECK_Y - floorY)) / treads);
    const tz0 = 114 - i * 3;
    fillBox(g, 138, floorY, tz0, 150, ty, tz0 + 3, i % 2 === 0 ? sGraniteWhite : sGraniteMid);
    // Low stone stair parapet on outer east edge
    fillBox(g, 149, ty + 1, tz0, 151, ty + 8, tz0 + 3, sGraniteMid);
  }

  // Moss & lichen weathering clusters along base & buttresses
  for (const [mx, mz] of [[32, 128], [136, 36], [28, 66], [138, 120]]) {
    fillBox(g, mx, floorY, mz, mx + 5, floorY + 3, mz + 5, sMoss);
  }
}

function buildUpperDeckBasinDomeAndArmillary(g, clothList) {
  // 1. Carved Zodiac Parapet around upper star-deck (y = DECK_Y+1..DECK_Y+7, open at East stair landing)
  for (let y = DECK_Y + 1; y <= DECK_Y + 7; y += 1) {
    for (let z = CZ - 56; z <= CZ + 56; z += 1) {
      for (let x = CX - 56; x <= CX + 56; x += 1) {
        const oct = octDist(x, z);
        if (oct > 56 || oct < 51) continue;
        // Leave East staircase arrival open (x > 136, z = 48..66)
        if (x > 134 && z >= 48 && z <= 66) continue;
        // Notched degree-scale crenellations at top of parapet
        if (y >= DECK_Y + 6 && ((x + z) % 8 < 3)) continue;
        setVox(g, x, y, z, y === DECK_Y + 5 ? SURF.graniteTrim : SURF.graniteWhite);
      }
    }
  }

  // 8 Parapet Zodiac Bollards with Everlasting Astral Braziers
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const bx = Math.round(CX + Math.cos(ang) * 53);
    const bz = Math.round(CZ + Math.sin(ang) * 53);
    if (bx > 132 && bz >= 46 && bz <= 68) continue;
    fillBox(g, bx - 3, DECK_Y + 1, bz - 3, bx + 3, DECK_Y + 12, bz + 3, sGraniteWhite);
    fillBox(g, bx - 4, DECK_Y + 13, bz - 4, bx + 4, DECK_Y + 15, bz + 4, SURF.verdigris, MAT_METAL);
    if (k % 2 === 0) {
      fillBox(g, bx - 2, DECK_Y + 16, bz - 2, bx + 2, DECK_Y + 18, bz + 2, PAL.starGlow, MAT_LAMP);
    }
  }

  // 2. Dry-Masonry Star-Reflection Stone Mirror Basin on South Upper Deck (ZERO baked water voxels!)
  fillBox(g, BASIN_X0, DECK_Y + 1, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, sGraniteWhite);
  clearBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 2, BASIN_Z1 - 2);
  // Dark star-slate floor inside dry basin with brass crosshair degree lines
  fillBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_FLOOR_Y, BASIN_Z1 - 2, sSlate);
  fillBox(g, CX, BASIN_FLOOR_Y, BASIN_Z0 + 3, CX, BASIN_FLOOR_Y, BASIN_Z1 - 3, SURF.brass, MAT_METAL);
  fillBox(g, BASIN_X0 + 3, BASIN_FLOOR_Y, 106, BASIN_X1 - 3, BASIN_FLOOR_Y, 106, SURF.brass, MAT_METAL);
  // Moulded verdigris-brass coping along rim
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z0, SURF.verdigris, MAT_METAL);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, SURF.verdigris, MAT_METAL);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0, BASIN_X0, BASIN_RIM_Y, BASIN_Z1, SURF.verdigris, MAT_METAL);
  fillBox(g, BASIN_X1, BASIN_RIM_Y, BASIN_Z0, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1, SURF.verdigris, MAT_METAL);

  // 3. Partially Collapsed Openwork Verdigris-Copper Observatory Dome Ribs (framing sky & armillary)
  const ribAngles = [0.85 * Math.PI, 1.15 * Math.PI, 1.45 * Math.PI, 1.75 * Math.PI, 0.05 * Math.PI];
  for (let ri = 0; ri < ribAngles.length; ri += 1) {
    const ang = ribAngles[ri];
    const maxStep = ri === 4 ? 14 : 24; // SE rib broken shorter for authentic ruin silhouette
    for (let s = 0; s <= maxStep; s += 1) {
      const phi = (s / 24) * (Math.PI * 0.44);
      const r = Math.cos(phi) * 50;
      const ry = Math.round(DECK_Y + 8 + Math.sin(phi) * 74);
      const rx = Math.round(CX + Math.cos(ang) * r);
      const rz = Math.round(CZ + Math.sin(ang) * r);
      fillBox(g, rx - 2, ry - 1, rz - 2, rx + 2, ry + 1, rz + 2, s % 4 === 0 ? SURF.brass : SURF.verdigris, MAT_METAL);
    }
  }
  // Partial ruined copper dome arc shell linking the NW/N ribs (y = 82..126)
  for (let s = 0; s <= 12; s += 1) {
    const phi = (s / 24) * (Math.PI * 0.44);
    const r = Math.cos(phi) * 50;
    const ry = Math.round(DECK_Y + 8 + Math.sin(phi) * 74);
    for (let aDeg = 195; aDeg <= 285; aDeg += 6) {
      const rad = (aDeg * Math.PI) / 180;
      const rx = Math.round(CX + Math.cos(rad) * r);
      const rz = Math.round(CZ + Math.sin(rad) * r);
      fillBox(g, rx - 2, ry - 1, rz - 2, rx + 2, ry + 1, rz + 2, SURF.verdigrisDark, MAT_METAL);
    }
  }

  // 4. Stepped Equatorial Pedestal & Colossal 3-Ring Tarnished-Brass Armillary Sphere
  fillBox(g, ARM_X - 14, DECK_Y + 1, ARM_Z - 14, ARM_X + 14, DECK_Y + 8, ARM_Z + 14, sGraniteMid);
  fillBox(g, ARM_X - 10, DECK_Y + 9, ARM_Z - 10, ARM_X + 10, DECK_Y + 16, ARM_Z + 10, sGraniteWhite);
  fillBox(g, ARM_X - 7, DECK_Y + 17, ARM_Z - 7, ARM_X + 7, DECK_Y + 24, ARM_Z + 7, SURF.verdigris, MAT_METAL);
  // Twin curved bronze cradle arms supporting the outer meridian ring
  for (let s = 0; s <= 14; s += 1) {
    const t = s / 14;
    const dx = Math.round(t * (ARM_R + 1));
    const dy = Math.round(DECK_Y + 23 + t * t * (ARM_Y - (DECK_Y + 23)));
    fillBox(g, ARM_X - dx - 1, dy - 1, ARM_Z - 1, ARM_X - dx + 1, dy + 1, ARM_Z + 1, SURF.verdigris, MAT_METAL);
    fillBox(g, ARM_X + dx - 1, dy - 1, ARM_Z - 1, ARM_X + dx + 1, dy + 1, ARM_Z + 1, SURF.verdigris, MAT_METAL);
  }
  // 3 Intersecting Armillary Rings (Meridian brass, Equatorial verdigris-bronze, Ecliptic copper)
  for (let s = 0; s < 40; s += 1) {
    const a = (s / 40) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    // Meridian vertical ring (Y-Z plane)
    const my = Math.round(ARM_Y + sa * ARM_R);
    const mz = Math.round(ARM_Z + ca * ARM_R);
    fillBox(g, ARM_X - 1, my - 1, mz - 1, ARM_X + 1, my + 1, mz + 1, SURF.brass, MAT_METAL);

    // Tilted Equatorial ring
    const ex = Math.round(ARM_X + ca * (ARM_R - 2));
    const ey = Math.round(ARM_Y + sa * (ARM_R - 2) * 0.48);
    const ez = Math.round(ARM_Z + sa * (ARM_R - 2) * 0.87);
    fillBox(g, ex - 1, ey - 1, ez - 1, ex + 1, ey + 1, ez + 1, SURF.verdigris, MAT_METAL);

    // Counter-tilted Ecliptic ring
    const lx = Math.round(ARM_X + ca * (ARM_R - 5) * 0.88);
    const ly = Math.round(ARM_Y - ca * (ARM_R - 5) * 0.45 + sa * (ARM_R - 5) * 0.28);
    const lz = Math.round(ARM_Z + sa * (ARM_R - 5) * 0.92);
    fillBox(g, lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, SURF.copper, MAT_METAL);
  }
  // Polar brass sighting telescope tube piercing sphere center + glowing astral core orb
  for (let s = -22; s <= 26; s += 2) {
    const ty = Math.round(ARM_Y + s * 0.85);
    const tz = Math.round(ARM_Z + s * 0.52);
    fillBox(g, ARM_X - 1, ty - 1, tz - 1, ARM_X + 1, ty + 1, tz + 1, SURF.brass, MAT_METAL);
  }
  fillBox(g, ARM_X - 3, ARM_Y - 3, ARM_Z - 3, ARM_X + 3, ARM_Y + 3, ARM_Z + 3, PAL.starGlow, MAT_LAMP);
  // Summit brass star finial atop meridian ring
  fillBox(g, ARM_X - 1, ARM_Y + ARM_R + 1, ARM_Z - 1, ARM_X + 1, ARM_Y + ARM_R + 12, ARM_Z + 1, SURF.brass, MAT_METAL);
  fillBox(g, ARM_X - 3, ARM_Y + ARM_R + 6, ARM_Z, ARM_X + 3, ARM_Y + ARM_R + 7, ARM_Z, SURF.brass, MAT_METAL);

  // Weathered observatory star-banners on South parapet & West/East drum flanks (pin: 'top' / 'left')
  clothList.push(
    {
      id: 'observatory_south_banner_west',
      origin: [toX(CX - 22), toY(DECK_Y - 4), toZ(141)],
      width: 0.65,
      height: 1.45,
      color: PAL.bannerIndigo,
      accentColor: PAL.bannerGold,
      pin: 'top',
    },
    {
      id: 'observatory_south_banner_east',
      origin: [toX(CX + 22), toY(DECK_Y - 4), toZ(141)],
      width: 0.65,
      height: 1.45,
      color: PAL.bannerIndigo,
      accentColor: PAL.bannerGold,
      pin: 'top',
    },
    {
      id: 'observatory_summit_wind_pennant',
      origin: [toX(CX + 38), toY(DECK_Y + 14), toZ(CZ - 38)],
      width: 0.85,
      height: 0.42,
      color: PAL.bannerIndigo,
      accentColor: PAL.bannerGold,
      pin: 'left',
    },
  );
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(GX, GY, GZ, VS);
  const glassPanes = [];
  const clothParts = [];

  buildSubterraneanPlinthAndLowerTerrace(g);
  buildOctagonalDrumHearthAndStair(g, glassPanes);
  buildUpperDeckBasinDomeAndArmillary(g, clothParts);

  ctx.inspectGrid?.(g, 'root');

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts: Object.freeze([]),
  });

  // Shift vertex buffers directly by ORIGIN_Y and sync buffer/object bounds for LOD0 & LOD1 zero-drift alignment
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.glassPanes = Object.freeze(glassPanes);
  h.clothParts = Object.freeze(clothParts);
  h.kineticParts = Object.freeze([]);
  h.kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'armillary_equatorial_ring',
      kind: 'slow_celestial_rotation',
      pivot: Object.freeze([toX(ARM_X), toY(ARM_Y), toZ(ARM_Z)]),
      axis: 'y',
      speedRadPerSec: 0.14,
    }),
    Object.freeze({
      id: 'polar_brass_telescope',
      kind: 'elevation_tracking',
      pivot: Object.freeze([toX(ARM_X), toY(ARM_Y), toZ(ARM_Z)]),
      axis: 'x',
      amplitudeRad: 0.12,
    }),
    Object.freeze({
      id: 'west_hearth_smoke_vent',
      kind: 'smoke_vent',
      position: Object.freeze([toX(32), toY(CHIM_TOP_Y + 1), toZ(CZ)]),
    }),
  ]);

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":5.7188},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":4.8188},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":5.7188},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.8156,"y":1.15,"z":0.1037},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8156,"y":1.15,"z":-0.5963},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8156,"y":1.15,"z":0.1037},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9516,"y":0.25,"z":-0.1944},"yaw":3.1416},"contactLocal":{"position":{"x":0.9516,"y":0.25,"z":-0.8944},"yaw":3.1416},"exitLocal":{"position":{"x":0.9516,"y":0.25,"z":-0.1944},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.85,"z":4.6188},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.85,"z":3.7688},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.85,"z":4.6188},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,4.8188]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.8156,1.15,-0.5963]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9516,0.25,-0.8944],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.85,3.7688]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.8626,11.7375,10.7376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9285,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.653,0.25,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.9285,0.25,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.653,"z":0,"hx":1.7908,"hz":3.7763,"floorY":0.25,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.8308,"z":0,"hx":1.613,"hz":3.7763,"floorY":0.25,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.653,"z":0,"hx":1.7908,"hz":3.7763,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.8308,"z":0,"hx":1.613,"hz":3.7763,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.7576,0.25,0],[1.0243,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.7576,3.75,0],[1.0243,3.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.653,0.25,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.8308,0.25,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.653,3.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.8308,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9285,"z":0,"hx":1.5153,"hz":3.7763,"floorY":0.25,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.5553,"z":0,"hx":1.8886,"hz":3.7763,"floorY":0.25,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.9285,"z":0,"hx":1.5153,"hz":3.7763,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.5553,"z":0,"hx":1.8886,"hz":3.7763,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.1709,0.25,0],[0.611,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.1709,3.75,0],[0.611,3.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9285,0.25,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.5553,0.25,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.9285,3.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.5553,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c10_run_summit_brass_observatory_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_run_summit_brass_observatory_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
