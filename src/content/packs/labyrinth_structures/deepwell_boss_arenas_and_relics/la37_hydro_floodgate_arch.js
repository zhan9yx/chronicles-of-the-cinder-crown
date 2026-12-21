import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_hydro_floodgate_arch';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 204;
const H = 160;
const D = 172;

const A = 24;
const B = 180;
const C = 32;
const D_WALL = 140;
const MID_X = 102;
const MID_Z = 86;

const FLOOR_Y = 20;
const MID_Y = 60;
const PLATE = 100;

const CHANNEL_HW = 20;

const PALETTE = Object.freeze({
  stoneDark: 0x383f45,
  stoneMid: 0x545d66,
  stoneLight: 0x76818c,
  stoneTrim: 0x949fa8,
  castIronDark: 0x22272e,
  castIronMid: 0x3b434f,
  copperPipe: 0xb86d3b,
  copperPatina: 0x4b7d75,
  bronzeBright: 0xc99c47,
  slateRoof: 0x2f3b45,
  bannerTeal: 0x245d6b,
  bannerGold: 0xd6a43e,
  curtainCanvas: 0x525d66,
  lampWarn: 0xffc857,
});

// Per-voxel 0.0625m surface craft shaders (semantic materials aligned to semantic_material_table.json)
const SURF = Object.freeze({
  stoneDark: paint('ashlar', PALETTE.stoneDark), // semantic: ashlar
  stoneMid: paint('ashlar', PALETTE.stoneMid), // semantic: ashlar
  stoneLight: paint('ashlar', PALETTE.stoneLight), // semantic: ashlar
  stoneTrim: paint('ashlar', PALETTE.stoneTrim), // semantic: ashlar
  castIronDark: paint('metal', PALETTE.castIronDark), // semantic: forged_metal
  castIronMid: paint('metal', PALETTE.castIronMid), // semantic: forged_metal
  copperPipe: paint('metal', PALETTE.copperPipe), // semantic: brass
  copperPatina: paint('metal', PALETTE.copperPatina), // semantic: brass
  bronzeBright: paint('metal', PALETTE.bronzeBright), // semantic: brass
  slateRoof: paint('tile', PALETTE.slateRoof), // semantic: tile
  lampWarn: PALETTE.lampWarn, // semantic: emissive_rune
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
  shortName: 'hydro_floodgate_arch',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin: Object.freeze({
    id: 'hydro_floodgate_spillway_channel',
    shape: 'dry_masonry_spillway_flume',
    floorY: +((8 - GRADE) * VS).toFixed(4),
    rimY: +((FLOOR_Y - GRADE) * VS).toFixed(4),
    outlets: Object.freeze([
      Object.freeze({
        side: 'front',
        gridPos: Object.freeze([MID_X, 10, D_WALL + 8]),
        widthMeters: +((CHANNEL_HW * 2) * VS).toFixed(4),
      }),
      Object.freeze({
        side: 'rear',
        gridPos: Object.freeze([MID_X, 10, C - 8]),
        widthMeters: +((CHANNEL_HW * 2) * VS).toFixed(4),
      }),
    ]),
    gridBounds: Object.freeze({
      minX: MID_X - CHANNEL_HW,
      maxX: MID_X + CHANNEL_HW,
      minY: 8,
      maxY: FLOOR_Y - 1,
      minZ: C - 8,
      maxZ: D_WALL + 8,
    }),
  }),
  style: 'deepwell_boss_hydraulic_floodgate_arch_house',
  features: Object.freeze([
    'megalithic_twin_floodgate_piers_and_wing_walls_grounded_to_gy0',
    'hollowed_dry_masonry_spillway_flume_channel_under_arch',
    'cast_iron_bronze_studded_lift_sluice_gate_and_twin_rack_guides',
    'top_hydraulic_winch_gallery_copper_pressure_valves_and_bronze_gauge',
    'hydraulic_bureau_banners_and_moisture_proof_gate_curtains',
    'arched_iron_mullioned_pass_through_real_glass_observation_windows',
    'water_level_warning_signal_lamps_and_inspection_chambers',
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
      id: 'central_spillway_arch_channel',
      name: 'Central Spillway Arch Channel',
      story: 0,
      boundsCells: Object.freeze({
        minX: MID_X - CHANNEL_HW,
        maxX: MID_X + CHANNEL_HW,
        minY: 8,
        maxY: FLOOR_Y + 56,
        minZ: C,
        maxZ: D_WALL,
      }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_valve_inspection_chamber',
      name: 'West Valve Inspection Chamber',
      story: 0,
      boundsCells: Object.freeze({
        minX: A + 5,
        maxX: MID_X - CHANNEL_HW - 5,
        minY: FLOOR_Y + 1,
        maxY: PLATE - 4,
        minZ: C + 5,
        maxZ: D_WALL - 5,
      }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_valve_inspection_chamber',
      name: 'East Valve Inspection Chamber',
      story: 0,
      boundsCells: Object.freeze({
        minX: MID_X + CHANNEL_HW + 5,
        maxX: B - 5,
        minY: FLOOR_Y + 1,
        maxY: PLATE - 4,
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

function buildWarningLamp(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, SURF.castIronDark, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, SURF.bronzeBright, 'metal');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, SURF.bronzeBright, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 3, cz + dz, SURF.castIronDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, SURF.lampWarn, 'emissive_lamp');
}

function carveObsWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 5, wx + halfW, wy + halfH, wz + 5);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, SURF.stoneTrim);
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, SURF.stoneLight);
  // Arched stone lintel hood
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, SURF.stoneTrim);
  g.box(wx - halfW, wy + halfH + 3, wz + outDir * 2, wx + halfW, wy + halfH + 5, wz + outDir * 5, SURF.copperPatina, 'metal');
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, SURF.castIronDark, 'metal');
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, SURF.castIronDark, 'metal');
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, SURF.castIronMid, 'metal');
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, SURF.castIronMid, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xcbe0e6,
  });
}

function carveObsWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 5, wy - halfH, wz - halfW, wx + 5, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, SURF.stoneTrim);
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, SURF.stoneLight);
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, SURF.stoneTrim);
  g.box(wx + outDir * 2, wy + halfH + 3, wz - halfW, wx + outDir * 5, wy + halfH + 5, wz + halfW, SURF.copperPatina, 'metal');
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, SURF.castIronDark, 'metal');
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, SURF.castIronDark, 'metal');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, SURF.castIronMid, 'metal');
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, SURF.castIronMid, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xcbe0e6,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  // 1. Megalithic Floodgate Piers, Wing Walls & Dry-Masonry Spillway Flume (gy = 0)
  // Solid stone spillway flume bed (gy = 0..7) & twin piers grounded to gy = 0
  g.box(A - 4, 0, C - 8, B + 4, 7, D_WALL + 8, SURF.stoneDark);
  g.box(A - 4, 8, C - 4, B + 4, GRADE, D_WALL + 4, SURF.stoneDark);
  g.box(A - 2, GRADE + 1, C - 2, B + 2, FLOOR_Y, D_WALL + 2, SURF.stoneMid);
  // Flood-deflecting wing walls flanking the front & rear spillway portals (grounded to gy = 0)
  for (const wx0 of [MID_X - CHANNEL_HW - 8, MID_X + CHANNEL_HW + 2]) {
    g.box(wx0, 0, D_WALL + 2, wx0 + 6, FLOOR_Y + 12, D_WALL + 10, SURF.stoneMid);
    g.box(wx0, 0, C - 10, wx0 + 6, FLOOR_Y + 12, C - 2, SURF.stoneMid);
    g.box(wx0 - 1, FLOOR_Y + 12, D_WALL + 2, wx0 + 7, FLOOR_Y + 14, D_WALL + 11, SURF.stoneTrim);
    g.box(wx0 - 1, FLOOR_Y + 12, C - 11, wx0 + 7, FLOOR_Y + 14, C - 2, SURF.stoneTrim);
  }
  // Inspection stone steps along outer east pier flank (grounded to gy = 0)
  for (let s = 0; s < 6; s++) {
    const syTop = FLOOR_Y - s * 3;
    const sx = B + 3 + s * 2;
    g.box(sx, 0, MID_Z - 10, sx + 2, Math.max(2, syTop), MID_Z + 10, s % 2 === 0 ? SURF.stoneMid : SURF.stoneLight);
  }

  // 2. Main Twin Floodgate Pier Masonry Shell (FLOOR_Y..PLATE)
  g.box(A, FLOOR_Y, C, B, PLATE, D_WALL, SURF.stoneMid);
  // Carve West & East Valve Inspection Chambers
  g.clear(A + 5, FLOOR_Y + 1, C + 5, MID_X - CHANNEL_HW - 5, PLATE - 5, D_WALL - 5);
  g.clear(MID_X + CHANNEL_HW + 5, FLOOR_Y + 1, C + 5, B - 5, PLATE - 5, D_WALL - 5);

  // Carve Central Dry-Masonry Spillway Flume & Grand Stone Archway (ZERO static water voxels!)
  const ARCH_SPRING = FLOOR_Y + 34;
  g.clear(MID_X - CHANNEL_HW, 8, C - 10, MID_X + CHANNEL_HW, ARCH_SPRING, D_WALL + 10);
  for (let dx = -CHANNEL_HW; dx <= CHANNEL_HW; dx++) {
    const archH = Math.floor(Math.sqrt(Math.max(0, CHANNEL_HW * CHANNEL_HW - dx * dx)));
    if (archH > 0) {
      g.clear(MID_X + dx, ARCH_SPRING, C - 10, MID_X + dx, ARCH_SPRING + archH, D_WALL + 10);
    }
  }
  // Stone spillway guide curbs along bottom edges of dry flume
  g.box(MID_X - CHANNEL_HW, 8, C - 8, MID_X - CHANNEL_HW + 2, 11, D_WALL + 8, SURF.stoneLight);
  g.box(MID_X + CHANNEL_HW - 2, 8, C - 8, MID_X + CHANNEL_HW, 11, D_WALL + 8, SURF.stoneLight);

  // 3. Projecting Grounded Buttresses, Stringcourses & Copper Pipe Flanges (4-Face Relief)
  for (const bx of [A + 6, A + 30, MID_X - CHANNEL_HW - 8, MID_X + CHANNEL_HW + 8, B - 30, B - 6]) {
    g.box(bx - 4, 0, D_WALL + 1, bx + 4, FLOOR_Y + 12, D_WALL + 7, SURF.stoneDark);
    g.box(bx - 3, FLOOR_Y + 12, D_WALL + 1, bx + 3, MID_Y + 6, D_WALL + 5, SURF.stoneMid);
    g.box(bx - 2, MID_Y + 6, D_WALL + 1, bx + 2, PLATE, D_WALL + 4, SURF.stoneLight);
    g.box(bx - 4, 0, C - 7, bx + 4, FLOOR_Y + 12, C - 1, SURF.stoneDark);
    g.box(bx - 3, FLOOR_Y + 12, C - 5, bx + 3, MID_Y + 6, C - 1, SURF.stoneMid);
    g.box(bx - 2, MID_Y + 6, C - 4, bx + 2, PLATE, C - 1, SURF.stoneLight);
  }
  for (const bz of [C + 6, C + 30, MID_Z, D_WALL - 30, D_WALL - 6]) {
    g.box(A - 7, 0, bz - 4, A - 1, FLOOR_Y + 12, bz + 4, SURF.stoneDark);
    g.box(A - 5, FLOOR_Y + 12, bz - 3, A - 1, MID_Y + 6, bz + 3, SURF.stoneMid);
    g.box(A - 4, MID_Y + 6, bz - 2, A - 1, PLATE, bz + 2, SURF.stoneLight);
    g.box(B + 1, 0, bz - 4, B + 7, FLOOR_Y + 12, bz + 4, SURF.stoneDark);
    g.box(B + 1, FLOOR_Y + 12, bz - 3, B + 5, MID_Y + 6, bz + 3, SURF.stoneMid);
    g.box(B + 1, MID_Y + 6, bz - 2, B + 4, PLATE, bz + 2, SURF.stoneLight);
  }
  for (const sy of [FLOOR_Y + 2, MID_Y - 1, PLATE - 4, PLATE]) {
    const col = sy === PLATE ? SURF.stoneTrim : SURF.stoneLight;
    g.box(A - 4, sy, C - 4, B + 4, sy + 2, C + 1, col);
    g.box(A - 4, sy, D_WALL - 1, B + 4, sy + 2, D_WALL + 4, col);
    g.box(A - 4, sy, C - 4, A + 1, sy + 2, D_WALL + 4, col);
    g.box(B - 1, sy, C - 4, B + 4, sy + 2, D_WALL + 4, col);
  }
  g.clear(MID_X - CHANNEL_HW, 8, C - 5, MID_X + CHANNEL_HW, ARCH_SPRING, C + 2);
  g.clear(MID_X - CHANNEL_HW, 8, D_WALL - 2, MID_X + CHANNEL_HW, ARCH_SPRING, D_WALL + 5);

  // Exterior vertical copper hydraulic pressure risers on west & east flanks
  for (const cx of [A - 3, B + 3]) {
    g.box(cx - 1, FLOOR_Y + 4, MID_Z - 12, cx + 1, PLATE + 8, MID_Z - 10, SURF.copperPipe, 'metal');
    g.box(cx - 1, FLOOR_Y + 4, MID_Z + 10, cx + 1, PLATE + 8, MID_Z + 12, SURF.copperPipe, 'metal');
    for (let cy = FLOOR_Y + 14; cy <= PLATE; cy += 16) {
      g.box(cx - 2, cy, MID_Z - 13, cx + 2, cy + 2, MID_Z - 9, SURF.bronzeBright, 'metal');
      g.box(cx - 2, cy, MID_Z + 9, cx + 2, cy + 2, MID_Z + 13, SURF.bronzeBright, 'metal');
    }
  }

  // 4. Front & Rear Grand Stone Floodgate Archways using wallFrame + steppedPier + archRing
  for (const [faceName, planeZ] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    const stamp = wallFrame(g, faceName, planeZ);
    steppedPier(stamp, {
      center: MID_X - CHANNEL_HW - 3,
      base: FLOOR_Y,
      spring: ARCH_SPRING,
      half: 3,
      stone: SURF.stoneMid,
      trim: SURF.stoneTrim,
    });
    steppedPier(stamp, {
      center: MID_X + CHANNEL_HW + 3,
      base: FLOOR_Y,
      spring: ARCH_SPRING,
      half: 3,
      stone: SURF.stoneMid,
      trim: SURF.stoneTrim,
    });
    archRing(stamp, {
      center: MID_X,
      spring: ARCH_SPRING,
      radius: CHANNEL_HW,
      thickness: 5,
      depth: 5,
      stone: SURF.stoneLight,
      joint: SURF.stoneDark,
      key: SURF.bronzeBright,
    });
  }

  // 5. Cast-Iron Bronze-Studded Lift Sluice Gate, Twin Vertical Rack Guides & Bronze Water-Level Gauge
  const GATE_BOT = FLOOR_Y + 24;
  const GATE_TOP = PLATE + 4;
  g.clear(MID_X - CHANNEL_HW + 1, ARCH_SPRING + 16, MID_Z - 2, MID_X + CHANNEL_HW - 1, PLATE + 2, MID_Z + 2);
  // Heavy cast-iron floodgate plate with horizontal ribs and bronze rivets
  g.box(MID_X - CHANNEL_HW + 2, GATE_BOT, MID_Z - 1, MID_X + CHANNEL_HW - 2, GATE_TOP, MID_Z + 1, SURF.castIronDark, 'metal');
  for (let gy = GATE_BOT + 2; gy <= GATE_TOP - 2; gy += 8) {
    g.box(MID_X - CHANNEL_HW + 2, gy, MID_Z - 2, MID_X + CHANNEL_HW - 2, gy + 1, MID_Z + 2, SURF.castIronMid, 'metal');
    for (let gx = MID_X - CHANNEL_HW + 5; gx <= MID_X + CHANNEL_HW - 5; gx += 6) {
      g.box(gx, gy, MID_Z - 2, gx, gy + 1, MID_Z + 2, SURF.bronzeBright, 'metal');
    }
  }
  // Twin vertical geared rack-and-pinion guide rails rising from gate top into hydraulic gallery
  for (const rx of [MID_X - 12, MID_X + 12]) {
    g.box(rx - 2, GATE_BOT, MID_Z - 2, rx + 2, PLATE + 26, MID_Z + 2, SURF.castIronMid, 'metal');
    for (let ry = GATE_TOP; ry <= PLATE + 24; ry += 4) {
      g.box(rx - 2, ry, MID_Z - 3, rx + 2, ry + 1, MID_Z + 3, SURF.bronzeBright, 'metal');
    }
  }
  // Bronze Water-Level Gauge Staff mounted on front-left inner archway wall
  const GX = MID_X - CHANNEL_HW + 1;
  const GZ = D_WALL - 6;
  for (let gy = 10; gy <= FLOOR_Y + 30; gy += 4) {
    const col = ((gy - 10) / 4) % 2 === 0 ? SURF.bronzeBright : SURF.castIronDark;
    g.box(GX, gy, GZ - 1, GX + 1, gy + 3, GZ + 1, col, 'metal');
  }

  // 6. Top Hydraulic Winch Mechanism Gallery, Copper Pressure-Valve Manifold & Parapet
  // Parapet walls & corbels
  for (let mx = A; mx <= B; mx += 8) {
    g.box(mx - 1, PLATE - 6, D_WALL + 1, mx + 1, PLATE, D_WALL + 5, SURF.stoneDark);
    g.box(mx - 1, PLATE - 6, C - 5, mx + 1, PLATE, C - 1, SURF.stoneDark);
  }
  g.box(A - 2, PLATE + 1, C - 2, B + 2, PLATE + 8, C + 2, SURF.stoneMid);
  g.box(A - 2, PLATE + 1, D_WALL - 2, B + 2, PLATE + 8, D_WALL + 2, SURF.stoneMid);
  g.box(A - 2, PLATE + 1, C - 2, A + 2, PLATE + 8, D_WALL + 2, SURF.stoneMid);
  g.box(B - 2, PLATE + 1, C - 2, B + 2, PLATE + 8, D_WALL + 2, SURF.stoneMid);

  // Central Hydraulic Winch Gallery spanning above both piers and central arch
  const GAL_X0 = A + 16;
  const GAL_X1 = B - 16;
  const GAL_Z0 = MID_Z - 20;
  const GAL_Z1 = MID_Z + 20;
  const GAL_TOP = PLATE + 30;
  g.box(GAL_X0, PLATE + 1, GAL_Z0, GAL_X1, GAL_TOP, GAL_Z1, SURF.stoneMid);
  g.clear(GAL_X0 + 4, PLATE + 2, GAL_Z0 + 4, GAL_X1 - 4, GAL_TOP - 2, GAL_Z1 - 4);
  // Open observation bays along gallery front & rear
  for (const gx of [MID_X - 42, MID_X - 18, MID_X + 18, MID_X + 42]) {
    g.clear(gx - 6, PLATE + 6, GAL_Z0 - 2, gx + 6, GAL_TOP - 6, GAL_Z0 + 5);
    g.clear(gx - 6, PLATE + 6, GAL_Z1 - 5, gx + 6, GAL_TOP - 6, GAL_Z1 + 2);
  }
  // Copper-patina pitched roof over hydraulic winch gallery
  for (let rs = 0; rs <= 14; rs++) {
    const ry = GAL_TOP + rs;
    const rzInset = Math.round((rs / 14) * 20);
    g.box(GAL_X0 - 3, ry, GAL_Z0 - 2 + rzInset, GAL_X1 + 3, ry + 1, GAL_Z1 + 2 - rzInset, rs % 3 === 0 ? SURF.copperPatina : SURF.slateRoof, rs % 3 === 0 ? 'metal' : undefined);
  }
  g.box(GAL_X0 - 4, GAL_TOP + 14, MID_Z - 2, GAL_X1 + 4, GAL_TOP + 17, MID_Z + 2, SURF.bronzeBright, 'metal');

  // Top Hydraulic Winch Pinion Shaft & Copper Pressure-Valve Manifold inside gallery
  g.box(MID_X - 30, PLATE + 12, MID_Z - 2, MID_X + 30, PLATE + 16, MID_Z + 2, SURF.castIronDark, 'metal');
  for (const vx of [MID_X - 24, MID_X + 24]) {
    g.box(vx - 3, PLATE + 2, MID_Z - 6, vx + 3, PLATE + 18, MID_Z + 6, SURF.copperPipe, 'metal');
    g.box(vx - 4, PLATE + 10, MID_Z + 6, vx + 4, PLATE + 18, MID_Z + 8, SURF.bronzeBright, 'metal');
  }

  // 7. Arched Iron-Mullioned Pass-Through Real Glass Observation Windows (20 glassPanes)
  // Front facade (5 windows)
  carveObsWindowZ(g, A + 18, FLOOR_Y + 24, D_WALL, 5, 9, 1, paneRecords);
  carveObsWindowZ(g, B - 18, FLOOR_Y + 24, D_WALL, 5, 9, 1, paneRecords);
  carveObsWindowZ(g, A + 18, MID_Y + 18, D_WALL, 5, 8, 1, paneRecords);
  carveObsWindowZ(g, B - 18, MID_Y + 18, D_WALL, 5, 8, 1, paneRecords);
  carveObsWindowZ(g, MID_X, PLATE - 12, D_WALL, 7, 5, 1, paneRecords);
  // Rear facade (5 windows)
  carveObsWindowZ(g, A + 18, FLOOR_Y + 24, C, 5, 9, -1, paneRecords);
  carveObsWindowZ(g, B - 18, FLOOR_Y + 24, C, 5, 9, -1, paneRecords);
  carveObsWindowZ(g, A + 18, MID_Y + 18, C, 5, 8, -1, paneRecords);
  carveObsWindowZ(g, B - 18, MID_Y + 18, C, 5, 8, -1, paneRecords);
  carveObsWindowZ(g, MID_X, PLATE - 12, C, 7, 5, -1, paneRecords);
  // Left facade (5 windows)
  carveObsWindowX(g, A, FLOOR_Y + 24, C + 18, 5, 9, -1, paneRecords);
  carveObsWindowX(g, A, FLOOR_Y + 24, D_WALL - 18, 5, 9, -1, paneRecords);
  carveObsWindowX(g, A, MID_Y + 18, C + 18, 5, 8, -1, paneRecords);
  carveObsWindowX(g, A, MID_Y + 18, MID_Z, 5, 8, -1, paneRecords);
  carveObsWindowX(g, A, MID_Y + 18, D_WALL - 18, 5, 8, -1, paneRecords);
  // Right facade (5 windows)
  carveObsWindowX(g, B, FLOOR_Y + 24, C + 18, 5, 9, 1, paneRecords);
  carveObsWindowX(g, B, FLOOR_Y + 24, D_WALL - 18, 5, 9, 1, paneRecords);
  carveObsWindowX(g, B, MID_Y + 18, C + 18, 5, 8, 1, paneRecords);
  carveObsWindowX(g, B, MID_Y + 18, MID_Z, 5, 8, 1, paneRecords);
  carveObsWindowX(g, B, MID_Y + 18, D_WALL - 18, 5, 8, 1, paneRecords);

  // 8. Interior Valve Inspection Chamber Equipment
  // West chamber copper pressure cylinder & valve handwheel
  g.box(A + 12, FLOOR_Y + 1, MID_Z - 6, A + 24, FLOOR_Y + 24, MID_Z + 6, SURF.copperPipe, 'metal');
  g.box(A + 15, FLOOR_Y + 24, MID_Z - 3, A + 21, PLATE - 5, MID_Z + 3, SURF.copperPatina, 'metal');
  // East chamber bronze pressure gauge console
  g.box(B - 26, FLOOR_Y + 1, MID_Z - 8, B - 12, FLOOR_Y + 16, MID_Z + 8, SURF.castIronDark, 'metal');
  g.box(B - 24, FLOOR_Y + 16, MID_Z - 4, B - 14, FLOOR_Y + 20, MID_Z + 4, SURF.bronzeBright, 'metal');

  // 9. Water-Level Warning Signal Lamps (emissive_lamp)
  for (const [lx, ly, lz] of [
    [MID_X - CHANNEL_HW - 6, FLOOR_Y + 34, D_WALL + 5],
    [MID_X + CHANNEL_HW + 6, FLOOR_Y + 34, D_WALL + 5],
    [MID_X - CHANNEL_HW - 6, FLOOR_Y + 34, C - 5],
    [MID_X + CHANNEL_HW + 6, FLOOR_Y + 34, C - 5],
    [A + 22, PLATE - 18, MID_Z],
    [B - 22, PLATE - 18, MID_Z],
    [MID_X - 28, GAL_TOP - 8, GAL_Z1 + 2],
    [MID_X + 28, GAL_TOP - 8, GAL_Z1 + 2],
  ]) {
    buildWarningLamp(g, lx, ly, lz);
  }

  // 10. Hydraulic Bureau Banners & Gate Anti-Moisture Curtains (14 clothParts, all pin: 'top')
  for (const [bx, bz] of [
    [MID_X - CHANNEL_HW - 12, D_WALL + 5],
    [MID_X + CHANNEL_HW + 12, D_WALL + 5],
    [MID_X - CHANNEL_HW - 12, C - 5],
    [MID_X + CHANNEL_HW + 12, C - 5],
  ]) {
    g.box(bx - 5, PLATE - 6, bz - 1, bx + 5, PLATE - 5, bz + 1, SURF.bronzeBright, 'metal');
    clothRecords.push({
      x: bx,
      y: PLATE - 24,
      z: bz,
      w: 0.95,
      h: 2.35,
      tint: PALETTE.bannerTeal,
    });
  }
  clothRecords.push({ x: MID_X - CHANNEL_HW + 4, y: ARCH_SPRING - 10, z: D_WALL - 3, w: 0.85, h: 1.9, tint: PALETTE.curtainCanvas });
  clothRecords.push({ x: MID_X + CHANNEL_HW - 4, y: ARCH_SPRING - 10, z: D_WALL - 3, w: 0.85, h: 1.9, tint: PALETTE.curtainCanvas });
  for (const [bx, bz] of [
    [A + 8, D_WALL + 5],
    [B - 8, D_WALL + 5],
    [A + 8, C - 5],
    [B - 8, C - 5],
  ]) {
    clothRecords.push({
      x: bx,
      y: PLATE - 18,
      z: bz,
      w: 0.78,
      h: 1.85,
      tint: PALETTE.bannerGold,
    });
  }
  clothRecords.push({ x: A - 6, y: PLATE - 20, z: C + 28, w: 0.85, h: 2.0, tint: PALETTE.bannerTeal });
  clothRecords.push({ x: A - 6, y: PLATE - 20, z: D_WALL - 28, w: 0.85, h: 2.0, tint: PALETTE.bannerGold });
  clothRecords.push({ x: B + 6, y: PLATE - 20, z: C + 28, w: 0.85, h: 2.0, tint: PALETTE.bannerTeal });
  clothRecords.push({ x: B + 6, y: PLATE - 20, z: D_WALL - 28, w: 0.85, h: 2.0, tint: PALETTE.bannerGold });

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
    skirtStyle: 'megalithic_floodgate_piers_and_dry_spillway_flume',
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
  handle.kineticMetadata = Object.freeze({
    sluiceGateState: 'half_raised_static',
    rackAndPinion: 'twin_vertical_rack_guides_and_pinion_shaft',
    pressureValves: 'copper_manifold_with_bronze_handwheels',
  });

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
    id: 'sock_floodgate_spillway',
    role: 'inspect_spillway',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.75 }) }),
  }),
  Object.freeze({
    id: 'sock_floodgate_valve_west',
    role: 'operate_sluice_valve',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 0, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 0, z: 2.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([11.0, 9.0]),
  heightM: 9.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'floodgate_spillway_water',
      kind: 'water',
      socket: 'sock_floodgate_spillway',
      at: Object.freeze([0, 0, 0]),
    }),
    Object.freeze({
      id: 'floodgate_valve_station',
      kind: 'station',
      domain: 'gathering',
      socket: 'sock_floodgate_valve_west',
      at: Object.freeze([-3.0, 0, 0]),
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

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,9,9],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.5],"yaw":0,"sizeM":[2.25,2.5,0.5],"options":["sluice_arch"]},{"id":"west_door","kind":"door","at":[-1.5,0,0],"yaw":1.5707963267948966,"sizeM":[1.5,2.25,0.5],"options":["valve_door"]},{"id":"east_door","kind":"door","at":[1.5,0,0],"yaw":1.5707963267948966,"sizeM":[1.5,2.25,0.5],"options":["valve_door"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.25,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"west_door_alt","kind":"door","at":[1.5,0,0],"yaw":-1.5708,"sizeM":[1.5,2.25,0.5],"options":["valve_door_alt"]},{"id":"east_door_alt","kind":"door","at":[-1.5,0,0],"yaw":-1.5708,"sizeM":[1.5,2.25,0.5],"options":["valve_door_alt_2"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"central_spillway_arch_channel","floorId":0,"kind":"channel","x":0,"z":0,"hx":1.25,"hz":3.5,"floorY":0,"ceiling":4.25},{"roomId":"west_valve_inspection_chamber","floorId":0,"kind":"chamber","x":-3,"z":0,"hx":1.5,"hz":3,"floorY":0,"ceiling":4.5},{"roomId":"east_valve_inspection_chamber","floorId":0,"kind":"chamber","x":3,"z":0,"hx":1.5,"hz":3,"floorY":0,"ceiling":4.5}],"connectors":[{"id":"channel_to_west","kind":"door","from":"central_spillway_arch_channel","to":"west_valve_inspection_chamber","points":[[-1,0,0],[-2,0,0]]},{"id":"channel_to_east","kind":"door","from":"central_spillway_arch_channel","to":"east_valve_inspection_chamber","points":[[1,0,0],[2,0,0]]}],"targets":[{"id":"channel_target","kind":"room","at":[0,0,0]},{"id":"west_target","kind":"room","at":[-3,0,0]},{"id":"east_target","kind":"room","at":[3,0,0]}],"parts":[{"id":"entry_door","roomId":"central_spillway_arch_channel"},{"id":"west_door","roomId":"west_valve_inspection_chamber"},{"id":"east_door","roomId":"east_valve_inspection_chamber"},{"id":"finish_trim","roomId":"central_spillway_arch_channel"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"central_spillway_arch_channel","floorId":0,"kind":"channel","x":0,"z":0,"hx":1.25,"hz":3.5,"floorY":0,"ceiling":4.25},{"roomId":"west_valve_inspection_chamber","floorId":0,"kind":"chamber","x":3,"z":0,"hx":1.5,"hz":3,"floorY":0,"ceiling":4.5},{"roomId":"east_valve_inspection_chamber","floorId":0,"kind":"chamber","x":-3,"z":0,"hx":1.5,"hz":3,"floorY":0,"ceiling":4.5}],"connectors":[{"id":"channel_to_west_alt","kind":"door","from":"central_spillway_arch_channel","to":"west_valve_inspection_chamber","points":[[1,0,0],[2,0,0]]},{"id":"channel_to_east_alt","kind":"door","from":"central_spillway_arch_channel","to":"east_valve_inspection_chamber","points":[[-1,0,0],[-2,0,0]]}],"targets":[{"id":"channel_target","kind":"room","at":[0,0,0]},{"id":"west_target","kind":"room","at":[3,0,0]},{"id":"east_target","kind":"room","at":[-3,0,0]}],"parts":[{"id":"entry_door","roomId":"central_spillway_arch_channel"},{"id":"west_door_alt","roomId":"west_valve_inspection_chamber"},{"id":"east_door_alt","roomId":"east_valve_inspection_chamber"},{"id":"finish_trim","roomId":"central_spillway_arch_channel"}]},{"id":"sluice_arch","kind":"door","frame":"iron_sluice","sizeM":[2.25,2.5,0.5]},{"id":"valve_door","kind":"door","frame":"stone_arch","sizeM":[1.5,2.25,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"valve_door_alt","kind":"door","frame":"stone_arch","sizeM":[1.5,2.25,0.5]},{"id":"valve_door_alt_2","kind":"door","frame":"stone_arch","sizeM":[1.5,2.25,0.5]}]};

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
