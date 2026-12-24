import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'sw_conn_sloped_entry_stoop_left';
const NAME = 'Left-Sloped Stone Entry Stoop';
const NAME_ZH = '左倾坡地石阶入户门廊台';
const SUB_GROUP = 'sloped_entry';
const VOXEL_SIZE = 0.0625;

// 68 x 64 x 36 voxels = 4.25 m wide x 4.0 m tall x 2.25 m deep
// Steps ascend from LEFT (-X, low) to RIGHT (+X, high landing)
const W = 68;
const H = 64;
const D = 36;

// Material palette: weathered limestone/ashlar, mossy damp skirting base, aged dark oak arched door, slate canopy, forged iron handrail
const STONE_LIGHT = 0xb4ab99;
const STONE_MID = 0x8f8778;
const STONE_DARK = 0x676156;
const STONE_DAMP = 0x48453d;
const STONE_MOSS = 0x525a46;
const MORTAR = 0x37342e;

const TIMBER_DARK = 0x382517;
const TIMBER_MID = 0x563922;
const TIMBER_LIGHT = 0x734e30;

const SLATE_MID = 0x48505a;
const SLATE_LIGHT = 0x616b78;
const SLATE_DARK = 0x30363e;

const IRON_DARK = 0x22262d;
const IRON_EDGE = 0x495461;

const BRASS_DARK = 0x886729;
const BRASS_MID = 0xbb9240;
const BRASS_LIGHT = 0xdfc270;

const GLASS_TINT = 0x98b7c6;
const LANTERN_GLOW = 0xffcf70;

const ashlarFront = paint('ashlar', STONE_MID, { plane: 'xy', blockW: 8, courseH: 4, variance: 0.06, mortar: true });
const ashlarSide = paint('ashlar', STONE_MID, { plane: 'zy', blockD: 8, courseH: 4, variance: 0.06, mortar: true });
const ashlarDeck = paint('ashlar', STONE_LIGHT, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.05, mortar: true });

export function build(opts = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Helper: stepped grade surface height rising from LEFT (-X) to RIGHT (+X)
  function stepTopY(x) {
    if (x < 4) return 1;
    if (x < 10) return 3;
    if (x < 16) return 6;
    if (x < 22) return 9;
    if (x < 28) return 12;
    if (x < 34) return 15;
    return 18;
  }

  // 1. Main rear facade wall (x = 2..65, y = 0..60, z = 0..12)
  for (let y = 0; y <= 60; y++) {
    for (let z = 0; z <= 12; z++) {
      for (let x = 2; x <= 65; x++) {
        // Carve recessed arched oak doorway bay on the right (x = 42..56, y = 19..46, z = 6..12)
        const dx = x - 49;
        const inDoorRect = x >= 42 && x <= 56 && y >= 19 && y <= 39;
        const inDoorArch = x >= 42 && x <= 56 && y > 39 && (dx * dx + (y - 39) * (y - 39) <= 49);
        if ((inDoorRect || inDoorArch) && z >= 6) continue;

        // Carve small recessed cellar window on left wall (x = 13..21, y = 26..35, z = 9..12)
        const inCellarWin = x >= 13 && x <= 21 && y >= 26 && y <= 35 && z >= 9;
        if (inCellarWin) continue;

        const isDamp = y <= 2 || (z >= 10 && x < 36 && y <= stepTopY(x) + 1);
        const isOuter = x === 2 || x === 65;
        let col = isDamp
          ? ((x + y + z) % 9 === 0 ? STONE_MOSS : STONE_DAMP)
          : (isOuter ? ashlarSide(x, y, z) : ashlarFront(x, y, z));
        g.set(x, y, z, col, isDamp ? 'stone' : 'ashlar');
      }
    }
  }

  // Parapet dressed stone coping across top of facade wall (y = 61..62, z = 0..13)
  g.box(1, 61, 0, 66, 61, 13, STONE_MID, 'ashlar');
  g.box(1, 62, 0, 66, 62, 13, (x) => (x % 9 === 0 ? MORTAR : STONE_LIGHT), 'ashlar');

  // Left-side recessed cellar window with leaded glass & forged-iron security bars
  g.box(13, 26, 8, 21, 35, 8, GLASS_TINT, 'glass');
  g.box(12, 25, 11, 22, 25, 13, STONE_LIGHT, 'ashlar'); // projecting sill
  g.box(12, 36, 11, 22, 36, 13, STONE_LIGHT, 'ashlar'); // lintel
  for (const bx of [15, 17, 19]) {
    g.box(bx, 26, 10, bx, 35, 10, IRON_DARK, 'forged_metal');
  }
  g.box(13, 30, 10, 21, 31, 10, IRON_DARK, 'forged_metal');

  // 2. Recessed arched oak door frame, fanlight transom & radial voussoir arch (x = 42..56)
  // Door jamb pilasters projecting to z = 14
  g.box(38, 19, 12, 41, 41, 14, STONE_LIGHT, 'ashlar');
  g.box(57, 19, 12, 60, 41, 14, STONE_LIGHT, 'ashlar');
  // Pilaster capitals
  g.box(37, 40, 12, 42, 41, 15, STONE_LIGHT, 'ashlar');
  g.box(56, 40, 12, 61, 41, 15, STONE_LIGHT, 'ashlar');
  // Carved radial stone voussoir arch (radius 7..11 around (49, 39))
  for (let y = 39; y <= 52; y++) {
    for (let x = 37; x <= 61; x++) {
      const dx = x - 49;
      const dy = y - 39;
      const dist = Math.hypot(dx, dy);
      if (dist >= 7.0 && dist <= 11.2) {
        const isKeystone = Math.abs(dx) <= 1.5 && dy >= 7.0;
        const joint = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI) % 18 < 2.2;
        const col = isKeystone ? STONE_LIGHT : (joint ? MORTAR : STONE_MID);
        g.box(x, y, 12, x, y, isKeystone ? 15 : 14, col, 'ashlar');
      }
    }
  }
  // Oak inner arched frame lining (z = 6..9)
  for (let y = 19; y <= 46; y++) {
    for (let x = 42; x <= 56; x++) {
      const dx = x - 49;
      const dy = y - 39;
      const dist = Math.hypot(dx, dy);
      if (y > 39 && dist > 7.2) continue;
      const isFrame = x === 42 || x === 56 || (y > 39 && dist >= 6.0);
      if (isFrame) {
        g.box(x, y, 6, x, y, 9, TIMBER_DARK, 'timber');
      }
    }
  }
  // Solid planked oak door leaf (x = 43..55, y = 19..38, z = 6..7)
  for (let y = 19; y <= 38; y++) {
    for (let x = 43; x <= 55; x++) {
      const plankJoint = (x % 3 === 0);
      const isPanel = (y >= 22 && y <= 28 || y >= 31 && y <= 36) && (x >= 45 && x <= 47 || x >= 51 && x <= 53);
      const col = plankJoint ? TIMBER_DARK : (isPanel ? TIMBER_LIGHT : TIMBER_MID);
      g.set(x, y, 6, col, 'timber');
      if (!isPanel) g.set(x, y, 7, col, 'timber');
    }
  }
  // Horizontal oak transom bar above door (y = 39)
  g.box(43, 39, 6, 55, 39, 8, TIMBER_DARK, 'timber');
  // Glazed semicircular fanlight transom above door (y = 40..45, z = 6)
  for (let y = 40; y <= 45; y++) {
    for (let x = 43; x <= 55; x++) {
      const dx = x - 49;
      const dy = y - 39;
      if (dx * dx + dy * dy <= 36) {
        const isRadialBar = Math.abs(dx) === 0 || Math.abs(dx) === Math.round(dy) || dy === 2;
        g.set(x, y, 6, isRadialBar ? IRON_DARK : GLASS_TINT, isRadialBar ? 'forged_metal' : 'glass');
      }
    }
  }
  // Forged-iron strap hinges on left side of door & brass ring knocker on right/center
  for (const hy of [24, 34]) {
    g.box(43, hy, 8, 49, hy, 8, IRON_DARK, 'forged_metal');
    g.set(44, hy, 8, BRASS_MID, 'brass');
    g.set(48, hy, 8, IRON_EDGE, 'iron');
  }
  g.box(52, 28, 8, 53, 30, 8, BRASS_DARK, 'brass');
  g.set(52, 29, 9, BRASS_LIGHT, 'brass');

  // 3. Stepped ashlar stoop & weathered sloped stone skirting grounded cleanly at y = 0
  // Runs from LEFT (x = 2, low) to RIGHT (x = 64, high landing at y = 18), depth z = 12..29
  for (let x = 2; x <= 64; x++) {
    const topY = stepTopY(x);
    for (let z = 12; z <= 30; z++) {
      for (let y = 0; y <= topY; y++) {
        // Leave front battered skirt overhang at z = 30 only on lower base courses
        if (z === 30 && y > Math.max(2, topY - 1)) continue;
        // Carve recessed vaulted coal-cellar vent grate under right-side landing (x = 45..53, y = 2..10, z = 28..30)
        if (x >= 45 && x <= 53 && y >= 2 && y <= 10 && z >= 28) {
          const dx = x - 49;
          if (y <= 7 || (dx * dx + (y - 7) * (y - 7) <= 16)) continue;
        }

        const isBase = y <= 1;
        const isFrontSkirt = z >= 29;
        const isTread = y === topY;
        let col;
        let mat = 'ashlar';
        if (isBase) {
          col = (x + z) % 8 === 0 ? STONE_MOSS : STONE_DAMP;
          mat = 'stone';
        } else if (isTread) {
          col = (z === 29 || x % 6 === 4) ? STONE_LIGHT : ashlarDeck(x, y, z);
        } else if (isFrontSkirt) {
          col = (y <= 3 && (x + y) % 5 === 0) ? STONE_MOSS : ashlarFront(x, y, z);
        } else {
          col = ashlarFront(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
    // Overhanging bullnosed step lip on left riser edge (x = 4, 10, 16, 22, 28, 34)
    if (x === 4 || x === 10 || x === 16 || x === 22 || x === 28 || x === 34) {
      g.box(x - 1, topY, 13, x - 1, topY, 29, STONE_LIGHT, 'ashlar');
    }
  }
  // Cellar vent dark backing & forged-iron grate bars under landing (x = 45..53, y = 2..10, z = 27..29)
  g.box(45, 2, 27, 53, 10, 27, IRON_DARK, 'forged_metal');
  for (const gx of [46, 48, 50, 52]) {
    g.box(gx, 2, 28, gx, 10, 28, IRON_EDGE, 'forged_metal');
  }
  g.box(45, 5, 28, 53, 5, 28, IRON_DARK, 'forged_metal');
  g.box(45, 1, 29, 53, 1, 31, STONE_LIGHT, 'ashlar'); // vent sill stone

  // Diagonal weathered stone coping curb along front sloped retaining skirt edge (z = 29..30)
  for (let x = 3; x <= 34; x++) {
    const skirtY = Math.min(18, stepTopY(x) + 1);
    g.set(x, skirtY, 29, STONE_LIGHT, 'ashlar');
    g.set(x, skirtY, 30, STONE_MID, 'ashlar');
  }
  // Low stone cheek curb at bottom-left entry foot grounded at y = 0
  g.box(1, 0, 25, 3, 2, 31, STONE_DAMP, 'stone');
  g.box(1, 3, 25, 3, 3, 31, STONE_LIGHT, 'ashlar');

  // 4. Forged-iron handrail solidly anchored along the sloped steps and upper landing (z = 28)
  // Bottom-left stone newel plinth rising from bottom step tread
  g.box(4, 3, 27, 6, 9, 29, STONE_MID, 'ashlar');
  g.box(4, 10, 27, 6, 10, 29, STONE_LIGHT, 'ashlar');
  g.set(5, 11, 28, STONE_LIGHT, 'ashlar');

  // Bottom iron newel post, intermediate balusters in every step, and landing corner/end posts
  g.box(5, 11, 28, 5, 19, 28, IRON_DARK, 'forged_metal');
  g.set(5, 20, 28, BRASS_LIGHT, 'brass');
  const stepBalusters = [
    [12, 6, 22],
    [18, 9, 25],
    [24, 12, 27],
    [30, 15, 30],
    [35, 18, 32],
    [42, 18, 32],
    [49, 18, 32],
    [56, 18, 32],
    [62, 18, 32],
  ];
  for (const [bx, by0, by1] of stepBalusters) {
    // Solidly embedded 1 voxel into tread
    g.box(bx, by0, 28, bx, by1, 28, IRON_DARK, 'forged_metal');
  }
  // Corner brass finials on landing posts
  g.set(35, 33, 28, BRASS_LIGHT, 'brass');
  g.set(62, 33, 28, BRASS_LIGHT, 'brass');

  // Right-side landing return railing back to facade wall (x = 62, z = 13..28)
  for (const bz of [17, 22]) {
    g.box(62, 18, bz, 62, 32, bz, IRON_DARK, 'forged_metal');
  }
  // Continuous forged-iron top handrail & parallel mid-rail (supercovered)
  strand(g, [[5, 19, 28], [35, 32, 28], [62, 32, 28], [62, 32, 13]], IRON_EDGE, 0, 'forged_metal');
  strand(g, [[5, 13, 28], [35, 25, 28], [62, 25, 28], [62, 25, 13]], IRON_DARK, 0, 'forged_metal');
  // Small wall anchor rosette plate where rail meets stone facade
  g.box(61, 31, 13, 63, 33, 13, IRON_DARK, 'forged_metal');

  // 5. Compact slate entry canopy overhang above the upper landing (x = 34..64, z = 12..25, y = 52..58)
  for (let z = 12; z <= 25; z++) {
    const t = (z - 12) / 13;
    const roofY = Math.round(58 - t * 6);
    g.box(34, roofY - 1, z, 64, roofY - 1, z, TIMBER_DARK, 'timber');
    for (let x = 34; x <= 64; x++) {
      const col = (z % 2 === 0) ? SLATE_DARK : ((x % 4 === 0) ? SLATE_LIGHT : SLATE_MID);
      g.set(x, roofY, z, col, 'slate');
    }
  }
  // Fascia trim & iron ridge flashing
  g.box(34, 51, 24, 64, 52, 25, TIMBER_DARK, 'timber');
  g.box(34, 59, 12, 64, 59, 13, IRON_DARK, 'forged_metal');
  // Two sturdy diagonal oak/iron corbel brackets supporting canopy overhang
  for (const cx of [36, 62]) {
    g.box(cx, 44, 13, cx, 56, 14, TIMBER_DARK, 'timber');
    strand(g, [[cx, 45, 13], [cx, 51, 23]], TIMBER_MID, 0, 'timber');
    g.box(cx, 44, 13, cx, 45, 14, IRON_DARK, 'forged_metal');
  }

  // 6. Wall-mounted wrought-iron porch lantern beside arched doorway (x = 35, y = 37..43, z = 13..17)
  g.box(35, 39, 13, 35, 42, 13, IRON_DARK, 'forged_metal');
  g.box(35, 42, 13, 35, 42, 17, IRON_DARK, 'forged_metal');
  strand(g, [[35, 39, 13], [35, 42, 16]], IRON_EDGE, 0, 'forged_metal');
  g.box(34, 41, 16, 36, 41, 18, IRON_DARK, 'forged_metal');
  g.box(34, 38, 16, 36, 40, 18, LANTERN_GLOW, 'emissive_glass');
  g.box(34, 37, 16, 36, 37, 18, BRASS_DARK, 'brass');

  return finish(ID, g, opts, {
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id: ID,
  name: NAME,
  nameZh: NAME_ZH,
  category: 'building',
  subGroup: SUB_GROUP,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
