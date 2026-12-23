/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_elf_root_teapost.js
 * Session 4 LA25 Batch B #6: `c6_homeland_elf_root_teapost` (树根茶驿).
 * Authentic elven starter-village root-embraced woodland tea pavilion (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) with grounded moss-stone and ancient entwined root plinth, curved-timber
 * verandah arcade with low railings and tea benches, leaf-shingle upturned-eave roof, walkable
 * open tea seating area and semi-enclosed brewing and tea-storage bar with canister shelves,
 * a real hollow tea-brewing stove and continuous open mini-flue (zero static fire or smoke
 * voxels), 18 lattice transparent glass windows, 12 sheer tea curtains and leaf pennants, and
 * warm amber forest hanging lanterns.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_elf_root_teapost';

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
const PLATE = 82; // Clear woodland tea pavilion height 14..80 (66 cells = 4.125m)
const RIDGE_RISE = 40; // Leaf-shingle roof ridge at y = 122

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
  shortName: 'elf_root_teapost',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

// Axis-aligned calm shaders for elven moss-limestone, living bark, and leaf-shingle roofs.
function mossLimestone(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.94);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function leafShingle(baseHex) {
  const lo = shadeColorHex(baseHex, 0.87);
  return (x, y) => ((y >> 2) & 1 ? baseHex : lo);
}

function palePlank(baseHex) {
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
  const xMin = mapper.toX(A + 5);
  const xMax = mapper.toX(B - 5);
  const xSplit = mapper.toX(MID + 18);
  const zMin = mapper.toZ(C + 5);
  const zMax = mapper.toZ(D_WALL - 5);
  const f0Y = mapper.toY(GRADE);
  const clearH = +((PLATE - GRADE - 2) * VS).toFixed(4);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'open_tea_seating_pavilion',
        name: '前敞茶席区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xSplit, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'carved_wood_tea_tables',
          'verandah_benches',
          'curved_root_arcade',
          'amber_forest_lanterns',
        ]),
      }),
      Object.freeze({
        id: 'brewing_and_tea_storage_nook',
        name: '半围合煮茶贮茶间',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xSplit, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'tea_prep_bar_counter',
          'celadon_tea_canister_rack',
          'hollow_tea_brewing_stove',
          'open_mini_flue',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_teapost_arch',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(28 * VS).toFixed(4),
        heightM: +(38 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'rear_forest_trail_door',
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

function addElvenLatticeWindow(g, face, plane, uCenter, vBase, halfW, winH, darkWood, paleWood, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 5, plane + dir * 2);
    const zOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    // Graceful wood sill, curved crown lintel & jambs
    g.box(u0 - 2, vBase - 1, plane + dir * 1, u1 + 2, vBase + 2, plane + dir * 4, paleWood);
    g.box(u0 - 2, vTop - 1, plane + dir * 1, u1 + 2, vTop + 2, plane + dir * 4, darkWood);
    g.box(u0 - 1, vBase, plane + dir * 1, u0 + 2, vTop, plane + dir * 3, darkWood);
    g.box(u1 - 2, vBase, plane + dir * 1, u1 + 1, vTop, plane + dir * 3, darkWood);
    // Lattice flower-grid mullions
    g.box(uCenter, vBase + 2, plane, uCenter, vTop - 2, plane + dir * 1, paleWood);
    const v1 = vBase + Math.floor(winH * 0.35);
    const v2 = vBase + Math.floor(winH * 0.68);
    g.box(u0 + 2, v1, plane, u1 - 2, v1, plane + dir * 1, paleWood);
    g.box(u0 + 2, v2, plane, u1 - 2, v2, plane + dir * 1, paleWood);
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
    g.box(plane + dir * 1, vBase - 1, u0 - 2, plane + dir * 4, vBase + 2, u1 + 2, paleWood);
    g.box(plane + dir * 1, vTop - 1, u0 - 2, plane + dir * 4, vTop + 2, u1 + 2, darkWood);
    g.box(plane + dir * 1, vBase, u0 - 1, plane + dir * 3, vTop, u0 + 2, darkWood);
    g.box(plane + dir * 1, vBase, u1 - 2, plane + dir * 3, vTop, u1 + 1, darkWood);
    g.box(plane, vBase + 2, uCenter, plane + dir * 1, vTop - 2, uCenter, paleWood);
    const v1 = vBase + Math.floor(winH * 0.35);
    const v2 = vBase + Math.floor(winH * 0.68);
    g.box(plane, v1, u0 + 2, plane + dir * 1, v1, u1 - 2, paleWood);
    g.box(plane, v2, u0 + 2, plane + dir * 1, v2, u1 - 2, paleWood);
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

function addAmberForestLantern(g, x, yTop, z, dropCells, bronzeColor) {
  g.box(x, yTop - dropCells, z, x, yTop, z, bronzeColor);
  g.box(x - 2, yTop - dropCells - 1, z - 2, x + 2, yTop - dropCells, z + 2, bronzeColor);
  g.box(x - 2, yTop - dropCells - 5, z - 2, x + 2, yTop - dropCells - 4, z + 2, bronzeColor);
  g.box(x - 1, yTop - dropCells - 3, z - 1, x + 1, yTop - dropCells - 2, z + 1, 0xf2b44e, 'emissive_lamp');
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Palette: mossy woodland limestone + living dark-root bark + warm pale birch/heartwood + emerald leaf shingles + celadon pottery
  const mossPlinth = paint('ashlar', 0x636e5e); // mossy_woodland_limestone
  const creamPlaster = paint('plaster', 0xd2ccb8); // warm_cream_plaster
  const trimStone = solidTone(0xb2b8a8); // carved_limestone_trim
  const jointStone = solidTone(0x525c4e); // shaded_stone_joint
  const stoveStone = paint('ashlar', 0x5b615a); // hearth_stove_stone

  const barkRoot = paint('timber', 0x4c3726); // living_dark_root_bark
  const warmTimber = paint('timber', 0x7c5b3d); // woodland_timber_frame
  const paleWood = paint('timber', 0xb5956c); // pale_birch_joinery
  const floorPlank = paint('timber', 0x94734d); // heartwood_plank_floor
  const leafRoof = paint('tile', 0x3a6144); // emerald_leaf_shingle
  const mossAccent = solidTone(0x567a4e);
  const bronzeTrim = solidTone(0x9c7d48);
  const celadonJar = solidTone(0x7aa698);
  const clayJar = solidTone(0xa86744);

  // 1. Grounded Moss-Stone & Root-Embraced Plinth (100% solid to gy = 0)
  g.box(A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, mossPlinth);
  // Front open tea verandah platform & curved mossy stone steps grounded to gy = 0
  g.box(A + 2, 0, D_WALL + 4, B - 2, GRADE, D_WALL + 24, mossPlinth);
  g.box(MID - 24, 0, D_WALL + 24, MID + 24, GRADE - 5, D_WALL + 29, mossPlinth);
  g.box(MID - 18, 0, D_WALL + 29, MID + 18, GRADE - 9, D_WALL + 33, mossPlinth);
  // Rear garden stone landing grounded to gy = 0
  g.box(MID - 20, 0, C - 14, MID + 20, GRADE, C - 4, mossPlinth);
  // East tea-stove hearth foundation pad grounded to gy = 0
  g.box(B - 8, 0, MIDZ - 10, B + 8, GRADE, MIDZ + 10, mossPlinth);

  // 2. Main 1-Story Tea Pavilion Shell (5-cell thick timber-and-plaster walls over mossy stone dado)
  g.box(A, GRADE, C, B, GRADE + 16, D_WALL, mossPlinth);
  g.box(A, GRADE + 17, C, B, PLATE, D_WALL, creamPlaster);

  // Carve spacious walkable interior (tea seating pavilion + brewing nook)
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  // Smooth pale heartwood plank flooring inside and on front verandah
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, floorPlank);
  g.box(A + 4, GRADE, D_WALL + 4, B - 4, GRADE, D_WALL + 22, floorPlank);

  // 3. Living Ancient Tree Root Buttresses Embracing All 4 Corners (grounded solid to gy = 0)
  for (const [rx, rz, sx, sz] of [
    [A, C, -1, -1],
    [B, C, 1, -1],
    [A, D_WALL, -1, 1],
    [B, D_WALL, 1, 1],
  ]) {
    // Broad flaring root foot grounded to gy = 0, curving gracefully up the corner to PLATE
    g.box(rx + sx * 8, 0, rz + sz * 8, rx - sx * 3, GRADE + 4, rz - sz * 3, barkRoot);
    g.box(rx + sx * 6, GRADE + 4, rz + sz * 6, rx - sx * 2, GRADE + 18, rz - sz * 2, barkRoot);
    g.box(rx + sx * 4, GRADE + 18, rz + sz * 4, rx - sx * 2, GRADE + 38, rz - sz * 2, barkRoot);
    g.box(rx + sx * 3, GRADE + 38, rz + sz * 3, rx - sx * 1, PLATE, rz - sz * 1, warmTimber);
    // Mossy root tendrils creeping over plinth
    g.box(rx + sx * 10, 0, rz + sz * 4, rx + sx * 6, GRADE + 2, rz + sz * 6, mossAccent);
  }

  // 4. Four-Sided Wall Frames, Curved Root Piers & Timber Stringcourses
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const longPiers = [A + 4, A + 36, A + 66, B - 66, B - 36, B - 4];
  const sidePiers = [C + 4, MIDZ - 18, MIDZ + 18, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone);
    stamp(A, GRADE + 15, 0, B, GRADE + 17, 3, barkRoot);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, warmTimber);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 16, half: 3, stone: mossPlinth, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 17, spring: PLATE - 3, half: 2, stone: barkRoot, trim: paleWood });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone);
    stamp(C, GRADE + 15, 0, D_WALL, GRADE + 17, 3, barkRoot);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, warmTimber);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 16, half: 3, stone: mossPlinth, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 17, spring: PLATE - 3, half: 2, stone: barkRoot, trim: paleWood });
    }
  }

  // 5. Front Wide Curved-Timber Arch Portal, Open Tea Verandah Arcade, Railings & Benches
  g.clearBox(MID - 14, GRADE + 1, D_WALL - 6, MID + 14, GRADE + 38, D_WALL + 6);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: barkRoot,
    joint: paleWood,
    key: bronzeTrim,
  });
  // Rear forest-trail arched doorway
  g.clearBox(MID - 10, GRADE + 1, C - 6, MID + 10, GRADE + 32, C + 6);
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 22,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: barkRoot,
    joint: paleWood,
    key: bronzeTrim,
  });

  // Front tea verandah: 6 curved-root arcade columns grounded solid to gy = 0
  const porchCols = [A + 8, A + 36, MID - 18, MID + 18, B - 36, B - 8];
  for (const px of porchCols) {
    g.box(px - 3, 0, D_WALL + 19, px + 3, GRADE + 5, D_WALL + 24, mossPlinth);
    g.box(px - 2, GRADE + 5, D_WALL + 20, px + 2, PLATE - 12, D_WALL + 23, barkRoot);
    // Curved timber knee-brackets fanning into verandah beam
    for (let k = 0; k < 6; k += 1) {
      g.box(px - 2 - k, PLATE - 18 + k, D_WALL + 20, px - k, PLATE - 16 + k, D_WALL + 23, warmTimber);
      g.box(px + k, PLATE - 18 + k, D_WALL + 20, px + 2 + k, PLATE - 16 + k, D_WALL + 23, warmTimber);
    }
  }
  // Low wooden railings & verandah tea benches flanking central steps (`木栏长凳`)
  for (const [rx0, rx1] of [[A + 8, MID - 18], [MID + 18, B - 8]]) {
    g.box(rx0, GRADE + 10, D_WALL + 21, rx1, GRADE + 12, D_WALL + 23, paleWood);
    for (let bx = rx0 + 6; bx < rx1 - 4; bx += 8) {
      g.box(bx, GRADE + 1, D_WALL + 21, bx + 1, GRADE + 10, D_WALL + 22, warmTimber);
    }
    // Verandah wood tea bench facing inward
    g.box(rx0 + 4, GRADE + 1, D_WALL + 14, rx1 - 4, GRADE + 6, D_WALL + 20, warmTimber);
    g.box(rx0 + 3, GRADE + 6, D_WALL + 13, rx1 - 3, GRADE + 8, D_WALL + 20, paleWood);
  }
  // Graceful upturned leaf-shingle verandah roof canopy
  g.box(A + 4, PLATE - 13, D_WALL + 19, B - 4, PLATE - 10, D_WALL + 24, warmTimber);
  for (let i = 0; i < 9; i += 1) {
    const ry = PLATE - 10 + i;
    const zFront = D_WALL + 26 - i * 2;
    g.box(A + 2, ry, D_WALL + 1, B - 2, ry + 1, zFront, leafRoof);
  }
  // Upturned lip along verandah eaves
  g.box(A + 1, PLATE - 9, D_WALL + 25, B - 1, PLATE - 7, D_WALL + 27, leafRoof);

  // 6. Lattice Flower Windows with Transparent Glass (`glassPanes = 18 >= 16`, zero emissive glass)
  const glassRecords = [];
  // Front facade: 4 main hall windows
  for (const wx of [A + 20, A + 51, B - 51, B - 20]) {
    addElvenLatticeWindow(g, 'front', D_WALL, wx, GRADE + 20, 7, 26, barkRoot, paleWood, glassRecords);
  }
  // Rear facade: 4 main windows + 1 transom window above rear door = 5
  for (const wx of [A + 20, A + 51, B - 51, B - 20]) {
    addElvenLatticeWindow(g, 'rear', C, wx, GRADE + 20, 7, 26, barkRoot, paleWood, glassRecords);
  }
  addElvenLatticeWindow(g, 'rear', C, MID, GRADE + 42, 8, 16, barkRoot, paleWood, glassRecords);
  // Left gable facade: 3 lower windows + 2 upper gable lancets = 5
  for (const wz of [C + 18, MIDZ, D_WALL - 18]) {
    addElvenLatticeWindow(g, 'left', A, wz, GRADE + 20, 7, 26, barkRoot, paleWood, glassRecords);
  }
  for (const wz of [MIDZ - 14, MIDZ + 14]) {
    addElvenLatticeWindow(g, 'left', A, wz, PLATE + 4, 5, 16, barkRoot, paleWood, glassRecords);
  }
  // Right gable facade (flanking tea-stove mini-chimney): 2 lower + 2 upper gable lancets = 4 -> total 18 glassPanes
  for (const wz of [C + 18, D_WALL - 18]) {
    addElvenLatticeWindow(g, 'right', B, wz, GRADE + 20, 7, 26, barkRoot, paleWood, glassRecords);
  }
  for (const wz of [MIDZ - 14, MIDZ + 14]) {
    addElvenLatticeWindow(g, 'right', B, wz, PLATE + 4, 5, 16, barkRoot, paleWood, glassRecords);
  }

  // 7. Leaf-Shingle Upturned-Eave Roof (`lockRoof`) + Carved Elven Leaf-Scroll Ridge Finials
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
    cover: leafRoof,
    wall: creamPlaster,
    over: 10,
  });
  // Re-cut upper gable lancet windows cleanly through gable fill
  for (const [face, plane] of [['left', A], ['right', B]]) {
    const dir = face === 'right' ? 1 : -1;
    for (const wz of [MIDZ - 14, MIDZ + 14]) {
      g.clearBox(Math.min(plane - dir * 4, plane + dir * 2), PLATE + 6, wz - 3, Math.max(plane - dir * 4, plane + dir * 2), PLATE + 18, wz + 3);
    }
  }
  // Curved pale-wood ridge beam & upturned leaf-scroll finials at both gable peaks
  const ridgeY = PLATE + RIDGE_RISE;
  g.box(A - 12, ridgeY - 2, MIDZ - 2, B + 12, ridgeY + 2, MIDZ + 2, paleWood);
  for (const [gx, dir] of [[A - 12, -1], [B + 12, 1]]) {
    for (let i = 0; i < 10; i += 1) {
      g.box(gx + dir * i, ridgeY + i, MIDZ - 1, gx + dir * (i + 1), ridgeY + 2 + i, MIDZ + 1, paleWood);
    }
    g.box(gx + dir * 9, ridgeY + 10, MIDZ - 2, gx + dir * 11, ridgeY + 13, MIDZ + 2, bronzeTrim);
  }

  // 8. HOLLOW TEA-BREWING STOVE & CONTINUOUS OPEN MINI-FLUE ON EAST WALL (ZERO FIRE/SMOKE VOXELS!)
  const flueTop = ridgeY + 14;
  g.box(B - 8, 0, MIDZ - 8, B + 7, GRADE + 18, MIDZ + 8, stoveStone);
  g.box(B - 9, GRADE + 17, MIDZ - 9, B + 8, GRADE + 19, MIDZ + 9, trimStone);
  g.box(B - 4, GRADE + 19, MIDZ - 6, B + 7, flueTop - 6, MIDZ + 6, stoveStone);
  // Bronze collar & corner posts for open mini-flue rain cap
  g.box(B - 5, PLATE + 4, MIDZ - 7, B + 8, PLATE + 6, MIDZ + 7, bronzeTrim);
  for (const [px, pz] of [
    [B - 3, MIDZ - 5],
    [B + 5, MIDZ - 5],
    [B - 3, MIDZ + 4],
    [B + 5, MIDZ + 4],
  ]) {
    g.box(px, flueTop - 6, pz, px + 1, flueTop - 1, pz + 1, bronzeTrim);
  }
  g.box(B - 6, flueTop - 1, MIDZ - 8, B + 9, flueTop + 1, MIDZ + 8, leafRoof);
  // Carve clean empty stove firebox & continuous hollow mini-flue through to top vents
  g.clearBox(B - 10, GRADE + 4, MIDZ - 4, B + 1, GRADE + 14, MIDZ + 4);
  g.clearBox(B - 1, GRADE + 4, MIDZ - 3, B + 4, flueTop - 2, MIDZ + 3);
  g.clearBox(B - 5, flueTop - 5, MIDZ - 4, B + 8, flueTop - 2, MIDZ + 4);
  g.clearBox(B - 2, flueTop - 5, MIDZ - 7, B + 5, flueTop - 2, MIDZ + 7);

  // 9. Walkable Interior: Open Tea Seating Area + Semi-Enclosed Tea-Prep Bar & Canister Rack
  // Overhead curved timber tie beams
  for (const bx of [A + 36, A + 66, B - 66, B - 36]) {
    g.box(bx - 2, PLATE - 6, C + 5, bx + 2, PLATE - 2, D_WALL - 5, warmTimber);
  }
  // West Wing: 2 low carved pale-wood tea tables & seating benches (`前敞茶席区`)
  for (const tz of [C + 24, D_WALL - 26]) {
    g.box(A + 16, GRADE + 1, tz - 8, A + 48, GRADE + 8, tz + 8, warmTimber);
    g.box(A + 15, GRADE + 8, tz - 9, A + 49, GRADE + 10, tz + 9, paleWood);
    // Celadon teapot & cups resting on tea table
    g.box(A + 30, GRADE + 10, tz - 2, A + 34, GRADE + 13, tz + 2, celadonJar);
    // Flanking tea cushions / low stools
    g.box(A + 20, GRADE + 1, tz - 15, A + 44, GRADE + 5, tz - 11, barkRoot);
    g.box(A + 20, GRADE + 1, tz + 11, A + 44, GRADE + 5, tz + 15, barkRoot);
  }
  // East Wing: L-shaped tea-prep bar counter (`侧翼备茶吧台`) & tall slotted tea-canister wood rack (`茶罐木架`)
  g.box(MID + 18, GRADE + 1, C + 14, MID + 26, GRADE + 16, D_WALL - 18, warmTimber);
  g.box(MID + 17, GRADE + 16, C + 13, MID + 27, GRADE + 18, D_WALL - 17, paleWood);
  // North-east tea canister shelf rack with celadon & terracotta tea jars
  g.box(MID + 30, GRADE + 1, C + 6, B - 12, GRADE + 30, C + 12, barkRoot);
  g.clearBox(MID + 32, GRADE + 4, C + 8, B - 14, GRADE + 28, C + 13);
  for (const sy of [GRADE + 10, GRADE + 19]) {
    g.box(MID + 31, sy, C + 7, B - 13, sy + 1, C + 12, paleWood);
    for (let jx = MID + 34; jx <= B - 18; jx += 8) {
      g.box(jx, sy + 2, C + 8, jx + 3, sy + 5, C + 11, (jx >> 3) & 1 ? celadonJar : clayJar);
    }
  }

  // 10. Forest Amber Hanging Lanterns (`林间琥珀挂灯`, emissive_lamp)
  for (const lx of [A + 22, MID - 18, MID + 18, B - 22]) {
    addAmberForestLantern(g, lx, PLATE - 13, D_WALL + 21, 9, bronzeTrim);
  }
  addAmberForestLantern(g, MID, GRADE + 36, C - 5, 6, bronzeTrim);
  addAmberForestLantern(g, A + 40, PLATE - 6, MIDZ, 14, bronzeTrim);
  addAmberForestLantern(g, B - 40, PLATE - 6, MIDZ, 14, bronzeTrim);

  // 11. 12 Sheer Tea Curtains & Leaf-Motif Pennants (`clothParts: 12 >= 10`)
  const bannerAnchors = [
    // Front verandah sheer tea curtains draped under arcade (4 curtains)
    { axis: 'z', x: A + 22, y: PLATE - 13, z: D_WALL + 22, w: 0.92, h: 1.55, tint: 0xe6dec8, phase: 0.2 },
    { axis: 'z', x: A + 51, y: PLATE - 13, z: D_WALL + 22, w: 0.92, h: 1.55, tint: 0xd2dfca, phase: 0.8 },
    { axis: 'z', x: B - 51, y: PLATE - 13, z: D_WALL + 22, w: 0.92, h: 1.55, tint: 0xd2dfca, phase: 1.4 },
    { axis: 'z', x: B - 22, y: PLATE - 13, z: D_WALL + 22, w: 0.92, h: 1.55, tint: 0xe6dec8, phase: 2.0 },
    // Front main facade flanking leaf pennants (2)
    { axis: 'z', x: MID - 24, y: PLATE - 6, z: D_WALL + 4, w: 0.56, h: 1.4, tint: 0x4b7752, phase: 2.6 },
    { axis: 'z', x: MID + 24, y: PLATE - 6, z: D_WALL + 4, w: 0.56, h: 1.4, tint: 0x4b7752, phase: 3.2 },
    // Rear facade leaf pennants (2)
    { axis: 'z', x: A + 36, y: PLATE - 6, z: C - 4, w: 0.62, h: 1.45, tint: 0x4b7752, phase: 3.8 },
    { axis: 'z', x: B - 36, y: PLATE - 6, z: C - 4, w: 0.62, h: 1.45, tint: 0x4b7752, phase: 4.4 },
    // Left & Right gable pennants (2 per side)
    { axis: 'x', x: A - 4, y: PLATE - 6, z: MIDZ - 18, w: 0.6, h: 1.4, tint: 0x5d875c, phase: 0.5 },
    { axis: 'x', x: A - 4, y: PLATE - 6, z: MIDZ + 18, w: 0.6, h: 1.4, tint: 0xe2d8bf, phase: 1.9 },
    { axis: 'x', x: B + 4, y: PLATE - 6, z: MIDZ - 18, w: 0.6, h: 1.4, tint: 0xe2d8bf, phase: 3.1 },
    { axis: 'x', x: B + 4, y: PLATE - 6, z: MIDZ + 18, w: 0.6, h: 1.4, tint: 0x5d875c, phase: 4.7 },
  ];

  // Physical wood-and-bronze crossbars mounting banners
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
        tint: 0xd0e6dc,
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
    culture: 'elf',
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.25},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.35},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.25},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.3059,"y":0,"z":0.075},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3059,"y":0,"z":-0.675},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3059,"y":0,"z":0.075},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3059,"y":0,"z":-0.11},"yaw":3.1416},"contactLocal":{"position":{"x":1.3059,"y":0,"z":-0.81},"yaw":3.1416},"exitLocal":{"position":{"x":1.3059,"y":0,"z":-0.11},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.35]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.3059,0,-0.675],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3059,0,-0.81],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.2376,9.425,9.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6468,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.2686,"z":0,"hx":2.4577,"hz":3.42,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.4977,"z":0,"hx":2.2286,"hz":3.42,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.0398,0,0],[1.3834,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.2686,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.4977,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.6468,"z":0,"hx":2.0795,"hz":3.42,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.1196,"z":0,"hx":2.6068,"hz":3.42,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.607,0,0],[0.8162,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.6468,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.1196,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
