import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 8) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};

export const entryId = 'c9_dws_enc_subterranean_moss_conservatory';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 200;
const H = 160;
const D = 176;

const A = 26;
const B = 174;
const C = 28;
const D_WALL = 148;
const MID_X = 100;
const MID_Z = 88;

const FLOOR_Y = 20;
const MID_Y = 48;
const PLATE = 84;

const PALETTE = Object.freeze({
  mossStoneDark: qPaint('ashlar', 0x454e48, 8),
  mossStoneMid: qPaint('ashlar', 0x5c685e, 8),
  mossStoneLight: qPaint('ashlar', 0x7b887a, 8),
  mossStoneCap: qPaint('ashlar', 0x9aa694, 8),
  mossPatchDark: qPaint('fur', 0x2f5936, 8),
  mossPatchMid: qPaint('fur', 0x457d42, 8),
  mossPatchBright: qPaint('fur', 0x6ba653, 8),
  loamSoil: qPaint('plaster', 0x3d3024, 8),
  ironDark: qPaint('metal', 0x262d30, 8),
  ironMid: qPaint('metal', 0x3b454a, 8),
  bronzePatina: qPaint('metal', 0x4a7365, 8),
  bronzeTrim: qPaint('metal', 0xa68549, 8),
  timberBench: qPaint('timber', 0x6b4c35, 8),
  terracotta: qPaint('plaster', 0xa85b3b, 8),
  linenShade: 0xd9d4c1,
  bannerSage: 0x3d6e54,
  bannerGold: 0xc9a44f,
  lampPhotoGreen: 0x6dffb8,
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
  shortName: 'subterranean_moss_conservatory',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin: Object.freeze({
    id: 'drip_irrigation_stone_cistern',
    shape: 'dry_masonry_rectangular_drip_cistern',
    floorY: +((12 - GRADE) * VS).toFixed(4),
    rimY: +((FLOOR_Y + 4 - GRADE) * VS).toFixed(4),
    outlets: Object.freeze([
      Object.freeze({
        side: 'left',
        gridPos: Object.freeze([MID_X - 20, 14, MID_Z]),
        widthMeters: +(6 * VS).toFixed(4),
      }),
      Object.freeze({
        side: 'right',
        gridPos: Object.freeze([MID_X + 20, 14, MID_Z]),
        widthMeters: +(6 * VS).toFixed(4),
      }),
    ]),
    gridBounds: Object.freeze({
      minX: MID_X - 20,
      maxX: MID_X + 20,
      minY: 12,
      maxY: FLOOR_Y + 4,
      minZ: MID_Z - 11,
      maxZ: MID_Z + 11,
    }),
  }),
  style: 'deepwell_secret_moss_stone_and_cast_iron_conservatory',
  features: Object.freeze([
    'moss_stone_dwarf_wall_plinth_buttresses_and_entry_steps_grounded_to_gy0',
    'recessed_stone_ventilation_grilles_and_stepped_buttress_piers',
    'cast_iron_and_bronze_ribbed_barrel_vault_with_clerestory_ridge_lantern',
    'pass_through_real_glass_conservatory_bays_and_ridge_skylights',
    'draped_linen_shade_curtains_and_botanical_specimen_banners',
    'hollow_dry_stone_drip_irrigation_cistern_with_bronze_risers',
    'stepped_moss_cultivation_terraces_potting_bench_and_hanging_moss_balls',
    'cyan_green_photosynthetic_crystal_grow_lamps',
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
      id: 'subterranean_moss_conservatory_nave',
      name: 'Subterranean Moss Conservatory Nave',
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

function buildPhotoLamp(g, cx, cy, cz) {
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 1, cz + 2, PALETTE.bronzeTrim, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PALETTE.bronzeTrim, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 4, cz + dz, PALETTE.ironDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, PALETTE.lampPhotoGreen, 'emissive_lamp');
}

function carveVentGrilleZ(g, vx, vy, vz, halfW, halfH, outDir) {
  g.clear(vx - halfW, vy - halfH, vz - 3, vx + halfW, vy + halfH, vz + 3);
  g.box(vx - halfW - 2, vy - halfH - 2, vz + outDir * 1, vx + halfW + 2, vy - halfH - 1, vz + outDir * 3, PALETTE.mossStoneCap, 'ashlar');
  g.box(vx - halfW - 2, vy + halfH + 1, vz + outDir * 1, vx + halfW + 2, vy + halfH + 2, vz + outDir * 3, PALETTE.mossStoneCap, 'ashlar');
  g.box(vx - halfW - 2, vy - halfH, vz + outDir * 1, vx - halfW - 1, vy + halfH, vz + outDir * 3, PALETTE.mossStoneLight, 'ashlar');
  g.box(vx + halfW + 1, vy - halfH, vz + outDir * 1, vx + halfW + 2, vy + halfH, vz + outDir * 3, PALETTE.mossStoneLight, 'ashlar');
  for (let bx = vx - halfW + 2; bx <= vx + halfW - 2; bx += 3) {
    g.box(bx, vy - halfH, vz, bx, vy + halfH, vz + outDir, PALETTE.ironDark, 'metal');
  }
}

function carveVentGrilleX(g, vx, vy, vz, halfW, halfH, outDir) {
  g.clear(vx - 3, vy - halfH, vz - halfW, vx + 3, vy + halfH, vz + halfW);
  g.box(vx + outDir * 1, vy - halfH - 2, vz - halfW - 2, vx + outDir * 3, vy - halfH - 1, vz + halfW + 2, PALETTE.mossStoneCap, 'ashlar');
  g.box(vx + outDir * 1, vy + halfH + 1, vz - halfW - 2, vx + outDir * 3, vy + halfH + 2, vz + halfW + 2, PALETTE.mossStoneCap, 'ashlar');
  g.box(vx + outDir * 1, vy - halfH, vz - halfW - 2, vx + outDir * 3, vy + halfH, vz - halfW - 1, PALETTE.mossStoneLight, 'ashlar');
  g.box(vx + outDir * 1, vy - halfH, vz + halfW + 1, vx + outDir * 3, vy + halfH, vz + halfW + 2, PALETTE.mossStoneLight, 'ashlar');
  for (let bz = vz - halfW + 2; bz <= vz + halfW - 2; bz += 3) {
    g.box(vx, vy - halfH, bz, vx + outDir, vy + halfH, bz, PALETTE.ironDark, 'metal');
  }
}

function carveConservatoryWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 5, wx + halfW, wy + halfH, wz + 5);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, PALETTE.mossStoneCap, 'ashlar');
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 4, PALETTE.bronzePatina, 'metal');
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 2, wz + 3, PALETTE.ironMid, 'metal');
  g.box(wx - halfW, wy + halfH + 2, wz + outDir * 2, wx + halfW, wy + halfH + 4, wz + outDir * 4, PALETTE.bronzeTrim, 'metal');
  g.box(wx - halfW - 2, wy - halfH, wz - 2, wx - halfW - 1, wy + halfH, wz + 2, PALETTE.ironDark, 'metal');
  g.box(wx + halfW + 1, wy - halfH, wz - 2, wx + halfW + 2, wy + halfH, wz + 2, PALETTE.ironDark, 'metal');
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, PALETTE.bronzePatina, 'metal');
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, PALETTE.bronzePatina, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xc2f2dc,
  });
}

function carveConservatoryWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 5, wy - halfH, wz - halfW, wx + 5, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, PALETTE.mossStoneCap, 'ashlar');
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 4, wy - halfH - 2, wz + halfW + 3, PALETTE.bronzePatina, 'metal');
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 2, wz + halfW + 2, PALETTE.ironMid, 'metal');
  g.box(wx + outDir * 2, wy + halfH + 2, wz - halfW, wx + outDir * 4, wy + halfH + 4, wz + halfW, PALETTE.bronzeTrim, 'metal');
  g.box(wx - 2, wy - halfH, wz - halfW - 2, wx + 2, wy + halfH, wz - halfW - 1, PALETTE.ironDark, 'metal');
  g.box(wx - 2, wy - halfH, wz + halfW + 1, wx + 2, wy + halfH, wz + halfW + 2, PALETTE.ironDark, 'metal');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, PALETTE.bronzePatina, 'metal');
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, PALETTE.bronzePatina, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xc2f2dc,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  // 1. Mossy Stone Plinth, Grounded Buttress Footings & Front/Rear Entry Steps (gy = 0)
  g.box(A - 7, 0, C - 7, B + 7, GRADE, D_WALL + 7, PALETTE.mossStoneDark, 'ashlar');
  g.box(A - 5, GRADE + 1, C - 5, B + 5, FLOOR_Y - 1, D_WALL + 5, PALETTE.mossStoneMid, 'ashlar');
  g.box(A - 6, FLOOR_Y - 2, C - 6, B + 6, FLOOR_Y, D_WALL + 6, PALETTE.mossStoneCap, 'ashlar');

  // Front & rear entry stone steps grounded down to gy = 0
  for (let s = 0; s < 5; s++) {
    const syTop = FLOOR_Y - s * 4;
    const szF0 = D_WALL + 6 + s * 2;
    const szR1 = C - 6 - s * 2;
    const col = s % 2 === 0 ? PALETTE.mossStoneLight : PALETTE.mossStoneCap;
    g.box(MID_X - 16, 0, szF0, MID_X + 16, Math.max(2, syTop), szF0 + 2, col, 'ashlar');
    g.box(MID_X - 16, 0, szR1 - 2, MID_X + 16, Math.max(2, syTop), szR1, col, 'ashlar');
  }
  // Low mossy stone cheek walls flanking entry steps (grounded to gy = 0)
  for (const side of [-1, 1]) {
    g.box(MID_X + side * 17 - 2, 0, D_WALL + 4, MID_X + side * 17 + 2, FLOOR_Y + 6, D_WALL + 14, PALETTE.mossStoneDark, 'ashlar');
    g.box(MID_X + side * 17 - 2, 0, C - 14, MID_X + side * 17 + 2, FLOOR_Y + 6, C - 4, PALETTE.mossStoneDark, 'ashlar');
  }

  // 2. Hollow Dry-Stone Drip-Irrigation Cistern Basin in Central Nave (ZERO water voxels!)
  // Raised mossy stone cistern curb (FLOOR_Y..FLOOR_Y + 4)
  g.box(MID_X - 23, FLOOR_Y, MID_Z - 14, MID_X + 23, FLOOR_Y + 4, MID_Z + 14, PALETTE.mossStoneCap, 'ashlar');
  g.box(MID_X - 24, FLOOR_Y + 3, MID_Z - 15, MID_X + 24, FLOOR_Y + 4, MID_Z + 15, PALETTE.mossStoneLight, 'ashlar');
  // Hollow dry stone cistern cavity down to gy = 12 (solid stone bed at gy = 0..11)
  g.clear(MID_X - 19, 12, MID_Z - 10, MID_X + 19, FLOOR_Y + 5, MID_Z + 10);
  // Dry overflow drip channels leading left and right toward moss cultivation terraces
  g.clear(MID_X - 34, FLOOR_Y - 1, MID_Z - 2, MID_X - 20, FLOOR_Y + 1, MID_Z + 2);
  g.clear(MID_X + 20, FLOOR_Y - 1, MID_Z - 2, MID_X + 34, FLOOR_Y + 1, MID_Z + 2);
  // Bronze drip-irrigation standpipes and valves along cistern corners
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = MID_X + sx * 21;
      const pz = MID_Z + sz * 12;
      g.box(px - 1, FLOOR_Y + 4, pz - 1, px + 1, FLOOR_Y + 12, pz + 1, PALETTE.bronzePatina, 'metal');
      g.box(px - 2, FLOOR_Y + 11, pz - 2, px + 2, FLOOR_Y + 12, pz + 2, PALETTE.bronzeTrim, 'metal');
    }
  }

  // 3. Lower Mossy Stone Dwarf Wall (FLOOR_Y..MID_Y) & Upper Cast-Iron Frame Wall (MID_Y..PLATE)
  // Lower thick mossy stone dwarf wall (4 voxels thick)
  g.box(A, FLOOR_Y, C, B, MID_Y, C + 3, PALETTE.mossStoneMid, 'ashlar');
  g.box(A, FLOOR_Y, D_WALL - 3, B, MID_Y, D_WALL, PALETTE.mossStoneMid, 'ashlar');
  g.box(A, FLOOR_Y, C, A + 3, MID_Y, D_WALL, PALETTE.mossStoneMid, 'ashlar');
  g.box(B - 3, FLOOR_Y, C, B, MID_Y, D_WALL, PALETTE.mossStoneMid, 'ashlar');

  // Living moss patches clinging along the exterior dwarf wall courses
  for (let mx = A + 8; mx <= B - 12; mx += 18) {
    g.box(mx, FLOOR_Y + 3, D_WALL, mx + 6, FLOOR_Y + 9, D_WALL + 2, PALETTE.mossPatchDark, 'foliage');
    g.box(mx + 2, FLOOR_Y + 6, D_WALL + 1, mx + 5, FLOOR_Y + 12, D_WALL + 2, PALETTE.mossPatchMid, 'foliage');
    g.box(mx + 4, FLOOR_Y + 3, C - 2, mx + 10, FLOOR_Y + 10, C, PALETTE.mossPatchDark, 'foliage');
    g.box(mx + 6, FLOOR_Y + 7, C - 2, mx + 9, FLOOR_Y + 13, C - 1, PALETTE.mossPatchBright, 'foliage');
  }
  for (let mz = C + 10; mz <= D_WALL - 14; mz += 18) {
    g.box(A - 2, FLOOR_Y + 4, mz, A, FLOOR_Y + 11, mz + 6, PALETTE.mossPatchDark, 'foliage');
    g.box(A - 2, FLOOR_Y + 8, mz + 2, A - 1, FLOOR_Y + 14, mz + 5, PALETTE.mossPatchMid, 'foliage');
    g.box(B, FLOOR_Y + 4, mz + 2, B + 2, FLOOR_Y + 11, mz + 8, PALETTE.mossPatchDark, 'foliage');
    g.box(B + 1, FLOOR_Y + 7, mz + 4, B + 2, FLOOR_Y + 13, mz + 7, PALETTE.mossPatchBright, 'foliage');
  }

  // Upper conservatory perimeter wall shell (MID_Y..PLATE, iron-framed spandrels & mullions)
  g.box(A, MID_Y, C, B, PLATE, C + 3, PALETTE.ironDark, 'metal');
  g.box(A, MID_Y, D_WALL - 3, B, PLATE, D_WALL, PALETTE.ironDark, 'metal');
  g.box(A, MID_Y, C, A + 3, PLATE, D_WALL, PALETTE.ironDark, 'metal');
  g.box(B - 3, MID_Y, C, B, PLATE, D_WALL, PALETTE.ironDark, 'metal');

  // Horizontal coping sill at MID_Y, bronze transom rail at MID_Y + 18, and projecting cornice at PLATE
  for (const [bandY, bandCol, mat] of [
    [MID_Y - 1, PALETTE.mossStoneCap, 'ashlar'],
    [MID_Y + 18, PALETTE.bronzePatina, 'metal'],
    [PLATE - 3, PALETTE.bronzeTrim, 'metal'],
  ]) {
    g.box(A - 3, bandY, C - 3, B + 3, bandY + 2, C + 1, bandCol, mat);
    g.box(A - 3, bandY, D_WALL - 1, B + 3, bandY + 2, D_WALL + 3, bandCol, mat);
    g.box(A - 3, bandY, C - 3, A + 1, bandY + 2, D_WALL + 3, bandCol, mat);
    g.box(B - 1, bandY, C - 3, B + 3, bandY + 2, D_WALL + 3, bandCol, mat);
  }

  // Stepped mossy-stone buttress piers (grounded to gy = 0) & upper cast-iron pilasters on all 4 facades
  const frontPierXs = [A + 22, A + 44, MID_X - 18, MID_X + 18, B - 44, B - 22];
  for (const px of frontPierXs) {
    // Front buttress & iron column
    g.box(px - 3, 0, D_WALL - 1, px + 3, FLOOR_Y + 10, D_WALL + 5, PALETTE.mossStoneDark, 'ashlar');
    g.box(px - 2, FLOOR_Y + 10, D_WALL - 1, px + 2, MID_Y + 1, D_WALL + 4, PALETTE.mossStoneLight, 'ashlar');
    g.box(px - 2, MID_Y + 1, D_WALL - 1, px + 2, PLATE, D_WALL + 3, PALETTE.ironMid, 'metal');
    // Rear buttress & iron column
    g.box(px - 3, 0, C - 5, px + 3, FLOOR_Y + 10, C + 1, PALETTE.mossStoneDark, 'ashlar');
    g.box(px - 2, FLOOR_Y + 10, C - 4, px + 2, MID_Y + 1, C + 1, PALETTE.mossStoneLight, 'ashlar');
    g.box(px - 2, MID_Y + 1, C - 3, px + 2, PLATE, C + 1, PALETTE.ironMid, 'metal');
  }
  const sidePierZs = [C + 24, C + 48, D_WALL - 48, D_WALL - 24];
  for (const pz of sidePierZs) {
    // Left buttress & iron column
    g.box(A - 5, 0, pz - 3, A + 1, FLOOR_Y + 10, pz + 3, PALETTE.mossStoneDark, 'ashlar');
    g.box(A - 4, FLOOR_Y + 10, pz - 2, A + 1, MID_Y + 1, pz + 2, PALETTE.mossStoneLight, 'ashlar');
    g.box(A - 3, MID_Y + 1, pz - 2, A + 1, PLATE, pz + 2, PALETTE.ironMid, 'metal');
    // Right buttress & iron column
    g.box(B - 1, 0, pz - 3, B + 5, FLOOR_Y + 10, pz + 3, PALETTE.mossStoneDark, 'ashlar');
    g.box(B - 1, FLOOR_Y + 10, pz - 2, B + 4, MID_Y + 1, pz + 2, PALETTE.mossStoneLight, 'ashlar');
    g.box(B - 1, MID_Y + 1, pz - 2, B + 3, PLATE, pz + 2, PALETTE.ironMid, 'metal');
  }
  // Heavy corner mossy-stone piers grounded to gy = 0 with bronze capitals
  for (const [cx, cz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    g.box(cx - 5, 0, cz - 5, cx + 5, FLOOR_Y + 12, cz + 5, PALETTE.mossStoneDark, 'ashlar');
    g.box(cx - 4, FLOOR_Y + 12, cz - 4, cx + 4, MID_Y + 2, cz + 4, PALETTE.mossStoneLight, 'ashlar');
    g.box(cx - 4, MID_Y + 2, cz - 4, cx + 4, PLATE + 2, cz + 4, PALETTE.ironMid, 'metal');
    g.box(cx - 5, PLATE - 4, cz - 5, cx + 5, PLATE - 1, cz + 5, PALETTE.bronzeTrim, 'metal');
  }

  // 4. Recessed Stone Ventilation Grilles in Lower Dwarf Wall (all 4 facades)
  for (const vx of [A + 11, A + 33, A + 56, B - 56, B - 33, B - 11]) {
    carveVentGrilleZ(g, vx, FLOOR_Y + 14, D_WALL, 5, 5, 1);
    carveVentGrilleZ(g, vx, FLOOR_Y + 14, C, 5, 5, -1);
  }
  for (const vz of [C + 12, C + 36, MID_Z, D_WALL - 36, D_WALL - 12]) {
    carveVentGrilleX(g, A, FLOOR_Y + 14, vz, 5, 5, -1);
    carveVentGrilleX(g, B, FLOOR_Y + 14, vz, 5, 5, 1);
  }

  // 5. Front & Rear Arched Conservatory Portals using wallFrame + steppedPier + archRing
  const DOOR_HW = 11;
  const DOOR_SPRING = FLOOR_Y + 28;
  const DOOR_TOP = DOOR_SPRING + DOOR_HW;
  for (const [faceName, planeZ] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    const stampRaw = wallFrame(g, faceName, planeZ);
    const stamp = (u0, v0, d0, u1, v1, d1, color, key) => stampRaw(u0, v0, d0, u1, v1, d1, color, key ?? 'ashlar');
    g.clear(MID_X - DOOR_HW, FLOOR_Y + 1, planeZ - 5, MID_X + DOOR_HW, DOOR_TOP, planeZ + 5);
    steppedPier(stamp, {
      center: MID_X - DOOR_HW - 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.mossStoneLight,
      trim: PALETTE.mossStoneCap,
    });
    steppedPier(stamp, {
      center: MID_X + DOOR_HW + 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.mossStoneLight,
      trim: PALETTE.mossStoneCap,
    });
    archRing(stamp, {
      center: MID_X,
      spring: DOOR_SPRING,
      radius: DOOR_HW,
      thickness: 4,
      depth: 4,
      stone: PALETTE.mossStoneCap,
      joint: PALETTE.bronzePatina,
      key: PALETTE.bronzeTrim,
    });
  }

  // 6. Pass-Through Cast-Iron Mullioned Real Glass Conservatory Windows on All 4 Facades (26 wall panes)
  const WIN_Y = MID_Y + 17;
  // Front facade: 6 tall bays + 1 arched transom above portal = 7
  for (const wx of [A + 11, A + 33, A + 56, B - 56, B - 33, B - 11]) {
    carveConservatoryWindowZ(g, wx, WIN_Y, D_WALL, 6, 11, 1, paneRecords);
  }
  carveConservatoryWindowZ(g, MID_X, PLATE - 11, D_WALL, 7, 5, 1, paneRecords);
  // Rear facade: 6 tall bays + 1 arched transom above portal = 7
  for (const wx of [A + 11, A + 33, A + 56, B - 56, B - 33, B - 11]) {
    carveConservatoryWindowZ(g, wx, WIN_Y, C, 6, 11, -1, paneRecords);
  }
  carveConservatoryWindowZ(g, MID_X, PLATE - 11, C, 7, 5, -1, paneRecords);
  // Left facade: 5 tall bays + 1 central upper lunette = 6
  for (const wz of [C + 12, C + 36, MID_Z, D_WALL - 36, D_WALL - 12]) {
    carveConservatoryWindowX(g, A, WIN_Y, wz, 7, 11, -1, paneRecords);
  }
  // Right facade: 5 tall bays = 5
  for (const wz of [C + 12, C + 36, MID_Z, D_WALL - 36, D_WALL - 12]) {
    carveConservatoryWindowX(g, B, WIN_Y, wz, 7, 11, 1, paneRecords);
  }

  // 7. Cast-Iron & Bronze Ribbed Barrel-Vaulted Conservatory Dome & Clerestory Ridge Lantern (PLATE..148)
  const VAULT_HALF_Z = Math.floor((D_WALL - C) * 0.5) + 4; // 64
  const VAULT_HEIGHT = 38;
  const RIB_XS = [A, A + 22, A + 44, MID_X - 18, MID_X, MID_X + 18, B - 44, B - 22, B];

  // Outer curved bronze eaves & longitudinal purlin rails along the barrel vault
  for (let step = 0; step <= VAULT_HEIGHT; step += 2) {
    const t = step / VAULT_HEIGHT;
    const hz = Math.max(12, Math.round(VAULT_HALF_Z * Math.sqrt(Math.max(0, 1 - t * t))));
    const ry = PLATE + step;
    const isPurlin = step % 8 === 0 || step === VAULT_HEIGHT;

    if (isPurlin) {
      // Longitudinal cast-iron / bronze purlin beams running A..B on front & rear vault slopes
      const col = step % 16 === 0 ? PALETTE.bronzeTrim : PALETTE.bronzePatina;
      g.box(A - 2, ry, MID_Z + hz - 2, B + 2, ry + 2, MID_Z + hz + 1, col, 'metal');
      g.box(A - 2, ry, MID_Z - hz - 1, B + 2, ry + 2, MID_Z - hz + 2, col, 'metal');
    }

    // Transverse arched cast-iron/bronze ribs at RIB_XS
    for (const rx of RIB_XS) {
      const rCol = rx === A || rx === B || rx === MID_X ? PALETTE.bronzeTrim : PALETTE.ironMid;
      g.box(rx - 2, ry, MID_Z + hz - 3, rx + 2, ry + 2, MID_Z + hz + 2, rCol, 'metal');
      g.box(rx - 2, ry, MID_Z - hz - 2, rx + 2, ry + 2, MID_Z - hz + 3, rCol, 'metal');
    }

    // End gable radial bars & spandrel arches at left (A) and right (B) vault ends
    if (step < VAULT_HEIGHT - 2) {
      g.box(A, ry, MID_Z - hz, A + 2, ry + 2, MID_Z - hz + 4, PALETTE.ironDark, 'metal');
      g.box(A, ry, MID_Z + hz - 4, A + 2, ry + 2, MID_Z + hz, PALETTE.ironDark, 'metal');
      g.box(B - 2, ry, MID_Z - hz, B, ry + 2, MID_Z - hz + 4, PALETTE.ironDark, 'metal');
      g.box(B - 2, ry, MID_Z + hz - 4, B, ry + 2, MID_Z + hz, PALETTE.ironDark, 'metal');
    }
  }
  // End gable vertical iron mullions & real glass lunette panes at left (A) & right (B)
  for (const gx of [A, B]) {
    g.box(gx - 1, PLATE, MID_Z - 1, gx + 1, PLATE + VAULT_HEIGHT, MID_Z + 1, PALETTE.bronzeTrim, 'metal');
    g.box(gx - 1, PLATE, MID_Z - 26, gx + 1, PLATE + 30, MID_Z - 24, PALETTE.ironMid, 'metal');
    g.box(gx - 1, PLATE, MID_Z + 24, gx + 1, PLATE + 30, MID_Z + 26, PALETTE.ironMid, 'metal');
    paneRecords.push({
      x: gx,
      y: PLATE + 16,
      z: MID_Z - 13,
      w: +(22 * VS).toFixed(4),
      h: +(22 * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint: 0xc2f2dc,
    });
    paneRecords.push({
      x: gx,
      y: PLATE + 16,
      z: MID_Z + 13,
      w: +(22 * VS).toFixed(4),
      h: +(22 * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint: 0xc2f2dc,
    });
  }

  // Raised Clerestory Ventilation Ridge Lantern (PLATE + 36..PLATE + 56) with 8 real glass skylight panes
  const LAN_Y0 = PLATE + 36;
  const LAN_Y1 = PLATE + 50;
  const LAN_HZ = 14;
  g.box(A + 10, LAN_Y0, MID_Z - LAN_HZ, B - 10, LAN_Y0 + 2, MID_Z + LAN_HZ, PALETTE.ironDark, 'metal');
  g.clear(A + 13, LAN_Y0, MID_Z - LAN_HZ + 3, B - 13, LAN_Y0 + 2, MID_Z + LAN_HZ - 3);
  g.box(A + 8, LAN_Y1, MID_Z - LAN_HZ - 2, B - 8, LAN_Y1 + 2, MID_Z + LAN_HZ + 2, PALETTE.bronzePatina, 'metal');
  // Pitched bronze ridge cresting cap over lantern
  for (let s = 0; s <= 6; s++) {
    const rHz = Math.max(2, LAN_HZ - s * 2);
    const col = s % 2 === 0 ? PALETTE.bronzePatina : PALETTE.bronzeTrim;
    g.box(A + 9 + s, LAN_Y1 + 2 + s, MID_Z - rHz, B - 9 - s, LAN_Y1 + 3 + s, MID_Z + rHz, col, 'metal');
  }
  // Clerestory lantern vertical iron posts & 8 glass panes (4 front-facing + 4 rear-facing)
  const LAN_POST_XS = [A + 12, A + 42, A + 72, MID_X, B - 72, B - 42, B - 12];
  for (const lx of LAN_POST_XS) {
    g.box(lx - 1, LAN_Y0, MID_Z - LAN_HZ, lx + 1, LAN_Y1, MID_Z - LAN_HZ + 2, PALETTE.ironMid, 'metal');
    g.box(lx - 1, LAN_Y0, MID_Z + LAN_HZ - 2, lx + 1, LAN_Y1, MID_Z + LAN_HZ, PALETTE.ironMid, 'metal');
  }
  for (const px of [A + 27, A + 57, B - 57, B - 27]) {
    paneRecords.push({
      x: px,
      y: LAN_Y0 + 7,
      z: MID_Z + LAN_HZ - 1,
      w: +(24 * VS).toFixed(4),
      h: +(10 * VS).toFixed(4),
      rotY: 0,
      tint: 0xc2f2dc,
    });
    paneRecords.push({
      x: px,
      y: LAN_Y0 + 7,
      z: MID_Z - LAN_HZ + 1,
      w: +(24 * VS).toFixed(4),
      h: +(10 * VS).toFixed(4),
      rotY: 0,
      tint: 0xc2f2dc,
    });
  }
  // Three ornamental bronze botanical finials along ridge crest
  for (const fx of [A + 24, MID_X, B - 24]) {
    g.box(fx - 2, LAN_Y1 + 8, MID_Z - 2, fx + 2, LAN_Y1 + 12, MID_Z + 2, PALETTE.bronzeTrim, 'metal');
    g.box(fx - 1, LAN_Y1 + 12, MID_Z - 1, fx + 1, LAN_Y1 + 16, MID_Z + 1, PALETTE.lampPhotoGreen, 'emissive_lamp');
  }

  // 8. Interior Stepped Moss Cultivation Stone Terraces, Horticultural Workbench & Hanging Moss Ball Racks
  // Left & Right 2-tier stepped mossy stone cultivation beds
  for (const [bx0, bx1, innerDir] of [
    [A + 8, A + 34, 1],
    [B - 34, B - 8, -1],
  ]) {
    // Lower stone terrace tier
    g.box(bx0, FLOOR_Y + 1, C + 16, bx1, FLOOR_Y + 9, D_WALL - 16, PALETTE.mossStoneMid, 'ashlar');
    g.box(bx0 + 2, FLOOR_Y + 9, C + 18, bx1 - 2, FLOOR_Y + 10, D_WALL - 18, PALETTE.loamSoil, 'soil');
    // Upper recessed stone terrace tier closer to outer wall
    const ux0 = innerDir === 1 ? bx0 : bx0 + 12;
    const ux1 = innerDir === 1 ? bx1 - 12 : bx1;
    g.box(ux0, FLOOR_Y + 10, C + 20, ux1, FLOOR_Y + 18, D_WALL - 20, PALETTE.mossStoneLight, 'ashlar');
    g.box(ux0 + 2, FLOOR_Y + 18, C + 22, ux1 - 2, FLOOR_Y + 19, D_WALL - 22, PALETTE.loamSoil, 'soil');

    // Sculpted emerald & sage moss mounds on both tiers
    for (let mz = C + 24; mz <= D_WALL - 26; mz += 14) {
      const lx = innerDir === 1 ? bx1 - 6 : bx0 + 6;
      g.box(lx - 3, FLOOR_Y + 10, mz - 3, lx + 3, FLOOR_Y + 13, mz + 3, PALETTE.mossPatchDark, 'foliage');
      g.box(lx - 2, FLOOR_Y + 13, mz - 2, lx + 2, FLOOR_Y + 15, mz + 2, PALETTE.mossPatchBright, 'foliage');
      const ux = innerDir === 1 ? ux0 + 6 : ux1 - 6;
      g.box(ux - 3, FLOOR_Y + 19, mz - 2, ux + 3, FLOOR_Y + 22, mz + 4, PALETTE.mossPatchMid, 'foliage');
      g.box(ux - 2, FLOOR_Y + 22, mz - 1, ux + 2, FLOOR_Y + 24, mz + 3, PALETTE.mossPatchBright, 'foliage');
    }

    // Hanging Moss Ball Rack (iron/bronze crossbar arch over each terrace with suspended moss spheres)
    const rx = Math.round((bx0 + bx1) * 0.5);
    g.box(rx - 1, FLOOR_Y + 1, C + 18, rx + 1, FLOOR_Y + 46, C + 20, PALETTE.ironDark, 'metal');
    g.box(rx - 1, FLOOR_Y + 1, D_WALL - 20, rx + 1, FLOOR_Y + 46, D_WALL - 18, PALETTE.ironDark, 'metal');
    g.box(rx - 1, FLOOR_Y + 45, C + 18, rx + 1, FLOOR_Y + 47, D_WALL - 18, PALETTE.bronzeTrim, 'metal');
    for (let kz = C + 32; kz <= D_WALL - 32; kz += 18) {
      // Suspension wire & hanging moss ball (kokedama)
      g.box(rx, FLOOR_Y + 37, kz, rx, FLOOR_Y + 45, kz, PALETTE.bronzePatina, 'metal');
      g.box(rx - 3, FLOOR_Y + 32, kz - 3, rx + 3, FLOOR_Y + 37, kz + 3, PALETTE.mossPatchDark, 'foliage');
      g.box(rx - 2, FLOOR_Y + 31, kz - 2, rx + 2, FLOOR_Y + 38, kz + 2, PALETTE.mossPatchBright, 'foliage');
    }
  }

  // Horticultural Potting Workbench along rear-left wall bay & specimen shelf along rear-right wall bay
  const wbX0 = MID_X - 48;
  const wbX1 = MID_X - 24;
  g.box(wbX0, FLOOR_Y + 1, C + 6, wbX0 + 2, FLOOR_Y + 12, C + 15, PALETTE.ironDark, 'metal');
  g.box(wbX1 - 2, FLOOR_Y + 1, C + 6, wbX1, FLOOR_Y + 12, C + 15, PALETTE.ironDark, 'metal');
  g.box(wbX0 - 1, FLOOR_Y + 12, C + 5, wbX1 + 1, FLOOR_Y + 14, C + 16, PALETTE.timberBench, 'timber');
  // Terracotta pots & moss sample trays on workbench
  g.box(wbX0 + 3, FLOOR_Y + 14, C + 8, wbX0 + 6, FLOOR_Y + 18, C + 11, PALETTE.terracotta, 'tile');
  g.box(wbX0 + 4, FLOOR_Y + 18, C + 9, wbX0 + 5, FLOOR_Y + 20, C + 10, PALETTE.mossPatchBright, 'foliage');
  g.box(wbX0 + 10, FLOOR_Y + 14, C + 8, wbX0 + 13, FLOOR_Y + 17, C + 11, PALETTE.terracotta, 'tile');
  g.box(wbX1 - 8, FLOOR_Y + 14, C + 7, wbX1 - 2, FLOOR_Y + 16, C + 13, PALETTE.mossPatchMid, 'foliage');

  // Rear-right botanical specimen rack
  const srX0 = MID_X + 24;
  const srX1 = MID_X + 48;
  g.box(srX0, FLOOR_Y + 1, C + 6, srX1, FLOOR_Y + 12, C + 14, PALETTE.timberBench, 'timber');
  g.box(srX0 + 3, FLOOR_Y + 12, C + 8, srX0 + 10, FLOOR_Y + 16, C + 12, PALETTE.mossPatchDark, 'foliage');
  g.box(srX1 - 10, FLOOR_Y + 12, C + 8, srX1 - 3, FLOOR_Y + 17, C + 12, PALETTE.terracotta, 'tile');

  // 9. Cyan-Green Photosynthetic Crystal Grow-Lamps (emissive_lamp)
  // 4 interior suspended photosynthetic grow-lamps hanging from iron vault ribs
  for (const [lx, lz] of [
    [MID_X - 28, MID_Z - 16],
    [MID_X + 28, MID_Z - 16],
    [MID_X - 28, MID_Z + 16],
    [MID_X + 28, MID_Z + 16],
  ]) {
    g.box(lx, PLATE + 4, lz, lx, PLATE + 24, lz, PALETTE.ironDark, 'metal');
    buildPhotoLamp(g, lx, PLATE, lz);
  }
  // 4 exterior entry archway photosynthetic lamps
  for (const [lx, lz] of [
    [MID_X - 16, D_WALL + 4],
    [MID_X + 16, D_WALL + 4],
    [MID_X - 16, C - 4],
    [MID_X + 16, C - 4],
  ]) {
    buildPhotoLamp(g, lx, FLOOR_Y + 34, lz);
  }

  // 10. Draped Linen Shade Curtains & Botanical Specimen Banners (16 clothParts, all pin: 'top')
  // 4 Portal flanking linen shade curtains
  for (const [bx, bz] of [
    [MID_X - 14, D_WALL + 4],
    [MID_X + 14, D_WALL + 4],
    [MID_X - 14, C - 4],
    [MID_X + 14, C - 4],
  ]) {
    clothRecords.push({
      x: bx,
      y: DOOR_SPRING - 2,
      z: bz,
      w: 0.78,
      h: 1.85,
      tint: PALETTE.linenShade,
    });
  }
  // 4 Corner botanical specimen banners hanging from bronze brackets
  for (const [bx, bz, col] of [
    [A - 6, C + 12, PALETTE.bannerSage],
    [B + 6, C + 12, PALETTE.bannerGold],
    [A - 6, D_WALL - 12, PALETTE.bannerGold],
    [B + 6, D_WALL - 12, PALETTE.bannerSage],
  ]) {
    g.box(bx - 1, PLATE - 6, bz - 1, bx + 1, PLATE - 5, bz + 1, PALETTE.bronzeTrim, 'metal');
    clothRecords.push({
      x: bx,
      y: PLATE - 18,
      z: bz,
      w: 0.76,
      h: 1.85,
      tint: col,
    });
  }
  // 4 Exterior eave shade curtains along front & rear conservatory bays
  for (const [bx, bz, col] of [
    [A + 33, D_WALL + 5, PALETTE.linenShade],
    [B - 33, D_WALL + 5, PALETTE.linenShade],
    [A + 33, C - 5, PALETTE.bannerSage],
    [B - 33, C - 5, PALETTE.bannerSage],
  ]) {
    clothRecords.push({
      x: bx,
      y: PLATE - 16,
      z: bz,
      w: 0.85,
      h: 1.7,
      tint: col,
    });
  }
  // 4 Side-flank botanical taxonomy pennants along left & right walls
  for (const [bx, bz, col] of [
    [A - 5, MID_Z - 14, PALETTE.linenShade],
    [A - 5, MID_Z + 14, PALETTE.bannerSage],
    [B + 5, MID_Z - 14, PALETTE.bannerGold],
    [B + 5, MID_Z + 14, PALETTE.linenShade],
  ]) {
    clothRecords.push({
      x: bx,
      y: PLATE - 16,
      z: bz,
      w: 0.78,
      h: 1.75,
      tint: col,
    });
  }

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
        amplitude: 0.052,
        phase: idx * 0.48,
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
    skirtStyle: 'moss_stone_dwarf_plinth_and_dry_drip_cistern',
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
    id: 'sock_moss_conservatory_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_moss_conservatory_station',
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
      id: 'subterranean_moss_conservatory_station',
      kind: 'station',
      domain: 'moss_conservatory',
      socket: 'sock_moss_conservatory_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'drip_irrigation_stone_cistern',
    closedShell: true,
    initialMass: 0,
    shape: 'dry_masonry_rectangular_drip_cistern',
    floorY: -0.125,
    rimY: 0.625,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,9,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"subterranean_moss_conservatory_nave","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.8,"hz":3,"floorY":0,"ceiling":4.375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"subterranean_moss_conservatory_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"subterranean_moss_conservatory_nave","floorId":0,"kind":"hall","x":-1.7345,"z":0,"hx":2.0655,"hz":3,"floorY":0,"ceiling":4.375},{"roomId":"subterranean_moss_conservatory_nave_alcove","floorId":0,"floorY":0,"ceiling":4.375,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":3}],"connectors":[{"id":"door_alt_subterranean_moss_conservatory_nave_alcove","kind":"doorway","from":"subterranean_moss_conservatory_nave","to":"subterranean_moss_conservatory_nave_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.7345,0,0]},{"id":"subterranean_moss_conservatory_nave_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"subterranean_moss_conservatory_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
