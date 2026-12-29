// Lapidary Gem-Cutting Waterwheel Bench (c11_mch_gem_cutting_water_bench)
// Stage 2 atomic furnishing (VS = 0.02m): jeweler's waterwheel-driven gem-cutting bench with
// hardwood frame, side-mounted vertical paddle waterwheel & belt pulley, horizontal emery
// lapidary disc with brass faceting index arm, overhead brass drip-cooling kettle, carved dry
// cooling catch trough (waterBasin floorY=0.24 rimY=0.44, zero static water), right-side gem
// tray with rough/cut stones, articulated jeweler's task lamp (emissive_lamp), and 2 hanging
// splash-guard apron & chamois polishing cloths.

import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_gem_cutting_water_bench';

const VS = 0.02; // 0.02m voxel size
const DIM_X = 84;
const DIM_Y = 72;
const DIM_Z = 56;
const MID_Z = 28;

const PALETTE = Object.freeze({
  woodDark: 0x452f20,
  woodMid: 0x6b4a32,
  woodLight: 0x8f6647,
  ironDark: 0x292d33,
  ironMid: 0x434a54,
  emeryDisc: 0x5c626b,
  emeryRim: 0x7a818c,
  brassMid: 0xb88b3b,
  brassBright: 0xd9ad52,
  copperKettle: 0xb5663d,
  stoneTrough: 0x666b73,
  stoneRim: 0x828891,
  velvetNavy: 0x263959,
  gemRuby: 0xb83546,
  gemEmerald: 0x3b8f64,
  gemSapphire: 0x3b6cb8,
  powderJar: 0xd9d2c3,
  lampGlow: 0xffd07a,
});

export const spec = Object.freeze({
  id: entryId,
  name: '宝石水轮磨台',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: ['station'],
  waterBasin: { floorY: 0.24, rimY: 0.44, outlets: ['cooling_trough_drain'] },
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: [
    {
      id: 'sock_c11_mch_gem_cutting_water_bench_operator',
      approachLocal: { position: { x: 0, y: 0, z: 0.94 } },
      contactLocal: { position: { x: 0, y: 0.86, z: 0.34 } },
      exitLocal: { position: { x: 0, y: 0, z: 1.02 } },
    },
    {
      id: 'sock_c11_mch_gem_cutting_water_bench_assistant',
      approachLocal: { position: { x: 0, y: 0, z: -0.94 } },
      contactLocal: { position: { x: 0, y: 0.86, z: -0.34 } },
      exitLocal: { position: { x: 0, y: 0, z: -1.02 } },
    },
  ],
});

export const atomicSpec = hostSpec(
  {
    id: 'lapidary_station',
    kind: 'station',
    domain: 'lapidary',
    socket: 'sock_c11_mch_gem_cutting_water_bench_operator',
    at: [0, 0.86, 0],
  },
  {
    id: 'gem_tray_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_gem_cutting_water_bench_assistant',
    at: [0.46, 0.84, 0],
    clearanceM: [0.42, 0.24, 0.38],
    accepts: ['rough_gemstone', 'cut_gem', 'polishing_powder', 'crystal', 'jade', 'amethyst', 'ruby', 'magnifying_glass'],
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

  const bx0 = 18;
  const bx1 = 76;
  const bz0 = 10;
  const bz1 = 46;

  // 1. Grounded Heavy Hardwood Workbench Frame & Floor Stretchers (strictly gy = 0)
  for (const [lx, lz] of [
    [bx0, bz0],
    [bx1 - 4, bz0],
    [bx0, bz1 - 4],
    [bx1 - 4, bz1 - 4],
  ]) {
    g.box(lx, 0, lz, lx + 4, 40, lz + 4, PALETTE.woodDark, 'timber');
    g.box(lx - 1, 0, lz - 1, lx + 5, 3, lz + 5, PALETTE.ironDark, 'forged_metal');
  }
  // Lower horizontal stretcher rails
  g.box(bx0, 6, bz0 + 1, bx1, 9, bz0 + 3, PALETTE.woodMid, 'timber');
  g.box(bx0, 6, bz1 - 3, bx1, 9, bz1 - 1, PALETTE.woodMid, 'timber');
  g.box(bx0 + 1, 6, bz0, bx0 + 3, 9, bz1, PALETTE.woodMid, 'timber');
  g.box(bx1 - 3, 6, bz0, bx1 - 1, 9, bz1, PALETTE.woodMid, 'timber');
  // Under-bench apron skirt & tool drawer on right half
  g.box(bx0 + 2, 34, bz0 + 1, bx1 - 2, 40, bz1 - 1, PALETTE.woodMid, 'timber');
  g.clearBox(bx0 + 4, 34, bz0 + 3, 52, 39, bz1 - 3);
  g.box(55, 34, bz1 - 1, 71, 39, bz1, PALETTE.woodLight, 'timber');
  g.box(62, 36, bz1, 64, 37, bz1 + 1, PALETTE.brassBright, 'brass');

  // Heavy hardwood workbench tabletop (y = 40..42, 0.84m)
  g.box(bx0 - 1, 40, bz0 - 1, bx1 + 1, 42, bz1 + 1, PALETTE.woodLight, 'endgrain');
  // Raised wood splash-guard rim around left lapidary grinding bay
  g.box(bx0 - 1, 43, bz0 - 1, 52, 45, bz0 + 1, PALETTE.woodDark, 'timber');
  g.box(bx0 - 1, 43, bz0 - 1, bx0 + 1, 45, bz1 + 1, PALETTE.woodDark, 'timber');
  g.box(51, 43, bz0 - 1, 52, 45, bz1 + 1, PALETTE.woodDark, 'timber');

  // 2. Carved Hollow Dry Cooling Catch Trough (floorY=0.24 -> y=12, rimY=0.44 -> y=22, zero static water!)
  g.box(14, 9, 16, 52, 22, 40, PALETTE.stoneTrough, 'ashlar');
  g.clearBox(17, 12, 19, 49, 23, 37);
  g.box(14, 21, 16, 52, 22, 19, PALETTE.stoneRim, 'ashlar');
  g.box(14, 21, 37, 52, 22, 40, PALETTE.stoneRim, 'ashlar');
  // Trough support posts grounded to gy = 0
  g.box(15, 0, 17, 18, 9, 20, PALETTE.woodDark, 'timber');
  g.box(15, 0, 36, 18, 9, 39, PALETTE.woodDark, 'timber');
  g.box(48, 0, 17, 51, 9, 20, PALETTE.woodDark, 'timber');
  g.box(48, 0, 36, 51, 9, 39, PALETTE.woodDark, 'timber');
  // Dry brass cooling_trough_drain pipe at rear of basin
  g.box(32, 12, 12, 34, 14, 16, PALETTE.brassMid, 'brass');

  // 3. Side-Mounted Vertical Mini Drive Waterwheel & Belt Pulley (Left -X, x = 5..15)
  const wwX0 = 6;
  const wwX1 = 13;
  const wwCy = 26;
  const wwCz = MID_Z;
  const wwR = 14;
  // Grounded A-frame outer bearing stanchion for waterwheel shaft (gy = 0)
  g.box(3, 0, MID_Z - 3, 5, 29, MID_Z + 3, PALETTE.woodDark, 'timber');
  g.box(2, 24, MID_Z - 2, 6, 28, MID_Z + 2, PALETTE.ironDark, 'forged_metal');

  for (let dy = -wwR; dy <= wwR; dy++) {
    for (let dz = -wwR; dz <= wwR; dz++) {
      const d = Math.hypot(dy, dz);
      if (d <= wwR && d >= wwR - 2.2) {
        g.box(wwX0, wwCy + dy, wwCz + dz, wwX1, wwCy + dy, wwCz + dz, PALETTE.woodMid, 'timber');
      } else if (d <= 3) {
        g.box(wwX0, wwCy + dy, wwCz + dz, wwX1, wwCy + dy, wwCz + dz, PALETTE.ironDark, 'forged_metal');
      }
    }
  }
  // Radial spokes & outer water-paddle buckets
  g.box(wwX0 + 1, wwCy - wwR + 1, wwCz - 1, wwX1 - 1, wwCy + wwR - 1, wwCz + 1, PALETTE.woodDark, 'timber');
  g.box(wwX0 + 1, wwCy - 1, wwCz - wwR + 1, wwX1 - 1, wwCy + 1, wwCz + wwR - 1, PALETTE.woodDark, 'timber');
  for (const [py, pz] of [
    [wwCy + wwR + 1, wwCz],
    [wwCy - wwR - 1, wwCz],
    [wwCy, wwCz + wwR + 1],
    [wwCy, wwCz - wwR - 1],
    [wwCy + 10, wwCz + 10],
    [wwCy - 10, wwCz + 10],
    [wwCy + 10, wwCz - 10],
    [wwCy - 10, wwCz - 10],
  ]) {
    g.box(wwX0, py - 1, pz - 1, wwX1, py + 1, pz + 1, PALETTE.woodLight, 'timber');
  }
  // Horizontal drive shaft & under-bench pulley belt to vertical lapidary spindle
  g.box(4, wwCy - 1, wwCz - 1, 37, wwCy + 1, wwCz + 1, PALETTE.ironMid, 'forged_metal');
  g.box(34, 24, wwCz - 3, 38, 28, wwCz + 3, PALETTE.brassMid, 'brass');
  // Vertical lapidary spindle shaft rising through tabletop
  g.box(35, 24, wwCz - 1, 37, 45, wwCz + 1, PALETTE.ironMid, 'iron');

  // 4. Horizontal Emery Polishing Lapidary Disc & Brass Faceting Index Arm (x = 24..48)
  const lapCx = 36;
  const lapCz = MID_Z;
  const lapR = 10;
  for (let dx = -lapR; dx <= lapR; dx++) {
    for (let dz = -lapR; dz <= lapR; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > lapR) continue;
      const col = d > lapR - 1.5 ? PALETTE.emeryRim : d < 2.2 ? PALETTE.brassBright : PALETTE.emeryDisc;
      const mat = d < 2.2 ? 'brass' : 'stone';
      g.box(lapCx + dx, 43, lapCz + dz, lapCx + dx, 44, lapCz + dz, col, mat);
    }
  }

  // Brass faceting index mast, toothed protractor wheel & hinged dop-stick arm
  g.box(46, 43, 33, 49, 54, 36, PALETTE.brassMid, 'brass');
  g.box(45, 50, 32, 50, 53, 37, PALETTE.brassBright, 'brass');
  // Angled dop-stick holding a faceted ruby against the emery wheel
  for (let k = 0; k < 8; k++) {
    g.box(45 - k, 52 - Math.floor(k * 0.8), 33 - Math.floor(k * 0.5), 46 - k, 53 - Math.floor(k * 0.8), 34 - Math.floor(k * 0.5), PALETTE.brassBright, 'brass');
  }
  g.box(37, 45, 29, 39, 47, 31, PALETTE.gemRuby, 'glass');

  // 5. Overhead Brass Drip-Cooling Kettle on Curved Iron Stand (Rear-Left of Tabletop)
  g.box(22, 43, 13, 24, 62, 15, PALETTE.ironDark, 'forged_metal');
  g.box(22, 60, 14, 34, 62, 24, PALETTE.ironDark, 'forged_metal');
  // Round copper-and-brass drip kettle suspended over grinding wheel
  g.box(31, 53, 21, 39, 59, 29, PALETTE.copperKettle, 'brass');
  g.box(32, 59, 22, 38, 61, 28, PALETTE.brassBright, 'brass');
  // Fine brass cooling drip nozzle (zero water voxels)
  g.box(34, 50, 24, 36, 53, 26, PALETTE.brassMid, 'brass');

  // 6. Right-Side Velvet Gem Sorting Tray & Articulated Jeweler's Task Lamp (emissive_rune)
  g.box(55, 43, 16, 73, 44, 40, PALETTE.woodDark, 'timber');
  g.box(56, 44, 17, 72, 44, 39, PALETTE.velvetNavy, 'fabric');
  // Rough & faceted gemstones + ceramic polishing powder jar
  g.box(58, 45, 20, 60, 46, 22, PALETTE.gemEmerald, 'glass');
  g.box(63, 45, 23, 65, 46, 25, PALETTE.gemSapphire, 'glass');
  g.box(59, 45, 31, 61, 46, 33, PALETTE.gemRuby, 'glass');
  g.box(66, 45, 30, 70, 49, 34, PALETTE.powderJar, 'glaze');
  g.box(67, 49, 31, 69, 50, 33, PALETTE.woodDark, 'timber');

  // Articulated brass jeweler's task lamp at rear-right corner (emissive_rune)
  g.box(68, 43, 13, 72, 45, 17, PALETTE.brassMid, 'brass');
  g.box(69, 45, 14, 71, 61, 16, PALETTE.brassBright, 'brass');
  g.box(60, 59, 15, 70, 61, 21, PALETTE.brassMid, 'brass');
  // Hooded lamp shade & warm bulb
  g.box(58, 57, 19, 64, 59, 25, PALETTE.copperKettle, 'brass');
  g.box(60, 55, 21, 62, 57, 23, PALETTE.lampGlow, 'emissive_rune');

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  // 7. Hanging Splash-Guard Apron & Chamois Polishing Cloth (clothParts = 2 >= 1, pin: 'top')
  const clothParts = isLod1
    ? []
    : [
        {
          position: toLocal(36, 32, bz1 + 1.05),
          size: [+(22 * VS).toFixed(4), +(18 * VS).toFixed(4)],
          tint: 0x5e6e68,
          pin: 'top',
          amplitude: 0.018,
          phase: 0.35,
        },
        {
          position: toLocal(bx1 + 1.05, 34, MID_Z),
          size: [+(10 * VS).toFixed(4), +(14 * VS).toFixed(4)],
          rotation: [0, Math.PI * 0.5, 0],
          tint: 0xdcc99c,
          pin: 'top',
          amplitude: 0.02,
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
