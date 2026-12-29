import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 8) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};

export const entryId = 'c9_dws_enc_warden_refuge_sanctum';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 200;
const H = 224;
const D = 184;

const A = 28;
const B = 172;
const C = 28;
const D_WALL = 156;
const MID_X = 100;
const MID_Z = 92;

const FLOOR_Y = 20;
const MID_Y = 74;
const PLATE = 126;

const PALETTE = Object.freeze({
  basaltDark: qPaint('ashlar', 0x2d3238, 8),
  basaltMid: qPaint('ashlar', 0x414852, 8),
  limestoneDark: qPaint('ashlar', 0x7a8085, 8),
  limestoneMid: qPaint('ashlar', 0xa4abb0, 8),
  limestoneLight: qPaint('ashlar', 0xcbd1d6, 8),
  limestoneIvory: qPaint('ashlar', 0xe3e7ea, 8),
  slateBlueDark: qPaint('tile', 0x22334a, 8),
  slateBlueMid: qPaint('tile', 0x314a6b, 8),
  slateBlueLight: qPaint('tile', 0x46668f, 8),
  ironDark: qPaint('metal', 0x24282e, 8),
  gildedGold: qPaint('metal', 0xd4a843, 8),
  bronzeDark: qPaint('metal', 0x6b5228, 8),
  timberDark: qPaint('timber', 0x4f3824, 8),
  timberWarm: qPaint('timber', 0x7a5738, 8),
  linenCot: qPaint('silk', 0xdad5c5, 8),
  bannerBlue: 0x24477a,
  bannerGold: 0xd9ae48,
  tapestryCream: 0xd4cbb4,
  lampWarmGold: 0xffd27a,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_Y,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'warden_refuge_sanctum',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  style: 'deepwell_secret_twin_tower_fortress_sanctum',
  features: Object.freeze([
    'two_tier_limestone_and_basalt_plinth_buttresses_and_stairs_grounded_to_gy0',
    'front_double_tier_arched_portico_and_warden_emblem_relief_gable',
    'twin_corner_fortress_towers_with_patrol_parapets_and_slate_pyramidal_caps',
    'steep_deep_blue_slate_roof_with_gilded_star_crown_daylight_spire',
    'warden_blue_and_gold_long_banners_and_refuge_tapestries',
    'two_tier_arched_iron_mullion_pass_through_real_glass_lancets',
    'story0_refuge_infirmary_rest_hall_and_interior_stone_staircase',
    'story1_warden_tactical_council_chamber_map_table_and_weapon_racks',
    'warm_gold_sanctum_chandeliers_and_wall_sconces',
  ]),
});

export const interiorMeta = Object.freeze({
  id: entryId,
  stories: 2,
  storyHeightsMeters: Object.freeze([
    +((MID_Y - FLOOR_Y) * VS).toFixed(4),
    +((PLATE - MID_Y) * VS).toFixed(4),
  ]),
  floorElevationMeters: Object.freeze([
    +((FLOOR_Y - GRADE) * VS).toFixed(4),
    +((MID_Y - GRADE) * VS).toFixed(4),
  ]),
  plan: facadePlan,
  rooms: Object.freeze([
    Object.freeze({
      id: 'warden_refuge_infirmary_hall',
      name: 'Warden Refuge Infirmary and Rest Hall',
      story: 0,
      boundsCells: Object.freeze({
        minX: A + 5,
        maxX: B - 5,
        minY: FLOOR_Y + 1,
        maxY: MID_Y - 3,
        minZ: C + 5,
        maxZ: D_WALL - 5,
      }),
      walkable: true,
    }),
    Object.freeze({
      id: 'warden_tactical_council_chamber',
      name: 'Warden Tactical Council Chamber',
      story: 1,
      boundsCells: Object.freeze({
        minX: A + 5,
        maxX: B - 5,
        minY: MID_Y + 1,
        maxY: PLATE - 3,
        minZ: C + 5,
        maxZ: D_WALL - 5,
      }),
      walkable: true,
    }),
  ]),
});

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const dimX = g.dimX;
  const dimY = g.dimY;
  const dimZ = g.dimZ;
  const strideZ = dimX * dimY;
  for (let z = 0; z < dimZ; z++) {
    const zOff = z * strideZ;
    for (let y = 0; y < dimY; y++) {
      const yOff = zOff + y * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[yOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function shiftHandleY(handle, shiftY) {
  if (!handle || !handle.object3D || !Array.isArray(handle.object3D.buffers)) return handle;
  const touchedBounds = new Set();
  const shiftBox = (box) => {
    if (!box || touchedBounds.has(box)) return;
    touchedBounds.add(box);
    if (box.min && typeof box.min.y === 'number') {
      box.min.y = +(box.min.y + shiftY).toFixed(6);
    }
    if (box.max && typeof box.max.y === 'number') {
      box.max.y = +(box.max.y + shiftY).toFixed(6);
    }
  };
  for (const buf of handle.object3D.buffers) {
    const pos = buf && buf.positions;
    if (pos) {
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shiftY;
      }
    }
    if (buf && buf.bounds) shiftBox(buf.bounds);
  }
  if (handle.object3D.bounds) shiftBox(handle.object3D.bounds);
  if (handle.bounds) shiftBox(handle.bounds);
  handle.groundOffsetY = 0;
  return handle;
}

function buildSanctumLamp(g, cx, cy, cz) {
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 1, cz + 2, PALETTE.gildedGold, 'brass');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PALETTE.gildedGold, 'brass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 4, cz + dz, PALETTE.ironDark, 'iron');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, PALETTE.lampWarmGold, 'emissive_rune');
}

function buildChandelier(g, cx, topY, cz) {
  g.box(cx, topY - 12, cz, cx, topY, cz, PALETTE.ironDark, 'iron');
  g.box(cx - 8, topY - 13, cz - 8, cx + 8, topY - 11, cz + 8, PALETTE.gildedGold, 'brass');
  g.clear(cx - 6, topY - 13, cz - 6, cx + 6, topY - 11, cz + 6);
  for (const [dx, dz] of [
    [-7, 0],
    [7, 0],
    [0, -7],
    [0, 7],
  ]) {
    g.box(cx + dx - 1, topY - 11, cz + dz - 1, cx + dx + 1, topY - 8, cz + dz + 1, PALETTE.lampWarmGold, 'emissive_rune');
  }
}

function carveLancetWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 6, wx + halfW, wy + halfH, wz + 6);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, PALETTE.limestoneIvory, 'ashlar');
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, PALETTE.basaltMid, 'stone');
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, PALETTE.limestoneIvory, 'ashlar');
  g.box(wx - halfW, wy + halfH + 3, wz + outDir * 2, wx + halfW, wy + halfH + 5, wz + outDir * 5, PALETTE.gildedGold, 'brass');
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, PALETTE.limestoneLight, 'ashlar');
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, PALETTE.limestoneLight, 'ashlar');
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, PALETTE.ironDark, 'iron');
  g.box(wx - halfW, wy + 2, wz - 1, wx + halfW, wy + 2, wz + 1, PALETTE.ironDark, 'iron');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz + outDir * 3.5,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xdce8f7,
  });
}

function carveLancetWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 7, wy - halfH, wz - halfW, wx + 7, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, PALETTE.limestoneIvory, 'ashlar');
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, PALETTE.basaltMid, 'stone');
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, PALETTE.limestoneIvory, 'ashlar');
  g.box(wx + outDir * 2, wy + halfH + 3, wz - halfW, wx + outDir * 5, wy + halfH + 5, wz + halfW, PALETTE.gildedGold, 'brass');
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, PALETTE.limestoneLight, 'ashlar');
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, PALETTE.limestoneLight, 'ashlar');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, PALETTE.ironDark, 'iron');
  g.box(wx - 1, wy + 2, wz - halfW, wx + 1, wy + 2, wz + halfW, PALETTE.ironDark, 'iron');

  paneRecords.push({
    x: wx + outDir * 3.5,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xdce8f7,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  // 1. Two-Tier Basalt & Pale-Limestone Sanctum Plinth & Front/Rear Temple Steps (gy = 0)
  g.box(A - 8, 0, C - 8, B + 8, GRADE, D_WALL + 8, PALETTE.basaltDark, 'stone');
  g.box(A - 6, GRADE + 1, C - 6, B + 6, FLOOR_Y - 2, D_WALL + 6, PALETTE.basaltMid, 'stone');
  g.box(A - 7, FLOOR_Y - 2, C - 7, B + 7, FLOOR_Y, D_WALL + 7, PALETTE.limestoneIvory, 'ashlar');

  // Broad front temple steps & rear service steps grounded down to gy = 0
  for (let s = 0; s < 5; s++) {
    const syTop = FLOOR_Y - s * 4;
    const szF0 = D_WALL + 7 + s * 2;
    const szR1 = C - 7 - s * 2;
    const col = s % 2 === 0 ? PALETTE.limestoneLight : PALETTE.limestoneIvory;
    g.box(MID_X - 20, 0, szF0, MID_X + 20, Math.max(2, syTop), szF0 + 2, col, 'ashlar');
    g.box(MID_X - 14, 0, szR1 - 2, MID_X + 14, Math.max(2, syTop), szR1, col, 'ashlar');
  }
  // Flanking basalt stair cheek-walls grounded to gy = 0
  for (const side of [-1, 1]) {
    g.box(MID_X + side * 21 - 2, 0, D_WALL + 5, MID_X + side * 21 + 2, FLOOR_Y + 7, D_WALL + 16, PALETTE.basaltDark, 'stone');
    g.box(MID_X + side * 21 - 3, FLOOR_Y + 7, D_WALL + 4, MID_X + side * 21 + 3, FLOOR_Y + 8, D_WALL + 16, PALETTE.limestoneIvory, 'ashlar');
  }

  // 2. Two-Story Fortress Sanctum Masonry Shell (FLOOR_Y..PLATE, 4-voxel thick hollow walls)
  g.box(A, FLOOR_Y, C, B, PLATE, C + 3, PALETTE.limestoneMid, 'ashlar');
  g.box(A, FLOOR_Y, D_WALL - 3, B, PLATE, D_WALL, PALETTE.limestoneMid, 'ashlar');
  g.box(A, FLOOR_Y, C, A + 3, PLATE, D_WALL, PALETTE.limestoneMid, 'ashlar');
  g.box(B - 3, FLOOR_Y, C, B, PLATE, D_WALL, PALETTE.limestoneMid, 'ashlar');

  // Story 1 solid floor slab (MID_Y - 2..MID_Y)
  g.box(A + 3, MID_Y - 2, C + 3, B - 3, MID_Y, D_WALL - 3, PALETTE.limestoneDark, 'ashlar');
  g.box(A + 4, MID_Y, C + 4, B - 4, MID_Y, D_WALL - 4, PALETTE.limestoneLight, 'ashlar');

  // Dark basalt dado band, Story 1 stringcourse, and corbeled cornice moldings around all 4 facades
  for (const [bandY, bandH, bandCol, mat] of [
    [FLOOR_Y + 1, 6, PALETTE.basaltMid, 'stone'],
    [MID_Y - 2, 4, PALETTE.limestoneIvory, 'ashlar'],
    [MID_Y + 2, 2, PALETTE.gildedGold, 'brass'],
    [PLATE - 4, 4, PALETTE.limestoneIvory, 'ashlar'],
  ]) {
    g.box(A - 3, bandY, C - 3, B + 3, bandY + bandH - 1, C + 1, bandCol, mat);
    g.box(A - 3, bandY, D_WALL - 1, B + 3, bandY + bandH - 1, D_WALL + 3, bandCol, mat);
    g.box(A - 3, bandY, C - 3, A + 1, bandY + bandH - 1, D_WALL + 3, bandCol, mat);
    g.box(B - 1, bandY, C - 3, B + 3, bandY + bandH - 1, D_WALL + 3, bandCol, mat);
  }

  // Heavy 4-face Stepped Buttresses grounded to gy = 0
  const frontRearButtressXs = [A + 30, MID_X - 20, MID_X + 20, B - 30];
  for (const bx of frontRearButtressXs) {
    // Front buttress
    g.box(bx - 3, 0, D_WALL - 1, bx + 3, FLOOR_Y + 24, D_WALL + 6, PALETTE.basaltDark, 'stone');
    g.box(bx - 3, FLOOR_Y + 24, D_WALL - 1, bx + 3, MID_Y + 4, D_WALL + 5, PALETTE.limestoneLight, 'ashlar');
    g.box(bx - 2, MID_Y + 4, D_WALL - 1, bx + 2, PLATE - 2, D_WALL + 3, PALETTE.limestoneIvory, 'ashlar');
    // Rear buttress
    g.box(bx - 3, 0, C - 6, bx + 3, FLOOR_Y + 24, C + 1, PALETTE.basaltDark, 'stone');
    g.box(bx - 3, FLOOR_Y + 24, C - 5, bx + 3, MID_Y + 4, C + 1, PALETTE.limestoneLight, 'ashlar');
    g.box(bx - 2, MID_Y + 4, C - 3, bx + 2, PLATE - 2, C + 1, PALETTE.limestoneIvory, 'ashlar');
  }
  const sideButtressZs = [C + 28, C + 54, D_WALL - 54, D_WALL - 28];
  for (const bz of sideButtressZs) {
    // Left buttress
    g.box(A - 6, 0, bz - 3, A + 1, FLOOR_Y + 24, bz + 3, PALETTE.basaltDark, 'stone');
    g.box(A - 5, FLOOR_Y + 24, bz - 3, A + 1, MID_Y + 4, bz + 3, PALETTE.limestoneLight, 'ashlar');
    g.box(A - 3, MID_Y + 4, bz - 2, A + 1, PLATE - 2, bz + 2, PALETTE.limestoneIvory, 'ashlar');
    // Right buttress
    g.box(B - 1, 0, bz - 3, B + 6, FLOOR_Y + 24, bz + 3, PALETTE.basaltDark, 'stone');
    g.box(B - 1, FLOOR_Y + 24, bz - 3, B + 5, MID_Y + 4, bz + 3, PALETTE.limestoneLight, 'ashlar');
    g.box(B - 1, MID_Y + 4, bz - 2, B + 3, PLATE - 2, bz + 2, PALETTE.limestoneIvory, 'ashlar');
  }
  // Rear corner heavy stone piers grounded to gy = 0
  for (const cx of [A, B]) {
    g.box(cx - 5, 0, C - 5, cx + 5, FLOOR_Y + 20, C + 5, PALETTE.basaltDark, 'stone');
    g.box(cx - 4, FLOOR_Y + 20, C - 4, cx + 4, PLATE + 8, C + 4, PALETTE.limestoneIvory, 'ashlar');
  }

  // 3. Twin Front Fortress Towers (A-4..A+22 and B-22..B+4, D_WALL-24..D_WALL+4, grounded to gy = 0)
  const TOWER_TOP = PLATE + 30; // 156
  for (const [tx0, tx1] of [
    [A - 4, A + 22],
    [B - 22, B + 4],
  ]) {
    const tcx = Math.round((tx0 + tx1) * 0.5);
    const tz0 = D_WALL - 22;
    const tz1 = D_WALL + 4;
    const tcz = Math.round((tz0 + tz1) * 0.5);
    // Grounded basalt tower plinth
    g.box(tx0 - 2, 0, tz0 - 2, tx1 + 2, FLOOR_Y + 8, tz1 + 2, PALETTE.basaltDark, 'stone');
    // Main tower shaft (hollowed upper chamber)
    g.box(tx0, FLOOR_Y + 8, tz0, tx1, TOWER_TOP, tz1, PALETTE.limestoneMid, 'ashlar');
    g.clear(tx0 + 4, FLOOR_Y + 10, tz0 + 4, tx1 - 4, TOWER_TOP - 3, tz1 - 4);
    // Tower horizontal gilded & ivory stringcourses
    g.box(tx0 - 2, MID_Y - 2, tz0 - 2, tx1 + 2, MID_Y + 1, tz1 + 2, PALETTE.limestoneIvory, 'ashlar');
    g.box(tx0 - 2, PLATE - 2, tz0 - 2, tx1 + 2, PLATE + 1, tz1 + 2, PALETTE.gildedGold, 'brass');
    // Tower patrol parapet merlons
    g.box(tx0 - 2, TOWER_TOP, tz0 - 2, tx1 + 2, TOWER_TOP + 3, tz1 + 2, PALETTE.limestoneIvory, 'ashlar');
    for (let mx = tx0 - 2; mx <= tx1 + 2; mx += 6) {
      g.box(mx, TOWER_TOP + 3, tz1, mx + 3, TOWER_TOP + 7, tz1 + 2, PALETTE.limestoneLight, 'ashlar');
      g.box(mx, TOWER_TOP + 3, tz0 - 2, mx + 3, TOWER_TOP + 7, tz0, PALETTE.limestoneLight, 'ashlar');
    }
    for (let mz = tz0 - 2; mz <= tz1 + 2; mz += 6) {
      g.box(tx0 - 2, TOWER_TOP + 3, mz, tx0, TOWER_TOP + 7, mz + 3, PALETTE.limestoneLight, 'ashlar');
      g.box(tx1, TOWER_TOP + 3, mz, tx1 + 2, TOWER_TOP + 7, mz + 3, PALETTE.limestoneLight, 'ashlar');
    }
    // Steep dark-blue slate pyramidal tower cap (TOWER_TOP + 3..TOWER_TOP + 27)
    for (let s = 0; s <= 24; s++) {
      const r = Math.max(1, Math.round(13 * (1 - s / 25)));
      const col = s % 3 === 0 ? PALETTE.slateBlueDark : PALETTE.slateBlueMid;
      g.box(tcx - r, TOWER_TOP + 3 + s, tcz - r, tcx + r, TOWER_TOP + 4 + s, tcz + r, col, 'tile');
    }
    // Gilded tower finial
    g.box(tcx - 1, TOWER_TOP + 27, tcz - 1, tcx + 1, TOWER_TOP + 34, tcz + 1, PALETTE.gildedGold, 'brass');
  }

  // 4. Front Double-Tier Arched Stone Portico & Rear Portal using wallFrame + steppedPier + archRing
  // Story 0 Front Grand Arched Sanctum Portal
  const _frontStampRaw = wallFrame(g, 'front', D_WALL);
  const frontStamp = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _frontStampRaw(u0, v0, d0, u1, v1, d1, color, key);
  const DOOR_HW = 13;
  const DOOR_SPRING = FLOOR_Y + 28;
  g.clear(MID_X - DOOR_HW, FLOOR_Y + 1, D_WALL - 5, MID_X + DOOR_HW, DOOR_SPRING + DOOR_HW, D_WALL + 5);
  steppedPier(frontStamp, {
    center: MID_X - DOOR_HW - 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.limestoneLight,
    trim: PALETTE.limestoneIvory,
  });
  steppedPier(frontStamp, {
    center: MID_X + DOOR_HW + 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.limestoneLight,
    trim: PALETTE.limestoneIvory,
  });
  archRing(frontStamp, {
    center: MID_X,
    spring: DOOR_SPRING,
    radius: DOOR_HW,
    thickness: 4,
    depth: 5,
    stone: PALETTE.limestoneIvory,
    joint: PALETTE.basaltMid,
    key: PALETTE.gildedGold,
  });

  // Story 1 Front Upper Arched Loggia Arch directly above the portal
  const LOGGIA_HW = 11;
  const LOGGIA_SPRING = MID_Y + 26;
  steppedPier(frontStamp, {
    center: MID_X - LOGGIA_HW - 2,
    base: MID_Y + 2,
    spring: LOGGIA_SPRING,
    half: 2,
    stone: PALETTE.limestoneLight,
    trim: PALETTE.limestoneIvory,
  });
  steppedPier(frontStamp, {
    center: MID_X + LOGGIA_HW + 2,
    base: MID_Y + 2,
    spring: LOGGIA_SPRING,
    half: 2,
    stone: PALETTE.limestoneLight,
    trim: PALETTE.limestoneIvory,
  });
  archRing(frontStamp, {
    center: MID_X,
    spring: LOGGIA_SPRING,
    radius: LOGGIA_HW,
    thickness: 4,
    depth: 4,
    stone: PALETTE.limestoneIvory,
    joint: PALETTE.slateBlueLight,
    key: PALETTE.gildedGold,
  });
  // Stone balustrade across Story 1 loggia sill
  g.box(MID_X - LOGGIA_HW, MID_Y + 1, D_WALL, MID_X + LOGGIA_HW, MID_Y + 7, D_WALL + 3, PALETTE.limestoneIvory, 'ashlar');

  // Rear Arched Service Portal
  const _rearStampRaw = wallFrame(g, 'rear', C);
  const rearStamp = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _rearStampRaw(u0, v0, d0, u1, v1, d1, color, key);
  const RDOOR_HW = 9;
  const RDOOR_SPRING = FLOOR_Y + 24;
  g.clear(MID_X - RDOOR_HW, FLOOR_Y + 1, C - 5, MID_X + RDOOR_HW, RDOOR_SPRING + RDOOR_HW, C + 5);
  steppedPier(rearStamp, {
    center: MID_X - RDOOR_HW - 2,
    base: FLOOR_Y,
    spring: RDOOR_SPRING,
    half: 2,
    stone: PALETTE.limestoneLight,
    trim: PALETTE.limestoneIvory,
  });
  steppedPier(rearStamp, {
    center: MID_X + RDOOR_HW + 2,
    base: FLOOR_Y,
    spring: RDOOR_SPRING,
    half: 2,
    stone: PALETTE.limestoneLight,
    trim: PALETTE.limestoneIvory,
  });
  archRing(rearStamp, {
    center: MID_X,
    spring: RDOOR_SPRING,
    radius: RDOOR_HW,
    thickness: 3,
    depth: 4,
    stone: PALETTE.limestoneIvory,
    joint: PALETTE.basaltMid,
    key: PALETTE.gildedGold,
  });

  // 5. Two-Tier Arched Iron-Mullion Pass-Through Real Glass Windows on All 4 Facades (28 wall panes)
  const S0_WY = FLOOR_Y + 27;
  const S1_WY = MID_Y + 26;
  // Front facade: 2 Story-0 tower lancets + 2 Story-1 tower lancets + 2 Story-0 nave + 3 Story-1 nave/loggia = 9
  carveLancetWindowZ(g, A + 9, S0_WY, D_WALL + 4, 4, 11, 1, paneRecords);
  carveLancetWindowZ(g, B - 9, S0_WY, D_WALL + 4, 4, 11, 1, paneRecords);
  carveLancetWindowZ(g, A + 9, S1_WY, D_WALL + 4, 4, 11, 1, paneRecords);
  carveLancetWindowZ(g, B - 9, S1_WY, D_WALL + 4, 4, 11, 1, paneRecords);
  carveLancetWindowZ(g, MID_X - 31, S0_WY, D_WALL, 4, 10, 1, paneRecords);
  carveLancetWindowZ(g, MID_X + 31, S0_WY, D_WALL, 4, 10, 1, paneRecords);
  carveLancetWindowZ(g, MID_X - 31, S1_WY, D_WALL, 4, 10, 1, paneRecords);
  carveLancetWindowZ(g, MID_X, S1_WY + 1, D_WALL, 6, 11, 1, paneRecords);
  carveLancetWindowZ(g, MID_X + 31, S1_WY, D_WALL, 4, 10, 1, paneRecords);
  // Rear facade: 2 Story-0 + 3 Story-1 + 2 outer Story-0 = 7
  carveLancetWindowZ(g, A + 15, S0_WY, C, 4, 10, -1, paneRecords);
  carveLancetWindowZ(g, MID_X - 31, S0_WY, C, 4, 10, -1, paneRecords);
  carveLancetWindowZ(g, MID_X + 31, S0_WY, C, 4, 10, -1, paneRecords);
  carveLancetWindowZ(g, B - 15, S0_WY, C, 4, 10, -1, paneRecords);
  carveLancetWindowZ(g, MID_X - 31, S1_WY, C, 4, 10, -1, paneRecords);
  carveLancetWindowZ(g, MID_X, S1_WY, C, 6, 11, -1, paneRecords);
  carveLancetWindowZ(g, MID_X + 31, S1_WY, C, 4, 10, -1, paneRecords);
  // Left facade: 3 Story-0 + 3 Story-1 = 6
  for (const wz of [C + 41, MID_Z, D_WALL - 41]) {
    carveLancetWindowX(g, A, S0_WY, wz, 5, 11, -1, paneRecords);
    carveLancetWindowX(g, A, S1_WY, wz, 5, 11, -1, paneRecords);
  }
  // Right facade: 3 Story-0 + 3 Story-1 = 6
  for (const wz of [C + 41, MID_Z, D_WALL - 41]) {
    carveLancetWindowX(g, B, S0_WY, wz, 5, 11, 1, paneRecords);
    carveLancetWindowX(g, B, S1_WY, wz, 5, 11, 1, paneRecords);
  }

  // 6. Patrol Parapets, Steep Deep-Blue Slate Roof, Warden Emblem Gable & Gilded Star-Crown Spire
  // Crenelated patrol parapets along left (A) & right (B) eaves (PLATE..PLATE + 9)
  g.box(A - 2, PLATE, C, A + 2, PLATE + 5, D_WALL - 22, PALETTE.limestoneLight, 'ashlar');
  g.box(B - 2, PLATE, C, B + 2, PLATE + 5, D_WALL - 22, PALETTE.limestoneLight, 'ashlar');
  for (let mz = C + 2; mz <= D_WALL - 26; mz += 8) {
    g.box(A - 2, PLATE + 5, mz, A + 1, PLATE + 9, mz + 4, PALETTE.limestoneIvory, 'ashlar');
    g.box(B - 1, PLATE + 5, mz, B + 2, PLATE + 9, mz + 4, PALETTE.limestoneIvory, 'ashlar');
  }

  // Steep Deep-Blue Slate Pitched Roof over Main Nave (ridge running along Z, PLATE..PLATE + 42)
  const ROOF_HALF_X = Math.floor((B - A) * 0.5) - 2; // 70
  const ROOF_H = 42;
  for (let step = 0; step <= ROOF_H; step++) {
    const ry = PLATE + step;
    const hx = Math.max(4, Math.round(ROOF_HALF_X * (1 - step / (ROOF_H + 2))));
    const col = step % 3 === 0 ? PALETTE.slateBlueDark : step % 3 === 1 ? PALETTE.slateBlueMid : PALETTE.slateBlueLight;
    // Roof shell sloping along X, running from C - 4 to D_WALL + 2
    g.box(MID_X - hx, ry, C - 4, MID_X + hx, ry + 1, D_WALL + 2, col, 'tile');
    if (hx > 7) {
      g.clear(MID_X - hx + 5, ry, C + 3, MID_X + hx - 5, ry + 1, D_WALL - 3);
    }
    // Front & rear limestone gable infill triangles
    if (hx > 5) {
      g.box(MID_X - hx + 4, ry, D_WALL - 3, MID_X + hx - 4, ry + 1, D_WALL, PALETTE.limestoneLight, 'ashlar');
      g.box(MID_X - hx + 4, ry, C, MID_X + hx - 4, ry + 1, C + 3, PALETTE.limestoneLight, 'ashlar');
    }
  }
  // Gilded roof ridge beam
  g.box(MID_X - 2, PLATE + ROOF_H + 1, C - 4, MID_X + 2, PLATE + ROOF_H + 3, D_WALL + 2, PALETTE.gildedGold, 'brass');

  // Front Warden Shield & Star Emblem Relief on Gable Triangle (D_WALL + 1..D_WALL + 4)
  const EMB_Y = PLATE + 18;
  g.box(MID_X - 10, EMB_Y - 10, D_WALL, MID_X + 10, EMB_Y + 10, D_WALL + 2, PALETTE.basaltDark, 'stone');
  g.box(MID_X - 8, EMB_Y - 8, D_WALL + 1, MID_X + 8, EMB_Y + 8, D_WALL + 3, PALETTE.bannerBlue, 'silk');
  // Gilded Warden Star cross & diamond relief
  g.box(MID_X - 2, EMB_Y - 7, D_WALL + 2, MID_X + 2, EMB_Y + 7, D_WALL + 4, PALETTE.gildedGold, 'brass');
  g.box(MID_X - 7, EMB_Y - 2, D_WALL + 2, MID_X + 7, EMB_Y + 2, D_WALL + 4, PALETTE.gildedGold, 'brass');
  g.box(MID_X - 4, EMB_Y - 4, D_WALL + 2, MID_X + 4, EMB_Y + 4, D_WALL + 4, PALETTE.gildedGold, 'brass');

  // Central Gilded Star-Crown Daylight Spire (PLATE + 38..214) with 4 clerestory glass panes
  const SP_BASE = PLATE + 38; // 164
  const SP_LAN_TOP = SP_BASE + 20; // 184
  const SP_HW = 14;
  g.box(MID_X - SP_HW, SP_BASE, MID_Z - SP_HW, MID_X + SP_HW, SP_LAN_TOP, MID_Z + SP_HW, PALETTE.limestoneIvory, 'ashlar');
  g.clear(MID_X - SP_HW + 3, SP_BASE + 1, MID_Z - SP_HW + 3, MID_X + SP_HW - 3, SP_LAN_TOP - 2, MID_Z + SP_HW - 3);
  // 4 cardinal clerestory openings + real glass panes in daylight spire lantern
  g.clear(MID_X - 8, SP_BASE + 2, MID_Z + SP_HW - 5, MID_X + 8, SP_LAN_TOP - 2, MID_Z + SP_HW + 2);
  g.clear(MID_X - 6, SP_BASE + 4, MID_Z - SP_HW - 1, MID_X + 6, SP_LAN_TOP - 4, MID_Z - SP_HW + 4);
  g.clear(MID_X - SP_HW - 1, SP_BASE + 4, MID_Z - 6, MID_X - SP_HW + 4, SP_LAN_TOP - 4, MID_Z + 6);
  g.clear(MID_X + SP_HW - 4, SP_BASE + 4, MID_Z - 6, MID_X + SP_HW + 1, SP_LAN_TOP - 4, MID_Z + 6);
  paneRecords.push({ x: MID_X, y: SP_BASE + 11, z: MID_Z + SP_HW - 1, w: +(12 * VS).toFixed(4), h: +(12 * VS).toFixed(4), rotY: 0, tint: 0xffeec2 });
  paneRecords.push({ x: MID_X, y: SP_BASE + 10, z: MID_Z - SP_HW + 1, w: +(12 * VS).toFixed(4), h: +(12 * VS).toFixed(4), rotY: 0, tint: 0xffeec2 });
  paneRecords.push({ x: MID_X - SP_HW + 1, y: SP_BASE + 10, z: MID_Z, w: +(12 * VS).toFixed(4), h: +(12 * VS).toFixed(4), rotY: Math.PI * 0.5, tint: 0xffeec2 });
  paneRecords.push({ x: MID_X + SP_HW - 1, y: SP_BASE + 10, z: MID_Z, w: +(12 * VS).toFixed(4), h: +(12 * VS).toFixed(4), rotY: Math.PI * 0.5, tint: 0xffeec2 });

  // Gilded Star-Crown cornice ring & tapered spire
  g.box(MID_X - SP_HW - 2, SP_LAN_TOP, MID_Z - SP_HW - 2, MID_X + SP_HW + 2, SP_LAN_TOP + 3, MID_Z + SP_HW + 2, PALETTE.gildedGold, 'brass');
  for (let s = 0; s <= 22; s++) {
    const r = Math.max(1, Math.round(13 * (1 - s / 23)));
    const col = s % 4 === 0 ? PALETTE.gildedGold : PALETTE.slateBlueDark;
    const mat = s % 4 === 0 ? 'brass' : 'tile';
    g.box(MID_X - r, SP_LAN_TOP + 3 + s, MID_Z - r, MID_X + r, SP_LAN_TOP + 4 + s, MID_Z + r, col, mat);
  }
  // Star-Crown glowing sanctum beacon finial
  g.box(MID_X - 2, SP_LAN_TOP + 25, MID_Z - 2, MID_X + 2, SP_LAN_TOP + 30, MID_Z + 2, PALETTE.lampWarmGold, 'emissive_rune');

  // 7. Interior Story 0: Refuge Infirmary & Rest Hall + Stone Staircase to Story 1
  // Refuge infirmary cots along left & right side bays (4 cots total)
  for (const [cx0, cx1] of [
    [A + 8, A + 24],
    [B - 24, B - 8],
  ]) {
    for (const cz of [MID_Z - 20, MID_Z + 12]) {
      g.box(cx0, FLOOR_Y + 1, cz - 6, cx1, FLOOR_Y + 5, cz + 6, PALETTE.timberDark, 'timber');
      g.box(cx0 + 1, FLOOR_Y + 5, cz - 5, cx1 - 1, FLOOR_Y + 7, cz + 5, PALETTE.linenCot, 'fabric');
      g.box(cx0 + 1, FLOOR_Y + 7, cz - 5, cx0 + 5, FLOOR_Y + 9, cz + 5, PALETTE.limestoneIvory, 'ashlar');
    }
  }
  // Rear-left apothecary supply cabinet
  g.box(A + 10, FLOOR_Y + 1, C + 6, A + 32, FLOOR_Y + 18, C + 14, PALETTE.timberWarm, 'timber');
  g.box(A + 12, FLOOR_Y + 18, C + 7, A + 30, FLOOR_Y + 20, C + 13, PALETTE.limestoneIvory, 'ashlar');

  // Solid Stone Staircase in rear-right quadrant climbing from FLOOR_Y (20) to MID_Y (74)
  const ST_X0 = B - 28;
  const ST_X1 = B - 6;
  const ST_Z0 = C + 8;
  // Open stairwell through Story 1 slab
  g.clear(ST_X0 - 1, MID_Y - 3, ST_Z0, ST_X1, MID_Y + 2, ST_Z0 + 58);
  for (let step = 0; step < 18; step++) {
    const syTop = FLOOR_Y + (step + 1) * 3;
    const sz = ST_Z0 + step * 3;
    const col = step % 2 === 0 ? PALETTE.limestoneLight : PALETTE.limestoneIvory;
    g.box(ST_X0, FLOOR_Y + 1, sz, ST_X1, syTop, sz + 3, col, 'ashlar');
  }
  // Stairwell stone safety parapet on Story 1
  g.box(ST_X0 - 2, MID_Y + 1, ST_Z0, ST_X0, MID_Y + 11, ST_Z0 + 56, PALETTE.limestoneLight, 'ashlar');

  // 8. Interior Story 1: Warden Tactical Council Chamber, Map Table & Weapon Racks
  // Central tactical council map table & flanking benches
  g.box(MID_X - 18, MID_Y + 1, MID_Z - 12, MID_X + 18, MID_Y + 9, MID_Z + 12, PALETTE.timberDark, 'timber');
  g.box(MID_X - 20, MID_Y + 9, MID_Z - 14, MID_X + 20, MID_Y + 11, MID_Z + 14, PALETTE.timberWarm, 'timber');
  g.box(MID_X - 14, MID_Y + 11, MID_Z - 9, MID_X + 14, MID_Y + 12, MID_Z + 9, PALETTE.tapestryCream, 'fabric');
  g.box(MID_X - 4, MID_Y + 12, MID_Z - 3, MID_X + 4, MID_Y + 14, MID_Z + 3, PALETTE.gildedGold, 'brass');
  // Council benches
  g.box(MID_X - 16, MID_Y + 1, MID_Z - 21, MID_X + 16, MID_Y + 6, MID_Z - 17, PALETTE.timberWarm, 'timber');
  g.box(MID_X - 16, MID_Y + 1, MID_Z + 17, MID_X + 16, MID_Y + 6, MID_Z + 21, PALETTE.timberWarm, 'timber');

  // Weapon racks along Story 1 left & right walls
  for (const [rx, dir] of [
    [A + 8, 1],
    [B - 8, -1],
  ]) {
    for (const rz of [MID_Z - 18, MID_Z + 12]) {
      g.box(rx - 2, MID_Y + 1, rz - 10, rx + 2, MID_Y + 18, rz + 10, PALETTE.timberDark, 'timber');
      for (const dz of [-6, 0, 6]) {
        g.box(rx + dir * 2, MID_Y + 3, rz + dz, rx + dir * 3, MID_Y + 22, rz + dz, PALETTE.ironDark, 'iron');
        g.box(rx + dir * 2, MID_Y + 18, rz + dz - 1, rx + dir * 3, MID_Y + 22, rz + dz + 1, PALETTE.gildedGold, 'brass');
      }
    }
  }

  // 9. Warm Gold Sanctum Chandeliers & Exterior/Interior Wall Sconces (emissive_lamp)
  buildChandelier(g, MID_X, MID_Y - 2, MID_Z);
  buildChandelier(g, MID_X, PLATE - 2, MID_Z);
  for (const [lx, ly, lz] of [
    [MID_X - 18, FLOOR_Y + 34, D_WALL + 4],
    [MID_X + 18, FLOOR_Y + 34, D_WALL + 4],
    [MID_X - 16, MID_Y + 34, D_WALL + 4],
    [MID_X + 16, MID_Y + 34, D_WALL + 4],
    [MID_X - 14, FLOOR_Y + 30, C - 4],
    [MID_X + 14, FLOOR_Y + 30, C - 4],
  ]) {
    buildSanctumLamp(g, lx, ly, lz);
  }

  // 10. Warden Knight Blue-and-Gold Long Banners & Refuge Tapestries (16 clothParts, all pin: 'top')
  const addBannerBar = (x, y, z, w, side) => {
    const barY = Math.round(y + (1.85 * 0.5) / VS);
    const halfW = Math.round((w * 0.5) / VS);
    if (side) {
      g.box(x - 2, barY - 1, z - halfW, x + 2, barY + 2, z + halfW, PALETTE.ironDark, 'iron');
    } else {
      g.box(x - halfW, barY - 1, z - 2, x + halfW, barY + 2, z + 2, PALETTE.ironDark, 'iron');
    }
  };
  // 4 Long Warden banners hanging down the twin front towers
  for (const [bx, by, col] of [
    [A + 9, MID_Y + 8, PALETTE.bannerBlue],
    [A + 9, PLATE - 8, PALETTE.bannerGold],
    [B - 9, MID_Y + 8, PALETTE.bannerBlue],
    [B - 9, PLATE - 8, PALETTE.bannerGold],
  ]) {
    clothRecords.push({ x: bx, y: by, z: D_WALL + 5, w: 0.70, h: 1.85, tint: col });
    addBannerBar(bx, by, D_WALL + 5, 0.70, false);
  }
  // 2 Sanctuary portal flanking banners
  clothRecords.push({ x: MID_X - 17, y: DOOR_SPRING + 2, z: D_WALL + 4, w: 0.70, h: 1.85, tint: PALETTE.bannerGold });
  addBannerBar(MID_X - 17, DOOR_SPRING + 2, D_WALL + 4, 0.70, false);
  clothRecords.push({ x: MID_X + 17, y: DOOR_SPRING + 2, z: D_WALL + 4, w: 0.70, h: 1.85, tint: PALETTE.bannerGold });
  addBannerBar(MID_X + 17, DOOR_SPRING + 2, D_WALL + 4, 0.70, false);
  // 4 Exterior flank sanctuary banners along left & right walls
  for (const [bx, bz, col] of [
    [A - 5, MID_Z - 18, PALETTE.bannerBlue],
    [A - 5, MID_Z + 18, PALETTE.bannerGold],
    [B + 5, MID_Z - 18, PALETTE.bannerGold],
    [B + 5, MID_Z + 18, PALETTE.bannerBlue],
  ]) {
    clothRecords.push({ x: bx, y: PLATE - 18, z: bz, w: 0.70, h: 1.85, tint: col });
    addBannerBar(bx, PLATE - 18, bz, 0.70, true);
  }
  // 2 Rear sanctuary banners
  clothRecords.push({ x: MID_X - 18, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.85, tint: PALETTE.bannerBlue });
  addBannerBar(MID_X - 18, PLATE - 18, C - 5, 0.70, false);
  clothRecords.push({ x: MID_X + 18, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.85, tint: PALETTE.bannerGold });
  addBannerBar(MID_X + 18, PLATE - 18, C - 5, 0.70, false);
  // 4 Interior refuge tapestries (2 on Story 0, 2 on Story 1)
  clothRecords.push({ x: A + 5, y: FLOOR_Y + 34, z: MID_Z, w: 0.95, h: 2.0, tint: PALETTE.tapestryCream });
  clothRecords.push({ x: B - 5, y: FLOOR_Y + 34, z: MID_Z, w: 0.95, h: 2.0, tint: PALETTE.tapestryCream });
  clothRecords.push({ x: A + 5, y: MID_Y + 34, z: MID_Z, w: 0.70, h: 1.85, tint: PALETTE.bannerBlue });
  clothRecords.push({ x: B - 5, y: MID_Y + 34, z: MID_Z, w: 0.70, h: 1.85, tint: PALETTE.bannerBlue });

  // Ensure zero residual backing voxels behind front spire pane (GLASS[28])
  g.clear(MID_X - 8, SP_BASE + 4, MID_Z + SP_HW - 5, MID_X + 8, SP_LAN_TOP - 2, MID_Z + SP_HW + 2);
  // Center GLASS[18] (left Story-0 center lancet) inside rendered opening (offset from occZ vs bbox center)
  if (paneRecords[18]) paneRecords[18].z -= 2;

  // Align glass panes & cloth parts to exact occupied mesh center
  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [p.w, p.h],
        rotation: [0, p.rotY || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.05,
        phase: idx * 0.45,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'two_tier_basalt_and_limestone_sanctum_plinth',
  });

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = kineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;

  return shiftHandleY(handle, MIN_Y);
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_warden_sanctum_entry',
    role: 'enter_warden_sanctum',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.3 }) }),
  }),
  Object.freeze({
    id: 'sock_warden_council_map_table',
    role: 'inspect_council_table',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.8125, z: 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.8125, z: 0.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.8125, z: 1.85 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([9.0, 8.0]),
  heightM: 7.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'warden_sanctum_main_door',
      kind: 'door',
      socket: 'sock_warden_sanctum_entry',
      at: Object.freeze([0, 0, 3.6875]),
    }),
    Object.freeze({
      id: 'warden_council_station',
      kind: 'station',
      domain: 'gathering',
      socket: 'sock_warden_council_map_table',
      at: Object.freeze([0, 3.8125, 0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,7,8],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.6875],"yaw":0,"sizeM":[1.8,2.5,0.5],"options":["sanctum_arch"]},{"id":"infirmary_to_council_stairs","kind":"stair","at":[-2,0,0],"yaw":0,"sizeM":[1.6,4,5],"options":["sanctum_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"warden_refuge_infirmary_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.1875,"hz":3.6875,"floorY":0,"ceiling":3.125},{"roomId":"warden_tactical_council_chamber","floorId":1,"kind":"chamber","x":0,"z":0,"hx":4.1875,"hz":3.6875,"floorY":3.375,"ceiling":3}],"connectors":[{"id":"infirmary_to_council_stairs","kind":"stair","from":"warden_refuge_infirmary_hall","to":"warden_tactical_council_chamber"}],"targets":[{"id":"infirmary_target","kind":"room","at":[0,0,0]},{"id":"council_target","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"entry_door","roomId":"warden_refuge_infirmary_hall"},{"id":"finish_trim","roomId":"warden_refuge_infirmary_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"warden_refuge_infirmary_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.0625,"hz":3.6875,"floorY":0,"ceiling":3.125},{"roomId":"warden_tactical_council_chamber","floorId":1,"kind":"chamber","x":0,"z":0,"hx":4.1875,"hz":3.6875,"floorY":3.375,"ceiling":3}],"connectors":[{"id":"infirmary_to_council_stairs","kind":"stair","from":"warden_refuge_infirmary_hall","to":"warden_tactical_council_chamber"}],"targets":[{"id":"infirmary_target","kind":"room","at":[0.25,0,0]},{"id":"council_target","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"entry_door","roomId":"warden_refuge_infirmary_hall"},{"id":"finish_trim","roomId":"warden_refuge_infirmary_hall"}]},{"id":"sanctum_arch","kind":"door","frame":"stone_arch","sizeM":[1.8,2.5,0.5]},{"id":"sanctum_stair","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,3.375,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
