import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_dark_river_boatyard';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 200;
const H = 160;
const D = 188;

const A = 30;
const B = 170;
const C = 30;
const D_WALL = 148;
const MID_X = 100;
const MID_Z = 89;

const FLOOR_Y = 20;
const MID_Y = 54;
const PLATE = 88;

const SLIP_X0 = A + 10;
const SLIP_X1 = MID_X - 10;
const SLIP_CX = Math.floor((SLIP_X0 + SLIP_X1) * 0.5);

const PALETTE = Object.freeze({
  quayStoneDark: 0x353b42,
  quayStoneMid: 0x4f5861,
  quayStoneLight: 0x707b85,
  oakDark: 0x3d2a1d,
  oakMid: 0x5e422c,
  oakWarm: 0x825c3e,
  plankDeck: 0x6e4f35,
  keelWood: 0x9c744c,
  shingleDark: 0x332822,
  shingleMid: 0x4f3d33,
  ironDark: 0x24282e,
  brassTrim: 0xb58b45,
  tarBarrel: 0x292624,
  canvasCream: 0xaba18a,
  canvasSlate: 0x525d69,
  flagTeal: 0x2e6b73,
  flagAmber: 0xd49435,
  lampBrass: 0xffd170,
});

// Semantic surface material shaders (1-voxel paint):
// ashlar: stone quay/piers/wainscot | timber: oak frame/deck/skids/keel/benches
// tile: pitched wood-shingle roof/monitor | metal: iron straps/hoist/brass trim
const MAT = Object.freeze({
  quayStoneDark: paint('ashlar', PALETTE.quayStoneDark),
  quayStoneMid: paint('ashlar', PALETTE.quayStoneMid),
  quayStoneLight: paint('ashlar', PALETTE.quayStoneLight),
  oakDark: paint('timber', PALETTE.oakDark),
  oakMid: paint('timber', PALETTE.oakMid),
  oakWarm: paint('timber', PALETTE.oakWarm),
  plankDeck: paint('timber', PALETTE.plankDeck),
  keelWood: paint('timber', PALETTE.keelWood),
  shingleDark: paint('tile', PALETTE.shingleDark),
  shingleMid: paint('tile', PALETTE.shingleMid),
  ironDark: paint('metal', PALETTE.ironDark),
  brassTrim: paint('metal', PALETTE.brassTrim),
  tarBarrel: paint('timber', PALETTE.tarBarrel),
});

const MAT_KEY = new Map([
  [MAT.quayStoneDark, 'ashlar'],
  [MAT.quayStoneMid, 'ashlar'],
  [MAT.quayStoneLight, 'ashlar'],
  [MAT.oakDark, 'timber'],
  [MAT.oakMid, 'timber'],
  [MAT.oakWarm, 'timber'],
  [MAT.plankDeck, 'timber'],
  [MAT.keelWood, 'timber'],
  [MAT.shingleDark, 'tile'],
  [MAT.shingleMid, 'tile'],
  [MAT.ironDark, 'metal'],
  [MAT.brassTrim, 'metal'],
  [MAT.tarBarrel, 'timber'],
]);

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
  shortName: 'dark_river_boatyard',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin: Object.freeze({
    id: 'dark_river_launch_slipway_basin',
    shape: 'dry_masonry_slipway_trough',
    floorY: +((10 - GRADE) * VS).toFixed(4),
    rimY: +((FLOOR_Y - GRADE) * VS).toFixed(4),
    outlets: Object.freeze([
      Object.freeze({
        side: 'front',
        gridPos: Object.freeze([SLIP_CX, 12, D_WALL + 24]),
        widthMeters: +((SLIP_X1 - SLIP_X0 - 4) * VS).toFixed(4),
      }),
    ]),
    gridBounds: Object.freeze({
      minX: SLIP_X0 + 2,
      maxX: SLIP_X1 - 2,
      minY: 10,
      maxY: FLOOR_Y - 1,
      minZ: D_WALL - 14,
      maxZ: D_WALL + 24,
    }),
  }),
  style: 'deepwell_dark_river_timber_boatyard_workshop',
  features: Object.freeze([
    'dark_river_stone_quay_and_slipway_piers_grounded_to_gy0',
    'hollow_dry_masonry_boat_slipway_trough_with_timber_skids',
    'semi_open_timber_truss_boatyard_shed_with_hoist_beam',
    'exterior_oar_rack_and_tar_pitch_barrel_platform',
    'double_pitched_shingle_roof_with_moisture_venting_monitor',
    'damp_proof_canvas_boat_curtains_and_pier_signal_flags',
    'mullioned_pass_through_real_glass_windows',
    'brass_pier_lanterns_keel_cradle_planing_bench_and_lumber_rack',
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
      id: 'dark_river_boatyard_hall',
      name: 'Dark River Boatyard Hall',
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

function buildQuayPier(g, cx, cz, y0, y1, halfW) {
  g.box(cx - halfW - 1, y0, cz - halfW - 1, cx + halfW + 1, y0 + 5, cz + halfW + 1, MAT.quayStoneDark);
  g.box(cx - halfW, y0 + 5, cz - halfW, cx + halfW, y1 - 2, cz + halfW, MAT.quayStoneMid);
  g.box(cx - halfW - 1, y1 - 2, cz - halfW - 1, cx + halfW + 1, y1, cz + halfW + 1, MAT.quayStoneLight);
}

function buildBrassLantern(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, MAT.ironDark, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, MAT.brassTrim, 'metal');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, MAT.brassTrim, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 3, cz + dz, MAT.ironDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, PALETTE.lampBrass, 'emissive_lamp');
}

function carveMullionedWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 4, wx + halfW, wy + halfH, wz + 4);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, MAT.oakDark);
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, MAT.quayStoneLight);
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, MAT.oakDark);
  g.box(wx - halfW - 3, wy + halfH + 2, wz + outDir * 2, wx + halfW + 3, wy + halfH + 4, wz + outDir * 4, MAT.oakMid);
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, MAT.oakDark);
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, MAT.oakDark);
  g.box(wx - halfW - 2, wy + halfH + 1, wz + outDir * 3, wx - halfW, wy + halfH + 3, wz + outDir * 4, MAT.brassTrim, 'metal');
  g.box(wx + halfW, wy + halfH + 1, wz + outDir * 3, wx + halfW + 2, wy + halfH + 3, wz + outDir * 4, MAT.brassTrim, 'metal');
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, MAT.oakMid);
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, MAT.oakMid);

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xd0e0e6,
  });
}

function carveMullionedWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 4, wy - halfH, wz - halfW, wx + 4, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, MAT.oakDark);
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, MAT.quayStoneLight);
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, MAT.oakDark);
  g.box(wx + outDir * 2, wy + halfH + 2, wz - halfW - 3, wx + outDir * 4, wy + halfH + 4, wz + halfW + 3, MAT.oakMid);
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, MAT.oakDark);
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, MAT.oakDark);
  g.box(wx + outDir * 3, wy + halfH + 1, wz - halfW - 2, wx + outDir * 4, wy + halfH + 3, wz - halfW, MAT.brassTrim, 'metal');
  g.box(wx + outDir * 3, wy + halfH + 1, wz + halfW, wx + outDir * 4, wy + halfH + 3, wz + halfW + 2, MAT.brassTrim, 'metal');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, MAT.oakMid);
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, MAT.oakMid);

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xd0e0e6,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, key) => _origBox(x0, y0, z0, x1, y1, z1, col, key ?? MAT_KEY.get(col) ?? 'ashlar');
  const paneRecords = [];
  const clothRecords = [];

  // 1. Dark-River Stone Quay Revetment Foundation (100% solid down to gy = 0)
  const QUAY_Z1 = D_WALL + 24;
  g.box(A - 4, 0, C - 4, B + 4, GRADE, QUAY_Z1, MAT.quayStoneDark);
  g.box(A - 3, GRADE + 1, C - 3, B + 3, FLOOR_Y - 1, D_WALL + 3, MAT.quayStoneMid);
  g.box(A - 5, FLOOR_Y - 2, C - 5, B + 5, FLOOR_Y, D_WALL + 5, MAT.quayStoneLight);
  // Front right quay apron & stone dock piers grounded to gy = 0
  g.box(MID_X - 8, 0, D_WALL + 2, B + 2, FLOOR_Y, QUAY_Z1, MAT.quayStoneMid);
  g.box(MID_X - 9, FLOOR_Y - 1, D_WALL + 2, B + 3, FLOOR_Y, QUAY_Z1 + 1, MAT.quayStoneLight);
  // Front left quay flanking walls around the launch slipway basin
  g.box(A - 3, 0, D_WALL + 2, SLIP_X0 + 2, FLOOR_Y, QUAY_Z1, MAT.quayStoneMid);
  g.box(SLIP_X1 - 2, 0, D_WALL + 2, MID_X - 6, FLOOR_Y, QUAY_Z1, MAT.quayStoneMid);

  // Carve Hollow Dry-Masonry Launch Slipway Basin Cavity (ZERO static water voxels!)
  g.clear(SLIP_X0 + 2, 10, D_WALL - 14, SLIP_X1 - 2, FLOOR_Y + 2, QUAY_Z1 + 2);
  // Sloped timber launch skid rails descending along the dry stone slipway
  for (let i = 0; i < 36; i++) {
    const rz = D_WALL - 12 + i;
    const ry = Math.max(10, FLOOR_Y - 1 - Math.floor(i / 4));
    g.box(SLIP_X0 + 8, ry, rz, SLIP_X0 + 11, ry + 1, rz, MAT.oakDark);
    g.box(SLIP_X1 - 11, ry, rz, SLIP_X1 - 8, ry + 1, rz, MAT.oakDark);
    if (i % 5 === 0) {
      g.box(SLIP_X0 + 6, ry, rz, SLIP_X1 - 6, ry, rz + 1, MAT.oakMid);
    }
  }

  // Perimeter quay buttress ribs grounded to gy = 0
  for (let gx = A + 6; gx <= B - 6; gx += 14) {
    g.box(gx - 2, 0, C - 6, gx + 2, FLOOR_Y - 2, C - 4, MAT.quayStoneMid);
  }
  for (let gz = C + 6; gz <= D_WALL - 6; gz += 14) {
    g.box(A - 6, 0, gz - 2, A - 4, FLOOR_Y - 2, gz + 2, MAT.quayStoneMid);
    g.box(B + 4, 0, gz - 2, B + 6, FLOOR_Y - 2, gz + 2, MAT.quayStoneMid);
  }

  // Interior timber plank floor deck (avoiding the slipway basin cutout)
  g.box(A + 2, FLOOR_Y - 1, C + 2, B - 2, FLOOR_Y, D_WALL - 16, MAT.plankDeck);
  g.box(MID_X - 8, FLOOR_Y - 1, D_WALL - 16, B - 2, FLOOR_Y, D_WALL - 2, MAT.plankDeck);

  // 2. Front Quay Canopy Posts, Exterior Oar Rack & Tar/Pitch Barrel Platform
  for (const px of [A + 4, SLIP_X0 - 2, SLIP_X1 + 2, MID_X + 22, B - 4]) {
    buildQuayPier(g, px, QUAY_Z1 - 2, 0, FLOOR_Y, 3);
    g.box(px - 2, FLOOR_Y, QUAY_Z1 - 3, px + 2, PLATE - 4, QUAY_Z1, MAT.oakDark);
    for (let k = 0; k < 10; k++) {
      g.box(px - 1, PLATE - 16 + k, QUAY_Z1 - 3 - k, px + 1, PLATE - 14 + k, QUAY_Z1 - 1 - k, MAT.oakMid);
    }
  }
  g.box(A + 1, PLATE - 6, QUAY_Z1 - 4, B - 1, PLATE - 2, QUAY_Z1 + 1, MAT.oakDark);

  // Exterior Oar Rack on right front quay
  const ORX = MID_X + 8;
  const ORZ = D_WALL + 6;
  g.box(ORX, FLOOR_Y + 1, ORZ, ORX + 2, FLOOR_Y + 20, ORZ + 2, MAT.oakDark);
  g.box(ORX + 18, FLOOR_Y + 1, ORZ, ORX + 20, FLOOR_Y + 20, ORZ + 2, MAT.oakDark);
  g.box(ORX, FLOOR_Y + 14, ORZ, ORX + 20, FLOOR_Y + 16, ORZ + 2, MAT.oakMid);
  for (let ox = ORX + 4; ox <= ORX + 16; ox += 4) {
    g.box(ox, FLOOR_Y + 1, ORZ + 2, ox, FLOOR_Y + 22, ORZ + 3, MAT.keelWood);
    g.box(ox - 1, FLOOR_Y + 18, ORZ + 2, ox + 1, FLOOR_Y + 23, ORZ + 3, MAT.oakWarm);
  }
  // Tar/Pitch Barrel Platform on far right quay
  const BPX = B - 28;
  const BPZ = D_WALL + 6;
  g.box(BPX, FLOOR_Y + 1, BPZ, BPX + 20, FLOOR_Y + 3, BPZ + 14, MAT.oakDark);
  for (const [dx, dz] of [
    [3, 3],
    [12, 3],
    [7, 8],
  ]) {
    g.box(BPX + dx, FLOOR_Y + 4, BPZ + dz, BPX + dx + 5, FLOOR_Y + 13, BPZ + dz + 5, MAT.tarBarrel);
    g.box(BPX + dx, FLOOR_Y + 6, BPZ + dz, BPX + dx + 5, FLOOR_Y + 6, BPZ + dz + 5, MAT.ironDark, 'metal');
    g.box(BPX + dx, FLOOR_Y + 11, BPZ + dz, BPX + dx + 5, FLOOR_Y + 11, BPZ + dz + 5, MAT.ironDark, 'metal');
  }

  // 3. Semi-Open Stone-Wainscot & Timber-Frame Boatyard Walls (FLOOR_Y..PLATE)
  const WAINSCOT_TOP = FLOOR_Y + 16;
  g.box(A, FLOOR_Y, C, B, WAINSCOT_TOP, C + 3, MAT.quayStoneMid);
  g.box(A, FLOOR_Y, D_WALL - 3, B, WAINSCOT_TOP, D_WALL, MAT.quayStoneMid);
  g.box(A, FLOOR_Y, C, A + 3, WAINSCOT_TOP, D_WALL, MAT.quayStoneMid);
  g.box(B - 3, FLOOR_Y, C, B, WAINSCOT_TOP, D_WALL, MAT.quayStoneMid);

  g.box(A, WAINSCOT_TOP + 1, C, B, PLATE, C + 3, MAT.oakMid);
  g.box(A, WAINSCOT_TOP + 1, D_WALL - 3, B, PLATE, D_WALL, MAT.oakMid);
  g.box(A, WAINSCOT_TOP + 1, C, A + 3, PLATE, D_WALL, MAT.oakMid);
  g.box(B - 3, WAINSCOT_TOP + 1, C, B, PLATE, D_WALL, MAT.oakMid);

  for (const [bandY, bandCol] of [
    [WAINSCOT_TOP - 1, MAT.quayStoneLight],
    [MID_Y - 1, MAT.oakDark],
    [PLATE - 2, MAT.oakDark],
  ]) {
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 2, C + 2, bandCol);
    g.box(A - 2, bandY, D_WALL - 2, B + 2, bandY + 2, D_WALL + 2, bandCol);
    g.box(A - 2, bandY, C - 2, A + 2, bandY + 2, D_WALL + 2, bandCol);
    g.box(B - 2, bandY, C - 2, B + 2, bandY + 2, D_WALL + 2, bandCol);
  }

  // Heavy oak pilasters & diagonal braces on all 4 facades
  for (const px of [A + 20, SLIP_X0 - 4, SLIP_X1 + 4, MID_X + 12, B - 38, B - 18]) {
    g.box(px - 2, FLOOR_Y, C - 3, px + 2, PLATE, C + 1, MAT.oakDark);
    g.box(px - 2, FLOOR_Y, D_WALL - 1, px + 2, PLATE, D_WALL + 3, MAT.oakDark);
  }
  for (const pz of [C + 20, C + 44, MID_Z, D_WALL - 44, D_WALL - 20]) {
    g.box(A - 3, FLOOR_Y, pz - 2, A + 1, PLATE, pz + 2, MAT.oakDark);
    g.box(B - 1, FLOOR_Y, pz - 2, B + 3, PLATE, pz + 2, MAT.oakDark);
  }
  for (const [cx, cz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    buildQuayPier(g, cx, cz, 0, FLOOR_Y + 4, 6);
    g.box(cx - 4, FLOOR_Y + 4, cz - 4, cx + 4, PLATE + 2, cz + 4, MAT.oakDark);
    for (const ry of [WAINSCOT_TOP, MID_Y, PLATE - 8]) {
      g.box(cx - 5, ry, cz - 5, cx + 5, ry + 2, cz + 5, MAT.ironDark, 'metal');
    }
  }
  for (let d = 0; d < 10; d++) {
    g.box(A + 6 + d, WAINSCOT_TOP + 2 + d * 2, C - 2, A + 8 + d, WAINSCOT_TOP + 4 + d * 2, C - 1, MAT.oakWarm);
    g.box(B - 8 - d, WAINSCOT_TOP + 2 + d * 2, C - 2, B - 6 - d, WAINSCOT_TOP + 4 + d * 2, C - 1, MAT.oakWarm);
    g.box(B - 8 - d, WAINSCOT_TOP + 2 + d * 2, D_WALL + 1, B - 6 - d, WAINSCOT_TOP + 4 + d * 2, D_WALL + 2, MAT.oakWarm);
    g.box(A - 2, WAINSCOT_TOP + 2 + d * 2, C + 6 + d, A - 1, WAINSCOT_TOP + 4 + d * 2, C + 8 + d, MAT.oakWarm);
    g.box(A - 2, WAINSCOT_TOP + 2 + d * 2, D_WALL - 8 - d, A - 1, WAINSCOT_TOP + 4 + d * 2, D_WALL - 6 - d, MAT.oakWarm);
    g.box(B + 1, WAINSCOT_TOP + 2 + d * 2, C + 6 + d, B + 2, WAINSCOT_TOP + 4 + d * 2, C + 8 + d, MAT.oakWarm);
    g.box(B + 1, WAINSCOT_TOP + 2 + d * 2, D_WALL - 8 - d, B + 2, WAINSCOT_TOP + 4 + d * 2, D_WALL - 6 - d, MAT.oakWarm);
  }

  // 4. Front Wide Arched Boat-Launch Portal using wallFrame + steppedPier + archRing
  const _rawFrontStamp = wallFrame(g, 'front', D_WALL);
  const frontStamp = (u0, v0, d0, u1, v1, d1, col, key) => _rawFrontStamp(u0, v0, d0, u1, v1, d1, col, key ?? 'ashlar');
  const PORTAL_HW = 16;
  const PORTAL_SPRING = FLOOR_Y + 26;
  const PORTAL_TOP = PORTAL_SPRING + PORTAL_HW;
  g.clear(SLIP_CX - PORTAL_HW, FLOOR_Y + 1, D_WALL - 5, SLIP_CX + PORTAL_HW, PORTAL_TOP, D_WALL + 5);
  steppedPier(frontStamp, {
    center: SLIP_CX - PORTAL_HW - 2,
    base: FLOOR_Y,
    spring: PORTAL_SPRING,
    half: 2,
    stone: PALETTE.quayStoneMid,
    trim: PALETTE.quayStoneLight,
  });
  steppedPier(frontStamp, {
    center: SLIP_CX + PORTAL_HW + 2,
    base: FLOOR_Y,
    spring: PORTAL_SPRING,
    half: 2,
    stone: PALETTE.quayStoneMid,
    trim: PALETTE.quayStoneLight,
  });
  archRing(frontStamp, {
    center: SLIP_CX,
    spring: PORTAL_SPRING,
    radius: PORTAL_HW,
    thickness: 4,
    depth: 4,
    stone: PALETTE.quayStoneLight,
    joint: PALETTE.quayStoneDark,
    key: PALETTE.brassTrim,
  });
  // Secondary workshop personnel doorway on front right
  g.clear(MID_X + 18, FLOOR_Y + 1, D_WALL - 5, MID_X + 32, FLOOR_Y + 30, D_WALL + 5);
  g.box(MID_X + 16, FLOOR_Y, D_WALL - 2, MID_X + 18, FLOOR_Y + 32, D_WALL + 4, MAT.oakDark);
  g.box(MID_X + 32, FLOOR_Y, D_WALL - 2, MID_X + 34, FLOOR_Y + 32, D_WALL + 4, MAT.oakDark);
  g.box(MID_X + 15, FLOOR_Y + 30, D_WALL - 2, MID_X + 35, FLOOR_Y + 33, D_WALL + 4, MAT.oakDark);

  // 5. Pass-Through Mullioned Real Glass Windows on All 4 Facades (18 glassPanes)
  // Front facade (4 windows: 2 upper above launch bay + 2 on right workshop wall)
  carveMullionedWindowZ(g, SLIP_CX - 10, PLATE - 14, D_WALL, 5, 6, 1, paneRecords);
  carveMullionedWindowZ(g, SLIP_CX + 10, PLATE - 14, D_WALL, 5, 6, 1, paneRecords);
  carveMullionedWindowZ(g, B - 28, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carveMullionedWindowZ(g, B - 28, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  // Rear facade (4 windows)
  carveMullionedWindowZ(g, A + 32, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carveMullionedWindowZ(g, MID_X, FLOOR_Y + 24, C, 7, 9, -1, paneRecords);
  carveMullionedWindowZ(g, B - 32, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carveMullionedWindowZ(g, MID_X, PLATE - 15, C, 6, 6, -1, paneRecords);
  // Left facade (5 windows)
  carveMullionedWindowX(g, A, FLOOR_Y + 24, C + 32, 6, 9, -1, paneRecords);
  carveMullionedWindowX(g, A, FLOOR_Y + 24, MID_Z + 12, 6, 9, -1, paneRecords);
  carveMullionedWindowX(g, A, FLOOR_Y + 24, D_WALL - 32, 5, 8, -1, paneRecords);
  carveMullionedWindowX(g, A, PLATE - 15, C + 32, 5, 6, -1, paneRecords);
  carveMullionedWindowX(g, A, PLATE - 15, D_WALL - 32, 5, 6, -1, paneRecords);
  // Right facade (5 windows)
  carveMullionedWindowX(g, B, FLOOR_Y + 24, C + 32, 6, 9, 1, paneRecords);
  carveMullionedWindowX(g, B, FLOOR_Y + 24, MID_Z + 12, 6, 9, 1, paneRecords);
  carveMullionedWindowX(g, B, FLOOR_Y + 24, D_WALL - 32, 5, 8, 1, paneRecords);
  carveMullionedWindowX(g, B, PLATE - 15, C + 32, 5, 6, 1, paneRecords);
  carveMullionedWindowX(g, B, PLATE - 15, D_WALL - 32, 5, 6, 1, paneRecords);

  // 6. Double-Pitched Wood-Shingle Roof with Moisture-Venting Clerestory Monitor
  const ROOF_Z0 = C - 10;
  const ROOF_Z1 = QUAY_Z1 + 6;
  const HALF_SPAN = Math.floor((B - A) * 0.5) + 12;
  const ROOF_STEPS = 40;

  for (let rz = ROOF_Z0 + 2; rz <= ROOF_Z1 - 2; rz += 8) {
    g.box(A - 12, PLATE - 3, rz - 1, A + 2, PLATE, rz + 1, MAT.oakDark);
    g.box(B - 2, PLATE - 3, rz - 1, B + 12, PLATE, rz + 1, MAT.oakDark);
    if (rz >= C && rz <= D_WALL) {
      for (let k = 0; k < 6; k++) {
        g.box(A - 8 + k, PLATE - 9 + k, rz, A - 6 + k, PLATE - 8 + k, rz, MAT.oakMid);
        g.box(B + 6 - k, PLATE - 9 + k, rz, B + 8 - k, PLATE - 8 + k, rz, MAT.oakMid);
      }
    }
  }

  for (let step = 0; step <= ROOF_STEPS; step++) {
    const ry = PLATE + step;
    const inset = Math.round((step / ROOF_STEPS) * HALF_SPAN);
    const xL = MID_X - HALF_SPAN + inset;
    const xR = MID_X + HALF_SPAN - inset;
    const roofCol = step % 3 === 0 ? MAT.shingleDark : MAT.shingleMid;
    g.box(xL, ry, ROOF_Z0, Math.min(xL + 4, MID_X), ry + 1, ROOF_Z1, roofCol);
    g.box(Math.max(xR - 4, MID_X), ry, ROOF_Z0, xR, ry + 1, ROOF_Z1, roofCol);
    g.box(xL - 1, ry, ROOF_Z0, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z0 + 2, MAT.oakDark);
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z0, xR + 1, ry + 2, ROOF_Z0 + 2, MAT.oakDark);
    g.box(xL - 1, ry, ROOF_Z1 - 2, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z1, MAT.oakDark);
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z1 - 2, xR + 1, ry + 2, ROOF_Z1, MAT.oakDark);
    if (xL + 4 < xR - 4) {
      const gxL = Math.max(A + 1, xL + 3);
      const gxR = Math.min(B - 1, xR - 3);
      if (gxL <= gxR) {
        const gCol = step % 4 === 0 ? MAT.oakDark : MAT.oakWarm;
        g.box(gxL, ry, C, gxR, ry, C + 3, gCol);
        g.box(gxL, ry, D_WALL - 3, gxR, ry, D_WALL, gCol);
      }
    }
  }

  // Raised Moisture-Venting Clerestory Monitor Cupola straddling central ridge
  const MON_Y0 = PLATE + 30;
  const MON_Y1 = PLATE + 44;
  const MON_Z0 = C + 20;
  const MON_Z1 = D_WALL - 14;
  g.box(MID_X - 18, MON_Y0, MON_Z0, MID_X + 18, MON_Y1, MON_Z1, MAT.oakDark);
  g.clear(MID_X - 15, MON_Y0 + 1, MON_Z0 + 2, MID_X + 15, MON_Y1 - 1, MON_Z1 - 2);
  // Clerestory vent louver slats on left & right monitor walls
  for (let mz = MON_Z0 + 4; mz <= MON_Z1 - 4; mz += 6) {
    g.box(MID_X - 18, MON_Y0 + 3, mz, MID_X - 17, MON_Y1 - 3, mz + 2, MAT.oakWarm);
    g.box(MID_X + 17, MON_Y0 + 3, mz, MID_X + 18, MON_Y1 - 3, mz + 2, MAT.oakWarm);
  }
  // Pitched shingle monitor roof cap
  for (let ms = 0; ms <= 12; ms++) {
    const my = MON_Y1 + ms;
    const mw = 21 - Math.round((ms / 12) * 20);
    g.box(MID_X - mw, my, MON_Z0 - 3, MID_X + mw, my + 1, MON_Z1 + 3, ms % 2 === 0 ? MAT.shingleDark : MAT.shingleMid);
  }

  // 7. Interior Boatyard Furnishings: Timber Truss Hoist Beam, Boat Keel Cradle, Planing Bench & Lumber Rack
  for (const bz of [C + 28, MID_Z, D_WALL - 28]) {
    g.box(A + 4, PLATE - 5, bz - 2, B - 4, PLATE - 1, bz + 2, MAT.oakDark);
  }
  // Overhead timber hoist beam & static pulley winch above slipway cradle
  g.box(SLIP_CX - 2, PLATE - 10, C + 12, SLIP_CX + 2, PLATE - 4, D_WALL + 10, MAT.oakDark);
  g.box(SLIP_CX - 3, PLATE - 15, MID_Z - 3, SLIP_CX + 3, PLATE - 10, MID_Z + 3, MAT.ironDark, 'metal');
  g.box(SLIP_CX, PLATE - 32, MID_Z, SLIP_CX, PLATE - 15, MID_Z, MAT.ironDark, 'metal');

  // Boat-Repair Timber Keel & Rib Cradle in left workshop bay
  const KX = SLIP_CX;
  const KZ0 = C + 26;
  const KZ1 = D_WALL - 24;
  // Keel timber blocks & main keel beam
  for (let kz = KZ0; kz <= KZ1; kz += 14) {
    g.box(KX - 6, FLOOR_Y + 1, kz - 2, KX + 6, FLOOR_Y + 5, kz + 2, MAT.oakDark);
  }
  g.box(KX - 2, FLOOR_Y + 5, KZ0 - 4, KX + 2, FLOOR_Y + 8, KZ1 + 4, MAT.keelWood);
  // Curved wooden hull ribs rising from the keel
  for (let kz = KZ0 + 4; kz <= KZ1 - 4; kz += 8) {
    const dist = Math.abs(kz - Math.floor((KZ0 + KZ1) * 0.5));
    const halfSpan = Math.max(5, 14 - Math.floor(dist / 3));
    g.box(KX - halfSpan, FLOOR_Y + 7, kz, KX + halfSpan, FLOOR_Y + 9, kz + 1, MAT.keelWood);
    g.box(KX - halfSpan - 1, FLOOR_Y + 9, kz, KX - halfSpan + 1, FLOOR_Y + 18, kz + 1, MAT.oakWarm);
    g.box(KX + halfSpan - 1, FLOOR_Y + 9, kz, KX + halfSpan + 1, FLOOR_Y + 18, kz + 1, MAT.oakWarm);
  }

  // Joiner's Planing Workbench along right interior wall
  const WX0 = B - 26;
  const WX1 = B - 8;
  const WZ0 = MID_Z - 20;
  const WZ1 = MID_Z + 18;
  for (const dx of [0, WX1 - WX0 - 2]) {
    for (const dz of [0, WZ1 - WZ0 - 2]) {
      g.box(WX0 + dx, FLOOR_Y + 1, WZ0 + dz, WX0 + dx + 2, FLOOR_Y + 12, WZ0 + dz + 2, MAT.oakDark);
    }
  }
  g.box(WX0 - 1, FLOOR_Y + 12, WZ0 - 1, WX1 + 1, FLOOR_Y + 14, WZ1 + 1, MAT.oakWarm);
  g.box(WX0 + 3, FLOOR_Y + 15, WZ0 + 4, WX0 + 9, FLOOR_Y + 16, WZ1 - 6, MAT.keelWood);

  // Seasoned Boat-Lumber Rack along rear interior wall
  const LX0 = MID_X + 6;
  const LX1 = B - 12;
  const LZ0 = C + 7;
  const LZ1 = C + 19;
  for (const lx of [LX0, Math.floor((LX0 + LX1) * 0.5), LX1]) {
    g.box(lx - 1, FLOOR_Y + 1, LZ0, lx + 1, FLOOR_Y + 32, LZ0 + 2, MAT.oakDark);
    g.box(lx - 1, FLOOR_Y + 1, LZ1 - 2, lx + 1, FLOOR_Y + 32, LZ1, MAT.oakDark);
  }
  for (const sy of [FLOOR_Y + 10, FLOOR_Y + 20, FLOOR_Y + 30]) {
    g.box(LX0 - 2, sy, LZ0, LX1 + 2, sy + 2, LZ1, MAT.keelWood);
  }

  // 8. Brass Dark-River Pier Lanterns (emissive_lamp)
  for (const [lx, lz] of [
    [SLIP_CX, C + 36],
    [MID_X + 26, C + 36],
    [SLIP_CX, D_WALL - 32],
    [MID_X + 26, D_WALL - 32],
  ]) {
    buildBrassLantern(g, lx, PLATE - 14, lz);
  }
  buildBrassLantern(g, SLIP_X0 - 4, PLATE - 15, QUAY_Z1 + 1);
  buildBrassLantern(g, SLIP_X1 + 4, PLATE - 15, QUAY_Z1 + 1);

  // 9. Damp-Proof Canvas Boatyard Curtains & Pier Signal Flags (14 clothParts, all pin: 'top')
  for (const cx of [SLIP_X0 + 8, SLIP_X1 - 8, MID_X + 12, B - 20]) {
    clothRecords.push({
      x: cx,
      y: PLATE - 16,
      z: QUAY_Z1 + 2,
      w: 1.05,
      h: 1.55,
      tint: PALETTE.canvasCream,
    });
  }
  clothRecords.push({ x: SLIP_CX - 18, y: PORTAL_SPRING - 6, z: D_WALL + 4, w: 0.70, h: 1.85, tint: PALETTE.canvasSlate });
  clothRecords.push({ x: SLIP_CX + 18, y: PORTAL_SPRING - 6, z: D_WALL + 4, w: 0.70, h: 1.85, tint: PALETTE.canvasSlate });
  for (const [bx, bz, col] of [
    [A - 6, C + 12, PALETTE.flagTeal],
    [B + 6, C + 12, PALETTE.flagAmber],
    [A - 6, D_WALL - 12, PALETTE.flagAmber],
    [B + 6, D_WALL - 12, PALETTE.flagTeal],
  ]) {
    g.box(bx - 1, PLATE - 8, bz - 1, bx + 1, PLATE - 7, bz + 1, MAT.ironDark, 'metal');
    clothRecords.push({
      x: bx,
      y: PLATE - 20,
      z: bz,
      w: 0.75,
      h: 1.85,
      tint: col,
    });
  }
  clothRecords.push({ x: A - 6, y: PLATE - 18, z: MID_Z, w: 0.70, h: 1.60, tint: PALETTE.canvasCream });
  clothRecords.push({ x: B + 6, y: PLATE - 18, z: MID_Z, w: 0.70, h: 1.60, tint: PALETTE.canvasCream });
  clothRecords.push({ x: MID_X - 24, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.60, tint: PALETTE.flagTeal });
  clothRecords.push({ x: MID_X + 24, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.60, tint: PALETTE.flagAmber });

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
    skirtStyle: 'dark_river_stone_quay_and_slipway_piers',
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
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  handle.kineticMetadata = Object.freeze({
    hoistBeam: 'overhead_static_pulley_winch',
    slipwayAxis: '+Z',
  });

  return shiftHandleY(handle, MIN_Y);
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_boatyard_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_boatyard_station',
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
      id: 'dark_river_boatyard_station',
      kind: 'station',
      domain: 'boat_building',
      socket: 'sock_boatyard_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: spec.waterBasin.id,
    closedShell: true,
    initialMass: 0,
    capacityL: 240,
    spillRimY: spec.waterBasin.rimY,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: spec.waterBasin.id + '_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: spec.waterBasin.rimY, z: 2.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.65,
      }),
    ]),
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9,10.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"dark_river_boatyard_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3,"floorY":0,"ceiling":4.25}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"dark_river_boatyard_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"dark_river_boatyard_hall","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":3,"floorY":0,"ceiling":4.25},{"roomId":"dark_river_boatyard_hall_alcove","floorId":0,"floorY":0,"ceiling":4.25,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3}],"connectors":[{"id":"door_alt_dark_river_boatyard_hall_alcove","kind":"doorway","from":"dark_river_boatyard_hall","to":"dark_river_boatyard_hall_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"dark_river_boatyard_hall_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"dark_river_boatyard_hall"}]},{"id":"trim_standard","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
