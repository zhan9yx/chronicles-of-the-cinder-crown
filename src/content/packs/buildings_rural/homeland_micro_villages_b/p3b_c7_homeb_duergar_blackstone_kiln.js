/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_duergar_blackstone_kiln.js
 * Phase 3 (Wave P3B28 Seat 1) Standalone Rural Homeland Module:
 * `c7_homeb_duergar_blackstone_kiln` - 灰矮人黑石窑坊
 * (Deep-Forge Blackstone Coke Kiln).
 *
 * Phase 3 P3B28 Engineering & Blackstone Kiln Guarantees:
 *  1. Resolves `levels_disconnected`: connects 1F Twin-Kiln Firing Hall & East Loading Shed
 *     (`0.0m`) to 2F Iron-Beam Stoker Charging Loft (`3.40m`) via a continuous 17-step solid
 *     basalt-and-iron interior staircase along the West wall (`1.20m` wide, rise `0.20m`,
 *     tread `0.30m`) with unobstructed stairwell headroom (`>= 2.90m`) and slab-seated 2F
 *     forged-iron balustrades (`detached_cells = 0`), plus wide clear portals carved via
 *     `g.clearBox` (South Riveted-Iron Arch Portal `2.10m x 2.60m`, East Loading-Bay Side
 *     Portal `1.50m x 2.40m`, North Slag-Cart Postern `1.50m x 2.40m`, zero glass in passages).
 *  2. Heritage Deep-Forge Blackstone Kiln Silhouette & 3D `waterLayout` v2: flush-grounded
 *     charcoal-basalt plinth (`bufMinY === 0`, `groundOffsetY === 0`), angular corner
 *     buttresses, riveted cast-iron wall bands, twin blazing arched coke-sintering kilns with
 *     towering iron-banded tapered smokestacks and continuous hollow vertical through-flues,
 *     stepped basalt parapet, 2F stoker charging hoppers, and East covered ore & coke loading
 *     shed housing a dry-carved basalt ingot cooling trough registered strictly via 3D
 *     `waterLayout` v2 (zero baked water voxels).
 *  3. Nocturnal Molten-Ember & Cast-Iron Lantern Glow: blazing molten-orange firebox coal beds
 *     (`0xff5a18` / `0xff942e`), cast-iron wall sconces & hanging forge lanterns (`0xffaa3b`,
 *     all `emissive_lamp`), 12 iron-grated warm-amber `glassPanes`, 4 top-pinned fireproof
 *     forge banners (`clothParts`, `pin: 'top'`), and static top-level exports (`entryId`,
 *     `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`,
 *     `waterLayout`, `build`) passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_duergar_blackstone_kiln';

const VS = 0.10; // 100mm dark basalt, riveted cast iron, tarnished bronze & coke-kiln masonry
const GRID_W = 136; // 13.60m width (main kiln hall x=16..96 + East loading shed x=96..126)
const GRID_H = 114; // 11.40m height (twin towering iron-banded tapered smokestacks)
const GRID_D = 108; // 10.80m depth (main hall z=16..88 + South riveted-iron apron z=88..98)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Iron-Beam Stoker Charging Loft slab top = 3.40m
const PLATE = 64; // Stepped basalt parapet eave plate = 6.40m

// Main 2-story blackstone kiln hall footprint
const A = 16; // West wall (interior West basalt staircase runs x = 20..31)
const B = 96; // East wall (opens onto East covered ore & coke loading shed x = 96..126)
const C = 16; // North rear wall (twin coke kilns & smokestacks seated along North bay)
const D = 88; // South front wall (riveted-iron entry apron z = 88..98)
const SHED_X1 = 126;
const APRON_Z = 98;
const MID_X = Math.floor((A + B) / 2); // 56

// Primary South Riveted-Iron Arch Portal (2.10m wide x 2.60m tall clear opening)
const DOOR_HALF_W = 10;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 21 cells = 2.10m
const DOOR_H = 26; // 26 cells = 2.60m

// Dry-carved Basalt Ingot Cooling Trough in East loading shed (zero baked water voxels!)
const TROUGH_X0 = 104;
const TROUGH_X1 = 120;
const TROUGH_Z0 = 64;
const TROUGH_Z1 = 78;
const TROUGH_BED_Y = 3; // 0.30m
const TROUGH_WATER_Y = 7; // 0.70m
const TROUGH_RIM_Y = 9; // 0.90m

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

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

// Canonical 3D waterLayout v2 for the East loading-shed basalt ingot cooling trough
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'kiln_basalt_cooling_trough',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(TROUGH_X0 + 2), toLocalZ(TROUGH_Z0 + 2)]),
        Object.freeze([toLocalX(TROUGH_X1 - 2), toLocalZ(TROUGH_Z0 + 2)]),
        Object.freeze([toLocalX(TROUGH_X1 - 2), toLocalZ(TROUGH_Z1 - 2)]),
        Object.freeze([toLocalX(TROUGH_X0 + 2), toLocalZ(TROUGH_Z1 - 2)]),
      ]),
      bottomY: toLocalY(TROUGH_BED_Y),
      levelY: toLocalY(TROUGH_WATER_Y),
      rimY: toLocalY(TROUGH_RIM_Y),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([]),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '灰矮人黑石窑坊',
  nameZh: '灰矮人黑石窑坊',
  nameEn: 'Deep-Forge Blackstone Coke Kiln',
  shortName: 'duergar_blackstone_kiln',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'deep_forge_hold',
  buildingRole: 'blackstone_coke_kiln',
  massingTopology: 'two_story_blackstone_kiln_with_loading_shed',
  roofStyle: 'stepped_basalt_parapet_with_twin_smokestacks',
  lore: '重岩黑石与铆接铸铁箍筑成的双层焦炭高窑：一层设双座炙橙焦炭烧结拱窑、贯通空心双烟囱与重型碎矿砧台，东翼敞棚配干砌玄武岩淬火冷却槽与矿料仓，室内西侧十七级玄武岩铁阶直通二层铁梁加料栈桥阁楼。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  footprintMeters: Object.freeze({
    width: +(GRID_W * VS).toFixed(2),
    depth: +(GRID_D * VS).toFixed(2),
    height: +(GRID_H * VS).toFixed(2),
  }),
  groundOffsetY: 0,
  waterLayout,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - GRADE) * VS).toFixed(2),
    +((PLATE - FLOOR2) * VS).toFixed(2),
  ]),
  door: Object.freeze({
    cellX: MID_X,
    cellY: GRADE + 2,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_basalt_stoker_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(GRADE + 2),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(20), toLocalX(31)]),
      zRangeM: Object.freeze([toLocalZ(27), toLocalZ(77)]),
      stepCount: 17,
      riseMeters: 0.2,
      treadMeters: 0.3,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_coke_kiln_firing_hall',
      name: '一层双炉焦炭烧结作业厅',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
    }),
    Object.freeze({
      id: 'upper_stoker_charging_loft',
      name: '二层铁梁添料栈桥阁楼',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
    }),
    Object.freeze({
      id: 'east_ore_and_coke_loading_shed',
      name: '东翼矿石炭料装卸棚',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: toLocalX(B + 1),
        maxX: toLocalX(SHED_X1 - 2),
        minZ: toLocalZ(22),
        maxZ: toLocalZ(82),
      }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_iron_arch',
    kind: 'door',
    label: '黑石窑坊铸铁正门',
    approachLocal: makePose(MID_X, GRADE + 2, D + 9, Math.PI),
    contactLocal: makePose(MID_X, GRADE + 2, D, Math.PI),
    exitLocal: makePose(MID_X, GRADE + 2, D - 7, Math.PI),
  }),
  Object.freeze({
    id: 'station_coke_kiln',
    kind: 'station',
    label: '一层炙橙焦炭烧结炉',
    approachLocal: makePose(44, GRADE + 2, 40, Math.PI),
    contactLocal: makePose(44, GRADE + 8, 33, Math.PI),
    exitLocal: makePose(44, GRADE + 2, 42, 0),
  }),
  Object.freeze({
    id: 'water_cooling_trough',
    kind: 'water',
    label: '东棚玄武岩淬火冷却槽',
    approachLocal: makePose(101, GRADE + 2, 71, Math.PI * 0.5),
    contactLocal: makePose(104, GRADE + 9, 71, Math.PI * 0.5),
    exitLocal: makePose(100, GRADE + 2, 71, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'light_furnace_hearth',
    kind: 'light',
    label: '东炉炉火与铸铁壁灯',
    approachLocal: makePose(76, GRADE + 2, 40, Math.PI),
    contactLocal: makePose(76, GRADE + 8, 33, Math.PI),
    exitLocal: makePose(76, GRADE + 2, 42, 0),
  }),
  Object.freeze({
    id: 'station_stoker_hopper',
    kind: 'station',
    label: '二层高窑焦炭添料斗',
    approachLocal: makePose(58, FLOOR2, 42, Math.PI),
    contactLocal: makePose(58, FLOOR2 + 8, 35, Math.PI),
    exitLocal: makePose(58, FLOOR2, 44, 0),
  }),
  Object.freeze({
    id: 'text_smelting_tally',
    kind: 'text',
    label: '熔炼炉温与矿石计重台',
    approachLocal: makePose(76, GRADE + 2, 72, Math.PI * 0.5),
    contactLocal: makePose(84, GRADE + 9, 72, Math.PI * 0.5),
    exitLocal: makePose(74, GRADE + 2, 72, -Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  style: 'deep_forge_blackstone_coke_kiln',
  interactionSockets: INTERACTION_SOCKETS,
  props: Object.freeze([
    'twin_blazing_coke_sinter_kilns',
    'twin_iron_banded_smokestacks',
    'ore_crushing_anvil_block',
    'smelting_tally_bench',
    'stoker_charging_hoppers',
    'east_ore_and_coke_bins',
    'basalt_ingot_cooling_trough',
    'forged_iron_wall_sconces',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_iron_arch',
      kind: 'door',
      socket: 'door_south_iron_arch',
      at: Object.freeze([toLocalX(MID_X), toLocalY(GRADE + 2), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_coke_kiln',
      kind: 'station',
      domain: 'smelting',
      socket: 'station_coke_kiln',
      at: Object.freeze([toLocalX(44), toLocalY(GRADE + 8), toLocalZ(33)]),
    }),
    Object.freeze({
      id: 'water_cooling_trough',
      kind: 'water',
      socket: 'water_cooling_trough',
      at: Object.freeze([toLocalX(104), toLocalY(GRADE + 9), toLocalZ(71)]),
    }),
    Object.freeze({
      id: 'light_furnace_hearth',
      kind: 'light',
      socket: 'light_furnace_hearth',
      at: Object.freeze([toLocalX(76), toLocalY(GRADE + 8), toLocalZ(33)]),
    }),
    Object.freeze({
      id: 'station_stoker_hopper',
      kind: 'station',
      domain: 'smithing',
      socket: 'station_stoker_hopper',
      at: Object.freeze([toLocalX(58), toLocalY(FLOOR2 + 8), toLocalZ(35)]),
    }),
    Object.freeze({
      id: 'text_smelting_tally',
      kind: 'text',
      socket: 'text_smelting_tally',
      at: Object.freeze([toLocalX(84), toLocalY(GRADE + 9), toLocalZ(72)]),
    }),
  ]),
});

// Heritage Deep-Forge Basalt, Riveted Cast Iron, Tarnished Bronze & Molten Coke Fire Palette
const PAL = Object.freeze({
  foundDark: 0x212226,
  foundMid: 0x2e2f33,
  basaltA: 0x45474f,
  basaltB: 0x363840,
  basaltQuoin: 0x52545c,
  basaltLight: 0x6b6e78,
  floorA: 0x4f5159,
  ironDark: 0x24262b,
  ironPlate: 0x3c4048,
  ironSteel: 0x8a9199,
  bronze: 0x8c693e,
  cokeDark: 0x1a191c,
  oreRust: 0x733a28,
  bannerCrimson: 0x6e2420,
  bannerAsh: 0x40444d,
  emberDeep: 0xff5a18,
  emberBright: 0xff942e,
  lampWarm: 0xffaa3b,
});

function buildIndustrialWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, tint } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;
  const ironMat = paint('metal', PAL.ironDark);
  const trimMat = paint('ashlar', PAL.basaltQuoin);

  if (isSide) {
    g.clearBox(plane - 2, y0, centerU - halfW, plane + 2, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 2, y0 - 1, centerU - halfW - 1, plane + 2, y0 - 1, centerU + halfW + 1, trimMat);
      g.box(plane - 2, y0 + height + 1, centerU - halfW - 1, plane + 2, y0 + height + 1, centerU + halfW + 1, ironMat);
      g.box(plane - 1, y0, centerU - halfW - 1, plane + 1, y0 + height, centerU - halfW - 1, ironMat);
      g.box(plane - 1, y0, centerU + halfW + 1, plane + 1, y0 + height, centerU + halfW + 1, ironMat);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, ironMat);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(plane, midY, centerU - halfW, plane, midY, centerU + halfW, ironMat);
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 2, centerU + halfW, y0 + height, plane + 2);
    if (!isLod1) {
      g.box(centerU - halfW - 1, y0 - 1, plane - 2, centerU + halfW + 1, y0 - 1, plane + 2, trimMat);
      g.box(centerU - halfW - 1, y0 + height + 1, plane - 2, centerU + halfW + 1, y0 + height + 1, plane + 2, ironMat);
      g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW - 1, y0 + height, plane + 1, ironMat);
      g.box(centerU + halfW + 1, y0, plane - 1, centerU + halfW + 1, y0 + height, plane + 1, ironMat);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, ironMat);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane, ironMat);
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.2 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.2,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || 0xffc878,
  });
}

function buildCokeKilnAndStack(g, cx, cz, isLod1) {
  const basaltDark = paint('ashlar', PAL.basaltB);
  const basaltMid = paint('ashlar', PAL.basaltA);
  const ironDark = paint('metal', PAL.ironDark);
  const bronzeMat = paint('metal', PAL.bronze);

  // Heavy domed-shoulder blackstone kiln body on 1F (y = 2..32)
  g.box(cx - 6, GRADE + 2, cz - 6, cx + 6, GRADE + 22, cz + 6, basaltDark);
  g.box(cx - 5, GRADE + 23, cz - 5, cx + 5, FLOOR2 - 1, cz + 5, basaltMid);
  // Arched South-facing furnace mouth + glowing molten coke coal bed
  g.clearBox(cx - 3, GRADE + 3, cz - 2, cx + 3, GRADE + 11, cz + 7);
  g.box(cx - 3, GRADE + 3, cz - 2, cx + 3, GRADE + 4, cz + 3, PAL.emberDeep, 'emissive_lamp');
  g.box(cx - 2, GRADE + 5, cz - 1, cx + 2, GRADE + 5, cz + 2, PAL.emberBright, 'emissive_lamp');
  if (!isLod1) {
    // Forged-iron furnace collar & bronze heat-shield lintel
    g.box(cx - 4, GRADE + 12, cz + 5, cx + 4, GRADE + 13, cz + 7, ironDark);
    g.box(cx - 3, GRADE + 14, cz + 6, cx + 3, GRADE + 14, cz + 7, bronzeMat);
  }

  // Towering tapered blackstone smokestack rising cleanly through 2F & roof (y = 33..105)
  g.box(cx - 5, FLOOR2, cz - 5, cx + 5, PLATE + 8, cz + 5, basaltDark);
  g.box(cx - 4, PLATE + 9, cz - 4, cx + 4, 104, cz + 4, basaltMid);
  // True continuous unobstructed vertical hollow through-flue (y = 12..105)
  g.clearBox(cx - 2, GRADE + 12, cz - 2, cx + 2, 105, cz + 2);

  // Forged-iron tension bands clamped around the chimney shaft
  if (!isLod1) {
    for (const bandY of [GRADE + 18, FLOOR2 + 12, PLATE + 4, 82, 96]) {
      const r = bandY > PLATE + 8 ? 5 : 6;
      g.box(cx - r, bandY, cz - r, cx + r, bandY + 1, cz + r, ironDark);
      g.clearBox(cx - 2, bandY, cz - 2, cx + 2, bandY + 1, cz + 2);
    }
    // Iron spark-arrestor 4-pier crown (y = 105..109)
    g.box(cx - 4, 105, cz - 4, cx - 3, 107, cz - 3, ironDark);
    g.box(cx + 3, 105, cz - 4, cx + 4, 107, cz - 3, ironDark);
    g.box(cx - 4, 105, cz + 3, cx - 3, 107, cz + 4, ironDark);
    g.box(cx + 3, 105, cz + 3, cx + 4, 107, cz + 4, ironDark);
    g.box(cx - 4, 108, cz - 4, cx + 4, 109, cz + 4, ironDark);
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const paneRecords = [];
  const clothRecords = [];

  const foundDark = paint('ashlar', PAL.foundDark);
  const foundMid = paint('ashlar', PAL.foundMid);
  const basaltA = paint('ashlar', PAL.basaltA);
  const basaltB = paint('ashlar', PAL.basaltB);
  const basaltQuoin = paint('ashlar', PAL.basaltQuoin);
  const floorA = paint('ashlar', PAL.floorA);
  const ironDark = paint('metal', PAL.ironDark);
  const ironPlate = paint('metal', PAL.ironPlate);
  const ironSteel = paint('metal', PAL.ironSteel);
  const bronzeMat = paint('metal', PAL.bronze);

  // 1. Flush Grounded Charcoal-Basalt Foundation, Flagstone Floor, South Apron & East Shed Pad (Y = 0..1)
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE + 1, D + 2, foundDark);
  g.box(A + 2, GRADE + 1, C + 2, B - 2, GRADE + 1, D - 2, floorA);
  // South riveted-iron & basalt entry apron
  g.box(A, GRADE, D + 2, B, GRADE + 1, APRON_Z, foundMid);
  // North rear slag-cart apron
  g.box(MID_X - 12, GRADE, C - 5, MID_X + 12, GRADE + 1, C - 2, foundMid);
  // East covered ore & coke loading shed floor
  g.box(B + 1, GRADE, 20, SHED_X1, GRADE + 1, 84, foundMid);

  // 2. Heavy Two-Story Blackstone Masonry Shell (1F y=2..33, 2F y=34..64)
  g.box(A, GRADE + 2, C, B, FLOOR2 - 1, C + 3, basaltB);
  g.box(A, GRADE + 2, D - 3, B, FLOOR2 - 1, D, basaltB);
  g.box(A, GRADE + 2, C, A + 3, FLOOR2 - 1, D, basaltB);
  g.box(B - 3, GRADE + 2, C, B, FLOOR2 - 1, D, basaltB);

  // Story 2 solid iron-beamed basalt slab (built BEFORE stairwell cutout)
  g.box(A + 2, FLOOR2 - 1, C + 2, B - 2, FLOOR2, D - 2, ironPlate);

  // Story 2 blackstone walls (y = FLOOR2+1 .. PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 3, basaltA);
  g.box(A, FLOOR2 + 1, D - 3, B, PLATE, D, basaltA);
  g.box(A, FLOOR2 + 1, C, A + 3, PLATE, D, basaltA);
  g.box(B - 3, FLOOR2 + 1, C, B, PLATE, D, basaltA);

  // Angular stepped corner buttresses & riveted cast-iron belt courses
  for (const cx of [A - 1, B + 1]) {
    for (const cz of [C - 1, D + 1]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, GRADE + 18, cz + 2, foundDark);
      g.box(cx - 1, GRADE + 19, cz - 1, cx + 1, PLATE + 3, cz + 1, basaltQuoin);
    }
  }
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, C, ironDark);
  g.box(A - 1, FLOOR2 - 1, D, B + 1, FLOOR2 + 1, D + 1, ironDark);
  g.box(A - 1, FLOOR2 - 1, C - 1, A, FLOOR2 + 1, D + 1, ironDark);
  g.box(B, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, D + 1, ironDark);

  if (!isLod1) {
    // Bronze inscription belt trim & cast-iron vertical wall ribs
    g.box(A - 1, FLOOR2 + 2, D, B + 1, FLOOR2 + 2, D + 1, bronzeMat);
    g.box(A - 1, FLOOR2 + 2, C - 1, B + 1, FLOOR2 + 2, C, bronzeMat);
    for (const rx of [32, 44, 68, 80]) {
      g.box(rx, GRADE + 2, D, rx + 1, PLATE, D + 1, ironDark);
      g.box(rx, GRADE + 2, C - 1, rx + 1, PLATE, C, ironDark);
    }
  }

  // 3. Stepped Blackstone Parapet Roof & Domed Kiln Vault (y = 64..74, 4-cell overlap -> zero detached_cells)
  g.box(A - 1, PLATE, C - 1, B + 1, PLATE + 2, D + 1, ironDark);
  for (let dy = 0; dy <= 8; dy++) {
    const gy = PLATE + 2 + dy;
    const inset = dy * 2;
    if (A + inset < B - inset && C + inset < D - inset) {
      g.box(A + inset, gy, C + inset, B - inset, gy, D - inset, dy % 2 === 0 ? basaltB : ironPlate);
      if (dy < 6 && A + inset + 4 < B - inset - 4 && C + inset + 4 < D - inset - 4) {
        g.clearBox(A + inset + 4, gy, C + inset + 4, B - inset - 4, gy, D - inset - 4);
      }
    }
  }
  // Crenellated industrial basalt merlons along parapet perimeter
  for (let mx = A; mx <= B - 4; mx += 8) {
    g.box(mx, PLATE + 3, D - 1, mx + 4, PLATE + 5, D + 1, basaltQuoin);
    g.box(mx, PLATE + 3, C - 1, mx + 4, PLATE + 5, C + 1, basaltQuoin);
  }
  for (let mz = C; mz <= D - 4; mz += 8) {
    g.box(A - 1, PLATE + 3, mz, A + 1, PLATE + 5, mz + 4, basaltQuoin);
    g.box(B - 1, PLATE + 3, mz, B + 1, PLATE + 5, mz + 4, basaltQuoin);
  }

  // 4. Three Wide Unobstructed Ground-Floor Portals (`g.clearBox`, zero glass in passages)
  // 4a. South Riveted-Iron Arch Portal (2.10m wide x 2.60m tall clear opening)
  g.clearBox(MID_X - DOOR_HALF_W, GRADE + 2, D - 4, MID_X + DOOR_HALF_W, GRADE + 1 + DOOR_H, D + 2);
  if (!isLod1) {
    g.box(MID_X - DOOR_HALF_W - 2, GRADE + 2, D - 1, MID_X - DOOR_HALF_W - 1, GRADE + 2 + DOOR_H, D + 2, ironDark);
    g.box(MID_X + DOOR_HALF_W + 1, GRADE + 2, D - 1, MID_X + DOOR_HALF_W + 2, GRADE + 2 + DOOR_H, D + 2, ironDark);
    g.box(MID_X - DOOR_HALF_W - 2, GRADE + 2 + DOOR_H, D - 1, MID_X + DOOR_HALF_W + 2, GRADE + 4 + DOOR_H, D + 2, ironDark);
    g.box(MID_X - 2, GRADE + 2 + DOOR_H, D + 1, MID_X + 2, GRADE + 5 + DOOR_H, D + 3, bronzeMat);
  }

  // 4b. East Loading-Bay Side Portal (1.50m wide x 2.40m tall clear opening)
  g.clearBox(B - 4, GRADE + 2, 48, B + 2, GRADE + 25, 62);
  if (!isLod1) {
    g.box(B - 1, GRADE + 2, 46, B + 1, GRADE + 26, 47, ironDark);
    g.box(B - 1, GRADE + 2, 63, B + 1, GRADE + 26, 64, ironDark);
    g.box(B - 1, GRADE + 26, 46, B + 1, GRADE + 28, 64, ironDark);
  }

  // 4c. North Rear Slag-Cart Postern (1.50m wide x 2.40m tall clear opening)
  g.clearBox(MID_X - 7, GRADE + 2, C - 2, MID_X + 7, GRADE + 25, C + 4);
  if (!isLod1) {
    g.box(MID_X - 9, GRADE + 2, C - 1, MID_X - 8, GRADE + 26, C + 1, ironDark);
    g.box(MID_X + 8, GRADE + 2, C - 1, MID_X + 9, GRADE + 26, C + 1, ironDark);
    g.box(MID_X - 9, GRADE + 26, C - 1, MID_X + 9, GRADE + 28, C + 1, ironDark);
  }

  // 5. Continuous 17-Step Solid Basalt-and-Iron Staircase along West Wall (levels_disconnected fix!)
  // Climbs Northward from 1F (z=77, y=2) to 2F (z=29, y=34), width = 1.20m (x = 20..31)
  g.clearBox(20, FLOOR2 - 1, 30, 31, FLOOR2 + 12, 78);
  for (let s = 0; s < 17; s++) {
    const stepTop = GRADE + 2 + s * 2; // 2..34
    const zBack = 77 - s * 3;
    const zFront = zBack - 2;
    g.box(20, GRADE + 2, zFront, 31, stepTop, zBack, basaltB);
    if (!isLod1) {
      g.box(20, stepTop, zBack, 31, stepTop, zBack, ironSteel);
    }
  }
  if (!isLod1) {
    // 2F stairwell forged-iron safety balustrades seated cleanly on solid uncut 2F slab (x=32..33, z=79..80)
    g.box(32, FLOOR2 + 1, 30, 33, FLOOR2 + 9, 31, ironDark);
    g.box(32, FLOOR2 + 1, 54, 33, FLOOR2 + 9, 55, ironDark);
    g.box(32, FLOOR2 + 1, 79, 33, FLOOR2 + 9, 80, ironDark);
    g.box(20, FLOOR2 + 1, 79, 21, FLOOR2 + 9, 80, ironDark);
    g.box(32, FLOOR2 + 8, 30, 33, FLOOR2 + 9, 80, ironSteel);
    g.box(20, FLOOR2 + 8, 79, 33, FLOOR2 + 9, 80, ironSteel);
    for (let bz = 34; bz <= 76; bz += 4) {
      g.box(32, FLOOR2 + 1, bz, 32, FLOOR2 + 7, bz, ironDark);
    }
    for (let bx = 23; bx <= 29; bx += 3) {
      g.box(bx, FLOOR2 + 1, 79, bx, FLOOR2 + 7, 79, ironDark);
    }
  }

  // 6. Twin Blazing Coke-Sintering Kilns & Twin Iron-Banded Tapered Smokestacks (North bay)
  buildCokeKilnAndStack(g, 44, 26, isLod1);
  buildCokeKilnAndStack(g, 76, 26, isLod1);

  // 7. East Covered Ore & Coke Loading Shed + Dry-Masonry Basalt Cooling Trough (`waterLayout` v2)
  for (const sz of [22, 42, 62, 82]) {
    g.box(SHED_X1 - 2, GRADE + 2, sz - 1, SHED_X1, GRADE + 6, sz + 1, foundDark);
    g.box(SHED_X1 - 2, GRADE + 7, sz - 1, SHED_X1 - 1, 35, sz, ironDark);
  }
  g.box(SHED_X1 - 2, 34, 20, SHED_X1, 35, 84, ironDark);
  // Sloped ribbed cast-iron shed roof bonded solidly into East hall wall at x = B
  for (let dx = 0; dx <= SHED_X1 - B; dx++) {
    const ry = 43 - Math.floor(dx * 0.28);
    g.box(B + dx, ry, 20, B + dx, ry + 1, 84, dx % 4 === 0 ? ironDark : ironPlate);
  }
  // Dry-carved Basalt Ingot Cooling Trough (zero baked water voxels!)
  g.box(TROUGH_X0, GRADE + 2, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, foundDark);
  g.clearBox(TROUGH_X0 + 2, TROUGH_BED_Y, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_RIM_Y + 2, TROUGH_Z1 - 2);
  if (!isLod1) {
    g.box(TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z0 + 1, basaltQuoin);
    g.box(TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z1 - 1, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, basaltQuoin);
    // Ore & coke storage bin in North half of East loading shed
    g.box(104, GRADE + 2, 24, 120, GRADE + 10, 38, ironDark);
    g.box(106, GRADE + 3, 26, 118, GRADE + 9, 36, paint('ashlar', PAL.cokeDark));
    g.box(108, GRADE + 10, 28, 116, GRADE + 12, 34, paint('ashlar', PAL.oreRust));
  }

  // 8. Industrial Iron-Grated Warm-Amber Sighting Windows (12 glassPanes, strictly clear of portals)
  for (const wx of [34, 78]) {
    buildIndustrialWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: GRADE + 12, halfW: 4, height: 12, tint: 0xffc878 }, isLod1);
    buildIndustrialWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 10, halfW: 4, height: 12, tint: 0xffb866 }, isLod1);
  }
  buildIndustrialWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: MID_X, y0: FLOOR2 + 10, halfW: 5, height: 12, tint: 0xffc878 }, isLod1);

  for (const wz of [38, 68]) {
    buildIndustrialWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR2 + 10, halfW: 4, height: 12, tint: 0xffb866 }, isLod1);
  }
  for (const wz of [38, 68]) {
    buildIndustrialWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: FLOOR2 + 10, halfW: 4, height: 12, tint: 0xffc878 }, isLod1);
  }
  for (const wx of [34, MID_X, 78]) {
    buildIndustrialWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 10, halfW: 4, height: 12, tint: 0xffb866 }, isLod1);
  }

  // 9. Fireproof Forge Clan Banners (`clothParts = 4`, pin: 'top')
  clothRecords.push(
    { x: 40, y: 52, z: D + 1, w: 0.7, h: 1.7, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: 72, y: 52, z: D + 1, w: 0.7, h: 1.7, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: 24, y: 52, z: D + 1, w: 0.6, h: 1.5, rotation: [0, 0, 0], tint: PAL.bannerAsh },
    { x: 88, y: 52, z: D + 1, w: 0.6, h: 1.5, rotation: [0, 0, 0], tint: PAL.bannerAsh },
  );

  // 10. Interior Forge Equipment & Nocturnal Cast-Iron Lanterns
  if (!isLod1) {
    // 1F Heavy Ore-Crushing Anvil & Smelting Tally Counter
    g.box(54, GRADE + 2, 54, 62, GRADE + 8, 60, ironDark);
    g.box(53, GRADE + 9, 55, 63, GRADE + 11, 59, ironSteel);
    g.box(82, GRADE + 2, 66, 90, GRADE + 9, 78, basaltB);
    g.box(83, GRADE + 10, 67, 89, GRADE + 10, 77, bronzeMat);

    // 2F Stoker Coke-Charging Hoppers bonded against twin kiln chimneys
    g.box(52, FLOOR2 + 1, 30, 64, FLOOR2 + 10, 36, ironDark);
    g.box(54, FLOOR2 + 8, 32, 62, FLOOR2 + 11, 35, paint('ashlar', PAL.cokeDark));
    g.box(84, FLOOR2 + 1, 44, 91, FLOOR2 + 12, 64, ironPlate);

    // Nocturnal 1F & 2F Hanging Cast-Iron Forge Lanterns (bonded to ceiling/beams)
    for (const lz of [44, 70]) {
      g.box(MID_X, FLOOR2 - 6, lz, MID_X, FLOOR2 - 1, lz, ironDark);
      g.box(MID_X - 1, FLOOR2 - 8, lz - 1, MID_X + 1, FLOOR2 - 6, lz + 1, PAL.lampWarm, 'emissive_lamp');
      g.box(A + 3, PLATE - 2, lz, B - 3, PLATE - 1, lz, ironDark);
      g.box(MID_X, PLATE - 8, lz, MID_X, PLATE - 2, lz, ironDark);
      g.box(MID_X - 1, PLATE - 10, lz - 1, MID_X + 1, PLATE - 8, lz + 1, PAL.lampWarm, 'emissive_lamp');
    }
    // East loading shed work lantern mounted on East wall beside side door
    g.box(B + 1, GRADE + 20, 44, B + 2, GRADE + 21, 45, ironDark);
    g.box(B + 1, GRADE + 17, 44, B + 2, GRADE + 19, 45, PAL.lampWarm, 'emissive_lamp');
  }

  // South Main Portal Cast-Iron Wall Sconces (bonded directly to South wall, visible at all LODs)
  for (const lx of [42, 70]) {
    g.box(lx, GRADE + 20, D + 1, lx + 1, GRADE + 21, D + 2, ironDark);
    g.box(lx, GRADE + 17, D + 1, lx + 1, GRADE + 19, D + 2, PAL.lampWarm, 'emissive_lamp');
  }

  ctx.inspectGrid?.(g, 'root');

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: [toLocalX(p.x), toLocalY(p.y), toLocalZ(p.z)],
        size: [p.w, p.h],
        rotation: p.rotation,
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((c, idx) => ({
        position: [toLocalX(c.x), toLocalY(c.y), toLocalZ(c.z)],
        size: [c.w, c.h],
        rotation: c.rotation,
        tint: c.tint,
        pin: 'top',
        amplitude: 0.045,
        phase: +(idx * 0.7).toFixed(3),
      }));

  return finish(id, g, effectiveCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    furnishingMeta,
    kineticParts,
    atomicSpec,
    waterLayout,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}
