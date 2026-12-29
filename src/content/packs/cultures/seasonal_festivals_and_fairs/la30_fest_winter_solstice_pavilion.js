/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/la30_fest_winter_solstice_pavilion.js
 * LA30 Seat 1 / 10: c8_fest_winter_solstice_pavilion
 * Winter Solstice Hearth and Star-Lantern Pavilion (冬至暖炉星灯庆典亭 / 冬至暖炉亭)
 *
 * Voxel V3 Mastercraft standalone module (1/16m = 0.0625m):
 * - Deep frost-white granite and bluestone octagonal podium (-1.0m below grade,
 *   zero-drift LOD0/LOD1 Y-alignment) with four unobstructed cardinal stepped approaches
 * - Eight crimson-lacquered pine pillars on bluestone plinths with burnished brass collars,
 *   diagonal warming benches, frosted leaded-glass wind screens, evergreen pine-bough and
 *   holly-berry garlands, and hanging hexagonal golden star-lanterns
 * - Central octagonal bluestone and hammered-copper Winter Solstice Sacred Hearth with
 *   glowing ember bed and a continuous unobstructed vertical hollow through-flue rising
 *   straight through the roof and out the copper smoke-vent cupola crown
 * - Two-tier snow-dusted cerulean-slate octagonal rotunda roof with coffered cedar soffit,
 *   illuminated octagonal clerestory star-lantern drum, and upturned eaves
 * - Dry-masonry bluestone mulled-wine warming trough (zero baked water voxels) in NE bay
 *   and crimson-framed bronze solstice prayer bell in NW bay
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, timber, tile, brass, forged_metal, emissive_lamp via 1-voxel paint()
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_fest_winter_solstice_pavilion';

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.0m solid subterranean granite podium
const ORIGIN_Y = -(GRADE * VS); // -1.0m

const GX = 176;
const GY = 176;
const GZ = 176;

const CX = 88;
const CZ = 88;
const HALF_X = GX * 0.5;
const HALF_Z = GZ * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const PLAN_A = 18;
const PLAN_B = 158;
const PLAN_C = 18;
const PLAN_D = 158;
const PLATE_Y = 96;

// Central hearth & continuous vertical hollow through-flue
const FLUE_R = 3; // x = 85..91, z = 85..91 (7x7 hollow flue)
const CHIM_TOP_Y = 168;

// Dry-masonry mulled-wine / snow-melt warming stone trough in NE bay (zero baked water voxels)
const BASIN_X0 = 114;
const BASIN_X1 = 130;
const BASIN_Z0 = 44;
const BASIN_Z1 = 58;
const BASIN_FLOOR_Y = GRADE + 3; // 19 -> +0.1875m
const BASIN_RIM_Y = GRADE + 10; // 26 -> +0.625m
const BASIN_WATER_Y = GRADE + 8; // 24 -> +0.5m

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_rune';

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
  name: '冬至暖炉星灯庆典亭',
  nameEn: 'Winter Solstice Hearth and Star-Lantern Pavilion',
  season: 'winter',
  buildingRole: 'winter_hearth_pavilion',
  massingTopology: 'octagonal_rotunda_pavilion',
  defaultConditionGrade: 'festival_decorated',
  stories: 1,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  span: Object.freeze([GX, GY, GZ]),
  minY: ORIGIN_Y,
  doorClearWidthM: 2.25,
  doorClearHeightM: 3.125,
  waterBasin: Object.freeze({
    id: 'ne_mulled_wine_stone_trough',
    kind: 'warming_stone_trough',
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
  tags: Object.freeze(['culture', 'festival', 'winter_solstice', 'hearth_pavilion', 'c8']),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  walkable: true,
  storyHeightsMeters: Object.freeze([+((76 - GRADE) * VS).toFixed(4)]),
  entrances: Object.freeze([
    Object.freeze({ id: 'south_approach', face: 'south', center: Object.freeze([toX(CX), 0, toZ(158)]), clearWidthM: 2.25, clearHeightM: 3.125 }),
    Object.freeze({ id: 'north_approach', face: 'north', center: Object.freeze([toX(CX), 0, toZ(18)]), clearWidthM: 2.25, clearHeightM: 3.125 }),
    Object.freeze({ id: 'east_approach', face: 'east', center: Object.freeze([toX(158), 0, toZ(CZ)]), clearWidthM: 2.25, clearHeightM: 3.125 }),
    Object.freeze({ id: 'west_approach', face: 'west', center: Object.freeze([toX(18), 0, toZ(CZ)]), clearWidthM: 2.25, clearHeightM: 3.125 }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'solstice_hearth_rotunda',
      name: '冬至围炉星灯厅',
      kind: 'winter_hearth_pavilion',
      floor: 0,
      floorY: 0,
      ceilingY: toY(74),
    }),
  ]),
  stairs: Object.freeze([]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'central_sacred_hearth', floor: 0, x: 0, y: 0, z: 0, tag: 'solstice_hearth_brazier' }),
    Object.freeze({ id: 'nw_prayer_bell', floor: 0, x: toX(54), y: 0, z: toZ(54), tag: 'solstice_bronze_bell' }),
    Object.freeze({ id: 'ne_warming_trough', floor: 0, x: toX(122), y: 0, z: toZ(51), tag: 'mulled_wine_stone_trough' }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'central_solstice_sacred_hearth',
        kind: 'octagonal_sacred_hearth',
        floor: 0,
        continuousFlue: true,
        position: Object.freeze([0, 0.5, 0]),
        flueBounds: Object.freeze({
          minX: toX(CX - FLUE_R),
          maxX: toX(CX + FLUE_R + 1),
          minZ: toZ(CZ - FLUE_R),
          maxZ: toZ(CZ + FLUE_R + 1),
          minY: toY(GRADE + 16),
          maxY: toY(CHIM_TOP_Y),
        }),
        flueTopY: toY(CHIM_TOP_Y),
      }),
    ]),
  }),
  waterBasins: Object.freeze([
    Object.freeze({
      id: 'ne_mulled_wine_stone_trough',
      kind: 'warming_stone_trough',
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
  graniteA: 0xe4dccb,
  graniteB: 0xc5bba8,
  bluestone: 0x626b78,
  bluestoneLight: 0x7e8896,
  deckA: 0x7d8084,
  deckB: 0x696d73,
  walkA: 0xd6cab4,
  walkB: 0xc4b79e,
  crimson: 0x942220,
  crimsonDark: 0x6f1715,
  darkOak: 0x452b1a,
  warmPine: 0x8d5e37,
  cofferA: 0x745036,
  cofferB: 0x5d3d27,
  roofBlueA: 0x2f5a86,
  roofBlueB: 0x386f99,
  snowA: 0xedf4fa,
  snowB: 0xd4e4f2,
  pineGreen: 0x2c5a34,
  hollyRed: 0xc82333,
  brick: 0x8b4636,
  copper: 0xb6683c,
  brass: 0xd9a844,
  iron: 0x292f36,
  emberGlow: 0xff6b1f,
  starGlow: 0xffd77a,
  bannerRed: 0xa62024,
  bannerGold: 0xe3b84f,
});

function blockTone(base, x, y, z, amp = 0.045, sx = 12, sy = 8, sz = 12) {
  const bx = Math.floor(x / sx);
  const by = Math.floor(y / sy);
  const bz = Math.floor(z / sz);
  const h = (((bx * 374761393) ^ (by * 668265263) ^ (bz * 2147483647)) >>> 0) % 5;
  const delta = (h - 2) * (amp * 0.5);
  return shadeColorHex(base, 1 + delta);
}

function setVox(g, x, y, z, col, mat = null) {
  if (x < 0 || x >= GX || y < 0 || y >= GY || z < 0 || z >= GZ) return;
  g.set(x, y, z, col, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colOrFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(GX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(GY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(GZ - 1, Math.max(z0, z1));
  const isFn = typeof colOrFn === 'function';
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, isFn ? colOrFn(x, y, z) : colOrFn, mat);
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

function octDist(x, z) {
  const dx = Math.abs(x - CX);
  const dz = Math.abs(z - CZ);
  return Math.max(dx, dz, (dx + dz) * 0.72);
}

const PAINT_CRIMSON = paint('timber', PAL.crimson);
const PAINT_BRASS = paint('metal', PAL.brass);
const PAINT_OAK = paint('timber', PAL.darkOak);

function stoneFn(base, sx = 12, sy = 8, sz = 12) {
  return paint('ashlar', base);
}

const sGranite = stoneFn(PAL.graniteA, 14, 8, 14);
const sGraniteTrim = stoneFn(PAL.graniteB, 14, 8, 14);
const sBluestone = stoneFn(PAL.bluestone, 12, 8, 12);
const sBlueLight = stoneFn(PAL.bluestoneLight, 12, 8, 12);
const sBrick = stoneFn(PAL.brick, 10, 6, 10);

function deckFn(x, z) {
  const onWalk = Math.abs(x - CX) <= 12 || Math.abs(z - CZ) <= 12;
  const tx = Math.floor(x / 12);
  const tz = Math.floor(z / 12);
  if (onWalk) {
    return (tx + tz) % 2 === 0 ? PAL.walkA : PAL.walkB;
  }
  return (tx + tz) % 2 === 0 ? PAL.deckA : PAL.deckB;
}

function roofTileFn(y, isSnow) {
  if (isSnow) {
    return y % 4 === 0 ? PAL.snowB : PAL.snowA;
  }
  return Math.floor(y / 4) % 2 === 0 ? PAL.roofBlueA : PAL.roofBlueB;
}

function buildOctagonalPodiumAndSteps(g) {
  // Solid octagonal podium with clean rectangular inner cavity to minimize vertex count
  for (let z = 14; z <= 162; z += 1) {
    for (let x = 14; x <= 162; x += 1) {
      const oct = octDist(x, z);
      if (oct > 73) continue;
      for (let y = 0; y <= GRADE - 1; y += 1) {
        if (y >= GRADE - 2) {
          setVox(g, x, y, z, oct >= 70 ? PAL.graniteB : deckFn(x, z), 'ashlar');
        } else {
          setVox(g, x, y, z, y < 5 ? PAL.bluestone : PAL.graniteA, 'stone');
        }
      }
      if (oct >= 70 && oct <= 73 && Math.abs(x - CX) > 18 && Math.abs(z - CZ) > 18) {
        setVox(g, x, GRADE, z, PAL.graniteB, 'ashlar');
      }
    }
  }
  // Clean rectangular hollow cavity inside podium (keeps exterior zero-cost)
  clearBox(g, 38, 3, 38, 138, GRADE - 3, 138);

  // Four cardinal stepped stone approaches (South, North, East, West)
  for (let s = 0; s < 3; s += 1) {
    const topY = GRADE - 3 - s * 4;
    fillBox(g, CX - 20, 0, 161 + s * 4, CX + 20, topY, 164 + s * 4, sGranite, 'ashlar');
    fillBox(g, CX - 20, 0, 11 - s * 4, CX + 20, topY, 14 - s * 4, sGranite, 'ashlar');
    fillBox(g, 161 + s * 4, 0, CZ - 20, 164 + s * 4, topY, CZ + 20, sGranite, 'ashlar');
    fillBox(g, 11 - s * 4, 0, CZ - 20, 14 - s * 4, topY, CZ + 20, sGranite, 'ashlar');
  }
}

function buildPillarsScreensGarlandsAndLanterns(g, glassList, clothList) {
  const pillarRadius = 59;
  const pillars = [];
  for (let k = 0; k < 8; k += 1) {
    const ang = ((k + 0.5) * Math.PI) / 4;
    const px = Math.round(CX + Math.cos(ang) * pillarRadius);
    const pz = Math.round(CZ + Math.sin(ang) * pillarRadius);
    pillars.push({ x: px, z: pz, ang });

    fillBox(g, px - 5, GRADE, pz - 5, px + 5, GRADE + 6, pz + 5, sBluestone, 'ashlar');
    fillBox(g, px - 4, GRADE + 7, pz - 4, px + 4, GRADE + 9, pz + 4, sBlueLight, 'ashlar');
    fillBox(g, px - 3, GRADE + 10, pz - 3, px + 3, 74, pz + 3, PAL.crimson, 'timber');
    fillBox(g, px - 4, GRADE + 26, pz - 4, px + 4, GRADE + 28, pz + 4, PAL.brass, MAT_METAL);
    fillBox(g, px - 4, 64, pz - 4, px + 4, 67, pz + 4, PAL.brass, MAT_METAL);
    fillBox(g, px - 5, 68, pz - 5, px + 5, 74, pz + 5, PAL.darkOak, 'timber');
  }

  for (let k = 0; k < 8; k += 1) {
    const p0 = pillars[k];
    const p1 = pillars[(k + 1) % 8];
    const steps = 16;
    const isCardinal = k % 2 === 1;

    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const bx = Math.round(p0.x + (p1.x - p0.x) * t);
      const bz = Math.round(p0.z + (p1.z - p0.z) * t);
      fillBox(g, bx - 2, 70, bz - 2, bx + 2, 74, bz + 2, PAL.darkOak, 'timber');
      fillBox(g, bx - 2, 66, bz - 2, bx + 2, 69, bz + 2, PAL.crimsonDark, 'timber');

      const sag = Math.round(Math.sin(t * Math.PI) * 4);
      fillBox(g, bx - 1, 63 - sag, bz - 1, bx + 1, 65 - sag, bz + 1, PAL.pineGreen, 'foliage');
      if (s % 4 === 2) {
        setVox(g, bx, 63 - sag, bz, PAL.hollyRed, 'foliage');
      }

      if (!isCardinal && s >= 3 && s <= steps - 3) {
        fillBox(g, bx - 2, GRADE, bz - 2, bx + 2, GRADE + 6, bz + 2, PAL.bluestone, 'ashlar');
        fillBox(g, bx - 3, GRADE + 7, bz - 3, bx + 3, GRADE + 9, bz + 3, PAL.warmPine, 'timber');
        if (s % 3 === 0) {
          fillBox(g, bx - 1, GRADE + 10, bz - 1, bx + 1, GRADE + 25, bz + 1, PAL.darkOak, 'timber');
        }
        fillBox(g, bx - 1, GRADE + 24, bz - 1, bx + 1, GRADE + 26, bz + 1, PAL.crimson, 'timber');
      }
    }

    if (isCardinal) {
      const mx = Math.round((p0.x + p1.x) * 0.5);
      const mz = Math.round((p0.z + p1.z) * 0.5);
      const face = mz > CZ + 20 ? 'front' : mz < CZ - 20 ? 'rear' : mx < CX - 20 ? 'left' : 'right';
      const plane = (face === 'front' || face === 'rear') ? mz : mx;
      const centerU = (face === 'front' || face === 'rear') ? CX : CZ;
      const rawStamp = wallFrame(g, face, plane);
      const stamp = (u0, v0, d0, u1, v1, d1, color, key = 'timber') => rawStamp(u0, v0, d0, u1, v1, d1, color, key);
      steppedPier(stamp, { center: centerU - 21, base: GRADE, spring: 66, half: 3, stone: PAINT_CRIMSON, trim: PAINT_BRASS });
      steppedPier(stamp, { center: centerU + 21, base: GRADE, spring: 66, half: 3, stone: PAINT_CRIMSON, trim: PAINT_BRASS });
      archRing(stamp, { center: centerU, spring: 54, radius: 18, thickness: 3, depth: 3, stone: PAINT_OAK, joint: PAL.crimsonDark, key: PAINT_BRASS });
      fillBox(g, mx, 54, mz, mx, 66, mz, PAL.iron, MAT_METAL);
      fillBox(g, mx - 3, 46, mz - 3, mx + 3, 54, mz + 3, PAL.brass, MAT_METAL);
      fillBox(g, mx - 2, 47, mz - 2, mx + 2, 53, mz + 2, PAL.starGlow, MAT_LAMP);
      const outX = Math.sign(mx - CX);
      const outZ = Math.sign(mz - CZ);
      clothList.push({
        id: `solstice_cardinal_banner_${k}`,
        position: [toX(mx + outX * 2), toY(65), toZ(mz + outZ * 2)],
        rotation: [0, +Math.atan2(outX, outZ).toFixed(4), 0],
        size: [1.05, 0.45],
        tint: PAL.bannerRed,
        pin: 'top',
        amplitude: 0.05,
      });
    } else {
      const mx = Math.round((p0.x + p1.x) * 0.5);
      const mz = Math.round((p0.z + p1.z) * 0.5);
      const nx = Math.sign(mx - CX) * 0.7071;
      const nz = Math.sign(mz - CZ) * 0.7071;
      glassList.push({
        position: [toX(mx), toY(GRADE + 38), toZ(mz)],
        rotation: [0, +Math.atan2(nx, nz).toFixed(4), 0],
        size: [1.5, 1.25],
        tint: 0xdbeeff,
        opacity: 0.36,
      });
    }
  }

  for (let k = 0; k < 8; k += 1) {
    const p = pillars[k];
    const lx = Math.round(p.x + Math.cos(p.ang) * 10);
    const lz = Math.round(p.z + Math.sin(p.ang) * 10);
    fillBox(g, lx, 62, lz, lx, 72, lz, PAL.iron, MAT_METAL);
    fillBox(g, lx - 2, 54, lz - 2, lx + 2, 62, lz + 2, PAL.iron, MAT_METAL);
    fillBox(g, lx - 1, 55, lz - 1, lx + 1, 61, lz + 1, PAL.starGlow, MAT_LAMP);
  }
}

function buildCentralHearthBasinAndBell(g) {
  // 1. Central Octagonal Bluestone & Hammered-Copper Winter Solstice Sacred Hearth
  for (let y = GRADE; y <= GRADE + 10; y += 1) {
    const r = y <= GRADE + 3 ? 16 : 14;
    for (let z = CZ - r; z <= CZ + r; z += 1) {
      for (let x = CX - r; x <= CX + r; x += 1) {
        if (octDist(x, z) <= r) {
          setVox(g, x, y, z, y >= GRADE + 9 ? PAL.bluestoneLight : PAL.bluestone, 'ashlar');
        }
      }
    }
  }
  for (let y = GRADE + 4; y <= GRADE + 11; y += 1) {
    for (let z = CZ - 9; z <= CZ + 9; z += 1) {
      for (let x = CX - 9; x <= CX + 9; x += 1) {
        if (octDist(x, z) <= 9) {
          if (y <= GRADE + 7) {
            setVox(g, x, y, z, y === GRADE + 7 ? PAL.starGlow : PAL.emberGlow, MAT_LAMP);
          } else {
            g.clear(x, y, z);
          }
        }
      }
    }
  }
  for (const [dx, dz] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) {
    fillBox(g, CX + dx - 1, GRADE + 10, CZ + dz - 1, CX + dx + 1, 44, CZ + dz + 1, PAL.iron, MAT_METAL);
  }
  // Stepped hammered-copper smoke hood (2-voxel vertical steps for crisp low-vertex greedy mesh)
  for (let y = 42; y <= 64; y += 2) {
    const t = (y - 42) / 22;
    const rOuter = Math.round(14 - t * 7);
    fillBox(g, CX - rOuter, y, CZ - rOuter, CX + rOuter, Math.min(64, y + 1), CZ + rOuter, y % 6 === 0 ? PAL.brass : PAL.copper, MAT_METAL);
  }
  // Vertical masonry & copper chimney shaft rising cleanly through roof to CHIM_TOP_Y
  fillBox(g, CX - 6, 65, CZ - 6, CX + 6, 151, CZ + 6, sBrick, 'stone');
  fillBox(g, CX - 7, 152, CZ - 7, CX + 7, CHIM_TOP_Y, CZ + 7, PAL.copper, MAT_METAL);
  fillBox(g, CX - 8, 152, CZ - 8, CX + 8, 154, CZ + 8, PAL.brass, MAT_METAL);
  fillBox(g, CX - 8, CHIM_TOP_Y - 2, CZ - 8, CX + 8, CHIM_TOP_Y, CZ + 8, PAL.brass, MAT_METAL);
  clearBox(g, CX - 3, 156, CZ - 8, CX + 3, 163, CZ + 8);
  clearBox(g, CX - 8, 156, CZ - 3, CX + 8, 163, CZ + 3);

  // CRITICAL: Carve continuous unobstructed vertical hollow through-flue from firebox straight out crown
  clearBox(g, CX - FLUE_R, GRADE + 16, CZ - FLUE_R, CX + FLUE_R, CHIM_TOP_Y + 4, CZ + FLUE_R);

  // 2. NE Dry-Masonry Mulled-Wine / Snow-Melt Stone Trough (ZERO baked water voxels)
  fillBox(g, BASIN_X0, GRADE, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, sBluestone, 'ashlar');
  clearBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 2, BASIN_Z1 - 2);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y - 1, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z0, PAL.brass, MAT_METAL);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y - 1, BASIN_Z1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, PAL.brass, MAT_METAL);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y - 1, BASIN_Z0, BASIN_X0, BASIN_RIM_Y, BASIN_Z1, PAL.brass, MAT_METAL);
  fillBox(g, BASIN_X1, BASIN_RIM_Y - 1, BASIN_Z0, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1, PAL.brass, MAT_METAL);

  // 3. NW Solstice Bronze Prayer Bell inside Crimson-Lacquer Timber Frame
  fillBox(g, 46, GRADE, 52, 49, GRADE + 38, 55, PAL.darkOak, 'timber');
  fillBox(g, 61, GRADE, 52, 64, GRADE + 38, 55, PAL.darkOak, 'timber');
  fillBox(g, 44, GRADE + 38, 51, 66, GRADE + 41, 56, PAL.crimson, 'timber');
  fillBox(g, 54, GRADE + 32, 53, 56, GRADE + 37, 54, PAL.iron, MAT_METAL);
  fillBox(g, 52, GRADE + 26, 51, 58, GRADE + 31, 56, PAL.brass, MAT_METAL);
  fillBox(g, 50, GRADE + 19, 49, 60, GRADE + 25, 58, PAL.brass, MAT_METAL);
  clearBox(g, 52, GRADE + 19, 51, 58, GRADE + 23, 56);
}

function buildTwoTierSnowyOctagonalRoof(g, glassList) {
  // 1. Lower Snow-Dusted Cerulean-Slate Octagonal Roof Tier (y = 74..102, 2-vox stepped courses, solid attic)
  for (let y = 74; y <= 102; y += 1) {
    const tierY = Math.floor((y - 74) / 2) * 2;
    const t = tierY / 28;
    const rOuter = Math.round(74 - t * 34 + Math.pow(1 - t, 3) * 3);
    for (let z = CZ - rOuter; z <= CZ + rOuter; z += 1) {
      for (let x = CX - rOuter; x <= CX + rOuter; x += 1) {
        const oct = octDist(x, z);
        if (oct > rOuter) continue;
        if (y <= 75 && oct <= rOuter - 3) {
          const isBeam = x % 12 === 0 || z % 12 === 0;
          setVox(g, x, y, z, isBeam ? PAL.darkOak : ((Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0 ? PAL.cofferA : PAL.cofferB), 'timber');
        } else {
          const isSnow = oct >= rOuter - 2 && (t <= 0.22 || t >= 0.68);
          setVox(g, x, y, z, roofTileFn(tierY, isSnow), isSnow ? 'snow' : 'tile');
        }
      }
    }
  }

  // 2. Illuminated Octagonal Clerestory Star-Lantern Drum (y = 102..116, r = 40, solid core around flue)
  for (let y = 102; y <= 116; y += 1) {
    for (let z = CZ - 40; z <= CZ + 40; z += 1) {
      for (let x = CX - 40; x <= CX + 40; x += 1) {
        const oct = octDist(x, z);
        if (oct > 40) continue;
        const isBand = y <= 104 || y >= 114;
        const isWindow = !isBand && (Math.abs(x - CX) <= 10 || Math.abs(z - CZ) <= 10);
        if (isWindow && oct >= 38) {
          g.clear(x, y, z);
        } else if (isWindow && oct >= 36) {
          setVox(g, x, y, z, PAL.starGlow, MAT_LAMP);
        } else {
          setVox(g, x, y, z, isBand ? PAL.darkOak : PAL.crimson, 'timber');
        }
      }
    }
  }
  const clerY = toY(109);
  glassList.push(
    { position: [0, clerY, toZ(CZ + 39)], rotation: [0, 0, 0], size: [1.25, 0.5625], tint: 0xffe49e, opacity: 0.45 },
    { position: [0, clerY, toZ(CZ - 39)], rotation: [0, Math.PI, 0], size: [1.25, 0.5625], tint: 0xffe49e, opacity: 0.45 },
    { position: [toX(CX + 39), clerY, 0], rotation: [0, Math.PI * 0.5, 0], size: [1.25, 0.5625], tint: 0xffe49e, opacity: 0.45 },
    { position: [toX(CX - 39), clerY, 0], rotation: [0, -Math.PI * 0.5, 0], size: [1.25, 0.5625], tint: 0xffe49e, opacity: 0.45 },
  );

  // 3. Upper Snow-Laden Octagonal Spire Roof (y = 116..152, 2-vox stepped courses, solid core around flue)
  for (let y = 116; y <= 152; y += 1) {
    const tierY = Math.floor((y - 116) / 2) * 2;
    const t = tierY / 36;
    const rOuter = Math.max(9, Math.round(48 * (1 - t) + 8 * t));
    for (let z = CZ - rOuter; z <= CZ + rOuter; z += 1) {
      for (let x = CX - rOuter; x <= CX + rOuter; x += 1) {
        const oct = octDist(x, z);
        if (oct > rOuter) continue;
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        const onRib = oct >= rOuter - 1.5 && (Math.abs(dx - dz) <= 1 || dx <= 1 || dz <= 1);
        if (onRib) {
          setVox(g, x, y, z, PAL.brass, MAT_METAL);
        } else {
          const isSnow = oct >= rOuter - 2 && (t <= 0.25 || t >= 0.62);
          setVox(g, x, y, z, roofTileFn(tierY, isSnow), isSnow ? 'snow' : 'tile');
        }
      }
    }
  }

  // Re-ensure central vertical hollow flue is completely clear through all roof tiers
  clearBox(g, CX - FLUE_R, GRADE + 16, CZ - FLUE_R, CX + FLUE_R, CHIM_TOP_Y + 4, CZ + FLUE_R);
}


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'ne_mulled_wine_stone_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 110,
    spillRimY: 0.625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'solstice_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 2.125, y: 0.625, z: -2.3125 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.3125,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_solstice_pavilion_entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'festival_pavilion',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'solstice_hearth_station',
      kind: 'station',
      domain: 'winter_solstice',
      socket: 'south_solstice_pavilion_entrance',
      at: Object.freeze([0, 0, 3.8]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.63,9.57,10.63],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"solstice_pavilion_hearth_hall","floorId":0,"floorY":0,"ceiling":3.6,"kind":"festival_pavilion","x":0,"z":0,"hx":3.4,"hz":3.4}],"connectors":[],"targets":[{"id":"target_solstice_hall","kind":"festival","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"solstice_pavilion_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"solstice_pavilion_hearth_hall","floorId":0,"floorY":0,"ceiling":3.6,"kind":"festival_pavilion","x":-1.5585,"z":0,"hx":1.8415,"hz":3.4},{"roomId":"solstice_pavilion_hearth_hall_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":1.9665,"z":0,"hx":1.4335,"hz":3.4}],"connectors":[{"id":"door_alt_solstice_pavilion_hearth_hall_alcove","kind":"doorway","from":"solstice_pavilion_hearth_hall","to":"solstice_pavilion_hearth_hall_alcove","points":[[-0.4536,0,0],[1.1064,0,0]]}],"targets":[{"id":"target_solstice_hall","kind":"festival","at":[-1.5585,0,0]},{"id":"solstice_pavilion_hearth_hall_alcove_target","kind":"room","at":[1.9665,0,0]}],"parts":[{"id":"finish_trim","roomId":"solstice_pavilion_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(GX, GY, GZ, VS);
  const glassPanes = [];
  const clothParts = [];

  buildOctagonalPodiumAndSteps(g);
  buildPillarsScreensGarlandsAndLanterns(g, glassPanes, clothParts);
  buildCentralHearthBasinAndBell(g);
  buildTwoTierSnowyOctagonalRoof(g, glassPanes);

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
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'nw_solstice_prayer_bell',
      kind: 'bell_pendulum_sway',
      pivot: Object.freeze([toX(55), toY(GRADE + 38), toZ(53.5)]),
      axis: 'x',
      amplitudeRad: 0.08,
    }),
    Object.freeze({
      id: 'central_hearth_smoke_plume',
      kind: 'smoke_vent',
      position: Object.freeze([0, toY(CHIM_TOP_Y + 1), 0]),
    }),
  ]);

  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
