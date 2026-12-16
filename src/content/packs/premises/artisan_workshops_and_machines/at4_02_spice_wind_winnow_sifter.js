// Spice Wind-Winnowing Sifter Machine (c11_mch_spice_wind_winnow_sifter)
// Stage 2 atomic furnishing (VS = 0.02m): spice-merchant wooden hand-cranked wind winnowing
// sifter with 4-legged hardwood frame, top flared trapezoidal feed hopper & brass slide gate,
// central cylindrical blower drum with external iron hand crank, multi-tier inclined copper-
// mesh sifter box, dual heavy-seed & chaff-blow discharge chutes, right-side spice-sack bench,
// and 2 hanging dust-collection & wind-baffle cloths.

import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_spice_wind_winnow_sifter';

const VS = 0.02; // 0.02m voxel size
const DIM_X = 90;
const DIM_Y = 78;
const DIM_Z = 56;
const MID_Z = 28;

const PALETTE = Object.freeze({
  woodDark: 0x4a3222,
  woodMid: 0x734f34,
  woodLight: 0x996d49,
  woodPale: 0xb88b61,
  ironDark: 0x292d33,
  ironMid: 0x434a54,
  brassGate: 0xc99c42,
  copperMesh: 0xb86a3e,
  spiceGold: 0xd49c38,
  spiceCinnamon: 0x8f4328,
  burlapTan: 0xb8a074,
});

export const spec = Object.freeze({
  id: entryId,
  name: '香料风选筛机',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: ['station'],
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: [
    {
      id: 'sock_c11_mch_spice_wind_winnow_sifter_operator',
      approachLocal: { position: { x: 0, y: 0, z: 0.96 } },
      contactLocal: { position: { x: 0, y: 0.9, z: 0.36 } },
      exitLocal: { position: { x: 0, y: 0, z: 1.04 } },
    },
    {
      id: 'sock_c11_mch_spice_wind_winnow_sifter_assistant',
      approachLocal: { position: { x: 0, y: 0, z: -0.96 } },
      contactLocal: { position: { x: 0, y: 0.9, z: -0.36 } },
      exitLocal: { position: { x: 0, y: 0, z: -1.04 } },
    },
  ],
});

export const atomicSpec = hostSpec(
  {
    id: 'spice_winnow_station',
    kind: 'station',
    domain: 'spice_milling',
    socket: 'sock_c11_mch_spice_wind_winnow_sifter_operator',
    at: [0, 0.92, 0],
  },
  {
    id: 'spice_sack_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_spice_wind_winnow_sifter_assistant',
    at: [0.54, 0.72, 0],
    clearanceM: [0.46, 0.3, 0.44],
    accepts: ['spice_sack', 'herb_bundle', 'sieve_tray'],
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

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // 1. Grounded Four-Legged Mortised Hardwood Sifter Frame (strictly gy = 0)
  for (const [lx, lz] of [
    [12, 14],
    [52, 14],
    [12, 38],
    [52, 38],
  ]) {
    g.box(lx, 0, lz, lx + 4, 48, lz + 4, PALETTE.woodDark);
    g.box(lx - 1, 0, lz - 1, lx + 5, 3, lz + 5, PALETTE.ironDark, 'metal');
  }
  // Horizontal lower & upper frame stretchers
  g.box(12, 10, 15, 56, 13, 17, PALETTE.woodMid);
  g.box(12, 10, 39, 56, 13, 41, PALETTE.woodMid);
  g.box(13, 10, 15, 15, 13, 41, PALETTE.woodMid);
  g.box(53, 10, 15, 55, 13, 41, PALETTE.woodMid);
  g.box(12, 46, 14, 56, 49, 42, PALETTE.woodMid);

  // 2. Central Cylindrical Wooden Blower Drum & External Iron Crank Handle (x = 14..38)
  const fanCx = 25;
  const fanCy = 37;
  const fanR = 12;
  for (let dx = -fanR; dx <= fanR; dx++) {
    for (let dy = -fanR; dy <= fanR; dy++) {
      const d = Math.hypot(dx, dy);
      if (d > fanR) continue;
      const isRim = d >= fanR - 1.8;
      const col = isRim ? PALETTE.woodDark : PALETTE.woodLight;
      g.box(fanCx + dx, fanCy + dy, 16, fanCx + dx, fanCy + dy, 40, col);
    }
  }
  // Recessed circular air-intake hub & iron band straps on blower drum
  g.clearBox(fanCx - 4, fanCy - 4, 15, fanCx + 4, fanCy + 4, 17);
  g.clearBox(fanCx - 4, fanCy - 4, 39, fanCx + 4, fanCy + 4, 41);
  g.box(fanCx - 1, fanCy - 5, 16, fanCx + 1, fanCy + 5, 16, PALETTE.ironDark, 'metal');
  g.box(fanCx - 5, fanCy - 1, 16, fanCx + 5, fanCy + 1, 16, PALETTE.ironDark, 'metal');

  // External forged-iron hand crank & turned wooden handle on front (+Z)
  g.box(fanCx - 1, fanCy - 1, 38, fanCx + 1, fanCy + 1, 45, PALETTE.ironMid, 'metal');
  g.box(fanCx - 1, fanCy, 44, fanCx + 1, fanCy + 9, 46, PALETTE.ironDark, 'metal');
  g.box(fanCx - 1, fanCy + 8, 46, fanCx + 1, fanCy + 10, 51, PALETTE.woodPale);
  g.box(fanCx - 1, fanCy + 8, 50, fanCx + 1, fanCy + 10, 51, PALETTE.brassGate, 'metal');

  // 3. Top Flared Trapezoidal Wooden Feed Hopper & Brass Slide Metering Gate (y = 49 .. 70)
  const hopCx = 32;
  for (let dy = 0; dy <= 20; dy++) {
    const y = 49 + dy;
    const t = dy / 20;
    const hx = Math.round(7 + t * 8); // 7 -> 15
    const hz = Math.round(6 + t * 6); // 6 -> 12
    const col = dy === 20 ? PALETTE.woodDark : PALETTE.woodLight;
    g.box(hopCx - hx, y, MID_Z - hz, hopCx + hx, y, MID_Z - hz + 1, col);
    g.box(hopCx - hx, y, MID_Z + hz - 1, hopCx + hx, y, MID_Z + hz, col);
    g.box(hopCx - hx, y, MID_Z - hz, hopCx - hx + 1, y, MID_Z + hz, col);
    g.box(hopCx + hx - 1, y, MID_Z - hz, hopCx + hx, y, MID_Z + hz, col);
  }
  // Golden saffron & cinnamon spice heap visible inside open hopper mouth
  g.box(hopCx - 11, 65, MID_Z - 8, hopCx + 11, 67, MID_Z + 8, PALETTE.spiceGold);
  g.box(hopCx - 7, 68, MID_Z - 5, hopCx + 7, 68, MID_Z + 5, PALETTE.spiceCinnamon);
  // Front brass-handled metering slide gate at hopper throat
  g.box(hopCx - 4, 51, MID_Z + 6, hopCx + 4, 52, MID_Z + 11, PALETTE.ironMid, 'metal');
  g.box(hopCx - 2, 51, MID_Z + 11, hopCx + 2, 53, MID_Z + 12, PALETTE.brassGate, 'metal');

  // 4. Side Multi-Tier Copper-Mesh Inclined Sifter Housing & Dual Discharge Chutes (x = 37..61)
  g.box(37, 22, 16, 56, 46, 40, PALETTE.woodMid);
  g.clearBox(39, 24, 18, 55, 44, 38);
  // Open inspection cutout on front wall so copper mesh trays are clearly visible
  g.clearBox(41, 26, 37, 52, 42, 41);
  // 3 Inclined fine copper-mesh vibrating sifter screens inside
  for (let tier = 0; tier < 3; tier++) {
    const baseY = 26 + tier * 6;
    for (let sx = 0; sx < 14; sx += 2) {
      const sy = baseY + Math.floor((14 - sx) * 0.25);
      g.box(39 + sx, sy, 19, 40 + sx, sy, 37, PALETTE.copperMesh, 'metal');
    }
  }

  // Dual Chute 1: Lower heavy-seed discharge chute angled forward (+Z, y = 16..23)
  for (let s = 0; s < 8; s++) {
    const sy = 23 - Math.floor(s * 0.7);
    const sz = 40 + s;
    g.box(41, sy, sz, 51, sy + 1, sz, PALETTE.woodLight);
    g.box(40, sy, sz, 41, sy + 3, sz, PALETTE.woodDark);
    g.box(51, sy, sz, 52, sy + 3, sz, PALETTE.woodDark);
  }
  // Dual Chute 2: Upper-right chaff wind-blow exhaust duct (+X, x = 56..63, y = 33..41)
  g.box(56, 33, 21, 63, 41, 35, PALETTE.woodDark);
  g.clearBox(55, 35, 23, 64, 39, 33);
  g.box(62, 33, 20, 63, 41, 36, PALETTE.ironDark, 'metal');

  // 5. Right-Side Spice-Sack Staging Bench (x = 64..84, top at y = 36 = 0.72m)
  for (const [lx, lz] of [
    [65, 16],
    [80, 16],
    [65, 37],
    [80, 37],
  ]) {
    g.box(lx, 0, lz, lx + 3, 34, lz + 3, PALETTE.woodDark);
  }
  g.box(64, 12, 17, 83, 14, 39, PALETTE.woodMid);
  g.box(64, 34, 15, 84, 36, 41, PALETTE.woodLight);
  // Open burlap spice sack resting on staging bench
  g.box(69, 37, 23, 79, 46, 33, PALETTE.burlapTan);
  g.box(71, 46, 25, 77, 47, 31, PALETTE.spiceGold);

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  // 6. Hanging Dust-Collection Bag & Wind-Baffle Curtain (clothParts = 2 >= 2, pin: 'top')
  const clothParts = isLod1
    ? []
    : [
        {
          position: toLocal(63.5, 39, MID_Z),
          size: [+(12 * VS).toFixed(4), +(18 * VS).toFixed(4)],
          tint: 0xd9ceb8,
          pin: 'top',
          amplitude: 0.025,
          phase: 0.35,
        },
        {
          position: toLocal(46, 25, 42.5),
          size: [+(12 * VS).toFixed(4), +(16 * VS).toFixed(4)],
          tint: 0xc79546,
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
