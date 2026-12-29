// Two-Tier Wooden Jacquard Brocade Loom (c11_mch_two_tier_jacquard_loom)
// Stage 2 atomic furnishing (VS = 0.02m): towering silk-brocade two-tier wooden Jacquard
// loom with grounded 4-post hardwood frame, weaver's bench & foot treadles, warp & brocade
// cloth rollers, upper drawboy flower-tower with perforated pattern-card chain & brass
// cylinder head, hanging multi-row heddle harness cords & brass lingoe weights, side
// climbing wooden ladder, right-side pattern-card & silk-spool bench, and 3 hanging brocade
// silk cloth drapes.

import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_two_tier_jacquard_loom';

const VS = 0.02; // 0.02m voxel size
const DIM_X = 94;
const DIM_Y = 110;
const DIM_Z = 66;
const LOOM_X = 35;
const LOOM_Z = 31;

const PALETTE = Object.freeze({
  woodDark: 0x452b1d,
  woodMid: 0x6e4730,
  woodLight: 0x966848,
  woodPale: 0xb88b62,
  ironDark: 0x2a2e36,
  brassMech: 0xc99c42,
  brassBright: 0xe3ba5b,
  silkIvory: 0xe6dec8,
  brocadeRed: 0xa62d3a,
  brocadeGold: 0xd6a43e,
  brocadeBlue: 0x2b4e7d,
  cardTan: 0xcfb98f,
});

export const spec = Object.freeze({
  id: entryId,
  name: '双层木提花机',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: ['station'],
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: [
    {
      id: 'sock_c11_mch_two_tier_jacquard_loom_operator',
      approachLocal: { position: { x: 0, y: 0, z: 1.02 } },
      contactLocal: { position: { x: 0, y: 0.9, z: 0.42 } },
      exitLocal: { position: { x: 0, y: 0, z: 1.1 } },
    },
    {
      id: 'sock_c11_mch_two_tier_jacquard_loom_assistant',
      approachLocal: { position: { x: 0, y: 0, z: -1.02 } },
      contactLocal: { position: { x: 0, y: 0.9, z: -0.42 } },
      exitLocal: { position: { x: 0, y: 0, z: -1.1 } },
    },
  ],
});

export const atomicSpec = hostSpec(
  {
    id: 'jacquard_loom_station',
    kind: 'station',
    domain: 'brocade_weaving',
    socket: 'sock_c11_mch_two_tier_jacquard_loom_operator',
    at: [0, 0.9, 0],
  },
  {
    id: 'pattern_card_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_two_tier_jacquard_loom_assistant',
    at: [0.64, 0.82, 0],
    clearanceM: [0.4, 0.28, 0.42],
    accepts: ['punch_card_chain', 'silk_spool', 'brocade_roll', 'tailor_shears', 'parchment', 'scroll', 'ledger_book'],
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

  const lx0 = 13;
  const lx1 = 57;
  const lz0 = 11;
  const lz1 = 51;

  // 1. Grounded Lower 4-Post Heavy Hardwood Loom Frame & Foot Treadles (strictly gy = 0)
  for (const [px, pz] of [
    [lx0, lz0],
    [lx1 - 4, lz0],
    [lx0, lz1 - 4],
    [lx1 - 4, lz1 - 4],
  ]) {
    g.box(px, 0, pz, px + 4, 62, pz + 4, PALETTE.woodDark, 'timber');
    g.box(px - 1, 0, pz - 1, px + 5, 3, pz + 5, PALETTE.ironDark, 'forged_metal');
  }
  // Floor sill beams & mid-height side rails
  g.box(lx0, 0, lz0 + 1, lx1, 4, lz0 + 3, PALETTE.woodDark, 'timber');
  g.box(lx0, 0, lz1 - 3, lx1, 4, lz1 - 1, PALETTE.woodDark, 'timber');
  g.box(lx0 + 1, 0, lz0, lx0 + 3, 4, lz1, PALETTE.woodDark, 'timber');
  g.box(lx1 - 3, 0, lz0, lx1 - 1, 4, lz1, PALETTE.woodDark, 'timber');
  g.box(lx0 + 1, 36, lz0, lx0 + 3, 40, lz1, PALETTE.woodMid, 'timber');
  g.box(lx1 - 3, 36, lz0, lx1 - 1, 40, lz1, PALETTE.woodMid, 'timber');
  // Top lower-tier perimeter tie beams (y = 58..62)
  g.box(lx0, 58, lz0, lx1, 62, lz0 + 4, PALETTE.woodMid, 'timber');
  g.box(lx0, 58, lz1 - 4, lx1, 62, lz1, PALETTE.woodMid, 'timber');
  g.box(lx0, 58, lz0, lx0 + 4, 62, lz1, PALETTE.woodMid, 'timber');
  g.box(lx1 - 4, 58, lz0, lx1, 62, lz1, PALETTE.woodMid, 'timber');

  // 6 Carved wooden foot treadles near floor
  for (let i = 0; i < 6; i++) {
    const tx = 21 + i * 5;
    g.box(tx, 5, 22, tx + 2, 6, 46, PALETTE.woodLight, 'timber');
  }

  // Rear ivory-silk warp roller, front crimson-gold brocade cloth beam & breast beam
  g.box(lx0 + 3, 36, lz0 + 3, lx1 - 3, 42, lz0 + 9, PALETTE.silkIvory, 'silk');
  g.box(lx0 + 1, 38, lz0 + 5, lx1 - 1, 40, lz0 + 7, PALETTE.brassMech, 'brass');
  g.box(lx0 + 3, 28, lz1 - 9, lx1 - 3, 34, lz1 - 3, PALETTE.brocadeRed, 'silk');
  g.box(lx0 + 1, 30, lz1 - 7, lx1 - 1, 32, lz1 - 5, PALETTE.brassMech, 'brass');
  // Front breast beam (y = 43..45) & taut warp/brocade cloth plane
  g.box(lx0, 43, lz1 - 4, lx1, 45, lz1, PALETTE.woodLight, 'endgrain');
  g.box(lx0 + 5, 43, lz0 + 9, lx1 - 5, 43, 32, PALETTE.silkIvory, 'silk');
  g.box(lx0 + 5, 43, 33, lx1 - 5, 43, lz1 - 4, PALETTE.brocadeRed, 'silk');
  g.box(lx0 + 10, 43, 37, lx1 - 10, 43, 42, PALETTE.brocadeGold, 'silk');

  // Swinging wooden reed beater & pointed silk shuttle
  g.box(lx0 + 4, 42, 35, lx1 - 4, 51, 36, PALETTE.woodPale, 'timber');
  g.box(26, 44, 37, 36, 45, 38, PALETTE.woodDark, 'timber');
  g.box(30, 44, 37, 32, 45, 38, PALETTE.brocadeGold, 'silk');

  // Integrated front weaver's bench grounded to gy = 0 (z = 53..61, seat at y = 24)
  g.box(22, 0, 54, 25, 23, 60, PALETTE.woodDark, 'timber');
  g.box(45, 0, 54, 48, 23, 60, PALETTE.woodDark, 'timber');
  g.box(21, 23, 53, 49, 25, 61, PALETTE.woodLight, 'endgrain');

  // 2. Soaring Upper Flower-Tower (y = 62 .. 106), Jacquard Cylinder & Pattern-Card Chain
  const ux0 = 17;
  const ux1 = 53;
  const uz0 = 21;
  const uz1 = 41;
  for (const [px, pz] of [
    [ux0, uz0],
    [ux1 - 3, uz0],
    [ux0, uz1 - 3],
    [ux1 - 3, uz1 - 3],
  ]) {
    g.box(px, 62, pz, px + 3, 106, pz + 3, PALETTE.woodDark, 'timber');
  }
  // Upper drawboy platform deck & safety railing (y = 62 .. 76)
  g.box(ux0, 62, uz0, ux1, 64, uz0 + 8, PALETTE.woodPale, 'endgrain');
  g.box(ux0, 74, uz0, ux1, 76, uz0 + 2, PALETTE.woodMid, 'timber');
  // Upper Jacquard head frame & brass needle-cylinder box (y = 92 .. 106)
  g.box(ux0, 102, uz0, ux1, 106, uz1, PALETTE.woodDark, 'timber');
  g.box(22, 92, 26, 48, 101, 36, PALETTE.brassMech, 'brass');
  g.box(20, 95, 29, 50, 99, 33, PALETTE.brassBright, 'brass');

  // Cascading perforated pattern-card chain draped from upper cylinder down the right side
  for (let cy = 72; cy <= 98; cy += 3) {
    const cx = cy > 90 ? 50 : 52 + Math.floor((90 - cy) * 0.15);
    g.box(cx, cy, 27, cx + 1, cy + 2, 35, PALETTE.cardTan, 'thatch');
    g.box(cx, cy + 1, 29, cx + 1, cy + 1, 33, PALETTE.woodDark, 'timber');
  }

  // 3. Multi-Row Hanging Jacquard Heddle Harness Cords & Brass Lingoe Counterweights
  for (let hx = 21; hx <= 49; hx += 4) {
    for (const hz of [28, 32]) {
      g.box(hx, 25, hz, hx, 91, hz, PALETTE.silkIvory, 'silk');
      g.box(hx, 21, hz, hx, 25, hz, PALETTE.brassBright, 'brass');
    }
  }

  // 4. Side Climbing Short Wooden Ladder on Left (-X, x = 6..12, gy = 0 .. 68)
  g.box(6, 0, 23, 8, 68, 24, PALETTE.woodMid, 'timber');
  g.box(6, 0, 32, 8, 68, 33, PALETTE.woodMid, 'timber');
  for (let ry = 6; ry <= 64; ry += 7) {
    g.box(7, ry, 24, 8, ry + 1, 32, PALETTE.woodPale, 'timber');
  }

  // 5. Right-Side Pattern-Card & Silk-Spool Staging Table (x = 64..86, top at y = 41 = 0.82m)
  for (const [lx, lz] of [
    [65, 19],
    [82, 19],
    [65, 40],
    [82, 40],
  ]) {
    g.box(lx, 0, lz, lx + 3, 39, lz + 3, PALETTE.woodDark, 'timber');
  }
  g.box(64, 14, 20, 85, 16, 42, PALETTE.woodMid, 'timber');
  g.box(64, 39, 18, 86, 41, 44, PALETTE.woodLight, 'endgrain');
  // Stack of perforated pattern cards & colorful silk bobbins on staging table
  g.box(67, 42, 22, 74, 46, 30, PALETTE.cardTan, 'thatch');
  g.box(77, 42, 23, 80, 48, 26, PALETTE.brocadeRed, 'silk');
  g.box(77, 42, 29, 80, 48, 32, PALETTE.brocadeBlue, 'silk');
  g.box(77, 42, 35, 80, 48, 38, PALETTE.brocadeGold, 'silk');

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  // 6. Hanging Brocade Silk Drapes (clothParts = 3 >= 2, pin: 'top')
  // Front wooden hanging rod spanning the upper jacquard tower posts for the blue brocade drape
  g.box(ux0, 84, uz1 - 3, ux1, 86, uz1, PALETTE.woodMid, 'timber');
  const clothParts = isLod1
    ? []
    : [
        {
          position: toLocal(LOOM_X, 43, lz1 + 1.2),
          size: [+(28 * VS).toFixed(4), +(22 * VS).toFixed(4)],
          tint: 0xa62d3a,
          pin: 'top',
          amplitude: 0.018,
          phase: 0.3,
        },
        {
          position: toLocal(LOOM_X, 75, uz1 + 0.5),
          size: [+(20 * VS).toFixed(4), +(18 * VS).toFixed(4)],
          tint: 0x2b4e7d,
          pin: 'top',
          amplitude: 0.022,
          phase: 1.0,
        },
        {
          position: toLocal(86.1, 31, LOOM_Z),
          size: [+(12 * VS).toFixed(4), +(18 * VS).toFixed(4)],
          rotation: [0, +(Math.PI * 0.5).toFixed(4), 0],
          tint: 0xd6a43e,
          pin: 'top',
          amplitude: 0.02,
          phase: 1.7,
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
