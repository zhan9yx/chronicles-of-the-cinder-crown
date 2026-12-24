import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_bookshop_outdoor_folio_cart';
export const id = entryId;
export const nameZh = '书店门外旧书推车书架';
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
  footprintM: Object.freeze([1.8, 1.7, 1.0]),
  zones: Object.freeze(['market', 'commercial', 'civic']),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 36;
const H = 34;
const D = 20;

const TIMBER_DARK = 0x422e1d;
const TIMBER_MID = 0x5c4129;
const TIMBER_LIGHT = 0x7b5a3c;
const TIMBER_TRIM = 0x8e6b48;
const TIMBER_BACK = 0x382618;

const IRON_DARK = 0x22262b;
const IRON_MID = 0x383f47;
const IRON_EDGE = 0x505a65;
const BRASS_DARK = 0x8f6e30;
const BRASS_MID = 0xb89041;
const BRASS_LIGHT = 0xd6b462;

const AWNING_RED = 0x7a2b2b;
const AWNING_RED_DARK = 0x591e1e;
const AWNING_CREAM = 0xd9cbb0;
const AWNING_CREAM_DARK = 0xbfb092;

const PAGE_CREAM = 0xe3d7bc;
const PAGE_AGED = 0xcfbe9a;
const SCROLL_BIND = 0x8f2c27;

const BOOK_PALETTES = [
  [0x7d2927, 0x993632, 0x5e1e1c], // crimson leather
  [0x274059, 0x345575, 0x1c2e40], // navy leather
  [0x2d4f38, 0x3d694b, 0x203828], // forest green
  [0x8f662e, 0xad7f3b, 0x6b4b20], // ochre leather
  [0x56324d, 0x6e4163, 0x3d2236], // plum leather
  [0x523726, 0x6b4933, 0x3a261a], // umber leather
  [0x3c575c, 0x4f7278, 0x2b3f42], // slate teal
];

const STONE_DARK = 0x59554d;
const STONE_MID = 0x757065;

const timberPaint = paint('timber', TIMBER_MID, { plankW: 3, plankLen: 14, variance: 0.06, plane: 'xy' });
const timberDeckPaint = paint('timber', TIMBER_LIGHT, { plankW: 3, plankLen: 14, variance: 0.05, plane: 'xz' });
const stonePaint = paint('ashlar', STONE_MID, { blockW: 6, courseH: 2, variance: 0.06, mortar: true });

function drawSpokedWheel(g, xMin, xMax, cz, cy, r) {
  for (let x = xMin; x <= xMax; x++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dz = -r; dz <= r; dz++) {
        const d = Math.hypot(dy, dz);
        const y = cy + dy;
        const z = cz + dz;
        if (y < 0 || y >= H || z < 0 || z >= D) continue;
        // Outer iron tire
        if (d >= r - 0.55 && d <= r + 0.35) {
          g.set(x, y, z, ((dy + dz) & 1) ? IRON_DARK : IRON_MID, 'iron');
        } else if (d >= r - 1.45 && d < r - 0.55) {
          // Wooden felloe rim
          g.set(x, y, z, ((dy * 3 + dz) & 1) ? TIMBER_MID : TIMBER_LIGHT, 'timber');
        } else if (d <= 1.25) {
          // Wheel hub
          g.set(x, y, z, d <= 0.65 ? BRASS_MID : TIMBER_DARK, d <= 0.65 ? 'brass' : 'timber');
        }
      }
    }
  }
  // 8 spokes anchored from hub to rim (solidly connected)
  const midX = xMin;
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const ey = Math.round(cy + Math.sin(ang) * (r - 1));
    const ez = Math.round(cz + Math.cos(ang) * (r - 1));
    strand(g, [[midX, cy, cz], [midX, ey, ez]], TIMBER_LIGHT, 0, 'timber');
    if (xMax > xMin) {
      strand(g, [[xMax, cy, cz], [xMax, ey, ez]], TIMBER_MID, 0, 'timber');
    }
  }
}

function drawBookRow(g, x0, x1, yBase, zBack, zFront, seed) {
  let x = x0;
  let idx = seed;
  while (x <= x1) {
    const thick = (idx % 3 === 0) ? 2 : 1;
    const bookH = 4 + ((idx * 7) % 3); // 4..6 voxels tall
    const zPull = (idx % 4 === 1) ? 0 : -((idx % 2));
    const pal = BOOK_PALETTES[idx % BOOK_PALETTES.length];
    const spineCol = pal[0];
    const coverCol = pal[1];
    const darkCol = pal[2];
    const endX = Math.min(x1, x + thick - 1);
    const zEnd = Math.max(zBack + 2, zFront + zPull);

    for (let bx = x; bx <= endX; bx++) {
      for (let by = yBase; by < yBase + bookH; by++) {
        for (let bz = zBack; bz <= zEnd; bz++) {
          let col = coverCol;
          let mat = 'fabric';
          if (bz === zEnd) {
            // Visible spine facing front (+Z)
            if (by === yBase + 1 || by === yBase + bookH - 2) {
              col = (idx % 2 === 0) ? BRASS_MID : darkCol;
              mat = (idx % 2 === 0) ? 'brass' : 'fabric';
            } else {
              col = spineCol;
            }
          } else if (by === yBase + bookH - 1 && bz < zEnd) {
            // Cream page block top edge
            col = ((bx + bz) & 1) ? PAGE_CREAM : PAGE_AGED;
            mat = 'plaster';
          }
          g.set(bx, by, bz, col, mat);
        }
      }
    }
    x = endX + 1;
    idx++;
  }
}

function drawScrollStack(g, x0, y0, z0, count, len) {
  for (let i = 0; i < count; i++) {
    const row = i < 3 ? 0 : 1;
    const colIdx = row === 0 ? i : i - 3;
    const sz = z0 + colIdx * 2 + row;
    const sy = y0 + row;
    for (let x = x0; x < x0 + len; x++) {
      const isBand = x === x0 + Math.floor(len / 2);
      const isEnd = x === x0 || x === x0 + len - 1;
      const c = isBand ? SCROLL_BIND : (isEnd ? PAGE_AGED : PAGE_CREAM);
      const m = isBand ? 'silk' : 'plaster';
      g.set(x, sy, sz, c, m);
    }
  }
}

export function build(buildId = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);

  // 1. Rear curb bumper bar & wheel chocks flush at z = 0 (y = 0..1)
  g.box(4, 0, 0, 31, 0, 2, stonePaint, 'stone');
  g.box(4, 1, 0, 31, 1, 1, STONE_DARK, 'ashlar');
  // Small timber wheel chocks touching y=0
  g.box(3, 0, 3, 4, 1, 4, TIMBER_DARK, 'timber');
  g.box(31, 0, 3, 32, 1, 4, TIMBER_DARK, 'timber');
  g.box(3, 0, 14, 4, 1, 15, TIMBER_DARK, 'timber');
  g.box(31, 0, 14, 32, 1, 15, TIMBER_DARK, 'timber');

  // 2. Two large spoked wooden wheels (left x=3..4, right x=31..32), bottom rim at y=0
  drawSpokedWheel(g, 3, 4, 9, 5, 5);
  drawSpokedWheel(g, 31, 32, 9, 5, 5);

  // Continuous iron axle & timber undercarriage beam connecting both wheel hubs
  g.box(2, 5, 9, 33, 5, 9, IRON_MID, 'iron');
  g.box(5, 6, 8, 30, 6, 10, TIMBER_DARK, 'timber');
  // End brass axle caps
  g.set(2, 5, 9, BRASS_LIGHT, 'brass');
  g.set(33, 5, 9, BRASS_LIGHT, 'brass');

  // 3. Solid rear corner timber stabilizer feet grounded at y = 0 (flush back at z = 0)
  g.box(5, 0, 0, 7, 7, 2, timberPaint, 'timber');
  g.box(28, 0, 0, 30, 7, 2, timberPaint, 'timber');
  // Iron foot shoes on rear legs
  g.box(5, 0, 0, 7, 1, 2, IRON_DARK, 'iron');
  g.box(28, 0, 0, 30, 1, 2, IRON_DARK, 'iron');

  // 4. Lower storage crate tray (y = 6..8, x = 5..30, z = 0..14)
  g.box(5, 6, 0, 30, 7, 14, timberDeckPaint, 'timber');
  // Low front & side tray lip rails
  g.box(5, 8, 14, 30, 8, 14, TIMBER_LIGHT, 'timber');
  g.box(5, 8, 0, 6, 8, 14, TIMBER_MID, 'timber');
  g.box(29, 8, 0, 30, 8, 14, TIMBER_MID, 'timber');

  // Props in lower storage tray: tied parchment scrolls & flat folio boxes
  drawScrollStack(g, 8, 8, 4, 5, 9);
  // Two stacked folio boxes on right side of tray
  g.box(19, 8, 4, 27, 9, 10, 0x5c3726, 'fabric');
  g.box(19, 10, 5, 26, 11, 10, 0x2d4a5c, 'fabric');
  g.set(23, 8, 10, BRASS_MID, 'brass');
  g.set(22, 10, 10, BRASS_LIGHT, 'brass');
  // Small stack of flat quarto books at front-left
  g.box(8, 8, 10, 15, 8, 13, 0x7d2927, 'fabric');
  g.box(9, 9, 10, 15, 9, 13, 0x2d4f38, 'fabric');
  g.box(9, 10, 11, 14, 10, 13, 0x8f662e, 'fabric');

  // 5. Rear paneled timber backboard flush at z = 0 (y = 7..29, x = 5..30)
  for (let y = 7; y <= 29; y++) {
    for (let x = 5; x <= 30; x++) {
      const isFrame = x <= 6 || x >= 29 || y <= 8 || y >= 28 || x === 17 || x === 18;
      const col = isFrame ? timberPaint(x, y, 0) : ((x % 3 === 0) ? TIMBER_BACK : TIMBER_DARK);
      g.set(x, y, 0, col, 'timber');
      if (isFrame) {
        g.set(x, y, 1, timberPaint(x, y, 1), 'timber');
      } else {
        g.set(x, y, 1, TIMBER_BACK, 'timber');
      }
    }
  }

  // 6. Side cheek boards with stepped front profile (x = 5..6 and x = 29..30)
  for (const sx of [5, 29]) {
    for (let y = 8; y <= 27; y++) {
      let zMax = 14;
      if (y >= 15) zMax = 12;
      if (y >= 21) zMax = 10;
      if (y >= 25) zMax = 8;
      g.box(sx, y, 1, sx + 1, y, zMax, timberPaint, 'timber');
    }
    // Iron corner brackets on cheeks
    g.box(sx, 8, 13, sx + 1, 9, 14, IRON_DARK, 'iron');
    g.set(sx === 5 ? 5 : 30, 8, 14, BRASS_MID, 'brass');
    g.box(sx, 26, 2, sx + 1, 27, 4, IRON_EDGE, 'forged_metal');
  }

  // 7. Lower book shelf trough (y = 12..13, z = 2..13) with front retaining lip
  g.box(7, 12, 2, 28, 12, 13, timberDeckPaint, 'timber');
  g.box(7, 13, 13, 28, 13, 13, TIMBER_TRIM, 'timber');
  // Central wooden divider
  g.box(17, 13, 2, 18, 17, 12, TIMBER_MID, 'timber');
  drawBookRow(g, 7, 16, 13, 2, 11, 3);
  drawBookRow(g, 19, 28, 13, 2, 11, 11);

  // 8. Middle book shelf trough (y = 19..20, z = 2..10) with front retaining lip
  g.box(7, 19, 2, 28, 19, 10, timberDeckPaint, 'timber');
  g.box(7, 20, 10, 28, 20, 10, TIMBER_TRIM, 'timber');
  g.box(17, 20, 2, 18, 24, 9, TIMBER_MID, 'timber');
  drawBookRow(g, 7, 16, 20, 2, 9, 19);
  drawBookRow(g, 19, 28, 20, 2, 9, 27);

  // 9. Upper fascia signboard with brass corner rivets & painted gold motif (y = 26..29, z = 2..3)
  g.box(6, 26, 2, 29, 29, 3, TIMBER_DARK, 'timber');
  g.box(7, 27, 3, 28, 28, 3, TIMBER_BACK, 'timber');
  // Painted brass lettering bars on signboard
  for (let x = 9; x <= 26; x += 2) {
    if (x === 17) continue;
    g.set(x, 28, 3, BRASS_LIGHT, 'brass');
    if ((x % 4) !== 1) g.set(x, 27, 3, BRASS_MID, 'brass');
  }
  g.set(6, 26, 3, BRASS_DARK, 'brass');
  g.set(29, 26, 3, BRASS_DARK, 'brass');
  g.set(6, 29, 3, BRASS_DARK, 'brass');
  g.set(29, 29, 3, BRASS_DARK, 'brass');

  // 10. Sloped striped canvas mini-awning over books (y = 29..33, z = 0..11)
  for (let step = 0; step <= 4; step++) {
    const ry = 33 - step;
    const zStart = step * 2;
    const zEnd = Math.min(12, zStart + 2);
    for (let x = 4; x <= 31; x++) {
      const stripe = Math.floor((x - 4) / 3) % 2 === 0;
      const baseCol = stripe
        ? ((step & 1) ? AWNING_RED : AWNING_RED_DARK)
        : ((step & 1) ? AWNING_CREAM : AWNING_CREAM_DARK);
      for (let z = zStart; z <= zEnd; z++) {
        g.set(x, ry, z, baseCol, stripe ? 'fabric' : 'silk');
      }
    }
  }
  // Scalloped front valance edge hanging down 1..2 voxels at z = 12
  for (let x = 4; x <= 31; x++) {
    const stripe = Math.floor((x - 4) / 3) % 2 === 0;
    const drop = (x % 3 === 1) ? 2 : 1;
    for (let d = 1; d <= drop; d++) {
      g.set(x, 29 - d + 1, 12, stripe ? AWNING_RED : AWNING_CREAM, stripe ? 'fabric' : 'silk');
    }
  }
  // Forged iron awning side brackets connecting wall posts to awning edge
  for (const bx of [5, 30]) {
    strand(g, [[bx, 26, 2], [bx, 29, 10]], IRON_DARK, 0, 'iron');
    strand(g, [[bx, 28, 2], [bx, 29, 12]], IRON_EDGE, 0, 'forged_metal');
  }

  // 11. Push handle bar on right side (solidly bolted to right cheek x=30)
  strand(g, [[30, 17, 6], [34, 17, 6]], IRON_MID, 0, 'iron');
  strand(g, [[30, 17, 11], [34, 17, 11]], IRON_MID, 0, 'iron');
  g.box(34, 17, 5, 34, 17, 12, TIMBER_LIGHT, 'timber');
  g.set(34, 17, 5, BRASS_MID, 'brass');
  g.set(34, 17, 12, BRASS_MID, 'brass');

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
