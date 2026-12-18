import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c4_mf_furn_copper_gourd_alembic_still';

const VS = 0.02; // 0.02 m (within furnishing ceiling)
const W = 86;
const H = 90;
const D = 48;

const PALETTE = Object.freeze({
  cypressDark: 0x2e2924,
  cypressMid: 0x463d34,
  cypressWarm: 0x635547,
  stoneDark: 0x3d4247,
  stoneMid: 0x596066,
  sootChar: 0x222426,
  copperDark: 0x7d3622,
  copperMid: 0xb55336,
  copperBright: 0xd97352,
  ironHoop: 0x2b3036,
  herbSage: 0x4f754d,
  herbMoss: 0x729659,
  ceramicPlum: 0x3b2640,
  ceramicGlow: 0x5e3c66,
  gauzeCream: 0xe0d9c5,
  herbCloth: 0x6b7a52,
});

export const spec = Object.freeze({
  id: entryId,
  name: '紫铜葫芦曲颈百草精油蒸馏台',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
  waterBasin: Object.freeze({
    floorY: 0.86,
    rimY: 1.24,
    outlets: Object.freeze(['condenser_coil_drain']),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'c4_mf_furn_copper_gourd_alembic_still_sock_interact',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'alembic_distill_station',
    kind: 'station',
    domain: 'herbal_distillation',
    socket: 'c4_mf_furn_copper_gourd_alembic_still_sock_interact',
    at: [0, 0.88, 0],
  },
  {
    id: 'essential_oil_surface',
    kind: 'surface',
    socket: 'c4_mf_furn_copper_gourd_alembic_still_sock_interact',
    at: [0.46, 0.84, 0],
    clearanceM: [0.44, 0.28, 0.4],
    accepts: ['herb_bundle', 'oil_phial', 'spore_jar', 'copper_funnel', 'herb', 'potion_bottle', 'potion_vial', 'apothecary_jar', 'flask'],
  }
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

  // 1. Dark Moisture-Proof Cypress Workbench Frame & Lower Herb Shelf (gy = 0..42, x = 11..75, z = 10..38)
  // Six sturdy cypress legs strictly grounded at gy = 0..40
  for (const lx of [12, 43, 72]) {
    for (const lz of [11, 35]) {
      g.box(lx, 0, lz, lx + 2, 2, lz + 2, PALETTE.cypressDark);
      g.box(lx, 3, lz, lx + 2, 39, lz + 2, PALETTE.cypressMid);
    }
    // Lower side cross-stretchers (y = 8..10)
    g.box(lx, 8, 13, lx + 2, 10, 35, PALETTE.cypressDark);
  }
  // Long front & rear apron beams + lower slatted herb-storage shelf (y = 11..13)
  g.box(12, 36, 11, 74, 39, 13, PALETTE.cypressDark);
  g.box(12, 36, 35, 74, 39, 37, PALETTE.cypressDark);
  g.box(13, 11, 13, 73, 12, 35, PALETTE.cypressWarm);

  // Stored dried herb crates & dark-plum ceramic oil jugs on lower shelf (y = 13..24)
  g.box(17, 13, 17, 30, 20, 31, PALETTE.cypressDark);
  g.box(18, 18, 18, 29, 21, 30, PALETTE.herbSage);
  g.box(20, 21, 20, 27, 22, 28, PALETTE.herbMoss);
  for (const jx of [50, 58, 66]) {
    g.box(jx - 2, 13, 20, jx + 2, 21, 24, PALETTE.ceramicPlum);
    g.box(jx - 1, 22, 21, jx + 1, 24, 23, PALETTE.ceramicGlow);
  }

  // Thick moisture-proof cypress workbench top slab (y = 40..42 = 0.84 m, matching essential_oil_surface)
  g.box(11, 40, 10, 75, 42, 38, PALETTE.cypressMid);
  g.box(11, 42, 10, 75, 42, 11, PALETTE.cypressDark);
  g.box(11, 42, 37, 75, 42, 38, PALETTE.cypressDark);

  // 2. Low Masonry Heater Base with Empty Firebox Chamber (left side: x = 14..32, z = 14..32, gy = 42..53)
  const STILL_X = 23;
  const STILL_Z = 23;
  for (let y = 43; y <= 53; y++) {
    const col = y % 3 === 0 ? PALETTE.stoneDark : PALETTE.stoneMid;
    for (let dz = -9; dz <= 9; dz++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= 9.2) {
          g.set(STILL_X + dx, y, STILL_Z + dz, col);
        }
      }
    }
  }
  // Hollow out empty heater firebox chamber & open front stoking mouth (ZERO fire/ember voxels!)
  for (let y = 44; y <= 51; y++) {
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx, dz) <= 5.4) {
          g.clear(STILL_X + dx, y, STILL_Z + dz, STILL_X + dx, y, STILL_Z + dz);
        }
      }
    }
  }
  // Front arched stoking opening facing +z (z = 27..33, y = 44..50)
  g.clear(STILL_X - 3, 44, STILL_Z + 4, STILL_X + 3, 49, STILL_Z + 10);
  g.clear(STILL_X - 2, 50, STILL_Z + 4, STILL_X + 2, 50, STILL_Z + 10);
  // Soot-darkened inner firebox floor & iron stoking door trim
  g.box(STILL_X - 4, 43, STILL_Z - 4, STILL_X + 4, 43, STILL_Z + 6, PALETTE.sootChar);
  g.box(STILL_X - 4, 44, STILL_Z + 8, STILL_X - 4, 50, STILL_Z + 9, PALETTE.ironHoop, 'metal');
  g.box(STILL_X + 4, 44, STILL_Z + 8, STILL_X + 4, 50, STILL_Z + 9, PALETTE.ironHoop, 'metal');
  g.box(STILL_X - 4, 51, STILL_Z + 8, STILL_X + 4, 51, STILL_Z + 9, PALETTE.ironHoop, 'metal');

  // 3. Bulbous Gourd-Shaped Red-Copper Alembic Still & Curved Swan-Neck Vapor Pipe (gy = 53..86)
  // Double-bulb gourd profile: lower boiling belly (y=53..68), constricted waist (y=69..72), upper helmet dome (y=73..82)
  for (let y = 53; y <= 82; y++) {
    let r = 0;
    if (y <= 68) {
      const ny = (y - 60) / 8.5;
      r = Math.max(4.6, 8.6 - ny * ny * 3.8);
    } else if (y <= 72) {
      r = 4.5 + Math.abs(y - 70.5) * 0.4;
    } else {
      const ny = (y - 76.5) / 6.0;
      r = Math.max(2.0, 6.2 - ny * ny * 4.4);
    }
    const isBand = y === 54 || y === 69 || y === 72 || y === 76;
    const col = isBand
      ? PALETTE.copperBright
      : y <= 57
        ? PALETTE.copperDark
        : PALETTE.copperMid;
    const rCeil = Math.ceil(r);
    for (let dz = -rCeil; dz <= rCeil; dz++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(STILL_X + dx, y, STILL_Z + dz, col, 'metal');
        }
      }
    }
  }
  // Curved copper swan-neck vapor pipe arching gracefully from alembic crown (23, 82, 23) to condenser top (46, 63, 21)
  const COND_X = 46;
  const COND_Z = 21;
  for (let step = 0; step <= 26; step++) {
    const t = step / 26;
    const px = Math.round(STILL_X + (COND_X - STILL_X) * t);
    const py = Math.round(82 + Math.sin(t * Math.PI) * 7 - t * 20);
    const pz = Math.round(STILL_Z + (COND_Z - STILL_Z) * t);
    g.box(px - 1, py - 1, pz - 1, px + 1, py + 1, pz + 1, step % 4 === 0 ? PALETTE.copperBright : PALETTE.copperMid, 'metal');
  }

  // 4. Hollow Wooden-Hooped Condenser Barrel (floorY = 0.86 m / gy = 43, rimY = 1.24 m / gy = 62, ZERO water!)
  for (let y = 43; y <= 62; y++) {
    const isHoop = y === 46 || y === 53 || y === 60;
    const col = isHoop ? PALETTE.ironHoop : y % 3 === 0 ? PALETTE.cypressDark : PALETTE.cypressWarm;
    const mat = isHoop ? 'metal' : undefined;
    for (let dz = -7; dz <= 7; dz++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= 7.2 && (y === 43 || d >= 5.5)) {
          g.set(COND_X + dx, y, COND_Z + dz, col, mat);
        }
      }
    }
  }
  // Helical fine copper cooling coil winding inside the empty hollowed condenser barrel (y = 45..61, ZERO static water!)
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const angle = t * Math.PI * 6;
    const cx = COND_X + Math.round(Math.cos(angle) * 3.4);
    const cz = COND_Z + Math.round(Math.sin(angle) * 3.4);
    const cy = 61 - Math.round(t * 15);
    g.set(cx, cy, cz, PALETTE.copperBright, 'metal');
    g.set(cx, cy, cz + 1, PALETTE.copperMid, 'metal');
  }
  // Copper essential-oil drip spout exiting lower right of condenser barrel (condenser_coil_drain)
  g.box(COND_X + 6, 46, COND_Z, COND_X + 10, 47, COND_Z + 1, PALETTE.copperBright, 'metal');
  g.box(COND_X + 10, 45, COND_Z, COND_X + 10, 46, COND_Z + 1, PALETTE.copperBright, 'metal');

  // 5. Right Workbench Surface Accents: Rear Herb Drying Sieve & Dark-Violet Ceramic Bottles
  // Keep central right surface (x = 56..74, z = 19..35) clean for essential_oil_surface clearance!
  // Woven cypress herb drying sieve tucked along rear-right edge (x = 56..70, z = 11..16, y = 43..45)
  g.box(56, 43, 11, 70, 45, 16, PALETTE.cypressWarm);
  g.box(57, 44, 12, 69, 44, 15, PALETTE.herbSage);
  g.box(59, 45, 13, 66, 45, 14, PALETTE.herbMoss);
  // Two dark-violet ceramic oil bottles parked at far back-right corner (x = 71..74, z = 12..16)
  g.box(71, 43, 12, 74, 48, 15, PALETTE.ceramicPlum);
  g.box(72, 49, 13, 73, 51, 14, PALETTE.ceramicGlow);

  // 6. Side Wooden Hanging Rails & Filtration Gauze / Herb-Bundle Cloths (3 clothParts, all pin: 'top')
  g.box(8, 36, 16, 11, 37, 32, PALETTE.cypressWarm);
  g.box(75, 36, 18, 77, 37, 30, PALETTE.cypressWarm);
  clothRecords.push({ x: 9, y: 30, z: 20, w: 0.18, h: 0.3, tint: PALETTE.gauzeCream });
  clothRecords.push({ x: 9, y: 30, z: 28, w: 0.18, h: 0.28, tint: PALETTE.herbCloth });
  clothRecords.push({ x: 77, y: 30, z: 24, w: 0.16, h: 0.28, tint: PALETTE.gauzeCream });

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
        amplitude: 0.025,
        phase: idx * 0.62,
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
