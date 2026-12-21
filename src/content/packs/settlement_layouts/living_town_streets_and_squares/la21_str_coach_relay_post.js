/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la21_str_coach_relay_post.js
 * LA21 Seat 3 Standalone Architectural Module:
 * `c8_str_coach_relay_post` - 街区驿站马车接驳亭 (Street-Corner Coach Relay Waiting Post).
 *
 * Street-corner town coach relay & waiting post featuring:
 *  1. Solid cobblestone & ashlar foundation (`GRADE = 14`, `minY = -0.875m`), stepped
 *     buttresses (`steppedPier`), coach wheel-rut stone tracks, and passenger mounting
 *     stone block along the boarding curb.
 *  2. Stone-and-timber ticket office & open-front waiting colonnade with a high-clearance
 *     coach drive-through canopy, cantilevered timetable board, and wrought-iron coach
 *     wheel signpost.
 *  3. West (-X) duty-office warming stove fireplace with glowing embers, a true hollow
 *     vertical through-flue chimney rising uninterrupted to the open stone crown, a
 *     covered firewood rack shed, and a sheltered mail-pouch dispatch bay.
 *  4. East (+X) attached hay & harness tack barn stocked with golden hay bales and
 *     saddle racks, paired with a front-east dry-masonry stone horse watering trough
 *     (ZERO baked water voxels; basin coordinates registered in `spec.waterBasin` and
 *     `interiorMeta.waterBasins`).
 *  5. Rear (-Z) arched baggage loading alcove with slate rain hood, deeply recessed
 *     shuttered windows (`glassPanes`), rooftop ventilated clock cupola, hanging storm
 *     lanterns (`emissive_lamp`), and striped station canopy valances & banners (`clothParts`).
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

export const entryId = 'c8_str_coach_relay_post';

const VS = 1 / 16;
const DIM_X = 212;
const DIM_Y = 176;
const DIM_Z = 180;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 26;
const B = 166;
const C = 28;
const D = 104;
const MID_X = 96;
const PLATE = 88;
const RISE = 34;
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

const HORSE_TROUGH_BASIN = Object.freeze({
  id: 'coach_relay_horse_trough',
  kind: 'dry_masonry_horse_trough',
  centerMeters: Object.freeze([3.125, 0.6563, 2.25]),
  sizeMeters: Object.freeze([2.0, 0.4375, 0.5]),
  waterSurfaceY: 0.75,
  bakedWaterVoxels: 0,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 812,
  name: '街区驿站马车接驳亭',
  nameEn: 'Street-Corner Coach Relay Waiting Post',
  lore: '街口青瓦石木售票候车亭配高挑马车停靠雨棚与垫脚上车石，檐角悬挑驿站时刻表与锻铁马车牌，西翼值班室设贯通烟道取暖小炉，东翼连建干草鞍具库并置干砌石质饮马槽，往来车夫与行客在此歇脚换乘。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'street_coach_relay_post',
  stories: 1,
  doorClearWidthM: 2.5,
  tags: Object.freeze(['town_street', 'caravan_gate', 'coach_stop', 'horse_trough']),
  waterBasin: HORSE_TROUGH_BASIN,
  scene: Object.freeze({
    districtRole: 'caravan_gate',
    peakHours: '06:30-18:30',
    ambientNpcRoles: Object.freeze(['coachman', 'wayfarer', 'baggage_lad']),
    acousticMoodTag: 'horse_snort_harness_jingle',
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([4.25]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 2.5, height: 2.5 }),
  waterBasins: Object.freeze([HORSE_TROUGH_BASIN]),
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: GRADE + 4,
    plate: PLATE,
    rise: RISE,
    doorHalf: 20,
    doorH: 40,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'relay_ticket_office_1f',
      name: '西翼售票值班室与取暖炉间',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -4.6875, maxX: -1.375, minY: 0.25, maxY: 4.25, minZ: -3.5625, maxZ: 0.5625 }),
      features: Object.freeze(['西墙贯通烟道取暖小炉', '售票窗口与账本木柜', '行客路引核验台']),
    }),
    Object.freeze({
      id: 'relay_waiting_colonnade_1f',
      name: '敞口候车长廊与时刻表厅',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -1.375, maxX: 3.4375, minY: 0.25, maxY: 4.25, minZ: -3.5625, maxZ: 0.875 }),
      features: Object.freeze(['橡木候车长凳', '驿站班次时刻表木牌', '高挑马车停靠雨棚接驳口']),
    }),
    Object.freeze({
      id: 'hay_harness_tack_room_1f',
      name: '东翼干草与鞍具库',
      floor: 1,
      boundsMeters: Object.freeze({ minX: 3.75, maxX: 5.4375, minY: 0.25, maxY: 3.25, minZ: -3.0, maxZ: 0.375 }),
      features: Object.freeze(['金黄干草垛', '木质马鞍架与挽具钩', '临街干砌石质饮马槽']),
    }),
  ]),
});

const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x505660),
  plinth: paint('ashlar', 0x656c77),
  bluestone: paint('ashlar', 0x707885),
  quoin: paint('ashlar', 0x89929f),
  chimneyStone: paint('ashlar', 0x676d75),
  cobble: paint('tile', 0x727479),
  wheelTrack: paint('ashlar', 0x999da3),
  wall: paint('plaster', 0xded3be),
  timber: paint('timber', 0x4f3523),
  timberDark: paint('timber', 0x392416),
  plank: paint('timber', 0xa67448),
  plankDark: paint('timber', 0x835834),
  slate: paint('tile', 0x455867),
  slateDark: paint('tile', 0x33434f),
  shutter: paint('timber', 0x34586c),
  iron: paint('metal', 0x333943),
  bronze: paint('metal', 0xc99642),
  hay: paint('thatch', 0xd8ad4a),
  parchment: paint('silk', 0xe5d6b2),
  bannerBlue: paint('silk', 0x305372),
  creamCloth: paint('silk', 0xd9cbb0),
  emberGlow: 0xff7e2e,
  lanternGlow: 0xffd27a,
});

function vxToWorld(vx, vy, vz) {
  return [
    Number(((vx - DIM_X * 0.5) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - DIM_Z * 0.5) * VS).toFixed(4)),
  ];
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
}

function addRelayWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.timber);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.timber);
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, PAL.timber);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 1, sillZ0, x1 + 2, y0, sillZ1, PAL.quoin);
  g.box(x0 - 2, y1 + 1, sillZ0, x1 + 2, y1 + 3, sillZ1, PAL.quoin);
  const shZ0 = outDir > 0 ? wallZ : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ;
  g.box(x0 - 4, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.shutter);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 4, y1 - 1, shZ1, PAL.shutter);
  const mullZ = wallZ - outDir;
  const midU = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(midU, y0 + 1, mullZ, midU, y1 - 1, mullZ, PAL.timberDark);
  g.box(x0 + 2, midY, mullZ, x1 - 2, midY, mullZ, PAL.timberDark);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0xa6cfe0,
  });
}

function addRelayWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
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
  const mullX = wallX - outDir;
  const midU = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, midU, mullX, y1 - 1, midU, PAL.timberDark);
  g.box(mullX, midY, z0 + 2, mullX, midY, z1 - 2, PAL.timberDark);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0xa6cfe0,
  });
}

function buildCoachRelayPostVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. SOLID COBBLESTONE PLINTH, COACH WHEEL TRACKS & MOUNTING STONE
  // =========================================================================
  // Full solid foundation skirt down to y = 0 (minY = -0.875m)
  g.box(A - 12, 0, C - 10, B + 30, GRADE - 1, D + 56, PAL.stoneDeep);
  g.box(A - 10, GRADE, C - 8, B + 28, GRADE + 2, D + 54, PAL.cobble);
  // Raised boarding platform under relay station & waiting colonnade (y = GRADE+3..GRADE+4)
  g.box(A - 2, GRADE + 3, C, B + 2, GRADE + 4, D + 6, PAL.plinth);
  g.box(A, GRADE + 4, C + 2, B, GRADE + 4, D + 4, PAL.quoin);

  // Recessed pale-ashlar coach wheel tracks along front drive-through lane
  for (const rz of [D + 22, D + 42]) {
    g.box(A - 8, GRADE + 2, rz, B + 26, GRADE + 2, rz + 3, PAL.wheelTrack);
  }
  // Stepped stone passenger mounting block (垫脚上车石) along boarding curb
  g.box(MID_X + 6, GRADE + 3, D + 7, MID_X + 24, GRADE + 7, D + 14, PAL.quoin);
  g.box(MID_X + 12, GRADE + 8, D + 7, MID_X + 24, GRADE + 11, D + 12, PAL.wheelTrack);

  // =========================================================================
  // 2. MAIN TICKET OFFICE & OPEN-FRONT WAITING COLONNADE SHELL
  // =========================================================================
  // Lower bluestone dado (y = GRADE+5 .. GRADE+24) + Upper half-timber plaster (y = GRADE+25 .. PLATE)
  g.box(A, GRADE + 5, C, B, GRADE + 24, D, PAL.bluestone);
  g.box(A, GRADE + 25, C, B, PLATE, D, PAL.wall);
  addCorniceBand(g, A, B, C, D, GRADE + 24, 2, PAL.timber);
  addCorniceBand(g, A, B, C, D, PLATE - 2, 2, PAL.timber);

  // Carve hollow interior: West Ticket Office (x = A+5..A+55) & East Waiting Colonnade (x = A+59..B-5)
  g.clear(A + 5, GRADE + 5, C + 5, A + 55, PLATE - 2, D - 5);
  g.clear(A + 59, GRADE + 5, C + 5, B - 5, PLATE - 2, D + 2);
  // Partition wall between Ticket Office & Waiting Colonnade with passable door & ticket window
  g.box(A + 56, GRADE + 5, C + 5, A + 58, PLATE - 2, D - 5, PAL.wall);
  g.clear(A + 55, GRADE + 5, C + 12, A + 59, GRADE + 40, C + 32);
  g.clear(A + 55, GRADE + 20, D - 34, A + 59, GRADE + 38, D - 14);
  g.box(A + 55, GRADE + 18, D - 36, A + 60, GRADE + 20, D - 12, PAL.plank);

  // Open-front arched waiting colonnade piers along z = D (x = A+58 .. B)
  g.clear(A + 58, GRADE + 5, D - 4, B - 5, PLATE - 10, D + 2);
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const px of [A + 58, A + 98, B - 4]) {
    g.box(px - 3, GRADE + 5, D - 4, px + 3, GRADE + 16, D + 1, PAL.plinth);
    g.box(px - 2, GRADE + 17, D - 3, px + 2, PLATE - 2, D, PAL.timber);
  }
  archRing(frontStamp, { center: A + 78, spring: GRADE + 42, radius: 17, thickness: 3, depth: 3, stone: PAL.quoin, joint: PAL.plinth, key: PAL.bronze });
  archRing(frontStamp, { center: A + 118, spring: GRADE + 42, radius: 17, thickness: 3, depth: 3, stone: PAL.quoin, joint: PAL.plinth, key: PAL.bronze });

  // Ticket office front doorway (x = A+18 .. A+40)
  g.clear(A + 18, GRADE + 5, D - 6, A + 40, GRADE + 42, D + 2);
  archRing(frontStamp, { center: A + 29, spring: GRADE + 30, radius: 11, thickness: 3, depth: 3, stone: PAL.quoin, joint: PAL.plinth, key: PAL.bronze });

  // =========================================================================
  // 3. CORNER QUOINS, STEPPED BUTTRESSES & HALF-TIMBER FRAMING (4 FACADES)
  // =========================================================================
  addQuoinColumn(g, A, C, GRADE + 5, PLATE - 4, -1, -1, PAL.quoin);
  addQuoinColumn(g, B, C, GRADE + 5, PLATE - 4, 1, -1, PAL.quoin);
  addQuoinColumn(g, A, D, GRADE + 5, PLATE - 4, -1, 1, PAL.quoin);
  addQuoinColumn(g, B, D, GRADE + 5, PLATE - 4, 1, 1, PAL.quoin);

  for (const bx of [A + 6, A + 48, MID_X, B - 44, B - 6]) {
    steppedPier(rearStamp, { center: bx, base: GRADE + 3, spring: PLATE - 6, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }
  for (const bx of [A + 6, A + 56, B - 6]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 3, spring: PLATE - 6, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }
  for (const bz of [C + 8, D - 8]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 3, spring: PLATE - 6, half: 3, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rightStamp, { center: bz, base: GRADE + 3, spring: PLATE - 6, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }

  // Projecting dark-oak framing posts, horizontal rails & diagonal braces on rear & flanks
  for (const tx of [A + 2, A + 32, A + 64, MID_X, B - 32, B - 2]) {
    g.box(tx - 1, GRADE + 25, C - 2, tx + 1, PLATE, C, PAL.timber);
  }
  g.box(A, GRADE + 48, C - 2, B, GRADE + 50, C, PAL.timber);
  for (const tz of [C + 2, C + 34, D - 34, D - 2]) {
    g.box(A - 2, GRADE + 25, tz - 1, A, PLATE, tz + 1, PAL.timber);
    g.box(B, GRADE + 25, tz - 1, B + 2, PLATE, tz + 1, PAL.timber);
  }

  // Rear (-Z) baggage loading alcove, recessed dado niches, parcel benches & slate awning hood
  g.clear(MID_X - 8, GRADE + 5, C, MID_X + 8, GRADE + 32, C + 2);
  g.box(MID_X - 8, GRADE + 5, C + 2, MID_X + 8, GRADE + 32, C + 3, PAL.plankDark);
  g.box(MID_X - 1, GRADE + 5, C + 1, MID_X + 1, GRADE + 32, C + 2, PAL.timberDark);
  g.box(MID_X - 4, GRADE + 18, C + 1, MID_X + 4, GRADE + 19, C + 1, PAL.iron, MAT_METAL);
  archRing(rearStamp, { center: MID_X, spring: GRADE + 26, radius: 10, thickness: 3, depth: 3, stone: PAL.quoin, joint: PAL.plinth, key: PAL.bronze });
  // Projecting slate rain hood over rear baggage alcove supported by timber knee-braces
  for (let dz = 0; dz <= 10; dz++) {
    const cy = GRADE + 44 - Math.floor((dz * 6) / 10);
    g.box(MID_X - 16, cy, C - dz, MID_X + 16, cy + 2, C - dz, dz % 3 === 0 ? PAL.slateDark : PAL.slate);
  }
  for (const bx of [MID_X - 14, MID_X + 14]) {
    for (let k = 0; k < 7; k++) {
      g.box(bx - 1, GRADE + 32 + k, C - 1 - k, bx + 1, GRADE + 33 + k, C - k, PAL.timberDark);
    }
  }
  // Rear lower bluestone dado recessed panels & parcel loading benches / crates
  for (const [nx0, nx1] of [[A + 12, A + 36], [B - 36, B - 12]]) {
    g.clear(nx0, GRADE + 8, C, nx1, GRADE + 20, C + 1);
    g.box(nx0 - 1, GRADE + 20, C - 2, nx1 + 1, GRADE + 21, C, PAL.quoin);
    g.box(nx0 + 2, GRADE + 3, C - 8, nx1 - 2, GRADE + 9, C - 2, PAL.plankDark);
    g.box(nx0 + 4, GRADE + 10, C - 7, nx0 + 12, GRADE + 16, C - 2, PAL.plank);
    g.box(nx0 + 4, GRADE + 12, C - 8, nx0 + 12, GRADE + 13, C - 7, PAL.iron, MAT_METAL);
  }
  // Rear upper diagonal timber struts & wall-mounted lanterns
  for (const sx of [A + 10, A + 38, MID_X - 24, MID_X + 24, B - 38, B - 10]) {
    for (let k = 0; k < 8; k++) {
      g.box(sx + k - 4, GRADE + 54 + k * 2, C - 2, sx + k - 3, GRADE + 55 + k * 2, C, PAL.timberDark);
    }
  }
  addLantern(g, A + 48, GRADE + 44, C - 5);
  addLantern(g, B - 44, GRADE + 44, C - 5);

  // =========================================================================
  // 4. HIGH-CLEARANCE COACH DRIVE-THROUGH CANOPY, TIMETABLE & IRON COACH SIGN
  // =========================================================================
  // 4 Tall stone-based timber canopy columns along z = D + 44 (drive-through clear height = 3.625m)
  for (const px of [A + 14, A + 58, MID_X + 20, B - 12]) {
    g.box(px - 3, GRADE + 2, D + 42, px + 3, GRADE + 14, D + 48, PAL.plinth);
    g.box(px - 2, GRADE + 15, D + 43, px + 2, PLATE - 10, D + 47, PAL.timber);
    for (let k = 0; k < 8; k++) {
      g.box(px - 1, PLATE - 18 + k, D + 43 - k, px + 1, PLATE - 17 + k, D + 44 - k, PAL.timberDark);
    }
  }
  // Heavy canopy front header beam & sloping slate drive-through roof
  g.box(A + 10, PLATE - 12, D + 42, B - 8, PLATE - 8, D + 48, PAL.timberDark);
  for (let dz = 0; dz <= 48; dz++) {
    const cy = PLATE + 1 - Math.floor((dz * 11) / 48);
    g.box(A + 8, cy, D + dz, B - 6, cy + 2, D + dz, dz % 4 === 0 ? PAL.slateDark : PAL.slate);
  }
  g.box(A + 8, PLATE - 11, D + 48, B - 6, PLATE - 9, D + 50, PAL.timberDark);

  // Hanging brass storm lanterns under drive-through canopy
  addLantern(g, A + 36, PLATE - 18, D + 36);
  addLantern(g, MID_X + 2, PLATE - 18, D + 36);
  addLantern(g, B - 28, PLATE - 18, D + 36);

  // Cantilevered Forged-Iron Coach Wheel & Horn Signpost on front-west canopy corner
  g.box(A + 12, PLATE - 14, D + 44, A - 8, PLATE - 12, D + 46, PAL.iron, MAT_METAL);
  g.box(A - 4, PLATE - 26, D + 44, A + 8, PLATE - 15, D + 46, PAL.bronze, MAT_METAL);
  g.clear(A - 2, PLATE - 24, D + 44, A + 6, PLATE - 17, D + 46);
  g.box(A + 1, PLATE - 24, D + 45, A + 3, PLATE - 17, D + 45, PAL.iron, MAT_METAL);
  g.box(A - 2, PLATE - 21, D + 45, A + 6, PLATE - 20, D + 45, PAL.iron, MAT_METAL);

  // Sheltered Coach Timetable & Route Board mounted on waiting hall colonnade pier
  g.box(A + 52, GRADE + 16, D + 1, A + 68, GRADE + 38, D + 4, PAL.timberDark);
  g.box(A + 54, GRADE + 18, D + 4, A + 66, GRADE + 36, D + 5, PAL.parchment);
  for (let ty = GRADE + 21; ty <= GRADE + 33; ty += 4) {
    g.box(A + 56, ty, D + 5, A + 64, ty, D + 5, PAL.timberDark);
  }

  // Striped Station Canopy Valances & Flanking Relay Banners (`clothParts`)
  for (const [cx, tint, ph] of [
    [A + 36, 0x305372, 0.2],
    [MID_X - 2, 0xd9cbb0, 0.8],
    [B - 30, 0x305372, 1.4],
  ]) {
    const [wx, wy, wz] = vxToWorld(cx, PLATE - 14, D + 49.5);
    clothParts.push({
      position: [wx, wy, wz],
      size: [2.4, 0.56],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.05,
      phase: ph,
    });
  }
  // Rear center relay station crest banner
  g.box(MID_X - 5, PLATE - 12, C - 5, MID_X + 5, PLATE - 11, C - 1, PAL.iron, MAT_METAL);
  {
    const [wx, wy, wz] = vxToWorld(MID_X, PLATE - 25, C - 5.2);
    clothParts.push({
      position: [wx, wy, wz],
      size: [0.68, 1.55],
      rotation: [0, 0, 0],
      tint: 0x305372,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.9,
    });
  }

  // =========================================================================
  // 5. WEST (-X) DUTY-OFFICE WARMING STOVE, TRUE HOLLOW FLUE, WOODSHED & MAIL BAY
  // =========================================================================
  g.box(A - 10, GRADE + 4, 54, A + 8, PLATE - 6, 76, PAL.chimneyStone);
  g.box(A - 8, PLATE - 5, 57, A + 4, 138, 73, PAL.chimneyStone);
  // Stepped stone belt courses on chimney breast for strong vertical relief
  for (const cy of [GRADE + 24, GRADE + 48, PLATE - 8]) {
    g.box(A - 11, cy, 53, A - 9, cy + 2, 77, PAL.quoin);
  }
  // Corbelled stone chimney crown & iron spark cap at y = 138..144
  g.box(A - 10, 138, 55, A + 6, 141, 75, PAL.quoin);
  g.box(A - 8, 142, 57, A + 4, 144, 73, PAL.iron, MAT_METAL);
  // Carve open warming-stove firebox facing +X into Ticket Office & TRUE HOLLOW FLUE straight to sky!
  g.clear(A - 4, GRADE + 8, 60, A + 9, GRADE + 24, 70);
  g.clear(A - 5, GRADE + 16, 62, A + 1, 146, 68);
  g.box(A - 3, GRADE + 6, 62, A + 3, GRADE + 9, 68, PAL.emberGlow, MAT_LAMP);
  g.box(A + 4, GRADE + 25, 58, A + 10, GRADE + 27, 72, PAL.iron, MAT_METAL);

  // North-West covered firewood rack shed feeding the duty-office stove (x = A-10..A, z = C+4..51)
  g.box(A - 10, GRADE + 3, C + 4, A - 8, GRADE + 24, C + 6, PAL.timberDark);
  g.box(A - 10, GRADE + 3, 49, A - 8, GRADE + 24, 51, PAL.timberDark);
  g.box(A - 9, GRADE + 4, C + 7, A - 2, GRADE + 18, 48, PAL.plankDark);
  for (let fy = GRADE + 6; fy <= GRADE + 16; fy += 4) {
    g.box(A - 10, fy, C + 8, A - 9, fy + 1, 47, PAL.plank);
  }
  for (let dx = 0; dx <= 10; dx++) {
    const cy = GRADE + 26 - Math.floor((dx * 4) / 10);
    g.box(A - dx, cy, C + 3, A - dx, cy + 1, 52, dx % 3 === 0 ? PAL.slateDark : PAL.slate);
  }

  // South-West sheltered mail dispatch box, parcel bench & wall lantern (x = A-9..A, z = 78..D-4)
  g.box(A - 8, GRADE + 3, 79, A - 1, GRADE + 14, 92, PAL.timberDark);
  g.box(A - 9, GRADE + 15, 78, A - 1, GRADE + 16, 93, PAL.plank);
  g.box(A - 7, GRADE + 17, 81, A - 2, GRADE + 23, 89, PAL.bannerBlue);
  g.box(A - 8, GRADE + 20, 83, A - 7, GRADE + 21, 87, PAL.bronze, MAT_METAL);
  for (let dx = 0; dx <= 9; dx++) {
    const cy = GRADE + 26 - Math.floor((dx * 3) / 9);
    g.box(A - dx, cy, 77, A - dx, cy + 1, 95, dx % 3 === 0 ? PAL.slateDark : PAL.slate);
  }
  addLantern(g, A - 6, GRADE + 46, 86);
  // West upper eaves corbel brackets & diagonal timber framing struts
  for (let tz = C + 6; tz <= D - 6; tz += 10) {
    g.box(A - 4, PLATE - 3, tz - 1, A - 1, PLATE - 1, tz + 1, PAL.timberDark);
  }

  // =========================================================================
  // 6. EAST (+X) HAY & HARNESS TACK BARN + DRY-MASONRY HORSE WATERING TROUGH
  // =========================================================================
  g.box(B + 1, GRADE + 3, 40, B + 28, GRADE + 4, 98, PAL.plinth);
  g.box(B + 1, GRADE + 5, 40, B + 26, GRADE + 44, 98, PAL.plankDark);
  g.clear(B + 1, GRADE + 5, 44, B + 22, GRADE + 40, 94);
  // Wide tack-room entrance on South (+Z) face & side passage into waiting hall
  g.clear(B + 6, GRADE + 5, 92, B + 20, GRADE + 34, 100);
  g.clear(B - 5, GRADE + 5, 58, B + 4, GRADE + 36, 78);
  // Sloping slate lean-to roof over East tack barn
  for (let dx = 0; dx <= 28; dx++) {
    const cy = GRADE + 54 - Math.floor((dx * 12) / 28);
    g.box(B + dx, cy, 38, B + dx, cy + 2, 100, dx % 4 === 0 ? PAL.slateDark : PAL.slate);
  }
  // Stacked golden hay bales & wooden saddle rack inside tack barn
  g.box(B + 4, GRADE + 5, 46, B + 18, GRADE + 16, 60, PAL.hay);
  g.box(B + 6, GRADE + 17, 48, B + 16, GRADE + 24, 58, PAL.hay);
  g.box(B + 14, GRADE + 5, 74, B + 20, GRADE + 18, 86, PAL.timber);
  addRelayWindowX(g, 60, 76, GRADE + 18, GRADE + 34, B + 26, 1, glassPanes);

  // DRY-MASONRY STONE HORSE WATERING TROUGH (ZERO BAKED WATER VOXELS!)
  // Outer stone curb: x = B-30..B+10 (136..176), z = D+14..D+30 (118..134), y = GRADE+3..GRADE+14
  g.box(B - 30, GRADE + 3, D + 14, B + 10, GRADE + 14, D + 30, PAL.bluestone);
  g.box(B - 31, GRADE + 14, D + 13, B + 11, GRADE + 15, D + 31, PAL.quoin);
  // Carve empty dry-stone interior basin (x = 140..172, y = 21..28, z = 122..130)
  g.clear(B - 26, GRADE + 7, D + 18, B + 6, GRADE + 16, D + 26);
  // Wrought-iron hitching ring post beside horse trough
  g.box(B + 14, GRADE + 3, D + 20, B + 16, GRADE + 20, D + 22, PAL.timberDark);
  g.box(B + 13, GRADE + 16, D + 19, B + 17, GRADE + 19, D + 23, PAL.iron, MAT_METAL);

  // =========================================================================
  // 7. MAIN PITCHED SLATE GABLE ROOF & ROOFTOP CLOCK / VENTILATION CUPOLA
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

  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    g.box(rx - 1, PLATE - 3, C - 5, rx + 1, PLATE - 1, C - 1, PAL.timberDark);
  }
  g.box(A - 1, PLATE + 12, C + 12, A, PLATE + 14, D - 12, PAL.timber);
  g.box(B, PLATE + 12, C + 12, B + 1, PLATE + 14, D - 12, PAL.timber);

  // Rooftop Ventilated Station Clock Cupola (x = MID_X-14..MID_X+14, z = 54..78, y = RIDGE_Y-4..RIDGE_Y+18)
  const CUP_X0 = MID_X - 14;
  const CUP_X1 = MID_X + 14;
  const CUP_Z0 = 54;
  const CUP_Z1 = 78;
  const CUP_Y0 = RIDGE_Y - 4;
  const CUP_Y1 = RIDGE_Y + 18;
  g.box(CUP_X0, CUP_Y0, CUP_Z0, CUP_X1, CUP_Y1, CUP_Z1, PAL.timber);
  g.clear(CUP_X0 + 3, CUP_Y0 + 3, CUP_Z0 + 3, CUP_X1 - 3, CUP_Y1 - 2, CUP_Z1 - 3);
  addRelayWindowZ(g, MID_X - 7, MID_X + 7, CUP_Y0 + 5, CUP_Y1 - 3, CUP_Z1, 1, glassPanes);
  addRelayWindowZ(g, MID_X - 7, MID_X + 7, CUP_Y0 + 5, CUP_Y1 - 3, CUP_Z0, -1, glassPanes);
  lockRoof(g, {
    x0: CUP_X0,
    x1: CUP_X1,
    z0: CUP_Z0,
    z1: CUP_Z1,
    plate: CUP_Y1,
    rise: 12,
    hip: true,
    cover: PAL.slateDark,
    wall: PAL.timber,
    over: 4,
  });
  g.box(MID_X, CUP_Y1 + 12, 66, MID_X, CUP_Y1 + 21, 66, PAL.bronze, MAT_METAL);
  g.box(MID_X - 3, CUP_Y1 + 17, 66, MID_X + 3, CUP_Y1 + 18, 66, PAL.bronze, MAT_METAL);

  // =========================================================================
  // 8. RECESSED GLAZED WINDOWS ON ALL 4 FACADES (glassPanes) & INTERIOR PROPS
  // =========================================================================
  // Rear (-Z) 4 balanced windows + upper clerestory vents
  addRelayWindowZ(g, A + 12, A + 26, GRADE + 26, GRADE + 48, C, -1, glassPanes);
  addRelayWindowZ(g, MID_X - 24, MID_X - 10, GRADE + 26, GRADE + 48, C, -1, glassPanes);
  addRelayWindowZ(g, MID_X + 10, MID_X + 24, GRADE + 26, GRADE + 48, C, -1, glassPanes);
  addRelayWindowZ(g, B - 26, B - 12, GRADE + 26, GRADE + 48, C, -1, glassPanes);
  // Front (+Z) upper clerestory / ticket windows
  addRelayWindowZ(g, A + 12, A + 26, GRADE + 50, GRADE + 66, D, 1, glassPanes);
  addRelayWindowZ(g, B - 26, B - 12, GRADE + 50, GRADE + 66, D, 1, glassPanes);
  // West (-X) lower & upper loft windows flanking stove chimney
  addRelayWindowX(g, C + 8, C + 22, GRADE + 28, GRADE + 48, A, -1, glassPanes);
  addRelayWindowX(g, D - 22, D - 8, GRADE + 28, GRADE + 48, A, -1, glassPanes);
  addRelayWindowX(g, C + 10, C + 22, GRADE + 54, GRADE + 68, A, -1, glassPanes);
  addRelayWindowX(g, D - 22, D - 10, GRADE + 54, GRADE + 68, A, -1, glassPanes);
  // East (+X) upper loft window above tack barn roof
  addRelayWindowX(g, 58, 74, GRADE + 56, GRADE + 70, B, 1, glassPanes);

  // Interior Waiting Colonnade Oak Benches & Baggage Rack + Ticket Counter
  g.box(A + 68, GRADE + 5, C + 10, B - 16, GRADE + 11, C + 18, PAL.plankDark);
  g.box(A + 68, GRADE + 12, C + 10, B - 16, GRADE + 18, C + 12, PAL.timber);
  g.box(A + 34, GRADE + 5, C + 12, A + 50, GRADE + 17, C + 26, PAL.timber);
  g.box(A + 33, GRADE + 18, C + 11, A + 51, GRADE + 19, C + 27, PAL.plank);

  return { g, glassPanes, clothParts };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildCoachRelayPostVoxels();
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
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_coach_relay_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_coach_relay_station',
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
      id: 'coach_relay_post_station',
      kind: 'station',
      domain: 'coach_relay',
      socket: 'sock_coach_relay_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'coach_relay_horse_trough',
    closedShell: true,
    initialMass: 0,
    shape: 'dry_masonry_horse_trough',
    floorY: 0.4375,
    rimY: 0.875,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,8.5,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"relay_ticket_office_1f","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":2.8,"floorY":0,"ceiling":4.625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"relay_ticket_office_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"relay_ticket_office_1f","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":2.8,"floorY":0,"ceiling":4.625},{"roomId":"relay_ticket_office_1f_alcove","floorId":0,"floorY":0,"ceiling":4.625,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.8}],"connectors":[{"id":"door_alt_relay_ticket_office_1f_alcove","kind":"doorway","from":"relay_ticket_office_1f","to":"relay_ticket_office_1f_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"relay_ticket_office_1f_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"relay_ticket_office_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
