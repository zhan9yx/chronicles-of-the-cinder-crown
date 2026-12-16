// Oak Twin-Column Screw Wine Press (c11_mch_oak_screw_wine_press)
// Stage 2 atomic furnishing (VS = 0.02m): winery heavy oak twin-column screw press with carved
// dry stone juice-draining bed & front pouring spout (waterBasin floorY=0.42 rimY=0.56, zero
// static water), iron-hooped slatted oak pressing basket with pomace & timber platen, thick
// forged-iron threaded screw & twin-arm turning bar, side oak must-catch tub & grape-basket
// staging bench, and 2 hanging straining linen cloths.

import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_oak_screw_wine_press';

const VS = 0.02; // 0.02m voxel size
const DIM_X = 88;
const DIM_Y = 88;
const DIM_Z = 66;
const PRESS_X = 33;
const PRESS_Z = 30;

const PALETTE = Object.freeze({
  oakDark: 0x473020,
  oakMid: 0x6e4c32,
  oakLight: 0x946b47,
  oakPale: 0xb0865c,
  stoneDark: 0x52565c,
  stoneMid: 0x70757d,
  stoneLight: 0x91969e,
  ironDark: 0x26292e,
  ironMid: 0x3e444d,
  ironLight: 0x59616e,
  brassNut: 0xc99c42,
  pomaceWine: 0x592536,
});

export const spec = Object.freeze({
  id: entryId,
  name: '橡木螺旋榨机',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: ['station'],
  waterBasin: { floorY: 0.42, rimY: 0.56, outlets: ['must_spout_front'] },
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: [
    {
      id: 'sock_c11_mch_oak_screw_wine_press_operator',
      approachLocal: { position: { x: 0, y: 0, z: 0.96 } },
      contactLocal: { position: { x: 0, y: 0.9, z: 0.36 } },
      exitLocal: { position: { x: 0, y: 0, z: 1.04 } },
    },
    {
      id: 'sock_c11_mch_oak_screw_wine_press_assistant',
      approachLocal: { position: { x: 0, y: 0, z: -0.96 } },
      contactLocal: { position: { x: 0, y: 0.9, z: -0.36 } },
      exitLocal: { position: { x: 0, y: 0, z: -1.04 } },
    },
  ],
});

export const atomicSpec = hostSpec(
  {
    id: 'wine_press_station',
    kind: 'station',
    domain: 'winemaking',
    socket: 'sock_c11_mch_oak_screw_wine_press_operator',
    at: [0, 0.92, 0],
  },
  {
    id: 'grape_basket_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_oak_screw_wine_press_assistant',
    at: [0.56, 0.72, 0],
    clearanceM: [0.46, 0.34, 0.46],
    accepts: ['grape_basket', 'wine_jug', 'press_cloth'],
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

  // 1. Grounded Heavy Oak Trestle Plinth & Twin-Column Portal Frame (strictly gy = 0)
  // Massive oak floor skids & trestle base (y = 0 .. 18)
  g.box(10, 0, 10, 16, 18, 50, PALETTE.oakDark);
  g.box(50, 0, 10, 56, 18, 50, PALETTE.oakDark);
  g.box(10, 0, 12, 56, 18, 17, PALETTE.oakMid);
  g.box(10, 0, 43, 56, 18, 48, PALETTE.oakMid);
  g.box(14, 14, 14, 52, 18, 46, PALETTE.oakDark);

  // Twin vertical heavy oak press columns (Left x=10..15, Right x=51..56, y=0..76)
  for (const [cx0, cx1] of [
    [10, 15],
    [51, 56],
  ]) {
    g.box(cx0, 0, PRESS_Z - 4, cx1, 76, PRESS_Z + 4, PALETTE.oakMid);
    // Bolted wrought-iron reinforcement collar straps
    for (const sy of [16, 44, 65, 74]) {
      g.box(cx0 - 1, sy, PRESS_Z - 5, cx1 + 1, sy + 2, PRESS_Z + 5, PALETTE.ironDark, 'metal');
    }
  }
  // Massive upper oak cross-headbeam (y = 66 .. 76) with brass screw nut housing
  g.box(9, 66, PRESS_Z - 5, 57, 76, PRESS_Z + 5, PALETTE.oakDark);
  g.box(29, 65, PRESS_Z - 4, 37, 77, PRESS_Z + 4, PALETTE.brassNut, 'metal');

  // 2. Carved Dry Stone Juice-Draining Press Bed & Front Must Spout (floorY=0.42 -> y=21, rimY=0.56 -> y=28)
  g.box(16, 18, 13, 50, 28, 47, PALETTE.stoneMid);
  g.clearBox(19, 21, 16, 47, 29, 44);
  g.box(16, 27, 13, 50, 28, 16, PALETTE.stoneLight);
  g.box(16, 27, 44, 50, 28, 47, PALETTE.stoneLight);
  // Central raised dry stone pressing island inside catch channel
  g.box(23, 21, 20, 43, 24, 40, PALETTE.stoneDark);
  // Carved dry front pouring spout (must_spout_front, zero static water voxels!)
  g.box(29, 20, 47, 37, 25, 54, PALETTE.stoneLight);
  g.clearBox(31, 22, 44, 35, 26, 55);

  // 3. Iron-Hooped Slatted Oak Pressing Basket, Pomace & Thick Timber Press Platen
  const bR = 11;
  for (let dx = -bR; dx <= bR; dx++) {
    for (let dz = -bR; dz <= bR; dz++) {
      const d = Math.hypot(dx, dz);
      // Hollow slatted oak stave ring (y = 25 .. 48)
      if (d <= bR && d >= bR - 1.8) {
        const angleIdx = Math.round((Math.atan2(dz, dx) + Math.PI) * 8);
        if (angleIdx % 2 === 0) {
          g.box(PRESS_X + dx, 25, PRESS_Z + dz, PRESS_X + dx, 48, PRESS_Z + dz, PALETTE.oakLight);
        }
      } else if (d < bR - 2.0) {
        // Pressed dark-wine grape pomace cake inside basket
        g.box(PRESS_X + dx, 25, PRESS_Z + dz, PRESS_X + dx, 42, PRESS_Z + dz, PALETTE.pomaceWine);
        // Thick hardwood pressing platen disc atop pomace
        g.box(PRESS_X + dx, 43, PRESS_Z + dz, PRESS_X + dx, 47, PRESS_Z + dz, PALETTE.oakPale);
      }
      // 3 Riveted wrought-iron barrel hoops wrapping the slatted basket
      if (d <= bR + 0.9 && d >= bR - 0.6) {
        for (const hy of [28, 37, 46]) {
          g.box(PRESS_X + dx, hy, PRESS_Z + dz, PRESS_X + dx, hy + 1, PRESS_Z + dz, PALETTE.ironDark, 'metal');
        }
      }
    }
  }
  // Heavy oak thrust beam blocks above platen
  g.box(PRESS_X - 9, 48, PRESS_Z - 4, PRESS_X + 9, 52, PRESS_Z + 4, PALETTE.oakDark);
  g.box(PRESS_X - 4, 52, PRESS_Z - 4, PRESS_X + 4, 55, PRESS_Z + 4, PALETTE.ironDark, 'metal');

  // 4. Thick Forged-Iron Threaded Screw & Twin-Arm Turning Capstan Lever (y = 54 .. 84)
  g.box(PRESS_X - 2, 54, PRESS_Z - 2, PRESS_X + 2, 84, PRESS_Z + 2, PALETTE.ironMid, 'metal');
  // Sculpted helical-style alternating screw thread rings
  for (let ty = 56; ty <= 82; ty += 3) {
    g.box(PRESS_X - 3, ty, PRESS_Z - 3, PRESS_X + 3, ty, PRESS_Z + 3, PALETTE.ironLight, 'metal');
  }
  // Capstan boss & twin-arm oak turning lever bar (y = 57 .. 60)
  g.box(PRESS_X - 4, 56, PRESS_Z - 4, PRESS_X + 4, 61, PRESS_Z + 4, PALETTE.ironDark, 'metal');
  g.box(PRESS_X - 18, 58, PRESS_Z - 1, PRESS_X + 18, 59, PRESS_Z + 1, PALETTE.oakPale);
  g.box(PRESS_X - 19, 58, PRESS_Z - 1, PRESS_X - 17, 59, PRESS_Z + 1, PALETTE.brassNut, 'metal');
  g.box(PRESS_X + 17, 58, PRESS_Z - 1, PRESS_X + 19, 59, PRESS_Z + 1, PALETTE.brassNut, 'metal');

  // 5. Front Empty Oak Must-Catch Tub (below dry spout) & Right-Side Grape-Basket Staging Stand (y = 36 = 0.72m)
  // Empty iron-hooped oak must-catch tub under front pouring spout (strictly gy = 0, zero static water!)
  const tubZ = 54;
  const tubR = 7;
  for (let dx = -tubR; dx <= tubR; dx++) {
    for (let dz = -tubR; dz <= tubR; dz++) {
      const d = Math.hypot(dx, dz);
      if (d <= tubR && d >= tubR - 1.6) {
        g.box(PRESS_X + dx, 0, tubZ + dz, PRESS_X + dx, 18, tubZ + dz, PALETTE.oakMid);
        for (const hy of [4, 14]) {
          g.box(PRESS_X + dx, hy, tubZ + dz, PRESS_X + dx, hy + 1, tubZ + dz, PALETTE.ironDark, 'metal');
        }
      } else if (d < tubR - 1.6) {
        g.box(PRESS_X + dx, 0, tubZ + dz, PRESS_X + dx, 2, tubZ + dz, PALETTE.oakDark);
      }
    }
  }

  // Right-side oak grape-basket staging stand (x = 59..80, z = 17..43, top at y = 36 = 0.72m)
  for (const [lx, lz] of [
    [60, 18],
    [76, 18],
    [60, 39],
    [76, 39],
  ]) {
    g.box(lx, 0, lz, lx + 3, 34, lz + 3, PALETTE.oakDark);
  }
  g.box(59, 12, 19, 79, 14, 41, PALETTE.oakMid);
  g.box(58, 34, 17, 80, 36, 43, PALETTE.oakLight);

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  // 6. Hanging Wine-Stained Press Linen & Clean Straining Cloth (clothParts = 2 >= 2, pin: 'top')
  const clothParts = isLod1
    ? []
    : [
        {
          position: toLocal(22, 27, 48.5),
          size: [+(12 * VS).toFixed(4), +(18 * VS).toFixed(4)],
          tint: 0x8c5c63,
          pin: 'top',
          amplitude: 0.02,
          phase: 0.35,
        },
        {
          position: toLocal(57.2, 56, PRESS_Z + 4),
          size: [+(10 * VS).toFixed(4), +(22 * VS).toFixed(4)],
          tint: 0xe3dac5,
          pin: 'top',
          amplitude: 0.022,
          phase: 1.15,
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
