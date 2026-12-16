/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/hm_01_mountain_windbreak_hearth.js
 * Skill 15 Mastercraft standalone prop module for HM-01 Seat 6:
 * `c10_rdw_mountain_windbreak_hearth` (避风石火塘 / Mountain-Pass Windbreak Stone Hearth).
 *
 * High-pass traveler's dry-stacked granite windbreak hearth:
 * - Grounded at y = 0 on an alpine gravel-and-slate hearth apron with flat sitting stones.
 * - Dry-stacked crescent granite windbreak wall with lichen-patched windward boulders and
 *   a corbelled rear stone wind-baffle cowl housing a TRUE hollow unobstructed vertical
 *   draft flue (`interiorMeta.flueChannels`; zero baked static fire or smoke voxels).
 * - Sunken circular ash-and-charcoal fire pit with charred timber stubs, forged-iron tripod
 *   pot-hanger, hanging soot-darkened cast-iron kettle, and dry stacked pine kindling.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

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
  y1: 14,
  z1: 72,
});

const FLUE_CHANNEL = Object.freeze({
  id: 'rear_cowl_draft_flue',
  kind: 'vertical_wind_baffle_flue',
  hearthBoundsVoxels: HEARTH_PIT_VOXELS,
  boundsVoxels: FLUE_BOUNDS_VOXELS,
  min: localNominal(FLUE_BOUNDS_VOXELS.x0, FLUE_BOUNDS_VOXELS.y0, FLUE_BOUNDS_VOXELS.z0),
  max: localNominal(FLUE_BOUNDS_VOXELS.x1 + 1, FLUE_BOUNDS_VOXELS.y1 + 1, FLUE_BOUNDS_VOXELS.z1 + 1),
  exitPosition: localNominal(64, 91, 25),
  hollow: true,
  openTop: true,
  hearthFloors: Object.freeze([0]),
});

const HEARTH_FACILITY = Object.freeze({
  id: 'mountain_pass_windbreak_firepit',
  kind: 'windbreak_stone_hearth',
  position: localNominal(CX, 5, CZ),
  firePitBoundsVoxels: HEARTH_PIT_VOXELS,
  firePitMin: localNominal(HEARTH_PIT_VOXELS.x0, HEARTH_PIT_VOXELS.y0, HEARTH_PIT_VOXELS.z0),
  firePitMax: localNominal(HEARTH_PIT_VOXELS.x1 + 1, HEARTH_PIT_VOXELS.y1 + 1, HEARTH_PIT_VOXELS.z1 + 1),
  flueChannelId: FLUE_CHANNEL.id,
  flueExit: FLUE_CHANNEL.exitPosition,
  kettlePosition: localNominal(CX, 25, CZ),
  liveShaderFire: true,
  liveShaderSmoke: true,
});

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
  lore: '山口行旅干砌花岗岩半月形挡风石墙，围护下沉式炭灰圆火塘与背风烟道石罩，架设锻铁三脚吊锅架与熏黑铁茶壶，墙外附高山苔藓地衣，旁备松木柴堆与平坦坐石。',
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

export const atomicSpec = Object.freeze({
  itemId: ITEM_ID,
  seat: 'HM-01-S6',
  nameZh: '避风石火塘',
  nameEn: 'Mountain-Pass Windbreak Stone Hearth',
  category: 'prop',
  baseClass: 'IsekaiRelicAndGuildArtifactBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  hearthCount: 1,
  flueChannelCount: 1,
  hasBakedFireOrSmoke: false,
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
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

// Chamfered dry-stacked granite boulder block that greedy-meshes cleanly under V3 prop vertex budgets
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

export function buildHm01MountainWindbreakHearth(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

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
  // Solid grounded stone slab at y = 0..2 so LOD0 and LOD1 both ground cleanly at y = 0
  clampBox(g, 4, 0, 4, 123, 2, 99, P.screeDark);
  clampBox(g, 8, 3, 8, 119, 4, 95, P.screeMid);
  // Flat stepped slate paver apron surrounding the sunken fire pit
  clampBox(g, 18, 4, 22, 110, 4, 86, P.slateApron);
  clampBox(g, 28, 4, 16, 100, 4, 92, P.slateApron);

  // =========================================================================
  // 2. SUNKEN CIRCULAR ASH-AND-CHARCOAL FIRE PIT & RING STONES (y = 2..14)
  // =========================================================================
  // Carve sunken pit bowl down to y = 3..4 (never below y = 2 so y = 0 remains sealed)
  for (let z = CZ - 18; z <= CZ + 18; z += 1) {
    for (let x = CX - 18; x <= CX + 18; x += 1) {
      const d = Math.hypot(x - CX, z - CZ);
      if (d <= 17.5) {
        g.clearBox(x, 3, z, x, 6, z);
        const bedY = d <= 11 ? 4 : 3;
        const bedCol = d <= 7.5 ? P.ashPale : d <= 12.5 ? P.ashMid : P.charcoalGrey;
        clampBox(g, x, 3, z, x, bedY, z, bedCol);
      }
    }
  }

  // Charred firewood stubs & charcoal chunks inside the pit (ZERO static fire or smoke voxels!)
  strand(g, [[53, 5, 48], [72, 6, 59]], P.charcoalBlack, 1.5);
  strand(g, [[74, 5, 47], [55, 6, 61]], P.charcoalGrey, 1.4);
  for (const [kx, kz] of [
    [59, 51],
    [66, 55],
    [62, 58],
    [68, 49],
    [56, 56],
  ]) {
    clampBox(g, kx - 1, 5, kz - 1, kx + 1, 6, kz + 1, (kx + kz) % 2 === 0 ? P.charcoalBlack : P.charcoalGrey);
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
      i % 4 === 0 ? P.graniteWarm : P.graniteBody
    );
    // Soot-darkened inner rim face toward the pit
    const ix = CX + Math.cos(ang) * 18.0;
    const iz = CZ + Math.sin(ang) * 18.0;
    clampBox(g, ix - 1, 5, iz - 1, ix + 1, 9, iz + 1, P.sootStone);
  }

  // =========================================================================
  // 3. DRY-STACKED GRANITE WINDBREAK CRESCENT WALL (y = 5..56)
  // =========================================================================
  // Crescent wall wrapping north, northwest, and northeast of the fire pit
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

      // Keep the lower rear hearth throat clear so smoke draws cleanly into the flue
      const inThroat = Math.abs(bx - CX) < 9 && bz < 38 && yBase >= 12 && yBase <= 30;
      if (!inThroat) {
        addGraniteStone(g, bx, yBase, bz, stoneHalf, 6, stoneHalf, stoneColor);
      }

      // Inner fire-facing soot staining on lower crescent courses
      if (course < 5 && distNorm < 0.72) {
        const sx = CX + Math.cos(rad) * (rMid - 4.4);
        const sz = CZ + Math.sin(rad) * (rMid - 4.4);
        clampBox(g, sx - 1, yBase, sz - 1, sx + 1, yBase + 4, sz + 1, course < 3 ? P.sootStone : P.sootMid);
      }
    }
  }

  // Windward lichen-patched boulders & alpine moss accents on outer crescent face (z = 12..48)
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
    clampBox(g, lx - rx, ly, lz - rz, lx + rx, ly + h - 1, lz + rz, col);
  }

  // =========================================================================
  // 4. REAR STONE WIND-BAFFLE COWL & TRUE HOLLOW VERTICAL DRAFT FLUE (y = 5..91)
  // =========================================================================
  clampBox(g, 48, 5, 14, 80, 26, 34, P.graniteDark);
  clampBox(g, 50, 27, 15, 78, 48, 34, P.graniteBody);
  // Corbelled stone smoke-gathering hood overhanging slightly toward the fire pit (y = 34..51)
  clampBox(g, 50, 34, 33, 78, 40, 38, P.graniteDark);
  clampBox(g, 52, 41, 32, 76, 48, 37, P.graniteBody);
  clampBox(g, 51, 49, 15, 77, 51, 36, P.graniteLight);
  // Upper wind-baffle chimney stack (y = 52..83) with stepped stone courses
  clampBox(g, 52, 52, 16, 76, 68, 33, P.graniteBody);
  clampBox(g, 54, 69, 17, 74, 83, 32, P.graniteDark);
  // Projecting stone wind-baffle crown coping ring (y = 84..91) - OPEN TOP OVER FLUE!
  clampBox(g, 52, 84, 15, 76, 86, 34, P.graniteLight);
  // Four corner stone wind-baffle cheek piers framing the open top flue exit (y = 87..91)
  for (const px0 of [53, 70]) {
    for (const pz0 of [16, 29]) {
      clampBox(g, px0, 87, pz0, px0 + 5, 91, pz0 + 4, P.graniteWarm);
    }
  }
  // Rear stone buttress ribs on the windward (north) face of the cowl
  clampBox(g, 55, 5, 11, 60, 56, 15, P.graniteDark);
  clampBox(g, 68, 5, 11, 73, 56, 15, P.graniteDark);
  clampBox(g, 54, 57, 12, 74, 59, 15, P.graniteLight);

  // Soot-darkened inner throat lining & gather mouth
  clampBox(g, 58, 12, 20, 70, 34, 34, P.sootStone);

  // CARVE TRUE HOLLOW UNOBSTRUCTED DRAFT FLUE & HEARTH THROAT!
  g.clearBox(58, 12, 26, 70, 32, 40);
  g.clearBox(
    FLUE_BOUNDS_VOXELS.x0,
    FLUE_BOUNDS_VOXELS.y0,
    FLUE_BOUNDS_VOXELS.z0,
    FLUE_BOUNDS_VOXELS.x1,
    FLUE_BOUNDS_VOXELS.y1,
    FLUE_BOUNDS_VOXELS.z1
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
    strand(g, [foot, apex], P.ironDark, 0.9, 'forged_metal');
    clampBox(g, foot[0] - 2, foot[1] - 1, foot[2] - 2, foot[0] + 2, foot[1] + 1, foot[2] + 2, P.ironMid, 'forged_metal');
  }
  // Forged iron apex collar ring & brass finial
  clampBox(g, CX - 3, 62, CZ - 3, CX + 3, 66, CZ + 3, P.ironMid, 'forged_metal');
  clampBox(g, CX - 1, 67, CZ - 1, CX + 1, 69, CZ + 1, P.brassKnob, 'forged_metal');

  // Vertical forged-iron suspension chain & pot hook (y = 36..62)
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
      'forged_metal'
    );
  }
  clampBox(g, CX - 1, 34, CZ - 1, CX + 1, 37, CZ + 1, P.bronzeBail, 'forged_metal');

  // Suspended Soot-Darkened Cast-Iron Kettle (centered at CX = 64, y = 18..31, CZ = 54)
  for (let y = 18; y <= 31; y += 1) {
    const dy = (y - 24.5) / 6.5;
    const rad = Math.sqrt(Math.max(0, 1 - dy * dy * 0.85)) * 8.4;
    for (let z = CZ - 9; z <= CZ + 9; z += 1) {
      for (let x = CX - 9; x <= CX + 9; x += 1) {
        const d = Math.hypot(x - CX, z - CZ);
        if (d <= rad) {
          const kCol = y <= 22 ? P.kettleSoot : y <= 28 ? P.ironDark : P.ironMid;
          g.set(x, y, z, kCol, 'forged_metal');
        }
      }
    }
  }
  // Kettle rim collar, domed lid & brass lid knob
  clampBox(g, CX - 6, 31, CZ - 6, CX + 6, 32, CZ + 6, P.ironMid, 'forged_metal');
  clampBox(g, CX - 4, 33, CZ - 4, CX + 4, 33, CZ + 4, P.ironDark, 'forged_metal');
  clampBox(g, CX - 1, 34, CZ - 1, CX + 1, 35, CZ + 1, P.brassKnob, 'forged_metal');
  // Curved kettle pouring spout pointing east (+X)
  strand(g, [[CX + 7, 23, CZ], [CX + 12, 26, CZ], [CX + 14, 30, CZ]], P.ironDark, 1.3, 'forged_metal');
  // Arched bronze bail handle rising from kettle ears to the pot hook
  strand(g, [[CX - 8, 29, CZ], [CX - 7, 35, CZ], [CX, 37, CZ], [CX + 7, 35, CZ], [CX + 8, 29, CZ]], P.bronzeBail, 0.8, 'forged_metal');

  // =========================================================================
  // 6. STACKED PINE KINDLING & FLAT SITTING STONES (y = 5..21)
  // =========================================================================
  // Dry stacked pine firewood & kindling tucked on the sheltered east side (x = 94..116, z = 46..68)
  clampBox(g, 95, 5, 48, 115, 6, 50, P.pineBark);
  clampBox(g, 95, 5, 64, 115, 6, 66, P.pineBark);
  const logLayers = [
    { y: 7, xs: [96, 102, 108, 113] },
    { y: 12, xs: [98, 104, 110] },
    { y: 17, xs: [101, 107] },
  ];
  for (const layer of logLayers) {
    for (const lx of layer.xs) {
      clampBox(g, lx, layer.y, 47, lx + 4, layer.y + 4, 67, P.pineBark);
      clampBox(g, lx + 1, layer.y + 4, 48, lx + 3, layer.y + 4, 66, P.pineSplit);
      clampBox(g, lx + 1, layer.y + 1, 47, lx + 3, layer.y + 3, 47, P.pineEndgrain);
      clampBox(g, lx + 1, layer.y + 1, 67, lx + 3, layer.y + 3, 67, P.pineEndgrain);
    }
  }
  strand(g, [[93, 5, 68], [98, 16, 63]], P.pineSplit, 0.7);
  strand(g, [[95, 5, 70], [101, 15, 65]], P.pineBark, 0.7);

  // Flat alpine granite sitting stones arranged on the leeward south & southwest side
  addGraniteStone(g, 30, 5, 82, 12, 13, 10, P.graniteBody);
  clampBox(g, 20, 17, 74, 40, 18, 90, P.graniteWarm);
  clampBox(g, 22, 19, 76, 38, 19, 88, P.graniteLight);
  clampBox(g, 19, 5, 86, 24, 9, 91, P.mossHighland);

  addGraniteStone(g, 97, 5, 85, 13, 12, 9, P.graniteDark);
  clampBox(g, 86, 16, 78, 108, 17, 92, P.graniteBody);
  clampBox(g, 88, 18, 80, 106, 18, 90, P.graniteLight);
  clampBox(g, 104, 5, 88, 109, 9, 93, P.lichenChartreuse);

  // Re-assert TRUE HOLLOW UNOBSTRUCTED VERTICAL DRAFT FLUE as final safety pass
  g.clearBox(
    FLUE_BOUNDS_VOXELS.x0,
    FLUE_BOUNDS_VOXELS.y0,
    FLUE_BOUNDS_VOXELS.z0,
    FLUE_BOUNDS_VOXELS.x1,
    FLUE_BOUNDS_VOXELS.y1,
    FLUE_BOUNDS_VOXELS.z1
  );

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    facadePlan,
    interiorMeta,
    facilities: Object.freeze({
      hearths: Object.freeze([HEARTH_FACILITY]),
    }),
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default buildHm01MountainWindbreakHearth;

export const build = buildHm01MountainWindbreakHearth;
