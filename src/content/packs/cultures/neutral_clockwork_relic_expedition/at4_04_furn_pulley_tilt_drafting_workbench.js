import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c3_cw_furn_pulley_tilt_drafting_workbench';

const VS = 0.02; // 0.02 m (within furnishing ceiling)
const W = 84;
const H = 88;
const D = 54;
const CX = 40;

const PALETTE = Object.freeze({
  castIronDark: 0x252a30,
  castIronMid: 0x3d454f,
  brassWarm: 0xc99c3e,
  brassBright: 0xe3bc5c,
  walnutDark: 0x4a311e,
  walnutMid: 0x6e4b2e,
  mapleBoard: 0xc9a36f,
  mapleLight: 0xdcb988,
  blueprintBlue: 0x2c5282,
  paperCream: 0xe8dfc8,
  canvasDust: 0xb5a68c,
  clothIndigo: 0x344966,
  lampWarm: 0xffe08a,
});

export const spec = Object.freeze({
  id: entryId,
  name: '考工滑轮可调倾角绘图大工台',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'c3_cw_furn_pulley_tilt_drafting_workbench_sock_draft',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.94, z: 0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'drafting_workbench_station',
    kind: 'station',
    domain: 'engineering_drafting',
    socket: 'c3_cw_furn_pulley_tilt_drafting_workbench_sock_draft',
    at: [0, 0.94, 0],
  },
  {
    id: 'blueprint_board_surface',
    kind: 'surface',
    socket: 'c3_cw_furn_pulley_tilt_drafting_workbench_sock_draft',
    at: [0, 0.98, 0],
    clearanceM: [0.84, 0.28, 0.52],
    accepts: ['blueprint_scroll', 'brass_calipers', 'ink_bottle', 'drafting_square'],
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

  // 1. Heavy Cast-Iron A-Frame Legs, Bolted Grounded Feet & Footrest Bar (gy = 0..43)
  for (const lx of [19, 59]) {
    // Wide bolted cast-iron base skids strictly grounded at gy = 0..2
    g.box(lx - 2, 0, 12, lx + 2, 2, 41, PALETTE.castIronDark, 'metal');
    g.box(lx - 3, 0, 12, lx + 3, 1, 16, PALETTE.castIronMid, 'metal');
    g.box(lx - 3, 0, 37, lx + 3, 1, 41, PALETTE.castIronMid, 'metal');

    // Slanted front & rear A-frame cast-iron struts converging at pivot hub (y = 40..43, z = 25..28)
    for (let y = 3; y <= 41; y++) {
      const t = (y - 3) / 38;
      const zFront = Math.round(39 - t * 12);
      const zRear = Math.round(14 + t * 11);
      g.box(lx - 1, y, zFront - 1, lx + 1, y, zFront + 1, PALETTE.castIronDark, 'metal');
      g.box(lx - 1, y, zRear - 1, lx + 1, y, zRear + 1, PALETTE.castIronDark, 'metal');
    }
    // Mid-height A-frame horizontal web brace & pivot trunnion block
    g.box(lx - 1, 21, 18, lx + 1, 23, 35, PALETTE.castIronMid, 'metal');
    g.box(lx - 2, 40, 23, lx + 2, 44, 30, PALETTE.castIronMid, 'metal');
    g.box(lx - 3, 41, 25, lx + 3, 43, 28, PALETTE.brassWarm, 'metal');
  }
  // Front walnut & brass footrest crossbar (y = 9..11, z = 36..38)
  g.box(21, 9, 36, 57, 11, 38, PALETTE.walnutMid);
  g.box(21, 10, 38, 57, 11, 38, PALETTE.brassWarm, 'metal');
  // Rear cast-iron structural tie-beam (y = 14..16, z = 14..16)
  g.box(21, 14, 14, 57, 16, 16, PALETTE.castIronDark, 'metal');

  // Under-table walnut drafting tool drawer slung between A-frames (y = 33..38, z = 20..33)
  g.box(22, 33, 20, 56, 38, 33, PALETTE.walnutDark);
  g.box(24, 34, 33, 38, 37, 34, PALETTE.walnutMid);
  g.box(40, 34, 33, 54, 37, 34, PALETTE.walnutMid);
  g.box(29, 35, 34, 33, 36, 35, PALETTE.brassBright, 'metal');
  g.box(45, 35, 34, 49, 36, 35, PALETTE.brassBright, 'metal');

  // 2. Rear Brass Counterweight Pulley Gantry & Left-Side Ratchet Tilt Handwheel
  for (const mx of [21, 57]) {
    // Vertical cast-iron counterweight guide columns grounded at gy = 0..76
    g.box(mx - 1, 0, 9, mx + 1, 76, 11, PALETTE.castIronDark, 'metal');
    g.box(mx - 2, 0, 8, mx + 2, 2, 12, PALETTE.castIronMid, 'metal');
    // Brass pulley sheave wheel at top of column (y = 70..76, z = 11..15)
    for (let dy = -3; dy <= 3; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.hypot(dy, dz) <= 3.1) {
          g.box(mx - 1, 73 + dy, 13 + dz, mx + 1, 73 + dy, 13 + dz, PALETTE.brassWarm, 'metal');
        }
      }
    }
    g.box(mx - 2, 72, 12, mx + 2, 74, 14, PALETTE.brassBright, 'metal');
    // Counterweight cable & cylindrical cast-iron/brass counterweight slug (y = 22..70)
    g.box(mx, 36, 12, mx, 70, 12, PALETTE.castIronMid, 'metal');
    g.box(mx - 2, 22, 11, mx + 2, 35, 14, PALETTE.castIronMid, 'metal');
    g.box(mx - 2, 22, 11, mx + 2, 23, 14, PALETTE.brassWarm, 'metal');
    g.box(mx - 2, 34, 11, mx + 2, 35, 14, PALETTE.brassWarm, 'metal');
  }
  // Upper brass-trimmed gantry crossbeam connecting rear pulley masts (y = 75..78)
  g.box(19, 75, 9, 59, 77, 11, PALETTE.castIronDark, 'metal');
  g.box(20, 77, 9, 58, 78, 11, PALETTE.brassBright, 'metal');

  // Left-side brass ratchet tilt quadrant & spoked adjustment handwheel (x = 10..17, y = 34..49)
  for (let step = 0; step <= 8; step++) {
    const a = (step / 8) * Math.PI * 0.65 - 0.25;
    const qy = 42 + Math.round(Math.sin(a) * 7);
    const qz = 27 + Math.round(Math.cos(a) * 7);
    g.box(15, qy, qz, 16, qy + 1, qz + 1, PALETTE.brassWarm, 'metal');
  }
  // Spoked brass tilt handwheel on left spindle (x = 10..12, center y = 42, z = 27)
  g.box(11, 41, 26, 17, 43, 28, PALETTE.brassWarm, 'metal');
  for (let dy = -6; dy <= 6; dy++) {
    for (let dz = -6; dz <= 6; dz++) {
      const d = Math.hypot(dy, dz);
      if (d >= 4.4 && d <= 5.8) {
        g.box(10, 42 + dy, 27 + dz, 11, 42 + dy, 27 + dz, PALETTE.brassBright, 'metal');
      }
    }
  }
  g.box(10, 37, 27, 11, 47, 27, PALETTE.brassWarm, 'metal');
  g.box(10, 42, 22, 11, 42, 32, PALETTE.brassWarm, 'metal');
  // Crank handle knob projecting outward
  g.box(8, 46, 26, 10, 47, 28, PALETTE.walnutMid);

  // 3. Wide Tilted Solid-Wood Drafting Board & Parallel Straightedge Track (x = 14..64, z = 14..42)
  // Smoothly tilted board: rear z = 14 at y = 53..55 -> front z = 42 at y = 44..46
  for (let z = 14; z <= 42; z++) {
    const t = (z - 14) / 28;
    const by = Math.round(53 - t * 9);
    // Walnut under-frame cleats
    g.box(16, by - 1, z, 62, by - 1, z, PALETTE.walnutDark);
    // Maple main drafting board slab (2 cells thick)
    const boardCol = z % 5 === 0 ? PALETTE.mapleLight : PALETTE.mapleBoard;
    g.box(15, by, z, 63, by + 1, z, boardCol);
    // Walnut border trim on front & rear edges
    if (z <= 15 || z >= 41) {
      g.box(14, by, z, 64, by + 1, z, PALETTE.walnutDark);
    }
    // Side brass parallel-rule guide tracks along x = 14 and x = 64
    g.box(14, by + 1, z, 14, by + 2, z, PALETTE.brassWarm, 'metal');
    g.box(64, by + 1, z, 64, by + 2, z, PALETTE.brassWarm, 'metal');
  }
  // Front raised pencil catch lip along z = 42
  g.box(14, 46, 42, 64, 47, 42, PALETTE.walnutMid);
  // Sliding brass parallel straightedge bar positioned near rear of board (z = 19..20)
  g.box(13, 53, 19, 65, 54, 20, PALETTE.brassBright, 'metal');
  g.box(13, 52, 18, 15, 55, 21, PALETTE.castIronDark, 'metal');
  g.box(63, 52, 18, 65, 55, 21, PALETTE.castIronDark, 'metal');
  // Small flat pinned blueprint corner note on rear-left edge (leaving central surface clearance open)
  g.box(17, 55, 16, 27, 55, 18, PALETTE.blueprintBlue);

  // 4. Right-Side Blueprint Scroll Cylinder Bin (x = 66..75, z = 19..33, gy = 0..45)
  const BIN_X = 71;
  const BIN_Z = 26;
  for (let y = 0; y <= 34; y++) {
    const isHoop = y === 3 || y === 17 || y === 32 || y === 33;
    const col = isHoop ? PALETTE.brassWarm : y % 3 === 0 ? PALETTE.walnutDark : PALETTE.walnutMid;
    const mat = isHoop ? 'metal' : undefined;
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx * 1.1, dz);
        if (d <= 5.2 && (y <= 1 || d >= 3.4)) {
          g.set(BIN_X + dx, y, BIN_Z + dz, col, mat);
        }
      }
    }
  }
  // Rolled blueprint & parchment scroll tubes protruding from the side bin (y = 20..45)
  g.box(BIN_X - 2, 20, BIN_Z - 2, BIN_X, 44, BIN_Z, PALETTE.blueprintBlue);
  g.box(BIN_X + 1, 20, BIN_Z - 3, BIN_X + 2, 42, BIN_Z - 1, PALETTE.paperCream);
  g.box(BIN_X - 1, 20, BIN_Z + 1, BIN_X + 1, 45, BIN_Z + 3, PALETTE.blueprintBlue);
  g.box(BIN_X + 1, 20, BIN_Z + 1, BIN_X + 2, 40, BIN_Z + 2, PALETTE.paperCream);

  // 5. Articulated Swing-Arm Brass Drafting Work Lamp (rear-right corner, gy = 55..82)
  g.box(58, 55, 14, 62, 57, 17, PALETTE.castIronDark, 'metal');
  // Lower angled brass arm rising up and back
  for (let step = 0; step <= 14; step++) {
    const ay = 57 + step;
    const az = 15 - Math.round(step * 0.25);
    g.box(60, ay, az, 61, ay, az + 1, PALETTE.brassWarm, 'metal');
  }
  // Elbow brass friction joint
  g.box(59, 71, 11, 62, 74, 14, PALETTE.brassBright, 'metal');
  // Upper arm reaching forward & inward over rear-right of drafting board
  for (let step = 0; step <= 10; step++) {
    const ax = 60 - Math.round(step * 0.65);
    const ay = 73 + Math.round(Math.sin((step / 10) * Math.PI) * 5);
    const az = 13 + step;
    g.box(ax, ay, az, ax + 1, ay + 1, az, PALETTE.brassWarm, 'metal');
  }
  // Conical brass task-lamp shade & glowing warm bulb (emissive_lamp)
  const LX = 53;
  const LY = 73;
  const LZ = 23;
  g.box(LX - 1, LY + 1, LZ - 1, LX + 1, LY + 3, LZ + 1, PALETTE.brassBright, 'metal');
  g.box(LX - 3, LY - 1, LZ - 3, LX + 3, LY + 1, LZ + 3, PALETTE.brassWarm, 'metal');
  g.clear(LX - 2, LY - 1, LZ - 2, LX + 2, LY, LZ + 2);
  g.box(LX - 1, LY - 1, LZ - 1, LX + 1, LY, LZ + 1, PALETTE.lampWarm, 'emissive_lamp');

  // 6. Left-Side Wipe-Cloth Hook Bar & Hanging Dust Curtain + Pen-Wiping Cloths (3 clothParts, pin: 'top')
  g.box(14, 36, 31, 18, 37, 39, PALETTE.brassWarm, 'metal');
  clothRecords.push({ x: CX, y: 26, z: 16, w: 0.68, h: 0.44, tint: PALETTE.canvasDust });
  clothRecords.push({ x: 14, y: 31, z: 33, w: 0.16, h: 0.28, tint: PALETTE.clothIndigo });
  clothRecords.push({ x: 14, y: 31, z: 38, w: 0.14, h: 0.24, tint: PALETTE.paperCream });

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
        amplitude: 0.024,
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
