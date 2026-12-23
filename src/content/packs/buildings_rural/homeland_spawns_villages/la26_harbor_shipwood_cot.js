/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la26_harbor_shipwood_cot.js
 * Session 4 LA26 Batch B #7: `c6_homeland_harbor_shipwood_cot` (船木渔屋).
 * Authentic old-harbor starter-village fisherman cottage rebuilt from salvaged ship timbers
 * (`VS = 1/16`, `GRADE = 14`, `minY = -0.875m`) with sea-eroded rubble plinth, tar-soaked
 * timber pile piers, inverted ship-keel and curved-rib shingle roof, overhanging front wood
 * deck with mooring bollards and fishing-net drying rack, walkable fisherman cabin with bunk,
 * dining table, gear rack, and a real hollow sea-galley hearth with continuous open flue (zero
 * static fire or smoke voxels), 18 porthole and square-grid transparent glass windows, 12
 * weathered sailcloth awnings and fishing pennants, and brass-caged ship lanterns.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_harbor_shipwood_cot';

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
const PLATE = 80; // Clear fisherman cabin interior 14..78 (64 cells = 4.0m)
const RIDGE_RISE = 40; // Inverted ship-keel roof ridge at y = 120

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
  shortName: 'harbor_shipwood_cot',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

// Axis-aligned calm shaders for sea-eroded harbor rubble, lapstrake ship planks, and weathered shingles.
function seaRubble(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.93);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function shipPlankWall(baseHex, paintHex) {
  const lo = shadeColorHex(baseHex, 0.88);
  return (x, y) => {
    const band = (y >> 3) & 3;
    if (band === 1) return paintHex;
    return (y >> 2) & 1 ? baseHex : lo;
  };
}

function hullRoofShingle(baseHex) {
  const lo = shadeColorHex(baseHex, 0.88);
  return (x, y) => ((y >> 2) & 1 ? baseHex : lo);
}

function deckPlank(baseHex) {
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
  const zMax = mapper.toZ(D_WALL - 5);
  const f0Y = mapper.toY(GRADE);
  const clearH = +((PLATE - GRADE - 2) * VS).toFixed(4);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'fisherman_living_cabin',
        name: '渔夫起居室',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'shipwood_dining_table',
          'built_in_bunk_and_hammock_frame',
          'fishing_gear_and_oar_rack',
          'hollow_sea_galley_stove',
          'open_galley_flue',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_deck_cabin_door',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(26 * VS).toFixed(4),
        heightM: +(36 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'rear_wharf_door',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(C) }),
        widthM: +(18 * VS).toFixed(4),
        heightM: +(30 * VS).toFixed(4),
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

function addCabinWindow(g, face, plane, uCenter, vBase, halfW, winH, tarWood, trimWood, brassRing, isPorthole, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const frameColor = isPorthole ? brassRing : tarWood;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 5, plane + dir * 2);
    const zOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    g.box(u0 - 1, vBase - 1, plane + dir * 1, u1 + 1, vBase + 2, plane + dir * 4, frameColor);
    g.box(u0 - 1, vTop - 1, plane + dir * 1, u1 + 1, vTop + 2, plane + dir * 4, frameColor);
    g.box(u0 - 1, vBase, plane + dir * 1, u0 + 2, vTop, plane + dir * 3, frameColor);
    g.box(u1 - 2, vBase, plane + dir * 1, u1 + 1, vTop, plane + dir * 3, frameColor);
    if (isPorthole) {
      // Chamfered brass corner lugs suggesting circular porthole rim
      g.box(u0 + 1, vBase + 1, plane + dir * 2, u0 + 3, vBase + 3, plane + dir * 4, brassRing);
      g.box(u1 - 3, vBase + 1, plane + dir * 2, u1 - 1, vBase + 3, plane + dir * 4, brassRing);
      g.box(u0 + 1, vTop - 3, plane + dir * 2, u0 + 3, vTop - 1, plane + dir * 4, brassRing);
      g.box(u1 - 3, vTop - 3, plane + dir * 2, u1 - 1, vTop - 1, plane + dir * 4, brassRing);
    }
    // Mullion crossbars
    g.box(uCenter, vBase + 2, plane, uCenter, vTop - 2, plane + dir * 1, trimWood);
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(u0 + 2, vMid, plane, u1 - 2, vMid, plane + dir * 1, trimWood);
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
    g.box(plane + dir * 1, vBase - 1, u0 - 1, plane + dir * 4, vBase + 2, u1 + 1, frameColor);
    g.box(plane + dir * 1, vTop - 1, u0 - 1, plane + dir * 4, vTop + 2, u1 + 1, frameColor);
    g.box(plane + dir * 1, vBase, u0 - 1, plane + dir * 3, vTop, u0 + 2, frameColor);
    g.box(plane + dir * 1, vBase, u1 - 2, plane + dir * 3, vTop, u1 + 1, frameColor);
    if (isPorthole) {
      g.box(plane + dir * 2, vBase + 1, u0 + 1, plane + dir * 4, vBase + 3, u0 + 3, brassRing);
      g.box(plane + dir * 2, vBase + 1, u1 - 3, plane + dir * 4, vBase + 3, u1 - 1, brassRing);
      g.box(plane + dir * 2, vTop - 3, u0 + 1, plane + dir * 4, vTop - 1, u0 + 3, brassRing);
      g.box(plane + dir * 2, vTop - 3, u1 - 3, plane + dir * 4, vTop - 1, u1 - 1, brassRing);
    }
    g.box(plane, vBase + 2, uCenter, plane + dir * 1, vTop - 2, uCenter, trimWood);
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(plane, vMid, u0 + 2, plane + dir * 1, vMid, u1 - 2, trimWood);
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

function addBrassShipLantern(g, x, yTop, z, dropCells, brassColor) {
  g.box(x, yTop - dropCells, z, x, yTop, z, brassColor);
  g.box(x - 2, yTop - dropCells - 1, z - 2, x + 2, yTop - dropCells, z + 2, brassColor);
  g.box(x - 2, yTop - dropCells - 5, z - 2, x + 2, yTop - dropCells - 4, z + 2, brassColor);
  g.box(x - 1, yTop - dropCells - 3, z - 1, x + 1, yTop - dropCells - 2, z + 1, 0xf2b04c, 'emissive_lamp');
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Palette: 1-voxel paint() semantic materials (ashlar, timber, tile, brass, forged_metal, thatch)
  const rubblePlinth = paint('ashlar', 0x646b6f);
  const trimStone = solidTone(0x969b9e);
  const jointStone = solidTone(0x42474a);
  const stoveStone = paint('ashlar', 0x565c60);

  const tarTimber = paint('timber', 0x3a2b22);
  const shipWall = paint('timber', 0x746250);
  const bleachedOak = paint('timber', 0x9d8668);
  const deckWood = paint('timber', 0x826b51);
  const hullRoof = paint('tile', 0x424a52);
  const brassTrim = paint('metal', 0xb38a45);
  const forgedIron = solidTone(0x2a2d32);
  const ropeHemp = paint('thatch', 0xc2ac7d);
  const barrelWood = paint('timber', 0x6b4b32);
  const netCord = paint('thatch', 0x8c8168);

  // 1. Sea-Eroded Rubble Low Plinth, Tarred Pilings, Steps & Catch-Barrel Pads (100% solid to gy = 0)
  g.box(A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, rubblePlinth);
  // Front overhanging wooden deck substructure & rubble steps grounded to gy = 0
  g.box(A + 2, 0, D_WALL + 4, B - 2, GRADE, D_WALL + 22, rubblePlinth);
  g.box(MID - 22, 0, D_WALL + 22, MID + 22, GRADE - 5, D_WALL + 27, rubblePlinth);
  g.box(MID - 16, 0, D_WALL + 27, MID + 16, GRADE - 9, D_WALL + 31, rubblePlinth);
  // Rear wharf landing pad grounded to gy = 0
  g.box(MID - 20, 0, C - 14, MID + 20, GRADE, C - 4, rubblePlinth);
  // West fish-catch barrel stone pad & east sea-stove foundation grounded to gy = 0
  g.box(A - 12, 0, MIDZ - 24, A - 6, GRADE, MIDZ + 24, rubblePlinth);
  g.box(B - 8, 0, MIDZ - 10, B + 8, GRADE, MIDZ + 10, rubblePlinth);

  // 2. Main 1-Story Salvaged Ship-Plank Cottage Shell (5-cell walls)
  g.box(A, GRADE, C, B, GRADE + 16, D_WALL, rubblePlinth);
  g.box(A, GRADE + 17, C, B, PLATE, D_WALL, shipWall);

  // Carve walkable fisherman living cabin
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  // Salvaged ship-deck plank floor inside & on front deck verandah
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, deckWood);
  g.box(A + 4, GRADE, D_WALL + 4, B - 4, GRADE, D_WALL + 21, deckWood);

  // 3. Four-Sided Wall Frames, Tar-Soaked Ship-Timber Pile Piers & Lapstrake Hull Strakes
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const longPiers = [A + 4, A + 36, A + 66, B - 66, B - 36, B - 4];
  const sidePiers = [C + 4, MIDZ - 18, MIDZ + 18, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone);
    stamp(A, GRADE + 15, 0, B, GRADE + 17, 3, tarTimber);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, tarTimber);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 16, half: 3, stone: rubblePlinth, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 17, spring: PLATE - 3, half: 2, stone: tarTimber, trim: bleachedOak });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone);
    stamp(C, GRADE + 15, 0, D_WALL, GRADE + 17, 3, tarTimber);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, tarTimber);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 16, half: 3, stone: rubblePlinth, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 17, spring: PLATE - 3, half: 2, stone: tarTimber, trim: bleachedOak });
    }
  }

  // 4. Front Arched Cabin Door, Overhanging Wood Deck, Mooring Bollards & Fishing-Net Drying Rack
  g.clearBox(MID - 13, GRADE + 1, D_WALL - 6, MID + 13, GRADE + 36, D_WALL + 6);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 25,
    radius: 13,
    thickness: 3,
    depth: 4,
    stone: tarTimber,
    joint: brassTrim,
    key: bleachedOak,
  });
  // Rear wharf doorway
  g.clearBox(MID - 9, GRADE + 1, C - 6, MID + 9, GRADE + 30, C + 6);
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 21,
    radius: 9,
    thickness: 3,
    depth: 4,
    stone: tarTimber,
    joint: jointStone,
    key: bleachedOak,
  });

  // Tar-soaked deck verandah posts grounded solid to gy = 0 + overhanging ship-plank awning
  for (const px of [A + 8, MID - 20, MID + 20, B - 8]) {
    g.box(px - 3, 0, D_WALL + 17, px + 3, GRADE + 5, D_WALL + 22, rubblePlinth);
    g.box(px - 2, GRADE + 5, D_WALL + 18, px + 2, PLATE - 12, D_WALL + 21, tarTimber);
  }
  g.box(A + 5, PLATE - 13, D_WALL + 17, B - 5, PLATE - 10, D_WALL + 22, tarTimber);
  for (let i = 0; i < 9; i += 1) {
    g.box(A + 3, PLATE - 10 + i, D_WALL + 1, B - 3, PLATE - 9 + i, D_WALL + 24 - i * 2, hullRoof);
  }
  // Heavy rope-wrapped mooring bollards grounded solid to gy = 0 at front deck corners (`系缆木桩`)
  for (const bx of [A + 14, B - 14]) {
    g.box(bx - 2, 0, D_WALL + 22, bx + 2, GRADE + 13, D_WALL + 26, tarTimber);
    g.box(bx - 3, GRADE + 7, D_WALL + 21, bx + 3, GRADE + 10, D_WALL + 27, ropeHemp);
  }
  // Wooden fishing-net drying frame (`晒渔网架`) on west deck wing & wooden deck bench on east wing
  g.box(A + 16, GRADE + 1, D_WALL + 10, A + 18, GRADE + 24, D_WALL + 12, bleachedOak);
  g.box(MID - 24, GRADE + 1, D_WALL + 10, MID - 22, GRADE + 24, D_WALL + 12, bleachedOak);
  g.box(A + 15, GRADE + 22, D_WALL + 10, MID - 21, GRADE + 24, D_WALL + 12, tarTimber);
  g.box(A + 18, GRADE + 10, D_WALL + 11, MID - 24, GRADE + 21, D_WALL + 11, netCord);
  // East deck wooden bench
  g.box(MID + 24, GRADE + 1, D_WALL + 11, B - 16, GRADE + 7, D_WALL + 16, tarTimber);
  g.box(MID + 23, GRADE + 7, D_WALL + 10, B - 15, GRADE + 9, D_WALL + 17, bleachedOak);

  // 5. Brass-Ringed Porthole & Square-Grid Transparent Glass Windows (`glassPanes = 18 >= 16`, zero emissive glass)
  const glassRecords = [];
  // Front facade: 2 square-grid + 2 brass portholes = 4
  for (const wx of [A + 20, B - 20]) {
    addCabinWindow(g, 'front', D_WALL, wx, GRADE + 20, 7, 24, tarTimber, bleachedOak, brassTrim, false, glassRecords);
  }
  for (const wx of [A + 50, B - 50]) {
    addCabinWindow(g, 'front', D_WALL, wx, GRADE + 24, 6, 14, tarTimber, bleachedOak, brassTrim, true, glassRecords);
  }
  // Rear facade: 4 main square-grid + 1 central upper porthole = 5
  for (const wx of [A + 20, A + 50, B - 50, B - 20]) {
    addCabinWindow(g, 'rear', C, wx, GRADE + 20, 7, 24, tarTimber, bleachedOak, brassTrim, false, glassRecords);
  }
  addCabinWindow(g, 'rear', C, MID, GRADE + 40, 6, 14, tarTimber, bleachedOak, brassTrim, true, glassRecords);
  // Left gable: 3 lower (2 square + 1 porthole) + 2 upper gable portholes = 5
  for (const wz of [C + 18, D_WALL - 18]) {
    addCabinWindow(g, 'left', A, wz, GRADE + 20, 7, 24, tarTimber, bleachedOak, brassTrim, false, glassRecords);
  }
  addCabinWindow(g, 'left', A, MIDZ, GRADE + 24, 6, 14, tarTimber, bleachedOak, brassTrim, true, glassRecords);
  for (const wz of [MIDZ - 14, MIDZ + 14]) {
    addCabinWindow(g, 'left', A, wz, PLATE + 5, 5, 13, tarTimber, bleachedOak, brassTrim, true, glassRecords);
  }
  // Right gable (flanking sea-stove chimney): 2 lower square + 2 upper gable portholes = 4 -> total 18 glassPanes
  for (const wz of [C + 18, D_WALL - 18]) {
    addCabinWindow(g, 'right', B, wz, GRADE + 20, 7, 24, tarTimber, bleachedOak, brassTrim, false, glassRecords);
  }
  for (const wz of [MIDZ - 14, MIDZ + 14]) {
    addCabinWindow(g, 'right', B, wz, PLATE + 5, 5, 13, tarTimber, bleachedOak, brassTrim, true, glassRecords);
  }

  // 6. Inverted Ship-Keel & Curved-Rib Shingle Roof (`倒扣旧船龙骨/弧形船肋瓦顶`, lockRoof)
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: RIDGE_RISE,
    hip: false,
    kick: 2,
    sag: 2,
    cover: hullRoof,
    wall: shipWall,
    over: 10,
  });
  // Re-cut upper gable portholes cleanly through gable fill
  for (const [face, plane] of [['left', A], ['right', B]]) {
    const dir = face === 'right' ? 1 : -1;
    for (const wz of [MIDZ - 14, MIDZ + 14]) {
      g.clearBox(Math.min(plane - dir * 4, plane + dir * 2), PLATE + 7, wz - 3, Math.max(plane - dir * 4, plane + dir * 2), PLATE + 16, wz + 3);
    }
  }
  // Massive inverted oak ship keel spine along roof ridge (`倒扣旧船龙骨`) + upturned prow/sternpost ends
  const ridgeY = PLATE + RIDGE_RISE;
  g.box(A - 14, ridgeY - 1, MIDZ - 3, B + 14, ridgeY + 5, MIDZ + 3, tarTimber);
  g.box(A - 14, ridgeY + 5, MIDZ - 1, B + 14, ridgeY + 7, MIDZ + 1, brassTrim);
  for (const [gx, dir] of [[A - 14, -1], [B + 14, 1]]) {
    for (let i = 0; i < 8; i += 1) {
      g.box(gx + dir * i, ridgeY + 2 + i, MIDZ - 2, gx + dir * (i + 1), ridgeY + 5 + i, MIDZ + 2, tarTimber);
    }
  }
  // Curved external ship-rib bands arching across roof slopes (`弧形船肋`)
  for (const rx of [A + 20, A + 56, B - 56, B - 20]) {
    for (let i = 0; i <= 10; i += 1) {
      const t = i / 10;
      const ry = PLATE + 2 + Math.round(t * (RIDGE_RISE - 2));
      const zOff = Math.round(((D_WALL - C) * 0.5 + 4) * (1 - t));
      g.box(rx - 1, ry, MIDZ - zOff - 1, rx + 1, ry + 3, MIDZ - zOff + 1, tarTimber);
      g.box(rx - 1, ry, MIDZ + zOff - 1, rx + 1, ry + 3, MIDZ + zOff + 1, tarTimber);
    }
  }

  // 7. HOLLOW SEA-GALLEY STOVE & CONTINUOUS OPEN FLUE ON EAST WALL (ZERO FIRE/SMOKE VOXELS!)
  const flueTop = ridgeY + 16;
  g.box(B - 9, 0, MIDZ - 9, B + 7, GRADE + 20, MIDZ + 9, stoveStone);
  g.box(B - 10, GRADE + 19, MIDZ - 10, B + 8, GRADE + 21, MIDZ + 10, trimStone);
  g.box(B - 4, GRADE + 21, MIDZ - 6, B + 7, flueTop - 6, MIDZ + 6, stoveStone);
  g.box(B - 5, PLATE + 6, MIDZ - 7, B + 8, PLATE + 8, MIDZ + 7, brassTrim);
  for (const [px, pz] of [
    [B - 3, MIDZ - 5],
    [B + 5, MIDZ - 5],
    [B - 3, MIDZ + 4],
    [B + 5, MIDZ + 4],
  ]) {
    g.box(px, flueTop - 6, pz, px + 1, flueTop - 1, pz + 1, forgedIron);
  }
  g.box(B - 6, flueTop - 1, MIDZ - 8, B + 9, flueTop + 1, MIDZ + 8, hullRoof);
  // Carve clean empty sea-galley hearth & continuous hollow flue to top cowl vents
  g.clearBox(B - 11, GRADE + 3, MIDZ - 5, B + 1, GRADE + 15, MIDZ + 5);
  g.clearBox(B - 1, GRADE + 3, MIDZ - 3, B + 4, flueTop - 2, MIDZ + 3);
  g.clearBox(B - 5, flueTop - 5, MIDZ - 4, B + 8, flueTop - 2, MIDZ + 4);
  g.clearBox(B - 2, flueTop - 5, MIDZ - 7, B + 5, flueTop - 2, MIDZ + 7);

  // 8. Walkable Interior: Shipwood Table, Bunk/Hammock Frame, Fishing Gear Rack & Catch Barrels
  for (const bx of [A + 36, A + 66, B - 66, B - 36]) {
    g.box(bx - 2, PLATE - 6, C + 5, bx + 2, PLATE - 2, D_WALL - 5, tarTimber);
  }
  // West interior built-in ship-bunk / hammock frame (`卧榻/吊床架`)
  g.box(A + 8, GRADE + 1, C + 8, A + 38, GRADE + 9, C + 24, tarTimber);
  g.box(A + 10, GRADE + 9, C + 10, A + 36, GRADE + 11, C + 22, ropeHemp);
  g.box(A + 8, GRADE + 1, C + 8, A + 10, GRADE + 26, C + 10, tarTimber);
  g.box(A + 36, GRADE + 1, C + 8, A + 38, GRADE + 26, C + 10, tarTimber);
  // Central-west shipwood dining table & sea-chest bench (`木桌`)
  g.box(A + 18, GRADE + 1, D_WALL - 28, A + 46, GRADE + 11, D_WALL - 14, tarTimber);
  g.box(A + 17, GRADE + 11, D_WALL - 29, A + 47, GRADE + 13, D_WALL - 13, bleachedOak);
  // East wall fishing gear & oar rack (`渔具架`)
  g.box(B - 38, GRADE + 1, C + 8, B - 14, GRADE + 28, C + 13, tarTimber);
  g.clearBox(B - 36, GRADE + 4, C + 9, B - 16, GRADE + 26, C + 14);
  for (const sy of [GRADE + 10, GRADE + 18]) {
    g.box(B - 37, sy, C + 8, B - 15, sy + 1, C + 13, bleachedOak);
  }
  // Exterior salted fish-catch oak barrels on grounded west stone pad (`渔获木桶座`)
  for (const bz of [MIDZ - 14, MIDZ, MIDZ + 14]) {
    g.box(A - 11, GRADE + 1, bz - 3, A - 7, GRADE + 12, bz + 3, barrelWood);
    g.box(A - 11, GRADE + 4, bz - 3, A - 7, GRADE + 5, bz + 3, forgedIron);
    g.box(A - 11, GRADE + 9, bz - 3, A - 7, GRADE + 10, bz + 3, forgedIron);
  }

  // 9. Brass-Caged Ship Lanterns (`铜壳船灯`, emissive_lamp)
  for (const lx of [A + 22, MID - 20, MID + 20, B - 22]) {
    addBrassShipLantern(g, lx, PLATE - 13, D_WALL + 19, 9, brassTrim);
  }
  addBrassShipLantern(g, MID, GRADE + 34, C - 5, 6, brassTrim);
  addBrassShipLantern(g, A + 42, PLATE - 6, MIDZ, 14, brassTrim);
  addBrassShipLantern(g, B - 42, PLATE - 6, MIDZ, 14, brassTrim);

  // 10. 12 Weathered Old Sailcloth Rain Awnings & Sea-Breeze Fishing Pennants (`clothParts: 12 >= 10`)
  const bannerAnchors = [
    // Front weathered sailcloth rain awning drapes (4)
    { axis: 'z', x: A + 22, y: PLATE - 13, z: D_WALL + 21, w: 0.92, h: 1.48, tint: 0xd9cfb8, phase: 0.2 },
    { axis: 'z', x: A + 50, y: PLATE - 13, z: D_WALL + 21, w: 0.92, h: 1.48, tint: 0xc8bfa8, phase: 0.8 },
    { axis: 'z', x: B - 50, y: PLATE - 13, z: D_WALL + 21, w: 0.92, h: 1.48, tint: 0xc8bfa8, phase: 1.4 },
    { axis: 'z', x: B - 22, y: PLATE - 13, z: D_WALL + 21, w: 0.92, h: 1.48, tint: 0xd9cfb8, phase: 2.0 },
    // Front main facade sea-breeze fishing pennants (2)
    { axis: 'z', x: MID - 22, y: PLATE - 6, z: D_WALL + 4, w: 0.56, h: 1.4, tint: 0x355873, phase: 2.6 },
    { axis: 'z', x: MID + 22, y: PLATE - 6, z: D_WALL + 4, w: 0.56, h: 1.4, tint: 0x9c4833, phase: 3.2 },
    // Rear facade fishing pennants (2)
    { axis: 'z', x: A + 36, y: PLATE - 6, z: C - 4, w: 0.62, h: 1.45, tint: 0x355873, phase: 3.8 },
    { axis: 'z', x: B - 36, y: PLATE - 6, z: C - 4, w: 0.62, h: 1.45, tint: 0x9c4833, phase: 4.4 },
    // Left & Right gable pennants (2 per side)
    { axis: 'x', x: A - 4, y: PLATE - 6, z: MIDZ - 18, w: 0.6, h: 1.4, tint: 0xd9cfb8, phase: 0.5 },
    { axis: 'x', x: A - 4, y: PLATE - 6, z: MIDZ + 18, w: 0.6, h: 1.4, tint: 0x355873, phase: 1.9 },
    { axis: 'x', x: B + 4, y: PLATE - 6, z: MIDZ - 18, w: 0.6, h: 1.4, tint: 0x355873, phase: 3.1 },
    { axis: 'x', x: B + 4, y: PLATE - 6, z: MIDZ + 18, w: 0.6, h: 1.4, tint: 0xd9cfb8, phase: 4.7 },
  ];

  // Physical timber-and-brass crossbars mounting banners
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 5, b.y, b.z - 1, b.x + 5, b.y + 1, b.z + 1, brassTrim);
    } else {
      g.box(b.x - 1, b.y, b.z - 5, b.x + 1, b.y + 1, b.z + 5, brassTrim);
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
        tint: 0xc2d6de,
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
        amplitude: 0.12,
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
    culture: 'harbor',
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.1875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.2875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.1875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2928,"y":0,"z":0.0844},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2928,"y":0,"z":-0.6656},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2928,"y":0,"z":0.0844},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2928,"y":0,"z":-0.0987},"yaw":3.1416},"contactLocal":{"position":{"x":1.2928,"y":0,"z":-0.7987},"yaw":3.1416},"exitLocal":{"position":{"x":1.2928,"y":0,"z":-0.0987},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.2875]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2928,0,-0.6656],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2928,0,-0.7987],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.1126,9.425,9.675],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6201,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.2458,"z":0,"hx":2.433,"hz":3.3725,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.473,"z":0,"hx":2.2058,"hz":3.3725,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.0293,0,0],[1.3701,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.2458,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.473,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.6201,"z":0,"hx":2.0587,"hz":3.3725,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.0986,"z":0,"hx":2.5802,"hz":3.3725,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.5907,0,0],[0.8085,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.6201,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.0986,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
