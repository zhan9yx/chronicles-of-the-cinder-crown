/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_dwarf_greystone_house.js
 * Session 4 LA25 Batch A #2: `c6_homeland_dwarf_greystone_house` (灰岩矿屋).
 * Authentic 2-story dwarf starter-village greystone miner house (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) with deep granite ashlar plinth, stepped buttress piers, bronze-riveted
 * corner quoins, octagonal-arched iron-bound timber door with carved pickaxe lintel, heavy
 * slate-slab roof with bronze ridge spine and attic dormers, real hollow gable stone hearth
 * and continuous open copper-capped chimney flue (zero static fire or smoke voxels), full
 * 2-story walkable interior with timber-and-stone stairs, 20 transparent glass windows, 10
 * geometric rune banners and awnings, and copper-caged warm mining lanterns.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_dwarf_greystone_house';

const VS = 1 / 16; // 0.0625m
const W = 208;
const H = 216;
const D = 164;

const A = 28;
const B = 180;
const C = 32;
const D_WALL = 128;
const MID = 104;
const MIDZ = 80;

const GRADE = 14;
const F2_Y = 64; // Story 1 clear height 14..62 (48 cells = 3.0m), slab 62..64
const PLATE = 114; // Story 2 clear height 64..112 (48 cells = 3.0m)
const RIDGE_RISE = 46; // Slate roof ridge at y = 160

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'dwarf_greystone_house',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

// Axis-aligned calm shaders for crisp dwarf ashlar masonry and lean greedy meshing.
function dwarfAshlar(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.94);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function slateRoof(baseHex) {
  const lo = shadeColorHex(baseHex, 0.89);
  return (x, y) => ((y >> 2) & 1 ? baseHex : lo);
}

function plankFloor(baseHex) {
  const lo = shadeColorHex(baseHex, 0.92);
  return (x) => ((x >> 3) & 1 ? baseHex : lo);
}

function solidTone(baseHex) {
  const lo = shadeColorHex(baseHex, 0.92);
  return (x, y) => ((y >> 3) & 1 ? baseHex : lo);
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function createGridMapper(occ) {
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const yShift = -(GRADE * VS);
  return {
    toX: (x) => +((x - cx) * VS).toFixed(4),
    toY: (y) => +((y - occ.minY) * VS + yShift).toFixed(4),
    toZ: (z) => +((z - cz) * VS).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeH: +((occ.maxY - occ.minY + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +yShift.toFixed(4),
  };
}

function buildInteriorMeta(mapper) {
  const xMin = mapper.toX(A + 6);
  const xMax = mapper.toX(B - 6);
  const xSplit = mapper.toX(MID + 4);
  const zMin = mapper.toZ(C + 6);
  const zMax = mapper.toZ(D_WALL - 6);
  const f1Y = mapper.toY(GRADE);
  const f2Y = mapper.toY(F2_Y);
  const h1 = +((F2_Y - GRADE - 2) * VS).toFixed(4);
  const h2 = +((PLATE - F2_Y - 2) * VS).toFixed(4);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([h1, h2]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'miner_prep_and_hearth_hall',
        name: '一层矿石整备与壁炉起居厅',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f1Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f1Y + h1).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'hollow_gable_stone_fireplace',
          'ore_specimen_rack',
          'stone_and_oak_dining_table',
          'timber_stone_staircase',
        ]),
      }),
      Object.freeze({
        id: 'dwarf_bedroom_chamber',
        name: '二层矮人石木卧室',
        floor: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f2Y, z: zMin }),
          max: Object.freeze({ x: xSplit, y: +(f2Y + h2).toFixed(4), z: zMax }),
        }),
        features: Object.freeze(['oak_bedstead', 'iron_bound_chest', 'stairwell_balustrade']),
      }),
      Object.freeze({
        id: 'drafting_and_ledger_loft',
        name: '二层绘图算账阁',
        floor: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: xSplit, y: f2Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f2Y + h2).toFixed(4), z: zMax }),
        }),
        features: Object.freeze(['sloped_drafting_desk', 'mineral_ledger_shelves']),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_octagonal_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f1Y, z: mapper.toZ(D_WALL) }),
        widthM: +(22 * VS).toFixed(4),
        heightM: +(34 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'rear_ore_yard_door',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: f1Y, z: mapper.toZ(C) }),
        widthM: +(16 * VS).toFixed(4),
        heightM: +(28 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'upper_partition_doorway',
        face: 'interior',
        position: Object.freeze({ x: xSplit, y: f2Y, z: mapper.toZ(MIDZ + 12) }),
        widthM: +(16 * VS).toFixed(4),
        heightM: +(30 * VS).toFixed(4),
      }),
    ]),
    stairs: Object.freeze([
      Object.freeze({
        id: 'miner_hall_stair',
        fromFloor: 0,
        toFloor: 1,
        start: Object.freeze({ x: mapper.toX(A + 12), y: f1Y, z: mapper.toZ(C + 16) }),
        end: Object.freeze({ x: mapper.toX(A + 58), y: f2Y, z: mapper.toZ(C + 16) }),
        widthM: +(14 * VS).toFixed(4),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => +((x - MID) * VS).toFixed(4),
  toY: (y) => +((y - GRADE) * VS).toFixed(4),
  toZ: (z) => +((z - MIDZ) * VS).toFixed(4),
});

function addDwarfStoneWindow(g, face, plane, uCenter, vBase, halfW, winH, trimStone, bronzeTrim, ironBar, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 6, plane + dir * 2);
    const zOut = Math.max(plane - dir * 6, plane + dir * 2);
    // Deep recessed cutout through thick greystone wall
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    // Beveled geometric dwarf stone sill, lintel & side jambs
    g.box(u0 - 2, vBase - 1, plane + dir * 1, u1 + 2, vBase + 2, plane + dir * 4, trimStone);
    g.box(u0 - 2, vTop - 1, plane + dir * 1, u1 + 2, vTop + 3, plane + dir * 4, trimStone);
    g.box(u0 - 1, vBase, plane + dir * 1, u0 + 2, vTop, plane + dir * 3, trimStone);
    g.box(u1 - 2, vBase, plane + dir * 1, u1 + 1, vTop, plane + dir * 3, trimStone);
    // Bronze corner studs on stone lintel
    g.box(u0 - 1, vTop, plane + dir * 4, u0 + 1, vTop + 2, plane + dir * 4, bronzeTrim);
    g.box(u1 - 1, vTop, plane + dir * 4, u1 + 1, vTop + 2, plane + dir * 4, bronzeTrim);
    // Forged iron mullion & horizontal muntin
    g.box(uCenter, vBase + 2, plane, uCenter, vTop - 2, plane + dir * 1, ironBar);
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(u0 + 2, vMid, plane, u1 - 2, vMid, plane + dir * 1, ironBar);
    glassRecords.push({
      face,
      axis: 'z',
      x: uCenter,
      y: (vBase + vTop) * 0.5,
      z: plane,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    const xIn = Math.min(plane - dir * 6, plane + dir * 2);
    const xOut = Math.max(plane - dir * 6, plane + dir * 2);
    g.clearBox(xIn, vBase + 2, u0 + 2, xOut, vTop - 2, u1 - 2);
    g.box(plane + dir * 1, vBase - 1, u0 - 2, plane + dir * 4, vBase + 2, u1 + 2, trimStone);
    g.box(plane + dir * 1, vTop - 1, u0 - 2, plane + dir * 4, vTop + 3, u1 + 2, trimStone);
    g.box(plane + dir * 1, vBase, u0 - 1, plane + dir * 3, vTop, u0 + 2, trimStone);
    g.box(plane + dir * 1, vBase, u1 - 2, plane + dir * 3, vTop, u1 + 1, trimStone);
    g.box(plane + dir * 4, vTop, u0 - 1, plane + dir * 4, vTop + 2, u0 + 1, bronzeTrim);
    g.box(plane + dir * 4, vTop, u1 - 1, plane + dir * 4, vTop + 2, u1 + 1, bronzeTrim);
    g.box(plane, vBase + 2, uCenter, plane + dir * 1, vTop - 2, uCenter, ironBar);
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(plane, vMid, u0 + 2, plane + dir * 1, vMid, u1 - 2, ironBar);
    glassRecords.push({
      face,
      axis: 'x',
      x: plane,
      y: (vBase + vTop) * 0.5,
      z: uCenter,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  }
}

function addCopperMinerLantern(g, x, yTop, z, dropCells, bronzeColor, ironColor) {
  // Forged iron chain
  g.box(x, yTop - dropCells, z, x, yTop, z, ironColor);
  // Copper lantern cap & base
  g.box(x - 2, yTop - dropCells - 1, z - 2, x + 2, yTop - dropCells, z + 2, bronzeColor);
  g.box(x - 2, yTop - dropCells - 5, z - 2, x + 2, yTop - dropCells - 4, z + 2, bronzeColor);
  // Warm mining lamp core (`emissive_lamp`)
  g.box(x - 1, yTop - dropCells - 3, z - 1, x + 1, yTop - dropCells - 2, z + 1, 0xf2ab4b, 'emissive_lamp');
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Palette: deep dwarf granite + greystone ashlar + beveled light trim + patinated bronze/copper + heavy slate + dark oak
  const plinthGranite = paint('ashlar', 0x3f4348); // granite_plinth
  const wallGreystone = paint('ashlar', 0x5c6168); // greystone_ashlar_wall
  const upperStone = paint('ashlar', 0x696f77); // upper_greystone_wall
  const trimStone = solidTone(0x90969e); // beveled_stone_trim
  const jointStone = solidTone(0x34383d); // recessed_mortar_joint
  const chimneyStone = paint('ashlar', 0x4b5057); // chimney_granite_stone

  const bronzeTrim = paint('metal', 0xa07843); // patinated_bronze_trim
  const copperCap = paint('tile', 0x588274); // verdigris_copper_cap
  const forgedIron = solidTone(0x2a2d32); // forged_iron
  const slateSlab = paint('tile', 0x3a4048); // heavy_slate_roof
  const darkOak = paint('timber', 0x543825); // structural_dark_oak
  const oakPlank = paint('timber', 0x6e4d34); // oak_plank_floor
  const oreGold = solidTone(0xc69d46);
  const oreIron = solidTone(0x7c8691);

  // 1. Deep Granite Ashlar Foundation Plinth Grounded Solid to gy = 0
  g.box(A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, plinthGranite);
  // Front stone porch landing & stepped granite approach grounded to gy = 0
  g.box(MID - 26, 0, D_WALL + 4, MID + 26, GRADE, D_WALL + 18, plinthGranite);
  g.box(MID - 18, 0, D_WALL + 18, MID + 18, GRADE - 5, D_WALL + 23, plinthGranite);
  g.box(MID - 14, 0, D_WALL + 23, MID + 14, GRADE - 9, D_WALL + 27, plinthGranite);
  // Rear ore-cart stone pad grounded to gy = 0
  g.box(MID - 20, 0, C - 14, MID + 20, GRADE, C - 4, plinthGranite);
  // Right gable chimney masonry foundation pad grounded solid to gy = 0
  g.box(B - 10, 0, MIDZ - 14, B + 12, GRADE, MIDZ + 14, plinthGranite);

  // 2. Main 2-Story Thick Greystone Masonry Shell (6-cell walls)
  g.box(A, GRADE, C, B, F2_Y, D_WALL, wallGreystone);
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, upperStone);

  // Carve full 2-story walkable interior
  g.clearBox(A + 6, GRADE + 1, C + 6, B - 6, F2_Y - 3, D_WALL - 6);
  g.clearBox(A + 6, F2_Y + 1, C + 6, B - 6, PLATE - 2, D_WALL - 6);
  // Floor 1 dressed stone floor & Floor 2 heavy oak plank slab
  g.box(A + 6, GRADE, C + 6, B - 6, GRADE, D_WALL - 6, chimneyStone);
  g.box(A + 6, F2_Y - 2, C + 6, B - 6, F2_Y, D_WALL - 6, oakPlank);

  // 3. Four-Sided Wall Frames, Stepped Granite Buttresses & Bronze-Riveted Corner Quoins (grounded to gy = 0)
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const longPiers = [A + 4, A + 42, B - 42, B - 4];
  const sidePiers = [C + 4, MIDZ - 18, MIDZ + 18, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    // Beveled plinth cap, mid-story geometric stringcourse & heavy cornice
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone);
    stamp(A, F2_Y - 2, 0, B, F2_Y + 2, 4, trimStone);
    stamp(A, F2_Y, 0, B, F2_Y, 5, bronzeTrim);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, trimStone);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: F2_Y - 2, half: 4, stone: plinthGranite, trim: trimStone });
      steppedPier(stamp, { center: u, base: F2_Y + 2, spring: PLATE - 3, half: 3, stone: wallGreystone, trim: trimStone });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone);
    stamp(C, F2_Y - 2, 0, D_WALL, F2_Y + 2, 4, trimStone);
    stamp(C, F2_Y, 0, D_WALL, F2_Y, 5, bronzeTrim);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, trimStone);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: F2_Y - 2, half: 4, stone: plinthGranite, trim: trimStone });
      steppedPier(stamp, { center: u, base: F2_Y + 2, spring: PLATE - 3, half: 3, stone: wallGreystone, trim: trimStone });
    }
  }

  // Bronze-riveted geometric corner quoin plates at all 4 building corners (`青铜铆钉角饰`)
  for (const [qx, qz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    const sx = qx === A ? -3 : 1;
    const sz = qz === C ? -3 : 1;
    for (let qy = GRADE + 6; qy <= PLATE - 8; qy += 14) {
      g.box(qx + sx, qy, qz + sz, qx + sx + 2, qy + 5, qz + sz + 2, bronzeTrim);
      g.box(qx + sx + 1, qy + 2, qz + sz + 1, qx + sx + 1, qy + 3, qz + sz + 1, forgedIron);
    }
  }

  // 4. Front Octagonal-Arched Heavy Iron-Bound Door (`八角拱券重铁木门`) + Pickaxe Stone Lintel + Grounded Porch
  g.clearBox(MID - 11, GRADE + 1, D_WALL - 7, MID + 11, GRADE + 34, D_WALL + 7);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 24,
    radius: 11,
    thickness: 4,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: bronzeTrim,
  });
  // Carved dwarf pickaxe relief on heavy stone lintel above doorway (`矿镐纹石楣`)
  g.box(MID - 16, GRADE + 38, D_WALL + 2, MID + 16, GRADE + 45, D_WALL + 5, trimStone);
  g.box(MID - 1, GRADE + 39, D_WALL + 5, MID + 1, GRADE + 44, D_WALL + 6, bronzeTrim);
  g.box(MID - 9, GRADE + 42, D_WALL + 5, MID + 9, GRADE + 43, D_WALL + 6, forgedIron);
  g.box(MID - 11, GRADE + 40, D_WALL + 5, MID - 8, GRADE + 42, D_WALL + 6, forgedIron);
  g.box(MID + 8, GRADE + 40, D_WALL + 5, MID + 11, GRADE + 42, D_WALL + 6, forgedIron);
  // Heavy iron-strapped oak doors swung inward
  g.box(MID - 12, GRADE + 1, D_WALL - 13, MID - 10, GRADE + 30, D_WALL - 2, darkOak);
  g.box(MID + 10, GRADE + 1, D_WALL - 13, MID + 12, GRADE + 30, D_WALL - 2, darkOak);
  for (const hy of [GRADE + 8, GRADE + 22]) {
    g.box(MID - 13, hy, D_WALL - 11, MID - 9, hy + 2, D_WALL - 3, forgedIron);
    g.box(MID + 9, hy, D_WALL - 11, MID + 13, hy + 2, D_WALL - 3, forgedIron);
  }
  // Grounded dwarf porch stone piers & angled slate canopy
  for (const px of [MID - 22, MID + 22]) {
    g.box(px - 3, 0, D_WALL + 12, px + 3, GRADE + 12, D_WALL + 18, plinthGranite);
    g.box(px - 2, GRADE + 12, D_WALL + 13, px + 2, F2_Y - 8, D_WALL + 17, wallGreystone);
    g.box(px - 3, F2_Y - 10, D_WALL + 12, px + 3, F2_Y - 7, D_WALL + 18, bronzeTrim);
  }
  g.box(MID - 25, F2_Y - 9, D_WALL + 11, MID + 25, F2_Y - 5, D_WALL + 19, trimStone);
  for (let i = 0; i < 8; i += 1) {
    g.box(MID - 26, F2_Y - 5 + i, D_WALL + 1, MID + 26, F2_Y - 4 + i, D_WALL + 20 - i * 2, slateSlab);
  }

  // Rear ore-yard arched doorway
  g.clearBox(MID - 8, GRADE + 1, C - 7, MID + 8, GRADE + 28, C + 7);
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 20,
    radius: 8,
    thickness: 3,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: bronzeTrim,
  });

  // 5. Deep-Recessed Thick Stone-Framed Transparent Glass Windows (20 glass panes, zero emissive glass)
  const glassRecords = [];
  // Front facade: 2 on F1 + 3 on F2 = 5
  for (const wx of [A + 23, B - 23]) {
    addDwarfStoneWindow(g, 'front', D_WALL, wx, GRADE + 14, 7, 22, trimStone, bronzeTrim, forgedIron, glassRecords);
  }
  for (const wx of [A + 23, MID, B - 23]) {
    addDwarfStoneWindow(g, 'front', D_WALL, wx, F2_Y + 12, 7, 22, trimStone, bronzeTrim, forgedIron, glassRecords);
  }
  // Rear facade: 3 on F1 (flanking + sides) + 3 on F2 = 6
  for (const wx of [A + 23, B - 23]) {
    addDwarfStoneWindow(g, 'rear', C, wx, GRADE + 14, 7, 22, trimStone, bronzeTrim, forgedIron, glassRecords);
  }
  addDwarfStoneWindow(g, 'rear', C, MID - 24, GRADE + 14, 6, 20, trimStone, bronzeTrim, forgedIron, glassRecords);
  for (const wx of [A + 23, MID, B - 23]) {
    addDwarfStoneWindow(g, 'rear', C, wx, F2_Y + 12, 7, 22, trimStone, bronzeTrim, forgedIron, glassRecords);
  }
  // Left gable facade: 2 on F1 + 2 on F2 + 1 upper attic window = 5
  for (const wz of [C + 20, D_WALL - 20]) {
    addDwarfStoneWindow(g, 'left', A, wz, GRADE + 14, 7, 22, trimStone, bronzeTrim, forgedIron, glassRecords);
    addDwarfStoneWindow(g, 'left', A, wz, F2_Y + 12, 7, 22, trimStone, bronzeTrim, forgedIron, glassRecords);
  }
  addDwarfStoneWindow(g, 'left', A, MIDZ, PLATE + 8, 7, 20, trimStone, bronzeTrim, forgedIron, glassRecords);
  // Right gable facade (flanking stone chimney): 2 on F1 + 2 on F2 = 4 -> total 20 glassPanes
  for (const wz of [C + 18, D_WALL - 18]) {
    addDwarfStoneWindow(g, 'right', B, wz, GRADE + 14, 6, 20, trimStone, bronzeTrim, forgedIron, glassRecords);
    addDwarfStoneWindow(g, 'right', B, wz, F2_Y + 12, 6, 20, trimStone, bronzeTrim, forgedIron, glassRecords);
  }

  // 6. Heavy Slate-Slab Gable Roof (`lockRoof`) + Patinated Bronze Ridge Spine & Attic Dormer Vents
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: RIDGE_RISE,
    hip: false,
    kick: 2,
    sag: 0,
    cover: slateSlab,
    wall: upperStone,
    over: 8,
  });
  // Re-cut left attic gable window cleanly through gable stone fill
  g.clearBox(A - 4, PLATE + 10, MIDZ - 5, A + 6, PLATE + 26, MIDZ + 5);

  const ridgeY = PLATE + RIDGE_RISE;
  // Raised patinated bronze ridge spine with geometric crest blocks (`青铜脊线`)
  g.box(A - 10, ridgeY - 1, MIDZ - 3, B + 10, ridgeY + 3, MIDZ + 3, bronzeTrim);
  for (let rx = A; rx <= B; rx += 16) {
    g.box(rx - 2, ridgeY + 3, MIDZ - 2, rx + 2, ridgeY + 6, MIDZ + 2, copperCap);
  }
  // Front & Rear Attic Dormer Louver Vents (`阁楼气窗`) projecting cleanly from roof slopes
  for (const [dz, dir] of [[D_WALL - 10, 1], [C + 10, -1]]) {
    for (const dx of [MID - 32, MID + 32]) {
      g.box(dx - 8, PLATE + 8, dz - 6, dx + 8, PLATE + 24, dz + 6, upperStone);
      g.box(dx - 9, PLATE + 24, dz - 7, dx + 9, PLATE + 26, dz + 7, slateSlab);
      g.box(dx - 7, PLATE + 27, dz - 6, dx + 7, PLATE + 29, dz + 6, bronzeTrim);
      // Recessed louver opening
      g.clearBox(dx - 5, PLATE + 11, dz + dir * 2, dx + 5, PLATE + 21, dz + dir * 7);
      g.box(dx - 5, PLATE + 15, dz + dir * 4, dx + 5, PLATE + 16, dz + dir * 5, forgedIron);
      g.box(dx - 5, PLATE + 19, dz + dir * 4, dx + 5, PLATE + 20, dz + dir * 5, forgedIron);
    }
  }

  // 7. RIGHT GABLE THICK STONE FIREPLACE & CONTINUOUS HOLLOW COPPER-CAPPED CHIMNEY (ZERO FIRE/SMOKE!)
  const stackTop = ridgeY + 18; // 178
  // Thick grounded fireplace hearth breast (`y = 0 .. F2_Y - 2`)
  g.box(B - 12, 0, MIDZ - 14, B + 10, GRADE + 28, MIDZ + 14, chimneyStone);
  g.box(B - 13, GRADE + 26, MIDZ - 15, B + 11, GRADE + 29, MIDZ + 15, trimStone);
  // Tapering exterior gable stone chimney shaft (`y = GRADE + 29 .. stackTop - 7`)
  g.box(B - 7, GRADE + 29, MIDZ - 10, B + 10, PLATE + 10, MIDZ + 10, chimneyStone);
  g.box(B - 6, PLATE + 11, MIDZ - 9, B + 9, stackTop - 7, MIDZ + 9, chimneyStone);
  // Bronze collar bands around upper chimney shaft
  for (const cy of [PLATE + 14, ridgeY + 2]) {
    g.box(B - 7, cy, MIDZ - 10, B + 10, cy + 2, MIDZ + 10, bronzeTrim);
  }
  // Four bronze-and-stone corner piers supporting the dwarf copper rain cap
  for (const [px, pz] of [
    [B - 5, MIDZ - 8],
    [B + 6, MIDZ - 8],
    [B - 5, MIDZ + 6],
    [B + 6, MIDZ + 6],
  ]) {
    g.box(px, stackTop - 7, pz, px + 2, stackTop - 1, pz + 2, bronzeTrim);
  }
  // Stepped patinated copper chimney cap (`矮人铜帽`)
  g.box(B - 8, stackTop - 1, MIDZ - 11, B + 11, stackTop + 1, MIDZ + 11, copperCap);
  g.box(B - 6, stackTop + 2, MIDZ - 9, B + 9, stackTop + 3, MIDZ + 9, bronzeTrim);

  // CARVE CLEAN EMPTY HEARTH FIREBOX + CONTINUOUS HOLLOW FLUE ALL THE WAY THROUGH TO TOP VENTS
  g.clearBox(B - 14, GRADE + 2, MIDZ - 8, B + 2, GRADE + 22, MIDZ + 8);
  g.clearBox(B - 2, GRADE + 2, MIDZ - 4, B + 5, stackTop - 2, MIDZ + 4);
  // Open side vent channels under the copper rain cap
  g.clearBox(B - 7, stackTop - 6, MIDZ - 5, B + 11, stackTop - 2, MIDZ + 5);
  g.clearBox(B - 3, stackTop - 6, MIDZ - 10, B + 6, stackTop - 2, MIDZ + 10);

  // 8. TRUE 2-STORY WALKABLE INTERIOR: F1 HEARTH HALL, STAIRS, F2 BEDROOM & DRAFTING LOFT
  // Structural granite interior columns supporting F2 slab & roof tie beams
  for (const [ix, iz] of [
    [MID - 24, MIDZ - 16],
    [MID + 24, MIDZ - 16],
    [MID - 24, MIDZ + 16],
    [MID + 24, MIDZ + 16],
  ]) {
    g.box(ix - 2, GRADE + 1, iz - 2, ix + 2, F2_Y - 3, iz + 2, plinthGranite);
    g.box(ix - 2, F2_Y + 1, iz - 2, ix + 2, PLATE - 2, iz + 2, darkOak);
  }
  // Interior timber-and-stone staircase ascending from F1 (`A+12`) to F2 (`A+58`) along north wall (`z = C+9..C+23`)
  g.clearBox(A + 10, F2_Y - 3, C + 8, A + 60, F2_Y + 2, C + 25); // Clean stairwell opening in F2 slab
  const stairSteps = 22;
  for (let s = 0; s < stairSteps; s += 1) {
    const sx0 = A + 12 + s * 2;
    const syTop = GRADE + 2 + Math.round(((s + 1) * (F2_Y - GRADE - 1)) / stairSteps);
    g.box(sx0, GRADE + 1, C + 9, sx0 + 2, syTop - 2, C + 23, chimneyStone);
    g.box(sx0, syTop - 1, C + 9, sx0 + 2, syTop, C + 23, darkOak);
  }
  // F2 stairwell safety balustrade
  g.box(A + 10, F2_Y + 1, C + 25, A + 60, F2_Y + 11, C + 26, darkOak);
  g.box(A + 10, F2_Y + 11, C + 24, A + 60, F2_Y + 12, C + 27, bronzeTrim);

  // Floor 1 furnishings: stone-and-oak dining table & benches + west wall ore specimen rack
  g.box(MID - 16, GRADE + 1, MIDZ - 8, MID + 14, GRADE + 10, MIDZ + 8, plinthGranite);
  g.box(MID - 18, GRADE + 10, MIDZ - 10, MID + 16, GRADE + 12, MIDZ + 10, oakPlank);
  g.box(MID - 14, GRADE + 1, MIDZ - 17, MID + 12, GRADE + 6, MIDZ - 13, darkOak);
  g.box(MID - 14, GRADE + 1, MIDZ + 13, MID + 12, GRADE + 6, MIDZ + 17, darkOak);
  // West wall ore specimen & mining tool rack (`矿石样本架`)
  g.box(A + 7, GRADE + 1, MIDZ - 18, A + 14, GRADE + 26, MIDZ + 18, darkOak);
  g.clearBox(A + 9, GRADE + 4, MIDZ - 15, A + 15, GRADE + 23, MIDZ + 15);
  for (const sy of [GRADE + 8, GRADE + 16]) {
    g.box(A + 8, sy, MIDZ - 16, A + 14, sy + 1, MIDZ + 16, oakPlank);
    g.box(A + 9, sy + 2, MIDZ - 10, A + 12, sy + 4, MIDZ - 5, oreGold);
    g.box(A + 9, sy + 2, MIDZ + 3, A + 12, sy + 4, MIDZ + 9, oreIron);
  }

  // Floor 2 interior partition wall with walkable doorway dividing bedroom & drafting loft
  const partX = MID + 4;
  g.box(partX - 2, F2_Y + 1, C + 6, partX + 2, PLATE - 2, D_WALL - 6, upperStone);
  g.clearBox(partX - 3, F2_Y + 1, MIDZ + 4, partX + 3, F2_Y + 31, MIDZ + 20);
  // F2 West Bedroom: heavy oak bedstead & iron-bound storage chest
  g.box(A + 10, F2_Y + 1, D_WALL - 28, A + 38, F2_Y + 9, D_WALL - 10, darkOak);
  g.box(A + 12, F2_Y + 9, D_WALL - 26, A + 36, F2_Y + 11, D_WALL - 12, trimStone);
  g.box(A + 10, F2_Y + 1, D_WALL - 40, A + 22, F2_Y + 9, D_WALL - 32, darkOak);
  g.box(A + 10, F2_Y + 8, D_WALL - 40, A + 22, F2_Y + 9, D_WALL - 32, bronzeTrim);
  // F2 East Drafting & Accounting Loft: sloped drafting desk & ledger bookshelf
  g.box(B - 30, F2_Y + 1, D_WALL - 24, B - 10, F2_Y + 12, D_WALL - 12, darkOak);
  g.box(B - 31, F2_Y + 12, D_WALL - 25, B - 9, F2_Y + 14, D_WALL - 11, oakPlank);
  g.box(B - 36, F2_Y + 1, C + 8, B - 12, F2_Y + 26, C + 14, darkOak);

  // 9. Copper-Caged Warm Mining Lanterns (`铜笼暖光矿灯`, emissive_lamp)
  addCopperMinerLantern(g, MID - 16, F2_Y - 9, D_WALL + 14, 10, bronzeTrim, forgedIron);
  addCopperMinerLantern(g, MID + 16, F2_Y - 9, D_WALL + 14, 10, bronzeTrim, forgedIron);
  addCopperMinerLantern(g, MID, GRADE + 38, C - 5, 6, bronzeTrim, forgedIron);
  addCopperMinerLantern(g, MID, F2_Y - 3, MIDZ, 12, bronzeTrim, forgedIron);
  addCopperMinerLantern(g, MID - 26, PLATE - 3, MIDZ, 12, bronzeTrim, forgedIron);
  addCopperMinerLantern(g, MID + 32, PLATE - 3, MIDZ, 12, bronzeTrim, forgedIron);

  // 10. 10 Dwarf Geometric Rune Banners & Awning Cloths (`clothParts: 10 >= 8`)
  const bannerAnchors = [
    // Front facade (4 banners)
    { axis: 'z', x: A + 23, y: PLATE - 8, z: D_WALL + 4, w: 0.68, h: 1.5, tint: 0x2f4d68, phase: 0.2 },
    { axis: 'z', x: A + 42, y: F2_Y + 10, z: D_WALL + 5, w: 0.56, h: 1.35, tint: 0x8b5a2b, phase: 0.9 },
    { axis: 'z', x: B - 42, y: F2_Y + 10, z: D_WALL + 5, w: 0.56, h: 1.35, tint: 0x8b5a2b, phase: 1.6 },
    { axis: 'z', x: B - 23, y: PLATE - 8, z: D_WALL + 4, w: 0.68, h: 1.5, tint: 0x2f4d68, phase: 2.3 },
    // Rear facade (2 banners)
    { axis: 'z', x: A + 42, y: PLATE - 8, z: C - 4, w: 0.64, h: 1.45, tint: 0x3b4e5e, phase: 3.1 },
    { axis: 'z', x: B - 42, y: PLATE - 8, z: C - 4, w: 0.64, h: 1.45, tint: 0x3b4e5e, phase: 3.9 },
    // Left & Right gable facades (2 per side)
    { axis: 'x', x: A - 4, y: PLATE - 8, z: MIDZ - 18, w: 0.62, h: 1.42, tint: 0x2f4d68, phase: 0.7 },
    { axis: 'x', x: A - 4, y: PLATE - 8, z: MIDZ + 18, w: 0.62, h: 1.42, tint: 0x8b5a2b, phase: 2.1 },
    { axis: 'x', x: B + 4, y: PLATE - 8, z: C + 18, w: 0.58, h: 1.35, tint: 0x8b5a2b, phase: 3.4 },
    { axis: 'x', x: B + 4, y: PLATE - 8, z: D_WALL - 18, w: 0.58, h: 1.35, tint: 0x2f4d68, phase: 4.8 },
  ];

  // Physical bronze-capped iron crossbars mounting banners to greystone wall
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 5, b.y, b.z - 1, b.x + 5, b.y + 1, b.z + 1, bronzeTrim);
    } else {
      g.box(b.x - 1, b.y, b.z - 5, b.x + 1, b.y + 1, b.z + 5, bronzeTrim);
    }
  }

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
    glassRecords.map((w) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(w.x), mapper.toY(w.y), mapper.toZ(w.z)]),
        size: Object.freeze([w.w, w.h]),
        ...(w.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: 0xc2d4dd,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(b.axis === 'x' ? b.x + (b.x < MID ? -0.5 : 0.5) : b.x),
          mapper.toY(b.y) - b.h * 0.5,
          mapper.toZ(b.axis === 'z' ? b.z + (b.z > MIDZ ? 0.5 : -0.5) : b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        ...(b.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);

  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'dwarf',
    wealthTier: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  const yShift = -(GRADE * VS);
  const h = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
  });

  // Strict Ground Offset Y shift: translate every buffer's positions[k+1] & buf.bounds, sync handle/object3D bounds, set groundOffsetY = 0
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: {
          x: buf.bounds.min.x,
          y: +(buf.bounds.min.y + yShift).toFixed(5),
          z: buf.bounds.min.z,
        },
        max: {
          x: buf.bounds.max.x,
          y: +(buf.bounds.max.y + yShift).toFixed(5),
          z: buf.bounds.max.z,
        },
      };
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.0625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.1625},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.0625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1484,"y":0,"z":0.1031},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1484,"y":0,"z":-0.6469},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1484,"y":0,"z":0.1031},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1484,"y":0,"z":-0.0763},"yaw":3.1416},"contactLocal":{"position":{"x":1.1484,"y":0,"z":-0.7762},"yaw":3.1416},"exitLocal":{"position":{"x":1.1484,"y":0,"z":-0.0763},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.1625]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1484,0,-0.6469],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1484,0,-0.7762],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.7376,12.175,9.425],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3275,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.995,"z":0,"hx":2.1613,"hz":3.2775,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.2013,"z":0,"hx":1.955,"hz":3.2775,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.9143,0,0],[1.2238,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.995,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.2013,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.3275,"z":0,"hx":1.8288,"hz":3.2775,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.8688,"z":0,"hx":2.2876,"hz":3.2775,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.4131,0,0],[0.725,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.3275,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.8688,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
