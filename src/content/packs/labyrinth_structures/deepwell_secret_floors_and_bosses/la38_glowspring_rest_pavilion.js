import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_glowspring_rest_pavilion';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 192;
const H = 164;
const D = 192;

const A = 30;
const B = 162;
const C = 30;
const D_WALL = 162;
const MID_X = 96;
const MID_Z = 96;

const FLOOR_Y = 20;
const MID_Y = 54;
const PLATE = 88;

const PALETTE = Object.freeze({
  paleStoneDark: paint('ashlar', 0x737b80),
  paleStoneMid: paint('ashlar', 0x9aa3a8),
  paleStoneLight: paint('ashlar', 0xc2cbd0),
  paleStoneIvory: paint('plaster', 0xdce3e6),
  slateTealDark: paint('tile', 0x2c484f),
  slateTealMid: paint('tile', 0x3e666e),
  slateTealLight: paint('tile', 0x568791),
  bronzeDark: paint('metal', 0x634d2a),
  bronzeBright: paint('metal', 0xc49c4b),
  jadeAccent: paint('glaze', 0x3f8f7c),
  gauzeMist: 0xc7e6e0,
  bannerJade: 0x317a6d,
  bannerGold: 0xd9b359,
  lampFluorite: 0x7affcf,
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
  shortName: 'glowspring_rest_pavilion',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin: Object.freeze({
    id: 'octagonal_glowspring_basin',
    shape: 'dry_masonry_octagonal_spring_pool',
    floorY: +((10 - GRADE) * VS).toFixed(4),
    rimY: +((FLOOR_Y + 3 - GRADE) * VS).toFixed(4),
    outlets: Object.freeze([
      Object.freeze({
        side: 'front',
        gridPos: Object.freeze([MID_X, 12, MID_Z + 18]),
        widthMeters: +(6 * VS).toFixed(4),
      }),
      Object.freeze({
        side: 'rear',
        gridPos: Object.freeze([MID_X, 12, MID_Z - 18]),
        widthMeters: +(6 * VS).toFixed(4),
      }),
    ]),
    gridBounds: Object.freeze({
      minX: MID_X - 18,
      maxX: MID_X + 18,
      minY: 10,
      maxY: FLOOR_Y + 2,
      minZ: MID_Z - 18,
      maxZ: MID_Z + 18,
    }),
  }),
  style: 'deepwell_secret_glowspring_limestone_pavilion',
  features: Object.freeze([
    'pale_limestone_plinth_and_stepped_stairs_grounded_to_gy0',
    'hollow_dry_masonry_octagonal_spring_basin_and_bronze_beast_spouts',
    'four_face_arched_colonnade_tracery_balustrades_and_stone_benches',
    'double_tier_flared_eaves_and_ribbed_daylight_stone_cupola',
    'gauze_rest_curtains_and_glowspring_motif_banners',
    'arched_color_framed_pass_through_real_glass_tracery_windows',
    'soft_cyan_green_fluorite_crystal_lamps_and_stone_tea_seats',
  ]),
});

export const interiorMeta = Object.freeze({
  id: entryId,
  stories: 1,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR_Y) * VS).toFixed(4)]),
  floorElevationMeters: Object.freeze([+((FLOOR_Y - GRADE) * VS).toFixed(4)]),
  plan: facadePlan,
  rooms: Object.freeze([
    Object.freeze({
      id: 'glowspring_rest_pavilion_hall',
      name: 'Glowspring Rest Pavilion Hall',
      story: 0,
      boundsCells: Object.freeze({
        minX: A + 5,
        maxX: B - 5,
        minY: FLOOR_Y + 1,
        maxY: PLATE - 2,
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

function buildFluoriteLamp(g, cx, cy, cz) {
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 1, cz + 2, PALETTE.bronzeBright, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PALETTE.bronzeBright, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 4, cz + dz, PALETTE.bronzeDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, PALETTE.lampFluorite, 'emissive_lamp');
}

function carveTraceryWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 5, wx + halfW, wy + halfH, wz + 5);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, PALETTE.paleStoneIvory);
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, PALETTE.paleStoneLight);
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, PALETTE.jadeAccent);
  g.box(wx - halfW, wy + halfH + 3, wz + outDir * 2, wx + halfW, wy + halfH + 5, wz + outDir * 5, PALETTE.bronzeBright, 'metal');
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, PALETTE.jadeAccent);
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, PALETTE.jadeAccent);
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, PALETTE.bronzeBright, 'metal');
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, PALETTE.bronzeBright, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xc2f0e4,
  });
}

function carveTraceryWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 5, wy - halfH, wz - halfW, wx + 5, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, PALETTE.paleStoneIvory);
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, PALETTE.paleStoneLight);
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, PALETTE.jadeAccent);
  g.box(wx + outDir * 2, wy + halfH + 3, wz - halfW, wx + outDir * 5, wy + halfH + 5, wz + halfW, PALETTE.bronzeBright, 'metal');
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, PALETTE.jadeAccent);
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, PALETTE.jadeAccent);
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, PALETTE.bronzeBright, 'metal');
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, PALETTE.bronzeBright, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xc2f0e4,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const MAT_MAP = new Map([
    [PALETTE.paleStoneDark, 'ashlar'],
    [PALETTE.paleStoneMid, 'ashlar'],
    [PALETTE.paleStoneLight, 'ashlar'],
    [PALETTE.paleStoneIvory, 'plaster'],
    [PALETTE.slateTealDark, 'tile'],
    [PALETTE.slateTealMid, 'tile'],
    [PALETTE.slateTealLight, 'tile'],
    [PALETTE.bronzeDark, 'metal'],
    [PALETTE.bronzeBright, 'brass'],
    [PALETTE.jadeAccent, 'glaze'],
    [PALETTE.gauzeMist, 'silk'],
    [PALETTE.bannerJade, 'silk'],
    [PALETTE.bannerGold, 'silk'],
    [PALETTE.lampFluorite, 'emissive_rune'],
  ]);
  const resolveMat = (c, m) => (typeof m === 'string' && m !== 'matte' && m !== 'matte_voxel' && m !== 'unknown_solid') ? m : (MAT_MAP.get(c) ?? 'ashlar');
  const _rawSet = g.set.bind(g);
  const _rawBox = g.box.bind(g);
  g.set = (x, y, z, c, m) => _rawSet(x, y, z, c, resolveMat(c, m));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => _rawBox(x0, y0, z0, x1, y1, z1, c, resolveMat(c, m));
  const paneRecords = [];
  const clothRecords = [];

  // 1. Pale-Limestone Pavilion Plinth & Grounded Cardinal Entry Stairs (gy = 0)
  g.box(A - 8, 0, C - 8, B + 8, GRADE, D_WALL + 8, PALETTE.paleStoneDark);
  g.box(A - 6, GRADE + 1, C - 6, B + 6, FLOOR_Y - 1, D_WALL + 6, PALETTE.paleStoneMid);
  g.box(A - 7, FLOOR_Y - 2, C - 7, B + 7, FLOOR_Y, D_WALL + 7, PALETTE.paleStoneIvory);
  // Front & rear broad entry steps grounded down to gy = 0
  for (let s = 0; s < 5; s++) {
    const syTop = FLOOR_Y - s * 4;
    const szF0 = D_WALL + 7 + s * 2;
    const szR1 = C - 7 - s * 2;
    const col = s % 2 === 0 ? PALETTE.paleStoneLight : PALETTE.paleStoneIvory;
    g.box(MID_X - 18, 0, szF0, MID_X + 18, Math.max(2, syTop), szF0 + 2, col);
    g.box(MID_X - 18, 0, szR1 - 2, MID_X + 18, Math.max(2, syTop), szR1, col);
  }
  // Low exterior stone benches flanking front & rear steps
  for (const side of [-1, 1]) {
    g.box(MID_X + side * 22 - 4, FLOOR_Y + 1, D_WALL + 2, MID_X + side * 22 + 4, FLOOR_Y + 7, D_WALL + 7, PALETTE.paleStoneLight);
    g.box(MID_X + side * 22 - 4, FLOOR_Y + 1, C - 7, MID_X + side * 22 + 4, FLOOR_Y + 7, C - 2, PALETTE.paleStoneLight);
  }

  // 2. Hollowed Dry-Masonry Octagonal Central Spring Basin & Bronze Beast-Head Spouts (ZERO water voxels!)
  // Raised carved octagonal pool rim (FLOOR_Y..FLOOR_Y + 4)
  for (let dz = -20; dz <= 20; dz++) {
    for (let dx = -20; dx <= 20; dx++) {
      const m = Math.abs(dx) + Math.abs(dz);
      if (Math.abs(dx) <= 20 && Math.abs(dz) <= 20 && m <= 28) {
        g.box(MID_X + dx, FLOOR_Y, MID_Z + dz, MID_X + dx, FLOOR_Y + 4, MID_Z + dz, PALETTE.paleStoneIvory);
      }
    }
  }
  // Hollow stepped octagonal pool cavity down to gy = 10 (solid stone bed at gy = 0..9)
  for (let dz = -16; dz <= 16; dz++) {
    for (let dx = -16; dx <= 16; dx++) {
      const m = Math.abs(dx) + Math.abs(dz);
      if (Math.abs(dx) <= 16 && Math.abs(dz) <= 16 && m <= 22) {
        g.clear(MID_X + dx, 14, MID_Z + dz, MID_X + dx, FLOOR_Y + 5, MID_Z + dz);
      }
      if (Math.abs(dx) <= 11 && Math.abs(dz) <= 11 && m <= 16) {
        g.clear(MID_X + dx, 10, MID_Z + dz, MID_X + dx, 14, MID_Z + dz);
      }
    }
  }
  // Four Bronze Beast-Head Water-Inlet Spouts on the cardinal sides of the octagonal pool rim
  for (const [sx, sz, ox, oz] of [
    [MID_X, MID_Z - 19, 0, 3],
    [MID_X, MID_Z + 19, 0, -3],
    [MID_X - 19, MID_Z, 3, 0],
    [MID_X + 19, MID_Z, -3, 0],
  ]) {
    g.box(sx - 2, FLOOR_Y + 3, sz - 2, sx + 2, FLOOR_Y + 9, sz + 2, PALETTE.paleStoneLight);
    g.box(sx - 1 + Math.min(0, ox), FLOOR_Y + 5, sz - 1 + Math.min(0, oz), sx + 1 + Math.max(0, ox), FLOOR_Y + 7, sz + 1 + Math.max(0, oz), PALETTE.bronzeBright, 'metal');
  }
  // Narrow dry overflow runnels carved in floor slab toward front & rear portals
  g.clear(MID_X - 2, FLOOR_Y - 1, MID_Z + 20, MID_X + 2, FLOOR_Y, D_WALL - 2);
  g.clear(MID_X - 2, FLOOR_Y - 1, C + 2, MID_X + 2, FLOOR_Y, MID_Z - 20);

  // 3. Pale-Limestone Arched Colonnade Walls (FLOOR_Y..PLATE, 4-voxel thick hollow shell)
  g.box(A, FLOOR_Y, C, B, PLATE, C + 3, PALETTE.paleStoneMid);
  g.box(A, FLOOR_Y, D_WALL - 3, B, PLATE, D_WALL, PALETTE.paleStoneMid);
  g.box(A, FLOOR_Y, C, A + 3, PLATE, D_WALL, PALETTE.paleStoneMid);
  g.box(B - 3, FLOOR_Y, C, B, PLATE, D_WALL, PALETTE.paleStoneMid);

  // Horizontal decorative frieze, jade inlay band & cornice moldings around all 4 facades
  for (const [bandY, bandCol] of [
    [FLOOR_Y + 12, PALETTE.paleStoneIvory],
    [MID_Y, PALETTE.jadeAccent],
    [PLATE - 3, PALETTE.paleStoneIvory],
  ]) {
    g.box(A - 3, bandY, C - 3, B + 3, bandY + 2, C + 1, bandCol);
    g.box(A - 3, bandY, D_WALL - 1, B + 3, bandY + 2, D_WALL + 3, bandCol);
    g.box(A - 3, bandY, C - 3, A + 1, bandY + 2, D_WALL + 3, bandCol);
    g.box(B - 1, bandY, C - 3, B + 3, bandY + 2, D_WALL + 3, bandCol);
  }

  // Carved fluted stone pilasters & grounded corner piers on all 4 facades
  for (const px of [A + 20, A + 42, MID_X - 18, MID_X + 18, B - 42, B - 20]) {
    g.box(px - 2, 0, C - 4, px + 2, FLOOR_Y + 4, C + 1, PALETTE.paleStoneDark);
    g.box(px - 2, FLOOR_Y + 4, C - 3, px + 2, PLATE, C + 1, PALETTE.paleStoneIvory);
    g.box(px - 2, 0, D_WALL - 1, px + 2, FLOOR_Y + 4, D_WALL + 4, PALETTE.paleStoneDark);
    g.box(px - 2, FLOOR_Y + 4, D_WALL - 1, px + 2, PLATE, D_WALL + 3, PALETTE.paleStoneIvory);
  }
  for (const pz of [C + 20, C + 42, MID_Z - 18, MID_Z + 18, D_WALL - 42, D_WALL - 20]) {
    g.box(A - 4, 0, pz - 2, A + 1, FLOOR_Y + 4, pz + 2, PALETTE.paleStoneDark);
    g.box(A - 3, FLOOR_Y + 4, pz - 2, A + 1, PLATE, pz + 2, PALETTE.paleStoneIvory);
    g.box(B - 1, 0, pz - 2, B + 4, FLOOR_Y + 4, pz + 2, PALETTE.paleStoneDark);
    g.box(B - 1, FLOOR_Y + 4, pz - 2, B + 3, PLATE, pz + 2, PALETTE.paleStoneIvory);
  }
  for (const [cx, cz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    g.box(cx - 5, 0, cz - 5, cx + 5, FLOOR_Y + 4, cz + 5, PALETTE.paleStoneDark);
    g.box(cx - 4, FLOOR_Y + 4, cz - 4, cx + 4, PLATE + 2, cz + 4, PALETTE.paleStoneIvory);
    g.box(cx - 5, PLATE - 5, cz - 5, cx + 5, PLATE - 2, cz + 5, PALETTE.bronzeBright, 'metal');
  }

  // 4. Front & Rear Grand Arched Portals using wallFrame + steppedPier + archRing
  const DOOR_HW = 12;
  const DOOR_SPRING = FLOOR_Y + 26;
  const DOOR_TOP = DOOR_SPRING + DOOR_HW;
  for (const [faceName, planeZ] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    const stamp = wallFrame(g, faceName, planeZ);
    g.clear(MID_X - DOOR_HW, FLOOR_Y + 1, planeZ - 5, MID_X + DOOR_HW, DOOR_TOP, planeZ + 5);
    steppedPier(stamp, {
      center: MID_X - DOOR_HW - 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.paleStoneLight,
      trim: PALETTE.paleStoneIvory,
    });
    steppedPier(stamp, {
      center: MID_X + DOOR_HW + 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.paleStoneLight,
      trim: PALETTE.paleStoneIvory,
    });
    archRing(stamp, {
      center: MID_X,
      spring: DOOR_SPRING,
      radius: DOOR_HW,
      thickness: 4,
      depth: 4,
      stone: PALETTE.paleStoneIvory,
      joint: PALETTE.jadeAccent,
      key: PALETTE.bronzeBright,
    });
  }

  // 5. Arched Color-Framed Pass-Through Real Glass Tracery Windows on All 4 Facades (20 glassPanes)
  // Front facade (5 windows)
  carveTraceryWindowZ(g, A + 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carveTraceryWindowZ(g, B - 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carveTraceryWindowZ(g, A + 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveTraceryWindowZ(g, B - 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveTraceryWindowZ(g, MID_X, PLATE - 12, D_WALL, 6, 5, 1, paneRecords);
  // Rear facade (5 windows)
  carveTraceryWindowZ(g, A + 31, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carveTraceryWindowZ(g, B - 31, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carveTraceryWindowZ(g, A + 31, PLATE - 15, C, 5, 6, -1, paneRecords);
  carveTraceryWindowZ(g, B - 31, PLATE - 15, C, 5, 6, -1, paneRecords);
  carveTraceryWindowZ(g, MID_X, PLATE - 12, C, 6, 5, -1, paneRecords);
  // Left facade (5 windows)
  carveTraceryWindowX(g, A, FLOOR_Y + 24, C + 31, 6, 9, -1, paneRecords);
  carveTraceryWindowX(g, A, FLOOR_Y + 24, MID_Z, 7, 9, -1, paneRecords);
  carveTraceryWindowX(g, A, FLOOR_Y + 24, D_WALL - 31, 6, 9, -1, paneRecords);
  carveTraceryWindowX(g, A, PLATE - 15, C + 31, 5, 6, -1, paneRecords);
  carveTraceryWindowX(g, A, PLATE - 15, D_WALL - 31, 5, 6, -1, paneRecords);
  // Right facade (5 windows)
  carveTraceryWindowX(g, B, FLOOR_Y + 24, C + 31, 6, 9, 1, paneRecords);
  carveTraceryWindowX(g, B, FLOOR_Y + 24, MID_Z, 7, 9, 1, paneRecords);
  carveTraceryWindowX(g, B, FLOOR_Y + 24, D_WALL - 31, 6, 9, 1, paneRecords);
  carveTraceryWindowX(g, B, PLATE - 15, C + 31, 5, 6, 1, paneRecords);
  carveTraceryWindowX(g, B, PLATE - 15, D_WALL - 31, 5, 6, 1, paneRecords);

  // 6. Double-Tier Flared-Eave Pavilion Roof & Ribbed Daylight Stone Cupola Dome
  // Lower sweeping hip roof with upturned flared eaves (PLATE..PLATE + 24)
  const LOWER_SPAN = Math.floor((B - A) * 0.5) + 14; // 80
  for (let step = 0; step <= 22; step++) {
    const ry = PLATE + step;
    const hw = LOWER_SPAN - step * 2;
    const col = step % 3 === 0 ? PALETTE.slateTealDark : PALETTE.slateTealMid;
    g.box(MID_X - hw, ry, MID_Z - hw, MID_X + hw, ry + 1, MID_Z + hw, col);
    if (hw > 10) {
      g.clear(MID_X - hw + 5, ry, MID_Z - hw + 5, MID_X + hw - 5, ry + 1, MID_Z + hw - 5);
    }
    // Upturned corner eave tips
    if (step === 2 || step === 3) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          g.box(MID_X + sx * (hw + 1), ry + 1, MID_Z + sz * (hw + 1), MID_X + sx * (hw + 3), ry + 3, MID_Z + sz * (hw + 3), PALETTE.bronzeBright, 'metal');
        }
      }
    }
  }
  // Upper Daylight Clerestory Drum (PLATE + 22..PLATE + 36)
  const DRUM_HW = 34;
  g.box(MID_X - DRUM_HW, PLATE + 22, MID_Z - DRUM_HW, MID_X + DRUM_HW, PLATE + 36, MID_Z + DRUM_HW, PALETTE.paleStoneLight);
  g.clear(MID_X - DRUM_HW + 4, PLATE + 23, MID_Z - DRUM_HW + 4, MID_X + DRUM_HW - 4, PLATE + 35, MID_Z + DRUM_HW - 4);
  // Clerestory daylight openings on all 4 drum sides
  for (const offset of [-16, 0, 16]) {
    g.clear(MID_X + offset - 4, PLATE + 25, MID_Z - DRUM_HW - 1, MID_X + offset + 4, PLATE + 33, MID_Z - DRUM_HW + 5);
    g.clear(MID_X + offset - 4, PLATE + 25, MID_Z + DRUM_HW - 5, MID_X + offset + 4, PLATE + 33, MID_Z + DRUM_HW + 1);
    g.clear(MID_X - DRUM_HW - 1, PLATE + 25, MID_Z + offset - 4, MID_X - DRUM_HW + 5, PLATE + 33, MID_Z + offset + 4);
    g.clear(MID_X + DRUM_HW - 5, PLATE + 25, MID_Z + offset - 4, MID_X + DRUM_HW + 1, PLATE + 33, MID_Z + offset + 4);
  }
  // Ribbed Daylight Stone Cupola Dome & Glowing Fluorite Finial Spire (PLATE + 36..154)
  for (let s = 0; s <= 20; s++) {
    const ry = PLATE + 36 + s;
    const t = s / 20;
    const r = Math.max(3, Math.round(38 * Math.sqrt(Math.max(0, 1 - t * t))));
    const dCol = s % 3 === 0 ? PALETTE.paleStoneIvory : PALETTE.slateTealLight;
    g.box(MID_X - r, ry, MID_Z - r, MID_X + r, ry + 1, MID_Z + r, dCol);
    if (r > 6) {
      g.clear(MID_X - r + 4, ry, MID_Z - r + 4, MID_X + r - 4, ry + 1, MID_Z + r - 4);
    }
  }
  const FIN_Y = PLATE + 56;
  g.box(MID_X - 3, FIN_Y, MID_Z - 3, MID_X + 3, FIN_Y + 4, MID_Z + 3, PALETTE.bronzeBright, 'metal');
  g.box(MID_X - 2, FIN_Y + 4, MID_Z - 2, MID_X + 2, FIN_Y + 10, MID_Z + 2, PALETTE.lampFluorite, 'emissive_lamp');

  // 7. Interior Stone Tea-Seat Alcoves & Carved Lamp Pedestals around the Spring Pool
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const tx = MID_X + sx * 36;
    const tz = MID_Z + sz * 36;
    // Low stone tea table & twin curved stone stools
    g.box(tx - 5, FLOOR_Y + 1, tz - 5, tx + 5, FLOOR_Y + 7, tz + 5, PALETTE.paleStoneLight);
    g.box(tx - 6, FLOOR_Y + 7, tz - 6, tx + 6, FLOOR_Y + 8, tz + 6, PALETTE.paleStoneIvory);
    g.box(tx - sx * 10 - 3, FLOOR_Y + 1, tz - 3, tx - sx * 10 + 3, FLOOR_Y + 5, tz + 3, PALETTE.paleStoneMid);
    g.box(tx - 3, FLOOR_Y + 1, tz - sz * 10 - 3, tx + 3, FLOOR_Y + 5, tz - sz * 10 + 3, PALETTE.paleStoneMid);
    // Carved stone lamp pedestal closer to pool corners with cyan-green fluorite lamp
    const lx = MID_X + sx * 22;
    const lz = MID_Z + sz * 22;
    g.box(lx - 2, FLOOR_Y + 1, lz - 2, lx + 2, FLOOR_Y + 14, lz + 2, PALETTE.paleStoneLight);
    buildFluoriteLamp(g, lx, FLOOR_Y + 16, lz);
  }
  // 4 Exterior archway fluorite lamps
  for (const [lx, lz] of [
    [MID_X - 18, D_WALL + 4],
    [MID_X + 18, D_WALL + 4],
    [MID_X - 18, C - 4],
    [MID_X + 18, C - 4],
  ]) {
    buildFluoriteLamp(g, lx, FLOOR_Y + 34, lz);
  }

  // 8. Gauze Rest Curtains & Glowspring Motif Banners (14 clothParts, all pin: 'top')
  for (const [bx, bz] of [
    [MID_X - 15, D_WALL + 4],
    [MID_X + 15, D_WALL + 4],
    [MID_X - 15, C - 4],
    [MID_X + 15, C - 4],
  ]) {
    clothRecords.push({
      x: bx,
      y: DOOR_SPRING - 2,
      z: bz,
      w: 0.78,
      h: 1.85,
      tint: PALETTE.gauzeMist,
    });
  }
  // 4 Corner glowspring motif banners
  for (const [bx, bz, col] of [
    [A - 6, C + 14, PALETTE.bannerJade],
    [B + 6, C + 14, PALETTE.bannerGold],
    [A - 6, D_WALL - 14, PALETTE.bannerGold],
    [B + 6, D_WALL - 14, PALETTE.bannerJade],
  ]) {
    g.box(bx - 1, PLATE - 8, bz - 1, bx + 1, PLATE - 7, bz + 1, PALETTE.bronzeBright, 'metal');
    clothRecords.push({
      x: bx,
      y: PLATE - 20,
      z: bz,
      w: 0.78,
      h: 1.9,
      tint: col,
    });
  }
  // 6 Veranda & eave light gauze drapes
  clothRecords.push({ x: A - 6, y: PLATE - 18, z: MID_Z - 14, w: 0.70, h: 1.75, tint: PALETTE.gauzeMist });
  clothRecords.push({ x: A - 6, y: PLATE - 18, z: MID_Z + 14, w: 0.70, h: 1.75, tint: PALETTE.bannerJade });
  clothRecords.push({ x: B + 6, y: PLATE - 18, z: MID_Z - 14, w: 0.70, h: 1.75, tint: PALETTE.gauzeMist });
  clothRecords.push({ x: B + 6, y: PLATE - 18, z: MID_Z + 14, w: 0.70, h: 1.75, tint: PALETTE.bannerJade });
  clothRecords.push({ x: MID_X - 30, y: PLATE - 18, z: D_WALL + 5, w: 0.70, h: 1.70, tint: PALETTE.bannerGold });
  clothRecords.push({ x: MID_X + 30, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.70, tint: PALETTE.bannerGold });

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
        amplitude: 0.055,
        phase: idx * 0.52,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 1,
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
    skirtStyle: 'pale_limestone_plinth_and_dry_octagonal_spring_basin',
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
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;

  return shiftHandleY(handle, MIN_Y);
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_glowspring_pool',
    role: 'draw_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([10.0, 10.0]),
  heightM: 8.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'glowspring_pool_water',
      kind: 'water',
      socket: 'sock_glowspring_pool',
      at: Object.freeze([0, 0, 0]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: spec.waterBasin.id,
    kind: spec.waterBasin.shape,
    closedShell: true,
    initialMass: 0,
    floorY: spec.waterBasin.floorY,
    rimY: spec.waterBasin.rimY,
    gridBounds: spec.waterBasin.gridBounds,
    outlets: spec.waterBasin.outlets,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,8,10],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.75],"yaw":0,"sizeM":[1.75,2.25,0.5],"options":["pavilion_portal"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"glowspring_rest_pavilion_hall","floorId":0,"kind":"pavilion","x":0,"z":0,"hx":3.75,"hz":3.75,"floorY":0,"ceiling":4}],"connectors":[],"targets":[{"id":"glowspring_target","kind":"room","at":[0,0,0]}],"parts":[{"id":"entry_door","roomId":"glowspring_rest_pavilion_hall"},{"id":"finish_trim","roomId":"glowspring_rest_pavilion_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"glowspring_rest_pavilion_hall","floorId":0,"kind":"pavilion","x":0,"z":0,"hx":3.625,"hz":3.75,"floorY":0,"ceiling":4}],"connectors":[],"targets":[{"id":"glowspring_target","kind":"room","at":[0.25,0,0]}],"parts":[{"id":"entry_door","roomId":"glowspring_rest_pavilion_hall"},{"id":"finish_trim","roomId":"glowspring_rest_pavilion_hall"}]},{"id":"pavilion_portal","kind":"door","frame":"stone_arch","sizeM":[1.75,2.25,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
