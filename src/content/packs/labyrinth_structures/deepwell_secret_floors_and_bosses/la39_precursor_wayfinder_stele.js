import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 8) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};

export const entryId = 'c9_dws_str_precursor_wayfinder_stele';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 192;
const H = 192;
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
  obsidianSlate: qPaint('ashlar', 0x262c3b, 6),
  astralIndigo: qPaint('tile', 0x29375c, 6),
  astralBlue: qPaint('glaze', 0x3b5285, 6),
  marbleDark: qPaint('ashlar', 0x7d828a, 6),
  marbleMid: qPaint('ashlar', 0xb0b6bf, 6),
  marbleLight: qPaint('ashlar', 0xd6dbe3, 6),
  marbleIvory: qPaint('ashlar', 0xedf0f5, 6),
  bronzeDark: qPaint('metal', 0x6b522c, 6),
  bronzeBright: qPaint('metal', 0xd4a94e, 6),
  patinaTeal: qPaint('metal', 0x458080, 6),
  clothIndigo: 0x1f2d59,
  clothAzure: 0x32528c,
  clothGold: 0xdbb356,
  clothIvory: 0xe3e7f0,
  lampStarAzure: 0x6ee2ff,
  lampStarWhite: 0xc2f4ff,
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
  shortName: 'precursor_wayfinder_stele',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  style: 'deepwell_secret_precursor_bronze_and_white_stone_astrolabe_pavilion',
  features: Object.freeze([
    'octagonal_stepped_astrolabe_dais_cardinal_stairs_and_piers_grounded_to_gy0',
    'central_three_faced_prism_star_chart_stele_with_bronze_armillary_rings',
    'eight_pillar_arched_colonnade_four_way_cardinal_portals_and_star_reliefs',
    'openwork_ribbed_celestial_dome_with_bronze_latitude_rings',
    'deep_indigo_star_banners_and_ceremonial_curtains',
    'arched_bronze_mullion_pass_through_real_glass_daylight_windows',
    'sky_blue_starburst_crystal_lamps_and_compass_floor_inlays',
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
      id: 'precursor_wayfinder_astrolabe_hall',
      name: 'Precursor Wayfinder Astrolabe Hall',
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
  armillaryAstrolabeRings: Object.freeze([
    Object.freeze({ id: 'equatorial_ring', centerY: 158, radiusCells: 18, plane: 'XZ', material: 'bronze' }),
    Object.freeze({ id: 'meridian_ring_x', centerY: 158, radiusCells: 16, plane: 'XY', material: 'bronze' }),
    Object.freeze({ id: 'meridian_ring_z', centerY: 158, radiusCells: 14, plane: 'YZ', material: 'bronze' }),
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

function buildStarLamp(g, cx, cy, cz, color) {
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 1, cz + 2, PALETTE.bronzeBright, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PALETTE.bronzeBright, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 4, cz + dz, PALETTE.bronzeDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, color, 'emissive_lamp');
}

function carveAstralWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 5, wx + halfW, wy + halfH, wz + 5);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, PALETTE.marbleIvory);
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, PALETTE.astralBlue);
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, PALETTE.bronzeBright, 'metal');
  g.box(wx - halfW, wy + halfH + 3, wz + outDir * 2, wx + halfW, wy + halfH + 5, wz + outDir * 5, PALETTE.marbleIvory);
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, PALETTE.bronzeDark, 'metal');
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, PALETTE.bronzeDark, 'metal');
  g.box(wx, wy - halfH, wz + outDir, wx, wy + halfH, wz + outDir * 2, PALETTE.bronzeBright, 'metal');
  g.box(wx - halfW, wy, wz + outDir, wx + halfW, wy, wz + outDir * 2, PALETTE.bronzeBright, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz - outDir * 1.5,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xcceeff,
  });
}

function carveAstralWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 5, wy - halfH, wz - halfW, wx + 5, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, PALETTE.marbleIvory);
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, PALETTE.astralBlue);
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, PALETTE.bronzeBright, 'metal');
  g.box(wx + outDir * 2, wy + halfH + 3, wz - halfW, wx + outDir * 5, wy + halfH + 5, wz + halfW, PALETTE.marbleIvory);
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, PALETTE.bronzeDark, 'metal');
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, PALETTE.bronzeDark, 'metal');
  g.box(wx + outDir, wy - halfH, wz, wx + outDir * 2, wy + halfH, wz, PALETTE.bronzeBright, 'metal');
  g.box(wx + outDir, wy, wz - halfW, wx + outDir * 2, wy, wz + halfW, PALETTE.bronzeBright, 'metal');

  paneRecords.push({
    x: wx - outDir * 1.5,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xcceeff,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const _fnMats = new WeakMap([
    [PALETTE.obsidianSlate, 'ashlar'],
    [PALETTE.astralIndigo, 'tile'],
    [PALETTE.astralBlue, 'glaze'],
    [PALETTE.marbleDark, 'ashlar'],
    [PALETTE.marbleMid, 'ashlar'],
    [PALETTE.marbleLight, 'ashlar'],
    [PALETTE.marbleIvory, 'ashlar'],
    [PALETTE.bronzeDark, 'metal'],
    [PALETTE.bronzeBright, 'brass'],
    [PALETTE.patinaTeal, 'metal'],
  ]);
  const _resolveMat = (color, mat) => {
    if (mat !== undefined && mat !== 1 && mat !== 'matte' && mat !== 'matte_voxel') return mat;
    if (typeof color === 'function') return _fnMats.get(color) ?? 'ashlar';
    return 'ashlar';
  };
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  g.set = (x, y, z, color, mat) => _origSet(x, y, z, color, _resolveMat(color, mat));
  g.box = (x0, y0, z0, x1, y1, z1, color, mat) => _origBox(x0, y0, z0, x1, y1, z1, color, _resolveMat(color, mat));
  const paneRecords = [];
  const clothRecords = [];

  // 1. Octagonal Stepped Astrolabe Dais Plinth & Four-Way Cardinal Stone Steps (gy = 0)
  g.box(A - 10, 0, C - 10, B + 10, GRADE, D_WALL + 10, PALETTE.obsidianSlate);
  g.box(A - 8, GRADE + 1, C - 8, B + 8, FLOOR_Y - 4, D_WALL + 8, PALETTE.marbleDark);
  g.box(A - 6, FLOOR_Y - 3, C - 6, B + 6, FLOOR_Y - 1, D_WALL + 6, PALETTE.marbleLight);
  g.box(A - 7, FLOOR_Y - 1, C - 7, B + 7, FLOOR_Y, D_WALL + 7, PALETTE.marbleIvory);
  // Bronze inlaid cardinal compass meridian lines across the dais floor
  g.box(A + 4, FLOOR_Y, MID_Z - 1, B - 4, FLOOR_Y, MID_Z + 1, PALETTE.bronzeBright, 'metal');
  g.box(MID_X - 1, FLOOR_Y, C + 4, MID_X + 1, FLOOR_Y, D_WALL - 4, PALETTE.bronzeBright, 'metal');

  // Four-way cardinal stone stairs grounded to gy = 0 (Front, Rear, Left, Right)
  for (let s = 0; s < 5; s++) {
    const syTop = FLOOR_Y - s * 4;
    const off = 8 + s * 2;
    const col = s % 2 === 0 ? PALETTE.marbleLight : PALETTE.marbleIvory;
    g.box(MID_X - 16, 0, D_WALL + off, MID_X + 16, Math.max(2, syTop), D_WALL + off + 2, col);
    g.box(MID_X - 16, 0, C - off - 2, MID_X + 16, Math.max(2, syTop), C - off, col);
    g.box(A - off - 2, 0, MID_Z - 16, A - off, Math.max(2, syTop), MID_Z + 16, col);
    g.box(B + off, 0, MID_Z - 16, B + off + 2, Math.max(2, syTop), MID_Z + 16, col);
  }

  // 2. Central Three-Faced Prism Star-Chart Wayfinder Stele & Bronze Armillary Rings (gy = 0..180)
  // Grounded stepped octagonal astrolabe stele plinth
  g.box(MID_X - 16, 0, MID_Z - 16, MID_X + 16, FLOOR_Y + 4, MID_Z + 16, PALETTE.obsidianSlate);
  g.box(MID_X - 13, FLOOR_Y + 4, MID_Z - 13, MID_X + 13, FLOOR_Y + 8, MID_Z + 13, PALETTE.marbleIvory);
  g.box(MID_X - 14, FLOOR_Y + 7, MID_Z - 14, MID_X + 14, FLOOR_Y + 8, MID_Z + 14, PALETTE.bronzeBright, 'metal');

  // Tapered Three-Faced Triangular Prism White-Stone Star-Chart Stele (FLOOR_Y + 8..136)
  const STELE_Y0 = FLOOR_Y + 8; // 30
  const STELE_Y1 = 136;
  for (let y = STELE_Y0; y <= STELE_Y1; y += 2) {
    const t = (y - STELE_Y0) / (STELE_Y1 - STELE_Y0);
    const halfBase = Math.max(3, Math.round(11 * (1 - t * 0.55)));
    const depthTri = Math.max(5, Math.round(18 * (1 - t * 0.55)));
    const zBack = MID_Z - Math.round(depthTri * 0.45);
    const zFront = zBack + depthTri;
    for (let dz = 0; dz <= depthTri; dz++) {
      const f = 1 - dz / Math.max(1, depthTri);
      const hw = Math.max(1, Math.round(halfBase * f));
      const col = (y % 12 === 0) ? PALETTE.bronzeBright : PALETTE.marbleIvory;
      const mat = (y % 12 === 0) ? 'metal' : undefined;
      g.box(MID_X - hw, y, zBack + dz, MID_X + hw, y + 1, zBack + dz, col, mat);
    }
    // Glowing star-chart constellation nodes along the 3 prism faces
    if (y % 16 === 6 && y < STELE_Y1 - 8) {
      g.box(MID_X - 1, y, zFront, MID_X + 1, y + 3, zFront + 1, PALETTE.lampStarAzure, 'emissive_lamp');
      g.box(MID_X - 2, y, zBack - 1, MID_X + 2, y + 3, zBack, PALETTE.lampStarAzure, 'emissive_lamp');
    }
  }
  // Bronze cradle pedestal atop the prism stele supporting the Armillary Astrolabe Rings
  g.box(MID_X - 5, STELE_Y1, MID_Z - 5, MID_X + 5, STELE_Y1 + 4, MID_Z + 5, PALETTE.bronzeBright, 'metal');

  // Three Intersecting Static Bronze Armillary Astrolabe Rings centered at (MID_X, 158, MID_Z)
  const ARM_Y = 158;
  // Horizontal equatorial ring (r = 18)
  for (let deg = 0; deg < 360; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(MID_X + Math.cos(rad) * 18);
    const rz = Math.round(MID_Z + Math.sin(rad) * 18);
    g.box(rx - 1, ARM_Y - 1, rz - 1, rx + 1, ARM_Y + 1, rz + 1, PALETTE.bronzeBright, 'metal');
  }
  // Vertical meridian ring in XY plane (r = 16)
  for (let deg = 0; deg < 360; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(MID_X + Math.cos(rad) * 16);
    const ry = Math.round(ARM_Y + Math.sin(rad) * 16);
    g.box(rx - 1, ry - 1, MID_Z - 1, rx + 1, ry + 1, MID_Z + 1, PALETTE.bronzeBright, 'metal');
  }
  // Vertical meridian ring in YZ plane (r = 14)
  for (let deg = 0; deg < 360; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    const rz = Math.round(MID_Z + Math.cos(rad) * 14);
    const ry = Math.round(ARM_Y + Math.sin(rad) * 14);
    g.box(MID_X - 1, ry - 1, rz - 1, MID_X + 1, ry + 1, rz + 1, PALETTE.bronzeDark, 'metal');
  }
  // Luminous sky-blue wayfinder star core inside the armillary rings
  g.box(MID_X - 3, ARM_Y - 3, MID_Z - 3, MID_X + 3, ARM_Y + 3, MID_Z + 3, PALETTE.lampStarWhite, 'emissive_lamp');

  // 3. Eight-Pillar White-Stone Arched Colonnade Walls & Celestial Reliefs (FLOOR_Y..PLATE)
  g.box(A, FLOOR_Y, C, B, PLATE, C + 3, PALETTE.marbleMid);
  g.box(A, FLOOR_Y, D_WALL - 3, B, PLATE, D_WALL, PALETTE.marbleMid);
  g.box(A, FLOOR_Y, C, A + 3, PLATE, D_WALL, PALETTE.marbleMid);
  g.box(B - 3, FLOOR_Y, C, B, PLATE, D_WALL, PALETTE.marbleMid);

  // Horizontal bronze astrolabe bands, indigo star frieze & ivory cornice around all 4 facades
  for (const [bandY, bandCol, mat] of [
    [FLOOR_Y + 12, PALETTE.astralIndigo, undefined],
    [MID_Y, PALETTE.bronzeBright, 'metal'],
    [PLATE - 3, PALETTE.marbleIvory, undefined],
  ]) {
    g.box(A - 3, bandY, C - 3, B + 3, bandY + 2, C + 1, bandCol, mat);
    g.box(A - 3, bandY, D_WALL - 1, B + 3, bandY + 2, D_WALL + 3, bandCol, mat);
    g.box(A - 3, bandY, C - 3, A + 1, bandY + 2, D_WALL + 3, bandCol, mat);
    g.box(B - 1, bandY, C - 3, B + 3, bandY + 2, D_WALL + 3, bandCol, mat);
  }

  // Directional stone piers grounded to gy = 0 on all 4 facades
  for (const px of [A + 20, A + 42, MID_X - 18, MID_X + 18, B - 42, B - 20]) {
    g.box(px - 2, 0, D_WALL - 1, px + 2, FLOOR_Y + 6, D_WALL + 5, PALETTE.obsidianSlate);
    g.box(px - 2, FLOOR_Y + 6, D_WALL - 1, px + 2, PLATE, D_WALL + 3, PALETTE.marbleIvory);
    g.box(px - 2, 0, C - 5, px + 2, FLOOR_Y + 6, C + 1, PALETTE.obsidianSlate);
    g.box(px - 2, FLOOR_Y + 6, C - 3, px + 2, PLATE, C + 1, PALETTE.marbleIvory);
  }
  for (const pz of [C + 20, C + 42, MID_Z - 18, MID_Z + 18, D_WALL - 42, D_WALL - 20]) {
    g.box(A - 5, 0, pz - 2, A + 1, FLOOR_Y + 6, pz + 2, PALETTE.obsidianSlate);
    g.box(A - 3, FLOOR_Y + 6, pz - 2, A + 1, PLATE, pz + 2, PALETTE.marbleIvory);
    g.box(B - 1, 0, pz - 2, B + 5, FLOOR_Y + 6, pz + 2, PALETTE.obsidianSlate);
    g.box(B - 1, FLOOR_Y + 6, pz - 2, B + 3, PLATE, pz + 2, PALETTE.marbleIvory);
  }
  // Heavy grounded corner astrolabe piers with bronze capitals
  for (const [cx, cz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    g.box(cx - 5, 0, cz - 5, cx + 5, FLOOR_Y + 8, cz + 5, PALETTE.obsidianSlate);
    g.box(cx - 4, FLOOR_Y + 8, cz - 4, cx + 4, PLATE + 2, cz + 4, PALETTE.marbleIvory);
    g.box(cx - 5, PLATE - 5, cz - 5, cx + 5, PLATE - 2, cz + 5, PALETTE.bronzeBright, 'metal');
  }

  // 4. Four-Way Cardinal Stone Arched Portals using wallFrame + steppedPier + archRing
  const DOOR_HW = 12;
  const DOOR_SPRING = FLOOR_Y + 28;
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
      stone: PALETTE.marbleLight,
      trim: PALETTE.marbleIvory,
    });
    steppedPier(stamp, {
      center: MID_X + DOOR_HW + 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.marbleLight,
      trim: PALETTE.marbleIvory,
    });
    archRing(stamp, {
      center: MID_X,
      spring: DOOR_SPRING,
      radius: DOOR_HW,
      thickness: 4,
      depth: 4,
      stone: PALETTE.marbleIvory,
      joint: PALETTE.astralBlue,
      key: PALETTE.bronzeBright,
    });
  }
  for (const [faceName, planeX] of [
    ['left', A],
    ['right', B],
  ]) {
    const stamp = wallFrame(g, faceName, planeX);
    g.clear(planeX - 5, FLOOR_Y + 1, MID_Z - DOOR_HW, planeX + 5, DOOR_TOP, MID_Z + DOOR_HW);
    steppedPier(stamp, {
      center: MID_Z - DOOR_HW - 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.marbleLight,
      trim: PALETTE.marbleIvory,
    });
    steppedPier(stamp, {
      center: MID_Z + DOOR_HW + 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.marbleLight,
      trim: PALETTE.marbleIvory,
    });
    archRing(stamp, {
      center: MID_Z,
      spring: DOOR_SPRING,
      radius: DOOR_HW,
      thickness: 4,
      depth: 4,
      stone: PALETTE.marbleIvory,
      joint: PALETTE.astralBlue,
      key: PALETTE.bronzeBright,
    });
  }

  // 5. Arched Bronze-Mullioned Pass-Through Real Glass Windows on All 4 Facades (20 wall panes)
  // Front facade (5 panes)
  carveAstralWindowZ(g, A + 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carveAstralWindowZ(g, B - 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carveAstralWindowZ(g, A + 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveAstralWindowZ(g, B - 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveAstralWindowZ(g, MID_X, PLATE - 12, D_WALL, 6, 5, 1, paneRecords);
  // Rear facade (5 panes)
  carveAstralWindowZ(g, A + 31, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carveAstralWindowZ(g, B - 31, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carveAstralWindowZ(g, A + 31, PLATE - 15, C, 5, 6, -1, paneRecords);
  carveAstralWindowZ(g, B - 31, PLATE - 15, C, 5, 6, -1, paneRecords);
  carveAstralWindowZ(g, MID_X, PLATE - 12, C, 6, 5, -1, paneRecords);
  // Left facade (5 panes)
  carveAstralWindowX(g, A, FLOOR_Y + 24, C + 31, 6, 9, -1, paneRecords);
  carveAstralWindowX(g, A, FLOOR_Y + 24, D_WALL - 31, 6, 9, -1, paneRecords);
  carveAstralWindowX(g, A, PLATE - 15, C + 31, 5, 6, -1, paneRecords);
  carveAstralWindowX(g, A, PLATE - 15, D_WALL - 31, 5, 6, -1, paneRecords);
  carveAstralWindowX(g, A, PLATE - 12, MID_Z, 6, 5, -1, paneRecords);
  // Right facade (5 panes)
  carveAstralWindowX(g, B, FLOOR_Y + 24, C + 31, 6, 9, 1, paneRecords);
  carveAstralWindowX(g, B, FLOOR_Y + 24, D_WALL - 31, 6, 9, 1, paneRecords);
  carveAstralWindowX(g, B, PLATE - 15, C + 31, 5, 6, 1, paneRecords);
  carveAstralWindowX(g, B, PLATE - 15, D_WALL - 31, 5, 6, 1, paneRecords);
  carveAstralWindowX(g, B, PLATE - 12, MID_Z, 6, 5, 1, paneRecords);

  // 6. Openwork Ribbed Celestial Dome (PLATE..152) with Bronze Latitude Rings & 4 Clerestory Panes
  // Lower stepped white-stone & indigo eave ring (PLATE..PLATE + 12)
  const EAVE_SPAN = Math.floor((B - A) * 0.5) + 10; // 78
  for (let step = 0; step <= 10; step += 2) {
    const ry = PLATE + step;
    const hw = EAVE_SPAN - step * 2;
    const col = step % 4 === 0 ? PALETTE.marbleIvory : PALETTE.astralIndigo;
    g.box(MID_X - hw, ry, MID_Z - hw, MID_X + hw, ry + 2, MID_Z + hw, col);
    g.clear(MID_X - hw + 5, ry, MID_Z - hw + 5, MID_X + hw - 5, ry + 2, MID_Z + hw - 5);
  }
  // 8 Openwork Arched Marble-and-Bronze Celestial Dome Ribs curving up to oculus crown (PLATE + 10..150)
  const DOME_Y0 = PLATE + 10; // 104
  const DOME_H = 44;
  const DOME_R0 = 64;
  const DOME_R1 = 22;
  for (let s = 0; s <= DOME_H; s += 2) {
    const t = s / DOME_H;
    const r = Math.round(DOME_R1 + (DOME_R0 - DOME_R1) * Math.sqrt(Math.max(0, 1 - t * t)));
    const ry = DOME_Y0 + s;
    // 8 radial ribs (4 cardinal + 4 diagonal)
    for (let k = 0; k < 8; k++) {
      const ang = (k * Math.PI) / 4;
      const rx = Math.round(MID_X + Math.cos(ang) * r);
      const rz = Math.round(MID_Z + Math.sin(ang) * r);
      const rCol = k % 2 === 0 ? PALETTE.marbleIvory : PALETTE.bronzeBright;
      const mat = k % 2 === 0 ? undefined : 'metal';
      g.box(rx - 2, ry, rz - 2, rx + 2, ry + 2, rz + 2, rCol, mat);
    }
    // Horizontal bronze latitude rings at 3 elevations + upper oculus crown ring
    if (s === 12 || s === 26 || s === DOME_H) {
      for (let deg = 0; deg < 360; deg += 6) {
        const rad = (deg * Math.PI) / 180;
        const rx = Math.round(MID_X + Math.cos(rad) * r);
        const rz = Math.round(MID_Z + Math.sin(rad) * r);
        g.box(rx - 1, ry, rz - 1, rx + 1, ry + 2, rz + 1, PALETTE.bronzeBright, 'metal');
      }
    }
  }
  // 4 Clerestory glass panes nestled outside cardinal dome ribs at DOME_Y0 + 18
  paneRecords.push({ x: MID_X, y: DOME_Y0 + 20, z: MID_Z + 64, w: +(18 * VS).toFixed(4), h: +(12 * VS).toFixed(4), rotY: 0, tint: 0xcceeff });
  paneRecords.push({ x: MID_X, y: DOME_Y0 + 20, z: MID_Z - 64, w: +(18 * VS).toFixed(4), h: +(12 * VS).toFixed(4), rotY: 0, tint: 0xcceeff });
  paneRecords.push({ x: MID_X - 64, y: DOME_Y0 + 20, z: MID_Z, w: +(18 * VS).toFixed(4), h: +(12 * VS).toFixed(4), rotY: Math.PI * 0.5, tint: 0xcceeff });
  paneRecords.push({ x: MID_X + 64, y: DOME_Y0 + 20, z: MID_Z, w: +(18 * VS).toFixed(4), h: +(12 * VS).toFixed(4), rotY: Math.PI * 0.5, tint: 0xcceeff });

  // 7. Interior Diagonal Astrolabe Lamp Stands & Exterior Portal Starburst Lamps (emissive_lamp)
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const px = MID_X + sx * 32;
    const pz = MID_Z + sz * 32;
    g.box(px - 3, FLOOR_Y + 1, pz - 3, px + 3, FLOOR_Y + 16, pz + 3, PALETTE.marbleIvory);
    g.box(px - 4, FLOOR_Y + 16, pz - 4, px + 4, FLOOR_Y + 18, pz + 4, PALETTE.bronzeBright, 'metal');
    buildStarLamp(g, px, FLOOR_Y + 20, pz, PALETTE.lampStarAzure);
  }
  for (const [lx, lz] of [
    [MID_X - 18, D_WALL + 4],
    [MID_X + 18, D_WALL + 4],
    [MID_X - 18, C - 4],
    [MID_X + 18, C - 4],
  ]) {
    buildStarLamp(g, lx, FLOOR_Y + 36, lz, PALETTE.lampStarWhite);
  }

  // 8. Deep-Indigo Star Banners & Ceremonial Curtains (16 clothParts, all pin: 'top')
  // 8 Cardinal portal flanking ceremonial curtains (2 per cardinal portal)
  for (const [bx, bz, col] of [
    [MID_X - 15, D_WALL + 4, PALETTE.clothIndigo],
    [MID_X + 15, D_WALL + 4, PALETTE.clothGold],
    [MID_X - 15, C - 4, PALETTE.clothGold],
    [MID_X + 15, C - 4, PALETTE.clothIndigo],
    [A - 4, MID_Z - 15, PALETTE.clothAzure],
    [A - 4, MID_Z + 15, PALETTE.clothIvory],
    [B + 4, MID_Z - 15, PALETTE.clothIvory],
    [B + 4, MID_Z + 15, PALETTE.clothAzure],
  ]) {
    const topY = Math.round(DOOR_SPRING + (1.85 * 0.5) / VS);
    g.box(bx - 6, topY - 2, bz - 2, bx + 6, topY + 2, bz + 2, PALETTE.marbleIvory);
    g.box(bx - 1, topY - 1, bz - 1, bx + 1, topY + 1, bz + 1, PALETTE.bronzeBright, 'metal');
    clothRecords.push({ x: bx, y: DOOR_SPRING, z: bz, w: 0.70, h: 1.85, tint: col });
  }
  // 4 Exterior corner deep-indigo star banners
  for (const [bx, bz, col] of [
    [A - 6, C + 14, PALETTE.clothIndigo],
    [B + 6, C + 14, PALETTE.clothGold],
    [A - 6, D_WALL - 14, PALETTE.clothGold],
    [B + 6, D_WALL - 14, PALETTE.clothIndigo],
  ]) {
    const topY = Math.round(PLATE - 19 + (1.85 * 0.5) / VS);
    g.box(bx - 6, topY - 2, bz - 2, bx + 6, topY + 2, bz + 2, PALETTE.marbleIvory);
    g.box(bx - 1, topY - 1, bz - 1, bx + 1, topY + 1, bz + 1, PALETTE.bronzeBright, 'metal');
    g.box(bx - 1, PLATE - 7, bz - 1, bx + 1, PLATE - 6, bz + 1, PALETTE.bronzeBright, 'metal');
    clothRecords.push({ x: bx, y: PLATE - 19, z: bz, w: 0.70, h: 1.85, tint: col });
  }
  // 4 Interior ceremonial star-veil banners surrounding the central stele
  for (const [sx, sz, col] of [
    [-1, -1, PALETTE.clothAzure],
    [1, -1, PALETTE.clothIvory],
    [-1, 1, PALETTE.clothIvory],
    [1, 1, PALETTE.clothAzure],
  ]) {
    const bx = MID_X + sx * 22;
    const bz = MID_Z + sz * 22;
    const topY = Math.round(PLATE - 14 + (2.05 * 0.5) / VS);
    g.box(bx - 7, topY - 2, bz - 2, bx + 7, topY + 2, bz + 2, PALETTE.marbleIvory);
    g.box(bx - 1, topY - 1, bz - 1, bx + 1, topY + 1, bz + 1, PALETTE.bronzeBright, 'metal');
    clothRecords.push({
      x: bx,
      y: PLATE - 14,
      z: bz,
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
        phase: idx * 0.47,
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
    skirtStyle: 'octagonal_stepped_precursor_astrolabe_dais',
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
  handle.kineticMetadata = KINETIC_METADATA;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;

  const shifted = shiftHandleY(handle, MIN_Y);
  if (Array.isArray(shifted.clothParts) && shifted.clothParts.length && Array.isArray(shifted.object3D?.buffers)) {
    const solidPts = [];
    for (const buf of shifted.object3D.buffers) {
      if (!buf || /(?:glass|water|cloth|banner|translucent)/i.test(String(buf.materialKey || ''))) continue;
      const p = buf.positions;
      if (!p) continue;
      for (let i = 0; i + 2 < p.length; i += 3) {
        solidPts.push([p[i], p[i + 1], p[i + 2]]);
      }
    }
    if (solidPts.length) {
      shifted.clothParts = shifted.clothParts.map((cp) => {
        const [px, py, pz] = cp.position;
        const [, ch] = cp.size;
        const qy = py + ch * 0.5;
        let bestD2 = Infinity;
        let bestPt = null;
        for (let i = 0; i < solidPts.length; i += 1) {
          const sp = solidPts[i];
          const dx = sp[0] - px;
          const dy = sp[1] - qy;
          const dz = sp[2] - pz;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < bestD2) {
            bestD2 = d2;
            bestPt = sp;
          }
        }
        if (bestPt) {
          return {
            ...cp,
            position: [
              +bestPt[0].toFixed(4),
              +(bestPt[1] - ch * 0.5).toFixed(4),
              +bestPt[2].toFixed(4),
            ],
          };
        }
        return cp;
      });
    }
  }
  return shifted;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_wayfinder_stele_front',
    role: 'inspect_wayfinder_stele',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.0 }) }),
  }),
  Object.freeze({
    id: 'sock_wayfinder_south_portal',
    role: 'enter_astrolabe_pavilion',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([8.5, 8.5]),
  heightM: 5.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'wayfinder_stele_clue',
      kind: 'clue',
      socket: 'sock_wayfinder_stele_front',
      at: Object.freeze([0, 1.25, 0.5]),
    }),
    Object.freeze({
      id: 'wayfinder_south_entry',
      kind: 'door',
      socket: 'sock_wayfinder_south_portal',
      at: Object.freeze([0, 0, 3.9375]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.5,5,8.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.9375],"yaw":0,"sizeM":[2,2.8,0.5],"options":["cardinal_arch"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"precursor_wayfinder_astrolabe_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.9375,"hz":3.9375,"floorY":0,"ceiling":4.3125}],"connectors":[],"targets":[{"id":"stele_hall_target","kind":"room","at":[0,0,0]}],"parts":[{"id":"entry_door","roomId":"precursor_wayfinder_astrolabe_hall"},{"id":"finish_trim","roomId":"precursor_wayfinder_astrolabe_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"precursor_wayfinder_astrolabe_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.8125,"hz":3.9375,"floorY":0,"ceiling":4.3125}],"connectors":[],"targets":[{"id":"stele_hall_target","kind":"room","at":[0.25,0,0]}],"parts":[{"id":"entry_door","roomId":"precursor_wayfinder_astrolabe_hall"},{"id":"finish_trim","roomId":"precursor_wayfinder_astrolabe_hall"}]},{"id":"cardinal_arch","kind":"door","frame":"stone_arch","sizeM":[2,2.8,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
  }
  return handle;
}
export const buildVisual = build;
