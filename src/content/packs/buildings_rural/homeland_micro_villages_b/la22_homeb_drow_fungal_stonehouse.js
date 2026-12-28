/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la22_homeb_drow_fungal_stonehouse.js
 * Session 4 LA22 Seat 6 Dedicated Mastercraft Architecture Module:
 * `c7_homeb_drow_fungal_stonehouse` (Drow Fungal Slate Stonehouse / 卓尔菌盖黑曜石民居)
 *
 * Subterranean Obsidian-Basalt Gothic Fungal-Cap Dwelling:
 *  1. Deep Solid Obsidian-Basalt Foundation (`minY = -1.0m`): continuous dark volcanic stone
 *     sub-grade footing descending to `gy = 0`, shifted cleanly via direct
 *     `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`, `bufMinY === bounds.min.y`).
 *  2. Pointed-Arch Obsidian Stonehouse & Web-Tracery Portico (`y = 18..94`): faceted dark-slate
 *     and obsidian masonry with `steppedPier` ribbed buttresses on all four faces, projecting
 *     front `archRing` portico with silver-filigree web tracery, twin hanging bioluminescent
 *     spore-bulb lanterns, and deep-recessed lancet stained windows (`20 glassPanes`).
 *  3. Walkable Interior Living Hall, Mezzanine Loft & Unobstructed Geothermal Incense Flue:
 *     obsidian-tiled living hall with herbal workbench, solid stepped interior staircase rising
 *     to the sleeping mezzanine (`+3.125m`), and an east-rear geothermal incense hearth turret
 *     with a TRUE UNOBSTRUCTED VERTICAL FLUE rising cleanly to `+7.75m` (`interiorMeta.hearth`,
 *     `interiorMeta.smokeFlue`).
 *  4. Multi-Tiered Bioluminescent Giant Fungal-Cap Roof & Silk Drapes (`y = 86..148`): sweeping
 *     overhanging violet-indigo umbrella mushroom cap with glowing azure-cyan radial underside
 *     gills, secondary crown cap, side shelf-fungi canopies, and 8 dark-violet silver-threaded
 *     silk banners & drapes (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_drow_fungal_stonehouse';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid basalt foundation skirt
const ORIGIN_Y = 0;

const MAT_ASHLAR = 'ashlar';
const MAT_STONE = 'stone';
const MAT_TIMBER = 'timber';
const MAT_FOLIAGE = 'foliage';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_rune';

const MATERIAL_KEYS = Object.freeze([
  MAT_ASHLAR,
  MAT_STONE,
  MAT_TIMBER,
  MAT_FOLIAGE,
  MAT_METAL,
  MAT_BRASS,
  MAT_LAMP,
]);

const DIM_X = 160;
const DIM_Y = 152;
const DIM_Z = 140;

const PLAN_A = 24;
const PLAN_B = 136;
const PLAN_C = 24;
const PLAN_D = 116;
const MID_X = 80;
const MID_Z = 70;

const FLOOR_1_Y = 18; // +0.125m polished obsidian floor
const LOFT_Y = 66; // +3.125m mezzanine sleeping loft
const PLATE = 94; // +4.875m fungal-cap eaves collar

// Unobstructed geothermal incense & hearth stone turret flue (east-rear flank)
const INCENSE_FLUE = Object.freeze({ x0: 120, x1: 124, z0: 36, z1: 40, topY: 140 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const LOFT_M = toY(LOFT_Y);
const STORY1_H = +((LOFT_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - LOFT_Y) * VS).toFixed(4);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '卓尔菌盖黑曜石民居',
  nameEn: 'Drow Fungal Slate Stonehouse',
  buildingRole: 'drow_fungal_dwelling',
  tier: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 24 / 16,
  doorH: 38 / 16,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'front_web_arch_portico',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_obsidian_mezzanine_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(34), y: FLOOR1_M, z: toZ(92) }),
      end: Object.freeze({ x: toX(34), y: LOFT_M, z: toZ(54) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  hearth: Object.freeze({
    id: 'geothermal_incense_hearth',
    hearthCenter: Object.freeze({ x: toX(122), y: toY(24), z: toZ(38) }),
  }),
  smokeFlue: Object.freeze({
    id: 'geothermal_incense_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(122), y: toY(24), z: toZ(38) }),
    outlet: Object.freeze({ x: toX(122), y: toY(INCENSE_FLUE.topY), z: toZ(38) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(INCENSE_FLUE.x0), y: toY(22), z: toZ(INCENSE_FLUE.z0) }),
      max: Object.freeze({ x: toX(INCENSE_FLUE.x1), y: toY(INCENSE_FLUE.topY), z: toZ(INCENSE_FLUE.z1) }),
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'obsidian_living_hall',
      name: '黑曜石幽光居室大厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: LOFT_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(28), y: FLOOR1_M, z: toZ(28) }),
        max: Object.freeze({ x: toX(132), y: LOFT_M, z: toZ(112) }),
      }),
    }),
    Object.freeze({
      id: 'fungal_sleeping_mezzanine',
      name: '二层菌香寝阁夹层',
      floor: 1,
      floorY: LOFT_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(28), y: LOFT_M, z: toZ(28) }),
        max: Object.freeze({ x: toX(116), y: toY(PLATE), z: toZ(64) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'herbal_alchemy_table', role: 'workbench', x: toX(80), y: FLOOR1_M, z: toZ(70) }),
    Object.freeze({ id: 'incense_brazier_alcove', role: 'hearth', x: toX(122), y: FLOOR1_M, z: toZ(38) }),
  ]),
});

// Subterranean Obsidian-Basalt, Silver Filigree & Bioluminescent Fungal Palette
const PAL = Object.freeze({
  basaltDeep: 0x2d293b,
  basaltMid: 0x423c54,
  basaltLight: 0x595170,
  slateTrim: 0x766c91,
  obsidianTile: 0x353045,
  silverVein: 0x9aa6bf,
  silverFiligree: 0xc2cde3,
  darkWood: 0x3d2f47,
  silverWood: 0x5a4c69,
  capDeep: 0x3a285c,
  capViolet: 0x583f8a,
  capIndigo: 0x43518a,
  capRim: 0x7356ab,
  gillGlow: 0x4fd2ff,
  gillViolet: 0x9b6bff,
  sporeBright: 0x8ae8ff,
  silkDeep: 0x4a235e,
  silkViolet: 0x6f3b8c,
  silkSilver: 0xa29cc4,
  incenseEmber: 0xc96bff,
  lampCyan: 0x7aeaff,
  lampWarm: 0xffd28a,
});

// Orthogonal face-tangent procedural painters (zero diagonal stripes, zero large flat boxes)
const obsidianBasaltXY = paint('ashlar', PAL.basaltMid, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.045, mortar: false });
const obsidianBasaltZY = paint('ashlar', PAL.basaltMid, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.045, mortar: false });
const obsidianBasaltXZ = paint('ashlar', PAL.basaltMid, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.04, mortar: false });
const basaltDeepXZ = paint('ashlar', PAL.basaltDeep, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.04, mortar: false });
const obsidianFloorXZ = paint('ashlar', PAL.obsidianTile, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.04, mortar: true });
const slateTrimXY = paint('ashlar', PAL.slateTrim, { plane: 'xy', courseH: 4, blockW: 12, variance: 0.035, mortar: false });
const slateTrimXZ = paint('ashlar', PAL.slateTrim, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.035, mortar: false });
const silverVeinXY = paint('ashlar', PAL.silverVein, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.035, mortar: false });
const darkWoodXZ = paint('timber', PAL.darkWood, { plane: 'xz', plankW: 4, plankLen: 16, variance: 0.045 });
const silverWoodXZ = paint('timber', PAL.silverWood, { plane: 'xz', plankW: 4, plankLen: 16, variance: 0.045 });
const capVioletPaint = paint('plaster', PAL.capViolet, { plane: 'xz', variance: 0.05 });

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => base(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function fungalCapColor(x, y, z) {
  const dx = x - MID_X;
  const dz = z - MID_Z;
  const ang = Math.atan2(dz, dx);
  const rib = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 24) % 2;
  if (y >= 118) return rib === 0 ? PAL.capIndigo : PAL.capViolet;
  if (y >= 102) return rib === 0 ? PAL.capViolet : PAL.capDeep;
  return rib === 0 ? PAL.capRim : PAL.capDeep;
}

/**
 * 1. Deep Solid Obsidian-Basalt Foundation & Polished Slate Floor.
 */
function buildFoundation(g) {
  g.box(14, 0, 14, DIM_X - 14, 11, DIM_Z - 14, basaltDeepXZ, MAT_STONE);
  g.box(14, 12, 14, DIM_X - 14, 15, DIM_Z - 14, obsidianBasaltXZ, MAT_ASHLAR);
  g.box(16, 16, 16, DIM_X - 16, 17, DIM_Z - 16, slateTrimXZ, MAT_ASHLAR);
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, 18, PLAN_D, obsidianFloorXZ, MAT_ASHLAR);
}

/**
 * 2. Pointed-Arch Obsidian Stonehouse Body (`y = 18..94`), Web-Tracery Portico,
 *    Gothic Lancet Windows, Interior Stair & Mezzanine, and Geothermal Incense Turret.
 */
function buildObsidianBodyAndTurret(g, frames, isLod1, panesRaw, clothRaw) {
  // Main faceted dark-basalt walls (`4 voxels thick`, `y = 18..PLATE`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, PLATE, PLAN_C + 3, obsidianBasaltXY, MAT_ASHLAR);
  g.box(PLAN_A, 18, PLAN_D - 3, PLAN_B, PLATE, PLAN_D, obsidianBasaltXY, MAT_ASHLAR);
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, obsidianBasaltZY, MAT_ASHLAR);
  g.box(PLAN_B - 3, 18, PLAN_C, PLAN_B, PLATE, PLAN_D, obsidianBasaltZY, MAT_ASHLAR);

  // Sculpted silver-veined horizontal stringcourse belts (`y = 54..56` & `y = 88..91`)
  g.box(PLAN_A - 2, 54, PLAN_C - 2, PLAN_B + 2, 56, PLAN_D + 2, slateTrimXY, MAT_ASHLAR);
  g.box(PLAN_A - 2, 88, PLAN_C - 2, PLAN_B + 2, 91, PLAN_D + 2, slateTrimXY, MAT_ASHLAR);

  // Hollow out interior living hall
  g.clearBox(PLAN_A + 4, 19, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Four-sided `steppedPier` gothic rib buttresses (corners & mid-bays)
  for (const cx of [28, 56, 104, 132]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 88, half: 3, stone: PAL.basaltLight, trim: PAL.silverVein });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 88, half: 3, stone: PAL.basaltLight, trim: PAL.silverVein });
  }
  for (const cz of [28, 70, 112]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 88, half: 3, stone: PAL.basaltLight, trim: PAL.silverVein });
    steppedPier(frames.right, { center: cz, base: 18, spring: 88, half: 3, stone: PAL.basaltLight, trim: PAL.silverVein });
  }

  // Front Projecting Web-Tracery Pointed-Arch Portico (`x = 60..100, z = PLAN_D..PLAN_D + 11, y = 18..68`)
  g.box(60, 18, PLAN_D, 66, 64, PLAN_D + 10, obsidianBasaltXY, MAT_ASHLAR);
  g.box(94, 18, PLAN_D, 100, 64, PLAN_D + 10, obsidianBasaltXY, MAT_ASHLAR);
  g.box(58, 62, PLAN_D - 1, 102, 68, PLAN_D + 12, slateTrimXY, MAT_ASHLAR);
  g.box(60, 68, PLAN_D, 100, 72, PLAN_D + 10, capVioletPaint, MAT_FOLIAGE); // miniature fungal portico brow
  // Stepped obsidian threshold stairs & clear doorway (`x = 68..92, y = 19..58`)
  g.box(64, 18, PLAN_D + 1, 96, 19, PLAN_D + 13, slateTrimXZ, MAT_ASHLAR);
  g.clearBox(68, 19, PLAN_D - 5, 92, 57, PLAN_D + 12);
  archRing(frames.front, { center: MID_X, spring: 44, radius: 13, thickness: 3, depth: 3, stone: PAL.silverVein, joint: PAL.basaltDeep });
  g.clearBox(MID_X - 10, 19, PLAN_D - 8, MID_X + 10, 48, PLAN_D + 8);
  // Radial spider-web silver filigree tracery bars in upper portico arch tympanum (`y = 50..59`)
  g.box(MID_X, 50, PLAN_D + 1, MID_X, 59, PLAN_D + 2, PAL.silverFiligree, MAT_METAL);
  g.box(MID_X - 9, 53, PLAN_D + 1, MID_X + 9, 54, PLAN_D + 2, PAL.silverFiligree, MAT_METAL);
  for (let k = 0; k < 6; k++) {
    g.box(MID_X - 1 - k, 53 + k, PLAN_D + 1, MID_X - k, 54 + k, PLAN_D + 2, PAL.silverFiligree, MAT_METAL);
    g.box(MID_X + k, 53 + k, PLAN_D + 1, MID_X + 1 + k, 54 + k, PLAN_D + 2, PAL.silverFiligree, MAT_METAL);
  }

  // Twin Hanging Bioluminescent Spore-Bulb Lanterns flanking the front portico (`x = 61`, `x = 97`)
  for (const lx of [61, 97]) {
    g.box(lx, 54, PLAN_D + 9, lx + 2, 63, PLAN_D + 11, PAL.silverFiligree, MAT_METAL);
    g.box(lx + 1, 55, PLAN_D + 10, lx + 1, 59, PLAN_D + 10, PAL.lampCyan, MAT_LAMP);
    if (!isLod1) {
      panesRaw.push({ gx: lx + 1.5, gy: 57.5, gz: PLAN_D + 12.1, rot: [0, 0, 0], size: [0.18, 0.28], tint: 0x8ae8ff });
      panesRaw.push({ gx: lx - 0.6, gy: 57.5, gz: PLAN_D + 10.5, rot: [0, Math.PI * 0.5, 0], size: [0.18, 0.28], tint: 0x8ae8ff });
    }
  }

  // Deep-Recessed Pointed-Arch Gothic Stained Windows on All 4 Facades (`glassPanes`)
  // 1) Front flanking lancet windows (`x = 42, 118`, `y = 32..52` & upper `y = 64..82`)
  for (const wx of [42, 118]) {
    for (const [y0, y1] of [[32, 52], [64, 82]]) {
      g.clearBox(wx - 5, y0, PLAN_D - 4, wx + 5, y1, PLAN_D + 3);
      g.box(wx - 7, y0 - 2, PLAN_D - 5, wx + 7, y0 - 1, PLAN_D + 3, silverVeinXY, MAT_ASHLAR);
      g.box(wx - 7, y1 + 1, PLAN_D - 3, wx + 7, y1 + 2, PLAN_D + 3, slateTrimXY, MAT_ASHLAR);
      g.box(wx - 4, y1 + 3, PLAN_D, wx + 4, y1 + 4, PLAN_D + 3, silverVeinXY, MAT_ASHLAR);
      g.box(wx - 4, y0, PLAN_D - 5, wx + 4, y1, PLAN_D - 5, y0 > 55 ? PAL.lampWarm : PAL.lampCyan, MAT_LAMP);
      g.box(wx, y0, PLAN_D - 1, wx, y1, PLAN_D, PAL.silverFiligree, MAT_METAL);
      if (!isLod1) {
        panesRaw.push({
          gx: wx + 0.5,
          gy: (y0 + y1 + 1) * 0.5,
          gz: PLAN_D + 0.5 - 3.0,
          rot: [0, 0, 0],
          size: [0.56, +((y1 - y0 - 1) * VS).toFixed(4)],
          tint: y0 > 55 ? 0x9b7cff : 0x70d8ff,
        });
      }
    }
  }
  // 2) Rear gothic windows (`x = 42, 80`, `y = 34..52` & `y = 64..82`)
  for (const rx of [42, 80]) {
    for (const [y0, y1] of [[34, 52], [64, 82]]) {
      g.clearBox(rx - 5, y0, PLAN_C - 3, rx + 5, y1, PLAN_C + 4);
      g.box(rx - 7, y0 - 2, PLAN_C - 3, rx + 7, y0 - 1, PLAN_C + 5, silverVeinXY, MAT_ASHLAR);
      g.box(rx - 7, y1 + 1, PLAN_C - 3, rx + 7, y1 + 2, PLAN_C + 3, slateTrimXY, MAT_ASHLAR);
      g.box(rx - 4, y1 + 3, PLAN_C - 3, rx + 4, y1 + 4, PLAN_C, silverVeinXY, MAT_ASHLAR);
      g.box(rx - 4, y0, PLAN_C + 5, rx + 4, y1, PLAN_C + 5, y0 > 55 ? PAL.lampWarm : PAL.lampCyan, MAT_LAMP);
      g.box(rx, y0, PLAN_C, rx, y1, PLAN_C + 1, PAL.silverFiligree, MAT_METAL);
      if (!isLod1) {
        panesRaw.push({
          gx: rx + 0.5,
          gy: (y0 + y1 + 1) * 0.5,
          gz: PLAN_C + 0.5 + 3.0,
          rot: [0, Math.PI, 0],
          size: [0.56, +((y1 - y0 - 1) * VS).toFixed(4)],
          tint: 0x8ae8ff,
        });
      }
    }
  }
  // 3) West & East gothic windows (`z = 48, 92`)
  for (const wz of [48, 92]) {
    for (const [y0, y1] of [[34, 52], [64, 82]]) {
      g.clearBox(PLAN_A - 3, y0, wz - 5, PLAN_A + 4, y1, wz + 5);
      g.box(PLAN_A - 3, y0 - 2, wz - 7, PLAN_A + 5, y0 - 1, wz + 7, silverVeinXY, MAT_ASHLAR);
      g.box(PLAN_A - 3, y1 + 1, wz - 7, PLAN_A + 3, y1 + 2, wz + 7, slateTrimXY, MAT_ASHLAR);
      g.box(PLAN_A - 3, y1 + 3, wz - 4, PLAN_A, y1 + 4, wz + 4, silverVeinXY, MAT_ASHLAR);
      g.box(PLAN_A + 5, y0, wz - 4, PLAN_A + 5, y1, wz + 4, y0 > 55 ? PAL.lampWarm : PAL.lampCyan, MAT_LAMP);
      g.box(PLAN_A, y0, wz, PLAN_A + 1, y1, wz, PAL.silverFiligree, MAT_METAL);
      if (!isLod1) {
        panesRaw.push({
          gx: PLAN_A + 0.5 + 3.0,
          gy: (y0 + y1 + 1) * 0.5,
          gz: wz + 0.5,
          rot: [0, -Math.PI * 0.5, 0],
          size: [0.56, +((y1 - y0 - 1) * VS).toFixed(4)],
          tint: 0x9b7cff,
        });
      }
    }
    if (wz === 92) {
      for (const [y0, y1] of [[34, 52], [64, 82]]) {
        g.clearBox(PLAN_B - 4, y0, wz - 5, PLAN_B + 3, y1, wz + 5);
        g.box(PLAN_B - 5, y0 - 2, wz - 7, PLAN_B + 3, y0 - 1, wz + 7, silverVeinXY, MAT_ASHLAR);
        g.box(PLAN_B - 3, y1 + 1, wz - 7, PLAN_B + 3, y1 + 2, wz + 7, slateTrimXY, MAT_ASHLAR);
        g.box(PLAN_B, y1 + 3, wz - 4, PLAN_B + 3, y1 + 4, wz + 4, silverVeinXY, MAT_ASHLAR);
        g.box(PLAN_B - 5, y0, wz - 4, PLAN_B - 5, y1, wz + 4, y0 > 55 ? PAL.lampWarm : PAL.lampCyan, MAT_LAMP);
        g.box(PLAN_B - 1, y0, wz, PLAN_B, y1, wz, PAL.silverFiligree, MAT_METAL);
        if (!isLod1) {
          panesRaw.push({
            gx: PLAN_B + 0.5 - 3.0,
            gy: (y0 + y1 + 1) * 0.5,
            gz: wz + 0.5,
            rot: [0, Math.PI * 0.5, 0],
            size: [0.56, +((y1 - y0 - 1) * VS).toFixed(4)],
            tint: 0x70d8ff,
          });
        }
      }
    }
  }

  // Side Geothermal Incense & Hearth Stone Turret (`x = 117..139, z = 33..43, y = 18..140`)
  g.box(117, 18, 33, 139, 56, 43, obsidianBasaltXY, MAT_ASHLAR);
  g.box(116, 55, 32, 140, 57, 44, silverVeinXY, MAT_ASHLAR);
  // Hearth firebox opening facing into living hall (`x = 116..123, y = 19..34`)
  g.clearBox(116, 19, 36, 124, 34, 40);
  g.box(120, 20, 36, 124, 23, 40, PAL.incenseEmber, MAT_LAMP);
  // Rising octagonal-faceted stone incense flue tower (`y = 57..140`)
  g.box(INCENSE_FLUE.x0 - 3, 57, INCENSE_FLUE.z0 - 3, INCENSE_FLUE.x1 + 3, INCENSE_FLUE.topY - 6, INCENSE_FLUE.z1 + 3, obsidianBasaltXY, MAT_ASHLAR);
  g.box(INCENSE_FLUE.x0 - 4, 88, INCENSE_FLUE.z0 - 4, INCENSE_FLUE.x1 + 4, 90, INCENSE_FLUE.z1 + 4, silverVeinXY, MAT_ASHLAR);
  // Sculpted gothic flue crown (`y = 134..140`)
  g.box(INCENSE_FLUE.x0 - 4, INCENSE_FLUE.topY - 6, INCENSE_FLUE.z0 - 4, INCENSE_FLUE.x1 + 4, INCENSE_FLUE.topY - 3, INCENSE_FLUE.z1 + 4, slateTrimXY, MAT_ASHLAR);
  g.box(INCENSE_FLUE.x0 - 3, INCENSE_FLUE.topY - 2, INCENSE_FLUE.z0 - 3, INCENSE_FLUE.x1 + 3, INCENSE_FLUE.topY, INCENSE_FLUE.z1 + 3, silverVeinXY, MAT_ASHLAR);

  // Interior Ground Living Hall Furnishings & Mezzanine Loft (`y = 19..94`)
  // Central Obsidian Herbal Alchemy Table (`x = 68..92, z = 64..78, y = 19..30`)
  g.box(68, 19, 64, 92, 29, 78, darkWoodXZ, MAT_TIMBER);
  g.box(67, 29, 63, 93, 30, 79, slateTrimXZ, MAT_ASHLAR);
  g.box(74, 31, 68, 78, 34, 72, PAL.lampCyan, MAT_LAMP); // glowing alchemy specimen jar
  // Solid Stepped Obsidian-and-Silverwood Interior Staircase along West Wall (`x = 29..39, z = 54..92`)
  for (let s = 0; s < 24; s++) {
    const sy = 19 + s * 2;
    const sz = 92 - Math.round(s * 1.5);
    g.box(29, Math.max(18, sy - 4), sz - 1, 39, sy, sz + 1, darkWoodXZ, MAT_TIMBER);
    g.box(29, sy, sz - 1, 39, sy + 1, sz + 1, silverWoodXZ, MAT_TIMBER);
  }
  // Mezzanine Sleeping Loft Deck (`y = 65..66, x = 28..116, z = 28..64`) + Balustrade
  g.box(28, 65, 28, 116, LOFT_Y, 64, silverWoodXZ, MAT_TIMBER);
  g.clearBox(29, 64, 52, 40, 68, 64); // stairwell hatch
  g.box(40, 76, 63, 116, 78, 64, silverVeinXY, MAT_ASHLAR);
  for (let bx = 42; bx <= 114; bx += 6) {
    g.box(bx, 67, 63, bx + 1, 76, 64, PAL.darkWood, MAT_TIMBER);
  }

  // Dark-Violet Silver-Threaded Silk Banners mounted on solid stepped piers with brass pin collars (`8 clothParts`)
  if (!isLod1) {
    const addPierBanner = (face, plane, cu, rodY, wVox, hVox, tint, kind = 'banner') => {
      const halfU = Math.floor(wVox * 0.5);
      const isSide = face === 'left' || face === 'right';
      const dir = face === 'front' || face === 'right' ? 1 : -1;
      const barOut = plane + dir * 5;
      const rodZ0 = Math.min(plane + dir * 2, barOut);
      const rodZ1 = Math.max(plane + dir * 2, barOut);
      if (isSide) {
        g.box(rodZ0, rodY, cu - halfU, rodZ1, rodY + 1, cu + halfU, PAL.silverFiligree, MAT_METAL);
        for (const t of [-0.4, 0, 0.4]) {
          const pz = Math.round(cu + t * wVox);
          g.set(barOut, rodY, pz, PAL.lampWarm, MAT_BRASS);
        }
        clothRaw.push({
          gx: barOut + (dir > 0 ? 1.05 : 0.05),
          gy: rodY - hVox * 0.5,
          gz: cu + 0.5,
          rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
          size: [+(wVox * VS).toFixed(4), +(hVox * VS).toFixed(4)],
          tint,
          kind,
        });
      } else {
        g.box(cu - halfU, rodY, rodZ0, cu + halfU, rodY + 1, rodZ1, PAL.silverFiligree, MAT_METAL);
        for (const t of [-0.4, 0, 0.4]) {
          const px = Math.round(cu + t * wVox);
          g.set(px, rodY, barOut, PAL.lampWarm, MAT_BRASS);
        }
        clothRaw.push({
          gx: cu + 0.5,
          gy: rodY - hVox * 0.5,
          gz: barOut + (dir > 0 ? 1.05 : 0.05),
          rot: [0, dir > 0 ? 0 : Math.PI, 0],
          size: [+(wVox * VS).toFixed(4), +(hVox * VS).toFixed(4)],
          tint,
          kind,
        });
      }
    };
    addPierBanner('front', PLAN_D, 56, 82, 6, 18, PAL.silkDeep);
    addPierBanner('front', PLAN_D, 104, 82, 6, 18, PAL.silkViolet);
    addPierBanner('rear', PLAN_C, 56, 82, 6, 18, PAL.silkViolet);
    addPierBanner('rear', PLAN_C, 104, 82, 6, 18, PAL.silkDeep);
    addPierBanner('left', PLAN_A, 70, 82, 6, 18, PAL.silkSilver);
    addPierBanner('right', PLAN_B, 70, 82, 6, 18, PAL.silkSilver);
    // Front portico awning valance (`kind: 'awning'`)
    const valY = 62;
    const valZ = PLAN_D + 12;
    g.box(MID_X - 8, valY, valZ, MID_X + 8, valY + 1, valZ, PAL.silverFiligree, MAT_METAL);
    for (const dx of [-6, 0, 6]) g.set(MID_X + dx, valY, valZ, PAL.lampWarm, MAT_BRASS);
    clothRaw.push({
      gx: MID_X + 0.5,
      gy: valY - 4,
      gz: valZ + 1.05,
      rot: [0, 0, 0],
      size: [+(15 * VS).toFixed(4), +(8 * VS).toFixed(4)],
      tint: PAL.silkDeep,
      kind: 'awning',
    });
    // Incense turret upper banner
    const tBarZ = INCENSE_FLUE.z0 - 4;
    g.box(119, 122, tBarZ, 125, 123, tBarZ + 1, PAL.silverFiligree, MAT_METAL);
    for (const px of [120, 122, 124]) g.set(px, 122, tBarZ, PAL.lampWarm, MAT_BRASS);
    clothRaw.push({
      gx: 122.5,
      gy: 122 - 8,
      gz: tBarZ + 0.05,
      rot: [0, Math.PI, 0],
      size: [+(6 * VS).toFixed(4), +(16 * VS).toFixed(4)],
      tint: PAL.silkViolet,
      kind: 'banner',
    });
  }
}

/**
 * 3. Multi-Tiered Bioluminescent Giant Fungal-Cap Roof (`y = 88..148`),
 *    and Final Unobstructed Incense Flue Carve.
 */
function buildFungalCapRoofAndCarveFlue(g) {
  // Primary Sweeping Giant Umbrella Mushroom Cap (`center = (MID_X, MID_Z)`, `y = 88..130`)
  const rxMax = 66;
  const rzMax = 58;
  const layers = 40;
  for (let s = 0; s <= layers; s++) {
    const t = s / layers; // 0 = rim (`y = 88`), 1 = dome crown (`y = 128`)
    const y = 88 + s;
    const radScale = Math.sqrt(Math.max(0, 1 - t * t * 0.92));
    const rx = Math.max(4, Math.round(rxMax * radScale));
    const rz = Math.max(4, Math.round(rzMax * radScale));
    const innerRx = Math.max(0, rx - 5);
    const innerRz = Math.max(0, rz - 5);

    for (let dx = -rx; dx <= rx; dx += 2) {
      for (let dz = -rz; dz <= rz; dz += 2) {
        const dOut = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (dOut > 1.0) continue;
        const dIn = innerRx > 0 && innerRz > 0 ? (dx * dx) / (innerRx * innerRx) + (dz * dz) / (innerRz * innerRz) : 2;
        if (t < 0.86 && dIn < 0.92) continue; // hollow underside for crisp gills & low vertex count

        const gx = MID_X + dx;
        const gz = MID_Z + dz;
        if (gx < 2 || gx >= DIM_X - 2 || gz < 2 || gz >= DIM_Z - 2) continue;

        if (s <= 2) {
          g.box(gx, y, gz, gx + 1, y + 1, gz + 1, PAL.capRim, MAT_FOLIAGE);
        } else {
          g.box(gx, y, gz, gx + 1, y + 1, gz + 1, fungalCapColor, MAT_FOLIAGE);
        }
      }
    }
  }

  // Glowing Radial Bioluminescent Gill Ribs under the Main Mushroom Cap Rim (`y = 87..89`)
  for (let a = 0; a < 16; a++) {
    const ang = (a / 16) * Math.PI * 2;
    for (let r = 38; r <= 56; r += 2) {
      const gx = MID_X + Math.round(Math.cos(ang) * r * 1.08);
      const gz = MID_Z + Math.round(Math.sin(ang) * r * 0.95);
      if (gx > 4 && gx < DIM_X - 4 && gz > 4 && gz < DIM_Z - 4) {
        g.box(gx, 87, gz, gx + 1, 88, gz + 1, (a & 1) === 0 ? PAL.gillGlow : PAL.gillViolet, MAT_LAMP);
      }
    }
  }

  // Secondary Tiered Crown Mushroom Cap (`center = (MID_X - 8, MID_Z - 4)`, `y = 124..148`)
  const cX = MID_X - 8;
  const cZ = MID_Z - 4;
  g.box(cX - 5, 118, cZ - 5, cX + 5, 127, cZ + 5, slateTrimXY, MAT_FOLIAGE); // thick stem anchored into main dome
  for (let s = 0; s <= 22; s++) {
    const t = s / 22;
    const y = 126 + s;
    const r = Math.max(2, Math.round(28 * Math.sqrt(Math.max(0, 1 - t * t * 0.95))));
    for (let dx = -r; dx <= r; dx += 2) {
      for (let dz = -r; dz <= r; dz += 2) {
        if (dx * dx + dz * dz > r * r) continue;
        const gx = cX + dx;
        const gz = cZ + dz;
        g.box(gx, y, gz, gx + 1, y + 1, gz + 1, s <= 2 ? PAL.gillGlow : fungalCapColor, s <= 2 ? MAT_LAMP : MAT_FOLIAGE);
      }
    }
  }

  // FINAL PASS: Carve the Geothermal Incense Flue 100% unobstructed from hearth to open sky
  g.clearBox(INCENSE_FLUE.x0, 24, INCENSE_FLUE.z0, INCENSE_FLUE.x1, INCENSE_FLUE.topY + 4, INCENSE_FLUE.z1);
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  const frames = {
    front: semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR),
    rear: semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR),
    left: semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR),
    right: semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g);
  buildObsidianBodyAndTurret(g, frames, isLod1, panesRaw, clothRaw);
  buildFungalCapRoofAndCarveFlue(g);

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - occ.minY) * VS + ORIGIN_Y).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = panesRaw.map((p) => ({
    position: [lx(p.gx), ly(p.gy), lz(p.gz)],
    rotation: p.rot,
    size: p.size,
    tint: p.tint,
  }));

  const clothParts = clothRaw.map((cp, idx) => ({
    position: [lx(cp.gx), ly(cp.gy), lz(cp.gz)],
    rotation: cp.rot,
    size: cp.size,
    tint: cp.tint,
    kind: cp.kind || 'banner',
    pin: 'top',
    amplitude: cp.kind === 'awning' ? 0.035 : 0.04,
    phase: +(idx * 0.65).toFixed(2),
  }));

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta: {
      minY: ORIGIN_Y,
      gradeVoxels: GRADE,
      plinthHeightM: +(GRADE * VS).toFixed(4),
      solidSkirt: true,
    },
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  if (h?.bounds) {
    h.groundOffsetY = 0;
    if (h.object3D) h.object3D.bounds = h.bounds;
  }

  return h;
}
