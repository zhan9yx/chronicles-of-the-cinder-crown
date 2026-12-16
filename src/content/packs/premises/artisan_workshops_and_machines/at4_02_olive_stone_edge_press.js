import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_mch_olive_stone_edge_press';

const VS = 0.02; // 0.02 m
const W = 128;
const H = 88;
const D = 92;
const CZ = 46;

const PALETTE = Object.freeze({
  graniteDark: 0x52565c,
  graniteMid: 0x737880,
  graniteLight: 0x999fa8,
  limestoneWarm: 0xc2b8a3,
  oakDark: 0x4a3320,
  oakMid: 0x6e4d30,
  oakLight: 0x99704a,
  ironDark: 0x24282e,
  ironMid: 0x3e454f,
  ironBright: 0x66707a,
  terracottaDark: 0x8a432a,
  terracottaWarm: 0xb55d3d,
  terracottaLight: 0xcf7855,
  linenNatural: 0xdfd7c3,
  linenOliveTint: 0xc7c29f,
});

export const spec = Object.freeze({
  id: entryId,
  name: '橄榄石碾油槽',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
  waterBasin: Object.freeze({
    floorY: 0.48,
    rimY: 0.68,
    outlets: Object.freeze(['oil_runoff_channel']),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c11_mch_olive_stone_edge_press_operator',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.86, z: 0.44 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.12 }) }),
    }),
    Object.freeze({
      id: 'sock_c11_mch_olive_stone_edge_press_assistant',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.04 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.86, z: -0.44 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.12 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'olive_mill_station',
    kind: 'station',
    domain: 'oil_pressing',
    socket: 'sock_c11_mch_olive_stone_edge_press_operator',
    at: [0, 0.86, 0],
  },
  {
    id: 'oil_jar_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_olive_stone_edge_press_assistant',
    at: [0.64, 0.64, 0],
    clearanceM: [0.46, 0.34, 0.46],
    accepts: ['olive_basket', 'oil_amphora', 'press_mat'],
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

  // 1. Circular Carved Granite Olive-Crushing Mill Pan (grounded at gy = 0, ZERO liquid voxels!)
  const MCX = 46;
  const PAN_FLOOR = 24; // 0.48 m
  const PAN_RIM = 34;   // 0.68 m
  const R_BASE = 31;
  const R_RIM = 33;
  const R_INNER = 27;

  // Grounded circular granite pedestal (gy = 0..PAN_FLOOR) & hollowed upper mill trough (PAN_FLOOR..PAN_RIM)
  for (let dz = -R_RIM; dz <= R_RIM; dz++) {
    for (let dx = -R_RIM; dx <= R_RIM; dx++) {
      const r2 = dx * dx + dz * dz;
      if (r2 <= R_BASE * R_BASE) {
        const isFlute = r2 >= (R_BASE - 2) * (R_BASE - 2) && (Math.abs(dx) + Math.abs(dz)) % 6 < 2;
        g.box(MCX + dx, 0, CZ + dz, MCX + dx, PAN_FLOOR - 1, CZ + dz, isFlute ? PALETTE.graniteDark : PALETTE.graniteMid);
        g.box(MCX + dx, PAN_FLOOR, CZ + dz, MCX + dx, PAN_FLOOR, CZ + dz, PALETTE.graniteLight);
      }
      if (r2 <= R_RIM * R_RIM && r2 >= R_INNER * R_INNER) {
        g.box(MCX + dx, PAN_FLOOR + 1, CZ + dz, MCX + dx, PAN_RIM - 1, CZ + dz, PALETTE.graniteMid);
        g.box(MCX + dx, PAN_RIM, CZ + dz, MCX + dx, PAN_RIM, CZ + dz, PALETTE.graniteLight);
      }
    }
  }
  // Carved granite oil runoff channel spout (oil_runoff_channel) protruding toward +X amphora stand
  g.box(MCX + R_INNER - 2, PAN_FLOOR - 1, CZ - 3, MCX + R_RIM + 10, PAN_FLOOR + 4, CZ + 3, PALETTE.graniteLight);
  g.clear(MCX + R_INNER - 2, PAN_FLOOR + 1, CZ - 1, MCX + R_RIM + 11, PAN_RIM + 1, CZ + 1);

  // 2. Central Iron-Bound Timber Pivot Post, Vertical Edge-Runner Millstone & Pushing Sweep-Arm
  // Central stone boss (r = 7, gy = PAN_FLOOR..PAN_RIM)
  for (let dz = -7; dz <= 7; dz++) {
    for (let dx = -7; dx <= 7; dx++) {
      if (dx * dx + dz * dz <= 49) {
        g.box(MCX + dx, PAN_FLOOR + 1, CZ + dz, MCX + dx, PAN_RIM, CZ + dz, PALETTE.graniteDark);
      }
    }
  }
  // Vertical iron-bound oak pivot post (gy = PAN_RIM..78)
  g.box(MCX - 3, PAN_RIM, CZ - 3, MCX + 3, 76, CZ + 3, PALETTE.oakDark);
  for (const cy of [PAN_RIM + 2, 54, 72]) {
    g.box(MCX - 4, cy, CZ - 4, MCX + 4, cy + 2, CZ + 4, PALETTE.ironDark, 'metal');
  }
  g.box(MCX - 2, 77, CZ - 2, MCX + 2, 80, CZ + 2, PALETTE.ironBright, 'metal');

  // Horizontal oak axle & long outward-extending pushing sweep-arm (x = 4..50, y = 44..47)
  const WHEEL_Y = 45;
  const WHEEL_X0 = 26;
  const WHEEL_X1 = 34;
  g.box(4, WHEEL_Y - 1, CZ - 2, MCX + 4, WHEEL_Y + 2, CZ + 2, PALETTE.oakMid);
  // Sweeping vertical grip handle at outer tip of pushing arm (x = 4..7)
  g.box(4, WHEEL_Y - 5, CZ - 2, 7, WHEEL_Y + 9, CZ + 2, PALETTE.oakLight);
  g.box(4, WHEEL_Y - 1, CZ - 3, 8, WHEEL_Y + 2, CZ + 3, PALETTE.ironMid, 'metal');
  // Diagonal timber brace from upper pivot post down to sweep-arm
  for (let s = 0; s <= 18; s++) {
    const bx = MCX - 3 - s;
    const by = 68 - Math.round(s * 1.1);
    g.box(bx, by, CZ - 1, bx + 1, by + 2, CZ + 1, PALETTE.oakDark);
  }

  // Single Large Vertical Granite Edge-Runner Millstone Wheel (x = 26..34, R = 19, centered at y = 45)
  const WR = 19;
  for (let dy = -WR; dy <= WR; dy++) {
    for (let dz = -WR; dz <= WR; dz++) {
      const r2 = dy * dy + dz * dz;
      if (r2 <= WR * WR) {
        const isEdge = r2 >= (WR - 2) * (WR - 2);
        const col = isEdge && (Math.abs(dy + dz) % 4 === 0)
          ? PALETTE.graniteDark
          : isEdge
            ? PALETTE.graniteLight
            : PALETTE.graniteMid;
        g.box(WHEEL_X0, WHEEL_Y + dy, CZ + dz, WHEEL_X1, WHEEL_Y + dy, CZ + dz, col);
      }
    }
  }
  // Iron hub washers & linchpin securing the edge-runner millstone
  g.box(WHEEL_X0 - 2, WHEEL_Y - 4, CZ - 4, WHEEL_X0 - 1, WHEEL_Y + 4, CZ + 4, PALETTE.ironDark, 'metal');
  g.box(WHEEL_X1 + 1, WHEEL_Y - 4, CZ - 4, WHEEL_X1 + 2, WHEEL_Y + 4, CZ + 4, PALETTE.ironDark, 'metal');

  // 3. Right-Side Terracotta Twin-Handled Oil Amphora Stand & Filtering Cloth Rack (x = 86..118)
  const SX0 = 86;
  const SX1 = 118;
  const SZ0 = 26;
  const SZ1 = 66;
  const STAND_Y = 32; // 0.64 m

  // Grounded limestone & oak amphora stand (gy = 0..STAND_Y)
  for (const lx of [SX0 + 1, SX1 - 5]) {
    for (const lz of [SZ0 + 1, SZ1 - 5]) {
      g.box(lx, 0, lz, lx + 4, STAND_Y - 3, lz + 4, PALETTE.limestoneWarm);
      g.box(lx - 1, 0, lz - 1, lx + 5, 2, lz + 5, PALETTE.graniteDark);
    }
  }
  g.box(SX0 + 2, 10, SZ0 + 2, SX1 - 2, 12, SZ1 - 2, PALETTE.oakDark);
  g.box(SX0, STAND_Y - 3, SZ0, SX1, STAND_Y, SZ1, PALETTE.limestoneWarm);

  // Mediterranean Terracotta Twin-Handled Oil Amphora positioned beneath oil_runoff_channel
  const AX = SX0 + 7;
  const AZ = CZ;
  for (let ay = 0; ay <= 20; ay++) {
    const r = ay < 4 ? 3 : ay < 12 ? 5 : ay < 16 ? 4 : ay < 19 ? 2 : 3;
    const col = ay % 5 === 0 ? PALETTE.terracottaDark : ay > 12 ? PALETTE.terracottaLight : PALETTE.terracottaWarm;
    g.box(AX - r, STAND_Y + 1 + ay, AZ - r, AX + r, STAND_Y + 1 + ay, AZ + r, col);
  }
  // Hollow amphora mouth & twin arched terracotta handles
  g.clear(AX - 1, STAND_Y + 18, AZ - 1, AX + 1, STAND_Y + 22, AZ + 1);
  for (const dz of [-1, 1]) {
    g.box(AX - 1, STAND_Y + 12, AZ + dz * 5, AX + 1, STAND_Y + 19, AZ + dz * 6, PALETTE.terracottaDark);
    g.box(AX - 1, STAND_Y + 18, AZ + dz * 3, AX + 1, STAND_Y + 19, AZ + dz * 5, PALETTE.terracottaDark);
  }

  // Timber filter-cloth drying rack rising from rear edge of amphora stand (gy = STAND_Y..68)
  g.box(SX0 + 3, STAND_Y + 1, SZ0 + 2, SX0 + 5, 68, SZ0 + 4, PALETTE.oakDark);
  g.box(SX1 - 5, STAND_Y + 1, SZ0 + 2, SX1 - 3, 68, SZ0 + 4, PALETTE.oakDark);
  g.box(SX0 + 2, 65, SZ0 + 2, SX1 - 2, 67, SZ0 + 4, PALETTE.oakLight);

  // 4. Oil-Filtering Linen Cloths (3 clothParts, all pin: 'top')
  clothRecords.push({ x: SX0 + 10, y: 57, z: SZ0 + 6, w: 0.28, h: 0.42, tint: PALETTE.linenNatural });
  clothRecords.push({ x: SX1 - 10, y: 57, z: SZ0 + 6, w: 0.28, h: 0.42, tint: PALETTE.linenOliveTint });
  clothRecords.push({ x: MCX + 16, y: 24, z: CZ + 34, w: 0.34, h: 0.36, tint: PALETTE.linenNatural });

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
        phase: idx * 0.55,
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
