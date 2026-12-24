import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_street_notice_plinth_stone';

export const spec = Object.freeze({
  id: entryId,
  nameZh: '石基带檐街区指路告示矮碑',
  waveId: 'BLD-URBAN-SECTION-32',
  sliceId: 'U08',
  subGroup: 'road_transition',
  worldRole: 'street_prop',
  voxelSizeMeters: 0.05,
  footprintM: Object.freeze([1.4, 1.75, 0.9]),
  zones: Object.freeze(['plaza', 'market', 'commercial']),
  dryShell: true,
});

const VOXEL_SIZE = 0.05;
const W = 28;
const H = 35;
const D = 18;

const STONE_LIGHT = 0xa99f8c;
const STONE_MID = 0x8a8171;
const STONE_DARK = 0x676258;
const STONE_DAMP = 0x4b4a43;
const MORTAR = 0x3b3833;
const MOSS_DARK = 0x3e5232;
const MOSS_MID = 0x526b3f;

const TIMBER_DARK = 0x473322;
const TIMBER_MID = 0x5e442d;
const TIMBER_LIGHT = 0x7a5b3e;
const BOARD_BACK = 0x3d2c1e;

const SLATE_DARK = 0x363f47;
const SLATE_MID = 0x495560;
const SLATE_LIGHT = 0x63717d;
const SLATE_WARM = 0x595751;

const IRON_DARK = 0x22262b;
const IRON_EDGE = 0x47505a;
const BRASS_PIN = 0xc29a4b;

const PAPER_CREAM = 0xe3d8be;
const PAPER_AGED = 0xd4c39e;
const PAPER_OCHRE = 0xc5af82;
const INK_DARK = 0x3b352d;
const SEAL_RED = 0x8f342a;

const stonePaint = paint('ashlar', STONE_MID, { blockW: 6, courseH: 3, blockD: 5, variance: 0.06, mortar: true });
const timberPaint = paint('timber', TIMBER_MID, { plankW: 3, plankLen: 12, variance: 0.05 });
const slatePaint = paint('tile', SLATE_MID, { courseH: 2, blockW: 4, variance: 0.06, mortar: true });

function drawNoticeSheet(g, zFace, x0, y0, w, h, paperCol, withSeal) {
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      let col = paperCol;
      // Top header dark ink line
      if (y === y0 + h - 2 && x > x0 && x < x0 + w - 1) col = INK_DARK;
      // Body text ruled bars
      else if (y > y0 + 1 && y < y0 + h - 3 && (y - y0) % 2 === 0 && x > x0 && x < x0 + w - 1 && (x !== x0 + w - 2 || (y & 1) === 0)) {
        col = INK_DARK;
      }
      g.set(x, y, zFace, col, paperCol === PAPER_CREAM ? 'plaster' : 'fabric');
    }
  }
  // Brass corner pinheads
  g.set(x0, y0 + h - 1, zFace, BRASS_PIN, 'brass');
  g.set(x0 + w - 1, y0 + h - 1, zFace, BRASS_PIN, 'brass');
  if (withSeal) {
    g.set(x0 + w - 2, y0 + 1, zFace, SEAL_RED, 'fabric');
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // 1. Wide cobble/flagstone plinth foot (y = 0..1)
  for (let z = 2; z <= 15; z++) {
    for (let x = 0; x <= 27; x++) {
      const dxEdge = x === 0 || x === 27;
      const dzEdge = z === 2 || z === 15;
      if (dxEdge && dzEdge) continue;
      const joint = (x % 5 === 0 || z % 4 === 0);
      const col = joint ? MORTAR : (dxEdge || dzEdge ? STONE_DAMP : STONE_DARK);
      g.set(x, 0, z, col, 'stone');
      if (x >= 1 && x <= 26 && z >= 3 && z <= 14) {
        if ((x === 1 || x === 26) && (z === 3 || z === 14)) continue;
        g.set(x, 1, z, (x === 1 || x === 26 || z === 3 || z === 14) ? STONE_DARK : stonePaint(x, 1, z), 'stone');
      }
    }
  }

  // Mossy base crevice touches
  for (const [mx, mz] of [[1, 4], [2, 3], [25, 3], [26, 13], [1, 13], [25, 14]]) {
    g.set(mx, 1, mz, ((mx + mz) & 1) ? MOSS_DARK : MOSS_MID, 'foliage');
  }

  // 2. Molded lower plinth tier (y = 2..4)
  for (let y = 2; y <= 4; y++) {
    for (let z = 4; z <= 13; z++) {
      for (let x = 2; x <= 25; x++) {
        const isRim = x === 2 || x === 25 || z === 4 || z === 13;
        const col = y === 4 && isRim ? STONE_LIGHT : stonePaint(x, y, z);
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // 3. Recessed ashlar pedestal waist (y = 5..7)
  for (let y = 5; y <= 7; y++) {
    for (let z = 5; z <= 12; z++) {
      for (let x = 4; x <= 23; x++) {
        const isPanel = (z === 5 || z === 12) && x >= 7 && x <= 20 && y === 6;
        if (isPanel && (x === 13 || x === 14)) {
          g.set(x, y, z, STONE_MID, 'ashlar');
        } else if (isPanel) {
          // Skip outer voxel to carve recessed relief panel
          continue;
        } else {
          g.set(x, y, z, stonePaint(x, y, z), 'ashlar');
        }
      }
    }
  }

  // 4. Projecting weathered stone drip ledge / sill (y = 8..9)
  for (let z = 4; z <= 13; z++) {
    for (let x = 3; x <= 24; x++) {
      const isEdge = x === 3 || x === 24 || z === 4 || z === 13;
      g.set(x, 8, z, isEdge ? STONE_DARK : STONE_MID, 'ashlar');
      if (z >= 4 && z <= 13 && x >= 3 && x <= 24) {
        g.set(x, 9, z, isEdge ? STONE_LIGHT : STONE_MID, 'ashlar');
      }
    }
  }

  // 5. Timber-framed double-sided recessed notice board (y = 10..26)
  // Backing wooden board inside (z = 8..9)
  g.box(5, 11, 8, 22, 25, 9, (x, y, z) => (y % 4 === 0 ? TIMBER_DARK : BOARD_BACK), 'timber');

  // Heavy outer corner timber posts (x=3..5 and x=22..24, z=6..11, y=10..26)
  g.box(3, 10, 6, 5, 26, 11, timberPaint, 'timber');
  g.box(22, 10, 6, 24, 26, 11, timberPaint, 'timber');
  // Bottom and top horizontal cross-rails
  g.box(5, 10, 6, 22, 11, 11, (x, y, z) => (y === 11 ? TIMBER_LIGHT : TIMBER_MID), 'timber');
  g.box(5, 25, 6, 22, 26, 11, (x, y, z) => (y === 25 ? TIMBER_DARK : TIMBER_MID), 'timber');
  // Recessed inner molding ledge above notices
  g.box(5, 24, 7, 22, 24, 7, TIMBER_DARK, 'timber');
  g.box(5, 24, 10, 22, 24, 10, TIMBER_DARK, 'timber');

  // Center vertical divider bar on both faces (subtle street-map / notice split)
  g.box(13, 12, 7, 13, 23, 7, TIMBER_DARK, 'timber');
  g.box(14, 12, 10, 14, 23, 10, TIMBER_DARK, 'timber');

  // Iron corner brackets wrapping timber frame corners
  for (const bx of [3, 23]) {
    const xEnd = bx === 3 ? 4 : 24;
    for (const bz of [6, 11]) {
      // Lower iron L-brackets
      g.box(bx, 10, bz, xEnd, 12, bz, IRON_DARK, 'iron');
      g.set(bx === 3 ? 3 : 24, 11, bz, IRON_EDGE, 'forged_metal');
      g.set(bx === 3 ? 4 : 23, 10, bz, BRASS_PIN, 'brass');
      // Upper iron L-brackets
      g.box(bx, 24, bz, xEnd, 26, bz, IRON_DARK, 'iron');
      g.set(bx === 3 ? 3 : 24, 25, bz, IRON_EDGE, 'forged_metal');
      g.set(bx === 3 ? 4 : 23, 26, bz, BRASS_PIN, 'brass');
    }
  }
  // Iron base anchor straps locking timber posts down onto stone sill (y=9..10)
  for (const sx of [4, 23]) {
    g.box(sx, 8, 5, sx, 10, 5, IRON_EDGE, 'forged_metal');
    g.box(sx, 8, 12, sx, 10, 12, IRON_EDGE, 'forged_metal');
  }

  // 6. Parchment-toned notice sheets pinned inside front (+Z at z=10) & rear (-Z at z=7)
  // Front (+Z)
  drawNoticeSheet(g, 10, 6, 14, 7, 9, PAPER_CREAM, true);
  drawNoticeSheet(g, 10, 16, 16, 5, 7, PAPER_AGED, false);
  drawNoticeSheet(g, 10, 15, 12, 6, 3, PAPER_OCHRE, false);
  // Rear (-Z)
  drawNoticeSheet(g, 7, 6, 16, 6, 7, PAPER_AGED, false);
  drawNoticeSheet(g, 7, 6, 12, 6, 3, PAPER_OCHRE, false);
  drawNoticeSheet(g, 7, 15, 13, 6, 10, PAPER_CREAM, true);

  // 7. Pitched slate/tile mini-hood roof (y = 27..34)
  // Timber fascia & rafter tail beam supports
  g.box(2, 27, 4, 25, 27, 13, TIMBER_DARK, 'timber');
  for (let rx = 3; rx <= 24; rx += 3) {
    g.box(rx, 26, 3, rx, 26, 5, TIMBER_MID, 'timber');
    g.box(rx, 26, 12, rx, 26, 14, TIMBER_MID, 'timber');
  }

  // Fill gable timber triangles at x=3..4 and x=23..24 so roof ends are solid
  for (let step = 0; step <= 6; step++) {
    const ry = 27 + step;
    const zMin = 2 + step;
    const zMax = 15 - step;
    if (zMin > zMax) break;
    g.box(3, ry, zMin + 1, 5, ry, zMax - 1, TIMBER_MID, 'timber');
    g.box(22, ry, zMin + 1, 24, ry, zMax - 1, TIMBER_MID, 'timber');

    // Sloped slate tile planes
    for (let x = 1; x <= 26; x++) {
      const colFn = (tx, ty, tz) => {
        if ((tx === 1 || tx === 26)) return SLATE_DARK;
        const h = (tx * 17 + step * 31) & 15;
        if (h === 0) return SLATE_WARM;
        if (h < 4) return SLATE_LIGHT;
        return slatePaint(tx, ty, tz);
      };
      // Outer overhanging tile rows
      g.set(x, ry, zMin, colFn(x, ry, zMin), 'tile');
      g.set(x, ry, zMax, colFn(x, ry, zMax), 'tile');
      // Inner solid roof backing slab so there are zero see-through gaps
      if (step < 6 && zMin + 1 <= zMax - 1) {
        g.set(x, ry, zMin + 1, SLATE_DARK, 'tile');
        g.set(x, ry, zMax - 1, SLATE_DARK, 'tile');
      }
      // Subtle moss accent on north/rear slope
      if (step >= 1 && step <= 3 && ((x * 7 + step * 11) % 13 === 0)) {
        g.set(x, ry, zMin, ((x + step) & 1) ? MOSS_DARK : MOSS_MID, 'foliage');
      }
    }
  }

  // Heavy lead/iron ridge cap beam (y = 33..34)
  g.box(1, 33, 8, 26, 33, 9, IRON_DARK, 'iron');
  g.box(2, 34, 8, 25, 34, 9, IRON_EDGE, 'forged_metal');
  // Small forged gable ridge finials
  g.set(1, 34, 8, BRASS_PIN, 'brass');
  g.set(1, 34, 9, BRASS_PIN, 'brass');
  g.set(26, 34, 8, BRASS_PIN, 'brass');
  g.set(26, 34, 9, BRASS_PIN, 'brass');

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
