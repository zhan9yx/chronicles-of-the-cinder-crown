/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p3a_mountain_windbreak_hearth.js
 * Phase 3 Wave P3A04 Mastercraft prop module:
 * `c10_rdw_mountain_windbreak_hearth` (避风石火塘 / Mountain-Pass Windbreak Stone Hearth).
 *
 * High-pass traveler's dry-stacked granite windbreak hearth (reworked to fix `missing_glow`):
 * - Grounded at y = 0 on an alpine gravel-and-slate hearth apron with flat sitting stones.
 * - Dry-stacked crescent granite windbreak wall with lichen-patched windward boulders and
 *   a corbelled rear stone wind-baffle cowl housing a true hollow unobstructed vertical
 *   draft flue (`interiorMeta.flueChannels` & `facilities.hearths` with `flueTopPos`).
 * - Sunken circular ash-and-charcoal fire pit with incandescent glowing ember bed, hot coals,
 *   and thick multi-tongue flames sculpted in `emissive_lamp` (`0xff440a`/`0xff7018`/`0xffaa2a`,
 *   >= 2x2x2 solid cores so both LOD0 and LOD1 glow brightly under nighttime moonlight).
 * - Forged-iron tripod pot-hanger, hanging soot-darkened cast-iron kettle, and dry stacked pine kindling.
 */

import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c10_rdw_mountain_windbreak_hearth';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // small_props_culinary_relics standard (<= 0.008m)
const DIM_X = 128; // 1.024m
const DIM_Y = 96; // 0.768m
const DIM_Z = 104; // 0.832m

const CX = 64;
const CZ = 54;

export const facadePlan = Object.freeze({
  a: 12,
  b: 115,
  c: 12,
  d: 91,
  grade: 0,
  plate: 88,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 4..123 (cx = 64), z = 4..99 (cz = 52), y = 0..91 (minY = 0)
const NOMINAL_CX = 64;
const NOMINAL_CZ = 52;
const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const FLUE_BOUNDS_VOXELS = Object.freeze({
  x0: 60,
  y0: 14,
  z0: 22,
  x1: 68,
  y1: 95,
  z1: 28,
});

const HEARTH_PIT_VOXELS = Object.freeze({
  x0: 46,
  y0: 3,
  z0: 36,
  x1: 82,
  y1: 17,
  z1: 72,
});

const FLUE_TOP_POS = localNominal(64, 91, 25);

const FLUE_CHANNEL = Object.freeze({
  id: 'rear_cowl_draft_flue',
  kind: 'vertical_wind_baffle_flue',
  hearthBoundsVoxels: HEARTH_PIT_VOXELS,
  boundsVoxels: FLUE_BOUNDS_VOXELS,
  min: localNominal(FLUE_BOUNDS_VOXELS.x0, FLUE_BOUNDS_VOXELS.y0, FLUE_BOUNDS_VOXELS.z0),
  max: localNominal(FLUE_BOUNDS_VOXELS.x1 + 1, FLUE_BOUNDS_VOXELS.y1 + 1, FLUE_BOUNDS_VOXELS.z1 + 1),
  exitPosition: FLUE_TOP_POS,
  flueTopPos: FLUE_TOP_POS,
  hollow: true,
  openTop: true,
  hearthFloors: Object.freeze([0]),
});

const HEARTH_FACILITY = Object.freeze({
  id: 'mountain_pass_windbreak_firepit',
  kind: 'windbreak_stone_hearth',
  position: localNominal(CX, 6, CZ),
  firePitBoundsVoxels: HEARTH_PIT_VOXELS,
  firePitMin: localNominal(HEARTH_PIT_VOXELS.x0, HEARTH_PIT_VOXELS.y0, HEARTH_PIT_VOXELS.z0),
  firePitMax: localNominal(HEARTH_PIT_VOXELS.x1 + 1, HEARTH_PIT_VOXELS.y1 + 1, HEARTH_PIT_VOXELS.z1 + 1),
  flueChannelId: FLUE_CHANNEL.id,
  flueExit: FLUE_TOP_POS,
  flueTopPos: FLUE_TOP_POS,
  kettlePosition: localNominal(CX, 25, CZ),
  liveShaderFire: true,
  liveShaderSmoke: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

export const kineticParts = Object.freeze([]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(88 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([FLUE_CHANNEL]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '避风石火塘',
  nameZh: '避风石火塘',
  nameEn: 'Mountain-Pass Windbreak Stone Hearth',
  lore: '山口行旅干砌花岗岩半月形挡风石墙，围护下沉式炽炭篝火塘与背风烟道石罩，炭火橘红跃动映照锻铁三脚吊锅架与熏黑铁茶壶，墙外附高山苔藓地衣，旁备松木柴堆与平坦坐石。',
  category: 'prop',
  archetype: 'IsekaiRelicAndGuildArtifactBase',
  baseClass: 'IsekaiRelicAndGuildArtifactBase',
  polityId: 'highland_pass_network',
  grade: 0,
  footprintW: r3(120 * VOXEL_SIZE),
  footprintD: r3(96 * VOXEL_SIZE),
  totalHeightM: r3(92 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['mountain_pass', 'hearth', 'windbreak', 'camp', 'prop', 'waystation']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_hearth_light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.44 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.12, z: 0.016 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
  }),
  Object.freeze({
    id: 'sock_hearth_fuel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.36 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.12, z: 0.04 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0, z: 0.48 }) }),
  }),
  Object.freeze({
    id: 'sock_hearth_rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.272, y: 0, z: 0.48 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.272, y: 0.152, z: 0.24 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.272, y: 0, z: 0.56 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'light_hearth_firepit',
      kind: 'light',
      socket: 'sock_hearth_light',
      at: Object.freeze([0, 0.12, 0.016]),
    }),
    Object.freeze({
      id: 'fuel_hearth_firepit',
      kind: 'fuel',
      socket: 'sock_hearth_fuel',
      at: Object.freeze([0.32, 0.12, 0.04]),
      accepts: Object.freeze(['firewood', 'coal']),
      slots: 4,
    }),
    Object.freeze({
      id: 'rest_hearth_sitting_stone',
      kind: 'rest',
      socket: 'sock_hearth_rest',
      at: Object.freeze([-0.272, 0.152, 0.24]),
    }),
  ]),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'stone') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addGraniteStone(g, cx, y0, cz, rx, h, rz, color) {
  const x0 = Math.round(cx - rx);
  const x1 = Math.round(cx + rx);
  const z0 = Math.round(cz - rz);
  const z1 = Math.round(cz + rz);
  const y1 = Math.round(y0 + h - 1);
  if (h >= 4 && rx >= 3 && rz >= 3) {
    clampBox(g, x0 + 1, y0, z0 + 1, x1 - 1, y0, z1 - 1, color);
    clampBox(g, x0, y0 + 1, z0, x1, y1 - 1, z1, color);
    clampBox(g, x0 + 1, y1, z0 + 1, x1 - 1, y1, z1 - 1, color);
  } else {
    clampBox(g, x0, y0, z0, x1, y1, z1, color);
  }
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : ITEM_ID;
  const ctx = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: ['stone', 'emissive_lamp', 'iron', 'brass', 'timber', 'foliage'],
  });

  const P = {
    screeDark: coarsePaint('ashlar', 0x4b4f54, 6),
    screeMid: coarsePaint('ashlar', 0x676b70, 6),
    slateApron: coarsePaint('ashlar', 0x7c8085, 6),
    graniteDark: coarsePaint('ashlar', 0x595f66, 6),
    graniteBody: coarsePaint('ashlar', 0x787e85, 6),
    graniteLight: 0x9aa0a6,
    graniteWarm: 0x8f887d,
    sootStone: 0x2f3237,
    sootMid: 0x42464c,
    ashPale: 0xb7b4ac,
    ashMid: 0x8c8a84,
    charcoalBlack: 0x1c1e22,
    charcoalGrey: 0x33363c,
    emberDeep: 0xff440a,
    emberHot: 0xff7018,
    flameGold: 0xffaa2a,
    lichenChartreuse: 0x8d9c59,
    lichenPale: 0xaab47c,
    mossHighland: 0x556c47,
    pineBark: coarsePaint('timber', 0x543824, 6),
    pineSplit: 0xba8f5c,
    pineEndgrain: 0xcfa978,
    ironDark: 0x24282e,
    ironMid: 0x3a4048,
    kettleSoot: 0x181a1e,
    brassKnob: 0xc99c46,
    bronzeBail: 0x9c7634,
  };

  // =========================================================================
  // 1. GROUNDED ALPINE SCREE & SLATE HEARTH APRON (y = 0..4)
  // =========================================================================
  clampBox(g, 4, 0, 4, 123, 2, 99, P.screeDark);
  clampBox(g, 8, 3, 8, 119, 4, 95, P.screeMid);
  clampBox(g, 18, 4, 22, 110, 4, 86, P.slateApron);
  clampBox(g, 28, 4, 16, 100, 4, 92, P.slateApron);

  // =========================================================================
  // 2. SUNKEN CIRCULAR FIRE PIT, INCANDESCENT EMBER BED & LEAPING FLAMES (y = 3..17)
  // =========================================================================
  for (let z = CZ - 18; z <= CZ + 18; z += 1) {
    for (let x = CX - 18; x <= CX + 18; x += 1) {
      const d = Math.hypot(x - CX, z - CZ);
      if (d <= 17.5) {
        g.clearBox(x, 3, z, x, 6, z);
        const bedY = d <= 12 ? 4 : 3;
        const bedCol = d <= 10.5 ? P.charcoalGrey : d <= 14 ? P.ashMid : P.ashPale;
        clampBox(g, x, 3, z, x, bedY, z, bedCol);
      }
    }
  }

  // Thick glowing incandescent ember & coal bed (`emissive_lamp`, >= 2x2x2 cores for LOD0 + LOD1)
  for (let z = CZ - 12; z <= CZ + 12; z += 1) {
    for (let x = CX - 12; x <= CX + 12; x += 1) {
      const d = Math.hypot(x - CX, z - CZ);
      if (d <= 11.2) {
        const coalCol = d <= 5.5 ? P.flameGold : d <= 8.5 ? P.emberHot : P.emberDeep;
        const topY = d <= 7.0 ? 6 : 5;
        clampBox(g, x, 4, z, x, topY, z, coalCol, 'emissive_lamp');
      }
    }
  }

  // Crossed charred firewood logs resting atop the glowing ember bed
  strand(g, [[51, 6, 47], [75, 7, 60]], P.charcoalBlack, 1.5);
  strand(g, [[76, 6, 46], [53, 7, 62]], P.charcoalGrey, 1.4);
  strand(g, [[56, 6, 64], [71, 7, 44]], P.charcoalBlack, 1.3);

  // Glowing hot-coal pockets nestled between the logs (`emissive_lamp`, 3x3x3 blocks)
  for (const [kx, kz, col] of [
    [59, 50, P.emberHot],
    [68, 56, P.emberHot],
    [61, 59, P.emberDeep],
    [69, 49, P.emberDeep],
    [56, 56, P.emberHot],
    [64, 46, P.emberDeep],
  ]) {
    clampBox(g, kx - 1, 5, kz - 1, kx + 1, 8, kz + 1, col, 'emissive_lamp');
  }

  // Sculpted leaping fire tongues beneath the kettle (`emissive_lamp`, y = 7..17, kettle starts y = 18)
  // Central bright golden-amber flame core (thick 6x6 base tapering to 3x3 tip)
  clampBox(g, CX - 4, 7, CZ - 4, CX + 4, 10, CZ + 4, P.emberHot, 'emissive_lamp');
  clampBox(g, CX - 3, 9, CZ - 3, CX + 3, 13, CZ + 3, P.flameGold, 'emissive_lamp');
  clampBox(g, CX - 2, 13, CZ - 2, CX + 2, 16, CZ + 2, P.flameGold, 'emissive_lamp');
  clampBox(g, CX - 1, 16, CZ - 1, CX + 1, 17, CZ + 1, P.emberHot, 'emissive_lamp');

  // Four surrounding leaping flame tongues licking around the lower kettle sides (>= 2x2x2 thick)
  const tongues = [
    { x: CX - 7, z: CZ - 3, h: 14, baseCol: P.emberDeep, tipCol: P.emberHot },
    { x: CX + 7, z: CZ - 2, h: 15, baseCol: P.emberHot, tipCol: P.flameGold },
    { x: CX - 5, z: CZ + 6, h: 13, baseCol: P.emberDeep, tipCol: P.emberHot },
    { x: CX + 5, z: CZ + 6, h: 14, baseCol: P.emberHot, tipCol: P.flameGold },
  ];
  for (const t of tongues) {
    clampBox(g, t.x - 2, 6, t.z - 2, t.x + 2, 10, t.z + 2, t.baseCol, 'emissive_lamp');
    clampBox(g, t.x - 1, 10, t.z - 1, t.x + 1, t.h, t.z + 1, t.tipCol, 'emissive_lamp');
  }

  // Ring of rough dry-stacked hearth kerb stones around the fire pit (radius 18..24, y = 5..13)
  const kerbCount = 14;
  for (let i = 0; i < kerbCount; i += 1) {
    const ang = (i / kerbCount) * Math.PI * 2;
    const kx = CX + Math.cos(ang) * 21;
    const kz = CZ + Math.sin(ang) * 21;
    const h = 5 + (i % 3);
    addGraniteStone(
      g,
      kx,
      5,
      kz,
      4.2,
      h,
      4.2,
      i % 4 === 0 ? P.graniteWarm : P.graniteBody,
    );
    const ix = CX + Math.cos(ang) * 18.0;
    const iz = CZ + Math.sin(ang) * 18.0;
    clampBox(g, ix - 1, 5, iz - 1, ix + 1, 9, iz + 1, P.sootStone);
  }

  // =========================================================================
  // 3. DRY-STACKED GRANITE WINDBREAK CRESCENT WALL (y = 5..56)
  // =========================================================================
  const wallCourses = 8;
  for (let course = 0; course < wallCourses; course += 1) {
    const yBase = 5 + course * 6;
    const spanDeg = 164 - course * 8;
    const startDeg = -90 - spanDeg * 0.5;
    const endDeg = -90 + spanDeg * 0.5;
    const stepDeg = 15;
    const phaseOffset = (course % 2) * 7;

    for (let deg = startDeg + phaseOffset; deg <= endDeg; deg += stepDeg) {
      const rad = (deg * Math.PI) / 180;
      const distNorm = Math.abs(deg + 90) / 82;
      const rMid = 31 - course * 0.55;
      const bx = CX + Math.cos(rad) * rMid;
      const bz = CZ + Math.sin(rad) * rMid;
      const stoneHalf = Math.max(3.4, 5.6 - course * 0.22);
      const stoneColor =
        course === wallCourses - 1
          ? P.graniteLight
          : (Math.round(deg) + course) % 3 === 0
            ? P.graniteDark
            : P.graniteBody;

      const inThroat = Math.abs(bx - CX) < 9 && bz < 38 && yBase >= 12 && yBase <= 30;
      if (!inThroat) {
        addGraniteStone(g, bx, yBase, bz, stoneHalf, 6, stoneHalf, stoneColor);
      }

      if (course < 5 && distNorm < 0.72) {
        const sx = CX + Math.cos(rad) * (rMid - 4.4);
        const sz = CZ + Math.sin(rad) * (rMid - 4.4);
        clampBox(g, sx - 1, yBase, sz - 1, sx + 1, yBase + 4, sz + 1, course < 3 ? P.sootStone : P.sootMid);
      }
    }
  }

  const lichenSpots = [
    [34, 22, 33, 3, 4, 2, P.lichenChartreuse],
    [41, 35, 25, 3, 4, 2, P.lichenPale],
    [87, 29, 26, 3, 4, 2, P.lichenChartreuse],
    [94, 17, 34, 3, 4, 2, P.mossHighland],
    [48, 10, 17, 4, 4, 2, P.mossHighland],
    [80, 12, 17, 4, 4, 2, P.lichenChartreuse],
    [52, 47, 14, 3, 4, 2, P.lichenPale],
    [76, 51, 14, 3, 4, 2, P.lichenChartreuse],
    [28, 12, 45, 3, 4, 3, P.mossHighland],
    [100, 12, 45, 3, 4, 3, P.mossHighland],
  ];
  for (const [lx, ly, lz, rx, h, rz, col] of lichenSpots) {
    clampBox(g, lx - rx, ly, lz - rz, lx + rx, ly + h - 1, lz + rz, col, 'foliage');
  }

  // =========================================================================
  // 4. REAR STONE WIND-BAFFLE COWL & TRUE HOLLOW VERTICAL DRAFT FLUE (y = 5..91)
  // =========================================================================
  clampBox(g, 48, 5, 14, 80, 26, 34, P.graniteDark);
  clampBox(g, 50, 27, 15, 78, 48, 34, P.graniteBody);
  clampBox(g, 50, 34, 33, 78, 40, 38, P.graniteDark);
  clampBox(g, 52, 41, 32, 76, 48, 37, P.graniteBody);
  clampBox(g, 51, 49, 15, 77, 51, 36, P.graniteLight);
  clampBox(g, 52, 52, 16, 76, 68, 33, P.graniteBody);
  clampBox(g, 54, 69, 17, 74, 83, 32, P.graniteDark);
  clampBox(g, 52, 84, 15, 76, 86, 34, P.graniteLight);
  for (const px0 of [53, 70]) {
    for (const pz0 of [16, 29]) {
      clampBox(g, px0, 87, pz0, px0 + 5, 91, pz0 + 4, P.graniteWarm);
    }
  }
  clampBox(g, 55, 5, 11, 60, 56, 15, P.graniteDark);
  clampBox(g, 68, 5, 11, 73, 56, 15, P.graniteDark);
  clampBox(g, 54, 57, 12, 74, 59, 15, P.graniteLight);

  clampBox(g, 58, 12, 20, 70, 34, 34, P.sootStone);

  // Carve true hollow unobstructed draft flue & hearth throat
  g.clearBox(58, 12, 26, 70, 32, 40);
  g.clearBox(
    FLUE_BOUNDS_VOXELS.x0,
    FLUE_BOUNDS_VOXELS.y0,
    FLUE_BOUNDS_VOXELS.z0,
    FLUE_BOUNDS_VOXELS.x1,
    FLUE_BOUNDS_VOXELS.y1,
    FLUE_BOUNDS_VOXELS.z1,
  );

  // =========================================================================
  // 5. FORGED-IRON TRIPOD POT-HANGER & SOOT-DARKENED CAST-IRON KETTLE
  // =========================================================================
  const apex = [CX, 64, CZ];
  const feet = [
    [45, 11, 44],
    [83, 11, 44],
    [64, 11, 75],
  ];
  for (const foot of feet) {
    strand(g, [foot, apex], P.ironDark, 1.0, 'iron');
    clampBox(g, foot[0] - 2, foot[1] - 1, foot[2] - 2, foot[0] + 2, foot[1] + 1, foot[2] + 2, P.ironMid, 'iron');
  }
  clampBox(g, CX - 3, 62, CZ - 3, CX + 3, 66, CZ + 3, P.ironMid, 'iron');
  clampBox(g, CX - 1, 67, CZ - 1, CX + 1, 69, CZ + 1, P.brassKnob, 'brass');

  for (let y = 37; y <= 61; y += 4) {
    const toggle = (y % 8) === 1;
    clampBox(
      g,
      CX - (toggle ? 1 : 0),
      y,
      CZ - (toggle ? 0 : 1),
      CX + (toggle ? 1 : 0),
      y + 3,
      CZ + (toggle ? 0 : 1),
      P.ironMid,
      'iron',
    );
  }
  clampBox(g, CX - 1, 34, CZ - 1, CX + 1, 37, CZ + 1, P.bronzeBail, 'brass');

  for (let y = 18; y <= 31; y += 1) {
    const dy = (y - 24.5) / 6.5;
    const rad = Math.sqrt(Math.max(0, 1 - dy * dy * 0.85)) * 8.4;
    for (let z = CZ - 9; z <= CZ + 9; z += 1) {
      for (let x = CX - 9; x <= CX + 9; x += 1) {
        const d = Math.hypot(x - CX, z - CZ);
        if (d <= rad) {
          const kCol = y <= 22 ? P.kettleSoot : y <= 28 ? P.ironDark : P.ironMid;
          g.set(x, y, z, kCol, 'iron');
        }
      }
    }
  }
  clampBox(g, CX - 6, 31, CZ - 6, CX + 6, 32, CZ + 6, P.ironMid, 'iron');
  clampBox(g, CX - 4, 33, CZ - 4, CX + 4, 33, CZ + 4, P.ironDark, 'iron');
  clampBox(g, CX - 1, 34, CZ - 1, CX + 1, 35, CZ + 1, P.brassKnob, 'brass');
  strand(g, [[CX + 7, 23, CZ], [CX + 12, 26, CZ], [CX + 14, 30, CZ]], P.ironDark, 1.3, 'iron');
  strand(g, [[CX - 8, 29, CZ], [CX - 7, 35, CZ], [CX, 37, CZ], [CX + 7, 35, CZ], [CX + 8, 29, CZ]], P.bronzeBail, 1.0, 'brass');

  // =========================================================================
  // 6. STACKED PINE KINDLING & FLAT SITTING STONES (y = 5..21)
  // =========================================================================
  clampBox(g, 95, 5, 48, 115, 6, 50, P.pineBark, 'timber');
  clampBox(g, 95, 5, 64, 115, 6, 66, P.pineBark, 'timber');
  const logLayers = [
    { y: 7, xs: [96, 102, 108, 113] },
    { y: 12, xs: [98, 104, 110] },
    { y: 17, xs: [101, 107] },
  ];
  for (const layer of logLayers) {
    for (const lx of layer.xs) {
      clampBox(g, lx, layer.y, 47, lx + 4, layer.y + 4, 67, P.pineBark, 'timber');
      clampBox(g, lx + 1, layer.y + 4, 48, lx + 3, layer.y + 4, 66, P.pineSplit, 'timber');
      clampBox(g, lx + 1, layer.y + 1, 47, lx + 3, layer.y + 3, 47, P.pineEndgrain, 'timber');
      clampBox(g, lx + 1, layer.y + 1, 67, lx + 3, layer.y + 3, 67, P.pineEndgrain, 'timber');
    }
  }
  strand(g, [[93, 5, 68], [98, 16, 63]], P.pineSplit, 0.8, 'timber');
  strand(g, [[95, 5, 70], [101, 15, 65]], P.pineBark, 0.8, 'timber');

  addGraniteStone(g, 30, 5, 82, 12, 13, 10, P.graniteBody);
  clampBox(g, 20, 17, 74, 40, 18, 90, P.graniteWarm);
  clampBox(g, 22, 19, 76, 38, 19, 88, P.graniteLight);
  clampBox(g, 19, 5, 86, 24, 9, 91, P.mossHighland, 'foliage');

  addGraniteStone(g, 97, 5, 85, 13, 12, 9, P.graniteDark);
  clampBox(g, 86, 16, 78, 108, 17, 92, P.graniteBody);
  clampBox(g, 88, 18, 80, 106, 18, 90, P.graniteLight);
  clampBox(g, 104, 5, 88, 109, 9, 93, P.lichenChartreuse, 'foliage');

  // Re-assert true hollow unobstructed vertical draft flue as final safety pass
  g.clearBox(
    FLUE_BOUNDS_VOXELS.x0,
    FLUE_BOUNDS_VOXELS.y0,
    FLUE_BOUNDS_VOXELS.z0,
    FLUE_BOUNDS_VOXELS.x1,
    FLUE_BOUNDS_VOXELS.y1,
    FLUE_BOUNDS_VOXELS.z1,
  );

  ctx?.inspectGrid?.(g, 'root');

  const h = finish(
    resolvedId,
    g,
    { ...ctx, lodLevel: lod },
    {
      spec,
      facadePlan,
      interiorMeta,
      facilities,
      kineticParts,
      interactionSockets,
      atomicSpec,
      groundOffsetY: 0,
    },
  );
  if (h && typeof h === 'object') {
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
  }
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  ITEM_ID,
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  facilities,
  kineticParts,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
