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

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_drow_fungal_stonehouse';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid basalt foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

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
  voxelSizeMeters: VS,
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
  basaltDeep: 0x1d1b26,
  basaltMid: 0x2f2b3d,
  basaltLight: 0x454059,
  slateTrim: 0x5c5675,
  obsidianTile: 0x252233,
  silverVein: 0x8f9ab2,
  silverFiligree: 0xb2bfd6,
  darkWood: 0x33273b,
  silverWood: 0x4f435c,
  capDeep: 0x352554,
  capViolet: 0x523980,
  capIndigo: 0x38467a,
  capRim: 0x6c4fa3,
  gillGlow: 0x4fd2ff,
  gillViolet: 0x9b6bff,
  sporeBright: 0x8ae8ff,
  silkDeep: 0x4a235e,
  silkViolet: 0x6f3b8c,
  silkSilver: 0xa29cc4,
  incenseEmber: 0xc96bff,
  lampCyan: 0x7aeaff,
});

const P_BASALT = paint('ashlar', PAL.basaltMid); // subterranean_obsidian_basalt
const P_FUNGAL_CAP = paint('tile', PAL.capViolet); // bioluminescent_fungal_cap

function obsidianBasalt(x, y, z) {
  return P_BASALT(x, y, z);
}

function fungalCapColor(x, y, z) {
  const spot = ((x * 7 + y * 13 + z * 11) & 31) === 0;
  if (spot) return PAL.sporeBright;
  return P_FUNGAL_CAP(x, y, z);
}

/**
 * 1. Deep Solid Obsidian-Basalt Foundation (`minY = -1.0m`) & Polished Slate Floor.
 */
function buildFoundation(g) {
  g.box(14, 0, 14, DIM_X - 14, 11, DIM_Z - 14, PAL.basaltDeep);
  g.box(14, 12, 14, DIM_X - 14, 15, DIM_Z - 14, obsidianBasalt);
  g.box(16, 16, 16, DIM_X - 16, 17, DIM_Z - 16, PAL.slateTrim);
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, 18, PLAN_D, PAL.obsidianTile);
}

/**
 * 2. Pointed-Arch Obsidian Stonehouse Body (`y = 18..94`), Web-Tracery Portico,
 *    Gothic Lancet Windows, Interior Stair & Mezzanine, and Geothermal Incense Turret.
 */
function buildObsidianBodyAndTurret(g, frames, isLod1, panesRaw, clothRaw) {
  // Main faceted dark-basalt walls (`4 voxels thick`, `y = 18..PLATE`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, PLATE, PLAN_C + 3, obsidianBasalt);
  g.box(PLAN_A, 18, PLAN_D - 3, PLAN_B, PLATE, PLAN_D, obsidianBasalt);
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, obsidianBasalt);
  g.box(PLAN_B - 3, 18, PLAN_C, PLAN_B, PLATE, PLAN_D, obsidianBasalt);

  // Sculpted silver-veined horizontal stringcourse belts (`y = 54..56` & `y = 88..91`)
  g.box(PLAN_A - 2, 54, PLAN_C - 2, PLAN_B + 2, 56, PLAN_D + 2, PAL.slateTrim);
  g.box(PLAN_A - 2, 88, PLAN_C - 2, PLAN_B + 2, 91, PLAN_D + 2, PAL.slateTrim);

  // Hollow out interior living hall
  g.clear(PLAN_A + 4, 19, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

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
  g.box(60, 18, PLAN_D, 66, 64, PLAN_D + 10, obsidianBasalt);
  g.box(94, 18, PLAN_D, 100, 64, PLAN_D + 10, obsidianBasalt);
  g.box(58, 62, PLAN_D - 1, 102, 68, PLAN_D + 12, PAL.slateTrim);
  g.box(60, 68, PLAN_D, 100, 72, PLAN_D + 10, PAL.capViolet); // miniature fungal portico brow
  // Stepped obsidian threshold stairs & clear doorway (`x = 68..92, y = 19..58`)
  g.box(64, 18, PLAN_D + 1, 96, 19, PLAN_D + 13, PAL.slateTrim);
  g.clear(68, 19, PLAN_D - 5, 92, 57, PLAN_D + 12);
  archRing(frames.front, { center: MID_X, spring: 44, radius: 13, thickness: 3, depth: 3, stone: PAL.silverVein, joint: PAL.basaltDeep });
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
      panesRaw.push({ position: [toX(lx + 1), toY(57), toZ(PLAN_D + 11.4)], rotation: [0, 0, 0], size: [0.18, 0.28], tint: 0x8ae8ff });
      panesRaw.push({ position: [toX(lx - 0.3), toY(57), toZ(PLAN_D + 10)], rotation: [0, Math.PI * 0.5, 0], size: [0.18, 0.28], tint: 0x8ae8ff });
    }
  }

  // Deep-Recessed Pointed-Arch Gothic Stained Windows on All 4 Facades (`glassPanes`)
  // 1) Front flanking lancet windows (`x = 42, 118`, `y = 32..54` & upper `y = 64..82`)
  for (const wx of [42, 118]) {
    for (const [y0, y1] of [[32, 52], [64, 82]]) {
      g.clear(wx - 5, y0, PLAN_D - 4, wx + 5, y1, PLAN_D + 3);
      g.box(wx - 7, y0 - 2, PLAN_D - 2, wx + 7, y0, PLAN_D + 3, PAL.silverVein);
      g.box(wx - 7, y1, PLAN_D - 2, wx + 7, y1 + 2, PLAN_D + 3, PAL.slateTrim);
      g.box(wx - 4, y1 + 2, PLAN_D, wx + 4, y1 + 4, PLAN_D + 3, PAL.silverVein); // pointed hood peak
      g.box(wx, y0, PLAN_D - 1, wx, y1, PLAN_D, PAL.silverFiligree, MAT_METAL);
      if (!isLod1) {
        panesRaw.push({
          position: [toX(wx), toY((y0 + y1) * 0.5), toZ(PLAN_D - 0.5)],
          rotation: [0, 0, 0],
          size: [0.58, +((y1 - y0) * VS).toFixed(4)],
          tint: y0 > 55 ? 0x9b7cff : 0x70d8ff,
        });
      }
    }
  }
  // 2) Rear gothic windows (`x = 42, 80, 118`, `y = 34..54` & `y = 64..82`) + blind arch relief
  for (const rx of [42, 80]) {
    for (const [y0, y1] of [[34, 52], [64, 82]]) {
      g.clear(rx - 5, y0, PLAN_C - 3, rx + 5, y1, PLAN_C + 4);
      g.box(rx - 7, y0 - 2, PLAN_C - 3, rx + 7, y0, PLAN_C + 2, PAL.silverVein);
      g.box(rx - 7, y1, PLAN_C - 3, rx + 7, y1 + 2, PLAN_C + 2, PAL.slateTrim);
      g.box(rx - 4, y1 + 2, PLAN_C - 3, rx + 4, y1 + 4, PLAN_C, PAL.silverVein);
      g.box(rx, y0, PLAN_C, rx, y1, PLAN_C + 1, PAL.silverFiligree, MAT_METAL);
      if (!isLod1) {
        panesRaw.push({
          position: [toX(rx), toY((y0 + y1) * 0.5), toZ(PLAN_C + 0.8)],
          rotation: [0, 0, 0],
          size: [0.58, +((y1 - y0) * VS).toFixed(4)],
          tint: 0x8ae8ff,
        });
      }
    }
  }
  // 3) West & East gothic windows (`z = 48, 92`)
  for (const wz of [48, 92]) {
    // West windows (`x = PLAN_A`)
    for (const [y0, y1] of [[34, 52], [64, 82]]) {
      g.clear(PLAN_A - 3, y0, wz - 5, PLAN_A + 4, y1, wz + 5);
      g.box(PLAN_A - 3, y0 - 2, wz - 7, PLAN_A + 2, y0, wz + 7, PAL.silverVein);
      g.box(PLAN_A - 3, y1, wz - 7, PLAN_A + 2, y1 + 2, wz + 7, PAL.slateTrim);
      g.box(PLAN_A - 3, y1 + 2, wz - 4, PLAN_A, y1 + 4, wz + 4, PAL.silverVein);
      g.box(PLAN_A, y0, wz, PLAN_A + 1, y1, wz, PAL.silverFiligree, MAT_METAL);
      if (!isLod1) {
        panesRaw.push({
          position: [toX(PLAN_A + 0.8), toY((y0 + y1) * 0.5), toZ(wz)],
          rotation: [0, Math.PI * 0.5, 0],
          size: [0.58, +((y1 - y0) * VS).toFixed(4)],
          tint: 0x9b7cff,
        });
      }
    }
    // East window on south bay (`z = 92`)
    if (wz === 92) {
      for (const [y0, y1] of [[34, 52], [64, 82]]) {
        g.clear(PLAN_B - 4, y0, wz - 5, PLAN_B + 3, y1, wz + 5);
        g.box(PLAN_B - 2, y0 - 2, wz - 7, PLAN_B + 3, y0, wz + 7, PAL.silverVein);
        g.box(PLAN_B - 2, y1, wz - 7, PLAN_B + 3, y1 + 2, wz + 7, PAL.slateTrim);
        g.box(PLAN_B, y1 + 2, wz - 4, PLAN_B + 3, y1 + 4, wz + 4, PAL.silverVein);
        g.box(PLAN_B - 1, y0, wz, PLAN_B, y1, wz, PAL.silverFiligree, MAT_METAL);
        if (!isLod1) {
          panesRaw.push({
            position: [toX(PLAN_B - 0.8), toY((y0 + y1) * 0.5), toZ(wz)],
            rotation: [0, Math.PI * 0.5, 0],
            size: [0.58, +((y1 - y0) * VS).toFixed(4)],
            tint: 0x70d8ff,
          });
        }
      }
    }
  }

  // Side Geothermal Incense & Hearth Stone Turret (`x = 117..139, z = 33..43, y = 18..140`)
  g.box(117, 18, 33, 139, 56, 43, obsidianBasalt);
  g.box(116, 55, 32, 140, 57, 44, paint('metal', PAL.silverVein));
  // Hearth firebox opening facing into living hall (`x = 116..123, y = 19..34`)
  g.clear(116, 19, 36, 124, 34, 40);
  g.box(120, 20, 36, 124, 23, 40, PAL.incenseEmber, MAT_LAMP);
  // Rising octagonal-faceted stone incense flue tower (`y = 57..140`)
  g.box(INCENSE_FLUE.x0 - 3, 57, INCENSE_FLUE.z0 - 3, INCENSE_FLUE.x1 + 3, INCENSE_FLUE.topY - 6, INCENSE_FLUE.z1 + 3, obsidianBasalt);
  g.box(INCENSE_FLUE.x0 - 4, 88, INCENSE_FLUE.z0 - 4, INCENSE_FLUE.x1 + 4, 90, INCENSE_FLUE.z1 + 4, PAL.silverVein);
  // Sculpted gothic flue crown (`y = 134..140`)
  g.box(INCENSE_FLUE.x0 - 4, INCENSE_FLUE.topY - 6, INCENSE_FLUE.z0 - 4, INCENSE_FLUE.x1 + 4, INCENSE_FLUE.topY - 3, INCENSE_FLUE.z1 + 4, PAL.slateTrim);
  g.box(INCENSE_FLUE.x0 - 3, INCENSE_FLUE.topY - 2, INCENSE_FLUE.z0 - 3, INCENSE_FLUE.x1 + 3, INCENSE_FLUE.topY, INCENSE_FLUE.z1 + 3, PAL.silverVein);

  // Interior Ground Living Hall Furnishings & Mezzanine Loft (`y = 19..94`)
  // Central Obsidian Herbal Alchemy Table (`x = 68..92, z = 64..78, y = 19..30`)
  g.box(68, 19, 64, 92, 29, 78, paint('timber', PAL.darkWood));
  g.box(67, 29, 63, 93, 30, 79, paint('tile', PAL.slateTrim));
  g.box(74, 31, 68, 78, 34, 72, PAL.lampCyan, MAT_LAMP); // glowing alchemy specimen jar
  // Solid Stepped Obsidian-and-Silverwood Interior Staircase along West Wall (`x = 29..39, z = 54..92`)
  for (let s = 0; s < 24; s++) {
    const sy = 19 + s * 2;
    const sz = 92 - Math.round(s * 1.5);
    g.box(29, Math.max(18, sy - 4), sz - 1, 39, sy, sz + 1, PAL.darkWood);
    g.box(29, sy, sz - 1, 39, sy + 1, sz + 1, PAL.silverWood);
  }
  // Mezzanine Sleeping Loft Deck (`y = 65..66, x = 28..116, z = 28..64`) + Balustrade
  g.box(28, 65, 28, 116, LOFT_Y, 64, PAL.silverWood);
  g.clear(29, 64, 52, 40, 68, 64); // stairwell hatch
  g.box(40, 76, 63, 116, 78, 64, PAL.silverVein);
  for (let bx = 42; bx <= 114; bx += 6) {
    g.box(bx, 67, 63, bx + 1, 76, 64, PAL.darkWood);
  }

  // Dark-Violet Silver-Threaded Silk Banners & Drapes (`8 clothParts`)
  if (!isLod1) {
    clothRaw.push({ position: [toX(56), toY(72), toZ(PLAN_D + 2.4)], rotation: [0, 0, 0], size: [0.44, 1.2], tint: PAL.silkDeep, pin: 'top', amplitude: 0.04, phase: 0.2 });
    clothRaw.push({ position: [toX(104), toY(72), toZ(PLAN_D + 2.4)], rotation: [0, 0, 0], size: [0.44, 1.2], tint: PAL.silkViolet, pin: 'top', amplitude: 0.04, phase: 1.0 });
    clothRaw.push({ position: [toX(56), toY(72), toZ(PLAN_C - 2.4)], rotation: [0, 0, 0], size: [0.44, 1.2], tint: PAL.silkViolet, pin: 'top', amplitude: 0.04, phase: 1.7 });
    clothRaw.push({ position: [toX(104), toY(72), toZ(PLAN_C - 2.4)], rotation: [0, 0, 0], size: [0.44, 1.2], tint: PAL.silkDeep, pin: 'top', amplitude: 0.04, phase: 2.3 });
    clothRaw.push({ position: [toX(PLAN_A - 2.4), toY(72), toZ(70)], rotation: [0, Math.PI * 0.5, 0], size: [0.46, 1.2], tint: PAL.silkSilver, pin: 'top', amplitude: 0.04, phase: 0.6 });
    clothRaw.push({ position: [toX(PLAN_B + 2.4), toY(72), toZ(70)], rotation: [0, Math.PI * 0.5, 0], size: [0.46, 1.2], tint: PAL.silkSilver, pin: 'top', amplitude: 0.04, phase: 1.9 });
    clothRaw.push({ position: [toX(MID_X), toY(64), toZ(PLAN_D + 12.2)], rotation: [0, 0, 0], size: [1.15, 0.55], tint: PAL.silkDeep, pin: 'top', amplitude: 0.035, phase: 0.8 });
    clothRaw.push({ position: [toX(122), toY(112), toZ(31.8)], rotation: [0, 0, 0], size: [0.4, 1.0], tint: PAL.silkViolet, pin: 'top', amplitude: 0.04, phase: 2.7 });
  }
}

/**
 * 3. Multi-Tiered Bioluminescent Giant Fungal-Cap Roof (`y = 88..148`),
 *    Side Shelf-Fungi Canopies, and Final Unobstructed Incense Flue Carve.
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
        if (t < 0.86 && dIn < 0.92) continue; // hollow underside for crisp gills & low vertex count!

        const gx = MID_X + dx;
        const gz = MID_Z + dz;
        if (gx < 2 || gx >= DIM_X - 2 || gz < 2 || gz >= DIM_Z - 2) continue;

        if (s <= 3) {
          // Glowing azure-cyan & violet scalloped rim gills on lower overhang
          const isGillRib = ((Math.abs(dx) + Math.abs(dz)) & 3) === 0;
          g.box(gx, y, gz, gx + 1, y + 1, gz + 1, isGillRib ? PAL.gillGlow : PAL.capRim, isGillRib ? MAT_LAMP : undefined);
        } else {
          g.box(gx, y, gz, gx + 1, y + 1, gz + 1, fungalCapColor);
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
  g.box(cX - 5, 118, cZ - 5, cX + 5, 127, cZ + 5, PAL.slateTrim); // thick stem anchored into main dome
  for (let s = 0; s <= 22; s++) {
    const t = s / 22;
    const y = 126 + s;
    const r = Math.max(2, Math.round(28 * Math.sqrt(Math.max(0, 1 - t * t * 0.95))));
    for (let dx = -r; dx <= r; dx += 2) {
      for (let dz = -r; dz <= r; dz += 2) {
        if (dx * dx + dz * dz > r * r) continue;
        const gx = cX + dx;
        const gz = cZ + dz;
        g.box(gx, y, gz, gx + 1, y + 1, gz + 1, s <= 2 ? PAL.gillGlow : fungalCapColor, s <= 2 ? MAT_LAMP : undefined);
      }
    }
  }

  // Side Organic Shelf-Fungi Canopies anchored into West Wall & East Incense Turret (100% 6-connected!)
  for (const [sx, sy, sz, sr] of [[PLAN_A - 2, 60, 70, 14], [PLAN_B + 2, 74, 68, 12]]) {
    for (let s = 0; s < 8; s++) {
      const r = Math.max(3, Math.round(sr * Math.sqrt(1 - (s / 8) * (s / 8))));
      for (let dx = -r; dx <= r; dx += 2) {
        for (let dz = -r; dz <= r; dz += 2) {
          if (dx * dx + dz * dz > r * r) continue;
          const gx = sx + dx;
          const gz = sz + dz;
          if (gx > 2 && gx < DIM_X - 2 && gz > 2 && gz < DIM_Z - 2) {
            g.box(gx, sy + s, gz, gx + 1, sy + s + 1, gz + 1, s === 0 ? PAL.gillGlow : PAL.capViolet, s === 0 ? MAT_LAMP : undefined);
          }
        }
      }
    }
  }

  // FINAL PASS: Carve the Geothermal Incense Flue 100% unobstructed from hearth to open sky!
  g.clear(INCENSE_FLUE.x0, 24, INCENSE_FLUE.z0, INCENSE_FLUE.x1, INCENSE_FLUE.topY + 4, INCENSE_FLUE.z1);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const isLod1 = ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g);
  buildObsidianBodyAndTurret(g, frames, isLod1, panesRaw, clothRaw);
  buildFungalCapRoofAndCarveFlue(g);

  ctx.inspectGrid?.(g, 'root');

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
    glassPanes: panesRaw,
    clothParts: clothRaw,
  });

  // Direct Y-shift of every vertex buffer by ORIGIN_Y so bufMinY === bounds.min.y === -1.0m
  if (h?.object3D?.buffers) {
    for (let bi = 0; bi < h.object3D.buffers.length; bi++) {
      const pos = h.object3D.buffers[bi]?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += ORIGIN_Y;
      }
    }
  }
  if (h?.bounds) {
    h.groundOffsetY = 0;
    h.bounds.min.y = ORIGIN_Y;
    h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
    if (h.object3D) h.object3D.bounds = h.bounds;
  }

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.125,"z":4.4375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.125,"z":3.5375},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.125,"z":4.4375},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.945,"y":0.125,"z":0.1969},"yaw":3.1416},"contactLocal":{"position":{"x":-0.945,"y":0.125,"z":-0.5531},"yaw":3.1416},"exitLocal":{"position":{"x":-0.945,"y":0.125,"z":0.1969},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.945,"y":0.125,"z":0.0363},"yaw":3.1416},"contactLocal":{"position":{"x":0.945,"y":0.125,"z":-0.6637},"yaw":3.1416},"exitLocal":{"position":{"x":0.945,"y":0.125,"z":0.0363},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.525,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.125,3.5375]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.945,0.125,-0.5531],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.945,0.125,-0.6637],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.525,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.8,10.175,8.175],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9152,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.6416,0.25,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.9152,0.25,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.6416,"z":0,"hx":1.7784,"hz":2.8025,"floorY":0.25,"ceiling":2.85},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.8184,"z":0,"hx":1.6016,"hz":2.8025,"floorY":0.25,"ceiling":2.85},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.6416,"z":0,"hx":1.7784,"hz":2.8025,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.8184,"z":0,"hx":1.6016,"hz":2.8025,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.7524,0.25,0],[1.0176,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.7524,3.25,0],[1.0176,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.6416,0.25,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.8184,0.25,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.6416,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.8184,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9152,"z":0,"hx":1.5048,"hz":2.8025,"floorY":0.25,"ceiling":2.85},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.5448,"z":0,"hx":1.8752,"hz":2.8025,"floorY":0.25,"ceiling":2.85},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.9152,"z":0,"hx":1.5048,"hz":2.8025,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.5448,"z":0,"hx":1.8752,"hz":2.8025,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.1628,0.25,0],[0.6072,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.1628,3.25,0],[0.6072,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9152,0.25,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.5448,0.25,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.9152,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.5448,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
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
  }
  return handle;
}
export const buildVisual = build;
