// Luthier Steam Rib-Bending Workbench (c11_mch_luthier_steam_rib_bender)
// Stage 2 atomic furnishing (VS = 0.02m): fine mortise-and-tenon maple luthier workbench with
// left-end copper-piped steam softening box, under-bench copper boiler drum & teardrop brass
// rib-bending iron (zero static water, flame, or smoke), right-end sculpted instrument-waist
// rib mold with wooden screw clamps, lower air-drying soundboard shelf, and 2 hanging heat-
// resistant cloths.

import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_luthier_steam_rib_bender';

const VS = 0.02; // 0.02m voxel size
const DIM_X = 86;
const DIM_Y = 66;
const DIM_Z = 52;
const MID_Z = 26;

const PALETTE = Object.freeze({
  mapleDark: 0x6e4c30,
  mapleMid: 0x9c7248,
  mapleLight: 0xc29968,
  sprucePale: 0xd9be8c,
  walnutDark: 0x452f20,
  cedarBox: 0x8a5233,
  copperPipe: 0xb5643c,
  copperBright: 0xd48255,
  brassIron: 0xc99c42,
  brassBright: 0xe0b95e,
  ironDark: 0x2b2f36,
  ironMid: 0x454c57,
});

export const spec = Object.freeze({
  id: entryId,
  name: '制琴蒸木弯台',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: ['station'],
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: [
    {
      id: 'sock_c11_mch_luthier_steam_rib_bender_operator',
      approachLocal: { position: { x: 0, y: 0, z: 0.94 } },
      contactLocal: { position: { x: 0, y: 0.88, z: 0.34 } },
      exitLocal: { position: { x: 0, y: 0, z: 1.02 } },
    },
    {
      id: 'sock_c11_mch_luthier_steam_rib_bender_assistant',
      approachLocal: { position: { x: 0, y: 0, z: -0.94 } },
      contactLocal: { position: { x: 0, y: 0.88, z: -0.34 } },
      exitLocal: { position: { x: 0, y: 0, z: -1.02 } },
    },
  ],
});

export const atomicSpec = hostSpec(
  {
    id: 'luthier_bender_station',
    kind: 'station',
    domain: 'woodworking',
    socket: 'sock_c11_mch_luthier_steam_rib_bender_operator',
    at: [0, 0.88, 0],
  },
  {
    id: 'rib_mold_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_luthier_steam_rib_bender_assistant',
    at: [0.46, 0.86, 0],
    clearanceM: [0.44, 0.26, 0.4],
    accepts: ['maple_rib', 'lute_body', 'wood_clamp'],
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

function buildWoodenScrewClamp(g, cx, cz, yBase) {
  // Vertical maple clamp jaws + brass threaded screw rod & wooden T-handle
  g.box(cx - 1, yBase, cz - 1, cx + 1, yBase + 7, cz + 1, PALETTE.walnutDark);
  g.box(cx - 2, yBase + 6, cz - 2, cx + 2, yBase + 7, cz + 2, PALETTE.mapleMid);
  g.box(cx, yBase + 8, cz, cx, yBase + 11, cz, PALETTE.brassIron, 'metal');
  g.box(cx - 2, yBase + 11, cz, cx + 2, yBase + 12, cz, PALETTE.mapleLight);
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const bx0 = 8;
  const bx1 = 77;
  const bz0 = 10;
  const bz1 = 41;

  // 1. Grounded Mortise-and-Tenon Fine Maple Workbench Frame (strictly gy = 0)
  for (const [lx, lz] of [
    [bx0 + 2, bz0 + 1],
    [bx1 - 6, bz0 + 1],
    [bx0 + 2, bz1 - 5],
    [bx1 - 6, bz1 - 5],
  ]) {
    g.box(lx, 0, lz, lx + 4, 41, lz + 4, PALETTE.mapleDark);
    // Contrasting walnut mortise peg dowels
    g.box(lx + 1, 12, lz - 1, lx + 3, 14, lz + 5, PALETTE.walnutDark);
    g.box(lx + 1, 36, lz - 1, lx + 3, 38, lz + 5, PALETTE.walnutDark);
  }
  // Stretcher rails & under-bench apron skirt
  g.box(bx0 + 2, 11, bz0 + 2, bx1 - 2, 14, bz0 + 4, PALETTE.mapleMid);
  g.box(bx0 + 2, 11, bz1 - 4, bx1 - 2, 14, bz1 - 2, PALETTE.mapleMid);
  g.box(bx0 + 3, 11, bz0 + 2, bx0 + 5, 14, bz1 - 2, PALETTE.mapleMid);
  g.box(bx1 - 5, 11, bz0 + 2, bx1 - 3, 14, bz1 - 2, PALETTE.mapleMid);
  g.box(bx0 + 4, 35, bz0 + 2, bx1 - 4, 40, bz1 - 2, PALETTE.mapleDark);
  g.clearBox(bx0 + 6, 35, bz0 + 4, bx1 - 6, 40, bz1 - 4);

  // Lower slatted seasoning shelf holding stacked air-drying spruce & maple tonewood boards
  for (let sx = 30; sx <= bx1 - 6; sx += 4) {
    g.box(sx, 14, bz0 + 3, sx + 2, 15, bz1 - 3, PALETTE.mapleLight);
  }
  // Stacked air-drying tonewood soundboards separated by cross-stickers
  for (let layer = 0; layer < 3; layer++) {
    const ly = 16 + layer * 3;
    g.box(34, ly, bz0 + 5, 68, ly + 1, bz1 - 5, layer % 2 === 0 ? PALETTE.sprucePale : PALETTE.mapleLight);
    if (layer < 2) {
      g.box(38, ly + 2, bz0 + 6, 40, ly + 2, bz1 - 6, PALETTE.walnutDark);
      g.box(62, ly + 2, bz0 + 6, 64, ly + 2, bz1 - 6, PALETTE.walnutDark);
    }
  }

  // Thick butcher-block maple tabletop (y = 41..43, 0.86m)
  g.box(bx0, 41, bz0, bx1, 43, bz1, PALETTE.mapleLight);
  g.box(bx0, 41, bz0, bx1, 41, bz1, PALETTE.mapleMid);
  // Front tool-vise jaw & wooden screw on left-front apron
  g.box(16, 36, bz1 + 1, 28, 42, bz1 + 3, PALETTE.mapleMid);
  g.box(21, 38, bz1 + 3, 23, 40, bz1 + 6, PALETTE.walnutDark);

  // 2. Left-End Copper-Piped Steam Softening Box & Brass Rib-Bending Iron (zero water/flame/smoke)
  // Under-bench sealed copper steam boiler drum (resting on lower shelf, x=13..25)
  g.box(13, 15, 18, 25, 31, 30, PALETTE.copperPipe, 'metal');
  g.box(14, 31, 19, 24, 33, 29, PALETTE.brassIron, 'metal');
  // Copper steam riser pipe feeding up into tabletop steam box
  g.box(18, 33, 22, 20, 46, 24, PALETTE.copperBright, 'metal');
  g.box(17, 37, 21, 21, 39, 25, PALETTE.brassBright, 'metal');

  // Tabletop cedar & brass-banded horizontal steam softening box (x=10..34, z=12..22, y=44..53)
  g.box(10, 44, 12, 34, 53, 22, PALETTE.cedarBox);
  g.clearBox(12, 46, 14, 33, 51, 20);
  // Brass reinforcement straps around steam box
  for (const bx of [12, 22, 32]) {
    g.box(bx, 44, 11, bx + 1, 54, 23, PALETTE.brassIron, 'metal');
  }
  // Steam box end hinge & latch
  g.box(34, 46, 15, 35, 50, 19, PALETTE.ironDark, 'metal');

  // Sculpted teardrop-profile heated brass rib-bending iron (front-left deck, x=24..34, z=27..37)
  g.box(23, 44, 26, 35, 45, 38, PALETTE.ironDark, 'metal');
  for (let y = 46; y <= 56; y++) {
    g.box(26, y, 29, 32, y, 35, PALETTE.brassIron, 'metal');
    g.box(32, y, 30, 34, y, 34, PALETTE.brassBright, 'metal');
  }
  g.box(27, 57, 30, 33, 58, 34, PALETTE.copperBright, 'metal');
  // Thin flexible maple rib strip curving around the brass bending iron
  g.box(24, 48, 28, 25, 53, 36, PALETTE.sprucePale);
  g.box(25, 48, 36, 34, 53, 37, PALETTE.sprucePale);

  // 3. Right-End Sculpted Lute/Violin Waist Bending Mold & Wooden Screw Clamps (x=46..73)
  // Figure-eight / waisted hardwood bending mold block (y = 44..49)
  const mCx = 60;
  const mCz = MID_Z;
  // Upper & lower bouts + pinched center waist
  g.box(mCx - 11, 44, mCz - 8, mCx - 3, 49, mCz + 8, PALETTE.mapleDark);
  g.box(mCx + 3, 44, mCz - 9, mCx + 12, 49, mCz + 9, PALETTE.mapleDark);
  g.box(mCx - 4, 44, mCz - 5, mCx + 4, 49, mCz + 5, PALETTE.mapleDark);
  // Pale spruce bent rib wrapping along outer perimeter of mold
  g.box(mCx - 12, 45, mCz - 7, mCx - 12, 49, mCz + 7, PALETTE.sprucePale);
  g.box(mCx + 13, 45, mCz - 8, mCx + 13, 49, mCz + 8, PALETTE.sprucePale);
  // Brass alignment pins in mold top
  g.box(mCx - 7, 50, mCz, mCx - 6, 51, mCz + 1, PALETTE.brassBright, 'metal');
  g.box(mCx + 7, 50, mCz, mCx + 8, 51, mCz + 1, PALETTE.brassBright, 'metal');

  // 4 Wooden screw clamps gripping the curved waist mold
  buildWoodenScrewClamp(g, mCx - 10, mCz - 9, 44);
  buildWoodenScrewClamp(g, mCx + 10, mCz - 10, 44);
  buildWoodenScrewClamp(g, mCx - 10, mCz + 9, 44);
  buildWoodenScrewClamp(g, mCx + 10, mCz + 10, 44);

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  // 4. Hanging Heat-Resistant Shield Pad & Damp Bending Linen (clothParts = 2 >= 2, pin: 'top')
  const clothParts = isLod1
    ? []
    : [
        {
          position: toLocal(34, 42, bz1 + 1.6),
          size: [+(14 * VS).toFixed(4), +(18 * VS).toFixed(4)],
          tint: 0x8c7a64,
          pin: 'top',
          amplitude: 0.018,
          phase: 0.4,
        },
        {
          position: toLocal(bx1 + 1.6, 42, MID_Z),
          size: [+(12 * VS).toFixed(4), +(16 * VS).toFixed(4)],
          tint: 0xd9cfb8,
          pin: 'top',
          amplitude: 0.02,
          phase: 1.25,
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
