import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_mch_bamboo_screen_paper_vat';

const VS = 0.02; // 0.02 m
const W = 104;
const H = 86;
const D = 64;
const CZ = 32;

const PALETTE = Object.freeze({
  cedarDark: 0x523722,
  cedarMid: 0x734e31,
  cedarWarm: 0x916742,
  oakDark: 0x45301f,
  oakLight: 0xa67c52,
  bambooMid: 0xbfa35a,
  bambooLight: 0xd9c27e,
  bambooGreen: 0x7a8a4b,
  ironDark: 0x262a2e,
  ironMid: 0x3e454c,
  ironBright: 0x68727a,
  stoneDark: 0x5c6166,
  stoneMid: 0x7e858c,
  stoneLight: 0xa2abb3,
  feltCream: 0xded6c3,
  feltOat: 0xc9bea6,
  feltDamp: 0xb3a892,
});

export const spec = Object.freeze({
  id: entryId,
  name: '竹帘抄纸压槽',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
  waterBasin: Object.freeze({
    floorY: 0.56,
    rimY: 0.88,
    outlets: Object.freeze(['drain_plug_side']),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c11_mch_bamboo_screen_paper_vat_operator',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.86, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }) }),
    }),
    Object.freeze({
      id: 'sock_c11_mch_bamboo_screen_paper_vat_assistant',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.86, z: -0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.0 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'papermaking_station',
    kind: 'station',
    domain: 'papermaking',
    socket: 'sock_c11_mch_bamboo_screen_paper_vat_operator',
    at: [0, 0.88, 0],
  },
  {
    id: 'wet_sheet_press_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_bamboo_screen_paper_vat_assistant',
    at: [0.58, 0.84, 0],
    clearanceM: [0.46, 0.28, 0.52],
    accepts: ['pulp_fiber', 'bamboo_screen', 'wet_paper_stack', 'parchment', 'parchment_sheet', 'tray', 'scroll'],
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

  // 1. Iron-Hooped Heavy Cedar Papermaking Vat (x = 12..62, z = 12..52, grounded at gy = 0)
  const VX0 = 12;
  const VX1 = 62;
  const VZ0 = 12;
  const VZ1 = 52;
  const VAT_BASE = 24;
  const VAT_FLOOR = 28; // 0.56 m
  const VAT_RIM = 44;   // 0.88 m

  // Four stout oak trestle legs & lower mortised stretcher rails grounded at gy = 0
  for (const lx of [VX0 + 2, VX1 - 6]) {
    for (const lz of [VZ0 + 2, VZ1 - 6]) {
      g.box(lx, 0, lz, lx + 4, VAT_BASE, lz + 4, PALETTE.oakDark, 'timber');
      // Iron foot shoes at gy = 0..2
      g.box(lx - 1, 0, lz - 1, lx + 5, 2, lz + 5, PALETTE.ironDark, 'forged_metal');
    }
  }
  // Longitudinal and transverse lower stretchers
  g.box(VX0 + 4, 8, VZ0 + 3, VX1 - 4, 11, VZ0 + 5, PALETTE.cedarDark, 'timber');
  g.box(VX0 + 4, 8, VZ1 - 5, VX1 - 4, 11, VZ1 - 3, PALETTE.cedarDark, 'timber');
  g.box(VX0 + 3, 8, VZ0 + 4, VX0 + 5, 11, VZ1 - 4, PALETTE.cedarDark, 'timber');
  g.box(VX1 - 5, 8, VZ0 + 4, VX1 - 3, 11, VZ1 - 4, PALETTE.cedarDark, 'timber');

  // Thick timber vat body (y = VAT_BASE..VAT_RIM) with carved hollow dry cavity (ZERO water voxels!)
  g.box(VX0, VAT_BASE, VZ0, VX1, VAT_RIM, VZ1, PALETTE.cedarMid, 'timber');
  // Subtle vertical stave banding on exterior walls
  for (let sx = VX0 + 4; sx <= VX1 - 4; sx += 6) {
    g.box(sx, VAT_BASE + 1, VZ0, sx + 1, VAT_RIM - 1, VZ0, PALETTE.cedarDark, 'timber');
    g.box(sx, VAT_BASE + 1, VZ1, sx + 1, VAT_RIM - 1, VZ1, PALETTE.cedarDark, 'timber');
  }
  // Hollow dry vat interior down to VAT_FLOOR (0.56 m)
  g.clear(VX0 + 4, VAT_FLOOR, VZ0 + 4, VX1 - 4, VAT_RIM + 1, VZ1 - 4);
  // Smooth beveled vat rim lip
  g.box(VX0 - 1, VAT_RIM - 1, VZ0 - 1, VX1 + 1, VAT_RIM, VZ0 + 3, PALETTE.cedarWarm, 'endgrain');
  g.box(VX0 - 1, VAT_RIM - 1, VZ1 - 3, VX1 + 1, VAT_RIM, VZ1 + 1, PALETTE.cedarWarm, 'endgrain');
  g.box(VX0 - 1, VAT_RIM - 1, VZ0 - 1, VX0 + 3, VAT_RIM, VZ1 + 1, PALETTE.cedarWarm, 'endgrain');
  g.box(VX1 - 3, VAT_RIM - 1, VZ0 - 1, VX1 + 1, VAT_RIM, VZ1 + 1, PALETTE.cedarWarm, 'endgrain');

  // Twin forged-iron tension hoops around the vat exterior
  for (const hy of [28, 39]) {
    g.box(VX0 - 1, hy, VZ0 - 1, VX1 + 1, hy + 1, VZ0, PALETTE.ironDark, 'forged_metal');
    g.box(VX0 - 1, hy, VZ1, VX1 + 1, hy + 1, VZ1 + 1, PALETTE.ironDark, 'forged_metal');
    g.box(VX0 - 1, hy, VZ0 - 1, VX0, hy + 1, VZ1 + 1, PALETTE.ironDark, 'forged_metal');
    g.box(VX1, hy, VZ0 - 1, VX1 + 1, hy + 1, VZ1 + 1, PALETTE.ironDark, 'forged_metal');
  }
  // Side drain plug outlet (drain_plug_side) on left vat wall at VAT_FLOOR
  g.box(VX0 - 4, VAT_FLOOR, CZ - 2, VX0, VAT_FLOOR + 3, CZ + 2, PALETTE.ironMid, 'forged_metal');
  g.box(VX0 - 6, VAT_FLOOR + 1, CZ - 1, VX0 - 4, VAT_FLOOR + 2, CZ + 1, PALETTE.oakLight, 'timber');

  // 2. Elevated Overhead Bamboo-Screen Dipping Frame & Slide Rails
  // Twin upright wooden standards at left & right ends of vat
  for (const px of [VX0 + 1, VX1 - 3]) {
    g.box(px, VAT_RIM + 1, CZ - 2, px + 2, 68, CZ + 2, PALETTE.cedarDark, 'timber');
    g.box(px - 1, 66, CZ - 3, px + 3, 68, CZ + 3, PALETTE.ironMid, 'forged_metal');
  }
  // Upper overhead felt-draping crossbar beam
  g.box(VX0 - 1, 66, CZ - 1, VX1 + 1, 68, CZ + 1, PALETTE.cedarWarm, 'timber');
  // Twin horizontal slide rails spanning across the vat rim
  g.box(VX0, VAT_RIM + 1, VZ0 + 6, VX1, VAT_RIM + 2, VZ0 + 8, PALETTE.oakLight, 'timber');
  g.box(VX0, VAT_RIM + 1, VZ1 - 8, VX1, VAT_RIM + 2, VZ1 - 6, PALETTE.oakLight, 'timber');

  // Removable Bamboo-Screen Deckle Frame resting on the slide rails (x = 22..52, z = 19..45)
  const BX0 = 22;
  const BX1 = 52;
  const BZ0 = 19;
  const BZ1 = 45;
  const BY = VAT_RIM + 3;
  // Bamboo outer frame & handles
  g.box(BX0, BY, BZ0, BX1, BY + 1, BZ0 + 2, PALETTE.bambooGreen, 'timber');
  g.box(BX0, BY, BZ1 - 2, BX1, BY + 1, BZ1, PALETTE.bambooGreen, 'timber');
  g.box(BX0, BY, BZ0, BX0 + 2, BY + 1, BZ1, PALETTE.bambooGreen, 'timber');
  g.box(BX1 - 2, BY, BZ0, BX1, BY + 1, BZ1, PALETTE.bambooGreen, 'timber');
  // Fine slatted bamboo screen mesh (alternating open slits)
  for (let bz = BZ0 + 3; bz <= BZ1 - 3; bz += 2) {
    const col = bz % 4 === 0 ? PALETTE.bambooLight : PALETTE.bambooMid;
    g.box(BX0 + 2, BY, bz, BX1 - 2, BY, bz, col, 'thatch');
  }
  // Bamboo cross-ribs underneath screen
  for (const rx of [BX0 + 9, BX0 + 15, BX0 + 21]) {
    g.box(rx, BY - 1, BZ0 + 2, rx, BY - 1, BZ1 - 2, PALETTE.bambooMid, 'thatch');
  }

  // 3. Right-Side Screw-Rod Timber Paper Press & Dressed Pressing Stone (x = 66..96, z = 16..48)
  const PX0 = 66;
  const PX1 = 96;
  const PZ0 = 16;
  const PZ1 = 48;
  const PCX = 81;
  const BED_Y = 42; // 0.84 m surface

  // Grounded heavy timber press stand (gy = 0..BED_Y)
  for (const lx of [PX0 + 1, PX1 - 5]) {
    for (const lz of [PZ0 + 1, PZ1 - 5]) {
      g.box(lx, 0, lz, lx + 4, BED_Y - 3, lz + 4, PALETTE.oakDark, 'timber');
      g.box(lx - 1, 0, lz - 1, lx + 5, 2, lz + 5, PALETTE.ironDark, 'forged_metal');
    }
  }
  // Lower press shelf / slotted runoff tray
  g.box(PX0 + 2, 12, PZ0 + 2, PX1 - 2, 14, PZ1 - 2, PALETTE.cedarDark, 'timber');
  // Thick oak press table bed (y = 39..BED_Y)
  g.box(PX0, BED_Y - 3, PZ0, PX1, BED_Y, PZ1, PALETTE.cedarMid, 'timber');
  g.box(PX0 + 1, BED_Y, PZ0 + 1, PX1 - 1, BED_Y, PZ1 - 1, PALETTE.oakLight, 'endgrain');

  // Twin vertical press portal uprights & heavy mortised headbeam (y = BED_Y..76)
  g.box(PX0 + 1, BED_Y + 1, CZ - 3, PX0 + 5, 76, CZ + 3, PALETTE.oakDark, 'timber');
  g.box(PX1 - 5, BED_Y + 1, CZ - 3, PX1 - 1, 76, CZ + 3, PALETTE.oakDark, 'timber');
  g.box(PX0 - 1, 71, CZ - 4, PX1 + 1, 76, CZ + 4, PALETTE.cedarDark, 'timber');
  // Iron reinforcement brackets at headbeam joints
  g.box(PX0, 70, CZ - 4, PX0 + 6, 72, CZ + 4, PALETTE.ironMid, 'forged_metal');
  g.box(PX1 - 6, 70, CZ - 4, PX1, 72, CZ + 4, PALETTE.ironMid, 'forged_metal');

  // Vertical threaded hardwood screw-rod & iron turning lever (y = 54..82)
  for (let sy = 54; sy <= 81; sy++) {
    const col = sy % 2 === 0 ? PALETTE.oakLight : PALETTE.cedarDark;
    g.box(PCX - 2, sy, CZ - 2, PCX + 2, sy, CZ + 2, col, 'timber');
  }
  // Iron cap & turning cross-handle bar at top of screw
  g.box(PCX - 3, 78, CZ - 3, PCX + 3, 80, CZ + 3, PALETTE.ironDark, 'forged_metal');
  g.box(PCX - 11, 79, CZ - 1, PCX + 11, 80, CZ + 1, PALETTE.ironBright, 'iron');

  // Dressed Granite Pressing Stone block suspended under screw platen (y = 50..55)
  g.box(PCX - 9, 49, CZ - 9, PCX + 9, 50, CZ + 9, PALETTE.cedarWarm, 'timber');
  g.box(PCX - 8, 51, CZ - 8, PCX + 8, 55, CZ + 8, PALETTE.stoneMid, 'ashlar');
  g.box(PCX - 7, 55, CZ - 7, PCX + 7, 56, CZ + 7, PALETTE.stoneLight, 'ashlar');
  // Iron lifting rings on pressing stone sides
  g.box(PCX - 9, 52, CZ - 1, PCX - 8, 54, CZ + 1, PALETTE.ironDark, 'forged_metal');
  g.box(PCX + 8, 52, CZ - 1, PCX + 9, 54, CZ + 1, PALETTE.ironDark, 'forged_metal');

  // 4. Pulp-Filtering Wool Felt Curtains (3 clothParts, all pin: 'top', flush on supports)
  // Upper crossbar spans z = CZ-1..CZ+1, y = 66..68 -> hang cloths flush at z = CZ+1 / CZ-1
  clothRecords.push({ x: 26, y: 56, z: CZ + 1.05, w: 0.34, h: 0.42, tint: PALETTE.feltCream });
  clothRecords.push({ x: 48, y: 56, z: CZ - 1.05, w: 0.34, h: 0.42, tint: PALETTE.feltOat });
  // Front wooden hanging rail cleat bolted flush to vat rim lip (VZ1 = 52, VAT_RIM = 44)
  g.box(25, VAT_RIM - 2, VZ1 + 1, 49, VAT_RIM - 1, VZ1 + 2, PALETTE.oakLight, 'timber');
  clothRecords.push({ x: 37, y: 33.5, z: VZ1 + 2.05, w: 0.46, h: 0.38, tint: PALETTE.feltDamp });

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
        phase: idx * 0.58,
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
