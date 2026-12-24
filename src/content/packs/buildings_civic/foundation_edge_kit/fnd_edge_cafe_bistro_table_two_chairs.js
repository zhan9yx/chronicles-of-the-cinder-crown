import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_cafe_bistro_table_two_chairs';
export const id = entryId;
export const nameZh = '咖啡馆路边小圆桌双椅';
export const subGroup = 'storefront_spillout';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  waveId: 'BLD-FOUNDATION-EDGE-36',
  sliceId: 'F08',
  subGroup,
  worldRole: 'street_prop',
  voxelSizeMeters,
  footprintM: Object.freeze([1.9, 1.2, 1.1]),
  zones: Object.freeze(['commercial', 'plaza', 'market']),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 38;
const H = 24;
const D = 22;

const STONE_LIGHT = 0xa69d8e;
const STONE_MID = 0x847b6e;
const STONE_DARK = 0x5c564d;
const MORTAR = 0x3b3833;
const MOSS_DARK = 0x415435;

const IRON_DARK = 0x1f2329;
const IRON_MID = 0x323842;
const IRON_EDGE = 0x4c5663;
const BRASS_MID = 0xb89142;
const BRASS_LIGHT = 0xd6b565;

const MARBLE_LIGHT = 0xe3dccd;
const MARBLE_MID = 0xd1c8b6;
const MARBLE_VEIN = 0xa89f90;

const TIMBER_DARK = 0x453020;
const TIMBER_MID = 0x66482f;
const TIMBER_LIGHT = 0x856040;

const CUSHION_SAGE = 0x4a6956;
const CUSHION_BURG = 0x7d3030;
const NAPKIN_CREAM = 0xe3d8c1;
const TEAPOT_BLUE = 0x395c7d;
const TEAPOT_WHITE = 0xe8e2d5;
const PASTRY_GOLD = 0xc99249;

const CHALK_SLATE = 0x2a2f33;
const CHALK_TEXT = 0xd9d4c7;

const cobblePaint = paint('ashlar', STONE_MID, { blockW: 5, courseH: 2, blockD: 4, variance: 0.07, mortar: true });
const seatPaint = paint('timber', TIMBER_MID, { plankW: 2, plankLen: 8, variance: 0.05, plane: 'xz' });

function drawBistroChair(g, cx, cz, faceDir, cushionCol) {
  // faceDir = +1 (faces +X) or -1 (faces -X)
  // Four wrought-iron legs grounded solidly at y = 2 on cobblestone mat
  const legCoords = [
    [cx - 3, cz - 3],
    [cx + 3, cz - 3],
    [cx - 3, cz + 3],
    [cx + 3, cz + 3],
  ];
  for (const [lx, lz] of legCoords) {
    g.box(lx, 2, lz, lx, 8, lz, IRON_DARK, 'iron');
    g.set(lx, 2, lz, IRON_EDGE, 'forged_metal');
  }
  // Lower iron stretcher ring at y = 5
  g.box(cx - 3, 5, cz - 3, cx + 3, 5, cz - 3, IRON_MID, 'iron');
  g.box(cx - 3, 5, cz + 3, cx + 3, 5, cz + 3, IRON_MID, 'iron');
  g.box(cx - 3, 5, cz - 3, cx - 3, 5, cz + 3, IRON_MID, 'iron');
  g.box(cx + 3, 5, cz - 3, cx + 3, 5, cz + 3, IRON_MID, 'iron');

  // Iron seat rim frame at y = 8
  g.box(cx - 3, 8, cz - 3, cx + 3, 8, cz + 3, IRON_DARK, 'iron');
  // Slatted timber seat at y = 9
  for (let x = cx - 3; x <= cx + 3; x++) {
    for (let z = cz - 3; z <= cz + 3; z++) {
      if ((x === cx - 3 || x === cx + 3) && (z === cz - 3 || z === cz + 3)) continue;
      g.set(x, 9, z, seatPaint(x, 9, z), 'timber');
    }
  }
  // Subtle seat cushion pad (y = 10)
  for (let x = cx - 2; x <= cx + 2; x++) {
    for (let z = cz - 2; z <= cz + 2; z++) {
      if ((x === cx - 2 || x === cx + 2) && (z === cz - 2 || z === cz + 2)) continue;
      g.set(x, 10, z, ((x + z) & 1) ? cushionCol : cushionCol - 0x0a0a0a, 'fabric');
    }
  }

  // Bent wrought-iron curved backrest on outer edge (opposite faceDir)
  const bx = cx - faceDir * 3;
  // Two vertical outer backrest uprights
  g.box(bx, 9, cz - 3, bx, 19, cz - 3, IRON_DARK, 'iron');
  g.box(bx, 9, cz + 3, bx, 19, cz + 3, IRON_DARK, 'iron');
  // Arched top iron rail
  g.box(bx, 19, cz - 2, bx, 19, cz + 2, IRON_MID, 'forged_metal');
  g.set(bx, 20, cz - 1, IRON_EDGE, 'forged_metal');
  g.set(bx, 20, cz, BRASS_MID, 'brass');
  g.set(bx, 20, cz + 1, IRON_EDGE, 'forged_metal');
  // Inner backrest slats and horizontal lower rail
  g.box(bx, 13, cz - 2, bx, 13, cz + 2, IRON_MID, 'iron');
  g.box(bx, 13, cz - 1, bx, 19, cz - 1, IRON_DARK, 'iron');
  g.box(bx, 13, cz + 1, bx, 19, cz + 1, IRON_DARK, 'iron');
  g.set(bx, 16, cz, BRASS_LIGHT, 'brass');
  strand(g, [[bx, 15, cz - 1], [bx, 17, cz + 1]], IRON_MID, 0, 'iron');
}

export function build(buildId = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);

  // 1. Cobblestone bistro terrace mat grounded at y = 0..1, flush rear at z = 0
  for (let z = 0; z <= 19; z++) {
    for (let x = 0; x <= 37; x++) {
      if (z === 19 && (x === 0 || x === 37)) continue;
      const joint = (x % 5 === 0 && z > 0) || (z % 4 === 0 && z > 0);
      const isEdge = x === 0 || x === 37 || z === 19;
      g.set(x, 0, z, joint ? MORTAR : STONE_DARK, 'stone');
      if (x >= 1 && x <= 36 && z <= 18) {
        g.set(x, 1, z, isEdge ? STONE_DARK : (joint ? MORTAR : cobblePaint(x, 1, z)), 'ashlar');
      }
    }
  }
  // Tiny moss touches along front stone seam
  for (const [mx, mz] of [[2, 18], [13, 18], [26, 18], [35, 18]]) {
    g.set(mx, 1, mz, MOSS_DARK, 'foliage');
  }

  // 2. Slim facade-docked timber chalkboard menu board flush at z = 0 (centered x = 14..24)
  g.box(14, 2, 0, 24, 15, 0, TIMBER_DARK, 'timber');
  g.box(14, 2, 1, 24, 15, 1, TIMBER_MID, 'timber');
  g.box(15, 4, 1, 23, 13, 1, CHALK_SLATE, 'stone');
  // Subtle chalk menu lines
  for (const cy of [11, 9, 7, 5]) {
    const endX = cy === 11 ? 21 : (cy === 9 ? 22 : 20);
    for (let x = 16; x <= endX; x++) {
      if (x === 18 && cy === 7) continue;
      g.set(x, cy, 1, CHALK_TEXT, 'plaster');
    }
  }
  // Brass corner pins on menu frame
  g.set(14, 15, 1, BRASS_MID, 'brass');
  g.set(24, 15, 1, BRASS_MID, 'brass');

  // 3. Center Bistro Round Table (cx = 19, cz = 11)
  // Cast-iron claw base resting firmly on cobblestone mat at y = 2
  g.box(15, 2, 11, 23, 2, 11, IRON_DARK, 'iron');
  g.box(19, 2, 7, 19, 2, 15, IRON_DARK, 'iron');
  g.box(17, 2, 9, 21, 2, 13, IRON_MID, 'forged_metal');
  g.box(18, 3, 10, 20, 3, 12, IRON_DARK, 'iron');
  // Fluted iron pedestal column (y = 4..13) with brass collar rings
  g.box(19, 4, 11, 19, 13, 11, IRON_DARK, 'iron');
  g.set(19, 5, 11, BRASS_MID, 'brass');
  g.set(19, 10, 11, BRASS_MID, 'brass');
  // Cross support spider under tabletop
  g.box(16, 13, 11, 22, 13, 11, IRON_MID, 'iron');
  g.box(19, 13, 8, 19, 13, 14, IRON_MID, 'iron');

  // Round marble-top table with brass rim (y = 14, radius = 6)
  for (let dz = -6; dz <= 6; dz++) {
    for (let dx = -6; dx <= 6; dx++) {
      const dist = Math.hypot(dx, dz);
      if (dist > 6.1) continue;
      const x = 19 + dx;
      const z = 11 + dz;
      if (dist >= 5.15) {
        g.set(x, 14, z, ((dx + dz) & 1) ? BRASS_MID : BRASS_LIGHT, 'brass');
      } else {
        const isVein = Math.abs(dx * 2 + dz - 2) <= 0.6 || (dx === -2 && dz > 0);
        const col = isVein ? MARBLE_VEIN : (((dx + dz) & 1) ? MARBLE_LIGHT : MARBLE_MID);
        g.set(x, 14, z, col, 'plaster');
      }
    }
  }

  // 4. Tabletop cafe props (y = 15..19, solidly grounded on y = 14)
  // Glazed ceramic teapot (cx = 18, cz = 9)
  lathe(
    g,
    18,
    9,
    [
      [15, 1.3],
      [16, 1.7],
      [17, 1.3],
      [18, 0.9],
    ],
    (x, y, z) => (y === 18 ? TEAPOT_WHITE : TEAPOT_BLUE),
    'glaze',
  );
  g.set(18, 19, 9, BRASS_LIGHT, 'brass'); // lid knob
  // Spout and handle solidly attached
  strand(g, [[17, 16, 9], [16, 17, 9]], TEAPOT_WHITE, 0, 'glaze');
  strand(g, [[19, 17, 9], [20, 16, 9], [19, 15, 9]], TEAPOT_WHITE, 0, 'glaze');

  // Two small teacups on saucers
  for (const [tx, tz] of [[15, 12], [22, 12]]) {
    g.box(tx - 1, 15, tz - 1, tx + 1, 15, tz + 1, TEAPOT_WHITE, 'glaze');
    g.set(tx, 16, tz, TEAPOT_BLUE, 'glaze');
  }
  // Small plate with golden pastry & folded napkin
  g.box(21, 15, 8, 22, 15, 9, NAPKIN_CREAM, 'fabric');
  g.set(21, 16, 8, PASTRY_GOLD, 'sand');
  g.set(22, 16, 8, PASTRY_GOLD, 'sand');

  // 5. Two flanking bent-iron & timber bistro chairs facing the table
  drawBistroChair(g, 7, 11, 1, CUSHION_SAGE);
  drawBistroChair(g, 31, 11, -1, CUSHION_BURG);

  return finish(buildId, g, ctx, {
    entryId,
    spec,
    backAlignedZ: 0,
    flushBackFace: true,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
