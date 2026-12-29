// Water-Driven Circular Rip Sawmill Bench (c11_mch_water_driven_rip_sawmill)
// Stage 2 atomic furnishing (VS = 0.02m): heavy oak rail-tracked rip-sawmill table with
// sliding roller lumber carriage & clamped oak timber log, central large-diameter toothed
// steel circular saw blade & riveted iron guard hood, side-mounted wooden paddle waterwheel
// over a carved dry stone millrace flume (waterBasin floorY=0.14 rimY=0.34, zero static water),
// under-bench pulley/gear drive shaft, sawn planks, and 2 hanging sawdust-shield curtains.

import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_water_driven_rip_sawmill';

const VS = 0.02; // 0.02m voxel size
const DIM_X = 96;
const DIM_Y = 68;
const DIM_Z = 66;
const SAW_X = 56;
const SAW_Z = 33;

const PALETTE = Object.freeze({
  oakDark: 0x473020,
  oakMid: 0x6e4c32,
  oakLight: 0x946b47,
  plankPale: 0xc9a36e,
  barkDark: 0x543b2a,
  stoneDark: 0x4b4f57,
  stoneMid: 0x686e78,
  stoneLight: 0x888f99,
  ironDark: 0x262a30,
  ironMid: 0x434a54,
  steelBlade: 0x9ea8b5,
  steelTooth: 0xc4ced9,
  brassHub: 0xc99c42,
});

export const spec = Object.freeze({
  id: entryId,
  name: '水力圆锯剖台',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: ['station'],
  waterBasin: { floorY: 0.14, rimY: 0.34, outlets: ['millrace_tail_flume'] },
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: [
    {
      id: 'sock_c11_mch_water_driven_rip_sawmill_operator',
      approachLocal: { position: { x: 0, y: 0, z: 1.02 } },
      contactLocal: { position: { x: 0, y: 0.88, z: 0.42 } },
      exitLocal: { position: { x: 0, y: 0, z: 1.1 } },
    },
    {
      id: 'sock_c11_mch_water_driven_rip_sawmill_assistant',
      approachLocal: { position: { x: 0, y: 0, z: -1.02 } },
      contactLocal: { position: { x: 0, y: 0.88, z: -0.42 } },
      exitLocal: { position: { x: 0, y: 0, z: -1.1 } },
    },
  ],
});

export const atomicSpec = hostSpec(
  {
    id: 'rip_sawmill_station',
    kind: 'station',
    domain: 'sawmilling',
    socket: 'sock_c11_mch_water_driven_rip_sawmill_operator',
    at: [0, 0.88, 0],
  },
  {
    id: 'lumber_carriage_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_water_driven_rip_sawmill_assistant',
    at: [0, 0.86, -0.34],
    clearanceM: [0.96, 0.36, 0.44],
    accepts: ['timber_log', 'sawn_plank', 'oak_beam', 'carpentry_tool', 'tool', 'cargo_crate'],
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

  // 1. Carved Dry Stone Millrace Flume on Left (-X, floorY=0.14 -> y=7, rimY=0.34 -> y=17, zero static water!)
  g.box(4, 0, 10, 21, 17, 56, PALETTE.stoneMid, 'ashlar');
  g.clearBox(7, 7, 9, 18, 18, 57);
  g.box(4, 16, 10, 7, 17, 56, PALETTE.stoneLight, 'ashlar');
  g.box(18, 16, 10, 21, 17, 56, PALETTE.stoneLight, 'ashlar');

  // Side-mounted wooden paddle waterwheel over dry millrace flume (x = 9..16)
  const wwX0 = 9;
  const wwX1 = 16;
  const wwCy = 28;
  const wwCz = SAW_Z;
  const wwR = 16;
  // Grounded outer stone-and-timber bearing pier on far-left flank (gy = 0)
  g.box(3, 0, wwCz - 4, 6, 31, wwCz + 4, PALETTE.oakDark, 'timber');
  g.box(2, 26, wwCz - 2, 7, 30, wwCz + 2, PALETTE.ironDark, 'forged_metal');

  for (let dy = -wwR; dy <= wwR; dy++) {
    for (let dz = -wwR; dz <= wwR; dz++) {
      const d = Math.hypot(dy, dz);
      if (d <= wwR && d >= wwR - 2.3) {
        g.box(wwX0, wwCy + dy, wwCz + dz, wwX1, wwCy + dy, wwCz + dz, PALETTE.oakMid, 'timber');
      } else if (d <= 3.2) {
        g.box(wwX0, wwCy + dy, wwCz + dz, wwX1, wwCy + dy, wwCz + dz, PALETTE.ironDark, 'forged_metal');
      }
    }
  }
  // Radial spokes & 8 waterwheel paddle blades
  g.box(wwX0 + 1, wwCy - wwR + 1, wwCz - 1, wwX1 - 1, wwCy + wwR - 1, wwCz + 1, PALETTE.oakDark, 'timber');
  g.box(wwX0 + 1, wwCy - 1, wwCz - wwR + 1, wwX1 - 1, wwCy + 1, wwCz + wwR - 1, PALETTE.oakDark, 'timber');
  for (const [py, pz] of [
    [wwCy + wwR + 1, wwCz],
    [wwCy - wwR - 1, wwCz],
    [wwCy, wwCz + wwR + 1],
    [wwCy, wwCz - wwR - 1],
    [wwCy + 12, wwCz + 12],
    [wwCy - 12, wwCz + 12],
    [wwCy + 12, wwCz - 12],
    [wwCy - 12, wwCz - 12],
  ]) {
    g.box(wwX0, py - 1, pz - 1, wwX1, py + 1, pz + 1, PALETTE.oakLight, 'timber');
  }

  // 2. Grounded Heavy Oak Rail-Track Sawmill Table Frame (x = 22..90, z = 12..54, strictly gy = 0)
  for (const lx of [23, 54, 85]) {
    for (const lz of [13, 49]) {
      g.box(lx, 0, lz, lx + 4, 40, lz + 4, PALETTE.oakDark, 'timber');
      g.box(lx - 1, 0, lz - 1, lx + 5, 3, lz + 5, PALETTE.ironDark, 'forged_metal');
    }
  }
  // Heavy longitudinal & cross stretchers
  g.box(23, 8, 14, 89, 11, 16, PALETTE.oakMid, 'timber');
  g.box(23, 8, 50, 89, 11, 52, PALETTE.oakMid, 'timber');
  g.box(24, 8, 14, 26, 11, 52, PALETTE.oakMid, 'timber');
  g.box(86, 8, 14, 88, 11, 52, PALETTE.oakMid, 'timber');

  // Under-bench drive shaft, pulley wheel & timber drive gear linking waterwheel to saw arbor
  g.box(4, wwCy - 1, wwCz - 1, SAW_X + 6, wwCy + 1, wwCz + 1, PALETTE.ironMid, 'forged_metal');
  g.box(34, 22, wwCz - 5, 38, 34, wwCz + 5, PALETTE.oakLight, 'timber');
  g.box(53, 24, wwCz - 4, 59, 32, wwCz + 4, PALETTE.brassHub, 'brass');

  // Heavy oak sawmill tabletop deck (y = 39..41) with central circular-saw kerf slot
  g.box(22, 39, 12, 90, 41, 54, PALETTE.oakMid, 'endgrain');
  g.clearBox(SAW_X - 15, 39, SAW_Z - 1, SAW_X + 15, 42, SAW_Z + 1);
  // Twin forged-iron carriage guide rails along rear half
  g.box(22, 42, 15, 90, 42, 16, PALETTE.ironDark, 'forged_metal');
  g.box(22, 42, 30, 90, 42, 31, PALETTE.ironDark, 'forged_metal');

  // 3. Sliding Roller Lumber Carriage, Clamped Timber Log & Sawn Planks (y = 43..50)
  g.box(28, 43, 14, 78, 44, 32, PALETTE.oakLight, 'timber');
  // Iron carriage rollers & log-dog hold-down clamps
  for (const rx of [34, 56, 72]) {
    g.box(rx, 42, 14, rx + 2, 43, 17, PALETTE.ironMid, 'forged_metal');
    g.box(rx, 42, 29, rx + 2, 43, 32, PALETTE.ironMid, 'forged_metal');
  }
  // Barked timber log positioned on carriage ready for ripping
  g.box(30, 45, 20, 68, 50, 27, PALETTE.barkDark, 'timber');
  g.box(30, 46, 21, 68, 49, 26, PALETTE.plankPale, 'endgrain');
  // Freshly sawn pale oak planks stacked on front-right outfeed deck
  g.box(64, 42, 37, 88, 44, 42, PALETTE.plankPale, 'endgrain');
  g.box(64, 42, 44, 88, 44, 49, PALETTE.plankPale, 'endgrain');
  g.box(66, 45, 38, 86, 47, 48, PALETTE.plankPale, 'endgrain');

  // 4. Central Large-Diameter Toothed Steel Circular Rip-Saw Blade & Riveted Iron Guard Hood
  const bladeR = 14;
  const bladeCy = 41;
  for (let dx = -bladeR; dx <= bladeR; dx++) {
    for (let dy = -bladeR; dy <= bladeR; dy++) {
      const d = Math.hypot(dx, dy);
      if (d > bladeR + 0.8) continue;
      const isTooth = d > bladeR - 0.8;
      if (isTooth && (Math.abs(dx) + Math.abs(dy)) % 2 !== 0) continue;
      const col = d < 3 ? PALETTE.brassHub : isTooth ? PALETTE.steelTooth : PALETTE.steelBlade;
      const mat = d < 3 ? 'brass' : 'iron';
      g.box(SAW_X + dx, bladeCy + dy, SAW_Z, SAW_X + dx, bladeCy + dy, SAW_Z, col, mat);
    }
  }
  // Forged-iron riving-knife stanchion & curved overhead safety guard hood
  g.box(SAW_X + 14, 42, SAW_Z - 1, SAW_X + 16, 56, SAW_Z + 1, PALETTE.ironDark, 'forged_metal');
  g.box(SAW_X - 10, 56, SAW_Z - 2, SAW_X + 16, 58, SAW_Z + 2, PALETTE.ironDark, 'forged_metal');
  g.box(SAW_X - 12, 52, SAW_Z - 2, SAW_X - 9, 57, SAW_Z + 2, PALETTE.ironMid, 'forged_metal');

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  // 5. Hanging Sawdust-Shield Curtains (clothParts = 2 >= 1, pin: 'top')
  const clothParts = isLod1
    ? []
    : [
        {
          position: toLocal(SAW_X, 28, 54.1),
          size: [+(20 * VS).toFixed(4), +(22 * VS).toFixed(4)],
          tint: 0xb59e7a,
          pin: 'top',
          amplitude: 0.018,
          phase: 0.3,
        },
        {
          position: toLocal(90.2, 29, 42),
          size: [+(14 * VS).toFixed(4), +(20 * VS).toFixed(4)],
          rotation: [0, Math.PI * 0.5, 0],
          tint: 0x7d6b56,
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
