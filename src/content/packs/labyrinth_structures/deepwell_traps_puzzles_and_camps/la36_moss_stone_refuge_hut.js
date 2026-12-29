import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_moss_stone_refuge_hut';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 192;
const H = 160;
const D = 184;

const A = 32;
const B = 160;
const C = 32;
const D_WALL = 148;
const MID_X = 96;
const MID_Z = 90;

const FLOOR_Y = 22;
const MID_Y = 55;
const PLATE = 88;

const PALETTE = Object.freeze({
  stoneDark: 0x464a47,
  stoneMid: 0x626863,
  stoneLight: 0x828882,
  mossDark: 0x3b5933,
  mossBright: paint('plaster', 0x5d8247),
  slateDark: 0x36424a,
  slateMid: 0x4b5b66,
  timberDark: 0x422d1e,
  timberMid: 0x63452d,
  timberWarm: paint('timber', 0x855e3d),
  plankDeck: paint('timber', 0x765437),
  ironDark: paint('metal', 0x2c3035),
  oilclothOlive: 0x555e3e,
  oilclothCanvas: 0x8a7d5d,
  signalOchre: 0xd49635,
  signalRust: 0xa6442e,
  bedBlanket: paint('silk', 0x4f6152),
  bedLinen: paint('plaster', 0xd4ccb8),
  crateWood: paint('timber', 0x916c44),
  lampWarm: 0xffd275,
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

const HEARTH_CX = A + 20;
const HEARTH_CZ = C + 10;

export const spec = Object.freeze({
  id: entryId,
  shortName: 'moss_stone_refuge_hut',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin: Object.freeze({
    id: 'damp_proof_drainage_trough',
    shape: 'dry_masonry_channel',
    gridBounds: Object.freeze({
      minX: B + 7,
      maxX: B + 12,
      minY: GRADE - 1,
      maxY: FLOOR_Y - 4,
      minZ: C + 18,
      maxZ: D_WALL - 18,
    }),
    surfaceGridY: GRADE + 2,
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'moss_stone_refuge_hearth',
        roomId: 'moss_stone_refuge_hall',
        gridCenter: Object.freeze([HEARTH_CX, FLOOR_Y + 6, HEARTH_CZ]),
        hasThroughFlue: true,
        flueTopGridY: 148,
      }),
    ]),
  }),
  style: 'deepwell_moss_limestone_refuge_hut',
  features: Object.freeze([
    'thick_mossy_limestone_plinth_grounded_to_gy0',
    'dry_masonry_damp_proof_drainage_trough_cavity',
    'rain_shelter_timber_porch_and_firewood_stack',
    'moss_draped_bluestone_slate_pitched_roof',
    'through_flue_moss_stone_fireplace_and_chimney',
    'oilcloth_damp_proof_curtains_and_expedition_signal_flags',
    'mullioned_pass_through_real_glass_windows',
    'warm_yellow_lanterns_and_interior_bunks_supply_rack',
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
      id: 'moss_stone_refuge_hall',
      name: 'Moss Stone Refuge Hall',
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

function buildMossPier(g, cx, cz, y0, y1, halfW) {
  g.box(cx - halfW - 1, y0, cz - halfW - 1, cx + halfW + 1, y0 + 6, cz + halfW + 1, PALETTE.stoneDark);
  g.box(cx - halfW, y0 + 6, cz - halfW, cx + halfW, y1 - 2, cz + halfW, PALETTE.stoneMid);
  g.box(cx - halfW - 1, y1 - 2, cz - halfW - 1, cx + halfW + 1, y1, cz + halfW + 1, PALETTE.stoneLight);
  g.box(cx - halfW, y0 + 10, cz - halfW - 1, cx + halfW - 1, y0 + 13, cz + halfW + 1, PALETTE.mossDark);
}

function buildWarmLantern(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, PALETTE.ironDark, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, PALETTE.ironDark, 'metal');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.ironDark, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 3, cz + dz, PALETTE.ironDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, PALETTE.lampWarm, 'emissive_lamp');
}

function carveMullionedWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 4, wx + halfW, wy + halfH, wz + 4);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, PALETTE.timberDark);
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, PALETTE.stoneLight);
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, PALETTE.timberDark);
  g.box(wx - halfW - 3, wy + halfH + 2, wz + outDir * 2, wx + halfW + 3, wy + halfH + 4, wz + outDir * 4, PALETTE.timberMid);
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, PALETTE.timberDark);
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, PALETTE.timberDark);
  g.box(wx - halfW - 2, wy + halfH + 1, wz + outDir * 3, wx - halfW, wy + halfH + 3, wz + outDir * 4, PALETTE.ironDark, 'metal');
  g.box(wx + halfW, wy + halfH + 1, wz + outDir * 3, wx + halfW + 2, wy + halfH + 3, wz + outDir * 4, PALETTE.ironDark, 'metal');
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, PALETTE.timberMid);
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, PALETTE.timberMid);

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xd9e8dc,
  });
}

function carveMullionedWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 4, wy - halfH, wz - halfW, wx + 4, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, PALETTE.timberDark);
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, PALETTE.stoneLight);
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, PALETTE.timberDark);
  g.box(wx + outDir * 2, wy + halfH + 2, wz - halfW - 3, wx + outDir * 4, wy + halfH + 4, wz + halfW + 3, PALETTE.timberMid);
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, PALETTE.timberDark);
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, PALETTE.timberDark);
  g.box(wx + outDir * 3, wy + halfH + 1, wz - halfW - 2, wx + outDir * 4, wy + halfH + 3, wz - halfW, PALETTE.ironDark, 'metal');
  g.box(wx + outDir * 3, wy + halfH + 1, wz + halfW, wx + outDir * 4, wy + halfH + 3, wz + halfW + 2, PALETTE.ironDark, 'metal');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, PALETTE.timberMid);
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, PALETTE.timberMid);

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xd9e8dc,
  });
}

function buildCrate(g, x0, y0, z0, sx, sy, sz) {
  g.box(x0, y0, z0, x0 + sx, y0 + sy, z0 + sz, PALETTE.crateWood);
  g.box(x0, y0, z0, x0 + sx, y0 + 1, z0 + sz, PALETTE.timberDark);
  g.box(x0, y0 + sy - 1, z0, x0 + sx, y0 + sy, z0 + sz, PALETTE.timberDark);
  g.box(x0, y0, z0, x0 + 1, y0 + sy, z0 + 1, PALETTE.timberDark);
  g.box(x0 + sx - 1, y0, z0, x0 + sx, y0 + sy, z0 + 1, PALETTE.timberDark);
  g.box(x0, y0, z0 + sz - 1, x0 + 1, y0 + sy, z0 + sz, PALETTE.timberDark);
  g.box(x0 + sx - 1, y0, z0 + sz - 1, x0 + sx, y0 + sy, z0 + sz, PALETTE.timberDark);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const MAT_MAP = new Map([
    [PALETTE.stoneDark, 'stone'],
    [PALETTE.stoneMid, 'ashlar'],
    [PALETTE.stoneLight, 'ashlar'],
    [PALETTE.mossDark, 'foliage'],
    [PALETTE.mossBright, 'foliage'],
    [PALETTE.slateDark, 'tile'],
    [PALETTE.slateMid, 'tile'],
    [PALETTE.timberDark, 'timber'],
    [PALETTE.timberMid, 'timber'],
    [PALETTE.timberWarm, 'timber'],
    [PALETTE.plankDeck, 'timber'],
    [PALETTE.ironDark, 'forged_metal'],
    [PALETTE.oilclothOlive, 'fabric'],
    [PALETTE.oilclothCanvas, 'fabric'],
    [PALETTE.signalOchre, 'fabric'],
    [PALETTE.signalRust, 'fabric'],
    [PALETTE.bedBlanket, 'fabric'],
    [PALETTE.bedLinen, 'fabric'],
    [PALETTE.crateWood, 'timber'],
    [PALETTE.lampWarm, 'emissive_rune'],
  ]);
  const resolveMat = (c, m) => (typeof m === 'string' && m !== 'matte' && m !== 'matte_voxel' && m !== 'unknown_solid') ? m : (MAT_MAP.get(c) ?? 'ashlar');
  const _rawSet = g.set.bind(g);
  const _rawBox = g.box.bind(g);
  g.set = (x, y, z, c, m) => _rawSet(x, y, z, c, resolveMat(c, m));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => _rawBox(x0, y0, z0, x1, y1, z1, c, resolveMat(c, m));
  const paneRecords = [];
  const clothRecords = [];

  // 1. Thick Mossy Limestone Plinth (100% solid down to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, PALETTE.stoneDark);
  g.box(A - 3, GRADE + 1, C - 3, B + 3, FLOOR_Y - 2, D_WALL + 3, PALETTE.stoneMid);
  g.box(A - 5, FLOOR_Y - 2, C - 5, B + 5, FLOOR_Y, D_WALL + 5, PALETTE.stoneLight);
  // Mossy plinth buttress blocks & organic moss tufts along perimeter
  for (let gx = A + 6; gx <= B - 6; gx += 14) {
    g.box(gx - 2, 0, C - 6, gx + 2, FLOOR_Y - 2, C - 4, PALETTE.stoneMid);
    g.box(gx - 2, 0, D_WALL + 4, gx + 2, FLOOR_Y - 2, D_WALL + 6, PALETTE.stoneMid);
    g.box(gx - 2, FLOOR_Y - 5, C - 6, gx + 1, FLOOR_Y - 1, C - 5, PALETTE.mossDark);
    g.box(gx - 1, FLOOR_Y - 4, D_WALL + 5, gx + 2, FLOOR_Y - 1, D_WALL + 6, PALETTE.mossBright);
  }
  for (let gz = C + 6; gz <= D_WALL - 6; gz += 14) {
    g.box(A - 6, 0, gz - 2, A - 4, FLOOR_Y - 2, gz + 2, PALETTE.stoneMid);
    g.box(B + 4, 0, gz - 2, B + 6, FLOOR_Y - 2, gz + 2, PALETTE.stoneMid);
    g.box(A - 6, FLOOR_Y - 5, gz - 2, A - 5, FLOOR_Y - 1, gz + 1, PALETTE.mossBright);
    g.box(B + 5, FLOOR_Y - 5, gz - 1, B + 6, FLOOR_Y - 1, gz + 2, PALETTE.mossDark);
  }

  // Dry-Masonry Damp-Proof Drainage Stone Trough on Right Flank (grounded to gy = 0, EMPTY cavity, ZERO water voxels)
  g.box(B + 5, 0, C + 16, B + 14, FLOOR_Y - 3, D_WALL - 16, PALETTE.stoneDark);
  g.box(B + 5, FLOOR_Y - 4, C + 16, B + 14, FLOOR_Y - 3, D_WALL - 16, PALETTE.stoneLight);
  g.clear(B + 7, GRADE - 1, C + 18, B + 12, FLOOR_Y - 2, D_WALL - 18);
  // Mossy stone drain curb accents
  for (let gz = C + 22; gz <= D_WALL - 22; gz += 16) {
    g.box(B + 13, FLOOR_Y - 4, gz - 2, B + 14, FLOOR_Y - 2, gz + 2, PALETTE.mossBright);
  }

  // Interior damp-proof timber plank floor deck
  g.box(A + 2, FLOOR_Y - 1, C + 2, B - 2, FLOOR_Y, D_WALL - 2, PALETTE.plankDeck);

  // 2. Front Rain-Shelter Timber Porch, Grounded Stone Steps & Dry Firewood Stack
  const PORCH_Z0 = D_WALL + 2;
  const PORCH_Z1 = D_WALL + 24;
  for (const px of [A + 4, A + 36, MID_X - 18, MID_X + 18, B - 36, B - 4]) {
    buildMossPier(g, px, PORCH_Z1 - 2, 0, FLOOR_Y - 1, 3);
  }
  g.box(A + 2, 0, PORCH_Z0, B - 2, GRADE + 1, PORCH_Z1 - 3, PALETTE.stoneDark);
  g.box(A + 1, FLOOR_Y - 2, PORCH_Z0, B - 1, FLOOR_Y, PORCH_Z1, PALETTE.timberMid);
  // Grounded stone entry steps (gy = 0..FLOOR_Y)
  for (let s = 0; s < 5; s++) {
    const syTop = FLOOR_Y - s * 4;
    const szStart = PORCH_Z1 + 1 + s * 2;
    const szEnd = PORCH_Z1 + 3 + s * 2;
    g.box(MID_X - 15, 0, szStart, MID_X + 15, Math.max(2, syTop), szEnd, s % 2 === 0 ? PALETTE.stoneMid : PALETTE.stoneLight);
  }
  g.box(MID_X - 17, 0, PORCH_Z1 + 1, MID_X - 15, FLOOR_Y + 2, PORCH_Z1 + 11, PALETTE.stoneDark);
  g.box(MID_X + 15, 0, PORCH_Z1 + 1, MID_X + 17, FLOOR_Y + 2, PORCH_Z1 + 11, PALETTE.stoneDark);

  for (const px of [A + 4, A + 36, MID_X - 18, MID_X + 18, B - 36, B - 4]) {
    g.box(px - 2, FLOOR_Y, PORCH_Z1 - 3, px + 2, PLATE - 4, PORCH_Z1, PALETTE.timberDark);
    for (let k = 0; k < 10; k++) {
      g.box(px - 1, PLATE - 16 + k, PORCH_Z1 - 3 - k, px + 1, PLATE - 14 + k, PORCH_Z1 - 1 - k, PALETTE.timberMid);
    }
  }
  g.box(A + 1, PLATE - 6, PORCH_Z1 - 4, B - 1, PLATE - 2, PORCH_Z1 + 1, PALETTE.timberDark);
  g.box(A + 4, FLOOR_Y + 12, PORCH_Z1 - 2, MID_X - 18, FLOOR_Y + 14, PORCH_Z1 - 1, PALETTE.timberWarm);
  g.box(MID_X + 18, FLOOR_Y + 12, PORCH_Z1 - 2, B - 4, FLOOR_Y + 14, PORCH_Z1 - 1, PALETTE.timberWarm);
  for (let bx = A + 10; bx <= B - 10; bx += 6) {
    if (bx > MID_X - 17 && bx < MID_X + 17) continue;
    g.box(bx, FLOOR_Y + 1, PORCH_Z1 - 2, bx + 1, FLOOR_Y + 12, PORCH_Z1 - 1, PALETTE.timberMid);
  }

  // Dry firewood stack sheltered under left side of porch
  for (let row = 0; row < 5; row++) {
    const col = row % 2 === 0 ? PALETTE.timberDark : PALETTE.timberWarm;
    g.box(A + 8, FLOOR_Y + 1 + row * 2, PORCH_Z0 + 3, A + 30, FLOOR_Y + 2 + row * 2, PORCH_Z0 + 13, col);
  }
  // Supply crates on right side of porch
  buildCrate(g, B - 24, FLOOR_Y + 1, PORCH_Z0 + 3, 12, 10, 10);

  // 3. Rough-Hewn Mossy Limestone Walls (FLOOR_Y..PLATE, 4-voxel thick hollow shell)
  g.box(A, FLOOR_Y, C, B, PLATE, C + 3, PALETTE.stoneMid);
  g.box(A, FLOOR_Y, D_WALL - 3, B, PLATE, D_WALL, PALETTE.stoneMid);
  g.box(A, FLOOR_Y, C, A + 3, PLATE, D_WALL, PALETTE.stoneMid);
  g.box(B - 3, FLOOR_Y, C, B, PLATE, D_WALL, PALETTE.stoneMid);

  // Horizontal dressed stone courses, timber belt & mossy bands across all 4 walls
  for (const bandY of [FLOOR_Y + 1, MID_Y - 1, PLATE - 3]) {
    const bandCol = bandY === MID_Y - 1 ? PALETTE.timberDark : PALETTE.stoneLight;
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 2, C + 2, bandCol);
    g.box(A - 2, bandY, D_WALL - 2, B + 2, bandY + 2, D_WALL + 2, bandCol);
    g.box(A - 2, bandY, C - 2, A + 2, bandY + 2, D_WALL + 2, bandCol);
    g.box(B - 2, bandY, C - 2, B + 2, bandY + 2, D_WALL + 2, bandCol);
  }

  // Projecting stone buttress piers & vertical timber framing on all 4 facades
  for (const px of [A + 20, A + 42, MID_X - 16, MID_X + 16, B - 42, B - 20]) {
    g.box(px - 2, FLOOR_Y, C - 3, px + 2, PLATE, C + 1, PALETTE.stoneDark);
    g.box(px - 2, FLOOR_Y, D_WALL - 1, px + 2, PLATE, D_WALL + 3, PALETTE.stoneDark);
    g.box(px - 2, FLOOR_Y + 2, C - 4, px + 1, FLOOR_Y + 12, C - 3, PALETTE.mossDark);
    g.box(px - 1, FLOOR_Y + 2, D_WALL + 3, px + 2, FLOOR_Y + 10, D_WALL + 4, PALETTE.mossBright);
  }
  for (const pz of [C + 20, C + 44, MID_Z, D_WALL - 44, D_WALL - 20]) {
    g.box(A - 3, FLOOR_Y, pz - 2, A + 1, PLATE, pz + 2, PALETTE.stoneDark);
    g.box(B - 1, FLOOR_Y, pz - 2, B + 3, PLATE, pz + 2, PALETTE.stoneDark);
    g.box(A - 4, FLOOR_Y + 2, pz - 2, A - 3, FLOOR_Y + 12, pz + 1, PALETTE.mossBright);
    g.box(B + 3, FLOOR_Y + 2, pz - 1, B + 4, FLOOR_Y + 11, pz + 2, PALETTE.mossDark);
  }

  // Corner alternating stone quoins & mossy corner piers grounded to gy = 0
  for (const [cx, cz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    buildMossPier(g, cx, cz, 0, FLOOR_Y + 2, 6);
    for (let qy = FLOOR_Y + 2; qy < PLATE; qy += 6) {
      const w = (qy / 6) % 2 === 0 ? 5 : 4;
      g.box(cx - w, qy, cz - w, cx + w, qy + 4, cz + w, (qy / 6) % 2 === 0 ? PALETTE.stoneLight : PALETTE.stoneDark);
    }
    g.box(cx - 4, PLATE - 10, cz - 4, cx + 4, PLATE - 5, cz + 4, PALETTE.mossBright);
  }

  // Mossy stone ashlar relief patches on lower walls
  for (let gx = A + 10; gx <= B - 10; gx += 18) {
    g.box(gx - 3, FLOOR_Y + 5, C - 2, gx + 3, FLOOR_Y + 10, C - 1, PALETTE.mossDark);
    g.box(gx - 3, FLOOR_Y + 5, D_WALL + 1, gx + 3, FLOOR_Y + 10, D_WALL + 2, PALETTE.mossDark);
    g.box(gx - 2, PLATE - 10, C - 2, gx + 2, PLATE - 6, C - 1, PALETTE.mossBright);
    g.box(gx - 2, PLATE - 10, D_WALL + 1, gx + 2, PLATE - 6, D_WALL + 2, PALETTE.mossBright);
  }
  for (let gz = C + 10; gz <= D_WALL - 10; gz += 18) {
    g.box(A - 2, FLOOR_Y + 5, gz - 3, A - 1, FLOOR_Y + 10, gz + 3, PALETTE.mossDark);
    g.box(B + 1, FLOOR_Y + 5, gz - 3, B + 2, FLOOR_Y + 10, gz + 3, PALETTE.mossDark);
    g.box(A - 2, PLATE - 10, gz - 2, A - 1, PLATE - 6, gz + 2, PALETTE.mossBright);
    g.box(B + 1, PLATE - 10, gz - 2, B + 2, PLATE - 6, gz + 2, PALETTE.mossBright);
  }

  // 4. Front Arched Mossy-Stone Doorway using wallFrame + steppedPier + archRing
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const DOOR_HW = 10;
  const DOOR_SPRING = FLOOR_Y + 26;
  const DOOR_TOP = DOOR_SPRING + DOOR_HW;
  g.clear(MID_X - DOOR_HW, FLOOR_Y + 1, D_WALL - 5, MID_X + DOOR_HW, DOOR_TOP, D_WALL + 5);
  steppedPier(frontStamp, {
    center: MID_X - DOOR_HW - 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.stoneMid,
    trim: PALETTE.stoneLight,
  });
  steppedPier(frontStamp, {
    center: MID_X + DOOR_HW + 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.stoneMid,
    trim: PALETTE.stoneLight,
  });
  archRing(frontStamp, {
    center: MID_X,
    spring: DOOR_SPRING,
    radius: DOOR_HW,
    thickness: 4,
    depth: 4,
    stone: PALETTE.stoneLight,
    joint: PALETTE.stoneDark,
    key: PALETTE.mossBright,
  });

  // 5. Pass-Through Mullioned Real Glass Windows on All 4 Facades (18 glassPanes)
  carveMullionedWindowZ(g, A + 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carveMullionedWindowZ(g, B - 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carveMullionedWindowZ(g, A + 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveMullionedWindowZ(g, B - 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);

  carveMullionedWindowZ(g, MID_X, FLOOR_Y + 24, C, 7, 9, -1, paneRecords);
  carveMullionedWindowZ(g, B - 31, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carveMullionedWindowZ(g, MID_X, PLATE - 15, C, 6, 6, -1, paneRecords);
  carveMullionedWindowZ(g, B - 31, PLATE - 15, C, 5, 6, -1, paneRecords);

  carveMullionedWindowX(g, A, FLOOR_Y + 24, C + 32, 6, 9, -1, paneRecords);
  carveMullionedWindowX(g, A, FLOOR_Y + 24, MID_Z + 12, 6, 9, -1, paneRecords);
  carveMullionedWindowX(g, A, FLOOR_Y + 24, D_WALL - 32, 5, 8, -1, paneRecords);
  carveMullionedWindowX(g, A, PLATE - 15, C + 32, 5, 6, -1, paneRecords);
  carveMullionedWindowX(g, A, PLATE - 15, D_WALL - 32, 5, 6, -1, paneRecords);

  carveMullionedWindowX(g, B, FLOOR_Y + 24, C + 32, 6, 9, 1, paneRecords);
  carveMullionedWindowX(g, B, FLOOR_Y + 24, MID_Z + 12, 6, 9, 1, paneRecords);
  carveMullionedWindowX(g, B, FLOOR_Y + 24, D_WALL - 32, 5, 8, 1, paneRecords);
  carveMullionedWindowX(g, B, PLATE - 15, C + 32, 5, 6, 1, paneRecords);
  carveMullionedWindowX(g, B, PLATE - 15, D_WALL - 32, 5, 6, 1, paneRecords);

  // 6. Sloped Moss-Draped Bluestone Slate Roof with Deep Rain-Shelter Overhang
  const ROOF_Z0 = C - 10;
  const ROOF_Z1 = PORCH_Z1 + 7;
  const HALF_SPAN = Math.floor((B - A) * 0.5) + 12;
  const ROOF_STEPS = 44;

  for (let rz = ROOF_Z0 + 2; rz <= ROOF_Z1 - 2; rz += 8) {
    g.box(A - 12, PLATE - 3, rz - 1, A + 2, PLATE, rz + 1, PALETTE.timberDark);
    g.box(B - 2, PLATE - 3, rz - 1, B + 12, PLATE, rz + 1, PALETTE.timberDark);
    if (rz >= C && rz <= D_WALL) {
      for (let k = 0; k < 6; k++) {
        g.box(A - 8 + k, PLATE - 9 + k, rz, A - 6 + k, PLATE - 8 + k, rz, PALETTE.timberMid);
        g.box(B + 6 - k, PLATE - 9 + k, rz, B + 8 - k, PLATE - 8 + k, rz, PALETTE.timberMid);
      }
    }
  }

  for (let step = 0; step <= ROOF_STEPS; step++) {
    const ry = PLATE + step;
    const inset = Math.round((step / ROOF_STEPS) * HALF_SPAN);
    const xL = MID_X - HALF_SPAN + inset;
    const xR = MID_X + HALF_SPAN - inset;
    const slateCol = step % 3 === 0 ? PALETTE.slateDark : PALETTE.slateMid;
    g.box(xL, ry, ROOF_Z0, Math.min(xL + 4, MID_X), ry + 1, ROOF_Z1, slateCol);
    g.box(Math.max(xR - 4, MID_X), ry, ROOF_Z0, xR, ry + 1, ROOF_Z1, slateCol);
    // Moss patches draped across slate courses
    if (step % 5 === 1 || step % 7 === 3) {
      const mossCol = step % 2 === 0 ? PALETTE.mossDark : PALETTE.mossBright;
      g.box(xL, ry + 1, C + (step % 3) * 18, Math.min(xL + 2, MID_X), ry + 1, C + (step % 3) * 18 + 26, mossCol);
      g.box(Math.max(xR - 2, MID_X), ry + 1, C + ((step + 1) % 3) * 18, xR, ry + 1, C + ((step + 1) % 3) * 18 + 26, mossCol);
    }
    // Heavy dark timber vergeboards
    g.box(xL - 1, ry, ROOF_Z0, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z0 + 2, PALETTE.timberDark);
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z0, xR + 1, ry + 2, ROOF_Z0 + 2, PALETTE.timberDark);
    g.box(xL - 1, ry, ROOF_Z1 - 2, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z1, PALETTE.timberDark);
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z1 - 2, xR + 1, ry + 2, ROOF_Z1, PALETTE.timberDark);
    // Gable end masonry & timber louvers
    if (xL + 4 < xR - 4) {
      const gxL = Math.max(A + 1, xL + 3);
      const gxR = Math.min(B - 1, xR - 3);
      if (gxL <= gxR) {
        const gCol = step % 4 === 0 ? PALETTE.stoneLight : PALETTE.stoneMid;
        g.box(gxL, ry, C, gxR, ry, C + 3, gCol);
        g.box(gxL, ry, D_WALL - 3, gxR, ry, D_WALL, gCol);
      }
    }
  }

  const RIDGE_Y = PLATE + ROOF_STEPS;
  g.box(MID_X - 3, RIDGE_Y - 1, ROOF_Z0 - 2, MID_X + 3, RIDGE_Y + 3, ROOF_Z1 + 2, PALETTE.stoneDark);
  g.box(MID_X - 2, RIDGE_Y + 3, ROOF_Z0 + 6, MID_X + 2, RIDGE_Y + 4, ROOF_Z1 - 6, PALETTE.mossDark);
  // Gable ventilation louvers
  for (const gz of [C - 1, D_WALL + 1]) {
    g.box(MID_X - 8, PLATE + 12, gz - 1, MID_X + 8, PLATE + 24, gz + 1, PALETTE.timberDark);
    for (let ly = PLATE + 14; ly <= PLATE + 22; ly += 3) {
      g.box(MID_X - 6, ly, gz - 1, MID_X + 6, ly + 1, gz + 1, PALETTE.timberWarm);
    }
  }

  // 7. True Through-Flue Moss-Stone Fireplace & Chimney (Empty Firebox, ZERO fire/smoke voxels)
  const HX0 = HEARTH_CX - 9;
  const HX1 = HEARTH_CX + 9;
  const HZ0 = HEARTH_CZ - 7;
  const HZ1 = HEARTH_CZ + 7;
  g.box(HX0, 0, HZ0, HX1, FLOOR_Y, HZ1, PALETTE.stoneDark);
  g.box(HX0 - 2, FLOOR_Y, HZ1, HX1 + 2, FLOOR_Y + 1, HZ1 + 6, PALETTE.stoneLight);
  g.box(HX0, FLOOR_Y + 1, HZ0, HX1, FLOOR_Y + 24, HZ1, PALETTE.stoneMid);
  g.box(HX0 - 2, FLOOR_Y + 23, HZ0 - 1, HX1 + 2, FLOOR_Y + 26, HZ1 + 3, PALETTE.timberDark);
  g.box(HEARTH_CX - 6, FLOOR_Y + 25, HEARTH_CZ - 5, HEARTH_CX + 6, 144, HEARTH_CZ + 5, PALETTE.stoneMid);
  g.box(HEARTH_CX - 7, 141, HEARTH_CZ - 6, HEARTH_CX + 7, 143, HEARTH_CZ + 6, PALETTE.stoneLight);
  g.box(HEARTH_CX - 6, 134, HEARTH_CZ - 6, HEARTH_CX + 6, 139, HEARTH_CZ - 5, PALETTE.mossBright);
  for (const dx of [-5, 5]) {
    for (const dz of [-4, 4]) {
      g.box(HEARTH_CX + dx - 1, 144, HEARTH_CZ + dz - 1, HEARTH_CX + dx + 1, 147, HEARTH_CZ + dz + 1, PALETTE.stoneDark);
    }
  }
  g.box(HEARTH_CX - 7, 148, HEARTH_CZ - 6, HEARTH_CX + 7, 149, HEARTH_CZ + 6, PALETTE.stoneDark);
  // Carve empty firebox facing +Z and TRUE vertical through-flue all the way to chimney top
  g.clear(HEARTH_CX - 5, FLOOR_Y + 2, HEARTH_CZ - 3, HEARTH_CX + 5, FLOOR_Y + 17, HZ1 + 1);
  g.clear(HEARTH_CX - 3, FLOOR_Y + 17, HEARTH_CZ - 2, HEARTH_CX + 3, 147, HEARTH_CZ + 2);
  for (let gx = HEARTH_CX - 4; gx <= HEARTH_CX + 4; gx += 2) {
    g.box(gx, FLOOR_Y + 2, HEARTH_CZ - 1, gx, FLOOR_Y + 3, HZ1 - 1, PALETTE.ironDark, 'metal');
  }
  for (let row = 0; row < 3; row++) {
    g.box(HX1 + 3, FLOOR_Y + 1 + row * 2, C + 6, HX1 + 11, FLOOR_Y + 2 + row * 2, C + 14, row % 2 === 0 ? PALETTE.timberDark : PALETTE.timberWarm);
  }

  // 8. Interior Refuge Bunks, Multi-Tier Supply Rack, Gear Table & Ceiling Beams
  for (const bz of [C + 28, MID_Z, D_WALL - 28]) {
    g.box(A + 4, PLATE - 5, bz - 2, B - 4, PLATE - 1, bz + 2, PALETTE.timberDark);
  }
  // Two-tier refuge bunk bed in rear-right corner
  const BX0 = B - 38;
  const BX1 = B - 8;
  const BZ0 = C + 8;
  const BZ1 = C + 26;
  for (const dx of [0, BX1 - BX0 - 2]) {
    for (const dz of [0, BZ1 - BZ0 - 2]) {
      g.box(BX0 + dx, FLOOR_Y + 1, BZ0 + dz, BX0 + dx + 2, FLOOR_Y + 34, BZ0 + dz + 2, PALETTE.timberDark);
    }
  }
  for (const by of [FLOOR_Y + 6, FLOOR_Y + 22]) {
    g.box(BX0, by, BZ0, BX1, by + 2, BZ1, PALETTE.timberMid);
    g.box(BX0 + 2, by + 2, BZ0 + 2, BX1 - 2, by + 5, BZ1 - 2, PALETTE.bedBlanket);
    g.box(BX1 - 9, by + 5, BZ0 + 3, BX1 - 3, by + 7, BZ1 - 3, PALETTE.bedLinen);
  }

  // Multi-tier expedition supply rack along left interior wall
  const RX0 = A + 7;
  const RX1 = A + 19;
  const RZ0 = MID_Z - 18;
  const RZ1 = MID_Z + 18;
  for (const rz of [RZ0, MID_Z, RZ1]) {
    g.box(RX0, FLOOR_Y + 1, rz - 1, RX0 + 2, FLOOR_Y + 32, rz + 1, PALETTE.timberDark);
    g.box(RX1 - 2, FLOOR_Y + 1, rz - 1, RX1, FLOOR_Y + 32, rz + 1, PALETTE.timberDark);
  }
  for (const sy of [FLOOR_Y + 10, FLOOR_Y + 20, FLOOR_Y + 30]) {
    g.box(RX0, sy, RZ0, RX1, sy + 1, RZ1, PALETTE.timberWarm);
  }
  buildCrate(g, RX0 + 2, FLOOR_Y + 1, RZ0 + 3, 8, 8, 9);
  buildCrate(g, RX0 + 2, FLOOR_Y + 12, RZ0 + 5, 8, 7, 8);
  buildCrate(g, RX0 + 2, FLOOR_Y + 22, MID_Z + 3, 8, 7, 9);

  // Central-right expedition gear table
  const TX = MID_X + 16;
  const TZ = MID_Z + 6;
  for (const dx of [-9, 9]) {
    for (const dz of [-6, 6]) {
      g.box(TX + dx - 1, FLOOR_Y + 1, TZ + dz - 1, TX + dx + 1, FLOOR_Y + 12, TZ + dz + 1, PALETTE.timberDark);
    }
  }
  g.box(TX - 11, FLOOR_Y + 12, TZ - 8, TX + 11, FLOOR_Y + 14, TZ + 8, PALETTE.timberWarm);

  // 9. Warm-Yellow Lanterns (emissive_lamp) inside refuge & flanking front rain-shelter porch
  for (const [lx, lz] of [
    [MID_X - 24, C + 36],
    [MID_X + 24, C + 36],
    [MID_X - 24, D_WALL - 34],
    [MID_X + 24, D_WALL - 34],
  ]) {
    buildWarmLantern(g, lx, PLATE - 13, lz);
  }
  buildWarmLantern(g, MID_X - 18, PLATE - 15, PORCH_Z1 + 1);
  buildWarmLantern(g, MID_X + 18, PLATE - 15, PORCH_Z1 + 1);

  // 10. Waxed Oilcloth Damp-Proof Curtains & Expedition Signal Flags (14 clothParts, all pin: 'top')
  for (const cx of [A + 20, A + 52, B - 52, B - 20]) {
    clothRecords.push({
      x: cx,
      y: PLATE - 16,
      z: PORCH_Z1 + 2,
      w: 1.05,
      h: 1.55,
      tint: PALETTE.oilclothOlive,
    });
  }
  clothRecords.push({
    x: MID_X - 14,
    y: FLOOR_Y + 26,
    z: D_WALL + 4,
    w: 0.72,
    h: 1.65,
    tint: PALETTE.oilclothCanvas,
  });
  clothRecords.push({
    x: MID_X + 14,
    y: FLOOR_Y + 26,
    z: D_WALL + 4,
    w: 0.72,
    h: 1.65,
    tint: PALETTE.oilclothCanvas,
  });
  // 4 Expedition signal flags on iron corner brackets
  for (const [bx, bz, col] of [
    [A - 6, C + 12, PALETTE.signalOchre],
    [B + 6, C + 12, PALETTE.signalRust],
    [A - 6, D_WALL - 12, PALETTE.signalRust],
    [B + 6, D_WALL - 12, PALETTE.signalOchre],
  ]) {
    g.box(bx - 1, PLATE - 8, bz - 1, bx + 1, PLATE - 7, bz + 1, PALETTE.ironDark, 'metal');
    clothRecords.push({
      x: bx,
      y: PLATE - 20,
      z: bz,
      w: 0.75,
      h: 1.85,
      tint: col,
    });
  }
  // 4 Side & rear eave oilcloth weather flaps
  clothRecords.push({ x: A - 6, y: PLATE - 18, z: MID_Z, w: 0.70, h: 1.60, tint: PALETTE.oilclothOlive });
  clothRecords.push({ x: B + 6, y: PLATE - 18, z: MID_Z, w: 0.70, h: 1.60, tint: PALETTE.oilclothOlive });
  clothRecords.push({ x: MID_X - 24, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.60, tint: PALETTE.signalOchre });
  clothRecords.push({ x: MID_X + 24, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.60, tint: PALETTE.signalRust });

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
        phase: idx * 0.54,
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
    skirtStyle: 'moss_limestone_plinth_and_dry_drainage_trough',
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
    id: 'sock_moss_hut_entry',
    role: 'enter_moss_refuge_hut',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
  }),
  Object.freeze({
    id: 'sock_moss_hut_hearth',
    role: 'tend_refuge_hearth',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0, z: -1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.75, y: 0.5, z: -2.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0, z: -1.0 }) }),
  }),
  Object.freeze({
    id: 'sock_moss_hut_drainage',
    role: 'inspect_drainage_trough',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 4.8, y: 0, z: 0.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.2, y: 0.0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 5.2, y: 0, z: 0.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([8.0, 7.25]),
  heightM: 4.625,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'moss_hut_main_door',
      kind: 'door',
      socket: 'sock_moss_hut_entry',
      at: Object.freeze([0, 0, 3.3125]),
    }),
    Object.freeze({
      id: 'moss_hut_hearth_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_moss_hut_hearth',
      at: Object.freeze([-2.75, 0.5, -2.5]),
    }),
    Object.freeze({
      id: 'moss_hut_drainage_water',
      kind: 'water',
      socket: 'sock_moss_hut_drainage',
      at: Object.freeze([4.2, 0.0, 0.0]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: spec.waterBasin.id,
    kind: spec.waterBasin.shape,
    closedShell: true,
    initialMass: 0,
    surfaceGridY: spec.waterBasin.surfaceGridY,
    gridBounds: spec.waterBasin.gridBounds,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8,4.625,7.25],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.3125],"yaw":0,"sizeM":[1.6,2.3,0.5],"options":["stone_door"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"moss_stone_refuge_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6875,"hz":3.3125,"floorY":0,"ceiling":3.9375}],"connectors":[],"targets":[{"id":"refuge_hall_target","kind":"room","at":[0,0,0]}],"parts":[{"id":"entry_door","roomId":"moss_stone_refuge_hall"},{"id":"finish_trim","roomId":"moss_stone_refuge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"moss_stone_refuge_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.5625,"hz":3.3125,"floorY":0,"ceiling":3.9375}],"connectors":[],"targets":[{"id":"refuge_hall_target","kind":"room","at":[0.25,0,0]}],"parts":[{"id":"entry_door","roomId":"moss_stone_refuge_hall"},{"id":"finish_trim","roomId":"moss_stone_refuge_hall"}]},{"id":"stone_door","kind":"door","frame":"stone_arch","sizeM":[1.6,2.3,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
