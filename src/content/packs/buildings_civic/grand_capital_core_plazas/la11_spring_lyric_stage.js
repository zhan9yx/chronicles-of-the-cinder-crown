/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la11_spring_lyric_stage.js
 * Session 4 LA11 Seat 4 Dedicated Mastercraft Architecture Module:
 * `c9_cap_wb_spring_lyric_stage` (Spring-Channel Acoustic Lyric Stage / 清泉吟唱台)
 *
 * Whitebirch Woodland Acoustic Amphitheater & Luthier Pavilion:
 *  1. Grounded Celadon-Moss Stone Plinth (`minY = -0.875m`) with curved amphitheater steps,
 *     central ceremonial ivory bridge, and cleanly carved recessed dry-masonry spring-channel
 *     basin cavities (`interiorMeta.waterBasins` — zero baked water voxels or water planes).
 *  2. Open-Air White Marble & Silver-Birch Ribbed Acoustic Shell Dome (`y = 58..148`) arching
 *     over the walkable recital stage and conductor dais, crowned with emerald-leaf shingle
 *     scales and a sculpted silver-birch lyre finial.
 *  3. Four-Sided Deep Architectural Relief: carved ivory-marble colonnade piers (`steppedPier`),
 *     pierced stone balustrades, triumphal birch-vine arches (`archRing`), arched carved
 *     mullioned windows (`glassPanes`), hanging sea-glass eave lanterns, and emerald-cream
 *     Whitebirch festival banners (`clothParts`).
 *  4. Walkable 2-Story Backstage Luthier & Instrument Hall (`z = 18..76`) linked directly to
 *     the recital stage via a wide central backstage portal, with an upper luthier loft and
 *     clean interior staircase (`interiorMeta.rooms`, `storyHeightsMeters`, `plan`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_wb_spring_lyric_stage';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid grounded celadon-stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 176;
const DIM_Y = 156;
const DIM_Z = 168;

const PLAN_A = 20;
const PLAN_B = 156;
const PLAN_C = 18;
const PLAN_D = 128;
const STAGE_BACK_Z = 74;
const MID_X = 88;
const PLATE = 92;

const FLOOR_1_Y = 20; // 0.375m elevated acoustic recital stage deck
const FLOOR_2_Y = 56; // 2F luthier & instrument loft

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
  name: '清泉吟唱台',
  nameEn: 'Spring-Channel Acoustic Lyric Stage',
  capitalKey: 'whitebirch',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 28 / 16,
  doorH: 40 / 16,
});

const FLOOR1_M = +((FLOOR_1_Y - GRADE) * VS).toFixed(4);
const FLOOR2_M = +((FLOOR_2_Y - GRADE) * VS).toFixed(4);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4);

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const WATER_BASINS = Object.freeze([
  Object.freeze({
    id: 'front_spring_reflecting_basin_west',
    kind: 'recessed_spring_channel',
    floorY: toY(11),
    rimY: toY(16),
    waterLevelY: toY(14.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(32), y: toY(11), z: toZ(136) }),
      max: Object.freeze({ x: toX(74), y: toY(16), z: toZ(150) }),
    }),
    spout: Object.freeze({ x: toX(53), y: toY(18), z: toZ(135) }),
  }),
  Object.freeze({
    id: 'front_spring_reflecting_basin_east',
    kind: 'recessed_spring_channel',
    floorY: toY(11),
    rimY: toY(16),
    waterLevelY: toY(14.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(102), y: toY(11), z: toZ(136) }),
      max: Object.freeze({ x: toX(144), y: toY(16), z: toZ(150) }),
    }),
    spout: Object.freeze({ x: toX(123), y: toY(18), z: toZ(135) }),
  }),
  Object.freeze({
    id: 'west_flank_spring_channel',
    kind: 'recessed_spring_channel',
    floorY: toY(11),
    rimY: toY(16),
    waterLevelY: toY(14.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(8), y: toY(11), z: toZ(54) }),
      max: Object.freeze({ x: toX(17), y: toY(16), z: toZ(114) }),
    }),
    spout: Object.freeze({ x: toX(18), y: toY(18), z: toZ(84) }),
  }),
  Object.freeze({
    id: 'east_flank_spring_channel',
    kind: 'recessed_spring_channel',
    floorY: toY(11),
    rimY: toY(16),
    waterLevelY: toY(14.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(159), y: toY(11), z: toZ(54) }),
      max: Object.freeze({ x: toX(168), y: toY(16), z: toZ(114) }),
    }),
    spout: Object.freeze({ x: toX(158), y: toY(18), z: toZ(84) }),
  }),
]);

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([FLOOR1_M, FLOOR2_M]),
  rooms: Object.freeze([
    'acoustic_shell_recital_stage_deck',
    'conductor_podium_and_amphitheater_apron',
    'backstage_dressing_and_instrument_hall_1f',
    'whitebirch_luthier_acoustic_loft_2f',
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ floor: 0, x: 88, z: 108, tag: 'lyric_conductor_lectern', reservedOnly: true }),
    Object.freeze({ floor: 0, x: 46, z: 42, tag: 'harp_and_lute_instrument_racks', reservedOnly: true }),
    Object.freeze({ floor: 1, x: 118, z: 44, tag: 'luthier_soundboard_workbench', reservedOnly: true }),
  ]),
  waterBasins: WATER_BASINS,
  doorClearanceMeters: Object.freeze({ width: 28 / 16, height: 40 / 16 }),
  doorBaseY: FLOOR1_M,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A) * VS).toFixed(4),
    +((PLAN_D - PLAN_C) * VS).toFixed(4),
  ]),
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040403,
    base | 0x060504,
    base | 0x030302,
  ];
}

function stoneBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.9));
  return (x, y, z) => {
    const bandY = Math.floor(y / 16);
    const blk = Math.floor((x + (bandY & 1) * 9) / 18) + Math.floor(z / 18);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function solidBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(x / 18) + Math.floor(y / 16) + Math.floor(z / 18)) & 1];
}

function makeMaterials() {
  return {
    plinthDark: paint('ashlar', 0x5e6d63), // celadon_moss_plinth
    plinthMid: paint('ashlar', 0x738478), // dressed_celadon_stone
    plinthTrim: paint('ashlar', 0x98aa9c), // carved_plinth_trim
    marble: paint('ashlar', 0xe8ece4), // white_marble_masonry
    ivory: paint('plaster', 0xf4f7f1), // sculpted_ivory_marble
    celadon: paint('ashlar', 0xc2d0be), // celadon_limestone
    birchBark: paint('plaster', 0xdce3d8), // silver_birch_bark
    birchWood: paint('timber', 0xb9ae99), // silver_birch_wood
    timberDark: paint('timber', 0x7a6a55), // dark_luthier_timber
    roofMain: paint('tile', 0x2d6e4e), // emerald_leaf_shingle
    roofAlt: paint('tile', 0x3c8660), // sunlit_emerald_shingle
    roofRidge: paint('tile', 0x87b892), // celadon_ridge_tile
    moss: paint('thatch', 0x4e7c48), // woodland_moss
    silverBronze: paint('metal', 0xaec9c2), // silvered_bronze
    metalDark: paint('metal', 0x465b57), // patinated_metal
    moonGlow: paint('glaze', 0xb9f7e4), // seaglass_moon_glow
    lanternGlow: paint('glaze', 0xffe6a3), // warm_stage_lantern
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
      }
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

// Stamp a carved arched Whitebirch mullioned window + sea-glass pane
function stampBirchWindow(g, stamp, toWorld, side, u, vBase, halfW, height, m, panes, isFar) {
  const a = toWorld(u - halfW, vBase, -6);
  const b = toWorld(u + halfW, vBase + height - 1, 3);
  stamp(u - halfW - 2, vBase - 2, 1, u + halfW + 2, vBase + height + 1, 3, m.ivory);
  clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  // Projecting marble sill & emerald-leaf drip hood
  stamp(u - halfW - 3, vBase - 2, 1, u + halfW + 3, vBase - 1, 4, m.plinthTrim);
  stamp(u - halfW - 3, vBase + height + 1, 1, u + halfW + 3, vBase + height + 2, 4, m.roofAlt);
  if (!isFar) {
    stamp(u, vBase, -1, u, vBase + height - 1, 0, m.birchWood);
    const barV = vBase + Math.floor(height * 0.54);
    stamp(u - halfW, barV, -1, u + halfW, barV, 0, m.birchWood);
  }
  const gp = toWorld(u, vBase + height * 0.5, 0);
  panes.push({
    gx: gp[0],
    gy: gp[1],
    gz: gp[2],
    rot: side ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    size: [(halfW * 2) * VS, height * VS],
    tint: 0xcbf2e6,
  });
}

// Stamp carved pierced stone balustrade in wallFrame coordinates
function stampPiercedBalustrade(g, stamp, toWorld, u0, u1, vBase, m) {
  const a = toWorld(u0, vBase + 2, -2);
  const b = toWorld(u1, vBase + 9, 2);
  clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  stamp(u0, vBase, -1, u1, vBase + 1, 2, m.ivory);
  stamp(u0, vBase + 9, -1, u1, vBase + 11, 2, m.ivory);
  for (let u = u0 + 2; u <= u1 - 2; u += 4) {
    stamp(u, vBase + 2, 0, u + 1, vBase + 8, 1, m.celadon);
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. SOLID GROUNDED CELADON STONE PLINTH & DRY SPRING BASIN CAVITIES (`y = 0..20`)
  // =========================================================================
  // Deep grounded foundation (`y = 0..14`, minY = -0.875m)
  fillRegion(g, 6, 0, 12, 170, GRADE, 154, m.plinthDark);
  // Stepped terrace rim (`y = 14..16`) enclosing the spring channel basins
  fillRegion(g, 6, GRADE, 12, 170, 16, 154, m.plinthMid);
  // Elevated main stage & backstage hall podium (`y = 16..20`)
  fillRegion(g, PLAN_A, 16, PLAN_C, PLAN_B, FLOOR_1_Y, PLAN_D + 6, m.marble);

  // Carve CLEAN dry-masonry spring channel basin cavities (NO water voxels!)
  // Front reflecting basins flanking the central stage entry bridge (`x = 75..101`)
  clearRegion(g, 32, 11, 136, 74, 17, 150);
  clearRegion(g, 102, 11, 136, 144, 17, 150);
  // West & East flank spring channels
  clearRegion(g, 8, 11, 54, 17, 17, 114);
  clearRegion(g, 159, 11, 54, 168, 17, 114);
  // Carved stone basin rims & celadon lotus water spouts
  for (const sx of [53, 123]) {
    fillRegion(g, sx - 3, 16, 133, sx + 3, 20, 136, m.celadon);
    fillRegion(g, sx - 1, 17, 135, sx + 1, 18, 138, m.silverBronze, MAT_METAL);
  }
  for (const [sx, dir] of [[18, -1], [158, 1]]) {
    fillRegion(g, sx - 1, 16, 81, sx + 1, 20, 87, m.celadon);
    fillRegion(g, sx + dir, 17, 83, sx + dir * 3, 18, 85, m.silverBronze, MAT_METAL);
  }

  // Central Ceremonial Ivory Stage Bridge & Curved Front Amphitheater Steps (`x = 74..102`, `z = 128..156`)
  fillRegion(g, 75, 14, 132, 101, 16, 154, m.ivory);
  for (let st = 0; st < 3; st += 1) {
    const sy = 16 + st * 1.5;
    const zEnd = 136 - st * 3;
    const halfW = 14 + st * 4;
    fillRegion(g, MID_X - halfW, Math.floor(sy), 128, MID_X + halfW, Math.ceil(sy), zEnd, m.ivory);
  }
  // Rear musician entry steps (`z = 12..18`)
  for (let st = 0; st < 3; st += 1) {
    fillRegion(g, MID_X - 16, GRADE + st * 2, PLAN_C - 6 + st * 2, MID_X + 16, GRADE + st * 2 + 1, PLAN_C, m.ivory);
  }

  // =========================================================================
  // 2. BACKSTAGE 2-STORY LUTHIER & DRESSING HALL (`z = 18..74`, `y = 20..92`)
  // =========================================================================
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_C, PLAN_B, PLATE, STAGE_BACK_Z, m.marble);
  // Carve hollow walkable 1F dressing/instrument hall & 2F luthier loft
  clearRegion(g, PLAN_A + 6, FLOOR_1_Y + 1, PLAN_C + 6, PLAN_B - 6, PLATE - 1, STAGE_BACK_Z - 6);
  // 2F Luthier Loft Floor Slab (`y = 54..56`)
  fillRegion(g, PLAN_A + 6, FLOOR_2_Y - 2, PLAN_C + 6, PLAN_B - 6, FLOOR_2_Y, STAGE_BACK_Z - 6, m.birchWood);
  // Interior Silver-Birch Staircase tucked along Rear-West wall (`x = 28..38`)
  for (let st = 0; st < 18; st += 1) {
    const sy = FLOOR_1_Y + 1 + st * 2;
    const sz = PLAN_C + 8 + st * 2;
    fillRegion(g, PLAN_A + 7, sy, sz, PLAN_A + 17, sy + 1, sz + 2, m.birchWood);
  }
  clearRegion(g, PLAN_A + 7, FLOOR_2_Y - 2, PLAN_C + 28, PLAN_A + 17, FLOOR_2_Y + 1, PLAN_C + 48);

  // Wide Central Backstage-to-Stage Arched Portal (`z = STAGE_BACK_Z`, `x = 74..102`)
  clearRegion(g, MID_X - 14, FLOOR_1_Y + 1, STAGE_BACK_Z - 6, MID_X + 14, 46, STAGE_BACK_Z + 2);
  for (let dx = -13; dx <= 13; dx += 1) {
    const topArc = Math.floor(Math.sqrt(Math.max(0, 14 * 14 - dx * dx)));
    clearRegion(g, MID_X + dx, 46, STAGE_BACK_Z - 6, MID_X + dx, 46 + topArc, STAGE_BACK_Z + 2);
  }
  // Curved Wooden Acoustic Resonance Screen flanking stage back-wall (`z = 75..78`)
  for (let sx = PLAN_A + 10; sx <= PLAN_B - 10; sx += 6) {
    if (sx > MID_X - 16 && sx < MID_X + 16) continue;
    fillRegion(g, sx, FLOOR_1_Y + 1, STAGE_BACK_Z + 1, sx + 2, 74, STAGE_BACK_Z + 4, m.birchWood);
  }

  // =========================================================================
  // 3. OPEN-AIR COLONNADE STAGE PAVILION (`z = 74..128`, `y = 20..92`)
  // =========================================================================
  // Warm birchwood acoustic stage deck inlay (`y = 20`)
  fillRegion(g, PLAN_A + 8, FLOOR_1_Y, STAGE_BACK_Z + 2, PLAN_B - 8, FLOOR_1_Y, PLAN_D - 4, m.birchWood);
  // Subtle raised central conductor dais (`y = 21..22`, walkable!)
  fillRegion(g, MID_X - 14, FLOOR_1_Y + 1, 102, MID_X + 14, FLOOR_1_Y + 2, 118, m.ivory);

  // Side colonnade walls (`x = PLAN_A..PLAN_A+5` & `PLAN_B-5..PLAN_B`, `z = 74..128`) with open side stage arches
  fillRegion(g, PLAN_A, FLOOR_1_Y, STAGE_BACK_Z, PLAN_A + 5, PLATE, PLAN_D, m.marble);
  fillRegion(g, PLAN_B - 5, FLOOR_1_Y, STAGE_BACK_Z, PLAN_B, PLATE, PLAN_D, m.marble);
  // Front proscenium frame wall (`z = PLAN_D-5..PLAN_D`, `y = 20..92`) — central acoustic arch carved wide open!
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_D - 5, PLAN_B, PLATE, PLAN_D, m.marble);
  // Carve wide open front acoustic stage proscenium opening (`x = 50..126`, `y = 21..82`)
  clearRegion(g, MID_X - 38, FLOOR_1_Y + 1, PLAN_D - 6, MID_X + 38, 60, PLAN_D + 4);
  for (let dx = -37; dx <= 37; dx += 1) {
    const topArc = Math.floor(Math.sqrt(Math.max(0, 38 * 38 - dx * dx)) * 0.68);
    clearRegion(g, MID_X + dx, 60, PLAN_D - 6, MID_X + dx, 60 + topArc, PLAN_D + 4);
  }
  // Carved ivory-and-silver proscenium arch ring framing the grand acoustic shell opening
  for (let dx = -42; dx <= 42; dx += 1) {
    const inner = Math.abs(dx) < 38 ? Math.floor(Math.sqrt(Math.max(0, 38 * 38 - dx * dx)) * 0.68) : 0;
    const outer = Math.floor(Math.sqrt(Math.max(0, 42 * 42 - dx * dx)) * 0.72);
    const isKey = Math.abs(dx) <= 3;
    const col = isKey ? m.silverBronze : Math.abs(dx) % 6 <= 1 ? m.celadon : m.ivory;
    fillRegion(g, MID_X + dx, 60 + inner, PLAN_D - 3, MID_X + dx, 60 + outer, PLAN_D + (isKey ? 4 : 3), col, isKey ? MAT_METAL : 1);
  }

  // =========================================================================
  // 4. FOUR-SIDED ARCHITECTURAL RELIEF (`front`, `rear`, `left`, `right`)
  // =========================================================================
  // --- 4A. FRONT (`+z`, `z = PLAN_D`) ---
  {
    const stamp = wallFrame(g, 'front', PLAN_D);
    const toWorld = (u, v, d) => [u, v, PLAN_D + d];
    stamp(PLAN_A + 2, 14, -1, PLAN_B - 2, 19, 3, m.plinthTrim);
    // 4 Fluted ivory marble proscenium colonnade piers (`steppedPier`)
    for (const pu of [PLAN_A + 6, 46, 130, PLAN_B - 6]) {
      steppedPier(stamp, { center: pu, base: 20, spring: 58, half: 4, stone: m.ivory, trim: m.celadon });
      steppedPier(stamp, { center: pu, base: 58, spring: 90, half: 4, stone: m.marble, trim: m.ivory });
    }
    // Flanking front colonnade bays (`x = 30..42` & `134..146`): pierced stone balustrades + hanging sea-glass lanterns
    stampPiercedBalustrade(g, stamp, toWorld, 30, 42, 21, m);
    stampPiercedBalustrade(g, stamp, toWorld, 134, 146, 21, m);
    for (const lu of [36, 140]) {
      // Recessed lyre-crest gallery niches on 2F front wings
      stamp(lu - 6, 62, 1, lu + 6, 84, 3, m.ivory);
      clearRegion(g, lu - 4, 65, PLAN_D - 2, lu + 4, 81, PLAN_D + 3);
      stamp(lu - 2, 67, -1, lu + 2, 79, 1, m.silverBronze, MAT_METAL); // relief silver lyre frame
      stamp(lu - 1, 71, 0, lu + 1, 75, 2, m.moonGlow, MAT_LAMP);
      // Hanging eave lantern over 1F wing bay
      stamp(lu, 48, 2, lu, 54, 4, m.metalDark, MAT_METAL);
      stamp(lu - 1, 45, 2, lu + 1, 48, 4, m.lanternGlow, MAT_LAMP);
    }
    // Upper continuous carved birch-leaf cornice (`v = 88..94`)
    stamp(PLAN_A + 1, 89, 1, PLAN_B - 1, 92, 5, m.ivory);
    stamp(PLAN_A + 1, 93, 1, PLAN_B - 1, 93, 5, m.roofAlt);
    for (let u = PLAN_A + 8; u <= PLAN_B - 8; u += 6) {
      stamp(u - 1, 86, 2, u + 1, 89, 5, m.celadon);
    }
    // 2 Whitebirch Emerald-Cream Festival Banners (`clothParts`) flanking proscenium
    for (const bu of [46, 130]) {
      stamp(bu - 3, 58, 2, bu + 3, 59, 5, m.silverBronze, MAT_METAL);
      clothRaw.push({
        gx: bu,
        gy: 45,
        gz: PLAN_D + 5,
        rot: [0, 0, 0],
        size: [8 * VS, 22 * VS],
        tint: 0x3a8f6e,
        pin: 'top',
        amplitude: 0.055,
      });
    }
  }

  // --- 4B. REAR (`-z`, `z = PLAN_C`) ---
  {
    const stamp = wallFrame(g, 'rear', PLAN_C);
    const toWorld = (u, v, d) => [u, v, PLAN_C - d];
    stamp(PLAN_A + 2, 14, -1, PLAN_B - 2, 19, 3, m.plinthTrim);
    for (const pu of [PLAN_A + 6, 60, 116, PLAN_B - 6]) {
      steppedPier(stamp, { center: pu, base: 20, spring: 58, half: 4, stone: m.ivory, trim: m.celadon });
      steppedPier(stamp, { center: pu, base: 58, spring: 90, half: 4, stone: m.marble, trim: m.ivory });
    }
    // Walkable Rear Musician Arched Portal (`u = MID_X`)
    clearRegion(g, MID_X - 14, FLOOR_1_Y + 1, PLAN_C - 6, MID_X + 14, 42, PLAN_C + 6);
    for (let dx = -13; dx <= 13; dx += 1) {
      const topArc = Math.floor(Math.sqrt(Math.max(0, 14 * 14 - dx * dx)));
      clearRegion(g, MID_X + dx, 42, PLAN_C - 6, MID_X + dx, 42 + topArc, PLAN_C + 6);
    }
    archRing(stamp, {
      center: MID_X,
      spring: 42,
      radius: 14,
      thickness: 4,
      depth: 6,
      stone: m.ivory,
      joint: m.plinthMid,
      key: m.silverBronze,
    });
    // Rear 1F & 2F carved mullioned windows (`glassPanes`)
    for (const wu of [42, 134]) {
      stampBirchWindow(g, stamp, toWorld, false, wu, 27, 7, 22, m, panes, isFar);
      stampBirchWindow(g, stamp, toWorld, false, wu, 64, 7, 18, m, panes, isFar);
    }
    stampBirchWindow(g, stamp, toWorld, false, MID_X, 64, 9, 18, m, panes, isFar);
    // Mid-belt & upper cornice
    stamp(PLAN_A + 1, 56, 1, PLAN_B - 1, 58, 4, m.ivory);
    stamp(PLAN_A + 1, 89, 1, PLAN_B - 1, 92, 5, m.ivory);
    stamp(PLAN_A + 1, 93, 1, PLAN_B - 1, 93, 5, m.roofAlt);
    for (let u = PLAN_A + 8; u <= PLAN_B - 8; u += 6) {
      stamp(u - 1, 54, 2, u + 1, 56, 4, m.celadon);
      stamp(u - 1, 86, 2, u + 1, 89, 5, m.celadon);
    }
  }

  // --- 4C. LEFT (`-x`, `x = PLAN_A`) & RIGHT (`+x`, `x = PLAN_B`) ---
  for (const [face, plane, sign] of [
    ['left', PLAN_A, -1],
    ['right', PLAN_B, 1],
  ]) {
    const stamp = wallFrame(g, face, plane);
    const toWorld = (u, v, d) => [plane + sign * d, v, u];
    stamp(PLAN_C + 2, 14, -1, PLAN_D - 2, 19, 3, m.plinthTrim);
    for (const pu of [PLAN_C + 6, 56, 76, 102, PLAN_D - 6]) {
      steppedPier(stamp, { center: pu, base: 20, spring: 58, half: 4, stone: m.ivory, trim: m.celadon });
      steppedPier(stamp, { center: pu, base: 58, spring: 90, half: 4, stone: m.marble, trim: m.ivory });
    }
    // Backstage hall flank windows (`z = 38`, 1F & 2F)
    stampBirchWindow(g, stamp, toWorld, true, 38, 27, 7, 22, m, panes, isFar);
    stampBirchWindow(g, stamp, toWorld, true, 38, 64, 7, 18, m, panes, isFar);

    // Stage-wing open colonnade arches (`z = 89, 114`) with pierced stone balustrades & hanging eave lanterns
    for (const au of [89, 114]) {
      const a0 = toWorld(au - 8, 21, -6);
      const b0 = toWorld(au + 8, 48, 4);
      clearRegion(g, a0[0], a0[1], a0[2], b0[0], b0[1], b0[2]);
      archRing(stamp, {
        center: au,
        spring: 48,
        radius: 8,
        thickness: 3,
        depth: 6,
        stone: m.ivory,
        joint: m.plinthMid,
        key: m.roofRidge,
      });
      stampPiercedBalustrade(g, stamp, toWorld, au - 8, au + 8, 21, m);
      // Upper arched clerestory opening above colonnade
      stampBirchWindow(g, stamp, toWorld, true, au, 65, 6, 17, m, panes, isFar);
    }
    // Mid-belt & upper cornice + eave lanterns
    stamp(PLAN_C + 1, 56, 1, PLAN_D - 1, 58, 4, m.ivory);
    stamp(PLAN_C + 1, 89, 1, PLAN_D - 1, 92, 5, m.ivory);
    stamp(PLAN_C + 1, 93, 1, PLAN_D - 1, 93, 5, m.roofAlt);
    for (let u = PLAN_C + 8; u <= PLAN_D - 8; u += 6) {
      stamp(u - 1, 54, 2, u + 1, 56, 4, m.celadon);
      stamp(u - 1, 86, 2, u + 1, 89, 5, m.celadon);
    }
    // 2 Hanging Whitebirch banners (`clothParts`) per flank
    for (const bu of [56, 102]) {
      stamp(bu - 3, 58, 2, bu + 3, 59, 5, m.silverBronze, MAT_METAL);
      clothRaw.push({
        gx: plane + sign * 5,
        gy: 45,
        gz: bu,
        rot: [0, Math.PI * 0.5, 0],
        size: [8 * VS, 22 * VS],
        tint: 0xdceee3,
        pin: 'top',
        amplitude: 0.055,
      });
    }
  }

  // =========================================================================
  // 5. ACOUSTIC SHELL DOME & EMERALD-LEAF SHINGLED BACKSTAGE ROOF (`y = 93..150`)
  // =========================================================================
  // 5A. Curved Emerald-Leaf Pitched Roof over Backstage Luthier Hall (`z = 14..78`)
  for (let tier = 0; tier < 34; tier += 1) {
    const ry = PLATE + 1 + tier;
    const inset = Math.floor(tier * 1.15);
    const z0 = PLAN_C - 4 + inset;
    const z1 = STAGE_BACK_Z + 4 - Math.floor(inset * 0.45);
    const x0 = PLAN_A - 4 + Math.floor(inset * 0.65);
    const x1 = PLAN_B + 4 - Math.floor(inset * 0.65);
    if (z1 <= z0 + 4 || x1 <= x0 + 6) break;
    const col = tier % 4 === 0 ? m.roofRidge : tier % 2 === 0 ? m.roofAlt : m.roofMain;
    fillRegion(g, x0, ry, z0, x1, ry, z0 + 3, col);
    fillRegion(g, x0, ry, z1 - 3, x1, ry, z1, col);
    fillRegion(g, x0, ry, z0, x0 + 3, ry, z1, col);
    fillRegion(g, x1 - 3, ry, z0, x1, ry, z1, col);
  }

  // 5B. White Marble & Silver-Birch Ribbed Acoustic Shell Half-Dome over Stage (`z = 74..130`, `y = 93..138`)
  const domeRx = 68;
  const domeRz = 54;
  const domeH = 44;
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    const scale = Math.cos(t * Math.PI * 0.48);
    const rx = Math.max(4, Math.round(domeRx * scale));
    const rz = Math.max(4, Math.round(domeRz * scale));
    const y = PLATE + 1 + dy;
    for (let dz = 0; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm <= 1.0 && norm >= 0.84) {
          const ang = Math.atan2(dz, dx);
          const isRib = Math.abs(Math.sin(ang * 6)) < 0.14;
          const isInner = norm < 0.91;
          const col = isRib ? m.ivory : isInner ? m.birchWood : dy % 5 === 0 ? m.roofRidge : m.roofMain;
          g.set(MID_X + dx, y, STAGE_BACK_Z + dz, col(MID_X + dx, y, STAGE_BACK_Z + dz), 1);
        }
      }
    }
  }
  // Sculpted Silver-Birch Lyre Crown Finial atop Acoustic Shell Summit (`y = 136..152`)
  fillRegion(g, MID_X - 7, 136, STAGE_BACK_Z - 4, MID_X + 7, 139, STAGE_BACK_Z + 8, m.ivory);
  for (const s of [-1, 1]) {
    fillRegion(g, MID_X + s * 6, 139, STAGE_BACK_Z + 1, MID_X + s * 8, 148, STAGE_BACK_Z + 3, m.silverBronze, MAT_METAL);
    fillRegion(g, MID_X + s * 4, 148, STAGE_BACK_Z + 1, MID_X + s * 7, 151, STAGE_BACK_Z + 3, m.silverBronze, MAT_METAL);
  }
  fillRegion(g, MID_X - 6, 149, STAGE_BACK_Z + 1, MID_X + 6, 150, STAGE_BACK_Z + 3, m.silverBronze, MAT_METAL);
  fillRegion(g, MID_X - 2, 141, STAGE_BACK_Z + 1, MID_X + 2, 146, STAGE_BACK_Z + 3, m.moonGlow, MAT_LAMP);

  // Required inspection hook for facadeSurvey verification
  ctx.inspectGrid?.(g, 'root');

  // =========================================================================
  // 6. COORDINATE CONVERSION & FINALIZE WITH INTERIOR / GLASS / CLOTH
  // =========================================================================
  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([toX(p.gx), toY(p.gy), toZ(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xcbf2e6,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([toX(cp.gx), toY(cp.gy), toZ(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: +(idx * 0.77).toFixed(2),
      })
    )
  );

  const halfWM = +((DIM_X * VS) * 0.5).toFixed(4);
  const halfDM = +((DIM_Z * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}
