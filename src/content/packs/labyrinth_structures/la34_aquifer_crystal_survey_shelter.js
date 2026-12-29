/**
 * @file src/content/packs/labyrinth_structures/la34_aquifer_crystal_survey_shelter.js
 * Session 4 LA34 #10 - Aquifer Crystal Survey Shelter (`c1_lab_aquifer_crystal_survey_shelter`).
 *
 * V3 Mastercraft 1-story subterranean labyrinth expedition hearth shelter (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Grounded Cut-Stone Plinth, Stepped Buttress Piers, Damp-Proof Survey Terrace & Dry-Masonry Basin Base:
 *   100% solid down to gy = 0.
 * - Four-Facade Subterranean Stone & Ice-Crystal Relief: heavy ashlar masonry arches, iron-riveted tie beams,
 *   blue-ice crystal prism clusters, damp-proof eaves terrace, dry-masonry aquifer sampling stone trough
 *   registered in `spec.waterBasin` (zero static water voxels), expedition wind-canvas awnings & survey banners
 *   (`clothParts = 12`, pin top/left), thick iron-framed penetrating windows (`glassPanes = 18`), and warm
 *   expedition miner lanterns (`emissive_lamp`).
 * - Walkable Interior & Real Hollow Flue: survey drafting table, crystal specimen racks, and cast-iron warmth
 *   stove with hollow firebox and continuous unobstructed iron chimney flue registered in `facilities.hearths`
 *   (zero static flame or smoke voxels).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_aquifer_crystal_survey_shelter';

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready foundation depth
const PLATE = 78; // Vaulted stone eaves plate (64 cells = 4.0m)

// Main 1-story subterranean survey shelter envelope
const A = 26;
const B = 134;
const C = 28;
const D = 124;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 76

const GRID_W = 160;
const GRID_H = 134;
const GRID_D = 152;

const HALF_W = GRID_W / 2;
const HALF_D = GRID_D / 2;
const toWorldX = (gx) => +((gx - HALF_W) * VS).toFixed(5);
const toWorldY = (gy) => +((gy - GRADE) * VS).toFixed(5);
const toWorldZ = (gz) => +((gz - HALF_D) * VS).toFixed(5);

// Dry-masonry aquifer water-sampling trough coordinates (left flank, outside wall A)
const BASIN_X0 = A - 13; // 13
const BASIN_X1 = A - 3; // 23
const BASIN_Z0 = MID_Z - 14; // 62
const BASIN_Z1 = MID_Z + 14; // 90
const BASIN_FLOOR_GY = GRADE + 5; // 19
const BASIN_RIM_GY = GRADE + 15; // 29

// Interior expedition warmth stove & riveted iron chimney coordinates (rear-right)
const STOVE_X = B - 16; // 118
const STOVE_Z = C + 14; // 42
const CHIM_TOP_Y = PLATE + 44; // 122

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.0m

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
      id: 'aquifer_survey_hearth_hall',
      name: '冰晶蓄水层勘测暖炉主厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'expedition_survey_hall',
    }),
    Object.freeze({
      id: 'crystal_specimen_alcove',
      name: '晶石标本与水文记录室',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'hydrology_specimen_alcove',
    }),
  ]),
});

const waterBasinMeta = Object.freeze({
  id: 'aquifer_sampling_stone_trough',
  dryMasonryCavity: true,
  floorY: toWorldY(BASIN_FLOOR_GY),
  rimY: toWorldY(BASIN_RIM_GY),
  bounds: Object.freeze({
    minX: toWorldX(BASIN_X0 + 2),
    maxX: toWorldX(BASIN_X1 - 2),
    minZ: toWorldZ(BASIN_Z0 + 2),
    maxZ: toWorldZ(BASIN_Z1 - 2),
  }),
  outlet: Object.freeze([
    toWorldX(BASIN_X1),
    toWorldY(BASIN_RIM_GY + 1),
    toWorldZ(MID_Z),
  ]),
  spouts: Object.freeze([
    Object.freeze({
      position: Object.freeze([
        toWorldX(BASIN_X1),
        toWorldY(BASIN_RIM_GY + 1),
        toWorldZ(MID_Z - 6),
      ]),
      direction: Object.freeze([-1, -0.35, 0]),
    }),
    Object.freeze({
      position: Object.freeze([
        toWorldX(BASIN_X1),
        toWorldY(BASIN_RIM_GY + 1),
        toWorldZ(MID_Z + 6),
      ]),
      direction: Object.freeze([-1, -0.35, 0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'aquifer_crystal_survey_shelter',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
  waterBasin: waterBasinMeta,
});

function makeSubterraneanSlate(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.84);
  const frost = 0x7b98a8;
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x * 3 + z * 5 + course * 7) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    if (y <= GRADE + 6 && (((x * 11 + z * 7 + y) % 29) === 0)) return frost;
    return base(x, y, z);
  };
}

function makeCrystalPrism(baseHex, tipHex) {
  const lo = shadeColorHex(baseHex, 0.85);
  return (x, y, z) => {
    const facet = (((x + y * 2 + z) % 7) + 7) % 7;
    if (facet === 0) return tipHex;
    if (facet === 4) return lo;
    return baseHex;
  };
}

function makeRivetedIron(hex) {
  const rivet = shadeColorHex(hex, 1.18);
  const seam = shadeColorHex(hex, 0.78);
  return (x, y, z) => {
    if (y % 8 === 0) return seam;
    if (y % 8 === 4 && (((x + z) % 5) === 0)) return rivet;
    return hex;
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

function drawCrystalCluster(g, cx, baseY, cz, height, radius, crystalFn) {
  // Primary central tapered blue-ice crystal spire
  for (let dy = 0; dy <= height; dy += 1) {
    const r = Math.max(0, Math.round(radius * (1 - dy / (height + 2))));
    g.box(cx - r, baseY + dy, cz - r, cx + r, baseY + dy, cz + r, crystalFn, 'ice');
  }
  // Flanking angled prism shards
  const h2 = Math.max(4, Math.floor(height * 0.65));
  for (let dy = 0; dy <= h2; dy += 1) {
    const ox = Math.round(dy * 0.35);
    const r = dy < h2 - 2 ? 1 : 0;
    g.box(cx + radius + ox - r, baseY + dy, cz - r, cx + radius + ox + r, baseY + dy, cz + r, crystalFn, 'ice');
    g.box(cx - radius - ox - r, baseY + dy, cz + 1 - r, cx - radius - ox + r, baseY + dy, cz + 1 + r, crystalFn, 'ice');
  }
}

function drawMinerLantern(g, cx, topY, cz, ironHex, brassHex, lampHex) {
  g.box(cx, topY - 3, cz, cx, topY, cz, ironHex, 'forged_metal');
  g.box(cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, brassHex, 'forged_metal');
  g.box(cx - 1, topY - 10, cz - 1, cx + 1, topY - 6, cz + 1, lampHex, 'emissive_rune');
  g.box(cx - 2, topY - 11, cz - 2, cx + 2, topY - 11, cz + 2, ironHex, 'forged_metal');
}

function carveIronWindow(g, face, plane, uCenter, yBot, wHalf, hCells, stoneTrimFn, ironFn, glassSpecs) {
  const yTop = yBot + hCells;
  const yMid = yBot + Math.floor(hCells / 2);
  const isZFace = face === 'front' || face === 'rear';
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;

  const spanBox = (u0, y0, u1, y1, dIn, dOut, mat, kind = 'ashlar') => {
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

  // Carve penetrating opening through thick cut-stone wall
  const cA = plane - outSign * 6;
  const cB = plane + outSign * 3;
  const c0 = Math.min(cA, cB);
  const c1 = Math.max(cA, cB);
  if (isZFace) {
    g.clearBox(uCenter - wHalf, yBot, c0, uCenter + wHalf, yTop, c1);
  } else {
    g.clearBox(c0, yBot, uCenter - wHalf, c1, yTop, uCenter + wHalf);
  }

  // Heavy cut-stone sill & hood lintel
  spanBox(uCenter - wHalf - 3, yBot - 3, uCenter + wHalf + 3, yBot, 2, 4, stoneTrimFn);
  spanBox(uCenter - wHalf - 4, yTop, uCenter + wHalf + 4, yTop + 3, 2, 5, stoneTrimFn);
  // Thick riveted iron window jambs & cross-bars
  spanBox(uCenter - wHalf - 2, yBot, uCenter - wHalf, yTop, 2, 3, ironFn, 'forged_metal');
  spanBox(uCenter + wHalf, yBot, uCenter + wHalf + 2, yTop, 2, 3, ironFn, 'forged_metal');
  spanBox(uCenter, yBot, uCenter, yTop, 1, 2, ironFn, 'forged_metal');
  spanBox(uCenter - wHalf, yMid, uCenter + wHalf, yMid, 1, 2, ironFn, 'forged_metal');

  glassSpecs.push({
    face,
    cx: isZFace ? uCenter : plane,
    cy: yMid,
    cz: isZFace ? plane : uCenter,
    wCells: wHalf * 2,
    hCells,
  });
}


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'aquifer_sampling_stone_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 160,
    spillRimY: 0.9375,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'aquifer_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -3.875, y: 0.9375, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'aquifer_trough_spout_north',
        kind: 'inlet',
        localPos: Object.freeze({ x: -3.5625, y: 1.0, z: -0.375 }),
        normal: Object.freeze({ x: -1, y: -0.35, z: 0 }),
        radiusM: 0.05,
      }),
      Object.freeze({
        id: 'aquifer_trough_spout_south',
        kind: 'inlet',
        localPos: Object.freeze({ x: -3.5625, y: 1.0, z: 0.375 }),
        normal: Object.freeze({ x: -1, y: -0.35, z: 0 }),
        radiusM: 0.05,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_aquifer_shelter_entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'survey_shelter',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'aquifer_survey_station',
      kind: 'station',
      domain: 'aquifer_survey',
      socket: 'south_aquifer_shelter_entrance',
      at: Object.freeze([0, 0, 2.8]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.44,7.32,8.07],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"aquifer_survey_chamber","floorId":0,"floorY":0,"ceiling":3,"kind":"survey_shelter","x":0,"z":0,"hx":2.8,"hz":2.6}],"connectors":[],"targets":[{"id":"target_aquifer_survey","kind":"survey","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"aquifer_survey_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"aquifer_survey_chamber","floorId":0,"floorY":0,"ceiling":3,"kind":"survey_shelter","x":-1.2945,"z":0,"hx":1.5055,"hz":2.6},{"roomId":"aquifer_survey_chamber_alcove","floorId":0,"floorY":0,"ceiling":3,"kind":"alcove","x":1.6305,"z":0,"hx":1.1695,"hz":2.6}],"connectors":[{"id":"door_alt_aquifer_survey_chamber_alcove","kind":"doorway","from":"aquifer_survey_chamber","to":"aquifer_survey_chamber_alcove","points":[[-0.3912,0,0],[0.9288,0,0]]}],"targets":[{"id":"target_aquifer_survey","kind":"survey","at":[-1.2945,0,0]},{"id":"aquifer_survey_chamber_alcove_target","kind":"room","at":[1.6305,0,0]}],"parts":[{"id":"finish_trim","roomId":"aquifer_survey_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Subterranean Ice-Crystal Aquifer Expedition Palette
  const slate = makeSubterraneanSlate(0x46525c, 0x5f6e7a);
  const slateDark = makeSubterraneanSlate(0x323b44, 0x45505c);
  const stoneTrim = makeSubterraneanSlate(0x647482, 0x7e909e);
  const roofSlate = paint('tile', 0x364452);
  const ironFn = makeRivetedIron(0x353b42);
  const timber = paint('timber', 0x5c422c);
  const timberDark = paint('timber', 0x3e2c1e);
  const brassHex = 0xb88c3e;
  const bronzeHex = 0x7d6238;
  const crystalFn = makeCrystalPrism(0x5eb4d8, 0xa8ecff);
  const lampHex = 0xffca70;

  const glassSpecs = [];

  // ---------------------------------------------------------------------------
  // 1. SOLID GROUNDED CUT-STONE PLINTH & SURVEY TERRACE (100% solid down to gy = 0)
  // ---------------------------------------------------------------------------
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D + 4, slate, 'ashlar');
  g.box(A - 6, 0, C - 6, B + 6, GRADE - 3, D + 6, slateDark, 'stone');
  // Interior flagstone floor
  g.box(A + 3, GRADE - 1, C + 3, B - 3, GRADE, D - 3, stoneTrim, 'ashlar');

  // Front damp-proof survey terrace & stone steps (solid down to gy = 0)
  g.box(A + 4, 0, D + 4, B - 4, GRADE, D + 14, slate, 'ashlar');
  g.box(MID - 18, 0, D + 15, MID + 18, GRADE - 3, D + 18, slateDark, 'stone');
  g.box(MID - 20, 0, D + 19, MID + 20, GRADE - 6, D + 21, slateDark, 'stone');
  // Corner survey terrace stone pedestals down to gy = 0
  g.box(A + 2, 0, D + 10, A + 10, GRADE + 10, D + 16, slateDark, 'stone');
  g.box(B - 10, 0, D + 10, B - 2, GRADE + 10, D + 16, slateDark, 'stone');

  // ---------------------------------------------------------------------------
  // 2. HEAVY CUT-STONE VAULTED WALLS & INTERIOR PARTITION ARCH
  // ---------------------------------------------------------------------------
  // Front wall (z = D-4..D)
  g.box(A, GRADE + 1, D - 4, B, PLATE, D, slate, 'ashlar');
  // Rear wall (z = C..C+4)
  g.box(A, GRADE + 1, C, B, PLATE, C + 4, slate, 'ashlar');
  // Left wall (x = A..A+4)
  g.box(A, GRADE + 1, C, A + 4, PLATE, D, slate, 'ashlar');
  // Right wall (x = B-4..B)
  g.box(B - 4, GRADE + 1, C, B, PLATE, D, slate, 'ashlar');

  // Horizontal cut-stone stringcourse & iron tie-beam bands on all 4 facades
  for (const by of [GRADE + 14, GRADE + 42, PLATE - 3]) {
    const isIronBand = by === GRADE + 42;
    const mat = isIronBand ? ironFn : stoneTrim;
    const kind = isIronBand ? 'forged_metal' : 'ashlar';
    g.box(A - 2, by, D - 5, B + 2, by + 2, D + 2, mat, kind);
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 5, mat, kind);
    g.box(A - 2, by, C - 2, A + 5, by + 2, D + 2, mat, kind);
    g.box(B - 5, by, C - 2, B + 2, by + 2, D + 2, mat, kind);
  }

  // Interior stone arch separating front survey hall and rear crystal specimen alcove (z = C+34..C+38)
  g.box(A + 4, GRADE + 1, C + 34, B - 4, PLATE, C + 37, slateDark, 'stone');
  g.clearBox(A + 16, GRADE + 1, C + 32, B - 30, GRADE + 42, C + 39);

  // ---------------------------------------------------------------------------
  // 3. FOUR-FACADE STEPPED BUTTRESS PIERS, ARCHED PORTAL & CRYSTAL CLUSTERS
  // ---------------------------------------------------------------------------
  const _frontWFRaw = wallFrame(g, 'front', D);
  const frontWF = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _frontWFRaw(u0, v0, d0, u1, v1, d1, color, key);
  const _rearWFRaw = wallFrame(g, 'rear', C);
  const rearWF = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _rearWFRaw(u0, v0, d0, u1, v1, d1, color, key);
  const _leftWFRaw = wallFrame(g, 'left', A);
  const leftWF = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _leftWFRaw(u0, v0, d0, u1, v1, d1, color, key);
  const _rightWFRaw = wallFrame(g, 'right', B);
  const rightWF = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _rightWFRaw(u0, v0, d0, u1, v1, d1, color, key);

  // Front stepped piers (4 piers)
  for (const px of [A, A + 34, B - 34, B]) {
    steppedPier(frontWF, { center: px, base: 0, spring: PLATE, half: 4, stone: slateDark, trim: stoneTrim });
  }
  // Rear stepped piers (5 piers)
  for (const px of [A, A + 27, MID, B - 27, B]) {
    steppedPier(rearWF, { center: px, base: 0, spring: PLATE, half: 4, stone: slateDark, trim: stoneTrim });
  }
  // Left & Right stepped piers (4 piers each)
  for (const pz of [C, C + 32, D - 32, D]) {
    steppedPier(leftWF, { center: pz, base: 0, spring: PLATE, half: 4, stone: slateDark, trim: stoneTrim });
    steppedPier(rightWF, { center: pz, base: 0, spring: PLATE, half: 4, stone: slateDark, trim: stoneTrim });
  }

  // Front arched expedition portal (width 22, height 38)
  g.clearBox(MID - 11, GRADE + 1, D - 6, MID + 11, GRADE + 38, D + 3);
  archRing(frontWF, {
    center: MID,
    spring: GRADE + 30,
    radius: 14,
    thickness: 4,
    depth: 5,
    stone: stoneTrim,
    joint: ironFn,
    key: crystalFn,
  });

  // Damp-proof projecting eaves canopy over front survey terrace
  g.box(A + 2, PLATE - 6, D + 1, B - 2, PLATE - 3, D + 14, roofSlate, 'tile');
  // Heavy iron-and-timber canopy posts grounded on terrace corner pedestals
  g.box(A + 5, GRADE + 10, D + 12, A + 7, PLATE - 5, D + 14, timberDark, 'timber');
  g.box(B - 7, GRADE + 10, D + 12, B - 5, PLATE - 5, D + 14, timberDark, 'timber');
  // Brass survey theodolite / transit tripod on front-left terrace
  g.box(A + 16, GRADE + 1, D + 8, A + 17, GRADE + 15, D + 9, ironFn, 'forged_metal');
  g.box(A + 14, GRADE + 15, D + 7, A + 19, GRADE + 18, D + 10, brassHex, 'forged_metal');

  // Blue-ice crystal prism clusters jutting around plinth corners & terrace
  drawCrystalCluster(g, A - 3, GRADE + 1, D + 5, 16, 3, crystalFn);
  drawCrystalCluster(g, B + 3, GRADE + 1, D + 5, 14, 3, crystalFn);
  drawCrystalCluster(g, A - 4, GRADE + 1, C - 3, 18, 3, crystalFn);
  drawCrystalCluster(g, B + 4, GRADE + 1, C - 3, 15, 3, crystalFn);
  drawCrystalCluster(g, MID, GRADE + 1, C - 8, 14, 3, crystalFn);

  // ---------------------------------------------------------------------------
  // 4. DRY-MASONRY AQUIFER SAMPLING STONE TROUGH (LEFT FLANK, ZERO STATIC WATER)
  // ---------------------------------------------------------------------------
  // Grounded solid dry-masonry stone trough base down to gy = 0
  g.box(BASIN_X0, 0, BASIN_Z0, BASIN_X1, BASIN_RIM_GY, BASIN_Z1, slateDark, 'stone');
  // Beveled stone rim coping
  g.box(BASIN_X0 - 1, BASIN_RIM_GY - 1, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_GY, BASIN_Z1 + 1, stoneTrim, 'ashlar');
  // Carve DRY-MASONRY STONE CAVITY (strictly empty, zero static water voxels!)
  g.clearBox(BASIN_X0 + 2, BASIN_FLOOR_GY, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_GY + 2, BASIN_Z1 - 2);
  // Twin bronze hydrology intake spouts projecting from left wall over trough
  for (const sz of [MID_Z - 6, MID_Z + 6]) {
    g.box(BASIN_X1 - 2, BASIN_RIM_GY + 1, sz - 1, A + 1, BASIN_RIM_GY + 3, sz + 1, bronzeHex, 'forged_metal');
    g.box(BASIN_X1 - 3, BASIN_RIM_GY - 1, sz - 1, BASIN_X1 - 2, BASIN_RIM_GY + 2, sz + 1, brassHex, 'forged_metal');
  }

  // Right flank exterior specimen crate bench & rear cairn rack (grounded to gy = 0)
  g.box(B + 2, 0, MID_Z - 8, B + 11, GRADE + 10, D - 12, slateDark, 'stone');
  g.box(B + 3, GRADE + 11, MID_Z - 6, B + 9, GRADE + 17, MID_Z + 2, timber, 'timber');
  drawCrystalCluster(g, B + 6, GRADE + 11, D - 20, 10, 2, crystalFn);

  // Rear exterior hydrology benchmark stone table (grounded to gy = 0)
  g.box(MID - 14, 0, C - 10, MID + 14, GRADE + 12, C - 3, slateDark, 'stone');
  g.box(MID - 15, GRADE + 13, C - 11, MID + 15, GRADE + 15, C - 2, stoneTrim, 'ashlar');

  // ---------------------------------------------------------------------------
  // 5. 18 THICK IRON-FRAMED PENETRATING WINDOWS (glassPanes >= 16)
  // ---------------------------------------------------------------------------
  // Front facade: 2 lower + 2 upper transom (4)
  carveIronWindow(g, 'front', D, A + 18, GRADE + 18, 6, 18, stoneTrim, ironFn, glassSpecs);
  carveIronWindow(g, 'front', D, B - 18, GRADE + 18, 6, 18, stoneTrim, ironFn, glassSpecs);
  carveIronWindow(g, 'front', D, A + 18, GRADE + 48, 6, 10, stoneTrim, ironFn, glassSpecs);
  carveIronWindow(g, 'front', D, B - 18, GRADE + 48, 6, 10, stoneTrim, ironFn, glassSpecs);

  // Rear facade: 2 lower + 2 upper (4; clear of rear-right stove at x = 118)
  carveIronWindow(g, 'rear', C, A + 14, GRADE + 18, 5, 18, stoneTrim, ironFn, glassSpecs);
  carveIronWindow(g, 'rear', C, A + 40, GRADE + 18, 6, 18, stoneTrim, ironFn, glassSpecs);
  carveIronWindow(g, 'rear', C, A + 14, GRADE + 48, 5, 10, stoneTrim, ironFn, glassSpecs);
  carveIronWindow(g, 'rear', C, B - 40, GRADE + 48, 6, 10, stoneTrim, ironFn, glassSpecs);

  // Left facade: 2 lower (above dry-masonry trough rim) + 2 upper (4)
  carveIronWindow(g, 'left', A, C + 16, GRADE + 20, 5, 18, stoneTrim, ironFn, glassSpecs);
  carveIronWindow(g, 'left', A, D - 16, GRADE + 20, 5, 18, stoneTrim, ironFn, glassSpecs);
  carveIronWindow(g, 'left', A, C + 16, GRADE + 48, 5, 10, stoneTrim, ironFn, glassSpecs);
  carveIronWindow(g, 'left', A, D - 16, GRADE + 48, 5, 10, stoneTrim, ironFn, glassSpecs);

  // Right facade: 1 lower front bay + 2 upper bays (3; rear-right holds hearth)
  carveIronWindow(g, 'right', B, D - 16, GRADE + 20, 5, 18, stoneTrim, ironFn, glassSpecs);
  carveIronWindow(g, 'right', B, C + 44, GRADE + 48, 5, 10, stoneTrim, ironFn, glassSpecs);
  carveIronWindow(g, 'right', B, D - 16, GRADE + 48, 5, 10, stoneTrim, ironFn, glassSpecs);

  // ---------------------------------------------------------------------------
  // 6. VAULTED SLATE & IRON-RIBBED PITCHED ROOF + 3 GABLE/DORMER WINDOWS (18 total)
  // ---------------------------------------------------------------------------
  const overhangX = 10;
  const overhangZ = 10;
  const roofMinZ = C - overhangZ;
  const roofMaxZ = D + overhangZ;
  const roofHalfSpan = Math.floor((roofMaxZ - roofMinZ) / 2); // 58
  const ridgeY = PLATE + 34;

  for (let gz = roofMinZ; gz <= roofMaxZ; gz += 1) {
    const dist = Math.abs(gz - MID_Z);
    const t = Math.min(1, dist / roofHalfSpan);
    const ySurf = Math.round(ridgeY - t * (ridgeY - PLATE));
    g.box(A - overhangX, ySurf, gz, B + overhangX, ySurf + 3, gz, roofSlate, 'tile');
    // Heavy riveted iron snow/drip ribs across roof every 16 cells
    if (dist % 16 === 0 && dist > 0) {
      g.box(A - overhangX - 1, ySurf + 3, gz, B + overhangX + 1, ySurf + 4, gz, ironFn, 'forged_metal');
    }
  }
  // Heavy iron ridge cap & crystal-tipped survey mast finials
  g.box(A - overhangX - 2, ridgeY + 2, MID_Z - 2, B + overhangX + 2, ridgeY + 5, MID_Z + 2, ironFn, 'forged_metal');
  drawCrystalCluster(g, A - overhangX + 2, ridgeY + 5, MID_Z, 12, 2, crystalFn);
  drawCrystalCluster(g, B + overhangX - 2, ridgeY + 5, MID_Z, 12, 2, crystalFn);

  // Left & Right stone gables + gable clerestory windows (+2 panes -> 17)
  for (let gz = C + 2; gz <= D - 2; gz += 1) {
    const dist = Math.abs(gz - MID_Z);
    const t = Math.min(1, dist / roofHalfSpan);
    const ySurf = Math.round(ridgeY - t * (ridgeY - PLATE));
    if (ySurf > PLATE + 2) {
      g.box(A, PLATE + 1, gz, A + 4, ySurf, gz, slate, 'ashlar');
      g.box(B - 4, PLATE + 1, gz, B, ySurf, gz, slate, 'ashlar');
    }
  }
  carveIronWindow(g, 'left', A, MID_Z, PLATE + 6, 7, 12, stoneTrim, ironFn, glassSpecs);
  carveIronWindow(g, 'right', B, MID_Z, PLATE + 6, 7, 12, stoneTrim, ironFn, glassSpecs);

  // Rear central survey dormer window (+1 pane -> 18 total)
  g.box(MID - 11, PLATE + 4, C - 2, MID + 11, PLATE + 22, C + 10, slate, 'ashlar');
  g.box(MID - 13, PLATE + 22, C - 4, MID + 13, PLATE + 25, C + 12, roofSlate, 'tile');
  carveIronWindow(g, 'rear', C - 2, MID, PLATE + 7, 6, 11, stoneTrim, ironFn, glassSpecs);

  // ---------------------------------------------------------------------------
  // 7. EXPEDITION WARMTH STOVE & CONTINUOUS HOLLOW IRON CHIMNEY FLUE
  //    (Real hollow firebox & continuous hollow flue; zero static flame/smoke)
  // ---------------------------------------------------------------------------
  // Stone hearth base grounded solid down to gy = 0
  g.box(STOVE_X - 7, 0, STOVE_Z - 7, STOVE_X + 7, GRADE + 3, STOVE_Z + 7, slateDark, 'stone');
  // Heavy riveted cast-iron warmth stove body (y = GRADE+4..GRADE+26)
  g.box(STOVE_X - 6, GRADE + 4, STOVE_Z - 6, STOVE_X + 6, GRADE + 26, STOVE_Z + 6, ironFn, 'forged_metal');
  // Continuous riveted iron flue stack rising straight through roof to CHIM_TOP_Y
  g.box(STOVE_X - 4, GRADE + 27, STOVE_Z - 4, STOVE_X + 4, CHIM_TOP_Y, STOVE_Z + 4, ironFn, 'forged_metal');
  // Carve REAL HOLLOW FIREBOX chamber opening into shelter (+z side, zero static flame)
  g.clearBox(STOVE_X - 3, GRADE + 6, STOVE_Z - 3, STOVE_X + 3, GRADE + 19, STOVE_Z + 7);
  // Carve REAL CONTINUOUS HOLLOW FLUE shaft all the way out chimney top (zero static smoke)
  g.clearBox(STOVE_X - 2, GRADE + 19, STOVE_Z - 2, STOVE_X + 2, CHIM_TOP_Y + 4, STOVE_Z + 2);
  // Elevated vented iron rain-cap (4 corner struts + peaked iron cap leaving open vents)
  g.box(STOVE_X - 4, CHIM_TOP_Y + 1, STOVE_Z - 4, STOVE_X - 3, CHIM_TOP_Y + 6, STOVE_Z - 3, ironFn, 'forged_metal');
  g.box(STOVE_X + 3, CHIM_TOP_Y + 1, STOVE_Z - 4, STOVE_X + 4, CHIM_TOP_Y + 6, STOVE_Z - 3, ironFn, 'forged_metal');
  g.box(STOVE_X - 4, CHIM_TOP_Y + 1, STOVE_Z + 3, STOVE_X - 3, CHIM_TOP_Y + 6, STOVE_Z + 4, ironFn, 'forged_metal');
  g.box(STOVE_X + 3, CHIM_TOP_Y + 1, STOVE_Z + 3, STOVE_X + 4, CHIM_TOP_Y + 6, STOVE_Z + 4, ironFn, 'forged_metal');
  g.box(STOVE_X - 6, CHIM_TOP_Y + 6, STOVE_Z - 6, STOVE_X + 6, CHIM_TOP_Y + 8, STOVE_Z + 6, ironFn, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 8. WALKABLE INTERIOR FURNISHINGS (Survey Drafting Table & Crystal Specimen Racks)
  // ---------------------------------------------------------------------------
  // Central timber-and-iron survey drafting table (front hall)
  g.box(A + 16, GRADE + 1, D - 36, A + 42, GRADE + 14, D - 20, timberDark, 'timber');
  g.box(A + 15, GRADE + 15, D - 37, A + 43, GRADE + 16, D - 19, timber, 'timber');
  // Brass survey compass & rolled aquifer map on table
  g.box(A + 20, GRADE + 17, D - 32, A + 34, GRADE + 18, D - 24, 0xd8cdb2, 'fabric');
  g.box(A + 36, GRADE + 17, D - 30, A + 39, GRADE + 20, D - 27, brassHex, 'forged_metal');

  // Rear crystal specimen shelves along rear-left wall (x = A+10..MID+4, z = C+6..C+14)
  g.box(A + 10, GRADE + 1, C + 6, MID + 4, GRADE + 38, C + 14, timberDark, 'timber');
  g.clearBox(A + 12, GRADE + 4, C + 7, MID + 2, GRADE + 17, C + 15);
  g.clearBox(A + 12, GRADE + 21, C + 7, MID + 2, GRADE + 34, C + 15);
  // Blue-ice crystal specimens arranged on shelves
  drawCrystalCluster(g, A + 20, GRADE + 5, C + 10, 8, 1, crystalFn);
  drawCrystalCluster(g, A + 38, GRADE + 5, C + 10, 9, 1, crystalFn);
  drawCrystalCluster(g, A + 28, GRADE + 22, C + 10, 8, 1, crystalFn);
  drawCrystalCluster(g, MID - 8, GRADE + 22, C + 10, 7, 1, crystalFn);

  // ---------------------------------------------------------------------------
  // 9. EXPEDITION MINER LANTERNS (emissive_lamp)
  // ---------------------------------------------------------------------------
  // Front survey terrace flanking lanterns (2)
  drawMinerLantern(g, MID - 18, PLATE - 7, D + 12, ironFn, brassHex, lampHex);
  drawMinerLantern(g, MID + 18, PLATE - 7, D + 12, ironFn, brassHex, lampHex);
  // Left aquifer trough & right bench eaves lanterns (2)
  drawMinerLantern(g, A - 8, PLATE - 4, MID_Z, ironFn, brassHex, lampHex);
  drawMinerLantern(g, B + 8, PLATE - 4, MID_Z, ironFn, brassHex, lampHex);
  // Rear eaves lanterns (2)
  drawMinerLantern(g, A + 27, PLATE - 4, C - 6, ironFn, brassHex, lampHex);
  drawMinerLantern(g, B - 27, PLATE - 4, C - 6, ironFn, brassHex, lampHex);
  // Interior survey hall & specimen alcove lanterns (2)
  drawMinerLantern(g, MID, PLATE - 6, D - 28, ironFn, brassHex, lampHex);
  drawMinerLantern(g, MID - 8, PLATE - 6, C + 20, ironFn, brassHex, lampHex);

  // ---------------------------------------------------------------------------
  // 10. GLASS PANES, EXPEDITION CANVAS AWNINGS & BANNERS (pin: 'top'|'left') & HEARTH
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
        tint: 0xaad8ea,
        opacity: 0.44,
      });
    }),
  );

  // 12 expedition wind-canvas awnings & survey pennants (clothParts >= 10, pin strictly 'top' or 'left')
  const clothParts = Object.freeze([
    // Front terrace wind-canvas side drapes (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 8), mapper.toY(PLATE - 8), mapper.toZ(D + 14)]),
      size: Object.freeze([1.15, 2.0]),
      tint: 0x3b5870,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 8), mapper.toY(PLATE - 8), mapper.toZ(D + 14)]),
      size: Object.freeze([1.15, 2.0]),
      tint: 0x3b5870,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.3,
    }),
    // Front survey expedition pennants (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 22), mapper.toY(PLATE - 8), mapper.toZ(D + 15)]),
      size: Object.freeze([0.7, 1.65]),
      tint: 0xc88a34,
      pin: 'top',
      amplitude: 0.17,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 22), mapper.toY(PLATE - 8), mapper.toZ(D + 15)]),
      size: Object.freeze([0.7, 1.65]),
      tint: 0xc88a34,
      pin: 'top',
      amplitude: 0.17,
      phase: 1.8,
    }),
    // Front central terrace valance (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 22), mapper.toY(PLATE - 7), mapper.toZ(D + 15)]),
      size: Object.freeze([1.3, 0.8]),
      tint: 0xb0a286,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 22), mapper.toY(PLATE - 7), mapper.toZ(D + 15)]),
      size: Object.freeze([1.3, 0.8]),
      tint: 0xb0a286,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.6,
    }),
    // Left flank wind-canvas over dry-masonry trough (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 10), mapper.toY(PLATE - 4), mapper.toZ(MID_Z - 10)]),
      size: Object.freeze([1.25, 1.4]),
      tint: 0x3b5870,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 10), mapper.toY(PLATE - 4), mapper.toZ(MID_Z + 10)]),
      size: Object.freeze([1.25, 1.4]),
      tint: 0xc88a34,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.1,
    }),
    // Right flank wind-canvas over specimen crates (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 10), mapper.toY(PLATE - 4), mapper.toZ(MID_Z - 8)]),
      size: Object.freeze([1.25, 1.4]),
      tint: 0x3b5870,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 10), mapper.toY(PLATE - 4), mapper.toZ(D - 18)]),
      size: Object.freeze([1.25, 1.4]),
      tint: 0xb0a286,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.9,
    }),
    // Rear survey markers / wind banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 27), mapper.toY(PLATE - 6), mapper.toZ(C - 7)]),
      size: Object.freeze([0.8, 1.75]),
      tint: 0xc88a34,
      pin: 'top',
      amplitude: 0.15,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 27), mapper.toY(PLATE - 6), mapper.toZ(C - 7)]),
      size: Object.freeze([0.8, 1.75]),
      tint: 0x3b5870,
      pin: 'top',
      amplitude: 0.15,
      phase: 2.3,
    }),
  ]);

  const facilities = Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'expedition_iron_warmth_stove',
        kind: 'iron_expedition_stove',
        position: Object.freeze([
          mapper.toX(STOVE_X),
          mapper.toY(GRADE + 10),
          mapper.toZ(STOVE_Z),
        ]),
        flueTop: Object.freeze([
          mapper.toX(STOVE_X),
          mapper.toY(CHIM_TOP_Y + 2),
          mapper.toZ(STOVE_Z),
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
  handle.fluidContainers = fluidContainers;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  handle.facilities = facilities;
  return handle;
}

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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
