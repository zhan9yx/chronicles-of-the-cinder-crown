/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_sunken_stairwell_mouth.js
 * Phase 3B (Wave P3B10 Seat 1) Reworked Ruin Landmark Module:
 * `c10_run_sunken_stairwell_mouth` - 沉降地宫石阶井口遗迹 / 下沉石阶入口遗址
 * (Overgrown Subterranean Stairwell Mouth).
 *
 * Phase 3B Repairs & First-Age Crypt Ruin Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Monumental 2.40m-wide continuous 32-step bluestone crypt staircase rising
 *         from the lower Floor 0 vestibule (0.0m) directly to the Floor 1 overgrown
 *         retaining terrace & reliquary gallery (3.20m) with generous stairwell cut,
 *         >= 2.80m clear headroom, and solidly seated stone balustrades (`levels: [0, 3.2]`).
 *  2. True hollowed South megalithic portal (`g.clearBox`, 2.40m wide x 3.00m high,
 *     zero blocking glass) framed by twin weathered bluestone pylons, sandstone arch
 *     voussoirs, mossy broken columns, and subtle night-glow fire braziers + arcane
 *     waystone glow.
 *  3. Authentic ruin features: Northeast sentinel watch-hearth with continuous hollow
 *     vertical chimney flue, dry-carved bluestone drainage seepage trough (zero baked
 *     water voxels), 8 recessed leaded crypt lancets, and 4 weathered sanctuary banners
 *     pinned (`pin: 'top'`) to cantilevered bronze crossbars clear of all windows.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `sunken_waystone_crystal`: rotating verdigris-bronze & jade waystone spire
 *         mounted on a bronze spindle atop the South portal arch.
 *       - `sunken_crypt_censer`: swinging verdigris-bronze funerary censer over the
 *         upper reliquary terrace.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes
 *     without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_sunken_stairwell_mouth';

const VS = 0.10; // 100mm megalithic bluestone & weathered sandstone craft
const GRID_W = 120; // 12.00m width
const GRID_H = 104; // 10.40m height
const GRID_D = 124; // 12.40m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 32; // Upper overgrown retaining terrace & reliquary deck at 3.20m
const PLATE = 68; // Monumental weathered cornice & ruin crown at 6.80m

// Main ruin enclosure footprint (8.40m x 8.60m)
const A = 18;
const B = 102;
const C = 18;
const D = 104;
const MID = 60;
const MID_Z = 61;

// Unobstructed South megalithic portal
const DOOR_W = 24; // 2.40m clear width
const DOOR_H = 30; // 3.00m clear height

// Grand central continuous 32-step bluestone crypt staircase (ascending South->North)
const STAIR_X = 48;
const STAIR_W = 24; // 2.40m monumental stair width
const STAIR_Z_START = 77; // South bottom step
const STAIR_TREADS = 32; // 32 risers of 0.10m = 3.20m rise
const STAIR_RUN = 1;

// Named movable child submesh keys & anchor coordinates
const WAYSTONE_KEY = 'sunken_waystone_crystal';
const CENSER_KEY = 'sunken_crypt_censer';
const WAYSTONE_X = MID; // 60
const WAYSTONE_Y = 39; // 3.90m atop South portal keystone
const WAYSTONE_Z = D + 2; // 106
const CENSER_X = MID; // 60
const CENSER_Y = FLOOR2 + 26; // 58 (5.80m over upper reliquary terrace)
const CENSER_Z = C + 12; // 30

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.20m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.60m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'sunken_stairwell_mouth',
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID,
    grade: GRADE,
    plate: PLATE,
  }),
  floors: Object.freeze([0, STORY1_M]),
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  furnitureZones: Object.freeze([]),
  stairwell: Object.freeze({
    x: STAIR_X,
    z: STAIR_Z_START,
    width: STAIR_W,
    run: STAIR_RUN,
    treads: STAIR_TREADS,
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  footprintMeters: Object.freeze([
    +((B - A) * VS).toFixed(4),
    +((D - C) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sunken_crypt_vestibule_0f',
      name: '底层沉降地宫石阶井口前厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'crypt_vestibule',
      walkable: true,
    }),
    Object.freeze({
      id: 'overgrown_reliquary_terrace_1f',
      name: '上层覆苔挡墙露台与圣龛巡廊',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'ruin_terrace',
      walkable: true,
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  roomType: 'sunken_stairwell_mouth',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_crypt_south_portal',
      role: 'sunken_stairwell_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 12) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_waystone_crystal',
      role: 'waystone_resonance_control',
      part: WAYSTONE_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WAYSTONE_X), y: 0, z: toLocalZ(D + 10) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WAYSTONE_X), y: 0, z: toLocalZ(D + 4) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WAYSTONE_X), y: 0, z: toLocalZ(D + 14) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_reliquary_censer',
      role: 'crypt_censer_control',
      part: CENSER_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CENSER_X), y: STORY1_M, z: toLocalZ(CENSER_Z + 10) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CENSER_X), y: STORY1_M, z: toLocalZ(CENSER_Z + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CENSER_X), y: STORY1_M, z: toLocalZ(CENSER_Z + 14) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_sentinel_hearth',
      role: 'sentinel_watch_hearth',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(88), y: 0, z: toLocalZ(34) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(88), y: 0, z: toLocalZ(26) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(88), y: 0, z: toLocalZ(38) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WAYSTONE_KEY,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(WAYSTONE_X), toLocalY(WAYSTONE_Y), toLocalZ(WAYSTONE_Z)]),
    amplitude: 3.1416,
    speed: 0.48,
  }),
  Object.freeze({
    node: CENSER_KEY,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(CENSER_X), toLocalY(CENSER_Y + 4), toLocalZ(CENSER_Z)]),
    amplitude: 0.14,
    speed: 0.72,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_sunken_stairwell_portal',
      kind: 'door',
      socket: 'sock_crypt_south_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(15), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'control_waystone_crystal',
      kind: 'control',
      socket: 'sock_waystone_crystal',
      at: Object.freeze([toLocalX(WAYSTONE_X), toLocalY(WAYSTONE_Y), toLocalZ(WAYSTONE_Z)]),
      node: WAYSTONE_KEY,
    }),
    Object.freeze({
      id: 'control_crypt_censer',
      kind: 'control',
      socket: 'sock_reliquary_censer',
      at: Object.freeze([toLocalX(CENSER_X), toLocalY(CENSER_Y), toLocalZ(CENSER_Z)]),
      node: CENSER_KEY,
    }),
    Object.freeze({
      id: 'station_sentinel_hearth',
      kind: 'station',
      domain: 'camp_hearth',
      socket: 'sock_sentinel_hearth',
      at: Object.freeze([toLocalX(88), 0.7, toLocalZ(26)]),
    }),
    Object.freeze({
      id: 'text_crypt_stele',
      kind: 'text',
      socket: 'sock_crypt_south_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 5), toLocalZ(D + 2)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'sunken_stairwell_mouth',
  name: '沉降地宫石阶井口遗迹',
  nameEn: 'Overgrown Subterranean Stairwell Mouth',
  lore: '风化青石与砂岩砌筑的初纪元沉降地宫石阶井口遗迹，南向巨石拱门两侧矗立苔藓残柱与夜间幽光火盆，中央宽阔青石阶梯贯通底层前厅与上层覆苔圣龛露台，拱顶旋转青铜引路晶石与幽蓝微光指引旅人。',
  category: 'building',
  domain: 'biomes',
  polityId: 'neutral_ancient_ruins',
  buildingRole: 'sunken_stairwell_mouth',
  massingTopology: 'sunken_crypt_portal',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'biomes',
    'ancient_ruins',
    'crypt',
    'stairwell',
    'p3b10',
  ]),
});

function carveCryptLancetZ(g, cx, y0, wallZ, halfW, totalH, trimCol, outDir) {
  const zMin = outDir > 0 ? wallZ - 4 : wallZ - 1;
  const zMax = outDir > 0 ? wallZ + 1 : wallZ + 4;
  g.clearBox(cx - halfW, y0, zMin, cx + halfW, y0 + totalH, zMax);
  const sZ0 = outDir > 0 ? wallZ - 1 : wallZ - 2;
  const sZ1 = outDir > 0 ? wallZ + 2 : wallZ + 1;
  g.box(cx - halfW - 1, y0 - 1, sZ0, cx + halfW + 1, y0, sZ1, trimCol);
  g.box(cx - halfW - 1, y0 + totalH + 1, sZ0, cx + halfW + 1, y0 + totalH + 2, sZ1, trimCol);
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW - 1, y0 + totalH, wallZ + 1, trimCol);
  g.box(cx + halfW + 1, y0, wallZ - 1, cx + halfW + 1, y0 + totalH, wallZ + 1, trimCol);
}

function carveCryptLancetX(g, cz, y0, wallX, halfW, totalH, trimCol, outDir) {
  const xMin = outDir > 0 ? wallX - 4 : wallX - 1;
  const xMax = outDir > 0 ? wallX + 1 : wallX + 4;
  g.clearBox(xMin, y0, cz - halfW, xMax, y0 + totalH, cz + halfW);
  const sX0 = outDir > 0 ? wallX - 1 : wallX - 2;
  const sX1 = outDir > 0 ? wallX + 2 : wallX + 1;
  g.box(sX0, y0 - 1, cz - halfW - 1, sX1, y0, cz + halfW + 1, trimCol);
  g.box(sX0, y0 + totalH + 1, cz - halfW - 1, sX1, y0 + totalH + 2, cz + halfW + 1, trimCol);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y0 + totalH, cz - halfW - 1, trimCol);
  g.box(wallX - 1, y0, cz + halfW + 1, wallX + 1, y0 + totalH, cz + halfW + 1, trimCol);
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  // Overgrown bluestone, weathered sandstone & verdigris-bronze ruin palette
  const bluestoneDark = paint('ashlar', 0x454e52);
  const bluestoneMid = paint('ashlar', 0x5c666b);
  const sandstone = paint('ashlar', 0x9b9282);
  const sandstonePale = paint('ashlar', 0xbab09d);
  const mossDark = paint('thatch', 0x3f6b3a);
  const mossBright = paint('thatch', 0x5d8d4a);
  const bronzeVerdigris = paint('metal', 0x4d8272);
  const ironDark = paint('metal', 0x33373f);
  const emberGlow = 0xff9a44;
  const waystoneGlow = 0x7ef2d4;

  // =========================================================================
  // 1. GROUND SLAB (gy = 0) & MONUMENTAL RUIN ENCLOSURE WALLS
  // =========================================================================
  // Flush dark bluestone ground slab strictly at gy = 0
  g.box(A - 2, 0, C - 2, B + 2, 0, D + 7, bluestoneDark);
  g.box(A + 3, 0, C + 3, B - 3, 0, D - 3, bluestoneMid);

  // Monumental stone perimeter walls (4 voxels = 0.40m thick) from gy = 1..PLATE
  g.box(A, 1, C, B, PLATE, C + 3, sandstone);
  g.box(A, 1, D - 3, B, PLATE, D, sandstone);
  g.box(A, 1, C, A + 3, PLATE, D, sandstone);
  g.box(B - 3, 1, C, B, PLATE, D, sandstone);

  // Heavy bluestone lower retaining dado (gy = 1..10) & stepped counterfort buttresses
  g.box(A - 1, 1, C - 1, B + 1, 10, C, bluestoneDark);
  g.box(A - 1, 1, D, B + 1, 10, D + 1, bluestoneDark);
  g.box(A - 1, 1, C - 1, A, 10, D + 1, bluestoneDark);
  g.box(B, 1, C - 1, B + 1, 10, D + 1, bluestoneDark);

  for (const bx of [A, 38, 82, B]) {
    g.box(bx - 2, 1, D, bx + 2, FLOOR2, D + 2, bluestoneMid);
    g.box(bx - 1, FLOOR2 + 1, D, bx + 1, PLATE - 2, D + 1, sandstonePale);
    g.box(bx - 2, 1, C - 2, bx + 2, FLOOR2, C, bluestoneMid);
    g.box(bx - 1, FLOOR2 + 1, C - 1, bx + 1, PLATE - 2, C, sandstonePale);
  }
  for (const bz of [C + 8, MID_Z, D - 8]) {
    g.box(A - 2, 1, bz - 2, A, FLOOR2, bz + 2, bluestoneMid);
    g.box(B, 1, bz - 2, B + 2, FLOOR2, bz + 2, bluestoneMid);
  }

  // Clear Floor 0 sunken crypt vestibule & Floor 1 upper terrace gallery cleanly
  g.clearBox(A + 4, 1, C + 4, B - 4, FLOOR2 - 2, D - 4);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE - 1, D - 4);

  // Floor 1 upper retaining terrace stone deck at gy = FLOOR2 - 1..FLOOR2 (open air at FLOOR2 + 1)
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D - 3, bluestoneMid);

  // =========================================================================
  // 2. GRAND CENTRAL CONTINUOUS 32-STEP BLUESTONE STAIRCASE (FLOOR 0 -> 1)
  // =========================================================================
  // Carve generous central stairwell opening through upper terrace slab
  g.clearBox(STAIR_X - 1, FLOOR2 - 2, 44, STAIR_X + STAIR_W + 1, FLOOR2 + 2, STAIR_Z_START + 4);

  // Build continuous solid 32-step bluestone crypt staircase ascending South->North
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s; // 1..32 (top tread flush with FLOOR2 = 32)
    const sz = STAIR_Z_START - s * STAIR_RUN; // 77 down to 46
    const treadCol = s % 2 === 0 ? bluestoneMid : shadeColorHex(0x5c666b, 0.88);
    g.box(STAIR_X, 1, sz, STAIR_X + STAIR_W - 1, sy, sz, treadCol);
  }
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.clearBox(STAIR_X, sy + 1, sz, STAIR_X + STAIR_W - 1, Math.min(PLATE - 2, sy + 28), sz);
  }
  // Low weathered stone balustrades seated solidly on uncut upper terrace slab (leaving North/South open)
  g.box(STAIR_X - 2, FLOOR2 + 1, 46, STAIR_X - 2, FLOOR2 + 7, STAIR_Z_START + 5, sandstonePale);
  g.box(STAIR_X + STAIR_W + 2, FLOOR2 + 1, 46, STAIR_X + STAIR_W + 2, FLOOR2 + 7, STAIR_Z_START + 5, sandstonePale);

  // =========================================================================
  // 3. SOUTH MEGALITHIC ARCH PORTAL, MOSSY PYLONS & NIGHT-GLOW BRAZIERS
  // =========================================================================
  const doorHalf = Math.floor(DOOR_W / 2); // 12 (gx = 48..72)
  const doorStraight = 18;
  const doorArchR = doorHalf; // 12 -> 18 + 12 = 30
  for (let dx = -doorHalf; dx <= doorHalf; dx += 1) {
    const ah = doorStraight + Math.floor(Math.sqrt(Math.max(0, doorArchR * doorArchR - dx * dx)));
    g.clearBox(MID + dx, 1, D - 4, MID + dx, ah, D + 7);
  }
  // Projecting weathered gatehouse pylons flanking the South portal
  for (const px of [43, 77]) {
    g.box(px - 4, 1, D, px + 4, 34, D + 6, sandstone);
    g.box(px - 5, 1, D + 1, px + 5, 8, D + 7, bluestoneDark);
    g.box(px - 4, 34, D, px + 4, 36, D + 6, mossBright);
    // Verdigris-bronze night-glow fire brazier pedestal on each pylon front
    g.box(px - 2, 9, D + 5, px + 2, 13, D + 7, bronzeVerdigris, 'metal');
    g.box(px - 1, 14, D + 5, px + 1, 15, D + 7, emberGlow, 'emissive_lamp');
  }
  // Monumental sandstone arch voussoirs & verdigris-bronze waystone keystone
  for (let dx = -doorHalf - 2; dx <= doorHalf + 2; dx += 1) {
    const ay = Math.round(Math.sqrt(Math.max(0, (doorArchR + 2) * (doorArchR + 2) - dx * dx)));
    const isKey = Math.abs(dx) <= 2;
    g.box(MID + dx, doorStraight + ay, D, MID + dx, doorStraight + ay + 2, D + 3, isKey ? bronzeVerdigris : sandstonePale);
  }
  // Arcane teal-jade waystone crystal accent inside portal keystone
  g.box(MID - 1, doorStraight + doorArchR + 2, D + 3, MID + 1, doorStraight + doorArchR + 3, D + 4, waystoneGlow, 'emissive_lamp');

  // Dry-carved bluestone seepage drainage trough in SW vestibule (ZERO baked water voxels!)
  g.box(24, 1, 86, 40, 5, 96, bluestoneDark);
  g.clearBox(26, 2, 88, 38, 6, 94);

  // =========================================================================
  // 4. WEATHERED RUIN CROWN, BROKEN OBELISK FINIALS & NORTHEAST SENTINEL FLUE
  // =========================================================================
  // Open-sky ruined upper terrace cornice with jagged moss-capped walls & broken corner columns
  g.box(A - 1, PLATE - 2, C - 1, B + 1, PLATE, C + 3, sandstonePale);
  g.box(A - 1, PLATE - 2, D - 3, B + 1, PLATE, D + 1, sandstonePale);
  g.box(A - 1, PLATE - 2, C - 1, A + 3, PLATE, D + 1, sandstonePale);
  g.box(B - 3, PLATE - 2, C - 1, B + 1, PLATE, D + 1, sandstonePale);

  // Broken mossy corner obelisk spires (asymmetric ruin silhouette)
  g.box(A, PLATE + 1, C, A + 6, PLATE + 16, C + 6, sandstone);
  g.box(A, PLATE + 17, C, A + 6, PLATE + 18, C + 6, mossBright);
  g.box(B - 6, PLATE + 1, C, B, PLATE + 12, C + 6, sandstone);
  g.box(B - 6, PLATE + 13, C, B, PLATE + 14, C + 6, mossDark);
  g.box(A, PLATE + 1, D - 6, A + 6, PLATE + 10, D, sandstone);
  g.box(A, PLATE + 11, D - 6, A + 6, PLATE + 12, D, mossBright);
  g.box(B - 6, PLATE + 1, D - 6, B, PLATE + 14, D, sandstone);
  g.box(B - 6, PLATE + 15, D - 6, B, PLATE + 16, D, mossDark);

  // Moss cascades along upper wall crests
  g.box(A + 10, PLATE + 1, D - 2, A + 26, PLATE + 2, D, mossBright);
  g.box(B - 26, PLATE + 1, D - 2, B - 10, PLATE + 2, D, mossDark);
  g.box(A, PLATE + 1, 40, A + 2, PLATE + 2, 80, mossBright);
  g.box(B - 2, PLATE + 1, 44, B, PLATE + 2, 78, mossDark);

  // Northeast sentinel watch-hearth chimney with continuous hollow vertical through-flue
  g.box(84, 0, C - 4, 94, FLOOR2 + 4, C + 2, bluestoneDark);
  g.box(85, FLOOR2 + 5, C - 3, 93, PLATE + 16, C + 1, bluestoneMid);
  g.box(84, PLATE + 16, C - 4, 94, PLATE + 18, C + 2, sandstonePale);
  g.clearBox(87, 6, C - 2, 91, PLATE + 20, C);

  // Subtle arcane alcove glow lanterns on upper reliquary North wall
  for (const lx of [44, 76]) {
    g.box(lx, FLOOR2 + 12, C + 4, lx + 1, FLOOR2 + 15, C + 5, waystoneGlow, 'emissive_lamp');
    g.box(lx - 1, FLOOR2 + 16, C + 4, lx + 2, FLOOR2 + 16, C + 6, bronzeVerdigris, 'metal');
  }

  // =========================================================================
  // 5. RECESSED LEADED CRYPT LANCET WINDOWS (8 GLASS PANES, ZERO IN PASSAGE)
  // =========================================================================
  for (const wx of [30, 90]) {
    carveCryptLancetZ(g, wx, FLOOR2 + 10, D, 2, 14, sandstonePale, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 17), toLocalZ(D - 1)]),
      size: Object.freeze([+(3.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7ea8b4,
      opacity: 0.42,
    }));
    carveCryptLancetZ(g, wx, FLOOR2 + 10, C, 2, 14, sandstonePale, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 17), toLocalZ(C + 1)]),
      size: Object.freeze([+(3.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0x7ea8b4,
      opacity: 0.42,
    }));
  }
  for (const wz of [38, 84]) {
    carveCryptLancetX(g, wz, FLOOR2 + 10, A, 2, 14, sandstonePale, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(FLOOR2 + 17), toLocalZ(wz)]),
      size: Object.freeze([+(3.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x7ea8b4,
      opacity: 0.42,
    }));
    carveCryptLancetX(g, wz, FLOOR2 + 10, B, 2, 14, sandstonePale, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + 17), toLocalZ(wz)]),
      size: Object.freeze([+(3.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x7ea8b4,
      opacity: 0.42,
    }));
  }

  // =========================================================================
  // 6. TWO NAMED MOVABLE CHILD SUBMESHES (`WAYSTONE_KEY` & `CENSER_KEY`)
  // =========================================================================
  // Submesh 1: `sunken_waystone_crystal` (rotating bronze & jade waystone atop South portal)
  // Static grounded stone plinth & bronze collar atop South portal keystone (gy = 33..36)
  g.box(WAYSTONE_X - 2, 33, D, WAYSTONE_X + 2, 36, WAYSTONE_Z + 1, bronzeVerdigris, 'metal');
  // Movable rotating waystone spindle & arcane jade crystal (`WAYSTONE_KEY`)
  g.box(WAYSTONE_X, 36, WAYSTONE_Z, WAYSTONE_X, 38, WAYSTONE_Z, bronzeVerdigris, WAYSTONE_KEY);
  g.box(WAYSTONE_X - 1, 38, WAYSTONE_Z - 1, WAYSTONE_X + 1, 42, WAYSTONE_Z + 1, waystoneGlow, WAYSTONE_KEY);
  g.box(WAYSTONE_X, 43, WAYSTONE_Z, WAYSTONE_X, 44, WAYSTONE_Z, bronzeVerdigris, WAYSTONE_KEY);

  // Submesh 2: `sunken_crypt_censer` (swinging verdigris-bronze funerary censer over 2F reliquary)
  // Static cantilevered iron bracket projecting from North reliquary wall at gy = CENSER_Y + 4..5
  g.box(CENSER_X - 1, CENSER_Y + 4, C + 2, CENSER_X + 1, CENSER_Y + 5, CENSER_Z + 1, ironDark, 'metal');
  // Movable bronze censer chain & glowing bowl (`CENSER_KEY`)
  g.box(CENSER_X, CENSER_Y, CENSER_Z, CENSER_X, CENSER_Y + 4, CENSER_Z, ironDark, CENSER_KEY);
  g.box(CENSER_X - 2, CENSER_Y - 2, CENSER_Z - 2, CENSER_X + 2, CENSER_Y, CENSER_Z + 2, bronzeVerdigris, CENSER_KEY);
  g.box(CENSER_X - 1, CENSER_Y, CENSER_Z - 1, CENSER_X + 1, CENSER_Y + 1, CENSER_Z + 1, emberGlow, CENSER_KEY);

  // =========================================================================
  // 7. PHYSICALLY BRACKETED WEATHERED SANCTUARY BANNERS (4 CLOTH PARTS)
  // =========================================================================
  // South (+Z = D + 3) bronze crossbars on solid upper piers at gx = 43, 77 (clear of lancets)
  for (const bx of [43, 77]) {
    g.box(bx - 4, PLATE - 4, D + 3, bx + 4, PLATE - 3, D + 3, bronzeVerdigris, 'metal');
    g.box(bx - 3, PLATE - 4, D, bx - 3, PLATE - 3, D + 3, bronzeVerdigris, 'metal');
    g.box(bx + 3, PLATE - 4, D, bx + 3, PLATE - 3, D + 3, bronzeVerdigris, 'metal');
  }
  // West (-X = A - 3) & East (+X = B + 3) bronze crossbars on solid central piers at gz = MID_Z(61)
  g.box(A - 3, PLATE - 4, MID_Z - 4, A - 3, PLATE - 3, MID_Z + 4, bronzeVerdigris, 'metal');
  g.box(A - 3, PLATE - 4, MID_Z - 3, A, PLATE - 3, MID_Z - 3, bronzeVerdigris, 'metal');
  g.box(A - 3, PLATE - 4, MID_Z + 3, A, PLATE - 3, MID_Z + 3, bronzeVerdigris, 'metal');

  g.box(B + 3, PLATE - 4, MID_Z - 4, B + 3, PLATE - 3, MID_Z + 4, bronzeVerdigris, 'metal');
  g.box(B, PLATE - 4, MID_Z - 3, B + 3, PLATE - 3, MID_Z - 3, bronzeVerdigris, 'metal');
  g.box(B, PLATE - 4, MID_Z + 3, B + 3, PLATE - 3, MID_Z + 3, bronzeVerdigris, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(43), toLocalY(PLATE - 4), toLocalZ(D + 3)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7b2c32,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(77), toLocalY(PLATE - 4), toLocalZ(D + 3)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x3b6e64,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - 3), toLocalY(PLATE - 4), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x7b2c32,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 3), toLocalY(PLATE - 4), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x3b6e64,
      pin: 'top',
      amplitude: 0.11,
      phase: 3.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.18,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === WAYSTONE_KEY || buf.materialKey === CENSER_KEY)) {
        buf.name = buf.materialKey;
        let child = handle.object3D.children.find((c) => c?.name === buf.materialKey);
        if (!child) {
          child = { name: buf.materialKey, buffers: [buf], children: [] };
          handle.object3D.children.push(child);
        } else if (!child.geometry && !Array.isArray(child.buffers)) {
          child.buffers = [buf];
        }
      }
    }
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const ch of (this.children || [])) {
          if (ch?.name === targetName) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return null;
      };
    }
  }

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
