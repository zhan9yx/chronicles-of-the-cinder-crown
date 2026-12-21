/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_orc_pelt_bazaar_stall.js
 * Session 4 LA25 Batch B - Orcish Pelt Bazaar Stall (`c6_homeland_orc_pelt_bazaar_stall`).
 *
 * V3 Mastercraft 1-story Orcish fur-trader market stall (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Grounded Rough Basalt Plinth, Horned Timber Column Stone Pier Bases, Pelt Drying Rack Pedestals
 *   & Counter Stone Footings: 100% solid down to gy = 0.
 * - Four-Facade Orcish Frontier Relief: heavy notched dark timber horn-trusses, bone-tipped rafters,
 *   stitched rawhide & smoked-leather pitched canopy roof, front & side pelt drying frames with rolled
 *   furs and hanging bone merchant signboard, dyed hide drapes & tribal bazaar banners (`clothParts = 14`),
 *   rear curing/storage room with thick-timber transparent lattice windows (`glassPanes = 16`), and
 *   warm bone-cage hanging lanterns (`emissive_lamp`).
 * - Walkable 1-Story Interior: open-front pelt bazaar arcade and counter aisle connected through a wide
 *   timber arch to the rear hide-storage and settlement counting room.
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

export const entryId = 'c6_homeland_orc_pelt_bazaar_stall';

const VS = 1 / 16; // 0.0625m (rural bazaar lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const PLATE = 76; // Main eaves & horn-beam plate (62 cells = 3.875m)

// Main 1-story Orcish pelt bazaar envelope
const A = 24;
const B = 136;
const C = 28;
const D = 124;
const MID = Math.floor((A + B) / 2); // 80
const SPLIT_Z = 78; // Partition between front bazaar arcade (78..D) and rear counting/storage room (C..78)

const GRID_W = 160;
const GRID_H = 128;
const GRID_D = 152;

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
    width: +(32 * VS).toFixed(5),
    height: +(42 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 32,
    heightCells: 42,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * VS).toFixed(5),
    +((D - C - 6) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'orc_pelt_bazaar_aisle',
      name: '前敞毛皮货摊通道',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'bazaar_market_aisle',
    }),
    Object.freeze({
      id: 'rear_hide_counting_room',
      name: '后侧贮皮结算间',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'pelt_storage_counting_room',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'orc_pelt_bazaar_stall',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
});

function makeRoughBasalt(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.84);
  const mid = shadeColorHex(loHex, 0.94);
  return (x, y, z) => {
    const course = Math.floor(y / 5);
    const seam = (((x * 3 + z * 5 + course * 7) % 13) + 13) % 13;
    if (y % 5 === 0 || seam === 0) return dark;
    if (((x + y + z) & 7) === 0) return mid;
    return base(x, y, z);
  };
}

function makeCharredTimber(hex) {
  const base = paint('timber', hex);
  const grain = shadeColorHex(hex, 0.82);
  const hi = shadeColorHex(hex, 1.1);
  return (x, y, z) => {
    const streak = (((x * 2 + y + z * 3) % 9) + 9) % 9;
    if (streak === 0) return grain;
    if (streak === 5) return hi;
    return base(x, y, z);
  };
}

function makeStitchedHideRoof(baseHex, altHex, seamHex) {
  const main = paint('plaster', baseHex);
  const alt = paint('plaster', altHex);
  return (x, y, z) => {
    const panelX = Math.floor(x / 16);
    const panelZ = Math.floor(z / 14);
    const modX = ((x % 16) + 16) % 16;
    const modZ = ((z % 14) + 14) % 14;
    if (modX === 0 || modZ === 0) return seamHex;
    if ((panelX + panelZ) % 2 === 0) return main(x, y, z);
    return alt(x, y, z);
  };
}

function makeFurPelt(baseHex, tipHex) {
  const lo = shadeColorHex(baseHex, 0.86);
  const hi = shadeColorHex(tipHex, 1.04);
  return (x, y, z) => {
    const h = (((x * 11 + y * 7 + z * 13) % 17) + 17) % 17;
    if (h < 4) return lo;
    if (h > 13) return hi;
    return baseHex;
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
        mapper.toY(GRADE + 21),
        mapper.toZ(D),
      ]),
      sizeMeters: Object.freeze([
        +(32 * VS).toFixed(5),
        +(42 * VS).toFixed(5),
      ]),
    }),
  );
  return Object.freeze({
    openings: Object.freeze(openings),
  });
}

function drawCurvedTusk(g, x0, y0, z0, dx, dy, dz, steps, rStart, rEnd, matFn) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const curve = Math.sin(t * Math.PI * 0.65);
    const px = Math.round(x0 + dx * t);
    const py = Math.round(y0 + dy * t + curve * 5);
    const pz = Math.round(z0 + dz * t);
    const r = Math.max(1, Math.round(rStart * (1 - t) + rEnd * t));
    g.box(px - r, py - r, pz - r, px + r, py + r, pz + r, matFn);
  }
}

function drawBoneLantern(g, cx, topY, cz, ironHex, boneHex, lampHex) {
  // Hanging iron chain
  g.box(cx, topY - 4, cz, cx, topY, cz, ironHex, 'forged_metal');
  // Bone cap
  g.box(cx - 2, topY - 6, cz - 2, cx + 2, topY - 5, cz + 2, boneHex);
  // Warm glow core
  g.box(cx - 1, topY - 11, cz - 1, cx + 1, topY - 7, cz + 1, lampHex, 'emissive_lamp');
  // Corner bone ribs
  g.box(cx - 2, topY - 11, cz - 2, cx - 2, topY - 7, cz - 2, boneHex);
  g.box(cx + 2, topY - 11, cz - 2, cx + 2, topY - 7, cz - 2, boneHex);
  g.box(cx - 2, topY - 11, cz + 2, cx - 2, topY - 7, cz + 2, boneHex);
  g.box(cx + 2, topY - 11, cz + 2, cx + 2, topY - 7, cz + 2, boneHex);
  // Lower iron finial
  g.box(cx - 1, topY - 13, cz - 1, cx + 1, topY - 12, cz + 1, ironHex, 'forged_metal');
}

function drawRolledPelt(g, x0, y0, z0, lenX, lenZ, furFn, strapHex) {
  g.box(x0, y0, z0, x0 + lenX, y0 + 4, z0 + lenZ, furFn);
  g.box(x0 + 1, y0 + 5, z0 + 1, x0 + lenX - 1, y0 + 5, z0 + lenZ - 1, furFn);
  if (lenX >= lenZ) {
    const mx = Math.floor(x0 + lenX / 2);
    g.box(mx - 1, y0, z0, mx + 1, y0 + 5, z0 + lenZ, strapHex);
  } else {
    const mz = Math.floor(z0 + lenZ / 2);
    g.box(x0, y0, mz - 1, x0 + lenX, y0 + 5, mz + 1, strapHex);
  }
}

function carveThickTimberWindow(g, face, plane, uCenter, yBot, wHalf, hCells, timberFn, ironHex, boneHex, glassSpecs) {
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
      g.box(u0, y0, p0, u1, y1, p1, mat, kind);
    } else {
      g.box(p0, y0, u0, p1, y1, u1, mat, kind);
    }
  };

  // Carve penetrating window opening through wall thickness
  const cA = plane - outSign * 5;
  const cB = plane + outSign * 3;
  const c0 = Math.min(cA, cB);
  const c1 = Math.max(cA, cB);
  if (isZFace) {
    g.clearBox(uCenter - wHalf, yBot, c0, uCenter + wHalf, yTop, c1);
  } else {
    g.clearBox(c0, yBot, uCenter - wHalf, c1, yTop, uCenter + wHalf);
  }

  // Heavy protruding sill & lintel
  spanBox(uCenter - wHalf - 3, yBot - 3, uCenter + wHalf + 3, yBot, 2, 4, timberFn);
  spanBox(uCenter - wHalf - 4, yTop, uCenter + wHalf + 4, yTop + 3, 2, 5, timberFn);
  // Thick timber jambs
  spanBox(uCenter - wHalf - 2, yBot, uCenter - wHalf, yTop, 2, 3, timberFn);
  spanBox(uCenter + wHalf, yBot, uCenter + wHalf + 2, yTop, 2, 3, timberFn);
  // Central mullion & iron cross-bar
  spanBox(uCenter, yBot, uCenter, yTop, 1, 1, timberFn);
  spanBox(uCenter - wHalf, yMid, uCenter + wHalf, yMid, 1, 1, ironHex, 'forged_metal');
  // Bone corner rivets on lintel
  spanBox(uCenter - wHalf - 2, yTop + 1, uCenter - wHalf - 1, yTop + 2, -4, 6, boneHex);
  spanBox(uCenter + wHalf + 1, yTop + 1, uCenter + wHalf + 2, yTop + 2, -4, 6, boneHex);

  glassSpecs.push({
    face,
    cx: isZFace ? uCenter : plane,
    cy: yMid,
    cz: isZFace ? plane : uCenter,
    wCells: wHalf * 2,
    hCells,
  });
}

function drawPeltDryingRack(g, x0, z0, alongZ, timberFn, stoneFn, furFn, boneHex, ironHex) {
  // Grounded stone boulder pedestals down to gy = 0
  if (alongZ) {
    g.box(x0 - 2, 0, z0 - 2, x0 + 2, GRADE + 4, z0 + 2, stoneFn);
    g.box(x0 - 2, 0, z0 + 20, x0 + 2, GRADE + 4, z0 + 24, stoneFn);
    // Slanted A-frame timber posts
    g.box(x0 - 1, GRADE + 4, z0 - 1, x0 + 1, GRADE + 40, z0 + 1, timberFn);
    g.box(x0 - 1, GRADE + 4, z0 + 21, x0 + 1, GRADE + 40, z0 + 23, timberFn);
    // Top & bottom crossbars with bone end-caps
    g.box(x0 - 1, GRADE + 35, z0 - 4, x0 + 1, GRADE + 38, z0 + 26, timberFn);
    g.box(x0 - 1, GRADE + 10, z0 - 2, x0 + 1, GRADE + 12, z0 + 24, timberFn);
    g.box(x0 - 1, GRADE + 36, z0 - 6, x0 + 1, GRADE + 37, z0 - 5, boneHex);
    g.box(x0 - 1, GRADE + 36, z0 + 27, x0 + 1, GRADE + 37, z0 + 28, boneHex);
    // Stretched thick fur hide laced inside frame
    g.box(x0, GRADE + 13, z0 + 3, x0 + 1, GRADE + 34, z0 + 19, furFn);
    // Iron lacing pegs
    for (let pz = z0 + 4; pz <= z0 + 18; pz += 4) {
      g.set(x0, GRADE + 34, pz, ironHex, 'forged_metal');
      g.set(x0, GRADE + 12, pz, ironHex, 'forged_metal');
    }
  } else {
    g.box(x0 - 2, 0, z0 - 2, x0 + 2, GRADE + 4, z0 + 2, stoneFn);
    g.box(x0 + 20, 0, z0 - 2, x0 + 24, GRADE + 4, z0 + 2, stoneFn);
    g.box(x0 - 1, GRADE + 4, z0 - 1, x0 + 1, GRADE + 38, z0 + 1, timberFn);
    g.box(x0 + 21, GRADE + 4, z0 - 1, x0 + 23, GRADE + 38, z0 + 1, timberFn);
    g.box(x0 - 4, GRADE + 33, z0 - 1, x0 + 26, GRADE + 36, z0 + 1, timberFn);
    g.box(x0 - 2, GRADE + 10, z0 - 1, x0 + 24, GRADE + 12, z0 + 1, timberFn);
    g.box(x0 - 6, GRADE + 34, z0 - 1, x0 - 5, GRADE + 35, z0 + 1, boneHex);
    g.box(x0 + 27, GRADE + 34, z0 - 1, x0 + 28, GRADE + 35, z0 + 1, boneHex);
    g.box(x0 + 3, GRADE + 13, z0, x0 + 19, GRADE + 32, z0 + 1, furFn);
    for (let px = x0 + 4; px <= x0 + 18; px += 4) {
      g.set(px, GRADE + 32, z0, ironHex, 'forged_metal');
      g.set(px, GRADE + 12, z0, ironHex, 'forged_metal');
    }
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Orcish Frontier Pelt Bazaar Palette
  const basalt = makeRoughBasalt(0x4a4542, 0x625b55);
  const basaltDark = makeRoughBasalt(0x363230, 0x4b4541);
  const timber = makeCharredTimber(0x4b3322);
  const timberLight = makeCharredTimber(0x6b4a30);
  const plankFloor = paint('timber', 0x5c3e28);
  const plasterWall = paint('plaster', 0x9c886e);
  const hideRoof = makeStitchedHideRoof(0x8c5630, 0x734224, 0x3b2314);
  const hideRidge = makeStitchedHideRoof(0x9e3d28, 0x7d2d1d, 0x361a12);
  const furWolf = makeFurPelt(0x6e6a66, 0x8f8a82);
  const furBear = makeFurPelt(0x4a3222, 0x694932);
  const furBoar = makeFurPelt(0x7c462a, 0x9c5e3a);
  const furCrimson = makeFurPelt(0x8e2c24, 0xb03c30);
  const boneHex = 0xdcd0b4;
  const ironHex = 0x323438;
  const brassHex = 0xa87c36;
  const strapHex = 0x2f1e14;
  const lampHex = 0xffc468;

  const glassSpecs = [];

  // ---------------------------------------------------------------------------
  // 1. SOLID GROUNDED FOUNDATION PLINTH & ENTRY STEPS (100% solid down to gy = 0)
  // ---------------------------------------------------------------------------
  // Main rough basalt plinth under entire stall + outer stone apron
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D + 4, basalt);
  // Stepped rough stone skirt around perimeter down to gy = 0
  g.box(A - 6, 0, C - 6, B + 6, GRADE - 3, D + 6, basaltDark);
  // Interior timber plank floor in rear counting room & compacted flagstone floor in front bazaar
  g.box(A + 2, GRADE - 1, C + 2, B - 2, GRADE, SPLIT_Z - 1, plankFloor);
  g.box(A + 2, GRADE - 1, SPLIT_Z, B - 2, GRADE, D - 1, basalt);

  // Front wide rough-stone entry stair apron (solid down to gy = 0)
  g.box(MID - 22, 0, D + 5, MID + 22, GRADE - 2, D + 9, basalt);
  g.box(MID - 24, 0, D + 10, MID + 24, GRADE - 5, D + 13, basaltDark);
  // Flanking stone stair cheek boulders (solid down to gy = 0)
  g.box(MID - 26, 0, D + 4, MID - 22, GRADE + 6, D + 11, basaltDark);
  g.box(MID + 22, 0, D + 4, MID + 26, GRADE + 6, D + 11, basaltDark);

  // ---------------------------------------------------------------------------
  // 2. REAR CURING & COUNTING ROOM ENCLOSED WALLS (z = C..SPLIT_Z)
  // ---------------------------------------------------------------------------
  // Rear wall (z = C..C+3)
  g.box(A, GRADE + 1, C, B, GRADE + 18, C + 3, basalt);
  g.box(A, GRADE + 19, C, B, PLATE, C + 3, plasterWall);
  // Left enclosed wall (x = A..A+3, z = C..SPLIT_Z)
  g.box(A, GRADE + 1, C, A + 3, GRADE + 18, SPLIT_Z, basalt);
  g.box(A, GRADE + 19, C, A + 3, PLATE, SPLIT_Z, plasterWall);
  // Right enclosed wall (x = B-3..B, z = C..SPLIT_Z)
  g.box(B - 3, GRADE + 1, C, B, GRADE + 18, SPLIT_Z, basalt);
  g.box(B - 3, GRADE + 19, C, B, PLATE, SPLIT_Z, plasterWall);

  // Interior partition wall between front bazaar arcade and rear counting room (z = SPLIT_Z-2..SPLIT_Z)
  g.box(A + 3, GRADE + 1, SPLIT_Z - 2, B - 3, PLATE, SPLIT_Z, timberLight);
  // Wide walkable arched interior doorway connecting front bazaar and rear counting room
  g.clearBox(MID - 14, GRADE + 1, SPLIT_Z - 4, MID + 14, GRADE + 40, SPLIT_Z + 2);
  // Heavy timber portal frame around interior doorway
  g.box(MID - 16, GRADE + 1, SPLIT_Z - 3, MID - 14, GRADE + 42, SPLIT_Z + 1, timber);
  g.box(MID + 14, GRADE + 1, SPLIT_Z - 3, MID + 16, GRADE + 42, SPLIT_Z + 1, timber);
  g.box(MID - 18, GRADE + 40, SPLIT_Z - 3, MID + 18, GRADE + 44, SPLIT_Z + 1, timber);

  // Horizontal heavy timber belt courses on enclosed walls
  g.box(A - 1, GRADE + 17, C - 1, B + 1, GRADE + 20, C + 4, timber);
  g.box(A - 1, PLATE - 4, C - 1, B + 1, PLATE + 1, C + 4, timber);
  g.box(A - 1, GRADE + 17, C - 1, A + 4, GRADE + 20, SPLIT_Z + 1, timber);
  g.box(B - 4, GRADE + 17, C - 1, B + 1, GRADE + 20, SPLIT_Z + 1, timber);

  // ---------------------------------------------------------------------------
  // 3. FRONT & SIDE OPEN-AIR BAZAAR COLONNADE & HEAVY HORNED COLUMNS (gy = 0)
  // ---------------------------------------------------------------------------
  const frontColsX = [A, A + 32, B - 32, B];
  for (const cx of frontColsX) {
    // Grounded boulder pier base down to gy = 0
    g.box(cx - 4, 0, D - 4, cx + 4, GRADE + 10, D + 4, basaltDark);
    g.box(cx - 3, GRADE + 11, D - 3, cx + 3, GRADE + 14, D + 3, basalt);
    // Massive notched timber column up to PLATE
    g.box(cx - 2, GRADE + 14, D - 2, cx + 2, PLATE + 2, D + 2, timber);
    // Iron strapping bands
    g.box(cx - 3, GRADE + 26, D - 3, cx + 3, GRADE + 28, D + 3, ironHex, 'forged_metal');
    g.box(cx - 3, PLATE - 10, D - 3, cx + 3, PLATE - 8, D + 3, ironHex, 'forged_metal');
  }

  // Side mid-columns along front bazaar wings (z = SPLIT_Z + 22)
  const midSideZ = SPLIT_Z + 22;
  for (const sx of [A, B]) {
    g.box(sx - 4, 0, midSideZ - 4, sx + 4, GRADE + 10, midSideZ + 4, basaltDark);
    g.box(sx - 2, GRADE + 11, midSideZ - 2, sx + 2, PLATE + 2, midSideZ + 2, timber);
    g.box(sx - 3, PLATE - 10, midSideZ - 3, sx + 3, PLATE - 8, midSideZ + 3, ironHex, 'forged_metal');
  }

  // Heavy top eaves plate beams wrapping all 4 facades
  g.box(A - 3, PLATE - 4, D - 3, B + 3, PLATE + 2, D + 3, timber);
  g.box(A - 3, PLATE - 4, C - 3, A + 3, PLATE + 2, D + 3, timber);
  g.box(B - 3, PLATE - 4, C - 3, B + 3, PLATE + 2, D + 3, timber);

  // Front central arched entrance truss & hanging bone signboard (骨饰悬招)
  const frontWF = wallFrame(g, 'front', D);
  archRing(frontWF, {
    center: MID,
    spring: GRADE + 38,
    radius: 22,
    thickness: 5,
    depth: 5,
    stone: timber,
    joint: ironHex,
    key: boneHex,
  });

  // Bone-framed merchant signboard suspended under front central arch
  g.box(MID - 12, GRADE + 48, D + 4, MID + 12, GRADE + 58, D + 7, timberLight);
  g.box(MID - 13, GRADE + 47, D + 3, MID + 13, GRADE + 48, D + 8, boneHex);
  g.box(MID - 13, GRADE + 58, D + 3, MID + 13, GRADE + 59, D + 8, boneHex);
  g.box(MID - 13, GRADE + 48, D + 3, MID - 12, GRADE + 58, D + 8, boneHex);
  g.box(MID + 12, GRADE + 48, D + 3, MID + 13, GRADE + 58, D + 8, boneHex);
  // Carved crimson fur-emblem & crossed bone tusks on signboard
  g.box(MID - 6, GRADE + 50, D + 7, MID + 6, GRADE + 56, D + 8, furCrimson);
  g.box(MID - 3, GRADE + 52, D + 8, MID + 3, GRADE + 54, D + 9, boneHex);
  // Iron chains holding signboard
  g.box(MID - 9, GRADE + 59, D + 5, MID - 8, PLATE - 2, D + 6, ironHex, 'forged_metal');
  g.box(MID + 8, GRADE + 59, D + 5, MID + 9, PLATE - 2, D + 6, ironHex, 'forged_metal');

  // Curved Orcish decorative tusks projecting from front corner columns
  drawCurvedTusk(g, A, PLATE - 4, D + 2, -8, 12, 10, 12, 2, 1, boneHex);
  drawCurvedTusk(g, B, PLATE - 4, D + 2, 8, 12, 10, 12, 2, 1, boneHex);
  drawCurvedTusk(g, A + 32, PLATE - 6, D + 3, -5, 10, 11, 10, 2, 1, boneHex);
  drawCurvedTusk(g, B - 32, PLATE - 6, D + 3, 5, 10, 11, 10, 2, 1, boneHex);

  // ---------------------------------------------------------------------------
  // 4. FRONT & SIDE PELT DISPLAY COUNTERS (Solid stone footings down to gy = 0)
  // ---------------------------------------------------------------------------
  // Left front sales counter (x = A+5..A+27, z = D-8..D+2)
  g.box(A + 5, 0, D - 7, A + 27, GRADE + 14, D + 1, basalt);
  g.box(A + 4, GRADE + 15, D - 8, A + 28, GRADE + 18, D + 3, timberLight);
  // Rolled pelts stacked on left counter
  drawRolledPelt(g, A + 6, GRADE + 19, D - 6, 8, 6, furWolf, strapHex);
  drawRolledPelt(g, A + 16, GRADE + 19, D - 6, 9, 6, furBear, strapHex);
  drawRolledPelt(g, A + 10, GRADE + 25, D - 5, 10, 5, furCrimson, strapHex);

  // Right front sales counter (x = B-27..B-5, z = D-8..D+2)
  g.box(B - 27, 0, D - 7, B - 5, GRADE + 14, D + 1, basalt);
  g.box(B - 28, GRADE + 15, D - 8, B - 4, GRADE + 18, D + 3, timberLight);
  // Rolled pelts & brass trade balance on right counter
  drawRolledPelt(g, B - 26, GRADE + 19, D - 6, 9, 6, furBoar, strapHex);
  drawRolledPelt(g, B - 15, GRADE + 19, D - 6, 8, 6, furWolf, strapHex);
  // Brass hanging scale on right counter
  g.box(B - 16, GRADE + 25, D - 3, B - 15, GRADE + 33, D - 2, brassHex, 'forged_metal');
  g.box(B - 20, GRADE + 32, D - 3, B - 11, GRADE + 33, D - 2, brassHex, 'forged_metal');
  g.box(B - 21, GRADE + 27, D - 4, B - 19, GRADE + 28, D - 1, brassHex, 'forged_metal');
  g.box(B - 12, GRADE + 27, D - 4, B - 10, GRADE + 28, D - 1, brassHex, 'forged_metal');

  // Side open-arcade pelt display benches (grounded down to gy = 0)
  // Left arcade bench (x = A-2..A+8, z = SPLIT_Z+4..midSideZ-4)
  g.box(A - 2, 0, SPLIT_Z + 4, A + 7, GRADE + 12, midSideZ - 4, basaltDark);
  g.box(A - 3, GRADE + 13, SPLIT_Z + 3, A + 8, GRADE + 15, midSideZ - 3, timber);
  drawRolledPelt(g, A - 1, GRADE + 16, SPLIT_Z + 5, 6, 10, furBear, strapHex);
  // Right arcade bench (x = B-8..B+2, z = SPLIT_Z+4..midSideZ-4)
  g.box(B - 7, 0, SPLIT_Z + 4, B + 2, GRADE + 12, midSideZ - 4, basaltDark);
  g.box(B - 8, GRADE + 13, SPLIT_Z + 3, B + 3, GRADE + 15, midSideZ - 3, timber);
  drawRolledPelt(g, B - 5, GRADE + 16, SPLIT_Z + 5, 6, 10, furBoar, strapHex);

  // ---------------------------------------------------------------------------
  // 5. FOUR-FACADE STEPPED PIERS, TIMBER RIBS & 16 PENETRATING WINDOWS
  // ---------------------------------------------------------------------------
  const rearWF = wallFrame(g, 'rear', C);
  const leftWF = wallFrame(g, 'left', A);
  const rightWF = wallFrame(g, 'right', B);

  // Rear facade stepped piers (5 piers across A..B for strong relief & low blankM)
  for (const px of [A, A + 28, MID, B - 28, B]) {
    steppedPier(rearWF, {
      center: px,
      base: 0,
      spring: PLATE,
      half: 4,
      stone: basaltDark,
      trim: timber,
    });
    // Timber buttress bracket near eaves
    g.box(px - 2, PLATE - 10, C - 6, px + 2, PLATE - 2, C, timber);
    drawCurvedTusk(g, px, PLATE - 4, C - 3, 0, 10, -8, 10, 1, 1, boneHex);
  }

  // Rear facade 4 lower thick-timber framed penetrating windows (between piers)
  const rearWinX = [A + 14, A + 42, B - 42, B - 14];
  for (const wx of rearWinX) {
    carveThickTimberWindow(g, 'rear', C, wx, GRADE + 24, 6, 20, timber, ironHex, boneHex, glassSpecs);
  }
  // Rear facade 2 upper transom windows (above center bays)
  carveThickTimberWindow(g, 'rear', C, A + 42, GRADE + 50, 6, 10, timber, ironHex, boneHex, glassSpecs);
  carveThickTimberWindow(g, 'rear', C, B - 42, GRADE + 50, 6, 10, timber, ironHex, boneHex, glassSpecs);

  // Rear exterior firewood/curing barrel rack & pelt rail (solid to gy = 0)
  g.box(MID - 16, 0, C - 10, MID + 16, GRADE + 3, C - 3, basaltDark);
  // Salt-curing barrels
  for (const bx of [MID - 12, MID - 3, MID + 6]) {
    g.box(bx, GRADE + 4, C - 9, bx + 6, GRADE + 16, C - 4, timberLight);
    g.box(bx, GRADE + 7, C - 9, bx + 6, GRADE + 8, C - 4, ironHex, 'forged_metal');
    g.box(bx, GRADE + 13, C - 9, bx + 6, GRADE + 14, C - 4, ironHex, 'forged_metal');
  }
  // Rear lean-to shelter beam over curing barrels
  g.box(MID - 18, GRADE + 24, C - 11, MID + 18, GRADE + 27, C - 1, hideRoof);
  g.box(MID - 16, GRADE + 4, C - 10, MID - 14, GRADE + 24, C - 8, timber);
  g.box(MID + 14, GRADE + 4, C - 10, MID + 16, GRADE + 24, C - 8, timber);

  // Left facade stepped piers (rear section)
  for (const pz of [C, C + 25, SPLIT_Z]) {
    steppedPier(leftWF, {
      center: pz,
      base: 0,
      spring: PLATE,
      half: 4,
      stone: basaltDark,
      trim: timber,
    });
  }
  // Left facade 4 windows (2 lower + 2 upper)
  carveThickTimberWindow(g, 'left', A, C + 12, GRADE + 24, 5, 18, timber, ironHex, boneHex, glassSpecs);
  carveThickTimberWindow(g, 'left', A, C + 38, GRADE + 24, 5, 18, timber, ironHex, boneHex, glassSpecs);
  carveThickTimberWindow(g, 'left', A, C + 12, GRADE + 48, 5, 10, timber, ironHex, boneHex, glassSpecs);
  carveThickTimberWindow(g, 'left', A, C + 38, GRADE + 48, 5, 10, timber, ironHex, boneHex, glassSpecs);

  // Right facade stepped piers (rear section)
  for (const pz of [C, C + 25, SPLIT_Z]) {
    steppedPier(rightWF, {
      center: pz,
      base: 0,
      spring: PLATE,
      half: 4,
      stone: basaltDark,
      trim: timber,
    });
  }
  // Right facade 4 windows (matching left)
  carveThickTimberWindow(g, 'right', B, C + 12, GRADE + 24, 5, 18, timber, ironHex, boneHex, glassSpecs);
  carveThickTimberWindow(g, 'right', B, C + 38, GRADE + 24, 5, 18, timber, ironHex, boneHex, glassSpecs);
  carveThickTimberWindow(g, 'right', B, C + 12, GRADE + 48, 5, 10, timber, ironHex, boneHex, glassSpecs);
  carveThickTimberWindow(g, 'right', B, C + 38, GRADE + 48, 5, 10, timber, ironHex, boneHex, glassSpecs);

  // ---------------------------------------------------------------------------
  // 6. OUTDOOR PELT DRYING RACKS ON LEFT, RIGHT & FRONT FLANKS (Solid to gy = 0)
  // ---------------------------------------------------------------------------
  // Left exterior pelt drying racks (along Z)
  drawPeltDryingRack(g, A - 11, SPLIT_Z + 6, true, timber, basaltDark, furWolf, boneHex, ironHex);
  drawPeltDryingRack(g, A - 10, C + 14, true, timber, basaltDark, furCrimson, boneHex, ironHex);
  // Right exterior pelt drying racks (along Z)
  drawPeltDryingRack(g, B + 11, SPLIT_Z + 6, true, timber, basaltDark, furBear, boneHex, ironHex);
  drawPeltDryingRack(g, B + 10, C + 14, true, timber, basaltDark, furBoar, boneHex, ironHex);

  // ---------------------------------------------------------------------------
  // 7. STITCHED RAWHIDE PITCHED CANOPY ROOF, HORNED RAFTERS & RIDGE VENT
  // ---------------------------------------------------------------------------
  const roofOverhangX = 12;
  const roofOverhangZ = 10;
  const roofMinZ = C - roofOverhangZ;
  const roofMaxZ = D + roofOverhangZ;
  const roofMidZ = Math.floor((roofMinZ + roofMaxZ) / 2); // 76
  const roofHalfSpan = Math.floor((roofMaxZ - roofMinZ) / 2); // 58
  const ridgePeakY = PLATE + 34;

  // Timber ceiling joists inside rear room & front open trusses
  for (let rx = A; rx <= B; rx += 16) {
    g.box(rx - 1, PLATE - 2, C, rx + 1, PLATE + 1, D, timber);
  }

  // Sweeping Orcish pitched rawhide roof (sloping along Z, slightly concave curve)
  for (let gz = roofMinZ; gz <= roofMaxZ; gz += 1) {
    const dist = Math.abs(gz - roofMidZ);
    const t = Math.min(1, dist / roofHalfSpan);
    // Subtle saddle-curve profile typical of tensioned hide canopies
    const ySurf = Math.round(ridgePeakY - Math.pow(t, 0.86) * (ridgePeakY - PLATE));
    const isRidgeBand = dist <= 5;
    const matFn = isRidgeBand ? hideRidge : hideRoof;
    g.box(A - roofOverhangX, ySurf, gz, B + roofOverhangX, ySurf + 3, gz, matFn);
    // Heavy exposed timber purlins every 14 cells along slope
    if (dist % 14 === 0 && dist > 0) {
      g.box(A - roofOverhangX - 2, ySurf - 2, gz - 1, B + roofOverhangX + 2, ySurf, gz + 1, timber);
    }
  }

  // Heavy ridgepole beam & horn-tipped ridge finials
  g.box(A - roofOverhangX - 4, ridgePeakY + 1, roofMidZ - 2, B + roofOverhangX + 4, ridgePeakY + 5, roofMidZ + 2, timber);
  // Crossed giant beast horns at left & right ridge ends
  drawCurvedTusk(g, A - roofOverhangX - 2, ridgePeakY + 3, roofMidZ - 2, -10, 14, -8, 12, 2, 1, boneHex);
  drawCurvedTusk(g, A - roofOverhangX - 2, ridgePeakY + 3, roofMidZ + 2, -10, 14, 8, 12, 2, 1, boneHex);
  drawCurvedTusk(g, B + roofOverhangX + 2, ridgePeakY + 3, roofMidZ - 2, 10, 14, -8, 12, 2, 1, boneHex);
  drawCurvedTusk(g, B + roofOverhangX + 2, ridgePeakY + 3, roofMidZ + 2, 10, 14, 8, 12, 2, 1, boneHex);

  // Left & Right timber-framed gable infill walls + upper gable windows (+2 panes -> 16 total)
  for (let gz = C + 2; gz <= D - 2; gz += 1) {
    const dist = Math.abs(gz - roofMidZ);
    const t = Math.min(1, dist / roofHalfSpan);
    const ySurf = Math.round(ridgePeakY - Math.pow(t, 0.86) * (ridgePeakY - PLATE));
    if (ySurf > PLATE + 2) {
      g.box(A, PLATE + 1, gz, A + 3, ySurf, gz, timberLight);
      g.box(B - 3, PLATE + 1, gz, B, ySurf, gz, timberLight);
    }
  }
  // Carve left & right gable windows centered at roofMidZ
  carveThickTimberWindow(g, 'left', A, roofMidZ, PLATE + 6, 7, 12, timber, ironHex, boneHex, glassSpecs);
  carveThickTimberWindow(g, 'right', B, roofMidZ, PLATE + 6, 7, 12, timber, ironHex, boneHex, glassSpecs);

  // Heavy exposed gable bargeboards on left & right gables
  for (let gz = roofMinZ; gz <= roofMaxZ; gz += 1) {
    const dist = Math.abs(gz - roofMidZ);
    const t = Math.min(1, dist / roofHalfSpan);
    const ySurf = Math.round(ridgePeakY - Math.pow(t, 0.86) * (ridgePeakY - PLATE));
    g.box(A - roofOverhangX, ySurf - 1, gz, A - roofOverhangX + 2, ySurf + 3, gz, timber);
    g.box(B + roofOverhangX - 2, ySurf - 1, gz, B + roofOverhangX, ySurf + 3, gz, timber);
  }

  // Front projecting hide market canopy valance over front steps
  for (let gz = D + 4; gz <= D + 14; gz += 1) {
    const drop = Math.floor((gz - (D + 4)) * 0.55);
    g.box(MID - 28, PLATE - 2 - drop, gz, MID + 28, PLATE - drop, gz, hideRidge);
  }
  // Angled strut braces supporting front canopy
  for (const sx of [MID - 26, MID + 26]) {
    for (let s = 0; s <= 10; s += 1) {
      g.box(sx - 1, PLATE - 14 + s, D + 2 + s, sx + 1, PLATE - 12 + s, D + 3 + s, timber);
    }
  }

  // ---------------------------------------------------------------------------
  // 8. WALKABLE INTERIOR FURNISHINGS (Rear Counting Room + Front Bazaar Aisle)
  // ---------------------------------------------------------------------------
  // Rear counting room settlement desk & iron strongbox (x = A+12..A+34, z = C+8..C+20)
  g.box(A + 12, GRADE + 1, C + 8, A + 34, GRADE + 14, C + 18, timber);
  g.box(A + 11, GRADE + 15, C + 7, A + 35, GRADE + 16, C + 19, timberLight);
  // Iron coin strongbox on desk
  g.box(A + 16, GRADE + 17, C + 10, A + 24, GRADE + 22, C + 15, ironHex, 'forged_metal');
  g.box(A + 19, GRADE + 19, C + 15, A + 21, GRADE + 20, C + 16, brassHex, 'forged_metal');
  // Wooden stool
  g.box(A + 20, GRADE + 1, C + 22, A + 26, GRADE + 9, C + 28, timberLight);

  // Rear storage shelves stacked with cured fur bundles (x = B-40..B-10, z = C+5..C+14)
  g.box(B - 40, GRADE + 1, C + 5, B - 10, GRADE + 38, C + 13, timber);
  g.clearBox(B - 38, GRADE + 4, C + 6, B - 12, GRADE + 16, C + 14);
  g.clearBox(B - 38, GRADE + 20, C + 6, B - 12, GRADE + 34, C + 14);
  drawRolledPelt(g, B - 36, GRADE + 5, C + 7, 10, 6, furWolf, strapHex);
  drawRolledPelt(g, B - 24, GRADE + 5, C + 7, 10, 6, furBear, strapHex);
  drawRolledPelt(g, B - 36, GRADE + 21, C + 7, 10, 6, furCrimson, strapHex);
  drawRolledPelt(g, B - 24, GRADE + 21, C + 7, 10, 6, furBoar, strapHex);

  // ---------------------------------------------------------------------------
  // 9. HANGING BONE WARM-GLOW LANTERNS (emissive_lamp)
  // ---------------------------------------------------------------------------
  // Front entry flanking lanterns (2)
  drawBoneLantern(g, MID - 22, PLATE - 4, D + 8, ironHex, boneHex, lampHex);
  drawBoneLantern(g, MID + 22, PLATE - 4, D + 8, ironHex, boneHex, lampHex);
  // Side pelt-rack eaves lanterns (2)
  drawBoneLantern(g, A - 8, PLATE - 4, midSideZ, ironHex, boneHex, lampHex);
  drawBoneLantern(g, B + 8, PLATE - 4, midSideZ, ironHex, boneHex, lampHex);
  // Rear eaves lanterns (2)
  drawBoneLantern(g, A + 28, PLATE - 4, C - 6, ironHex, boneHex, lampHex);
  drawBoneLantern(g, B - 28, PLATE - 4, C - 6, ironHex, boneHex, lampHex);
  // Interior bazaar & counting room ceiling lanterns (2)
  drawBoneLantern(g, MID, PLATE - 4, SPLIT_Z + 18, ironHex, boneHex, lampHex);
  drawBoneLantern(g, MID, PLATE - 4, C + 24, ironHex, boneHex, lampHex);

  // ---------------------------------------------------------------------------
  // 10. GLASS PANES & DYED HIDE / TRIBAL BANNER CLOTH PARTS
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
        tint: 0xd8cdb0,
        opacity: 0.42,
      });
    }),
  );

  // 14 dyed hide drapes & tribal bazaar banners (clothParts >= 12)
  const clothParts = Object.freeze([
    // Front canopy & flanking dyed pelt drapes (4)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 16), mapper.toY(PLATE - 8), mapper.toZ(D + 5)]),
      size: Object.freeze([1.25, 1.85]),
      tint: 0x9e2d24,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 16), mapper.toY(PLATE - 8), mapper.toZ(D + 5)]),
      size: Object.freeze([1.25, 1.85]),
      tint: 0xc8862e,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 4), mapper.toY(PLATE - 14), mapper.toZ(D + 6)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0x3e5e3c,
      pin: 'top',
      amplitude: 0.16,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 4), mapper.toY(PLATE - 14), mapper.toZ(D + 6)]),
      size: Object.freeze([0.85, 2.2]),
      tint: 0x3e5e3c,
      pin: 'top',
      amplitude: 0.16,
      phase: 2.1,
    }),
    // Front central signboard flanking tribal pennants (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 18), mapper.toY(PLATE - 10), mapper.toZ(D + 11)]),
      size: Object.freeze([0.7, 1.6]),
      tint: 0xb8986c,
      pin: 'top',
      amplitude: 0.18,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 18), mapper.toY(PLATE - 10), mapper.toZ(D + 11)]),
      size: Object.freeze([0.7, 1.6]),
      tint: 0xb8986c,
      pin: 'top',
      amplitude: 0.18,
      phase: 1.7,
    }),
    // Left side pelt drying drapes & tribal banner (3)
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 12), mapper.toY(GRADE + 32), mapper.toZ(SPLIT_Z + 17)]),
      size: Object.freeze([1.15, 1.45]),
      tint: 0x8e3b24,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 11), mapper.toY(GRADE + 32), mapper.toZ(C + 25)]),
      size: Object.freeze([1.15, 1.45]),
      tint: 0xc8862e,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 6), mapper.toY(PLATE - 8), mapper.toZ(D - 8)]),
      size: Object.freeze([0.9, 1.9]),
      tint: 0x9e2d24,
      pin: 'top',
      amplitude: 0.15,
      phase: 1.4,
    }),
    // Right side pelt drying drapes & tribal banner (3)
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 12), mapper.toY(GRADE + 32), mapper.toZ(SPLIT_Z + 17)]),
      size: Object.freeze([1.15, 1.45]),
      tint: 0x3a4659,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 11), mapper.toY(GRADE + 32), mapper.toZ(C + 25)]),
      size: Object.freeze([1.15, 1.45]),
      tint: 0x9e2d24,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.8,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 6), mapper.toY(PLATE - 8), mapper.toZ(D - 8)]),
      size: Object.freeze([0.9, 1.9]),
      tint: 0xc8862e,
      pin: 'top',
      amplitude: 0.15,
      phase: 2.6,
    }),
    // Rear tribal totem banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 28), mapper.toY(PLATE - 10), mapper.toZ(C - 7)]),
      size: Object.freeze([0.95, 1.85]),
      tint: 0x9e2d24,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 28), mapper.toY(PLATE - 10), mapper.toZ(C - 7)]),
      size: Object.freeze([0.95, 1.85]),
      tint: 0xc8862e,
      pin: 'top',
      amplitude: 0.14,
      phase: 2.0,
    }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const foundationMeta = Object.freeze({
    gradeCells: GRADE,
    minY: +(-(GRADE * VS)).toFixed(5),
    solidToGy0: true,
  });

  const extra = {
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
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
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.725},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.05,"y":0,"z":0.1688},"yaw":3.1416},"contactLocal":{"position":{"x":-1.05,"y":0,"z":-0.5812},"yaw":3.1416},"exitLocal":{"position":{"x":-1.05,"y":0,"z":0.1688},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.05,"y":0,"z":0.0025},"yaw":3.1416},"contactLocal":{"position":{"x":1.05,"y":0,"z":-0.6975},"yaw":3.1416},"exitLocal":{"position":{"x":1.05,"y":0,"z":0.0025},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.725]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.05,0,-0.5812],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.05,0,-0.6975],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.8,8.8,8.55],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.128,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.824,"z":0,"hx":1.976,"hz":2.945,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.016,"z":0,"hx":1.784,"hz":2.945,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.836,0,0],[1.124,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.824,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.016,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.128,"z":0,"hx":1.672,"hz":2.945,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.712,"z":0,"hx":2.088,"hz":2.945,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.292,0,0],[0.668,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.128,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.712,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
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
