/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/la34_floating_bamboo_herb_bazaar.js
 * Session 4 LA34 #2: `c4_mf_bld_floating_bamboo_herb_bazaar` (雾沼青石桩苦竹连廊水上百草市集).
 * Authentic 1-story mistfen waterside herb bazaar (`VS = 1/16`, `GRADE = 14`, `minY = -0.875m`)
 * built on grounded bluestone bridge piers, woven bitter-bamboo arcades, multi-tier upturned
 * thatch-and-bamboo roofs, a recessed dry-laid stone herb-washing basin (zero static water
 * voxels, registered in `spec.waterBasin`), stepped herb and mushroom display stalls, hanging
 * herb baskets, walkable front bazaar gallery and rear herb-drying storage room, 18 bamboo-grid
 * transparent glass windows, 14 indigo hemp banners and awnings, and spore-cage hanging lamps.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
// Semantic material surface alignment: docs/architecture_research/semantic_material_table.json
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_mf_bld_floating_bamboo_herb_bazaar';

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 188;
const D = 180;

const A = 28;
const B = 196;
const C = 32;
const D_WALL = 132;
const MID = 112;
const MIDZ = 82;

const GRADE = 14;
const PLATE = 84; // Clear bazaar hall height 14..82 (68 cells = 4.25m)
const RIDGE_RISE = 42; // Main upturned thatch-bamboo roof ridge at y = 126

// Recessed dry-laid stone herb-washing basin bounds (ZERO static water voxels)
const BASIN_X0 = MID + 28; // 140
const BASIN_X1 = B - 12; // 184
const BASIN_Z0 = D_WALL + 6; // 138
const BASIN_Z1 = D_WALL + 20; // 152
const BASIN_FLOOR_Y = 5;
const BASIN_WATER_Y = 12;
const BASIN_RIM_Y = GRADE + 2; // 16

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
  shortName: 'floating_bamboo_herb_bazaar',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  waterBasin: Object.freeze({
    kind: 'dry_stone_herb_washing_basin',
    floorY: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4), // -0.5625m
    rimY: +((BASIN_RIM_Y - GRADE) * VS).toFixed(4), // +0.125m
    surfaceY: +((BASIN_WATER_Y - GRADE) * VS).toFixed(4), // -0.125m
    min: Object.freeze({
      x: +((BASIN_X0 - MID) * VS).toFixed(4),
      y: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4),
      z: +((BASIN_Z0 - MIDZ) * VS).toFixed(4),
    }),
    max: Object.freeze({
      x: +((BASIN_X1 - MID) * VS).toFixed(4),
      y: +((BASIN_RIM_Y - GRADE) * VS).toFixed(4),
      z: +((BASIN_Z1 - MIDZ) * VS).toFixed(4),
    }),
    outlets: Object.freeze([
      Object.freeze({
        kind: 'bamboo_inlet_spout',
        x: +((BASIN_X0 - MID) * VS).toFixed(4),
        y: +((BASIN_RIM_Y - GRADE) * VS).toFixed(4),
        z: +(((BASIN_Z0 + BASIN_Z1) * 0.5 - MIDZ) * VS).toFixed(4),
      }),
      Object.freeze({
        kind: 'stone_overflow_drain',
        x: +((BASIN_X1 - MID) * VS).toFixed(4),
        y: +((BASIN_WATER_Y - GRADE) * VS).toFixed(4),
        z: +((BASIN_Z1 - MIDZ) * VS).toFixed(4),
      }),
    ]),
  }),
});

// Axis-aligned calm shaders for mistfen bluestone, bitter bamboo, and thatch-bamboo roofing.
function bluestoneMasonry(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.94);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function bambooThatchRoof(baseHex) {
  const lo = shadeColorHex(baseHex, 0.87);
  return (x, y) => ((y >> 2) & 1 ? baseHex : lo);
}

function bambooDeck(baseHex) {
  const lo = shadeColorHex(baseHex, 0.91);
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
  const xMin = mapper.toX(A + 5);
  const xMax = mapper.toX(B - 5);
  const zMin = mapper.toZ(C + 5);
  const zSplit = mapper.toZ(MIDZ - 6);
  const zMax = mapper.toZ(D_WALL - 5);
  const f0Y = mapper.toY(GRADE);
  const clearH = +((PLATE - GRADE - 2) * VS).toFixed(4);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'front_bamboo_herb_gallery',
        name: '前敞苦竹百草市集连廊',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zSplit }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'stepped_herb_and_mushroom_stalls',
          'dry_stone_herb_washing_basin',
          'hanging_herb_baskets',
          'spore_cage_hanging_lanterns',
        ]),
      }),
      Object.freeze({
        id: 'rear_herb_drying_and_storage_room',
        name: '后侧草药烘干仓储小间',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH).toFixed(4), z: zSplit }),
        }),
        features: Object.freeze([
          'multi_tier_bamboo_drying_racks',
          'apothecary_mortar_bench',
          'sealed_spore_herb_crocks',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_bazaar_arcade_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(32 * VS).toFixed(4),
        heightM: +(38 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'rear_herb_dock_door',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(C) }),
        widthM: +(20 * VS).toFixed(4),
        heightM: +(32 * VS).toFixed(4),
      }),
    ]),
    stairs: Object.freeze([]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => +((x - MID) * VS).toFixed(4),
  toY: (y) => +((y - GRADE) * VS).toFixed(4),
  toZ: (z) => +((z - MIDZ) * VS).toFixed(4),
});

function addBambooLatticeWindow(g, face, plane, uCenter, vBase, halfW, winH, darkBamboo, paleBamboo, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 5, plane + dir * 2);
    const zOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    g.box(u0 - 2, vBase - 1, plane + dir * 1, u1 + 2, vBase + 2, plane + dir * 4, paleBamboo);
    g.box(u0 - 2, vTop - 1, plane + dir * 1, u1 + 2, vTop + 2, plane + dir * 4, darkBamboo);
    g.box(u0 - 1, vBase, plane + dir * 1, u0 + 2, vTop, plane + dir * 3, darkBamboo);
    g.box(u1 - 2, vBase, plane + dir * 1, u1 + 1, vTop, plane + dir * 3, darkBamboo);
    // Bamboo grid mullions
    g.box(uCenter, vBase + 2, plane, uCenter, vTop - 2, plane + dir * 1, paleBamboo);
    const v1 = vBase + Math.floor(winH * 0.35);
    const v2 = vBase + Math.floor(winH * 0.68);
    g.box(u0 + 2, v1, plane, u1 - 2, v1, plane + dir * 1, paleBamboo);
    g.box(u0 + 2, v2, plane, u1 - 2, v2, plane + dir * 1, paleBamboo);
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
    const xIn = Math.min(plane - dir * 5, plane + dir * 2);
    const xOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(xIn, vBase + 2, u0 + 2, xOut, vTop - 2, u1 - 2);
    g.box(plane + dir * 1, vBase - 1, u0 - 2, plane + dir * 4, vBase + 2, u1 + 2, paleBamboo);
    g.box(plane + dir * 1, vTop - 1, u0 - 2, plane + dir * 4, vTop + 2, u1 + 2, darkBamboo);
    g.box(plane + dir * 1, vBase, u0 - 1, plane + dir * 3, vTop, u0 + 2, darkBamboo);
    g.box(plane + dir * 1, vBase, u1 - 2, plane + dir * 3, vTop, u1 + 1, darkBamboo);
    g.box(plane, vBase + 2, uCenter, plane + dir * 1, vTop - 2, uCenter, paleBamboo);
    const v1 = vBase + Math.floor(winH * 0.35);
    const v2 = vBase + Math.floor(winH * 0.68);
    g.box(plane, v1, u0 + 2, plane + dir * 1, v1, u1 - 2, paleBamboo);
    g.box(plane, v2, u0 + 2, plane + dir * 1, v2, u1 - 2, paleBamboo);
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

function addSporeCageLantern(g, x, yTop, z, dropCells, cageColor) {
  g.box(x, yTop - dropCells, z, x, yTop, z, cageColor);
  g.box(x - 2, yTop - dropCells - 1, z - 2, x + 2, yTop - dropCells, z + 2, cageColor);
  g.box(x - 2, yTop - dropCells - 5, z - 2, x + 2, yTop - dropCells - 4, z + 2, cageColor);
  // Bioluminescent spore-lantern glow (`emissive_lamp`)
  g.box(x - 1, yTop - dropCells - 3, z - 1, x + 1, yTop - dropCells - 2, z + 1, 0x9ef0a8, 'emissive_lamp');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Palette: mistfen bluestone + bitter-bamboo stalks + pale woven bamboo + indigo hemp + marsh herbs & mushrooms
  const bluestonePlinth = paint('ashlar', 0x4c5a5c);
  const bluestoneWall = paint('ashlar', 0x5b6b6d);
  const trimBluestone = solidTone(0x8fa1a3);
  const jointStone = solidTone(0x3a4648);

  const darkBamboo = paint('timber', 0x4b5c34);
  const bitterBamboo = paint('timber', 0x6d7f46);
  const paleBamboo = solidTone(0xa8a56e);
  const wovenPlaster = paint('plaster', 0xc6c0a6);
  const deckBamboo = paint('timber', 0x8b7e54);
  const thatchRoof = paint('tile', 0x5d643d);
  const rattanBasket = solidTone(0x9e7d4a);
  const herbEmerald = solidTone(0x428a56);
  const sporeIndigo = solidTone(0x48588f);
  const clayCrock = solidTone(0x8c593c);

  const matByColor = new Map([
    [bluestonePlinth, 'stone'],
    [bluestoneWall, 'ashlar'],
    [trimBluestone, 'ashlar'],
    [jointStone, 'stone'],
    [darkBamboo, 'timber'],
    [bitterBamboo, 'timber'],
    [paleBamboo, 'timber'],
    [wovenPlaster, 'plaster'],
    [deckBamboo, 'timber'],
    [thatchRoof, 'thatch'],
    [rattanBasket, 'timber'],
    [herbEmerald, 'foliage'],
    [sporeIndigo, 'foliage'],
    [clayCrock, 'glaze'],
  ]);
  const resolveMat = (c, m) => (m === null || m === undefined || m === 1) ? (matByColor.get(c) ?? 'timber') : m;
  const rawBox = g.box.bind(g);
  const rawSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => rawBox(x0, y0, z0, x1, y1, z1, c, resolveMat(c, m));
  g.set = (x, y, z, c, m) => rawSet(x, y, z, c, resolveMat(c, m));

  // 1. Grounded Bluestone Bridge Piers & Waterside Foundation Plinth (100% solid to gy = 0)
  g.box(A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, bluestonePlinth);
  // Front waterside gallery deck foundation & bluestone approach steps grounded to gy = 0
  g.box(A + 2, 0, D_WALL + 4, B - 2, GRADE, D_WALL + 24, bluestonePlinth);
  g.box(MID - 22, 0, D_WALL + 24, MID + 22, GRADE - 5, D_WALL + 29, bluestonePlinth);
  g.box(MID - 16, 0, D_WALL + 29, MID + 16, GRADE - 9, D_WALL + 33, bluestonePlinth);
  // Rear herb-landing bluestone pier deck grounded to gy = 0
  g.box(MID - 22, 0, C - 14, MID + 22, GRADE, C - 4, bluestonePlinth);
  // Prominent submerged-grade bluestone corner bridge piers flaring outward to gy = 0
  for (const [px, pz, sx, sz] of [
    [A, C, -1, -1],
    [B, C, 1, -1],
    [A, D_WALL + 22, -1, 1],
    [B, D_WALL + 22, 1, 1],
  ]) {
    g.box(px + sx * 6, 0, pz + sz * 6, px - sx * 2, GRADE + 4, pz - sz * 2, bluestoneWall);
  }

  // 2. TRUE RECESSED DRY-LAID STONE HERB-WASHING BASIN (`引水洗药池`, ZERO STATIC WATER VOXELS!)
  g.box(BASIN_X0 - 3, 0, BASIN_Z0 - 3, BASIN_X1 + 3, GRADE, BASIN_Z1 + 3, bluestoneWall);
  g.clearBox(BASIN_X0, BASIN_FLOOR_Y, BASIN_Z0, BASIN_X1, GRADE + 22, BASIN_Z1);
  // Dressed bluestone coping curb (`y = GRADE .. BASIN_RIM_Y`)
  g.box(BASIN_X0 - 2, GRADE, BASIN_Z0 - 2, BASIN_X1 + 2, BASIN_RIM_Y, BASIN_Z0, trimBluestone);
  g.box(BASIN_X0 - 2, GRADE, BASIN_Z1, BASIN_X1 + 2, BASIN_RIM_Y, BASIN_Z1 + 2, trimBluestone);
  g.box(BASIN_X0 - 2, GRADE, BASIN_Z0 - 2, BASIN_X0, BASIN_RIM_Y, BASIN_Z1 + 2, trimBluestone);
  g.box(BASIN_X1, GRADE, BASIN_Z0 - 2, BASIN_X1 + 2, BASIN_RIM_Y, BASIN_Z1 + 2, trimBluestone);
  // Carved bamboo water-inlet spout on west rim & notched stone overflow drain on east rim
  const basinMidZ = Math.floor((BASIN_Z0 + BASIN_Z1) * 0.5);
  g.box(BASIN_X0 - 5, BASIN_RIM_Y + 1, basinMidZ - 1, BASIN_X0 + 3, BASIN_RIM_Y + 2, basinMidZ + 1, paleBamboo);
  g.clearBox(BASIN_X1 - 1, BASIN_WATER_Y, BASIN_Z1 - 2, BASIN_X1 + 3, BASIN_RIM_Y + 1, BASIN_Z1 + 3);

  // 3. Main 1-Story Woven Bitter-Bamboo & Bluestone Bazaar Shell (5-cell walls)
  g.box(A, GRADE, C, B, GRADE + 16, D_WALL, bluestoneWall);
  g.box(A, GRADE + 17, C, B, PLATE, D_WALL, wovenPlaster);

  // Carve walkable interior (front open herb bazaar gallery + rear herb-drying storage room)
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  // Split-bamboo flooring inside hall and on front waterside walkway (avoiding basin cavity)
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, deckBamboo);
  g.box(A + 4, GRADE, D_WALL + 4, BASIN_X0 - 3, GRADE, D_WALL + 22, deckBamboo);

  // 4. Four-Sided Wall Frames, Stepped Bluestone Piers & Bitter-Bamboo Structural Ribs
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const longPiers = [A + 4, A + 40, A + 74, B - 74, B - 40, B - 4];
  const sidePiers = [C + 4, MIDZ - 18, MIDZ + 18, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimBluestone);
    stamp(A, GRADE + 15, 0, B, GRADE + 17, 3, darkBamboo);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, darkBamboo);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 16, half: 3, stone: bluestoneWall, trim: trimBluestone });
      steppedPier(stamp, { center: u, base: GRADE + 17, spring: PLATE - 3, half: 2, stone: bitterBamboo, trim: paleBamboo });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimBluestone);
    stamp(C, GRADE + 15, 0, D_WALL, GRADE + 17, 3, darkBamboo);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, darkBamboo);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 16, half: 3, stone: bluestoneWall, trim: trimBluestone });
      steppedPier(stamp, { center: u, base: GRADE + 17, spring: PLATE - 3, half: 2, stone: bitterBamboo, trim: paleBamboo });
    }
  }

  // 5. Front Wide Bazaar Arcade Portal, Stepped Herb & Mushroom Display Stalls & Hanging Herb Baskets
  g.clearBox(MID - 16, GRADE + 1, D_WALL - 6, MID + 16, GRADE + 38, D_WALL + 6);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 25,
    radius: 16,
    thickness: 3,
    depth: 4,
    stone: darkBamboo,
    joint: paleBamboo,
    key: trimBluestone,
  });
  // Rear herb-dock doorway
  g.clearBox(MID - 10, GRADE + 1, C - 6, MID + 10, GRADE + 32, C + 6);
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 22,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: darkBamboo,
    joint: jointStone,
    key: paleBamboo,
  });

  // Six bitter-bamboo waterside arcade columns grounded in bluestone piers to gy = 0
  for (const px of [A + 8, A + 44, MID - 22, MID + 22, B - 44, B - 8]) {
    g.box(px - 3, 0, D_WALL + 19, px + 3, GRADE + 5, D_WALL + 24, bluestoneWall);
    g.box(px - 2, GRADE + 5, D_WALL + 20, px + 2, PLATE - 12, D_WALL + 23, bitterBamboo);
    // Bamboo curved brackets
    for (let k = 0; k < 5; k += 1) {
      g.box(px - 2 - k, PLATE - 17 + k, D_WALL + 20, px - k, PLATE - 15 + k, D_WALL + 23, paleBamboo);
      g.box(px + k, PLATE - 17 + k, D_WALL + 20, px + 2 + k, PLATE - 15 + k, D_WALL + 23, paleBamboo);
    }
  }
  // West front gallery stepped herb & mushroom display stall (`草药菌菇阶梯展台`)
  g.box(A + 12, GRADE + 1, D_WALL + 6, MID - 24, GRADE + 11, D_WALL + 17, darkBamboo);
  g.box(A + 12, GRADE + 11, D_WALL + 6, MID - 24, GRADE + 17, D_WALL + 11, bitterBamboo);
  for (let hx = A + 16; hx <= MID - 28; hx += 10) {
    // Emerald marsh herb bundles & indigo mushrooms on stepped tiers
    g.box(hx - 2, GRADE + 17, D_WALL + 7, hx + 2, GRADE + 21, D_WALL + 10, herbEmerald);
    g.box(hx - 2, GRADE + 12, D_WALL + 13, hx + 2, GRADE + 15, D_WALL + 16, sporeIndigo);
  }
  // Front overhanging upturned bamboo-thatch gallery roof
  g.box(A + 4, PLATE - 13, D_WALL + 19, B - 4, PLATE - 10, D_WALL + 24, darkBamboo);
  for (let i = 0; i < 9; i += 1) {
    g.box(A + 2, PLATE - 10 + i, D_WALL + 1, B - 2, PLATE - 9 + i, D_WALL + 26 - i * 2, thatchRoof);
  }
  g.box(A + 1, PLATE - 9, D_WALL + 25, B - 1, PLATE - 7, D_WALL + 27, paleBamboo);

  // Hanging woven rattan herb baskets (`悬挂药篓`) under the front gallery eaves
  for (const bx of [A + 26, A + 62, B - 62, B - 26]) {
    g.box(bx, PLATE - 22, D_WALL + 14, bx, PLATE - 12, D_WALL + 14, paleBamboo);
    g.box(bx - 3, PLATE - 26, D_WALL + 11, bx + 3, PLATE - 21, D_WALL + 17, rattanBasket);
    g.box(bx - 2, PLATE - 21, D_WALL + 12, bx + 2, PLATE - 19, D_WALL + 16, herbEmerald);
  }

  // 6. Bamboo-Lattice Transparent Glass Windows (`glassPanes = 18 >= 16`, zero emissive glass)
  const glassRecords = [];
  // Front facade: 4 windows
  for (const wx of [A + 22, A + 56, B - 56, B - 22]) {
    addBambooLatticeWindow(g, 'front', D_WALL, wx, GRADE + 22, 7, 26, darkBamboo, paleBamboo, glassRecords);
  }
  // Rear facade: 4 main windows + 1 transom above rear door = 5
  for (const wx of [A + 22, A + 56, B - 56, B - 22]) {
    addBambooLatticeWindow(g, 'rear', C, wx, GRADE + 22, 7, 26, darkBamboo, paleBamboo, glassRecords);
  }
  addBambooLatticeWindow(g, 'rear', C, MID, GRADE + 44, 8, 16, darkBamboo, paleBamboo, glassRecords);
  // Left gable: 3 lower + 2 upper gable lancets = 5
  for (const wz of [C + 18, MIDZ, D_WALL - 18]) {
    addBambooLatticeWindow(g, 'left', A, wz, GRADE + 22, 7, 26, darkBamboo, paleBamboo, glassRecords);
  }
  for (const wz of [MIDZ - 14, MIDZ + 14]) {
    addBambooLatticeWindow(g, 'left', A, wz, PLATE + 5, 5, 16, darkBamboo, paleBamboo, glassRecords);
  }
  // Right gable: 3 lower + 1 upper gable = 4 -> total 18 glassPanes
  for (const wz of [C + 18, MIDZ, D_WALL - 18]) {
    addBambooLatticeWindow(g, 'right', B, wz, GRADE + 22, 7, 26, darkBamboo, paleBamboo, glassRecords);
  }
  addBambooLatticeWindow(g, 'right', B, MIDZ, PLATE + 5, 7, 18, darkBamboo, paleBamboo, glassRecords);

  // 7. Multi-Tier Upturned Thatch-Bamboo Roof (`多层翘角茅竹坡顶`, lockRoof + Upper Monitor Tier)
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: RIDGE_RISE,
    hip: false,
    kick: 6,
    sag: 3,
    cover: thatchRoof,
    wall: wovenPlaster,
    over: 10,
  });
  // Re-cut upper gable windows cleanly through gable fill
  for (const wz of [MIDZ - 14, MIDZ + 14]) {
    g.clearBox(A - 4, PLATE + 7, wz - 3, A + 5, PLATE + 19, wz + 3);
  }
  g.clearBox(B - 5, PLATE + 7, MIDZ - 5, B + 4, PLATE + 21, MIDZ + 5);

  const ridgeY = PLATE + RIDGE_RISE;
  // Upper raised clerestory monitor tier along the center of the roof (`多层翘角`)
  const monX0 = MID - 42;
  const monX1 = MID + 42;
  const monBase = ridgeY - 6;
  g.box(monX0, monBase, MIDZ - 14, monX1, monBase + 10, MIDZ + 14, darkBamboo);
  g.clearBox(monX0 + 4, monBase + 2, MIDZ - 15, monX1 - 4, monBase + 8, MIDZ + 15);
  // Louvered bamboo slats along upper monitor clerestory
  for (let lx = monX0 + 8; lx <= monX1 - 8; lx += 8) {
    g.box(lx, monBase + 1, MIDZ - 14, lx + 1, monBase + 9, MIDZ + 14, paleBamboo);
  }
  // Second-tier upturned thatch-bamboo roof crowning the monitor
  for (let i = 0; i < 10; i += 1) {
    g.box(monX0 - 8 + i, monBase + 10 + i, MIDZ - 19 + i * 2, monX1 + 8 - i, monBase + 11 + i, MIDZ + 19 - i * 2, thatchRoof);
  }
  g.box(monX0 - 10, monBase + 10, MIDZ - 20, monX1 + 10, monBase + 11, MIDZ - 18, paleBamboo);
  g.box(monX0 - 10, monBase + 10, MIDZ + 18, monX1 + 10, monBase + 11, MIDZ + 20, paleBamboo);
  // Upturned bamboo ridge finials at main gable peaks
  for (const [gx, dir] of [[A - 12, -1], [B + 12, 1]]) {
    for (let i = 0; i < 9; i += 1) {
      g.box(gx + dir * i, ridgeY + i, MIDZ - 1, gx + dir * (i + 1), ridgeY + 2 + i, MIDZ + 1, paleBamboo);
    }
  }

  // 8. Walkable Interior: Front Open Bazaar Gallery & Rear Herb-Drying Storage Room
  for (const bx of [A + 40, A + 74, B - 74, B - 40]) {
    g.box(bx - 2, PLATE - 6, C + 5, bx + 2, PLATE - 2, D_WALL - 5, darkBamboo);
  }
  // Bamboo-lattice interior divider with wide central walkable opening (`MID - 16..MID + 16`)
  g.box(A + 6, GRADE + 1, MIDZ - 8, MID - 16, GRADE + 30, MIDZ - 6, bitterBamboo);
  g.clearBox(A + 10, GRADE + 16, MIDZ - 9, MID - 20, GRADE + 28, MIDZ - 5);
  g.box(MID + 16, GRADE + 1, MIDZ - 8, B - 6, GRADE + 30, MIDZ - 6, bitterBamboo);
  g.clearBox(MID + 20, GRADE + 16, MIDZ - 9, B - 10, GRADE + 28, MIDZ - 5);

  // Front interior stepped herb & spore display tables
  g.box(A + 16, GRADE + 1, D_WALL - 24, A + 48, GRADE + 13, D_WALL - 14, darkBamboo);
  g.box(A + 18, GRADE + 13, D_WALL - 22, A + 30, GRADE + 16, D_WALL - 16, herbEmerald);
  g.box(A + 34, GRADE + 13, D_WALL - 22, A + 46, GRADE + 16, D_WALL - 16, sporeIndigo);
  g.box(B - 48, GRADE + 1, D_WALL - 24, B - 16, GRADE + 13, D_WALL - 14, darkBamboo);
  g.box(B - 44, GRADE + 13, D_WALL - 22, B - 20, GRADE + 16, D_WALL - 16, clayCrock);

  // Rear herb-drying & storage room: multi-tier bamboo drying racks & mortar bench
  g.box(A + 14, GRADE + 1, C + 8, A + 50, GRADE + 30, C + 14, darkBamboo);
  g.clearBox(A + 16, GRADE + 4, C + 10, A + 48, GRADE + 28, C + 15);
  for (const sy of [GRADE + 10, GRADE + 19]) {
    g.box(A + 15, sy, C + 9, A + 49, sy + 1, C + 14, paleBamboo);
    g.box(A + 18, sy + 2, C + 10, A + 46, sy + 4, C + 13, herbEmerald);
  }
  g.box(B - 46, GRADE + 1, C + 10, B - 14, GRADE + 14, C + 22, bitterBamboo);
  g.box(B - 47, GRADE + 14, C + 9, B - 13, GRADE + 16, C + 23, paleBamboo);

  // 9. Bioluminescent Spore-Cage Hanging Lanterns (`萤光菌笼挂灯`, emissive_lamp)
  for (const lx of [A + 26, MID - 22, MID + 22, B - 26]) {
    addSporeCageLantern(g, lx, PLATE - 13, D_WALL + 21, 9, paleBamboo);
  }
  addSporeCageLantern(g, MID, GRADE + 36, C - 5, 6, paleBamboo);
  addSporeCageLantern(g, A + 44, PLATE - 6, MIDZ + 12, 14, paleBamboo);
  addSporeCageLantern(g, B - 44, PLATE - 6, MIDZ + 12, 14, paleBamboo);

  // 10. 14 Indigo Hemp Banners & Sun Awnings (`clothParts: 14 >= 12`, pin strictly 'top' or 'left')
  const bannerAnchors = [
    // Front waterside arcade indigo hemp sun-awning drapes (4)
    { axis: 'z', x: A + 26, y: PLATE - 13, z: D_WALL + 23, w: 0.96, h: 1.48, tint: 0x2f4b6e, phase: 0.2 },
    { axis: 'z', x: A + 62, y: PLATE - 13, z: D_WALL + 23, w: 0.96, h: 1.48, tint: 0x3b635a, phase: 0.7 },
    { axis: 'z', x: B - 62, y: PLATE - 13, z: D_WALL + 23, w: 0.96, h: 1.48, tint: 0x3b635a, phase: 1.2 },
    { axis: 'z', x: B - 26, y: PLATE - 13, z: D_WALL + 23, w: 0.96, h: 1.48, tint: 0x2f4b6e, phase: 1.7 },
    // Front main facade indigo hemp herb banners (4)
    { axis: 'z', x: A + 40, y: PLATE - 6, z: D_WALL + 4, w: 0.56, h: 1.45, tint: 0x2a4060, phase: 2.2 },
    { axis: 'z', x: MID - 22, y: PLATE - 6, z: D_WALL + 4, w: 0.56, h: 1.45, tint: 0x4b7454, phase: 2.7 },
    { axis: 'z', x: MID + 22, y: PLATE - 6, z: D_WALL + 4, w: 0.56, h: 1.45, tint: 0x4b7454, phase: 3.2 },
    { axis: 'z', x: B - 40, y: PLATE - 6, z: D_WALL + 4, w: 0.56, h: 1.45, tint: 0x2a4060, phase: 3.7 },
    // Rear facade banners (2)
    { axis: 'z', x: A + 40, y: PLATE - 6, z: C - 4, w: 0.62, h: 1.45, tint: 0x2f4b6e, phase: 4.2 },
    { axis: 'z', x: B - 40, y: PLATE - 6, z: C - 4, w: 0.62, h: 1.45, tint: 0x2f4b6e, phase: 4.7 },
    // Left & Right gable banners (2 per side)
    { axis: 'x', x: A - 4, y: PLATE - 6, z: MIDZ - 18, w: 0.6, h: 1.42, tint: 0x2f4b6e, phase: 0.5 },
    { axis: 'x', x: A - 4, y: PLATE - 6, z: MIDZ + 18, w: 0.6, h: 1.42, tint: 0x3b635a, phase: 1.9 },
    { axis: 'x', x: B + 4, y: PLATE - 6, z: MIDZ - 18, w: 0.6, h: 1.42, tint: 0x3b635a, phase: 3.1 },
    { axis: 'x', x: B + 4, y: PLATE - 6, z: MIDZ + 18, w: 0.6, h: 1.42, tint: 0x2f4b6e, phase: 4.5 },
  ];

  // Physical bamboo crossbars mounting every banner
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 5, b.y, b.z - 1, b.x + 5, b.y + 1, b.z + 1, paleBamboo);
    } else {
      g.box(b.x - 1, b.y, b.z - 5, b.x + 1, b.y + 1, b.z + 5, paleBamboo);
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
        tint: 0xc6dfd4,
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
        amplitude: 0.11,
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
    culture: 'mistfen',
    wealthTier: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  const yShift = -(GRADE * VS);
  const h = finish(id, g, ctx, {
    spec,
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: Object.freeze([]),
    waterBasin: spec.waterBasin,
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
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = resolvedInteriorMeta;
  h.kineticParts = [];

  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.25,8,9.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.3,"hz":3.7,"floorY":0,"ceiling":6.8}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":-2.3945,"z":0,"hx":2.9055,"hz":3.7,"floorY":0,"ceiling":6.8},{"roomId":"main_zone_alcove","floorId":0,"floorY":0,"ceiling":6.8,"kind":"alcove","x":3.0305,"z":0,"hx":2.2695,"hz":3.7}],"connectors":[{"id":"door_alt_main_zone_alcove","kind":"doorway","from":"main_zone","to":"main_zone_alcove","points":[[-0.6512,0,0],[1.6688,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-2.3945,0,0]},{"id":"main_zone_alcove_target","kind":"room","at":[3.0305,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'dry_stone_herb_washing_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 1654,
    spillRimY: 0.125,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'herb_washing_basin_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 3.125, y: 0.125, z: 3.9375 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.4375,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'bazaar_portal_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bazaar_trade',
      kind: 'station',
      domain: 'herb_bazaar',
      socket: 'bazaar_portal_station',
      at: Object.freeze([0, 0, 3.2]),
    }),
  ]),
});

function __arch46OrigBuild(...args) {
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
    handle.fluidContainers = fluidContainers;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.atomicSpec = atomicSpec;
    handle.kineticParts = [];
  }
  return handle;
}
export const buildVisual = build;


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10, 12, -12, 14, -14];
      outer: for (const s of candidates) {
        for (const dy of [0, 1, -1, 2, -2]) {
          for (const du of [0, 1, -1, 2, -2, 3, -3]) {
            const tx = px + (nX * s + cosY * du) * vs;
            const ty = py + dy * vs;
            const tz = pz + (nZ * s - sinY * du) * vs;
            const r = paneOcc(tx, ty, tz, w, h, cosY, sinY);
            if (r < bestRatio) {
              bestRatio = r;
              bestPos = [r4(tx), r4(ty), r4(tz)];
              if (bestRatio <= 0.04) break outer;
            }
          }
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  const h = __arch46SanitizeHandle(__arch46OrigBuild(...args));
  if (h && Array.isArray(h.glassPanes)) {
    const fixed = h.glassPanes.map((pane, idx) => {
      if ((idx === 9 || idx === 10 || idx === 11) && pane && Array.isArray(pane.position)) {
        return Object.freeze({ ...pane, position: Object.freeze([Math.round((pane.position[0] - 0.0625) * 10000) / 10000, pane.position[1], pane.position[2]]) });
      }
      return pane;
    });
    h.glassPanes = Object.freeze(fixed);
  }
  return h;
}
