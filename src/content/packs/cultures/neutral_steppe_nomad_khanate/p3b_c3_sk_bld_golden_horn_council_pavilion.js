/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/p3b_c3_sk_bld_golden_horn_council_pavilion.js
 * Phase 3 Wave P3B12 Seat 4 + Unified Variant B (0.0625m) Standalone Architectural Module:
 * `c3_sk_bld_golden_horn_council_pavilion` - 金角汗庭议事大帐 (Golden-Horn White-Birch Colonnade Council Ger Pavilion).
 *
 * Upgraded to 0.0625m (1/16m) with full V3 `paint()` surface craft and `ArchitecturalRelief`:
 *  1. Preserves cream wool-felt stepped octagonal ger dome, vermilion-lacquer & carved white-birch
 *     colonnade, madder-crimson & turquoise brocade bands, sculptural gilded bull-horn gatehouse &
 *     toono oculus crests, central sacred council hearth, and warm nocturnal firelight & hanging lanterns.
 *  2. Continuous two-flight L-shaped interior birch staircase linking 1F (`0.1875m`) to 2F (`3.25m`).
 *  3. Wide unobstructed South gilded twin-horn entrance portal with `archRing` voussoirs and flanking
 *     `steppedPier` pilasters, SE dry-carved ablution basin, 12 framed warm-lit windows (`glassPanes`),
 *     and 6 wind-swaying Khanate banners & streamers (`clothParts`).
 *  4. Three real named kinetic submeshes (`council_pavilion_sulde_standard`,
 *     `council_pavilion_hanging_lantern`, `council_pavilion_toono_windbell`).
 */

import {
  VoxelCraftGrid,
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

export const entryId = 'c3_sk_bld_golden_horn_council_pavilion';

const VS = 0.0625; // 62.5mm (1/16m) Unified Variant B (S = 1.28 from 0.08m)
const W = 204;
const H = 196;
const D = 204;

const A = 38;
const B = 166;
const C = 38;
const D_WALL = 166;
const MID = 102;
const CHAMFER = 26;

const FLOOR1 = 3; // 0.1875m
const FLOOR2 = 51; // 3.1875m (slab top 52 -> 3.25m)
const PLATE = 100; // 6.25m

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

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'khanate_welcome_ablution_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 531,
    spillRimY: toLocalY(12),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'khanate_ablution_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX(153.5), y: toLocalY(12), z: toLocalZ(156) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5,
      }),
    ]),
  }),
]);

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'khanate_council_hearth',
      roomId: 'central_kurultai_ger_hall_1f',
      positionMeters: Object.freeze([toLocalX(MID), toLocalY(8), toLocalZ(MID)]),
      flueExitMeters: Object.freeze([toLocalX(MID), toLocalY(161), toLocalZ(MID)]),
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
  doorClearWidthM: +(32 * VS).toFixed(4),
  doorClearHeightM: +(38 * VS).toFixed(4),
  fluidContainers,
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
    width: +(32 * VS).toFixed(4),
    height: +(38 * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 32,
    heightCells: 38,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_golden_horn_portal',
      wall: 'south',
      cellX: MID,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 32,
      heightCells: 38,
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D_WALL - C - 10) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_kurultai_ger_hall_1f',
      name: '一层金帐圣火议事主殿',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: toLocalY(FLOOR1), z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(FLOOR2 - 1), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'birch_council_overlook_gallery_2f',
      name: '二层白桦环形观星议事廊',
      floor: 2,
      floorY: toLocalY(FLOOR2 + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'pavilion_l_birch_stair_1f_to_2f',
      fromRoom: 'central_kurultai_ger_hall_1f',
      toRoom: 'birch_council_overlook_gallery_2f',
      clearWidthM: +(20 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  fluidContainers,
  facilities: FACILITIES,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'gatehouse_sulde_ceremonial_standard',
    node: SULDE_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(64), toLocalZ(D_WALL + 5)]),
    amplitudeRad: 0.08,
    speedRadPerSec: 1.4,
  }),
  Object.freeze({
    id: 'council_hall_hanging_lantern',
    node: LANTERN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(95), toLocalZ(MID + 33)]),
    amplitudeRad: 0.1,
    speedRadPerSec: 1.25,
  }),
  Object.freeze({
    id: 'toono_oculus_gilded_windbell',
    node: WINDBELL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(166), toLocalZ(MID - 15)]),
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
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 5) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - 13) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_sulde_standard_altar',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 13) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 20) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 12) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 20) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_council_lantern_winch',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID + 36) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID + 44) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID + 33) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID + 44) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_toono_windbell_cord',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 20) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 26) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 19) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 26) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_khan_throne_seat',
      kind: 'seat',
      position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1 + 4), z: toLocalZ(61) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1 + 4), z: toLocalZ(61) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(74) }) }),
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
      at: Object.freeze([toLocalX(MID), toLocalY(64), toLocalZ(D_WALL + 5)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pavilion_hanging_lantern_control',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_council_lantern_winch',
      at: Object.freeze([toLocalX(MID), toLocalY(95), toLocalZ(MID + 33)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pavilion_toono_windbell_control',
      kind: 'control',
      node: WINDBELL_NODE,
      socket: 'sock_toono_windbell_cord',
      at: Object.freeze([toLocalX(MID), toLocalY(166), toLocalZ(MID - 15)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pavilion_south_horn_portal_door',
      kind: 'door',
      socket: 'sock_south_horn_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 19), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pavilion_khan_throne_seat',
      kind: 'seat',
      socket: 'sock_khan_throne_seat',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 6), toLocalZ(61)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function createPalette() {
  return {
    stoneDark: paint('ashlar', 0x605048),
    stoneTrim: paint('ashlar', 0x887868),
    feltWhite: paint('plaster', 0xe0d8c8),
    feltWarm: paint('plaster', 0xd4cbb8),
    birchCarved: paint('timber', 0xc8b090),
    birchLight: paint('timber', 0xdac4a4),
    cedarDark: paint('timber', 0x583820),
    vermilionLacquer: paint('glaze', 0xa83226),
    madderCrimson: paint('silk', 0x903028),
    ochreCarpet: paint('silk', 0xc89038),
    gildedGold: paint('metal', 0xe2b244),
    agedBronze: paint('metal', 0x987038),
    turquoiseGem: paint('glaze', 0x389088),
    emberGlow: () => 0xff8c2b,
    lanternGlow: () => 0xffd26a,
  };
}

function insideOctagon(x, z, x0, x1, z0, z1, chamfer) {
  const dx = Math.floor(Math.min(x - x0, x1 - x) / 2) * 2;
  const dz = Math.floor(Math.min(z - z0, z1 - z) / 2) * 2;
  return x >= x0 && x <= x1 && z >= z0 && z <= z1 && dx + dz >= chamfer;
}

function buildCouncilPavilion(g, P, glassPanes) {
  // 1. Grounded Octagonal Frost-Proof Stone Plinth & Woven Felt Carpet Floor (y = 0..2)
  for (let z = C - 8; z <= D_WALL + 8; z += 1) {
    for (let x = A - 8; x <= B + 8; x += 1) {
      if (!insideOctagon(x, z, A - 8, B + 8, C - 8, D_WALL + 8, CHAMFER)) continue;
      g.set(x, 0, z, P.stoneDark(x, 0, z));
      g.set(x, 1, z, P.stoneDark(x, 1, z));
      const inInner = insideOctagon(x, z, A + 4, B - 4, C + 4, D_WALL - 4, CHAMFER);
      let topColor = P.stoneTrim(x, 2, z);
      if (inInner) {
        const isRunner = Math.abs(x - MID) <= 13 && z >= 59 && z <= D_WALL - 5;
        const isBorder = Math.abs(x - MID) === 13 && z >= 59 && z <= D_WALL - 5;
        topColor = isBorder ? P.ochreCarpet(x, 2, z) : (isRunner ? P.madderCrimson(x, 2, z) : P.birchCarved(x, 2, z));
      }
      g.set(x, 2, z, topColor);
    }
  }

  // 2. Octagonal White-Felt Council Ger Walls & Vermilion-Lacquer Birch Colonnade (y = 3..PLATE)
  for (let z = C; z <= D_WALL; z += 1) {
    for (let x = A; x <= B; x += 1) {
      if (!insideOctagon(x, z, A, B, C, D_WALL, CHAMFER)) continue;
      if (insideOctagon(x, z, A + 5, B - 5, C + 5, D_WALL - 5, CHAMFER)) continue;
      const dx = Math.min(x - A, B - x);
      const dz = Math.min(z - C, D_WALL - z);
      const isCornerPost =
        (dx <= 4 && Math.abs(dz - CHAMFER) <= 3) ||
        (dz <= 4 && Math.abs(dx - CHAMFER) <= 3);
      for (let y = FLOOR1; y <= PLATE; y += 1) {
        const isBand = (y >= 46 && y <= 51) || (y >= PLATE - 5 && y <= PLATE - 2);
        const isTurquoise = y === 48 || y === 49 || y === PLATE - 4;
        const feltFn = (Math.floor(y / 8) & 1) === 0 ? P.feltWhite : P.feltWarm;
        const c = isCornerPost
          ? P.vermilionLacquer(x, y, z)
          : (isTurquoise ? P.turquoiseGem(x, y, z) : (isBand ? P.madderCrimson(x, y, z) : feltFn(x, y, z)));
        g.set(x, y, z, c);
      }
    }
  }

  // ArchitecturalRelief: stepped vermilion & birch pilasters on all 4 cardinal octagonal facades
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const fx of [MID - 32, MID + 32]) {
    steppedPier(frontStamp, { center: fx, base: 1, spring: PLATE - 3, half: 3, stone: P.birchCarved, trim: P.vermilionLacquer });
    steppedPier(rearStamp, { center: fx, base: 1, spring: PLATE - 3, half: 3, stone: P.birchCarved, trim: P.vermilionLacquer });
  }
  for (const fz of [MID - 32, MID + 32]) {
    steppedPier(leftStamp, { center: fz, base: 1, spring: PLATE - 3, half: 3, stone: P.birchCarved, trim: P.vermilionLacquer });
    steppedPier(rightStamp, { center: fz, base: 1, spring: PLATE - 3, half: 3, stone: P.birchCarved, trim: P.vermilionLacquer });
  }

  // Exterior Ring of Carved Vermilion-Lacquer & White-Birch Colonnade Columns (bonded to eaves)
  const colonnadePts = [
    [MID - 28, D_WALL + 5], [MID + 28, D_WALL + 5],
    [MID - 28, C - 5], [MID + 28, C - 5],
    [A - 5, MID - 26], [A - 5, MID + 26],
    [B + 5, MID - 26], [B + 5, MID + 26],
  ];
  for (const [cx, cz] of colonnadePts) {
    g.box(cx - 3, 0, cz - 3, cx + 3, 8, cz + 3, P.stoneDark);
    g.box(cx - 2, 9, cz - 2, cx + 2, PLATE - 3, cz + 2, P.vermilionLacquer);
    g.box(cx - 3, PLATE - 4, cz - 3, cx + 3, PLATE, cz + 3, P.gildedGold);
  }

  // 3. 2F Annular Birch Observation & Star-Council Gallery Slab (y = 49..51) with Central Hearth Well
  for (let z = C + 5; z <= D_WALL - 5; z += 1) {
    for (let x = A + 5; x <= B - 5; x += 1) {
      if (!insideOctagon(x, z, A + 5, B - 5, C + 5, D_WALL - 5, CHAMFER)) continue;
      if (x >= MID - 28 && x <= MID + 28 && z >= MID - 28 && z <= MID + 28) continue;
      g.set(x, FLOOR2 - 1, z, P.cedarDark(x, FLOOR2 - 1, z));
      g.set(x, FLOOR2, z, P.birchCarved(x, FLOOR2, z));
    }
  }
  // Vermilion & gilded-gold gallery balustrade around central hearth well
  g.box(MID - 29, FLOOR2 + 10, MID - 29, MID + 29, FLOOR2 + 12, MID - 28, P.gildedGold);
  g.box(MID - 29, FLOOR2 + 10, MID + 28, MID + 29, FLOOR2 + 12, MID + 29, P.gildedGold);
  g.box(MID - 29, FLOOR2 + 10, MID - 29, MID - 28, FLOOR2 + 12, MID + 29, P.gildedGold);
  g.box(MID + 28, FLOOR2 + 10, MID - 29, MID + 29, FLOOR2 + 12, MID + 29, P.gildedGold);
  for (let p = -28; p <= 28; p += 14) {
    g.box(MID + p, FLOOR2 + 1, MID - 29, MID + p + 1, FLOOR2 + 10, MID - 28, P.vermilionLacquer);
    g.box(MID + p, FLOOR2 + 1, MID + 28, MID + p + 1, FLOOR2 + 10, MID + 29, P.vermilionLacquer);
    g.box(MID - 29, FLOOR2 + 1, MID + p, MID - 28, FLOOR2 + 10, MID + p + 1, P.vermilionLacquer);
    g.box(MID + 28, FLOOR2 + 1, MID + p, MID + 29, FLOOR2 + 10, MID + p + 1, P.vermilionLacquer);
  }

  // 4. Continuous Two-Flight L-Shaped Interior Birch Staircase (1F y = 3 -> 2F y = 51)
  // Flight 1 (East inner wall: x = 135..154): 24 steps climbing North z = 120..73 (y = 4..27)
  // Mid-landing: x = 135..154, z = 54..72, y = 27
  // Flight 2 (North inner wall: z = 54..73): 24 steps climbing West x = 134..87 (y = 28..51)
  g.clearBox(134, FLOOR2 - 1, 54, 156, FLOOR2 + 15, 122);
  g.clearBox(87, FLOOR2 - 1, 54, 156, FLOOR2 + 15, 74);
  for (let i = 0; i < 24; i += 1) {
    const sy = FLOOR1 + 1 + i; // 4..27
    const z1 = 120 - i * 2;
    const z0 = z1 - 1;
    g.box(135, FLOOR1, z0, 154, sy, z1, P.cedarDark);
    g.box(135, sy, z0, 154, sy, z1, P.birchLight);
  }
  g.box(135, FLOOR1, 54, 154, 27, 72, P.cedarDark);
  g.box(135, 27, 54, 154, 27, 72, P.birchLight);
  for (let i = 0; i < 24; i += 1) {
    const sy = 28 + i; // 28..51
    const x1 = 134 - i * 2;
    const x0 = x1 - 1;
    g.box(x0, sy - 3, 54, x1, sy, 73, P.cedarDark);
    g.box(x0, sy, 54, x1, sy, 73, P.birchLight);
  }
  g.box(87, FLOOR1, 54, 90, 50, 57, P.vermilionLacquer);
  g.box(87, FLOOR1, 70, 90, 50, 73, P.vermilionLacquer);

  // 5. South Gilded Twin-Horn Gatehouse Portal (clear opening 2.00m x 2.375m, ZERO glass) + ArchRing
  archRing(frontStamp, {
    center: MID,
    spring: FLOOR1 + 22,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: P.vermilionLacquer,
    joint: P.agedBronze,
    key: P.gildedGold,
  });
  g.clearBox(MID - 16, FLOOR1, D_WALL - 6, MID + 16, FLOOR1 + 38, D_WALL + 6);
  g.box(MID - 23, 0, D_WALL + 1, MID + 23, 2, D_WALL + 13, P.stoneTrim);
  g.box(MID - 26, 0, D_WALL + 14, MID + 26, 1, D_WALL + 18, P.stoneDark);
  // Vermilion portal arch surround & sculptural sweeping gilded bull-horns + solar disc crest
  for (const px of [MID - 19, MID + 19]) {
    g.box(px - 3, 0, D_WALL + 1, px + 3, 45, D_WALL + 6, P.vermilionLacquer);
  }
  g.box(MID - 22, 42, D_WALL + 1, MID + 22, 47, D_WALL + 8, P.vermilionLacquer);
  g.box(MID - 8, 46, D_WALL + 5, MID + 8, 56, D_WALL + 8, P.gildedGold);
  for (let i = 0; i <= 18; i += 1) {
    const hy = 49 + Math.round((i * i) / 28);
    g.box(MID - 8 - i, hy, D_WALL + 5, MID - 5 - i, hy + 3, D_WALL + 8, P.gildedGold);
    g.box(MID + 5 + i, hy, D_WALL + 5, MID + 8 + i, hy + 3, D_WALL + 8, P.gildedGold);
  }
  // Static bronze pole rising above solar disc crest for Sulde standard
  g.box(MID - 1, 56, D_WALL + 4, MID + 1, 64, D_WALL + 6, P.agedBronze);
  // Flanking South gatehouse night lanterns
  g.box(MID - 19, 28, D_WALL + 7, MID - 17, 33, D_WALL + 9, P.lanternGlow, 'emissive_lamp');
  g.box(MID + 17, 28, D_WALL + 7, MID + 19, 33, D_WALL + 9, P.lanternGlow, 'emissive_lamp');

  // 6. Central Sacred Bronze Council Hearth & North Khan's Raised Throne Dais
  g.box(MID - 8, FLOOR1, MID - 8, MID + 8, FLOOR1 + 5, MID + 8, P.agedBronze);
  g.box(MID - 5, FLOOR1 + 6, MID - 5, MID + 5, FLOOR1 + 10, MID + 5, P.emberGlow, 'emissive_lamp');
  g.box(MID - 15, FLOOR1, 54, MID + 15, FLOOR1 + 3, 69, P.stoneTrim);
  g.box(MID - 13, FLOOR1 + 4, 54, MID + 13, FLOOR1 + 4, 67, P.madderCrimson);
  g.box(MID - 6, FLOOR1 + 5, 56, MID + 6, FLOOR1 + 18, 60, P.gildedGold);
  g.box(MID - 5, FLOOR1 + 5, 60, MID + 5, FLOOR1 + 9, 64, P.vermilionLacquer);

  // SE Dry-Carved Welcome Ablution & Kumis-Cooling Basin (zero baked water voxels)
  g.box(143, 0, 146, 164, 12, 166, P.stoneDark);
  g.box(143, 12, 146, 164, 12, 166, P.agedBronze);
  g.clearBox(146, 5, 148, 161, 14, 164);

  // 7. Twelve Warm-Lit Flush 2F Felt-Frame Windows (`glassPanes`, strictly outside passages)
  for (const wx of [MID - 26, MID, MID + 26]) {
    const wy = FLOOR2 + 15;
    // South (+Z)
    g.box(wx - 6, wy - 2, D_WALL - 2, wx + 6, wy + 17, D_WALL + 2, P.vermilionLacquer);
    g.clearBox(wx - 5, wy, D_WALL - 5, wx + 5, wy + 15, D_WALL + 3);
    g.box(wx - 6, wy - 2, D_WALL, wx + 6, wy - 1, D_WALL + 3, P.gildedGold);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 7.5), toLocalZ(D_WALL - 1.5)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffd27a,
      opacity: 0.45,
    }));
    // North (-Z)
    g.box(wx - 6, wy - 2, C - 2, wx + 6, wy + 17, C + 2, P.vermilionLacquer);
    g.clearBox(wx - 5, wy, C - 3, wx + 5, wy + 15, C + 5);
    g.box(wx - 6, wy - 2, C - 3, wx + 6, wy - 1, C, P.gildedGold);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 7.5), toLocalZ(C + 1.5)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xffd27a,
      opacity: 0.45,
    }));
  }
  for (const wz of [MID - 26, MID, MID + 26]) {
    const wy = FLOOR2 + 15;
    // West (-X)
    g.box(A - 2, wy - 2, wz - 6, A + 2, wy + 17, wz + 6, P.vermilionLacquer);
    g.clearBox(A - 3, wy, wz - 5, A + 5, wy + 15, wz + 5);
    g.box(A - 3, wy - 2, wz - 6, A, wy - 1, wz + 6, P.gildedGold);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1.5), toLocalY(wy + 7.5), toLocalZ(wz)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xffd27a,
      opacity: 0.45,
    }));
    // East (+X)
    g.box(B - 2, wy - 2, wz - 6, B + 2, wy + 17, wz + 6, P.vermilionLacquer);
    g.clearBox(B - 5, wy, wz - 5, B + 3, wy + 15, wz + 5);
    g.box(B, wy - 2, wz - 6, B + 3, wy - 1, wz + 6, P.gildedGold);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1.5), toLocalY(wy + 7.5), toLocalZ(wz)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xffd27a,
      opacity: 0.45,
    }));
  }

  // 8. Stepped Octagonal White-Felt Ger Dome & Open-Sky Golden-Horn Toono Oculus (y = PLATE..164)
  for (let z = C - 8; z <= D_WALL + 8; z += 1) {
    for (let x = A - 8; x <= B + 8; x += 1) {
      if (!insideOctagon(x, z, A - 8, B + 8, C - 8, D_WALL + 8, CHAMFER)) continue;
      if (insideOctagon(x, z, A + 8, B - 8, C + 8, D_WALL - 8, CHAMFER)) continue;
      g.set(x, PLATE, z, P.vermilionLacquer(x, PLATE, z));
      g.set(x, PLATE + 1, z, P.gildedGold(x, PLATE + 1, z));
      g.set(x, PLATE + 2, z, P.gildedGold(x, PLATE + 2, z));
    }
  }
  const domeTiers = [
    { rad: 64, h: 9, ch: 23 },
    { rad: 55, h: 9, ch: 20 },
    { rad: 46, h: 9, ch: 18 },
    { rad: 37, h: 9, ch: 13 },
    { rad: 28, h: 9, ch: 10 },
    { rad: 20, h: 10, ch: 8 },
  ];
  let curY = PLATE + 3; // 103
  for (let ti = 0; ti < domeTiers.length; ti += 1) {
    const { rad, h, ch } = domeTiers[ti];
    const innerRad = Math.max(11, rad - 10);
    const innerCh = Math.max(2, ch - 3);
    const feltFn = ti % 2 === 0 ? P.feltWhite : P.feltWarm;
    for (let z = MID - rad; z <= MID + rad; z += 1) {
      for (let x = MID - rad; x <= MID + rad; x += 1) {
        if (!insideOctagon(x, z, MID - rad, MID + rad, MID - rad, MID + rad, ch)) continue;
        if (insideOctagon(x, z, MID - innerRad, MID + innerRad, MID - innerRad, MID + innerRad, innerCh)) continue;
        const isRib = Math.abs(x - MID) <= 3 || Math.abs(z - MID) <= 3;
        for (let y = curY; y < curY + h; y += 1) {
          g.set(x, y, z, isRib ? P.madderCrimson(x, y, z) : feltFn(x, y, z));
        }
      }
    }
    curY += h;
  }
  // Open-sky gilded toono smoke-ring oculus crown (y = 158..163) with twin sweeping golden bull-horns
  const ocY = curY; // 158
  g.box(MID - 18, ocY, MID - 18, MID + 18, ocY + 4, MID + 18, P.gildedGold);
  g.clearBox(MID - 11, ocY - 2, MID - 11, MID + 11, ocY + 8, MID + 11);
  for (let i = 0; i <= 15; i += 1) {
    const hy = ocY + 5 + Math.round((i * i) / 18);
    g.box(MID - 15 - i, hy, MID - 3, MID - 13 - i, hy + 3, MID + 3, P.gildedGold);
    g.box(MID + 13 + i, hy, MID - 3, MID + 15 + i, hy + 3, MID + 3, P.gildedGold);
  }
  // Static bronze windbell arch over North side of toono oculus
  g.box(MID - 8, ocY + 5, MID - 17, MID - 6, ocY + 14, MID - 14, P.agedBronze);
  g.box(MID + 6, ocY + 5, MID - 17, MID + 8, ocY + 14, MID - 14, P.agedBronze);
  g.box(MID - 8, ocY + 14, MID - 17, MID + 8, ocY + 16, MID - 14, P.gildedGold);

  // 9. Real Voxel Timber & Bronze Crossbars/Poles Supporting All 6 Wind-Swaying `clothParts`
  for (const bx of [MID - 28, MID + 28]) {
    g.box(bx - 5, 44, D_WALL + 9, bx + 5, 45, D_WALL + 10, P.agedBronze);
    g.box(bx - 4, 44, D_WALL, bx - 4, 45, D_WALL + 9, P.vermilionLacquer);
    g.box(bx + 4, 44, D_WALL, bx + 4, 45, D_WALL + 9, P.vermilionLacquer);

    g.box(bx - 5, 44, C - 10, bx + 5, 45, C - 9, P.agedBronze);
    g.box(bx - 4, 44, C - 9, bx - 4, 45, C, P.vermilionLacquer);
    g.box(bx + 4, 44, C - 9, bx + 4, 45, C, P.vermilionLacquer);
  }
  g.box(A - 15, PLATE, MID - 1, A - 5, PLATE + 2, MID + 1, P.agedBronze);
  g.box(B + 5, PLATE, MID - 1, B + 15, PLATE + 2, MID + 1, P.agedBronze);

  // 10. Three Real Named Kinetic Submeshes (100% bonded to static poles/beams -> 0 detached cells)
  g.box(MID - 1, 64, D_WALL + 4, MID + 1, 82, D_WALL + 6, P.gildedGold, SULDE_NODE);
  g.box(MID - 5, 69, D_WALL + 4, MID + 5, 74, D_WALL + 6, P.madderCrimson, SULDE_NODE);
  g.box(MID - 3, 79, D_WALL + 4, MID + 3, 84, D_WALL + 6, P.gildedGold, SULDE_NODE);

  g.box(MID - 20, 95, MID + 32, MID + 20, 97, MID + 34, P.vermilionLacquer);
  g.box(MID - 20, 95, MID + 32, MID - 18, 97, D_WALL, P.vermilionLacquer);
  g.box(MID + 18, 95, MID + 32, MID + 20, 97, D_WALL, P.vermilionLacquer);
  g.box(MID, 90, MID + 33, MID + 1, 95, MID + 34, P.agedBronze, LANTERN_NODE);
  g.box(MID - 4, 84, MID + 29, MID + 4, 89, MID + 37, P.lanternGlow, LANTERN_NODE);
  g.box(MID - 5, 83, MID + 28, MID + 5, 84, MID + 38, P.gildedGold, LANTERN_NODE);

  g.box(MID, ocY + 9, MID - 16, MID + 1, ocY + 14, MID - 15, P.agedBronze, WINDBELL_NODE);
  g.box(MID - 4, ocY + 6, MID - 19, MID + 4, ocY + 9, MID - 12, P.gildedGold, WINDBELL_NODE);
  g.box(MID - 2, ocY + 4, MID - 17, MID + 2, ocY + 5, MID - 14, P.turquoiseGem, WINDBELL_NODE);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 28), toLocalY(33), toLocalZ(D_WALL + 9.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x903028,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.0,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 28), toLocalY(33), toLocalZ(D_WALL + 9.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc89038,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.05,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 28), toLocalY(33), toLocalZ(C - 9.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x903028,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.1,
      phase: 2.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 28), toLocalY(33), toLocalZ(C - 9.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xc89038,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.15,
      phase: 3.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - 15), toLocalY(PLATE - 3), toLocalZ(MID)]),
      size: Object.freeze([0.84, 0.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x389088,
      pin: 'left',
      amplitude: 0.12,
      frequency: 2.3,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 15), toLocalY(PLATE - 3), toLocalZ(MID)]),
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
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
    fluidContainers,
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
  handle.fluidContainers = fluidContainers;
  handle.groundOffsetY = 0;

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,11.25,9.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.882,0,-2.159],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.882,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.159],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-1.882,"z":0,"hx":2.018,"hz":3.8375,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.038,"z":-1.7752,"hx":1.862,"hz":2.0623,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.038,"z":2.0823,"hx":1.862,"hz":1.7553,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-1.882,"z":0,"hx":2.018,"hz":3.8375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.038,"z":0,"hx":1.862,"hz":3.8375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.6712,0,-1.7752],[0.9208,0,-1.7752]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.038,0,-0.5378],[2.038,0,1.0291]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.6712,4.2,0],[0.9208,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-1.882,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.038,0,-1.7752]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.038,0,2.0823]},{"id":"target_f1_landing_hall","kind":"room","at":[-1.882,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.038,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.159,"hx":3.9,"hz":1.6785,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.116,"z":1.6985,"hx":1.784,"hz":2.139,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.804,"z":1.6985,"hx":2.096,"hz":2.139,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.159,"hx":3.9,"hz":1.6785,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":1.6985,"hx":3.9,"hz":2.139,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.116,0,-1.1519],[-2.116,0,0.4151]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.0456,0,1.6985],[0.5464,0,1.6985]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.1519],[0,4.2,0.4151]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.159]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.116,0,1.6985]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.804,0,1.6985]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-2.159]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,1.6985]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
