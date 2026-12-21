/**
 * @file src/content/packs/furnishings/hm_01_dwarven_bellows_forge.js
 * HM-01 Seat 1 Mastercraft module:
 * `c1_furn_dwarven_bellows_forge_anvil` (铜砧双风箱锻造铁砧台 / Copperanvil Twin-Bellows Smithing Forge and Anvil).
 *
 * Heavy dwarven stone-and-cast-iron smithing forge hearth & anvil station:
 * - Grounded at y = 0 on a dressed dwarven basalt hearth apron.
 * - Dressed granite-and-cast-iron forge hearth with an arched under-hearth coal bunker,
 *   refractory firebrick firebox, subtle ember bed (zero static fire/smoke voxels), and
 *   a tapered brick-and-slate smoke hood with a TRUE hollow unobstructed vertical chimney
 *   flue from firebox to top exhaust rim (`interiorMeta.flueChannels`).
 * - Dual pleated leather-and-oak bellows mounted on sculpted brass rocker frames on the
 *   west flank, linked to cast-iron tuyeres feeding the firebox (`kineticMetadata`).
 * - Copper-plated twin-horn dwarven anvil seated on an iron-banded oak stump, side forged
 *   tool rack with tongs and hammers, and a carved hollow oak quenching tub (zero static
 *   water voxels, declared as a closed-shell dry container in `fluidContainers`).
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c1_furn_dwarven_bellows_forge_anvil';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // <= 0.02m (furnishings_and_interiors V3 standard)
const DIM_X = 124; // occupied x = 2..121 (120 voxels = 2.40m)
const DIM_Y = 120; // occupied y = 0..115 (116 voxels = 2.32m)
const DIM_Z = 84; // occupied z = 2..81 (80 voxels = 1.60m)

const CX = 62;
const CZ = 42;

const r4 = (n) => Number(n.toFixed(4));
const r5 = (n) => Number(n.toFixed(5));

const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

export const facadePlan = Object.freeze({
  a: 4,
  b: 120,
  c: 6,
  d: 78,
  grade: 0,
  plate: 54,
});

// Chimney flue vertical shaft coordinates (100% hollow air from y = 37 to top)
const FLUE_CX = 46;
const FLUE_CZ = 35;
const FLUE_HALF_W = 4; // x = 42..50 (9 voxels = 0.18m)
const FLUE_HALF_D = 4; // z = 31..39 (9 voxels = 0.18m)
const FLUE_BOTTOM_VY = 37;
const FLUE_TOP_VY = 116;

const FLUE_CHANNEL = Object.freeze({
  name: 'main_forge_chimney_flue',
  x: r4((FLUE_CX - CX) * VOXEL_SIZE),
  z: r4((FLUE_CZ - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_VY * VOXEL_SIZE),
  topY: r4(FLUE_TOP_VY * VOXEL_SIZE),
  width: r4((FLUE_HALF_W * 2 + 1) * VOXEL_SIZE),
  depth: r4((FLUE_HALF_D * 2 + 1) * VOXEL_SIZE),
  unobstructed: true,
});

// Quenching tub cavity coordinates (strictly hollow dry interior, zero baked water voxels)
const TUB_CX = 100;
const TUB_CZ = 24;
const TUB_FLOOR_VY = 8;
const TUB_RIM_VY = 32;
const TUB_WATER_VY = 27.5;

const QUENCH_TUB_BASIN = Object.freeze({
  id: 'dwarven_forge_quench_tub',
  kind: 'coopered_quench_tub',
  floorY: r4(TUB_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(TUB_RIM_VY * VOXEL_SIZE),
  waterY: r4(TUB_WATER_VY * VOXEL_SIZE),
  freeboard: r4((TUB_RIM_VY - TUB_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(TUB_CX, TUB_RIM_VY, TUB_CZ + 11),
  bedYMeters: r4(TUB_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(TUB_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(TUB_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: TUB_CX - 10,
    y0: TUB_FLOOR_VY,
    z0: TUB_CZ - 10,
    x1: TUB_CX + 10,
    y1: TUB_RIM_VY,
    z1: TUB_CZ + 10,
  }),
  min: localPos(TUB_CX - 10, TUB_FLOOR_VY, TUB_CZ - 10),
  max: localPos(TUB_CX + 10, TUB_RIM_VY, TUB_CZ + 10),
  liveShaderWater: true,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'dwarven_forge_quench_tub',
    closedShell: true,
    initialMass: 0,
    capacityL: 65.4,
    spillRimY: r4(TUB_RIM_VY * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'quench_tub_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: r4((TUB_CX - CX) * VOXEL_SIZE),
          y: r4(TUB_RIM_VY * VOXEL_SIZE),
          z: r4((TUB_CZ - CZ) * VOXEL_SIZE),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(11.1 * VOXEL_SIZE),
      }),
    ]),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  flueChannels: Object.freeze([FLUE_CHANNEL]),
  waterCavities: Object.freeze([QUENCH_TUB_BASIN]),
  fluidContainers,
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '铜砧双风箱锻造铁砧台',
  nameZh: '铜砧双风箱锻造铁砧台',
  nameEn: 'Copperanvil Twin-Bellows Smithing Forge and Anvil',
  lore: '矮人工坊重型玄武岩铸铁锻造炉台，西侧黄铜摇臂双层风箱直通风口，炉下设拱形煤仓，炉顶收口石板烟罩内贯直通烟道，东侧配铁箍橡木墩铜包双角铁砧、淬火木桶与钳锤挂架。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  waterBasin: QUENCH_TUB_BASIN,
  fluidContainers,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  dimensionsMeters: Object.freeze([
    r4(120 * VOXEL_SIZE),
    r4(116 * VOXEL_SIZE),
    r4(80 * VOXEL_SIZE),
  ]),
  tags: Object.freeze(['dwarven', 'forge', 'anvil', 'bellows', 'hearth', 'furnishing']),
});

const PAL = Object.freeze({
  BASALT_DARK: 0x34383d,
  BASALT_MID: 0x484d54,
  GRANITE_LIGHT: 0x676d75,
  MORTAR: 0x2a2d31,
  FIREBRICK_DARK: 0x6c3a2b,
  FIREBRICK_MID: 0x8a4d39,
  SLATE_DARK: 0x3b434d,
  SLATE_LIGHT: 0x525d6b,
  SOOT_ASH: 0x232426,
  COAL_DARK: 0x1a1c20,
  COAL_GLINT: 0x30363f,
  EMBER_DEEP: 0xb83814,
  EMBER_BRIGHT: 0xff7b24,
  OAK_DARK: 0x4f331e,
  OAK_MID: 0x6d472a,
  OAK_LIGHT: 0x8b5f3c,
  LEATHER_DARK: 0x5a281d,
  LEATHER_MID: 0x7b3b2a,
  IRON_DARK: 0x282c31,
  IRON_MID: 0x3f454d,
  IRON_BRIGHT: 0x5c646e,
  BRASS_MID: 0xa6833c,
  BRASS_BRIGHT: 0xcfa954,
  COPPER_DARK: 0x8c4727,
  COPPER_MID: 0xb86238,
  COPPER_BRIGHT: 0xd98052,
});

const hash3 = (x, y, z) => {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

function stoneBlock(x, y, z) {
  const by = Math.floor(y / 6);
  const stagger = (by % 2) * 5;
  if (y % 6 === 0 || (x + stagger) % 10 === 0 || (z + stagger) % 10 === 0) {
    return PAL.MORTAR;
  }
  const n = hash3(x >> 3, by, z >> 3);
  if (n < 0.35) return PAL.BASALT_DARK;
  if (n < 0.72) return PAL.BASALT_MID;
  return PAL.GRANITE_LIGHT;
}

function hoodBrick(x, y, z) {
  const by = Math.floor(y / 5);
  const stagger = (by % 2) * 4;
  if (y % 5 === 0 || (x + stagger) % 8 === 0 || (z + stagger) % 8 === 0) {
    return PAL.SOOT_ASH;
  }
  const n = hash3(x >> 2, by, z >> 2);
  if (y < 76) {
    return n < 0.55 ? PAL.FIREBRICK_DARK : PAL.FIREBRICK_MID;
  }
  return n < 0.52 ? PAL.SLATE_DARK : PAL.SLATE_LIGHT;
}

export function buildHm01DwarvenBellowsForge(options = {}) {
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE));

  const setMatte = (x, y, z, color) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, color, 1);
  };

  const setMetal = (x, y, z, color) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, color, 'forged_metal');
  };

  const setEmissive = (x, y, z, color) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, color, 'emissive_glass');
  };

  const clearVoxel = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, 0);
  };

  // =========================================================================
  // 1. GROUNDED WORKSHOP HEARTH SLAB APRON (x = 2..121, z = 2..81, y = 0..3)
  // =========================================================================
  for (let y = 0; y <= 3; y++) {
    for (let z = 2; z <= 81; z++) {
      for (let x = 2; x <= 121; x++) {
        // Chamfered corners on top course
        const onCorner =
          (x < 6 || x > 117) && (z < 6 || z > 77) && y === 3;
        if (onCorner) continue;
        const isBorder = x <= 4 || x >= 119 || z <= 4 || z >= 79;
        const col = isBorder ? PAL.BASALT_DARK : stoneBlock(x, y, z);
        setMatte(x, y, z, col);
      }
    }
  }

  // =========================================================================
  // 2. DWARVEN STONE & CAST-IRON FORGE HEARTH + COAL BUNKER (x = 22..72, z = 12..58, y = 4..41)
  // =========================================================================
  for (let y = 4; y <= 34; y++) {
    for (let z = 12; z <= 58; z++) {
      for (let x = 22; x <= 72; x++) {
        // Arched front coal bunker alcove (x = 32..60, z = 34..58, y = 4..26)
        const inBunkerX = x >= 32 && x <= 60;
        const inBunkerZ = z >= 34 && z <= 58;
        const archR = 14;
        const archDy = y - 14;
        const inBunkerArch =
          inBunkerX &&
          inBunkerZ &&
          (y <= 14 || Math.hypot(x - 46, archDy) <= archR);
        if (inBunkerArch) continue;

        // Cast-iron corner pilasters
        const isCorner = (x <= 25 || x >= 69) && (z <= 15 || z >= 55);
        if (isCorner) {
          setMetal(x, y, z, y % 7 === 0 ? PAL.IRON_BRIGHT : PAL.IRON_DARK);
        } else if (y === 33 || y === 34) {
          // Heavy cast-iron hearth deck plate
          setMetal(x, y, z, (x + z) % 8 === 0 ? PAL.IRON_MID : PAL.IRON_DARK);
        } else {
          setMatte(x, y, z, stoneBlock(x, y, z));
        }
      }
    }
  }

  // Heaped anthracite coal mound inside the arched under-hearth coal bunker (y = 4..18)
  for (let z = 36; z <= 56; z++) {
    for (let x = 33; x <= 59; x++) {
      const dist = Math.hypot((x - 46) / 13, (z - 44) / 12);
      const pileH = Math.round(4 + Math.max(0, 1 - dist * dist) * 12);
      for (let y = 4; y <= pileH; y++) {
        const cn = hash3(x >> 1, y >> 1, z >> 1);
        setMatte(x, y, z, cn > 0.65 ? PAL.COAL_GLINT : PAL.COAL_DARK);
      }
    }
  }

  // Raised refractory stone fire-curb around hearth top (y = 35..41) & recessed firebox
  for (let y = 35; y <= 41; y++) {
    for (let z = 14; z <= 56; z++) {
      for (let x = 24; x <= 70; x++) {
        const inFirebox = x >= 34 && x <= 58 && z >= 23 && z <= 47;
        const inFrontWorkOpening = x >= 35 && x <= 57 && z > 47 && y >= 37;
        if (inFirebox || inFrontWorkOpening) continue;
        const isRim = y === 41 && (x <= 27 || x >= 67 || z <= 17 || z >= 53);
        if (isRim) {
          setMetal(x, y, z, PAL.IRON_MID);
        } else {
          setMatte(x, y, z, x >= 31 && x <= 61 && z >= 20 && z <= 50 ? PAL.FIREBRICK_MID : stoneBlock(x, y, z));
        }
      }
    }
  }

  // Recessed firebox lining: ash bed & glowing ember coals at y = 34..36 (strictly below FLUE_BOTTOM_VY = 37)
  // ZERO static fire or smoke voxels!
  for (let z = 24; z <= 46; z++) {
    for (let x = 35; x <= 57; x++) {
      const d = Math.hypot(x - FLUE_CX, z - FLUE_CZ);
      setMatte(x, 34, z, PAL.SOOT_ASH);
      if (d <= 8.5) {
        const en = hash3(x >> 1, 35, z >> 1);
        if (d <= 5.5 && en > 0.35) {
          setEmissive(x, 35, z, en > 0.7 ? PAL.EMBER_BRIGHT : PAL.EMBER_DEEP);
        } else {
          setMatte(x, 35, z, en > 0.5 ? PAL.COAL_GLINT : PAL.COAL_DARK);
        }
        if (d <= 4.0 && en > 0.55) {
          setEmissive(x, 36, z, PAL.EMBER_BRIGHT);
        } else if (d <= 6.0 && en > 0.4) {
          setMatte(x, 36, z, PAL.COAL_DARK);
        }
      }
    }
  }

  // Cast-iron tuyere blast nozzles entering west side of firebox (x = 22..34, y = 34..37)
  for (const tz of [30, 40]) {
    for (let x = 20; x <= 34; x++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dy) === 1 && Math.abs(dz) === 1) continue;
          setMetal(x, 35 + dy, tz + dz, x < 24 ? PAL.BRASS_MID : PAL.IRON_MID);
        }
      }
    }
  }

  // =========================================================================
  // 3. TAPERED BRICK/SLATE SMOKE HOOD & HOLLOW CHIMNEY FLUE (y = 42..115)
  // =========================================================================
  // Four heavy forged-iron hood support columns (y = 41..55)
  const hoodCols = [
    [25, 15],
    [69, 15],
    [25, 54],
    [69, 54],
  ];
  for (const [cx, cz] of hoodCols) {
    for (let y = 41; y <= 55; y++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          setMetal(cx + dx, y, cz + dz, y % 5 === 0 ? PAL.IRON_BRIGHT : PAL.IRON_DARK);
        }
      }
    }
  }
  // Solid refractory back wall behind firebox (z = 14..18, x = 24..70, y = 42..55)
  for (let y = 42; y <= 55; y++) {
    for (let z = 14; z <= 18; z++) {
      for (let x = 24; x <= 70; x++) {
        setMatte(x, y, z, z === 18 ? PAL.FIREBRICK_DARK : stoneBlock(x, y, z));
      }
    }
  }

  // Forged-iron riveted hood mantel apron (y = 52..56)
  for (let y = 52; y <= 56; y++) {
    for (let z = 14; z <= 56; z++) {
      for (let x = 23; x <= 71; x++) {
        const isEdge = x <= 25 || x >= 69 || z <= 16 || z >= 54;
        if (!isEdge) continue;
        const isRivet = y === 54 && (x % 6 === 0 || z % 6 === 0);
        setMetal(x, y, z, isRivet ? PAL.BRASS_MID : PAL.IRON_DARK);
      }
    }
  }

  // Tapered pyramidal brick-and-slate smoke hood (y = 57..88) -> Chimney stack (y = 89..115)
  for (let y = 57; y <= 115; y++) {
    let halfX;
    let halfZ;
    if (y <= 88) {
      const t = (y - 57) / 31;
      halfX = Math.round(23 - t * 15); // 23 -> 8
      halfZ = Math.round(20 - t * 12); // 20 -> 8
    } else {
      halfX = y >= 113 ? 10 : 8; // Corbeled crown rim at top
      halfZ = y >= 113 ? 10 : 8;
    }

    const x0 = FLUE_CX - halfX;
    const x1 = FLUE_CX + halfX;
    const z0 = FLUE_CZ - halfZ;
    const z1 = FLUE_CZ + halfZ;
    const wallThick = 3;

    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const isOuterWall =
          x < x0 + wallThick ||
          x > x1 - wallThick ||
          z < z0 + wallThick ||
          z > z1 - wallThick;
        if (!isOuterWall) continue;

        const isIronBand = y === 72 || y === 88 || y === 104 || y === 112;
        if (isIronBand) {
          setMetal(x, y, z, (x + z) % 5 === 0 ? PAL.IRON_BRIGHT : PAL.IRON_DARK);
        } else {
          setMatte(x, y, z, hoodBrick(x, y, z));
        }
      }
    }
  }

  // Explicitly carve & guarantee 100% unobstructed vertical chimney flue from y = FLUE_BOTTOM_VY..DIM_Y-1
  for (let y = FLUE_BOTTOM_VY; y < DIM_Y; y++) {
    for (let z = FLUE_CZ - FLUE_HALF_D; z <= FLUE_CZ + FLUE_HALF_D; z++) {
      for (let x = FLUE_CX - FLUE_HALF_W; x <= FLUE_CX + FLUE_HALF_W; x++) {
        clearVoxel(x, y, z);
      }
    }
  }

  // =========================================================================
  // 4. DUAL PLEATED LEATHER-AND-OAK BELLOWS ON BRASS ROCKER FRAMES (West Flank)
  // =========================================================================
  const bellowsCentersZ = [25, 45];
  for (const bz of bellowsCentersZ) {
    // Brass rocker A-frame stand grounded on hearth slab (x = 6..18, y = 4..46)
    for (let y = 4; y <= 46; y++) {
      const f = (y - 4) / 42;
      const spread = Math.round(7 - f * 5);
      for (const side of [-1, 1]) {
        const rz = bz + side * spread;
        setMetal(11, y, rz, y % 8 === 0 ? PAL.BRASS_BRIGHT : PAL.BRASS_MID);
        setMetal(12, y, rz, PAL.BRASS_MID);
      }
    }
    // Brass base sill & top axle crossbar
    for (let dz = -7; dz <= 7; dz++) {
      setMetal(11, 4, bz + dz, PAL.BRASS_MID);
      setMetal(12, 4, bz + dz, PAL.BRASS_MID);
      setMetal(11, 46, bz + dz, PAL.BRASS_BRIGHT);
      setMetal(12, 46, bz + dz, PAL.BRASS_MID);
    }
    // Overhead brass rocker lever beam (x = 4..20, y = 47..48)
    for (let x = 4; x <= 20; x++) {
      setMetal(x, 47, bz, PAL.BRASS_BRIGHT);
      setMetal(x, 48, bz, PAL.BRASS_MID);
    }
    // Pull-rod down to upper oak paddle
    for (let y = 39; y <= 47; y++) {
      setMetal(8, y, bz, PAL.IRON_BRIGHT);
    }

    // Teardrop / tapered oak & pleated leather bellows chamber (x = 5..21, y = 26..40)
    for (let x = 5; x <= 21; x++) {
      const f = (x - 5) / 16; // 0 = wide rear, 1 = narrow nozzle at forge wall
      const halfW = Math.max(1.5, Math.round(6.5 * (1 - f * 0.72)));
      const topY = Math.round(40 - f * 3.5);
      const botY = Math.round(27 + f * 5.5);

      for (let dz = -halfW; dz <= halfW; dz++) {
        // Upper and lower oak paddles
        const isEdge = Math.abs(dz) >= halfW - 1;
        setMatte(x, topY, bz + dz, isEdge ? PAL.OAK_DARK : PAL.OAK_MID);
        setMatte(x, topY + 1, bz + dz, PAL.OAK_LIGHT);
        setMatte(x, botY, bz + dz, PAL.OAK_DARK);
        setMatte(x, botY - 1, bz + dz, PAL.OAK_MID);

        // Accordion-pleated leather gussets between paddles
        for (let y = botY + 1; y < topY; y++) {
          const pleatIndent = y % 3 === 0 ? 1 : 0;
          const onShell =
            Math.abs(dz) >= halfW - 1 - pleatIndent || x <= 6;
          if (onShell && Math.abs(dz) <= halfW - pleatIndent) {
            setMatte(x, y, bz + dz, pleatIndent ? PAL.LEATHER_DARK : PAL.LEATHER_MID);
          }
        }
      }
      // Brass stud trim along paddle edges
      if (x % 3 === 0) {
        setMetal(x, topY + 1, bz - halfW, PAL.BRASS_BRIGHT);
        setMetal(x, topY + 1, bz + halfW, PAL.BRASS_BRIGHT);
      }
    }
  }

  // =========================================================================
  // 5. COPPER-PLATED TWIN-HORN ANVIL ON IRON-BANDED OAK STUMP (East Fore)
  // =========================================================================
  const aCx = 100;
  const aCz = 58;
  // Iron-banded seasoned oak stump (y = 4..27, radius 11.5)
  for (let y = 4; y <= 27; y++) {
    const isHoop = y === 9 || y === 10 || y === 22 || y === 23;
    const r = y <= 6 ? 12.2 : 11.2;
    for (let dz = -13; dz <= 13; dz++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (isHoop && d >= r - 1.3) {
          setMetal(aCx + dx, y, aCz + dz, (dx + dz) % 6 === 0 ? PAL.IRON_BRIGHT : PAL.IRON_DARK);
        } else if (y === 27 && d < r - 1.5) {
          // End-grain concentric rings on stump top
          const ring = Math.floor(d / 2.5) % 2 === 0;
          setMatte(aCx + dx, y, aCz + dz, ring ? PAL.OAK_LIGHT : PAL.OAK_MID);
        } else {
          const bark = Math.floor((Math.atan2(dz, dx) + Math.PI) / (Math.PI / 8)) % 2 === 0;
          setMatte(aCx + dx, y, aCz + dz, bark ? PAL.OAK_DARK : PAL.OAK_MID);
        }
      }
    }
  }

  // Copper-plated twin-horn dwarven anvil (y = 28..45)
  // Flanged iron foot (y = 28..31)
  for (let y = 28; y <= 31; y++) {
    const rx = y <= 29 ? 9 : 7;
    const rz = y <= 29 ? 6 : 5;
    for (let dz = -rz; dz <= rz; dz++) {
      for (let dx = -rx; dx <= rx; dx++) {
        setMetal(aCx + dx, y, aCz + dz, PAL.IRON_DARK);
      }
    }
  }
  // Waisted anvil body (y = 32..37)
  for (let y = 32; y <= 37; y++) {
    const pinch = y >= 33 && y <= 35 ? 1 : 0;
    for (let dz = -4 + pinch; dz <= 4 - pinch; dz++) {
      for (let dx = -6 + pinch; dx <= 6 - pinch; dx++) {
        setMetal(aCx + dx, y, aCz + dz, y === 37 ? PAL.COPPER_DARK : PAL.IRON_MID);
      }
    }
  }
  // Broad copper-plated working face (y = 38..44, x = -9..+9, z = -5..+5)
  for (let y = 38; y <= 44; y++) {
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -9; dx <= 9; dx++) {
        // Square hardy hole near west heel
        if (y >= 42 && dx >= -7 && dx <= -5 && dz >= -1 && dz <= 1) continue;
        const col =
          y === 44
            ? PAL.COPPER_BRIGHT
            : y >= 41
              ? PAL.COPPER_MID
              : PAL.COPPER_DARK;
        setMetal(aCx + dx, y, aCz + dz, col);
      }
    }
  }
  // East conical round bick horn (x = +10..+20, tapering to point at y = 43)
  for (let dx = 10; dx <= 20; dx++) {
    const f = (dx - 10) / 10;
    const hr = Math.max(0.8, 3.6 * (1 - f * 0.82));
    const cy = 41.2 + f * 1.8;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.hypot(dy, dz) <= hr) {
          setMetal(aCx + dx, Math.round(cy + dy), aCz + dz, dy > 0 ? PAL.COPPER_BRIGHT : PAL.COPPER_MID);
        }
      }
    }
  }
  // West square pyramid twin horn (x = -20..-10, tapering to flat-top beak at y = 43)
  for (let dx = -20; dx <= -10; dx++) {
    const f = (-10 - dx) / 10;
    const hz = Math.max(1, Math.round(4.0 * (1 - f * 0.78)));
    const botY = Math.round(39 + f * 4);
    for (let y = botY; y <= 44; y++) {
      for (let dz = -hz; dz <= hz; dz++) {
        setMetal(aCx + dx, y, aCz + dz, y === 44 ? PAL.COPPER_BRIGHT : PAL.COPPER_MID);
      }
    }
  }

  // =========================================================================
  // 6. HOLLOW COOPERED OAK QUENCHING TUB (East Rear: x = 87..113, z = 11..37)
  //    (STRICTLY HOLLOW DRY CAVITY - ZERO STATIC WATER VOXELS!)
  // =========================================================================
  for (let y = 4; y <= TUB_RIM_VY; y++) {
    const f = (y - 4) / (TUB_RIM_VY - 4);
    const outerR = 11.5 + f * 1.6;
    const innerR = outerR - 2.0;
    const isHoop = y === 9 || y === 10 || y === 20 || y === 21 || y === 29 || y === 30;
    for (let dz = -14; dz <= 14; dz++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > outerR) continue;
        // Solid oak tub bottom (y = 4..7), completely hollow cavity above (y = 8..32)
        if (y >= TUB_FLOOR_VY && d < innerR) continue;
        if (isHoop && d >= outerR - 1.2) {
          setMetal(TUB_CX + dx, y, TUB_CZ + dz, PAL.IRON_DARK);
        } else {
          const stave = Math.floor((Math.atan2(dz, dx) + Math.PI) / (Math.PI / 8)) % 3;
          const col =
            y < TUB_FLOOR_VY
              ? PAL.OAK_DARK
              : stave === 0
                ? PAL.OAK_DARK
                : stave === 1
                  ? PAL.OAK_MID
                  : PAL.OAK_LIGHT;
          setMatte(TUB_CX + dx, y, TUB_CZ + dz, col);
        }
      }
    }
  }

  // =========================================================================
  // 7. FORGED-IRON TONGS & HAMMERS TOOL RACK (East Cheek of Forge: x = 73..77)
  // =========================================================================
  // Horizontal iron rack bar bolted to east hearth cheek (y = 28..30, z = 18..52)
  for (let z = 18; z <= 52; z++) {
    setMetal(73, 29, z, PAL.IRON_MID);
    setMetal(74, 29, z, PAL.IRON_DARK);
    if (z === 20 || z === 50) {
      setMetal(72, 29, z, PAL.IRON_BRIGHT);
      setMetal(72, 28, z, PAL.IRON_DARK);
    }
  }
  // Hanging smithing tongs (z = 24 and z = 31)
  for (const tz of [24, 31]) {
    for (let y = 14; y <= 31; y++) {
      setMetal(75, y, tz - 1, PAL.IRON_MID);
      setMetal(75, y, tz + 1, PAL.IRON_MID);
    }
    setMetal(75, 29, tz, PAL.IRON_BRIGHT);
    setMetal(75, 32, tz, PAL.IRON_DARK);
  }
  // Hanging cross-peen hammer (z = 40) & heavy sledgehammer (z = 47)
  for (const [hz, headHalf] of [
    [40, 2],
    [47, 3],
  ]) {
    // Ash/oak handle hanging down
    for (let y = 15; y <= 29; y++) {
      setMatte(75, y, hz, y % 2 === 0 ? PAL.OAK_LIGHT : PAL.OAK_MID);
    }
    // Forged steel hammer head resting across rack
    for (let dz = -headHalf; dz <= headHalf; dz++) {
      for (let dy = 0; dy <= 2; dy++) {
        setMetal(75, 30 + dy, hz + dz, dy === 2 ? PAL.IRON_BRIGHT : PAL.IRON_DARK);
        setMetal(76, 30 + dy, hz + dz, PAL.IRON_MID);
      }
    }
  }

  const kineticParts = Object.freeze([]);
  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'north_bellows_rocker',
      kind: 'rocking_bellows',
      pivot: localPos(11.5, 46, 25),
      axis: Object.freeze([0, 0, 1]),
      maxAngleRad: 0.24,
      phaseOffsetRad: 0,
      cycleSeconds: 2.8,
    }),
    Object.freeze({
      id: 'south_bellows_rocker',
      kind: 'rocking_bellows',
      pivot: localPos(11.5, 46, 45),
      axis: Object.freeze([0, 0, 1]),
      maxAngleRad: 0.24,
      phaseOffsetRad: r4(Math.PI),
      cycleSeconds: 2.8,
    }),
  ]);

  const facilities = Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'dwarven_twin_bellows_hearth',
        kind: 'smithing_forge',
        position: localPos(FLUE_CX, FLUE_BOTTOM_VY, FLUE_CZ),
        fireboxMin: localPos(34, 34, 23),
        fireboxMax: localPos(58, 41, 47),
        flueChannel: FLUE_CHANNEL.name,
        bellowsCount: 2,
        fuelType: 'anthracite_coal',
        maxTempC: 1350,
        hasEmberBed: true,
      }),
    ]),
  });

  const atomicSpec = Object.freeze({
    domain: 'smithing_forge',
    hearthType: 'twin_bellows_dwarven_forge',
    thermalOutputKw: 48,
    peakTempC: 1350,
    bellows: Object.freeze({
      count: 2,
      phaseOffsetRad: r4(Math.PI),
      strokeMeters: 0.16,
      airflowLps: 42,
    }),
    anvil: Object.freeze({
      horns: 2,
      cladding: 'hammered_copper',
      hardyHole: true,
      position: localPos(aCx, 44, aCz),
    }),
    quenchTub: Object.freeze({
      capacityLiters: 85,
      liveWater: true,
      position: localPos(TUB_CX, TUB_WATER_VY, TUB_CZ),
    }),
    flue: Object.freeze({
      name: FLUE_CHANNEL.name,
      unobstructed: true,
      heightMeters: r4((FLUE_TOP_VY - FLUE_BOTTOM_VY) * VOXEL_SIZE),
    }),
  });

  const handle = finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    kineticParts,
    kineticMetadata,
    groundOffsetY: 0,
  });

  handle.fluidContainers = fluidContainers;
  handle.facilities = facilities;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const build = buildHm01DwarvenBellowsForge;
export default buildHm01DwarvenBellowsForge;

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
