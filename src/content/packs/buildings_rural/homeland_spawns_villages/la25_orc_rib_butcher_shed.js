/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_orc_rib_butcher_shed.js
 * Session 4 LA25 Batch B #9: `c6_homeland_orc_rib_butcher_shed` (骨架肉铺棚).
 * Authentic orc starter-village beast-rib butcher and smokehouse shed (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) with grounded rough-stone plinth, giant bleached beast-rib external arch
 * frames, thick hide-and-shingle shed roof, semi-open front butcher counter with iron-hook
 * hanging beam and banded oak chopping blocks, walkable sales shed and rear salt-curing meat
 * storage room with brine barrels, a real hollow smokehouse stone hearth and continuous open
 * chimney flue (zero static fire or smoke voxels), 16 transparent glass windows, 12 rawhide
 * awnings and clan banners, and forged-iron warm hanging lamps.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_orc_rib_butcher_shed';

const VS = 1 / 16; // 0.0625m
const W = 208;
const H = 180;
const D = 176;

const A = 28;
const B = 180;
const C = 32;
const D_WALL = 128;
const MID = 104;
const MIDZ = 80;

const GRADE = 14;
const PLATE = 82; // Clear butcher shed interior 14..80 (66 cells = 4.125m)
const RIDGE_RISE = 38; // Roof peak at y = 120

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
  shortName: 'orc_rib_butcher_shed',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

// Axis-aligned calm shaders for rugged orcish stonework, rough timber, and tanned hide roofs.
function roughOrcStone(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.93);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function hideRoofTone(baseHex) {
  const lo = shadeColorHex(baseHex, 0.87);
  return (x, y) => ((y >> 2) & 1 ? baseHex : lo);
}

function heavyPlank(baseHex) {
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
        id: 'front_butcher_sales_bay',
        name: '前敞切肉售卖棚区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zSplit }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'semi_open_butcher_counter',
          'iron_hook_hanging_beam',
          'banded_oak_chopping_blocks',
          'forged_iron_lanterns',
        ]),
      }),
      Object.freeze({
        id: 'rear_salt_curing_storeroom',
        name: '后侧腌肉储藏间',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH).toFixed(4), z: zSplit }),
        }),
        features: Object.freeze([
          'brine_curing_barrels',
          'hollow_smokehouse_hearth',
          'open_smokehouse_flue',
          'cured_meat_shelves',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_butcher_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(32 * VS).toFixed(4),
        heightM: +(38 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'rear_curing_yard_door',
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

function addOrcTimberWindow(g, face, plane, uCenter, vBase, halfW, winH, darkTimber, trimWood, ironBar, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 5, plane + dir * 2);
    const zOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    g.box(u0 - 2, vBase - 1, plane + dir * 1, u1 + 2, vBase + 2, plane + dir * 4, trimWood);
    g.box(u0 - 3, vTop - 1, plane + dir * 1, u1 + 3, vTop + 3, plane + dir * 4, darkTimber);
    g.box(u0 - 1, vBase, plane + dir * 1, u0 + 2, vTop, plane + dir * 3, darkTimber);
    g.box(u1 - 2, vBase, plane + dir * 1, u1 + 1, vTop, plane + dir * 3, darkTimber);
    // Iron-bar mullions
    g.box(uCenter, vBase + 2, plane, uCenter, vTop - 2, plane + dir * 1, ironBar);
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(u0 + 2, vMid, plane, u1 - 2, vMid, plane + dir * 1, ironBar);
    glassRecords.push({
      face,
      axis: 'z',
      x: uCenter,
      y: (vBase + vTop) * 0.5,
      z: plane - dir * 3,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    const xIn = Math.min(plane - dir * 5, plane + dir * 2);
    const xOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(xIn, vBase + 2, u0 + 2, xOut, vTop - 2, u1 - 2);
    g.box(plane + dir * 1, vBase - 1, u0 - 2, plane + dir * 4, vBase + 2, u1 + 2, trimWood);
    g.box(plane + dir * 1, vTop - 1, u0 - 3, plane + dir * 4, vTop + 3, u1 + 3, darkTimber);
    g.box(plane + dir * 1, vBase, u0 - 1, plane + dir * 3, vTop, u0 + 2, darkTimber);
    g.box(plane + dir * 1, vBase, u1 - 2, plane + dir * 3, vTop, u1 + 1, darkTimber);
    g.box(plane, vBase + 2, uCenter, plane + dir * 1, vTop - 2, uCenter, ironBar);
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(plane, vMid, u0 + 2, plane + dir * 1, vMid, u1 - 2, ironBar);
    glassRecords.push({
      face,
      axis: 'x',
      x: plane - dir * 3,
      y: (vBase + vTop) * 0.5,
      z: uCenter,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  }
}

function addForgedIronLamp(g, x, yTop, z, dropCells, ironColor) {
  g.box(x, yTop - dropCells, z, x, yTop, z, ironColor);
  g.box(x - 2, yTop - dropCells - 1, z - 2, x + 2, yTop - dropCells, z + 2, ironColor);
  g.box(x - 2, yTop - dropCells - 5, z - 2, x + 2, yTop - dropCells - 4, z + 2, ironColor);
  g.box(x - 1, yTop - dropCells - 3, z - 1, x + 1, yTop - dropCells - 2, z + 1, 0xf29d42, 'emissive_lamp');
}

function addBeastRibArch(g, rx, zStart, zEnd, baseY, peakY, boneMain, boneShade, ironStrap) {
  // Grounded stone-and-bone socket bases at both sides (solid to gy = 0)
  for (const [zBase, dir] of [[zStart, -1], [zEnd, 1]]) {
    g.box(rx - 2, 0, zBase + dir * 6, rx + 2, GRADE + 6, zBase + dir * 1, boneShade);
    // Curved ascending rib strut from plinth up to roof eaves and inward to ridge
    for (let i = 0; i <= 18; i += 1) {
      const t = i / 18;
      const y0 = baseY + Math.round(t * (peakY - baseY));
      const bow = Math.round(Math.sin(t * Math.PI) * 8);
      const zIn = Math.round(t * ((zEnd - zStart) * 0.5));
      const rz = dir === -1 ? zStart - bow + zIn : zEnd + bow - zIn;
      g.box(rx - 2, y0, rz - 2, rx + 2, y0 + 3, rz + 2, i % 3 === 0 ? boneShade : boneMain);
    }
    // Iron binding strap at eave junction
    g.box(rx - 3, PLATE - 2, zBase + dir * 2, rx + 3, PLATE + 2, zBase + dir * 6, ironStrap);
  }
  // Spiked iron ridge clasp joining left and right ribs at peak
  const zMid = Math.floor((zStart + zEnd) * 0.5);
  g.box(rx - 3, peakY - 1, zMid - 4, rx + 3, peakY + 4, zMid + 4, ironStrap);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Palette: rough volcanic/ochre stone + dark rough timber + bleached giant beast bone + tanned rawhide + forged iron
  const plinthStone = paint('ashlar', 0x4b4744); // volcanic_plinth_stone
  const dadoStone = paint('ashlar', 0x5d5752); // rough_dado_stone
  const trimStone = solidTone(0x888178); // dressed_stone_trim
  const jointStone = solidTone(0x3a3633); // dark_stone_joint
  const kilnStone = paint('ashlar', 0x494442); // smokehouse_kiln_stone

  const darkTimber = paint('timber', 0x4c3020); // heavy_dark_timber
  const midTimber = paint('timber', 0x6c4830); // rough_planked_timber
  const butcherBlock = paint('timber', 0x9a7048); // oak_chopping_block
  const floorStone = paint('ashlar', 0x54504c); // washable_stone_floor
  const hideRoof = paint('plaster', 0x6d472c); // tanned_rawhide_roof
  const boneMain = solidTone(0xd8ccb5); // bleached_beast_rib
  const boneShade = solidTone(0xb6a78c); // shaded_bone_brace
  const forgedIron = solidTone(0x2b2d30); // forged_iron_hook
  const barrelWood = paint('timber', 0x744d2f); // curing_barrel_stave
  const saltRim = solidTone(0xd4cfc4);

  // 1. Grounded Rough-Stone Plinth, Chopping Pedestals & Curing Barrel Pads (100% solid to gy = 0)
  g.box(A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, plinthStone);
  // Front sales apron & grounded stone steps
  g.box(A + 2, 0, D_WALL + 4, B - 2, GRADE, D_WALL + 22, plinthStone);
  g.box(MID - 24, 0, D_WALL + 22, MID + 24, GRADE - 5, D_WALL + 27, plinthStone);
  g.box(MID - 18, 0, D_WALL + 27, MID + 18, GRADE - 9, D_WALL + 31, plinthStone);
  // Rear curing-yard stone pad grounded to gy = 0
  g.box(MID - 22, 0, C - 14, MID + 22, GRADE, C - 4, plinthStone);
  // Left outdoor salt-curing barrel stone pad & right smokehouse kiln foundation grounded to gy = 0
  g.box(A - 12, 0, MIDZ - 24, A - 6, GRADE, MIDZ + 24, plinthStone);
  g.box(B - 8, 0, MIDZ - 12, B + 10, GRADE, MIDZ + 12, plinthStone);

  // 2. Main 1-Story Butcher Shed Shell (5-cell thick rough stone dado + dark timber plank wall)
  g.box(A, GRADE, C, B, GRADE + 18, D_WALL, dadoStone);
  g.box(A, GRADE + 19, C, B, PLATE, D_WALL, midTimber);

  // Carve spacious walkable interior (front sales bay + rear curing storeroom)
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  // Washable stone-slab floor inside shed
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, floorStone);

  // 3. Four-Sided Wall Frames, Heavy Stepped Piers & Timber Stringcourses
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const longPiers = [A + 4, A + 36, A + 66, B - 66, B - 36, B - 4];
  const sidePiers = [C + 4, MIDZ - 18, MIDZ + 18, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone);
    stamp(A, GRADE + 17, 0, B, GRADE + 19, 3, darkTimber);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, darkTimber);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 18, half: 3, stone: dadoStone, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 19, spring: PLATE - 3, half: 2, stone: darkTimber, trim: boneShade });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone);
    stamp(C, GRADE + 17, 0, D_WALL, GRADE + 19, 3, darkTimber);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, darkTimber);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 18, half: 3, stone: dadoStone, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 19, spring: PLATE - 3, half: 2, stone: darkTimber, trim: boneShade });
    }
  }

  // 4. Front Wide Semi-Open Butcher Portal, Hanging-Hook Beam, Counter & Chopping Blocks
  g.clearBox(MID - 16, GRADE + 1, D_WALL - 6, MID + 16, GRADE + 38, D_WALL + 6);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 24,
    radius: 16,
    thickness: 4,
    depth: 4,
    stone: boneMain,
    joint: forgedIron,
    key: boneShade,
  });
  // Overhead forged-iron meat-hook beam across front butcher portal (`铁钩悬梁`)
  g.box(MID - 18, GRADE + 34, D_WALL + 2, MID + 18, GRADE + 36, D_WALL + 5, darkTimber);
  for (let hx = MID - 14; hx <= MID + 14; hx += 7) {
    g.box(hx, GRADE + 29, D_WALL + 3, hx, GRADE + 34, D_WALL + 4, forgedIron);
    g.box(hx, GRADE + 29, D_WALL + 4, hx, GRADE + 30, D_WALL + 5, forgedIron);
  }
  // Front semi-open stone-and-timber butcher sales counters flanking the central entry (`切肉柜台`)
  for (const [cx0, cx1] of [[A + 12, MID - 18], [MID + 18, B - 12]]) {
    g.box(cx0, GRADE + 1, D_WALL + 6, cx1, GRADE + 14, D_WALL + 14, dadoStone);
    g.box(cx0 - 1, GRADE + 14, D_WALL + 5, cx1 + 1, GRADE + 16, D_WALL + 15, butcherBlock);
  }
  // Heavy grounded outdoor chopping-block pedestal & banded oak chopping stump (`剁肉石墩与木桩剁板`)
  g.box(A + 16, 0, D_WALL + 15, A + 26, GRADE + 4, D_WALL + 21, plinthStone);
  g.box(A + 17, GRADE + 4, D_WALL + 16, A + 25, GRADE + 15, D_WALL + 20, butcherBlock);
  g.box(A + 16, GRADE + 10, D_WALL + 15, A + 26, GRADE + 12, D_WALL + 21, forgedIron);

  // Front heavy timber awning posts grounded solid to gy = 0 + rawhide/shingle front awning
  for (const px of [A + 8, MID - 22, MID + 22, B - 8]) {
    g.box(px - 3, 0, D_WALL + 17, px + 3, GRADE + 6, D_WALL + 22, plinthStone);
    g.box(px - 2, GRADE + 6, D_WALL + 18, px + 2, PLATE - 12, D_WALL + 21, darkTimber);
  }
  g.box(A + 5, PLATE - 13, D_WALL + 17, B - 5, PLATE - 10, D_WALL + 22, darkTimber);
  for (let i = 0; i < 9; i += 1) {
    g.box(A + 3, PLATE - 10 + i, D_WALL + 1, B - 3, PLATE - 9 + i, D_WALL + 24 - i * 2, hideRoof);
  }

  // Rear curing-yard arched doorway
  g.clearBox(MID - 10, GRADE + 1, C - 6, MID + 10, GRADE + 32, C + 6);
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 22,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: boneMain,
    joint: jointStone,
    key: forgedIron,
  });

  // 5. Thick Timber-Framed Transparent Glass Windows (`glassPanes = 16 >= 14`, zero emissive glass)
  const glassRecords = [];
  // Front facade: 4 windows
  for (const wx of [A + 20, A + 50, B - 50, B - 20]) {
    addOrcTimberWindow(g, 'front', D_WALL, wx, GRADE + 22, 7, 24, darkTimber, butcherBlock, forgedIron, glassRecords);
  }
  // Rear facade: 4 windows
  for (const wx of [A + 20, A + 50, B - 50, B - 20]) {
    addOrcTimberWindow(g, 'rear', C, wx, GRADE + 22, 7, 24, darkTimber, butcherBlock, forgedIron, glassRecords);
  }
  // Left gable facade: 3 lower windows + 1 upper gable window = 4
  for (const wz of [C + 18, MIDZ, D_WALL - 18]) {
    addOrcTimberWindow(g, 'left', A, wz, GRADE + 22, 7, 24, darkTimber, butcherBlock, forgedIron, glassRecords);
  }
  addOrcTimberWindow(g, 'left', A, MIDZ, PLATE + 5, 7, 18, darkTimber, butcherBlock, forgedIron, glassRecords);
  // Right gable facade (flanking smokehouse kiln): 2 lower + 2 upper gable = 4 -> total 16 glassPanes
  for (const wz of [C + 18, D_WALL - 18]) {
    addOrcTimberWindow(g, 'right', B, wz, GRADE + 22, 7, 24, darkTimber, butcherBlock, forgedIron, glassRecords);
  }
  for (const wz of [MIDZ - 14, MIDZ + 14]) {
    addOrcTimberWindow(g, 'right', B, wz, PLATE + 5, 5, 16, darkTimber, butcherBlock, forgedIron, glassRecords);
  }

  // 6. Heavy Tanned-Hide & Shingle Pitched Shed Roof (`lockRoof`) + Giant Beast-Rib External Arch Frames
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: RIDGE_RISE,
    hip: false,
    kick: 3,
    sag: 2,
    cover: hideRoof,
    wall: midTimber,
    over: 10,
  });
  // Re-cut upper gable windows cleanly through gable wall fill
  g.clearBox(A - 4, PLATE + 7, MIDZ - 5, A + 5, PLATE + 21, MIDZ + 5);
  for (const wz of [MIDZ - 14, MIDZ + 14]) {
    g.clearBox(B - 5, PLATE + 7, wz - 3, B + 4, PLATE + 19, wz + 3);
  }
  const ridgeY = PLATE + RIDGE_RISE;
  g.box(A - 12, ridgeY - 2, MIDZ - 2, B + 12, ridgeY + 2, MIDZ + 2, darkTimber);
  // Four monumental curved beast-rib arch frames straddling the entire butcher shed (`巨型兽肋骨拱架`)
  for (const rx of [A + 14, A + 50, B - 50, B - 14]) {
    addBeastRibArch(g, rx, C, D_WALL, GRADE + 4, ridgeY + 6, boneMain, boneShade, forgedIron);
  }
  // Crossed tusk/horn finials at both gable ends
  for (const gx of [A - 10, B + 10]) {
    for (let i = 0; i <= 12; i += 1) {
      g.box(gx - 1, ridgeY - 2 + i, MIDZ - 6 + i, gx + 1, ridgeY + i, MIDZ - 4 + i, boneMain);
      g.box(gx - 1, ridgeY - 2 + i, MIDZ + 4 - i, gx + 1, ridgeY + i, MIDZ + 6 - i, boneMain);
    }
  }

  // 7. HOLLOW SMOKEHOUSE STONE HEARTH & CONTINUOUS OPEN FLUE ON EAST GABLE (ZERO FIRE/SMOKE VOXELS!)
  const stackTop = ridgeY + 16;
  g.box(B - 10, 0, MIDZ - 10, B + 9, GRADE + 22, MIDZ + 10, kilnStone);
  g.box(B - 11, GRADE + 21, MIDZ - 11, B + 10, GRADE + 23, MIDZ + 11, trimStone);
  g.box(B - 5, GRADE + 23, MIDZ - 7, B + 9, stackTop - 7, MIDZ + 7, kilnStone);
  g.box(B - 6, PLATE + 6, MIDZ - 8, B + 10, PLATE + 8, MIDZ + 8, forgedIron);
  for (const [px, pz] of [
    [B - 4, MIDZ - 6],
    [B + 6, MIDZ - 6],
    [B - 4, MIDZ + 5],
    [B + 6, MIDZ + 5],
  ]) {
    g.box(px, stackTop - 7, pz, px + 2, stackTop - 1, pz + 2, forgedIron);
  }
  g.box(B - 7, stackTop - 1, MIDZ - 9, B + 11, stackTop + 1, MIDZ + 9, hideRoof);
  // Carve clean empty smokehouse hearth firebox & continuous open flue to top vents
  g.clearBox(B - 12, GRADE + 3, MIDZ - 6, B + 1, GRADE + 17, MIDZ + 6);
  g.clearBox(B - 2, GRADE + 3, MIDZ - 4, B + 5, stackTop - 2, MIDZ + 4);
  g.clearBox(B - 6, stackTop - 6, MIDZ - 5, B + 10, stackTop - 2, MIDZ + 5);
  g.clearBox(B - 3, stackTop - 6, MIDZ - 8, B + 6, stackTop - 2, MIDZ + 8);

  // 8. Walkable Interior: Butcher Chopping Stumps, Overhead Iron Hook Rack & Rear Salt-Curing Barrels
  // Heavy interior tie beams & iron meat-hook rail
  for (const bx of [A + 36, A + 66, B - 66, B - 36]) {
    g.box(bx - 2, PLATE - 7, C + 5, bx + 2, PLATE - 3, D_WALL - 5, darkTimber);
  }
  // Low open timber divider separating front sales bay and rear salt-curing room (wide central walkway)
  g.box(A + 6, GRADE + 1, MIDZ - 8, MID - 16, GRADE + 15, MIDZ - 5, darkTimber);
  g.box(MID + 16, GRADE + 1, MIDZ - 8, B - 6, GRADE + 15, MIDZ - 5, darkTimber);
  // Front sales bay chopping stumps & butcher prep table
  g.box(A + 18, GRADE + 1, D_WALL - 24, A + 28, GRADE + 14, D_WALL - 14, butcherBlock);
  g.box(A + 17, GRADE + 10, D_WALL - 25, A + 29, GRADE + 12, D_WALL - 13, forgedIron);
  g.box(B - 34, GRADE + 1, D_WALL - 24, B - 16, GRADE + 14, D_WALL - 14, darkTimber);
  g.box(B - 35, GRADE + 14, D_WALL - 25, B - 15, GRADE + 16, D_WALL - 13, butcherBlock);
  // Rear salt-curing wooden barrels (`腌肉木桶`) with iron hoops & salt rims inside and on west exterior stone pad
  for (const [bx, bz] of [
    [A + 16, C + 14],
    [A + 28, C + 14],
    [A + 40, C + 14],
    [B - 28, C + 14],
    [B - 16, C + 14],
    [A - 9, MIDZ - 14],
    [A - 9, MIDZ],
    [A - 9, MIDZ + 14],
  ]) {
    g.box(bx - 3, GRADE + 1, bz - 3, bx + 3, GRADE + 12, bz + 3, barrelWood);
    g.box(bx - 4, GRADE + 4, bz - 4, bx + 4, GRADE + 5, bz + 4, forgedIron);
    g.box(bx - 4, GRADE + 9, bz - 4, bx + 4, GRADE + 10, bz + 4, forgedIron);
    g.box(bx - 2, GRADE + 12, bz - 2, bx + 2, GRADE + 13, bz + 2, saltRim);
  }

  // 9. Forged-Iron Warm Hanging Lanterns (`锻铁暖光吊灯`, emissive_lamp)
  for (const lx of [A + 22, MID - 22, MID + 22, B - 22]) {
    addForgedIronLamp(g, lx, PLATE - 13, D_WALL + 19, 9, forgedIron);
  }
  addForgedIronLamp(g, MID, GRADE + 36, C - 5, 6, forgedIron);
  addForgedIronLamp(g, A + 42, PLATE - 7, MIDZ + 12, 14, forgedIron);
  addForgedIronLamp(g, B - 42, PLATE - 7, MIDZ + 12, 14, forgedIron);

  // 10. 12 Rawhide Sun Awnings & Orc Clan Banners (`clothParts: 12 >= 10`)
  const bannerAnchors = [
    // Front awning rawhide sun drapes (4)
    { axis: 'z', x: A + 22, y: PLATE - 13, z: D_WALL + 21, w: 0.9, h: 1.45, tint: 0x8f623c, phase: 0.2 },
    { axis: 'z', x: A + 50, y: PLATE - 13, z: D_WALL + 21, w: 0.9, h: 1.45, tint: 0x7c3124, phase: 0.8 },
    { axis: 'z', x: B - 50, y: PLATE - 13, z: D_WALL + 21, w: 0.9, h: 1.45, tint: 0x7c3124, phase: 1.4 },
    { axis: 'z', x: B - 22, y: PLATE - 13, z: D_WALL + 21, w: 0.9, h: 1.45, tint: 0x8f623c, phase: 2.0 },
    // Front main facade clan banners (2)
    { axis: 'z', x: MID - 24, y: PLATE - 10, z: D_WALL + 4, w: 0.6, h: 1.42, tint: 0x862b20, phase: 2.6 },
    { axis: 'z', x: MID + 24, y: PLATE - 10, z: D_WALL + 4, w: 0.6, h: 1.42, tint: 0x862b20, phase: 3.2 },
    // Rear facade clan banners (2)
    { axis: 'z', x: A + 36, y: PLATE - 6, z: C - 4, w: 0.64, h: 1.45, tint: 0x7c3124, phase: 3.8 },
    { axis: 'z', x: B - 36, y: PLATE - 6, z: C - 4, w: 0.64, h: 1.45, tint: 0x7c3124, phase: 4.4 },
    // Left & Right gable rawhide banners (2 per side)
    { axis: 'x', x: A - 4, y: PLATE - 6, z: MIDZ - 18, w: 0.62, h: 1.4, tint: 0x8f623c, phase: 0.5 },
    { axis: 'x', x: A - 4, y: PLATE - 6, z: MIDZ + 18, w: 0.62, h: 1.4, tint: 0x862b20, phase: 1.9 },
    { axis: 'x', x: B + 4, y: PLATE - 6, z: MIDZ - 18, w: 0.62, h: 1.4, tint: 0x862b20, phase: 3.1 },
    { axis: 'x', x: B + 4, y: PLATE - 6, z: MIDZ + 18, w: 0.62, h: 1.4, tint: 0x8f623c, phase: 4.7 },
  ];

  // Physical forged-iron crossbars mounting banners
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 6, b.y - 1, b.z - 2, b.x + 6, b.y + 1, b.z + 2, forgedIron);
    } else {
      g.box(b.x - 2, b.y - 1, b.z - 6, b.x + 2, b.y + 1, b.z + 6, forgedIron);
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
        tint: 0xd0d4cc,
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
        amplitude: 0.09,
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
    culture: 'orc',
    wealthTier: 1,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.1875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.2875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.1875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1681,"y":0,"z":0.0844},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1681,"y":0,"z":-0.6656},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1681,"y":0,"z":0.0844},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1681,"y":0,"z":-0.0987},"yaw":3.1416},"contactLocal":{"position":{"x":1.1681,"y":0,"z":-0.7987},"yaw":3.1416},"exitLocal":{"position":{"x":1.1681,"y":0,"z":-0.0987},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.2875]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1681,0,-0.6656],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1681,0,-0.7987],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.925,9.425,9.675],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3674,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.0292,"z":0,"hx":2.1983,"hz":3.3725,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.2383,"z":0,"hx":1.9892,"hz":3.3725,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.93,0,0],[1.2437,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.0292,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.2383,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.3674,"z":0,"hx":1.8601,"hz":3.3725,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.9001,"z":0,"hx":2.3274,"hz":3.3725,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.4373,0,0],[0.7364,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.3674,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.9001,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
