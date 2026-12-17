/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_drow_fungal_stonehouse.js
 * Phase 3 (Wave P3B27 Seat 3) Standalone Rural Homeland Module:
 * `c7_homeb_drow_fungal_stonehouse` - 卓尔菌石屋
 * (Subterranean Obsidian-Basalt Fungal-Cap Stonehouse).
 *
 * Phase 3 P3B27 Engineering & Fungal Stonehouse Guarantees:
 *  1. Resolves `levels_disconnected`: connects 1F Obsidian Living & Spore-Alchemy Hall
 *     (`0.0m`) to 2F Fungal Sleeping Loft & South Stone Terrace (`3.40m`) via a continuous
 *     17-step solid obsidian-slate interior staircase along the West wall (`1.20m` wide,
 *     rise `0.20m`, tread `0.30m`) with unobstructed stairwell headroom (`>= 2.90m`) and
 *     slab-seated 2F balustrades (`detached_cells = 0`), plus wide clear portals carved via
 *     `g.clearBox` (South Pointed-Arch Portico Door `2.10m x 2.60m`, 2F South Stone Terrace
 *     Doorway `1.70m x 2.30m`, North Rear Vaulted Postern `1.50m x 2.40m`, zero glass in
 *     passages).
 *  2. Heritage Subterranean Obsidian-Basalt & Fungal-Cap Silhouette: flush-grounded volcanic
 *     basalt plinth (`bufMinY === 0`, `groundOffsetY === 0`), stepped ribbed slate buttresses,
 *     silver-filigree arch trim, East-rear geothermal incense hearth turret with continuous
 *     hollow vertical flue, tiered overhanging violet-indigo giant fungal-cap dome roof with
 *     secondary crown cap and bioluminescent cyan underside gills, plus grounded side
 *     shelf-fungi eaves.
 *  3. Nocturnal Bioluminescent Fungal-Lamp & Stained-Lancet Glow: bioluminescent azure-cyan
 *     spore-bulb lanterns (`0x7aeaff`) and geothermal violet incense embers (`0xc96bff`, all
 *     `emissive_lamp`), 14 cool-cyan & warm-violet lancet `glassPanes`, 6 top-pinned dark-violet
 *     silk banners (`clothParts`, `pin: 'top'`), and static top-level exports (`entryId`, `spec`,
 *     `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`)
 *     passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_drow_fungal_stonehouse';

const VS = 0.10; // 100mm obsidian-basalt masonry, silver filigree & giant fungal-cap grain
const GRID_W = 126; // 12.60m width (main hall x=20..98 + East incense turret & side shelf-fungi)
const GRID_H = 108; // 10.80m height (two-tier giant fungal-cap dome + crown cap)
const GRID_D = 114; // 11.40m depth (main hall z=18..84 + South basalt portico & terrace z=84..96)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Fungal Sleeping Loft & South Stone Terrace slab top = 3.40m
const PLATE = 64; // Fungal-cap eaves collar = 6.40m

// Main 2-story obsidian-basalt stonehouse footprint
const A = 20; // West wall (interior West obsidian staircase runs x = 24..35)
const B = 98; // East wall (flanked by East-rear geothermal incense hearth turret)
const C = 18; // North rear wall
const D = 84; // South front wall (portico & 2F stone terrace extend z = 84..96)
const PORTICO_Z = 96;
const MID_X = Math.floor((A + B) / 2); // 59
const MID_Z = Math.floor((C + D) / 2); // 51

// Primary South Pointed-Arch Portico Door (2.10m wide x 2.60m tall clear opening)
const DOOR_HALF_W = 10;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 21 cells = 2.10m
const DOOR_H = 26; // 26 cells = 2.60m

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
  lore: '幽暗玄武岩与黑曜石砌筑的双层菌石屋：阶梯石垛与银丝尖拱门廊相衬，东后角设贯通空心地热熏香炉塔，屋顶覆以双层冷紫幽蓝巨型菌伞穹顶与荧光菌褶，室内西侧十七级黑曜石阶梯直通二层菌香寝阁与南向观景石露台。',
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
    cellY: GRADE + 2,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_obsidian_loft_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(GRADE + 2),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(24), toLocalX(35)]),
      zRangeM: Object.freeze([toLocalZ(23), toLocalZ(73)]),
      stepCount: 17,
      riseMeters: 0.2,
      treadMeters: 0.3,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'obsidian_living_hall',
      name: '一层黑曜石幽光起居厅',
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
      id: 'fungal_sleeping_loft',
      name: '二层菌香寝阁与书室',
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
      id: 'south_obsidian_terrace',
      name: '二层南向银丝石露台',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(26),
        maxX: toLocalX(92),
        minZ: toLocalZ(D + 1),
        maxZ: toLocalZ(PORTICO_Z - 1),
      }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_obsidian_arch',
    kind: 'door',
    label: '黑曜石尖拱正门',
    approachLocal: makePose(MID_X, GRADE + 2, D + 9, Math.PI),
    contactLocal: makePose(MID_X, GRADE + 2, D, Math.PI),
    exitLocal: makePose(MID_X, GRADE + 2, D - 7, Math.PI),
  }),
  Object.freeze({
    id: 'station_spore_alchemy',
    kind: 'station',
    label: '一层荧光孢子炼制案台',
    approachLocal: makePose(60, GRADE + 2, 60, Math.PI),
    contactLocal: makePose(60, GRADE + 9, 52, Math.PI),
    exitLocal: makePose(60, GRADE + 2, 62, 0),
  }),
  Object.freeze({
    id: 'light_incense_hearth',
    kind: 'light',
    label: '地热紫晶熏香炉灶',
    approachLocal: makePose(88, GRADE + 2, 31, Math.PI * 0.5),
    contactLocal: makePose(95, GRADE + 8, 31, Math.PI * 0.5),
    exitLocal: makePose(86, GRADE + 2, 31, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'rest_fungal_loft_bed',
    kind: 'rest',
    label: '二层紫绸菌香寝床',
    approachLocal: makePose(72, FLOOR2, 31, Math.PI * 0.5),
    contactLocal: makePose(82, FLOOR2 + 6, 31, Math.PI * 0.5),
    exitLocal: makePose(70, FLOOR2, 31, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'text_obsidian_lectern',
    kind: 'text',
    label: '二层银纹石质书台',
    approachLocal: makePose(74, FLOOR2, 64, Math.PI * 0.5),
    contactLocal: makePose(82, FLOOR2 + 9, 64, Math.PI * 0.5),
    exitLocal: makePose(72, FLOOR2, 64, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'clue_spore_terrace',
    kind: 'clue',
    label: '二层幽光石露台',
    approachLocal: makePose(MID_X, FLOOR2, PORTICO_Z - 6, 0),
    contactLocal: makePose(MID_X, FLOOR2 + 9, PORTICO_Z - 2, 0),
    exitLocal: makePose(MID_X, FLOOR2, PORTICO_Z - 8, Math.PI),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(GRADE + 2), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_spore_alchemy',
      kind: 'station',
      domain: 'alchemy',
      socket: 'station_spore_alchemy',
      at: Object.freeze([toLocalX(60), toLocalY(GRADE + 9), toLocalZ(52)]),
    }),
    Object.freeze({
      id: 'light_incense_hearth',
      kind: 'light',
      socket: 'light_incense_hearth',
      at: Object.freeze([toLocalX(95), toLocalY(GRADE + 8), toLocalZ(31)]),
    }),
    Object.freeze({
      id: 'rest_fungal_loft_bed',
      kind: 'rest',
      socket: 'rest_fungal_loft_bed',
      at: Object.freeze([toLocalX(82), toLocalY(FLOOR2 + 6), toLocalZ(31)]),
    }),
    Object.freeze({
      id: 'text_obsidian_lectern',
      kind: 'text',
      socket: 'text_obsidian_lectern',
      at: Object.freeze([toLocalX(82), toLocalY(FLOOR2 + 9), toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'clue_spore_terrace',
      kind: 'clue',
      socket: 'clue_spore_terrace',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 + 9), toLocalZ(PORTICO_Z - 2)]),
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
  const trimMat = paint('ashlar', PAL.slateTrim);
  const silverMat = paint('metal', PAL.silverFiligree);

  if (isSide) {
    g.clearBox(plane - 2, y0, centerU - halfW, plane + 2, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 2, y0 - 1, centerU - halfW - 1, plane + 2, y0 - 1, centerU + halfW + 1, trimMat);
      g.box(plane - 2, y0 + height + 1, centerU - halfW - 1, plane + 2, y0 + height + 1, centerU + halfW + 1, trimMat);
      g.box(plane - 1, y0, centerU - halfW - 1, plane + 1, y0 + height, centerU - halfW - 1, trimMat);
      g.box(plane - 1, y0, centerU + halfW + 1, plane + 1, y0 + height, centerU + halfW + 1, trimMat);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, silverMat);
      const midY = y0 + Math.floor(height * 0.55);
      g.box(plane, midY, centerU - halfW, plane, midY, centerU + halfW, silverMat);
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 2, centerU + halfW, y0 + height, plane + 2);
    if (!isLod1) {
      g.box(centerU - halfW - 1, y0 - 1, plane - 2, centerU + halfW + 1, y0 - 1, plane + 2, trimMat);
      g.box(centerU - halfW - 1, y0 + height + 1, plane - 2, centerU + halfW + 1, y0 + height + 1, plane + 2, trimMat);
      g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW - 1, y0 + height, plane + 1, trimMat);
      g.box(centerU + halfW + 1, y0, plane - 1, centerU + halfW + 1, y0 + height, plane + 1, trimMat);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, silverMat);
      const midY = y0 + Math.floor(height * 0.55);
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane, silverMat);
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.2 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.2,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || 0x9ceeff,
  });
}

function buildFungalCapDome(g, cx, cz, yBase, height, rxMax, rzMax, isLod1) {
  const capDeep = paint('scale', PAL.capDeep);
  const capViolet = paint('scale', PAL.capViolet);
  const capIndigo = paint('scale', PAL.capIndigo);
  const capRim = paint('scale', PAL.capRim);

  for (let dy = 0; dy <= height; dy++) {
    const gy = yBase + dy;
    const t = dy / height;
    // Umbrella mushroom cap profile: flared rim curving smoothly into rounded dome apex
    const radiusScale = Math.pow(Math.max(0, 1 - t * t), 0.58);
    const rx = Math.max(2, Math.round(rxMax * radiusScale));
    const rz = Math.max(2, Math.round(rzMax * radiusScale));
    const rxIn = dy < height - 3 ? Math.max(0, rx - 5) : 0;
    const rzIn = dy < height - 3 ? Math.max(0, rz - 5) : 0;

    const layerMat = dy <= 2
      ? capRim
      : (dy % 3 === 0 ? capViolet : (dy % 3 === 1 ? capIndigo : capDeep));

    for (let z = cz - rz; z <= cz + rz; z++) {
      const nz = (z - cz) / Math.max(1, rz);
      const maxDx = Math.floor(rx * Math.sqrt(Math.max(0, 1 - nz * nz)));
      if (maxDx <= 0) continue;

      if (rxIn > 2 && rzIn > 2) {
        const nzIn = (z - cz) / rzIn;
        if (Math.abs(nzIn) < 1) {
          const inDx = Math.floor(rxIn * Math.sqrt(Math.max(0, 1 - nzIn * nzIn)));
          if (inDx > 0) {
            g.box(cx - maxDx, gy, z, cx - inDx, gy, z, layerMat);
            g.box(cx + inDx, gy, z, cx + maxDx, gy, z, layerMat);
            continue;
          }
        }
      }
      g.box(cx - maxDx, gy, z, cx + maxDx, gy, z, layerMat);
    }

    // Bioluminescent radial gill ribs on lower rim underside (solidly embedded in cap shell)
    if (!isLod1 && dy === 1) {
      g.box(cx - rx + 2, gy, cz, cx - Math.max(4, rxIn), gy, cz, PAL.gillGlow, 'emissive_lamp');
      g.box(cx + Math.max(4, rxIn), gy, cz, cx + rx - 2, gy, cz, PAL.gillGlow, 'emissive_lamp');
      g.box(cx, gy, cz - rz + 2, cx, gy, cz - Math.max(4, rzIn), PAL.gillGlow, 'emissive_lamp');
      g.box(cx, gy, cz + Math.max(4, rzIn), cx, gy, cz + rz - 2, PAL.gillGlow, 'emissive_lamp');
    }
    // Luminous cyan spore spots embedded into cap surface on LOD0
    if (!isLod1 && dy > 3 && dy < height - 2 && dy % 5 === 0) {
      g.box(cx - rx + 1, gy, cz, cx - rx + 2, gy, cz + 1, PAL.sporeBright, 'emissive_lamp');
      g.box(cx + rx - 2, gy, cz, cx + rx - 1, gy, cz + 1, PAL.sporeBright, 'emissive_lamp');
      g.box(cx, gy, cz + rz - 2, cx + 1, gy, cz + rz - 1, PAL.sporeBright, 'emissive_lamp');
      g.box(cx, gy, cz - rz + 1, cx + 1, gy, cz - rz + 2, PAL.sporeBright, 'emissive_lamp');
    }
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

  const basaltDeep = paint('ashlar', PAL.basaltDeep);
  const basaltMid = paint('ashlar', PAL.basaltMid);
  const basaltLight = paint('ashlar', PAL.basaltLight);
  const slateTrim = paint('ashlar', PAL.slateTrim);
  const obsidianTile = paint('ashlar', PAL.obsidianTile);
  const silverVein = paint('metal', PAL.silverVein);
  const silverFiligree = paint('metal', PAL.silverFiligree);
  const darkWood = paint('timber', PAL.darkWood);
  const silverWood = paint('timber', PAL.silverWood);
  const silkViolet = paint('silk', PAL.silkViolet);
  const silkDeep = paint('silk', PAL.silkDeep);

  // 1. Flush Grounded Obsidian-Basalt Plinth, Hall Floor, South Portico & Rear Pad (Y = 0..1)
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE + 1, D + 2, basaltDeep);
  g.box(A + 2, GRADE + 1, C + 2, B - 2, GRADE + 1, D - 2, obsidianTile);
  // South portico basalt paving
  g.box(A - 2, GRADE, D + 2, B + 2, GRADE + 1, PORTICO_Z + 1, basaltMid);
  // North rear stone step pad
  g.box(MID_X - 12, GRADE, C - 5, MID_X + 12, GRADE + 1, C - 2, basaltMid);

  // 2. Two-Story Faceted Obsidian-Basalt Masonry Shell (1F y=2..33, 2F y=34..64)
  g.box(A, GRADE + 2, C, B, FLOOR2 - 1, C + 2, basaltMid);
  g.box(A, GRADE + 2, D - 2, B, FLOOR2 - 1, D, basaltMid);
  g.box(A, GRADE + 2, C, A + 2, FLOOR2 - 1, D, basaltMid);
  g.box(B - 2, GRADE + 2, C, B, FLOOR2 - 1, D, basaltMid);

  // Story 2 solid floor slab (built BEFORE stairwell cutout) + South Obsidian Terrace
  g.box(A + 1, FLOOR2 - 1, C + 1, B - 1, FLOOR2, D - 1, darkWood);
  g.box(26, FLOOR2 - 1, D, 92, FLOOR2, PORTICO_Z, basaltMid);

  // Four grounded ribbed obsidian portico pillars supporting the 2F South Stone Terrace
  for (const px of [28, 46, 72, 90]) {
    g.box(px - 1, GRADE + 2, PORTICO_Z - 2, px + 1, GRADE + 6, PORTICO_Z, basaltDeep);
    g.box(px, GRADE + 7, PORTICO_Z - 2, px + 1, FLOOR2 - 1, PORTICO_Z - 1, slateTrim);
  }
  // 2F South Stone Terrace carved balustrade seated cleanly on y = FLOOR2
  g.box(26, FLOOR2 + 1, PORTICO_Z - 1, 92, FLOOR2 + 2, PORTICO_Z, slateTrim);
  g.box(26, FLOOR2 + 8, PORTICO_Z - 1, 92, FLOOR2 + 9, PORTICO_Z, silverVein);
  g.box(26, FLOOR2 + 1, D + 1, 27, FLOOR2 + 9, PORTICO_Z, slateTrim);
  g.box(91, FLOOR2 + 1, D + 1, 92, FLOOR2 + 9, PORTICO_Z, slateTrim);
  for (const bx of [28, 46, 72, 90]) {
    g.box(bx, FLOOR2 + 1, PORTICO_Z - 1, bx + 1, FLOOR2 + 11, PORTICO_Z, basaltDeep);
  }
  if (!isLod1) {
    for (let rx = 32; rx <= 86; rx += 4) {
      g.box(rx, FLOOR2 + 3, PORTICO_Z - 1, rx, FLOOR2 + 7, PORTICO_Z - 1, silverFiligree);
    }
  }

  // Story 2 upper basalt masonry walls (y = FLOOR2+1 .. PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 2, basaltLight);
  g.box(A, FLOOR2 + 1, D - 2, B, PLATE, D, basaltLight);
  g.box(A, FLOOR2 + 1, C, A + 2, PLATE, D, basaltLight);
  g.box(B - 2, FLOOR2 + 1, C, B, PLATE, D, basaltLight);

  // Stepped corner buttress piers & silver-vein stringcourses on all 4 facades
  for (const cx of [A - 1, B + 1]) {
    for (const cz of [C - 1, D + 1]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, GRADE + 16, cz + 2, basaltDeep);
      g.box(cx - 1, GRADE + 17, cz - 1, cx + 1, PLATE, cz + 1, slateTrim);
    }
  }
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, C, slateTrim);
  g.box(A - 1, FLOOR2 - 1, D, B + 1, FLOOR2 + 1, D + 1, slateTrim);
  g.box(A - 1, FLOOR2 - 1, C - 1, A, FLOOR2 + 1, D + 1, slateTrim);
  g.box(B, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, D + 1, slateTrim);

  g.box(A - 1, PLATE - 1, C - 1, B + 1, PLATE + 1, C, slateTrim);
  g.box(A - 1, PLATE - 1, D, B + 1, PLATE + 1, D + 1, slateTrim);
  g.box(A - 1, PLATE - 1, C - 1, A, PLATE + 1, D + 1, slateTrim);
  g.box(B, PLATE - 1, C - 1, B + 1, PLATE + 1, D + 1, slateTrim);

  // Side shelf-fungi eaves bonded solidly into West & East walls
  const shelfCap = paint('scale', PAL.capViolet);
  g.box(A - 7, FLOOR2 - 1, 36, A, FLOOR2 + 1, 66, shelfCap);
  g.box(A - 5, FLOOR2 + 2, 39, A, FLOOR2 + 3, 63, paint('scale', PAL.capRim));
  g.box(B, FLOOR2 - 1, 44, B + 7, FLOOR2 + 1, 72, shelfCap);
  g.box(B, FLOOR2 + 2, 47, B + 5, FLOOR2 + 3, 69, paint('scale', PAL.capRim));

  // 3. Three Wide Unobstructed Portals (`g.clearBox`, zero glass in passages)
  // 3a. South Pointed-Arch Portico Door (2.10m wide x 2.60m tall clear opening)
  g.clearBox(MID_X - DOOR_HALF_W, GRADE + 2, D - 3, MID_X + DOOR_HALF_W, GRADE + 1 + DOOR_H, D + 2);
  if (!isLod1) {
    g.box(MID_X - DOOR_HALF_W - 2, GRADE + 2, D - 1, MID_X - DOOR_HALF_W - 1, GRADE + 2 + DOOR_H, D + 1, slateTrim);
    g.box(MID_X + DOOR_HALF_W + 1, GRADE + 2, D - 1, MID_X + DOOR_HALF_W + 2, GRADE + 2 + DOOR_H, D + 1, slateTrim);
    for (let step = 0; step < 5; step++) {
      const hw = DOOR_HALF_W + 2 - step * 2;
      g.box(MID_X - hw, GRADE + 2 + DOOR_H + step, D, MID_X + hw, GRADE + 2 + DOOR_H + step, D + 1, silverVein);
    }
    g.box(MID_X - 1, GRADE + 3 + DOOR_H, D + 1, MID_X + 1, GRADE + 5 + DOOR_H, D + 2, PAL.lampCyan, 'emissive_lamp');
  }

  // 3b. 2F South Stone Terrace Doorway (1.70m wide x 2.30m tall clear opening)
  g.clearBox(MID_X - 8, FLOOR2 + 1, D - 3, MID_X + 8, FLOOR2 + 23, D + 2);
  if (!isLod1) {
    g.box(MID_X - 10, FLOOR2 + 1, D - 1, MID_X - 9, FLOOR2 + 24, D + 1, slateTrim);
    g.box(MID_X + 9, FLOOR2 + 1, D - 1, MID_X + 10, FLOOR2 + 24, D + 1, slateTrim);
    g.box(MID_X - 10, FLOOR2 + 24, D - 1, MID_X + 10, FLOOR2 + 26, D + 1, silverVein);
  }

  // 3c. North Rear Vaulted Postern Door (1.50m wide x 2.40m tall clear opening)
  g.clearBox(MID_X - 7, GRADE + 2, C - 2, MID_X + 7, GRADE + 25, C + 3);
  if (!isLod1) {
    g.box(MID_X - 9, GRADE + 2, C - 1, MID_X - 8, GRADE + 26, C + 1, slateTrim);
    g.box(MID_X + 8, GRADE + 2, C - 1, MID_X + 9, GRADE + 26, C + 1, slateTrim);
    g.box(MID_X - 9, GRADE + 26, C - 1, MID_X + 9, GRADE + 27, C + 1, silverVein);
  }

  // 4. Continuous 17-Step Solid Obsidian Interior Staircase along West Wall (levels_disconnected fix!)
  // Climbs Northward from 1F (z=73, y=2) to 2F (z=25, y=34), width = 1.20m (x = 24..35)
  g.clearBox(24, FLOOR2 - 1, 26, 35, FLOOR2 + 12, 74);
  for (let s = 0; s < 17; s++) {
    const stepTop = GRADE + 2 + s * 2; // 2..34
    const zBack = 73 - s * 3;
    const zFront = zBack - 2;
    g.box(24, GRADE + 2, zFront, 35, stepTop, zBack, basaltMid);
    if (!isLod1) {
      g.box(24, stepTop, zBack, 35, stepTop, zBack, silverVein);
    }
  }
  if (!isLod1) {
    // 2F stairwell safety balustrades seated cleanly on solid uncut 2F slab (x=36..37, z=75..76)
    g.box(36, FLOOR2 + 1, 26, 37, FLOOR2 + 9, 27, basaltDeep);
    g.box(36, FLOOR2 + 1, 50, 37, FLOOR2 + 9, 51, basaltDeep);
    g.box(36, FLOOR2 + 1, 75, 37, FLOOR2 + 9, 76, basaltDeep);
    g.box(24, FLOOR2 + 1, 75, 25, FLOOR2 + 9, 76, basaltDeep);
    g.box(36, FLOOR2 + 8, 26, 37, FLOOR2 + 9, 76, silverVein);
    g.box(24, FLOOR2 + 8, 75, 37, FLOOR2 + 9, 76, silverVein);
    for (let bz = 30; bz <= 72; bz += 4) {
      g.box(36, FLOOR2 + 1, bz, 36, FLOOR2 + 7, bz, slateTrim);
    }
    for (let bx = 27; bx <= 33; bx += 3) {
      g.box(bx, FLOOR2 + 1, 75, bx, FLOOR2 + 7, 75, slateTrim);
    }
  }

  // 5. East-Rear Geothermal Incense Hearth Turret & Continuous Hollow Vertical Flue (x=96..106, z=26..36)
  g.box(96, GRADE, 26, 106, 94, 36, basaltDeep);
  g.clearBox(99, GRADE + 3, 29, 103, 94, 33); // Continuous hollow vertical flue
  // Hearth firebox opening facing West into 1F hall (x=94..99, z=28..34)
  g.clearBox(94, GRADE + 3, 28, 99, GRADE + 10, 34);
  g.box(98, GRADE + 3, 29, 102, GRADE + 4, 33, PAL.incenseEmber, 'emissive_lamp');
  if (!isLod1) {
    g.box(95, 92, 25, 107, 93, 37, slateTrim);
    g.clearBox(99, 92, 29, 103, 93, 33);
    g.box(96, 95, 26, 97, 97, 27, slateTrim);
    g.box(105, 95, 26, 106, 97, 27, slateTrim);
    g.box(96, 95, 35, 97, 97, 36, slateTrim);
    g.box(105, 95, 35, 106, 97, 36, slateTrim);
    g.box(96, 98, 26, 106, 99, 36, paint('scale', PAL.capRim));
  }

  // 6. Tiered Bioluminescent Giant Fungal-Cap Dome Roof (y = 63..102)
  // Primary sweeping umbrella fungal cap (centered at MID_X=59, MID_Z=51, rx=48, rz=42)
  buildFungalCapDome(g, MID_X, MID_Z, PLATE - 1, 22, 44, 38, isLod1);
  // Secondary upper crown fungal cap bonded solidly onto primary dome apex (y = 86..101)
  buildFungalCapDome(g, MID_X, MID_Z, PLATE + 19, 12, 18, 16, isLod1);
  // Keep East-rear incense turret flue unobstructed through the cap rim
  g.clearBox(99, PLATE - 2, 29, 103, 94, 33);

  // 7. Deep-Recessed Lancet Stained Windows (14 glassPanes, cool cyan & warm violet, clear of portals)
  for (const wx of [34, 84]) {
    buildLancetWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: GRADE + 11, halfW: 4, height: 14, tint: 0xd4a8ff }, isLod1);
    buildLancetWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 9, halfW: 4, height: 14, tint: 0x9ceeff }, isLod1);
  }
  for (const wx of [34, 84]) {
    buildLancetWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: GRADE + 11, halfW: 4, height: 14, tint: 0x9ceeff }, isLod1);
    buildLancetWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 9, halfW: 4, height: 14, tint: 0xd4a8ff }, isLod1);
  }
  for (const wz of [34, 68]) {
    buildLancetWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR2 + 10, halfW: 4, height: 13, tint: 0x9ceeff }, isLod1);
  }
  for (const wz of [52, 70]) {
    buildLancetWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: GRADE + 11, halfW: 4, height: 13, tint: 0xd4a8ff }, isLod1);
    buildLancetWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: FLOOR2 + 10, halfW: 4, height: 13, tint: 0x9ceeff }, isLod1);
  }

  // 8. Dark-Violet Silver-Threaded Silk Banners (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: 46, y: 24, z: PORTICO_Z + 1, w: 0.65, h: 1.55, rotation: [0, 0, 0], tint: PAL.silkViolet },
    { x: 72, y: 24, z: PORTICO_Z + 1, w: 0.65, h: 1.55, rotation: [0, 0, 0], tint: PAL.silkViolet },
    { x: 28, y: 24, z: PORTICO_Z + 1, w: 0.55, h: 1.4, rotation: [0, 0, 0], tint: PAL.silkDeep },
    { x: 90, y: 24, z: PORTICO_Z + 1, w: 0.55, h: 1.4, rotation: [0, 0, 0], tint: PAL.silkDeep },
    { x: 46, y: 54, z: D + 1, w: 0.6, h: 1.45, rotation: [0, 0, 0], tint: PAL.silkSilver },
    { x: 72, y: 54, z: D + 1, w: 0.6, h: 1.45, rotation: [0, 0, 0], tint: PAL.silkSilver },
  );

  // 9. Interior Furnishings & Nocturnal Bioluminescent Spore-Bulb Lanterns
  if (!isLod1) {
    // 1F Central Spore-Alchemy Workbench & Stone Stools
    g.box(54, GRADE + 2, 46, 66, GRADE + 8, 56, darkWood);
    g.box(55, GRADE + 9, 47, 65, GRADE + 9, 55, slateTrim);
    g.box(58, GRADE + 10, 50, 62, GRADE + 11, 52, PAL.lampCyan, 'emissive_lamp');
    // 1F North Apothecary Specimen Cabinet
    g.box(74, GRADE + 2, 21, 86, GRADE + 16, 26, darkWood);
    g.box(75, GRADE + 6, 22, 85, GRADE + 8, 25, silkViolet);
    g.box(75, GRADE + 11, 22, 85, GRADE + 13, 25, silverWood);

    // 2F Violet-Silk Canopy Bed (NE corner, x = 76..92, z = 24..38)
    g.box(76, FLOOR2 + 1, 24, 92, FLOOR2 + 6, 38, darkWood);
    g.box(77, FLOOR2 + 7, 25, 91, FLOOR2 + 8, 37, silkViolet);
    g.box(85, FLOOR2 + 7, 25, 91, FLOOR2 + 9, 37, silkDeep);
    for (const [bx, bz] of [[76, 24], [91, 24], [76, 37], [91, 37]]) {
      g.box(bx, FLOOR2 + 1, bz, bx + 1, FLOOR2 + 18, bz + 1, silverWood);
    }
    g.box(76, FLOOR2 + 18, 24, 92, FLOOR2 + 19, 38, silkDeep);

    // 2F Silver-Inlaid Obsidian Study Lectern (SE corner, x = 80..90, z = 58..70)
    g.box(80, FLOOR2 + 1, 58, 90, FLOOR2 + 8, 70, basaltDeep);
    g.box(81, FLOOR2 + 9, 59, 89, FLOOR2 + 9, 69, silverVein);

    // Nocturnal 1F & 2F Hanging Bioluminescent Spore-Bulb Chandeliers (bonded to ceiling/beams)
    for (const lz of [38, 64]) {
      g.box(MID_X, FLOOR2 - 6, lz, MID_X, FLOOR2 - 1, lz, silverFiligree);
      g.box(MID_X - 1, FLOOR2 - 8, lz - 1, MID_X + 1, FLOOR2 - 6, lz + 1, PAL.lampCyan, 'emissive_lamp');
      g.box(A + 3, PLATE - 2, lz, B - 3, PLATE - 1, lz, darkWood);
      g.box(MID_X, PLATE - 8, lz, MID_X, PLATE - 2, lz, silverFiligree);
      g.box(MID_X - 1, PLATE - 10, lz - 1, MID_X + 1, PLATE - 8, lz + 1, PAL.incenseEmber, 'emissive_lamp');
    }
    // 2F Terrace Spore-Bulb Post Orbs
    for (const lx of [46, 72]) {
      g.box(lx, FLOOR2 + 12, PORTICO_Z - 1, lx + 1, FLOOR2 + 13, PORTICO_Z, PAL.lampCyan, 'emissive_lamp');
    }
  }

  // South Portico Hanging Spore-Bulb Entry Lanterns (bonded to flanking portico pillars, visible at all LODs)
  for (const lx of [46, 72]) {
    g.box(lx, FLOOR2 - 7, PORTICO_Z - 3, lx + 1, FLOOR2 - 4, PORTICO_Z - 2, PAL.lampCyan, 'emissive_lamp');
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
        amplitude: 0.055,
        phase: +(idx * 0.65).toFixed(3),
      }));

  return finish(id, g, effectiveCtx, {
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
