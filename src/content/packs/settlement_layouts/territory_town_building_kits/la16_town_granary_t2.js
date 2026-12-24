/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la16_town_granary_t2.js
 * LA16 Seat 10 Standalone Architectural Module:
 * `c7_town_granary_t2` - 领地谷仓二阶 (Twin-Bay Masonry & Silo Granary T2).
 *
 * Upgraded Tier-2 territory town granary featuring:
 *  1. Damp-proof rough-stone foundation (`GRADE = 14`, `minY = -0.875m`), stepped
 *     buttresses (`steppedPier`), quoins, and rat-guard stone grain troughs.
 *  2. Twin-bay masonry-and-timber hall with blue-grey slate gable roof (`lockRoof`),
 *     central ventilated clerestory ridge monitor, and exposed rafter tails.
 *  3. Attached East (+X) octagonal cut-stone grain silo tower reinforced with
 *     wrought-iron tension hoops, stone corbels, recessed windows, and a stepped
 *     conical slate tile roof crowned by a bronze grain-sheaf finial.
 *  4. Twin heavy-timber wagon unloading canopies (+Z front & -X west) with wide
 *     3.0m arched cartway gateway (`archRing`), hanging storm lanterns, and a
 *     front 2F cantilevered pulley hoist loft suspending a burlap grain sack.
 *  5. Deeply recessed glazed louver windows (`glassPanes`), grain-office banners
 *     & dustproof canvas valances (`clothParts`), and an enterable two-story
 *     interior with solid wooden staircase up to the 2F sorting & hoist loft.
 */

import {
  finish,
  grid,
  lockRoof,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_granary_t2';

const VS = 1 / 16;
const DIM_X = 224;
const DIM_Y = 196;
const DIM_Z = 188;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 30;
const B = 158;
const C = 34;
const D = 146;
const MID_X = 94;
const FLOOR2 = 66;
const PLATE = 114;
const RISE = 36;
const RIDGE_Y = PLATE + RISE;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 705,
  name: '领地谷仓二阶',
  nameEn: 'Twin-Bay Masonry & Silo Granary',
  lore: '粗石防潮底座配阶梯扶壁与防鼠石槽的双跨砖石大谷仓，东翼附建铁箍八角石砌储粮筒仓塔，正西双侧设马车卸粮雨棚与二层吊粮木臂滑轮阁楼，屋脊立通风天窗脊亭，储粮容积与防潮等级远超一阶木仓。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'territory_granary_t2',
  stories: 2,
  doorClearWidthM: 3.0,
  tags: Object.freeze(['territory_kit', 'granary_barn', 'tier_2', 'agriculture', 'storage']),
  kit: Object.freeze({
    upgradeLineId: 'granary_barn',
    tier: 2,
    maxTier: 3,
    prerequisiteId: 'c7_town_granary_t1',
    buildCostGp: 240,
    timberUnits: 45,
    stoneUnits: 38,
    ironUnits: 10,
    residentBeds: 2,
    jobSlots: 4,
    jobRoleTag: 'farmer',
    defenseRating: 14,
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([3.25, 3.0]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 3.0, height: 2.5 }),
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR2,
    plate: PLATE,
    rise: RISE,
    doorHalf: 24,
    doorH: 40,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'granary_main_hall_1f',
      name: '一层双跨主粮仓与计量厅',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -5.125, maxX: 2.875, minY: 0.25, maxY: 3.25, minZ: -3.75, maxZ: 3.25 }),
      features: Object.freeze(['双跨承重木柱廊', '分格储麦木仓', '过秤账台与麻袋垛', '通向东翼石筒仓拱门']),
    }),
    Object.freeze({
      id: 'silo_vault_1f',
      name: '东翼八角石砌储粮筒仓下室',
      floor: 1,
      boundsMeters: Object.freeze({ minX: 2.875, maxX: 5.5, minY: 0.25, maxY: 3.25, minZ: -2.0, maxZ: 1.0 }),
      features: Object.freeze(['防潮条石底仓', '铁箍八角筒壁', '分级粮斗与取粮闸口']),
    }),
    Object.freeze({
      id: 'sorting_hoist_loft_2f',
      name: '二层过秤分拣与吊粮阁楼',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -5.125, maxX: 2.875, minY: 3.5, maxY: 6.25, minZ: -3.75, maxZ: 3.25 }),
      features: Object.freeze(['实心木楼梯直达', '吊粮双开阁楼门', '过秤分拣长案', '通向筒仓上层检修口']),
    }),
  ]),
});

const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x525a64),
  plinth: paint('ashlar', 0x666e78),
  quoin: paint('ashlar', 0x828b97),
  dado: paint('ashlar', 0x767d87),
  siloStone: paint('ashlar', 0x707882),
  siloTrim: paint('ashlar', 0x8e96a1),
  brick: paint('ashlar', 0x8f4b3b),
  brickDark: paint('ashlar', 0x743c2f),
  wall: paint('plaster', 0xded3bc),
  timber: paint('timber', 0x4d3321),
  timberDark: paint('timber', 0x382315),
  plank: paint('timber', 0xa87449),
  plankDark: paint('timber', 0x875a35),
  floorTile: paint('tile', 0x847a6c),
  paving: paint('tile', 0x6e747c),
  slate: paint('tile', 0x495b69),
  slateDark: paint('tile', 0x364551),
  slateLight: paint('tile', 0x5d7282),
  shutter: paint('timber', 0x35586b),
  iron: paint('metal', 0x343a44),
  bronze: paint('metal', 0xc99642),
  grain: paint('thatch', 0xdcb04c),
  sack: paint('silk', 0xc5a56f),
  sackDark: paint('silk', 0xa68754),
  lanternGlow: 0xffd27a,
});

function vxToWorld(vx, vy, vz) {
  return [
    Number(((vx - DIM_X * 0.5) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - DIM_Z * 0.5) * VS).toFixed(4)),
  ];
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  const diag = Math.floor(r * 1.42);
  return ax <= r && az <= r && (ax + az) <= diag;
}

function fillOctagonDisk(g, cx, cz, y0, y1, r, col, mat) {
  for (let y = y0; y <= y1; y++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (inOctagon(dx, dz, r)) {
          if (col === 0) {
            g.clear(cx + dx, y, cz + dz, cx + dx, y, cz + dz);
          } else {
            g.set(cx + dx, y, cz + dz, col, mat);
          }
        }
      }
    }
  }
}

function fillOctagonRing(g, cx, cz, y0, y1, rOut, rIn, col, mat) {
  for (let y = y0; y <= y1; y++) {
    for (let dx = -rOut; dx <= rOut; dx++) {
      for (let dz = -rOut; dz <= rOut; dz++) {
        if (inOctagon(dx, dz, rOut) && !inOctagon(dx, dz, rIn)) {
          g.set(cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }
}

function addCorniceBand(g, x0, x1, z0, z1, y, proj, col) {
  g.box(x0 - proj, y, z0 - proj, x1 + proj, y + 1, z0, col);
  g.box(x0 - proj, y, z1, x1 + proj, y + 1, z1 + proj, col);
  g.box(x0 - proj, y, z0, x0, y + 1, z1, col);
  g.box(x1, y, z0, x1 + proj, y + 1, z1, col);
}

function addQuoinColumn(g, cx, cz, y0, y1, dx, dz, col) {
  for (let y = y0; y <= y1; y += 6) {
    const longX = ((y - y0) / 6) % 2 === 0;
    const wx = longX ? 5 : 3;
    const wz = longX ? 3 : 5;
    const x0 = dx < 0 ? cx - 1 : cx - wx + 1;
    const x1 = dx < 0 ? cx + wx - 1 : cx + 1;
    const z0 = dz < 0 ? cz - 1 : cz - wz + 1;
    const z1 = dz < 0 ? cz + wz - 1 : cz + 1;
    g.box(x0, y, z0, x1, Math.min(y + 4, y1), z1, col);
  }
}

function addLantern(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, PAL.iron, MAT_METAL);
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PAL.iron, MAT_METAL);
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 3, cz + 1, PAL.lanternGlow, MAT_LAMP);
  g.box(cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, PAL.iron, MAT_METAL);
  g.box(cx - 2, cy + 1, cz - 2, cx - 2, cy + 3, cz - 2, PAL.iron, MAT_METAL);
  g.box(cx + 2, cy + 1, cz - 2, cx + 2, cy + 3, cz - 2, PAL.iron, MAT_METAL);
  g.box(cx - 2, cy + 1, cz + 2, cx - 2, cy + 3, cz + 2, PAL.iron, MAT_METAL);
  g.box(cx + 2, cy + 1, cz + 2, cx + 2, cy + 3, cz + 2, PAL.iron, MAT_METAL);
}

function addLouverShutterBayZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  // Carve recessed window opening through wall
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  // Timber surround frame
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.timber);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.timber);
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, PAL.timber);
  // Projecting stone sill + corbel brackets
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 1, sillZ0, x1 + 2, y0, sillZ1, PAL.quoin);
  g.box(x0 - 1, y0 - 3, sillZ0, x0 + 1, y0 - 2, sillZ1, PAL.dado);
  g.box(x1 - 1, y0 - 3, sillZ0, x1 + 1, y0 - 2, sillZ1, PAL.dado);
  // Projecting stone lintel hood
  g.box(x0 - 2, y1 + 1, sillZ0, x1 + 2, y1 + 3, sillZ1, PAL.quoin);
  // Open flanking wooden shutters
  const shZ0 = outDir > 0 ? wallZ : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ;
  g.box(x0 - 4, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.shutter);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 4, y1 - 1, shZ1, PAL.shutter);
  // Central mullion & upper wooden ventilation louvers
  const midU = Math.floor((x0 + x1) * 0.5);
  const mullZ = wallZ - outDir;
  g.box(midU, y0 + 1, mullZ, midU, y1 - 1, mullZ, PAL.timberDark);
  for (let sy = y1 - 6; sy <= y1 - 2; sy += 2) {
    g.box(x0 + 2, sy, mullZ, x1 - 2, sy, mullZ, PAL.timberDark);
  }
  // Real glass pane seated in recessed cavity
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0x9ec8d9,
  });
}

function addLouverShutterBayX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.timber);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.timber);
  g.box(xIn, y1 - 1, z0, wallX + outDir, y1, z1, PAL.timber);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 1, z0 - 2, sillX1, y0, z1 + 2, PAL.quoin);
  g.box(sillX0, y1 + 1, z0 - 2, sillX1, y1 + 3, z1 + 2, PAL.quoin);
  const shX0 = outDir > 0 ? wallX : wallX - 2;
  const shX1 = outDir > 0 ? wallX + 2 : wallX;
  g.box(shX0, y0 + 1, z0 - 4, shX1, y1 - 1, z0 - 1, PAL.shutter);
  g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 4, PAL.shutter);
  const midU = Math.floor((z0 + z1) * 0.5);
  const mullX = wallX - outDir;
  g.box(mullX, y0 + 1, midU, mullX, y1 - 1, midU, PAL.timberDark);
  for (let sy = y1 - 6; sy <= y1 - 2; sy += 2) {
    g.box(mullX, sy, z0 + 2, mullX, sy, z1 - 2, PAL.timberDark);
  }
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0x9ec8d9,
  });
}

function buildGranaryVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. SOLID DAMP-PROOF STONE FOUNDATION (y = 0..GRADE+10) & RAT-GUARD TROUGH
  // =========================================================================
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 1, D + 4, PAL.stoneDeep);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE + 4, D + 2, PAL.plinth);
  g.box(A, GRADE + 5, C, B, GRADE + 10, D, PAL.dado);
  addCorniceBand(g, A, B, C, D, GRADE + 10, 2, PAL.quoin);

  // Front (+Z) wagon unloading apron & stone plinth
  g.box(A + 18, 0, D + 1, B - 18, GRADE - 1, D + 30, PAL.stoneDeep);
  g.box(A + 20, GRADE, D + 1, B - 20, GRADE + 2, D + 28, PAL.paving);
  for (let s = 0; s < 3; s++) {
    g.box(MID_X - 24, GRADE + s, D + 1, MID_X + 24, GRADE + s + 1, D + 24 - s * 5, PAL.paving);
  }
  // Front-left & front-right rat-guard stone grain troughs
  for (const [tx0, tx1] of [[A + 6, A + 24], [B - 24, B - 6]]) {
    g.box(tx0, 0, D + 1, tx1, GRADE + 2, D + 14, PAL.stoneDeep);
    g.box(tx0 + 2, GRADE + 3, D + 3, tx1 - 2, GRADE + 9, D + 12, PAL.plinth);
    g.clear(tx0 + 4, GRADE + 6, D + 5, tx1 - 4, GRADE + 9, D + 10);
    g.box(tx0 + 4, GRADE + 6, D + 5, tx1 - 4, GRADE + 7, D + 10, PAL.grain);
  }

  // West (-X) covered wagon unloading dock foundation
  g.box(A - 24, 0, C + 18, A - 1, GRADE - 1, D - 18, PAL.stoneDeep);
  g.box(A - 22, GRADE, C + 20, A - 1, GRADE + 4, D - 20, PAL.plinth);
  g.box(A - 21, GRADE + 5, C + 21, A - 1, GRADE + 6, D - 21, PAL.plank);
  for (let s = 0; s < 3; s++) {
    g.box(A - 18, GRADE, D - 19 + s * 3, A - 4, GRADE + 5 - s * 2, D - 17 + s * 3, PAL.quoin);
    g.box(A - 18, GRADE, C + 17 - s * 3, A - 4, GRADE + 5 - s * 2, C + 19 - s * 3, PAL.quoin);
  }

  // =========================================================================
  // 2. MAIN TWIN-BAY GRANARY WALLS (1F MASONRY + 2F HALF-TIMBERED PLASTER)
  // =========================================================================
  g.box(A, GRADE + 11, C, B, FLOOR2, D, PAL.brick);
  for (let y = GRADE + 18; y < FLOOR2; y += 12) {
    g.box(A, y, C, B, y + 1, D, PAL.brickDark);
  }
  g.box(A, FLOOR2 + 1, C, B, PLATE, D, PAL.wall);
  addCorniceBand(g, A, B, C, D, FLOOR2 - 1, 2, PAL.timber);
  addCorniceBand(g, A, B, C, D, FLOOR2 + 2, 1, PAL.quoin);
  addCorniceBand(g, A, B, C, D, PLATE - 2, 2, PAL.timber);

  // Carve hollow 1F and 2F interiors cleanly
  g.clear(A + 5, GRADE + 5, C + 5, B - 5, FLOOR2 - 1, D - 5);
  g.box(A + 5, GRADE + 4, C + 5, B - 5, GRADE + 4, D - 5, PAL.floorTile);
  g.clear(A + 5, FLOOR2 + 4, C + 5, B - 5, PLATE + 24, D - 5);
  g.box(A + 5, FLOOR2, C + 5, B - 5, FLOOR2 + 3, D - 5, PAL.plank);

  // =========================================================================
  // 3. CORNER QUOINS, STEPPED STONE BUTTRESSES & 2F HALF-TIMBER FRAMING
  // =========================================================================
  addQuoinColumn(g, A, C, GRADE + 5, FLOOR2, -1, -1, PAL.quoin);
  addQuoinColumn(g, B, C, GRADE + 5, FLOOR2, 1, -1, PAL.quoin);
  addQuoinColumn(g, A, D, GRADE + 5, FLOOR2, -1, 1, PAL.quoin);
  addQuoinColumn(g, B, D, GRADE + 5, FLOOR2, 1, 1, PAL.quoin);

  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const bx of [A + 5, MID_X - 30, MID_X + 30, B - 5]) {
    steppedPier(frontStamp, { center: bx, base: GRADE, spring: PLATE - 8, half: 3, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rearStamp, { center: bx, base: GRADE, spring: PLATE - 8, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }
  steppedPier(rearStamp, { center: MID_X, base: GRADE, spring: PLATE - 4, half: 4, stone: PAL.plinth, trim: PAL.quoin });

  for (const bz of [C + 8, C + 40, D - 40, D - 8]) {
    steppedPier(leftStamp, { center: bz, base: GRADE, spring: PLATE - 8, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }
  for (const bz of [C + 8, D - 8]) {
    steppedPier(rightStamp, { center: bz, base: GRADE, spring: PLATE - 8, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }

  // 2F exterior projecting timber frame posts, cross-rails & diagonal braces
  for (const tx of [A + 2, A + 34, MID_X - 28, MID_X + 28, B - 34, B - 2]) {
    g.box(tx - 1, FLOOR2 + 1, D, tx + 1, PLATE, D + 1, PAL.timber);
    g.box(tx - 1, FLOOR2 + 1, C - 1, tx + 1, PLATE, C, PAL.timber);
  }
  g.box(A, FLOOR2 + 22, D, B, FLOOR2 + 24, D + 1, PAL.timber);
  g.box(A, FLOOR2 + 22, C - 1, B, FLOOR2 + 24, C, PAL.timber);

  for (const tz of [C + 2, C + 36, C + 56, D - 36, D - 2]) {
    g.box(A - 1, FLOOR2 + 1, tz - 1, A, PLATE, tz + 1, PAL.timber);
    g.box(B, FLOOR2 + 1, tz - 1, B + 1, PLATE, tz + 1, PAL.timber);
  }
  g.box(A - 1, FLOOR2 + 22, C, A, FLOOR2 + 24, D, PAL.timber);
  g.box(B, FLOOR2 + 22, C, B + 1, FLOOR2 + 24, D, PAL.timber);

  for (let i = 0; i < 18; i++) {
    const t = Math.floor(i * 1.1);
    g.box(A - 1, FLOOR2 + 4 + i, C + 8 + t, A, FLOOR2 + 5 + i, C + 9 + t, PAL.timberDark);
    g.box(A - 1, FLOOR2 + 4 + i, D - 8 - t, A, FLOOR2 + 5 + i, D - 9 - t, PAL.timberDark);
    g.box(A + 8 + t, FLOOR2 + 4 + i, C - 1, A + 9 + t, FLOOR2 + 5 + i, C, PAL.timberDark);
    g.box(B - 8 - t, FLOOR2 + 4 + i, C - 1, B - 9 - t, FLOOR2 + 5 + i, C, PAL.timberDark);
  }

  // =========================================================================
  // 4. ATTACHED OCTAGONAL STONE GRAIN SILO TOWER (East +X Wing)
  // =========================================================================
  const SILO_CX = 176;
  const SILO_CZ = 90;
  const SILO_R = 24;
  const SILO_IN = 18;
  const SILO_TOP = 132;

  fillOctagonDisk(g, SILO_CX, SILO_CZ, 0, GRADE - 1, SILO_R + 3, PAL.stoneDeep);
  fillOctagonDisk(g, SILO_CX, SILO_CZ, GRADE, GRADE + 4, SILO_R + 2, PAL.plinth);
  fillOctagonDisk(g, SILO_CX, SILO_CZ, GRADE + 5, GRADE + 10, SILO_R + 1, PAL.dado);
  fillOctagonRing(g, SILO_CX, SILO_CZ, GRADE + 10, GRADE + 11, SILO_R + 2, SILO_R - 1, PAL.quoin);

  fillOctagonRing(g, SILO_CX, SILO_CZ, GRADE + 11, SILO_TOP, SILO_R, SILO_IN, PAL.siloStone);
  fillOctagonDisk(g, SILO_CX, SILO_CZ, GRADE + 5, SILO_TOP - 2, SILO_IN, 0);
  fillOctagonDisk(g, SILO_CX, SILO_CZ, GRADE + 4, GRADE + 4, SILO_IN, PAL.floorTile);
  fillOctagonRing(g, SILO_CX, SILO_CZ, FLOOR2, FLOOR2 + 2, SILO_IN, SILO_IN - 6, PAL.plank);

  // 3 Projecting wrought-iron tension hoops & stone masonry relief bands
  for (const hy of [44, 78, 112]) {
    fillOctagonRing(g, SILO_CX, SILO_CZ, hy, hy + 2, SILO_R + 1, SILO_R - 1, PAL.iron, MAT_METAL);
  }
  for (const cy of [30, 62, 96]) {
    fillOctagonRing(g, SILO_CX, SILO_CZ, cy, cy + 1, SILO_R + 1, SILO_R, PAL.siloTrim);
  }
  fillOctagonRing(g, SILO_CX, SILO_CZ, SILO_TOP - 4, SILO_TOP - 2, SILO_R + 2, SILO_R - 2, PAL.quoin);
  fillOctagonRing(g, SILO_CX, SILO_CZ, SILO_TOP - 1, SILO_TOP + 1, SILO_R + 3, SILO_R - 2, PAL.timber);

  // Stepped conical blue-grey slate tile roof on silo
  for (let step = 0; step <= 32; step++) {
    const r = Math.max(1, Math.round((SILO_R + 4) * (1 - step / 34)));
    const tileCol = step % 4 === 0 ? PAL.slateDark : (step % 4 === 2 ? PAL.slateLight : PAL.slate);
    fillOctagonDisk(g, SILO_CX, SILO_CZ, SILO_TOP + 2 + step, SILO_TOP + 2 + step, r, tileCol);
  }
  g.box(SILO_CX - 1, SILO_TOP + 35, SILO_CZ - 1, SILO_CX + 1, SILO_TOP + 42, SILO_CZ + 1, PAL.bronze, MAT_METAL);
  g.box(SILO_CX - 2, SILO_TOP + 38, SILO_CZ - 2, SILO_CX + 2, SILO_TOP + 39, SILO_CZ + 2, PAL.bronze, MAT_METAL);

  // Silo exterior recessed glazed lookout windows (+X, +Z, -Z) & lower vent slits
  addLouverShutterBayX(g, SILO_CZ - 5, SILO_CZ + 5, 86, 102, SILO_CX + SILO_R, 1, glassPanes);
  addLouverShutterBayZ(g, SILO_CX - 5, SILO_CX + 5, 86, 102, SILO_CZ + SILO_R, 1, glassPanes);
  addLouverShutterBayZ(g, SILO_CX - 5, SILO_CX + 5, 86, 102, SILO_CZ - SILO_R, -1, glassPanes);

  for (const vy of [34, 52]) {
    g.clear(SILO_CX + SILO_R - 4, vy, SILO_CZ - 2, SILO_CX + SILO_R + 1, vy + 7, SILO_CZ + 2);
    g.box(SILO_CX + SILO_R - 1, vy, SILO_CZ, SILO_CX + SILO_R - 1, vy + 7, SILO_CZ, PAL.iron, MAT_METAL);
  }

  // Interior arched doorways connecting main granary East wall into Silo (1F & 2F)
  g.clear(B - 6, GRADE + 5, SILO_CZ - 9, SILO_CX - SILO_IN + 2, GRADE + 38, SILO_CZ + 9);
  g.box(B - 4, GRADE + 39, SILO_CZ - 11, B + 2, GRADE + 41, SILO_CZ + 11, PAL.timber);
  g.clear(B - 6, FLOOR2 + 4, SILO_CZ - 7, SILO_CX - SILO_IN + 2, FLOOR2 + 34, SILO_CZ + 7);
  g.box(B - 4, FLOOR2 + 35, SILO_CZ - 9, B + 2, FLOOR2 + 37, SILO_CZ + 9, PAL.timber);

  // Tiered golden grain mound & oak grain chute inside Silo 1F
  fillOctagonDisk(g, SILO_CX + 4, SILO_CZ, GRADE + 5, GRADE + 16, 10, PAL.grain);
  fillOctagonDisk(g, SILO_CX + 5, SILO_CZ, GRADE + 17, GRADE + 23, 6, PAL.grain);
  g.box(SILO_CX - 12, GRADE + 5, SILO_CZ - 10, SILO_CX - 4, GRADE + 15, SILO_CZ - 6, PAL.plankDark);

  // =========================================================================
  // 5. MAIN PITCHED SLATE GABLE ROOF & CENTRAL VENTILATED RIDGE MONITOR
  // =========================================================================
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: RISE,
    hip: false,
    cover: PAL.slate,
    wall: PAL.wall,
    over: 6,
  });

  // Exposed rafter tails along front & rear eaves + gable verge trim
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    g.box(rx - 1, PLATE - 3, D + 1, rx + 1, PLATE - 1, D + 5, PAL.timberDark);
    g.box(rx - 1, PLATE - 3, C - 5, rx + 1, PLATE - 1, C - 1, PAL.timberDark);
  }
  g.box(A - 1, PLATE + 14, C + 18, A, PLATE + 16, D - 18, PAL.timber);
  g.box(B, PLATE + 14, C + 18, B + 1, PLATE + 16, D - 18, PAL.timber);

  // Central Rooftop Ventilated Clerestory Ridge Monitor Pavilion
  const MON_X0 = MID_X - 24;
  const MON_X1 = MID_X + 24;
  const MON_Z0 = 78;
  const MON_Z1 = 102;
  const MON_Y0 = RIDGE_Y - 4;
  const MON_Y1 = RIDGE_Y + 14;
  g.box(MON_X0, MON_Y0, MON_Z0, MON_X1, MON_Y1, MON_Z1, PAL.timber);
  g.clear(MON_X0 + 3, MON_Y0 + 3, MON_Z0 + 3, MON_X1 - 3, MON_Y1 - 2, MON_Z1 - 3);
  for (const mx of [MID_X - 15, MID_X, MID_X + 15]) {
    g.clear(mx - 4, MON_Y0 + 5, MON_Z1 - 3, mx + 4, MON_Y1 - 3, MON_Z1 + 1);
    g.clear(mx - 4, MON_Y0 + 5, MON_Z0 - 1, mx + 4, MON_Y1 - 3, MON_Z0 + 3);
    g.box(mx - 4, MON_Y0 + 9, MON_Z1, mx + 4, MON_Y0 + 9, MON_Z1, PAL.timberDark);
    g.box(mx - 4, MON_Y0 + 9, MON_Z0, mx + 4, MON_Y0 + 9, MON_Z0, PAL.timberDark);
  }
  const [mpx1, mpy1, mpz1] = vxToWorld(MID_X, (MON_Y0 + 5 + MON_Y1 - 3) * 0.5, MON_Z1 - 1);
  glassPanes.push({ position: [mpx1, mpy1, mpz1], size: [2.2, 0.45], rotation: [0, 0, 0], tint: 0xaad4e6 });
  const [mpx2, mpy2, mpz2] = vxToWorld(MID_X, (MON_Y0 + 5 + MON_Y1 - 3) * 0.5, MON_Z0 + 1);
  glassPanes.push({ position: [mpx2, mpy2, mpz2], size: [2.2, 0.45], rotation: [0, 0, 0], tint: 0xaad4e6 });

  lockRoof(g, {
    x0: MON_X0,
    x1: MON_X1,
    z0: MON_Z0,
    z1: MON_Z1,
    plate: MON_Y1,
    rise: 10,
    hip: true,
    cover: PAL.slateDark,
    wall: PAL.timber,
    over: 4,
  });
  for (const fx of [MON_X0 + 4, MON_X1 - 4]) {
    g.box(fx, MON_Y1 + 10, 90, fx, MON_Y1 + 17, 90, PAL.bronze, MAT_METAL);
  }

  // =========================================================================
  // 6. FRONT (+Z) WAGON UNLOADING CANOPY, ARCHED GATE & 2F HOIST LOFT
  // =========================================================================
  g.clear(MID_X - 24, GRADE + 5, D - 6, MID_X + 24, GRADE + 44, D + 4);
  archRing(frontStamp, {
    center: MID_X,
    spring: GRADE + 26,
    radius: 22,
    thickness: 4,
    depth: 3,
    stone: PAL.quoin,
    joint: PAL.dado,
    key: PAL.bronze,
  });
  g.box(MID_X - 26, GRADE + 5, D - 2, MID_X - 24, GRADE + 42, D + 2, PAL.timberDark);
  g.box(MID_X + 24, GRADE + 5, D - 2, MID_X + 26, GRADE + 42, D + 2, PAL.timberDark);
  g.box(MID_X - 23, GRADE + 5, D - 18, MID_X - 21, GRADE + 38, D - 3, PAL.plankDark);
  g.box(MID_X + 21, GRADE + 5, D - 18, MID_X + 23, GRADE + 38, D - 3, PAL.plankDark);
  for (const hy of [GRADE + 12, GRADE + 28]) {
    g.box(MID_X - 24, hy, D - 17, MID_X - 20, hy + 1, D - 4, PAL.iron, MAT_METAL);
    g.box(MID_X + 20, hy, D - 17, MID_X + 24, hy + 1, D - 4, PAL.iron, MAT_METAL);
  }

  // Front Heavy-Timber Wagon Unloading Canopy
  for (const px of [MID_X - 34, MID_X - 18, MID_X + 18, MID_X + 34]) {
    g.box(px - 2, GRADE + 2, D + 22, px + 2, GRADE + 8, D + 26, PAL.quoin);
    g.box(px - 1, GRADE + 9, D + 23, px + 1, FLOOR2 - 8, D + 25, PAL.timber);
    for (let k = 0; k < 7; k++) {
      g.box(px - 1, FLOOR2 - 14 + k, D + 23 - k, px + 1, FLOOR2 - 13 + k, D + 24 - k, PAL.timberDark);
    }
  }
  g.box(MID_X - 36, FLOOR2 - 10, D + 22, MID_X + 36, FLOOR2 - 7, D + 26, PAL.timberDark);
  for (let dz = 0; dz <= 28; dz++) {
    const cy = FLOOR2 + 4 - Math.floor((dz * 11) / 28);
    g.box(MID_X - 38, cy, D + dz, MID_X + 38, cy + 2, D + dz, dz % 4 === 0 ? PAL.slateDark : PAL.slate);
  }
  g.box(MID_X - 38, FLOOR2 - 8, D + 28, MID_X + 38, FLOOR2 - 6, D + 29, PAL.timberDark);

  addLantern(g, MID_X - 28, GRADE + 30, D + 16);
  addLantern(g, MID_X + 28, GRADE + 30, D + 16);

  // Front dustproof canvas valance + flanking territory grain-office banners
  {
    const [cx, cy, cz] = vxToWorld(MID_X - 1, FLOOR2 - 12, D + 21.5);
    clothParts.push({
      position: [cx, cy, cz],
      size: [4.2, 0.55],
      rotation: [0, 0, 0],
      tint: 0xd9c79e,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.2,
    });
    for (const [bx, ph] of [[MID_X - 38, 0.4], [MID_X + 38, 1.3]]) {
      g.box(bx - 5, FLOOR2 + 30, D + 1, bx + 5, FLOOR2 + 31, D + 5, PAL.iron, MAT_METAL);
      const [fx, fy, fz] = vxToWorld(bx, FLOOR2 + 17, D - 2.8);
      clothParts.push({
        position: [fx, fy, fz],
        size: [0.68, 1.65],
        rotation: [0, 0, 0],
        tint: 0x355e73,
        pin: 'top',
        amplitude: 0.08,
        phase: ph,
      });
    }
  }

  // 2F Front Projecting Grain Hoist Gable & Cantilevered Pulley Beam
  const HX0 = MID_X - 16;
  const HX1 = MID_X + 16;
  g.box(HX0, FLOOR2 + 4, D + 1, HX1, PLATE + 8, D + 10, PAL.wall);
  g.clear(HX0 + 3, FLOOR2 + 4, D - 5, HX1 - 3, FLOOR2 + 36, D + 11);
  g.box(HX0, FLOOR2 + 4, D + 1, HX0 + 2, PLATE + 8, D + 10, PAL.timber);
  g.box(HX1 - 2, FLOOR2 + 4, D + 1, HX1, PLATE + 8, D + 10, PAL.timber);
  g.box(HX0 + 3, FLOOR2 + 4, D + 10, HX0 + 5, FLOOR2 + 34, D + 16, PAL.plankDark);
  g.box(HX1 - 5, FLOOR2 + 4, D + 10, HX1 - 3, FLOOR2 + 34, D + 16, PAL.plankDark);
  // Gable hood roof over 2F hoist dormer
  for (let step = 0; step <= 14; step++) {
    const hw = Math.max(1, 20 - Math.round((step * 20) / 14));
    g.box(MID_X - hw, PLATE + 5 + step, D - 2, MID_X + hw, PLATE + 6 + step, D + 20, step % 3 === 0 ? PAL.slateDark : PAL.slate);
  }
  // Cantilevered heavy oak pulley jib beam, wrought-iron pulley, chain & hanging grain sack
  g.box(MID_X - 2, PLATE + 2, D - 4, MID_X + 2, PLATE + 6, D + 28, PAL.timberDark);
  g.box(MID_X - 2, PLATE - 3, D + 22, MID_X + 2, PLATE + 2, D + 26, PAL.iron, MAT_METAL);
  g.box(MID_X, FLOOR2 + 12, D + 24, MID_X, PLATE - 3, D + 24, PAL.iron, MAT_METAL);
  g.box(MID_X - 5, FLOOR2 + 2, D + 20, MID_X + 5, FLOOR2 + 11, D + 28, PAL.sack);
  g.box(MID_X - 5, FLOOR2 + 6, D + 20, MID_X + 5, FLOOR2 + 7, D + 28, PAL.timberDark);

  // =========================================================================
  // 7. WEST (-X) COVERED WAGON UNLOADING CANOPY & SIDE LOADING DOOR
  // =========================================================================
  g.clear(A - 3, GRADE + 6, 78, A + 6, GRADE + 40, 102);
  g.box(A - 2, GRADE + 41, 76, A + 2, GRADE + 43, 104, PAL.timberDark);
  for (const pz of [C + 22, C + 54, D - 22]) {
    g.box(A - 20, GRADE + 6, pz - 1, A - 18, FLOOR2 - 10, pz + 1, PAL.timber);
    for (let k = 0; k < 6; k++) {
      g.box(A - 19 + k, FLOOR2 - 15 + k, pz - 1, A - 18 + k, FLOOR2 - 14 + k, pz + 1, PAL.timberDark);
    }
  }
  g.box(A - 21, FLOOR2 - 11, C + 20, A - 17, FLOOR2 - 8, D - 20, PAL.timberDark);
  for (let dx = 0; dx <= 22; dx++) {
    const cy = FLOOR2 + 2 - Math.floor((dx * 10) / 22);
    g.box(A - dx, cy, C + 18, A - dx, cy + 2, D - 18, dx % 4 === 0 ? PAL.slateDark : PAL.slate);
  }
  g.box(A - 14, GRADE + 7, C + 26, A - 4, GRADE + 14, C + 40, PAL.sack);
  g.box(A - 12, GRADE + 15, C + 28, A - 6, GRADE + 20, C + 38, PAL.sackDark);
  g.box(A - 14, GRADE + 7, D - 40, A - 4, GRADE + 15, D - 26, PAL.plankDark);
  g.box(A - 12, GRADE + 16, D - 38, A - 6, GRADE + 18, D - 28, PAL.grain);
  {
    const [cx, cy, cz] = vxToWorld(A - 15.5, FLOOR2 - 12, 89);
    clothParts.push({
      position: [cx, cy, cz],
      size: [3.8, 0.52],
      rotation: [0, 1.570796, 0],
      tint: 0xd9c79e,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.8,
    });
  }
  {
    g.box(MID_X - 5, FLOOR2 + 30, C - 5, MID_X + 5, FLOOR2 + 31, C - 1, PAL.iron, MAT_METAL);
    const [fx, fy, fz] = vxToWorld(MID_X + 1, FLOOR2 + 17, C - 8.2);
    clothParts.push({
      position: [fx, fy, fz],
      size: [0.68, 1.65],
      rotation: [0, 0, 0],
      tint: 0x355e73,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.9,
    });
  }

  // =========================================================================
  // 8. RECESSED LOUVER-AND-GLASS WINDOWS ON ALL 4 FACADES (glassPanes)
  // =========================================================================
  addLouverShutterBayZ(g, A + 12, A + 26, GRADE + 18, GRADE + 38, D, 1, glassPanes);
  addLouverShutterBayZ(g, B - 26, B - 12, GRADE + 18, GRADE + 38, D, 1, glassPanes);
  addLouverShutterBayZ(g, A + 12, A + 26, FLOOR2 + 12, FLOOR2 + 34, D, 1, glassPanes);
  addLouverShutterBayZ(g, B - 26, B - 12, FLOOR2 + 12, FLOOR2 + 34, D, 1, glassPanes);

  addLouverShutterBayZ(g, A + 12, A + 26, GRADE + 18, GRADE + 38, C, -1, glassPanes);
  addLouverShutterBayZ(g, MID_X - 22, MID_X - 8, GRADE + 18, GRADE + 38, C, -1, glassPanes);
  addLouverShutterBayZ(g, MID_X + 8, MID_X + 22, GRADE + 18, GRADE + 38, C, -1, glassPanes);
  addLouverShutterBayZ(g, B - 26, B - 12, GRADE + 18, GRADE + 38, C, -1, glassPanes);

  addLouverShutterBayZ(g, A + 12, A + 26, FLOOR2 + 12, FLOOR2 + 34, C, -1, glassPanes);
  addLouverShutterBayZ(g, MID_X - 22, MID_X - 8, FLOOR2 + 12, FLOOR2 + 34, C, -1, glassPanes);
  addLouverShutterBayZ(g, MID_X + 8, MID_X + 22, FLOOR2 + 12, FLOOR2 + 34, C, -1, glassPanes);
  addLouverShutterBayZ(g, B - 26, B - 12, FLOOR2 + 12, FLOOR2 + 34, C, -1, glassPanes);

  addLouverShutterBayX(g, C + 16, C + 32, FLOOR2 + 12, FLOOR2 + 34, A, -1, glassPanes);
  addLouverShutterBayX(g, D - 32, D - 16, FLOOR2 + 12, FLOOR2 + 34, A, -1, glassPanes);

  addLouverShutterBayX(g, C + 10, C + 24, FLOOR2 + 12, FLOOR2 + 32, B, 1, glassPanes);
  addLouverShutterBayX(g, D - 24, D - 10, FLOOR2 + 12, FLOOR2 + 32, B, 1, glassPanes);

  // =========================================================================
  // 9. ENTERABLE TWO-STORY INTERIOR: TWIN-BAY ARCADE, SOLID STAIRS & PROPS
  // =========================================================================
  for (const cz of [C + 34, D - 34]) {
    g.box(MID_X - 3, GRADE + 5, cz - 3, MID_X + 3, GRADE + 10, cz + 3, PAL.quoin);
    g.box(MID_X - 2, GRADE + 11, cz - 2, MID_X + 2, FLOOR2 - 1, cz + 2, PAL.timber);
  }
  g.box(MID_X - 2, FLOOR2 - 4, C + 5, MID_X + 2, FLOOR2 - 1, D - 5, PAL.timberDark);

  // Solid passable wooden staircase along rear-west interior wall
  const STAIR_X0 = A + 14;
  const STAIR_Z0 = C + 7;
  const STAIR_Z1 = C + 25;
  g.clear(STAIR_X0 - 4, FLOOR2, STAIR_Z0 - 1, STAIR_X0 + 70, FLOOR2 + 3, STAIR_Z1 + 2);
  for (let t = 0; t < 16; t++) {
    const sx0 = STAIR_X0 + t * 4;
    const sx1 = sx0 + 4;
    const syTop = GRADE + 6 + t * 3;
    g.box(sx0, GRADE + 5, STAIR_Z0, sx1, syTop, STAIR_Z1, PAL.plankDark);
    g.box(sx0, syTop, STAIR_Z0, sx1, syTop, STAIR_Z1, PAL.plank);
  }
  g.box(STAIR_X0 - 4, FLOOR2 + 4, STAIR_Z1 + 2, STAIR_X0 + 68, FLOOR2 + 16, STAIR_Z1 + 3, PAL.timber);
  g.clear(STAIR_X0 - 2, FLOOR2 + 6, STAIR_Z1 + 2, STAIR_X0 + 66, FLOOR2 + 13, STAIR_Z1 + 3);
  for (let px = STAIR_X0; px <= STAIR_X0 + 64; px += 8) {
    g.box(px, FLOOR2 + 4, STAIR_Z1 + 2, px + 1, FLOOR2 + 16, STAIR_Z1 + 3, PAL.timberDark);
  }

  // 1F grain bins, sacks & weighing counter
  g.box(A + 8, GRADE + 5, D - 32, A + 32, GRADE + 20, D - 10, PAL.plankDark);
  g.clear(A + 10, GRADE + 7, D - 30, A + 30, GRADE + 21, D - 12);
  g.box(A + 10, GRADE + 7, D - 30, A + 30, GRADE + 16, D - 12, PAL.grain);

  g.box(B - 34, GRADE + 5, D - 30, B - 10, GRADE + 14, D - 12, PAL.sack);
  g.box(B - 30, GRADE + 15, D - 28, B - 14, GRADE + 21, D - 14, PAL.sackDark);

  g.box(B - 34, GRADE + 5, C + 12, B - 12, GRADE + 17, C + 24, PAL.timber);
  g.box(B - 35, GRADE + 18, C + 11, B - 11, GRADE + 19, C + 25, PAL.plank);
  g.box(B - 24, GRADE + 20, C + 17, B - 22, GRADE + 28, C + 19, PAL.bronze, MAT_METAL);
  g.box(B - 28, GRADE + 26, C + 18, B - 18, GRADE + 27, C + 18, PAL.bronze, MAT_METAL);

  // 2F sorting tables, grain bins & ceiling tie beams
  g.box(MID_X - 18, FLOOR2 + 4, 84, MID_X + 18, FLOOR2 + 16, 98, PAL.plank);
  g.clear(MID_X - 15, FLOOR2 + 4, 86, MID_X + 15, FLOOR2 + 13, 96);
  g.box(A + 10, FLOOR2 + 4, D - 28, A + 32, FLOOR2 + 15, D - 10, PAL.sack);
  g.box(B - 32, FLOOR2 + 4, D - 28, B - 10, FLOOR2 + 15, D - 10, PAL.grain);
  for (const bx of [A + 28, MID_X, B - 28]) {
    g.box(bx - 2, PLATE - 2, C + 5, bx + 2, PLATE + 1, D - 5, PAL.timberDark);
  }

  return { g, glassPanes, clothParts };
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'granary_t2_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0.25, z: 4.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0.25, z: 3.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0.25, z: 4.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'granary_grain_intake',
      kind: 'station',
      domain: 'storage',
      socket: 'granary_t2_station',
      at: Object.freeze([-1.125, 0.25, 3.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9,8.5],"options":["plan_primary","plan_alt"]},{"id":"granary_loft_stair","kind":"stair","at":[-1.5,0,0],"yaw":0,"sizeM":[1.8,6.5,4],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[-1.125,0.25,-0.25],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]},{"id":"granary_loft_stair_alt","kind":"stair","at":[1.5,0,0],"yaw":0,"sizeM":[1.8,6.5,4],"options":["stair_oak_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"granary_main_hall_1f","floorId":0,"kind":"hall","x":-1.125,"z":-0.25,"hx":4,"hz":3.5,"floorY":0.25,"ceiling":3},{"roomId":"silo_vault_1f","floorId":0,"kind":"hall","x":4.1875,"z":-0.5,"hx":1.3125,"hz":1.5,"floorY":0.25,"ceiling":3},{"roomId":"sorting_hoist_loft_2f","floorId":1,"kind":"gallery","x":-1.125,"z":-0.25,"hx":4,"hz":3.5,"floorY":3.5,"ceiling":2.75}],"connectors":[{"id":"silo_arch_passage","kind":"door","from":"granary_main_hall_1f","to":"silo_vault_1f","points":[[2,0.25,-0.5],[4,0.25,-0.5]]},{"id":"granary_loft_stair","kind":"stair","from":"granary_main_hall_1f","to":"sorting_hoist_loft_2f"}],"targets":[{"id":"hall_1f_focus","kind":"room","at":[-1.125,0.25,-0.25]},{"id":"silo_1f_focus","kind":"room","at":[4.1875,0.25,-0.5]},{"id":"loft_2f_focus","kind":"room","at":[-1.125,3.5,-0.25]}],"parts":[{"id":"finish_trim","roomId":"granary_main_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"granary_main_hall_1f","floorId":0,"kind":"hall","x":1.125,"z":-0.25,"hx":4,"hz":3.5,"floorY":0.25,"ceiling":3},{"roomId":"silo_vault_1f","floorId":0,"kind":"hall","x":-4.1875,"z":-0.5,"hx":1.3125,"hz":1.5,"floorY":0.25,"ceiling":3},{"roomId":"sorting_hoist_loft_2f","floorId":1,"kind":"gallery","x":1.125,"z":-0.25,"hx":4,"hz":3.5,"floorY":3.5,"ceiling":2.75}],"connectors":[{"id":"silo_arch_passage_alt","kind":"door","from":"granary_main_hall_1f","to":"silo_vault_1f","points":[[-2,0.25,-0.5],[-4,0.25,-0.5]]},{"id":"granary_loft_stair_alt","kind":"stair","from":"granary_main_hall_1f","to":"sorting_hoist_loft_2f"}],"targets":[{"id":"hall_1f_focus","kind":"room","at":[1.125,0.25,-0.25]},{"id":"silo_1f_focus","kind":"room","at":[-4.1875,0.25,-0.5]},{"id":"loft_2f_focus","kind":"room","at":[1.125,3.5,-0.25]}],"parts":[{"id":"finish_trim","roomId":"granary_main_hall_1f"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[0,0.25,-1.5],[0,3.5,1.5]]},{"id":"trim_stone","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":0.75,"points":[[0,0.25,-1.5],[0,3.5,1.5]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildGranaryVoxels();
  ctx.inspectGrid?.(g, 'root');
  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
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
  }
  return handle;
}
export const buildVisual = build;
