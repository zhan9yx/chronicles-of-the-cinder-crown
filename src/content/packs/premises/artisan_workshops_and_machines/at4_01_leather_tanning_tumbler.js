import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_mch_leather_tanning_tumbler';

const VS = 0.02; // 0.02 m
const W = 112;
const H = 88;
const D = 68;
const CZ = 34;

const PALETTE = Object.freeze({
  stoneDark: 0x484d54,
  stoneMid: 0x676e78,
  stoneLight: 0x8d95a0,
  oakDark: 0x47301d,
  oakMid: 0x6b4a2e,
  oakWarm: 0x8c633e,
  oakLight: 0xab7f55,
  ironDark: 0x22262b,
  ironMid: 0x3b424a,
  ironBright: 0x646e78,
  brassLatch: 0xc29944,
  hideRusset: 0x8a4726,
  hideSaddle: 0xa66135,
  hideRawTan: 0xc49562,
});

export const spec = Object.freeze({
  id: entryId,
  name: '皮革鞣制转桶',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
  waterBasin: Object.freeze({
    floorY: 0.14,
    rimY: 0.34,
    outlets: Object.freeze(['tanning_liquor_drain']),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c11_mch_leather_tanning_tumbler_operator',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: 0.38 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
    }),
    Object.freeze({
      id: 'sock_c11_mch_leather_tanning_tumbler_assistant',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: -0.38 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.04 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'tanning_tumbler_station',
    kind: 'station',
    domain: 'tanning',
    socket: 'sock_c11_mch_leather_tanning_tumbler_operator',
    at: [0, 0.92, 0],
  },
  {
    id: 'hide_drape_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_leather_tanning_tumbler_assistant',
    at: [0.58, 0.82, 0],
    clearanceM: [0.46, 0.28, 0.42],
    accepts: ['raw_hide', 'tanned_leather', 'oak_bark_sack'],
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

  // 1. Hollow Dry-Stone Tanning-Liquor Catch Basin under Drum (gy = 0..17, ZERO water voxels!)
  const BX0 = 14;
  const BX1 = 68;
  const BZ0 = 14;
  const BZ1 = 54;
  const BASIN_FLOOR = 7; // 0.14 m
  const BASIN_RIM = 17;  // 0.34 m

  g.box(BX0, 0, BZ0, BX1, BASIN_RIM - 2, BZ1, PALETTE.stoneDark);
  g.box(BX0 - 1, BASIN_RIM - 1, BZ0 - 1, BX1 + 1, BASIN_RIM, BZ1 + 1, PALETTE.stoneLight);
  // Carve hollow dry basin cavity down to BASIN_FLOOR (0.14 m)
  g.clear(BX0 + 4, BASIN_FLOOR, BZ0 + 4, BX1 - 4, BASIN_RIM + 1, BZ1 - 4);
  // Left-side tanning_liquor_drain iron spout
  g.box(BX0 - 4, BASIN_FLOOR, CZ - 2, BX0, BASIN_FLOOR + 3, CZ + 2, PALETTE.ironMid, 'metal');
  g.clear(BX0 - 4, BASIN_FLOOR + 1, CZ - 1, BX0, BASIN_FLOOR + 2, CZ + 1);

  // 2. Heavy A-Frame Hardwood Machine Stand (grounded strictly at gy = 0..50)
  const AXLE_Y = 48;
  for (const fx of [18, 60]) {
    // Grounded timber sole-plate & iron foot shoes at gy = 0
    g.box(fx, 0, 10, fx + 4, 4, 58, PALETTE.oakDark);
    g.box(fx - 1, 0, 10, fx + 5, 2, 16, PALETTE.ironDark, 'metal');
    g.box(fx - 1, 0, 52, fx + 5, 2, 58, PALETTE.ironDark, 'metal');
    // Slanted A-frame legs rising from z = 12 & z = 56 up to axle pillow block at z = CZ
    for (let y = 4; y <= AXLE_Y; y++) {
      const t = (y - 4) / (AXLE_Y - 4);
      const zFront = Math.round(54 - t * 18);
      const zRear = Math.round(14 + t * 18);
      g.box(fx, y, zFront - 2, fx + 4, y, zFront + 2, PALETTE.oakMid);
      g.box(fx, y, zRear - 2, fx + 4, y, zRear + 2, PALETTE.oakMid);
    }
    // Mid-height horizontal collar tie beam
    g.box(fx, 24, 20, fx + 4, 27, 48, PALETTE.oakDark);
    // Cast-iron axle pillow-block bearing housing at top of A-frame
    g.box(fx - 1, AXLE_Y - 3, CZ - 5, fx + 5, AXLE_Y + 4, CZ + 5, PALETTE.ironDark, 'metal');
    g.box(fx, AXLE_Y + 4, CZ - 3, fx + 4, AXLE_Y + 6, CZ + 3, PALETTE.ironBright, 'metal');
  }

  // 3. Horizontal Wide-Body Iron-Hooped Oak Tanning Drum (x = 24..58, centered at AXLE_Y, CZ)
  const DRUM_X0 = 24;
  const DRUM_X1 = 58;
  const DRUM_R = 21;

  for (let dy = -DRUM_R; dy <= DRUM_R; dy++) {
    for (let dz = -DRUM_R; dz <= DRUM_R; dz++) {
      const r2 = dy * dy + dz * dz;
      if (r2 <= DRUM_R * DRUM_R) {
        const isOuter = r2 >= (DRUM_R - 2) * (DRUM_R - 2);
        if (isOuter) {
          // Stave grain alternation around circumference
          const staveCol = (Math.abs(dy + dz) % 4 === 0) ? PALETTE.oakDark : PALETTE.oakWarm;
          g.box(DRUM_X0, AXLE_Y + dy, CZ + dz, DRUM_X1, AXLE_Y + dy, CZ + dz, staveCol);
        } else {
          // End drum-heads at DRUM_X0..DRUM_X0 + 2 and DRUM_X1 - 2..DRUM_X1
          g.box(DRUM_X0, AXLE_Y + dy, CZ + dz, DRUM_X0 + 2, AXLE_Y + dy, CZ + dz, PALETTE.oakMid);
          g.box(DRUM_X1 - 2, AXLE_Y + dy, CZ + dz, DRUM_X1, AXLE_Y + dy, CZ + dz, PALETTE.oakMid);
        }
      }
    }
  }
  // Four Heavy Forged-Iron Drum Hoops around the oak staves
  for (const hx of [DRUM_X0 + 2, DRUM_X0 + 11, DRUM_X1 - 11, DRUM_X1 - 2]) {
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const hy = Math.round(AXLE_Y + Math.cos(rad) * (DRUM_R + 1));
      const hz = Math.round(CZ + Math.sin(rad) * (DRUM_R + 1));
      g.box(hx, hy, hz, hx + 1, hy, hz, PALETTE.ironDark, 'metal');
    }
  }

  // Front Lockable Loading & Inspection Hatch on +Z face of Drum
  const HATCH_Z = CZ + DRUM_R + 1;
  g.box(34, AXLE_Y - 7, HATCH_Z - 1, 48, AXLE_Y + 7, HATCH_Z + 1, PALETTE.oakLight);
  // Iron perimeter frame & twin hinge straps
  g.box(33, AXLE_Y - 8, HATCH_Z, 49, AXLE_Y - 7, HATCH_Z + 2, PALETTE.ironMid, 'metal');
  g.box(33, AXLE_Y + 7, HATCH_Z, 49, AXLE_Y + 8, HATCH_Z + 2, PALETTE.ironMid, 'metal');
  g.box(33, AXLE_Y - 8, HATCH_Z, 34, AXLE_Y + 8, HATCH_Z + 2, PALETTE.ironMid, 'metal');
  g.box(48, AXLE_Y - 8, HATCH_Z, 49, AXLE_Y + 8, HATCH_Z + 2, PALETTE.ironMid, 'metal');
  // Locking steel crossbar & brass turn-latch handle
  g.box(32, AXLE_Y - 1, HATCH_Z + 1, 50, AXLE_Y + 1, HATCH_Z + 2, PALETTE.ironDark, 'metal');
  g.box(40, AXLE_Y - 2, HATCH_Z + 2, 42, AXLE_Y + 2, HATCH_Z + 4, PALETTE.brassLatch, 'metal');

  // 4. Side Drive Axle, Toothed Cast-Iron Spur Gear & Hand Crank (left side x = 6..18)
  // Main horizontal steel axle spanning both bearings
  g.box(10, AXLE_Y - 1, CZ - 1, 68, AXLE_Y + 1, CZ + 1, PALETTE.ironMid, 'metal');
  // Large toothed drive gear on left axle end (x = 12..14, r = 11)
  for (let dy = -11; dy <= 11; dy++) {
    for (let dz = -11; dz <= 11; dz++) {
      const r2 = dy * dy + dz * dz;
      if (r2 <= 121 && (r2 >= 64 || Math.abs(dy) <= 1 || Math.abs(dz) <= 1)) {
        g.box(12, AXLE_Y + dy, CZ + dz, 14, AXLE_Y + dy, CZ + dz, PALETTE.ironDark, 'metal');
      }
    }
  }
  for (let deg = 0; deg < 360; deg += 20) {
    const rad = (deg * Math.PI) / 180;
    const ty = Math.round(AXLE_Y + Math.cos(rad) * 12);
    const tz = Math.round(CZ + Math.sin(rad) * 12);
    g.box(12, ty, tz, 14, ty, tz, PALETTE.ironBright, 'metal');
  }
  // Meshed iron crank pinion & wooden-grip hand crank lever on left-front side
  const CRANK_Y = AXLE_Y - 15;
  const CRANK_Z = CZ + 8;
  g.box(11, CRANK_Y - 4, CRANK_Z - 4, 15, CRANK_Y + 4, CRANK_Z + 4, PALETTE.ironMid, 'metal');
  g.box(8, CRANK_Y - 1, CRANK_Z - 1, 18, CRANK_Y + 1, CRANK_Z + 1, PALETTE.ironDark, 'metal');
  // Crank arm & turned oak grip handle
  g.box(7, CRANK_Y - 1, CRANK_Z - 1, 9, CRANK_Y + 10, CRANK_Z + 1, PALETTE.ironBright, 'metal');
  g.box(3, CRANK_Y + 8, CRANK_Z - 1, 8, CRANK_Y + 10, CRANK_Z + 1, PALETTE.oakLight);

  // 5. Right-Side Hide-Draping Trestle Rack (x = 74..104, z = 18..50, grounded at gy = 0)
  const RX0 = 74;
  const RX1 = 104;
  const RACK_TOP = 41; // 0.82 m
  for (const rx of [RX0 + 2, RX1 - 5]) {
    // Grounded A-frame hide-horse legs
    g.box(rx, 0, 18, rx + 3, 3, 50, PALETTE.oakDark);
    for (let y = 3; y <= RACK_TOP; y++) {
      const t = (y - 3) / (RACK_TOP - 3);
      const zF = Math.round(48 - t * 13);
      const zR = Math.round(20 + t * 13);
      g.box(rx, y, zF - 1, rx + 3, y, zF + 1, PALETTE.oakMid);
      g.box(rx, y, zR - 1, rx + 3, y, zR + 1, PALETTE.oakMid);
    }
  }
  // Lower oak-bark sack storage slat shelf (y = 13..15)
  g.box(RX0 + 2, 13, 24, RX1 - 2, 15, 44, PALETTE.oakDark);
  // Rounded top hide-draping ridge beam at y = 39..41 (0.82 m)
  g.box(RX0, RACK_TOP - 2, CZ - 2, RX1, RACK_TOP, CZ + 2, PALETTE.oakLight);
  g.box(RX0, RACK_TOP - 2, CZ - 3, RX0 + 2, RACK_TOP, CZ + 3, PALETTE.ironMid, 'metal');
  g.box(RX1 - 2, RACK_TOP - 2, CZ - 3, RX1, RACK_TOP, CZ + 3, PALETTE.ironMid, 'metal');

  // 6. Draped Tanned Ox-Hide Leather Curtains (3 clothParts, all pin: 'top')
  clothRecords.push({ x: RX0 + 8, y: 31, z: CZ + 4, w: 0.34, h: 0.48, tint: PALETTE.hideRusset });
  clothRecords.push({ x: RX0 + 21, y: 31, z: CZ + 4, w: 0.34, h: 0.48, tint: PALETTE.hideSaddle });
  clothRecords.push({ x: RX0 + 15, y: 31, z: CZ - 4, w: 0.38, h: 0.46, tint: PALETTE.hideRawTan });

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
        amplitude: 0.03,
        phase: idx * 0.62,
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
