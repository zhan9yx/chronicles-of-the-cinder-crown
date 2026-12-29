import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_alchemist_hermetic_cellar';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 196;
const H = 164;
const D = 184;

const A = 30;
const B = 166;
const C = 30;
const D_WALL = 148;
const MID_X = 98;
const MID_Z = 89;

const FLOOR_Y = 18;
const MID_Y = 54;
const PLATE = 88;

const HEARTH_CX = A + 20;
const HEARTH_CZ = C + 10;

const PALETTE = Object.freeze({
  cellarStoneDark: 0x35373d,
  cellarStoneMid: 0x4e525c,
  cellarStoneLight: 0x6f7482,
  cellarTrim: 0x8d93a1,
  domeSlate: 0x303745,
  ironDark: 0x202329,
  ironMid: 0x3a3f4a,
  copperBright: 0xc2743e,
  copperPatina: 0x457a73,
  brassGold: 0xcfa248,
  timberDark: 0x3d2a1f,
  timberMid: 0x5e4130,
  chartIndigo: 0x2a355c,
  curtainPlum: 0x4a2c4f,
  trimGold: 0xd9ad4a,
  potionEmerald: 0x38996e,
  potionRuby: 0xa6334a,
  lampAmber: 0xffc057,
  lampBlue: 0x6ed4ff,
});

// Semantic surface material shaders (1-voxel paint, mapped to docs/architecture_research/semantic_material_table.json):
// ashlar: cut-stone cellar plinth/walls/buttresses/chimney/table | tile: barrel-dome slate roof
// metal (iron/forged_metal/brass): iron hoops/mullions/grate, copper condenser/alembic/patina ridge, brass valves
// timber: receiver stand & potion shelves | glaze: emerald/ruby alchemical flasks
const MAT = Object.freeze({
  cellarStoneDark: paint('ashlar', PALETTE.cellarStoneDark),
  cellarStoneMid: paint('ashlar', PALETTE.cellarStoneMid),
  cellarStoneLight: paint('ashlar', PALETTE.cellarStoneLight),
  cellarTrim: paint('ashlar', PALETTE.cellarTrim),
  domeSlate: paint('tile', PALETTE.domeSlate),
  ironDark: paint('metal', PALETTE.ironDark),
  ironMid: paint('metal', PALETTE.ironMid),
  copperBright: paint('metal', PALETTE.copperBright),
  copperPatina: paint('metal', PALETTE.copperPatina),
  brassGold: paint('metal', PALETTE.brassGold),
  timberDark: paint('timber', PALETTE.timberDark),
  timberMid: paint('timber', PALETTE.timberMid),
  potionEmerald: paint('glaze', PALETTE.potionEmerald),
  potionRuby: paint('glaze', PALETTE.potionRuby),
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
  shortName: 'alchemist_hermetic_cellar',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin: Object.freeze({
    id: 'condenser_cooling_stone_trough',
    shape: 'dry_masonry_cooling_basin',
    floorY: +((10 - GRADE) * VS).toFixed(4),
    rimY: +((FLOOR_Y - GRADE) * VS).toFixed(4),
    outlets: Object.freeze([
      Object.freeze({
        side: 'right',
        gridPos: Object.freeze([B + 14, 12, MID_Z]),
        widthMeters: +(8 * VS).toFixed(4),
      }),
    ]),
    gridBounds: Object.freeze({
      minX: B + 7,
      maxX: B + 13,
      minY: 10,
      maxY: FLOOR_Y - 1,
      minZ: C + 26,
      maxZ: D_WALL - 26,
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'alchemist_distillation_furnace',
        roomId: 'alchemist_hermetic_cellar_hall',
        gridCenter: Object.freeze([HEARTH_CX, FLOOR_Y + 6, HEARTH_CZ]),
        hasThroughFlue: true,
        flueTopGridY: 156,
      }),
    ]),
  }),
  style: 'deepwell_secret_alchemist_hermetic_cellar_workshop',
  features: Object.freeze([
    'cut_stone_cellar_plinth_sunken_stairwell_and_buttresses_grounded_to_gy0',
    'vaulted_stone_barrel_dome_roof_with_copper_patina_ridge',
    'exterior_copper_condenser_loops_and_dry_masonry_cooling_trough',
    'iron_hooped_hermetic_arched_doorway_and_slender_through_flue_chimney',
    'alchemical_star_chart_tapestries_and_hermetic_dust_curtains',
    'iron_mullioned_arched_pass_through_real_glass_high_windows',
    'amber_and_ethereal_blue_flask_lamps_copper_alembic_shelves_and_stone_table',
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
      id: 'alchemist_hermetic_cellar_hall',
      name: 'Alchemist Hermetic Cellar Hall',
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

function buildFlaskLamp(g, cx, cy, cz, lampColor) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, MAT.ironDark, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, MAT.brassGold, 'metal');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, MAT.copperBright, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 3, cz + dz, MAT.ironDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, lampColor, 'emissive_lamp');
}

function carveArchedHighWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 5, wx + halfW, wy + halfH, wz + 5);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, MAT.cellarTrim, 'ashlar');
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, MAT.cellarStoneLight, 'ashlar');
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, MAT.cellarTrim, 'ashlar');
  g.box(wx - halfW, wy + halfH + 3, wz + outDir * 2, wx + halfW, wy + halfH + 5, wz + outDir * 5, MAT.copperPatina, 'metal');
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, MAT.ironDark, 'metal');
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, MAT.ironDark, 'metal');
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, MAT.ironMid, 'metal');
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, MAT.ironMid, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xcbe0f0,
  });
}

function carveArchedHighWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 5, wy - halfH, wz - halfW, wx + 5, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, MAT.cellarTrim, 'ashlar');
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, MAT.cellarStoneLight, 'ashlar');
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, MAT.cellarTrim, 'ashlar');
  g.box(wx + outDir * 2, wy + halfH + 3, wz - halfW, wx + outDir * 5, wy + halfH + 5, wz + halfW, MAT.copperPatina, 'metal');
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, MAT.ironDark, 'metal');
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, MAT.ironDark, 'metal');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, MAT.ironMid, 'metal');
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, MAT.ironMid, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xcbe0f0,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  // 1. Thick Cut-Stone Cellar Plinth & Semi-Sunken Entry Stairwell (100% grounded to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, MAT.cellarStoneDark, 'ashlar');
  g.box(A - 3, GRADE + 1, C - 3, B + 3, FLOOR_Y - 1, D_WALL + 3, MAT.cellarStoneMid, 'ashlar');
  g.box(A - 5, FLOOR_Y - 2, C - 5, B + 5, FLOOR_Y, D_WALL + 5, MAT.cellarStoneLight, 'ashlar');

  // Front Semi-Sunken Stone Stairwell Vestibule grounded to gy = 0
  const STAIR_Z0 = D_WALL + 2;
  const STAIR_Z1 = D_WALL + 22;
  g.box(MID_X - 20, 0, STAIR_Z0, MID_X + 20, FLOOR_Y, STAIR_Z1, MAT.cellarStoneDark, 'ashlar');
  // Retaining stone side parapets flanking stairwell
  g.box(MID_X - 22, 0, STAIR_Z0, MID_X - 16, FLOOR_Y + 14, STAIR_Z1, MAT.cellarStoneMid, 'ashlar');
  g.box(MID_X + 16, 0, STAIR_Z0, MID_X + 22, FLOOR_Y + 14, STAIR_Z1, MAT.cellarStoneMid, 'ashlar');
  g.box(MID_X - 23, FLOOR_Y + 14, STAIR_Z0, MID_X - 15, FLOOR_Y + 16, STAIR_Z1 + 1, MAT.cellarTrim, 'ashlar');
  g.box(MID_X + 15, FLOOR_Y + 14, STAIR_Z0, MID_X + 23, FLOOR_Y + 16, STAIR_Z1 + 1, MAT.cellarTrim, 'ashlar');
  // Stepped entry treads descending toward cellar threshold (grounded to gy = 0)
  for (let s = 0; s < 5; s++) {
    const syTop = FLOOR_Y - s * 3;
    const sz = STAIR_Z0 + 8 + s * 3;
    g.box(MID_X - 15, 0, sz, MID_X + 15, Math.max(2, syTop), sz + 2, s % 2 === 0 ? MAT.cellarStoneLight : MAT.cellarStoneMid, 'ashlar');
  }

  // Right Exterior Dry-Masonry Condenser Cooling Stone Trough (grounded to gy = 0, EMPTY cavity, ZERO water voxels!)
  g.box(B + 5, 0, C + 24, B + 15, FLOOR_Y, D_WALL - 24, MAT.cellarStoneDark, 'ashlar');
  g.box(B + 5, FLOOR_Y - 1, C + 24, B + 15, FLOOR_Y, D_WALL - 24, MAT.cellarTrim, 'ashlar');
  g.clear(B + 7, 10, C + 26, B + 13, FLOOR_Y + 1, D_WALL - 26);

  // Interior stone-flagged cellar floor
  g.box(A + 2, FLOOR_Y - 1, C + 2, B - 2, FLOOR_Y, D_WALL - 2, MAT.cellarStoneDark, 'ashlar');

  // 2. Heavy Cut-Stone Cellar Walls (FLOOR_Y..PLATE, 4-voxel thick shell)
  g.box(A, FLOOR_Y, C, B, PLATE, C + 3, MAT.cellarStoneMid, 'ashlar');
  g.box(A, FLOOR_Y, D_WALL - 3, B, PLATE, D_WALL, MAT.cellarStoneMid, 'ashlar');
  g.box(A, FLOOR_Y, C, A + 3, PLATE, D_WALL, MAT.cellarStoneMid, 'ashlar');
  g.box(B - 3, FLOOR_Y, C, B, PLATE, D_WALL, MAT.cellarStoneMid, 'ashlar');

  // Horizontal dressed stone belt courses & iron banding
  for (const [bandY, bandCol] of [
    [FLOOR_Y + 1, MAT.cellarStoneLight],
    [MID_Y - 1, MAT.cellarTrim],
    [PLATE - 3, MAT.cellarTrim],
  ]) {
    g.box(A - 3, bandY, C - 3, B + 3, bandY + 2, C + 1, bandCol, 'ashlar');
    g.box(A - 3, bandY, D_WALL - 1, B + 3, bandY + 2, D_WALL + 3, bandCol, 'ashlar');
    g.box(A - 3, bandY, C - 3, A + 1, bandY + 2, D_WALL + 3, bandCol, 'ashlar');
    g.box(B - 1, bandY, C - 3, B + 3, bandY + 2, D_WALL + 3, bandCol, 'ashlar');
  }

  // Stepped Arch-Buttresses grounded to gy = 0 on all 4 facades
  for (const bx of [A + 6, A + 36, MID_X - 24, MID_X + 24, B - 36, B - 6]) {
    g.box(bx - 3, 0, C - 7, bx + 3, FLOOR_Y + 16, C - 1, MAT.cellarStoneDark, 'ashlar');
    g.box(bx - 2, FLOOR_Y + 16, C - 5, bx + 2, PLATE, C - 1, MAT.cellarStoneLight, 'ashlar');
    g.box(bx - 3, 0, D_WALL + 1, bx + 3, FLOOR_Y + 16, D_WALL + 7, MAT.cellarStoneDark, 'ashlar');
    g.box(bx - 2, FLOOR_Y + 16, D_WALL + 1, bx + 2, PLATE, D_WALL + 5, MAT.cellarStoneLight, 'ashlar');
  }
  for (const bz of [C + 6, C + 36, MID_Z, D_WALL - 36, D_WALL - 6]) {
    g.box(A - 7, 0, bz - 3, A - 1, FLOOR_Y + 16, bz + 3, MAT.cellarStoneDark, 'ashlar');
    g.box(A - 5, FLOOR_Y + 16, bz - 2, A - 1, PLATE, bz + 2, MAT.cellarStoneLight, 'ashlar');
    g.box(B + 1, 0, bz - 3, B + 7, FLOOR_Y + 16, bz + 3, MAT.cellarStoneDark, 'ashlar');
    g.box(B + 1, FLOOR_Y + 16, bz - 2, B + 5, PLATE, bz + 2, MAT.cellarStoneLight, 'ashlar');
  }

  // Exterior Copper Condenser Pipe Loops & Brass Valves along Left, Rear & Right Walls
  for (const py of [FLOOR_Y + 12, MID_Y + 6]) {
    g.box(A - 4, py, C + 10, A - 3, py + 1, D_WALL - 10, MAT.copperBright, 'metal');
    g.box(B + 3, py, C + 10, B + 4, py + 1, D_WALL - 10, MAT.copperBright, 'metal');
    g.box(A + 10, py, C - 4, B - 10, py + 1, C - 3, MAT.copperBright, 'metal');
  }
  // Vertical condenser risers feeding down into right exterior cooling stone trough
  for (const vz of [C + 36, MID_Z, D_WALL - 36]) {
    g.box(B + 3, FLOOR_Y - 2, vz - 1, B + 8, FLOOR_Y, vz + 1, MAT.copperPatina, 'metal');
    g.box(B + 3, FLOOR_Y, vz - 1, B + 5, MID_Y + 8, vz + 1, MAT.copperBright, 'metal');
    g.box(B + 4, MID_Y - 6, vz - 2, B + 6, MID_Y - 2, vz + 2, MAT.brassGold, 'metal');
  }

  // 3. Iron-Hooped Hermetic Arched Entrance using wallFrame + steppedPier + archRing
  const typedStamp = (s, def) => (u0, v0, d0, u1, v1, d1, col, key) => s(u0, v0, d0, u1, v1, d1, col, key ?? def);
  const frontStamp = typedStamp(wallFrame(g, 'front', D_WALL), 'ashlar');
  const DOOR_HW = 11;
  const DOOR_SPRING = FLOOR_Y + 26;
  const DOOR_TOP = DOOR_SPRING + DOOR_HW;
  g.clear(MID_X - DOOR_HW, FLOOR_Y + 1, D_WALL - 5, MID_X + DOOR_HW, DOOR_TOP, D_WALL + 5);
  steppedPier(frontStamp, {
    center: MID_X - DOOR_HW - 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.cellarStoneMid,
    trim: PALETTE.ironDark,
  });
  steppedPier(frontStamp, {
    center: MID_X + DOOR_HW + 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.cellarStoneMid,
    trim: PALETTE.ironDark,
  });
  archRing(frontStamp, {
    center: MID_X,
    spring: DOOR_SPRING,
    radius: DOOR_HW,
    thickness: 4,
    depth: 5,
    stone: PALETTE.ironMid,
    joint: PALETTE.ironDark,
    key: PALETTE.brassGold,
  });

  // 4. Iron-Mullioned Round-Arched Pass-Through Real Glass High Windows (20 glassPanes)
  // Front facade (5 windows)
  carveArchedHighWindowZ(g, A + 21, FLOOR_Y + 24, D_WALL, 5, 8, 1, paneRecords);
  carveArchedHighWindowZ(g, B - 21, FLOOR_Y + 24, D_WALL, 5, 8, 1, paneRecords);
  carveArchedHighWindowZ(g, A + 21, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveArchedHighWindowZ(g, B - 21, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveArchedHighWindowZ(g, MID_X, PLATE - 12, D_WALL, 6, 5, 1, paneRecords);
  // Rear facade (5 windows, avoiding rear-left chimney at A + 20)
  carveArchedHighWindowZ(g, MID_X - 10, FLOOR_Y + 24, C, 6, 8, -1, paneRecords);
  carveArchedHighWindowZ(g, B - 21, FLOOR_Y + 24, C, 5, 8, -1, paneRecords);
  carveArchedHighWindowZ(g, MID_X - 10, PLATE - 15, C, 6, 6, -1, paneRecords);
  carveArchedHighWindowZ(g, MID_X + 20, PLATE - 15, C, 5, 6, -1, paneRecords);
  carveArchedHighWindowZ(g, B - 21, PLATE - 15, C, 5, 6, -1, paneRecords);
  // Left facade (5 windows)
  carveArchedHighWindowX(g, A, FLOOR_Y + 24, C + 22, 5, 8, -1, paneRecords);
  carveArchedHighWindowX(g, A, FLOOR_Y + 24, MID_Z + 12, 5, 8, -1, paneRecords);
  carveArchedHighWindowX(g, A, FLOOR_Y + 24, D_WALL - 22, 5, 8, -1, paneRecords);
  carveArchedHighWindowX(g, A, PLATE - 15, C + 22, 5, 6, -1, paneRecords);
  carveArchedHighWindowX(g, A, PLATE - 15, D_WALL - 22, 5, 6, -1, paneRecords);
  // Right facade (5 windows)
  carveArchedHighWindowX(g, B, FLOOR_Y + 24, C + 22, 5, 8, 1, paneRecords);
  carveArchedHighWindowX(g, B, FLOOR_Y + 24, MID_Z + 12, 5, 8, 1, paneRecords);
  carveArchedHighWindowX(g, B, FLOOR_Y + 24, D_WALL - 22, 5, 8, 1, paneRecords);
  carveArchedHighWindowX(g, B, PLATE - 15, C + 22, 5, 6, 1, paneRecords);
  carveArchedHighWindowX(g, B, PLATE - 15, D_WALL - 22, 5, 6, 1, paneRecords);

  // 5. Vaulted Stone Barrel-Dome Roof with Ribbed Stone Arches & Patinated Copper Ridge
  const ROOF_Z0 = C - 4;
  const ROOF_Z1 = D_WALL + 4;
  const HALF_SPAN = Math.floor((B - A) * 0.5) + 4; // 72 cells
  const DOME_H = 38;
  for (let step = 0; step <= DOME_H; step++) {
    const ry = PLATE + step;
    const t = step / DOME_H;
    // Barrel-vault arch curve
    const halfW = Math.max(2, Math.round(HALF_SPAN * Math.sqrt(Math.max(0, 1 - t * t))));
    const xL = MID_X - halfW;
    const xR = MID_X + halfW;
    const shellCol = step % 4 === 0 ? MAT.cellarStoneLight : MAT.domeSlate;
    g.box(xL, ry, ROOF_Z0, Math.min(xL + 4, MID_X), ry + 1, ROOF_Z1, shellCol, (step % 4 === 0 ? 'ashlar' : 'tile'));
    g.box(Math.max(xR - 4, MID_X), ry, ROOF_Z0, xR, ry + 1, ROOF_Z1, shellCol, (step % 4 === 0 ? 'ashlar' : 'tile'));
    // Raised stone vault ribs along Z
    for (const rz of [C + 4, C + 36, MID_Z, D_WALL - 36, D_WALL - 4]) {
      g.box(xL - 1, ry, rz - 1, Math.min(xL + 3, MID_X), ry + 2, rz + 1, MAT.cellarTrim, 'ashlar');
      g.box(Math.max(xR - 3, MID_X), ry, rz - 1, xR + 1, ry + 2, rz + 1, MAT.cellarTrim, 'ashlar');
    }
    // Fill front & rear arched gable tympanums
    if (xL + 3 < xR - 3) {
      g.box(xL + 3, ry, C, xR - 3, ry, C + 3, MAT.cellarStoneMid, 'ashlar');
      g.box(xL + 3, ry, D_WALL - 3, xR - 3, ry, D_WALL, MAT.cellarStoneMid, 'ashlar');
    }
  }
  // Patinated copper ridge spine & brass finial orbs
  const RIDGE_Y = PLATE + DOME_H;
  g.box(MID_X - 4, RIDGE_Y - 1, ROOF_Z0 - 2, MID_X + 4, RIDGE_Y + 3, ROOF_Z1 + 2, MAT.copperPatina, 'metal');
  for (const fz of [ROOF_Z0 + 2, MID_Z, ROOF_Z1 - 2]) {
    g.box(MID_X - 1, RIDGE_Y + 3, fz - 1, MID_X + 1, RIDGE_Y + 9, fz + 1, MAT.brassGold, 'metal');
    g.box(MID_X - 2, RIDGE_Y + 9, fz - 2, MID_X + 2, RIDGE_Y + 13, fz + 2, MAT.copperBright, 'metal');
  }

  // 6. True Through-Flue Alchemical Furnace & Tall Slender-Necked Stone Chimney (Empty Firebox, ZERO fire/smoke voxels)
  const HX0 = HEARTH_CX - 9;
  const HX1 = HEARTH_CX + 9;
  const HZ0 = HEARTH_CZ - 7;
  const HZ1 = HEARTH_CZ + 7;
  g.box(HX0, 0, HZ0, HX1, FLOOR_Y, HZ1, MAT.cellarStoneDark, 'ashlar');
  g.box(HX0 - 2, FLOOR_Y, HZ1, HX1 + 2, FLOOR_Y + 1, HZ1 + 5, MAT.cellarTrim, 'ashlar');
  g.box(HX0, FLOOR_Y + 1, HZ0, HX1, FLOOR_Y + 24, HZ1, MAT.cellarStoneMid, 'ashlar');
  g.box(HX0 - 1, FLOOR_Y + 24, HZ0 - 1, HX1 + 1, FLOOR_Y + 26, HZ1 + 2, MAT.ironDark, 'metal');
  // Tall slender-necked stone chimney rising cleanly through vault roof to gy = 156
  g.box(HEARTH_CX - 6, FLOOR_Y + 26, HEARTH_CZ - 5, HEARTH_CX + 6, 118, HEARTH_CZ + 5, MAT.cellarStoneMid, 'ashlar');
  g.box(HEARTH_CX - 5, 118, HEARTH_CZ - 4, HEARTH_CX + 5, 152, HEARTH_CZ + 4, MAT.cellarStoneLight, 'ashlar');
  g.box(HEARTH_CX - 6, 149, HEARTH_CZ - 5, HEARTH_CX + 6, 151, HEARTH_CZ + 5, MAT.copperPatina, 'metal');
  for (const dx of [-4, 4]) {
    for (const dz of [-3, 3]) {
      g.box(HEARTH_CX + dx - 1, 152, HEARTH_CZ + dz - 1, HEARTH_CX + dx + 1, 155, HEARTH_CZ + dz + 1, MAT.cellarStoneDark, 'ashlar');
    }
  }
  g.box(HEARTH_CX - 6, 156, HEARTH_CZ - 5, HEARTH_CX + 6, 157, HEARTH_CZ + 5, MAT.cellarStoneDark, 'ashlar');
  // Carve empty furnace firebox facing +Z and TRUE vertical through-flue all the way to chimney top
  g.clear(HEARTH_CX - 5, FLOOR_Y + 2, HEARTH_CZ - 3, HEARTH_CX + 5, FLOOR_Y + 17, HZ1 + 1);
  g.clear(HEARTH_CX - 2, FLOOR_Y + 17, HEARTH_CZ - 2, HEARTH_CX + 2, 155, HEARTH_CZ + 2);
  // Iron grate bars inside empty furnace firebox (no fire or smoke)
  for (let gx = HEARTH_CX - 4; gx <= HEARTH_CX + 4; gx += 2) {
    g.box(gx, FLOOR_Y + 2, HEARTH_CZ - 1, gx, FLOOR_Y + 3, HZ1 - 1, MAT.ironDark, 'metal');
  }

  // 7. Interior Alchemical Workshop: Retort Copper Alembic, Potion Shelves & Stone Experiment Table
  // Curved-neck copper distillation alembic standing beside the furnace
  const AX = HX1 + 10;
  const AZ = C + 14;
  g.box(AX - 6, FLOOR_Y + 1, AZ - 6, AX + 6, FLOOR_Y + 9, AZ + 6, MAT.cellarStoneMid, 'ashlar');
  g.box(AX - 5, FLOOR_Y + 9, AZ - 5, AX + 5, FLOOR_Y + 19, AZ + 5, MAT.copperBright, 'metal');
  g.box(AX - 3, FLOOR_Y + 19, AZ - 3, AX + 3, FLOOR_Y + 25, AZ + 3, MAT.copperPatina, 'metal');
  // Swan-neck copper distillation coil arcing to receiver stand
  g.box(AX - 1, FLOOR_Y + 25, AZ - 1, AX + 1, FLOOR_Y + 30, AZ + 1, MAT.copperBright, 'metal');
  g.box(AX + 1, FLOOR_Y + 29, AZ - 1, AX + 14, FLOOR_Y + 30, AZ + 1, MAT.copperBright, 'metal');
  g.box(AX + 13, FLOOR_Y + 14, AZ - 1, AX + 14, FLOOR_Y + 29, AZ + 1, MAT.copperBright, 'metal');
  g.box(AX + 10, FLOOR_Y + 1, AZ - 4, AX + 17, FLOOR_Y + 13, AZ + 4, MAT.timberDark, 'timber');

  // Multi-tier potion-bottle wall shelves along left interior wall
  const SX0 = A + 6;
  const SX1 = A + 16;
  const SZ0 = MID_Z - 18;
  const SZ1 = MID_Z + 22;
  for (const sz of [SZ0, MID_Z, SZ1]) {
    g.box(SX0, FLOOR_Y + 1, sz - 1, SX1, FLOOR_Y + 34, sz + 1, MAT.timberDark, 'timber');
  }
  for (const sy of [FLOOR_Y + 10, FLOOR_Y + 20, FLOOR_Y + 30]) {
    g.box(SX0, sy, SZ0, SX1, sy + 1, SZ1, MAT.timberMid, 'timber');
    // Potion flasks arrayed on each shelf
    for (let pz = SZ0 + 4; pz <= SZ1 - 4; pz += 6) {
      const pCol = pz % 12 === 0 ? MAT.potionEmerald : MAT.potionRuby;
      g.box(SX0 + 3, sy + 2, pz - 1, SX0 + 6, sy + 6, pz + 1, pCol, 'glaze');
    }
  }

  // Heavy Stone Experiment Table on center-right with brass balance & glowing flasks
  const TX = MID_X + 20;
  const TZ = MID_Z + 4;
  g.box(TX - 14, FLOOR_Y + 1, TZ - 8, TX - 10, FLOOR_Y + 13, TZ + 8, MAT.cellarStoneDark, 'ashlar');
  g.box(TX + 10, FLOOR_Y + 1, TZ - 8, TX + 14, FLOOR_Y + 13, TZ + 8, MAT.cellarStoneDark, 'ashlar');
  g.box(TX - 16, FLOOR_Y + 13, TZ - 10, TX + 16, FLOOR_Y + 15, TZ + 10, MAT.cellarTrim, 'ashlar');
  // Brass balance scale & glowing flask on experiment table
  g.box(TX - 2, FLOOR_Y + 16, TZ - 1, TX, FLOOR_Y + 24, TZ + 1, MAT.brassGold, 'metal');
  g.box(TX - 8, FLOOR_Y + 23, TZ, TX + 6, FLOOR_Y + 24, TZ, MAT.brassGold, 'metal');
  g.box(TX + 9, FLOOR_Y + 16, TZ - 3, TX + 12, FLOOR_Y + 21, TZ, PALETTE.lampBlue, 'emissive_lamp');

  // 8. Amber & Ethereal-Blue Alchemical Flask Lamps (emissive_lamp)
  for (const [lx, ly, lz, col] of [
    [MID_X - 18, FLOOR_Y + 32, D_WALL + 5, PALETTE.lampAmber],
    [MID_X + 18, FLOOR_Y + 32, D_WALL + 5, PALETTE.lampBlue],
    [MID_X - 24, PLATE - 12, C + 36, PALETTE.lampBlue],
    [MID_X + 24, PLATE - 12, C + 36, PALETTE.lampAmber],
    [MID_X - 24, PLATE - 12, D_WALL - 34, PALETTE.lampAmber],
    [MID_X + 24, PLATE - 12, D_WALL - 34, PALETTE.lampBlue],
    [MID_X, PLATE - 8, MID_Z, PALETTE.lampAmber],
  ]) {
    buildFlaskLamp(g, lx, ly, lz, col);
  }

  // 9. Alchemical Star-Chart Tapestries & Hermetic Dust-Proof Curtains (14 clothParts, all pin: 'top')
  for (const [bx, bz] of [
    [MID_X - 28, D_WALL + 5],
    [MID_X + 28, D_WALL + 5],
    [MID_X - 28, C - 5],
    [MID_X + 28, C - 5],
  ]) {
    g.box(bx - 4, PLATE - 6, bz - 1, bx + 4, PLATE - 5, bz + 1, MAT.brassGold, 'metal');
    clothRecords.push({
      x: bx,
      y: PLATE - 22,
      z: bz,
      w: 0.9,
      h: 2.15,
      tint: PALETTE.chartIndigo,
    });
  }
  // 2 Thick hermetic curtains flanking iron-hooped doorway
  clothRecords.push({ x: MID_X - 14, y: DOOR_SPRING - 2, z: D_WALL + 4, w: 0.78, h: 1.85, tint: PALETTE.curtainPlum });
  clothRecords.push({ x: MID_X + 14, y: DOOR_SPRING - 2, z: D_WALL + 4, w: 0.78, h: 1.85, tint: PALETTE.curtainPlum });
  // 4 Corner guild pennants
  for (const [bx, bz] of [
    [A - 6, C + 14],
    [B + 6, C + 14],
    [A - 6, D_WALL - 14],
    [B + 6, D_WALL - 14],
  ]) {
    clothRecords.push({
      x: bx,
      y: PLATE - 18,
      z: bz,
      w: 0.75,
      h: 1.8,
      tint: PALETTE.trimGold,
    });
  }
  // 4 Side-wall star-chart & hermetic curtains
  clothRecords.push({ x: A - 6, y: PLATE - 20, z: MID_Z - 14, w: 0.82, h: 1.9, tint: PALETTE.chartIndigo });
  clothRecords.push({ x: A - 6, y: PLATE - 20, z: MID_Z + 14, w: 0.82, h: 1.9, tint: PALETTE.curtainPlum });
  clothRecords.push({ x: B + 6, y: PLATE - 20, z: MID_Z - 14, w: 0.82, h: 1.9, tint: PALETTE.chartIndigo });
  clothRecords.push({ x: B + 6, y: PLATE - 20, z: MID_Z + 14, w: 0.82, h: 1.9, tint: PALETTE.curtainPlum });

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
        phase: idx * 0.51,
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
    skirtStyle: 'cut_stone_cellar_plinth_sunken_stairwell_and_cooling_trough',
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
  handle.kineticParts = [];

    handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  return shiftHandleY(handle, MIN_Y);
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_alchemist_cellar_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_alchemist_cellar_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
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
      id: 'alchemist_hermetic_cellar_station',
      kind: 'station',
      domain: 'alchemy_cellar',
      socket: 'sock_alchemist_cellar_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'condenser_cooling_stone_trough',
    closedShell: true,
    initialMass: 0,
    shape: 'dry_masonry_cooling_basin',
    floorY: -0.25,
    rimY: 0.25,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,8.5,8.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"alchemist_hermetic_cellar_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":3,"floorY":0,"ceiling":4.625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"alchemist_hermetic_cellar_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"alchemist_hermetic_cellar_hall","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":3,"floorY":0,"ceiling":4.625},{"roomId":"alchemist_hermetic_cellar_hall_alcove","floorId":0,"floorY":0,"ceiling":4.625,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":3}],"connectors":[{"id":"door_alt_alchemist_hermetic_cellar_hall_alcove","kind":"doorway","from":"alchemist_hermetic_cellar_hall","to":"alchemist_hermetic_cellar_hall_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"alchemist_hermetic_cellar_hall_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"alchemist_hermetic_cellar_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
