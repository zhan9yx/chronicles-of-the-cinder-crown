import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_mch_movable_lead_type_press';

const VS = 0.02; // 0.02 m
const W = 112;
const H = 104;
const D = 68;
const CZ = 34;

const PALETTE = Object.freeze({
  oakDark: 0x452e1c,
  oakMid: 0x69482c,
  oakWarm: 0x8a613c,
  oakLight: 0xab7f54,
  ironDark: 0x22262b,
  ironMid: 0x3c434c,
  ironBright: 0x65707a,
  brassFrame: 0xc99f44,
  leadDark: 0x454b54,
  leadBright: 0x737c8a,
  inkBlack: 0x181a1f,
  leatherBall: 0x5c3624,
  parchmentSheet: 0xe6dec8,
  proofCream: 0xd9cfb6,
});

export const spec = Object.freeze({
  id: entryId,
  name: '活字铅版印架',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c11_mch_movable_lead_type_press_operator',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: 0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
    }),
    Object.freeze({
      id: 'sock_c11_mch_movable_lead_type_press_assistant',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: -0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.04 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'printing_press_station',
    kind: 'station',
    domain: 'printing',
    socket: 'sock_c11_mch_movable_lead_type_press_operator',
    at: [0, 0.92, 0],
  },
  {
    id: 'printed_sheet_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_movable_lead_type_press_assistant',
    at: [0.54, 0.86, 0],
    clearanceM: [0.46, 0.24, 0.42],
    accepts: ['parchment_sheet', 'ink_pot', 'lead_type_tray'],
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

  // 1. Heavy Gutenberg Oak Twin-Cheek Press Frame (x = 16..62, z = 14..54, grounded at gy = 0)
  const PCX = 39;
  const CHEEK_L = 18;
  const CHEEK_R = 56;

  // Grounded heavy floor skids & iron anchor shoes (gy = 0..5)
  for (const cx of [CHEEK_L, CHEEK_R]) {
    g.box(cx - 1, 0, 12, cx + 5, 5, 56, PALETTE.oakDark);
    g.box(cx - 2, 0, 12, cx + 6, 2, 18, PALETTE.ironDark, 'metal');
    g.box(cx - 2, 0, 50, cx + 6, 2, 56, PALETTE.ironDark, 'metal');
    // Massive vertical oak cheek standards rising to cap beam (gy = 5..95)
    g.box(cx, 5, CZ - 4, cx + 4, 95, CZ + 4, PALETTE.oakMid);
    // Angled fore-and-aft knee braces at base (gy = 5..26)
    for (let s = 0; s < 14; s++) {
      g.box(cx + 1, 5 + s, 16 + Math.round(s * 0.9), cx + 3, 7 + s, 18 + Math.round(s * 0.9), PALETTE.oakDark);
      g.box(cx + 1, 5 + s, 50 - Math.round(s * 0.9), cx + 3, 7 + s, 52 - Math.round(s * 0.9), PALETTE.oakDark);
    }
  }
  // Lower structural winter-beam & floor tie-beam
  g.box(CHEEK_L, 8, CZ - 3, CHEEK_R + 4, 13, CZ + 3, PALETTE.oakDark);
  g.box(CHEEK_L, 34, CZ - 4, CHEEK_R + 4, 40, CZ + 4, PALETTE.oakDark);
  // Heavy upper cap headbeam (gy = 86..94) & mid-till guide beam (gy = 68..73)
  g.box(CHEEK_L - 3, 86, CZ - 5, CHEEK_R + 7, 94, CZ + 5, PALETTE.oakDark);
  g.box(CHEEK_L - 2, 68, CZ - 4, CHEEK_R + 6, 73, CZ + 4, PALETTE.oakMid);
  // Forged iron tie-straps clamping headbeam to cheeks
  for (const cx of [CHEEK_L, CHEEK_R]) {
    g.box(cx - 1, 85, CZ - 6, cx + 5, 95, CZ + 6, PALETTE.ironMid, 'metal');
  }

  // 2. Lower Sliding Rail Coffin, Lead-Type Forme Bed & Brass Chase Frame (gy = 40..47)
  // Twin iron-shod slide rails extending front-to-back through press cheeks
  g.box(12, 40, CZ - 11, 64, 42, CZ - 8, PALETTE.oakWarm);
  g.box(12, 40, CZ + 8, 64, 42, CZ + 11, PALETTE.oakWarm);
  g.box(12, 42, CZ - 10, 64, 42, CZ - 9, PALETTE.ironBright, 'metal');
  g.box(12, 42, CZ + 9, 64, 42, CZ + 10, PALETTE.ironBright, 'metal');

  // Sliding oak coffin carriage resting on rails
  g.box(25, 43, CZ - 12, 53, 45, CZ + 12, PALETTE.oakMid);
  // Bright brass chase frame enclosing movable lead type forme
  g.box(26, 45, CZ - 11, 52, 46, CZ - 10, PALETTE.brassFrame, 'metal');
  g.box(26, 45, CZ + 10, 52, 46, CZ + 11, PALETTE.brassFrame, 'metal');
  g.box(26, 45, CZ - 11, 27, 46, CZ + 11, PALETTE.brassFrame, 'metal');
  g.box(51, 45, CZ - 11, 52, 46, CZ + 11, PALETTE.brassFrame, 'metal');
  // Dense rows of movable lead type blocks set inside the chase
  for (let lz = CZ - 9; lz <= CZ + 9; lz += 2) {
    const col = lz % 4 === 0 ? PALETTE.leadBright : PALETTE.leadDark;
    g.box(28, 45, lz, 50, 46, lz, col, 'metal');
  }
  // Rounce crank wheel mounted below the left rail extension
  g.box(14, 34, CZ + 11, 16, 42, CZ + 14, PALETTE.ironDark, 'metal');
  g.box(13, 35, CZ + 14, 17, 37, CZ + 18, PALETTE.oakLight);

  // 3. Heavy Cast-Iron Press Screw, Platen & Long Hardwood Pull-Bar Lever (gy = 54..99)
  for (let sy = 55; sy <= 98; sy++) {
    const col = sy % 2 === 0 ? PALETTE.ironBright : PALETTE.ironDark;
    g.box(PCX - 2, sy, CZ - 2, PCX + 2, sy, CZ + 2, col, 'metal');
  }
  // Heavy iron screw-nut collar below headbeam & brass hose-box guide
  g.box(PCX - 4, 83, CZ - 4, PCX + 4, 86, CZ + 4, PALETTE.ironDark, 'metal');
  g.box(PCX - 3, 64, CZ - 3, PCX + 3, 68, CZ + 3, PALETTE.brassFrame, 'metal');
  // Square iron-bound hardwood platen poised above the lead type bed (gy = 52..55)
  g.box(28, 52, CZ - 10, 50, 54, CZ + 10, PALETTE.oakDark);
  g.box(29, 54, CZ - 9, 49, 55, CZ + 9, PALETTE.ironMid, 'metal');

  // Long Hardwood & Iron Pull-Bar Lever extending forward-right from screw collar (gy = 75..78)
  g.box(PCX - 3, 74, CZ - 3, PCX + 3, 79, CZ + 3, PALETTE.ironDark, 'metal');
  for (let s = 0; s <= 18; s++) {
    const lx = PCX + 3 + Math.round(s * 0.65);
    const lz = CZ + 3 + s;
    const col = s < 7 ? PALETTE.ironBright : PALETTE.oakLight;
    const mat = s < 7 ? 'metal' : undefined;
    g.box(lx - 1, 76, lz - 1, lx + 1, 78, lz + 1, col, mat);
  }
  // Turned oak grip knob at pull-bar tip
  g.box(PCX + 14, 75, CZ + 20, PCX + 18, 79, CZ + 24, PALETTE.oakWarm);

  // 4. Right-Side Inking Ball Stand, Divided Lead-Type Case & Proofing Table (x = 68..102)
  const TX0 = 68;
  const TX1 = 102;
  const TZ0 = 16;
  const TZ1 = 52;
  const TABLE_Y = 43; // 0.86 m

  // Grounded oak proofing table legs & lower paper-ream shelf (gy = 0..TABLE_Y)
  for (const lx of [TX0 + 1, TX1 - 4]) {
    for (const lz of [TZ0 + 1, TZ1 - 4]) {
      g.box(lx, 0, lz, lx + 3, TABLE_Y - 2, lz + 3, PALETTE.oakDark);
      g.box(lx - 1, 0, lz - 1, lx + 4, 2, lz + 4, PALETTE.ironDark, 'metal');
    }
  }
  g.box(TX0 + 2, 13, TZ0 + 2, TX1 - 2, 15, TZ1 - 2, PALETTE.oakMid);
  // Stack of blank parchment reams on lower shelf
  g.box(TX0 + 5, 16, TZ0 + 6, TX1 - 6, 22, TZ1 - 8, PALETTE.parchmentSheet);
  // Solid oak proofing tabletop at y = 41..43 (0.86 m)
  g.box(TX0, TABLE_Y - 2, TZ0, TX1, TABLE_Y, TZ1, PALETTE.oakMid);
  g.box(TX0 + 1, TABLE_Y, TZ0 + 1, TX1 - 1, TABLE_Y, TZ1 - 1, PALETTE.oakLight);

  // Divided angled Lead-Type Sorting Tray (rear half of proofing table)
  g.box(TX0 + 3, TABLE_Y + 1, TZ0 + 3, TX1 - 3, TABLE_Y + 4, TZ0 + 16, PALETTE.oakDark);
  g.clear(TX0 + 5, TABLE_Y + 2, TZ0 + 5, TX1 - 5, TABLE_Y + 5, TZ0 + 14);
  for (let cx = TX0 + 9; cx <= TX1 - 9; cx += 5) {
    g.box(cx, TABLE_Y + 2, TZ0 + 5, cx, TABLE_Y + 4, TZ0 + 14, PALETTE.oakWarm);
  }
  g.box(TX0 + 5, TABLE_Y + 2, TZ0 + 9, TX1 - 5, TABLE_Y + 4, TZ0 + 10, PALETTE.oakWarm);
  // Tiny lead type slugs nestled in tray compartments
  g.box(TX0 + 6, TABLE_Y + 2, TZ0 + 6, TX0 + 8, TABLE_Y + 3, TZ0 + 8, PALETTE.leadBright, 'metal');
  g.box(TX0 + 11, TABLE_Y + 2, TZ0 + 11, TX0 + 13, TABLE_Y + 3, TZ0 + 13, PALETTE.leadDark, 'metal');

  // Pair of Leather-Padded Inking Balls & Iron Ink Pot on front-left corner of proofing table
  g.box(TX0 + 4, TABLE_Y + 1, TZ1 - 10, TX0 + 9, TABLE_Y + 5, TZ1 - 5, PALETTE.ironDark, 'metal');
  g.box(TX0 + 5, TABLE_Y + 5, TZ1 - 9, TX0 + 8, TABLE_Y + 5, TZ1 - 6, PALETTE.inkBlack);
  for (const bx of [TX0 + 14, TX0 + 22]) {
    g.box(bx - 2, TABLE_Y + 1, TZ1 - 9, bx + 2, TABLE_Y + 4, TZ1 - 5, PALETTE.leatherBall);
    g.box(bx - 1, TABLE_Y + 5, TZ1 - 8, bx + 1, TABLE_Y + 8, TZ1 - 6, PALETTE.oakLight);
  }

  // Overhead Proof-Sheet Drying Rack rising from rear of proofing table (gy = 43..84)
  g.box(TX0 + 2, TABLE_Y + 1, TZ0 + 1, TX0 + 4, 84, TZ0 + 3, PALETTE.oakDark);
  g.box(TX1 - 4, TABLE_Y + 1, TZ0 + 1, TX1 - 2, 84, TZ0 + 3, PALETTE.oakDark);
  g.box(TX0 + 1, 80, TZ0 + 1, TX1 - 1, 82, TZ0 + 3, PALETTE.oakLight);

  // 5. Freshly Printed Proof-Sheet Drying Curtains (3 clothParts, all pin: 'top')
  clothRecords.push({ x: TX0 + 10, y: 71, z: TZ0 + 5, w: 0.28, h: 0.42, tint: PALETTE.parchmentSheet });
  clothRecords.push({ x: TX0 + 24, y: 71, z: TZ0 + 5, w: 0.28, h: 0.42, tint: PALETTE.proofCream });
  clothRecords.push({ x: PCX, y: 79, z: CZ - 8, w: 0.36, h: 0.48, tint: PALETTE.parchmentSheet });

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
        phase: idx * 0.6,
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
