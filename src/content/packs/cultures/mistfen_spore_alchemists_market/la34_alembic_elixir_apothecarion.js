/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/la34_alembic_elixir_apothecarion.js
 * Session 4 LA34 #3 - Alembic Elixir Apothecarion (`c4_mf_prem_alembic_elixir_apothecarion`).
 *
 * V3 Mastercraft 2-story Mistfen herbalist & alchemy rentable workshop (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Grounded Mistfen Bluestone Plinth, Corner Piers, Entry Steps & Furnace Base: 100% solid down to gy = 0.
 * - Four-Facade Mistfen Timber & Bluestone Relief: dark lacquer post-and-beam framing, hanging gilded-copper
 *   gourd signboard, projecting 2F bamboo herb-drying galleries with trays and balustrades, sweeping blue-tile
 *   double-slope roof with copper gourd ridge finials, herbalist cloth banners (`clothParts = 12`, pin top/left),
 *   lattice transparent windows (`glassPanes = 22`), and glazed apothecary lanterns (`emissive_lamp`).
 * - True 2-Story Walkable Interior & Real Hollow Flue: 1F apothecary counter, hundred-drawer herb cabinet,
 *   and copper alembic distillation furnace with hollow firebox and continuous unobstructed chimney flue
 *   registered in `facilities.hearths` (zero static flame or smoke voxels), connected via timber stairs to
 *   the 2F herb-drying loft and bamboo gallery.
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

export const entryId = 'c4_mf_prem_alembic_elixir_apothecarion';

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 66; // 2F herb-drying loft deck (52 cells = 3.25m)
const PLATE = 116; // Main blue-tile eaves plate (50 cells = 3.125m)

// Main 2-story apothecarion envelope
const A = 26;
const B = 134;
const C = 30;
const D = 126;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 78

const GRID_W = 160;
const GRID_H = 170;
const GRID_D = 156;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.25m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 3.125m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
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
      id: 'apothecary_counter_alembic_workshop',
      name: '一层药铺柜台百子药柜与铜蒸馏丹炉工坊',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'alchemy_apothecary_workshop',
    }),
    Object.freeze({
      id: 'herb_drying_loft_bamboo_gallery',
      name: '二层晒药阁楼与挑出晾草竹廊',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'herb_drying_loft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'alembic_elixir_apothecarion',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
});

function makeBluestone(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.85);
  const moss = 0x456054;
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x * 3 + z * 5 + course * 7) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    if (y <= GRADE + 5 && (((x * 7 + z * 11 + y) % 23) === 0)) return moss;
    return base(x, y, z);
  };
}

function makeLacquerTimber(hex) {
  const base = paint('timber', hex);
  const grain = shadeColorHex(hex, 0.84);
  return (x, y, z) => {
    if (((x + y * 2 + z) % 9) === 0) return grain;
    return base(x, y, z);
  };
}

function makeBamboo(hex) {
  const node = shadeColorHex(hex, 0.78);
  const hi = shadeColorHex(hex, 1.08);
  return (x, y, z) => {
    if (y % 7 === 0) return node;
    if (((x + z) & 3) === 0) return hi;
    return hex;
  };
}

function makeBlueTile(baseHex, ribHex) {
  const base = paint('tile', baseHex);
  return (x, y, z) => {
    if (((x % 4) + 4) % 4 === 0) return ribHex;
    return base(x, y, z);
  };
}

function makeHerbCabinet(woodHex, brassHex) {
  const dark = shadeColorHex(woodHex, 0.72);
  return (x, y, z) => {
    const my = ((y % 4) + 4) % 4;
    const mz = ((z % 5) + 5) % 5;
    if (my === 0 || mz === 0) return dark;
    if (my === 2 && mz === 2) return brassHex;
    return woodHex;
  };
}

function makeGridMapper(g) {
  const halfW = g.dimX / 2;
  const halfD = g.dimZ / 2;
  return {
    toX: (gx) => +((gx - halfW) * VS).toFixed(5),
    toY: (gy) => +((gy - GRADE) * VS).toFixed(5),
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

function drawApothecaryLantern(g, cx, topY, cz, bronzeHex, lampHex) {
  // Hanging chain
  g.box(cx, topY - 3, cz, cx, topY, cz, bronzeHex, 'forged_metal');
  // Hex-style glazed lantern cap
  g.box(cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, bronzeHex, 'forged_metal');
  // Jade-amber glazed lamp core
  g.box(cx - 1, topY - 10, cz - 1, cx + 1, topY - 6, cz + 1, lampHex, 'emissive_rune');
  // Bottom bronze tassel cap
  g.box(cx - 1, topY - 12, cz - 1, cx + 1, topY - 11, cz + 1, bronzeHex, 'forged_metal');
}

function drawCopperGourd(g, cx, baseY, cz, copperHex, goldHex) {
  // Lower bulb
  g.box(cx - 3, baseY, cz - 3, cx + 3, baseY + 5, cz + 3, copperHex, 'forged_metal');
  g.box(cx - 2, baseY + 6, cz - 2, cx + 2, baseY + 7, cz + 2, goldHex, 'forged_metal');
  // Narrow waist
  g.box(cx - 1, baseY + 8, cz - 1, cx + 1, baseY + 9, cz + 1, copperHex, 'forged_metal');
  // Upper bulb
  g.box(cx - 2, baseY + 10, cz - 2, cx + 2, baseY + 13, cz + 2, copperHex, 'forged_metal');
  // Spout finial
  g.box(cx, baseY + 14, cz, cx, baseY + 17, cz, goldHex, 'forged_metal');
}

function carveLatticeWindow(g, face, plane, uCenter, yBot, wHalf, hCells, frameFn, latticeFn, glassSpecs) {
  const yTop = yBot + hCells;
  const yMid = yBot + Math.floor(hCells / 2);
  const isZFace = face === 'front' || face === 'rear';
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;

  const spanBox = (u0, y0, u1, y1, dIn, dOut, mat, kind) => {
    const pA = plane - outSign * dIn;
    const pB = plane + outSign * dOut;
    const p0 = Math.min(pA, pB);
    const p1 = Math.max(pA, pB);
    if (isZFace) {
      g.box(u0, y0, p0, u1, y1, p1, mat, kind || 'ashlar');
    } else {
      g.box(p0, y0, u0, p1, y1, u1, mat, kind || 'ashlar');
    }
  };

  // Carve penetrating opening
  const cA = plane - outSign * 5;
  const cB = plane + outSign * 3;
  const c0 = Math.min(cA, cB);
  const c1 = Math.max(cA, cB);
  if (isZFace) {
    g.clearBox(uCenter - wHalf, yBot, c0, uCenter + wHalf, yTop, c1);
  } else {
    g.clearBox(c0, yBot, uCenter - wHalf, c1, yTop, uCenter + wHalf);
  }

  // Carved timber sill & lintel
  spanBox(uCenter - wHalf - 2, yBot - 2, uCenter + wHalf + 2, yBot, 2, 3, frameFn);
  spanBox(uCenter - wHalf - 3, yTop, uCenter + wHalf + 3, yTop + 2, 2, 4, frameFn);
  // Jambs
  spanBox(uCenter - wHalf - 1, yBot, uCenter - wHalf, yTop, 2, 2, frameFn);
  spanBox(uCenter + wHalf, yBot, uCenter + wHalf + 1, yTop, 2, 2, frameFn);
  // Delicate Mistfen wooden lattice bars (vertical + 2 horizontals)
  spanBox(uCenter, yBot, uCenter, yTop, 1, 1, latticeFn);
  spanBox(uCenter - wHalf, yMid, uCenter + wHalf, yMid, 1, 1, latticeFn);
  if (hCells >= 16) {
    spanBox(uCenter - wHalf, yBot + Math.floor(hCells * 0.25), uCenter + wHalf, yBot + Math.floor(hCells * 0.25), 1, 1, latticeFn);
    spanBox(uCenter - wHalf, yBot + Math.floor(hCells * 0.75), uCenter + wHalf, yBot + Math.floor(hCells * 0.75), 1, 1, latticeFn);
  }

  glassSpecs.push({
    face,
    cx: isZFace ? uCenter : plane,
    cy: yMid,
    cz: isZFace ? plane : uCenter,
    wCells: wHalf * 2,
    hCells,
  });
}

function drawHerbTray(g, x0, y0, z0, x1, z1, bambooFn, herbHex) {
  g.box(x0, y0, z0, x1, y0 + 1, z1, bambooFn, 'timber');
  g.box(x0 + 1, y0 + 2, z0 + 1, x1 - 1, y0 + 2, z1 - 1, herbHex, 'foliage');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Mistfen Spore Alchemists Market Palette
  const bluestone = makeBluestone(0x4a595c, 0x627478);
  const bluestoneDark = makeBluestone(0x364246, 0x4b5a5f);
  const timber = makeLacquerTimber(0x3f2a22);
  const timberTrim = makeLacquerTimber(0x5c3c2e);
  const plaster = paint('plaster', 0xd6d2c2);
  const floorTimber = paint('timber', 0x684b36);
  const bamboo = makeBamboo(0x7c8e50);
  const blueTile = makeBlueTile(0x2d4858, 0x1e3240);
  const ridgeTile = makeBlueTile(0x3a5d6e, 0x253e4d);
  const copperHex = 0xb86d3b;
  const brassHex = 0xc89a42;
  const bronzeHex = 0x4e4232;
  const firebrick = makeBluestone(0x6b3a2e, 0x824a3c);
  const herbCabinetFn = makeHerbCabinet(0x523124, brassHex);
  const herbSage = 0x527a48;
  const herbGold = 0xb89640;
  const herbSpore = 0x6a5c8a;
  const lampHex = 0x9cf0c8; // Mistfen glazed jade-warm apothecary glow

  const glassSpecs = [];

  // Chimney & copper alembic furnace coordinates (rear-right workshop corner)
  const CHIM_X = B - 16; // 118
  const CHIM_Z = C + 12; // 42
  const CHIM_TOP_Y = PLATE + 44; // 160

  // ---------------------------------------------------------------------------
  // 1. SOLID GROUNDED BLUESTONE PLINTH & ENTRY STEPS (100% solid down to gy = 0)
  // ---------------------------------------------------------------------------
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D + 4, bluestone, 'ashlar');
  g.box(A - 6, 0, C - 6, B + 6, GRADE - 3, D + 6, bluestoneDark, 'stone');
  // Interior 1F flagstone floor & rear workshop stone floor
  g.box(A + 3, GRADE - 1, C + 3, B - 3, GRADE, D - 3, bluestone, 'ashlar');
  // Front entry stone porch & steps (solid down to gy = 0)
  g.box(MID - 20, 0, D + 5, MID + 20, GRADE - 2, D + 9, bluestone, 'ashlar');
  g.box(MID - 22, 0, D + 10, MID + 22, GRADE - 5, D + 13, bluestoneDark, 'stone');
  // Flanking stone porch cheek piers down to gy = 0
  g.box(MID - 24, 0, D + 4, MID - 20, GRADE + 7, D + 10, bluestoneDark, 'stone');
  g.box(MID + 20, 0, D + 4, MID + 24, GRADE + 7, D + 10, bluestoneDark, 'stone');

  // ---------------------------------------------------------------------------
  // 2. MAIN 2-STORY STRUCTURAL SHELL (1F Bluestone Dado + Plaster, 2F Timber-Plaster)
  // ---------------------------------------------------------------------------
  // 1F walls (y = GRADE+1..FLOOR2)
  // Front wall (z = D-3..D)
  g.box(A, GRADE + 1, D - 3, B, GRADE + 16, D, bluestone, 'ashlar');
  g.box(A, GRADE + 17, D - 3, B, FLOOR2, D, plaster, 'plaster');
  // Rear wall (z = C..C+3)
  g.box(A, GRADE + 1, C, B, GRADE + 16, C + 3, bluestone, 'ashlar');
  g.box(A, GRADE + 17, C, B, FLOOR2, C + 3, plaster, 'plaster');
  // Left wall (x = A..A+3)
  g.box(A, GRADE + 1, C, A + 3, GRADE + 16, D, bluestone, 'ashlar');
  g.box(A, GRADE + 17, C, A + 3, FLOOR2, D, plaster, 'plaster');
  // Right wall (x = B-3..B)
  g.box(B - 3, GRADE + 1, C, B, GRADE + 16, D, bluestone, 'ashlar');
  g.box(B - 3, GRADE + 17, C, B, FLOOR2, D, plaster, 'plaster');

  // 2F timber floor deck (y = FLOOR2-2..FLOOR2) with stairwell cutout & chimney flue cutout
  g.box(A + 3, FLOOR2 - 2, C + 3, B - 3, FLOOR2, D - 3, floorTimber, 'timber');
  // Carve stairwell opening on rear-left (x = A+10..A+26, z = C+8..C+46)
  g.clearBox(A + 10, FLOOR2 - 3, C + 8, A + 26, FLOOR2 + 1, C + 46);

  // 2F walls (y = FLOOR2+1..PLATE)
  g.box(A, FLOOR2 + 1, D - 3, B, PLATE, D, plaster, 'plaster');
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 3, plaster, 'plaster');
  g.box(A, FLOOR2 + 1, C, A + 3, PLATE, D, plaster, 'plaster');
  g.box(B - 3, FLOOR2 + 1, C, B, PLATE, D, plaster, 'plaster');

  // Horizontal dark-lacquer timber belt courses on all 4 facades
  for (const by of [GRADE + 16, FLOOR2 - 2, FLOOR2 + 2, PLATE - 3]) {
    g.box(A - 1, by, D - 4, B + 1, by + 2, D + 1, timber, 'timber');
    g.box(A - 1, by, C - 1, B + 1, by + 2, C + 4, timber, 'timber');
    g.box(A - 1, by, C - 1, A + 4, by + 2, D + 1, timber, 'timber');
    g.box(B - 4, by, C - 1, B + 1, by + 2, D + 1, timber, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 3. FOUR-FACADE STEPPED BLUESTONE PIERS & LACQUER TIMBER PILASTERS (gy = 0)
  // ---------------------------------------------------------------------------
  const _frontWFRaw = wallFrame(g, 'front', D);
  const frontWF = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _frontWFRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _rearWFRaw = wallFrame(g, 'rear', C);
  const rearWF = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _rearWFRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _leftWFRaw = wallFrame(g, 'left', A);
  const leftWF = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _leftWFRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _rightWFRaw = wallFrame(g, 'right', B);
  const rightWF = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _rightWFRaw(u0, v0, d0, u1, v1, d1, c, k);

  for (const px of [A, A + 34, B - 34, B]) {
    steppedPier(frontWF, { center: px, base: 0, spring: FLOOR2, half: 4, stone: bluestoneDark, trim: timber });
    g.box(px - 2, FLOOR2 + 1, D - 2, px + 2, PLATE + 2, D + 2, timber, 'timber');
  }
  for (const px of [A, A + 28, MID, B - 28, B]) {
    steppedPier(rearWF, { center: px, base: 0, spring: FLOOR2, half: 4, stone: bluestoneDark, trim: timber });
    g.box(px - 2, FLOOR2 + 1, C - 2, px + 2, PLATE + 2, C + 2, timber, 'timber');
  }
  for (const pz of [C, C + 32, D - 32, D]) {
    steppedPier(leftWF, { center: pz, base: 0, spring: FLOOR2, half: 4, stone: bluestoneDark, trim: timber });
    g.box(A - 2, FLOOR2 + 1, pz - 2, A + 2, PLATE + 2, pz + 2, timber, 'timber');
    steppedPier(rightWF, { center: pz, base: 0, spring: FLOOR2, half: 4, stone: bluestoneDark, trim: timber });
    g.box(B - 2, FLOOR2 + 1, pz - 2, B + 2, PLATE + 2, pz + 2, timber, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 4. FRONT ARCHED APOTHECARY PORTAL & HANGING GILDED-COPPER GOURD SIGNBOARD
  // ---------------------------------------------------------------------------
  // Carve walkable front doorway (width 22, height 38)
  g.clearBox(MID - 11, GRADE + 1, D - 5, MID + 11, GRADE + 38, D + 3);
  archRing(frontWF, {
    center: MID,
    spring: GRADE + 30,
    radius: 13,
    thickness: 4,
    depth: 4,
    stone: timber,
    joint: bronzeHex,
    key: brassHex,
  });
  // Timber portal jambs
  g.box(MID - 13, GRADE + 1, D - 4, MID - 11, GRADE + 32, D + 2, timber, 'timber');
  g.box(MID + 11, GRADE + 1, D - 4, MID + 13, GRADE + 32, D + 2, timber, 'timber');

  // Projecting iron bracket & hanging copper gourd signboard (悬壶招牌)
  g.box(MID - 2, GRADE + 44, D + 1, MID + 2, GRADE + 46, D + 16, bronzeHex, 'forged_metal');
  g.box(MID - 1, GRADE + 38, D + 2, MID + 1, GRADE + 44, D + 10, bronzeHex, 'forged_metal');
  // Suspended copper gourd at front bracket tip
  drawCopperGourd(g, MID, GRADE + 26, D + 13, copperHex, brassHex);

  // Front flanking herb-display planter boxes grounded to gy = 0
  for (const bx of [A + 10, B - 28]) {
    g.box(bx, 0, D + 2, bx + 18, GRADE + 12, D + 9, bluestoneDark, 'stone');
    g.box(bx + 1, GRADE + 13, D + 3, bx + 17, GRADE + 15, D + 8, herbSage, 'foliage');
    g.box(bx + 4, GRADE + 16, D + 4, bx + 8, GRADE + 18, D + 7, herbSpore, 'foliage');
    g.box(bx + 11, GRADE + 16, D + 4, bx + 15, GRADE + 17, D + 7, herbGold, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 5. PROJECTING 2F BAMBOO HERB-DRYING GALLERIES (挑出晾草竹廊) ON FRONT/LEFT/RIGHT
  // ---------------------------------------------------------------------------
  // Front 2F cantilevered bamboo gallery (z = D+1..D+12, x = A+2..B-2)
  g.box(A + 2, FLOOR2 - 2, D + 1, B - 2, FLOOR2, D + 12, timberTrim, 'timber');
  // Diagonal timber corbel brackets under front gallery
  for (const bx of [A + 6, A + 34, MID - 14, MID + 14, B - 34, B - 6]) {
    for (let s = 0; s <= 9; s += 1) {
      g.box(bx - 1, FLOOR2 - 12 + s, D + 1 + s, bx + 1, FLOOR2 - 10 + s, D + 2 + s, timber, 'timber');
    }
  }
  // Bamboo railing & drying posts along front gallery
  g.box(A + 2, FLOOR2 + 12, D + 11, B - 2, FLOOR2 + 13, D + 12, bamboo, 'timber');
  g.box(A + 2, FLOOR2 + 6, D + 11, B - 2, FLOOR2 + 7, D + 12, bamboo, 'timber');
  for (let gx = A + 2; gx <= B - 2; gx += 12) {
    g.box(gx, FLOOR2 + 1, D + 11, gx + 1, FLOOR2 + 15, D + 12, bamboo, 'timber');
  }
  // Woven bamboo herb-drying trays on front gallery
  drawHerbTray(g, A + 8, FLOOR2 + 1, D + 3, A + 26, D + 9, bamboo, herbSage, 'foliage');
  drawHerbTray(g, B - 26, FLOOR2 + 1, D + 3, B - 8, D + 9, bamboo, herbGold, 'foliage');

  // Left 2F cantilevered bamboo drying gallery (x = A-10..A-1, z = C+6..D-6)
  g.box(A - 10, FLOOR2 - 2, C + 6, A - 1, FLOOR2, D - 6, timberTrim, 'timber');
  for (const bz of [C + 10, C + 36, D - 36, D - 10]) {
    for (let s = 0; s <= 8; s += 1) {
      g.box(A - 2 - s, FLOOR2 - 10 + s, bz - 1, A - 1 - s, FLOOR2 - 8 + s, bz + 1, timber, 'timber');
    }
  }
  g.box(A - 10, FLOOR2 + 12, C + 6, A - 9, FLOOR2 + 13, D - 6, bamboo, 'timber');
  g.box(A - 10, FLOOR2 + 6, C + 6, A - 9, FLOOR2 + 7, D - 6, bamboo, 'timber');
  for (let gz = C + 6; gz <= D - 6; gz += 12) {
    g.box(A - 10, FLOOR2 + 1, gz, A - 9, FLOOR2 + 15, gz + 1, bamboo, 'timber');
  }
  drawHerbTray(g, A - 8, FLOOR2 + 1, C + 14, A - 3, C + 32, bamboo, herbSpore, 'foliage');
  drawHerbTray(g, A - 8, FLOOR2 + 1, D - 32, A - 3, D - 14, bamboo, herbSage, 'foliage');

  // Right 2F cantilevered bamboo drying gallery (x = B+1..B+10, z = C+6..D-6)
  g.box(B + 1, FLOOR2 - 2, C + 6, B + 10, FLOOR2, D - 6, timberTrim, 'timber');
  for (const bz of [C + 10, C + 36, D - 36, D - 10]) {
    for (let s = 0; s <= 8; s += 1) {
      g.box(B + 1 + s, FLOOR2 - 10 + s, bz - 1, B + 2 + s, FLOOR2 - 8 + s, bz + 1, timber, 'timber');
    }
  }
  g.box(B + 9, FLOOR2 + 12, C + 6, B + 10, FLOOR2 + 13, D - 6, bamboo, 'timber');
  g.box(B + 9, FLOOR2 + 6, C + 6, B + 10, FLOOR2 + 7, D - 6, bamboo, 'timber');
  for (let gz = C + 6; gz <= D - 6; gz += 12) {
    g.box(B + 9, FLOOR2 + 1, gz, B + 10, FLOOR2 + 15, gz + 1, bamboo, 'timber');
  }
  drawHerbTray(g, B + 3, FLOOR2 + 1, C + 14, B + 8, C + 32, bamboo, herbGold, 'foliage');
  drawHerbTray(g, B + 3, FLOOR2 + 1, D - 32, B + 8, D - 14, bamboo, herbSpore, 'foliage');

  // Rear 2F timber drying-rack balcony rail & herb shelf (for strong rear relief)
  g.box(A + 8, FLOOR2 - 2, C - 8, B - 28, FLOOR2, C - 1, timberTrim, 'timber');
  for (const bx of [A + 12, A + 36, MID, B - 32]) {
    for (let s = 0; s <= 6; s += 1) {
      g.box(bx - 1, FLOOR2 - 8 + s, C - 1 - s, bx + 1, FLOOR2 - 6 + s, C - s, timber, 'timber');
    }
  }
  g.box(A + 8, FLOOR2 + 11, C - 8, B - 28, FLOOR2 + 12, C - 7, bamboo, 'timber');
  for (let gx = A + 8; gx <= B - 28; gx += 12) {
    g.box(gx, FLOOR2 + 1, C - 8, gx + 1, FLOOR2 + 14, C - 7, bamboo, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 6. 22 LATTICE TRANSPARENT GLASS WINDOWS (glassPanes >= 18)
  // ---------------------------------------------------------------------------
  // Front facade: 2 large 1F shopfront windows + 3 2F gallery windows (5)
  carveLatticeWindow(g, 'front', D, A + 18, GRADE + 20, 7, 22, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'front', D, B - 18, GRADE + 20, 7, 22, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'front', D, A + 18, FLOOR2 + 12, 6, 22, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'front', D, MID, FLOOR2 + 12, 7, 22, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'front', D, B - 18, FLOOR2 + 12, 6, 22, timber, timberTrim, glassSpecs);

  // Rear facade: 3 1F windows + 3 2F windows (6; clear of rear-right chimney at x = 118)
  carveLatticeWindow(g, 'rear', C, A + 14, GRADE + 20, 5, 20, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'rear', C, A + 40, GRADE + 20, 6, 20, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'rear', C, B - 40, GRADE + 20, 6, 20, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'rear', C, A + 14, FLOOR2 + 12, 5, 20, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'rear', C, A + 40, FLOOR2 + 12, 6, 20, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'rear', C, B - 40, FLOOR2 + 12, 6, 20, timber, timberTrim, glassSpecs);

  // Left facade: 2 1F windows + 2 2F windows (4)
  carveLatticeWindow(g, 'left', A, C + 18, GRADE + 20, 6, 20, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'left', A, D - 18, GRADE + 20, 6, 20, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'left', A, C + 18, FLOOR2 + 12, 6, 20, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'left', A, D - 18, FLOOR2 + 12, 6, 20, timber, timberTrim, glassSpecs);

  // Right facade: 1 1F front-bay window + 2 2F windows (3; rear-right 1F hosts the furnace)
  carveLatticeWindow(g, 'right', B, D - 18, GRADE + 20, 6, 20, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'right', B, C + 44, FLOOR2 + 12, 6, 20, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'right', B, D - 18, FLOOR2 + 12, 6, 20, timber, timberTrim, glassSpecs);

  // ---------------------------------------------------------------------------
  // 7. SWEEPING BLUE-TILE DOUBLE-SLOPE ROOF, DORMERS & COPPER GOURD FINIALS
  // ---------------------------------------------------------------------------
  const overhangX = 12;
  const overhangZ = 12;
  const roofMinZ = C - overhangZ;
  const roofMaxZ = D + overhangZ;
  const roofHalfSpan = Math.floor((roofMaxZ - roofMinZ) / 2); // 60
  const ridgeY = PLATE + 38;

  // Double-slope sweeping blue-tile roof with subtle eaves upturn
  for (let gz = roofMinZ; gz <= roofMaxZ; gz += 1) {
    const dist = Math.abs(gz - MID_Z);
    const t = Math.min(1, dist / roofHalfSpan);
    // Concave Mistfen roof sweep
    const ySurf = Math.round(ridgeY - Math.pow(t, 0.85) * (ridgeY - PLATE));
    const matFn = dist <= 3 ? ridgeTile : blueTile;
    g.box(A - overhangX, ySurf, gz, B + overhangX, ySurf + 3, gz, matFn, 'tile');
    if (dist % 14 === 0 && dist > 0) {
      g.box(A - overhangX - 1, ySurf - 2, gz - 1, B + overhangX + 1, ySurf, gz + 1, timber, 'timber');
    }
  }

  // Heavy glazed ridge beam
  g.box(A - overhangX - 2, ridgeY + 1, MID_Z - 2, B + overhangX + 2, ridgeY + 5, MID_Z + 2, ridgeTile, 'tile');

  // Three Copper Gourd Ridge Finials (center + left & right gable peaks)
  drawCopperGourd(g, MID, ridgeY + 5, MID_Z, copperHex, brassHex);
  drawCopperGourd(g, A - overhangX + 1, ridgeY + 5, MID_Z, copperHex, brassHex);
  drawCopperGourd(g, B + overhangX - 1, ridgeY + 5, MID_Z, copperHex, brassHex);

  // Left & Right gable infill walls + gable lattice windows (+2 panes -> 20 total)
  for (let gz = C + 2; gz <= D - 2; gz += 1) {
    const dist = Math.abs(gz - MID_Z);
    const t = Math.min(1, dist / roofHalfSpan);
    const ySurf = Math.round(ridgeY - Math.pow(t, 0.85) * (ridgeY - PLATE));
    if (ySurf > PLATE + 2) {
      g.box(A, PLATE + 1, gz, A + 3, ySurf, gz, plaster, 'plaster');
      g.box(B - 3, PLATE + 1, gz, B, ySurf, gz, plaster, 'plaster');
    }
  }
  carveLatticeWindow(g, 'left', A, MID_Z, PLATE + 6, 7, 14, timber, timberTrim, glassSpecs);
  carveLatticeWindow(g, 'right', B, MID_Z, PLATE + 6, 7, 14, timber, timberTrim, glassSpecs);

  // Front & Rear central roof dormers with lattice windows (+2 panes -> 22 total)
  // Front dormer (z = D-6..D+4)
  g.box(MID - 12, PLATE + 4, D - 10, MID + 12, PLATE + 24, D + 2, plaster, 'plaster');
  g.box(MID - 14, PLATE + 24, D - 12, MID + 14, PLATE + 27, D + 5, blueTile, 'tile');
  carveLatticeWindow(g, 'front', D + 2, MID, PLATE + 8, 6, 12, timber, timberTrim, glassSpecs);
  // Rear dormer (z = C-2..C+10)
  g.box(MID - 12, PLATE + 4, C - 2, MID + 12, PLATE + 24, C + 10, plaster, 'plaster');
  g.box(MID - 14, PLATE + 24, C - 5, MID + 14, PLATE + 27, C + 12, blueTile, 'tile');
  carveLatticeWindow(g, 'rear', C - 2, MID, PLATE + 8, 6, 12, timber, timberTrim, glassSpecs);

  // ---------------------------------------------------------------------------
  // 8. COPPER ALEMBIC DISTILLATION FURNACE & CONTINUOUS HOLLOW CHIMNEY FLUE
  //    (Real hollow firebox & hollow flue all the way up; zero static flame/smoke)
  // ---------------------------------------------------------------------------
  // Solid stone hearth foundation down to gy = 0
  g.box(CHIM_X - 8, 0, CHIM_Z - 8, CHIM_X + 8, GRADE + 4, CHIM_Z + 8, bluestoneDark, 'stone');
  // Firebrick furnace firebox body (y = GRADE+5..GRADE+26)
  g.box(CHIM_X - 7, GRADE + 5, CHIM_Z - 7, CHIM_X + 7, GRADE + 26, CHIM_Z + 7, firebrick, 'ashlar');
  // Continuous bluestone masonry chimney stack rising through 2F and roof to CHIM_TOP_Y
  g.box(CHIM_X - 5, GRADE + 27, CHIM_Z - 5, CHIM_X + 5, CHIM_TOP_Y, CHIM_Z + 5, bluestone, 'ashlar');
  // Carve REAL HOLLOW FIREBOX chamber opening toward the workshop (+z face, zero static flame)
  g.clearBox(CHIM_X - 4, GRADE + 6, CHIM_Z - 3, CHIM_X + 4, GRADE + 20, CHIM_Z + 8);
  // Carve REAL CONTINUOUS HOLLOW FLUE shaft from firebox all the way out the chimney top
  g.clearBox(CHIM_X - 2, GRADE + 20, CHIM_Z - 2, CHIM_X + 2, CHIM_TOP_Y + 4, CHIM_Z + 2);
  // Elevated copper-hooded vented chimney cap (4 corner piers + hood leaving open smoke vents)
  g.box(CHIM_X - 5, CHIM_TOP_Y + 1, CHIM_Z - 5, CHIM_X - 4, CHIM_TOP_Y + 6, CHIM_Z - 4, bluestoneDark, 'stone');
  g.box(CHIM_X + 4, CHIM_TOP_Y + 1, CHIM_Z - 5, CHIM_X + 5, CHIM_TOP_Y + 6, CHIM_Z - 4, bluestoneDark, 'stone');
  g.box(CHIM_X - 5, CHIM_TOP_Y + 1, CHIM_Z + 4, CHIM_X - 4, CHIM_TOP_Y + 6, CHIM_Z + 5, bluestoneDark, 'stone');
  g.box(CHIM_X + 4, CHIM_TOP_Y + 1, CHIM_Z + 4, CHIM_X + 5, CHIM_TOP_Y + 6, CHIM_Z + 5, bluestoneDark, 'stone');
  g.box(CHIM_X - 6, CHIM_TOP_Y + 6, CHIM_Z - 6, CHIM_X + 6, CHIM_TOP_Y + 8, CHIM_Z + 6, copperHex, 'forged_metal');

  // Copper alembic distillation boiler & condenser coil beside firebox (x = CHIM_X-18..CHIM_X-8)
  g.box(CHIM_X - 16, GRADE + 1, CHIM_Z - 4, CHIM_X - 9, GRADE + 10, CHIM_Z + 4, bluestone, 'ashlar');
  g.box(CHIM_X - 15, GRADE + 11, CHIM_Z - 3, CHIM_X - 10, GRADE + 22, CHIM_Z + 3, copperHex, 'forged_metal');
  g.box(CHIM_X - 14, GRADE + 23, CHIM_Z - 2, CHIM_X - 11, GRADE + 27, CHIM_Z + 2, brassHex, 'forged_metal');
  // Swan-neck copper vapor pipe connecting boiler to condenser bench
  g.box(CHIM_X - 24, GRADE + 25, CHIM_Z, CHIM_X - 13, GRADE + 26, CHIM_Z + 1, copperHex, 'forged_metal');
  g.box(CHIM_X - 24, GRADE + 14, CHIM_Z, CHIM_X - 23, GRADE + 25, CHIM_Z + 1, copperHex, 'forged_metal');
  // Condenser cooling vat
  g.box(CHIM_X - 27, GRADE + 1, CHIM_Z - 3, CHIM_X - 20, GRADE + 14, CHIM_Z + 4, timberTrim, 'timber');

  // ---------------------------------------------------------------------------
  // 9. WALKABLE 1F & 2F INTERIOR FURNISHINGS & TIMBER STAIRCASE
  // ---------------------------------------------------------------------------
  // 1F Apothecary Sales Counter (front-left)
  g.box(A + 10, GRADE + 1, D - 30, A + 44, GRADE + 14, D - 22, timber, 'timber');
  g.box(A + 9, GRADE + 15, D - 31, A + 45, GRADE + 16, D - 21, timberTrim, 'timber');
  // Brass mortar & apothecary scale on counter
  g.box(A + 16, GRADE + 17, D - 28, A + 20, GRADE + 20, D - 24, brassHex, 'forged_metal');
  g.box(A + 32, GRADE + 17, D - 27, A + 33, GRADE + 24, D - 26, brassHex, 'forged_metal');
  g.box(A + 29, GRADE + 23, D - 27, A + 36, GRADE + 24, D - 26, brassHex, 'forged_metal');

  // 1F Hundred-Drawer Herb Cabinet (百子药柜) along left interior wall
  g.box(A + 4, GRADE + 1, C + 48, A + 12, GRADE + 42, D - 36, herbCabinetFn, 'timber');
  g.box(A + 4, GRADE + 42, C + 47, A + 13, GRADE + 44, D - 35, timber, 'timber');

  // 1F -> 2F Interior Timber Staircase (along rear-left, rising from z = C+46 toward z = C+8)
  const stairSteps = 13;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 1 + s * 4;
    const sz = C + 45 - s * 3;
    g.box(A + 11, sy, sz - 2, A + 25, sy + 3, sz, floorTimber, 'timber');
  }
  // Stair handrail on 2F landing
  g.box(A + 26, FLOOR2 + 1, C + 8, A + 27, FLOOR2 + 14, C + 46, timber, 'timber');

  // 2F Herb-Drying Loft Interior Racks & Alchemy Scroll Table
  g.box(B - 38, FLOOR2 + 1, D - 36, B - 12, FLOOR2 + 14, D - 24, timberTrim, 'timber');
  drawHerbTray(g, B - 36, FLOOR2 + 15, D - 34, B - 14, D - 26, bamboo, herbSage, 'foliage');
  g.box(A + 36, FLOOR2 + 1, C + 8, A + 64, FLOOR2 + 32, C + 15, timber, 'timber');
  g.clearBox(A + 38, FLOOR2 + 4, C + 9, A + 62, FLOOR2 + 15, C + 16);
  g.clearBox(A + 38, FLOOR2 + 18, C + 9, A + 62, FLOOR2 + 29, C + 16);
  drawHerbTray(g, A + 40, FLOOR2 + 5, C + 10, A + 60, C + 14, bamboo, herbSpore, 'foliage');
  drawHerbTray(g, A + 40, FLOOR2 + 19, C + 10, A + 60, C + 14, bamboo, herbGold, 'foliage');

  // ---------------------------------------------------------------------------
  // 10. GLAZED APOTHECARY LANTERNS (琉璃药灯, emissive_lamp)
  // ---------------------------------------------------------------------------
  // Front porch lanterns (2)
  drawApothecaryLantern(g, MID - 16, FLOOR2 - 4, D + 6, bronzeHex, lampHex);
  drawApothecaryLantern(g, MID + 16, FLOOR2 - 4, D + 6, bronzeHex, lampHex);
  // Front 2F bamboo gallery lanterns (2)
  drawApothecaryLantern(g, A + 20, PLATE - 2, D + 10, bronzeHex, lampHex);
  drawApothecaryLantern(g, B - 20, PLATE - 2, D + 10, bronzeHex, lampHex);
  // Side bamboo gallery lanterns (2)
  drawApothecaryLantern(g, A - 8, PLATE - 2, MID_Z, bronzeHex, lampHex);
  drawApothecaryLantern(g, B + 8, PLATE - 2, MID_Z, bronzeHex, lampHex);
  // Rear eaves lanterns (2)
  drawApothecaryLantern(g, A + 28, PLATE - 2, C - 6, bronzeHex, lampHex);
  drawApothecaryLantern(g, B - 36, PLATE - 2, C - 6, bronzeHex, lampHex);
  // Interior 1F & 2F ceiling lanterns (2)
  drawApothecaryLantern(g, MID, FLOOR2 - 4, MID_Z, bronzeHex, lampHex);
  drawApothecaryLantern(g, MID, PLATE - 4, MID_Z, bronzeHex, lampHex);

  // ---------------------------------------------------------------------------
  // 11. GLASS PANES, APOTHECARY CLOTH BANNERS (pin: 'top'|'left') & FACILITIES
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
        tint: 0xc2dfd4,
        opacity: 0.42,
      });
    }),
  );

  // 12 apothecary cloth banners & bamboo-gallery shades (clothParts >= 10, pin strictly 'top' or 'left')
  const clothParts = Object.freeze([
    // Front herbalist shop banners (4)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 6), mapper.toY(FLOOR2 - 4), mapper.toZ(D + 5)]),
      size: Object.freeze([0.75, 2.2]),
      tint: 0x2e6b54,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 6), mapper.toY(FLOOR2 - 4), mapper.toZ(D + 5)]),
      size: Object.freeze([0.75, 2.2]),
      tint: 0x2e6b54,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 24), mapper.toY(PLATE - 6), mapper.toZ(D + 13)]),
      size: Object.freeze([0.8, 1.8]),
      tint: 0xb88432,
      pin: 'top',
      amplitude: 0.16,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 24), mapper.toY(PLATE - 6), mapper.toZ(D + 13)]),
      size: Object.freeze([0.8, 1.8]),
      tint: 0xb88432,
      pin: 'top',
      amplitude: 0.16,
      phase: 1.9,
    }),
    // Front 2F bamboo-gallery sun valances (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 18), mapper.toY(PLATE - 2), mapper.toZ(D + 12)]),
      size: Object.freeze([1.4, 0.9]),
      tint: 0x3b4e68,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 18), mapper.toY(PLATE - 2), mapper.toZ(D + 12)]),
      size: Object.freeze([1.4, 0.9]),
      tint: 0x3b4e68,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.6,
    }),
    // Left bamboo-gallery herb-shade drapes (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 11), mapper.toY(PLATE - 4), mapper.toZ(C + 24)]),
      size: Object.freeze([1.2, 1.5]),
      tint: 0x4b7454,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 11), mapper.toY(PLATE - 4), mapper.toZ(D - 24)]),
      size: Object.freeze([1.2, 1.5]),
      tint: 0x9c4034,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.1,
    }),
    // Right bamboo-gallery herb-shade drapes (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 11), mapper.toY(PLATE - 4), mapper.toZ(C + 24)]),
      size: Object.freeze([1.2, 1.5]),
      tint: 0x4b7454,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 11), mapper.toY(PLATE - 4), mapper.toZ(D - 24)]),
      size: Object.freeze([1.2, 1.5]),
      tint: 0x9c4034,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.7,
    }),
    // Rear wind banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 28), mapper.toY(PLATE - 6), mapper.toZ(C - 7)]),
      size: Object.freeze([0.85, 1.7]),
      tint: 0x2e6b54,
      pin: 'top',
      amplitude: 0.15,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 36), mapper.toY(PLATE - 6), mapper.toZ(C - 7)]),
      size: Object.freeze([0.85, 1.7]),
      tint: 0xb88432,
      pin: 'top',
      amplitude: 0.15,
      phase: 2.4,
    }),
  ]);

  const facilities = Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'alembic_distillation_furnace',
        kind: 'alembic_elixir_furnace',
        position: Object.freeze([
          mapper.toX(CHIM_X),
          mapper.toY(GRADE + 10),
          mapper.toZ(CHIM_Z),
        ]),
        flueTop: Object.freeze([
          mapper.toX(CHIM_X),
          mapper.toY(CHIM_TOP_Y + 2),
          mapper.toZ(CHIM_Z),
        ]),
      }),
    ]),
  });

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const foundationMeta = Object.freeze({
    gradeCells: GRADE,
    minY: +(-(GRADE * VS)).toFixed(5),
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
    glassPanes,
    clothParts,
  };

  const handle = finish(id, g, ctx, extra);

  // Strict Y-offset shift directly on handle.object3D.buffers[i].positions[k + 1] + buf.bounds + object3D.bounds + handle.bounds
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let k = 0; k < pos.length; k += 3) {
      pos[k + 1] += yShift;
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
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yShift).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yShift).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = extra.interiorMeta;
  handle.kineticParts = [];
  handle.facilities = facilities;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_alembic_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4 }) }),
  }),
  Object.freeze({
    id: 'sock_alembic_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.6 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'alembic_elixir_station',
      kind: 'station',
      domain: 'alchemy_apothecary',
      socket: 'sock_alembic_station',
      at: Object.freeze([0, 0.9, 1.4]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,10.625,9.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"apothecary_counter_alembic_workshop","floorId":0,"kind":"alchemy_apothecary_workshop","x":0,"z":0,"hx":3.4,"hz":3,"floorY":0,"ceiling":6.375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"apothecary_counter_alembic_workshop"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"apothecary_counter_alembic_workshop","floorId":0,"kind":"alchemy_apothecary_workshop","x":-1.5585,"z":0,"hx":1.8415,"hz":3,"floorY":0,"ceiling":6.375},{"roomId":"apothecary_counter_alembic_workshop_alcove","floorId":0,"floorY":0,"ceiling":6.375,"kind":"alcove","x":1.9665,"z":0,"hx":1.4335,"hz":3}],"connectors":[{"id":"door_alt_apothecary_counter_alembic_workshop_alcove","kind":"doorway","from":"apothecary_counter_alembic_workshop","to":"apothecary_counter_alembic_workshop_alcove","points":[[-0.4536,0,0],[1.1064,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.5585,0,0]},{"id":"apothecary_counter_alembic_workshop_alcove_target","kind":"room","at":[1.9665,0,0]}],"parts":[{"id":"finish_trim","roomId":"apothecary_counter_alembic_workshop"}]},{"id":"trim_standard","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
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
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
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
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
