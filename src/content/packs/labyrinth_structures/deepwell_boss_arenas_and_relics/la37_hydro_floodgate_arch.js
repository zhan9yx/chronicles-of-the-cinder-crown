import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_hydro_floodgate_arch';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = 0;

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

const P_STONE_DARK_XY = paint('ashlar', PALETTE.stoneDark, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.045, mortar: true });
const P_STONE_DARK_ZY = paint('ashlar', PALETTE.stoneDark, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.045, mortar: true });
const P_STONE_DARK_XZ = paint('ashlar', PALETTE.stoneDark, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.04, mortar: true });
const P_STONE_MID_XY = paint('ashlar', PALETTE.stoneMid, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.045, mortar: true });
const P_STONE_MID_ZY = paint('ashlar', PALETTE.stoneMid, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.045, mortar: true });
const P_STONE_MID_XZ = paint('ashlar', PALETTE.stoneMid, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.04, mortar: true });
const P_STONE_LIGHT_XY = paint('ashlar', PALETTE.stoneLight, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.04, mortar: true });
const P_STONE_LIGHT_ZY = paint('ashlar', PALETTE.stoneLight, { plane: 'zy', courseH: 6, blockD: 12, variance: 0.04, mortar: true });
const P_STONE_LIGHT_XZ = paint('ashlar', PALETTE.stoneLight, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.035, mortar: true });
const P_STONE_TRIM_XY = paint('ashlar', PALETTE.stoneTrim, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.03, mortar: false });
const P_STONE_TRIM_ZY = paint('ashlar', PALETTE.stoneTrim, { plane: 'zy', courseH: 5, blockD: 12, variance: 0.03, mortar: false });
const P_STONE_TRIM_XZ = paint('ashlar', PALETTE.stoneTrim, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.03, mortar: false });
const P_SLATE_XZ = paint('tile', PALETTE.slateRoof, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.045, mortar: true });
const P_SLATE_XY = paint('tile', PALETTE.slateRoof, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.045, mortar: true });
const P_PATINA_XZ = paint('tile', PALETTE.copperPatina, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.045, mortar: true });
const P_PATINA_XY = paint('tile', PALETTE.copperPatina, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.045, mortar: true });
const P_IRON_DARK = paint('metal', PALETTE.castIronDark, { variance: 0.04 });
const P_IRON_MID = paint('metal', PALETTE.castIronMid, { variance: 0.04 });
const P_COPPER = paint('metal', PALETTE.copperPipe, { variance: 0.04 });
const P_PATINA_METAL = paint('metal', PALETTE.copperPatina, { variance: 0.045 });
const P_BRONZE = paint('metal', PALETTE.bronzeBright, { variance: 0.04 });

const BRUSH_DARK = { xy: P_STONE_DARK_XY, zy: P_STONE_DARK_ZY, xz: P_STONE_DARK_XZ };
const BRUSH_MID = { xy: P_STONE_MID_XY, zy: P_STONE_MID_ZY, xz: P_STONE_MID_XZ };
const BRUSH_LIGHT = { xy: P_STONE_LIGHT_XY, zy: P_STONE_LIGHT_ZY, xz: P_STONE_LIGHT_XZ };
const BRUSH_TRIM = { xy: P_STONE_TRIM_XY, zy: P_STONE_TRIM_ZY, xz: P_STONE_TRIM_XZ };

function semanticWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, brush, mat = 'ashlar', weatherWaterline = false) {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  const resolvedMat = mat || 'ashlar';
  for (let y = ay; y <= by; y += 1) {
    const isTopBot = y === ay || y === by;
    for (let z = az; z <= bz; z += 1) {
      const isZFace = z === az || z === bz;
      for (let x = ax; x <= bx; x += 1) {
        const isXFace = x === ax || x === bx;
        const fn = (isTopBot && !isXFace && !isZFace)
          ? brush.xz
          : (isXFace && !isZFace)
            ? brush.zy
            : brush.xy;
        let col = fn(x, y, z);
        if (weatherWaterline) {
          if (y <= FLOOR_Y + 4) col = shadeColorHex(col, 0.80, -0.02);
          else if (y <= FLOOR_Y + 12) col = shadeColorHex(col, 0.90, -0.01);
        }
        g.set(x, y, z, col, resolvedMat);
      }
    }
  }
}

function buildWarningLamp(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, P_IRON_DARK, 'iron');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, P_BRONZE, 'brass');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, P_BRONZE, 'brass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 3, cz + dz, P_IRON_DARK, 'iron');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, PALETTE.lampWarn, 'emissive_rune');
}

function carveObsWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clearBox(wx - halfW, wy - halfH, wz - 5, wx + halfW, wy + halfH, wz + 5);
  paintBox(g, wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, BRUSH_TRIM, 'ashlar');
  paintBox(g, wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, BRUSH_LIGHT, 'ashlar');
  // Arched stone lintel hood
  paintBox(g, wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, BRUSH_TRIM, 'ashlar');
  g.box(wx - halfW, wy + halfH + 3, wz + outDir * 2, wx + halfW, wy + halfH + 5, wz + outDir * 5, P_PATINA_METAL, 'brass');
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, P_IRON_DARK, 'iron');
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, P_IRON_DARK, 'iron');
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, P_IRON_MID, 'iron');
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, P_IRON_MID, 'iron');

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
  g.clearBox(wx - 5, wy - halfH, wz - halfW, wx + 5, wy + halfH, wz + halfW);
  paintBox(g, wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, BRUSH_TRIM, 'ashlar');
  paintBox(g, wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, BRUSH_LIGHT, 'ashlar');
  paintBox(g, wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, BRUSH_TRIM, 'ashlar');
  g.box(wx + outDir * 2, wy + halfH + 3, wz - halfW, wx + outDir * 5, wy + halfH + 5, wz + halfW, P_PATINA_METAL, 'brass');
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, P_IRON_DARK, 'iron');
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, P_IRON_DARK, 'iron');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, P_IRON_MID, 'iron');
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, P_IRON_MID, 'iron');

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

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  // 1. Megalithic Floodgate Piers, Wing Walls & Dry-Masonry Spillway Flume (gy = 0)
  // Solid stone spillway flume bed (gy = 0..7) & twin piers grounded to gy = 0
  paintBox(g, A - 4, 0, C - 8, B + 4, 7, D_WALL + 8, BRUSH_DARK, 'stone');
  paintBox(g, A - 4, 8, C - 4, B + 4, GRADE, D_WALL + 4, BRUSH_DARK, 'stone');
  paintBox(g, A - 2, GRADE + 1, C - 2, B + 2, FLOOR_Y, D_WALL + 2, BRUSH_MID, 'ashlar', true);
  // Flood-deflecting wing walls flanking the front & rear spillway portals (grounded to gy = 0)
  for (const wx0 of [MID_X - CHANNEL_HW - 8, MID_X + CHANNEL_HW + 2]) {
    paintBox(g, wx0, 0, D_WALL + 2, wx0 + 6, FLOOR_Y + 12, D_WALL + 10, BRUSH_MID, 'ashlar', true);
    paintBox(g, wx0, 0, C - 10, wx0 + 6, FLOOR_Y + 12, C - 2, BRUSH_MID, 'ashlar', true);
    paintBox(g, wx0 - 1, FLOOR_Y + 12, D_WALL + 2, wx0 + 7, FLOOR_Y + 14, D_WALL + 11, BRUSH_TRIM, 'ashlar');
    paintBox(g, wx0 - 1, FLOOR_Y + 12, C - 11, wx0 + 7, FLOOR_Y + 14, C - 2, BRUSH_TRIM, 'ashlar');
  }
  // Inspection stone steps along outer east pier flank (grounded to gy = 0)
  for (let s = 0; s < 6; s++) {
    const syTop = FLOOR_Y - s * 3;
    const sx = B + 3 + s * 2;
    paintBox(g, sx, 0, MID_Z - 10, sx + 2, Math.max(2, syTop), MID_Z + 10, s % 2 === 0 ? BRUSH_MID : BRUSH_LIGHT, 'ashlar');
  }

  // 2. Main Twin Floodgate Pier Masonry Shell (FLOOR_Y..PLATE)
  paintBox(g, A, FLOOR_Y, C, B, PLATE, D_WALL, BRUSH_MID, 'ashlar', true);
  // Carve West & East Valve Inspection Chambers
  g.clearBox(A + 5, FLOOR_Y + 1, C + 5, MID_X - CHANNEL_HW - 5, PLATE - 5, D_WALL - 5);
  g.clearBox(MID_X + CHANNEL_HW + 5, FLOOR_Y + 1, C + 5, B - 5, PLATE - 5, D_WALL - 5);

  // Carve Central Dry-Masonry Spillway Flume & Grand Stone Archway (ZERO static water voxels!)
  const ARCH_SPRING = FLOOR_Y + 34;
  g.clearBox(MID_X - CHANNEL_HW, 8, C - 10, MID_X + CHANNEL_HW, ARCH_SPRING, D_WALL + 10);
  for (let dx = -CHANNEL_HW; dx <= CHANNEL_HW; dx++) {
    const archH = Math.floor(Math.sqrt(Math.max(0, CHANNEL_HW * CHANNEL_HW - dx * dx)));
    if (archH > 0) {
      g.clearBox(MID_X + dx, ARCH_SPRING, C - 10, MID_X + dx, ARCH_SPRING + archH, D_WALL + 10);
    }
  }
  // Stone spillway guide curbs along bottom edges of dry flume
  paintBox(g, MID_X - CHANNEL_HW, 8, C - 8, MID_X - CHANNEL_HW + 2, 11, D_WALL + 8, BRUSH_LIGHT, 'ashlar');
  paintBox(g, MID_X + CHANNEL_HW - 2, 8, C - 8, MID_X + CHANNEL_HW, 11, D_WALL + 8, BRUSH_LIGHT, 'ashlar');

  // 3. Projecting Grounded Buttresses, Stringcourses & Copper Pipe Flanges (4-Face Relief)
  for (const bx of [A + 6, A + 30, MID_X - CHANNEL_HW - 8, MID_X + CHANNEL_HW + 8, B - 30, B - 6]) {
    paintBox(g, bx - 4, 0, D_WALL + 1, bx + 4, FLOOR_Y + 12, D_WALL + 7, BRUSH_DARK, 'stone');
    paintBox(g, bx - 3, FLOOR_Y + 12, D_WALL + 1, bx + 3, MID_Y + 6, D_WALL + 5, BRUSH_MID, 'ashlar');
    paintBox(g, bx - 2, MID_Y + 6, D_WALL + 1, bx + 2, PLATE, D_WALL + 4, BRUSH_LIGHT, 'ashlar');
    paintBox(g, bx - 4, 0, C - 7, bx + 4, FLOOR_Y + 12, C - 1, BRUSH_DARK, 'stone');
    paintBox(g, bx - 3, FLOOR_Y + 12, C - 5, bx + 3, MID_Y + 6, C - 1, BRUSH_MID, 'ashlar');
    paintBox(g, bx - 2, MID_Y + 6, C - 4, bx + 2, PLATE, C - 1, BRUSH_LIGHT, 'ashlar');
  }
  for (const bz of [C + 6, C + 30, MID_Z, D_WALL - 30, D_WALL - 6]) {
    paintBox(g, A - 7, 0, bz - 4, A - 1, FLOOR_Y + 12, bz + 4, BRUSH_DARK, 'stone');
    paintBox(g, A - 5, FLOOR_Y + 12, bz - 3, A - 1, MID_Y + 6, bz + 3, BRUSH_MID, 'ashlar');
    paintBox(g, A - 4, MID_Y + 6, bz - 2, A - 1, PLATE, bz + 2, BRUSH_LIGHT, 'ashlar');
    paintBox(g, B + 1, 0, bz - 4, B + 7, FLOOR_Y + 12, bz + 4, BRUSH_DARK, 'stone');
    paintBox(g, B + 1, FLOOR_Y + 12, bz - 3, B + 5, MID_Y + 6, bz + 3, BRUSH_MID, 'ashlar');
    paintBox(g, B + 1, MID_Y + 6, bz - 2, B + 4, PLATE, bz + 2, BRUSH_LIGHT, 'ashlar');
  }
  for (const sy of [FLOOR_Y + 2, MID_Y - 1, PLATE - 4, PLATE]) {
    const brush = sy === PLATE ? BRUSH_TRIM : BRUSH_LIGHT;
    paintBox(g, A - 4, sy, C - 4, B + 4, sy + 2, C + 1, brush, 'ashlar');
    paintBox(g, A - 4, sy, D_WALL - 1, B + 4, sy + 2, D_WALL + 4, brush, 'ashlar');
    paintBox(g, A - 4, sy, C - 4, A + 1, sy + 2, D_WALL + 4, brush, 'ashlar');
    paintBox(g, B - 1, sy, C - 4, B + 4, sy + 2, D_WALL + 4, brush, 'ashlar');
  }
  g.clearBox(MID_X - CHANNEL_HW, 8, C - 5, MID_X + CHANNEL_HW, ARCH_SPRING, C + 2);
  g.clearBox(MID_X - CHANNEL_HW, 8, D_WALL - 2, MID_X + CHANNEL_HW, ARCH_SPRING, D_WALL + 5);

  // Exterior vertical copper hydraulic pressure risers on west & east flanks
  for (const cx of [A - 3, B + 3]) {
    g.box(cx - 1, FLOOR_Y + 4, MID_Z - 12, cx + 1, PLATE + 8, MID_Z - 10, P_COPPER, 'brass');
    g.box(cx - 1, FLOOR_Y + 4, MID_Z + 10, cx + 1, PLATE + 8, MID_Z + 12, P_COPPER, 'brass');
    for (let cy = FLOOR_Y + 14; cy <= PLATE; cy += 16) {
      g.box(cx - 2, cy, MID_Z - 13, cx + 2, cy + 2, MID_Z - 9, P_BRONZE, 'brass');
      g.box(cx - 2, cy, MID_Z + 9, cx + 2, cy + 2, MID_Z + 13, P_BRONZE, 'brass');
    }
  }

  // 4. Front & Rear Grand Stone Floodgate Archways using wallFrame + steppedPier + archRing
  for (const [faceName, planeZ] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    const stamp = semanticWallFrame(g, faceName, planeZ, 'ashlar');
    steppedPier(stamp, {
      center: MID_X - CHANNEL_HW - 3,
      base: FLOOR_Y,
      spring: ARCH_SPRING,
      half: 3,
      stone: P_STONE_MID_XY,
      trim: P_STONE_TRIM_XY,
    });
    steppedPier(stamp, {
      center: MID_X + CHANNEL_HW + 3,
      base: FLOOR_Y,
      spring: ARCH_SPRING,
      half: 3,
      stone: P_STONE_MID_XY,
      trim: P_STONE_TRIM_XY,
    });
    archRing(stamp, {
      center: MID_X,
      spring: ARCH_SPRING,
      radius: CHANNEL_HW,
      thickness: 5,
      depth: 5,
      stone: P_STONE_LIGHT_XY,
      joint: P_STONE_DARK_XY,
      key: P_BRONZE,
    });
  }

  // 5. Cast-Iron Bronze-Studded Lift Sluice Gate, Twin Vertical Rack Guides & Bronze Water-Level Gauge
  const GATE_BOT = ARCH_SPRING + 4;
  const GATE_TOP = PLATE + 4;
  g.clearBox(MID_X - CHANNEL_HW + 1, ARCH_SPRING + 16, MID_Z - 2, MID_X + CHANNEL_HW - 1, PLATE + 2, MID_Z + 2);
  // Heavy cast-iron floodgate plate with horizontal ribs and bronze rivets
  g.box(MID_X - CHANNEL_HW + 2, GATE_BOT, MID_Z - 1, MID_X + CHANNEL_HW - 2, GATE_TOP, MID_Z + 1, P_IRON_DARK, 'iron');
  for (let gy = GATE_BOT + 2; gy <= GATE_TOP - 2; gy += 8) {
    g.box(MID_X - CHANNEL_HW + 2, gy, MID_Z - 2, MID_X + CHANNEL_HW - 2, gy + 1, MID_Z + 2, P_IRON_MID, 'iron');
    for (let gx = MID_X - CHANNEL_HW + 5; gx <= MID_X + CHANNEL_HW - 5; gx += 6) {
      g.box(gx, gy, MID_Z - 2, gx, gy + 1, MID_Z + 2, P_BRONZE, 'brass');
    }
  }
  // Twin vertical geared rack-and-pinion guide rails rising from gate top into hydraulic gallery
  for (const rx of [MID_X - 12, MID_X + 12]) {
    g.box(rx - 2, GATE_BOT, MID_Z - 2, rx + 2, PLATE + 26, MID_Z + 2, P_IRON_MID, 'iron');
    for (let ry = GATE_TOP; ry <= PLATE + 24; ry += 4) {
      g.box(rx - 2, ry, MID_Z - 3, rx + 2, ry + 1, MID_Z + 3, P_BRONZE, 'brass');
    }
  }
  // Bronze Water-Level Gauge Staff mounted on front-left inner archway wall
  const GX = MID_X - CHANNEL_HW + 1;
  const GZ = D_WALL - 6;
  for (let gy = 10; gy <= FLOOR_Y + 30; gy += 4) {
    const isBronze = ((gy - 10) / 4) % 2 === 0;
    g.box(GX, gy, GZ - 1, GX + 1, gy + 3, GZ + 1, isBronze ? P_BRONZE : P_IRON_DARK, isBronze ? 'brass' : 'iron');
  }

  // 6. Top Hydraulic Winch Mechanism Gallery, Copper Pressure-Valve Manifold & Parapet
  // Parapet walls & corbels
  for (let mx = A; mx <= B; mx += 8) {
    paintBox(g, mx - 1, PLATE - 6, D_WALL + 1, mx + 1, PLATE, D_WALL + 5, BRUSH_DARK, 'stone');
    paintBox(g, mx - 1, PLATE - 6, C - 5, mx + 1, PLATE, C - 1, BRUSH_DARK, 'stone');
  }
  paintBox(g, A - 2, PLATE + 1, C - 2, B + 2, PLATE + 8, C + 2, BRUSH_MID, 'ashlar');
  paintBox(g, A - 2, PLATE + 1, D_WALL - 2, B + 2, PLATE + 8, D_WALL + 2, BRUSH_MID, 'ashlar');
  paintBox(g, A - 2, PLATE + 1, C - 2, A + 2, PLATE + 8, D_WALL + 2, BRUSH_MID, 'ashlar');
  paintBox(g, B - 2, PLATE + 1, C - 2, B + 2, PLATE + 8, D_WALL + 2, BRUSH_MID, 'ashlar');

  // Central Hydraulic Winch Gallery spanning above both piers and central arch
  const GAL_X0 = A + 16;
  const GAL_X1 = B - 16;
  const GAL_Z0 = MID_Z - 20;
  const GAL_Z1 = MID_Z + 20;
  const GAL_TOP = PLATE + 30;
  paintBox(g, GAL_X0, PLATE + 1, GAL_Z0, GAL_X1, GAL_TOP, GAL_Z1, BRUSH_MID, 'ashlar');
  g.clearBox(GAL_X0 + 4, PLATE + 2, GAL_Z0 + 4, GAL_X1 - 4, GAL_TOP - 2, GAL_Z1 - 4);
  // Open observation bays along gallery front & rear
  for (const gx of [MID_X - 42, MID_X - 18, MID_X + 18, MID_X + 42]) {
    g.clearBox(gx - 6, PLATE + 6, GAL_Z0 - 2, gx + 6, GAL_TOP - 6, GAL_Z0 + 5);
    g.clearBox(gx - 6, PLATE + 6, GAL_Z1 - 5, gx + 6, GAL_TOP - 6, GAL_Z1 + 2);
  }
  // Copper-patina pitched roof over hydraulic winch gallery
  for (let rs = 0; rs <= 14; rs++) {
    const ry = GAL_TOP + rs;
    const rzInset = Math.round((rs / 14) * 20);
    const isCopper = rs % 3 === 0;
    const roofBrush = isCopper
      ? { xy: P_PATINA_XY, zy: P_PATINA_XY, xz: P_PATINA_XZ }
      : { xy: P_SLATE_XY, zy: P_SLATE_XY, xz: P_SLATE_XZ };
    paintBox(g, GAL_X0 - 3, ry, GAL_Z0 - 2 + rzInset, GAL_X1 + 3, ry + 1, GAL_Z1 + 2 - rzInset, roofBrush, isCopper ? 'brass' : 'tile');
  }
  g.box(GAL_X0 - 4, GAL_TOP + 14, MID_Z - 2, GAL_X1 + 4, GAL_TOP + 17, MID_Z + 2, P_BRONZE, 'brass');

  // Top Hydraulic Winch Pinion Shaft & Copper Pressure-Valve Manifold inside gallery
  g.box(MID_X - 30, PLATE + 12, MID_Z - 2, MID_X + 30, PLATE + 16, MID_Z + 2, P_IRON_DARK, 'iron');
  for (const vx of [MID_X - 24, MID_X + 24]) {
    g.box(vx - 3, PLATE + 2, MID_Z - 6, vx + 3, PLATE + 18, MID_Z + 6, P_COPPER, 'brass');
    g.box(vx - 4, PLATE + 10, MID_Z + 6, vx + 4, PLATE + 18, MID_Z + 8, P_BRONZE, 'brass');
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
  g.box(A + 12, FLOOR_Y + 1, MID_Z - 6, A + 24, FLOOR_Y + 24, MID_Z + 6, P_COPPER, 'brass');
  g.box(A + 15, FLOOR_Y + 24, MID_Z - 3, A + 21, PLATE - 5, MID_Z + 3, P_PATINA_METAL, 'brass');
  // East chamber bronze pressure gauge console
  g.box(B - 26, FLOOR_Y + 1, MID_Z - 8, B - 12, FLOOR_Y + 16, MID_Z + 8, P_IRON_DARK, 'iron');
  g.box(B - 24, FLOOR_Y + 16, MID_Z - 4, B - 14, FLOOR_Y + 20, MID_Z + 4, P_BRONZE, 'brass');

  // 9. Water-Level Warning Signal Lamps (emissive_rune)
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

  // 10. Hydraulic Bureau Banners & Gate Anti-Moisture Curtains (all pin: 'top')
  for (const [bx, bz] of [
    [MID_X - CHANNEL_HW - 12, D_WALL + 5],
    [MID_X + CHANNEL_HW + 12, D_WALL + 5],
    [MID_X - CHANNEL_HW - 12, C - 5],
    [MID_X + CHANNEL_HW + 12, C - 5],
  ]) {
    g.box(bx - 5, PLATE - 6, bz - 1, bx + 5, PLATE - 5, bz + 1, P_BRONZE, 'brass');
    clothRecords.push({
      x: bx,
      y: PLATE - 16,
      z: bz,
      w: 0.52,
      h: 1.25,
      tint: PALETTE.bannerTeal,
    });
  }
  for (const [bx, bz] of [
    [A + 8, D_WALL + 5],
    [B - 8, D_WALL + 5],
    [A + 8, C - 5],
    [B - 8, C - 5],
  ]) {
    clothRecords.push({
      x: bx,
      y: PLATE - 14,
      z: bz,
      w: 0.46,
      h: 1.15,
      tint: PALETTE.bannerGold,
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
  handle.kineticParts = [];
  handle.kineticMetadata = Object.freeze({
    sluiceGateState: 'half_raised_static',
    rackAndPinion: 'twin_vertical_rack_guides_and_pinion_shaft',
    pressureValves: 'copper_manifold_with_bronze_handwheels',
  });

  return shiftHandleY(handle, MIN_Y);
}
