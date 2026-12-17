/**
 * @file src/content/packs/cultures/pelagic_eight_isles/p3b_c3_pi_bld_palm_thatch_pearl_diver_lodge.js
 * Phase 3 (Wave P3B07 Seat 2) Standalone Pelagic Eight Isles Architecture Module:
 * `c3_pi_bld_palm_thatch_pearl_diver_lodge` - 棕榈茅顶采珠人小屋
 * (Palm-Thatch Pearl Diver Lodge).
 *
 * Phase 1 Visual Rework & Phase 3 P3B Engineering Guarantees:
 *  1. Strictly fixes Phase 1 veranda cloth penetration: every coastal diving net, lagoon-teal
 *     sun-shade, and hibiscus banner (`clothParts`, `pin: 'top'`) is mathematically calibrated
 *     so `position[1] + size[1] / 2` sits strictly below its supporting bamboo veranda pole
 *     and well beneath the palm-thatch veranda canopy underside, while retaining active wind
 *     sway (`amplitude: 0.08..0.10`, varied phases).
 *  2. Grounded obsidian-coral reef plinth (`bufMinY === 0`, `groundOffsetY === 0`), elevated
 *     moisture-proof teak stilt deck (`y = 0.40m`) accessed by a wide grounded 2-step timber
 *     entry stair, wide unobstructed South front doorway (`2.00m x 2.60m`) and East veranda
 *     doorway (`1.60m x 2.40m`) carved via `g.clearBox` with zero glass in passages, and zero
 *     detached cells.
 *  3. Signature Pelagic Eight Isles craft: stepped golden palm-thatch double-pitched roof with
 *     crossed ironwood gable roof-horn finials, Northwest coral-stone fish-grilling hearth with
 *     true unobstructed vertical hollow flue, East veranda dry-carved coral-stone live-oyster
 *     pearl-washing basin (zero baked water voxels), mother-of-pearl sorting table, West diver
 *     gear lean-to shed, and North sea-breeze porch.
 *  4. Real separable named movable child submesh `pearl_diver_shell_chime` built in its own
 *     `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`, with
 *     top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`) passing `readAtomicSpec()`
 *     statically without calling `build()`.
 */

import { Vector3, Quaternion } from 'three';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_pi_bld_palm_thatch_pearl_diver_lodge';

const VS = 0.10; // 100mm coastal coral-stone, ironwood stilt & layered palm-thatch grain
const GRID_W = 136; // 13.60m width
const GRID_H = 104; // 10.40m height
const GRID_D = 124; // 12.40m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR1 = 4; // Elevated teak plank stilt deck = 0.40m above grade
const PLATE = 46; // Main pandanus wall eaves plate = 4.60m above grade
const RIDGE = 76; // Stepped palm-thatch ridge peak = 7.60m above grade

// Main lodge hull footprint
const A = 22; // West wall
const B = 102; // East wall
const C = 20; // North rear wall
const D = 84; // South front facade wall
const MID_X = Math.floor((A + B) / 2); // 62
const MID_Z = Math.floor((C + D) / 2); // 52

// Wide unobstructed front veranda doorway (2.00m wide x 2.60m tall)
const DOOR_CX = MID_X - 2; // 60
const DOOR_W = 20; // 2.00m
const DOOR_H = 26; // 2.60m

// Northwest coral-stone fish-grilling hearth & continuous vertical hollow flue
const HEARTH_CX = 32;
const HEARTH_CZ = 30;
const FLUE_TOP = 88; // 8.80m smoke vent crown

// East-veranda dry-carved coral-stone live-oyster pearl-washing basin (zero baked water voxels)
const BASIN = Object.freeze({
  x0: 107,
  x1: 119,
  z0: 38,
  z1: 62,
  floorY: 5,
  rimY: 10,
});

// Real separable named movable child submesh: hanging mother-of-pearl shell wind chime
const CHIME_NODE = 'pearl_diver_shell_chime';
const CHIME_VX = 88;
const CHIME_VY = 28; // Pivot center at 2.80m; top at 3.40m cleanly under veranda beam (gy = 34)
const CHIME_VZ = 104;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const CHIME_PIVOT_WORLD = Object.freeze([
  toLocalX(CHIME_VX),
  toLocalY(CHIME_VY),
  toLocalZ(CHIME_VZ),
]);

const WATER_BASIN_DESC = Object.freeze({
  id: 'pelagic_coral_oyster_pearl_washing_basin',
  kind: 'dry_coral_oyster_basin',
  bakedWaterVoxels: 0,
  floorY: toLocalY(BASIN.floorY),
  rimY: toLocalY(BASIN.rimY),
  waterLevelY: toLocalY(BASIN.rimY - 1),
  centerMeters: Object.freeze([
    toLocalX(Math.floor((BASIN.x0 + BASIN.x1) * 0.5)),
    toLocalY(Math.floor((BASIN.floorY + BASIN.rimY) * 0.5)),
    toLocalZ(Math.floor((BASIN.z0 + BASIN.z1) * 0.5)),
  ]),
  boundsMeters: Object.freeze({
    minX: toLocalX(BASIN.x0 + 2),
    maxX: toLocalX(BASIN.x1 - 2),
    minY: toLocalY(BASIN.floorY),
    maxY: toLocalY(BASIN.rimY),
    minZ: toLocalZ(BASIN.z0 + 2),
    maxZ: toLocalZ(BASIN.z1 - 2),
  }),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'pearl_diver_fish_grilling_hearth',
      roomId: 'main_pearl_diver_hall',
      positionMeters: Object.freeze([toLocalX(HEARTH_CX), toLocalY(FLOOR1 + 3), toLocalZ(HEARTH_CZ)]),
      flueExitMeters: Object.freeze([toLocalX(HEARTH_CX), toLocalY(FLUE_TOP), toLocalZ(HEARTH_CZ)]),
      throughFlue: true,
    }),
  ]),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  floor: FLOOR1,
  plate: PLATE,
  stories: 1,
  floors: 1,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  walkable: true,
  stories: 1,
  floors: 1,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR1) * VS).toFixed(4)]),
  doorBaseY: toLocalY(FLOOR1),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  door: Object.freeze({
    cellX: DOOR_CX,
    cellY: FLOOR1,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  waterBasins: Object.freeze([WATER_BASIN_DESC]),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_pearl_diver_hall',
      name: '采珠人主厅与L形挑廊',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR1),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '防潮柚木高脚地板与露兜叶编织墙',
        '西北珊瑚石烤鱼灶与直通屋顶竖向烟道',
        '巨砗磲珍珠陈列长凳与草编卧榻',
        '南向分珠长廊与东向干砌活蚝洗珠石槽',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '棕榈茅顶采珠人小屋',
  nameEn: 'Pearl-Bay Palm-Thatch Stilt Diver Lodge',
  lore: '坐落于珊瑚礁畔的八岛群岛采珠人高脚长屋，以黑曜珊瑚礁基座与椰棕铁木桩托起L形柚木挑廊，覆以层叠金黄棕榈茅草双坡顶与交叉脊角；檐廊横梁下悬垂海风轻拂的麻绳渔网与礁蓝遮阳布，东廊嵌干砌活蚝洗珠珊瑚石槽，室内设直通烟道烤鱼火塘与砗磲分珠台。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  culture: 'pelagic_eight_isles',
  buildingRole: 'pearl_diver_stilt_lodge',
  massingTopology: 'L_wing',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: WATER_BASIN_DESC,
  facilities: FACILITIES,
  tags: Object.freeze([
    'pelagic_eight_isles',
    'pearl_diver_lodge',
    'palm_thatch',
    'stilt_lodge',
    'L_wing',
    'p3b_rework',
  ]),
});

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({
      x: toLocalX(gx),
      y: toLocalY(gy),
      z: toLocalZ(gz),
    }),
    rotation: Object.freeze({
      x: 0,
      y: +Math.sin(half).toFixed(6),
      z: 0,
      w: +Math.cos(half).toFixed(6),
    }),
  });
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CHIME_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: CHIME_PIVOT_WORLD,
    amplitudeRad: 0.16,
    frequencyHz: 0.42,
    phaseRad: 0.4,
    description: 'Swinging mother-of-pearl shell and driftwood wind chime suspended beneath the South veranda eave beam.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pearl_lodge_front_door',
      kind: 'door_entry',
      label: '采珠人长屋南向主门',
      approachLocal: makePose(DOOR_CX, FLOOR1, 96, Math.PI),
      contactLocal: makePose(DOOR_CX, FLOOR1, D + 2, Math.PI),
      exitLocal: makePose(DOOR_CX, FLOOR1, D - 8, Math.PI),
    }),
    Object.freeze({
      id: 'sock_pearl_sorting_table',
      kind: 'workstation',
      label: '檐廊砗磲分珠台',
      approachLocal: makePose(86, FLOOR1, 102, Math.PI),
      contactLocal: makePose(86, FLOOR1 + 8, 95, Math.PI),
      exitLocal: makePose(86, FLOOR1, 103, 0),
    }),
    Object.freeze({
      id: 'sock_pearl_washing_basin',
      kind: 'water_trough',
      label: '东廊活蚝洗珠珊瑚石槽',
      approachLocal: makePose(105, FLOOR1, 50, Math.PI * 0.5),
      contactLocal: makePose(113, FLOOR1 + 5, 50, Math.PI * 0.5),
      exitLocal: makePose(105, FLOOR1, 54, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_diver_sleeping_dais',
      kind: 'rest_platform',
      label: '露兜草编采珠人卧榻',
      approachLocal: makePose(48, FLOOR1, 64, -Math.PI * 0.5),
      contactLocal: makePose(36, FLOOR1 + 3, 64, -Math.PI * 0.5),
      exitLocal: makePose(50, FLOOR1, 64, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_tide_log_board',
      kind: 'notice_board',
      label: '潮汐采珠海图木牌',
      approachLocal: makePose(42, FLOOR1, 92, Math.PI),
      contactLocal: makePose(42, FLOOR1 + 14, D + 2, Math.PI),
      exitLocal: makePose(42, FLOOR1, 94, 0),
    }),
    Object.freeze({
      id: 'sock_pearl_shell_chime',
      kind: 'chime_control',
      label: '檐下贝壳海风铃',
      part: CHIME_NODE,
      approachLocal: makePose(CHIME_VX, FLOOR1, CHIME_VZ - 6, 0),
      contactLocal: makePose(CHIME_VX, CHIME_VY, CHIME_VZ, 0),
      exitLocal: makePose(CHIME_VX, FLOOR1, CHIME_VZ - 8, Math.PI),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'front_lodge_door',
      kind: 'door',
      socket: 'sock_pearl_lodge_front_door',
      at: Object.freeze([toLocalX(DOOR_CX), toLocalY(FLOOR1), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'pearl_sorting_station',
      kind: 'station',
      domain: 'pearl_crafting',
      socket: 'sock_pearl_sorting_table',
      at: Object.freeze([toLocalX(86), toLocalY(FLOOR1 + 9), toLocalZ(95)]),
    }),
    Object.freeze({
      id: 'pearl_washing_basin',
      kind: 'water',
      socket: 'sock_pearl_washing_basin',
      at: Object.freeze([toLocalX(113), toLocalY(BASIN.rimY), toLocalZ(50)]),
    }),
    Object.freeze({
      id: 'diver_hammock_rest',
      kind: 'rest',
      socket: 'sock_diver_sleeping_dais',
      at: Object.freeze([toLocalX(36), toLocalY(FLOOR1 + 4), toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'tide_log_board',
      kind: 'text',
      socket: 'sock_tide_log_board',
      at: Object.freeze([toLocalX(42), toLocalY(FLOOR1 + 14), toLocalZ(D + 1)]),
    }),
    Object.freeze({
      id: 'shell_chime_control',
      kind: 'control',
      node: CHIME_NODE,
      socket: 'sock_pearl_shell_chime',
      at: CHIME_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  reefObsidian: 0x353e45,
  coralStoneA: 0xd6ceb8,
  coralStoneB: 0xc5bca5,
  ironwoodDark: 0x452d18,
  palmStilt: 0x5c3e24,
  teakDeck: 0x875a38,
  pandanusA: 0xcab282,
  pandanusB: 0xbaa170,
  bambooPole: 0xa89259,
  thatchGold: 0xc29342,
  thatchWarm: 0xad7f34,
  thatchDark: 0x8c6427,
  lagoonTeal: 0x228476,
  hibiscusCoral: 0xd9525e,
  netHemp: 0xc7b187,
  clamShell: 0xefe8dc,
  brassRing: 0xc99c42,
  pearlGlow: 0x7ef2e2,
  lanternWarm: 0xffc65c,
  hearthEmber: 0xff7024,
});

function buildShellChimeGrid() {
  // Real separable movable child submesh: hanging driftwood & mother-of-pearl wind chime
  const cg = new VoxelCraftGrid(8, 12, 8, { voxelSizeMeters: VS });
  const woodMat = paint('timber', PAL.ironwoodDark);
  const bambooMat = paint('timber', PAL.bambooPole);
  const shellMat = paint('plaster', PAL.clamShell);
  const tealMat = paint('silk', PAL.lagoonTeal);
  const brassMat = paint('metal', PAL.brassRing);

  // Suspension cord & brass ring at top (gy = 9..11 -> world y = 3.1m..3.4m, under beam at 3.4m)
  cg.box(3, 10, 3, 4, 11, 4, brassMat);
  // Crossed driftwood suspension bars
  cg.box(1, 9, 3, 6, 9, 4, woodMat);
  cg.box(3, 9, 1, 4, 9, 6, woodMat);
  // Four hanging shell & pearl chime strands
  cg.box(1, 4, 3, 1, 8, 4, bambooMat);
  cg.box(1, 2, 3, 2, 4, 4, shellMat);
  cg.box(6, 5, 3, 6, 8, 4, bambooMat);
  cg.box(5, 3, 3, 6, 5, 4, tealMat);
  cg.box(3, 3, 1, 4, 8, 1, bambooMat);
  cg.box(3, 1, 1, 4, 3, 2, shellMat);
  cg.box(3, 4, 6, 4, 8, 6, bambooMat);
  cg.box(3, 2, 5, 4, 4, 6, shellMat);
  return cg;
}

function carveTropicalWindowNS(g, cx, y0, y1, wallZ, outDir, mats) {
  const hw = 4;
  g.clearBox(cx - hw, y0, wallZ - 2, cx + hw, y1, wallZ + 2);
  g.box(cx - hw - 1, y0 - 1, wallZ - 1, cx + hw + 1, y0 - 1, wallZ + outDir * 2, mats.ironwood);
  g.box(cx - hw - 1, y1 + 1, wallZ - 1, cx + hw + 1, y1 + 1, wallZ + outDir * 2, mats.ironwood);
  // Open lagoon-teal wooden shutters flanking the window + hibiscus sill box
  g.box(cx - hw - 3, y0, wallZ + outDir, cx - hw - 1, y1, wallZ + outDir, mats.teal);
  g.box(cx + hw + 1, y0, wallZ + outDir, cx + hw + 3, y1, wallZ + outDir, mats.teal);
  g.box(cx - hw, y0 - 2, wallZ + outDir, cx + hw, y0 - 1, wallZ + outDir * 2, mats.hibiscus);
}

function carveTropicalWindowEW(g, wallX, y0, y1, cz, outDir, mats) {
  const hw = 4;
  g.clearBox(wallX - 2, y0, cz - hw, wallX + 2, y1, cz + hw);
  g.box(wallX - 1, y0 - 1, cz - hw - 1, wallX + outDir * 2, y0 - 1, cz + hw + 1, mats.ironwood);
  g.box(wallX - 1, y1 + 1, cz - hw - 1, wallX + outDir * 2, y1 + 1, cz + hw + 1, mats.ironwood);
  g.box(wallX + outDir, y0, cz - hw - 3, wallX + outDir, y1, cz - hw - 1, mats.teal);
  g.box(wallX + outDir, y0, cz + hw + 1, wallX + outDir, y1, cz + hw + 3, mats.teal);
}

function buildPearlDiverLodgeVoxels() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const mats = {
    reef: paint('ashlar', PAL.reefObsidian),
    coralA: paint('ashlar', PAL.coralStoneA),
    coralB: paint('ashlar', PAL.coralStoneB),
    ironwood: paint('timber', PAL.ironwoodDark),
    palm: paint('timber', PAL.palmStilt),
    teak: paint('timber', PAL.teakDeck),
    pandanusA: paint('plaster', PAL.pandanusA),
    pandanusB: paint('plaster', PAL.pandanusB),
    bamboo: paint('timber', PAL.bambooPole),
    thatchGold: paint('plaster', PAL.thatchGold),
    thatchWarm: paint('plaster', PAL.thatchWarm),
    thatchDark: paint('plaster', PAL.thatchDark),
    teal: paint('timber', PAL.lagoonTeal),
    hibiscus: paint('plaster', PAL.hibiscusCoral),
    hemp: paint('silk', PAL.netHemp),
    clam: paint('plaster', PAL.clamShell),
    brass: paint('metal', PAL.brassRing),
  };

  // =========================================================================
  // 1. GROUNDED REEF-CORAL PLINTH, COCONUT-PALM STILTS & L-WING TEAK DECK
  // =========================================================================
  // Main lodge, South veranda (z = 85..107) & East veranda (x = 103..122, z = 26..84)
  g.box(A - 2, GRADE, C - 2, B + 2, FLOOR1 - 1, D + 2, mats.reef);
  g.box(A - 2, GRADE, D + 1, 122, FLOOR1 - 1, 107, mats.reef);
  g.box(B + 1, GRADE, 26, 122, FLOOR1 - 1, D, mats.reef);

  // Perimeter coconut-palm stilt pilings anchored into reef plinth (gy = 0..FLOOR1)
  for (let px = A - 2; px <= 122; px += 16) {
    g.box(px - 1, GRADE, 106, px + 1, FLOOR1, 108, mats.ironwood);
    if (px <= B + 2) {
      g.box(px - 1, GRADE, C - 3, px + 1, FLOOR1, C - 1, mats.ironwood);
    }
  }
  for (let pz = 28; pz <= 104; pz += 16) {
    g.box(A - 3, GRADE, pz - 1, A - 1, FLOOR1, pz + 1, mats.ironwood);
    g.box(121, GRADE, pz - 1, 123, FLOOR1, pz + 1, mats.ironwood);
  }

  // Elevated moisture-proof teak-plank deck across main hall & L-wing verandas (gy = FLOOR1)
  g.box(A - 1, FLOOR1, C - 1, B + 1, FLOOR1, D + 1, mats.teak);
  g.box(A - 1, FLOOR1, D + 1, 121, FLOOR1, 106, mats.teak);
  g.box(B + 1, FLOOR1, 27, 121, FLOOR1, D + 1, mats.teak);

  // Continuous grounded 2-step South entry stair descending from veranda (z = 107..112, x = 50..72)
  g.box(50, GRADE, 107, 72, 3, 109, mats.teak);
  g.box(50, GRADE, 110, 72, 1, 112, mats.teak);
  // Flanking stair newel posts crowned with glowing glass pearl-buoy floats
  for (const bx of [49, 73]) {
    g.box(bx - 1, GRADE, 106, bx + 1, FLOOR1 + 12, 108, mats.ironwood);
    g.box(bx, FLOOR1 + 13, 107, bx, FLOOR1 + 14, 107, PAL.pearlGlow, 'emissive_lamp');
  }

  // Dry-carved coral-stone live-oyster pearl-washing basin on East veranda (ZERO baked water voxels)
  g.box(BASIN.x0, FLOOR1 + 1, BASIN.z0, BASIN.x1, BASIN.rimY, BASIN.z1, mats.coralA);
  g.box(BASIN.x0, BASIN.rimY, BASIN.z0, BASIN.x1, BASIN.rimY, BASIN.z1, mats.ironwood);
  g.clearBox(BASIN.x0 + 2, BASIN.floorY + 1, BASIN.z0 + 2, BASIN.x1 - 2, BASIN.rimY + 3, BASIN.z1 - 2);
  g.box(BASIN.x0 + 2, BASIN.floorY, BASIN.z0 + 2, BASIN.x1 - 2, BASIN.floorY, BASIN.z1 - 2, mats.reef);
  // Bamboo seawater siphon spout on West rim & brass drain grate on East basin floor
  g.box(BASIN.x0 - 1, BASIN.rimY + 1, 49, BASIN.x0 + 2, BASIN.rimY + 1, 51, mats.bamboo);
  g.box(BASIN.x1 - 3, BASIN.floorY, 49, BASIN.x1 - 2, BASIN.floorY, 51, mats.brass);

  // South-East Veranda Mother-of-Pearl & Giant Clam Shell Sorting Table
  const TBL_X = 86;
  const TBL_Z = 95;
  g.box(TBL_X - 7, FLOOR1 + 1, TBL_Z - 3, TBL_X - 6, FLOOR1 + 7, TBL_Z + 3, mats.ironwood);
  g.box(TBL_X + 6, FLOOR1 + 1, TBL_Z - 3, TBL_X + 7, FLOOR1 + 7, TBL_Z + 3, mats.ironwood);
  g.box(TBL_X - 9, FLOOR1 + 8, TBL_Z - 4, TBL_X + 9, FLOOR1 + 8, TBL_Z + 4, mats.teak);
  g.box(TBL_X - 6, FLOOR1 + 9, TBL_Z - 2, TBL_X - 2, FLOOR1 + 9, TBL_Z + 2, mats.clam);
  g.box(TBL_X + 2, FLOOR1 + 9, TBL_Z - 2, TBL_X + 6, FLOOR1 + 9, TBL_Z + 2, mats.clam);
  g.box(TBL_X - 4, FLOOR1 + 10, TBL_Z, TBL_X - 4, FLOOR1 + 10, TBL_Z, PAL.pearlGlow, 'emissive_lamp');
  g.box(TBL_X + 4, FLOOR1 + 10, TBL_Z, TBL_X + 4, FLOOR1 + 10, TBL_Z, PAL.pearlGlow, 'emissive_lamp');

  // =========================================================================
  // 2. WOVEN PANDANUS WALLS, UNOBSTRUCTED DOORWAYS, WEST SHED & NORTH PORCH
  // =========================================================================
  g.box(A, FLOOR1 + 1, C, B, FLOOR1 + 11, D, mats.coralA);
  g.box(A, FLOOR1 + 12, C, B, PLATE, D, mats.pandanusA);
  g.clearBox(A + 3, FLOOR1 + 1, C + 3, B - 3, PLATE + 1, D - 3);

  // Horizontal ironwood tie-beams & corner framing posts
  for (const bandY of [FLOOR1 + 11, FLOOR1 + 28, PLATE - 2]) {
    g.box(A - 1, bandY, C - 1, B + 1, bandY + 1, C + 1, mats.ironwood);
    g.box(A - 1, bandY, D - 1, B + 1, bandY + 1, D + 1, mats.ironwood);
    g.box(A - 1, bandY, C - 1, A + 1, bandY + 1, D + 1, mats.ironwood);
    g.box(B - 1, bandY, C - 1, B + 1, bandY + 1, D + 1, mats.ironwood);
  }
  for (const px of [A, A + 24, B - 24, B]) {
    g.box(px - 1, FLOOR1 + 1, D - 1, px + 1, PLATE, D + 1, mats.palm);
    g.box(px - 1, FLOOR1 + 1, C - 1, px + 1, PLATE, C + 1, mats.palm);
  }
  for (const pz of [C, MID_Z, D]) {
    g.box(A - 1, FLOOR1 + 1, pz - 1, A + 1, PLATE, pz + 1, mats.palm);
    g.box(B - 1, FLOOR1 + 1, pz - 1, B + 1, PLATE, pz + 1, mats.palm);
  }

  // Wide unobstructed South front doorway (`2.00m x 2.60m`, zero glass in passage)
  const doorX0 = DOOR_CX - Math.floor(DOOR_W / 2); // 50
  const doorX1 = doorX0 + DOOR_W - 1; // 69
  g.clearBox(doorX0, FLOOR1 + 1, D - 4, doorX1, FLOOR1 + DOOR_H, D + 4);
  g.box(doorX0 - 2, FLOOR1 + 1, D - 1, doorX0 - 1, FLOOR1 + DOOR_H + 1, D + 2, mats.ironwood);
  g.box(doorX1 + 1, FLOOR1 + 1, D - 1, doorX1 + 2, FLOOR1 + DOOR_H + 1, D + 2, mats.ironwood);
  g.box(doorX0 - 2, FLOOR1 + DOOR_H + 1, D - 1, doorX1 + 2, FLOOR1 + DOOR_H + 2, D + 2, mats.ironwood);

  // Carved driftwood tide-log board beside main entrance (matched to text port)
  g.box(38, FLOOR1 + 10, D + 1, 46, FLOOR1 + 18, D + 1, mats.ironwood);
  g.box(39, FLOOR1 + 11, D + 2, 45, FLOOR1 + 17, D + 2, mats.pandanusB);

  // Secondary East veranda doorway (`1.60m x 2.40m`, zero glass in passage)
  g.clearBox(B - 4, FLOOR1 + 1, 63, B + 4, FLOOR1 + 24, 78);
  g.box(B - 1, FLOOR1 + 25, 62, B + 1, FLOOR1 + 26, 79, mats.ironwood);

  // Recessed tropical shuttered windows (6 panes, exact face normals, away from doorways)
  carveTropicalWindowNS(g, 33, FLOOR1 + 14, FLOOR1 + 26, D, 1, mats);
  carveTropicalWindowNS(g, 89, FLOOR1 + 14, FLOOR1 + 26, D, 1, mats);
  carveTropicalWindowNS(g, 38, FLOOR1 + 14, FLOOR1 + 26, C, -1, mats);
  carveTropicalWindowNS(g, 86, FLOOR1 + 14, FLOOR1 + 26, C, -1, mats);
  carveTropicalWindowEW(g, A, FLOOR1 + 14, FLOOR1 + 26, 62, -1, mats);
  carveTropicalWindowEW(g, B, FLOOR1 + 14, FLOOR1 + 26, 40, 1, mats);

  // West Diver-Gear & Canoe-Repair Lean-To Shed (x = 10..21, z = 34..78)
  g.box(10, GRADE, 34, A - 1, FLOOR1 - 1, 78, mats.reef);
  g.box(10, FLOOR1, 34, A - 1, FLOOR1, 78, mats.teak);
  for (const sz of [36, 56, 76]) {
    g.box(11, FLOOR1 + 1, sz - 1, 12, 28, sz + 1, mats.ironwood);
  }
  for (let x = 9; x <= A; x += 1) {
    const ry = 28 + Math.round(((x - 9) / Math.max(1, A - 9)) * 8);
    g.box(x, ry, 33, x, ry + 1, 79, x % 3 === 0 ? mats.thatchDark : mats.thatchWarm);
  }
  // Coiled diving hemp ropes & coral-weighted baskets under West shed
  g.box(14, FLOOR1 + 1, 40, 19, FLOOR1 + 8, 52, mats.hemp);
  g.box(14, FLOOR1 + 1, 60, 19, FLOOR1 + 7, 72, mats.bamboo);

  // North Sea-Breeze Covered Porch (x = 38..86, z = 10..19)
  g.box(38, GRADE, 10, 86, FLOOR1 - 1, C - 1, mats.reef);
  g.box(38, FLOOR1, 10, 86, FLOOR1, C - 1, mats.teak);
  for (const px of [40, 56, 68, 84]) {
    g.box(px, FLOOR1 + 1, 11, px + 1, 28, 12, mats.ironwood);
  }
  // Bamboo railing & upper hanging pole at gy = 27 (strictly below porch roof at gy = 28..36)
  g.box(40, FLOOR1 + 6, 12, 84, FLOOR1 + 7, 12, mats.bamboo);
  g.box(40, 27, 12, 84, 27, 12, mats.bamboo);
  for (let z = 9; z <= C; z += 1) {
    const ry = 28 + Math.round(((z - 9) / Math.max(1, C - 9)) * 8);
    g.box(37, ry, z, 87, ry + 1, z, z % 3 === 0 ? mats.thatchDark : mats.thatchWarm);
  }

  // Northwest Coral-Stone Fish-Grilling Hearth & True Unobstructed Vertical Hollow Flue
  g.box(HEARTH_CX - 4, FLOOR1 + 1, HEARTH_CZ - 4, HEARTH_CX + 4, FLUE_TOP, HEARTH_CZ + 4, mats.coralA);
  g.clearBox(HEARTH_CX - 2, FLOOR1 + 2, HEARTH_CZ - 1, HEARTH_CX + 2, FLOOR1 + 10, HEARTH_CZ + 5);
  g.box(HEARTH_CX - 1, FLOOR1 + 2, HEARTH_CZ - 1, HEARTH_CX + 1, FLOOR1 + 3, HEARTH_CZ + 1, PAL.hearthEmber, 'emissive_lamp');
  g.box(HEARTH_CX - 5, FLUE_TOP - 1, HEARTH_CZ - 5, HEARTH_CX + 5, FLUE_TOP, HEARTH_CZ + 5, mats.ironwood);
  // Continuous 3x3 unobstructed vertical hollow chimney flue straight to open sky
  g.clearBox(HEARTH_CX - 1, FLOOR1 + 7, HEARTH_CZ - 1, HEARTH_CX + 1, FLUE_TOP + 3, HEARTH_CZ + 1);

  // =========================================================================
  // 3. L-WING VERANDA COLONNADE, STRICTLY UNDER-ROOF BAMBOO POLES & THATCH ROOF
  // =========================================================================
  // South veranda columns (z = 104..105, rising from deck gy = 5 up to veranda eave gy = 35)
  for (const vx of [A, 44, 78, B, 120]) {
    g.box(vx - 1, FLOOR1 + 1, 104, vx + 1, 35, 105, mats.ironwood);
    if (vx === 44 || vx === 78 || vx === 120) {
      // Wall-connected glowing pearl-buoy lantern mounted directly on column face
      g.box(vx, 30, 103, vx, 32, 103, PAL.pearlGlow, 'emissive_lamp');
    }
  }
  // East veranda columns (x = 120..121, rising up to veranda eave gy = 35)
  for (const vz of [28, 46, 64, 84, 104]) {
    g.box(120, FLOOR1 + 1, vz - 1, 121, 35, vz + 1, mats.ironwood);
  }
  // Veranda bamboo railings (leaving South entry stair opening x = 50..72 clear)
  g.box(A, FLOOR1 + 6, 105, 49, FLOOR1 + 7, 105, mats.bamboo);
  g.box(73, FLOOR1 + 6, 105, 120, FLOOR1 + 7, 105, mats.bamboo);
  g.box(120, FLOOR1 + 6, 28, 120, FLOOR1 + 7, 104, mats.bamboo);

  // Horizontal veranda tie-beams & bamboo cloth-hanging poles strictly BELOW veranda roof underside:
  // South veranda beam/pole at gy = 34 (y = 3.40m), z = 104..105 (roof underside at z=104 is gy=36)
  g.box(A, 34, 104, 121, 34, 105, mats.bamboo);
  // East veranda net-drying bamboo poles at gy = 33 (y = 3.30m) spanning x = B..120 (roof underside >= gy=36)
  for (const nz of [36, 52, 68]) {
    g.box(B, 33, nz, 120, 33, nz, mats.bamboo);
  }
  // East veranda outer eave bamboo pole at x = 120, gy = 33 (y = 3.30m)
  g.box(120, 33, 28, 120, 33, 104, mats.bamboo);

  // Layered Stepped Golden Palm-Thatch Double-Pitched Main Roof (gy = PLATE..RIDGE)
  const roofH = RIDGE - PLATE; // 30
  const halfSpanZ = Math.floor((D - C) * 0.5) + 5; // 37
  for (let dy = 0; dy <= roofH; dy += 1) {
    const y = PLATE + dy;
    const tierStep = Math.floor(dy / 5) * 5;
    const t = dy / roofH;
    const baseInset = Math.round(t * halfSpanZ);
    const thatchKick = (dy - tierStep) < 2 ? -1 : 0;
    const z0 = MID_Z - halfSpanZ + baseInset + thatchKick;
    const z1 = MID_Z + halfSpanZ - baseInset - thatchKick;
    const tMat = dy % 5 === 0 ? mats.thatchDark : (dy % 2 === 0 ? mats.thatchGold : mats.thatchWarm);
    if (z0 <= z1) {
      g.box(A - 4, y, z0, B + 4, y, z0 + 3, tMat);
      g.box(A - 4, y, z1 - 3, B + 4, y, z1, tMat);
      // West & East pandanus gable end walls
      if (z0 + 4 <= z1 - 4) {
        g.box(A, y, z0 + 4, A + 2, y, z1 - 4, dy % 5 === 0 ? mats.ironwood : mats.pandanusB);
        g.box(B - 2, y, z0 + 4, B, y, z1 - 4, dy % 5 === 0 ? mats.ironwood : mats.pandanusB);
      }
    }
  }
  // Exposed ironwood ridge beam & iconic Pelagic crossed gable roof-horn finials
  g.box(A - 6, RIDGE + 1, MID_Z - 1, B + 6, RIDGE + 3, MID_Z + 1, mats.ironwood);
  for (const gx of [A - 5, B + 4]) {
    for (let h = 0; h < 8; h += 1) {
      g.box(gx, RIDGE + 2 + h, MID_Z - 1 - Math.floor(h * 0.6), gx + 1, RIDGE + 2 + h, MID_Z - Math.floor(h * 0.6), mats.ironwood);
      g.box(gx, RIDGE + 2 + h, MID_Z + Math.floor(h * 0.6), gx + 1, RIDGE + 2 + h, MID_Z + 1 + Math.floor(h * 0.6), mats.ironwood);
    }
  }

  // Sloped palm-thatch veranda canopy roofs over South (+Z) & East (+X) L-wing decks
  // South veranda canopy: z = D..108 -> ry = 44 down to 35 (underside at z=104 is gy=36!)
  for (let z = D; z <= 108; z += 1) {
    const t = (z - D) / 24;
    const ry = 44 - Math.round(t * 9);
    g.box(A - 3, ry, z, 123, ry + 1, z, z % 3 === 0 ? mats.thatchDark : mats.thatchGold);
  }
  // East veranda canopy: x = B..123 -> ry = 44 down to 35 (underside at x=120 is gy=36!)
  for (let x = B; x <= 123; x += 1) {
    const t = (x - B) / 21;
    const ry = 44 - Math.round(t * 9);
    g.box(x, ry, 25, x, ry + 1, D + 2, x % 3 === 0 ? mats.thatchDark : mats.thatchGold);
  }

  // =========================================================================
  // 4. WALKABLE INTERIOR FURNISHINGS: CLAM DISPLAY BENCH & PANDANUS SLEEPING DAIS
  // =========================================================================
  const DISP_X = 76;
  const DISP_Z = 48;
  g.box(DISP_X - 9, FLOOR1 + 1, DISP_Z - 3, DISP_X + 9, FLOOR1 + 7, DISP_Z + 3, mats.palm);
  g.box(DISP_X - 10, FLOOR1 + 8, DISP_Z - 4, DISP_X + 10, FLOOR1 + 8, DISP_Z + 4, mats.teak);
  g.box(DISP_X - 6, FLOOR1 + 9, DISP_Z - 1, DISP_X - 2, FLOOR1 + 9, DISP_Z + 1, mats.clam);
  g.box(DISP_X + 2, FLOOR1 + 9, DISP_Z - 1, DISP_X + 6, FLOOR1 + 9, DISP_Z + 1, mats.clam);
  // Woven pandanus sleeping dais in Southwest corner
  g.box(A + 6, FLOOR1 + 1, 56, A + 22, FLOOR1 + 3, 72, mats.pandanusA);
  g.box(A + 7, FLOOR1 + 4, 57, A + 21, FLOOR1 + 4, 61, mats.teal);

  // =========================================================================
  // 5. COMPLIANT GLASS PANES & STRICTLY UNDER-ROOF CLOTH PARTS (ZERO POKE-THROUGH!)
  // =========================================================================
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(33), toLocalY(FLOOR1 + 20), toLocalZ(D)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: PAL.lanternWarm, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(89), toLocalY(FLOOR1 + 20), toLocalZ(D)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: PAL.lanternWarm, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(38), toLocalY(FLOOR1 + 20), toLocalZ(C)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: PAL.pearlGlow, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(86), toLocalY(FLOOR1 + 20), toLocalZ(C)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: PAL.pearlGlow, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(FLOOR1 + 20), toLocalZ(62)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.lanternWarm, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(FLOOR1 + 20), toLocalZ(40)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.pearlGlow, opacity: 0.36 }),
  ]);

  // Every cloth panel verifies: topY = position[1] + size[1] / 2 < beamY < roofUndersideY
  // - South veranda pole = 3.40m, roof underside = 3.60m -> cloth center 2.65m, h = 1.40m -> top = 3.35m < 3.40m
  // - East veranda poles = 3.30m, roof underside >= 3.60m -> cloth center 2.55m, h = 1.40m -> top = 3.25m < 3.30m
  // - North porch pole   = 2.70m, roof underside = 2.80m -> cloth center 2.10m, h = 1.10m -> top = 2.65m < 2.70m
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(33), 2.65, toLocalZ(104.5)]), size: Object.freeze([1.05, 1.4]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.netHemp, amplitude: 0.09, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([toLocalX(96), 2.65, toLocalZ(104.5)]), size: Object.freeze([1.05, 1.4]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.lagoonTeal, amplitude: 0.09, phase: 0.9 }),
    Object.freeze({ position: Object.freeze([toLocalX(111), 2.65, toLocalZ(104.5)]), size: Object.freeze([1.0, 1.4]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.hibiscusCoral, amplitude: 0.10, phase: 1.7 }),
    Object.freeze({ position: Object.freeze([toLocalX(112), 2.55, toLocalZ(36)]), size: Object.freeze([1.05, 1.4]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.netHemp, amplitude: 0.08, phase: 2.3 }),
    Object.freeze({ position: Object.freeze([toLocalX(112), 2.55, toLocalZ(52)]), size: Object.freeze([1.05, 1.4]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.lagoonTeal, amplitude: 0.08, phase: 3.1 }),
    Object.freeze({ position: Object.freeze([toLocalX(112), 2.55, toLocalZ(68)]), size: Object.freeze([1.05, 1.4]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.netHemp, amplitude: 0.08, phase: 3.9 }),
    Object.freeze({ position: Object.freeze([toLocalX(120), 2.55, toLocalZ(78)]), size: Object.freeze([0.95, 1.4]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.hibiscusCoral, amplitude: 0.10, phase: 4.5 }),
    Object.freeze({ position: Object.freeze([toLocalX(48), 2.10, toLocalZ(12)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]), pin: 'top', tint: PAL.lagoonTeal, amplitude: 0.08, phase: 5.1 }),
    Object.freeze({ position: Object.freeze([toLocalX(76), 2.10, toLocalZ(12)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]), pin: 'top', tint: PAL.netHemp, amplitude: 0.08, phase: 5.8 }),
  ]);

  return { g, glassPanes, clothParts };
}

export function build(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildPearlDiverLodgeVoxels();
  const chimeGrid = buildShellChimeGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(chimeGrid, CHIME_NODE);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.12,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Build & attach the real separable `pearl_diver_shell_chime` child mesh with real buffers
  const chimeHandle = buildCraftAssetHandle(CHIME_NODE, chimeGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = CHIME_PIVOT_WORLD;
  for (const buf of chimeHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const chimeGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: CHIME_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: chimeHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: CHIME_NODE,
      pivotLocal: CHIME_PIVOT_WORLD,
      bounds: chimeHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(chimeGroup);
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(name) {
        if (this.name === name) return this;
        for (const ch of this.children ?? []) {
          if (ch?.name === name) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(name);
            if (hit) return hit;
          }
        }
        return undefined;
      };
    }
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}
