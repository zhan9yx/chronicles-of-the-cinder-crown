import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_mch_treadle_shuttle_loom';

const VS = 0.02; // 0.02 m
const W = 116;
const H = 98;
const D = 88;
const CZ = 44;

const PALETTE = Object.freeze({
  walnutDark: 0x3f2a1a,
  walnutMid: 0x5e4028,
  walnutWarm: 0x7d5838,
  mapleLight: 0xb0895d,
  ironDark: 0x24282e,
  ironMid: 0x424a54,
  brassPin: 0xc99f44,
  yarnCream: 0xe3dac5,
  yarnIndigo: 0x2a4a82,
  yarnCrimson: 0xa3333b,
  yarnGold: 0xd19f36,
  yarnSage: 0x3b7352,
});

export const spec = Object.freeze({
  id: entryId,
  name: '脚踏飞梭织机',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c11_mch_treadle_shuttle_loom_operator',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 0.4 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.06 }) }),
    }),
    Object.freeze({
      id: 'sock_c11_mch_treadle_shuttle_loom_assistant',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.98 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: -0.4 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.06 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'shuttle_loom_station',
    kind: 'station',
    domain: 'weaving',
    socket: 'sock_c11_mch_treadle_shuttle_loom_operator',
    at: [0, 0.88, 0],
  },
  {
    id: 'bobbin_tray_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_treadle_shuttle_loom_assistant',
    at: [0.62, 0.78, 0],
    clearanceM: [0.38, 0.24, 0.42],
    accepts: ['yarn_spool', 'wooden_shuttle', 'linen_bolt', 'tailor_shears', 'tool'],
  },
);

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

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const clothRecords = [];

  // 1. Heavy Walnut Four-Post Gantry Loom Frame (x = 14..66, z = 14..64, grounded at gy = 0)
  const LX0 = 14;
  const LX1 = 66;
  const LZ0 = 14;
  const LZ1 = 62;
  const TOP_Y = 88;

  // Four sturdy walnut corner posts grounded at gy = 0 with iron floor shoes
  for (const px of [LX0, LX1 - 4]) {
    for (const pz of [LZ0, LZ1 - 4]) {
      g.box(px, 0, pz, px + 4, TOP_Y, pz + 4, PALETTE.walnutDark, 'timber');
      g.box(px - 1, 0, pz - 1, px + 5, 2, pz + 5, PALETTE.ironDark, 'forged_metal');
    }
  }
  // Lower floor stretchers & side tie rails
  g.box(LX0, 5, LZ0 + 1, LX1, 8, LZ0 + 3, PALETTE.walnutMid, 'timber');
  g.box(LX0, 5, LZ1 - 3, LX1, 8, LZ1 - 1, PALETTE.walnutMid, 'timber');
  g.box(LX0 + 1, 5, LZ0, LX0 + 3, 8, LZ1, PALETTE.walnutMid, 'timber');
  g.box(LX1 - 3, 5, LZ0, LX1 - 1, 8, LZ1, PALETTE.walnutMid, 'timber');
  // Mid horizontal side loom beams supporting warp & breast beams (gy = 41..44)
  g.box(LX0 + 1, 41, LZ0, LX0 + 3, 44, LZ1, PALETTE.walnutWarm, 'timber');
  g.box(LX1 - 3, 41, LZ0, LX1 - 1, 44, LZ1, PALETTE.walnutWarm, 'timber');
  // Upper gantry castle beams & crossbars (gy = 84..88)
  g.box(LX0 - 2, 84, LZ0 + 1, LX1 + 2, 88, LZ0 + 4, PALETTE.walnutDark, 'timber');
  g.box(LX0 - 2, 84, LZ1 - 4, LX1 + 2, 88, LZ1 - 1, PALETTE.walnutDark, 'timber');
  g.box(LX0, 84, LZ0, LX0 + 4, 88, LZ1, PALETTE.walnutMid, 'timber');
  g.box(LX1 - 4, 84, LZ0, LX1, 88, LZ1, PALETTE.walnutMid, 'timber');
  // Central overhead castle crossbeam for heddle pulleys (z = 36..40)
  g.box(LX0 - 1, 84, 36, LX1 + 1, 88, 40, PALETTE.walnutDark, 'timber');

  // 2. Rear Warp Beam, Front Breast Beam, Cloth Take-Up Roller & Taut Warp Threads
  // Rear warp beam wound with cream linen yarn (z = 17..23, y = 34..40)
  g.box(LX0 + 4, 34, 17, LX1 - 4, 40, 23, PALETTE.yarnCream, 'fabric');
  g.box(LX0 - 2, 36, 19, LX1 + 2, 38, 21, PALETTE.ironMid, 'forged_metal');
  // Front smooth maple breast beam (z = 59..62, y = 43..45)
  g.box(LX0 + 3, 43, 59, LX1 - 3, 45, 62, PALETTE.mapleLight, 'endgrain');
  // Lower cloth take-up roller wound with woven indigo & gold fabric (z = 53..59, y = 26..32)
  g.box(LX0 + 4, 26, 53, LX1 - 4, 32, 59, PALETTE.yarnIndigo, 'fabric');
  g.box(LX0 + 10, 26, 53, LX0 + 14, 32, 59, PALETTE.yarnGold, 'fabric');
  g.box(LX1 - 14, 26, 53, LX1 - 10, 32, 59, PALETTE.yarnGold, 'fabric');
  // Iron ratchet wheel on left cloth-roller axle
  g.box(LX0 - 3, 25, 53, LX0 - 1, 33, 59, PALETTE.ironDark, 'forged_metal');

  // Taut horizontal warp threads running rear beam -> heddles -> breast beam (y = 43)
  for (let wx = LX0 + 8; wx <= LX1 - 8; wx += 3) {
    g.box(wx, 43, 22, wx, 43, 59, PALETTE.yarnCream, 'fabric');
  }

  // 3. Suspended Heddle Harnesses & Overhead Swinging Beater/Reed with Flying Shuttle
  // Two suspended heddle frames (z = 35 and z = 41, y = 33..58)
  for (const [hz, yOff] of [
    [35, 0],
    [41, 4],
  ]) {
    g.box(LX0 + 6, 33 + yOff, hz, LX1 - 6, 35 + yOff, hz + 1, PALETTE.mapleLight, 'timber');
    g.box(LX0 + 6, 54 + yOff, hz, LX1 - 6, 56 + yOff, hz + 1, PALETTE.mapleLight, 'timber');
    for (let hx = LX0 + 8; hx <= LX1 - 8; hx += 4) {
      g.box(hx, 35 + yOff, hz, hx, 54 + yOff, hz, PALETTE.ironMid, 'iron');
    }
    // Suspension cords up to castle pulley beam
    g.box(LX0 + 12, 56 + yOff, hz, LX0 + 12, 84, hz, PALETTE.yarnCream, 'fabric');
    g.box(LX1 - 12, 56 + yOff, hz, LX1 - 12, 84, hz, PALETTE.yarnCream, 'fabric');
  }

  // Overhead swinging beater frame, reed comb, flying-shuttle raceway & wooden shuttle (z = 48..51)
  const BZ = 49;
  g.box(LX0 + 5, 40, BZ, LX0 + 7, 84, BZ + 2, PALETTE.walnutWarm, 'timber');
  g.box(LX1 - 7, 40, BZ, LX1 - 5, 84, BZ + 2, PALETTE.walnutWarm, 'timber');
  // Beater shuttle raceway & reed top cap
  g.box(LX0 + 4, 40, BZ - 1, LX1 - 4, 42, BZ + 3, PALETTE.walnutDark, 'timber');
  g.box(LX0 + 5, 52, BZ, LX1 - 5, 54, BZ + 2, PALETTE.walnutWarm, 'timber');
  for (let rx = LX0 + 8; rx <= LX1 - 8; rx += 2) {
    g.box(rx, 42, BZ + 1, rx, 52, BZ + 1, PALETTE.ironMid, 'iron');
  }
  // Tapered hardwood flying shuttle with crimson bobbin resting on raceway
  g.box(34, 43, BZ + 1, 46, 44, BZ + 3, PALETTE.mapleLight, 'timber');
  g.box(38, 44, BZ + 2, 42, 44, BZ + 2, PALETTE.yarnCrimson, 'silk');

  // 4. Four Parallel Timber Foot Treadles & Vertical Linkage Rods (gy = 4..10)
  for (let t = 0; t < 4; t++) {
    const tx = 25 + t * 9;
    const tipY = t % 2 === 0 ? 7 : 10;
    for (let s = 0; s <= 32; s++) {
      const py = 4 + Math.round((s / 32) * (tipY - 4));
      g.box(tx, py, 20 + s, tx + 3, py + 1, 20 + s, PALETTE.walnutWarm, 'timber');
    }
    // Linkage cord from treadle up to heddle lower shaft
    g.box(tx + 1, 8, 36 + (t % 2) * 5, tx + 1, 33, 36 + (t % 2) * 5, PALETTE.yarnCream, 'fabric');
  }

  // 5. Integrated Weaver's Timber Bench at Front (+Z, z = 68..80, grounded at gy = 0)
  for (const bx of [LX0 + 4, LX1 - 8]) {
    g.box(bx, 0, 68, bx + 4, 22, 80, PALETTE.walnutDark, 'timber');
    g.box(bx - 1, 0, 68, bx + 5, 2, 80, PALETTE.ironDark, 'forged_metal');
  }
  // Bench tie rails to loom front posts & contoured walnut seat plank
  g.box(LX0 + 5, 6, 60, LX0 + 7, 9, 70, PALETTE.walnutMid, 'timber');
  g.box(LX1 - 7, 6, 60, LX1 - 5, 9, 70, PALETTE.walnutMid, 'timber');
  g.box(LX0 + 2, 22, 67, LX1 - 2, 24, 81, PALETTE.walnutWarm, 'endgrain');

  // 6. Right-Side Colorful Yarn-Spool Creel Rack & Bobbin Tray (x = 74..106, z = 24..60)
  const RX0 = 74;
  const RX1 = 106;
  const RZ0 = 24;
  const RZ1 = 60;
  const TRAY_Y = 39; // 0.78 m

  for (const lx of [RX0 + 1, RX1 - 4]) {
    for (const lz of [RZ0 + 1, RZ1 - 4]) {
      g.box(lx, 0, lz, lx + 3, TRAY_Y - 2, lz + 3, PALETTE.walnutDark, 'timber');
      g.box(lx - 1, 0, lz - 1, lx + 4, 2, lz + 4, PALETTE.ironDark, 'forged_metal');
    }
  }
  g.box(RX0 + 2, 12, RZ0 + 2, RX1 - 2, 14, RZ1 - 2, PALETTE.walnutMid, 'timber');
  g.box(RX0, TRAY_Y - 2, RZ0, RX1, TRAY_Y, RZ1, PALETTE.walnutWarm, 'timber');
  g.box(RX0 + 1, TRAY_Y, RZ0 + 1, RX1 - 1, TRAY_Y, RZ1 - 1, PALETTE.mapleLight, 'endgrain');

  // Vertical Yarn-Spool Creel Rack rising from rear of bobbin tray (gy = TRAY_Y..74)
  g.box(RX0 + 2, TRAY_Y + 1, RZ0 + 2, RX0 + 4, 74, RZ0 + 4, PALETTE.walnutDark, 'timber');
  g.box(RX1 - 4, TRAY_Y + 1, RZ0 + 2, RX1 - 2, 74, RZ0 + 4, PALETTE.walnutDark, 'timber');
  const SPOOL_COLS = [PALETTE.yarnIndigo, PALETTE.yarnCrimson, PALETTE.yarnGold, PALETTE.yarnSage, PALETTE.yarnCream];
  for (let row = 0; row < 3; row++) {
    const sy = TRAY_Y + 10 + row * 10;
    g.box(RX0 + 3, sy, RZ0 + 3, RX1 - 3, sy, RZ0 + 3, PALETTE.brassPin, 'brass');
    for (let c = 0; c < 4; c++) {
      const sx = RX0 + 7 + c * 6;
      const col = SPOOL_COLS[(row * 2 + c) % SPOOL_COLS.length];
      g.box(sx - 1, sy - 2, RZ0 + 2, sx + 2, sy + 2, RZ0 + 4, col, 'fabric');
    }
  }

  // 7. Draped Woven Patterned Fabric Panels (3 clothParts, all pin: 'top')
  clothRecords.push({ x: 40, y: 34, z: 62.2, w: 0.72, h: 0.44, tint: PALETTE.yarnIndigo });
  clothRecords.push({ x: 30, y: 74, z: 14.8, w: 0.36, h: 0.52, tint: PALETTE.yarnCrimson });
  clothRecords.push({ x: 50, y: 74, z: 14.8, w: 0.36, h: 0.52, tint: PALETTE.yarnGold });

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const clothParts = isLod1
    ? []
    : clothRecords.map((c, idx) => ({
        position: toLocal(c.x, c.y, c.z),
        size: [c.w, c.h],
        tint: c.tint,
        pin: 'top',
        amplitude: 0.032,
        phase: idx * 0.56,
      }));

  const handle = finish(id, g, ctx, {
    clothParts,
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];

  return handle;
}
