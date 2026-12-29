/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/la30_run_dwarven_furnace_ruin.js
 * LA30 Seat 3 Dedicated Mastercraft Architecture Module:
 * `c10_run_dwarven_furnace_ruin` (Collapsed Dwarven Blast-Furnace Ruin / 矮人古代熔炉废墟遗迹)
 *
 * Signature Ancient Dwarven Basalt, Verdigris Bronze & Vitrified Slag Foundry Ruin Architecture:
 *  1. Grounded Cyclopean Basalt Plinth & Dry-Carved Quenching Trough (STRICTLY ZERO BAKED WATER
 *     VOXELS): 16-cell (-1.00m) solid dark-basalt foundation skirt with zero ground-offset drift on
 *     both LOD0 and LOD1 (`bufMinY = bounds.min.y = -1.00m`, `groundOffsetY = 0`), cracked flagstone
 *     smelting courtyard overgrown with red mountain moss and wild turf, fallen ashlar rubble, and
 *     an East-side dry-carved basalt quenching stone trough beside a chipped stone anvil (exact
 *     `floorY`, `rimY`, inlet and outlet registered in `spec.waterBasin` and
 *     `interiorMeta.waterBasins`).
 *  2. Fractured Towering Dwarven Blast Furnace & True Vertical Unobstructed Flue: battered dark-
 *     basalt and iron-hooped ancient smelter anchored at the rear hall, lined with dark-violet
 *     vitrified slag and faint dying embers, carrying a continuous 6x6 unobstructed vertical hollow
 *     flue straight through the jagged broken chimney crown (+9.75m), registered in
 *     `interiorMeta.facilities.hearths`.
 *  3. Four-Facade Angular Dwarven Stonework, Corroded Bronze Manifolds & Broken Roof Trusses:
 *     projecting front trapezoidal pylon portico, rear bellows-house & twin verdigris-bronze
 *     blast manifolds, side ore-chute & pipe buttresses, heavy horizontal basalt belt courses,
 *     stepped corner piers (`steppedPier`), recessed iron-grated foundry windows & relic sconces
 *     (`glassPanes`), and tattered clan banner remnants (`clothParts`, strictly `pin: 'top'`).
 *  4. Walkable Two-Level Ruined Foundry Interior: 1F smelting hall with anvil, quenching trough,
 *     and blast furnace mouth connected via a solid 6-connected battered stone staircase to the
 *     surviving 2F bronze-railed ore-charging catwalk.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives, zero baked water voxels, empty `kineticParts`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_run_dwarven_furnace_ruin';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid basalt foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 188;
const DIM_Z = 176;

const A = 32;
const B = 184;
const C = 32;
const D = 140;
const MID_X = 108;
const MID_Z = 86;

const FLOOR1_Y = 20; // +0.25m cracked basalt smelting floor
const CATWALK_Y = 74; // +3.625m surviving 2F ore-charging catwalk
const PLATE_Y = 112; // +6.00m jagged ruined parapet wall height
const FURNACE_TOP_Y = 172; // +9.75m fractured blast-furnace chimney crown

// East-front dry-carved basalt quenching trough (STRICTLY ZERO BAKED WATER VOXELS)
const QUENCH_TROUGH = Object.freeze({
  x0: 138,
  x1: 168,
  z0: 102,
  z1: 118,
  floorY: 19, // +0.1875m
  rimY: 26, // +0.625m
});

// Ancient dwarven basalt, verdigris bronze, vitrified violet slag & mountain moss palette
const PAL = Object.freeze({
  basaltDeep: 0x2d3038,
  basaltA: 0x3e424d,
  basaltB: 0x333640,
  basaltTrim: 0x5d6270,
  rubbleStone: 0x525663,
  brickCharred: 0x5c3b36,
  slagViolet: 0x4f355c,
  slagBright: 0x734987,
  ironRusted: 0x473a38,
  ironDark: 0x2b2d33,
  bronzeRust: 0x8f6b40,
  verdigris: 0x4d7d70,
  mossRed: 0x8a423b,
  mossGreen: 0x4c6e42,
  tatterCrimson: 0x7d3638,
  tatterOchre: 0x9c7c4e,
  emberGlow: 0xff6b24,
  sconceAmber: 0xe8a848,
});

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const waterBasinDescriptor = Object.freeze({
  id: 'dwarven_ruin_basalt_quenching_trough',
  bakedWaterVoxels: false,
  minX: toLocalX(QUENCH_TROUGH.x0 + 2),
  maxX: toLocalX(QUENCH_TROUGH.x1 - 1),
  minZ: toLocalZ(QUENCH_TROUGH.z0 + 2),
  maxZ: toLocalZ(QUENCH_TROUGH.z1 - 1),
  floorY: toLocalY(QUENCH_TROUGH.floorY),
  rimY: toLocalY(QUENCH_TROUGH.rimY),
  suggestedWaterSurfaceY: toLocalY(QUENCH_TROUGH.rimY - 2),
  inlet: Object.freeze({
    x: toLocalX(QUENCH_TROUGH.x0 + 3),
    y: toLocalY(QUENCH_TROUGH.rimY + 1),
    z: toLocalZ(Math.floor((QUENCH_TROUGH.z0 + QUENCH_TROUGH.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toLocalX(QUENCH_TROUGH.x1 - 3),
    y: toLocalY(QUENCH_TROUGH.floorY + 1),
    z: toLocalZ(Math.floor((QUENCH_TROUGH.z0 + QUENCH_TROUGH.z1) / 2)),
  }),
});

const hearthFacilities = Object.freeze([
  Object.freeze({
    id: 'ancient_dwarven_blast_furnace_hearth',
    room: 'ruined_smelting_hall_1f',
    fireboxCenter: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1_Y + 8), z: toLocalZ(60) }),
    flueBounds: Object.freeze({
      minX: toLocalX(MID_X - 3),
      maxX: toLocalX(MID_X + 2),
      minZ: toLocalZ(56),
      maxZ: toLocalZ(61),
      baseY: toLocalY(FLOOR1_Y + 4),
      topY: toLocalY(FURNACE_TOP_Y + 2),
    }),
    openToSky: true,
  }),
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 1021,
  name: '古熔炉废址',
  nameEn: 'Collapsed Dwarven Blast-Furnace Ruin',
  lore: '崩裂半截的玄武岩古高炉内壁凝结暗紫矿渣，生锈铜管与残存石砧掩映在荒草红苔与碎砖之中。',
  category: 'building',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  massingTopology: 'courtyard_compound',
  stories: 2,
  doorClearWidthM: 2.5,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: FURNACE_TOP_Y,
  plan: Object.freeze([A, B, C, D]),
  waterBasin: waterBasinDescriptor,
  tags: Object.freeze(['ancient_ruins', 'dwarven_furnace', 'basalt_ruin', 'smelting_hearth']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([3.375, 2.375]),
  plan: Object.freeze({
    minX: toLocalX(A + 5),
    maxX: toLocalX(B - 5),
    minZ: toLocalZ(C + 5),
    maxZ: toLocalZ(D - 5),
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    plate: PLATE_Y,
  }),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  facilities: Object.freeze({
    hearths: hearthFacilities,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ruined_smelting_hall_1f',
      name: '一层残破玄武岩熔炼大厅',
      floor: 1,
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(CATWALK_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze([
        'fractured_basalt_blast_furnace_with_true_flue',
        'vitrified_violet_slag_crusts',
        'dry_carved_basalt_quenching_trough',
        'chipped_stone_anvil_and_stone_staircase',
      ]),
    }),
    Object.freeze({
      id: 'ore_charging_catwalk_2f',
      name: '二层残存青铜护栏投料栈桥',
      floor: 2,
      floorY: toLocalY(CATWALK_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['verdigris_bronze_balustrade', 'collapsed_roof_iron_trusses', 'furnace_charging_chute']),
    }),
  ]),
});

// Semantic material surface craft (1-voxel native sampling):
// stone_masonry: basalt*, rubbleStone, brickCharred, slag*; forged_metal: iron*, bronzeRust, verdigris; foliage_moss: moss*
const SURF = Object.freeze({
  basaltDeep: paint('ashlar', PAL.basaltDeep),
  basaltA: paint('ashlar', PAL.basaltA),
  basaltB: paint('ashlar', PAL.basaltB),
  basaltTrim: paint('ashlar', PAL.basaltTrim),
  rubbleStone: paint('ashlar', PAL.rubbleStone),
  brickCharred: paint('ashlar', PAL.brickCharred),
  slagViolet: paint('glaze', PAL.slagViolet),
  slagBright: paint('glaze', PAL.slagBright),
  ironRusted: paint('metal', PAL.ironRusted),
  ironDark: paint('metal', PAL.ironDark),
  bronzeRust: paint('metal', PAL.bronzeRust),
  verdigris: paint('metal', PAL.verdigris),
  mossRed: paint('fur', PAL.mossRed),
  mossGreen: paint('fur', PAL.mossGreen),
});

const LA30_MAT_MAP = new Map([
  [SURF.basaltA, 'ashlar'],
  [SURF.basaltB, 'ashlar'],
  [SURF.basaltDeep, 'stone'],
  [SURF.basaltTrim, 'ashlar'],
  [SURF.rubbleStone, 'stone'],
  [SURF.bronzeRust, 'brass'],
  [SURF.verdigris, 'brass'],
  [SURF.ironRusted, 'iron'],
  [SURF.ironDark, 'iron'],
  [SURF.slagViolet, 'stone'],
  [SURF.slagBright, 'stone'],
  [SURF.mossGreen, 'foliage'],
  [PAL.emberGlow, 'emissive_rune'],
  [PAL.sconceAmber, 'emissive_rune'],
]);

function inferLa30Mat(col) {
  return LA30_MAT_MAP.get(col) ?? 'stone';
}

function box(g, x0, x1, y0, y1, z0, z1, col, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const isFn = typeof col === 'function';
  const rawMat = mat ?? inferLa30Mat(col);
  const resolvedMat = rawMat === 'emissive_lamp' ? 'emissive_rune' : rawMat;
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, isFn ? col(x, y, z) : col, resolvedMat);
      }
    }
  }
}

function clearBox(g, x0, x1, y0, y1, z0, z1) {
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

function basaltTone(x, y, z) {
  const course = Math.floor(y / 6);
  const block = Math.floor((x + z + (course % 2) * 4) / 9);
  const h = (course * 29 + block * 17) & 7;
  if (h === 0) return SURF.basaltTrim(x, y, z);
  if (h === 1) return SURF.mossRed(x, y, z);
  if (h < 5) return SURF.basaltA(x, y, z);
  return SURF.basaltB(x, y, z);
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

function buildFoundationRubbleAndQuenchTrough(g) {
  // 1. Solid cyclopean basalt foundation skirt (y = 0 .. GRADE) -> minY = -1.00m
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = C - 10; z <= D + 14; z += 1) {
      for (let x = A - 10; x <= B + 10; x += 1) {
        g.set(x, y, z, y < GRADE - 4 ? SURF.basaltDeep(x, y, z) : basaltTone(x, y, z), y < GRADE - 4 ? 'stone' : 'ashlar');
      }
    }
  }
  // Cracked basalt foundry floor with patches of red moss & wild turf (y = GRADE + 1 .. FLOOR1_Y)
  for (let y = GRADE + 1; y <= FLOOR1_Y; y += 1) {
    for (let z = C - 4; z <= D + 6; z += 1) {
      for (let x = A - 4; x <= B + 4; x += 1) {
        const tile = (Math.floor(x / 7) + Math.floor(z / 7)) % 5;
        let col = basaltTone(x, y, z);
        let mat = 'ashlar';
        if (y === FLOOR1_Y) {
          if (tile === 0) {
            col = SURF.basaltTrim(x, FLOOR1_Y, z);
            mat = 'ashlar';
          } else if (tile === 4) {
            col = SURF.mossGreen(x, FLOOR1_Y, z);
            mat = 'foliage';
          } else {
            col = SURF.basaltB(x, FLOOR1_Y, z);
            mat = 'stone';
          }
        }
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Stepped dwarven front entry ramp & fallen ashlar rubble blocks
  box(g, MID_X - 24, MID_X + 24, GRADE + 1, GRADE + 2, D + 8, D + 13, SURF.basaltB);
  box(g, MID_X - 20, MID_X + 20, GRADE + 3, FLOOR1_Y, D + 4, D + 8, SURF.basaltTrim);
  for (const [rx, rz, rw, rh] of [
    [A - 6, D + 6, 4, 6],
    [B + 5, D + 5, 5, 8],
    [A - 6, C - 5, 4, 7],
    [B + 6, C - 6, 4, 5],
  ]) {
    box(g, rx - rw, rx + rw, GRADE + 1, GRADE + rh, rz - 3, rz + 3, SURF.rubbleStone);
    box(g, rx - rw + 1, rx + rw - 1, GRADE + rh + 1, GRADE + rh + 1, rz - 2, rz + 2, SURF.mossGreen);
  }

  // 2. East-Front Dry-Carved Basalt Quenching Trough (STRICTLY ZERO BAKED WATER VOXELS)
  box(g, QUENCH_TROUGH.x0, QUENCH_TROUGH.x1, FLOOR1_Y, QUENCH_TROUGH.rimY, QUENCH_TROUGH.z0, QUENCH_TROUGH.z1, SURF.basaltA);
  box(g, QUENCH_TROUGH.x0, QUENCH_TROUGH.x1, QUENCH_TROUGH.rimY, QUENCH_TROUGH.rimY, QUENCH_TROUGH.z0, QUENCH_TROUGH.z1, SURF.basaltTrim);
  clearBox(g, QUENCH_TROUGH.x0 + 2, QUENCH_TROUGH.x1 - 2, QUENCH_TROUGH.floorY + 1, QUENCH_TROUGH.rimY + 2, QUENCH_TROUGH.z0 + 2, QUENCH_TROUGH.z1 - 2);

  // Chipped dwarven stone anvil & vitrified violet slag mound near quenching trough
  box(g, 118, 130, FLOOR1_Y + 1, FLOOR1_Y + 7, 106, 114, SURF.basaltTrim);
  box(g, 116, 132, FLOOR1_Y + 8, FLOOR1_Y + 11, 105, 115, SURF.ironDark, MAT_METAL);
  box(g, 70, 82, FLOOR1_Y + 1, FLOOR1_Y + 6, 102, 114, SURF.slagViolet);
  box(g, 73, 79, FLOOR1_Y + 7, FLOOR1_Y + 9, 105, 111, SURF.slagBright);
}

function buildRuinedDwarvenWallsAndDucts(g, glassRaw, clothRaw) {
  // 1. Thick Battered Basalt Perimeter Walls with Authentic Jagged Ruin Collapse Profile (y = FLOOR1_Y + 1 .. PLATE_Y)
  for (let y = FLOOR1_Y + 1; y <= PLATE_Y; y += 1) {
    const isBand = y === FLOOR1_Y + 20 || y === CATWALK_Y || y === PLATE_Y - 2;
    for (let x = A; x <= B; x += 1) {
      const frontCap = x > 144 ? PLATE_Y - 12 + ((x * 7) % 7) : PLATE_Y - ((x * 3) % 5);
      const rearCap = PLATE_Y - ((x * 5) % 4);
      const col = isBand ? SURF.basaltTrim : basaltTone;
      const mat = isBand ? 'ashlar' : 'stone';
      for (let t = 0; t < 6; t += 1) {
        if (y <= rearCap) g.set(x, y, C + t, col, mat);
        if (y <= frontCap) g.set(x, y, D - t, col, mat);
      }
    }
    for (let z = C; z <= D; z += 1) {
      const westCap = PLATE_Y - ((z * 3) % 5);
      const eastCap = z > 96 ? PLATE_Y - 16 + ((z * 5) % 7) : PLATE_Y - 4 - ((z * 3) % 5);
      const col = isBand ? SURF.basaltTrim : basaltTone;
      const mat = isBand ? 'ashlar' : 'stone';
      for (let t = 0; t < 6; t += 1) {
        if (y <= westCap) g.set(A + t, y, z, col, mat);
        if (y <= eastCap) g.set(B - t, y, z, col, mat);
      }
    }
  }

  // Front (+Z) Monumental Stepped Trapezoidal Dwarven Foundry Portal & Projecting Pylon Portico
  clearBox(g, MID_X - 20, MID_X + 20, FLOOR1_Y + 1, FLOOR1_Y + 34, D - 7, D + 3);
  clearBox(g, MID_X - 15, MID_X + 15, FLOOR1_Y + 35, FLOOR1_Y + 42, D - 7, D + 3);
  clearBox(g, MID_X - 10, MID_X + 10, FLOOR1_Y + 43, FLOOR1_Y + 47, D - 7, D + 3);
  // Twin massive projecting pylon columns & stepped bronze architrave framing Front portal
  for (const px of [MID_X - 26, MID_X + 26]) {
    box(g, px - 5, px + 5, FLOOR1_Y + 1, CATWALK_Y + 16, D + 1, D + 7, SURF.basaltA);
    box(g, px - 6, px + 6, FLOOR1_Y + 20, FLOOR1_Y + 23, D + 1, D + 8, SURF.basaltTrim);
    box(g, px - 6, px + 6, CATWALK_Y - 2, CATWALK_Y + 2, D + 1, D + 8, SURF.bronzeRust, MAT_METAL);
  }
  box(g, MID_X - 30, MID_X + 30, FLOOR1_Y + 48, FLOOR1_Y + 53, D - 1, D + 8, SURF.basaltTrim);
  box(g, MID_X - 24, MID_X + 24, FLOOR1_Y + 50, FLOOR1_Y + 52, D + 8, D + 9, SURF.bronzeRust, MAT_METAL);
  box(g, MID_X - 6, MID_X + 6, FLOOR1_Y + 46, FLOOR1_Y + 56, D + 6, D + 10, SURF.verdigris, MAT_METAL);

  // Twin Amber Relic Wall Sconces flanking Front Portal
  for (const lx of [MID_X - 26, MID_X + 26]) {
    box(g, lx - 2, lx + 2, FLOOR1_Y + 26, FLOOR1_Y + 33, D + 7, D + 9, SURF.ironRusted, MAT_METAL);
    box(g, lx - 1, lx + 1, FLOOR1_Y + 28, FLOOR1_Y + 32, D + 8, D + 9, PAL.sconceAmber, MAT_LAMP);
    glassRaw.push({ gx: lx, gy: FLOOR1_Y + 30, gz: D + 9.5, rot: [0, 0, 0], size: [0.25, 0.3125], tint: 0xe8a848 });
  }

  // 2. Heavy Projecting Horizontal Stone Belt Courses & Angular Vertical Ribs across ALL 4 Elevations
  for (const by of [FLOOR1_Y + 16, CATWALK_Y - 2, PLATE_Y - 14]) {
    box(g, A - 3, B + 3, by, by + 3, C - 4, C - 1, SURF.basaltTrim);
    box(g, A - 3, B + 3, by, by + 3, D + 1, D + 4, SURF.basaltTrim);
    box(g, A - 4, A - 1, by, by + 3, C - 3, D + 3, SURF.basaltTrim);
    box(g, B + 1, B + 4, by, by + 3, C - 3, D + 3, SURF.basaltTrim);
  }
  // Projecting Rear (-Z) Bellows-House & Twin Verdigris-Bronze Blast Manifolds (eliminates rear blank wall!)
  box(g, MID_X - 24, MID_X + 24, FLOOR1_Y + 1, FLOOR1_Y + 38, C - 9, C - 1, SURF.basaltB);
  box(g, MID_X - 26, MID_X + 26, FLOOR1_Y + 38, FLOOR1_Y + 42, C - 10, C - 1, SURF.basaltTrim);
  clearBox(g, MID_X - 12, MID_X + 12, FLOOR1_Y + 6, FLOOR1_Y + 30, C - 10, C - 4);
  box(g, MID_X - 8, MID_X + 8, FLOOR1_Y + 10, FLOOR1_Y + 26, C - 8, C - 4, SURF.ironRusted, MAT_METAL);
  for (const bx of [MID_X - 18, MID_X + 18]) {
    box(g, bx - 3, bx + 3, FLOOR1_Y + 14, PLATE_Y - 6, C - 7, C - 1, SURF.verdigris, MAT_METAL);
    box(g, bx - 4, bx + 4, CATWALK_Y - 2, CATWALK_Y + 2, C - 8, C - 1, SURF.bronzeRust, MAT_METAL);
  }
  box(g, MID_X - 22, MID_X + 22, CATWALK_Y + 12, CATWALK_Y + 18, C - 7, C - 1, SURF.verdigris, MAT_METAL);

  // Projecting West (-X) & East (+X) Side Ore-Chute & Pipe Buttresses
  for (const [sideX, dir] of [[A, -1], [B, 1]]) {
    const x0 = Math.min(sideX + dir, sideX + dir * 7);
    const x1 = Math.max(sideX + dir, sideX + dir * 7);
    for (const pz of [52, 86, 120]) {
      box(g, x0, x1, FLOOR1_Y + 1, CATWALK_Y + 14, pz - 4, pz + 4, SURF.basaltA);
      box(g, x0, x1, FLOOR1_Y + 30, FLOOR1_Y + 34, pz - 5, pz + 5, SURF.bronzeRust, MAT_METAL);
    }
    box(g, Math.min(sideX + dir, sideX + dir * 6), Math.max(sideX + dir, sideX + dir * 6), FLOOR1_Y + 10, CATWALK_Y + 20, 68, 72, SURF.verdigris, MAT_METAL);
    box(g, Math.min(sideX + dir, sideX + dir * 6), Math.max(sideX + dir, sideX + dir * 6), FLOOR1_Y + 10, CATWALK_Y + 14, 100, 104, SURF.verdigris, MAT_METAL);
  }

  // Stepped Basalt Corner Buttress Piers on all 4 Elevations
  const wrapStamp = (fn) => (u0, v0, d0, u1, v1, d1, col, mat) => fn(u0, v0, d0, u1, v1, d1, col, mat ?? inferLa30Mat(col));
  const frontStamp = wrapStamp(wallFrame(g, 'front', D));
  const rearStamp = wrapStamp(wallFrame(g, 'rear', C));
  const leftStamp = wrapStamp(wallFrame(g, 'left', A));
  const rightStamp = wrapStamp(wallFrame(g, 'right', B));
  for (const px of [A + 5, 76, 140, B - 5]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: CATWALK_Y + 14, half: 5, stone: SURF.basaltA, trim: SURF.basaltTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: CATWALK_Y + 18, half: 5, stone: SURF.basaltA, trim: SURF.basaltTrim });
  }
  for (const pz of [C + 6, 68, 104, D - 6]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: CATWALK_Y + 18, half: 5, stone: SURF.basaltA, trim: SURF.basaltTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: CATWALK_Y + 10, half: 5, stone: SURF.basaltA, trim: SURF.basaltTrim });
  }

  // Recessed Dwarven Angular Slit & Clerestory Windows with Forged Iron Grates
  const addDwarfWin = (face, plane, center, sillY, wHalf, h) => {
    const topY = sillY + h;
    const isZ = face === 'front' || face === 'rear';
    const dir = face === 'front' || face === 'right' ? 1 : -1;
    if (isZ) {
      clearBox(g, center - wHalf, center + wHalf, sillY, topY, plane - dir * 6, plane + dir * 2);
      box(g, center - wHalf - 2, center + wHalf + 2, sillY - 2, sillY - 1, plane - dir * 1, plane + dir * 4, SURF.basaltTrim);
      box(g, center - wHalf - 2, center + wHalf + 2, topY + 1, topY + 3, plane - dir * 1, plane + dir * 4, SURF.bronzeRust, MAT_METAL);
      box(g, center, center, sillY, topY, plane - dir * 2, plane - dir * 1, SURF.ironRusted, MAT_METAL);
      glassRaw.push({
        gx: center,
        gy: sillY + h * 0.5,
        gz: plane - dir * 1.5,
        rot: [0, face === 'front' ? 0 : Math.PI, 0],
        size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
        tint: 0xe8a848,
      });
    } else {
      clearBox(g, plane - dir * 6, plane + dir * 2, sillY, topY, center - wHalf, center + wHalf);
      box(g, plane - dir * 1, plane + dir * 4, sillY - 2, sillY - 1, center - wHalf - 2, center + wHalf + 2, SURF.basaltTrim);
      box(g, plane - dir * 1, plane + dir * 4, topY + 1, topY + 3, center - wHalf - 2, center + wHalf + 2, SURF.bronzeRust, MAT_METAL);
      box(g, plane - dir * 2, plane - dir * 1, sillY, topY, center, center, SURF.ironRusted, MAT_METAL);
      glassRaw.push({
        gx: plane - dir * 1.5,
        gy: sillY + h * 0.5,
        gz: center,
        rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
        tint: 0xe8a848,
      });
    }
  };

  for (const wx of [56, 160]) {
    addDwarfWin('front', D, wx, FLOOR1_Y + 22, 6, 20);
    addDwarfWin('rear', C, wx, FLOOR1_Y + 22, 6, 20);
    addDwarfWin('rear', C, wx, CATWALK_Y + 8, 6, 16);
  }
  addDwarfWin('front', D, 56, CATWALK_Y + 8, 6, 16);
  for (const wz of [52, 86, 120]) {
    addDwarfWin('left', A, wz, FLOOR1_Y + 22, 5, 18);
    addDwarfWin('right', B, wz, FLOOR1_Y + 22, 5, 18);
  }
  addDwarfWin('left', A, 86, CATWALK_Y + 8, 6, 16);

  // Tattered Ancient Dwarven Clan Banner Remnants (`6 clothParts`, strictly `pin: 'top'`)
  const cloths = [
    { gx: 76, gy: CATWALK_Y + 10, gz: D + 5, rot: [0, 0, 0], size: [0.625, 1.875], tint: PAL.tatterCrimson, pin: 'top' },
    { gx: 140, gy: CATWALK_Y + 10, gz: D + 5, rot: [0, 0, 0], size: [0.625, 1.625], tint: PAL.tatterOchre, pin: 'top' },
    { gx: 76, gy: CATWALK_Y + 14, gz: C - 5, rot: [0, Math.PI, 0], size: [0.625, 1.75], tint: PAL.tatterCrimson, pin: 'top' },
    { gx: 140, gy: CATWALK_Y + 14, gz: C - 5, rot: [0, Math.PI, 0], size: [0.625, 1.75], tint: PAL.tatterOchre, pin: 'top' },
    { gx: A - 5, gy: CATWALK_Y + 12, gz: 86, rot: [0, -Math.PI * 0.5, 0], size: [0.75, 1.625], tint: PAL.tatterCrimson, pin: 'top' },
    { gx: B + 5, gy: CATWALK_Y + 8, gz: 68, rot: [0, Math.PI * 0.5, 0], size: [0.75, 1.5], tint: PAL.tatterOchre, pin: 'top' },
  ];
  for (const c of cloths) clothRaw.push(c);
}

function buildBlastFurnaceCollapsedRoofAndCatwalk(g) {
  // 1. Monumental Fractured Dwarven Blast Furnace with TRUE 6x6 Vertical Unobstructed Flue
  for (let y = FLOOR1_Y + 1; y <= CATWALK_Y + 12; y += 1) {
    const isHoop = y % 14 === 0;
    const pad = isHoop ? 1 : 0;
    box(g, 88 - pad, 128 + pad, y, y, 44 - pad, 74 + pad, isHoop ? SURF.ironRusted : basaltTone, isHoop ? MAT_METAL : undefined);
  }
  // Open arched furnace smelting mouth facing South (+Z) lined with vitrified violet slag & glowing embers
  clearBox(g, MID_X - 10, MID_X + 10, FLOOR1_Y + 1, FLOOR1_Y + 24, 56, 76);
  box(g, MID_X - 8, MID_X + 8, FLOOR1_Y + 1, FLOOR1_Y + 4, 57, 72, PAL.emberGlow, MAT_LAMP);
  box(g, MID_X - 11, MID_X - 9, FLOOR1_Y + 2, FLOOR1_Y + 16, 68, 75, SURF.slagViolet);
  box(g, MID_X + 9, MID_X + 11, FLOOR1_Y + 2, FLOOR1_Y + 16, 68, 75, SURF.slagBright);
  box(g, 74, 88, FLOOR1_Y + 14, FLOOR1_Y + 18, 56, 60, SURF.verdigris, MAT_METAL);
  box(g, 128, 142, FLOOR1_Y + 14, FLOOR1_Y + 18, 56, 60, SURF.verdigris, MAT_METAL);

  // Towering Tapered & Fractured Blast-Furnace Chimney Stack (y = CATWALK_Y + 13 .. FURNACE_TOP_Y)
  for (let y = CATWALK_Y + 13; y <= FURNACE_TOP_Y; y += 1) {
    const t = (y - (CATWALK_Y + 13)) / (FURNACE_TOP_Y - (CATWALK_Y + 13));
    const halfW = Math.max(8, Math.round(16 - t * 6));
    const isHoop = y % 16 === 0;
    const pad = isHoop ? 1 : 0;
    const col = isHoop ? SURF.bronzeRust : y > 142 ? SURF.brickCharred : basaltTone;
    box(g, MID_X - halfW - pad, MID_X + halfW + pad, y, y, 59 - halfW - pad, 59 + halfW + pad, col, isHoop ? MAT_METAL : undefined);
  }
  // Jagged broken ruin notch on East rim of furnace chimney top
  clearBox(g, MID_X + 4, MID_X + 14, FURNACE_TOP_Y - 8, FURNACE_TOP_Y + 2, 50, 68);
  // STRICTLY CLEAR continuous 6x6 vertical unobstructed flue straight from smelting hearth out broken chimney crown
  clearBox(g, MID_X - 3, MID_X + 2, FLOOR1_Y + 4, FURNACE_TOP_Y + 6, 56, 61);

  // 2. Partially Collapsed West-Side Slate Roof Segment & Exposed Rusted Iron Trusses
  for (let dz = 0; dz <= 46; dz += 1) {
    const roofY = PLATE_Y + Math.round((1 - dz / 46) * 26);
    const xEnd = dz % 2 === 0 ? 84 : 80;
    for (const z of [MID_Z - dz, MID_Z + dz]) {
      if (z < C - 6 || z > D + 6) continue;
      box(g, A - 6, xEnd, roofY - 1, roofY + 1, z, z, dz % 4 === 0 ? SURF.basaltDeep : SURF.basaltA);
    }
  }
  for (const tx of [102, 134, 162]) {
    box(g, tx - 1, tx + 1, PLATE_Y, PLATE_Y + 3, C + 2, D - 2, SURF.ironRusted, MAT_METAL);
  }

  // 3. Surviving 2F Ore-Charging Catwalk & Solid 6-Connected Battered Stone Staircase
  box(g, A + 5, 84, CATWALK_Y - 2, CATWALK_Y, C + 5, D - 5, SURF.basaltA);
  box(g, 84, B - 5, CATWALK_Y - 2, CATWALK_Y, 76, 94, SURF.basaltA);
  for (let bz = 76; bz <= D - 8; bz += 6) {
    box(g, 83, 84, CATWALK_Y + 1, CATWALK_Y + 9, bz, bz, SURF.verdigris, MAT_METAL);
  }
  box(g, 83, 84, CATWALK_Y + 9, CATWALK_Y + 10, 76, D - 8, SURF.bronzeRust, MAT_METAL);

  clearBox(g, 38, 60, CATWALK_Y - 4, CATWALK_Y + 2, 50, 98);
  for (let s = 0; s < 27; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 96 - Math.floor(s * 1.6);
    box(g, 40, 58, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? SURF.basaltTrim : SURF.basaltA);
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationRubbleAndQuenchTrough(g);
  buildRuinedDwarvenWallsAndDucts(g, glassRaw, clothRaw);
  buildBlastFurnaceCollapsedRoofAndCatwalk(g);

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xe8a848,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin === 'left' ? 'left' : 'top',
        amplitude: cp.amplitude ?? 0.05,
        phase: +(idx * 0.72).toFixed(2),
      })
    )
  );

  const halfWM = +(((occ.maxX - occ.minX + 1) * VS) * 0.5).toFixed(4);
  const halfDM = +(((occ.maxZ - occ.minZ + 1) * VS) * 0.5).toFixed(4);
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
    kineticParts: [],
  });

  // Directly shift vertex Y buffers & per-buffer bounds by ORIGIN_Y (-GRADE * VS) for zero-drift alignment on LOD0 & LOD1
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds && buf.bounds.min && buf.bounds.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.paletteAccentHex = shadeColorHex(PAL.basaltA, 0.94);

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":4.9063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":4.0063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":4.9063},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1353,"y":0.25,"z":0.1266},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1353,"y":0.25,"z":-0.6234},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1353,"y":0.25,"z":0.1266},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1353,"y":0.25,"z":-0.0481},"yaw":3.1416},"contactLocal":{"position":{"x":1.1353,"y":0.25,"z":-0.7481},"yaw":3.1416},"exitLocal":{"position":{"x":1.1353,"y":0.25,"z":-0.0481},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.85,"z":3.8063},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.85,"z":2.9563},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.85,"z":3.8063},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,4.0063]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1353,0.25,-0.6234],"domain":"smithing"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1353,0.25,-0.7481],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.85,2.9563]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.6126,11.6125,9.1126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3009,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.9722,0.25,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.3009,0.25,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-1.9722,"z":0,"hx":2.1366,"hz":3.1588,"floorY":0.25,"ceiling":3.35},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.1766,"z":0,"hx":1.9322,"hz":3.1588,"floorY":0.25,"ceiling":3.35},{"roomId":"f1_pattern_loft","floorId":1,"kind":"storage","x":-1.9722,"z":0,"hx":2.1366,"hz":3.1588,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_smith_quarters","floorId":1,"kind":"bedroom","x":2.1766,"z":0,"hx":1.9322,"hz":3.1588,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-0.9039,0.25,0],[1.2105,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_pattern_loft","to":"f1_smith_quarters","points":[[-0.9039,3.75,0],[1.2105,3.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_forge_hall","to":"f1_pattern_loft"}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-1.9722,0.25,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.1766,0.25,0]},{"id":"target_f1_pattern_loft","kind":"room","at":[-1.9722,3.75,0]},{"id":"target_f1_smith_quarters","kind":"room","at":[2.1766,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.3009,"z":0,"hx":1.8079,"hz":3.1588,"floorY":0.25,"ceiling":3.35},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":1.8478,"z":0,"hx":2.2609,"hz":3.1588,"floorY":0.25,"ceiling":3.35},{"roomId":"f1_pattern_loft","floorId":1,"kind":"storage","x":-2.3009,"z":0,"hx":1.8079,"hz":3.1588,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_smith_quarters","floorId":1,"kind":"bedroom","x":1.8478,"z":0,"hx":2.2609,"hz":3.1588,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.3969,0.25,0],[0.7174,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_pattern_loft","to":"f1_smith_quarters","points":[[-1.3969,3.75,0],[0.7174,3.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_forge_hall","to":"f1_pattern_loft"}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.3009,0.25,0]},{"id":"target_f0_quench_bay","kind":"room","at":[1.8478,0.25,0]},{"id":"target_f1_pattern_loft","kind":"room","at":[-2.3009,3.75,0]},{"id":"target_f1_smith_quarters","kind":"room","at":[1.8478,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c10_run_dwarven_furnace_ruin_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_run_dwarven_furnace_ruin_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
