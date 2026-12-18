/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_drow_fungal_stonehouse.js
 * Session 5 Unified Variant B In-Place 6.25cm Refinement Module:
 * `c7_homeb_drow_fungal_stonehouse` - 卓尔菌石屋
 * (Subterranean Obsidian-Basalt Fungal-Cap Stonehouse).
 *
 * Upgraded to 0.0625m (1/16m) micro-voxel precision (S = 1.6) with:
 *  1. Full `paint()` surface craft across volcanic basalt plinth (with dampness tinting),
 *     obsidian-basalt ashlar walls, silver filigree veins, dark-wood 2F loft, violet-indigo
 *     tiered giant fungal-cap dome with bioluminescent cyan underside gills, and shelf-fungi.
 *  2. `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) 6.25cm stepped corner
 *     buttresses, arched South portico door, 2F terrace arched doorway, North rear vaulted
 *     postern, and arched lancet window hoods across all 14 stained windows.
 *  3. Preserved unobstructed portals (zero glass in passages), continuous West obsidian
 *     interior staircase (`1F -> 2F`), East-rear hollow-flue geothermal incense turret,
 *     14 `glassPanes`, 6 top-pinned `clothParts`, 6 `interactionSockets`, and all 8 exports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_drow_fungal_stonehouse';

const VS = 0.0625; // 62.5mm obsidian-basalt masonry, silver filigree & giant fungal-cap grain (S = 1.6)
const GRID_W = 202;
const GRID_H = 172;
const GRID_D = 182;

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 54; // 2F Fungal Sleeping Loft & South Stone Terrace slab top = 3.375m
const PLATE = 102; // Fungal-cap eaves collar = 6.375m

// Main 2-story obsidian-basalt stonehouse footprint (S = 1.6 from 0.10m baseline)
const A = 32; // West wall (interior West obsidian staircase runs x = 38..56)
const B = 157; // East wall (flanked by East-rear geothermal incense hearth turret)
const C = 29; // North rear wall
const D = 134; // South front wall (portico & 2F stone terrace extend z = 134..154)
const PORTICO_Z = 154;
const MID_X = Math.floor((A + B) / 2); // 94
const MID_Z = Math.floor((C + D) / 2); // 81

// Primary South Pointed-Arch Portico Door (2.1875m wide x 2.625m tall clear opening)
const DOOR_HALF_W = 17;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 35 cells = 2.1875m
const DOOR_H = 42; // 42 cells = 2.625m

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
  name: '卓尔菌石屋',
  nameZh: '卓尔菌石屋',
  nameEn: 'Subterranean Fungal Slate Stonehouse',
  shortName: 'drow_fungal_stonehouse',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'deep_caverns',
  buildingRole: 'drow_fungal_dwelling',
  massingTopology: 'two_story_obsidian_stonehouse_with_fungal_dome',
  roofStyle: 'tiered_bioluminescent_fungal_cap_dome',
  lore: '幽暗玄武岩与黑曜石砌筑的双层菌石屋：阶梯石垛与银丝尖拱门廊相衬，东后角设贯通空心地热熏香炉塔，屋顶覆以双层冷紫幽蓝巨型菌伞穹顶与荧光菌褶，室内西侧黑曜石阶梯直通二层菌香寝阁与南向观景石露台。',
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
    cellY: GRADE + 3,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_obsidian_loft_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(GRADE + 3),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(38), toLocalX(56)]),
      zRangeM: Object.freeze([toLocalZ(37), toLocalZ(117)]),
      stepCount: 26,
      riseMeters: 0.125,
      treadMeters: 0.1875,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'obsidian_living_hall',
      name: '一层黑曜石幽光起居厅',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
    }),
    Object.freeze({
      id: 'fungal_sleeping_loft',
      name: '二层菌香寝阁与书室',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
    }),
    Object.freeze({
      id: 'south_obsidian_terrace',
      name: '二层南向银丝石露台',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(42),
        maxX: toLocalX(147),
        minZ: toLocalZ(D + 2),
        maxZ: toLocalZ(PORTICO_Z - 2),
      }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_obsidian_arch',
    kind: 'door',
    label: '黑曜石尖拱正门',
    approachLocal: makePose(MID_X, GRADE + 3, D + 14, Math.PI),
    contactLocal: makePose(MID_X, GRADE + 3, D, Math.PI),
    exitLocal: makePose(MID_X, GRADE + 3, D - 11, Math.PI),
  }),
  Object.freeze({
    id: 'station_spore_alchemy',
    kind: 'station',
    label: '一层荧光孢子炼制案台',
    approachLocal: makePose(96, GRADE + 3, 96, Math.PI),
    contactLocal: makePose(96, GRADE + 14, 83, Math.PI),
    exitLocal: makePose(96, GRADE + 3, 99, 0),
  }),
  Object.freeze({
    id: 'light_incense_hearth',
    kind: 'light',
    label: '地热紫晶熏香炉灶',
    approachLocal: makePose(141, GRADE + 3, 50, Math.PI * 0.5),
    contactLocal: makePose(152, GRADE + 13, 50, Math.PI * 0.5),
    exitLocal: makePose(138, GRADE + 3, 50, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'rest_fungal_loft_bed',
    kind: 'rest',
    label: '二层紫绸菌香寝床',
    approachLocal: makePose(115, FLOOR2, 50, Math.PI * 0.5),
    contactLocal: makePose(131, FLOOR2 + 10, 50, Math.PI * 0.5),
    exitLocal: makePose(112, FLOOR2, 50, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'text_obsidian_lectern',
    kind: 'text',
    label: '二层银纹石质书台',
    approachLocal: makePose(118, FLOOR2, 102, Math.PI * 0.5),
    contactLocal: makePose(131, FLOOR2 + 14, 102, Math.PI * 0.5),
    exitLocal: makePose(115, FLOOR2, 102, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'clue_spore_terrace',
    kind: 'clue',
    label: '二层幽光石露台',
    approachLocal: makePose(MID_X, FLOOR2, PORTICO_Z - 10, 0),
    contactLocal: makePose(MID_X, FLOOR2 + 14, PORTICO_Z - 3, 0),
    exitLocal: makePose(MID_X, FLOOR2, PORTICO_Z - 13, Math.PI),
  }),
]);

export const furnishingMeta = Object.freeze({
  style: 'subterranean_obsidian_fungal_stonehouse',
  interactionSockets: INTERACTION_SOCKETS,
  props: Object.freeze([
    'stepped_obsidian_buttresses',
    'geothermal_incense_hearth_turret',
    'spore_alchemy_workbench',
    'obsidian_cabinet_shelf',
    'violet_silk_canopy_bed',
    'silver_inlaid_stone_lectern',
    'bioluminescent_spore_lanterns',
    'tiered_fungal_cap_dome',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_obsidian_arch',
      kind: 'door',
      socket: 'door_south_obsidian_arch',
      at: Object.freeze([toLocalX(MID_X), toLocalY(GRADE + 3), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_spore_alchemy',
      kind: 'station',
      domain: 'alchemy',
      socket: 'station_spore_alchemy',
      at: Object.freeze([toLocalX(96), toLocalY(GRADE + 14), toLocalZ(83)]),
    }),
    Object.freeze({
      id: 'light_incense_hearth',
      kind: 'light',
      socket: 'light_incense_hearth',
      at: Object.freeze([toLocalX(152), toLocalY(GRADE + 13), toLocalZ(50)]),
    }),
    Object.freeze({
      id: 'rest_fungal_loft_bed',
      kind: 'rest',
      socket: 'rest_fungal_loft_bed',
      at: Object.freeze([toLocalX(131), toLocalY(FLOOR2 + 10), toLocalZ(50)]),
    }),
    Object.freeze({
      id: 'text_obsidian_lectern',
      kind: 'text',
      socket: 'text_obsidian_lectern',
      at: Object.freeze([toLocalX(131), toLocalY(FLOOR2 + 14), toLocalZ(102)]),
    }),
    Object.freeze({
      id: 'clue_spore_terrace',
      kind: 'clue',
      socket: 'clue_spore_terrace',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 + 14), toLocalZ(PORTICO_Z - 3)]),
    }),
  ]),
});

// Heritage Subterranean Obsidian-Basalt, Silver Filigree & Bioluminescent Fungal Palette
const PAL = Object.freeze({
  basaltDeep: 0x1d1b26,
  basaltMid: 0x2f2b3d,
  basaltLight: 0x454059,
  slateTrim: 0x5c5675,
  obsidianTile: 0x252233,
  silverVein: 0x8f9ab2,
  silverFiligree: 0xb2bfd6,
  darkWood: 0x33273b,
  silverWood: 0x4f435c,
  capDeep: 0x352554,
  capViolet: 0x523980,
  capIndigo: 0x38467a,
  capRim: 0x6c4fa3,
  gillGlow: 0x4fd2ff,
  sporeBright: 0x8ae8ff,
  silkDeep: 0x4a235e,
  silkViolet: 0x6f3b8c,
  silkSilver: 0xa29cc4,
  incenseEmber: 0xc96bff,
  lampCyan: 0x7aeaff,
});

function buildLancetWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, tint } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;
  const trimMat = paint('ashlar', PAL.slateTrim, { courseH: 5, blockW: 10, variance: 0.07 });
  const silverMat = paint('metal', PAL.silverFiligree, { variance: 0.07 });
  const deepMat = paint('ashlar', PAL.basaltDeep, { courseH: 5, blockW: 10, variance: 0.07 });

  const archFace = face === 'south' ? 'front' : (face === 'north' ? 'rear' : (face === 'west' ? 'left' : 'right'));
  const archPlane = plane + outDir;

  if (isSide) {
    g.clearBox(plane - 3, y0, centerU - halfW, plane + 3, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 3, y0 - 2, centerU - halfW - 2, plane + 3, y0 - 1, centerU + halfW + 2, trimMat);
      g.box(plane - 3, y0 + height + 1, centerU - halfW - 2, plane + 3, y0 + height + 2, centerU + halfW + 2, trimMat);
      g.box(plane - 2, y0, centerU - halfW - 2, plane + 2, y0 + height, centerU - halfW - 1, trimMat);
      g.box(plane - 2, y0, centerU + halfW + 1, plane + 2, y0 + height, centerU + halfW + 2, trimMat);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, silverMat);
      const midY = y0 + Math.floor(height * 0.55);
      g.box(plane, midY, centerU - halfW, plane, midY, centerU + halfW, silverMat);
      archRing(wallFrame(g, archFace, archPlane), {
        center: centerU,
        spring: y0 + height - 3,
        radius: Math.max(5, halfW + 1),
        thickness: 2,
        depth: 2,
        stone: trimMat,
        joint: deepMat,
        key: silverMat,
      });
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 3, centerU + halfW, y0 + height, plane + 3);
    if (!isLod1) {
      g.box(centerU - halfW - 2, y0 - 2, plane - 3, centerU + halfW + 2, y0 - 1, plane + 3, trimMat);
      g.box(centerU - halfW - 2, y0 + height + 1, plane - 3, centerU + halfW + 2, y0 + height + 2, plane + 3, trimMat);
      g.box(centerU - halfW - 2, y0, plane - 2, centerU - halfW - 1, y0 + height, plane + 2, trimMat);
      g.box(centerU + halfW + 1, y0, plane - 2, centerU + halfW + 2, y0 + height, plane + 2, trimMat);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, silverMat);
      const midY = y0 + Math.floor(height * 0.55);
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane, silverMat);
      archRing(wallFrame(g, archFace, archPlane), {
        center: centerU,
        spring: y0 + height - 3,
        radius: Math.max(5, halfW + 1),
        thickness: 2,
        depth: 2,
        stone: trimMat,
        joint: deepMat,
        key: silverMat,
      });
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.3 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.3,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || 0x9ceeff,
  });
}

function buildFungalCapDome(g, cx, cz, yBase, height, rxMax, rzMax, isLod1) {
  const capDeep = paint('scale', PAL.capDeep, { variance: 0.1 });
  const capViolet = paint('scale', PAL.capViolet, { variance: 0.1 });
  const capIndigo = paint('scale', PAL.capIndigo, { variance: 0.1 });
  const capRim = paint('scale', PAL.capRim, { variance: 0.09 });

  for (let dy = 0; dy <= height; dy++) {
    const gy = yBase + dy;
    const t = dy / height;
    // Umbrella mushroom cap profile: flared rim curving smoothly into rounded dome apex
    const radiusScale = Math.pow(Math.max(0, 1 - t * t), 0.58);
    const rx = Math.max(3, Math.round(rxMax * radiusScale));
    const rz = Math.max(3, Math.round(rzMax * radiusScale));

    const baseMat = dy <= 3
      ? capRim
      : (Math.floor(dy / 2) % 3 === 0 ? capViolet : (Math.floor(dy / 2) % 3 === 1 ? capIndigo : capDeep));
    const grad = 0.92 + 0.16 * t;
    const layerMat = (x, y, z) => shadeColorHex(baseMat(x, y, z), grad);

    // Solid interior dome volume merges hidden inner ceiling faces cleanly to stay within vertex budget
    for (let z = cz - rz; z <= cz + rz; z++) {
      const nz = (z - cz) / Math.max(1, rz);
      const maxDx = Math.floor(rx * Math.sqrt(Math.max(0, 1 - nz * nz)));
      if (maxDx <= 0) continue;
      g.box(cx - maxDx, gy, z, cx + maxDx, gy, z, layerMat);
    }

    // Bioluminescent radial gill ribs on lower rim underside (solidly embedded in cap shell)
    const rxIn = Math.max(6, rx - 10);
    const rzIn = Math.max(6, rz - 10);
    if (!isLod1 && (dy === 1 || dy === 2)) {
      g.box(cx - rx + 3, gy, cz, cx - rxIn, gy, cz + 1, PAL.gillGlow, 'emissive_lamp');
      g.box(cx + rxIn, gy, cz, cx + rx - 3, gy, cz + 1, PAL.gillGlow, 'emissive_lamp');
      g.box(cx, gy, cz - rz + 3, cx + 1, gy, cz - rzIn, PAL.gillGlow, 'emissive_lamp');
      g.box(cx, gy, cz + rzIn, cx + 1, gy, cz + rz - 3, PAL.gillGlow, 'emissive_lamp');
    }
    // Luminous cyan spore spots embedded into cap surface on LOD0
    if (!isLod1 && dy > 5 && dy < height - 3 && dy % 7 === 0) {
      g.box(cx - rx + 1, gy, cz, cx - rx + 3, gy + 1, cz + 1, PAL.sporeBright, 'emissive_lamp');
      g.box(cx + rx - 3, gy, cz, cx + rx - 1, gy + 1, cz + 1, PAL.sporeBright, 'emissive_lamp');
      g.box(cx, gy, cz + rz - 3, cx + 1, gy + 1, cz + rz - 1, PAL.sporeBright, 'emissive_lamp');
      g.box(cx, gy, cz - rz + 1, cx + 1, gy + 1, cz - rz + 3, PAL.sporeBright, 'emissive_lamp');
    }
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  let resolvedId = id;
  let resolvedCtx = ctx;
  if (typeof id === 'object' && id !== null) {
    resolvedCtx = id;
    resolvedId = entryId;
  }
  const effectiveCtx = {
    ...resolvedCtx,
    lodLevel: resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const paneRecords = [];
  const clothRecords = [];

  const basaltDeep = paint('ashlar', PAL.basaltDeep, { courseH: 5, blockW: 10, variance: 0.11 });
  const basaltMidBase = paint('ashlar', PAL.basaltMid, { courseH: 5, blockW: 10, variance: 0.11 });
  const basaltLightBase = paint('ashlar', PAL.basaltLight, { courseH: 5, blockW: 10, variance: 0.11 });
  const slateTrim = paint('ashlar', PAL.slateTrim, { courseH: 5, blockW: 10, variance: 0.07 });
  const obsidianTile = paint('ashlar', PAL.obsidianTile, { courseH: 5, blockW: 10, variance: 0.07 });
  const silverVein = paint('metal', PAL.silverVein, { variance: 0.08 });
  const silverFiligree = paint('metal', PAL.silverFiligree, { variance: 0.07 });
  const darkWood = paint('timber', PAL.darkWood, { variance: 0.08 });
  const silverWood = paint('timber', PAL.silverWood, { variance: 0.08 });
  const silkViolet = paint('silk', PAL.silkViolet, { variance: 0.07 });
  const silkDeep = paint('silk', PAL.silkDeep, { variance: 0.07 });

  const basaltMidWall = (x, y, z) => {
    const base = basaltMidBase(x, y, z);
    if (y <= GRADE + 10) {
      const t = Math.max(0, 1 - (y - GRADE) / 10);
      return shadeColorHex(base, 1 - 0.14 * t);
    }
    return base;
  };
  const basaltLightWall = (x, y, z) => {
    const base = basaltLightBase(x, y, z);
    if (y >= PLATE - 8) {
      const t = (y - (PLATE - 8)) / 8;
      return shadeColorHex(base, 1 - 0.15 * t);
    }
    return base;
  };

  // 1. Flush Grounded Obsidian-Basalt Plinth, Hall Floor, South Portico & Rear Pad (Y = 0..2)
  g.box(A - 3, GRADE, C - 3, B + 3, GRADE + 2, D + 3, basaltDeep);
  g.box(A + 3, GRADE + 2, C + 3, B - 3, GRADE + 2, D - 3, obsidianTile);
  // South portico basalt paving
  g.box(A - 3, GRADE, D + 3, B + 3, GRADE + 2, PORTICO_Z + 2, basaltMidBase);
  // North rear stone step pad
  g.box(MID_X - 19, GRADE, C - 8, MID_X + 19, GRADE + 2, C - 3, basaltMidBase);

  // 2. Two-Story Faceted Obsidian-Basalt Masonry Shell (1F y=3..53, 2F y=55..102)
  const WT = 4;
  g.box(A, GRADE + 3, C, B, FLOOR2 - 1, C + WT - 1, basaltMidWall);
  g.box(A, GRADE + 3, D - WT + 1, B, FLOOR2 - 1, D, basaltMidWall);
  g.box(A, GRADE + 3, C, A + WT - 1, FLOOR2 - 1, D, basaltMidWall);
  g.box(B - WT + 1, GRADE + 3, C, B, FLOOR2 - 1, D, basaltMidWall);

  // Story 2 solid floor slab (built BEFORE stairwell cutout) + South Obsidian Terrace
  g.box(A + 2, FLOOR2 - 2, C + 2, B - 2, FLOOR2, D - 2, darkWood);
  g.box(42, FLOOR2 - 2, D, 147, FLOOR2, PORTICO_Z, basaltMidBase);

  // Four grounded ribbed obsidian portico pillars supporting the 2F South Stone Terrace
  for (const px of [45, 74, 115, 144]) {
    g.box(px - 2, GRADE + 3, PORTICO_Z - 3, px + 2, GRADE + 10, PORTICO_Z, basaltDeep);
    g.box(px - 1, GRADE + 11, PORTICO_Z - 3, px + 1, FLOOR2 - 1, PORTICO_Z - 1, slateTrim);
  }
  // 2F South Stone Terrace carved balustrade seated cleanly on y = FLOOR2
  g.box(42, FLOOR2 + 1, PORTICO_Z - 2, 147, FLOOR2 + 3, PORTICO_Z, slateTrim);
  g.box(42, FLOOR2 + 13, PORTICO_Z - 2, 147, FLOOR2 + 15, PORTICO_Z, silverVein);
  g.box(42, FLOOR2 + 1, D + 2, 44, FLOOR2 + 15, PORTICO_Z, slateTrim);
  g.box(145, FLOOR2 + 1, D + 2, 147, FLOOR2 + 15, PORTICO_Z, slateTrim);
  for (const bx of [45, 74, 115, 144]) {
    g.box(bx - 1, FLOOR2 + 1, PORTICO_Z - 2, bx + 1, FLOOR2 + 18, PORTICO_Z, basaltDeep);
  }
  if (!isLod1) {
    for (let rx = 51; rx <= 138; rx += 6) {
      g.box(rx, FLOOR2 + 4, PORTICO_Z - 1, rx, FLOOR2 + 12, PORTICO_Z - 1, silverFiligree);
    }
  }

  // Story 2 upper basalt masonry walls (y = FLOOR2+1 .. PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT - 1, basaltLightWall);
  g.box(A, FLOOR2 + 1, D - WT + 1, B, PLATE, D, basaltLightWall);
  g.box(A, FLOOR2 + 1, C, A + WT - 1, PLATE, D, basaltLightWall);
  g.box(B - WT + 1, FLOOR2 + 1, C, B, PLATE, D, basaltLightWall);

  // Stepped corner buttress piers & silver-vein stringcourses on all 4 facades
  for (const cx of [A - 1, B + 1]) {
    for (const cz of [C - 1, D + 1]) {
      g.box(cx - 3, GRADE, cz - 3, cx + 3, GRADE + 26, cz + 3, basaltDeep);
      g.box(cx - 2, GRADE + 27, cz - 2, cx + 2, PLATE, cz + 2, slateTrim);
    }
  }
  // ArchitecturalRelief stepped pilasters flanking South & North facades
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  steppedPier(frontStamp, { center: MID_X - DOOR_HALF_W - 4, base: GRADE + 3, spring: FLOOR2 - 2, half: 2, stone: slateTrim, trim: silverVein });
  steppedPier(frontStamp, { center: MID_X + DOOR_HALF_W + 4, base: GRADE + 3, spring: FLOOR2 - 2, half: 2, stone: slateTrim, trim: silverVein });
  steppedPier(rearStamp, { center: MID_X - 15, base: GRADE + 3, spring: FLOOR2 - 2, half: 2, stone: slateTrim, trim: silverVein });
  steppedPier(rearStamp, { center: MID_X + 15, base: GRADE + 3, spring: FLOOR2 - 2, half: 2, stone: slateTrim, trim: silverVein });

  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, C, slateTrim);
  g.box(A - 2, FLOOR2 - 2, D, B + 2, FLOOR2 + 1, D + 2, slateTrim);
  g.box(A - 2, FLOOR2 - 2, C - 2, A, FLOOR2 + 1, D + 2, slateTrim);
  g.box(B, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, slateTrim);

  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, C, slateTrim);
  g.box(A - 2, PLATE - 2, D, B + 2, PLATE + 1, D + 2, slateTrim);
  g.box(A - 2, PLATE - 2, C - 2, A, PLATE + 1, D + 2, slateTrim);
  g.box(B, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, slateTrim);

  // Side shelf-fungi eaves bonded solidly into West & East walls
  const shelfCap = paint('scale', PAL.capViolet, { variance: 0.09 });
  const shelfRim = paint('scale', PAL.capRim, { variance: 0.08 });
  g.box(A - 11, FLOOR2 - 2, 58, A, FLOOR2 + 1, 106, shelfCap);
  g.box(A - 8, FLOOR2 + 2, 62, A, FLOOR2 + 4, 101, shelfRim);
  g.box(B, FLOOR2 - 2, 70, B + 11, FLOOR2 + 1, 115, shelfCap);
  g.box(B, FLOOR2 + 2, 75, B + 8, FLOOR2 + 4, 110, shelfRim);

  // 3. Three Wide Unobstructed Portals (`ArchitecturalRelief` + `g.clearBox`, zero glass in passages)
  // 3a. South Pointed-Arch Portico Door (2.1875m wide x 2.625m tall clear opening)
  archRing(frontStamp, {
    center: MID_X,
    spring: GRADE + 29,
    radius: DOOR_HALF_W + 1,
    thickness: 3,
    depth: 3,
    stone: slateTrim,
    joint: basaltDeep,
    key: silverVein,
  });
  g.clearBox(MID_X - DOOR_HALF_W, GRADE + 3, D - 5, MID_X + DOOR_HALF_W, GRADE + 2 + DOOR_H, D + 4);
  if (!isLod1) {
    g.box(MID_X - 2, GRADE + 4 + DOOR_H, D + 1, MID_X + 2, GRADE + 8 + DOOR_H, D + 3, PAL.lampCyan, 'emissive_lamp');
  }

  // 3b. 2F South Stone Terrace Doorway (1.6875m wide x 2.3125m tall clear opening)
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR2 + 26,
    radius: 14,
    thickness: 2,
    depth: 2,
    stone: slateTrim,
    joint: basaltDeep,
    key: silverVein,
  });
  g.clearBox(MID_X - 13, FLOOR2 + 1, D - 5, MID_X + 13, FLOOR2 + 37, D + 4);

  // 3c. North Rear Vaulted Postern Door (1.5625m wide x 2.4375m tall clear opening)
  archRing(rearStamp, {
    center: MID_X,
    spring: GRADE + 29,
    radius: 13,
    thickness: 2,
    depth: 2,
    stone: slateTrim,
    joint: basaltDeep,
    key: silverVein,
  });
  g.clearBox(MID_X - 12, GRADE + 3, C - 4, MID_X + 12, GRADE + 41, C + 5);

  // 4. Continuous 26-Step Solid Obsidian Interior Staircase along West Wall (levels_disconnected fix!)
  // Climbs Northward from 1F (z=117, y=3) to 2F (z=40, y=54), width = 1.1875m (x = 38..56)
  g.clearBox(38, FLOOR2 - 2, 41, 56, FLOOR2 + 18, 118);
  for (let s = 0; s < 26; s++) {
    const stepTop = Math.min(FLOOR2, GRADE + 4 + s * 2); // 4..54
    const zBack = 117 - s * 3;
    const zFront = zBack - 2;
    g.box(38, GRADE + 3, zFront, 56, stepTop, zBack, basaltMidBase);
    if (!isLod1) {
      g.box(38, stepTop, zBack, 56, stepTop, zBack, silverVein);
    }
  }
  if (!isLod1) {
    // 2F stairwell safety balustrades seated cleanly on solid uncut 2F slab (x=57..59, z=119..121)
    g.box(57, FLOOR2 + 1, 41, 59, FLOOR2 + 14, 43, basaltDeep);
    g.box(57, FLOOR2 + 1, 80, 59, FLOOR2 + 14, 82, basaltDeep);
    g.box(57, FLOOR2 + 1, 119, 59, FLOOR2 + 14, 121, basaltDeep);
    g.box(38, FLOOR2 + 1, 119, 40, FLOOR2 + 14, 121, basaltDeep);
    g.box(57, FLOOR2 + 13, 41, 59, FLOOR2 + 14, 121, silverVein);
    g.box(38, FLOOR2 + 13, 119, 59, FLOOR2 + 14, 121, silverVein);
    for (let bz = 48; bz <= 115; bz += 6) {
      g.box(57, FLOOR2 + 1, bz, 58, FLOOR2 + 12, bz, slateTrim);
    }
    for (let bx = 43; bx <= 53; bx += 5) {
      g.box(bx, FLOOR2 + 1, 119, bx, FLOOR2 + 12, 120, slateTrim);
    }
  }

  // 5. East-Rear Geothermal Incense Hearth Turret & Continuous Hollow Vertical Flue (x=154..170, z=42..58)
  g.box(154, GRADE, 42, 170, 150, 58, basaltDeep);
  g.clearBox(159, GRADE + 5, 47, 165, 150, 53); // Continuous hollow vertical flue
  // Hearth firebox opening facing West into 1F hall (x=150..159, z=45..54)
  g.clearBox(150, GRADE + 5, 45, 159, GRADE + 16, 54);
  g.box(157, GRADE + 5, 47, 163, GRADE + 7, 53, PAL.incenseEmber, 'emissive_lamp');
  if (!isLod1) {
    g.box(152, 147, 40, 171, 149, 60, slateTrim);
    g.clearBox(159, 147, 47, 165, 149, 53);
    g.box(154, 151, 42, 156, 155, 44, slateTrim);
    g.box(168, 151, 42, 170, 155, 44, slateTrim);
    g.box(154, 151, 56, 156, 155, 58, slateTrim);
    g.box(168, 151, 56, 170, 155, 58, slateTrim);
    g.box(154, 156, 42, 170, 159, 58, shelfRim);
  }

  // 6. Tiered Bioluminescent Giant Fungal-Cap Dome Roof (y = 100..158)
  // Primary sweeping umbrella fungal cap (centered at MID_X=94, MID_Z=81, rx=70, rz=61)
  buildFungalCapDome(g, MID_X, MID_Z, PLATE - 2, 35, 70, 61, isLod1);
  // Secondary upper crown fungal cap bonded solidly onto primary dome apex (y = 132..152)
  buildFungalCapDome(g, MID_X, MID_Z, PLATE + 30, 19, 29, 26, isLod1);
  // Keep East-rear incense turret flue unobstructed through the cap rim
  g.clearBox(159, PLATE - 3, 47, 165, 150, 53);

  // 7. Deep-Recessed Lancet Stained Windows (14 glassPanes, cool cyan & warm violet, clear of portals)
  for (const wx of [54, 134]) {
    buildLancetWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: GRADE + 18, halfW: 6, height: 22, tint: 0xd4a8ff }, isLod1);
    buildLancetWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 14, halfW: 6, height: 22, tint: 0x9ceeff }, isLod1);
  }
  for (const wx of [54, 134]) {
    buildLancetWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: GRADE + 18, halfW: 6, height: 22, tint: 0x9ceeff }, isLod1);
    buildLancetWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 14, halfW: 6, height: 22, tint: 0xd4a8ff }, isLod1);
  }
  for (const wz of [54, 109]) {
    buildLancetWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR2 + 16, halfW: 6, height: 21, tint: 0x9ceeff }, isLod1);
  }
  for (const wz of [83, 112]) {
    buildLancetWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: GRADE + 18, halfW: 6, height: 21, tint: 0xd4a8ff }, isLod1);
    buildLancetWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: FLOOR2 + 16, halfW: 6, height: 21, tint: 0x9ceeff }, isLod1);
  }

  // 8. Dark-Violet Silver-Threaded Silk Banners (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: 74, y: 38, z: PORTICO_Z + 2, w: 0.65, h: 1.55, rotation: [0, 0, 0], tint: PAL.silkViolet },
    { x: 115, y: 38, z: PORTICO_Z + 2, w: 0.65, h: 1.55, rotation: [0, 0, 0], tint: PAL.silkViolet },
    { x: 45, y: 38, z: PORTICO_Z + 2, w: 0.55, h: 1.4, rotation: [0, 0, 0], tint: PAL.silkDeep },
    { x: 144, y: 38, z: PORTICO_Z + 2, w: 0.55, h: 1.4, rotation: [0, 0, 0], tint: PAL.silkDeep },
    { x: 74, y: 86, z: D + 2, w: 0.6, h: 1.45, rotation: [0, 0, 0], tint: PAL.silkSilver },
    { x: 115, y: 86, z: D + 2, w: 0.6, h: 1.45, rotation: [0, 0, 0], tint: PAL.silkSilver },
  );

  // 9. Interior Furnishings & Nocturnal Bioluminescent Spore-Bulb Lanterns
  if (!isLod1) {
    // 1F Central Spore-Alchemy Workbench & Stone Stools
    g.box(86, GRADE + 3, 74, 106, GRADE + 13, 90, darkWood);
    g.box(88, GRADE + 14, 75, 104, GRADE + 15, 88, slateTrim);
    g.box(93, GRADE + 16, 80, 99, GRADE + 18, 83, PAL.lampCyan, 'emissive_lamp');
    // 1F North Apothecary Specimen Cabinet
    g.box(118, GRADE + 3, 34, 138, GRADE + 26, 42, darkWood);
    g.box(120, GRADE + 10, 35, 136, GRADE + 13, 40, silkViolet);
    g.box(120, GRADE + 18, 35, 136, GRADE + 21, 40, silverWood);

    // 2F Violet-Silk Canopy Bed (NE corner, x = 122..147, z = 38..61)
    g.box(122, FLOOR2 + 1, 38, 147, FLOOR2 + 10, 61, darkWood);
    g.box(123, FLOOR2 + 11, 40, 146, FLOOR2 + 13, 59, silkViolet);
    g.box(136, FLOOR2 + 11, 40, 146, FLOOR2 + 14, 59, silkDeep);
    for (const [bx, bz] of [[122, 38], [145, 38], [122, 59], [145, 59]]) {
      g.box(bx, FLOOR2 + 1, bz, bx + 2, FLOOR2 + 29, bz + 2, silverWood);
    }
    g.box(122, FLOOR2 + 29, 38, 147, FLOOR2 + 31, 61, silkDeep);

    // 2F Silver-Inlaid Obsidian Study Lectern (SE corner, x = 128..144, z = 93..112)
    g.box(128, FLOOR2 + 1, 93, 144, FLOOR2 + 13, 112, basaltDeep);
    g.box(130, FLOOR2 + 14, 94, 142, FLOOR2 + 15, 110, silverVein);

    // Nocturnal 1F & 2F Hanging Bioluminescent Spore-Bulb Chandeliers (bonded to ceiling/beams)
    for (const lz of [61, 102]) {
      g.box(MID_X, FLOOR2 - 10, lz, MID_X + 1, FLOOR2 - 2, lz + 1, silverFiligree);
      g.box(MID_X - 2, FLOOR2 - 13, lz - 2, MID_X + 2, FLOOR2 - 10, lz + 2, PAL.lampCyan, 'emissive_lamp');
      g.box(A + 5, PLATE - 4, lz, B - 5, PLATE - 2, lz + 1, darkWood);
      g.box(MID_X, PLATE - 13, lz, MID_X + 1, PLATE - 4, lz + 1, silverFiligree);
      g.box(MID_X - 2, PLATE - 16, lz - 2, MID_X + 2, PLATE - 13, lz + 2, PAL.incenseEmber, 'emissive_lamp');
    }
    // 2F Terrace Spore-Bulb Post Orbs
    for (const lx of [74, 115]) {
      g.box(lx - 1, FLOOR2 + 19, PORTICO_Z - 2, lx + 1, FLOOR2 + 21, PORTICO_Z, PAL.lampCyan, 'emissive_lamp');
    }
  }

  // South Portico Hanging Spore-Bulb Entry Lanterns (bonded to flanking portico pillars, visible at all LODs)
  for (const lx of [74, 115]) {
    g.box(lx - 1, FLOOR2 - 11, PORTICO_Z - 5, lx + 1, FLOOR2 - 6, PORTICO_Z - 3, PAL.lampCyan, 'emissive_lamp');
  }

  resolvedCtx.inspectGrid?.(g, 'root');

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
        amplitude: 0.055,
        phase: +(idx * 0.65).toFixed(3),
      }));

  return finish(resolvedId, g, effectiveCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    furnishingMeta,
    kineticParts,
    atomicSpec,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,9.5,8.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.8,"hz":3.45,"floorY":0,"ceiling":8.075}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
