/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/la36_biolume_spore_safe_lodge.js
 * Session 4 LA36 #2 - Biolume Spore Safe Lodge (`c11_trp_biolume_spore_safe_lodge`).
 *
 * V3 Mastercraft 1-story deepwell bioluminescent spore refuge lodge (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Grounded Mossy-Stone Plinth, Fungal Column Pier Footings, Porch Steps, Rack Pedestals & Hearth Base:
 *   100% solid down to gy = 0.
 * - Four-Facade Deepwell Sporelight Relief: mossy-stone arched walls & stepped piers, giant blue-violet
 *   bioluminescent mushroom-cap shingle dome roof with radial gill ribs, exterior mycelium respirator-mask
 *   rack & spore-powder drying rack, bioluminescent mycelium spore-filter curtains & camp banners
 *   (`clothParts = 14`, pin top/left), wooden-mullion penetrating windows (`glassPanes = 18`), and cyan-blue
 *   spore lanterns (`emissive_lamp`).
 * - Walkable Interior & Real Hollow Flue: refuge expedition bunk bed, herbalist antidote table, and damp-proof
 *   drying stove with hollow firebox and continuous unobstructed flue registered in `facilities.hearths`
 *   (zero static flame or smoke voxels).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c11_trp_biolume_spore_safe_lodge';

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready foundation depth
const PLATE = 76; // Main fungal-cap eaves plate (62 cells = 3.875m)

// Main 1-story deepwell safe lodge envelope
const A = 26;
const B = 134;
const C = 28;
const D = 124;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 76

const GRID_W = 160;
const GRID_H = 134;
const GRID_D = 152;

// Rear-right damp-proof drying stove & continuous masonry flue
const STOVE_X = B - 12; // 122
const STOVE_Z = C + 16; // 44
const CHIM_X = B - 4; // 130
const CHIM_TOP_Y = PLATE + 44; // 120

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 3.875m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(22 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 22,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * VS).toFixed(5),
    +((D - C - 6) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'spore_lodge_herbal_hearth_room',
      name: '药草案与防潮烘干炉前厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'deepwell_refuge_hearth_room',
    }),
    Object.freeze({
      id: 'expedition_bunk_alcove',
      name: '探险避难床铺区',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'refuge_bunk_alcove',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'biolume_spore_safe_lodge',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: 0,
  dryShell: true,
});

function makeMossyStone(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.84);
  const moss = 0x3b6c5a;
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x * 3 + z * 5 + course * 7) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    if (y <= GRADE + 8 && (((x * 7 + z * 11 + y) % 23) === 0)) return moss;
    return base(x, y, z);
  };
}

function makeFungalTimber(hex) {
  const base = paint('timber', hex);
  const grain = shadeColorHex(hex, 0.84);
  return (x, y, z) => {
    if (((x * 2 + y + z * 3) % 9) === 0) return grain;
    return base(x, y, z);
  };
}

function makeBiolumeCap(baseHex, ribHex, spotHex) {
  return (x, y, z) => {
    if (y % 4 === 0) return ribHex;
    if (((x * 5 + z * 7 + y * 3) % 31) === 0) return spotHex;
    return baseHex;
  };
}

function makeGridMapper(g) {
  const halfW = g.dimX / 2;
  const halfD = g.dimZ / 2;
  return {
    toX: (gx) => +((gx - halfW) * VS).toFixed(5),
    toY: (gy) => +(gy * VS).toFixed(5),
    toZ: (gz) => +((gz - halfD) * VS).toFixed(5),
  };
}

function buildShellSpec(mapper, glassSpecs) {
  const openings = [];
  for (const w of glassSpecs) {
    openings.push(
      Object.freeze({
        kind: 'window',
        face: w.face,
        center: Object.freeze([
          mapper.toX(w.cx),
          mapper.toY(w.cy),
          mapper.toZ(w.cz),
        ]),
        sizeMeters: Object.freeze([
          +(w.wCells * VS).toFixed(5),
          +(w.hCells * VS).toFixed(5),
        ]),
      }),
    );
  }
  openings.push(
    Object.freeze({
      kind: 'portal',
      face: 'front',
      center: Object.freeze([
        mapper.toX(MID),
        mapper.toY(GRADE + 19),
        mapper.toZ(D),
      ]),
      sizeMeters: Object.freeze([
        +(22 * VS).toFixed(5),
        +(38 * VS).toFixed(5),
      ]),
    }),
  );
  return Object.freeze({
    openings: Object.freeze(openings),
  });
}

function drawSporeLantern(g, cx, topY, cz, stemFn, capHex, lampHex, anchorX = null, anchorZ = null) {
  if (anchorX !== null && anchorX !== cx) {
    const x0 = Math.min(cx, anchorX);
    const x1 = Math.max(cx, anchorX);
    g.box(x0, topY - 1, cz, x1, topY, cz, stemFn, 'timber');
    g.box(anchorX, topY - 4, cz, anchorX, topY, cz, stemFn, 'timber');
  }
  if (anchorZ !== null && anchorZ !== cz) {
    const z0 = Math.min(cz, anchorZ);
    const z1 = Math.max(cz, anchorZ);
    g.box(cx, topY - 1, z0, cx, topY, z1, stemFn, 'timber');
    g.box(cx, topY - 4, anchorZ, cx, topY, anchorZ, stemFn, 'timber');
  }
  g.box(cx, topY - 3, cz, cx, topY, cz, stemFn, 'timber');
  g.box(cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, capHex, 'tile');
  g.box(cx - 1, topY - 9, cz - 1, cx + 1, topY - 6, cz + 1, lampHex, 'emissive_rune');
}

function drawSporeLampPost(g, cx, cz, height, stoneFn, stemFn, capFn, lampHex) {
  g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 4, cz + 3, stoneFn, 'stone');
  g.box(cx - 1, GRADE + 5, cz - 1, cx + 1, GRADE + height, cz + 1, stemFn, 'timber');
  g.box(cx - 4, GRADE + height + 1, cz - 4, cx + 4, GRADE + height + 3, cz + 4, capFn, 'tile');
  g.box(cx - 2, GRADE + height - 3, cz - 2, cx + 2, GRADE + height, cz + 2, lampHex, 'emissive_rune');
}

function carveWoodMullionWindow(g, face, plane, uCenter, yBot, wHalf, hCells, frameFn, mullionFn, glassSpecs) {
  const yTop = yBot + hCells;
  const yMid = yBot + Math.floor(hCells / 2);
  const isZFace = face === 'front' || face === 'rear';
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;

  const spanBox = (u0, y0, u1, y1, dIn, dOut, mat, kind = 'timber') => {
    const pA = plane - outSign * dIn;
    const pB = plane + outSign * dOut;
    const p0 = Math.min(pA, pB);
    const p1 = Math.max(pA, pB);
    if (isZFace) {
      g.box(u0, y0, p0, u1, y1, p1, mat, kind);
    } else {
      g.box(p0, y0, u0, p1, y1, u1, mat, kind);
    }
  };

  const cA = plane - outSign * 6;
  const cB = plane + outSign * 3;
  const c0 = Math.min(cA, cB);
  const c1 = Math.max(cA, cB);
  if (isZFace) {
    g.clearBox(uCenter - wHalf, yBot, c0, uCenter + wHalf, yTop, c1);
  } else {
    g.clearBox(c0, yBot, uCenter - wHalf, c1, yTop, uCenter + wHalf);
  }

  spanBox(uCenter - wHalf - 3, yBot - 3, uCenter + wHalf + 3, yBot, 2, 4, frameFn, 'timber');
  spanBox(uCenter - wHalf - 3, yTop, uCenter + wHalf + 3, yTop + 3, 2, 4, frameFn, 'timber');
  spanBox(uCenter - wHalf - 2, yBot, uCenter - wHalf, yTop, 2, 3, frameFn, 'timber');
  spanBox(uCenter + wHalf, yBot, uCenter + wHalf + 2, yTop, 2, 3, frameFn, 'timber');
  spanBox(uCenter, yBot, uCenter, yTop, 1, 1, mullionFn, 'timber');
  spanBox(uCenter - wHalf, yMid, uCenter + wHalf, yMid, 1, 1, mullionFn, 'timber');

  glassSpecs.push({
    face,
    cx: isZFace ? uCenter : plane,
    cy: yMid,
    cz: isZFace ? plane : uCenter,
    wCells: wHalf * 2,
    hCells,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    materialKeys: [
      'ashlar',
      'stone',
      'plaster',
      'timber',
      'tile',
      'fabric',
      'brass',
      'iron',
      'forged_metal',
      'emissive_rune',
      'sand',
    ],
  });

  // Deepwell Bioluminescent Spore Safe Lodge Palette
  const mossyStone = makeMossyStone(0x3f4e4c, 0x586b68);
  const mossyDark = makeMossyStone(0x2c3836, 0x3f4e4b);
  const wallPlaster = paint('plaster', 0xbab4a2);
  const fungalTimber = makeFungalTimber(0x564238);
  const fungalLight = makeFungalTimber(0x7c6454);
  const capBlueViolet = makeBiolumeCap(0x3b3d72, 0x2a2b54, 0x62e8f5);
  const capCrown = makeBiolumeCap(0x4e4286, 0x362d62, 0x8af4ff);
  const gillCream = 0xcac2aa;
  const ironHex = 0x32373e;
  const brassHex = 0xb88e42;
  const maskCanvas = 0x8e866e;
  const sporeGold = 0xd2b04c;
  const blanketTeal = 0x3b6e6c;
  const lampHex = 0x5ef0ff; // Cyan-blue sporelight glow

  const glassSpecs = [];

  // ---------------------------------------------------------------------------
  // 1. SOLID GROUNDED MOSSY-STONE PLINTH & ENTRY STEPS (100% solid down to gy = 0)
  // ---------------------------------------------------------------------------
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D + 4, mossyStone, 'stone');
  g.box(A - 6, 0, C - 6, B + 6, GRADE - 3, D + 6, mossyDark, 'ashlar');
  // Interior fungal-wood plank floor
  g.box(A + 3, GRADE - 1, C + 3, B - 3, GRADE, D - 3, fungalLight, 'timber');

  // Front stone porch & stepped entry down to gy = 0
  g.box(A + 6, 0, D + 4, B - 6, GRADE, D + 14, mossyStone, 'stone');
  g.box(MID - 18, 0, D + 15, MID + 18, GRADE - 3, D + 18, mossyDark, 'ashlar');
  g.box(MID - 20, 0, D + 19, MID + 20, GRADE - 6, D + 21, mossyDark, 'ashlar');

  // Twin bioluminescent spore-lamp posts flanking front entry (grounded to gy = 0)
  drawSporeLampPost(g, A + 10, D + 12, 38, mossyDark, fungalLight, capCrown, lampHex);
  drawSporeLampPost(g, B - 10, D + 12, 38, mossyDark, fungalLight, capCrown, lampHex);

  // ---------------------------------------------------------------------------
  // 2. MOSSY-STONE & MYCELIUM-PLASTER WALLS WITH FUNGAL-TIMBER BELTS
  // ---------------------------------------------------------------------------
  g.box(A, GRADE + 1, D - 4, B, GRADE + 16, D, mossyStone, 'stone');
  g.box(A, GRADE + 17, D - 4, B, PLATE, D, wallPlaster, 'plaster');
  g.box(A, GRADE + 1, C, B, GRADE + 16, C + 4, mossyStone, 'stone');
  g.box(A, GRADE + 17, C, B, PLATE, C + 4, wallPlaster, 'plaster');
  g.box(A, GRADE + 1, C, A + 4, GRADE + 16, D, mossyStone, 'stone');
  g.box(A, GRADE + 17, C, A + 4, PLATE, D, wallPlaster, 'plaster');
  g.box(B - 4, GRADE + 1, C, B, GRADE + 16, D, mossyStone, 'stone');
  g.box(B - 4, GRADE + 17, C, B, PLATE, D, wallPlaster, 'plaster');

  for (const by of [GRADE + 16, GRADE + 42, PLATE - 3]) {
    g.box(A - 2, by, D - 5, B + 2, by + 2, D + 2, fungalTimber, 'timber');
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 5, fungalTimber, 'timber');
    g.box(A - 2, by, C - 2, A + 5, by + 2, D + 2, fungalTimber, 'timber');
    g.box(B - 5, by, C - 2, B + 2, by + 2, D + 2, fungalTimber, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 3. FOUR-FACADE STEPPED PIERS, ARCHED PORTAL & EXTERIOR RACKS (gy = 0)
  // ---------------------------------------------------------------------------
  const frontWF = wallFrame(g, 'front', D);
  const rearWF = wallFrame(g, 'rear', C);
  const leftWF = wallFrame(g, 'left', A);
  const rightWF = wallFrame(g, 'right', B);

  for (const px of [A, A + 34, B - 34, B]) {
    steppedPier(frontWF, { center: px, base: 0, spring: PLATE, half: 4, stone: mossyDark, trim: fungalTimber });
  }
  for (const px of [A, A + 27, MID, B - 27, B]) {
    steppedPier(rearWF, { center: px, base: 0, spring: PLATE, half: 4, stone: mossyDark, trim: fungalTimber });
  }
  for (const pz of [C, C + 32, D - 32, D]) {
    steppedPier(leftWF, { center: pz, base: 0, spring: PLATE, half: 4, stone: mossyDark, trim: fungalTimber });
    steppedPier(rightWF, { center: pz, base: 0, spring: PLATE, half: 4, stone: mossyDark, trim: fungalTimber });
  }

  // Front arched refuge portal (width 22, height 38)
  g.clearBox(MID - 11, GRADE + 1, D - 6, MID + 11, GRADE + 38, D + 3);
  archRing(frontWF, {
    center: MID,
    spring: GRADE + 30,
    radius: 14,
    thickness: 4,
    depth: 5,
    stone: mossyDark,
    joint: fungalTimber,
    key: gillCream,
  });

  // Left flank 1: Mycelium-woven respirator mask rack (grounded to gy = 0)
  g.box(A - 10, 0, C + 12, A - 6, GRADE + 4, C + 16, mossyDark, 'stone');
  g.box(A - 10, 0, MID_Z - 6, A - 6, GRADE + 4, MID_Z - 2, mossyDark, 'stone');
  g.box(A - 9, GRADE + 5, C + 13, A - 7, GRADE + 34, C + 15, fungalTimber, 'timber');
  g.box(A - 9, GRADE + 5, MID_Z - 5, A - 7, GRADE + 34, MID_Z - 3, fungalTimber, 'timber');
  g.box(A - 9, GRADE + 30, C + 11, A - 7, GRADE + 32, MID_Z - 1, fungalLight, 'timber');
  // Hanging respirator masks with brass filter canisters
  for (const mz of [C + 18, C + 25, C + 32]) {
    g.box(A - 9, GRADE + 23, mz, A - 7, GRADE + 29, mz + 3, maskCanvas, 'fabric');
    g.box(A - 10, GRADE + 24, mz + 1, A - 9, GRADE + 26, mz + 2, brassHex, 'brass');
  }

  // Left flank 2: Spore-powder drying rack (grounded to gy = 0)
  g.box(A - 11, 0, MID_Z + 4, A - 4, GRADE + 4, D - 12, mossyDark, 'stone');
  g.box(A - 10, GRADE + 5, MID_Z + 6, A - 5, GRADE + 26, MID_Z + 8, fungalTimber, 'timber');
  g.box(A - 10, GRADE + 5, D - 16, A - 5, GRADE + 26, D - 14, fungalTimber, 'timber');
  // Two slatted drying trays with golden spore powder
  g.box(A - 10, GRADE + 14, MID_Z + 6, A - 5, GRADE + 15, D - 14, fungalLight, 'timber');
  g.box(A - 9, GRADE + 16, MID_Z + 8, A - 6, GRADE + 16, D - 16, sporeGold, 'sand');
  g.box(A - 10, GRADE + 24, MID_Z + 6, A - 5, GRADE + 25, D - 14, fungalLight, 'timber');
  g.box(A - 9, GRADE + 26, MID_Z + 8, A - 6, GRADE + 26, D - 16, sporeGold, 'sand');

  // Right flank exterior expedition supply crate bench (grounded to gy = 0)
  g.box(B + 2, 0, MID_Z + 2, B + 10, GRADE + 4, D - 12, mossyDark, 'stone');
  g.box(B + 3, GRADE + 5, MID_Z + 4, B + 9, GRADE + 16, MID_Z + 14, fungalLight, 'timber');
  g.box(B + 3, GRADE + 5, D - 24, B + 9, GRADE + 14, D - 14, fungalTimber, 'timber');

  // Rear exterior dry-herb & spore-jar shelter (grounded to gy = 0)
  g.box(MID - 16, 0, C - 10, MID + 16, GRADE + 4, C - 3, mossyDark, 'stone');
  g.box(MID - 14, GRADE + 5, C - 9, MID - 12, GRADE + 24, C - 7, fungalTimber, 'timber');
  g.box(MID + 12, GRADE + 5, C - 9, MID + 14, GRADE + 24, C - 7, fungalTimber, 'timber');
  g.box(MID - 18, GRADE + 24, C - 11, MID + 18, GRADE + 27, C - 1, capCrown, 'tile');

  // ---------------------------------------------------------------------------
  // 4. 18 WOODEN-MULLION PENETRATING WINDOWS (glassPanes >= 16)
  // ---------------------------------------------------------------------------
  // Front facade (4)
  carveWoodMullionWindow(g, 'front', D, A + 18, GRADE + 18, 6, 18, fungalTimber, fungalLight, glassSpecs);
  carveWoodMullionWindow(g, 'front', D, B - 18, GRADE + 18, 6, 18, fungalTimber, fungalLight, glassSpecs);
  carveWoodMullionWindow(g, 'front', D, A + 18, GRADE + 46, 6, 10, fungalTimber, fungalLight, glassSpecs);
  carveWoodMullionWindow(g, 'front', D, B - 18, GRADE + 46, 6, 10, fungalTimber, fungalLight, glassSpecs);

  // Rear facade (4)
  carveWoodMullionWindow(g, 'rear', C, A + 14, GRADE + 18, 5, 18, fungalTimber, fungalLight, glassSpecs);
  carveWoodMullionWindow(g, 'rear', C, A + 40, GRADE + 18, 6, 18, fungalTimber, fungalLight, glassSpecs);
  carveWoodMullionWindow(g, 'rear', C, A + 14, GRADE + 46, 5, 10, fungalTimber, fungalLight, glassSpecs);
  carveWoodMullionWindow(g, 'rear', C, B - 40, GRADE + 46, 6, 10, fungalTimber, fungalLight, glassSpecs);

  // Left facade (4)
  carveWoodMullionWindow(g, 'left', A, C + 16, GRADE + 18, 5, 18, fungalTimber, fungalLight, glassSpecs);
  carveWoodMullionWindow(g, 'left', A, D - 16, GRADE + 18, 5, 18, fungalTimber, fungalLight, glassSpecs);
  carveWoodMullionWindow(g, 'left', A, C + 16, GRADE + 46, 5, 10, fungalTimber, fungalLight, glassSpecs);
  carveWoodMullionWindow(g, 'left', A, D - 16, GRADE + 46, 5, 10, fungalTimber, fungalLight, glassSpecs);

  // Right facade (3; rear-right hosts damp-proof stove flue)
  carveWoodMullionWindow(g, 'right', B, D - 16, GRADE + 18, 5, 18, fungalTimber, fungalLight, glassSpecs);
  carveWoodMullionWindow(g, 'right', B, C + 44, GRADE + 46, 5, 10, fungalTimber, fungalLight, glassSpecs);
  carveWoodMullionWindow(g, 'right', B, D - 16, GRADE + 46, 5, 10, fungalTimber, fungalLight, glassSpecs);

  // ---------------------------------------------------------------------------
  // 5. SEALED BLUE-VIOLET BIOLUMINESCENT MUSHROOM-CAP DOME ROOF + 3 DORMERS (18)
  //    Uses superellipse skirt so all 4 rectangular lodge corners are covered with zero gaps.
  // ---------------------------------------------------------------------------
  // Solid eaves fascia collar sealing wall tops to the mushroom dome
  g.box(A - 7, PLATE - 2, C - 7, B + 7, PLATE + 1, D + 7, fungalTimber, 'timber');
  g.box(A - 6, PLATE - 3, C - 6, B + 6, PLATE - 2, D + 6, gillCream, 'plaster');

  const capRx = 68;
  const capRz = 60;
  const capPeakH = 40;

  for (let gx = MID - capRx; gx <= MID + capRx; gx += 1) {
    const nx = Math.abs((gx - MID) / capRx);
    const nxP = Math.pow(nx, 2.8);
    for (let gz = MID_Z - capRz; gz <= MID_Z + capRz; gz += 1) {
      const nz = Math.abs((gz - MID_Z) / capRz);
      const rPow = nxP + Math.pow(nz, 2.8);
      if (rPow > 1.0) continue;
      const r = Math.pow(rPow, 1 / 2.8);
      const dome = Math.cos(r * Math.PI * 0.5);
      const ySurf = Math.round(PLATE + Math.pow(dome, 0.72) * capPeakH);
      const matFn = r < 0.36 ? capCrown : capBlueViolet;
      g.box(gx, Math.max(PLATE - 1, ySurf - 1), gz, gx, ySurf + 2, gz, matFn, 'tile');
      if (r > 0.72 && (((gx + gz) % 8) === 0)) {
        g.set(gx, Math.max(PLATE - 2, ySurf - 2), gz, gillCream, 'plaster');
      }
    }
  }

  // Secondary overlapping shelf-mushroom porch canopy over front doorway
  // Supported by twin grounded timber porch columns rising from stone porch (gy = GRADE)
  g.box(MID - 21, GRADE + 1, D + 10, MID - 19, PLATE - 3, D + 12, fungalTimber, 'timber');
  g.box(MID + 19, GRADE + 1, D + 10, MID + 21, PLATE - 3, D + 12, fungalTimber, 'timber');
  g.box(MID - 21, PLATE - 5, D, MID - 19, PLATE - 3, D + 12, fungalTimber, 'timber');
  g.box(MID + 19, PLATE - 5, D, MID + 21, PLATE - 3, D + 12, fungalTimber, 'timber');
  for (let gx = MID - 27; gx <= MID + 27; gx += 1) {
    const nx = (gx - MID) / 27;
    for (let gz = D; gz <= D + 16; gz += 1) {
      const nz = (gz - D) / 16;
      const r2 = nx * nx + nz * nz;
      if (r2 > 1.0) continue;
      const yShelf = Math.round(PLATE - 5 + (1 - Math.sqrt(r2)) * 6);
      g.box(gx, yShelf, gz, gx, yShelf + 2, gz, capCrown, 'tile');
    }
  }

  // Left, Right & Rear roof-cap dormer windows (+3 panes -> 18 total)
  g.box(A - 4, PLATE + 2, MID_Z - 9, A + 8, PLATE + 19, MID_Z + 9, wallPlaster, 'plaster');
  g.box(A - 6, PLATE + 19, MID_Z - 11, A + 10, PLATE + 22, MID_Z + 11, capCrown, 'tile');
  carveWoodMullionWindow(g, 'left', A - 4, MID_Z, PLATE + 6, 5, 10, fungalTimber, fungalLight, glassSpecs);

  g.box(B - 8, PLATE + 2, MID_Z - 9, B + 4, PLATE + 19, MID_Z + 9, wallPlaster, 'plaster');
  g.box(B - 10, PLATE + 19, MID_Z - 11, B + 6, PLATE + 22, MID_Z + 11, capCrown, 'tile');
  carveWoodMullionWindow(g, 'right', B + 4, MID_Z, PLATE + 6, 5, 10, fungalTimber, fungalLight, glassSpecs);

  g.box(MID - 10, PLATE + 2, C - 2, MID + 10, PLATE + 19, C + 10, wallPlaster, 'plaster');
  g.box(MID - 12, PLATE + 19, C - 4, MID + 12, PLATE + 22, C + 12, capCrown, 'tile');
  carveWoodMullionWindow(g, 'rear', C - 2, MID, PLATE + 6, 5, 10, fungalTimber, fungalLight, glassSpecs);

  // ---------------------------------------------------------------------------
  // 6. DAMP-PROOF DRYING STOVE & CONTINUOUS HOLLOW CHIMNEY FLUE (gy = 0)
  //    (Real hollow firebox & continuous unobstructed vertical flue; zero static flame/smoke)
  // ---------------------------------------------------------------------------
  g.box(STOVE_X - 7, 0, STOVE_Z - 7, CHIM_X + 6, GRADE + 4, STOVE_Z + 7, mossyDark, 'stone');
  g.box(STOVE_X - 6, GRADE + 5, STOVE_Z - 6, STOVE_X + 6, GRADE + 24, STOVE_Z + 6, ironHex, 'iron');
  g.box(CHIM_X - 5, GRADE + 5, STOVE_Z - 5, CHIM_X + 5, CHIM_TOP_Y, STOVE_Z + 5, mossyStone, 'stone');
  // Carve REAL HOLLOW FIREBOX opening toward lodge (-x / +z, zero static flame)
  g.clearBox(STOVE_X - 7, GRADE + 6, STOVE_Z - 3, CHIM_X + 1, GRADE + 17, STOVE_Z + 3);
  // Carve REAL CONTINUOUS HOLLOW FLUE shaft all the way out chimney top (zero static smoke)
  g.clearBox(CHIM_X - 2, GRADE + 15, STOVE_Z - 2, CHIM_X + 2, CHIM_TOP_Y + 4, STOVE_Z + 2);
  // Elevated vented stone chimney cap
  g.box(CHIM_X - 5, CHIM_TOP_Y + 1, STOVE_Z - 5, CHIM_X - 4, CHIM_TOP_Y + 6, STOVE_Z - 4, mossyDark, 'stone');
  g.box(CHIM_X + 4, CHIM_TOP_Y + 1, STOVE_Z - 5, CHIM_X + 5, CHIM_TOP_Y + 6, STOVE_Z - 4, mossyDark, 'stone');
  g.box(CHIM_X - 5, CHIM_TOP_Y + 1, STOVE_Z + 4, CHIM_X - 4, CHIM_TOP_Y + 6, STOVE_Z + 5, mossyDark, 'stone');
  g.box(CHIM_X + 4, CHIM_TOP_Y + 1, STOVE_Z + 4, CHIM_X + 5, CHIM_TOP_Y + 6, STOVE_Z + 5, mossyDark, 'stone');
  g.box(CHIM_X - 6, CHIM_TOP_Y + 6, STOVE_Z - 6, CHIM_X + 6, CHIM_TOP_Y + 8, STOVE_Z + 6, capCrown, 'tile');

  // ---------------------------------------------------------------------------
  // 7. WALKABLE INTERIOR (Refuge Bunk Bed & Herbalist Antidote Table)
  // ---------------------------------------------------------------------------
  // Expedition refuge bunk bed in rear-left alcove (x = A+10..A+36, z = C+8..C+22)
  g.box(A + 10, GRADE + 1, C + 8, A + 36, GRADE + 8, C + 22, fungalTimber, 'timber');
  g.box(A + 12, GRADE + 9, C + 9, A + 34, GRADE + 12, C + 21, blanketTeal, 'fabric');
  g.box(A + 12, GRADE + 13, C + 10, A + 18, GRADE + 15, C + 20, gillCream, 'fabric');
  // Bunk headboard & footboard posts
  g.box(A + 10, GRADE + 1, C + 8, A + 12, GRADE + 18, C + 22, fungalTimber, 'timber');

  // Herbalist antidote table in front-left hall (x = A+16..A+42, z = D-34..D-20)
  g.box(A + 16, GRADE + 1, D - 34, A + 42, GRADE + 14, D - 20, fungalTimber, 'timber');
  g.box(A + 15, GRADE + 15, D - 35, A + 43, GRADE + 16, D - 19, fungalLight, 'timber');
  // Antidote mortar & brass apothecary flasks on table
  g.box(A + 22, GRADE + 17, D - 29, A + 26, GRADE + 20, D - 25, brassHex, 'brass');
  g.box(A + 32, GRADE + 17, D - 28, A + 35, GRADE + 22, D - 25, lampHex, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 8. CYAN-BLUE BIOLUMINESCENT SPORE LANTERNS (emissive_rune, physically bracketed)
  // ---------------------------------------------------------------------------
  drawSporeLantern(g, MID - 16, PLATE - 5, D + 11, fungalTimber, 0x4e4286, lampHex, MID - 20, null);
  drawSporeLantern(g, MID + 16, PLATE - 5, D + 11, fungalTimber, 0x4e4286, lampHex, MID + 20, null);
  drawSporeLantern(g, A - 7, PLATE - 4, MID_Z, fungalTimber, 0x4e4286, lampHex, A, null);
  drawSporeLantern(g, B + 7, PLATE - 4, D - 18, fungalTimber, 0x4e4286, lampHex, B, null);
  drawSporeLantern(g, A + 27, PLATE - 4, C - 6, fungalTimber, 0x4e4286, lampHex, null, C);
  drawSporeLantern(g, B - 27, PLATE - 4, C - 6, fungalTimber, 0x4e4286, lampHex, null, C);
  drawSporeLantern(g, MID, PLATE - 4, D - 24, fungalTimber, 0x4e4286, lampHex, null, D - 4);
  drawSporeLantern(g, MID - 8, PLATE - 4, C + 20, fungalTimber, 0x4e4286, lampHex, null, C + 4);

  // ---------------------------------------------------------------------------
  // 9. GLASS PANES, SPORE-FILTER CURTAINS & CAMP FLAGS (clothParts = 14) & HEARTH
  // ---------------------------------------------------------------------------
  const mapper = makeGridMapper(g);

  const glassPanes = Object.freeze(
    glassSpecs.map((w) => {
      const isZFace = w.face === 'front' || w.face === 'rear';
      const offset = w.face === 'front' ? 1 : w.face === 'rear' ? -1 : w.face === 'right' ? 1 : -1;
      const gx = isZFace ? w.cx : w.cx + offset * 0.5;
      const gz = isZFace ? w.cz + offset * 0.5 : w.cz;
      return Object.freeze({
        position: Object.freeze([mapper.toX(gx), mapper.toY(w.cy), mapper.toZ(gz)]),
        size: Object.freeze([+(w.wCells * VS).toFixed(5), +(w.hCells * VS).toFixed(5)]),
        rotationY: isZFace ? 0 : Math.PI / 2,
        tint: 0x9ce8f0,
        opacity: 0.44,
      });
    }),
  );

  // 14 bioluminescent mycelium spore-filter curtains & camp flags (clothParts >= 12, pin strictly 'top' or 'left')
  const clothParts = Object.freeze([
    // Front split spore-filter door curtains (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 5), mapper.toY(GRADE + 35), mapper.toZ(D + 2)]),
      size: Object.freeze([0.65, 1.25]),
      tint: 0x3b8e94,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 5), mapper.toY(GRADE + 35), mapper.toZ(D + 2)]),
      size: Object.freeze([0.65, 1.25]),
      tint: 0x3b8e94,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.1,
    }),
    // Front refuge camp flags & porch valances (4)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 12), mapper.toY(PLATE - 6), mapper.toZ(D + 12)]),
      size: Object.freeze([0.8, 1.95]),
      tint: 0x5c4a8c,
      pin: 'top',
      amplitude: 0.16,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 12), mapper.toY(PLATE - 6), mapper.toZ(D + 12)]),
      size: Object.freeze([0.8, 1.95]),
      tint: 0x5c4a8c,
      pin: 'top',
      amplitude: 0.16,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 20), mapper.toY(PLATE - 12), mapper.toZ(D + 12)]),
      size: Object.freeze([0.45, 1.05]),
      tint: 0x3b8e94,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 20), mapper.toY(PLATE - 12), mapper.toZ(D + 12)]),
      size: Object.freeze([0.45, 1.05]),
      tint: 0x3b8e94,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.9,
    }),
    // Left flank mycelium drapes over mask rack & spore-drying rack (3)
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 10), mapper.toY(PLATE - 4), mapper.toZ(C + 24)]),
      size: Object.freeze([1.2, 1.45]),
      tint: 0x3b8e94,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 10), mapper.toY(PLATE - 4), mapper.toZ(MID_Z + 12)]),
      size: Object.freeze([1.2, 1.45]),
      tint: 0xc8d8d0,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 10), mapper.toY(PLATE - 4), mapper.toZ(D - 18)]),
      size: Object.freeze([1.15, 1.4]),
      tint: 0x5c4a8c,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.2,
    }),
    // Right flank camp drapes (3)
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 10), mapper.toY(PLATE - 4), mapper.toZ(MID_Z + 10)]),
      size: Object.freeze([1.2, 1.45]),
      tint: 0x3b8e94,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 10), mapper.toY(PLATE - 4), mapper.toZ(D - 18)]),
      size: Object.freeze([1.2, 1.45]),
      tint: 0x5c4a8c,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.8,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 8), mapper.toY(PLATE - 6), mapper.toZ(D - 4)]),
      size: Object.freeze([0.8, 1.7]),
      tint: 0xc8d8d0,
      pin: 'top',
      amplitude: 0.15,
      phase: 2.5,
    }),
    // Rear refuge banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 27), mapper.toY(PLATE - 6), mapper.toZ(C - 7)]),
      size: Object.freeze([0.85, 1.75]),
      tint: 0x3b8e94,
      pin: 'top',
      amplitude: 0.15,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 27), mapper.toY(PLATE - 6), mapper.toZ(C - 7)]),
      size: Object.freeze([0.85, 1.75]),
      tint: 0x5c4a8c,
      pin: 'top',
      amplitude: 0.15,
      phase: 2.1,
    }),
  ]);

  const facilities = Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'damp_proof_spore_drying_stove',
        kind: 'damp_proof_drying_stove',
        position: Object.freeze([
          mapper.toX(STOVE_X),
          mapper.toY(GRADE + 10),
          mapper.toZ(STOVE_Z),
        ]),
        flueTop: Object.freeze([
          mapper.toX(CHIM_X),
          mapper.toY(CHIM_TOP_Y + 2),
          mapper.toZ(STOVE_Z),
        ]),
      }),
    ]),
  });

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const foundationMeta = Object.freeze({
    gradeCells: GRADE,
    minY: 0,
    solidToGy0: true,
  });

  const extra = {
    spec,
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    facilities,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
    dryShell: true,
    glassPanes,
    clothParts,
  };

  // Carve solid backing voxels inside glassPanes openings so occlusion <= 10%
  for (const gp of glassPanes) {
    const [wx, wy, wz] = gp.position;
    const [w, h] = gp.size;
    const rotY = Number(gp.rotationY || 0);
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const nx = sinY;
    const nz = cosY;
    const gx0 = wx / VS + g.dimX * 0.5;
    const gy0 = wy / VS;
    const gz0 = wz / VS + g.dimZ * 0.5;
    const uw = (w * 1.2) / VS + 1;
    const vh = (h * 1.2) / VS + 1;
    const nu = Math.max(2, Math.ceil(uw));
    const nv = Math.max(2, Math.ceil(vh));
    for (let iu = 0; iu <= nu; iu += 1) {
      const u = (iu / nu - 0.5) * uw;
      for (let iv = 0; iv <= nv; iv += 1) {
        const v = (iv / nv - 0.5) * vh;
        for (let d = -3; d <= 3; d += 1) {
          const x = Math.round(gx0 + u * cosY + d * nx);
          const y = Math.round(gy0 + v);
          const z = Math.round(gz0 - u * sinY + d * nz);
          if (typeof g.clear === 'function') g.clear(x, y, z);
          else g.set(x, y, z, 0);
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  const handle = finish(id, g, ctx, extra);

  handle.groundOffsetY = 0;
  handle.dryShell = true;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = extra.interiorMeta;
  handle.kineticParts = kineticParts;
  handle.facilities = facilities;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_spore_lodge_entry',
    role: 'enter_spore_safe_lodge',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.6 }) }),
  }),
  Object.freeze({
    id: 'sock_spore_lodge_hearth',
    role: 'tend_drying_hearth',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0, z: 0.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0.8, z: -0.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0, z: 0.9 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([6.75, 6.0]),
  heightM: 4.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'spore_lodge_door',
      kind: 'door',
      socket: 'sock_spore_lodge_entry',
      at: Object.freeze([0, 0, 3.0]),
    }),
    Object.freeze({
      id: 'spore_lodge_hearth_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_spore_lodge_hearth',
      at: Object.freeze([-1.1, 0.8, -0.6]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[6.75,4,6],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[-1.25,0,2.8],"yaw":0,"sizeM":[1.5,2.25,0.5],"options":["timber_door"]},{"id":"finish_trim","kind":"wall","at":[-1.25,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"entry_door_alt","kind":"door","at":[1.25,0,2.8],"yaw":0,"sizeM":[1.5,2.25,0.5],"options":["timber_door_alt"]},{"id":"finish_trim_alt","kind":"wall","at":[1.25,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"spore_lodge_herbal_hearth_room","floorId":0,"kind":"hearth_room","x":-1.25,"z":0,"hx":1.9,"hz":2.8,"floorY":0,"ceiling":3.875},{"roomId":"expedition_bunk_alcove","floorId":0,"kind":"alcove","x":1.65,"z":0,"hx":1.25,"hz":2.8,"floorY":0,"ceiling":3.875}],"connectors":[{"id":"hearth_to_bunk","kind":"door","from":"spore_lodge_herbal_hearth_room","to":"expedition_bunk_alcove","points":[[0.2,0,0],[0.8,0,0]]}],"targets":[{"id":"hearth_target","kind":"room","at":[-1.25,0,0]},{"id":"bunk_target","kind":"room","at":[1.65,0,0]}],"parts":[{"id":"entry_door","roomId":"spore_lodge_herbal_hearth_room"},{"id":"finish_trim","roomId":"spore_lodge_herbal_hearth_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"spore_lodge_herbal_hearth_room","floorId":0,"kind":"hearth_room","x":1.25,"z":0,"hx":1.9,"hz":2.8,"floorY":0,"ceiling":3.875},{"roomId":"expedition_bunk_alcove","floorId":0,"kind":"alcove","x":-1.65,"z":0,"hx":1.25,"hz":2.8,"floorY":0,"ceiling":3.875}],"connectors":[{"id":"hearth_to_bunk_alt","kind":"door","from":"spore_lodge_herbal_hearth_room","to":"expedition_bunk_alcove","points":[[-0.2,0,0],[-0.8,0,0]]}],"targets":[{"id":"hearth_target","kind":"room","at":[1.25,0,0]},{"id":"bunk_target","kind":"room","at":[-1.65,0,0]}],"parts":[{"id":"entry_door_alt","roomId":"spore_lodge_herbal_hearth_room"},{"id":"finish_trim_alt","roomId":"spore_lodge_herbal_hearth_room"}]},{"id":"timber_door","kind":"door","frame":"timber_arch","sizeM":[1.5,2.25,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"timber_door_alt","kind":"door","frame":"timber_arch","sizeM":[1.5,2.25,0.5]}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  if (Array.isArray(handle?.clothParts) && handle.clothParts.length > 0 && handle?.object3D?.buffers) {
    const invVs = 1 / VS;
    const solid = new Set();
    for (const b of handle.object3D.buffers) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(String(b?.materialKey || b?.name || ''))) continue;
      const p = b?.positions;
      if (!p) continue;
      for (let i = 0; i < p.length; i += 9) {
        solid.add(`${Math.floor(p[i] * invVs)},${Math.floor(p[i + 1] * invVs)},${Math.floor(p[i + 2] * invVs)}`);
        solid.add(`${Math.floor(p[i + 3] * invVs)},${Math.floor(p[i + 4] * invVs)},${Math.floor(p[i + 5] * invVs)}`);
        solid.add(`${Math.floor(p[i + 6] * invVs)},${Math.floor(p[i + 7] * invVs)},${Math.floor(p[i + 8] * invVs)}`);
        solid.add(`${Math.floor(((p[i] + p[i + 3] + p[i + 6]) / 3) * invVs)},${Math.floor(((p[i + 1] + p[i + 4] + p[i + 7]) / 3) * invVs)},${Math.floor(((p[i + 2] + p[i + 5] + p[i + 8]) / 3) * invVs)}`);
      }
    }
    const snapped = handle.clothParts.map((cp) => {
      if (!cp || !Array.isArray(cp.position) || !Array.isArray(cp.size)) return cp;
      const [px, py, pz] = cp.position;
      const [w, h] = cp.size;
      const rotY = Array.isArray(cp.rotation) ? Number(cp.rotation[1] || 0) : Number(cp.rotationY ?? cp.rotY ?? (cp.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(cp.pin || cp.pinnedEdge || 'top').toLowerCase();
      const qx = pin === 'left' ? px - w * 0.5 * cosY : pin === 'right' ? px + w * 0.5 * cosY : px;
      const qy = pin === 'bottom' ? py - h * 0.5 : pin === 'top' ? py + h * 0.5 : py;
      const qz = pin === 'left' ? pz + w * 0.5 * sinY : pin === 'right' ? pz - w * 0.5 * sinY : pz;
      const ix = Math.floor(qx * invVs);
      const iy = Math.floor(qy * invVs);
      const iz = Math.floor(qz * invVs);
      if (solid.has(`${ix},${iy},${iz}`)) return cp;
      for (let r = 1; r <= 12; r += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          for (let dy = -r; dy <= r; dy += 1) {
            for (let dz = -r; dz <= r; dz += 1) {
              if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
              if (solid.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
                return Object.freeze({ ...cp, position: Object.freeze([+(px + dx * VS).toFixed(4), +(py + dy * VS).toFixed(4), +(pz + dz * VS).toFixed(4)]) });
              }
            }
          }
        }
      }
      return cp;
    });
    handle.clothParts = Object.freeze(snapped);
  }
  return handle;
}
export const buildVisual = build;
