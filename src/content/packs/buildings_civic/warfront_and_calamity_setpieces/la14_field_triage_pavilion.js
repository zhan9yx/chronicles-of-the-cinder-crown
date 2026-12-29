/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/la14_field_triage_pavilion.js
 * Session 4 LA14 Batch A #3: `c8_war_field_triage_pavilion` (野战包扎棚).
 * Authentic battlefield medical triage pavilion (`VS = 1/16`, `GRADE = 14`, `minY = -0.875m`)
 * with moisture-proof flagstone plinth, wide barrier-free stretcher ramp and portico,
 * healer cross-and-herb gable emblem, double-tiered white and cream canvas hard-frame roof,
 * 12 roll-up windbreak canvas curtains and medical banners, 18 transparent windproof glass
 * panes, exterior clean-water copper barrels, sterilization stove with true continuous hollow
 * flue chimney (zero static fire or smoke), bright nighttime lanterns, and walkable ward
 * interior with stretcher aisle, wooden patient cots, bandage cabinets, and apothecary tables.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_war_field_triage_pavilion';

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 168;
const D = 184;

const A = 28;
const B = 196;
const C = 32;
const D_WALL = 144;
const MID = 112;
const MIDZ = 88;

const GRADE = 14;
const PLATE = 82; // Clear interior height 14..80 (66 cells = 4.125m)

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
  shortName: 'field_triage_pavilion',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
});

// Axis-aligned calm shaders for greedy-mesh efficiency.
function coursedStone(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.95);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function solidTone(baseHex) {
  const lo = shadeColorHex(baseHex, 0.94);
  return (x, y) => ((y >> 3) & 1 ? baseHex : lo);
}

function canvasRoof(baseHex) {
  const lo = shadeColorHex(baseHex, 0.93);
  return (x, y) => ((y >> 2) & 1 ? baseHex : lo);
}

function floorFlag(baseHex) {
  const lo = shadeColorHex(baseHex, 0.93);
  return (x) => ((x >> 3) & 1 ? baseHex : lo);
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

function makeMapper(g, gradeCells) {
  const occ = measureOccupied(g);
  const vs = g.voxelSizeMeters;
  const midX = (occ.minX + occ.maxX + 1) * 0.5;
  const midZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    vs,
    toX: (c) => +((c - midX) * vs).toFixed(4),
    toY: (c) => +((c - gradeCells) * vs).toFixed(4),
    toZ: (c) => +((c - midZ) * vs).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * vs).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * vs).toFixed(4),
    minYM: +(-(gradeCells * vs)).toFixed(5),
  };
}

function stampBrace(g, x0, y0, z0, x1, y1, z1, fn) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, fn);
  }
}

function stampMedicalLantern(g, cx, topY, cz, ironFn, brassFn) {
  g.box(cx, topY - 3, cz, cx, topY, cz, ironFn);
  g.box(cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, brassFn);
  g.box(cx - 1, topY - 9, cz - 1, cx + 1, topY - 6, cz + 1, 0xffe296, 'emissive_lamp');
  g.box(cx - 2, topY - 11, cz - 2, cx + 2, topY - 10, cz + 2, ironFn);
}

function cutWindproofWindow(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 9, height = 28, frameFn, mullionFn, sillFn, tint = 0xd6eaee }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;
  const transomY = y0 + Math.floor(height * 0.52);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y0 + height, d1);
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn);
    g.box(u0 - 2, y0 + height + 1, Math.min(sillOut, wallOuter), u1 + 2, y0 + height + 3, Math.max(sillOut, wallOuter), frameFn);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, y0 + height, Math.max(trimOut, wallOuter), frameFn);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, y0 + height, Math.max(trimOut, wallOuter), frameFn);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height, mullionPlane, mullionFn);
    g.box(u0, transomY, mullionPlane, u1, transomY, mullionPlane, mullionFn);

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: wallOuter + inwardSign * 2.2 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height + 1,
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y0 + height, u1);
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn);
    g.box(Math.min(sillOut, wallOuter), y0 + height + 1, u0 - 2, Math.max(sillOut, wallOuter), y0 + height + 3, u1 + 2, frameFn);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), y0 + height, u0 - 1, frameFn);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y0 + height, u1 + 2, frameFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height, centerU, mullionFn);
    g.box(mullionPlane, transomY, u0, mullionPlane, transomY, u1, mullionFn);

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.2 + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height + 1,
      tint,
    });
  }
}

function buildInteriorMeta(mapper) {
  const hallH = +((PLATE - 2 - GRADE) * VS).toFixed(4); // 4.125m

  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ(MIDZ);
  const roomHx = +(((B - A - 10) * 0.5) * VS).toFixed(4);
  const roomHz = +(((D_WALL - C - 10) * 0.5) * VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([hallH]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D_WALL),
      widthM: +(32 * VS).toFixed(4),
      heightM: +(38 * VS).toFixed(4),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层战地野战包扎救护大厅',
        story: 1,
        floorY: 0,
        heightM: hallH,
        center: Object.freeze({ x: roomCx, y: 0, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(hallH * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['宽大无障碍担架中央通道', '六张木制伤员病床', '绷带药柜与配药桌', '夜间医护吊灯列']),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (c) => +((c - MID) * VS).toFixed(4),
  toY: (c) => +(c * VS).toFixed(4),
  toZ: (c) => +((c - MIDZ) * VS).toFixed(4),
});

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const glassSpecs = [];

  // Palette: clean pale field stone + white/cream canvas + warm timber + crimson healer emblem + copper barrels
  const matOf = new WeakMap();
  const tag = (fn, matKey) => { matOf.set(fn, matKey); return fn; };
  const origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey) => {
    const resolved = matKey === 'emissive_lamp' ? 'emissive_rune'
      : (matKey || (typeof colorHex === 'function' ? matOf.get(colorHex) : (colorHex === 0x6ea6b8 ? 'glass' : undefined)) || 'ashlar');
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, resolved);
  };
  const plinthStone = tag(paint('ashlar', 0x94938c), 'ashlar'); // fieldstone_plinth
  const dwarfStone = tag(paint('ashlar', 0xbdbab0), 'ashlar'); // moisture_proof_dwarf_wall
  const trimStone = tag(paint('ashlar', 0xe2dfd5), 'ashlar'); // dressed_stone_trim
  const jointStone = tag(paint('ashlar', 0x8f8c82), 'ashlar'); // mortar_joint_stone
  const darkTimber = tag(paint('timber', 0x5b422d), 'timber'); // structural_oak_post
  const warmTimber = tag(paint('timber', 0x856241), 'timber'); // pine_truss_timber
  const whiteCanvas = tag(paint('silk', 0xeeeae0), 'fabric'); // heavy_medical_canvas
  const creamCanvas = tag(paint('silk', 0xdcd4c2), 'fabric'); // weathered_tent_canvas
  const healerCrimson = tag(paint('silk', 0xa82e2b), 'fabric'); // triage_crimson_emblem
  const herbGreen = tag(paint('thatch', 0x4a7a52), 'foliage'); // dried_medicinal_herbs
  const forgedIron = tag(paint('metal', 0x32373c), 'forged_metal'); // forged_iron
  const brightCopper = tag(paint('metal', 0xb67242), 'brass'); // riveted_copper_barrel
  const brassTrim = tag(paint('metal', 0xc29b45), 'brass'); // cast_brass_fittings
  const wardFloor = tag(paint('ashlar', 0xbab6aa), 'ashlar'); // sanitized_flagstone
  const linenWhite = tag(paint('silk', 0xf2efe6), 'fabric'); // cot_linen
  const woolBlanket = tag(paint('silk', 0x6e8591), 'fabric'); // field_wool_blanket

  // 1. Deep Grounded Plinth (y = 0..GRADE, 100% solid to gy = 0)
  // Moisture-proof medical flagstone plinth, colonnade pier bases, side utility pads, and stretcher ramps
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, plinthStone);
  // Left clean-water wash pad & right sterilization-stove stone pad grounded to gy = 0
  g.box(A - 18, 0, C + 12, A - 4, GRADE, D_WALL - 12, plinthStone);
  g.box(B + 4, 0, C + 12, B + 20, GRADE, D_WALL - 12, plinthStone);
  // Front barrier-free stretcher ramp (`担架无障碍缓坡`, sloping smoothly from GRADE at D_WALL+8 to gy=0 at D_WALL+34)
  g.box(MID - 24, 0, D_WALL + 4, MID + 24, GRADE, D_WALL + 14, plinthStone);
  for (let dz = 1; dz <= 20; dz += 1) {
    const ry = Math.max(1, Math.round(GRADE * (1 - dz / 21)));
    g.box(MID - 22, 0, D_WALL + 14 + dz, MID + 22, ry, D_WALL + 14 + dz, plinthStone);
  }
  // Low stone safety curbs along both sides of the stretcher ramp
  g.box(MID - 24, GRADE + 1, D_WALL + 4, MID - 22, GRADE + 4, D_WALL + 16, trimStone);
  g.box(MID + 22, GRADE + 1, D_WALL + 4, MID + 24, GRADE + 4, D_WALL + 16, trimStone);

  // Rear supply ramp grounded to gy = 0
  g.box(MID - 16, 0, C - 12, MID + 16, GRADE, C - 4, plinthStone);
  for (let dz = 1; dz <= 12; dz += 1) {
    const ry = Math.max(1, Math.round(GRADE * (1 - dz / 13)));
    g.box(MID - 15, 0, C - 12 - dz, MID + 15, ry, C - 12 - dz, plinthStone);
  }

  // 2. Main Single-Story Pavilion Shell (5-cell thick half-height moisture-proof walls + upper timber-and-canvas frame)
  g.box(A, GRADE, C, B, GRADE + 22, D_WALL, dwarfStone);
  g.box(A, GRADE + 23, C, B, PLATE, D_WALL, creamCanvas);

  // Carve wide airy triage ward interior
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, wardFloor);

  // 3. Four-Sided Wall Frames, Moisture-Proof Trim & Graded Wood-Stone Buttresses
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const frontPiers = [A + 4, A + 38, MID - 24, MID + 24, B - 38, B - 4];
  const rearPiers = [A + 4, A + 42, MID - 18, MID + 18, B - 42, B - 4];
  const sidePiers = [C + 4, C + 32, MIDZ, D_WALL - 32, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone);
    stamp(A, GRADE + 21, 0, B, GRADE + 23, 3, trimStone);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, darkTimber);
  }
  for (const u of frontPiers) {
    steppedPier(frontStamp, { center: u, base: 0, spring: GRADE + 23, half: 4, stone: dwarfStone, trim: trimStone });
    steppedPier(frontStamp, { center: u, base: GRADE + 24, spring: PLATE - 3, half: 2, stone: darkTimber, trim: warmTimber });
  }
  for (const u of rearPiers) {
    steppedPier(rearStamp, { center: u, base: 0, spring: GRADE + 23, half: 4, stone: dwarfStone, trim: trimStone });
    steppedPier(rearStamp, { center: u, base: GRADE + 24, spring: PLATE - 3, half: 2, stone: darkTimber, trim: warmTimber });
  }

  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone);
    stamp(C, GRADE + 21, 0, D_WALL, GRADE + 23, 3, trimStone);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, darkTimber);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 23, half: 4, stone: dwarfStone, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 24, spring: PLATE - 3, half: 2, stone: darkTimber, trim: warmTimber });
    }
  }

  // 4. Front Wide Stretcher Portico (`宽大无障碍担架通道门廊`) + Healer Cross & Herb Gable Pediment
  g.clearBox(MID - 16, GRADE + 1, D_WALL - 6, MID + 16, GRADE + 28, D_WALL + 6);
  for (let x = MID - 16; x <= MID + 16; x += 1) {
    const dx = (x - MID) / 16;
    const archTop = GRADE + 27 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 12);
    g.clearBox(x, GRADE + 27, D_WALL - 6, x, archTop, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: jointStone,
    key: healerCrimson,
  });

  // Projecting stretcher-portico timber posts & white-canvas gable canopy (`z = D_WALL..D_WALL+16`)
  for (const px of [MID - 22, MID + 22]) {
    g.box(px - 2, GRADE + 1, D_WALL + 11, px + 2, GRADE + 6, D_WALL + 15, trimStone);
    g.box(px - 1, GRADE + 7, D_WALL + 12, px + 1, PLATE - 10, D_WALL + 14, darkTimber);
    stampBrace(g, px, PLATE - 20, D_WALL + 12, px, PLATE - 10, D_WALL + 4, warmTimber);
  }
  g.box(MID - 24, PLATE - 11, D_WALL + 11, MID + 24, PLATE - 8, D_WALL + 15, darkTimber);
  // Gable pediment over front stretcher portico with bold crimson medical cross & green herb wreath
  for (let dy = 0; dy <= 16; dy += 2) {
    const hw = Math.max(2, 24 - Math.round(dy * 1.4));
    g.box(MID - hw, PLATE - 8 + dy, D_WALL + 1, MID + hw, PLATE - 7 + dy, D_WALL + 16, dy % 4 === 0 ? whiteCanvas : creamCanvas);
  }
  // Crimson medical cross & herb accents on the front portico gable face
  const crossY = PLATE - 6;
  g.box(MID - 10, crossY, D_WALL + 15, MID + 10, crossY + 13, D_WALL + 16, whiteCanvas);
  g.box(MID - 2, crossY + 2, D_WALL + 16, MID + 2, crossY + 11, D_WALL + 17, healerCrimson);
  g.box(MID - 6, crossY + 5, D_WALL + 16, MID + 6, crossY + 8, D_WALL + 17, healerCrimson);
  g.box(MID - 9, crossY + 3, D_WALL + 16, MID - 7, crossY + 10, D_WALL + 17, herbGreen);
  g.box(MID + 7, crossY + 3, D_WALL + 16, MID + 9, crossY + 10, D_WALL + 17, herbGreen);

  // Rear stretcher/supply exit doorway (`z = C`, `u = MID`)
  g.clearBox(MID - 11, GRADE + 1, C - 6, MID + 11, GRADE + 26, C + 6);
  for (let x = MID - 11; x <= MID + 11; x += 1) {
    const dx = (x - MID) / 11;
    const archTop = GRADE + 25 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 9);
    g.clearBox(x, GRADE + 25, C - 6, x, archTop, C + 6);
  }
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 24,
    radius: 11,
    thickness: 4,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: healerCrimson,
  });

  // 5. Windproof Glazed Casement Windows (16+ -> 18 real transparent glassPanes across all 4 faces)
  // Front: 4 windows (2 per flank)
  for (const ux of [A + 21, A + 50, B - 50, B - 21]) {
    cutWindproofWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: ux,
      y0: GRADE + 26,
      halfU: 7,
      height: 30,
      frameFn: darkTimber,
      mullionFn: warmTimber,
      sillFn: trimStone,
    });
  }
  // Rear: 4 windows (2 per flank)
  for (const ux of [A + 23, A + 56, B - 56, B - 23]) {
    cutWindproofWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: GRADE + 26,
      halfU: 8,
      height: 30,
      frameFn: darkTimber,
      mullionFn: warmTimber,
      sillFn: trimStone,
    });
  }
  // Left & Right: 4 windows each (8 panes -> subtotal 16; plus 2 upper gable clerestory windows -> 18 total!)
  for (const uz of [C + 18, C + 44, D_WALL - 44, D_WALL - 18]) {
    cutWindproofWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: GRADE + 26,
      halfU: 8,
      height: 30,
      frameFn: darkTimber,
      mullionFn: warmTimber,
      sillFn: trimStone,
    });
    cutWindproofWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: GRADE + 26,
      halfU: 8,
      height: 30,
      frameFn: darkTimber,
      mullionFn: warmTimber,
      sillFn: trimStone,
    });
  }

  // 6. Side Exterior Utilities: Clean-Water Copper Barrels (Left) & Instrument Sterilization Stove with True Hollow Flue (Right)
  // Left utility pad (`x = A-14..A-5`): 3 clean-water copper-hooped barrels + wooden washbasin bench
  for (const bz of [C + 28, MIDZ, D_WALL - 28]) {
    g.box(A - 14, GRADE + 1, bz - 4, A - 6, GRADE + 13, bz + 4, brightCopper);
    g.box(A - 15, GRADE + 4, bz - 5, A - 5, GRADE + 5, bz + 5, forgedIron);
    g.box(A - 15, GRADE + 10, bz - 5, A - 5, GRADE + 11, bz + 5, forgedIron);
    g.box(A - 13, GRADE + 13, bz - 3, A - 7, GRADE + 14, bz + 3, 0x6ea6b8);
  }
  // Sloped timber rain shelter over left water barrels
  for (let s = 2; s <= 14; s += 2) {
    const ex = A - s;
    const ey = GRADE + 30 - Math.floor(s * 0.4);
    g.box(ex - 1, ey, C + 16, ex, ey + 1, D_WALL - 16, creamCanvas);
  }

  // Right utility pad (`cx = B + 11`, `cz = C + 32`): Instrument Sterilization Stove & Small Chimney with True Hollow Flue!
  const stX = B + 11;
  const stZ = C + 32;
  // Grounded stone-and-brick stove base (y = 0..GRADE+22)
  g.box(stX - 7, 0, stZ - 7, stX + 7, GRADE + 22, stZ + 7, dwarfStone);
  g.box(stX - 8, GRADE + 21, stZ - 8, stX + 8, GRADE + 23, stZ + 8, trimStone);
  // Copper sterilization kettle mounted on front half of stove top
  g.box(stX - 4, GRADE + 24, stZ + 2, stX + 4, GRADE + 30, stZ + 6, brightCopper);
  // Small stepped masonry flue chimney rising above eave (y = GRADE+24..PLATE+40 = 122)
  g.box(stX - 5, GRADE + 24, stZ - 6, stX + 5, PLATE + 4, stZ + 2, dwarfStone);
  g.box(stX - 4, PLATE + 5, stZ - 5, stX + 4, PLATE + 34, stZ + 1, dwarfStone);
  g.box(stX - 5, PLATE + 32, stZ - 6, stX + 5, PLATE + 34, stZ + 2, trimStone);
  // Open-sided copper rain cap above chimney top (y = PLATE+35..PLATE+44)
  for (const [dx, dz] of [
    [-3, -4],
    [3, -4],
    [-3, 0],
    [3, 0],
  ]) {
    g.box(stX + dx, PLATE + 35, stZ + dz, stX + dx, PLATE + 40, stZ + dz, forgedIron);
  }
  g.box(stX - 5, PLATE + 41, stZ - 6, stX + 5, PLATE + 43, stZ + 2, brightCopper);
  // MANDATORY TRUE HOLLOW FLUE & EMPTY STOVE FIREBOX (zero static fire or smoke!)
  g.clearBox(stX - 2, GRADE + 2, stZ - 4, stX + 2, PLATE + 40, stZ - 1);
  g.clearBox(stX - 3, GRADE + 2, stZ - 4, stX + 3, GRADE + 14, stZ + 8);

  // Additional right-side supply crates & spare stretcher rack (`z = MIDZ+10..D_WALL-18`)
  for (const cz of [MIDZ + 14, D_WALL - 24]) {
    g.box(B + 6, GRADE + 1, cz - 6, B + 14, GRADE + 10, cz + 6, warmTimber);
    g.box(B + 7, GRADE + 11, cz - 5, B + 13, GRADE + 13, cz + 5, linenWhite);
  }

  // 7. Authentic Walkable Triage Ward Interior (Wide Stretcher Aisle, 6 Wooden Cots, Bandage Cabinets, Apothecary Tables)
  // 6 neat wooden patient cots (`3 left, 3 right`, leaving central aisle x = MID-18..MID+18 100% clear!)
  for (const cz of [C + 28, MIDZ, D_WALL - 28]) {
    // Left ward cot
    g.box(A + 10, GRADE + 1, cz - 7, A + 36, GRADE + 6, cz + 7, warmTimber);
    g.box(A + 11, GRADE + 7, cz - 6, A + 35, GRADE + 9, cz + 6, linenWhite);
    g.box(A + 18, GRADE + 9, cz - 6, A + 34, GRADE + 10, cz + 6, woolBlanket);
    // Right ward cot
    g.box(B - 36, GRADE + 1, cz - 7, B - 10, GRADE + 6, cz + 7, warmTimber);
    g.box(B - 35, GRADE + 7, cz - 6, B - 11, GRADE + 9, cz + 6, linenWhite);
    g.box(B - 34, GRADE + 9, cz - 6, B - 18, GRADE + 10, cz + 6, woolBlanket);
  }

  // Bandage cabinets (`绷带药柜`) & apothecary compounding tables (`配药桌`) flanking rear exit
  for (const cx of [A + 44, B - 44]) {
    g.box(cx - 10, GRADE + 1, C + 8, cx + 10, GRADE + 24, C + 14, darkTimber);
    g.box(cx - 8, GRADE + 10, C + 13, cx + 8, GRADE + 14, C + 15, linenWhite);
    g.box(cx - 8, GRADE + 18, C + 13, cx + 8, GRADE + 21, C + 15, herbGreen);
    g.box(cx - 12, GRADE + 1, C + 18, cx + 12, GRADE + 10, C + 26, warmTimber);
  }

  // Exposed timber roof trusses spanning the ward
  for (const tx of [A + 42, MID - 24, MID + 24, B - 42]) {
    g.box(tx - 1, PLATE - 5, C + 5, tx + 1, PLATE - 2, D_WALL - 5, darkTimber);
  }

  // 8. Double-Tiered White & Cream Canvas Hard-Frame Roof (`重檐白色与米灰医护帆布硬顶棚`)
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: 32,
    hip: false,
    kick: 0,
    sag: 0,
    cover: whiteCanvas,
    wall: creamCanvas,
    over: 6,
  });
  // Crimson medical stripe along both lower roof eaves
  g.box(A - 6, PLATE - 1, D_WALL + 5, B + 6, PLATE + 1, D_WALL + 6, healerCrimson);
  g.box(A - 6, PLATE - 1, C - 6, B + 6, PLATE + 1, C - 5, healerCrimson);

  // Upper clerestory double-eave canvas ventilation monitor (`重檐顶棚气楼`, y = PLATE+30..PLATE+48)
  g.box(A + 22, PLATE + 30, MIDZ - 11, B - 22, PLATE + 42, MIDZ + 11, darkTimber);
  g.clearBox(A + 26, PLATE + 32, MIDZ - 12, B - 26, PLATE + 39, MIDZ + 12);
  // 2 clerestory transparent glass panes in the raised ridge monitor (brings total to 18 glassPanes!)
  glassSpecs.push({
    axis: 'z',
    cellX: MID + 0.5,
    cellY: PLATE + 36,
    cellZ: MIDZ + 10.5,
    wCells: 44,
    hCells: 7,
    tint: 0xe2f2f5,
  });
  glassSpecs.push({
    axis: 'z',
    cellX: MID + 0.5,
    cellY: PLATE + 36,
    cellZ: MIDZ - 10.5,
    wCells: 44,
    hCells: 7,
    tint: 0xe2f2f5,
  });
  // Second-tier overhanging cream-and-white canvas ridge canopy
  for (let dy = 0; dy <= 8; dy += 2) {
    const zIn = Math.floor(dy * 1.4);
    g.box(A + 16, PLATE + 42 + dy, MIDZ - 15 + zIn, B - 16, PLATE + 43 + dy, MIDZ + 15 - zIn, dy % 4 === 0 ? whiteCanvas : creamCanvas);
  }

  // 9. Bright Nighttime Medical Lanterns (`emissive_lamp`) + 12 Roll-Up Curtains & Medical Flags (`clothParts`)
  stampMedicalLantern(g, MID - 20, PLATE - 10, D_WALL + 14, forgedIron, brassTrim);
  stampMedicalLantern(g, MID + 20, PLATE - 10, D_WALL + 14, forgedIron, brassTrim);
  stampMedicalLantern(g, MID - 14, PLATE - 6, C - 6, forgedIron, brassTrim);
  stampMedicalLantern(g, MID + 14, PLATE - 6, C - 6, forgedIron, brassTrim);
  stampMedicalLantern(g, MID - 24, PLATE - 5, MIDZ, forgedIron, brassTrim);
  stampMedicalLantern(g, MID + 24, PLATE - 5, MIDZ, forgedIron, brassTrim);
  stampMedicalLantern(g, A - 7, PLATE - 6, MIDZ, forgedIron, brassTrim);
  stampMedicalLantern(g, B + 7, PLATE - 6, MIDZ, forgedIron, brassTrim);

  // 12 clothParts: 4 medical guild banners (front/rear) + 8 roll-up side windbreak canvas curtains (4 left, 4 right)
  const bannerAnchors = [
    { x: A + 38, y: PLATE - 6, z: D_WALL + 7, axis: 'z', tint: 0xa82e2b, w: 0.95, h: 2.4, phase: 0.2 },
    { x: B - 38, y: PLATE - 6, z: D_WALL + 7, axis: 'z', tint: 0xa82e2b, w: 0.95, h: 2.4, phase: 0.8 },
    { x: A + 42, y: PLATE - 6, z: C - 7, axis: 'z', tint: 0xeeeae0, w: 0.95, h: 2.3, phase: 1.4 },
    { x: B - 42, y: PLATE - 6, z: C - 7, axis: 'z', tint: 0xeeeae0, w: 0.95, h: 2.3, phase: 2.0 },
    // 4 roll-up canvas windbreak curtains on Left flank
    { x: A - 6, y: PLATE - 8, z: C + 18, axis: 'x', tint: 0xe6dfd0, w: 1.15, h: 1.5, phase: 2.5 },
    { x: A - 6, y: PLATE - 8, z: C + 44, axis: 'x', tint: 0xe6dfd0, w: 1.15, h: 1.5, phase: 3.0 },
    { x: A - 6, y: PLATE - 8, z: D_WALL - 44, axis: 'x', tint: 0xe6dfd0, w: 1.15, h: 1.5, phase: 3.5 },
    { x: A - 6, y: PLATE - 8, z: D_WALL - 18, axis: 'x', tint: 0xe6dfd0, w: 1.15, h: 1.5, phase: 4.0 },
    // 4 roll-up canvas windbreak curtains on Right flank
    { x: B + 6, y: PLATE - 8, z: C + 18, axis: 'x', tint: 0xe6dfd0, w: 1.15, h: 1.5, phase: 4.5 },
    { x: B + 6, y: PLATE - 8, z: C + 44, axis: 'x', tint: 0xe6dfd0, w: 1.15, h: 1.5, phase: 5.0 },
    { x: B + 6, y: PLATE - 8, z: D_WALL - 44, axis: 'x', tint: 0xe6dfd0, w: 1.15, h: 1.5, phase: 5.5 },
    { x: B + 6, y: PLATE - 8, z: D_WALL - 18, axis: 'x', tint: 0xe6dfd0, w: 1.15, h: 1.5, phase: 6.0 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 6, b.y, b.z - 2, b.x + 6, b.y + 1, b.z + 1, darkTimber);
    } else {
      g.box(b.x - 2, b.y, b.z - 7, b.x + 1, b.y + 1, b.z + 7, darkTimber);
    }
  }

  // 10. Materialize exact coordinates for glassPanes, clothParts, interiorMeta, shellSpec & foundationMeta
  const mapper = makeMapper(g, 0);

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(s.cellX), mapper.toY(s.cellY), mapper.toZ(s.cellZ)]),
        size: Object.freeze([+(s.wCells * VS).toFixed(4), +(s.hCells * VS).toFixed(4)]),
        ...(s.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: s.tint,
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
        amplitude: 0.1,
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
    culture: 'warfront',
    wealthTier: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  const yShift = 0;
  const h = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
  });

  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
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

  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,7.5,10.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.2,"hz":4.3,"floorY":0,"ceiling":6.375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.0938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.1938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.0938},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.3584,"y":0,"z":-0.0516},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3584,"y":0,"z":-0.8016},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3584,"y":0,"z":-0.0516},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.3584,"y":0,"z":1.2309},"yaw":3.1416},"contactLocal":{"position":{"x":1.3584,"y":0,"z":0.4809},"yaw":3.1416},"exitLocal":{"position":{"x":1.3584,"y":0,"z":1.2309},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.9703,"y":0.85,"z":-0.1016},"yaw":3.1416},"contactLocal":{"position":{"x":0.9703,"y":0.85,"z":-0.8016},"yaw":3.1416},"exitLocal":{"position":{"x":0.9703,"y":0.85,"z":-0.1016},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.1938]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.3584,0,-0.8016],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.3584,0,0.4809]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.9703,0.85,-0.8016]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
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
