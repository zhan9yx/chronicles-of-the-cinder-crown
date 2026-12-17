/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/p3b_c3_sk_bld_golden_horn_council_pavilion.js
 * Phase 3 Wave P3B12 Seat 4 Standalone Architectural Module:
 * `c3_sk_bld_golden_horn_council_pavilion` - 金角汗庭议事大帐 (Golden-Horn White-Birch Colonnade Council Ger Pavilion).
 *
 * Reworked Steppe Nomad Khanate two-story octagonal council ger pavilion:
 *  1. Preserves cream wool-felt stepped octagonal ger dome, vermilion-lacquer & carved white-birch
 *     colonnade, madder-crimson & turquoise brocade bands, sculptural gilded bull-horn gatehouse &
 *     toono oculus crests, central sacred council hearth (`facilities.hearths` with open-sky toono
 *     smoke flue), and warm nocturnal firelight & hanging lanterns.
 *  2. Fixes `levels_disconnected` via a continuous two-flight L-shaped interior birch staircase
 *     (0.08m rise / 0.16m tread, 1.28m clear width, flush top stairwell edge) linking 1F kurultai
 *     council hall (`0.16m`) to 2F annular observation & star-council gallery (`3.28m`).
 *  3. Wide unobstructed South gilded twin-horn entrance portal (zero glass in passage), SE dry-carved
 *     welcome ablution basin (`waterLayout` v2), 12 warm-lit flush windows (`glassPanes`), and
 *     6 wind-swaying Khanate banners & streamers (`clothParts`, `pin: 'top'|'left'`) anchored to
 *     real voxel timber/bronze crossbars and poles.
 *  4. Three real named kinetic submeshes bound via `handle.object3D.getObjectByName`:
 *     `council_pavilion_sulde_standard`, `council_pavilion_hanging_lantern`, and
 *     `council_pavilion_toono_windbell`, wired to top-level static `atomicSpec` & `kineticParts`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_sk_bld_golden_horn_council_pavilion';

const VS = 0.08;
const W = 160;
const H = 152;
const D = 160;

const A = 30;
const B = 130;
const C = 30;
const D_WALL = 130;
const MID = 80;
const CHAMFER = 20;

const FLOOR1 = 2; // 0.16m
const FLOOR2 = 40; // 3.20m (slab top 41 -> 3.28m)
const PLATE = 78; // 6.24m

const SULDE_NODE = 'council_pavilion_sulde_standard';
const LANTERN_NODE = 'council_pavilion_hanging_lantern';
const WINDBELL_NODE = 'council_pavilion_toono_windbell';

function toLocalX(gx) {
  return +((gx - W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - D * 0.5) * VS).toFixed(4);
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2 + 1,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  basins: Object.freeze([
    Object.freeze({
      id: 'khanate_welcome_ablution_basin',
      kind: 'ceremonial_ablution_cooling_basin',
      dryCarved: true,
      floorY: toLocalY(4),
      rimY: toLocalY(9),
      waterLevelY: toLocalY(7),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(114), y: toLocalY(4), z: toLocalZ(116) }),
        max: Object.freeze({ x: toLocalX(126), y: toLocalY(9), z: toLocalZ(128) }),
      }),
    }),
  ]),
  channels: Object.freeze([]),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'khanate_council_hearth',
      roomId: 'central_kurultai_ger_hall_1f',
      positionMeters: Object.freeze([toLocalX(MID), toLocalY(6), toLocalZ(MID)]),
      flueExitMeters: Object.freeze([toLocalX(MID), toLocalY(126), toLocalZ(MID)]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '金角汗庭议事大帐',
  nameEn: 'Golden-Horn White-Birch Colonnade Council Ger Pavilion',
  lore: '草原诸部会盟的八角金角议事大毡殿，外围环列朱红漆木与雕花白桦柱廊、茜草红毡毯与绿松石纹带，穹顶天窗直通青天，室内双跑白桦折梯贯通二层环形议事观星廊，夜色下中央圣火塘与铜挂灯映照金角徽饰。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'neutral_steppe_nomad_khanate',
  buildingRole: 'khanate_council_pavilion',
  massingTopology: 'octagonal_council_ger_pavilion',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(30 * VS).toFixed(4),
  waterLayout: WATER_LAYOUT_V2,
  facilities: FACILITIES,
  tags: Object.freeze([
    'culture_steppe_nomad_khanate',
    'building',
    'council_pavilion',
    'golden_horn',
    'felt_ger',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1 + 1) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(25 * VS).toFixed(4),
    height: +(30 * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 25,
    heightCells: 30,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_golden_horn_portal',
      wall: 'south',
      cellX: MID,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 25,
      heightCells: 30,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_kurultai_ger_hall_1f',
      name: '一层金帐圣火议事主殿',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(FLOOR1), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(FLOOR2 - 1), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'birch_council_overlook_gallery_2f',
      name: '二层白桦环形观星议事廊',
      floor: 2,
      floorY: toLocalY(FLOOR2 + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'pavilion_l_birch_stair_1f_to_2f',
      fromRoom: 'central_kurultai_ger_hall_1f',
      toRoom: 'birch_council_overlook_gallery_2f',
      clearWidthM: +(16 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  waterLayout: WATER_LAYOUT_V2,
  facilities: FACILITIES,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'gatehouse_sulde_ceremonial_standard',
    node: SULDE_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(50), toLocalZ(D_WALL + 4)]),
    amplitudeRad: 0.08,
    speedRadPerSec: 1.4,
  }),
  Object.freeze({
    id: 'council_hall_hanging_lantern',
    node: LANTERN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(74), toLocalZ(MID + 26)]),
    amplitudeRad: 0.1,
    speedRadPerSec: 1.25,
  }),
  Object.freeze({
    id: 'toono_oculus_gilded_windbell',
    node: WINDBELL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(130), toLocalZ(MID - 12)]),
    speedRadPerSec: 0.45,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'khanate_council_pavilion',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_horn_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 4) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_sulde_standard_altar',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 10) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 16) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 9) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 16) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_council_lantern_winch',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID + 28) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID + 34) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID + 26) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID + 34) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_toono_windbell_cord',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 16) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 20) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 15) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 20) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_khan_throne_seat',
      kind: 'seat',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1 + 3), z: toLocalZ(48) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(58) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1 + 3), z: toLocalZ(48) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(58) }) }),
      facingDeg: 0,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'pavilion_sulde_standard_control',
      kind: 'control',
      node: SULDE_NODE,
      socket: 'sock_sulde_standard_altar',
      at: Object.freeze([toLocalX(MID), toLocalY(50), toLocalZ(D_WALL + 4)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pavilion_hanging_lantern_control',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_council_lantern_winch',
      at: Object.freeze([toLocalX(MID), toLocalY(74), toLocalZ(MID + 26)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pavilion_toono_windbell_control',
      kind: 'control',
      node: WINDBELL_NODE,
      socket: 'sock_toono_windbell_cord',
      at: Object.freeze([toLocalX(MID), toLocalY(130), toLocalZ(MID - 12)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pavilion_south_horn_portal_door',
      kind: 'door',
      socket: 'sock_south_horn_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 15), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pavilion_khan_throne_seat',
      kind: 'seat',
      socket: 'sock_khan_throne_seat',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 5), toLocalZ(48)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeLayered(baseHex, altHex) {
  return (_x, y, _z) => ((Math.floor(y / 6) & 1) === 0 ? baseHex : altHex);
}
function makeSolid(hex) {
  return () => hex;
}

function createPalette() {
  return {
    stoneDark: makeLayered(0x605048, 0x705f56),
    stoneTrim: makeLayered(0x887868, 0x988878),
    feltWhite: makeLayered(0xe0d8c8, 0xd4cbb8),
    birchCarved: makeSolid(0xc8b090),
    birchLight: makeSolid(0xdac4a4),
    cedarDark: makeSolid(0x583820),
    vermilionLacquer: makeSolid(0xa83226),
    madderCrimson: makeSolid(0x903028),
    ochreCarpet: makeSolid(0xc89038),
    gildedGold: makeSolid(0xe2b244),
    agedBronze: makeSolid(0x987038),
    turquoiseGem: makeSolid(0x389088),
    emberGlow: makeSolid(0xff8c2b),
    lanternGlow: makeSolid(0xffd26a),
  };
}

function insideOctagon(x, z, x0, x1, z0, z1, chamfer) {
  const dx = Math.floor(Math.min(x - x0, x1 - x) / 2) * 2;
  const dz = Math.floor(Math.min(z - z0, z1 - z) / 2) * 2;
  return x >= x0 && x <= x1 && z >= z0 && z <= z1 && dx + dz >= chamfer;
}

function buildCouncilPavilion(g, P, glassPanes) {
  // 1. Grounded Octagonal Frost-Proof Stone Plinth & Woven Felt Carpet Floor (y = 0..1)
  for (let z = C - 6; z <= D_WALL + 6; z += 1) {
    for (let x = A - 6; x <= B + 6; x += 1) {
      if (!insideOctagon(x, z, A - 6, B + 6, C - 6, D_WALL + 6, CHAMFER)) continue;
      g.set(x, 0, z, P.stoneDark(x, 0, z));
      const inInner = insideOctagon(x, z, A + 3, B - 3, C + 3, D_WALL - 3, CHAMFER);
      let topColor = P.stoneTrim(x, 1, z);
      if (inInner) {
        const isRunner = Math.abs(x - MID) <= 10 && z >= 46 && z <= D_WALL - 4;
        const isBorder = Math.abs(x - MID) === 10 && z >= 46 && z <= D_WALL - 4;
        topColor = isBorder ? P.ochreCarpet(x, 1, z) : (isRunner ? P.madderCrimson(x, 1, z) : P.birchCarved(x, 1, z));
      }
      g.set(x, 1, z, topColor);
    }
  }

  // 2. Octagonal White-Felt Council Ger Walls & Vermilion-Lacquer Birch Colonnade (y = 2..PLATE)
  for (let z = C; z <= D_WALL; z += 1) {
    for (let x = A; x <= B; x += 1) {
      if (!insideOctagon(x, z, A, B, C, D_WALL, CHAMFER)) continue;
      if (insideOctagon(x, z, A + 4, B - 4, C + 4, D_WALL - 4, CHAMFER)) continue;
      const dx = Math.min(x - A, B - x);
      const dz = Math.min(z - C, D_WALL - z);
      const isCornerPost =
        (dx <= 3 && Math.abs(dz - CHAMFER) <= 2) ||
        (dz <= 3 && Math.abs(dx - CHAMFER) <= 2);
      for (let y = FLOOR1; y <= PLATE; y += 1) {
        const isBand = (y >= 36 && y <= 40) || (y >= PLATE - 4 && y <= PLATE - 2);
        const isTurquoise = y === 38 || y === PLATE - 3;
        const c = isCornerPost
          ? P.vermilionLacquer(x, y, z)
          : (isTurquoise ? P.turquoiseGem(x, y, z) : (isBand ? P.madderCrimson(x, y, z) : P.feltWhite(x, y, z)));
        g.set(x, y, z, c);
      }
    }
  }

  // Exterior Ring of 12 Carved Vermilion-Lacquer & White-Birch Colonnade Columns (bonded to eaves)
  const colonnadePts = [
    [MID - 22, D_WALL + 4], [MID + 22, D_WALL + 4],
    [MID - 22, C - 4], [MID + 22, C - 4],
    [A - 4, MID - 20], [A - 4, MID + 20],
    [B + 4, MID - 20], [B + 4, MID + 20],
  ];
  for (const [cx, cz] of colonnadePts) {
    g.box(cx - 2, 0, cz - 2, cx + 2, 6, cz + 2, P.stoneDark(cx, 3, cz));
    g.box(cx - 1, 7, cz - 1, cx + 1, PLATE - 2, cz + 1, P.vermilionLacquer(cx, 40, cz));
    g.box(cx - 2, PLATE - 3, cz - 2, cx + 2, PLATE, cz + 2, P.gildedGold(cx, PLATE - 1, cz));
  }

  // 3. 2F Annular Birch Observation & Star-Council Gallery Slab (y = 39..40) with Central Hearth Well
  for (let z = C + 4; z <= D_WALL - 4; z += 1) {
    for (let x = A + 4; x <= B - 4; x += 1) {
      if (!insideOctagon(x, z, A + 4, B - 4, C + 4, D_WALL - 4, CHAMFER)) continue;
      if (x >= MID - 22 && x <= MID + 22 && z >= MID - 22 && z <= MID + 22) continue;
      g.set(x, FLOOR2 - 1, z, P.cedarDark(x, FLOOR2 - 1, z));
      g.set(x, FLOOR2, z, P.birchCarved(x, FLOOR2, z));
    }
  }
  // Vermilion & gilded-gold gallery balustrade around central hearth well
  g.box(MID - 23, FLOOR2 + 8, MID - 23, MID + 23, FLOOR2 + 9, MID - 22, P.gildedGold(MID, FLOOR2 + 8, MID - 23));
  g.box(MID - 23, FLOOR2 + 8, MID + 22, MID + 23, FLOOR2 + 9, MID + 23, P.gildedGold(MID, FLOOR2 + 8, MID + 23));
  g.box(MID - 23, FLOOR2 + 8, MID - 23, MID - 22, FLOOR2 + 9, MID + 23, P.gildedGold(MID - 23, FLOOR2 + 8, MID));
  g.box(MID + 22, FLOOR2 + 8, MID - 23, MID + 23, FLOOR2 + 9, MID + 23, P.gildedGold(MID + 23, FLOOR2 + 8, MID));
  for (let p = -22; p <= 22; p += 11) {
    g.box(MID + p, FLOOR2 + 1, MID - 23, MID + p + 1, FLOOR2 + 8, MID - 22, P.vermilionLacquer(MID + p, FLOOR2 + 4, MID - 23));
    g.box(MID + p, FLOOR2 + 1, MID + 22, MID + p + 1, FLOOR2 + 8, MID + 23, P.vermilionLacquer(MID + p, FLOOR2 + 4, MID + 23));
    g.box(MID - 23, FLOOR2 + 1, MID + p, MID - 22, FLOOR2 + 8, MID + p + 1, P.vermilionLacquer(MID - 23, FLOOR2 + 4, MID + p));
    g.box(MID + 22, FLOOR2 + 1, MID + p, MID + 23, FLOOR2 + 8, MID + p + 1, P.vermilionLacquer(MID + 23, FLOOR2 + 4, MID + p));
  }

  // 4. Continuous Two-Flight L-Shaped Interior Birch Staircase (1F y = 2 -> 2F y = 40)
  // Carve stairwell opening ending flush at x = 66 (matching Flight 2 top step -> 0 gap)
  g.clearBox(105, FLOOR2 - 1, 42, 122, FLOOR2 + 12, 96);
  g.clearBox(66, FLOOR2 - 1, 42, 122, FLOOR2 + 12, 58);
  // Flight 1 (East inner wall: x = 106..121, 16 cells = 1.28m wide): 18 steps climbing North z = 92..57 (y = 3..20)
  for (let i = 0; i < 18; i += 1) {
    const sy = FLOOR1 + 1 + i; // 3..20
    const z1 = 92 - i * 2;
    const z0 = z1 - 1;
    g.box(106, FLOOR1, z0, 121, sy, z1, P.cedarDark(113, sy, z0));
    g.box(106, sy, z0, 121, sy, z1, P.birchLight(113, sy, z0));
  }
  // Mid-landing (x = 106..121, z = 42..56, y = 20)
  g.box(106, FLOOR1, 42, 121, 20, 56, P.cedarDark(113, 18, 49));
  g.box(106, 20, 42, 121, 20, 56, P.birchLight(113, 20, 49));
  // Flight 2 (North inner wall: z = 42..57, 16 cells = 1.28m wide): 20 steps climbing West x = 105..66 (y = 21..40)
  for (let i = 0; i < 20; i += 1) {
    const sy = 21 + i; // 21..40
    const x1 = 105 - i * 2;
    const x0 = x1 - 1;
    g.box(x0, sy - 2, 42, x1, sy, 57, P.cedarDark(x0, sy, 49));
    g.box(x0, sy, 42, x1, sy, 57, P.birchLight(x0, sy, 49));
  }
  // Support posts under Flight 2 outer end
  g.box(66, FLOOR1, 42, 68, 39, 44, P.vermilionLacquer(67, 20, 43));
  g.box(66, FLOOR1, 55, 68, 39, 57, P.vermilionLacquer(67, 20, 56));

  // 5. South Gilded Twin-Horn Gatehouse Portal (clear opening 2.00m x 2.40m, ZERO glass in passage)
  g.clearBox(MID - 12, FLOOR1, D_WALL - 5, MID + 12, FLOOR1 + 30, D_WALL + 4);
  g.box(MID - 18, 0, D_WALL + 1, MID + 18, 1, D_WALL + 10, P.stoneTrim(MID, 1, D_WALL + 5));
  g.box(MID - 20, 0, D_WALL + 11, MID + 20, 0, D_WALL + 14, P.stoneDark(MID, 0, D_WALL + 12));
  // Vermilion portal arch surround & sculptural sweeping gilded bull-horns + solar disc crest (y = 33..49)
  for (const px of [MID - 15, MID + 15]) {
    g.box(px - 2, 0, D_WALL + 1, px + 2, 35, D_WALL + 5, P.vermilionLacquer(px, 18, D_WALL + 3));
  }
  g.box(MID - 17, 33, D_WALL + 1, MID + 17, 37, D_WALL + 6, P.vermilionLacquer(MID, 35, D_WALL + 3));
  g.box(MID - 6, 36, D_WALL + 4, MID + 6, 44, D_WALL + 6, P.gildedGold(MID, 40, D_WALL + 5));
  // Sweeping left & right gilded bull-horns
  for (let i = 0; i <= 14; i += 1) {
    const hy = 38 + Math.round((i * i) / 22);
    g.box(MID - 6 - i, hy, D_WALL + 4, MID - 4 - i, hy + 2, D_WALL + 6, P.gildedGold(MID - 5 - i, hy, D_WALL + 5));
    g.box(MID + 4 + i, hy, D_WALL + 4, MID + 6 + i, hy + 2, D_WALL + 6, P.gildedGold(MID + 5 + i, hy, D_WALL + 5));
  }
  // Static bronze pole rising above solar disc crest for Sulde standard (y = 45..50)
  g.box(MID - 1, 44, D_WALL + 3, MID + 1, 50, D_WALL + 5, P.agedBronze(MID, 47, D_WALL + 4));
  // Flanking South gatehouse night lanterns
  g.box(MID - 15, 22, D_WALL + 6, MID - 14, 26, D_WALL + 7, P.lanternGlow(MID - 15, 24, D_WALL + 6), 'emissive_lamp');
  g.box(MID + 14, 22, D_WALL + 6, MID + 15, 26, D_WALL + 7, P.lanternGlow(MID + 15, 24, D_WALL + 6), 'emissive_lamp');

  // 6. Central Sacred Bronze Council Hearth & North Khan's Raised Throne Dais
  g.box(MID - 6, FLOOR1, MID - 6, MID + 6, FLOOR1 + 4, MID + 6, P.agedBronze(MID, FLOOR1 + 2, MID));
  g.box(MID - 4, FLOOR1 + 5, MID - 4, MID + 4, FLOOR1 + 8, MID + 4, P.emberGlow(MID, FLOOR1 + 6, MID), 'emissive_lamp');
  // North Khan's raised 3-step ceremonial dais & carved throne (x = 68..92, z = 42..54)
  g.box(MID - 12, FLOOR1, 42, MID + 12, FLOOR1 + 2, 54, P.stoneTrim(MID, FLOOR1 + 1, 48));
  g.box(MID - 10, FLOOR1 + 3, 42, MID + 10, FLOOR1 + 3, 52, P.madderCrimson(MID, FLOOR1 + 3, 47));
  g.box(MID - 5, FLOOR1 + 4, 44, MID + 5, FLOOR1 + 14, 47, P.gildedGold(MID, FLOOR1 + 9, 45));
  g.box(MID - 4, FLOOR1 + 4, 47, MID + 4, FLOOR1 + 7, 50, P.vermilionLacquer(MID, FLOOR1 + 5, 48));

  // SE Dry-Carved Welcome Ablution & Kumis-Cooling Basin (zero baked water voxels)
  g.box(112, 0, 114, 128, 9, 130, P.stoneDark(120, 4, 122));
  g.box(112, 9, 114, 128, 9, 130, P.agedBronze(120, 9, 122));
  g.clearBox(114, 4, 116, 126, 11, 128);

  // 7. Twelve Warm-Lit Flush 2F Felt-Frame Windows (`glassPanes`, strictly outside passages)
  for (const wx of [MID - 20, MID, MID + 20]) {
    const wy = FLOOR2 + 12;
    g.clearBox(wx - 4, wy, D_WALL - 4, wx + 4, wy + 12, D_WALL + 2);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 6), toLocalZ(D_WALL - 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffd27a,
      opacity: 0.45,
    }));
    g.clearBox(wx - 4, wy, C - 2, wx + 4, wy + 12, C + 4);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 6), toLocalZ(C + 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xffd27a,
      opacity: 0.45,
    }));
  }
  for (const wz of [MID - 20, MID, MID + 20]) {
    const wy = FLOOR2 + 12;
    g.clearBox(A - 2, wy, wz - 4, A + 4, wy + 12, wz + 4);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(wy + 6), toLocalZ(wz)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xffd27a,
      opacity: 0.45,
    }));
    g.clearBox(B - 4, wy, wz - 4, B + 2, wy + 12, wz + 4);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(wy + 6), toLocalZ(wz)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xffd27a,
      opacity: 0.45,
    }));
  }

  // 8. Stepped Octagonal White-Felt Ger Dome & Open-Sky Golden-Horn Toono Oculus (y = PLATE..128)
  // Continuous octagonal vermilion-and-gold eaves cornice ring bonding walls & colonnade to dome
  for (let z = C - 6; z <= D_WALL + 6; z += 1) {
    for (let x = A - 6; x <= B + 6; x += 1) {
      if (!insideOctagon(x, z, A - 6, B + 6, C - 6, D_WALL + 6, CHAMFER)) continue;
      if (insideOctagon(x, z, A + 6, B - 6, C + 6, D_WALL - 6, CHAMFER)) continue;
      g.set(x, PLATE, z, P.vermilionLacquer(x, PLATE, z));
      g.set(x, PLATE + 1, z, P.gildedGold(x, PLATE + 1, z));
    }
  }
  const domeTiers = [
    { rad: 50, h: 7, ch: 18 },
    { rad: 43, h: 7, ch: 16 },
    { rad: 36, h: 7, ch: 14 },
    { rad: 29, h: 7, ch: 10 },
    { rad: 22, h: 7, ch: 8 },
    { rad: 16, h: 8, ch: 6 },
  ];
  let curY = PLATE + 2; // 80
  for (const { rad, h, ch } of domeTiers) {
    const innerRad = Math.max(9, rad - 8);
    const innerCh = Math.max(2, ch - 2);
    for (let z = MID - rad; z <= MID + rad; z += 1) {
      for (let x = MID - rad; x <= MID + rad; x += 1) {
        if (!insideOctagon(x, z, MID - rad, MID + rad, MID - rad, MID + rad, ch)) continue;
        if (insideOctagon(x, z, MID - innerRad, MID + innerRad, MID - innerRad, MID + innerRad, innerCh)) continue;
        const isRib = Math.abs(x - MID) <= 2 || Math.abs(z - MID) <= 2;
        for (let y = curY; y < curY + h; y += 1) {
          g.set(x, y, z, isRib ? P.madderCrimson(x, y, z) : P.feltWhite(x, y, z));
        }
      }
    }
    curY += h;
  }
  // Open-sky gilded toono smoke-ring oculus crown (y = 123..127) with twin sweeping golden bull-horns
  const ocY = curY; // 123
  g.box(MID - 14, ocY, MID - 14, MID + 14, ocY + 3, MID + 14, P.gildedGold(MID, ocY + 1, MID));
  g.clearBox(MID - 9, ocY - 2, MID - 9, MID + 9, ocY + 6, MID + 9);
  for (let i = 0; i <= 12; i += 1) {
    const hy = ocY + 4 + Math.round((i * i) / 14);
    g.box(MID - 12 - i, hy, MID - 2, MID - 10 - i, hy + 2, MID + 2, P.gildedGold(MID - 11 - i, hy, MID));
    g.box(MID + 10 + i, hy, MID - 2, MID + 12 + i, hy + 2, MID + 2, P.gildedGold(MID + 11 + i, hy, MID));
  }
  // Static bronze windbell arch over North side of toono oculus (z = MID - 12)
  g.box(MID - 6, ocY + 4, MID - 13, MID - 5, ocY + 11, MID - 11, P.agedBronze(MID - 5, ocY + 7, MID - 12));
  g.box(MID + 5, ocY + 4, MID - 13, MID + 6, ocY + 11, MID - 11, P.agedBronze(MID + 5, ocY + 7, MID - 12));
  g.box(MID - 6, ocY + 11, MID - 13, MID + 6, ocY + 12, MID - 11, P.gildedGold(MID, ocY + 11, MID - 12));

  // 9. Real Voxel Timber & Bronze Crossbars/Poles Supporting All 6 Wind-Swaying `clothParts`
  // 4 Crimson & Ochre brocade banners flanking South & North colonnades
  for (const bx of [MID - 22, MID + 22]) {
    g.box(bx - 4, 34, D_WALL + 7, bx + 4, 35, D_WALL + 8, P.agedBronze(bx, 34, D_WALL + 7));
    g.box(bx - 3, 34, D_WALL, bx - 3, 35, D_WALL + 7, P.vermilionLacquer(bx - 3, 34, D_WALL + 5));
    g.box(bx + 3, 34, D_WALL, bx + 3, 35, D_WALL + 7, P.vermilionLacquer(bx + 3, 34, D_WALL + 5));

    g.box(bx - 4, 34, C - 8, bx + 4, 35, C - 7, P.agedBronze(bx, 34, C - 7));
    g.box(bx - 3, 34, C - 7, bx - 3, 35, C, P.vermilionLacquer(bx - 3, 34, C - 5));
    g.box(bx + 3, 34, C - 7, bx + 3, 35, C, P.vermilionLacquer(bx + 3, 34, C - 5));
  }
  // 2 Nomad wind-streamer poles projecting East & West from eaves (y = PLATE + 1)
  g.box(A - 12, PLATE, MID - 1, A - 4, PLATE + 1, MID + 1, P.agedBronze(A - 8, PLATE, MID));
  g.box(B + 4, PLATE, MID - 1, B + 12, PLATE + 1, MID + 1, P.agedBronze(B + 8, PLATE, MID));

  // 10. Three Real Named Kinetic Submeshes (100% bonded to static poles/beams -> 0 detached cells)
  // Kinetic 1: Ceremonial Sulde War-Standard (`council_pavilion_sulde_standard`) atop South gatehouse pole
  g.box(MID - 1, 50, D_WALL + 3, MID + 1, 64, D_WALL + 5, P.gildedGold(MID, 57, D_WALL + 4), SULDE_NODE);
  g.box(MID - 4, 54, D_WALL + 3, MID + 4, 58, D_WALL + 5, P.madderCrimson(MID, 56, D_WALL + 4), SULDE_NODE);
  g.box(MID - 2, 62, D_WALL + 3, MID + 2, 66, D_WALL + 5, P.gildedGold(MID, 64, D_WALL + 4), SULDE_NODE);

  // Static interior crossbeam supporting hanging council lantern over 2F South gallery (z = MID + 26, y = 74..76)
  g.box(MID - 16, 74, MID + 25, MID + 16, 76, MID + 27, P.vermilionLacquer(MID, 75, MID + 26));
  g.box(MID - 16, 74, MID + 25, MID - 14, 76, D_WALL, P.vermilionLacquer(MID - 15, 75, MID + 36));
  g.box(MID + 14, 74, MID + 25, MID + 16, 76, D_WALL, P.vermilionLacquer(MID + 15, 75, MID + 36));
  // Kinetic 2: Swinging Bronze & Amber Council Lantern (`council_pavilion_hanging_lantern`, y = 65..74)
  g.box(MID, 70, MID + 26, MID, 74, MID + 26, P.agedBronze(MID, 72, MID + 26), LANTERN_NODE);
  g.box(MID - 3, 66, MID + 23, MID + 3, 69, MID + 29, P.lanternGlow(MID, 67, MID + 26), LANTERN_NODE);
  g.box(MID - 4, 65, MID + 22, MID + 4, 65, MID + 30, P.gildedGold(MID, 65, MID + 26), LANTERN_NODE);

  // Kinetic 3: Spinning Toono Oculus Gilded Wind-Bell (`council_pavilion_toono_windbell`, y = 128..134)
  g.box(MID, ocY + 7, MID - 12, MID, ocY + 11, MID - 12, P.agedBronze(MID, ocY + 9, MID - 12), WINDBELL_NODE);
  g.box(MID - 3, ocY + 5, MID - 15, MID + 3, ocY + 7, MID - 9, P.gildedGold(MID, ocY + 6, MID - 12), WINDBELL_NODE);
  g.box(MID - 1, ocY + 3, MID - 13, MID + 1, ocY + 4, MID - 11, P.turquoiseGem(MID, ocY + 3, MID - 12), WINDBELL_NODE);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 22), toLocalY(26), toLocalZ(D_WALL + 7.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x903028,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.0,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 22), toLocalY(26), toLocalZ(D_WALL + 7.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc89038,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.05,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 22), toLocalY(26), toLocalZ(C - 7.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x903028,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.1,
      phase: 2.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 22), toLocalY(26), toLocalZ(C - 7.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xc89038,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.15,
      phase: 3.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - 12), toLocalY(PLATE - 2), toLocalZ(MID)]),
      size: Object.freeze([0.84, 0.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x389088,
      pin: 'left',
      amplitude: 0.12,
      frequency: 2.3,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 12), toLocalY(PLATE - 2), toLocalZ(MID)]),
      size: Object.freeze([0.84, 0.36]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x389088,
      pin: 'left',
      amplitude: 0.12,
      frequency: 2.25,
      phase: 2.1,
    }),
  ]);
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([SULDE_NODE, LANTERN_NODE, WINDBELL_NODE]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  obj.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    if (Array.isArray(this.children)) {
      for (const ch of this.children) {
        if (ch?.name === name) return ch;
      }
    }
    if (Array.isArray(this.buffers)) {
      for (const b of this.buffers) {
        if (b?.name === name || b?.materialKey === name) return b;
      }
    }
    return null;
  };
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = createPalette();
  const glassPanes = [];

  buildCouncilPavilion(g, P, glassPanes);
  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: buildClothParts(),
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  return handle;
}
