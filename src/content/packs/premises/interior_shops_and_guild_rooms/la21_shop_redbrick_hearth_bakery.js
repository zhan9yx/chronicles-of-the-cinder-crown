/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la21_shop_redbrick_hearth_bakery.js
 * LA21 Seat 10 Standalone Architectural Module:
 * `c8_shop_redbrick_hearth_bakery` - 红砖暖炉面包烘焙坊 (Redbrick Hearth Bakery).
 *
 * Two-story warm redbrick & cream-limestone street bakery featuring:
 *  1. Solid brownstone & cobblestone foundation (`GRADE = 14`, `minY = -0.875m`), stepped
 *     buttresses (`steppedPier`), pale limestone quoins, and quarry-tile bakery floor.
 *  2. Front (+Z) arched oak shop doorway flanked by projecting warm-lit bread showcase
 *     windows (`glassPanes`), red-and-cream striped canvas shop awning (`clothParts`),
 *     cantilevered wrought-iron wheat-loaf signpost, and 2F flour-hoist gable dormer.
 *  3. West (-X) projecting domed redbrick hearth baking oven with glowing embers,
 *     an uninterrupted hollow vertical through-flue chimney rising straight to the open
 *     brick crown, and an attached covered firewood shed.
 *  4. East (+X) raised stone flour-sack receiving dock, rain hood, stacked burlap sacks,
 *     and 2F hoist crane beam; Rear (-Z) arched service porch with terracotta awning,
 *     flour barrels, and wall-mounted lanterns (`emissive_lamp`).
 *  5. Connected 1F bakery sales floor & hearth workshop with solid oak staircase rising
 *     to the 2F flour-storage & bread-cooling loft.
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

export const entryId = 'c8_shop_redbrick_hearth_bakery';

const VS = 1 / 16;
const DIM_X = 216;
const DIM_Y = 208;
const DIM_Z = 188;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 34;
const B = 166;
const C = 32;
const D = 128;
const MID_X = 100;
const FLOOR1 = GRADE + 4;
const FLOOR2 = GRADE + 52;
const PLATE = GRADE + 98;
const RISE = 38;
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
  name: '红砖暖炉面包烘焙坊',
  nameEn: 'Redbrick Hearth Bakery',
  lore: '暖红砖与白石镶边的两层街角烘焙坊，临街挑出红白条纹遮阳篷与暖光面包橱窗，檐下悬挑麦穗面包锻铁牌，西翼外凸耐火红砖拱顶烤炉配高耸贯通烟囱与柴火垛棚，内设实心木梯通往二层储面冷却阁楼。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  premisesCategory: 'street_general_shop',
  weeklyRentGp: 56,
  landlordNpcId: 'npc_master_baker_bren',
  polityId: 'kingdom_morningstar',
  stories: 2,
  doorClearWidthM: 1.5,
  tags: Object.freeze(['premises', 'shop', 'bakery', 'hearth_oven', 'leasable']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([3.0, 2.875]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 1.5, height: 2.25 }),
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR1,
    floor2: FLOOR2,
    plate: PLATE,
    rise: RISE,
    doorHalf: 12,
    doorH: 36,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'bakery_sales_and_hearth_1f',
      name: '一层前铺柜台与红砖拱炉烘焙间',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -4.3125, maxX: 3.3125, minY: 0.25, maxY: 3.125, minZ: -3.5625, maxZ: 1.8125 }),
      features: Object.freeze(['西墙拱顶红砖烤炉与贯通烟道', '暖光临街面包展示橱窗与售卖木柜', '揉面工作台与醒面木柜', '实心橡木楼梯']),
    }),
    Object.freeze({
      id: 'flour_storage_cooling_loft_2f',
      name: '二层储面与面包冷却阁楼',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -4.3125, maxX: 3.3125, minY: 3.25, maxY: 6.0, minZ: -3.5625, maxZ: 1.8125 }),
      features: Object.freeze(['麻布面粉垛与谷物桶', '多层橡木面包冷却架', '东翼吊面滑轮装卸口与临街储面天窗']),
    }),
  ]),
});

const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x4b3b36),
  plinth: paint('ashlar', 0x614c45),
  cobble: paint('tile', 0x736962),
  limestone: paint('ashlar', 0xe5dac6),
  limestoneDark: paint('ashlar', 0xc7b9a1),
  redbrick: paint('ashlar', 0xb35a48),
  redbrickDark: paint('ashlar', 0x8e4234),
  ovenBrick: paint('ashlar', 0x9c4939),
  oak: paint('timber', 0x5c3c24),
  oakDark: paint('timber', 0x3e2616),
  plank: paint('timber', 0xbe9260),
  plankDark: paint('timber', 0x8f663d),
  quarryTile: paint('tile', 0xb8845c),
  clayRoof: paint('tile', 0x854936),
  clayRoofDark: paint('tile', 0x663627),
  shutter: paint('timber', 0x7a342a),
  iron: paint('metal', 0x2f343d),
  bronze: paint('metal', 0xdca144),
  awningRed: paint('silk', 0xb54434),
  awningCream: paint('silk', 0xf5ebd4),
  flourSack: paint('silk', 0xe7dcc3),
  breadCrust: paint('thatch', 0xdc9b43),
  foliage: paint('thatch', 0x528440),
  emberGlow: 0xff7b29,
  lanternGlow: 0xffc864,
});

function vxToWorld(vx, vy, vz) {
  return [
    Number(((vx - DIM_X * 0.5) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - DIM_Z * 0.5) * VS).toFixed(4)),
  ];
}

function addCorniceBand(g, x0, x1, z0, z1, y, h, proj, col) {
  g.box(x0 - proj, y, z0 - proj, x1 + proj, y + h - 1, z0, col);
  g.box(x0 - proj, y, z1, x1 + proj, y + h - 1, z1 + proj, col);
  g.box(x0 - proj, y, z0, x0, y + h - 1, z1, col);
  g.box(x1, y, z0, x1 + proj, y + h - 1, z1, col);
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
}

function addBakeryWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes, withFlowerBox = false) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.oak);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.oak);
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, PAL.oak);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.limestone);
  g.box(x0 - 2, y1 + 1, sillZ0, x1 + 2, y1 + 3, sillZ1, PAL.limestone);
  const shZ0 = outDir > 0 ? wallZ : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ;
  g.box(x0 - 4, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.shutter);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 4, y1 - 1, shZ1, PAL.shutter);
  const mullZ = wallZ - outDir;
  const midU = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(midU, y0 + 1, mullZ, midU, y1 - 1, mullZ, PAL.oakDark);
  g.box(x0 + 2, midY, mullZ, x1 - 2, midY, mullZ, PAL.oakDark);
  if (withFlowerBox) {
    const fbZ0 = outDir > 0 ? wallZ + 1 : wallZ - 5;
    const fbZ1 = outDir > 0 ? wallZ + 5 : wallZ - 1;
    g.box(x0, y0 - 4, fbZ0, x1, y0 - 1, fbZ1, PAL.clayRoof);
    g.box(x0 + 1, y0, fbZ0 + 1, x1 - 1, y0 + 2, fbZ1 - 1, PAL.foliage);
  }
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0xffd27d,
  });
}

function addBakeryWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.oak);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.oak);
  g.box(xIn, y1 - 1, z0, wallX + outDir, y1, z1, PAL.oak);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.limestone);
  g.box(sillX0, y1 + 1, z0 - 2, sillX1, y1 + 3, z1 + 2, PAL.limestone);
  const shX0 = outDir > 0 ? wallX : wallX - 2;
  const shX1 = outDir > 0 ? wallX + 2 : wallX;
  g.box(shX0, y0 + 1, z0 - 4, shX1, y1 - 1, z0 - 1, PAL.shutter);
  g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 4, PAL.shutter);
  const mullX = wallX - outDir;
  const midU = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, midU, mullX, y1 - 1, midU, PAL.oakDark);
  g.box(mullX, midY, z0 + 2, mullX, midY, z1 - 2, PAL.oakDark);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0xffd27d,
  });
}

function buildRedbrickHearthBakeryVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. SOLID STONE FOUNDATION SKIRT, STREET APRON & ENTRY STEPS
  // =========================================================================
  g.box(A - 22, 0, C - 12, B + 20, GRADE - 1, D + 26, PAL.stoneDeep);
  g.box(A - 20, GRADE, C - 10, B + 18, GRADE + 2, D + 24, PAL.cobble);
  g.box(A - 2, GRADE + 3, C - 2, B + 2, FLOOR1 - 1, D + 4, PAL.plinth);
  g.box(A + 4, FLOOR1 - 1, C + 4, B - 4, FLOOR1 - 1, D - 4, PAL.quarryTile);
  // Front entry threshold steps
  g.box(MID_X - 16, GRADE + 3, D + 4, MID_X + 16, GRADE + 4, D + 10, PAL.limestoneDark);
  g.box(MID_X - 14, GRADE + 2, D + 10, MID_X + 14, GRADE + 3, D + 15, PAL.limestone);

  // =========================================================================
  // 2. TWO-STORY WARM REDBRICK & LIMESTONE-TRIMMED SHELL + SOLID OAK STAIRS
  // =========================================================================
  g.box(A, FLOOR1, C, B, FLOOR1 + 14, D, PAL.plinth);
  g.box(A, FLOOR1 + 15, C, B, PLATE, D, PAL.redbrick);
  addCorniceBand(g, A, B, C, D, FLOOR1 + 14, 2, 2, PAL.limestone);
  addCorniceBand(g, A, B, C, D, FLOOR2 - 1, 3, 2, PAL.limestone);
  addCorniceBand(g, A, B, C, D, PLATE - 3, 3, 3, PAL.limestone);

  // Carve hollow 1F bakery sales & workshop + 2F flour-storage & cooling loft
  g.clear(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 3, D - 5);
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, PAL.plank);
  g.clear(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 2, D - 5);

  // Solid oak staircase in rear-east corner ascending from 1F to 2F
  g.clear(B - 24, FLOOR2 - 2, C + 8, B - 6, FLOOR2 + 1, C + 54);
  const STEPS = 16;
  for (let s = 0; s < STEPS; s += 1) {
    const sy = FLOOR1 + s * 3;
    const sz1 = C + 52 - s * 3;
    const sz0 = Math.max(C + 6, sz1 - 3);
    g.box(B - 22, FLOOR1, sz0, B - 6, sy + 2, sz1, PAL.oak);
    g.box(B - 23, sy + 2, sz0, B - 6, sy + 2, sz1, PAL.plank);
  }
  // 2F stairwell oak guardrail
  g.box(B - 25, FLOOR2 + 1, C + 8, B - 24, FLOOR2 + 14, C + 54, PAL.oakDark);

  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // Corner pale-limestone quoins & stepped brick/limestone buttresses on all 4 facades
  addQuoinColumn(g, A, C, FLOOR1, PLATE - 4, -1, -1, PAL.limestone);
  addQuoinColumn(g, B, C, FLOOR1, PLATE - 4, 1, -1, PAL.limestone);
  addQuoinColumn(g, A, D, FLOOR1, PLATE - 4, -1, 1, PAL.limestone);
  addQuoinColumn(g, B, D, FLOOR1, PLATE - 4, 1, 1, PAL.limestone);

  for (const bx of [A + 8, MID_X - 20, MID_X + 20, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.redbrickDark, trim: PAL.limestone });
    steppedPier(rearStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.redbrickDark, trim: PAL.limestone });
  }
  for (const bz of [C + 10, D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.redbrickDark, trim: PAL.limestone });
    steppedPier(rightStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.redbrickDark, trim: PAL.limestone });
  }

  // =========================================================================
  // 3. FRONT (+Z) ARCHED SHOP ENTRANCE, WARM-LIT SHOWCASE BAYS, AWNING & SIGN
  // =========================================================================
  g.clear(MID_X - 11, FLOOR1, D - 6, MID_X + 11, FLOOR1 + 36, D + 2);
  archRing(frontStamp, { center: MID_X, spring: FLOOR1 + 25, radius: 11, thickness: 3, depth: 3, stone: PAL.limestone, joint: PAL.redbrickDark, key: PAL.bronze });
  // Recessed oak half-glazed door frame & hanging entry lantern
  g.box(MID_X - 11, FLOOR1, D - 4, MID_X - 9, FLOOR1 + 34, D - 2, PAL.oakDark);
  g.box(MID_X + 9, FLOOR1, D - 4, MID_X + 11, FLOOR1 + 34, D - 2, PAL.oakDark);
  addLantern(g, MID_X, FLOOR1 + 30, D + 5);

  // Two large projecting warm-lit bakery showcase bay windows (x = A+12..MID_X-24 and MID_X+24..B-12)
  for (const [wx0, wx1] of [[A + 12, MID_X - 24], [MID_X + 24, B - 12]]) {
    g.clear(wx0 + 1, FLOOR1 + 11, D - 5, wx1 - 1, FLOOR1 + 36, D + 2);
    // Projecting bay sill, lower paneling, & limestone hood
    g.box(wx0 - 2, FLOOR1 + 2, D, wx1 + 2, FLOOR1 + 10, D + 5, PAL.oak);
    g.box(wx0 - 3, FLOOR1 + 10, D, wx1 + 3, FLOOR1 + 11, D + 6, PAL.limestone);
    g.box(wx0 - 2, FLOOR1 + 36, D, wx1 + 2, FLOOR1 + 38, D + 5, PAL.limestone);
    g.box(wx0 - 1, FLOOR1 + 11, D + 1, wx0 + 1, FLOOR1 + 36, D + 4, PAL.oakDark);
    g.box(wx1 - 1, FLOOR1 + 11, D + 1, wx1 + 1, FLOOR1 + 36, D + 4, PAL.oakDark);
    // Mullions & warm pastry display shelf with golden loaves & showcase glow
    const wMid = Math.floor((wx0 + wx1) * 0.5);
    g.box(wMid, FLOOR1 + 11, D + 3, wMid, FLOOR1 + 35, D + 4, PAL.oakDark);
    g.box(wx0 + 2, FLOOR1 + 12, D - 6, wx1 - 2, FLOOR1 + 14, D + 1, PAL.plank);
    for (let lx = wx0 + 4; lx <= wx1 - 6; lx += 7) {
      g.box(lx, FLOOR1 + 15, D - 4, lx + 4, FLOOR1 + 18, D, PAL.breadCrust);
    }
    g.box(wx0 + 3, FLOOR1 + 34, D - 2, wx1 - 3, FLOOR1 + 35, D - 1, PAL.lanternGlow, MAT_LAMP);
    const [px, py, pz] = vxToWorld((wx0 + wx1) * 0.5, FLOOR1 + 23.5, D + 3.5);
    glassPanes.push({
      position: [px, py, pz],
      size: [Number(((wx1 - wx0 - 2) * VS).toFixed(4)), Number((24 * VS).toFixed(4))],
      rotation: [0, 0, 0],
      tint: 0xffd27d,
    });
  }

  // Projecting Red-and-Cream Striped Bakery Shop Awning (z = D..D+20) + clothParts valances
  for (let dz = 0; dz <= 20; dz += 1) {
    const ay = FLOOR2 - 1 - Math.floor((dz * 9) / 20);
    for (let sx = A + 8; sx <= B - 8; sx += 8) {
      const stripeCol = Math.floor((sx - A) / 8) % 2 === 0 ? PAL.awningRed : PAL.awningCream;
      g.box(sx, ay, D + dz, Math.min(sx + 7, B - 8), ay + 1, D + dz, stripeCol);
    }
  }
  for (const bx of [A + 10, MID_X - 22, MID_X + 22, B - 10]) {
    for (let k = 0; k < 10; k += 1) {
      g.box(bx - 1, FLOOR2 - 14 + k, D + 1 + k, bx + 1, FLOOR2 - 13 + k, D + 2 + k, PAL.iron, MAT_METAL);
    }
  }
  for (const [cx, tint, ph] of [
    [A + 28, 0xb54434, 0.2],
    [MID_X, 0xf5ebd4, 0.8],
    [B - 28, 0xb54434, 1.4],
  ]) {
    const [wx, wy, wz] = vxToWorld(cx, FLOOR2 - 13.5, D + 20.5);
    clothParts.push({
      position: [wx, wy, wz],
      size: [0.70, 0.50],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.05,
      phase: ph,
    });
  }

  // Cantilevered Wrought-Iron Wheat-Sheaf & Bread-Loaf Signpost on Front-West 2F Corner
  g.box(A + 4, FLOOR2 + 26, D + 1, A + 6, FLOOR2 + 28, D + 20, PAL.iron, MAT_METAL);
  g.box(A + 4, FLOOR2 + 12, D + 8, A + 6, FLOOR2 + 24, D + 19, PAL.bronze, MAT_METAL);
  g.box(A + 4, FLOOR2 + 14, D + 10, A + 6, FLOOR2 + 22, D + 17, PAL.breadCrust);
  g.box(A + 5, FLOOR2 + 16, D + 12, A + 5, FLOOR2 + 20, D + 15, PAL.oakDark);
  // Front-East vertical bakery heraldic banner (clothParts)
  g.box(B - 8, PLATE - 10, D + 1, B - 2, PLATE - 9, D + 6, PAL.iron, MAT_METAL);
  {
    const [wx, wy, wz] = vxToWorld(B - 5, PLATE - 24, D + 6.2);
    clothParts.push({
      position: [wx, wy, wz],
      size: [0.64, 1.5],
      rotation: [0, 0, 0],
      tint: 0xb54434,
      pin: 'top',
      amplitude: 0.08,
      phase: 2.1,
    });
  }

  // =========================================================================
  // 4. WEST (-X) PROJECTING DOMED REDBRICK HEARTH OVEN, TRUE HOLLOW FLUE & WOODSHED
  // =========================================================================
  // Heavy limestone oven plinth + stepped vaulted redbrick dome (x = A-20..A+10, z = 58..102)
  g.box(A - 20, GRADE + 3, 58, A + 10, FLOOR1 + 10, 102, PAL.plinth);
  g.box(A - 21, FLOOR1 + 10, 57, A + 10, FLOOR1 + 12, 103, PAL.limestone);
  // Domed brick vault rising in stepped courses (y = FLOOR1+13 .. FLOOR2+4)
  for (let dy = 0; dy <= 34; dy += 1) {
    const t = dy / 34;
    const inset = Math.floor(t * t * 11);
    g.box(A - 19 + inset, FLOOR1 + 13 + dy, 59 + inset, A + 8, FLOOR1 + 13 + dy, 101 - inset, dy % 4 === 0 ? PAL.redbrickDark : PAL.ovenBrick);
  }
  // Tall tapering redbrick chimney stack rising from oven dome to y = 178
  g.box(A - 14, FLOOR2 - 4, 68, A + 2, 172, 88, PAL.ovenBrick);
  for (const cy of [FLOOR2 + 12, PLATE - 6, RIDGE_Y - 4, 166]) {
    g.box(A - 15, cy, 67, A + 3, cy + 2, 89, PAL.limestone);
  }
  // Corbelled brick chimney crown & wrought-iron spark cap (y = 172..179)
  g.box(A - 16, 172, 66, A + 4, 175, 90, PAL.redbrickDark);
  g.box(A - 15, 176, 67, A + 3, 178, 89, PAL.iron, MAT_METAL);

  // Carve arched oven fire-mouth into 1F bakery & TRUE UNINTERRUPTED HOLLOW FLUE straight to sky!
  g.clear(A - 10, FLOOR1 + 13, 72, A + 11, FLOOR1 + 29, 84);
  g.clear(A - 10, FLOOR1 + 18, 74, A - 2, 182, 82);
  g.box(A - 10, FLOOR1 + 11, 73, A + 4, FLOOR1 + 13, 83, PAL.emberGlow, MAT_LAMP);
  // Baker's long wooden bread peel leaning beside hearth inside 1F
  g.box(A + 10, FLOOR1, 90, A + 11, FLOOR1 + 26, 91, PAL.plank);
  g.box(A + 9, FLOOR1 + 26, 88, A + 12, FLOOR1 + 32, 93, PAL.plankDark);

  // North-West attached firewood & kindling shed (x = A-16..A, z = C+4..55)
  g.box(A - 16, GRADE + 3, C + 4, A - 14, FLOOR1 + 26, C + 6, PAL.oakDark);
  g.box(A - 16, GRADE + 3, 53, A - 14, FLOOR1 + 26, 55, PAL.oakDark);
  g.box(A - 14, FLOOR1, C + 7, A - 2, FLOOR1 + 18, 52, PAL.plankDark);
  for (let fy = FLOOR1 + 3; fy <= FLOOR1 + 16; fy += 4) {
    g.box(A - 15, fy, C + 8, A - 14, fy + 1, 51, PAL.plank);
  }
  for (let dx = 0; dx <= 16; dx += 1) {
    const cy = FLOOR1 + 34 - Math.floor((dx * 8) / 16);
    g.box(A - dx, cy, C + 2, A - dx, cy + 1, 56, dx % 3 === 0 ? PAL.clayRoofDark : PAL.clayRoof);
  }
  // South-West covered oak dough-bench & wall lantern beside oven (z = 104..D-6)
  g.box(A - 10, GRADE + 3, 105, A - 1, FLOOR1 + 8, D - 7, PAL.oak);
  g.box(A - 11, FLOOR1 + 9, 104, A - 1, FLOOR1 + 10, D - 6, PAL.plank);
  addLantern(g, A - 6, FLOOR1 + 34, 114);
  for (let dx = 0; dx <= 11; dx += 1) {
    const cy = FLOOR1 + 34 - Math.floor((dx * 5) / 11);
    g.box(A - dx, cy, 103, A - dx, cy + 1, D - 5, dx % 3 === 0 ? PAL.clayRoofDark : PAL.clayRoof);
  }
  for (let tz = C + 6; tz <= D - 6; tz += 8) {
    g.box(A - 4, PLATE - 4, tz - 1, A - 1, PLATE - 2, tz + 1, PAL.oakDark);
  }
  for (const [fz0, fz1] of [[C + 12, C + 26], [D - 26, D - 12]]) {
    g.box(A - 5, FLOOR2 + 6, fz0, A - 1, FLOOR2 + 9, fz1, PAL.clayRoof);
    g.box(A - 4, FLOOR2 + 10, fz0 + 1, A - 2, FLOOR2 + 12, fz1 - 1, PAL.foliage);
  }

  // =========================================================================
  // 5. EAST (+X) FLOUR-SACK RECEIVING DOCK, RAIN HOOD & 2F HOIST CRANE BEAM
  // =========================================================================
  g.box(B + 1, GRADE + 3, 62, B + 14, FLOOR1 + 2, 98, PAL.plinth);
  g.box(B + 1, FLOOR1 + 2, 62, B + 14, FLOOR1 + 3, 98, PAL.limestone);
  g.clear(B - 5, FLOOR1 + 3, 72, B + 3, FLOOR1 + 34, 88);
  g.box(B - 3, FLOOR1 + 3, 72, B - 2, FLOOR1 + 34, 88, PAL.oakDark);
  archRing(rightStamp, { center: 80, spring: FLOOR1 + 24, radius: 9, thickness: 3, depth: 3, stone: PAL.limestone, joint: PAL.redbrickDark, key: PAL.bronze });
  // Sloping terracotta rain awning over East flour dock + stacked flour sacks
  for (let dx = 0; dx <= 14; dx += 1) {
    const cy = FLOOR2 - 4 - Math.floor((dx * 6) / 14);
    g.box(B + dx, cy, 60, B + dx, cy + 1, 100, dx % 3 === 0 ? PAL.clayRoofDark : PAL.clayRoof);
  }
  for (const bz of [62, 98]) {
    g.box(B + 11, FLOOR1 + 3, bz - 1, B + 13, FLOOR2 - 10, bz + 1, PAL.oakDark);
  }
  g.box(B + 3, FLOOR1 + 4, 64, B + 11, FLOOR1 + 13, 71, PAL.flourSack);
  g.box(B + 4, FLOOR1 + 14, 65, B + 10, FLOOR1 + 20, 70, PAL.flourSack);
  g.box(B + 3, FLOOR1 + 4, 90, B + 11, FLOOR1 + 12, 96, PAL.flourSack);
  // 2F East flour-hoist loading shutter & cantilevered hoist beam
  g.clear(B - 5, FLOOR2 + 6, 73, B + 3, FLOOR2 + 34, 87);
  g.box(B - 2, FLOOR2 + 6, 73, B - 1, FLOOR2 + 34, 87, PAL.shutter);
  g.box(B, FLOOR2 + 38, 79, B + 16, FLOOR2 + 41, 81, PAL.oakDark);
  g.box(B + 12, FLOOR2 + 32, 79, B + 14, FLOOR2 + 37, 81, PAL.iron, MAT_METAL);
  addLantern(g, B + 6, FLOOR2 - 14, 80);

  // =========================================================================
  // 6. REAR (-Z) ARCHED SERVICE PORCH, AWNING, FLOUR BARRELS & DADO NICHES
  // =========================================================================
  g.clear(MID_X - 9, FLOOR1, C - 2, MID_X + 9, FLOOR1 + 32, C + 5);
  g.box(MID_X - 9, FLOOR1, C + 2, MID_X + 9, FLOOR1 + 32, C + 3, PAL.oakDark);
  archRing(rearStamp, { center: MID_X, spring: FLOOR1 + 23, radius: 9, thickness: 3, depth: 3, stone: PAL.limestone, joint: PAL.redbrickDark, key: PAL.bronze });
  for (let dz = 0; dz <= 12; dz += 1) {
    const cy = FLOOR2 - 3 - Math.floor((dz * 6) / 12);
    g.box(MID_X - 18, cy, C - dz, MID_X + 18, cy + 1, C - dz, dz % 3 === 0 ? PAL.clayRoofDark : PAL.clayRoof);
  }
  for (const bx of [MID_X - 16, MID_X + 16]) {
    for (let k = 0; k < 8; k += 1) {
      g.box(bx - 1, FLOOR2 - 16 + k, C - 1 - k, bx + 1, FLOOR2 - 15 + k, C - k, PAL.oakDark);
    }
  }
  // Rear flour barrels, bread crates & wall lanterns
  for (const bx of [A + 18, A + 30, B - 30, B - 18]) {
    g.box(bx - 4, GRADE + 3, C - 10, bx + 4, GRADE + 16, C - 2, PAL.plankDark);
    g.box(bx - 4, GRADE + 7, C - 11, bx + 4, GRADE + 8, C - 2, PAL.iron, MAT_METAL);
    g.box(bx - 4, GRADE + 13, C - 11, bx + 4, GRADE + 14, C - 2, PAL.iron, MAT_METAL);
  }
  addLantern(g, MID_X - 20, FLOOR1 + 34, C - 5);
  addLantern(g, MID_X + 20, FLOOR1 + 34, C - 5);

  // =========================================================================
  // 7. TERRACOTTA GABLE ROOF & CENTRAL FRONT FLOUR-HOIST DORMER
  // =========================================================================
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: RISE,
    hip: false,
    cover: PAL.clayRoof,
    wall: PAL.redbrick,
    over: 6,
  });

  // Exposed timber eaves rafter tails along front & rear
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    g.box(rx - 1, PLATE - 4, C - 5, rx + 1, PLATE - 2, C - 1, PAL.oakDark);
    g.box(rx - 1, PLATE - 4, D + 1, rx + 1, PLATE - 2, D + 5, PAL.oakDark);
  }

  // Front central 2F-attic flour-hoist gable dormer (x = MID_X-16..MID_X+16, z = D-16..D+4)
  g.box(MID_X - 16, PLATE - 2, D - 16, MID_X + 16, PLATE + 20, D + 4, PAL.redbrick);
  g.clear(MID_X - 12, PLATE, D - 12, MID_X + 12, PLATE + 17, D + 1);
  addBakeryWindowZ(g, MID_X - 9, MID_X + 9, PLATE + 2, PLATE + 16, D + 4, 1, glassPanes, false);
  lockRoof(g, {
    x0: MID_X - 16,
    x1: MID_X + 16,
    z0: D - 16,
    z1: D + 4,
    plate: PLATE + 20,
    rise: 12,
    hip: false,
    cover: PAL.clayRoofDark,
    wall: PAL.limestone,
    over: 4,
  });
  // Attic dormer hoist beam & iron pulley
  g.box(MID_X - 1, PLATE + 26, D + 4, MID_X + 1, PLATE + 28, D + 14, PAL.oakDark);
  g.box(MID_X - 1, PLATE + 21, D + 11, MID_X + 1, PLATE + 25, D + 13, PAL.iron, MAT_METAL);

  // =========================================================================
  // 8. RECESSED GLAZED WINDOWS ON ALL 4 FACADES (glassPanes) & INTERIOR PROPS
  // =========================================================================
  // Front (+Z) 2F 3 shuttered windows with flower boxes
  addBakeryWindowZ(g, A + 16, A + 32, FLOOR2 + 10, FLOOR2 + 32, D, 1, glassPanes, true);
  addBakeryWindowZ(g, MID_X - 8, MID_X + 8, FLOOR2 + 10, FLOOR2 + 32, D, 1, glassPanes, true);
  addBakeryWindowZ(g, B - 32, B - 16, FLOOR2 + 10, FLOOR2 + 32, D, 1, glassPanes, true);
  // Rear (-Z) 1F & 2F balanced windows
  addBakeryWindowZ(g, A + 16, A + 32, FLOOR1 + 14, FLOOR1 + 34, C, -1, glassPanes, false);
  addBakeryWindowZ(g, B - 32, B - 16, FLOOR1 + 14, FLOOR1 + 34, C, -1, glassPanes, false);
  addBakeryWindowZ(g, A + 16, A + 32, FLOOR2 + 10, FLOOR2 + 32, C, -1, glassPanes, true);
  addBakeryWindowZ(g, MID_X - 8, MID_X + 8, FLOOR2 + 10, FLOOR2 + 32, C, -1, glassPanes, false);
  addBakeryWindowZ(g, B - 32, B - 16, FLOOR2 + 10, FLOOR2 + 32, C, -1, glassPanes, true);
  // West (-X) 2F windows flanking the brick chimney stack
  addBakeryWindowX(g, C + 12, C + 26, FLOOR2 + 10, FLOOR2 + 32, A, -1, glassPanes);
  addBakeryWindowX(g, D - 26, D - 12, FLOOR2 + 10, FLOOR2 + 32, A, -1, glassPanes);
  // East (+X) 1F & 2F windows flanking the flour dock & hoist shutter
  addBakeryWindowX(g, C + 12, C + 26, FLOOR1 + 14, FLOOR1 + 34, B, 1, glassPanes);
  addBakeryWindowX(g, D - 26, D - 12, FLOOR1 + 14, FLOOR1 + 34, B, 1, glassPanes);
  addBakeryWindowX(g, C + 12, C + 26, FLOOR2 + 10, FLOOR2 + 32, B, 1, glassPanes);
  addBakeryWindowX(g, D - 26, D - 12, FLOOR2 + 10, FLOOR2 + 32, B, 1, glassPanes);

  // 1F Interior Sales Counter, Kneading Table, Proofing Cabinet & Bread Loaves
  g.box(A + 16, FLOOR1, D - 34, MID_X + 26, FLOOR1 + 14, D - 24, PAL.oak);
  g.box(A + 15, FLOOR1 + 15, D - 35, MID_X + 27, FLOOR1 + 16, D - 23, PAL.plank);
  for (let lx = A + 22; lx <= MID_X + 18; lx += 10) {
    g.box(lx, FLOOR1 + 17, D - 32, lx + 5, FLOOR1 + 20, D - 26, PAL.breadCrust);
  }
  g.box(A + 22, FLOOR1, C + 18, A + 54, FLOOR1 + 13, C + 36, PAL.plankDark);
  g.box(A + 21, FLOOR1 + 14, C + 17, A + 55, FLOOR1 + 15, C + 37, PAL.flourSack);

  // 2F Interior Flour Sacks & Multi-Tier Oak Bread Cooling Racks
  for (const sx of [A + 12, A + 24, A + 36]) {
    g.box(sx, FLOOR2 + 1, C + 12, sx + 8, FLOOR2 + 12, C + 22, PAL.flourSack);
  }
  g.box(MID_X - 18, FLOOR2 + 1, D - 26, MID_X + 24, FLOOR2 + 24, D - 18, PAL.oak);
  for (const ry of [FLOOR2 + 8, FLOOR2 + 16, FLOOR2 + 24]) {
    g.box(MID_X - 17, ry, D - 25, MID_X + 23, ry + 1, D - 19, PAL.plank);
  }

  return { g, glassPanes, clothParts };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildRedbrickHearthBakeryVoxels();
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
    h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_hearth_bakery_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_hearth_bakery_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'redbrick_hearth_bakery_station',
      kind: 'station',
      domain: 'hearth_bakery',
      socket: 'sock_hearth_bakery_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,8.5,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"bakery_sales_and_hearth_1f","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.4,"hz":2.8,"floorY":0,"ceiling":6.125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"bakery_sales_and_hearth_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"bakery_sales_and_hearth_1f","floorId":0,"kind":"hall","x":-1.5585,"z":0,"hx":1.8415,"hz":2.8,"floorY":0,"ceiling":6.125},{"roomId":"bakery_sales_and_hearth_1f_alcove","floorId":0,"floorY":0,"ceiling":6.125,"kind":"alcove","x":1.9665,"z":0,"hx":1.4335,"hz":2.8}],"connectors":[{"id":"door_alt_bakery_sales_and_hearth_1f_alcove","kind":"doorway","from":"bakery_sales_and_hearth_1f","to":"bakery_sales_and_hearth_1f_alcove","points":[[-0.4536,0,0],[1.1064,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.5585,0,0]},{"id":"bakery_sales_and_hearth_1f_alcove_target","kind":"room","at":[1.9665,0,0]}],"parts":[{"id":"finish_trim","roomId":"bakery_sales_and_hearth_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
  }
  return handle;
}
export const buildVisual = build;
