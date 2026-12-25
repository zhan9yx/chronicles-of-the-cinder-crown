import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_echo_resonance_seal_pillar';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = 0;

const W = 192;
const H = 188;
const D = 192;

const A = 28;
const B = 164;
const C = 28;
const D_WALL = 164;
const MID_X = 96;
const MID_Z = 96;

const FLOOR_Y = 22;
const MID_Y = 58;
const PLATE = 94;

const PALETTE = Object.freeze({
  basaltDark: 0x262933,
  basaltMid: 0x3b404f,
  basaltLight: 0x586073,
  slatePale: 0x8d96ab,
  slateIvory: 0xbac2d4,
  indigoSlateDark: 0x2a2f4d,
  indigoSlateMid: 0x3e4670,
  bronzeDark: 0x69502a,
  bronzeBright: 0xc99f4c,
  runeTeal: 0x3b7d8c,
  clothIndigo: 0x2f3b6e,
  clothViolet: 0x574182,
  clothSilver: 0xc2cde0,
  clothGold: 0xd4ad52,
  lampEchoCyan: 0x6ce8ff,
  lampEchoViolet: 0x9b82ff,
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
  shortName: 'echo_resonance_seal_pillar',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  style: 'deepwell_secret_acoustic_seal_pillar_pavilion',
  features: Object.freeze([
    'multi_tier_stepped_dais_arch_piers_and_stele_pedestals_grounded_to_gy0',
    'central_openwork_basalt_and_bronze_ring_echo_resonance_seal_pillar',
    'four_face_fluted_acoustic_reflector_walls_and_stepped_arched_colonnade',
    'multi_tier_stepped_stone_canopy_dome_and_bronze_tuning_fork_spire',
    'acoustic_rune_silk_banners_and_long_seal_curtains',
    'arched_color_framed_pass_through_real_glass_daylight_windows',
    'cyan_violet_resonance_rune_crystal_lamps_and_diagonal_chime_steles',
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
      id: 'echo_resonance_seal_gallery',
      name: 'Echo Resonance Seal Gallery',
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

const KINETIC_METADATA = Object.freeze({
  mode: 'static_voxel_representation',
  suspendedBronzeResonators: Object.freeze([
    Object.freeze({ id: 'ring_lower', gridY: FLOOR_Y + 22, radiusCells: 15, material: 'bronze' }),
    Object.freeze({ id: 'ring_mid', gridY: FLOOR_Y + 42, radiusCells: 14, material: 'bronze' }),
    Object.freeze({ id: 'ring_upper', gridY: FLOOR_Y + 62, radiusCells: 13, material: 'bronze' }),
    Object.freeze({ id: 'tuning_forks_cardinal', count: 4, gridY: FLOOR_Y + 32, material: 'bronze' }),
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

const P_BASALT_DARK_XY = paint('ashlar', PALETTE.basaltDark, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.045, mortar: true });
const P_BASALT_DARK_ZY = paint('ashlar', PALETTE.basaltDark, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.045, mortar: true });
const P_BASALT_DARK_XZ = paint('ashlar', PALETTE.basaltDark, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.04, mortar: true });
const P_BASALT_MID_XY = paint('ashlar', PALETTE.basaltMid, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.045, mortar: true });
const P_BASALT_MID_ZY = paint('ashlar', PALETTE.basaltMid, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.045, mortar: true });
const P_BASALT_MID_XZ = paint('ashlar', PALETTE.basaltMid, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.04, mortar: true });
const P_BASALT_LIGHT_XY = paint('ashlar', PALETTE.basaltLight, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.04, mortar: true });
const P_BASALT_LIGHT_ZY = paint('ashlar', PALETTE.basaltLight, { plane: 'zy', courseH: 6, blockD: 12, variance: 0.04, mortar: true });
const P_BASALT_LIGHT_XZ = paint('ashlar', PALETTE.basaltLight, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.04, mortar: true });
const P_SLATE_PALE_XY = paint('ashlar', PALETTE.slatePale, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.035, mortar: true });
const P_SLATE_PALE_ZY = paint('ashlar', PALETTE.slatePale, { plane: 'zy', courseH: 6, blockD: 12, variance: 0.035, mortar: true });
const P_SLATE_PALE_XZ = paint('ashlar', PALETTE.slatePale, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.035, mortar: true });
const P_SLATE_IVORY_XY = paint('ashlar', PALETTE.slateIvory, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.03, mortar: false });
const P_SLATE_IVORY_ZY = paint('ashlar', PALETTE.slateIvory, { plane: 'zy', courseH: 5, blockD: 12, variance: 0.03, mortar: false });
const P_SLATE_IVORY_XZ = paint('ashlar', PALETTE.slateIvory, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.03, mortar: false });
const P_INDIGO_DARK_XZ = paint('tile', PALETTE.indigoSlateDark, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.045, mortar: true });
const P_INDIGO_DARK_XY = paint('tile', PALETTE.indigoSlateDark, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.045, mortar: true });
const P_INDIGO_MID_XZ = paint('tile', PALETTE.indigoSlateMid, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.045, mortar: true });
const P_INDIGO_MID_XY = paint('tile', PALETTE.indigoSlateMid, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.045, mortar: true });
const P_RUNE_TEAL = paint('glaze', PALETTE.runeTeal, { variance: 0.04 });
const P_BRONZE_DARK = paint('metal', PALETTE.bronzeDark, { variance: 0.04 });
const P_BRONZE_BRIGHT = paint('metal', PALETTE.bronzeBright, { variance: 0.04 });
const P_IRON_DARK = paint('metal', PALETTE.basaltDark, { variance: 0.035 });

const BRUSH_BASALT_DARK = { xy: P_BASALT_DARK_XY, zy: P_BASALT_DARK_ZY, xz: P_BASALT_DARK_XZ };
const BRUSH_BASALT_MID = { xy: P_BASALT_MID_XY, zy: P_BASALT_MID_ZY, xz: P_BASALT_MID_XZ };
const BRUSH_BASALT_LIGHT = { xy: P_BASALT_LIGHT_XY, zy: P_BASALT_LIGHT_ZY, xz: P_BASALT_LIGHT_XZ };
const BRUSH_SLATE_PALE = { xy: P_SLATE_PALE_XY, zy: P_SLATE_PALE_ZY, xz: P_SLATE_PALE_XZ };
const BRUSH_SLATE_IVORY = { xy: P_SLATE_IVORY_XY, zy: P_SLATE_IVORY_ZY, xz: P_SLATE_IVORY_XZ };
const BRUSH_INDIGO_DARK = { xy: P_INDIGO_DARK_XY, zy: P_INDIGO_DARK_XY, xz: P_INDIGO_DARK_XZ };
const BRUSH_INDIGO_MID = { xy: P_INDIGO_MID_XY, zy: P_INDIGO_MID_XY, xz: P_INDIGO_MID_XZ };

function semanticWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, brush, mat = 'ashlar', weatherDais = false) {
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
        if (weatherDais && y <= FLOOR_Y + 4) {
          col = shadeColorHex(col, 0.86, -0.01);
        }
        g.set(x, y, z, col, resolvedMat);
      }
    }
  }
}

function buildEchoLamp(g, cx, cy, cz, color) {
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 1, cz + 2, P_BRONZE_BRIGHT, 'brass');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, P_BRONZE_BRIGHT, 'brass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 4, cz + dz, P_IRON_DARK, 'iron');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, color, 'emissive_rune');
}

function carveEchoWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clearBox(wx - halfW, wy - halfH, wz - 5, wx + halfW, wy + halfH, wz + 5);
  paintBox(g, wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, BRUSH_SLATE_IVORY, 'ashlar');
  paintBox(g, wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, BRUSH_BASALT_LIGHT, 'ashlar');
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, P_RUNE_TEAL, 'glaze');
  g.box(wx - halfW, wy + halfH + 3, wz + outDir * 2, wx + halfW, wy + halfH + 5, wz + outDir * 5, P_BRONZE_BRIGHT, 'brass');
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, P_RUNE_TEAL, 'glaze');
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, P_RUNE_TEAL, 'glaze');
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, P_BRONZE_BRIGHT, 'brass');
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, P_BRONZE_BRIGHT, 'brass');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xc2d8ff,
  });
}

function carveEchoWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clearBox(wx - 5, wy - halfH, wz - halfW, wx + 5, wy + halfH, wz + halfW);
  paintBox(g, wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, BRUSH_SLATE_IVORY, 'ashlar');
  paintBox(g, wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, BRUSH_BASALT_LIGHT, 'ashlar');
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, P_RUNE_TEAL, 'glaze');
  g.box(wx + outDir * 2, wy + halfH + 3, wz - halfW, wx + outDir * 5, wy + halfH + 5, wz + halfW, P_BRONZE_BRIGHT, 'brass');
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, P_RUNE_TEAL, 'glaze');
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, P_RUNE_TEAL, 'glaze');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, P_BRONZE_BRIGHT, 'brass');
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, P_BRONZE_BRIGHT, 'brass');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xc2d8ff,
  });
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  // 1. Multi-Tier Stepped Acoustic Stone Dais & Cardinal Approach Stairs (gy = 0)
  paintBox(g, A - 10, 0, C - 10, B + 10, GRADE, D_WALL + 10, BRUSH_BASALT_DARK, 'stone');
  paintBox(g, A - 8, GRADE + 1, C - 8, B + 8, FLOOR_Y - 4, D_WALL + 8, BRUSH_BASALT_MID, 'ashlar');
  paintBox(g, A - 6, FLOOR_Y - 3, C - 6, B + 6, FLOOR_Y - 1, D_WALL + 6, BRUSH_SLATE_PALE, 'ashlar');
  paintBox(g, A - 7, FLOOR_Y - 1, C - 7, B + 7, FLOOR_Y, D_WALL + 7, BRUSH_SLATE_IVORY, 'ashlar');

  // Cardinal stepped stone stairs grounded to gy = 0 on front & rear
  for (let s = 0; s < 5; s++) {
    const syTop = FLOOR_Y - s * 4;
    const szF0 = D_WALL + 8 + s * 2;
    const szR1 = C - 8 - s * 2;
    const brush = s % 2 === 0 ? BRUSH_SLATE_PALE : BRUSH_SLATE_IVORY;
    paintBox(g, MID_X - 18, 0, szF0, MID_X + 18, Math.max(2, syTop), szF0 + 2, brush, 'ashlar');
    paintBox(g, MID_X - 18, 0, szR1 - 2, MID_X + 18, Math.max(2, syTop), szR1, brush, 'ashlar');
  }
  // Resonance boundary stele pedestals flanking front & rear stairs (grounded to gy = 0)
  for (const side of [-1, 1]) {
    for (const sz of [D_WALL + 12, C - 12]) {
      const sx = MID_X + side * 21;
      paintBox(g, sx - 3, 0, sz - 3, sx + 3, FLOOR_Y + 10, sz + 3, BRUSH_BASALT_DARK, 'stone');
      paintBox(g, sx - 2, FLOOR_Y + 10, sz - 2, sx + 2, FLOOR_Y + 18, sz + 2, BRUSH_BASALT_LIGHT, 'ashlar');
      g.box(sx - 1, FLOOR_Y + 12, sz - 1, sx + 1, FLOOR_Y + 16, sz + 1, PALETTE.lampEchoCyan, 'emissive_rune');
      g.box(sx - 3, FLOOR_Y + 18, sz - 3, sx + 3, FLOOR_Y + 20, sz + 3, P_BRONZE_BRIGHT, 'brass');
    }
  }

  // 2. Central Openwork Basalt & Bronze-Ring Echo Resonance Seal Pillar (gy = 0..162)
  // Grounded octagonal basalt pedestal
  paintBox(g, MID_X - 16, 0, MID_Z - 16, MID_X + 16, FLOOR_Y + 4, MID_Z + 16, BRUSH_BASALT_DARK, 'stone');
  paintBox(g, MID_X - 13, FLOOR_Y + 4, MID_Z - 13, MID_X + 13, FLOOR_Y + 8, MID_Z + 13, BRUSH_BASALT_LIGHT, 'ashlar');
  g.box(MID_X - 14, FLOOR_Y + 7, MID_Z - 14, MID_X + 14, FLOOR_Y + 8, MID_Z + 14, P_BRONZE_BRIGHT, 'brass');

  // Towering openwork basalt seal pillar (4 corner basalt ribs enclosing glowing rune core)
  const PILLAR_TOP = PLATE + 66; // 160
  for (const dx of [-8, 8]) {
    for (const dz of [-8, 8]) {
      paintBox(g, MID_X + dx - 2, FLOOR_Y + 8, MID_Z + dz - 2, MID_X + dx + 2, PILLAR_TOP, MID_Z + dz + 2, BRUSH_BASALT_DARK, 'stone');
      paintBox(g, MID_X + dx - 1, FLOOR_Y + 10, MID_Z + dz - 1, MID_X + dx + 1, PILLAR_TOP - 2, MID_Z + dz + 1, BRUSH_SLATE_PALE, 'ashlar');
    }
  }
  // Recessed glowing cyan-violet resonance rune core spine inside the openwork pillar
  for (let ry = FLOOR_Y + 12; ry <= PILLAR_TOP - 8; ry += 10) {
    const rCol = (ry / 10) % 2 === 0 ? PALETTE.lampEchoCyan : PALETTE.lampEchoViolet;
    g.box(MID_X - 3, ry, MID_Z - 3, MID_X + 3, ry + 5, MID_Z + 3, rCol, 'emissive_rune');
    // Transverse basalt baffle collar
    paintBox(g, MID_X - 9, ry + 6, MID_Z - 9, MID_X + 9, ry + 8, MID_Z + 9, BRUSH_BASALT_MID, 'ashlar');
    g.clearBox(MID_X - 5, ry + 6, MID_Z - 5, MID_X + 5, ry + 8, MID_Z + 5);
  }
  // 3 Cantilevered Concentric Bronze Acoustic Resonance Rings around the pillar
  for (const [ringY, rHalf] of [
    [FLOOR_Y + 22, 15],
    [FLOOR_Y + 42, 14],
    [FLOOR_Y + 62, 13],
  ]) {
    g.box(MID_X - rHalf, ringY, MID_Z - rHalf, MID_X + rHalf, ringY + 2, MID_Z + rHalf, P_BRONZE_BRIGHT, 'brass');
    g.clearBox(MID_X - rHalf + 3, ringY, MID_Z - rHalf + 3, MID_X + rHalf - 3, ringY + 2, MID_Z + rHalf - 3);
  }
  // 4 Static Suspended Bronze Tuning Forks mounted on cardinal faces of the pillar
  for (const [fx, fz] of [
    [MID_X, MID_Z + 14],
    [MID_X, MID_Z - 14],
    [MID_X - 14, MID_Z],
    [MID_X + 14, MID_Z],
  ]) {
    g.box(fx - 1, FLOOR_Y + 30, fz - 1, fx + 1, FLOOR_Y + 34, fz + 1, P_BRONZE_DARK, 'brass');
    g.box(fx - 2, FLOOR_Y + 34, fz - 2, fx - 1, FLOOR_Y + 42, fz - 1, P_BRONZE_BRIGHT, 'brass');
    g.box(fx + 1, FLOOR_Y + 34, fz + 1, fx + 2, FLOOR_Y + 42, fz + 2, P_BRONZE_BRIGHT, 'brass');
  }

  // 3. Four-Face Fluted Acoustic Reflector Walls & Stepped Arched Colonnade (FLOOR_Y..PLATE)
  paintBox(g, A, FLOOR_Y, C, B, PLATE, C + 3, BRUSH_BASALT_MID, 'ashlar', true);
  paintBox(g, A, FLOOR_Y, D_WALL - 3, B, PLATE, D_WALL, BRUSH_BASALT_MID, 'ashlar', true);
  paintBox(g, A, FLOOR_Y, C, A + 3, PLATE, D_WALL, BRUSH_BASALT_MID, 'ashlar', true);
  paintBox(g, B - 3, FLOOR_Y, C, B, PLATE, D_WALL, BRUSH_BASALT_MID, 'ashlar', true);

  // Horizontal acoustic frieze, bronze resonance band & pale-slate cornice around all 4 faces
  for (const [bandY, bandBrush, mat] of [
    [FLOOR_Y + 12, BRUSH_SLATE_PALE, 'ashlar'],
    [MID_Y, null, 'brass'],
    [PLATE - 3, BRUSH_SLATE_IVORY, 'ashlar'],
  ]) {
    if (bandBrush) {
      paintBox(g, A - 3, bandY, C - 3, B + 3, bandY + 2, C + 1, bandBrush, mat);
      paintBox(g, A - 3, bandY, D_WALL - 1, B + 3, bandY + 2, D_WALL + 3, bandBrush, mat);
      paintBox(g, A - 3, bandY, C - 3, A + 1, bandY + 2, D_WALL + 3, bandBrush, mat);
      paintBox(g, B - 1, bandY, C - 3, B + 3, bandY + 2, D_WALL + 3, bandBrush, mat);
    } else {
      g.box(A - 3, bandY, C - 3, B + 3, bandY + 2, C + 1, P_BRONZE_BRIGHT, mat);
      g.box(A - 3, bandY, D_WALL - 1, B + 3, bandY + 2, D_WALL + 3, P_BRONZE_BRIGHT, mat);
      g.box(A - 3, bandY, C - 3, A + 1, bandY + 2, D_WALL + 3, P_BRONZE_BRIGHT, mat);
      g.box(B - 1, bandY, C - 3, B + 3, bandY + 2, D_WALL + 3, P_BRONZE_BRIGHT, mat);
    }
  }

  // Vertical acoustic reflector fluted stone piers grounded to gy = 0 on all 4 facades
  for (const px of [A + 20, A + 42, MID_X - 18, MID_X + 18, B - 42, B - 20]) {
    paintBox(g, px - 2, 0, D_WALL - 1, px + 2, FLOOR_Y + 6, D_WALL + 5, BRUSH_BASALT_DARK, 'stone');
    paintBox(g, px - 2, FLOOR_Y + 6, D_WALL - 1, px + 2, PLATE, D_WALL + 3, BRUSH_SLATE_PALE, 'ashlar');
    paintBox(g, px - 2, 0, C - 5, px + 2, FLOOR_Y + 6, C + 1, BRUSH_BASALT_DARK, 'stone');
    paintBox(g, px - 2, FLOOR_Y + 6, C - 3, px + 2, PLATE, C + 1, BRUSH_SLATE_PALE, 'ashlar');
  }
  for (const pz of [C + 20, C + 42, MID_Z - 18, MID_Z + 18, D_WALL - 42, D_WALL - 20]) {
    paintBox(g, A - 5, 0, pz - 2, A + 1, FLOOR_Y + 6, pz + 2, BRUSH_BASALT_DARK, 'stone');
    paintBox(g, A - 3, FLOOR_Y + 6, pz - 2, A + 1, PLATE, pz + 2, BRUSH_SLATE_PALE, 'ashlar');
    paintBox(g, B - 1, 0, pz - 2, B + 5, FLOOR_Y + 6, pz + 2, BRUSH_BASALT_DARK, 'stone');
    paintBox(g, B - 1, FLOOR_Y + 6, pz - 2, B + 3, PLATE, pz + 2, BRUSH_SLATE_PALE, 'ashlar');
  }
  // Heavy corner acoustic bastion piers grounded to gy = 0 with bronze resonance capitals
  for (const [cx, cz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    paintBox(g, cx - 5, 0, cz - 5, cx + 5, FLOOR_Y + 8, cz + 5, BRUSH_BASALT_DARK, 'stone');
    paintBox(g, cx - 4, FLOOR_Y + 8, cz - 4, cx + 4, PLATE + 2, cz + 4, BRUSH_SLATE_PALE, 'ashlar');
    g.box(cx - 5, PLATE - 5, cz - 5, cx + 5, PLATE - 2, cz + 5, P_BRONZE_BRIGHT, 'brass');
  }

  // 4. Four Cardinal Arched Portals / Acoustic Niches using wallFrame + steppedPier + archRing
  const DOOR_HW = 12;
  const DOOR_SPRING = FLOOR_Y + 28;
  const DOOR_TOP = DOOR_SPRING + DOOR_HW;
  for (const [faceName, planeZ] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    const stamp = semanticWallFrame(g, faceName, planeZ, 'ashlar');
    g.clearBox(MID_X - DOOR_HW, FLOOR_Y + 1, planeZ - 5, MID_X + DOOR_HW, DOOR_TOP, planeZ + 5);
    steppedPier(stamp, {
      center: MID_X - DOOR_HW - 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: P_SLATE_PALE_XY,
      trim: P_SLATE_IVORY_XY,
    });
    steppedPier(stamp, {
      center: MID_X + DOOR_HW + 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: P_SLATE_PALE_XY,
      trim: P_SLATE_IVORY_XY,
    });
    archRing(stamp, {
      center: MID_X,
      spring: DOOR_SPRING,
      radius: DOOR_HW,
      thickness: 4,
      depth: 4,
      stone: P_SLATE_IVORY_XY,
      joint: P_RUNE_TEAL,
      key: P_BRONZE_BRIGHT,
    });
  }
  // Left & Right cardinal acoustic reflector arches framing tall central windows
  for (const [faceName, planeX] of [
    ['left', A],
    ['right', B],
  ]) {
    const stamp = semanticWallFrame(g, faceName, planeX, 'ashlar');
    steppedPier(stamp, {
      center: MID_Z - 14,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: P_SLATE_PALE_ZY,
      trim: P_SLATE_IVORY_ZY,
    });
    steppedPier(stamp, {
      center: MID_Z + 14,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: P_SLATE_PALE_ZY,
      trim: P_SLATE_IVORY_ZY,
    });
    archRing(stamp, {
      center: MID_Z,
      spring: DOOR_SPRING,
      radius: 12,
      thickness: 4,
      depth: 4,
      stone: P_SLATE_IVORY_ZY,
      joint: P_RUNE_TEAL,
      key: P_BRONZE_BRIGHT,
    });
  }

  // 5. Arched Color-Framed Pass-Through Real Glass Windows on All 4 Facades (20 wall panes)
  // Front facade (5 panes)
  carveEchoWindowZ(g, A + 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carveEchoWindowZ(g, B - 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carveEchoWindowZ(g, A + 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveEchoWindowZ(g, B - 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveEchoWindowZ(g, MID_X, PLATE - 12, D_WALL, 6, 5, 1, paneRecords);
  // Rear facade (5 panes)
  carveEchoWindowZ(g, A + 31, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carveEchoWindowZ(g, B - 31, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carveEchoWindowZ(g, A + 31, PLATE - 15, C, 5, 6, -1, paneRecords);
  carveEchoWindowZ(g, B - 31, PLATE - 15, C, 5, 6, -1, paneRecords);
  carveEchoWindowZ(g, MID_X, PLATE - 12, C, 6, 5, -1, paneRecords);
  // Left facade (5 panes)
  carveEchoWindowX(g, A, FLOOR_Y + 24, C + 31, 6, 9, -1, paneRecords);
  carveEchoWindowX(g, A, FLOOR_Y + 26, MID_Z, 8, 11, -1, paneRecords);
  carveEchoWindowX(g, A, FLOOR_Y + 24, D_WALL - 31, 6, 9, -1, paneRecords);
  carveEchoWindowX(g, A, PLATE - 15, C + 31, 5, 6, -1, paneRecords);
  carveEchoWindowX(g, A, PLATE - 15, D_WALL - 31, 5, 6, -1, paneRecords);
  // Right facade (5 panes)
  carveEchoWindowX(g, B, FLOOR_Y + 24, C + 31, 6, 9, 1, paneRecords);
  carveEchoWindowX(g, B, FLOOR_Y + 26, MID_Z, 8, 11, 1, paneRecords);
  carveEchoWindowX(g, B, FLOOR_Y + 24, D_WALL - 31, 6, 9, 1, paneRecords);
  carveEchoWindowX(g, B, PLATE - 15, C + 31, 5, 6, 1, paneRecords);
  carveEchoWindowX(g, B, PLATE - 15, D_WALL - 31, 5, 6, 1, paneRecords);

  // 6. Multi-Tier Stepped Stone Canopy Dome & Bronze Tuning-Fork Finial Spire (PLATE..184)
  // Lower stepped indigo-slate & basalt canopy tier (PLATE..PLATE + 26)
  const CANOPY_SPAN = Math.floor((B - A) * 0.5) + 12; // 80
  for (let step = 0; step <= 26; step += 2) {
    const ry = PLATE + step;
    const hw = CANOPY_SPAN - Math.round(step * 1.7);
    if (step === 0 || step === 26) {
      g.box(MID_X - hw, ry, MID_Z - hw, MID_X + hw, ry + 2, MID_Z + hw, P_BRONZE_BRIGHT, 'brass');
    } else {
      const roofBrush = step % 4 === 0 ? BRUSH_INDIGO_DARK : BRUSH_INDIGO_MID;
      paintBox(g, MID_X - hw, ry, MID_Z - hw, MID_X + hw, ry + 2, MID_Z + hw, roofBrush, 'tile');
    }
    if (hw > 14) {
      g.clearBox(MID_X - hw + 5, ry, MID_Z - hw + 5, MID_X + hw - 5, ry + 2, MID_Z + hw - 5);
    }
  }
  // Upper Acoustic Clerestory Drum (PLATE + 26..PLATE + 44) with 4 cardinal glass panes
  const DRUM_Y0 = PLATE + 26; // 120
  const DRUM_Y1 = PLATE + 44; // 138
  const DRUM_HW = 32;
  paintBox(g, MID_X - DRUM_HW, DRUM_Y0, MID_Z - DRUM_HW, MID_X + DRUM_HW, DRUM_Y1, MID_Z + DRUM_HW, BRUSH_BASALT_LIGHT, 'ashlar');
  g.clearBox(MID_X - DRUM_HW + 4, DRUM_Y0 + 1, MID_Z - DRUM_HW + 4, MID_X + DRUM_HW - 4, DRUM_Y1 - 2, MID_Z + DRUM_HW - 4);
  // 4 Clerestory daylight openings + real glass panes
  g.clearBox(MID_X - 10, DRUM_Y0 + 4, MID_Z + DRUM_HW - 5, MID_X + 10, DRUM_Y1 - 4, MID_Z + DRUM_HW + 1);
  g.clearBox(MID_X - 10, DRUM_Y0 + 4, MID_Z - DRUM_HW - 1, MID_X + 10, DRUM_Y1 - 4, MID_Z - DRUM_HW + 5);
  g.clearBox(MID_X - DRUM_HW - 1, DRUM_Y0 + 4, MID_Z - 10, MID_X - DRUM_HW + 5, DRUM_Y1 - 4, MID_Z + 10);
  g.clearBox(MID_X + DRUM_HW - 5, DRUM_Y0 + 4, MID_Z - 10, MID_X + DRUM_HW + 1, DRUM_Y1 - 4, MID_Z + 10);
  paneRecords.push({ x: MID_X, y: DRUM_Y0 + 9, z: MID_Z + DRUM_HW - 1, w: +(20 * VS).toFixed(4), h: +(10 * VS).toFixed(4), rotY: 0, tint: 0xc2d8ff });
  paneRecords.push({ x: MID_X, y: DRUM_Y0 + 9, z: MID_Z - DRUM_HW + 1, w: +(20 * VS).toFixed(4), h: +(10 * VS).toFixed(4), rotY: 0, tint: 0xc2d8ff });
  paneRecords.push({ x: MID_X - DRUM_HW + 1, y: DRUM_Y0 + 9, z: MID_Z, w: +(20 * VS).toFixed(4), h: +(10 * VS).toFixed(4), rotY: Math.PI * 0.5, tint: 0xc2d8ff });
  paneRecords.push({ x: MID_X + DRUM_HW - 1, y: DRUM_Y0 + 9, z: MID_Z, w: +(20 * VS).toFixed(4), h: +(10 * VS).toFixed(4), rotY: Math.PI * 0.5, tint: 0xc2d8ff });

  // Stepped Cupola Cap (DRUM_Y1..164) & Bifurcated Bronze Tuning-Fork Spire (164..184)
  for (let s = 0; s <= 24; s += 2) {
    const ry = DRUM_Y1 + s;
    const t = s / 24;
    const r = Math.max(4, Math.round(34 * Math.sqrt(Math.max(0, 1 - t * t))));
    if (s === 0 || s === 24) {
      g.box(MID_X - r, ry, MID_Z - r, MID_X + r, ry + 2, MID_Z + r, P_BRONZE_BRIGHT, 'brass');
    } else {
      paintBox(g, MID_X - r, ry, MID_Z - r, MID_X + r, ry + 2, MID_Z + r, BRUSH_INDIGO_DARK, 'tile');
    }
    if (r > 8) {
      g.clearBox(MID_X - r + 4, ry, MID_Z - r + 4, MID_X + r - 4, ry + 2, MID_Z + r - 4);
    }
  }
  const SPIRE_Y = DRUM_Y1 + 26; // 164
  g.box(MID_X - 4, SPIRE_Y, MID_Z - 4, MID_X + 4, SPIRE_Y + 4, MID_Z + 4, P_BRONZE_BRIGHT, 'brass');
  // Twin vertical bronze tuning-fork tines cradling glowing cyan-violet resonance crystal
  g.box(MID_X - 5, SPIRE_Y + 4, MID_Z - 1, MID_X - 3, SPIRE_Y + 18, MID_Z + 1, P_BRONZE_BRIGHT, 'brass');
  g.box(MID_X + 3, SPIRE_Y + 4, MID_Z - 1, MID_X + 5, SPIRE_Y + 18, MID_Z + 1, P_BRONZE_BRIGHT, 'brass');
  g.box(MID_X - 2, SPIRE_Y + 6, MID_Z - 2, MID_X + 2, SPIRE_Y + 14, MID_Z + 2, PALETTE.lampEchoViolet, 'emissive_rune');

  // 7. Interior Diagonal Acoustic Chime Steles & Cyan-Violet Resonance Lamps (emissive_rune)
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const px = MID_X + sx * 34;
    const pz = MID_Z + sz * 34;
    paintBox(g, px - 4, FLOOR_Y + 1, pz - 4, px + 4, FLOOR_Y + 14, pz + 4, BRUSH_BASALT_DARK, 'stone');
    paintBox(g, px - 3, FLOOR_Y + 14, pz - 3, px + 3, FLOOR_Y + 26, pz + 3, BRUSH_BASALT_LIGHT, 'ashlar');
    g.box(px - 4, FLOOR_Y + 26, pz - 4, px + 4, FLOOR_Y + 28, pz + 4, P_BRONZE_BRIGHT, 'brass');
    const lCol = (sx + sz) === 0 ? PALETTE.lampEchoCyan : PALETTE.lampEchoViolet;
    buildEchoLamp(g, px, FLOOR_Y + 30, pz, lCol);
  }
  // 4 Exterior archway resonance crystal lamps
  for (const [lx, lz, lCol] of [
    [MID_X - 18, D_WALL + 4, PALETTE.lampEchoCyan],
    [MID_X + 18, D_WALL + 4, PALETTE.lampEchoViolet],
    [MID_X - 18, C - 4, PALETTE.lampEchoViolet],
    [MID_X + 18, C - 4, PALETTE.lampEchoCyan],
  ]) {
    buildEchoLamp(g, lx, FLOOR_Y + 36, lz, lCol);
  }

  // 8. Acoustic Rune Silk Banners & Long Seal Curtains (all pin: 'top')
  // 4 Corner acoustic rune silk banners clear of portals and side windows
  for (const [bx, bz, col] of [
    [A - 5, C + 12, PALETTE.clothGold],
    [B + 5, C + 12, PALETTE.clothSilver],
    [A - 5, D_WALL - 12, PALETTE.clothSilver],
    [B + 5, D_WALL - 12, PALETTE.clothGold],
  ]) {
    g.box(bx - 1, PLATE - 7, bz - 1, bx + 1, PLATE - 6, bz + 1, P_BRONZE_BRIGHT, 'brass');
    clothRecords.push({ x: bx, y: PLATE - 15, z: bz, w: 0.48, h: 1.25, tint: col });
  }
  // 4 Interior seal banners framing the central pillar
  for (const [sx, sz, col] of [
    [-1, -1, PALETTE.clothSilver],
    [1, -1, PALETTE.clothGold],
    [-1, 1, PALETTE.clothGold],
    [1, 1, PALETTE.clothSilver],
  ]) {
    clothRecords.push({
      x: MID_X + sx * 22,
      y: PLATE - 14,
      z: MID_Z + sz * 22,
      w: 0.78,
      h: 2.05,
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
        amplitude: 0.055,
        phase: idx * 0.49,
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
    skirtStyle: 'multi_tier_stepped_basalt_acoustic_dais',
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
  handle.kineticMetadata = KINETIC_METADATA;

  return shiftHandleY(handle, MIN_Y);
}
