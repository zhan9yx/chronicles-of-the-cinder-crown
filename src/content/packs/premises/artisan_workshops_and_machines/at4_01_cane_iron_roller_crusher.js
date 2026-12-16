// Sugar Cane Iron Roller Crusher (c11_mch_cane_iron_roller_crusher)
// Stage 2 atomic furnishing (VS = 0.02m): two-person sugar-mill cane crusher with heavy
// mortised hardwood A-frame base, twin fluted cast-iron crushing rollers & upper spur gears,
// side-mounted spoked cast-iron flywheel with wooden crank handle, rear cane feed chute with
// stalks & front bagasse discharge slide, hollowed dry stone juice catch trough (zero static
// water), and 2 hanging linen juice-straining curtains.

import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_cane_iron_roller_crusher';

const VS = 0.02; // 0.02m voxel size
const DIM_X = 76;
const DIM_Y = 74;
const DIM_Z = 68;
const MID_X = 36;
const MID_Z = 34;

const PALETTE = Object.freeze({
  woodDark: 0x473020,
  woodMid: 0x6b4930,
  woodLight: 0x8f6644,
  woodHandle: 0xa87c52,
  ironDark: 0x282b30,
  ironMid: 0x3f454e,
  ironLight: 0x5c6470,
  brassCup: 0xc99c42,
  stoneDark: 0x4f5257,
  stoneMid: 0x6c7078,
  stoneLight: 0x8c9099,
  caneGreen: 0x6c8c42,
  caneYellow: 0xb8ad5a,
});

export const spec = Object.freeze({
  id: entryId,
  name: '甘蔗铁辊榨机',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: ['station'],
  waterBasin: Object.freeze({
    id: 'cane_juice_stone_trough',
    floorY: +(4 * VS).toFixed(3),
    rimY: +(14 * VS).toFixed(3),
    outlets: Object.freeze([
      Object.freeze({
        x: 0,
        y: +(10 * VS).toFixed(3),
        z: +((50 - MID_Z) * VS).toFixed(3),
        label: 'front_stone_juice_pouring_lip',
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: [
    {
      id: 'sock_c11_mch_cane_iron_roller_crusher_operator',
      approachLocal: { position: { x: 0, y: 0, z: 0.96 } },
      contactLocal: { position: { x: 0, y: 0.88, z: 0.36 } },
      exitLocal: { position: { x: 0, y: 0, z: 1.04 } },
    },
    {
      id: 'sock_c11_mch_cane_iron_roller_crusher_assistant',
      approachLocal: { position: { x: 0, y: 0, z: -0.96 } },
      contactLocal: { position: { x: 0, y: 0.88, z: -0.36 } },
      exitLocal: { position: { x: 0, y: 0, z: -1.04 } },
    },
  ],
});

export const atomicSpec = hostSpec(
  {
    id: 'cane_crusher_station',
    kind: 'station',
    domain: 'sugar_milling',
    socket: 'sock_c11_mch_cane_iron_roller_crusher_operator',
    at: [0, 0.92, 0],
  },
  {
    id: 'cane_feed_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_cane_iron_roller_crusher_assistant',
    at: [0, 0.82, -0.36],
    clearanceM: [0.56, 0.28, 0.42],
    accepts: ['sugar_cane', 'juice_bucket', 'bagasse_bundle'],
  },
);

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { cx: (minX + maxX + 1) * 0.5, cz: (minZ + maxZ + 1) * 0.5 };
}

function buildFlutedRoller(g, x0, x1, cy, cz, radius) {
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dz = -radius; dz <= radius; dz++) {
      const d2 = dy * dy + dz * dz;
      if (d2 > radius * radius) continue;
      // Longitudinal fluting grooves around roller perimeter
      const isOuter = d2 >= (radius - 1) * (radius - 1);
      const angleBin = Math.abs(dy + dz) % 2;
      const col = isOuter && angleBin === 0 ? PALETTE.ironLight : PALETTE.ironDark;
      g.box(x0, cy + dy, cz + dz, x1, cy + dy, cz + dz, col, 'metal');
    }
  }
  // Central forged steel axle
  g.box(x0 - 6, cy - 1, cz - 1, x1 + 6, cy + 1, cz + 1, PALETTE.ironMid, 'metal');
}

function buildSpurGear(g, x0, x1, cy, cz, radius) {
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dz = -radius; dz <= radius; dz++) {
      const d = Math.hypot(dy, dz);
      if (d > radius + 1.1) continue;
      const isTooth = d > radius - 0.6;
      if (isTooth && (Math.abs(dy) + Math.abs(dz)) % 2 !== 0) continue;
      g.box(x0, cy + dy, cz + dz, x1, cy + dy, cz + dz, isTooth ? PALETTE.ironLight : PALETTE.ironMid, 'metal');
    }
  }
  g.box(x0 - 1, cy - 2, cz - 2, x1 + 1, cy + 2, cz + 2, PALETTE.brassCup, 'metal');
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // 1. Grounded Heavy Hardwood Sled Base & Upright A-Frame Cheek Standards (strictly gy = 0)
  // Left & Right heavy floor skids (gy = 0 .. 4)
  g.box(12, 0, 14, 20, 4, 54, PALETTE.woodDark);
  g.box(52, 0, 14, 60, 4, 54, PALETTE.woodDark);
  // Cross-tie stretcher beams
  g.box(12, 1, 16, 60, 5, 21, PALETTE.woodMid);
  g.box(12, 1, 47, 60, 5, 52, PALETTE.woodMid);

  // Heavy upright timber A-frame cheek posts (Left x=13..19, Right x=53..59, y=4..60)
  for (const [px0, px1] of [
    [13, 19],
    [53, 59],
  ]) {
    g.box(px0, 4, 24, px1, 60, 44, PALETTE.woodMid);
    // Angled knee braces front & rear
    for (let k = 0; k < 8; k++) {
      g.box(px0 + 1, 5 + k * 2, 16 + k, px1 - 1, 7 + k * 2, 20 + k, PALETTE.woodDark);
      g.box(px0 + 1, 5 + k * 2, 48 - k, px1 - 1, 7 + k * 2, 52 - k, PALETTE.woodDark);
    }
    // Iron bolt strap plates & cast-iron bearing blocks
    g.box(px0 - 1, 34, 23, px1 + 1, 48, 45, PALETTE.ironDark, 'metal');
    g.box(px0 + 1, 48, 28, px1 - 1, 50, 31, PALETTE.brassCup, 'metal');
    g.box(px0 + 1, 48, 37, px1 - 1, 50, 40, PALETTE.brassCup, 'metal');
  }

  // Heavy upper hardwood tensioning crossbar & iron compression screws (y = 56..66)
  g.box(12, 56, 26, 60, 61, 42, PALETTE.woodDark);
  for (const sx of [20, 52]) {
    g.box(sx - 1, 61, MID_Z - 1, sx + 1, 67, MID_Z + 1, PALETTE.ironLight, 'metal');
    g.box(sx - 3, 66, MID_Z - 2, sx + 3, 68, MID_Z + 2, PALETTE.brassCup, 'metal');
  }

  // 2. Hollowed Dry Stone Juice Catch Trough beneath rollers (zero static water voxels!)
  g.box(21, 0, 22, 51, 14, 46, PALETTE.stoneMid);
  g.clearBox(24, 4, 25, 48, 15, 43);
  g.box(20, 13, 21, 52, 14, 24, PALETTE.stoneLight);
  g.box(20, 13, 44, 52, 14, 47, PALETTE.stoneLight);
  // Front pouring lip spout carved dry
  g.box(32, 8, 46, 40, 12, 51, PALETTE.stoneLight);
  g.clearBox(34, 10, 44, 38, 13, 52);

  // 3. Meshing Twin Fluted Cast-Iron Crushing Rollers & Upper Spur Gear Train
  buildFlutedRoller(g, 20, 52, 42, MID_Z - 6, 6);
  buildFlutedRoller(g, 20, 52, 42, MID_Z + 6, 6);
  // Third lower guide/re-crush roller
  buildFlutedRoller(g, 20, 52, 31, MID_Z, 5);

  // Side meshing cast-iron spur gears on Left exterior flank (x = 9..12)
  buildSpurGear(g, 8, 11, 42, MID_Z - 6, 6);
  buildSpurGear(g, 8, 11, 42, MID_Z + 6, 6);
  buildSpurGear(g, 8, 11, 31, MID_Z, 5);

  // 4. Side-Mounted Large Spoked Cast-Iron Hand Flywheel & Hardwood Crank Handle (Right +X)
  const fwX0 = 61;
  const fwX1 = 64;
  const fwCy = 42;
  const fwCz = MID_Z + 6;
  const fwR = 14;
  for (let dy = -fwR; dy <= fwR; dy++) {
    for (let dz = -fwR; dz <= fwR; dz++) {
      const d = Math.hypot(dy, dz);
      if (d <= fwR && d >= fwR - 2.4) {
        g.box(fwX0, fwCy + dy, fwCz + dz, fwX1, fwCy + dy, fwCz + dz, PALETTE.ironDark, 'metal');
      } else if (d <= 3.2) {
        g.box(fwX0, fwCy + dy, fwCz + dz, fwX1, fwCy + dy, fwCz + dz, PALETTE.brassCup, 'metal');
      }
    }
  }
  // 4 Crossed iron flywheel spokes
  g.box(fwX0 + 1, fwCy - fwR + 2, fwCz - 1, fwX1 - 1, fwCy + fwR - 2, fwCz + 1, PALETTE.ironMid, 'metal');
  g.box(fwX0 + 1, fwCy - 1, fwCz - fwR + 2, fwX1 - 1, fwCy + 1, fwCz + fwR - 2, PALETTE.ironMid, 'metal');
  // Protruding turned hardwood hand-crank grip
  g.box(fwX1 + 1, fwCy + 9, fwCz - 1, fwX1 + 8, fwCy + 11, fwCz + 1, PALETTE.woodHandle);
  g.box(fwX1 + 7, fwCy + 9, fwCz - 1, fwX1 + 8, fwCy + 11, fwCz + 1, PALETTE.brassCup, 'metal');

  // 5. Rear Cane Feed Chute (with Sugar Cane Stalks) & Front Bagasse Discharge Slide
  // Rear feed chute (-Z, y = 39..42, z = 8..24)
  g.box(22, 39, 8, 50, 41, 24, PALETTE.woodLight);
  g.box(21, 39, 8, 22, 44, 24, PALETTE.woodDark);
  g.box(50, 39, 8, 51, 44, 24, PALETTE.woodDark);
  // Support legs under rear feed chute grounded to gy = 0
  g.box(22, 0, 10, 25, 39, 13, PALETTE.woodDark);
  g.box(47, 0, 10, 50, 39, 13, PALETTE.woodDark);
  // Fresh green-yellow sugar cane stalks resting on rear feed tray
  for (const cx of [27, 33, 40, 45]) {
    g.box(cx, 42, 6, cx + 1, 43, 25, cx % 2 === 0 ? PALETTE.caneGreen : PALETTE.caneYellow);
    g.box(cx, 42, 12, cx + 1, 43, 12, PALETTE.woodDark);
    g.box(cx, 42, 19, cx + 1, 43, 19, PALETTE.woodDark);
  }

  // Front inclined bagasse discharge slide (+Z, z = 44..58)
  for (let s = 0; s < 14; s++) {
    const sy = 38 - Math.floor(s * 0.45);
    const sz = 44 + s;
    g.box(22, sy, sz, 50, sy + 1, sz, PALETTE.woodLight);
    g.box(21, sy, sz, 22, sy + 3, sz, PALETTE.woodDark);
    g.box(50, sy, sz, 51, sy + 3, sz, PALETTE.woodDark);
  }
  // Support posts under front discharge slide grounded to gy = 0
  g.box(22, 0, 54, 25, 32, 57, PALETTE.woodDark);
  g.box(47, 0, 54, 50, 32, 57, PALETTE.woodDark);

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  // 6. Hanging Linen Juice-Straining Curtains (clothParts = 2 >= 2, pin: 'top')
  const clothParts = isLod1
    ? []
    : [
        {
          position: toLocal(MID_X, 24, 51.5),
          size: [+(14 * VS).toFixed(4), +(16 * VS).toFixed(4)],
          tint: 0xe3dac6,
          pin: 'top',
          amplitude: 0.02,
          phase: 0.3,
        },
        {
          position: toLocal(11.5, 32, MID_Z + 12),
          size: [+(10 * VS).toFixed(4), +(18 * VS).toFixed(4)],
          tint: 0xc9ba9b,
          pin: 'top',
          amplitude: 0.022,
          phase: 1.2,
        },
      ];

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
